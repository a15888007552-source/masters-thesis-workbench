/* 名师：国内西方音乐史学者的论文。古典铜版星图 + 暖纸编年书目 + 三栏精排论文重建，笔记共存于 thesis:v1:m-<编号>:0 */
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
const src=p=>[p.j,p.y&&p.iss?p.y+' 年第 '+p.iss+' 期':p.y?p.y+' 年':''].filter(Boolean).join(' · ');
const at=(...a)=>{history.replaceState(history.state,'',url(...a));env.shelf(url(...a))};
const notesOf=()=>D.papers.map(p=>[p,mine(p)]).filter(x=>x[1].length).sort((a,b)=>Math.max(...b[1].map(n=>n.created||0))-Math.max(...a[1].map(n=>n.created||0))).flatMap(([p,ns])=>ns.sort((a,b)=>(a.page||1)-(b.page||1)).map(n=>[p,n]));
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');

/* —— 版面：左铜版星图，右编年书目，底刻度尺 —— */
function desk(tab,panel,stage,ruler){
 const n=notesOf().length,q=h('input',{type:'search',class:'ms-find',placeholder:'检索论文、学者或刊物…','aria-label':'检索论文',value:find,oninput:e=>{find=e.target.value.trim();hits()},onkeydown:e=>{if(e.key==='Escape'){find=q.value='';hits();q.blur()}}}),box=h('div',{class:'ms-desk'},stage,panel),res=h('div',{class:'ms-hits',hidden:true});
 const hits=()=>{const on=!!find,k=find.toLowerCase(),ps=on?D.papers.filter(p=>(p.t+p.j+p.au+p.dir+p.y).toLowerCase().includes(k)).sort(order):[];box.hidden=on;if(ruler)ruler.hidden=on;res.hidden=!on;if(on)res.replaceChildren(h('header',{class:'ms-top'},h('h1',{},find),h('span',{},ps.length+' 篇')),list(ps,true,k))};
 const root=h('div',{class:'ms-shell'},h('header',{class:'ms-bar'},h('nav',{class:'ms-tabs','aria-label':'名师'},[['','名师星图'],['same','同题对读'],['notes','批注笔记',n]].map(([a,t,c])=>h('a',{href:a?url(a):'#/masters','aria-current':a===tab?'page':null,onclick:e=>{if(!find)return;find='';if(a===tab){e.preventDefault();q.value='';hits()}}},t,c?h('small',{},c):null))),q),box,res,ruler);
 root.tabIndex=-1;if(find)hits();return root}
const lit=(t,k)=>{const i=k?t.toLowerCase().indexOf(k):-1;return i<0?t:[t.slice(0,i),h('mark',{},t.slice(i,i+k.length)),t.slice(i+k.length)]};
function list(ps,name,k){let last=null;
 return h('div',{class:'ms-list'},ps.map((p,i)=>{const n=spot(p),k2=mine(p).length,y=p.y!==last&&p.y;last=p.y;const len=p.pg.length;
  return h('a',{class:'ms-row'+(n.state?' '+n.state:''),href:goOn(p),'data-p':p.id,'data-d':p.dir,style:'--i:'+Math.min(i,16)},
   h('span',{class:'ms-y'},y||''),
   h('span',{class:'ms-t'},h('b',{},lit(p.t,k)),h('small',{},name?h('em',{},S[p.who].name):null,h('span',{},src(p)||''),p.dir?h('span',{class:'ms-dir-tag'},p.dir):null)),
   h('span',{class:'ms-s'},k2?h('i',{},'批注 '+k2):null,n.at?h('span',{class:'ms-go'},n.at+'/'+len,h('u',{style:'--g:'+n.at/len})):h('span',{},len+' 页')))}))}

/* 底部编年刻度尺：克制单色细刻线 */
function ruler(items,go){
 const el=h('nav',{class:'ms-ruler','aria-label':'学者切换'},items.map((it,i)=>{
  const cnt=Math.min(it.ps.length,24);
  return h('button',{type:'button',style:'--n:'+it.ps.length,onclick:()=>go(i)},h('span',{class:'ms-ticks','aria-hidden':'true'},Array.from({length:cnt},()=>h('i'))),h('b',{},it.t))
 }));
 el.set=i=>[...el.children].forEach((b,k)=>k===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));return el}

/* —— 欧洲铜版星图（Celestial Planisphere） —— */
const C=500,pt=(r,a)=>[C+r*Math.sin(a*Math.PI/180),C-r*Math.cos(a*Math.PI/180)],f=n=>n.toFixed(1),arc=(r,a,b)=>{const[x,y]=pt(r,a),[u,v]=pt(r,b);return`M${f(x)} ${f(y)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${f(u)} ${f(v)}`};
const wide=t=>[...t].reduce((n,c)=>n+(c.charCodeAt(0)>0x2e7f?1.02:.56),0);
const short=t=>{let s=t.split(/——|—|：|:/)[0].trim();if(s.length<4)s=t;const w=[...s];if(w.length<=11)return[s];if(w.length>22)return[w.slice(0,11).join(''),w.slice(11,21).join('')+'…'];let k=Math.ceil(w.length/2);if(/[》”）)、，。？?！]/.test(w[k]||''))k++;else if(/[《“（(]/.test(w[k-1]))k--;return[w.slice(0,k).join(''),w.slice(k).join('')]};
const part=(q,gap,lo,hi)=>{q.sort((a,b)=>a.a-b.a);for(let n=0;n<60;n++){let ok=true;for(let i=1;i<q.length;i++){const d=gap-(q[i].a-q[i-1].a);if(d>.01){q[i].a+=d/2;q[i-1].a-=d/2;ok=false}}q.forEach(o=>o.a=Math.min(hi,Math.max(lo,o.a)));if(ok)break}};

/* 精密分度外圈：2° 细刻线 + 10° 主刻线 + 十字微轴 */
const degreeTicks=(()=>{
 let fine='',maj='';
 for(let a=0;a<360;a+=2){
  const isM=a%10===0,[x0,y0]=pt(448,a),[x1,y1]=pt(isM?458:453,a);
  const seg=`M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`;
  if(isM)maj+=seg;else fine+=seg;
 }
 return `<path class="ticks-fine" d="${fine}"/><path class="ticks-major" d="${maj}"/>`+
  `<line class="axis" x1="500" y1="54" x2="500" y2="384"/><line class="axis" x1="500" y1="616" x2="500" y2="946"/>`+
  `<line class="axis" x1="54" y1="500" x2="384" y2="500"/><line class="axis" x1="616" y1="500" x2="946" y2="500"/>`;
})();

function starGlyph(k,big){
 const r=(4.8*k).toFixed(1),core=(2.1*k).toFixed(1),ray=(8.5*k).toFixed(1);
 return (big?`<path class="ray" d="M-${ray} 0H${ray}M0 -${ray}V${ray}"/>`:'')+
  `<circle class="halo-s" r="${r}"/><circle class="pip" r="${core}"/>`;
}

function disc(m){
 const box=h('div',{class:'ms-disc'}),most=Math.max(1,...m.stars.map(s=>s.p.pg.length));
 let s=`<svg viewBox="0 0 1000 1000" role="group" aria-label="${esc(m.name)}">`+
  `<circle class="plate" cx="500" cy="500" r="448"/>`+
  `<circle class="rim-out" cx="500" cy="500" r="458"/>`+
  `<circle class="rim-in" cx="500" cy="500" r="488"/>`+
  degreeTicks;

 m.rings.forEach((r,i)=>{
  s+=`<path class="ring${i%2?' r-alt':''}" data-d="${esc(r.d||'')}" pathLength="1" style="--i:${i}" d="${arc(r.r,m.lo,m.hi)}"/>`;
  if(r.d&&m.hi-m.lo<350){
   const[lx,ly]=pt(r.r+4,180);
   s+=`<text class="ring-lab" data-d="${esc(r.d)}" x="${f(lx)}" y="${f(ly+10)}">${esc(r.d)}</text>`;
  }
 });
 s+='<g class="dial">'+m.rim+'</g>';

 const taken=[[378,378,622,622],...(m.keep||[])];
 for(const o of m.stars){
  [o.x,o.y]=pt(o.r,o.a);
  o.k=.82+.58*Math.sqrt(o.p.pg.length/most);
  if(o.p.pg.length>most*.65&&most>35)o.k=1.42;
  const z=9*o.k;taken.push([o.x-z,o.y-z,o.x+z,o.y+z])
 }
 const far=(x,y)=>Math.hypot(x-C,y-C)>438,clash=b=>far(b[0],b[1])||far(b[2],b[1])||far(b[0],b[3])||far(b[2],b[3])||taken.some(q=>b[0]<q[2]+4&&b[2]>q[0]-4&&b[1]<q[3]+3&&b[3]>q[1]-3);
 for(const o of[...m.stars].sort((a,b)=>b.r-a.r||b.p.pg.length-a.p.pg.length)){
  const L=short(o.p.t),w=Math.max(...L.map(wide))*13.8,H=L.length*17.5,z=9*o.k+7;
  const R=[o.x+z,o.y-H/2,o.x+z+w,o.y+H/2,'start'],Q=[o.x-z-w,o.y-H/2,o.x-z,o.y+H/2,'end'],U=[o.x-w/2,o.y-z-H,o.x+w/2,o.y-z,'middle'],B=[o.x-w/2,o.y+z,o.x+w/2,o.y+z+H,'middle'];
  const c=(o.x<C?[Q,R,U,B]:[R,Q,U,B]).find(b=>!clash(b));
  o.L=c||(o.x<C?R:Q);o.tuck=!c;o.T=L;if(c)taken.push(c)
 }
 m.stars.forEach((o,i)=>{
  const[x,y]=pt(114,o.a);
  s+=`<line class="spoke" data-p="${o.p.id}" pathLength="1" x1="${f(x)}" y1="${f(y)}" x2="${f(o.x)}" y2="${f(o.y)}" style="--i:${i}"/>`;
 });
 m.stars.forEach((o,i)=>{
  const n=spot(o.p),b=o.L,tx=b[4]==='start'?b[0]:b[4]==='end'?b[2]:o.x;
  const cls=['star',o.tuck?'tuck':'',n.at?'is-read':'',n.state==='done'?'is-done':''].filter(Boolean).join(' ');
  const big=o.k>=1.22;
  s+=`<a class="${cls}" href="${goOn(o.p)}" data-p="${o.p.id}" data-d="${esc(o.p.dir)}" aria-label="${esc(o.p.t)}" style="--i:${i}">`+
   `<circle class="hit" cx="${f(o.x)}" cy="${f(o.y)}" r="${f(Math.max(15,10*o.k))}"/>`+
   (n.at?`<circle class="read" pathLength="1" cx="${f(o.x)}" cy="${f(o.y)}" r="${f(6.8*o.k+2.5)}" stroke-dasharray="${Math.max(.05,n.at/o.p.pg.length)} 1" transform="rotate(-90 ${f(o.x)} ${f(o.y)})"/>`:'')+
   `<g transform="translate(${f(o.x)} ${f(o.y)})">${starGlyph(o.k,big)}</g>`+
   (mine(o.p).length?`<circle class="has" cx="${f(o.x+7.5*o.k)}" cy="${f(o.y-7.5*o.k)}" r="3.2"/>`:'')+
   `<text text-anchor="${b[4]}">${o.T.map((t,j)=>`<tspan x="${f(tx)}" y="${f(b[1]+13.5+j*17.5)}">${esc(t)}</tspan>`).join('')}</text></a>`;
 });

 const N=m.core,size=Math.min(34,156/Math.max(...N.map(wide)));
 const midY=m.sub?486:504;
 s+=`<g class="core"><circle class="disc" cx="500" cy="500" r="112"/><circle class="in" cx="500" cy="500" r="103"/>`+
  `${N.map((t,i)=>`<text x="500" y="${f(midY+(i-(N.length-1)/2)*size*1.28)}" font-size="${f(size)}">${esc(t)}</text>`).join('')}`+
  (m.sub?`<line class="rule" x1="482" y1="510" x2="518" y2="510"/><text class="yr" x="500" y="534">${esc(m.sub)}</text>`:'')+
  `</g></svg>`;
 box.innerHTML=s;return box}

