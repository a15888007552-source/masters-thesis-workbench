/* Duet v4 · 导航与版式，接入站内阅读 */
(function(){
'use strict';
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
  if (seg[0] === 'doc' && seg[1]) return { name: 'doc', key: 'nav', id: safeDecode(seg[1]), P };
  if (seg[0] === 'help'||seg[0]==='data') return { name: 'data', key: 'chapters', P };
  if(seg[0]==='opera')return {name:'opera',key:'opera',P};
  if(seg[0]==='roundtable')return {name:'roundtable',key:'roundtable',P};
  if(seg[0]==='chapters')return {name:'chapters',key:'chapters',P};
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
function route(){
  if(door18?.open)return;
  const r=parse(),key=r.name==='doc'?'doc:'+r.id+':'+(r.P.get('v')||''):location.hash.replace(/[?&]edit=1/,'');
  const go=prevView&&key!==prevView&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  prevView=key;
  if(go){document.documentElement.dataset.vt=r.name;document.startViewTransition(routeNow).finished.catch(()=>{}).finally(()=>delete document.documentElement.dataset.vt)}else routeNow()
}
function routeNow() {
  if(door18?.open)return;
  clearReader(); const r = parse();if(r.name!=='doc'){pendingLink57=null;carryZh=null;}if(['nav','search','chapters'].includes(r.name))lastShelf=location.hash;
  document.body.classList.toggle('with-table',r.name==='roundtable');contextRT(r);
  movePill(r.key, first);if(r.name==='roundtable')nav.querySelector('[data-nav=roundtable]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  const show = r.name === 'home' ? views.home : views.other;
  const hide = show === views.home ? views.other : views.home;
  if (show === views.home) views.other.replaceChildren();
  if (show === views.other) {
    const fn = { adv: viewAdv, search: viewSearch, nav: viewNav, doc: viewDoc, chapters:viewChapters, opera:viewStage76, roundtable:viewRT, data:viewData }[r.name] || view404;
    views.other.replaceChildren(fn(r));
  }
  hide.hidden = true; show.hidden = false;
  show.classList.toggle('wb-in',r.name!=='doc'&&r.name!=='nav');
  if (show === views.home && !first && window.dashboardEnter) window.dashboardEnter(dash);
  if (!first) window.scrollTo({ top: 0, behavior: 'instant' });
  checkRemoteLock18();
  document.title = ({ home: '工作台', adv: '文献检索', search: '检索结果', nav: '文献导航', doc: '阅读', chapters: '论文章节', opera:'歌剧分场', roundtable:'伙伴交流台', data:'资料管理' }[r.name] || '没有这个页面') + ' · 硕士论文工作台';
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
let lastShelf='',pack=null, docs=[];
const byId=id=>docs.find(x=>x.id===id)||(id==='tagebuch'?window.CATALOG.find(d=>d.id===id):null);
const versions=x=>x.versions||[];
const vals=x=>[...new Set(x.filter(Boolean))];
function blob(key){return pack?.view?.source(key)||null}
function content(v){
 if(!cachedContent.has(v))cachedContent.set(v,readContent(v).catch(err=>{cachedContent.delete(v);throw err}));
 return cachedContent.get(v)
}
async function readContent(v){if(v.inline)return v.inline;if(v.publicText)return window.EDITION;if(!v.content)return {pages:[],notes:[]};if(pack?.online)return pack.view.read(v.content);let b=blob(v.content);if(!b)return {pages:[],notes:[]};return JSON.parse(await b.text())}
const selectFile=()=>{let f=$('#localfile');f.value='';f.click()};
async function detach(){
 if(!confirm('清除这个浏览器中的阅读缓存？书库和新增笔记会保留。'))return;
 if('caches'in window)await caches.delete(cipherCache24).catch(()=>{});resetPDF24();
 clearAssets24();pack?.view?.close();sync24?.stop();sync24=null;await removeExtras();await forgetView();
 for(const k of Object.keys(localStorage))if(k.startsWith('thesis:resume:'))localStorage.removeItem(k);pack=null;lastShelf='';$('#localfile').value='';$('#wb-quick input').value='';$('#jot').value=read('thesis:v1:jot','');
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
 for(let [k,v] of Object.entries(j.data||{})){
  if(!k.startsWith('thesis:v1:'))continue;
  if(k==='thesis:v1:project'&&v?.progress?.title&&Array.isArray(v.parts)&&v.parts.every(p=>typeof p?.title==='string'&&typeof p?.id==='string')){
   save(k,v);continue
  }
  if(k==='thesis:v1:outline'&&Array.isArray(v)&&v.every(c=>typeof c?.title==='string'&&typeof c?.id==='string')){
   let old=read(k,[]);save(k,old.concat(v.filter(c=>!old.some(x=>x.id===c.id))));continue
  }
  if(k.startsWith('thesis:v1:chapter:')&&typeof v?.text==='string'&&Array.isArray(v?.cards)){
   const prior=read(k,{text:'',cards:[]});
   if(v.sections)prior.sections={...v.sections,...(prior.sections||{})};
   if(v.text&&!prior.text.includes(v.text))prior.text=[prior.text,v.text].filter(Boolean).join('\n\n');
   for(let x of v.cards)if(x&&typeof x.doc==='string'&&typeof x.key==='string'&&!prior.cards.some(p=>p.key===x.key&&(x.seed||p.text===x.text)))prior.cards.push(x);
   save(k,prior);continue
  }
  if(k.startsWith('thesis:v1:booknote:')&&typeof v?.text==='string'){
   const prior=read(k,{text:'',updated:0});
   if(v.text&&!prior.text.includes(v.text))save(k,{text:[prior.text,v.text].filter(Boolean).join('\n\n'),updated:Math.max(+prior.updated||0,+v.updated||0,Date.now())});
   continue
  }
  if(k==='thesis:v1:rank60'&&v&&typeof v==='object'&&!Array.isArray(v)){
   const prior=read(k,{});let changed=false;
   for(const [id,rk] of Object.entries(v))if(RANKS60.includes(rk)&&!(id in prior)){prior[id]=rk;changed=true}
   if(changed)save(k,prior);continue
  }
  if(k==='thesis:v1:jot'&&typeof v==='string'){let w=read(k,'');if(!w.includes(v))save(k,[w,v].filter(Boolean).join('\n'));$('#jot').value=read(k,'')}
  else if(Array.isArray(v)){let old=read(k,[]);save(k,old.concat(v.filter(n=>n&&(typeof n.body==='string'||n.hidden===true)&&!old.some(m=>JSON.stringify(m)===JSON.stringify(n)))))}
 }setLibrary();route();message('章节和笔记已保存。')
}
let jotTimer=0;
const pendingFlushes=new Set();
const flushAllPending=()=>{for(const fn of [...pendingFlushes])try{fn()}catch{}};
const flushJot=val=>{clearTimeout(jotTimer);jotTimer=0;$('.jot-status').textContent=save('thesis:v1:jot',val)?cloudStatus():'未保存'};
async function start(){
 bindDashboardJumps(dash);
 $('#localfile').onchange=async e=>{
  const files=[...e.target.files].sort((a,b)=>(a.name.endsWith('.wbr')?-a.size:-1e12)-(b.name.endsWith('.wbr')?-b.size:-1e12));
  for(const file of files){
  try{if(pack?.online&&!file.name.endsWith('.json'))throw Error();if(file.name.endsWith('.wbr')){await installReading(file);continue}if(file.size>50000000)throw Error();let raw=await file.arrayBuffer(),j=JSON.parse(decoded(raw));if(pack?.online&&j.format!=='thesis-notes-v1')throw Error();if(j.format==='wb-session-1'){await loadView(j,raw);continue}if(j.format!=='thesis-notes-v1')throw Error();importNotes(j);}catch{message('请选择有效的工作台笔记或阅读资料。');return}}
 };
 $('#mount').onclick=()=>location.hash='#/nav?filter='+encodeURIComponent('我的笔记');$('#backup').onclick=backup;
 $('#jot').value=read('thesis:v1:jot','');
 pendingFlushes.add(()=>{const el=$('#jot');if(el&&(jotTimer||el.value!==read('thesis:v1:jot','')))flushJot(el.value)});
 $('#jot').oninput=e=>{if(e.isComposing)return;clearTimeout(jotTimer);$('.jot-status').textContent='待保存';jotTimer=setTimeout(()=>flushJot(e.target.value),300)};
 $('#jot').oncompositionend=e=>flushJot(e.target.value);
 $('#jot').onblur=e=>{if(jotTimer||e.target.value!==read('thesis:v1:jot',''))flushJot(e.target.value)};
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
   if(pack?.view.scanKey(key))continue;
   try{await savedURL(url)}catch{}
  }
 };
 setTimeout(()=>{job();job()},480)
}
function lead(d){
 if(!d||location.hash.startsWith('#/doc/'))return;
 const last=resumeLink(d),v=d.versions[(last.v||1)-1];if(!v)return;
 if(v.content)content(v).catch(()=>{});pack?.view?.prime?.(v);
 if(v.publicText||v.scan)scanImage(v,last.p||v.default||(d.id==='a298'?5:v.start||1),null,'high').catch(()=>{});
 else if(v.file&&blob(v.file)?.type==='application/pdf')import('./pdf.min.mjs').catch(()=>{})
}
let intent;
document.addEventListener('pointerover',e=>{
 const a=e.target.closest('a[href^="#/doc/"]');if(!a||a.contains(e.relatedTarget))return;
 clearTimeout(intent);intent=setTimeout(()=>{if(a.matches(':hover'))lead(byId(safeDecode(a.hash.split('/')[2].split('?')[0])))},65)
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
 const a=await base;
 if(a.paired87)return a;
 let timer;
 try{
  const linked=await Promise.race([job,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),6000)})]);
  if(linked)return linked
 }catch{}finally{clearTimeout(timer)}
 // Do not mutate the currently open page when a late request finally completes.
 return {...a,pages:(a.pages||[]).map(p=>({...p})),retry87:true}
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
  online:()=>pack===session&&navigator.onLine,
  busy:()=>!!document.querySelector('dialog[open],.inkpop')||!!document.activeElement?.closest('textarea,input,[contenteditable]')||Date.now()-lastWrite24<3000,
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
   if(changed.includes('thesis:v1:jot')){
    const node=$('#jot');if(node)node.value=read('thesis:v1:jot','')
   }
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
window.addEventListener('storage',e=>{if(e.key?.startsWith('thesis:v1:'))sync24?.wake()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync24?.wake();checkRemoteLock18()}else{flushAllPending();sync24?.flush()}});
window.addEventListener('pagehide',()=>{flushAllPending();sync24?.flush()});


