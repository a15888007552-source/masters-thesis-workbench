/* 名师：国内西方音乐史学者的论文。原文加密，在书库原来的阅读页里打开，笔记同书库一样存在 thesis:v1:m-<编号>:0 */
'use strict';
window.WorkbenchMasters=function(env){
const {h,btn,read,save}=env,docUrl=p=>'#/doc/m-'+p.id,goOn=p=>{const n=spot(p).at;return docUrl(p)+(n>1?'?v=1&p='+n:'')};
const mine=p=>(read(env.code('m-'+p.id,0),[])||[]).filter(n=>n&&!n.hidden);
const spot=p=>{const x=read('thesis:resume:m-'+p.id,null),n=x?.p||0;return{at:n,state:!n?'':n>=p.pg.length?'done':'reading'}};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let D=null,wait=null,find='';const P={},S={};
const load=()=>wait||=env.index().then(d=>{d.scholars.forEach(s=>S[s.id]=s);d.papers.forEach(p=>P[p.id]=p);D=d}).catch(e=>{wait=null;throw e});
const order=(a,b)=>(a.y||9999)-(b.y||9999)||(parseInt(a.iss)||0)-(parseInt(b.iss)||0)||a.t.localeCompare(b.t,'zh');
const by=id=>D.papers.filter(p=>p.who===id).sort(order),url=(...a)=>'#/masters/'+a.join('/');
const src=p=>[p.j,p.y&&p.iss?p.y+' 年第 '+p.iss+' 期':p.y?p.y+' 年':''].filter(Boolean).join('　');
const at=(...a)=>{history.replaceState(history.state,'',url(...a));env.shelf(url(...a))};
const notesOf=()=>D.papers.map(p=>[p,mine(p)]).filter(x=>x[1].length).sort((a,b)=>Math.max(...b[1].map(n=>n.created||0))-Math.max(...a[1].map(n=>n.created||0))).flatMap(([p,ns])=>ns.sort((a,b)=>a.page-b.page).map(n=>[p,n]));

/* —— 图形：十二个方向各取记谱法里的一个形，列表、星盘、刻度尺通用 —— */
const G={
 '古代到文艺复兴':['k5','<path class="f" d="M0-9 7 0 0 9-7 0Z"/>'],
 '巴洛克与古典':['k0','<ellipse rx="8.6" ry="5.6" transform="rotate(-24)"/>'],
 '十九世纪音乐':['k8','<ellipse class="f" rx="8.6" ry="5.8" transform="rotate(-24)"/>'],
 '二十世纪音乐':['k2','<path d="M-6.5-6.5 6.5 6.5M6.5-6.5-6.5 6.5"/>'],
 '歌剧':['k3','<path d="M-9 4A9 9 0 0 1 9 4"/><circle class="f" cy="3" r="1.6"/>'],
 '音乐史学':['k1','<path class="f" d="M0-10 2.7-2.7 10 0 2.7 2.7 0 10-2.7 2.7-10 0-2.7-2.7Z"/>'],
 '音乐美学':['k4','<circle r="8"/><circle class="f" r="1.6"/>'],
 '音乐分析':['k6','<path d="M0-8.5 8 6H-8Z"/>'],
 '调式与调性':['k1','<path d="M-3.6-10V5L3.6 2.6M3.6 10V-5L-3.6-2.6"/>'],
 '体裁与技法':['k0','<path d="M5.6-6.2A8 8 0 1 0 5.6 6.2"/>'],
 '中西比较':['k4','<circle cx="-3.4" r="5.6"/><circle cx="3.4" r="5.6"/>'],
 '评介与译序':['k7','<path d="M-6-5.5H6V5.5H-6ZM-6-9V9M6-9V9"/>']};
const g=d=>G[d]||['k7','<circle class="f" r="4"/>'],col=d=>'var(--'+g(d)[0]+')';
const mark=d=>{const s=document.createElement('span');s.className='ms-g';s.style.color=col(d);s.innerHTML='<svg viewBox="-12 -12 24 24" aria-hidden="true">'+g(d)[1]+'</svg>';return s};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');

/* —— 版面：左星盘，右论文，底下刻度尺 —— */
function desk(tab,panel,stage,ruler){
 const n=notesOf().length,q=h('input',{type:'search',class:'ms-find',placeholder:'找论文','aria-label':'找论文',value:find,oninput:e=>{find=e.target.value.trim();hits()},onkeydown:e=>{if(e.key==='Escape'){find=q.value='';hits();q.blur()}}}),box=h('div',{class:'ms-desk'},stage,panel),res=h('div',{class:'ms-hits',hidden:true});
 const hits=()=>{const on=!!find,k=find.toLowerCase(),ps=on?D.papers.filter(p=>(p.t+p.j+p.au+p.dir+p.y).toLowerCase().includes(k)).sort(order):[];box.hidden=on;if(ruler)ruler.hidden=on;res.hidden=!on;if(on)res.replaceChildren(h('header',{class:'ms-top'},h('h1',{},find),h('span',{},ps.length+' 篇')),list(ps,true,k))};
 const root=h('div',{class:'ms-shell'},h('header',{class:'ms-bar'},h('nav',{class:'ms-tabs','aria-label':'名师'},[['','名师'],['same','同题'],['notes','笔记',n]].map(([a,t,c])=>h('a',{href:a?url(a):'#/masters','aria-current':a===tab?'page':null,onclick:e=>{if(!find)return;find='';if(a===tab){e.preventDefault();q.value='';hits()}}},t,c?h('small',{},c):null))),q),box,res,ruler);
 root.tabIndex=-1;if(find)hits();return root}
const lit=(t,k)=>{const i=k?t.toLowerCase().indexOf(k):-1;return i<0?t:[t.slice(0,i),h('mark',{},t.slice(i,i+k.length)),t.slice(i+k.length)]};
function list(ps,name,k){let last=null;
 return h('div',{class:'ms-list'},ps.map((p,i)=>{const n=spot(p),k2=mine(p).length,y=p.y!==last&&p.y;last=p.y;const len=p.pg.length;
  return h('a',{class:'ms-row'+(n.state?' '+n.state:''),href:goOn(p),'data-p':p.id,'data-d':p.dir,style:'--i:'+Math.min(i,16)},h('span',{class:'ms-y'},y||''),mark(p.dir),h('span',{class:'ms-t'},h('b',{},lit(p.t,k)),h('small',{},name?h('em',{},S[p.who].name):null,h('span',{},src(p)||''))),
   h('span',{class:'ms-s'},k2?h('i',{},'笔记 '+k2):null,n.at?h('span',{class:'ms-go'},n.at+' / '+len,h('u',{style:'--g:'+n.at/len})):h('span',{},len+' 页')))}))}

/* 刻度尺：一篇一格，按方向上色 */
function ruler(items,go){
 const el=h('nav',{class:'ms-ruler','aria-label':'目录'},items.map((it,i)=>h('button',{type:'button',style:'--n:'+it.ps.length,onclick:()=>go(i)},h('span',{class:'ms-ticks'},it.ps.map(p=>h('i',{style:'--c:'+col(p.dir)}))),h('b',{},it.t))));
 el.set=i=>[...el.children].forEach((b,k)=>k===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));return el}

