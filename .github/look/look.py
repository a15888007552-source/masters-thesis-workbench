"""真浏览器里看登录后的页面和听谱页。全部是假书库、假论文、假录音，不连真网站，不含任何真密码。用法: look.py 仓库 部分"""
import base64,functools,http.server,json,mimetypes,os,re,ssl,subprocess,sys,threading,time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(sys.argv[1]).resolve();PART=sys.argv[2];HERE=Path(__file__).resolve().parent;OUT=Path('shots');OUT.mkdir(exist_ok=True)
FAKE=json.loads((HERE/'fake.json').read_text());b64=base64.b64decode;PASS='fake-pass-0000'
SITE='https://a15888007552-source.github.io/masters-thesis-workbench/'
state={'ver':'A','block':set(),'log':[]}
def swap(path,data):
    # B 版：同一套网页换了版本号，模拟“网站刚更新”
    if state['ver']!='B':return data
    if path in('','index.html','shelf-cache.js'):
        t=data.decode('utf8');t=re.sub(r'(app\.js\?v=[\w.-]+)',r'\1-b',t)
        if path=='shelf-cache.js':t=re.sub(r"const release='([\w-]+)'",r"const release='\1-b'",t)
        return t.encode('utf8')
    if path=='app.js':return data+b'\n;window.__B=1;'
    return data
class H(http.server.BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a):pass
    def do_GET(self):
        host=self.headers.get('Host','').split(':')[0];path=self.path.split('?')[0];code=200;data=None;typ='application/octet-stream'
        from urllib.parse import unquote
        p=unquote(path)
        if host.endswith('github.io') and p.startswith('/masters-thesis-workbench/'):
            f=p[len('/masters-thesis-workbench/'):]
            state['log'].append(f)
            if f in state['block']:code=503;data=b''
            elif f=='vault/lock.json':data=json.dumps(FAKE['lock']).encode();typ='application/json'
            elif f=='masters/index.bin':data=b64(FAKE['masters'])
            elif f=='outline/outline.bin':data=b64(FAKE['outline'])
            elif re.match(r'listen/.*\.bin$',f):data=b'x'
            else:
                q=ROOT/(f or 'index.html')
                if q.is_file() and ROOT in q.resolve().parents:data=swap(f,q.read_bytes());typ=mimetypes.guess_type(q.name)[0] or typ
                if f=='' or f.endswith('.html'):typ='text/html; charset=utf-8'
                if f.endswith('.js') or f.endswith('.mjs'):typ='text/javascript; charset=utf-8'
        else:
            m=re.search(r'thesis-vault-\d/.*?(\w/[0-9a-f]{64})\.bin$',p)
            if m and m[1] in FAKE['files']:data=b64(FAKE['files'][m[1]])
        if data is None:code=404;data=b''
        self.send_response(code);self.send_header('Content-Type',typ);self.send_header('Content-Length',str(len(data)));self.send_header('Access-Control-Allow-Origin','*');self.send_header('Cache-Control','max-age=0' );self.end_headers()
        try:self.wfile.write(data)
        except OSError:pass
def serve():
    if not Path('c.pem').exists():subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-keyout','k.pem','-out','c.pem','-days','2','-subj','/CN=test'],check=True,capture_output=True)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',8443),H);c=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);c.load_cert_chain('c.pem','k.pem');s.socket=c.wrap_socket(s.socket,server_side=True,do_handshake_on_connect=False);threading.Thread(target=s.serve_forever,daemon=True).start()
def say(*a):print(*a,flush=True)
ARGS=['--host-resolver-rules=MAP * 127.0.0.1:8443','--ignore-certificate-errors','--autoplay-policy=no-user-gesture-required']
def new(b,w=1440,ht=900,sw='block',touch=False):
    c=b.new_context(viewport={'width':w,'height':ht},service_workers=sw,ignore_https_errors=True,bypass_csp=True,has_touch=touch,locale='zh-CN');t=c.new_page();t.errs=[]
    t.on('pageerror',lambda e:t.errs.append(str(e).splitlines()[0][:200]) if 'Transition' not in str(e) and 'AbortError' not in str(e) else None)
    t.on('console',lambda m:t.errs.append('console '+m.text[:200]) if m.type=='error' and 'Failed to load resource' not in m.text else None);return c,t
