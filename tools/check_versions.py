"""比对网页脚本和样式的版本号，推送前跑一遍。只用 Python 自带的东西，不联网，不改文件。

    python tools/check_versions.py          查当前文件夹，没提交的改动也算
    python tools/check_versions.py 提交号    查某一次提交

查三件事，查出问题时退出码是 1：
1 同一个文件在 index.html、shelf-cache.js、app.js 和其他脚本样式里写的版本号要一样
2 index.html 用到的脚本和样式，shelf-cache.js 的离线清单里都要有
3 文件内容改了，版本号要跟着换；清单里没有版本号的文件改了，release 要跟着换
"""
import fnmatch,functools,os,posixpath,re,subprocess,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
PAGE,SHELF='index.html','shelf-cache.js'
# 别人写好的库和成批的字体文件，里面不会引用本站的脚本
SKIP=re.compile(r'^(?:cmaps|wasm|standard_fonts|ocr|abcjs|vault|grove)/|\.min\.m?js$')
EXT=r'\.(?:js|mjs|css|bin)'
PLAIN=re.compile(r'''(?<=["'`(])((?:\.{1,2}/)*\w[\w./-]*'''+EXT+r''')\?v=([\w.-]+)(?=["'`)])''')
# 拼出来的地址，例如 './listen/'+slug+'/opera.js?v='+(braut?'2':'1')：没有固定的版本号，就把算式当版本号
BUILT=re.compile(r'''(['"`])([\w./-]*/)\1\s*\+\s*[\w.$]+\s*\+\s*(['"`])([\w./-]*'''+EXT+r''')\?v=([\w.-]*)\3(\s*\+\s*(?:\([^()]*\)|[\w.$]+))?''')

@functools.lru_cache(None)
def git(*a):
    r=subprocess.run(['git','-C',str(ROOT),*a],capture_output=True)
    return r.stdout.decode('utf8','replace') if not r.returncode else None

class Tree:
    """某次提交，或者 rev=None 时是当前文件夹。"""
    def __init__(self,rev=None):self.rev=rev;self.text={};self.found={};self.lines={}
    def read(self,p):
        if p not in self.text:
            if self.rev:self.text[p]=git('show',self.rev+':'+p)
            else:
                f=ROOT/p;self.text[p]=f.read_text('utf8','replace') if f.is_file() else None
        return self.text[p]
    def id(self,p):
        if self.rev:
            if not hasattr(self,'ids'):self.ids={x.split('\t')[1]:x.split()[2] for x in (git('-c','core.quotePath=false','ls-tree','-r',self.rev) or '').split('\n') if x}
            return self.ids.get(p)
        return (git('hash-object','--path='+p,'--',str(ROOT/p)) or '').strip() if (ROOT/p).is_file() else None
    def files(self):
        if self.rev:self.id('');return set(self.ids)
        return {x for x in (git('-c','core.quotePath=false','ls-files','-co','--exclude-standard') or '').split('\n') if x and (ROOT/x).is_file()}
    def refs(self,src):
        """这个文件里写了哪些带版本号的地址：[(路径, 版本号, 是不是拼出来的)]，行号另存在 lines 里"""
        if src not in self.found:
            s=self.read(src) or '';here=posixpath.dirname(src)
            at=lambda p:posixpath.normpath(posixpath.join(here if p.startswith('.') or src.endswith('.css') else '',p))
            got=[]
            for b,rule in ((False,PLAIN),(True,BUILT)):
                for m in rule.finditer(s):
                    x=(at(m[2]+'*'+m[4]),m[5]+re.sub(r'\s','',m[6] or ''),b) if b else (at(m[1]),m[2],b)
                    got.append(x);self.lines.setdefault((src,)+x[:2],[]).append(s.count('\n',0,m.start())+1)
            self.found[src]=got
        return self.found[src]
    def shell(self):
        m=re.search(r'const shell=\[(.*?)\]',self.read(SHELF) or '',re.S)
        return re.findall(r"'([^']*)'",m[1]) if m else []
    def release(self):
        m=re.search(r"const release='([^']*)'",self.read(SHELF) or '');return m[1] if m else ''

tree_at=functools.lru_cache(None)(Tree)

