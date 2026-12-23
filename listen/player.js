const time=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
const score=p=>'score/'+String(p).padStart(3,'0')+'.png';
const url=k=>new URL('./'+k+'.bin',import.meta.url);
async function read(path,signal){
 const r=await fetch(path,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('Unavailable');
 return new Uint8Array(await r.arrayBuffer())
}

export async function mount({node,article,h,open,decodeStage,place}){
 const data=JSON.parse(new TextDecoder().decode(await open(await read(new URL('./index.bin?v=92',import.meta.url)),'listen:index')));
 const {clips,places,rows,ext,anchors}=data;
 const el=(tag,cls,...kids)=>h(tag,{class:cls},...kids);
 const button=(cls,name,fn)=>h('button',{type:'button',class:cls,onclick:fn},name);
 const link=(name,href)=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},name+' ↗');
 const blocks=[...article.children].filter(t=>t.hasAttribute('data-i'));
 const anchor=i=>blocks.find(t=>t.dataset.i===String(i))||
  (anchors[i]&&blocks.find(t=>t.textContent.trim().startsWith(anchors[i])));
 const sections=new Map(),figures=['22','28','31','42','46','48','53','59'];
 const grid=article.parentElement;
 const margin=el('aside','pl-extra pl-margin');
 margin.setAttribute('aria-label','演出与谱例批注');
 grid.append(margin);
 const viewer=h('dialog',{class:'pl-extra pl-viewer'});
 const content=el('div','pl-content');
 const close=()=>{stop();viewer.close();content.replaceChildren()};
 viewer.addEventListener('cancel',e=>{e.preventDefault();close()});
 viewer.addEventListener('click',e=>{if(e.target===viewer)close()});
 node.append(viewer);
 function show(title,box){
  viewer.setAttribute('aria-label',title);
  const bar=el('div','pl-bar',el('strong','',title),button('pl-action','关闭 ×',close));
  content.replaceChildren(bar,box);
  viewer.replaceChildren(content);
  viewer.showModal();viewer.scrollTop=0
 }
 const extra=cls=>h('div',{class:'pl-extra '+cls,contenteditable:'false'});
 let current,stage,tonioPages,showChinese=true;
 async function pages(signal){
  if(!tonioPages)tonioPages=JSON.parse(new TextDecoder().decode(await open(await read(url('tonio-pages'),signal),'listen:tonio-pages')));
  return tonioPages
 }
 function stop(){
  if(!current)return;
  const last=current;current=null;
  last.controller.abort();
  last.media.pause();
  if(last.ref)URL.revokeObjectURL(last.ref);
  last.row.removeAttribute('aria-current');
  last.panel.hidden=true;last.panel.replaceChildren();
  last.row.querySelector('.pl-symbol').textContent='▶';
 }
 node._stopListening=()=>{node.querySelector('.pl-dialog[open]')?.close();close()};
 function endOf(c,i){return c.cues[i+1]?.[0]??c.end}
 function group(id,keys,defaultCue=0){
  const section=extra('pl-group');
  section.dataset.group=id;
  const panel=el('div','pl-panel');panel.hidden=true;
  const all=[];
  const variant=id==='31'||id==='30'||id==='33';
  if(variant){
   const note=el('div','pl-variant','附录歌唱变体的实演尚未核实。下方只播放同段格言的正文说白。');
   if(id!=='30')for(const p of [191,192,193])note.append(link('附录 '+p,score(p)));
   section.append(note)
  }
  for(const key of keys){
   const c=clips[key];
   const isTonio=key==='tonio';
   const initial=id==='25'&&isTonio?4:id==='46'&&key==='march'?4:defaultCue||c.entry||0;
   const title=variant&&key==='maxim'?'对照听 · 第 188 页的说白':c.title;
   const row=button('pl-row','',()=>{
    if(current?.row===row){
     if(current.media.paused)current.resume();else current.media.pause()
    }else play(initial)
   });
   const symbol=el('span','pl-symbol','▶');
   row.append(symbol,el('span','pl-name',title),el('span','pl-length',time(c.end-c.start)));
   row.dataset.clip=key;row.setAttribute('aria-label','播放或暂停 · '+title);
   const full=button('pl-reveal','看谱',()=>play(initial,false));
   section.append(el('div','pl-line',row,full));
   function play(index=0,autoplay=true,offset=null){
    stop();
    const controller=new AbortController(),signal=controller.signal;
    const audio=h('audio',{controls:true,preload:'metadata','aria-label':title});
    const state=current={controller,row,panel,media:audio,resume};
    const pageSrc=p=>isTonio?tonioPages?.[p]:score(p);
    const line=el('div','pl-zh');
    const zh=button('pl-action pl-cc','中文字幕',()=>{showChinese=!showChinese;syncLine()});
    let spokenText='';
    function syncLine(){
     zh.setAttribute('aria-pressed',String(showChinese));
     for(const div of [line,state.fullLine])if(div){
      div.hidden=!showChinese;div.textContent=spokenText;
      div.classList.toggle('pl-hint',spokenText.startsWith('〔'))
     }
    }
    state.syncLine=syncLine;syncLine();
    for(const b of section.querySelectorAll('.pl-pair button'))b.setAttribute('aria-pressed',String(b.dataset.key===key));
    const valid=()=>current===state&&!signal.aborted;
    const status=h('span',{class:'pl-status',role:'status'},'正在读取原声…');
    const detail=el('div','pl-detail'),view=el('div','pl-view');
    const tabs=el('div','pl-cues');
    const series=c.cues.map(([t,,, ,label],i)=>button('pl-cue',label,()=>seek(i)));
    tabs.append(...series);
    let at=-1,target=offset??c.cues[index][0],looping=false,ready=false;
    const repeat=button('pl-action','循环本句',()=>{
     looping=!looping;repeat.setAttribute('aria-pressed',String(looping));
     if(looping)seek(at)
    });
    repeat.setAttribute('aria-pressed','false');
    const again=button('pl-action','从头听',()=>seek(0));
    const watch=button('pl-action','看现场',()=>video());
    if(isTonio&&!tonioPages)watch.disabled=true;
    const controls=el('div','pl-actions',again,repeat,watch,zh,button('pl-action','收起',close));
    const track=el('div','pl-track',audio);
    const meta=isTonio?el('div','pl-meta',link('《丑角》总谱','https://drive.google.com/file/d/11htDz9TvliKHk0S0hzsC9WqE4WfWCSNx/view'),link('开场白中译','https://drive.google.com/file/d/1NUpKuASKO3Zz6GpQWEuFWt63sPTNLQAN/view'),status):el('div','pl-meta',link('原片 '+time(c.start),'#/opera?at='+c.start),el('span','',time(c.start)+' – '+time(c.end)+'　博洛尼亚 · 2007　意语'),status);
    panel.replaceChildren(tabs,track,controls,line,view,detail,meta);
    panel.hidden=false;row.setAttribute('aria-current','true');section.append(panel);
    for(const line of section.querySelectorAll('.pl-line'))line.hidden=!line.contains(row);
    const fitPanel=()=>requestAnimationFrame(()=>{
     if(valid()&&panel.getBoundingClientRect().top>innerHeight*.45)panel.scrollIntoView({block:'start',behavior:'instant'})
    });
    fitPanel();
    full.hidden=true;
    signal.addEventListener('abort',()=>{full.hidden=false},{once:true});
    const main=el('div','pl-main'),second=el('div','pl-secondary');
    view.append(main,second);main.pageSrc=second.pageSrc=pageSrc;
    let frame,backing,detailAt=-1,anim=0;
    const previous=button('pl-action','‹ 上一处',()=>step(-1)),next=button('pl-action','下一处 ›',()=>step(1));
    const followBar=el('div','pl-actions pl-step',previous,button('pl-action','重听此处',()=>step(0)),next);
    panel.insertBefore(followBar,detail);
    function step(d){
     const j=c.track.indexOf(frame),to=c.track[Math.max(0,Math.min(c.track.length-1,j+d))];
     go(to[0])
    }
    function go(t){
     autoplay=true;move(t);display(Math.max(0,c.cues.findLastIndex(e=>e[0]<=t)),t);resume()
    }
    function render(slot,e,list){
     if(!e){slot.replaceChildren();slot.last=null;slot.refresh?.();return}
     const [t,page,lo,hi,label,x,u]=e;
     const same=slot.last&&slot.last[1]===page&&slot.last[2]===lo&&slot.last[3]===hi;
     slot.last=e;
     slot.dataset.page=page;slot.dataset.time=t;
     if(!same){
      const img=h('img',{...(pageSrc(page)?{src:pageSrc(page)}:{}),alt:'第 '+page+' 页总谱',draggable:false});
      img.style.top=-100*lo/(hi-lo)+'%';img.style.height=100000/(hi-lo)+'%';
      const box=el('span','pl-focus'),strip=el('div','pl-window',img,box);
      strip.style.aspectRatio='1000 / '+((hi-lo)*1.414);
      const scroller=el('div','pl-scroll',strip);
      const caption=el('strong','pl-voice');
      const zoom=button('pl-action pl-zoom','全页放大',()=>enlarge(slot));zoom.disabled=!pageSrc(page);
      strip.addEventListener('click',ev=>{
       const r=strip.getBoundingClientRect(),xx=1000*(ev.clientX-r.left)/r.width,yy=lo+(hi-lo)*(ev.clientY-r.top)/r.height;
       const distance=a=>Math.max(0,a[5]-xx,xx-a[6])**2+2*Math.max(0,a[7]-yy,yy-a[8])**2;
       const candidates=list.filter(a=>a[1]===page&&a[2]<=yy&&yy<=a[3]);
       const hit=candidates.sort((a,b)=>distance(a)-distance(b)||(a[6]-a[5])-(b[6]-b[5]))[0];
       if(hit)go(hit[0])
      });
      strip.title='点击谱中的小节或台词，从这里听';
      slot.replaceChildren(el('div','pl-caption',caption,zoom),scroller);
      Object.assign(slot,{box,strip,caption,scroller})
     }
     slot.caption.textContent=(slot===main?'第 '+page+' 页　':'')+label;
     focusBox(slot.box,e,lo,hi);
     const {scroller,strip}=slot;
     const start=strip.offsetWidth*x/1000,end=strip.offsetWidth*u/1000;
     if(!same||start<scroller.scrollLeft||end>scroller.scrollLeft+scroller.clientWidth)
      scroller.scrollLeft=Math.max(0,Math.min(start-28,(start+end-scroller.clientWidth)/2));
     slot.refresh?.()
    }
    function display(i,t=c.cues[i][0]){
     const lyric=c.zh?.find(v=>v[0]<=t&&t<v[1])?.[2]||'';
     if(lyric!==spokenText){spokenText=lyric;syncLine()}
     at=i;
     if(i!==detailAt){
      detailAt=i;
      series.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      detail.textContent=c.cues[i][5]
     }
     const e=c.track.findLast(v=>v[0]<=t)||c.track[0];
     if(e!==frame){
      frame=e;render(main,e,c.track);
      previous.disabled=e===c.track[0];next.disabled=e===c.track.at(-1);
      const j=c.track.indexOf(e),up=c.track.slice(j+1).find(v=>v[1]!==e[1]);
      if(up&&state.prefetch!==up[1]){
       state.prefetch=up[1];state.img=new Image();if(pageSrc(up[1]))state.img.src=pageSrc(up[1])
      }
     }
     const s=t<3858.84?c.spoken?.findLast(v=>v[0]<=t):null;
     if(s!==backing){backing=s;render(second,s,c.spoken)}
    }
    function tick(){
     if(!valid()||state.media.paused)return;
     update();anim=requestAnimationFrame(tick)
    }
    signal.addEventListener('abort',()=>cancelAnimationFrame(anim),{once:true});
    function resume(){
     if(!ready)return;
     const m=state.media;
     if(m.ended||position()>=c.end-.08)move(c.start);
     m.play().catch(e=>{if(valid()&&e.name!=='AbortError')status.textContent='请点播放键继续'})
    }
    function position(){return state.media.currentTime+(state.media===audio?c.start:0)}
    function move(t){
     target=t;
     if(!ready)return;
     if(state.media===audio||isTonio)state.media.currentTime=t-c.start;
     else state.stream.seek(t)
    }
    function seek(i){
     display(i);move(c.cues[i][0]);autoplay=true;resume()
    }
    function update(){
     if(!valid()||!ready||state.media.seeking)return;
     const t=position();
     if(!state.media.paused&&looping&&t>=endOf(c,at)-.04){move(c.cues[at][0]);return}
     if(t>=c.end&&state.media!==audio){state.media.pause();return}
     if(t<c.start-.08&&state.media!==audio){if(t>0&&state.stream)move(c.start);return}
     display(Math.max(0,c.cues.findLastIndex(a=>a[0]<=t+.005)),t+.005)
    }
    function bind(m){
     const on=(type,fn)=>m.addEventListener(type,()=>{if(valid()&&state.media===m)fn()},{signal});
     on('playing',()=>{cancelAnimationFrame(anim);tick();status.textContent='';symbol.textContent='Ⅱ'});
     on('waiting',()=>status.textContent='正在缓冲…');
     on('pause',()=>symbol.textContent='▶');
     on('seeked',update);on('timeupdate',update);
     on('ended',()=>{if(looping)seek(at);else symbol.textContent='▶'})
    }
    function error(){
     if(!valid())return;
     status.replaceChildren(button('pl-action','载入失败 · 重试原声',()=>play(at,true,target)))
    }
    async function video(){
     if(state.media!==audio){play(at,true,ready?Math.min(c.end-.2,Math.max(c.start,position())):target);return}
     target=ready?Math.min(c.end-.2,position()):target;
     if(audio.ended)target=c.cues[at][0];
     audio.pause();ready=false;symbol.textContent='▶';
     const v=h('video',{controls:true,playsinline:true,'aria-label':title});
     state.media=v;track.replaceChildren(v);bind(v);
     v.addEventListener('loadedmetadata',fitPanel,{once:true,signal});
     watch.textContent='只听原声';status.textContent='正在载入录像…';
     try{
      if(isTonio){
       const bytes=await open(await read(url('tonio-live'),signal),'listen:tonio-live');
       if(!valid())return;
       const ref=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
       signal.addEventListener('abort',()=>URL.revokeObjectURL(ref),{once:true});
       v.addEventListener('loadedmetadata',()=>{ready=true;move(target);resume()},{once:true,signal});
       v.addEventListener('error',error,{signal});
       if(window.VTTCue){
        const cc=v.addTextTrack('subtitles','简体中文','zh-CN');
        for(const [a,b,text] of c.zh)cc.addCue(new VTTCue(a,b,text));
        const fullscreen=()=>cc.mode=showChinese&&(document.fullscreenElement===v||v.webkitDisplayingFullscreen)?'showing':'hidden';
        document.addEventListener('fullscreenchange',fullscreen,{signal});
        v.addEventListener('webkitbeginfullscreen',fullscreen,{signal});
        v.addEventListener('webkitendfullscreen',fullscreen,{signal});
        fullscreen()
       }
       v.src=ref;return
      }
      const module=await import('../stage76/player.js?v=6');
      stage??=await decodeStage(await read(new URL('../stage76/program.bin',import.meta.url),signal));
      if(!valid())return;
      state.stream=await module.stream(v,stage,b=>open(b,'stage76'),signal,()=>target,error,()=>c.end);
      if(!valid())return;
      ready=true;resume()
     }catch{error()}
    }
    bind(audio);display(index,target);
    audio.addEventListener('error',error,{signal});
    audio.addEventListener('loadedmetadata',()=>{
     if(!valid()||state.media!==audio)return;
     ready=true;status.textContent='';move(target);if(autoplay)resume()
    },{signal,once:true});
    Promise.all([read(url(key),signal).then(b=>open(b,'listen:'+key)),isTonio?pages(signal):null]).then(([bytes])=>{
     if(valid()&&isTonio){watch.disabled=false;const img=main.querySelector('img');img.src=pageSrc(frame[1]);main.querySelector('.pl-zoom').disabled=false;main.refresh?.(true)}
     if(!valid()||state.media!==audio)return;
     state.ref=URL.createObjectURL(new Blob([bytes],{type:'audio/mp4'}));audio.src=state.ref
    }).catch(()=>{if(state.media===audio)error()});
   }
   all.push(()=>play(initial))
  }
  if(id==='25'){
   const pair=el('div','pl-pair');
   keys.forEach((key,i)=>{
    const b=button('pl-action',i?'布索尼 · 幕前说白':'列昂卡瓦洛 · 幕前歌唱',()=>all[i]());
    b.dataset.key=key;pair.append(b)
   });
   section.prepend(pair)
  }else if(keys.length>1){
   const select=h('select',{class:'pl-pick','aria-label':'切换片段'},...Array.from(section.querySelectorAll('.pl-name'),(e,i)=>h('option',{value:String(i)},(i+1)+'　'+e.textContent)));
   select.onchange=()=>all[Number(select.value)]();
   section.prepend(select)
  }
  section.append(panel);
  return {section,play:all[0]}
 }
    function focusBox(box,e,lo,hi){
     const [,,,,,x,u,y,z]=e;
     Object.assign(box.style,{left:x/10+'%',width:(u-x)/10+'%',top:(y-lo)*100/(hi-lo)+'%',height:(z-y)*100/(hi-lo)+'%'})
    }
 function enlarge(slot){
  const dialog=h('dialog',{class:'pl-dialog','aria-label':'跟随播放查看总谱'});
  const img=h('img',{alt:'总谱原页'}),box=el('span','pl-focus'),paper=el('div','pl-full',img,box);
  const sheet=el('div','pl-sheet',paper),caption=el('strong','');
  let last;
  function refresh(force=false){
   const e=slot.last;if(!e){dialog.close();return}
   const [t,page,lo,hi,label,x,u,y,z]=e;
   caption.textContent='第 '+page+' 页　'+label;
   if(!last||last[1]!==page)img.src=slot.pageSrc(page);
   focusBox(box,e,0,1000);
   if(force||!last||last[1]!==page||last[2]!==lo||box.offsetTop<sheet.scrollTop||box.offsetTop+box.offsetHeight>sheet.scrollTop+sheet.clientHeight)
    sheet.scrollTop=paper.offsetHeight*(y+z)/2000-sheet.clientHeight/2;
   if(force||box.offsetLeft<sheet.scrollLeft||box.offsetLeft+box.offsetWidth>sheet.scrollLeft+sheet.clientWidth)
    sheet.scrollLeft=paper.offsetWidth*(x+u)/2000-sheet.clientWidth/2;
   last=e
  }
  const fit=button('pl-action','原寸',()=>{const big=sheet.classList.toggle('pl-big');fit.textContent=big?'适宽':'原寸';refresh(true)});
  const pause=button('pl-action','播放 / 暂停',()=>current.media.paused?current.resume():current.media.pause());
  const owner=current;
  owner.fullLine=el('div','pl-zh');owner.syncLine();
  dialog.append(el('div','pl-bar',caption,pause,fit,button('pl-action','关闭 ×',()=>dialog.close())),sheet,owner.fullLine);
  dialog.addEventListener('close',()=>{owner.fullLine=null;slot.refresh=null;dialog.remove()},{once:true});
  node.append(dialog);dialog.showModal();slot.refresh=refresh;refresh(true)
 }
 // Listening annotations never become children of the editable article.
 function annotate(id,mark,label,title,activate,cls=''){
  if(!mark)return;
  const b=button('pl-pin '+cls,'',activate);
  b.dataset.listen=id;b.title=title;b.setAttribute('aria-label',title);b.setAttribute('aria-haspopup','dialog');
  const icon=el('span','pl-icon');
  icon.setAttribute('aria-hidden','true');
  b.append(icon,el('span','pl-label',label));
  sections.set(id,{mark,b});margin.append(b)
 }
 function listening(id,mark,keys,idx=0,n){
  const first=clips[keys[0]],fig=figures.indexOf(id);
  const label=id==='25'?'幕前对听 · 唱与说':id==='24'?'《丑角》开场白':n?'附表 '+n:fig>=0?'谱例 '+(fig+1)+(id==='31'?' · 说白对照':''):id==='55'?'第 86 页 · 指星与离场':keys.length>1?'对听 '+keys.length+' 段':first.title;
  const title=id==='25'?'《丑角》与《阿尔列基诺》 · 幕前对听':label+'　'+(n?first.cues[idx][4]:keys.length===1?time(first.end-first.start):'博洛尼亚实况');
  annotate(id,mark,label,title,()=>{
   const g=group(id,keys,idx);
   if(n)g.section.prepend(el('div','pl-intro','意大利语演出，改词及删节处按场景对照。'));
   show(title,g.section);g.play(idx)
  },n?'pl-sample':fig>=0?'pl-figure':'')
 }
 function jump(id){
  const item=sections.get(id);if(!item||!node.isConnected||node.classList.contains('pp-writing'))return;
  item.mark.scrollIntoView({block:'center',behavior:'instant'});
  item.b.focus({preventScroll:true})
 }
 for(const [id,list] of Object.entries(places))listening(id,anchor(id),list.split(' '));
 for(const [id,list] of Object.entries(ext)){
  annotate(id,anchor(id),'实演对照','实演对照 · '+list.map(x=>x[0]).join('、'),()=>{
   const box=extra('pl-external');
   for(const [name,code,tip,source] of list){
    const line=el('div','pl-out',link('观看实演 · '+name,'https://www.youtube.com/watch?v='+code));
    if(source)line.append(link('对照总谱',source));
    box.append(line,el('div','pl-detail',tip))
   }
   show('实演对照',box)
  })
 }
 for(const tr of anchor(69)?.querySelectorAll('tbody tr')||[]){
  const n=Number(tr.cells[0]?.textContent.trim()),item=rows[n-1];
  if(!item)continue;
  const [k,ix]=item.split(':');
  listening('row'+n,tr,[k],Number(ix||0),n)
 }
 // Align with existing notes without moving them or changing line breaks.
 node._placeListening=()=>{
  if(!node.isConnected||!article.offsetWidth)return;
  const paper=article.getBoundingClientRect(),base=margin.getBoundingClientRect(),z=paper.height/article.offsetHeight;
  const narrow=node.classList.contains('pp-narrow');
  const occupied=side=>narrow?[]:[...node.querySelectorAll('.pp-'+side+' .pp-note')].map(n=>{
   const r=n.getBoundingClientRect();return [(r.top-base.top)/z-10,(r.bottom-base.top)/z+10]
  }).sort((a,b)=>a[0]-b[0]);
  const left=occupied('left'),right=occupied('right');
  function free(area,y,size){
   for(const [start,end] of area)if(y+size>start&&y<end)y=end;
   return y
  }
  const pins=[...sections.values()].map(({mark,b})=>({b,y:(mark.getBoundingClientRect().top-base.top)/z,size:b.offsetHeight+3})).sort((a,b)=>a.y-b.y);
  for(const {b,y,size} of pins){
   const l=free(left,y,size),r=narrow?Infinity:free(right,y,size),useRight=r<l,top=Math.min(l,r);
   b.classList.toggle('pl-right',useRight);
   b.style.top=top+'px';
   const side=useRight?right:left;
   side.push([top,top+size]);side.sort((a,b)=>a[0]-b[0])
  }
 };
 new ResizeObserver(()=>requestAnimationFrame(place)).observe(grid);
 node._jumpListening=()=>{
  const id=new URLSearchParams(location.hash.split('?')[1]).get('listen');
  if(id)requestAnimationFrame(()=>jump(id))
 };
 place();node._jumpListening()
}