const session18='wb:library:session:18';
const bytes18=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
const encode18=s=>new TextEncoder().encode(s);
const decode18=s=>new TextDecoder().decode(s);
const key18=b=>crypto.subtle.importKey('raw',b,'AES-GCM',false,['decrypt']);
const open18=(key,b,label='payload')=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:encode18('thesis18:'+label),tagLength:128},key,b.slice(12));
let door18=null,online18=false,loadedLockSig18='',lastLockCheck18=0;
const lockSig18=lk=>lk?JSON.stringify([lk.catalog||'',(lk.shelf||'').slice(0,32),(lk.supplement53||'').slice(0,32),(lk.pairs87||'').slice(0,32),lk.notes24?1:0]):'';
function checkRemoteLock18(){
 if(!online18||!loadedLockSig18||location.hostname==='127.0.0.1')return;
 const now=Date.now();if(now-lastLockCheck18<25000)return;
 lastLockCheck18=now;
 lockInfo18().then(lk=>{
  const sig=lockSig18(lk);
  if(sig&&sig!==loadedLockSig18){
   const m=$('#msg');
   if(m){m.hidden=false;m.replaceChildren('书库或译文已更新 · ',h('button',{type:'button',style:'border:0;background:transparent;color:inherit;text-decoration:underline;cursor:pointer;font:inherit;padding:0',onclick:()=>location.reload()},'点击立即刷新载入最新版'));clearTimeout(msgTimer)}
  }
 }).catch(()=>{})
}
async function lockInfo18(){
 const r=await fetch('vault/lock.json?v=87&_='+Date.now(),{credentials:'omit',cache:'no-store',redirect:'error'});
 if(!r.ok)throw Error('network');
 const obj=await r.json();if(obj.format!==18||obj.rounds!==600000)throw Error('network');return obj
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
 async function load(hash){
  book=await jsonBlock('c',hash);
  if(location.hostname!=='127.0.0.1')background24(book,()=>closed);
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
 function prime(v){if(v.segments54)return;
  const row=book.files[v.file];
  if(!row)return;
  const [,type,parts]=row;
  if(type==='application/pdf')for(const h of new Set(row[0]<=6291456?parts:[parts[0],parts.at(-1)]))payload('p',h).catch(()=>{})
 }
 let pairIndex87=Object.create(null);
 function register87(table){
  for(const [k,row]of Object.entries(table)){
   if(Array.isArray(row)&&book.texts[k]===row[0]&&/^[0-9a-f]{64}$/.test(row[1]))pairIndex87[k]=row
  }
 }
 const pairs87=async k=>{
  const [hash,id]=pairIndex87[k]||[];
  if(!id||hash!==book.texts[k])throw Error('stale link index');
  const data=await jsonBlock('t',id);
  if(data.hash!==hash||data.key!==k||!data.pages)throw Error('wrong link index');
  return data.pages
 };
 return {load,source,prime,register87,pairs87,hasPairs87:k=>!!pairIndex87[k],addsText87:k=>!!pairIndex87[k]?.[2],read:async(k)=>(await textBlock(k))[k],scanKey:()=>null,close:()=>{closed=true;reads.clear();sheets.clear();sources.clear();covers=book=key=null}}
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
 const panel=h('dialog',{class:'library-door','aria-labelledby':'key-title'});door18=panel;
 const input=h('input',{type:'password',id:'wb-pass',autocapitalize:'none',autocomplete:'current-password',required:true,placeholder:'输入密码或 AI 密钥','aria-label':'工作台密码'});
 const see=btn('显示',()=>{let hidden=input.type==='password';input.type=hidden?'text':'password';see.textContent=hidden?'隐藏':'显示';input.focus()});
 const go=h('button',{type:'submit',class:'wb-btn enter-library'},'进入工作台');
 const line=h('div',{role:'status',class:'door-message'},'');
 const other=btn('浏览公开原典',()=>{panel.close();panel.remove();door18=null;setLibrary();route()});
 const form=h('form',{method:'dialog'},h('div',{class:'door-top'},icon('db-i-books'),'文献与研究笔记'),h('h1',{id:'key-title'},'硕士论文工作台'),h('p',{},'文献书库　／　原文对读　／　论文章节'),h('label',{for:'wb-pass'},'访问密码'),h('div',{class:'secret-field'},input,see),line,go,other);
 panel.append(form);document.body.append(panel);panel.oncancel=e=>e.preventDefault();if(!full&&!device&&!cached)panel.showModal();
 let busy=false;
 async function enter(value,viaSession=false){
  if(busy||!value)return;busy=true;go.disabled=other.disabled=see.disabled=true;input.disabled=true;input.type='password';see.textContent='显示';
  line.textContent='正在打开书库…';
  try{
   const lock=await lockInfo18();
   let root,access;
   if(viaSession==='stored')access=value;
   else if(viaSession)root=bytes18(value);
   else{
    const bot=/^[A-Za-z0-9_-]{43}$/.test(value);
    const wrapping=await wrapping18(value,lock,bot);
    try{root=new Uint8Array(await open18(wrapping,bytes18(bot?lock.assistant:lock.reader),bot?'assistant':'reader'))}catch{throw Error('denied')}
   }
   access=access||await key18(root);outlineKey19=access;outlineData19=null;const remote=remote18(access);
   const idx=await remote.load(lock.catalog);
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
   if(lock.shelf)idx.shelf=JSON.parse(decode18(await unpack(await open18(access,bytes18(lock.shelf),'shelf'))));
   try{
    if(viaSession!=='stored')await sessionDB('put',device19,access);
    try{sessionStorage.removeItem(session18)}catch{}
   }catch{if(root)try{sessionStorage.setItem(session18,btoa(String.fromCharCode(...root)))}catch{}}
   
   input.value='';root?.fill(0);if(panel.open)panel.close();panel.remove();door18=null;
   loadedLockSig18=lockSig18(lock);lastLockCheck18=Date.now();
   pack?.view?.close();pack={index:idx,view:remote,online:true};online18=true;lastShelf='';assetsWindow.clear();
   setLibrary();route();doorControl18();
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
 return h('section',{class:'wb-data'},h('h1',{},'资料管理'),info,projTitle?h('p',{},projTitle):null,h('div',{class:'data-row'},btn('导入笔记或阅读资料',selectFile),btn('导出新增笔记',backup),link('打开书库 →','#/nav')),sizes(),pack&&!pack.online?h('details',{},h('summary',{},'阅读缓存'),btn('清除阅读缓存',detach)):null,pack?.online?null:copyDesk())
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
 el.dataset.forbook=d.id;el.classList.toggle('has42',!!read(bigKey42(d),{}).text);
 return el
}
function bigNote42(d){
 const key=bigKey42(d),initial=read(key,{});let text=initial.text||'',editing=false,failed=false;
 const status=h('small',{'data-note-sync':'1'},text?cloudStatus():''),body=h('div',{class:'memo big-body42'}),toggle=btn('编辑',()=>editing?finish():edit()),top=h('div',{class:'top42'},h('b',{},'大笔记'),status,toggle,btn('×',close,{'aria-label':'关闭大笔记'}));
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
  const b=h('div',{class:'read42'+(!text?' blank42':''),role:'button',tabindex:0,'aria-label':'编辑大笔记',onclick:()=>{if(getSelection()?.isCollapsed!==false)edit()},onkeydown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();edit()}}},...(text?blocks42(text):['点击写大笔记']));
  drawer.classList.toggle('wide42',/^\s*\|/m.test(text));
  body.replaceChildren(b)
 }
 function edit(){
  if(editing)return;
  editing=true;toggle.textContent='完成';
  editor=richEditor19(text,save42,'');editor.ed.removeAttribute('data-ph');editor.ed.setAttribute('aria-label','编辑大笔记');
  body.replaceChildren(editor.bar,editor.ed);editor.ed.focus();
  const range=document.createRange();range.selectNodeContents(editor.ed);range.collapse(false);getSelection().removeAllRanges();getSelection().addRange(range)
 }
 function finish(){syncLatest42();if(!failed)view()}
 function close(){syncLatest42();if(!failed)drawer.close()}
 drawer.oncancel=e=>{e.preventDefault();if(editing)finish();else close()};
 drawer.onclose=()=>{pendingFlushes.delete(syncLatest42);drawer.remove()};
 drawer.onclick=e=>{if(e.target===drawer){const r=drawer.querySelector('.flow42')?.getBoundingClientRect();if(!r||e.clientX<r.left)close()}};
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
function chapterData(id){return read('thesis:v1:chapter:'+id,{text:'',cards:[]})}
function saveChapter(id,x){x.updated=Date.now();return save('thesis:v1:chapter:'+id,x)}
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
  const go=()=>{const t=input.value.trim();if(!t)return;const c=fresh?{id:crypto.randomUUID(),title:t}:{...s,title:t};const next=fresh?[...chapters,c]:chapters.map(x=>x===s?c:x);
   if(!save(outlineKey,next))return;dlg.close();if(fresh)location.hash=url(c.id);else route()};
  dlg.append(h('div',{},btn('取消',()=>dlg.close()),btn('保存',go,{class:'wb-btn'})));
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)go()};dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();input.select()
 }
 tree.append(btn('＋ 新增章节',()=>nameDialog(true)),link('资料管理','#/data','ch-tools'),btn('导出笔记',backup));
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
function outlineView19(s,sec,data){
 const part=data?.parts?.[s.id];
 const box=h('div',{class:'ol'});
 if(!data){box.append(h('p',{class:'ol-wait'},'正在载入思维脉络…'));return box}
 if(!part){box.append(h('p',{class:'ol-wait'},'这一章还没有谈过。'));return box}
 const keys=s.sections?.length?(sec?[String(sec)]:s.sections.map((_,i)=>String(i+1))):['0'];
 const all=keys.flatMap(k=>part.sections?.[k]?.nodes||[]);
 const count=k=>all.filter(n=>n.s===k).length,done=count('set');
 const bar=h('div',{class:'ol-meter'},h('div',{class:'ol-meter-bar'},h('i',{style:'--w:'+(all.length?Math.round(done/all.length*100):0)+'%'})),
  h('div',{class:'ol-legend'},Object.entries(statusName19).map(([k,v])=>h('span',{class:'ol-st ol-'+k},v+' '+count(k)))));
 box.append(bar);
 if(part.next)box.append(h('p',{class:'ol-next'},h('b',{},'下一步'),part.next));
 const grid=h('div',{class:'ol-cards'});box.append(grid);
 keys.forEach((k,si)=>{
  const nodes=part.sections?.[k]?.nodes||[];
  const title=s.sections?.length?s.sections[+k-1]:null;
  const sd=nodes.filter(n=>n.s==='set').length;
  const card=h('section',{class:'ol-sec'},title&&!sec?h('h2',{},h('a',{href:'#/chapters?id='+encodeURIComponent(s.id)+'&s='+k},title),h('small',{},nodes.length?sd+' / '+nodes.length+' 已定':'未谈')):null);
  if(!nodes.length){card.append(h('p',{class:'ol-wait'},'这一节还没有谈过。'));grid.append(card);return}
  const list=h('ol',{class:'ol-thread'});
  nodes.forEach((n,i)=>{
   const chips=(n.src||[]).map(([id,v,p,label])=>{
    const d=byId(id),last=d?resumeLink(d):{},mine=d?read(code(id,v),[]).concat(extraNotes19(id,v)).filter(x=>!x.hidden&&+x.page===+p).length:0;
    const here=last.p&&last.v===v+1;
    return h('a',{class:'ol-src'+(d?'':' missing'),href:slug(id,{v:v+1,p}),title:d?d.title:'书库里没有这份文献'},
     h('b',{},shortName19(d,id)),label?h('span',{},label):null,
     here?h('em',{class:'ol-live',title:'你上次读到这里'},'读到 '+last.p):null,
     mine?h('em',{class:'ol-live'},'笔记 '+mine):null)
   });
   list.append(h('li',{class:'ol-node ol-'+n.s+(n.now?' is-now':'')+(n.star?' is-star':''),style:'--i:'+(i+si*2)},
    h('div',{class:'ol-line'},n.t),
    h('div',{class:'ol-tags'},h('span',{class:'ol-st ol-'+n.s},statusName19[n.s]||n.s),n.who==='mine'?h('span',{class:'ol-who'},'你的判断'):n.who==='lead'?h('span',{class:'ol-who lead'},'我提的线索'):null,n.star?h('span',{class:'ol-who star'},'你标的重点'):null,n.now?h('span',{class:'ol-who now'},'正在谈'):null),
    chips.length?h('div',{class:'ol-srcs'},chips):null))
  });
  card.append(list);grid.append(card)
 });
 if(data.updated)box.append(h('p',{class:'ol-stamp'},'脉络更新于 '+data.updated+'　·　我们读到新东西，我就改这里；你刷新或切回页面就会变'));
 return box
}
function extraNotes19(id,iv){return outlineData19?.notes?.[id+':'+iv]||[]}
function cardPage19(c){const off=outlineData19?.pageOffset?.[c.doc];if(off==null||+c.p>1)return c.p;const t=String(c.label||'')+' '+String(c.title||''),fix=(outlineData19?.pageFix?.[c.doc]||[]).find(([k])=>t.includes(k));if(fix)return fix[1];const m=t.match(/印页\s*(\d+)/);return m?+m[1]+off:c.p}
function cleanChapter(s,data,sec,url){
 const base=url(s.id),here=base+(sec?'&s='+sec:'');
 const tabs=h('nav',{class:'chapter-tabs','aria-label':'章节分节'},['全章',...(s.sections||[])].map((name,i)=>h('a',{href:base+(i?'&s='+i:''),'aria-current':i===sec?'page':null},name,i===sec?h('i',{class:'tab-ink','aria-hidden':'true'}):null)));
 const mode=read('thesis:chapterMode2','table')==='outline'?'outline':'table';
 const seg=h('div',{class:'ol-seg',role:'tablist'},[['table','文献表'],['outline','思维脉络']].map(([k,t])=>h('button',{type:'button',role:'tab','aria-selected':String(k===mode),onclick:()=>{if(k!==mode){saveDevice('thesis:chapterMode2',k);prevView='';document.startViewTransition?document.startViewTransition(routeNow):routeNow()}}},t,k===mode?h('i',{class:'seg-ink','aria-hidden':'true'}):null)));
 const head=h('div',{class:'ch-heading'},h('h1',{},s.title),h('div',{class:'ch-head-r'},seg,add34(s,sec),link('整理文献',here+'&edit=1','ch-edit')));
 if(mode==='outline'){
  const holder=h('div',{class:'ol-holder'},mapView19(s,sec,outlineData19));
  const was=outlineRaw19;
  loadOutline19().then(d=>{if(outlineRaw19!==was||!holder.dataset.done){holder.dataset.done='1';if(outlineRaw19!==was||!was)holder.replaceChildren(mapView19(s,sec,d))}});
  return h('main',{class:'ch-main ch-clean-main'},head,tabs,holder)
 }
 if(!outlineData19&&outlineKey19){const at=location.hash;loadOutline19().then(d=>{if(d&&location.hash===at)routeNow()});return h('main',{class:'ch-main ch-clean-main'},head,tabs,h('p',{class:'loading'},'正在载入…'))}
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
   const notes=d?d.versions.reduce((n,v,i)=>n+(+v.notes||0)+read(code(d.id,i),[]).filter(x=>!x.hidden).length+extraNotes19(d.id,i).length,0):0;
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
    h('span',{class:'ch-c-rec'},d?bigButton42(d):null,d?citeButton88(d,{v:d.versions?.[0],page:resumeLink(d).p||null,compact:true}):null,notes?h('i',{class:'ch-mark'},'笔记 '+notes):null,(()=>{const r=d?resumeLink(d):{};return r.p?h('i',{class:'ch-mark todo'},'读到第 '+r.p+' 页'):null})(),!notes&&!(d&&resumeLink(d).p)?h('small',{class:'ch-nonote'},'还没读'):null));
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
function publine(d){
 let issue=d.volume?(d.volume+(d.issue?'('+d.issue+')':'')):(d.issue?'第 '+d.issue+' 期':'');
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
  if(raw.includes('→')){
   const ends=raw.split('→').map(x=>extractPageNum88(x.trim(),null)).filter(Boolean);
   if(ends.length===2&&ends[0]!==ends[1])return ends[0]+'–'+ends[1];
   if(ends[0])return ends[0]
  }
  if(/^(?:扫描|前置页)/.test(raw))return raw.split('·')[0].trim();
  const m=raw.match(/(?:原页|印页|标注页|预发本第|PDF\s*第?|第)\s*([0-9ivxlcdmIVXLCDM]+(?:\s*[-–—]\s*[0-9ivxlcdmIVXLCDM]+)?)/);
  if(m)return m[1].replace(/\s*[-–—]\s*/g,'–');
  if(/^[0-9ivxlcdmIVXLCDM]+(?:[-–—][0-9ivxlcdmIVXLCDM]+)?$/.test(raw))return raw.replace(/-/g,'–');
  return raw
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
   const qi=vol?(vol+'卷'+(issue?'第'+issue+'期':'')):(issue?'第'+issue+'期':'');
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
 const initPage=extractPageNum88(opts.pageLabel,opts.page);
 const fmtLabels=[['footnote','中文脚注'],['gbt','GB/T 7714'],['bibtex','BibTeX']];
 const savedFmt=read('thesis:citeFmt88','');
 let fmt=fmtLabels.some(x=>x[0]===savedFmt)?savedFmt:(initPage||quote?'footnote':'gbt');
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
 let currentOut={gbt:'',footnote:'',bibtex:''};
 function render(){
  currentOut=formatCitations88(d,{v,customPage,quote,includeQuote});
  pre.textContent=currentOut[fmt]||'';
  pre.classList.toggle('is-code',fmt==='bibtex');
  for(const [k,b] of tabBtns)b.setAttribute('aria-selected',String(k===fmt))
 }
 pageInput.oninput=()=>{customPage=pageInput.value;render()};
 qCheck.onchange=()=>{includeQuote=qCheck.checked;render()};
 const copyBtn=btn('复制当前格式',()=>copyText88(currentOut[fmt],'已复制'+fmtLabels.find(x=>x[0]===fmt)[1]),{class:'cite88-primary'});
 const closeBtn=btn('关闭',()=>dialog.close(),{class:'cite88-close'});
 const head=h('header',{class:'cite88-head'},h('div',{},h('h2',{},'规范引文与脚注'),h('p',{class:'cite88-sub'},[d.title,publine(d)].filter(Boolean).join(' · '))),btn('×',()=>dialog.close(),{class:'cite88-x','aria-label':'关闭'}));
 const controls=h('div',{class:'cite88-bar'},h('label',{class:'cite88-field'},h('span',{},'页码'),pageInput),quote?h('label',{class:'cite88-opt'},qCheck,h('span',{},'附带摘录文字')):null);
 const origCite=v?.citation?h('p',{class:'cite88-orig'},h('b',{},'原目著录：'),v.citation):null;
 const metaFoot=h('div',{class:'cite88-meta'},origCite,v?.catalogNote?h('p',{class:'cite88-orig'},v.catalogNote):null,d.ref?link('查看公开来源 ↗',d.ref,'cite88-ref'):null);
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
 h('div',{class:'badges'},vals([d.kind,resume.p&&v.count>1?'续读 · 第 '+resume.p+' 页':'',many>1?(d.id==='a298'?many+' 册':many+' 个版本'):'',d.zotero?'Zotero':'',n?n+' 条批注':'',v?.translated?'中译 '+v.translated+' 页':'',v?.arriving?(v.text?'文字版 · 原页传输中':'原页传输中'):v?.waiting&&v?.text?'文字版':d.public?'公开原件':'']).map(t=>h('span',{},t)))),h('span',{class:'rec-side88'},citeButton88(d,{v,page:resume.p||+p.p||null,pageLabel:resume.p?'第 '+resume.p+' 页':''}),h('span',{class:'arrow','aria-hidden':'true'},locked?'私有':'阅读 ›')));
 if(d.id==='a298'&&!hit&&d.versions.length===11){
  const book=h('div',{class:'folio-set'},rec,h('nav',{class:'parts','aria-label':'手稿分册'},d.versions.map((x,i)=>link('第 '+(i+1)+' 册',slug(d.id,{v:i+1})))));
  return book
 }
 return rec
}

