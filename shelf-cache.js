// Cache only public application assets in this project's own directory.
const release='wb-masters-app-echo22c1', scope=new URL(self.registration.scope);
const shell=['','index.html','sync24.js?v=single40','app.js?v=echo20c1','catalog.js?v=echo3','ink.css?v=33bp','editorial.css?v=14t46','stage76/player.css?v=3','stage76/player.js?v=5','duet.css','theme.js','dashboard.js?v=2','t2s.js','pdf-selection.js?v=25','pdf.min.mjs','pdf.worker.min.mjs','busoni.pdf','book.png','score/cover.png','a298/cover.jpg'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(release);
 await Promise.allSettled(shell.slice(0,14).map(async f=>{
  if(!f||f==='index.html')return;
  const req=new Request(new URL(f,scope),{cache:'reload',credentials:'omit'});
  const res=await fetch(req);if(res.ok&&res.status===200&&!res.redirected)await c.put(req,res)
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('wb-masters-app-')&&k!==release)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||r.headers.has('range')||r.headers.has('authorization')||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const f=u.pathname.slice(scope.pathname.length)+u.search;
 if(u.pathname.slice(scope.pathname.length)==='vault/lock.json'){e.respondWith(fetch(r,{cache:'no-store'}));return}if(!shell.includes(f)&&!/^(?:standard_fonts|cmaps|wasm|ocr)\/[\w.-]+$/.test(f))return;
 e.respondWith((async()=>{
  const c=await caches.open(release),stored=await c.match(r);
  if(stored&&(f===''||f==='index.html')){
    const fresh=fetch(r,{cache:'no-cache'}).then(async res=>{if(res.status===200&&!res.redirected){await c.put(r,res.clone());return res}return stored}).catch(()=>stored);
    e.waitUntil(fresh);
    return Promise.race([fresh,new Promise(ok=>setTimeout(()=>ok(stored),4000))])
  }
  if(stored)return stored;
  const res=await fetch(r);
  if(res.status===200&&!res.redirected)await c.put(r,res.clone()).catch(()=>{});
  return res
 })())
});
