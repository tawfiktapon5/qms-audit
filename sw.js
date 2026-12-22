const C='qms-audit-v3',X='https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';
const PRE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png',X];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(new Request(u,u===X?{mode:'no-cors'}:{cache:'reload'})).catch(()=>{})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// network first (fresh files when online), but give up after 4 s so a weak connection still opens the cached app
const net=(q)=>new Promise((ok,no)=>{const t=setTimeout(()=>no('timeout'),4000);fetch(q,q.url.startsWith(self.location.origin)?{cache:'no-cache'}:undefined).then(r=>{clearTimeout(t);ok(r)},e=>{clearTimeout(t);no(e)})});
self.addEventListener('fetch',e=>{
  const q=e.request;
  if(q.method!=='GET'||!/^https?:/.test(q.url))return;
  e.respondWith(net(q).then(n=>{
    if(n.ok||n.type==='opaque'){const cp=n.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,cp)).catch(()=>{}))}
    return n;
  }).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
