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
  if (!ts.length) { frag.append(text); return frag; }
  const re = new RegExp('(' + ts.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  text.split(re).forEach((part, i) => frag.append(i % 2 ? h('mark', {}, part) : part));
  return frag;
}
const views = { home: document.getElementById('v-home'), other: document.getElementById('v-other') };
const nav = document.querySelector('.wb-nav'), pill = document.querySelector('.wb-nav-pill');
const dash = document.querySelector('.is-dashboard');
function parse() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  const P = new URLSearchParams(qs || '');
  const seg = path.split('/').filter(Boolean);
  if (!seg.length) return { name: 'home', key: 'home' };
  if (seg[0] === 'advanced') return { name: 'adv', key: 'adv' };
  if (seg[0] === 'search') return { name: 'search', key: 'adv', P };
  if (seg[0] === 'nav') return { name: 'nav', key: 'nav', P };
  if (seg[0] === 'doc' && seg[1]) return { name: 'doc', key: 'nav', id: decodeURIComponent(seg[1]), P };
  if (seg[0] === 'help') return { name: 'help', key: 'help' };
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
function route() {
  clearReader(); const r = parse();if(['nav','search'].includes(r.name))lastShelf=location.hash;
  movePill(r.key, first);
  const show = r.name === 'home' ? views.home : views.other;
  const hide = show === views.home ? views.other : views.home;
  if (show === views.home) views.other.replaceChildren();
  if (show === views.other) {
    const fn = { adv: viewAdv, search: viewSearch, nav: viewNav, doc: viewDoc, help: viewHelp }[r.name] || view404;
    views.other.replaceChildren(fn(r));
  }
  hide.hidden = true; show.hidden = false;
  show.classList.remove('wb-in'); void show.offsetWidth; show.classList.add('wb-in');
  if (show === views.home && !first && window.dashboardEnter) window.dashboardEnter(dash);
  if (!first) window.scrollTo({ top: 0, behavior: 'instant' });
  document.title = ({ home: '工作台', adv: '文献检索', search: '检索结果', nav: '文献导航', doc: '阅读', help: '使用说明' }[r.name] || '没有这个页面') + ' · 硕士论文工作台';
  first = false;
}
window.addEventListener('hashchange', route);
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
const link=(t,href,cls='')=>h('a',{href,class:cls},t);
const slug=(id,p={})=>'#/doc/'+encodeURIComponent(id)+(Object.keys(p).length?'?'+new URLSearchParams(p):'');
const code=(id,v)=>'thesis:v1:'+id+':'+v;
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
function save(k,x){try{localStorage.setItem(k,JSON.stringify(x));return true}catch{message('浏览器无法保存，请先导出备份。');return false}}
let msgTimer;
function message(t){$('#msg').hidden=false;$('#msg').textContent=t;clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('#msg').hidden=true,2400)}
let lastShelf='',pack=null, docs=[], activeHandle=null;
const byId=id=>docs.find(x=>x.id===id);
const versions=x=>x.versions||[];
const vals=x=>[...new Set(x.filter(Boolean))];
function blob(key){let e=pack?.index.files?.[key];if(!Array.isArray(e))return null;let [ptr,len,mime]=e;if(!Number.isSafeInteger(ptr)||!Number.isSafeInteger(len)||ptr<0||len<0||ptr+len+pack.base>pack.file.size)throw Error('文件索引异常');return pack.file.slice(pack.base+ptr,pack.base+ptr+len,mime)}
async function content(v){if(v.inline)return v.inline;if(v.publicText)return window.EDITION;if(!v.content)return {pages:[],notes:[]};let b=blob(v.content);if(!b)return {pages:[],notes:[]};return JSON.parse(await b.text())}
function stash(mode,value){
 return new Promise((resolve,reject)=>{
  let op=indexedDB.open('wb-local-source-v1',1);
  op.onupgradeneeded=()=>op.result.createObjectStore('handle');
  op.onerror=()=>reject(op.error);
  op.onsuccess=()=>{let db=op.result;try{
   let s=db.transaction('handle',mode==='get'?'readonly':'readwrite').objectStore('handle');
   let job=mode==='put'?s.put(value,'source'):mode==='remove'?s.delete('source'):s.get('source');
   job.onsuccess=()=>resolve(job.result);job.onerror=()=>reject(job.error)
  }catch(e){reject(e)}finally{db.close()}}
 })
}
function legacy(j){
 let docs=j.entries.map(({entry:e,catalog:c,text:texts})=>{
  let b=c.book,cat=String(e.category),d=c.docs[0];
  return {id:e.id,level:cat.startsWith('primary')?'一手':cat.startsWith('secondary')?'二手':'工作区',region:cat.includes('foreign')?'国外':cat.includes('domestic')?'国内':'待核',kind:d?.kind||'待核',title:b.title,year:b.year,versions:c.docs.map(t=>{
   let a=texts?.find(x=>x.id===t.id)||{}, pp=a.p?.length?a.p:[[1,0]];
   return {title:t.title,count:pp.length,start:pp[0][0],citation:t.citation,inline:{pages:pp.map(([page,i],k)=>({page,text:(a.t||'').slice(i,pp[k+1]?.[1]),zh:a.translation?.[page]||""})),notes:(a.notes||[]).map(n=>({...n,matched:!!n.quote})),attachments:a.attachments||[]}}
  })}
 });return {docs,progress:j.progress,files:{}}
}
async function mount(file,handle=null,restore=false){
 let size=Number(await file.slice(0,8).text()),index;
 if(file.name.endsWith('.json')&&file.size<150e6){let j=JSON.parse(await file.text());if(j.format==='thesis-notes-v1')return importNotes(j);index=legacy(j);size=-8}
 else{if(!Number.isSafeInteger(size)||size<2||size>120e6||size+8>file.size)throw Error('资料包格式不符');index=JSON.parse(await file.slice(8,8+size).text())}
 if(!Array.isArray(index.docs)||!index.docs.every(d=>d.id&&Array.isArray(d.versions)))throw Error('书目索引不完整');
 pack={file,index,base:size+8}; activeHandle=handle;
 if(handle&&!restore)try{await stash('put',handle)}catch{}
 if(!handle&&!restore)await stash('remove').catch(()=>{});
 setLibrary();route();if(!restore)message('已在本机打开 '+index.docs.length+' 条记录。未上传任何文件。');
}
const selectFile=()=>{let f=$('#localfile');f.value='';f.click()};
async function choose(){
 if(!window.showOpenFilePicker)return selectFile();
 try{
  const [handle]=await showOpenFilePicker({id:'thesis',types:[{description:'论文资料与个人备份',accept:{'application/octet-stream':['.thesis','.json']}}]});
  await mount(await handle.getFile(),handle)
 }catch(e){if(e.name!=='AbortError'){message('请选择可读的论文资料包。');selectFile()}}
}
async function detach(){
 await stash('remove').catch(()=>{}); activeHandle=pack=null;lastShelf='';$('#localfile').value='';$('#wb-quick input').value='';setLibrary();location.hash='#/';route()
}
function desk(){
 const personal=pack?.index.progress;
 const p=personal||{title:'《阿尔列基诺》原典对读',subtitle:'打开本机资料，查看论文题目、分章进度与个人笔记。下列公开文献可直接阅读。',stage:'公开阅读',updated:'',argument:[
 '剧本与表演　布索尼怎样区分舞台上的表演和观众的观看？从《新音乐美学构想》第 19 页读起。',
 '音乐组织　从总谱的分曲标题入手，对照序奏、重唱与配乐朗诵的不同写法。',
 '创作与版本　比较亲笔总谱与 1918 年印本，同一场景在两个版本里有哪些差异？'
 ],chapters:[],next:['✱ 对读原典中的表演论述和总谱，再回到亲笔手稿核对。']};
 renderDashboard(dash,{progress:p});dash.classList.toggle('public-mode',!personal);
 $('#publicList')?.remove();$('.db-updated').hidden=!p.updated;$('#article').textContent=p.paper||'单篇论文与学位论文分开记录。打开本机资料后可查看已有记录。';
 $('#open').replaceChildren(icon('db-i-import'),personal?'更换本机资料':'打开本机论文资料');
 $('#mount').textContent=pack?'断开本机资料':'打开本机资料';
 $('#scope').textContent=pack?'本机资料 · '+pack.index.docs.length+' 条':'文献与研究笔记';
 $('#db-h-ch').lastChild.textContent=personal?'分章进度':'原典阅读';
 $('#chapters .db-hint').textContent=personal?'只计学位论文。未确认的章节保留原状态。':'点封面或题名，直接翻阅原件。';
 $('#chapters .db-empty').hidden=!personal;
 $('.db-index [data-jump="chapters"]').lastChild.textContent=personal?'分章进度':'原典阅读';
 $('#paper').hidden=!personal;
 $('#quickread').replaceChildren(...[
 ['1918','1918','印行总谱','分曲与附录'],['a298','A,298','亲笔总谱','十一册'],['entwurf','1916','新音乐美学构想','原文与中译'],
 ...(personal?[['knyt','2018','Knyt','阅读笔记'],['schwarz','1984','Schwarz-Danuser','文集论文']]:[])
 ].filter(a=>byId(a[0])).map(([id,n,t,z])=>h('a',{href:slug(id,id==='entwurf'?{p:20}:{} )},h('i',{},n),h('b',{},t),h('small',{},z+'　↗'))));
 $('#proof').replaceChildren(...[
 ['1918','1918 年总谱','据莱比锡印本核对分曲次序及附录。',{p:8,n:1}],
 ['a298','亲笔手稿 A,298','柏林国立图书馆藏，504 幅图像，分十一册阅读。',{v:1,p:5}],
 ['entwurf','表演与观看','1916 年增订本第 19 页，德文原句与中译。',{p:20,n:1}],
 ...(personal?[['knyt','Knyt','英文预发本 31 页，选段译注与原句对应。',{p:1,n:1}],['schwarz','Schwarz-Danuser','文集印页 449–454，逐页对读德文及译稿。',{}]]:[])
 ].filter(a=>byId(a[0])).map(([id,t,d,p])=>h('a',{href:slug(id,p)},h('strong',{},t),h('span',{},d))));
 $('#publicList')?.remove();
 if(!personal)$('#chapters').append(h('div',{id:'publicList'},docs.filter(d=>d.level==='一手').map(d=>tile(d))));
}
function setLibrary(){
 let local=pack?.index.docs||[];
 let alt=local.find(d=>d.id==='z-674x5mwj');
 if(alt)local=local.filter(d=>d!==alt).concat({...window.CATALOG[2],versions:[...window.CATALOG[2].versions,...alt.versions]});
 docs=[...local,...window.CATALOG.filter(d=>!local.some(l=>l.id===d.id))];
 for(const d of docs){if(!d.level)d.level='工作区';if(!d.region)d.region='待核';if(!d.kind)d.kind='待核'}
 desk()
}
function backup(){
 let a={format:'thesis-notes-v1',data:{}};
 for(const k of Object.keys(localStorage))if(k.startsWith('thesis:v1:'))a.data[k]=read(k,null);
 let url=URL.createObjectURL(new Blob([JSON.stringify(a,null,2)],{type:'application/json'}));let l=link('',url);l.download='工作台新增笔记.json';l.click();setTimeout(()=>URL.revokeObjectURL(url),8000)
}
function importNotes(j){
 for(let [k,v] of Object.entries(j.data||{})){
  if(!k.startsWith('thesis:v1:'))continue;
  if(k==='thesis:v1:jot'&&typeof v==='string'){let w=read(k,'');if(!w.includes(v))save(k,[w,v].filter(Boolean).join('\n'));$('#jot').value=read(k,'')}
  else if(Array.isArray(v)){let old=read(k,[]);save(k,old.concat(v.filter(n=>n&&typeof n.body==='string'&&!old.some(m=>JSON.stringify(m)===JSON.stringify(n)))))}
 }route();message('已合并本机新增笔记。')
}
async function start(){
 bindDashboardJumps(dash);
 $('#localfile').onchange=e=>{let f=e.target.files[0];if(f)mount(f).catch(()=>message('读取失败，请确认资料包完整。'))};
 $('#mount').onclick=()=>pack?detach():choose();$('#open').onclick=choose;$('#backup').onclick=backup;
 $('#jot').value=read('thesis:v1:jot','');
 window.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});
 window.addEventListener('drop',async e=>{
  if(!e.dataTransfer.types.includes('Files'))return;e.preventDefault();
  const f=e.dataTransfer.files[0],item=e.dataTransfer.items[0];if(!f||!/\.(thesis|json)$/i.test(f.name))return message('请选择论文资料包或新增笔记备份。');
  let handle=null;try{handle=await item.getAsFileSystemHandle?.()}catch{}
  try{await mount(f,handle)}catch{message('读取失败，请确认文件完整。')}
 });
 $('#jot').oninput=e=>{$('.jot-status').textContent=save('thesis:v1:jot',e.target.value)?'已在此浏览器保存':'未保存'};
 setLibrary();route();
 try{const handle=await stash('get');if(handle&&!pack&&await handle.queryPermission({mode:'read'})==='granted')await mount(await handle.getFile(),handle,true);
 else if(handle&&!pack){$('#mount').textContent='重连本机资料';$('#mount').onclick=async()=>{if(pack)return detach();try{if(await handle.requestPermission({mode:'read'})==='granted')return await mount(await handle.getFile(),handle)}catch{}selectFile()}}}catch{}
}