/* —— 星盘 —— */
const C=500,pt=(r,a)=>[C+r*Math.sin(a*Math.PI/180),C-r*Math.cos(a*Math.PI/180)],f=n=>n.toFixed(1),arc=(r,a,b)=>{const[x,y]=pt(r,a),[u,v]=pt(r,b);return`M${f(x)} ${f(y)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${f(u)} ${f(v)}`};
const wide=t=>[...t].reduce((n,c)=>n+(c.charCodeAt(0)>0x2e7f?1.02:.56),0);
const short=t=>{let s=t.split(/——|—|：|:/)[0].trim();if(s.length<4)s=t;const w=[...s];if(w.length<=13)return[s];if(w.length>26)return[w.slice(0,13).join(''),w.slice(13,25).join('')+'…'];let k=Math.ceil(w.length/2);if(/[》”）)、，。？?！]/.test(w[k]||''))k++;else if(/[《“（(]/.test(w[k-1]))k--;return[w.slice(0,k).join(''),w.slice(k).join('')]};
/* 同一圈上的点互相让开 */
const part=(q,gap,lo,hi)=>{q.sort((a,b)=>a.a-b.a);for(let n=0;n<60;n++){let ok=true;for(let i=1;i<q.length;i++){const d=gap-(q[i].a-q[i-1].a);if(d>.01){q[i].a+=d/2;q[i-1].a-=d/2;ok=false}}q.forEach(o=>o.a=Math.min(hi,Math.max(lo,o.a)));if(ok)break}};
function disc(m){
 const box=h('div',{class:'ms-disc'}),most=Math.max(...m.stars.map(s=>s.p.pg.length));let s='<svg viewBox="0 0 1000 1000" role="group" aria-label="'+esc(m.name)+'"><circle class="wash" cx="500" cy="500" r="446"/>';
 m.rings.forEach((r,i)=>s+=`<path class="ring" data-d="${esc(r.d||'')}" pathLength="1" style="--c:${r.c};--i:${i}" d="${arc(r.r,m.lo,m.hi)}"/>`);
 s+='<circle class="rim" cx="500" cy="500" r="446"/><circle class="rim" cx="500" cy="500" r="486"/><g class="dial">'+m.rim+'</g>';
 const taken=[[372,372,628,628],...(m.keep||[])];
 for(const o of m.stars){[o.x,o.y]=pt(o.r,o.a);o.k=.8+.75*Math.sqrt(o.p.pg.length/most);if(o.p.pg.length>most*.6&&most>60)o.k=1.6;const z=12*o.k;taken.push([o.x-z,o.y-z,o.x+z,o.y+z])}
 const far=(x,y)=>Math.hypot(x-C,y-C)>441,clash=b=>far(b[0],b[1])||far(b[2],b[1])||far(b[0],b[3])||far(b[2],b[3])||taken.some(q=>b[0]<q[2]+3&&b[2]>q[0]-3&&b[1]<q[3]+2&&b[3]>q[1]-2);
 for(const o of[...m.stars].sort((a,b)=>b.r-a.r||b.p.pg.length-a.p.pg.length)){const L=short(o.p.t),w=Math.max(...L.map(wide))*17,H=L.length*21,z=12*o.k+5,R=[o.x+z,o.y-H/2,o.x+z+w,o.y+H/2,'start'],Q=[o.x-z-w,o.y-H/2,o.x-z,o.y+H/2,'end'],U=[o.x-w/2,o.y-z-H,o.x+w/2,o.y-z,'middle'],B=[o.x-w/2,o.y+z,o.x+w/2,o.y+z+H,'middle'];
  const c=(o.x<C?[Q,R,U,B]:[R,Q,U,B]).find(b=>!clash(b));o.L=c||(o.x<C?R:Q);o.tuck=!c;o.T=L;if(c)taken.push(c)}
 m.stars.forEach((o,i)=>{const[x,y]=pt(126,o.a);s+=`<line class="spoke" data-p="${o.p.id}" pathLength="1" x1="${f(x)}" y1="${f(y)}" x2="${f(o.x)}" y2="${f(o.y)}" style="--c:${col(o.p.dir)};--i:${i}"/>`});
 m.stars.forEach((o,i)=>{const n=spot(o.p),b=o.L,tx=b[4]==='start'?b[0]:b[4]==='end'?b[2]:o.x;
  s+=`<a class="star${o.tuck?' tuck':''}" href="${goOn(o.p)}" data-p="${o.p.id}" data-d="${esc(o.p.dir)}" aria-label="${esc(o.p.t)}" style="--c:${col(o.p.dir)};--i:${i};--x:${f(C-o.x)}px;--y:${f(C-o.y)}px"><circle class="hit" cx="${f(o.x)}" cy="${f(o.y)}" r="${f(Math.max(17,12*o.k))}"/>`+
  (n.at?`<circle class="read" pathLength="1" cx="${f(o.x)}" cy="${f(o.y)}" r="${f(12*o.k+4)}" stroke-dasharray="${Math.max(.04,n.at/o.p.pg.length)} 1" transform="rotate(-90 ${f(o.x)} ${f(o.y)})"/>`:'')+
  `<g transform="translate(${f(o.x)} ${f(o.y)}) scale(${o.k.toFixed(2)})"><g class="gl">${g(o.p.dir)[1]}</g></g>`+(mine(o.p).length?`<circle class="has" cx="${f(o.x+11*o.k)}" cy="${f(o.y-11*o.k)}" r="4"/>`:'')+
  `<text text-anchor="${b[4]}">${o.T.map((t,j)=>`<tspan x="${f(tx)}" y="${f(b[1]+16+j*21)}">${esc(t)}</tspan>`).join('')}</text></a>`});
 const N=m.core,size=Math.min(46,196/Math.max(...N.map(wide)));
 s+=`<g class="core"><circle class="halo" cx="500" cy="500" r="124"/><circle class="disc" cx="500" cy="500" r="113"/><circle class="in" cx="500" cy="500" r="105"/>${N.map((t,i)=>`<text x="500" y="${f(500+(i-(N.length-1)/2)*size*1.25+(m.sub?-4:size*.35))}" font-size="${f(size)}">${esc(t)}</text>`).join('')}${m.sub?`<text class="yr" x="500" y="${f(500+(N.length-1)/2*size*1.25+36)}">${esc(m.sub)}</text>`:''}</g></svg>`;
 box.innerHTML=s;return box}
