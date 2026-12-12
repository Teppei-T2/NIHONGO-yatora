/* にほんごヤトラ 演出その5（v5.54）: クイズ画面の 平常時（フィーバー前）の 背景。
   - 色の「にじみ」が 6つ、それぞれ ちがう速さ・ちがう道すじで ゆっくり 動き、重なった所で 色が まざる。
   - 色そのものも ゆっくり 回る（全体が ひとまわり するのに 約100秒）。周期を ずらしているので 同じ景色に もどらない。
   - 光の帯が 2本、ゆっくり 回る（光のにじみ）。手前と奥で 速さの ちがう 光の玉が のぼる（奥行き。最高のときだけ）。
   - 正解すると 中心から 光が ふわっと 広がる。コンボが 5（フィーバー）に 近づくほど 色が こく・動きが 少し 速くなる。
   軽くするため: 色は 小さな キャンバス（横64点）に 描いて、画面いっぱいに 引きのばす（なめらかに ぼける）。
   最高 30コマ/秒・ふつう 12コマ/秒。光の玉は transform だけ。点滅なし。
   設定 html[data-fx]: max=全部 / low=光の玉なし・コマ数少なめ / off=なし。フィーバー中・クイズ以外の画面・アプリが裏にある時は 止まる。
   index.html からこのファイルの行を消せば元に戻る（fx3.js の 前の背景に もどる）。 */
(function () {
'use strict';
function lv() { return document.documentElement.dataset.fx || 'max'; }
var RM = null; try { RM = matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) {}
function rm() { return !!(RM && RM.matches); }

var css = [
'#f5bg{position:fixed;top:0;left:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:none}',
'#f5bk{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;display:none}',
'body.f5on #f5bg{display:block}html[data-fx=max] body.f5on #f5bk{display:block}',
/* 新しい背景が 動いている時だけ、前の 流れる背景を 消す（このファイルが 動かなければ 前のまま） */
'body.f5on #quiz:not(.fever){background:transparent!important;animation:none!important}',
'@keyframes f5upL{from{transform:translate3d(0,0,0)}to{transform:translate3d(-14vw,-135vh,0)}}',
'@keyframes f5upR{from{transform:translate3d(0,0,0)}to{transform:translate3d(14vw,-135vh,0)}}',
'#f5bk i{position:absolute;bottom:-90px;border-radius:50%;will-change:transform;animation:f5upL linear infinite}#f5bk i:nth-child(even){animation-name:f5upR}'
].join('\n');
var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

var cv = document.createElement('canvas'); cv.id = 'f5bg';
var bk = document.createElement('div'); bk.id = 'f5bk';
document.body.appendChild(cv); document.body.appendChild(bk);
var cx = cv.getContext && cv.getContext('2d', { alpha: false });
if (!cx) return;

/* 光の玉: 大きいもの（手前）ほど 速く・うすく、小さいもの（奥）ほど ゆっくり・はっきり */
var BK = [[12, 34, 0], [18, 30, 9], [10, 38, 17], [26, 24, 4], [16, 32, 22], [40, 19, 12], [14, 36, 28], [56, 16, 7], [22, 27, 15], [70, 14, 20]];
var BKC = ['255,255,255', '255,240,190', '255,215,240', '210,240,255', '255,255,255', '230,215,255', '255,250,220', '255,255,255', '205,255,235', '255,230,250'];
BK.forEach(function (b, i) {
  var e = document.createElement('i'), s = b[0], a = s > 40 ? .22 : s > 20 ? .38 : .6;
  e.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + ((i * 37 + 7) % 96) + '%;animation-duration:' + b[1] + 's;animation-delay:-' + b[2] + 's;' +
    'background:radial-gradient(circle,rgba(' + BKC[i] + ',' + a + ') 0,rgba(' + BKC[i] + ',' + (a * .45) + ') 45%,rgba(' + BKC[i] + ',0) 70%)';
  bk.appendChild(e);
});

/* 色は となりあう色（色相で 150度以内）だけを まぜる（反対の色を まぜると 灰色に にごるため）。
   色のにじみ: [横の中心, 縦の中心, 横のゆれ, 縦のゆれ, 横の速さ, 縦の速さ, 大きさ, 色のずれ, 色のゆれの速さ, 明るさ] */
var BL = [
  [.25, .20, .30, .22, .071, .053, .62, 0, .031, 66],
  [.80, .30, .28, .26, .047, .067, .58, 45, .023, 68],
  [.50, .60, .34, .24, .059, .041, .66, 100, .037, 64],
  [.15, .85, .26, .20, .043, .061, .56, 150, .029, 68],
  [.85, .80, .24, .28, .065, .037, .60, 75, .019, 66],
  [.50, .05, .36, .18, .039, .073, .50, 125, .041, 72]
];
var W = 64, H = 128, T = 0, last = 0, lastDraw = 0, on = false, raf = 0, bloom = -9, hue0 = Math.random() * 360, kNow = 0;
function size() {
  var r = innerHeight / Math.max(1, innerWidth);
  if (r >= 1) { W = 64; H = Math.max(64, Math.min(160, Math.round(64 * r))); } else { H = 64; W = Math.max(64, Math.min(160, Math.round(64 / r))); }
  cv.width = W; cv.height = H;
}
addEventListener('resize', size); size();

function combo() { try { var Q = window.YT ? YT.Q : null; return (Q && !Q.fever) ? Math.min(4, Q.combo || 0) : 0; } catch (e) { return 0; } }
function hsl(h, s, l, a) { return 'hsla(' + (((h % 360) + 360) % 360).toFixed(1) + ',' + s + '%,' + l + '%,' + a + ')'; }

function draw(now) {
  var k = kNow, M = Math.max(W, H), h0 = hue0 + T * 3.6; // 色の土台: 約100秒で ひとまわり
  /* 1) 土台: 上から下へ 3色の グラデーション */
  var g = cx.createLinearGradient(0, 0, W * .35, H);
  g.addColorStop(0, hsl(h0, 95, 84, 1)); g.addColorStop(.5, hsl(h0 + 60, 95, 82, 1)); g.addColorStop(1, hsl(h0 + 120, 95, 84, 1));
  cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  /* 2) 色のにじみ: 重なった所で 色が まざる */
  for (var i = 0; i < BL.length; i++) {
    var b = BL[i];
    var x = W * (b[0] + b[2] * Math.sin(T * b[4] * 6.283 + i * 1.7));
    var y = H * (b[1] + b[3] * Math.sin(T * b[5] * 6.283 + i * 2.3));
    var r = M * b[6] * (1 + .12 * Math.sin(T * .11 + i));
    var hh = h0 + b[7] + 25 * Math.sin(T * b[8] * 6.283 + i), s = 92 + 8 * k / 4, l = b[9] - 6 * k / 4;
    var rg = cx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, hsl(hh, s, l, .85)); rg.addColorStop(.45, hsl(hh, s, l + 2, .5)); rg.addColorStop(1, hsl(hh, s, l + 4, 0));
    cx.fillStyle = rg; cx.fillRect(0, 0, W, H);
  }
  /* 3) 光のにじみ: ゆっくり 回る 光の帯 2本 */
  cx.globalCompositeOperation = 'screen';
  for (var j = 0; j < 2; j++) {
    var ang = T * (j ? -.037 : .029) + j * 2.1, ca = Math.cos(ang), sa = Math.sin(ang), off = Math.sin(T * (j ? .047 : .061)) * M * .45;
    var cxp = W / 2 + ca * off, cyp = H / 2 + sa * off, w = M * .22;
    var lg = cx.createLinearGradient(cxp - ca * w, cyp - sa * w, cxp + ca * w, cyp + sa * w);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,' + (.16 + .08 * Math.sin(T * .3 + j)) + ')'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = lg; cx.fillRect(0, 0, W, H);
  }
  /* 4) コンボが 続くほど 下から あたたかい光（フィーバー前の 高まり） */
  if (k > 0) {
    var wg = cx.createRadialGradient(W / 2, H * 1.08, 0, W / 2, H * 1.08, H * (.5 + .1 * k));
    wg.addColorStop(0, 'rgba(255,190,80,' + (.14 * k) + ')'); wg.addColorStop(1, 'rgba(255,120,180,0)');
    cx.fillStyle = wg; cx.fillRect(0, 0, W, H);
  }
  /* 5) 正解: 中心から 光が ふわっと 広がる（0.9秒） */
  var p = (now - bloom) / 900;
  if (p >= 0 && p < 1) {
    var br = M * (.15 + .9 * p), bg = cx.createRadialGradient(W / 2, H * .45, br * .3, W / 2, H * .45, br);
    bg.addColorStop(0, 'rgba(255,255,230,' + (.42 * (1 - p)) + ')'); bg.addColorStop(1, 'rgba(255,255,230,0)');
    cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
  }
  cx.globalCompositeOperation = 'source-over';
}