def check(rev=None):
    """返回 [(文件, 说明)]。空的就是都对上了。"""
    now=Tree(rev);files=now.files();bad=[]
    dirty=set() if rev else set((git('-c','core.quotePath=false','diff','--name-only','HEAD') or '').split('\n'))
    scan=[f for f in sorted(files) if f in (PAGE,SHELF) or re.search(r'\.(?:js|css)$',f) and not SKIP.search(f)]
    fixed,built={},{}
    for src in scan:
        for p,v,b in now.refs(src):
            for f in ([x for x in files if fnmatch.fnmatchcase(x,p) and x.count('/')==p.count('/')] if b else [p]):
                (built if b else fixed).setdefault(f,{}).setdefault(v,set()).add(src)
    # 1 各处写的版本号一样
    split=set()
    for f,vs in sorted(fixed.items()):
        if f not in files:bad.append((f,'有地方在用，但仓库里没有这个文件：'+'、'.join(sorted(set().union(*vs.values())))));continue
        if len(vs)>1:split.add(f);bad.append((f,'版本号对不上：'+'；'.join('、'.join(s+' 第 '+'、'.join(map(str,now.lines[s,f,v]))+' 行' for s in sorted(ss))+'写的是 '+v for v,ss in sorted(vs.items(),key=lambda x:sorted(x[1])))))
    # 2 网页用到的都在离线清单里
    shell=now.shell();listed={x.split('?')[0] for x in shell}
    for f in sorted(set(re.findall(r'<(?:script|link)[^>]*?(?:src|href)="([\w./-]+\.(?:js|css))[?"]',now.read(PAGE) or ''))-listed):
        bad.append((f,'index.html 在用，shelf-cache.js 的离线清单里没有'))
    # 3 内容改了，版本号跟着换
    def stale(f,label,srcs,had):
        """从最近一次改动往回找：改动之前就已经是这个版本号，说明改的时候没换。"""
        steps=(git('log','--format=%H %P',now.rev or 'HEAD','--',f) or '').strip().split('\n')
        steps=[x.split() for x in steps if x]
        if f in dirty:steps.insert(0,['还没提交的改动','HEAD'])
        first=None
        for i,step in enumerate(steps):
            if len(step)<2 or not had(tree_at(step[1])) or not tree_at(step[1]).id(f):break
            first=step
        # 改过又改回原样的不算
        if first and tree_at(first[1]).id(f)!=now.id(f):
            who=first[0] if first[0].startswith('还') else (git('log','-1','--format=%h（%an，%ad）','--date=format:%m-%d %H:%M',first[0]) or '').strip()
            bad.append((f,'内容改了，'+label+'；从 '+who+' 开始没换'))
    for f,vs in sorted(fixed.items()):
        if f in files and f not in split:
            v,srcs=next(iter(vs.items()))
            stale(f,'版本号还是 '+v+'，写在 '+'、'.join(sorted(srcs)),srcs,lambda t:any((f,v,False) in t.refs(s) for s in srcs))
    for f,vs in sorted(built.items()):
        if f not in fixed and len(vs)==1:
            v,srcs=next(iter(vs.items()))
            stale(f,'版本号还是 '+v+'，写在 '+'、'.join(sorted(srcs)),srcs,lambda t:any(b and w==v and fnmatch.fnmatchcase(f,p) for s in srcs for p,w,b in t.refs(s)))
    name=now.release()
    for f in sorted(x for x in shell if x and '?' not in x and x!=PAGE):
        if f not in files:bad.append((f,'离线清单里有，但仓库里没有这个文件'))
        else:stale(f,'它没有版本号，要靠 shelf-cache.js 的 release 换新，release 还是 '+name,[SHELF],lambda t:t.release()==name and f in t.shell())
    return bad

if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    bad=check(sys.argv[1] if len(sys.argv)>1 else None)
    if not bad:print('版本号都对上了');sys.exit(0)
    print('版本号有 '+str(len(bad))+' 处要改：')
    if os.environ.get('GITHUB_ACTIONS'): # 在 GitHub 的运行页最上面直接显示
        for f,why in bad:print('::error file='+f+',title=版本号没对上::'+f+'：'+why)
    for f,why in bad:print('- '+f+'：'+why)
    print('\n改法：给文件换一个没用过的版本号，index.html、shelf-cache.js 和用到它的脚本里一起改；app.js 或 shelf-cache.js 清单变了，release 也换新。改完再跑一遍。')
    sys.exit(1)
