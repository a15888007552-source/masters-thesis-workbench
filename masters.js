/* 名师：国内西方音乐史学者的论文。原文加密，笔记存在 thesis:v1:masters:* */
'use strict';
window.WorkbenchMasters=function(env){
const {h,btn,read,save,message,icon}=env,PRE='thesis:v1:masters:',TAGS=['问题','材料','论证','结论','句式','存疑'];
const note=id=>read(PRE+id,{})||{},put=(id,fn)=>{const x=structuredClone(note(id));fn(x);x.updated=Date.now();save(PRE+id,x)};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,tone=t=>'--t:var(--ms-t'+Math.max(0,TAGS.indexOf(t))+')';
let D=null,wait=null,leave=null,find='';const P={},S={};
const load=()=>wait||=env.index().then(d=>{d.scholars.forEach(s=>S[s.id]=s);d.papers.forEach(p=>P[p.id]=p);D=d}).catch(e=>{wait=null;throw e});
const order=(a,b)=>(a.y||9999)-(b.y||9999)||(parseInt(a.iss)||0)-(parseInt(b.iss)||0)||a.t.localeCompare(b.t,'zh');
const by=id=>D.papers.filter(p=>p.who===id).sort(order),url=(...a)=>'#/masters/'+a.join('/');
const src=p=>[p.j,p.y&&p.iss?p.y+' 年第 '+p.iss+' 期':p.y?p.y+' 年':''].filter(Boolean).join('　');
const at=(...a)=>history.replaceState(history.state,'',url(...a));
const cutsOf=()=>D.papers.flatMap(p=>(note(p.id).marks||[]).map(m=>[p,m])).sort((a,b)=>b[1].created-a[1].created);

/* —— 一屏两栏：左目录，右内容 —— */
function desk(tab,rail,panel){
 const n=cutsOf().length,q=h('input',{type:'search',class:'ms-find',placeholder:'找论文','aria-label':'找论文',value:find,oninput:e=>{find=e.target.value.trim();hits()}}),box=h('div',{class:'ms-desk'},rail,panel),res=h('div',{class:'ms-hits',hidden:true});
 const hits=()=>{const on=!!find,k=find.toLowerCase(),ps=on?D.papers.filter(p=>(p.t+p.j+p.au+p.dir+p.y).toLowerCase().includes(k)).sort(order):[];box.hidden=on;res.hidden=!on;if(on)res.replaceChildren(h('header',{class:'ms-top'},h('h1',{},find),h('span',{},ps.length+' 篇')),list(ps,true,k))};
 const root=h('div',{class:'ms-shell'},h('header',{class:'ms-bar'},h('nav',{class:'ms-tabs','aria-label':'名师'},[['','名师'],['same','同题'],['cuts','摘句']].map(([a,t])=>h('a',{href:a?url(a):'#/masters','aria-current':a===tab?'page':null,onclick:e=>{if(!find)return;find='';if(a===tab){e.preventDefault();q.value='';hits()}}},t,a==='cuts'&&n?h('small',{},n):null))),q),box,res);
 if(find)hits();return root}
const lit=(t,k)=>{const i=k?t.toLowerCase().indexOf(k):-1;return i<0?t:[t.slice(0,i),h('mark',{},t.slice(i,i+k.length)),t.slice(i+k.length)]};
function list(ps,name,k){let last=null;
 return h('div',{class:'ms-list'},ps.map((p,i)=>{const n=note(p.id),y=p.y!==last&&p.y;last=p.y;const len=p.pg.length,go=n.state==='done'?1:n.at>1?n.at/len:0;
  return h('a',{class:'ms-row'+(n.state?' '+n.state:''),href:url('p',p.id),'data-p':p.id,style:'--i:'+Math.min(i,16)},h('span',{class:'ms-y'},y||''),h('span',{class:'ms-t'},h('b',{},lit(p.t,k)),h('small',{},name?h('em',{},S[p.who].name):null,h('span',{},src(p)||''),h('span',{class:'ms-d'},p.dir))),
   h('span',{class:'ms-s'},n.marks?.length?h('i',{},'摘 '+n.marks.length):null,go?h('span',{class:'ms-go'},n.state==='done'?'读完':n.at+' / '+len,h('u',{style:'--g:'+go})):h('span',{},len+' 页')))}))}
/* 目录选中条在各行间滑动 */
function slide(rail,on){let bar=rail.querySelector('.ms-hi');if(!bar)rail.prepend(bar=h('i',{class:'ms-hi'}));rail.querySelectorAll('[aria-current]').forEach(x=>x.removeAttribute('aria-current'));on.setAttribute('aria-current','true');
 const set=()=>{bar.style.height=on.offsetHeight+'px';bar.style.transform=`translateY(${on.offsetTop}px)`};if(rail.isConnected)set();else{bar.style.transition='none';requestAnimationFrame(()=>{set();requestAnimationFrame(()=>bar.style.transition='')})}}
const arrows=rail=>rail.addEventListener('keydown',e=>{const d=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;if(!d)return;const b=[...rail.querySelectorAll('button.ms-pickrow')],n=b[b.indexOf(document.activeElement)+d];if(n){e.preventDefault();n.focus();n.click()}});

function masters(first){
 const ys=D.papers.map(p=>p.y).filter(Boolean),a=Math.min(...ys)-1,z=Math.max(...ys)+1,x=y=>(y-a)/(z-a)*100;
 const panel=h('section',{class:'ms-panel'}),tip=h('div',{class:'ms-tip',hidden:true}),axis=h('div',{class:'ms-axis'},h('span'),h('div',{},Array.from({length:12},(_,i)=>1980+i*5).filter(y=>y>a&&y<z).map(y=>h('span',{style:`left:${x(y)}%`},y))),h('span')),rows={};
 const rail=h('div',{class:'ms-rail ms-time'},axis);let cur=null;
 for(const s of D.scholars){const ps=by(s.id).filter(p=>p.y),seen={},total={};ps.forEach(p=>total[p.y]=(total[p.y]||0)+1);
  const dots=ps.map((p,i)=>{const k=seen[p.y]=(seen[p.y]||0)+1,n=total[p.y];return h('a',{class:'ms-dot '+(note(p.id).state||''),href:url('p',p.id),'data-p':p.id,tabindex:'-1','aria-label':p.y+' '+p.t,style:`left:${x(p.y)}%;--v:${(k-(n+1)/2)*Math.min(17,54/n)}px;--i:${i}`})});
  const b=h('button',{type:'button',class:'ms-pickrow ms-who',onclick:()=>pick(s)},s.name),n=h('span',{class:'ms-n'},by(s.id).length),line=h('div',{class:'ms-line',onclick:e=>{if(!e.target.closest('a'))pick(s)}},b,h('div',{class:'ms-track'},dots),n);rows[s.id]=line;rail.append(line)}
 rail.append(tip);arrows(rail);
 rail.addEventListener('pointerover',e=>{const d=e.target.closest('.ms-dot');panel.querySelectorAll('.ms-row.lit').forEach(r=>r.classList.remove('lit'));if(!d){tip.hidden=true;return}
  const p=P[d.dataset.p],row=d.closest('.ms-line'),t=d.parentElement;tip.replaceChildren(h('b',{},p.t),h('small',{},S[p.who].name+'　'+src(p)));tip.hidden=false;const l=t.offsetLeft+d.offsetLeft,w=tip.offsetWidth;tip.style.left=Math.max(8,Math.min(l-w/2,rail.clientWidth-w-8))+'px';const y=row.offsetTop+d.offsetTop;tip.style.top=(y-tip.offsetHeight-18>0?y-tip.offsetHeight-18:y+24)+'px';
  const m=panel.querySelector(`[data-p="${p.id}"]`);if(m){m.classList.add('lit');m.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}});
 rail.addEventListener('pointerleave',()=>{tip.hidden=true;panel.querySelectorAll('.lit').forEach(r=>r.classList.remove('lit'))});
 panel.addEventListener('pointerover',e=>{const r=e.target.closest('.ms-row');rail.querySelectorAll('.ms-dot.lit').forEach(d=>d.classList.remove('lit'));if(r)rail.querySelector(`.ms-dot[data-p="${r.dataset.p}"]`)?.classList.add('lit')});
 panel.addEventListener('pointerleave',()=>rail.querySelectorAll('.ms-dot.lit').forEach(d=>d.classList.remove('lit')));
 function pick(s){if(cur===s)return;const init=!cur;cur=s;save('thesis:masters:who',s.id);if(!init)at('who',s.id);slide(rail,rows[s.id]);
  const all=by(s.id),y=all.map(p=>p.y).filter(Boolean),dirs=[...new Set(all.map(p=>p.dir))].map(d=>[d,all.filter(p=>p.dir===d).length]).sort((a,b)=>b[1]-a[1]);let dir='';
  const body=h('div',{class:'ms-scroll'}),chips=h('div',{class:'ms-chips'}),id='who:'+s.id,t=h('textarea',{class:'ms-own','aria-label':'笔记',placeholder:'笔记',oninput:e=>put(id,x=>x.judge=e.target.value)});t.value=note(id).judge||'';
  const draw=()=>{chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===dir));body.replaceChildren(list(all.filter(p=>!dir||p.dir===dir)),t);body.scrollTop=0;rows[s.id].querySelectorAll('.ms-dot').forEach(d=>d.classList.toggle('dim',!!dir&&P[d.dataset.p].dir!==dir))};
  Object.values(rows).forEach(r=>r.querySelectorAll('.dim').forEach(d=>d.classList.remove('dim')));
  chips.append(...[['',all.length],...dirs].map(([d,n])=>h('button',{type:'button','data-d':d,onclick:()=>{dir=dir===d?'':d;draw()}},d||'全部',h('small',{},n))));
  panel.replaceChildren(h('header',{class:'ms-top'},h('h1',{},s.name),h('span',{},y.length?Math.min(...y)+'—'+Math.max(...y):'')),chips,body);draw()}
 pick(S[first]||S[read('thesis:masters:who','')]||D.scholars[0]);
 return desk('',rail,panel)}

