"""Full-text search index, so a search reads a few small pieces instead of every book.

Its files live in vault/f and are published to thesis-vault-4. lock['find93'] names one encrypted directory:
  docs   content key -> [text hash, links hash or 0, page count, piece file or 0, piece lengths]
         Pieces hold 4 pages each, sealed one by one and stored back to back, read by HTTP range.
         Piece file 0: a small book, read whole. Grove volumes use the parts from split_volumes.py.
  notes  content key -> the notes and attachments stored with the book
  packs  index packs. Each covers some books: [keys, bucket lengths, files, buckets per file].
A bucket lists grams (Chinese characters and pairs, Latin runs of two to five) with the 16-page units holding them.
A triple found in most units tells nothing: it keeps its place with an empty list.
Books added later get a small pack of their own; packs are merged again once there are too many.
The reader checks the hashes and reads the whole text of any book that is missing here or out of date."""
import base64,gzip,json,os,re,unicodedata,urllib.request,zlib
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from split_volumes import VOLUME,opened,packed,raw,sealed,sha

UNIT,PIECE,SMALL,MOST,PARTS=16,4,100_000,64,64
RUN=re.compile('[\u3400-\u9fff]+|[0-9a-z\u00df-\u024f\u0370-\u052f]+')
T2S={}

def norm(s):
    """Same steps as norm() in app.js."""
    s=unicodedata.normalize('NFKC',s or '').lower().replace('ß','ss')
    s=re.sub('[\u0300-\u036f]','',unicodedata.normalize('NFD',s))
    return re.sub(r'\s+',' ',s.translate(T2S))

def grams(s):
    out=set()
    for w in RUN.findall(s):
        if w[0]>='\u3400':out.update(w);out.update(w[i:i+2] for i in range(len(w)-1))
        else:out.update(w[i:i+n] for n in (2,3,4,5) for i in range(len(w)-n+1))
    return out

def bucket(g,n):
    h=0
    for c in g:h=(h*31+ord(c))&0xffffff
    return (h^h>>9)%n  # n is a power of two, so the PARTS splits line up with the buckets

def varint(n):
    out=bytearray()
    while n>127:out.append(n&127|128);n>>=7
    out.append(n);return bytes(out)

def start(key,vault,table):
    global CIPHER,VAULT
    CIPHER,VAULT=AESGCM(key),Path(vault);T2S.update({ord(a):b for a,b in table.items()})

def get(h,folder='t'):
    b=(VAULT/folder/(h+'.bin')).read_bytes()
    if sha(b)!=h:raise ValueError('Corrupt file '+h)
    return json.loads(gzip.decompress(opened(CIPHER,b)))

def put(body):
    h=sha(body);(VAULT/'f').mkdir(exist_ok=True);(VAULT/'f'/(h+'.bin')).write_bytes(body);return h

