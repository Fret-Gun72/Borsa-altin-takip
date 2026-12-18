const C='bp-v3';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
const CDN=['https://unpkg.com/'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

const okRes=r=>r&&r.status===200&&(r.type==='basic'||r.type==='cors');
const put=(req,res)=>{if(okRes(res)){const copy=res.clone();caches.open(C).then(c=>c.put(req,copy))}return res};

self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET')return;

  // Kütüphane CDN: önce önbellek (çevrimdışı grafik)
  if(CDN.some(p=>req.url.startsWith(p))){
    e.respondWith(caches.match(req).then(h=>h||fetch(req).then(r=>put(req,r))));
    return;
  }
  // Canlı veri (API/RSS/proxy) asla önbelleğe alınmaz
  if(url.origin!==location.origin)return;

  // Sayfa: önce ağ (3 sn), olmazsa önbellek -> çevrimdışı açılır
  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      try{
        const c=new AbortController(),t=setTimeout(()=>c.abort(),3000);
        const r=await fetch(req,{cache:'no-store',signal:c.signal});clearTimeout(t);
        put('./index.html',r.clone());return r;
      }catch{
        return (await caches.match('./index.html'))||(await caches.match('./'))||Response.error();
      }
    })());
    return;
  }
  // Diğer dosyalar: önbellekten hemen ver, arkada güncelle
  e.respondWith(caches.match(req).then(h=>{
    const net=fetch(req).then(r=>put(req,r)).catch(()=>h);
    return h||net;
  }));
});