/* 星盘、列表两边同时亮 */
function pair(entry,stage){
 const cap=h('p',{class:'ms-cap'}),mark=(id,from)=>{const svg=stage.querySelector('svg');for(const e of[...stage.querySelectorAll('.lit'),...entry.querySelectorAll('.lit')])e.classList.remove('lit');svg?.classList.toggle('dim',!!id);cap.classList.toggle('on',!!id);if(!id)return;const p=P[id];
  cap.replaceChildren(h('b',{},p.t),h('small',{},[S[p.who].name,src(p),p.dir,p.pg.length+' 页'].filter(Boolean).join('　')));stage.querySelectorAll(`[data-p="${id}"]`).forEach(e=>e.classList.add('lit'));const r=entry.querySelector(`.ms-row[data-p="${id}"]`);if(r){r.classList.add('lit');if(from==='disc')r.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}};
 const at=(e,s)=>e.target.closest?.(s)?.dataset.p||'';let now='';const on=(id,from)=>{if(id!==now){now=id;mark(id,from)}};
 stage.addEventListener('pointerover',e=>{on(at(e,'.star'),'disc');stage.querySelector('svg')?.classList.toggle('bloom',!!e.target.closest?.('.core'))});stage.addEventListener('pointerleave',()=>{on('');stage.querySelector('svg')?.classList.remove('bloom')});
 stage.addEventListener('focusin',e=>on(at(e,'.star'),'disc'));entry.addEventListener('pointerover',e=>on(at(e,'.ms-row'),'list'));entry.addEventListener('pointerleave',()=>on(''));entry.addEventListener('focusin',e=>on(at(e,'.ms-row'),'list'));
 return cap}
