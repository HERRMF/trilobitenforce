// Offline-Start: Netz zuerst (damit Updates ankommen), sonst die gespeicherte Fassung
const C='tf-app-1',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','neuenstein.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('tf-app-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  u.search='';const key=u.href.replace(/index\.html$/,'');
  const net=fetch(key,{cache:'no-cache'}).then(async r=>{if(r.ok){const c=await caches.open(C);await c.put(key,r.clone())}return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await caches.match(key,{cacheName:C});if(!old)return net;
    // schwaches WLAN: nach 4 s die gespeicherte Fassung nehmen
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(()=>r(old),4000))]);
  })());
});
