const C='noon-v49',F=['./','index.html','style.css','app.min.js','lib.js','extra.js','extra.css','quran.js','manifest.webmanifest','q.woff2','u400.woff2','u600.woff2','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='noon-tafsir').map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
if(u.origin===location.origin&&/\.(html|js|css)$|\/$/.test(u.pathname)&&!/quran\.js/.test(u.pathname))e.respondWith(caches.open(C).then(async c=>{try{const r=await Promise.race([fetch(e.request,{cache:'no-cache'}),new Promise((_,j)=>setTimeout(j,3500))]);if(r.ok)c.put(e.request,r.clone());return r}catch(_){return await c.match(e.request)||fetch(e.request)}}));
else if(u.origin===location.origin)e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request),net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}));
else if(u.host==='api.alquran.cloud')e.respondWith(caches.open('noon-tafsir').then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():clients.openWindow('./')))});
