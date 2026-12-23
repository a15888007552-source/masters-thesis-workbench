"""Write grove/<letter>.json and grove/meta.json from grove-index.json and grove-zh.json.
Run from the repository root; --check only reports whether they are current."""
import json,sys
from pathlib import Path

def build():
    index=json.loads(Path('grove-index.json').read_text('utf8'))
    zh=json.loads(Path('grove-zh.json').read_text('utf8'))
    out={};counts={};translated=0
    for letter,rows in sorted(index['vols'].items()):
        names=zh.get(letter) if isinstance(zh.get(letter),list) else []
        names=[str(names[i] or '').strip() if i<len(names) else '' for i in range(len(rows))]
        out[letter]=[[r[0],r[1],names[i]] if names[i] else [r[0],r[1]] for i,r in enumerate(rows)]
        counts[letter]=len(rows);translated+=sum(map(bool,names))
    out['meta']={'total':index['total'],'zh':translated,'counts':counts}
    return {k+'.json':json.dumps(v,ensure_ascii=False,separators=(',',':'))+'\n' for k,v in out.items()}

def main(check):
    folder=Path('grove');stale=[]
    for name,text in build().items():
        path=folder/name
        if path.exists() and path.read_bytes().replace(b'\r\n',b'\n')==text.encode():continue
        stale.append(name)
        if not check:
            folder.mkdir(exist_ok=True);path.write_bytes(text.encode())
    print(('stale: ' if check else 'written: ')+(', '.join(stale) or 'none'))
    return 1 if check and stale else 0

if __name__=='__main__':sys.exit(main('--check' in sys.argv))
