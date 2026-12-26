'use strict';
(function(root){
const enc=new TextEncoder(),dec=new TextDecoder(),json=JSON.stringify;
const bytes=b=>Uint8Array.from(atob(b.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-b.length%4)%4)),ch=>ch.charCodeAt(0));
function base(b){let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)}
const same=(x,y)=>{if(x===y)return true;if(!x||!y||typeof x!=="object"||typeof y!=="object"||Array.isArray(x)!==Array.isArray(y))return false;const keys=Object.keys(x);return keys.length===Object.keys(y).length&&keys.every(k=>Object.hasOwn(y,k)&&same(x[k],y[k]))};
const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
const safe=k=>!['__proto__','prototype','constructor'].includes(k);
function entities(arr){
 const m=new Map();
 for(const x of arr||[]){
  if(!record(x))return null;
  let id=x.key??x.created??(x.kind&&!('page' in x)&&!('quote' in x)&&!('body' in x)?'s:'+x.kind+':'+(x.id??'')+':'+(x.sec??0):x.id);
  if(id==null)id=json([x.page,x.quote,x.source,x.lang,x.at,x.boxes]);
  id=String(id);while(m.has(id))id+='~';
  m.set(id,x)
 }
 return m
}
// 两边从同一份文字出发，各改了不同的地方，就把两边的修改都留下。改在同一处时返回 null，由调用的地方决定。
// 先按段对齐，再逐段合；一段里两边都动过，才细到字。
function weave(base,mine,theirs){
 const cut=x=>x.split(/(?<=\n|<\/(?:p|h\d|li|tr|blockquote)>)/),B=cut(base),pair=x=>{
  let a=0,b=B.length,z=x.length;const to=Array(b).fill(-1);
  while(a<b&&a<z&&B[a]===x[a]){to[a]=a;a++}
  while(b>a&&z>a&&B[b-1]===x[z-1])to[--b]=--z;
  const n=b-a,m=z-a;if(n*m>2e7)return null;
  const w=m+1,t=new Uint16Array((n+1)*w);
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)t[i*w+j]=B[a+i]===x[a+j]?t[(i+1)*w+j+1]+1:Math.max(t[(i+1)*w+j],t[i*w+j+1]);
  for(let i=0,j=0;i<n&&j<m;)if(B[a+i]===x[a+j])to[a+i++]=a+j++;else if(t[(i+1)*w+j]>=t[i*w+j+1])i++;else j++;
  return to
 };
 const M=cut(mine),T=cut(theirs),pm=pair(M),pt=pair(T);
 if(!pm||!pt)return stitch(base,mine,theirs);
 const one=(b,x,y)=>x===y||y===b?x:x===b?y:stitch(b,x,y);
 let out='',i=0,j=0,k=0;
 for(let n=0;n<=B.length;n++){
  const end=n===B.length;if(!end&&(pm[n]<0||pt[n]<0))continue;
  const b=B.slice(i,n),x=M.slice(j,end?M.length:pm[n]),y=T.slice(k,end?T.length:pt[n]);
  // 段数没变就一段对一段；对不上再把这一片当成整块
  let part=b.length>1&&b.length===x.length&&b.length===y.length?b.map((z,r)=>one(z,x[r],y[r])):[null];
  if(part.includes(null))part=[one(b.join(''),x.join(''),y.join(''))];
  if(part[0]===null)return null;
  out+=part.join('')+(end?'':B[n]);i=n+1;j=pm[n]+1;k=pt[n]+1
 }
 return out
}
function stitch(base,mine,theirs){
 const edit=x=>{
  let a=0,b=base.length,z=x.length;
  while(a<b&&a<z&&base[a]===x[a])a++;
  if(a&&/[\ud800-\udbff]/.test(base[a-1]))a--;
  while(b>a&&z>a&&base[b-1]===x[z-1]){b--;z--}
  if(b<base.length&&/[\udc00-\udfff]/.test(base[b])){b++;z++}
  return [a,b,x.slice(a,z)]
 };
 const m=edit(mine),t=edit(theirs);
 // 两边都在同一处插入：一份包含另一份就取长的；开头相同说明是同一句的两种写法，不硬拼
 if(m[0]===t[0]&&m[1]===t[1]&&m[0]===m[1]){
  if(m[2].includes(t[2]))return mine;
  if(t[2].includes(m[2]))return theirs;
  let n=0;while(n<m[2].length&&m[2][n]===t[2][n])n++;
  if(n>5)return null;
  const gap=/\n$/.test(t[2])||/^\n/.test(m[2])?'':'\n';
  return base.slice(0,m[0])+t[2]+gap+m[2]+base.slice(m[1])
 }
 if(m[1]<=t[0])return base.slice(0,m[0])+m[2]+base.slice(m[1],t[0])+t[2]+base.slice(t[1]);
 if(t[1]<=m[0])return base.slice(0,t[0])+t[2]+base.slice(t[1],m[0])+m[2]+base.slice(m[1]);
 return null
}
// Three-way reconciliation. A missing local storage entry after a reset never erases a cloud record.
function merge(base,mine,theirs,field='',conflicts=[],path=[]){
 if(same(mine,theirs))return mine;
 if(same(mine,base))return theirs;
 if(same(theirs,base))return mine;
 if(mine===undefined)return theirs;
 if(theirs===undefined)return mine;
 if(record(mine)&&record(theirs)){
  const out={},b=record(base)?base:{};
  for(const k of new Set([...Object.keys(theirs),...Object.keys(mine)])){
   if(!safe(k))continue;
   const v=merge(b[k],mine[k],theirs[k],k,conflicts,[...path,k]);if(v!==undefined)out[k]=v
  }
  return out
 }
 if(Array.isArray(mine)&&Array.isArray(theirs)){
  const a=entities(mine),b=entities(theirs),old=entities(Array.isArray(base)?base:[]);
  if(a&&b&&old){
   const out=[];
   for(const id of new Set([...b.keys(),...a.keys()])){
    const item=merge(old.get(id),a.get(id),b.get(id),"",conflicts,[...path,id]);if(item!==undefined)out.push(item)
   }
   return out
  }
 }
 if(typeof mine==='string'&&typeof theirs==='string'){
  if(!mine&&base==null)return theirs;
  if(!theirs&&base==null)return mine;
  // 只有成段的文字才拼；立场、类别、日期这类短值不拼
  const prose=field==='thesis:v1:jot'||path.at(-2)==='sections'||['text','body','html','point','materials','note'].includes(field);
  const both=prose&&typeof base==='string'?weave(base,mine,theirs):null;
  if(both!==null)return both;
  conflicts.push({path,mine,theirs});
  return mine
 }
 if(field==='updated')return Math.max(+mine||0,+theirs||0);
 return mine
}
function combine(base,mine,remote,conflicts=[]){
 const out={...remote};
 for(const k of Object.keys(mine)){
  if(!k.startsWith('thesis:v1:'))continue;
  // 整项缺失只说明那一边没有存着（清过浏览器、换了新设备），不算删除，两边都不因此丢东西
  const v=Object.hasOwn(remote,k)?merge(base[k],mine[k],remote[k],k,conflicts,[k]):mine[k];
  out[k]=v===undefined?mine[k]:v
 }
 return out
}
function validate(obj){
 if(!record(obj))throw Error('invalid sync state');
 for(const [k,x] of Object.entries(obj)){
  if(!k.startsWith('thesis:v1:'))throw Error('foreign state');
  if(k.startsWith('thesis:v1:chapter:')&&(!record(x)||!Array.isArray(x.cards)))throw Error('invalid chapter')
 }
 return obj
}
async function channel(cfg){
 if(!/^[a-z][a-z0-9-]{4,29}$/.test(cfg.project)||!/^[0-9a-f]{64}$/.test(cfg.owner))throw Error('configuration');
 const id='projects/'+cfg.project+'/databases/(default)/documents';
 const path=id+'/workspaces/'+cfg.owner+'/blocks/';
 const key=await crypto.subtle.importKey('raw',bytes(cfg.key),'AES-GCM',false,['encrypt','decrypt']);
 const aad=enc.encode('notes24:'+cfg.project);
 async function pack(obj){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const raw=await new Response(new Blob([json({format:1,data:validate(obj)})]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
  const data=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,raw));
  const box=new Uint8Array(12+data.byteLength);box.set(iv);box.set(data,12);return box
 }
 async function open(raw){
  const b=new Uint8Array(raw);
  const gz=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:aad},key,b.subarray(12));
  const stream=new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'));
  const v=JSON.parse(await new Response(stream).text());
  if(v.format!==1)throw Error('edition');
  return validate(v.data)
 }
 async function rpc(method,obj){
  const body=json(obj);
  const res=await fetch('https://firestore.googleapis.com/v1/'+id+':'+method,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',credentials:'omit',body,keepalive:body.length<48000,signal:AbortSignal.timeout(18000)});
  if(!res.ok){
   const err=await res.json().catch(()=>({}));
   const e=Array.isArray(err)?err[0]?.error:err.error;
   if(method==='commit'&&['ALREADY_EXISTS','ABORTED','FAILED_PRECONDITION','NOT_FOUND'].includes(e?.status))throw Error('retry');
   throw Error('service '+res.status)
  }
  return res.json()
 }
 async function read(last){
  const [row]=await rpc('batchGet',{documents:[path+'0']});
  if(row?.missing===path+'0')return {version:null,data:{}};
  if(row?.found?.name!==path+'0')throw Error('unexpected document');
  const head=row.found,version=head.updateTime;
  if(version&&last?.version===version)return last;
  const n=Number(head.fields.parts.integerValue);
  if(!Number.isInteger(n)||n<1||n>10)throw Error('parts');
  const parts=[head.fields.box.bytesValue];
  if(n>1){
   const tail=await rpc('batchGet',{documents:Array.from({length:n-1},(_,i)=>path+(i+1))});
   for(const z of tail){
    if(z.found?.updateTime!==version)throw Error('retry');
    parts[Number(z.found.name.split('/').pop())]=z.found.fields.box.bytesValue
   }
  }
  const buf=new Uint8Array(await new Blob(parts.map(bytes)).arrayBuffer());
  return {version,data:await open(buf),buf}
 }
 async function write(data,version){
  const buf=await pack(data),size=460000,count=Math.ceil(buf.length/size);
  if(count>10)throw Error('capacity');
  const writes=Array.from({length:count},(_,i)=>({
    update:{name:path+i,fields:{v:{integerValue:'1'},parts:{integerValue:String(count)},box:{bytesValue:base(buf.subarray(i*size,(i+1)*size))}}},
    ...(i?{}:{currentDocument:version?{updateTime:version}:{exists:false}})
  }));
  const res=await rpc('commit',{writes});
  return {version:res.writeResults[0].updateTime,data,buf}
 }
 // 历史备份：从第 9 块往前放，和正在用的笔记（从第 0 块往后）至少隔一块。笔记长大时，先少留几天历史。
 const haad=enc.encode('history107:'+cfg.project),TOP=9;
 const none=()=>({format:1,chunks:[],days:[]});
 async function mainParts(){
  const [row]=await rpc('batchGet',{documents:[path+'0'],mask:{fieldPaths:['parts']}});
  const n=Number(row?.found?.fields?.parts?.integerValue);
  if(!Number.isInteger(n)||n<1||n>10)throw Error('parts');return n
 }
 async function readHistory(last){
  for(let turn=0;turn<4;turn++){
   const [row]=await rpc('batchGet',{documents:[path+TOP]});
   if(row?.missing===path+TOP)return {version:null,data:none()};
   if(row?.found?.name!==path+TOP)throw Error('unexpected document');
   const version=row.found.updateTime,n=Number(row.found.fields.parts.integerValue);
   if(last?.version===version)return last;
   if(!Number.isInteger(n)||n<1||n>TOP)throw Error('history parts');
   const parts=[row.found.fields.box.bytesValue];
   if(n>1)for(const z of await rpc('batchGet',{documents:Array.from({length:n-1},(_,i)=>path+(TOP-1-i))}))if(z.found?.updateTime===version)parts[TOP-Number(z.found.name.split('/').pop())]=z.found.fields.box.bytesValue;
   if(Array.from({length:n},(_,i)=>parts[i]).every(Boolean)){
    const b=new Uint8Array(await new Blob(parts.map(bytes)).arrayBuffer());
    const gz=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:haad},key,b.subarray(12));
    const data=JSON.parse(await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    if(data.format!==1)throw Error('edition');return {version,data}
   }
   if(TOP-n+1<await mainParts())return {version,data:none()};
   await new Promise(r=>setTimeout(r,400))
  }
  throw Error('retry')
 }
 async function writeHistory(data,version){
  const room=TOP-await mainParts(),size=460000;let buf,count;
  for(;;){
   const iv=crypto.getRandomValues(new Uint8Array(12)),raw=await new Response(new Blob([json(data)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
   buf=new Uint8Array(await new Blob([iv,await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:haad},key,raw)]).arrayBuffer());
   count=Math.ceil(buf.length/size);if(count<=room)break;
   if(data.days.length<2)throw Error('capacity');
   data=trimHistory({...data,days:data.days.slice(0,-1)})
  }
  const writes=Array.from({length:count},(_,i)=>({
   update:{name:path+(TOP-i),fields:{v:{integerValue:'1'},parts:{integerValue:String(count)},box:{bytesValue:base(buf.subarray(i*size,(i+1)*size))}}},
   ...(i?{}:{currentDocument:version?{updateTime:version}:{exists:false}})
  }));
  const res=await rpc('commit',{writes});
  return {version:res.writeResults[0].updateTime,data,size:buf.length}
 }
 return {read,write,open,pack,readHistory,writeHistory}
}
// 每一天只记“由哪些片段组成”，没变的片段只存一次。days 从新到旧。
function trimHistory(H){
 const map=new Map(),chunks=[],id=i=>{if(!map.has(i)){map.set(i,chunks.length);chunks.push(H.chunks[i])}return map.get(i)};
 const days=H.days.map(d=>({...d,keys:Object.fromEntries(Object.entries(d.keys).map(([k,x])=>[k,typeof x==='number'?id(x):{...(x.a?{a:x.a.map(id)}:{}),...(x.c?{c:x.c.map(id)}:{}),...(x.r==null?{}:{r:id(x.r)})}]))}));
 return {format:1,chunks,days}
}
function addDay(H,info,data){
 const chunks=[...H.chunks],known=new Map(chunks.map((x,i)=>[json(x),i]));
 const id=x=>{const s=json(x);if(!known.has(s)){known.set(s,chunks.length);chunks.push(JSON.parse(s))}return known.get(s)};
 const keys=Object.fromEntries(Object.entries(validate(data)).map(([k,v])=>{
  if(Array.isArray(v))return [k,{a:v.map(id)}];
  if(record(v)&&Array.isArray(v.cards)){const {cards,...rest}=v;return [k,{c:cards.map(id),r:id(rest)}]}
  return [k,id(v)]
 }));
 const all=[{...info,keys},...H.days].sort((a,b)=>b.time-a.time);
 let day=0,undo=0;const months=new Set();
 // 45 天以内每天一份，更早的每月留一份，最多再留 12 个月；“恢复之前”留 8 份
 const days=all.filter(d=>{if(d.label)return undo++<8;if(day++<45)return true;const m=d.name.slice(0,7);if(months.has(m)||months.size>=12)return false;months.add(m);return true});
 return trimHistory({chunks,days})
}
function dayData(H,name){
 const d=H.days.find(x=>x.name===name);if(!d)throw Error('no such day');
 const get=i=>structuredClone(H.chunks[i]);
 return validate(Object.fromEntries(Object.entries(d.keys).map(([k,x])=>[k,typeof x==='number'?get(x):x.a?x.a.map(get):{...get(x.r),cards:x.c.map(get)}])))
}
function tidy39(o){
 if(typeof o==='string'){
  if(!o.includes('另一台设备的修改'))return o;
  const parts=o.split(/(?:^|\r?\n)(?:\r?\n)?〔另一台设备的修改〕(?:\r?\n|$)/);
  if(parts.length<2)return o;
  const seen=new Set();
  return parts.filter(p=>{if(!p.trim()||seen.has(p))return false;seen.add(p);return true}).join('\n\n')
 }
 if(Array.isArray(o))return o.map(tidy39);
 if(record(o))return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,tidy39(v)]));
 return o
}
async function start(cfg,io){
 const cloud=await channel(cfg);
 let stopped=false,running=false,again=false,timer,baseState={},last=null,delay=1800;
 let paused=false,revision=0,tries=0,owed=null;
 let status='正在同步',pending=false;
 function report(t){if(stopped)return;if(paused)t='同步已暂停 · 仅存本机';status=t;io.report(t)}
 function schedule(ms){if(stopped||paused)return;clearTimeout(timer);timer=setTimeout(flush,ms)}
 const slot='wb:notes:24:'+cfg.project;
 const saved=await io.db('get',slot).catch(()=>null);
 // 有冲突还没告诉过用户：先记进浏览器，上传到一半关了网页，下次打开再说
 owed=await io.db('get',slot+':owed').catch(()=>null)||null;
 if(saved?.buf)try{baseState=await cloud.open(saved.buf);last={...saved,data:baseState}}catch{}
 async function flush(){
  if(stopped||paused)return;
  const epoch=revision;
  if(running){again=true;return}
  running=true;again=false;
  let wait=12000;
  try{
   if(!io.online())throw Error('offline');
   const remote=await cloud.read(last);
   if(stopped)return;
   if(last?.version&&!remote.version)throw Error('missing head');
   const mine=validate(io.read());
   if(paused||epoch!==revision)return;
   const conflicts=[],local=tidy39(mine),server=tidy39(remote.data);
   // 这个网站从不整项删除笔记。上次同步过的条目在本机整项不见了，说明浏览器被清过，
   // 旧的共同起点对不上这台机器了，改为两边合起来，免得把“清掉了”当成“删掉了”。
   const baseline=Object.keys(baseState).every(k=>Object.hasOwn(mine,k))?tidy39(baseState):{};
   // When working on the same paragraph, the active editor owns the current draft.
   // Without local edits, a genuinely newer cloud revision wins over an old cache.
   const preferLocal=pending||!remote.version||same(baseline,remote.data)||!last&&!!saved?.buf;
   const merged=preferLocal?combine(baseline,local,server,conflicts):combine(baseline,server,local,conflicts);
   if(conflicts.length||!same(local,mine)||!same(server,remote.data)){
    const snapshot=await cloud.pack(mine);
    const name=slot+':previous39:'+Math.floor(Date.now()/60000)%16;
    await io.db('put',name,{time:Date.now(),local:snapshot,remote:remote.buf,clash:conflicts.length,kept:preferLocal?'local':'remote'});
    await io.db('put',slot+':previous39:last',name);
    if(stopped||paused||epoch!==revision||!same(mine,io.read())){again=true;return}
   }
   const incoming=!same(merged,mine);
   const upload=!same(merged,remote.data);
   // 正在打字时不改动这个页面，但自己写的照样先传上去
   const hold=incoming&&io.busy();
   if(hold&&!upload){
    report('本机已保存');wait=1800;return
   }
   let snapshot=null;
   if(incoming&&Object.keys(mine).length){
    snapshot=await cloud.pack(mine);
    await io.db('put',slot+':history:'+Math.floor(Date.now()/300000)%8,{time:Date.now(),buf:snapshot});
    if(!same(mine,io.read())){again=true;return}
   }
   if(stopped||paused||epoch!==revision)return;
   if(conflicts.length){owed=[conflicts.length,preferLocal];await io.db('put',slot+':owed',owed);if(stopped||paused||epoch!==revision)return}
   const done=upload?await cloud.write(merged,remote.version):remote;
   const moved=done.version!==last?.version;
   last=done;tries=0;
   if(upload){
    // 云端里别人新加的内容，此刻还没有写进这台浏览器。共同起点只能算到本机当时那一份，
    // 算成合并后的整份，下一轮就会把还没写进来的内容当成“本机删掉了”，再去云端删掉。
    baseState=incoming?local:merged;
    if(!incoming)await io.db('put',slot,{version:done.version,buf:done.buf});
    else if(snapshot)await io.db('put',slot,{version:'',buf:snapshot})
   }
   if(stopped||paused||epoch!==revision)return;
   // 上传成功了、回话却断在路上时，下一轮已看不出冲突，所以等连上了再说
   if(owed){io.clash?.(...owed);owed=null;await io.db('del',slot+':owed').catch(()=>{})}
   if(!same(mine,io.read())){again=true;return}
   if(incoming&&io.busy()){pending=false;report('本机已保存');wait=1800;return}
   if(incoming)io.apply(merged,mine);
   if((incoming||moved&&!upload)&&done.buf)await io.db('put',slot,{version:done.version,buf:done.buf});
   baseState=merged;delay=1800;
   if(!same(merged,io.read())){again=true;return}
   pending=false;report('已同步')
  }catch(e){
   if(e.message==='retry'){last=null;wait=Math.min(8000,180*2**tries++);report('正在同步')}
   else{wait=delay;delay=Math.min(45000,delay*2);report(e.message==='capacity'?'本机已保存，云端空间不足':/quota/i.test(e.name)?'浏览器存满了，别处的新内容写不进来':pending?'本机已保存，等待同步':'等待联网同步')}
  }finally{
   running=false;schedule(again?200:wait)
  }
 }
 const changed=()=>{pending=true;report('已保存，正在同步');schedule(650)};
 const wake=()=>schedule(10);
 schedule(0);
 return {status:()=>status,changed,wake,flush,openBox:b=>cloud.open(bytes(b)),readHistory:cloud.readHistory,writeHistory:cloud.writeHistory,
 // 两台设备改了同一处时，没有留下的那一份
 async drafts(){
  const out=[];
  for(let i=0;i<16;i++){
   const x=await io.db('get',slot+':previous39:'+i).catch(()=>null),buf=x?.kept==='local'?x.remote:x?.local;
   if(x?.clash&&buf)out.push({time:x.time,count:x.clash,mine:x.kept==='remote',open:()=>cloud.open(buf)})
  }
  return out.sort((a,b)=>b.time-a.time)
 },
 pause(value=true){paused=value;revision++;clearTimeout(timer);report(value?'已暂停':'恢复同步中');if(!value)wake()},
 stop:()=>{stopped=true;clearTimeout(timer)}}
}
root.WorkbenchSync24={channel,start,combine,weave,validate,tidy39,addDay,dayData}
})(globalThis)