function viewNav(r){
 const P=r.P, state=Object.fromEntries(P), {level,region,kind,filter}=state;
 const kinds=['著作','论文','学位论文','总谱','缩谱','手稿','台本','书信','日记','报刊','笔记','待核'];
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
 if(work.length){
  const group=h('details',{class:'files-group',open:level==='工作区'},h('summary',{},'附件与旧稿'));
  for(const k of ordered(work.map(x=>x.kind),['论文与写作','研读笔记','图证与样文','旧档'])){
   const n=work.filter(d=>d.kind===k).length;
   group.append(row(k,n,{level:'工作区',kind:k},1,level==='工作区'&&kind===k))
  }
  tree.append(group)
 }
 const shelves={'有中译':d=>d.versions.some(v=>v.translated),'有批注':d=>d.versions.some((v,i)=>v.notes||read(code(d.id,i),[]).some(x=>!x.hidden)),'Zotero':d=>d.zotero,'我的笔记':d=>d.versions.some((v,i)=>read(code(d.id,i),[]).some(x=>!x.hidden))};
 tree.append(h('h2',{},'常用'));
 const selected=f=>(f==='我的笔记'?bookRows:primary).filter(row=>parts21(row).some(shelves[f]));
 for(let f of Object.keys(shelves)){let n=selected(f).length;if(n)tree.append(row(f,n,{filter:f},1,f===filter))}
 const src=filter&&Object.hasOwn(shelves,filter)?selected(filter):(level?bookRows:primary).filter(d=>(!level||d.level===level)&&(!region||d.region===region)&&(!kind||d.kind===kind));
 const box=h('div',{class:'records'}),num=h('small'),q=h('input',{type:'search',placeholder:'在当前分类找题名、作者…','aria-label':'在当前分类查找'});
 const sort=h('select',{'aria-label':'排序'},['常用优先','年份从新到旧','年份从旧到新','按题名','重要性优先'].map(s=>h('option',{},s)));
 function refresh(){
  const qs=terms(q.value).map(t=>norm(t)).filter(Boolean);
  let list=src.filter(d=>!qs.length||[d,...parts21(d)].some(x=>{const hay=norm(x.title+' '+publine(x));return qs.every(t=>hay.includes(t))}));
  if(sort.selectedIndex===4)list.sort((a,b)=>rankOrd60(a.id)-rankOrd60(b.id));
  else if(sort.selectedIndex===3)list.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN'));
  else if(sort.selectedIndex)list.sort((a,b)=>(sort.selectedIndex===1?-1:1)*((parseInt(a.year,10)||0)-(parseInt(b.year,10)||0)));
  num.textContent=list.length+(level==='工作区'?' 项':' 条');box.replaceChildren(...list.map(d=>groupedTile21(d,filter,q.value.trim())));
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
 let out=h('div',{class:'records'}),notesBox=h('section',{class:'search-notes56',hidden:true}),status=h('p',{role:'status'},'正在检索…'),sort=h('select',{'aria-label':'排序'},['相关度','由新到旧','由旧到新'].map(s=>h('option',{},s)));
 const noteOnly=!!cond.length&&cond.every(c=>c[1]==='笔记');
 const filterBtn=btn(noteOnly?'兼搜文献全文':'只看笔记命中',()=>{
  const nextCond=cond.map(c=>[c[0],noteOnly?'全字段':'笔记',c[2]]);
  location.hash='#/search?'+new URLSearchParams({terms:JSON.stringify(nextCond),kind:P.get('kind')||'',level:P.get('level')||'',source:P.get('source')||'',from:P.get('from')||'',until:P.get('until')||''})
 },{class:'wb-ghost'});
 let root=h('div',{},pageHead([['工作台','#/'],['文献检索','#/advanced'],['结果']],cond.map(x=>x[2]).join(' · ')||'检索结果',''),h('div',{class:'shelf'},h('div',{class:'qopts'},status,sort,cond.length?filterBtn:null,link('调整条件','#/advanced')),notesBox,out));
 let rev=revision,hits=[],noteHits=[],noteCap=24;
 const match=(s,t)=>matchTokens56(s,t);
 const matchCondNotes=txt=>cond.reduce((ok,[,field,t],i)=>{
  if(field!=='全字段'&&field!=='笔记')return ok;
  const hit=match(txt,t);
  return cond[i][0]==='非'?ok&&!hit:i&&cond[i][0]==='或'?ok||hit:ok&&hit
 },true);
 const sigG=n=>n.created?'c'+n.created+'|'+(n.page||'')+'|'+(n.lang||''):'p'+n.page+'|'+(n.lang||'')+'|'+(n.quote||'').slice(0,40)+'|'+(n.body||'').slice(0,40);
 function drawNotes(){
  if(!noteHits.length){notesBox.hidden=true;notesBox.replaceChildren();return}
  notesBox.hidden=false;
  const shown=noteHits.slice(0,noteCap);
  notesBox.replaceChildren(
   h('div',{class:'sn-head56'},h('h2',{},'命中笔记 · '+noteHits.length+' 条'),noteHits.length>noteCap?btn('展开全部（'+noteHits.length+'）',()=>{noteCap+=60;drawNotes()},{class:'wb-ghost'}):null),
   h('div',{class:'sn-list56'},...shown.map(item=>{
    const n=item.n,bodyTxt=plain19(n.source==='Zotero'?String(n.body||'').replace(/<\/?b>/gi,''):n.body||'').trim();
    const scs=noteScopeDisplay55(n,item.mine);
    const meta=[item.d?.title||'随记',item.pgLabel,scs,n.source].filter(Boolean).join(' · ');
    const card=h('a',{class:'note-hit56',href:item.href},
     h('div',{class:'nh-meta56'},h('b',{},meta),isError51(n)?h('span',{class:'flag51'},'错误'):null,isDoubt55(n)?h('span',{class:'flag51 doubt55'},'存疑'):null),
     n.quote?h('blockquote',{},cleanQuote57(n.quote).slice(0,160)+(cleanQuote57(n.quote).length>160?'…':'')):null,
     bodyTxt?h('p',{},bodyTxt.slice(0,180)+(bodyTxt.length>180?'…':'')):null
    );
    return card
   }))
  )
 }
 function draw(){
  drawNotes();
  hits.sort((a,b)=>sort.selectedIndex?(sort.selectedIndex===1?-1:1)*((parseInt(a.d.year,10)||0)-(parseInt(b.d.year,10)||0)):b.rank-a.rank);
  const grouped=new Map();
  for(const x of hits){const root=rootOf21(x.d);if(!grouped.has(root.id))grouped.set(root.id,[]);grouped.get(root.id).push(x)}
  out.replaceChildren(...Array.from(grouped.values(),matches=>{
   const first=matches[0],card=tile(first.d,first.p,first.hit);if(matches.length===1)return card;
   return h('div',{class:'family-card'},card,h('details',{class:'family-list'},h('summary',{},'同组其他命中 · '+(matches.length-1)),matches.slice(1).map(x=>tile(x.d,x.p,x.hit))))
  }))
 }
 sort.onchange=draw;
 (async()=>{
  let list=bookRows.filter(d=>(formal21(d)||!!P.get('level'))&&(!P.get('kind')||P.get('kind')===d.kind)&&(!P.get('level')||P.get('level')===d.level)&&(!P.get('from')||(parseInt(d.year,10)||0)>=+P.get('from'))&&(!P.get('until')||(parseInt(d.year,10)||Infinity)<=+P.get('until'))&&(!P.get('source')||(P.get('source')==='Zotero'?d.zotero:d.versions.some((v,i)=>P.get('source')==='有批注'?v.notes||read(code(d.id,i),[]).some(x=>!x.hidden):v.translated))));
  list=list.flatMap(row=>parts21(row).filter(d=>d.id===row.id||row.level==='工作区'||d.level!=='工作区'||['书中章节','期刊'].includes(row.kind)||d.versions.some(v=>v.count>200)));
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
  let errors=0;
  const needTextBody=cond.some(t=>!['题名','作者','笔记'].includes(t[1]));
  if(pack?.online&&cond.some(t=>!['题名','作者'].includes(t[1]))){
   const pending=new Map();
   for(const d of list)for(const v of d.versions){
    if(noteOnly&&!v.notes)continue;
    if(v.content)pending.set(pack.index.texts[v.content],v)
   }
   const next=[...pending.values()];
   const warm=async()=>{while(next.length&&rev===revision){const v=next.shift();try{await content(v)}catch{}}};warm();warm();warm()
  }
  for(let [i,d] of list.entries()){
   if(rev!==revision)return;
   if(i%12===0){status.textContent='已查 '+i+' / '+list.length+'　文献 '+hits.length+' · 笔记 '+noteHits.length;await new Promise(r=>setTimeout(r,0))}
   let m=norm(d.title+' '+publine(d)),tags=cond.map(([op,key,t])=>key==='题名'?match(norm(d.title),t):key==='作者'?match(norm(d.author),t):key==='全字段'&&match(m,t)),p={},hit='',rank=tags.filter(Boolean).length;
   const checkNotes=cond.some(c=>['全字段','笔记'].includes(c[1]));
   if(checkNotes||cond.some((c,i)=>!tags[i]&&!['题名','作者'].includes(c[1])))for(const [iv,v] of d.versions.entries()){
    if(!needTextBody&&!v.notes&&!read(code(d.id,iv),[]).length)continue;
    let a={pages:[],notes:[],attachments:[]};
    if(needTextBody||v.notes){try{a=await (needTextBody&&pack?.view?.addsText87?.(v.content)?readerData87(v):content(v))}catch{errors++;if(!read(code(d.id,iv),[]).length)continue}}
    const ownList=read(code(d.id,iv),[]),sh=new Set(ownList.filter(x=>x.from).map(x=>x.from));
    const mergedNotes=(a.notes||[]).filter(x=>!sh.has(sigG(x))).concat(ownList.filter(x=>!x.hidden));
    const lines=[];
    if(needTextBody)for(const pg of a.pages||[])lines.push(['原文',pg.text,pg.page,null,0],['中译',pg.zh,pg.page,null,0]);
    mergedNotes.forEach((n,j)=>lines.push(['笔记',noteSearchText56(n,n.source||'',ownList.includes(n)),n.page,n,j+1]));
    for(const t of a.attachments||[])lines.push(['笔记',(t.title||'')+' '+(t.body||''),t.page,null,0]);
    for(let [key,s,n,noteObj,noteIdx] of lines){
     if(!s)continue;let txt=norm(s);
     if(key==='笔记'&&noteObj&&checkNotes&&matchCondNotes(txt)){
      const k56=d.id+'|'+iv+'|'+(noteObj.key||noteObj.created||sigG(noteObj));
      if(!seenNote.has(k56)){
       seenNote.add(k56);
       const pgLabel=noteObj.label?'原页 '+noteObj.label:(n?'第 '+n+' 页':'页码待核');
       const href=slug(d.id,{v:iv+1,p:n||v.start||1,...(noteObj.created?{created:noteObj.created}:{n:noteIdx}),...(noteObj.lang==='area'||noteObj.lang==='pdf'?{mode:'scan'}:{})});
       noteHits.push({d,pgLabel,mine:ownList.includes(noteObj),href,n:noteObj})
      }
     }
     cond.forEach(([op,field,t],ci)=>{if(!tags[ci]&&(key===field||field==='全字段')&&match(txt,t)){tags[ci]=true;
      if(!hit&&op!=='非'){p={v:iv+1,p:n||v.start||1,q:t,...(noteObj?.created?{created:noteObj.created}:noteIdx?{n:noteIdx}:{}),...(key==='原文'?{mode:'text'}:{})};let j=Math.max(0,txt.indexOf(norm(t.split('|')[0]))-28);hit=key+' · '+s.slice(j,j+115)}}})
    }
    if(tags.every(Boolean)&&!checkNotes)break
   }
   if(tags.reduce((a,v,i)=>cond[i][0]==='非'?a&&!v:i&&cond[i][0]==='或'?a||v:a&&v,true))hits.push({d,p,hit,rank})
  }
  if(rev!==revision)return;status.textContent='找到文献 '+new Set(hits.map(x=>rootOf21(x.d).id)).size+' 组 · 命中笔记 '+noteHits.length+' 条'+(errors?'　'+errors+' 个版本未能检索':'');draw()
 })().catch(()=>status.textContent='部分记录无法读取，请刷新重试。');
 return root
}

const noteSteps=new Map();
let pendingLink57=null,carryZh=null;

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
 for(const l of lines){if(/^\s*\|/.test(l)){flushB();tab.push(l)}else{flushT();buf.push(l)}}
 flushT();flushB();return out}
