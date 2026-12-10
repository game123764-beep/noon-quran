const C='noon-v13',F=['./','index.html','style.css','app.js','quran.js','pages.js','hadith.js','extra.js','more.js','adhan.js','times.js','hidx.js','hadith2.js','hz.js','hifz.js','fast.js','polish.js','polish2.js','icon-512.png','manifest.webmanifest','q.woff2','u400.woff2','u600.woff2','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='noon-tafsir').map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
if(u.origin===location.origin)e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request),net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}));
else if(u.host==='api.alquran.cloud')e.respondWith(caches.open('noon-tafsir').then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():clients.openWindow('./')))});
