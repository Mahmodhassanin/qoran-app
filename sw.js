const VER="quran-v3";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(VER).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VER).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});

// الصفحة والملفات والخطوط: تُعرض من التخزين فورًا ثم تُحدَّث في الخلفية.
// بيانات القرآن نفسها لا تمر من هنا (تُحفظ داخل الصفحة في IndexedDB).
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.hostname==="api.alquran.cloud")return;
  const key=r.mode==="navigate"?"./index.html":r;
  e.respondWith(caches.match(key,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{
      if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(VER).then(c=>c.put(key,cp))}
      return res;
    }).catch(()=>hit);
    return hit||net;
  }));
});