/* 换一位：左右键、滚轮、两侧箭头、刻度尺 */
function turner(items,build,start,put){
 const entry=h('section',{class:'ms-panel'}),stage=h('section',{class:'ms-stage'}),slot=h('div',{class:'ms-slot'}),cap=pair(entry,stage),side=d=>h('button',{type:'button',class:'ms-side '+(d<0?'l':'r'),onclick:()=>go(cur+d)}),L=side(-1),R=side(1);let cur=-1,wheel=0,lock=0;
 const bar=ruler(items,i=>go(i)),n=items.length;stage.append(L,slot,R,cap);
 function go(i,first){i=(i+n)%n;if(i===cur)return;const dir=first?0:i>cur?1:-1;cur=i;const x=build(i),old=slot.firstElementChild;bar.set(i);cap.classList.remove('on');if(!first)put(i);
  for(const[b,k]of[[L,-1],[R,1]]){const t=items[(i+k+n)%n].t;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(k<0?'M20 12H4M10 5.7 3.7 12l6.3 6.3':'M4 12h16M14 5.7l6.3 6.3-6.3 6.3')+'"/></svg><span></span>';b.lastChild.textContent=t;b.setAttribute('aria-label',t)}
  entry.replaceChildren(...x.entry);if(old){old.classList.add('out');setTimeout(()=>old.remove(),calm()?0:260)}x.disc.style.setProperty('--turn',dir*14+'deg');slot.append(x.disc)}
 stage.addEventListener('wheel',e=>{e.preventDefault();const t=Date.now();if(t<lock)return;wheel+=e.deltaY||e.deltaX;if(Math.abs(wheel)>60){go(cur+(wheel>0?1:-1));wheel=0;lock=t+520}},{passive:false});
 const keys=e=>{if(!stage.isConnected){document.removeEventListener('keydown',keys);return}if(e.target.closest?.('input,textarea,[contenteditable],dialog')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(cur+(e.key==='ArrowRight'?1:-1))}};
 setTimeout(()=>document.addEventListener('keydown',keys));go(start,true);return{entry,stage,bar}}

