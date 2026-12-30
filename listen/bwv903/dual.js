// The two engraved sources have different horizontal spacing. Each system
// has its own coordinates, indexed by the same position in the recording.
export function mount({h,items,unlock}){
 const el=(tag,c,...nodes)=>h(tag,{class:c},...nodes);
 const btn=(text,onclick,c='',label=text)=>h('button',{type:'button',class:c,onclick,'aria-label':label},text);
 const press=(b,on)=>b.setAttribute('aria-pressed',String(on));
 const list=structuredClone(items),urls=[],abort=new AbortController();
 const dialog=h('dialog',{class:'bells408 bw-player','aria-label':'半音阶幻想曲 · 两种记谱法对读'});
 const stage=el('div','b-stage'),foot=el('div','b-foot');
 let cur=list[0],idx=0,a,mode='',speed=1,zoom=false,captions=true,frame=0,ready=false,busy=false,dead=false;
 const guide=el('div','bw-guide');
 const help=btn('怎么看谱',()=>{guide.hidden=!guide.hidden;press(help,!guide.hidden);stage.scrollTop=0;if(guide.hidden)follow()});
 guide.hidden=true;
 const enlarge=btn('放大谱面',()=>{zoom=!zoom;press(enlarge,zoom);dialog.classList.toggle('bw-zoom',zoom);follow()});
 const title=el('div','b-top',el('strong','b-title','半音阶幻想曲'),el('span','b-by','J. S. Bach　BWV 903'),
  el('div','b-tools',help,enlarge),btn('关闭 ×',close));
 const tabs=list.map(t=>btn('谱例 '+t.id+' · '+t.name+'（'+(t.id==='24'?'1–4':'75–79')+'）',()=>change(t,false),'b-tab'));
 const bars=el('div','bw-bars'),pos=el('strong','b-pos'),stamp=el('span','bw-time');
 const prev=btn('‹',()=>jump(idx-1),'','上一处'),next=btn('›',()=>jump(idx+1),'','下一处');
 const nav=el('div','bw-nav',bars,el('div','bw-at',prev,pos,next));
 const info=el('div','bw-info',el('span','','钢琴 · Schiff（据视频标题）'),stamp);
 const cc=el('span','b-subtext'),toggle=btn('解说字幕',()=>{captions=!captions;cc.hidden=!captions;press(toggle,captions)},'b-cc');
 press(toggle,true);
 const rate=h('select',{'aria-label':'播放速度',onchange:()=>{speed=+rate.value;if(a)a.playbackRate=speed}},
  ...[.5,.75,1,1.25,1.5].map(x=>h('option',{value:x,selected:x===1},x+'×')));
 const buttons=new Map([['cue','循环此处'],['bar','循环小节'],['part','循环本段'],['pair','首尾对听']].map(([key,label])=>[key,btn(label,()=>cycle(key))]));
 const actions=el('div','bw-actions',btn('从头听',()=>{setMode('');jump(0)},'b-primary'),...buttons.values(),rate);
 const track=el('div','bw-track'),status=el('div','b-status');
 const caption=el('div','b-subline',toggle,cc);
 dialog.append(title,el('div','b-tabs',...tabs),nav,stage,foot);document.body.append(dialog);
 function bounds(){
  const ids=Object.values(cur.bars);
  return [ids.findLast(j=>j<=idx),ids.find(j=>j>idx)??cur.cues.length-1]
 }
 function setMode(key){
  mode=key;for(const [k,b] of buttons)press(b,k===key);
  status.textContent=({pair:'先听开头，再听结尾。',bar:'循环当前小节，点击其他小节可换段。',cue:'循环高亮处，点击任一套谱面可换位置。',part:'循环当前谱例。'})[key]||'点任一谱面定位，左右键逐处听。两谱按同一录音分区校时。'
 }
 function cycle(key){
  if(mode===key){setMode('');return}
  setMode(key);
  if(key==='pair')change(list[0],true);
  else jump(key==='part'?0:key==='bar'?bounds()[0]:idx)
 }
 function follow(){
  requestAnimationFrame(()=>{
   if(!dialog.open||!a)return;
   const pair=cur.pairs.find(p=>!p.hidden);if(!pair||!guide.hidden)return;
   for(const v of pair.querySelectorAll('.bw-window')){
    const hit=v.querySelector('[aria-pressed=true]');if(!hit)continue;
    const x=hit.offsetLeft,w=hit.offsetWidth;
    if(x<v.scrollLeft||x+w>v.scrollLeft+v.clientWidth)v.scrollLeft=x+(w-v.clientWidth)/2
   }
  })
 }
 function select(j,force=false){
  if(!force&&idx===j)return;
  idx=j;
  for(const [i,p] of cur.pairs.entries())p.hidden=i!==(idx>=cur.rows[1].start?1:0);
  cur.hits.forEach((hs,k)=>hs.forEach(b=>press(b,k===idx)));
  const [start]=bounds();
  for(const b of bars.children)press(b,Number(b.value)===start);
  pos.textContent=cur.names[idx];stamp.textContent='原录音　'+cur.marks[idx];
  prev.disabled=!idx;next.disabled=idx===cur.cues.length-2;
  cc.textContent=cur.cc.findLast(([k])=>k<=idx)[1];follow()
 }
 function halt(){cancelAnimationFrame(frame);if(a)a.pause()}
 function jump(j){
  if(!ready||j<0||j>=cur.cues.length-1)return;
  guide.hidden=true;press(help,false);stage.scrollTop=0;
  select(j,true);a.currentTime=cur.cues[j];a.playbackRate=speed;
  const audio=a;
  audio.play().then(()=>{if(a===audio)tick()}).catch(e=>{
   if(a===audio&&e.name!=='AbortError')status.textContent='请点播放键继续。'
  })
 }
 function tick(){
  cancelAnimationFrame(frame);
  if(!a||!dialog.open||dead||a.seeking)return;
  const ts=cur.cues,now=a.currentTime;
  if(!a.paused||a.ended){
   if(mode==='cue'&&(a.ended||now>=ts[idx+1])){jump(idx);return}
   if(mode==='bar'&&(a.ended||now>=ts[bounds()[1]])){jump(bounds()[0]);return}
   if(a.ended||now>=ts.at(-1)){
    if(mode==='part'){jump(0);return}
    if(mode==='pair'&&cur===list[0]){change(list[1],true);return}
    setMode('');halt();return
   }
  }
  if(mode!=='cue'||a.paused)select(Math.min(ts.length-2,Math.max(0,ts.findLastIndex(x=>x<=now+.001))));
  if(!a.paused&&!a.ended)frame=requestAnimationFrame(tick)
 }
 function change(t,play){
  halt();cur=t;tabs.forEach((b,i)=>press(b,list[i]===cur));
  if(!play)setMode('');
  if(!ready)return;
  guide.hidden=true;press(help,false);
  bars.replaceChildren(...Object.entries(cur.bars).map(([bar,j])=>{
   const b=btn(bar,()=>jump(j),'','第 '+bar+' 小节');b.value=j;return b
  }));
  const hint=el('div','bw-tip',el('strong','',t.id==='24'?'听两次停顿':'听最低的 D'),
   el('p','',t.id==='24'?'先听第 1、2 小节的两趟快速跑动。等琴声停住，找找每次停顿前，最后一组短音在两种谱上分别落在哪里。':'点第 77 小节，找到下方谱图最底下一层。每当这个 D 再次响起，听听上方的和弦有没有变。'));
  stage.replaceChildren(guide,...t.pairs,info,hint);stage.scrollTop=0;
  const audio=a=h('audio',{controls:true,preload:'auto',src:t.audio,'aria-label':'谱例 '+t.id+' '+t.name});
  audio.playbackRate=speed;track.replaceChildren(audio);
  audio.onplay=audio.onseeked=audio.ontimeupdate=audio.onended=()=>{if(a===audio)tick()};
  audio.onerror=()=>{if(a===audio)status.textContent='录音无法解码。'};
  select(0,true);if(play)jump(0)
 }
 function makePair(t,row){
  const pair=el('section','bw-pair');
  for(const [i,part] of row.parts.entries()){
   const label=i?'布索尼钢琴记谱法':'传统五线谱';
   const credit=i?'林嘉瑋 · 谱例 '+t.id:'巴赫全集 · 第 '+t.scorePage+' 页';
   const line=el('div','bw-label',el('strong','',label),el('span','',credit));
   const img=h('img',{src:part.src,alt:label+' · '+t.name,draggable:false});
   const score=el('div','b-score',img);
   score.style.aspectRatio=part.w+'/'+part.h;
   for(let k=0;k+1<part.x.length;k++){
    const j=row.start+k;
    const b=btn('',()=>jump(j),'b-hit',label+' · '+t.marks[j]+' · '+t.names[j]);
    b.title=b.getAttribute('aria-label');
    b.style.cssText='top:0;height:100%;left:'+part.x[k]+'%;width:'+(part.x[k+1]-part.x[k])+'%';
    score.append(b);t.hits[j].push(b)
   }
   pair.append(line,el('div','bw-window',score))
  }
  pair.style.setProperty('--ratio',row.parts.reduce((v,p)=>v+p.h/p.w,0));
  return pair
 }
 async function prepare(){
  if(busy||ready||dead)return;
  busy=true;nav.hidden=true;stage.textContent='正在读取录音和两套谱面…';
  try{
   const res=await fetch(new URL('./opera.bin?v=1',import.meta.url),{credentials:'omit',signal:abort.signal});
   if(!res.ok)throw Error('fetch');
   const data=await unlock(new Uint8Array(await res.arrayBuffer()));if(dead)return;
   const view=new DataView(data);let off=0;
   function part(type='image/webp'){
    const n=view.getUint32(off,true);off+=4;
    if(!n||off+n>data.byteLength)throw Error('size');
    const u=URL.createObjectURL(new Blob([data.slice(off,off+n)],{type}));urls.push(u);off+=n;return u
   }
   for(const t of list){
    t.audio=part('audio/mpeg');t.hits=t.names.map(()=>[]);
    for(const row of t.rows)for(const x of row.parts)x.src=part();
    t.pairs=t.rows.map(r=>makePair(t,r));
    if(t.hits.some(hs=>hs.length!==2)||t.hits.length+1!==t.cues.length)throw Error('marks')
   }
   guide.replaceChildren(el('strong','','从琴键读起 · 林嘉瑋谱例 16'),
    el('div','b-score',h('img',{src:part(),alt:'布索尼记谱法中的十二个半音与八度'})),
    el('p','','白键音写在间里，黑键音写在线上。E 和 F 都是白键，所以第二线和第三线之间特意留宽，放下两个相邻的白键音。'),
    el('p','','先找同一处升降音，再比较两张谱上相邻音符的高度差。下方每走一个半音，竖直距离就增加一格。'),
    el('small','','据林嘉瑋论文第 86–89 页。五线谱取自 1890 年《巴赫全集》第 36 卷。'),btn('回到对照',()=>help.click()));
   if(off!==data.byteLength)throw Error('bundle');
   ready=true;nav.hidden=false;
   foot.replaceChildren(caption,track,actions,status);
   change(cur,false)
  }catch(e){if(!dead)stage.replaceChildren(btn('载入失败，点此重试',prepare))}
  finally{busy=false}
 }
 function close(){halt();setMode('');dialog.close()}
 dialog.oncancel=e=>{e.preventDefault();close()};
 dialog.onclick=e=>{if(e.target===dialog)close()};
 dialog.onkeydown=e=>{
  e.stopPropagation();
  if(e.target.closest('audio,select'))return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(idx+(e.key==='ArrowLeft'?-1:1))}
 };
 return {
  open(id){if(dead)return;if(!dialog.open)dialog.showModal();change(list.find(t=>t.id===id)||cur,false);prepare()},
  dispose(){dead=true;abort.abort();close();dialog.remove();urls.forEach(u=>URL.revokeObjectURL(u))}
 }
}
