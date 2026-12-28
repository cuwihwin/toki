// Salva l'app sul dispositivo. Con la rete apre la versione più recente, senza rete (o se la rete è lenta) la copia salvata.
const C="kama-sona-20",FILE=["./","index.html"],ALTRI=["manifest.json","icona.png"],nuovo=u=>new Request(u,{cache:"reload"});
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILE.map(nuovo)).then(()=>Promise.allSettled(ALTRI.map(u=>c.add(nuovo(u)))))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("kama-sona-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  const pagina=e.request.mode==="navigate";
  e.respondWith((async()=>{
    const c=await caches.open(C),k=pagina?"index.html":e.request,salvata=await c.match(k,{ignoreSearch:true});
    const rete=fetch(pagina?"index.html":e.request,{cache:"no-cache"}).then(r=>{if(r.ok)e.waitUntil(c.put(k,r.clone()));return r});
    if(!salvata)return rete;
    e.waitUntil(rete.catch(()=>{}));
    if(!pagina)return salvata;
    return Promise.race([rete.then(r=>r.ok?r:salvata).catch(()=>salvata),new Promise(r=>setTimeout(()=>r(salvata),2500))]);
  })());
});