function same(i){
 const panel=h('section',{class:'ms-panel'}),rail=h('div',{class:'ms-rail ms-topics'});let cur=-1;
 const pick=n=>{if(n===cur)return;const init=cur<0;cur=n;const c=D.compare[n],ps=c.p.map(x=>P[x]).sort(order);if(!init)at('same',n);slide(rail,rail.querySelectorAll('.ms-pickrow')[n]);panel.replaceChildren(h('header',{class:'ms-top'},h('h1',{},c.t),h('span',{},ps.length+' 篇')),h('div',{class:'ms-scroll'},list(ps,true)))};
 rail.append(...D.compare.map((c,n)=>h('button',{type:'button',class:'ms-pickrow',onclick:()=>pick(n)},h('b',{},c.t),h('small',{},[...new Set(c.p.map(x=>S[P[x].who].name))].join('、')))));arrows(rail);pick(D.compare[i]?+i:0);
 return desk('same',rail,panel)}

function cuts(){
 const all=cutsOf(),panel=h('section',{class:'ms-panel'}),rail=h('div',{class:'ms-rail ms-topics'}),body=h('div',{class:'ms-scroll'}),top=h('h1'),num=h('span');let kind='',who='';
 const draw=()=>{const now=all.filter(([p,m])=>(!kind||m.tag===kind)&&(!who||p.who===who));top.textContent=kind||'全部';num.textContent=now.length+' 条';body.replaceChildren(...now.map(([p,m],i)=>h('a',{class:'ms-cut',href:url('p',p.id,m.page,m.created),style:tone(m.tag)+';--i:'+Math.min(i,12)},h('blockquote',{},m.quote),m.note?h('p',{},m.note):null,h('small',{},h('em',{},m.tag),`${S[p.who].name}　${p.t}　第 ${m.page} 页`))));body.scrollTop=0};
 rail.append(...['',...TAGS].map(t=>h('button',{type:'button',class:'ms-pickrow ms-kind',style:t?tone(t):'',onclick:e=>{kind=t;slide(rail,e.currentTarget);draw()}},h('b',{},t||'全部'),h('small',{},all.filter(([,m])=>!t||m.tag===t).length))));arrows(rail);slide(rail,rail.querySelector('.ms-pickrow'));
 const ws=D.scholars.filter(s=>all.some(([p])=>p.who===s.id)),chips=h('div',{class:'ms-chips'},ws.map(s=>h('button',{type:'button','aria-pressed':'false',onclick:e=>{who=who===s.id?'':s.id;chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===e.currentTarget&&!!who));draw()}},s.name)));
 panel.append(h('header',{class:'ms-top'},top,num),chips,body);draw();return desk('cuts',rail,panel)}