/* 星图、书目两边联动 */
function pair(entry,stage){
 const cap=h('p',{class:'ms-cap'}),mark=(id,from)=>{
  const svg=stage.querySelector('svg');
  for(const e of[...stage.querySelectorAll('.lit'),...entry.querySelectorAll('.lit')])e.classList.remove('lit');
  svg?.classList.toggle('dim',!!id);cap.classList.toggle('on',!!id);
  if(!id)return;
  const p=P[id];
  cap.replaceChildren(h('b',{},p.t),h('small',{},[S[p.who].name,src(p),p.dir,p.pg.length+' 页'].filter(Boolean).join('　·　')));
  stage.querySelectorAll(`[data-p="${id}"]`).forEach(e=>e.classList.add('lit'));
  const r=entry.querySelector(`.ms-row[data-p="${id}"]`);
  if(r){r.classList.add('lit');if(from==='disc')r.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}
 };
 const at=(e,s)=>e.target.closest?.(s)?.dataset.p||'';let now='';const on=(id,from)=>{if(id!==now){now=id;mark(id,from)}};
 stage.addEventListener('pointerover',e=>{on(at(e,'.star'),'disc');stage.querySelector('svg')?.classList.toggle('bloom',!!e.target.closest?.('.core'))});
 stage.addEventListener('pointerleave',()=>{on('');stage.querySelector('svg')?.classList.remove('bloom')});
 stage.addEventListener('focusin',e=>on(at(e,'.star'),'disc'));
 entry.addEventListener('pointerover',e=>on(at(e,'.ms-row'),'list'));
 entry.addEventListener('pointerleave',()=>on(''));
 entry.addEventListener('focusin',e=>on(at(e,'.ms-row'),'list'));
 return cap}

function turner(items,build,start,put){
 const entry=h('section',{class:'ms-panel'}),stage=h('section',{class:'ms-stage'}),slot=h('div',{class:'ms-slot'}),cap=pair(entry,stage),side=d=>h('button',{type:'button',class:'ms-side '+(d<0?'l':'r'),onclick:()=>go(cur+d)}),L=side(-1),R=side(1);let cur=-1,wheel=0,lock=0;
 const bar=ruler(items,i=>go(i)),n=items.length;stage.append(L,slot,R,cap);
 function go(i,first){i=(i+n)%n;if(i===cur)return;const dir=first?0:i>cur?1:-1;cur=i;const x=build(i),old=slot.firstElementChild;bar.set(i);cap.classList.remove('on');if(!first)put(i);
  for(const[b,k]of[[L,-1],[R,1]]){const t=items[(i+k+n)%n].t;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(k<0?'M19 12H5M11 6 5 12l6 6':'M5 12h14M13 6l6 6-6 6')+'"/></svg><span></span>';b.lastChild.textContent=t;b.setAttribute('aria-label',t)}
  entry.replaceChildren(...x.entry);if(old){old.classList.add('out');setTimeout(()=>old.remove(),calm()?0:220)}x.disc.style.setProperty('--turn',dir*8+'deg');slot.append(x.disc)}
 stage.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();const t=Date.now();if(t<lock)return;wheel+=e.deltaY||e.deltaX;if(Math.abs(wheel)>60){go(cur+(wheel>0?1:-1));wheel=0;lock=t+520}},{passive:false});
 const keys=e=>{if(!stage.isConnected){document.removeEventListener('keydown',keys);return}if(e.target.closest?.('input,textarea,[contenteditable],dialog')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(cur+(e.key==='ArrowRight'?1:-1))}};
 setTimeout(()=>document.addEventListener('keydown',keys));go(start,true);return{entry,stage,bar}}

function masters(first){
 const items=D.scholars.map(s=>({t:s.name,s,ps:by(s.id)}));
 const build=i=>{
  const{s,ps}=items[i],ys=ps.map(p=>p.y).filter(Boolean),a=Math.min(...ys),z=Math.max(...ys),lo=-142,hi=142,cnt=y=>ps.filter(p=>p.y===y).length,pos=[],at=y=>lo+8+pos[y-a]*(hi-lo-16),dirs=[...new Set(ps.map(p=>p.dir))].map(d=>[d,ps.filter(p=>p.dir===d).length]).sort((x,y)=>y[1]-x[1]);
  let sum=0;for(let y=a;y<=z;y++){const w=cnt(y)*1.1+.5;pos.push(sum+w/2);sum+=w}pos.forEach((v,i)=>pos[i]=sum?v/sum:.5);
  const step=Math.min(54,230/Math.max(1,dirs.length-1)),R=Object.fromEntries(dirs.map(([d],k)=>[d,404-k*step])),stars=ps.map(p=>({p,r:R[p.dir],a:p.y?at(p.y):180}));
  dirs.forEach(([d])=>{const q=stars.filter(o=>o.p.dir===d),gap=32/R[d]*57.3;part(q.filter(o=>o.p.y),gap,lo+3,hi-3);const u=q.filter(o=>!o.p.y);u.forEach((o,k)=>o.a=180+(k-(u.length-1)/2)*gap)});
  const keep=[];let rim='';let seen=-99;
  for(let y=a;y<=z;y++){
   const big=y===z||y===a||cnt(y)&&at(y)-seen>12&&at(z)-at(y)>12;
   if(big)seen=at(y);
   const[x0,y0]=pt(448,at(y)),[x1,y1]=pt(big?461:455,at(y)),[tx,ty]=pt(473,at(y));
   if(big)keep.push([tx-22,ty-18,tx+22,ty+18]);
   rim+=`<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}"/>`+(big?`<text x="${f(tx)}" y="${f(ty)}" transform="rotate(${f(Math.abs(at(y))>95?at(y)+180:at(y))} ${f(tx)} ${f(ty)})">${y}</text>`:'')
  }
  const D2=disc({name:s.name,core:[s.name],keep,sub:(ys.length?`${a} — ${z} · `:'')+ps.length+' 篇',lo,hi,rim,stars,rings:dirs.map(([d])=>({d,r:R[d]}))});
  let dir='';
  const body=h('div',{class:'ms-scroll'}),chips=h('div',{class:'ms-chips'}),draw=()=>{
   chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===dir));
   body.replaceChildren(list(ps.filter(p=>!dir||p.dir===dir)));body.scrollTop=0;
   D2.querySelector('svg').classList.toggle('some',!!dir);
   D2.querySelectorAll('[data-d]').forEach(e=>e.classList.toggle('pick',!!dir&&e.dataset.d===dir))
  };
  chips.append(h('button',{type:'button','data-d':'',onclick:()=>{dir='';draw()}},'全部',h('small',{},ps.length)),
   ...dirs.map(([d,n])=>h('button',{type:'button','data-d':d,onclick:()=>{dir=dir===d?'':d;draw()}},d,h('small',{},n))));
  D2.querySelector('.core').onclick=()=>{dir='';draw()};draw();save('thesis:masters:who',s.id);
  return{entry:[h('header',{class:'ms-top'},h('h1',{},s.name),h('span',{},(ys.length?`${a} — ${z}　·　`:'')+ps.length+' 篇')),chips,body],disc:D2}
 };
 const id=S[first]?first:read('thesis:masters:who',''),t=turner(items,build,Math.max(0,D.scholars.findIndex(s=>s.id===id)),i=>at('who',D.scholars[i].id));
 return desk('',t.entry,t.stage,t.bar)}

function same(i){
 const items=D.compare.map(c=>({t:c.t,ps:c.p.map(x=>P[x]).sort(order)}));
 const build=i=>{
  const{t,ps}=items[i],who=[...new Set(ps.map(p=>p.who))],w=360/who.length,stars=[];let rim='';
  who.forEach((id,k)=>{
   const q=ps.filter(p=>p.who===id),mid=k*w+(who.length%2?0:w/2),[x0,y0]=pt(116,mid-w/2),[x1,y1]=pt(448,mid-w/2),low=Math.abs(((mid+180)%360+360)%360-180)>95,[tx,ty]=pt(473,mid);
   if(who.length>1)rim+=`<line class="cut" x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}"/>`;
   rim+=`<text class="who" x="${f(tx)}" y="${f(ty)}" transform="rotate(${f(low?mid+180:mid)} ${f(tx)} ${f(ty)})">${esc(S[id].name)}</text>`;
   q.forEach((p,n)=>{const row=n%3,col2=Math.floor(n/3),cols=Math.ceil(q.length/3);stars.push({p,r:q.length===1?295:[386,288,196][row],a:mid+(cols>1?(col2-(cols-1)/2)*w/(cols+.4):0)+(q.length>1?(row-1)*Math.min(9,w/9):0)})})
  });
  const name=[...t],k=Math.ceil(name.length/2),core=name.length<6?[t]:[name.slice(0,k).join(''),name.slice(k).join('')];
  const D2=disc({name:t,core,sub:ps.length+' 篇对读',lo:0,hi:359.9,rim,stars,rings:[386,288,196].map(r=>({r}))});
  return{entry:[h('header',{class:'ms-top'},h('h1',{},t),h('span',{},ps.length+' 篇')),h('div',{class:'ms-scroll'},list(ps,true))],disc:D2}
 };
 const t=turner(items,build,items[i]?+i:0,i=>at('same',i));return desk('same',t.entry,t.stage,t.bar)}

function slide(rail,on){let bar=rail.querySelector('.ms-hi');if(!bar)rail.prepend(bar=h('i',{class:'ms-hi'}));rail.querySelectorAll('[aria-current]').forEach(x=>x.removeAttribute('aria-current'));on.setAttribute('aria-current','true');
 const set=()=>{bar.style.height=on.offsetHeight+'px';bar.style.transform=`translateY(${on.offsetTop}px)`};if(rail.isConnected)set();else{bar.style.transition='none';requestAnimationFrame(()=>{set();requestAnimationFrame(()=>bar.style.transition='')})}}
const arrows=rail=>rail.addEventListener('keydown',e=>{const d=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;if(!d)return;const b=[...rail.querySelectorAll('button.ms-pickrow')],n=b[b.indexOf(document.activeElement)+d];if(n){e.preventDefault();n.focus();n.click()}});

