/* Equipo RCF · funciona sin conexión. 3 dic 2026: guarda la página cada vez que abre con internet (antes solo al instalarse)
   y, si la red tarda más de 4 s (wifi sin internet), abre la copia guardada. */
const cache='equipo-rcf-20261203';
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','./mesa.html'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('equipo-rcf-')&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.mode!=='navigate'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  const key=u.pathname.endsWith('/mesa.html')?'./mesa.html':'./';
  e.respondWith((async()=>{
    const c=await caches.open(cache);
    const red=fetch(e.request).then(r=>{if(r&&r.ok&&!r.redirected)c.put(key,r.clone());return r;});
    const guardada=await c.match(key);
    if(!guardada)return red;
    return Promise.race([red.catch(()=>guardada),new Promise(res=>setTimeout(()=>res(guardada),4000))]);
  })());
});