function frame(now) {
  if (!on) return;
  raf = requestAnimationFrame(frame);
  var L = lv(), slow = rm() && L !== 'max', fps = L === 'max' ? 30 : (slow ? 4 : 12);
  if (now - lastDraw < 1000 / fps - 2) return;
  var dt = Math.min(.25, (now - (last || now)) / 1000); last = now; lastDraw = now;
  kNow += (combo() - kNow) * Math.min(1, dt * 1.5); // コンボの変化は 少しずつ
  T += dt * (slow ? .3 : 1 + .2 * kNow); // 速さは 最大 1.8倍
  draw(now);
}
function check() {
  var q = document.getElementById('quiz');
  var f = lv() !== 'off' && !document.hidden && !!q && !q.hidden && !q.classList.contains('fever');
  if (f === on) return;
  on = f; document.body.classList.toggle('f5on', f);
  if (f) { size(); last = 0; lastDraw = 0; draw(performance.now()); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
}
setInterval(check, 200); document.addEventListener('visibilitychange', check);
/* フィーバーの 始まり・終わり、クイズの 表示を すぐ 反映（前の 背景が 一瞬 見えないように） */
var qz = document.getElementById('quiz');
if (qz && window.MutationObserver) new MutationObserver(check).observe(qz, { attributes: true, attributeFilter: ['class', 'hidden'] });
check();

document.addEventListener('click', function (e) {
  var ch = e.target.closest && e.target.closest('#quiz .ch'); if (!ch) return;
  setTimeout(function () { if (ch.classList.contains('ok')) bloom = performance.now(); }, 40);
}, true);
})();
