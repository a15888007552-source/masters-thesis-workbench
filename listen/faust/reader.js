// Playback stays inside the authenticated reader. Only the current recording
// is bound to the audio element, including during multi-example listening.
export function mount({h,group,items,page,unlock}){
 const el=(tag,c,...kids)=>h(tag,{class:c},...kids);
 const button=(text,onclick,c='')=>h('button',{type:'button',class:c,onclick},text);
 const press=(b,v)=>b.setAttribute('aria-pressed',String(v));
 const cancel=new AbortController(),urls=[];
 const review=new Set(['3-13','3-16','3-18','3-19','4.2c','4.3a','4.3b','4.3c','4.3d','4.4a','4.6','4.10','4.11','4.12a','4.12b']);
 const doc=group==='liu'?'柳晗燕':'徐璐凡';
 const list=items.map((x,i)=>({...x,i,regions:x.rows.flatMap(([top,end,xs],r)=>xs.slice(1).map((b,j)=>({
  label:(x.rows.length>1?'第 '+(r+1)+' 行 · ':'')+'第 '+(j+1)+' 处',
  style:'left:'+xs[j]/x.w*100+'%;width:'+(b-xs[j])/x.w*100+'%;top:'+top/x.h*100+'%;height:'+(end-top)/x.h*100+'%'
 })))}));
 const dialog=h('dialog',{class:'bells408 f-listen','aria-label':'浮士德博士 · '+doc+'论文实演跟谱'});
 let cur=list.find(t=>t.page===page)||list[0],disposed=false,loaded=false,busy=false,cc=true,wide=false,compare=false;
 let loop='',rate=1,idx=0,frame=0,run=0,auto=false,playing=false,m=null;
 const title=el('strong','b-title','浮士德博士'),reader=el('span','b-by',doc+' · '+list.length+' 例');
 const caption=el('span','b-subtext'),notice=h('div',{role:'status',class:'b-status'});
 const stage=el('div','b-stage'),panel=el('div','b-panel'),clock=el('span','b-clock','0:00');
 const track=el('div','f-track');
 const selector=h('select',{'aria-label':'选择谱例',onchange:()=>change(list[+selector.value])},
  ...list.map(t=>h('option',{value:t.i},t.id+'　'+t.name+' · PDF '+t.page+(t.page===page?'　当前页':''))));
 const previous=button('‹',()=>change(list[cur.i-1])),next=button('›',()=>change(list[cur.i+1]));
 previous.setAttribute('aria-label','上一谱例');next.setAttribute('aria-label','下一谱例');
 const counter=el('span','f-count'),rail=el('div','b-tabs',previous,selector,next,counter);
 const zoom=button('放大谱面',()=>{wide=!wide;press(zoom,wide);stage.classList.toggle('b-wide',wide);focusBox()});
 const together=button('并看',()=>{compare=!compare;press(together,compare);draw()});
 const top=el('div','b-top',title,reader,el('div','b-tools',together,zoom),button('关闭 ×',close));
 const toggle=button('解说字幕',()=>{cc=!cc;updateText()},'b-cc');
 const subline=el('div','b-subline',toggle,caption);
 const speed=h('select',{'aria-label':'播放速度',onchange:()=>{rate=+speed.value;if(m)m.playbackRate=rate}},
  ...[.5,.75,1,1.25,1.5].map(v=>h('option',{value:v,selected:v===1},v+'×')));
 const controls=new Map([['bar','循环此处'],['clip','循环本段'],['chain','依次对听']].map(([k,label])=>[k,button(label,()=>mode(k))]));
 const start=button('从头听',()=>{setLoop('');jump(0)},'b-primary');
 const action=el('div','b-line',start,...controls.values());
 const source=el('span','b-name','实演 · T. Hampson / G. Kunde');
 const foot=el('div','b-foot',subline,panel,notice);
 dialog.append(top,rail,stage,foot);document.body.append(dialog);
 const picks=new Set();
 const playlist=el('details','f-picks'),summary=el('summary','','选段'),choices=el('div','f-choices');
 playlist.append(summary,choices);
 const order=()=>list.filter(t=>!picks.size||picks.has(t));
 function setLoop(k){
  loop=k;for(const [key,b] of controls)press(b,key===k);
  notice.textContent=k==='chain'?'对听顺序　'+order().map(t=>t.id).join(' → '):'点谱面定位，左右键逐处听。用「选段」指定对听范围。'
 }
 function setPicks(){
  summary.textContent=picks.size?'已选 '+picks.size:'选段';
  controls.get('chain').disabled=picks.size===1;
  setLoop('')
 }
 const checks=list.map(t=>{
  const cb=h('input',{type:'checkbox',onchange:()=>{cb.checked?picks.add(t):picks.delete(t);setPicks()}});
  choices.append(el('label','',cb,t.id+'　'+t.name));return cb
 });
 choices.prepend(el('div','b-line',button('全部恢复',()=>{picks.clear();checks.forEach(x=>x.checked=false);setPicks()}),button('完成',()=>playlist.open=false)));
 function updateText(){
  press(toggle,cc);caption.hidden=!cc;
  if(cc)caption.textContent=cur.cc.findLast(([j])=>j<=idx)[1]
 }
 function focusBox(){
  requestAnimationFrame(()=>{
   if(!dialog.open||!loaded||!cur.hits?.[idx])return;
   const r=cur.hits[idx].getBoundingClientRect(),s=stage.getBoundingClientRect();
   if(r.left<s.left||r.right>s.right)stage.scrollLeft+=r.left-s.left+(r.width-s.width)/2;
   if(r.top<s.top-2||r.bottom>s.bottom+2)stage.scrollTop+=r.top-s.top+Math.min(0,(r.height-s.height)/2)
  })
 }
 function select(j,follow=true){
  idx=Math.max(0,Math.min(cur.regions.length-1,j));
  cur.hits?.forEach((b,i)=>press(b,i===idx));cur.pos.textContent=cur.regions[idx].label;
  updateText();if(follow)focusBox()
 }
 function card(t){
  t.pos=el('strong','b-pos');
  const pic=h('img',{src:t.image,alt:'谱例 '+t.id+' '+t.name,draggable:false});
  t.hits=t.regions.map(({label,style},j)=>h('button',{type:'button',class:'b-hit',style,title:label,'aria-label':label,onclick:()=>{
   if(t!==cur)change(t,false,j);jump(j)
  }}));
  const prev=button('‹',()=>move(t,-1)),next=button('›',()=>move(t,1));
  prev.setAttribute('aria-label','上一处');next.setAttribute('aria-label','下一处');
  const score=el('div','b-score',pic,...t.hits);
  score.style.setProperty('--fw',Math.min(990,Math.max(330,570*t.w/t.h))+'px');
  score.style.aspectRatio=t.w+'/'+t.h;
  const header=el('div','b-line',el('strong','b-work',t.id+' · '+t.name),prev,t.pos,next);
  t.card=el('section','b-card',header,el('div','f-info',t.where+'　·　PDF '+t.page+(review.has(t.id)?'　·　片段边界待复听':'　·　分区近似跟谱')+(t.hint?'　'+t.hint:'')),score);
  stage.append(t.card)
 }
 function move(t,delta){
  if(t!==cur)change(t);
  jump(idx+delta)
 }
 function draw(){
  selector.value=cur.i;counter.textContent=(cur.i+1)+' / '+list.length;
  previous.disabled=!cur.i;next.disabled=cur.i===list.length-1;
  if(!loaded)return;
  for(const t of list){
   t.card.hidden=!compare&&t!==cur;
   if(t!==cur){t.pos.textContent='';t.hits.forEach(b=>press(b,false))}
  }
  stage.scrollTop=0;stage.scrollLeft=0;select(idx)
 }
 function halt(){
  ++run;playing=false;auto=false;cancelAnimationFrame(frame);if(m)m.pause()
 }
 function seek(j){
  select(j);m.currentTime=cur.cues[idx];m.playbackRate=rate;
  const id=++run;playing=true;
  m.play().then(()=>{if(run===id)tick()}).catch(e=>{
   if(id===run&&e.name!=='AbortError'){playing=false;notice.textContent='请点播放按钮继续。'}
  })
 }
 function jump(j){
  if(!loaded)return;
  if(loop==='chain'&&!order().includes(cur))setLoop('');
  playlist.open=false;seek(j)
 }
 function mode(k){
  playlist.open=false;
  if(loop===k){setLoop('');return}
  setLoop(k);
  if(k==='chain')change(order()[0],true);
  else seek(k==='bar'?idx:0)
 }
 function tick(){
  cancelAnimationFrame(frame);
  if(!m||!dialog.open||disposed||!loaded)return;
  const now=m.currentTime,ts=cur.cues;
  clock.textContent=Math.floor(now/60)+':'+String(Math.floor(now%60)).padStart(2,'0');
  if(!m.seeking&&m.readyState>=1){
   if(playing&&(m.ended||now>=(loop==='bar'?ts[idx+1]:ts.at(-1)))){
    if(loop==='clip'||loop==='bar'){seek(loop==='bar'?idx:0);return}
    if(loop==='chain'){
     const seq=order(),next=seq[seq.indexOf(cur)+1];
     if(next){change(next,true);return}
     setLoop('')
    }
    halt();return
   }
   if(loop!=='bar'&&now<ts.at(-1)){
    const j=ts.findLastIndex(x=>x<=now+.001);if(j!==idx&&j>=0)select(j)
   }
  }
  if(!m.paused&&!m.ended)frame=requestAnimationFrame(tick)
 }
 function change(t,play=false,j=0){
  if(!t)return;
  halt();cur=t;idx=j;auto=play;playlist.open=false;
  if(!play)setLoop('');
  draw();if(!loaded)return;
  const a=m=h('audio',{preload:'auto',controls:true,'aria-label':t.name});
  a.onplay=()=>{if(a!==m||!dialog.open){a.pause();return}playing=true;tick()};
  a.onpause=()=>{if(a===m&&!a.ended&&!a.seeking)playing=false};
  a.onseeked=a.ontimeupdate=a.onended=()=>{if(a===m)tick()};
  a.onerror=()=>{if(a===m)notice.textContent='无法解码该片段，请刷新后重试。'};
  a.src=t.sound;a.playbackRate=rate;clock.textContent='0:00';track.replaceChildren(a);
  if(play)seek(j)
 }
 async function prepare(){
  if(busy||loaded||disposed)return;
  busy=true;subline.hidden=true;
  const runNow=button('载好后播放',()=>{auto=!auto;press(runNow,auto)});
  panel.replaceChildren(el('div','b-line',el('strong','b-work','正在读取实演与原谱…'),runNow));
  try{
   const res=await fetch(new URL('./'+group+'.bin?v=1',import.meta.url),{credentials:'omit',signal:cancel.signal});
   if(!res.ok)throw Error('fetch');
   const data=await unlock(new Uint8Array(await res.arrayBuffer()));if(disposed)return;
   const view=new DataView(data);let off=0;
   function part(type){
    const len=view.getUint32(off,true);off+=4;
    if(!len||off+len>data.byteLength)throw Error('size');
    const url=URL.createObjectURL(new Blob([data.slice(off,off+len)],{type}));urls.push(url);off+=len;return url
   }
   for(const t of list){
    if(t.regions.length+1!==t.cues.length)throw Error('marks');
    t.sound=part('audio/mpeg');t.image=part('image/webp')
   }
   if(off!==data.byteLength)throw Error('bundle');
   list.forEach(card);loaded=true;subline.hidden=false;
   panel.replaceChildren(el('div','b-line',source,clock,speed,playlist),track,action);
   change(cur,auto&&dialog.open)
  }catch(e){if(!disposed){panel.replaceChildren(button('载入失败，点此重试',prepare));console.warn('实演读取失败',e)}}
  finally{busy=false}
 }
 function close(){halt();setLoop('');dialog.close()}
 dialog.oncancel=e=>{e.preventDefault();close()};
 dialog.onclick=e=>{if(e.target===dialog)close();else if(!playlist.contains(e.target))playlist.open=false};
 dialog.onkeydown=e=>{
  e.stopPropagation();
  if(e.target.closest('audio,input,select'))return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(cur,e.key==='ArrowLeft'?-1:1)}
 };
 return {
  open(id){
   if(disposed)return;
   if(!dialog.open)dialog.showModal();
   change(list.find(t=>t.id===id)||cur);prepare()
  },
  dispose(){
   disposed=true;cancel.abort();close();dialog.remove();urls.forEach(url=>URL.revokeObjectURL(url))
  }
 }
}
