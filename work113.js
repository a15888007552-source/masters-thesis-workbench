/* 引文核对、书页反查论文、论文导出 Word、全剧说唱图、答辩 */
'use strict';
window.WorkbenchDesk113=function(env){
const {h,btn,link,slug,read,save,message,byId,route,norm,desk107}=env;
const svgNS='http://www.w3.org/2000/svg';
const hash=s=>{let a=0x811c9dc5,b=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=(Math.imul(b,33)^c)>>>0}return a.toString(36)+b.toString(36)};
const flat=s=>norm(s).replace(/[^\p{L}\p{N}]/gu,'');
const paperKey=id=>'thesis:v1:paper:'+id,checkKey=id=>'thesis:v1:cites:'+id,MAP='thesis:v1:voicemap';
const paperUrl=(id,q='')=>'#/paper'+(id==='shuogeishuiting'&&!q?'':'/'+encodeURIComponent(id))+q;
const clock=t=>{t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const typing=e=>e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.isComposing;

/* ---------- 总谱：印页、分曲、录音时刻 ---------- */
const LAST=193,PARTS=[['1',1],['2',30],['3',47],['4',65],['5a',74],['5b',82],['6',87],['7',122],['8',170],['9',180],['附录',191]];
// 书库里 1918 总谱的各个版本，各自第 1 页对应的印页
const VERS=[-6,-6,30,47,65,74,87,122,142,170,180,191];
const printed=(id,v,p)=>{if(id!=='1918'||VERS[v]==null)return 0;const n=VERS[v]+p-1;return n>=1&&n<=LAST?n:0};
let timing=null;
function times(){
 return timing||=(async()=>{
  const [meta,index]=await Promise.all([env.stageMeta(),env.clips()]),at=new Map(),say=new Map();
  for(const [k,c] of Object.entries(index.clips)){
   if(k==='tonio'||k==='fore')continue;
   for(const [t,p] of c.track||[])if(!at.has(p)||t<at.get(p))at.set(p,t);
   for(const [t,p] of c.spoken||[])if(!say.has(p)||t<say.get(p))say.set(p,t)
  }
  const scene=id=>meta.scenes.find(s=>s.id===id)?.t;
  for(const [p,id] of [[30,'2'],[122,'7a'],[142,'7b'],[170,'8']])if(!at.has(p)&&scene(id))at.set(p,scene(id));
  const known=[...at].sort((a,b)=>a[0]-b[0]);
  return (p,speech)=>{
   if(speech&&say.has(p))return {t:say.get(p),exact:true};
   if(at.has(p))return {t:at.get(p),exact:true};
   const j=known.findIndex(x=>x[0]>p);if(j<1)return null;
   const [a,s]=known[j-1],[b,e]=known[j];return {t:s+(e-s)*(p-a)/(b-a),exact:false}
  }
 })().catch(e=>{timing=null;throw e})
}
function recorder(){
 let life=null;
 const box=h('div',{class:'rc113',hidden:true});
 const stop=()=>{life?.abort();life=null;box.hidden=true;box.replaceChildren()};
 async function play(t){
  stop();const mine=life=new AbortController(),s=mine.signal;
  const v=h('video',{controls:true,playsinline:true,'aria-label':'演出录像'}),say=h('span',{},'正在载入…');
  box.replaceChildren(v,h('div',{class:'rc113-bar'},say,btn('关闭',stop)));box.hidden=false;
  const fail=()=>{if(!s.aborted)say.replaceChildren(btn('没有载入，重试',()=>play(t)))};
  v.addEventListener('playing',()=>{say.textContent=''},{signal:s});
  v.addEventListener('timeupdate',()=>{if(!v.paused)say.textContent=clock(v.currentTime)},{signal:s});
  try{
   const [m,meta]=await Promise.all([import('./stage76/player.js?v=7'),env.stageMeta()]);if(s.aborted)return;
   await m.stream(v,meta,b=>env.open(b,'stage76'),s,()=>t,fail,()=>meta.length);if(s.aborted)return;
   v.play().catch(e=>{if(!s.aborted&&e.name!=='AbortError')say.textContent='点播放键'})
  }catch{fail()}
 }
 return {box,play,stop,now:()=>box.querySelector('video')?.currentTime}
}

/* ---------- 书页：原件、原文、中译 ---------- */
function pagePane({keep='wb:pane113',onmove=null,bare=false}={}){
 let job=0,at=null,mode=read(keep,'pic');
 const body=h('div',{class:'pn113-body',tabindex:0}),title=h('div',{class:'pn113-title'}),label=h('b',{});
 const prev=btn('‹',()=>turn(-1),{'aria-label':'上一页'}),next=btn('›',()=>turn(1),{'aria-label':'下一页'});
 const seg=h('div',{class:'pn113-seg',role:'group'},[['pic','原件'],['text','原文'],['zh','中译']].map(([k,t])=>btn(t,()=>{mode=k;save(keep,k);draw()},{'data-k':k})));
 const node=h('section',{class:'pn113'},h('header',{},title,h('div',{class:'pn113-nav'},prev,label,next),seg),body);
 if(bare)node.classList.add('is-bare');
 function turn(n){if(!at)return;const v=byId(at.doc).versions[at.v],min=+v.start||1,max=min+(+v.count||1)-1,p=Math.min(max,Math.max(min,at.p+n));if(p!==at.p){at={...at,p};draw();onmove?.(at)}}
 function show(t){at=t&&byId(t.doc)?.versions?.[t.v]?{...t}:null;if(!at){job++;title.replaceChildren();label.textContent='';body.replaceChildren(t?.empty||'');node.classList.add('is-off');return}node.classList.remove('is-off');draw()}
 async function draw(){
  const mine=++job,{doc,v,p}=at,d=byId(doc),ver=d.versions[v],min=+ver.start||1,max=min+(+ver.count||1)-1;
  title.replaceChildren(h('a',{href:slug(doc,{v:v+1,p}),title:'在阅读页打开'},d.title));
  label.textContent=env.label(d,v,p,null);prev.disabled=p<=min;next.disabled=p>=max;
  for(const b of seg.children)b.setAttribute('aria-pressed',String(b.dataset.k===mode));
  body.classList.add('is-wait');
  const words=env.text(d,v,p).catch(()=>null),pic=mode==='pic'?env.pic(d,v,p,body.clientWidth*(devicePixelRatio||1)).catch(()=>null):null;
  const paint=(k,x)=>{body.classList.remove('is-wait');body.scrollTop=0;body.dataset.mode=k;body.replaceChildren(...x)};
  const prose=t=>h('div',{class:'pn113-text'},t.split(/\n{2,}/).map(s=>h('p',{},env.marked(s,at.hl||[]))));
  if(pic){const el=await pic;if(mine!==job)return;if(el)paint('pic',[el])}
  const row=await words;if(mine!==job)return;
  if(row)label.textContent=env.label(d,v,p,row);
  seg.querySelector('[data-k=text]').disabled=!row?.text;seg.querySelector('[data-k=zh]').disabled=!row?.zh;
  const drawn=body.dataset.mode==='pic'&&!body.classList.contains('is-wait')&&mode==='pic';
  if(drawn)return;
  const t=mode==='zh'?row?.zh||row?.text:row?.text||row?.zh;
  if(t)paint('text',[prose(t)]);
  else if(mode!=='pic'){const el=await env.pic(d,v,p,body.clientWidth*(devicePixelRatio||1)).catch(()=>null);if(mine===job)el?paint('pic',[el]):paint('none',[h('p',{class:'pn113-none'},'这一页没有载入。')])}
  else paint('none',[h('p',{class:'pn113-none'},'这一页没有载入。')])
 }
 return {node,show,turn,get at(){return at},stop(){job++}}
}

/* ---------- 从论文里取出每一处引用 ---------- */
const parsed=new Map();
const isTitle=p=>{const t=p.textContent.trim();if(!t||t.length>40||/[。！？；：]$/.test(t)||p.closest('.pp-abs,.pp-back,table'))return false;const s=p.firstElementChild;return !!s&&s.textContent.trim()===t&&parseInt(s.style?.fontWeight)>=600&&parseFloat(s.style?.fontSize)>=20};
const leaves=box=>[...box.querySelectorAll('p,li,td,th,figcaption,h2,h3')].filter(b=>!b.closest('.pp-note,.pl-extra')&&!b.querySelector('p,li,td'));
function bounds(T,a,b,cite){
 const cuts=[0];let deep=0,low=0;
 for(let i=0;i<T.length;i++){
  const c=T[i];
  if(c==='„'||c==='‚')low++;else if((c==='“'||c==='‘')&&low)low--;
  else if('“‘（'.includes(c))deep++;else if('”’）'.includes(c))deep=Math.max(0,deep-1);
  if(/[。！？]/.test(c)&&!deep)cuts.push(i+1);
  else if(c==='”'&&!deep&&T[i-1]==='。'&&!/[，、；：。]/.test(T[i+1]||''))cuts.push(i+1)
 }
 cuts.push(T.length);
 let k=cuts.findLastIndex(x=>x<=a),end=cuts.find(x=>x>=b)??T.length;
 if(cite&&k>0&&T.slice(cuts[k],a).replace(/\[\d+\][\d,\-–]*|\s/g,'').length<2){k--;end=b}
 return [cuts[k],end]
}
function paperCites(pid){
 const raw=localStorage.getItem(paperKey(pid))||'',stamp=raw.length+':'+env.docs().length,old=parsed.get(pid);
 if(old?.stamp===stamp&&old.raw===raw)return old;
 const data=read(paperKey(pid),null);if(!data?.html)return null;
 const box=env.mapView(data.html.replace(/src="data:[^"]*"/g,'')),back=box.querySelector('.pp-back'),refs={},base={},off={};
 const at=href=>{const m=/#\/doc\/([^?]+)\??(.*)/.exec(href||'');if(!m)return null;const P=new URLSearchParams(m[2]);return {doc:decodeURIComponent(m[1]),v:(+P.get('v')||1)-1,p:+P.get('p')||1}};
 for(const li of box.querySelectorAll('.pp-refs li')){
  const n=li.id.replace('pp-ref-',''),open=li.querySelector('a.pp-open');refs[n]={open:at(open?.getAttribute('href'))};open?.remove();refs[n].text=li.textContent.trim()
 }
 for(const a of box.querySelectorAll('a.pp-cite[href^="#/doc/"]')){const t=at(a.getAttribute('href')),n=a.dataset.r,g=parseInt(a.dataset.pg||'');base[n]??=t;if(g)off[n]??=t.p-g}
 const guess=n=>{
  const r=refs[n];if(!r||r.guess!==undefined)return r?.guess;
  const t=flat(r.text);let best=null,size=0;
  for(const d of env.docs()){const w=flat(d.title.replace(/【[^】]*】/g,''));if((w.length>=20||/[\u4e00-\u9fff]{4}/.test(w)&&w.length>=10)&&w.length>size&&t.includes(w)&&d.versions?.length){best=d;size=w.length}}
  return r.guess=best?{doc:best.id,v:0,p:+best.versions[0].start||1}:null
 };
 const target=(n,g,href)=>{
  const own=at(href);if(own)return own;
  const b=base[n]||refs[n]?.open;if(b)return {...b,p:g&&off[n]!=null?Math.max(1,g+off[n]):b.p};
  const x=guess(n);return x?{...x,found:true}:null
 };
 const items=[],times={},score=/1918年总谱/.test(box.textContent);let sec='';
 for(const [bi,b] of leaves(box).entries()){
  if(/^H[23]$/.test(b.tagName)||isTitle(b)){sec=b.textContent.trim();continue}
  if(b.closest('.pp-refs'))continue;
  const T=b.textContent,here=[];
  const place=el=>{const r=document.createRange();r.setStart(b,0);r.setEndBefore(el);const a=r.toString().length;return [a,a+el.textContent.length]};
  b.querySelectorAll('a.pp-cite').forEach((a,ai)=>here.push({kind:'cite',ai,r:a.dataset.r,pg:a.dataset.pg||'',at:place(a),to:a.getAttribute('href')}));
  for(const s of b.querySelectorAll('sup')){const m=/^\s*\[(\d+)\]([\d,\-–]*)\s*$/.exec(s.textContent);if(m&&!s.querySelector('a'))here.push({kind:'cite',ai:-1,r:m[1],pg:m[2],at:place(s)})}
  if(score&&!back?.contains(b))for(const m of T.matchAll(/第(\d+)(?:[—\-–](\d+))?页/g))if(+m[1]<=LAST)here.push({kind:'score',ai:-1,r:'1918',pg:m[1]+(m[2]?'-'+m[2]:''),at:[m.index,m.index+m[0].length]});
  for(const x of here.sort((p,q)=>p.at[0]-q.at[0])){
   const [s,e]=bounds(T,...x.at,x.kind==='cite'),line=T.slice(s,e).replace(/\[\d+\][\d,\-–]*/g,'').replace(/\s+/g,' ').trim(),first=parseInt(x.pg)||0,last=parseInt((x.pg.match(/[\-–](\d+)/)||[])[1])||first;
   const t=x.kind==='score'?{doc:'1918',v:0,p:first+7}:target(x.r,first,x.to);
   const k=x.kind+'|'+x.r+'|'+x.pg;let id=hash(k+'|'+line);times[id]=(times[id]||0)+1;if(times[id]>1)id+='-'+times[id];
   items.push({id,k,kind:x.kind,r:x.r,pg:x.pg,line,sec:b.closest('.pp-notes')?'注释':b.closest('.pp-abs')?'摘要':sec,bi,ai:x.ai,...(t&&byId(t.doc)?{doc:t.doc,v:t.v,p:t.p,last:t.p+Math.max(0,last-first),found:t.found}:{}),
    pre:T.slice(s,x.at[0]),cur:T.slice(...x.at),post:T.slice(x.at[1],e),ref:x.kind==='score'?'':refs[x.r]?.text||''})
  }
 }
 const out={stamp,raw,pid,title:data.title||pid,items};parsed.set(pid,out);return out
}
const sups=t=>t.split(/(\[\d+\][\d,\-–]*|[①-⑳])/).map((s,i)=>i%2?h('sup',{},s):s);
const sentence=x=>h('p',{},...sups(x.pre.replace(/^\s+/,'')),h('mark',{},x.cur),...sups(x.post));
function clues(x){
 const s=x.pre+x.post,out=[];
 for(const m of s.matchAll(/“([^”]{2,40})”/g))out.push(m[1].replace(/\[\d+\][\d,\-–]*/g,''));
 for(const m of s.matchAll(/[A-Za-zÀ-ÿß][A-Za-zÀ-ÿß’'\- ]{4,60}/g))out.push(m[0].trim());
 return [...new Set(out)].filter(t=>t.length>1)
}

/* ---------- 引文核对 ---------- */
const MARKS=[['ok','已核'],['diff','有出入'],['wait','待查']],markName=Object.fromEntries(MARKS);
function check(r){
 const pid=r.id||'shuogeishuiting',data=paperCites(pid);
 if(!data)return h('section',{class:'pp pp-empty'},h('h1',{},'论文还没有同步到这台设备'));
 const kinds=[['cite','文献'],['score','总谱']].filter(([k])=>data.items.some(x=>x.kind===k)),memo='ck113:'+pid;
 let was={};try{was=JSON.parse(sessionStorage.getItem(memo)||'{}')}catch{}
 let kind=kinds.some(([k])=>k===was.kind)?was.kind:kinds[0]?.[0],only=was.only||'',cur=was.cur||'';
 const pane=pagePane(),list=h('div',{class:'ck113-list'}),kindBar=h('div',{class:'ck113-seg'}),onlyBar=h('div',{class:'ck113-seg is-quiet'});
 const state=()=>{const s=read(checkKey(pid),{}),ids=new Set(data.items.map(x=>x.id)),lost={};for(const [id,x] of Object.entries(s))if(!ids.has(id)&&x.k)(lost[x.k]||=[]).push(x);return x=>s[x.id]||(lost[x.k]?.length?{moved:lost[x.k][0]}:{})};
 const put=(x,patch)=>{const s=read(checkKey(pid),{}),was=s[x.id]?.s==null&&!s[x.id]?.note?state()(x).moved?.note:'';s[x.id]={...(was?{note:was}:{}),...(s[x.id]||{}),k:x.k,t:x.line.slice(0,90),...patch,at:Date.now()};if(!save(checkKey(pid),s))message('没有存上。')};
 const rows=()=>data.items.filter(x=>x.kind===kind),shown=of=>rows().filter(x=>!only||(only==='none'?!of(x).s:of(x).s===only)||x.id===cur);
 const keep=()=>sessionStorage.setItem(memo,JSON.stringify({kind,only,cur}));
 function bars(){
  const of=state(),all=rows(),n=k=>all.filter(x=>k==='none'?!of(x).s:of(x).s===k).length;
  kindBar.replaceChildren(...kinds.map(([k,t])=>btn(t+' '+data.items.filter(x=>x.kind===k).length,()=>{kind=k;cur='';draw(true)},{'aria-pressed':String(k===kind)})));
  onlyBar.replaceChildren(...[['','全部',all.length],['none','没核',n('none')],...MARKS.map(([k,t])=>[k,t,n(k)])].map(([k,t,c])=>btn(t+' '+c,()=>{only=k;cur='';draw(true)},{'aria-pressed':String(k===only)})))
 }
 function pick(x,scroll){
  cur=x.id;keep();
  for(const el of list.children){const on=el.dataset.id===x.id;if(on!==el.classList.contains('is-on'))el.replaceWith(row(data.items.find(y=>y.id===el.dataset.id)))}
  if(scroll)list.querySelector('.is-on')?.scrollIntoView({block:'nearest'});
  x.doc?pane.show({doc:x.doc,v:x.v,p:x.p,hl:clues(x)}):pane.show({empty:h('div',{class:'pn113-none'},h('p',{},x.ref||'参考文献里没有第 ['+x.r+'] 条'),h('p',{},'书库里没有这份。'))})
 }
 function row(x){
  const st=state()(x),on=x.id===cur,d=x.doc&&byId(x.doc);
  const who=x.kind==='score'?'总谱第 '+x.pg.replace('-','—')+' 页':(d?env.shortName(d,x.doc):x.ref.split(/[.．]/)[0].slice(0,24))+(x.pg?'　第 '+x.pg.replace(/-/g,'—')+' 页':'　未标页码')+(x.found?'　按题名找到':!d?'　书库没有':'');
  const el=h('article',{class:'ck113-row'+(on?' is-on':''),'data-id':x.id,'data-s':st.s||(st.moved?'moved':''),onclick:e=>{if(!on&&!e.target.closest('button,a,textarea'))pick(x)}},
   h('header',{},h('span',{},x.sec),h('span',{class:'ck113-state'},st.s?markName[st.s]:st.moved?'正文改过，原先'+(markName[st.moved.s]||'没核'):'')),
   sentence(x),h('small',{},who),
   on?h('div',{class:'ck113-act'},MARKS.map(([k,t],i)=>btn(t,()=>{put(x,{s:st.s===k?'':k});bars();el.replaceWith(row(x))},{'aria-pressed':String(st.s===k),'data-s':k,title:String(i+1)})),h('a',{href:paperUrl(pid),onclick:()=>goto(x)},'回到这一句')):null,
   on||st.note?(()=>{const t=h('textarea',{rows:st.note?2:1,placeholder:'记一句',oninput:()=>put(x,{note:t.value})},st.note||st.moved?.note||'');t.hidden=!on;return on?t:h('p',{class:'ck113-note'},st.note)})():null);
  return el
 }
 function draw(fresh){
  bars();const of=state(),xs=shown(of);
  if(!xs.some(x=>x.id===cur))cur=xs[0]?.id||'';
  list.replaceChildren(...xs.map(row));if(!xs.length)list.append(h('p',{class:'ch-none'},'没有这一类。'));
  const x=xs.find(x=>x.id===cur);x?pick(x):pane.show(null);keep();
  if(!fresh)requestAnimationFrame(()=>list.querySelector('.is-on')?.scrollIntoView({block:'center'}));else list.scrollTop=0
 }
 const goto=x=>sessionStorage.setItem('wb:paper-goto',JSON.stringify({id:pid,bi:x.bi,ai:x.ai,cur:x.cur}));
 const papers=env.papers();
 const node=h('section',{class:'ck113'},h('header',{class:'ck113-head'},h('h1',{},'引文核对'),papers.length>1?h('nav',{},papers.map(p=>h('a',{href:paperUrl(p.id,'?check=1'),'aria-current':p.id===pid?'page':null},p.title))):null,kindBar,onlyBar,h('a',{class:'ck113-back',href:paperUrl(pid)},'回到论文')),h('div',{class:'ck113-body'},list,pane.node));
 const keys=e=>{
  if(!node.isConnected||typing(e)||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
  const xs=[...list.children].map(el=>data.items.find(x=>x.id===el.dataset.id)).filter(Boolean),i=xs.findIndex(x=>x.id===cur);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const x=xs[i+(e.key==='ArrowDown'?1:-1)];if(x)pick(x,true)}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();pane.turn(e.key==='ArrowRight'?1:-1)}
  else if(/^[123]$/.test(e.key))list.querySelectorAll('.is-on .ck113-act button')[+e.key-1]?.click()
 };
 addEventListener('keydown',keys);env.hold({dispose(){removeEventListener('keydown',keys);pane.stop()}});
 requestAnimationFrame(()=>draw());return node
}
/* 从核对台或书页回到论文里那一句 */
function arrive(node){
 let s=null;try{s=JSON.parse(sessionStorage.getItem('wb:paper-goto')||'null')}catch{}
 if(!s||s.id!==node.dataset.pid)return false;
 const b=leaves(node.querySelector('.pp-paper'))[s.bi];if(!b)return false;
 sessionStorage.removeItem('wb:paper-goto');sessionStorage.removeItem('wb:paper-return');
 const el=(s.ai>=0&&b.querySelectorAll('a.pp-cite')[s.ai])||b;
 requestAnimationFrame(()=>{el.scrollIntoView({block:'center',behavior:'instant'});env.flash(el)});return true
}

/* ---------- 书页反查论文 ---------- */
function cited(d,iv,pg){
 const n=printed(d.id,iv,pg),hits=[];
 for(const p of env.papers()){
  const data=paperCites(p.id);if(!data)continue;
  for(const x of data.items)if(x.doc===d.id&&(x.v===iv&&x.p<=pg&&pg<=x.last||n&&x.doc==='1918'&&x.v===0&&x.p-7<=n&&n<=x.last-7&&(x.kind==='score'||x.pg)))hits.push([p,x])
 }
 if(!hits.length)return null;
 const list=h('div',{class:'cb113-list',hidden:true},hits.map(([p,x])=>h('a',{href:paperUrl(p.id),onclick:()=>sessionStorage.setItem('wb:paper-goto',JSON.stringify({id:p.id,bi:x.bi,ai:x.ai}))},h('small',{},[p.title,x.sec].filter(Boolean).join('　·　')),sentence(x))));
 const b=btn('论文引过 '+hits.length,()=>{list.hidden=!list.hidden;b.setAttribute('aria-expanded',String(!list.hidden))},{'aria-expanded':'false'});
 const box=h('div',{class:'cb113'},b,list);
 box.onfocusout=e=>{if(!box.contains(e.relatedTarget)&&e.relatedTarget){list.hidden=true;b.setAttribute('aria-expanded','false')}};
 return box
}

/* ---------- 论文导出 Word ---------- */
const X=desk107.xml;
async function picture(src){
 const m=/^data:(image\/[\w.+-]+);base64,(.*)$/s.exec(src||'');if(!m)return null;
 let raw=Uint8Array.from(atob(m[2].replace(/\s/g,'')),c=>c.charCodeAt(0)),type=m[1];
 const img=await createImageBitmap(new Blob([raw],{type})),w=img.width,hh=img.height;
 if(type!=='image/png'&&type!=='image/jpeg'){const c=h('canvas',{width:w,height:hh});c.getContext('2d').drawImage(img,0,0);raw=new Uint8Array(await (await new Promise(ok=>c.toBlob(ok,'image/png'))).arrayBuffer());type='image/png'}
 img.close?.();return {raw,ext:type==='image/png'?'png':'jpeg',w,h:hh}
}
async function paperDocx(pid,withNotes){
 const data=read(paperKey(pid),null),box=env.mapView(data.html),notes=[],pics=[],comments=[],before=new Map(),after=new Map(),used=new Map();
 const add=(m,el,id)=>m.set(el,[...(m.get(el)||[]),id]);
 let lost=0;
 if(withNotes)for(const [i,n] of (data.notes||[]).entries()){
  const id=comments.length,tag='w'+i;comments.push(n);
  const first=n.quote?env.wrap(box,n.quote,'',tag):null;
  let marks=[...box.querySelectorAll('[data-note="'+tag+'"]')];
  if(!first||!marks.length){let b=n.at?box.querySelector('[data-i="'+CSS.escape(String(n.at))+'"]'):null;if(!b||!b.textContent.trim()){b=box.querySelector('.pp-head h1')||box.querySelector('h1,p')}if(n.quote){comments[id]={...n,lost:n.quote};lost++}add(before,b,id);add(after,b,id);continue}
  const li=marks[0].closest('.pp-notes li');
  if(li){const a=box.querySelector('a.pp-fn[data-fn="'+li.id.replace('pp-fn-','')+'"]')||box.querySelector('h1');add(before,a,id);add(after,a,id);continue}
  add(before,marks[0],id);add(after,marks.at(-1),id)
 }
 const open=el=>(before.get(el)||[]).map(id=>'<w:commentRangeStart w:id="'+id+'"/>').join(''),shut=el=>(after.get(el)||[]).map(id=>'<w:commentRangeEnd w:id="'+id+'"/><w:r><w:commentReference w:id="'+id+'"/></w:r>').join('');
 const within=el=>{const all=[el,...el.querySelectorAll('*')];return [all.map(open).join(''),all.map(shut).join('')]};
 const rpr=s=>(s.f?'<w:rFonts w:eastAsia="黑体"/>':'')+(s.b?'<w:b/>':'')+(s.i?'<w:i/>':'')+(s.c?'<w:color w:val="'+s.c+'"/>':'')+(s.v?'<w:vertAlign w:val="'+s.v+'"/>':'');
 const run=(t,s={})=>{t=String(t);if(!t)return '';const p=rpr(s);return '<w:r>'+(p?'<w:rPr>'+p+'</w:rPr>':'')+'<w:t xml:space="preserve">'+X(t)+'</w:t></w:r>'};
 const para=(inner,style='',more='')=>'<w:p>'+(style||more?'<w:pPr>'+(style?'<w:pStyle w:val="'+style+'"/>':'')+more+'</w:pPr>':'')+inner+'</w:p>';
 const hex=c=>{const m=/^#([0-9a-f]{6})$/i.exec(c||'')||null;if(m)return m[1].toUpperCase();const q=/rgb\((\d+),\s*(\d+),\s*(\d+)\)/.exec(c||'');return q?q.slice(1).map(x=>(+x).toString(16).padStart(2,'0')).join('').toUpperCase():''};
 const kids=(el,s)=>[...el.childNodes].map(n=>one(n,s)).join('');
 function one(n,s={}){
  if(n.nodeType===3)return run(n.data.replace(/[ \t\r\n]+/g,' '),s);
  if(n.nodeType!==1)return '';
  if(n.tagName==='BR')return '<w:r><w:br/></w:r>';
  if(n.matches('a.pp-open'))return '';
  if(n.matches('a.pp-fn')){const [a,b]=within(n);return a+foot(n.dataset.fn,n.textContent)+b}
  if(n.matches('a.pp-cite')){const [a,b]=within(n);return a+'<w:hyperlink w:anchor="ref'+X(n.dataset.r)+'" w:history="1">'+run(n.textContent.trim(),{...s,v:'superscript'})+'</w:hyperlink>'+b}
  if(n.matches('.pp-lab'))return run(n.textContent,{f:1,b:1})+run('　');
  let q=s;const t=n.tagName,c=t==='FONT'?hex(n.getAttribute('color')):n.dataset?.nc?hex(n.style.color):'';
  if(t==='EM'||t==='I')q={...q,i:1};if(t==='STRONG'||t==='B')q={...q,b:1};if(t==='SUP')q={...q,v:'superscript'};if(t==='SUB')q={...q,v:'subscript'};if(c&&c!=='010203')q={...q,c};
  return open(n)+kids(n,q)+shut(n)
 }
 function foot(k,sign){
  if(used.has(k))return run(sign,{v:'superscript'});
  const li=box.querySelector('#pp-fn-'+CSS.escape(k));if(!li)return run(sign,{v:'superscript'});
  used.set(k,1);const at=notes.length;notes.push('');
  const ps=li.querySelectorAll(':scope>p').length?[...li.querySelectorAll(':scope>p')]:[li];
  notes[at]=ps.map((p,i)=>para((i?'':'<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteRef/></w:r>'+run(' '))+kids(p,{}),'FootnoteText')).join('');
  return '<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteReference w:id="'+(at+2)+'"/></w:r>'
 }
 const imgs=new Map();for(const i of box.querySelectorAll('img')){const p=await picture(i.getAttribute('src')).catch(()=>null);if(p){pics.push(p);p.n=pics.length;p.alt=i.alt||'';imgs.set(i,p)}}
 const draw=p=>{let cx=5400000,cy=Math.round(cx*p.h/p.w);if(cy>7380000){cx=Math.round(cx*7380000/cy);cy=7380000}
  return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+p.n+'" name="图'+p.n+'" descr="'+X(p.alt)+'"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="'+p.n+'" name="图'+p.n+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rImg'+p.n+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'};
 const wide=t=>[...String(t)].reduce((n,c)=>n+(/[\u2e80-\uffef]/.test(c)?2:1),0);
 function table(t){
  const trs=[...t.querySelectorAll('tr')],cols=Math.max(...trs.map(r=>r.children.length)),W=8504,size=Array.from({length:cols},(_,i)=>Math.max(4,...trs.map(r=>wide(r.children[i]?.textContent.trim()||'')))),
   fit=size.map(n=>n<=14?n*98+190:0),left=W-fit.reduce((a,b)=>a+b,0),share=size.map((n,i)=>fit[i]?0:Math.min(64,n)**.75),sum=share.reduce((a,b)=>a+b,0),px=size.map((n,i)=>fit[i]?Math.round(sum?fit[i]:fit[i]*W/(W-left)):Math.round(left*share[i]/sum));
  const cell=(c,i,head,end)=>'<w:tc><w:tcPr><w:tcW w:w="'+px[i]+'" w:type="dxa"/>'+(head||end?'<w:tcBorders><w:bottom w:val="single" w:sz="'+(end?12:6)+'" w:space="0" w:color="auto"/></w:tcBorders>':'')+'</w:tcPr>'+((c.querySelectorAll(':scope>p').length?[...c.querySelectorAll(':scope>p')]:[c]).map(p=>para((p===c?'':open(p))+kids(p,head?{b:1}:{})+(p===c?'':shut(p)),'TableText')).join('')||para('','TableText'))+'</w:tc>';
  return '<w:tbl><w:tblPr><w:tblW w:w="'+W+'" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders><w:top w:val="single" w:sz="12" w:space="0" w:color="auto"/><w:bottom w:val="single" w:sz="12" w:space="0" w:color="auto"/></w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+px.map(x=>'<w:gridCol w:w="'+x+'"/>').join('')+'</w:tblGrid>'
   +trs.map((r,k)=>{const head=!!r.closest('thead')||!!r.querySelector('th'),end=k===trs.length-1;return '<w:tr><w:trPr><w:cantSplit/>'+(head?'<w:tblHeader/>':'')+'</w:trPr>'+[...r.children].map((c,i)=>cell(c,i,head,end)).join('')+'</w:tr>'}).join('')+'</w:tbl>'
 }
 const line=(el,style,s={})=>para(open(el)+kids(el,s)+shut(el),style);
 function block(el){
  if(el.nodeType!==1)return el.nodeType===3&&el.data.trim()?para(run(el.data.trim())):'';
  const t=el.tagName,all=()=>[...el.childNodes].map(block).join('');
  if(t==='H1')return line(el,'Title');if(el.id==='pp-notes')return '';
  if(t==='H2')return line(el,'Heading1');if(t==='H3')return line(el,'Heading2');
  if(t==='FIGURE'){const img=el.querySelector('img'),cap=el.querySelector('figcaption'),p=imgs.get(img);let c='';if(cap){const b=cap.querySelector('b');if(b&&!/^\s/.test(b.nextSibling?.textContent||''))b.append('　');c=line(cap,'Caption')}return (p?para(draw(p),'Figure'):'')+c}
  if(el.matches('ol.pp-notes'))return '';
  if(el.matches('ol.pp-refs'))return [...el.children].map((li,i)=>{const n=li.id.replace('pp-ref-','')||String(i+1);return para('<w:bookmarkStart w:id="'+(100+i)+'" w:name="ref'+X(n)+'"/>'+run('['+n+']')+'<w:r><w:tab/></w:r><w:bookmarkEnd w:id="'+(100+i)+'"/>'+open(li)+kids(li,{}).replace(/(<w:t xml:space="preserve">[^<]*?)\s+(<\/w:t><\/w:r>)$/,'$1$2')+shut(li),'Bibliography')}).join('');
  if(t==='TABLE')return table(el)+para('','TableText');
  if(t==='OL'||t==='UL')return [...el.children].map((li,i)=>para(run(t==='OL'?i+1+'. ':'· ')+open(li)+kids(li,{})+shut(li))).join('');
  if(t==='P'){
   if(!el.textContent.trim()&&!el.querySelector('img'))return '';
   if(isTitle(el)){const [a,b]=within(el);return para(a+run(el.textContent.trim())+b,'Heading1')}
   if(el.matches('.pp-sub'))return para(open(el)+run('——')+kids(el,{})+shut(el),'Subtitle');
   if(el.matches('.pp-cap'))return line(el,'TableCaption');if(el.matches('.pp-srcnote'))return line(el,'Source');
   return line(el,el.closest('.pp-abs')?'Abstract':el.closest('blockquote')?'Quote':'')
  }
  return all()
 }
 let body=[...box.childNodes].map(block).join('');
 // 正文没有引到的注，也留在文末，不丢
 const rest=[...box.querySelectorAll('ol.pp-notes>li')].filter(li=>!used.has(li.id.replace('pp-fn-','')));
 if(rest.length)body+=para(run('注释'),'Heading1')+rest.map(li=>para(run(li.id.replace('pp-fn-','')+'　')+kids(li,{}),'Bibliography')).join('');
 const rels=[],W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
 const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships/',mt='application/vnd.openxmlformats-officedocument.wordprocessingml.',when=new Date(+data.updated||Date.now()).toISOString().slice(0,19)+'Z';
 const even=l=>(l.match(/\*\*/g)||[]).length%2===0&&(l.match(/\{[1-4]\|/g)||[]).length===(l.match(/\}/g)||[]).length;
 const talk=comments.map((n,i)=>{
  const kind=n.kind||(n.side==='right'?'总结':'解释'),lines=String(n.body||'').split(/\n+/).filter(l=>l.trim()),ok=lines.every(even);
  const ps=[...(n.lost?[run('原句：'+n.lost,{c:'808080'})]:[]),...(n.title?[run(n.title,{b:1})]:[]),...lines.map(l=>{if(!ok)return run(env.plain19(l));const d=h('div',{});d.append(...env.rich(l));return kids(d,{})}),
   ...(n.src||[]).filter(x=>/^#\/doc\//.test(x[1]||'')).map(x=>{rels.push(location.origin+location.pathname+x[1]);return '<w:hyperlink r:id="rLink'+rels.length+'">'+run(x[0],{c:'1F5FBF'})+'</w:hyperlink>'})];
  return '<w:comment w:id="'+i+'" w:author="'+X(kind)+'" w:date="'+when+'" w:initials="'+X(kind[0])+'">'+(ps.length?ps:['']).map(p=>para(p,'CommentText')).join('')+'</w:comment>'
 }).join('');
 const st=(id,name,p,r,base='Normal',type='paragraph')=>'<w:style w:type="'+type+'" w:styleId="'+id+'"><w:name w:val="'+name+'"/>'+(base&&type==='paragraph'?'<w:basedOn w:val="'+base+'"/>':'')+(type==='paragraph'?'<w:qFormat/>':'')+(p?'<w:pPr>'+p+'</w:pPr>':'')+(r?'<w:rPr>'+r+'</w:rPr>':'')+'</w:style>';
 const flush='<w:ind w:firstLineChars="0" w:firstLine="0"/>',hei='<w:rFonts w:eastAsia="黑体"/><w:b/>';
 const styles=H+'<w:styles '+W+'><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="宋体"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="en-US" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault></w:docDefaults>'
  +'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:line="360" w:lineRule="auto"/><w:ind w:firstLineChars="200" w:firstLine="480"/><w:jc w:val="both"/></w:pPr></w:style>'
  +st('Title','Title','<w:spacing w:before="240" w:after="120"/>'+flush+'<w:jc w:val="center"/>',hei+'<w:sz w:val="40"/>')
  +st('Subtitle','Subtitle','<w:spacing w:after="320"/>'+flush+'<w:jc w:val="center"/>','<w:sz w:val="28"/>')
  +st('Abstract','Abstract','<w:spacing w:line="320" w:lineRule="auto" w:after="80"/>'+flush,'<w:rFonts w:eastAsia="楷体"/><w:sz w:val="21"/>')
  +st('Heading1','heading 1','<w:keepNext/><w:spacing w:before="360" w:after="160"/>'+flush+'<w:jc w:val="left"/><w:outlineLvl w:val="0"/>',hei+'<w:sz w:val="28"/>')
  +st('Heading2','heading 2','<w:keepNext/><w:spacing w:before="240" w:after="100"/>'+flush+'<w:jc w:val="left"/><w:outlineLvl w:val="1"/>',hei+'<w:sz w:val="24"/>')
  +st('Quote','Quote','<w:spacing w:before="80" w:after="80"/><w:ind w:left="480" w:right="480" w:firstLineChars="0" w:firstLine="0"/>','<w:rFonts w:eastAsia="楷体"/>')
  +st('Figure','Figure','<w:keepNext/><w:spacing w:before="200" w:after="40" w:line="240" w:lineRule="auto"/>'+flush+'<w:jc w:val="center"/>','')
  +st('Caption','caption','<w:spacing w:after="240" w:line="300" w:lineRule="auto"/>'+flush+'<w:jc w:val="center"/>','<w:sz w:val="21"/>')
  +st('TableCaption','Table Caption','<w:keepNext/><w:spacing w:before="240" w:after="100" w:line="300" w:lineRule="auto"/>'+flush+'<w:jc w:val="center"/>',hei+'<w:sz w:val="21"/>')
  +st('TableText','Table Text','<w:spacing w:before="30" w:after="30" w:line="276" w:lineRule="auto"/>'+flush+'<w:jc w:val="left"/>','<w:sz w:val="19"/>')
  +st('Source','Source Note','<w:spacing w:after="240" w:line="276" w:lineRule="auto"/>'+flush,'<w:sz w:val="18"/>')
  +st('Bibliography','Bibliography','<w:tabs><w:tab w:val="left" w:pos="560"/></w:tabs><w:spacing w:line="320" w:lineRule="auto"/><w:ind w:left="560" w:hanging="560" w:firstLineChars="0"/><w:jc w:val="left"/>','<w:sz w:val="21"/>')
  +st('FootnoteText','footnote text','<w:spacing w:line="252" w:lineRule="auto"/>'+flush+'<w:jc w:val="left"/>','<w:sz w:val="18"/>')
  +st('CommentText','annotation text','<w:spacing w:line="252" w:lineRule="auto"/>'+flush+'<w:jc w:val="left"/>','<w:sz w:val="20"/>')
  +st('FootnoteReference','footnote reference','','<w:vertAlign w:val="superscript"/>','','character')+'</w:styles>';
 const numbered='<w:footnotePr><w:numFmt w:val="decimalEnclosedCircleChinese"/></w:footnotePr>';
 const over=['document:document.main','styles:styles','footnotes:footnotes','settings:settings','footer1:footer',...(comments.length?['comments:comments']:[])].map(x=>x.split(':'));
 const file=await desk107.pack([
  ['[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>'+over.map(([a,b])=>'<Override PartName="/word/'+a+'.xml" ContentType="'+mt+b+'+xml"/>').join('')+'</Types>'],
  ['_rels/.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+R+'officeDocument" Target="word/document.xml"/></Relationships>'],
  ['word/document.xml',H+'<w:document '+W+'><w:body>'+body+'<w:sectPr><w:footerReference w:type="default" r:id="rFoot"/>'+numbered+'<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1701" w:bottom="1440" w:left="1701" w:header="851" w:footer="992" w:gutter="0"/></w:sectPr></w:body></w:document>'],
  ['word/styles.xml',styles],
  ['word/footnotes.xml',H+'<w:footnotes '+W+'><w:footnote w:type="separator" w:id="0"><w:p><w:r><w:separator/></w:r></w:p></w:footnote><w:footnote w:type="continuationSeparator" w:id="1"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>'+notes.map((t,i)=>'<w:footnote w:id="'+(i+2)+'">'+t+'</w:footnote>').join('')+'</w:footnotes>'],
  ['word/settings.xml',H+'<w:settings '+W+'><w:footnotePr><w:numFmt w:val="decimalEnclosedCircleChinese"/><w:footnote w:id="0"/><w:footnote w:id="1"/></w:footnotePr><w:compat><w:doNotExpandShiftReturn/><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>'],
  ['word/footer1.xml',H+'<w:ftr '+W+'><w:p><w:pPr>'+flush+'<w:jc w:val="center"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>'],
  ...(comments.length?[['word/comments.xml',H+'<w:comments '+W+'>'+talk+'</w:comments>'],['word/_rels/comments.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rels.map((u,i)=>'<Relationship Id="rLink'+(i+1)+'" Type="'+R+'hyperlink" Target="'+X(u)+'" TargetMode="External"/>').join('')+'</Relationships>']]:[]),
  ...pics.map(p=>['word/media/image'+p.n+'.'+p.ext,p.raw]),
  ['word/_rels/document.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+['styles','footnotes','settings',...(comments.length?['comments']:[])].map((x,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+R+x+'" Target="'+x+'.xml"/>').join('')+'<Relationship Id="rFoot" Type="'+R+'footer" Target="footer1.xml"/>'+pics.map(p=>'<Relationship Id="rImg'+p.n+'" Type="'+R+'image" Target="media/image'+p.n+'.'+p.ext+'"/>').join('')+'</Relationships>']
 ]);
 return {file,title:data.title||'论文',notes:notes.length,comments:comments.length,lost}
}
function exportPaper(pid,b){
 const go=async withNotes=>{
  dlg.close();b.disabled=true;
  try{
   const out=await paperDocx(pid,withNotes),url=URL.createObjectURL(out.file),d=new Date(),z=n=>String(n).padStart(2,'0');
   h('a',{href:url,download:out.title.split('——')[0].replace(/[\\/:*?"<>|\s]+/g,' ').trim()+(withNotes?' 带批注 ':' ')+d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'.docx'}).click();
   setTimeout(()=>URL.revokeObjectURL(url),20000);message('已导出 Word'+(out.lost?'，'+out.lost+' 条批注对不上原句，原句写在批注里':''))
  }catch(e){console.error(e);message('没有导出成功。')}finally{b.disabled=false}
 };
 const dlg=h('dialog',{class:'cite ch-modal ex110','aria-label':'导出 Word'},h('h2',{},'导出 Word'),btn('正文、脚注和参考文献',()=>go(false),{class:'wb-btn'}),btn('再带上批注',()=>go(true)),btn('取消',()=>dlg.close()));
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()
}

/* ---------- 全剧说唱图 ---------- */
const ROLES=['阿尔列基诺','马泰奥','医生','神父','科伦比娜','莱安德罗'],HOWS=['唱','无伴奏说白','节奏化说白','伴乐自由说白'],tone=x=>HOWS.indexOf(x)+1;
// 底子只取论文自己的两张表：表 1 的例子和附表的 19 条；论文改了，这里跟着改
function seeds(){
 const data=read(paperKey('shuogeishuiting'),null);if(!data?.html)return [];
 const box=env.mapView(data.html.replace(/src="data:[^"]*"/g,'')),out=[];
 for(const t of box.querySelectorAll('table')){
  const rows=[...t.querySelectorAll('tr')].map(r=>[...r.children].map(c=>c.textContent.trim())),head=rows[0]||[],col=n=>head.indexOf(n);
  if(col('记法')>=0&&col('例子')>=0)for(const r of rows.slice(1))for(const m of (r[col('例子')]||'').matchAll(/第(\d+)(?:[—\-–](\d+))?页([^；;。]*)/g)){
   const how=HOWS.find(x=>r[col('记法')]===x);if(how)out.push({id:'t1-'+m[1]+'-'+HOWS.indexOf(how),role:ROLES[0],how,p0:+m[1],p1:+(m[2]||m[1]),text:m[3].trim(),from:'论文表 1'})
  }
  if(col('编号')>=0&&col('角色')>=0&&col('记法')>=0)for(const r of rows.slice(1)){
   const m=/(\d+)(?:[—\-–](\d+))?/.exec(r[col('页码')]||''),how=HOWS.find(x=>(r[col('记法')]||'').startsWith(x));if(!m||!how)continue;
   out.push({id:'t19-'+r[col('编号')],role:r[col('角色')],how,p0:+m[1],p1:+(m[2]||m[1]),text:r[col('台词')],note:r[col('记法')]===how?'':r[col('记法')],from:'论文附表 '+r[col('编号')]})
  }
 }
 return out
}
function voicemap(r){
 const base=seeds(),pane=pagePane({keep:'wb:pane113s',onmove:t=>{page=t.p-7;after()}}),rec=recorder();
 let page=Math.min(LAST,Math.max(1,+r.P.get('p')||read('wb:map113',1))),when=null,open='';
 const rows=()=>desk107.layered(MAP,base).map(x=>({...x,p0:+x.p0,p1:Math.max(+x.p0,+x.p1||+x.p0)})),put=(x,patch)=>{if(!desk107.keep(MAP,x,patch))message('没有存上。')};
 const chart=h('div',{class:'vm113-chart'}),side=h('div',{class:'vm113-side'}),count=h('span',{class:'vm113-count'});
 const X0=p=>(p-1)/LAST*100+'%',W0=n=>n/LAST*100+'%',silent=x=>x.band?x.band==='停':x.how==='无伴奏说白';
 function drawChart(){
  const all=rows(),track=(name,kids,cls='')=>h('div',{class:'vm113-row '+cls},h('span',{},name),h('div',{class:'vm113-track'},kids));
  count.textContent='已核 '+all.filter(x=>x.ok).length+' / '+all.length;
  const block=x=>h('button',{type:'button',class:'vm113-seg','data-t':tone(x.how),'data-ok':x.ok?'1':null,style:'left:'+X0(x.p0)+';width:max(5px,'+W0(x.p1-x.p0+1)+')',title:x.role+'　'+x.how+'　第 '+x.p0+(x.p1>x.p0?'—'+x.p1:'')+' 页'+(x.text?'\n'+x.text:''),onclick:e=>{e.stopPropagation();open=x.id;go(x.p0)}});
  chart.replaceChildren(
   track('',PARTS.map(([n,p],i)=>h('button',{type:'button',class:'vm113-part',style:'left:'+X0(p)+';width:'+W0((PARTS[i+1]?.[1]||LAST+1)-p),title:'第 '+p+' 页起',onclick:e=>{e.stopPropagation();go(p)}},n)),'is-parts'),
   ...ROLES.map(name=>track(name,all.filter(x=>x.role===name).map(block))),
   track('乐队停奏',all.filter(silent).map(x=>h('i',{class:'vm113-stop','data-ok':x.ok?'1':null,style:'left:'+X0(x.p0)+';width:max(5px,'+W0(x.p1-x.p0+1)+')'})),'is-band'),
   h('div',{class:'vm113-over'},h('i',{class:'vm113-now',style:'left:'+X0(page)+';width:'+W0(1)})))
 }
 chart.onclick=e=>{const t=chart.querySelector('.vm113-track').getBoundingClientRect();if(e.clientX>=t.left&&e.clientX<=t.right)go(Math.min(LAST,Math.floor((e.clientX-t.left)/t.width*LAST)+1))};
 function press(name,how){
  const all=rows(),on=all.find(x=>x.role===name&&x.how===how&&x.p0<=page&&page<=x.p1);
  if(!on){
   const near=all.find(x=>!x.seed&&!x.text&&x.role===name&&x.how===how&&(x.p1===page-1||x.p0===page+1));
   near?put(near,near.p1===page-1?{p1:page}:{p0:page}):put(null,{role:name,how,p0:page,p1:page,ok:true})
  }else if(on.seed||on.text||on.note){open=on.id}
  else if(on.p0===on.p1)put(on,{hidden:true});else if(on.p1===page)put(on,{p1:page-1});else if(on.p0===page)put(on,{p0:page+1});else open=on.id;
  refresh()
 }
 function entry(x){
  const on=open===x.id,num=(k)=>h('input',{type:'number',min:1,max:LAST,value:x[k],'aria-label':k==='p0'?'起页':'止页',onchange:e=>{const n=Math.min(LAST,Math.max(1,+e.target.value||x[k]));put(x,k==='p0'?{p0:n,p1:Math.max(n,x.p1)}:{p1:Math.max(n,x.p0)});refresh()}});
  const pick=(k,list)=>h('select',{'aria-label':k,onchange:e=>{put(x,{[k]:e.target.value});refresh()}},list.map(([v,t])=>h('option',{value:v,selected:(x[k]||'')===v},t)));
  const t=when&&(x.at!=null&&x.at!==''?{t:+x.at,exact:true}:when(x.p0,x.how!=='唱'));
  return h('article',{class:'vm113-entry'+(on?' is-on':''),'data-ok':x.ok?'1':null},
   h('header',{onclick:e=>{if(!e.target.closest('button')){open=on?'':x.id;drawSide()}}},h('i',{'data-t':tone(x.how)}),h('b',{},x.role),h('span',{},x.how+(silent(x)?'　乐队停':'')),
    t?btn('▶ '+(t.exact?'':'约 ')+clock(t.t),()=>rec.play(t.t)):null,btn(x.ok?'已核':'待核',()=>{put(x,{ok:!x.ok});refresh()},{'aria-pressed':String(!!x.ok),class:'vm113-ok'})),
   x.text?h('p',{},x.text):null,x.note&&!on?h('p',{class:'is-note'},x.note):null,h('small',{},'第 '+x.p0+(x.p1>x.p0?'—'+x.p1:'')+' 页'+(x.from?'　'+x.from:'')),
   on?h('div',{class:'vm113-edit'},pick('role',ROLES.map(v=>[v,v])),pick('how',HOWS.map(v=>[v,v])),pick('band',[['','乐队按记法'],['奏','乐队奏'],['停','乐队停']]),h('span',{},num('p0'),'—',num('p1')),
    h('input',{placeholder:'台词',value:x.text||'',onchange:e=>{put(x,{text:e.target.value.trim()});refresh()}}),h('input',{placeholder:'备注',value:x.note||'',onchange:e=>{put(x,{note:e.target.value.trim()});refresh()}}),
    btn('用正在放的时刻',()=>{const n=rec.now();if(n==null){message('先放录音。');return}put(x,{at:Math.round(n*10)/10});refresh()}),btn('删掉',e=>{if(e.target.textContent==='删掉'){e.target.textContent='确认删掉';return}put(x,{hidden:true});open='';refresh()})):null)
 }
 function drawSide(){
  const all=rows(),here=all.filter(x=>x.p0<=page&&page<=x.p1),t=when?.(page);
  side.replaceChildren(h('div',{class:'vm113-grid'},h('span',{}),HOWS.map((x,i)=>h('span',{},h('i',{'data-t':i+1}),x)),ROLES.flatMap(n=>[h('b',{},n),...HOWS.map(x=>h('button',{type:'button','aria-label':n+' '+x,'data-t':tone(x),'aria-pressed':String(here.some(y=>y.role===n&&y.how===x)),onclick:()=>press(n,x)}))])),
   h('div',{class:'vm113-play'},t?btn('▶ 从这一页放　'+(t.exact?'':'约 ')+clock(t.t),()=>rec.play(t.t)):null),rec.box,...here.sort((a,b)=>a.p0-b.p0||String(a.id).localeCompare(String(b.id))).map(entry))
 }
 function after(){save('wb:map113',page);drawChart();drawSide()}
 function refresh(){drawChart();drawSide()}
 function go(p){page=Math.min(LAST,Math.max(1,p));pane.show({doc:'1918',v:0,p:page+7});after()}
 const node=h('section',{class:'vm113'},h('header',{class:'ck113-head'},h('h1',{},'说唱图'),count),chart,h('div',{class:'vm113-body'},pane.node,side));
 const keys=e=>{if(!node.isConnected||typing(e)||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(page+(e.key==='ArrowRight'?1:-1))}};
 addEventListener('keydown',keys);env.hold({dispose(){removeEventListener('keydown',keys);pane.stop();rec.stop()}});
 requestAnimationFrame(()=>go(page));times().then(f=>{when=f;if(node.isConnected)drawSide()}).catch(()=>{});
 return node
}

/* ---------- 答辩 ---------- */
function defend(s,sec,data){
 const list=desk107.claimsOf(s,sec,data).flatMap(g=>g.rows.map(c=>({sec:g.title,t:c.t,s:c.s,src:[...c.src,...c.add.map(x=>[x.doc,x.v,x.p,x.label])].filter(x=>byId(x[0])?.versions?.[x[1]])})));
 if(!list.length){message('这一章还没有论点。');return}
 let i=0,k=-1,when=null;const pane=pagePane({keep:'wb:pane113d',bare:true}),rec=recorder();
 const where=h('small',{}),claim=h('p',{class:'df113-claim'}),srcs=h('div',{class:'df113-src'}),num=h('span',{class:'df113-num'}),sound=btn('',()=>listen(),{class:'df113-play'});
 const dlg=h('dialog',{class:'df113','aria-label':'答辩'},h('div',{class:'df113-left'},where,claim,srcs,h('footer',{},num,sound,btn('退出',()=>dlg.close()))),h('div',{class:'df113-right'},pane.node,rec.box));
 const heard=()=>{const a=pane.at,n=k>=0&&a?printed(a.doc,a.v,a.p):0;return n&&when?when(n):null};
 function listen(){const t=heard();if(t)rec.box.hidden?rec.play(t.t):rec.stop()}
 function label(){const t=heard();sound.hidden=!t;if(t)sound.textContent='▶ '+(t.exact?'':'约 ')+clock(t.t)}
 function draw(){
  const c=list[i];where.textContent=[s.title,c.sec].filter(Boolean).join('　·　');claim.textContent=env.plain19(c.t);num.textContent=(i+1)+' / '+list.length;
  claim.dataset.size=c.t.length>90?'s':c.t.length>45?'m':'l';
  srcs.replaceChildren(...c.src.map(([id,v,p,label],j)=>btn('',()=>source(j),{'aria-pressed':String(j===k)})));
  [...srcs.children].forEach((b,j)=>{const [id,,,label]=c.src[j];b.append(h('b',{},String(j+1)),h('span',{},env.shortName(byId(id),id)),label?h('small',{},label):'')});
  dlg.classList.toggle('is-open',k>=0);
  if(k>=0){const [doc,v,p]=c.src[k];pane.show({doc,v,p})}
  label()
 }
 function step(n){const j=i+n;if(j<0||j>=list.length)return;i=j;k=-1;rec.stop();draw()}
 function source(j){if(!list[i].src[j])return;k=j===k?-1:j;rec.stop();draw()}
 dlg.addEventListener('keydown',e=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  const go={ArrowRight:()=>step(1),PageDown:()=>step(1),ArrowLeft:()=>step(-1),PageUp:()=>step(-1),ArrowDown:()=>k>=0?(pane.turn(1),label()):source(0),ArrowUp:()=>{if(k>=0){pane.turn(-1);label()}},' ':()=>source(list[i].src[k+1]?k+1:k>=0?k:0),p:listen,P:listen}[e.key]||(/^[1-9]$/.test(e.key)?()=>source(+e.key-1):null);
  if(go&&!e.target.closest('video')){e.preventDefault();e.stopPropagation();go()}
  else if(e.key==='Escape'&&k>=0){e.preventDefault();e.stopPropagation();source(k)}
 });
 dlg.addEventListener('cancel',e=>{if(k>=0){e.preventDefault();source(k)}});
 dlg.onclose=()=>{pane.stop();rec.stop();dlg.remove();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
 document.body.append(dlg);dlg.showModal();document.documentElement.requestFullscreen?.().catch(()=>{});
 draw();times().then(f=>{when=f;label()}).catch(()=>{})
}
/* ---------- 整句找页 ---------- */
function nearby(sentence){
 const list=h('div',{class:'nb113-list'}),say=h('p',{role:'status'},'正在比对…'),box=h('section',{class:'nb113'},h('h2',{},'相近的书页'),say,list),home=new Map();
 // 自己的稿子不算；《新格罗夫》另有词条检索
 for(const d of env.docs())if(d.level!=='工作区'&&!/^z-grove-vol/.test(d.id))d.versions.forEach((v,i)=>{if(v.content&&!home.has(v.content))home.set(v.content,[d.id,i])});
 const draw=rows=>{
  const per={},out=[],best=rows[0]?.score||1;
  for(const x of rows){const at=home.get(x.k);if(!at||out.length>=12||x.score<best*.3)continue;if((per[at[0]]=(per[at[0]]||0)+1)>3)continue;out.push([x,at])}
  list.replaceChildren(...out.map(([x,[id,v]])=>{
   const d=byId(id),words=x.found.map(f=>f[0]),t=x.text.replace(/\s+/g,' '),n=norm(t);let at=0,most=-1;
   if(n.length===t.length)for(let i=0;i<t.length;i+=30){const part=n.slice(i,i+130),k=words.filter(w=>part.includes(w)).length;if(k>most){most=k;at=i}}
   return h('a',{href:slug(id,{v:v+1,p:x.page})},h('b',{},d.title),h('small',{},env.label(d,v,x.page,null)),h('p',{},(at?'…':'')+t.slice(at,at+130)+(at+130<t.length?'…':'')))
  }));
  return out
 };
 env.near(sentence,rows=>{if(box.isConnected)draw(rows)},k=>!home.has(k)).then(rows=>{const out=draw(rows);say.hidden=!!out.length;say.textContent='没有相近的页。'}).catch(()=>{box.hidden=true});
 return box
}
return {nearby,check,arrive,cited,exportPaper,paperDocx,paperCites,voicemap,defend,seeds,times,printed}
};