function notes(){
 const all=notesOf(),panel=h('section',{class:'ms-panel'}),rail=h('div',{class:'ms-rail ms-topics'}),body=h('div',{class:'ms-scroll'}),top=h('h1'),num=h('span');let who='';
 const draw=()=>{const now=all.filter(([p])=>!who||p.who===who);top.textContent=who?S[who].name:'全部批注与笔记';num.textContent=now.length+' 条';let last='';
  body.replaceChildren(...now.flatMap(([p,n],k)=>[p.id!==last?(last=p.id,h('h2',{class:'ms-book'},p.t,h('small',{},S[p.who].name+' · '+src(p)))):null,h('a',{class:'ms-note',href:docUrl(p)+'?v=1&p='+(n.page||1)+(n.created?'&created='+n.created:''),style:`--t:${env.color(n.ink)};--i:${Math.min(k,12)}`},n.quote?h('blockquote',{},n.quote):null,n.body?h('div',{},...[env.rich(n.body)].flat(3)):null,h('small',{},[n.kind||'',n.title||'','第 '+(n.page||1)+' 页'].filter(Boolean).join(' · ')))].filter(Boolean)));body.scrollTop=0};
 const row=(id,t,n)=>h('button',{type:'button',class:'ms-pickrow',onclick:e=>{who=id;slide(rail,e.currentTarget);draw()}},h('b',{},t),h('small',{},n));
 rail.append(row('','全部',all.length),...D.scholars.map(s=>[s,all.filter(([p])=>p.who===s.id).length]).filter(x=>x[1]).map(([s,n])=>row(s.id,s.name,n)));arrows(rail);slide(rail,rail.querySelector('.ms-pickrow'));
 panel.append(h('header',{class:'ms-top'},top,num),body);draw();return desk('notes',panel,rail)}

/* —— 名师论文三栏精排文本重建（去页眉页脚与PUA乱码/精准分栏/脚注统一收至文末/像素级真表格、五线谱与脚注线检测/真透明融纸插图） —— */
const CIRC='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
const stripPua=s=>String(s||'').replace(/[\ue000-\uf8ff\ufffe\uffff\u200b-\u200f]/g,'');
const toHalfDigits=s=>String(s||'').replace(/[０-９]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-0xfee0));
const normLine=s=>stripPua(s).replace(/\s+/g,' ')
 .replace(/([\u4e00-\u9fff，。；：！？、“”‘’（）《》])\s+([\u4e00-\u9fff，。；：！？、“”‘’（）《》])/g,'$1$2')
 .replace(/([\u4e00-\u9fff，。；：！？、“”‘’（）《》])\s+([\u4e00-\u9fff，。；：！？、“”‘’（）《》])/g,'$1$2')
 .replace(/\(\s+/g,'(').replace(/\s+\)/g,')').replace(/（\s+/g,'（').replace(/\s+）/g,'）')
 .replace(/\s+([，。；：！？、》”’])/g,'$1').replace(/([《“‘])\s+/g,'$1').trim();
const compactKey=s=>toHalfDigits(stripPua(s)).replace(/[\s—–\-−·•.,，。：:;；！？!?"'“”‘’()（）\[\]【】《》\u3000/\\|_]+/g,'').toLowerCase();
const joinSegs=segs=>{
 let out='';
 for(const s of segs){
  const t=String(s[4]||'').trim();if(!t)continue;
  if(!out){out=t;continue}
  const a=out.slice(-1),b=t[0];
  const needSp=/[A-Za-z0-9]/.test(a)&&/[A-Za-z0-9]/.test(b);
  out+=(needSp?' ':'')+t
 }
 return normLine(out)
};
const mergeSameY=items=>{
 const sorted=[...items].sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
 const rows=[];
 for(const it of sorted){
  const last=rows.at(-1);
  // 同一水平线内且横向间隔足够近才合并（禁止跨栏误拼）
  const sameLine=last&&Math.abs(it[1]-last.y)<=Math.max(.8,Math.min(it[3],last.h)*.52);
  const gap=last?Math.max(it[0]-last.r,last.x-(it[0]+it[2])):999;
  if(sameLine&&gap<4.0){
   last.segs.push(it);
   last.x=Math.min(last.x,it[0]);
   last.r=Math.max(last.r,it[0]+it[2]);
   last.h=Math.max(last.h,it[3]);
   last.b=Math.max(last.b,it[1]+it[3]);
  }else{
   rows.push({x:it[0],y:it[1],r:it[0]+it[2],b:it[1]+it[3],h:it[3],segs:[it]})
  }
 }
 return rows.map(r=>({x:r.x,y:r.y,r:r.r,b:r.b,w:r.r-r.x,h:r.h,text:joinSegs(r.segs.sort((a,b)=>a[0]-b[0]))})).filter(r=>r.text)
};

const JOURNAL_RE=/(?:第\s*\d+\s*期|总第\s*\d+\s*期|学报|音乐研究|音乐艺术|音乐与表演|黄钟|中国音乐学|中国音乐|人民音乐|星海音乐学院|中央音乐学院|上海音乐学院|南京艺术学院|武汉音乐学院|沈阳音乐学院|西安音乐学院|四川音乐学院|天津音乐学院|交响|音乐探索|音乐创作|乐府新声|当代音乐|歌剧|艺苑|艺术百家|文艺研究|美育|音乐生活|齐鲁艺苑|Journal of|Central Conservatory|Shanghai Conservatory|Musicology in China|MUSIC\s*&\s*PERFORMANCE)/i;
const JOURNAL_STRIP=/哲学社会科学版|社会科学版|艺术版|双月刊|季刊|月刊|音乐研究|音乐艺术|音乐与表演|黄钟|中国音乐学|中国音乐|人民音乐|(?:星海|中央|上海|武汉|沈阳|西安|四川|天津|浙江|哈尔滨)?音乐学院|南京艺术学院|学报|交响|音乐探索|音乐创作|乐府新声|当代音乐|歌剧|齐鲁艺苑|艺苑|艺术百家|文艺研究|美育|音乐生活/g;
const META_LINE_RE=/^(?:\[?\s*(?:DOI|中图分类号|文献标识码|文章编号|收稿日期|修回日期|基金项目|作者单位|通讯作者)\s*\]?\s*[:：]?|[（(]\s*(?:责任编辑|责编|特约编辑|校对|编审)\s*[:：][^）)]{1,24}[）)])/i;
const WATERMARK_RE=/China Academic Journal|All rights reserved|cnki\.net|中国知网|万方数据|维普资讯|超星|龙源期刊|http:\/\/www\.cnki/i;

function makeNoiseCheck(d){
 const jName=String(d.journal||'').trim();
 const titleFull=compactKey(d.title||'');
 const titleMain=compactKey(String(d.title||'').split(/——|—|：|:/)[0]);
 const authorKey=compactKey(d.author||'');
 const normYear=String(d.year||'').trim();
 const jKey=compactKey(jName),names=[titleFull,titleMain,authorKey,jKey].filter(x=>x.length>=2).sort((a,b)=>b.length-a.length);
 // 一行里去掉标题、作者、刊名、年期和页码，看还剩几个字
 const rest=s=>{let k=compactKey(s);for(const x of names)k=k.split(x).join('');return k.replace(JOURNAL_STRIP,'').replace(/[年月期卷号页第总]/g,'').replace(/\d+/g,'')};
 const isHeaderFooter=(t,y,b)=>{
  const s=toHalfDigits(stripPua(t)).trim();
  if(!s)return true;
  if(WATERMARK_RE.test(s)||META_LINE_RE.test(s))return true;
  const inTop=y<15.5,inBot=y>88.5||b>94;
  if(inTop||inBot){
   // 纯页码/装饰点线页码：·145· / - 145 - / －１４９－ / 145 / 第 2 页
   if(/^[·•\-—–−·\[\]()（）\s第页之/\\\d]{1,22}$/.test(s)&&/\d/.test(s))return true;
   if(/^[·•\-—–−_\s]+$/.test(s))return true;
   // 刊名 / 期号 / 英文刊名
   // 正文里提到“歌剧”“交响”“1999年3月”不算页眉：句子有标点收尾，或去掉刊名年期后还剩下话，就留着
   const said=/[。！？；，、]$/.test(s),left=rest(s);
   if(!said&&s.length<=76&&left.length<=3&&(JOURNAL_RE.test(s)||(jKey.length>=2&&compactKey(s).includes(jKey))||normYear&&s.includes(normYear))&&(/\d/.test(s)||y<9||b>92))return true;
   if(!/[\u3400-\u9fff]/.test(s)&&s.length<=76&&/Journal of|Central Conservatory|Shanghai Conservatory|Musicology in China|MUSIC\s*&\s*PERFORMANCE/i.test(s)&&(y<12||b>94))return true;
   // 页眉：作者：标题·页码· / 标题·页码 / 作者·标题 等
   const k=compactKey(s);
   if(k.length>=3&&s.length<=84&&!said){
    const hasTitle=(titleMain.length>=4&&k.includes(titleMain.slice(0,Math.min(titleMain.length,10))))||(titleFull.length>=6&&k.includes(titleFull.slice(0,Math.min(titleFull.length,10))))||(titleFull.length>=6&&titleFull.includes(k));
    const hasAuthor=authorKey.length>=2&&k.includes(authorKey);
    const hasPageTail=/[·•\-—–−]\s*\d{1,4}\s*[·•\-—–−]?\s*$/.test(s)||/^\s*[·•\-—–−]?\s*\d{1,4}\s*[·•\-—–−]/.test(s)||/\s+\d{1,4}\s*$/.test(s);
    if(hasTitle&&(hasAuthor||hasPageTail||(inTop&&y<12.5||inBot)&&k.length<=titleFull.length+8&&(left.length<=3||titleFull.includes(left)&&left.length>=4)))return true;
    if(hasAuthor&&hasPageTail)return true;
   }
  }
  // 极贴边缘的短乱码或单字页码
  if((y<6.5||b>95.5)&&s.length<=38)return true;
  if(y<20){
   const k=compactKey(s);
   if(authorKey.length>=2&&titleMain.length>=4&&k.startsWith(authorKey)&&k.includes(titleMain.slice(0,Math.min(titleMain.length,8)))&&/[·•\-—–−]\s*\d{1,4}\s*[·•\-—–−]?\s*$/.test(s))return true;
  }
  return false;
 };
 return isHeaderFooter;
}

const CAPTION_RE=/^(?:谱\s*例|例\s*谱|谱\s*例\s*\d|图\s*版|图\s*表|插\s*图|图|表|例|Ex\.?|Example|Fig\.?|Figure|Table)\s*(?:[一二三四五六七八九十\d]+(?:[.\-—–]\d+)?|[A-Z]\b)/i;
const CAPTION_VERB_RE=/^(?:[①②③④⑤⑥⑦⑧⑨⑩]|\s)*(?:是|为|中|里|内|的|所|显示|表明|说明|反映|列出|列举|给出|展示|证明|证实|汇总了|统计了|概括了|归纳了|可知|可见|呈现|体现|囊括|涵盖|分别|主要|系|即|由|从|在|对|将|把|以|按|据|据于|通过|可以|能够)/;
const isCaptionLine=t=>{
 const s=String(t||'').trim();
 if(!s||s.length>72||/[。！？，；]$/.test(s))return false;
 const m=s.match(/^((?:谱\s*例|例\s*谱|图\s*版|图\s*表|插\s*图|谱|图|表|例|Ex\.?|Example|Fig\.?|Figure|Table)\s*[一二三四五六七八九十\d]+(?:[.\-—–]\d+)?)\s*([:：]?)\s*(.*)$/i);
 if(!m)return false;
 const sep=m[2],rest=m[3].trim();
 // 若无冒号，且紧跟“是/为/中/显示/列出/可知”等正文谓语，绝不是题注！
 if(!sep&&CAPTION_VERB_RE.test(rest))return false;
 // 避免把“表1 是20世纪……”这类被 OCR 拆掉后半句的普通段落行误判为题注
 if(!sep&&rest.length>=2&&/^(?:是|为|中|显示|列出|可见|可知|反映|说明|证明|分别|汇总了)/.test(rest))return false;
 if(rest.length>56)return false;
 return true;
};
const formatCaption=t=>{
 const s=String(t||'').trim();
 // 严禁把“表1 20世纪”误拼成“表1.20”！只有数字紧贴点号才算二级编号
 const m=s.match(/^((?:谱例|例谱|图版|图表|插图|谱|图|表|例|Example|Ex\.?|Figure|Fig\.?|Table)\s*[一二三四五六七八九十\d]+(?:\.\d+(?=\s|$|[:：]))?)\s*[:：]?\s*(.*)$/i);
 if(m){
  // 若匹配成 表1.20 且后接“世纪/年/个/位/种/项/首/部/章”，拆回 表1 + 20世纪
  if(/\.\d+$/.test(m[1])&&/^(?:世纪|年|个|位|种|项|首|部|章|小节|页|拍|人|国)/.test(m[2])){
   const parts=m[1].split('.');
   return{label:parts[0].replace(/\s+/g,''),rest:parts[1]+m[2]};
  }
  return{label:m[1].replace(/\s+/g,''),rest:m[2].trim()};
 }
 return{label:'',rest:s};
};
const headingLevel=t=>{
 const s=String(t||'').replace(/\s+/g,'');
 if(s.length<2||s.length>46||/[。！？；，]$/.test(s))return 0;
 if(/^(?:[一二三四五六七八九十]+、|引\s*言|绪\s*论|结\s*语|结\s*论|余\s*论|小\s*结|前\s*言|附\s*记|参考文献|注\s*释|主要参考文献|尾\s*声)$/.test(s))return 2;
 if(/^[一二三四五六七八九十]+、[^\n]{1,38}$/.test(s)&&!/^\d/.test(s))return 2;
 if(/^(?:（[一二三四五六七八九十]+）|\([一二三四五六七八九十]+\))[^\n]{1,34}$/.test(s)&&!/[。；]$/.test(s))return 3;
 if(/^[1-9]\d?(?:\.\d+)*[、.．\s][^\d\s]/.test(s)&&s.length<=36&&!/[。；]$/.test(s)&&!isCaptionLine(s))return 3;
 return 0;
};
const isRefHead=t=>/^(?:\[|【)?(?:参考文献|主要参考文献|References)(?:\]|】)?[:：]?$/i.test(String(t||'').replace(/\s+/g,''));
// 一段是否写完：句末标点，后面可以跟引号、括号和注号
const isEnd=t=>/[。！？；：…!?][”’"》）)\]]*[①-⑳]*$|[.][”’")\]]*[①-⑳]*$/.test(String(t||'').trim());
// 紧接上一行、上一行又没写完：这一行是同一段的后半截
const isTail=(prev,row,medH)=>!!prev&&prev.col===row.col&&!isEnd(prev.text)&&prev.text.length>=12&&row.y>prev.y&&row.y-prev.b<medH*1.1&&Math.abs(row.x-prev.x)<6;
const isFnHead=t=>/^(?:注\s*释|脚\s*注|Notes?)$/i.test(String(t||'').replace(/\s+/g,''));
const isOcrNoiseFrag=t=>{
 const s=String(t||'').trim();
 if(!s)return true;
 // 段末最后一行常常只有两三个字（“音乐。”“1924。”），这是正文，不能当碎片丢掉
 if(/[\u3400-\u9fff]{2}|[\u3400-\u9fff\w）)》”’][。！？；：，、”’》）]/.test(s))return false;
 // 乐谱里被 OCR 误识出来的单字母/符号碎片（不含连续两个以上汉字，且非数字页码或带括号注号）
 if(/^[\s\W_a-zA-Z0-9]{1,5}$/.test(s)&&!/[①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳]/.test(s)&&!/^[（(\[]\d{1,2}[）)\]]$/.test(s))return true;
 return false;
};

