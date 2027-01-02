/* 数据包只下一次：封着的原样存在本机的缓存里，下回点开直接从本机取，再解开。
   存的是站上那份封好的字节，不是解开后的内容；任何一步出岔子都退回 recordings-v1.js 自己的读法。
   第一次下载时，主站和备用地址各开几路，分段同时取；哪边快哪边多取，一边断了另一边接着取。 */
const STORE='wb-listen-packs-1';
const PART=512*1024,LANES=3,WAIT=20000;
const SITE=new URL('../../',import.meta.url).href,LIST=new URL('../recordings-v1.js',import.meta.url);
/* 收在主站里的老包没写备用地址，同一个文件在仓库原文件地址也有 */
const RAW='https://raw.githubusercontent.com/a15888007552-source/masters-thesis-workbench/main/',HOME='https://a15888007552-source.github.io/masters-thesis-workbench/';
const key=doc=>new URL('./__pack/'+encodeURIComponent(doc),import.meta.url).href;
const plain={credentials:'omit',referrerPolicy:'no-referrer'};
const sources=ds=>{
 const main=new URL(ds.file,LIST).href,spare=ds.mirror?new URL(ds.mirror,LIST).href:SITE===HOME&&main.startsWith(HOME)?RAW+main.slice(HOME.length):'';
 return [main,spare].filter(Boolean)
};
/* 取一段；to 为空就取整包。服务器不认分段、长度不对、20 秒没有新数据，都算没取到。
   分段不走浏览器自己的缓存：同一地址的几段在那里会排队，一段收完才放下一段 */
async function slice(url,from,to,signal){
 const ctl=new AbortController(),stop=()=>ctl.abort();let timer;
 const wait=()=>{clearTimeout(timer);timer=setTimeout(stop,WAIT)};
 if(signal?.aborted)stop();else signal?.addEventListener('abort',stop,{once:true});
 try{
  wait();
  const r=await fetch(url,to?{...plain,cache:'no-store',signal:ctl.signal,headers:{Range:'bytes='+from+'-'+(to-1)}}:{...plain,signal:ctl.signal});
  if(r.status!==(to?206:200)||!r.body)throw Error('HTTP '+r.status);
  if(!to){const got=[];let n=0;for(const rd=r.body.getReader();;){wait();const {value,done}=await rd.read();if(done)break;got.push(value);n+=value.length}
   const out=new Uint8Array(n);n=0;for(const v of got){out.set(v,n);n+=v.length}return {bytes:out,total:n}}
  const total=+(/\/(\d+)$/.exec(r.headers.get('content-range')||'')||[])[1]||0,out=new Uint8Array(to-from),rd=r.body.getReader();let n=0;
  for(;;){wait();const {value,done}=await rd.read();if(done)break;if(n+value.length>out.length)throw Error('size');out.set(value,n);n+=value.length}
  return {bytes:n===out.length?out:out.subarray(0,n),total}
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',stop);ctl.abort()}
}
async function split(urls,size,signal){
 const all=new AbortController(),stop=()=>all.abort();
 if(signal?.aborted)stop();else signal?.addEventListener('abort',stop,{once:true});
 try{
  let head=null;
  if(!size){head=await slice(urls[0],0,PART,all.signal);size=head.total;if(!size||head.bytes.length!==Math.min(PART,size))throw Error('size')}
  const buf=new Uint8Array(size),parts=[];
  for(let a=0;a<size;a+=PART)parts.push({a,b:Math.min(size,a+PART),busy:0,ok:false});
  if(head){buf.set(head.bytes);parts[0].ok=true}
  let left=parts.filter(p=>!p.ok).length;
  const lane=async(url,bad)=>{
   while(left&&bad.n<3&&!all.signal.aborted){
    /* 先取没人取的；都有人在取了，就帮最慢的那段再取一份，谁先到用谁 */
    const p=parts.find(p=>!p.ok&&!p.busy)||parts.find(p=>!p.ok&&p.busy===1&&p.by!==url);if(!p)return;
    p.busy++;p.by=url;
    try{
     const {bytes,total}=await slice(url,p.a,p.b,all.signal);
     if(bytes.length!==p.b-p.a||total&&total!==size)throw Error('size');
     if(!p.ok){buf.set(bytes,p.a);p.ok=true;if(!--left)all.abort()}
    }catch{if(!p.ok)bad.n++}
    finally{p.busy--}
   }
  };
  while(left&&!all.signal.aborted){
   const before=left,hosts=urls.map(u=>[u,{n:0}]);
   await Promise.all(hosts.flatMap(([u,bad])=>Array.from({length:LANES},()=>lane(u,bad))));
   if(left===before)break
  }
  signal?.throwIfAborted();if(left)throw Error('parts');
  return buf
 }finally{signal?.removeEventListener('abort',stop);all.abort()}
}
async function whole(ds,url,signal){const {bytes}=await slice(url,0,0,signal);if(ds.size&&bytes.length!==ds.size)throw Error('size');return bytes}
async function download(ds,signal){
 const urls=sources(ds);
 try{return await split(urls,ds.size,signal)}catch{signal?.throwIfAborted()}
 for(const u of urls)try{return await whole(ds,u,signal)}catch{signal?.throwIfAborted()}
 throw Error('Listening data unavailable')
}
export async function loadPack(rec,doc,{open,signal}){
 const ds=rec.datasets[doc],stamp=ds.file+'|'+(ds.size||'');
 try{
  const c='caches' in self?await caches.open(STORE).catch(()=>null):null,k=key(doc);
  const read=async b=>{signal?.throwIfAborted();return rec.parseListening(await open(b,'listen:'+ds.id),doc)};
  const hit=await c?.match(k);
  if(hit){
   try{if(hit.headers.get('x-pack')===encodeURIComponent(stamp))return await read(new Uint8Array(await hit.arrayBuffer()))}catch{signal?.throwIfAborted()}
   await c.delete(k).catch(()=>{})
  }
  const sealed=await download(ds,signal),m=await read(sealed);
  /* 解得开、对得上才存 */
  c?.put(k,new Response(sealed,{headers:{'content-type':'application/octet-stream','x-pack':encodeURIComponent(stamp)}})).catch(()=>{});
  return m
 }catch(e){
  signal?.throwIfAborted();
  return rec.loadListening(doc,{open,signal})
 }
}
