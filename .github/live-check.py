"""上线后自动打开网站看一遍。不登录，不含任何密码。用法: python live-check.py [网址] [本地文件夹]"""
import hashlib,re,subprocess,sys,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright
SITE=(sys.argv[1] if len(sys.argv)>1 else 'https://a15888007552-source.github.io/masters-thesis-workbench').rstrip('/')
ROOT=Path(sys.argv[2] if len(sys.argv)>2 else '.')
bad=[]
def get(path):
    for i in range(3):
        try:
            with urllib.request.urlopen(SITE+'/'+path+('&' if '?' in path else '?')+'t='+str(time.time()),timeout=15) as r:return r.read()
        except Exception as e:err=e;time.sleep(2)
    return err
# 1 网页要用的文件都在，而且线上和仓库里是同一份
page=(ROOT/'index.html').read_text('utf8');shelf=(ROOT/'shelf-cache.js').read_text('utf8')
listed=re.search(r'const shell=\[(.*?)\]',shelf,re.S)[1]
names=set(re.findall(r'(?:src|href)="([\w./-]+\.(?:js|css|json|png)(?:\?[^"]*)?)"',page))|set(re.findall(r"'([\w./-]+\.(?:js|css|json|png|html)(?:\?[^']*)?)'",listed))|{'index.html','shelf-cache.js'}
tidy=lambda b:hashlib.sha256(b.replace(b'\r\n',b'\n')).digest()
def same(n):
    f=ROOT/n.split('?')[0]
    # 检查时只下载了一部分文件，没下载的直接向仓库要
    ours=f.read_bytes() if f.exists() else subprocess.run(['git','-C',str(ROOT),'show','HEAD:'+n.split('?')[0]],capture_output=True).stdout
    if not ours:return '仓库里没有 '+n
    for i in range(3):
        b=get(n)
        if isinstance(b,bytes) and tidy(b)==tidy(ours):return ''
        if isinstance(b,Exception):return '打不开 '+n+'：'+str(b)
        time.sleep(6)
    return '线上还是旧的 '+n
# GitHub 偶尔会把前一版再发布一次。先等线上换成最新的一版，最多等四分钟；一直没换，就说清楚线上是哪一版
git=lambda *a:subprocess.run(['git','-C',str(ROOT),*a],capture_output=True).stdout
MAIN=('index.html','shelf-cache.js','app.js')
def live():
    got=[get(n) for n in MAIN];return None if any(isinstance(b,Exception) for b in got) else [tidy(b) for b in got]
want=[tidy((ROOT/n).read_bytes()) for n in MAIN];now=None
for i in range(17):
    now=live()
    if now==want:break
    time.sleep(15)
if now and now!=want:
    name=lambda c:git('log','-1','--format=%h（%s）',c).decode('utf8','replace').strip()
    for c in git('log','-20','--format=%H').decode().split()[1:]:
        if [tidy(git('show',c+':'+n)) for n in MAIN]==now:
            print('网站打得开，但 GitHub 这次发布的是旧的一版 '+name(c)+'，最新的 '+name('HEAD')+' 还没有发布。再推送一次，或在 Actions 里重跑一次 pages build and deployment 就会换上。');sys.exit(1)
with ThreadPoolExecutor(8) as pool:bad+=[x for x in pool.map(same,sorted(names)) if x]
# 2 网页和离线清单写的版本号一致。更细的比对在 tools/check_versions.py，推送时由「版本号检查」跑
kept=dict(re.findall(r"'([\w./-]+)\?v=([\w.-]+)'",listed))
for f,v in re.findall(r'(?:src|href)="([\w./-]+\.(?:js|css))\?v=([\w.-]+)"',page):
    if kept.get(f)!=v:bad.append(f+' 的版本号对不上：index.html 写的是 '+v+'，shelf-cache.js '+('写的是 '+kept[f] if f in kept else '里没有'))
# 3 真的打开主要页面
quiet=re.compile('Transition was|AbortError|ResizeObserver')
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    tabs=[]
    for name,hash_,want in [('首页','#/','工作台'),('文献书库','#/nav','文献导航'),('总谱','#/doc/1918?v=1&p=8','阅读'),('论文','#/paper','我的论文'),('歌剧','#/opera','歌剧分场'),('章节','#/chapters?id=part1','论文章节'),('搜索','#/search?q=Busoni','检索结果'),('名师','#/masters','名师')]:
        tab=browser.new_context(viewport={'width':1600,'height':900},service_workers='block').new_page();errors=[]
        tab.on('pageerror',lambda e,errors=errors:errors.append(str(e)) if not quiet.search(str(e)) else None)
        tab.on('response',lambda r,errors=errors:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(SITE) else None)
        try:tab.goto(SITE+'/index.html',wait_until='commit',timeout=30000)
        except Exception as e:errors.append('打不开：'+str(e).splitlines()[0])
        tabs.append((name,hash_,want,tab,errors))
    for name,hash_,want,tab,errors in tabs:
        try:
            # 不登录，从登录框的公开入口进去，再打开各页
            tab.get_by_text('浏览公开原典').click(timeout=25000)
            tab.wait_for_function("()=>!document.querySelector('dialog[open]')",timeout=10000)
            tab.evaluate("h=>{location.hash=h}",hash_)
            tab.wait_for_function("t=>document.title.startsWith(t)&&(document.querySelector('main')?.innerText.trim().length>=4)",arg=want,timeout=20000);tab.wait_for_timeout(700)
        except Exception as e:errors.append('没有显示出来：'+str(e).splitlines()[0]+'；标题：'+tab.title())
        errors=list(dict.fromkeys(errors));print(name,'有错' if errors else '正常',*errors,flush=True);bad+=[name+'：'+x for x in errors]
    browser.close()
print('核对文件',len(names),'个',flush=True)
if bad:print('\n出错的地方：\n'+'\n'.join(bad));sys.exit(1)
print('全部正常')
