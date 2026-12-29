const [recs,images,caps,titles]=[[{"id":1,"name":"萨巴伊诺 · 1927–28","cast":["Lina Pagliughi","Vera de Cristoff","Tino Folgar","Luigi Piazza"],"loc":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57],"cues":[0,1.42,5.47,9.59,13.34,17.65,21.12,25.49,29.67,33.58,37.15,40.83,44.81,49.55,52.6,56.93,61.12,64.51,68.12,71.81,75.37,78.54,82.01,85.63,89.49,93.63,99.62,103.36,107.01,110.66,114.41,118.13,122.46,125.91,129.72,133.43,137.13,140.75,144.14,147.67,151.35,155.98,159.63,163.3,166.97,170.65,174.34,178.04,182.4,187.54,192.23,196.62,200.98,205.23,209.57,216.51,222.76,231.64],"n":26},{"id":2,"name":"卡鲁索等 · 1907","cast":["Bessie Abott","Louise Homer","Enrico Caruso","Antonio Scotti"],"loc":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,50,51,52,53,54,55,56,57],"cues":[0,1.65,5.93,9.86,13.94,17.94,21.08,25.02,31.77,36.59,40.36,43.97,47.74,54.44,57.66,61.81,70.73,74.45,78.13,81.85,85.65,89.32,93.03,96.89,100.67,104.87,113.41,117.36,121.12,124.88,128.81,132.37,136.9,141.76,145.45,148.98,152.6,156.19,159.69,163.4,167.19,171.73,176.42,180.93,185.11,189.71,194.08,200.94,207.92,216.1],"n":27}],[{"pg":206,"k":0,"x":[0.0,100.0],"w":130,"h":72,"who":"D","y":[0.0,100.0]},{"pg":207,"k":1,"x":[0.0,42.308,70.0,100.0],"w":520,"h":78,"who":"D","y":[0.0,100.0]},{"pg":207,"k":4,"x":[0.0,42.418,70.058,100.0],"w":521,"h":89,"who":"D","y":[0.0,100.0]},{"pg":207,"k":7,"x":[0.0,42.72,70.498,100.0],"w":522,"h":79,"who":"D","y":[0.0,100.0]},{"pg":207,"k":10,"x":[0.0,40.613,68.199,100.0],"w":522,"h":79,"who":"D","y":[0.0,100.0]},{"pg":208,"k":13,"x":[0.0,40.23,67.625,100.0],"w":522,"h":91,"who":"D","y":[0.0,100.0]},{"pg":208,"k":16,"x":[0.0,56.513,100.0],"w":522,"h":191,"who":"GMD","y":[0.0,40.838,69.634,100.0]},{"pg":208,"k":18,"x":[0.0,100.0],"w":524,"h":120,"who":"GM","y":[0.0,52.5,100.0]},{"pg":209,"k":19,"x":[0.0,58.254,100.0],"w":527,"h":192,"who":"GMR","y":[0.0,41.146,67.708,100.0]},{"pg":209,"k":21,"x":[0.0,54.269,100.0],"w":527,"h":280,"who":"GMDR","y":[0.0,29.643,49.643,75.357,100.0]},{"pg":210,"k":23,"x":[0.0,45.574,70.433,100.0],"w":531,"h":265,"who":"GMDR","y":[0.0,26.792,52.075,73.962,100.0]},{"pg":210,"k":26,"x":[0.0,43.575,100.0],"w":537,"h":261,"who":"GMDR","y":[0.0,28.352,50.575,73.946,100.0]},{"pg":211,"k":28,"x":[0.0,40.494,100.0],"w":526,"h":254,"who":"GMDR","y":[0.0,27.953,54.331,75.591,100.0]},{"pg":211,"k":30,"x":[0.0,42.694,100.0],"w":527,"h":262,"who":"GMDR","y":[0.0,32.061,51.908,75.191,100.0]},{"pg":212,"k":32,"x":[0.0,45.076,100.0],"w":528,"h":250,"who":"GMDR","y":[0.0,31.6,55.2,76.8,100.0]},{"pg":212,"k":34,"x":[0.0,55.303,100.0],"w":528,"h":252,"who":"GMDR","y":[0.0,34.524,55.159,75.0,100.0]},{"pg":213,"k":36,"x":[0.0,55.114,100.0],"w":528,"h":245,"who":"GMDR","y":[0.0,29.388,51.837,73.469,100.0]},{"pg":213,"k":38,"x":[0.0,66.352,100.0],"w":529,"h":252,"who":"GMDR","y":[0.0,33.73,56.349,76.587,100.0]},{"pg":214,"k":40,"x":[0.0,57.25,100.0],"w":531,"h":269,"who":"GMDR","y":[0.0,34.944,54.275,77.695,100.0]},{"pg":214,"k":42,"x":[0.0,55.347,100.0],"w":533,"h":264,"who":"GMDR","y":[0.0,36.364,57.576,78.03,100.0]},{"pg":215,"k":44,"x":[0.0,54.991,100.0],"w":531,"h":248,"who":"GMDR","y":[0.0,30.242,54.435,74.194,100.0]},{"pg":215,"k":46,"x":[0.0,66.667,100.0],"w":531,"h":264,"who":"GMDR","y":[0.0,31.818,52.652,75.379,100.0]},{"pg":216,"k":48,"x":[0.0,59.546,100.0],"w":529,"h":250,"who":"GMDR","y":[0.0,30.4,49.2,73.2,100.0]},{"pg":216,"k":50,"x":[0.0,54.409,100.0],"w":533,"h":244,"who":"GMDR","y":[0.0,27.459,49.18,71.721,100.0]},{"pg":217,"k":52,"x":[0.0,58.537,100.0],"w":533,"h":247,"who":"GMDR","y":[0.0,30.364,52.632,75.709,100.0]},{"pg":217,"k":54,"x":[0.0,48.968,60.413,100.0],"w":533,"h":249,"who":"GMDR","y":[0.0,29.317,55.02,74.699,100.0]}],[["先听公爵怎样轻轻带出两个音。下一页才是长句。","","","轻声起句",""],["旋律从弱起走向高处。记住这道弧线，稍后还会听见。","","","向玛达莱娜示爱",""],["句尾停在一个长音上，伴奏趁空隙答了几下。","","","等伴奏回答",""],["第二句沿用开头的走法。听听哪几个字被拉长。","","","甘愿做她的奴隶",""],["又一次停顿。下一句的短音提前挤进来。","","","从句尾接出新话",""],["公爵把“只消一句话”说了两次，第二次向上推高。","","","反复请求",""],["高音拖住以后，用几个很快的音折回来。","","","把希望寄在她身上",""],["注意力度放轻。一个词被拆成短音，接着又连起来。","","","说自己的烦恼",""],["尾音稍停，他又开口邀请她走近。","","","招呼她靠近",""],["跟着字与字之间的空隙听。前面的长线分成了几截。","","","请她听一听",""],["重音之后留出空隙，下一组短音又从弱处进来。","","","说到自己的心",""],["伴奏在两截唱词之间回答，像在帮他数心跳。","","","反复强调心跳",""],["“心跳”的尾音越拖越长。两版歌手在这里停留的时间不同。","","","延长尾音",""],["回到原来的速度。听“一句话”怎样再次向上走。","","","再说那句请求",""],["上方的音持续着，句尾才转向下行。","","","拉住高音",""],["公爵快要收住了。留意下一行突如其来的笑声。","","","唱向终止",""],["男高音还在收尾，玛达莱娜已经笑着接进来。","","笑他这套说辞","收住长句",""],["吉尔达把一声叹息唱成下行线条，下面的笑声刚停。","认出熟悉的情话","收住笑声","",""],["玛达莱娜的字挤得很密。听她怎样把刚才的情话当成玩笑。","拖住句尾","看透他的把戏","",""],["又是吉尔达的叹息。她也曾听这个人说过同样的话。","想起自己受骗","说完最后一字","",""],["听最低一行。父亲在同一个音上急促地重复，叫女儿别哭。","痛斥负心人","","","叫女儿别哭"],["第一次看见四条声部同列。上方拖着长音，第二行却连吐短字。","痛惜受骗的心","见惯这样的玩笑","再说一句话","继续劝女儿"],["玛达莱娜先停。公爵在中间连着唱，父亲在下面反复劝。","压住悲伤","句尾停下","等她开口","哭也无用"],["上方的长音向下弯，玛达莱娜的短音从下面插进来。","忍住心痛","笑他开玩笑","继续请求","劝女儿收声"],["四个人接连咬重音。听上面的“不”和下面的“没用”怎样撞在一起。","不能心碎","调侃公爵","唱自己的苦恼","哭也无用"],["其他三人相继收声，公爵一个人把句尾唱开，随即又从头唱起。","停下","收尾","独自转入下一句","收尾"],["开头的旋律原样露出来了。先记住公爵这一行，别急着换听。","","","重唱开头的情话",""],["公爵落到长音，三个人从空隙里唱进来。听谁在笑，谁把声音拖住。","受骗的心","笑他不费口舌","等待下一句","揭穿谎言"],["公爵继续唱第二句。上、下两条声部的句尾恰好托住他。","叹息收短","笑声落下","甘愿受她支配","告诉女儿真相"],["玛达莱娜唱得最密。把她的一串短字和吉尔达的长音放在一起听。","一个字拉长","掂量他的把戏","又要开口","再次提醒女儿"],["第二行很快收住，男高音趁这里的空隙把请求说了两遍。","句尾下落","笑着收尾","重复请求","他一直在骗你"],["吉尔达在高处轻轻托住长音。玛达莱娜用一连串短音从下面穿过去。","一声长叹","见惯了这种玩笑","拖长请求","叫她放心"],["吉尔达突然唱重，接着缩到几个短音。下面三人还各自连着唱。","强忍心痛","收住长句","唱自己的烦恼","让女儿放心"],["看第一行的休止符。吉尔达一句话几乎说不连贯，笑声却很轻巧。","哽咽着诉说","笑着回嘴","再次相邀","把事情交给我"],["同一拍里，吉尔达断断续续，玛达莱娜在笑，父亲已经说到复仇。","强忍悲痛","继续笑","只求一句话","催促复仇"],["公爵拖住长音，父亲从下面追进来。听他怎样在长音之间塞进短字。","断续的叹息","笑声穿插","拖住长音","再次嘱咐"],["先听最低一行，由一个长音转入一串同音反复。上面的叹息还没停。","忍住心痛","笑声落下","唱自己的苦恼","要尽快复仇"],["公爵再邀她靠近。四行都在向前走，字数相差很大。","又一次叹息","拿情话当玩笑","要她听心跳","决意动手"],["声音渐强。玛达莱娜一口气唱过许多字，父亲只走了几步。","不让心碎","看穿把戏","强调心跳","说出威胁"],["四条线向强音聚拢。听最上方的声音怎样转了一个弯。","连续说不","带笑应答","拉住尾音","加强语气"],["公爵唱出长长的邀请。下面的父亲一字一顿地说要惩罚他。","高音后回落","见惯玩笑","呼唤她过来","决意惩罚公爵"],["萨巴伊诺版回到断续的叹息。1907 年版越过这次反复，直接向结尾走。","叹息重来","笑声重来","请求重来","低声嘱咐"],["这一次只听父亲。一个字拖得很长，后面几个字突然挤在一起。","哽咽","笑着回话","重复请求","复仇的决心"],["转听公爵。他的旋律最连贯，另三人的短音围着他活动。","断续叹息","笑声穿插","唱出长线","重复嘱咐"],["再听最上方。每对短音中间的空白，都有别人的声音穿过。","强忍悲伤","笑声渐收","唱自己的苦恼","催促复仇"],["第二行又忙起来了。玛达莱娜的嘲笑几乎盖过公爵的邀请。","又一次叹息","识破把戏","请她靠近","决意动手"],["吉尔达的声音一截截向上走。父亲在低处把每个字压得很稳。","不让心碎","急促回嘴","强调心跳","说出威胁"],["又到了强音。听最高的声部怎样越过其他三人。","连续说不","带笑回应","拖住尾音","加重语气"],["公爵再次拉长声音。留意这一次长音结束后，四人换了唱法。","强忍心痛","调侃","再度邀请","要惩罚公爵"],["这回父亲和女儿都唱得很碎，公爵与玛达莱娜反倒拉出较长的线。","一字一顿","看穿玩笑","请她听心跳","低声叮嘱"],["听外侧两行。父女二人节奏相近，女儿在伤心，父亲却在盘算复仇。","忍住心痛","唱出长线","心跳加快","盘算复仇"],["四条线又一次从短促的停顿后出发。先听低音，再往上找女声。","断续叹息","继续调侃","再邀她靠近","低声提醒"],["跟着上下两行走，听父女的声音怎样一同向高处逼近。","压住悲痛","把话说完","心跳加快","催促复仇"],["三个声部忽然给第二行让路。空隙里，玛达莱娜还在独自打趣。","间歇地叹气","把话接下去","一声邀请","一声制止"],["听三个人齐声插入，玛达莱娜随后接着唱，像没被打断一样。","答一句“不”","独自接话","叫她过来","叫女儿别出声"],["四人把声音悬在高处，忽然一起停下来。等一等，音乐还没有结束。","忍住心痛","回应","呼唤","制止"],["最后一口气，四种意思落在同一个长和弦上。","别让心碎","是啊","过来","别出声"]],["弱起","开口","落音","再起","呼吸","重复","拉长","轻声","收尾","靠近","心跳","间隙","延长","再说","高音","回落","笑声","叹息","回嘴","认出","父亲","四声","错开","追赶","重音","独唱","重来","叠入","轮换","短音","衔接","高悬","顶点","断续","复仇","错位","催促","邀约","渐强","迸发","长音","再唱","复仇","错位","催促","邀约","渐强","迸发","长音","转折","齐进","续接","逼近","间隙","独露","悬停","终止"]];
export function mount({article,h,at,cue,unlock,node}){
 const el=(tag,c,...kids)=>h(tag,{class:c},...kids),btn=(v,f,c='')=>h('button',{class:c,type:'button',onclick:f},v),press=(b,x)=>b.setAttribute('aria-pressed',String(x));
 const dlg=h('dialog',{class:'bells408 voices471','aria-label':'钱亦平《歌剧曲式（一）》 · 弄臣四重唱'});
 const urls=[],request=new AbortController(),audio=h('audio',{controls:true,preload:'auto'});
 let cur,idx=0,mode='',rate=1,frame,seq=[],part=0,ready,dead=false,wide=false,cc=true,repeat=false,epoch=0,role=-1,serial=0;
 const stage=el('div','b-stage'),sub=el('span','b-subtext'),pos=el('strong','b-pos'),msg=el('div','b-status');
 const names=['吉尔达','玛达莱娜','公爵','弄臣'],codes='GMDR';
 const passages=[[1,'公爵独唱'],[17,'笑与叹息'],[22,'四人相遇'],[27,'旧调重来'],[34,'四条旋律'],[42,'再唱一遍'],[50,'走向终止']];
 const jumps=passages.map(([q,v])=>btn(v,()=>{if(!cur)return;reset();go(q)},'v-jump'));
 const sel=h('select',{'aria-label':'选择录音',onchange:()=>{if(!cur)return;let q=cur.loc[idx],play=!audio.paused;reset();const alt=recs[+sel.value-1],skip=!alt.loc.includes(q);if(skip)q-=8;show(alt.id,q,play,role);if(skip)msg.textContent='1907 年版没有第二遍，已回到第一遍的对应乐句。'}},recs.map(t=>h('option',{value:t.id},t.name)));
 const speed=h('select',{'aria-label':'播放速度',onchange:()=>{rate=+speed.value;audio.playbackRate=rate}},[.5,.65,.75,1,1.25,1.5].map(n=>h('option',{value:n,selected:n===1},n+'×')));
 const lists=[
 ['同一句，四个人',()=>[2,1,0,3].map(m=>[cur.id,34,38,m])],
 ['两版 · 公爵怎样起句',[[1,1,5,2],[2,1,5,2]]],
 ['两版 · 笑声与叹息',[[1,17,22],[2,17,22]]],
 ['独唱与重唱中的同一旋律',()=>[[cur.id,1,5,2],[cur.id,27,31,2]]],
 ['屋里 · 调情与回嘴',()=>[[cur.id,28,33,2],[cur.id,28,33,1]]],
 ['屋外 · 女儿与父亲',()=>[[cur.id,50,54,0],[cur.id,50,54,3]]],
 ['一版反复，一版直入尾声',[[1,40,44],[2,40,52]]],
 ['两版 · 最后的停顿',[[1,54,58],[2,54,58]]],
 ['两版 · 从头听完',[[1,1,58],[2,1,58]]]
 ];
 const menu=h('select',{'aria-label':'选择对听段落',onchange:()=>{if(seq.length){halt();reset()}}},lists.map(([v],i)=>h('option',{value:i},v)));
 const zoom=btn('放大谱面',()=>{wide=!wide;press(zoom,wide);zoom.textContent=wide?'还原谱面':'放大谱面';stage.classList.toggle('b-wide',wide);if(cur)focus()});
 const caption=btn('解说字幕',()=>{cc=!cc;sub.hidden=!cc;press(caption,cc)},'b-cc');press(caption,true);
 const bar=btn('循环此处',()=>loop('bar')),clip=btn('循环本段',()=>loop('clip')),again=btn('循环对听',()=>{repeat=!repeat;press(again,repeat);if(repeat&&!seq.length)chain()});
 const page=el('small','q-page'),note=el('span','q-note'),heading=el('div','q-heading',page,note);
 const grid=el('div','q-grid'),pane=el('div','q-pane'),side=el('div','q-side');
 const all=btn('四声合看',()=>change(-1),'q-all');
 const roles=names.map((v,m)=>{
  const name=el('strong','',v),idea=el('span','q-idea'),cast=el('span','q-cast');
  const b=btn('',()=>change(role===m?-1:m),'q-role');b.setAttribute('aria-label',v);b.append(name,idea,cast);
  return {b,idea,cast}
 });
 const label=el('span','q-label','点人名跟谱 · 原声合唱'),title=el('div','q-title',label,all);
 side.append(title,...roles.map(v=>v.b));grid.append(pane,side);stage.append(heading,grid);
 const hint='钱亦平《歌剧曲式（一）》第 3 页　·　里科尔迪声乐谱，1871 年';
 function halt(){epoch++;cancelAnimationFrame(frame);audio.pause()}
 function close(){serial++;halt();dlg.close()}
 function reset(){mode='';seq=[];repeat=false;for(const b of [bar,clip,again])press(b,false);msg.textContent=hint}
 function change(m){if(!cur)return;if(seq.length)reset();role=m;mark(idx)}
 function range(){
  const q=cur.loc[idx],s=passages.findLastIndex(([n])=>n<=q);
  const start=cur.loc.indexOf(passages[s][0]),end=cur.loc.findIndex(n=>n>q&&passages.some(([x])=>x===n));
  return [start,end<0?cur.loc.length:end]
 }
 let bounds;
 function loop(k){if(!cur)return;const on=mode!==k;reset();if(on){mode=k;bounds=k==='bar'?[idx,idx+1]:range();press(k==='bar'?bar:clip,true);seek(bounds[0])}}
 function chain(){if(!cur)return;const r=repeat;reset();repeat=r;press(again,r);const items=lists[+menu.value][1];seq=typeof items==='function'?items():items;step(0)}
 function step(i){
  part=i;const [id,q,,m=-1]=seq[i];show(id,q,true,m);
  msg.textContent=lists[+menu.value][0]+'　'+(i+1)+' / '+seq.length+'　·　'+(m<0?cur.name:names[m]+' · '+cur.cast[m])
 }
 function focus(){requestAnimationFrame(()=>{
  if(!dlg.open||!cur)return;const rr=map.get(cur.loc[idx]),r=rr.hit.getBoundingClientRect(),s=pane.getBoundingClientRect();
  if(r.left<s.left-1||r.right>s.right+1)pane.scrollLeft+=(r.left+r.right-s.left-s.right)/2;
  const y=rr.box.querySelector('.q-band:not([hidden])')?.getBoundingClientRect()||r;
  if(y.top<s.top-1||y.bottom>s.bottom+1)pane.scrollTop+=(y.top+y.bottom-s.top-s.bottom)/2
 })}
 const map=new Map();
 function mark(j){
  idx=j;const q=cur.loc[j],r=map.get(q),im=r.im,parts=caps[q-1];
  if(pane.firstElementChild!==r.box){pane.replaceChildren(r.box);pane.scrollTop=pane.scrollLeft=0}
  pos.textContent='谱段 '+q+' · '+titles[q-1];page.textContent='声乐谱 '+im.pg+' 页';
  const g=passages.findLastIndex(([n])=>n<=q);
  jumps.forEach((b,k)=>{press(b,k===g);b.disabled=k===5&&cur.id===2;b.title=b.disabled?'1907 年版略去反复':''});
  r.box.querySelectorAll('.b-hit').forEach(b=>press(b,+b.dataset.q===q));
  sub.textContent=parts[0]+(q===41?(cur.id===1?'下一句回到断续的叹息。':'这一版略去反复，直接向结尾走。'):'');
  const v=role===-1?-1:im.who.indexOf(codes[role]);
  press(all,role===-1);label.textContent=role<0?'点人名跟谱 · 保留合奏':'跟听'+names[role]+' · 保留合奏';
  note.textContent=role<0?(q===41?(cur.id===1?'下一句 · 反复':'下一句 · 尾声'):passages[g][1]):names[role]+' · '+(parts[role+1]||'此处休止');
  roles.forEach(({b,idea,cast},m)=>{press(b,m===role);b.classList.toggle('q-rest',!parts[m+1]);idea.textContent=parts[m+1]||'—';cast.textContent=cur.cast[m]});
  r.box.querySelectorAll('.q-band').forEach((b,k)=>{b.hidden=v!==k});
  r.box.classList.toggle('q-solo',v>=0);focus()
 }
 function seek(j,play=true){
  mark(j);audio.currentTime=cur.cues[j];audio.playbackRate=rate;const n=epoch;
  if(play)audio.play().catch(e=>{if(n===epoch&&e.name!=='AbortError')msg.textContent='请点播放按钮继续。'})
 }
 function go(q){if(!cur)return;const j=cur.loc.indexOf(q);if(j<0)return;if(mode||seq.length)reset();seek(j)}
 function jump(d){if(cur)go(cur.loc[Math.min(cur.loc.length-1,Math.max(idx+d,0))])}
 function tick(){
  cancelAnimationFrame(frame);if(!dlg.open||!cur)return;
  const t=audio.currentTime,c=cur.cues,stop=seq.length?cur.loc.findIndex(q=>q>=seq[part][2]):-1,end=mode?bounds[1]:stop<0?c.length-1:stop;
  if(!audio.seeking&&audio.readyState>=1){
   if((!audio.paused||audio.ended)&&(audio.ended||t>=c[end])){
    if(mode){seek(bounds[0]);return}
    if(seq.length&&(part+1<seq.length||repeat)){step((part+1)%seq.length);return}
    audio.pause();if(seq.length){seq=[];audio.currentTime=c[end]-.05;msg.textContent='对听结束。点谱面可从这一句接着听。'}return
   }
   const j=c.findLastIndex(v=>v<=t+.002);if(j>=0&&j<cur.loc.length&&j!==idx)mark(j)
  }
  if(!audio.paused)frame=requestAnimationFrame(tick)
 }
 audio.onplay=audio.onended=audio.onseeked=audio.ontimeupdate=tick;
 function show(id,q,play,m=-1){
  halt();cur=recs[id-1];role=m;sel.value=id;
  audio.setAttribute('aria-label',cur.name);if(audio.getAttribute('src')!==cur.src)audio.src=cur.src;
  audio.defaultPlaybackRate=audio.playbackRate=rate;
  seek(Math.max(0,cur.loc.indexOf(q)),play)
 }
 async function prepare(){
  const res=await fetch(new URL('./voices.bin?v=1',import.meta.url),{signal:request.signal});if(!res.ok)throw Error();
  const data=await unlock(new Uint8Array(await res.arrayBuffer()));if(dead)return;
  const view=new DataView(data);let off=0;
  function url(type){const len=view.getUint32(off,true);off+=4;const u=URL.createObjectURL(new Blob([data.slice(off,off+len)],{type}));urls.push(u);off+=len;return u}
  for(const im of images){
   const image=h('img',{src:url('image/webp'),alt:'里科尔迪声乐谱第 '+im.pg+' 页',draggable:false});
   const box=el('div','b-score',image);box.style.aspectRatio=im.w+'/'+im.h;box.style.setProperty('--ar',im.w/im.h);
   for(let i=0;i<im.who.length;i++){
    const band=el('div','q-band');band.hidden=true;band.style.top=im.y[i]+'%';band.style.height=(im.y[i+1]-im.y[i])+'%';box.append(band)
   }
   for(let i=0;i<im.x.length-1;i++){
    const q=im.k+i+1,title='谱段 '+q+' · '+titles[q-1];
    const hit=h('button',{type:'button',class:'b-hit',title,'aria-label':title,'data-q':q,onclick:()=>go(q),style:'left:'+im.x[i]+'%;width:'+(im.x[i+1]-im.x[i])+'%;top:0;height:100%'});
    map.set(q,{box,im,hit});box.append(hit)
   }
  }
  for(const t of recs)t.src=url('audio/mpeg');
  if(off!==data.byteLength)throw Error()
 }
 async function open(id,play,start=1){
  const n=++serial;if(!dlg.open)dlg.showModal();if(!ready)msg.textContent='正在读取两版录音与谱面…';
  try{await(ready??=prepare());if(!dead&&dlg.open&&n===serial){reset();menu.value=start===1?'1':start===17?'2':'0';show(id,start,play)}}
  catch{ready=null;msg.replaceChildren(btn('重新载入',()=>open(id,play,start)))}
 }
 dlg.append(el('div','b-top',el('strong','b-title','四个人，四种心思'),el('span','b-by','钱亦平　·　《弄臣》第三幕四重唱'),el('div','b-tools',zoom,btn('关闭 ×',close))),
 el('div','b-line v-rail',sel,btn('‹',()=>jump(-1)),pos,btn('›',()=>jump(1))),el('div','v-keys',...jumps),stage,
 el('div','b-foot',el('div','b-subline',caption,sub),el('div','b-panel',el('div','b-line',menu,btn('开始对听',chain,'b-primary'),again),audio,el('div','b-line',btn('从头听',()=>{if(cur){reset();show(cur.id,1,true)}}),bar,clip,speed)),msg));
 if(!dlg.room)dlg.room={cues:()=>cur?cur.cues:[],marks:()=>cur?passages.filter(([n])=>cur.loc.includes(n)).map(([n,v])=>({t:cur.cues[cur.loc.indexOf(n)],label:v})):[]};
 document.body.append(dlg);dlg.oncancel=e=>{e.preventDefault();close()};dlg.onclick=e=>{if(e.target===dlg)close()};
 dlg.onkeydown=e=>{e.stopPropagation();if(!e.target.closest('audio,select')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(e.key==='ArrowRight'?1:-1)}};
 const paragraph=Array.from(article.querySelectorAll('p[data-page]')).find(p=>p.textContent.includes('弄臣')&&p.textContent.includes('四重唱'));
 const link=btn('▶ 听《弄臣》四重唱 · 四个人，四种心思',e=>{e.stopPropagation();open(1,true,34)},'bells408-entry voices471-in');
 paragraph?.after(link);
 const tool=btn('▶ 《弄臣》四重唱',()=>open(1,false,34),'v-open');node.querySelector('.mp-bar-actions')?.append(tool);
 if(Number.isInteger(at)&&recs[at-1])open(at,false,cue||1)
 return ()=>{dead=true;request.abort();close();dlg.remove();tool.remove();link.remove();urls.forEach(u=>URL.revokeObjectURL(u))}
}