def login(t,h='#/'):
    t.goto(SITE+h,wait_until='load');t.locator('#wb-pass').fill(PASS);t.get_by_text('进入工作台',exact=True).click();t.wait_for_function("()=>!document.querySelector('dialog[open]')",timeout=30000)
def kit(t):
    for f in('kit.js','shapes.js'):t.evaluate((HERE/f).read_text()+';0')
def shot(t,name):t.screenshot(path=str(OUT/(name+'.jpg')),type='jpeg',quality=62)
def flush(t,label):
    for e in dict.fromkeys(t.errs):say('   报错',label,e)
    t.errs.clear()
SIZES=[('宽',1440,900),('中',1024,768),('矮',1280,600),('手机',390,844)]
def look(t,name):
    """在几种窗口大小里查排版，拍宽屏和手机的明暗四张"""
    for lab,w,ht in SIZES:
        t.set_viewport_size({'width':w,'height':ht});t.wait_for_timeout(260);t.evaluate("()=>kit.ratio(kit.D())")
        for x in t.evaluate("()=>kit.audit(kit.D())")[:14]:say('   ',lab,x)
        if lab in('宽','手机'):
            shot(t,name+('-w' if lab=='宽' else '-p'));t.evaluate("()=>kit.theme('dark')");t.wait_for_timeout(120);shot(t,name+('-wd' if lab=='宽' else '-pd'));t.evaluate("()=>kit.theme('light')")
        if lab=='手机':
            t.evaluate("()=>kit.D().querySelector('.lr-main')?.scrollTo(0,0)")
    t.set_viewport_size({'width':1440,'height':900});t.wait_for_timeout(150)
def modules():
    app=(ROOT/'app.js').read_text('utf8');out=[]
    for js in dict.fromkeys(re.findall(r"import\('\./(listen/[\w/]+)\.js\?v=[\w.]+'\)\.then\(api",app)):
        if 'paper/' in js:continue
        out.append({'js':js,'css':[str(x.relative_to(ROOT)) for x in (ROOT/js).parent.glob('*.css')] if js.count('/')>1 else [js+'.css'],'name':js.split('/')[-2] if js.count('/')>1 else js.split('/')[-1]})
    for m in out:
        if m['name']=='qian':m.update(count=8,kinds=['image/webp']*3+['audio/mpeg']*5)
    for slug,paper in [('turandot','x'),('brautwahl','b'),('arlecchino','a'),('elegien','el'),('bach253','fb'),('chopin213','ch'),('sonatinas','sh'),('bwv903','bw')]:
        out.append({'js':'listen/bwv903/dual' if slug=='bwv903' else 'listen/faust/reader','opera':'listen/'+slug+'/opera.js','paper':paper,'css':['listen/turandot/opera.css','listen/faust/reader.css']+(['listen/bwv903/dual.css'] if slug=='bwv903' else []),'name':'opera-'+slug})
    for g in('liu','xu'):out.append({'js':'listen/faust/reader','opera':'listen/faust/'+g+'.js','group':g,'paper':None,'css':['listen/faust/reader.css'],'name':'faust-'+g})
    return out
