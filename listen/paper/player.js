/* 论文听谱 · 通用播放器。数据由 listen/recordings-v1.js 读出（Codex 维护），这里只管页面。
   每篇的题目、谱图、录音、定位点、对听组、页内入口都在数据包里，这里不存论文内容；
   新增同格式的数据包不用改这个文件，只在下面给「看法」起中文名（不起也能用，退回谱例标题）。 */
/* 数据里没有题目的入口（m-p12），题目是这里起的 */
const TITLES={'m-p12':['例 2 · 两种罗马数字标记','申克尔分析图 · 三层对照','中景的和声骨架','第 22 小节的符干']};
/* 同一张图上的几种看法，数据里只有代号，这里给它们起名。只改「看」，声音不变。 */
const VIEW={
 'm-p12':{foreground:'前景',layers:'三层',roman:'例 2',stems:'符干',plan:'骨架',tenths:'十度',bach:'班丽霞例 5'},
 'm-p186':{rice:'例 4',voices:'主题与对题',name:'例 1 姓氏',form:'派尔特的五段',model:'巴赫原曲结构',webern:'例 3',prelude:'例 5',choir:'例 5 四框',graph:'申克尔图'},
 'm-p314':{bach:'全谱',attack:'进入与延续'},
 'm-p13':{fifth:'例 1',overlap:'先入的长音',pulse:'起步',song:'例 3',melody:'上方分析',rhythm:'节奏',levels:'例 4',layer4:'第 4 层',layer5:'第 5 层'},
 'm-p15':{map:'例 6',unit:'整组括线',themes:'例 7–9',fragment:'例 4',link:'例 12',written:'例 1',reduced:'例 2',contour:'例 5',ask:'例 10–11',parallel:'钱仁康引例'},
 'm-p128':{word:'原刊',words:'杨燕迪例 10、11',london:'原刊',full:'杨燕迪谱例 2',storm:'四音轮廓',knock:'原刊',bracket:'迈尔例 1A',unfinished:'原刊',slurs:'两条连线',six:'全谱',sentence:'三句'},
 'm-p114':{machaut:'例 4',triplum:'上声部',cantus:'中声部',tenor:'低声部',wu:'伍维曦引谱',forward:'先行声部',inDuet:'在合奏谱里',back:'逆行声部',duet:'例 5',followDux:'跟顺奏',followComes:'跟逆奏',bothPaths:'两条线',minuet:'小步舞曲',menuTop:'小步舞曲 · 上方',menuRest:'小步舞曲 · 下方',trio:'例 6',trioTop:'例 6 · 上方',trioRest:'例 6 · 下方'},
 'm-p118':{waltz:'例 1',waltzNotes:'音',waltzText:'字',waltzLine:'四字一句',waltzLong:'一行',chopin:'例 2',lineText:'字',lineNotes:'音',four:'一句',verse:'一解',couplet:'两解',minuet:'例 34',menuTop:'例 34 · 上方',menuRest:'例 34 · 下方',trio:'三声中部',trioTop:'三声中部 · 上方',trioRest:'三声中部 · 下方',palindrome:'回文词',poemPair:'跨两行'},
 'm-p82':{ballade:'原刊',balladeTop:'上声部',balladeMiddle:'中声部',balladeBottom:'低声部',extended:'2024 年长谱',extendedTop:'长谱上行',extendedBottom:'长谱下行',talea:'节奏型',axis:'对称轴',cycle:'六轮',machaut:'原刊',triplum:'上声部',cantus:'中声部',tenor:'低声部',qian:'钱仁康例 4',credo:'四行谱',credoHigh:'上两行',credoLow:'下两行',credoBar:'按小节'},
 'm-p110':{b32:'谱例 1',voice32:'歌唱声部',contra32:'对应声部',tenor32:'低声部',verse32:'换词',old:'2005 年引谱',poemA:'A 本',poemF:'F 本',cantusG:'G 本 · 歌唱声部',tenorG:'G 本 · 低声部',contraG:'G 本 · 对应声部',verseFr:'原文',verseZh:'中译',end32:'末句',endG:'G 本 · 末句',b34:'谱例 2',poet1:'第一首诗',poet2:'第二首诗',contra34:'对应声部',tenor34:'低声部',both34:'两首诗',upperG:'G 本 · 上两声部',answerG:'G 本 · 和作',tenor34G:'G 本 · 低声部',contra34G:'G 本 · 对应声部',paien:'佩恩',twoPoems:'两首诗并看',machautPoem:'马肖',same:'共用的末句',refrainG:'G 本 · 叠句'}
};
/* 谱与声音不是同一首时，标明听到的是什么 */
const heardAs=(doc,view,clip)=>doc==='m-p186'&&(view==='choir'||view==='model'||(view==='graph'&&/信经/.test(clip.title)))?'听派尔特 · 看巴赫':doc==='m-p12'&&view==='bach'?'声音 · 巴赫原曲':'';

