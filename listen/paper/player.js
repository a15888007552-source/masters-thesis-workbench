/* 论文听谱 · 通用播放器。数据由 listen/recordings-v1.js 读出（Codex 维护），这里只管页面。
   每篇的谱图、录音、定位点、对听组都在数据包里；下面这张表只留页内入口要用的题目。 */
const INDEX={"m-p12":{"t":"巴赫《C 大调前奏曲》BWV 846","by":"杨燕迪《二十世纪西方音乐分析理论述评（二）》","d":3,"e":[[6,"例 2 · 两种罗马数字标记",1,"第二种标记则始终以C为中心"],[7,"申克尔分析图 · 三层对照",24,""],[8,"中景的和声骨架",1,""],[9,"第 22 小节的符干",20,""]]},"m-p186":{"t":"派尔特作品里的三种巴赫","by":"班丽霞《动机·风格·灵魂——阿沃·派尔特早期创作中的“巴赫”》","d":2,"e":[[2,"巴赫的姓氏怎样唱出来",1,"其中有三部都运用了巴赫的姓氏动机B-"],[3,"原形序列与弦乐实奏",38,"他将十二音序列均分为三个四音组"],[4,"主题、答题与对题",1,""],[5,"两次反复去了哪里",33,"部分之间插入由弦乐和钢琴演奏的音块片"],[6,"两个「我信」与四个高音",45,"乐队则以强有力的全奏与合唱队共同爆发"],[6,"合唱之后，钢琴从哪里接上",54,"接下来的钢琴独奏则从原前奏曲的第20"],[7,"例 5 框出的四个高音",41,""]]},"m-p314":{"t":"乐思藏在哪一层？","by":"杨燕迪《音乐理解的途径：论“立意”及其实现（下）——为庆贺钱仁康教授九十华诞而作》","d":1,"e":[[2,"谱例 1 · 乐队与独奏",1,""],[3,"谱例 2 · 像引子的开头",25,""],[3,"谱例 3 · 第 21 小节的低音",43,"谱例3是谱例2的创造性改写"],[3,"谱例 4 · 第 41 小节的副部",60,"主题和调性之间终于达成稳定的协同关系"],[4,"谱例 5 · 五件乐器的分工",133,""],[5,"装饰音之间，谁一直在响？",133,"用第一小提琴演奏装饰（天堂的鸟鸣意象"]]},"m-p13":{"t":"同一个节奏，几种收束？","by":"杨燕迪《二十世纪西方音乐分析理论述评(五)——迈尔的分析理论：心理学的角度》","d":3,"e":[[2,"例 1 · 三个短音之后",1,""],[3,"弱拍节奏怎样成为主题",5,"随后，它构成第一主题的基础"],[3,"小提琴和圆号",12,"在导向第二主题的过程中及在第二主题出"],[4,"例 3 · 节奏与音高的收束",23,"它与原谱配在一起以方便地显示出哪些音"],[5,"第 1 小节留下的空隙",24,"这一“空缺”的填充运动一直被延迟到第"],[5,"末两小节的回声",36,"“实现”的延迟是形成音乐长时段进行中"],[6,"例 4 · 展开反复的十六小节",24,""]]},"m-p15":{"t":"雷蒂画出的动机，耳朵听得见吗？","by":"杨燕迪《二十世纪西方音乐分析理论述评(四)》","d":6,"e":[[4,"雷蒂的主题发展学说",1,"他的着力点主要在第一乐章"],[5,"例 1–5 · 省掉的音",11,"原曲第4-5小节的主要旋律线"],[5,"例 6 · 把括线放回演奏",1,""],[5,"例 7–9 · 三个乐章",2,"组成动机Ⅰ后半部分的小音型被标以a"],[5,"例 10–11 · 问与答",33,""],[6,"例 12 · 回答从哪里来",3,""],[6,"听觉上最难认出的几处",18,"很难将贝多芬弦乐四重奏135的第10"],[6,"对读钱仁康引例",33,"问句与第一个答句分别是这个基本动机的"]]},"m-p128":{"t":"从三个音到十八小节","by":"钱仁康《言简意赅，纵笔成趣——音乐作品中的“警句”》","d":7,"e":[[1,"Op. 135 · 三个字",1,"有些“警句”源于配合成语、格言和诗歌"],[1,"翻页后的海顿引例",7,"有些“警句”是形象鲜明生动的短小乐句"],[2,"连续三次同音",7,""],[2,"《暴风雨》· 四个音和两行谱",13,"第一乐章开头的属和弦琶音动机"],[2,"贝多芬第五 · 长音如何写",21,"第一乐章开头的“命运动机”"],[2,"《未完成》· 两条连线",29,"第一乐章开头的主题蕴含着全曲悲壮的色"],[3,"从短句到三重乐句",39,""],[4,"《悲怆》· 三次开头",39,"由低音提琴奏出半音下行的低音部作为背"],[4,"低声部的半音",39,"由低音提琴奏出半音下行的低音部作为背"],[4,"句子怎样收尾",43,"这个警句的结构是三重乐句（6+6+6"]]}};
/* 同一张图上的几种看法，数据里只有代号，这里给它们起名。只改「看」，声音不变。 */
const VIEW={
 'm-p12':{foreground:'前景',layers:'三层',roman:'例 2',stems:'符干',plan:'骨架',tenths:'十度',bach:'班丽霞例 5'},
 'm-p186':{rice:'例 4',voices:'主题与对题',name:'例 1 姓氏',form:'派尔特的五段',model:'巴赫原曲结构',webern:'例 3',prelude:'例 5',choir:'例 5 四框',graph:'申克尔图'},
 'm-p314':{bach:'全谱',attack:'进入与延续'},
 'm-p13':{fifth:'例 1',overlap:'先入的长音',pulse:'起步',song:'例 3',melody:'上方分析',rhythm:'节奏',levels:'例 4',layer4:'第 4 层',layer5:'第 5 层'},
 'm-p15':{map:'例 6',unit:'整组括线',themes:'例 7–9',fragment:'例 4',link:'例 12',written:'例 1',reduced:'例 2',contour:'例 5',ask:'例 10–11',parallel:'钱仁康引例'},
 'm-p128':{word:'原刊',words:'杨燕迪例 10、11',london:'原刊',full:'杨燕迪谱例 2',storm:'四音轮廓',knock:'原刊',bracket:'迈尔例 1A',unfinished:'原刊',slurs:'两条连线',six:'全谱',sentence:'三句'}
};
/* 谱与声音不是同一首时，标明听到的是什么 */
const heardAs=(doc,view,clip)=>doc==='m-p186'&&(view==='choir'||view==='model'||(view==='graph'&&/信经/.test(clip.title)))?'听派尔特 · 看巴赫':doc==='m-p12'&&view==='bach'?'声音 · 巴赫原曲':'';

