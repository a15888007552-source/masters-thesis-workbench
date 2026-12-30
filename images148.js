'use strict';
// 笔记里的图和谱。图先在浏览器里压小、加密，再单独存进云端；笔记正文里只留一行记号。
(function(root){
const TOKEN=/^([0-9a-f]{64}) ([sml]) ([pg]) (\d{1,5})x(\d{1,5})$/,WAIT='wb:img-wait',LIMIT=690000;
const b64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const hex=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
root.WorkbenchImages148=env=>{
 const {h,db,message}=env,urls=new Map();let ready,cloud=null,busy=null,again=0;const opened=new Promise(ok=>{ready=ok});
 const waiting=()=>{try{return JSON.parse(localStorage.getItem(WAIT))||[]}catch{return []}};
 const setWaiting=f=>{try{localStorage.setItem(WAIT,JSON.stringify([...new Set(f(waiting()))]))}catch{}};
 async function open(cfg){
  const key=await crypto.subtle.importKey('raw',un64(cfg.key),'AES-GCM',false,['encrypt','decrypt']);
  const docs='projects/'+cfg.project+'/databases/(default)/documents';
  cloud={key,aad:new TextEncoder().encode('image148:'+cfg.project),docs,path:docs+'/workspaces/'+cfg.owner+'/images/'};
  ready();push()
 }
 const rpc=(method,body)=>fetch('https://firestore.googleapis.com/v1/'+cloud.docs+':'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(60000)});
 function push(){
  if(!cloud||busy)return;clearTimeout(again);again=0;
  busy=(async()=>{
   for(const id of waiting()){
    const box=await db('get','wb:img:'+id);if(!box){setWaiting(a=>a.filter(x=>x!==id));continue}
    const r=await rpc('commit',{writes:[{update:{name:cloud.path+id,fields:{v:{integerValue:'1'},box:{bytesValue:b64(box)}}},currentDocument:{exists:false}}]});
    if(!r.ok&&r.status!==409)throw Error('service '+r.status);
    setWaiting(a=>a.filter(x=>x!==id))
   }
  })().catch(()=>{again=setTimeout(push,20000)}).finally(()=>{busy=null;if(waiting().length&&!again)again=setTimeout(push,1500)})
 }
 addEventListener('online',push);
 async function box(id){
  const near=await db('get','wb:img:'+id).catch(()=>null);if(near)return near;
  const r=await rpc('batchGet',{documents:[cloud.path+id]});if(!r.ok)throw Error('service');
  const [row]=await r.json();if(!row?.found)throw Error('missing');
  const b=un64(row.found.fields.box.bytesValue);if(await hex(b)!==id)throw Error('digest');
  db('put','wb:img:'+id,b).catch(()=>{});return b
 }
 const plain=id=>{
  if(!urls.has(id)){const job=opened.then(()=>box(id)).then(async b=>{
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:cloud.aad},cloud.key,b.subarray(12));
    return new Blob([raw],{type:'image/webp'})
   });urls.set(id,job);job.catch(()=>urls.delete(id))}
  return urls.get(id)
 };
 const url=(id,kind)=>{
  const k=id+kind;if(!urls.has(k)){const job=plain(id).then(b=>kind==='p'?ink(b):b).then(b=>URL.createObjectURL(b));urls.set(k,job);job.catch(()=>urls.delete(k))}
  return urls.get(k)
 };
 const canvas=(w,hh)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;return c};
 const blobOf=(c,type,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('encode')),type,q));
 // 纸色取每个颜色里偏亮的那一档，泛黄的旧谱也能认出底色
 function paper(d){
  const H=[0,1,2].map(()=>new Uint32Array(256));let n=0;
  for(let i=0;i<d.length;i+=4*Math.max(1,Math.floor(d.length/160000))){n++;for(let k=0;k<3;k++)H[k][d[i+k]]++}
  return H.map(a=>{let s=0;for(let v=255;v>0;v--){s+=a[v];if(s>n*.3)return Math.max(v,90)}return 255})
 }
 // 谱：去掉纸，只留墨。彩色的批注照样留着颜色
 async function ink(blob){
  const m=await createImageBitmap(blob),c=canvas(m.width,m.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0);m.close?.();
  const im=x.getImageData(0,0,c.width,c.height),d=im.data,P=paper(d);
  for(let i=0;i<d.length;i+=4){
   const p=[0,1,2].map(k=>Math.min(1,d[i+k]/(P[k]*.94))),low=Math.min(p[0],p[1],p[2]),a=1-low;
   if(a<.04){d[i+3]=0;continue}
   for(let k=0;k<3;k++)d[i+k]=Math.round((p[k]-low)/a*255);
   d[i+3]=Math.round(a*d[i+3])
  }
  x.putImageData(im,0,0);return blobOf(c,'image/png')
 }
 function looksScore(c){
  const w=160,hh=Math.max(1,Math.round(c.height/c.width*160)),s=canvas(w,Math.min(hh,400)),x=s.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,s.width,s.height);
  const d=x.getImageData(0,0,s.width,s.height).data,P=paper(d);let clear=0,tint=0,n=d.length/4;
  for(let i=0;i<d.length;i+=4){const p=[0,1,2].map(k=>Math.min(1,d[i+k]/P[k])),a=Math.min(...p),b=Math.max(...p);if(a>.86)clear++;if(b-a>.25)tint++}
  return clear/n>.5&&tint/n<.06&&Math.min(...P)>150
 }
 async function add(file,kind){
  let m;try{m=await createImageBitmap(file)}catch{throw Error('type')}
  let k=Math.min(1,1800/m.width,2600/m.height),blob,c;
  for(let q=.88;;q-=.12){
   c=canvas(Math.max(1,Math.round(m.width*k)),Math.max(1,Math.round(m.height*k)));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);
   blob=await blobOf(c,'image/webp',Math.max(q,.5));if(blob.type!=='image/webp')blob=await blobOf(c,'image/jpeg',Math.max(q,.5));
   if(blob.size<LIMIT)break;if(q<.6)k*=.8
  }
  m.close?.();await opened;
  const iv=crypto.getRandomValues(new Uint8Array(12)),data=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:cloud.aad},cloud.key,await blob.arrayBuffer()));
  const b=new Uint8Array(12+data.length);b.set(iv);b.set(data,12);
  const id=await hex(b);kind=kind||(looksScore(c)?'p':'g');
  await db('put','wb:img:'+id,b);setWaiting(a=>[...a,id]);urls.set(id,Promise.resolve(blob));push();
  return id+' '+(kind==='p'||c.width<420?'l':'m')+' '+kind+' '+c.width+'x'+c.height
 }
 function look(id,kind,w){
  const im=h('img',{alt:kind==='p'?'谱例':'插图'}),d=h('dialog',{class:'im148-view'+(kind==='p'?' is-score':''),'aria-label':kind==='p'?'谱例':'插图'},im);
  d.style.setProperty('--w',Math.max(w,900)+'px');
  d.onclick=e=>{e.stopPropagation();d.close()};d.onclose=()=>d.remove();document.body.append(d);url(id,kind).then(u=>{im.src=u;d.showModal()}).catch(()=>d.remove())
 }
 function figure(token){
  const m=TOKEN.exec(String(token).trim());if(!m)return h('span',{class:'im148-bad'},'［图］');
  const [,id,size,kind,w,hh]=m,box=h('div',{class:'im148 im148-'+size+(kind==='p'?' is-score':''),contenteditable:'false','data-img':m[0],style:'--w:'+w+'px;--r:'+w+'/'+hh});
  const im=h('img',{alt:kind==='p'?'谱例':'插图',draggable:'false'}),frame=h('div',{class:'im148-f'},im,h('span',{class:'im148-t'},kind==='p'?'［谱例］':'［图］'));box.append(frame);
  let turn=0;const load=()=>url(id,kind).then(u=>{im.onload=()=>box.classList.add('on');im.src=u}).catch(()=>{if(turn++<30)setTimeout(()=>{if(box.isConnected)load()},Math.min(30000,3000*turn))});load();
  frame.addEventListener('click',e=>{if(box.closest('.rich-ed'))return;e.stopPropagation();e.preventDefault();look(id,kind,+w)});
  return box
 }
 // 编辑框里的插图操作
 function attach(ed,sync,getBar){
  let last=null,strip=null;
  const keep=()=>{const s=getSelection();if(s.rangeCount&&ed.contains(s.anchorNode))last=s.getRangeAt(0).cloneRange()};
  for(const t of ['keyup','mouseup','input','blur'])ed.addEventListener(t,keep);
  const tail=()=>{if(ed.lastElementChild?.matches('.im148')&&ed.lastChild===ed.lastElementChild)ed.append(h('br'))};tail();
  const off=()=>{strip?.remove();strip=null;ed.querySelector('.im148.sel')?.classList.remove('sel')};
  function place(box){
   let r=last&&ed.contains(last.startContainer)?last:null;
   if(!r){r=document.createRange();r.selectNodeContents(ed);r.collapse(false)}
   r.deleteContents();r.collapse(true);
   if(r.startContainer===ed)ed.insertBefore(box,ed.childNodes[r.startOffset]||null);
   else{
    let top=r.startContainer;while(top.parentNode!==ed)top=top.parentNode;
    if(top.matches?.('[data-img],[data-abc]'))top.after(box);
    else{const e=document.createRange();e.setStart(r.startContainer,r.startOffset);e.setEndAfter(top);const rest=e.extractContents();top.after(box);if(rest.textContent||rest.querySelector?.('[data-img],[data-abc],br'))box.after(rest);if(!top.textContent&&!top.querySelector?.('br,[data-img],[data-abc]'))top.remove()}
   }
   const next=box.nextSibling;if(next?.nodeType===3&&next.data[0]==='\n'){if(next.data.length>1)next.deleteData(0,1);else next.remove()}else if(next?.nodeName==='BR'&&next.nextSibling)next.remove();
   tail();const s=getSelection(),a=document.createRange();a.setStartAfter(box);a.collapse(true);s.removeAllRanges();s.addRange(a);last=a.cloneRange()
  }
  async function take(files,kind){
   if(!cloud){message('进入完整书库后才能插图。');return}
   for(const f of files){
    try{const t=await add(f,kind);if(!ed.isConnected)return;place(figure(t));sync()}
    catch(e){message(e.message==='type'?'这个文件打不开，请用 PNG、JPG 或 WebP。':'图没有存进去，请重试。')}
   }
   ed.focus({preventScroll:true})
  }
  const pick=kind=>{const i=h('input',{type:'file',accept:'image/*',multiple:true});i.onchange=()=>take([...i.files],kind);i.click()};
  const pics=t=>[...(t?.files||[])].filter(f=>f.type.startsWith('image/'));
  ed.addEventListener('paste',e=>{const f=pics(e.clipboardData);if(f.length&&!e.clipboardData.getData('text/plain').trim()){e.preventDefault();e.stopImmediatePropagation();keep();take(f)}},true);
  ed.addEventListener('dragover',e=>{if([...(e.dataTransfer?.types||[])].includes('Files')){e.preventDefault();ed.classList.add('im148-drop')}});
  ed.addEventListener('dragleave',()=>ed.classList.remove('im148-drop'));
  ed.addEventListener('drop',e=>{ed.classList.remove('im148-drop');const f=pics(e.dataTransfer);if(!f.length)return;e.preventDefault();const p=document.caretRangeFromPoint?.(e.clientX,e.clientY);if(p&&ed.contains(p.startContainer)&&!p.startContainer.parentElement?.closest('[data-img],[data-abc]')){const t=p.startContainer;if(t.nodeType===3){const i=t.data.indexOf('\n',p.startOffset);p.setStart(t,i<0?t.data.length:i);p.collapse(true)}last=p}take(f)});
  ed.addEventListener('click',e=>{
   const box=e.target.closest?.('.im148');if(!box){off();return}
   if(e.target.closest('.im148-bar'))return;
   if(box.classList.contains('sel'))return;off();box.classList.add('sel');
   const set=(at,v)=>{const p=box.dataset.img.split(' ');p[at]=v;const n=figure(p.join(' '));off();box.replaceWith(n);sync();n.querySelector('.im148-f').click()},p=box.dataset.img.split(' ');
   const b=(t,f,on)=>{const x=h('button',{type:'button','aria-pressed':String(!!on)},t);x.onmousedown=y=>y.preventDefault();x.onclick=y=>{y.stopPropagation();f()};return x};
   strip=h('div',{class:'im148-bar'},...[['小','s'],['中','m'],['大','l']].map(([t,v])=>b(t,()=>set(1,v),p[1]===v)),h('i'),...[['谱','p'],['图','g']].map(([t,v])=>b(t,()=>set(2,v),p[2]===v)),h('i'),b('删除',()=>{off();box.remove();sync()}));
   box.append(strip)
  });
  const icon=(t,kind,d)=>{const x=h('button',{type:'button',class:'rb-al rb-im148',title:t,'aria-label':t});x.onmousedown=e=>e.preventDefault();x.onclick=()=>{keep();pick(kind)};x.innerHTML='<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';return x};
  return [icon('插入图片','g','<rect x="2.8" y="3.8" width="14.4" height="12.4" rx="1.6"/><circle cx="7" cy="8" r="1.4"/><path d="M3.4 14.6l4-3.6 2.6 2.2 3.2-3.4 3.4 3.4"/>'),icon('插入谱例','p','<path d="M2.5 5h15M2.5 8h15M2.5 11h15M2.5 14h15" stroke-width=".9"/><path d="M12.2 13.2V3.6"/><ellipse cx="10.3" cy="13.4" rx="2.1" ry="1.5" transform="rotate(-20 10.3 13.4)" fill="currentColor"/>')]
 }
 return {open,figure,attach,add,waiting,push}
}
})(globalThis);