const ordered=(xs,fields)=>vals(xs).sort((a,b)=>(fields.indexOf(a)+1||100)-(fields.indexOf(b)+1||100));
function publine(d){
 let issue=d.volume?(d.volume+(d.issue?'('+d.issue+')':'')):(d.issue?'第 '+d.issue+' 期':'');
 return vals([d.author,d.year,d.journal,issue,d.pages]).join(' · ')
}
function cover(d,v){
 let photo=d.publicCover;
 if(!photo&&(v?.cover||d.cover)){let f=blob(v.cover||d.cover);if(f&&f.type.startsWith('image/')){photo=URL.createObjectURL(f);urls.push(photo)}}
 return h('span',{class:'cover'},photo?h('img',{src:photo,loading:'lazy',alt:d.title+' 封面'}):h('span',{},h('small',{},d.year||'—'),d.kind,h('b',{},'≋')))
}
function tile(d,p={},hit=''){
 const v=d.versions[+p.v-1||0],many=d.versions.length;
 let locked=d.locked;
 const n=d.versions.reduce((n,v)=>n+(+v.notes||0),0);
 let rec=h('a',{class:'record','data-id':d.id,href:slug(d.id,p)},cover(d,v),h('div',{},h('h3',{},d.title),
 h('p',{},publine(d)),hit?h('p',{class:'excerpt'},hit):null,
 h('div',{class:'badges'},vals([d.kind,many>1?(d.id==='a298'?many+' 册':many+' 个版本'):'',d.zotero?'Zotero':'',n?n+' 条批注':'',v?.translated?'中译 '+v.translated+' 页':'',locked?'打开资料包后阅读':d.public?'公开原件':'']).map(t=>h('span',{},t)))),h('span',{class:'arrow','aria-hidden':'true'},locked?'本机':'阅读 ›'));
 if(d.id==='a298'&&!hit&&d.versions.length===11){
  const book=h('div',{class:'folio-set'},rec,h('nav',{class:'parts','aria-label':'手稿分册'},d.versions.map((x,i)=>link('第 '+(i+1)+' 册',slug(d.id,{v:i+1})))));
  return book
 }
 return rec
}

