// Playback stays inside the authenticated reader. Only the current recording
// is bound to the audio element, including during multi-example listening.
export function mount({h,group,items,page,unlock,paper}){
 const el=(tag,c,...kids)=>h(tag,{class:c},...kids);
 const button=(text,onclick,c='')=>h('button',{type:'button',class:c,onclick},text);
 const press=(b,v)=>b.setAttribute('aria-pressed',String(v));
 const cancel=new AbortController(),urls=[];
 const liu=group==='liu',tur=['x','z','d'].includes(paper);
 const review=new Set(['3-13','3-18','4.3b','4.3c']);
 const chopin=paper==='ch',elegy=paper==='el',bach=paper==='fb',son=['sh','sl','sn'].includes(paper),braut=paper==='b',arl=paper==='a',opera=!!paper,work=liu?'夜曲交响曲 · 浮士德博士':chopin?'肖邦前奏曲主题变奏曲':elegy?'悲歌集':bach?'巴赫幻想曲':son?'六首小奏鸣曲':braut?'选妻记':arl?'阿尔列基诺':opera?'图兰朵':'浮士德博士';
 const doc=chopin||elegy?'林嘉瑋':bach?'柳晗燕':son?'三篇论文':braut?'歌剧与管弦乐组曲':arl?'徐璐凡 · 1954 年实演':opera?'三篇论文':group==='liu'?'柳晗燕':'徐璐凡';
 const list=items.map((x,i)=>({...x,i,regions:x.rows.flatMap(([top,end,xs],r)=>xs.slice(1).map((b,j)=>({
  label:son&&x.key==='s49'?'片段 '+(r+1):(x.rows.length>1?'第 '+(r+1)+' 行 · ':'')+'第 '+(j+1)+' 处',
  style:'left:'+xs[j]/x.w*100+'%;width:'+(b-xs[j])/x.w*100+'%;top:'+top/x.h*100+'%;height:'+(end-top)/x.h*100+'%'
 })))}));
 const dialog=h('dialog',{class:'bells408 f-listen'+(liu?' nc-reader':tur?' tu-theme':'')+(opera?' t-opera':'')+(chopin?' chopin-opera':elegy?' elegy-opera':bach?' bach-opera':son?' son-opera':braut?' braut-opera':arl?' a-opera':''),'aria-label':work+' · '+doc+(chopin||elegy||bach?'跟谱与对听':son?'录音跟谱':'实演跟谱')});
 const here=t=>t.paper===paper&&(t.page===page||t.continued===page||(t.key==='x4'&&page===10)||(t.key==='d1c'&&page===165));
 const label=t=>chopin||elegy||bach?t.id:son?t.author+' '+t.id:opera&&!arl&&!braut?({x:'徐刊',d:'徐博',z:'周硕'}[t.paper]+' '+t.id+(t.suite?'（组曲）':'')):t.id;
 let cur=(son&&list.filter(here).sort((a,b)=>(b.page===page)-(a.page===page)||+a.key.slice(1)- +b.key.slice(1))[0])||list.find(here)||(liu&&list.find(t=>t.id==='3-13'))||list.find(t=>t.paper===paper&&!t.steps)||list[0],disposed=false,loaded=false,busy=false,cc=true,wide=false,compare=false;
 let loop='',rate=1,idx=0,frame=0,run=0,auto=false,playing=false,m=null;
 let pair=null;
 const title=el('strong','b-title',work),reader=el('span','b-by',doc+' · '+list.length+(braut||tur?' 段':' 例'));
 const caption=el('span','b-subtext'),notice=h('div',{role:'status',class:'b-status'});
 const stage=el('div','b-stage'),panel=el('div','b-panel'),clock=el('span','b-clock','0:00');
 const track=el('div','f-track');
 const selector=h('select',{'aria-label':'选择谱例',onchange:()=>change(list[+selector.value])},
  ...list.map(t=>h('option',{value:t.i},label(t)+'　'+(t.steps?'版本对照 · ':braut&&t.volume.startsWith('管弦')?'组曲 · ':'')+t.name+' · PDF '+t.page+(here(t)?'　当前页':''))));
 const previous=button('‹',()=>change(list[cur.i-1])),next=button('›',()=>change(list[cur.i+1]));
 previous.setAttribute('aria-label','上一谱例');next.setAttribute('aria-label','下一谱例');
 const counter=el('span','f-count'),rail=el('div','b-tabs',previous,selector,next,counter);
 const zoom=button('放大谱面',()=>{wide=!wide;press(zoom,wide);stage.classList.toggle('b-wide',wide);focusBox()});
 const together=button('并看',()=>{if(pair)endPair();compare=!compare;press(together,compare);draw()});
 const top=el('div','b-top',title,reader,el('div','b-tools',together,zoom),button('关闭 ×',close));
 const toggle=button('解说字幕',()=>{cc=!cc;updateText()},'b-cc');
 const subline=el('div','b-subline',toggle,caption);
 const speed=h('select',{'aria-label':'播放速度',onchange:()=>{rate=+speed.value;if(m)m.playbackRate=rate}},
  ...[.5,.75,1,1.25,1.5].map(v=>h('option',{value:v,selected:v===1},v+'×')));
 const controls=new Map([['bar','循环此处'],['clip','循环本段'],['chain','依次对听']].map(([k,label])=>[k,button(label,()=>mode(k))]));
 const start=button('从头听',()=>{if(pair){playPair(0);return}setLoop('');jump(0)},'b-primary');
 const action=el('div','b-line',start,...controls.values());
 const source=el('span','b-name',liu?'':arl?'布索尼《阿尔列基诺》· 1954 年实演':opera?'布索尼《图兰朵》· 歌剧实演':'实演 · T. Hampson / G. Kunde');
 const foot=el('div','b-foot',subline,panel,notice);
 dialog.append(top,rail,stage,foot);document.body.append(dialog);
 const picks=new Set();
 const playlist=el('details','f-picks'),summary=el('summary','','选段'),choices=el('div','f-choices');
 playlist.append(summary,choices);
 const order=()=>opera&&picks.size?[...picks]:list.filter(t=>!picks.size||picks.has(t));
 function setLoop(k){
  if(chopin){
   sequence=[];chainIndex=0;
   for(const b of comparisons)press(b,false)
  }
  loop=k;for(const [key,b] of controls)press(b,key===k);
  if(chopin){notice.textContent='点击谱面定位，左右键逐处听。时间标记对应原录音。';return}
  notice.textContent=k==='chain'?(order().length>5?'依次对听 · 共 '+order().length+' 例':'对听顺序　'+order().map(label).join(' → ')):braut?'点谱面或时间按钮定位，用「选段」指定对听范围。':'点谱面定位，左右键逐处听。用「选段」指定对听范围。'
 }
 function setPicks(){
  summary.textContent=picks.size?'已选 '+picks.size:'选段';
  controls.get('chain').disabled=picks.size===1;
  setLoop('')
 }
 const checks=list.map(t=>{
  const cb=h('input',{type:'checkbox',onchange:()=>{cb.checked?picks.add(t):picks.delete(t);setPicks()}});
  choices.append(el('label','',cb,label(t)+'　'+(t.steps?'版本对照 · ':braut&&t.volume.startsWith('管弦')?'组曲 · ':'')+t.name));return cb
 });
 choices.prepend(el('div','b-line',button('全部恢复',()=>{picks.clear();checks.forEach(x=>x.checked=false);setPicks()}),button('完成',()=>playlist.open=false)));
 let sequence=[],chainIndex=0;
 const comparisons=[];
 if(chopin){
  rail.remove();together.remove();controls.get('chain').remove();
  source.textContent='导奏 · 录音选段';
  const add=(title,steps)=>{
   const b=button(title,()=>{
    if(sequence===steps){halt();setLoop('');return}
    setLoop('');sequence=steps;press(b,true);playStep()
   });
   press(b,false);comparisons.push(b)
  };
  add('三声部依次进入',[[0,4,'上声部 · 从 G 听起'],[1,5,'中声部 · 从 C 听起'],[3,7,'低声部 · 从降 E 听起']]);
  add('半音与全音',[[0,4,'第一句 · G 到降 A'],[8,12,'第三句 · C 到还原 D']]);
  add('首尾两句对听',[[0,4,'第一句 · G 上行半音'],[12,16,'第四句 · 向上跳到 G']]);
  setLoop('')
 }else if(opera){
  const presets=h('select',{'aria-label':'主题对听',onchange:()=>{
   if(!presets.value)return;
   picks.clear();
   for(const key of presets.value.split(' '))picks.add(list.find(t=>t.key===key));
   checks.forEach((x,i)=>x.checked=picks.has(list[i]));setPicks();
   presets.value='';playlist.open=false;setLoop('chain');change(order()[0],true);
  }},...Object.entries(elegy?{"": "主题对听…", "e8 e12": "从升 F、还原 F 到叹息动机", "e6 e9 e10": "从三组音阶到 A 大调", "e6 e7": "两首悲歌 · 音阶下面的和声", "e8 e9 e10 e11": "从 C 出发，听到末和弦", "e12 e13": "同一处谱面 · 半音与反向进行", "e8 e11": "开头的单音与结尾的和弦"}:bach?{"": "主题对听…", "f3 f4": "BWV 766 · 延长号与三次回应", "f5 f6": "BWV 703 · 四音怎样变两音", "f8 f9 f10": "BWV 602 · 从单线到八度与六连音", "f1 f11": "开头与结尾 · 琶音里的圣咏", "f4 f11": "两次出现的三声和弦", "f2 f7": "半音下行与共同音"}:son?{"": "主题对听…", "s34 s51 s49": "第一首 · 同一旋律怎样换拍", "s5 s50": "第一首 · 音程与节拍", "s43 s52": "同一段 · 先听音阶再听节拍", "s46 s23 s12 s13": "第二首 · 从低音到高音", "s54 s38 s17 s33": "两篇论文 · 和弦与半音", "s10 s48 s37": "第二首 · 和弦、节拍与两条线", "s11 s32 s30": "三层音区 · 从全段到局部", "s21 s19 s22 s7": "第三首 · 两条旋律怎样相遇", "s26 s27 s31": "第四首 · 固定音型与休止", "s53 s41": "第四首 · 从齐奏到舞步", "s20 s18": "第五首 · 主题与模仿", "s9 s3 s28 s14 s15": "第六首 · 卡门主题的变化"}:braut?{'':'主题对听…','1.4 1.4A 1.4B':'马纳塞 · 歌剧与组曲','1.8 1.8S':'加洛普舞 · 歌剧与组曲','1.9 1.10a 1.10b 1.10c 1.10d':'从登场到逃走','1.10e 1.10f 1.10g 1.10h 1.10i 1.10j':'蛙塘边的六次变化','1.5L1 1.5L3 1.5L4 1.5L5':'莱昂哈德的四个动机','1.5L3 1.6a 1.6b 1.6c 1.6e':'变形动机与尾声','1.6d 1.6e':'蛙塘之后，尾声怎样提前进入','1.5L2 1.1 1.6d':'版本对照 · 三处衔接','1.3 1.12 1.11':'恋人、教堂与订婚','1.7 1.11':'两组重唱的咬字','1.4A 1.4B':'组曲里的两次呈示'}:arl?{'':'主题对听…','2.4 2.5 2.10':'默读、忍笑与打断','2.3 2.11':'舞步与说白','2.2 2.6 2.7':'莱安德罗的三种唱腔','2.12 2.13':'谎言怎样传开','2.9 2.14':'唱着退场与屋顶宣言','2.1 2.8':'神父和医生的两次出场'}:{'':'主题对听…','z6 z5':'图兰朵 · 组曲与歌剧','z16s z16':'鼓点与木管 · 组曲与歌剧','z19s z19':'双簧管独奏 · 组曲与歌剧','x3 x4':'谁与爱 · 两幕终场','d7 d8':'卡拉夫主题的变形','z4 z15 d2b z14':'图兰朵主题的四次出现','z16 z19 d4c d4d':'从双簧管到合唱','d5c z7 d5d':'同一开场 · 三个谱例','z10 z12 z21':'从报信到入场','z1 z2':'塔尔塔利亚的结巴'}).map(([value,name])=>h('option',{value},name)));
  if(braut)presets.title='歌剧与管弦乐组曲 · 主题对听';
  if(arl)presets.title='1954 年现场录音 · 主题对听';
  source.replaceChildren(presets)
 }
 function updateText(){
  press(toggle,cc);caption.hidden=!cc;
  if(cc)caption.textContent=cur.cc.findLast(([j])=>j<=idx)[1]
 }
 function focusBox(){
  requestAnimationFrame(()=>{
   if(!dialog.open||!loaded||!cur.hits?.[idx])return;
   if(pair)return;
   const hit=cur.bands&&!cur.focus.hidden?cur.bandHits[0][idx]:cur.hits[idx];
   const r=hit.getBoundingClientRect(),s=stage.getBoundingClientRect();
   if(r.left<s.left||r.right>s.right)stage.scrollLeft+=r.left-s.left+(r.width-s.width)/2;
   if(r.top<s.top-2||r.bottom>s.bottom+2)stage.scrollTop+=r.top-s.top+Math.min(0,(r.height-s.height)/2)
  })
 }
 function select(j,follow=true){
  idx=Math.max(0,Math.min(cur.regions.length-1,j));
  cur.hits?.forEach((b,i)=>press(b,i===idx));cur.pos.textContent=cur.regions[idx].label;
  if(cur.phrases)Array.from(cur.phrases.children).forEach((b,k)=>press(b,Math.floor(idx/4)===k));
  if(cur.bands){
   cur.bandHits.forEach(hits=>hits.forEach((b,k)=>press(b,k===idx)));
   for(const b of cur.barButtons)press(b,+b.value===Object.values(cur.bars).findLast(j=>j<=idx))
  }
  if(pair)markPair();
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
  const score=el('div','b-score',pic,...(t.steps?[]:t.hits));
  if(chopin||elegy||t.marks)t.hits.forEach((b,j)=>{
   b.title=t.regions[j].label=t.marks[j];b.setAttribute('aria-label',t.marks[j])
  });
  if(t.steps){
   t.hits.forEach((b,j)=>{
    const time=t.cues[j].toFixed(1)+' 秒';
    b.removeAttribute('style');b.className='cut-step';
    b.title=t.regions[j].label=t.steps[j];b.setAttribute('aria-label',t.steps[j]+' '+time);
    b.append(el('small','',time),el('strong','',t.steps[j]))
   })
  }
  score.style.setProperty('--fw',Math.min(990,Math.max(t.bands?850:chopin||elegy||bach||son||braut||arl?640:330,570*t.w/t.h))+'px');
  score.style.aspectRatio=t.w+'/'+t.h;
  const header=el('div','b-line',el('strong','b-work',t.id+' · '+t.name),prev,t.pos,next);
  t.card=el('section','b-card',header,el('div','f-info',(opera?t.volume+' · ':'')+t.where+'　·　PDF '+t.page+(t.steps?'':!son&&review.has(t.id)?'　·　起止位置为估计值':'　·　分区近似跟谱')+(t.hint?'　'+t.hint:'')),score);
  if(t.steps){
   score.before(el('div','cut-steps',...t.hits),el('div','cut-note','论文原谱 · 本段录音中未听到以下乐句'))
  }
  if(liu&&['3-12','3-13','3-18'].includes(t.id))nightCard(t,score);
  if(t.key==='s53'||(group==='liu'&&t.id==='3-22')){
   const href='#/doc/z-zvhy23uw?v=1&p='+(son?'64&faust=3-22':'63&sonatinas=3-21');
   score.before(h('a',{href,class:'f-info',onclick:()=>close()},son?'对照《浮士德博士》谱例 3-22 · 契约与《信经》 ↗':'对照《第四小奏鸣曲》谱例 3-21 ↗'))
  }
  if(chopin){
   const nav=el('div','ch-compare',...comparisons);
   const phrases=el('div','ch-phrases');
   ['第一句','第二句','第三句','第四句'].forEach((name,j)=>{
    phrases.append(button(name,()=>jump(j*4)))
   });
   t.phrases=phrases;
   score.before(phrases);score.after(nav);
   t.card.append(el('p','ch-note','上声部有四条连线。第一句从 G 上行半音就折返，第三句从 C 上行全音后还往上跳。再听低声部，它在上方第一句快结束时才开始自己的第一句。'))
  }
  if(elegy){
   const nav=el('div','elegy-nav',el('span','', '原录音分秒 · G. D. Madge'));
   if(t.id==='12'||t.id==='13'){
    const peer=list.find(x=>x.id===(t.id==='12'?'13':'12'));
    for(const [bar,k] of [[34,0],[36,1]]){
     const at=t.id==='12'?1+k:6+2*k;
     nav.append(button('听谱例 '+peer.id+' 的第 '+bar+' 小节',()=>{change(peer,false,at);jump(at)}))
    }
   }
   if(t.id==='8'||t.id==='9'||t.id==='10'){
    for(const x of list.filter(x=>x.page===75&&x!==t))nav.append(button('同页谱例 '+x.id,()=>change(x,true)))
   }
   score.before(nav)
  }
  if(bach){
   const pair=({'f3':'f3 f4','f4':'f3 f4','f5':'f5 f6','f6':'f5 f6','f8':'f8 f9 f10','f9':'f8 f9 f10','f10':'f8 f9 f10'})[t.key];
   if(pair)score.before(button('▶ 巴赫与布索尼对听　'+pair.split(' ').map(k=>'3-'+k.slice(1)).join(' → '),()=>{
    const menu=source.querySelector('select');
    menu.value=pair;menu.dispatchEvent(new Event('change'))
   },'bach-pair'))
  }
  if(t.scan){
   const href='https://content.staatsbibliothek-berlin.de/dc/861765338-'+String(t.scan).padStart(4,'0')+'/full/full/0/default.jpg';
   t.card.append(h('a',{class:'cut-proof',href,target:'_blank',rel:'noreferrer'},'柏林国立图书馆 · 1914 年总谱第 '+(t.scan-(t.scan>=411?10:8))+' 页 ↗'))
  }
  for(const ref of t.refs||[]){
   const text=ref.type+' · '+ref.id+'　PDF '+ref.page;
   t.card.append(el('div','t-ref',el('strong','f-info',text),h('img',{src:ref.image,alt:text,loading:'lazy'})))
  }
  if(tur&&['z5','z6'].includes(t.key)){
   const suite=t.key==='z6';
   const nav=el('div','tu-nav',button('组曲与歌剧对听',()=>startPair(0)),
    button('听起句',()=>startPair(1)),button('听收尾',()=>startPair(2)));
   if(suite)nav.append(button('从巴松进入听',()=>{setLoop('');if(cur!==t)change(t);jump(2)}));
   score.before(nav);
   t.card.append(el('p','tu-note',suite?
    '周姝在正文中写作“D 宫五声音阶”。请对照这张谱，巴松声部出现的五个音是 F、G、降 B、C、D。开头两小节，两件乐器都休止。':
    '图兰朵看见卡拉夫，唱到“Was berührt mich jäh so fremd und neu?”。留意开头的 D 和问句末尾的降 D，再听巴松如何结束同一句旋律。'))
  }
  if(tur&&t.paper==='z'&&['16','19'].includes(t.id)){
   const other=list.find(v=>v.key==='z'+t.id+(t.suite?'':'s'));
   const peer=list.find(v=>v.key==='z'+(t.id==='16'?'19':'16')+(t.suite?'s':''));
   const swap=button(t.suite?'同一处听歌剧':'同一处听组曲',()=>{
    const j=t===cur?idx:0;setLoop('');change(other,true,j)
   });
   const chain=button('组曲 → 歌剧',()=>{
    picks.clear();for(const v of (t.suite?[t,other]:[other,t]))picks.add(v);
    checks.forEach((b,i)=>b.checked=picks.has(list[i]));setPicks();setLoop('chain');change(order()[0],true)
   });
   score.before(el('div','tu-nav',swap,chain,button(t.id==='16'?'听双簧管全句':'回到总谱',()=>{setLoop('');change(peer,true,t.id==='16'?0:4)})))
  }
  if(tur&&t.key==='z7')t.card.append(el('div','tu-nav',button('同页 · 听谱例 6 的组曲主题',()=>change(list.find(x=>x.key==='z6'),true,2))))
  stage.append(t.card)
 }
 // Keep the full page scan as the only image. The instrument views and
 // comparison windows use its coordinates, without resampling the score.
 function windowScore(t,[left,top,right,bottom],from,end,fn){
  const w=right-left,hgt=bottom-top;
  const img=h('img',{src:t.image,alt:t.name,draggable:false,style:
   'position:absolute;width:'+100*t.w/w+'%;height:'+100*t.h/hgt+'%;left:'+-100*left/w+'%;top:'+-100*top/hgt+'%;max-width:none'});
  const panel=el('div','b-score nc-window',img);
  panel.style.aspectRatio=w+'/'+hgt;
  const xs=t.rows[0][2],hits=[];
  for(let k=from;k<end;k++){
   const desc=t.id+' · '+t.marks[k]+' · 第 '+(k+1)+' 处';
   const b=h('button',{class:'b-hit',type:'button','aria-label':desc,title:desc,onclick:()=>fn(k),
    style:'top:0;height:100%;left:'+100*(xs[k]-left)/w+'%;width:'+100*(xs[k+1]-xs[k])/w+'%'});
   hits.push(b);panel.append(b)
  }
  return {panel,hits}
 }
 function nightCard(t,score){
  const nav=el('div','nc-nav',el('strong','','主题对听'),
   button('第 3 ↔ 27 小节',()=>startPair(0)),button('第 4 ↔ 28 小节',()=>startPair(1)));
  score.before(nav);
  if(!t.bands)return;
  score.hidden=true;
  t.card.classList.add('nc-nocturne');
  const focus=t.focus=el('div','nc-focus');
  t.bandHits=t.bands.map(([top,bottom])=>{
   const {panel,hits}=windowScore(t,[0,top,t.w,bottom],0,t.marks.length,j=>{if(t!==cur)change(t,false,j);jump(j)});
   focus.append(panel);return hits
  });
  const toggleFull=button('展开总谱',()=>{
   score.hidden=!score.hidden;focus.hidden=!score.hidden;
   toggleFull.textContent=score.hidden?'展开总谱':'只看演奏声部';
   press(toggleFull,!score.hidden);if(t===cur)focusBox()
  });
  t.barButtons=Object.entries(t.bars).map(([n,j])=>{
   const b=button(n,()=>{if(t!==cur)change(t,false,j);jump(j)});
   b.value=j;b.setAttribute('aria-label','第 '+n+' 小节');return b
  });
  const bar=el('div','nc-nav nc-jump',el('span','','小节'),...t.barButtons,toggleFull);
  score.before(bar,focus);
  t.card.append(el('div','nc-note','上面是单簧管组，中间是定音鼓，下面是加弱音器的弦乐。请先找第 3 小节第一单簧管的长音，再听弦乐何时离开长音。'))
 }
 function startPair(which){
  halt();if(pair)endPair();
  setLoop('');playlist.open=false;
  if(tur){
   const t=list.find(x=>x.key==='z6'),peer=list.find(x=>x.key==='z5');
   const [from,end,note]=[
    [0,16,'组曲由 F 开始，最后落在高一个八度的 F。歌剧第一音是 D，最后的“neu?”却落在降 D。'],
    [0,7,'先听开头的跳进。巴松从 F 到 C，向上五度。女声从 D 到降 A，跳进小了半音。'],
    [9,16,'在最高处折返后，巴松把第二个降 B 拉长。女声在“jäh”之后稍停，再唱“so fremd und neu?”。']
   ][which];
   const steps=[{t,from:from+2,end:end+2,name:'组曲 · 巴松声部',y:[24,179]},
    {t:peer,from,end,name:'歌剧 · 图兰朵',y:[12,234]}];
   const repeat=button('循环对听',()=>{pair.repeat=!pair.repeat;press(repeat,pair.repeat);if(pair.repeat&&m.paused)playPair(0)});
   press(repeat,false);
   const nav=el('div','nc-nav nc-compare',button('‹ 返回谱例',()=>{halt();endPair();setLoop('')}),
    ...['全句','起句','收尾'].map((v,i)=>{const b=button(v,()=>startPair(i));press(b,which===i);return b}),repeat);
   const grid=el('div','nc-grid'),board=el('section','nc-board'+(which?' tu-detail':''),grid,el('p','nc-note',note));
   pair={which,steps,board,nav,repeat:false,side:0};
   for(const [i,s] of steps.entries()){
    const xs=s.t.rows[0][2],box=[xs[s.from]-3,s.y[0],xs[s.end]+3,s.y[1]];
    const {panel,hits}=windowScore(s.t,box,s.from,s.end,k=>playPair(i,k));
    s.hits=hits;s.play=button(s.name,()=>playPair(i),'nc-side');
    grid.append(el('div','nc-excerpt',s.play,panel))
   }
   if(!which){
    const notes=el('div','tu-notes');
    pair.notes=peer.marks.map((word,k)=>{
     const pitch=t.marks[k+2].split(' · ')[1];
     const b=button(pitch+' · '+word,()=>playPair(pair.side,pair.steps[pair.side].from+k));
     notes.append(b);return b
    });
    board.append(el('div','tu-guide',el('span','','巴松音名与唱词 · 点按可从当前声部重听'),notes))
   }
   start.textContent='从头对听';stage.before(nav);stage.append(board);dialog.classList.add('nc-reader','nc-paired');
   playPair(0);return
  }
  const t=list.find(x=>x.id==='3-12'),peer=list.find(x=>x.id===(which?'3-13':'3-18'));
  const steps=which?[
   {t,from:8,end:14,box:[838,316,1087,404],name:'夜曲交响曲 · 第 4 小节'},
   {t:peer,from:4,end:10,box:[151,35,248,129],name:'浮士德博士 · 第 28 小节'}
  ]:[
   {t,from:4,end:8,box:[591,316,845,404],name:'夜曲交响曲 · 第 3 小节'},
   {t:peer,from:0,end:4,box:[0,2,280,169],name:'浮士德博士 · 第 27 小节'}
  ];
  const repeat=button('循环对听',()=>{pair.repeat=!pair.repeat;press(repeat,pair.repeat);if(pair.repeat&&m.paused)playPair(0)});
  const nav=el('div','nc-nav nc-compare',button('‹ 完整谱例',()=>{halt();endPair();setLoop('')}),
   button(which?'对听第 3 ↔ 27 小节':'对听第 4 ↔ 28 小节',()=>startPair(1-which)),repeat);
  const grid=el('div','nc-grid');
  const board=el('section','nc-board',grid,el('p','nc-note',which?
   '先听单簧管向上跳，再听它怎样逐步回落。两幅图的横向间距不同，色框按相同的旋律转折配对。':
   '看单簧管的记谱音。D 到降 E，降 A 到还原 A，两次半音上行之间隔着一次下跳。歌剧里，大提琴比单簧管先动。'));
  board.classList.toggle('nc-long',!!which);
  pair={which,steps,board,nav,repeat:false,side:0};
  for(const [i,s] of steps.entries()){
   const {panel,hits}=windowScore(s.t,s.box,s.from,s.end,k=>playPair(i,k));
   s.hits=hits;
   s.play=button(s.name+(i?'':' · 第一单簧管'),()=>playPair(i),'nc-side');
   s.view=el('div','nc-excerpt',s.play,panel);
   if(i===0){
    const strings=windowScore(s.t,[s.box[0],1165,s.box[2],1235],s.from,s.end,k=>playPair(0,k));
    s.strings=strings.hits;
    s.view.append(el('div','nc-strings',el('small','','第一小提琴 · 加弱音器'),strings.panel))
   }
   grid.append(s.view)
  }
  start.textContent='从头对听';stage.before(nav);stage.append(board);dialog.classList.add('nc-paired');
  playPair(0)
 }
 function playPair(side,j){
  pair.side=side;
  const s=pair.steps[side];
  change(s.t,true,j??s.from,true);
  notice.textContent=(side?'2 / 2　':'1 / 2　')+s.name+'　·　实框跟随录音，虚框标出对应位置。'
 }
 function jumpInPair(j){
  const s=pair.steps[pair.side];
  playPair(pair.side,Math.max(s.from,Math.min(s.end-1,j)))
 }
 function markPair(){
  const n=idx-pair.steps[pair.side].from;
  pair.notes?.forEach((b,k)=>press(b,n===k));
  for(const [i,s]of pair.steps.entries()){
   press(s.play,i===pair.side);
   for(const hits of [s.hits,s.strings])hits?.forEach((b,k)=>{
    press(b,i===pair.side&&k===n);b.classList.toggle('nc-echo',i!==pair.side&&k===n)
   })
  }
 }
 function endPair(){
  start.textContent='从头听';pair.board.remove();pair.nav.remove();pair=null;dialog.classList.remove('nc-paired');if(tur)dialog.classList.remove('nc-reader');draw()
 }

 function move(t,delta){
  if(t!==cur)change(t);
  jump(idx+delta)
 }
 function draw(){
  if(liu)source.textContent=cur.bands?'柏林广播交响乐团 · 据视频说明':'浮士德博士 · T. Hampson / G. Kunde';
  selector.value=cur.i;counter.textContent=(cur.i+1)+' / '+list.length;
  previous.disabled=!cur.i;next.disabled=cur.i===list.length-1;
  if(!loaded)return;
  for(const t of list){
   t.card.hidden=!!pair||t!==cur&&(!compare||(opera&&picks.size&&!picks.has(t)));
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
 function playStep(){
  const [from,,text]=sequence[chainIndex];
  notice.textContent=(chainIndex+1)+' / '+sequence.length+'　'+text+'　·　保留全部声部';
  seek(from)
 }
 function jump(j){
  if(pair){jumpInPair(j);return}
  if(sequence.length)setLoop('');
  if(!loaded)return;
  if(loop==='chain'&&!order().includes(cur))setLoop('');
  playlist.open=false;seek(j)
 }
 function mode(k){
  if(pair)endPair();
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
   if(pair&&!m.ended&&now+.002<ts[pair.steps[pair.side].from]){
    m.currentTime=ts[pair.steps[pair.side].from];return
   }
   if(pair&&playing&&(m.ended||now>=ts[pair.steps[pair.side].end])){
    if(!pair.side)playPair(1);
    else if(pair.repeat)playPair(0);
    else{halt();notice.textContent='对听结束。点任一处重听，或返回完整谱例。'}
    return
   }
   if(playing&&sequence.length&&(m.ended||now>=ts[sequence[chainIndex][1]])){
    if(chainIndex+1<sequence.length){chainIndex++;playStep()}
    else{halt();setLoop('')}
    return
   }
   if(playing&&(m.ended||now>=(loop==='bar'?ts[idx+1]:ts.at(-1)))){
    if(loop==='clip'||loop==='bar'){seek(loop==='bar'?idx:0);return}
    if(loop==='chain'){
     const seq=order(),next=seq[seq.indexOf(cur)+1];
     if(next){
      const cue=bach&&cur.key==='f3'&&next.key==='f4'?2:bach&&cur.key==='f8'&&next.key==='f9'?1:0;
      change(next,true,cue);return
     }
     setLoop('')
    }
    halt();return
   }
   if(loop!=='bar'&&now<ts.at(-1)){
    const raw=ts.findLastIndex(x=>x<=now+.001);
    const j=pair?Math.min(raw,pair.steps[pair.side].end-1):raw;
    if(j!==idx&&j>=0)select(j)
   }
  }
  if(!m.paused&&!m.ended)frame=requestAnimationFrame(tick)
 }
 function change(t,play=false,j=0,keepPair=false){
  if(!t)return;
  if(pair&&!keepPair)endPair();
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
  panel.replaceChildren(el('div','b-line',el('strong','b-work',chopin||elegy||bach||son?'正在读取录音与谱例…':'正在读取实演与原谱…'),runNow));
  try{
   const res=await fetch(new URL(chopin?'../chopin213/opera.bin?v=1':elegy?'../elegien/opera.bin?v=1':bach?'../bach253/opera.bin?v=1':son?'../sonatinas/opera.bin?v=2':braut?'../brautwahl/opera.bin?v=3':arl?'../arlecchino/opera.bin?v=1':opera?'../turandot/opera.bin?v=3':'./'+group+'.bin?v='+(liu?'3':'2'),import.meta.url),{credentials:'omit',signal:cancel.signal});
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
    t.sound=part('audio/mpeg');t.image=part('image/webp');
    if(t.refs)t.refs=t.refs.map(r=>({...r,image:part('image/webp')}))
   }
   if(off!==data.byteLength)throw Error('bundle');
   list.forEach(card);loaded=true;subline.hidden=false;
   panel.replaceChildren(el('div','b-line',source,clock,speed,...(chopin?[]:[playlist])),track,action);
   change(cur,auto&&dialog.open)
  }catch(e){if(!disposed){panel.replaceChildren(button('载入失败，点此重试',prepare));console.warn('实演读取失败',e)}}
  finally{busy=false}
 }
 function close(){halt();if(pair)endPair();setLoop('');dialog.close()}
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
   change(list.find(t=>t.paper===paper&&(t.suite?t.id+'S':t.id)===id)||cur);prepare()
  },
  dispose(){
   disposed=true;cancel.abort();close();dialog.remove();urls.forEach(url=>URL.revokeObjectURL(url))
  }
 }
}
