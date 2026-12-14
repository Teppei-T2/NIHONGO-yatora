/* オフラインでも動くようにするサービスワーカー（v5.40 で 速さ重視に 変更）
   - プログラム・教材（html / js / json）: 保存済みを優先（キャッシュ優先）。
     版（C）を上げると install で 全部を まとめて 取り直すので、更新は 次に 開いた時に 届く
     （app.js が 更新を 見つけたら、何も していない ホーム画面で 1回だけ 読み直す）。
     ネットを 待たないので、電波が 弱くても すぐ 起動する。保存済みの スクリプトは
     ブラウザが 「解析ずみの形（コードキャッシュ）」も 持てるので、起動の 計算も へる。
   - 音声・画像: 保存済みを優先（量が多いため）。新しいファイルは一度読んだ時に保存する */
const C='yatra-v112';
const CORE=['./','index.html','app.js','fx2.js','fx3.js','fx4.js','fx5.js','board.js','board2.js','report.js','data_objs.js','data_epic.js','data_ban.js','data_bal.js','brand.js','img/logo.png','data.js','data_n4.js','data_n3.js','data_n5.js','data_n4b.js','data_kanji.js','data_kanji2.js','data_more.js','data_n4c.js','data_n4d.js','data_n5b.js','data_q2.js','data_n4e.js','data_n4f.js','data_n4g.js','data_n5c.js','data_n4h.js','data_n5d.js','data_gacha.js','data_n3b.js','data_n3c.js','data_n3d.js','data_n3e.js','data_n3f.js','data_n3g.js','data_n3h.js','data_n3i.js','data_gx.js','data_n3j.js','data_n3k.js','data_n3l.js','data_n3m.js','data_n2a.js','data_n2b.js','data_n2c.js','data_n2d.js','data_n1a.js','data_n1b.js','data_gk.js','data_np.js','img/mtn_photo.webp','manifest.json','audio/index.json'];
/* まとめて 取れなかった時は 1つずつ 取る（どれか 1つが 無くても 更新が 止まらないように） */
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))).catch(()=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* 音声の目次 audio/index.json も保存済みを優先（版を上げるたびに install で最新を取り直す）→ 起動ごとの 370KB の再ダウンロードをなくす */
const isMedia=u=>/\.(mp3|webp|png)$/.test(u.pathname)||/\/audio\/index\.json$/.test(u.pathname);
const fromCache=(req,opt)=>caches.open(C).then(c=>c.match(req,opt).then(r=>r||fetch(req).then(res=>{if(res.ok&&res.type==='basic'){const cp=res.clone();c.put(req,cp).catch(()=>{})}return res})));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  if(/\/sw\.js$/.test(u.pathname))return;
  if(e.request.mode==='navigate'){
    /* 画面そのもの（index.html）: 保存済みを すぐ 返す。無ければ ネット、つながらなければ 保存済みの index.html */
    e.respondWith(fromCache(e.request,{ignoreSearch:true}).catch(()=>caches.match('index.html')));
    return;
  }
  if(isMedia(u)){e.respondWith(fromCache(e.request));return}
  /* プログラム・教材: 保存済みを優先。無い時だけ ネット（取れたら 保存） */
  e.respondWith(fromCache(e.request).catch(()=>caches.match(e.request)));
});
