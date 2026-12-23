"""Rebase encrypted sentence links on edited pages. Run from repository root."""
import unicodedata
import base64, gzip, hashlib, json, os, re, sys, urllib.request
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from rapidfuzz.distance import Levenshtein

KEPT=Path(os.environ.get('THESIS_SHARDS',r'D:\tools\workbench-ops\vault-shards'))/'kept'

def digest(b):
    return hashlib.sha256(b).hexdigest()

def units(s):
    # Each Python character now corresponds to a JS UTF-16 code unit.
    b=(s or '').encode('utf-16-le')
    return ''.join(map(chr,memoryview(b).cast('H')))

def guard(p):
    return digest(((p.get('text') or '')+'\0'+(p.get('zh') or '')).encode())

def mapper(old,new):
    a,b=units(old),units(new)
    if a==b:
        return lambda i,j: (i,j) if 0<=i<j<=len(a) else None
    left,right={},{}
    for tag,i,j,m,n in Levenshtein.opcodes(a,b):
        if tag=='insert':
            left.setdefault(i,m)
            right[i]=n
        else:
            for t in range(i,j+1):
                pos=m+round((t-i)*(n-m)/(j-i))
                left.setdefault(t,pos)
                right[t]=pos
    def span(i,j):
        if not 0<=i<j<=len(a):return None
        m,n=right.get(i,0),left.get(j,0)
        if m>=n or not b[m:n].strip():return None
        if Levenshtein.normalized_similarity(a[i:j],b[m:n])<0.65:
            def plain(s):
                return ''.join(c for c in unicodedata.normalize('NFKC',s) if c.isalnum())
            if not plain(a[i:j]) or plain(a[i:j])!=plain(b[m:n]):return None
        return m,n
    return span

def adapt(data,old,new,h):
    if old.keys()!=new.keys():
        raise ValueError('Page numbers changed. Rebuild alignment before syncing.')
    out=data['pages']
    maps={}
    for key,p in out.items():
        n=int(key)
        for field,override in [('text','source'),('zh','zh')]:
            a,b=old[n].get(field) or '',new[n].get(field) or ''
            if p.get(override) and a!=b:
                a=p.pop(override)
                if field=='zh':p.pop('from',None)
            elif p.get(override):
                a=b=p[override]
            maps[n,field]=mapper(a,b)
    def convert(n,field,i,j):
        if (n,field) not in maps:
            maps[n,field]=mapper(old[n].get(field),new[n].get(field))
        return maps[n,field](i,j)
    moved=[]
    for key,p in list(out.items()):
        rows=[]
        for r in p.get('links',[]):
            n=int(key)
            t=(r[6] if len(r)>6 else None) or n
            zh=convert(n,'zh',*r[:2])
            src=convert(t,'text',*r[2:4])
            tail=r[7] if len(r)>7 and r[7] else []
            extra=[convert(z[0],'text',*z[1:3]) for z in tail]
            if not zh and src and all(extra) and not p.get('zh'):
                # Only relocate a unique, verbatim sentence. Keep its original source leaf.
                quote=units(old[n].get('zh'))[r[0]:r[1]]
                if sum(c.isalnum() for c in quote)>=10:
                    hits=[]
                    for z in (n-1,n,n+1):
                        if z not in new or out.get(str(z),{}).get('zh'):continue
                        body=units(new[z].get('zh'))
                        at=body.find(quote)
                        if at>=0:
                            hits.append((z,at))
                            if body.find(quote,at+1)>=0:hits.append((z,at))
                    if len(hits)==1:
                        z,at=hits[0]
                        r[:4]=[at,at+len(quote),*src]
                        while len(r)<7:r.append(None)
                        r[6]=t
                        for item,pos in zip(tail,extra):item[1:3]=pos
                        moved.append((z,r))
                        continue
            if not zh or not src or not all(extra):
                p['review']=True
                continue
            r[:4]=[*zh,*src]
            for z,pos in zip(tail,extra):z[1:3]=pos
            rows.append(r)
        p['links']=sorted(rows,key=lambda row:row[0])
    for z,r in moved:
        p=out.setdefault(str(z),{'links':[]})
        if any(a<r[1] and b>r[0] for a,b,*_ in p['links']):
            p['review']=True
        else:
            p['links'].append(r)
            p['links'].sort(key=lambda row:row[0])
    data['hash']=h
    data['guard']={str(n):guard(p) for n,p in new.items()}
    return data

