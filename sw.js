const V='bp-v3',SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','https://unpkg.com/lightweight-charts@4.2.0/dist/lightweight-charts.standalone.production.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
const shell=u.origin===location.origin||u.hostname==='unpkg.com';
if(!shell)return;
e.respondWith(caches.match(r).then(c=>{const n=fetch(r).then(x=>{if(x.ok)caches.open(V).then(ch=>ch.put(r,x.clone()));return x}).catch(()=>c||caches.match('./index.html'));return c||n}))});