function masters(first){
 const items=D.scholars.map(s=>({t:s.name,s,ps:by(s.id)}));
 const build=i=>{const{s,ps}=items[i],ys=ps.map(p=>p.y).filter(Boolean),a=Math.min(...ys),z=Math.max(...ys),lo=-146,hi=146,cnt=y=>ps.filter(p=>p.y===y).length,pos=[],at=y=>lo+9+pos[y-a]*(hi-lo-18),dirs=[...new Set(ps.map(p=>p.dir))].map(d=>[d,ps.filter(p=>p.dir===d).length]).sort((x,y)=>y[1]-x[1]);
  let sum=0;for(let y=a;y<=z;y++){const w=cnt(y)*1.1+.5;pos.push(sum+w/2);sum+=w}pos.forEach((v,i)=>pos[i]=sum?v/sum:.5);
  const step=Math.min(62,236/Math.max(1,dirs.length-1)),R=Object.fromEntries(dirs.map(([d],k)=>[d,412-k*step])),stars=ps.map(p=>({p,r:R[p.dir],a:p.y?at(p.y):180}));
  dirs.forEach(([d])=>{const q=stars.filter(o=>o.p.dir===d),gap=36/R[d]*57.3;part(q.filter(o=>o.p.y),gap,lo+3,hi-3);const u=q.filter(o=>!o.p.y);u.forEach((o,k)=>o.a=180+(k-(u.length-1)/2)*gap)});
  const keep=[];let rim='';let seen=-99;for(let y=a;y<=z;y++){const big=y===z||y===a||cnt(y)&&at(y)-seen>9&&at(z)-at(y)>9;if(big)seen=at(y);const [x0,y0]=pt(446,at(y)),[x1,y1]=pt(big?458:452,at(y)),[tx,ty]=pt(467,at(y));if(big)keep.push([tx-24,ty-24,tx+24,ty+24]);rim+=`<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}"/>`+(big?`<text x="${f(tx)}" y="${f(ty)}" transform="rotate(${f(Math.abs(at(y))>95?at(y)+180:at(y))} ${f(tx)} ${f(ty)})">${y}</text>`:'')}
  const D2=disc({name:s.name,core:[s.name],keep,sub:a+'—'+z,lo,hi,rim,stars,rings:dirs.map(([d])=>({d,r:R[d],c:col(d)}))});let dir='';
  const body=h('div',{class:'ms-scroll'}),chips=h('div',{class:'ms-chips'}),draw=()=>{chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===dir));body.replaceChildren(list(ps.filter(p=>!dir||p.dir===dir)));body.scrollTop=0;D2.querySelector('svg').classList.toggle('some',!!dir);D2.querySelectorAll('[data-d]').forEach(e=>e.classList.toggle('pick',!!dir&&e.dataset.d===dir))};
  chips.append(...dirs.map(([d,n])=>h('button',{type:'button','data-d':d,onclick:()=>{dir=dir===d?'':d;draw()}},mark(d),d,h('small',{},n))));D2.querySelector('.core').onclick=()=>{dir='';draw()};draw();save('thesis:masters:who',s.id);
  return{entry:[h('header',{class:'ms-top'},h('h1',{},s.name),h('span',{},a+'—'+z)),chips,body],disc:D2}};
 const id=S[first]?first:read('thesis:masters:who',''),t=turner(items,build,Math.max(0,D.scholars.findIndex(s=>s.id===id)),i=>at('who',D.scholars[i].id));return desk('',t.entry,t.stage,t.bar)}