function rich19(t){t=String(t||'');if(/^\{=[lcr]\}/m.test(t))return t.split('\n').map(l=>{const m=l.match(/^\{=([lcr])\}/),b=m?l.slice(4):l;return h('div',{class:'al19',style:'text-align:'+(m?{l:'left',c:'center',r:'right'}[m[1]]:'left')},...(b?rich19(b):[h('br')]))});const out=[],re=/\{([1-4])\|([\s\S]*?)\}|\*\*([\s\S]+?)\*\*/g;let i=0,m;t=String(t||'');while((m=re.exec(t))){if(m.index>i)out.push(t.slice(i,m.index));if(m[1])out.push(h('span',{class:'nc nc-'+m[1],'data-nc':m[1],style:'color:'+NC19[m[1]-1]},...rich19(m[2])));else out.push(h('strong',{},...rich19(m[3])));i=re.lastIndex}if(i<t.length)out.push(t.slice(i));return out}
function plain19(t){return String(t||'').replace(/^\{=[lcr]\}/gm,'').replace(/\{[1-4]\|([\s\S]*?)\}/g,'$1').replace(/\*\*([\s\S]+?)\*\*/g,'$1')}
function ncIdx19(c){c=String(c||'').toLowerCase().replace(/\s/g,'');if(!c)return -1;return NC19.findIndex(x=>{const r=[1,3,5].map(k=>parseInt(x.slice(k,k+2),16));return c===x||c==='rgb('+r.join(',')+')'})}
function ser19(node){let s='',nl=false;for(const c of node.childNodes){if(c.nodeType===3){if(!c.data)continue;if(nl)s+='\n';nl=false;s+=c.data;continue}if(c.nodeType!==1)continue;const tg=c.tagName;if(tg==='BR'){s+=(nl?'\n':'')+'\n';nl=false;continue}let inner=ser19(c);if(tg==='DIV'||tg==='P'){if(s&&(nl||!s.endsWith('\n')))s+='\n';if(inner==='\n')inner='';else inner=inner.replace(/\n$/,'');const al=String(c.style?.textAlign||c.getAttribute('align')||'').toLowerCase(),mk=al==='center'?'{=c}':al==='right'?'{=r}':'';s+=mk?inner.split('\n').map(l=>mk+l.replace(/^\{=[lcr]\}/,'')).join('\n'):inner;nl=true;continue}if(nl){s+='\n';nl=false}const bold=tg==='B'||tg==='STRONG'||+c.style?.fontWeight>=600||c.style?.fontWeight==='bold';const k=ncIdx19(c.getAttribute('color')||c.style?.color);if(bold&&inner.trim())inner='**'+inner+'**';if(k>=0&&inner.trim())inner='{'+(k+1)+'|'+inner+'}';s+=inner}return plain19(s).trim()?s:''}
function richEditor19(value,onchange,placeholder){
 const ed=h('div',{class:'rich-ed',contenteditable:'true',role:'textbox','aria-multiline':'true','aria-label':'编辑笔记','data-ph':placeholder||''},...rich19(value));
 for(const sp of ed.querySelectorAll('span.nc')){const f=document.createElement('font');f.setAttribute('color',NC19[(+sp.dataset.nc||0)-1]||sp.style.color);if(sp.dataset.nc)f.dataset.nc=sp.dataset.nc;f.append(...sp.childNodes);sp.replaceWith(f)}
 let edTimer=0,composing=false;
 const sync=()=>{clearTimeout(edTimer);edTimer=0;ed.classList.toggle('empty',!ed.textContent.trim());onchange(ser19(ed))};
 const sched=()=>{ed.classList.toggle('empty',!ed.textContent.trim());if(composing)return;clearTimeout(edTimer);edTimer=setTimeout(sync,300)};
 ed.addEventListener('compositionstart',()=>{composing=true});
 ed.addEventListener('compositionend',()=>{composing=false;sync()});
 ed.addEventListener('input',sched);
 ed.addEventListener('blur',()=>{if(composing){composing=false;sync()}else if(edTimer)sync()});
 ed.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();document.execCommand('insertLineBreak')}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='b'){e.preventDefault();cmd('bold')}});
 ed.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'))});
 const cmd=(c,v)=>{ed.focus();document.execCommand('styleWithCSS',false,false);document.execCommand(c,false,v);sync()};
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
 const bar=h('div',{class:'rich-bar'},tb('B',()=>cmd('bold'),{class:'rb-bold',title:'加粗（Ctrl+B）','aria-label':'加粗'}),tb('A',clearColor,{class:'rb-col rb-black',title:'改回原字色','aria-label':'原色'}),...NC19.map((c,i)=>tb('A',()=>cmd('foreColor',c),{class:'rb-col rb-col-'+(i+1),style:'color:'+c,title:NCN19[i]+'字','aria-label':NCN19[i]+'字'})),...[['justifyLeft','居左','M3 4h14M3 8h9M3 12h14M3 16h9'],['justifyCenter','居中','M3 4h14M6 8h8M3 12h14M6 16h8'],['justifyRight','居右','M3 4h14M8 8h9M3 12h14M8 16h9']].map(([c,t,d])=>{const b=tb('',()=>{ed.focus();document.execCommand('styleWithCSS',false,true);document.execCommand(c);document.execCommand('styleWithCSS',false,false);sync()},{class:'rb-al',title:t+'（整行）','aria-label':t});b.innerHTML='<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="'+d+'" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>';return b}),tb('清除格式',clearAll,{class:'rb-clear',title:'选中文字后清除加粗和颜色'}));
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
   for(const [folder,limit] of [['p',72],['i',40],['t',52],['c',3]]){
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
async function download52(url,hash,priority,attempt){
 const ctrl=new AbortController(),state={bytes:0,attempt};progress52.set(hash,state);
 let timer;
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
 }finally{clearTimeout(timer);progress52.delete(hash)}
}
function encrypted24(folder,hash,priority='high'){
 if(!/^[ctpi]$/.test(folder)||!/^[0-9a-f]{64}$/.test(hash))return Promise.reject(Error('address'));
 if(inflight24.has(hash))return inflight24.get(hash);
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
  for(let i=0;i<3;i++){
   try{
    const data=await download52(url,hash,priority,i);
    if(c&&location.hostname!=='127.0.0.1')c.put(url,new Response(data.slice(0),{headers:{'Content-Type':'application/octet-stream'}})).then(()=>schedulePrune24(c)).catch(()=>{});
    return new Uint8Array(data)
   }catch(e){if(i===2)throw e;await new Promise(ok=>setTimeout(ok,180*(i+1)))}
  }
 })().finally(()=>inflight24.delete(hash));
 inflight24.set(hash,job);return job
}
function background24(index,stop){
 if(navigator.connection?.saveData||['slow-2g','2g'].includes(navigator.connection?.effectiveType))return;
 const batch=new Map(),add=(f,h)=>{if(h)batch.set(h,f)};
 const pre=(v,body)=>{
  if(!v)return;add('t',index.texts[v.content]);
  const row=index.files[v.file];if(!row||!body||row[1]!=='application/pdf')return;
  if(row[0]<=6291456)row[2].forEach(h=>add('p',h));
  else{add('p',row[2][0]);add('p',row[2].at(-1))}
 };
 const recent=index.docs.filter(d=>read('thesis:resume:'+d.id,null)).sort((a,b)=>(read('thesis:resume:'+b.id,{}).time||0)-(read('thesis:resume:'+a.id,{}).time||0)).slice(0,5);
 recent.forEach(d=>pre(d.versions[(read('thesis:resume:'+d.id,{}).v||1)-1],true));
 const papers=index.docs.filter(d=>d.kind==='论文');
 papers.slice(0,4).forEach(d=>pre(d.versions[0],true));
 for(const d of index.docs.filter(d=>d.level!=='工作区'))for(const v of d.versions)pre(v,false);
 for(const d of papers)for(const v of d.versions)if(index.files[v.file]?.[0]<=6291456)pre(v,true);
 for(const h of Object.values(index.texts))add('t',h);
 const q=Array.from(batch);
 const next=async()=>{
  const c=await disk24;if(!c||stop())return;
  const keys=await c.keys(),present=new Set(keys.map(r=>r.url.split('/').pop().split('.')[0]));
  let pCount=keys.filter(r=>r.url.includes('/vault/p/')).length;
  const worker=async()=>{
   while(q.length&&!stop()){
    if(document.hidden||location.hash.startsWith('#/doc/')||location.hash.startsWith('#/opera')||Date.now()<priorityUntil24||!navigator.onLine){await new Promise(ok=>setTimeout(ok,900));continue}
    const [hash,f]=q.shift();
    if(present.has(hash))continue;
    if(f==='p'&&pCount>=57)continue;
    try{await encrypted24(f,hash,'low');present.add(hash);if(f==='p')pCount++}catch{if(!navigator.onLine)return}
   }
  };
  await Promise.all([worker(),worker()])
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
 let d=byId(r.id),back=link('‹ 返回书库','#/nav','back');
 if(!d||d.locked)return h('div',{class:'denied'},back,h('h1',{},'这份文献保存在你的常用浏览器里'),h('p',{},'用已载入文献的浏览器打开这篇文章，或从书库选择其他原件。'),link('浏览书库','#/nav','wb-btn'));
 document.body.classList.add('reading');
 const iv=Math.max(0,Math.min(d.versions.length-1,parseInt(r.P.get('v')||1,10)-1||0)),v=d.versions[iv];
 let root=h('article',{class:'reader'},h('p',{class:'loading'},'正在打开原件…')),rev=revision;
 loadStatus52(v,root);const pageData=readerData87(v),notesData=outlineData19||loadOutline19().catch(()=>null);pack?.view?.prime?.(v);ahead24(d,iv,v,r,rev);Promise.all([pageData,notesData]).then(([a])=>{if(rev===revision)current=reader(root,r,d,iv,v,a,rev)}).catch(e=>{console.error(e.name);root.replaceChildren(back,h('p',{},'文献数据暂时无法载入。',btn('重新载入',route)))});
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

function reader(root,r,d,iv,v,a,rev){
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
 const back=link(lastShelf.startsWith('#/chapters')?'‹ 返回章节':'‹ 返回书库',lastShelf||'#/nav','back');
 const parts=isMs?h('select',{'aria-label':'手稿分册',onchange:e=>location.hash=slug(d.id,{v:e.target.value,...ctx34?.params})},d.versions.map((w,j)=>h('option',{value:j+1,selected:iv===j},'第 '+(j+1)+' 册'))):vers;
 const contextButton34=ctx34?readerNote34(ctx34,d,pg,iv,side,sideTop):null;
 const focusBtn=btn('专注',e=>{root.classList.toggle('focus');e.currentTarget.textContent=root.classList.contains('focus')?'退出专注':'专注'});
  title.append(back,titleEl,parts,bigButton42(d),...(contextButton34?[contextButton34]:[]),btn('归入章节',()=>assignChapter(d,iv,pg)),btn('引用',cite,{title:'复制规范引文 / 脚注（GB/T 7714 · 脚注 · BibTeX）'}),focusBtn);
 const jumpTo=raw=>{let n=parseInt(String(raw).replace(/[^\d]+/g,''),10);if(!n){input.value=pg;return}if(n<min||n>max){const row=(a.pages||[]).find(x=>x.label!=null&&String(x.label).trim()===String(n));const off=outlineData19?.pageOffset?.[d.id];if(row)n=row.page;else if(off!=null&&n+off>=min&&n+off<=max)n+=off;else n=Math.max(min,Math.min(max,n))}if(n===pg){input.value=pg;return}go(n)};
 const input=h('input',{type:'number',min,max,value:pg,title:'输入 PDF 页序；超出范围时按原书页码跳转','aria-label':'跳至页序',onchange:e=>jumpTo(e.target.value),onkeydown:e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();jumpTo(e.target.value)}}});
 const turn=h('div',{class:'turn'},btn('上一页',()=>go(pg-1),{disabled:pg===min,'aria-label':'上一页'}),input,h('small',{},'/ '+max),btn('下一页',()=>go(pg+1),{disabled:pg===max,'aria-label':'下一页'}),h('b',{},label(pg)));
 const undoBtn=btn('↶ 撤回',()=>restoreEdit(-1),{title:'撤回上一步批注（Ctrl+Z）'});
 const redoBtn=btn('↷',()=>restoreEdit(1),{'aria-label':'重做',title:'重做（Ctrl+Shift+Z）'});
 if(noteSteps.has(key)){const s=noteSteps.get(key);noteSteps.delete(key);noteSteps.set(key,s)}
 const stack=noteSteps.get(key)||{back:[],forward:[]};noteSteps.set(key,stack);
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
 const ocrStatus=h('span',{class:'ocr-state',role:'status'}),ocrLang=h('select',{'aria-label':'OCR 语言',title:'OCR 语言'},[['eng','英语'],['deu','德语'],['ita','意语'],['chi_sim','中文']].map(([k,t])=>h('option',{value:k,selected:k===read('thesis:lang:'+d.id,v.ocrLanguage||(v.publicText||isMs?'deu':d.region==='国内'?'chi_sim':isScore?'ita':'eng'))},t)));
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
 const mag=btn(zoom+'%',()=>scale(zoom===100?67:100),{title:'切换 67% 与适宽'});
 let crispTimer=0,renderSeq=0,lastRenderTier=0;
 const wantWidth56=()=>Math.max(1200,(plane.getBoundingClientRect().width||innerWidth)*(devicePixelRatio||1));
 const scheduleCrisp=()=>{if(!isPDF||v.publicText||!media||disposed)return;clearTimeout(crispTimer);crispTimer=setTimeout(()=>{if(disposed||mode!=='scan')return;if(Math.ceil(wantWidth56()/400)!==lastRenderTier)render(true)},180)};
 function scale(n){zoom=Math.max(40,Math.min(240,n));mag.textContent=zoom+'%';plane.style.width=zoom+'%';source.style.setProperty('--txt',18*zoom/100+'px');scheduleCrisp()}
 const controls=h('div',{class:'controls'},switchBtn,textBtn,rectBtn,undoBtn,redoBtn,btn('−',()=>scale(zoom-10),{'aria-label':'缩小'}),mag,btn('＋',()=>scale(zoom+10),{'aria-label':'放大'}));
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
 area.style.setProperty('--col',initW+'%');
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
    merged56=true
   }catch{}
  }
  all=view19();
  const ok=save(key,own);
  if(ok)savedRaw=localStorage.getItem(key);
  if(merged56&&!disposed)setTimeout(()=>{if(!disposed&&!detail.querySelector('.rich-ed:focus'))paintSide(active?[active]:[])},0);
  return ok
 }
 function create(mark,ink,focus,scopeOverride=null){
  stopEcho();
  $('.inkpop')?.remove();getSelection()?.removeAllRanges();
  const scope=scopeOverride||(ctxScope55&&ink===ctxInk55?structuredClone(ctxScope55):defaultScopeForInk55(ink))||(ctxScope55?structuredClone(ctxScope55):null);
  const note={...mark,key:newId56(),page:pg,label:label(pg),body:'',source:'我的笔记',ink,created:Date.now(),matched:mark.lang!=='page',...(scope?{scope,scopes:[scope]}:{}),...(ink===doubtInk55?{doubt:true}:{}),...(ink===errorInk51?{error:true}:{})};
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
  if(focus)detail.querySelector('textarea,.rich-ed')?.focus({preventScroll:true})
 }
 function join59(n,mark){
  $('.inkpop')?.remove();getSelection()?.removeAllRanges();
  if(disposed||!own.includes(n))return;
  const part={page:pg,label:label(pg),lang:mark.lang,created:Date.now(),...(mark.quote?{quote:mark.quote,at:mark.at}:{}),...(mark.boxes?.length?{boxes:mark.boxes}:{})};
  if(part.lang==='original'&&!part.boxes?.length&&part.quote){const b=phraseBoxes(plane,part.quote);if(b?.length)part.boxes=b}
  if(part.lang==='translation')part.origin=savedOrigin87(translationRef(v,a,page,part));
  const prev59=n.next59,prior=stack.forward.slice();rememberEdit();n.next59=[...parts59(n),part];
  if(!storeNote()){if(prev59===undefined)delete n.next59;else n.next59=prev59;stack.back.pop();stack.forward=prior;all=view19();syncUndo();message('没有保存成功。');return}
  if(part.lang==='translation'){stopEcho();keepZh(n)}else{repaint();showNote([n],false)}message('已接上 '+label(n.page)+' 的笔记')
 }
 function pop({x,y,below59,...mark}){
  if(disposed)return;const had59=!!document.querySelector('.inkpop.dock59');$('.inkpop')?.remove();
  if(linking){
   if((linking.to==='translation')===(mark.lang==='translation'))applyLink48(mark);
   else message(linking.to==='translation'?'请在右侧选中译文。':'请在左侧选中原句。');
   return
  }
  const cont59=carryZh&&mark.lang==='translation'?null:own.filter(n=>!n.hidden&&n.lang!=='page'&&last59(n)===pg-1&&side59(n.lang)===side59(mark.lang)).sort((x,y)=>Math.max(y.created||0,...parts59(y).map(p=>p.created||0))-Math.max(x.created||0,...parts59(x).map(p=>p.created||0)))[0];
  let el=h('div',{class:'inkpop'},palette(i=>{if(i!==errorInk51&&i!==doubtInk55){lastInk=i;save('thesis:ink',i)}create(mark,i,false,ctxScope55&&i===ctxInk55?ctxScope55:defaultScopeForInk55(i))}),btn('写笔记',()=>create(mark,ctxScope55?ctxInk55:lastInk,true,ctxScope55)),cont59?btn('接上页',()=>join59(cont59,mark),{class:'join59',title:'接到第 '+label(cont59.page)+' 的笔记：'+String(cont59.quote||'框选').slice(0,40)}):null,btn('×',()=>el.remove(),{'aria-label':'取消'}));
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
  active=n;focusPair48(n,true);
  // The translation tab and its page controls stay mounted on single tap.
  const pos=pageIndex87(e);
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
   (notes47&&start>=cut47?notes47:layout49?layout49.target(start):box).append(match.length?h('span',{role:'button',tabindex:0,onkeydown:e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.currentTarget.click()}},class:'anchor'+(isError51(match[0].n)?' err51':''),'data-note':match.map(x=>x.i).join(','),style:'--ink:'+colors[match[0].n.ink||0],onclick:e=>tapAnchor87(match.map(m=>m.n),lang,e)},s):marked(s,terms(r.P.get('q')||'')));start=end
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
 function delete41(n){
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
  active=null;restoreLink48();repaint();paintSide();detail.scrollTop=at;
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
  item('复制笔记',()=>copyText88([n.quote,...parts59(n).map(p=>p.quote),plain19(n.body||'')].filter(Boolean).join('\n\n'),'已复制'));
  item('复制引文',()=>{
   const basePg=n.page?(n.label&&d.id!=='knyt'&&!isMs&&!isScore&&n.source==='Zotero'?'原页 '+n.label:label(n.page)):label(pg);
   const notePg=parts59(n).length?basePg+' → '+label(last59(n)):basePg;
   const noteQuote=[n.quote?cleanQuote57(n.quote):'',...parts59(n).map(p=>p.quote?cleanQuote57(p.quote):'')].filter(Boolean).join(' ');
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
  if(parts59(n).length)t+=' → '+label(last59(n));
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
   n.quote?h('blockquote',{onclick:jumpQuote57},cleanQuote57(n.quote)):null,...parts59(n).map(p=>h('blockquote',{class:'cont59',onclick:()=>p.page===pg?showNote([n]):go(p.page,{n:all.indexOf(n)+1,...(p.lang==='area'||p.lang==='pdf'?{mode:'scan'}:{})})},h('span',{class:'legacy-k56'},'接 '+label(p.page)+' · '),p.quote?cleanQuote57(p.quote):'框选')),legacyHit56?h('blockquote',{class:'legacy-zh56',onclick:jump},h('span',{class:'legacy-k56'},'现行译文 · '),legacyHit56.quote):null,(pair19(n)?.quote||n.pairQuote)?h('blockquote',{class:'pair-zh',onclick:jump},pair19(n)?.quote||n.pairQuote):null);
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
 function pagingZh(){
  const wrap=h('div',{class:'zh-turn',style:'display:flex;align-items:center;gap:6px;flex-wrap:wrap;position:sticky;top:0;z-index:6;padding:5px 0;background:inherit;font-size:13px'});
  const action=(name,fn,disabled=false)=>btn(name,fn,{disabled,onpointerdown:e=>e.preventDefault(),onmousedown:e=>e.preventDefault(),style:'font-size:13px;padding:4px 7px;white-space:nowrap'});
  requestAnimationFrame(()=>{
   if(!wrap.isConnected)return;
   for(let el=detail;el;el=el.parentElement){
    const c=getComputedStyle(el).backgroundColor;
    if(c.startsWith('rgb(')){wrap.style.backgroundColor=c;break}
   }
   if(!wrap.style.backgroundColor||wrap.style.backgroundColor==='inherit')wrap.style.backgroundColor='Canvas'
  });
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

 function paintSide(ns=[]){
  flushEditors56();
  sideTop.replaceChildren(...['中译','笔记','附件'].map(t=>btn(t+(t==='笔记'?' '+all.filter(n=>!dupe19(n)&&!isCard19(n)).length:t==='附件'?' '+(a.attachments||[]).length:''),()=>{restoreLink48();pruneBlankPageNote();tab=t;const keep=t==='中译'?active:null;active=keep;paintSide();if(keep)focusPair48(keep,false)},{'aria-pressed':String(t===tab)})),btn('＋ 写笔记',()=>{const m=selMark59();if(m){const {x,y,bottom,...mk}=m;create(mk,ctxScope55?ctxInk55:lastInk,true,ctxScope55)}else create({lang:'page'},ctxScope55?ctxInk55:lastInk,true,ctxScope55)},{class:'add-note',onpointerdown:e=>e.preventDefault(),onmousedown:e=>e.preventDefault(),title:'先选中原文或译文再点，就记在选中的文字上'}));
  if(linking)waitLink50();
  detail.replaceChildren();detail.scrollTop=0;
  if(tab==='中译'){
   detail.append(pagingZh());
   detail.append(h('div',{class:'side-caption'},label(pg),'　/　',page.edition53||'中译',v.translated?'　·　有译文 '+v.translated+' 页':''));
   if(page.zh){
    const caption=detail.lastChild;
    if(page.from87)caption.append('　·　译文见第 '+page.from87+' 页');
    if(page.links87?.length||page.pairs53?.length||(v.publicText&&window.BILINGUAL?.[pg]?.length))caption.append('　·　点译文定位原句');
    if(a.retry87)caption.append('　·　原句索引暂不可用 ',btn('重试',route,{class:'retry87'}));
    detail.append(selectable(page.zh,'translation'))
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
  mode=m;switchBtn.setAttribute('aria-pressed',String(mode==='scan'));textBtn.setAttribute('aria-pressed',String(mode==='text'));rectBtn.hidden=mode==='text';repaint();scheduleEcho();if(active){focusPair48(active,true);if(!echo){clearPreview87();savedPreview87(active)}}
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
    media=im;plane.replaceChildren(im);overlays();onSource(false);warmPages(v,pg,min,max);
   }
   if(!crispOnly&&chosen&&precise(chosen)&&mode==='scan'&&active===chosen)plane.querySelector('.hit')?.scrollIntoView({block:'center'});
  }catch(err){if(!disposed&&!crispOnly){console.error(err.name,err.message?.slice(0,120));plane.replaceChildren(h('div',{class:'empty'},'原页暂时无法载入。',btn('重新载入',()=>{loader=null;render()}),page.text?btn('阅读文字',()=>setMode('text')):null))}}
 }
 let lastNavAt=0;
 const esc=e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!e.target.closest('textarea,input,[contenteditable]')&&!document.querySelector('dialog[open]')){e.preventDefault();restoreEdit(e.shiftKey?1:-1);return}
  if(e.key==='Escape'){if(document.querySelector('dialog[open]'))return;if(actions41){clear41();return}if(carryZh){carryZh=null;paintSide()}cancelLink50();$('.inkpop')?.remove();if(root.classList.contains('focus')){root.classList.remove('focus');focusBtn.textContent='专注'}if(rectMode)rectBtn.click();const openNote=title.querySelector('.cb-reader[aria-expanded="true"]');if(openNote)openNote.click()}
  if(actions41||e.target.matches('textarea,input,select,[contenteditable]')||e.target.closest?.('[contenteditable]')||document.querySelector('dialog[open]'))return;
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();stepNote56(e.key==='ArrowLeft'?-1:1);return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='['){e.preventDefault();stepNote56(-1);return}
  if(e.key===']'){e.preventDefault();stepNote56(1);return}
  if(e.target.closest?.('[role=separator]'))return;
  if(!e.shiftKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){const now=Date.now();if(now-lastNavAt<120){e.preventDefault();return}lastNavAt=now;go(pg+(e.key==='ArrowLeft'?-1:1))}
 };
 const away=e=>{if(!e.target.closest('.inkpop'))$('.inkpop')?.remove()};
 const onSynced=e=>{if(disposed||detail.querySelector('.rich-ed:focus')||document.querySelector('dialog[open],.inkpop'))return;if(e.detail?.changed&&!e.detail.changed.includes(key))return;own=read(key,[]);savedRaw=localStorage.getItem(key);all=view19();repaint();paintSide()};
 const onWinResize=()=>scheduleCrisp();
 document.addEventListener('keydown',esc);document.addEventListener('pointerdown',away);window.addEventListener('wb:synced',onSynced);window.addEventListener('resize',onWinResize);
 if(pendingLink57&&pendingLink57.key!==key)pendingLink57=null;
 const linkTarget57=pendingLink57?all.find(x=>(pendingLink57.noteKey&&x.key===pendingLink57.noteKey)||(pendingLink57.created&&x.created===pendingLink57.created)||sig19(x)===pendingLink57.sig):null;
 if(linkTarget57){
  linking={n:linkTarget57,to:pendingLink57.to};
  if(pendingLink57.to==='original'){plane.classList.add('link48');if(scan&&mode!=='text')mode='scan'}
  else tab='中译';
  setMode(mode);scale(zoom);
  if(pendingLink57.to==='translation')paintSide();else showNote([linkTarget57],false);
  waitLink50();
  message(`正为第 ${linkTarget57.page||'?'} 页笔记跨页关联${pendingLink57.to==='translation'?'中译':'原句'}，请在此页划选或框选（Esc 取消）。`)
 }else{
  pendingLink57=null;
  setMode(mode);scale(zoom);if(onHere57(chosen))showNote([chosen],mode==='text');else paintSide();
 }
 render();
 return {dispose(){disposeEcho();document.removeEventListener('selectionchange',onSel59);document.removeEventListener('pointerdown',notePointer59,true);clearTimeout(selTimer59);pendingFlushes.delete(flushEditors56);flushEditors56();pruneBlankPageNote();clear41();notice41?.remove();clearTimeout(crispTimer);document.removeEventListener('pointerdown',outside41,true);disposed=true;clearTimeout(autoTimer);task?.cancel?.();disposeLayer();document.removeEventListener('keydown',esc);document.removeEventListener('pointerdown',away);window.removeEventListener('wb:synced',onSynced);window.removeEventListener('resize',onWinResize)}}
}