def listen(b,k,n):
    c,t=new(b);login(t,'#/doc/m-p1');t.wait_for_selector('.mp-paper p');kit(t);t.wait_for_timeout(1500)
    ms=modules();say('听谱页',len(ms),'套');flush(t,'打开论文')
    for m in ms[k::n]:
        say('==',m['name'])
        try:
            for x in m['css']:t.evaluate("x=>{if(!document.querySelector('link[data-t=\"'+x+'\"]')){const l=document.createElement('link');l.rel='stylesheet';l.dataset.t=x;l.href='/masters-thesis-workbench/'+x;document.head.append(l)}}",x)
            t.wait_for_timeout(200);r=t.evaluate("m=>kit.mount(m)",m);say('   数据段',r['n'],'换成新版面' if r['dlg'] else '没有换上新版面')
            if not t.evaluate("()=>!!kit.D()"):say('   没打开');flush(t,'');continue
            t.evaluate("()=>kit.ratio(kit.D())");v=t.evaluate("()=>kit.play()");look(t,'L-'+m['name'])
            for x in t.evaluate("()=>kit.drive()"):say('   ',x)
            for x in t.evaluate("()=>kit.tour()"):say('   ',x)
            t.keyboard.press('Escape');t.wait_for_timeout(200)
            if t.evaluate("()=>!!document.querySelector('dialog[open]')"):say('    按 Esc 关不掉')
        except Exception as e:say('   出错',str(e).splitlines()[0][:300])
        flush(t,'')
        try:t.evaluate("()=>kit.unmount()")
        except Exception:pass
    c.close()
def paper(b):
    c,t=new(b);login(t,'#/doc/m-p1');t.wait_for_selector('.mp-paper p');kit(t);t.wait_for_timeout(1500)
    for doc,sh in [('m-p12','one'),('m-p426','many')]:
        say('== 通用播放器',sh)
        try:
            say('   页内入口',t.evaluate("([d,s])=>kit.paper(d,shapes[s])",[doc,sh])['n']);t.evaluate("()=>kit.play()");look(t,'L-paper-'+sh)
            for x in t.evaluate("()=>kit.drive()"):say('   ',x)
            t.keyboard.press('Escape');t.wait_for_timeout(200)
        except Exception as e:say('   出错',str(e).splitlines()[0][:300])
        # 页边的声波入口
        for lab,w,ht in SIZES:
            t.set_viewport_size({'width':w,'height':ht});t.wait_for_timeout(500);t.evaluate("()=>document.querySelector('.paper-in')?.scrollIntoView({block:'center'})");t.wait_for_timeout(400)
            for x in t.evaluate("()=>kit.audit(document.querySelector('.mp-wrap')).filter(x=>!/看不到谱面/.test(x)).slice(0,8)"):say('    入口',lab,x)
            if lab in('宽','手机'):
                try:t.locator('.paper-in').first.hover(timeout=2000)
                except Exception as e:say('    入口悬停不了',str(e).splitlines()[0][:120])
                t.wait_for_timeout(350);shot(t,'E-'+sh+('-w' if lab=='宽' else '-p'));t.evaluate("()=>kit.theme('dark')");t.wait_for_timeout(100);shot(t,'E-'+sh+('-wd' if lab=='宽' else '-pd'));t.evaluate("()=>kit.theme('light')")
        t.set_viewport_size({'width':1440,'height':900});flush(t,sh)
    c.close()