export function mount({node,article,h,doc,load,stamp,at,cue:startCue,page:startPage}){
 const el=(tag,c,...kids)=>h(tag,{class:c},...kids),btn=(v,f,c='')=>h('button',{class:c,type:'button',onclick:f},v),press=(b,x)=>b.setAttribute('aria-pressed',String(!!x));
 const dlg=h('dialog',{class:'bells408 paper-listen'});
 const request=new AbortController(),audio=h('audio',{preload:'auto'}),urls=[];
 let L,m,clips=[],groups=[],clip,cue,hold,view=null,seq=null,repeat=false,loopMode='',rate=1,wide=false,cc=true,reading=false,frame=0,dead=false,ready=null,serial=0,built=false,shown='',lit='',prev=0,lastFig={};
 const byView=new Map(),figs=new Map(),seen=new Map(),lastCrop={};let hits=new Map();
 const stage=el('div','b-stage'),sub=el('span','b-subtext'),msg=el('div','b-status');
 const page=el('small','q-page'),note=el('span','q-note'),ask=el('p','t-ask'),pane=el('div','q-pane');
 const score=el('div','b-score'),img=h('img',{alt:'',draggable:false}),blank=el('p','p-blank');
 const keys=el('div','v-keys');
 const sel=h('select',{'aria-label':'选择录音','data-lr':'list',onchange:()=>{const c=clips[sel.selectedIndex];if(!c)return;const play=!audio.paused;stop();view=null;seek(c.t0,play)}});
 const speed=h('select',{'aria-label':'播放速度',onchange:()=>{rate=+speed.value;audio.playbackRate=rate}},[.5,.65,.75,1,1.25].map(n=>h('option',{value:n,selected:n===1},n+'×')));
 const menu=h('select',{'aria-label':'选择对听段落',onchange:()=>{if(seq)stop()}});
 const again=btn('循环对听',()=>{repeat=!repeat;press(again,repeat);if(repeat&&!seq)chain()});
 const zoom=btn('放大谱面',()=>{wide=!wide;press(zoom,wide);zoom.textContent=wide?'还原谱面':'放大谱面';stage.classList.toggle('b-wide',wide)});
 const caption=btn('解说字幕',()=>{cc=!cc;sub.hidden=!cc;press(caption,cc)},'b-cc');press(caption,true);
 const quote=btn('论文原句',()=>{reading=!reading;press(quote,reading);quote.textContent=reading?'回到导听':'论文原句';words()});
 const one=btn('循环此处',()=>loop('cue')),all=btn('循环本段',()=>loop('clip'));

 const clipOf=c=>clips.find(x=>x.first<=c.id&&c.id<=x.last);
 const loc=c=>{const b=c.bar??(m.recording.clips?null:c.id),p=[];
  if(b!=null)p.push('第 '+b+' 小节');else if(Array.isArray(c.barRange))p.push('第 '+c.barRange[0]+'–'+c.barRange.at(-1)+' 小节');else if(c.referenceBar!=null)p.push('对照第 '+c.referenceBar+' 小节');
  if(c.beat!=null)p.push('第 '+c.beat+' 拍');else if(typeof c.position==='string')p.push(c.position);
  return p.length?p.join(' · '):c.title};
 function viewsAt(n){
  if(seen.has(n))return seen.get(n);const c=m.cues[n-1],out=[];
  for(const [v,rs] of byView)if(rs.some(r=>r.first<=n&&n<=r.last&&!r.scoreOnly))out.push(v);
  const home=c.view||'foreground',i=out.indexOf(home);if(i>0){out.splice(i,1);out.unshift(home)}
  seen.set(n,out);return out
 }
 const curView=()=>{if(seq)return seq.steps[seq.i].view;const vs=viewsAt(cue.id);return view&&vs.includes(view)?view:cue.view||(vs.includes('foreground')?'foreground':vs[0])||'foreground'};
 const names=new Map();
 function vlabel(v){
  if(names.has(v))return names.get(v);
  const rs=byView.get(v)||[],voice=rs[0]?.voice;
  let t=VIEW[doc]?.[v];
  if(!t){t=voice&&rs.every(r=>r.voice===voice)?voice:(figs.get(rs[0]?.figure)?.title||v).split(' · ')[0];const used=[...names.values()];if(used.includes(t)){let n=2;while(used.includes(t+' · '+n))n++;t+=' · '+n}}
  names.set(v,t);return t
 }
 /* 同一处的另一次、另一遍、对称位置：数据里连到哪几个定位点，就列哪几个 */
 const KIND={mirror:'镜像',repriseCue:'再现',soloForward:'顺奏独奏',soloReverse:'逆奏独奏'};
 function others(){
  const list=new Map(),add=(n,k)=>{const c=m.cues[n-1];if(c&&c!==cue&&!list.has(c.id))list.set(c.id,{c,k})};
  add(cue.pair,'');(cue.compare||[]).forEach(n=>add(n,''));for(const k in KIND)add(cue[k],k);
  if(!list.size)return[];
  const all=[{c:cue,k:''},...list.values()].sort((a,b)=>a.c.id-b.c.id),[a,b]=all;
  const two=all.length===2&&a.c.take&&b.c.take&&a.c.take!==b.c.take&&clipOf(a.c)!==clipOf(b.c),same=all.every(x=>clipOf(x.c)===clip);
  const join=(...p)=>p.filter(Boolean).join(' · ');
  const labels=all.map(x=>x.k?join(KIND[x.k],loc(x.c)):two?(x.c.take===1?'第一遍':'反复'):same?join(loc(x.c)||x.c.title,x.c.take>1&&all.some(y=>y.c.take===1)?'反复':''):clipOf(x.c).title.split(' · ').at(-1));
  return all.map((x,i)=>({label:labels.indexOf(labels[i])!==labels.lastIndexOf(labels[i])?join(labels[i],loc(x.c)||x.c.title):labels[i],on:x.c===cue,go:x.c===cue?()=>{}:()=>swap(x.c)}))
 }
 /* 每段录音在时间带上分成几格：定位点少就一点一格，多就按小节并格 */
 function mk(c){
  const cs=m.cues.slice(c.first-1,c.last),key=x=>x.bar??x.referenceBar??(m.recording.clips?null:x.id);let g=[];
  if(cs.length<=9)g=cs.map(x=>({first:x.id,last:x.id,label:x.title}));
  else{
   for(const x of cs){const k=key(x),p=g.at(-1);if(p&&k!=null&&p.k===k)p.last=x.id;else g.push({k,first:x.id,last:x.id,label:x.title})}
   const n=Math.ceil(g.length/9),out=[];
   for(let i=0;i<g.length;i+=n){const a=g[i],z=g[Math.min(g.length,i+n)-1];out.push({first:a.first,last:z.last,label:a.k==null?a.label:z.k!=null&&z.k!==a.k?a.k+'–'+z.k:String(a.k)})}
   g=out
  }
  return g.map(x=>({...x,clip:c,t:m.cues[x.first-1].t0,t1:m.cues[x.last-1].t1}))
 }
 function status(){msg.textContent=seq?'对听 · '+seq.route.title+' · '+(seq.i+1)+' / '+seq.steps.length:m.recording.credit}
 function words(){
  if(!cue)return;const q=m.quotes[cue.quote];
  sub.textContent=reading&&q?'「'+q.text+'」　'+q.credit+' · 原刊第 '+q.printPage+' 页':cue.caption||'';
  ask.textContent=seq?seq.route.question:'';ask.hidden=!seq
 }
 /* 切成几块放大的谱，能并着看清的就并起来，少换画面 */
 const tiled=new Map();
 function tiles(v,f,list){
  const id=v+'|'+f.id;if(tiled.has(id))return tiled.get(id);
  const fit=b=>Math.min(1230/(b[2]-b[0]),405/(b[3]-b[1]),1.7),join=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])];
  const ok=list.filter(b=>b[2]<=f.width&&b[3]<=f.height),out=[];
  if(ok.length>1){
   const least=Math.min(...ok.map(fit)),all=ok.reduce(join);
   if(fit(all)>=.6*least)out.push(all);
   else for(const b of [...ok].sort((a,b)=>Math.abs(a[1]-b[1])<(a[3]-a[1])*.4?a[0]-b[0]:a[1]-b[1])){const p=out.at(-1),u=p&&join(p,b);if(u&&fit(u)>=.6*Math.min(p.fit0,fit(b))){u.fit0=Math.min(p.fit0,fit(b));out[out.length-1]=u}else{const n=[...b];n.fit0=fit(b);out.push(n)}}
  }
  const got=out.length?out:list;tiled.set(id,got);return got
 }
 function crop(v,f,r){
  let d=m.details?.[v];
  if(!d)for(const k in m.details||{})if(byView.get(k)?.[0]?.figure===f.id){d=m.details[k];break}
  const whole=[0,0,f.width,f.height],id=v+'|'+f.id;if(!d)return whole;
  const list=typeof d[0]==='number'?[d]:tiles(v,f,d);
  if(!r)return lastCrop[id]||list[0];
  const cx=(r.box[0]+r.box[2])/2,cy=(r.box[1]+r.box[3])/2;
  return lastCrop[id]=list.find(b=>cx>=b[0]&&cx<=b[2]&&cy>=b[1]&&cy<=b[3])||whole
 }
 /* 同一张谱分几行放大时，各行用同一个比例，换行时音符不忽大忽小；大小悬殊的各按各的 */
 function even(v,f,cw,ch){
  let d=m.details?.[v];if(!d||typeof d[0]==='number')return[1,cw/ch];
  let w=cw,hh=ch;for(const b of tiles(v,f,d)){if(b[2]>f.width||b[3]>f.height)continue;w=Math.max(w,b[2]-b[0]);hh=Math.max(hh,b[3]-b[1])}
  return w/cw>1.6||hh/ch>1.6?[1,cw/ch]:[cw/w,cw/hh]
 }
 function paint(v,f,act){
  if(!f){
   if(shown!=='-'){shown='-';lit='';pane.replaceChildren(blank);page.textContent=''}
   const q=m.quotes[cue.quote];blank.textContent=q?'「'+q.text+'」':'';note.textContent=loc(cue);return
  }
  const [x0,y0,x1,y1]=crop(v,f,act[0]),cw=x1-x0,ch=y1-y0,key=[v,f.id,x0,y0,x1,y1].join();
  if(key!==shown){
   shown=key;lit='';hits=new Map();const[fw,fa]=even(v,f,cw,ch);
   score.style.cssText='overflow:hidden;aspect-ratio:'+cw+'/'+ch+';--ar:'+(cw/ch).toFixed(4)+';--fw:'+fw.toFixed(4)+';--fa:'+fa.toFixed(4)+';--lr-max:'+Math.round(cw*1.7)+'px';
   if(img.getAttribute('src')!==f.url)img.src=f.url;img._cap=1;
   img.style.cssText='position:absolute;max-width:none;width:'+f.width/cw*100+'%;height:'+f.height/ch*100+'%;left:'+-x0/cw*100+'%;top:'+-y0/ch*100+'%';
   const pc=(a,b)=>(a/b*100).toFixed(3)+'%',kids=[img];
   for(const b of f.staticBoxes||[])kids.push(h('i',{class:'p-still',style:'left:'+pc(b[0]-x0,cw)+';top:'+pc(b[1]-y0,ch)+';width:'+pc(b[2]-b[0],cw)+';height:'+pc(b[3]-b[1],ch)}));
   for(const r of byView.get(v)||[]){
    if(r.figure!==f.id||r.scoreOnly)continue;const [a,b,c,d]=r.box,mx=(a+c)/2,my=(b+d)/2;if(mx<x0||mx>x1||my<y0||my>y1)continue;
    const w=(c-a)/cw,hh=(d-b)/ch,kind=hh>.8?'':w<.09&&hh<.45?' p-dot':' p-box',name=[r.voice,r.role,r.label].filter(Boolean).join(' · ')||m.cues[r.first-1].title;
    const hit=h('button',{type:'button',class:'b-hit'+kind,'aria-label':name,title:name,'data-r':m.regions.indexOf(r),onclick:()=>{stop();seek(r.t0,true)},style:'left:'+pc(a-x0,cw)+';top:'+pc(b-y0,ch)+';width:'+pc(c-a,cw)+';height:'+pc(d-b,ch)});
    hits.set(r,hit);kids.push(hit)
   }
   score.replaceChildren(...kids);if(score.parentNode!==pane)pane.replaceChildren(score);
   page.textContent=f.title+' · 原刊第 '+f.printPage+' 页'
  }
  const k=act.map(r=>m.regions.indexOf(r)).join()+'|'+cue.id;if(k===lit)return;lit=k;
  for(const [r,b] of hits)press(b,act.includes(r));
  const tags=[...new Set(act.map(r=>r.role?r.voice+' '+r.role:r.label).filter(Boolean))].slice(0,3);
  note.textContent=[loc(cue),...tags,cue.unscored?'原刊此处无谱':''].filter(Boolean).join(' · ')
 }
 /* 眼前这一行谱到什么时候换：台词据此选句，不让一句话讲着讲着谱就翻走 */
 const turns=new Map();
 function turn(){
  if(!cue||!clip||!shown||shown==='-')return Infinity;const v=curView(),k=v+'|'+cue.id;if(turns.has(k))return turns.get(k);
  const keep={...lastCrop},here=shown.split(',').slice(1).join();let at=Infinity;
  for(let n=cue.id+1;n<=clip.last;n++){const c=m.cues[n-1],a=L.at(c.t0+.001,v).active.filter(r=>!r.scoreOnly)[0],f=a&&figs.get(a.figure);if(!f)continue;if([f.id,...crop(v,f,a)].join()!==here){at=c.t0;break}}
  for(const x in lastCrop)delete lastCrop[x];Object.assign(lastCrop,keep);turns.set(k,at);return at
 }
 function draw(){
  if(!L)return;const t=audio.currentTime||0,c=L.at(t).cue;
  if(c!==cue){
   cue=c;const nc=clipOf(cue);
   if(nc!==clip){clip=nc;sel.selectedIndex=clips.indexOf(clip);for(const g of groups)g.btn.hidden=g.clip!==clip}
   for(const g of groups)press(g.btn,g.first<=cue.id&&cue.id<=g.last);words()
  }
  const v=curView(),act=L.at(t,v).active.filter(r=>!r.scoreOnly);
  const fid=act[0]?.figure??lastFig[v]??byView.get(v)?.find(r=>r.first<=cue.id&&cue.id<=r.last)?.figure??byView.get(v)?.[0]?.figure;
  if(act[0])lastFig[v]=act[0].figure;
  paint(v,figs.get(fid),act)
 }
 function tick(){
  cancelAnimationFrame(frame);frame=0;if(!L||dead)return;const t=audio.currentTime,run=t-prev>=0&&t-prev<.6;prev=t;
  if(seq){
   const s=seq.steps[seq.i];
   if(t>=s.t1-.03){
    if(seq.i+1<seq.steps.length||repeat){seq.i=(seq.i+1)%seq.steps.length;prev=audio.currentTime=seq.steps[seq.i].t0;status()}
    else{audio.pause();seq=null;prev=audio.currentTime=s.t1-.05;status();words()}
   }
  }else if(run&&!audio.paused){
   const a=loopMode==='cue'?hold:clip;
   if(a&&t>=a.t1-.03){if(loopMode)prev=audio.currentTime=a.t0;else{audio.pause();prev=audio.currentTime=a.t1-.05}}
  }
  draw();if(!audio.paused)frame=requestAnimationFrame(tick)
 }
 audio.onplay=()=>{if(L&&!seq&&!loopMode&&clip&&audio.currentTime>=clip.t1-.12)prev=audio.currentTime=clip.t0;tick()};
 audio.onended=audio.onseeked=audio.ontimeupdate=audio.onpause=tick;
 function seek(t,play){prev=audio.currentTime=Math.max(0,Math.min(m.recording.duration-.05,t));audio.defaultPlaybackRate=audio.playbackRate=rate;if(play)audio.play().catch(()=>{});draw()}
 function stop(){if(seq){seq=null;status();words()}}
 function loop(mode){loopMode=loopMode===mode?'':mode;hold=cue;press(one,loopMode==='cue');press(all,loopMode==='clip');if(loopMode){stop();seek((mode==='cue'?cue:clip).t0,true)}}
 function chain(){const r=m.routes[menu.selectedIndex];if(!r)return;loopMode='';press(one,false);press(all,false);view=null;seq={route:r,steps:r.steps,i:0};status();words();seek(r.steps[0].t0,true)}
 function jump(d){if(!cue)return;const n=Math.min(clip.last,Math.max(clip.first,cue.id+d));if(n===cue.id)return;stop();seek(m.cues[n-1].t0,!audio.paused)}
 /* 同一处的另一遍：按当前格内的比例落到对应位置 */
 function swap(alt){const t=audio.currentTime,f=Math.max(0,Math.min(.999,(t-cue.t0)/(cue.t1-cue.t0)));const play=!audio.paused;stop();view=null;if(loopMode==='cue')hold=alt;seek(alt.t0+f*(alt.t1-alt.t0),play)}
 function close(){audio.pause();cancelAnimationFrame(frame);if(dlg.open)dlg.close()}

 async function prepare(){
  L=await load(request.signal);m=L.manifest;if(dead)return;
  for(const f of m.figures){const u=URL.createObjectURL(L.images.get(f.id));urls.push(u);figs.set(f.id,{...f,url:u})}
  for(const r of m.regions){if(!byView.has(r.view))byView.set(r.view,[]);byView.get(r.view).push(r)}
  for(const v of byView.keys())vlabel(v);
  clips=m.recording.clips||[{id:1,first:1,last:m.cues.length,t0:0,t1:m.recording.duration,title:'全曲 · '+m.cues.length+' 小节'}];
  sel.replaceChildren(...clips.map(c=>h('option',{},c.title)));menu.replaceChildren(...m.routes.map(r=>h('option',{},r.title)));
  groups=clips.flatMap(mk);for(const g of groups)g.btn=btn(g.label,()=>{stop();seek(g.t,true)},'v-jump');keys.replaceChildren(...groups.map(g=>g.btn));
  const u=URL.createObjectURL(L.audio);urls.push(u);audio.src=u;
  await new Promise(done=>{audio.onloadedmetadata=audio.onerror=done})
 }
 function build(){
  if(built)return;built=true;const by=m.source.slice(0,m.source.indexOf('》')+1)||m.source;dlg.setAttribute('aria-label',by);
  dlg.append(el('div','b-top',el('strong','b-title',m.title),el('span','b-by',by),el('div','b-tools',quote,zoom,btn('关闭 ×',close))),
   el('div','b-line v-rail',sel,btn('‹',()=>jump(-1)),btn('›',()=>jump(1))),keys,stage,
   el('div','b-foot',el('div','b-subline',caption,sub),el('div','b-panel',el('div','b-line',menu,btn('开始对听',chain,'b-primary'),again),audio,el('div','b-line',btn('从头听',()=>{stop();seek(clip.t0,true)}),one,all,speed)),msg));
  stage.append(el('div','q-heading',page,note),el('div','q-grid',pane,el('div','q-side',ask)));
  dlg.room={
   span:()=>clip?[clip.t0,clip.t1]:null,
   marks:()=>groups.filter(g=>g.clip===clip).map(g=>({t:g.t,label:g.label})),
   captions:()=>!clip?null:m.cues.slice(clip.first-1,clip.last).map(c=>{const q=m.quotes[c.quote];return reading&&q?'「'+q.text+'」　'+q.credit+' · 原刊第 '+q.printPage+' 页':c.caption||''}),
   cues:()=>clip?m.cues.slice(clip.first-1,clip.last).map(c=>c.t0):[],
   line:()=>shown,turn,where:()=>cue?loc(cue):'',
   cueId:()=>cue?.id,
   spots:id=>cue?(byView.get(curView())||[]).filter(r=>!r.scoreOnly&&r.first<=(id??cue.id)&&(id??cue.id)<=r.last).map(r=>'r'+m.regions.indexOf(r)):[],
   heard:()=>cue?heardAs(doc,curView(),clip):'',
   axes:()=>{
    if(!cue)return[];const out=[],v=curView(),vs=viewsAt(cue.id);
    if(vs.length>1)out.push({name:'看',side:'see',items:vs.map(x=>({label:vlabel(x),on:x===v,go:()=>{stop();view=x;draw()}}))});
    const alts=others();if(alts.length)out.push({name:'听',side:'hear',items:alts});
    return out
   }
  };
  document.body.append(dlg);dlg.oncancel=e=>{e.preventDefault();close()};dlg.onclick=e=>{if(e.target===dlg)close()};
  dlg.onkeydown=e=>{e.stopPropagation();if(!e.target.closest('select,[role=slider]')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(e.key==='ArrowRight'?1:-1)}}
 }
 /* 数据读完才开对话框；读的时候入口自己变淡 */
 async function open(i,play,from,cueId,pg){
  const n=++serial;from?.setAttribute('aria-busy','true');
  try{
   await(ready??=prepare());if(dead||n!==serial)return;hang();build();
   if(cueId){const k=m.entries.findIndex(e=>e.cue===cueId&&e.page===pg);i=k>=0?k:m.entries.findIndex(e=>e.cue===cueId)}
   const e=m.entries[i]??m.entries[m.defaultEntry],c=m.cues[cueId-1]||m.cues[e.cue-1];
   if(!dlg.open)dlg.showModal();
   seq=null;repeat=false;press(again,false);loopMode='';press(one,false);press(all,false);reading=false;quote.textContent='论文原句';press(quote,false);
   cue=null;view=cueId&&cueId!==e.cue?null:e.view;menu.selectedIndex=e.route;status();seek(c.t0,play)
  }catch{ready=null;if(from&&!dead){from.dataset.fail='1';setTimeout(()=>delete from.dataset.fail,2400)}}
  finally{from?.removeAttribute('aria-busy')}
 }
 /* 页内入口：挂在引文所在的段落后面，找不到就挂在该页的图下 */
 const links=[],tool=btn('▶ 听谱',()=>open(-1,false,tool),'v-open');node.querySelector('.mp-bar-actions')?.append(tool);
 /* 入口挂在哪儿记在本机（只记题目和位置），下次打开论文不必先读整包 */
 const STORE='wb:listen-entries3:'+doc,MARKS='p[data-page],figure.mp-fig';
 function put(plan){
  if(dead||links.length)return false;
  const marks=[...article.querySelectorAll(MARKS)];
  if(!Array.isArray(plan.e)||plan.n!==marks.length||plan.e.some(([,how,k])=>how&&marks[k]?.tagName!==(how==='f'?'FIGURE':'P')))return false;
  tool.textContent='▶ '+plan.t;
  plan.e.forEach(([name,how,k,said],i)=>{
   const link=btn('▶ '+name,ev=>{ev.stopPropagation();open(i,true,link)},'bells408-entry paper-in');
   if(said)link.dataset.quote=said;
   if(how==='f')marks[k].append(link);else if(how)marks[k].after(link);
   links.push(link)
  });
  return true
 }
 function hang(){
  if(dead)return;
  const marks=[...article.querySelectorAll(MARKS)],paras=marks.filter(x=>x.tagName==='P'),flat=x=>x.replace(/[\s\p{P}\p{S}]/gu,''),body=new Map(paras.map(p=>[p,flat(p.textContent)]));
  const pageOf=x=>{if(x.dataset.page)return +x.dataset.page;for(let i=marks.indexOf(x)-1;i>=0;i--)if(marks[i].dataset.page)return +marks[i].dataset.page;return 0};
  const taken=new Set();
  const e=m.entries.map((e,i)=>{
   const name=e.title||TITLES[doc]?.[i]||figs.get(byView.get(e.view)?.[0]?.figure)?.title||m.title,q=m.quotes[m.cues[e.cue-1].quote];
   const said=q?flat(q.text):'',has=p=>body.get(p).includes(said);let para=said&&q.page===e.page&&paras.find(p=>+p.dataset.page===e.page&&has(p));
   const fig=!para&&marks.find(x=>x.tagName==='FIGURE'&&pageOf(x)===e.page&&!taken.has(x));
   if(fig)taken.add(fig);
   /* 这一页没找到那句话、也没有图可挂：全文里只有一处有这句话，就挂在那儿 */
   if(!para&&!fig&&said.length>=8){const all=paras.filter(has);if(all.length===1)para=all[0]}
   const at=para||fig||paras.find(p=>+p.dataset.page===e.page);
   return [name,at?(at===fig?'f':'p'):'',at?marks.indexOf(at):-1,para&&q?q.text.length>64?q.text.slice(0,64)+'…':q.text:'']
  });
  const plan={s:stamp,n:marks.length,t:m.title,e};
  /* 入口已经按本机记的挂好了：只把对应的句子补上 */
  const ok=links.length?(plan.e.length===links.length&&(plan.e.forEach((x,i)=>{if(x[3]&&!links[i].dataset.quote){links[i].dataset.quote=x[3];links[i].dataset.note='「'+x[3]+'」'}}),true)):put(plan);
  if(ok&&stamp)try{localStorage.setItem(STORE,JSON.stringify(plan))}catch{}
 }
 const first=()=>(ready??=prepare()).then(hang).catch(()=>{ready=null});
 let known=false;if(stamp)try{const x=JSON.parse(localStorage.getItem(STORE));known=!!x&&x.s===stamp&&put(x)}catch{}
 if(Number.isInteger(at))open(-1,false,tool,startCue,startPage);
 else if(!known){
  /* 头一回：等这一页的图都到了、页面闲下来，再去读数据包 */
  const idle=f=>window.requestIdleCallback?window.requestIdleCallback(f,{timeout:4000}):setTimeout(f,1500),go=()=>{if(!dead)first()};
  const wait=[...article.querySelectorAll('img')].filter(i=>!i.complete&&i.loading!=='lazy').map(i=>new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true})}));
  Promise.race([Promise.all(wait),new Promise(r=>setTimeout(r,8000))]).then(()=>idle(go))
 }
 return()=>{dead=true;request.abort();close();dlg.remove();tool.remove();links.forEach(x=>x.remove());urls.forEach(u=>URL.revokeObjectURL(u))}
}
