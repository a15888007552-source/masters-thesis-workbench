const hashes={"17c68d6b6d6871b6dcd95391f6f15e945753ce4d8f50c5262d52210ddbcab20f": 1, "e42326f4f1c9a59d537d171ef1946abd07db8e24780285ca666c4d86311a42cf": 3},assetCount=7;
const items=[{"id": 1, "no": "5a", "where": "108–114", "name": "两次说出“应当”", "n": 4, "images": [{"n": 0, "w": 2886, "h": 1119, "rows": [[0, 1119, [374, 727, 918, 1333, 1519, 2197, 2838]]]}, {"n": 1, "w": 2886, "h": 836, "rows": [[0, 836, [336, 496, 930, 1100, 1255, 2049, 2829]]]}], "cues": [0.0, 2.46, 3.15, 5.4, 6.14, 10.73, 14.53, 15.71, 16.33, 17.56, 18.51, 22.94, 26.73], "marks": ["108 · 起句", "108 · 上行", "109 · 回落", "109 · 蓄势", "110 · 跳进", "111 · 乐队", "112 · 再起", "112 · 竖琴", "112 · 跳进", "112 · 下行", "113 · 钢片琴", "114 · 间奏"], "cc": [[0, "布兰琪先在同一音高上唱出几个字，临近小节线才向上走。"], [2, "声音从高处逐级回落。听她怎样从句尾的低点突然向上跳。"], [4, "“真实”落在高音上。她把这个字拖长，乐队在下方接过旋律。"], [5, "人声停了，乐队仍在高音区盘旋。等布兰琪从较低处重新开口。"], [6, "这一次她只重复后半句。留意竖琴怎样赶在高音前面。"], [8, "跳进提前到了“应当”上。竖琴向上滑过，歌声跃起后很快回落。"], [10, "人声停在长音上，钢片琴的短音一对一对地浮出来。"], [11, "布兰琪歇下来，伴奏里的短音仍在继续。"]], "hint": "第一、二行连续演唱。原文的两个方框分别落在“真实”和“应当”上。"}, {"id": 2, "no": "5b", "where": "128–130", "name": "灯光下的自己", "n": 5, "images": [{"n": 2, "w": 2886, "h": 834, "rows": [[0, 834, [372, 820, 1267, 1512, 2080, 2535, 2831]]]}], "cues": [0.0, 1.89, 3.47, 4.46, 7.87, 9.86, 12.52], "marks": ["128 · 起句", "128 · 折返", "129 · 跳进", "129 · 长音", "130 · 转折", "130 · 问句"], "cc": [[0, "布兰琪担心灯光会照出自己的模样。前几个字挤得很近。"], [1, "旋律刚向上探了一下，随即折回。注意下一小节的低起音。"], [2, "方框里，歌声从低处跳起，再向上走一步。"], [3, "“光”被拖成长音，下面的和弦却仍断断续续地应答。"], [4, "长音收住后，伴奏先换了和声，布兰琪才开口反问。"], [5, "听她把语气压低。原谱在问句中间截断。"]], "hint": "原谱从第 114 小节跳至第 128 小节。第 130 小节只印到问句中途。"}, {"id": 3, "no": "5c", "where": "138–140", "name": "光太亮了", "n": 6, "images": [{"n": 3, "w": 2873, "h": 984, "rows": [[0, 984, [368, 603, 804, 1008, 1979, 2830]]]}], "cues": [0.0, 1.58, 3.16, 5.19, 12.26, 17.84], "marks": ["138 · 起句", "138 · 折返", "138 · 跳进", "139 · 长音", "140 · 延长"], "cc": [[0, "先听两个字上的小幅起伏，再对照方框里突出的高音。"], [1, "旋律向下折回，给接下来的跳进留出很大距离。"], [2, "最高处唱的是“太”。等到“亮”字出口，声音已经落低。"], [3, "歌声停在“亮”上。把注意力转向长笛，听它怎样一层层往上移。"], [4, "歌声跨过小节线继续延长。等人声消失，再听乐队的余音。"]], "hint": "这是原文右栏的续谱。第 132 小节只在正文中提及，谱图没有印出。"}];
export function mount({article,h,at,unlock,node}){
 const el=(tag,c,...kids)=>h(tag,{class:c},...kids),btn=(v,f,c='')=>h('button',{class:c,type:'button',onclick:f},v),press=(b,x)=>b.setAttribute('aria-pressed',String(x));
 const dlg=h('dialog',{class:'bells408 magic','aria-label':'普列文《欲望号街车》谱例 5 · 实演跟谱'});
 const tracks=items.map(t=>({...t,hits:[]})),urls=[],request=new AbortController();
 let cur,idx=0,mode='',audio,rate=1,frame,seq=[],part=0,ready,dead=false,wide=false,cc=true,repeat=false,epoch=0;
 const stage=el('div','b-stage'),sub=el('span','b-subtext'),pos=el('strong','b-pos'),msg=el('div','b-status'),player=el('div','');
 const sel=h('select',{'aria-label':'选择谱例',onchange:()=>single(+sel.value,0,false)},tracks.map(t=>h('option',{value:t.id},t.no+'　'+t.name)));
 const speed=h('select',{'aria-label':'播放速度',onchange:()=>{rate=+speed.value;if(audio)audio.playbackRate=rate}},[.5,.75,1,1.25,1.5].map(n=>h('option',{value:n,selected:n===1},n+'×')));
 const lists=[
  ['四处跳进',[[1,3,5],[1,7,10],[2,2,4],[3,1,4]]],
  ['同一句的两次重音',[[1,0,5],[1,6,11]]],
  ['两次唱到光',[[2,0,4],[3,0,5]]],
  ['钢片琴与长笛',[[1,10,12],[3,3,5]]],
  ['按谱例顺序听',[1,2,3]]
 ];
 const jumps=[[1,3,'109–110','真实'],[1,7,'112','应当'],[2,2,'129','光'],[3,1,'138–139','太亮']];
 const buttons=jumps.map(([id,j,m,l])=>btn(m+' · '+l,()=>single(id,j),'v-jump'));
 const menu=h('select',{'aria-label':'选择对听段落',onchange:()=>{if(seq.length){halt();reset()}}},lists.map(([v],i)=>h('option',{value:i},v)));
 const zoom=btn('放大谱面',()=>{wide=!wide;press(zoom,wide);stage.classList.toggle('b-wide',wide);focus()});
 const caption=btn('解说字幕',()=>{cc=!cc;sub.hidden=!cc;press(caption,cc)},'b-cc');press(caption,true);
 const bar=btn('循环此处',()=>loop('bar')),clip=btn('循环本段',()=>loop('clip')),again=btn('循环对听',()=>{repeat=!repeat;press(again,repeat);if(repeat&&(!seq.length||audio?.ended))chain()});
 function halt(){epoch++;cancelAnimationFrame(frame);audio?.pause()}
 function close(){halt();dlg.close()}
 function reset(){mode='';seq=[];repeat=false;for(const b of [bar,clip,again])press(b,false);msg.textContent='蕾妮·弗莱明演唱 · 詹姆斯·莱文指挥大都会歌剧院乐团'}
 function loop(k){if(!audio)return;const on=mode!==k;reset();if(on){mode=k;press(k==='bar'?bar:clip,true);seek(k==='bar'?idx:0)}}
 function chain(){if(!audio)return;const r=repeat;reset();repeat=r;press(again,r);seq=lists[+menu.value][1].map(x=>Array.isArray(x)?x:[x,0,tracks[x-1].marks.length]);step(0)}
 function step(i){part=i;const [id,j]=seq[i];show(id,j,true);msg.textContent=lists[+menu.value][0]+'　'+(i+1)+' / '+seq.length+'　·　'+seq.map(s=>tracks[s[0]-1].marks[s[1]].split(' ')[0]).join(' → ')}
 function single(id,j,play=true){if(!ready||!tracks[id-1]?.card)return;reset();show(id,j,play)}
 function focus(){requestAnimationFrame(()=>{if(!dlg.open||!cur)return;const r=cur.hits[idx].getBoundingClientRect(),s=stage.getBoundingClientRect();if(r.left<s.left||r.right>s.right)stage.scrollLeft+=(r.left+r.right-s.left-s.right)/2;if(r.top<s.top||r.bottom>s.bottom)stage.scrollTop+=(r.top+r.bottom-s.top-s.bottom)/2})}
 function mark(j){idx=j;cur.hits.forEach((b,k)=>press(b,k===j));pos.textContent=cur.marks[j];buttons.forEach((b,i)=>press(b,cur.id===jumps[i][0]&&(cur.id!==1||i===(j<6?0:1))));sub.textContent=cur.cc.findLast(x=>x[0]<=j)[1];focus()}
 function seek(j){mark(j);audio.currentTime=cur.cues[j];audio.playbackRate=rate;const n=epoch;audio.play().catch(e=>{if(n===epoch&&e.name!=='AbortError')msg.textContent='请点播放按钮继续。'})}
 function jump(j){if(!cur)return;if(seq.length||mode==='clip')reset();seek(Math.min(cur.hits.length-1,Math.max(j,0)))}
 function tick(){
  cancelAnimationFrame(frame);const a=audio;if(!dlg.open||!a)return;
  const t=a.currentTime,c=cur.cues,end=seq.length?seq[part][2]:mode==='bar'?idx+1:c.length-1;
  if(!a.seeking&&a.readyState>=1){
   if((!a.paused||a.ended)&&(a.ended||t>=c[end])){
    if(mode){seek(mode==='bar'?idx:0)}
    else if(seq.length&&(part+1<seq.length||repeat)){step((part+1)%seq.length);return}
    else{a.pause();if(seq.length){seq=[];msg.textContent='对听结束。可点谱面重听，或另选一组。'}return}
   }else if(mode!=='bar'){const j=c.findLastIndex(v=>v<=t+.002);if(j>=0&&j<cur.hits.length&&j!==idx)mark(j)}
  }
  if(!a.paused)frame=requestAnimationFrame(tick)
 }
 function show(id,j,play){
  halt();cur=tracks[id-1];sel.value=id;stage.replaceChildren(cur.card);stage.scrollTop=stage.scrollLeft=0;
  const a=audio=h('audio',{controls:true,preload:'auto',src:cur.src,'aria-label':cur.name});
  a.onplay=a.onended=a.onseeked=a.ontimeupdate=()=>{if(a===audio)tick()};
  a.defaultPlaybackRate=a.playbackRate=rate;player.replaceChildren(a);if(play)seek(j);else mark(j)
 }
 async function prepare(){
  const res=await fetch(new URL('./magic.bin?v=1',import.meta.url),{signal:request.signal});if(!res.ok)throw Error();
  const data=await unlock(new Uint8Array(await res.arrayBuffer()));if(dead)return;
  const view=new DataView(data);let off=0;
  function url(type){const len=view.getUint32(off,true);off+=4;const u=URL.createObjectURL(new Blob([data.slice(off,off+len)],{type}));urls.push(u);off+=len;return u}
  const assets=Array.from({length:assetCount},(_,i)=>url(tracks.some(t=>t.n===i)?'audio/mpeg':'image/webp'));
  for(const t of tracks){
   t.src=assets[t.n];t.card=el('section','b-card',el('div','b-line',el('strong','b-work','谱例 5　'+t.name+' · 第 '+t.where+' 小节')));
   for(const im of t.images){
    const image=h('img',{src:assets[im.n],alt:'谱例 '+t.no+' '+t.name,draggable:false});
    const box=el('div','b-score',image);box.style.aspectRatio=im.w+'/'+im.h;
    for(const [y,b,xs]of im.rows)for(let k=0;k<xs.length-1;k++){
     const j=t.hits.length,x=xs[k],label=t.marks[j];
     const hit=h('button',{type:'button',class:'b-hit',title:label,'aria-label':label,onclick:()=>jump(j),style:'left:'+100*x/im.w+'%;width:'+100*(xs[k+1]-x)/im.w+'%;top:'+100*y/im.h+'%;height:'+100*(b-y)/im.h+'%'});
     t.hits.push(hit);box.append(hit)
    }
    t.card.append(box)
   }
   if(t.hint)t.card.append(el('div','b-hint',t.hint))
  }
  if(off!==data.byteLength)throw Error()
 }
 let serial=0;
 async function open(id,play){
  const n=++serial;if(!dlg.open)dlg.showModal();if(!ready)msg.textContent='正在读取录音与谱面…';
  try{await(ready??=prepare());if(!dead&&dlg.open&&n===serial){single(id,0,play)}}
  catch{ready=null;msg.replaceChildren(btn('重新载入',()=>open(id,play)))}
 }
 dlg.append(el('div','b-top',el('strong','b-title','我想要魔力！'),el('span','b-by','何弦 · 普列文《欲望号街车》第三幕第二场'),el('div','b-tools',zoom,btn('关闭 ×',close))),
 el('div','b-line v-rail',sel,btn('‹',()=>jump(idx-1)),pos,btn('›',()=>jump(idx+1))),el('div','v-keys',...buttons),stage,
 el('div','b-foot',el('div','b-subline',caption,sub),el('div','b-panel',el('div','b-line',menu,btn('开始对听',chain,'b-primary'),again),player,el('div','b-line',btn('从头听',()=>cur&&single(cur.id,0)),bar,clip,speed)),msg));
 document.body.append(dlg);dlg.oncancel=e=>{e.preventDefault();close()};dlg.onclick=e=>{if(e.target===dlg)close()};
 dlg.onkeydown=e=>{e.stopPropagation();if(!e.target.closest('audio,select')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(idx+(e.key==='ArrowRight'?1:-1))}};
 const entries=[];
 for(const f of article.querySelectorAll('.mp-fig')){
  const hash=f.querySelector('img')?.dataset.h;
  if(!hashes[hash])continue;
  const id=hashes[hash];
  const b=btn(id===1?'▶ 听谱例 5 · 两次“应当”与灯光':'▶ 听谱例 5（续）· 光太亮了',e=>{e.stopPropagation();open(id,true)},'bells408-entry');entries.push(b);f.append(b)
 }
 const tool=btn('▶ 谱例 5 听谱',()=>open(1,false),'v-open');node.querySelector('.mp-bar-actions')?.append(tool);
 if(at===5)open(1,false);else if(Number.isInteger(at)&&tracks[at-1])open(at,false)
 return ()=>{dead=true;request.abort();close();dlg.remove();tool.remove();entries.forEach(b=>b.remove());urls.forEach(u=>URL.revokeObjectURL(u))}
}