/* 先按原始框分栏再各自 mergeSameY，彻底杜绝左右栏被拼成同一行！ */
// 同一行里隔得远的两截按左右排，不按高低差一点点排
const byLine=rows=>{const out=[];let g=[];for(const r of [...rows].sort((a,b)=>a.y-b.y)){if(g.length&&r.y-g[0].y>Math.max(.7,Math.min(r.h,g[0].h)*.5)){out.push(...g.sort((a,b)=>a.x-b.x));g=[]}g.push(r)}return out.concat(g.sort((a,b)=>a.x-b.x))};
function orderPageRows(bodyRaw){
 if(!bodyRaw.length)return{rows:[],twoCol:false,leftBounds:null,rightBounds:null};
 const isRawSpan=it=>it[2]>46||(it[0]<40&&it[0]+it[2]>60);
 const spanRaw=bodyRaw.filter(isRawSpan);
 const colRaw=bodyRaw.filter(it=>!isRawSpan(it));
 const leftRaw=colRaw.filter(it=>it[0]+it[2]/2<50&&it[0]+it[2]<54.5);
 const rightRaw=colRaw.filter(it=>it[0]+it[2]/2>=50&&it[0]>45.5);
 // 兜底未归类窄块（中心判定）
 const placed=new Set([...spanRaw,...leftRaw,...rightRaw]);
 for(const it of colRaw){if(!placed.has(it)){(it[0]+it[2]/2<50?leftRaw:rightRaw).push(it)}}
 const twoCol=leftRaw.length>=2&&rightRaw.length>=2&&spanRaw.length<Math.max(6,bodyRaw.length*.62);
 if(!twoCol){
  return{rows:byLine(mergeSameY(bodyRaw)).map(r=>({...r,col:0})),twoCol:false,leftBounds:null,rightBounds:null};
 }
 const spans=byLine(mergeSameY(spanRaw));
 let leftMerged=byLine(mergeSameY(leftRaw));
 const rightMerged=byLine(mergeSameY(rightRaw));
 // 通栏段落的最后一行往往很短，会被当成左栏：紧跟在通栏行下面、右边又没有字的，还归通栏
 for(let i=0;i<spans.length;i++){const sp=spans[i],r=leftMerged.find(r=>r.y>sp.y+.5&&r.y-sp.b<Math.max(1.6,sp.h*1.15)&&Math.abs(r.x-sp.x)<5);
  if(r&&!rightMerged.some(q=>Math.abs(q.y-r.y)<.9)&&!spans.some(q=>q!==sp&&Math.abs(q.y-r.y)<.9)){leftMerged=leftMerged.filter(q=>q!==r);spans.splice(i+1,0,r)}}
 if(!leftMerged.length)return{rows:byLine([...spans,...rightMerged]).map(r=>({...r,col:0})),twoCol:false,leftBounds:null,rightBounds:null};
 const lx0=Math.min(...leftMerged.map(r=>r.x)),lx1=Math.max(...leftMerged.map(r=>r.r));
 const rx0=Math.min(...rightMerged.map(r=>r.x)),rx1=Math.max(...rightMerged.map(r=>r.r));
 const out=[];
 let cursorY=-1;
 const emitBand=(yMin,yMax,bandIdx)=>{
  const L=leftMerged.filter(r=>r.y>=yMin&&r.y<yMax);
  const R=rightMerged.filter(r=>r.y>=yMin&&r.y<yMax);
  for(const r of L)out.push({...r,col:bandIdx*10+1});
  for(const r of R)out.push({...r,col:bandIdx*10+2});
 };
 let bandIdx=1;
 for(let i=0;i<spans.length;i++){
  const sp=spans[i],yEnd=sp.y-.3;
  if(leftMerged.concat(rightMerged).some(r=>r.y>=cursorY&&r.y<yEnd))emitBand(cursorY,yEnd,bandIdx++);
  out.push({...sp,col:0,isSpan:true});
  cursorY=Math.max(cursorY,yEnd); // 高度跟通栏行交叠的左右栏行，排到下一段里，不丢
 }
 emitBand(cursorY,105,bandIdx);
 return{rows:out,twoCol:true,leftBounds:[Math.max(4,lx0-1),Math.min(49.5,lx1+1)],rightBounds:[Math.max(50.5,rx0-1),Math.min(96,rx1+1)]};
}