function same(i){
 const items=D.compare.map(c=>({t:c.t,ps:c.p.map(x=>P[x]).sort(order)}));
 const build=i=>{const{t,ps}=items[i],who=[...new Set(ps.map(p=>p.who))],w=360/who.length,stars=[];let rim='';
  who.forEach((id,k)=>{const q=ps.filter(p=>p.who===id),mid=k*w+(who.length%2?0:w/2),[x0,y0]=pt(126,mid-w/2),[x1,y1]=pt(446,mid-w/2),low=Math.abs(((mid+180)%360+360)%360-180)>95,[tx,ty]=pt(467,mid);
   if(who.length>1)rim+=`<line class="cut" x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}"/>`;rim+=`<text class="who" x="${f(tx)}" y="${f(ty)}" transform="rotate(${f(low?mid+180:mid)} ${f(tx)} ${f(ty)})">${esc(S[id].name)}</text>`;
   q.forEach((p,n)=>{const row=n%3,col2=Math.floor(n/3),cols=Math.ceil(q.length/3);stars.push({p,r:q.length===1?300:[390,290,200][row],a:mid+(cols>1?(col2-(cols-1)/2)*w/(cols+.4):0)+(q.length>1?(row-1)*Math.min(9,w/9):0)})})});
  const name=[...t],k=Math.ceil(name.length/2),core=name.length<6?[t]:[name.slice(0,k).join(''),name.slice(k).join('')];
  const D2=disc({name:t,core,lo:0,hi:359.9,rim,stars,rings:[390,290,200].map(r=>({r,c:'var(--db-line-2)'}))});
  return{entry:[h('header',{class:'ms-top'},h('h1',{},t),h('span',{},ps.length+' 篇')),h('div',{class:'ms-scroll'},list(ps,true))],disc:D2}};
 const t=turner(items,build,items[i]?+i:0,i=>at('same',i));return desk('same',t.entry,t.stage,t.bar)}

/* 目录选中条在各行间滑动 */
function slide(rail,on){let bar=rail.querySelector('.ms-hi');if(!bar)rail.prepend(bar=h('i',{class:'ms-hi'}));rail.querySelectorAll('[aria-current]').forEach(x=>x.removeAttribute('aria-current'));on.setAttribute('aria-current','true');
 const set=()=>{bar.style.height=on.offsetHeight+'px';bar.style.transform=`translateY(${on.offsetTop}px)`};if(rail.isConnected)set();else{bar.style.transition='none';requestAnimationFrame(()=>{set();requestAnimationFrame(()=>bar.style.transition='')})}}
const arrows=rail=>rail.addEventListener('keydown',e=>{const d=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;if(!d)return;const b=[...rail.querySelectorAll('button.ms-pickrow')],n=b[b.indexOf(document.activeElement)+d];if(n){e.preventDefault();n.focus();n.click()}});

/* 笔记：和书库同一种存法，这里只汇总 */
function notes(){
 const all=notesOf(),panel=h('section',{class:'ms-panel'}),rail=h('div',{class:'ms-rail ms-topics'}),body=h('div',{class:'ms-scroll'}),top=h('h1'),num=h('span');let who='';
 const draw=()=>{const now=all.filter(([p])=>!who||p.who===who);top.textContent=who?S[who].name:'全部';num.textContent=now.length+' 条';let last='';
  body.replaceChildren(...now.flatMap(([p,n,i],k)=>[p.id!==last?(last=p.id,h('h2',{class:'ms-book'},mark(p.dir),p.t,h('small',{},S[p.who].name+'　'+src(p)))):null,h('a',{class:'ms-note',href:docUrl(p)+'?v=1&p='+n.page+(n.created?'&created='+n.created:''),style:`--t:${env.color(n.ink)};--i:${Math.min(k,12)}`},n.quote?h('blockquote',{},n.quote):null,n.body?h('div',{},...[env.rich(n.body)].flat(3)):null,h('small',{},'第 '+n.page+' 页'))].filter(Boolean)));body.scrollTop=0};
 const row=(id,t,n)=>h('button',{type:'button',class:'ms-pickrow',onclick:e=>{who=id;slide(rail,e.currentTarget);draw()}},h('b',{},t),h('small',{},n));
 rail.append(row('','全部',all.length),...D.scholars.map(s=>[s,all.filter(([p])=>p.who===s.id).length]).filter(x=>x[1]).map(([s,n])=>row(s.id,s.name,n)));arrows(rail);slide(rail,rail.querySelector('.ms-pickrow'));
 panel.append(h('header',{class:'ms-top'},top,num),body);draw();return desk('notes',panel,rail)}


