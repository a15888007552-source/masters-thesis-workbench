/* 听谱室 · 全部互动听谱共用的版面与播放器。
   各篇播放器照旧自己造出对话框（b-top / v-rail / v-keys / b-stage / b-foot），这里把它重排成同一套版面：
   谱面之上只放「看什么」，谱面之下只放「听什么」。原有按钮、下拉和 audio 仍是状态来源，逻辑一行不动。
   播放器可以在对话框上挂 dlg.room 提供更细的材料（都可省略）：
     marks(): [{t,label}]  当前录音里各乐句的起点（秒），时间带按真实时长分段
     cues():  [t,…]         逐拍（或逐小节）时间点，画成刻度
     grain:   'beat'|'bar'  时间精度；bar 不画逐拍游标
     axes():  [{name,items:[{label,on,go}]}]  成组的对照开关，side:'see'|'hear'
     heard(): string        此刻听到的是哪一版（看与听不一致时标明）
     span():  [t0,t1]       一条录音里装了几段时，时间带只画当前这一段 */
const SVG={
 play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a.6.6 0 0 0 .92.5l10.6-6.8a.6.6 0 0 0 0-1L8.92 4.7A.6.6 0 0 0 8 5.2z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/></svg>',
 again:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4.2 4.6v4.2h4.2"/></svg>',
 start:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5.5v13"/><path d="M18.5 6.2 9.6 12l8.9 5.8z" fill="currentColor"/></svg>',
 close:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 more:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18.5" cy="12" r="1.5"/></svg>'
};
const E=(tag,cls,...kids)=>{const n=document.createElement(tag);if(cls)n.className=cls;for(const k of kids)if(k!=null&&k!==false)n.append(k);return n};
const icon=(name,cls,label)=>{const b=E('button',cls);b.type='button';b.innerHTML=SVG[name];b.setAttribute('aria-label',label);b.title=label;return b};
const clock=(t,fine)=>{if(!isFinite(t)||t<0)t=0;const m=Math.floor(t/60),s=t-m*60;return m+':'+(fine?s.toFixed(1).padStart(4,'0'):String(Math.floor(s)).padStart(2,'0'))};
const text=n=>(n?.textContent||'').trim();