function buildPaper(d,v,pages){
 const m=v.master,rawTitle=String(d.title||'').trim();
 const tParts=rawTitle.split(/——/);
 const mainTitle=tParts[0].trim(),subTitle=tParts.slice(1).join('——').trim();
 const normTitle=compactKey(rawTitle);
 const authorNorm=compactKey(d.author||'');
 const isNoise=makeNoiseCheck(d);
 let absText='',kwText='',authorBio='';
 const footnotes=[];
 const fnIndex=new Map();
 const refsList=[];
 const blocks=[]; // {type:'page'|'h2'|'h3'|'p'|'cap'|'figSlot', page, text, y, figKind}
 const pageLayouts=[]; // 供异步原页插图提取使用

 for(const pgObj of pages){
  const pg=pgObj.page;
  // 先剔除知网 PUA 乱码框与纯空白框
  const allRaw=(pgObj.ocr53||[]).map(x=>x?[x[0],x[1],x[2],x[3],stripPua(x[4])]:null).filter(x=>x&&String(x[4]||'').trim());
  const bodyRaw=allRaw.filter(it=>!isNoise(String(it[4]||'').trim(),it[1],it[1]+it[3]));
  const layout=orderPageRows(bodyRaw);
  const ordered=layout.rows;

  // 计算页内有效正文字数（排查像 m-p225 第 2 页那种空/纯图/OCR 缺失页）
  const meaningfulChars=ordered
   .filter(r=>!isOcrNoiseFrag(r.text))
   .reduce((n,r)=>n+r.text.replace(/\s+/g,'').length,0);
  // 最后一页只剩一两行也是正文，照常排；图在下面另外检测
  const sparsePage=meaningfulChars<45&&!(pg>1&&pg===pages.length&&meaningfulChars>=2);

  // 正文中位行高（排除极端短符号行）
  const hs=ordered.filter(r=>r.text.length>=6).map(r=>r.h).sort((a,b)=>a-b);
  const fallbackHs=ordered.map(r=>r.h).sort((a,b)=>a-b);
  const medH=(hs.length?hs[Math.floor(hs.length*.5)]:fallbackHs[Math.floor(fallbackHs.length*.5)])||1.45;

  // 分离页眉残留、作者简介、摘要、关键词、脚注、参考文献、题注与正文
  const colRows=[];
  let curFn=null;
  let inAbs=false;
  let inRefs=false;
  let prevFnY=-1;
  let prevFnCol=null;
  let seenBodyOnPage=false;
  let prevRawRow=null;
  const fnRowsThisPage=[];
  const bodyTextRows=[]; // 用于插图检测时的精准正文文字覆盖掩码

  for(const row of ordered){
   const t=row.text;
   if(isNoise(t,row.y,row.b))continue;
   // 过滤第 1 页重复的论文主标题 / 副标题 / 作者（含单位）
   if(pg===1&&row.y<40&&!seenBodyOnPage){
    const nt=compactKey(t);
    if(nt&&(nt===authorNorm||(authorNorm&&nt.startsWith(authorNorm)&&(t.length<=36||/[（(]/.test(t)))||(nt.length>=4&&(normTitle.includes(nt)||nt.includes(normTitle))))){
     continue;
    }
   }
   // 过滤纯乐谱识别碎片（避免把高音谱号/拍号/升降号当文字塞进正文！）
   if(isOcrNoiseFrag(t)&&!CAPTION_RE.test(t)&&!headingLevel(t)&&!isTail(prevRawRow,row,medH))continue;

   // 作者简介（通常在首页底部或文末）
   if(/^(?:作者简介|基金项目|收稿日期)\s*[:：]/.test(t)){
    if(/^作者简介/.test(t))authorBio=(authorBio?authorBio+' ':'')+t;
    curFn=null;prevFnY=-1;continue;
   }
   // 脚注行识别：支持 ①-⑳、[1]、⑴ 等，以及紧跟脚注开启后的续行（允许英文书名行高略大与跨栏通栏续行！）
   const circM=t.match(/^([①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳])\s*(.+)$/);
   const brkFnM=!inRefs&&row.y>65&&row.h<medH*.96?t.match(/^([\[［（(]\d{1,2}[\]］）)])\s*(.+)$/):null;
   const inBodyRun=!curFn&&prevRawRow&&prevRawRow.col===row.col&&row.h>=medH*.95&&row.y-prevRawRow.b<medH*.8;
   if(circM&&!inBodyRun&&(row.y>54||row.h<medH*.94||inFnZone(row,prevRawRow))){
    const num=CIRC.indexOf(circM[1])+1;
    curFn={page:pg,sym:circM[1],num,key:`${pg}:${num}`,text:circM[2].trim(),y:row.y};
    footnotes.push(curFn);fnIndex.set(curFn.key,footnotes.length);
    prevFnY=row.y;prevFnCol=row.col;fnRowsThisPage.push(row);prevRawRow=row;continue;
   }
   if(brkFnM){
    const num=parseInt(brkFnM[1].replace(/\D/g,''),10);
    if(num>0&&num<=20){
     const sym=CIRC[num-1]||brkFnM[1];
     curFn={page:pg,sym,num,key:`${pg}:${num}`,text:brkFnM[2].trim(),y:row.y};
     footnotes.push(curFn);fnIndex.set(curFn.key,footnotes.length);
     prevFnY=row.y;prevFnCol=row.col;fnRowsThisPage.push(row);prevRawRow=row;continue;
    }
   }
   // 脚注续行：一旦进入页底脚注区，允许英文文献行略高（<= medH*1.12），允许左栏转通栏续行，直至遇到新标题/参考文献/栏顶回跳
   const sameOrContCol=row.col===prevFnCol||(prevFnCol!==0&&row.col===0&&row.y>prevFnY);
   const fnGapOk=row.y>=prevFnY-.8&&(row.y-prevFnY)<=Math.max(4.8,medH*3.2);
   if(curFn&&sameOrContCol&&fnGapOk&&row.y>56&&row.h<=medH*1.12&&!headingLevel(t)&&!isCaptionLine(t)&&!/^(?:摘\s*要|关键词|中图分类号|参考文献)/.test(t)){
    const a=curFn.text.slice(-1),b=t[0];
    curFn.text+=(/[A-Za-z0-9]/.test(a)&&/[A-Za-z0-9]/.test(b)?' ':'')+t;
    prevFnY=row.y;if(row.col===0)prevFnCol=0;fnRowsThisPage.push(row);prevRawRow=row;continue;
   }
   // 额外兜底：位于页底 y>72 且带明显文献著录特征（[M]/[J]/[D]/[C]、Publisher/Press/pp./vol. 等）且紧邻结尾括号的行，直接视作脚注！
   const looksLikeFnCite=row.y>68&&!inRefs&&(/\[(?:M|J|D|C|R|N|EB\/OL)\]/i.test(t)||/(?:University\s+Press|Press,\s*\d{4}|第\s*\d+\s*页|转引自|参见|载《|见《|同上)/.test(t));
   // 正文里也会写“可见《……》”“第 3 页”：字号明显小，或紧跟在同一栏的脚注下面，才归脚注
   if(looksLikeFnCite&&(row.h<medH*.93||fnRowsThisPage.some(r=>r.col===row.col&&r.y<row.y&&row.y-r.b<medH*1.4))){
    if(curFn){
     const a=curFn.text.slice(-1),b=t[0];
     curFn.text+=(/[A-Za-z0-9]/.test(a)&&/[A-Za-z0-9]/.test(b)?' ':'')+t;
    }else if(footnotes.length&&footnotes[footnotes.length-1].page===pg){
     const lf=footnotes[footnotes.length-1];
     const a=lf.text.slice(-1),b=t[0];
     lf.text+=(/[A-Za-z0-9]/.test(a)&&/[A-Za-z0-9]/.test(b)?' ':'')+t;
     curFn=lf;
    }else{
     curFn={page:pg,sym:'※',num:0,key:`${pg}:extra`,text:t,y:row.y};
     footnotes.push(curFn);
    }
    prevFnY=row.y;prevFnCol=row.col;fnRowsThisPage.push(row);prevRawRow=row;continue;
   }
   curFn=null;prevFnY=-1;prevFnCol=null;

   // 第 1 页摘要 / 关键词（支持 摘要： / [摘要] / 【摘要】 / 内容提要）
   if(pg===1&&!seenBodyOnPage&&/^(?:\[|【)?\s*(?:摘\s*要|内容提要|提\s*要)\s*(?:\]|】)?\s*[:：]?/.test(t)){
    inAbs=true;absText=t.replace(/^(?:\[|【)?\s*(?:摘\s*要|内容提要|提\s*要)\s*(?:\]|】)?\s*[:：]?\s*/,'');prevRawRow=row;continue;
   }
   if(pg===1&&/^(?:\[|【)?\s*关\s*键\s*词\s*(?:\]|】)?\s*[:：]?/.test(t)){
    inAbs=false;kwText=t.replace(/^(?:\[|【)?\s*关\s*键\s*词\s*(?:\]|】)?\s*[:：]?\s*/,'');prevRawRow=row;continue;
   }
   if(inAbs){
    const stopAbs=row.y>68||headingLevel(t)||/^(?:\[|【)?(?:中图分类号|文献标识码|文章编号|DOI|Abstract|Key\s*words|一、|引\s*言)/i.test(t)||(prevRawRow&&(row.y-prevRawRow.y)>Math.max(3.8,medH*2.6));
    if(stopAbs){inAbs=false;}
    else if(row.h<=medH*1.08){absText+=t;prevRawRow=row;continue;}
    else inAbs=false;
   }

   // 进入参考文献或注释标题（含无标题直接从 [1] 开头的参考文献区！）
   const implicitRefStart=!inRefs&&pg>=Math.max(1,pages.length-2)&&/^\[1\]\s*\S/.test(t)&&(/\[(?:M|J|D|C|N|R|G|S|P|EB\/OL)\]/i.test(t)||/(?:出版社|Press|Journal|University|\d{4}\s*[.:,，])/.test(t));
   if(isRefHead(t)){inRefs=true;seenBodyOnPage=true;colRows.push({...row,isRefHead:true});bodyTextRows.push(row);prevRawRow=row;continue}
   if(implicitRefStart){inRefs=true;seenBodyOnPage=true}
   if(isFnHead(t)&&pg===pages.length){inRefs=false;prevRawRow=row;continue}

   if(inRefs){
    // 一行里可能黏着多条 [1]...[2]...，按 [n] 逐条拆开！
    const parts=t.split(/(?=\[\d{1,3}\]\s*)/).map(x=>x.trim()).filter(Boolean);
    for(const part of parts){
     const refStart=/^(?:\[\d{1,3}\]|\d{1,3}[.、．]\s*\S)/.test(part);
     if(refStart||!refsList.length)refsList.push({page:pg,text:part});
     else refsList[refsList.length-1].text+=((/[A-Za-z0-9]/.test(refsList[refsList.length-1].text.slice(-1))&&/[A-Za-z0-9]/.test(part[0]))?' ':'')+part;
    }
    bodyTextRows.push(row);prevRawRow=row;continue;
   }

   seenBodyOnPage=true;
   colRows.push(row);
   bodyTextRows.push(row);
   prevRawRow=row;
  }

  // 把该页保存供插图检测（即使 sparsePage=true，也记下来以便整页补图）
  pageLayouts.push({
   page:pg,
   hash:m.pg[pg-1]?.[0]||'',
   twoCol:layout.twoCol,
   leftBounds:layout.leftBounds,
   rightBounds:layout.rightBounds,
   bodyRows:bodyTextRows,
   fnRows:fnRowsThisPage,
   allRows:ordered,
   sparsePage,
   medH
  });

  // 不再插入破坏连续阅读的分页横条！跨页断句下面会自动无缝拼回同一自然段

  if(sparsePage){
   // OCR 严重缺失或纯谱例/图表页：留出整页插图槽位，异步直接嵌入主题色融合原页图！
   blocks.push({type:'figSlot',page:pg,fullPage:true,col:0,y0:7,y1:93,x0:2,x1:98,cap:''});
   continue;
  }

  // 按阅读顺位分组拼接段落，同时保持通栏/左栏/右栏的精准插图锚点
  const byBandCol=[];
  for(const r of colRows){
   const last=byBandCol.at(-1);
   if(last&&last.col===r.col)last.rows.push(r);
   else byBandCol.push({col:r.col,rows:[r]});
  }
  for(let si=0;si<byBandCol.length;si++){
   const seg=byBandCol[si];
   const rows=seg.rows;
   const xs=rows.map(r=>r.x).sort((a,b)=>a-b);
   const rs=rows.map(r=>r.r).sort((a,b)=>a-b);
   const baseX=xs[Math.floor(xs.length*.2)]??10;
   const colR=rs[Math.floor(rs.length*.85)]??90;
   // 同一 band 的左栏 -> 右栏：若左栏末段未以句末标点收尾且右栏首行非标题/非缩进，无缝接成同一自然段
   const prevSeg=byBandCol[si-1];
   const isSameBandRight=prevSeg&&seg.col%10===2&&prevSeg.col%10===1&&Math.floor(seg.col/10)===Math.floor(prevSeg.col/10);
   let curP=null,prev=null;
   const glue=(p,r)=>{const a=p.text.slice(-1),b=r.text[0];if(/[A-Za-z0-9]/.test(a)&&/[A-Za-z0-9]/.test(b))p.text+=' ';
    if((p.joins?.at(-1)?.page||p.page)!==pg)(p.joins||=[]).push({at:p.text.length,page:pg}); // 从这个字起属于第 pg 页
    p.text+=r.text;p.hs?.push(r.h)};
   for(let ri=0;ri<rows.length;ri++){
    const r=rows[ri];
    if(r.isRefHead)continue;
    // 一段还没写完、上一行又写到了行尾：这一行开头的“一、二幕”“谱例3”只是换行换到这里，不是标题或题注
    const midPara=prev&&curP&&!isEnd(prev.text)&&prev.r>colR-3.2&&r.y-prev.b<medH*1.1;
    const hl=midPara?0:headingLevel(r.text);
    if(hl){
     if(curP){blocks.push(curP);curP=null}
     blocks.push({type:hl===2?'h2':'h3',page:pg,text:r.text,y:r.y,b:r.b,col:seg.col});
     prev=null;continue;
    }
    if(!midPara&&isCaptionLine(r.text)){
     if(curP){blocks.push(curP);curP=null}
     blocks.push({type:'cap',page:pg,text:r.text,y:r.y,b:r.b,x:r.x,r:r.r,col:seg.col});
     prev=null;continue;
    }
    const indented=r.x>baseX+2.3;
    const sameLine=prev&&r.x>=prev.r-.5&&Math.abs(r.y-prev.y)<=Math.max(.7,medH*.5); // 同一行里隔开的后半截
    const prevHardEnd=!prev||/[。！？：；”’》）\]\.!?][①-⑳]*$/.test(prev.text)||prev.r<colR-5.5;
    const startsWithCont=/^[a-z,;:\)）\]》”’]/.test(r.text);
    // 同页跨栏续接 + 跨页无痕续接：若上一块是未收尾正文段且本段首行非缩进（或续接标点/小写开头），无缝拼回同一段！
    const isPageFirstRow=si===0&&ri===0;
    if(((ri===0&&isSameBandRight)||isPageFirstRow)&&(!indented||startsWithCont)){
     const tail=blocks.at(-1);
     if(tail&&tail.type==='p'&&!/[。！？…!?][”’"》）)\]]*[①-⑳]*$/.test(tail.text)){
      curP=tail;blocks.pop();
      glue(curP,r);
      if(tail.page===pg){curP.b=Math.max(curP.b,r.b);if(!isPageFirstRow)curP.cross=true}
      else curP.cross=true;
      prev=r;continue;
     }
    }
    const prevEnded=prev&&/[。！？：:”’》）][①-⑳]*$/.test(prev.text)&&prev.r<colR-9.5;
    const bigGap=prev&&(r.y-prev.b)>Math.max(3.2,medH*2.45);
    // 只有上一行已收尾或明显留白/空距，缩进才算新段（杜绝英文书名换行误缩进！）
    const startNewPara=!curP||!sameLine&&(bigGap||prevEnded||(indented&&prevHardEnd&&!startsWithCont));
    if(startNewPara){
     if(curP)blocks.push(curP);
     curP={type:'p',page:pg,text:r.text,y:r.y,b:r.b,col:seg.col,ind:indented,hs:[r.h],medH};
    }else{
     glue(curP,r);
     if((curP.joins?.at(-1)?.page||curP.page)===curP.page)curP.b=Math.max(curP.b,r.b);
    }
    prev=r;
   }
   if(curP)blocks.push(curP);
  }
 }

 function inFnZone(row,prev){
  if(!prev)return false;
  return row.y>60&&(row.y-prev.b)>1.6;
 }

 // 构造 1:1 对齐「我的论文」的 DOM 结构
 const article=h('article',{class:'pp-paper mp-paper'});
 const head=h('header',{class:'pp-head'},
  m?.dir?h('p',{class:'pp-kicker'},m.dir):null,
  h('h1',{},mainTitle),
  subTitle?h('p',{class:'pp-sub'},subTitle):null,
  h('p',{class:'pp-meta-line'},[d.author,src(m||{j:d.journal,y:d.year,iss:d.issue})].filter(Boolean).join('　·　'))
 );
 article.append(head);
 if(absText||kwText){
  article.append(h('div',{class:'pp-abs'},
   absText?h('p',{},h('span',{class:'pp-lab'},'摘要'),absText):null,
   kwText?h('p',{class:'pp-kw'},h('span',{class:'pp-lab'},'关键词'),kwText):null
  ));
 }

 const renderInline=(txt,pg)=>{
  const frag=document.createDocumentFragment();
  const re=/([①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳])/g;
  let last=0,match;
  while((match=re.exec(txt))){
   if(match.index>last)frag.append(txt.slice(last,match.index));
   const sym=match[1],num=CIRC.indexOf(sym)+1;
   const gid=fnIndex.get(`${pg}:${num}`)||fnIndex.get(`${pg-1}:${num}`)||fnIndex.get(`${pg+1}:${num}`);
   if(gid){
    frag.append(h('a',{class:'pp-fn',href:'#pp-fn-'+gid,'data-fn':String(gid)},sym));
   }else{
    frag.append(sym);
   }
   last=re.lastIndex;
  }
  if(last<txt.length)frag.append(txt.slice(last));
  return frag;
 };

 let bi=0;
 const pageBreakEls=new Map();
 for(const blk of blocks){
  if(blk.type==='page'){
   const pb=h('div',{class:'mp-page-break','data-page':String(blk.page)},
    h('span',{},'第 '+blk.page+' 页'),
    h('button',{type:'button','data-scan-page':String(blk.page)},'查看原页 ↗')
   );
   pageBreakEls.set(blk.page,pb);
   article.append(pb);
  }else if(blk.type==='figSlot'){
   const ph=h('figure',{class:'pp-fig mp-fig mp-fig-pending','data-page':String(blk.page),'data-full':'1','data-y':'7'},
    h('div',{class:'mp-fig-loading'},'正在载入第 '+blk.page+' 页原图…')
   );
   article.append(ph);
  }else if(blk.type==='cap'){
   const fc=formatCaption(blk.text);
   const el=h('p',{class:'pp-cap','data-page':String(blk.page),'data-y':String(blk.y||0),'data-b':String(blk.b||0),'data-col':String(blk.col||0)});
   if(fc.label)el.append(h('b',{},fc.label),'　',fc.rest);
   else el.append(blk.text);
   article.append(el);
  }else{
   bi++;
   const el=h(blk.type,{'data-i':String(bi),'data-page':String(blk.page),'data-y':String(blk.y||0),'data-b':String(blk.b||0),'data-col':String(blk.col||0)});
   // 一段跨了页：在接缝处放一个看不见的页码记号，翻页、续读、批注页码和注号都认它
   let from=0,pgAt=blk.page;
   for(const j of blk.joins||[]){el.append(renderInline(blk.text.slice(from,j.at),pgAt),h('span',{class:'mp-pg','data-page':String(j.page)}));from=j.at;pgAt=j.page}
   el.append(renderInline(blk.text.slice(from),pgAt));
   if(blk.type==='p'){if(blk.ind)el.dataset.ind='1';if(blk.cross)el.dataset.cross='1';const n=blk.hs?.length;if(n)el.dataset.s=(blk.hs.reduce((a,b)=>a+b,0)/n/blk.medH).toFixed(2)}
   article.append(el);
  }
 }

 if(authorBio)article.append(h('p',{class:'pp-author-bio'},authorBio));

 // 文末注释与参考文献：100% 复用「我的论文」.pp-back / .pp-notes / .pp-refs
 if(footnotes.length||refsList.length){
  const back=h('section',{class:'pp-back'});
  if(footnotes.length){
   back.append(
    h('h2',{},'注释'),
    h('ol',{class:'pp-notes mp-notes'},footnotes.map((fn,idx)=>h('li',{id:'pp-fn-'+(idx+1),'data-page':String(fn.page),'data-y':String(fn.y??99),'data-sym':fn.sym},
     h('p',{},fn.text,h('span',{class:'mp-fn-pg'},`　（第 ${fn.page} 页）`))
    )))
   );
  }
  if(refsList.length){
   back.append(
    h('h2',{},'参考文献'),
    h('ol',{class:'pp-refs'},refsList.map(rf=>h('li',{},h('p',{},rf.text.replace(/^\[\d{1,3}\]\s*/,'')))))
   );
  }
  article.append(back);
 }

 return {article,footnotes,pageLayouts};
}

