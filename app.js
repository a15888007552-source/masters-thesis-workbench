/* Duet v4 · 导航与版式，接入站内阅读 */
(function(){
'use strict';
function operaPlayer(host,paper,page,at,article){
 const bw=paper==='bw',chopin=paper==='ch',elegy=paper==='el',bach=paper==='fb',son=['sh','sl','sn'].includes(paper),braut=paper==='b',arl=paper==='a',slug=bw?'bwv903':chopin?'chopin213':elegy?'elegien':bach?'bach253':son?'sonatinas':braut?'brautwahl':arl?'arlecchino':'turandot',name=bw?'半音阶幻想曲':chopin?'肖邦变奏曲':elegy?'悲歌集':bach?'巴赫幻想曲':son?'六首小奏鸣曲':braut?'选妻记':arl?'阿尔列基诺':'图兰朵';
 const btn=h('button',{type:'button',class:'faust-open '+(bw?'bw-open':chopin?'chopin-open':elegy?'elegy-open':bach?'bach-open':son?'son-open':braut?'braut-open':arl?'arl-open':'tur-open'),title:'《'+name+'》'+(bw||chopin||elegy||bach?'':son?'录音':'实演')+'跟谱、解说与对听'},bw||chopin||elegy||bach||son||braut||arl||paper==='d'?'▶ '+name:'▶ 实演跟谱');
 host.append(btn);
 let disposed=false,api,pending;
 if(!document.getElementById('turandot-css'))document.head.append(h('link',{id:'turandot-css',rel:'stylesheet',href:'listen/turandot/opera.css?v=tu248a'}));
 if(bw&&!document.getElementById('bw-css'))document.head.append(h('link',{id:'bw-css',rel:'stylesheet',href:'listen/bwv903/dual.css?v=1'}));
 async function open(id){
  try{
   pending??=Promise.all([bw?import('./listen/bwv903/dual.js?v=1'):import('./listen/faust/reader.js?v=tu248b'),import('./listen/'+slug+'/opera.js?v='+(son?'2':braut?'3':slug==='turandot'?'3':'1'))]);
   const [player,data]=await pending;
   if(disposed)return;
   api??=player.mount({h,group:'opera',items:data.default,paper,page,unlock:b=>open18(outlineKey19,b,'listen:'+slug)});
   api.open(id)
  }catch(err){pending=null;btn.textContent='重试实演跟谱';console.warn(name+'实演载入失败',err)}
 }
 btn.onclick=()=>open();
 if(article){
  const figs=[...article.querySelectorAll('figure')];
  figs.forEach((fig,i)=>{
   const id=fig.querySelector('figcaption')?.textContent.match(/谱(?:例)?\s*([1-4])/u)?.[1];
   if(id)fig.append(h('button',{type:'button',class:'tur-inline',onclick:()=>open(id)},'▶ 听谱 '+id))
  })
 }
 if(!bw&&!chopin&&!elegy&&!bach&&!son&&!braut&&!arl&&!article&&!at){
  const lead={x:{5:'1',6:'2',9:'3',10:'4'},z:{50:'1',52:'3',53:'5',54:'6',55:'8',59:'10',60:'10',61:'12',62:'14',64:'16',65:'17',66:'19',67:'20',71:'21'},d:{164:'3.1c',165:'3.1c',166:'3.2b',167:'3.2b',169:'3.3b',170:'3.3c',172:'3.4c',173:'3.4c',174:'3.4d',175:'3.5c',176:'3.5d',192:'3.6',193:'3.8',197:'3.9'}}[paper][page];
  if(lead)btn.onclick=()=>open(lead)
 }
 if(at)open(at);
 return ()=>{disposed=true;api?.dispose()}
}

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.setAttribute('style', v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'text') el.textContent = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
const icon = (id, cls) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'wb-i' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true'); const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + id); s.append(u); return s; };
const stagger = (list) => { list.classList.add('wb-stagger'); [...list.children].forEach((c, i) => c.style.setProperty('--i', String(Math.min(i, 12)))); return list; };
const spines = (col, n) => h('div', { class: 'wb-spines', 'aria-hidden': 'true' },
  Array.from({ length: n }, (_, i) => h('i', { style: `--c:${col.color};--o:${(1 - i * .13).toFixed(2)};height:${[100, 82, 92, 70, 88, 76][i % 6]}%;--r:${(i - n / 2) * 2}` })));
function terms(q) { return q.trim().split(/\s+/).filter(Boolean); }
function marked(text, ts) {
  const frag = document.createDocumentFragment();
  const clean = (ts || []).map(t => String(t).replace(/^(?:-|标题[:：]|笔记[:：])/, '')).filter(Boolean);
  if (!clean.length) { frag.append(text); return frag; }
  const re = new RegExp('(' + clean.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  text.split(re).forEach((part, i) => frag.append(i % 2 ? h('mark', {}, part) : part));
  return frag;
}
const views = { home: document.getElementById('v-home'), other: document.getElementById('v-other') };
const nav = document.querySelector('.wb-nav'), pill = document.querySelector('.wb-nav-pill');
const dash = document.querySelector('.is-dashboard');
const safeDecode = s => { try { return decodeURIComponent(s); } catch { return s; } };
function parse() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  const P = new URLSearchParams(qs || '');
  const seg = path.split('/').filter(Boolean);
  if (!seg.length) return { name: 'home', key: 'home' };
  if (seg[0] === 'advanced') return { name: 'adv', key: 'adv' };
  if (seg[0] === 'search') return { name: 'search', key: 'adv', P };
  if (seg[0] === 'nav') return { name: 'nav', key: 'nav', P };
  if (seg[0] === 'doc' && seg[1]) return { name: 'doc', key: /^m-p\d+$/.test(seg[1])?'masters':'nav', id: safeDecode(seg[1]), P };
  if (seg[0] === 'help'||seg[0]==='data') return { name: 'data', key: 'chapters', P };
  if(seg[0]==='opera')return {name:'opera',key:'opera',P};
  if(seg[0]==='roundtable')return {name:'roundtable',key:'roundtable',P};
  if(seg[0]==='masters')return {name:'masters',key:'masters',P,seg:seg.slice(1).map(safeDecode)};
  if(seg[0]==='chapters')return {name:'chapters',key:'chapters',P};
  if(seg[0]==='paper')return {name:'paper',key:'paper',id:seg[1]?safeDecode(seg[1]):'',P};
  return { name: '404', key: '' };
}
function movePill(key, instant) {
  const a = nav.querySelector(`[data-nav="${key}"]`);
  nav.querySelectorAll('a').forEach(x => x.toggleAttribute('aria-current', x === a) || (x === a && x.setAttribute('aria-current', 'page')));
  if (a) a.setAttribute('aria-current', 'page');
  if (!a) { pill.style.opacity = '0'; return; }
  if (instant) pill.style.transition = 'none';
  pill.style.opacity = '1';
  pill.style.width = a.offsetWidth + 'px';
  pill.style.transform = `translateX(${a.offsetLeft}px)`;
  if (instant) { void pill.offsetWidth; pill.style.transition = ''; }
}
let first = true;
let prevView='';
/* 动效：全站同一个节奏；系统关了动画就直接到位 */
const ease141='cubic-bezier(.2,.75,.15,1)',calm141=()=>document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches;
const near141=b=>b.bottom>-160&&b.top<innerHeight+160,zoom141=x=>x.getBoundingClientRect().width/x.offsetWidth||1;
let jump88=null;
/* 弹窗：先收起，动画放完再从页面拿走 */
HTMLDialogElement.prototype.remove=function(){
 const off=()=>{if(!this.open)Element.prototype.remove.call(this)},run=this.isConnected&&!this.open&&!calm141()?this.getAnimations().filter(a=>a instanceof CSSTransition):[];
 if(!run.length){Element.prototype.remove.call(this);return}
 Promise.race([Promise.allSettled(run.map(a=>a.finished)),new Promise(r=>setTimeout(r,500))]).then(off)
};
/* 列表换内容：留下的滑到新位置，新来的依次浮上来 */
const flown141=new WeakMap();
function flow141(boxes,paint){
 if(calm141()||!boxes.at(-1).isConnected){paint();return}
 const was=new Map();
 for(const b of boxes)for(const c of b.children)was.set(c,c.getBoundingClientRect());
 for(const c of was.keys()){const f=flown141.get(c);if(f?.move){f.a.cancel();flown141.delete(c)}}
 paint();
 const go=[];let k=0;
 for(const b of boxes)for(const c of b.children){
  if(flown141.has(c))continue;
  const now=c.getBoundingClientRect(),old=was.get(c);if(!near141(now)&&!(old&&near141(old)))continue;
  const x=old?old.left-now.left:0,y=old?old.top-now.top:0;
  if(old&&Math.abs(y)<innerHeight){if(Math.abs(x)+Math.abs(y)>1)go.push([c,[{translate:x+'px '+y+'px'},{translate:'0 0'}],{duration:460,easing:ease141},true])}
  else go.push([c,[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:420,delay:Math.min(k++,12)*35,easing:ease141,fill:'backwards'},false])
 }
 for(const [c,frames,how,move] of go){const a=c.animate(frames,how),f={a,move};flown141.set(c,f);a.onfinish=()=>{if(flown141.get(c)===f)flown141.delete(c)}}
}
/* 批注：删掉的淡出，其余滑到新位置 */
function gone141(card){
 if(!card?.isConnected||calm141())return Promise.resolve(()=>{});
 card.style.pointerEvents='none';
 const s=getComputedStyle(card),flat=!!card.closest('.pp-narrow');
 const all=[card.animate([{opacity:s.opacity,translate:'0 0'},{opacity:0,translate:flat?'0 0':'0 -8px'}],{duration:180,easing:'ease-in',fill:'forwards'})];
 if(flat)all.push(card.animate([{height:s.height,marginTop:s.marginTop,marginBottom:s.marginBottom,paddingTop:s.paddingTop,paddingBottom:s.paddingBottom,overflow:'clip'},{height:0,marginTop:0,marginBottom:0,paddingTop:0,paddingBottom:0,overflow:'clip'}],{duration:300,delay:90,easing:ease141,fill:'forwards'}));
 return Promise.race([Promise.allSettled(all.map(a=>a.finished)),new Promise(r=>setTimeout(r,600))]).then(()=>()=>{all.forEach(a=>a.cancel());card.style.pointerEvents=''})
}
/* 窄窗口批注夹在正文里：同一段的几条按先后排在段后；位置已对的不挪，免得正在写的那条丢光标 */
function tuck142(cards,sel){
 const rows=new Map();
 for(const c of cards){const b=c.mark.closest(sel)||c.mark;rows.has(b)?rows.get(b).push(c):rows.set(b,[c])}
 for(const [b,cs] of rows){
  cs.sort((x,y)=>x.mark===y.mark?0:x.mark.compareDocumentPosition(y.mark)&4?-1:1);let at=b;
  for(const {card} of cs){if(at.nextElementSibling!==card)at.after(card);at=card}
 }
}
const spots141=cards=>new Map([...cards].map(c=>[c.textContent,c.getBoundingClientRect().top]));
function settle141(cards,was){
 if(calm141())return;
 const go=[];
 for(const c of cards){
  const b=c.getBoundingClientRect(),old=was.get(c.textContent);if(!near141(b)&&!(old>-160&&old<innerHeight+160))continue;
  const d=old===undefined?0:(old-b.top)/zoom141(c);
  if(old===undefined)go.push([c,[{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}]]);else if(Math.abs(d)>1)go.push([c,[{translate:'0 '+d+'px'},{translate:'0 0'}]])
 }
 for(const [c,frames] of go)c.animate(frames,{duration:440,easing:ease141})
}
function route(){
  if(door18?.open)return;
  if(window._swUpdated&&!document.querySelector('dialog[open],input:focus,textarea:focus,[contenteditable]:focus')){
   window._swUpdated=false;
   if(sessionStorage.getItem('wb:swReload')!==location.hash){sessionStorage.setItem('wb:swReload',location.hash);
    // 没解锁、正在看公开原典的人，换版刷新以后接着看，不再挡回门口
    if(!online18)sessionStorage.setItem('wb:asGuest','1');location.reload();return}
  }
  const r=parse(),key=r.name==='doc'?'doc:'+r.id+':'+(r.P.get('v')||''):location.hash.replace(/[?&]edit=1/,'');
  const go=prevView&&key!==prevView&&!masters122.hopping&&!jump88&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  prevView=key;
  if(go){document.documentElement.dataset.vt=r.name;document.startViewTransition(routeNow).finished.catch(()=>{}).finally(()=>delete document.documentElement.dataset.vt)}else routeNow()
}
function routeNow() {
  if(door18?.open)return;
  views.other.querySelector('.pp')?._stopListening?.();
  clearReader(); const r = parse();if(r.name!=='doc'){pending30=null;pendingLink57=null;carryZh=null;}if(['nav','search','chapters','masters'].includes(r.name))lastShelf=location.hash;
  const isMP=r.name==='doc'&&/^m-p\d+$/.test(r.id);
  document.body.classList.toggle('with-table',r.name==='roundtable');masters122.warm();document.body.classList.toggle('on-master',isMP);document.body.classList.toggle('on-master-paper',isMP&&r.P.get('view')!=='scan');contextRT(r);
  movePill(r.key, first);nav.querySelector('[data-nav="'+r.key+'"]')?.scrollIntoView?.({block:'nearest',inline:'nearest'});
  const show = r.name === 'home' ? views.home : views.other;
  const hide = show === views.home ? views.other : views.home;
  if (show === views.home) views.other.replaceChildren();
  if (show === views.other) {
    const fn = { adv: viewAdv, search: viewSearch, nav: viewNav, doc: viewDoc, chapters:viewChapters, paper:viewPaper, opera:viewStage76, roundtable:viewRT, masters:r=>masters122.view(r), data:viewData }[r.name] || view404;
    /* 同一位学者换篇：新文章备好之前，旧页头和篇目条留在原处 */
    const stay=masters122.hopping&&views.other.querySelector('.mp-wrap'),row=stay&&stay.querySelector('.mp-row'),at=row?row.scrollLeft:0,el=fn(r);
    if(stay){el.querySelector?.('.loading')?.replaceWith(stay);document.body.classList.remove('reading')}
    views.other.replaceChildren(el);if(row?.isConnected)row.scrollLeft=at;
    if(r.name==='chapters'&&innerWidth<=800)views.other.querySelector('.ch-tree .branch[aria-current]')?.scrollIntoView?.({block:'nearest',inline:'center'});
  }
  hide.hidden = true; show.hidden = false;
  if(jump88)land88(r.name==='paper'&&views.other.querySelector('.pp'));
  show.classList.toggle('wb-in',r.name!=='doc'&&r.name!=='nav'&&r.name!=='paper');
  if (show === views.home && !first && window.dashboardEnter) window.dashboardEnter(dash);
  if (!first) window.scrollTo({ top: 0, behavior: 'instant' });
  checkRemoteLock18();paperReturnButton88(r);
  document.title = ({ home: '工作台', adv: '文献检索', search: '检索结果', nav: '文献导航', doc: '阅读', chapters: '论文章节', paper:'我的论文', opera:'歌剧分场', roundtable:'伙伴交流台', masters:'名师', data:'资料管理' }[r.name] || '没有这个页面') + ' · 硕士论文工作台';
  first = false;
}
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#access=')){if(door18){door18.close();door18.remove();door18=null}prompt18();return}route()});
/* “跳到正文”不改地址栏，免得被当成一个页面 */
{
  const skip = document.querySelector('.wb-skip'), main = document.getElementById('wb-main');
  if (skip && main) skip.addEventListener('click', e => { e.preventDefault(); main.focus({ preventScroll: true }); main.scrollIntoView({ block: 'start' }); });
}
let rz = 0;
window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => movePill(parse().key, true)); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => movePill(parse().key, true));
/* 页面往下滚时，页头加一层淡影 */
const head = document.querySelector('.wb-head');
if (head) { const onScroll = () => head.classList.toggle('is-scrolled', window.scrollY > 4); window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); }

/* ---------- 页面头 ---------- */
const pageHead = (crumbs, title, lead) => h('header', { class: 'wb-pagehead' },
  h('div', { class: 'wb-crumbs' }, crumbs.flatMap((c, i) => [i ? h('span', { 'aria-hidden': 'true' }, '/') : null, c[1] ? h('a', { href: c[1] }, c[0]) : h('span', {}, c[0])])),
  h('h1', {}, title), lead ? h('p', {}, lead) : null);



const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const btn=(t,fn,attrs={})=>h('button',{type:'button',class:'wb-ghost',onclick:fn,...attrs},t);
const link=(t,href,cls='')=>h('a',{href,class:cls,...(/^https?:\/\//i.test(String(href||''))?{target:'_blank',rel:'noopener noreferrer'}:{})},t);
const slug=(id,p={})=>'#/doc/'+encodeURIComponent(id)+(Object.keys(p).length?'?'+new URLSearchParams(p):'');
const code=(id,v)=>'thesis:v1:'+id+':'+v;
const read=(k,d)=>{try{
 const value=JSON.parse(localStorage.getItem(k));if(value!=null)return k.startsWith('thesis:v1:')&&window.WorkbenchSync24?.tidy39?WorkbenchSync24.tidy39(value):value;if(k.startsWith('thesis:v1:')&&pack?.index?.project?.[k])return structuredClone(pack.index.project[k]);return d}catch{return d}};
let sync24=null;
function save(k,x){

 return saveDevice(k,x)
}
function saveDevice(k,x){try{localStorage.setItem(k,JSON.stringify(x));if(k.startsWith('thesis:v1:'))sync24?.changed();return true}catch{message('浏览器无法保存，请先导出备份。');return false}}
let msgTimer;
function message(t){$('#msg').hidden=false;$('#msg').textContent=t;clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('#msg').hidden=true,2400)}
let lastShelf='',pack=null, docs=[],masters122=null;
const byId=id=>docs.find(x=>x.id===id)||masters122?.doc(id)||(id==='tagebuch'?window.CATALOG.find(d=>d.id===id):null);
const versions=x=>x.versions||[];
const vals=x=>[...new Set(x.filter(Boolean))];
function blob(key){return pack?.view?.source(key)||null}
function content(v){
 if(!cachedContent.has(v))cachedContent.set(v,readContent(v).catch(err=>{cachedContent.delete(v);throw err}));
 return cachedContent.get(v)
}
async function readContent(v){if(v.master)return masters122.content(v);if(v.inline)return v.inline;if(v.publicText)return window.EDITION;if(!v.content)return {pages:[],notes:[]};if(pack?.online)return pack.view.read(v.content);let b=blob(v.content);if(!b)return {pages:[],notes:[]};return JSON.parse(await b.text())}
const selectFile=()=>{let f=$('#localfile');f.value='';f.click()};
async function detach(){
 if(!confirm('清除这个浏览器中的阅读缓存？书库和新增笔记会保留。'))return;
 if('caches'in window)await caches.delete(cipherCache24).catch(()=>{});resetPDF24();
 clearAssets24();pack?.view?.close();sync24?.stop();sync24=null;await removeExtras();await forgetView();
 for(const k of Object.keys(localStorage))if(k.startsWith('thesis:resume:'))localStorage.removeItem(k);pack=null;lastShelf='';$('#localfile').value='';$('#wb-quick input').value='';showJot();
 $('.jot-status').textContent='仅存于当前浏览器';setLibrary();location.hash='#/';route()
}
function desk(){
 const plan=read('thesis:v1:project',null);
 const personal=plan?.progress||pack?.index.progress;
 const p=personal||{title:'《阿尔列基诺》原典对读',subtitle:'公开书库 · 当前浏览器尚未载入个人资料。点封面或题名直接阅读公开原件。',stage:'公开阅读',updated:'',argument:[
 '剧本与表演　布索尼怎样区分舞台上的表演和观众的观看？从《新音乐美学构想》第 19 页读起。',
 '音乐组织　从总谱的分曲标题入手，对照序奏、重唱与配乐朗诵的不同写法。',
 '创作与版本　比较亲笔总谱与 1918 年印本，同一场景在两个版本里有哪些差异？'
 ],chapters:[],next:['✱ 对读原典中的表演论述和总谱，再回到亲笔手稿核对。']};
 renderDashboard(dash,{progress:p});
 if(personal)$$('[data-list="chapters"] .db-ch-name').forEach((el,i)=>{
  const c=chapterList()[i];if(c)el.replaceChildren(link(c.title,'#/chapters?id='+encodeURIComponent(c.id)))
 });dash.classList.toggle('public-mode',!personal);
 $('#publicList')?.remove();$('.db-updated').hidden=!p.updated;$('#article').textContent=p.paper||'单篇论文与学位论文分开记录。';
 $('#open').replaceChildren(icon('db-i-books'),pack?'进入书库 · '+bookCount21()+' 条':'浏览公开文献');
 $('#open').onclick=()=>location.hash='#/nav';
 $('#mount').textContent='我的笔记';
 $('#scope').textContent=pack?(pack.online?'在线书库 · ':'我的书库 · ')+bookCount21()+' 条':'公开书库';
 $('#db-h-ch').lastChild.textContent=personal?'分章进度':'原典阅读';
 $('#chapters .db-hint').textContent=personal?'只计学位论文。未确认的章节保留原状态。':'点封面或题名，直接翻阅原件。';
 $('#chapters .db-empty').hidden=!personal;
 $('.db-index [data-jump="chapters"]').lastChild.textContent=personal?'分章进度':'原典阅读';
 $('#paper').hidden=!personal;
 $('#quickread').replaceChildren(...[
 ['1918','1918','印行总谱','分曲与附录'],['a298','A,298','亲笔总谱','十一册'],['entwurf','1916','新音乐美学构想','原文与中译'],
 ...(personal?[['knyt','2018','Knyt','阅读笔记'],['schwarz','1984','Schwarz-Danuser','文集论文']]:[])
 ].filter(a=>byId(a[0])).map(([id,n,t,z])=>h('a',{'data-book':id,href:slug(id,resumeLink(byId(id)))},h('i',{},n),h('b',{},t),h('small',{},z+'　↗'))));
 $('#proof').replaceChildren(...[
 ['1918','1918 年总谱','据莱比锡印本核对分曲次序及附录。',{p:8,n:1}],
 ['a298','亲笔手稿 A,298','柏林国立图书馆藏，504 幅图像，分十一册阅读。',{v:1,p:5}],
 ['entwurf','表演与观看','1916 年增订本第 19 页，德文原句与中译。',{p:20,n:1}],
 ...(personal?[['knyt','Knyt','英文预发本 31 页，选段译注与原句对应。',{p:1,n:1}],['schwarz','Schwarz-Danuser','文集印页 449–454，逐页对读德文及译稿。',{}]]:[])
 ].filter(a=>byId(a[0])).map(([id,t,d,p])=>h('a',{href:slug(id,p)},h('strong',{},t),h('span',{},d))));
 $('#publicList')?.remove();
 if(!personal)$('#chapters').append(h('div',{id:'publicList'},docs.filter(d=>d.level==='一手').map(d=>tile(d))));
}
let bookRows=[],families=new Map();
const formal21=d=>d.level==='一手'||d.level==='二手';
const rootOf21=d=>families.get(d.id)?.row||d;
const bookCount21=()=>bookRows.filter(formal21).length;
const lookup21=id=>id==='z-674x5mwj'?'entwurf':id;
const written21=d=>d.versions.some((_,i)=>read(code(d.id,i),[]).some(x=>!x.hidden));
const hiddenVersion21=(d,i)=>pack?.index?.shelf?.hiddenVersions?.[d.id]?.includes(i)&&!read(code(d.id,i),[]).some(x=>!x.hidden);
function arrange21(){
 bookRows=[];families=new Map();
 const layout=pack?.index?.shelf;
 if(!layout){bookRows=docs;return}
 const by=new Map(docs.map(d=>[d.id,d])),origins=new Map();
 for(const arr of layout.duplicates)for(const id of arr.slice(1))origins.set(id,arr[0]);
 const refs=new Set(Object.keys(pack.index.project||{}).filter(k=>k.includes(':chapter:')).flatMap(k=>read(k,{cards:[]}).cards.map(c=>c.doc)));
 const rank=new Map(docs.map((d,i)=>[d.id,i]));
 for(const def of layout.groups){
  const items=def.m.map(x=>by.get(lookup21(x))).filter(Boolean),main=items[0];
  if(!main)continue;
  const row={...main};
  for(const k of ['title','kind','year','author','level'])if(def[k])row[k]=def[k];
  if(def.kind==='书中章节'||def.kind==='期刊'||def.kind==='辞书词条'){main.title=row.title;main.kind=row.kind}
  if(def.author&&row.author==='署名待核')main.author=row.author;
  if(row.level==='二手'&&main.level==='工作区')row.region='国外';
  if(!row.region)row.region='待核';
  if(def.kind==='辞书词条'&&row.author==='Multiple')row.author='';
  const group={row,items,main,def,rank:Math.min(...items.map(x=>rank.get(x.id))),duplicates:[],list:[],images:[],restricted:[]};
  for(const d of items){
   families.set(d.id,group);
   if(d===main)continue;
   if(layout.withheld?.includes(d.id)&&!written21(d))group.restricted.push(d);
   else if(origins.has(d.id)&&!written21(d)&&!refs.has(d.id))group.duplicates.push(d);
   else if(d.kind==='图证')group.images.push(d);
   else group.list.push(d)
  }
  group.images.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN',{numeric:true}));
  bookRows.push(row)
 }
 for(const d of docs)if(!families.has(d.id))bookRows.push(d);
 bookRows.sort((a,b)=>(families.get(a.id)?.rank??rank.get(a.id))-(families.get(b.id)?.rank??rank.get(b.id)));
}
function parts21(row){return families.get(row.id)?.items||[row]}
function familyName21(group,d){
 const id=d.id==='entwurf'?'z-674x5mwj':d.id;
 return group.def.sections?.[id]||pack.index.shelf.names?.[id]||d.title
}
function groupedTile21(row,filter,query){
 const g=families.get(row.id),mine=filter==='我的笔记';
 if(!g)return tile(row,mine?myNotesLink(row):{});
 const children=g.items.slice(1);
 const detail=h('div',{class:'source-parts'});
 let member=(d,tag='')=>{
  const p=mine&&written21(d)?myNotesLink(d):resumeLink(d);
  const name=familyName21(g,d);
  const v=d.versions[0];
  let info=tag||[v?.translated?'中译 '+v.translated+' 页':'',v?.count>1?v.count+' 页':'',written21(d)?'有笔记':''].filter(Boolean).join(' · ');
  return link21(d,name,info,p)
 };
 function link21(d,name,info,p){return h('a',{href:slug(d.id,p),'data-subdoc':d.id},h('span',{},name),h('small',{},info||'阅读 ›'))}
 const main=g.main,hasMainNote=written21(main);
 const active=mine?g.items.find(written21):filter==='有中译'?g.items.find(d=>d.versions.some(v=>v.translated)):filter==='有批注'?g.items.find(d=>written21(d)||d.versions.some(v=>v.notes)):null;
 const card=active&&active!==main?tile(active,mine?myNotesLink(active):{}):tile({...row,members21:g.items},mine&&hasMainNote?myNotesLink(main):{});
 if(!children.length&&!g.def.sections?.[main.id])return card;
 const match=d=>{if(!query)return false;const hay=norm(d.title+' '+publine(d)+' '+familyName21(g,d));return terms(query).every(t=>hay.includes(norm(t)))};
 const show=mine&&children.some(written21)||!!query&&children.some(match);
 const sub=h('details',{class:'family-list',open:!!show},h('summary',{},[
   g.list.length?(row.level==='工作区'?g.list.length+' 份关联文件':g.list.length+' 份选文、版本或笔记'):'',
   g.images.length?g.images.length+' 张图证':'',
   g.duplicates.length?'同文备份已合并':'',
   g.restricted.length?'含存档题名':''
 ].filter(Boolean).join('　')||'查看版本'));
 const nested=(label,items,tag)=>{
  if(!items.length)return;
  const toggle=h('details',{open:items.some(match)||mine&&items.some(written21)},h('summary',{},label+' · '+items.length));
  toggle.append(...items.map(d=>member(d,tag)));detail.append(toggle)
 };
 detail.append(member(main,'主条目'));
 if(g.list.length>12){
  const drafts=g.list.filter(d=>pack.index.shelf.names?.[d.id]);
  const others=g.list.filter(d=>!drafts.includes(d));
  nested('修订稿',drafts,'');nested('相关记录',others,'')
 }else detail.append(...g.list.map(d=>member(d)));
 nested('原页与截图',g.images,'查看图证');nested('同文备份',g.duplicates,'相同正文');nested('仅存档题名',g.restricted,'原图未附');
 sub.append(detail);
 return h('div',{class:'family-card'},card,sub)
}


function setLibrary(){
 let local=pack?.index.docs||[];
 if(pack?.index.pending){
  for(let i of [0,1]){
   const pub=window.CATALOG[i],d=local.find(t=>t.id===pub.id);if(!d)continue;
   d.publicCover=pub.publicCover;
   pub.versions.forEach((v,k)=>{const orig=d.versions[k];if(orig?.waiting)d.versions[k]=orig.translated&&orig.content?{...v,content:orig.content,translated:orig.translated,text:orig.text,ocrLanguage:orig.ocrLanguage,inline:null}:v})
  }
 }
 let alt=local.find(d=>d.id==='z-674x5mwj');
 if(alt)local=local.filter(d=>d!==alt).concat({...window.CATALOG[2],versions:[...window.CATALOG[2].versions,...alt.versions]});
 const day=window.CATALOG.find(x=>x.id==='tagebuch'),leaf=local.find(x=>x.title.includes('日记')&&x.title.includes('37 叶正面'));
 if(leaf&&day&&!leaf.versions.some(v=>v.scan==='plates')){leaf.versions.push(day.versions[0]);leaf.publicCover=day.publicCover}
 docs=[...local,...window.CATALOG.filter(d=>!d.locked&&(!leaf||d!==day)&&!local.some(l=>l.id===d.id))];
 for(const d of docs){if(!d.level)d.level='工作区';if(!d.region)d.region='待核';if(!d.kind)d.kind='待核'}
 arrange21();
 desk()
}
function backup(){
 let a={format:'thesis-notes-v1',data:noteData()};
 let url=URL.createObjectURL(new Blob([JSON.stringify(a,null,2)],{type:'application/json'}));let l=link('',url);l.download='工作台新增笔记.json';l.click();setTimeout(()=>URL.revokeObjectURL(url),8000)
}
function importNotes(j){
 const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);let failed=0,kept=0;
 const put=(k,v)=>{if(!save(k,v))failed++},noteId=n=>n.key?'k/'+n.key:n.created!=null?['c',n.created,n.page,n.lang].join('/'):JSON.stringify(n);
 if(!plain(j.data))throw Error();
 for(let [k,v] of Object.entries(j.data)){
  if(!k.startsWith('thesis:v1:'))continue;
  if(k==='thesis:v1:project'){
   if(v?.progress?.title&&Array.isArray(v.parts)&&v.parts.every(p=>typeof p?.title==='string'&&typeof p?.id==='string'))put(k,v);
   continue
  }
  if(k==='thesis:v1:outline'){
   if(!Array.isArray(v)||!v.every(c=>typeof c?.title==='string'&&typeof c?.id==='string'))continue;
   let old=read(k,[]);put(k,old.concat(v.filter(c=>!old.some(x=>x.id===c.id))));continue
  }
  if(k.startsWith('thesis:v1:chapter:')){
   if(typeof v?.text!=='string'||!Array.isArray(v?.cards))continue;
   const prior=read(k,{text:'',cards:[]});
   if(v.sections)prior.sections={...v.sections,...(prior.sections||{})};
   if(v.text&&!prior.text.includes(v.text))prior.text=[prior.text,v.text].filter(Boolean).join('\n\n');
   for(let x of v.cards)if(x&&typeof x.doc==='string'&&typeof x.key==='string'&&!prior.cards.some(p=>p.key===x.key&&(x.seed||p.text===x.text)))prior.cards.push(x);
   put(k,prior);continue
  }
  if(k.startsWith('thesis:v1:booknote:')){
   if(typeof v?.text!=='string')continue;
   const prior=read(k,{text:'',updated:0});
   if(v.text&&!prior.text.includes(v.text))put(k,{text:[prior.text,v.text].filter(Boolean).join('\n\n'),updated:Math.max(+prior.updated||0,+v.updated||0,Date.now())});
   continue
  }
  if(k==='thesis:v1:rank60'){
   if(!plain(v))continue;
   const prior=read(k,{});let changed=false;
   for(const [id,rk] of Object.entries(v))if(RANKS60.includes(rk)&&!(id in prior)){prior[id]=rk;changed=true}
   if(changed)put(k,prior);continue
  }
  if(k===jotKey){
   if(typeof v!=='string')continue;
   let w=read(k,'');if(!w.includes(v))put(k,[w,v].filter(Boolean).join('\n'));showJot();continue
  }
  if(Array.isArray(v)){
   // 同一条批注后来改过：不另存一条，把没有的文字接在后面
   const old=read(k,[]);if(!Array.isArray(old))continue;
   const seen=new Map(old.map(n=>[noteId(n),n]));
   for(const n of v){
    if(!plain(n)||!(typeof n.body==='string'||n.hidden===true||n.page!=null))continue;
    const o=seen.get(noteId(n));
    if(!o){old.push(n);seen.set(noteId(n),n);continue}
    const mine=String(o.body||''),its=String(n.body||'');
    if(its&&!mine.includes(its))o.body=its.includes(mine)?its:mine+'\n\n'+its
   }
   put(k,old);continue
  }
  // 论文正文和旁批、引文核对、读书导图、论点依据、年表、译名、说唱图、综述矩阵：没有的补上，两边不一样的留现在的
  if(!plain(v)||k.startsWith('thesis:v1:paper:')&&typeof v.html!=='string')continue;
  const now=read(k,null);if(now!=null&&!plain(now))continue;
  const clash=[],next=now==null?v:WorkbenchSync24.combine({},{[k]:now},{[k]:v},clash)[k];
  kept+=clash.length;if(JSON.stringify(next)!==JSON.stringify(now))put(k,next)
 }
 setLibrary();route();
 message(failed?'有 '+failed+' 项没有存进来，请先导出备份，再清出空间。':kept?'已导入。有 '+kept+' 处和现在的不一样，保留了现在的。':'章节和笔记已保存。')
}
const jotKey='thesis:v1:jot';
let jotTimer=0,jotBase='',jotDirty=false;
// 输入框里没有未存的字时，跟着存储走。jotBase 是输入框内容的出发点
const showJot=()=>{const el=$('#jot');if(el&&!jotDirty)el.value=jotBase=read(jotKey,'')};
const pendingFlushes=new Set();
const flushAllPending=()=>{for(const fn of [...pendingFlushes])try{fn()}catch{}};
const flushJot=val=>{
 clearTimeout(jotTimer);jotTimer=0;
 // 打字这段时间里，另一个窗口可能也写过。两边都留下，不拿这边的旧稿盖过去
 const now=read(jotKey,'');let next=val;
 if(now!==jotBase)try{next=WorkbenchSync24.combine({[jotKey]:jotBase},{[jotKey]:val},{[jotKey]:now})[jotKey]}catch{}
 const ok=save(jotKey,next);if(ok){jotBase=val;jotDirty=false;if(document.activeElement!==$('#jot'))showJot()}
 $('.jot-status').textContent=ok?cloudStatus():'未保存'
};
async function start(){
 bindDashboardJumps(dash);
 $('#localfile').onchange=async e=>{
  const files=[...e.target.files].sort((a,b)=>(a.name.endsWith('.wbr')?-a.size:-1e12)-(b.name.endsWith('.wbr')?-b.size:-1e12));
  for(const file of files){
  try{if(pack?.online&&!file.name.endsWith('.json'))throw Error();if(file.name.endsWith('.wbr')){await installReading(file);continue}if(file.size>50000000)throw Error();let raw=await file.arrayBuffer(),j=JSON.parse(decoded(raw));if(pack?.online&&j.format!=='thesis-notes-v1')throw Error();if(j.format==='wb-session-1'){await loadView(j,raw);continue}if(j.format!=='thesis-notes-v1')throw Error();importNotes(j);}catch{message('请选择有效的工作台笔记或阅读资料。');return}}
 };
 desk107.daily();
 $('#mount').onclick=()=>location.hash='#/nav?filter='+encodeURIComponent('我的笔记');$('#backup').onclick=backup;
 showJot();
 pendingFlushes.add(()=>{const el=$('#jot');if(el&&jotDirty)flushJot(el.value)});
 $('#jot').oninput=e=>{jotDirty=true;if(e.isComposing)return;clearTimeout(jotTimer);$('.jot-status').textContent='待保存';jotTimer=setTimeout(()=>flushJot(e.target.value),300)};
 $('#jot').oncompositionend=e=>{jotDirty=true;flushJot(e.target.value)};
 $('#jot').onblur=e=>{if(jotDirty)flushJot(e.target.value);else showJot()};
 try{localStorage.removeItem('thesis:library:device:1');await sessionDB('del','wb-library-account')}catch{}
 doorControl18();await prompt18()
}

window.addEventListener('hashchange',()=>{
 if(!docs.length||views.home.hidden)return;
 for(const a of $$('#quickread a[data-book]')){
  let d=byId(a.dataset.book);if(d)a.href=slug(d.id,resumeLink(d))
 }
});

// Keep the current document and a few adjacent pages hot, without preloading books.
const assetsWindow=new Map(),cachedContent=new WeakMap(),assetUrls=new Map();
function clearAssets24(){for(const u of assetUrls.values())URL.revokeObjectURL(u);assetUrls.clear();assetsWindow.clear()}
function retain(map,key,make,limit=6,onEvict=null){
 if(map.has(key)){const x=map.get(key);map.delete(key);map.set(key,x);return x}
 const x=Promise.resolve().then(make);
 map.set(key,x);
 if(map.size>limit){const k=map.keys().next().value,old=map.get(k);map.delete(k);if(onEvict)Promise.resolve(old).then(v=>onEvict(v,k)).catch(()=>{})}
 x.catch(()=>{if(map.get(key)===x)map.delete(key)});return x
}
function scanPage(v,n){
 if(v.master)return ['@'+v.master.id+'/'+n,''];
 if(v.publicText)return ['@entwurf/'+n,'printbook/'+String(n).padStart(2,'0')+'.webp'];
 if(v.scan==='score')return ['@score/'+n,'score/'+(n===1?'cover':n<=7?'front-'+n:String(n-7).padStart(3,'0'))+'.png'];
 if(v.scan==='ms'){
  const seq=n+v.offset;
  return ['@ms/'+seq,'leaves/'+String(seq).padStart(4,'0')+'.webp']
 }
 if(v.scan==='plates')return ['@plates/'+v.folder+'/'+n, v.cached.includes(n)?'plates/'+v.folder+'/'+String(n).padStart(3,'0')+'.webp':v.remoteBase+String(n).padStart(8,'0')+'/full/max/0/default.jpg'];
 return [v.file,'']
}
async function scanImage(v,n,alt,priority='high'){
 const [key,url]=scanPage(v,n),lib=pack?.view;
 let rec=await retain(assetsWindow,key,async()=>{
  const f=lib?.source(lib.scanKey(key)||v.file);
  let localURL;
  if(f)try{localURL=URL.createObjectURL(await f.native())}catch{}
  if(v.master)localURL=URL.createObjectURL(new Blob([await masters122.page(v.master.pg[n-1][0],priority)],{type:'image/webp'}));
  const img=new Image();img.referrerPolicy='no-referrer';img.draggable=false;img.fetchPriority=priority;
  if(!localURL&&!url)throw Error();
  if(!localURL&&url&&'caches' in window)try{const b=await savedURL(url,priority);if(b)localURL=URL.createObjectURL(b)}catch{}
  img.src=localURL||url;
  try{await img.decode()}catch(err){if(localURL){URL.revokeObjectURL(localURL);localURL=null}if(!url)throw err;img.src=url;await img.decode()}
  if(localURL)assetUrls.set(img,localURL);
  return img
 },10,img=>{const u=assetUrls.get(img);if(u){URL.revokeObjectURL(u);assetUrls.delete(img)}});
 if(alt)rec.alt=alt;
 return rec
}
// The bundled PDF.js shares its page-count check between open documents.
// Restore this read-only document's range immediately before each getPage,
// including previews and prefetches that alternate between different books.
const mappers88=new WeakMap();
function readPage88(pdf,n){
 const mapper=mappers88.get(pdf);
 if(!Number.isInteger(n)||n<1||n>pdf.numPages)throw RangeError('page outside document');
 if(mapper&&mapper.pagesNumber!==pdf.numPages)mapper.pagesNumber=pdf.numPages;
 return pdf.getPage(n)
}
const renderWindow=new Map();
let lastPDF=null;
function paintPage(pdf,pg,targetW=0){
 if(lastPDF!==pdf){
  for(const p of renderWindow.values())Promise.resolve(p).then(r=>{if(r&&!r.canvas?.isConnected){try{r.renderTask?.cancel?.()}catch{}if(r.canvas)r.canvas.width=r.canvas.height=0}}).catch(()=>{});
  renderWindow.clear();lastPDF=pdf
 }
 const dpr=devicePixelRatio||1,wantW=Math.max(1200,targetW||innerWidth*dpr),tier=Math.ceil(wantW/400),ck=pg+':'+tier;
 for(const [k,p] of renderWindow){const [kp,kt]=k.split(':').map(Number);if(kp===pg&&kt>=tier&&kt<=tier*2)return p}
 return retain(renderWindow,ck,async()=>{
  const p=await readPage88(pdf,pg);
  const baseVp=p.getViewport({scale:1}),maxPxScale=Math.sqrt(16e6/Math.max(1,baseVp.width*baseVp.height));
  const viewport=p.getViewport({scale:Math.min(4,maxPxScale,wantW/baseVp.width)});
  const canvas=h('canvas',{width:Math.ceil(viewport.width),height:Math.ceil(viewport.height)});
  const renderTask=p.render({canvasContext:canvas.getContext('2d'),viewport});
  await renderTask.promise;
  try{p.cleanup?.()}catch{}
  return {p,canvas,viewport,renderTask}
 },5,r=>{if(r&&!r.canvas?.isConnected){try{r.renderTask?.cancel?.()}catch{}if(r.canvas)r.canvas.width=r.canvas.height=0}})
}
function futurePages(pg,min,max){
 const a=pg<max?[pg+1]:[];
 if(pg>min)a.push(pg-1);
 if(pg+2<=max)a.push(pg+2);
 return a
}
function warmStatic(){
 if(!('serviceWorker' in navigator)||location.protocol!=='https:'||location.hash.startsWith('#/doc/')&&!navigator.serviceWorker.controller)return;
 if(location.hostname==='127.0.0.1')return;
 const path=new URL('./',document.baseURI);
 if(!path.pathname.endsWith('/masters-thesis-workbench/'))return;
 const hadCtrl=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtrl)window._swUpdated=true});
 navigator.serviceWorker.register('shelf-cache.js',{scope:path.pathname,updateViaCache:'none'}).then(reg=>reg?.update?.()).catch(()=>{})
}
function autoScale(){
 const saved=+read('thesis:scale',0);
 let factor=saved===100?1:saved===85?.85:.67;
 document.documentElement.style.setProperty('--desk-density',String(factor))
}
autoScale();
function sizes(){
 const val=String(read('thesis:scale',67));
 return h('label',{class:'size-select'},'桌面显示比例 ',h('select',{'aria-label':'桌面显示比例',onchange:e=>{saveDevice('thesis:scale',+e.target.value);autoScale();window.dispatchEvent(new Event('resize'))}},['67','85','100'].map(k=>h('option',{value:k,selected:k===val},k+'%'))))
}
window.addEventListener('load',warmStatic,{once:true});


// Preload the next source only when the reader is idle. Reuse the same requests on navigation.
let sourceEpoch=0,oidx=0;const directJobs=new Map();
function savedURL(path,priority='low'){
 const url=new URL(path,document.baseURI);
 if(url.origin!==location.origin)return Promise.resolve();
 return retain(directJobs,url.href,async()=>{
  const c=location.hostname!=='127.0.0.1'&&'caches' in window?await caches.open('thesis-sources-1').catch(()=>null):null;
  let r=await c?.match(url);
  if(!r){
   r=await fetch(url,{credentials:'omit',priority,cache:'force-cache'});
   if(!r.ok||!r.headers.get('Content-Type')?.startsWith('image/'))throw Error('image');
   if(c)c.put(url,r.clone()).catch(()=>{})
  }
  return r.blob()
 },20)
}
function warmPages(v,pg,min,max){
 const epoch=++sourceEpoch;
 if(!v.publicText&&!v.scan)return;
 const near=futurePages(pg,min,max);
 near.forEach((p,i)=>setTimeout(()=>{if(epoch===sourceEpoch)scanImage(v,p,null,'low').catch(()=>{})},45+i*48));
 if(navigator.connection?.saveData||location.hostname==='127.0.0.1')return;
 const list=[];
 for(let i=3;i<=max-min+1;i++){
  if(pg+i<=max)list.push(pg+i);
  if(pg-i+1>=min)list.push(pg-i+1)
 }
 const job=async()=>{
  while(list.length&&sourceEpoch===epoch&&!document.hidden){
   const k=list.shift(),[key,url]=scanPage(v,k);
   if(v.master){if(Math.abs(k-pg)>12)break;try{await encrypted24('i',v.master.pg[k-1][0],'low')}catch{}continue}
   if(pack?.view.scanKey(key))continue;
   try{await savedURL(url)}catch{}
  }
 };
 setTimeout(()=>{job();job()},480)
}
function lead(d){
 if(!d||location.hash.startsWith('#/doc/'))return;
 const last=resumeLink(d),v=d.versions[(last.v||1)-1];if(!v)return;
 if(pack?.view?.split92?.(v.content))partData92(d,(last.v||1)-1,v,last.p||v.start||1).catch(()=>{});
 else if(v.content)content(v).catch(()=>{});pack?.view?.prime?.(v);
 if(v.publicText||v.scan)scanImage(v,last.p||v.default||(d.id==='a298'?5:v.start||1),null,'high').catch(()=>{});
 else if(v.file&&blob(v.file)?.type==='application/pdf')import('./pdf.min.mjs').catch(()=>{})
}
let intent;
document.addEventListener('pointerover',e=>{
 const a=e.target.closest('a[href^="#/doc/"]');if(!a||a.contains(e.relatedTarget))return;
 clearTimeout(intent);intent=setTimeout(()=>{if(a.matches(':hover'))lead(byId(safeDecode(a.getAttribute('href').split('/')[2].split('?')[0])))},65)
},{passive:true});
window.addEventListener('load',()=>setTimeout(()=>{
 if(navigator.connection?.saveData||location.hash.startsWith('#/doc/'))return;
 for(const d of window.CATALOG.filter(d=>!d.locked)){
  const v=d.versions[0],n=v.default||(d.id==='a298'?5:1);
  if(pack?.view.scanKey(scanPage(v,n)[0]))continue;
  savedURL(scanPage(v,n)[1]).catch(()=>{})
 }
 if(pack){const x=document.createElement('link');x.rel='modulepreload';x.href='pdf.min.mjs';document.head.append(x)}
},270),{once:true})


let currentWorker=null,workerLang='',workerQ=Promise.resolve(),ocrReady=null,ocrIdleTimer=0;
function freeOcrWorker(){
 clearTimeout(ocrIdleTimer);
 if(currentWorker){currentWorker.terminate().catch(()=>{});currentWorker=null;workerLang=''}
}
function loadEngine(){
 if(window.Tesseract)return Promise.resolve();
 return ocrReady||(ocrReady=new Promise((resolve,reject)=>{
  const tag=h('script',{src:'ocr/tesseract.min.js'});tag.onload=resolve;tag.onerror=()=>{ocrReady=null;reject(Error('engine'))};document.head.append(tag)
 }))
}
function localOcr(media,lang,status,isStale){
 const work=workerQ.then(async()=>{
  clearTimeout(ocrIdleTimer);
  try{
   if(isStale?.())return null;
   await loadEngine();
   if(isStale?.())return null;
   const base=new URL('./ocr/',document.baseURI).href;
   if(currentWorker&&workerLang!==lang){await currentWorker.terminate();currentWorker=null}
   if(!currentWorker){
    status('正在载入识别语言…');
    currentWorker=await Tesseract.createWorker(lang,1,{workerPath:base+'worker.min.js',workerBlobURL:false,corePath:base+'tesseract-core-lstm.wasm.js',langPath:base,gzip:true,cacheMethod:'none'});
    workerLang=lang
   }
   if(isStale?.())return null;
   status('正在识别本页…');
   const w=media.naturalWidth||media.width,H=media.naturalHeight||media.height;
   if(!w||!H)throw Error('media');
   const canvas=h('canvas',{width:w,height:H});
   try{
    const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,w,H);ctx.drawImage(media,0,0,w,H);
    const {data}=await currentWorker.recognize(canvas,{}, {text:true,blocks:true});
    const words=[];
    for(const b of data.blocks||[])for(const para of b.paragraphs||[])for(const line of para.lines||[])for(const part of line.words||[]){
     const {x0,y0,x1,y1}=part.bbox;if(!part.text.trim()||x1<=x0||y1<=y0)continue;
     words.push([100*x0/w,100*y0/H,100*(x1-x0)/w,100*(y1-y0)/H,part.text])
    }
    return {text:data.text.trim(),words}
   }finally{canvas.width=canvas.height=0}
  }finally{
   ocrIdleTimer=setTimeout(freeOcrWorker,60000)
  }
 });
 workerQ=work.catch(()=>{});return work
}
function cleanQuote57(s){
 const raw=String(s||'');
 if(!raw.includes('\n'))return raw;
 const lines=raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(lines.length<3)return raw;
 const shortCount=lines.filter(x=>x.length<=26&&!/[。！？.!?：:]$/.test(x)).length;
 const avgLen=lines.reduce((a,b)=>a+b.length,0)/lines.length;
 const hasLatin=/[A-Za-zÀ-ÿ]{3,}/.test(raw);
 if(shortCount<Math.ceil(lines.length*0.45)&&!(hasLatin&&avgLen<38))return raw;
 return raw.replace(/\r?\n\s*\r?\n/g,'\u0000').replace(/([A-Za-zÀ-ÿ])-\r?\n\s*([A-Za-zÀ-ÿ])/g,'$1$2').replace(/([\u4e00-\u9fff])\r?\n\s*([\u4e00-\u9fff])/g,'$1$2').replace(/\s*\r?\n\s*/g,' ').replace(/\u0000/g,'\n\n').replace(/ {2,}/g,' ').trim()
}
function normSeq(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/ſ/g,'s').replace(/ß/g,'ss').replace(/[^\p{L}\p{N}]/gu,'')}
function uniqueAt(s,q){
 if(!q)return -1;
 const a=s.indexOf(q);return a===-1||a!==s.lastIndexOf(q)?-1:a
}
function mergeRectangles(rects){
 const rows=[];
 for(let [x,y,w,h] of rects){
  let end=rows.at(-1);
  if(end&&Math.abs(y+h/2-end[1]-end[3]/2)<Math.max(h,end[3])*.55&&x>=end[0]-.2&&x-end[0]-end[2]<3){
   end[2]=Math.max(end[2],x+w-end[0]);const b=Math.max(end[1]+end[3],y+h);end[1]=Math.min(y,end[1]);end[3]=b-end[1]
  }else rows.push([x,y,w,h])
 }
 return rows
}
function phraseBoxes(plane,text){
 const spans=[...plane.querySelectorAll('.pdfTextLayer span')].filter(s=>s.childNodes.length===1&&s.firstChild.nodeType===3);
 const q=normSeq(text);if(!spans.length||!q)return [];
 let all='',parts=[];
 for(const span of spans){
  let s=span.textContent,t=normSeq(s);
  if(!t)continue;
  parts.push({span,t,start:all.length,end:all.length+t.length});all+=t
 }
 let start=uniqueAt(all,q),end=start+q.length;
 if(start<0&&q.length>=15){
  const hits=[];
  for(let j=0;j+6<=q.length;j+=3){
   let x=uniqueAt(all,q.slice(j,j+6));if(x>=0)hits.push(x-j)
  }
  if(hits.length>=2){
   hits.sort((a,b)=>a-b);let at=hits[Math.floor(hits.length/2)];
   if(hits.filter(x=>Math.abs(x-at)<=4).length>=Math.max(2,Math.ceil(q.length/10))){start=Math.max(0,at);end=start+q.length}
  }
 }
 if(start<0)return [];
 const box=plane.getBoundingClientRect();if(!box.width||!box.height)return [];
 let rects=[];
 for(const o of parts){
  if(o.end<=start||o.start>=end)continue;
  const el=o.span,raw=el.textContent;
  let bounds=[],k=0;
  for(const c of raw){for(const unit of normSeq(c))bounds.push(k);k+=c.length}
  const r=document.createRange();
  const sStart=Math.min(raw.length,bounds[Math.max(0,start-o.start)]??0);
  const sEnd=Math.min(raw.length,Math.max(sStart,bounds[end-o.start]??raw.length));
  r.setStart(el.firstChild,sStart);
  r.setEnd(el.firstChild,sEnd);
  for(const s of r.getClientRects())if(s.width&&s.height)rects.push([(s.left-box.left)/box.width*100,(s.top-box.top)/box.height*100,s.width/box.width*100,s.height/box.height*100])
 }
 return mergeRectangles(rects)
}
// The link index is authenticated separately, and only applies to the matching text revision.
// Readers without a current index and ordinary searches still work with the original content.
const pairJobs87=new WeakMap();
function addPage87(p,data){
 if(!data)return;
 if(data.review)p.review87=true;
 if(data.source){
  if(p.text&&p.text!==data.source)p.priorText87=p.text;
  p.text=data.source;
  p.order87=data.proof88?'据原页校读':data.ordered?'按栏排列':'原页 OCR'
 }
 if(data.zh){p.priorZh87=p.zh;p.zh=data.zh;p.from87=data.from}
 if(data.other)p.other87=data.other;
 if(data.ocr?.length){
  p.ocr53=data.ocr.map(([x,y,w,h,t])=>[x/100,y/100,w/100,h/100,t]);
  p.words87=true
 }
 if(data.links?.length)p.links87=data.links
}
function linkedContent87(v){
 const view=pack?.online&&pack.view;
 if(!v.content||v.inline||!view?.hasPairs87?.(v.content))return content(v);
 if(!pairJobs87.has(v)){
  const job=Promise.all([content(v),view.pairs87(v.content)]).then(([a,table])=>{
   const pages=(a.pages||[]).map(p=>{const copy={...p};addPage87(copy,table[p.page]);return copy});
   return {...a,pages,paired87:true}
  }).catch(e=>{pairJobs87.delete(v);throw e});
  pairJobs87.set(v,job)
 }
 return pairJobs87.get(v)
}
async function readerData87(v){
 const base=content(v),job=linkedContent87(v);
 if(base===job)return base;
 const state={status:'loading'};
 const settled=job.then(data=>{state.status='ready';return data},()=>{state.status='failed';return null});
 const a=await base;
 if(a.paired87)return a;
 let timer;
 try{
  const linked=await Promise.race([settled,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),6000)})]);
  if(linked)return linked
 }finally{clearTimeout(timer)}
 return {...a,pages:(a.pages||[]).map(p=>({...p})),retry87:state,settled87:settled}
}
// Only the parts around this page, plus those holding the reader's own notes, which are matched to the text.
// Other pages stay as bare numbers.
async function partData92(d,iv,v,pg,outline=null){
 const view=pack?.online&&pack.view;
 if(v.inline||!view?.split92?.(v.content))return readerData87(v);
 try{
  const k=v.content,{step,count,text}=await view.plan92(k);
  view.part92(k,Math.floor((pg-1)/step)).catch(()=>{});
  await outline;
  const notes=[...read(code(d.id,iv),[]),...(outlineData19?extraNotes19(d.id,iv):[])];
  const near=[pg-1,pg,pg+1,...notes.filter(n=>!n.hidden).flatMap(n=>[n.page,...(n.next59||[]).map(p=>p?.page)])];
  const want=[...new Set(near.filter(n=>Number.isInteger(n)&&n>0&&n<=count).map(n=>Math.floor((n-1)/step)))];
  const pages=Array.from({length:count},(_,i)=>({page:i+1,label:String(i+1)}));
  for(const part of await Promise.all(want.map(i=>view.part92(k,i))))for(const row of part.pages){
   const p={...row};addPage87(p,part.links[row.page]);pages[row.page-1]=p
  }
  const next=Math.floor((pg+5)/step);
  if(next<text.length&&!want.includes(next))setTimeout(()=>view.part92(k,next).catch(()=>{}),1500);
  return {pages,paired87:true}
 }catch{return readerData87(v)}
}
function firstAt87(text,quote,at){
 return !text||!quote?-1:Number.isInteger(at)&&at>=0&&text.slice(at,at+quote.length)===quote?at:uniqueAt(text,quote)
}
const pageLists87=new WeakMap();
function pageAt87(a,n){
 let map=pageLists87.get(a);
 if(!map){map=new Map((a.pages||[]).map(p=>[p.page,p]));pageLists87.set(a,map)}
 return map.get(n)
}
function row87(a,page,r){
 const [start,end,at,stop,q,rects,other]=r;
 const target=other||page.page,source=other?pageAt87(a,other):page;
 if(!source?.text||!(start>=0&&end<=page.zh.length&&end>start&&at>=0&&stop>at&&stop<=source.text.length))return null;
 return {start,end,at,quote:source.text.slice(at,stop),page:target,q,
  boxes:rects?.map(([x,y,w,h])=>[x/100,y/100,w/100,h/100])||[]}
}
function translationRef(v,a,page,n){
 if(n.lang!=='translation'||!n.quote||!page?.zh)return null;
 const from=firstAt87(page.zh,n.quote,n.at);
 if(from<0)return null;
 const to=from+n.quote.length,number=page.page;
 let hits=[];
 // Use integer offsets for repeated lyrics, names and phrases. Existing annotation pairs take precedence.
 const add=(ch,de,rectangles,boxes,zhAt,at)=>{
  const i=firstAt87(page.zh,ch,zhAt);
  if(!de||i<0||i>=to||i+ch.length<=from)return;
  hits.push({start:i,end:i+ch.length,quote:de,at:firstAt87(page.text,de,at),boxes:boxes||[],rectangles:rectangles||[],q:3,page:number})
 };
 for(const t of a.notes||[]){
  if(!t.matched||t.page!==number||t.lang!=='translation'||!t.body||!t.quote)continue;
  const match=a.notes.filter(o=>o.page===number&&o.lang==='original'&&o.matched&&o.source===t.source&&o.body===t.body);
  if(match.length===1){const o=match[0];add(t.quote,o.quote,o.rectangles,o.boxes,t.at,o.at)}
 }
 if(hits.length>1){
  const keys=new Set();
  hits=hits.filter(x=>{const key=JSON.stringify([x.start,x.end,x.quote]);if(keys.has(key))return false;keys.add(key);return true})
 }
 if(!hits.length||!hits.some(x=>x.start<=from&&x.end>=to)){
  if(page.links87){
   for(const r of page.links87){
    if(r[0]>=to)break;
    if(r[1]<=from||hits.some(x=>x.start<=Math.max(from,r[0])&&x.end>=Math.min(to,r[1])))continue;
    const row=row87(a,page,r);if(!row)continue;
    const runs=[row];
    // A single translation may include a clause on the preceding or following leaf.
    for(const [sheet,at,end,boxes]of r[7]||[]){
     const extra=row87(a,page,[r[0],r[1],at,end,r[4],boxes,sheet]);
     if(extra)runs.push(extra)
    }
    hits.push(...runs.sort((x,y)=>x.page-y.page||x.at-y.at))
   }
  }else{
   for(const pair of page.pairs53||[])add(pair.ch,pair.de,pair.rect,pair.boxes);
   if(v.publicText)for(const [ch,de]of window.BILINGUAL?.[number]||[])add(ch,de)
  }
 }
 if(!hits.length)return null;
 hits.sort((a,b)=>a.start-b.start||a.end-b.end);
 let next=from,partial=false;
 const real=(l,r)=>l<r&&/[\p{L}\p{N}]/u.test(page.zh.slice(l,r));
 const parts=[],seen=new Set();
 for(const row of hits){
  if(real(next,row.start))partial=true;
  next=Math.max(next,row.end);
  const k=row.page+'/'+row.at+'/'+row.quote;
  if(!seen.has(k)){parts.push(row);seen.add(k)}
 }
 if(real(next,to))partial=true;
 const pages=[...new Set(parts.map(p=>p.page))],items=parts.map(p=>p.quote);
 const ref={quote:items.join(' '),items,parts87:parts,zh87:hits.filter((r,i)=>!i||r.start!==hits[i-1].start||r.end!==hits[i-1].end).map(({start,end})=>({start,end})),
  boxes:parts.flatMap(r=>r.boxes||[]),rectangles:parts.flatMap(r=>r.rectangles||[]),
  quality87:Math.min(...parts.map(p=>p.q)),partial87:partial};
 if(pages.length===1)ref.page=pages[0];
 if(parts.length===1&&parts[0].at>=0)ref.at=parts[0].at;
 return ref
}
function savedOrigin87(ref){
 if(!ref?.parts87)return ref;
 // Keep notes portable and small. Recover cached rectangles at read time.
 const {quote,page,at,quality87,partial87}=ref;
 return {auto87:true,quote,page,at,quality87,partial87,spots87:ref.parts87.map(p=>[p.page,p.at,p.quote.length])}
}

const decoded=bytes=>new TextDecoder().decode(bytes);
const encoded=s=>new TextEncoder().encode(s);
const un64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const unpack=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const cloudStatus=()=>sync24?.status()||'已在此浏览器保存';
function noteData(){
 const data={};for(let k of Object.keys(localStorage))if(k.startsWith('thesis:v1:'))data[k]=read(k,null);
 return data
}
async function removeExtras(){
 try{
  const info=await sessionDB('get','desk');
  if(info?.keys)for(let k of info.keys)await sessionDB('del','asset/'+k);
  await sessionDB('del','desk')
 }catch{}
}
async function catalogExtras(index){
 let info=await sessionDB('get','desk').catch(()=>null);
 if(!info||info.version!==1)return;
 for(let d of index.docs)for(let v of d.versions){
  const a=info.map[v.content];
  if(!a)continue;
  if(a.file){v.file=a.file;v.waiting=false;v.readingCopy=a.copy}
  if(a.cover){v.cover=a.cover;if(!d.cover)d.cover=v.cover}
 }
 return info
}
async function installReading(file){
 let n=Number(await file.slice(0,8).text());if(!Number.isSafeInteger(n)||n<100||n>4e6)throw Error();
 const info=JSON.parse(await file.slice(8,8+n).text());
 if(info.version!==1||info.format!=='wb-media'||!info.map||!info.index||!Array.isArray(info.keys)||info.keys.length>2000)throw Error();
 let ptr=8+n,last=0;
 $('#mount').disabled=true;$('#localfile').value='';
 try{
  for(let [i,k]of info.keys.entries()){
   const [size,type]=info.index[k];
   if(!['application/pdf','image/webp','image/jpeg','image/png'].includes(type)||!Number.isSafeInteger(size)||size<1||size>90000000||!/^[a-f0-9]{64}$/.test(k))throw Error();
   const bytes=await file.slice(ptr,ptr+size).arrayBuffer();
   const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
   if(k!==hash)throw Error();
   await sessionDB('put','asset/'+k,new Blob([bytes],{type}));
   ptr+=size;
   if(Date.now()-last>700){last=Date.now();message('正在整理书页　'+(i+1)+' / '+info.keys.length)}
  }
  if(ptr!==file.size)throw Error();
  const prior=await sessionDB('get','desk');
  if(info.partial===true&&prior?.version===1){
   const entries=new Map(Object.entries(prior.map));
   for(const [id,x]of Object.entries(info.map)){
    const row={...entries.get(id),...x};
    if(x.file)row.copy=!!x.copy;
    entries.set(id,row)
   }
   const used=new Set([...entries.values()].flatMap(x=>[x.file,x.cover]).filter(Boolean));
   info.map=Object.fromEntries(entries);
   info.index=Object.fromEntries([...used].map(k=>[k,info.index[k]||prior.index[k]]).filter(([,v])=>v));
   info.keys=Object.keys(info.index);
  }
  await sessionDB('put','desk',info);
  if(prior?.keys)for(const k of prior.keys)if(!info.index[k])await sessionDB('del','asset/'+k);
  assetsWindow.clear();await reopenView();
  message('已整理好书页，点题名即可阅读。')
 }finally{$('#mount').disabled=false}
}
function readingSource(index,parts,extras){
 let store=new Map();
 async function block(id){
  if(store.has(id))return store.get(id);
  const p=(async()=>{
   let [size,z]=index.blocks[id],raw=typeof parts[id]==='string'?un64(parts[id]):parts[id];
   if(raw.length!==size)throw Error();
   let header=encoded('blob '+size+'\0'),buf=new Uint8Array(header.length+size);
   buf.set(header);buf.set(raw,header.length);
   let digest=[...new Uint8Array(await crypto.subtle.digest('SHA-1',buf))].map(x=>x.toString(16).padStart(2,'0')).join('');
   if(digest!==id)throw Error();
   return z?await unpack(raw):raw
  })();store.set(id,p);return p
 }
 function source(k){
  if(extras?.index?.[k]){
   const [size,type]=extras.index[k];let job;
   const get=()=>job||(job=sessionDB('get','asset/'+k));
   return {size,type,native:get,slice:(a,b)=>({arrayBuffer:async()=>(await get()).slice(a,b).arrayBuffer()})}
  }
  let row=index.files[k];if(!row)return null;
  let [size,type,fragments]=row;
  async function range(start=0,end=size){
   const a=Math.min(size,Math.max(0,start)),b=Math.min(size,Math.max(a,end)),out=new Uint8Array(b-a);
   let offset=0;
   for(let [sha,pos,length]of fragments){
    let l=Math.max(a,offset),r=Math.min(b,offset+length);
    if(l<r){const bytes=await block(sha);if(pos+r-offset>bytes.length)throw Error();out.set(bytes.subarray(pos+l-offset,pos+r-offset),l-a)}
    offset+=length;if(offset>=b)break
   }
   if(offset<b)throw Error();
   return out.buffer
  }
  return {size,type,slice:(a,b)=>({arrayBuffer:()=>range(a,b)}),text:async()=>decoded(await range()),native:async()=>new Blob([await range()],{type})}
 }
 return {source,scanKey:k=>extras?.map?.[k]?.file,close:()=>store.clear()}
}


const photoQueue=[];let photoBusy=0;
function runPhotos(){
 while(photoBusy<2&&photoQueue.length){
  let {el,f,lib}=photoQueue.shift();
  if(lib!==pack||!el.isConnected)continue;
  photoBusy++;f.native().then(b=>{if(lib!==pack||!el.isConnected)return;
   const src=URL.createObjectURL(b);urls.push(src);el.replaceChildren(h('img',{src,alt:el.dataset.alt,loading:'lazy'}))}).catch(()=>{}).finally(()=>{photoBusy--;runPhotos()})
 }
}
const photos=new IntersectionObserver(entries=>{for(let {isIntersecting,target:el}of entries)if(isIntersecting){photos.unobserve(el);if(el.loadPhoto)photoQueue.push(el.loadPhoto);delete el.loadPhoto}runPhotos()},{rootMargin:'100px'});



// A bounded reading session. The private index and pages never enter the deployed bundle.
async function connectNotes24(lock,access){
 if(!online18||window.top!==window.self||!window.WorkbenchSync24)return;
 const config=JSON.parse(decode18(await open18(access,bytes18(lock.notes24),'notes24')));
 const session=pack;sync24?.stop();
 let status=$('#note-cloud-status');
 if(!status){
  status=h('small',{id:'note-cloud-status',role:'status',title:'笔记、章节正文和随记自动同步'});
  ($('#online-control')||$('#mount'))?.before(status)
 }
 document.querySelector('#sync-tools39')?.remove();
 let paused=false;
 const fresh=btn('查看更新',()=>{if(!io.busy()){fresh.hidden=true;setLibrary();route()}else message('已保存，稍后可查看更新。')},{hidden:true});
 const stop=btn('暂停同步',()=>{if(!sync24)return;paused=!paused;sync24.pause(paused);stop.textContent=paused?'恢复同步':'暂停同步'});
 status.after(h('span',{id:'sync-tools39'},fresh,stop));
 const paint=value=>{
  if(pack!==session)return;
  status.textContent=value;
  for(const el of $$('.jot-status,[data-note-sync]'))el.textContent=value
 };
 paint('正在同步');
 const badSyncKeys=new Set();
 const io={
  db:sessionDB,read:()=>{const x={};for(const k of Object.keys(localStorage))if(k.startsWith('thesis:v1:')){try{x[k]=JSON.parse(localStorage.getItem(k))}catch(e){console.warn('bad note key',k);if(!badSyncKeys.has(k)){badSyncKeys.add(k);message('笔记记录「'+k.slice(10)+'」格式异常，已暂停同步。')}throw e}}return x},report:paint,
  clash:n=>message('有 '+n+' 处在两台设备上都改过，留了一份，另一份在「资料管理」里。'),
  online:()=>pack===session&&navigator.onLine,
  busy:()=>!!document.querySelector('dialog[open],.inkpop,.pp-writing,.pp-editing')||!!document.activeElement?.closest('textarea,input,[contenteditable]')||Date.now()-lastWrite24<3000,
  apply:(next,before)=>{
   if(pack!==session)throw Error('session');
   const changed=[];
   try{
    for(const [k,value]of Object.entries(next)){
     if(!k.startsWith('thesis:v1:')||JSON.stringify(before[k])===JSON.stringify(value))continue;
     localStorage.setItem(k,JSON.stringify(value));changed.push(k)
    }
   }catch(e){
    for(const k of changed.reverse()){try{if(k in before)localStorage.setItem(k,JSON.stringify(before[k]));else localStorage.removeItem(k)}catch{}}
    throw e
   }
   if(changed.includes(jotKey))showJot();
   if(changed.some(k=>k!=='thesis:v1:jot')){fresh.hidden=false;window.dispatchEvent(new CustomEvent('wb:synced',{detail:{changed}}))}
  }
 };
 const engine=await WorkbenchSync24.start(config,io);
 if(session!==pack){engine.stop();return}
 sync24=engine
}
let lastWrite24=0;
document.addEventListener('input',e=>{if(e.target.matches('textarea,[contenteditable=true]'))lastWrite24=Date.now()},true);
window.addEventListener('online',()=>sync24?.wake());
window.addEventListener('focus',()=>sync24?.wake());
window.addEventListener('storage',e=>{if(e.key===jotKey)showJot();if(e.key?.startsWith('thesis:v1:'))sync24?.wake()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync24?.wake();checkRemoteLock18()}else{flushAllPending();sync24?.flush()}});
window.addEventListener('pagehide',()=>{flushAllPending();sync24?.flush()});


const session18='wb:library:session:18';
const bytes18=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
const encode18=s=>new TextEncoder().encode(s);
const decode18=s=>new TextDecoder().decode(s);
const key18=b=>crypto.subtle.importKey('raw',b,'AES-GCM',false,['decrypt']);
const open18=(key,b,label='payload')=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:encode18('thesis18:'+label),tagLength:128},key,b.slice(12));
let door18=null,online18=false,loadedLockSig18='',lastLockCheck18=0;
const lockSig18=lk=>lk?JSON.stringify([lk.catalog||'',(lk.shelf||'').slice(0,32),(lk.supplement53||'').slice(0,32),(lk.pairs87||'').slice(0,32),(lk.desk107||'').slice(0,32),lk.notes24?1:0]):'';
function checkRemoteLock18(){
 if(!online18||!loadedLockSig18||location.hostname==='127.0.0.1')return;
 const now=Date.now();if(now-lastLockCheck18<25000)return;
 lastLockCheck18=now;
 lockInfo18().then(lk=>{
  const sig=lockSig18(lk);
  if(sig&&sig!==loadedLockSig18)return encrypted24('c',lk.catalog).then(()=>{
   const m=$('#msg');
   if(m){m.hidden=false;m.replaceChildren('书库或译文已更新 · ',h('button',{type:'button',style:'border:0;background:transparent;color:inherit;text-decoration:underline;cursor:pointer;font:inherit;padding:0',onclick:()=>location.reload()},'点击立即刷新载入最新版'));clearTimeout(msgTimer)}
  })
 }).catch(()=>{})
}
async function lockInfo18(){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
 try{
  const r=await fetch('vault/lock.json?v=87&_='+Date.now(),{credentials:'omit',cache:'no-store',redirect:'error',signal:c.signal});
  if(!r.ok)throw Error('network');
  const obj=await r.json();if(obj.format!==18||obj.rounds!==600000)throw Error('network');return obj
 }finally{clearTimeout(t)}
}
// 上一次成功打开的书库目录，仍是加密的。新目录还没发布完或有问题时用它开门。
const good146='thesis-last-good-146',goodAt146=k=>new URL('vault/last-good/'+k,document.baseURI).href;
const goodStore146=()=>typeof caches==='undefined'?Promise.resolve(null):caches.open(good146).catch(()=>null);
async function lastGood146(){
 try{
  const c=await goodStore146(),a=await c?.match(goodAt146('state'));if(!a)return null;
  const x=await a.json(),data=bytes18(x.catalog);
  return await hashed24(data,x.lock.catalog)?{lock:x.lock,data}:null
 }catch{return null}
}
async function keepGood146(lock){
 try{
  const data=await encrypted24('c',lock.catalog),c=await goodStore146();let s='';
  for(let i=0;i<data.length;i+=32768)s+=String.fromCharCode(...data.subarray(i,i+32768));
  await c?.put(goodAt146('state'),new Response(JSON.stringify({lock,catalog:btoa(s)}),{headers:{'Content-Type':'application/json'}}))
 }catch{}
}
async function wrapping18(password,meta,bot){
 if(bot)return key18(bytes18(password));
 const k=await crypto.subtle.importKey('raw',encode18(password.toLowerCase().trim().replace(/[–—]/g,'-')), 'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes18(meta.salt),iterations:meta.rounds},k,{name:'AES-GCM',length:256},false,['decrypt'])
}
function remote18(key){
 const reads=new Map(),sheets=new Map(),sources=new Map();
 let covers,book;let closed=false;
 async function payload(folder,hash){
  if(!/^[0-9a-f]{64}$/.test(hash)||closed)throw Error('data');
  return retain(reads,hash,async()=>{
   const cipher=await encrypted24(folder,hash);
   if(closed)throw Error('closed');
   return new Uint8Array(await open18(key,cipher))
  },22)
 }
 async function jsonBlock(folder,k){return JSON.parse(decode18(await unpack(await payload(folder,k))))}
 async function load(hash,kept){
  book=kept?JSON.parse(decode18(await unpack(new Uint8Array(await open18(key,kept))))):await jsonBlock('c',hash);
  if(!Array.isArray(book.docs)||!book.files||!book.texts||!book.project)throw Error('edition');
  return book
 }
 function textBlock(k){
  const hash=book.texts[k];if(!hash)throw Error('text');
  return retain(sheets,hash,()=>jsonBlock('t',hash),42)
 }
 function source(k){
  if(!k||closed)return null;
  if(k.startsWith('thumb/'))return {type:'image/webp',native:async()=>{
    if(!covers)covers=jsonBlock('t',book.thumbs).catch(e=>{covers=null;throw e});
    return new Blob([bytes18((await covers)[k.slice(6)])],{type:'image/webp'})
  }};
  if(book.texts[k]&&!book.files[k])return {type:'application/json',text:async()=>JSON.stringify((await textBlock(k))[k])};
  if(sources.has(k))return sources.get(k);
  const row=book.files[k];if(!row)return null;
  const [size,type,parts]=row,folder=type==='application/pdf'?'p':'i';
  const step=2097152;
  async function range(a=0,end=size){
   const b=Math.min(size,end);a=Math.max(0,Math.min(a,b));
   const out=new Uint8Array(b-a);
   let head=Math.floor(a/step),tail=Math.ceil(b/step);
   for(let j=head;j<tail;j+=4)await Promise.all(parts.slice(j,Math.min(tail,j+4)).map(async(hash,i)=>{
    const offset=(j+i)*step, start=Math.max(offset,a),stop=Math.min(b,offset+step);
    const arr=await payload(folder,hash);
    out.set(arr.subarray(start-offset,stop-offset),start-a)
   }));
   return out.buffer
  }
  const f={size,type,online:true,slice:(a,b)=>({arrayBuffer:()=>range(a,b)}),native:async()=>new Blob([await range()],{type})};
  sources.set(k,f);return f
 }
 function prime(v){if(v.segments54||parts92[v.content])return;
  const row=book.files[v.file];
  if(!row)return;
  const [,type,parts]=row;
  if(type==='application/pdf')for(const h of new Set(row[0]<=6291456?parts:[parts[0],parts.at(-1)]))payload('p',h).catch(()=>{})
 }
 let pairIndex87=Object.create(null);
 function register87(table){
  for(const [k,row]of Object.entries(table)){
   if(Array.isArray(row)&&book.texts[k]&&/^[0-9a-f]{64}$/.test(row[1]))pairIndex87[k]=row
  }
 }
 const pairs87=async k=>{
  const [hash,id]=pairIndex87[k]||[];
  if(!id)throw Error('stale link index');
  const data=await jsonBlock('t',id);
  if(data.key!==k||!data.pages)throw Error('wrong link index');
  if(!data.guard){
   if(data.hash!==hash||hash!==book.texts[k])throw Error('stale link index');
   return data.pages
  }
  // Compare against the actual decrypted pages, even if a publisher only changed the file IDs.
  const base=(await textBlock(k))[k],valid=new Set(),result=Object.create(null);
  await Promise.all(base.pages.map(async p=>{
   const expected=data.guard[p.page];
   if(expected&&await hashed24(encode18((p.text||'')+'\0'+(p.zh||'')),expected))valid.add(p.page)
  }));
  for(const [key,p] of Object.entries(data.pages)){
   const n=Number(key);
   if(!valid.has(n)){result[key]={review:true};continue}
   const links=(p.links||[]).filter(r=>valid.has(r[6]||n)&&(r[7]||[]).every(z=>valid.has(z[0])));
   result[key]={...p,links,review:p.review||links.length!==(p.links||[]).length}
  }
  return result
 };
 // Large volumes are also published in 16-page parts (tools/split_volumes.py). A row counts only while
 // it names the very text, links and PDF in use; otherwise the whole volume is read as before.
 let parts92=Object.create(null);
 function register92(table){
  for(const [k,row]of Object.entries(table))
   if(Array.isArray(row)&&row[0]===book.texts[k]&&row[1]===pairIndex87[k]?.[1]&&row[2]===book.files[k]?.[2]?.[0]&&/^[0-9a-f]{64}$/.test(row[3]))parts92[k]=row[3]
 }
 const gone92=new Set();
 const plan92=k=>retain(sheets,parts92[k],()=>jsonBlock('t',parts92[k]),42);
 const part92=async(k,i)=>{const id=(await plan92(k)).text[i];return retain(sheets,id,()=>jsonBlock('t',id),42)};
 async function pdf92(k,pg){
  const {step,pdf}=await plan92(k),i=Math.floor((pg-1)/step),[size,hash]=pdf[i],id='part92/'+hash;
  book.files[id]=[size,'application/pdf',[hash]];
  return [id,pg-i*step]
 }
 const begin=()=>{if(location.hostname!=='127.0.0.1')background24(book,()=>closed,k=>!!parts92[k])};
 // Full-text search (tools/build_find.py): look the words up in the index, then read only the pages that may hold them.
 let at93='',dir93=null;const bits93=new Map();
 const directory93=()=>dir93||=jsonBlock('f',at93).catch(e=>{dir93=null;throw e});
 async function slice93(hash,from,sizes){
  const total=sizes.reduce((a,b)=>a+b,0);
  const canRaw=location.hostname!=='127.0.0.1'&&location.hostname!=='localhost';
  for(let i=0;;i++)try{
   const useRaw=i===1&&canRaw;
   const res=await hold24(useRaw
    ?fetch(rawShard24('f',hash),{credentials:'omit',redirect:'error'})
    :fetch(shard24('f',hash),{headers:{Range:'bytes='+from+'-'+(from+total-1)},credentials:'omit',redirect:'error'}));
   if(!res.ok)throw Error('fetch');
   let data=new Uint8Array(await hold24(res.arrayBuffer()));
   if(res.status===200)data=data.subarray(from,from+total);
   if(data.length!==total)throw Error('range');
   let at=0;
   return await Promise.all(sizes.map(async n=>{const part=data.slice(at,at+=n);return new Uint8Array(await unpack(new Uint8Array(await open18(key,part))))}))
  }catch(e){if(i===2||closed)throw e;await new Promise(ok=>setTimeout(ok,300*(i+1)))}
 }
 function grams93(s){
  const out=new Set();
  for(const [w]of s.matchAll(/[\u3400-\u9fff]+|[0-9a-z\u00df-\u024f\u0370-\u052f]+/g)){
   const n=w[0]>='\u3400'?Math.min(2,w.length):Math.min(5,Math.max(2,w.length));
   for(let i=0;i+n<=w.length;i++)out.add(w.slice(i,i+n))
  }
  const all=[...out];return all.length<6?all:[0,1,2,3,4].map(i=>all[Math.round(i*(all.length-1)/4)])
 }
 async function bucket93(pack,g){
  const [,sizes,files,each]=pack;let x=0;
  for(const c of g)x=(x*31+c.charCodeAt(0))&0xffffff;
  const n=(x^x>>9)%sizes.length,base=n-n%each,hash=files[base/each];
  const data=await retain(bits93,hash+n,async()=>(await slice93(hash,sizes.slice(base,n).reduce((a,b)=>a+b,0),[sizes[n]]))[0],80);
  let at=0;const int=()=>{let v=0,k=0,b;do{b=data[at++];v+=(b&127)*2**k;k+=7}while(b>127);return v};
  const want=new TextEncoder().encode(g),found=new Set();
  while(at<data.length){
   const len=int(),start=at;at+=len;const size=int(),end=at+size;
   if(len===want.length&&want.every((b,i)=>data[start+i]===b)){
    if(!size)return null;
    while(at<end){const book=int();let left=int(),u=0;while(left--){u+=int();found.add(book*4096+u)}}
    break
   }
   at=end
  }
  return found
 }
 // Units that may hold the query: every word, any of its | forms. null means the index cannot tell.
 async function units93(query){
  const {packs}=await directory93(),out=new Map();
  const words=(Array.isArray(query)?query:String(query).trim().split(/\s+/).filter(Boolean).map(w=>w.split('|').filter(Boolean))).map(forms=>forms.map(x=>grams93(norm(x))));
  const checked=words.filter(forms=>forms.every(g=>g.length));
  if(!checked.length)return null;
  await Promise.all(packs.map(async pack=>{
   let units=null;
   for(const forms of await Promise.all(checked.map(forms=>Promise.all(forms.map(g=>Promise.all(g.map(x=>bucket93(pack,x)))))))){
    // A triple that is nearly everywhere comes back as null: it cannot narrow anything down.
    if(forms.some(sets=>sets.length&&!sets.some(Boolean)))continue;
    const any=new Set();
    for(const sets of forms){const [first,...rest]=sets.filter(Boolean).sort((a,b)=>a.size-b.size);for(const u of first||[])if(rest.every(x=>x.has(u)))any.add(u)}
    units=units?new Set([...units].filter(u=>any.has(u))):any
   }
   if(!units)for(const k of pack[0])out.set(k,{has:()=>true,*[Symbol.iterator](){yield Infinity}});
   else for(const u of units){const k=pack[0][Math.floor(u/4096)];if(!out.has(k))out.set(k,new Set());out.get(k).add(u%4096)}
  }));
  return out
 }
 async function book93(k){
  const {docs,notes,unit,piece}=await directory93(),row=docs[k];
  if(!row||row[0]!==book.texts[k]||(row[1]||0)!==(pairIndex87[k]?.[2]?pairIndex87[k][1]:0))return null;
  const [,pair,count,file,sizes]=row,each=unit/piece;
  if(pair&&!file&&!parts92[k])return null;
  const rows=list=>list.map(p=>[p.page,p.text,p.zh]);
  return {
   notes:notes[k]||{},units:Math.ceil(count/unit),
   // Reads for one unit, in page order. The first is small: common words are usually found there.
   reads(u){
    // 分段取不到就读整卷，别让这一卷从结果里消失
    if(!file)return [async()=>{if(parts92[k]&&!gone92.has(k))try{if((await plan92(k)).step===unit)return rows((await part92(k,u)).pages)}catch{gone92.add(k)}return rows((await textBlock(k))[k].pages.slice(u*unit,(u+1)*unit))}];
    const from=u*each,at=sizes.slice(0,from).reduce((a,b)=>a+b,0),mine=sizes.slice(from,from+each);
    const open=(a,list)=>slice93(file,a,list).then(x=>x.flatMap(b=>JSON.parse(decode18(b))));
    return [()=>open(at,mine.slice(0,1)),...(mine.length>1?[()=>open(at+mine[0],mine.slice(1))]:[])]
   }
  }
 }
// 整句找页：先用索引挑出共有字词最多的书段，再逐页打分。越少见的词分量越重。
 async function near113(sentence,onpart,skip=()=>false){
  const {packs,docs,unit}=await directory93(),want=new Set();
  for(const [w]of norm(sentence).matchAll(/[\u3400-\u9fff]+|[0-9a-z\u00df-\u024f\u0370-\u052f]{3,}/g))
   if(w[0]<'\u3400')want.add(w.slice(0,5));
   else for(let i=0;i+2<=w.length;i++){const g=w.slice(i,i+2);if(!/[的了是在与和及而也又被把将并则但这那其之为以于从到着过]/.test(g))want.add(g)}
  const grams=[...want].slice(0,90),total=Object.values(docs).reduce((n,x)=>n+Math.ceil(x[2]/unit),0),seen=new Map(),left=grams.map((g,i)=>i);
  await Promise.all(Array.from({length:16},async()=>{
   while(left.length&&!closed){const i=left.shift(),sets=await Promise.all(packs.map(p=>bucket93(p,grams[i]).catch(()=>null)));seen.set(grams[i],sets)}
  }));
  const weight=new Map(),score=new Map();
  for(const [g,sets]of seen){
   if(sets.some(x=>!x))continue;
   const n=sets.reduce((a,x)=>a+x.size,0);if(!n)continue;
   const w=Math.log(1+total/n);weight.set(g,w);
   sets.forEach((x,p)=>{for(const u of x){if(skip(packs[p][0][Math.floor(u/4096)]))continue;const id=p+'|'+u;score.set(id,(score.get(id)||0)+w)}})
  }
  const top=[],pages=[],per=new Map();
  for(const [id]of [...score].sort((a,b)=>b[1]-a[1])){
   const [p,u]=id.split('|').map(Number),k=packs[p][0][Math.floor(u/4096)],n=(per.get(k)||0)+1;
   if(n>5)continue;per.set(k,n);top.push([k,u%4096]);if(top.length===48)break
  }
  const rank=()=>{const mean=pages.reduce((a,x)=>a+x.size,0)/(pages.length||1);for(const x of pages)x.score=x.found.reduce((a,[g,n])=>a+weight.get(g)*n*2.2/(n+1.2*(.25+.75*x.size/mean)),0);return pages.sort((a,b)=>b.score-a.score)};
  await Promise.all(Array.from({length:6},async()=>{
   while(top.length&&!closed){
    const [k,u]=top.shift(),b=await book93(k).catch(()=>null);if(!b)continue;
    for(const get of b.reads(u))for(const [page,text,zh]of await get().catch(()=>[])){
     const t=norm(zh||text||''),found=[];if(!t)continue;
     for(const g of weight.keys()){const n=t.split(g).length-1;if(n)found.push([g,n])}
     if(found.length)pages.push({k,page,text:zh||text,size:Math.max(200,t.length),found})
    }
    onpart?.(rank())
   }
  }));
  return rank()
 }
 const register93=x=>{if(/^[0-9a-f]{64}$/.test(x?.at))at93=x.at};
 return {load,source,prime,begin,register93,has93:()=>!!at93,units93,near113,book93,register92,split92:k=>!!parts92[k],plan92,part92,pdf92,register87,pairs87,hasPairs87:k=>!!pairIndex87[k],addsText87:k=>!!pairIndex87[k]?.[2],read:async(k)=>(await textBlock(k))[k],scanKey:()=>null,close:()=>{closed=true;reads.clear();sheets.clear();sources.clear();covers=book=key=null}}
}
const device19='thesis:reader:v19';
const lockChannel19=typeof BroadcastChannel==='function'?new BroadcastChannel('workbench:lock19'):null;
if(lockChannel19)lockChannel19.onmessage=()=>{try{sessionStorage.removeItem(session18)}catch{}if(online18)location.reload()};
async function leave19(){
  sync24?.stop();sync24=null;
  try{sessionStorage.removeItem(session18)}catch{}
  try{await sessionDB('del',device19)}catch{message('锁定失败，请重试。');return}
  lockChannel19?.postMessage('lock');location.reload()
}
function doorControl18(){
 let b=$('#online-control');if(!b){b=btn('',()=>{if(online18){
    leave19()
   }else prompt18()},{id:'online-control'});$('#mount').before(b)}
 b.textContent=online18?'锁定':'进入完整书库';
 b.setAttribute('aria-label',online18?'锁定工作台':'进入完整书库');
}
async function prompt18(){
 if(door18?.open)return;
 const full=location.hash.match(/^#access=([0-9A-Za-z_-]{43})$/);
 if(full)history.replaceState(null,'',location.pathname+location.search+'#/nav');
 let cached;try{cached=sessionStorage.getItem(session18)}catch{}
 let device;try{device=await sessionDB('get',device19)}catch{}
 let guest=false;try{guest=sessionStorage.getItem('wb:asGuest')==='1';sessionStorage.removeItem('wb:asGuest')}catch{}
 if(guest&&!full&&!device&&!cached){setLibrary();route();return}
 const panel=h('dialog',{class:'library-door','aria-labelledby':'key-title'});door18=panel;
 const input=h('input',{type:'password',id:'wb-pass',autocapitalize:'none',autocomplete:'current-password',required:true,placeholder:'输入密码或 AI 密钥','aria-label':'工作台密码'});
 const see=btn('显示',()=>{let hidden=input.type==='password';input.type=hidden?'text':'password';see.textContent=hidden?'隐藏':'显示';input.focus()});
 const go=h('button',{type:'submit',class:'wb-btn enter-library'},'进入工作台');
 const line=h('div',{role:'status',class:'door-message'},'');
 const other=btn('浏览公开原典',()=>{panel.close();panel.remove();door18=null;setLibrary();route()});
 const form=h('form',{method:'dialog'},h('div',{class:'door-top'},icon('db-i-books'),'文献与研究笔记'),h('h1',{id:'key-title'},'硕士论文工作台'),h('p',{},'文献书库　／　原文对读　／　论文章节'),h('label',{for:'wb-pass'},'访问密码'),h('div',{class:'secret-field'},input,see),line,go,other);
 panel.append(form);document.body.append(panel);panel.oncancel=e=>e.preventDefault();if(!full&&!device&&!cached)panel.showModal();
 let busy=false;
 const tries146=40,pause146=k=>{if(!panel.open)panel.showModal();return new Promise(ok=>setTimeout(ok,Math.min(6000,1200*(k+1))))};
 async function enter(value,viaSession=false){
  if(busy||!value)return;busy=true;go.disabled=other.disabled=see.disabled=true;input.disabled=true;input.type='password';see.textContent='显示';
  line.textContent='正在打开书库…';
  try{
   const good=await lastGood146();let lock=null;
   for(let k=0;!lock;k++)try{lock=await lockInfo18()}catch(e){
    if(good)lock=good.lock;
    else if(k>=tries146)throw e;
    else await pause146(k)
   }
   let root,access;
   if(viaSession==='stored')access=value;
   else if(viaSession)root=bytes18(value);
   else{
    const bot=/^[A-Za-z0-9_-]{43}$/.test(value);
    const wrapping=await wrapping18(value,lock,bot);
    try{root=new Uint8Array(await open18(wrapping,bytes18(bot?lock.assistant:lock.reader),bot?'assistant':'reader'))}catch{throw Error('denied')}
   }
   access=access||await key18(root);outlineKey19=access;outlineData19=null;
   const build=async(lock,kept)=>{
   const remote=remote18(access);
   try{
   const idx=await remote.load(lock.catalog,kept);
   if(lock.supplement53){
    const extra=JSON.parse(decode18(await unpack(new Uint8Array(await open18(access,bytes18(lock.supplement53),'edition53')))));
    for(const doc of idx.docs)for(const v of doc.versions){
     const info=extra[v.content];if(!info)continue;
     if(info.inline&&location.hostname==='127.0.0.1')v.inline=info.inline;
     else if(/^[a-f0-9]{64}$/.test(info.hash))idx.texts[v.content]=info.hash;
     else continue;
     if(info.segments&&location.hostname!=='127.0.0.1'){
      v.segments54=info.segments.map((row,i)=>{const id='part54/'+row[2][0];idx.files[id]=row;return id})
     }
     v.translated=info.pages;v.text=true;v.ocrLanguage=info.language
    }
   }
   if(lock.pairs87)try{
    const table=JSON.parse(decode18(await unpack(new Uint8Array(await open18(access,bytes18(lock.pairs87),'pairs87')))));
    remote.register87(table)
   }catch{message('原句索引未能读取，仍可阅读和批注。')}
   if(lock.parts92)try{
    remote.register92(JSON.parse(decode18(await unpack(new Uint8Array(await open18(access,bytes18(lock.parts92),'parts92'))))))
   }catch{}
   if(lock.find93)try{
    remote.register93(JSON.parse(decode18(await unpack(new Uint8Array(await open18(access,bytes18(lock.find93),'find93'))))))
   }catch{}
   remote.begin();
   if(lock.desk107)try{idx.desk107=JSON.parse(decode18(await unpack(new Uint8Array(await open18(access,bytes18(lock.desk107),'desk107')))))}catch{}
   if(lock.shelf)idx.shelf=JSON.parse(decode18(await unpack(await open18(access,bytes18(lock.shelf),'shelf'))));
   return {idx,remote}
   }catch(e){remote.close();throw e}
   };
   let ready146=null;
   if(good&&lock===good.lock)ready146=await build(lock,good.data);
   // 钥匙没换过才用存下来的目录；换过就照旧要求重新输入
   const spare=good&&good.lock.reader===lock.reader&&good.lock.assistant===lock.assistant&&good.lock.salt===lock.salt?good:null;
   for(let k=0;!ready146;k++)try{
    const job=build(lock);
    ready146=await(spare?Promise.race([job,new Promise((_,no)=>setTimeout(()=>no(Error('slow')),15000))]):job)
   }catch(e){
    if(spare){ready146=await build(spare.lock,spare.data);lock=spare.lock}
    else if(e?.name==='OperationError'||k>=tries146)throw e;
    else await pause146(k)
   }
   const {idx,remote}=ready146;
   try{
    if(viaSession!=='stored')await sessionDB('put',device19,access);
    try{sessionStorage.removeItem(session18)}catch{}
   }catch{if(root)try{sessionStorage.setItem(session18,btoa(String.fromCharCode(...root)))}catch{}}
   
   input.value='';root?.fill(0);if(panel.open)panel.close();panel.remove();door18=null;
   loadedLockSig18=lockSig18(lock);lastLockCheck18=Date.now();
   pack?.view?.close();pack={index:idx,view:remote,online:true};online18=true;lastShelf='';assetsWindow.clear();
   setLibrary();route();doorControl18();
   if(lock!==good?.lock)keepGood146(lock);
   if(lock.notes24&&images148)open18(access,bytes18(lock.notes24),'notes24').then(b=>images148.open(JSON.parse(decode18(b)))).catch(()=>{});
   if(lock.notes24)connectNotes24(lock,access).catch(()=>message('笔记保存在本机，正在重试同步。'))
  }catch(e){
   if(!panel.open)panel.showModal();
   if(viaSession){try{sessionStorage.removeItem(session18)}catch{}}
   const staleStored=viaSession==='stored'&&e?.name==='OperationError';
   if(staleStored)sessionDB('del',device19).catch(()=>{});
   busy=false;go.disabled=other.disabled=see.disabled=input.disabled=false;
   line.textContent=e.message==='denied'?'密码或密钥不正确，请重新输入。':staleStored?'密码已更新，请重新输入。':'书库暂时连接不上，请重试。';
   input.focus();input.select()
  }
 }
 form.onsubmit=e=>{e.preventDefault();const v=input.value.trim();enter(v.match(/#access=([0-9A-Za-z_-]{43})$/)?.[1]||v)};
 if(full)await enter(full[1]);else if(device)await enter(device,'stored');else if(cached)await enter(cached,true);else input.focus()
}


const handoffKey='thesis:session:k1';
function sessionDB(action,id,payload){
 return new Promise((ok,fail)=>{
  const r=indexedDB.open('wb-reading-session',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('views');
  r.onerror=()=>fail(r.error);
  r.onsuccess=()=>{
   let db=r.result;
   try{
    const tx=db.transaction('views',action==='get'?'readonly':'readwrite'),s=tx.objectStore('views');
    let q=action==='get'?s.get(id):action==='put'?s.put(payload,id):s.delete(id);
    tx.oncomplete=()=>ok(q.result);tx.onerror=tx.onabort=()=>fail(tx.error)
   }catch(e){fail(e)}finally{db.close()}
  }
 })
}
async function clearOldView(){
 try{
  let e=JSON.parse(sessionStorage.getItem(handoffKey));sessionStorage.removeItem(handoffKey);
  if(e?.id)await sessionDB('del',e.id)
 }catch{}
}
async function forgetView(){
 await clearOldView();
 await sessionDB('del','recent').catch(()=>{})
}
async function keepView(view){
 const data={format:view.format,index:view.index,blobs:{}};
 for(const [k,b]of Object.entries(view.blobs))data.blobs[k]=typeof b==='string'?un64(b):b;
 await sessionDB('put','recent',data);
 await clearOldView()
}
async function reopenView(){
 if(window.self!==window.top)return;
 try{
  // Migrate the previous tab once, without asking the reader for a password.
  const e=JSON.parse(sessionStorage.getItem(handoffKey));
  if(e?.id){
   const b=await sessionDB('get',e.id);
   if(b){
    const key=await crypto.subtle.importKey('raw',un64(e.key),'AES-GCM',false,['decrypt']);
    const a=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(e.iv)},key,b);
    const prior=JSON.parse(decoded(a));await loadView(prior);await keepView(prior);return
   }
  }
 }catch{}
 try{const data=await sessionDB('get','recent');if(data)await loadView(data)}catch{}
}

async function loadView(view,raw=null){
 if(view.format!=='wb-session-1'||window.top!==window.self)throw Error();
 const index=JSON.parse(decoded(await unpack(un64(view.index))));
 if(index.format!=='wb-cloud-1'||!Array.isArray(index.docs)||!index.blocks||!view.blobs)throw Error();
 for(let d of index.docs){
  delete d.ref;delete d.publicCover;
  if(!/^[\w-]+$/.test(d.id)||!Array.isArray(d.versions))throw Error();
  for(let v of d.versions)if(!index.files[v.content])throw Error()
 }
 for(let [id,[length]] of Object.entries(index.blocks)){
  if(!/^[a-f0-9]{40}$/.test(id)||(typeof view.blobs[id]!=='string'&&!(view.blobs[id] instanceof Uint8Array))||!Number.isSafeInteger(length)||length<0)throw Error()
 }
 const extras=await catalogExtras(index);const m=readingSource(index,view.blobs,extras);

 pack?.view?.close();pack={index,view:m};lastShelf='';
 $('#localfile').value='';setLibrary();route();
 if(raw){
  try{await keepView(view);message('已载入，可在此浏览器直接阅读。')}catch{message('本次阅读已打开，刷新前请先保存笔记。')}
 }
}


function viewData(){
 const info=h('p',{id:'data-state'},pack?(pack.online?'在线书库 · ':'我的书库 · ')+bookCount21()+' 条　'+(pack.online?'在线阅读':pack.view.scanKey('@ms/504')?'扫描页已载入':pack.index.docs.find(x=>x.id==='1917')?.versions[0]?.file?'阅读版已载入':''):'公开书库');
 const projTitle=read('thesis:v1:project',null)?.progress?.title;
 return h('section',{class:'wb-data'},h('h1',{},'资料管理'),info,projTitle?h('p',{},projTitle):null,h('div',{class:'data-row'},btn('导入笔记或阅读资料',selectFile),btn('导出新增笔记',backup),link('打开书库 →','#/nav')),sizes(),pack&&!pack.online?h('details',{},h('summary',{},'阅读缓存'),btn('清除阅读缓存',detach)):null,desk107.backupView(),pack?.online?null:copyDesk())
}
const outlineKey='thesis:v1:outline';
function visible34(c,rs){return !rs||rs.has(c.doc)||c.linked34||c.added34||(!c.title&&!c.label)}
function context34(r){
 const id=r.P.get('ch'),s=id&&chapterList().find(x=>x.id===id),sec=+r.P.get('sec')||0;
 if(!s||sec<0||sec>(s.sections?.length||0))return null;
 const cards=chapterData(id).cards.filter(c=>c.doc===r.id&&(+c.section||0)===sec);
 if(!cards.length)return null;
 return {id,sec,name:sec?s.sections[sec-1]:s.title,back:'#/chapters?id='+encodeURIComponent(id)+(sec?'&s='+sec:''),params:{ch:id,sec},card:cards.find(c=>c.added34)||cards[0]}
}
function choose34(s,sec){
 const id=s.id,dest=sec?s.sections[sec-1]:'全章',where=sec?'本节':'本章';
 const pick=new Map(),data=chapterData(id),old=new Set(data.cards.filter(c=>(+c.section||0)===sec&&visible34(c,outlineData19?.read?new Set(outlineData19.read):null)).map(c=>c.doc));
 const search=h('input',{type:'search','aria-label':'搜索书库',placeholder:'搜索题名、作者、年份、刊名…',autocomplete:'off'});
 const list=h('div',{class:'cb-list'}),total=h('span',{role:'status'}),saveBtn=btn('添加到'+where,()=>commit(false),{class:'wb-btn'}),openBtn=btn('添加并阅读',()=>commit(true),{class:'wb-btn'});
 const popup=h('dialog',{class:'cb-picker','aria-label':'添加文献'},h('header',{},h('div',{},h('h2',{},'添加文献'),h('p',{},s.title+'　/　'+dest)),btn('×',()=>popup.close(),{'aria-label':'关闭',class:'cb-close'})),search,list,h('footer',{},total,btn('取消',()=>popup.close()),saveBtn,openBtn));
 let count=0;
 const update=()=>{total.textContent=count+' 条 · 已选 '+pick.size;saveBtn.disabled=!pick.size;openBtn.disabled=pick.size!==1;saveBtn.textContent='添加到'+where+(pick.size?'（'+pick.size+'）':'')};
 const pool=[],ids=new Set();
 for(const row of bookRows.filter(formal21)){
  const g=families.get(row.id);
  for(const d of [row,...(g?.list||[])]){
   if(ids.has(d.id)||d.locked||!d.versions?.length)continue;
   ids.add(d.id);const name=d===row?d.title:familyName21(g,d);
   pool.push({d,name,q:norm([name,d.title,d.subtitle,d.author,d.year,d.journal,d.publisher,d.kind,publine(d)].filter(Boolean).join(' '))})
  }
 }
 function paint(){
  const words=search.value.trim().split(/\s+/).map(x=>norm(x)).filter(Boolean);
  const contents=document.createDocumentFragment();count=0;
  for(const {d,name,q} of pool){
   if(!words.every(w=>q.includes(w)))continue;
   const known=old.has(d.id),ck=h('input',{type:'checkbox',checked:known||pick.has(d.id),disabled:known,'aria-label':name});
   ck.onchange=()=>{if(ck.checked)pick.set(d.id,d);else pick.delete(d.id);update()};
   contents.append(h('label',{class:'cb-row'},ck,h('span',{},h('b',{},name),h('small',{},publine(d)||d.kind)),h('em',{},known?'已在'+where:d.kind||'')));count++
  }
  if(!count)contents.append(h('p',{class:'cb-empty'},'书库里没有匹配的文献，试试作者或题名中的几个字。'));
  list.replaceChildren(contents);list.scrollTop=0;update()
 }
 function commit(open){
  if(!pick.size||open&&pick.size!==1)return;
  const data=chapterData(id),insert=[];
  for(const d of pick.values()){
   if(data.cards.some(c=>c.doc===d.id&&(+c.section||0)===sec&&(old.has(d.id)||c.added34)))continue;
   const at=resumeLink(d),iv=at.v?at.v-1:Math.max(0,d.versions.findIndex((v,i)=>!hiddenVersion21(d,i)&&!v.waiting)),v=d.versions[iv];
   const p=at.p||v.default||(d.id==='1918'&&iv===0?8:d.id==='a298'?[5,1,2,2,2,1,2,2,1,1,2][iv]:0)||v.start||1;
   const c=makeCard(d,iv,p);c.key='book/'+d.id+'/'+sec;c.section=sec;c.added34=true;c.title=d.title;
   insert.push(c)
  }
  if(!insert.length){popup.close();route();return}
  data.cards.unshift(...insert);
  if(!saveChapter(id,data)){total.textContent='未能保存，请重试';return}
  saveDevice('thesis:lastChapter',id);saveDevice('thesis:section:'+id,sec);saveDevice('thesis:chapterMode2','table');
  popup.close();const c=insert[0];
  if(open)location.hash=slug(c.doc,{v:c.v+1,p:c.p,ch:id,sec});
  else{const target='#/chapters?id='+encodeURIComponent(id)+(sec?'&s='+sec:'');if(location.hash===target)routeNow();else location.hash=target;message('已将 '+insert.length+' 份文献加入'+where)}
 }
 search.oninput=paint;search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(list.querySelectorAll('input:enabled').length===1)list.querySelector('input:enabled').click()}};
 popup.onclose=()=>popup.remove();document.body.append(popup);paint();popup.showModal();search.focus()
}
function add34(s,n,small=false){
 return btn('＋ 添加文献',()=>choose34(s,n),{class:small?'cb-mini':'cb-add',title:'添加到'+(n?s.sections[n-1]:s.title), 'data-section':n})
}
function readerNote34(ctx,d,pg,iv,side,tabset){
 const label=ctx.sec?'本节笔记':'本章笔记';
 let panel;
 const openPanel=(wantFocus=true)=>{
  if(panel?.isConnected){panel.remove();b.setAttribute('aria-expanded','false');return}
  const card=chapterData(ctx.id).cards.find(c=>c.key===ctx.card.key&&(+c.section||0)===ctx.sec);
  if(!card)return message('文献归属已变化，请返回章节查看。');
  const field=h('textarea',{rows:5,placeholder:'记录这份文献如何用于'+(ctx.sec?'本节':'本章')+'…','aria-label':label},card.text||'');
  const status=h('small',{'data-note-sync':'1'},'');
  field.oninput=()=>{
   const data=chapterData(ctx.id),c=data.cards.find(c=>c.key===card.key&&(+c.section||0)===ctx.sec);
   if(!c){status.textContent='归属变化，未保存';return}
   c.text=field.value;c.updated=Date.now();status.textContent=saveChapter(ctx.id,data)?cloudStatus():'未保存'
  };
  field.onkeydown=e=>{
   if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();openPanel(false);return}
   if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();field.blur()}
  };
  const stamp=btn('插入当前页',()=>{field.setRangeText('〔'+(d.versions.length>1?d.versions[iv].title+' · ':'')+'第 '+pg+' 页〕',field.selectionStart,field.selectionEnd,'end');field.oninput();field.focus()});
  panel=h('section',{class:'cb-note'},h('header',{},h('b',{},ctx.name),btn('收起',()=>openPanel(false))),field,h('footer',{},stamp,status));
  tabset.after(panel);b.setAttribute('aria-expanded','true');
  if(wantFocus)field.focus({preventScroll:true});
  if(matchMedia('(max-width:800px)').matches)panel.scrollIntoView({block:'nearest'})
 };
 const b=btn(label,()=>openPanel(true),{'aria-expanded':'false',title:ctx.name,class:'wb-ghost cb-reader'});
 b.openQuiet34=()=>{if(!panel?.isConnected)openPanel(false)};
 return b
}

function bigKey42(d){return 'thesis:v1:booknote:'+d.id}
function bigButton42(d){
 const el=btn('大笔记',e=>{e.preventDefault();e.stopPropagation();bigNote42(d)},{class:'book42',title:'打开《'+d.title+'》的大笔记','aria-haspopup':'dialog'});
 el.dataset.forbook=d.id;el.classList.toggle('has42',!!(read(bigKey42(d),{}).text||read(mapKey80(d),{}).html));
 return el
}
function mapKey80(d){return 'thesis:v1:bookmap:'+d.id}
function mapView80(html){
 const tpl=document.createElement('template');tpl.innerHTML=html;
 for(const x of tpl.content.querySelectorAll('script,style,iframe,object,embed,link,meta,base,form'))x.remove();
 for(const el of tpl.content.querySelectorAll('*'))for(const a of [...el.attributes])if(/^on/i.test(a.name)||/^(javascript|vbscript):/i.test(a.value.replace(/[\u0000-\u0020\u007f-\u009f]/g,'')))el.removeAttribute(a.name);
 const box=h('div',{class:'read42 map80'});box.append(tpl.content);return box
}
/* 我的论文：正文居中，左栏解释与批注，右栏总结；引文直通书库原文，读完一键回到原处 */
const paperKey88='thesis:v1:paper:shuogeishuiting',paperBack88='wb:paper-return';
const paperKinds88={'解释':'gold','批注':'clay','启发':'plum','总结':'sage','原文':'blue','补充':'blue'};
let paperCache88={};
function paperList88(){const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith('thesis:v1:paper:'))continue;let t='';try{t=JSON.parse(localStorage.getItem(k))?.title||''}catch{}out.push({id:k.slice(16),title:t.split('——')[0]||k.slice(16)})}return out.sort((a,b)=>(a.id==='shuogeishuiting'?-1:b.id==='shuogeishuiting'?1:a.id.localeCompare(b.id)))}
function paperNoteBody88(t){
 const box=h('div',{class:'pp-nb'});
 // 格式和书库笔记一样：**加粗**、{1|颜色}。加粗或颜色跨了段落时整段一起画，不拆开
 const text=String(t||''),n=(s,re)=>(s.match(re)||[]).length;let paras=text.split(/\n{2,}/);
 if(paras.some(s=>n(s,/\*\*/g)%2||n(s,/\{[1-4]\|/g)&&n(s,/\{[1-4]\|/g)!==n(s,/\}/g)||!n(s,/\{[1-4]\|/g)&&n(s,/\}/g)>n(s,/\{/g)))paras=[text];
 for(const s of paras)box.append(h('p',{},...rich19(s)));
 return box
}
function paperWrap88(root,quote,cls,id,page){
 if(!quote)return null;
 let blks=[...root.querySelectorAll('p,h2,h3,li,td,th,figcaption')];
 if(page){const here=b=>b.dataset.page===String(page)||!!b.querySelector(`.mp-pg[data-page="${page}"]`);blks=[...blks.filter(here),...blks.filter(b=>!here(b))]} // 同一个词前面也有时，先认笔记所在那一页
 // 先按原样找；正文里有换行或连续空格时，再把空白折成一个找一遍
 const need=quote.replace(/\s+/g,' ').trim(),exact=blk=>{const at=blk.textContent.indexOf(quote);return at<0?null:[at,at+quote.length]};
 const loose=blk=>{const tx=blk.textContent;if(!need||!/\s\s|[^\S ]/.test(tx))return null;let s='';const map=[];for(let i=0;i<tx.length;i++){const w=/\s/.test(tx[i]);if(w&&s.endsWith(' '))continue;s+=w?' ':tx[i];map.push(i)}const k=s.indexOf(need);return k<0?null:[map[k],map[k+need.length-1]+1]};
 const half=s=>s.replace(/[０-９Ａ-Ｚａ-ｚ]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)),wide=blk=>{const at=half(blk.textContent).indexOf(half(quote));return at<0?null:[at,at+quote.length]}; // 旧笔记里的全角字母数字
 for(const find of [exact,loose,wide])for(const blk of blks){
  const hit=find(blk);if(!hit)continue;const [at,end]=hit;
  const walker=document.createTreeWalker(blk,NodeFilter.SHOW_TEXT),parts=[];let pos=0,n;
  while((n=walker.nextNode())){const a=pos,b=pos+n.length;pos=b;if(b<=at||a>=end)continue;parts.push([n,Math.max(at-a,0),Math.min(end,b)-a])}
  let firstMark=null;
  for(const [node,s,e] of parts){const r=document.createRange();r.setStart(node,s);r.setEnd(node,e);const m=h('mark',{class:'pp-m '+cls,'data-note':id});r.surroundContents(m);firstMark||=m}
  return firstMark
 }
 return null
}
/* 换论文：下划线滑过去，正文顺着方向换 */
function slide88(nav,from,to,t=0){
 const as=nav.querySelectorAll('a'),a=as[from],b=as[to],ink=h('i',{class:'pp-ink','aria-hidden':'true',style:'width:'+b.offsetWidth+'px;top:'+(b.offsetTop+b.offsetHeight-2)+'px'});
 nav.append(ink);nav.classList.add('sliding');
 const run=ink.animate([{transform:`translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth/b.offsetWidth})`},{transform:`translateX(${b.offsetLeft}px)`}],{duration:480,easing:ease141,fill:'both'});run.currentTime=t;
 const end=()=>{ink.remove();nav.classList.remove('sliding')};run.onfinish=end;
 return{at:()=>+run.currentTime||0,stop(){run.cancel();end()}}
}
function hop88(e){
 if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||calm141())return;
 jump88?.undo();jump88=null;
 const a=e.currentTarget,nav=a.parentNode,as=[...nav.querySelectorAll('a')],from=as.findIndex(x=>x.classList.contains('on')),to=as.indexOf(a),grid=nav.parentNode.querySelector('.pp-grid');
 if(from<0||from===to||!grid)return;e.preventDefault();
 const dir=to>from?1:-1,ink=slide88(nav,from,to),out=grid.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-dir*40}px)`}],{duration:170,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'});
 as[from].classList.remove('on');a.classList.add('on');
 const me=jump88={dir,from,to,at:ink.at,undo(){out.cancel();ink.stop();a.classList.remove('on');as[from].classList.add('on')}};
 out.finished.then(()=>{if(jump88===me)location.hash=a.getAttribute('href')},()=>{})
}
function land88(pp){
 const j=jump88,t=j.at();jump88=null;j.undo();
 const nav=pp&&pp.querySelector('.pp-switch'),grid=pp&&pp.querySelector('.pp-grid');if(!nav||!grid)return;
 slide88(nav,j.from,j.to,t);
 grid.animate([{opacity:0,transform:`translateX(${j.dir*56}px)`},{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'})
}
/* 改正文时没点保存的草稿留在本机；图片不重复存，用编号代替 */
const paperSrc93=/src="(data:[^"]*)"/g;
function paperImg93(src){let n=0;for(let i=0;i<src.length;i++)n=(n*31+src.charCodeAt(i))|0;return (n>>>0).toString(36)+src.length.toString(36)}
function paperSlim93(html){return html.replace(paperSrc93,(m,src)=>`src="pp-img:${paperImg93(src)}"`)}
function paperFull93(slim,html){
 const pool={};for(const [,src] of html.matchAll(paperSrc93))pool[paperImg93(src)]=src;
 return slim.replace(/src="pp-img:([0-9a-z]+)"/g,(m,id)=>pool[id]?`src="${pool[id]}"`:m)
}
function paperTime93(t){const d=new Date(+t),z=n=>String(n).padStart(2,'0');return `${d.getMonth()+1}月${d.getDate()}日 ${z(d.getHours())}:${z(d.getMinutes())}`}
function viewPaper(r){
 if(r?.P?.get('check'))return desk113.check(r);
 const pid=r?.id||'shuogeishuiting',paperKey88='thesis:v1:paper:'+pid,again=(body,from)=>viewPaper({id:pid,body,from});
 const draftKey='wb:paper-draft:'+pid;
 let data=read(paperKey88,null);
 if(!data?.html)return h('section',{class:'pp pp-empty'},h('p',{class:'pp-kicker'},'我的论文'),h('h1',{},'论文还没有同步到这台设备'),h('p',{},'登录书库并稍候片刻，云端同步完成后这里会自动显示全文。'));
 const stored=data.html;let from=r?.from||''; // from：这份修改是从哪一版正文开始的
 if(r?.body)data={...data,html:r.body};
 const stamp=(data.updated||0)+':'+data.html.length+':'+JSON.stringify(data.notes||[]).length;
 if(!r?.body&&paperCache88[pid]?.stamp===stamp){const c=paperCache88[pid].node;requestAnimationFrame(()=>{paperRestore88(c);c._jumpListening?.()});return c}
 const article=mapView80(data.html);article.className='pp-paper';
 const railL=h('div',{class:'pp-rail'}),railR=h('div',{class:'pp-rail'});
 const pop=h('div',{class:'pp-pop',role:'tooltip',hidden:true});
 const grid=h('div',{class:'pp-grid'},
  h('aside',{class:'pp-side pp-left','aria-label':'解释、批注与启发'},h('div',{class:'pp-col-h'},h('span',{},'解释'),h('i'),h('span',{},'批注'),h('i'),h('span',{},'启发')),railL),
  article,
  h('aside',{class:'pp-side pp-right','aria-label':'总结'},h('div',{class:'pp-col-h'},h('span',{},'总结')),railR));
 const list=paperList88(),sw=list.length>1?h('nav',{class:'pp-switch','aria-label':'选择论文'},list.map(x=>h('a',{href:'#/paper/'+encodeURIComponent(x.id),class:x.id===pid?'on':'','data-t':x.title,onclick:hop88},x.title))):null;
 const node=h('div',{class:'pp'},h('div',{class:'pp-progress','aria-hidden':'true'},h('i')),sw,grid);
 const cards=[];
 for(const [i,n] of (data.notes||[]).entries()){
  const id=n.id||'n'+i,kind=n.kind||(n.side==='right'?'总结':'解释'),tone=n.color||paperKinds88[kind]||'gold',side=n.side||(kind==='总结'||kind==='原文'?'right':'left');
  const found=paperWrap88(article,n.quote,'pp-c-'+tone,id)||(n.at?article.querySelector(`[data-i="${CSS.escape(String(n.at))}"]`):null);
  const mark=found||article.querySelector('p,h2,h3'),lost=!found; // 那句正文改过就放在最前面，不让批注消失
  if(!mark)continue;
  const del=h('button',{type:'button',class:'pp-tb',onclick:e=>{e.stopPropagation();if(del.dataset.gone)return;if(del.dataset.sure){del.dataset.gone='1';node.classList.remove('pp-linked');wires.replaceChildren();gone141(card).then(back=>{keepOthers();if(!commit((data.notes||[]).filter((x,j)=>n.id?x.id!==n.id:j!==i))){delete del.dataset.gone;back()}})}else{del.dataset.sure='1';del.textContent='确认删除';setTimeout(()=>{delete del.dataset.sure;del.textContent='删除'},3000)}}},'删除');
  const head=mark.closest('h2,h3');
  const card=h('div',{class:'pp-note pp-c-'+tone,'data-note':id},h('div',{class:'pp-nk'},h('span',{},h('span',{class:'pp-kd'},kind+(n.title?' · '+n.title:'')),head?h('span',{class:'pp-of'},head.textContent.trim()):null),h('span',{class:'pp-tools'},h('button',{type:'button',class:'pp-tb',onclick:e=>{e.stopPropagation();editor(card,n,i)}},'修改'),del)),lost?h('div',{class:'pp-q'},n.quote?'正文里找不到这句了：'+n.quote:'正文里找不到原来的位置了'):null,paperNoteBody88(n.body),(n.src||[]).length?h('div',{class:'pp-srcs'},(n.src||[]).filter(x=>/^#\/doc\//.test(x[1]||'')).map(x=>h('a',{class:'pp-src',href:x[1]},x[0]))):null);
  cards.push({id,tone,card,mark,side,lost});(side==='right'?railR:railL).append(card)
 }
 const editors=new Map(),off=new AbortController(),keepOthers=me=>{for(const [c,e] of editors)if(c!==me)e.keep()};
 function commit(notes,quiet){
  const now=read(paperKey88,data),wrap=x=>({[paperKey88]:{notes:x||[]}});
  try{notes=WorkbenchSync24.combine(wrap(data.notes),wrap(notes),wrap(now.notes))[paperKey88].notes}catch{}
  const fresh={...now,notes,updated:Date.now()};if(!save(paperKey88,fresh))return false;
  if(quiet){data={...data,notes};return true}
  redraw();return true
 }
 function editor(card,n,i){
  if(i<0)unlight();else{clearTimeout(litTimer);pinned=true}
  const kinds=['解释','批注','启发','总结','原文'],kind=h('select',{class:'pp-in'},kinds.map(k=>h('option',{value:k},k)));kind.value=n.kind||'批注';
  const title=h('input',{class:'pp-in',placeholder:'小标题（可空）',value:n.title||''});
  let text=n.body||'';const rich=richEditor19(text,v=>{text=v},'内容'),body=rich.ed;body.setAttribute('aria-label','批注内容');
  const src=h('textarea',{class:'pp-in pp-ta',rows:3,placeholder:'原文链接，一行一条：标签 | 书库地址（打开书库那页，复制地址栏里 #/doc/ 开头的部分）'});src.value=(n.src||[]).map(x=>x[0]+' | '+x[1]).join('\n');
  const quote=h('div',{class:'pp-q'},'高亮：'+(n.quote||''));
  const build=()=>{rich.flush();
   const m={...n,kind:kind.value,body:text.replace(/^(?:[^\S\n]*\n)+|\s+$/g,''),src:src.value.split('\n').map(l=>{const k=l.lastIndexOf('|');if(k<0)return null;const href=l.slice(k+1).trim().replace(/^.*?(#\/doc\/)/,'$1');return /^#\/doc\//.test(href)?[l.slice(0,k).trim()||'原文',href]:null}).filter(Boolean)};
   if(title.value.trim())m.title=title.value.trim();else delete m.title;delete m.side;delete m.color;if(!m.src.length)delete m.src;return m};
  const put=m=>{const all=[...(data.notes||[])],k=n.id?all.findIndex(x=>x.id===n.id):i;if(m)k<0?all.push(m):all[k]=m;else if(k>=0)all.splice(k,1);return all};
  const typed=()=>JSON.stringify([kind.value,title.value,(rich.flush(),text),src.value]);
  const ok=h('button',{type:'button',class:'pp-tb pp-ok',onclick:e=>{e.stopPropagation();keepOthers(card);commit(put(build()))}},'保存');
  const no=h('button',{type:'button',class:'pp-tb',onclick:e=>{e.stopPropagation();const kept=editors.get(card)?.kept;keepOthers(card);if(i<0&&!kept){editors.delete(card);card.remove()}else if(kept)commit(put(i<0?null:n));else redraw()}},'取消');
  card.classList.add('pp-editing');card.replaceChildren(h('div',{class:'pp-ed'},quote,h('div',{class:'pp-row'},kind,title),rich.bar,body,src,h('div',{class:'pp-row pp-end'},no,ok)));
  card.addEventListener('click',e=>e.stopPropagation());card.style.zIndex=5;
  let last=typed();const me={keep:()=>{const now=typed();if(now!==last&&commit(put(build()),true)){last=now;me.kept=true}}};editors.set(card,me);body.focus()
 }
 // 没点保存就切走或关掉网页：写了的字照样存下
 const keepEditors=()=>{if(node.isConnected)keepOthers()};pendingFlushes.add(keepEditors);
 const drop=()=>{node._stopListening?.();pendingFlushes.delete(keepEditors);off.abort();ro.disconnect();addBtn.remove();pop.remove()};
 const addBtn=h('button',{type:'button',class:'pp-add',hidden:true},'＋ 解释／批注／启发');
 let pick=null;
 article.addEventListener('mouseup',()=>setTimeout(()=>{
  const sel=getSelection(),t=sel.toString().trim();addBtn.hidden=true;pick=null;
  if(node.classList.contains('pp-writing'))return;
  if(!t||t.length<2||sel.rangeCount<1)return;
  const r=sel.getRangeAt(0),blk=x=>(x.nodeType===1?x:x.parentElement)?.closest('p,h2,h3,li,td,th,figcaption');
  const b1=blk(r.startContainer);if(!b1||b1!==blk(r.endContainer)||!article.contains(b1))return;
  pick={quote:sel.toString().replace(/\s+/g,' ').trim(),rect:r.getBoundingClientRect(),blk:b1};
  if(!addBtn.isConnected)document.body.append(addBtn);
  addBtn.style.left=Math.min(innerWidth-170,pick.rect.left+pick.rect.width/2-60)+'px';addBtn.style.top=Math.max(8,pick.rect.top-46)+'px';addBtn.hidden=false
 },0));
 addBtn.addEventListener('mousedown',e=>e.preventDefault());
 addBtn.addEventListener('click',()=>{
  addBtn.hidden=true;if(!pick)return;const n={id:crypto.randomUUID(),kind:'批注',quote:pick.quote};
  const card=h('div',{class:'pp-note pp-c-clay'});
  if(node.classList.contains('pp-narrow'))pick.blk.after(card);else{railL.append(card);const z=(article.getBoundingClientRect().height/article.offsetHeight)||1;card.style.top=((pick.rect.top-railL.getBoundingClientRect().top)/z)+'px'}
  editor(card,n,-1);getSelection().removeAllRanges()
 });
 addEventListener('hashchange',()=>{addBtn.hidden=true},{passive:true,signal:off.signal});
 function place(){
  const again=lit,how=litHow;if(again.length)unlight();
  const wide=matchMedia('(min-width:1180px)').matches;node.classList.toggle('pp-narrow',!wide);
  if(wide)for(const c of cards){if(c.card.parentNode!==(c.side==='right'?railR:railL))(c.side==='right'?railR:railL).append(c.card)}
  else tuck142(cards,'p,h2,h3,figure,.pp-tw,li');
  if(!wide){node._placeListening?.();if(again.length)light(again,how);return}
  const z=(article.getBoundingClientRect().height/article.offsetHeight)||1;
  for(const rail of [railL,railR]){
   const base=rail.getBoundingClientRect().top;let floor=0;
   for(const c of cards.filter(c=>c.card.parentNode===rail).sort((a,b)=>a.mark.getBoundingClientRect().top-b.mark.getBoundingClientRect().top)){
    const want=(c.mark.getBoundingClientRect().top-base)/z-4,top=Math.max(want,floor);c.card.style.top=top+'px';floor=top+c.card.offsetHeight+18
   }
   rail.style.minHeight=floor+'px'
  }
  node._placeListening?.();if(again.length)light(again,how)
 }
 const ro=new ResizeObserver(()=>requestAnimationFrame(place));ro.observe(article);
 /* 高亮与批注对应：指到高亮，那条批注移到同一行并连上线，其余退淡；指到批注则连回正文。点一下固定，再点空白处或按 Esc 放开 */
 const svg94=(tag,at)=>{const x=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in at)x.setAttribute(k,at[k]);return x};
 const wires=svg94('svg',{class:'pp-wires','aria-hidden':'true'});grid.append(wires);
 let lit=[],litHow='',pinned=false,litTimer=0;
 const marksOf=c=>{const m=[...article.querySelectorAll(`mark[data-note="${CSS.escape(c.id)}"]`)];return m.length?m:[c.mark]};
 function unlight(){
  clearTimeout(litTimer);lit=[];litHow='';pinned=false;node.classList.remove('pp-linked');wires.replaceChildren();
  node.querySelectorAll('.pp-hot').forEach(x=>x.classList.remove('pp-hot'));
  for(const c of cards)c.card.style.removeProperty('--lift')
 }
 /* how：''只连线；'lift'把批注移到高亮那一行，并留在屏幕内；'level'只对齐那一行（正文随后会滚过来） */
 function light(ids,how){
  unlight();if(!article.offsetWidth)return;
  const on=ids.map(id=>cards.find(c=>c.id===id)).filter(Boolean);if(!on.length)return;
  lit=on.map(c=>c.id);litHow=how;node.classList.add('pp-linked');
  for(const c of on)for(const x of [c.card,...marksOf(c)])x.classList.add('pp-hot');
  if(node.classList.contains('pp-narrow'))return;
  const z=(article.getBoundingClientRect().height/article.offsetHeight)||1,box=grid.getBoundingClientRect(),sheet=article.getBoundingClientRect();
  const X=v=>(v-box.left)/z,Y=v=>(v-box.top)/z,after={left:-1e9,right:-1e9};
  for(const c of on){
   const right=c.side==='right',rail=right?railR:railL,home=Y(rail.getBoundingClientRect().top)+parseFloat(c.card.style.top||0),tall=c.card.offsetHeight;
   const rects=c.lost?[]:marksOf(c).flatMap(m=>[...m.getClientRects()]);if(!rects.length)continue;
   const at=rects.reduce((p,r)=>(right?r.right>p.right+2:r.left<p.left-2)?r:p);
   const y1=Y(at.bottom)-1;let top=home;
   if(how){
    top=y1-13;
    if(how==='lift')top=Math.max(Math.min(top,Y(innerHeight)-tall-30),Y(0)+84);
    top=Math.max(top,after[c.side]);after[c.side]=top+tall+34;
    if(Math.abs(top-home)>1)c.card.style.setProperty('--lift',(top-home)+'px')
   }
   const cr=c.card.getBoundingClientRect(),x1=X(right?at.right:at.left),xs=X(right?sheet.right:sheet.left),x2=X(right?cr.left:cr.right),y2=top+13,d=(x2-xs)*.5;
   wires.append(svg94('path',{class:'pp-c-'+c.tone,pathLength:1,d:`M${x1} ${y1}H${xs}C${xs+d} ${y1} ${x2-d} ${y2} ${x2} ${y2}`}))
  }
 }
 const noteIds=t=>{const ids=[];for(let m=t.closest('[data-note]');m;m=m.parentElement?.closest('[data-note]'))if(!ids.includes(m.dataset.note))ids.push(m.dataset.note);return ids};
 const linkable=()=>!node.classList.contains('pp-writing')&&!node.querySelector('.pp-editing');
 node.addEventListener('pointerover',e=>{
  const t=e.target.closest('[data-note]');
  if(t&&e.pointerType!=='touch'&&linkable()){
   const ids=noteIds(t);clearTimeout(litTimer);
   if(!ids.every(id=>lit.includes(id)))litTimer=setTimeout(()=>{if(linkable())light(ids,t.classList.contains('pp-note')?'':'lift')},lit.length?130:50)
  }
  if(node.classList.contains('pp-writing'))return;
  const c=e.target.closest('.pp-cite,.pp-fn');if(c)showPop(c)
 });
 node.addEventListener('pointerout',e=>{
  const t=e.target.closest('[data-note]');
  if(t&&!t.contains(e.relatedTarget)&&linkable()){clearTimeout(litTimer);if(!pinned&&lit.length)litTimer=setTimeout(unlight,320)}
  const c=e.target.closest('.pp-cite,.pp-fn');if(c&&!c.contains(e.relatedTarget))pop.hidden=true
 });
 /* 点高亮或批注：固定住；高亮不在屏幕里就把正文滚过来 */
 function pin(el){
  if(!linkable()||!getSelection().isCollapsed)return;
  const t=el.closest('[data-note]');if(!t){if(lit.length)unlight();return}
  const ids=noteIds(t);
  if(t.classList.contains('pp-note')){
   const c=cards.find(c=>c.id===ids[0]),r=c?.mark.getBoundingClientRect(),away=r&&(r.bottom<60||r.top>innerHeight-40);
   if(away){light(ids,'level');c.mark.scrollIntoView({block:'center',behavior:'smooth'})}else if(!lit.includes(ids[0]))light(ids,'')
  }else if(!ids.every(id=>lit.includes(id)))light(ids,'lift');
  pinned=true
 }
 addEventListener('keydown',e=>{if(e.key==='Escape'&&lit.length&&node.isConnected&&linkable())unlight()},{signal:off.signal});
 addEventListener('hashchange',()=>{if(lit.length&&linkable())unlight()},{passive:true,signal:off.signal});
 function showPop(a){
  pop.replaceChildren();
  if(a.classList.contains('pp-fn')){const li=article.querySelector('#pp-fn-'+a.dataset.fn);if(!li)return;pop.append(h('div',{class:'pp-pk'},'注'+a.textContent));const b=h('div',{class:'pp-pb'});b.innerHTML=li.innerHTML;pop.append(b)}
  else{const li=article.querySelector('#pp-ref-'+a.dataset.r);if(!li)return;const b=h('div',{class:'pp-pb'});b.innerHTML=li.innerHTML;b.querySelector('.pp-open')?.remove();pop.append(h('div',{class:'pp-pk'},'['+a.dataset.r+']'+(a.dataset.pg?'　第 '+a.dataset.pg+' 页':'')),b,h('div',{class:'pp-pg'},a.classList.contains('pp-off')?'书库暂未收录':'点击打开书库原文'))}
  if(!pop.isConnected)document.body.append(pop);pop.hidden=false;const r=a.getBoundingClientRect(),w=Math.min(420,innerWidth-24);pop.style.width=w+'px';
  const left=Math.min(Math.max(12,r.left+r.width/2-w/2),innerWidth-w-12);pop.style.left=left+'px';
  const below=r.bottom+10+pop.offsetHeight<innerHeight;pop.style.top=(below?r.bottom+10:r.top-10-pop.offsetHeight)+'px'
 }
 node.addEventListener('click',e=>{
  if(node.classList.contains('pp-writing')&&article.contains(e.target)){if(e.target.closest('a[href]'))e.preventDefault();return}
  const fn=e.target.closest('.pp-fn');if(fn){e.preventDefault();showPop(fn);return}
  const a=e.target.closest('a[href]');if(!a){pin(e.target);return}const href=a.getAttribute('href');
  if(href.startsWith('#/doc/')){e.preventDefault();pop.hidden=true;const all=[...node.querySelectorAll('a[href^="#/doc/"]')];
   sessionStorage.setItem(paperBack88,JSON.stringify({id:pid,k:all.indexOf(a),y:a.getBoundingClientRect().top}));location.hash=href;return}
  if(href.startsWith('#pp-')){e.preventDefault();const t=article.querySelector(href);if(t){t.scrollIntoView({block:'center',behavior:'smooth'});paperFlash88(t)}}
 });
 /* 修改正文：整篇可直接改字，保存时去掉高亮外壳和栏内卡片，只存正文 */
 const wBtn=h('button',{type:'button',class:'pp-tb pp-wbtn'},'修改正文'),wNo=h('button',{type:'button',class:'pp-tb',hidden:true},'取消'),wMsg=h('span',{class:'pp-wmsg',hidden:true},'正在修改正文：直接点字修改，改完点保存');
 // 正文和文末的注：选中文字后加粗、换颜色
 const fmt=(c,v)=>{article.focus({preventScroll:true});document.execCommand('styleWithCSS',false,false);document.execCommand(c,false,v);
  for(const f of [...article.querySelectorAll('font[color]')]){const k=ncIdx19(f.getAttribute('color'));if(k>=0)f.dataset.nc=k+1;else if(f.getAttribute('color')==='#010203')f.replaceWith(...f.childNodes)}};
 const fb=(label,fn,at)=>h('button',{type:'button',...at,onmousedown:e=>e.preventDefault(),onclick:fn},label);
 const wFmt=h('div',{class:'rich-bar pp-fmt'},fb('B',()=>fmt('bold'),{class:'rb-bold',title:'加粗（Ctrl+B）','aria-label':'加粗'}),fb('A',()=>fmt('foreColor','#010203'),{class:'rb-col rb-black',title:'改回原字色','aria-label':'原色'}),...NC19.map((c,i)=>fb('A',()=>fmt('foreColor',c),{class:'rb-col rb-col-'+(i+1),style:'color:'+c,title:NCN19[i]+'字','aria-label':NCN19[i]+'字'})));
 const wOut=h('button',{type:'button',class:'pp-tb pp-idle',onclick:()=>desk113.exportPaper(pid,wOut)},'导出 Word'),wCheck=h('a',{class:'pp-tb pp-idle',href:'#/paper/'+encodeURIComponent(pid)+'?check=1'},'核对引文'),wAudit=h('a',{class:'pp-tb pp-idle',href:'#/chapters?tool=audit'},'译名巡检');
 const wFind=window.WorkbenchInpage?.button({id:'paper:'+pid,at:'#/paper',root:node,keep:true,text:()=>article},'pp-tb pp-idle');
 node.append(h('div',{class:'pp-editbar'},wMsg,wFmt,...(wFind?[wFind]:[]),wCheck,wAudit,wOut,wNo,wBtn));
 const writing=()=>node.classList.contains('pp-writing');
 const redraw=(body,from)=>{drop();clearTimeout(draftTimer);delete paperCache88[pid];const y=scrollY,was=spots141(node.querySelectorAll('.pp-rail .pp-note')),nn=again(body,from);node.replaceWith(nn);requestAnimationFrame(()=>{scrollTo(0,y);settle141(nn.querySelectorAll('.pp-rail .pp-note'),was);requestAnimationFrame(()=>scrollTo(0,y))})};
 const clean=()=>{
  const c=article.cloneNode(true);c.querySelectorAll('.pp-note,.pl-extra').forEach(x=>x.remove());
  c.querySelectorAll('mark.pp-m').forEach(m=>m.replaceWith(...m.childNodes));
  c.querySelectorAll('.pp-flash,.pp-hot').forEach(x=>x.classList.remove('pp-flash','pp-hot'));
  c.querySelectorAll('[contenteditable],[spellcheck]').forEach(x=>{x.removeAttribute('contenteditable');x.removeAttribute('spellcheck')});
  c.normalize();return c
 };
 let draftTimer=0,dirty=false,draft=null;
 if(!r?.body)try{draft=JSON.parse(localStorage.getItem(draftKey)||'null')}catch{}
 const resume=()=>redraw(paperFull93(draft.html,data.html),draft.from);
 const keepDraft=()=>{clearTimeout(draftTimer);if(!writing()||!dirty)return;try{localStorage.setItem(draftKey,JSON.stringify({at:Date.now(),from,html:paperSlim93(clean().innerHTML)}));wMsg.textContent='正在修改正文：草稿已留在本机，改完点保存'}catch{}};
 const startWriting=()=>{from||=paperImg93(stored);unlight();node._stopListening?.();node.classList.add('pp-writing');article.contentEditable='true';article.spellcheck=false;wBtn.textContent='保存正文';wNo.hidden=false;wMsg.hidden=false;addBtn.hidden=true;pop.hidden=true;article.focus({preventScroll:true})};
 article.addEventListener('input',()=>{if(!writing())return;dirty=true;clearTimeout(draftTimer);draftTimer=setTimeout(keepDraft,700)});
 article.addEventListener('blur',keepDraft);
 wBtn.addEventListener('click',()=>{
  if(!writing()){draft?.html?resume():startWriting();return}
  const c=clean();paperRelink88(c);
  const cur=read(paperKey88,data);let html=c.innerHTML;
  // 动笔以后，别的窗口或设备也改过正文：能合就合，合不了先问，不悄悄盖掉
  if(paperImg93(cur.html)!==from){
   const both=paperImg93(stored)===from?WorkbenchSync24.weave(mapView80(stored).innerHTML,html,mapView80(cur.html).innerHTML):null;
   if(both!==null)html=both;else if(!confirm('这篇论文在别处也改过，两边合不到一起。\n\n确定：用你现在这份盖过去。\n取消：先不保存，你的修改留在这里。'))return
  }
  if(!save(paperKey88,{...cur,html,updated:Date.now()}))return;
  localStorage.removeItem(draftKey);redraw()
 });
 wNo.addEventListener('click',()=>{
  if(dirty&&!wNo.dataset.sure){wNo.dataset.sure='1';wNo.textContent='确认不要这次修改';setTimeout(()=>{delete wNo.dataset.sure;wNo.textContent='取消'},3000);return}
  localStorage.removeItem(draftKey);redraw()
 });
 if(r?.body){dirty=true;startWriting()}
 else if(draft?.html){
  const tip=h('span',{class:'pp-wmsg pp-draft'},paperTime93(draft.at)+' 有一份没保存的修改',
    h('button',{type:'button',onclick:resume},'接着改'),
    h('button',{type:'button',onclick:e=>{const x=e.currentTarget;if(!x.dataset.sure){x.dataset.sure='1';x.textContent='确认丢掉';return}localStorage.removeItem(draftKey);draft=null;tip.remove()}},'丢掉'));
  node.querySelector('.pp-editbar').prepend(tip)
 }
 article.addEventListener('paste',e=>{if(!writing())return;e.preventDefault();document.execCommand('insertText',false,(e.clipboardData?.getData('text/plain')||'').replace(/\s*\n\s*/g,' '))});
 article.addEventListener('keydown',e=>{if(writing()&&e.key==='s'&&(e.ctrlKey||e.metaKey)){e.preventDefault();wBtn.click()}});
 const bar=node.querySelector('.pp-progress i');
 const onScroll=()=>{if(!node.isConnected)return;const r=article.getBoundingClientRect(),t=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));bar.style.transform=`scaleX(${t})`;pop.hidden=addBtn.hidden=true};
 addEventListener('scroll',onScroll,{passive:true,signal:off.signal});
 node._place=place;
 if(pid==='shuogeishuiting'&&online18&&outlineKey19&&!r?.body){
  const key=outlineKey19;
  const listen=()=>import('./listen/player.js?v=9').then(m=>m.mount({
   node,article,h,place,open:(bytes,label)=>open18(key,bytes,label),
   decodeStage:async b=>JSON.parse(decode18(await unpack(await open18(key,b,'stage-index76'))))
  })).catch(()=>{
   const retry=h('button',{class:'pp-tb pl-extra',onclick:()=>{retry.remove();listen()}},'重新载入演出片段');
   node.querySelector('.pp-editbar').prepend(retry)
  });
  listen()
 }
 paperCache88[pid]?.node._drop?.();node._drop=drop;paperCache88[pid]={stamp,node};node.dataset.pid=pid;
 requestAnimationFrame(()=>{place();paperRestore88(node)});
 return node
}
function paperRelink88(root){
 /* 改正文后，打成纯文字的 [n]页码 与 ①② 重新接成可点的引文和注 */
 const off={},base={};
 for(const a of root.querySelectorAll('a.pp-cite[href^="#/doc/"]')){const m=/[?&]p=(\d+)/.exec(a.getAttribute('href')),n=a.dataset.r,pg=parseInt(a.dataset.pg||'');if(!m)continue;base[n]??=a.getAttribute('href');if(pg)off[n]??=+m[1]-pg}
 const CIRC='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳',re=/\[(\d+)\]([0-9][0-9,\-–]*)?|[①-⑳]/g;
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),todo=[];let t;
 while((t=walk.nextNode())){if(t.parentElement.closest('a,.pp-back,.pp-note'))continue;re.lastIndex=0;if(re.test(t.data))todo.push(t)}
 for(const t of todo){
  const frag=document.createDocumentFragment();let last=0;re.lastIndex=0;let m;
  while((m=re.exec(t.data))){
   frag.append(t.data.slice(last,m.index));last=re.lastIndex;
   if(!m[1]){const k=CIRC.indexOf(m[0])+1;const a=document.createElement('a');a.className='pp-fn';a.href='#pp-fn-'+k;a.dataset.fn=k;a.textContent=m[0];frag.append(a);continue}
   const n=m[1],pg=m[2]||'',a=document.createElement('a');a.className='pp-cite';a.dataset.r=n;if(pg)a.dataset.pg=pg;a.textContent='['+n+']'+pg;
   let href=null;const first=parseInt(pg);if(pg&&off[n]!=null)href=base[n].replace(/([?&]p=)\d+/,'$1'+Math.max(1,first+off[n]));else if(base[n]&&!pg)href=base[n];
   if(href)a.setAttribute('href',href);else{a.classList.add('pp-off');a.setAttribute('href','#pp-ref-'+n)}
   const sp=document.createElement('span');sp.className='pp-cites';sp.append(a);frag.append(sp)
  }
  frag.append(t.data.slice(last));t.replaceWith(frag)
 }
}
function paperFlash88(el){el.classList.remove('pp-flash');void el.offsetWidth;el.classList.add('pp-flash')}
function paperRestore88(node){
 node._place?.();if(desk113.arrive(node))return;
 let s=null;try{s=JSON.parse(sessionStorage.getItem(paperBack88)||'null')}catch{}
 if(!s||(s.id||'shuogeishuiting')!==node.dataset.pid)return;sessionStorage.removeItem(paperBack88);
 const a=[...node.querySelectorAll('a[href^="#/doc/"]')][s.k];if(!a)return;
 requestAnimationFrame(()=>{scrollBy({top:a.getBoundingClientRect().top-s.y,behavior:'instant'});paperFlash88(a)})
}
function paperReturnButton88(r){
 document.querySelector('.pp-return')?.remove();document.querySelector('.pp-pop')?.setAttribute('hidden','');
 const back=sessionStorage.getItem(paperBack88);if(!back)return;let bid='';try{bid=JSON.parse(back).id||''}catch{}
 if(r.name!=='doc'){if(r.name!=='paper')sessionStorage.removeItem(paperBack88);return}
 document.body.append(h('a',{class:'pp-return',href:'#/paper'+(bid&&bid!=='shuogeishuiting'?'/'+encodeURIComponent(bid):''),title:'回到论文刚才读到的地方'},h('span',{'aria-hidden':'true'},'←'),'回到论文'))
}
window.addEventListener('wb:synced',e=>{if(e.detail?.changed?.some(k=>String(k).startsWith('thesis:v1:paper:'))&&parse().name==='paper'&&!document.querySelector('.pp-writing,.pp-editing')){for(const c of Object.values(paperCache88))c.node._drop?.();paperCache88={};routeNow()}});
function bigNote42(d){
 const key=bigKey42(d),initial=read(key,{});let text=initial.text||'',editing=false,failed=false;
 const mapHtml=read(mapKey80(d),{}).html||'';let mapOn=!!mapHtml;
 const status=h('small',{'data-note-sync':'1'},text?cloudStatus():''),body=h('div',{class:'memo big-body42'}),toggle=btn('编辑',()=>editing?finish():edit()),mapBtn=mapHtml?btn('',()=>{mapOn=!mapOn;view()},{class:'map80-btn'}):null,top=h('div',{class:'top42'},h('b',{},'大笔记'),status,...(mapBtn?[mapBtn]:[]),toggle,btn('×',close,{'aria-label':'关闭大笔记'}));
 const drawer=h('dialog',{class:'drawer42','aria-label':'大笔记'},top,h('div',{class:'flow42'},h('h2',{},d.title),body));
 let editor;
 function save42(v){
  const clean=plain19(v).trim()?v:'';
  text=clean;
  const ok=save(key,{text,updated:Date.now()});failed=!ok;status.textContent=ok?cloudStatus():'未保存，请保留此窗口';
  for(const b of document.querySelectorAll('.book42'))if(b.dataset.forbook===d.id)b.classList.toggle('has42',!!clean)
 }
 function syncLatest42(){
  if(editing&&editor?.ed){const cur=ser19(editor.ed);if(cur!==text||failed)save42(cur)}
  else if(failed)save42(text);
 }
 function view(){
  editing=false;toggle.textContent='编辑';
  drawer.classList.toggle('map80on',mapOn);toggle.hidden=mapOn;
  if(mapBtn)mapBtn.textContent=mapOn?'文字笔记':'研究图';
  if(mapOn){body.replaceChildren(mapView80(mapHtml));return}
  const b=h('div',{class:'read42'+(!text?' blank42':''),role:'button',tabindex:0,'aria-label':'编辑大笔记',onclick:()=>{if(getSelection()?.isCollapsed!==false)edit()},onkeydown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();edit()}}},...(text?blocks42(text):['点击写大笔记']));
  drawer.classList.toggle('wide42',/^(?:\{=[lcr]\})?\s*\|/m.test(text));
  body.replaceChildren(b)
 }
 function edit(){
  if(editing||mapOn)return;
  editing=true;toggle.textContent='完成';
  editor=richEditor19(text,save42,'');editor.ed.removeAttribute('data-ph');editor.ed.setAttribute('aria-label','编辑大笔记');
  body.replaceChildren(editor.bar,editor.ed);editor.ed.focus();
  const range=document.createRange();range.selectNodeContents(editor.ed);range.collapse(false);getSelection().removeAllRanges();getSelection().addRange(range)
 }
 function finish(){syncLatest42();if(!failed)view()}
 function close(){syncLatest42();if(!failed)drawer.close()}
 drawer.oncancel=e=>{e.preventDefault();if(editing)finish();else close()};
 drawer.onclose=()=>{pendingFlushes.delete(syncLatest42);drawer.remove()};
 drawer.onkeydown=e=>{if(!e.isComposing&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'&&editing){e.preventDefault();finish()}};
 pendingFlushes.add(syncLatest42);
 document.body.append(drawer);view();drawer.showModal();
}
let chListCache57={sig:'',pack:null,val:null};
function chapterList(){
 const rawC=localStorage.getItem(outlineKey)||'',rawP=localStorage.getItem('thesis:v1:project')||'',pRef=pack?.index?.progress;
 const sig=rawC+'\0'+rawP+'\0'+(Array.isArray(pRef?.chapters)?pRef.chapters.length:0);
 if(chListCache57.val&&chListCache57.sig===sig&&chListCache57.pack===pack)return chListCache57.val;
 const custom=read(outlineKey,null);
 const parts=read('thesis:v1:project',null)?.parts;
 let res;
 if(Array.isArray(custom)&&custom.length)res=custom.map(c=>({...parts?.find(p=>p.id===c.id),...c}));
 else if(parts?.length)res=parts;
 else{
  const rows=pRef?.chapters||[];
  res=(rows.length?rows:['绪论','第一章','第二章','第三章','第四章','结语']).map((s,i)=>{
   const [t,stage,description]=s.split('｜');
   return {id:'part'+i,title:t.replace(/^([一二三四五六七八九十]+)\s+/,'第$1章　'),description,stage}
  })
 }
 chListCache57={sig,pack,val:res};
 return res
}
const chapterSeen=new WeakMap();
function chapterData(id){const k='thesis:v1:chapter:'+id,x=read(k,{text:'',cards:[]});chapterSeen.set(x,localStorage.getItem(k));return x}
// 页面开着的时候，别的设备或窗口可能已经往这一章加了材料。存之前先和现在的合起来，不拿页面上的旧内容盖掉
function saveChapter(id,x){
 const k='thesis:v1:chapter:'+id,seen=chapterSeen.get(x),now=localStorage.getItem(k);let next=x;
 x.updated=Date.now();
 if(seen!==undefined&&now&&now!==seen)try{next=WorkbenchSync24.combine(seen?{[k]:JSON.parse(seen)}:{},{[k]:x},{[k]:JSON.parse(now)})[k]}catch{}
 const ok=save(k,next);if(ok)chapterSeen.set(x,JSON.stringify(x));return ok
}
function selectChapter(chapters,cur){
 return h('select',{'aria-label':'选择章节'},chapters.map(s=>h('option',{value:s.id,selected:s.id===cur},s.title)))
}
function makeCard(d,v,p,n,j){
 const key=[d.id,v,p,n?String(n.created||('note'+j)):'page'].join('/');
 return {key,doc:d.id,v,p,n:j||0,created:n?.created,quote:n?.quote||'',excerpt:n?.body||'',text:'',updated:Date.now()}
}
function addCard(id,card){
 const data=chapterData(id);let found=data.cards.find(x=>x.key===card.key);
 if(!found){data.cards.unshift(card);if(!saveChapter(id,data))return false}
 else if(card.text){found.text=[found.text,card.text].filter(Boolean).join('\n');if(!saveChapter(id,data))return false}
 saveDevice('thesis:lastChapter',id);
 return true
}
function assignChapter(d,v,p,n=null,j=0){
 const chapters=chapterList();
 const firstCh55=noteScopes55(n||{},true).find(s=>s.kind==='chapter');
 const defCh=firstCh55&&chapters.some(s=>s.id===firstCh55.id)?firstCh55.id:read('thesis:lastChapter','part0');
 const choice=selectChapter(chapters,defCh);
 const part=h('select',{'aria-label':'选择小节'});
 const setPart=()=>{const list=chapters.find(s=>s.id===choice.value)?.sections||[];part.hidden=!list.length;
  part.replaceChildren(h('option',{value:0},'全章'),...list.map((s,i)=>h('option',{value:i+1},s)));
  const matchedSc=noteScopes55(n||{},true).find(s=>s.kind==='chapter'&&s.id===choice.value);
  const wanted=matchedSc?String(matchedSc.sec||0):String(read('thesis:section:'+choice.value,0));
  part.value=wanted;if(!part.value)part.value='0'};
 choice.onchange=setPart;setPart();
 const text=h('textarea',{placeholder:'这段材料能说明什么？','aria-label':'章节笔记',rows:5});
 const modal=h('dialog',{class:'cite ch-modal'},h('h2',{},'归入章节'),h('p',{},d.title+'　·　第 '+p+' 页'),n?.quote?h('blockquote',{},cleanQuote57(n.quote)):null,choice,part,text);
 const saveThis=()=>{const card=makeCard(d,v,p,n,j);card.linked34=true;card.text=text.value;card.section=+part.value;
 if(card.section)card.key+='/'+card.section;
 saveDevice('thesis:section:'+choice.value,card.section);
 if(addCard(choice.value,card)){modal.close();message('已保存到「'+choice.selectedOptions[0].textContent+'」')}};
 modal.append(h('div',{},btn('取消',()=>modal.close()),btn('保存到本章',saveThis,{class:'wb-btn'})));
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
 text.onkeydown=e=>{if(!e.isComposing&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();saveThis()}};
 document.body.append(modal);modal.onclose=()=>modal.remove();modal.showModal();text.focus()
}
function viewChapters(r){
 const chapters=chapterList();
 const s=chapters.find(x=>x.id===(r.P.get('id')||read('thesis:lastChapter','')))||chapters[0];
 const id=s.id,data=chapterData(id);
 saveDevice('thesis:lastChapter',id);
 const url=k=>'#/chapters?id='+encodeURIComponent(k);
 const sec=Math.max(0,Math.min(+r.P.get('s')||0,s.sections?.length||0));
 const home=url(id)+(sec?'&s='+sec:'');
 lastShelf=home;saveDevice('thesis:section:'+id,sec);
 const listCards=sec?data.cards.filter(c=>+c.section===sec):data.cards;
 const tabs=h('nav',{class:'chapter-tabs','aria-label':'分节笔记'},['全章',...(s.sections||[])].map((name,i)=>h('a',{href:url(id)+(i?'&s='+i:''),'aria-current':i===sec?'page':null},name)));
 const tree=h('aside',{class:'lib-tree ch-tree'},h('h2',{},'论文章节'));
 for(const c of chapters)tree.append(h('a',{class:'branch t0',href:url(c.id),'aria-current':c===s?'true':null},h('span',{},c.title),h('small',{},(()=>{const cs=chapterData(c.id).cards,rs=outlineData19?.read;return new Set((rs?cs.filter(x=>visible34(x,new Set(rs))):cs).map(x=>x.doc)).size})())));
 function nameDialog(fresh){
  const input=h('input',{'aria-label':'章节名称',placeholder:'输入章节名称',maxlength:100,value:fresh?'':s.title});
  const dlg=h('dialog',{class:'cite ch-modal'},h('h2',{},fresh?'新增章节':'修改章节名'),input);
  const go=()=>{const t=input.value.trim();if(!t)return;const c=fresh?{id:crypto.randomUUID(),title:t}:null,list=chapterList();const next=fresh?[...list,c]:list.map(x=>x.id===s.id?{...x,title:t}:x);
   if(!save(outlineKey,next))return;dlg.close();if(fresh)location.hash=url(c.id);else route()};
  dlg.append(h('div',{},btn('取消',()=>dlg.close()),btn('保存',go,{class:'wb-btn'})));
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)go()};dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();input.select()
 }
 const tool107=r.P.get('tool');
 tree.append(btn('＋ 新增章节',()=>nameDialog(true)),h('a',{class:'ch-tools','aria-current':tool107==='time'?'page':null,href:'#/chapters?tool=time'},'创作与版本年表'),h('a',{class:'ch-tools','aria-current':tool107==='names'?'page':null,href:'#/chapters?tool=names'},'译名表'),h('a',{class:'ch-tools','aria-current':tool107==='graph'?'page':null,href:'#/chapters?tool=graph'},'关系图'),h('a',{class:'ch-tools','aria-current':tool107==='audit'?'page':null,href:'#/chapters?tool=audit'},'全稿巡检'),link('资料管理','#/data','ch-tools'),btn('导出笔记',backup));
 const page107=desk107.tool(tool107)||atlas115.tool(tool107,outlineData19);
 if(page107){
  lastShelf=location.hash;tree.querySelector('.branch[aria-current]')?.removeAttribute('aria-current');
  if(tool107==='graph'&&!outlineData19&&outlineKey19){const at=location.hash;loadOutline19().then(d=>{if(d&&location.hash===at)routeNow()})}
  return h('div',{class:'library chapters-view'},tree,page107)
 }
 const refs=h('div',{class:'ch-books'}),status=h('small',{},'自动保存到此浏览器');
 const write=()=>{status.dataset.noteSync='1';status.textContent=saveChapter(id,data)?cloudStatus():'保存失败'};
 data.sections||={};
 const notes=h('textarea',{'aria-label':sec?'本节笔记':'本章笔记',placeholder:sec?'写下这一节的材料和问题…':'写下本章的论点、材料和待解决的问题…',oninput:e=>{if(sec)data.sections[sec]=e.target.value;else data.text=e.target.value;write()}},sec?data.sections[sec]||'':data.text);
 const aside=h('section',{class:'ch-write'},h('div',{class:'ch-toolbar'},h('h2',{},sec?'本节笔记':'本章笔记'),status),notes);
 const head=h('div',{class:'ch-heading'},h('h1',{},s.title),btn('改名',()=>nameDialog(false)),s.stage?h('small',{},s.stage):null,s.emphasis?h('small',{},'全篇重点'):null);
 const search=h('input',{type:'search',placeholder:'搜题名或作者，加入本章…','aria-label':'查找本章文献'});
 const found=h('div',{class:'ch-found',hidden:true});
 function pick(){
  const qs=terms(search.value).map(t=>norm(t)).filter(Boolean);found.hidden=false;found.replaceChildren();
  const list=(qs.length?docs:bookRows.filter(formal21)).filter(d=>formal21(d)||qs.length).filter(d=>{if(!qs.length)return true;const hay=norm(d.title+' '+publine(d));return qs.every(t=>hay.includes(t))}).sort((a,b)=>Number(a.level==='工作区')-Number(b.level==='工作区')).slice(0,32);
  for(const d of list)found.append(h('button',{type:'button',onclick:()=>{const p=resumeLink(d),v=(p.v||1)-1;const card=makeCard(d,v,p.p||d.versions?.[v]?.default||d.versions?.[v]?.start||1);card.added34=true;card.section=sec;card.key='book/'+d.id+'/'+sec;if(addCard(id,card))route()}},h('b',{},d.title),h('small',{},publine(d))));
  if(!list.length)found.append(h('p',{},'没有找到相关题名。'));
 }
 search.onfocus=search.oninput=pick;
 search.onkeydown=e=>{if(e.key==='Escape')found.hidden=true;if(e.key==='Enter'&&!e.isComposing)found.querySelector('button')?.click()};
 const finder=h('div',{class:'ch-find'},search,found);
 finder.onfocusout=e=>{if(!finder.contains(e.relatedTarget))found.hidden=true};
 const counter=h('small',{},new Set(listCards.map(a=>a.doc)).size+' 份文献');
 const list=h('section',{class:'ch-ref'},h('div',{class:'ch-toolbar'},h('h2',{},sec?'本节文献':'本章文献'),counter),finder,refs);
 if(!listCards.length)refs.append(h('p',{class:'empty'},'从书库选入文献，或在原页点「归入章节」。'));
 for(const card of listCards){
  const d=byId(card.doc),ver=d?.versions[card.v],mine=read(code(card.doc,card.v),[]),at=card.created?mine.findIndex(n=>!n.hidden&&n.created===card.created):-1;
  let to=slug(card.doc,{v:card.v+1,p:card.p,...(card.n&&!card.created?{n:card.n}:{}),...(at>=0?{created:card.created}:{})});
  const remove=btn('移出',()=>{if(remove.textContent==='移出'){remove.textContent='确认移出';return}data.cards=data.cards.filter(k=>k!==card);if(saveChapter(id,data))route()},{title:'仅移出本章及本条章节笔记，保留原文与原批注'});
  const item=h('article',{class:'ch-entry'},h('div',{class:'ch-toolbar'},d&&ver?link(d.title,to,'ch-title'):h('strong',{class:'ch-title'},card.title||d?.title||'文献'),remove),
   h('small',{},[d?.author,d?.year,ver?.title,'第 '+card.p+' 页'].filter(Boolean).join('　·　')),
   card.label?h('p',{class:'ch-label'},card.label):null,
   card.quote?h('blockquote',{},cleanQuote57(card.quote)):null,(mine[at]?.body||card.excerpt)?h('p',{},...rich19(mine[at]?.body||card.excerpt)):null,
   h('textarea',{'aria-label':'文献笔记',rows:3,placeholder:'记录这份文献对本章的作用…',oninput:e=>{card.text=e.target.value;card.updated=Date.now();write()}},card.text));
  if(s.sections?.length){
   const where=h('select',{'aria-label':'文献归属小节'},['全章',...s.sections].map((title,i)=>h('option',{value:i,selected:(card.section||0)===i},title)));
   where.onchange=()=>{const nextSec=+where.value;card.section=nextSec;if(String(card.key||'').startsWith('book/'))card.key='book/'+card.doc+'/'+nextSec;write();if(sec)route()};item.insertBefore(where,item.lastChild)
  }
  refs.append(item)
 }
 if(r.P.get('edit')!=='1')return h('div',{class:'library chapters-view'},tree,cleanChapter(s,data,sec,url));
 head.append(add34(s,sec),link('完成整理',home,'ch-done'));
 const root=h('div',{class:'library chapters-view'},tree,h('main',{class:'ch-main'},head,tabs,h('div',{class:'ch-grid'},list,aside)));
 return root
}
const desk107=window.WorkbenchDesk107({h,btn,link,slug,read,save,message,byId,code,noteData,sessionDB,chapterList,chapterData,route,norm,
 statusName:{set:'已定',talk:'讨论中',check:'待核',todo:'待读'},shortName:(d,id)=>shortName19(d,id),plain19:t=>plain19(t),
 quoteText:n=>cleanQuote57(n?.quote||''),extraNotes:(id,v)=>extraNotes19(id,v),desk:()=>pack?.index?.desk107,
 twin:id=>pack?.index?.shelf?.duplicates?.find(a=>a.slice(1).includes(id))?.[0],
 flush:()=>flushAllPending(),cloud:()=>pack&&sync24||null,synced:()=>!!pack&&!!sync24&&sync24.status()==='已同步',refresh:()=>{setLibrary();showJot()},
 formal:()=>bookRows.filter(formal21),resume:d=>resumeLink(d),offset:id=>outlineData19?.pageOffset?.[id],visible:c=>visible34(c,outlineData19?.read?new Set(outlineData19.read):null),
 loadOutline:()=>loadOutline19(),oldCite:(d,page)=>formatCitations88(d,{customPage:page}),groveLetter:L=>loadGroveLetter(L),
 pageTexts:async(d,a,b)=>{const k=d.versions[0].content,{step}=await pack.view.plan92(k),out=[];for(let i=Math.floor((a-1)/step);i<=Math.floor((b-1)/step);i++)for(const row of (await pack.view.part92(k,i)).pages)if(row.page>=a&&row.page<=b)out.push(row.text);return out}
});
const atlas115=window.WorkbenchAtlas115({h,btn,link,slug,read,save,saveDevice,saveChapter,message,byId,code,noteData,chapterList,chapterData,route,norm,
 shortName:(d,id)=>shortName19(d,id),plain19:t=>plain19(t),quoteText:n=>cleanQuote57(n?.quote||''),
 extraNotes:(id,v)=>extraNotes19(id,v),visible:c=>visible34(c,outlineData19?.read?new Set(outlineData19.read):null),
 resume:d=>resumeLink(d),desk:()=>pack?.index?.desk107,desk107
});
// 一页原件的图；没有图的返回空，由页面改放文字
async function pic113(d,iv,n,w){
 const v=d.versions[iv],f=v.file?blob(v.file):null;
 if(f?.type==='application/pdf'&&!v.publicText){const [,pdf,,k]=await section54(v,f,code(d.id,iv),n);return (await paintPage(pdf,k,Math.min(w||1400,2600))).canvas}
 return v.publicText||v.scan||f?.type?.startsWith('image/')?scanImage(v,n,d.title):null
}
let stage113=null,clips113=null;
// 目录类小文件：连接卡住就断开重试，第二次改走备用地址，三次都不行才报错。原先没有时限，卡住会一直停在“正在打开”。
async function fetch155(url){
 const local=location.hostname==='127.0.0.1'||location.hostname==='localhost',spare='https://raw.githubusercontent.com/a15888007552-source/masters-thesis-workbench/main/';
 for(let i=0;;i++){
  const ctrl=new AbortController();let timer;
  const arm=ms=>{clearTimeout(timer);timer=setTimeout(()=>ctrl.abort(),ms)};
  try{
   arm([12000,15000,25000][i]);
   const r=await fetch(i===1&&!local?spare+url:url,{credentials:'omit',signal:ctrl.signal,cache:i?'reload':'default'});
   if(!r.ok||!r.body)throw Error('transfer');
   const reader=r.body.getReader(),parts=[];let size=0;
   for(;;){arm(15000);const {value,done}=await reader.read();if(done)break;size+=value.length;parts.push(value)}
   const data=new Uint8Array(size);let at=0;for(const x of parts){data.set(x,at);at+=x.length}
   return data
  }catch(e){if(i===2)throw e;await new Promise(ok=>setTimeout(ok,300*(i+1)))}
  finally{clearTimeout(timer)}
 }
}
const once113=(url,label)=>fetch155(url).then(data=>open18(outlineKey19,data,label));
masters122=window.WorkbenchMasters({h,btn,read,save,rich:t=>rich19(t),code,color:i=>colors[i]||colors[0],shelf:x=>{lastShelf=x},ready:()=>online18&&!!outlineKey19,unlock:()=>prompt18(),again:()=>route(),
 index:()=>once113('masters/index.bin?v=mastersLayout149','masters').then(async b=>JSON.parse(decode18(await unpack(b)))),
 charts:()=>once113('masters/charts.bin?v=2','masters-charts').then(async b=>JSON.parse(decode18(await unpack(b)))),
 page:async(k,priority)=>open18(outlineKey19,await encrypted24('i',k,priority)),text:async k=>JSON.parse(decode18(await unpack(new Uint8Array(await open18(outlineKey19,await encrypted24('t',k))))))});
window.WorkbenchAI?.({view:()=>pack?.online&&pack.view,docs:()=>docs,papers:()=>masters122.all(),papersReady:()=>masters122.known(),paper:d=>masters122.content(d.versions[0]),grove:()=>loadGroveIdx()});
const desk113=window.WorkbenchDesk113({h,btn,link,slug,read,save:(k,x)=>k.startsWith('thesis:v1:')?save(k,x):saveDevice(k,x),message,byId,route,norm,desk107,marked,plain19:t=>plain19(t),rich:t=>rich19(t),
 docs:()=>docs,papers:()=>paperList88(),mapView:html=>mapView80(html),wrap:(...a)=>paperWrap88(...a),flash:el=>paperFlash88(el),shortName:(d,id)=>shortName19(d,id),hold:x=>{current=x},pic:pic113,near:(...a)=>pack?.online&&pack.view?.has93?.()?pack.view.near113(...a):Promise.reject(Error('offline')),
 text:async(d,iv,n)=>(await partData92(d,iv,d.versions[iv],n)).pages?.find(x=>x.page===n)||null,
 label:(d,iv,n,row)=>{const at=desk113.printed(d.id,iv,n),off=iv?null:outlineData19?.pageOffset?.[d.id];return at?'印页 '+at:d.id==='a298'?'第 '+(iv+1)+' 册 '+n:d.id==='knyt'?'预发本第 '+n+' 页':row?.label&&row.label!==String(n)?'原页 '+row.label:off!=null&&n>off?'原页 '+(n-off):'第 '+n+' 页'},
 open:(b,label)=>open18(outlineKey19,b,label),
 stageMeta:()=>stage113||=once113('stage76/program.bin','stage-index76').then(async b=>JSON.parse(decode18(await unpack(b)))).catch(e=>{stage113=null;throw e}),
 clips:()=>clips113||=once113('listen/index.bin?v=92','listen:index').then(b=>JSON.parse(decode18(b))).catch(e=>{clips113=null;throw e})
});
const readMarks=['已读','待读','阅读中','已用','未读'];
let outlineKey19=null,outlineData19=null,outlineRaw19='';
async function loadOutline19(){
 if(!outlineKey19)return null;
 try{
  const r=await fetch('outline/outline.bin?t='+Date.now(),{cache:'no-store',credentials:'omit',redirect:'error'});
  if(!r.ok)return outlineData19;
  const text=decode18(await unpack(new Uint8Array(await open18(outlineKey19,new Uint8Array(await r.arrayBuffer()),'outline'))));
  if(text!==outlineRaw19){outlineRaw19=text;outlineData19=JSON.parse(text);return outlineData19}
 }catch{}
 return outlineData19
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&location.hash.startsWith('#/chapters')&&!location.hash.includes('edit=1')){const old=outlineRaw19;loadOutline19().then(()=>{if(outlineRaw19!==old)route()})}});
const statusName19={set:'已定',talk:'讨论中',check:'待核',todo:'待读'};
function shortName19(d,fallback){
 if(!d)return fallback||'文献';
 if(['总谱','手稿','缩谱','台本','日记','书信','报刊'].includes(d.kind)||/[一-鿿]/.test(d.author||'')){const t=d.title.replace(/^【[^】]*】/,'').replace(/[《》]/g,'').slice(0,12);return t+(d.year&&!t.includes(d.year)?' '+d.year:'')}
 const last=String(d.author||'').split(/[\s,]+/).filter(Boolean).pop()||d.title.slice(0,12);
 return last+' '+(d.year||'')
}
function mapView19(s,sec,data){
 const part=data?.parts?.[s.id];
 const wrap=h('div',{class:'mm-wrap'});
 if(!data){wrap.append(h('p',{class:'ol-wait'},'正在载入思维脉络…'));return wrap}
 if(!part){wrap.append(h('p',{class:'ol-wait'},'这一章还没有谈过。'));return wrap}
 const keys=s.sections?.length?(sec?[String(sec)]:s.sections.map((_,i)=>String(i+1))):['0'];
 const all=keys.flatMap(k=>part.sections?.[k]?.nodes||[]);
 const count=k=>all.filter(n=>n.s===k).length;
 const edges=[],map=h('div',{class:'mm'}),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','mm-lines');
 const legend=h('div',{class:'mm-legend',role:'group','aria-label':'按状态聚焦'},Object.entries(statusName19).map(([k,v])=>{
  const n=count(k);
  const b=h('button',{type:'button',class:'mm-lg mm-lg-'+k,'data-st':k,'aria-pressed':'false',disabled:!n,title:n?'只看「'+v+'」的判断，再点一次恢复':'没有「'+v+'」的判断'},h('i',{class:'mm-dot','aria-hidden':'true'}),h('span',{},v),h('b',{},String(n)));
  b.onclick=()=>{const on=map.dataset.focus===k;if(on)delete map.dataset.focus;else map.dataset.focus=k;for(const x of legend.children)x.setAttribute('aria-pressed',String(!on&&x.dataset.st===k))};
  return b
 }));
 const key=h('p',{class:'mm-key'},h('span',{},h('i',{class:'mm-mk mm-mk-star'},'★'),'你标的重点'),h('span',{},h('i',{class:'mm-mk mm-mk-mine'},'◆'),'你的判断'),h('span',{},h('i',{class:'mm-mk mm-mk-lead'},'◇'),'我提的线索'));
 wrap.append(h('div',{class:'mm-top'},h('div',{class:'mm-top-row'},legend,key),part.next?h('p',{class:'ol-next'},h('b',{},'下一步'),h('span',{},part.next)):null));
 const branch=(box,kids,depth,st)=>{const b=h('div',{class:'mm-branch d'+depth+(st?' st-'+st:'')},box);if(kids.length){const col=h('div',{class:'mm-kids'},kids.map(k=>k.el));b.append(col);for(const k of kids)edges.push([box,k.box,k.s,depth])}return {el:b,box}};
 let order=0;
 const claim=(n)=>{
  const mk=n.star?['star','★']:n.who==='mine'?['mine','◆']:n.who==='lead'?['lead','◇']:null;
  const box=h('div',{class:'mm-box mm-claim ol-'+n.s+(n.now?' is-now':''),style:'--o:'+(order++),title:statusName19[n.s]||''},
   h('span',{class:'mm-dot','aria-hidden':'true'}),
   h('span',{class:'mm-text'},mk?h('i',{class:'mm-mk mm-mk-'+mk[0]},mk[1]):null,n.t),
   n.now?h('em',{class:'mm-now'},'正在谈'):null);
  const kids=(n.src||[]).map(([id,v,p,label])=>{
   const d=byId(id),last=d?resumeLink(d):{},mine=d?read(code(id,v),[]).filter(x=>!x.hidden&&+x.page===+p).length:0;
   const sb=h('a',{class:'mm-box mm-src'+(d?'':' missing'),href:slug(id,{v:v+1,p}),title:d?d.title:'书库里没有这份文献',style:'--o:'+(order++)},
    h('b',{},shortName19(d,id)),
    label?h('span',{class:'mm-src-loc'},label):null,
    last.p&&last.v===v+1?h('em',{class:'mm-src-tag mm-read'},'读到 '+last.p):null,
    mine?h('em',{class:'mm-src-tag mm-notes'},'笔记 '+mine):null);
   return {el:h('div',{class:'mm-branch d3'},sb),box:sb,s:n.s}
  });
  const r=branch(box,kids,2,n.s);r.s=n.s;return r
 };
 const section=(k)=>{
  const nodes=part.sections?.[k]?.nodes||[];
  const title=s.sections?.length?s.sections[+k-1]:s.title;
  const done=nodes.filter(n=>n.s==='set').length;
  const eyebrow=(title.match(/^第[一二三四五六七八九十]+节/)||[''])[0];
  const box=h('a',{class:'mm-box mm-sec'+(nodes.length?'':' empty'),href:'#/chapters?id='+encodeURIComponent(s.id)+(s.sections?.length?'&s='+k:''),style:'--o:'+(order++)},
   eyebrow?h('small',{class:'mm-eyebrow'},eyebrow):null,
   h('b',{},title.replace(/^第[一二三四五六七八九十]+节\s*/,'')),
   h('span',{class:'mm-prog'},h('i',{class:'mm-meter'},h('i',{style:'--w:'+(nodes.length?Math.round(done/nodes.length*100):0)+'%'})),h('small',{},nodes.length?done+' / '+nodes.length+' 已定':'还没谈')));
  const r=branch(box,nodes.map(claim),1);r.s=done===nodes.length&&nodes.length?'set':'talk';return r
 };
 let tree;
 if(keys.length>1){
  const root=h('div',{class:'mm-box mm-root',style:'--o:0'},
   h('small',{class:'mm-eyebrow'},(s.title.match(/^(第.章|绪论|结语)/)||[''])[0]),
   h('b',{},s.title.replace(/^(第.章|绪论|结语)\s*/,'')||s.title),
   h('small',{class:'mm-root-sum'},all.length?count('set')+' / '+all.length+' 条判断已定':'还没谈'));
  order=1;tree=branch(root,keys.map(section),0)
 }else tree=section(keys[0]);
 map.append(svg,tree.el);wrap.append(map);
 const parentOf=new Map(),kidsOf=new Map(),pathOf=new Map();
 for(const [a,b] of edges){parentOf.set(b,a);if(!kidsOf.has(a))kidsOf.set(a,[]);kidsOf.get(a).push(b)}
 const draw=()=>{
  if(!map.isConnected){ro.disconnect();return}
  svg.setAttribute('width','0');svg.setAttribute('height','0');svg.replaceChildren();pathOf.clear();
  const pos=el=>{let x=0,y=0,e=el;while(e&&e!==map){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return {x,y,w:el.offsetWidth,h:el.offsetHeight}};
  let maxX=0,maxY=0;
  edges.forEach(([a,b,st,depth],i)=>{
   const A=pos(a),B=pos(b);
   const x1=A.x+A.w+6,y1=A.y+(a.classList.contains('mm-claim')?Math.min(A.h/2,20):A.h/2);
   const x2=B.x-6,y2=B.y+(b.classList.contains('mm-claim')?Math.min(B.h/2,20):B.h/2);
   maxX=Math.max(maxX,x2+8);maxY=Math.max(maxY,y1+8,y2+8);
   const dx=Math.max(22,(x2-x1)*0.52);
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d',`M${x1},${y1} C${x1+dx},${y1} ${x2-dx},${y2} ${x2},${y2}`);if(st!=='check')path.setAttribute('pathLength','1');
   path.setAttribute('class','mm-edge ol-'+(st||'set')+' d'+depth);path.style.setProperty('--o',String(i));
   pathOf.set(b,path);svg.append(path)
  });
  svg.setAttribute('width',String(Math.ceil(maxX)));svg.setAttribute('height',String(Math.ceil(maxY)))
 };
 let raf=0,drawn=0;const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{draw();if(drawn++)svg.classList.add('drawn')})};
 const ro=new ResizeObserver(schedule);ro.observe(map);document.fonts?.ready.then(schedule);setTimeout(schedule,1600);
 const clearTrace=()=>{map.classList.remove('is-tracing');map.querySelectorAll('.hot').forEach(x=>x.classList.remove('hot'))};
 let lastHot=null;
 map.addEventListener('pointerover',e=>{
  const b=e.target.closest('.mm-box');if(b===lastHot)return;lastHot=b;clearTrace();if(!b)return;
  let cur=b;while(cur){cur.classList.add('hot');pathOf.get(cur)?.classList.add('hot');cur=parentOf.get(cur)}
  const walk=x=>{for(const k of kidsOf.get(x)||[]){k.classList.add('hot');pathOf.get(k)?.classList.add('hot');walk(k)}};
  walk(b);
  map.classList.add('is-tracing')
 });
 map.addEventListener('pointerleave',()=>{lastHot=null;clearTrace()});
 if(data.updated)wrap.append(h('p',{class:'ol-stamp'},'更新于 '+data.updated+'　·　我们读到新东西我就改；刷新或切回页面就会变'));
 return wrap
}
// Zotero 划线也走这条路进阅读页；条数已记在目录 v.notes 里，数笔记时别再数一遍
const zoteroOut19=n=>n.source!=='Zotero';
function extraNotes19(id,iv){return outlineData19?.notes?.[id+':'+iv]||[]}
function cardPage19(c){const off=outlineData19?.pageOffset?.[c.doc];if(off==null||+c.p>1)return c.p;const t=String(c.label||'')+' '+String(c.title||''),fix=(outlineData19?.pageFix?.[c.doc]||[]).find(([k])=>t.includes(k));if(fix)return fix[1];const m=t.match(/印页\s*(\d+)/);return m?+m[1]+off:c.p}
function cleanChapter(s,data,sec,url){
 const base=url(s.id),here=base+(sec?'&s='+sec:'');
 const tabs=h('nav',{class:'chapter-tabs','aria-label':'章节分节'},['全章',...(s.sections||[])].map((name,i)=>h('a',{href:base+(i?'&s='+i:''),'aria-current':i===sec?'page':null},name,i===sec?h('i',{class:'tab-ink','aria-hidden':'true'}):null)));
 const saved107=read('thesis:chapterMode2','table'),mode=['outline','claims','matrix'].includes(saved107)?saved107:'table';
 const seg=h('div',{class:'ol-seg',role:'tablist'},[['table','文献表'],['outline','思维脉络'],['claims','论点证据'],['matrix','综述矩阵']].map(([k,t])=>h('button',{type:'button',role:'tab','aria-selected':String(k===mode),onclick:()=>{if(k!==mode){saveDevice('thesis:chapterMode2',k);prevView='';document.startViewTransition?document.startViewTransition(routeNow):routeNow()}}},t,k===mode?h('i',{class:'seg-ink','aria-hidden':'true'}):null)));
 const head=h('div',{class:'ch-heading'},h('h1',{},s.title),h('div',{class:'ch-head-r'},seg,add34(s,sec),btn('答辩',()=>loadOutline19().then(d=>desk113.defend(s,sec,d||outlineData19)),{class:'ch-edit'}),btn('导出 Word',e=>desk107.exportDialog(s,e.currentTarget),{class:'ch-edit'}),link('整理文献',here+'&edit=1','ch-edit')));
 if(mode!=='table'){
  const draw107=d=>!d&&!outlineKey19&&mode!=='matrix'?h('p',{class:'ol-wait'},'进入完整书库后，这里显示'+(mode==='claims'?'论点和依据':'思维脉络')+'。'):mode==='claims'?desk107.claimsView(s,sec,d):mode==='matrix'?atlas115.matrixView(s,sec,d):mapView19(s,sec,d);
  const holder=h('div',{class:'ol-holder'},draw107(outlineData19));
  const was=outlineRaw19;
  loadOutline19().then(d=>{if(!d&&outlineKey19&&mode!=='matrix'){holder.replaceChildren(h('p',{class:'ol-wait'},'没有载入，请检查网络。　',btn('重试',routeNow)));return}if(outlineRaw19!==was||!holder.dataset.done){holder.dataset.done='1';if(outlineRaw19!==was||!was)holder.replaceChildren(draw107(d))}});
  return h('main',{class:'ch-main ch-clean-main'},head,tabs,holder)
 }
 if(!outlineData19&&outlineKey19){const at=location.hash,wait=h('p',{class:'loading'},'正在载入…');loadOutline19().then(d=>{if(location.hash!==at)return;if(d)routeNow();else wait.replaceChildren('没有载入，请检查网络。　',btn('重试',routeNow))});return h('main',{class:'ch-main ch-clean-main'},head,tabs,wait)}
 const readSet=outlineData19?.read?new Set(outlineData19.read):null;
 const groups=sec?[[sec,null]]:[[null,null]];
 const body=h('div',{class:'ch-clean'});
 for(const [n,title] of groups){
  const cards=data.cards.filter(c=>(n==null||(+c.section||0)===n)&&visible34(c,readSet));
  if(!cards.length&&n===0&&!sec&&s.sections?.length)continue;
  const box=h('section',{class:'ch-sec'},title?h('h2',{},title,h('small',{},new Set(cards.map(c=>c.doc)).size+' 份'),add34(s,n,true)):null);
  if(!cards.length){box.append(h('p',{class:'ch-none'},n?'本节还没有文献。':'本章还没有文献。',add34(s,n||0,true)));body.append(box);continue}
  const cols=['标题','作者','年份','出处','类型',n==null?'本章用到':'本节用到','阅读记录'];
  const table=h('div',{class:'ch-table',role:'table'},h('div',{class:'ch-row ch-thead',role:'row'},cols.map(t=>h('span',{role:'columnheader'},t))));
  const byDoc=new Map();for(const c of cards){if(!byDoc.has(c.doc))byDoc.set(c.doc,[]);byDoc.get(c.doc).push(c)}
  const rank=m=>['已读','已用','阅读中','待读','未读',''].indexOf(m);
  for(const [docId,list] of [...byDoc].sort((a,b)=>rankOrd60(a[0])-rankOrd60(b[0]))){
   const d=byId(docId),to=(c,write=false)=>slug(c.doc,{...(c.added34&&d&&resumeLink(d).p?resumeLink(d):{v:(c.v||0)+1,p:c.added34?c.p:cardPage19(c)}),ch:s.id,sec:n||0,...(write?{write:1}:{})});
   const notes=d?d.versions.reduce((n,v,i)=>n+(+v.notes||0)+read(code(d.id,i),[]).filter(x=>!x.hidden).length+extraNotes19(d.id,i).filter(zoteroOut19).length,0):0;
   let best='';
   const uses=h('div',{class:'ch-uses2'},list.map(c=>{
    const parts=String(c.label||'').split(' · '),mark=readMarks.includes(parts[0])?parts.shift():'';
    if(mark&&(!best||rank(mark)<rank(best)))best=mark;
    const what=c.added34?(d&&resumeLink(d).p?'继续阅读 · 第 '+resumeLink(d).p+' 页':'打开原文'):parts.join(' · ')||(d?.versions[c.v]?.title&&d.versions.length>1?d.versions[c.v].title:'第 '+c.p+' 页');
    return h('a',{href:to(c),title:what},h('span',{},what),h('b',{'aria-hidden':'true'},'›'))
   }));
   const linked=list.find(x=>x.added34)||list[0];
   if(uses.children.length>1){
    const links=Array.from(uses.children);
    const other=h('select',{class:'more46',title:'本节引用的其他页码','aria-label':'选择引用页码',onclick:e=>e.stopPropagation(),onchange:e=>{const dest=e.target.value;e.target.selectedIndex=0;if(dest)location.hash=dest}},
      h('option',{value:'',selected:true,disabled:true},'+'+(links.length-1)),links.map(a=>h('option',{value:a.hash},a.title)));
    uses.replaceChildren(links[0],other)
   }
   uses.append(link(linked.text?'继续写笔记':'写笔记',to(linked,true),'cb-write'));
   const noteSummary=String(linked.text||'').trim().replace(/\s+/g,' ');
   if(noteSummary)uses.append(h('small',{class:'cb-note-preview',title:linked.text},noteSummary));
   const issue=d?.volume?d.volume+(d.issue?'('+d.issue+')':''):'';
   const where=d?vals([d.journal||d.publisher,issue,d.pages]).join(' · '):'';
   const whereShort=short48(where);
   const row=h('div',{class:'ch-row'+(!notes&&!(d&&resumeLink(d).p)?' unread':''),role:'row',onclick:e=>{if(!e.target.closest('a,button,select,input,textarea,label'))location.hash=to(list[0])}},
    h('span',{class:'ch-c-title'},rankButton60(docId),h('a',{href:to(list[0]),title:[d?.title||list[0].title||'文献',d?.subtitle].filter(Boolean).join('\n')},d?.title||list[0].title||'文献')),
    h('span',{class:'ch-c-muted'},d?.author||''),
    h('span',{class:'ch-c-muted ch-c-year'},d?.year||''),
    h('span',{class:'ch-c-muted ch-c-where',title:where},whereShort),
    h('span',{class:'ch-c-kind'},d?h('i',{class:'ch-kind'+(d.level==='一手'?' first':'')},d.kind):null),
    uses,
    h('span',{class:'ch-c-rec'},d?bigButton42(d):null,d?citeButton88(d,{v:d.versions?.[0],compact:true}):null,notes?h('i',{class:'ch-mark'},'笔记 '+notes):null,(()=>{const r=d?resumeLink(d):{};return r.p?h('i',{class:'ch-mark todo'},'读到第 '+r.p+' 页'):null})(),!notes&&!(d&&resumeLink(d).p)?h('small',{class:'ch-nonote'},'还没读'):null));
   for(const el of row.querySelectorAll('.ch-c-muted,.ch-kind,.ch-mark'))if(!el.title)el.title=el.textContent;
   if(linked.text)uses.querySelector('.cb-write').title=linked.text;
   table.append(row)
  }
  box.append(stagger(table));
  body.append(box)
 }
 const mine=sec?data.sections?.[sec]:data.text;
 if(mine)body.append(h('section',{class:'ch-sec'},h('h2',{},sec?'本节笔记':'本章笔记'),h('p',{class:'ch-mine'},mine)));
 return h('main',{class:'ch-main ch-clean-main'},head,tabs,body)
}

function copyDesk(){
 const box=h('details',{},h('summary',{},'在自己的浏览器之间复制阅读资料'));
 const info=h('p',{},'复制内容仅供个人使用，包含文献和私人记录。');
 const out=h('textarea',{readonly:true,'aria-label':'阅读资料副本',spellcheck:'false',wrap:'off'});
 const input=h('textarea',{'aria-label':'粘贴阅读资料',autocomplete:'off',spellcheck:'false',wrap:'off'});
 const chunk=2097152;
 let items,book,total,idx=0,pending=[];
 const fmt=n=>(n/1048576).toFixed(1)+' MB';
 async function prepare(){
  const recent=await sessionDB('get','recent');if(!recent)return;
  const desk=await sessionDB('get','desk');
  const base64=b=>{let r='';for(let i=0;i<b.length;i+=24576)r+=btoa(String.fromCharCode(...b.subarray(i,i+24576)));return r};
  const data={...recent,blobs:Object.fromEntries(Object.entries(recent.blobs).map(([k,b])=>[k,base64(b)]))};
  const json=new Blob([JSON.stringify(data)]);
  let media;
  if(desk){
   const header=encoded(JSON.stringify(desk));
   const parts=[String(header.length).padStart(8,'0'),header];
   for(const k of desk.keys)parts.push(await sessionDB('get','asset/'+k));
   media=new Blob(parts)
  }
  book=[json,media].filter(Boolean);total=book.reduce((n,b)=>n+Math.ceil(b.size/chunk),0);
  items=book.flatMap((b,f)=>Array.from({length:Math.ceil(b.size/chunk)},(_,i)=>[f,i,i===Math.ceil(b.size/chunk)-1]));
  idx=0;await display();
  async function display(){
   if(idx>=total){out.value='';info.textContent='已到末段';return}
   const [f,i,last]=items[idx],buf=new Uint8Array(await book[f].slice(i*chunk,(i+1)*chunk).arrayBuffer());
   const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',buf))].map(x=>x.toString(16).padStart(2,'0')).join('');
   out.value=JSON.stringify([idx,total,f,i,last,digest,base64(buf)]);info.textContent='副本 '+(idx+1)+' / '+total;
  }
  next.onclick=async()=>{idx++;await display()};next.disabled=false;
 }
 let received=0;
 input.oninput=async()=>{
  try{const [n,num,f,i,last,hash,data]=JSON.parse(input.value);
   if(n!==received||i!==pending.length||n>=num||![0,1].includes(f)||data.length>3000000)throw Error();
   const a=un64(data),digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',a))].map(x=>x.toString(16).padStart(2,'0')).join('');
   if(hash!==digest)throw Error();
   pending.push(new Blob([a]));input.value='';received++;
   if(last){
    const b=new Blob(pending);pending=[];
    if(f===0){if(await sessionDB('get','recent'))throw Error();const v=JSON.parse(await b.text());if(v.format!=='wb-session-1')throw Error();await keepView(v)}
    else{await installReading(b);return}
   }
   info.textContent='已收 '+received+' / '+num;
  }catch{info.textContent='本段未完成。'}
 };
 const next=btn('下一段',()=>{},{disabled:true});
 box.append(info,btn('生成阅读副本',prepare),next,out,input);
 return box
}


const ordered=(xs,fields)=>vals(xs).sort((a,b)=>(fields.indexOf(a)+1||100)-(fields.indexOf(b)+1||100));
// 文献重要性：太阳／月亮／星星／无。存在云同步的 thesis:v1:rank60 {文献id:'sun'|'moon'|'star'|''}
const RANKS60=['sun','moon','star',''];
const RANKNAME60={sun:'太阳：核心文献，论文离不开',moon:'月亮：重要文献，好几处要用',star:'星星：参考文献，用得到一两处','':'未评级：点一下评级'};
const RANKSVG60={
 sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></g></svg>',
 moon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8z"/></svg>',
 star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
 '':'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.6 2.6"/></svg>'
};
function rank60(id){const r=read('thesis:v1:rank60',{})[id];return RANKS60.includes(r)?r:''}
function rankOrd60(id){return RANKS60.indexOf(rank60(id))}
function paintRank60(el,r){el.className='rank60 r-'+(r||'none');el.innerHTML=RANKSVG60[r];el.title=RANKNAME60[r];el.setAttribute('aria-label','重要性：'+RANKNAME60[r])}
function rankButton60(id){
 const el=h('span',{role:'button',tabindex:'0'});el.dataset.doc=id;paintRank60(el,rank60(id));
 const turn=e=>{
  e.preventDefault();e.stopPropagation();
  const all=read('thesis:v1:rank60',{}),next=RANKS60[(RANKS60.indexOf(rank60(id))+1)%RANKS60.length];
  all[id]=next;save('thesis:v1:rank60',all);
  for(const x of document.querySelectorAll('.rank60')){if(x.dataset.doc!==id)continue;paintRank60(x,next);x.classList.remove('pop60');void x.offsetWidth;x.classList.add('pop60')}
 };
 el.onclick=turn;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')turn(e)};
 return el
}
function short48(t){
 // 文献表出处缩略：长会议文集名换成通行简称，完整出处放在鼠标提示里
 return String(t||'')
  .replace(/Bericht über den Internationalen Musikwissenschaftlichen Kongre(ss|ß)\s*/i,'Kongressbericht ')
  .replace(/Internationalen Musikwissenschaftlichen Kongre(ss|ß)/i,'Int. Kongress')
  .replace(/Proceedings of the\s*/i,'Proc. ')
  .replace(/\s+/g,' ').trim()
}
function issueLabel144(s){return /[月日版辑卷]/.test(s||'')}
function publine(d){
 let issue=issueLabel144(d.issue)?[d.volume,d.issue].filter(Boolean).join(' '):d.volume?(d.volume+(d.issue?'('+d.issue+')':'')):(d.issue?'第 '+d.issue+' 期':'');
 return vals([d.author,d.year,d.journal,issue,d.pages]).join(' · ')
}
async function copyText88(text,okMsg='已复制到剪贴板'){
 const s=String(text||'');
 if(!s)return false;
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(s);message(okMsg);return true}}catch{}
 try{const ta=h('textarea',{class:'sr-only88',readonly:true});ta.value=s;document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();if(ok){message(okMsg);return true}}catch{}
 message('请选中引文手动复制');return false
}
function isZhDoc88(d){
 if(!d)return false;
 if(d.region==='国内')return true;
 if(d.region==='国外')return false;
 const sample=[d.author,d.journal,d.publisher].filter(Boolean).join(' ');
 const zh=(sample.match(/[\u3400-\u9fff]/g)||[]).length,lat=(sample.match(/[A-Za-z]/g)||[]).length;
 return zh>0&&zh>=lat
}
function splitPlacePub88(raw){
 const s=String(raw||'').trim();
 if(!s)return {place:'',pub:''};
 const dot=s.split(/\s*·\s*/);
 if(dot.length>=2&&dot[0].length<=28&&!/^《/.test(dot[0]))return {place:dot[0].trim(),pub:dot.slice(1).join(' · ').trim()};
 const col=s.split(/\s*[:：]\s*/);
 if(col.length>=2&&col[0].length<=28&&!/^《/.test(col[0]))return {place:col[0].trim(),pub:col.slice(1).join(': ').trim()};
 return {place:'',pub:s}
}
function gbtAuthor88(author,isZh){
 const raw=String(author||'').trim();
 if(!raw)return '';
 if(isZh||/[\u3400-\u9fff]/.test(raw))return raw.replace(/\s*[;；]\s*/g,'，');
 if(/\//.test(raw)&&/[\u0400-\u04ff]/.test(raw)&&/[A-Za-z]/.test(raw))return raw.replace(/\s*\/\s*/g,' / ');
 const orgRe=/\b(?:Journal|Zeitung|Gazette|Times|Post|Review|Press|Verlag|Library|Archive|Staatsbibliothek|Bibliothek|University|Universität|Institute|Society|Museum|Conservatory|Opera|Orchestra|Committee|Editorial|Anonymous|Unknown)\b/i;
 const parts=raw.split(/\s*(?:;|\band\b|\bund\b|&|\/)\s*/i).map(x=>x.trim()).filter(Boolean);
 const fmtOne=name=>{
  if(orgRe.test(name))return name;
  if(name.includes(',')){
   const [last,...rest]=name.split(',').map(x=>x.trim()).filter(Boolean);
   const init=rest.join(' ').split(/[\s.]+/).filter(Boolean).map(w=>w[0].toUpperCase()).join(' ');
   return [last.toUpperCase(),init].filter(Boolean).join(' ')
  }
  const ws=name.split(/\s+/).filter(Boolean);
  if(ws.length===1)return ws[0].toUpperCase();
  if(ws.every(w=>/^[A-Za-z]\.?$/.test(w)))return ws.join(' ');
  const last=ws.pop();
  const init=ws.map(w=>w.replace(/\./g,'')[0]?.toUpperCase()||'').filter(Boolean).join(' ');
  return [last.toUpperCase(),init].filter(Boolean).join(' ')
 };
 const out=parts.slice(0,3).map(fmtOne).join(', ');
 return parts.length>3?out+', et al.':out
}
function extractPageNum88(pageLabel,pageNum){
 const raw=String(pageLabel||'').trim();
 if(raw){
  // 电子文件的顺序页不是书上的页码，不写进引文
  if(/PDF\s*第|预发本/.test(raw))return '';
  if(raw.includes('→')){
   const ends=raw.split('→').map(x=>extractPageNum88(x.trim(),null)).filter(Boolean);
   if(ends.length===2&&ends[0]!==ends[1])return ends[0]+'–'+ends[1];
   if(ends[0])return ends[0]
  }
  if(/^(?:扫描|前置页)/.test(raw))return '';
  const m=raw.match(/(?:原页|印页|标注页|第|S\.|pp?\.)\s*([0-9ivxlcdmIVXLCDM]+(?:\s*[-–—]\s*[0-9ivxlcdmIVXLCDM]+)?)/);
  if(m)return m[1].replace(/\s*[-–—]\s*/g,'–');
  if(/^[0-9ivxlcdmIVXLCDM]+(?:[-–—][0-9ivxlcdmIVXLCDM]+)?$/.test(raw))return raw.replace(/-/g,'–');
  return ''
 }
 return Number.isInteger(pageNum)&&pageNum>0?String(pageNum):''
}
function formatPage88(pageStr,isZh){
 const p=String(pageStr||'').trim();
 if(!p)return '';
 if(/^(?:扫描|前置页|第|p\.|pp\.|S\.|fol\.)/i.test(p))return p;
 const norm=p.replace(/\s*[-–—]\s*/g,'–');
 if(isZh)return '第 '+norm+' 页';
 return (/[-–—,]/.test(norm)?'pp. ':'p. ')+norm
}
function gbtTypeCode88(d){
 const k=d?.kind||'',j=d?.journal||'';
 if(k==='论文'||k==='期刊')return /Kongress|Proceedings|Bericht|Symposium|论文集/i.test(j)?'[C]':'[J]';
 if(k==='学位论文')return '[D]';
 if(k==='报刊')return '[N]';
 if(k==='手稿')return '[Z]';
 if(k==='著作'||k==='总谱'||k==='缩谱'||k==='日记'||k==='书信'||k==='台本'||k==='书中章节')return '[M]';
 return '[Z]'
}
function bibtexEsc88(s){return String(s||'').replace(/([&%$#_{}])/g,'\\$1').replace(/\s+/g,' ').trim()}
function bibtexKey88(d){
 const author=String(d?.author||'').trim();
 const yr=(String(d?.year||'').match(/\d{4}/)||['nd'])[0];
 let sur='';
 if(author&&!/[\u3400-\u9fff]/.test(author)){
  const first=author.split(/\s*(?:;|\band\b|\bund\b|&)\s*/i)[0].trim();
  sur=(first.includes(',')?first.split(',')[0]:first.split(/\s+/).pop()).toLowerCase().replace(/[^a-z0-9]/g,'')
 }
 const w=(String(d?.title||'').match(/[A-Za-z]{3,}/)||[''])[0].toLowerCase();
 const idPart=String(d?.id||'ref').toLowerCase().replace(/[^a-z0-9]/g,'');
 return (sur||idPart)+yr+(sur?(w||idPart.slice(-4)):'')
}
function formatCitations88(d,opts={}){
 const rec107=desk107.record(d,opts.entry);
 if(rec107)return desk107.format(rec107,{page:opts.customPage!==undefined?opts.customPage:extractPageNum88(opts.pageLabel,opts.page),quote:opts.includeQuote?String(opts.quote||'').replace(/\s+/g,' ').trim():'',id:d.id,ref:d.ref});
 const isZh=isZhDoc88(d),v=opts.v||d.versions?.[0];
 const author=String(d.author||'').trim();
 const title=[d.title,d.subtitle].filter(Boolean).join(isZh?'：':': ').trim();
 const year=String(d.year||'').trim();
 const journal=String(d.journal||d.publisher||'').trim();
 const vol=String(d.volume||'').trim(),issue=String(d.issue||'').trim(),fullPages=String(d.pages||'').trim();
 const pageStr=opts.customPage!==undefined?String(opts.customPage).trim():extractPageNum88(opts.pageLabel,opts.page);
 const pageFmt=formatPage88(pageStr,isZh);
 const typeCode=gbtTypeCode88(d);
 const quote=String(opts.quote||'').replace(/\s+/g,' ').trim();
 const withQuote=!!(opts.includeQuote&&quote);
 // 1. GB/T 7714-2015
 const gAuthor=gbtAuthor88(author,isZh);
 let gbt='';
 if(typeCode==='[J]'){
  const volIss=vol?(vol+(issue?'('+issue+')':'')):(issue?'('+issue+')':'');
  const pgOut=fullPages||pageStr,srcHead=[journal,year,volIss].filter(Boolean).join(', ');
  const tail=srcHead?(srcHead+(pgOut?': '+pgOut:'')):pgOut;
  gbt=[gAuthor,title+typeCode,tail].filter(Boolean).join('. ')+'.'
 }else if(typeCode==='[C]'){
  const pgOut=fullPages||pageStr,srcHead=[journal,year].filter(Boolean).join(', ');
  const tail=srcHead?(srcHead+(pgOut?': '+pgOut:'')):pgOut;
  gbt=[gAuthor,title+typeCode+(tail?'//'+tail:'')].filter(Boolean).join('. ')+'.'
 }else{
  const {place,pub}=splitPlacePub88(journal);
  const pubPart=place&&pub?place+': '+pub:(pub||place);
  const pgOut=pageStr||fullPages,srcHead=[pubPart,year].filter(Boolean).join(', ');
  const tail=srcHead?(srcHead+(pgOut?': '+pgOut:'')):pgOut;
  gbt=[gAuthor,title+typeCode,tail].filter(Boolean).join('. ')+'.'
 }
 gbt=gbt.replace(/\.\./g,'.').replace(/,\s*\./g,'.').trim();
 // 2. 中文论文脚注格式
 let footnote='';
 if(isZh){
  const cleanTitle=title.replace(/^《|》$/g,'').replace(/《/g,'〈').replace(/》/g,'〉');
  if(typeCode==='[J]'||typeCode==='[C]'){
   const qi=(vol?vol+'卷':'')+(issueLabel144(issue)?issue:issue?'第'+issue+'期':'');
   const src=journal?('载《'+journal.replace(/^《|》$/g,'')+'》'+(year?year+'年':'')+qi):[year?year+'年':'',qi].filter(Boolean).join('');
   footnote=[(author?author+'：':'')+'《'+cleanTitle+'》',src,pageFmt||(fullPages?'第 '+fullPages+' 页':'')].filter(Boolean).join('，')+'。'
  }else{
   const {place,pub}=splitPlacePub88(journal);
   const pubStr=place&&pub?place+'：'+pub:(pub||place);
   footnote=[(author?author+'：':'')+'《'+cleanTitle+'》',pubStr,year?year+'年':'',pageFmt||(fullPages?'第 '+fullPages+' 页':'')].filter(Boolean).join('，')+'。'
  }
 }else{
  if(typeCode==='[J]'){
   const vi=[vol?'Vol. '+vol:'',issue?'No. '+issue:''].filter(Boolean).join(', ');
   const head=[author,'“'+title+',”',journal].filter(Boolean).join(', ').replace(/,”,\s*/g,',” ');
   const mid=[vi,year?'('+year+')':''].filter(Boolean).join(' ');
   const pgPart=pageFmt||(fullPages?'pp. '+fullPages:'');
   footnote=[head,mid,pgPart].filter(Boolean).join(', ')+'.'
  }else if(typeCode==='[C]'){
   const pgPart=pageFmt||(fullPages?'pp. '+fullPages:'');
   footnote=[author,'“'+title+',” in '+journal+(year?' ('+year+')':''),pgPart].filter(Boolean).join(', ')+'.'
  }else{
   const {place,pub}=splitPlacePub88(journal);
   const pubStr=place&&pub?place+': '+pub:(pub||place);
   const paren=[pubStr,year].filter(Boolean).join(', ');
   const head=[author,title+(paren?' ('+paren+')':'')].filter(Boolean).join(', ');
   const pgPart=pageFmt||(fullPages?'pp. '+fullPages:'');
   footnote=[head,pgPart].filter(Boolean).join(', ')+'.'
  }
 }
 footnote=footnote.replace(/\.\./g,'.').replace(/，。/g,'。').trim();
 // 3. BibTeX
 const k=d.kind||'';
 const entryType=typeCode==='[J]'?'article':typeCode==='[C]'?'inproceedings':k==='学位论文'?(/Diss\.|PhD|博士/i.test(title+' '+journal)?'phdthesis':'mastersthesis'):k==='书中章节'?'incollection':(k==='著作'||k==='总谱'||k==='缩谱'||k==='台本')?'book':'misc';
 const {place,pub}=splitPlacePub88(journal);
 const fields=[];
 if(author)fields.push(['author',bibtexEsc88(author)]);
 if(title)fields.push(['title','{'+bibtexEsc88(title)+'}']);
 if(entryType==='article'&&journal)fields.push(['journal',bibtexEsc88(journal)]);
 else if((entryType==='inproceedings'||entryType==='incollection')&&journal)fields.push(['booktitle',bibtexEsc88(journal)]);
 else if((entryType==='mastersthesis'||entryType==='phdthesis')&&journal)fields.push(['school',bibtexEsc88(pub||journal)]);
 else if(entryType==='book'&&pub)fields.push(['publisher',bibtexEsc88(pub)]);
 else if(journal)fields.push(['howpublished',bibtexEsc88(journal)]);
 if(place&&(entryType==='book'||entryType==='incollection'||entryType==='mastersthesis'||entryType==='phdthesis'))fields.push(['address',bibtexEsc88(place)]);
 if(year)fields.push(['year',bibtexEsc88(year)]);
 if(vol)fields.push(['volume',bibtexEsc88(vol)]);
 if(issue)fields.push(['number',bibtexEsc88(issue)]);
 const bibPages=fullPages||pageStr;
 if(bibPages)fields.push(['pages',bibtexEsc88(bibPages.replace(/[–—]/g,'--'))]);
 const doiM=String(d.ref||'').match(/doi\.org\/(.+)$/i);
 if(doiM)fields.push(['doi',bibtexEsc88(doiM[1].trim())]);
 if(d.ref)fields.push(['url',bibtexEsc88(String(d.ref).trim())]);
 const noteParts=[];
 if(pageStr&&fullPages&&pageStr!==fullPages)noteParts.push('Cited '+formatPage88(pageStr,isZh));
 if(withQuote)noteParts.push('Excerpt: '+quote);
 if(noteParts.length)fields.push(['note',bibtexEsc88(noteParts.join('; '))]);
 const bibtex='@'+entryType+'{'+bibtexKey88(d)+',\n'+fields.map(([fk,fv])=>'  '+fk.padEnd(12)+' = {'+fv+'}').join(',\n')+'\n}';
 const wrapQ=s=>withQuote?'“'+quote+'”\n—— '+s:s;
 return {gbt:wrapQ(gbt),footnote:wrapQ(footnote),bibtex,pageStr,pageFmt}
}
function openCiteDialog88(d,opts={}){
 if(!d)return;
 const v=opts.v||d.versions?.[opts.iv||0]||d.versions?.[0];
 const quote=String(opts.quote||'').replace(/\s+/g,' ').trim();
 const initPage=desk107.record(d)?.t==='A'?'':extractPageNum88(opts.pageLabel,opts.page);
 const fmtLabels=[['footnote','中文脚注'],['gbt','GB/T 7714'],['bibtex','BibTeX']];
 const savedFmt=read('thesis:citeFmt88','');
 let fmt=fmtLabels.some(x=>x[0]===savedFmt)?savedFmt:'gbt';
 let customPage=initPage;
 let includeQuote=opts.includeQuote!==undefined?!!opts.includeQuote:!!quote;
 const pre=h('pre',{class:'cite88-preview',tabindex:'0','aria-label':'引文预览'});
 const pageInput=h('input',{type:'text',class:'cite88-page',value:customPage,placeholder:'如 283 或 50–51','aria-label':'引文页码'});
 const qCheck=h('input',{type:'checkbox',checked:includeQuote});
 const tabBtns=new Map();
 const tabs=h('div',{class:'cite88-tabs',role:'tablist','aria-label':'引文格式'},fmtLabels.map(([k,labelTxt])=>{
  const b=h('button',{type:'button',role:'tab','aria-selected':String(k===fmt),onclick:()=>{fmt=k;saveDevice('thesis:citeFmt88',k);render()}},labelTxt);
  tabBtns.set(k,b);return b
 }));
 let currentOut={gbt:'',footnote:'',bibtex:''},entry=null;
 const check=h('p',{class:'cite88-orig cite107-check',hidden:true});
 const entryBox=h('label',{class:'cite88-field cite107-entry',hidden:true},h('span',{},'词条'));
 if(/^z-grove-vol-/.test(d.id)&&opts.page)desk107.groveEntries(d,+opts.page).then(async list=>{
  if(!list.length)return;
  const pick=h('select',{'aria-label':'词条',onchange:()=>choose(+pick.value)},list.map((e,i)=>h('option',{value:i},e.title+(e.zh?'　'+e.zh:''))));
  const choose=async i=>{const e=list[i];await e.load().catch(()=>{e.names=[];e.ck='署名没有载入'});if(+pick.value===i){entry=e;render()}};
  entryBox.append(pick);entryBox.hidden=false;pageInput.closest('label').hidden=true;await choose(0)
 }).catch(()=>{});
 function render(){
  currentOut=formatCitations88(d,{v,customPage,quote,includeQuote,entry});
  const rec=desk107.record(d,entry);check.hidden=!rec?.ck;check.replaceChildren(h('b',{},'要核：'),rec?.ck||'');
  pre.textContent=currentOut[fmt]||'';
  pre.classList.toggle('is-code',fmt==='bibtex');
  for(const [k,b] of tabBtns)b.setAttribute('aria-selected',String(k===fmt))
 }
 pageInput.oninput=()=>{customPage=pageInput.value;render()};
 qCheck.onchange=()=>{includeQuote=qCheck.checked;render()};
 const copyBtn=btn('复制当前格式',()=>copyText88(currentOut[fmt],'已复制'+fmtLabels.find(x=>x[0]===fmt)[1]),{class:'cite88-primary'});
 const closeBtn=btn('关闭',()=>dialog.close(),{class:'cite88-close'});
 const head=h('header',{class:'cite88-head'},h('div',{},h('h2',{},'规范引文与脚注'),h('p',{class:'cite88-sub'},[d.title,publine(d)].filter(Boolean).join(' · '))),btn('×',()=>dialog.close(),{class:'cite88-x','aria-label':'关闭'}));
 const controls=h('div',{class:'cite88-bar'},h('label',{class:'cite88-field'},h('span',{},'页码'),pageInput),entryBox,quote?h('label',{class:'cite88-opt'},qCheck,h('span',{},'附带摘录文字')):null);
 const origCite=v?.citation?h('p',{class:'cite88-orig'},h('b',{},'原目著录：'),v.citation):null;
 const metaFoot=h('div',{class:'cite88-meta'},check,desk107.record(d)?null:origCite,v?.catalogNote&&!desk107.record(d)?h('p',{class:'cite88-orig'},v.catalogNote):null,d.ref?link('查看公开来源 ↗',d.ref,'cite88-ref'):null);
 const dialog=h('dialog',{class:'cite cite88','aria-label':'规范引文与脚注'},head,tabs,controls,pre,metaFoot,h('footer',{class:'cite88-foot'},copyBtn,closeBtn));
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 render();document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
 copyBtn.focus({preventScroll:true})
}
function citeButton88(d,opts={}){
 const open=e=>{e.preventDefault();e.stopPropagation();openCiteDialog88(d,opts)};
 const cls=opts.compact?'cite-ch88':'cite-row88';
 const el=h(opts.compact?'button':'span',opts.compact?{type:'button',class:cls,title:'复制规范引文 / 脚注','aria-haspopup':'dialog'}:{role:'button',tabindex:'0',class:cls,title:'复制规范引文 / 脚注','aria-haspopup':'dialog'},'引文');
 el.onclick=open;
 if(!opts.compact)el.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')open(e)};
 return el
}
function cover(d,v){
 let photo=d.publicCover;
 let root=h('span',{class:'cover'},photo?h('img',{src:photo,loading:'lazy',alt:d.title+' 封面'}):h('span',{},h('small',{},d.year||'—'),d.kind,h('b',{},'≋')));
 if(!photo&&(v?.cover||d.cover)){
  let f=blob(v?.cover||d.cover);if(f&&f.type.startsWith('image/')){
   root.dataset.alt=d.title+' 封面';root.loadPhoto={el:root,f,lib:pack};photos.observe(root)
  }
 }
 return root
}
function resumeLink(d){
 const last=read('thesis:resume:'+d.id,null);
 if(!last||!Number.isInteger(last.v)||!Number.isInteger(last.p))return {};
 const v=d.versions[last.v-1],start=+v?.start||1;
 if(!v||last.p<start||last.p>=start+(+v.count||1))return {};
 return {v:last.v,p:last.p}
}
function myNotesLink(d){
 const last=d.versions.flatMap((v,i)=>read(code(d.id,i),[]).filter(n=>!n.hidden).map(n=>({v:i+1,p:n.page||v.start||1,date:n.created||0}))).sort((a,b)=>b.date-a.date)[0];
 return last?{v:last.v,p:last.p,notes:'mine'}:resumeLink(d)
}
function tile(d,p={},hit=''){
 const resume=!Object.keys(p).length?resumeLink(d):{};
 if(resume.v)p=resume;
 const v=d.versions[+p.v-1||0],many=d.versions.filter((_,i)=>!hiddenVersion21(d,i)).length;
 let locked=d.locked;
 const n=(d.members21||[d]).reduce((m,x)=>m+x.versions.reduce((n,v,i)=>n+(+v.notes||0)+read(code(x.id,i),[]).filter(z=>!z.hidden).length,0),0);
 let rec=h('a',{class:'record','data-id':d.id,href:slug(d.id,p)},cover(d,v),h('div',{},h('h3',{},rankButton60(d.id),d.title),
 h('p',{},publine(d)),hit?h('p',{class:'excerpt'},hit):null,
 h('div',{class:'badges'},vals([d.kind,resume.p&&v.count>1?'续读 · 第 '+resume.p+' 页':'',many>1?(d.id==='a298'?many+' 册':many+' 个版本'):'',d.zotero?'Zotero':'',n?n+' 条批注':'',v?.translated?'中译 '+v.translated+' 页':'',v?.arriving?(v.text?'文字版 · 原页传输中':'原页传输中'):v?.waiting&&v?.text?'文字版':d.public?'公开原件':'']).map((t,i)=>h('span',{},!i&&t===d.kind?window.wbGlyph?.({'总谱':'music','缩谱':'music','手稿':'pen','著作':'guide','工具书':'guide','笔记':'note','学位论文':'progress'}[t]||'doc'):null,t)))),h('span',{class:'rec-side88'},citeButton88(d,{v,page:resume.p||+p.p||null,pageLabel:resume.p?'第 '+resume.p+' 页':''}),h('span',{class:'arrow','aria-hidden':'true'},locked?'私有':'阅读 ›')));
 if(d.id==='a298'&&!hit&&d.versions.length===11){
  const book=h('div',{class:'folio-set'},rec,h('nav',{class:'parts','aria-label':'手稿分册'},d.versions.map((x,i)=>link('第 '+(i+1)+' 册',slug(d.id,{v:i+1})))));
  return book
 }
 return rec
}

function groveFold(s){
 return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[‘’'ʻʼ`]/g,'').toLowerCase();
}
const groveCards=new Map();
function groveCardJson(name){
 return hold24(fetch('grove-cards/'+name+'.json',{credentials:'omit'}).then(r=>r.ok?r.json():{}).catch(()=>{groveCards.delete(name);groveLetters.delete(name);return {}})) // 断网时没取到的不记住，下次再取
}
function loadGroveCards(L){
 if(!groveCards.has(L))groveCards.set(L,groveCardJson(L).catch(()=>({})));
 return groveCards.get(L)
}
function groveCardFold(c){
 if(!c)return '';
 return [c.cat,c.gen,c.nat,c.life,c.era,c.genre,c.bio].filter(Boolean).join(' ')
}
function loadGroveIdx(){
 if(!window._groveIdx96){
  const pIdx=fetch('grove-index.json?v=1',{credentials:'omit'}).then(r=>{
   if(!r.ok)throw new Error('HTTP '+r.status);
   return r.json();
  });
  const pZh=fetch('grove-zh.json?v=1',{credentials:'omit'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
  window._groveIdx96=hold24(Promise.all([pIdx,pZh])).then(async ([data,zhMap])=>{
   const letters=Object.keys(data.vols||{}).sort();
   const cardMaps=await Promise.all(letters.map(L=>loadGroveCards(L)));
   const all=[];
   let zhCount=0;
   letters.forEach((L,li)=>{
    const rows=data.vols[L];
    const zRows=Array.isArray(zhMap?.[L])?zhMap[L]:[];
    const cm=cardMaps[li]||{};
    for(let i=0;i<rows.length;i++){
     const title=String(rows[i][0]||''), page=+rows[i][1]||1;
     const zh=String(zRows[i]||'').trim();
     const c=cm[String(i)]||null;
     if(zh)zhCount++;
     const cf=groveCardFold(c);
     all.push({L,i,t:title,z:zh,p:page,c,k:groveFold(title+(zh?' '+zh:'')+(cf?' '+cf:''))});
    }
   });
   data._all=all;
   data._zhCount=zhCount;
   return data;
  }).catch(e=>{window._groveIdx96=null;throw e;});
 }
 return window._groveIdx96;
}
const groveLetters=new Map();
function groveJson(name){
 return hold24(fetch('grove/'+name+'.json',{credentials:'omit',priority:'high'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}))
}
function loadGroveLetter(L){
 if(!groveLetters.has(L))groveLetters.set(L,Promise.all([groveJson(L),loadGroveCards(L)]).then(([rows,cm])=>rows.map(([t,p,z=''],i)=>{const c=cm?.[String(i)]||null,cf=groveCardFold(c);return {L,i,t,z,p:+p||1,c,k:groveFold(t+(z?' '+z:'')+(cf?' '+cf:''))}})).catch(e=>{groveLetters.delete(L);throw e}));
 return groveLetters.get(L)
}
function viewGroveIndex(docs){
 const live=new Map();
 for(const d of docs){
  const m=String(d?.id||'').match(/^z-grove-vol-([a-z])$/i);
  if(m)live.set(m[1].toUpperCase(),d);
 }
 const liveLetters=[...live.keys()].sort();
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
 let activeL=liveLetters.length?liveLetters[0]:'A';
 let onlyLive=false, onlyImg=false, filterCat='all', filterEra='all', limit=180, raf=0, turn=0;
 const data={letters:{},all:null};

 const wrap=h('div',{class:'gv-wrap'});
 const meta=h('div',{class:'gv-meta'},'正在读取词条目录…');
 const head=h('header',{class:'gv-head'},
  h('div',{class:'gv-title'},
   h('h2',{},'新格洛夫音乐与音乐家辞典'),
   h('em',{},'The New Grove Dictionary of Music & Musicians')
  ),
  meta
 );

 const searchSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 searchSvg.setAttribute('viewBox','0 0 24 24');
 searchSvg.setAttribute('fill','none');
 searchSvg.setAttribute('stroke','currentColor');
 searchSvg.setAttribute('stroke-width','1.8');
 searchSvg.setAttribute('aria-hidden','true');
 const sc=document.createElementNS('http://www.w3.org/2000/svg','circle');
 sc.setAttribute('cx','11');sc.setAttribute('cy','11');sc.setAttribute('r','7');
 const sl=document.createElementNS('http://www.w3.org/2000/svg','path');
 sl.setAttribute('d','M16.5 16.5 21 21');
 searchSvg.append(sc,sl);

 const qInput=h('input',{type:'search',placeholder:'中英检索：阿巴多 / Busoni / 巴洛克 意大利 / 女 作曲家 / 奏鸣曲…','aria-label':'检索格洛夫词条'});
 const qClear=h('button',{type:'button',class:'gv-clear',hidden:true,'aria-label':'清空检索'},'×');
 const chkLive=h('input',{type:'checkbox'});
 const chkImg=h('input',{type:'checkbox'});
 const hitsEl=h('span',{class:'gv-hits'});
 const controls=h('div',{class:'gv-controls'},
  h('div',{class:'gv-search'},searchSvg,qInput,qClear),
  h('div',{class:'gv-filter-row'},
   h('label',{class:'gv-toggle'},chkImg,'有肖像'),
   h('label',{class:'gv-toggle'},chkLive,'仅看已上线'),
   hitsEl
  )
 );

 const CATS=['all','人物','乐器','体裁','术语','作品','地区','机构'];
 const ERAS=['all','古代与中世纪','文艺复兴','巴洛克','古典主义','浪漫主义','20世纪','当代','跨时代'];
 const catBtns=h('div',{class:'gv-cat-tabs',role:'group','aria-label':'按词条类型筛选'},
  CATS.map((ck,ci)=>h('button',{type:'button','aria-pressed':String(ci===0),onclick:e=>{
   filterCat=ck;
   for(const b of catBtns.children)b.setAttribute('aria-pressed',String(b===e.currentTarget));
   limit=180;render();
  }},ck==='all'?'全部类型':ck))
 );
 const eraSel=h('select',{class:'gv-era-sel','aria-label':'按音乐时代筛选',onchange:()=>{filterEra=eraSel.value;limit=180;render();}},
  ERAS.map(ek=>h('option',{value:ek},ek==='all'?'全部时代':ek))
 );
 const facets=h('div',{class:'gv-facets'},catBtns,eraSel);

 const azRow=h('nav',{class:'gv-az','aria-label':'按首字母浏览'});
 const azBtns=new Map();
 const mkAzBtn=(key,label,cls='')=>{
  const b=h('button',{type:'button',class:(cls+(live.has(key)?' has-vol':'')).trim(),'aria-pressed':'false'},label);
  b.addEventListener('click',()=>{
   activeL=key;
   limit=180;
   if(qInput.value.trim()){qInput.value='';qClear.hidden=true;}
   render();
  });
  azBtns.set(key,b);
  return b;
 };
 azRow.append(mkAzBtn('ALL','全部','is-all'));
 for(const L of alphabet)azRow.append(mkAzBtn(L,L));

 const volStrip=h('div',{class:'gv-vols'});
 if(liveLetters.length){
  volStrip.append(h('span',{class:'gv-vols-lbl'},'已上线分卷：'));
  for(const L of liveLetters){
   const d=live.get(L), pgCount=+(d.versions?.[0]?.count)||0;
   volStrip.append(h('a',{class:'gv-vol-link',href:slug(d.id,{v:1,p:1}),title:d.subtitle||d.title},
    h('b',{},L),pgCount?pgCount+'p':''
   ));
  }
 }

 const body=h('div',{class:'gv-groups'},h('div',{class:'gv-state'},'正在加载词条…'));
 const moreBar=h('div',{class:'gv-more'});
 wrap.append(head,controls,facets,azRow,volStrip,body,moreBar);

 function markTitle(text,rawTerms){
  if(!rawTerms.length)return text;
  const esc=rawTerms.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).filter(Boolean);
  if(!esc.length)return text;
  const re=new RegExp('('+esc.join('|')+')','ig');
  const frag=document.createDocumentFragment();
  text.split(re).forEach((pt,i)=>frag.append(i%2?h('mark',{},pt):pt));
  return frag;
 }

 function groupKeyOf(item,searching){
  if(searching||activeL==='ALL')return item.L;
  // 按辞典的排法归组：Mc 当 Mac，St 当 Saint，& 当 and；序号 (i)(ii) 不算字母
  const letters=groveFold(item.t.replace(/^M(?:c|['’‘])(?=[A-Z])/,'Mac').replace(/^St\.?(?=\s)/,'Saint')).replace(/ø/g,'o').replace(/[đð]/g,'d').replace(/ł/g,'l').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/\([ivx]+\)/g,'').replace(/&/g,'and').replace(/[^a-z]/g,'');
  return letters?letters[0].toUpperCase()+(letters[1]||''):item.L;
 }

 // One letter needs only its own file; searching or browsing everything needs the full index.
 async function render(){
  const mine=++turn, whole=!!qInput.value.trim()||activeL==='ALL';
  let rows=whole?data.all:data.letters[activeL];
  if(!rows){
   body.replaceChildren(h('div',{class:'gv-state'},'正在加载词条…'));
   moreBar.replaceChildren();hitsEl.textContent='';
   for(const [k,b] of azBtns)b.setAttribute('aria-pressed',String(!qInput.value.trim()&&k===activeL));
   try{
    if(whole)rows=data.all=(await loadGroveIdx())._all;
    else{const L=activeL,own=await loadGroveLetter(L),head=x=>/^[BS]/.test(x.t)?x.t[0]:'';
     // Z 卷原书末尾收着 Buus–Byzantios、Szulc–Szymanowski，按字母翻时归回 B 和 S
     rows=data.letters[L]=L==='Z'?own.filter(x=>!head(x)):L==='B'||L==='S'?own.concat((await loadGroveLetter('Z').catch(()=>[])).filter(x=>head(x)===L)):own}
   }catch{
    if(mine===turn)body.replaceChildren(h('div',{class:'gv-state'},'未能读取词条索引，请刷新页面重试。'));
    return
   }
   if(mine!==turn)return;
  }
  const rawQ=qInput.value.trim();
  const foldTerms=rawQ?groveFold(rawQ).split(/\s+/).filter(Boolean):[];
  const rawTerms=rawQ?rawQ.split(/\s+/).filter(Boolean):[];
  const searching=foldTerms.length>0;

  for(const [k,b] of azBtns){
   b.setAttribute('aria-pressed',String(!searching&&k===activeL));
  }

  let pool=rows;
  if(onlyLive)pool=pool.filter(x=>live.has(x.L));
  if(onlyImg)pool=pool.filter(x=>!!x.c?.img);
  if(filterCat!=='all')pool=pool.filter(x=>x.c?.cat===filterCat);
  if(filterEra!=='all')pool=pool.filter(x=>x.c?.era===filterEra);
  if(searching){
   pool=pool.filter(x=>foldTerms.every(t=>x.k.includes(t)));
  }

  hitsEl.textContent=(searching||filterCat!=='all'||filterEra!=='all'||onlyImg?'找到 ':'共 ')+pool.length.toLocaleString('en-US')+' 篇';
  const shown=pool.slice(0,limit);
  if(!shown.length){
   body.replaceChildren(h('div',{class:'gv-state'},
    searching||filterCat!=='all'||filterEra!=='all'||onlyImg?'没有找到符合当前条件的词条，可以放宽筛选条件或缩短关键词。':'该字母卷暂无可显示词条。'
   ));
   moreBar.replaceChildren();
   return;
  }

  const groups=[],byKey=new Map();
  for(const item of shown){
   const gk=groupKeyOf(item,searching);let cur=byKey.get(gk);
   if(!cur){cur={key:gk,items:[]};byKey.set(gk,cur);groups.push(cur)}
   cur.items.push(item);
  }

  const frag=document.createDocumentFragment();
  for(const g of groups){
   const grid=h('div',{class:'gv-grid'});
   for(const item of g.items){
    const doc=live.get(item.L), c=item.c;
    const labelText=doc?((searching||activeL==='ALL'?item.L+' · ':'')+'p.'+item.p):(item.L+' · 待译');
    const subParts=c?[c.nat,c.life,c.era,c.genre||c.cat].filter(Boolean):[];
    const subText=subParts.slice(0,3).join(' · ');
    const thumb=c?.img?h('img',{class:'gv-thumb',src:c.img,alt:'',loading:'lazy',decoding:'async',referrerpolicy:'no-referrer',onerror:e=>e.currentTarget.remove()}):null;
    const txtNode=item.z
     ?h('span',{class:'gv-item-bi'},
       h('span',{class:'gv-item-zh'},markTitle(item.z,rawTerms)),
       h('span',{class:'gv-item-en'},markTitle(item.t,rawTerms)),
       subText?h('span',{class:'gv-item-sub'},markTitle(subText,rawTerms)):null
      )
     :h('span',{class:'gv-item-bi'},
       h('span',{class:'gv-item-t'},markTitle(item.t,rawTerms)),
       subText?h('span',{class:'gv-item-sub'},markTitle(subText,rawTerms)):null
      );
    const tipParts=[(item.z?item.z+' · ':'')+item.t, c?.bio||'', doc?(item.L+' 卷第 '+item.p+' 页'):(item.L+' 卷待译')].filter(Boolean);
    if(doc){
     grid.append(h('a',{class:'gv-item is-bi'+(thumb?' has-img':''),href:slug(doc.id,{v:1,p:item.p,entry:item.t,...(item.z?{ez:item.z}:{})}),title:tipParts.join('\n')},
      thumb,
      txtNode,
      h('span',{class:'gv-item-p'},labelText)
     ));
    }else{
     grid.append(h('span',{class:'gv-item is-pending is-bi'+(thumb?' has-img':''),title:tipParts.join('\n')},
      thumb,
      txtNode,
      h('span',{class:'gv-item-p'},labelText)
     ));
    }
   }
   frag.append(h('section',{class:'gv-group'},
    h('div',{class:'gv-gh'},h('b',{},g.key),h('span',{},g.items.length+' 篇')),
    grid
   ));
  }
  body.replaceChildren(frag);

  moreBar.replaceChildren();
  const rem=pool.length-shown.length;
  if(rem>0){
   const bMore=h('button',{type:'button'},'继续展开 240 篇（剩 '+rem.toLocaleString('en-US')+' 篇）');
   bMore.onclick=()=>{limit+=240;render();};
   moreBar.append(bMore);
   if(rem<=1500){
    const bAll=h('button',{type:'button'},'一次展开全部');
    bAll.onclick=()=>{limit=pool.length;render();};
    moreBar.append(bAll);
   }
  }
 }

 qInput.addEventListener('input',()=>{
  qClear.hidden=!qInput.value;
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{limit=180;render();});
 });
 qClear.addEventListener('click',()=>{
  qInput.value='';qClear.hidden=true;limit=180;render();qInput.focus();
 });
 chkLive.addEventListener('change',()=>{
  onlyLive=chkLive.checked;limit=180;render();
 });
 chkImg.addEventListener('change',()=>{
  onlyImg=chkImg.checked;limit=180;render();
 });

 Promise.all([groveJson('meta'),groveCardJson('meta')]).then(([d,cm])=>{
  meta.replaceChildren('共 ',h('b',{},d.total.toLocaleString('en-US')),' 篇',cm?.images?' · 肖像 '+cm.images.toLocaleString('en-US'):'',' · 已上线 ',h('b',{},liveLetters.length),' / 26 卷');
  for(const L of alphabet){
   const b=azBtns.get(L), cnt=d.counts[L]||0;
   if(b)b.title=L+' 卷 · '+cnt.toLocaleString('en-US')+' 篇'+(live.has(L)?'（已上线，点击直达）':'（待译）');
  }
 }).catch(()=>{meta.textContent=''});
 // The first letter shows at once; the full index for searching follows while the page is being read.
 render().then(()=>{if(wrap.isConnected)loadGroveIdx().catch(()=>{})});

 return wrap;
}
// Only facts the entry states itself: years from its opening parenthesis, then the phrase that follows it.
// A clause that gives more than one possible year yields nothing.
function extractGroveMeta(text){
 const m=String(text||'').trim().slice(0,420).match(/^[（(]([^）)]{3,160})[）)]\s*[。.,，]?\s*([^。；;\n]{2,60})?/);
 if(!m)return [];
 const paren=m[1];
 const B=/生于|出生|受洗|洗礼|\bb(?:ap)?\.?\b/i,D=/卒于|逝于|去世|安葬|葬于|下葬|\bd\.?\b/i;
 const parts=paren.split(/[；;]/).flatMap(x=>{
  if(!B.test(x)||!D.test(x))return [x];
  const cut=/^[^，,]*\d{3,4}\s*年[^，,]*生于/.test(x)?x.search(/[，,][^，,]*\d{3,4}\s*年[^，,]*卒于/):x.search(/[，,]\s*(?:卒于|\bd\.?\b)/i);
  return cut>0?[x.slice(0,cut),x.slice(cut+1)]:[]
 });
 const year=re=>{
  const part=parts.find(x=>re.test(x));if(!part||/世纪|century/i.test(part)||/\d{3,4}\s*年?\s*(?:[/／]\s*\d{2,4}(?!\s*[月日])|或|[—–-]\s*\d)/.test(part))return '';
  const all=[...part.matchAll(/(约|大约|不早于|不晚于|c\.?|[?？])?\s*(\d{3,4})(?=\s*年|\s*[?？]|\s*$|[，,\s;；)])/gi)],y=all[0];
  if(!y||new Set(all.map(x=>x[2])).size>1)return '';
  const tail=part.slice(y.index+y[0].length).match(/^\s*年?(?:\d{1,2}月)?(?:\d{1,2}日)?(?:之|以)?([前后])/);
  const pre=y[1]?y[1].replace(/大约|c\.?/i,'约').replace('?','？')+' ':'';
  return pre+y[2]+(tail?tail[1]:'')+(/受洗|洗礼|\bbap\.?\b/i.test(part)?' 受洗':'')
 };
 const facts=[],born=year(B),died=year(D);
 if(born&&died)facts.push(born+'–'+died);
 else if(born)facts.push('生于 '+born);
 else if(died)facts.push('卒于 '+died);
 else{
  const fl=paren.match(/(?:活跃于|\bfl\.?\b)\s*(?:(?:约|c\.?)\s*)?(\d{3,4}(?:\s*[—–-]\s*(?:(?:约|c\.?)\s*)?\d{2,4})?)/i);
  if(fl)facts.push('活跃于 '+fl[1].replace(/\s+/g,''));
 }
 const who=(m[2]||'').split(/[，,]/)[0].trim();
 if((B.test(paren)||D.test(paren)||/活跃|\bfl\.?\b/i.test(paren))&&who.length<=26&&/(?:家|手|师|者|人|商|音|员|长|乐队|诗人)$/.test(who))facts.push(who);
 return facts
}
function decorateGroveZh(zhBox,detail,targetEn,targetZh,doc,pg=0,rawEn=''){
 if(!zhBox||!/^z-grove-vol-([a-z])$/i.test(String(doc?.id||'')))return;
 const nodes=[...zhBox.children].filter(el=>el.classList?.contains('line49'));
 if(!nodes.length)return;
 const cleanName=s=>String(s||'').trim().replace(/^【词条】/,'').replace(/[【】]/g,'').replace(/^[[]|[\]]$/g,'').replace(/[（(]续[）)]|\(cont\.?\)/gi,'').trim();
 const fold=s=>groveFold(String(s||'')).replace(/[^a-z0-9\u4e00-\u9fff]+/g,' ').trim();
 const enHeadSet=new Set();
 if(rawEn){
  for(const ln of String(rawEn).split(/\r?\n/)){
   const s=ln.trim();
   if(!s||s.length>140)continue;
   const bm=s.match(/^\[([^\]]{1,130})\](?:\s*\(cont\.?\))?\s*[.]?$/i);
   if(bm){const f=fold(cleanName(bm[1]));if(f)enHeadSet.add(f)}
  }
 }
 const isSubHead=s=>{
  const t=s.trim().replace(/[：:]$/,'').replace(/^【|】$/g,'');
  return /^(?:参考文献|参考书目|主要著作|著作|著作目录|作品|作品目录|作品表|生平|书目|唱片|唱片目录|文献|附录|评论|相关条目|BIBLIOGRAPHY|WORKS|WRITINGS|DISCOGRAPHY|EDITIONS|LITERATURE)$/i.test(t);
 };
 const isBibCat=t=>/^(?:概括|总论|综合|一般|一般文献|专著|生平|传记|作品|书信|信札|手稿|目录|专题|期刊|评论|歌词|脚本|歌剧台本|论文|论文与专著|其他|general|editions|catalogues|letters|librettos|essays|biography|life|works|writings|special studies|criticism|studies|monographs)$/i.test(t.trim().replace(/[：:]$/,''));
 const isWorkCat=t=>/^(?:舞台作品|舞台|管弦乐作品|管弦乐|声乐与管弦乐|声乐作品|声乐|合唱作品|合唱|室内乐与器乐|室内乐|器乐|钢琴作品|钢琴|四手联弹|双钢琴|两架钢琴|艺术歌曲|歌曲|改编曲与校订本|改编与校订|安排与版本|华彩段|论文与专著|歌剧台本|书信|stage|orchestral|vocal orchestral|choral|chamber and instrumental|piano|four hands|two pianos|songs|arrangements and editions|cadenzas|essays|librettos|letters)$/i.test(t.trim().replace(/[：:]$/,''));
 const isGhostTag=t=>/^【(?:正文|译文|原文|正文字段|词条)】$/.test(t.trim());
 const isLabel=t=>t.length>1&&t.length<=14&&/\p{Script=Han}/u.test(t)&&!/[。；？！，：:《》“”【】0-9]/.test(t);
 const isByline=t=>(t.length<=34&&/[·・]/.test(t)&&!/[。；？！，：:《》“”【】0-9]/.test(t))||(/^[A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ.\-'\s]{3,38}$/.test(t)&&/[A-Z]{2,}\s+[A-Z]{2,}/.test(t)&&!isSubHead(t));
 const isLeadLike=s=>/^[（(]\s*(?:b\.?\s|d\.?\s|bap\.?\s|fl\.?\s|生于|出生|卒于|受洗|洗礼|活跃于)/i.test(String(s||'').trim());
 const isEntryHead=(s,nextS='')=>{
  const t=s.trim();
  if(!t||t.length>140)return false;
  if(/^【(?:承|接|续)/.test(t)&&!/^【[^】]{1,80}】（续）/.test(t))return false;
  if(/^【词条】[^\n]{1,120}$/.test(t))return true;
  if(/^【(?!注|译|编|图|表|谱|例)[^】\n]{1,120}】[^。；\n]{1,60}[。.]?$/.test(t))return true;
  if(/^【.+】(?:\s*[（(]续[）)]|\s*[（(]cont\.?[）)])?\s*[。.]?$/i.test(t)&&!t.includes('\n'))return true;
  if(/^\[[^\n]{1,130}\](?:\s*[（(](?:续|cont\.?)[）)])?\s*[。.]?$/i.test(t)){
   let depth=0;
   for(let i=0;i<t.length;i++){if(t[i]==='[')depth++;else if(t[i]===']'&&!--depth)return /^(?:\s*[（(][^）)]*[）)])?\s*[。.]?$/.test(t.slice(i+1))}
  }
  if(!isSubHead(t)&&!isByline(t)&&!/^[（(]/.test(t)&&!/[。；？！：:]$/.test(t)){
   const fn=fold(cleanName(t));
   if(fn&&enHeadSet.has(fn))return true;
   if(t.length<=120&&/(?:[（(]续[）)]|\(cont\.?\))\s*[.]?$/i.test(t))return true;
   if(t.length>=2&&t.length<=90&&isLeadLike(nextS))return true;
  }
  return false;
 };
 const sections=[];
 let cur={head:'',headEl:null,els:[]};
 for(let ni=0;ni<nodes.length;ni++){
  const el=nodes[ni], t=(el.textContent||'').trim();
  if(!t){cur.els.push(el);continue;}
  let nextT='';
  for(let nj=ni+1;nj<nodes.length;nj++){const nt=(nodes[nj].textContent||'').trim();if(nt){nextT=nt;break}}
  if(isGhostTag(t)){
   el.classList.add('gv-meta-ghost');
   cur.els.push(el);
  }else if(isEntryHead(t,nextT)){
   if(cur.headEl||cur.els.some(e=>(e.textContent||'').trim()))sections.push(cur);
   el.classList.add('gv-entry-head');
   el.classList.remove('meta49','head49','title49');
   cur={head:t,headEl:el,els:[el]};
  }else if(isSubHead(t)){
   el.classList.add('gv-sub-head');
   el.classList.remove('head49','title49');
   cur.els.push(el);
  }else{
   cur.els.push(el);
  }
 }
 if(cur.headEl||cur.els.some(e=>(e.textContent||'').trim()))sections.push(cur);
 zhBox.classList.add('gv-zh-prose');

 const wantEn=fold(targetEn), wantZh=fold(targetZh);
 const matchScore=sec=>{
  const h=fold(cleanName(sec.head));
  if(!h)return 0;
  let score=0;
  if(wantZh&&(h===wantZh||h.includes(wantZh)||wantZh.includes(h)))score+=10;
  if(wantEn&&(h===wantEn||h.includes(wantEn)))score+=10;
  const zhTokens=wantZh?wantZh.split(/\s+/).filter(x=>x.length>=2):[];
  const enTokens=wantEn?wantEn.split(/\s+/).filter(x=>x.length>=3):[];
  for(const tk of zhTokens)if(h.includes(tk))score+=3;
  for(const tk of enTokens)if(h.includes(tk))score+=2;
  if(wantZh){
   const zHan=wantZh.replace(/[^\u4e00-\u9fff]/g,'');
   const hHan=h.replace(/[^\u4e00-\u9fff]/g,'');
   if(zHan.length>=2&&hHan.length>=2){
    let hit=0;
    for(let i=0;i<zHan.length-1;i++)if(hHan.includes(zHan.slice(i,i+2)))hit++;
    score+=hit*2;
   }
  }
  return score;
 };

 const hasTarget=!!(wantEn||wantZh);
 const entrySections=sections.filter(s=>s.headEl);
 let focusIdx=-1;
 if(hasTarget&&sections.length>1){
  let best=-1,bestScore=0;
  sections.forEach((sec,idx)=>{
   const sc=matchScore(sec);
   if(sc>bestScore){bestScore=sc;best=idx;}
  });
  if(best>=0&&bestScore>=3)focusIdx=best;
 }

 // The page text is addressed by character offset. Wrap and label it, never add or remove a character.
 const splitHead=el=>{
  const full=el.textContent,open=full.search(/\S/),name=cleanName(full);
  const cut=/^[《“「]/.test(name)?-1:name.search(/[，,［\[（(]/);
  const tag=full.startsWith('【词条】',open)?open+4:open;
  const fromIdx=full.indexOf(name.slice(0,2),tag),from=fromIdx>=0?fromIdx:tag,mid=cut>0?from+cut:from+name.length;
  const kind=i=>i<tag||/[【】]/.test(full[i])||(full[open]==='['&&(i===open||i===full.lastIndexOf(']')))?'gv-hd-mark':i<mid?'gv-hd-main':'gv-hd-rest';
  const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),texts=[];
  while(walk.nextNode())texts.push(walk.currentNode);
  let at=0;
  for(const node of texts){
   const str=node.data,out=[];
   for(let i=0;i<str.length;){
    const k=kind(at+i);let j=i+1;
    while(j<str.length&&kind(at+j)===k)j++;
    out.push(h('span',{class:k},str.slice(i,j)));i=j
   }
   at+=str.length;node.replaceWith(...out)
  }
  el.setAttribute('role','heading');el.setAttribute('aria-level','2');
  el.classList.toggle('is-long',name.length>18)
 };
 const names=sections.map(sec=>sec.headEl?cleanName(sec.head):'');
 const formatPipeRow=el=>{
  // Format "op. k | work title" without adding/removing a single UTF-16 character.
  const full=el.textContent||'';
  if(/^\s*op\.?\s*\|\s*k\s*$/i.test(full)){
   el.classList.add('gv-work-head');
   return;
  }
  const m=full.match(/^([ \t　]*[^|\n]{0,22}?(?:\s*\|\s*[^|\n]{1,10}?)?)([ \t　]*\|[ \t　]*)(?=\S)/);
  if(!m)return;
  const pEnd=m[1].length, sEnd=pEnd+m[2].length;
  // Detect whether any element child crosses pEnd so we can wrap [0,pEnd) in a single .gv-catno box without breaking anchors.
  const kids=[...el.childNodes];
  let at=0, crosses=false;
  for(const n of kids){
   const len=(n.textContent||'').length, end=at+len;
   if(n.nodeType!==3&&((at<pEnd&&end>pEnd)||(at<sEnd&&end>sEnd))){crosses=true;break}
   at=end;
  }
  const styleInnerPipes=str=>{
   if(!str.includes('|'))return [document.createTextNode(str)];
   const out=[];let i=0;
   for(const pm of str.matchAll(/[ \t　]*\|[ \t　]*/g)){
    if(pm.index>i)out.push(document.createTextNode(str.slice(i,pm.index)));
    out.push(h('span',{class:'gv-pipe'},pm[0]));
    i=pm.index+pm[0].length;
   }
   if(i<str.length)out.push(document.createTextNode(str.slice(i)));
   return out;
  };
  if(!crosses){
   const catBox=h('span',{class:'gv-catno'}), out=[];
   let pos=0, emittedCat=false;
   for(const n of kids){
    const len=(n.textContent||'').length, end=pos+len;
    if(end<=pEnd){
     if(n.nodeType===3)catBox.append(...styleInnerPipes(n.data));
     else catBox.append(n);
    }else if(pos>=sEnd){
     if(!emittedCat){out.push(catBox);emittedCat=true}
     out.push(n);
    }else if(n.nodeType===3){
     const str=n.data;
     const a=Math.max(0,pEnd-pos), b=Math.min(str.length,sEnd-pos);
     if(a>0)catBox.append(...styleInnerPipes(str.slice(0,a)));
     if(!emittedCat){out.push(catBox);emittedCat=true}
     if(b>a)out.push(h('span',{class:'gv-pipe'},str.slice(a,b)));
     if(b<str.length)out.push(document.createTextNode(str.slice(b)));
    }else{
     if(!emittedCat){out.push(catBox);emittedCat=true}
     out.push(n);
    }
    pos=end;
   }
   if(!emittedCat)out.push(catBox);
   el.replaceChildren(...out);
  }else{
   const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),texts=[];
   while(walk.nextNode())texts.push(walk.currentNode);
   let pos=0;
   for(const node of texts){
    const str=node.data,end=pos+str.length;
    if(pos>=sEnd)break;
    const cuts=[0];
    if(pEnd>pos&&pEnd<end)cuts.push(pEnd-pos);
    if(sEnd>pos&&sEnd<end)cuts.push(sEnd-pos);
    cuts.push(str.length);
    const out=[];
    for(let i=0;i<cuts.length-1;i++){
     const a=cuts[i],b=cuts[i+1],seg=str.slice(a,b),gPos=pos+a;
     if(!seg)continue;
     if(gPos<pEnd)out.push(...styleInnerPipes(seg).map(x=>x.nodeType===3?h('span',{class:'gv-catno-inline'},x):x));
     else if(gPos<sEnd)out.push(h('span',{class:'gv-pipe'},seg));
     else out.push(document.createTextNode(seg));
    }
    pos=end;node.replaceWith(...out);
   }
  }
  el.classList.add('gv-work-row');
 };
 sections.forEach((sec,idx)=>{
  if(!sec.headEl)return;
  splitHead(sec.headEl);
  if(targetEn&&(idx===focusIdx||sections.length===1))sec.headEl.dataset.en=targetEn;
  let listing=false,books=false,lead=null;
  const body=sec.els.filter(el=>el!==sec.headEl&&(el.textContent||'').trim());
  // Pre-detect continuation pages of WORKS / WRITINGS / BIBLIOGRAPHY (no gv-sub-head at top of page)
  const headSlice=[];
  for(const el of body){
   if(el.classList.contains('gv-meta-ghost'))continue;
   if(el.classList.contains('gv-sub-head'))break;
   headSlice.push(el.textContent.trim());
   if(headSlice.length>=8)break;
  }
  const pipeHits=headSlice.filter(t=>/^\s*[^|\n]{0,22}\|\s*\S/.test(t)&&!/^\s*op\.?\s*\|\s*k\s*$/i.test(t)).length;
  const workCatHits=headSlice.filter(t=>isWorkCat(t)).length;
  const colWorkHits=headSlice.filter(t=>/^[\u4e00-\u9fffA-Za-z·.\s]{2,18}[:：]\s*\S/.test(t)&&/[；;]|(?:op\.|K\.|BWV|D\.|奏鸣曲|协奏曲|交响曲|前奏曲|练习曲|序曲|圆舞曲|变奏曲)/i.test(t)).length;
  const bibHits=headSlice.filter(t=>/(?:编[:：]|载于《|博士论文|［[^］]*专号］|第\d+[–-]\d+页|（[^）]{2,18}，\s*(?:约\s*)?1[5-9]\d{2})/.test(t)).length;
  if(pipeHits>=2||(pipeHits>=1&&workCatHits>=1)||colWorkHits>=3){listing=true;books=false}
  else if(bibHits>=2){listing=true;books=true}
  for(const el of body){
   const t=el.textContent.trim();
   if(el.classList.contains('gv-meta-ghost'))continue;
   if(el.classList.contains('gv-sub-head')){listing=true;books=/参考|书目|文献|BIBLIO|LITERATURE/i.test(t);continue}
   if(el===body.at(-1)&&el!==body[0]&&isByline(t)){el.classList.add('gv-byline');continue}
   if(listing){
    const hasPipe=/^\s*[^|\n]{0,22}\|\s*\S/.test(t);
    const asCat=!hasPipe&&(books?isBibCat(t):(isWorkCat(t)||(isLabel(t)&&!/^(?:手稿|部分|全部|均|所有|参见|见|主题索引|除另行)/.test(t))));
    el.classList.add(asCat?'gv-cat':'gv-list');
    if(asCat)el.classList.remove('head49','para49');
    if(!asCat&&!books&&hasPipe)formatPipeRow(el);
   }
   else lead??=el
  }
  const facts=lead?extractGroveMeta(lead.textContent):[];
  if(lead)lead.classList.add('gv-lead');
  if(facts.length)sec.headEl.dataset.facts=facts.join(' · ')
 });

 const sheet=h('div',{class:'gv-sheet'});
 zhBox.replaceWith(sheet);
 const dossierBox=h('aside',{class:'gv-dossier',hidden:true,'aria-label':'词条基本信息'});
 sheet.append(dossierBox,zhBox);

 const volLetter=String(doc?.id||'').match(/^z-grove-vol-([a-z])$/i)?.[1]?.toUpperCase()||'';
 let dossierToken=0;
 const parseLeadFacts=leadTxt=>{
  const out={};
  const s=String(leadTxt||'').trim().slice(0,460);
  if(!s)return out;
  const m=s.match(/^[（(]([^）)]{3,180})[）)]\s*[。.,，]?\s*(.*)/s);
  if(m){
   const paren=m[1], rest=(m[2]||'').trim(), after=rest.split(/[。；;\n]/)[0].split(/[，,]/)[0].trim();
   const ef=extractGroveMeta(s);
   if(ef[0]&&/\d{3,4}/.test(ef[0]))out.life=ef[0].replace(/\s+/g,'');
   else{
    const yrM=paren.match(/(活跃于\s*(?:约\s*)?\d{3,4}(?:\s*[—–-]\s*(?:约\s*)?\d{2,4})?|\d{3,4}\s*[—–-]\s*\d{3,4})/);
    if(yrM)out.life=yrM[1].replace(/\s+/g,'');
   }
   const born=bornAt(paren);if(born)out.place=born;
   const natM=after.match(/^(意大利|德国|德意志|奥地利|法国|英国|英格兰|苏格兰|威尔士|爱尔兰|美国|俄国|俄罗斯|苏联|波兰|捷克|波希米亚|摩拉维亚|斯洛伐克|匈牙利|西班牙|葡萄牙|荷兰|尼德兰|比利时|佛兰德|瑞士|瑞典|挪威|丹麦|芬兰|冰岛|希腊|罗马尼亚|保加利亚|塞尔维亚|克罗地亚|乌克兰|立陶宛|拉脱维亚|爱沙尼亚|土耳其|以色列|犹太|日本|中国|韩国|朝鲜|印度|菲律宾|越南|印尼|泰国|伊朗|埃及|加拿大|澳大利亚|新西兰|巴西|阿根廷|墨西哥|智利|古巴|哥伦比亚|委内瑞拉|南非)(?:裔[\u4e00-\u9fff]{1,4})?/);
   if(natM){
    out.nat=natM[0];
    const role=after.slice(natM[0].length).replace(/^[的、，,\s]+/,'').trim();
    if(role&&role.length<=22&&/(?:家|手|师|者|人|商|音|员|长|乐队|诗人|家族|学派|团体)$/.test(role))out.genre=role;
   }else if(after&&after.length<=22&&/(?:家|手|师|者|人|商|音|员|长|乐队|诗人|家族|学派|团体)$/.test(after)){
    out.genre=after;
   }
   const bioCand=rest.replace(/\s+/g,' ').trim();
   if(bioCand.length>=12){
    const sents=bioCand.match(/[^。！？]+[。！？]?/g)||[];
    let b='';
    for(const st of sents){
     if(b&&(b.length+st.length>95))break;
     b+=st;
     if(b.length>=38)break;
    }
    if(b.length>=10)out.bio=b.length>105?b.slice(0,102)+'…':b;
   }
  }else if(s.length>=18){
   const sents=s.replace(/\s+/g,' ').match(/[^。！？]+[。！？]?/g)||[];
   let b='';
   for(const st of sents){if(b&&(b.length+st.length>95))break;b+=st;if(b.length>=36)break}
   if(b.length>=12)out.bio=b.length>105?b.slice(0,102)+'…':b;
  }
  return out;
 };
 // 出生地：日期写在地名前面、后面都认；“大约”“不早于”、月份不算地名
 const bornAt=paren=>{
  const seg=paren.split(/[；;]|[，,]\s*(?=卒于|逝于|\bd\.?\s)/).find(x=>/生于|出生在|\bb\.?\s/.test(x));
  if(!seg)return '';
  const zh=seg.match(/(?:生于|出生在)([^]*)$/),raw=zh?zh[1]:seg.replace(/^[^]*?\bb\.?\s+/,'');
  const place=raw
   .replace(/(?:大约|约|不早于|不晚于|可能|\bc\.?)?\s*\d{3,4}\s*(?:[/／—–-]\s*\d{1,4}\s*)?年?(?:\s*\d{1,2}\s*月)?(?:\s*\d{1,2}\s*日)?(?:左右|前后|之前|以前|之后|以后|前|后)?/g,'，')
   .replace(/\d{1,2}\s*世纪[^，,]*/g,'，').replace(/\d{1,2}\s*月(?:\s*\d{1,2}\s*日)?/g,'，')
   .replace(/\b(?:\d{1,2}\s+)?(?:Jan|Feb|March|April|May|June|July|Aug|Sept|Oct|Nov|Dec)[a-z]*\b\.?(?:\s*\d{1,2}\b)?/g,'，')
   .split(/[，,（(。]/).map(x=>x.replace(/[?？\s的之]+$/,'').trim()).find(Boolean)||'';
  return place.length>=2&&place.length<=24&&!/\d|不详|未知|不明|世纪|大约|不早于|不晚于|可能|\?|？/.test(place)?place:''
 };
 // 目录里没标时代的，按这个人的盛年推：出生加 35 年，只有卒年就往前退，写“活跃于”的直接用
 const inferEra=lifeStr=>{
  const s=String(lifeStr||''),m=s.match(/(\d{3,4})/);
  if(!m)return '';
  const y=parseInt(m[1],10)+(/活跃|fl/i.test(s)?0:/^\s*(?:卒于|[—–-]|d\b)/i.test(s)?-20:35);
  if(y<1415)return '古代与中世纪';
  if(y<1600)return '文艺复兴';
  if(y<1749)return '巴洛克';
  if(y<1820)return '古典主义';
  if(y<1900)return '浪漫主义';
  if(y<1980)return '20世纪';
  return '当代';
 };
 // The entry an untitled page continues: the last one starting before it (or on it, when the page has no heading).
 const coverRow=(rows,pageNum,strict)=>{let best=null;for(const r of rows){if((strict?r.p<pageNum:r.p<=pageNum)&&(!best||r.p>=best.p))best=r}return best};
 const updateDossier=(enHint,zhHint,leadTxt='',pageNum=0,cover='')=>{
  const tok=++dossierToken;
  const hints=[...new Set([fold(cleanName(enHint)),fold(cleanName(zhHint))].filter(Boolean))];
  if(!volLetter||(!hints.length&&!(cover&&pageNum))){dossierBox.hidden=true;dossierBox.replaceChildren();return}
  loadGroveLetter(volLetter).then(rows=>{
   if(tok!==dossierToken||!dossierBox.isConnected)return;
   let best=null, bestSc=0;
   for(const r of hints.length?rows:[]){
    if(!r.c)continue;
    const rt=fold(cleanName(r.t)), rz=fold(cleanName(r.z));
    let nameSc=0;
    for(const ht of hints){
     if(rt===ht||(rz&&rz===ht)){nameSc=Math.max(nameSc,30);continue}
     if(ht.length>=3&&(rt.startsWith(ht+' ')||ht.startsWith(rt+' ')||(rz&&(rz.startsWith(ht)||ht.startsWith(rz))))){nameSc=Math.max(nameSc,16);continue}
     if(ht.length>=2&&((rz&&(rz.includes(ht)||ht.includes(rz)))||(rt&&ht.length>=4&&(rt.includes(ht)||ht.includes(rt))))){nameSc=Math.max(nameSc,9)}
    }
    if(nameSc<9)continue;
    if(hints.length>1&&hints.includes(rt)&&rz&&hints.includes(rz))nameSc+=4; // 同页两条译名相同时，原文名也对上的才是它
    const pageBonus=pageNum?(r.p===pageNum?25:Math.abs(r.p-pageNum)<=1?10:0):0;
    const sc=nameSc+pageBonus;
    if(sc>bestSc){bestSc=sc;best=r;}
   }
   let isCont=false;
   if(bestSc<9&&cover&&pageNum){best=coverRow(rows,pageNum,cover==='strict');bestSc=best?9:0;isCont=!!best&&best.p<pageNum}
   if(!best&&!hints.length){dossierBox.hidden=true;dossierBox.replaceChildren();return}
   const c=(bestSc>=9?best?.c:null)||{};
   const lf=isCont?{}:parseLeadFacts(leadTxt);
   const name=String(best?.z||best?.t||zhHint||enHint||'').replace(/[。.]$/,'');
   const enRaw=String(best?.t||enHint||'').replace(/[。.]$/,'');
   const showEn=enRaw&&fold(enRaw)!==fold(name);
   const img=c.img||'', cap=c.imgCap||'';
   const hasRange=v=>/\d{3,4}\s*[—–-]\s*\d{2,4}/.test(String(v||''));
   const life=hasRange(c.life)&&!hasRange(lf.life)?c.life:(lf.life||c.life||'');
   const nat=c.nat||lf.nat||'';
   const person=!c.cat||c.cat==='人物'||c.cat==='其他';
   const place=person?lf.place||'':'';
   const era=c.era||(person?inferEra(life):'');
   const gen=c.gen||'';
   const rawGenre=c.genre||'';
   const cleanRawGenre=(rawGenre&&rawGenre!=='音乐家'&&rawGenre!=='人物'&&rawGenre!=='未知')?rawGenre:'';
   const genre=cleanRawGenre||lf.genre||(rawGenre==='音乐家'?rawGenre:'');
   const bio=c.bio||lf.bio||'';
   const cat=c.cat&&c.cat!=='其他'?c.cat:'';
   const nextP=best&&rows[best.i+1]?.p;
   const spanText=best?(nextP&&nextP>best.p?`第 ${best.p}–${nextP} 页`:`第 ${best.p} 页`):(pageNum?`第 ${pageNum} 页`:'');
   const kickerText=isCont&&name?`续 · ${name}　·　${volLetter} 卷 ${spanText}`:`新格洛夫辞典 · ${volLetter} 卷${spanText?' · '+spanText:''}`;
   const fields=[
    ['分类',cat],
    ['性别',gen],
    ['国籍',nat],
    ['生卒',life],
    ['出生地',place],
    ['时代',era],
    ['代表体裁',genre],
   ].filter(([,v])=>v);
   const hiImg=img?img.replace(/\/330px-/,'/500px-'):'';
   const imgTag=img?h('img',{
    src:hiImg,alt:cap||name,decoding:'async',referrerpolicy:'no-referrer',
    onerror:e=>{
     const el=e.currentTarget;
     if(hiImg!==img&&!el.dataset.fb){el.dataset.fb='1';el.src=img;return}
     const fig=el.closest('figure');fig?.remove();dossierBox.classList.add('no-img');
    }
   }):null;
   const imgEl=imgTag?h('figure',{class:'gv-d-fig'},imgTag,cap?h('figcaption',{},cap):null):null;
   const infoParts=[
    h('p',{class:'gv-d-kicker'},kickerText),
    name?h('h3',{class:'gv-d-name'},name):null,
    showEn?h('p',{class:'gv-d-en'},enRaw):null,
    fields.length?h('dl',{class:'gv-d-grid'},fields.map(([k,v])=>h('div',{},h('dt',{},k),h('dd',{},v)))):null,
    bio?h('p',{class:'gv-d-bio'},bio):null,
   ].filter(Boolean);
   const infoEl=infoParts.length?h('div',{class:'gv-d-info'},...infoParts):null;
   const parts=[imgEl,infoEl].filter(Boolean);
   if(!parts.length){dossierBox.hidden=true;dossierBox.replaceChildren();return}
   dossierBox.classList.toggle('no-img',!imgEl);
   dossierBox.replaceChildren(...parts);
   dossierBox.hidden=false;
  }).catch(()=>{});
 };

 const leadOfSec=idx=>{
  const sec=sections[idx];
  if(!sec)return '';
  const el=sec.els.find(e=>e.classList?.contains('gv-lead'));
  return el?el.textContent:'';
 };

 if(sections.length<2){
  zhBox.classList.toggle('gv-solo',!!entrySections.length);
  const sIdx=sections.findIndex(s=>s.headEl);
  if(entrySections.length)updateDossier(targetEn||names[sIdx]||'',targetZh||names[sIdx]||'',leadOfSec(sIdx),pg);
  else updateDossier('','','',pg,'loose');
  return
 }
 const tabs=[];
 const focus=active=>{
  sections.forEach((sec,idx)=>{for(const el of sec.els)el.classList.toggle('gv-sec-hidden',active>=0&&idx!==active)});
  zhBox.classList.toggle('gv-solo',active>=0);
  for(const [idx,b] of tabs)b.setAttribute('aria-pressed',String(idx===active));
  if(active>=0){
   const nm=names[active]||'';
   const isTgt=active===focusIdx;
   updateDossier(isTgt?(targetEn||nm):nm,isTgt?(targetZh||nm):nm,leadOfSec(active),pg);
  }else if(!sections[0]?.headEl){
   updateDossier('','','',pg,'strict');
  }else{
   updateDossier(names[0],names[0],leadOfSec(0),pg);
  }
 };
 const tab=(idx,text)=>{const b=h('button',{type:'button',onclick:()=>focus(idx)},text);tabs.push([idx,b]);return b};
 sheet.prepend(h('nav',{class:'gv-toc','aria-label':'本页词条'},tab(-1,'整页'),
  ...sections.flatMap((sec,idx)=>sec.headEl?[tab(idx,names[idx].split(/[，,［\[（(]/)[0].trim()||names[idx])]:[])));
 sections.forEach((sec,idx)=>{
  if(!sec.headEl)return;
  sec.headEl.classList.add('is-clickable');
  sec.headEl.addEventListener('click',()=>{if(getSelection().isCollapsed)focus(idx)})
 });
 focus(focusIdx)
}
function isDictDoc(doc){return /^z-(?:mgg\d?|deumm)-/i.test(String(doc?.id||''))}
function decorateDictZh(zhBox,detail,doc,pg=0,targetEn='',targetZh=''){
 const docId=String(doc?.id||'');
 if(!zhBox||!isDictDoc(doc))return;
 const isMgg=/^z-mgg\d?-/i.test(docId);
 const nodes=[...zhBox.children].filter(el=>el.classList?.contains('line49'));
 if(!nodes.length)return;
 zhBox.classList.add('dict-zh-prose');
 const isMajorHead=s=>{
  const t=s.trim().replace(/[：:]$/,'').replace(/^【|】$/g,'');
  return /^(?:WERKE|LITERATUR|DOKUMENTE|BIBLIOGRAFIA|OPERE|SCRITTI|DISCOGRAFIA|EDIZIONI|作品|作品目录|作品（[^）]{1,12}）|参考文献|文献|文献目录|档案文献|档案|书目|著作|著作目录|主要著作|唱片|唱片目录|书信|书信（[^）]{1,12}）)(?:\s*[（(][^）)]{1,18}[）)])?$/i.test(t);
 };
 const isSecHead=s=>{
  const t=s.trim();
  if(!t||t.length>36||/[=＝»《》]/.test(t)||/[。；？！]$/.test(t))return false;
  if(/\b(?:1[5-9]\d{2}|20\d{2})\b|op\.\s*\d|\b(?:KV|BWV|Hob\.)\b|博士论文|打字稿|手稿/i.test(t))return false;
  if(/^[A-Z]\.\s*[A-Z]\./.test(t))return false;
  if(/^(?:文献\s*)?(?:\d{1,2}|[IVX]{1,4})[.、．]\s*\S/.test(t)&&!/[，,].*[，,]/.test(t))return true;
  if(/^[A-Za-z][.、．]\s+[\u4e00-\u9fffA-Za-z]/.test(t)&&!/[，,。]/.test(t))return true;
  if(/^[一二三四五六七八九十]+、\S/.test(t))return true;
  return false;
 };
 const isBioLead=s=>{
  const t=s.trim();
  if(!t||/[=＝]/.test(t)||/^[（(]/.test(t))return false;
  return /^\d+\.\s*[\u4e00-\u9fffA-Za-z][^=＝]{0,36}[，,]\s*(?:\*?生于|\*\s*(?:约\s*)?\d{4}|约\d{4}年|原姓)/.test(t)||
   /^[^《=＝]{0,42}(?:出生于|生于\s*(?:约\s*)?\d{4}|卒于\s*(?:约\s*)?\d{4}|逝世于|\*\s*(?:约\s*)?\d{4})/.test(t);
 };
 const isNewEntryHead=(s,nextS)=>{
  const t=s.trim();
  if(!t||t.length>36||/[。；？！《》=＝]/.test(t)||/\b(?:1[5-9]\d{2}|20\d{2})\b/.test(t))return false;
  if(isMajorHead(t)||isSecHead(t))return false;
  return !!(nextS&&isBioLead(nextS));
 };
 const isByline=(s,inList=false,nextS='')=>{
  const t=s.trim();
  if(!t||t.length>96||/[。；？！=＝《》\d]/.test(t))return false;
  if(/^[A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ.\-'\s/]{3,80}$/.test(t)&&/[A-Z]{2,}\s+[A-Z]{2,}/.test(t)&&!isMajorHead(t))return true;
  if(/^[A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ.\-'\s/]{2,72}\s*[（(](?:文献|作品|档案|参考|Dokumente|Literatur|Werke)[^）)]{0,24}[）)]$/i.test(t))return true;
  if(inList&&t.length>=3&&t.length<=28&&/[·・]/.test(t)&&!/[，,：:（）()]/.test(t)&&(!nextS||isNewEntryHead(nextS,'')||nextS.length<=36))return true;
  return false;
 };
 const isRunningHead=(s,idx,nextS='')=>{
  const t=s.trim();
  if(idx!==0||t.length<2||t.length>34||/[。；？！，,：:=＝《》]/.test(t))return false;
  if(isMajorHead(t)||isSecHead(t)||isByline(t))return false;
  if(pg<=12&&/(?:作者|前言|目录|凡例|缩略语|编委|导言)/.test(t))return false;
  if(nextS&&isBioLead(nextS))return false;
  if(/[\u4e00-\u9fff]/.test(t)&&/(?:\b[A-Za-z]{2,}\s+){2,}[A-Za-z]{2,}$/.test(t))return false;
  if(!isMgg&&nextS&&nextS.length>=60)return false;
  return true;
 };
 const isBibLikeLine=s=>{
  const t=s.trim();
  if(!t)return false;
  if(/^[［\[]接上页[］\]]|^[=＝»]/.test(t))return true;
  return /(?:《[^》]+》.*(?:1[5-9]\d{2}|20\d{2})|载于《|博士论文|打字稿|同作者[:：]|第\d+[–-]\d+页|\bop\.\s*\d|\bHrsg\.|\bin:\s)/.test(t);
 };
 const countTopEq=str=>{
  let depth=0,cnt=0;
  for(let i=0;i<str.length;i++){
   const ch=str[i];
   if(ch==='('||ch==='（'||ch==='['||ch==='［'||ch==='【'){depth++;continue}
   if(ch===')'||ch==='）'||ch===']'||ch==='］'||ch==='】'){if(depth>0)depth--;continue}
   if(depth===0&&(ch==='='||ch==='＝'||ch==='»'||ch==='®')){
    const prev=i>0?str[i-1]:'',next=i+1<str.length?str[i+1]:'';
    if(ch==='='&&/[A-Za-z0-9]/.test(prev)&&/[A-Za-z0-9]/.test(next))continue;
    cnt++;
   }
  }
  return cnt;
 };
 const splitDictItems=(el,allowSingle)=>{
  const full=el.textContent||'';
  const startsEq=/^\s*[=＝»®]/.test(full);
  const eqCnt=countTopEq(full);
  if(!isMgg){
   if(eqCnt<2||!/[《》]|\b(?:1[5-9]\d{2}|20\d{2})\b|\bop\.\s*\d|\b(?:BIBL|Hrsg|vol|pp?)\.|载于|第\d+页/i.test(full))return false;
  }
  if(eqCnt<((allowSingle||startsEq)?1:2))return false;
  const kids=[...el.childNodes];
  let gap=null;
  if(kids.length&&kids.at(-1).nodeType===1&&kids.at(-1).classList?.contains('gap49'))gap=kids.pop();
  const items=[];
  let cur=h('span',{class:'dict-bib-item'});
  let depth=0,hasContent=false;
  const pushCur=()=>{if(cur.childNodes.length){items.push(cur);cur=h('span',{class:'dict-bib-item'});hasContent=false}};
  const cloneShell=elNode=>{
   const c=elNode.cloneNode(false);
   if(elNode._click87){c.addEventListener('click',elNode._click87);c._click87=elNode._click87}
   if(elNode._key87){c.addEventListener('keydown',elNode._key87);c._key87=elNode._key87}
   if(elNode.onclick)c.onclick=elNode.onclick;
   if(elNode.onkeydown)c.onkeydown=elNode.onkeydown;
   return c;
  };
  const feedText=(str,wrapEl=null)=>{
   let start=0,i=0;
   const emitSeg=seg=>{
    if(!seg)return;
    const nd=wrapEl?(()=>{const c=cloneShell(wrapEl);c.append(document.createTextNode(seg));return c})():document.createTextNode(seg);
    cur.append(nd);
    if(seg.trim())hasContent=true;
   };
   while(i<str.length){
    const ch=str[i];
    if(ch==='('||ch==='（'||ch==='['||ch==='［'||ch==='【'){depth++;i++;continue}
    if(ch===')'||ch==='）'||ch===']'||ch==='］'||ch==='】'){if(depth>0)depth--;i++;continue}
    if(depth===0&&(ch==='='||ch==='＝'||ch==='»'||ch==='®')){
     let wsL=i;
     while(wsL>start&&(str[wsL-1]===' '||str[wsL-1]==='\t'||str[wsL-1]==='　'))wsL--;
     let wsR=i+1;
     while(wsR<str.length&&(str[wsR]===' '||str[wsR]==='\t'||str[wsR]==='　'))wsR++;
     const prevChar=i>0?str[i-1]:'',nextChar=i+1<str.length?str[i+1]:'';
     if(ch==='='&&wsL===i&&wsR===i+1&&/[A-Za-z0-9]/.test(prevChar)&&/[A-Za-z0-9]/.test(nextChar)){i++;continue}
     if(wsL>start)emitSeg(str.slice(start,wsL));
     const sepNode=h('span',{class:'dict-eq-sep'},str.slice(wsL,wsR));
     if(hasContent){cur.append(sepNode);pushCur()}
     else{items.push(sepNode)}
     start=wsR;i=wsR;continue;
    }
    i++;
   }
   if(start<str.length)emitSeg(str.slice(start));
  };
  for(const node of kids){
   if(node.nodeType===3){feedText(node.data);continue}
   const nt=node.textContent||'';
   if(node.nodeType===1&&node.childNodes.length===1&&node.firstChild.nodeType===3&&countTopEq(nt)>0){
    feedText(nt,node);
    continue;
   }
   for(const ch of nt){
    if(ch==='('||ch==='（'||ch==='['||ch==='［'||ch==='【')depth++;
    else if((ch===')'||ch==='）'||ch===']'||ch==='］'||ch==='】')&&depth>0)depth--;
   }
   cur.append(node);
   if(nt.trim())hasContent=true;
  }
  pushCur();
  if(!items.some(x=>x.classList?.contains('dict-eq-sep')||x.querySelector?.('.dict-eq-sep')))return false;
  el.replaceChildren(...items,...(gap?[gap]:[]));
  el.classList.add('dict-bib-block');
  el.classList.remove('head49','verse49','para49');
  return true;
 };
 // Pre-detect MGG/DEUMM continuation bibliography/works pages (e.g. v740 p.721 starting directly with citations)
 let inList=false;
 if(isMgg||/^z-deumm-/i.test(docId)){
  const headLines=[];
  for(let i=0;i<nodes.length&&headLines.length<6;i++){
   const t=(nodes[i].textContent||'').trim();
   if(!t)continue;
   const nextT=(nodes[i+1]?.textContent||'').trim();
   if(i===0&&isRunningHead(t,0,nextT))continue;
   if(isMajorHead(t)||isByline(t)||isNewEntryHead(t,nextT))break;
   headLines.push(t);
  }
  if(headLines.length&&(isBibLikeLine(headLines[0])&&(headLines.length===1||/^[［\[]接上页[］\]]|^[=＝»]/.test(headLines[0])||headLines.filter(isBibLikeLine).length>=2)))inList=true;
 }
 for(let idx=0;idx<nodes.length;idx++){
  const el=nodes[idx],t=(el.textContent||'').trim();
  if(!t)continue;
  let nextT='';
  for(let j=idx+1;j<nodes.length;j++){const nt=(nodes[j].textContent||'').trim();if(nt){nextT=nt;break}}
  if(isRunningHead(t,idx,nextT)){
   el.classList.add('dict-running-head');
   el.classList.remove('head49','title49','para49');
   continue;
  }
  if(isMajorHead(t)){
   el.classList.add('gv-sub-head');
   el.classList.remove('head49','title49','para49');
   inList=true;
   continue;
  }
  if(isByline(t,inList,nextT)){
   el.classList.add('gv-byline');
   el.classList.remove('head49','title49','para49');
   inList=false;
   continue;
  }
  if(isNewEntryHead(t,nextT)){
   el.classList.add('dict-entry-head');
   el.classList.remove('head49','title49','para49');
   inList=false;
   continue;
  }
  if(isSecHead(t)){
   el.classList.add('dict-sec-head');
   el.classList.remove('head49','title49','para49');
   if(/文献|书目|专刊|书信|作品|目录|室内乐|管弦乐|声乐|钢琴|歌剧|手稿|唱片|版本|选录|器乐|合唱|LITERATUR|WERKE|BIBLIO/i.test(t))inList=true;
   continue;
  }
  if(splitDictItems(el,inList)){
   inList=true;
   continue;
  }
  if(inList){
   if(isBioLead(t)||(t.length>=140&&!isBibLikeLine(t)&&!/[=＝]/.test(t))){
    inList=false;
    continue;
   }
   el.classList.add('dict-bib-para');
   el.classList.remove('head49','para49');
  }
 }
 // Wrap nodes in a Grove-equivalent single-column reading sheet while preserving all anchor listeners & UTF-16 offsets.
 const sheet=h('div',{class:'gv-sheet dict-sheet'});
 const allKids=[...zhBox.childNodes];
 sheet.append(...allKids);
 zhBox.replaceChildren(sheet);
 // Grove-parity left-portrait right-dossier header (placed outside zhBox to keep exact UTF-16 offsets).
 const slugName=isMgg?'mgg':'deumm';
 const volShort=isMgg?'MGG':'意大利百科全书';
 const dossierShell=h('div',{class:'gv-sheet dict-dossier-shell',hidden:true});
 const dossierBox=h('section',{class:'gv-dossier dict-dossier','aria-label':'词条档案'});
 dossierShell.append(dossierBox);
 if(detail&&zhBox.parentNode===detail)detail.insertBefore(dossierShell,zhBox);
 let dictDosTok=0;
 const updateDictDossier=(enHint,zhHint,pageNum)=>{
  const tok=++dictDosTok;
  const cleanD=s=>groveFold(String(s||'')).replace(/[^a-z0-9]+/g,' ').trim();
  const hEn=cleanD(enHint);
  const L=(hEn.match(/[a-z]/)||[''])[0].toUpperCase();
  const loadPool=L?loadDictLetter(slugName,L):loadDictMeta(slugName).then(m=>loadDictAll(slugName,Object.keys(m.letters||{})));
  loadPool.then(raw=>{
   if(tok!==dictDosTok||!dossierBox.isConnected)return;
   const normRows=raw.map(r=>Array.isArray(r)?{t:r[0],p:r[1],d:r[2],z:r[3]||'',c:r[4]||{}}:r);
   let best=null,bestSc=-1;
   for(const r of normRows){
    if(r.d!==docId)continue;
    let sc=0;
    const rf=cleanD(r.t);
    if(hEn&&(rf===hEn||rf.includes(hEn)||hEn.includes(rf)))sc+=12;
    if(zhHint&&r.z&&(r.z===zhHint||r.z.includes(zhHint)||zhHint.includes(r.z)))sc+=10;
    if(r.p===pageNum)sc+=8;
    else if(r.p<pageNum&&pageNum-r.p<=3)sc+=2;
    if(sc>bestSc){bestSc=sc;best=r}
   }
   if(!best||bestSc<8){dossierShell.hidden=true;return}
   const c=best.c||{};
   const img=c.img||'';
   const name=best.z||best.t;
   const showEn=!!(best.z&&best.t&&best.z!==best.t);
   const fields=[
    ['分类',c.cat&&c.cat!=='其他'?c.cat:''],
    ['国籍',c.nat||''],
    ['生卒',c.life||''],
    ['时代',c.era||''],
    ['代表体裁',c.genre&&c.genre!=='音乐家'?c.genre:''],
   ].filter(([,v])=>v);
   if(!img&&!fields.length&&!c.bio){dossierShell.hidden=true;return}
   const hiImg=img?img.replace(/\/330px-/,'/500px-'):'';
   const imgTag=img?h('img',{src:hiImg,alt:name,decoding:'async',referrerpolicy:'no-referrer',onerror:e=>{const el=e.currentTarget;if(hiImg!==img&&!el.dataset.fb){el.dataset.fb='1';el.src=img;return}el.closest('figure')?.remove();dossierBox.classList.add('no-img')}}):null;
   const imgEl=imgTag?h('figure',{class:'gv-d-fig'},imgTag,h('figcaption',{},name)):null;
   const kickerText=volShort+' · 第 '+best.p+' 页';
   const infoParts=[
    h('p',{class:'gv-d-kicker'},kickerText),
    name?h('h3',{class:'gv-d-name'},name):null,
    showEn?h('p',{class:'gv-d-en'},best.t):null,
    fields.length?h('dl',{class:'gv-d-grid'},fields.map(([k,v])=>h('div',{},h('dt',{},k),h('dd',{},v)))):null,
    c.bio?h('p',{class:'gv-d-bio'},c.bio):null,
   ].filter(Boolean);
   dossierBox.classList.toggle('no-img',!imgEl);
   dossierBox.replaceChildren(...[imgEl,infoParts.length?h('div',{class:'gv-d-info'},...infoParts):null].filter(Boolean));
   dossierShell.hidden=false;
  }).catch(()=>{});
 };
 // Group entry sections for optional multi-entry TOC & single-entry solo focus (skipping page running head).
 const sections=[];
 let cur=null;
 const runningHeads=[];
 for(const el of nodes){
  if(el.classList?.contains('dict-running-head')){runningHeads.push(el);continue}
  const t=(el.textContent||'').trim();
  if(el.classList?.contains('dict-entry-head')){
   if(cur&&(cur.headEl||cur.els.some(e=>(e.textContent||'').trim())))sections.push(cur);
   cur={head:t,headEl:el,els:[el]};
  }else{
   if(!cur)cur={head:'',headEl:null,els:[]};
   cur.els.push(el);
  }
 }
 if(cur&&(cur.headEl||cur.els.some(e=>(e.textContent||'').trim())))sections.push(cur);
 const entrySections=sections.filter(s=>s.headEl);
 if(!entrySections.length){updateDictDossier(targetEn,targetZh,pg);return}
 if(sections.length<2){
  zhBox.classList.add('gv-solo');
  updateDictDossier(targetEn||entrySections[0].head,targetZh||entrySections[0].head,pg);
  return;
 }
 const foldD=s=>groveFold(String(s||'')).replace(/[^a-z0-9\u4e00-\u9fff]+/g,' ').trim();
 const wantEn=foldD(targetEn),wantZh=foldD(targetZh);
 const shortName=s=>String(s||'').replace(/[，,［\[(（].*$/,'').replace(/[。.]$/,'').trim()||String(s||'').trim();
 let focusIdx=-1;
 if(wantEn||wantZh){
  let best=-1,bestSc=0;
  sections.forEach((sec,idx)=>{
   if(!sec.headEl)return;
   const hs=foldD(sec.head);
   let sc=0;
   if(wantZh&&(hs===wantZh||hs.includes(wantZh)||wantZh.includes(hs)))sc+=10;
   if(wantEn&&(hs===wantEn||hs.includes(wantEn)))sc+=10;
   if(sc>bestSc){bestSc=sc;best=idx}
  });
  if(best>=0&&bestSc>=10)focusIdx=best;
 }
 const tabs=[];
 const focus=active=>{
  sections.forEach((sec,idx)=>{for(const el of sec.els)el.classList.toggle('gv-sec-hidden',active>=0&&idx!==active)});
  zhBox.classList.toggle('gv-solo',active>=0);
  for(const [idx,b] of tabs)b.setAttribute('aria-pressed',String(idx===active));
  if(active>=0){const nm=sections[active]?.head||'';updateDictDossier(active===focusIdx?(targetEn||nm):nm,active===focusIdx?(targetZh||nm):nm,pg)}
  else updateDictDossier(targetEn||entrySections[0]?.head||'',targetZh||entrySections[0]?.head||'',pg);
 };
 const mkTab=(idx,text)=>{const b=h('button',{type:'button',onclick:()=>focus(idx)},text);tabs.push([idx,b]);return b};
 const toc=h('nav',{class:'gv-toc dict-toc','aria-label':'本页词条'},
  mkTab(-1,'整页'),
  ...sections.flatMap((sec,idx)=>sec.headEl?[mkTab(idx,shortName(sec.head))]:[])
 );
 // Place TOC outside zhBox so zhBox.textContent stays strictly equal to page.zh for exact UTF-16 selection & anchoring.
 if(detail&&zhBox.parentNode===detail)detail.insertBefore(toc,zhBox);
 sections.forEach((sec,idx)=>{
  if(!sec.headEl)return;
  sec.headEl.classList.add('is-clickable');
  sec.headEl.addEventListener('click',()=>{if(getSelection().isCollapsed)focus(idx)});
 });
 focus(focusIdx);
}
const dictIdxCache=new Map();
function loadDictMeta(slugName){
 const k='meta:'+slugName;
 if(!dictIdxCache.has(k)){
  dictIdxCache.set(k,hold24(fetch(slugName+'-index.json?v=4',{credentials:'omit'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).catch(e=>{dictIdxCache.delete(k);throw e})));
 }
 return dictIdxCache.get(k);
}
function loadDictLetter(slugName,L){
 const k=slugName+':'+L;
 if(!dictIdxCache.has(k)){
  dictIdxCache.set(k,hold24(fetch(slugName+'/'+L+'.json?v=4',{credentials:'omit'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).catch(e=>{dictIdxCache.delete(k);throw e})));
 }
 return dictIdxCache.get(k);
}
async function loadDictAll(slugName,letters){
 const k='all:'+slugName;
 if(!dictIdxCache.has(k)){
  dictIdxCache.set(k,Promise.all(letters.map(L=>loadDictLetter(slugName,L).then(rows=>rows.map(r=>({L,t:r[0],p:r[1],d:r[2],z:r[3]||'',c:r[4]||{},k:groveFold(r[0]+' '+(r[3]||'')+' '+groveCardFold(r[4]))}))))).then(parts=>parts.flat()).catch(e=>{dictIdxCache.delete(k);throw e}));
 }
 return dictIdxCache.get(k);
}
function viewDictIndex(kind,docs){
 const isMgg=kind==='MGG 词条';
 const slugName=isMgg?'mgg':'deumm';
 const titleZh=isMgg?'历史与当代音乐大百科全书':'意大利音乐百科全书';
 const titleEn=isMgg?'Die Musik in Geschichte und Gegenwart':'Dizionario enciclopedico universale della musica e dei musicisti';
 const byIdDoc=new Map(docs.map(d=>[d.id,d]));
 const volBadge=d=>{
  const id=String(d?.id||'');
  if(isMgg){
   let m;
   if(m=id.match(/^z-mgg2-p(\d+)-/i))return 'P'+m[1].padStart(2,'0');
   if(m=id.match(/^z-mgg2-s(\d+)-/i))return 'S'+m[1].padStart(2,'0');
   if(m=id.match(/^z-mgg1-s(\d+)-sup-/i))return 'Sup'+m[1];
   return 'MGG';
  }
  let m;
  if(m=id.match(/^z-deumm-biografie-vol(\d+)$/i))return 'Bio'+m[1];
  if(m=id.match(/^z-deumm-lessico-vol(\d+)$/i))return 'Les'+m[1];
  if(m=id.match(/^z-deumm-titoli-vol(\d+)$/i))return 'Tit'+m[1];
  return /appendice/i.test(id)?'App':'DM';
 };
 const volOrd=d=>{
  const id=String(d?.id||'');let m;
  if(isMgg){
   if(m=id.match(/^z-mgg2-p(\d+)-/i))return 100+parseInt(m[1],10);
   if(m=id.match(/^z-mgg2-s(\d+)-/i))return 200+parseInt(m[1],10);
   if(m=id.match(/^z-mgg1-s(\d+)-/i))return 300+parseInt(m[1],10);
   return 900;
  }
  if(m=id.match(/^z-deumm-biografie-vol(\d+)$/i))return 100+parseInt(m[1],10);
  if(m=id.match(/^z-deumm-lessico-vol(\d+)$/i))return 200+parseInt(m[1],10);
  if(m=id.match(/^z-deumm-titoli-vol(\d+)$/i))return 300+parseInt(m[1],10);
  return /appendice/i.test(id)?400:900;
 };
 const sortedDocs=[...docs].sort((a,b)=>volOrd(a)-volOrd(b));
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
 let activeL='A', onlyImg=false, filterCat='all', filterEra='all', limit=180, turn=0;
 let metaObj=null;
 const letterCache=new Map();

 const wrap=h('div',{class:'gv-wrap'});
 const meta=h('div',{class:'gv-meta'},'正在读取词条目录…');
 const head=h('header',{class:'gv-head'},
  h('div',{class:'gv-title'},h('h2',{},titleZh),h('em',{},titleEn)),
  meta
 );

 const searchSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 searchSvg.setAttribute('viewBox','0 0 24 24');searchSvg.setAttribute('fill','none');
 searchSvg.setAttribute('stroke','currentColor');searchSvg.setAttribute('stroke-width','1.8');searchSvg.setAttribute('aria-hidden','true');
 const sc=document.createElementNS('http://www.w3.org/2000/svg','circle');
 sc.setAttribute('cx','11');sc.setAttribute('cy','11');sc.setAttribute('r','7');
 const sl=document.createElementNS('http://www.w3.org/2000/svg','path');sl.setAttribute('d','M16.5 16.5 21 21');
 searchSvg.append(sc,sl);

 const qInput=h('input',{type:'search',placeholder:isMgg?'中德检索：布索尼 / Busoni / 巴洛克 作曲家 / 奏鸣曲…':'中意检索：梅耶贝尔 / Meyerbeer / 歌剧 / 巴洛克 意大利…','aria-label':'检索'+kind});
 const qClear=h('button',{type:'button',class:'gv-clear',hidden:true,'aria-label':'清空检索'},'×');
 const chkImg=h('input',{type:'checkbox'});
 const hitsEl=h('span',{class:'gv-hits'});
 const controls=h('div',{class:'gv-controls'},
  h('div',{class:'gv-search'},searchSvg,qInput,qClear),
  h('div',{class:'gv-filter-row'},h('label',{class:'gv-toggle'},chkImg,'有肖像'),hitsEl)
 );

 const CATS=['all','人物','乐器','体裁','术语','作品','地区','机构'];
 const ERAS=['all','古代与中世纪','文艺复兴','巴洛克','古典主义','浪漫主义','20世纪','当代','跨时代'];
 const catBtns=h('div',{class:'gv-cat-tabs',role:'group','aria-label':'按词条类型筛选'},
  CATS.map((ck,ci)=>h('button',{type:'button','aria-pressed':String(ci===0),onclick:e=>{
   filterCat=ck;
   for(const b of catBtns.children)b.setAttribute('aria-pressed',String(b===e.currentTarget));
   limit=180;render();
  }},ck==='all'?'全部类型':ck))
 );
 const eraSel=h('select',{class:'gv-era-sel','aria-label':'按音乐时代筛选',onchange:()=>{filterEra=eraSel.value;limit=180;render();}},
  ERAS.map(ek=>h('option',{value:ek},ek==='all'?'全部时代':ek))
 );
 const facets=h('div',{class:'gv-facets'},catBtns,eraSel);

 const azRow=h('nav',{class:'gv-az','aria-label':'按首字母浏览'});
 const azBtns=new Map();
 const mkAzBtn=(key,label,cls='')=>{
  const b=h('button',{type:'button',class:cls,'aria-pressed':'false'},label);
  b.addEventListener('click',()=>{
   activeL=key;limit=180;
   if(qInput.value.trim()){qInput.value='';qClear.hidden=true;}
   render();
  });
  azBtns.set(key,b);return b;
 };
 azRow.append(mkAzBtn('ALL','全部','is-all'));
 for(const L of alphabet)azRow.append(mkAzBtn(L,L));

 const volStrip=h('div',{class:'gv-vols'});
 if(sortedDocs.length){
  volStrip.append(h('span',{class:'gv-vols-lbl'},'已上线分卷：'));
  for(const d of sortedDocs){
   const pgCount=+(d.versions?.[0]?.count)||0;
   volStrip.append(h('a',{class:'gv-vol-link',href:slug(d.id,{v:1,p:1}),title:d.subtitle||d.title},
    h('b',{},volBadge(d)),pgCount?pgCount+'p':''
   ));
  }
 }

 const body=h('div',{class:'gv-groups'},h('div',{class:'gv-state'},'正在加载词条…'));
 const moreBar=h('div',{class:'gv-more'});
 wrap.append(head,controls,facets,azRow,volStrip,body,moreBar);

 function markTitle(text,rawTerms){
  if(!rawTerms.length)return text;
  const esc=rawTerms.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).filter(Boolean);
  if(!esc.length)return text;
  const re=new RegExp('('+esc.join('|')+')','ig');
  const frag=document.createDocumentFragment();
  text.split(re).forEach((pt,i)=>frag.append(i%2?h('mark',{},pt):pt));
  return frag;
 }
 function groupKeyOf(item,searching){
  if(searching||activeL==='ALL')return item.L;
  const letters=groveFold(item.t).replace(/ø/g,'o').replace(/[đð]/g,'d').replace(/ł/g,'l').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/[^a-z]/g,'');
  return letters?letters[0].toUpperCase()+(letters[1]||''):item.L;
 }
 async function render(){
  const mine=++turn;
  if(!metaObj){
   try{
    metaObj=await loadDictMeta(slugName);
   }catch{
    if(mine===turn)body.replaceChildren(h('div',{class:'gv-state'},'未能读取词条索引，请刷新页面重试。'));
    return;
   }
   if(mine!==turn)return;
   meta.replaceChildren('共 ',h('b',{},Number(metaObj.total||0).toLocaleString('en-US')),' 篇 · 肖像 ',Number(metaObj.withImg||0).toLocaleString('en-US'),' · 已上线 ',h('b',{},String(sortedDocs.length)),' / ',String(sortedDocs.length),' 卷');
   const avail=Object.keys(metaObj.letters||{});
   for(const L of avail)azBtns.get(L)?.classList.add('has-vol');
   if(!metaObj.letters?.[activeL]&&avail.length)activeL=avail[0];
  }
  const availLetters=Object.keys(metaObj.letters||{});
  const rawQ=qInput.value.trim();
  const foldTerms=rawQ?groveFold(rawQ).split(/\s+/).filter(Boolean):[];
  const rawTerms=rawQ?rawQ.split(/\s+/).filter(Boolean):[];
  const searching=foldTerms.length>0;
  const whole=searching||activeL==='ALL';
  for(const [k,b] of azBtns)b.setAttribute('aria-pressed',String(!searching&&k===activeL));
  let rows=null;
  if(whole){
   body.replaceChildren(h('div',{class:'gv-state'},'正在加载全部词条…'));
   try{rows=await loadDictAll(slugName,availLetters)}catch{if(mine===turn)body.replaceChildren(h('div',{class:'gv-state'},'未能读取全部词条，请重试。'));return}
  }else if(metaObj.letters?.[activeL]){
   if(!letterCache.has(activeL)){
    body.replaceChildren(h('div',{class:'gv-state'},'正在加载词条…'));
    try{
     const raw=await loadDictLetter(slugName,activeL);
     letterCache.set(activeL,raw.map(r=>({L:activeL,t:r[0],p:r[1],d:r[2],z:r[3]||'',c:r[4]||{},k:groveFold(r[0]+' '+(r[3]||'')+' '+groveCardFold(r[4]))})));
    }catch{if(mine===turn)body.replaceChildren(h('div',{class:'gv-state'},'未能读取该字母词条，请重试。'));return}
   }
   rows=letterCache.get(activeL);
  }else rows=[];
  if(mine!==turn)return;

  let pool=rows;
  if(onlyImg)pool=pool.filter(x=>!!x.c?.img);
  if(filterCat!=='all')pool=pool.filter(x=>x.c?.cat===filterCat);
  if(filterEra!=='all')pool=pool.filter(x=>x.c?.era===filterEra);
  if(searching)pool=pool.filter(x=>foldTerms.every(t=>x.k.includes(t)));

  hitsEl.textContent=(searching||filterCat!=='all'||filterEra!=='all'||onlyImg?'找到 ':'共 ')+pool.length.toLocaleString('en-US')+' 篇';
  const shown=pool.slice(0,limit);
  if(!shown.length){
   body.replaceChildren(h('div',{class:'gv-state'},'没有找到符合当前条件的词条，可以放宽筛选条件或缩短关键词。'));
   moreBar.replaceChildren();return;
  }
  const groups=[],byKey=new Map();
  for(const item of shown){
   const gk=groupKeyOf(item,searching);let cur=byKey.get(gk);
   if(!cur){cur={key:gk,items:[]};byKey.set(gk,cur);groups.push(cur)}
   cur.items.push(item);
  }
  const frag=document.createDocumentFragment();
  for(const g of groups){
   const grid=h('div',{class:'gv-grid'});
   for(const item of g.items){
    const doc=byIdDoc.get(item.d), c=item.c;
    const badge=doc?volBadge(doc):'';
    const labelText=(badge?badge+' · ':'')+'p.'+item.p;
    const subParts=c?[c.nat,c.life,c.era,c.genre||c.cat].filter(Boolean):[];
    const subText=subParts.slice(0,3).join(' · ');
    const thumb=c?.img?h('img',{class:'gv-thumb',src:c.img,alt:'',loading:'lazy',decoding:'async',referrerpolicy:'no-referrer',onerror:e=>e.currentTarget.remove()}):null;
    const txtNode=item.z
     ?h('span',{class:'gv-item-bi'},
       h('span',{class:'gv-item-zh'},markTitle(item.z,rawTerms)),
       h('span',{class:'gv-item-en'},markTitle(item.t,rawTerms)),
       subText?h('span',{class:'gv-item-sub'},markTitle(subText,rawTerms)):null
      )
     :h('span',{class:'gv-item-bi'},
       h('span',{class:'gv-item-t'},markTitle(item.t,rawTerms)),
       subText?h('span',{class:'gv-item-sub'},markTitle(subText,rawTerms)):null
      );
    const tipParts=[(item.z?item.z+' · ':'')+item.t, c?.bio||'', doc?((doc.subtitle||doc.title)+' · 第 '+item.p+' 页'):''].filter(Boolean);
    grid.append(h('a',{class:'gv-item is-bi'+(thumb?' has-img':''),href:slug(item.d,{v:1,p:item.p,entry:item.t,...(item.z?{ez:item.z}:{})}),title:tipParts.join('\n')},
     thumb,txtNode,h('span',{class:'gv-item-p'},labelText)
    ));
   }
   frag.append(h('section',{class:'gv-group'},h('div',{class:'gv-gh'},h('b',{},g.key),h('span',{},g.items.length+' 篇')),grid));
  }
  body.replaceChildren(frag);
  moreBar.replaceChildren();
  const rem=pool.length-shown.length;
  if(rem>0){
   const bMore=h('button',{type:'button'},'继续展开 240 篇（剩 '+rem.toLocaleString('en-US')+' 篇）');
   bMore.onclick=()=>{limit+=240;render();};
   moreBar.append(bMore);
   if(rem<=1500){
    const bAll=h('button',{type:'button'},'一次展开全部');
    bAll.onclick=()=>{limit=pool.length;render();};
    moreBar.append(bAll);
   }
  }
 }
 let qTimer=0;
 qInput.addEventListener('input',()=>{qClear.hidden=!qInput.value.trim();clearTimeout(qTimer);limit=180;qTimer=setTimeout(render,120)});
 qClear.addEventListener('click',()=>{qInput.value='';qClear.hidden=true;limit=180;render();qInput.focus()});
 chkImg.addEventListener('change',()=>{onlyImg=chkImg.checked;limit=180;render()});
 render();
 return wrap;
}
function viewNav(r){
 const P=r.P, state=Object.fromEntries(P), {level,region,kind,filter}=state;
 const kinds=['著作','论文','学位论文','工具书','总谱','缩谱','手稿','台本','书信','日记','报刊','笔记','待核'];
 const url=values=>'#/nav?'+new URLSearchParams(values);
 const tree=h('aside',{class:'lib-tree','aria-label':'文献分类'},h('h2',{},pack?(pack.online?'在线书库 · ':'我的书库 · ')+bookCount21():'公开书库'));
 const row=(name,count,values,depth,on)=>h('a',{class:'branch t'+depth,href:url(values),'aria-current':on?'true':null},h('span',{},name),h('small',{},count));
 const primary=bookRows.filter(formal21);
 tree.append(row('全部文献',primary.length,{},0,!level&&!filter));
 for(const L of ['一手','二手']){
  let group=primary.filter(d=>d.level===L);if(!group.length)continue;
  tree.append(row(L+'文献',group.length,{level:L},0,level===L&&!region));
  for(let R of ['国内','国外','待核']){
   let list=group.filter(d=>d.region===R);if(!list.length)continue;
   let open=level===L&&region===R;
   tree.append(row(R,list.length,{level:L,region:R},1,open&&!kind));
   if(open||level===L&&!region||!pack)for(const K of ordered(list.map(d=>d.kind),kinds))
    tree.append(row(K,list.filter(d=>d.kind===K).length,{level:L,region:R,kind:K},2,open&&kind===K))
  }
 }
 const leads=bookRows.filter(d=>d.level==='线索');
 if(leads.length)tree.append(row('书目线索',leads.length,{level:'线索'},0,level==='线索'));
 const work=bookRows.filter(d=>d.level==='工作区');
 if(work.length&&level==='工作区'){
  const group=h('details',{class:'files-group',open:true},h('summary',{},'附件与旧稿'));
  for(const k of ordered(work.map(x=>x.kind),['论文与写作','研读笔记','图证与样文','旧档'])){
   const n=work.filter(d=>d.kind===k).length;
   group.append(row(k,n,{level:'工作区',kind:k},1,kind===k))
  }
  tree.append(group)
 }
 const isGrove=d=>/^z-grove-vol-([a-z])$/i.test(String(d?.id||''));
 const isMgg=d=>/^z-mgg\d?-/i.test(String(d?.id||''));
 const isDeumm=d=>/^z-deumm-/i.test(String(d?.id||''));
 const groveOrd=d=>{const m=String(d?.id||'').match(/^z-grove-vol-([a-z])$/i);return m?m[1].toUpperCase().charCodeAt(0):999;};
 const shelves={'格洛夫词条':isGrove,'MGG 词条':isMgg,'意大利百科':isDeumm,'有中译':d=>d.versions.some(v=>v.translated),'有批注':d=>d.versions.some((v,i)=>v.notes||read(code(d.id,i),[]).some(x=>!x.hidden)),'Zotero':d=>d.zotero,'我的笔记':d=>d.versions.some((v,i)=>read(code(d.id,i),[]).some(x=>!x.hidden))};
 tree.append(h('h2',{},'常用'));
 const selected=f=>(f==='我的笔记'?[...bookRows,...masters122.noted()]:primary).filter(row=>parts21(row).some(shelves[f]));
 for(let f of Object.keys(shelves)){let n=selected(f).length;if(n)tree.append(row(f,n,{filter:f},1,f===filter))}
 const src=filter&&Object.hasOwn(shelves,filter)?selected(filter):(level?bookRows:primary).filter(d=>(!level||d.level===level)&&(!region||d.region===region)&&(!kind||d.kind===kind));
 if(filter==='格洛夫词条')return h('div',{class:'library'},tree,h('section',{class:'lib-list'},viewGroveIndex(src)));
 if(filter==='MGG 词条'||filter==='意大利百科')return h('div',{class:'library'},tree,h('section',{class:'lib-list'},viewDictIndex(filter,src)));
 const box=h('div',{class:'records'}),num=h('small'),q=h('input',{type:'search',placeholder:'在当前分类找题名、作者…','aria-label':'在当前分类查找'});
 const sort=h('select',{'aria-label':'排序'},['常用优先','年份从新到旧','年份从旧到新','按题名','重要性优先','按序号（A—Z）'].map(s=>h('option',{},s)));
 if(filter==='格洛夫词条'||kind==='工具书')sort.selectedIndex=5;
 function refresh(){
  const qs=terms(q.value).map(t=>norm(t)).filter(Boolean);
  let list=src.filter(d=>!qs.length||[d,...parts21(d)].some(x=>{const hay=norm(x.title+' '+publine(x));return qs.every(t=>hay.includes(t))}));
  if(sort.selectedIndex===5)list.sort((a,b)=>{const oa=groveOrd(a),ob=groveOrd(b);return oa!==ob?oa-ob:a.title.localeCompare(b.title,'en')});
  else if(sort.selectedIndex===4)list.sort((a,b)=>rankOrd60(a.id)-rankOrd60(b.id));
  else if(sort.selectedIndex===3)list.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN'));
  else if(sort.selectedIndex)list.sort((a,b)=>(sort.selectedIndex===1?-1:1)*((parseInt(a.year,10)||0)-(parseInt(b.year,10)||0)));
  num.textContent=list.length+(filter==='格洛夫词条'?' 卷':level==='工作区'?' 项':' 条');box.replaceChildren(...list.map(d=>groupedTile21(d,filter,q.value.trim())));
  if(!list.length)box.append(h('p',{class:'empty'},'这一分类下没有符合条件的文献。'))
 }
 const caption=filter||[level?(level==='工作区'?'附件与旧稿':level==='线索'?'书目线索':level+'文献'):'全部文献',region,kind].filter(Boolean).join(' / ');
 q.oninput=sort.onchange=refresh;refresh();
 return h('div',{class:'library'},tree,h('section',{class:'lib-list'},h('div',{class:'lib-tools'},h('b',{},caption),num,q,sort),stagger(box)))
}
function viewAdv(){
 let rows=h('div',{}),form=h('form',{class:'query'});
 const add=()=>{
  let first=!rows.children.length;
  let inp=h('input',{type:'search',placeholder:'题名、作者、正文或笔记','aria-label':'关键词'});
  rows.append(h('div',{class:'qrow'},first?btn('＋',add,{'aria-label':'增加条件'}):h('select',{'aria-label':'组合'},['与','或','非'].map(t=>h('option',{},t))),
   h('select',{'aria-label':'检索字段'},['全字段','题名','作者','原文','中译','笔记'].map(t=>h('option',{},t))),inp,
   first?h('button',{type:'submit',class:'wb-btn'},'检索'):btn('移除',e=>e.currentTarget.parentElement.remove())))
 };add();
 const make=(t,o=[])=>h('select',{'aria-label':t},h('option',{value:''},t+'不限'),o.map(x=>h('option',{},x)));
 const kind=make('类型',vals(bookRows.map(x=>x.kind))),source=make('来源',['Zotero','有批注','有中译']),level=make('性质',vals(bookRows.map(x=>x.level)));
 const year=t=>h('input',{type:'number',min:1000,max:3000,'aria-label':t,placeholder:t}),from=year('起始年'),until=year('截止年');
 form.append(rows,h('div',{class:'qopts'},level,kind,source,from,until));
 form.onsubmit=e=>{e.preventDefault();let terms=[...rows.children].map(row=>[row.children[0].value||'与',row.children[1].value,row.children[2].value.trim()]).filter(t=>t[2]);location.hash='#/search?'+new URLSearchParams({terms:JSON.stringify(terms),kind:kind.value,level:level.value,source:source.value,from:from.value,until:until.value})};
 return h('div',{},pageHead([['工作台','#/'],['文献检索']],'文献检索','可组合多组条件。正文只查有文字层或转录的页面，手稿与谱面以原图为准。'),form,
 h('div',{class:'shelf'},h('h2',{},'常用文献'),h('div',{class:'records'},['1918','a298','entwurf','knyt','schwarz','1917'].map(byId).filter(Boolean).map(x=>tile(x)))))
}
function norm(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u3400-\u9fff]/g,c=>window.T2S?.[c]||c).replace(/\s+/g,' ')}
function noteSearchText56(n,extra='',mine=false){
 if(!n)return '';
 const body=n.source==='Zotero'?String(n.body||'').replace(/<\/?b>/gi,''):plain19(n.body||'');
 const sc=typeof noteScopeDisplay55==='function'?noteScopeDisplay55(n,mine):'';
 const fl=[typeof isDoubt55==='function'&&isDoubt55(n)?'存疑':'',typeof isError51==='function'&&isError51(n)?'错误':''].filter(Boolean).join(' ');
 return [body,n.quote,n.oldQuote56,n.pairQuote,n.origin?.quote,sc,fl,extra].filter(Boolean).join(' ')
}
function matchTokens56(hay,query){
 const tokens=String(query||'').trim().split(/\s+/).filter(Boolean);
 if(!tokens.length)return true;
 return tokens.every(tk=>tk.split('|').some(alt=>alt&&hay.includes(norm(alt))))
}
function viewSearch(r){
 const P=r.P, q=P.get('q')||'',asked=P.get('terms');
 let cond=terms(q).map(t=>[t.startsWith('-')?'非':/^笔记[:：]/.test(t)?'与':'与',/^标题[:：]/.test(t)?'题名':/^笔记[:：]/.test(t)?'笔记':'全字段',t.replace(/^(-|标题[:：]|笔记[:：])/,'')]).filter(x=>x[2]);
 if(asked)try{let a=JSON.parse(asked);if(Array.isArray(a)&&a.every(x=>Array.isArray(x)&&typeof x[2]==='string'))cond=a}catch{}
 // 同一个名字的不同写法一起找；只查原词时不扩展
 const plain110=cond,exact110=P.get('exact')==='1',also110=new Set();
 if(!exact110)cond=cond.map(c=>['题名','作者'].includes(c[1])||c[0]==='非'?c:[c[0],c[1],c[2].trim().split(/\s+/).map(w=>{if(w.includes('|'))return w;const more=[...new Set([...desk107.forms(w),...masters122.forms(w)])];more.forEach(x=>also110.add(x));return [w,...more].join('|')}).join(' ')]);
 const same110=also110.size||exact110?h('p',{class:'also110'},exact110?'只查原词':'同时查 '+[...also110].join('、'),btn(exact110?'其他写法也查':'只查原词',()=>{const n=new URLSearchParams(P);exact110?n.delete('exact'):n.set('exact','1');location.hash='#/search?'+n})):null;
 let out=h('div',{class:'records'}),notesBox=h('section',{class:'search-notes56',hidden:true}),status=h('p',{role:'status'},'正在检索…'),sort=h('select',{'aria-label':'排序'},['相关度','由新到旧','由旧到新'].map(s=>h('option',{},s)));
 const noteOnly=!!cond.length&&cond.every(c=>c[1]==='笔记');
 const filterBtn=btn(noteOnly?'兼搜文献全文':'只看笔记命中',()=>{
  const nextCond=plain110.map(c=>[c[0],noteOnly?'全字段':'笔记',c[2]]);
  location.hash='#/search?'+new URLSearchParams({terms:JSON.stringify(nextCond),kind:P.get('kind')||'',level:P.get('level')||'',source:P.get('source')||'',from:P.get('from')||'',until:P.get('until')||''})
 },{class:'wb-ghost'});
 const whole113=!asked&&plain110.length===1&&plain110[0][2]&&(q.match(/[\u3400-\u9fff]/g)||[]).length>=12?q:'',near113=whole113?desk113.nearby(whole113):null;
 let root=h('div',{},pageHead([['工作台','#/'],['文献检索','#/advanced'],['结果']],plain110.map(x=>x[2]).join(' · ')||'检索结果',''),h('div',{class:'shelf'},h('div',{class:'qopts'},status,sort,cond.length?filterBtn:null,link('调整条件','#/advanced')),same110,near113,notesBox,out));
 let rev=revision,hits=[],noteHits=[],noteCap=24;
 const match=(s,t)=>matchTokens56(s,t);
 const matchCondNotes=txt=>cond.reduce((ok,[,field,t],i)=>{
  if(field!=='全字段'&&field!=='笔记')return ok;
  const hit=match(txt,t);
  return cond[i][0]==='非'?ok&&!hit:i&&cond[i][0]==='或'?ok||hit:ok&&hit
 },true);
 const sigG=n=>n.created?'c'+n.created+'|'+(n.page||'')+'|'+(n.lang||''):'p'+n.page+'|'+(n.lang||'')+'|'+(n.quote||'').slice(0,40)+'|'+(n.body||'').slice(0,40);
 const made=new Map(),keep=(k,f)=>{let x=made.get(k);if(!x)made.set(k,x=f());return x},noteList=h('div',{class:'sn-list56'});let tag=0;
 const drawNotes=()=>flow141([noteList,out],paintNotes),draw=()=>flow141([noteList,out],paint);
 function paintNotes(){
  if(!noteHits.length){notesBox.hidden=true;notesBox.replaceChildren();return}
  notesBox.hidden=false;
  const shown=noteHits.slice(0,noteCap);
  notesBox.replaceChildren(
   h('div',{class:'sn-head56'},h('h2',{},'命中笔记 · '+noteHits.length+' 条'),noteHits.length>noteCap?btn('展开全部（'+noteHits.length+'）',()=>{noteCap+=60;drawNotes()},{class:'wb-ghost'}):null),
   noteList);
  noteList.replaceChildren(...shown.map(item=>keep(item,()=>{
    const n=item.n,bodyTxt=plain19(n.source==='Zotero'?String(n.body||'').replace(/<\/?b>/gi,''):n.body||'').trim();
    const scs=noteScopeDisplay55(n,item.mine);
    const meta=[item.d?.title||'随记',item.pgLabel,scs,n.source].filter(Boolean).join(' · ');
    const card=h('a',{class:'note-hit56',href:item.href},
     h('div',{class:'nh-meta56'},h('b',{},meta),isError51(n)?h('span',{class:'flag51'},'错误'):null,isDoubt55(n)?h('span',{class:'flag51 doubt55'},'存疑'):null),
     n.quote?h('blockquote',{},cleanQuote57(n.quote).slice(0,160)+(cleanQuote57(n.quote).length>160?'…':'')):null,
     bodyTxt?h('p',{},bodyTxt.slice(0,180)+(bodyTxt.length>180?'…':'')):null
    );
    return card
   })))
 }
 function paint(){
  paintNotes();
  hits.sort((a,b)=>sort.selectedIndex?(sort.selectedIndex===1?-1:1)*((parseInt(a.d.year,10)||0)-(parseInt(b.d.year,10)||0)):b.rank-a.rank);
  const grouped=new Map();
  for(const x of hits){const root=rootOf21(x.d);if(!grouped.has(root.id))grouped.set(root.id,[]);grouped.get(root.id).push(x)}
  out.replaceChildren(...Array.from(grouped.values(),matches=>keep(matches.map(x=>x.tag141??=++tag).join(),()=>{
   const first=matches[0],card=tile(first.d,first.p,first.hit);if(matches.length===1)return card;
   return h('div',{class:'family-card'},card,h('details',{class:'family-list'},h('summary',{},'同组其他命中 · '+(matches.length-1)),matches.slice(1).map(x=>tile(x.d,x.p,x.hit))))
  })))
 }
 sort.onchange=draw;
 (async()=>{
  await masters122.known();if(rev!==revision)return;
  let list=bookRows.filter(d=>(formal21(d)||!!P.get('level'))&&(!P.get('kind')||P.get('kind')===d.kind)&&(!P.get('level')||P.get('level')===d.level)&&(!P.get('from')||(parseInt(d.year,10)||0)>=+P.get('from'))&&(!P.get('until')||(parseInt(d.year,10)||Infinity)<=+P.get('until'))&&(!P.get('source')||(P.get('source')==='Zotero'?d.zotero:d.versions.some((v,i)=>P.get('source')==='有批注'?v.notes||read(code(d.id,i),[]).some(x=>!x.hidden):v.translated))));
  list=list.flatMap(row=>parts21(row).filter(d=>d.id===row.id||row.level==='工作区'||d.level!=='工作区'||['书中章节','期刊'].includes(row.kind)||d.versions.some(v=>v.count>200)));
  // Search the entire scholars catalogue without downloading hundreds of articles for every query.
  const msList=masters122.all().filter(d=>(!P.get('level')||P.get('level')===d.level)&&(!P.get('kind')||P.get('kind')===d.kind)&&(!P.get('from')||+d.year>=+P.get('from'))&&(!P.get('until')||d.year&&+d.year<=+P.get('until'))&&(!P.get('source')||P.get('source')==='有批注'&&read(code(d.id,0),[]).some(x=>!x.hidden)));
  list.unshift(...msList);
  // First pass: instant search across all local notes in localStorage (0 network)
  const seenNote=new Set();
  if(cond.some(c=>['全字段','笔记'].includes(c[1]))){
   const jot=read('thesis:v1:jot','');
   if(jot&&matchCondNotes(norm(jot))){
    noteHits.push({d:null,pgLabel:'总随记',mine:true,href:'#/',n:{body:jot,source:'总随记',created:0}})
   }
   for(const d of list){
    const bn=read(bigKey42(d),null);
    if(bn?.text&&matchCondNotes(norm(plain19(bn.text)))){
     const bk='big|'+d.id;
     if(!seenNote.has(bk)){seenNote.add(bk);noteHits.push({d,pgLabel:'大笔记',mine:true,href:slug(d.id),n:{body:bn.text,source:'大笔记',created:bn.updated||0}})}
    }
    for(const [iv,v] of d.versions.entries()){
     const ownList=read(code(d.id,iv),[]);
     for(const n of ownList){
      if(!n||n.hidden)continue;
      const txt=norm(noteSearchText56(n,n.source||'',true));
      if(!matchCondNotes(txt))continue;
      const key56=d.id+'|'+iv+'|'+(n.key||n.created||sigG(n));
      if(seenNote.has(key56))continue;seenNote.add(key56);
      const pgLabel=n.label?'原页 '+n.label:(n.page?'PDF 第 '+n.page+' 页':'页码待核');
      const href=slug(d.id,{v:iv+1,p:n.page||v.start||1,...(n.created?{created:n.created}:{}),notes:'mine',...(n.lang==='area'||n.lang==='pdf'?{mode:'scan'}:{})});
      noteHits.push({d,pgLabel,mine:true,href,n})
     }
    }
   }
   if(noteHits.length)drawNotes()
  }
  let errors=0,done=0,drawn=0,nextDraw=Date.now()+700;
  const needTextBody=cond.some(t=>!['题名','作者','笔记'].includes(t[1]));
  const checkNotes=cond.some(c=>['全字段','笔记'].includes(c[1]));
  const view93=pack?.online&&pack.view?.has93?.()?pack.view:null;
  // For each condition: the units that may hold it. A failed lookup only means the books are read whole, as before.
  if(!outlineData19&&outlineKey19)await loadOutline19().catch(()=>null);
  const lookup=view93?await Promise.all(cond.map(([,field,t])=>['全字段','原文','中译'].includes(field)?view93.units93(t):null)).catch(()=>null):null;
  if(rev!==revision)return;
  const book93=v=>lookup&&v.content&&!v.inline&&!v.publicText?view93.book93(v.content).catch(()=>null):null;
  const ownHits=noteHits.slice(),found=[],notesBy=[];
  const collect=()=>{hits=found.filter(Boolean);noteHits=ownHits.concat(notesBy.flatMap(x=>x||[]))};
  const verdict=tags=>tags.reduce((a,v,i)=>cond[i][0]==='非'?a&&!v:i&&cond[i][0]==='或'?a||v:a&&v,true);
  async function look(i,d){
   if(rev!==revision)return;
   const mine=notesBy[i]=[];
   let m=norm(d.title+' '+publine(d)+' '+(d.versions[0]?.master?.dir||'')),tags=cond.map(([op,key,t])=>key==='题名'?match(norm(d.title),t):key==='作者'?match(norm(d.author),t):key==='全字段'&&match(m,t)),p={},hit='',rank=tags.filter(Boolean).length;
   if(checkNotes||cond.some((c,i)=>!tags[i]&&!['题名','作者'].includes(c[1])))for(const [iv,v] of d.versions.entries()){
    if(v.master&&!read(code(d.id,iv),[]).length&&!cond.some(c=>c[1]==='原文'))continue;
    if(!needTextBody&&!v.notes&&!read(code(d.id,iv),[]).length)continue;
    let a={pages:[],notes:[],attachments:[]};
    const quick=needTextBody||v.notes?await book93(v):null;
    if(quick)a=quick.notes;
    else if(needTextBody||v.notes){try{a=await (needTextBody&&pack?.view?.addsText87?.(v.content)?readerData87(v):content(v))}catch{errors++;if(!read(code(d.id,iv),[]).length)continue}}
    const ownList=read(code(d.id,iv),[]),sh=new Set(ownList.filter(x=>x.from).map(x=>x.from));
    const mergedNotes=(a.notes||[]).concat(extraNotes19(d.id,iv)).filter(x=>!sh.has(sigG(x))).concat(ownList.filter(x=>!x.hidden));
    const scan=lines=>{for(let [key,s,n,noteObj,noteIdx] of lines){
     if(!s)continue;let txt=norm(s);
     if(key==='笔记'&&noteObj&&checkNotes&&matchCondNotes(txt)){
      const k56=d.id+'|'+iv+'|'+(noteObj.key||noteObj.created||sigG(noteObj));
      if(!seenNote.has(k56)){
       seenNote.add(k56);
       const pgLabel=noteObj.label?'原页 '+noteObj.label:(n?'第 '+n+' 页':'页码待核');
       const href=slug(d.id,{v:iv+1,p:n||v.start||1,...(noteObj.created?{created:noteObj.created}:{n:noteIdx}),...(noteObj.lang==='area'||noteObj.lang==='pdf'?{mode:'scan'}:{})});
       mine.push({d,pgLabel,mine:ownList.includes(noteObj),href,n:noteObj})
      }
     }
     cond.forEach(([op,field,t],ci)=>{if(!tags[ci]&&(key===field||field==='全字段')&&match(txt,t)){tags[ci]=true;
      if(!hit&&op!=='非'){const got=t.split(/\s+/).map(w=>w.split('|').find(x=>x&&txt.includes(norm(x)))||w.split('|')[0]).join(' ');p={v:iv+1,p:n||v.start||1,q:got,...(noteObj?.created?{created:noteObj.created}:noteIdx?{n:noteIdx}:{}),...(key==='原文'?{mode:'text'}:{})};let j=Math.max(0,txt.indexOf(norm(got.split(' ')[0]))-28);hit=key+' · '+s.slice(j,j+115)}}})
    }};
    const noteLines=[...mergedNotes.map((n,j)=>['笔记',noteSearchText56(n,n.source||'',ownList.includes(n)),n.page,n,j+1]),
     ...(a.attachments||[]).map(t=>['笔记',(t.title||'')+' '+(t.body||''),t.page,null,0])];
    const textLines=rows=>rows.flatMap(([n,text,zh])=>[['原文',text,n,null,0],['中译',zh,n,null,0]]);
    if(needTextBody&&quick)try{
     const maybe=cond.map(([,field],ci)=>['全字段','原文','中译'].includes(field)?lookup[ci]?lookup[ci].get(v.content)||new Set():null:new Set());
     const open=u=>maybe.some((x,ci)=>!tags[ci]&&(!x||x.has(u)));
     const noted=lines=>cond.map(([,field,t])=>['全字段','笔记'].includes(field)&&lines.some(x=>x[1]&&match(norm(x[1]),t)));
     const last=iv===d.versions.length-1,inNotes=last?noted(noteLines):[];
     // Stop once a word this result needs cannot turn up any more.
     const hopeless=u=>last&&!verdict(cond.map(([op],ci)=>tags[ci]||op!=='非'&&(inNotes[ci]||!maybe[ci]||[...maybe[ci]].some(x=>x>=u))));
     for(let u=0;u<quick.units&&!hopeless(u);u++)if(open(u))for(const get of quick.reads(u)){
      if(!open(u)||rev!==revision)break;
      scan(textLines(await get()))
     }
    }catch{errors++}
    else if(needTextBody)scan(textLines((a.pages||[]).map(pg=>[pg.page,pg.text,pg.zh])));
    scan(noteLines);
    if(tags.every(Boolean)&&!checkNotes)break
   }
   if(verdict(tags))found[i]={d,p,hit,rank}
  }
  const queue=[...list.entries()];
  await Promise.all(Array.from({length:lookup?12:3},async()=>{
   while(queue.length&&rev===revision){
    const [i,d]=queue.shift();await look(i,d);
    if(++done%12===0||Date.now()>nextDraw){
     if(rev!==revision)return;
     collect();status.textContent='已查 '+done+' / '+list.length+'　文献 '+hits.length+' · 笔记 '+noteHits.length;
     if(Date.now()>nextDraw&&hits.length+noteHits.length>drawn){drawn=hits.length+noteHits.length;draw();nextDraw=Date.now()+2500}
     await new Promise(r=>setTimeout(r,0))
    }
   }
  }));
  if(rev!==revision)return;collect();
  if(rev!==revision)return;status.textContent='找到文献 '+new Set(hits.map(x=>rootOf21(x.d).id)).size+' 组 · 命中笔记 '+noteHits.length+' 条'+(errors?'　'+errors+' 个版本未能检索':'')+(msList.length&&cond.some(c=>c[1]==='全字段')&&!cond.some(c=>c[1]==='原文')?'　名师含书目与笔记，查全文请选择「原文」':'');draw()
 })().catch(()=>status.textContent='部分记录无法读取，请刷新重试。');
 return root
}

const noteSteps=new Map();
const scoreView29={scale:0,page:null,left:0,top:0};
let pendingLink57=null,carryZh=null,pending30=null;

let revision=0, urls=[], current=null, loader=null, prevKey='', prevPack=null, zoom=matchMedia('(min-width:801px)').matches?67:100;
const colors=['#ffe389','#94dfbe','#96ceff','#ffc1ca','#cfbaf7','#ffac4b','#7ee0e3','#cfd4dc','#e53940'];
const inkAccents55=['#a87707','#297856','#2463a6','#b03a5a','#69469e','#b45912','#13788a','#666d78','#c92730'];
const inkTokens55=['一','二','三','四','论','绪','通','?','!'];
const inkLabels51=['第一章（黄）','第二章（绿）','第三章（蓝）','第四章（粉）','小论文（紫）','绪论 / 结语（橙）','通用（青）','灰色 · 存疑','红色 · 错误'];
const doubtInk55=7;
const errorInk51=8;
const isDoubt55=n=>!!n?.doubt||n?.ink===doubtInk55;
const isError51=n=>!!n?.error||n?.ink===errorInk51;
function scopeKey55(sc){
 if(!sc)return '';
 if(sc.kind==='paper')return 'paper';
 if(sc.kind==='common')return 'common';
 if(sc.kind==='chapter')return 'ch:'+sc.id+':'+(sc.sec||0);
 return ''
}
function parseScopeKey55(v){
 if(!v)return null;
 if(v==='paper')return {kind:'paper'};
 if(v==='common')return {kind:'common'};
 if(v.startsWith('ch:')){const [,cid,csec]=v.split(':');return {kind:'chapter',id:cid,sec:+csec||0}}
 return null
}
function dedupeScopes55(list){
 const out=[],seen=new Set();
 for(const sc of list||[]){const k=scopeKey55(sc);if(k&&!seen.has(k)){seen.add(k);out.push(sc)}}
 return out
}
function noteScopes55(n,mine){
 if(!n)return [];
 if(Array.isArray(n.scopes))return dedupeScopes55(n.scopes);
 if(n.scope)return dedupeScopes55([n.scope]);
 if(mine&&(n.ink??-1)>=0&&n.ink<=6){const d=defaultScopeForInk55(n.ink);return d?[d]:[]}
 return []
}
function syncNoteScopes55(n,list){
 const next=dedupeScopes55(list);
 if(next.length){n.scopes=next;n.scope=next[0]}
 else{n.scopes=[];delete n.scope}
 if(isError51(n))n.ink=errorInk51;
 else if(isDoubt55(n))n.ink=doubtInk55;
 else if(next.length)n.ink=scopeInk55(next[0]);
 else if(n.ink===doubtInk55||n.ink===errorInk51)n.ink=0
}
function chapterInk55(id){
 if(id==='part1')return 0;if(id==='part2')return 1;if(id==='part3')return 2;if(id==='part4')return 3;
 if(id==='part0'||id==='part5')return 5;
 const idx=chapterList().findIndex(x=>x.id===id);
 return idx>=0?idx%4:0
}
function scopeInk55(scope){
 if(!scope)return 0;
 if(scope.kind==='paper')return 4;
 if(scope.kind==='common')return 6;
 if(scope.kind==='chapter')return chapterInk55(scope.id);
 return 0
}
function shortScopeLabel55(scope){
 if(!scope)return '';
 if(scope.kind==='paper')return '小论文';
 if(scope.kind==='common')return '通用';
 if(scope.kind==='chapter'){
  const ch=chapterList().find(x=>x.id===scope.id);
  const title=ch?.title||'';
  const m=title.match(/^(绪论|结语|第[一二三四五六七八九十]+章)/);
  let head=m?m[1]:title.slice(0,4)||scope.id;
  if(scope.sec){
   head=head.replace(/^第([一二三四五六七八九十]+)章$/,'$1');
   return head+'·'+scope.sec
  }
  return head
 }
 return ''
}
function defaultScopeForInk55(i){
 if(i===0)return {kind:'chapter',id:'part1',sec:0};
 if(i===1)return {kind:'chapter',id:'part2',sec:0};
 if(i===2)return {kind:'chapter',id:'part3',sec:0};
 if(i===3)return {kind:'chapter',id:'part4',sec:0};
 if(i===4)return {kind:'paper'};
 if(i===5)return {kind:'chapter',id:'part0',sec:0};
 if(i===6)return {kind:'common'};
 return null
}
function noteScopeDisplay55(n,mine){
 return noteScopes55(n,mine).map(shortScopeLabel55).filter(Boolean).join(' ')
}
const NC19=['#c0392b','#1f5fbf','#2e8b57','#d9822b'],NCN19=['红','蓝','绿','橙'];
function blocks42(t){const out=[],lines=String(t||'').split('\n');let buf=[],tab=[];const sep=l=>/^\s*\|(\s*:?-{2,}:?\s*\|)+\s*$/.test(l),cells=l=>{const t=l.trim().replace(/^\|/,'').replace(/\|$/,''),out=[];let cur='',d=0;for(let i=0;i<t.length;i++){const ch=t[i];if(ch==='{'&&/^\{[1-4]\|/.test(t.slice(i,i+3))){d++;cur+=t.slice(i,i+3);i+=2;continue}if(ch==='}'&&d){d--;cur+=ch;continue}if(ch==='|'&&!d){out.push(cur.trim());cur='';continue}cur+=ch}out.push(cur.trim());return out};
 const cell=(tag,c)=>{const kids=[];c.split(/<br\s*\/?>/i).forEach((x,i)=>{if(i)kids.push(h('br'));kids.push(...rich19(x))});return h(tag,{},...kids)};
 const flushB=()=>{if(buf.length){out.push(h('div',{class:'txt42'},...rich19(buf.join('\n'))));buf=[]}};
 const flushT=()=>{if(!tab.length)return;const rows=tab.filter(l=>!sep(l)).map(cells),hd=tab.length>1&&sep(tab[1]);const tb=h('table',{class:'t42'});rows.forEach((r,i)=>tb.append(h('tr',{},...r.map(c=>cell(hd&&!i?'th':'td',c)))));out.push(h('div',{class:'tw42'},tb));tab=[]};
 let abc=false;for(const l of lines){if(l.includes('{abc}'))abc=true;const row=l.replace(/^\{=[lcr]\}/,'');if(!abc&&/^\s*\|/.test(row)){flushB();tab.push(row)}else{flushT();buf.push(l)}if(l.includes('{/abc}'))abc=false}
 flushT();flushB();return out}
function abcLoad19(){return window.abcLib19||(window.abcLib19=new Promise((ok,no)=>{if(window.ABCJS)return ok(window.ABCJS);const sc=document.createElement('script');sc.src='abcjs/abcjs-basic-min.js?v=673';sc.onload=()=>ok(window.ABCJS);sc.onerror=no;document.head.appendChild(sc)}))}
function abcMarks19(pane,src){String(src).split('\n').forEach(l=>{const m=l.match(/^%mark\s+([\d.,\s]+?)\s+([1-4])\s*$/);if(!m)return;const col=NC19[+m[2]-1];m[1].split(/[\s,]+/).filter(Boolean).forEach(id=>{const q=id.split('.'),[a,b]=q.slice(-2);pane.querySelectorAll((q.length>2?'.abcjs-v'+q[0]:'')+'.abcjs-mm'+a+'.abcjs-n'+b).forEach(g=>{g.setAttribute('fill',col);g.style.fill=col;g.querySelectorAll('path').forEach(x=>{x.setAttribute('fill',col);if(x.getAttribute('stroke'))x.setAttribute('stroke',col)})})})})}
function abcFit19(pane){const sv=pane.querySelector('svg');if(!sv)return;let bb;try{bb=sv.getBBox()}catch(e){return}if(!bb||!bb.width){if(pane.isConnected&&!(pane.dataset.fit>5)){pane.dataset.fit=(+pane.dataset.fit||0)+1;setTimeout(()=>abcFit19(pane),300)}return}const m=6,w=bb.width+2*m,h=bb.height+2*m;sv.setAttribute('viewBox',(bb.x-m)+' '+(bb.y-m)+' '+w+' '+h);sv.style.width='100%';sv.style.height='100%';Object.assign(pane.style,{display:'block',paddingBottom:'0',margin:'0 auto',width:'100%',maxWidth:Math.round(w*.8)+'px',aspectRatio:w+' / '+h})}
function abcBox19(src){const box=h('div',{class:'abc19',contenteditable:'false','data-abc':src}),pane=h('div',{class:'abc19-svg'});box.appendChild(pane);let tries=0;const go=()=>{if(!box.isConnected){if(++tries<240)requestAnimationFrame(go);return}abcLoad19().then(A=>{if(!A)return;const fg=getComputedStyle(box).color||'#2b2622';try{A.renderAbc(pane,src,{responsive:'resize',add_classes:true,foregroundColor:fg,paddingtop:6,paddingbottom:18,paddingleft:2,paddingright:2});abcMarks19(pane,src);abcFit19(pane)}catch(e){pane.textContent=src}}).catch(()=>{pane.textContent=src})};requestAnimationFrame(go);return box}
const images148=window.WorkbenchImages148?.({h,db:sessionDB,message:t=>{message(t);const s=[...document.querySelectorAll('dialog[open]')].at(-1)?.querySelector('[data-note-sync]');if(s)s.textContent=t}});
function parseRuns19(t){
 t=String(t||'');
 const runs=[];
 const push=(text,bold,color)=>{
  if(!text)return;
  const last=runs[runs.length-1];
  if(last&&last.bold===bold&&last.color===color)last.text+=text;
  else runs.push({text,bold,color});
 };
 const findCloseBrace=(s,from)=>{
  let depth=1;
  for(let j=from;j<s.length;j++){
   if(s[j]==='{'){depth++;continue}
   if(s[j]==='}'){depth--;if(depth===0)return j}
  }
  return -1;
 };
 const findCloseBold=(s,from)=>{
  for(let j=from;j<s.length-1;j++){
   if(s[j]==='{'&&/^\{[1-4]\|/.test(s.slice(j,j+3))){
    const cb=findCloseBrace(s,j+3);
    if(cb>=0){j=cb;continue}
   }
   if(s[j]==='*'&&s[j+1]==='*'){if(j>from)return j}
  }
  return -1;
 };
 const walk=(s,bold,color)=>{
  let i=0,buf='';
  const flush=()=>{if(buf){push(buf,bold,color);buf=''}};
  while(i<s.length){
   if(s[i]==='{'&&/^\{[1-4]\|/.test(s.slice(i,i+3))){
    const k=+s[i+1],cb=findCloseBrace(s,i+3);
    if(cb>=0){flush();walk(s.slice(i+3,cb),bold,k);i=cb+1;continue}
    // Heal legacy unclosed color tag (e.g. broken "{2|..." saved by old regex bug) to end of line
    const eol=s.indexOf('\n',i+3),end=eol<0?s.length:eol;
    flush();walk(s.slice(i+3,end),bold,k);i=end;continue
   }
   if(s[i]==='*'&&s[i+1]==='*'){
    const cb=findCloseBold(s,i+2);
    if(cb>=0){flush();walk(s.slice(i+2,cb),true,color);i=cb+2;continue}
    // Heal legacy unclosed "**{k|..." prefix
    if(/^\{[1-4]\|/.test(s.slice(i+2,i+5))){
     const eol=s.indexOf('\n',i+2),end=eol<0?s.length:eol;
     flush();walk(s.slice(i+2,end),true,color);i=end;continue
    }
   }
   buf+=s[i++];
  }
  flush();
 };
 walk(t,false,0);
 return runs
}
function runsToNodes19(runs){
 return runs.map(r=>{
  let el=r.text;
  if(r.bold)el=h('strong',{},el);
  if(r.color)el=h('span',{class:'nc nc-'+r.color,'data-nc':String(r.color),style:'color:'+NC19[r.color-1]},el);
  return el
 })
}
function rich19(t){
 t=String(t||'');
 if(/\{(abc|img)\}[\s\S]*?\{\/\1\}/.test(t)){
  const out=[],re=/\n?\{(abc|img)\}\n?([\s\S]*?)\n?\{\/\1\}\n?/g;let i=0,m;
  while((m=re.exec(t))){
   if(m.index>i)out.push(...rich19(t.slice(i,m.index)));
   out.push(m[1]==='img'?images148?.figure(m[2])||'［图］':abcBox19(m[2].trim()));
   i=re.lastIndex
  }
  if(i<t.length)out.push(...rich19(t.slice(i)));
  return out
 }
 const runs=parseRuns19(t);
 if(/^\{=[lcr]\}/m.test(t)){
  // Split styled runs cleanly across lines BEFORE extracting {=l/c/r} so alignment never shatters cross-line color/bold
  const lines=[[]];
  for(const r of runs){
   const parts=r.text.split('\n');
   parts.forEach((p,idx)=>{if(idx)lines.push([]);if(p)lines[lines.length-1].push({text:p,bold:r.bold,color:r.color})});
  }
  return lines.map(lr=>{
   let al='left';
   if(lr.length&&/^\{=([lcr])\}/.test(lr[0].text)){
    const m=lr[0].text.match(/^\{=([lcr])\}/);
    al={l:'left',c:'center',r:'right'}[m[1]];
    lr[0]={...lr[0],text:lr[0].text.slice(4)};
    if(!lr[0].text)lr.shift()
   }
   const nodes=runsToNodes19(lr);
   return h('div',{class:'al19',style:'text-align:'+al},...(nodes.length?nodes:[h('br')]))
  })
 }
 return runsToNodes19(runs)
}
function plain19(t){
 let s=String(t||'').replace(/\{img\}([\s\S]*?)\{\/img\}/g,(m,x)=>/ p \d/.test(x)?'［谱例］':'［图］').replace(/\{abc\}[\s\S]*?\{\/abc\}/g,'［谱例］').replace(/^\{=[lcr]\}/gm,'');
 for(let step=0;step<6;step++){
  const next=s.replace(/\{[1-4]\|([^{}]*)\}/g,'$1').replace(/\*\*([\s\S]+?)\*\*/g,'$1');
  if(next===s)break;s=next
 }
 return s.replace(/\{[1-4]\|/g,'')
}
function ncIdx19(c){c=String(c||'').toLowerCase().replace(/\s/g,'');if(!c)return -1;return NC19.findIndex(x=>{const r=[1,3,5].map(k=>parseInt(x.slice(k,k+2),16));return c===x||c==='rgb('+r.join(',')+')'})}
function ser19(node){
 // State-tracking, per-line, zero-nesting serializer: never emits nested ** / {k|} or cross-line formatting spans
 const lines=[{align:'',runs:[],raw:null}];
 let needNewLine=false;
 const curLine=()=>lines[lines.length-1];
 const startLine=(align='')=>{lines.push({align,runs:[],raw:null});needNewLine=false};
 const pushText=(txt,bold,color)=>{
  if(!txt)return;
  const parts=txt.split('\n');
  parts.forEach((p,idx)=>{
   if(idx){startLine(curLine().align)}
   else if(needNewLine){startLine('')}
   if(!p)return;
   const ln=curLine(),last=ln.runs[ln.runs.length-1];
   if(last&&last.bold===bold&&last.color===color)last.text+=p;
   else ln.runs.push({text:p,bold,color});
  });
 };
 const walk=(el,bold,color)=>{
  for(const c of el.childNodes){
   if(c.nodeType===3){pushText(c.data,bold,color);continue}
   if(c.nodeType!==1)continue;
   const tg=c.tagName;
   if(c.dataset?.img!=null){
    if(curLine().runs.length||curLine().raw!=null)startLine('');
    curLine().raw='{img}'+c.dataset.img+'{/img}';
    needNewLine=true;continue
   }
   if(c.dataset&&c.dataset.abc!=null){
    if(curLine().runs.length||curLine().raw!=null)startLine('');
    curLine().raw='{abc}\n'+c.dataset.abc+'\n{/abc}';
    needNewLine=true;continue
   }
   if(tg==='BR'){
    if(needNewLine){startLine('');continue}
    startLine(curLine().align);continue
   }
   const fw=String(c.style?.fontWeight||'').toLowerCase();
   const nextBold=(tg==='B'||tg==='STRONG'||+fw>=600||fw==='bold')?true:((fw==='normal'||(fw&&+fw>0&&+fw<=400))?false:bold);
   const rawCol=String(c.getAttribute('color')||c.style?.color||'').toLowerCase().replace(/\s/g,'');
   let nextColor=color;
   if(rawCol==='#010203'||rawCol==='rgb(1,2,3)')nextColor=-1;
   else{
    const ci=ncIdx19(rawCol);
    if(ci>=0)nextColor=ci;
    else if(c.dataset?.nc&&+c.dataset.nc>=1&&+c.dataset.nc<=4)nextColor=+c.dataset.nc-1;
   }
   if(tg==='DIV'||tg==='P'){
    const al=String(c.style?.textAlign||c.getAttribute('align')||'').toLowerCase();
    const mk=al==='center'?'{=c}':al==='right'?'{=r}':'';
    if(needNewLine||curLine().runs.length||curLine().raw!=null)startLine(mk);
    else if(mk)curLine().align=mk;
    const beforeIdx=lines.length-1;
    // If block contains only a single placeholder <br>, keep one empty line without adding a trailing extra line
    const onlyBr=c.childNodes.length===1&&c.childNodes[0].nodeType===1&&c.childNodes[0].tagName==='BR';
    if(!onlyBr){
     walk(c,nextBold,nextColor);
     // Trim single trailing phantom <br> Chrome puts at end of a non-empty <div>
     if(lines.length-1>beforeIdx&&!curLine().runs.length&&curLine().raw==null&&c.lastChild?.nodeType===1&&c.lastChild.tagName==='BR')lines.pop();
    }
    needNewLine=true;continue
   }
   walk(c,nextBold,nextColor);
  }
 };
 walk(node,false,-1);
 const out=lines.map(ln=>{
  if(ln.raw!=null)return ln.raw;
  let body='';
  for(const r of ln.runs){
   if(!r.text)continue;
   if(!r.text.trim()){body+=r.text;continue}
   let seg=r.text;
   if(r.bold)seg='**'+seg+'**';
   if(r.color>=0)seg='{'+(r.color+1)+'|'+seg+'}';
   body+=seg;
  }
  return ln.align+body
 }).join('\n');
 return plain19(out).trim()?out.replace(/(\{\/img\})\n+$/,'$1'):''
}
function richEditor19(value,onchange,placeholder){
 const ed=h('div',{class:'rich-ed',contenteditable:'true',role:'textbox','aria-multiline':'true','aria-label':'编辑笔记','data-ph':placeholder||''},...rich19(value));
 for(const sp of [...ed.querySelectorAll('span.nc')].reverse()){const f=document.createElement('font');f.setAttribute('color',NC19[(+sp.dataset.nc||0)-1]||sp.style.color);if(sp.dataset.nc)f.dataset.nc=sp.dataset.nc;f.append(...sp.childNodes);sp.replaceWith(f)}
 let edTimer=0,composing=false;
 const sync=()=>{clearTimeout(edTimer);edTimer=0;ed.classList.toggle('empty',!ed.textContent.trim());onchange(ser19(ed))};
 const sched=()=>{ed.classList.toggle('empty',!ed.textContent.trim());if(composing)return;clearTimeout(edTimer);edTimer=setTimeout(sync,300)};
 ed.addEventListener('compositionstart',()=>{composing=true});
 ed.addEventListener('compositionend',()=>{composing=false;sync()});
 ed.addEventListener('input',sched);
 ed.addEventListener('blur',()=>{if(composing){composing=false;sync()}else if(edTimer)sync()});
 ed.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();document.execCommand('insertLineBreak')}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='b'){e.preventDefault();cmd('bold')}});
 ed.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'))});
 const cmd=(c,v)=>{ed.focus();document.execCommand('styleWithCSS',false,false);document.execCommand(c,false,v);unwrapSentinel();sync()};
 const unwrapSentinel=()=>{
  for(const el of [...ed.querySelectorAll('font[color],span[style*="color"]')]){
   const col=String(el.getAttribute('color')||el.style?.color||'').toLowerCase().replace(/\s/g,'');
   if(col==='#010203'||col==='rgb(1,2,3)'||el.tagName==='FONT'&&!el.getAttribute('color')){
    el.removeAttribute('color');el.style.removeProperty('color');
    if(!el.getAttribute('style')&&el.attributes.length===0)el.replaceWith(...el.childNodes);
    else if(el.tagName==='FONT'&&!el.getAttribute('style'))el.replaceWith(...el.childNodes);
   }
  }
 };
 const clearColor=()=>{ed.focus();document.execCommand('styleWithCSS',false,false);document.execCommand('foreColor',false,'#010203');unwrapSentinel();sync()};
 const clearAll=()=>{
  ed.focus();
  document.execCommand('styleWithCSS',false,false);
  document.execCommand('foreColor',false,'#010203');
  document.execCommand('removeFormat',false,null);
  document.execCommand('unlink',false,null);
  unwrapSentinel();
  const sel=getSelection(),rg=sel?.rangeCount?sel.getRangeAt(0):null;
  if(rg&&!rg.collapsed){
   for(const el of [...ed.querySelectorAll('font,span[style]')]){
    try{const r=document.createRange();r.selectNodeContents(el);if(rg.compareBoundaryPoints(Range.START_TO_END,r)>=0&&rg.compareBoundaryPoints(Range.END_TO_START,r)<=0&&!el.textContent.trim()){el.remove()}}catch{}
   }
  }
  sync()
 };
 const tb=(label,fn,attrs={})=>{const b=h('button',{type:'button',...attrs},label);b.onmousedown=e=>e.preventDefault();b.onclick=fn;return b};
 const alignLines=al=>{ed.focus();const sel=getSelection();let rg=sel?.rangeCount&&ed.contains(sel.anchorNode)?sel.getRangeAt(0).cloneRange():null;if(!rg){rg=document.createRange();rg.selectNodeContents(ed);rg.collapse(false)}const mkS=document.createElement('span'),mkE=document.createElement('span');mkS.setAttribute('data-almk','s');mkE.setAttribute('data-almk','e');const collapsed=rg.collapsed;if(collapsed){rg.insertNode(mkS)}else{const rE=rg.cloneRange();rE.collapse(false);rE.insertNode(mkE);const rS=rg.cloneRange();rS.collapse(true);rS.insertNode(mkS)}const rowsOf=nodes=>{const rows=[[]];for(const ch of nodes){if(ch.nodeType===3){ch.data.split('\n').forEach((x,i)=>{if(i)rows.push([]);if(x)rows.at(-1).push(document.createTextNode(x))});continue}if(ch.nodeType!==1)continue;if(ch.tagName==='BR'){rows.push([]);continue}if(ch.matches('[data-abc],[data-img]')||ch.hasAttribute('data-almk')||!ch.childNodes.length){rows.at(-1).push(ch);continue}rowsOf([...ch.childNodes]).forEach((r,i)=>{if(i)rows.push([]);if(r.length){const w=ch.cloneNode(false);w.append(...r);rows.at(-1).push(w)}})}return rows};const splitInto=(nodes,baseAl)=>{const rows=rowsOf(nodes);if(rows.length>1&&!rows.at(-1).length)rows.pop();return rows.map(r=>{const d=h('div',{class:'al19'},...r);if(baseAl)d.style.textAlign=baseAl;return d})};const rebuilt=[];let loose=[];const flushLoose=()=>{if(!loose.length)return;rebuilt.push(...splitInto(loose,''));loose=[]};for(const ch of [...ed.childNodes]){if(ch.nodeType===1&&ch.matches('[data-abc],[data-img]')){flushLoose();rebuilt.push(ch);continue}if(ch.nodeType===1&&(ch.tagName==='DIV'||ch.tagName==='P')){flushLoose();const curAl=String(ch.style?.textAlign||ch.getAttribute('align')||'').toLowerCase();const baseAl=(curAl==='center'||curAl==='right')?curAl:'';rebuilt.push(...splitInto([...ch.childNodes],baseAl));continue}loose.push(ch)}flushLoose();if(!rebuilt.length){const d=h('div',{class:'al19'},mkS,h('br'));rebuilt.push(d)}ed.replaceChildren(...rebuilt);const blks=[...ed.children];const sNode=ed.querySelector('[data-almk="s"]'),eNode=collapsed?sNode:ed.querySelector('[data-almk="e"]');let i1=blks.findIndex(b=>sNode&&b.contains(sNode)),i2=blks.findIndex(b=>eNode&&b.contains(eNode));if(i1<0)i1=0;if(i2<0)i2=i1;if(i1>i2)[i1,i2]=[i2,i1];if(!collapsed&&sNode&&eNode){
  // 只动选中的：选区边上没带到字的行不算；一行里选的是整句，就把这几句单独分成一行
  const part=(row,mark,after)=>{const r=document.createRange();r.selectNodeContents(row);if(after)r.setStartAfter(mark);else r.setEndBefore(mark);return r};
  const cut=(i,mark,keep)=>{const row=blks[i],r=document.createRange();r.selectNodeContents(row);if(keep)r.setStartAfter(mark);else r.setStartBefore(mark);const d=h('div',{class:'al19'},r.extractContents());if(row.style.textAlign)d.style.textAlign=row.style.textAlign;row.after(d);blks.splice(i+1,0,d)};
  const stop=/[。！？!?；;…][”’」』）)"]*\s*$|\.["”’)]*\s+$/;
  if(i2>i1&&!part(blks[i2],eNode,false).toString().trim())i2--;
  if(i1<i2&&!part(blks[i1],sNode,true).toString().trim())i1++;
  if(blks[i2].contains(eNode)){
   const next=eNode.nextSibling,m=next?.nodeType===3&&next.data.match(/^[。！？!?；;…]+[”’」』）)"]*/);
   if(m&&m[0].length<next.data.length){next.splitText(m[0].length);next.after(eNode)}
   if(part(blks[i2],eNode,true).toString().trim()&&stop.test(part(blks[i2],eNode,false).toString()+(eNode.nextSibling?.nodeType===3&&/^\s/.test(eNode.nextSibling.data)?' ':'')))cut(i2,eNode,true)
  }
  if(blks[i1].contains(sNode)&&stop.test(part(blks[i1],sNode,false).toString())){cut(i1,sNode,false);i1++;i2++}
 }
 for(const b of blks)if(!b.matches('[data-abc],[data-img]')&&!b.textContent&&!b.querySelector('br,[data-abc],[data-img]'))b.append(h('br'));
 for(let i=i1;i<=i2;i++){const b=blks[i];if(b.matches('[data-abc],[data-img]'))continue;b.style.textAlign=al==='left'?'':al}const nr=document.createRange();if(sNode){nr.setStartBefore(sNode);if(collapsed||!eNode){nr.collapse(true)}else{nr.setEndBefore(eNode)}sNode.remove();if(eNode&&eNode!==sNode)eNode.remove();sel.removeAllRanges();sel.addRange(nr)}sync()};
 const bar=h('div',{class:'rich-bar'},tb('B',()=>cmd('bold'),{class:'rb-bold',title:'加粗（Ctrl+B）','aria-label':'加粗'}),tb('A',clearColor,{class:'rb-col rb-black',title:'改回原字色','aria-label':'原色'}),...NC19.map((c,i)=>tb('A',()=>cmd('foreColor',c),{class:'rb-col rb-col-'+(i+1),style:'color:'+c,title:NCN19[i]+'字','aria-label':NCN19[i]+'字'})),...[['left','居左','M3 4h14M3 8h9M3 12h14M3 16h9'],['center','居中','M3 4h14M6 8h8M3 12h14M6 16h8'],['right','居右','M3 4h14M8 8h9M3 12h14M8 16h9']].map(([c,t,d])=>{const b=tb('',()=>alignLines(c),{class:'rb-al',title:t+'（当前行/选中行）','aria-label':t});b.innerHTML='<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="'+d+'" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>';return b}),...(images148?.attach(ed,sync)||[]),tb('清除格式',clearAll,{class:'rb-clear',title:'选中文字后清除加粗和颜色'}));
 ed.classList.toggle('empty',!String(value||'').trim());
 return {ed,bar,flush:()=>{if(edTimer||composing)sync()},alive:()=>ed.isConnected}
}
function clearReader(){
 flushAllPending();sourceEpoch++;photos.disconnect();photoQueue.length=0;revision++;current?.dispose();current=null;if(!location.hash.startsWith('#/doc/'))freeOcrWorker();urls.forEach(u=>URL.revokeObjectURL(u));urls=[];
 document.body.classList.remove('reading');$('.inkpop')?.remove();
 if(prevPack&&prevPack!==pack){resetPDF24();clearAssets24()}
}
// Encrypted content cache. No decrypted pages or credentials are written here.
const cipherCache24='thesis-library-cipher-24';
const disk24=typeof caches==='undefined'||location.hostname==='127.0.0.1'?Promise.resolve(null):caches.open(cipherCache24).catch(()=>null);
const inflight24=new Map();
let prune24=Promise.resolve(),pruneTimer24=0,priorityUntil24=0;
const progress52=new Map();
function loadStatus52(v,root){
 const ids=pack?.index?.files?.[v.file]?.[2];
 if(!Array.isArray(ids)||!pack?.online)return;
 const timer=setInterval(()=>{
  const line=root.querySelector('.loading');
  if(!root.isConnected||!line){clearInterval(timer);return}
  const state=ids.map(k=>progress52.get(k)).filter(Boolean);
  if(!state.length)return;
  const bytes=state.reduce((n,x)=>n+x.bytes,0);
  const label=state.some(x=>x.attempt)?'正在重试原页':'正在载入原页';
  line.textContent=label+(bytes?' · 已接收 '+Math.ceil(bytes/1024)+' KB':'…')
 },450)
}
function schedulePrune24(c){
 if(pruneTimer24)return;
 pruneTimer24=setTimeout(()=>{
  pruneTimer24=0;
  prune24=prune24.catch(()=>{}).then(async()=>{
   const keys=await c.keys();
   // At most 72 full PDF blocks, plus text, index and a bounded image set.
   for(const [folder,limit] of [['p',72],['i',40],['t',120],['f',2],['c',3]]){
    const group=keys.filter(r=>r.url.includes('/vault/'+folder+'/'));
    for(const req of group.slice(0,Math.max(0,group.length-limit)))await c.delete(req)
   }
  }).catch(()=>{})
 },1500)
}
async function hashed24(buf,hash){
 const sig=await crypto.subtle.digest('SHA-256',buf);
 return Array.from(new Uint8Array(sig),x=>x.toString(16).padStart(2,'0')).join('')===hash
}
// Background downloads (hashes in idle24) stop as soon as something on screen needs the connection.
let urgent24=0;const idle24=new Map();
function hold24(job){
 urgent24++;for(const c of idle24.values())c?.abort();
 return job.finally(()=>{urgent24--})
}
async function download52(url,hash,priority,attempt){
 const ctrl=new AbortController(),state={bytes:0,attempt},quiet=idle24.has(hash);
 if(quiet){if(urgent24)throw Error('paused');idle24.set(hash,ctrl)}
 progress52.set(hash,state);
 let timer,release;
 if(!quiet)hold24(new Promise(ok=>{release=ok}));
 const arm=ms=>{clearTimeout(timer);timer=setTimeout(()=>ctrl.abort(),ms)};
 try{
  arm([24000,36000,50000][attempt]);
  const res=await fetch(attempt?url+'?retry='+attempt:url,{priority,cache:attempt?'reload':'force-cache',credentials:'omit',redirect:'error',signal:ctrl.signal});
  if(!res.ok||!res.body)throw Error('fetch');
  // Time out stalled transfers only. A slow connection can keep making progress.
  const reader=res.body.getReader(),blocks=[];
  let size=0;
  for(;;){
   arm(20000+10000*attempt);
   const {done,value}=await reader.read();
   if(done)break;
   if(value.byteLength){size+=value.byteLength;state.bytes=size;blocks.push(value)}
  }
  clearTimeout(timer);
  const data=new Uint8Array(size);
  let pos=0;for(const block of blocks){data.set(block,pos);pos+=block.length}
  if(!await hashed24(data,hash))throw Error('digest');
  return data.buffer
 }finally{clearTimeout(timer);progress52.delete(hash);release?.()}
}
// Encrypted blocks live in four data repositories, chosen by the first hex digit of the hash.
// The former address beside the app stays the cache key.
function shardNum24(folder,hash){
 const k=parseInt(hash[0],16);
 return folder==='f'?4:(k>>2)+(k&2?5:0)
}
function shard24(folder,hash){
 return new URL('/thesis-vault-'+shardNum24(folder,hash)+'/'+folder+'/'+hash+'.bin',location.origin).href
}
function rawShard24(folder,hash){
 return 'https://raw.githubusercontent.com/a15888007552-source/thesis-vault-'+shardNum24(folder,hash)+'/main/'+folder+'/'+hash+'.bin'
}
function encrypted24(folder,hash,priority='high'){
 if(!/^[ctpif]$/.test(folder)||!/^[0-9a-f]{64}$/.test(hash))return Promise.reject(Error('address'));
 if(priority!=='low')idle24.delete(hash);
 if(inflight24.has(hash))return inflight24.get(hash);
 if(priority==='low')idle24.set(hash,null);
 const job=(async()=>{
  const url=new URL('vault/'+folder+'/'+hash+'.bin',document.baseURI).href,c=await disk24;
  if(c)try{
   const hit=await c.match(url);
   if(hit){
    const data=await hit.arrayBuffer();
    if(await hashed24(data,hash))return new Uint8Array(data);
    await c.delete(url)
   }
  }catch{}
  const urls=[shard24(folder,hash)];
  if(location.hostname!=='127.0.0.1'&&location.hostname!=='localhost')urls.push(rawShard24(folder,hash));
  for(let i=0;i<3;i++){
   const target=urls[i===1&&urls.length>1?1:0];
   try{
    const data=await download52(target,hash,priority,i);
    if(c&&location.hostname!=='127.0.0.1')c.put(url,new Response(data.slice(0),{headers:{'Content-Type':'application/octet-stream'}})).then(()=>schedulePrune24(c)).catch(()=>{});
    return new Uint8Array(data)
   }catch(e){if(i===2||idle24.has(hash))throw e;await new Promise(ok=>setTimeout(ok,180*(i+1)))}
  }
 })().finally(()=>{inflight24.delete(hash);idle24.delete(hash)});
 inflight24.set(hash,job);return job
}
// Only the books read last: the whole library is several hundred MB and would crowd out everything else.
function background24(index,stop,split){
 if(navigator.connection?.saveData||['slow-2g','2g'].includes(navigator.connection?.effectiveType))return;
 const batch=new Map(),add=(f,h)=>{if(h)batch.set(h,f)};
 const pre=(v,body)=>{
  if(!v||split(v.content))return;add('t',index.texts[v.content]);
  const row=index.files[v.file];if(!row||!body||row[1]!=='application/pdf')return;
  if(row[0]<=6291456)row[2].forEach(h=>add('p',h));
  else{add('p',row[2][0]);add('p',row[2].at(-1))}
 };
 const recent=index.docs.filter(d=>read('thesis:resume:'+d.id,null)).sort((a,b)=>(read('thesis:resume:'+b.id,{}).time||0)-(read('thesis:resume:'+a.id,{}).time||0)).slice(0,5);
 recent.forEach(d=>pre(d.versions[(read('thesis:resume:'+d.id,{}).v||1)-1],true));
 const q=Array.from(batch);
 const next=async()=>{
  const c=await disk24;if(!c||stop())return;
  const keys=await c.keys(),present=new Set(keys.map(r=>r.url.split('/').pop().split('.')[0]));
  let pCount=keys.filter(r=>r.url.includes('/vault/p/')).length;
  const worker=async()=>{
   while(q.length&&!stop()){
    if(document.hidden||location.hash.startsWith('#/doc/')||location.hash.startsWith('#/opera')||urgent24||Date.now()<priorityUntil24||!navigator.onLine){await new Promise(ok=>setTimeout(ok,900));continue}
    const [hash,f]=q.shift();
    if(present.has(hash))continue;
    if(f==='p'&&pCount>=57)continue;
    try{await encrypted24(f,hash,'low');present.add(hash);if(f==='p')pCount++}catch{if(!navigator.onLine)return;if(urgent24)q.unshift([hash,f])}
   }
  };
  await worker()
 };
 setTimeout(()=>{if(!stop())next().catch(()=>{})},900)
}
const activePDF24=new Map();
let pdfWorker24=null;
function resetPDF24(){
 for(const item of activePDF24.values()){item.closed=true;item.job?.destroy().catch(()=>{})}
 activePDF24.clear();pdfWorker24?.destroy().catch(()=>{});pdfWorker24=null;loader=null;prevKey='';prevPack=null;renderWindow.clear();lastPDF=null
}
function pdfFile(v,file,key){
 const group=pack;
 if(prevPack&&group!==prevPack)resetPDF24();
 const id=file?.online?v.file:key;
 if(activePDF24.has(id)){
  const x=activePDF24.get(id);activePDF24.delete(id);activePDF24.set(id,x);
  return x.task
 }
 while(activePDF24.size>=2){
  const [first,entry]=activePDF24.entries().next().value;
  activePDF24.delete(first);entry.closed=true;entry.job?.destroy().catch(()=>{})
 }
 const item={closed:false,job:null,file:v.file};
 activePDF24.set(id,item);prevPack=group;
 item.task=(async()=>{
  const whole=file?.online&&file.size<=6291456;
  const [lib,data]=await Promise.all([import('./pdf.min.mjs').catch(()=>import('./pdf.min.mjs?retry='+Date.now())),file.slice(0,whole?file.size:131072).arrayBuffer()]);
  if(item.closed||group!==pack)throw Error('closed');
  lib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',document.baseURI).href;
  pdfWorker24||=new lib.PDFWorker({name:'wb-pdf'});
  const options={worker:pdfWorker24,isEvalSupported:false,cMapUrl:new URL('cmaps/',document.baseURI).href,cMapPacked:true,standardFontDataUrl:new URL('standard_fonts/',document.baseURI).href,wasmUrl:new URL('wasm/',document.baseURI).href};
  if(whole)options.data=new Uint8Array(data);
  else{
   class LocalRange extends lib.PDFDataRangeTransport{
    requestDataRange(first,last){
     file.slice(first,last).arrayBuffer().then(raw=>{if(!this.closed)this.onDataRange(first,new Uint8Array(raw))}).catch(()=>{
      if(this.closed||item.closed)return;
      this.closed=true;item.closed=true;
      if(activePDF24.get(id)===item)activePDF24.delete(id);
      item.job?.destroy().catch(()=>{});
      if(prevKey===key&&!document.querySelector('.reader .plane canvas')){const node=$('.reader .plane');node?.replaceChildren(btn('重新载入',route))}
     })
    }
    abort(){this.closed=true}
   }
   Object.assign(options,{range:new LocalRange(file.size,new Uint8Array(data)),length:file.size,rangeChunkSize:131072,disableAutoFetch:true,disableStream:true})
  }
  const job=item.job=lib.getDocument(options);loader=job;prevKey=key;
  const pdf=await job.promise;mappers88.set(pdf,lib.PagesMapper?.instance);return [lib,pdf,item]
 })().catch(e=>{if(activePDF24.get(id)===item)activePDF24.delete(id);throw e});
 return item.task
}
function forgetPDF52(file,key,item){
 const id=file?.online?item?.file:key;
 if(!item||activePDF24.get(id)!==item)return;
 activePDF24.delete(id);item.closed=true;item.job?.destroy().catch(()=>{})
}
async function section54(v,f,key,pg){
 if(pack?.online&&f?.online&&pack.view.split92?.(v.content))try{
  const [id,n]=await pack.view.pdf92(v.content,pg),[lib,pdf,item]=await pdfFile({file:id},blob(id),key);
  return [lib,pdf,item,n]
 }catch{}
 const off=Math.floor((pg-1)/8)*8,id=v.segments54?.[off/8];
 if(id){
  try{
   const chunk=blob(id),[lib,pdf,item]=await pdfFile({file:id},chunk,key);
   return [lib,pdf,item,pg-off]
  }catch(e){if(!pack?.online)throw e}
 }
 return [...await pdfFile(v,f,key),pg]
}
function ahead24(d,iv,v,r,rev){
 priorityUntil24=Date.now()+3400;
 const f=v.file?blob(v.file):null;
 const min=+v.start||1,max=min+(+v.count||1)-1;
 const pg=Math.min(max,Math.max(min,parseInt(r.P.get('p'),10)||v.default||(d.id==='1918'&&iv===0?8:d.id==='a298'?[5,1,2,2,2,1,2,2,1,1,2][iv]:min)));
 if(f?.type==='application/pdf'&&!v.publicText){
  section54(v,f,code(d.id,iv),pg).then(([,pdf,,n])=>{if(rev===revision)return paintPage(pdf,n)}).catch(()=>{})
 }else if(v.publicText||v.scan||f?.type?.startsWith('image/')){
  scanImage(v,pg,d.title).catch(()=>{})
 }
}


function viewDoc(r){
 if(/^m-p\d+$/.test(r.id)&&!byId(r.id)&&masters122.wait(r.id))return h('p',{class:'loading'},'正在打开原件…');
 let d=byId(r.id),back=link('‹ 返回书库','#/nav','back');
 if(!d||d.locked)return h('div',{class:'denied'},back,h('h1',{},'这份文献保存在你的常用浏览器里'),h('p',{},'用已载入文献的浏览器打开这篇文章，或从书库选择其他原件。'),link('浏览书库','#/nav','wb-btn'));
 document.body.classList.add('reading');
 const iv=Math.max(0,Math.min(d.versions.length-1,parseInt(r.P.get('v')||1,10)-1||0)),v=d.versions[iv];
 let root=h('article',{class:'reader'},h('p',{class:'loading'},'正在打开原件…')),rev=revision;
 loadStatus52(v,root);const notesData=outlineData19||loadOutline19().catch(()=>null),pageData=pack?.view?.split92?.(v.content)?partData92(d,iv,v,Math.max(1,Math.min(+v.count||1,parseInt(r.P.get('p'),10)||1)),notesData):readerData87(v);pack?.view?.prime?.(v);ahead24(d,iv,v,r,rev);Promise.all([pageData,notesData]).then(([a])=>{if(rev===revision)current=reader(root,r,d,iv,v,a,rev)}).catch(e=>{console.error(e.name);root.replaceChildren(back,h('p',{},'文献数据暂时无法载入。',btn('重新载入',route)))});
 return root
}
// Page text is immutable. Return a UTF-16 offset into it, shared with the annotation renderer.
// Each piece retains its exact original indices, including spaces and line endings.
function paper49(text,box,end,pg){
 box.classList.add('paper49');
 const spans=[],body=text.slice(0,end);
 const isByline=s=>s.length<70&&/^[\p{Script=Han}·・.\s-]{2,25}（[\p{Script=Latin} .·’'–-]+）[*＊]?$/u.test(s);
 const blocks=[];
 let at=0;
 for(const m of body.matchAll(/\r?\n(?:[ \t　]*\r?\n)*/g)){
  const line=body.slice(at,m.index),after=body.slice(m.index+m[0].length);
  const soft=line.split('\n').at(-1).trim();
  const para=m[0].trim()===''&&(m[0].split('\n').length>2||!after.length||(
   soft.length>=35&&/[。？！][”」』）]?(?:\[\d+[a-z]?\])?$/i.test(soft)&&after.split('\n',1)[0].trim().length>=35));
  if(!para)continue;
  blocks.push({at,stop:m.index,next:m.index+m[0].length,str:line.trim()});at=m.index+m[0].length
 }
 if(at<body.length)blocks.push({at,stop:end,next:end,str:body.slice(at).trim()});
 const runs=(i,j,el)=>{if(j>i)spans.push({i,j,el})};
 for(const [idx,b] of blocks.entries()){
  const s=b.str,prev=blocks[idx-1]?.str||'',next=blocks[idx+1]?.str||'';
  let kind='para';
  if(!s)kind='empty';
  else if(/^(?:图版|图表|插图|图|表|谱例|例谱)\s*[一二三四五六七八九十0-9A-Z]/u.test(s))kind='cap';
  else if(/^【[^】]{1,22}】$/.test(s)||/^.{1,12}，\d{4}年(?:\d{1,2}月)?(?:\d{1,2}日)?$/.test(s))kind='meta';
  else if(pg===1&&idx<3&&isByline(s))kind='author';
  else if(pg===1&&idx<3&&s.length<=90&&!s.includes('\n')&&(isByline(next)||isByline(prev))&&!/^[“「]/.test(s))kind='title';
  else if(pg===1&&!idx&&/doi\s*[:：]|卷.{0,10}期|Music & Letters/i.test(s))kind='meta';
  else if(!s.includes('\n')&&s.length<=38&&/\p{Script=Han}/u.test(s)&&!/[。；？！，…“”【】\[\]]/.test(s)&&!/[：:]$/.test(s)&&
    (/^(?:第[一二三四五六七八九十0-9]+[章节篇]|[一二三四五六七八九十]+、|\d+(?:\.\d+)*[.、 ]|摘要|关键词|前言|尾声|引言|绪论|结论|结语)/.test(s)||s.length<=24&&next.length>24))kind='head';
  else if(/^[“「]/.test(s)&&(s.includes('\n')||/[：:]$/.test(prev)))kind='quote';
  else if(s.includes('\n'))kind='verse';
  else if(/^【承/.test(s))kind='cont';
  const el=h('span',{class:'line49 '+kind+'49',...(['head','title'].includes(kind)?{role:'heading','aria-level':kind==='title'?1:2}:{})});
  box.append(el);
  let from=b.at;
  for(const m of text.slice(b.at,b.stop).matchAll(/[\[［]\d{1,3}[a-z]?[\]］]|【(?:承|接|续)[^】\n]{1,22}】/gi)){
   const pos=b.at+m.index;
   runs(from,pos,el);
   const token=h('span',{class:m[0][0]==='【'?'carry49':'ref49'});
   runs(pos,pos+m[0].length,token);from=pos+m[0].length
  }
  runs(from,b.stop,el);
  if(b.next>b.stop)runs(b.stop,b.next,h('span',{class:'gap49'}));
  for(let i=spans.length-1;i>=0&&spans[i].i>=b.at;i--)spans[i].p=el
 }
 let cursor=0;
 return {edges:spans.map(r=>r.j),target(offset){
  while(cursor<spans.length&&spans[cursor].j<=offset)cursor++;
  const run=spans[cursor];if(!run)return box;
  if(run.el!==run.p&&!run.el.parentNode)run.p.append(run.el);
  return run.el
 }}
}

function noteBoundary47(text,lang,translation){
 const findBlock=s=>{
  if(!s||!s.includes('\n'))return null;
  const entries=[...s.matchAll(/^[ \t　]*(?:[\[［【](\d{1,3}[a-z]?)[\]］】]|原注[ \t]*(\d{1,3}[a-z]?)[：:]|[脚註]注[ \t]*(\d{1,3}[a-z]?)[：:])[ \t　]*(?=\S)/gim)];
  const label=m=>m[1]||m[2]||m[3];
  for(let i=0;i<entries.length;i++){
   const m=entries[i],num=label(m),before=s.slice(0,m.index);
   if(!before.trim())continue;
   const paired=new RegExp('[\\[［【]'+num+'[\\]］】]','i').test(before);
   const seq=entries[i+1]&&parseInt(label(entries[i+1]),10)===parseInt(num,10)+1;
   const gap=/\n[ \t　]*\r?\n$/.test(before);
   if(!m[2]&&!m[3]&&!paired&&!(seq&&gap&&(/【接[^】\n]{1,16}】|[\[［]\d{1,3}[a-z]?[\]］]/i.test(before))))continue;
   const author=before.match(/^[ 　　\t]*[*＊][ \t　]*(?:作者|译者|本文|通讯作者|The author|Author\b)/im);
   const at=author?.index>0?author.index:m.index;
   return {at,num,author:at!==m.index}
  }
  return null
 };
 const own=findBlock(text);
 if(own)return own.at;
 if(lang!=='original'||!text.includes('\n'))return -1;
 const ref=findBlock(translation);
 if(!ref)return -1;
 if(ref.author){
  const credit=text.match(/^[ \t]*(?:[*＊†][ \t]*(?=\S)|[^\n]{1,130}\bE-?mail\s*:)/im);
  if(credit?.index>0)return credit.index
 }
 const n=ref.num.replace(/[a-z]$/i,c=>'['+c+'’′\'ʹ]');
 const expected=new RegExp('^[ \\t　]*'+n+'[.)]?[ \\t　]+(?=\\S)','gim');
 const starts=[...text.matchAll(expected)].filter(m=>m.index>0);
 if(starts.length)return starts.at(-1).index;
 const ibid=text.match(/^[ \t]*[•*][ \t]+(?:Ebda\.|Ibid\.)/im);
 return ibid?.index>0?ibid.index:-1
}

function renderMasterPaper(root,r,d,iv,v,a,rev){
 document.body.classList.remove('reading');
 const key=code(d.id,iv),ctx34=context34(r),max=+v.count||a.pages?.length||1;
 let curPg=Math.max(1,Math.min(max,parseInt(r.P.get('p'),10)||1));
 const backHref=lastShelf||(v.master?'#/masters':'#/nav');
 const backLabel=lastShelf.startsWith('#/chapters')?'‹ 返回章节':lastShelf.startsWith('#/masters')||!lastShelf?'‹ 返回名师':'‹ 返回书库';
 const scanHref=()=>slug(d.id,{v:iv+1,p:curPg,view:'scan',...ctx34?.params});
 const cite=()=>{const sel=String(window.getSelection?.()||'').trim();openCiteDialog88(d,{v,iv,page:curPg,pageLabel:'第 '+curPg+' 页',quote:sel,includeQuote:!!sel})};
 const focusBtn=btn('专注',e=>{wrap.classList.toggle('focus');e.currentTarget.textContent=wrap.classList.contains('focus')?'退出专注':'专注'});
 const metaText=[d.author,d.journal,(d.year?d.year+' 年':'')+(d.issue?/[月辑卷]/.test(d.issue)?d.issue:'第 '+d.issue+' 期':'')].filter(Boolean).join(' · ');
 const scanLink=h('a',{href:scanHref(),onclick:e=>{e.currentTarget.href=scanHref()}},'原页扫描');
 const bar=h('header',{class:'mp-bar'},
  link(backLabel,backHref,'back'),
  h('div',{class:'mp-bar-title'},h('b',{title:d.title},d.title),metaText?h('small',{},metaText):null),
  h('div',{class:'mp-bar-actions'},
   h('span',{class:'mp-mode-on',role:'status'},'精排批注'),
   scanLink,
   h('i',{class:'mp-sep','aria-hidden':'true'}),
   bigButton42(d),
   btn('归入章节',()=>assignChapter(d,iv,curPg)),
   btn('引用',cite,{title:'复制规范引文 / 脚注'}),
   focusBtn
  )
 );

 const built=masters122.buildPaper(d,v,a.flow);
 const article=built.article;
 const railL=h('div',{class:'pp-rail'}),railR=h('div',{class:'pp-rail'});
 const pop=h('div',{class:'pp-pop',role:'tooltip',hidden:true});
 const addLeft=h('button',{type:'button',class:'mp-col-add',onclick:()=>openNewNote('批注','',curPg,null)},'＋ 批注');
 const addRight=h('button',{type:'button',class:'mp-col-add',onclick:()=>openNewNote('总结','',curPg,null)},'＋ 总结');
 const grid=h('div',{class:'pp-grid'},
  h('aside',{class:'pp-side pp-left','aria-label':'解释、批注与启发'},h('div',{class:'pp-col-h'},h('span',{class:'mp-col-title'},h('span',{},'解释'),h('i'),h('span',{},'批注'),h('i'),h('span',{},'启发')),addLeft),railL),
  article,
  h('aside',{class:'pp-side pp-right','aria-label':'总结'},h('div',{class:'pp-col-h'},h('span',{class:'mp-col-title'},h('span',{},'总结')),addRight),railR)
 );
 const progBar=h('i'),node=h('div',{class:'pp'},h('div',{class:'pp-progress','aria-hidden':'true'},progBar),grid);
 const wrap=h('div',{class:'mp-wrap'},bar,masters122.strip(d.id,bar),node);
 {const f=window.WorkbenchInpage?.button({id:'flow:'+d.id,at:'#/doc/'+d.id,root:wrap,text:()=>article});if(f)bar.querySelector('.mp-sep').after(f)}
 const svg94=(tag,at)=>{const x=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in at)x.setAttribute(k,at[k]);return x};
 const wires=svg94('svg',{class:'pp-wires','aria-hidden':'true'});grid.append(wires);

 const kindInk={'解释':0,'批注':3,'启发':4,'总结':1,'原文':2};
 const inkKind=i=>i===1?'总结':i===2?'原文':i===3?'批注':i===4?'启发':'解释';
 let own=read(key,[]);
 // 随论文一起发布的笔记（如从 Zotero 导入的）：本机还没有的就补进来，删过的不再出现
 {const seed=Array.isArray(a.flow?.seed)?a.flow.seed:[],gone=new Set(Array.isArray(a.flow?.retire)?a.flow.retire:[]),kept=own.filter(n=>!(n&&gone.has(n.id))),have=new Set(kept.map(n=>n&&n.id));const add=seed.filter(n=>n&&n.id&&!have.has(n.id)&&!gone.has(n.id));if((add.length||kept.length!==own.length)&&save(key,kept.concat(add)))own=read(key,[])}
 const visibleNotes=()=>own.filter(n=>n&&!n.hidden);
 const cards=[];
 let lit=[],litHow='',pinned=false,litTimer=0;
 const blobUrls=[],editors=new Map(),nk=n=>String(n?.id||n?.created||JSON.stringify(n));

 function commitNotes(nextOwn,quiet){
  const latest=read(key,[]);
  let merged=nextOwn;
  try{merged=WorkbenchSync24.combine({[key]:own},{[key]:nextOwn},{[key]:latest})[key]}catch{}
  if(!save(key,merged))return false;
  own=merged;
  if(quiet)return true;
  const y=scrollY,was=spots141(node.querySelectorAll('.pp-rail .pp-note'));
  renderCards();
  requestAnimationFrame(()=>settle141(node.querySelectorAll('.pp-rail .pp-note:not(.pp-editing)'),was));
  requestAnimationFrame(()=>requestAnimationFrame(()=>{place();scrollTo(0,y)}));
  return true
 }

 function pageAnchor(pgNum){
  // 这一页没有单独的段落时，停在它前面最近的一页
  for(let n=+pgNum||1;n>0;n--){const el=[...article.querySelectorAll(`[data-page="${n}"]`)].find(x=>!x.closest('.pp-back')&&x.style.display!=='none');if(el)return el}
  return article.querySelector('p,h2,h3')||article
 }

 function unwrapMarks(){
  for(const m of [...article.querySelectorAll('mark.pp-m')]){
   const p=m.parentNode;if(!p)continue;
   while(m.firstChild)p.insertBefore(m.firstChild,m);
   m.remove();p.normalize()
  }
 }

 function renderCards(){
  unlight();unwrapMarks();for(const c of cards)if(!editors.has(c.card))c.card.remove();
  cards.length=0;const open=new Map([...editors].filter(([,e])=>!e.isNew).map(([card,e])=>[e.key,card])); // 正在写的那几条不动，免得没保存的字被冲掉
  for(const n of visibleNotes()){
   const id=String(n.id||n.created||Math.random().toString(36).slice(2));
   const kind=n.kind||inkKind(n.ink);
   const tone=paperKinds88[kind]||'gold';
   const side=n.side||(kind==='总结'||kind==='原文'?'right':'left');
   const mark=(n.quote?paperWrap88(article,n.quote,'pp-c-'+tone,id,n.page):null)||pageAnchor(n.page||1);
   const hasMark=!!article.querySelector(`mark[data-note="${CSS.escape(id)}"]`);
   const del=h('button',{type:'button',class:'pp-tb',onclick:e=>{
    e.stopPropagation();
    if(del.dataset.gone)return;
    if(del.dataset.sure){
     del.dataset.gone='1';node.classList.remove('pp-linked');wires.replaceChildren();
     gone141(card).then(back=>{if(!commitNotes(own.map(x=>nk(x)===nk(n)?{...x,hidden:true,updated:Date.now()}:x))){delete del.dataset.gone;back()}})
    }else{
     del.dataset.sure='1';del.textContent='确认删除';
     setTimeout(()=>{delete del.dataset.sure;del.textContent='删除'},3000)
    }
   }},'删除');
   const pgTag=n.page?h('span',{class:'pp-of'},'第 '+n.page+' 页'):null;
   const card=open.get(nk(n))||h('div',{class:'pp-note pp-c-'+tone,'data-note':id},
    h('div',{class:'pp-nk'},
     h('span',{},h('span',{class:'pp-kd'},kind+(n.title?' · '+n.title:'')),pgTag),
     h('span',{class:'pp-tools'},h('button',{type:'button',class:'pp-tb',onclick:e=>{e.stopPropagation();openEditor(card,n,false)}},'修改'),del)
    ),
    !hasMark&&n.quote?h('p',{class:'pp-q'},'「'+n.quote.slice(0,90)+(n.quote.length>90?'…':'')+'」'):null,
    n.body?paperNoteBody88(n.body):null,
    (n.src||[]).length?h('div',{class:'pp-srcs'},(n.src||[]).filter(x=>/^#\/doc\//.test(x[1]||'')).map(x=>h('a',{class:'pp-src',href:x[1]},x[0]))):null
   );
   cards.push({id,tone,card,mark,side,hasMark,page:n.page||1,note:n});
   if(!editors.has(card))(side==='right'?railR:railL).append(card)
  }
  // 图表笔记随论文发布，不进个人笔记；可以收起，收起状态只记在本机
  for(const n of built.charts){
   const tone=paperKinds88[n.kind]||'gold',side=n.kind==='总结'||n.kind==='原文'?'right':'left',fk='wb:chart-fold:'+n.id;
   const mark=paperWrap88(article,n.quote,'pp-c-'+tone,n.id,n.page)||pageAnchor(n.page),body=document.createElement('template');body.innerHTML=n.html;
   let folded=false;try{folded=localStorage.getItem(fk)==='1'}catch{}
   const box=h('div',{class:'pp-chart',hidden:folded},body.content),fold=h('button',{type:'button',class:'pp-tb','aria-expanded':String(!folded),onclick:e=>{
    e.stopPropagation();box.hidden=!box.hidden;fold.textContent=box.hidden?'展开':'收起';fold.setAttribute('aria-expanded',String(!box.hidden));
    try{box.hidden?localStorage.setItem(fk,'1'):localStorage.removeItem(fk)}catch{}
    place()
   }},folded?'展开':'收起');
   const card=h('div',{class:'pp-note pp-has-chart pp-c-'+tone,'data-note':n.id},h('div',{class:'pp-nk'},h('span',{},h('span',{class:'pp-kd'},n.kind+' · '+n.title),h('span',{class:'pp-of'},'第 '+n.page+' 页')),h('span',{class:'pp-tools'},fold)),box);
   cards.push({id:n.id,tone,card,mark,side,hasMark:!!article.querySelector(`mark[data-note="${CSS.escape(n.id)}"]`),page:n.page,note:n});
   (side==='right'?railR:railL).append(card)
  }
  requestAnimationFrame(place)
 }

 function openEditor(card,n,isNew){
  if(isNew)unlight();else{clearTimeout(litTimer);pinned=true}
  const kinds=['解释','批注','启发','总结','原文'],kindSel=h('select',{class:'pp-in'},kinds.map(k=>h('option',{value:k},k)));
  kindSel.value=n.kind||inkKind(n.ink);
  const titleIn=h('input',{class:'pp-in',placeholder:'小标题（可空）',value:n.title||''});
  let text=n.body||'';
  const rich=richEditor19(text,val=>{text=val},'内容'),body=rich.ed;
  body.setAttribute('aria-label','批注内容');
  const srcIn=h('textarea',{class:'pp-in pp-ta',rows:2,placeholder:'关联书库链接（可空），一行一条：标签 | #/doc/...'});
  srcIn.value=(n.src||[]).map(x=>x[0]+' | '+x[1]).join('\n');
  const quoteEl=n.quote?h('div',{class:'pp-q'},'高亮：'+n.quote):null;
  const newId=n.id||(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,7));
  const store=quiet=>{
   rich.flush();
   const k=kindSel.value,sd=(k==='总结'||k==='原文')?'right':'left';
   const srcs=srcIn.value.split('\n').map(l=>{const i=l.lastIndexOf('|');if(i<0)return null;const href=l.slice(i+1).trim().replace(/^.*?(#\/doc\/)/,'$1');return /^#\/doc\//.test(href)?[l.slice(0,i).trim()||'原文',href]:null}).filter(Boolean);
   const nowT=Date.now();
   const item={...n,id:newId,page:n.page||curPg,lang:'original',kind:k,side:sd,ink:kindInk[k]??0,body:text.replace(/^(?:[^\S\n]*\n)+|\s+$/g,''),created:n.created||nowT,updated:nowT};
   if(titleIn.value.trim())item.title=titleIn.value.trim();else delete item.title;
   if(srcs.length)item.src=srcs;else delete item.src;
   const same=x=>nk(x)===nk(n)||nk(x)===newId;
   return commitNotes(own.some(same)?own.map(x=>same(x)?item:x):[...own,item],quiet)
  };
  const typed=()=>JSON.stringify([kindSel.value,titleIn.value,(rich.flush(),text),srcIn.value]);
  const close=()=>{editors.delete(card);card.classList.remove('pp-editing')};
  const ok=h('button',{type:'button',class:'pp-tb pp-ok',onclick:e=>{
   e.stopPropagation();const was=editors.get(card);close();
   if(!store()){editors.set(card,was);card.classList.add('pp-editing');return}
   if(isNew)card.remove()
  }},'保存');
  const no=h('button',{type:'button',class:'pp-tb',onclick:e=>{e.stopPropagation();const kept=editors.get(card)?.kept;close();if(isNew)card.remove();if(kept)commitNotes(isNew?own.filter(x=>nk(x)!==newId):own.map(x=>nk(x)===newId||nk(x)===nk(n)?n:x));else if(!isNew)renderCards()}},'取消');
  // 换成总结／原文就挪到右栏，换回解释／批注回左栏
  kindSel.addEventListener('change',()=>{
   const rail=kindSel.value==='总结'||kindSel.value==='原文'?railR:railL;
   card.className=card.className.replace(/pp-c-\w+/,'pp-c-'+(paperKinds88[kindSel.value]||'gold'));
   if(node.classList.contains('pp-narrow')||card.parentNode===rail)return;
   const from=card.getBoundingClientRect();rail.append(card);const to=card.getBoundingClientRect();
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)card.animate([{transform:`translateX(${from.left-to.left}px)`,opacity:.4},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.75,.15,1)'});
   kindSel.focus()
  });
  card.classList.add('pp-editing');
  card.replaceChildren(h('div',{class:'pp-ed'},quoteEl,h('div',{class:'pp-row'},kindSel,titleIn),rich.bar,body,srcIn,h('div',{class:'pp-row pp-end'},no,ok)));
  card.addEventListener('click',e=>{if(editors.has(card))e.stopPropagation()});card.style.zIndex=6;
  let last=typed();const me={isNew,key:nk(n),keep:()=>{const now=typed();if(now!==last&&store(true)){last=now;me.kept=true;if(!isNew)me.key=newId}}};editors.set(card,me);body.focus()
 }
 // 没点保存就切走、离开或关掉网页：写了的字照样存下
 const keepEditors=()=>{for(const e of editors.values())e.keep()};

 function openNewNote(kind,quote,pgNum,pickInfo){
  const sd=(kind==='总结'||kind==='原文')?'right':'left';
  const tone=paperKinds88[kind]||'clay';
  const card=h('div',{class:'pp-note pp-c-'+tone});
  const rail=sd==='right'?railR:railL;
  if(node.classList.contains('pp-narrow')){
   (pickInfo?.blk||pageAnchor(pgNum)).after(card)
  }else{
   rail.append(card);
   const z=(article.getBoundingClientRect().height/article.offsetHeight)||1;
   const targetY=pickInfo?.rect?pickInfo.rect.top:(rail.getBoundingClientRect().top+Math.max(0,scrollY-200));
   card.style.top=Math.max(0,(targetY-rail.getBoundingClientRect().top)/z)+'px'
  }
  openEditor(card,{kind,side:sd,quote:quote||'',page:pgNum||curPg},true)
 }

 /* 划选正文浮条：直接决定放左栏（解释/批注）或右栏（总结/原文） */
 const pickBar=h('div',{class:'mp-pick-bar',hidden:true});
 const mkPick=(kind,col)=>h('button',{type:'button',onmousedown:e=>e.preventDefault(),onclick:()=>{
  pickBar.hidden=true;if(!pick)return;
  const p=pick;pick=null;getSelection().removeAllRanges();
  openNewNote(kind,p.quote,p.page,p)
 }},h('i',{style:'background:'+col}),kind);
 pickBar.append(mkPick('解释','var(--pp-gold-i,#9e7418)'),mkPick('批注','var(--pp-clay-i,#9e3d2f)'),mkPick('启发','var(--pp-plum-i,#6e4a8e)'),h('span',{class:'mp-psep'}),mkPick('总结','var(--pp-sage-i,#2d6a4f)'),mkPick('原文','var(--pp-blue-i,#2b5a8a)'));
 let pick=null;
 article.addEventListener('mouseup',()=>setTimeout(()=>{
  const sel=getSelection(),t=sel.toString().trim();pickBar.hidden=true;pick=null;
  if(!t||t.length<2||sel.rangeCount<1)return;
  const rng=sel.getRangeAt(0),blkOf=x=>(x.nodeType===1?x:x.parentElement)?.closest('p,h2,h3,li,figcaption');
  const b1=blkOf(rng.startContainer);if(!b1||b1!==blkOf(rng.endContainer)||!article.contains(b1))return;
  // 段落跨页时，按划选开头前面最近的页码记号算页
  const before=[...b1.querySelectorAll('.mp-pg')].filter(m=>rng.comparePoint(m,0)<0).at(-1);
  const pgNum=parseInt((before||b1.closest('[data-page]'))?.dataset.page,10)||curPg;
  pick={quote:sel.toString().replace(/\s+/g,' ').trim(),rect:rng.getBoundingClientRect(),blk:b1,page:pgNum};
  if(!pickBar.isConnected)document.body.append(pickBar);
  const bw=268;
  pickBar.style.left=Math.max(12,Math.min(innerWidth-bw-12,pick.rect.left+pick.rect.width/2-bw/2))+'px';
  pickBar.style.top=Math.max(10,pick.rect.top-48)+'px';
  pickBar.hidden=false
 },0));
 const hidePick=()=>{pickBar.hidden=true};
 const onDown=e=>{if(!pickBar.hidden&&!pickBar.contains(e.target))pickBar.hidden=true};document.addEventListener('mousedown',onDown);
 const onSynced=e=>{if(!e.detail?.changed?.includes(key))return;own=read(key,[]);const y=scrollY;renderCards();requestAnimationFrame(()=>requestAnimationFrame(()=>scrollTo(0,y)))};window.addEventListener('wb:synced',onSynced);

 function place(){
  const again=lit,how=litHow;if(again.length)unlight();
  const wide=matchMedia('(min-width:1180px)').matches;node.classList.toggle('pp-narrow',!wide);
  if(wide)for(const c of cards){if(c.card.parentNode!==(c.side==='right'?railR:railL))(c.side==='right'?railR:railL).append(c.card)}
  else tuck142(cards,'figure,p,h2,h3,.mp-page-break,.pp-head');
  if(!wide){if(again.length)light(again,how);return}
  const z=(article.getBoundingClientRect().height/article.offsetHeight)||1;
  for(const rail of [railL,railR]){
   const base=rail.getBoundingClientRect().top;let floor=0;
   const list=cards.filter(c=>c.card.parentNode===rail).map(c=>[c,c.mark.getBoundingClientRect().top]).sort((a,b)=>a[1]-b[1]);
   for(const [c,y] of list){
    const want=(y-base)/z-4;
    const top=Math.max(want,floor);c.card.style.top=top+'px';floor=top+c.card.offsetHeight+18
   }
   rail.style.minHeight=floor+'px'
  }
  if(again.length)light(again,how)
 }
 const ro=new ResizeObserver(()=>requestAnimationFrame(place));ro.observe(article);

 const marksOf=c=>{const m=[...article.querySelectorAll(`mark[data-note="${CSS.escape(c.id)}"]`)];return m.length?m:[c.mark]};
 function unlight(){
  clearTimeout(litTimer);lit=[];litHow='';pinned=false;node.classList.remove('pp-linked');wires.replaceChildren();
  node.querySelectorAll('.pp-hot').forEach(x=>x.classList.remove('pp-hot'));
  for(const c of cards)c.card.style.removeProperty('--lift')
 }
 function light(ids,how){
  unlight();if(!article.offsetWidth)return;
  const on=ids.map(id=>cards.find(c=>c.id===id)).filter(Boolean);if(!on.length)return;
  lit=on.map(c=>c.id);litHow=how;node.classList.add('pp-linked');
  for(const c of on)for(const x of [c.card,...marksOf(c)])x.classList.add('pp-hot');
  if(node.classList.contains('pp-narrow'))return;
  const z=(article.getBoundingClientRect().height/article.offsetHeight)||1,box=grid.getBoundingClientRect(),sheet=article.getBoundingClientRect();
  const X=v=>(v-box.left)/z,Y=v=>(v-box.top)/z,after={left:-1e9,right:-1e9};
  for(const c of on){
   if(!c.hasMark)continue;
   const right=c.side==='right',rail=right?railR:railL,home=Y(rail.getBoundingClientRect().top)+parseFloat(c.card.style.top||0),tall=c.card.offsetHeight;
   const rects=marksOf(c).flatMap(m=>[...m.getClientRects()]);if(!rects.length)continue;
   const at=rects.reduce((p,rc)=>(right?rc.right>p.right+2:rc.left<p.left-2)?rc:p);
   const y1=Y(at.bottom)-1;let top=home;
   if(how){
    top=y1-13;
    if(how==='lift')top=Math.max(Math.min(top,Y(innerHeight)-tall-30),Y(0)+84);
    top=Math.max(top,after[c.side]);after[c.side]=top+tall+34;
    if(Math.abs(top-home)>1)c.card.style.setProperty('--lift',(top-home)+'px')
   }
   const cr=c.card.getBoundingClientRect(),x1=X(right?at.right:at.left),xs=X(right?sheet.right:sheet.left),x2=X(right?cr.left:cr.right),y2=top+13,d=(x2-xs)*.5;
   wires.append(svg94('path',{class:'pp-c-'+c.tone,pathLength:1,d:`M${x1} ${y1}H${xs}C${xs+d} ${y1} ${x2-d} ${y2} ${x2} ${y2}`}))
  }
 }
 const noteIds=t=>{const ids=[];for(let m=t.closest('[data-note]');m;m=m.parentElement?.closest('[data-note]'))if(!ids.includes(m.dataset.note))ids.push(m.dataset.note);return ids};
 const linkable=()=>!node.querySelector('.pp-editing');
 node.addEventListener('pointerover',e=>{
  const t=e.target.closest('[data-note]');
  if(t&&e.pointerType!=='touch'&&linkable()){
   const ids=noteIds(t);clearTimeout(litTimer);
   if(!ids.every(id=>lit.includes(id)))litTimer=setTimeout(()=>{if(linkable())light(ids,t.classList.contains('pp-note')?'':'lift')},lit.length?120:50)
  }
  const fn=e.target.closest('.pp-fn');if(fn)showFnPop(fn)
 });
 node.addEventListener('pointerout',e=>{
  const t=e.target.closest('[data-note]');
  if(t&&!t.contains(e.relatedTarget)&&linkable()){clearTimeout(litTimer);if(!pinned&&lit.length)litTimer=setTimeout(unlight,320)}
  const fn=e.target.closest('.pp-fn');if(fn&&!fn.contains(e.relatedTarget))pop.hidden=true
 });
 function showFnPop(aEl){
  const li=article.querySelector(aEl.dataset.rf?'#pp-rf-'+aEl.dataset.rf:'#pp-fn-'+aEl.dataset.fn);if(!li)return;
  pop.replaceChildren(h('div',{class:'pp-pk'},(aEl.dataset.rf?'文献 ':'注 ')+aEl.textContent),h('div',{class:'pp-pb'},li.textContent));
  if(!pop.isConnected)document.body.append(pop);pop.hidden=false;
  const rc=aEl.getBoundingClientRect(),w=Math.min(420,innerWidth-24);
  pop.style.width=w+'px';
  pop.style.left=Math.min(Math.max(12,rc.left+rc.width/2-w/2),innerWidth-w-12)+'px';
  const below=rc.bottom+10+pop.offsetHeight<innerHeight;
  pop.style.top=(below?rc.bottom+10:rc.top-10-pop.offsetHeight)+'px'
 }

 /* 高清原页扫描快速弹窗（随时看谱例/图表，默认融进当前主题底色，不刺眼） */
 function openScanDialog(startPg){
  let pno=Math.max(1,Math.min(max,startPg||1));
  let blendPaper=true;
  const ttl=h('span',{}),imgWrap=h('div',{class:'mp-scan-bd mp-blend'},'正在读取原页…');
  const blendB=h('button',{type:'button',onclick:()=>{blendPaper=!blendPaper;imgWrap.classList.toggle('mp-blend',blendPaper);blendB.textContent=blendPaper?'原色':'融纸'}},'原色');
  const prevB=h('button',{type:'button',onclick:()=>showP(pno-1)},'‹ 上页');
  const nextB=h('button',{type:'button',onclick:()=>showP(pno+1)},'下页 ›');
  const fullA=h('a',{href:slug(d.id,{v:iv+1,p:pno,view:'scan',...ctx34?.params}),onclick:()=>dlg.close()},'切到原页模式');
  const closeB=h('button',{type:'button',onclick:()=>dlg.close()},'关闭');
  const dlg=h('dialog',{class:'mp-scan-dlg'},
   h('div',{class:'mp-scan-hd'},ttl,h('div',{class:'mp-scan-hd-act'},blendB,prevB,nextB,fullA,closeB)),
   imgWrap
  );
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.onclose=()=>dlg.remove();
  const showP=async n=>{
   const at=pno=Math.max(1,Math.min(max,n));
   ttl.textContent=`${d.title.slice(0,28)} · 第 ${pno} / ${max} 页`;
   prevB.disabled=pno<=1;nextB.disabled=pno>=max;
   fullA.href=slug(d.id,{v:iv+1,p:pno,view:'scan',...ctx34?.params});
   imgWrap.replaceChildren('正在读取第 '+pno+' 页原件…');
   try{
    const buf=await masters122.page(v.master.pg[pno-1][0],'high');
    if(!dlg.open||at!==pno)return;
    const u=URL.createObjectURL(new Blob([buf],{type:'image/webp'}));blobUrls.push(u);
    imgWrap.replaceChildren(h('img',{src:u,alt:`第 ${pno} 页原件`}))
   }catch{if(at===pno)imgWrap.replaceChildren('原页暂时无法读取，请稍后重试。')}
  };
  document.body.append(dlg);dlg.showModal();showP(pno)
 }

 /* 图、表、谱例：滚到附近再取 */
 const figObs=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){figObs.unobserve(e.target);loadFig(e.target)}},{rootMargin:'1400px 0px'});
 const loadFig=async img=>{try{const b=await masters122.page(img.dataset.h,'auto');if(!img.isConnected)return;const u=URL.createObjectURL(new Blob([b],{type:'image/webp'}));blobUrls.push(u);img.onload=()=>img.classList.add('on');img.src=u}
  catch{if(!img.isConnected||img.nextElementSibling?.matches('.mp-fig-retry'))return;const again=h('button',{type:'button',class:'mp-fig-retry',onclick:e=>{e.stopPropagation();again.remove();loadFig(img)}},'重新载入');img.after(again)}};
 for(const img of article.querySelectorAll('img[data-h]'))figObs.observe(img);
 let closeBells=null,retiredBells=false;
 if(d.id==='m-p407'){
  const tools=bar.querySelector('.mp-bar-actions');
  closeBells=operaPlayer(tools,'x',curPg,r.P.get('turandot'),article)
 }
 if(d.id==='m-p411'){
  if(!document.getElementById('wedding-css'))document.head.append(h('link',{rel:'stylesheet',id:'wedding-css',href:'listen/mahler411/wedding.css?v=1'}));
  import('./listen/mahler411/wedding.js?v=1').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:mahler411'),at:Number(r.P.get('wedding'))});
   place()
  })
 }
 if(d.id==='m-p121'||d.id==='m-p127'){
  if(!document.getElementById('qian-css'))document.head.append(h('link',{rel:'stylesheet',id:'qian-css',href:'listen/qian/arias.css?v=1'}));
  import('./listen/qian/arias.js?v=1').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,paper:d.id,unlock:b=>open18(outlineKey19,b,'listen:qian'),at:Number(r.P.get('qian'))});
   place()
  })
 }
 if(d.id==='m-p420'){
  if(!document.getElementById('rossini420-css'))document.head.append(h('link',{rel:'stylesheet',id:'rossini420-css',href:'listen/rossini420/quintet.css?v=1'}));
  import('./listen/rossini420/quintet.js?v=1').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:rossini420'),at:Number(r.P.get('quintet')),beat:Number(r.P.get('beat'))});
   place()
  })
 }
 if(d.id==='m-p472'){
  if(!document.getElementById('invention472-css'))document.head.append(h('link',{rel:'stylesheet',id:'invention472-css',href:'listen/invention472/invention.css?v=1'}));
  import('./listen/invention472/invention.js?v=1').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:invention472'),at:Number(r.P.get('act3')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p227'){
  if(!document.getElementById('fifths227-css'))document.head.append(h('link',{rel:'stylesheet',id:'fifths227-css',href:'listen/fifths227/fifths.css?v=room2'}));
  import('./listen/fifths227/fifths.js?v=room3').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:fifths227'),at:Number(r.P.get('fifths')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p28'){
  if(!document.getElementById('imp28-css'))document.head.append(h('link',{rel:'stylesheet',id:'imp28-css',href:'listen/imp28/impromptu.css?v=real2'}));
  import('./listen/imp28/impromptu.js?v=room3').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:imp28'),at:Number(r.P.get('impromptu')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p6'){
  if(!document.getElementById('tristan6-css'))document.head.append(h('link',{rel:'stylesheet',id:'tristan6-css',href:'listen/tristan6/tristan.css?v=real2'}));
  import('./listen/tristan6/tristan.js?v=room3').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:tristan6'),at:Number(r.P.get('tristan')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p424'){
  if(!document.getElementById('fuggi424-css'))document.head.append(h('link',{rel:'stylesheet',id:'fuggi424-css',href:'listen/fuggi424/fuggi.css?v=2'}));
  import('./listen/fuggi424/fuggi.js?v=room3').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:fuggi424'),at:Number(r.P.get('fuggi')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 /* 论文听谱：数据包清单在 recordings-v1.js，清单里有这篇就挂通用播放器 */
 import('./listen/recordings-v1.js?v=d107').then(rec=>{
  if(retiredBells||!node.isConnected||!Object.hasOwn(rec.datasets,d.id))return;
  return import('./listen/paper/player.js?v=7').then(api=>{
   if(retiredBells||!node.isConnected)return;
   const key=['listen','bach','part','intent'].find(k=>r.P.has(k));
   closeBells=api.mount({node:bar,article,h,doc:d.id,stamp:rec.datasets[d.id].file,load:signal=>import('./listen/paper/pack.js?v=2').then(p=>p.loadPack(rec,d.id,{open:(b,label)=>open18(outlineKey19,b,label),signal})),at:key?Number(r.P.get(key)):NaN,cue:Number(r.P.get('cue')),page:Number(r.P.get('p'))});
   place()
  })
 }).catch(()=>{});
 if(d.id==='m-p20'){
  if(!document.getElementById('key20-css'))document.head.append(h('link',{rel:'stylesheet',id:'key20-css',href:'listen/key20/tonal.css?v=2'}));
  import('./listen/key20/tonal.js?v=room3').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:key20'),at:Number(r.P.get('tonal')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p452'){
  if(!document.getElementById('father452-css'))document.head.append(h('link',{rel:'stylesheet',id:'father452-css',href:'listen/father452/father.css?v=real2'}));
  import('./listen/father452/father.js?v=room2').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:father452'),at:Number(r.P.get('father')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p435'){
  if(!document.getElementById('voice435-css'))document.head.append(h('link',{rel:'stylesheet',id:'voice435-css',href:'listen/voice435/voice.css?v=1'}));
  import('./listen/voice435/voice.js?v=room2').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:voice435'),at:Number(r.P.get('voice')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p26'){
  if(!document.getElementById('drama26-css'))document.head.append(h('link',{rel:'stylesheet',id:'drama26-css',href:'listen/drama26/drama.css?v=1'}));
  import('./listen/drama26/drama.js?v=room2').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:drama26'),at:Number(r.P.get('drama')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p468'||d.id==='m-p467'){
  if(!document.getElementById('mimi468-css'))document.head.append(h('link',{rel:'stylesheet',id:'mimi468-css',href:'listen/mimi468/mimi.css?v=1'}));
  import('./listen/mimi468/mimi.js?v=room2').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({reply:d.id==='m-p467',node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:mimi468'),at:Number(r.P.get('mimi')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p52'){
  if(!document.getElementById('tosca52-css'))document.head.append(h('link',{rel:'stylesheet',id:'tosca52-css',href:'listen/tosca52/tosca.css?v=1'}));
  import('./listen/tosca52/tosca.js?v=room2').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:tosca52'),at:Number(r.P.get('tosca')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p445'){
  if(!document.getElementById('liu445-css'))document.head.append(h('link',{rel:'stylesheet',id:'liu445-css',href:'listen/liu445/liu.css?v=1'}));
  import('./listen/liu445/liu.js?v=room2').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:liu445'),at:Number(r.P.get('liu')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p221'){
  if(!document.getElementById('ballad221-css'))document.head.append(h('link',{rel:'stylesheet',id:'ballad221-css',href:'listen/ballad221/ballad.css?v=1'}));
  import('./listen/ballad221/ballad.js?v=room2').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:ballad221'),at:Number(r.P.get('ballad')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p19'){
  if(!document.getElementById('finale19-css'))document.head.append(h('link',{rel:'stylesheet',id:'finale19-css',href:'listen/finale19/finale.css?v=1'}));
  import('./listen/finale19/finale.js?v=room2').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:finale19'),at:Number(r.P.get('finale')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p471'){
  if(!document.getElementById('voices471-css'))document.head.append(h('link',{rel:'stylesheet',id:'voices471-css',href:'listen/voices471/voices.css?v=1'}));
  import('./listen/voices471/voices.js?v=room1').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:voices471'),at:Number(r.P.get('voices')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p470'){
  if(!document.getElementById('echo470-css'))document.head.append(h('link',{rel:'stylesheet',id:'echo470-css',href:'listen/echo470/echo.css?v=1'}));
  import('./listen/echo470/echo.js?v=1').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:echo470'),at:Number(r.P.get('echo')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p211'){
  if(!document.getElementById('dance211-css'))document.head.append(h('link',{rel:'stylesheet',id:'dance211-css',href:'listen/dance211/dance.css?v=1'}));
  import('./listen/dance211/dance.js?v=1').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:dance211'),at:Number(r.P.get('dance')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p22'){
  if(!document.getElementById('duet22-css'))document.head.append(h('link',{rel:'stylesheet',id:'duet22-css',href:'listen/duet22/duet.css?v=1'}));
  import('./listen/duet22/duet.js?v=1').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:duet22'),at:Number(r.P.get('duet')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p434'){
  if(!document.getElementById('berg434-css'))document.head.append(h('link',{rel:'stylesheet',id:'berg434-css',href:'listen/berg434/berg.css?v=1'}));
  import('./listen/berg434/berg.js?v=1').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:berg434'),at:Number(r.P.get('berg')),cue:Number(r.P.get('cue'))});
   place()
  })
 }
 if(d.id==='m-p474'){
  if(!document.getElementById('form474-css'))document.head.append(h('link',{rel:'stylesheet',id:'form474-css',href:'listen/form474/form.css?v=1'}));
  import('./listen/form474/form.js?v=1').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:form474'),at:Number(r.P.get('form'))});
   place()
  })
 }
 if(d.id==='m-p416'){
  if(!document.getElementById('magic-css'))document.head.append(h('link',{rel:'stylesheet',id:'magic-css',href:'listen/streetcar416/magic.css?v=2'}));
  import('./listen/streetcar416/magic.js?v=2').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:streetcar416'),at:Number(r.P.get('magic')),waltz:Number(r.P.get('waltz'))});
   place()
  })
 }
 if(d.id==='m-p415'){
  if(!document.getElementById('closet-css'))document.head.append(h('link',{rel:'stylesheet',id:'closet-css',href:'listen/figaro415/closet.css?v=2'}));
  import('./listen/figaro415/closet.js?v=2').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node:bar,article,h,unlock:b=>open18(outlineKey19,b,'listen:figaro415'),at:Number(r.P.get('closet'))});
   place()
  })
 }
 if(d.id==='m-p408'){
  if(!document.getElementById('bells408-css'))document.head.append(h('link',{rel:'stylesheet',id:'bells408-css',href:'listen/bells408.css?v=3'}));
  import('./listen/bells408.js?v=3').then(api=>{
   if(retiredBells||!node.isConnected)return;
   closeBells=api.mount({node,article,h,loadFig,unlock:b=>open18(outlineKey19,b,'listen:bells408'),at:Number(r.P.get('bells'))});
   place()
  }).catch(e=>console.warn('谱例对照加载失败',e))
 }
 const zoomFig=f=>{const img=f.querySelector('img');if(!img?.src)return;const dlg=h('dialog',{class:'mp-zoom'+(/color|photo/.test(f.className)?' photo':'')},h('img',{src:img.src,alt:img.alt}),f.querySelector('figcaption')?h('p',{},f.querySelector('figcaption').textContent):null,h('button',{type:'button',onclick:e=>{e.stopPropagation();dlg.close();openScanDialog(+f.dataset.page)}},'原页'));dlg.tabIndex=-1;dlg.onclick=e=>{if(e.target.tagName==='IMG')dlg.classList.toggle('big');else dlg.close()};dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();dlg.focus();dlg.scrollTop=0};

 const citationTarget=fn=>article.querySelector(fn.getAttribute('href'));
 const origins=new Map(),jumpTo=el=>{pop.hidden=true;el.focus({preventScroll:true});el.scrollIntoView({block:'center',behavior:'instant'})};
 if(/^m-p4(?:[0-6]\d|7[0-5])$/.test(d.id)){
  for(const fn of article.querySelectorAll('a.pp-fn[data-fn],a.pp-fn[data-rf]')){
   const li=citationTarget(fn);
   if(!li||origins.has(li))continue;
   origins.set(li,fn);li.tabIndex=0;li.style.cursor='pointer';
   li.addEventListener('keydown',e=>{if(e.target===li&&(e.key==='Enter'||e.key==='Escape')){e.preventDefault();jumpTo(origins.get(li))}})
  }
 }
 node.addEventListener('click',e=>{
  const fg=e.target.closest('.mp-fig');if(fg&&!e.target.closest('button,.mp-pg,figcaption')){zoomFig(fg);return}
  const sp=e.target.closest('[data-scan-page]');
  if(sp){e.preventDefault();openScanDialog(parseInt(sp.dataset.scanPage,10)||1);return}
  const fn=e.target.closest('.pp-fn');if(fn){
   e.preventDefault();
   const li=citationTarget(fn);
   if(origins.has(li)){origins.set(li,fn);jumpTo(li)}else showFnPop(fn);
   return
  }
  const from=origins.get(e.target.closest('.mp-notes li,.mp-refs li'));
  if(from&&getSelection().isCollapsed){jumpTo(from);return}
  const aEl=e.target.closest('a[href]');if(aEl)return;
  if(!linkable()||!getSelection().isCollapsed)return;
  const t=e.target.closest('[data-note]');
  if(!t){if(lit.length)unlight();return}
  const ids=noteIds(t);
  if(t.classList.contains('pp-note')){
   const c=cards.find(x=>x.id===ids[0]),rc=c?.mark.getBoundingClientRect(),away=rc&&(rc.bottom<60||rc.top>innerHeight-40);
   if(away){light(ids,'level');c.mark.scrollIntoView({block:'center',behavior:'smooth'})}
   else if(!lit.includes(ids[0]))light(ids,'')
  }else if(!ids.every(id=>lit.includes(id)))light(ids,'lift');
  pinned=true
 });

 let saveT=0;
 const onScroll=()=>{
  pickBar.hidden=true;
  const tot=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  progBar.style.transform=`scaleX(${Math.min(1,Math.max(0,scrollY/tot))})`;
  // Track current page by visible page markers
  const markers=[...article.querySelectorAll('[data-page]')].filter(el=>!el.closest('.pp-back')),notesTop=article.querySelector('.pp-back')?.getBoundingClientRect().top;
  let pgNow=1;const line=Math.max(140,bar.getBoundingClientRect().bottom+80);
  for(const el of markers){if(el.getBoundingClientRect().top<=line)pgNow=parseInt(el.dataset.page,10)||pgNow;else break}
  if(notesTop<=line&&notesTop!==0)pgNow=max; // 读到文末注释就是读完了，不按注释里的页码往回记
  if(pgNow!==curPg){
   curPg=pgNow;
   clearTimeout(saveT);
   saveT=setTimeout(()=>{try{localStorage.setItem('thesis:resume:'+d.id,JSON.stringify({v:iv+1,p:curPg,time:Date.now()}))}catch{}},450)
  }
 };
 const onKey=e=>{if(e.key==='Escape'&&lit.length&&node.isConnected&&linkable())unlight()};
 addEventListener('scroll',onScroll,{passive:true});
 addEventListener('keydown',onKey);
 addEventListener('hashchange',hidePick,{passive:true});
 node._stopListening=()=>{
  retiredBells=true;closeBells?.();
  figObs.disconnect();document.querySelector('.mp-zoom')?.close();
  keepEditors();pendingFlushes.delete(keepEditors);
  ro.disconnect();clearTimeout(saveT);clearTimeout(litTimer);
  removeEventListener('scroll',onScroll);removeEventListener('keydown',onKey);removeEventListener('hashchange',hidePick);
  document.removeEventListener('mousedown',onDown);window.removeEventListener('wb:synced',onSynced);document.querySelector('.mp-scan-dlg')?.close();
  pickBar.remove();pop.remove();
  for(const u of blobUrls)URL.revokeObjectURL(u);
 };

 root.replaceChildren(wrap);pendingFlushes.add(keepEditors);
 renderCards();const startPg=curPg;
 try{localStorage.setItem('thesis:resume:'+d.id,JSON.stringify({v:iv+1,p:curPg,time:Date.now()}))}catch{}
 const wantCreated=r.P.get('created')?+r.P.get('created'):0;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  place();
  if(wantCreated){
   const hit=cards.find(c=>c.note.created===wantCreated);
   if(hit){hit.mark.scrollIntoView({block:'center',behavior:'smooth'});light([hit.id],'level');pinned=true}
  }else if(startPg>1){
   const anc=article.querySelector(`.mp-pg[data-page="${startPg}"]`)||pageAnchor(startPg);
   anc?.scrollIntoView({block:'start',behavior:'instant'})
  }
  onScroll()
 }))
}

function reader(root,r,d,iv,v,a,rev){
 if(v.master&&!a.flow)document.body.classList.remove('on-master-paper');
 if(v.master&&a.flow&&r.P.get('view')!=='scan')return renderMasterPaper(root,r,d,iv,v,a,rev);
 const key=code(d.id,iv), isMs=d.id==='a298',isScore=d.id==='1918'&&iv===0,
 min=+v.start||1,max=min+(+v.count||1)-1,
 pg=Math.max(min,Math.min(max,parseInt(r.P.get('p'),10)||v.default||(isScore?8:isMs?[5,1,2,2,2,1,2,2,1,1,2][iv]:min)));
 const file=v.file?blob(v.file):null,isPDF=v.publicText||file?.type==='application/pdf',scan=!!(isPDF||v.scan||file?.type.startsWith('image/'));
 const findPage=n=>{let row=(a.pages||[]).find(x=>x.page===n);if(!row){row={page:n};(a.pages||=[]).push(row)}return row};
 if(isMs&&iv===0&&!v.scan&&!a.enriched){let t=window.CATALOG[1].versions[0].inline;if(!findPage(5).text)Object.assign(findPage(5),t.pages[0]);a.notes=(a.notes||[]).concat(t.notes)}
 if(isScore&&!a.enriched){
  let publ=window.CATALOG[0].versions[0].inline;
  for(let pt of publ.pages){let item=findPage(pt.page);if(!item.text)Object.assign(item,pt)}
  if(!(a.notes||[]).some(n=>n.source==='本站编者注'))a.notes=(a.notes||[]).concat(publ.notes||[])
 }
 a.enriched=true;
 if(!a.extra19&&outlineData19){a.extra19=1;const ex=extraNotes19(d.id,iv);if(ex.length)a.notes=(a.notes||[]).concat(ex.map(n=>({...n})))}
 const pageMap57=new Map((a.pages||[]).map(x=>[x.page,x]));
 const page=findPage(pg), label=n=>isMs?'扫描 '+((v.offset??[0,46,93,140,186,231,276,323,370,414,459][iv])+n)+' · 册内 '+n:isScore?(n<=7?'前置页 '+n:'印页 '+(n-7)):(d.id==='knyt'?'预发本第 '+n+' 页':findPage(n).label?'原页 '+findPage(n).label:(isPDF?'PDF 第 '+n+' 页':'第 '+n+' 页'));
 let own=read(key,[]),savedRaw=localStorage.getItem(key),fixed=a.notes||[];
 const newId56=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
 const sig19=n=>n.created?'c'+n.created+'|'+(n.page||'')+'|'+(n.lang||''):'p'+n.page+'|'+(n.lang||'')+'|'+(n.quote||'').slice(0,40)+'|'+(n.body||'').slice(0,40);
 let pairIdx19=new Map();
 const idxKey19=(lang,n)=>JSON.stringify([lang,n.page,n.source,n.body]);
 const view19=()=>{
  const sh=new Set(own.filter(n=>n.from).map(n=>n.from));
  const res=fixed.filter(n=>!sh.has(sig19(n))).concat(own.filter(n=>!n.hidden));
  const next=new Map();
  for(const x of res){
   if(x.lang!=='original'&&x.lang!=='translation')continue;
   const k=idxKey19(x.lang,x),list=next.get(k);if(list)list.push(x);else next.set(k,[x])
  }
  pairIdx19=next;return res
 };
 let all=view19();
 const idx=r.P.get('created')?all.findIndex(t=>t.created===+r.P.get('created')):Number(r.P.get('n'))-1,chosen=all[idx];
 let mode=r.P.get('mode')==='text'&&page.text?'text':scan?'scan':'text';
 if(chosen?.lang==='original'&&chosen.matched&&!chosen.rectangles?.length&&!chosen.boxes?.length&&page.text)mode='text';
 const mineOnly=r.P.get('notes')==='mine',wantNotes=mineOnly||r.P.get('notes')==='all';
 try{localStorage.setItem('thesis:resume:'+d.id,JSON.stringify({v:iv+1,p:pg,time:Date.now()}))}catch{}
 const initFilter=mineOnly?'我的':(r.P.get('filter')||''),initQuery=r.P.get('nq')||'';
 const isDict=isDictDoc(d);
 const savedDictSingle=(()=>{try{return sessionStorage.getItem('wb:dict:single')}catch{return null}})();
 let dictSingle=isDict&&!chosen&&!wantNotes&&!r.P.has('mode')&&savedDictSingle!=='0';
 let tab=chosen||wantNotes?'笔记':page.zh?'中译':'笔记',rectMode=false,viewport=null,task=null,disposeLayer=()=>{},disposed=false,lastInk=read('thesis:ink',0),filter=initFilter,query=initQuery,active=null;
 const editorFlushes=new Set();
 const flushEditors56=()=>{for(const item of [...editorFlushes]){if(!item.alive()){editorFlushes.delete(item);continue}try{item.flush()}catch{}}};
 pendingFlushes.add(flushEditors56);
 let source=h('div',{class:'read-source'}),plane=h('div',{class:'plane'}),side=h('div',{class:'read-side'}),detail=h('div',{class:'side-scroll'}),sideTop=h('div',{class:'side-tabs'}),bar=h('div',{class:'strip'}),title=h('div',{class:'rd-title'});
 const ctx34=context34(r);
 const ctxScope55=ctx34?{kind:'chapter',id:ctx34.id,sec:ctx34.sec||0}:null;
 const ctxInk55=ctxScope55?scopeInk55(ctxScope55):lastInk;
 if(ctx34){lastShelf=ctx34.back;saveDevice('thesis:lastChapter',ctx34.id);saveDevice('thesis:section:'+ctx34.id,ctx34.sec)}
  const param=(n,more={})=>slug(d.id,{v:iv+1,p:n,...ctx34?.params,...(title.querySelector('.cb-reader[aria-expanded=true]')?{write:1}:{}),...(mineOnly?{notes:'mine'}:{}),...(mode==='text'?{mode}:{}),...more});
 const go=(n,more={})=>{if(n<min||n>max)return;location.hash=param(n,more)};
 const titleMeta=h('div',{class:'rd-meta'},publine(d),v.readingCopy?'　·　阅读版':v.waiting?'　·　文字版':'',d.zotero?'　·　Zotero':'');
 const titleEl=h('div',{class:'rd-heading'},h('h1',{title:d.title},d.title),titleMeta);
 const nVers=d.versions.filter((_,i)=>!hiddenVersion21(d,i)).length;
 const vers=h('div',{class:'wb-vers'},h('span',{class:'wb-vers-main',title:v.title},h('i'),v.title),nVers>1?h('details',{},h('summary',{},(isMs?'切换分册':'其他版本')+' · '+(isMs?nVers:nVers-1)),h('ul',{},d.versions.map((w,j)=>j!==iv&&!hiddenVersion21(d,j)?h('li',{},link(w.title,slug(d.id,{v:j+1,...ctx34?.params}))):null))):null);
 const cite=()=>{const sel=String(window.getSelection?.()||'').trim();openCiteDialog88(d,{v,iv,page:pg,pageLabel:label(pg),quote:sel,includeQuote:!!sel})};
 const back=link(lastShelf.startsWith('#/chapters')?'‹ 返回章节':lastShelf.startsWith('#/masters')||v.master&&!lastShelf?'‹ 返回名师':'‹ 返回书库',lastShelf||(v.master?'#/masters':'#/nav'),'back');
 const parts=isMs?h('select',{'aria-label':'手稿分册',onchange:e=>location.hash=slug(d.id,{v:e.target.value,...ctx34?.params})},d.versions.map((w,j)=>h('option',{value:j+1,selected:iv===j},'第 '+(j+1)+' 册'))):vers;
 const contextButton34=ctx34?readerNote34(ctx34,d,pg,iv,side,sideTop):null;
 const focusBtn=btn('专注',e=>{root.classList.toggle('focus');e.currentTarget.textContent=root.classList.contains('focus')?'退出专注':'专注'});
  const paperBtn=v.master&&a.flow?link('精排批注',slug(d.id,{v:iv+1,p:pg,...ctx34?.params}),'wb-ghost'):null;
  const split150=pack?.view?.split92?.(v.content),find150=split150||(a.pages||[]).some(x=>x.text||x.zh)?window.WorkbenchInpage?.button({id:'page:'+d.id+':'+iv,at:'#/doc/'+d.id,root,pages:true,page:pg,min,max,label,load:async()=>split150?readerData87(v):a,go}):null;
  title.append(back,titleEl,parts,...(paperBtn?[paperBtn]:[]),...(find150?[find150]:[]),bigButton42(d),...(contextButton34?[contextButton34]:[]),btn('归入章节',()=>assignChapter(d,iv,pg)),btn('引用',cite,{title:'复制规范引文 / 脚注（GB/T 7714 · 脚注 · BibTeX）'}),focusBtn);
 try{const hit113=desk113.cited(d,iv,pg);if(hit113)focusBtn.before(hit113)}catch(e){console.error(e)}
 const jumpTo=raw=>{let n=parseInt(String(raw).replace(/[^\d]+/g,''),10);if(!n){input.value=pg;return}if(n<min||n>max){const row=(a.pages||[]).find(x=>x.label!=null&&String(x.label).trim()===String(n));const off=outlineData19?.pageOffset?.[d.id];if(row)n=row.page;else if(off!=null&&n+off>=min&&n+off<=max)n+=off;else n=Math.max(min,Math.min(max,n))}if(n===pg){input.value=pg;return}go(n)};
 const input=h('input',{type:'number',min,max,value:pg,title:'输入 PDF 页序；超出范围时按原书页码跳转','aria-label':'跳至页序',onchange:e=>jumpTo(e.target.value),onkeydown:e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();jumpTo(e.target.value)}}});
 const turn=h('div',{class:'turn'},btn('上一页',()=>go(pg-1),{disabled:pg===min,'aria-label':'上一页'}),input,h('small',{},'/ '+max),btn('下一页',()=>go(pg+1),{disabled:pg===max,'aria-label':'下一页'}),h('b',{},label(pg)));
 const undoBtn=btn('↶ 撤回',()=>restoreEdit(-1),{title:'撤回上一步批注（Ctrl+Z）'});
 const redoBtn=btn('↷',()=>restoreEdit(1),{'aria-label':'重做',title:'重做（Ctrl+Shift+Z）'});
 if(noteSteps.has(key)){const s=noteSteps.get(key);noteSteps.delete(key);noteSteps.set(key,s)}
 const stack=noteSteps.get(key)||{back:[],forward:[]};noteSteps.set(key,stack);
 // 撤回记的是整页笔记的样子。别处新写的笔记进来以后，每一步也要补上，免得一撤回就把新笔记删掉
 const rebase=(from,to)=>{
  if(from===to)return;
  try{const f=JSON.parse(from||'[]'),t=JSON.parse(to||'[]');for(const steps of [stack.back,stack.forward])steps.forEach((x,i)=>{steps[i]=WorkbenchSync24.combine({[key]:f},{[key]:x},{[key]:t})[key]})}catch{}
 };
 if('at' in stack)rebase(stack.at,savedRaw);stack.at=savedRaw;
 while(noteSteps.size>3)noteSteps.delete(noteSteps.keys().next().value);
 let lastWrite=null,linking=null;
 function syncUndo(){undoBtn.disabled=!stack.back.length;redoBtn.disabled=!stack.forward.length}
 function rememberEdit(tag=null){
  if(!tag||lastWrite!==tag){stack.back.push(structuredClone(own));if(stack.back.length>35)stack.back.shift()}
  lastWrite=tag;stack.forward=[];syncUndo()
 }
 function restoreEdit(direction){
  const [from,to]=direction===-1?[stack.back,stack.forward]:[stack.forward,stack.back];
  if(!from.length)return;
  if(localStorage.getItem(key)!==savedRaw&&!storeNote())return;
  const saved=read(key,[]);if(JSON.stringify(saved)!==JSON.stringify(own)){message('另一标签页已改动笔记，请刷新后继续。');return}
  notice41?.remove();const prevOwn=structuredClone(own),nextOwn=from.pop();to.push(prevOwn);own=nextOwn;
  if(!storeNote()){from.push(nextOwn);own=to.pop();all=view19();syncUndo();message('操作未能保存，已保留原状态。');return}
  active=null;lastWrite=null;restoreLink48();
  filter='';if(tab!=='中译')tab='笔记';repaint();paintSide();syncUndo();message(direction<0?'已撤回':'已重做')
 }
 syncUndo();
 // A linked annotation keeps the original excerpt and both page coordinates.
 const foldCache48=new Map();
 function at48(text,ref,fold=false){
  if(!text||!ref?.quote)return null;
  const q=ref.quote;
  let at=Number.isInteger(ref.at)&&ref.at>=0&&text.slice(ref.at,ref.at+q.length)===q?ref.at:uniqueAt(text,q);
  if(at>=0)return {start:at,end:at+q.length};
  if(!fold)return null;
  const needle=normSeq(q);
  if(needle.length<3)return null;
  let rec=foldCache48.get(text);
  if(!rec){
   let hay='',offsets=[],pos=0;
   for(const c of text){const k=normSeq(c);for(let j=0;j<k.length;j++)offsets.push(pos);hay+=k;pos+=c.length}
   if(foldCache48.size>=8)foldCache48.delete(foldCache48.keys().next().value);
   foldCache48.set(text,rec={hay,offsets})
  }
  const {hay,offsets}=rec;
  at=uniqueAt(hay,needle);if(at<0)return null;
  const start=offsets[at],last=offsets[at+needle.length-1];
  let end=last+(text.codePointAt(last)>65535?2:1);
  while(end<text.length&&/[。！？.!?]/.test(text[end])&&q.trimEnd().endsWith(text[end]))end++;
  return {start,end}
 }
 function linkedSentence48(n,ref){
  const zh=page.zh||'',r=at48(zh,n);
  if(!r||!ref?.manual||!ref.quote)return null;
  const src=page.text||'',original=at48(src,ref,true),q=ref.quote.trim();
  const stop=/[.!?。！？][”’"')）\]]*$/u;
  const full=original?
   (!src.slice(0,original.start).trim()||/[.!?。！？][”’"')）\]]*\s*$|\n\s*$/u.test(src.slice(0,original.start)))&&
   (stop.test(q)||/^\s*(?:[.!?。！？]|$)/.test(src.slice(original.end))):
   (stop.test(q)&&q.length>=40&&/^[“«"'(「《【\p{Lu}\p{Script=Han}]/u.test(q));
  if(!full)return null;
  let lo=r.start,hi=r.end;
  const boundary=c=>/[。！？\r\n]/u.test(c);
  while(lo>0&&!boundary(zh[lo-1]))lo--;
  if(!boundary(zh[hi-1])){
   while(hi<zh.length&&!boundary(zh[hi]))hi++;
   if(/[。！？]/.test(zh[hi]||''))hi++;
  }
  const prefix=zh.slice(lo,hi).match(/^(?:\s|【承[^】\n]{1,20}】|\[\d+[a-z]?\]|原注\d+：)*/i)[0];
  lo=Math.min(r.start,lo+prefix.length);
  if(hi-lo>Math.max(450,q.length*2)||hi<=lo)return null;
  return {at:lo,quote:zh.slice(lo,hi)}
 }
 const fixedPairs48=[];
 {
  const origBySB=new Map();
  for(const o of fixed){
   if(o.page!==pg||o.lang!=='original'||!o.matched)continue;
   const k=JSON.stringify([o.source,o.body]);
   const arr=origBySB.get(k);if(arr)arr.push(o);else origBySB.set(k,[o])
  }
  for(const t of fixed){
   if(t.page!==pg||t.lang!=='translation'||!t.body||!t.quote||!t.matched)continue;
   const origins=origBySB.get(JSON.stringify([t.source,t.body]));
   if(origins?.length===1&&origins[0].quote)fixedPairs48.push({ch:t.quote,de:origins[0].quote})
  }
 }
 // 跨页连续笔记：笔记主体留在起始页，后续页的引文存在 n.next59 [{page,lang,quote,at,boxes,created}]
 const parts59=n=>Array.isArray(n?.next59)?n.next59.filter(p=>p&&Number.isInteger(p.page)&&(p.quote||p.boxes?.length)):[];
 const side59=l=>l==='translation'?'t':'o';
 const first30=n=>Math.min(n.page||0,...parts59(n).map(p=>p.page));
 const ordered30=n=>[n,...parts59(n)].sort((a,b)=>a.page-b.page);
 const last59=n=>Math.max(n.page||0,...parts59(n).map(p=>p.page));
 const onHere57=n=>!!(n&&(n.page===pg||n.origin?.page===pg||n.translation48?.page===pg||parts59(n).some(p=>p.page===pg)));
 function other48(n){
  const t48=n.translation48;
  if(t48?.page&&t48.page!==n.page)return t48.page===pg&&page.zh&&at48(page.zh,t48)?t48:null;
  if(n.page!==pg||!page.zh)return null;
  if(t48&&at48(page.zh,t48))return t48;
  if(n.lang==='translation')return linkedSentence48(n,n.origin)||n;
  if(n.pairQuote)return {quote:n.pairQuote};
  if(!n.quote||(!own.includes(n)&&n.lang==='original'&&n.body&&pair19(n)))return null;
  const original=at48(page.text,n,true);
  const found=new Map();
  if(original&&page.links87)for(const row of page.links87){
   const [a,b,c,d,,,other]=row;
   if(other&&other!==pg)continue;
   if(original.start>=c&&original.end<=d)found.set(a,{quote:page.zh.slice(a,b),at:a})
  }
  if(found.size===1)return [...found.values()][0];
  const pairs=v.publicText&&window.BILINGUAL?.[pg]?[...window.BILINGUAL[pg].map(([ch,de])=>({ch,de})),...fixedPairs48]:fixedPairs48;
  for(const p of pairs){
   const sourceRef=at48(page.text,{quote:p.de},true),dest=at48(page.zh,{quote:p.ch});
   if(!dest)continue;
   if(original&&sourceRef&&original.start>=sourceRef.start&&original.end<=sourceRef.end)found.set(dest.start,{quote:p.ch,at:dest.start})
  }
  return found.size===1?[...found.values()][0]:null
 }
 const oldNormCache56=new WeakMap();
 function legacyMatch56(p,n){
  if(!n||n.lang!=='translation'||!n.quote||!p?.zh||!p?.oldZh||!Array.isArray(p.align56))return null;
  let r=at48(p.oldZh,n,true);
  if(!r){
   const hits=[];let idx=0;
   while((idx=p.oldZh.indexOf(n.quote,idx))>=0){hits.push({start:idx,end:idx+n.quote.length});idx+=Math.max(1,n.quote.length)}
   if(hits.length===1)r=hits[0];
   else if(hits.length>1&&Number.isInteger(n.at))r=hits.reduce((a,b)=>Math.abs(a.start-n.at)<=Math.abs(b.start-n.at)?a:b);
  }
  if(!r){
   const nq=normSeq(n.quote);
   if(nq.length>=4){
    let idxRec=oldNormCache56.get(p);
    if(!idxRec){
     let hay='',offs=[],pos=0;
     for(const c of p.oldZh){const k=normSeq(c);for(let j=0;j<k.length;j++)offs.push(pos);hay+=k;pos+=c.length}
     idxRec={hay,offs};oldNormCache56.set(p,idxRec);
    }
    const {hay,offs}=idxRec;
    const hits=[];let idx=0;
    while((idx=hay.indexOf(nq,idx))>=0){hits.push(idx);idx+=Math.max(1,nq.length)}
    const pick=hits.length===1?hits[0]:(hits.length>1&&Number.isInteger(n.at)?hits.reduce((a,b)=>Math.abs(offs[a]-n.at)<=Math.abs(offs[b]-n.at)?a:b):-1);
    if(pick>=0){
     const st=offs[pick],ls=offs[pick+nq.length-1];
     r={start:st,end:ls+(p.oldZh.codePointAt(ls)>65535?2:1)};
    }
   }
  }
  if(!r)return null;
  let ns=Infinity,ne=-1;
  for(const seg of p.align56){
   if(!Array.isArray(seg)||seg.length<4)continue;
   const [o0,o1,n0,n1]=seg;
   if(!Number.isInteger(o0)||!Number.isInteger(o1)||!Number.isInteger(n0)||!Number.isInteger(n1))continue;
   if(o1>r.start&&o0<r.end&&n1>n0){if(n0<ns)ns=n0;if(n1>ne)ne=n1}
  }
  if(!Number.isFinite(ns)||ne<=ns)return null;
  while(ns<ne&&/\s/.test(p.zh[ns]))ns++;
  while(ne>ns&&/\s/.test(p.zh[ne-1]))ne--;
  if(ne<=ns||ne-ns>Math.max(480,n.quote.length*4))return null;
  return {start:ns,end:ne,quote:p.zh.slice(ns,ne),legacy56:true}
 }
 // Resolve these at display time so a manual correction always outranks the computed index.
 function origin87(n){
  if(!n)return null;
  if(n.origin&&!n.origin.auto87)return n.origin;
  return translationRef(v,a,findPage(n.page),n)||n.origin||null
 }
 function parts87(ref,fallback=pg){
  if(!ref)return [];
  if(ref.parts87?.length)return ref.parts87;
  if(ref.spots87?.length){
   const saved=ref.spots87.flatMap(([page,at,len])=>{
    const pos=pageAt87(a,page);
    return at>=0&&at+len<=pos?.text?.length?[{page,at,quote:pos.text.slice(at,at+len)}]:[]
   });
   if(saved.length&&saved.map(p=>p.quote).join(' ')===ref.quote)return saved
  }
  if(ref.items?.length>1&&!ref.boxes?.length&&!ref.rectangles?.length)return ref.items.map(quote=>({quote,page:ref.page||fallback}));
  return [{...ref,page:ref.page||fallback}]
 }
 function here87(ref,text){
  return parts87(ref).filter(x=>x.page===pg).flatMap(x=>x.items?.length>1?x.items.map(quote=>({quote})):[x]).map(x=>at48(text,x,true)).filter(Boolean)
 }
 function rectangles87(part){
  if(part.boxes?.length)return part.boxes;
  if(part.rectangles?.length&&viewport)return pdfBoxes(part.rectangles);
  return (part.items||[part.quote]).filter(Boolean).flatMap(x=>phraseBoxes(plane,x))
 }
 function mixed87(ref){
  const pieces=parts87(ref);
  return pieces.some(p=>p.page!==pg)||((mode==='scan'&&scan)&&pieces.some(p=>!p.boxes?.length&&!p.rectangles?.length&&!rectangles87(p).length&&p.quote&&at48(page.text,p,true)))
 }
 function status87(ref,reason=''){
  const state=detail.querySelector('.state87');
  if(!state)return;
  const pages=ref?[...new Set(parts87(ref).map(x=>x.page))]:[];
  const other=pages.filter(x=>x!==pg);
  const info=[];
  if(reason)info.push(reason);
  if(ref?.quality87===1)info.push('待核');
  if(ref?.partial87)info.push('部分匹配');
  if(pages.length>1)info.push('原文跨 '+pages.length+' 页');else if(other.length)info.push('原文在第 '+other.join('、')+' 页');
  if(!info.length&&ref?.quality87===2)info.push('自动对照');
  state.textContent=info.join(' · ');state.hidden=!info.length;
  state.classList.toggle('check87',!!reason||ref?.quality87===1||!!ref?.partial87)
 }
 function savedPreview87(n){
  if(disposed||linking||!n)return;
  const hit=[n,...parts59(n)].find(p=>p.lang==='translation'&&p.page===pg);
  if(!hit)return;
  const ref=origin87(hit);
  if(!ref){if(tab==='中译')status87(null,'已保存 · 可在笔记中关联原句');return}
  status87(ref);
  if(mixed87(ref))preview87(ref,n.ink)
 }
 function crossHere87(n){
  const rows=[];
  for(const p of [n,...parts59(n)]){
   if(p.lang!=='translation'||p.page===pg)continue;
   if(p.origin?.manual)continue;
   if(p.origin?.spots87&&!p.origin.spots87.some(r=>r[0]===pg))continue;
   if(!p.origin?.spots87&&Math.abs(pg-p.page)>8)continue;
   const ref=origin87(p);if(!ref)continue;
   for(const part of parts87(ref,p.page))if(part.page===pg)rows.push(part)
  }
  return rows
 }
 function links48(n,lang,text){
  if(lang==='translation'){
   const peer=other48(n);
   const r=at48(text,peer)||(peer&&peer!==n&&peer.quote?legacyMatch56(page,{lang:'translation',quote:peer.quote,at:peer.at}):null)||(n.lang==='translation'?(at48(text,n)||legacyMatch56(page,n)):null);
   return r?[r]:[]
  }
  if(n.lang==='translation'&&!own.includes(n)&&n.body&&!n.origin&&all.some(o=>o.lang==='original'&&o.page===pg&&o.body===n.body&&o.source===n.source&&precise(o)))return [];
  const ref=n.lang==='translation'?origin87(n):n;
  if(!ref?.quote)return [];
  return here87(ref,text)
 }
 function waitLink50(){
  const pending=linking;
  if(!pending||sideTop.querySelector('.cancel50'))return;
  const cancel=btn('取消关联',()=>{restoreLink48();showNote([pending.n],false)},{class:'wb-ghost cancel50',title:'取消这次选择（Esc）'});
  const add=sideTop.querySelector('.add-note');
  if(add){add.hidden=true;add.after(cancel)}
 }
 function cancelLink50(){
  const old=linking;restoreLink48();
  if(old&&all.includes(old.n))showNote([old.n],false)
 }
 function useExisting50(n,lang){
  if(!linking||!n||!getSelection().isCollapsed)return;
  if(lang!==linking.to)return;
  if(lang==='translation'){
   const ref=other48(n);
   if(ref?.quote)applyLink48({lang,quote:ref.quote,at:ref.at});
   return
  }
  const ref=n.lang==='translation'?origin87(n):n;
  if(!ref||ref.page&&ref.page!==pg)return;
  const boxes=parts87(ref).filter(r=>r.page===pg).flatMap(rectangles87);
  const range=at48(page.text,ref,true);
  if(mode==='text'&&range){
   applyLink48({lang:'original',quote:page.text.slice(range.start,range.end),at:range.start,boxes});return
  }
  if(boxes.length)applyLink48({lang:ref.quote?'pdf':'area',quote:ref.quote||'',boxes})
 }
 plane.addEventListener('click',e=>{
  if(!linking||linking.to!=='original'||rectMode||!getSelection().isCollapsed)return;
  const hit=Array.from(plane.querySelectorAll('.overlay[data-note]')).reverse().find(el=>{
   const r=el.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
  });
  if(hit)useExisting50(all[Number(hit.dataset.note)],'original')
 });

 function restoreLink48(){
  linking=null;pendingLink57=null;plane.classList.remove('link48');
  sideTop.querySelector('.cancel50')?.remove();
  const add=sideTop.querySelector('.add-note');if(add)add.hidden=false
 }
 function armChinese48(n){
  if(!page.zh)return;
  restoreLink48();linking={n,to:'translation'};pendingLink57={key,to:'translation',noteKey:n.key||null,created:n.created||null,sig:sig19(n)};
  tab='中译';paintSide();
  waitLink50();message('划选右侧中译（可翻页），或点击已有高亮。')
 }
 function applyLink48(mark){
  const {n,to}=linking;
  if(!all.includes(n)){restoreLink48();message('关联的笔记已不存在，请重新选择。');return}
  if(JSON.stringify(read(key,[]))!==JSON.stringify(own)){restoreLink48();message('笔记刚有更新，已保留原记录。');return}
  if(to==='translation'&&!at48(page.zh,mark))return;
  const before=structuredClone(own),prior=stack.forward.slice();
  rememberEdit();restoreLink48();
  let t=n;
  if(!own.includes(n)){
   t={...structuredClone(n),created:Date.now(),from:sig19(n),edited:true};delete t.notes;
   if(n.lang==='original'){
    const other=pair19(n);
    if(other&&n.body&&!own.includes(other)&&fixed.filter(x=>x.page===n.page&&x.lang==='translation'&&x.body===n.body&&x.source===n.source).length===1){
     t.pairQuote=other.quote;own.push({hidden:true,from:sig19(other),created:Date.now()+1,page:n.page})
    }
   }
   own.push(t)
  }
  if((t.lang==='page'||(t.wasPage50&&t.lang!=='translation'))&&to==='original'){
   t.wasPage50=true;t.matched=true;
   const q57=mark.lang==='pdf'?cleanQuote57(mark.quote||''):(mark.quote||'');
   if(t.page===pg){
    t.lang=mark.lang;t.quote=q57;delete t.at;delete t.boxes;delete t.rectangles;delete t.origin;
    if(Number.isInteger(mark.at))t.at=mark.at;
    if(mark.boxes?.length)t.boxes=structuredClone(mark.boxes);
    else if(mark.lang==='original')t.boxes=phraseBoxes(plane,mark.quote);
   }else{
    const b57=mark.boxes?.length?structuredClone(mark.boxes):(mark.lang==='original'?phraseBoxes(plane,mark.quote):[]);
    t.quote=cleanQuote57(mark.quote||'');
    t.origin={page:pg,lang:mark.lang,quote:t.quote,boxes:b57,at:mark.at,manual:true};
   }
  }else if(to==='translation'){
   if(t.wasPage50&&t.lang==='translation'&&t.page===pg){
    t.quote=mark.quote;t.at=mark.at;t.matched=true;
   }
   t.translation48={page:pg,quote:mark.quote,at:mark.at,manual:true};
   if(t.pairQuote)t.pairQuote=mark.quote
  }else{
   t.origin={page:pg,quote:cleanQuote57(mark.quote||''),boxes:mark.boxes?.length?structuredClone(mark.boxes):phraseBoxes(plane,mark.quote),at:mark.at,manual:true};
   if(t.page===pg&&!t.translation48?.manual){
    const bound=linkedSentence48(t,t.origin);
    if(bound)t.translation48=bound;else delete t.translation48
   }
  }
  if(!storeNote()){own=before;all=view19();stack.back.pop();stack.forward=prior;syncUndo();message('关联保存失败，已保留原记录。');return}
  getSelection()?.removeAllRanges();active=t;repaint();showNote([t],t.page===pg);
  const cross=t.page!==pg;
  message(cross?(to==='translation'?'已跨页关联第 '+pg+' 页中译':'已跨页关联第 '+pg+' 页原句'):(to==='translation'?'已关联中译':'已关联原句'))
 }
 function focusPair48(n,reveal=true){
  if(!n||disposed||!onHere57(n))return;
  const ids=new Set([String(all.indexOf(n))]);
  if(!own.includes(n)&&n.body){
   const pairs=all.filter(o=>o!==n&&!own.includes(o)&&o.page===pg&&o.lang!==n.lang&&['original','translation'].includes(o.lang)&&o.source===n.source&&o.body===n.body);
   if(pairs.length===1)ids.add(String(all.indexOf(pairs[0])))
  }
  for(const el of root.querySelectorAll('[data-note]'))el.classList.toggle('hit',el.dataset.note.split(',').some(id=>ids.has(id)));
  const center=container=>{
   const el=container.querySelector('.hit[data-note]');
   if(!el)return;
   const rect=el.getBoundingClientRect(),frame=container.getBoundingClientRect(),zoom=frame.width/container.offsetWidth||1;
   if(rect.top<frame.top+5||rect.bottom>frame.bottom-6){
    const space=Math.max(8,(frame.height-Math.min(rect.height,frame.height))*.4);
    container.scrollTop+=(rect.top-frame.top-space)/zoom
   }
  };
  if(reveal)center(source);
  if(detail.querySelector('.typeset .hit')&&!detail.querySelector('.rich-ed:focus'))center(detail);
 }

 function armLink(n){
  restoreLink48();linking={n,to:'original'};pendingLink57={key,to:'original',noteKey:n.key||null,created:n.created||null,sig:sig19(n)};plane.classList.add('link48');
  if(scan&&mode!=='text')setMode('scan');
  waitLink50();message('划选左侧原句（可自由翻页）、点击已有高亮，或用“框选”圈出原文。')
 }
 const ocrKey='ocr-v2/'+key+'/'+pg;
 const ocrStatus=h('span',{class:'ocr-state',role:'status'}),ocrLang=h('select',{'aria-label':'OCR 语言',title:'OCR 语言'},[['eng','英语'],['deu','德语'],['ita','意语'],['chi_sim','中文']].map(([k,t])=>h('option',{value:k,selected:k===read('thesis:lang:'+d.id,v.ocrLanguage||(v.publicText||isMs?'deu':d.region==='国内'||v.title==='中文版'||(page.text||'').replace(/[^\u4e00-\u9fff]/g,'').length>(page.text||'').length*.4?'chi_sim':isScore?'ita':'eng'))},t)));
 const recognize=btn('OCR',()=>doOcr(),{title:'识别本页文字，不上传原页'});
 ocrLang.onchange=()=>saveDevice('thesis:lang:'+d.id,ocrLang.value);
 const progress=t=>{ocrStatus.textContent=t};
 let media=null,ocrLayer=false,autoTimer;
 function applyWords(item){
  if(disposed||!item?.text)return false;
  if(!page.text||page.ocrInBrowser){page.text=item.text;page.ocrInBrowser=true}
  if(item.words?.length&&media){
   ocrLayer=window.pdfSelection.words(plane,item.words,mark=>pop({...mark,lang:'pdf'}));
   disposeLayer=()=>window.pdfSelection.clear(plane)
  }
  textBtn.disabled=false;progress('');if(mode==='text')repaint();overlays();
  return true
 }
 async function doOcr(){
  clearTimeout(autoTimer);
  if(disposed||recognize.disabled)return;
  if(!media){message('原页正在载入');return}
  recognize.disabled=true;recognize.textContent='识别中';
  try{
   const result=await localOcr(media,ocrLang.value,progress,()=>disposed);
   if(disposed||!result)return;
   if(result?.text){await sessionDB('put',ocrKey,result).catch(()=>{});applyWords(result)}
   else progress('未识别到文字，可直接框选。')
  }catch{if(!disposed)progress('本页识别未完成。可切换语言重试或框选。')}
  finally{recognize.disabled=false;recognize.textContent='OCR'}
 }
 async function onSource(hasText,pdfPage){
  if(disposed)return;
  if(page.words87&&page.ocr53?.length&&applyWords({words:page.ocr53,text:page.text}))return;
  if(hasText){
   if(!page.text&&pdfPage){
    const data=await pdfPage.getTextContent();
    if(disposed)return;
    page.text=data.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('').trim();
    if(page.text){textBtn.disabled=false;if(mode==='text')repaint()}
   }
   progress('');overlays();if(active)focusPair48(active,true);return
  }
  if(v.publicText&&window.GERMAN?.[pg-1]?.words?.length){applyWords(window.GERMAN[pg-1]);return}
  if(isScore&&pg>7&&(await(window.scoreWordsIdx87||(window.scoreWordsIdx87=fetch('score/words/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[])))).includes(pg-7)){const fix=await fetch('score/words/'+String(pg-7).padStart(3,'0')+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);if(disposed)return;if(fix?.words?.length){page.text=fix.text;page.ocrInBrowser=false;if(applyWords(fix))return}}
  const saved=await sessionDB('get',ocrKey).catch(()=>null);
  if(applyWords(saved)||disposed)return;
  if(page.ocr53?.length&&applyWords({words:page.ocr53,text:page.text}))return;
  if(isPDF&&!v.publicText&&!isScore&&!isMs){clearTimeout(autoTimer);autoTimer=setTimeout(doOcr,1200)}
 }
 function peerBox(n){
  return parts87(origin87(n),n.page).filter(p=>p.page===pg).flatMap(rectangles87)
 }
 function pdfBoxes(rects){
  return rects.map(rr=>{const [x,y,x1,y1]=viewport.convertToViewportRectangle(rr);return [Math.min(x,x1)/viewport.width*100,Math.min(y,y1)/viewport.height*100,Math.abs(x1-x)/viewport.width*100,Math.abs(y1-y)/viewport.height*100]})
 }

 const switchBtn=btn('原页',()=>setMode('scan'),{disabled:!scan});
 const textBtn=btn('文字',()=>{if(!page.text){setMode('text');doOcr()}else setMode('text')},{title:'切换到可选文字和 OCR 文本'});
 const rectBtn=btn('框选',()=>{rectMode=!rectMode;plane.classList.toggle('pdfBoxMode',rectMode);plane.style.touchAction=rectMode?'none':'';rectBtn.setAttribute('aria-pressed',String(rectMode));if(rectMode)message('拖动框选谱面或扫描区，松开后选颜色或写笔记。')});
 const scorePage=isScore&&pg>=8;
 let fitOriginal=scorePage,scoreResize,clearScore=()=>{};
 function fitScan(){
  if(!fitOriginal||mode!=='scan'||!source.clientHeight)return;
  const css=getComputedStyle(source),w=source.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
  const ht=source.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)-4;
  const aspect=media?.naturalWidth?media.naturalWidth/media.naturalHeight:1550/2193;
  plane.style.width=Math.max(1,Math.min(w,ht*aspect))+'px';mag.textContent='整页';
 }
 const mag=btn(zoom+'%',()=>scorePage&&mode==='scan'?scale(fitOriginal?100:0):scale(zoom===100?67:100),{title:scorePage?'切换整页与适宽':'切换 67% 与适宽'});
 let crispTimer=0,renderSeq=0,lastRenderTier=0;
 const wantWidth56=()=>Math.max(1200,(plane.getBoundingClientRect().width||innerWidth)*(devicePixelRatio||1));
 const scheduleCrisp=()=>{if(!isPDF||v.publicText||!media||disposed)return;clearTimeout(crispTimer);crispTimer=setTimeout(()=>{if(disposed||mode!=='scan')return;if(Math.ceil(wantWidth56()/400)!==lastRenderTier)render(true)},180)};
 function scale(n){
  if(scorePage&&mode==='scan'){
   fitOriginal=n===0;
   if(fitOriginal){fitScan();source.scrollTop=source.scrollLeft=0;return}
   plane.style.width=Math.max(15,Math.min(240,n))+'%';mag.textContent=Math.round(parseFloat(plane.style.width))+'%';return
  }
  zoom=Math.max(40,Math.min(240,n));mag.textContent=zoom+'%';plane.style.width=zoom+'%';source.style.setProperty('--txt',18*zoom/100+'px');scheduleCrisp()}
 const scanPercent=()=>scorePage&&mode==='scan'?(fitOriginal?Math.round(plane.offsetWidth/Math.max(1,source.clientWidth-parseFloat(getComputedStyle(source).paddingLeft)*2)*100):parseFloat(plane.style.width)):zoom;
 const controls=h('div',{class:'controls'},switchBtn,textBtn,rectBtn,undoBtn,redoBtn,btn('−',()=>scale(scanPercent()-10),{'aria-label':'缩小'}),mag,btn('＋',()=>scale(scanPercent()+10),{'aria-label':'放大'}));
 let toc=(a.toc||[]).filter(t=>t.page>=min&&t.page<=max);
 const menu=toc.length?h('select',{'aria-label':'目录',onchange:e=>go(+e.target.value)},h('option',{value:'',disabled:true,selected:true},'目录'),toc.map(t=>h('option',{value:t.page},t.title))):null;
 bar.append(turn,...(menu?[menu]:[]),controls);
 if(scan)bar.append(h('div',{class:'ocr-tools'},recognize,ocrLang,ocrStatus));
 side.append(sideTop,detail);
 if(ctx34&&r.P.get('write')==='1')requestAnimationFrame(()=>{if(root.isConnected&&contextButton34.getAttribute('aria-expanded')!=='true'){if(contextButton34.openQuiet34)contextButton34.openQuiet34();else contextButton34.click()}});
 const main=h('div',{class:'read-main'},bar,source);
 const initW=read('thesis:width',60);
 const grip=h('div',{class:'grip',tabindex:'0',role:'separator','aria-label':'拖动或按左右键调整对读宽度','aria-valuemin':'32','aria-valuemax':'76','aria-valuenow':String(initW),title:'拖动或按左右方向键调整对读宽度'});
 const area=h('div',{class:'read-area'},main,grip,side);
 root.replaceChildren(title,area);
 const turPaper=iv===0&&({'xu-2021b':'x','z-zj8hi2kg':'z','xu-2019':'d'})[d.id];
 const sonPaper=iv===0&&({'z-uf9a84d2':'sh','z-zvhy23uw':'sl','z-zxnka8y3':'sn'})[d.id];
 const closeBW=sonPaper==='sn'&&(pg===97||r.P.has('bwv903'))?operaPlayer(turn,'bw',pg,r.P.get('bwv903')):()=>{};
 const closeChopin=sonPaper==='sn'&&(pg===21||r.P.has('chopin213'))?operaPlayer(turn,'ch',pg,r.P.get('chopin213')):()=>{};
 const closeElegy=sonPaper==='sn'?operaPlayer(turn,'el',pg,r.P.get('elegien')):()=>{};
 const closeBach=sonPaper==='sl'?operaPlayer(turn,'fb',pg,r.P.get('bach253')):()=>{};
 const closeSonatinas=sonPaper?operaPlayer(turn,sonPaper,pg,r.P.get('sonatinas')):()=>{};
 const closeBrautwahl=turPaper==='d'?operaPlayer(turn,'b',pg,r.P.get('brautwahl')):()=>{};
 const closeArlecchino=turPaper==='d'?operaPlayer(turn,'a',pg,r.P.get('arlecchino')):()=>{};
 const closeTurandot=turPaper?operaPlayer(turn,turPaper,pg,r.P.get('turandot')):()=>{};
 let closeFaust=()=>{};
 if(iv===0&&(d.id==='z-zvhy23uw'||d.id==='xu-2019')){
  const group=d.id==='xu-2019'?'xu':'liu';
  const night=group==='liu'&&pg===56;
  const caption=night?'▶ 夜曲交响曲':turPaper||sonPaper?'▶ 浮士德博士':'▶ 实演跟谱';
  const entry=h('button',{type:'button',class:'faust-open',title:group==='liu'?'《夜曲交响曲》与《浮士德博士》跟谱与对听':'《浮士德博士》实演跟谱与字幕'},caption);
  turn.append(entry);
  let opening=false,api;
  const init=async(show=false)=>{
   if(opening||disposed)return;
   opening=true;
   try{
    if(!document.getElementById('faust-style'))document.head.append(h('link',{id:'faust-style',rel:'stylesheet',href:'listen/faust/reader.css?v=tu248a'}));
    const [player,data]=await Promise.all([import('./listen/faust/reader.js?v=tu248b'),import('./listen/faust/'+group+'.js?v='+(group==='liu'?'3':'2'))]);
    if(disposed)return;
    const here=data.default.filter(t=>t.page===pg);
    entry.textContent=caption+(here.length&&!turPaper&&!sonPaper?' · '+here.map(t=>t.id).join(' / '):'');
    api=player.mount({h,group,items:data.default,page:pg,unlock:b=>open18(outlineKey19,b,'listen:faust-'+group)});
    closeFaust=api.dispose;
    const at=r.P.get('faust');
    if(show||requested||at)api.open(at);
   }catch(err){entry.textContent='重试实演跟谱';console.warn('实演跟谱载入失败',err)}
   finally{opening=false}
  };
  let requested=false;
  entry.onclick=()=>{requested=true;if(api)api.open();else if(!opening)init(true)};
  init();
 }

 const syncDictSingle=()=>{const on=!!(isDict&&dictSingle&&tab==='中译'&&page.zh&&!linking);area.classList.toggle('dict-single',on);return on};
 area.style.setProperty('--col',scorePage?'50%':initW+'%');
 syncDictSingle();
 if(scorePage){scoreResize=new ResizeObserver(fitScan);scoreResize.observe(source)}
 const setSplit=w=>{const c=Math.round(Math.max(32,Math.min(76,w))*10)/10;area.style.setProperty('--col',c+'%');grip.setAttribute('aria-valuenow',String(Math.round(c)));return c};
 grip.onkeydown=e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();e.stopPropagation();const cur=parseFloat(area.style.getPropertyValue('--col'))||60;const next=setSplit(cur+(e.key==='ArrowLeft'?-2:2));save('thesis:width',next);scheduleCrisp()};
 grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);grip.onpointermove=p=>{let b=area.getBoundingClientRect();if(b.width)setSplit(100*(p.clientX-b.left)/b.width)};grip.onlostpointercapture=()=>{grip.onpointermove=null;const w=parseFloat(area.style.getPropertyValue('--col'));if(Number.isFinite(w))save('thesis:width',w);scheduleCrisp()}};
 const palette=(fn,cur=-1)=>{
  const activeSet=cur instanceof Set?cur:(cur>=0?new Set([cur]):null);
  return h('span',{class:'palette',role:'group','aria-label':'批注颜色与分类（支持多选）'},colors.map((c,i)=>btn(inkTokens55[i],()=>fn(i),{class:'ink'+(activeSet?.has(i)?' picked':'')+(i===errorInk51?' mistake51':'')+(i===doubtInk55?' doubt55':''),style:'--ink:'+c+';--accent:'+inkAccents55[i],title:inkLabels51[i]+(activeSet?'（点击增删）':''),'aria-label':inkLabels51[i],'aria-pressed':activeSet?String(activeSet.has(i)):null})))
 };
 const sameNoteRef56=(x,y)=>x===y||(!!x?.key&&x.key===y?.key)||(!!x?.created&&x.created===y?.created&&x.page===y?.page&&x.lang===y?.lang);
 function matchFilter55(n,f){
  if(f==='全部')return true;
  if(f==='错误')return isError51(n);
  if(f==='存疑')return isDoubt55(n);
  const mineHit=own.some(x=>sameNoteRef56(x,n));
  const scs=noteScopes55(n,mineHit);
  if(f==='小论文')return scs.some(s=>s.kind==='paper');
  if(f==='通用')return scs.some(s=>s.kind==='common');
  if(f==='阅读卡')return isCard19(n);
  if(f==='本页')return n.page===pg||parts59(n).some(p=>p.page===pg);
  if(f==='我的')return mineHit;
  if(f==='对话笔记')return String(n.source||'').startsWith('对话笔记');
  if(f==='Zotero')return n.source==='Zotero';
  if(f==='待核')return !precise(n)&&n.lang!=='page';
  const ch=chapterList().find(x=>x.title===f);
  if(ch)return scs.some(s=>s.kind==='chapter'&&s.id===ch.id);
  return true
 }
 function precise(n){
  if(!n.matched)return false;
  if(n.lang==='area'||n.lang==='pdf')return !!n.boxes?.length;
  const p=Number.isInteger(n.page)?(a.pages||[]).find(x=>x.page===n.page):null;
  if(!p)return false;
  let text=p[n.lang==='translation'?'zh':'text']||'',q=n.quote;if(!q)return false;
  if(at48(text,n))return true;
  return !!legacyMatch56(p,n)
 }
 function showNote(ns,reveal=true){
  let n=ns[0];active=n;tab='笔记';
  if(mineOnly)filter='我的';
  else if(filter&&!matchFilter55(n,filter))filter='';
  if(query&&!matchNoteQuery56(n,query))query='';
  stopEcho();paintSide(ns);focusPair48(n,reveal);savedPreview87(n);
  requestAnimationFrame(()=>{if(active===n&&!disposed)focusPair48(n,reveal)});
  if(matchMedia('(max-width:800px)').matches)side.scrollIntoView({block:'start'})
 }
 function pruneBlankPageNote(){
  if(!active||!own.includes(active))return;
  if(active.lang==='page'&&!active.quote&&!plain19(active.body||'').trim()){
   own=own.filter(x=>x!==active);storeNote();active=null
  }
 }
 function storeNote(){
  const now=localStorage.getItem(key);
  let merged56=false;
  if(now!==savedRaw&&window.WorkbenchSync24?.combine){
   try{
    own=window.WorkbenchSync24.combine({[key]:JSON.parse(savedRaw||'[]')},{[key]:own},{[key]:JSON.parse(now||'[]')})[key]||own;
    if(active){const rep=own.find(x=>sameNoteRef56(x,active));if(rep)active=rep}
    rebase(savedRaw,now);merged56=true
   }catch{}
  }
  all=view19();
  const ok=save(key,own);
  if(ok)stack.at=savedRaw=localStorage.getItem(key);
  if(merged56&&!disposed)setTimeout(()=>{if(!disposed&&!detail.querySelector('.rich-ed:focus'))paintSide(active?[active]:[])},0);
  return ok
 }
 function create(mark,ink,focus,scopeOverride=null,scoreDraft=null){
  stopEcho();
  $('.inkpop')?.remove();getSelection()?.removeAllRanges();
  const scope=scopeOverride||(ctxScope55&&ink===ctxInk55?structuredClone(ctxScope55):defaultScopeForInk55(ink))||(ctxScope55?structuredClone(ctxScope55):null);
  const note={...mark,key:newId56(),page:pg,label:label(pg),body:'',source:'我的笔记',ink,created:Date.now(),matched:mark.lang!=='page',...(scope?{scope,scopes:[scope]}:{}),...(ink===doubtInk55?{doubt:true}:{}),...(ink===errorInk51?{error:true}:{})};
  if(scoreDraft)note.body=scoreDraft.body;
  const spanning=carryZh&&note.lang==='translation'&&carryZh.key===key&&carryZh.to===pg;
  if(spanning){
   const tail={page:pg,label:label(pg),lang:'translation',at:0,quote:page.zh.slice(0,note.at+note.quote.length),created:Date.now()};
   Object.assign(note,carryZh.part,{next59:[tail]})
  }
  if(note.lang==='translation'){
   note.origin=savedOrigin87(translationRef(v,a,findPage(note.page),note));
   for(const p of parts59(note))p.origin=savedOrigin87(translationRef(v,a,findPage(p.page),p))
  }
  if(note.lang==='original'&&!note.boxes?.length)note.boxes=phraseBoxes(plane,note.quote);
  rememberEdit();own.push(note);query='';
  if(!storeNote()){own.pop();stack.back.pop();all=view19();syncUndo();message('保存失败，请重新选择。');return}
  if(scoreDraft?.forward){next30(note);return true}
  if(target30())pending30=null;
  if(scoreDraft&&!scoreDraft.full){
   repaint();paintSide();message('笔记已保存，点谱上标记可重开。');return true
  }
  if(spanning)carryZh=null;
  if(note.lang==='translation'&&!focus){
   keepZh(note);
   if(spanning)message('已跨页标亮 '+note.page+'–'+pg+' 页');
   return
  }
  repaint();showNote([note],false);if(note.lang==='translation'){
   if(note.origin&&scan&&mode==='scan')setMode('scan');else if(note.origin)focusPair48(note,true);
   const hit=mode==='scan'&&plane.querySelector('.overlay.hit');if(hit)hit.scrollIntoView({block:'center'});
   else if(!note.origin)message('已保存中译批注。点“关联原句”可在左侧选中原句。')
  }
  if(focus)detail.querySelector('textarea,.rich-ed')?.focus({preventScroll:true});
  return true
 }
 // Carry only the chosen note identity to the adjacent page. The first selection is already saved.
 if(pending30&&(pending30.key!==key||pending30.to!==pg))pending30=null;
 const target30=()=>pending30&&own.find(n=>!n.hidden&&sameNoteRef56(n,pending30.ref)&&last59(n)===pg-1);
 const compatible30=(n,lang)=>side59(n.lang)===side59(lang);
 function neighbors30(lang,dir){
  return own.filter(n=>!n.hidden&&n.lang!=='page'&&compatible30(n,lang)&&(dir<0?last59(n)===pg-1:first30(n)===pg+1))
   .sort((a,b)=>Math.max(b.created||0,...parts59(b).map(p=>p.created||0))-Math.max(a.created||0,...parts59(a).map(p=>p.created||0)))
 }
 function next30(n){
  flushEditors56();
  const to=last59(n)+1;
  if(to>max||disposed)return;
  const saved=read(key,[]).find(item=>sameNoteRef56(item,n));
  if(!saved||saved.body!==n.body||last59(saved)!==to-1){message('笔记有更新，请确认保存后再接页。');return}
  pending30={key,to,ref:{key:n.key,created:n.created,page:n.page,lang:n.lang},from:pg};
  carryZh=null;stopEcho();$('.inkpop')?.remove();getSelection()?.removeAllRanges();
  go(to,{mode:n.lang==='area'||n.lang==='pdf'?'scan':mode})
 }
 function chooseNext30(mark,body='',score=false){
  const choices=neighbors30(mark.lang,1);
  if(!choices.length)return new30(mark,body);
  $('.inkpop')?.remove();
  const dlg=h('dialog',{class:'choose30','aria-label':'接下页'},h('h3',{},'接下页 · '+label(pg+1)));
  const close=()=>dlg.close();
  dlg.onclose=()=>dlg.remove();
  dlg.append(btn('去下一页继续选取',()=>{if(new30(mark,body))close()}),h('p',{},'或接到下一页已有的笔记'));
  for(const [i,n] of choices.entries()){
   const desc=[n.quote,plain19(n.body||'')].filter(Boolean).join(' · ').slice(0,95);
   const b=n.boxes?.[0];
   const hint=b?'框选位置　横向 '+Math.round(b[0])+'%　纵向 '+Math.round(b[1])+'%':'仅高亮';
   dlg.append(btn((i+1)+'　'+(desc||hint),()=>{
    flushEditors56();
    if(disposed||!own.includes(n)||localStorage.getItem(key)!==savedRaw){
     dlg.append(h('p',{},'笔记已在其他窗口更新，请重新打开后再接页。'));return
    }
    // Keep the primary reference, any manual links, and the sync identity intact.
    const prev=n.next59,prior=stack.forward.slice(),old=n.body;
    rememberEdit();n.next59=[part30(mark),...parts59(n)];
    if(body)n.body=[body,old].filter(Boolean).join('\n');
    if(!storeNote()){
     if(prev===undefined)delete n.next59;else n.next59=prev;
     n.body=old;stack.back.pop();stack.forward=prior;all=view19();syncUndo();dlg.append(h('p',{},'未能保存，请重试。'));return
    }
    pending30=null;close();getSelection()?.removeAllRanges();
    if(score){repaint();paintSide()}
    else if(mark.lang==='translation'){stopEcho();keepZh(n)}
    else{repaint();showNote([n],false)}
    message('已接到'+label(n.page)+'的笔记')
   },{class:'existing30'}))
  }
  dlg.append(btn('取消',close));
  root.append(dlg);dlg.showModal();
  return 'choosing'
 }


 function new30(mark,body=''){
  if(pg>=max)return false;
  return create(mark,ctxScope55?ctxInk55:lastInk,true,ctxScope55,{body,forward:true})
 }
 function notice30(){
  const n=target30();
  if(!n)return;
  const cancel=()=>{pending30=null;$('.inkpop')?.remove();paintSide()};
  const hint=n.lang==='translation'?'划选中译':n.lang==='area'&&scorePage?'点音符或框选谱面':n.lang==='area'?'框选原页':'选取原文';
  const bar30=h('div',{class:'next30'},h('span',{},'续接'+label(pg-1)+' · '+hint+'后点「接上页」'),btn('取消接页',cancel));
  sideTop.after(bar30);
 }
 function part30(mark){
  const p={page:pg,label:label(pg),lang:mark.lang,created:Date.now()};
  for(const k of ['quote','at','boxes','rectangles','scoreCopy'])if(mark[k]!=null)p[k]=mark[k];
  if(p.lang==='original'&&!p.boxes?.length&&p.quote){const b=phraseBoxes(plane,p.quote);if(b.length)p.boxes=b}
  if(p.lang==='translation')p.origin=savedOrigin87(translationRef(v,a,page,p));
  return p
 }
 function join59(n,mark,body='',forward=false,score=false){
  if(disposed||!n||!own.includes(n)||n.hidden||last59(n)!==pg-1||!compatible30(n,mark.lang))return false;
  flushEditors56();
  if(localStorage.getItem(key)!==savedRaw){message('笔记已在其他窗口更新，请重新打开后再接页。');return false}
  const part=part30(mark),prev=n.next59,prior=stack.forward.slice(),old=n.body;
  rememberEdit();n.next59=[...parts59(n),part];
  if(body)n.body=[old,body].filter(Boolean).join('\n');
  if(!storeNote()){
   if(prev===undefined)delete n.next59;else n.next59=prev;
   n.body=old;stack.back.pop();stack.forward=prior;all=view19();syncUndo();message('没有保存成功。');return false
  }
  pending30=null;$('.inkpop')?.remove();getSelection()?.removeAllRanges();
  if(forward){next30(n);return true}
  if(score){repaint();paintSide()}
  else if(part.lang==='translation'){stopEcho();keepZh(n)}
  else{repaint();showNote([n],false)}
  message('已接入'+label(n.page)+'的笔记');return true
 }
 function continuation30(mark){
  const n=target30();
  if(pending30)return n&&compatible30(n,mark.lang)?n:null;
  return neighbors30(mark.lang,-1)[0]
 }


 function pop({x,y,below59,...mark}){
  if(disposed)return;const had59=!!document.querySelector('.inkpop.dock59');$('.inkpop')?.remove();
  if(linking){
   if((linking.to==='translation')===(mark.lang==='translation'))applyLink48(mark);
   else message(linking.to==='translation'?'请在右侧选中译文。':'请在左侧选中原句。');
   return
  }
  const cont59=carryZh&&mark.lang==='translation'?null:continuation30(mark);
  const joining=cont59&&target30()===cont59;
  const forward=pg<max&&!carryZh?btn('接下页',()=>joining?join59(cont59,mark,'',true):chooseNext30(mark),{class:'join59',title:joining?'将所选接入这条笔记，再继续到下一页':'保存所选内容，到下一页继续选取'}):null;
  let el=h('div',{class:'inkpop'},palette(i=>{if(i!==errorInk51&&i!==doubtInk55){lastInk=i;save('thesis:ink',i)}create(mark,i,false,ctxScope55&&i===ctxInk55?ctxScope55:defaultScopeForInk55(i))}),btn('写笔记',()=>create(mark,ctxScope55?ctxInk55:lastInk,true,ctxScope55)),cont59?btn('接上页',()=>join59(cont59,mark),{class:'join59',title:'接到第 '+label(cont59.page)+' 的笔记：'+String(cont59.quote||'框选').slice(0,40)}):null,forward,btn('×',()=>el.remove(),{'aria-label':'取消'}));
  if(below59!=null){el.classList.add('dock59');if(had59)el.classList.add('still59');if(mark.quote)el.prepend(h('span',{class:'count59'},'已选 '+mark.quote.replace(/\s+/g,'').length+' 字'));document.body.append(el);return}
  document.body.append(el);el.style.left=Math.max(6,Math.min(innerWidth-el.offsetWidth-8,x-el.offsetWidth/2))+'px';el.style.top=Math.max(6,Math.min(innerHeight-el.offsetHeight-8,below59!=null?(below59+el.offsetHeight+16<innerHeight?below59+14:y-el.offsetHeight-12):y<el.offsetHeight+16?y+14:y-el.offsetHeight-12))+'px'
 }
 let previewNode87=null,previewTask87=null,previewRef87=null,previewMode87=null;
 function clearPreview87(){
  if(!previewNode87)return;
  previewTask87?.cancel?.();previewTask87=null;
  previewNode87.remove();previewNode87=null;previewRef87=null;
  source.classList.remove('away87')
 }
 function center87(panel,el){
  if(!el||!panel.isConnected)return;
  const r=el.getBoundingClientRect(),f=panel.getBoundingClientRect(),scale=f.width/panel.offsetWidth||1;
  panel.scrollTop+=(r.top-f.top-f.height*.3)/scale
 }
 function line87(container,box,ink,uncertain=false){
  const [x,y,w,height]=box;
  const mark=h('span',{class:'echo-line'+(uncertain?' unsure87':''),'aria-hidden':'true',
   style:'left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+height+'%;'+(ink!=null?'--mark87:'+colors[ink]+';':'')});
  container.append(mark);return mark
 }
 function preview87(ref,ink){
  if(disposed||!ref)return;
  if(previewNode87&&previewRef87===ref&&previewMode87===mode)return;
  clearPreview87();
  const parts=parts87(ref),pages=[...new Set(parts.map(p=>p.page))];
  if(!pages.length)return;
  const panel=previewNode87=h('div',{class:'read-source view87',role:'region','aria-label':'原句对照'});
  previewRef87=ref;previewMode87=mode;
  const bar=h('div',{class:'bar87'}),body=h('div',{class:'body87'});
  let seq=0;
  const hide=()=>{stopEcho();clearPreview87();status87(null)};
  async function display(idx){
   const round=++seq;
   previewTask87?.cancel?.();previewTask87=null;
   const valid=()=>panel===previewNode87&&!disposed&&round===seq;
   const num=pages[idx],target=findPage(num),runs=parts.filter(p=>p.page===num);
   const boxes=runs.flatMap(p=>p.boxes||[]);
   const asScan=mode==='scan'&&scan&&boxes.length>0&&runs.every(p=>p.boxes?.length);
   const title=h('strong',{},label(num)+(asScan?'':' · 原文文字'));
   const close=btn(num===pg?'返回原页':'回到第 '+pg+' 页',hide,{class:'wb-ghost'});
   bar.replaceChildren(title,...(pages.length>1?[
    btn('‹',()=>display(idx-1),{disabled:!idx,'aria-label':'上一个原文页'}),
    h('span',{},(idx+1)+' / '+pages.length),
    btn('›',()=>display(idx+1),{disabled:idx===pages.length-1,'aria-label':'下一个原文页'})
   ]:[]),...(num!==pg?[btn('打开此页',()=>go(num),{class:'wb-ghost'})]:[]),close);
   function textView(){
    const transcript=h('div',{class:'transcript'}),box=h('div',{class:'typeset',dir:'auto'});
    const full=target?.text||'';
    const ranges=runs.map(x=>at48(full,x,true)).filter(Boolean).sort((a,b)=>a.start-b.start);
    const addMarked=s=>box.append(h('mark',{class:'excerpt87'+(ref.quality87===1?' unsure87':''),style:ink!=null?'--mark87:'+colors[ink]:null},s));
    if(ranges.length===runs.length){
     let end=0;
     for(const hit of ranges){
      if(hit.start>end)box.append(full.slice(end,hit.start));
      if(hit.end>end)addMarked(full.slice(Math.max(end,hit.start),hit.end));
      end=Math.max(end,hit.end)
     }
     box.append(full.slice(end))
    }else for(const p of runs){if(p.quote){addMarked(p.quote);box.append('\n\n')}}
    if(!box.textContent)box.append('此处仅有框选记录，可打开原页查看。');
    transcript.append(box);body.replaceChildren(transcript);
    panel.scrollTop=0;requestAnimationFrame(()=>{if(valid())center87(panel,box.querySelector('mark'))})
   }
   textView();
   if(!asScan)return;
   try{
    let canvas;
    if(isPDF&&!v.publicText){
     const [,pdf,,num54]=await section54(v,file,key,num);if(!valid())return;
     const p=await readPage88(pdf,num54);if(!valid())return;
     const vp=p.getViewport({scale:1}),width=Math.max(1200,(panel.clientWidth||900)*devicePixelRatio*zoom/100);
     const viewport=p.getViewport({scale:Math.min(4,width/vp.width,Math.sqrt(14000000/(vp.width*vp.height)))});
     canvas=h('canvas',{width:Math.ceil(viewport.width),height:Math.ceil(viewport.height),'aria-label':'原件 · '+label(num)});
     previewTask87=p.render({canvasContext:canvas.getContext('2d'),viewport});
     await previewTask87.promise;if(!valid())return;previewTask87=null
    }else{
     const img=await scanImage(v,num,d.title+' · '+label(num));if(!valid())return;
     canvas=img.cloneNode(true);await canvas.decode?.()
    }
    if(!valid())return;
    const sheet=h('div',{class:'plane',style:'width:'+zoom+'%'},canvas);
    for(const p of runs)for(const box of p.boxes||[])line87(sheet,box,ink,p.q===1);
    body.replaceChildren(sheet);panel.scrollTop=0;
    requestAnimationFrame(()=>{if(valid())center87(panel,sheet.querySelector('.echo-line'))})
   }catch{if(valid())title.textContent=label(num)+' · 原页暂不可用，已显示文字'}
  }
  panel.append(bar,body);source.classList.add('away87');source.after(panel);
  display(0)
 }
 let echo=null,echoFrame=0,echoTimer=0;
 function wipeEcho(){
  plane.querySelectorAll('.echo-line').forEach(el=>el.remove());
  globalThis.CSS?.highlights?.delete('reader-echo')
 }
 function stopEcho(){
  echo=null;clearTimeout(echoTimer);cancelAnimationFrame(echoFrame);wipeEcho();clearPreview87();status87(null)
 }
 function echoRange(box,lo,hi){
  if(!box)return;
  const walk=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),range=document.createRange();
  let offset=0,started=false;
  while(walk.nextNode()){
   const node=walk.currentNode,end=offset+node.length;
   if(!started&&lo<end){range.setStart(node,lo-offset);started=true}
   if(started&&hi<=end){range.setEnd(node,hi-offset);return range}
   offset=end
  }
 }
 function drawEcho(){
  if(!echo||disposed)return;
  wipeEcho();
  const {ref,zh}=echo,ranges=[],right=detail.querySelector('.typeset'),pieces=parts87(ref);
  let target;
  const canMark=globalThis.CSS?.highlights&&typeof Highlight!=='undefined';
  if(right&&canMark)for(const r of zh)ranges.push(echoRange(right,r.start,r.end));
  const offPage=pieces.some(p=>p.page!==pg);
  if(!offPage&&(mode==='text'||!scan)&&canMark){
   const box=source.querySelector('.typeset');
   for(const pos of here87(ref,page.text)){
    const range=echoRange(box,pos.start,pos.end);
    if(range){ranges.push(range);target??=range}
   }
   if(!target)preview87(ref);else clearPreview87()
  }else if(offPage||mode==='text'||!scan){
   preview87(ref)
  }else{
   let missing=false;
   for(const part of pieces){
    const boxes=rectangles87(part);
    if(!boxes.length){missing=true;continue}
    for(const bb of boxes){
     const line=line87(plane,bb,null,part.q===1);
     target??=line
    }
   }
   if(missing||!target){preview87(ref);target=null}
   else clearPreview87()
  }
  status87(ref);
  if(canMark)CSS.highlights.set('reader-echo',new Highlight(...ranges.filter(Boolean)));
  if(!target)return;
  const bounds=target.getBoundingClientRect(),frame=source.getBoundingClientRect();
  if(bounds.top<frame.top+8||bounds.bottom>frame.bottom-20)center87(source,target)
 }
 function scheduleEcho(){
  if(!echo)return;
  cancelAnimationFrame(echoFrame);echoFrame=requestAnimationFrame(drawEcho)
 }
 function echoMark(m){
  if(disposed||linking||!m?.quote)return;
  if(!m.quote.trim()&&!(m.quote.length===1&&page.links87?.some(r=>r[0]<=m.at&&m.at<r[1])))return;
  const hit=r=>r&&r.start<m.at+m.quote.length&&r.end>m.at;
  const manual=[];
  for(const n of own){
   if(n.hidden||n.page!==pg&&n.translation48?.page!==pg)continue;
   const link=n.translation48?.manual?n.translation48:n.lang==='translation'&&n.origin?.manual?n:null;
   if(!link||link.page!==pg)continue;
   const original=n.origin||(n.lang!=='translation'?n:null),r=at48(page.zh,link);
   if(original&&hit(r)&&r.start<=m.at&&r.end>=m.at+m.quote.length)
    manual.push({original,r})
  }
  if(carryZh)m={...m,quote:page.zh.slice(0,m.at+m.quote.length),at:0};
  const ref=!carryZh&&manual.length===1?manual[0].original:translationRef(v,a,page,{...m,page:pg,lang:'translation'});
  if(!ref){stopEcho();status87(null,'此处未匹配 · 可手动关联');return}
  let zh=!carryZh&&manual.length===1?[manual[0].r]:ref.zh87||[];
  if(!zh.length)zh=[{start:m.at,end:m.at+m.quote.length}];
  echo={ref,zh};scheduleEcho()
 }
 function echoSelection(){
  clearTimeout(echoTimer);
  if(disposed||linking||getSelection()?.isCollapsed)return;
  echoTimer=setTimeout(()=>{
   const mark=detail.querySelector('.typeset')?.mark59?.();
   if(mark)echoMark(mark)
  },75)
 }
 let chosenMarks87=[];
 function noteButton87(ns=[]){
  chosenMarks87=ns;
  const open=detail.querySelector('.open87');
  if(open){open.hidden=!ns.length;open.textContent=ns.length>1?'查看笔记 '+ns.length:'查看笔记'}
 }
 function tapAnchor87(ns,lang,e){
  if(linking){useExisting50(ns[0],lang);return}
  if(!getSelection().isCollapsed)return;
  if(lang!=='translation'||tab!=='中译'||e.detail===0||e.detail>1){showNote(ns,lang==='translation');return}
  const n=ns[0];
  const pos=pageIndex87(e);
  if(isDict&&dictSingle){dictSingle=false;try{sessionStorage.setItem('wb:dict:single','0')}catch{}syncDictSingle();if(isPDF&&!v.publicText)scheduleCrisp();paintSide();}
  active=n;focusPair48(n,true);
  // The translation tab and its page controls stay mounted on single tap.
  if(pos!=null)echoMark({at:pos,quote:page.zh[pos]});
  else savedPreview87(n);
  noteButton87(ns)
 }
 function pageIndex87(e){
  const box=e.target.closest('.typeset');
  if(!box||!page.zh)return;
  const pt=document.caretPositionFromPoint?.(e.clientX,e.clientY),caret=pt?null:document.caretRangeFromPoint?.(e.clientX,e.clientY);
  const node=pt?.offsetNode||caret?.startContainer;
  if(!node||!box.contains(node))return;
  const before=document.createRange();before.selectNodeContents(box);before.setEnd(node,pt?.offset??caret.startOffset);
  const idx=before.toString().length;
  for(const at of [idx,idx-1]){
   if(at<0||at>=page.zh.length)continue;
   const r=echoRange(box,at,at+1),b=r?.getBoundingClientRect();
   if(b&&e.clientX>=b.left-1&&e.clientX<=b.right+1&&e.clientY>=b.top-3&&e.clientY<=b.bottom+3)return at
  }
 }
 function clickEcho(e){
  if(disposed||linking||!getSelection()?.isCollapsed||e.target.closest('[data-note],button,a'))return;
  const at=pageIndex87(e);
  if(at!=null){noteButton87();echoMark({at,quote:page.zh[at]})}
 }
 const exitEcho=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))stopEcho()};
 const pressEcho=e=>{
  if((echo||previewNode87)&&!e.target.closest('.inkpop,.view87')&&e.target!==switchBtn&&e.target!==textBtn)stopEcho()
 };
 detail.addEventListener('click',clickEcho);
 document.addEventListener('selectionchange',echoSelection);
 document.addEventListener('keydown',exitEcho);
 document.addEventListener('pointerdown',pressEcho,true);
 function disposeEcho(){
  stopEcho();detail.removeEventListener('click',clickEcho);
  document.removeEventListener('selectionchange',echoSelection);
  document.removeEventListener('keydown',exitEcho);
  document.removeEventListener('pointerdown',pressEcho,true)
 }

 function selectable(text,lang){
  const box=h('div',{class:'typeset',lang:lang==='translation'?'zh-CN':''});
  const cut47=noteBoundary47(text,lang,page.zh);
  const notes47=cut47>0?h('span',{class:'fn47',role:'doc-endnotes','aria-label':'脚注'}):null;
  const layout49=lang==='translation'?paper49(text,box,notes47?cut47:text.length,pg):null;
  let ranges=all.flatMap((n,i)=>[...(lang==='original'?crossHere87(n).map(p=>at48(text,p,true)).filter(Boolean).map(r=>({...r,n,i})):[]),...(lang==='original'?parts59(n).filter(p=>p.page===pg&&p.lang==='translation').flatMap(p=>here87(origin87(p),text).map(r=>({...r,n,i}))):[]),...parts59(n).filter(p=>p.page===pg&&side59(p.lang)===side59(lang)).map(p=>at48(text,p,true)).filter(Boolean).map(r=>({...r,n,i})),...((n,i)=>{
   const crossT=lang==='translation'&&n.translation48?.page===pg&&n.page!==pg;
   const crossO=lang==='original'&&!n.origin?.auto87&&n.origin?.page===pg&&n.page!==pg;
   if(!crossT&&!crossO&&(n.page!==pg||!precise(n)))return [];
   if(crossO)return [at48(text,n.origin,true)].filter(Boolean).map(r=>({...r,n,i}));
   return links48(n,lang,text).map(r=>({...r,n,i}))
  })(n,i)]),stops=vals([text.length,...(layout49?.edges||[]),...(notes47?[cut47]:[]),...ranges.flatMap(x=>[x.start,x.end])]).sort((a,b)=>a-b);
  let start=0;for(let end of stops){
   let match=ranges.filter(z=>start>=z.start&&end<=z.end),s=text.slice(start,end);
   if(notes47&&start===cut47)box.append(notes47);
   (notes47&&start>=cut47?notes47:layout49?layout49.target(start):box).append(match.length?(()=>{const onKey=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.currentTarget.click()}},onClick=e=>tapAnchor87(match.map(m=>m.n),lang,e),el=h('span',{role:'button',tabindex:0,onkeydown:onKey,class:'anchor'+(isError51(match[0].n)?' err51':''),'data-note':match.map(x=>x.i).join(','),style:'--ink:'+colors[match[0].n.ink||0],onclick:onClick},s);el._click87=onClick;el._key87=onKey;return el})():marked(s,terms(r.P.get('q')||'')));start=end
  }
  const mark59=()=>{
   let s=getSelection();if(!s.rangeCount||s.isCollapsed||!box.contains(s.anchorNode)||!box.contains(s.focusNode))return null;
   let rg=s.getRangeAt(0),before=rg.cloneRange();before.selectNodeContents(box);before.setEnd(rg.startContainer,rg.startOffset);
   let at=before.toString().length,quote=rg.toString();if(!quote.trim()||text.slice(at,at+quote.length)!==quote)return null;
   let b=rg.getBoundingClientRect();return {lang,at,quote,x:b.left+b.width/2,y:b.top,bottom:b.bottom}
  };
  const grab59=touch=>{const m=mark59();if(!m)return false;const {bottom,...mk}=m;pop({...mk,...(touch?{below59:bottom}:{})});return true};
  box.sel59=grab59;box.mark59=mark59;box.classList.add('sel59');
  box.addEventListener('contextmenu',()=>{if(touch59())onSel59()});
  box.addEventListener('pointerup',e=>{if(e.pointerType==='touch')return;setTimeout(()=>grab59(false),10)});return box
 }
 // 平板/手机：长按选字后系统不会给页面 pointerup，改为监听选区变化，选区停稳后在选区下方弹出记笔记（系统的拷贝菜单在上方）。
 let selTimer59=0;
 const onSel59=()=>{
  clearTimeout(selTimer59);if(disposed||!touch59())return;
  selTimer59=setTimeout(()=>{
   if(disposed)return;const s=getSelection();
   if(!s?.rangeCount||s.isCollapsed){return}
   const host=(s.anchorNode?.nodeType===1?s.anchorNode:s.anchorNode?.parentElement)?.closest('.sel59');
   if(host?.sel59&&root.contains(host))host.sel59(true)
  },420)
 };
 const selMark59=()=>{const s=getSelection();if(!s?.rangeCount||s.isCollapsed)return null;const host=(s.anchorNode?.nodeType===1?s.anchorNode:s.anchorNode?.parentElement)?.closest('.sel59');return host?.mark59&&root.contains(host)?host.mark59():null};
 const touch59=()=>lastPointer59==='touch'||lastPointer59==='pen'||(lastPointer59===''&&matchMedia('(pointer: coarse)').matches);
 let lastPointer59='';const notePointer59=e=>{lastPointer59=e.pointerType||''};
 document.addEventListener('selectionchange',onSel59);document.addEventListener('pointerdown',notePointer59,true);
 function noteBody(n,mine){
  const t=n.body||'仅高亮';
  if(mine||n.source!=='Zotero')return rich19(t);
  return t.split(/(<b>[\s\S]*?<\/b>)/i).map((s,i)=>i%2?h('strong',{},s.slice(3,-4)):s)
 }
 let actions41,notice41,press41;
 function clear41(){clearTimeout(press41);actions41?.remove();actions41=null}
 function delete41(n){const card=[...detail.querySelectorAll('.memo')].find(x=>x._note===n);if(card?._gone)return;if(card)card._gone=true;gone141(card).then(back=>{drop41(n);if(card?.isConnected){card._gone=false;back()}})}
 function drop41(n){
  if(disposed||!all.some(x=>sameNoteRef56(x,n)))return;
  if(JSON.stringify(read(key,[]))!==JSON.stringify(own)){message('这条笔记刚有更新，请重新打开后再删除。');return}
  const start=structuredClone(own),prior=stack.forward.slice(),at=detail.scrollTop;
  const mine=own.some(v=>sameNoteRef56(v,n));
  rememberEdit();
  if(mine){
   own=own.filter(v=>!sameNoteRef56(v,n));
   if(n.from)own.push({key:newId56(),hidden:true,from:n.from,created:n.created,page:n.page})
  }else{
   const tomb=x=>({key:newId56(),from:sig19(x),hidden:true,page:x.page,created:Date.now()});
   const pair=pair19(n);
   if(pair&&!own.some(v=>sameNoteRef56(v,pair))&&(n.body||'').trim()&&fixed.filter(z=>z.page===n.page&&z.lang==='translation'&&z.source===n.source&&z.body===n.body).length===1)own.push(tomb(pair));
   own.push(tomb(n))
  }
  if(!storeNote()){own=start;all=view19();stack.back.pop();stack.forward=prior;syncUndo();message('没有保存成功，笔记已保留。');return}
  const was=spots141(detail.querySelectorAll('.memo'));
  active=null;restoreLink48();repaint();paintSide();detail.scrollTop=at;settle141(detail.querySelectorAll('.memo'),was);
  const saved=stack.back.at(-1);
  notice41?.remove();const bar=notice41=h('div',{class:'deleted41',role:'status'},'已删除笔记',btn('撤销',()=>{
   if(stack.back.at(-1)!==saved){message('有新的编辑，请依次使用撤回。');return}
   bar.remove();restoreEdit(-1)
  },{class:'undo41'}));document.body.append(bar);setTimeout(()=>bar.remove(),9000)
 }
 function menu41(n,x,y,jump){
  clear41();if(disposed||!all.includes(n))return;
  $('.inkpop')?.remove();
  const list=actions41=h('div',{class:'menu41',role:'menu','aria-label':'笔记操作'});
  const item=(name,fn,kind='')=>list.append(btn(name,e=>{e.stopPropagation();clear41();fn()},{class:kind,role:'menuitem'}));
  if(jump)item('定位原页',jump);
  item('修改笔记',()=>{showNote([n],false);setTimeout(()=>{const c=detail.querySelector('.memo.chosen');const b=[...(c?.querySelectorAll('.edit-controls button')||[])].find(b=>b.textContent==='修改');if(b)b.click();else c?.querySelector('.rich-ed,textarea')?.focus()},80)});
  item('复制笔记',()=>copyText88([...ordered30(n).map(p=>p.quote),plain19(n.body||'')].filter(Boolean).join('\n\n'),'已复制'));
  item('复制引文',()=>{
   const basePg=n.page?(n.label&&d.id!=='knyt'&&!isMs&&!isScore&&n.source==='Zotero'?'原页 '+n.label:label(n.page)):label(pg);
   const notePg=parts59(n).length?(first30(n)<n.page?label(first30(n)):basePg)+' → '+label(last59(n)):basePg;
   const noteQuote=ordered30(n).map(p=>p.quote?cleanQuote57(p.quote):'').filter(Boolean).join(' ');
   openCiteDialog88(d,{v,iv,page:n.page||pg,pageLabel:notePg,quote:noteQuote,includeQuote:!!noteQuote})
  });
  item('归入章节',()=>assignChapter(d,iv,n.page||pg,n,all.indexOf(n)+1));
  item('删除笔记',()=>delete41(n),'remove41');
  list.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();clear41()}
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();const items=[...list.children];items[(items.indexOf(document.activeElement)+(e.key==='ArrowUp'?-1:1)+items.length)%items.length].focus()}
  };
  document.body.append(list);
  const rect=list.getBoundingClientRect(),z=rect.width/list.offsetWidth||1;
  list.style.left=Math.max(6,Math.min(x,innerWidth-rect.width-8))/z+'px';
  list.style.top=Math.max(6,Math.min(y,innerHeight-rect.height-8))/z+'px';
  list.firstElementChild.focus({preventScroll:true})
 }
 function bind41(node,n,jump){
  if(!n)return;
  const open=e=>{e.preventDefault();e.stopPropagation();menu41(n,e.clientX,e.clientY,jump)};
  node.addEventListener('contextmenu',open);
  let sx41=0,sy41=0;
  node.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'||e.target.closest('button,input,textarea,[contenteditable]'))return;
   sx41=e.clientX;sy41=e.clientY;
   clearTimeout(press41);press41=setTimeout(()=>menu41(n,e.clientX,e.clientY,jump),520)
  });
  node.addEventListener('pointermove',e=>{if(press41&&Math.hypot(e.clientX-sx41,e.clientY-sy41)>10){clearTimeout(press41);press41=0}});
  for(const k of ['pointerup','pointercancel','pointerleave'])node.addEventListener(k,()=>{clearTimeout(press41);press41=0});
 }
 function outside41(e){if(!e.target.closest('.menu41'))clear41()}
 document.addEventListener('pointerdown',outside41,true);
 root.addEventListener('contextmenu',e=>{
  const el=e.target.closest('.overlay[data-note],.anchor[data-note]');if(!el)return;
  const ids=el.dataset.note.trim().split(/\D+/).filter(Boolean).map(Number);
  const ns=ids.map(i=>all[i]).filter(Boolean);if(!ns.length)return;
  e.preventDefault();if(ns.length!==1){showNote(ns,false);message('此处有多条笔记，请在右侧选择其中一条。');return}
  menu41(ns[0],e.clientX,e.clientY,()=>showNote(ns))
 });


 function noteCard(n,expanded=false){
  const p56=Number.isInteger(n.page)?(a.pages||[]).find(x=>x.page===n.page):null,zh56=p56?.zh||'',directZh56=n.lang==='translation'&&n.quote&&zh56&&!!at48(zh56,n);
  const legacyHit56=!directZh56?legacyMatch56(p56,n):null;
  let mine=own.includes(n),ok=precise(n),pending=!ok&&n.lang!=='page';
  let t=n.page?(n.label&&d.id!=='knyt'&&!isMs&&!isScore&&n.source==='Zotero'?'标注页 '+n.label+' · PDF '+n.page:label(n.page)):'页码待核';
  const jump=()=>{if(!n.page||n.page<min||n.page>max)return showNote([n],false);
   if(n.page!==pg)return go(n.page,{n:all.indexOf(n)+1,...(n.lang==='area'||n.lang==='pdf'?{mode:'scan'}:{})});
   if(ok&&n.lang==='original'&&page.text&&!(n.rectangles?.length||n.boxes?.length))setMode('text');
   if(ok&&scan&&(['area','pdf'].includes(n.lang)||n.lang==='translation'&&peerBox(n).length))setMode('scan');
   showNote([n])};
  if(parts59(n).length)t=(first30(n)<n.page?label(first30(n)):t)+' → '+label(last59(n));
  const scopeList=noteScopes55(n,mine);
  const barColors56=[];
  const pushBar56=c=>{if(c&&!barColors56.includes(c))barColors56.push(c)};
  for(const sc of scopeList)pushBar56(inkAccents55[scopeInk55(sc)]);
  if(isDoubt55(n))pushBar56(inkAccents55[doubtInk55]);
  if(isError51(n))pushBar56(inkAccents55[errorInk51]);
  if(!barColors56.length)pushBar56(inkAccents55[n.ink||0]);
  const barN56=Math.min(barColors56.length,6);
  const barEach56=barN56===1?3.5:barN56<=3?2.5:2;
  const barGap56=barN56===1?0:1;
  const barTotal56=barN56*barEach56+(barN56-1)*barGap56;
  const barBg56=barN56===1?barColors56[0]:'linear-gradient(to right,'+barColors56.slice(0,barN56).map((c,idx)=>{
   const a=idx*(barEach56+barGap56),b=a+barEach56;
   return idx<barN56-1?`${c} ${a}px,${c} ${b}px,transparent ${b}px,transparent ${b+barGap56}px`:`${c} ${a}px,${c} ${b}px`
  }).join(',')+')';
  const jumpQuote57=n.origin?.page&&n.origin.page!==n.page?()=>go(n.origin.page,{n:all.indexOf(n)+1,...(scan?{mode:'scan'}:{})}):jump;
  const box=h('article',{class:'memo'+(expanded?' chosen':''),'data-ink':String(n.ink||0),style:'--ink:'+colors[n.ink||0]+';--accent:'+barColors56[0]+';--bar-w:'+barTotal56+'px;--bar-bg:'+barBg56},
   h('button',{type:'button',class:'memo-top',onclick:jump},h('b',{},t),...scopeList.map(sc=>{const ti=scopeInk55(sc);return h('span',{class:'scope-tag55',style:'--tag-c:'+inkAccents55[ti]+';--tag-bg:'+colors[ti]},shortScopeLabel55(sc))}),isDoubt55(n)?h('span',{class:'flag51 doubt55'},'存疑'):null,isError51(n)?h('span',{class:'flag51'},'错误'):null,legacyHit56?h('span',{class:'legacy-tag56',title:'旧版译文已自动对齐到现行精校译文'},'旧译重对位'):null,h('small',{},n.source||'笔记',' · ',pending?'待核':({area:'框选',pdf:'原页',page:'页注',original:'原文',translation:'中译'}[n.lang]||'笔记'))),
   ...ordered30(n).map(p=>p===n?(n.quote?h('blockquote',{onclick:jumpQuote57},cleanQuote57(n.quote)):first30(n)<n.page?h('blockquote',{onclick:jump},label(n.page)+' · 框选'):null):h('blockquote',{class:'cont59',onclick:()=>p.page===pg?showNote([n]):go(p.page,{n:all.indexOf(n)+1,...(p.lang==='area'||p.lang==='pdf'?{mode:'scan'}:{})})},h('span',{class:'legacy-k56'},label(p.page)+' · '),p.quote?cleanQuote57(p.quote):'框选')),legacyHit56?h('blockquote',{class:'legacy-zh56',onclick:jump},h('span',{class:'legacy-k56'},'现行译文 · '),legacyHit56.quote):null,(pair19(n)?.quote||n.pairQuote)?h('blockquote',{class:'pair-zh',onclick:jump},pair19(n)?.quote||n.pairQuote):null);
  box._note=n;
  if(mine&&n.lang!=='page'&&last59(n)<max){
   const to=last59(n)+1;
   box.append(btn('接下页',e=>{e.stopPropagation();next30(n)},{class:'wb-ghost join30',title:'继续这条笔记，前往'+label(to)}))
  }
  bind41(box,n,jump);
  box.append(btn('···',e=>{const r=e.currentTarget.getBoundingClientRect();menu41(n,r.right-110,r.bottom+3,jump)},{class:'more41','aria-label':'笔记操作','aria-haspopup':'menu',title:'笔记操作'}));
  if(mine&&expanded){
   let saved=h('small',{'data-note-sync':'1'},cloudStatus()),rich=richEditor19(n.body,val=>{const target=own.find(x=>x===n||(n.key&&x.key===n.key)||(n.created&&x.created===n.created));if(!target)return;rememberEdit(target);target.body=val;saved.textContent=storeNote()?cloudStatus():'未保存'},'写下想法，或记录这段材料如何支撑论点…'),edit=rich.ed;
   editorFlushes.add({flush:rich.flush,alive:rich.alive});
   edit.onblur=()=>lastWrite=null;
   const del=btn('删除',()=>delete41(n));
   const curKeys=new Set(scopeList.map(scopeKey55));
   const removeScope=k=>{rememberEdit();syncNoteScopes55(n,scopeList.filter(sc=>scopeKey55(sc)!==k));storeNote();repaint();showNote([n],false)};
   const chipsRow=h('div',{class:'scope-chips56',role:'list','aria-label':'已选归属标记'},
    ...(scopeList.length?scopeList.map(sc=>{
     const ti=scopeInk55(sc),k=scopeKey55(sc);
     return h('span',{class:'scope-chip56',role:'listitem',style:'--tag-c:'+inkAccents55[ti]+';--tag-bg:'+colors[ti]},shortScopeLabel55(sc),h('button',{type:'button',class:'chip-x56','aria-label':'移除 '+shortScopeLabel55(sc),title:'移除该标记',onclick:()=>removeScope(k)},'×'))
    }):[h('span',{class:'scope-empty56'},'未设归属（下拉或点下方圆点可多选）')])
   );
   const optMark=k=>curKeys.has(k)?'✓ ':'';
   const scopeSelect=h('select',{'aria-label':'添加或切换章节归属',onchange:e=>{
    const v=e.target.value;e.target.value='';
    if(!v)return;
    rememberEdit();
    if(v==='__clear__'){syncNoteScopes55(n,[])}
    else{
     const sc=parseScopeKey55(v);
     if(sc){
      const k=scopeKey55(sc);
      if(curKeys.has(k))syncNoteScopes55(n,scopeList.filter(x=>scopeKey55(x)!==k));
      else syncNoteScopes55(n,[...scopeList,sc]);
     }
    }
    storeNote();repaint();showNote([n],false)
   }},
    h('option',{value:''},'＋ 添加 / 取消归属（可多选）…'),
    h('option',{value:'common'},optMark('common')+'通用'),
    h('option',{value:'paper'},optMark('paper')+'小论文'),
    ...chapterList().flatMap(ch=>[
     h('option',{value:'ch:'+ch.id+':0'},optMark('ch:'+ch.id+':0')+ch.title+(ch.sections?.length?'（全章）':'')),
     ...(ch.sections||[]).map((secTitle,si)=>h('option',{value:'ch:'+ch.id+':'+(si+1)},optMark('ch:'+ch.id+':'+(si+1))+ch.title+' · '+secTitle))
    ]),
    ...(scopeList.length?[h('option',{value:'__clear__'},'清空全部归属')]:[])
   );
   const toggleFlag=which=>{
    rememberEdit();
    if(which==='doubt'){
     const next=!isDoubt55(n);n.doubt=next;if(!next&&n.ink===doubtInk55)n.ink=0
    }else{
     const next=!isError51(n);n.error=next;if(!next&&n.ink===errorInk51)n.ink=0
    }
    syncNoteScopes55(n,scopeList);
    storeNote();repaint();showNote([n],false)
   };
   const scopeRow=h('div',{class:'scope-row55'},scopeSelect,btn('? 存疑',()=>toggleFlag('doubt'),{class:'state-btn55 doubt-btn55','aria-pressed':String(isDoubt55(n)),title:'标记或取消灰色存疑（可与错误/多章节并存）'}),btn('! 错误',()=>toggleFlag('error'),{class:'state-btn55 error-btn55','aria-pressed':String(isError51(n)),title:'标记或取消红色错误（可与存疑/多章节并存）'}));
   const activeInks=new Set(scopeList.map(scopeInk55));
   if(isDoubt55(n))activeInks.add(doubtInk55);
   if(isError51(n))activeInks.add(errorInk51);
   const onInk=i=>{
    if(i===doubtInk55)return toggleFlag('doubt');
    if(i===errorInk51)return toggleFlag('error');
    rememberEdit();
    const def=defaultScopeForInk55(i);
    if(def){
     const sameInk=scopeList.filter(sc=>scopeInk55(sc)===i);
     if(sameInk.length)syncNoteScopes55(n,scopeList.filter(sc=>scopeInk55(sc)!==i));
     else syncNoteScopes55(n,[...scopeList,def]);
    }
    storeNote();repaint();showNote([n],false)
   };
   box.append(rich.bar,edit,chipsRow,scopeRow,h('div',{class:'edit-controls'},palette(onInk,activeInks),saved,del));
   if(legacyHit56){
    box.append(btn('更新为新译摘录',()=>{
     if(!all.includes(n)||!own.includes(n)){message('这条笔记已变更，请刷新后重试。');return}
     const before=structuredClone(own),prior=stack.forward.slice();
     rememberEdit();
     if(!n.oldQuote56)n.oldQuote56=n.quote;
     n.quote=legacyHit56.quote;n.at=legacyHit56.start;n.matched=true;
     if(!storeNote()){own=before;all=view19();stack.back.pop();stack.forward=prior;syncUndo();message('校准保存失败，已保留原记录。');return}
     repaint();showNote([n],false);message('已更新为精校译文摘录')
    },{class:'wb-ghost legacy-sync56'}))
   }
  }else{box.append(h('p',{onclick:jump},noteBody(n,mine)));
   if(expanded&&!mine){
    const tomb=x=>({key:newId56(),from:sig19(x),hidden:true,page:x.page,created:Date.now()});
    const editOld=btn('修改',()=>{rememberEdit();const pr=pair19(n),c=structuredClone(n);delete c.notes;c.key=newId56();c.from=sig19(n);c.created=Date.now();c.edited=true;c.source=String(n.source||'笔记').replace(/·已改$/,'')+'·已改';if(pr){c.pairQuote=pr.quote;own.push(tomb(pr))}own.push(c);storeNote();repaint();showNote([c],false);setTimeout(()=>detail.querySelector('.memo.chosen .rich-ed')?.focus(),60)});
    const delOld=btn('删除',()=>delete41(n));
    box.append(h('div',{class:'edit-controls'},editOld,delOld))
   }
  }
  if(expanded&&(n.lang==='page'||(n.wasPage50&&n.lang!=='translation'))){
   box.append(btn(n.lang==='page'&&!n.origin?'关联原句':'重新关联原句',()=>armLink(n),{class:'wb-ghost sync48'}));
   if(n.lang==='page'&&page.zh)box.append(btn('关联中译',()=>armChinese48(n),{class:'wb-ghost sync48'}))
  }
  if(expanded&&n.lang==='translation'){
   const ref=origin87(n);
   const jumpOrigin=()=>{if(ref?.page&&ref.page!==pg)return go(ref.page,{n:all.indexOf(n)+1,...(scan?{mode:'scan'}:{})});jump()};
   if(ref?.quote){
    const pages=[...new Set(parts87(ref,n.page).map(p=>p.page))];
    const info=[ref.quality87===1?'自动对照 · 待核':ref.quality87===2?'自动对照':'',ref.partial87?'部分匹配':'',pages.some(x=>x!==n.page)?'原文第 '+pages.join('、')+' 页':''].filter(Boolean);
    if(info.length)box.append(h('div',{class:'side-caption'+(ref.quality87===1?' warn87':'')},info.join(' · ')));
    box.append(h('blockquote',{class:'original-quote',onclick:jumpOrigin},cleanQuote57(ref.quote)))
   }
   if(ok||n.page!==pg)box.append(btn(ref?'重新关联原句':'关联原句',()=>armLink(n),{class:'wb-ghost sync48'}))
  }
  if(expanded&&ok&&n.page===pg&&page.zh&&['original','pdf','area','translation'].includes(n.lang)){
   const bound=other48(n);
   if(n.lang!=='translation'||n.origin?.manual||n.wasPage50){
    if(n.lang!=='translation'&&bound?.quote&&!n.pairQuote&&!pair19(n))box.append(h('blockquote',{class:'pair-zh',onclick:jump},bound.quote));
    box.append(btn(bound?'重新关联中译':'关联中译',()=>armChinese48(n),{class:'wb-ghost sync48'}))
   }
  }
  if(expanded&&n.translation48?.page&&n.translation48.page!==pg){
   box.append(btn('定位第 '+n.translation48.page+' 页中译',()=>go(n.translation48.page,{...(n.created?{created:n.created}:{n:all.indexOf(n)+1})}),{class:'wb-ghost sync48'}))
  }
  if(expanded)box.append(btn('归入章节',()=>assignChapter(d,iv,n.page||pg,n,all.indexOf(n)+1)));
  return box
 }
 function isCard19(n){return String(n.source||'').startsWith('Drive 阅读卡')}
 function dupe19(n){return n.lang==='translation'&&!own.includes(n)&&(pairIdx19.get(idxKey19('original',n))||[]).some(o=>o!==n)}
 function pair19(n){return n.lang==='original'?(pairIdx19.get(idxKey19('translation',n))||[]).find(o=>o!==n)||null:null}
 const notePos55=n=>{
  if(Number.isInteger(n.at)){
   const p=Number.isInteger(n.page)?pageMap57.get(n.page):null;
   const txt=p?.[n.lang==='translation'?'zh':'text']||'';
   return txt.length?Math.min(1,Math.max(0,n.at/txt.length)):Math.min(.99,Math.max(0,n.at/3000))
  }
  if(n.boxes?.[0])return Math.min(1,Math.max(0,n.boxes[0][1]/100));
  if(n.rectangles?.[0]){
   const rr=n.rectangles[0],maxY=Math.max(rr[1],rr[3]??rr[1]),h=viewport?viewport.viewBox?.[3]||viewport.height/(viewport.scale||1):842;
   return Math.min(1,Math.max(0,(h-maxY)/Math.max(1,h)))
  }
  return 2
 };
 const cmpNotePage55=(a,b)=>{
  const pa=+a.page||1e9,pb=+b.page||1e9;
  if(pa!==pb)return pa-pb;
  const qa=notePos55(a),qb=notePos55(b);
  if(qa!==qb)return qa-qb;
  return (+a.created||0)-(+b.created||0)
 };
 const matchNoteQuery56=(n,q)=>matchTokens56(norm(noteSearchText56(n,[n.source,n.label,n.page?label(n.page):''].filter(Boolean).join(' '),own.some(x=>sameNoteRef56(x,n)))),q);
 function getNavNotes56(){
  const f=filter||(query.trim()?'全部':'本页');
  return all.filter(n=>!dupe19(n)&&(!n.page||(n.page>=min&&n.page<=max))&&(f==='错误'||f==='存疑'||(f==='阅读卡'?isCard19(n):!isCard19(n)))&&(!query||matchNoteQuery56(n,query))&&(f!=='本页'?matchFilter55(n,f):true)).sort(cmpNotePage55)
 }
 function stepNote56(dir){
  flushEditors56();pruneBlankPageNote();
  const list=getNavNotes56();
  if(!list.length)return;
  const curIdx=active?list.indexOf(active):-1;
  const nextIdx=curIdx<0?(dir>0?0:list.length-1):curIdx+dir;
  if(nextIdx<0||nextIdx>=list.length){message(dir<0?'已经是第一条笔记了':'已经是最后一条笔记了');return}
  const target=list[nextIdx];
  if(target.page&&target.page!==pg&&target.page>=min&&target.page<=max){
   go(target.page,{...(target.created?{created:target.created}:{n:all.indexOf(target)+1}),...(filter&&filter!=='本页'?{filter}:{}),...(query?{nq:query}:{}),...(target.lang==='area'||target.lang==='pdf'?{mode:'scan'}:{})});
   return
  }
  if(scan&&['area','pdf'].includes(target.lang)&&mode!=='scan')setMode('scan');
  else if(target.lang==='original'&&page.text&&!(target.boxes?.length||target.rectangles?.length)&&mode!=='text')setMode('text');
  showNote([target],mode==='text')
 }
 if(carryZh&&(carryZh.key!==key||carryZh.to!==pg))carryZh=null;
 if(carryZh)tab='中译';
 const continuing30=target30();
 if(continuing30&&page.zh){
  tab='中译';
  if(scorePage&&continuing30.lang==='translation')sessionStorage.setItem('wb:1918:translation','text');
  if(scorePage&&continuing30.lang==='area')sessionStorage.removeItem('wb:1918:translation')
 }
 if(!document.getElementById('joinStyle30'))document.head.append(h('style',{id:'joinStyle30'},`
 .choose30{width:min(440px,92vw);box-sizing:border-box;max-height:80dvh;overflow:auto;background:var(--db-bg);color:var(--db-ink);border:1px solid var(--db-line-2);border-radius:10px;padding:18px}
 .choose30::backdrop{background:#22191055}
 .choose30 h3,.choose30 p{margin:6px 0 12px}
 .choose30 button{width:100%;padding:9px 10px;text-align:left;display:block;color:inherit;font:15px/1.55 system-ui;white-space:normal;overflow-wrap:anywhere;margin:6px 0;cursor:pointer;background:transparent;border:1px solid var(--db-line-2);border-radius:5px}
 .choose30 button:hover,.choose30 button:first-of-type{background:var(--db-clay-soft);color:var(--db-clay-ink)}
 .next30{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;font-size:13px;background:var(--db-clay-soft);color:var(--db-clay-ink);padding:5px 12px}
 .next30 button,.memo button.join30{font:inherit;font-size:13px;padding:3px 8px;border:1px solid var(--db-line-2);border-radius:5px;cursor:pointer;background:transparent;color:var(--db-clay-ink)}
 .memo button.join30{align-self:flex-start;margin:4px 0}
 body.wb .inkpop:has(.join59){box-sizing:border-box;max-width:calc(100vw - 16px);flex-wrap:wrap;justify-content:center;gap:5px}
 body.wb .inkpop .join59{white-space:nowrap;color:var(--db-clay-ink);font-weight:600}
 body.wb .inkpop:has(.join59) .palette{max-width:100%;flex-wrap:wrap}
 `));
 function pagingZh(){
  const wrap=h('div',{class:'zh-turn',style:'display:flex;align-items:center;gap:6px;flex-wrap:wrap;position:sticky;top:0;z-index:6;padding:5px 0;background:inherit;font-size:13px'});
  const action=(name,fn,disabled=false)=>btn(name,fn,{disabled,onpointerdown:e=>e.preventDefault(),onmousedown:e=>e.preventDefault(),style:'font-size:13px;padding:4px 7px;white-space:nowrap'});
  // 底色照着外层现取，切换明暗时再取一次，免得留着上一种底色
  const tint=()=>{
   if(!wrap.isConnected)return;
   for(let el=detail;el;el=el.parentElement){
    const c=getComputedStyle(el).backgroundColor;
    // 和纸色一样就写变量，明暗一换立刻跟着变
    if(c.startsWith('rgb(')){wrap.style.backgroundColor='var(--db-bg)';if(getComputedStyle(wrap).backgroundColor!==c)wrap.style.backgroundColor=c;break}
   }
   if(!wrap.style.backgroundColor||wrap.style.backgroundColor==='inherit')wrap.style.backgroundColor='Canvas'
  };
  window._zhTint=tint;requestAnimationFrame(tint);
  const next=pageMap57.get(pg+1);
  wrap.append(action('‹ 上页',()=>{carryZh=null;go(pg-1)},pg===min),h('strong',{},String(pg)),action('下页 ›',()=>{carryZh=null;go(pg+1)},pg===max));
  if(carryZh){
   wrap.append(h('span',{},'接第 '+carryZh.part.page+' 页 · 选至末字后点颜色'),action('取消',()=>{carryZh=null;stopEcho();paintSide()}))
  }else if(next?.zh&&!linking){
   wrap.append(action('跨页标亮',()=>{
    const m=selMark59();
    if(!m||m.lang!=='translation'){message('先划选本页起点，再点跨页标亮，下一页选到末字后点颜色。');return}
    carryZh={key,to:pg+1,part:{lang:'translation',page:pg,label:label(pg),quote:page.zh.slice(m.at),at:m.at}};
    go(pg+1)
   }))
  }
  const open=action('查看笔记',()=>{if(chosenMarks87.length)showNote(chosenMarks87,true)});
  open.classList.add('open87');open.hidden=true;wrap.append(open);
  wrap.append(h('span',{class:'state87',role:'status','aria-live':'polite',hidden:true}));
  return wrap
 }
 function keepZh(note){
  const top=detail.scrollTop;
  active=note;tab='中译';repaint();paintSide();detail.scrollTop=top;
  focusPair48(note,false);savedPreview87(note);noteButton87([note]);
  requestAnimationFrame(()=>{
   if(disposed||active!==note)return;
   const hit=source.querySelector('.hit[data-note]');
   if(!hit)return;
   const r=hit.getBoundingClientRect(),f=source.getBoundingClientRect();
   if(r.top<f.top||r.bottom>f.bottom)source.scrollTop+=(r.top-f.top-f.height*.25)/(f.width/source.offsetWidth||1)
  })
 }

 // Coordinates in the 1918 scan only. All text comes from the currently opened edition.
 const parts1918={"9":[[7,196,506]],"10":[],"11":[],"12":[],"13":[[1,154,302],[2,142,386],[3,154,470],[4,150,624],[7,146,1056],[8,156,1188],[9,160,1314],[10,164,1592],[10,162,1682],[12,166,1772],[13,162,1866],[14,172,1962]],"14":[],"15":[[2,154,176],[4,160,348],[5,158,462],[10,162,672],[12,164,740],[13,160,806],[2,156,1074],[3,168,1142],[4,166,1254],[5,164,1390],[6,142,1478],[7,156,1552],[10,174,1780],[12,176,1860],[13,172,1938]],"16":[[0,124,214],[2,108,416],[3,122,508],[4,118,660],[5,116,848],[6,116,1040],[7,114,1176],[9,132,1466],[10,132,1592],[10,130,1682],[12,130,1786],[13,126,1880],[14,140,1984]],"17":[[0,142,234],[2,126,418],[3,142,510],[4,136,656],[5,140,876],[7,140,1208],[8,156,1346],[9,152,1482],[10,158,1624],[10,158,1724],[12,164,1824],[13,160,1916],[14,174,2010]],"18":[[0,118,188],[1,112,286],[2,102,374],[3,114,464],[4,110,594],[5,108,774],[6,106,956],[7,104,1086],[8,124,1232],[9,120,1368],[10,124,1622],[10,120,1708],[12,124,1800],[13,120,1890],[14,134,1978]],"19":[[2,130,204],[5,126,368],[14,152,856],[2,136,1074],[3,152,1162],[4,150,1236],[5,150,1324],[9,158,1480],[14,174,2024]],"20":[[2,106,190],[13,114,766],[14,128,832],[1,122,990],[2,112,1098],[4,122,1238],[9,124,1522],[13,122,1950],[14,134,2016]],"21":[[2,136,368],[4,146,506],[5,144,574],[10,152,844],[13,150,1052],[4,160,1394],[5,160,1470],[10,172,1826],[13,172,1968]],"22":[[1,96,256],[2,84,320],[4,96,450],[5,96,514],[2,96,1272],[3,110,1336],[4,104,1410],[5,104,1474],[10,108,1744],[10,108,1812],[12,110,1886],[13,106,1962]],"23":[[2,178,424],[4,190,638],[6,192,896],[7,186,1026]],"24":[[0,152,210],[1,148,302],[2,136,390],[3,148,472],[4,142,600],[5,144,740],[6,144,866],[7,138,994],[9,150,1244],[10,152,1688],[14,164,1986]],"25":[[2,176,380],[4,188,600],[5,188,738],[7,184,1004],[9,202,1272],[14,216,1996]],"26":[[7,106,268],[3,124,1240],[4,116,1308]],"27":[[4,186,284],[5,186,368],[2,194,1168],[5,204,1428],[9,212,1578]],"28":[[1,114,268],[3,120,496],[4,116,632],[7,108,1106],[9,126,1386]],"29":[[1,188,352],[2,184,452],[3,198,558],[4,196,706],[5,196,854],[6,180,984],[7,194,1140],[10,216,1738]],"30":[[2,88,384],[3,100,472],[7,86,1060],[9,100,1316],[13,94,1922]],"31":[[2,170,442],[4,180,662],[6,172,944]],"32":[[2,104,386],[3,114,468],[4,110,588],[5,110,726],[6,96,858],[7,104,988],[9,118,1230],[10,120,1654],[10,118,1744],[13,112,1910],[14,126,1986]],"33":[[2,154,410],[3,166,490],[4,164,642],[6,148,902]],"34":[[4,104,342],[5,102,442],[7,94,514],[9,110,686],[14,120,1208],[1,106,1330],[4,106,1416],[5,92,1496],[9,108,1564],[10,108,1802]],"35":[[4,172,350]],"36":[[1,104,200],[4,100,272],[5,100,358],[12,106,778],[14,116,1684]],"37":[[2,160,490],[4,172,684],[6,158,948],[7,172,1062],[9,186,1302],[13,188,1924],[14,206,2014]],"38":[[5,80,752]],"39":[[2,208,426],[5,218,780]],"40":[[6,84,920],[7,84,1050]],"41":[[2,176,434],[3,190,532],[4,184,684],[6,182,968],[7,180,1126]],"42":[[2,96,374],[5,98,746],[6,94,914],[7,90,1048]],"43":[[4,176,416],[9,192,656],[2,200,1280],[4,208,1404],[5,214,1516],[6,198,1574]],"44":[[2,114,280],[4,120,450],[5,114,536],[12,126,1072],[14,138,1154],[1,126,1270],[4,122,1350],[5,112,1438],[7,114,1598],[12,126,1968]],"45":[[2,160,430],[5,176,834],[7,172,1140]],"46":[[4,78,608]],"47":[[2,164,402],[4,172,612],[5,176,774],[6,172,940],[7,174,1064],[9,194,1322]],"48":[[2,90,368],[4,98,582],[5,98,762],[7,90,1046],[9,104,1308],[10,106,1634]],"49":[[4,164,302],[3,194,1216],[4,186,1298],[9,198,1510],[13,204,2012]],"50":[],"51":[[5,186,490],[6,176,578],[2,200,1340],[4,206,1408],[5,202,1482]],"52":[[4,120,206],[5,116,302],[7,108,402],[9,120,486],[14,140,1072],[4,124,1208],[7,112,1324],[10,126,1770],[12,126,1932],[14,140,2016]],"53":[[2,176,1030],[4,180,1110],[5,180,1216]],"54":[[4,88,208],[5,86,296],[9,92,482],[13,82,1030],[4,80,1212]],"55":[[2,144,384],[4,154,600],[7,152,986],[9,174,1244]],"56":[[5,82,654],[12,94,1824],[13,86,1914]],"57":[[2,202,424],[6,200,950],[7,200,1096],[13,210,1912]],"58":[[2,92,320],[4,98,518],[6,92,800],[7,90,924],[9,106,1150],[12,102,1808],[13,96,1896]],"59":[[2,164,412],[4,174,664],[6,168,950],[7,168,1100]],"60":[[1,102,282],[2,94,356],[6,94,842]],"61":[[2,158,392],[3,172,472],[4,170,618],[5,168,758]],"62":[[2,86,412],[4,96,626],[7,90,1008],[9,106,1248],[13,104,1926],[14,116,2018]],"63":[[0,138,228],[3,140,510],[4,138,640],[7,136,1064],[9,156,1316],[10,162,1698],[14,180,2000]],"64":[],"65":[[2,138,310],[4,148,432],[5,146,512],[10,156,870],[2,148,1312],[4,158,1376]],"66":[[1,154,156],[2,144,216],[4,152,278],[5,150,364],[9,154,574],[10,152,942],[12,152,1096],[14,158,1170],[4,144,1340],[10,140,1864],[12,146,1928]],"67":[[4,166,232],[5,168,334],[4,174,1094],[7,168,1386],[13,184,1970]],"68":[],"69":[[2,148,412],[3,160,480],[4,156,622],[7,152,994],[13,182,1904]],"70":[],"71":[[2,154,196],[4,162,330],[5,162,398],[4,174,1208]],"72":[],"73":[[0,194,190],[1,186,290],[2,176,372],[4,188,442],[5,186,536],[2,186,1188],[4,196,1266],[5,196,1374],[7,184,1472],[9,204,1558],[10,202,1712]],"74":[],"75":[[10,162,638],[13,162,870],[4,170,1262],[5,168,1350],[13,176,1934]],"76":[[5,112,378],[12,114,824],[14,126,902],[1,114,1062],[2,104,1124],[4,116,1260],[5,112,1350],[7,104,1490],[12,112,1918],[13,108,1980]],"77":[[2,116,188],[3,130,256],[4,126,338],[4,142,1250],[5,142,1348],[7,132,1498],[14,162,2038]],"78":[[2,104,426],[2,98,520],[4,114,650],[5,112,742],[6,106,884],[7,100,1008],[10,112,1444],[12,112,1620]],"79":[[14,158,988],[4,150,1146],[5,150,1324],[6,134,1486],[9,162,1654],[12,168,1992]],"80":[[4,96,242],[5,98,414],[6,78,564],[8,110,660],[9,104,724],[14,114,1236]],"81":[],"82":[[2,84,216],[4,90,358],[13,96,944],[14,118,1014],[2,88,1176],[3,106,1248],[4,96,1316],[12,106,1888]],"83":[[2,100,396],[4,112,622],[6,112,906],[7,108,1056],[9,136,1298],[12,154,1848]],"84":[],"85":[[2,132,280],[5,132,480],[12,150,952],[2,142,1220],[4,148,1402],[5,150,1482]],"86":[[2,92,248],[5,94,460],[13,94,1068],[2,86,1320],[4,92,1452],[5,92,1524],[7,84,1670]],"87":[[2,156,276],[3,170,344],[4,160,420],[5,162,496],[7,154,568],[10,172,754],[12,172,896],[2,162,1144],[4,168,1290],[5,168,1362],[6,164,1486],[7,168,1616],[12,186,1974]],"88":[[4,94,570],[5,92,696],[6,90,836],[7,88,972],[9,108,1222],[13,106,1804]],"89":[[2,164,1246]],"90":[[13,84,920],[5,80,1368],[13,80,1952]],"91":[[5,120,384],[6,118,498],[12,146,894],[2,142,1238],[5,154,1404]],"92":[[5,96,408],[6,92,524],[4,96,1288],[5,98,1372],[6,92,1466]],"93":[[4,152,194],[5,150,276],[4,150,1122],[5,150,1206],[9,162,1356],[13,156,1808]],"94":[[2,88,338],[5,92,530],[2,84,1270]],"95":[[2,134,308],[12,144,892],[2,136,1288],[5,142,1458],[12,150,1862]],"96":[[2,82,282],[5,88,438],[2,80,1180],[9,88,1496]],"97":[[2,158,372],[3,170,450],[5,164,778],[7,158,1062],[9,176,1344],[13,176,1924]],"98":[[4,90,562],[5,88,728],[7,78,1052],[9,92,1350]],"99":[[2,144,364],[4,148,596],[5,148,786],[7,140,1070],[9,158,1340],[12,162,1860],[13,158,1950]],"100":[[2,106,346],[4,110,558],[6,108,880],[7,104,1024],[9,122,1274],[12,124,1818]],"101":[[1,144,234],[2,134,342],[4,144,568],[5,144,714],[6,136,850],[7,142,1002],[14,186,2010]],"102":[[1,112,224],[2,98,310],[4,104,540],[6,88,838],[7,94,970],[8,102,1114],[9,108,1244],[10,102,1600],[13,96,1890]],"103":[[1,182,268],[2,170,370],[4,184,628],[7,180,1042],[9,202,1296]],"104":[[1,118,212],[2,102,300],[4,108,526],[5,104,664],[6,92,818],[7,94,958],[9,108,1226],[13,96,1888]],"105":[[2,142,268],[4,146,332],[7,142,534],[9,160,708],[10,164,982],[13,162,1202],[1,174,1384],[2,164,1458],[5,172,1592],[10,184,1874],[11,190,1938]],"106":[[2,122,316],[4,130,534],[6,112,822],[7,120,958],[9,134,1222],[14,138,2000]],"107":[[1,164,244],[2,154,348],[4,162,592],[5,164,728],[6,154,856],[7,162,992],[8,172,1140],[9,180,1272],[10,186,1728],[14,202,2030]],"108":[[1,120,208],[4,110,536],[5,110,662],[6,96,812],[7,102,954],[8,108,1082],[13,104,1888],[14,116,1982]],"109":[[2,162,310],[4,172,520],[5,174,662],[6,158,810],[7,170,948],[8,178,1094],[9,186,1226]],"110":[[1,114,214],[2,98,302],[4,102,532],[5,100,686],[6,82,850],[7,88,1000],[9,98,1268]],"111":[[1,178,234],[2,164,334],[3,178,418],[4,176,558],[5,180,696],[6,166,844],[7,176,978],[9,198,1244],[14,220,2012]],"112":[[2,98,184],[4,104,320],[5,100,406],[11,108,758],[1,106,1136],[2,92,1206],[3,106,1280],[4,100,1346],[7,90,1456],[11,106,1736],[11,104,1794],[12,100,1878],[14,108,2014]],"113":[[2,144,278],[4,152,394],[7,144,540],[11,168,870],[14,176,1032],[1,168,1140],[2,158,1202],[4,166,1336],[5,168,1414],[11,186,1850]],"114":[[1,116,196],[2,100,276],[4,106,478],[7,94,916],[8,102,1046],[13,88,1890],[14,102,1990]],"115":[[2,168,372],[4,178,590],[5,182,754],[6,174,890],[7,180,1032],[9,206,1278],[11,222,1782],[13,214,1952]],"116":[[2,78,308],[3,90,404],[4,84,542],[5,82,678],[8,90,1112],[9,84,1248]],"117":[[1,138,266],[2,126,358],[3,144,454],[4,142,598],[5,148,740],[6,148,888],[7,148,1036],[9,172,1342],[10,180,1616],[10,184,1732],[13,188,1936]],"118":[[1,90,980],[2,78,1050],[3,94,1132],[4,88,1202],[10,92,1688],[13,82,1940],[14,106,2012]],"119":[[10,184,814],[10,182,896],[12,184,980],[13,178,1052],[2,174,1254]],"120":[[4,80,272],[5,88,348],[10,94,676],[13,92,914],[1,96,1038],[5,82,1200],[7,82,1424],[10,94,1804]],"121":[[1,126,212],[2,116,308],[4,126,544],[5,126,686],[7,122,974],[8,140,1112],[10,140,1524],[11,148,1630],[12,146,1744],[13,142,1848],[14,160,1952]],"122":[[1,172,234],[2,158,334],[4,164,586],[6,154,886],[7,148,1026],[8,162,1174],[9,154,1318],[10,152,1584],[11,154,1682],[12,144,1800],[13,138,1898],[14,154,2000]],"123":[[1,162,190],[2,156,256],[4,164,382],[5,164,456],[6,144,522],[7,158,594],[9,170,650],[10,176,900],[14,192,1108],[1,186,1200],[3,188,1336],[4,186,1402],[5,186,1478],[7,180,1620]],"124":[[1,154,200],[2,142,264],[4,152,388],[5,148,460],[6,130,520],[7,142,588],[10,156,888],[10,156,968],[12,156,1046],[1,158,1214],[2,144,1276],[3,160,1334],[4,154,1406],[5,152,1488],[6,132,1556],[7,144,1628],[10,162,1888],[11,164,1956],[12,156,2024]],"125":[[1,176,134],[2,164,194],[3,176,256],[4,170,322],[5,168,394],[7,154,584],[1,166,1070],[2,152,1134],[3,166,1198],[4,160,1268],[5,158,1332],[10,162,1822],[10,158,1890],[12,158,1952]],"126":[[1,152,230],[2,142,304],[3,158,386],[4,150,468],[5,150,562],[7,138,816],[9,148,1064],[10,144,1580],[12,144,1740],[14,154,1896]],"127":[[1,172,172],[2,160,244],[3,176,322],[4,170,408],[5,168,500],[7,160,666],[10,176,882],[13,172,1130],[1,184,1450],[13,182,1892],[14,200,1970]],"128":[[1,142,266],[2,132,338],[4,138,408],[7,128,698],[9,140,906],[10,140,1062],[13,136,1204]],"129":[],"130":[[2,158,320],[3,170,380],[4,166,440],[5,162,518],[10,162,882],[12,172,944],[14,178,1018],[2,156,1270],[3,168,1330],[4,164,1396],[10,158,1830],[13,160,1958]],"131":[[2,134,414],[4,146,566],[5,146,666],[12,156,1014],[13,150,1084],[5,146,1408],[10,166,1724],[10,166,1802],[13,166,1992]],"132":[[4,194,328],[10,186,756],[10,196,826],[2,176,1096],[4,186,1260],[12,182,1876],[13,174,1948]],"133":[[2,138,336],[3,154,396],[4,150,458],[5,146,542],[13,146,986],[14,160,1048],[2,140,1228],[6,122,1482],[7,140,1560],[13,150,2018]],"134":[[2,124,368],[4,134,598],[6,126,882]],"135":[[2,142,340],[3,156,406],[9,162,674],[2,162,1230],[5,176,1434],[9,186,1570],[12,196,1974]],"136":[[9,164,504],[12,164,822],[13,156,894],[2,150,1162],[4,162,1294]],"137":[[2,112,292],[4,126,422],[5,124,536],[14,146,1238],[2,130,1414],[3,146,1478],[4,144,1534]],"138":[[2,158,250],[4,168,388],[13,166,964],[2,160,1236],[4,166,1386],[5,164,1472]],"139":[[2,158,324],[3,174,424],[4,172,572],[5,176,718],[7,172,976],[9,194,1244]],"140":[[2,190,290],[4,202,512],[6,194,796],[9,204,1192]],"141":[[2,148,278],[3,160,342],[4,156,412],[5,156,506],[10,160,838],[12,166,958],[2,156,1230],[4,168,1372],[5,164,1468],[6,138,1536],[10,174,1820]],"142":[[2,164,272],[3,182,334],[4,178,408],[5,172,466],[2,166,1208],[4,178,1340],[5,174,1398]],"143":[[2,102,294],[4,116,428],[14,134,1122],[7,124,1574],[10,140,1910],[14,152,2038]],"144":[[4,174,384],[2,178,1136],[3,188,1198]],"145":[[4,154,230],[5,154,336],[10,164,938],[13,164,1076],[4,172,1340],[5,168,1406]],"146":[[2,186,298],[5,192,648],[6,184,790],[7,180,932]],"147":[[4,126,536],[7,124,966],[10,142,1542],[13,144,1868],[14,164,1984]],"148":[[2,188,252],[13,194,1046],[2,188,1300],[4,196,1424],[5,194,1510],[13,190,1930]],"149":[[2,130,376],[3,144,474],[7,136,1016],[9,152,1268]],"150":[[2,164,336],[4,170,574],[5,172,752],[7,162,1020],[9,174,1286],[10,170,1672],[12,174,1776],[13,166,1870]],"151":[[3,124,418],[5,126,698],[7,122,992],[10,150,1726],[12,156,1824],[13,148,1914]],"152":[[2,174,312],[3,186,390],[4,178,526],[7,176,1012],[9,190,1226],[12,192,1826],[13,186,1916]],"153":[[2,142,282],[3,154,360],[4,152,480],[7,150,940],[9,164,1166]],"154":[[2,158,312],[3,170,398],[5,168,646],[7,160,940],[9,172,1146],[13,162,1922]],"155":[[2,94,264],[4,102,486],[5,104,614],[7,98,850],[12,122,1780],[13,112,1866]],"156":[[2,174,312],[7,176,900]],"157":[[2,94,302],[4,102,508],[7,100,908],[9,116,1130],[10,122,1720],[12,128,1812],[13,118,1910]],"158":[[2,192,274],[5,196,572],[7,186,804]],"159":[[2,152,262],[4,162,438],[5,164,552],[7,158,792]],"160":[[2,178,266],[4,188,446],[7,182,834],[9,200,1048]],"161":[[2,160,256],[4,168,432],[7,160,798],[9,172,1006],[13,164,1886]],"162":[[2,156,298],[4,166,470],[5,164,586],[7,156,806],[9,170,1000],[14,178,1992]],"163":[[2,126,288],[4,136,458],[7,130,830],[9,148,1022],[10,154,1752],[12,158,1834],[13,150,1930],[14,164,1996]],"164":[[2,160,260],[4,170,438],[7,160,784],[9,176,1000],[12,176,1810],[13,170,1912],[14,184,1982]],"165":[[3,162,322],[4,158,440],[5,158,548],[7,148,786],[9,164,1024]],"166":[[2,174,260],[3,186,334],[4,180,460],[5,176,586],[7,168,814],[13,166,1914],[14,180,1994]],"167":[[2,178,262],[4,184,450],[5,186,582],[6,182,744],[7,178,894],[9,196,1108],[13,196,1932]],"168":[[2,174,252],[3,188,328],[4,184,452],[7,176,862],[9,190,1082],[10,194,1618],[12,194,1794],[14,200,1986]],"169":[[2,142,308],[3,160,406],[4,156,562],[5,158,732],[7,150,1054],[8,170,1198],[9,174,1348],[13,174,1848],[14,184,1948]],"170":[[2,186,298],[4,192,514],[7,186,1048],[8,198,1180],[9,196,1312],[13,190,1908]],"171":[[4,152,390],[5,152,450],[7,148,672],[3,180,1328],[10,188,1822]],"172":[[2,168,314],[3,184,416],[6,172,846],[7,166,1000],[8,178,1146],[10,178,1556],[12,176,1760],[13,172,1868]],"173":[[2,144,314],[5,152,754],[6,152,914],[7,146,1076],[8,166,1230],[9,166,1376],[12,170,1802],[13,162,1888]],"174":[[13,178,462],[14,192,538],[12,184,880],[14,192,1060],[9,184,1498]],"175":[[1,164,334],[2,158,422],[4,170,660],[5,170,794],[6,166,958],[7,166,1118],[9,184,1374],[13,184,1864]],"176":[[0,200,174],[2,184,316],[4,194,444],[6,170,612],[9,196,694],[10,194,760],[10,192,842],[13,192,1008],[0,200,1184],[1,192,1280],[2,186,1354],[4,196,1506],[7,186,1580],[9,198,1648],[10,194,1748]],"177":[[2,128,330],[7,128,410],[13,138,954],[2,132,1096],[4,144,1176],[6,118,1280],[7,138,1354]],"178":[[4,188,222],[5,186,338],[9,192,568],[4,188,1144],[6,160,1322],[7,176,1396],[9,190,1624],[13,184,2034]],"179":[[4,136,140],[5,136,226],[7,126,426],[9,142,612],[10,136,964],[14,148,1158],[4,138,1268],[7,132,1412],[10,140,1874],[12,144,1936]],"180":[[9,176,168],[10,168,610],[14,182,760],[2,162,994],[3,172,1068],[4,170,1164],[10,172,1642],[13,170,1928]],"181":[[2,136,200],[5,148,434],[6,144,510],[2,154,1276],[3,168,1352],[4,168,1438],[5,166,1548]],"182":[[2,170,196],[4,178,320],[5,172,410],[2,164,1134],[4,170,1198],[12,170,1888]],"183":[[2,198,246],[4,218,1248],[5,216,1332],[13,222,1966]],"184":[[4,164,218],[5,160,312],[9,168,410],[12,172,816],[4,170,1188],[9,176,1398]],"185":[[0,122,954],[3,126,1168],[5,120,1336],[6,108,1416],[12,142,1934],[13,138,1996]],"186":[[5,178,268],[13,178,724],[5,178,1022],[7,170,1110],[7,170,1616],[13,180,1930]],"187":[[2,98,384],[4,108,596],[5,106,724],[6,102,882],[7,102,1034],[9,120,1292]],"188":[[2,224,262],[4,230,474],[5,230,618],[6,224,770],[9,234,1172],[13,230,1906]],"189":[[2,92,334],[4,100,550],[5,106,704],[6,102,848],[7,100,978],[9,120,1242],[12,134,1798],[13,128,1908]],"190":[[2,246,374],[5,250,816],[6,246,982],[7,242,1154],[9,256,1454],[13,252,1890]],"191":[[2,92,344],[3,106,436],[4,102,586],[5,104,726],[6,94,874],[7,102,1010]],"192":[[6,252,832]],"193":[[2,114,342],[3,122,438],[4,122,590],[5,122,768],[7,120,1060],[9,138,1360],[10,144,1702],[13,140,1908]],"194":[[2,208,320],[4,216,564],[9,228,1318]],"195":[[2,102,280],[2,100,354],[4,122,490],[5,122,610],[6,110,726],[7,118,852]],"196":[],"197":[[2,102,352],[2,102,454],[4,120,622],[6,110,910],[7,122,1064],[10,140,1600],[13,148,1888],[14,162,1980]],"198":[],"199":[[2,142,250],[6,146,356],[13,148,946],[2,146,1210],[6,150,1314],[13,152,1870]],"200":[[2,180,194],[6,184,296],[13,192,890],[2,190,1152]]};
 const cuts1918={"18":[1528],"19":[513,1623,1623],"20":[492,1666],"21":[772,1673,1673],"22":[752,2100],"23":[1434,1538],"24":[1402,1515],"25":[1428,1545,1545],"26":[584,685,685,1579,1676,1676],"27":[568,568,568,1714,1714],"28":[1557],"29":[1556],"30":[1578],"31":[1587],"32":[1587,1488],"33":[1578],"34":[893,1757],"35":[613,1576],"36":[568,1307,1951],"37":[1452,1549],"38":[1466,1573],"39":[1500,1595],"40":[1457,1559],"41":[1561],"42":[1469,1573],"43":[767,848,2100,2100],"44":[836,836,1772,1772],"45":[1560],"46":[1542],"47":[1554,1554],"48":[1467,1575],"49":[683,757,1624,1750],"50":[593,688,1605,1705],"51":[714,1746,1746],"52":[636,741,741,1573,1674],"53":[365,487,1515,1515,1515,2100,2100,2100,2016],"54":[698,698,698,1497,1568,1735],"55":[1413,1516,1608],"56":[1322,1435,1546],"57":[1562],"58":[1330,1432,1549],"59":[1551],"60":[1364,1465,1585],"61":[1542],"62":[1432,1538],"63":[1503],"64":[437,437,1592,1592,1592],"65":[824,1783],"66":[709,902,902,1574,1669,1772],"67":[479,582,675,1509,1601,1698],"68":[1341,1537,1537],"69":[1577,1477,1577],"70":[665,783,1569,1656],"71":[680,1594],"74":[2061],"75":[572,1634],"76":[643,1693],"77":[644,1726],"78":[1993],"79":[613,739,1828],"80":[888,1002,1820,1871],"81":[246,1497,1578,1611],"82":[573,665,1597,1698],"83":[1438,1583],"84":[830,1006],"85":[640,732,1688,1780],"86":[786,1811],"87":[694,1755],"88":[1379,2061],"89":[601,2100,1618,1723],"90":[647,1668],"91":[2100],"92":[728,836,1640,1736],"93":[523,2100],"94":[1622],"95":[1613],"96":[1652],"97":[1505],"98":[1522],"99":[1617,1501],"100":[1429,1542],"101":[1518],"102":[1399,1538,1538],"103":[1540],"104":[1492],"105":[828,922,1712,1815],"106":[1374,1512],"107":[1429,1543],"108":[1391,1499],"109":[1387,1519],"110":[1551],"111":[1522,1522],"112":[547,657,1593,1690],"113":[2100,2100,1620,1721],"114":[1450,1581],"115":[1498,1612],"116":[1526,1658],"117":[1509],"118":[464,1614,1618],"119":[744,744,1632,1720],"120":[615,1651,1747],"121":[1420],"122":[1510],"123":[836,836,1804,1804],"124":[748,832,1743,1827],"125":[717,1704,1794],"126":[1408,1520,2019],"127":[816,1353],"128":[2043],"130":[761,761,1720],"131":[795,1546,1644],"132":[642,1553,1683],"133":[725,1691,2100],"134":[1471,1471],"135":[774,1670,1784],"136":[595,1707,1889],"137":[761,969,1753,1848],"138":[605,707,1598,1700],"139":[1450,1570],"140":[1592],"141":[771,771,771,771,1754,1754,1754,1754],"142":[856,856,856,1704,1798,1798,1798],"143":[755,755,1797],"144":[633,1585],"145":[819,1737],"146":[1472],"147":[1397],"148":[760,1670],"149":[1472],"150":[1492],"151":[1436,1558],"152":[1417,1551],"153":[1350,1480],"154":[1332,1457,1581],"155":[1284,1412,1533],"156":[1297,1419,1531],"157":[1309,1424,1538],"158":[1191,1302,1420,1535],"159":[1175,1296,1401,1521],"160":[1213,1327,1445,1557],"161":[1287,1287,1413,1527],"162":[1234,1341,1468,1578],"163":[1252,1360,1469,1581],"164":[1215,1339,1462,1583],"165":[1238,1361,1482,1602],"166":[1220,1347,1481,1605],"167":[1260,1390,1505,1620],"168":[1544],"170":[1540],"171":[997,1777,1777],"172":[1453],"173":[1532,1532],"177":[826,1887],"178":[842,842,1934],"179":[872],"180":[501,1568],"181":[645,645,1772],"182":[1737],"183":[732,1697,1697],"184":[555,555,1557,1557],"185":[551],"195":[2071],"196":[2100],"198":[554,1464],"199":[1489],"200":[1427]};
 const scoreMode1918=()=>isScore&&pg>=8&&page.zh&&!linking&&!carryZh&&!active&&
   sessionStorage.getItem('wb:1918:translation')!=='text';
 function scoreBody1918(){
  const pane=h('div',{class:'scoreBody1918'}),sheet=h('div',{class:'scoreSheet1918'}),wrap=h('div',{class:'scoreFrame1918'},sheet);
  const change=(t)=>{sessionStorage.setItem('wb:1918:translation',t);stopEcho();paintSide()};
  const turn=pagingZh();
  for(const el of turn.querySelectorAll('button'))if(el.textContent==='跨页标亮')el.remove();
  const annotate=btn('谱面笔记',()=>{},{disabled:true,title:'直接点音符或框选即可写笔记。开启此模式还可点歌词。'}),edit=btn('编辑谱面',()=>{}, {disabled:true}),tools=h('div',{class:'scoreTools28',hidden:true});
  let size=0,auto=!scoreView29.scale,raf,pan=false,loaded=false;
  const minus=btn('−',()=>step(-1),{'aria-label':'缩小中文谱面',title:'缩小中译谱'}),
   plus=btn('＋',()=>step(1),{'aria-label':'放大中文谱面',title:'放大中译谱'}),
   fit=btn('整页',()=>scaleScore(0),{title:'恢复整页显示','aria-label':'中译谱整页显示'}),
   wide=btn('适宽',()=>scaleScore(100),{title:'中译谱填满右栏宽度'}),
   move=btn('移动',()=>setPan(!pan),{title:'拖动查看放大后的中译谱，再点一次恢复选音符','aria-pressed':'false'}),
   levels=[10,15,20,25,33,40,50,60,70,80,90,100,125,150,175,200,250,300,400,500],
   picker=h('select',{'aria-label':'中译谱缩放比例',title:'按右栏宽度缩放 · Ctrl + 滚轮可在指针处缩放',onchange:e=>scaleScore(+e.target.value)},
    h('option',{value:'auto',disabled:true},'整页'),levels.map(v=>h('option',{value:String(v)},v+'%')));
  function showSize(){
   const p=Math.round(size);
   picker.options[0].textContent=p+'%';
   picker.value=levels.includes(p)?String(p):'auto';
   fit.setAttribute('aria-pressed',String(auto));wide.setAttribute('aria-pressed',String(!auto&&size===100));
   minus.disabled=size<=10;plus.disabled=size>=500
  }
  function reflow(){
   if(!loaded||!sheet.isConnected||!sheet.clientWidth||!detail.clientHeight)return;
   tools.style.top=turn.offsetHeight+'px';
   if(!auto)return;
   const remaining=detail.clientHeight-turn.offsetHeight-tools.offsetHeight-(pane.querySelector('summary')?.offsetHeight||0)-16;
   const ratio=sheet.offsetHeight/sheet.clientWidth+Math.abs(parseFloat(sheet.style.getPropertyValue('--staff-angle'))||0);
   const width=Math.floor(Math.min(pane.clientWidth,Math.max(1,remaining/ratio)));
   size=100*width/Math.max(1,pane.clientWidth);
   if(Math.abs(width-wrap.offsetWidth)>1)wrap.style.width=width+'px';
   showSize()
  }
  const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(reflow)};
  const resizer=new ResizeObserver(schedule);
  function setPan(on){
   pan=on;move.setAttribute('aria-pressed',String(on));move.textContent=on?'选音':'移动';
   move.title=on?'恢复点选音符做笔记':'拖动查看放大后的中译谱';
   pane.classList.toggle('pan29',on)
  }
  function step(dir){
   const list=dir>0?levels:[...levels].reverse();
   scaleScore(list.find(v=>(v-size)*dir>.5)??list.at(-1))
  }
  function anchor29(x,y){
   const frame=detail.getBoundingClientRect(),b=wrap.getBoundingClientRect();
   const factor=frame.width/detail.offsetWidth||1;
   x??=frame.left+frame.width/2;
   y??=(frame.bottom+frame.top+(turn.offsetHeight+tools.offsetHeight)*factor)/2;
   return {x,y,u:(x-b.left)/b.width,v:(y-b.top)/b.height,factor}
  }
  function scaleScore(n,anchor){
   if(!loaded)return;
   auto=!n;
   if(auto){
    scoreView29.scale=0;setPan(false);reflow();detail.scrollTop=detail.scrollLeft=0;return
   }
   const {x,y,u,v,factor}=anchor||anchor29();
   size=scoreView29.scale=Math.min(500,Math.max(10,n));
   wrap.style.width=size+'%';showSize();
   const b=wrap.getBoundingClientRect();
   detail.scrollLeft+=(b.left+b.width*u-x)/factor;
   detail.scrollTop+=(b.top+b.height*v-y)/factor
  }
  pane.addEventListener('wheel',e=>{
   if(!loaded||!(e.ctrlKey||e.metaKey)||!e.deltaY)return;
   e.preventDefault();
   const amount=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?300:1);
   scaleScore(size*Math.exp(Math.max(-.32,Math.min(.32,-amount*.002))),anchor29(e.clientX,e.clientY))
  },{passive:false});
  const touches=new Map();
  let pinch=null,drag=null;
  function fingers(){
   const [a,b]=touches.values();
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
  }
  function start29(e){
   if(!loaded||!sheet.contains(e.target))return;
   if(e.pointerType==='touch'){
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size>=2){
     sheet.dispatchEvent(new Event('scorepan29'));drag=null;
     const f=fingers();pinch={size,gap:f.gap,anchor:anchor29(f.x,f.y)};
     for(const id of touches.keys())if(pane.hasPointerCapture(id)||sheet.hasPointerCapture(id)||id===e.pointerId)pane.setPointerCapture(id);
     e.stopPropagation();e.preventDefault();return
    }
   }
   if(!(pan&&e.button===0||e.button===1))return;
   e.preventDefault();e.stopPropagation();pane.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:detail.scrollLeft,top:detail.scrollTop,factor:detail.getBoundingClientRect().width/detail.offsetWidth||1};
   pane.classList.add('grabbing29')
  }
  function move29(e){
   if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pinch){
    e.stopPropagation();
    if(touches.size>=2){
     const f=fingers();scaleScore(pinch.size*f.gap/pinch.gap,{...pinch.anchor,x:f.x,y:f.y})
    }
   }else if(drag?.id===e.pointerId){
    e.stopPropagation();detail.scrollLeft=drag.left+(drag.x-e.clientX)/drag.factor;detail.scrollTop=drag.top+(drag.y-e.clientY)/drag.factor
   }
  }
  function end29(e){
   touches.delete(e.pointerId);
   if(pinch||drag?.id===e.pointerId){
    e.stopPropagation();drag=null;pane.classList.remove('grabbing29');
    if(!touches.size)pinch=null
   }
  }
  pane.addEventListener('pointerdown',start29,true);pane.addEventListener('pointermove',move29,true);
  pane.addEventListener('pointerup',end29,true);pane.addEventListener('pointercancel',end29,true);
  for(const button of [edit,annotate])button.addEventListener('click',()=>setPan(false));
  turn.append(h('span',{class:'scoreViews1918'},annotate,edit,btn('文字中译',()=>change('text'),{title:'查看逐行译文、选字及批注'})),
   h('span',{class:'scoreZoom1918',role:'group','aria-label':'中译谱缩放'},minus,picker,plus,wide,fit,move));
  if(!document.getElementById('scoreStyle1918'))document.head.append(h('style',{id:'scoreStyle1918'},`.read-area:has(.scoreBody1918) .side-scroll{padding:0 10px 3px!important}
.read-area:has(.scoreBody1918) .read-source{padding:5px 10px!important}
.scoreBody1918 .scoreFrame1918{padding:0}
.side-scroll:has(.scoreBody1918){overflow-anchor:none}
.side-scroll:has(.scoreBody1918) .zh-turn,.side-scroll .scoreTools28{left:0}
.side-scroll:has(.scoreBody1918) .zh-turn:before,.side-scroll .scoreTools28:before{content:"";position:absolute;inset:0 -12px;z-index:-1;background:inherit;pointer-events:none}
.scoreZoom1918{margin-left:auto}
.scoreZoom1918 select{font:13px/1.25 system-ui;color:inherit;background:var(--db-bg);border:1px solid var(--db-line-2);border-radius:5px;padding:3px 2px;width:70px;cursor:pointer}
.scoreZoom1918 button[aria-pressed=true]{color:var(--db-clay-ink)!important;background:var(--db-clay-soft)!important}
.scoreZoom1918 button[aria-label$="中文谱面"]{font-size:17px!important;min-width:28px;line-height:1.1!important}
.scoreBody1918 .scoreSheet1918,.scoreBody1918 .scoreStrip1918{touch-action:none}
.scoreBody1918.pan29 .scoreSheet1918,.scoreBody1918.pan29 .scoreSheet1918 *{cursor:grab!important;user-select:none}
.scoreBody1918.grabbing29 .scoreSheet1918,.scoreBody1918.grabbing29 .scoreSheet1918 *{cursor:grabbing!important}
.scoreBody1918.pan29 .scoreSheet1918>*{pointer-events:none}
@media(max-width:800px){.scoreZoom1918{margin-inline:auto}}
.swap28{display:none!important}
@media(max-width:800px){
 .read-area:has(.scoreBody1918) .swap28{display:inline-block!important;white-space:nowrap}
 .read-area:has(.scoreBody1918):not(.original28) .read-main,.read-area.original28 .read-side{display:none!important}
 .read-area:has(.scoreBody1918) .read-side,.read-area:has(.scoreBody1918) .read-main{height:calc(100dvh - 185px);max-height:none;min-height:255px}
 .reader:has(.scoreBody1918) .rd-title{padding-block:4px}
 .reader:has(.scoreBody1918) .rd-meta{display:none}
 .read-area:has(.scoreBody1918) .zh-turn{gap:2px!important}
 .read-area:has(.scoreBody1918) .zh-turn button{font-size:12px!important;padding:4px!important}
 .read-area:has(.scoreBody1918) .strip{flex-wrap:wrap}
}
.scoreBody1918 .scoreLegend1918{padding:0 5px}
.scoreBody1918 .scoreLegend1918 summary{font-size:12px;line-height:20px}
.scoreBody1918{margin:2px 0 0;line-height:1.55;background:transparent}
.scoreFrame1918{margin:0 auto;container-type:inline-size;padding:1.4% 0;overflow:visible}
.scoreSheet1918{--music:#262019;--voice:#512913;--role:#6c3019;color:var(--music);position:relative;background:transparent;font:500 1.67cqw/1.22 "Songti SC",SimSun,serif;text-align:left;transform:skewY(var(--staff-angle,0rad));transform-origin:50% 50%}
[data-theme=dark] .scoreSheet1918{--music:#e3d9c9;--voice:#f1d9ac;--role:#dcac83}
.scoreStrip1918{position:relative;width:100%;background:transparent}
.scoreStrip1918 .print1918{position:absolute;display:block;inset:0;width:100%;height:100%;max-width:none;max-height:none;fill:var(--music);pointer-events:none}
.scoreLoading1918{padding:3em;text-align:center;font-size:16px}
.scoreInk1918{position:absolute;transform:translateY(-50%);line-height:1;white-space:nowrap;color:var(--music);font-weight:600;font-size:1.53cqw;text-align:center}
.scoreInk1918.part{text-align:right;padding-right:.4cqw;font-size:1.48cqw}
.scoreInk1918.tempo,.scoreInk1918.name{font-size:1.4cqw;color:var(--music)}
.scoreInk1918.verse{color:var(--voice);font-size:1.76cqw;letter-spacing:.52cqw}
.scoreInk1918.verse .scoreVoice1918{justify-content:center;display:block;line-height:1}
.scoreInk1918.verse .scoreVoice1918 span{display:flex;justify-content:space-between}
.scoreTempo1918,.scoreDirections1918,.scoreTerms1918{padding:.5cqw 6%;font-size:.92em;line-height:1.42;color:var(--music)}
.scoreTempo1918{font-weight:600;text-align:center;letter-spacing:.05em}
.scoreVoice1918{display:grid;grid-template-columns:10.4% minmax(0,1fr);column-gap:1.2%;align-items:baseline;overflow-wrap:anywhere;line-height:1.18}
.scoreVoice1918>span:only-child{grid-column:2}
.scoreVoice1918[role=button]{cursor:pointer}
.scoreVoice1918[role=button]:hover{text-decoration:underline;text-underline-offset:.18em}
.scoreVoice1918 b{color:var(--role);font-size:.86em;text-align:right;font-weight:600;letter-spacing:0}
.scoreVerse1918{position:relative;padding:.13em 3% .13em .6%;color:var(--voice);letter-spacing:.05em;z-index:1;display:flow-root}
.scoreVerse1918 .scoreVoice1918+.scoreVoice1918{margin-top:.14em}
.scoreVerse1918 .scAside{color:var(--music);font-size:.87em}
.scoreTerms1918{display:flex;gap:.35em 1.3em;flex-wrap:wrap;font-size:.91em}
.scoreLegend1918{padding:12px 8px;line-height:1.85;font-size:16px}
.scoreLegend1918 summary{color:inherit;cursor:pointer;font-size:14px}
.scoreViews1918,.scoreZoom1918{display:inline-flex;gap:3px;align-items:center}
.scoreViews1918{margin-left:auto}
.zh-turn .scoreActive1918{color:inherit;font-weight:600}
.zh-turn:has(.scoreViews1918) button{font-size:13px;padding:4px 7px;white-space:nowrap}
@media(max-width:760px){.zh-turn:has(.scoreViews1918) button{padding:3px;font-size:12px}.scoreViews1918{margin-left:0}.scoreSheet1918{font-size:1.68cqw}}
.scorePart1918{position:absolute;color:var(--role);font:500 1.32cqw/1 SimSun,serif;white-space:nowrap;pointer-events:none}
`));
  const swap=btn('查看原谱',()=>{
   const orig=area.classList.toggle('original28');
   swap.textContent=orig?'查看中文谱':'查看原谱';
   (orig?bar:turn).prepend(swap);schedule();fitScan()
  },{class:'wb-ghost swap28'});
  turn.prepend(swap);
  detail.append(turn,tools,pane);pane.append(wrap);
  for(const node of [turn,tools,detail,sheet])resizer.observe(node);
  let destroy=()=>{};
  clearScore=()=>{
   if(loaded&&detail.isConnected&&detail.clientWidth)Object.assign(scoreView29,{page:pg,left:detail.scrollLeft,top:detail.scrollTop});
   resizer.disconnect();cancelAnimationFrame(raf);swap.remove();area.classList.remove('original28');destroy()};
  const module=import('./score-editor.js?v=30').catch(()=>null);
  const entries=[],marks=new Set(),other=[],head=[],legend=[];
  const raw=page.zh.split(/\r?\n/).map(t=>t.trim()).filter(Boolean);
  const first=raw[0]?.startsWith('[总谱第')?1:0;
  const symbol=/^(?:极强|极弱|很弱|很强|强弱交替|强|弱|中强|中弱|突强|特强|渐弱|渐强|强后即弱|强后弱|特弱|很弱地|弱奏|强奏|[pfmsz. ]+)(?:（[fpmsz. ，,、]+）)?$/;
  const inst=/长笛|短笛|双簧|英国管|单簧|大管|圆号|小号|长号|大号|定音|军鼓|鼓|钹|小提琴|中提琴|大提琴|低音提琴|三角铁|钢片琴|大锣|弦乐|配器|木管|铜管|打击|全奏|长号|中音提琴|竖琴|钟琴|颤音|低音管|大提|小提|齐奏|分部|镲/;
  const voice=/^\[?(?:阿尔|马泰|科隆|科斯|神父|博士|莱安|捕快|警察|两名|众人|两人|两位|两声|两个|甲|乙|二人|男声|合唱|马太|阿贝|利安|科洛|科伦|修士|医生|阿列|马蒂|阿勃|科隆比)/;
  const lines=raw.slice(first);
  const extraVerse={18:/^这终究/,121:/^爱情，/,171:/^祝你们/,172:/^世界豁然/,177:/^说真的/};
  for(const t of lines){
   if(pg===8){entries.push({text:t});continue}
   if(/^(?:总谱)?版号|^页底出版|^出版编号|^Part\. B/.test(t))continue;
   if(extraVerse[pg]?.test(t)&&entries.length){
    const e=entries.at(-1);e.text=(pg===18?e.text.split('：')[0]+'：':e.text)+t;e.quote=t;continue
   }
   if(voice.test(t)&&(t.includes('：')||t.length>8)){
    entries.push({text:t,quote:t});continue
   }
   if(inst.test(t.split('：')[0].slice(0,16))){
    const words=[...t.matchAll(/([\u4e00-\u9fff]{1,14})（([a-zA-Zàèùìòüé .,'’\d-]+)）/g)];
    for(const [,zh,src] of words){
     if(!/^(?:[pfmsz. ]+|[IVX]+|Fl|Ob|Fag|Clar|Cor|Tr|Tromb|Viol|Viole|Vclli|Timp|Bassi)$/i.test(src.trim().replace(/[.]+$/,''))&&!symbol.test(zh)&&!inst.test(zh.replace(/齐奏|分部|颤音/g,'')))marks.add(src.trim()+'  '+zh)
    }
    legend.push(t);continue
   }
   if(/^\[?(?:排练号|第[ 一二三123]+[行谱组]|第[一二三]系统|\d+\])/.test(t)&&!/[板速慢快拍]/.test(t))continue;
   if(/^（|^\*|^\[页底|^幕前|^在提词|^在流动|^片刻|^段落衔接|^紧接下段|^\[末/.test(t)||t.length>68)other.push(t);
   else if(!head.includes(t))head.push(t)
  }
  const loading=h('div',{class:'scoreLoading1918'},'正在载入总谱…');sheet.append(loading);
  const cuts=cuts1918[pg]||[],groups=new Map();
  const ready=cuts.length===entries.length||cuts.length===1;
  for(const [i,e] of entries.entries()){
   const y=ready?(cuts[i]||cuts[0]):2193;
   if(!groups.has(y))groups.set(y,[]);
   groups.get(y).push(e)
  }
  function voiceLine(e,y){
   const txt=pg===19?e.text.replace('：段落！','：一段！'):e.text,idx=txt.indexOf('：'),row=h('div',{class:'scoreVoice1918'});
   if(!e.quote)row.classList.add('scAside');
   const role=txt.slice(0,idx).split(/[（\[]/)[0];
   if(idx>0&&idx<=34&&role.length<=7)row.append(h('b',{},role),h('span',{},txt.slice(role.length,idx)+txt.slice(idx+1)));
   else row.append(h('span',{},txt));
   if(e.quote){
    const at=page.zh.indexOf(e.quote),linked=at>=0&&page.links87?.some(r=>r[0]<at+e.quote.length&&r[1]>at&&r[5]?.length);
    if(linked){
     const jump=()=>{if(!getSelection()?.isCollapsed)return;echoMark({lang:'translation',quote:e.quote,at,page:pg})};
     row.tabIndex=0;row.setAttribute('role','button');row.title='定位原句';
     row.onclick=jump;row.onkeydown=e=>{if(e.key==='Enter')jump()}
    }
   }
   return row
  }
  // Trace the printed ink at the source resolution. White paper has no geometry.
  function scorePaths(im){
   const W=im.naturalWidth,H=im.naturalHeight;
   const c=document.createElement('canvas');c.width=W;c.height=H;
   const g=c.getContext('2d',{willReadFrequently:true});
   g.drawImage(im,0,0);
   const raw=g.getImageData(0,0,W,H).data,ink=new Uint8Array(W*H);
   for(let i=0;i<ink.length;i++)ink[i]=Math.round(raw[i*4+3]*(255-raw[i*4])/255);
   c.width=c.height=1;
   function clear(x,y,w,h){
    for(let j=y;j<y+h;j++)ink.fill(0,j*W+x,j*W+x+w)
   }
   const localized=pg===18&&entries.length===1&&entries[0].quote&&W===1550&&H===2193;
   if(localized){
    for(const [x,y] of [[116,188],[114,287],[105,375],[114,467],[112,594],[111,776],[110,956],[105,1087],[123,1232],[122,1370],[125,1623],[127,1709],[125,1801],[125,1891],[135,1978]])clear(10,y-13,x-10,28);
    clear(190,1437,88,26);clear(1084,130,75,24);clear(1090,1416,76,25);clear(1091,1988,75,25);
    clear(919,1504,470,25);
   }
   // Ignore only the outer scanner edge. Skip isolated spikes in the ink field.
   clear(0,0,W,20);clear(0,H-17,W,17);
   if(localized){
    clear(485,26,493,108);
    clear(503,129,112,31);clear(703,130,117,29);clear(889,130,66,28);
    clear(1002,53,62,77);clear(1106,53,61,69);
    // Restore the short stretches of staff behind the pencil strokes using an adjacent blank run.
    function staffPatch(x,y,width,height,dx){
     for(let j=y;j<y+height;j++){
      for(let i=x;i<x+width;i++)ink[j*W+i]=ink[j*W+i+dx]
     }
    }
    staffPatch(511,156,17,59,23);staffPatch(594,151,17,58,22);
    staffPatch(709,154,19,60,24);staffPatch(786,151,19,59,22);staffPatch(899,150,18,67,22);
    clear(1060,1110,118,55);clear(1184,1111,54,50);clear(1080,1205,93,42);
    clear(968,1387,39,31);clear(837,1407,84,31);
    clear(840,1438,31,19);clear(906,1438,14,18);
    staffPatch(846,1454,15,48,-19);staffPatch(903,1451,15,51,14);
    clear(856,1503,58,22);clear(901,1499,12,6);clear(846,1499,18,4);
   }
   // Bridge faint horizontal printing gaps without removing vertical or diagonal symbols.
   for(let i=4;i<ink.length-4;i++){
    if(ink[i]>=136)continue;
    const l=Math.min(ink[i-1],ink[i-2],ink[i-3]),r=Math.min(ink[i+1],ink[i+2],ink[i+3]);
    if(l>=108&&r>=108)ink[i]=Math.max(ink[i],Math.min(l,r));
   }

   const NS='http://www.w3.org/2000/svg';
   // Directed contours over adjacent sample cells. Even-odd fill preserves hollow notes.
   function trace(start,end){
    const w=W+2,h=end-start+2,L=w*2,threshold=93;
    const pixels=new Uint8Array(w*h);
    for(let i=1;i<h-1;i++)pixels.set(ink.subarray((start+i-1)*W,(start+i)*W),i*w+1);
    const next=new Int32Array(2*w*h),seeds=[];
    function edge(a,b){next[a]=b;seeds.push(a)}
    for(let y=0;y<h-1;y++)for(let i=y*w,stop=i+w-1;i<stop;i++){
     const mask=(pixels[i]>=threshold?1:0)|(pixels[i+1]>=threshold?2:0)|
         (pixels[i+1+w]>=threshold?4:0)|(pixels[i+w]>=threshold?8:0);
     if(!mask||mask===15)continue;
     const a=2*i,b=a+3,d=a+1,c=a+L;
     switch(mask){
      case 1:edge(a,d);break;case 2:edge(b,a);break;case 3:edge(b,d);break;
      case 4:edge(c,b);break;case 5:edge(a,d);edge(c,b);break;
      case 6:edge(c,a);break;case 7:edge(c,d);break;case 8:edge(d,c);break;
      case 9:edge(a,c);break;case 10:edge(b,a);edge(d,c);break;
      case 11:edge(b,c);break;case 12:edge(d,b);break;case 13:edge(a,b);break;case 14:edge(d,a);break
     }
    }
    const paths=[];
    for(const id of seeds){
     if(!next[id])continue;
     let j=id,x0,y0,x1,y1,count=0,cmd='';
     do{
      const i=j>>1,v=j&1,t=(threshold-pixels[i])/(pixels[i+(v?w:1)]-pixels[i]);
      const x=Math.round((i%w-.5+(v?0:t))*8),y=Math.round(((i/w|0)-.5+(v?t:0))*8);
      if(count===0)cmd='M'+x+' '+y;
      else if(count>1&&Math.abs((x-x0)*(y1-y0)-(y-y0)*(x1-x0))>1){
       cmd+=' '+x1+' '+y1;x0=x1;y0=y1
      }
      if(!count){x0=x;y0=y}
      x1=x;y1=y;count++;
      const nx=next[j];next[j]=0;j=nx
     }while(j!==id&&j);
     if(count>=6)paths.push(cmd+' '+x1+' '+y1+'Z')
    }
    const svg=document.createElementNS(NS,'svg'),path=document.createElementNS(NS,'path');
    svg.setAttribute('viewBox','0 0 '+W*8+' '+(end-start)*8);
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');svg.classList.add('print1918');
    path.setAttribute('fill-rule','evenodd');path.setAttribute('d',paths.join(''));
    svg.append(path);
    if(localized){
     const rules=document.createElementNS(NS,'path'),rows=[[166,159],[265,259],[354,347],[444,437],[534,527],[619,611],[715,708],[798,790],[896,888],[979,971],[1066,1057],[1173,1165],[1256,1246],[1347,1338],[1466,1458],[1601,1594],[1688,1679],[1779,1769],[1869,1858],[1955,1945]];
     let staff='';
     for(const [n,[a,b]] of rows.entries()){
      const x0=136+n*.8,x1=1405+n*.53,m=(b-a)/1120,dy=[4,5,6,7,8,9,11,15,18,19].includes(n)?9.19:9;
      for(let j=0;j<5;j++){
       const y=a+.5+j*dy;
       staff+='M'+x0+' '+(y+(x0-215)*m)+'L'+x1+' '+(y+(x1-215)*m)
      }
     }
     rules.setAttribute('d',staff);rules.setAttribute('transform','scale(8)');rules.setAttribute('fill','none');rules.setAttribute('stroke','currentColor');rules.setAttribute('stroke-width','1.05');svg.append(rules)
    }
    return svg
   }
   function room(y){
    // Use existing inter-staff whitespace before opening more space for Chinese.
    const empty=r=>{
     if(r<=0||r>=H)return false;
     for(let x=155;x<1475;x++)if(ink[r*W+x]>=95)return false;
     return true
    };
    let up=0,down=0;
    while(up<16&&empty(y-up-1))up++;
    while(down<16&&empty(y+down))down++;
    return [Math.max(0,up-3),Math.max(0,down-3)]
   }
   return {trace,room,localized,ink,W,H}
  }
  function draw(im){
   if(disposed||!detail.contains(sheet))return;
   sheet.replaceChildren();
   const ratio=im.naturalHeight/im.naturalWidth,print=scorePaths(im);
   const tilt=([0.01562, 0.026, 0.0, 0.01677, 0.00374, 0.00265, 0.0, 0.0037, 0.00726, 0.01254, 0.00708, 0.01688, 0.00391, 0.01569, 0.00858, 0.0157, 0.00314, 0.01286, 0.0, 0.01566, 0.0, 0.01485, -0.00194, 0.02443, 0.00156, 0.0011, -0.00493, 0.02121, -0.00198, 0.0224, 0.0, 0.0234, 0.0134, 0.00859, -0.00639, 0.03465, 0.0, 0.02703, -0.01073, 0.0219, 0.00195, 0.02121, -0.01389, 0.02192, 0.0, 0.00393, -0.01034, 0.01713, 0.0, 0.0, -0.00464, 0.00861, 0.00156, 0.00596, 0.0, 0.01914, 0.0, 0.00808, -0.01192, 0.0083, -0.00852, 0.00939, -0.01356, 0.01175, -0.00348, 0.00482, -0.01404, 0.00768, -0.00604, 0.0102, -0.00943, 0.01805, -0.00343, 0.00407, 0.00311, 0.02946, -0.00699, 0.01345, -0.00705, 0.00862, 0.01093, 0.01501, -0.00648, 0.03454, 0.00155, 0.0, -0.0101, 0.0, -0.00821, 0.0075, -0.00973, 0.0, 0.00153, 0.01882, -0.00846, 0.01891, -0.00806, 0.01853, 0.0, 0.01735, -0.00529, 0.01022, -0.01478, 0.02201, -0.00441, 0.0133, -0.01569, 0.02951, -0.00861, 0.0305, 0.0, 0.005, -0.00421, 0.01024, -0.01861, 0.02052, 0.00178, -0.01416, -0.0097, 0.00681, -0.00499, 0.01583, -0.00836, 0.01335, -0.01561, -0.0027, -0.00647, 0.02351, -0.00119, 0.01599, -0.00594, 0.02287, -0.00178, 0.00646, -0.0011, 0.01882, 0.0, 0.01247, -0.00855, 0.01229, -0.00292, 0.00955, 0.0, 0.02031, 0.00313, 0.01249, 0.0, 0.00506, 0.00471, 0.0087, -0.00856, 0.01412, 0.01012, -0.00315, 0.00315, 0.0067, 0.0, 0.0, -0.01051, 0.00519, 0.0025, 0.00973, -0.00291, 0.01562, -0.00413, 0.0, 0.0, 0.00838, -0.00156, 0.0, -0.00175, -0.00166, -0.00147, 0.0141, -0.01222, 0.01134, 0.00694, 0.0256, 0.0, 0.00862, 0.00098, 0.01923, 0.00319, 0.01766, 0.00484, 0.01187, 0.00704, 0.00766, 0.00291, 0.01422, 0.0, 0.00316, 0.01001])[pg-8]||0;
   if(Math.abs(tilt)<.026)sheet.style.setProperty('--staff-angle',Math.atan(tilt)+'rad');
   sheet.setAttribute('aria-label','中文总谱 · '+label(pg));
   let pos=0;
   function slice(end){
    if(end<=pos)return;
    const box=h('div',{class:'scoreStrip1918',style:'aspect-ratio:1 / '+((end-pos)*ratio/2193)});
    box.dataset.start=pos;box.dataset.end=end;box.append(print.trace(pos,end));
    if(pg!==18)for(const [id,x,y] of parts1918[pg]||[]){
     if(y+13<pos||y+39>=end)continue;
     const word=['短笛','长笛','双簧管','英国管','单簧管','大管','圆号','小号','长号','定音鼓','小提琴','小提琴','中提琴','大提琴','低音提琴'][id];
     box.append(h('span',{class:'scorePart1918',style:'right:'+(100-x/15.5)+'%;top:'+100*(y+13-pos)/(end-pos)+'%;font-size:'+Math.min(1.45,(x-3)/word.length/15.5)+'cqw'},word))
    }
    sheet.append(box);pos=end
   }
   if(pg===19&&entries.length===3&&other.length===2){
    groups.get(cuts[0])?.unshift({text:other[0]});
    groups.get(cuts[1])?.splice(1,0,{text:other[1]});
    other.length=0
   }
   if(pg===75&&entries.length===2){
    const text=entries[1].text,at=text.indexOf('活络起来');
    if(at>0){
     const part=text.slice(0,at);groups.set(450,[{text:part,quote:part}]);
     entries[1]={text:text.split('：')[0]+'：'+text.slice(at),quote:text.slice(at)};
     groups.set(cuts[1],[entries[1]])
    }
   }
   if(head.length&&pg!==18)sheet.append(h('div',{class:'scoreTempo1918'},head.join('　·　')));
   if(print.localized){
    slice(2193);
    const host=sheet.lastChild;
    function place(text,x,y,w,cls=''){
     const item=h('span',{class:'scoreInk1918 '+cls,style:'left:'+x+'%;top:'+y+'%;width:'+w+'%'},text);
     host.append(item);return item
    }
    for(const [y,t] of [[8.6,'短笛'],[13.1,'长笛'],[17.1,'双簧管'],[21.5,'英国管'],[27.2,'单簧管'],[35.3,'大管'],[43.5,'圆号'],[49.5,'小号'],[56.3,'长号'],[62.4,'定音鼓'],[74.1,'小提琴Ⅰ'],[78.1,'小提琴Ⅱ'],[82.2,'中提琴'],[86.0,'大提琴'],[90.2,'低音提琴']])place(t,.4,y,7.95,'part');
    place('马泰奥',12.3,66.09,5.7,'name');
    place('立即放慢',69.1,6.5,7.6,'tempo');
    place('立即放慢',70.1,65.12,6.05,'tempo');
    place('立即放慢',69.5,91.3,7.6,'tempo');
    const band=place('',59.15,69.25,30.35,'verse');band.append(voiceLine({text:entries[0].quote,quote:entries[0].quote},1528));
    const verse=band.querySelector('span');
    if(verse&&verse.textContent.length<17)verse.replaceChildren(...Array.from(verse.textContent,ch=>h('span',{},ch)));
    else if(verse){verse.style.fontSize=Math.min(1.7,29/verse.textContent.length)+'cqw';verse.style.letterSpacing='0'}
   }else{
    for(const [y,rows] of [...groups].sort((a,b)=>a[0]-b[0])){
     slice(y);
     const band=h('div',{class:'scoreVerse1918'},rows.map(e=>voiceLine(e,y)));
     const [above,below]=print.room(y);
     band.style.marginTop=(-above/15.5)+'cqw';band.style.marginBottom=(-below/15.5)+'cqw';
     sheet.append(band)
    }
    slice(2193)
   }
   if(other.length)sheet.append(h('div',{class:'scoreDirections1918'},other.map(t=>h('div',{},t))));
   if(pg!==18)for(const [word,meaning] of Object.entries({'pizz':'拨弦','arco':'用弓','dolce':'柔和地','cresc':'渐强','dim':'渐弱','legato':'连奏','legg':'轻巧地','stacc':'断奏','sord':'弱音器','solo':'独奏','unis':'齐奏','div':'分部','riten':'立即放慢','espr':'富有表情地','animato':'活跃地','moderato':'中板','allegro':'快板','presto':'急板','andante':'行板','sostenuto':'绵延地','vivace':'活泼地','attacca':'紧接下段'})){
    const found=(page.text||'').match(new RegExp('\\b'+word+'\\b','i'));
    if(found&&![...marks,...head].some(s=>s.toLowerCase().includes(word)))marks.add(found[0]+'  '+meaning)
   }
   if(marks.size)sheet.append(h('div',{class:'scoreTerms1918'},[...marks].map(t=>h('span',{},t))));
   if(legend.length)pane.append(h('details',{class:'scoreLegend1918'},h('summary',{},'各声部演奏标记中译'),legend.map(t=>h('div',{},t))));
   loaded=true;
   if(auto)reflow();
   else{
    size=scoreView29.scale;wrap.style.width=size+'%';showSize();
    detail.scrollLeft=scoreView29.page===pg?scoreView29.left:0;
    detail.scrollTop=scoreView29.page===pg?scoreView29.top:0
   }
   module.then(async api=>{
    if(!api)throw Error();
    const data=await sessionDB('get','score28/1918/'+pg);
    if(!sheet.isConnected||disposed)return;
    destroy=api.mount({sheet,edit,annotate,tools,print,pg,h,btn,schedule,data,importCurrent:async()=>await sessionDB('get','score28/1918/'+pg)||[],
     notes:all.flatMap(n=>[n,...parts59(n)].filter(p=>p.page===pg&&p.lang==='area'&&p.boxes?.length).map(p=>({part:p,note:n}))),
     openNote:item=>showNote([item.note],false),
     canNext:pg<max,previous:continuation30({lang:'area'}),resuming:!!target30()&&compatible30(target30(),'area'),
     pageJoin:(mark,body,forward,previous)=>{
      const m={lang:'area',...mark};
      return previous?join59(previous,m,body,forward,true):chooseNext30(m,body,true)
     },
     writeNote:(mark,body,full)=>create({lang:'area',...mark},ctxScope55?ctxInk55:lastInk,true,ctxScope55,{body,full}),save:rows=>sessionDB('put','score28/1918/'+pg,rows)});
   }).catch(()=>{edit.textContent='编辑载入失败';edit.disabled=false;edit.onclick=()=>paintSide()});
  }
  function load(){
   loading.textContent='正在载入总谱…';
   scanImage({...v,scan:'score'},pg,d.title+' · '+label(pg)).then(draw).catch(()=>{loading.replaceChildren('总谱载入失败 ',btn('重试',load),btn('查看文字中译',()=>change('text')))})
  }
  load()
 }

 function paintSide(ns=[]){
  clearScore();clearScore=()=>{};
  flushEditors56();
  const dictToggle=isDict&&page.zh&&tab==='中译'&&!linking?btn(dictSingle?'对照原页':'单栏阅读',()=>{dictSingle=!dictSingle;try{sessionStorage.setItem('wb:dict:single',dictSingle?'1':'0')}catch{}syncDictSingle();if(!dictSingle&&isPDF&&!v.publicText)scheduleCrisp();paintSide()},{class:'wb-ghost dict-pane-toggle',title:dictSingle?'展开左侧德/意原书扫描页对照':'收起原书扫描页，单栏居中精读词条'}):null;
  sideTop.replaceChildren(...(v.master?['笔记']:['中译','笔记','附件']).map(t=>btn(t+(t==='笔记'?' '+all.filter(n=>!dupe19(n)&&!isCard19(n)).length:t==='附件'?' '+(a.attachments||[]).length:''),()=>{restoreLink48();pruneBlankPageNote();tab=t;const keep=t==='中译'?active:null;active=keep;paintSide();if(keep)focusPair48(keep,false)},{'aria-pressed':String(t===tab)})),...(dictToggle?[dictToggle]:[]),btn('＋ 写笔记',()=>{const m=selMark59();if(m){const {x,y,bottom,...mk}=m;create(mk,ctxScope55?ctxInk55:lastInk,true,ctxScope55)}else create({lang:'page'},ctxScope55?ctxInk55:lastInk,true,ctxScope55)},{class:'add-note',onpointerdown:e=>e.preventDefault(),onmousedown:e=>e.preventDefault(),title:'先选中原文或译文再点，就记在选中的文字上'}));
  syncDictSingle();
  if(linking)waitLink50();
  if(scorePage&&page.zh&&(tab!=='中译'||active)){
   sideTop.prepend(btn('返回谱面',()=>{restoreLink48();flushEditors56();pruneBlankPageNote();active=null;tab='中译';sessionStorage.removeItem('wb:1918:translation');paintSide();repaint()}))
  }
  side.querySelector('.next30')?.remove();notice30();
  detail.replaceChildren();detail.scrollTop=0;
  if(tab==='中译'){
   if(scoreMode1918()){scoreBody1918();return}
   const turn=pagingZh();
   if(isScore&&pg>=8&&page.zh&&!carryZh&&!linking)turn.append(btn('中文谱面',()=>{active=null;sessionStorage.removeItem('wb:1918:translation');stopEcho();paintSide()}));
   detail.append(turn);
   detail.append(h('div',{class:'side-caption'},label(pg),'　/　',page.edition53||'中译',v.translated?'　·　有译文 '+v.translated+' 页':''));
   if(page.zh){
    const caption=detail.lastChild;
    if(page.from87)caption.append('　·　译文见第 '+page.from87+' 页');
    if(page.links87?.length||page.pairs53?.length||(v.publicText&&window.BILINGUAL?.[pg]?.length))caption.append('　·　点译文定位原句');
    if(page.review87)caption.append(page.links87?.length?'　·　部分原句待核':'　·　此页原句待核');
    if(a.retry87){
     const status=h('span',{'aria-live':'polite'});
     caption.append(status);
     const update=()=>{
      if(a.retry87.status==='loading')status.textContent='　·　正在加载原句索引…';
      else if(a.retry87.status==='failed')status.replaceChildren('　·　原句索引读取失败 ',btn('重试',route,{class:'retry87'}));
      else status.replaceChildren('　·　原句索引已就绪 ',btn('启用',route,{class:'retry87'}))
     };
     update();
     a.settled87.then(data=>{
      if(rev!==revision||!status.isConnected)return;
      update();
      if(data&&!linking&&!active&&!detail.scrollTop&&!source.scrollTop&&
         !document.querySelector('dialog[open],input:focus,textarea:focus,[contenteditable]:focus')&&
         window.getSelection()?.isCollapsed)route()
     })
    }
    const zhBox=selectable(page.zh,'translation');
    detail.append(zhBox);
    decorateGroveZh(zhBox,detail,r.P.get('entry')||'',r.P.get('ez')||'',d,pg,page.text||'');
    decorateDictZh(zhBox,detail,d,pg,r.P.get('entry')||'',r.P.get('ez')||'')
   }
   else detail.append(h('p',{class:'empty'},'此页暂无对照译文。'),...(a.pages||[]).filter(p=>p.zh).slice(0,12).map(p=>link(label(p.page),param(p.page),'jump')));
   if(a.edition?.scope)detail.append(h('p',{class:'subtle'},a.edition.scope));return
  }
  if(tab==='附件'){
   if(file)detail.append(btn(v.readingCopy?'下载阅读版':'下载原件',async e=>{
    const button=e.currentTarget;button.disabled=true;button.textContent='正在读取…';
    try{let data=await file.native();if(disposed)return;let u=URL.createObjectURL(data);urls.push(u);h('a',{href:u,download:v.readingCopy?(v.filename||'文献').replace(/\.[^.]+$/,'')+'-阅读版'+(isPDF?'.pdf':'.webp'):v.filename||'原件'}).click()}
    catch{message('原件未能完整读取，请重试。')}finally{button.disabled=false;button.textContent=v.readingCopy?'下载阅读版':'下载原件'}
   },{class:'jump'}));
   for(let t of a.attachments||[])detail.append(h('details',{class:'attachment'},h('summary',{},t.title||'资料'),h('div',{},t.body)));
   if(!a.attachments?.length)detail.append(h('p',{class:'empty'},'没有附加的阅读记录。'));return
  }
  if(ns.length){
   const navList=getNavNotes56(),curIdx=navList.indexOf(ns[0]);
   const navBar=h('div',{class:'note-nav56'},
    btn('‹ 全部笔记',()=>{restoreLink48();flushEditors56();pruneBlankPageNote();active=null;paintSide()}),
    navList.length?h('div',{class:'note-step56'},
     btn('‹ 上一条',()=>stepNote56(-1),{disabled:curIdx<=0,title:'上一条笔记（快捷键 [ 或 Alt+←）'}),
     h('span',{},(curIdx>=0?curIdx+1:1)+' / '+navList.length),
     btn('下一条 ›',()=>stepNote56(1),{disabled:curIdx<0||curIdx>=navList.length-1,title:'下一条笔记（快捷键 ] 或 Alt+→）'})
    ):null
   );
   detail.append(navBar,...ns.map(n=>noteCard(n,true)));
   if(ns[0]?.lang==='translation'&&page.zh)detail.append(selectable(page.zh,'translation'));
   else if(page.zh)detail.append(h('details',{class:'attachment',open:true},h('summary',{},'本页中译'),selectable(page.zh,'translation')));
   return
  }
  let search=h('input',{type:'search',placeholder:'搜笔记正文、引文或章节（支持空格分词）',value:query,'aria-label':'筛选笔记'}),list=h('div',{class:'memo-list'});
  let clearQ=btn('×',()=>{clearTimeout(qDeb57);query='';search.value='';clearQ.hidden=true;fill();search.focus()},{class:'filter-clear56',title:'清空搜索',hidden:!query});
  const fsel=filter||'本页';
  let select=h('select',{'aria-label':'笔记范围'},['本页','全部','我的','存疑','错误','小论文','通用',...chapterList().map(c=>c.title),'对话笔记','阅读卡','待核','Zotero'].map(t=>h('option',{selected:t===fsel},t)));
  let fill=()=>{list.replaceChildren();clearQ.hidden=!query;const rawF=filter||'本页',f=query.trim()&&rawF==='本页'?'全部':rawF;let shown=all.filter(n=>!dupe19(n)&&(f==='错误'||f==='存疑'||(f==='阅读卡'?isCard19(n):!isCard19(n)))&&(!query||matchNoteQuery56(n,query))&&matchFilter55(n,f)).sort(cmpNotePage55);
   if(rawF==='本页'&&!query.trim()&&!shown.length){const rest=all.filter(n=>!dupe19(n)&&!isCard19(n)).length;list.append(h('p',{class:'empty'},'这一页还没有笔记。'));if(rest)list.append(btn('看全部笔记（'+rest+' 条）',()=>{filter='全部';paintSide()},{class:'jump'}));return}
   if(!shown.length){list.append(h('p',{class:'empty'},query?'全篇没有匹配的笔记，试试减少关键词。':'这里还没有笔记。选中文字即可高亮，扫描页可用“框选”。也可以直接写页注。'));return}
   const scopeTxt=query.trim()&&rawF==='本页'?'全篇检索':(f==='本页'?'本页':f);
   list.append(h('div',{class:'side-caption'},scopeTxt+' · '+shown.length+'（按页码排序）'),...shown.map(n=>noteCard(n)))};
  let qComposing=false,qDeb57=0;
  search.addEventListener('compositionstart',()=>{qComposing=true});
  search.addEventListener('compositionend',()=>{qComposing=false;clearTimeout(qDeb57);query=search.value;fill()});
  search.oninput=()=>{if(qComposing)return;query=search.value;clearTimeout(qDeb57);qDeb57=setTimeout(fill,120)};select.onchange=()=>{filter=select.value;fill()};
  const legacyAll56=own.map(n=>{
   if(!n||n.hidden||n.lang!=='translation'||!n.quote)return null;
   const p56=Number.isInteger(n.page)?(a.pages||[]).find(x=>x.page===n.page):null,zh56=p56?.zh||'';
   if(!zh56||at48(zh56,n))return null;
   const hit=legacyMatch56(p56,n);
   return hit?{n,hit}:null
  }).filter(Boolean);
  detail.append(h('div',{class:'filter-notes'},search,clearQ,select));
  if(legacyAll56.length){
   detail.append(h('div',{class:'legacy-bar56'},h('span',{},`已为 ${legacyAll56.length} 条旧版译文笔记自动对位`),btn('校准全部旧译标注',()=>{
    if(JSON.stringify(read(key,[]))!==JSON.stringify(own)){message('笔记刚有更新，请刷新后再校准。');return}
    const valid=legacyAll56.filter(({n})=>all.includes(n)&&own.includes(n));
    if(!valid.length){paintSide(ns);return}
    const before=structuredClone(own),prior=stack.forward.slice();
    rememberEdit();
    for(const {n,hit} of valid){if(!n.oldQuote56)n.oldQuote56=n.quote;n.quote=hit.quote;n.at=hit.start;n.matched=true}
    if(!storeNote()){own=before;all=view19();stack.back.pop();stack.forward=prior;syncUndo();message('批量校准保存失败，已保留原记录。');return}
    repaint();paintSide(ns);message(`已校准 ${valid.length} 条旧译文笔记`)
   },{class:'wb-ghost legacy-sync56'})))
  }
  detail.append(list);fill()
 }
 function overlays(){
  scheduleEcho();
  plane.querySelectorAll('.overlay').forEach(el=>el.remove());
  for(const [i,n] of all.entries()){
   let boxes=[];
   if(n.page===pg&&precise(n)){
    boxes=n.lang==='translation'?peerBox(n):n.boxes||[];
    if(!boxes.length&&n.lang==='original'&&!n.rectangles?.length)boxes=phraseBoxes(plane,n.quote);
    if(viewport&&n.lang!=='translation'&&n.rectangles?.length)boxes=n.rectangles.map(rr=>{let [x,y,x1,y1]=viewport.convertToViewportRectangle(rr);return [Math.min(x,x1)/viewport.width*100,Math.min(y,y1)/viewport.height*100,Math.abs(x1-x)/viewport.width*100,Math.abs(y1-y)/viewport.height*100]});
   }else if(n.page!==pg&&!n.origin?.auto87&&n.origin?.page===pg&&(n.origin.boxes?.length||n.origin.quote)){
    boxes=n.origin.boxes?.length?n.origin.boxes:phraseBoxes(plane,n.origin.quote);
   }
   for(const p of crossHere87(n))boxes=boxes.concat(rectangles87(p));
   for(const p of parts59(n))if(p.page===pg&&p.lang==='translation')boxes=boxes.concat(peerBox(p));
   for(const p of parts59(n))if(p.page===pg&&p.lang!=='translation')boxes=boxes.concat(p.boxes?.length?p.boxes:p.quote?phraseBoxes(plane,p.quote):[]);
   if(!boxes.length)continue;
   for(let [x,y,w,h] of boxes)plane.append(btn('',()=>{if(!linking&&getSelection().isCollapsed)showNote([n],false)},{class:'overlay'+(n===active?' hit':'')+(isError51(n)?' err51':''),'data-note':i,'aria-label':n.quote||'查看框选笔记',style:'--ink:'+colors[n.ink||0]+';left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'}))
  }
 }
 function repaint(){
  if(mode==='text'||!scan){source.replaceChildren(h('div',{class:'transcript'},h('div',{class:'side-caption'},label(pg)+'　/　原文文字层'+(page.order87?'　·　'+page.order87:'')),page.text?selectable(page.text,'original'):h('p',{},v.arriving?'本页扫描件正在传输，稍后重新打开即可查看。':'本页暂无文字。可点 OCR 识别，或回原页框选批注。')))}
  else {if(!source.contains(plane))source.replaceChildren(plane);overlays()}
  if((mode==='text'||!scan)&&page.priorText87){
   const older=h('details',{class:'older87'},h('summary',{},'查看原有文字层'));
   older.addEventListener('toggle',()=>{if(older.open&&!older.querySelector('.typeset'))older.append(selectable(page.priorText87,'original'))});
   source.append(older)
  }
 }
 function setMode(m){
  mode=m;if(scorePage)scale(m==='scan'?0:zoom);switchBtn.setAttribute('aria-pressed',String(mode==='scan'));textBtn.setAttribute('aria-pressed',String(mode==='text'));rectBtn.hidden=mode==='text';repaint();scheduleEcho();if(active){focusPair48(active,true);if(!echo){clearPreview87();savedPreview87(active)}}
 }
 plane.onpointerdown=e=>{
  if(!rectMode||e.button!==0)return;e.preventDefault();let r=plane.getBoundingClientRect();if(!r.width||!r.height)return;let left=e.clientX-r.left,top=e.clientY-r.top;
  let shape=h('div',{class:'shape'});plane.append(shape);plane.setPointerCapture(e.pointerId);
  const calc=p=>{let x=Math.max(0,Math.min(r.width,p.clientX-r.left)),y=Math.max(0,Math.min(r.height,p.clientY-r.top));return [Math.min(x,left)/r.width*100,Math.min(y,top)/r.height*100,Math.abs(x-left)/r.width*100,Math.abs(y-top)/r.height*100]};
  plane.onpointermove=p=>{let [x,y,w,z]=calc(p);shape.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+z+'%'};
  plane.onpointerup=p=>{plane.onpointermove=plane.onpointerup=null;let b=calc(p);shape.remove();rectBtn.click();if(b[2]>.35&&b[3]>.25)pop({x:p.clientX,y:p.clientY,boxes:[b],lang:'area'})};
  plane.onpointercancel=()=>{shape.remove();plane.onpointermove=plane.onpointerup=null}
 };
 async function render(crispOnly=false){
  if(!scan)return;
  const seq=++renderSeq;
  if(!crispOnly){plane.replaceChildren(h('div',{class:'loading'},'正在载入原页…'));loadStatus52(v,plane)}
  if(!crispOnly&&isPDF&&page.text)setTimeout(()=>{if(!disposed&&!media&&plane.querySelector('.loading'))plane.replaceChildren(h('div',{class:'transcript'},h('div',{class:'side-caption'},label(pg)+'　/　原页载入中'),selectable(page.text,'original')))},280);
  try{
   if(isPDF&&!v.publicText){
    let [lib,pdf,item,n54]=await section54(v,file,key,pg);if(disposed||seq!==renderSeq)return;
    const wantW=wantWidth56(),tier=Math.ceil(wantW/400);
    let cached;
    try{cached=await paintPage(pdf,n54,wantW)}catch(e){if(!disposed&&!crispOnly)forgetPDF52(file,key,item);throw e}
    if(disposed||seq!==renderSeq)return;
    lastRenderTier=tier;
    task=cached.renderTask||null;
    const {p,canvas}=cached;viewport=cached.viewport;canvas.setAttribute('aria-label','原件 · '+label(pg));
    if(crispOnly&&media?.isConnected&&media.tagName==='CANVAS'){
     disposeLayer();media.replaceWith(canvas);media=canvas;viewport=cached.viewport;overlays();
     if(window.pdfSelection){
      window.pdfSelection(lib,p,viewport,plane,sel=>pop({...sel,lang:'pdf'}))
       .then(ok=>{if(disposed||seq!==renderSeq)return;if(page.words87||!ok&&ocrLayer){if(page.ocr53?.length)applyWords({words:page.ocr53,text:page.text});else sessionDB('get',ocrKey).then(saved=>{if(!disposed&&seq===renderSeq)applyWords(saved)}).catch(()=>{})}})
       .catch(()=>{});
      disposeLayer=()=>window.pdfSelection.clear?.(plane)
     }
     return
    }
    setTimeout(()=>{if(!disposed&&pg<max&&n54<pdf.numPages&&pdf===lastPDF)paintPage(pdf,n54+1,wantW).catch(()=>{})},160);
    media=canvas;plane.replaceChildren(canvas);overlays();
    if(window.pdfSelection){window.pdfSelection(lib,p,viewport,plane,sel=>pop({...sel,lang:'pdf'})).then(ok=>{if(!disposed&&seq===renderSeq)onSource(ok,p)}).catch(()=>{if(!disposed&&seq===renderSeq)onSource(false,p)});disposeLayer=()=>window.pdfSelection.clear?.(plane)}
   }else if(!crispOnly){
    const leafNo=window.LEAVES?.[pg+v.offset-1];if(v.scan==='ms'&&leafNo&&!titleMeta.dataset.leafSet){titleMeta.dataset.leafSet='1';titleMeta.append(' · 叶号 '+leafNo)}
    const im=await scanImage(v,pg,d.title+' · '+label(pg));if(disposed||seq!==renderSeq)return;
    if(v.publicText){
     const [w,H]=window.BOOKSIZE[pg];
     viewport={width:w,height:H,convertToViewportRectangle:([x,y,u,z])=>[x,H-y,u,H-z]}
    }
    media=im;plane.replaceChildren(im);fitScan();overlays();onSource(false);warmPages(v,pg,min,max);
   }
   if(!crispOnly&&chosen&&precise(chosen)&&mode==='scan'&&active===chosen)plane.querySelector('.hit')?.scrollIntoView({block:'center'});
  }catch(err){if(!disposed&&!crispOnly){console.error(err.name,err.message?.slice(0,120));plane.replaceChildren(h('div',{class:'empty'},'原页暂时无法载入。',btn('重新载入',()=>{loader=null;render()}),page.text?btn('阅读文字',()=>setMode('text')):null))}}
 }
 let lastNavAt=0;
 const esc=e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!e.target.closest('textarea,input,[contenteditable]')&&!document.querySelector('dialog[open]')){e.preventDefault();restoreEdit(e.shiftKey?1:-1);return}
  if(e.key==='Escape'){if(document.querySelector('dialog[open]'))return;if(actions41){clear41();return}if(pending30){pending30=null;$('.inkpop')?.remove();paintSide();return}if(carryZh){carryZh=null;paintSide()}cancelLink50();$('.inkpop')?.remove();if(root.classList.contains('focus')){root.classList.remove('focus');focusBtn.textContent='专注'}if(rectMode)rectBtn.click();const openNote=title.querySelector('.cb-reader[aria-expanded="true"]');if(openNote)openNote.click()}
  if(actions41||e.target.matches('textarea,input,select,[contenteditable]')||e.target.closest?.('[contenteditable]')||document.querySelector('dialog[open]'))return;
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();stepNote56(e.key==='ArrowLeft'?-1:1);return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='['){e.preventDefault();stepNote56(-1);return}
  if(e.key===']'){e.preventDefault();stepNote56(1);return}
  if(e.target.closest?.('[role=separator]'))return;
  if(!e.shiftKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){const now=Date.now();if(now-lastNavAt<120){e.preventDefault();return}lastNavAt=now;go(pg+(e.key==='ArrowLeft'?-1:1))}
 };
 const away=e=>{if(!e.target.closest('.inkpop'))$('.inkpop')?.remove()};
 const onSynced=e=>{if(disposed||detail.querySelector('.rich-ed:focus')||document.querySelector('dialog[open],.inkpop'))return;if(e.detail?.changed&&!e.detail.changed.includes(key))return;own=read(key,[]);rebase(savedRaw,localStorage.getItem(key));stack.at=savedRaw=localStorage.getItem(key);all=view19();repaint();paintSide()};
 const onWinResize=()=>scheduleCrisp();
 document.addEventListener('keydown',esc);document.addEventListener('pointerdown',away);window.addEventListener('wb:synced',onSynced);window.addEventListener('resize',onWinResize);
 if(pendingLink57&&pendingLink57.key!==key)pendingLink57=null;
 const linkTarget57=pendingLink57?all.find(x=>(pendingLink57.noteKey&&x.key===pendingLink57.noteKey)||(pendingLink57.created&&x.created===pendingLink57.created)||sig19(x)===pendingLink57.sig):null;
 if(linkTarget57){
  linking={n:linkTarget57,to:pendingLink57.to};
  if(pendingLink57.to==='original'){plane.classList.add('link48');if(scan&&mode!=='text')mode='scan'}
  else tab='中译';
  setMode(mode);if(!scorePage)scale(zoom);
  if(pendingLink57.to==='translation')paintSide();else showNote([linkTarget57],false);
  waitLink50();
  message(`正为第 ${linkTarget57.page||'?'} 页笔记跨页关联${pendingLink57.to==='translation'?'中译':'原句'}，请在此页划选或框选（Esc 取消）。`)
 }else{
  pendingLink57=null;
  setMode(mode);if(!scorePage)scale(zoom);if(onHere57(chosen))showNote([chosen],mode==='text');else paintSide();
 }
 render();
 return {dispose(){closeBW();closeChopin();closeElegy();closeBach();closeSonatinas();closeBrautwahl();closeArlecchino();closeTurandot();closeFaust();clearScore();scoreResize?.disconnect();disposeEcho();document.removeEventListener('selectionchange',onSel59);document.removeEventListener('pointerdown',notePointer59,true);clearTimeout(selTimer59);pendingFlushes.delete(flushEditors56);flushEditors56();pruneBlankPageNote();clear41();notice41?.remove();clearTimeout(crispTimer);document.removeEventListener('pointerdown',outside41,true);disposed=true;clearTimeout(autoTimer);task?.cancel?.();disposeLayer();document.removeEventListener('keydown',esc);document.removeEventListener('pointerdown',away);window.removeEventListener('wb:synced',onSynced);window.removeEventListener('resize',onWinResize)}}
}


const stageTabs113=on=>h('nav',{class:'op113','aria-label':'歌剧'},[['','分场'],['?map=1','说唱图']].map(([q,t],i)=>h('a',{href:'#/opera'+q,'aria-current':+on===i?'page':null},t)));
function viewStage76(r){
 if(!online18||!outlineKey19)return h('div',{class:'denied'},h('h1',{},'歌剧分场'),btn('解锁书库观看',()=>prompt18()));
 if(r.P.get('map'))return h('div',{},stageTabs113(1),desk113.voicemap(r));
 const area=h('section',{class:'stage76','aria-label':'歌剧分场'},h('p',{role:'status'},'正在读取分场目录…'));
 const life=new AbortController(),key=outlineKey19;
 current={dispose(){life.abort()}};
 import('./stage76/player.js?v=8').then(m=>{
  if(life.signal.aborted)return;
  return m.mount(area,r.P,life.signal,h,async data=>JSON.parse(decode18(await unpack(await open18(key,data,'stage-index76')))),data=>open18(key,data,'stage76'))
 }).catch(()=>{if(!life.signal.aborted)area.replaceChildren(h('p',{},'分场目录暂时无法载入。'),btn('重试',routeNow))});
 return h('div',{},stageTabs113(0),area)
}

function view404() { return h('div', { class: 'wb-empty' }, '没有这个页面。', h('a', { href: '#/' }, '回到工作台')); }

/* ---------- 页头小功能 ---------- */
document.getElementById('wb-quick').addEventListener('submit', e => { e.preventDefault(); const v = e.target.q.value.trim(); location.hash = '#/search' + (v ? '?q=' + encodeURIComponent(v) : ''); });
document.addEventListener('keydown', e => {
  const qi = document.querySelector('#wb-quick input');
  if (!qi) return;
  const t = e.target;
  const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) { e.preventDefault(); if (!qi.offsetParent) { location.hash = '#/search'; return; } qi.focus(); qi.select(); return; }
  if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey && !document.querySelector('dialog[open]')) { e.preventDefault(); if (!qi.offsetParent) { location.hash = '#/search'; return; } qi.focus(); return; }
  if (e.key === 'Escape' && t === qi) { qi.value = ''; qi.blur(); }
});
{
  const k = document.querySelector('#wb-quick kbd');
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
  if (k) { k.textContent = mac ? '⌘K' : 'Ctrl K'; k.title = '也可以按 / 键'; }
}
const themeBtn = document.getElementById('wb-theme');
const syncTheme = () => { const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); themeBtn.textContent = dark ? '☀' : '☾'; themeBtn.setAttribute('aria-label', dark ? '切回浅色' : '切至深色'); const mc = document.querySelector('meta[name=theme-color]'); if (mc) mc.content = dark ? '#161412' : '#f4ede0'; };
let _themeSweepP;
const loadThemeSweep = () => _themeSweepP || (_themeSweepP = import('./theme-sweep.js?v=1').catch(() => { _themeSweepP = null; return null; }));
themeBtn.addEventListener('pointerenter', () => { loadThemeSweep().then((m) => m && m.warm(themeBtn)); }, { once: true, passive: true });
new MutationObserver(() => { setTimeout(() => window._zhTint?.(), 800); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
themeBtn.addEventListener('click', () => {
  const dark = themeBtn.textContent === '☾';
  const apply = () => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('thesis:theme', dark ? 'dark' : 'light'); } catch (e) {}
    syncTheme();
  };
  const colors = dark ? ['#14181f', '#1654ad', '#b38936', '#e9e2d4'] : ['#163868', '#1654ad', '#c9a54e', '#f4ede0'];
  loadThemeSweep().then((m) => (m ? m.runSweep({ el: themeBtn, toDark: dark, colors, change: apply }) : apply()));
});
syncTheme();


let rtSeat=null,rtPanel=null,rtLast=null,rtEngine=null,rtGrant=null;
function initRT(){
 const P=new URLSearchParams(location.hash.split('?')[1]||'');
 const incoming=P.get('join'),topic=P.get('topic');
 if(parse().name==='roundtable'&&incoming){
  rtSeat={token:incoming,topic};
  history.replaceState(null,'',location.pathname+'?guest=1#/roundtable');
  sessionStorage.setItem('rt:guest',JSON.stringify(rtSeat))
 }else if(new URLSearchParams(location.search).get('guest')==='1'){
  try{rtSeat=JSON.parse(sessionStorage.getItem('rt:guest'))}catch{}
 }
 if(rtSeat){
  document.body.classList.add('partner-seat');
  route();return
 }
 start()
}
function contextRT(r){
 if(rtSeat&&r.name!=='roundtable'){location.replace(location.pathname+'?guest=1#/roundtable');location.reload();return}
 if(!online18)return;
 if(r.name==='doc'){
  const d=byId(r.id);if(!d)return;
  const iv=Number(r.P.get('v')||1),v=d.versions[iv-1];if(!v)return;
  const pg=Number(r.P.get('p')||v.default||(r.id==='1918'&&iv===1?8:v.start||1));
  let text=d.title+' · '+(v.title||'')+' · 第 '+pg+' 页';
  if(r.id==='1918'&&iv===1&&pg>7)text+='（印页 '+(pg-7)+'）';
  rtLast={text,hash:location.hash}
 }else if(r.name==='chapters'){
  const parts=chapterList(),d=parts.find(x=>x.id===(r.P.get('id')||read('thesis:lastChapter','')))||parts[0];
  if(d)rtLast={text:[d.title,d.sections?.[Number(r.P.get('s'))-1]].filter(Boolean).join(' · '),hash:location.hash}
 }
}
function viewRT(){
 const invitation=rtSeat;
 if(!invitation&&(!online18||!outlineKey19))return h('div',{class:'denied'},h('h1',{},'伙伴交流台'),btn('解锁工作台并进入会议',()=>prompt18()));
 if(rtPanel){
  if(rtEngine)rtEngine.refresh();
  return rtPanel
 }
 const box=rtPanel=h('div',{class:'workbench-table'},h('p',{class:'loading'},'正在连接圆桌…'));
 const measure=()=>{if(box.isConnected)box.style.setProperty('--round-header',Math.ceil(document.querySelector('.wb-head')?.getBoundingClientRect().height||72)+'px')};
 const resizer=new ResizeObserver(measure);resizer.observe(document.querySelector('.wb-head'));
 requestAnimationFrame(measure);
 (async()=>{
  if(!window.mountPartners)await import('./roundtable/room.js?v=guard137');
  const auth=invitation?null:JSON.parse(decode18(await open18(outlineKey19,bytes18('073wR8H-AMW7PQMS4-qYett06AWJlTuVumtNg0yfCdeSvUanQ8vPMT3IztWnEgC_YXwF-DR-ppLUnfjBcNFEhsVC9Yb-xSa-GRwfTq-2jNI997aiUlts3W0zY8B9ppYCcWCR8EYY6vvs8AZSGLgabLIIU5un_CYr9mgdLeCUkxZfv0EiNEhtIJ5HfptPybYwpJwobeeZJf19zcR9_Uj5FkZsIXlbmNw9L2pXRyiASZ3TAfj69qMN_TN23vguiz6FZ0hmFWp1ePSGHowK7RYFJxQwQ28yFyurOKZDXNASUnTvtUivM7_DPlp7qjsIuH3YXarGlVGVRXKVrUUa7R7nh7q_blgSSgkm-2qw_oGZLV3WMTEjrPTPcoXqwzVfaf0YlPOmqS_2H8_Lj2FVvjC2GACGTON-by_VdTzn1l_DQcB2NCTLrhEV53HNpmHloDwqGyO9O8IKMicrXSnXNjFB7bA2Pooh5lNPBo0pXVTFqH5-f6oxqHjrcxoYk_cAF80F2h4kR4EY_MJPrsN8I6DpzPjGiO58aRN69EnhCHtAciRes9-0gLRf_uj3vZGloO2xm7tth5DR0yZGATqHnPYRHijlfDW6oplX8Qc-x4FsxnFBSUTQylsR_fYa'),'roundtable26')));
  box.replaceChildren();
  const settings={root:box,host:auth,invite:invitation,context:()=>rtLast,returnTo:hash=>{location.hash=hash},leave:()=>{
   if(invitation){sessionStorage.removeItem('rt:guest');location.replace(location.pathname+'?leave=1#/');return}
   rtEngine?.close();rtEngine=null;rtPanel=null;resizer.disconnect();location.hash=rtLast?.hash||'#/'
  }};
  rtEngine=await window.mountPartners(settings);
  measure()
 })().catch(()=>{rtPanel=null;resizer.disconnect();box.replaceChildren(h('div',{class:'denied'},h('h1',{},'伙伴交流台'),h('p',{},invitation?'席位入口不可用，请向主持人索取新的参会邀请。':'圆桌连接失败，请检查网络后重试。'),btn('重新连接',route)))});
 return box
}


initRT();
})();
/* Lightweight, decorative SVGs for the existing workbench controls. */
;(() => {
  'use strict';
  const root = document.body;
  if (!root || root.dataset.wbMotion) return;
  root.dataset.wbMotion = '1';
  const NS = 'http://www.w3.org/2000/svg';
  const paths = {
    progress: 'M11.01 16.78C11.01 17.05 10.92 17.13 10.83 17.13C10.78 17.13 10.72 17.1 10.69 17.05C9.9 15.94 9.49 13.98 9.49 11.27C9.49 9.05 9.96 7.68 10.6 6.78C10.63 6.72 10.66 6.72 10.69 6.72C10.83 6.72 11.01 6.95 11.01 7.19ZM17.51 13.2C17.4 13.2 17.22 13.25 17.22 13.69C17.22 17.43 14.01 18.3 13.08 18.3C12.79 18.3 12.55 18.27 12.32 18.21C12.2 18.18 12.03 18.01 12.03 17.77V6.22C12.03 6.02 12.55 5.53 12.76 5.5C12.93 5.47 13.11 5.47 13.25 5.47C14.74 5.47 15.38 6.17 15.38 6.46C15.38 6.69 15.3 7.1 14.86 7.1C13.69 7.1 13.02 8.35 13.02 9.26C13.02 10.89 14.45 11.42 15.27 11.42C15.27 11.42 17.48 11.33 17.48 8.91C17.48 5.12 13.08 4.77 12.53 4.77C12.47 4.77 12.55 4.8 12.35 4.8C12.18 4.77 12.03 4.27 12.03 4.12V2C12.03 1.76 11.82 1.5 11.5 1.5C11.27 1.5 11.01 1.76 11.01 2V3.83V4.56C11.01 4.77 10.72 5.03 10.66 5.03L9.87 5.32C7.25 6.46 5.9 9.55 5.9 12.32C5.9 12.58 5.9 12.88 5.93 13.14C6.08 14.68 6.81 16.14 7.83 17.34C8.53 18.18 9.43 18.77 10.45 19.03C10.66 19.12 11.01 19.5 11.01 19.76V22C11.01 22.27 11.27 22.5 11.5 22.5C11.82 22.5 12.03 22.27 12.03 22V19.7C12.03 19.52 12.15 19.38 12.35 19.29C17.31 19.2 18.1 14.65 18.1 13.75C18.07 13.2 17.77 13.2 17.63 13.2Z',
    search: 'M15.69 9.33C15.69 10.16 16.38 10.85 17.21 10.85C18.06 10.85 18.73 10.16 18.73 9.33C18.73 8.47 18.06 7.81 17.21 7.81C16.38 7.81 15.69 8.47 15.69 9.33ZM8.34 14.73C8.34 13.9 7.67 13.2 6.82 13.2C5.99 13.2 5.29 13.9 5.29 14.73C5.29 15.58 5.99 16.25 6.82 16.25C7.67 16.25 8.34 15.58 8.34 14.73ZM8.21 4.01C8.37 4.01 8.55 4.06 8.63 4.36L8.69 4.55C8.87 5.27 9.27 6.84 10.64 6.84C10.88 6.84 11.12 6.82 11.41 6.71C12.19 6.44 12.48 5.8 12.48 5.05C12.48 4.65 12.4 4.23 12.27 3.8C11.84 2.57 10.05 2.11 8.69 2.11C6.82 2.11 4.71 4.41 4.71 7.06C4.71 7.7 4.84 8.37 5.13 9.03C5.99 10.98 9.86 13.36 10.08 13.44C10.18 13.5 10.24 13.55 10.24 13.66C10.24 13.76 10.18 13.9 10.08 14.08C9.89 14.46 6.04 21.38 6.04 21.38C5.99 21.48 5.96 21.62 5.96 21.73C5.96 21.99 6.1 22.26 6.34 22.39C6.47 22.47 6.58 22.5 6.71 22.5C6.98 22.5 7.24 22.34 7.38 22.1C7.38 22.1 11.52 14.62 11.6 14.46C11.6 14.48 11.81 14.32 11.92 14.32C12.32 14.4 17.66 15.98 17.66 18.52C17.66 19.56 17.02 20.26 16.17 20.39C16.11 20.39 16.03 20.42 15.98 20.42C15.47 20.42 15.02 20.04 15.02 19.21V18.92C15.02 17.9 14.35 17.16 13.6 17.16C13.5 17.16 13.39 17.18 13.28 17.21C12.29 17.45 11.39 17.88 11.39 18.95C11.39 19.05 11.39 19.16 11.41 19.29C11.6 20.44 12.8 21.99 14.62 21.99C14.97 21.99 15.34 21.94 15.74 21.81C17.88 21.08 19.29 19.35 19.29 17.13C19.29 16.89 19.27 16.62 19.24 16.35C18.84 13.42 14.62 11.04 14.3 10.88C13.98 10.69 13.84 10.58 13.84 10.45C13.84 10.4 13.87 10.34 13.9 10.29C14.03 10.08 18.17 2.62 18.17 2.62C18.25 2.49 18.28 2.38 18.28 2.25C18.28 1.98 18.12 1.71 17.88 1.58C17.77 1.53 17.64 1.5 17.53 1.5C17.26 1.5 17 1.63 16.86 1.87C16.86 1.87 12.61 9.54 12.45 9.78C12.37 9.92 12.32 10 12.21 10C12.13 10 12.05 9.97 11.95 9.92C11.71 9.84 7.67 8.29 6.98 7.08C6.82 6.79 6.6 6.23 6.6 5.67C6.6 4.95 6.92 4.2 8.05 4.01Z',
    shelf: 'M10.05 2C6.17 2 4.43 4.83 4.43 6.97C4.43 8.76 5.37 10.29 7.17 10.29C8.58 10.29 9.54 9.31 9.54 7.93C9.54 6.5 8.49 5.61 7.4 5.61C6.79 5.61 6.57 5.77 6.28 5.77C5.99 5.77 5.92 5.59 5.92 5.37C5.92 4.47 7.26 2.85 9.54 2.85C11.9 2.85 12.93 5.17 12.93 8.67C12.93 10.96 12.43 13.64 11.05 15.78C9.71 17.85 7.42 19.75 4.65 21.33C4.45 21.44 4.32 21.55 4.32 21.73C4.32 21.87 4.41 22 4.61 22C4.72 22 4.85 21.96 4.99 21.89C7.95 20.44 10.81 18.74 13.17 16.2C15.11 14.11 16.27 11.39 16.27 8.47C16.27 4.59 13.91 2 10.05 2ZM18.48 9.42C17.79 9.42 17.27 9.94 17.27 10.63C17.27 11.32 17.79 11.83 18.48 11.83C19.17 11.83 19.68 11.32 19.68 10.63C19.68 9.94 19.17 9.42 18.48 9.42ZM18.45 3.83C17.76 3.83 17.23 4.36 17.23 5.05C17.23 5.75 17.76 6.28 18.45 6.28C19.15 6.28 19.68 5.75 19.68 5.05C19.68 4.36 19.15 3.83 18.45 3.83Z',
    first: 'M12.72 22C14.41 22 16.14 21.55 17.61 20.72C19.08 19.89 20.29 18.69 21.19 17.29C21.27 17.14 21.3 16.99 21.3 16.84C21.3 16.54 21.15 16.24 20.89 16.05C20.74 15.94 20.55 15.9 20.4 15.9C20.1 15.9 19.8 16.05 19.65 16.31C18.93 17.48 17.91 18.46 16.75 19.14C15.5 19.82 14.11 20.19 12.72 20.19C10.49 20.19 8.46 19.33 6.92 17.78C5.37 16.24 4.5 14.17 4.5 11.98C4.5 9.8 5.37 7.76 6.92 6.22C8.46 4.67 10.49 3.81 12.72 3.81C15.47 3.81 18.03 5.2 19.53 7.5C19.72 7.76 20.02 7.91 20.32 7.91C20.51 7.91 20.66 7.88 20.81 7.76C21.08 7.61 21.23 7.35 21.23 7.05C21.23 6.86 21.15 6.67 21.04 6.52C19.19 3.69 16.07 2 12.72 2C10.04 2 7.52 3.05 5.63 4.94C3.75 6.82 2.7 9.34 2.7 11.98C2.7 14.66 3.75 17.18 5.63 19.06C7.52 20.95 10.04 22 12.72 22ZM12.79 9.65C11.51 9.65 10.46 10.7 10.46 11.98C10.46 13.3 11.51 14.35 12.79 14.35C14.11 14.35 15.16 13.3 15.16 11.98C15.16 10.7 14.11 9.65 12.79 9.65Z',
    second: 'M11.98 22C14.66 22 17.18 20.95 19.06 19.06C20.95 17.18 22 14.66 22 11.98C22 9.34 20.95 6.82 19.06 4.94C17.18 3.05 14.66 2 11.98 2C9.34 2 6.82 3.05 4.94 4.94C3.05 6.82 2 9.34 2 11.98C2 14.66 3.05 17.18 4.94 19.06C6.82 20.95 9.34 22 11.98 22ZM11.98 3.81C14.17 3.81 16.24 4.67 17.78 6.22C19.33 7.76 20.19 9.8 20.19 11.98C20.19 14.17 19.33 16.24 17.78 17.78C16.24 19.33 14.17 20.19 11.98 20.19C9.8 20.19 7.76 19.33 6.22 17.78C4.67 16.24 3.81 14.17 3.81 11.98C3.81 9.8 4.67 7.76 6.22 6.22C7.76 4.67 9.8 3.81 11.98 3.81ZM11.98 9.65C10.7 9.65 9.65 10.7 9.65 11.98C9.65 13.3 10.7 14.35 11.98 14.35C13.3 14.35 14.35 13.3 14.35 11.98C14.35 10.7 13.3 9.65 11.98 9.65Z',
    clue: 'M13.31 13.38C13.13 13.99 11.71 14.59 11.02 14.59C10.84 14.59 10.69 14.53 10.66 14.44C10.6 14.32 10.57 13.65 10.57 12.93C10.57 12 10.6 10.95 10.66 10.71C10.72 10.19 12.11 9.56 12.86 9.56C13.07 9.56 13.25 9.62 13.31 9.74C13.37 9.89 13.43 10.65 13.43 11.46C13.43 12.27 13.37 13.11 13.31 13.38ZM15.38 8.48C15.6 8.39 15.75 8.15 15.75 7.97V5.83C15.75 5.68 15.66 5.59 15.54 5.59C15.47 5.59 15.44 5.59 15.38 5.62C15.38 5.62 14.78 5.86 14.63 5.89C14.42 5.89 14.21 5.74 14.21 5.5V1.83C14.21 1.65 14.03 1.5 13.79 1.5C13.49 1.5 13.31 1.65 13.31 1.83V5.74C13.28 6.04 13.19 6.43 12.92 6.61C12.56 6.83 11.53 7.25 11.02 7.37C10.75 7.37 10.66 7.01 10.66 6.77V3.15C10.66 2.97 10.45 2.82 10.24 2.82C9.94 2.82 9.76 2.97 9.76 3.15V7.22C9.76 7.64 9.58 7.94 9.4 8.03C9.22 8.12 8.62 8.36 8.62 8.36C8.4 8.42 8.25 8.66 8.25 8.84V10.98C8.25 11.16 8.34 11.25 8.49 11.25C8.53 11.25 8.59 11.22 8.62 11.22C8.62 11.22 9.07 11.04 9.28 10.92C9.31 10.92 9.34 10.89 9.37 10.89C9.58 10.89 9.76 11.19 9.76 11.43V14.41C9.76 14.74 9.61 15.01 9.43 15.1C9.25 15.16 8.62 15.43 8.62 15.43C8.4 15.49 8.25 15.73 8.25 15.91V18.05C8.25 18.23 8.34 18.32 8.49 18.32C8.53 18.32 8.59 18.29 8.62 18.29C8.62 18.29 9.04 18.11 9.31 18.02C9.34 17.99 9.37 17.99 9.4 17.99C9.61 17.99 9.76 18.32 9.76 18.47V22.17C9.76 22.35 9.94 22.5 10.15 22.5C10.45 22.5 10.66 22.35 10.66 22.17V17.99C10.66 17.6 10.81 17.39 10.96 17.33L12.8 16.57C12.83 16.57 12.89 16.54 12.92 16.54C13.16 16.54 13.31 16.9 13.31 17.08V20.85C13.31 21.03 13.49 21.18 13.7 21.18C14.03 21.18 14.21 21.03 14.21 20.85V16.57C14.21 16.33 14.33 15.97 14.54 15.88C14.75 15.79 15.38 15.55 15.38 15.55C15.6 15.46 15.75 15.22 15.75 15.04V12.9C15.75 12.75 15.66 12.66 15.54 12.66C15.47 12.66 15.44 12.66 15.38 12.69L14.6 12.99C14.42 12.99 14.21 12.81 14.21 12.45V9.65C14.21 9.44 14.36 8.87 14.6 8.78Z',
    round: 'M18.74 6.79C17.26 6.79 16.07 7.46 16.07 8.89C16.07 9.94 16.78 10.61 17.79 10.61C19.17 10.61 19.22 9.51 20.23 9.51C21.04 9.51 21.8 10.52 21.8 11.76C21.8 13.82 20.37 14.82 18.7 14.82C17.17 14.82 15.59 13.53 13.53 11.23C11.19 8.65 9.08 6.83 5.97 6.83C2.82 6.83 1 9.23 1 12.29C1 15.73 3.2 17.21 5.26 17.21C6.74 17.21 7.93 16.54 7.93 15.11C7.93 14.06 7.22 13.39 6.21 13.39C4.83 13.39 4.78 14.49 3.77 14.49C2.96 14.49 2.2 13.48 2.2 12.24C2.2 10.18 3.63 9.18 5.3 9.18C6.83 9.18 8.41 10.47 10.47 12.77C12.81 15.35 14.92 17.17 18.03 17.17C21.18 17.17 23 14.77 23 11.71C23 8.27 20.8 6.79 18.74 6.79Z',
    guide: 'M21.18 11.4H18.81C18.61 7.66 15.83 4.66 12.61 4.4V1.84C12.61 1.58 12.39 1.5 12.13 1.5C11.87 1.5 11.65 1.58 11.65 1.84V4.4C8.43 4.66 5.67 7.64 5.45 11.4H2.82C2.54 11.4 2.46 11.62 2.46 11.88C2.46 12.14 2.54 12.36 2.82 12.36H5.45C5.67 16.08 8.43 19.1 11.65 19.36V22.14C11.65 22.42 11.87 22.5 12.13 22.5C12.39 22.5 12.61 22.42 12.61 22.14V19.36C15.83 19.1 18.61 16.08 18.81 12.36H21.18C21.46 12.36 21.54 12.14 21.54 11.88C21.54 11.62 21.46 11.4 21.18 11.4ZM15.53 11.4H12.61V5.52C15.39 5.76 15.53 8.18 15.53 11.4ZM11.65 5.52V11.4H8.83C8.83 8.18 8.83 5.76 11.65 5.52ZM8.83 12.36H11.65V18.4C9.09 18.11 8.85 15.42 8.83 12.36ZM12.61 18.4V12.36H15.53C15.47 15.4 15.09 18.11 12.61 18.4Z',
    folder: 'M11.98 20C14.12 20 16.14 19.16 17.65 17.65C19.16 16.14 20 14.12 20 11.98C20 9.88 19.16 7.86 17.65 6.35C16.14 4.84 14.12 4 11.98 4C9.88 4 7.86 4.84 6.35 6.35C4.84 7.86 4 9.88 4 11.98C4 14.12 4.84 16.14 6.35 17.65C7.86 19.16 9.88 20 11.98 20ZM11.98 5.45C13.73 5.45 15.39 6.14 16.63 7.37C17.86 8.61 18.55 10.24 18.55 11.98C18.55 13.73 17.86 15.39 16.63 16.63C15.39 17.86 13.73 18.55 11.98 18.55C10.24 18.55 8.61 17.86 7.37 16.63C6.14 15.39 5.45 13.73 5.45 11.98C5.45 10.24 6.14 8.61 7.37 7.37C8.61 6.14 10.24 5.45 11.98 5.45Z',
    doc: 'M10.47 10.83C10.47 10.37 12.46 9.53 13.24 9.53C13.43 9.53 13.53 9.56 13.53 9.69V13.04C13.53 13.63 11.67 14.38 10.86 14.38C10.63 14.38 10.47 14.31 10.47 14.18ZM13.86 6.21C13.79 6.21 13.76 6.24 13.72 6.24C13.72 6.24 11.64 6.99 10.8 6.99C10.6 6.99 10.47 6.96 10.47 6.83V1.39C10.47 1.16 10.28 1 10.08 1H9.66C9.43 1 9.27 1.16 9.27 1.39V18.15C9.27 18.35 9.36 18.44 9.53 18.44C9.56 18.44 9.62 18.41 9.66 18.41C9.66 18.41 9.72 18.41 9.75 18.38C10.21 18.18 12.03 17.4 12.98 17.4C13.3 17.4 13.53 17.5 13.53 17.76V22.61C13.53 22.84 13.69 23 13.92 23H14.34C14.54 23 14.73 22.84 14.73 22.61V6.27C14.73 6.11 14.6 6.01 14.47 6.01C14.44 6.01 14.38 6.01 14.34 6.04Z',
    music: 'M13.84 2.12C14.29 2.12 14.66 2.49 14.66 3.24C14.66 4.18 14.21 5.06 13.14 6.12C12.92 6.34 12.59 6.66 12.28 6.93C12.18 7.01 12.13 7 12.1 6.82C12.05 6.46 12.02 6 12.02 5.56C12.02 3.43 13 2.12 13.84 2.12ZM13.29 13.6C13.26 13.44 13.28 13.39 13.44 13.41C14.55 13.5 15.46 14.43 15.46 15.64C15.46 16.5 14.95 17.19 14.18 17.58C14.02 17.66 13.99 17.66 13.96 17.49ZM12.35 11.43C12.39 11.69 12.39 11.67 12.14 11.75C10.94 12.16 10.16 13.24 10.16 14.41C10.16 15.64 10.8 16.51 11.73 16.82C11.84 16.87 12.01 16.91 12.1 16.91C12.21 16.91 12.27 16.84 12.27 16.76C12.27 16.66 12.16 16.62 12.06 16.58C11.49 16.33 11.08 15.74 11.08 15.12C11.08 14.34 11.61 13.75 12.44 13.52C12.66 13.46 12.69 13.48 12.72 13.63L13.4 17.7C13.43 17.85 13.41 17.85 13.21 17.89C12.99 17.93 12.72 17.96 12.44 17.96C10.05 17.96 8.51 16.63 8.51 14.73C8.51 13.93 8.64 12.85 9.78 11.56C10.6 10.65 11.23 10.14 11.87 9.62C12.01 9.51 12.03 9.53 12.06 9.68ZM12.55 9.33C12.53 9.17 12.55 9.16 12.64 9.08C12.85 8.87 13.14 8.58 13.4 8.3C14.55 7.04 15.23 5.41 15.23 3.87C15.23 2.68 14.9 1.5 14.34 0.68C14.14 0.38 13.78 0 13.63 0C13.44 0 13.02 0.36 12.74 0.66C11.73 1.78 11.41 3.49 11.41 4.91C11.41 5.7 11.5 6.59 11.6 7.15C11.62 7.31 11.64 7.34 11.47 7.48C10.6 8.2 9.66 9.03 8.95 9.91C8 11.08 7.41 12.36 7.41 13.82C7.41 16.2 9.04 18.45 12.39 18.45C12.7 18.45 13.06 18.42 13.33 18.37C13.48 18.34 13.51 18.33 13.54 18.49C13.7 19.41 13.91 20.6 13.91 21.24C13.91 23.26 12.54 23.51 11.73 23.51C11 23.51 10.64 23.29 10.64 23.11C10.64 23.02 10.76 22.97 11.08 22.88C11.5 22.76 11.99 22.39 11.99 21.59C11.99 20.84 11.51 20.2 10.68 20.2C9.77 20.2 9.22 20.92 9.22 21.77C9.22 22.66 9.75 24 11.82 24C12.73 24 14.51 23.59 14.51 21.27C14.51 20.49 14.26 19.19 14.11 18.34C14.08 18.18 14.1 18.19 14.29 18.11C15.67 17.56 16.59 16.4 16.59 14.86C16.59 13.11 15.3 11.56 13.29 11.56C12.94 11.56 12.94 11.56 12.9 11.32Z',
    opera: 'M5.51 2.06C5.23 2.06 5.09 2.2 5.09 2.47V21.53C5.09 21.8 5.23 21.94 5.51 21.94H7.21C7.48 21.94 7.62 21.8 7.62 21.53V2.47C7.62 2.2 7.48 2.06 7.21 2.06ZM9.64 2.47C9.64 2.2 9.5 2.06 9.22 2.06H9.2C8.93 2.06 8.79 2.2 8.79 2.47V21.53C8.79 21.8 8.93 21.94 9.2 21.94H9.22C9.5 21.94 9.64 21.8 9.64 21.53V12.87C9.64 12.71 9.74 12.73 9.82 12.75C10.33 12.89 11.16 13.4 11.58 15.64C11.63 15.95 11.75 16.13 11.95 16.13C12.17 16.13 12.27 15.93 12.37 15.6C12.62 14.73 13.08 13.76 14.48 13.76C15.76 13.76 16.12 15.02 16.12 17.61C16.12 20.2 15.67 21.37 14.03 21.37C13.59 21.37 13.2 21.31 12.88 21.21C12.54 21.11 12.35 20.97 12.35 20.83C12.35 20.74 12.66 20.62 12.88 20.54C13.27 20.4 13.67 20 13.67 19.25C13.67 18.38 13.1 17.89 12.33 17.89C11.48 17.89 10.8 18.46 10.8 19.51C10.8 20.75 11.89 22 14.24 22C17.48 22 18.91 19.73 18.91 17.67C18.91 14.94 17.41 13.05 14.78 13.05C14.2 13.05 13.83 13.15 13.57 13.23C13.37 13.28 13.18 13.32 13 13.21C12.72 13.03 12.29 12.4 12.29 12C12.29 11.6 12.72 10.97 13 10.79C13.18 10.68 13.37 10.72 13.57 10.77C13.83 10.85 14.2 10.95 14.78 10.95C17.41 10.95 18.91 9.06 18.91 6.33C18.91 4.27 17.48 2 14.24 2C11.89 2 10.8 3.25 10.8 4.49C10.8 5.54 11.48 6.11 12.33 6.11C13.1 6.11 13.67 5.62 13.67 4.75C13.67 4 13.27 3.6 12.88 3.46C12.66 3.38 12.35 3.26 12.35 3.17C12.35 3.03 12.54 2.89 12.88 2.79C13.2 2.69 13.59 2.63 14.03 2.63C15.67 2.63 16.12 3.8 16.12 6.39C16.12 8.98 15.76 10.24 14.48 10.24C13.08 10.24 12.62 9.27 12.37 8.4C12.27 8.07 12.17 7.87 11.95 7.87C11.75 7.87 11.63 8.05 11.58 8.36C11.16 10.6 10.33 11.11 9.82 11.25C9.74 11.27 9.64 11.29 9.64 11.13Z',
    pen: 'M10.04 12.2 7.34 8.86C7.13 8.59 6.95 8.34 6.4 8.28C6.19 8.28 6.01 8.34 5.73 8.56C4.34 10.07 2.85 11.8 1.33 13.5C1.18 13.68 1 13.9 1 14.2C1 14.38 1.15 14.5 1.61 14.5C1.88 14.5 2.15 14.41 2.49 14.11L4.34 12.47C4.43 12.38 4.55 12.35 4.67 12.35C4.82 12.35 4.94 12.47 5.16 12.71C5.28 12.86 7.52 15.2 7.77 15.5C7.89 15.66 8.13 15.72 8.37 15.72C8.62 15.72 8.83 15.66 8.95 15.57L12.23 12.59C12.44 12.41 12.59 12.35 12.68 12.35C12.83 12.35 12.93 12.47 13.17 12.71C13.32 12.86 15.54 15.2 15.81 15.5C15.93 15.66 16.17 15.72 16.42 15.72C16.66 15.72 16.87 15.66 16.99 15.57C17.2 15.38 22.18 9.98 22.58 9.53C22.76 9.28 23 8.95 23 8.83C23 8.74 22.94 8.62 22.82 8.53C22.61 8.37 22.39 8.28 22.18 8.28C22 8.28 21.82 8.37 21.63 8.5C21.3 8.77 19.21 11.41 18.87 11.74C18.63 11.95 18.45 12.05 18.3 12.05C18.08 12.05 17.93 11.89 17.78 11.74C17.51 11.47 15.5 9.01 15.2 8.74C14.96 8.5 14.72 8.31 14.5 8.31C14.23 8.31 14.05 8.34 13.78 8.56C13.5 8.8 13.29 9.07 13.08 9.31C12.23 10.26 11.32 11.23 10.35 12.2C10.26 12.32 10.13 12.32 10.04 12.2Z',
    note: 'M11.93 9.88C19.71 9.88 21.28 15.65 21.65 17.04C21.68 17.15 21.68 17.26 21.72 17.3C21.98 17.81 22.12 18.07 22.49 18.07C22.82 18.07 23 17.92 23 17.55C23 17.45 23 17.34 22.96 17.19C20.7 6.01 13.06 5.93 12 5.93C10.83 5.93 3.27 6.01 1.04 17.19C1 17.34 1 17.48 1 17.59C1 17.96 1.18 18.07 1.48 18.07C1.8 18.07 1.99 17.81 2.21 17.3C2.24 17.26 2.28 17.12 2.32 16.97C2.75 15.47 4.4 9.88 11.93 9.88ZM13.97 16.06C13.97 15 13.06 14.08 11.96 14.08C10.9 14.08 9.99 15 9.99 16.06C9.99 17.15 10.9 18.07 11.96 18.07C13.06 18.07 13.97 17.15 13.97 16.06Z',
    translate: 'M12.22 3.94C12.06 3.94 11.82 4.02 11.7 4.06L9.72 4.7C9.36 4.83 9.2 4.95 9.04 5.35L7.59 8.9C7.43 9.3 7.38 9.38 7.26 9.38C7.1 9.38 6.86 9.18 6.5 9.02C5.93 8.78 5.41 8.65 4.81 8.65C2.91 8.65 1.5 9.78 1.5 11.48C1.5 12.73 2.35 13.77 4.16 13.77C4.64 13.77 5.17 13.69 5.41 13.69C5.49 13.69 5.53 13.73 5.53 13.81C5.53 13.89 5.49 14.02 5.41 14.22L4.97 15.31C4.52 16.39 4.2 17.2 4.2 18.05C4.2 19.17 4.97 20.06 6.5 20.06C8.59 20.06 10.61 18.37 10.61 15.39C10.61 14.42 10.45 13.53 10.09 12.64C10 12.44 9.96 12.36 9.96 12.24C9.96 12 10.21 11.8 10.85 11.44L11.09 11.31C12.5 10.47 13.47 9.9 14.24 9.9C14.6 9.9 14.76 10.02 14.76 10.51C14.76 10.91 14.64 11.4 14.52 11.68L11.58 18.97C11.5 19.17 11.46 19.3 11.46 19.42C11.46 19.58 11.58 19.66 11.9 19.66H13.87C14.24 19.66 14.36 19.58 14.52 19.17L17.14 12.64C17.66 11.31 18.95 9.82 19.84 9.82C20.08 9.82 20.24 9.9 20.24 10.07C20.24 10.43 19.36 10.55 19.36 11.68C19.36 12.48 19.96 12.97 20.81 12.97C21.77 12.97 22.5 12.16 22.5 10.75C22.5 9.58 21.9 8.61 20.4 8.61C19.36 8.61 18.51 9.18 17.9 9.86C17.54 10.27 17.5 10.43 17.34 10.43C17.14 10.43 17.3 10.15 16.98 9.54C16.7 9.02 16.09 8.65 15.2 8.65C13.59 8.65 12.06 9.46 11.21 9.9C10.69 10.19 10.45 10.35 10.25 10.35C10.17 10.35 10.13 10.31 10.13 10.23C10.13 10.07 10.25 9.82 10.33 9.62L12.34 4.62C12.42 4.42 12.46 4.3 12.46 4.18C12.46 4.02 12.38 3.94 12.22 3.94ZM4.81 9.58C5.29 9.58 5.89 9.74 6.34 9.98C6.7 10.19 6.86 10.35 6.86 10.55C6.86 10.67 6.78 10.87 6.7 11.07L6.54 11.48C6.34 12 6.18 12.12 5.65 12.24C5.13 12.36 4.64 12.44 4.24 12.44C2.91 12.44 2.59 11.8 2.59 11.23C2.59 10.51 3.19 9.58 4.81 9.58ZM9.12 12.93C9.24 12.93 9.24 13.05 9.32 13.25C9.64 13.98 9.68 14.7 9.68 15.43C9.68 17.2 8.59 18.81 7.43 18.81C7.1 18.81 6.98 18.61 6.98 18.33C6.98 18.01 7.14 17.48 7.3 17.08C7.3 17.04 7.34 17.04 8.88 13.21C8.96 13.01 9 12.93 9.12 12.93Z',
    clip: 'M6.46 21C6.87 21 7.2 20.76 7.34 20.36L13.05 4.25C13.08 4.15 13.08 4.05 13.08 3.95C13.08 3.57 12.84 3.2 12.47 3.07C12.37 3.03 12.24 3 12.14 3C11.73 3 11.39 3.24 11.26 3.64L5.58 19.75C5.55 19.85 5.52 19.99 5.52 20.09C5.52 20.46 5.75 20.8 6.16 20.93C6.26 21 6.36 21 6.46 21ZM12.74 20.36 18.45 4.25C18.48 4.15 18.48 4.05 18.48 3.95C18.48 3.57 18.25 3.2 17.88 3.07C17.77 3.03 17.64 3 17.54 3C17.13 3 16.8 3.24 16.66 3.64L10.95 19.75C10.92 19.85 10.92 19.95 10.92 20.05C10.92 20.43 11.16 20.8 11.56 20.93C11.66 21 11.76 21 11.86 21C12.24 21 12.61 20.76 12.74 20.36Z',
    disc: 'M11.98 21.5C14.52 21.5 16.92 20.5 18.71 18.71C20.5 16.92 21.5 14.52 21.5 11.98C21.5 9.48 20.5 7.08 18.71 5.29C16.92 3.5 14.52 2.5 11.98 2.5C9.48 2.5 7.08 3.5 5.29 5.29C3.5 7.08 2.5 9.48 2.5 11.98C2.5 14.52 3.5 16.92 5.29 18.71C7.08 20.5 9.48 21.5 11.98 21.5ZM11.98 4.22C14.06 4.22 16.03 5.04 17.49 6.51C18.96 7.97 19.78 9.91 19.78 11.98C19.78 14.06 18.96 16.03 17.49 17.49C16.03 18.96 14.06 19.78 11.98 19.78C9.91 19.78 7.97 18.96 6.51 17.49C5.04 16.03 4.22 14.06 4.22 11.98C4.22 9.91 5.04 7.97 6.51 6.51C7.97 5.04 9.91 4.22 11.98 4.22ZM11.98 9.76C10.77 9.76 9.76 10.77 9.76 11.98C9.76 13.23 10.77 14.24 11.98 14.24C13.23 14.24 14.24 13.23 14.24 11.98C14.24 10.77 13.23 9.76 11.98 9.76Z',
    region: ['M3 8V4h5M16 4h5v4M21 16v4h-5M8 20H3v-4','M7 9h10v6H7z'],
    image: ['M3 4h18v16H3zM3 16l4.7-4.7 4.3 4.1 3-3 6 5.8','M14.2 8.3a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z'],
    prev: ['M20 12H4M10 5.7 3.7 12l6.3 6.3'],
    next: ['M4 12h16M14 5.7l6.3 6.3-6.3 6.3'],
    save: ['M19.9 11a8.5 8.5 0 1 1-5-6.8','M8 11.8l3.2 3.3 9.2-10'],
    export: ['M4 14v6h16v-6','M12 15V3M7.7 7.4 12 3l4.3 4.4'],
    focus: ['M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5','M8 12h8'],
    cite: 'M11.73 4.5C9.14 4.5 7.45 6.19 7.45 8.3C7.45 10.34 8.84 11.67 10.83 11.67C12.33 11.67 12.51 12.93 12.51 12.93C12.57 13.17 12.63 13.36 12.63 13.6C12.63 14.44 12.21 15.22 11.67 15.95C10.64 17.27 9.08 18.17 8.96 18.3C8.72 18.42 8.48 18.54 8.48 18.84C8.48 18.9 8.54 18.96 8.54 19.02C8.6 19.38 8.78 19.5 8.96 19.5C10.95 19.5 14.02 16.85 14.98 15.34C16.19 13.48 16.55 11.37 16.55 9.62V9.2C16.55 7.45 15.83 6.25 14.86 5.52C13.96 4.86 12.81 4.5 11.73 4.5Z'
  };
  const templates = new Map();
  function glyph(name) {
    if (!templates.has(name)) {
      const svg = document.createElementNS(NS,'svg');
      Object.entries({viewBox:'0 0 24 24',width:'16',height:'16',class:'mw-glyph mw-'+name,
        'aria-hidden':'true',focusable:'false',fill:'none',stroke:'currentColor',
        'stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round'
      }).forEach(([k,v])=>svg.setAttribute(k,v));
      if(typeof paths[name]==='string'){ // 记谱符号，取自 Bravura（SIL OFL）
        const path=document.createElementNS(NS,'path');path.setAttribute('d',paths[name]);svg.append(path);
        svg.setAttribute('fill','currentColor');svg.setAttribute('stroke','none');svg.classList.add('mw-smufl')
      } else paths[name].forEach(d=>{
        const path=document.createElementNS(NS,'path');
        path.setAttribute('d',d); path.setAttribute('pathLength','1'); svg.append(path);
      });
      templates.set(name,svg);
    }
    return templates.get(name).cloneNode(true);
  }
  window.wbGlyph=glyph;
  function add(el,name,end=false) {
    if (!name || !el || el.querySelector(':scope > .mw-glyph')) return;
    if (end) el.append(glyph(name)); else el.prepend(glyph(name));
  }
  const icons={home:'progress',adv:'search',nav:'shelf',paper:'doc',opera:'opera',chapters:'guide',roundtable:'round',masters:'disc'};
  const filters={'格洛夫词条':'guide','MGG 词条':'guide','意大利百科':'guide','有中译':'translate','有批注':'note','我的笔记':'pen','Zotero':'shelf'};
  const types={'总谱':'music','缩谱':'music','手稿':'pen','著作':'guide','工具书':'guide','笔记':'note'};
  function tree(el) {
    const active=new URLSearchParams(location.hash.split('?')[1]||'');
    for(const row of el.querySelectorAll('.branch')) {
      const p=new URLSearchParams(row.hash.split('?')[1]||'');
      const kind=p.get('kind'), filter=p.get('filter');
      const token=kind ? types[kind]||'doc' : filter? filters[filter]||'doc' : p.has('region')?'folder':({'一手':'first','二手':'second','线索':'clue'})[p.get('level')]||(p.has('level')?'folder':'shelf');
      add(row,token);
      if (token==='folder' && [...p].every(([k,v])=>active.get(k)===v)) row.classList.add('mw-open');
    }
  }
  let lastBook='',lastPage=0;
  function reader(el) {
    const field=el.querySelector('.turn input');
    if (!field) return;
    const page=Number(field.value), max=Number(field.max), min=Number(field.min);
    const key=location.hash.split('?')[0]+'@'+(el.querySelector('select[aria-label="手稿分册"]')?.value||'');
    const strip=el.querySelector('.strip');
    if (max>=min && strip) strip.style.setProperty('--mw-pos',100*(page-min+1)/(max-min+1)+'%');
    if(lastBook===key && lastPage!==page) el.dataset.mwPage=lastPage<page?'next':'prev';
    lastBook=key;lastPage=page;
    add(el.querySelector('.turn [aria-label="上一页"]'),'prev');
    add(el.querySelector('.turn [aria-label="下一页"]'),'next',true);
    const buttons=el.querySelectorAll('.controls > button');
    ['image','doc','region'].forEach((t,i)=>add(buttons[i],t));
    for(const b of el.querySelectorAll('.rd-title > button')) titleIcon(b);
    tabs(el.querySelector('.side-tabs'));
  }
  function titleIcon(b) {
    if(b.textContent==='引用') add(b,'cite');
    if(b.textContent.endsWith('专注')) add(b,'focus');
  }
  function tabs(el) {
    if (!el) return;
    const buttons=el.querySelectorAll('button');
    for(const b of buttons)add(b,{'中':'translate','笔':'note','附':'clip'}[b.textContent.trim()[0]]||'pen');
  }
  const timers = new WeakMap();
  function writing(field) {
    const box=field.closest('.memo,#jot-sec');
    if(!box)return;
    clearTimeout(timers.get(box));
    box.classList.add('mw-writing');
    timers.set(box,setTimeout(()=>{
      box.classList.remove('mw-writing');
      if(!box.isConnected)return;
      const text=box.querySelector('.edit-controls small,.jot-status');
      if(text && /^已.*保存/.test(text.textContent))add(text,'save');
    },360));
  }
  function bind() {
    document.querySelectorAll('a[data-nav]').forEach(a=>add(a,icons[a.dataset.nav]));
    add(document.getElementById('mount'),'folder');
    add(document.getElementById('backup'),'export');
    const lib=document.querySelector('.lib-tree'), rd=document.querySelector('.reader');
    if(lib) tree(lib); if(rd) reader(rd);
  }
  bind();
  document.addEventListener('input',e=>{
    if(e.target.matches('#jot,.memo textarea,.memo .rich-ed')) writing(e.target);
  });
  // Ignore text and drawing layers. Only rebuild icons in replaced navigation or toolbars.
  new MutationObserver(records=>{
    for(const change of records) {
      const el=change.target;
      if(!(el instanceof HTMLElement) || !el.isConnected)continue;
      if(el.id==='v-other') {
        const lib=el.querySelector('.lib-tree');
        if(lib)tree(lib);
        if(!el.querySelector('.reader')) lastBook='';
      } else if(el.classList.contains('reader')) reader(el);
      else if(el.classList.contains('side-tabs')) tabs(el);
      else if(el.id==='mount') add(el,'folder');
      else if(el.tagName==='BUTTON' && el.parentElement?.classList.contains('rd-title'))titleIcon(el);
    }
  }).observe(root,{childList:true,subtree:true});
})();
/* 听谱室：所有互动听谱对话框共用的版面（listen/room.js），加到页面上即自动换装 */
import('./listen/room.js?v=room12').then(m=>m.watch()).catch(()=>{});
