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

/* —— 名师论文三栏精排文本重建（单栏/双栏/摘要/章节标题/脚注自动整理） —— */
const CIRC='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
const normLine=s=>String(s||'').replace(/\s+/g,' ')
 .replace(/([\u4e00-\u9fff，。；：！？、“”‘’（）《》])\s+([\u4e00-\u9fff，。；：！？、“”‘’（）《》])/g,'$1$2')
 .replace(/([\u4e00-\u9fff，。；：！？、“”‘’（）《》])\s+([\u4e00-\u9fff，。；：！？、“”‘’（）《》])/g,'$1$2')
 .replace(/\(\s+/g,'(').replace(/\s+\)/g,')').replace(/（\s+/g,'（').replace(/\s+）/g,'）')
 .replace(/\s+([，。；：！？、》”’])/g,'$1').replace(/([《“‘])\s+/g,'$1').trim();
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
  if(last&&Math.abs(it[1]-last.y)<=Math.max(.85,Math.min(it[3],last.h)*.55)){
   last.segs.push(it);
   last.x=Math.min(last.x,it[0]);
   last.r=Math.max(last.r,it[0]+it[2]);
   last.h=Math.max(last.h,it[3]);
  }else{
   rows.push({x:it[0],y:it[1],r:it[0]+it[2],h:it[3],segs:[it]})
  }
 }
 return rows.map(r=>({x:r.x,y:r.y,r:r.r,w:r.r-r.x,h:r.h,text:joinSegs(r.segs.sort((a,b)=>a[0]-b[0]))})).filter(r=>r.text)
};
const isNoiseLine=(t,y,jName)=>{
 if(/China Academic Journal|All rights reserved|cnki\.net|中国知网|万方数据|维普资讯|MUSIC\s*&\s*PERFORMANCE/i.test(t))return true;
 if(/^(?:\[?(?:DOI|中图分类号|文献标识码|文章编号|收稿日期|基金项目)\]?\s*[:：]?)/i.test(t))return true;
 if((y<18||y>90)&&(/^[·•\-—–\s\d]{1,12}$/.test(t)||/(?:Journal of|Central Conservatory|Shanghai Conservatory|Musicology in China)/i.test(t)||((/第\s*\d+\s*期|学报|音乐研究|音乐艺术|音乐与表演|黄钟|中国音乐学|人民音乐|星海音乐学院/.test(t)||(jName&&t.includes(jName)))&&t.length<=60)))return true;
 return false
};
const headingLevel=t=>{
 const s=t.replace(/\s+/g,'');
 if(s.length<2||s.length>44||/[。！？；]$/.test(s))return 0;
 if(/^(?:[一二三四五六七八九十]+、|引\s*言|绪\s*论|结\s*语|结\s*论|余\s*论|小\s*结|前\s*言|附\s*记|参考文献|注\s*释)$/.test(s)||/^[一二三四五六七八九十]+、[^\n]{1,36}$/.test(s))return 2;
 if(/^(?:（[一二三四五六七八九十]+）|\([一二三四五六七八九十]+\)|[1-9]\d?[、.．][^\d])/.test(s)&&s.length<=36)return 3;
 return 0
};
function buildPaper(d,v,pages){
 const m=v.master,rawTitle=String(d.title||'').trim();
 const tParts=rawTitle.split(/——/);
 const mainTitle=tParts[0].trim(),subTitle=tParts.slice(1).join('——').trim();
 const normTitle=rawTitle.replace(/[\s—–\-：“”‘’"'\u3000·]/g,'');
 const authorNorm=String(d.author||'').replace(/\s+/g,'');
 let absText='',kwText='',authorBio='';
 const footnotes=[];
 const fnIndex=new Map();
 const blocks=[]; // {type:'page'|'h2'|'h3'|'p', page, text}

 for(const pgObj of pages){
  const pg=pgObj.page,raw=(pgObj.ocr53||[]).filter(x=>x&&String(x[4]||'').trim());
  if(!raw.length){blocks.push({type:'page',page:pg});continue}
  const allRows=mergeSameY(raw);
  const bodyRaw=raw.filter(it=>it[1]>=7&&it[1]<=92&&!isNoiseLine(String(it[4]||'').trim(),it[1],d.journal));
  const spanRaw=bodyRaw.filter(it=>it[0]<44&&it[0]+it[2]>56),colRaw=bodyRaw.filter(it=>!spanRaw.includes(it));
  const leftRaw=colRaw.filter(it=>it[0]+it[2]/2<50),rightRaw=colRaw.filter(it=>it[0]+it[2]/2>=50); // 按中线分栏，每一行都归一栏，不漏不重
  const twoCol=leftRaw.length>=6&&rightRaw.length>=6&&spanRaw.length<bodyRaw.length*.28;

  let ordered=[];
  if(twoCol){
   const topSpan=mergeSameY(spanRaw.filter(it=>it[1]<34));
   const botSpan=mergeSameY(spanRaw.filter(it=>it[1]>=34));
   ordered=[
    ...topSpan.map(r=>({...r,col:0})),
    ...mergeSameY(leftRaw).map(r=>({...r,col:1})),
    ...mergeSameY(rightRaw).map(r=>({...r,col:2})),
    ...botSpan.map(r=>({...r,col:3}))
   ];
  }else{
   ordered=allRows.map(r=>({...r,col:0}));
  }

  // Median font height for footnote detection
  const hs=ordered.map(r=>r.h).sort((a,b)=>a-b);
  const medH=hs[Math.floor(hs.length*.5)]||1.4;

  // Separate footnotes / authorBio / abstract / keywords / body
  const colRows=[];
  let curFn=null;
  let inAbs=false;
  for(const row of ordered){
   const t=row.text;
   if(isNoiseLine(t,row.y,d.journal))continue;
   if(/^作者简介\s*[:：]/.test(t)){authorBio=(authorBio?authorBio+' ':'')+t;curFn=null;continue}
   // Skip duplicated title / subtitle / author (with affiliation) on page 1
   if(pg===1&&row.y<40){
    const nt=t.replace(/[\s—–\-：“”‘’"'\u3000·]/g,'');
    if(nt&&(nt===authorNorm||(authorNorm&&nt.startsWith(authorNorm)&&/[（(]/.test(t)&&t.length<=36)||(nt.length>=4&&(normTitle.includes(nt)||nt.includes(normTitle)))))continue;
   }
   // Footnote line
   const fnM=t.match(/^([①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳])\s*(.+)$/);
   if(fnM&&(row.y>62||row.h<medH*.92)){
    const num=CIRC.indexOf(fnM[1])+1;
    curFn={page:pg,sym:fnM[1],num,key:`${pg}:${num}`,text:fnM[2].trim()};
    footnotes.push(curFn);fnIndex.set(curFn.key,footnotes.length);continue
   }
   if(curFn&&row.y>65&&row.h<medH*.92&&!headingLevel(t)&&!/^(?:摘\s*要|关键词)/.test(t)){
    curFn.text+=t;continue
   }
   curFn=null;
   // Abstract & keywords on page 1 (supports 摘要： / [摘要] / 【摘要】)
   if(pg===1&&/^(?:\[|【)?\s*摘\s*要\s*(?:\]|】)?\s*[:：]?/.test(t)){
    inAbs=true;absText=t.replace(/^(?:\[|【)?\s*摘\s*要\s*(?:\]|】)?\s*[:：]?\s*/,'');continue
   }
   if(pg===1&&/^(?:\[|【)?\s*关\s*键\s*词\s*(?:\]|】)?\s*[:：]?/.test(t)){
    inAbs=false;kwText=t.replace(/^(?:\[|【)?\s*关\s*键\s*词\s*(?:\]|】)?\s*[:：]?\s*/,'');continue
   }
   if(inAbs){
    if(row.y>68||headingLevel(t)||/^(?:\[|【)?(?:中图分类号|文献标识码|文章编号|DOI|Abstract|Key\s*words)/i.test(t)){inAbs=false}
    else if(row.h<=medH*1.08&&row.x>8){absText+=t;continue}
    else inAbs=false;
   }
   colRows.push(row)
  }

  if(pg>1)blocks.push({type:'page',page:pg});

  // Group colRows per column into paragraphs
  const byCol=new Map();
  for(const r of colRows){if(!byCol.has(r.col))byCol.set(r.col,[]);byCol.get(r.col).push(r)}
  for(const rows of byCol.values()){
   const xs=rows.map(r=>r.x).sort((a,b)=>a-b);
   const rs=rows.map(r=>r.r).sort((a,b)=>a-b);
   const baseX=xs[Math.floor(xs.length*.2)]??10;
   const colR=rs[Math.floor(rs.length*.85)]??90;
   let curP=null,prev=null;
   for(const r of rows){
    const hl=headingLevel(r.text);
    if(hl){
     if(curP){blocks.push(curP);curP=null}
     blocks.push({type:hl===2?'h2':'h3',page:pg,text:r.text});
     prev=null;continue
    }
    const indented=r.x>baseX+2.4;
    const prevEnded=prev&&/[。！？：:”’》）]$/.test(prev.text)&&prev.r<colR-8.0;
    const bigGap=prev&&(r.y-prev.y)>Math.max(3.8,medH*2.6);
    if(!curP||indented||prevEnded||bigGap){
     if(curP)blocks.push(curP);
     curP={type:'p',page:pg,text:r.text};
    }else{
     const a=curP.text.slice(-1),b=r.text[0];
     curP.text+=(/[A-Za-z0-9]/.test(a)&&/[A-Za-z0-9]/.test(b)?' ':'')+r.text;
    }
    prev=r;
   }
   if(curP)blocks.push(curP);
  }
 }

 // Render structured paper DOM matching .pp-paper
 const article=h('article',{class:'pp-paper'});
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
  return frag
 };

 let bi=0;
 for(const blk of blocks){
  if(blk.type==='page'){
   article.append(h('div',{class:'mp-page-break','data-page':String(blk.page)},
    h('span',{},'第 '+blk.page+' 页'),
    h('button',{type:'button','data-scan-page':String(blk.page)},'查看原页 ↗')
   ));
  }else{
   bi++;
   const el=h(blk.type,{'data-i':String(bi),'data-page':String(blk.page)});
   el.append(renderInline(blk.text,blk.page));
   article.append(el);
  }
 }
 if(authorBio)article.append(h('p',{class:'pp-author-bio'},authorBio));
 if(footnotes.length){
  article.append(h('section',{class:'mp-footnotes'},
   h('h2',{},'注释'),
   h('ol',{},footnotes.map((fn,idx)=>h('li',{id:'pp-fn-'+(idx+1)},`${fn.sym} ${fn.text}（第 ${fn.page} 页）`)))
  ));
 }
 return {article,footnotes}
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

return{doc,content,buildPaper,page:env.page,warm,
 known:async()=>{if(env.ready()&&used())await load().catch(()=>{})},
 noted:()=>D?D.papers.filter(p=>mine(p).length).map(p=>doc('m-'+p.id)):[],
 wait(id){if(D||!env.ready())return false;load().then(()=>{if(location.hash.includes(id))env.again()},()=>{});return true},
 view(r){
  const[a,b]=r.seg,root=h('div',{class:'ms'});if(!env.ready()){root.append(h('div',{class:'ms-door'},btn('进入工作台',env.unlock)));return root}
  const go=()=>root.append(a==='same'?same(b):a==='notes'?notes():masters(a==='who'?b:''));
  if(D)go();else load().then(()=>{if(root.isConnected)go()},()=>{if(root.isConnected)root.append(h('div',{class:'ms-door'},btn('重新载入',env.again)))});
  return root}
}};