/* —— 从原页 WebP 自动检测并裁剪谱例 / 图表 / 插图 / 缺字区，像素级归一化背景融进主题色 —— */
function loadImgFromBuf(buf){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(new Blob([buf],{type:'image/webp'}));
  const img=new Image();
  img.onload=()=>resolve({img,url});
  img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('img'))};
  img.src=url;
 });
}

/* 计算一块像素区域的纸底亮度并把白/泛黄/浅灰纸底转为完全透明 Alpha，无论浅色还是深色主题都 100% 无缝融入纸面色！ */
function normalizePaperToWhite(ctx,w,h){
 const id=ctx.getImageData(0,0,w,h),data=id.data;
 const hist=new Uint32Array(256);
 let total=0;
 const step=Math.max(1,Math.floor((w*h)/18000));
 for(let i=0;i<w*h;i+=step){
  const p=i*4;
  const lum=Math.round(data[p]*.299+data[p+1]*.587+data[p+2]*.114);
  hist[lum]++;total++;
 }
 let acc=0,paperLum=248;
 for(let l=255;l>=120;l--){acc+=hist[l];if(acc>=total*.12){paperLum=l;break}}
 const whiteFloor=Math.max(175,paperLum-14);
 const blackCeil=Math.max(35,Math.min(110,paperLum-118));
 const span=Math.max(30,whiteFloor-blackCeil);
 let hasColor=false,inkCount=0;
 for(let i=0;i<w*h;i+=step){
  const p=i*4;
  const mx=Math.max(data[p],data[p+1],data[p+2]),mn=Math.min(data[p],data[p+1],data[p+2]);
  if(mx-mn>42){hasColor=true;break}
 }
 for(let p=0;p<data.length;p+=4){
  const r=data[p],g=data[p+1],b=data[p+2];
  const lum=r*.299+g*.587+b*.114;
  if(hasColor){
   const mx=Math.max(r,g,b),mn=Math.min(r,g,b);
   if(lum>=whiteFloor&&mx-mn<26){
    data[p+3]=0; // 纸底直接完全透明，100% 显示底下主题色
   }else{
    inkCount++;
   }
  }else{
   // 灰度谱例/线图/表格/原页扫描：纸底完全透明，灰底表头保持柔和半透明，深黑文字锋利清晰！
   if(lum>=whiteFloor){
    data[p+3]=0;
   }else{
    const darkness=Math.max(0,Math.min(1,(whiteFloor-lum)/span));
    // 柔和压缩中间灰阶（避免表格深灰表头变死黑挡住黑字），保留文字与黑线锐利！
    const alpha=darkness<0.68?Math.round(Math.pow(darkness,1.45)*165):Math.round((0.55+(darkness-0.68)/0.32*0.45)*255);
    data[p]=22;data[p+1]=18;data[p+2]=14;data[p+3]=Math.min(255,alpha);
    if(alpha>30)inkCount++;
   }
  }
 }
 ctx.putImageData(id,0,0);
 return{hasColor,inkRatio:inkCount/(w*h)};
}

/* 像素级检测水平实线：提高采样分辨率与浅灰网格线敏感度，完整抓住带灰底/细网格线的表格！ */
function findHorizontalLines(px,sampleW,sampleH,inkThr){
 const lines=[];
 for(let y=Math.floor(sampleH*0.06);y<Math.floor(sampleH*0.94);y++){
  let runStart=-1,bestLen=0,bestX0=0,bestX1=0;
  let gapTol=0;
  for(let x=0;x<sampleW;x++){
   const p=(y*sampleW+x)*4;
   const lum=px[p]*.299+px[p+1]*.587+px[p+2]*.114;
   if(lum<inkThr){
    if(runStart<0)runStart=x;
    gapTol=0;
   }else{
    if(runStart>=0){
     gapTol++;
     if(gapTol>3){
      const len=x-gapTol-runStart;
      if(len>bestLen){bestLen=len;bestX0=runStart;bestX1=x-gapTol}
      runStart=-1;gapTol=0;
     }
    }
   }
  }
  if(runStart>=0){
   const len=sampleW-runStart;
   if(len>bestLen){bestLen=len;bestX0=runStart;bestX1=sampleW-1}
  }
  if(bestLen>=sampleW*0.14){
   const last=lines.at(-1);
   if(last&&y-last.y1<=1&&Math.abs(bestX0-last.x0)<sampleW*0.06){
    last.y1=y;last.x0=Math.min(last.x0,bestX0);last.x1=Math.max(last.x1,bestX1);
   }else{
    lines.push({y0:y,y1:y,x0:bestX0,x1:bestX1,len:bestLen});
   }
  }
 }
 return lines.map(l=>({
  yp:(l.y0+l.y1)/2/sampleH*100,
  x0p:l.x0/sampleW*100,
  x1p:l.x1/sampleW*100,
  wp:(l.x1-l.x0)/sampleW*100
 }));
}

