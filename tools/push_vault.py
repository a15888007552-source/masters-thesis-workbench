"""Publish new vault/{c,i,p,t}/*.bin files to thesis-vault-0..3 and 5..8, and the search index, vault/f, to thesis-vault-4.
Run from the repository root before pushing main. Files are only ever added there, never removed,
so pages opened from an older catalogue keep working.
Flags:
  --dry-run      List missing files without pushing.
  --keep         (post-commit hook) Hard-link current c/t files into kept/.
  --all          Scan all vault/{c,i,p,t,f}/*.bin instead of filtering to live lock.json + masters refs.
  --full-scan    Ignore local published.json cache and fetch all 9 shard trees from GitHub.
  --wait-pages   Wait for legacy GitHub Pages (3-8 min) instead of instant raw.githubusercontent.com 200.
"""
import base64,concurrent.futures as cf,gzip,hashlib,json,os,re,shutil,subprocess as sp,sys,threading,time,urllib.request
from pathlib import Path

OWNER='a15888007552-source'
STATE=Path(os.environ.get('THESIS_SHARDS',r'D:\tools\workbench-ops\vault-shards'))
KEPT=STATE/'kept'
PUB_CACHE=STATE/'published.json'
NAME=re.compile(r'[0-9a-f]{64}\.bin')
HEX64=re.compile(r'^[0-9a-f]{64}$')
WORKERS=max(1,min(9,int(os.environ.get('THESIS_PUSH_WORKERS','1'))))
BATCH_BYTES=max(4,int(os.environ.get('THESIS_PUSH_BATCH_MB','10')))*1024*1024
KEPT_TTL_SEC=max(1,int(os.environ.get('THESIS_KEPT_TTL_HOURS','24')))*3600
_PRINT_LOCK=threading.Lock()
_CACHE_LOCK=threading.Lock()

def log(msg):
    with _PRINT_LOCK:
        print(msg,flush=True)

def _b64u(s):
    return base64.urlsafe_b64decode(s+'='*(-len(s)%4))

def _open_master_key(lk):
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    if os.environ.get('THESIS_READER_KEY'):
        b=_b64u(lk['assistant'])
        return AESGCM(_b64u(os.environ['THESIS_READER_KEY'])).decrypt(b[:12],b[12:],b'thesis18:assistant')
    pw=os.environ.get('WB_PASS')
    if pw:
        from cryptography.hazmat.primitives import hashes
        from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
        kdf=PBKDF2HMAC(algorithm=hashes.SHA256(),length=32,salt=_b64u(lk['salt']),iterations=lk['rounds'])
        b=_b64u(lk['reader'])
        return AESGCM(kdf.derive(pw.encode('utf-8'))).decrypt(b[:12],b[12:],b'thesis18:reader')
    return None

