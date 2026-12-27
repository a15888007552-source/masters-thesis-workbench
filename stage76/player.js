const mediaRoot='https://raw.githubusercontent.com/a15888007552-source/masters-thesis-workbench/reading-media-76/';
const fmt=t=>[...(t>=3600?[Math.floor(t/3600)]:[]),Math.floor(t%3600/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
const urlFor=id=>'#/opera?scene='+encodeURIComponent(id);
const codec='video/mp4; codecs="avc1.64001e, mp4a.40.2"';
const startAt=(list,t)=>Math.max(0,list.findLastIndex(p=>p<=t));
const names={I:'恶作剧者',II:'军人',III:'丈夫',IV:'胜利者'};
const groupName=g=>g?g+'　'+names[g]:'';
function once(target,event,signal){
 return new Promise((ok,bad)=>{
  if(signal.aborted)return bad(new Error('closed'));
  const stop=()=>{signal.removeEventListener('abort',fail);target.removeEventListener('error',fail);target.removeEventListener(event,pass)};
  const pass=()=>{stop();ok()},fail=()=>{stop();bad(new Error('closed'))};
  target.addEventListener(event,pass);target.addEventListener('error',fail);signal.addEventListener('abort',fail)
 })
}
async function retrieve(url,signal,check){
 for(let i=0;i<4;i++){
  if(signal.aborted)throw new Error('closed');
  const controller=new AbortController(),cancel=()=>controller.abort();
  signal.addEventListener('abort',cancel);
  const timer=setTimeout(cancel,[21000,36000,54000,54000][i]);
  try{
   const res=await fetch(url+(i?'?r='+i:''),{cache:i?'reload':'force-cache',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
   if(!res.ok)throw new Error('transfer');
   const data=new Uint8Array(await res.arrayBuffer());
   return await check(data)
  }catch(e){
   if(i===3||signal.aborted)throw e;
   // 断网时请求会立刻失败，隔一会儿再试，网络晃一下不至于停掉播放
   await new Promise(ok=>{const t=setTimeout(done,[900,2500,6000][i]);function done(){clearTimeout(t);signal.removeEventListener('abort',done);ok()}signal.addEventListener('abort',done)})
  }
  finally{clearTimeout(timer);signal.removeEventListener('abort',cancel)}
 }
}
export async function stream(video,meta,open,life,requested,onFail,until){
 const Media=window.MediaSource||window.ManagedMediaSource;
 if(!Media?.isTypeSupported(codec))throw new Error('format');
 const source=new Media(),ref=URL.createObjectURL(source);
 let failed=false,started=false,buffer,armed=false;
 const ongoing=new Map(),resident=new Set(),times=meta.parts.map(k=>k[0]);
 function cancel(){for(const x of ongoing.values())x.controller.abort();ongoing.clear()}
 function close(){cancel();video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(ref)}
 life.addEventListener('abort',close,{once:true});
 function problem(){if(!life.aborted&&!failed){failed=true;cancel();onFail()}}
 const opened=once(source,'sourceopen',life);
 video.disableRemotePlayback=true;video.src=ref;
 await opened;
 buffer=source.addSourceBuffer(codec);
 const init=Uint8Array.from(atob(meta.init.replace(/-/g,'+').replace(/_/g,'/')),ch=>ch.charCodeAt(0));
 const ready=once(buffer,'updateend',life);
 buffer.appendBuffer(init);await ready;
 source.duration=meta.length;
 const loaded=()=>{if(!started&&!life.aborted){started=true;video.currentTime=requested();pump()}};
 if(video.readyState>=1)loaded();else video.addEventListener('loadedmetadata',loaded,{once:true,signal:life});
 function has(t){for(let j=0;j<video.buffered.length;j++)if(t>=video.buffered.start(j)-0.03&&t<=video.buffered.end(j))return true;return false}
 function request(i){
  const [t,hash,n]=meta.parts[i];
  const job={controller:new AbortController(),data:null};ongoing.set(i,job);
  retrieve(mediaRoot+hash+'.bin',job.controller.signal,async raw=>{
   if(raw.byteLength!==n)throw Error('length');
   const dig=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('');
   if(dig!==hash)throw Error('digest');
   return open(raw)
  }).then(data=>{if(ongoing.get(i)===job){job.data=data;pump()}}).catch(()=>{if(ongoing.get(i)===job)problem()})
 }
 function pump(){
  if(!armed||!started||life.aborted||failed||buffer.updating||source.readyState==='closed')return;
  try{
   const t=video.currentTime,at=startAt(times,Math.max(0,t-0.08));
   // A normal pause leaves only the decoded range. A paused seek may fetch the target.
   if(video.paused&&(!video.seeking||has(t))){cancel();return}
   const ahead=video.paused?0:Math.min(9,6*Math.max(1,video.playbackRate));
   const edge=Math.max(t,Math.min(t+ahead,until()+.3,meta.length-.02));
   const last=Math.min(times.length-1, at+2, startAt(times,edge));
   for(const [i,job] of ongoing)if(i<at||i>last){job.controller.abort();ongoing.delete(i)}
   if(resident.size>7){
    const low=at-2,high=last+1;
    const below=[...resident].some(i=>i<low);
    const from=below?0:times[high+1],to=below?times[low]:meta.length;
    if(from!=null&&to!=null&&to>from){
     for(const i of resident)if(below?i<low:i>high)resident.delete(i);
     buffer.remove(from,to);return
    }
   }
   let need=-1;
   for(let i=at;i<=last;i++){
    if(resident.has(i)){
     if(has((times[i]+(times[i+1]??meta.length))/2))continue;
     resident.delete(i)
    }
    need=i;
    if(!ongoing.has(i)){cancel();request(i)}
    break;
   }
   if(need>=0&&ongoing.get(need)?.data){
    const data=ongoing.get(need).data;
    ongoing.delete(need);buffer.appendBuffer(data);resident.add(need)
   }else if(need<0&&last===times.length-1&&source.readyState==='open'&&t>meta.length-8){
    source.endOfStream()
   }
  }catch(e){problem()}
 }
 buffer.addEventListener('updateend',pump,{signal:life});buffer.addEventListener('error',problem,{signal:life});
 video.addEventListener('play',()=>{armed=true;pump()},{signal:life});
 video.addEventListener('pause',cancel,{signal:life});
 for(const event of ['seeking','waiting','timeupdate','ratechange','seeked'])video.addEventListener(event,pump,{signal:life});
 video.addEventListener('error',problem,{signal:life});
 if(!video.paused)armed=true;
 pump();
 return {seek(t){if(started){cancel();video.currentTime=t;pump()}}}
}

export async function mount(root,P,life,h,decode,open){
 const meta=await retrieve(new URL('./program.bin',import.meta.url).href,life,decode);
 if(life.aborted)return;
 const {scenes,posters,length}=meta;
 // The old 5b marker was at Colombina's spoken monologue, after the arietta.
 const arietta=scenes.find(s=>s.id==='5b');
 if(arietta?.t===1798.9){arietta.t=1661.5;arietta.score=82}
 // 分曲在总谱上的首页，按印页（目录里存的是 PDF 页序）
 const first={2:30,3:47,4:65,'5a':74,'5b':82,6:87,duel:87,'7a':122,'7b':142,melodram:142,8:170,9:180};
 for(const s of scenes)if(first[s.id])s.score=first[s.id];
 const times=scenes.map(s=>s.t);
 const key='wb:stage76:position';
 const pick=t=>startAt(times,t);
 const limit=(x,i)=>Math.min(times[i+1]||length,Math.max(x,times[i]));
 const hasScene=P.has('scene'),atParam=Number(P.get('at'));
 const requestedScene=hasScene?Math.max(0,scenes.findIndex(s=>s.id===P.get('scene'))):(Number.isFinite(atParam)&&atParam>0?pick(Math.min(atParam,length)):0);
 let entry=requestedScene,target=limit(Number.isFinite(atParam)&&atParam>0?atParam:0,entry);
 if(target>=(times[entry+1]||length))target=times[entry];
 let dragging=false,replay=false;
 let stream76,started=false,playing=false,broken=false,lastSaved=0,control,selected=-1;
 let previousTime=0;
 try{previousTime=Number(localStorage.getItem(key))||0}catch{}
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const ease='cubic-bezier(.2,.75,.15,1)';
 const icons={
  play:'M7 4 20 12 7 20Z',bookmark:'M6 4h12v17l-6-4-6 4Z',
  books:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  prev:'M6 5v14M18 5 8 12l10 7Z',next:'M18 5v14M6 5l10 7-10 7Z',
  link:'M10 14l4-4m-6 1-2 2a4 4 0 1 0 5 5l2-2m-2-8 2-2a4 4 0 1 1 5 5l-2 2',
  list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  down:'M6 9l6 6 6-6',arrow:'M5 12h14m-6-6 6 6-6 6',
  arrowup:'M5 19 19 5H8m11 0v11',
  loop:'M5 7h11a5 5 0 0 1 5 5M8 4 5 7l3 3m11 7H8a5 5 0 0 1-5-5m13 2 3 3-3 3',
  time:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
  music:'M10 17V5l10-2v12M10 9l10-2M10 17c0 4-7 5-7 2 0-3 7-5 7-2ZM20 15c0 4-7 5-7 2 0-3 7-5 7-2Z'
 };
 function icon(id){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:18,height:18,stroke:'currentColor','stroke-width':1.65,'stroke-linejoin':'round','stroke-linecap':'round',fill:id==='play'?'currentColor':'none','aria-hidden':'true'}))svg.setAttribute(k,v);
  p.setAttribute('d',icons[id]);svg.append(p);return svg
 }
 const el=(tag,cls,...parts)=>h(tag,{class:cls},...parts);
 const button=(text,fn,cls='')=>h('button',{type:'button',class:cls,onclick:fn},text);
 const video=h('video',{playsinline:true,preload:'metadata','aria-label':'意中双语演出录像'});
 const veil=button('',()=>playAt(target),'op-start');
 veil.setAttribute('aria-label','播放本场');const art=h('img',{alt:'',class:'op-art'});const preview=el('span','op-preview'),playLabel=el('span','op-playtext',entry===0?'播放全剧':'播放本场');
 veil.append(art,el('span','op-shade'),el('span','op-launch',icon('play'),playLabel),preview);
 const status=el('span','op-status');status.setAttribute('role','status');
 const retry=button('重新载入',()=>{const t=video.currentTime||lastSaved||target;history.replaceState(null,'',urlFor(scenes[selected].id)+(t>times[selected]?'&at='+t.toFixed(2):''));location.reload()},'op-retry');retry.hidden=true;
 const board=el('div','op-screen',video,veil,el('div','op-feedback',status,retry));
 const title=el('h2','op-head'),range=el('div','op-range');
 const sceneTitle=el('span','op-active-name'),counter=el('span','op-count');
 const bars=el('span','op-bars',...Array.from({length:4},()=>el('i','')));
 function cueButton(name,dir,cb){const b=button('',cb,'op-step');b.append(icon(dir));b.setAttribute('aria-label',name);b.title=name;return b}
 const score=h('a',{class:'op-score',target:'_blank',rel:'noopener'});
 const mode=h('select',{'aria-label':'播放方式'},h('option',{value:'all'},'全剧连播'),h('option',{value:'stop'},'本场播完暂停'),h('option',{value:'loop'},'循环本场'));
 const speed=h('select',{'aria-label':'播放速度'},...[0.5,0.75,1,1.25,1.5,2].map(x=>h('option',{value:x,selected:x===1},x+'×')));
 speed.onchange=()=>video.playbackRate=Number(speed.value);
 video.onratechange=()=>{if([...speed.options].some(o=>Number(o.value)===video.playbackRate))speed.value=String(video.playbackRate)};
 const before=cueButton('上一场','prev',()=>choose(selected-1)),after=cueButton('下一场','next',()=>choose(selected+1));
 const copy=button('',async()=>{
  const url=new URL(location.href);url.search='';url.hash=urlFor(scenes[selected].id)+'&at='+(started?video.currentTime:target).toFixed(2);
  try{await navigator.clipboard.writeText(url.href);copyLabel.textContent='已复制';clearTimeout(copyTimer);copyTimer=setTimeout(()=>{if(!life.aborted)copyLabel.textContent='复制此刻'},1700)}
  catch{window.prompt('复制此刻链接',url.href)}
 });
 const copyLabel=el('span','','复制此刻');copy.append(icon('link'),copyLabel);copy.title='复制此刻的播放链接';
 const list=el('div','op-list'),rows=[],sections=[],sectionFor=[];
 let previewTimer=0,copyTimer=0,hovered=-1;
 const previewAt=(i)=>{
  clearTimeout(previewTimer);
  if(started||life.aborted)return;
  const show=()=>{
   if(started||life.aborted)return;
   hovered=i;
   const k=i>=0?i:selected;
   if(!art.src.endsWith(posters[k].slice(-36))){
    art.src='data:image/webp;base64,'+posters[k];
    if(!reduce.matches)art.animate([{opacity:.55,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}],{duration:450,easing:ease})
   }
   preview.textContent=i>=0?scenes[i].name+'　'+fmt(times[i]):'';
   preview.hidden=i<0;
  };
  if(i<0)show();else previewTimer=setTimeout(show,115)
 };
 function expand(box,show){
  box.classList.toggle('op-expanded',show);
  box.querySelector('button').setAttribute('aria-expanded',String(show));
  box.querySelector('.op-fold').inert=!show;
 }
 function assure(i){
  const box=sectionFor[i];
  if(!box.classList.contains('op-expanded'))expand(box,true);
  const check=()=>{
   if(life.aborted||i!==selected||innerWidth<=800)return;
   const z=list.getBoundingClientRect().height/list.offsetHeight||1;
   const pos=(rows[i].getBoundingClientRect().top-list.getBoundingClientRect().top)/z;
   if(pos<0||pos+rows[i].offsetHeight>list.clientHeight)list.scrollTo({top:list.scrollTop+pos-list.clientHeight*.43,behavior:reduce.matches?'instant':'smooth'})
  };
  requestAnimationFrame(check);setTimeout(check,480)
 }
 let group=null,body,section;
 for(let i=0;i<scenes.length;i++){
  const s=scenes[i];
  if(s.group!==group){
   group=s.group;
   body=el('div','op-tracks');
   const box=el('div','op-section'),toggle=button('',()=>{expand(box,!box.classList.contains('op-expanded'))},'op-group');
   const letter=group||(i?'尾':'序');
   let count=0;for(let j=i;j<scenes.length&&scenes[j].group===group;j++)count++;
   toggle.append(el('i','op-rom',letter),el('b','',names[group]||(i?'谢幕':'开场')),el('span','op-amount',count+' 段'),icon('down'));
   const fold=el('div','op-fold',body);box.append(toggle,fold);list.append(box);section=box;sections.push(box);
   expand(box,true)
  }
  const link=h('a',{href:urlFor(s.id),class:'op-track',onclick:e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();choose(i)
  },onpointerenter:e=>{if(e.pointerType==='mouse')previewAt(i)},onpointerleave:()=>previewAt(-1)},
  el('span','op-n',s.nr||'·'),el('span','op-label',s.name),el('time','op-time',fmt(s.t)));
  rows.push(link);body.append(link);sectionFor.push(section);
  link.style.setProperty('--n',Math.min(i,10))
 }
 const resume=button('续看 '+fmt(previousTime),()=>{choose(pick(previousTime),previousTime);resume.hidden=true},'op-resume');
 resume.hidden=!(previousTime>4&&previousTime<length-3&&!P.has('at')&&(!hasScene||pick(previousTime)===entry&&previousTime-times[entry]>4));
 const top=el('header','op-top',
  el('div','op-heading',el('h1','op-name',meta.title),el('i','op-ital','Arlecchino')),
  el('div','op-edition',el('span','op-lang','意中双语'),el('span','',meta.production+'　·　2007'),el('span','op-length',icon('time'),fmt(length))));
 const toggleAll=button('全部收起',()=>{const show=sections.some(o=>!o.classList.contains('op-expanded'));sections.forEach(box=>expand(box,show));toggleAll.textContent=show?'全部收起':'全部展开'},'op-all');
 list.addEventListener('click',()=>{toggleAll.textContent=sections.some(o=>!o.classList.contains('op-expanded'))?'全部展开':'全部收起'},{signal:life});
 title.append(bars,sceneTitle);
 const progress=el('div','op-line');
 const activeTime=el('span','op-clock');
 for(let i=0;i<scenes.length;i++){
  const tick=button('',()=>choose(i),'op-cue');tick.title=scenes[i].name+' · '+fmt(times[i]);tick.setAttribute('aria-label',tick.title);tick.style.flexGrow=String((times[i+1]||length)-times[i]);progress.append(tick)
 }
 const current=el('div','op-now',el('div','op-details',title,range),score);
 const tools=el('div','op-tools',before,after,el('div','op-choice',icon('loop'),mode,icon('down')),el('div','op-choice',speed,icon('down')),copy);
 const column=el('div','op-left',top,board,progress,current,tools,el('div','op-credit',meta.byline));
 const topline=el('div','op-topline',icon('list'),el('h2','', '分场目录'),counter,toggleAll);
 const side=el('aside','op-side',topline,list,el('div','op-base',activeTime,resume));
 root.replaceChildren(el('div','op-layout',column,side));

 const updateTime=t=>{
  activeTime.textContent=fmt(t)+'　/　'+fmt(length);
  const x=progress.children[selected];
  if(x)x.style.setProperty('--percent',Math.min(100,Math.max(0,100*(t-times[selected])/((times[selected+1]||length)-times[selected])))+'%')
 };
 function render(i,update=true){
  if(i===selected||i<0||i>=scenes.length)return;
  if(selected>=0)rows[selected].removeAttribute('aria-current');
  selected=i;const s=scenes[i];
  rows[i].setAttribute('aria-current','true');
  assure(i);
  sections.forEach(box=>box.classList.toggle('op-here',box===sectionFor[i]));
  counter.textContent=String(i+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0');
  sceneTitle.textContent=(s.nr?'第 '+s.nr+' 曲  ·  ':'')+s.name;
  range.textContent=(s.group?'第'+({I:'一',II:'二',III:'三',IV:'四'})[s.group]+'乐章　'+names[s.group]+'　 /　':'')+fmt(s.t)+' – '+fmt(times[i+1]??length);
  if(!reduce.matches)sceneTitle.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:440,easing:ease});
  for(let j=0;j<progress.children.length;j++)progress.children[j].setAttribute('data-state',j<i?'done':j===i?'at':'');
  updateTime(times[i]);
  score.hidden=!s.score;
  if(s.score){
   score.href='#/doc/1918?v=1&p='+(s.score+7);
   score.replaceChildren(icon('music'),'总谱 · 第 '+s.nr+' 曲首页　p. '+s.score,icon('arrowup'))
  }
  before.disabled=!i;after.disabled=i===scenes.length-1;
  if(!started)previewAt(-1);
  if(update)history.replaceState(null,'',urlFor(s.id))
 }
 function fail(){
  if(life.aborted||broken)return;
  broken=true;playing=false;video.pause();veil.hidden=true;retry.hidden=false;
  status.textContent='录像暂时无法播放，请重试或使用新版浏览器。'
 }
 function playAt(t){
  if(broken)return;
  target=t;started=true;veil.hidden=true;video.controls=true;resume.hidden=true;
  status.textContent='正在载入本场…';
  if(stream76)stream76.seek(t);
  video.play().catch(e=>{if(e.name==='NotAllowedError')status.textContent='请点击播放器继续';else if(e.name!=='AbortError')fail()})
 }
 function choose(i,t=times[i]){
  if(life.aborted||i<0||i>=scenes.length)return;
  render(i);playAt(t);if(innerWidth<=780&&board.getBoundingClientRect().top<0)board.scrollIntoView({block:'center'})
 }
 function note(t){
  if(!started||!Number.isFinite(t)||t<=0)return;
  try{localStorage.setItem(key,String(t))}catch{}
 }
 video.addEventListener('playing',()=>{playing=true;root.classList.add('op-running');status.textContent=''},{signal:life});
 video.addEventListener('pause',()=>{playing=false;root.classList.remove('op-running');if(!life.aborted&&!broken){status.textContent='';note(video.currentTime)}},{signal:life});
 video.addEventListener('seeking',()=>{dragging=true},{signal:life});
 video.addEventListener('play',()=>{if(replay){replay=false;if(mode.value==='stop'&&video.currentTime>(times[selected+1]||length)-.2)playAt(times[selected])}},{signal:life});
 video.addEventListener('waiting',()=>{if(started&&!broken)status.textContent='正在缓冲…'},{signal:life});
 video.addEventListener('seeked',()=>{dragging=false;if(life.aborted||broken)return;status.textContent='';if(started)render(pick(video.currentTime))},{signal:life});
 video.addEventListener('timeupdate',()=>{
  if(life.aborted||!started||video.seeking||dragging||broken)return; // 拖动刚落下时先换场，再判断本场是否播完
  const t=video.currentTime;
  if(!video.paused&&t>0&&t>=(times[selected+1]||length)&&mode.value!=='all'){
   if(mode.value==='loop'){playAt(times[selected]);return}
   video.pause();video.currentTime=(times[selected+1]||length)-0.09;replay=true;return
  }
  if(t>0)render(pick(t));updateTime(t);
  if(playing&&Math.abs(t-lastSaved)>3){lastSaved=t;note(t)}
 },{signal:life});
 video.addEventListener('ended',()=>{if(mode.value==='loop')playAt(times[selected]);else note(length)},{signal:life});
 life.addEventListener('abort',()=>{clearTimeout(previewTimer);clearTimeout(copyTimer);if(started&&!broken)note(video.seeking?target:video.currentTime)},{once:true});
 render(entry,false);updateTime(target);
 try{stream76=await stream(video,meta,open,life,()=>target,fail,()=>mode.value==='all'?length:(times[selected+1]||length))}catch(e){fail()}
}