/* 沿着表格任意 2+ 条竖直边框线一直追踪到真实最底端与最顶端，彻底解决大表格在中间被腰斩！ */
function expandBoxByVerticalBorders(px,sampleW,sampleH,x0p,x1p,y0p,y1p,inkThr,maxBotPct){
 const xL=Math.max(0,Math.floor((x0p-1.5)/100*sampleW));
 const xL2=Math.min(sampleW-1,Math.ceil((x0p+2.5)/100*sampleW));
 const xR=Math.max(0,Math.floor((x1p-2.5)/100*sampleW));
 const xR2=Math.min(sampleW-1,Math.ceil((x1p+1.5)/100*sampleW));
 // 也检查表格内部水平线区间内的垂直分割列，防止外框一侧很淡时丢失底部
 const yMid0=Math.max(0,Math.floor(y0p/100*sampleH));
 const yMid1=Math.min(sampleH-1,Math.ceil(y1p/100*sampleH));
 const vCols=[];
 for(let x=xL;x<=xR2;x+=2){
  let dark=0,tot=0;
  for(let y=yMid0;y<=yMid1;y+=2){
   const p=(y*sampleW+x)*4;
   if(px[p]*.299+px[p+1]*.587+px[p+2]*.114<inkThr)dark++;
   tot++;
  }
  if(tot>6&&dark/tot>0.55)vCols.push(x);
 }
 const hasVert=(y)=>{
  if(vCols.length>=2){
   let hit=0;
   for(const cx of vCols){
    const p=(y*sampleW+cx)*4;
    if(px[p]*.299+px[p+1]*.587+px[p+2]*.114<inkThr)hit++;
   }
   if(hit>=Math.max(2,Math.floor(vCols.length*0.5)))return true;
  }
  let lDark=false,rDark=false;
  for(let x=xL;x<=xL2;x++){const p=(y*sampleW+x)*4;if(px[p]*.299+px[p+1]*.587+px[p+2]*.114<inkThr){lDark=true;break}}
  for(let x=xR;x<=xR2;x++){const p=(y*sampleW+x)*4;if(px[p]*.299+px[p+1]*.587+px[p+2]*.114<inkThr){rDark=true;break}}
  return lDark&&rDark;
 };
 let yTop=Math.max(0,Math.floor(y0p/100*sampleH));
 let yBot=Math.min(sampleH-1,Math.ceil(y1p/100*sampleH));
 const hardTop=Math.floor(0.065*sampleH);
 const hardBot=Math.floor((maxBotPct||92.5)/100*sampleH);
 let miss=0,lastHit=yBot;
 for(let y=yBot+1;y<=hardBot;y++){
  if(hasVert(y)){lastHit=y;miss=0}
  else{miss++;if(miss>8)break}
 }
 yBot=lastHit;
 miss=0;lastHit=yTop;
 for(let y=yTop-1;y>=hardTop;y--){
  if(hasVert(y)){lastHit=y;miss=0}
  else{miss++;if(miss>8)break}
 }
 yTop=lastHit;
 return{y0p:yTop/sampleH*100,y1p:yBot/sampleH*100};
}

/* 在给定区域内找：1) 底部脚注分隔短横线 2) 真表格（三线表/全框网格表，竖边框追踪到底） 3) 真五线谱 4) 空白带插图 */
function detectFigureRegions(ctx,W,H,layout){
 if(layout.sparsePage){
  return{regions:[{x0:2,y0:7,x1:98,y1:93,full:true,kind:'full'}],fnRuleY:null};
 }
 // 提高采样分辨率到 480x680，避免 1px 浅灰表格线在缩小时丢失！
 const sampleW=Math.min(480,W),sampleH=Math.min(680,H);
 const tmp=document.createElement('canvas');tmp.width=sampleW;tmp.height=sampleH;
 const tctx=tmp.getContext('2d',{willReadFrequently:true});
 tctx.drawImage(ctx.canvas,0,0,sampleW,sampleH);
 const px=tctx.getImageData(0,0,sampleW,sampleH).data;

 const ls=[];
 for(let i=0;i<sampleW*sampleH;i+=29){
  const p=i*4;ls.push(px[p]*.299+px[p+1]*.587+px[p+2]*.114);
 }
 ls.sort((a,b)=>a-b);
 const bgLum=ls[Math.floor(ls.length*.88)]||245;
 const inkThr=Math.max(120,bgLum-32);
 // 浅灰表格细线专用更敏感阈值（抓住 #c0c0c0-#dcdcdc 的全框网格线）
 const gridThr=Math.max(140,bgLum-14);

 // 缩小以后，一行字的笔画会连成一条“线”：落在文字行中间的都不是横线
 const lineRows=(layout.allRows||layout.bodyRows.concat(layout.fnRows||[])).filter(r=>r.text.length>=4);
 const inText=l=>lineRows.some(r=>{const m=(r.b-r.y)*.2,w=Math.min(l.x1p,r.r)-Math.max(l.x0p,r.x);return l.yp>r.y+m&&l.yp<r.b-m&&w>(l.x1p-l.x0p)*.6});
 const hLines=findHorizontalLines(px,sampleW,sampleH,inkThr).filter(l=>!inText(l));
 const hGridLines=findHorizontalLines(px,sampleW,sampleH,gridThr).filter(l=>!inText(l));

 // 1) 检测页面底部的「脚注分隔短横线」（位于 y=56..90%、宽度 10%..44%、左端靠左边界）
 let fnRuleY=null;
 let fnRuleX1=100;
 // 同一起点、差不多长的线上下还有，是五线谱或表格线，不是脚注横线
 const twin=l=>hLines.some(q=>q!==l&&Math.abs(q.yp-l.yp)>.2&&Math.abs(q.yp-l.yp)<14&&Math.abs(q.x0p-l.x0p)<2.5&&Math.abs(q.wp-l.wp)<4);
 for(const l of hLines){
  if(l.yp>56&&l.yp<90&&l.wp>=10&&l.wp<=46&&l.x0p<18&&!twin(l)){
   fnRuleY=l.yp;fnRuleX1=l.x1p;break;
  }
 }
 const bodyLimitY=fnRuleY?fnRuleY-0.8:91;
 const bodyLines=hLines.filter(l=>!(fnRuleY&&l.yp>=fnRuleY-.5));
 const bodyGridLines=hGridLines.filter(l=>!(fnRuleY&&l.yp>=fnRuleY-.5));

 // 2) 先精确检测五线谱组（严禁误抓全框表格！五线谱相邻线距严格在 0.30%..1.40% 页高之间且极均匀！）
 const regions=[];
 const usedLine=new Set();
 for(let i=0;i<bodyLines.length;i++){
  if(usedLine.has(i)||bodyLines[i].wp<26)continue;
  const grp=[i];
  let prev=bodyLines[i];
  for(let j=i+1;j<bodyLines.length;j++){
   const cur=bodyLines[j];
   const dy=cur.yp-prev.yp;
   if(dy>1.45)break; // 表格行高一般 >= 2.0%，严格拦住！
   if(dy>=0.28&&Math.abs(cur.x0p-prev.x0p)<8&&Math.abs(cur.wp-prev.wp)<12){
    grp.push(j);prev=cur;
   }
  }
  if(grp.length>=4&&grp.length<=6){
   const gLines=grp.map(idx=>bodyLines[idx]);
   const gaps=[];
   for(let k=1;k<gLines.length;k++)gaps.push(gLines[k].yp-gLines[k-1].yp);
   const minG=Math.min(...gaps),maxG=Math.max(...gaps);
   // 必须是等距五线谱（最大间距不超过最小间距 1.85 倍）且总高 <= 6.5% 页高
   const totalH=gLines[gLines.length-1].yp-gLines[0].yp;
   if(totalH<=6.5&&maxG<=minG*1.85){
    grp.forEach(idx=>usedLine.add(idx));
    let x0=Math.min(...gLines.map(l=>l.x0p));
    let x1=Math.max(...gLines.map(l=>l.x1p));
    let y0=gLines[0].yp-3.2;
    let y1=gLines[gLines.length-1].yp+3.4;
    regions.push({x0:Math.max(2,x0-2.5),x1:Math.min(98,x1+2.5),y0:Math.max(7,y0),y1:Math.min(bodyLimitY,y1),areaPct:(x1-x0)*(y1-y0),tag:'full',kind:'score'});
   }
  }
 }
 regions.sort((a,b)=>a.y0-b.y0);
 const mergedScores=[];
 for(const r of regions){
  const last=mergedScores.at(-1);
  if(last&&r.kind==='score'&&last.kind==='score'&&r.y0-last.y1<5.5){
   last.x0=Math.min(last.x0,r.x0);last.x1=Math.max(last.x1,r.x1);
   last.y1=Math.max(last.y1,r.y1);last.areaPct=(last.x1-last.x0)*(last.y1-last.y0);
  }else mergedScores.push(r);
 }
 regions.length=0;regions.push(...mergedScores);

 // 3) 检测所有表格（全框网格表 + 三线表）：使用敏感网格线阈值 + 竖边框一直追到底！
 const tableCandidates=bodyGridLines.filter(l=>l.wp>=30&&l.yp>8&&l.yp<bodyLimitY);
 const tVisited=new Set();
 for(let i=0;i<tableCandidates.length;i++){
  if(tVisited.has(i))continue;
  const grp=[tableCandidates[i]];tVisited.add(i);
  for(let j=i+1;j<tableCandidates.length;j++){
   const prev=grp[grp.length-1],cur=tableCandidates[j];
   if(Math.abs(cur.x0p-prev.x0p)<14&&Math.abs(cur.x1p-prev.x1p)<14&&cur.yp-prev.yp>=1.2&&cur.yp-prev.yp<=42){
    grp.push(cur);tVisited.add(j);
   }
  }
  if(grp.length>=2){
   const x0=Math.min(...grp.map(l=>l.x0p));
   const x1=Math.max(...grp.map(l=>l.x1p));
   let y0=grp[0].yp;
   let y1=grp[grp.length-1].yp;
   // 沿左右竖直边框再完整向下/向上追一次（避免浅色底线或最后几行被截断！）
   const exp=expandBoxByVerticalBorders(px,sampleW,sampleH,x0,x1,y0,y1,gridThr,bodyLimitY);
   y0=Math.min(y0,exp.y0p)-1.2;
   y1=Math.max(y1,exp.y1p)+1.4;
   // 只要这张表在竖边框追到底之前已经很大，也允许直接覆盖到表格真实底部（最高 84% 页高）
   const hitScore=mergedScores.some(s=>Math.max(0,Math.min(s.y1,y1)-Math.max(s.y0,y0))>(y1-y0)*0.45);
   if(!hitScore&&y1-y0>=3.0&&y1-y0<=84&&!(y0<10&&grp.length===2&&y1-y0>60)){
    const isLeft=x1<52,isRight=x0>48;
    regions.push({x0:Math.max(2,x0-1.6),x1:Math.min(98,x1+1.6),y0:Math.max(7,y0),y1:Math.min(bodyLimitY,y1),areaPct:(x1-x0)*(y1-y0),tag:isLeft?'left':isRight?'right':'full',kind:'table'});
   }
  }
 }

 // 3) 原有的空白文字带插图检测（照片/折线图/曲式图/无水平线谱例）
 const textCovered=(x0p,x1p,yp)=>{
  const rows=layout.bodyRows.concat(layout.fnRows||[]);
  for(const r of rows){
   if(isOcrNoiseFrag(r.text))continue;
   if(yp>=r.y-.6&&yp<=r.b+.6){
    const ox=Math.max(0,Math.min(x1p,r.r)-Math.max(x0p,r.x));
    const rw=Math.max(1,r.r-r.x);
    if(ox/rw>0.25||ox>14)return true;
   }
  }
  return false;
 };

 const scanBand=(x0p,x1p,yStart,yEnd,minHeightPct,minInkRatio,tag)=>{
  const x0=Math.max(0,Math.floor(x0p/100*sampleW));
  const x1=Math.min(sampleW,Math.ceil(x1p/100*sampleW));
  const y0=Math.max(0,Math.floor(yStart/100*sampleH));
  const y1=Math.min(sampleH,Math.ceil(yEnd/100*sampleH));
  let open=-1;
  const rawBands=[];
  for(let y=y0;y<y1;y++){
   const yp=(y+0.5)/sampleH*100;
   if(!textCovered(x0p,x1p,yp)){
    if(open<0)open=y;
   }else if(open>=0){rawBands.push([open,y]);open=-1}
  }
  if(open>=0)rawBands.push([open,y1]);

  for(const [by0,by1] of rawBands){
   const hp=(by1-by0)/sampleH*100;
   if(hp<minHeightPct)continue;
   let ink=0,tot=0;
   let minX=x1,maxX=x0,minY=by1,maxY=by0;
   for(let y=by0;y<by1;y++){
    for(let x=x0;x<x1;x++){
     const p=(y*sampleW+x)*4;
     const lum=px[p]*.299+px[p+1]*.587+px[p+2]*.114;
     if(lum<inkThr){
      ink++;
      if(x<minX)minX=x;if(x>maxX)maxX=x;
      if(y<minY)minY=y;if(y>maxY)maxY=y;
     }
     tot++;
    }
   }
   const ratio=tot?ink/tot:0;
   const boxHp=(maxY-minY+1)/sampleH*100;
   const boxWp=(maxX-minX+1)/sampleW*100;
   if(ratio>=minInkRatio&&boxHp>=Math.max(2.8,minHeightPct*.55)&&boxWp>=14){
    regions.push({
     x0:Math.max(0,(minX/sampleW*100)-1.6),
     x1:Math.min(100,((maxX+1)/sampleW*100)+1.6),
     y0:Math.max(0,(minY/sampleH*100)-1.1),
     y1:Math.min(100,((maxY+1)/sampleH*100)+1.1),
     areaPct:boxWp*boxHp,
     tag,
     kind:'fig'
    });
   }
  }
 };

 const yTop=layout.page===1?Math.min(42,Math.max(12,...(layout.bodyRows.slice(0,1).map(r=>r.y-1)))):9;
 const yBot=fnRuleY?Math.min(91,fnRuleY-1):(layout.fnRows?.length?Math.min(91,Math.min(...layout.fnRows.map(r=>r.y))-1.5):91);
 if(yBot>yTop+6)scanBand(4,96,yTop,yBot,4.8,0.0045,'full');
 if(layout.twoCol&&layout.leftBounds&&layout.rightBounds){
  scanBand(layout.leftBounds[0],layout.leftBounds[1],yTop,yBot,5.2,0.0055,'left');
  scanBand(layout.rightBounds[0],layout.rightBounds[1],yTop,yBot,5.2,0.0055,'right');
 }

 // 去重（表格和五线谱优先级高于空白带插图）
 const uniq=[];
 regions.sort((a,b)=>(b.kind==='table'?3:b.kind==='score'?2:1)-(a.kind==='table'?3:a.kind==='score'?2:1)||b.areaPct-a.areaPct);
 for(const r of regions){
  const dup=uniq.some(u=>{
   const ox=Math.max(0,Math.min(u.x1,r.x1)-Math.max(u.x0,r.x0));
   const oy=Math.max(0,Math.min(u.y1,r.y1)-Math.max(u.y0,r.y0));
   const inter=ox*oy;
   const ra=(r.x1-r.x0)*(r.y1-r.y0);
   return ra>0&&inter/ra>0.48;
  });
  if(!dup)uniq.push(r);
 }
 return{regions:uniq.sort((a,b)=>a.y0-b.y0||a.x0-b.x0),fnRuleY,fnRuleX1};
}