export function dress(dlg){
 if(!dlg||dlg.dataset.lr||!dlg.querySelector(':scope>.b-top'))return;
 const q=(s,r=dlg)=>r?r.querySelector(s):null,qa=(s,r=dlg)=>r?[...r.querySelectorAll(s)]:[];
 const top=q(':scope>.b-top'),stage=q(':scope>.b-stage'),foot=q(':scope>.b-foot');
 if(!stage)return;
 const none=document.createElement('audio');
 const live=()=>{const a=dlg.querySelectorAll('audio');return a[a.length-1]||none};
 const audio=new Proxy({},{get:(_,k)=>{const a=live(),v=a[k];return typeof v==='function'?v.bind(a):v},set:(_,k,v)=>{live()[k]=v;return true}});
 dlg.dataset.lr='1';
 const slug=[...dlg.classList].find(c=>c!=='bells408')||'';
 dlg.classList.remove('bells408');dlg.classList.add('lr');
 const hint=()=>dlg.room||{};
 const call=(k,d)=>{try{const f=hint()[k];return typeof f==='function'?f():f??d}catch{return d}};
 const off=new AbortController(),on=(n,ev,f,o)=>n.addEventListener(ev,f,{signal:off.signal,...o});

 /* —— 认出原有零件 —— */
 const title=q('.b-title',top),by=q('.b-by',top),tools=q('.b-tools',top);
 const topBtns=qa('button',top),close=topBtns.find(b=>text(b).includes('关闭'));
 const zoom=topBtns.find(b=>/放大|还原/.test(text(b))),quote=topBtns.find(b=>/原句/.test(text(b)));
 const extraTools=topBtns.filter(b=>b!==close&&b!==zoom&&b!==quote);
 const rail=qa(':scope>.b-line,:scope>.b-tabs').find(n=>q('select',n)||q('.b-pos',n));
 const tabRail=qa(':scope>.b-tabs').find(n=>n!==rail&&q('.b-tab',n)),figRail=rail?.classList.contains('b-tabs');
 const sel=q('select',rail),pos=q('.b-pos',rail)||q('.b-pos');
 const railSteps=qa('button',rail).filter(b=>/^[‹›<>]$/.test(text(b))),steps=figRail?[]:railSteps,count=q('.f-count',rail);
 const keys=q(':scope>.v-keys');
 const subline=q('.b-subline',foot),cc=q('.b-cc',subline),sub=q('.b-subtext',subline);
 const panel=q('.b-panel',foot)||foot;
 var tail;
 let menu,begin,again,restart,loops=[],speed,picks;
 function parsePanel(){
  const lines=qa('.b-line',panel).filter(n=>!n.closest('.lr-pop'));
  const routeLine=lines.find(n=>q('.b-primary',n)&&q('select',n))||null;
  menu=q('select',routeLine);begin=q('.b-primary',routeLine);again=qa('button',routeLine).find(b=>b!==begin);
  const mine=b=>b.matches('.lr-choose,.lr-route,.lr-opt'),tl=typeof tail==='undefined'?null:tail;
  const btns=[...qa('button',panel),...qa('button',tl)].filter(b=>!routeLine?.contains(b)&&!b.closest('details')&&!mine(b));
  restart=btns.find(b=>/从头/.test(text(b)));
  loops=btns.filter(b=>b!==restart&&/循环|依次|对听/.test(text(b)));
  speed=qa('select',panel).find(x=>x!==menu&&(x.getAttribute('aria-label')||'').includes('速度'))||qa('select',panel).find(x=>x!==menu);
  picks=q('details',panel)||q('details',tl)
 }
 parsePanel();
 const msg=q('.b-status',foot)||q('.b-status');
 const heading=q('.q-heading',stage),page=q('.q-page',heading),note=q('.q-note',heading);
 const side=q('.q-side',stage),ask=q('.t-ask',side),mix=q('.t-mix',side),band=q('.g-band',side),route=q('.k-route',side);
 const rows=qa('.f-row',side),fkey=q('.f-key',side),legend=q('.f-guide',side);
 const allTwins=qa('.f-twin',side),seeTwins=dlg.room?.axes?[]:allTwins.filter(b=>/^看/.test(text(b))),twins=allTwins.filter(b=>!seeTwins.includes(b)),trial=q('.g-trial',side),expl=q('.g-guide',side);
 qa('.f-time,.g-beats',side).forEach(n=>n.remove());
 let strays=[...dlg.children].filter(n=>![top,rail,keys,stage,foot,tabRail].includes(n));
 /* 个别播放器在谱面外另有几排按钮：段落归例号，声部归「看」，逐拍归时间带 */
 const btnRows=strays.filter(n=>n.children.length&&[...n.children].every(c=>c.tagName==='BUTTON'));
 const strayTabs=tabRail?null:btnRows.find(n=>/tab/.test(n.className)),strayBeats=keys?null:strays.find(n=>/beat/.test(n.className)&&[...n.children].every(c=>c.tagName==='BUTTON'));
 const strayLayers=btnRows.filter(n=>n!==strayTabs&&n!==strayBeats&&!/tab|beat|key/.test(n.className));
 const straySrc=strays.find(n=>!btnRows.includes(n)&&n.querySelector(':scope>.b-pos,:scope>.b-by'));
 strays=strays.filter(n=>n!==strayTabs&&n!==strayBeats&&n!==straySrc&&!strayLayers.includes(n));

 /* —— 小部件 —— */
 let pop=null;
 function shut(){if(!pop)return;pop.el.remove();pop.anchor.setAttribute('aria-expanded','false');pop=null}
 function popover(anchor,build,cls=''){
  anchor.setAttribute('aria-haspopup','true');anchor.setAttribute('aria-expanded','false');
  on(anchor,'click',e=>{
   e.stopPropagation();if(pop?.anchor===anchor){shut();return}shut();
   const el=E('div','lr-pop '+cls);el.setAttribute('role','menu');build(el);sheet.append(el);
   const a=anchor.getBoundingClientRect(),s=sheet.getBoundingClientRect(),w=el.offsetWidth,hh=el.offsetHeight;
   const up=a.top-s.top>s.bottom-a.bottom;
   el.style.left=Math.max(8,Math.min(s.width-w-8,a.left-s.left+a.width/2-w/2))+'px';
   el.style[up?'bottom':'top']=(up?s.bottom-a.top:a.bottom-s.top)+8+'px';
   el.dataset.side=up?'up':'down';anchor.setAttribute('aria-expanded','true');pop={el,anchor}
  })
 }
 const pick=(select,i)=>{select.selectedIndex=i;select.dispatchEvent(new Event('change',{bubbles:true}))};
 /* 下拉改成文字钮加浮层；原 select 留着当状态 */
 function chooser(select,cls,fmt=o=>o.textContent){
  const b=E('button','lr-choose '+cls);b.type='button';const lab=E('span','lr-choose-v');b.append(lab);
  if(select.getAttribute('aria-label'))b.setAttribute('aria-label',select.getAttribute('aria-label'));
  popover(b,el=>{[...select.options].forEach((o,i)=>{
   const it=E('button','lr-opt');it.type='button';it.setAttribute('role','menuitemradio');it.setAttribute('aria-checked',String(i===select.selectedIndex));
   it.append(fmt(o,true));it.onclick=()=>{shut();pick(select,i);refresh()};el.append(it)})},'lr-pop-list');
  b.sync=()=>{const o=select.options[select.selectedIndex],v=o?fmt(o,false):'';if(lab._v!==v){lab._v=v;lab.textContent=v}b.disabled=select.disabled};
  return b
 }
 const adopt=(b,cls)=>{if(b){b.classList.add(...cls.split(' '))}return b};
 const group=(cls,name,...kids)=>{kids=kids.flat().filter(Boolean);if(!kids.length)return null;const g=E('div','lr-g '+cls);if(name)g.append(E('span','lr-g-n',name));g.append(...kids);return g};

 /* —— 页眉 —— */
 const mast=E('div','lr-mast');
 if(by)mast.append(adopt(by,'lr-by'));
 if(title){const t=E('h2','lr-title');t.append(...title.childNodes);t.id='lr-t-'+Math.random().toString(36).slice(2,8);dlg.setAttribute('aria-labelledby',t.id);mast.append(t)}
 const headTools=E('div','lr-tools lr-quiet');
 for(const b of extraTools)headTools.append(adopt(b,'lr-t'));
 if(quote)headTools.append(adopt(quote,'lr-t'));
 if(cc){adopt(cc,'lr-t');cc.textContent='字幕';headTools.append(cc)}
 if(zoom)headTools.append(adopt(zoom,'lr-t'));
 let shutBtn=null;
 if(close){shutBtn=icon('close','lr-x','关闭');shutBtn.onclick=()=>close.click();headTools.append(shutBtn)}
 const head=E('header','lr-head',mast,headTools);

 /* —— 例号 —— */
 const figs=E('nav','lr-figs');figs.setAttribute('aria-label','谱例');
 let figDesc=null,figChoose=null;
 const split=s=>{const i=s.indexOf(' · ');return i<0?[s,'']:[s.slice(0,i),s.slice(i+3)]};
 for(const r of [tabRail,strayTabs])if(r){adopt(r,'lr-tabs');for(const b of qa('button',r))adopt(b,'lr-tab');figs.append(r)}
 if(route){
  adopt(route,'lr-tabs');for(const b of qa('button',route))adopt(b,'lr-tab');figs.append(route);
  if(sel){figDesc=E('span','lr-fig-d');figs.append(figDesc)}
 }else if(sel&&sel.options.length>1){
  const opts=[...sel.options];
  if(sel.dataset.lr!=='list'&&opts.length<=8&&opts.every(o=>split(o.textContent)[0].length<=9)){
   const tabs=E('div','lr-tabs');
   opts.forEach((o,i)=>{const [k]=split(o.textContent),b=E('button','lr-tab',E('strong','',k));b.type='button';b.title=o.textContent;b.onclick=()=>{pick(sel,i);refresh()};tabs.append(b)});
   tabs.sync=()=>[...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sel.selectedIndex)));
   figs.append(tabs);figs._tabs=tabs;figDesc=E('span','lr-fig-d');figs.append(figDesc)
  }else{
   figChoose=chooser(sel,'lr-fig-c',(o,full)=>{if(!full)return o.textContent;const [k,d]=split(o.textContent),f=document.createDocumentFragment();f.append(E('strong','',k),d?E('span','',d):'');return f});
   figs.append(figChoose)
  }
 }else if(sel&&sel.options.length===1){figDesc=E('span','lr-fig-d lr-fig-only');figs.append(figDesc)}
 if(figRail&&railSteps.length===2){railSteps[0].setAttribute('aria-label','上一例');railSteps[1].setAttribute('aria-label','下一例');figs.prepend(adopt(railSteps[0],'lr-turn lr-turn-s'));figs.append(adopt(railSteps[1],'lr-turn lr-turn-s'));if(count)figs.append(adopt(count,'lr-fig-d'))}

 /* —— 看：谱面上方 —— */
 const seeAxes=E('div','lr-axes'),hearAxes=E('div','lr-axes');
 const see=E('div','lr-see');
 const plate=E('div','lr-plate');if(page)plate.append(adopt(page,'lr-page'));plate.append(seeAxes);
 if(seeTwins.length){const g=E('div','lr-axis');for(const b of seeTwins)g.append(adopt(b,'lr-t'));plate.append(g)}
 see.append(plate);
 if(mix){adopt(mix,'lr-layers');for(const b of qa('button',mix))adopt(b,'lr-layer');see.append(mix)}
 for(const r of strayLayers){adopt(r,'lr-layers');for(const b of qa('button',r))adopt(b,'lr-layer');see.append(r)}
 if(straySrc){const b=q(':scope>.b-by',straySrc),p=q(':scope>.b-pos',straySrc);if(b&&!page)plate.prepend(adopt(b,'lr-page'));if(p&&!note)see.append(adopt(p,'lr-loc'));if(straySrc.children.length)strays.push(straySrc);else straySrc.remove()}
 if(note)see.append(adopt(note,'lr-loc'));
 heading?.remove();

 /* —— 读：谱面下方的解说 —— */
 const read=E('div','lr-read'),words=E('div','lr-words');
 const say=sub?E('p','lr-caption'):null;if(say)words.append(say);
 if(ask)words.append(adopt(ask,'lr-ask'));
 if(steps.length===2){steps[0].setAttribute('aria-label','上一处');steps[1].setAttribute('aria-label','下一处');read.append(adopt(steps[0],'lr-turn'),words,adopt(steps[1],'lr-turn'))}else read.append(words);

 /* —— 听：时间带 —— */
 const play=icon('play','lr-play','播放'),replay=icon('again','lr-ic lr-again','重听此句'),toStart=icon('start','lr-ic lr-start','从头听');
 const marks=strayBeats?adopt(strayBeats,'lr-marks lr-beats'):E('div','lr-marks'),ticks=E('div','lr-ticks'),fill=E('i','lr-fill'),thumb=E('i','lr-thumb'),ghost=E('i','lr-ghost');
 const lane=rows.length?E('div','lr-lane f-track'):null,veil=lane?E('i','lr-veil'):null;
 const track=E('div','lr-track',lane,veil,ticks,fill,ghost,thumb);if(lane)track.classList.add('lr-laned');
 track.setAttribute('role','slider');track.tabIndex=0;track.setAttribute('aria-label','播放位置');
 const jumpBtns=keys?qa('button',keys):[];
 for(const b of jumpBtns)marks.append(adopt(b,'lr-mark'));
 const markBtns=()=>strayBeats?qa('button',marks):jumpBtns;
 const ribbon=E('div','lr-ribbon',marks,track);if(!markBtns().length)ribbon.classList.add('lr-bare');
 const time=E('span','lr-time'),now=E('b',''),total=E('span','');time.append(now,total);
 const heard=E('span','lr-heard');
 const transport=E('div','lr-transport',toStart,play,replay,ribbon,time);
 /* 一段放完停在段尾时，各篇播放器会马上再停一次；这时点播放就从这一段的开头重来 */
 let tap=0;
 play.onclick=()=>{
  const n=++tap,t=audio.currentTime;if(!audio.paused){audio.pause();return}
  const stuck=()=>{if(n===tap&&audio.paused&&t>.3&&Math.abs(audio.currentTime-t)<.35)toStart.click()};
  audio.play().then(()=>setTimeout(stuck,260),e=>{if(e?.name==='AbortError')stuck()})
 };
 toStart.onclick=()=>{if(restart)restart.click();else{audio.currentTime=0;audio.play().catch(()=>{})}};
 replay.onclick=()=>{const b=markBtns().find(x=>x.getAttribute('aria-pressed')==='true'&&!x.hidden);if(b)b.click();else if(restart)restart.click();else{audio.currentTime=0;audio.play().catch(()=>{})}};

 /* —— 研读一行 —— */
 const stepG=null;
 const twinG=group('lr-twins','',twins.map(b=>adopt(b,'lr-t')));if(twinG&&dlg.room?.axes)twinG.hidden=true;
 const trialG=trial?group('lr-trial','',adopt(trial,'lr-t'),expl&&adopt(expl,'lr-expl')):null;
 tail=E('div','lr-tail');
 let speedBtn=null,routeBtn=null,panelSig=null;
 function dressPanel(){
  parsePanel();const sig=[menu,begin,restart,speed,picks,...loops];
  if(panelSig&&sig.length===panelSig.length&&sig.every((x,i)=>x===panelSig[i]))return;panelSig=sig;
  tail.replaceChildren();speedBtn=routeBtn=null;
  const loopG=group('lr-loops','',loops.map(b=>adopt(b,'lr-t')));if(loopG)tail.append(loopG);
  if(picks){adopt(picks,'lr-picks');tail.append(picks)}
  if(speed){const sp=o=>{const v=+o.value;return v===1?'原速':v+' 倍速'};speedBtn=chooser(speed,'lr-speed lr-t',sp);tail.append(speedBtn)}
  if(menu&&begin){
   routeBtn=E('button','lr-t lr-route','对听');routeBtn.type='button';
   popover(routeBtn,el=>{
    el.append(E('div','lr-pop-h','对听'));
    [...menu.options].forEach((o,i)=>{const it=E('button','lr-opt');it.type='button';it.setAttribute('role','menuitem');it.setAttribute('aria-checked',String(i===menu.selectedIndex));
     it.append(E('i','',String(i+1).padStart(2,'0')),E('span','',o.textContent));it.onclick=()=>{shut();pick(menu,i);begin.click();refresh()};el.append(it)});
    if(again){const r=E('button','lr-opt lr-opt-x');r.type='button';r.setAttribute('role','menuitemcheckbox');r.setAttribute('aria-checked',again.getAttribute('aria-pressed')||'false');r.textContent=text(again);r.onclick=()=>{shut();again.click();refresh()};el.append(r)}
   },'lr-pop-list lr-pop-routes');tail.append(routeBtn)
  }
 }
 if(legend)adopt(legend,'lr-legend');
 const study=E('div','lr-study lr-quiet',stepG,hearAxes,twinG,trialG,legend,E('span','lr-gap'),heard,tail);
 /* 状态行只留录音与来源，旧文案里的操作指引不上版面 */
 const HOW=/点谱面|点击谱面|点角色|点图中|点任一|左右键|用「|时间按钮|^点/;
 const tidy=()=>{if(!msg||msg.querySelector('button'))return;const t=msg.textContent;
  const c=t.split(/(?<=[｜。，])/).filter(x=>!HOW.test(x.trim())).join('').replace(/[\s　｜，·／]+$/,'').replace(/^[\s　｜，·／]+/,'').replace(/｜(?=\S)/g,'｜　');
  if(c!==t)msg.textContent=c};
 if(msg){adopt(msg,'lr-status');tidy();new MutationObserver(tidy).observe(msg,{childList:true,characterData:true,subtree:true})}
 const dock=E('footer','lr-dock',transport,study);

 /* —— 组装 —— */
 const hold=E('div','lr-hold');hold.hidden=true;
 const main=E('div','lr-main');
 const extra=strays.length?E('div','lr-extra',...strays):null;
 main.append(...[see,extra,stage,read].filter(Boolean));
 const sheet=E('div','lr-sheet',head,figs,main,dock,msg,hold);
 hold.append(top,rail||'',keys||'',foot||'');dressPanel();
 if(rows.length&&sel&&sel.options.length===rows.length)hold.append(...rows);
 for(const n of [band,fkey,q('.f-buttons',side)])if(n&&!n.querySelector('button,i,span'))n.remove();
 if(fkey&&!fkey.children.length)fkey.remove();

 if(side&&!side.children.length)side.remove();
 dlg.append(sheet);
 if(slug)sheet.dataset.piece=slug;

 /* —— 时间带的刻度与分段 —— */
 /* 段落按真实时长分宽窄，窄得写不下名字的记下来，由样式决定怎么露出全名 */
 function fit(){
  const list=jumpBtns.filter(b=>!b.hidden);if(!list.length||!marks.clientWidth)return;
  for(const b of list){delete b.dataset.cut;delete b.dataset.flip}
  const wideAll=marks.clientWidth,x0=marks.getBoundingClientRect().left;
  const got=list.map(b=>{const c=getComputedStyle(b),pad=parseFloat(c.paddingLeft)+parseFloat(c.paddingRight);return [b,b.scrollWidth,b.clientWidth,b.getBoundingClientRect().left-x0,pad]});
  for(const [b,need,has,x,pad] of got){
   b.dataset.name=text(b);if(!b.title)b.title=text(b);
   if(need<=has+1)continue;
   b.dataset.cut=has-pad<40?'thin':'part';if(x+need+6>wideAll)b.dataset.flip='1'
  }
 }
 let sig='',dur=0,fine=true,w0=0,w1=0;const wide=()=>w1-w0>0?w1-w0:dur;
 function layout(){
  dur=isFinite(audio.duration)&&audio.duration>0?audio.duration:0;
  const ms=(call('marks',null)||[]).filter(m=>isFinite(m.t)),cs=call('cues',null)||[];
  const shown=jumpBtns.filter(b=>!b.hidden),sp=call('span',null),cut=!!(sp&&sp[1]>sp[0]);w0=cut?sp[0]:0;w1=cut?sp[1]:dur;
  const s=[audio.currentSrc,dur.toFixed(2),w0,w1,ms.map(m=>m.t).join(),cs.length,shown.map(text).join('/')].join('|');
  if(s===sig)return;sig=s;fine=dur<90;
  const end=cut?w1:dur||cs.at?.(-1)||ms.at?.(-1)?.t||0;
  if(ms.length&&ms.length===shown.length&&end>0){
   ribbon.classList.add('lr-true');
   shown.forEach((b,i)=>{const a=i?ms[i].t:w0,z=i+1<ms.length?ms[i+1].t:end;b.style.flex=Math.max(.001,z-a)+' 1 0'})
  }else{ribbon.classList.remove('lr-true');shown.forEach(b=>b.style.flex='')}
  ticks.replaceChildren();
  if(end>0){
   const bar=call('grain','beat')==='bar';
      for(const m of ms){if(m.t<=w0)continue;const i=E('i','lr-cut');i.style.left=(m.t-w0)/(end-w0)*100+'%';ticks.append(i)}
   ticks.dataset.grain=bar?'bar':'beat'
  }
  fit()
 }
 /* —— 状态同步 —— */
 /* 「看」「听」的选项随音乐增减：各占固定的一条，放不下就在条里横着走，末尾的小箭头列出全部，不折行也不压到别的字 */
 let axSig='';const strips=new Map();
 function strip(a){
  const key=a.side+'|'+a.name;let g=strips.get(key);if(g)return g;
  const row=E('div','lr-strip'),more=E('button','lr-more');more.type='button';more.setAttribute('aria-label','全部');
  g=E('div','lr-axis',E('span','lr-g-n',a.name),row,more);g.row=row;g.items=[];strips.set(key,g);
  popover(more,el=>{for(const it of g.items){const b=E('button','lr-opt',it.label);b.type='button';b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',String(!!it.on));b.disabled=!!it.off;b.onclick=()=>{shut();it.go();refresh()};el.append(b)}},'lr-pop-list');
  on(row,'wheel',e=>{if(row.scrollWidth>row.clientWidth+1&&!e.deltaX){e.preventDefault();row.scrollLeft+=e.deltaY}},{passive:false});
  on(row,'scroll',()=>edge(g));return g
 }
 const edge=g=>{const r=g.row,n=r.scrollWidth-r.clientWidth;g.toggleAttribute('data-over',n>1);r.toggleAttribute('data-l',r.scrollLeft>1);r.toggleAttribute('data-r',r.scrollLeft<n-1)};
 function reveal(g){
  edge(g);const r=g.row,b=r.querySelector('[aria-pressed=true]');if(!b||!g.hasAttribute('data-over'))return;
  const x=b.offsetLeft-r.offsetLeft,w=b.offsetWidth;if(x<r.scrollLeft+20)r.scrollLeft=x-28;else if(x+w>r.scrollLeft+r.clientWidth-20)r.scrollLeft=x+w-r.clientWidth+28;edge(g)
 }
 function axes(){
  const list=call('axes',null)||[],s=JSON.stringify(list.map(a=>[a.name,a.side,a.items.map(i=>[i.label,!!i.on,!!i.off])]));
  if(s===axSig)return;axSig=s;const live=new Set();
  for(const a of list){
   const g=strip(a),x=g.row.scrollLeft;live.add(g);g.items=a.items;
   g.row.replaceChildren(...a.items.map(it=>{const b=E('button','lr-t',it.label);b.type='button';b.title=it.label;b.setAttribute('aria-pressed',String(!!it.on));b.disabled=!!it.off;b.onclick=()=>{it.go();refresh()};return b}));
   const home=a.side==='hear'?hearAxes:seeAxes;if(g.parentNode!==home)home.append(g);g.row.scrollLeft=x
  }
  for(const g of strips.values())if(!live.has(g))g.remove();
  live.forEach(reveal)
 }
 /* 解说有长有短：按这一段里最长的一句留好高度，谱面就不会跟着字数忽大忽小 */
 let resSig='',most=0;
 function reserve(){
  if(!say)return;const W=words.clientWidth,list=call('captions',null),asks=ask&&!ask.hidden?ask.textContent:'';
  if(!W)return;
  const k=[W,innerHeight,say.hidden,asks,document.fonts?.status,list?list.length+list[0]+list.at(-1):''].join('|'),fresh=k!==resSig;
  if(!list){if(fresh){resSig=k;most=0;words.style.minHeight=''}if(say._r!==say.textContent||fresh){say._r=say.textContent;const n=words.offsetHeight;if(n>most){most=n;words.style.minHeight=n+'px'}}return}
  if(!fresh)return;resSig=k;words.style.minHeight='';if(say.hidden)return;
  const was=say.textContent;let n=0;
  for(const t of [...new Set(list)].sort((a,b)=>b.length-a.length).slice(0,6)){say.textContent=t;n=Math.max(n,words.offsetHeight)}
  say.textContent=was;words.style.minHeight=n+'px'
 }
 /* 解说一句停够读完它的时间：音走得再快，字也不跟着闪。读完再换到此刻响着的那一句；停下来、或自己点了某处，马上换 */
 let saidAt=0,due=0,free=0,said=[],saidPos='',saidCue=null,saidLine=null;
 const stay=t=>Math.min(7500,Math.max(2600,900+t.length*125));
 /* 台词讲的是谱上哪几格：各篇重画谱面时格子会换新，所以记编号，不记元素 */
 const keyOf=h=>h.dataset.r?'r'+h.dataset.r:h.dataset.q?'q'+h.dataset.q:h.title+'@'+[...h.parentNode.children].indexOf(h);
 const lit=()=>qa('.b-hit[aria-pressed="true"]',stage).filter(b=>b.offsetParent);
 const line=()=>call('line',null)??lit()[0]?.closest('.b-score')??null;
 function speak(now){
  if(!say)return;clearTimeout(due);due=0;
  if(say.hidden!==sub.hidden)say.hidden=sub.hidden;
  const t=sub.textContent;if(t===say._t){markSaid();return}
  const at=performance.now(),full=stay(say._t||''),gone=at-saidAt,here=line();
  if(!now&&say._t&&at>free&&!audio.paused){
   const turned=here!==saidLine;
   /* 谱换行了，上一句也读得差不多了：跟着换 */
   if(gone<full*(turned?.7:1)){due=setTimeout(speak,(turned?full*.7:full)-gone+20);markSaid();return}
   /* 这一行只剩一小会儿，新句子开了头也读不完：留着上一句，等换行 */
   const left=(call('turn',Infinity)-audio.currentTime)*1000/(audio.playbackRate||1);
   if(!turned&&left>0&&left<stay(t)*.7){due=setTimeout(speak,left+60);markSaid();return}
  }
  say._t=t;saidAt=at;saidLine=here;say.replaceChildren(...[...sub.childNodes].map(n=>n.cloneNode(true)));
  if(t&&!say.hidden)say.animate?.([{opacity:.15},{opacity:1}],{duration:260,easing:'ease-out'});
  mind();markSaid()
 }
 /* 有的格子比台词晚亮一瞬，就按数据里这一句对应的格子记 */
 function mind(){const n=lit().map(keyOf);saidCue=call('cueId',null);said=n.length?n:call('spots',null)||[];saidPos=call('where','')||''}
 /* 台词讲哪里，谱上就标哪里，名字写在那一处上方；正在响的那一格另用细线 */
 const tag=E('span','lr-tag');tag.hidden=true;let tagAt='';
 const nameOf=h=>(h.title||'').replace(/^谱段 \d+ · /,'').trim();
 function markSaid(){
  const sync=!say||say.hidden||!say._t||sub.textContent===say._t,now=lit();if(sync)mind();
  sheet.classList.toggle('lr-held',!sync);
  const all=qa('.b-hit',stage);
  /* 换了一张图：到新图里找这句台词讲的那一处 */
  if(!sync&&saidCue!=null&&dlg.room?.spots){const have=new Set(all.map(keyOf));if(!said.some(k=>have.has(k))){const s=dlg.room.spots(saidCue);if(s.length)said=s}}
  const set=new Set(said),on=[];
  for(const h of all){const y=set.has(keyOf(h));if(h.classList.contains('lr-said')!==y)h.classList.toggle('lr-said',y);if(y&&h.offsetParent)on.push(h)}
  const h=on[0],seen=qa('[aria-pressed="true"]',seeAxes).map(text),own=h?nameOf(h):'',name=!h?'':own&&!seen.includes(own)&&!qa('.b-hit',h.parentNode).some(x=>x!==h&&!set.has(keyOf(x))&&nameOf(x)===own)?own:saidPos,box=h?.closest('.b-score'),home=box?.closest('.q-pane');
  /* 表格的行自己有字，不再写名字 */
  const row=h&&h.offsetWidth>box?.offsetWidth*.3&&h.offsetHeight<box?.offsetHeight*.12;
  if(!name||!home||row){tag.hidden=true;return}
  if(tag.parentNode!==home)home.append(tag);if(tag.textContent!==name)tag.textContent=name;tag.hidden=false;
  const p=home.getBoundingClientRect(),r=h.getBoundingClientRect(),x=Math.max(0,Math.min(r.left-p.left+home.scrollLeft,home.scrollLeft+home.clientWidth-tag.offsetWidth)),y=Math.max(0,r.top-p.top+home.scrollTop-tag.offsetHeight-3);
  const at=Math.round(x)+'px '+Math.round(y)+'px';if(at!==tagAt){tagAt=at;tag.style.translate=at}
 }
 let saidSig=null;
 function follow(){const a=stage.querySelector('.b-hit'),k=lit().map(keyOf).join()+'|'+stage.clientWidth+'x'+stage.clientHeight+'|'+(a?.offsetWidth||0)+'|'+(a?.offsetLeft||0)+'|'+(say?.hidden);if(a!==follow.a||k!==saidSig){follow.a=a;saidSig=k;markSaid()}}

 const cap=im=>{const b=im.closest('.b-score');if(b&&im.naturalWidth){b.style.setProperty('--lr-max',Math.round(im.naturalWidth*1.7)+'px');
  /* 卡片里的谱（可能分几张）合起来的宽高比，用来让整张卡片尽量一眼看全 */
  const card=b.parentElement;if(card.classList.contains('b-card')){let sum=0;for(const x of card.children)if(x.classList.contains('b-score')&&x.offsetWidth)sum+=x.offsetHeight/x.offsetWidth;if(sum)card.style.setProperty('--lr-ar',(1/sum).toFixed(4))}}};
 let laneSig=null;
 function paintLane(){
  if(!lane)return;const src=rows.find(r=>r.getAttribute('aria-pressed')==='true')?.querySelector('.f-track');
  if(src===laneSig)return;laneSig=src;lane.replaceChildren();if(!src)return;
  for(const i of src.children)if(!i.classList.contains('f-needle'))lane.append(i.cloneNode(true))
 }
 let lastHit=null;
 function cursor(){
  const hit=qa('.b-hit[aria-pressed="true"]',stage).find(b=>b.offsetParent);
  if(hit===lastHit)return;lastHit?.classList.remove('lr-span');lastHit=hit;if(!hit)return;
  const box=hit.closest('.b-score')||hit.parentElement,w=hit.offsetWidth/(box.offsetWidth||1);
  hit.classList.toggle('lr-span',w>.16||call('grain','beat')==='bar')
 }
 function refresh(){
  if(!dlg.isConnected)return;
  layout();axes();reserve();cursor();follow();paintLane();for(const im of qa('.b-score img',stage))if(!im._cap&&im.naturalWidth&&im.offsetWidth){im._cap=1;cap(im)}
  const end=wide()||0,t=Math.min(end||1e9,Math.max(0,(audio.currentTime||0)-w0)),p=end?Math.min(1,t/end):0;
  fill.style.transform='scaleX('+p+')';if(veil)veil.style.left=p*100+'%';thumb.style.left=p*100+'%';
  const a=clock(t,false),b=end?clock(end,false):'';
  if(now._v!==a){now._v=a;now.textContent=a}if(total._v!==b){total._v=b;total.textContent=b?' / '+b:''}
  track.setAttribute('aria-valuenow',t.toFixed(1));track.setAttribute('aria-valuemax',end.toFixed(1));track.setAttribute('aria-valuetext',a);
  const playing=!audio.paused&&!audio.ended;
  if(play._p!==playing){play._p=playing;play.innerHTML=SVG[playing?'pause':'play'];play.setAttribute('aria-label',playing?'暂停':'播放');play.title=playing?'暂停':'播放'}
  const st=playing?'playing':t>0.05||dlg.dataset.state==='paused'?'paused':'idle';
  if(dlg.dataset.state!==st)dlg.dataset.state=st;
  if(end&&!sheet.dataset.ready)sheet.dataset.ready='1';
  speedBtn?.sync();figChoose?.sync();figs._tabs?.sync();
  if(figDesc&&sel){const o=sel.options[sel.selectedIndex],v=o?(route||figs._tabs?split(o.textContent)[1]||o.textContent:o.textContent):'';if(figDesc._v!==v){figDesc._v=v;figDesc.textContent=v}}
  if(routeBtn&&again)routeBtn.dataset.loop=again.getAttribute('aria-pressed')||'false';
  const hv=call('heard','')||'';if(heard._v!==hv){heard._v=hv;heard.textContent=hv;heard.hidden=!hv}
  if(sub)read.classList.toggle('lr-mute',sub.hidden);
  if(cc&&text(cc)!=='字幕')cc.textContent='字幕';
  sheet.classList.toggle('lr-wide',stage.classList.contains('b-wide'))
 }
 if(say){
  const so=new MutationObserver(()=>speak());so.observe(sub,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  const mine=()=>{free=performance.now()+450;queueMicrotask(()=>speak(true))};
  for(const ev of ['click','change','keydown'])on(dlg,ev,e=>{if(ev!=='keydown'||/^(Arrow|Home|End|Page| $|Enter)/.test(e.key))mine()},{capture:true});
  on(track,'pointerdown',mine);on(track,'pointermove',e=>{if(e.buttons)mine()});
  on(dlg,'pause',()=>setTimeout(()=>{if(audio.paused)speak(true)},120),{capture:true});
  off.signal.addEventListener('abort',()=>{so.disconnect();clearTimeout(due)});speak(true)
 }
 let raf=0;const loop=()=>{refresh();raf=!audio.paused&&dlg.open?requestAnimationFrame(loop):0};
 const kick=()=>{refresh();if(!raf&&!audio.paused)raf=requestAnimationFrame(loop)};
 for(const ev of ['play','playing','pause','ended','seeked','timeupdate','loadedmetadata','durationchange','emptied','ratechange'])on(dlg,ev,kick,{capture:true});
 const pm=new MutationObserver(()=>{dressPanel();refresh()});pm.observe(panel,{childList:true,subtree:true});
 on(dlg,'click',()=>queueMicrotask(refresh));on(dlg,'change',()=>queueMicrotask(refresh));
 const mo=new MutationObserver(()=>refresh());mo.observe(stage,{subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden','data-lens']});
 if(rows.length)mo.observe(hold,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 if(keys)mo.observe(marks,{subtree:true,attributes:true,attributeFilter:['hidden']});

 /* —— 拖动时间带 —— */
 const at=e=>{const r=track.getBoundingClientRect();return Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))};
 let drag=false;
 on(track,'pointerdown',e=>{if(!dur)return;drag=true;track.setPointerCapture(e.pointerId);audio.currentTime=w0+at(e)*wide();refresh()});
 on(track,'pointermove',e=>{const p=at(e);ghost.style.left=p*100+'%';if(drag&&dur){audio.currentTime=w0+p*wide();refresh()}});
 on(track,'pointerup',()=>{drag=false});on(track,'pointercancel',()=>{drag=false});
 on(track,'keydown',e=>{if(!dur)return;const d={ArrowLeft:-1,ArrowRight:1,Home:-1e9,End:1e9}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();audio.currentTime=Math.min(w0+wide()-.05,Math.max(w0,audio.currentTime+d*(e.shiftKey?5:1)));refresh()});

 /* —— 键盘与静默 —— */
 on(dlg,'keydown',e=>{
  if(e.key==='Escape'&&pop){e.preventDefault();e.stopPropagation();shut();return}
  if(e.target.closest('input,textarea,select'))return;
  if(e.key===' '&&!e.target.closest('.lr-pop')){e.preventDefault();e.stopPropagation();play.click()}
  else if((e.key==='r'||e.key==='R')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();replay.click()}
 },{capture:true});
 on(sheet,'click',e=>{if(pop&&!e.target.closest('.lr-pop'))shut()});
 let wake=0;const awake=()=>{sheet.dataset.awake='1';clearTimeout(wake);wake=setTimeout(()=>delete sheet.dataset.awake,2600)};
 on(sheet,'pointermove',awake);on(sheet,'pointerdown',awake);on(sheet,'keydown',awake);on(sheet,'focusin',awake);
 on(dlg,'close',()=>{shut();cancelAnimationFrame(raf);raf=0;delete dlg.dataset.state});
 const gone=new MutationObserver(()=>{if(!dlg.isConnected){off.abort();mo.disconnect();pm.disconnect();gone.disconnect();cancelAnimationFrame(raf)}});
 gone.observe(dlg.parentNode||document.body,{childList:true});
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(()=>{strips.forEach(reveal);reserve()});ro.observe(sheet);off.signal.addEventListener('abort',()=>ro.disconnect())}
 if(jumpBtns.length&&typeof ResizeObserver==='function'){let w=0;const ro=new ResizeObserver(()=>{if(marks.clientWidth!==w){w=marks.clientWidth;fit()}});ro.observe(marks);off.signal.addEventListener('abort',()=>ro.disconnect())}
 refresh();
 return {refresh}
}

/* 宿主页调用一次：以后凡是加到页面上的听谱对话框都会换成这套版面 */
export function watch(root=document.body,match='dialog.bells408'){
 const scan=n=>{if(n.nodeType!==1)return;if(n.matches?.(match))dress(n);else n.querySelectorAll?.(match).forEach(dress)};
 root.querySelectorAll(match).forEach(dress);
 const mo=new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)scan(n)});
 mo.observe(root,{childList:true});
 /* 论文页里的入口：题目记到 data-label，供页边的圆点指上去时显示 */
 /* 挨在一起的入口往下让开，不叠 */
 /* 入口对着哪句话：挂在谱例上的对题注，挂在段落后的对数据里那句引文 */
 const hold=b=>{if(b.parentElement?.matches('figure'))return b.parentElement;let p=b.previousElementSibling;while(p&&p.matches('button'))p=p.previousElementSibling;return p};
 const find=(p,q,whole,back)=>{
  /* 标点和空白不算数：数据里的引文和页面上的字常在标点上有出入 */
  const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),all=[],core=[],SKIP=/[\s\p{P}\p{S}]/u,END=/[。！？；]/;let s='';
  for(let n;n=w.nextNode();)for(let i=0;i<n.data.length;i++){const c=n.data[i];if(/\s/.test(c))continue;all.push([n,i,c]);if(!SKIP.test(c)){core.push(all.length-1);s+=c}}
  q=q.replace(/[\s\p{P}\p{S}]/gu,'');if(!all.length)return null;
  let a=0,z=0;if(q){const k=s.indexOf(q);if(k<0)return null;a=core[k];z=core[k+q.length-1]}
  if(back)while(a>0&&z-a<260&&!END.test(all[a-1][2]))a--;
  if(back&&/[”』」）]/.test(all[a][2])&&a<z)a++;
  if(whole)while(z<all.length-1&&z-a<260&&!END.test(all[z][2]))z++;
  else if(END.test(all[z+1]?.[2]||''))z++;
  if(END.test(all[z][2])&&/[”』」）]/.test(all[z+1]?.[2]||''))z++;
  const r=document.createRange();r.setStart(all[a][0],all[a][1]);r.setEnd(all[z][0],all[z][1]+1);return r
 };
 /* 每一道都要划得出来：先找数据里写明的那句话；没写明的，找旁边提到这个谱例的那句；再没有，就划它所在的那一段 */
 const sayOf=b=>{
  const a=b._mark||hold(b);if(!a)return[];
  if(b._mark)return[find(a,'',true)].filter(Boolean);
  const fig=a.matches?.('figure'),paper=a.closest('.mp-paper'),ps=paper?[...paper.querySelectorAll('p[data-page]')]:[];
  const seek=f=>{let r=!fig&&f(a);if(r)return r;const near=ps.filter(p=>p.dataset.page===a.dataset.page);for(const p of [...near,...ps])if((r=f(p)))return r;return null};
  const out=[],cap=fig&&a.querySelector('figcaption');
  if(cap&&cap.textContent.trim()){const r=document.createRange();r.selectNodeContents(cap);out.push(r)}
  const qs=b._qs?.size?[...b._qs]:b.dataset.quote?[b.dataset.quote]:[],ks=b._ks?.size?[...b._ks]:b.dataset.key?[b.dataset.key]:[];
  for(const q of qs){const r=seek(p=>find(p,q.replace(/…$/,''),/…$/.test(q)));if(r)out.push(r)}
  for(const k of ks){const r=seek(p=>find(p,k,true,true));if(r)out.push(r)}
  if(out.length)return out;
  if(fig){let up=a,dn=a;for(let i=0;i<4;i++){for(const p of [up=up?.previousElementSibling,dn=dn?.nextElementSibling])if(p?.matches('p')){const m=/(谱例|例|图|表)\s*\d+/.exec(p.textContent);if(m){const r=find(p,m[0],true,true);if(r)return[r]}}}const all=paper?[...paper.querySelectorAll('p,h1,h2,h3,h4,h5,h6,figcaption')].filter(p=>!a.contains(p)&&/[\p{L}\p{N}]/u.test(p.textContent)):[],k=all.findLastIndex(p=>p.compareDocumentPosition(a)&4),p=all[k]||all[0];
   if(p?.matches('p')){const last=p.textContent.split(/[。！？；]/).filter(x=>/\p{L}/u.test(x)).pop(),r=last&&find(p,last,true,true);if(r)return[r]}
   if(p){const r=document.createRange();r.selectNodeContents(p);return[r]}return[]}
  const r=document.createRange();r.selectNodeContents(a);return[r]
 };
 let due=0;const spread=()=>{due=0;const es=[...root.querySelectorAll('.mp-paper :is('+IN+')')];
  es.forEach(e=>{e.style.translate='';e.style.display='';delete e.dataset.tight;delete e.dataset.more;e._n=1;e._qs=new Set(e.dataset.quote?[e.dataset.quote]:[]);e._ks=new Set(e.dataset.key?[e.dataset.key]:[])});
  /* 一段话旁边只留一道：这段里的几段录音并在一起，不排成一列 */
  const at=new Map();
  for(const e of es){const a=hold(e);if(!a)continue;const lead=at.get(a);if(lead){e.style.display='none';lead._n++;if(e.dataset.quote)lead._qs.add(e.dataset.quote);if(e.dataset.key)lead._ks.add(e.dataset.key)}else at.set(a,e)}
  const live=es.filter(e=>e.style.display!=='none');
  live.forEach(e=>{if(e._n>1)e.dataset.more=' · 共 '+e._n+' 段'});
  /* 挪到那句话旁边 */
  const zoom=e=>e.getBoundingClientRect().height/e.offsetHeight||1,dy=new Map();
  for(const e of live){const fig=hold(e);if(fig?.matches('figure')){/* 跟着谱例的，对准谱图正中 */const g=[...fig.querySelectorAll('img')].map(i=>i.getBoundingClientRect()).filter(r=>r.height>8);if(!g.length)continue;const top=Math.min(...g.map(r=>r.top)),bot=Math.max(...g.map(r=>r.bottom));if(bot-top<130)e.dataset.tight='';const b=e.getBoundingClientRect();dy.set(e,((top+bot)/2-(b.top+b.height/2))/zoom(e));continue}const rs=(sayOf(e)||[]).flatMap(r=>[...r.getClientRects()]);if(!rs.length)continue;const top=Math.min(...rs.map(r=>r.top)),bot=Math.max(...rs.map(r=>r.bottom));if(bot-top<120)e.dataset.tight='';const b=e.getBoundingClientRect();dy.set(e,((top+bot)/2-(b.top+b.height/2))/zoom(e))}
  for(const [e,d] of dy)e.style.translate='0 '+d+'px';
  /* 还挨着的往下让开，不叠 */
  const rs=live.map(e=>[e,e.getBoundingClientRect()]).filter(x=>x[1].height).sort((x,y)=>x[1].top-y[1].top);let floor=-1e9;
  for(const [e,r] of rs){const z=zoom(e),d=Math.max(0,floor-r.top);if(d)e.style.translate='0 '+((dy.get(e)||0)+d/z)+'px';floor=r.top+d+r.height+4*z}},go=()=>{if(due)spread()},ask=()=>{if(due)return;due=1;requestAnimationFrame(go);setTimeout(go,160)};
 /* 指上去时像页边批注：说明这段录音对着哪个谱例、哪句话 */
 const note=(b,t)=>{
  let n='';const cap=b.closest('figure')?.querySelector('figcaption')?.textContent.replace(/\s+/g,' ').trim();
  if(b.dataset.quote)n='「'+b.dataset.quote+'」';
  else if(cap)n=cap.length>70?cap.slice(0,70)+'…':cap;
  else{let p=b.previousElementSibling;while(p&&p.matches('button'))p=p.previousElementSibling;const x=(p?.textContent||'').replace(/\s+/g,' ').trim();n=x?(x.length>46?x.slice(0,46)+'…':x):''}
  n=n.replace(/[\u2460-\u24ff\u3251-\u325f\u32b1-\u32bf]+/g,'').trim();
  if(n&&n!==t&&b.dataset.note!==n)b.dataset.note=n
 };
 const IN='button.bells408-entry,button.tur-inline',name=b=>{ask();const t=b.textContent.replace(/^[▶\s]+/,'').trim();if(t&&b.dataset.label!==t){b.dataset.label=t;b.setAttribute('aria-label',t)}note(b,t)};
 addEventListener('resize',ask);root.addEventListener('load',ask,true);
 /* 右边放不下批注时翻到左边 */
 const side=e=>{const b=e.target.closest?.(IN+',.pl-margin button.pl-pin');if(!b)return;if(b.getBoundingClientRect().right+190>document.documentElement.clientWidth)b.dataset.side='l';else delete b.dataset.side};
 root.addEventListener('pointerover',side);root.addEventListener('focusin',side);
 /* 指到哪一道，正文里就划出哪句话 */
 const canMark=!!(window.CSS&&CSS.highlights&&window.Highlight),PIN=IN+',.pl-margin button.pl-pin';
 const say=e=>{const b=e.target.closest?.(PIN);if(!b||!canMark)return;const r=sayOf(b);r.length?CSS.highlights.set('listen-say',new Highlight(...r)):CSS.highlights.delete('listen-say')};
 const hush=e=>{if(canMark&&e.target.closest?.(PIN))CSS.highlights.delete('listen-say')};
 root.addEventListener('pointerover',say);root.addEventListener('focusin',say);root.addEventListener('pointerout',hush);root.addEventListener('focusout',hush);
 const tag=n=>{if(n.nodeType===3)n=n.parentElement;if(!n||n.nodeType!==1)return;if(n.matches(IN))name(n);else if(n.firstElementChild)n.querySelectorAll(IN).forEach(name)};
 root.querySelectorAll(IN).forEach(name);
 const mi=new MutationObserver(list=>{for(const m of list){if(m.type==='characterData')tag(m.target);else for(const n of m.addedNodes)tag(n)}});
 mi.observe(root,{childList:true,subtree:true,characterData:true});
 return ()=>{mo.disconnect();mi.disconnect();removeEventListener('resize',ask);root.removeEventListener('load',ask,true)}
}