function viewNav(r){
 const P=r.P, state=Object.fromEntries(P), {level,region,kind,filter}=state;
 const kinds=['著作','论文','学位论文','总谱','缩谱','手稿','台本','书信','日记','笔记','待核'];
 const url=values=>'#/nav?'+new URLSearchParams(values);
 const tree=h('aside',{class:'lib-tree','aria-label':'文献分类'},h('h2',{},'我的书库'));
 const row=(name,count,values,depth,on)=>h('a',{class:'branch t'+depth,href:url(values),'aria-current':on?'true':null},h('span',{},name),h('small',{},count));
 const primary=docs.filter(x=>x.level!=='工作区');
 tree.append(row('全部文献',primary.length,{},0,!level&&!filter));
 for(const L of ['一手','二手']){
  let group=docs.filter(d=>d.level===L);if(!group.length)continue;
  tree.append(row(L+'文献',group.length,{level:L},0,level===L&&!region));
  for(let R of ['国内','国外','待核']){
   let list=group.filter(d=>d.region===R);if(!list.length)continue;
   let open=level===L&&region===R;
   tree.append(row(R,list.length,{level:L,region:R},1,open&&!kind));
   if(open||level===L&&!region||!pack)for(const K of ordered(list.map(d=>d.kind),kinds))
    tree.append(row(K,list.filter(d=>d.kind===K).length,{level:L,region:R,kind:K},2,open&&kind===K))
  }
 }
 let work=docs.filter(x=>x.level==='工作区');
 if(work.length){
  tree.append(row('工作资料',work.length,{level:'工作区'},0,level==='工作区'&&!kind));
  if(level==='工作区')for(let K of ordered(work.map(x=>x.kind),kinds))tree.append(row(K,work.filter(d=>d.kind===K).length,{level,kind:K},1,kind===K))
 }
 const shelves={'有中译':d=>d.versions.some(v=>v.translated),'有批注':d=>d.versions.some(v=>v.notes||read(code(d.id,d.versions.indexOf(v)),[]).length),'Zotero':d=>d.zotero,'我的笔记':d=>d.versions.some((v,i)=>read(code(d.id,i),[]).length)};
 tree.append(h('h2',{},'常用'));
 for(let [f,test] of Object.entries(shelves)){let n=docs.filter(test).length;if(n)tree.append(row(f,n,{filter:f},1,f===filter))}
 const src=filter&&Object.hasOwn(shelves,filter)?docs.filter(shelves[filter]):(level?docs:primary).filter(d=>(!level||d.level===level)&&(!region||d.region===region)&&(!kind||d.kind===kind));
 const box=h('div',{class:'records'}),num=h('small'),q=h('input',{type:'search',placeholder:'在当前分类找题名、作者…','aria-label':'在当前分类查找'});
 const sort=h('select',{'aria-label':'排序'},['常用优先','年份从新到旧','年份从旧到新','按题名'].map(s=>h('option',{},s)));
 function refresh(){
  let list=src.filter(d=>norm(d.title+' '+publine(d)).includes(norm(q.value)));
  if(sort.selectedIndex===3)list.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN'));
  else if(sort.selectedIndex)list.sort((a,b)=>(sort.selectedIndex===1?-1:1)*((parseInt(a.year)||0)-(parseInt(b.year)||0)));
  num.textContent=list.length+' 条';box.replaceChildren(...list.map(d=>tile(d)));
  if(!list.length)box.append(h('p',{class:'empty'},'这一分类下没有符合条件的文献。'))
 }
 const caption=filter||[level?(level==='工作区'?'工作资料':level+'文献'):'全部文献',region,kind].filter(Boolean).join(' / ');
 q.oninput=sort.onchange=refresh;refresh();
 return h('div',{class:'library'},tree,h('section',{class:'lib-list'},h('div',{class:'lib-tools'},h('b',{},caption),num,q,sort),box))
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
 const kind=make('类型',vals(docs.map(x=>x.kind))),source=make('来源',['Zotero','有批注','有中译']),level=make('性质',vals(docs.map(x=>x.level)));
 const year=t=>h('input',{type:'number',min:1000,max:3000,'aria-label':t,placeholder:t}),from=year('起始年'),until=year('截止年');
 form.append(rows,h('div',{class:'qopts'},level,kind,source,from,until));
 form.onsubmit=e=>{e.preventDefault();let terms=[...rows.children].map(row=>[row.children[0].value||'与',row.children[1].value,row.children[2].value.trim()]).filter(t=>t[2]);location.hash='#/search?'+new URLSearchParams({terms:JSON.stringify(terms),kind:kind.value,level:level.value,source:source.value,from:from.value,until:until.value})};
 return h('div',{},pageHead([['工作台','#/'],['文献检索']],'文献检索','可组合多组条件。正文只查有文字层或转录的页面，手稿与谱面以原图为准。'),form,
 h('div',{class:'shelf'},h('h2',{},'常用文献'),h('div',{class:'records'},['1918','a298','entwurf','knyt','schwarz','1917'].map(byId).filter(Boolean).map(x=>tile(x)))))
}
function norm(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/[\u3400-\u9fff]/g,c=>window.T2S?.[c]||c).replace(/\s+/g,' ')}
function viewSearch(r){
 const P=r.P, q=P.get('q')||'',asked=P.get('terms');
 let cond=terms(q).map(t=>[t.startsWith('-')?'非':'与',t.startsWith('标题:')?'题名':'全字段',t.replace(/^(-|标题:)/,'')]);
 if(asked)try{let a=JSON.parse(asked);if(Array.isArray(a)&&a.every(x=>Array.isArray(x)&&typeof x[2]==='string'))cond=a}catch{}
 let pos=cond.find(c=>c[0]!=='非')?.[2]||'';
 let out=h('div',{class:'records'}),status=h('p',{role:'status'},'正在检索…'),sort=h('select',{'aria-label':'排序'},['相关度','由新到旧','由旧到新'].map(s=>h('option',{},s)));
 let root=h('div',{},pageHead([['工作台','#/'],['文献检索','#/advanced'],['结果']],cond.map(x=>x[2]).join(' · ')||'检索结果',''),h('div',{class:'shelf'},h('div',{class:'qopts'},status,sort,link('调整条件','#/advanced')),out));
 let rev=revision,hits=[];
 function draw(){
  hits.sort((a,b)=>sort.selectedIndex?(sort.selectedIndex===1?-1:1)*((+a.d.year||0)-(+b.d.year||0)):b.rank-a.rank);
  out.replaceChildren(...hits.map(x=>tile(x.d,x.p,x.hit)))
 }
 sort.onchange=draw;
 const match=(s,t)=>t.split('|').some(v=>v&&s.includes(norm(v)));
 (async()=>{
  let list=docs.filter(d=>(!P.get('kind')||P.get('kind')===d.kind)&&(!P.get('level')||P.get('level')===d.level)&&(!P.get('from')||+d.year>=+P.get('from'))&&(!P.get('until')||+d.year<=+P.get('until'))&&(!P.get('source')||(P.get('source')==='Zotero'?d.zotero:d.versions.some(v=>P.get('source')==='有批注'?v.notes:v.translated))));
  let errors=0;
  for(let [i,d] of list.entries()){
   if(rev!==revision)return;
   if(i%12===0){status.textContent='已查 '+i+' / '+list.length+'　命中 '+hits.length;await new Promise(r=>setTimeout(r,0))}
   let m=norm(d.title+' '+publine(d)),tags=cond.map(([op,key,t])=>key==='题名'?match(norm(d.title),t):key==='作者'?match(norm(d.author),t):key==='全字段'&&match(m,t)),p={},hit='',rank=tags.filter(Boolean).length;
   if(cond.some((c,i)=>!tags[i]&&!['题名','作者'].includes(c[1])))for(const [iv,v] of d.versions.entries()){
    let a;try{a=await content(v)}catch{errors++;continue}
    let lines=[...(a.pages||[]).flatMap(pg=>[['原文',pg.text,pg.page],['中译',pg.zh,pg.page]]),...(a.notes||[]).concat(read(code(d.id,iv),[]),a.attachments||[]).map(n=>['笔记',(n.body||'')+' '+(n.quote||''),n.page])];
    for(let [key,s,n] of lines){if(!s)continue;let txt=norm(s);
     cond.forEach(([op,field,t],i)=>{if(!tags[i]&&(key===field||field==='全字段')&&match(txt,t)){tags[i]=true;
      if(!hit&&op!=='非'){p={v:iv+1,p:n||v.start||1,q:t};let j=Math.max(0,txt.indexOf(norm(t.split('|')[0]))-28);hit=key+' · '+s.slice(j,j+115)}}})
    }if(tags.every(Boolean))break
   }
   if(tags.reduce((a,v,i)=>cond[i][0]==='非'?a&&!v:i&&cond[i][0]==='或'?a||v:a&&v,true))hits.push({d,p,hit,rank})
  }
  if(rev!==revision)return;status.textContent='找到 '+hits.length+' 条文献'+(errors?'　'+errors+' 个版本未能检索':'');draw()
 })().catch(()=>status.textContent='部分记录无法读取，请检查资料包。');
 return root
}
function viewHelp(){
 return h('div',{},pageHead([['工作台','#/'],['使用说明']],'使用说明','公开文献可直接阅读。私人资料由本机浏览器读取。'),
 h('div',{class:'wb-help'},h('div',{},
 h('h2',{},'打开论文资料'),h('p',{},'把 .thesis 文件拖到网页上，或点“打开本机资料”选取文件。Chrome 或 Edge 可记住文件句柄，权限到期后点“重连本机资料”。普通文件选择只在当前页面有效。断开后，原文件仍在本机。'),
 h('p',{},'资料包里有私人原件，请勿分享。工作台不会把文件发到服务器。旧工作台的 JSON 可用于查看文字，原件和双语定位请用完整资料包。'),
 h('h2',{},'对读与批注'),h('p',{},'按 ← → 翻页。在左栏切换“原页”和“文字”。有文字层时直接划选。扫描图先点“框选”，拖出需要的区域。点击黄色原句，右栏显示对应笔记。蓝色底纹是检索命中。没有唯一匹配的句子只列待核。印页和 PDF 页分开显示。译文按已有覆盖范围呈现。'),
 h('p',{},'选完后点颜色即可高亮，也可以点“写笔记”。随手记和新增批注仅保存在当前浏览器，清理站点数据前请导出。换设备后可从“导入笔记备份”合并。避免在公共设备使用，同一 GitHub Pages 账号下的项目共享浏览器来源。'),
 h('h2',{},'文献检索'),h('p',{},'按 Ctrl K 或 / 快速检索。空格表示同时出现，竖线表示任选，减号排除，标题: 限题名。文献检索页可按字段、年份、文献类型及批注状态筛选。'),
 h('h2',{},'公开原件与来源'),h('p',{},'1918 年总谱据 IMSLP 公版扫描，扫描者 Konrad Stein。1916 年增订本据 Wikimedia Commons 公版影印，原文节录与中译、编者注单列。手稿据柏林国立图书馆 Mus.Nachl. F. Busoni A, 298（Public Domain Mark 1.0）。十一册为阅读分段。'),
 window.CATALOG.map(d=>h('p',{},link(d.title+' ↗',d.ref)))),h('aside',{class:'wb-panel'},h('h3',{},'本机资料'),btn('选择资料包',choose),btn('导入笔记备份',selectFile),btn('导出新增笔记',backup),pack?btn('断开本机资料',detach):null)))
}