function viewStage76(r){
 if(!online18||!outlineKey19)return h('div',{class:'denied'},h('h1',{},'歌剧分场'),btn('解锁书库观看',()=>prompt18()));
 const area=h('section',{class:'stage76','aria-label':'歌剧分场'},h('p',{role:'status'},'正在读取分场目录…'));
 const life=new AbortController(),key=outlineKey19;
 current={dispose(){life.abort()}};
 import('./stage76/player.js?v=5').then(m=>{
  if(life.signal.aborted)return;
  return m.mount(area,r.P,life.signal,h,async data=>JSON.parse(decode18(await unpack(await open18(key,data,'stage-index76')))),data=>open18(key,data,'stage76'))
 }).catch(()=>{if(!life.signal.aborted)area.replaceChildren(h('p',{},'分场目录暂时无法载入。'),btn('重试',routeNow))});
 return area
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
const syncTheme = () => { const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); themeBtn.textContent = dark ? '☀' : '☾'; themeBtn.setAttribute('aria-label', dark ? '切回浅色' : '切至深色'); };
themeBtn.addEventListener('click', () => { const dark = themeBtn.textContent === '☾'; document.documentElement.dataset.theme = dark ? 'dark' : 'light'; try { localStorage.setItem('thesis:theme', dark ? 'dark' : 'light'); } catch (e) {} syncTheme(); });
syncTheme();