def live_local_files(all_local):
    """Return only local vault files currently referenced by vault/lock.json and masters/index.bin."""
    lock_p=Path('vault/lock.json')
    if not lock_p.exists():return all_local,0
    try:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        lk=json.loads(lock_p.read_text('utf-8'))
        key=_open_master_key(lk)
        if not key:return all_local,0
        aes=AESGCM(key)
        def dec_field(field,aad):
            if not lk.get(field):return {}
            raw=_b64u(lk[field])
            return json.loads(gzip.decompress(aes.decrypt(raw[:12],raw[12:],aad)).decode('utf-8'))
        def dec_bin(folder,h):
            p=Path('vault',folder,f'{h}.bin')
            if not p.exists():return None
            raw=p.read_bytes()
            return json.loads(gzip.decompress(aes.decrypt(raw[:12],raw[12:],b'thesis18:payload')).decode('utf-8'))
        ref=set()
        add=lambda folder,h:ref.add(f'{folder}/{h}.bin') if isinstance(h,str) and HEX64.match(h) else None
        add('c',lk.get('catalog'))
        cat=dec_bin('c',lk['catalog']) if lk.get('catalog') else None
        if not cat:return all_local,0
        add('t',cat.get('thumbs'))
        for h in (cat.get('texts') or {}).values():add('t',h)
        for row in (cat.get('files') or {}).values():
            if isinstance(row,list) and len(row)>=3:
                folder='p' if row[1]=='application/pdf' else 'i'
                for h in row[2] or ():add(folder,h)
        for info in (dec_field('supplement53',b'thesis18:edition53') or {}).values():
            if isinstance(info,dict):
                add('t',info.get('hash'))
                for seg in info.get('segments') or ():
                    if isinstance(seg,list) and len(seg)>=3:
                        for h in seg[2] or ():add('p',h)
        for row in (dec_field('pairs87',b'thesis18:pairs87') or {}).values():
            if isinstance(row,list):
                if len(row)>=1:add('t',row[0])
                if len(row)>=2:add('t',row[1])
        for parts in (dec_field('parts92',b'thesis18:parts92') or {}).values():
            if isinstance(parts,list):
                if len(parts)>=1:add('t',parts[0])
                if len(parts)>=2:add('t',parts[1])
                if len(parts)>=4 and isinstance(parts[3],str):
                    add('t',parts[3])
                    idx_obj=dec_bin('t',parts[3])
                    if isinstance(idx_obj,dict):
                        for h in idx_obj.get('text') or ():add('t',h)
                        for r in idx_obj.get('pdf') or ():
                            if isinstance(r,list) and len(r)>=2:add('p',r[1])
        f93_at=(dec_field('find93',b'thesis18:find93') or {}).get('at')
        if f93_at:
            add('f',f93_at)
            f93=dec_bin('f',f93_at)
            if f93:
                for row in (f93.get('docs') or {}).values():
                    if isinstance(row,list) and len(row)>=4 and row[3]:add('f',row[3])
                for pk in f93.get('packs') or ():
                    if isinstance(pk,list) and len(pk)>=3:
                        for h in pk[2] or ():add('f',h)
        mp=Path('masters/index.bin')
        if mp.exists():
            try:
                raw_m=mp.read_bytes()
                mo=json.loads(gzip.decompress(aes.decrypt(raw_m[:12],raw_m[12:],b'thesis18:masters')).decode('utf-8'))
                for paper in (mo.get('papers') or ()):
                    add('t',paper.get('tx'))
                    for pg in paper.get('pg') or ():
                        if isinstance(pg,list) and pg:add('i',pg[0])
            except Exception:
                pass
        filtered=[p for p in all_local if p in ref]
        return filtered,len(all_local)-len(filtered)
    except Exception as e:
        log(f'  [note] live ref filter fallback ({type(e).__name__}: {e})')
        return all_local,0

def _load_cache():
    if not PUB_CACHE.exists():return {}
    try:
        data=json.loads(PUB_CACHE.read_text('utf-8'))
        return {str(k):set(v) for k,v in data.items() if isinstance(v,list)}
    except Exception:
        return {}

def _save_cache(cache):
    STATE.mkdir(parents=True,exist_ok=True)
    tmp=PUB_CACHE.with_suffix('.tmp')
    tmp.write_text(json.dumps({str(k):sorted(v) for k,v in sorted(cache.items())},separators=(',',':')),encoding='utf-8')
    tmp.replace(PUB_CACHE)

def git(folder,*args,data=None,env=None,check=True):
    net=args and args[0] in ('fetch','push')
    extra=['-c','http.version=HTTP/1.1','-c','http.postBuffer=524288000','-c','http.lowSpeedLimit=1024','-c','http.lowSpeedTime=60'] if net else []
    for wait in (3,10,0):
        r=sp.run(['git','-c','credential.helper=','-c','credential.helper=!gh auth git-credential',
                  '-c','core.compression=0','-c','pack.compression=0','-c','pack.window=0',*extra,*args],
                 cwd=folder,input=data,capture_output=True,env={**os.environ,**(env or {})})
        if not r.returncode or not net:break
        err_txt=r.stderr.decode('utf8','replace')
        if 'fetch first' in err_txt or 'non-fast-forward' in err_txt:break
        if wait:
            log(f'  retrying git {args[0]} in {folder.name} after {wait}s...')
            time.sleep(wait)
    if r.returncode and check:
        raise SystemExit(f'git {args[0]} failed in {folder}: '+r.stderr.decode('utf8','replace')[-500:])
    return r if not check else r.stdout.decode('utf8','replace')

def shard(p):
    # The first hex digit picks the repository, two digits each; same rule as shard24 in app.js.
    k=int(p.split('/')[1][0],16)
    return 4 if p[0]=='f' else (k>>2)+(5 if k&2 else 0)