/* —— 阅读 —— */
function paper(root,p,at0,hit){
 const sib=by(p.who),me=sib.indexOf(p),pages=h('div',{class:'ms-pages',tabindex:'0','aria-label':'原文'}),side=h('aside',{class:'ms-side'}),urls=[],map=h('div',{class:'ms-map'}),num=h('b',{},1),pct=h('span',{class:'ms-pct'}),cards=h('div',{class:'ms-cards'}),cnt=h('span',{class:'ms-cnt'});
 const zoom=()=>root.getBoundingClientRect().width/root.offsetWidth||1,tall=()=>{if(root.isConnected)root.style.height=(innerHeight-root.getBoundingClientRect().top-scrollY)/zoom()+'px'};
 let w=+read('thesis:masters:w',0)||1500,text=null,dead=false,tick,now=0,sel=null;
 const els=p.pg.map(([,a,b,photo],i)=>h('div',{class:'ms-page'+(photo?' photo':''),'data-n':i+1,style:`aspect-ratio:${a}/${b}`}));
 pages.append(...els);
 const nav=(d,l)=>{const q=sib[me+d];return h('a',{class:'ms-ib'+(q?'':' off'),href:q?url('p',q.id):null,'aria-label':l,title:q?q.t:null,'aria-disabled':q?null:'true'},d<0?'‹':'›')};
 const ib=(t,l,f)=>h('button',{type:'button',class:'ms-ib','aria-label':l,title:l,onclick:f},t);
 const state=h('div',{class:'ms-seg',role:'group','aria-label':'状态'},[['','未读'],['reading','在读'],['done','读完']].map(([k,t])=>h('button',{type:'button','data-k':k,onclick:()=>{put(p.id,x=>x.state=k);mark()}},t)));
 const mark=()=>state.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===(note(p.id).state||'')));
 const hide=v=>{root.classList.toggle('wide',v);save('thesis:masters:wide',v?1:0)};if(+read('thesis:masters:wide',0))root.classList.add('wide');
 root.classList.add('ms-read');
 root.append(h('header',{class:'ms-head'},h('a',{class:'ms-back',href:url('who',p.who)},'‹ '+S[p.who].name),h('div',{class:'ms-ttl'},h('h1',{title:p.t},p.t),h('small',{},[p.au!==S[p.who].name&&p.au,src(p)].filter(Boolean).join('　'))),state,h('div',{class:'ms-grp'},ib('−','缩小',()=>size(w/1.12)),pct,ib('+','放大',()=>size(w*1.12))),h('div',{class:'ms-grp'},ib('↑','上一页',()=>step(-1)),h('span',{class:'ms-num'},num,' / '+els.length),ib('↓','下一页',()=>step(1))),h('div',{class:'ms-grp'},nav(-1,'上一篇'),h('span',{class:'ms-num'},(me+1)+' / '+sib.length),nav(1,'下一篇')),h('button',{type:'button',class:'ms-ib ms-tog',onclick:()=>hide(!root.classList.contains('wide'))},'笔记')),h('div',{class:'ms-stage'},pages,map),side);
 const own=h('textarea',{class:'ms-own','aria-label':'笔记',placeholder:'笔记',oninput:e=>put(p.id,x=>x.text=e.target.value)});own.value=note(p.id).text||'';
 side.append(own,h('header',{},h('h2',{},'摘句'),cnt,h('button',{type:'button',onclick:()=>copy()},'复制')),cards);
 const fit=e=>{const t=e.querySelector('.ms-tl');if(t){const k=e.clientWidth/1000;t.style.height=e.clientHeight/k+'px';t.style.transform=`scale(${k})`}};
 const size=v=>{const f=(pages.scrollTop+pages.clientHeight/2)/pages.scrollHeight;w=Math.max(700,Math.min(3200,Math.round(v)));save('thesis:masters:w',w);pages.style.setProperty('--w',w+'px');pct.textContent=Math.round(w/15)+'%';pages.scrollTop=f*pages.scrollHeight-pages.clientHeight/2;els.forEach(fit);drop()};
 const paint=(e,fresh)=>{e.querySelectorAll('.ms-hl').forEach(x=>x.remove());for(const k of note(p.id).marks||[])if(k.page==e.dataset.n)(k.boxes||[]).forEach(([x,y,a,b],i)=>e.append(h('i',{class:'ms-hl'+(fresh===k.created?' new':''),'data-k':k.created,style:`${tone(k.tag)};--i:${i};left:${x}%;top:${y}%;width:${a}%;height:${b}%`})))};
 const ticks=()=>{const H=els.reduce((s,e)=>s+e.offsetHeight,0)||1;map.replaceChildren(...els.map((e,i)=>h('button',{type:'button','aria-label':'第 '+(i+1)+' 页',title:'第 '+(i+1)+' 页',class:i+1===now?'on':'',style:`flex:${e.offsetHeight/H}`,onclick:()=>go(i+1)},(note(p.id).marks||[]).filter(m=>m.page===i+1).map(m=>h('i',{style:`${tone(m.tag)};top:${m.boxes?.[0]?.[1]||0}%`})))))};
 async function show(e){if(e.dataset.on)return;e.dataset.on=1;const i=e.dataset.n-1;
  try{const b=await env.page(p.pg[i][0]);if(dead)return;const u=URL.createObjectURL(new Blob([b],{type:'image/webp'}));urls.push(u);const g=h('img',{alt:'第 '+(i+1)+' 页',draggable:'false',onload:()=>e.classList.add('ok')});g.src=u;e.prepend(g);
   const all=await(text||=env.text(p.tx));if(dead)return;const t=h('div',{class:'ms-tl'}),q=all[i].map(([x,y,a,b,s])=>{const n=h('span',{style:`left:${x}px;top:${y}px;font-size:${b}px`},s);t.append(n,h('br'));return[n,a]});e.append(t);
   q.map(([n,a])=>[n,a/(n.offsetWidth||1)]).forEach(([n,k])=>n.style.transform=`scaleX(${k})`);fit(e);paint(e);if(hit&&+at0===i+1){const k=hit;hit=0;go(i+1,k)}}catch(x){delete e.dataset.on;e.querySelector('img')?.remove();text=null;if(!dead)message('第 '+(i+1)+' 页没有取到')}}
 const flash=x=>{if(!x)return;x.classList.remove('flash');void x.offsetWidth;x.classList.add('flash')};
 const go=(n,k)=>{const e=els[n-1];if(!e)return;const f=k&&e.querySelector(`[data-k="${k}"]`);pages.scrollTo({top:f?e.offsetTop+f.offsetTop-pages.clientHeight*.3:e.offsetTop-20,behavior:calm()||Math.abs(e.offsetTop-pages.scrollTop)>pages.clientHeight*4?'instant':'smooth'});if(k)e.querySelectorAll(`[data-k="${k}"]`).forEach(flash)};
 let aim=0,when=0;const step=d=>{const t=Date.now();aim=Math.max(1,Math.min(els.length,(t-when<900?aim:now)+d));when=t;go(aim)};
 const seen=()=>{const y=pages.scrollTop+pages.clientHeight*.4;let n=els.findIndex(e=>e.offsetTop+e.offsetHeight>y)+1||els.length;if(n!==now){now=n;num.textContent=n;map.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i+1===n));clearTimeout(tick);tick=setTimeout(()=>{if(n!==(note(p.id).at||1)){put(p.id,x=>{x.at=n;if(n>1&&!x.state)x.state='reading'});mark()}},1500)}};
 const ob=new IntersectionObserver(x=>x.forEach(q=>q.isIntersecting&&show(q.target)),{root:pages,rootMargin:'1600px'}),ro=new ResizeObserver(()=>{tall();els.forEach(fit)});
 const drop=()=>{const x=pages.querySelector('.ms-pick');sel=null;if(x){x.classList.add('out');setTimeout(()=>x.remove(),calm()?0:140)}};
 const take=t=>{if(!sel)return;const {c,quote,boxes}=sel,n=Date.now();put(p.id,x=>{(x.marks=x.marks||[]).push({key:'m'+n,created:n,page:+c.dataset.n,quote,tag:t,note:'',boxes});x.state=x.state||'reading'});getSelection().removeAllRanges();drop();paint(c,n);mark();draw(n)};
 pages.onscroll=()=>requestAnimationFrame(()=>dead||seen());
 pages.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();size(w*(e.deltaY<0?1.08:.926))}},{passive:false});
 /* 划选：起止点都吸附到最近的一行，页边和栏间起划也不会乱跳 */
 const spot=(c,x,y)=>{let q=null,d=1e12,r;for(const n of c.querySelectorAll('.ms-tl span')){const b=n.getBoundingClientRect(),u=Math.max(b.left-x,0,x-b.right),v=Math.max(b.top-y,0,y-b.bottom)*2,z=u*u+v*v;if(z<d){d=z;q=n;r=b}}
  if(!q)return null;const t=q.firstChild,len=t.length;if(x<=r.left)return[t,0];if(x>=r.right)return[t,len];const k=document.caretRangeFromPoint(x,r.top+r.height/2);return k?.startContainer===t?[t,k.startOffset]:[t,Math.round((x-r.left)/r.width*len)]};
 const down=e=>{if(e.target.closest('.ms-pick'))return;drop();const c=e.target.closest('.ms-page');if(e.button||!c||e.detail>1)return;e.preventDefault();pages.focus({preventScroll:true});getSelection().removeAllRanges();const a=spot(c,e.clientX,e.clientY),x0=e.clientX,y0=e.clientY;let on=false,x=x0,y=y0,raf=0;
  const pull=()=>{raf=0;if(dead||!a)return;const b=pages.getBoundingClientRect(),v=y>b.bottom-24?14:y<b.top+24?-14:0;if(v)pages.scrollTop+=v;const z=spot(c,x,y);if(z)getSelection().setBaseAndExtent(...a,...z);if(v&&on)raf=requestAnimationFrame(pull)};
  const move=m=>{x=m.clientX;y=m.clientY;if(!on&&Math.hypot(x-x0,y-y0)<5)return;on=true;if(!raf)raf=requestAnimationFrame(pull)};
  const up=()=>{document.removeEventListener('mousemove',move);document.removeEventListener('mouseup',up);if(raf){cancelAnimationFrame(raf);pull()}on=false;cancelAnimationFrame(raf);offer(e)};
  document.addEventListener('mousemove',move);document.addEventListener('mouseup',up)};
 pages.onmousedown=down;pages.ondblclick=e=>{if(!e.target.closest('.ms-pick'))offer(e)};
 const offer=e=>{setTimeout(()=>{if(dead)return;const s=getSelection();
  if(!s.rangeCount||s.isCollapsed){const c=e.target.closest('.ms-page');if(!c)return;const f=[...c.querySelectorAll('.ms-hl')].find(x=>{const b=x.getBoundingClientRect();return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom});if(f){if(root.classList.contains('wide'))hide(false);const k=cards.querySelector(`[data-k="${f.dataset.k}"]`);k?.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});flash(k)}return}
  const r=s.getRangeAt(0),c=r.startContainer.parentElement?.closest('.ms-page');if(!c||!pages.contains(c))return;
  const boxes=[],parts=[],o=c.getBoundingClientRect();
  for(const q of c.querySelectorAll('.ms-tl span')){if(!r.intersectsNode(q))continue;const z=document.createRange();z.selectNodeContents(q);if(q.contains(r.startContainer))z.setStart(r.startContainer,r.startOffset);if(q.contains(r.endContainer))z.setEnd(r.endContainer,r.endOffset);const b=z.getBoundingClientRect();if(b.width>1){parts.push(z.toString().trim());boxes.push([(b.left-o.left)/o.width*100,(b.top-o.top)/o.height*100,b.width/o.width*100,b.height/o.height*100].map(v=>+v.toFixed(2)))}}
  const quote=parts.reduce((a,b)=>a+(/[\x21-\x7e]$/.test(a)&&/^[\x21-\x7e]/.test(b)?' ':'')+b,'');if(quote.length<2)return;
  pages.querySelector('.ms-pick')?.remove();sel={c,quote,boxes};const l=[...r.getClientRects()].filter(b=>b.width>1),b=l[l.length-1]||r.getBoundingClientRect(),a=pages.getBoundingClientRect(),k=zoom();
  const m=h('div',{class:'ms-pick'},TAGS.map((t,i)=>h('button',{type:'button',style:tone(t),onclick:()=>take(t)},h('i'),t,h('kbd',{},i+1))),h('button',{type:'button',onclick:()=>{navigator.clipboard.writeText(quote).then(()=>message('已复制'));drop()}},'复制'));pages.append(m);
  const y=(b.bottom-a.top)/k,low=y+m.offsetHeight+20>pages.clientHeight;m.style.left=Math.max(10,Math.min((b.right-a.left)/k+pages.scrollLeft-m.offsetWidth/2,pages.scrollLeft+pages.clientWidth-m.offsetWidth-10))+'px';m.style.top=(low?(b.top-a.top)/k-m.offsetHeight-12:y+12)+pages.scrollTop+'px'},0)};
 const keys=e=>{if(e.target.closest?.('input,textarea,select,[contenteditable],dialog')||e.altKey||e.metaKey||e.ctrlKey)return;const k=e.key;if(sel&&TAGS[k-1])take(TAGS[k-1]);else if(k==='Escape'){if(!sel)return;getSelection().removeAllRanges();drop()}else if(k==='ArrowRight')step(1);else if(k==='ArrowLeft')step(-1);else if(k==='+'||k==='=')size(w*1.12);else if(k==='-')size(w/1.12);else return;e.preventDefault()};
 const copy=()=>{const n=note(p.id),o=[`${p.au}：《${p.t}》，${src(p)}`];if(n.text)o.push(n.text);for(const k of sorted())o.push(`〔${k.tag}〕第 ${k.page} 页：${k.quote}${k.note?'\n'+k.note:''}`);navigator.clipboard.writeText(o.join('\n\n')).then(()=>message('已复制'))};
 const sorted=()=>[...(note(p.id).marks||[])].sort((a,b)=>a.page-b.page||(a.boxes?.[0]?.[0]>50)-(b.boxes?.[0]?.[0]>50)||(a.boxes?.[0]?.[1]||0)-(b.boxes?.[0]?.[1]||0));
 const edit=(k,f)=>put(p.id,x=>{const z=x.marks.find(q=>q.created===k.created);if(z)f(z)});
 const draw=fresh=>{const ms=sorted();cnt.textContent=ms.length||'';ticks();
  cards.replaceChildren(...ms.map(k=>{const t=h('textarea',{'aria-label':'批注',rows:1,placeholder:'批注',oninput:e=>edit(k,z=>z.note=e.target.value)});t.value=k.note||'';
   const c=h('article',{class:'ms-card'+(fresh===k.created?' new':''),'data-k':k.created,style:tone(k.tag)},h('header',{},h('select',{'aria-label':'类别',onchange:e=>{edit(k,z=>z.tag=e.target.value);paint(els[k.page-1]);draw()}},TAGS.map(t=>h('option',{value:t,selected:t===k.tag?'':null},t))),h('small',{},'第 '+k.page+' 页'),h('button',{type:'button',onclick:()=>{put(p.id,x=>x.marks=x.marks.filter(q=>q.created!==k.created));paint(els[k.page-1]);ticks();cnt.textContent=(note(p.id).marks||[]).length||'';const u=h('div',{class:'ms-undo'},h('button',{type:'button',onclick:()=>{put(p.id,x=>(x.marks=x.marks||[]).push(k));paint(els[k.page-1]);draw(k.created)}},'撤销删除'));c.replaceWith(u);setTimeout(()=>u.remove(),7000)}},'删除')),h('blockquote',{onclick:()=>go(k.page,k.created)},k.quote),t);return c}));
  if(fresh)cards.querySelector(`[data-k="${fresh}"]`)?.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})};
 requestAnimationFrame(()=>{if(dead)return;tall();size(w);const n=+at0||note(p.id).at||1;if(n>1)pages.scrollTop=els[n-1]?.offsetTop-20;els.forEach(e=>ob.observe(e));ro.observe(document.querySelector('.wb-head'));ro.observe(pages);seen();draw();pages.focus({preventScroll:true})});
 mark();addEventListener('resize',tall);addEventListener('keydown',keys);
 leave=()=>{dead=true;clearTimeout(tick);if(now&&now!==(note(p.id).at||1))put(p.id,x=>{x.at=now;if(now>1&&!x.state)x.state='reading'});ob.disconnect();ro.disconnect();removeEventListener('resize',tall);removeEventListener('keydown',keys);urls.forEach(u=>URL.revokeObjectURL(u))}}

return{
 close(){leave?.();leave=null},
 view(r){
  this.close();const[a,b,c,d]=r.seg,root=h('div',{class:'ms'});if(!env.ready()){root.append(h('div',{class:'ms-door'},btn('进入工作台',env.unlock)));return root}
  const go=()=>a==='p'&&P[b]?paper(root,P[b],+c||0,d):root.append(a==='same'?same(b):a==='cuts'?cuts():masters(a==='who'?b:''));
  if(D)go();else load().then(()=>{if(root.isConnected)go()},()=>{if(root.isConnected)root.append(h('div',{class:'ms-door'},btn('重新载入',env.again)))});
  return root}
}};
