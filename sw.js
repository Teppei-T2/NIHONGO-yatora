/* オフラインでも動くようにするサービスワーカー
   - プログラム・教材（html / js / json）: ネット優先。つながらない時だけ保存済みを使う → 更新がすぐ届く
   - 音声・画像: 保存済みを優先（量が多いため）。新しいファイルは一度読んだ時に保存する */
const C='yatra-v91';
const CORE=['./','index.html','app.js','fx2.js','fx3.js','fx4.js','board.js','data_objs.js','data_epic.js','data_ban.js','data_bal.js','brand.js','img/logo.png','data.js','data_n4.js','data_n3.js','data_n5.js','data_n4b.js','data_kanji.js','data_kanji2.js','data_more.js','data_n4c.js','data_n4d.js','data_n5b.js','data_q2.js','data_n4e.js','data_n4f.js','data_n4g.js','data_n5c.js','data_n4h.js','data_n5d.js','data_gacha.js','data_n3b.js','data_n3c.js','data_n3d.js','data_n3e.js','data_n3f.js','data_n3g.js','data_n3h.js','data_n3i.js','data_gx.js','data_n3j.js','data_n3k.js','data_n3l.js','data_n3m.js','data_n2a.js','data_n2b.js','data_n2c.js','data_n2d.js','data_n1a.js','data_n1b.js','img/mtn_photo.webp','manifest.json','audio/index.json'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* 音声の目次 audio/index.json も保存済みを優先（版を上げるたびに install で最新を取り直す）→ 起動ごとの 370KB の再ダウンロードをなくす */
const isMedia=u=>/\.(mp3|webp|png)$/.test(u.pathname)||/\/audio\/index\.json$/.test(u.pathname);
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  if(isMedia(u)){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res})));
  }else{
    e.respondWith(fetch(e.request).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
  }
});