def verify(data,new,h,k):
    if data['hash']!=h or data['key']!=k or data.get('guard')!={str(n):guard(p) for n,p in new.items()}:
        raise ValueError('Index version mismatch '+k)
    lengths={}
    for n,p in new.items():
        entry=data['pages'].get(str(n),{})
        lengths[n]=(len(units(entry.get('zh') or p.get('zh'))),len(units(entry.get('source') or p.get('text'))))
    for key,p in data['pages'].items():
        n=int(key)
        prev=-1
        for r in p.get('links',[]):
            t=(r[6] if len(r)>6 else None) or n
            if not (prev<=r[0]<r[1]<=lengths[n][0] and 0<=r[2]<r[3]<=lengths[t][1]):
                raise ValueError((k,n,'range'))
            prev=r[0]
            for z in (r[7] if len(r)>7 and r[7] else []):
                if not 0<=z[1]<z[2]<=lengths[z[0]][1]:raise ValueError((k,n,'cross-page'))

def seal(cipher,obj,label='payload'):
    iv=os.urandom(12)
    raw=gzip.compress(json.dumps(obj,ensure_ascii=False,separators=(',',':')).encode())
    return iv+cipher.encrypt(iv,raw,('thesis18:'+label).encode())

def main(sync):
    path=Path('vault/lock.json')
    lock=json.loads(path.read_bytes())
    raw=lambda s:base64.urlsafe_b64decode(s+'===')
    b=raw(lock['assistant'])
    cipher=AESGCM(AESGCM(raw(os.environ['THESIS_READER_KEY'])).decrypt(b[:12],b[12:],b'thesis18:assistant'))
    def decode(b,label='payload'):
        return json.loads(gzip.decompress(cipher.decrypt(b[:12],b[12:],('thesis18:'+label).encode())))
    def read(h,folder='t',prior=False):
        if not re.fullmatch('[a-f0-9]{64}',h):raise ValueError('Bad hash')
        file=Path('vault')/folder/(h+'.bin')
        if prior and not file.exists():
            # Replaced files survive in the kept copies until pushed, and in the data repositories after that.
            kept=KEPT/(folder+'-'+h+'.bin')
            k=int(h[0],16)
            url=f'https://a15888007552-source.github.io/thesis-vault-{(k>>2)+(5 if k&2 else 0)}/{folder}/{h}.bin'
            b=kept.read_bytes() if kept.exists() else urllib.request.urlopen(url,timeout=60).read()
        else:b=file.read_bytes()
        if digest(b)!=h:raise ValueError('Corrupt file '+h)
        return decode(b)
    table=decode(raw(lock['pairs87']),'pairs87')
    texts=read(lock['catalog'],'c')['texts']
    extra=decode(raw(lock['supplement53']),'edition53')
    changed=0
    for k,r in table.items():
        h=extra.get(k,{}).get('hash') or texts[k]
        pages=lambda v:{p['page']:p for p in v[k]['pages']}
        new=pages(read(h))
        d=read(r[1])
        if sync and d['hash']!=h:
            old=pages(read(d['hash'],prior=True))
            verify(d,old,d['hash'],k)
            adapt(d,old,new,h)
            verify(d,new,h,k)
            b=seal(cipher,d)
            r[1]=digest(b)
            (Path('vault/t')/(r[1]+'.bin')).write_bytes(b)
            changed+=1
        verify(d,new,h,k)
        if r[0]!=h and not sync:raise ValueError('Stale manifest '+k)
        r[0]=h
        pending=[n for n,p in d['pages'].items() if p.get('review')]
        if pending:print(k,'review',','.join(pending))
    if sync:
        lock['pairs87']=base64.urlsafe_b64encode(seal(cipher,table,'pairs87')).decode().rstrip('=')
        import split_volumes
        print('split volumes:',', '.join(split_volumes.update(cipher,lock)) or 'none')
        tmp=path.with_suffix('.tmp')
        tmp.write_text(json.dumps(lock,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        tmp.replace(path)
    print('Checked',len(table),'updated',changed)

if __name__=='__main__':
    if sys.argv[1:] not in (['--check'],['--sync']):sys.exit('Use --check or --sync')
    main(sys.argv[1]=='--sync')
