// Salva l'app sul dispositivo: parte subito dalla copia salvata e, se c'è rete, scarica la nuova per la volta dopo.
const C="kama-sona-14",FILE=["./","index.html"],ALTRI=["manifest.webmanifest","icona.png"],nuovo=u=>new Request(u,{cache:"reload"});
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILE.map(nuovo)).then(()=>Promise.allSettled(ALTRI.map(u=>c.add(nuovo(u)))))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("kama-sona-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),k=e.request.mode==="navigate"?"index.html":e.request,salvata=await c.match(k,{ignoreSearch:true});
    const rete=fetch(e.request).then(r=>{if(r.ok)c.put(k,r.clone());return r});
    if(!salvata)return rete;
    e.waitUntil(rete.catch(()=>{}));
    return salvata;
  })());
});
