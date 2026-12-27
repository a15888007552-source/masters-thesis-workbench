"""Publish new vault/{c,i,p,t}/*.bin files to thesis-vault-0..3 and 5..8, and the search index, vault/f, to thesis-vault-4.
Run from the repository root before pushing main. Files are only ever added there, never removed,
so pages opened from an older catalogue keep working. --dry-run lists what is missing.
--keep (post-commit hook) hard-links the current files, so tools/sync_pairs.py can still read a version
that was replaced before it was pushed."""
import concurrent.futures as cf,hashlib,os,re,shutil,subprocess as sp,sys,threading,time,urllib.request
from pathlib import Path

OWNER='a15888007552-source'
STATE=Path(os.environ.get('THESIS_SHARDS',r'D:\tools\workbench-ops\vault-shards'))
KEPT=STATE/'kept'
NAME=re.compile(r'[0-9a-f]{64}\.bin')
WORKERS=max(1,min(9,int(os.environ.get('THESIS_PUSH_WORKERS','3'))))
BATCH_BYTES=max(5,int(os.environ.get('THESIS_PUSH_BATCH_MB','40')))*1024*1024
KEPT_TTL_SEC=max(1,int(os.environ.get('THESIS_KEPT_TTL_HOURS','24')))*3600
_PRINT_LOCK=threading.Lock()

def log(msg):
    with _PRINT_LOCK:
        print(msg,flush=True)

def git(folder,*args,data=None,env=None):
    net=args and args[0] in ('fetch','push')
    extra=['-c','http.version=HTTP/1.1','-c','http.postBuffer=524288000','-c','http.lowSpeedLimit=1024','-c','http.lowSpeedTime=60'] if net else []
    for wait in (3,10,0):
        r=sp.run(['git','-c','credential.helper=','-c','credential.helper=!gh auth git-credential',
                  '-c','core.compression=0','-c','pack.compression=0','-c','pack.window=0',*extra,*args],
                 cwd=folder,input=data,capture_output=True,env={**os.environ,**(env or {})})
        if not r.returncode or not net:break
        if wait:
            log(f'  retrying git {args[0]} in {folder.name} after {wait}s...')
            time.sleep(wait)
    if r.returncode:raise SystemExit(f'git {args[0]} failed in {folder}: '+r.stderr.decode('utf8','replace')[-500:])
    return r.stdout.decode('utf8','replace')

def shard(p):
    # The first hex digit picks the repository, two digits each; same rule as shard24 in app.js.
    k=int(p.split('/')[1][0],16)
    return 4 if p[0]=='f' else (k>>2)+(5 if k&2 else 0)

def missing(n,local):
    """Return the shard's local bare repository and the files its remote does not have yet."""
    repo=STATE/f'{n}.git'
    if not (repo/'HEAD').exists():
        repo.mkdir(parents=True,exist_ok=True);git(repo,'init','--bare','-q','-b','main','.')
        git(repo,'remote','add','origin',f'https://github.com/{OWNER}/thesis-vault-{n}.git')
        git(repo,'config','remote.origin.promisor','true');git(repo,'config','remote.origin.partialclonefilter','blob:none')
    git(repo,'fetch','-q','--depth','1','--filter=blob:none','origin','+main:refs/remotes/origin/main')
    have=set(git(repo,'ls-tree','-r','--name-only','origin/main').split())
    return repo,sorted(p for p in local if shard(p)==n and p not in have)

def chunk_files(files):
    """Group files into ~BATCH_BYTES batches so each HTTPS push stays fast and resumable."""
    batches,cur,cur_sz=[],[],0
    for p in files:
        sz=Path('vault',p).stat().st_size
        if cur and cur_sz+sz>BATCH_BYTES:
            batches.append((cur,cur_sz))
            cur,cur_sz=[],0
        cur.append(p);cur_sz+=sz
    if cur:batches.append((cur,cur_sz))
    return batches

