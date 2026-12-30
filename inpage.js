/* 本篇检索：我的论文、名师论文在整篇正文里找；分页的文献在全部页的原文和中译里找。只读，不改动页面内容。 */
(()=>{
const h=(t,a={},...c)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(a))k.startsWith('on')?e.addEventListener(k.slice(2),v):v!=null&&v!==false&&e.setAttribute(k,v);e.append(...c.filter(x=>x!=null));return e};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const folds=new Map(),flat=c=>{let x=folds.get(c);if(x===undefined){x=c.normalize('NFKC').toLowerCase();if(/[\u00c0-\u024f]/.test(x))x=x.normalize('NFD').replace(/[\u0300-\u036f]/g,'');x=[...x][0]||c;x=window.T2S?.[x]||x;if(x.length!==c.length)x=c;folds.set(c,x)}return x};
const fold=s=>s.replace(/[^\u0000-@\[-`{-\u007f]/g,flat);
const esc=c=>c.replace(/[.*+?^${}()|[\]\\\/-]/g,'\\$&'),han=/[\u3400-\u9fff]/,latin=/[a-z\u00df-\u024f\u0370-\u052f]/;
// 换行、断词连字符、汉字间的空格都不挡着命中
function pattern(q){
 let out='',p='';
 for(const c of fold(q.trim())){
  if(/\s/.test(c)){if(!out.endsWith('\\s*'))out+='\\s*';p='';continue}
  if(p){if(han.test(p)||han.test(c))out+='\\s*';else if(latin.test(p)&&latin.test(c))out+='(?:[-\u00ad]\\s*\\n\\s*)?'}
  out+=/["“”„«»]/.test(c)?'["“”„«»]':/['‘’]/.test(c)?"['‘’]":/[-‐–—]/.test(c)?'[-‐–—]+':esc(c);p=c
 }
 return out?new RegExp(out,'g'):null
}
const hits=(s,re,max=2000)=>{const o=[];re.lastIndex=0;for(let m;(m=re.exec(s))&&o.length<max;){if(!m[0]){re.lastIndex++;continue}o.push([m.index,m.index+m[0].length])}return o};
const SKIP='.pp-fn,.pp-note,.pl-extra,.mp-pg,.mp-source,.pp-tools,button,script,style,[hidden]',BLOCK='p,h1,h2,h3,h4,h5,li,figcaption,td,th,blockquote,dt,dd,div,section,header,.line49';
function scan(root){ // 把可见文字连成一串，记住每段来自哪个文本节点
 const w=document.createTreeWalker(root,NodeFilter.SHOW_ALL,{acceptNode:n=>n.nodeType===1?(n.matches(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP):n.nodeType===3?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
 let s='',last=null;const at=[],node=[],split=!root.querySelector('.scanText');
 for(let n;n=w.nextNode();){const b=split?n.parentElement.closest(BLOCK):null;if(s)s+=split?(b!==last?'\u0000':''):'\n';last=b;at.push(s.length);node.push(n);s+=n.data}
 const spot=(i,end)=>{let a=0,b=at.length-1;while(a<b){const m=(a+b+1)>>1;(end?at[m]<i:at[m]<=i)?a=m:b=m-1}return[node[a],Math.min(node[a].length,Math.max(0,i-at[a]))]};
 return{s,text:fold(s),range(a,b){const r=document.createRange();r.setStart(...spot(a));r.setEnd(...spot(b,true));return r}}
}
const snip=(s,a,b)=>{const l=Math.max(0,a-16),clean=t=>t.replace(/[\s\u0000]+/g,' ');return[(l?'…':'')+clean(s.slice(l,a)),clean(s.slice(a,b)),clean(s.slice(b,b+44))]};
const canMark=!!(window.CSS&&CSS.highlights&&window.Highlight);
const views=new Map();let ctx=null,list=[],cur=-1,run=0,timer=0,watch=null,seek=false,texts=new WeakMap();
const input=h('input',{type:'search',placeholder:'检索本篇','aria-label':'检索本篇',autocomplete:'off',spellcheck:'false'});
const count=h('span',{class:'ip-n',role:'status'}),rows=h('ol',{class:'ip-list'});
const ico=d=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 16 16');s.setAttribute('aria-hidden','true');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',d);s.append(p);return s};
const up=h('button',{type:'button','aria-label':'上一处',title:'上一处（Shift+Enter）',onclick:()=>step(-1)},ico('M4 10l4-4 4 4')),down=h('button',{type:'button','aria-label':'下一处',title:'下一处（Enter）',onclick:()=>step(1)},ico('M4 6l4 4 4-4')),shut=h('button',{type:'button','aria-label':'关闭',title:'关闭（Esc）',onclick:()=>close()},ico('M4.5 4.5l7 7M11.5 4.5l-7 7'));
const box=h('section',{class:'ip',role:'search','aria-label':'检索本篇',hidden:true},h('div',{class:'ip-bar'},ico('M7 2.8a4.2 4.2 0 100 8.4 4.2 4.2 0 000-8.4zM10.2 10.2l3.2 3.2'),input,count,up,down,shut),rows);
const paint=(all=[],now=null)=>{if(!canMark)return;all.length?CSS.highlights.set('inpage',new Highlight(...all)):CSS.highlights.delete('inpage');if(now){const x=new Highlight(now);x.priority=2;CSS.highlights.set('inpage-now',x)}else CSS.highlights.delete('inpage-now')};
function show(range){
 let r=range.getBoundingClientRect();if(!r.width&&!r.height)return;
 let p=range.startContainer.parentElement;while(p&&p!==document.body&&!(p.scrollHeight>p.clientHeight+4&&/auto|scroll/.test(getComputedStyle(p).overflowY)))p=p.parentElement;
 const page=!p||p===document.body||p===document.documentElement,b=page?{top:0,bottom:innerHeight}:p.getBoundingClientRect(),far=r.top<b.top+90||r.bottom>b.bottom-60;
 const z=box.getBoundingClientRect(),under=r.right>z.left&&r.left<z.right;let goal=b.top+(b.bottom-b.top)*.38;if(under&&z.bottom+110<b.bottom)goal=Math.max(goal,z.bottom+36);
 if(far||under&&r.top<z.bottom&&r.bottom>z.top)(page?window:p).scrollBy({top:r.top-goal,behavior:calm()?'auto':'smooth'});
}
const place=()=>{const v=ctx?.root;if(!v)return;const bar=v.querySelector('.mp-bar,.rd-title')?.getBoundingClientRect(),head=document.querySelector('.wb-head')?.getBoundingClientRect();box.style.top=Math.max(12,Math.min(170,Math.max(bar?.bottom||0,head?.bottom||0)+10))+'px'};
const tally=()=>{count.textContent=input.value.trim()?list.length?(cur<0?'':cur+1+' / ')+list.length+(list.length>=2000?'+':''):'无':'';box.classList.toggle('none',!!input.value.trim()&&!list.length);up.disabled=down.disabled=!list.length};
function draw(){
 rows.replaceChildren();let from=0;
 const more=()=>{const f=document.createDocumentFragment();for(const x of list.slice(from,from+80)){const i=from++,[a,b,c]=x.snip;f.append(h('li',{},h('button',{type:'button','data-i':i,onclick:()=>pick(i)},x.tag?h('small',{},x.tag):null,h('span',{},a,h('mark',{},b),c))))}rows.append(f)};
 more();rows.onscroll=()=>{if(from<list.length&&rows.scrollTop+rows.clientHeight>rows.scrollHeight-200)more()};rows.more=i=>{while(from<=i&&from<list.length)more()};rows.scrollTop=0
}
const mark=()=>{rows.more?.(cur);rows.querySelector('[aria-current]')?.removeAttribute('aria-current');const b=rows.querySelector('[data-i="'+cur+'"]');if(b){b.setAttribute('aria-current','true');const t=b.offsetTop,z=rows.scrollTop;if(t<z||t+b.offsetHeight>z+rows.clientHeight)rows.scrollTo({top:t-rows.clientHeight/3,behavior:calm()?'auto':'smooth'})}tally()};
// 分页的文献：当前页里能看见的命中都标出来，选中的那一处加深
function here(move=false){
 if(!ctx?.pages||box.hidden)return;const re=pattern(input.value);if(!re)return paint();
 const all=[];let now=null;const x=list[cur];
 for(const[side,sel]of[['text','.read-source'],['zh','.read-side']]){const el=ctx.root.querySelector(sel);if(!el)continue;const t=scan(el),rs=hits(t.text,re).map(z=>t.range(...z));all.push(...rs);if(x&&x.page===ctx.page&&x.side===side)now=rs[Math.min(x.nth,rs.length-1)]||null}
 paint(all,now);if(now&&(move||seek)){seek=false;show(now)}
}
function pick(i){
 cur=i;const x=list[i];mark();
 if(!ctx.pages){const r=x.range();paint(list.map(y=>y.range()),r);show(r);return}
 seek=true;
 if(x.page!==ctx.page){ctx.go(x.page);return}
 if(x.side==='zh'){const t=[...ctx.root.querySelectorAll('.side-tabs button')].find(b=>/^\s*中译/.test(b.textContent));if(t&&t.getAttribute('aria-selected')!=='true'&&!t.classList.contains('on'))t.click()}
 requestAnimationFrame(()=>here(true))
}
const step=d=>{if(!list.length)return;if(!ctx.pages)find(true);if(list.length)pick(cur<0?(d>0?0:list.length-1):(cur+d+list.length)%list.length)};
async function find(keep=false){
 const id=++run,q=input.value.trim(),re=q&&(han.test(q)||q.length>1)?pattern(q):null,mine=ctx;
 if(!re){list=[];cur=-1;rows.replaceChildren();paint();tally();return}
 let out=[];
 if(!ctx.pages){
  const el=ctx.text();if(!el)return;const t=scan(el);
  out=hits(t.text,re).map(([a,b])=>{const r=t.range(a,b);return{range:()=>r,snip:snip(t.s,a,b),tag:''}});
  if(ctx.tag)for(const x of out)x.tag=ctx.tag(x.range())
 }else{
  let a;box.classList.add('busy');try{a=await(mine.data||=mine.load())}catch{mine.data=null;if(id===run){box.classList.remove('busy');count.textContent='没读到'}return}
  if(id!==run||mine!==ctx&&mine.id!==ctx?.id)return;box.classList.remove('busy');
  for(const p of a.pages||[]){
   if(p.page<mine.min||p.page>mine.max)continue;let t=texts.get(p);if(!t||t.a!==p.text||t.b!==p.zh)texts.set(p,t={a:p.text,b:p.zh,text:fold(p.text||''),zh:p.zh&&p.zh!==p.text?fold(p.zh):''});
   for(const side of['text','zh'])if(t[side])hits(t[side],re).forEach(([x,y],nth)=>out.push({page:p.page,side,nth,snip:snip(side==='zh'?p.zh:p.text,x,y),tag:mine.label(p.page)}));
   if(out.length>=2000)break
  }
  out.sort((x,y)=>x.page-y.page)
 }
 const was=keep?cur:-1;list=out;
 if(keep){cur=Math.min(was,list.length-1)}else{cur=-1;draw()}
 tally();
 if(!ctx.pages){if(!keep)paint(list.map(y=>y.range()))}else here()
}
function adopt(v){
 watch?.disconnect();ctx=v;place();
 if(v.pages){let t=0;watch=new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>ctx===v&&here(),90)});watch.observe(v.root,{childList:true,subtree:true})}
}
function open(v){
 const same=ctx?.id===v.id;if(!same){list=[];cur=-1;rows.replaceChildren();input.value='';paint()}
 adopt(v);if(!box.isConnected)document.body.append(box);
 const sel=String(getSelection?.()||'').trim();if(sel&&sel.length<=40&&!/\n/.test(sel))input.value=sel;
 box.classList.remove('out');box.classList.toggle('paged',!!v.pages);box.hidden=false;place();input.focus({preventScroll:true});input.select();if(input.value)find(same&&!sel)
 else tally()
}
function close(){if(box.hidden)return;run++;watch?.disconnect();paint();box.classList.add('out');const end=()=>{if(box.classList.contains('out')){box.hidden=true;box.classList.remove('out','busy')}};calm()?end():setTimeout(end,150)}
input.addEventListener('input',e=>{if(e.isComposing)return;clearTimeout(timer);timer=setTimeout(()=>find(),ctx?.pages?160:70)});
input.addEventListener('compositionend',()=>{clearTimeout(timer);timer=setTimeout(()=>find(),60)});
box.addEventListener('keydown',e=>{e.stopPropagation();if(e.isComposing)return;if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='Enter'&&e.target===input){e.preventDefault();clearTimeout(timer);const go=()=>step(e.shiftKey?-1:1);cur<0?Promise.resolve(find()).then(go):go()}});
const live=()=>{for(const[root,v]of views){if(!root.isConnected)continue;if(root.getClientRects().length)return v}return null};
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||e.key.toLowerCase()!=='f'||document.querySelector('dialog[open]')||document.activeElement===input)return;const v=live();if(v){e.preventDefault();open(v)}});
addEventListener('hashchange',()=>{if(!box.hidden&&location.hash.split('?')[0].replace(/^#\/paper\/.*/,'#/paper')!==ctx?.at)close()});
addEventListener('resize',place,{passive:true});addEventListener('scroll',()=>{if(!box.hidden)place()},{passive:true});
window.WorkbenchInpage={
 // v：root 阅读页；整篇的给 text()，分页的给 pages、page、load、label、go、min、max；at 是这篇的地址开头
 button(v,cls=''){for(const k of views.keys())if(!k.isConnected&&k!==v.root&&!v.keep)views.delete(k);views.set(v.root,v);
  if(!box.hidden&&ctx?.id===v.id&&v.pages){if(ctx.data)v.data=ctx.data;adopt(v);setTimeout(()=>ctx===v&&here(),120)}
  return h('button',{type:'button',class:'ip-btn '+(cls||'wb-ghost'),title:'检索本篇（Ctrl+F）',onclick:()=>{views.set(v.root,v);!box.hidden&&ctx===v?close():open(v)}},'检索')},
 pattern,fold,hits,scan
}
})();