export function mount({node,article,h,doc,open:unlock,at,cue:startCue}){
 const info=INDEX[doc];if(!info)return()=>{};
 const el=(tag,c,...kids)=>h(tag,{class:c},...kids),btn=(v,f,c='')=>h('button',{class:c,type:'button',onclick:f},v),press=(b,x)=>b.setAttribute('aria-pressed',String(!!x));
 const dlg=h('dialog',{class:'bells408 paper-listen','aria-label':info.by});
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
 function vlabel(v){
  const t=VIEW[doc]?.[v];if(t)return t;const rs=byView.get(v)||[],voice=rs[0]?.voice;
  if(voice&&rs.every(r=>r.voice===voice))return voice;
  return (figs.get(rs[0]?.figure)?.title||v).split(' · ')[0]
 }
 const tlabel=(c,o)=>{const a=clipOf(c),b=clipOf(o);if(a!==b&&c.take&&o.take&&c.take!==o.take)return c.take===1?'第一遍':'反复';const x=loc(c);return x===loc(o)?a.title.split(' · ').at(-1):x};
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
 function crop(v,f,r){
  let d=m.details?.[v];
  if(!d)for(const k in m.details||{})if(byView.get(k)?.[0]?.figure===f.id){d=m.details[k];break}
  const whole=[0,0,f.width,f.height],id=v+'|'+f.id;if(!d)return whole;
  const list=typeof d[0]==='number'?[d]:d;
  if(!r)return lastCrop[id]||list[0];
  const cx=(r.box[0]+r.box[2])/2,cy=(r.box[1]+r.box[3])/2;
  return lastCrop[id]=list.find(b=>cx>=b[0]&&cx<=b[2]&&cy>=b[1]&&cy<=b[3])||whole
 }
 function paint(v,f,act){
  if(!f){
   if(shown!=='-'){shown='-';lit='';pane.replaceChildren(blank);page.textContent=''}
   const q=m.quotes[cue.quote];blank.textContent=q?'「'+q.text+'」':'';note.textContent=loc(cue);return
  }
  const [x0,y0,x1,y1]=crop(v,f,act[0]),cw=x1-x0,ch=y1-y0,key=[v,f.id,x0,y0,x1,y1].join();
  if(key!==shown){
   shown=key;lit='';hits=new Map();
   score.style.cssText='overflow:hidden;aspect-ratio:'+cw+'/'+ch+';--ar:'+(cw/ch).toFixed(4)+';--lr-max:'+Math.round(cw*1.7)+'px';
   if(img.getAttribute('src')!==f.url)img.src=f.url;img._cap=1;
   img.style.cssText='position:absolute;max-width:none;width:'+f.width/cw*100+'%;height:'+f.height/ch*100+'%;left:'+-x0/cw*100+'%;top:'+-y0/ch*100+'%';
   const pc=(a,b)=>(a/b*100).toFixed(3)+'%',kids=[img];
   for(const b of f.staticBoxes||[])kids.push(h('i',{class:'p-still',style:'left:'+pc(b[0]-x0,cw)+';top:'+pc(b[1]-y0,ch)+';width:'+pc(b[2]-b[0],cw)+';height:'+pc(b[3]-b[1],ch)}));
   for(const r of byView.get(v)||[]){
    if(r.figure!==f.id||r.scoreOnly)continue;const [a,b,c,d]=r.box,mx=(a+c)/2,my=(b+d)/2;if(mx<x0||mx>x1||my<y0||my>y1)continue;
    const w=(c-a)/cw,hh=(d-b)/ch,kind=hh>.8?'':w<.09&&hh<.45?' p-dot':' p-box',name=[r.voice,r.role,r.label].filter(Boolean).join(' · ')||m.cues[r.first-1].title;
    const hit=h('button',{type:'button',class:'b-hit'+kind,'aria-label':name,title:name,onclick:()=>{stop();seek(r.t0,true)},style:'left:'+pc(a-x0,cw)+';top:'+pc(b-y0,ch)+';width:'+pc(c-a,cw)+';height:'+pc(d-b,ch)});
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
  const {loadListening}=await import('../recordings-v1.js?v=6');
  L=await loadListening(doc,{open:unlock,signal:request.signal});m=L.manifest;if(dead)return;
  for(const f of m.figures){const u=URL.createObjectURL(L.images.get(f.id));urls.push(u);figs.set(f.id,{...f,url:u})}
  for(const r of m.regions){if(!byView.has(r.view))byView.set(r.view,[]);byView.get(r.view).push(r)}
  clips=m.recording.clips||[{id:1,first:1,last:m.cues.length,t0:0,t1:m.recording.duration,title:'全曲 · '+m.cues.length+' 小节'}];
  sel.replaceChildren(...clips.map(c=>h('option',{},c.title)));menu.replaceChildren(...m.routes.map(r=>h('option',{},r.title)));
  groups=clips.flatMap(mk);for(const g of groups)g.btn=btn(g.label,()=>{stop();seek(g.t,true)},'v-jump');keys.replaceChildren(...groups.map(g=>g.btn));
  const u=URL.createObjectURL(L.audio);urls.push(u);audio.src=u;
  await new Promise(done=>{audio.onloadedmetadata=audio.onerror=done})
 }
 function build(){
  if(built)return;built=true;
  dlg.append(el('div','b-top',el('strong','b-title',info.t),el('span','b-by',info.by),el('div','b-tools',quote,zoom,btn('关闭 ×',close))),
   el('div','b-line v-rail',sel,btn('‹',()=>jump(-1)),btn('›',()=>jump(1))),keys,stage,
   el('div','b-foot',el('div','b-subline',caption,sub),el('div','b-panel',el('div','b-line',menu,btn('开始对听',chain,'b-primary'),again),audio,el('div','b-line',btn('从头听',()=>{stop();seek(clip.t0,true)}),one,all,speed)),msg));
  stage.append(el('div','q-heading',page,note),el('div','q-grid',pane,el('div','q-side',ask)));
  dlg.room={
   span:()=>clip?[clip.t0,clip.t1]:null,
   marks:()=>groups.filter(g=>g.clip===clip).map(g=>({t:g.t,label:g.label})),
   cues:()=>clip?m.cues.slice(clip.first-1,clip.last).map(c=>c.t0):[],
   heard:()=>cue?heardAs(doc,curView(),clip):'',
   axes:()=>{
    if(!cue)return[];const out=[],v=curView(),vs=viewsAt(cue.id);
    if(vs.length>1)out.push({name:'看',side:'see',items:vs.map(x=>({label:vlabel(x),on:x===v,go:()=>{stop();view=x;draw()}}))});
    const alts=[cue.pair,...(cue.compare||[])].filter(Boolean).map(n=>m.cues[n-1]).filter(Boolean);
    if(alts.length)out.push({name:'听',side:'hear',items:[cue,...alts].sort((a,b)=>a.id-b.id).map(a=>a===cue?{label:tlabel(cue,alts[0]),on:true,go(){}}:{label:tlabel(a,cue),on:false,go:()=>swap(a)})});
    return out
   }
  };
  document.body.append(dlg);dlg.oncancel=e=>{e.preventDefault();close()};dlg.onclick=e=>{if(e.target===dlg)close()};
  dlg.onkeydown=e=>{e.stopPropagation();if(!e.target.closest('select,[role=slider]')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(e.key==='ArrowRight'?1:-1)}}
 }
 /* 数据读完才开对话框；读的时候入口自己变淡 */
 async function open(i,play,from,cueId){
  const n=++serial;from?.setAttribute('aria-busy','true');
  try{
   await(ready??=prepare());if(dead||n!==serial)return;build();
   const e=m.entries[i]??m.entries[m.defaultEntry],c=m.cues[cueId-1]||m.cues[e.cue-1];
   if(!dlg.open)dlg.showModal();
   seq=null;repeat=false;press(again,false);loopMode='';press(one,false);press(all,false);reading=false;quote.textContent='论文原句';press(quote,false);
   cue=null;view=cueId&&cueId!==e.cue?null:e.view;menu.selectedIndex=e.route;status();seek(c.t0,play)
  }catch{ready=null;if(from&&!dead){from.dataset.fail='1';setTimeout(()=>delete from.dataset.fail,2400)}}
  finally{from?.removeAttribute('aria-busy')}
 }
 const marks=[...article.querySelectorAll('p[data-page],figure.mp-fig')],paras=marks.filter(x=>x.tagName==='P');
 const pageOf=x=>{if(x.dataset.page)return +x.dataset.page;for(let i=marks.indexOf(x)-1;i>=0;i--)if(marks[i].dataset.page)return +marks[i].dataset.page;return 0};
 const taken=new Set();
 const links=info.e.map(([pg,name,,key],i)=>{
  const link=btn('▶ '+name,e=>{e.stopPropagation();open(i,true,link)},'bells408-entry paper-in');
  const para=key&&paras.find(p=>+p.dataset.page===pg&&p.textContent.replace(/\s/g,'').includes(key.replace(/\s/g,'')));
  const fig=!para&&marks.find(x=>x.tagName==='FIGURE'&&pageOf(x)===pg&&!taken.has(x));
  if(para)para.after(link);else if(fig){taken.add(fig);fig.append(link)}else paras.find(p=>+p.dataset.page===pg)?.after(link);
  return link
 });
 const tool=btn('▶ '+info.t,()=>open(info.d,false,tool),'v-open');node.querySelector('.mp-bar-actions')?.append(tool);
 if(Number.isInteger(at)){const i=info.e.findIndex(e=>e[2]===startCue);open(i<0?(info.e[at-1]?at-1:info.d):i,false,tool,startCue)}
 return()=>{dead=true;request.abort();close();dlg.remove();tool.remove();links.forEach(x=>x.remove());urls.forEach(u=>URL.revokeObjectURL(u))}
}