def _ensure_bare(n):
    repo=STATE/f'{n}.git'
    if not (repo/'HEAD').exists():
        repo.mkdir(parents=True,exist_ok=True);git(repo,'init','--bare','-q','-b','main','.')
        git(repo,'remote','add','origin',f'https://github.com/{OWNER}/thesis-vault-{n}.git')
        git(repo,'config','remote.origin.promisor','true');git(repo,'config','remote.origin.partialclonefilter','blob:none')
    return repo

def missing(n,local,cache=None,full_scan=False):
    """Return the shard's local bare repository and the files its remote does not have yet."""
    mine=[p for p in local if shard(p)==n]
    if not mine:
        return STATE/f'{n}.git',[]
    if cache is not None and not full_scan:
        known=cache.get(str(n))
        if known is not None and all(p in known for p in mine):
            return STATE/f'{n}.git',[]
    repo=_ensure_bare(n)
    r=git(repo,'fetch','-q','--depth','1','--filter=blob:none','origin','+main:refs/remotes/origin/main',check=False)
    if r.returncode:
        _cleanup_repo(repo)
        repo=_ensure_bare(n)
        git(repo,'fetch','-q','--depth','1','--filter=blob:none','origin','+main:refs/remotes/origin/main')
    have=set(git(repo,'ls-tree','-r','--name-only','origin/main').split())
    if cache is not None:
        with _CACHE_LOCK:
            cache[str(n)]=have
    return repo,sorted(p for p in mine if p not in have)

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

def _rm_readonly(func,path,_exc):
    try:
        os.chmod(path,0o666)
        func(path)
    except OSError:
        pass

def _cleanup_repo(repo):
    """Remove temporary bare repo cleanly (handling Windows read-only git objects); published.json keeps fast cache."""
    shutil.rmtree(repo,onerror=_rm_readonly)

def publish(n,repo,files,who,cache=None):
    for p in files:
        if hashlib.sha256(Path('vault',p).read_bytes()).hexdigest()!=p.split('/')[1][:-4]:raise SystemExit('Corrupt file '+p)
    batches=chunk_files(files)
    env={'GIT_INDEX_FILE':str(repo/'push.index')}
    parent='origin/main'
    git(repo,'read-tree',parent,env=env)
    use_stage=len(batches)>1
    all_entries=[]
    hashed_blobs=[]
    try:
        for idx,(batch,sz) in enumerate(batches,1):
            t0=time.time()
            paths='\n'.join(str(Path('vault',p).resolve()).replace('\\','/') for p in batch)+'\n'
            ids=git(repo,'hash-object','-w','--no-filters','--stdin-paths',data=paths.encode()).split()
            if len(ids)!=len(batch):raise SystemExit('hash-object returned too few ids')
            hashed_blobs.extend(ids)
            lines=['100644 '+i+'\t'+p for i,p in zip(ids,batch)]
            all_entries.extend(lines)
            git(repo,'update-index','--index-info',data=('\n'.join(lines)+'\n').encode(),env=env)
            tree=git(repo,'write-tree','--missing-ok',env=env).strip()
            commit=git(repo,'commit-tree',tree,'-p',parent,'-m',f'Add {len(batch)} encrypted files',env=who).strip()
            is_last=(idx==len(batches))
            target_ref='refs/heads/main' if is_last else 'refs/heads/_stage'
            push_spec=(f'+{commit}:{target_ref}' if not is_last else f'{commit}:{target_ref}')
            r=git(repo,'push','-q','origin',push_spec,check=False)
            if r.returncode:
                err_txt=r.stderr.decode('utf8','replace')
                if is_last and ('fetch first' in err_txt or 'non-fast-forward' in err_txt):
                    log(f'  thesis-vault-{n}: remote moved, rebasing tree onto latest origin/main...')
                    git(repo,'fetch','-q','--depth','1','--filter=blob:none','origin','+main:refs/remotes/origin/main')
                    git(repo,'read-tree','origin/main',env=env)
                    git(repo,'update-index','--index-info',data=('\n'.join(all_entries)+'\n').encode(),env=env)
                    tree=git(repo,'write-tree','--missing-ok',env=env).strip()
                    commit=git(repo,'commit-tree',tree,'-p','origin/main','-m',f'Add {len(files)} encrypted files',env=who).strip()
                    git(repo,'push','-q','origin',f'{commit}:refs/heads/main')
                else:
                    raise SystemExit(f'git push failed in {repo}: '+err_txt[-500:])
            if is_last:
                git(repo,'update-ref','refs/remotes/origin/main',commit)
                if use_stage:
                    git(repo,'push','-q','origin',':refs/heads/_stage',check=False)
                if cache is not None:
                    with _CACHE_LOCK:
                        cache.setdefault(str(n),set()).update(files)
            parent=commit
            dt=time.time()-t0
            tag=f' [{idx}/{len(batches)}{"->main" if is_last and use_stage else ("->stage" if use_stage else "")}]' if use_stage else ''
            log(f'  thesis-vault-{n}{tag}: pushed {len(batch)} files ({sz/1048576:.1f} MB) in {dt:.0f}s')
    finally:
        _cleanup_repo(repo)