PAGES=[('home','#/'),('nav','#/nav'),('masters','#/masters'),('who','#/masters/who/a'),('paper','#/doc/m-p1'),('thesis','#/doc/m-p3'),('thesis4','#/doc/m-p3?v=1&p=4'),('book','#/doc/fk1?v=1&p=3'),('chapters','#/chapters?id=part1'),('mypaper','#/paper'),('opera','#/opera'),('search','#/search?q=Arlecchino'),('adv','#/adv'),('data','#/data'),('grove','#/nav?filter=grove'),('rt','#/roundtable')]
NOTES="""()=>{const N=(id,p,kind,body,quote,title)=>({created:1766000000000+p*1000+id.length,id,page:p,lang:'original',body,quote,kind,title,ink:3});
localStorage.setItem('thesis:v1:m-p1:0',JSON.stringify([N('n1',1,'批注','这里可以和书信对着看。','布索尼把喜剧看作对歌剧惯例的一次检讨'),N('n2',1,'总结','序幕先推远，再拉回。','','序幕的作用'),N('n3',2,'解释','“轻盈”指织体，不是速度。\\n另见第 5 页。','作曲家在书信中多次谈到“轻盈”'),N('n4',3,'启发','能不能用同样的办法看结尾？','角色没有真正的咏叹调')]));localStorage.setItem('thesis:v1:fk1:0',JSON.stringify([N('k1',3,'批注','假书的笔记','')]))}"""
def pages(b):
    for lab,w,ht in [('w',1440,900),('n',900,800),('p',390,844)]:
        c,t=new(b,w,ht,touch=lab=='p');t.goto(SITE+'icons/icon-192.png');t.evaluate(NOTES);login(t);kit(t)
        for name,h in PAGES:
            try:
                t.evaluate("h=>{location.hash=h}",h);t.wait_for_timeout(1500)
                if name=='thesis4':t.wait_for_timeout(600)
                for x in t.evaluate("()=>kit.audit(document.querySelector('#wb-main')||document.body).filter(x=>!/看不到谱面/.test(x)).slice(0,10)"):say('  ',lab,name,x)
                shot(t,'P-'+name+'-'+lab)
                if lab!='n':t.evaluate("()=>kit.theme('dark')");t.wait_for_timeout(250);
                if name=='book' and lab!='n':say('  ',lab,'译文条',t.evaluate("()=>{const e=document.querySelector('.zh-turn');if(!e)return '没有';let p=e.parentElement;while(p&&getComputedStyle(p).backgroundColor==='rgba(0, 0, 0, 0)')p=p.parentElement;return getComputedStyle(e).backgroundColor+' 外层 '+(p?getComputedStyle(p).backgroundColor+' '+p.className:'')}"))
                if lab!='n':shot(t,'P-'+name+'-'+lab+'d');t.evaluate("()=>kit.theme('light')")
            except Exception as e:say('  ',lab,name,'出错',str(e).splitlines()[0][:200])
            flush(t,lab+' '+name)
        c.close()
