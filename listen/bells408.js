// Rectangles measured on the three published paper figures. No inferred music or performance clock.
const works=[
 {name:'乐队的钟声',where:'序曲 · 第 1—19 小节',hint:'图题标作第 1—19 小节。原图有两行，按可见的 13 个区间定位。',w:3039,h:1417,
  rows:[[40,687,[310,570,816,1064,1389,1730,2040,2410,2996]],[690,1410,[125,635,1269,1792,2397,2996]]]},
 {name:'人声的钟声',where:'序曲 · 第 120—123 小节',hint:'看四个声部如何错开进入，比较人声与乐队的钟声。',start:120,w:3039,h:1232,
  rows:[[10,1220,[163,952,1657,2344,2980]]]},
 {name:'契约场面的「荣耀经」',where:'前篇二 · 第 1008—1014 小节',hint:'对照两组合唱、舞台上的小号和钟声，留意各声部的重叠。',start:1008,w:2357,h:3019,
  rows:[[23,2990,[117,440,721,960,1239,1596,1911,2231]]]}
];
function boxes(w){
 return w.rows.flatMap(([y,b,x],r)=>x.slice(1).map((end,j)=>({
  label:w.start?'第 '+(w.start+j)+' 小节':(r?'下行':'上行')+' · '+(j+1),
  style:'left:'+100*x[j]/w.w+'%;width:'+100*(end-x[j])/w.w+'%;top:'+100*y/w.h+'%;height:'+100*(b-y)/w.h+'%'
 })))
}
const fmt=s=>Number.isFinite(s)?[Math.floor(s/60),String(Math.floor(s%60)).padStart(2,'0')].join(':')+'.'+String(Math.floor(s*100)%100).padStart(2,'0'):'—';
export function mount({node,article,h,loadFig,at}){
 const figs=works.map((w,i)=>[...article.querySelectorAll('.mp-fig')].find(f=>new RegExp('^谱例\\s*'+(i+1)+'\\s').test(f.querySelector('figcaption')?.textContent.trim())));
 if(figs.some(f=>!f))return ()=>{};
 const el=(tag,c,...kids)=>h(tag,{class:c},...kids);
 const btn=(txt,fn,c='')=>h('button',{class:c,type:'button',onclick:fn},txt);
 const press=(b,v)=>b.setAttribute('aria-pressed',String(!!v));
 const items=works.map((w,i)=>({...w,boxes:boxes(w),img:figs[i].querySelector('img'),i,marks:[],file:null,ready:false,sel:0}));
 const dlg=h('dialog',{class:'bells408','aria-label':'《浮士德博士》钟声动机 · 三谱对照'});
 const title=el('strong','b-title','钟声动机'),exit=btn('关闭 ×',()=>dlg.close());
 const top=el('div','b-top',title,el('span','b-by','《浮士德博士》'),exit);
 const rail=el('div','b-tabs'),viewport=el('div','b-stage'),panel=el('div','b-panel');
 const notice=h('div',{class:'b-status',role:'status'}),clock=el('span','b-clock');
 const foot=el('div','b-foot',panel,notice);
 dlg.append(top,rail,viewport,foot);
 let cur=items[0],mode='off',rate=1,frame=0,wide=false,all=false,disposed=false;
 const hasRange=t=>t.ready&&t.marks[0]!=null&&t.marks.at(-1)>t.marks[0]&&t.marks.at(-1)<=t.audio.duration+.01;
 const enabled=()=>items.filter(hasRange);
 const say=t=>{notice.textContent=t};
 function save(t){
  try{localStorage.setItem(t.key,JSON.stringify(t.marks))}catch{say('此浏览器未能保存时间点，当前页仍可使用。')}
 }
 function times(t){
  if(!hasRange(t))return [];
  const a=t.marks.slice();
  for(let j=1;j<a.length;j++)if(a[j]==null){
   let k=j;while(a[k]==null)k++;
   const step=(a[k]-a[j-1])/(k-j+1);
   for(let x=j;x<k;x++)a[x]=a[j-1]+step*(x-j+1);
   j=k
  }
  return a
 }
 function stop(){cancelAnimationFrame(frame);for(const t of items){t.playing=false;t.audio?.pause()}}
 function setMode(next){mode=next;for(const [k,b]of modes)press(b,k===mode)}
 function select(t,idx,scroll=false){
  t.sel=idx;
  t.hits.forEach((b,j)=>press(b,j===idx&&t===cur));
  t.position.textContent=t.boxes[idx].label;
  if(scroll){
   const box=t.hits[idx].getBoundingClientRect(),view=viewport.getBoundingClientRect();
   if(box.left<view.left||box.right>view.right)viewport.scrollLeft+=box.left+box.width/2-view.left-view.width/2;
   if(box.top<view.top-3||box.bottom>view.bottom+3)viewport.scrollTop+=box.top+Math.min(box.height,view.height)/2-view.top-view.height/2
  }
 }
 function tick(t){
  if(t!==cur||!dlg.open||!t.ready||disposed)return;
  const m=t.audio,now=m.currentTime,ts=times(t);
  clock.textContent=fmt(now);
  if(t.playing&&ts.length&&!m.seeking){
   const last=mode==='bar'?ts[t.sel+1]:ts.at(-1);
   if(now>=last||m.ended){
    if(mode==='bar'||mode==='clip'){playAt(t,mode==='bar'?ts[t.sel]:ts[0]);return}
    if(mode==='chain'){
     const seq=enabled(),n=seq.indexOf(t)+1;
     if(n<seq.length){switchTo(seq[n],true);return}
     setMode('off')
    }
    t.playing=false;m.pause();return
   }
   if(mode!=='bar'&&now>=ts[0]){
    const idx=Math.min(ts.length-2,ts.findLastIndex(x=>x<=now));
    if(idx!==t.sel)select(t,idx,true)
   }
  }
  if(!m.paused&&!m.ended){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>tick(t))}
 }
 function playAt(t,at){
  if(!t.ready||!dlg.open)return;
  const audio=t.audio;
  t.playing=hasRange(t);audio.playbackRate=rate;
  if(Number.isFinite(at))audio.currentTime=at;
  audio.play().then(()=>{if(t===cur&&t.audio===audio)tick(t)}).catch(e=>{if(e.name!=='AbortError'&&t.audio===audio)say('浏览器未能播放，请检查文件格式或再点播放。')})
 }
 function jump(t,j){
  if(cur!==t)switchTo(t);
  select(t,j,true);
  if(hasRange(t))playAt(t,times(t)[j]);
  else if(t.ready)say('请先设定本段起止，或用“标记此处”记录选中位置的实演时间。')
 }
 const zoom=btn('放大谱面',()=>{wide=!wide;press(zoom,wide);viewport.classList.toggle('b-wide',wide);select(cur,cur.sel,true)});
 const together=btn('三谱并看',()=>{all=!all;press(together,all);draw()});
 const modes=new Map([['bar',btn('循环此处',()=>loop('bar'))],['clip',btn('循环本段',()=>loop('clip'))],['chain',btn('依次对听',()=>loop('chain'))]]);
 function loop(k){
  if(mode===k){setMode('off');return}
  setMode(k);
  if(k==='chain'){switchTo(enabled()[0],true);return}
  playAt(cur,times(cur)[k==='bar'?cur.sel:0])
 }
 function switchTo(t,auto=false){
  stop();cur=t;
  if(!auto)setMode('off');
  if(auto)t.sel=0;
  draw();
  if(auto)playAt(t,t.marks[0])
 }
 function draw(){
  for(const t of items){
   press(t.tab,t===cur);t.card.hidden=!all&&t!==cur;
   t.card.classList.toggle('b-selected',t===cur);
   if(!t.card.hidden)ensure(t);
   select(t,t.sel)
  }
  viewport.scrollTop=0;viewport.scrollLeft=0;
  renderPanel();
  requestAnimationFrame(()=>{if(dlg.open)select(cur,cur.sel,true)})
 }
 async function ensure(t){
  if(t.pic.hasAttribute('src')||t.busy)return;
  t.busy=true;t.state.hidden=false;t.state.textContent='正在读取原谱…';
  try{
   if(!t.img.src)await loadFig(t.img);
   if(disposed)return;
   if(!t.img.src)throw Error();
   t.pic.src=t.img.src;await t.pic.decode();t.state.hidden=true
  }catch{t.pic.removeAttribute('src');t.state.replaceChildren(btn('原谱加载失败，重试',()=>ensure(t)))}
  finally{t.busy=false}
 }
 function bind(t,file,whole=false){
  if(!file)return;
  t.playing=false;t.ready=false;
  if(t.audio){t.audio.pause();URL.revokeObjectURL(t.url)}
  t.file=file;t.url=URL.createObjectURL(file);
  t.key='wb408clock:v1:'+t.i+':'+file.size+':'+file.lastModified+':'+encodeURIComponent(file.name);
  const n=t.boxes.length+1;
  t.marks=Array(n).fill(null);
  try{
   const a=JSON.parse(localStorage.getItem(t.key));
   if(Array.isArray(a)&&a.length===n&&a.every(v=>v===null||(Number.isFinite(v)&&v>=0))&&a.filter(v=>v!=null).every((v,j,b)=>!j||v>b[j-1]))t.marks=a
  }catch{}
  const m=t.audio=h('audio',{preload:'metadata',controls:true,'aria-label':t.name});
  m.onloadedmetadata=()=>{
   if(disposed||t.audio!==m)return;
   t.ready=Number.isFinite(m.duration)&&m.duration>0;
   if(t.marks.some(v=>v>m.duration+.01))t.marks.fill(null);
   if(whole&&t.ready&&!hasRange(t)){t.marks[0]=0;t.marks[n-1]=m.duration;save(t)}
   if(hasRange(t))m.currentTime=t.marks[0];
   if(cur!==t&&cur.ready)renderPanel();
   if(cur===t){renderPanel();if(!t.ready)say('无法识别时长，请换用有时长信息的文件。')}
  };
  m.onerror=()=>{if(t.audio===m&&t===cur){t.ready=false;renderPanel();say('此录音无法解码，请换用浏览器支持的音视频文件。')}};
  m.onplay=()=>{if(t!==cur||!dlg.open){m.pause();return}
   if(hasRange(t)&&m.currentTime>=t.marks[0]&&m.currentTime<t.marks.at(-1))t.playing=true;
   tick(t)
  };
  m.onended=()=>tick(t);
  m.ontimeupdate=()=>{if(cur===t&&t.audio===m)tick(t)};
  m.onratechange=()=>{if(cur===t&&t.audio===m)rate=m.playbackRate};
  m.src=t.url;m.playbackRate=rate;
  if(cur===t){setMode('off');renderPanel()}
 }
 function stamp(t,k){
  const v=t.audio.currentTime;
  if(t.marks.some((x,i)=>x!=null&&((i<k&&x>=v)||(i>k&&x<=v)))){say('请按演出时间先后标记，或清除本段时间点后重设。');return}
  t.marks[k]=v;save(t);
  if(k>=0&&k<t.boxes.length-1)select(t,k+1,true);
  renderPanel()
 }
 function renderPanel(){
  const t=cur,m=t.audio;
  const input=h('input',{type:'file',accept:'audio/*,video/*,.flac,.m4a,.mp3,.mp4,.webm',hidden:true,onchange:e=>bind(t,e.target.files[0])});
  const choose=btn(t.file?'更换录音':'载入本机演出',()=>input.click(),'b-load');
  const batch=h('input',{type:'file',multiple:true,accept:input.accept,hidden:true,onchange:e=>{
   const files=Array.from(e.target.files).sort((a,b)=>a.name.localeCompare(b.name,'zh-CN',{numeric:true}));
   if(files.length!==3){say('请选择三个已剪好的演出片段，文件名依次以 1、2、3 开头。');return}
   if(!files.every((x,i)=>new RegExp('^0*'+(i+1)+'(?![0-9])').test(x.name))){say('请将三个片段的文件名依次以 1、2、3 开头，再一起载入。');return}
   stop();setMode('off');items.forEach((x,j)=>bind(x,files[j],true))
  }});
  const fileLine=el('div','b-line',choose,input);
  fileLine.append(btn('载入三个片段',()=>batch.click()),batch);
  if(!t.file){
   const other=items.find(x=>x!==t&&x.ready);
   if(other)fileLine.append(btn('沿用谱例 '+(other.i+1)+' 的录音',()=>bind(t,other.file)));
   fileLine.append(el('small','','支持整场或片段，音视频仅在本机播放。'));
   panel.replaceChildren(fileLine);say('尚未附演出录音。可点选谱面，或打开“三谱并看”。');return
  }
  const name=el('span','b-name',t.file.name);name.title=t.file.name;
  const speed=h('select',{'aria-label':'播放速度',onchange:e=>{m.playbackRate=rate=+e.target.value}},...[.5,.75,1,1.25,1.5].map(v=>h('option',{value:v,selected:v===rate},v+'×')));
  fileLine.append(name,clock,speed);
  clock.textContent=fmt(m.currentTime);
  if(m.parentNode!==panel)panel.replaceChildren(fileLine,m);
  else{panel.firstChild.replaceWith(fileLine);while(m.nextSibling)m.nextSibling.remove()}
  if(!t.ready){say('正在读取录音…');return}
  const start=btn('设起点 '+fmt(t.marks[0]),()=>stamp(t,0));
  const end=btn('设终点 '+fmt(t.marks.at(-1)),()=>stamp(t,t.boxes.length));
  const mark=btn('标记此处',()=>stamp(t,t.sel));
  const full=btn('用整个片段',()=>{t.marks[0]=0;t.marks[t.boxes.length]=m.duration;save(t);renderPanel()});
  const clear=btn('清除定位',()=>{m.pause();t.playing=false;setMode('off');t.marks.fill(null);save(t);renderPanel()});
  panel.append(el('div','b-line',start,end,mark,full,clear));
  if(!hasRange(t)){say('拖动进度条，分别设定起点和终点。文件已剪好时选“用整个片段”。');return}
  const back=btn('从头听',()=>{setMode('off');playAt(t,t.marks[0])},'b-primary');
  for(const [k,b]of modes){b.disabled=k==='chain'&&enabled().length<2;press(b,k===mode)}
  panel.append(el('div','b-line',back,...modes.values()));
  const missing=t.marks.filter(v=>v==null).length;
  say((missing?'未标记的 '+missing+' 处按相邻时间点估算。':'全部位置已标记。')+(enabled().length<2?'再定位一段即可对听。':'对听顺序为 '+enabled().map(x=>'谱例 '+(x.i+1)).join(' → ')+'。'))
 }
 function open(t){
  if(!dlg.open)dlg.showModal();
  switchTo(t)
 }
 for(const t of items){
  const nav=el('span','b-tab-label',t.name),no=el('span','b-num','0'+(t.i+1));
  t.tab=btn('',()=>switchTo(t),'b-tab');t.tab.append(no,nav);rail.append(t.tab);
  t.position=el('strong','b-pos');
  const prev=btn('‹',()=>jump(t,Math.max(0,t.sel-1))),next=btn('›',()=>jump(t,Math.min(t.boxes.length-1,t.sel+1)));
  prev.setAttribute('aria-label','上一处');next.setAttribute('aria-label','下一处');
  const line=el('div','b-line',el('strong','b-work',t.where),prev,t.position,next);
  t.pic=h('img',{alt:t.img.alt,draggable:false});t.state=el('div','b-wait');
  t.hits=t.boxes.map((b,j)=>h('button',{type:'button',class:'b-hit',style:b.style,title:b.label,'aria-label':b.label,onclick:()=>jump(t,j)}));
  const score=h('div',{class:'b-score',style:'aspect-ratio:'+t.w+'/'+t.h},t.pic,...t.hits,t.state);
  t.card=el('section','b-card',line,score,el('div','b-hint',t.hint));
  viewport.append(t.card);
  const entry=btn('钟声动机 · 三谱对照  ↗',e=>{e.stopPropagation();open(t)},'bells408-entry');
  entry.setAttribute('aria-label','谱例 '+(t.i+1)+' · 打开钟声动机三谱对照');
  figs[t.i].append(entry)
 }
 const tools=el('div','b-tools',together,zoom);
 top.insertBefore(tools,exit);
 document.body.append(dlg);
 dlg.onclose=()=>{stop();setMode('off')};
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
 dlg.onkeydown=e=>{
  if(e.target.closest('audio,input,select'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();jump(cur,Math.min(cur.boxes.length-1,Math.max(0,cur.sel+(e.key==='ArrowLeft'?-1:1))))
  }
 };
 if(Number.isInteger(at)&&at>=1&&at<=3)open(items[at-1]);
 return ()=>{disposed=true;stop();dlg.close();dlg.remove();for(const t of items)if(t.url)URL.revokeObjectURL(t.url)}
}