def live_raw(n,path):
    """Instant check via raw.githubusercontent.com (200 within 1-3s of git push; app.js falls back here when Pages is building)."""
    url=f'https://raw.githubusercontent.com/{OWNER}/thesis-vault-{n}/main/{path}'
    req=urllib.request.Request(url,method='HEAD',headers={'Cache-Control':'no-cache'})
    for _ in range(15):
        try:
            with urllib.request.urlopen(req,timeout=8) as r:
                if r.status==200:return True
        except OSError:pass
        time.sleep(2)
    return False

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

def main(dry,keeping,scan_all=False,full_scan=False,wait_pages=False):
    all_local=[f'{d}/{f.name}' for d in 'ciptf' for f in Path('vault',d).glob('*.bin') if NAME.fullmatch(f.name)]
    if keeping:keep(all_local);return 0
    if scan_all:
        local,skipped=all_local,0
    else:
        local,skipped=live_local_files(all_local)
        if skipped:
            log(f'live filter: {len(local)} active files (skipped {skipped} unreferenced local orphans)')

    name,mail=sp.run(['git','log','-1','--format=%an%n%ae'],capture_output=True,text=True,encoding='utf8',check=True).stdout.split('\n')[:2]
    who={'GIT_AUTHOR_NAME':name,'GIT_AUTHOR_EMAIL':mail,'GIT_COMMITTER_NAME':name,'GIT_COMMITTER_EMAIL':mail}
    cache=_load_cache()

    todo=[]
    cached_hits=0
    with cf.ThreadPoolExecutor(max_workers=3) as pool:
        futs={pool.submit(missing,n,local,cache,full_scan):n for n in range(9)}
        for fut in cf.as_completed(futs):
            n=futs[fut]
            repo,files=fut.result()
            if files:
                mb=sum(Path('vault',p).stat().st_size for p in files)/1048576
                log(f'thesis-vault-{n}: {len(files)} new ({mb:.1f} MB)')
                if not dry:todo.append((n,repo,files))
            elif not full_scan and str(n) in cache:
                cached_hits+=1
    if not todo:
        log(f'all 9 shards up to date ({cached_hits} verified via cache)')
    todo.sort(key=lambda x:x[0])

    sent=[]
    if todo:
        def push_one(item):
            n,repo,files=item
            publish(n,repo,files,who,cache=cache)
            return (n,files[-1])
        if WORKERS<=1 or len(todo)==1:
            for item in todo:
                sent.append(push_one(item))
                _save_cache(cache)
        else:
            with cf.ThreadPoolExecutor(max_workers=min(WORKERS,len(todo))) as pool:
                futs={pool.submit(push_one,item):item[0] for item in todo}
                for fut in cf.as_completed(futs):
                    sent.append(fut.result())
                    _save_cache(cache)
    elif not dry:
        _save_cache(cache)

    sent.sort(key=lambda x:x[0])
    slow=[]
    if sent:
        checker=live if wait_pages else live_raw
        label='GitHub Pages' if wait_pages else 'GitHub raw mirror (instant)'
        log(f'Verifying {label} 200 on {len(sent)} updated shard(s)...')
        with cf.ThreadPoolExecutor(max_workers=min(len(sent),3)) as pool:
            live_futs={pool.submit(checker,n,p):n for n,p in sent}
            for fut in cf.as_completed(live_futs):
                if not fut.result():slow.append(live_futs[fut])
        slow.sort()
    if not dry:
        for p in local:(KEPT/p.replace('/','-')).unlink(missing_ok=True)
        if not slow:prune_kept_orphans()
    if slow:print('Pushed, but not served yet by thesis-vault-'+', '.join(map(str,slow)));return 1
    return 0

if __name__=='__main__':
    args=set(sys.argv[1:])
    sys.exit(main('--dry-run' in args,'--keep' in args,'--all' in args,'--full-scan' in args,'--wait-pages' in args))
