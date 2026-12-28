"""真浏览器断网试一遍。不登录，不含任何密码。用法: offline-check.py 线上网址 [本地文件夹]"""
import functools,http.server,os,sys,threading
from playwright.sync_api import sync_playwright
ROUTES=[('首页','#/','工作台'),('公开书库','#/nav','文献导航'),('总谱','#/doc/1918?v=1&p=8','阅读'),('搜索','#/search?q=Busoni','检索结果'),('章节','#/chapters?id=part1','论文章节'),('论文','#/paper','我的论文'),('名师','#/masters','名师'),('歌剧','#/opera','歌剧分场')]
OK="t=>document.title.startsWith(t)&&(document.querySelector('main')?.innerText.trim().length>=4)"
def enter(page,label):
    try:
        page.get_by_text('浏览公开原典').click(timeout=15000)
        page.wait_for_function("()=>!document.querySelector('dialog[open]')",timeout=10000);print(' ',label,'能打开',flush=True);return True
    except Exception:print(' ',label,'打不开；标题：',page.title(),flush=True);return False
def routes(page,label):
    for name,h,want in ROUTES:
        try:
            page.evaluate("h=>{location.hash=h}",h);page.wait_for_function(OK,arg=want,timeout=12000);page.wait_for_timeout(900)
            err=page.evaluate("()=>[...document.querySelectorAll('main .loading,main .empty,main [role=status]')].map(x=>x.innerText.trim()).filter(Boolean).join(' / ').slice(0,90)")
            pic=page.evaluate("()=>[...document.querySelectorAll('main canvas,main img')].filter(x=>(x.naturalWidth||x.width)>40).length")
            print('   ',label,name,'正常；图',pic,'；提示：'+err if err else '',flush=True)
        except Exception as e:print('   ',label,name,'不正常：',str(e).splitlines()[0],flush=True)
def theme(page,label):
    for _ in range(2):
        a=page.evaluate("()=>document.documentElement.dataset.theme||''");page.locator('#wb-theme').click()
        try:page.wait_for_function("a=>(document.documentElement.dataset.theme||'')!==a",arg=a,timeout=8000);print('   ',label,'明暗切换到',page.evaluate("()=>document.documentElement.dataset.theme"),flush=True)
        except Exception:print('   ',label,'明暗切换没反应',flush=True)
        page.wait_for_timeout(1800)
def run(p,site,local):
    b=p.chromium.launch(channel='chrome');print('==',site,flush=True)
    def fresh():
        c=b.new_context(viewport={'width':1440,'height':900},service_workers='allow');t=c.new_page();t.on('pageerror',lambda e:print('    页面报错：',str(e)[:160],flush=True));return c,t
    def visit(t):
        t.goto(site+'/',wait_until='load',timeout=45000)
        if local:t.evaluate("()=>navigator.serviceWorker.register('shelf-cache.js',{updateViaCache:'none'})")
        t.wait_for_function("()=>navigator.serviceWorker.controller",timeout=45000);t.wait_for_timeout(2500)
    def cut(c,t):
        c.set_offline(True)
        print('  真的断了：',t.evaluate("()=>Promise.all(['vault/lock.json?x='+Math.random(),'GEMINI.md?x='+Math.random()].map(u=>fetch(u,{cache:'no-store'}).then(()=>false,()=>true))).then(a=>a.every(Boolean))"),flush=True)
    c,t=fresh();visit(t);print(' 只联网开过一次',flush=True);cut(c,t)
    try:t.reload(wait_until='load',timeout=30000)
    except Exception as e:print('  刷新：',str(e).splitlines()[0],flush=True)
    if enter(t,'断网刷新'):routes(t,'断网');theme(t,'断网')
    c.close()
    c,t=fresh();visit(t);t.reload(wait_until='load');t.wait_for_timeout(2500);print(' 联网开过两次，各页看过一遍',flush=True)
    if enter(t,'联网'):routes(t,'联网');theme(t,'联网')
    cut(c,t)
    try:t.reload(wait_until='load',timeout=30000)
    except Exception as e:print('  刷新：',str(e).splitlines()[0],flush=True)
    if enter(t,'断网刷新'):routes(t,'断网');theme(t,'断网')
    b.close()
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def translate_path(self,path):return super().translate_path(path.replace('/masters-thesis-workbench','',1))
with sync_playwright() as p:
    if len(sys.argv)>2:
        os.chdir(sys.argv[2]);s=http.server.ThreadingHTTPServer(('localhost',8123),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
        run(p,'http://localhost:8123/masters-thesis-workbench',True)
    run(p,sys.argv[1].rstrip('/'),False)