def read_book(job):
    """One book: its directory row, notes and grams. `row` is reused when the pieces already exist."""
    k,text,pair,parts,row=job
    book=get(text)[k];pages=book.get('pages') or []
    if pair:
        links=get(pair)['pages']
        if any(x.get('source') or x.get('zh') for x in links.values()):parts=False  # the parts hold the plain text
        for p in pages:
            x=links.get(str(p['page'])) or {}
            if x.get('source'):p['text']=x['source']
            if x.get('zh'):p['zh']=x['zh']
        del links
    if not row:
        file,sizes=0,[]
        if not parts and (pair or (VAULT/'t'/(text+'.bin')).stat().st_size>SMALL):
            body=[sealed(CIPHER,packed([[p['page'],p.get('text') or '',p.get('zh') or ''] for p in pages[a:a+PIECE]])) for a in range(0,len(pages),PIECE)]
            file,sizes=put(b''.join(body)),[len(b) for b in body]
            del body
        row=[text,pair,len(pages),file,sizes]
    notes={x:book[x] for x in ('notes','attachments') if book.get(x)}
    del book
    seen={}
    for u in range(0,len(pages),UNIT):
        found=set()
        for p in pages[u:u+UNIT]:found|=grams(norm(p.get('text')))|grams(norm(p.get('zh')))
        for g in found:seen.setdefault(g,[]).append(u//UNIT)
    del pages
    out=[bytearray() for _ in range(PARTS)]
    for g in list(seen):
        units=seen.pop(g);last=0;b=varint(len(units));q=g.encode()
        for u in units:b+=varint(u-last);last=u
        out[bucket(g,PARTS)]+=varint(len(q))+q+varint(len(b))+b
    out=[zlib.compress(bytes(x),1) for x in out]
    return k,row,notes,out

def entries(data):
    at=0
    def number():
        nonlocal at
        n=k=0
        while True:
            b=data[at];at+=1;n|=(b&127)<<k;k+=7
            if b<128:return n
    while at<len(data):
        n=number();g=data[at:at+n];at+=n
        n=number();yield g,data[at:at+n];at+=n

def make_pack(books,units):
    """books: [(key, grams split in PARTS)], units: number of units of each -> pack row. Merges one split at a time."""
    raw_size=sum(len(zlib.decompress(x)) for _,split in books for x in split)
    count=8
    while count<1024 and count*90_000<raw_size:count*=2
    everywhere=max(200,sum(units)*.4);body=[None]*count
    def close(n,table):
        rows=[]
        for g,v in sorted(table.items()):
            if len(g)==3 and g.isascii() and sum(b[1] for b in v)>everywhere:v=[]
            b=b''.join(varint(i)+x for i,_,x in v);rows.append(varint(len(g))+g+varint(len(b))+b)
        body[n]=sealed(CIPHER,gzip.compress(b''.join(rows),6,mtime=0))
    for low in range(min(PARTS,count)):
        tables={}
        for part in range(low,PARTS,min(PARTS,count)):
            for i,(_,split) in enumerate(books):
                for g,b in entries(zlib.decompress(split[part])):
                    size=b[0] if b[0]<128 else b[0]-128+(b[1]<<7)
                    tables.setdefault(bucket(g.decode(),count),{}).setdefault(g,[]).append((i,size,b))
        for n in range(low,count,min(PARTS,count)):close(n,tables.get(n,{}))
    each=128
    return [[k for k,_ in books],[len(b) for b in body],[put(b''.join(body[a:a+each])) for a in range(0,count,each)],each]

def update(key,lock,root=Path('.'),workers=1):
    """Refresh lock['find93'] in place. Returns the number of books indexed, or None when nothing changed."""
    root=Path(root);vault=root/'vault'
    table=json.loads(re.search(r'\{.*\}',(root/'t2s.js').read_text('utf8'),re.S)[0])
    start(key,vault,table)
    side=lambda name,label=None:json.loads(gzip.decompress(opened(CIPHER,raw(lock[name]),label or name))) if lock.get(name) else {}
    cat=(vault/'c'/(lock['catalog']+'.bin')).read_bytes()
    book=json.loads(gzip.decompress(opened(CIPHER,cat)))
    extra,pairs,parts=side('supplement53','edition53'),side('pairs87'),side('parts92')
    wanted={}
    for d in book['docs']:
        for v in d['versions']:
            k=v.get('content')
            if not k or v.get('inline') or v.get('publicText'):continue
            text=extra.get(k,{}).get('hash') or book['texts'][k];row=pairs.get(k) or []
            pair=row[1] if len(row)>2 and row[2] else 0
            cut=bool(VOLUME.fullmatch(d['id']) and k in parts and parts[k][0]==text and (not pair or parts[k][1]==pair))
            wanted[k]=(text,pair,cut)
    old={'docs':{},'notes':{},'packs':[]};before=side('find93').get('at')
    if before:
        bp=vault/'f'/(before+'.bin')
        if not bp.exists():
            kept_bp=Path(os.environ.get('THESIS_SHARDS',r'D:\tools\workbench-ops\vault-shards'))/'kept'/f'f-{before}.bin'
            if kept_bp.exists() and sha(kept_bp.read_bytes())==before:
                bp.parent.mkdir(exist_ok=True);bp.write_bytes(kept_bp.read_bytes())
            else:
                for u in (f'https://a15888007552-source.github.io/thesis-vault-4/f/{before}.bin',
                          f'https://raw.githubusercontent.com/a15888007552-source/thesis-vault-4/main/f/{before}.bin'):
                    try:
                        with urllib.request.urlopen(urllib.request.Request(u,headers={'Cache-Control':'no-cache'}),timeout=20) as r:
                            raw_b=r.read()
                        if sha(raw_b)==before:
                            bp.parent.mkdir(exist_ok=True);bp.write_bytes(raw_b);break
                    except Exception:pass
        if bp.exists():old=get(before,'f')
    def same(k):
        r=old['docs'].get(k);w=wanted[k]
        return r and r[:2]==[w[0],w[1]] and (w[2] or r[3] or (not w[1] and (vault/'t'/(w[0]+'.bin')).stat().st_size<=SMALL))
    fresh=[k for k in wanted if not same(k)]
    if not fresh and set(old['docs'])==set(wanted):return None
    whole=not old['packs'] or len(old['packs'])>=MOST or len(fresh)>len(wanted)//4
    todo=list(wanted) if whole else fresh
    jobs=[(k,wanted[k][0],wanted[k][1],wanted[k][2],old['docs'][k] if same(k) else None) for k in todo]
    if workers>1 and len(jobs)>4:
        order=sorted(jobs,key=lambda j:-(vault/'t'/(j[1]+'.bin')).stat().st_size)
        with ProcessPoolExecutor(workers,initializer=start,initargs=(key,str(vault),table)) as e:done=list(e.map(read_book,order))
    else:done=list(map(read_book,jobs))
    keep=[k for k in wanted if same(k)]
    new={'docs':{k:old['docs'][k] for k in keep},'notes':{k:old['notes'][k] for k in keep if k in old['notes']},
         'packs':[] if whole else old['packs'],'unit':UNIT,'piece':PIECE}
    for k,row,notes,_ in done:
        new['docs'][k]=row
        if notes:new['notes'][k]=notes
    if done:new['packs']=new['packs']+[make_pack([(k,g) for k,_,_,g in done],[-(-row[2]//UNIT) for _,row,_,_ in done])]
    at=put(sealed(CIPHER,packed(new)))
    lock['find93']=base64.urlsafe_b64encode(sealed(CIPHER,packed({'at':at}),'find93')).decode().rstrip('=')
    # Published copies stay in the data repositories; only the local leftovers go.
    names=lambda t:{r[3] for r in t['docs'].values() if r[3]}|{f for p in t['packs'] for f in p[2]}
    for h in names(old)-names(new)|({before} if before else set())-{at}:(vault/'f'/(h+'.bin')).unlink(missing_ok=True)
    return len(done)

def main():
    path=Path('vault/lock.json');lock=json.loads(path.read_bytes());b=raw(lock['assistant'])
    key=AESGCM(raw(os.environ['THESIS_READER_KEY'])).decrypt(b[:12],b[12:],b'thesis18:assistant')
    n=update(key,lock)
    if n is not None:
        tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(lock,ensure_ascii=False,indent=2)+'\n',encoding='utf8');tmp.replace(path)
    print('search index:',n or 'nothing new')

if __name__=='__main__':main()
