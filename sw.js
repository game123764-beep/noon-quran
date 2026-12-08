const C='noon-v2',F=['./','index.html','style.css','app.js','manifest.webmanifest','data/quran.json','fonts/q.woff2','fonts/u400.woff2','fonts/u600.woff2','icons/192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='noon-tafsir').map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
if(u.origin===location.origin)e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
else if(u.host==='api.alquran.cloud')e.respondWith(caches.open('noon-tafsir').then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})))});
