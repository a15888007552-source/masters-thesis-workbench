const {hashes,clips}={"hashes": {"c9cd7afff2adc36a065e8c43da0440635fdd47c65a1b20e2625b3dfb347bcde6": 18, "be50c006504f031daafc0c1f53966a262dfdf7abea182c1dcc8ecd75f72df4b7": 38, "9a3bb0297bb36d790c3eae25b1f32428b9c8f444feb3e7dc0e14e36688745f2b": 41}, "clips": {"non": [{"part": 3, "offset": 1421.98, "18": [0.0, 1.07, 1.97, 3.74, 4.64, 5.51, 7.2], "41": [0.0, 0.62, 2.42, 4.21, 5.93, 7.2]}, {"part": 4, "offset": 1475.65, "18": [0.0, 0.98, 1.86, 3.73, 4.63, 5.53, 7.22], "41": [0.0, 0.51, 2.31, 4.2, 5.96, 7.22]}, {"part": 5, "offset": 1561.72, "18": [0.0, 0.98, 1.88, 3.81, 4.79, 5.69, 7.4], "41": [0.0, 0.51, 2.32, 4.31, 6.14, 7.4]}], "se": [{"part": 6, "offset": 552.92, "38": [0.0, 1.54, 2.84, 4.11, 5.39, 6.73, 7.97, 9.19, 10.37]}, {"part": 7, "offset": 658.26, "38": [0.0, 1.57, 2.89, 4.17, 5.45, 6.76, 8.01, 9.24, 10.39]}]}};
const examples={
 18:{part:0,tag:'例 18',name:'两短一长的句法',title:'《双拽头体和巴歌体》',page:16,doc:121,
   box:[5,121,1555,265],xs:[105,365,534,842,1070,1221,1529],labels:['前句 · a','前句 · a','前句 · b','后句 · a','后句 · a','后句 · b'],
   cc:[ [0,'听两个短促的 a，节奏相同。'],[2,'到 b，句尾拉长了。'],[3,'后一句起音低了，仍是两短一长。'] ]},
 38:{part:1,tag:'例 38',name:'《如果你想跳舞》与《违法的猎人》',title:'《莫扎特“借题发挥”的创作实践》',page:7,doc:127,
   box:[310,5,1150,240],xs:[430,558,683,808,934,1059,1184,1308,1441],labels:Array.from({length:8},(_,i)=>'第 '+(i+1)+' 小节'),
   cc:[ [0,'先听三个同音。'],[1,'上下两行都从长音往下走，再折回来。'],[4,'从 F 换到 A。'],[5,'上行是四三拍，下行是八六拍。看两行相似的起伏。'] ]},
 41:{part:2,tag:'例 41',name:'《你不要再去做情郎》与《乡曲民兵》',title:'《莫扎特“借题发挥”的创作实践》',page:7,doc:127,
   box:[288,70,1128,382],xs:[394,486,719,975,1216,1385],labels:['弱起','第一条虚线','第二条虚线','第三条虚线','第四条虚线'],
   cc:[ [0,'听弱起之后的下跳。再看上行的民歌。'],[2,'民歌往前走，费加罗空一拍。'],[3,'再听附点，看两行怎样收尾。'] ]}
};
const stamp=t=>[Math.floor(t/60),Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':');
export function mount({article,node,h,unlock,at,paper}){
 const el=(tag,c,...ch)=>h(tag,{class:c},...ch);
 const btn=(label,fn,c='')=>h('button',{class:c,type:'button',onclick:fn},label);
 const pressed=(b,v)=>b.setAttribute('aria-pressed',String(v));
 const dlg=h('dialog',{class:'bells408 qian','aria-label':'钱仁康 · 费加罗实演跟谱'});
 const stage=el('div','b-stage'),tabs=el('div','b-tabs'),takes=el('div','b-line q-takes');
 const audio=h('audio',{controls:true,preload:'auto','aria-label':'费加罗实演'});
 const pos=el('span','b-pos'),sub=el('span','b-subtext'),status=el('div','b-status');
 let focus=paper==='m-p121'?18:38,idx=0,take=0,series=[],step=0,loop='',repeat=false,wide=false,dead=false,loading,frame,ready=false;
 const urls=[],cards={},entries=[],requests=new AbortController();
 const group=()=>clips[focus===38?'se':'non'];
 const data=()=>group()[take],cues=()=>data()[focus];
 const tabMap={};
 for(const n of [18,38,41]){
  const tab=btn('',()=>{if(ready)switchTo(n)},'b-tab');
  tab.replaceChildren(el('span','b-num','例 '+n),el('span','',({18:'短短长',38:'谣唱曲',41:'咏叹调'})[n]));
  tabs.append(tab);tabMap[n]=tab
 }
 function createCard(n){
  const e=examples[n],[x,y,w,z]=e.box;
  const img=h('img',{alt:e.tag+' '+e.name,src:urls[e.part],draggable:false});
  const score=el('div','b-score');score.style.aspectRatio=w+'/'+z;
  const hits=e.labels.map((name,i)=>{
   const b=btn('',()=>jump(n,i),'b-hit');
   b.title=e.tag+' · '+name;b.setAttribute('aria-label',b.title);
   b.style.left=100*(e.xs[i]-x)/w+'%';b.style.width=100*(e.xs[i+1]-e.xs[i])/w+'%';
   score.append(b);return b
  });
  const inner=el('div','q-crop');inner.style.aspectRatio=w+'/'+z;inner.append(img);
  img.style.cssText='width:'+100*(n===18?1566:1676)/w+'%;height:auto;left:'+(-100*x/w)+'%;top:'+(-100*y/z)+'%';
  score.prepend(inner);
  const link=h('a',{href:'#/doc/m-p'+e.doc+'?v=1&p='+e.page,onclick:close,title:e.title+' · 原文'},'看原文 ↗');
  const title=el('div','b-line q-title',el('strong','b-work',e.tag+'　'+e.name),link);
  const hint=el('div','b-hint',n===18?'钱仁康《双拽头体和巴歌体》 · 按动机分句':n===38?'上行是费加罗的歌声。下行例 39 供对照，虚线标出两谱的对应位置。':'下行是费加罗的歌声。上行例 40 为德国民歌《乡曲民兵》中段，按原图虚线对照。');
  const card=el('section','b-card',title,score,hint);
  const detail=[];
  if(n===38){
   const row=el('div','q-detail');
   for(const [j,left,label] of [[1,553,'第 2–3 小节'],[5,1054,'第 6–7 小节']]){
    const button=btn('',()=>jump(38,j),'q-window');
    const zoomImg=h('img',{src:urls[e.part],alt:'例 38 与例 39 对照 · '+label,draggable:false});
    zoomImg.style.left=-left*100/260+'%';
    const lens=el('span','q-lens',zoomImg);
    const badge=el('span','q-label',label);
    button.append(badge,lens);row.append(button);detail.push({button,j})
   }
   const both=btn('对听这两处',()=>{compare.value='2';chain(false)},'q-pair');
   row.insertBefore(both,row.lastChild);
   card.append(row)
  }
  card.dataset.example=n;cards[n]={card,hits,score,detail}
 }
 const zoom=btn('放大谱面',()=>{wide=!wide;pressed(zoom,wide);stage.classList.toggle('b-wide',wide);follow()});
 const cc=btn('解说字幕',()=>{sub.hidden=!sub.hidden;pressed(cc,!sub.hidden)},'b-cc');pressed(cc,true);
 const speed=h('select',{'aria-label':'播放速度',onchange:()=>audio.playbackRate=+speed.value},[.5,.75,1,1.25,1.5].map(t=>h('option',{value:t,selected:t===1},t+'×')));
 const zone=btn('循环此处',()=>setLoop('zone')),whole=btn('循环本段',()=>setLoop('whole'));
 const compare=h('select',{'aria-label':'对听方式',onchange:()=>{if(series.length){pause();reset()}}});
 const start=btn('开始对听',()=>chain(false),'b-primary');
 const again=btn('循环对听',()=>{if(!repeat&&!series.length){chain(true);return}repeat=!repeat;pressed(again,repeat)});
 function pause(){cancelAnimationFrame(frame);audio.pause()}
 function close(){pause();dlg.close()}
 function reset(){
  series=[];step=0;repeat=false;loop='';
  for(const b of [zone,whole,again])pressed(b,false);
  status.textContent='弗里茨·布施指挥 · 格林德伯恩音乐节乐团　｜　1934 年录音修复版'
 }
 function setLoop(k){
  if(!ready)return;
  const on=loop!==k;reset();if(!on)return;
  loop=k;pressed(k==='zone'?zone:whole,true);seek(k==='zone'?idx:0,true)
 }
 function follow(){
  requestAnimationFrame(()=>{
   if(!ready||!dlg.open)return;
   const b=cards[focus].hits[idx].getBoundingClientRect(),p=stage.getBoundingClientRect();
   if(b.left<p.left||b.right>p.right)stage.scrollLeft+=(b.left+b.right-p.left-p.right)/2;
   if(b.top<p.top||b.bottom>p.bottom)stage.scrollTop+=(b.top+b.bottom-p.top-p.bottom)/2
  })
 }
 const locate=(n,t)=>Math.min(examples[n].labels.length-1,Math.max(0,data()[n].findLastIndex(v=>v<=t+.0005)));
 function mark(t,force=false){
  for(const n of focus===38?[38]:[18,41]){
   const j=locate(n,t),o=cards[n];
   if(force||j!==o.active){o.active=j;o.hits.forEach((b,i)=>pressed(b,i===j));for(const x of o.detail)pressed(x.button,j===x.j||j===x.j+1)}
  }
  const j=locate(focus,t);if(!force&&j===idx)return;idx=j;
  pos.textContent=examples[focus].labels[idx];
  sub.textContent=examples[focus].cc.findLast(p=>p[0]<=idx)[1];follow()
 }
 function seek(j,play,at){
  const t=at??cues()[j];audio.currentTime=t;audio.playbackRate=+speed.value;mark(t,true);
  if(play)audio.play().catch(e=>{if(e.name!=='AbortError'&&dlg.open)status.textContent='请点播放键继续。'})
 }
 function jump(n,j){
  if(!ready)return;
  if(series.length)reset();
  if(n!==focus)switchTo(n);
  seek(Math.max(0,Math.min(j,cues().length-2)),true)
 }
 function playTake(i,j=0,play=true,at){
  pause();take=i;audio.src=urls[data().part];
  Array.from(takes.querySelectorAll('button')).forEach((b,k)=>pressed(b,k===take));seek(j,play,at)
 }
 function switchTo(n){
  const same=(focus===38)===(n===38),t=audio.currentTime;
  const canKeep=same&&!!audio.getAttribute('src');
  reset();focus=n;
  for(const [k,v]of Object.entries(tabMap))pressed(v,+k===n);
  const groupIDs=n===38?[38]:[n,n===18?41:18];
  stage.replaceChildren(...groupIDs.map(id=>cards[id].card));stage.scrollLeft=stage.scrollTop=0;
  takes.replaceChildren(...group().map((c,i)=>btn(['首次','再现一','再现二'][i]+'　'+stamp(c.offset),()=>{reset();playTake(i)})));
  const modes=n===38?['开头与再现','前后两句对听','两处放大谱对听']:['三次主题对听','前后两句对听','同一唱句换谱听'];
  compare.replaceChildren(...modes.map((v,i)=>h('option',{value:i},v)));
  if(canKeep){
   Array.from(takes.children).forEach((b,k)=>pressed(b,k===take));mark(t,true)
  }else playTake(0,0,false)
 }
 function chain(r){
  if(!ready)return;
  const mode=+compare.value,i=take,n=focus;reset();
  if(mode===0)series=group().map((c,k)=>[n,k,0,c[n].length-1]);
  if(mode===1){
   const j=n===38?4:3;
   const cut=n===41?group()[i][18][3]:cues()[j];
   series=[[n,i,0,-1,cut],[n,i,0,-1,cues().at(-1),cut]]
  }
  if(mode===2&&n===38)series=[[38,i,1,3],[38,i,5,7]];
  else if(mode===2)series=[[n,i,0,cues().length-1],[n===18?41:18,i,0,-1]];
  repeat=r;pressed(again,r);run(0)
 }
 function run(s){
  step=s;const [n,k,j,,,at]=series[s];
  if(n!==focus){
   focus=n;stage.prepend(cards[n].card);stage.scrollTop=stage.scrollLeft=0;
   for(const [key,v]of Object.entries(tabMap))pressed(v,+key===n)
  }
  playTake(k,j,true,at);
  status.textContent=compare.selectedOptions[0].textContent+'　'+(s+1)+' / '+series.length+'　·　'+examples[n].tag+'　'+stamp(data().offset+(at??cues()[j]))
 }
 function tick(){
  cancelAnimationFrame(frame);if(!ready||!dlg.open||!audio.src)return;
  const t=audio.currentTime,part=series[step];
  const end=part?(part[4]??cues().at(part[3])):loop==='zone'?cues()[idx+1]:cues().at(-1);
  if(!audio.seeking&&audio.readyState>=1){
   if((!audio.paused||audio.ended)&&(audio.ended||t>=end)){
    if(loop){seek(loop==='zone'?idx:0,true)}
    else if(part&&(step+1<series.length||repeat)){run((step+1)%series.length);return}
    else{pause();if(part){reset();status.textContent='对听结束。点谱面可从任意一处重听。'}return}
   }else if(loop!=='zone')mark(t)
  }
  if(!audio.paused)frame=requestAnimationFrame(tick)
 }
 audio.onplay=audio.onended=audio.onseeked=audio.ontimeupdate=tick;
 async function prepare(){
  const r=await fetch(new URL('./arias.bin?v=1',import.meta.url),{signal:requests.signal});
  if(!r.ok)throw Error();
  const buffer=await unlock(new Uint8Array(await r.arrayBuffer()));if(dead)return;
  const view=new DataView(buffer);let off=0;
  while(off<view.byteLength){
   const len=view.getUint32(off,true);off+=4;
   urls.push(URL.createObjectURL(new Blob([buffer.slice(off,off+len)],{type:urls.length<3?'image/webp':'audio/mpeg'})));off+=len
  }
  if(urls.length!==8||off!==view.byteLength)throw Error();
  for(const n of [18,38,41])createCard(n);ready=true
 }
 let seq=0;
 async function open(n,play){
  const ticket=++seq;
  if(!dlg.open)dlg.showModal();
  if(!ready)status.textContent='正在打开谱面与录音…';
  try{
   await(loading??=prepare());
   if(dead||!dlg.open||ticket!==seq)return;
   audio.removeAttribute('src');switchTo(n);if(play)seek(0,true)
  }catch{loading=null;status.replaceChildren(btn('重新载入',()=>open(n,play)))}
 }
 dlg.append(el('div','b-top',el('strong','b-title','费加罗的两首独唱'),el('span','b-by','莫扎特　／　钱仁康'),el('div','b-tools',zoom,btn('关闭 ×',close))),
  tabs,el('div','b-line q-rail',takes,el('div','b-line',btn('‹',()=>jump(focus,idx-1)),pos,btn('›',()=>jump(focus,idx+1)))),stage,
  el('div','b-foot',el('div','b-subline',cc,sub),audio,
    el('div','b-line q-bottom',el('div','b-line q-mode',compare,start,again),el('div','b-line q-transport',btn('从头听',()=>{if(ready){reset();seek(0,true)}}),zone,whole,speed)),status));
 document.body.append(dlg);
 dlg.oncancel=e=>{e.preventDefault();close()};dlg.onclick=e=>{if(e.target===dlg)close()};
 dlg.onkeydown=e=>{e.stopPropagation();if(!e.target.closest('select,audio')&&['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();jump(focus,idx+(e.key==='ArrowRight'?1:-1))
 }};
 for(const f of article.querySelectorAll('.mp-fig')){
  const n=hashes[f.querySelector('img')?.dataset.h];if(!n)continue;
  const b=btn('▶ 听实演 · 例 '+n,e=>{e.stopPropagation();open(n,true)},'bells408-entry');
  f.append(b);entries.push(b)
 }
 const tool=btn('▶ 费加罗听谱',()=>open(paper==='m-p121'?18:38,false),'q-open');
 node.querySelector('.mp-bar-actions')?.append(tool);
 if(examples[at])open(at,false);
 return ()=>{dead=true;requests.abort();close();tool.remove();dlg.remove();entries.forEach(b=>b.remove());urls.forEach(u=>URL.revokeObjectURL(u))}
}