def publish(n,repo,files,who):
    for p in files:
        if hashlib.sha256(Path('vault',p).read_bytes()).hexdigest()!=p.split('/')[1][:-4]:raise SystemExit('Corrupt file '+p)
    batches=chunk_files(files)
    env={'GIT_INDEX_FILE':str(repo/'push.index')}
    parent='origin/main'
    git(repo,'read-tree',parent,env=env)
    for idx,(batch,sz) in enumerate(batches,1):
        t0=time.time()
        paths='\n'.join(str(Path('vault',p).resolve()).replace('\\','/') for p in batch)+'\n'
        ids=git(repo,'hash-object','-w','--no-filters','--stdin-paths',data=paths.encode()).split()
        if len(ids)!=len(batch):raise SystemExit('hash-object returned too few ids')
        lines=['100644 '+i+'\t'+p for i,p in zip(ids,batch)]
        git(repo,'update-index','--index-info',data=('\n'.join(lines)+'\n').encode(),env=env)
        tree=git(repo,'write-tree','--missing-ok',env=env).strip()
        commit=git(repo,'commit-tree',tree,'-p',parent,'-m',f'Add {len(batch)} encrypted files',env=who).strip()
        git(repo,'push','-q','origin',commit+':refs/heads/main')
        git(repo,'update-ref','refs/remotes/origin/main',commit)
        parent=commit
        dt=time.time()-t0
        tag=f' [{idx}/{len(batches)}]' if len(batches)>1 else ''
        log(f'  thesis-vault-{n}{tag}: pushed {len(batch)} files ({sz/1048576:.1f} MB) in {dt:.0f}s')
    # Reclaim hashed local blobs immediately after every batch is pushed to origin/main.
    shutil.rmtree(repo,ignore_errors=True)

def live(n,path):
    url=f'https://{OWNER}.github.io/thesis-vault-{n}/{path}'
    req=urllib.request.Request(url,method='HEAD',headers={'Cache-Control':'no-cache'})
    for _ in range(80):
        try:
            with urllib.request.urlopen(req,timeout=8) as r:
                if r.status==200:return True
        except OSError:pass
        time.sleep(3)
    return False

def keep(local):
    KEPT.mkdir(parents=True,exist_ok=True)
    for p in local:
        copy=KEPT/p.replace('/','-')
        if p[0] in 'ct' and not copy.exists():os.link(Path('vault',p),copy)

def prune_kept_orphans():
    if not KEPT.exists():return
    now=time.time()
    for f in KEPT.iterdir():
        try:
            st=f.stat()
            if f.is_file() and st.st_nlink==1 and now-st.st_mtime>=KEPT_TTL_SEC:
                f.unlink(missing_ok=True)
        except OSError:
            pass

def main(dry,keeping):
    local=[f'{d}/{f.name}' for d in 'ciptf' for f in Path('vault',d).glob('*.bin') if NAME.fullmatch(f.name)]
    if keeping:keep(local);return 0
    name,mail=sp.run(['git','log','-1','--format=%an%n%ae'],capture_output=True,text=True,encoding='utf8',check=True).stdout.split('\n')[:2]
    who={'GIT_AUTHOR_NAME':name,'GIT_AUTHOR_EMAIL':mail,'GIT_COMMITTER_NAME':name,'GIT_COMMITTER_EMAIL':mail}

    # Fetch lightweight blobless trees for all 9 shards in parallel before throttled uploads.
    todo=[]
    with cf.ThreadPoolExecutor(max_workers=9) as pool:
        futs={pool.submit(missing,n,local):n for n in range(9)}
        for fut in cf.as_completed(futs):
            n=futs[fut]
            repo,files=fut.result()
            mb=sum(Path('vault',p).stat().st_size for p in files)/1048576 if files else 0.0
            log(f'thesis-vault-{n}: {len(files)} new'+(f' ({mb:.1f} MB)' if files else ''))
            if files and not dry:todo.append((n,repo,files))
    todo.sort(key=lambda x:x[0])

    sent=[]
    if todo:
        def push_one(item):
            n,repo,files=item
            publish(n,repo,files,who)
            return (n,files[-1])
        with cf.ThreadPoolExecutor(max_workers=min(WORKERS,len(todo))) as pool:
            futs={pool.submit(push_one,item):item[0] for item in todo}
            for fut in cf.as_completed(futs):
                sent.append(fut.result())
    sent.sort(key=lambda x:x[0])
    slow=[]
    if sent:
        log(f'Waiting for GitHub Pages to serve {len(sent)} updated shard(s)...')
        with cf.ThreadPoolExecutor(max_workers=min(len(sent),9)) as pool:
            live_futs={pool.submit(live,n,p):n for n,p in sent}
            for fut in cf.as_completed(live_futs):
                if not fut.result():slow.append(live_futs[fut])
        slow.sort()
    if not dry:
        # Everything in vault/ is published now; drop kept copies whose original is still here.
        for p in local:(KEPT/p.replace('/','-')).unlink(missing_ok=True)
        if not slow:prune_kept_orphans()
    if slow:print('Pushed, but not served yet by thesis-vault-'+', '.join(map(str,slow)));return 1
    return 0

if __name__=='__main__':sys.exit(main('--dry-run' in sys.argv,'--keep' in sys.argv))
