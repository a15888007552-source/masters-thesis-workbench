"""Cut each Grove volume into 16-page parts, so the reader fetches one part instead of the whole volume.
The whole files stay as they are. lock['parts92'] names the exact files the parts were cut from; the
reader ignores parts that no longer match and opens the whole volume. Run from the repository root with
THESIS_READER_KEY, or call update() with an open cipher (the packer and sync_pairs.py do)."""
import base64,gzip,hashlib,json,os,re,sys
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

STEP=16
VOLUME=re.compile(r'z-grove-vol-[a-z]')
raw=lambda s:base64.urlsafe_b64decode(s+'===')
sha=lambda b:hashlib.sha256(b).hexdigest()

def opened(cipher,b,label='payload'):
    return cipher.decrypt(b[:12],b[12:],('thesis18:'+label).encode())

def sealed(cipher,b,label='payload'):
    iv=os.urandom(12)
    return iv+cipher.encrypt(iv,b,('thesis18:'+label).encode())

def packed(o):
    return gzip.compress(json.dumps(o,ensure_ascii=False,separators=(',',':')).encode(),mtime=0)

def update(cipher,lock,root=Path('.'),only=None):
    """Refresh lock['parts92'] in place. Returns the volumes that were cut again."""
    import fitz
    vault=Path(root)/'vault'
    def get(folder,h):
        b=(vault/folder/(h+'.bin')).read_bytes()
        if sha(b)!=h:raise ValueError('Corrupt file '+h)
        return opened(cipher,b)
    load=lambda h:json.loads(gzip.decompress(get('t',h)))
    side=lambda name:json.loads(gzip.decompress(opened(cipher,raw(lock[name]),name))) if lock.get(name) else {}
    def put(folder,body):
        b=sealed(cipher,body);h=sha(b);(vault/folder/(h+'.bin')).write_bytes(b);return h
    book=json.loads(gzip.decompress(get('c',lock['catalog'])))
    extra=json.loads(gzip.decompress(opened(cipher,raw(lock['supplement53']),'edition53')))
    pairs,old,table,done=side('pairs87'),side('parts92'),{},[]
    for doc in book['docs']:
        if not VOLUME.fullmatch(doc['id']):continue
        v=doc['versions'][0];k=v['content']
        text=extra.get(k,{}).get('hash') or book['texts'][k]
        size,kind,chunks=book['files'][v['file']]
        if k not in pairs or kind!='application/pdf':continue
        source=[text,pairs[k][1],chunks[0]]
        if k in old and old[k][:3]==source or only and doc['id'] not in only:
            if k in old:table[k]=old[k]
            continue
        pages=load(text)[k]['pages'];links=load(pairs[k][1])
        count=len(pages)
        if [p['page'] for p in pages]!=list(range(1,count+1)) or any(str(p.get('label'))!=str(p['page']) for p in pages):
            print(k,'not split: unusual page numbers');continue
        # Same test the reader applies to the whole volume: links only count for the text they were made for.
        good=lambda p:links['guard'].get(str(p['page']))==sha(((p.get('text') or '')+'\0'+(p.get('zh') or '')).encode())
        if links['key']!=k or not all(map(good,pages)):
            print(k,'not split: links need syncing');continue
        if any(len(r)>6 and r[6] or len(r)>7 and r[7] for p in links['pages'].values() for r in p.get('links') or []):
            print(k,'not split: links cross pages');continue
        # Incremental reuse: if PDF source chunk is unchanged and previous parts exist, reuse PDF parts & unchanged 16-page text parts!
        old_index=None
        if k in old and len(old[k])>=4 and old[k][2]==chunks[0]:
            old_idx_file=vault/'t'/(old[k][3]+'.bin')
            if old_idx_file.exists():
                try:
                    cand=load(old[k][3])
                    if cand.get('step')==STEP and cand.get('count')==count and len(cand.get('pdf') or [])==len(range(0,count,STEP)):
                        old_index=cand
                except Exception:
                    old_index=None
        reuse_pdf=bool(old_index and all((vault/'p'/(r[1]+'.bin')).exists() for r in old_index['pdf']))
        pdf=None
        if not reuse_pdf:
            pdf=fitz.open('pdf',b''.join(get('p',h) for h in chunks))
            if len(pdf)!=count:print(k,'not split: PDF has',len(pdf),'pages');continue
        old_text_parts=(old_index.get('text') or []) if old_index else []
        body,scan=[],[]
        reused_t=0
        for idx,a in enumerate(range(0,count,STEP)):
            some=pages[a:a+STEP]
            part_obj={'pages':some,'links':{str(p['page']):links['pages'][str(p['page'])] for p in some if str(p['page']) in links['pages']}}
            part_h=None
            if idx<len(old_text_parts):
                oh=old_text_parts[idx]
                if (vault/'t'/(oh+'.bin')).exists():
                    try:
                        if load(oh)==part_obj:
                            part_h=oh
                            reused_t+=1
                    except Exception:
                        part_h=None
            if not part_h:
                part_h=put('t',packed(part_obj))
            body.append(part_h)
            if reuse_pdf:
                scan.append(old_index['pdf'][idx])
            else:
                cut=fitz.open();cut.insert_pdf(pdf,from_page=a,to_page=min(a+STEP,count)-1)
                b=cut.tobytes(garbage=4,deflate=True,use_objstms=1);cut.close()
                check=fitz.open('pdf',b)
                if any(check[i].get_text()!=pdf[a+i].get_text() for i in range(len(some))):raise ValueError(k+' PDF part differs')
                check.close();scan.append([len(b),put('p',b)])
        if pdf is not None:pdf.close()
        table[k]=source+[put('t',packed({'step':STEP,'count':count,'text':body,'pdf':scan}))];done.append(k)
    if table!=old:lock['parts92']=base64.urlsafe_b64encode(sealed(cipher,packed(table),'parts92')).decode().rstrip('=')
    # Published copies stay in the data repositories; only the unreferenced local leftovers go.
    new_used=set()
    for k,row in table.items():
        if len(row)>=4:
            new_used.add(('t',row[3]))
            f_idx=vault/'t'/(row[3]+'.bin')
            if f_idx.exists():
                try:
                    ix=load(row[3])
                    for h in ix.get('text') or ():new_used.add(('t',h))
                    for r in ix.get('pdf') or ():new_used.add(('p',r[1]))
                except Exception:
                    pass
    for k,row in old.items():
        if table.get(k)==row:continue
        file=vault/'t'/(row[3]+'.bin')
        if not file.exists():continue
        index=load(row[3])
        for folder,h in [('t',h) for h in index['text']]+[('p',r[1]) for r in index['pdf']]+[('t',row[3])]:
            if (folder,h) not in new_used:
                (vault/folder/(h+'.bin')).unlink(missing_ok=True)
    return done

def main():
    path=Path('vault/lock.json');lock=json.loads(path.read_bytes());b=raw(lock['assistant'])
    cipher=AESGCM(AESGCM(raw(os.environ['THESIS_READER_KEY'])).decrypt(b[:12],b[12:],b'thesis18:assistant'))
    done=update(cipher,lock)
    if done:
        tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(lock,ensure_ascii=False,indent=2)+'\n',encoding='utf8');tmp.replace(path)
    print('split:',', '.join(done) or 'nothing new')

if __name__=='__main__':main()