/* 对裁出的图形再做一次精确像素白边修剪 */
function cropAndNormalize(srcCanvas,reg){
 const W=srcCanvas.width,H=srcCanvas.height;
 const sx=Math.max(0,Math.floor(reg.x0/100*W));
 const sy=Math.max(0,Math.floor(reg.y0/100*H));
 const sw=Math.max(10,Math.min(W-sx,Math.ceil((reg.x1-reg.x0)/100*W)));
 const sh=Math.max(10,Math.min(H-sy,Math.ceil((reg.y1-reg.y0)/100*H)));
 const c=document.createElement('canvas');c.width=sw;c.height=sh;
 const ctx=c.getContext('2d',{willReadFrequently:true});
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,sw,sh);
 ctx.drawImage(srcCanvas,sx,sy,sw,sh,0,0,sw,sh);
 const info=normalizePaperToWhite(ctx,sw,sh);
 if(info.inkRatio<0.0025&&!reg.full)return null;

 // 修剪四周完全透明的边距（Alpha > 20 视为墨迹）
 const id=ctx.getImageData(0,0,sw,sh).data;
 let tx0=sw,tx1=0,ty0=sh,ty1=0;
 for(let y=0;y<sh;y++){
  for(let x=0;x<sw;x++){
   const a=id[(y*sw+x)*4+3];
   if(a>20){
    if(x<tx0)tx0=x;if(x>tx1)tx1=x;
    if(y<ty0)ty0=y;if(y>ty1)ty1=y;
   }
  }
 }
 if(tx1<=tx0||ty1<=ty0)return null;
 const pad=10;
 tx0=Math.max(0,tx0-pad);ty0=Math.max(0,ty0-pad);
 tx1=Math.min(sw-1,tx1+pad);ty1=Math.min(sh-1,ty1+pad);
 const cw=tx1-tx0+1,ch=ty1-ty0+1;
 const out=document.createElement('canvas');out.width=cw;out.height=ch;
 out.getContext('2d').drawImage(c,tx0,ty0,cw,ch,0,0,cw,ch);
 return new Promise(resolve=>{
  out.toBlob(blob=>{
   if(!blob){resolve(null);return}
   resolve({blob,w:cw,h:ch,hasColor:info.hasColor});
  },'image/png');
 });
}

/* 论文交给书库阅读页：返回同一种条目，图和文字取自加密文件 */
const docs=new Map();
function doc(id){const p=D&&P[id.slice(2)];if(!p||!id.startsWith('m-'))return null;
 if(!docs.has(id))docs.set(id,{id,title:p.t,level:'名师',region:'国内',kind:'论文',author:p.au,year:p.y?String(p.y):'',journal:p.j,publisher:'',volume:'',issue:p.iss,pages:'',versions:[{title:'原文',scan:'paper',master:p,start:1,count:p.pg.length,citation:'',filename:p.t}]});
 return docs.get(id)}
const content=v=>env.text(v.master.tx).then(all=>({notes:[],pages:all.map((L,i)=>{const H=v.master.pg[i][2]/v.master.pg[i][1]*1000;return{page:i+1,text:L.map(l=>l[4]).join('\n'),ocr53:L.map(([x,y,w,b,t])=>[x/10,y/H*100,w/10,b/H*100,t]),words87:true}})}));
const used=()=>Object.keys(localStorage).some(k=>/^thesis:v1:(booknote:)?m-p\d/.test(k)||k.startsWith('thesis:v1:chapter')&&/"m-p\d+"/.test(localStorage[k]));
const warm=()=>{if(!D&&env.ready()&&used())load().then(()=>{if(/^#\/(chapters|nav)/.test(location.hash)&&!document.activeElement?.matches('input,textarea,[contenteditable]'))env.again()}).catch(()=>{})};

/* 原页模式划选吸附 */
const near=(layer,x,y)=>{let q=null,d=1e12,r;for(const n of layer.querySelectorAll('span')){const b=n.getBoundingClientRect(),u=Math.max(b.left-x,0,x-b.right),v=Math.max(b.top-y,0,y-b.bottom)*2,z=u*u+v*v||Math.abs(y-(b.top+b.bottom)/2)/1e4;if(z<d){d=z;q=n;r=b}}
 if(!q)return null;const t=q.firstChild,len=t.length;if(x<=r.left)return[t,0];if(x>=r.right)return[t,len];const k=document.caretRangeFromPoint?.(x,r.top+r.height/2);return k?.startContainer===t?[t,k.startOffset]:[t,Math.round((x-r.left)/r.width*len)]};
document.addEventListener('mousedown',e=>{const layer=document.body.classList.contains('on-master')&&!e.button&&e.detail<2&&!e.shiftKey&&e.target.closest?.('.scanText span')?.parentElement;if(!layer)return;
 const a=near(layer,e.clientX,e.clientY);if(!a)return;e.preventDefault();document.activeElement?.blur?.();getSelection().removeAllRanges();
 const move=m=>{if(!layer.isConnected)return up();if(Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<4)return;const z=near(layer,m.clientX,m.clientY);if(z)getSelection().setBaseAndExtent(...a,...z)};
 const up=()=>{document.removeEventListener('mousemove',move);document.removeEventListener('mouseup',up)};
 document.addEventListener('mousemove',move);document.addEventListener('mouseup',up)});

/* 提取某一页的真表格/五线谱/插图/缺字区 + 像素级脚注分隔横线位置 */
async function extractFiguresForPage(layout){
 if(!layout?.hash)return{figs:[],fnRuleY:null};
 const buf=await env.page(layout.hash,'low');
 const {img,url}=await loadImgFromBuf(buf);
 try{
  const W=img.naturalWidth,H=img.naturalHeight;
  if(!W||!H)return{figs:[],fnRuleY:null};
  const srcCanvas=document.createElement('canvas');srcCanvas.width=W;srcCanvas.height=H;
  const ctx=srcCanvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(img,0,0);
  const det=detectFigureRegions(ctx,W,H,layout);
  const out=[];
  for(const reg of det.regions){
   const res=await cropAndNormalize(srcCanvas,reg);
   if(res)out.push({...res,y0:reg.y0,y1:reg.y1,x0:reg.x0,x1:reg.x1,full:!!reg.full,tag:reg.tag||'full',kind:reg.kind||'fig'});
  }
  return{figs:out,fnRuleY:det.fnRuleY,fnCol:layout.twoCol&&det.fnRuleY&&det.fnRuleX1<54?1:0};
 }finally{
  URL.revokeObjectURL(url);
 }
}

return{doc,content,buildPaper,extractFiguresForPage,page:env.page,warm,
 known:async()=>{if(env.ready()&&used())await load().catch(()=>{})},
 noted:()=>D?D.papers.filter(p=>mine(p).length).map(p=>doc('m-'+p.id)):[],
 wait(id){if(D||!env.ready())return false;load().then(()=>{if(location.hash.includes(id))env.again()},()=>{});return true},
 view(r){
  const[a,b]=r.seg,root=h('div',{class:'ms'});if(!env.ready()){root.append(h('div',{class:'ms-door'},btn('进入工作台',env.unlock)));return root}
  const go=()=>root.append(a==='same'?same(b):a==='notes'?notes():masters(a==='who'?b:''));
  if(D)go();else load().then(()=>{if(root.isConnected)go()},()=>{if(root.isConnected)root.append(h('div',{class:'ms-door'},btn('重新载入',env.again)))});
  return root}
}};