let rtSeat=null,rtPanel=null,rtLast=null,rtEngine=null,rtGrant=null;
const roomBase='https://a15888007552-source.github.io/masters-thesis-workbench/';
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
  if(!window.mountPartners)await import('./roundtable/room.js?v=pixel36');
  const auth=invitation?null:JSON.parse(decode18(await open18(outlineKey19,bytes18('073wR8H-AMW7PQMS4-qYett06AWJlTuVumtNg0yfCdeSvUanQ8vPMT3IztWnEgC_YXwF-DR-ppLUnfjBcNFEhsVC9Yb-xSa-GRwfTq-2jNI997aiUlts3W0zY8B9ppYCcWCR8EYY6vvs8AZSGLgabLIIU5un_CYr9mgdLeCUkxZfv0EiNEhtIJ5HfptPybYwpJwobeeZJf19zcR9_Uj5FkZsIXlbmNw9L2pXRyiASZ3TAfj69qMN_TN23vguiz6FZ0hmFWp1ePSGHowK7RYFJxQwQ28yFyurOKZDXNASUnTvtUivM7_DPlp7qjsIuH3YXarGlVGVRXKVrUUa7R7nh7q_blgSSgkm-2qw_oGZLV3WMTEjrPTPcoXqwzVfaf0YlPOmqS_2H8_Lj2FVvjC2GACGTON-by_VdTzn1l_DQcB2NCTLrhEV53HNpmHloDwqGyO9O8IKMicrXSnXNjFB7bA2Pooh5lNPBo0pXVTFqH5-f6oxqHjrcxoYk_cAF80F2h4kR4EY_MJPrsN8I6DpzPjGiO58aRN69EnhCHtAciRes9-0gLRf_uj3vZGloO2xm7tth5DR0yZGATqHnPYRHijlfDW6oplX8Qc-x4FsxnFBSUTQylsR_fYa'),'roundtable26')));
  box.replaceChildren();
  const settings={root:box,host:auth,invite:invitation,context:()=>rtLast,returnTo:hash=>{location.hash=hash},leave:()=>{
   if(invitation){sessionStorage.removeItem('rt:guest');location.replace(location.pathname+'?leave=1#/');return}
   rtEngine?.close();rtEngine=null;rtPanel=null;resizer.disconnect();location.hash=rtLast?.hash||'#/'
  }};
  rtEngine=await window.mountPartners(settings);
  measure()
 })().catch(()=>{rtPanel=null;resizer.disconnect();box.replaceChildren(h('p',{class:'loading'},invitation?'席位入口不可用，请向主持人索取新的参会邀请。':'圆桌连接失败，请检查网络后重试。'),btn('重新连接',route))});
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
    progress: ['M5 3.5h14v17H5zM3 7h4M3 12h4M3 17h4','M9.7 8h5.8M9.7 12h5.8M9.7 16h3.2'],
    search: ['M16 16l5.1 5.1M17.8 10.4a7.4 7.4 0 1 1-14.8 0 7.4 7.4 0 0 1 14.8 0Z','M6.7 10.3a3.8 3.8 0 0 1 3.8-3.8'],
    shelf: ['M2.8 4.5h4.3v15H2.8zM8.3 3.5h4.1v16H8.3zM3 8h4M9 16h3','M14.1 6.1l4.2-1.2 3.9 13.5-4.1 1.2zM15.1 9.3l4.1-1.1'],
    round: ['M3 10C3 6 6.4 3 12 3s9 3.2 9 7.6-3.8 7.4-9 7.4H9l-5.5 3 1.4-5.5A7 7 0 0 1 3 10Z','M7.5 10.6h.2m4.2 0h.2m4.2 0h.2'],
    guide: ['M12 6c-2.9-2-6-2.2-9.5-1v14c3.5-1.2 6.6-1 9.5 1V6Zm0 0c3-2 6-2.2 9.5-1v14c-3.5-1.2-6.5-1-9.5 1','M5.8 9h2.8M5.8 12h2.8M15.4 9h2.8M15.4 12h2.8'],
    folder: ['M2.4 18.5V5.7Q2.4 4 4 4h5l2.7 2.8H19q1.8 0 1.8 1.5v2.3','M2.3 18.8l1.8-8.2q.2-1.1 1.6-1.1h15q1.5 0 1.2 1.3l-1.7 7.6q-.3 1.6-1.8 1.6H3.5q-1.4 0-1.2-1.2Z'],
    doc: ['M5 3h9l5 5v13H5zM14 3v5h5','M8.7 12h6.6M8.7 15.6h4.1'],
    music: ['M9 16.5c-1.3-1.4-5.3-.4-5.3 1.7 0 2.9 5.3 1.9 5.3-.6V6.5L20 4v11M20 14c-1.5-1.4-5.4-.3-5.4 1.7 0 2.9 5.4 1.7 5.4-.6','M9 9.6l11-2.5'],
    pen: ['M3 20.4q5.7-1 10.3 0t8-.4','M4.5 16.8l1.1-4L16.8 1.9l3.7 3.7L9.2 16.3l-4.7.5Zm10-12.3 3.6 3.6M5.7 13l3.5 3.3'],
    note: ['M3 4h18v12l-5 5H3zM21 16h-5v5','M7.1 8.5h9.7M7.1 12.4h6'],
    translate: ['M2.5 6h12M8.5 3v3M5 9c1 2.9 3.4 5.1 6.1 6.2M12.2 6c-.8 4-3.3 8-9.1 10.2','M12.4 20.5l4.7-11 4.6 11M14.1 17h6'],
    clip: ['M9.6 15.8l6.7-6.7a2 2 0 0 0-2.8-2.8l-7.1 7.1a4 4 0 0 0 5.7 5.7l8.1-8.2a6 6 0 0 0-8.5-8.3L3.8 10.5'],
    region: ['M3 8V4h5M16 4h5v4M21 16v4h-5M8 20H3v-4','M7 9h10v6H7z'],
    image: ['M3 4h18v16H3zM3 16l4.7-4.7 4.3 4.1 3-3 6 5.8','M14.2 8.3a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z'],
    prev: ['M20 12H4M10 5.7 3.7 12l6.3 6.3'],
    next: ['M4 12h16M14 5.7l6.3 6.3-6.3 6.3'],
    save: ['M19.9 11a8.5 8.5 0 1 1-5-6.8','M8 11.8l3.2 3.3 9.2-10'],
    export: ['M4 14v6h16v-6','M12 15V3M7.7 7.4 12 3l4.3 4.4'],
    focus: ['M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5','M8 12h8'],
    cite: ['M4 9.5C4 6.6 6 5 8.5 4.5M16 9.5c0-2.9 2-4.5 4.4-5','M4 9.5h5.5V16H4zM16 9.5h5V16h-5z']
  };
  const templates = new Map();
  function glyph(name) {
    if (!templates.has(name)) {
      const svg = document.createElementNS(NS,'svg');
      Object.entries({viewBox:'0 0 24 24',width:'16',height:'16',class:'mw-glyph mw-'+name,
        'aria-hidden':'true',focusable:'false',fill:'none',stroke:'currentColor',
        'stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round'
      }).forEach(([k,v])=>svg.setAttribute(k,v));
      paths[name].forEach(d=>{
        const path=document.createElementNS(NS,'path');
        path.setAttribute('d',d); path.setAttribute('pathLength','1'); svg.append(path);
      });
      templates.set(name,svg);
    }
    return templates.get(name).cloneNode(true);
  }
  function add(el,name,end=false) {
    if (!name || !el || el.querySelector(':scope > .mw-glyph')) return;
    if (end) el.append(glyph(name)); else el.prepend(glyph(name));
  }
  const icons={home:'progress',adv:'search',nav:'shelf',opera:'music',chapters:'guide',roundtable:'round'};
  const filters={'有中译':'translate','有批注':'note','我的笔记':'pen','Zotero':'shelf'};
  const types={'总谱':'music','缩谱':'music','手稿':'pen','著作':'guide','笔记':'note'};
  function tree(el) {
    const active=new URLSearchParams(location.hash.split('?')[1]||'');
    for(const row of el.querySelectorAll('.branch')) {
      const p=new URLSearchParams(row.hash.split('?')[1]||'');
      const kind=p.get('kind'), filter=p.get('filter');
      const token=kind ? types[kind]||'doc' : filter? filters[filter]||'doc' : p.has('level')?'folder':'shelf';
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
    ['translate','note','clip','pen'].forEach((t,i)=>add(buttons[i],t));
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
