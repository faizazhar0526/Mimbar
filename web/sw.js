const V='mimbar-ce28134a55',F=["./", "index.html", "data.js", "pilih.js", "model.js", "tathir.js", "mahir.js", "dana.js", "pelajaran.js", "app.js", "fon/rh-display.woff2", "fon/rh-text.woff2", "fon/amiri.woff2", "ikon-180.png", "ikon-192.png", "ikon-512.png", "manifest.webmanifest"];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mimbar-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
