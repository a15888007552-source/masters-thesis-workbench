// Cache only public application assets in this project's own directory.
const release='wb-masters-app-retry155-m157-ip2-fifths227-ai5-ai6-m158-m160-m161-room18-rec22-keep12-rec33a-rec61-dict168-rec63-say4-rec65-easy1-rec66-line1-glide1-dict169-rec70-dict170-dict171-dict172-dict173-rec74-dict174-dict175-rec77-zh1-rec106-zn1-rec107-fast1-rec113', scope=new URL(self.registration.scope);
const shell=['','index.html','manifest.json','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','sync24.js?v=guard122','images148.js?v=1','app.js?v=rec113','listen/room.js?v=room12','listen/paper/player.js?v=7','listen/recordings-v1.js?v=d113','listen/room.css?v=room20','inpage.js?v=2','inpage.css?v=3','ai-find.js?v=6','desk107.js?v=guard129','work113.js?v=guard137','atlas115.js?v=guard129','catalog.js?v=echo3','ink.css?v=motion142','editorial.css?v=dict173','stage76/player.css?v=3','listen/player.css?v=4','listen/player.js?v=9','listen/bells408.js?v=3','listen/bells408.css?v=3','stage76/player.js?v=8','duet.css','theme.js','dashboard.js?v=2','t2s.js','pdf-selection.js?v=25','pdf.min.mjs','pdf.worker.min.mjs','busoni.pdf','book.png','score/cover.png','a298/cover.jpg','score-editor.js?v=30','masters.js?v=masters168','masters.css?v=chart160','desk/switch.js?v=1','desk/switch.css?v=1'];
// 网页点名的脚本和样式，凡是本版清单里有的，版本号都得对上，才存进本版；不然断网时新网页会去要旧版没有的文件
const fits=html=>[...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css)\?v=[^"]*)"/g)].every(([,f])=>shell.includes(f)||!shell.some(x=>x.split('?')[0]===f.split('?')[0]));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(release);
 // 带版本号的文件，上一版存过同一个地址就直接沿用，不再重下；只有换了版本号的才去取
 const olds=(await caches.keys()).filter(k=>k.startsWith('wb-masters-app-')&&k!==release);
 const kept=async url=>{for(const k of olds){const hit=await(await caches.open(k)).match(url).catch(()=>null);if(hit&&hit.status===200&&!hit.redirected)return hit}return null};
 const grab=async f=>{
  const req=new Request(new URL(f,scope),{cache:'reload',credentials:'omit'});
  if(/\?v=[\w.-]+$/.test(f)){const hit=await kept(req.url);if(hit){await c.put(req,hit.clone());return hit}}
  const res=await fetch(req);if(!res.ok||res.status!==200||res.redirected)return null;
  await c.put(req,res.clone());return res
 };
 // 网页本身和它点名要用的文件都先存好：第一次打开、或网站刚更新完就断网，刷新也打得开
 const page=await grab('').catch(()=>null),html=page?await page.text().catch(()=>''):'';
 const named=[...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|json|png)(?:\?[^"]*)?)"/g)].map(m=>m[1]).filter(f=>shell.includes(f));
 await Promise.allSettled([...new Set([...shell.slice(0,16).filter(f=>f&&f!=='index.html'),...named])].map(grab));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if((k.startsWith('wb-masters-app-')&&k!==release)||(k.startsWith('wb-grove-index')&&k!=='wb-grove-index-v35'))await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||r.headers.has('range')||r.headers.has('authorization')||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const f=u.pathname.slice(scope.pathname.length)+u.search;
 if(u.pathname.slice(scope.pathname.length)==='vault/lock.json'){e.respondWith(fetch(r,{cache:'no-store'}));return}
 // Grove index & cards: answer from the cache at once and refresh it for the next visit. Kept across releases.
 if(/^(?:(?:grove|mgg|deumm)(?:\/\w+\.json(?:\?v=[1234])?|-(?:zh|index)\.json\?v=[1234])|grove-cards\/\w+\.json)$/.test(f)){
  e.respondWith((async()=>{
   const c=await caches.open('wb-grove-index-v35'),stored=await c.match(r);
   const fresh=fetch(r,{cache:'no-cache'}).then(async res=>{if(res.status===200&&!res.redirected)await c.put(r,res.clone()).catch(()=>{});return res});
   if(!stored)return fresh;
   e.waitUntil(fresh.catch(()=>{}));return stored
  })());return
 }
 if(!shell.includes(f)&&!/^(?:standard_fonts|cmaps|wasm|ocr)\/[\w.-]+$/.test(f))return;
 e.respondWith((async()=>{
  const c=await caches.open(release),stored=await c.match(r);
  if(stored&&(f===''||f==='index.html')){
    const fresh=fetch(r,{cache:'no-cache'}).then(async res=>{if(res.status===200&&!res.redirected){if(fits(await res.clone().text()))await c.put(r,res.clone());return res}return stored}).catch(()=>stored);
    e.waitUntil(fresh);
    // 先给本机存的这一份，不等网络；新的在后台存好，换版由 controllerchange 那一路刷新
    return stored
  }
  if(stored)return stored;
  // 没有版本号的文件不拿浏览器自己存的旧的，免得把旧文件存进新一版
  const res=await(r.mode==='navigate'?fetch(r):fetch(r,{cache:'no-cache'}));
  if(res.status===200&&!res.redirected)await c.put(r,res.clone()).catch(()=>{});
  return res
 })())
});
