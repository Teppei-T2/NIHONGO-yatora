/* オフラインでも動くようにするサービスワーカー（自前サーバー公開時に有効） */
const C='yatra-v5';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','app.js','data.js','data_n4.js','data_n3.js','data_n5.js','data_n4b.js','data_kanji.js','data_kanji2.js','strokes.json','brand.js','manifest.json','audio/index.json'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res})))});
