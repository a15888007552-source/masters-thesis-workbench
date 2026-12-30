/* 数据包只下一次：封着的原样存在本机的缓存里，下回点开直接从本机取，再解开。
   存的是站上那份封好的字节，不是解开后的内容；任何一步出岔子都退回 recordings-v1.js 自己的读法。 */
const STORE='wb-listen-packs-1';
const key=doc=>new URL('./__pack/'+encodeURIComponent(doc),import.meta.url).href;
export async function loadPack(rec,doc,{open,signal}){
 const ds=rec.datasets[doc],stamp=ds.file+'|'+(ds.size||'');
 try{
  if(!('caches' in self))throw 0;
  const c=await caches.open(STORE),k=key(doc);
  let hit=await c.match(k);
  if(hit&&hit.headers.get('x-pack')!==encodeURIComponent(stamp)){await c.delete(k);hit=null}
  let sealed;
  if(hit)sealed=new Uint8Array(await hit.arrayBuffer());
  else{
   const get=async u=>{const r=await fetch(new URL(u,new URL('../recordings-v1.js',import.meta.url)),{signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('HTTP '+r.status);const b=new Uint8Array(await r.arrayBuffer());if(ds.size&&b.length!==ds.size)throw Error('size');return b};
   try{sealed=await get(ds.file)}catch(e){signal?.throwIfAborted();if(!ds.mirror)throw e;sealed=await get(ds.mirror)}
  }
  signal?.throwIfAborted();
  const m=rec.parseListening(await open(sealed,'listen:'+ds.id),doc);
  /* 解得开、对得上才存 */
  if(!hit)c.put(k,new Response(sealed,{headers:{'content-type':'application/octet-stream','x-pack':encodeURIComponent(stamp)}})).catch(()=>{});
  return m
 }catch(e){
  signal?.throwIfAborted();
  try{(await caches.open(STORE)).delete(key(doc))}catch{}
  return rec.loadListening(doc,{open,signal})
 }
}