def cache(b):
    ctl="()=>navigator.serviceWorker.controller"
    guest=lambda t:t.get_by_text('浏览公开原典').click(timeout=15000)
    shut="()=>!document.querySelector('dialog[open]')"
    def first(c,t):
        t.goto(SITE,wait_until='load');t.wait_for_function(ctl,timeout=30000);t.wait_for_timeout(1500)
    say('== 1 网站刚更新，第一下点「浏览公开原典」');state['ver']='A';c,t=new(b,sw='allow');first(c,t);state['ver']='B';t.goto(SITE+'?x=1',wait_until='load')
    try:t.wait_for_function("()=>window._swUpdated||window.__B",timeout=25000)
    except Exception:say('   没等到换版')
    say('   换版标记',t.evaluate("()=>[!!window._swUpdated,!!window.__B]"));t.evaluate("()=>{window.__same=1}");guest(t);t.wait_for_timeout(3500)
    say('   点一下之后：门关了吗',t.evaluate(shut),'；网页刷新过吗',not t.evaluate("()=>!!window.__same"),'；用上新版了吗',t.evaluate("()=>!!window.__B"));flush(t,'');c.close()
    say('== 2 登录以后网站更新：正写着批注，直接点别的页');state['ver']='A';c,t=new(b,sw='allow');first(c,t);login(t,'?y=1#/doc/m-p1');t.wait_for_selector('.mp-paper p');t.wait_for_timeout(1500);state['ver']='B'
    t.evaluate("()=>navigator.serviceWorker.getRegistration().then(r=>r.update())")
    try:t.wait_for_function("()=>window._swUpdated",timeout=25000)
    except Exception:say('   没等到换版')
    t.locator('.mp-col-add').first.click();t.locator('.pp-editing input.pp-in').fill('写到一半的标题');t.keyboard.press('Tab');t.keyboard.type('正文也写了一半');t.wait_for_timeout(200)
    t.evaluate("()=>{window.__same=1}");t.locator('[data-nav="masters"]').first.click();t.wait_for_timeout(4000)
    say('   批注存下了吗','写到一半的标题' in (t.evaluate("()=>localStorage.getItem('thesis:v1:m-p1:0')||''")),'；刷新过吗',not t.evaluate("()=>!!window.__same"),'；还在登录里吗',t.evaluate(shut),'；到名师页了吗',t.title(),'；新版',t.evaluate("()=>!!window.__B"));flush(t,'');c.close()
    say('== 3 网站更新到一半就断网：新网页存进来了，新的缓存脚本还没装');state['ver']='A';c,t=new(b,sw='allow');first(c,t);state['ver']='B';state['block']={'shelf-cache.js'};t.goto('about:blank');t.goto(SITE,wait_until='load');t.wait_for_timeout(3000);say('   本机存的网页是新版吗',t.evaluate("async()=>{const o=[];for(const k of await caches.keys())if(k.startsWith('wb-masters')){const r=await(await caches.open(k)).match('./');o.push(k.slice(-8)+' '+/-b\"/.test(await r.text()))}return o.join('；')}"));c.set_offline(True)
    for u in(SITE,SITE+'#/nav'):
        try:
            t.goto('about:blank');t.goto(u,wait_until='load',timeout=20000);guest(t);t.wait_for_timeout(1500);say('   断网打开',u[len(SITE):] or '首页','：门关了吗',t.evaluate(shut),'标题',t.title())
        except Exception as e:say('   断网打开',u[len(SITE):] or '首页','：打不开',str(e).splitlines()[0][:120])
        flush(t,'')
    state['block']=set();c.close()
    say('== 4 装好以后断网');state['ver']='A';c,t=new(b,sw='allow');first(c,t);c.set_offline(True)
    try:t.reload(wait_until='load',timeout=20000);guest(t);t.wait_for_timeout(1500);say('   断网刷新：门关了吗',t.evaluate(shut),'标题',t.title())
    except Exception as e:say('   断网刷新打不开',str(e).splitlines()[0][:120])
    c.set_offline(False);state['ver']='B';t.goto(SITE,wait_until='load');t.wait_for_timeout(6000);c.set_offline(True)
    try:t.reload(wait_until='load',timeout=20000);guest(t);t.wait_for_timeout(1500);say('   更新后断网刷新：门关了吗',t.evaluate(shut),'新版',t.evaluate("()=>!!window.__B"))
    except Exception as e:say('   更新后断网打不开',str(e).splitlines()[0][:120])
    flush(t,'');c.close()
serve()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=ARGS)
    if PART.startswith('listen'):_,k,n=PART.split('-');listen(b,int(k),int(n))
    elif PART=='paper':paper(b)
    elif PART=='pages':pages(b)
    elif PART=='cache':cache(b)
    b.close()

def sheet():
    """把同一页的几张拼成一张，写进日志（附件在我这边取不到）"""
    from PIL import Image
    import io
    groups={}
    for f in sorted(OUT.glob('*.jpg')):
        k,s=f.stem.rsplit('-',1);groups.setdefault(k,{})[s]=f
    for k,g in groups.items():
        ims=[]
        for s in('w','wd','n','p','pd'):
            if s in g:
                im=Image.open(g[s]);r=.6 if im.width>1000 else .62 if im.width>600 else .74;ims.append(im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS))
        W=sum(i.width for i in ims)+8*(len(ims)-1);H=max(i.height for i in ims);m=Image.new('RGB',(W,H),(120,120,120));x=0
        for i in ims:m.paste(i,(x,0));x+=i.width+8
        o=io.BytesIO();m.save(o,'JPEG',quality=58,optimize=True);s=base64.b64encode(o.getvalue()).decode()
        for i in range(0,len(s),30000):print('@@IMG',k,i//30000,s[i:i+30000],flush=True)
sheet()