/* 论文交给书库原来的阅读页：返回同一种条目，图和文字取自加密文件 */
const docs=new Map();
function doc(id){const p=D&&P[id.slice(2)];if(!p||!id.startsWith('m-'))return null;
 if(!docs.has(id))docs.set(id,{id,title:p.t,level:'名师',region:'国内',kind:'论文',author:p.au,year:p.y?String(p.y):'',journal:p.j,publisher:'',volume:'',issue:p.iss,pages:'',versions:[{title:'原文',scan:'paper',master:p,start:1,count:p.pg.length,citation:'',filename:p.t}]});
 return docs.get(id)}
const content=v=>env.text(v.master.tx).then(all=>({notes:[],pages:all.map((L,i)=>{const H=v.master.pg[i][2]/v.master.pg[i][1]*1000;return{page:i+1,text:L.map(l=>l[4]).join('\n'),ocr53:L.map(([x,y,w,b,t])=>[x/10,y/H*100,w/10,b/H*100,t]),words87:true}})}));
const used=()=>Object.keys(localStorage).some(k=>/^thesis:v1:(booknote:)?m-p\d/.test(k)||k.startsWith('thesis:v1:chapter')&&/"m-p\d+"/.test(localStorage[k]));
const warm=()=>{if(!D&&env.ready()&&used())load().then(()=>{if(/^#\/(chapters|nav)/.test(location.hash)&&!document.activeElement?.matches('input,textarea,[contenteditable]'))env.again()}).catch(()=>{})};

/* 划选：终点吸附到最近的一行，落在行缝和页边也不会乱跳 */
const near=(layer,x,y)=>{let q=null,d=1e12,r;for(const n of layer.querySelectorAll('span')){const b=n.getBoundingClientRect(),u=Math.max(b.left-x,0,x-b.right),v=Math.max(b.top-y,0,y-b.bottom)*2,z=u*u+v*v||Math.abs(y-(b.top+b.bottom)/2)/1e4;if(z<d){d=z;q=n;r=b}}
 if(!q)return null;const t=q.firstChild,len=t.length;if(x<=r.left)return[t,0];if(x>=r.right)return[t,len];const k=document.caretRangeFromPoint(x,r.top+r.height/2);return k?.startContainer===t?[t,k.startOffset]:[t,Math.round((x-r.left)/r.width*len)]};
document.addEventListener('mousedown',e=>{const layer=document.body.classList.contains('on-master')&&!e.button&&e.detail<2&&!e.shiftKey&&e.target.closest?.('.scanText span')?.parentElement;if(!layer)return;
 const a=near(layer,e.clientX,e.clientY);if(!a)return;e.preventDefault();document.activeElement?.blur?.();getSelection().removeAllRanges();
 const move=m=>{if(!layer.isConnected)return up();if(Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<4)return;const z=near(layer,m.clientX,m.clientY);if(z)getSelection().setBaseAndExtent(...a,...z)};
 const up=()=>{document.removeEventListener('mousemove',move);document.removeEventListener('mouseup',up)};
 document.addEventListener('mousemove',move);document.addEventListener('mouseup',up)});

return{doc,content,page:env.page,warm,
 known:async()=>{if(env.ready()&&used())await load().catch(()=>{})},
 noted:()=>D?D.papers.filter(p=>mine(p).length).map(p=>doc('m-'+p.id)):[],
 wait(id){if(D||!env.ready())return false;load().then(()=>{if(location.hash.includes(id))env.again()},()=>{});return true},
 view(r){
  const[a,b]=r.seg,root=h('div',{class:'ms'});if(!env.ready()){root.append(h('div',{class:'ms-door'},btn('进入工作台',env.unlock)));return root}
  const go=()=>root.append(a==='same'?same(b):a==='notes'?notes():masters(a==='who'?b:''));
  if(D)go();else load().then(()=>{if(root.isConnected)go()},()=>{if(root.isConnected)root.append(h('div',{class:'ms-door'},btn('重新载入',env.again)))});
  return root}
}};