let revision=0, urls=[], current=null, loader=null, prevKey='', prevPack=null, zoom=100;
const colors=['#ffe389','#94dfbe','#96ceff','#ffc1ca','#cfbaf7'];
function clearReader(){
 revision++;current?.dispose();current=null;urls.forEach(u=>URL.revokeObjectURL(u));urls=[];
 document.body.classList.remove('reading');$('.inkpop')?.remove();
 if(!location.hash.startsWith('#/doc/')||prevPack!==pack){loader?.destroy().catch(()=>{});loader=null;prevKey='';prevPack=null}
}
async function pdfFile(v,file,key){
 const lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',document.baseURI).href;
 if(loader&&prevKey===key&&prevPack===pack)return [lib,await loader.promise];
 loader?.destroy().catch(()=>{});prevPack=pack;prevKey=key;
 const options={isEvalSupported:false,cMapUrl:new URL('cmaps/',document.baseURI).href,cMapPacked:true,standardFontDataUrl:new URL('standard_fonts/',document.baseURI).href,wasmUrl:new URL('wasm/',document.baseURI).href};
 if(v.publicText)options.url=new URL('busoni.pdf',document.baseURI).href;
 else{
  class LocalRange extends lib.PDFDataRangeTransport{
   requestDataRange(first,last){file.slice(first,last).arrayBuffer().then(raw=>{if(!this.closed)this.onDataRange(first,new Uint8Array(raw))}).catch(()=>message('本机资料读取中断，请重新选择文件。'))}
   abort(){this.closed=true}
  }
  options.range=new LocalRange(file.size,new Uint8Array(await file.slice(0,131072).arrayBuffer()));
  Object.assign(options,{length:file.size,rangeChunkSize:131072,disableAutoFetch:true,disableStream:true})
 }
 loader=lib.getDocument(options);return [lib,await loader.promise]
}
function viewDoc(r){
 let d=byId(r.id),back=link('‹ 返回书库','#/nav','back');
 if(!d||d.locked)return h('div',{class:'denied'},back,h('h1',{},d?.title||'此文献需要本机资料'),h('p',{},d?publine(d):''),h('p',{},d?.reason||'请在自己的设备上选择论文资料包。'),btn('打开本机资料',choose,{class:'wb-btn'}),d?link('出版来源 ↗',d.ref):null);
 document.body.classList.add('reading');
 const iv=Math.max(0,Math.min(d.versions.length-1,parseInt(r.P.get('v')||1)-1||0)),v=d.versions[iv];
 let root=h('article',{class:'reader'},h('p',{},'正在打开原件…')),rev=revision;
 content(v).then(a=>{if(rev===revision)current=reader(root,r,d,iv,v,a,rev)}).catch(e=>{console.error(e.name);root.replaceChildren(back,h('p',{},'此版本的数据无法读取。请重连资料包。'))});
 return root
}
function reader(root,r,d,iv,v,a,rev){
 const key=code(d.id,iv), isMs=d.id==='a298',isScore=d.id==='1918'&&iv===0,
 min=+v.start||1,max=min+(+v.count||1)-1,
 pg=Math.max(min,Math.min(max,parseInt(r.P.get('p'))||v.default||(isScore?8:isMs?[5,1,2,2,2,1,2,2,1,1,2][iv]:min)));
 const file=v.file?blob(v.file):null,isPDF=v.publicText||file?.type==='application/pdf',scan=!!(isPDF||v.scan||file?.type.startsWith('image/'));
 const findPage=n=>(a.pages||[]).find(x=>x.page===n)||{};
 if(isMs&&iv===0&&!v.scan){let t=window.CATALOG[1].versions[0].inline;if(!findPage(5).text)Object.assign(findPage(5),t.pages[0]);a.notes=(a.notes||[]).concat(t.notes)}
 if(isScore&&!v.scan){
  let publ=window.CATALOG[0].versions[0].inline;
  for(let pt of publ.pages){let item=findPage(pt.page);if(!item.text)Object.assign(item,pt)}
  a.notes=(a.notes||[]).concat(publ.notes||[])
 }
 const page=findPage(pg), label=n=>isMs?'扫描 '+((v.offset??[0,46,93,140,186,231,276,323,370,414,459][iv])+n)+' · 册内 '+n:isScore?(n<=7?'前置页 '+n:'印页 '+(n-7)):(d.id==='knyt'?'预发本第 '+n+' 页':findPage(n).label?'原页 '+findPage(n).label:(isPDF?'PDF 第 '+n+' 页':'第 '+n+' 页'));
 let own=read(key,[]),fixed=a.notes||[],all=fixed.concat(own);
 const idx=Number(r.P.get('n'))-1,chosen=all[idx];
 let mode=r.P.get('mode')==='text'&&page.text?'text':scan?'scan':'text';
 if(chosen?.lang==='original'&&chosen.matched&&!chosen.rectangles?.length&&!chosen.boxes?.length&&page.text)mode='text';
 let tab=chosen?'笔记':page.zh?'中译':'笔记',rectMode=false,viewport=null,task=null,disposeLayer=()=>{},disposed=false,lastInk=read('thesis:ink',0),filter='',query='',active=null;
 let source=h('div',{class:'read-source'}),plane=h('div',{class:'plane'}),side=h('div',{class:'read-side'}),detail=h('div',{class:'side-scroll'}),sideTop=h('div',{class:'side-tabs'}),bar=h('div',{class:'strip'}),title=h('div',{class:'rd-title'});
 const param=(n,more={})=>slug(d.id,{v:iv+1,p:n,...(mode==='text'?{mode}:{}),...more});
 const go=(n,more={})=>{if(n<min||n>max)return;location.hash=param(n,more)};
 const titleMeta=h('div',{class:'rd-meta'},publine(d),d.zotero?'　·　Zotero':'');
 const titleEl=h('div',{class:'rd-heading'},h('h1',{title:d.title},d.title),titleMeta);
 const vers=h('div',{class:'wb-vers'},h('span',{class:'wb-vers-main',title:v.title},h('i'),v.title),d.versions.length>1?h('details',{},h('summary',{},(isMs?'切换分册':'其他版本')+' · '+(isMs?d.versions.length:d.versions.length-1)),h('ul',{},d.versions.map((w,j)=>j!==iv?h('li',{},link(w.title,slug(d.id,{v:j+1}))):null))):null);
 const cite=()=>{let dialog=h('dialog',{class:'cite'},h('h2',{},'引用与版本'),h('p',{},v.citation||[d.title,publine(d)].join(' · ')),h('p',{},label(pg)+(isPDF?'　/　PDF '+pg:'')),v.catalogNote?h('p',{},v.catalogNote):null,d.ref?link('查看公开来源 ↗',d.ref):null);
  dialog.append(h('div',{},btn('复制引用',async()=>{try{await navigator.clipboard.writeText(dialog.querySelector('p').innerText+'　'+label(pg));message('已复制引用')}catch{message('请选中文字复制')}}),btn('关闭',()=>dialog.close())));document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal()};
 const back=link('‹ 返回书库',lastShelf||'#/nav','back');
 const parts=isMs?h('select',{'aria-label':'手稿分册',onchange:e=>location.hash=slug(d.id,{v:e.target.value})},d.versions.map((w,j)=>h('option',{value:j+1,selected:iv===j},'第 '+(j+1)+' 册'))):vers;
 title.append(back,titleEl,parts,btn('引用',cite),btn('专注',e=>{root.classList.toggle('focus');e.currentTarget.textContent=root.classList.contains('focus')?'退出专注':'专注'}));
 const input=h('input',{type:'number',min,max,value:pg,'aria-label':'跳至页序',onchange:e=>go(+e.target.value),onkeydown:e=>{if(e.key==='Enter')go(+e.target.value)}});
 const turn=h('div',{class:'turn'},btn('上一页',()=>go(pg-1),{disabled:pg===min,'aria-label':'上一页'}),input,h('small',{},'/ '+max),btn('下一页',()=>go(pg+1),{disabled:pg===max,'aria-label':'下一页'}),h('b',{},label(pg)));
 const switchBtn=btn('原页',()=>setMode('scan'),{disabled:!scan});
 const textBtn=btn('文字',()=>setMode('text'),{disabled:!page.text});
 const rectBtn=btn('框选',()=>{rectMode=!rectMode;plane.classList.toggle('pdfBoxMode',rectMode);rectBtn.setAttribute('aria-pressed',String(rectMode));if(rectMode)message('拖动框选谱面或扫描区，松开后选颜色或写笔记。')});
 const mag=btn(zoom+'%',()=>scale(100),{title:'恢复适宽'});
 function scale(n){zoom=Math.max(65,Math.min(240,n));mag.textContent=zoom+'%';plane.style.width=zoom+'%';source.style.setProperty('--txt',18*zoom/100+'px')}
 const controls=h('div',{class:'controls'},switchBtn,textBtn,rectBtn,btn('−',()=>scale(zoom-10),{'aria-label':'缩小'}),mag,btn('＋',()=>scale(zoom+10),{'aria-label':'放大'}));
 let toc=(a.toc||[]).filter(t=>t.page>=min&&t.page<=max);
 const menu=toc.length?h('select',{'aria-label':'目录',onchange:e=>go(+e.target.value)},h('option',{value:'',disabled:true,selected:true},'目录'),toc.map(t=>h('option',{value:t.page},t.title))):null;
 bar.append(turn,...(menu?[menu]:[]),controls);
 side.append(sideTop,detail);
 const main=h('div',{class:'read-main'},bar,source);
 const grip=h('div',{class:'grip',role:'separator','aria-label':'拖动调整对读宽度',title:'拖动调整对读宽度'});
 const area=h('div',{class:'read-area'},main,grip,side);
 root.replaceChildren(title,area);
 area.style.setProperty('--col',read('thesis:width',60)+'%');
 grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);grip.onpointermove=p=>{let b=area.getBoundingClientRect(),width=Math.max(32,Math.min(76,100*(p.clientX-b.left)/b.width));area.style.setProperty('--col',width+'%')};grip.onlostpointercapture=()=>{grip.onpointermove=null;save('thesis:width',parseFloat(area.style.getPropertyValue('--col')))}};
 const palette=(fn,cur=-1)=>h('span',{class:'palette'},colors.map((c,i)=>btn('',()=>fn(i),{class:'ink'+(cur===i?' picked':''),style:'--ink:'+c,'aria-label':['黄色','绿色','蓝色','粉色','紫色'][i]})));
 function precise(n){
  if(!n.matched)return false;
  if(n.lang==='area'||n.lang==='pdf')return !!n.boxes?.length;
  let text=findPage(n.page)[n.lang==='translation'?'zh':'text']||'',q=n.quote;if(!q)return false;
  return Number.isInteger(n.at)?text.slice(n.at,n.at+q.length)===q:text.indexOf(q)>=0&&text.indexOf(q)===text.lastIndexOf(q)
 }
 function showNote(ns,reveal=true){
  let n=ns[0];active=n;tab='笔记';filter='';query='';paintSide(ns);root.querySelectorAll('[data-note]').forEach(el=>el.classList.toggle('hit',el.dataset.note.split(',').includes(String(all.indexOf(n)))));
  if(reveal)root.querySelector('[data-note].hit')?.scrollIntoView({block:'center',inline:'nearest'});
  if(matchMedia('(max-width:800px)').matches)side.scrollIntoView({block:'start'})
 }
 function storeNote(){all=fixed.concat(own);return save(key,own)}
 function create(mark,ink,focus){
  $('.inkpop')?.remove();getSelection()?.removeAllRanges();
  const note={...mark,page:pg,label:label(pg),body:'',source:'我的笔记',ink,created:Date.now(),matched:mark.lang!=='page'};
  own.push(note);storeNote();repaint();showNote([note],false);if(focus)detail.querySelector('textarea')?.focus()
 }
 function pop({x,y,...mark}){
  if(disposed)return;$('.inkpop')?.remove();
  let el=h('div',{class:'inkpop'},palette(i=>{lastInk=i;save('thesis:ink',i);create(mark,i,false)}),btn('写笔记',()=>create(mark,lastInk,true)),btn('×',()=>el.remove(),{'aria-label':'取消'}));
  document.body.append(el);el.style.left=Math.max(6,Math.min(innerWidth-el.offsetWidth-8,x-el.offsetWidth/2))+'px';el.style.top=(y<85?y+14:Math.min(y-65,innerHeight-65))+'px'
 }
 function selectable(text,lang){
  const box=h('div',{class:'typeset',lang:lang==='translation'?'zh-CN':''});
  let ranges=all.flatMap((n,i)=>{
   if(n.page!==pg||n.lang!==lang||!precise(n))return [];
   const start=n.at??text.indexOf(n.quote);return [{start,end:start+n.quote.length,n,i}]
  }),stops=vals([text.length,...ranges.flatMap(x=>[x.start,x.end])]).sort((a,b)=>a-b);
  let start=0;for(let end of stops){
   let match=ranges.filter(z=>start>=z.start&&end<=z.end),s=text.slice(start,end);
   box.append(match.length?h('span',{role:'button',tabindex:0,onkeydown:e=>{if(['Enter',' '].includes(e.key))e.currentTarget.click()},class:'anchor','data-note':match.map(x=>x.i).join(','),style:'--ink:'+colors[match[0].n.ink||0],onclick:()=>{if(getSelection().isCollapsed)showNote(match.map(m=>m.n),false)}},s):marked(s,terms(r.P.get('q')||'')));start=end
  }
  box.addEventListener('pointerup',()=>setTimeout(()=>{
   let s=getSelection();if(!s.rangeCount||s.isCollapsed||!box.contains(s.anchorNode)||!box.contains(s.focusNode))return;
   let rg=s.getRangeAt(0),before=rg.cloneRange();before.selectNodeContents(box);before.setEnd(rg.startContainer,rg.startOffset);
   let at=before.toString().length,quote=rg.toString();if(!quote.trim()||text.slice(at,at+quote.length)!==quote)return;
   let b=rg.getBoundingClientRect();pop({lang,at,quote,x:b.left+b.width/2,y:b.top})
  },10));return box
 }
 function noteCard(n,expanded=false){
  let mine=own.includes(n),ok=precise(n),pending=!ok&&n.lang!=='page';
  let t=n.page?(n.label&&d.id!=='knyt'&&!isMs&&!isScore&&n.source==='Zotero'?'标注页 '+n.label+' · PDF '+n.page:label(n.page)):'页码待核';
  const jump=()=>{if(!n.page||n.page<min||n.page>max)return showNote([n],false);
   if(n.page!==pg)return go(n.page,{n:all.indexOf(n)+1,...(n.lang==='area'||n.lang==='pdf'?{mode:'scan'}:{})});
   if(ok&&n.lang==='original'&&page.text&&!(n.rectangles?.length||n.boxes?.length))setMode('text');
   if(ok&&['area','pdf'].includes(n.lang))setMode('scan');
   showNote([n])};
  const box=h('article',{class:'memo'+(expanded?' chosen':''),style:'--ink:'+colors[n.ink||0]},
   h('button',{type:'button',class:'memo-top',onclick:jump},h('b',{},t),h('small',{},n.source||'笔记',' · ',pending?'待核':({area:'框选',pdf:'原页',page:'页注',original:'原文',translation:'中译'}[n.lang]||'笔记'))),
   n.quote?h('blockquote',{onclick:jump},n.quote):null);
  if(mine&&expanded){
   let saved=h('small',{},'本机自动保存'),edit=h('textarea',{placeholder:'写下想法，或记录这段材料如何支撑论点…','aria-label':'编辑笔记'},n.body);
   edit.oninput=()=>{n.body=edit.value;saved.textContent=storeNote()?'已保存到本机':'未保存'};
   const del=btn('删除',()=>{if(del.textContent==='删除'){del.textContent='确认删除';return}own=own.filter(x=>x!==n);active=null;storeNote();repaint();paintSide()});
   box.append(edit,h('div',{class:'edit-controls'},palette(i=>{n.ink=i;storeNote();repaint();showNote([n],false)},n.ink),saved,del))
  }else box.append(h('p',{onclick:jump},n.body||'仅高亮'));
  return box
 }
 function paintSide(ns=[]){
  sideTop.replaceChildren(...['中译','笔记','附件'].map(t=>btn(t+(t==='笔记'?' '+all.length:t==='附件'?' '+(a.attachments||[]).length:''),()=>{tab=t;active=null;paintSide()},{'aria-pressed':String(t===tab)})),btn('＋ 写笔记',()=>create({lang:'page'},lastInk,true),{class:'add-note'}));
  detail.replaceChildren();detail.scrollTop=0;
  if(tab==='中译'){
   detail.append(h('div',{class:'side-caption'},label(pg),'　/　中译',v.translated?'　·　有译文 '+v.translated+' 页':''));
   if(page.zh)detail.append(selectable(page.zh,'translation'));
   else detail.append(h('p',{class:'empty'},'此页暂无对照译文。'),...(a.pages||[]).filter(p=>p.zh).slice(0,12).map(p=>link(label(p.page),param(p.page),'jump')));
   if(a.edition?.scope)detail.append(h('p',{class:'subtle'},a.edition.scope));return
  }
  if(tab==='附件'){
   if(file){let u=URL.createObjectURL(file);urls.push(u);detail.append(h('a',{href:u,download:v.filename||'原件',class:'jump'},'另存本机原件'))}
   for(let t of a.attachments||[])detail.append(h('details',{class:'attachment'},h('summary',{},t.title||'资料'),h('div',{},t.body)));
   if(!a.attachments?.length)detail.append(h('p',{class:'empty'},'没有附加的阅读记录。'));return
  }
  if(ns.length){
   detail.append(btn('‹ 全部笔记',()=>{active=null;paintSide()}),...ns.map(n=>noteCard(n,true)));
   if(ns[0]?.lang==='translation'&&page.zh)detail.append(selectable(page.zh,'translation'));
   else if(page.zh)detail.append(h('details',{class:'attachment',open:true},h('summary',{},'本页中译'),selectable(page.zh,'translation')));
   return
  }
  let search=h('input',{type:'search',placeholder:'查找原句和笔记',value:query,'aria-label':'筛选笔记'}),list=h('div',{class:'memo-list'});
  let select=h('select',{'aria-label':'笔记范围'},['全部','本页','我的','Zotero','待核'].map(t=>h('option',{selected:t===filter},t)));
  let fill=()=>{list.replaceChildren();let shown=all.filter(n=>(!query||norm(n.body+' '+n.quote).includes(norm(query)))&&(!filter||filter==='全部'||filter==='本页'&&n.page===pg||filter==='我的'&&own.includes(n)||filter==='Zotero'&&n.source==='Zotero'||filter==='待核'&&!precise(n)&&n.lang!=='page'));
   let groups=[['本页',shown.filter(n=>n.page===pg)],['其他页',shown.filter(n=>n.page!==pg)]];
   if(!shown.length)list.append(h('p',{class:'empty'},'这里还没有笔记。选中文字即可高亮，扫描页可用“框选”。也可以直接写页注。'));
   for(const [title,m] of groups)if(m.length)list.append(h('div',{class:'side-caption'},title+' · '+m.length),...m.map(n=>noteCard(n)))};
  search.oninput=()=>{query=search.value;fill()};select.onchange=()=>{filter=select.value;fill()};
  detail.append(h('div',{class:'filter-notes'},search,select),list);fill()
 }
 function overlays(){
  plane.querySelectorAll('.overlay').forEach(el=>el.remove());
  for(const [i,n] of all.entries()){
   if(n.page!==pg||!precise(n)||n.lang==='translation')continue;
   let boxes=n.boxes||[];
   if(viewport&&n.rectangles?.length)boxes=n.rectangles.map(rr=>{let [x,y,x1,y1]=viewport.convertToViewportRectangle(rr);return [Math.min(x,x1)/viewport.width*100,Math.min(y,y1)/viewport.height*100,Math.abs(x1-x)/viewport.width*100,Math.abs(y1-y)/viewport.height*100]});
   for(let [x,y,w,h] of boxes)plane.append(btn('',()=>{if(getSelection().isCollapsed)showNote([n],false)},{class:'overlay'+(n===active?' hit':''),'data-note':i,'aria-label':n.quote||'查看框选笔记',style:'--ink:'+colors[n.ink||0]+';left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'}))
  }
 }
 function repaint(){
  if(mode==='text'||!scan){source.replaceChildren(h('div',{class:'transcript'},h('div',{class:'side-caption'},label(pg)+'　/　原文文字层'),page.text?selectable(page.text,'original'):h('p',{},'本条没有可读的文字层。请查看附件或原页。')))}
  else {if(!source.contains(plane))source.replaceChildren(plane);overlays()}
 }
 function setMode(m){
  mode=m;switchBtn.setAttribute('aria-pressed',String(mode==='scan'));textBtn.setAttribute('aria-pressed',String(mode==='text'));rectBtn.hidden=mode==='text';repaint()
 }
 plane.onpointerdown=e=>{
  if(!rectMode||e.button!==0)return;e.preventDefault();let r=plane.getBoundingClientRect();let left=e.clientX-r.left,top=e.clientY-r.top;
  let shape=h('div',{class:'shape'});plane.append(shape);plane.setPointerCapture(e.pointerId);
  const calc=p=>{let x=Math.max(0,Math.min(r.width,p.clientX-r.left)),y=Math.max(0,Math.min(r.height,p.clientY-r.top));return [Math.min(x,left)/r.width*100,Math.min(y,top)/r.height*100,Math.abs(x-left)/r.width*100,Math.abs(y-top)/r.height*100]};
  plane.onpointermove=p=>{let [x,y,w,z]=calc(p);shape.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+z+'%'};
  plane.onpointerup=p=>{plane.onpointermove=plane.onpointerup=null;let b=calc(p);shape.remove();rectBtn.click();if(b[2]>.35&&b[3]>.25)pop({x:p.clientX,y:p.clientY,boxes:[b],lang:'area'})};
  plane.onpointercancel=()=>{shape.remove();plane.onpointermove=plane.onpointerup=null}
 };
 async function render(){
  if(!scan)return;
  plane.replaceChildren(h('div',{class:'loading'},'正在载入原页…'));
  try{
   if(isPDF){
    let [lib,pdf]=await pdfFile(v,file,key);if(disposed)return;
    let p=await pdf.getPage(pg);if(disposed)return;
    let width=p.getViewport({scale:1}).width;viewport=p.getViewport({scale:Math.min(4,1950/width)});
    let canvas=h('canvas',{width:Math.ceil(viewport.width),height:Math.ceil(viewport.height),'aria-label':'原件 · '+label(pg)});
    task=p.render({canvasContext:canvas.getContext('2d'),viewport});await task.promise;if(disposed)return;
    plane.replaceChildren(canvas);overlays();
    if(window.pdfSelection){window.pdfSelection(lib,p,viewport,plane,sel=>pop({...sel,lang:'pdf'})).catch(()=>{});disposeLayer=()=>window.pdfSelection.clear?.(plane)}
   }else{
    let url,remote;
    if(v.scan==='score')url='score/'+(pg===1?'cover':pg<=7?'front-'+pg:String(pg-7).padStart(3,'0'))+'.png';
    else if(v.scan==='ms'){
     let seq=pg+v.offset;remote='https://content.staatsbibliothek-berlin.de/dc/PPN857444409-'+String(seq).padStart(8,'0')+'/full/max/0/default.jpg';
     url=window.PREVIEWS.includes(seq)?'a298/'+String(seq).padStart(4,'0')+'.jpg':remote;
     titleMeta.append(' · 叶号 '+window.LEAVES[seq-1])
    }else{url=URL.createObjectURL(file);urls.push(url)}
    let im=h('img',{src:url,referrerpolicy:'no-referrer',alt:d.title+' · '+label(pg),draggable:'false'});await im.decode();if(disposed)return;plane.replaceChildren(im);overlays()
   }
   if(chosen&&precise(chosen)&&mode==='scan'&&active===chosen)plane.querySelector('.hit')?.scrollIntoView({block:'center'});
  }catch(err){if(!disposed){console.error(err.name,err.message?.slice(0,120));plane.replaceChildren(h('div',{class:'empty'},'原页未能载入。',btn('重新载入',()=>{loader=null;render()}),v.scan==='ms'?btn('打开本机资料',choose):null))}}
 }
 const esc=e=>{if(e.key==='Escape'){$('.inkpop')?.remove();root.classList.remove('focus');if(rectMode)rectBtn.click()}if(e.target.matches('textarea,input,select')||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;if(e.key==='ArrowLeft')go(pg-1);if(e.key==='ArrowRight')go(pg+1)};
 const away=e=>{if(!e.target.closest('.inkpop'))$('.inkpop')?.remove()};
 document.addEventListener('keydown',esc);document.addEventListener('pointerdown',away);
 setMode(mode);scale(zoom);paintSide();if(chosen&&chosen.page===pg)showNote([chosen],mode==='text');render();
 return {dispose(){disposed=true;task?.cancel();disposeLayer();document.removeEventListener('keydown',esc);document.removeEventListener('pointerdown',away)}}
}


function view404() { return h('div', { class: 'wb-empty' }, '没有这个页面。', h('a', { href: '#/' }, '回到工作台')); }

/* ---------- 页头小功能 ---------- */
document.getElementById('wb-quick').addEventListener('submit', e => { e.preventDefault(); const v = e.target.q.value.trim(); location.hash = '#/search' + (v ? '?q=' + encodeURIComponent(v) : ''); });
document.addEventListener('keydown', e => {
  const qi = document.querySelector('#wb-quick input');
  if (!qi) return;
  const t = e.target;
  const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); qi.focus(); qi.select(); return; }
  if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); qi.focus(); return; }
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


start();
})();