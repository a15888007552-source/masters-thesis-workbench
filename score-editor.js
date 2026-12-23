// Coordinates are source pixels, independent of page fit, page skew and inserted voice rows.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function svg(tag,attrs={},text){
 const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 if(text!==undefined)e.textContent=text;
 return e
}
const css=`
.scoreTools28:not([hidden]){display:flex;align-items:center;gap:4px;flex-wrap:wrap;position:sticky;top:36px;z-index:5;background:var(--db-bg);padding:3px 0 6px;font:13px/1.4 system-ui}
.scoreTools28 small{flex:1 0 100%;font-size:12px;color:var(--db-muted)}
.scoreTools28 button,.scoreModal28 button,.scoreModal28 select{font:14px/1.45 system-ui;padding:4px 9px;border:1px solid var(--db-line-2);border-radius:5px;color:inherit;background:transparent;cursor:pointer}
.scoreTools28 button:disabled{opacity:.42;cursor:default}
.scoreTools28 button[aria-pressed=true],.scoreViews1918 button[aria-pressed=true],.scoreModal28 button.primary{color:#fff8ed!important;background:#934228!important;border-color:#934228}
.scoreSheet1918 .scoreStrip1918{cursor:crosshair;touch-action:pinch-zoom}
.scoreSheet1918 [data-noted]{cursor:pointer}
.scoreSheet1918[data-tool]{user-select:none;touch-action:none;cursor:crosshair}
.scoreSheet1918[data-tool] [data-copy]{pointer-events:auto;cursor:text;outline:1px dashed #b2775088}
.scoreSheet1918[data-tool] [data-copy]:hover{background:#d1ae7455}
.scoreSheet1918 .pin28{position:absolute;display:block;padding:0;min-width:0;min-height:0;z-index:3;border:1px solid #ad562e;border-radius:2px;background:#e39d382e;cursor:pointer}
.pin28:after{content:'';position:absolute;left:-4px;top:-4px;width:7px;height:7px;border-radius:50%;background:#ad562e}
.scoreSheet1918[data-tool] .pin28{pointer-events:none}
.scoreSheet1918 .box28{position:absolute;background:#aa653420;outline:1px solid #a44921;pointer-events:none;z-index:4}
.scoreModal28{width:min(610px,96vw);max-width:96vw;max-height:94dvh;overflow:auto;box-sizing:border-box;border:1px solid var(--db-line-2);background:var(--db-bg,#f6f1e8);color:var(--db-ink,#352d24);padding:18px 22px;border-radius:12px;box-shadow:0 14px 62px #20180f38;font:14px/1.5 system-ui}
.scoreModal28::backdrop{background:#21190e55}
.scoreModal28 h3{margin:0 0 8px;font:600 19px/1.5 system-ui}
.scoreModal28 label,.scoreModal28 footer,.scoreModal28 section{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.scoreModal28 section{margin:8px 0;gap:10px}
.scoreModal28 label{font-size:13px}
.scoreModal28 input:not([type=checkbox]),.scoreModal28 textarea{padding:7px 8px;flex:1;min-width:0;box-sizing:border-box;font:16px/1.6 system-ui;border:1px solid var(--db-line-2);background:transparent;color:inherit;border-radius:5px}
.scoreModal28 textarea{width:100%;display:block}
.scoreModal28 footer{margin-top:13px;justify-content:flex-end}
.scoreModal28 footer span{margin-right:auto;color:var(--db-muted);font-size:12px}
.scoreModal28 small{font:13px/1.55 system-ui;display:block;color:var(--db-muted)}
.scoreModal28 svg{width:100%;display:block;touch-action:none;background:var(--db-bg-2);cursor:crosshair;margin:5px 0}
.scoreModal28 button:hover,.scoreTools28 button:hover{border-color:#b96537}
.scoreModal28 button.drop{color:var(--db-clay-ink,#9e4526)}
@media(max-width:600px){.scoreModal28{padding:12px}.scoreModal28 section{gap:5px}.scoreViews1918{gap:1px}.scoreTools28 button{padding:3px 6px}}
`;
export function mount({sheet,edit,annotate,tools,print,pg,h,btn,schedule,data,importCurrent,save,notes,writeNote,openNote,canNext,previous,resuming,pageJoin}){
 if(!document.getElementById('scoreEdit28'))document.head.append(h('style',{id:'scoreEdit28'},css));
 const {W,H,ink}=print, strips=[...sheet.querySelectorAll('.scoreStrip1918')];
 const texts=[...sheet.querySelectorAll('.scoreVoice1918>span,.scoreVoice1918>b,.scoreInk1918:not(.verse),.scorePart1918,.scoreDirections1918>div,.scoreTerms1918>span,.scoreTempo1918')];
 const originals=texts.map((el,i)=>{
  el.dataset.copy=i;
  return {text:el.textContent,children:[...el.childNodes],style:el.style.cssText}
 });
 const pixel=(x,y)=>ink[Math.round(y)*W+Math.round(x)]||0;
 const pos=(e,el)=>{
  const svgEl=el.closest('svg')||el.querySelector('svg.print1918');
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svgEl.getScreenCTM().inverse());
  return el===svgEl?[p.x,p.y]:[Math.round(p.x/8),Math.round(p.y/8)+Number(el.dataset.start)]
 };
 function rect(box,x,y,w,h){
  const start=+box.dataset.start,range=+box.dataset.end-start;
  return 'left:'+x/W*100+'%;top:'+(y-start)/range*100+'%;width:'+w/W*100+'%;height:'+h/range*100+'%'
 }
 function pin(box,n,x,y,w,h){
  box.append(btn('',()=>openNote(n),{class:'pin28',title:n.part.quote||'打开谱面笔记','aria-label':'打开谱面笔记',style:rect(box,x,y,w,h)}))
 }
 for(const item of notes){
  const n=item.part;
  if(n.scoreCopy!=null&&texts[n.scoreCopy]){
   const el=texts[n.scoreCopy];el.style.boxShadow='inset 0 -1px #ae5c26';
   el.dataset.noted='1';continue
  }
  for(const [x,y,w,height] of n.boxes)for(const box of strips){
   const top=Math.max(+box.dataset.start,y*H/100),bottom=Math.min(+box.dataset.end,(y+height)*H/100);
   if(top<bottom)pin(box,item,x*W/100,top,w*W/100,bottom-top)
  }
 }
 let rows=data||[],tool='',dialog=null,busy=false;
 const past=[],future=[],status=h('small',{'aria-live':'polite'}),undo=btn('撤销',()=>commit(past.at(-1),-1)),redo=btn('重做',()=>commit(future.at(-1),1));
 const actions=['歌词','标记'].map(t=>btn(t,()=>mode(t)));
 function mode(t){
  tool=t;tools.hidden=!t;tools.replaceChildren();
  if(t)sheet.dataset.tool=t;else delete sheet.dataset.tool;
  const writing=t==='笔记';
  edit.setAttribute('aria-pressed',String(!!t&&!writing));annotate.setAttribute('aria-pressed',String(writing));
  edit.textContent=t&&!writing?'完成编辑':'编辑谱面';annotate.textContent=writing?'退出笔记':'谱面笔记';
  if(t&&!writing){
   for(const b of actions)b.setAttribute('aria-pressed',String(b.textContent===t));
   tools.append(...actions,undo,redo,btn('修改记录',historyList))
  }
  status.textContent=writing?'点歌词或音符，也可拖框选一段。笔记会出现在「笔记」列表里。':
   t==='歌词'?'点中文修改歌词，点空白添加，拖框替换印刷唱词。':'点文字修改，点空白添加，拖框替换原有记号。';
  tools.append(status);tools.style.top=tools.previousElementSibling.offsetHeight+'px';schedule()
 }
 edit.disabled=annotate.disabled=false;
 edit.onclick=()=>mode(tool&&tool!=='笔记'?'':'歌词');
 annotate.onclick=()=>mode(tool==='笔记'?'':'笔记');
 async function commit(next,dir=0){
  if(!next||busy)return;
  busy=true;
  try{
   const old=await importCurrent();
   if(JSON.stringify(old)!==JSON.stringify(rows))throw Error('changed');
   await save(next);
   if(dir<0){future.push(rows);past.pop()}
   else{past.push(rows);if(dir>0)future.pop();else future.length=0}
   rows=next;render();dialog?.close();status.textContent='已保存在此浏览器 · 本页 '+rows.length+' 处修改'
  }catch(e){
   const msg=e.message==='changed'?'此页已在其他窗口修改，请刷新后重试。':'未能保存，请检查浏览器存储空间。';
   if(dialog?.open)dialog.querySelector('footer span').textContent=msg;
   else status.textContent=msg
  }finally{busy=false}
 }
 function modal(title){
  dialog?.close();const d=h('dialog',{class:'scoreModal28','aria-label':title},h('h3',{},title));
  d.onclose=()=>{d.remove();if(dialog===d)dialog=null};document.body.append(d);dialog=d;
  return d
 }
 function buttons(d,old,r,erase=false){
  const remove=()=>rows.filter(item=>item!==old);
  const keep=()=>commit([...remove(),r]);
  const f=h('footer',{},h('span',{},'仅保存在此浏览器'),old?btn('还原',()=>commit(remove())):null,
   erase?btn('删除符号',()=>r.cut?commit([...remove(),{...r,deleted:true}]):commit(remove()),{class:'drop'}):null,
   btn('取消',()=>d.close()),btn('保存',keep,{class:'primary'}));
  d.append(f);d.showModal()
 }
 function historyList(){
  const d=modal('本页修改 · '+rows.length+' 处');
  rows.forEach((r,i)=>d.append(h('section',{},btn((i+1)+'　'+(r.deleted?'已删除 · ':'')+r.type+'　'+(r.text||'').slice(0,28),()=>r.index!=null?editText(r.index):graphic(r.x,r.y,r)))));
  d.append(h('footer',{},btn('关闭',()=>d.close())));d.showModal()
 }
 function editText(i){
  const old=rows.find(x=>x.index===i),el=texts[i];
  const type=el.closest('.scoreVoice1918')?'歌词':'标记';
  const r={index:i,type,text:old?.text??originals[i].text};
  const d=modal('修改'+type),input=h('textarea',{rows:3,'aria-label':type,oninput:e=>r.text=e.target.value});
  input.value=r.text;d.append(input,h('small',{},'原文　'+originals[i].text));buttons(d,old,r);
  input.focus();input.select()
 }


 // Locate five nearly parallel rules, snap single-note selections to nearby ink.
 function staff(x,y){
  const density=[];
  for(let j=y-78;j<=y+78;j++){
   let v=0;for(let i=x-44;i<=x+44;i++)if(pixel(i,j)>80)v++;
   density[j]=v
  }
  let best=-1,top=y-18,unit=9;
  for(let i=y-55;i<=y+20;i++)for(let u=7;u<=12;u+=.25){
   let score=-Math.abs(i+2*u-y)*1.1;
   for(let k=0;k<5;k++){
    const t=Math.round(i+k*u);
    score+=Math.max(density[t]||0,(density[t-1]||0)*.8,(density[t+1]||0)*.8)
   }
   if(score>best){best=score;top=i;unit=u}
  }
  return {unit,top,lines:best>135?Array.from({length:5},(_,k)=>Math.round(top+k*unit)+.5):[]}
 }
 function detect(x,y){
  let best=0,cx=x,cy=y;
  for(let j=y-9;j<=y+9;j++)for(let i=x-9;i<=x+9;i++){
   let n=0;
   for(let a=-5;a<=5;a++)for(let b=-3;b<=3;b++)if(a*a/30+(b+.28*a)**2/15<1&&pixel(i+a,j+b)>105)n++;
   const score=n-1.9*Math.hypot(i-x,j-y);
   if(score>best){best=score;cx=i;cy=j}
  }
  if(best<32)return {x,y};
  return {x:cx,y:cy}
 }
 function symbol(r){
  const g=svg('g',{'data-symbol':r.type});
  if(r.deleted)return g;
  const {x,y}=r;
  const path=(v,width=1.5)=>g.append(svg('path',{d:v,stroke:'currentColor','stroke-width':width,fill:'none'}));
  {
   if(r.type==='标记'&&r.text==='𝄐'){
    path('M'+(x-12)+' '+(y+3)+'a12 12 0 0 1 24 0',2.1);
    g.append(svg('circle',{cx:x,cy:y+1,r:2.6,fill:'currentColor'}))
   }else if(r.type==='标记'&&(r.text==='渐强'||r.text==='渐弱')){
    const s=r.text==='渐强'?1:-1;path('M'+(x+24*s)+' '+(y-5)+'L'+(x-24*s)+' '+y+'L'+(x+24*s)+' '+(y+5))
   }else g.append(svg('text',{x,y:y+r.size*.32,'font-size':r.size,'text-anchor':'middle','font-family':'Times New Roman, SimSun, serif','font-style':r.type==='标记'?'italic':'normal','font-weight':r.type==='标记'?700:500,fill:'currentColor'},r.text));
   return g
  }
 }
 function paint(root,items,id,active=false){
  const mask=svg('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:W,height:H});
  mask.append(svg('rect',{width:W,height:H,fill:'white'}));
  const layer=svg('g',{'data-editor':'1'});
  layer.append(mask);
  for(const r of items){
   if(r.cut){
    const [x,y,width,height]=r.cut;
    mask.append(svg('rect',{x,y,width,height,fill:'black'}));
    for(const j of r.lines)if(j>=y&&j<=y+height)layer.append(svg('path',{d:'M'+x+' '+j+'h'+width,stroke:'currentColor','stroke-width':1.15}))
   }
   layer.append(symbol(r));
   if(active&&r.cut){
    const [x,y,width,height]=r.cut;
    layer.append(svg('rect',{x,y,width,height,fill:'none',stroke:'#b46237','stroke-width':.6,'stroke-dasharray':'2 1'}))
   }
  }
  root.append(layer);return 'url(#'+id+')'
 }
 function render(){
  undo.disabled=!past.length;redo.disabled=!future.length;
  for(const [index,el] of texts.entries()){
   const r=rows.find(v=>v.index===index),orig=originals[index];
   el.style.cssText=orig.style;
   if(!r)el.replaceChildren(...orig.children);
   else{
    el.textContent=r.text||'　';
    if(el.closest('.scoreInk1918.verse')){
     el.style.letterSpacing='0';el.style.fontSize=Math.min(1.76,29/Math.max(1,Array.from(r.text).length))+'cqw';
     el.replaceChildren(...Array.from(r.text||'　',ch=>h('span',{},ch)))
    }
   }
   if(el.dataset.noted)el.style.boxShadow='inset 0 -2px #ae5c26'
  }
  for(const box of strips){
   const start=+box.dataset.start,end=+box.dataset.end,root=box.querySelector('svg');
   root.querySelectorAll('[data-root]').forEach(el=>el.remove());
   const items=rows.filter(r=>r.index==null&&r.anchor>=start&&r.anchor<end);
   const src=[...root.querySelectorAll(':scope>path')];
   for(const el of src)el.removeAttribute('mask');
   if(!items.length)continue;
   const layer=svg('g',{transform:'scale(8) translate(0 '+(-start)+')','data-root':'1'});
   const id='cuts28-'+pg+'-'+start;
   paint(layer,items,id);
   // The traced path uses eighth pixels. Apply the mask in the same coordinate system.
   const mask=layer.querySelector('mask');
   mask.setAttribute('width',W*8);mask.setAttribute('height',(end-start)*8);
   const scale=svg('g',{transform:layer.getAttribute('transform')});
   scale.append(...mask.children);mask.append(scale);
   src[0].setAttribute('mask','url(#'+id+')');root.append(layer)
  }
  schedule()
 }
 function graphic(x,y,old=null,box=null){
  const type=old?.type||tool;
  const r=old?structuredClone(old):{x,y,cut:box,...staff(x,y),anchor:y,type,text:type==='歌词'?'':'p',size:type==='歌词'?18:21};
  r.deleted=false;
  x=Math.round(x);y=Math.round(y);
  const d=modal((old?'修改':'编辑')+type),lens=svg('svg',{viewBox:[x-126,y-49,252,98].join(' '),'aria-label':'局部放大校准'});
  const hint=h('small',{},'点图调整位置，拖框替换印刷内容。橙框以外的原谱保留。');
  const info=h('small',{}),controls=h('section',{}),offset=h('section',{}),extra=h('section',{});
  const label=(name,el)=>h('label',{},name,el);
  function select(name,options,prop){
   const el=h('select',{'aria-label':name,onchange:()=>{r[prop]=typeof r[prop]==='number'?+el.value:el.value;preview()}},
    options.map(([v,t])=>h('option',{value:String(v),selected:v===r[prop]},t)));
   controls.append(label(name,el));return el
  }
  const base=svg('g',{fill:'currentColor'});
  // Copy just the local ink into the preview, avoiding a second full-page trace.
  let outline='';
  for(let j=y-49;j<=y+49;j++){
   for(let i=x-126;i<x+126;){
    if(i<0||i>=W||pixel(i,j)<93){i++;continue}
    const start=i++;while(i<x+126&&i<W&&pixel(i,j)>=93)i++;
    outline+='M'+start+' '+j+'h'+(i-start)+'v1H'+start+'Z'
   }
  }
  base.append(svg('path',{d:outline}));
  let field,compare=false;
  function preview(){
   lens.replaceChildren(base);
   if(compare)base.removeAttribute('mask');
   else base.setAttribute('mask',paint(lens,[r],'zoom-cut28',true));

  }
  const shift=(dx,dy)=>{r.x+=dx;r.y+=dy;preview()};
  {
   field=h('input',{'aria-label':type,value:r.text,oninput:()=>{r.text=field.value;preview()}});
   controls.append(field);select('字号',[13,16,18,21,24,28,32].map(x=>[x,x]),'size');
   if(type==='标记')for(const t of ['pp','p','mp','mf','f','ff','sfz','渐强','渐弱','𝄐'])extra.append(btn(t,()=>{field.value=r.text=t;preview()}))
  }
  for(const [s,a,b] of [['←',-1,0],['→',1,0],['↑',0,-1],['↓',0,1]])offset.append(btn(s,()=>shift(a,b)));
  offset.append(btn('看原谱',e=>{compare=!compare;e.currentTarget.textContent=compare?'看修改':'看原谱';preview()}));
  offset.append(btn('保留原符号',()=>{r.cut=null;preview()}));
  let start;
  lens.onpointerdown=e=>{e.preventDefault();lens.setPointerCapture(e.pointerId);start=pos(e,lens)};
  lens.onpointermove=e=>{
   if(!start)return;
   const [u,v]=pos(e,lens),[a,b]=start;
   if(Math.hypot(u-a,v-b)>3){r.cut=[Math.min(a,u),Math.min(b,v),Math.abs(a-u),Math.abs(b-v)];preview()}
  };
  lens.onpointercancel=()=>start=null;
  lens.onpointerup=e=>{
   if(!start)return;
   const [u,v]=pos(e,lens);
   if(Math.hypot(u-start[0],v-start[1])<=3){
    const pick={x:u,y:v};
    Object.assign(r,pick,staff(Math.round(pick.x),Math.round(pick.y)))
   }
   start=null;preview()
  };
  d.append(hint,lens,info,controls,extra,offset);preview();buttons(d,old,r,true);
  if(field){field.focus();field.select()}
 }

 function quickNote(x,y,area,extra={}){
  function single(a,b){
   const head=detect(Math.round(a),Math.round(b));
   return [clamp(head.x-9,0,W-18),clamp(head.y-8,0,H-16),18,16]
  }
  let selection=area||single(x,y);
  const [left,top,width,height]=selection;
  const vw=Math.min(W,Math.max(205,width+64,(height+52)*2.65)),vh=Math.min(H,Math.max(vw/2.65,height+52));
  const x0=clamp(Math.round(left+width/2-vw/2),0,W-vw),y0=clamp(Math.round(top+height/2-vh/2),0,H-vh);
  const d=modal('谱面笔记　·　印页 '+(pg-7)),preview=svg('svg',{viewBox:[x0,y0,vw,vh].join(' '),'aria-label':'选中的谱面'});
  preview.style.maxHeight='32dvh';
  // Reuse the exact, cleaned source contours in the enlarged view.
  for(const box of strips){
   const start=+box.dataset.start,end=+box.dataset.end;
   if(end<=y0||start>=y0+vh)continue;
   const path=box.querySelector('.print1918 > path');
   if(!path.id)path.id='preview28-'+pg+'-'+start;
   preview.append(svg('use',{href:'#'+path.id,transform:'translate(0 '+start+') scale(.125)',fill:'currentColor'}))
  }
  const focus=svg('rect',{fill:'#cf873d','fill-opacity':.22,stroke:'#b04e24','stroke-width':1,'vector-effect':'non-scaling-stroke'});
  preview.append(focus);
  function updateBox(){
   ['x','y','width','height'].forEach((k,i)=>focus.setAttribute(k,selection[i]))
  }
  updateBox();
  const field=h('textarea',{'aria-label':'笔记正文',placeholder:'写下这处谱例的笔记…',rows:3});
  if(extra.quote)d.append(h('p',{},extra.quote));
  else{
   d.append(preview,h('small',{},'点放大图可重选音符，拖动可框选一段。'));
   let start;
   preview.onpointerdown=e=>{e.preventDefault();preview.setPointerCapture(e.pointerId);start=pos(e,preview)};
   preview.onpointermove=e=>{
    if(!start)return;
    const [u,v]=pos(e,preview),a=clamp(u,0,W),b=clamp(v,0,H);
    selection=[Math.min(a,start[0]),Math.min(b,start[1]),Math.abs(a-start[0]),Math.abs(b-start[1])];updateBox()
   };
   preview.onpointercancel=()=>start=null;
   preview.onpointerup=e=>{
    if(!start)return;
    const [a,b]=pos(e,preview);
    if(Math.hypot(a-start[0],b-start[1])<3||selection[2]<2||selection[3]<2)selection=single(a,b);
    start=null;updateBox();field.focus()
   }
  }
  const info=h('span',{},'Ctrl + Enter 保存');
  function submit(full){
   if(!field.value.trim()&&!full){info.textContent='请先填写笔记';field.focus();return}
   const [a,b,w,z]=selection;
   if(writeNote({...extra,boxes:[[100*a/W,100*b/H,100*w/W,100*z/H]]},field.value.trim(),full))d.close();
   else info.textContent='保存失败，请保留正文后重试'
  }
  function connect(forward){
   const [a,b,w,z]=selection;
   const mark={...extra,boxes:[[100*a/W,100*b/H,100*w/W,100*z/H]]};
   const result=pageJoin(mark,field.value.trim(),forward,!forward||resuming?previous:null);
   if(result==='choosing')return;
   if(result)d.close();
   else info.textContent='接页失败，正文已保留，请重试'
  }
  if(resuming){field.placeholder='续写同一条笔记，也可以留空只接谱例';info.textContent='Ctrl + Enter 接上页'}
  field.onkeydown=e=>{if(!e.isComposing&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();resuming?connect(false):submit(false)}};
  d.append(field,h('footer',{},info,btn('取消',()=>d.close()),previous?btn('接上页',()=>connect(false),{class:resuming?'primary':'',title:'接到上一页的笔记'}):null,
   canNext?btn('接下页',()=>connect(true),{title:'保存本页选区，到下一页继续'}):null,
   btn('完整编辑',()=>submit(true)),btn(resuming?'另存笔记':'保存笔记',()=>submit(false),{class:resuming?'':'primary'})));
  d.showModal();field.focus()
 }

 function annotateText(index){
  const el=texts[index],box=el.closest('.scoreStrip1918')||el.closest('.scoreVerse1918')?.previousElementSibling;
  const sr=sheet.getBoundingClientRect(),b=el.getBoundingClientRect();
  const x=clamp(100*(b.left-sr.left)/sr.width,0,98),w=Math.min(100-x,100*b.width/sr.width);
  const y=box?.contains(el)?pos({clientX:b.left+b.width/2,clientY:b.top+b.height/2},box)[1]:Number(box?.dataset.end||H*(b.top-sr.top)/sr.height);
  quickNote(Math.round((x+w/2)*W/100),Math.round(y),[x*W/100,clamp(y-12,0,H-26),w*W/100,26],{scoreCopy:index,quote:el.textContent})
 }
 let drag;
 function down(e){
  if(e.button!==0||e.target.closest('.pin28'))return;
  const el=e.target.closest('[data-copy]');
  if(el){
   if(!tool)return;
   e.preventDefault();const i=+el.dataset.copy;
   if(tool==='笔记')annotateText(i);else editText(i);
   return
  }
  const box=e.target.closest('.scoreStrip1918');if(!box)return;
  e.preventDefault();sheet.setPointerCapture(e.pointerId);
  const [x,y]=pos(e,box),marquee=h('span',{class:'box28'});box.append(marquee);
  drag={x,y,box,marquee}
 }
 function update(e){
  if(!drag)return;
  const {x,y,box,marquee}=drag,[a,b]=pos(e,box);
  const u=clamp(a,0,W),v=clamp(b,0,H);
  const region=[Math.min(u,x),Math.min(v,y),Math.abs(u-x),Math.abs(v-y)];
  marquee.style.cssText=rect(box,...region);
  return region
 }
 function cancel(){drag?.marquee.remove();drag=null}
 function up(e){
  if(!drag)return;
  const {x,y}=drag,region=update(e);cancel();
  const area=region[2]>6&&region[3]>6?region:null;
  if(!tool||tool==='笔记'){
   quickNote(x,y,area);return
  }
  const near=rows.filter(r=>r.index==null&&!r.deleted).sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0];
  if(!area&&near&&Math.hypot(x-near.x,y-near.y)<13)graphic(Math.round(near.x),Math.round(near.y),near);
  else if(area)graphic(Math.round(area[0]+area[2]/2),Math.round(area[1]+area[3]/2),null,area);
  else graphic(x,y)
 }
 function click(e){
  const el=e.target.closest('[data-copy]');
  if(tool||el?.dataset.noted){
   e.stopImmediatePropagation();e.preventDefault();
   if(!tool)openNote(notes.find(n=>n.part.scoreCopy===+el.dataset.copy))
  }
 }
 sheet.addEventListener('click',click,true);
 sheet.addEventListener('pointerdown',down);
 sheet.addEventListener('pointermove',update);
 sheet.addEventListener('pointerup',up);
 sheet.addEventListener('pointercancel',cancel);
 sheet.addEventListener('scorepan29',cancel);
 sheet.title='点音符写笔记 · 拖框选一段 · Ctrl + 滚轮缩放 · 按住滚轮移动';
 render();
 return ()=>{dialog?.close();cancel()}
}
