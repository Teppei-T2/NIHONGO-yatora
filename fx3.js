/* にほんごヤトラ 演出その3（v3.5）: ラメの出題パネルと選択カード、クラブ級フィーバー、躍動するヤクまる。
   fx2.js の後に読み込む。index.html からこのファイルの行を消せば元に戻る。
   設定は fx2.js と同じ html[data-fx]（max / low / off）に従う。
   点滅は 1秒に約2回（128BPM）までにしている（光過敏の目安「1秒に3回以下」を守る）。 */
(function () {
'use strict';
var BPM = 128, BEAT = 60000 / BPM;
function lv() { return document.documentElement.dataset.fx || 'max'; }

/* ---------- 見た目（CSS） ---------- */
var HOLO = 'linear-gradient(115deg,#ff3fa4,#ffd23f,#3fffb2,#3fb8ff,#b35bff,#ff3fa4,#ffd23f)';
var STARS = "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><path d='M9 3l1.6 4.4L15 9l-4.4 1.6L9 15l-1.6-4.4L3 9l4.4-1.6z' fill='%23fff'/><path d='M33 25l1.1 3L37 29l-2.9 1L33 33l-1.1-3L29 29l2.9-1z' fill='%23fff6b0'/><circle cx='40' cy='8' r='1.6' fill='%23fff'/><circle cx='22' cy='20' r='1.2' fill='%23ffe3f6'/><circle cx='14' cy='38' r='1.8' fill='%23fff'/><circle cx='44' cy='42' r='1' fill='%23d6f7ff'/><path d='M24 38l.8 2.2L27 41l-2.2.8L24 44l-.8-2.2L21 41l2.2-.8z' fill='%23fff'/></svg>\")";
var GLIT = // ラメ（小さな光の粒を何層も重ねる）
  'radial-gradient(circle at 20% 30%,rgba(255,255,255,.95) 0 1.2px,transparent 2px),' +
  'radial-gradient(circle at 70% 60%,rgba(255,215,80,.9) 0 1.4px,transparent 2.2px),' +
  'radial-gradient(circle at 40% 80%,rgba(255,110,200,.85) 0 1.1px,transparent 2px),' +
  'radial-gradient(circle at 85% 15%,rgba(120,220,255,.9) 0 1.2px,transparent 2px),' +
  'radial-gradient(circle at 10% 70%,rgba(190,140,255,.85) 0 1px,transparent 1.8px)';
var css = [
'@keyframes f3holo{to{background-position:300% 0,0 0}}',
'@keyframes f3glit{0%{background-position:0 0,7px 3px,3px 9px,11px 5px,5px 12px;opacity:.55}50%{opacity:1}100%{background-position:14px 10px,0 13px,12px 0,2px 14px,13px 2px;opacity:.55}}',
'@keyframes f3sweep{0%,55%{transform:translateX(-140%) skewX(-18deg)}100%{transform:translateX(160%) skewX(-18deg)}}',
'@keyframes f3hue{to{filter:hue-rotate(360deg)}}',
'@keyframes f3beat{0%{transform:scale(1.035)}35%{transform:scale(1)}}',
'@keyframes f3neon{0%,100%{box-shadow:0 0 18px #ff3fa4,0 0 42px #b35bff,inset 0 0 18px rgba(255,63,164,.5)}50%{box-shadow:0 0 26px #3fffb2,0 0 60px #3fb8ff,inset 0 0 22px rgba(63,184,255,.55)}}',
'@keyframes f3marq{to{transform:translateX(-50%)}}',
/* 平常時: いままでのフィーバーの派手さを、ふだんの状態にする */
'html:not([data-fx=off]) #quiz:not(.fever){background:linear-gradient(120deg,#ff8cc6,#ffe07a,#7dfcb8,#8fc4ff,#c9a2ff,#ff8cc6);background-size:400% 400%;animation:rain 7s linear infinite}',
'html:not([data-fx=off]) #quiz>.qtop,html:not([data-fx=off]) #quiz>.tbar,html:not([data-fx=off]) #quiz>.qmain{position:relative;z-index:1}',
/* 出題パネル・選択カード（v3.6）: 白をなくして宝石色に。動きは transform と opacity だけ（GPUで軽い） */
'@keyframes f3drift{to{transform:translate(48px,48px)}}',
'@keyframes f3twk{0%,100%{opacity:.35}50%{opacity:1}}',
'@keyframes f3glow{0%,100%{opacity:.35}50%{opacity:.95}}',
'html:not([data-fx=off]) #quiz .qcard{position:relative;isolation:isolate;overflow:hidden;border:6px solid transparent;' +
  'background:linear-gradient(180deg,rgba(255,255,255,.45),rgba(255,255,255,0) 38%) padding-box,linear-gradient(135deg,#ff9fd6 0%,#ffd86b 34%,#8ff0cf 66%,#a9b8ff 100%) padding-box,' + HOLO + ' border-box;' +
  'box-shadow:0 8px 0 #22184a,0 0 28px rgba(255,80,190,.6),0 0 70px rgba(80,180,255,.4),inset 0 0 0 3px rgba(255,255,255,.55),inset 0 -14px 26px rgba(120,40,200,.28)}',
'html:not([data-fx=off]) #quiz .qcard::before{content:"";position:absolute;inset:-48px;z-index:-1;pointer-events:none;background:' + STARS + ';background-size:48px 48px;will-change:transform,opacity;animation:f3drift 3.2s linear infinite,f3twk 1.4s ease-in-out infinite}',
'html:not([data-fx=off]) #quiz .qcard::after{content:"";position:absolute;top:-20%;bottom:-20%;left:0;width:42%;z-index:2;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);will-change:transform;animation:f3sweep 2.6s ease-in-out infinite}',
'html:not([data-fx=off]) #quiz .ch{position:relative;isolation:isolate;overflow:hidden}',
'html:not([data-fx=off]) #quiz .ch:not(.ok):not(.ng){color:#fff;border:3px solid rgba(255,255,255,.9);text-shadow:0 2px 0 rgba(40,0,60,.55),0 0 8px rgba(40,0,60,.35);' +
  'box-shadow:0 6px 0 #22184a,0 0 18px rgba(255,80,190,.55),inset 0 3px 0 rgba(255,255,255,.45),inset 0 -8px 16px rgba(30,0,60,.3);' +
  'background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,0) 46%),linear-gradient(145deg,#ff2e93,#ff7a3d)}',
'html:not([data-fx=off]) #quiz .ch:not(.ok):not(.ng):nth-child(2){background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,0) 46%),linear-gradient(145deg,#7b2cff,#2f8bff);box-shadow:0 6px 0 #22184a,0 0 18px rgba(120,80,255,.6),inset 0 3px 0 rgba(255,255,255,.45),inset 0 -8px 16px rgba(30,0,60,.3)}',
'html:not([data-fx=off]) #quiz .ch:not(.ok):not(.ng):nth-child(3){background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,0) 46%),linear-gradient(145deg,#00a884,#00c2ff);box-shadow:0 6px 0 #22184a,0 0 18px rgba(0,210,200,.6),inset 0 3px 0 rgba(255,255,255,.45),inset 0 -8px 16px rgba(30,0,60,.3)}',
'html:not([data-fx=off]) #quiz .ch:not(.ok):not(.ng):nth-child(4){background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,0) 46%),linear-gradient(145deg,#ff8a00,#e8005c);box-shadow:0 6px 0 #22184a,0 0 18px rgba(255,150,0,.6),inset 0 3px 0 rgba(255,255,255,.45),inset 0 -8px 16px rgba(30,0,60,.3)}',
'html:not([data-fx=off]) #quiz .ch:not(.ok):not(.ng) .en,html:not([data-fx=off]) #quiz .ch:not(.ok):not(.ng) *{color:#fff}',
'html:not([data-fx=off]) #quiz .ch::before{content:"";position:absolute;inset:-48px;z-index:-1;pointer-events:none;background:' + STARS + ';background-size:48px 48px;will-change:transform,opacity;animation:f3drift 2.6s linear infinite,f3twk 1.1s ease-in-out infinite}',
'html:not([data-fx=off]) #quiz .ch:nth-child(2)::before{animation-delay:-.7s,-.3s}html:not([data-fx=off]) #quiz .ch:nth-child(3)::before{animation-delay:-1.4s,-.6s}html:not([data-fx=off]) #quiz .ch:nth-child(4)::before{animation-delay:-2s,-.9s}',
'html:not([data-fx=off]) #quiz .ch::after{content:"";position:absolute;top:-30%;bottom:-30%;left:0;width:45%;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent);will-change:transform;animation:f3sweep 2.4s ease-in-out infinite}',
'html:not([data-fx=off]) #quiz .ch:nth-child(2)::after{animation-delay:.3s}html:not([data-fx=off]) #quiz .ch:nth-child(3)::after{animation-delay:.6s}html:not([data-fx=off]) #quiz .ch:nth-child(4)::after{animation-delay:.9s}',
'html:not([data-fx=off]) #quiz .ch:disabled:not(.ok):not(.ng){filter:saturate(.55) brightness(.9)}',
'html:not([data-fx=off]) #quiz .chip{border:3px solid #fff;color:#22184a;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0) 50%),linear-gradient(145deg,#fff06a,#ffb020);box-shadow:0 5px 0 #22184a,0 0 12px rgba(255,190,0,.6)}',
'html:not([data-fx=off]) #quiz .ch.ok{box-shadow:0 6px 0 var(--greenD),0 0 30px #3fffb2,0 0 70px #ffd23f}',
'html[data-fx=low] #quiz .qcard::before,html[data-fx=low] #quiz .ch::before{animation:none;opacity:.6}',
/* フィーバー: クラブの最高潮 */
'html:not([data-fx=off]) #quiz.fever{background:radial-gradient(circle at 50% 28%,#4a0f8f 0%,#1a0640 45%,#07000f 100%);animation:none}',
'html:not([data-fx=off]) #quiz.fever .qcard{animation:f3holo 1.2s linear infinite,f3neon .94s ease-in-out infinite;border-width:6px}',
'html:not([data-fx=off]) #quiz.fever .ch:not(.ok):not(.ng){animation:f3holo 1s linear infinite,f3neon .94s ease-in-out infinite}',
'html[data-fx=max] #quiz.fever .qcard.f3b,html[data-fx=max] #quiz.fever .chs.f3b{animation:f3holo 1.2s linear infinite,f3neon .94s ease-in-out infinite,f3beat .45s ease-out}',
'html:not([data-fx=off]) #quiz.fever .qtop .pill,html:not([data-fx=off]) #quiz.fever .prog{box-shadow:0 0 14px #ff3fa4,0 0 30px #3fb8ff}',
'#f3club{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:none}',
'#f3edge{position:fixed;inset:0;z-index:14;pointer-events:none;display:none;box-shadow:inset 0 0 34px 8px rgba(255,63,164,.8),inset 0 0 70px 14px rgba(63,184,255,.35);animation:f3hue 2s linear infinite}',
'#f3marq{position:fixed;left:0;right:0;bottom:calc(6px + env(safe-area-inset-bottom,0px));z-index:14;pointer-events:none;display:none;overflow:hidden;white-space:nowrap;font-weight:900;font-size:19px;letter-spacing:.08em;color:#fff;' +
  'text-shadow:0 0 8px #ff3fa4,0 0 18px #ff3fa4,0 0 30px #b35bff;opacity:.9}',
'#f3marq span{display:inline-block;animation:f3marq 6s linear infinite}',
'body.f3on #f3club,body.f3on #f3edge,body.f3on #f3marq{display:block}',
'html[data-fx=low] #f3edge{animation:none}',
/* ヤクまる: もっと躍動的に */
'@keyframes f3dance{0%{transform:translateY(0) rotate(0) scale(1,1)}15%{transform:translateY(2px) scale(1.12,.86)}40%{transform:translateY(-22px) rotate(-10deg) scale(.94,1.08)}55%{transform:translateY(-26px) rotate(8deg) scale(.96,1.06)}80%{transform:translateY(0) scale(1.1,.9)}100%{transform:translateY(0) rotate(0) scale(1,1)}}',
'@keyframes f3run{0%{transform:translateY(0) rotate(-6deg) scale(1.08,.92)}50%{transform:translateY(-24px) rotate(9deg) scale(.95,1.07)}100%{transform:translateY(0) rotate(-6deg) scale(1.08,.92)}}',
'@keyframes f3flip{0%{transform:translateY(0) rotate(0)}20%{transform:translateY(4px) scale(1.15,.82)}60%{transform:translateY(-58px) rotate(-200deg) scale(1)}85%{transform:translateY(-10px) rotate(-360deg)}100%{transform:translateY(0) rotate(-360deg) scale(1.1,.9)}}',
/* フィーバー中: ベーシストのように跳ねて頭を振る（大きく開脚ジャンプ→着地→ヘッドバング） */
'@keyframes f3bass{0%{transform:translateY(0) rotate(0) scale(1.12,.86)}25%{transform:translateY(-46px) rotate(-18deg) scale(.92,1.12)}45%{transform:translateY(-52px) rotate(16deg) scale(1.05,1)}65%{transform:translateY(0) rotate(0) scale(1.18,.8)}75%{transform:translateY(-6px) rotate(-14deg)}85%{transform:translateY(0) rotate(14deg)}100%{transform:translateY(0) rotate(0) scale(1.12,.86)}}',
'html:not([data-fx=off]) .masc{transform-origin:50% 90%;animation:f3dance 1.1s cubic-bezier(.3,1.4,.5,1) infinite}',
'html:not([data-fx=off]) .qscene .runner>div{transform-origin:50% 90%;animation:f3run .36s ease-in-out infinite}',
'html:not([data-fx=off]) .qscene .runner.f3flip>div,html:not([data-fx=off]) #qm.f3flip .masc{animation:f3flip .8s cubic-bezier(.3,1.3,.5,1)}',
'html:not([data-fx=off]) #quiz.fever .masc,html:not([data-fx=off]) #quiz.fever .qscene .runner>div{animation:f3bass .94s cubic-bezier(.3,1.4,.5,1) infinite;filter:drop-shadow(0 0 10px #ff3fa4) drop-shadow(0 0 22px #3fb8ff)}',
'html:not([data-fx=off]) #quiz.fever .qscene .runner.f3flip>div,html:not([data-fx=off]) #quiz.fever #qm.f3flip .masc{animation:f3flip .8s cubic-bezier(.3,1.3,.5,1)}',
'html[data-fx=low] .masc{animation-duration:2s}',
'@media (prefers-reduced-motion:reduce){html:not([data-fx=max]) .masc,html:not([data-fx=max]) .qscene .runner>div{animation:none}}'
].join('\n');
var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

/* ---------- クラブ（フィーバー時のレーザー・スポット・ミラーボール・紙吹雪・ストロボ） ---------- */
var cv = document.createElement('canvas'); cv.id = 'f3club';
var edge = document.createElement('div'); edge.id = 'f3edge';
var mq = document.createElement('div'); mq.id = 'f3marq';
var mtxt = 'FEVER ×2 ★ フィーバー ★ ज्वरो! ★ PARTY TIME ★ ';
mq.innerHTML = '<span>' + mtxt + mtxt + mtxt + mtxt + '</span>';
document.body.appendChild(cv); document.body.appendChild(edge); document.body.appendChild(mq);
var cx = cv.getContext('2d'), W = 0, H = 0, DPR = Math.min(devicePixelRatio || 1, 1.5);
function size() { DPR = Math.min(devicePixelRatio || 1, lv() === 'max' ? 1.5 : 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
addEventListener('resize', size); size();

var lastDraw = 0, conf = [], dots = [], on = false, t0 = 0, lastBeat = -1, raf = 0;
for (var i = 0; i < 70; i++) dots.push({ a: Math.random() * 6.28, r: .2 + Math.random() * .9, s: .6 + Math.random() * 1.8, y: Math.random() });
var COLS = ['#ff3fa4', '#ffd23f', '#3fffb2', '#3fb8ff', '#b35bff', '#ffffff'];
function burst(n) {
  for (var i = 0; i < n; i++) conf.push({ x: Math.random() * W, y: -20 - Math.random() * 80, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, w: 6 + Math.random() * 7, h: 3 + Math.random() * 5, c: COLS[i % COLS.length] });
  if (conf.length > 260) conf.splice(0, conf.length - 260);
}
function beam(x, y, ang, len, col, wide) {
  var ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
  cx.strokeStyle = col; cx.globalAlpha = .16; cx.lineWidth = wide; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(ex, ey); cx.stroke();
  cx.globalAlpha = .9; cx.lineWidth = 2.2; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(ex, ey); cx.stroke();
}
function frame(now) {
  if (!on) return;
  raf = requestAnimationFrame(frame);
  var t = (now - t0) / 1000, L = lv(), max = L === 'max';
  var b = (now - t0) / BEAT, bi = Math.floor(b), ph = b - bi;
  if (bi !== lastBeat) {
    lastBeat = bi;
    if (max) { var q = document.querySelector('#quiz.fever .qcard'), c = document.querySelector('#quiz.fever .chs');
      [q, c].forEach(function (e) { if (e) { e.classList.remove('f3b'); void e.offsetWidth; e.classList.add('f3b'); } }); }
    if (bi % 4 === 0) burst(max ? 60 : 20);
  }
  cx.clearRect(0, 0, W, H);
  cx.globalCompositeOperation = 'lighter';
  var len = Math.hypot(W, H) * 1.2;
  /* スポットライト（上から回る光の円すい） */
  for (var s = 0; s < (max ? 4 : 2); s++) {
    var sx = W * (.15 + s * .25), a = Math.PI / 2 + Math.sin(t * (.9 + s * .2) + s * 1.7) * .7, hue = (t * 70 + s * 90) % 360;
    var g = cx.createRadialGradient(sx, -10, 0, sx, -10, H * 1.1);
    g.addColorStop(0, 'hsla(' + hue + ',100%,70%,.55)'); g.addColorStop(1, 'hsla(' + hue + ',100%,50%,0)');
    cx.fillStyle = g; cx.globalAlpha = 1; cx.beginPath(); cx.moveTo(sx, -10);
    cx.lineTo(sx + Math.cos(a - .16) * len, -10 + Math.sin(a - .16) * len); cx.lineTo(sx + Math.cos(a + .16) * len, -10 + Math.sin(a + .16) * len); cx.closePath(); cx.fill();
  }
  /* レーザー（四隅と上から扇のように振る） */
  var src = [[0, 0, .2, 1.3], [W, 0, Math.PI - 1.3, Math.PI - .2], [W / 2, -4, .5, Math.PI - .5], [0, H * .62, -.9, .1], [W, H * .62, Math.PI - .1, Math.PI + .9]];
  var nb = max ? 6 : 3;
  for (var k = 0; k < src.length; k++) {
    var S = src[k];
    for (var j = 0; j < nb; j++) {
      var u = (Math.sin(t * (1.3 + k * .17) + j * .9 + k) + 1) / 2;
      beam(S[0], S[1], S[2] + (S[3] - S[2]) * u, len, 'hsl(' + ((t * 120 + j * 45 + k * 70) % 360) + ',100%,62%)', 12);
    }
  }
  /* ミラーボールの光の粒 */
  for (var d = 0; d < dots.length; d++) {
    var D = dots[d], aa = D.a + t * .35 * D.s, x = W / 2 + Math.cos(aa) * W * .6 * D.r, y = H * (.08 + .8 * D.y) + Math.sin(aa * 1.3) * 18;
    var tw = (Math.sin(t * 6 * D.s + d) + 1) / 2; cx.globalAlpha = .35 + tw * .65; cx.fillStyle = COLS[d % COLS.length];
    cx.beginPath(); cx.arc(x, y, 1.4 + tw * 2.6, 0, 6.28); cx.fill();
  }
  /* ビートの輪 */
  cx.globalAlpha = (1 - ph) * .7; cx.strokeStyle = 'hsl(' + ((bi * 67) % 360) + ',100%,65%)'; cx.lineWidth = 6 * (1 - ph) + 1;
  cx.beginPath(); cx.arc(W / 2, H * .42, 40 + ph * Math.max(W, H) * .7, 0, 6.28); cx.stroke();
  /* ストロボ（ビートの頭だけ。1秒に約2回） */
  if (max && ph < .12) { cx.globalAlpha = .22 * (1 - ph / .12); cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); }
  /* 紙吹雪 */
  cx.globalCompositeOperation = 'source-over';
  for (var p = conf.length - 1; p >= 0; p--) {
    var P = conf[p]; P.x += P.vx; P.y += P.vy; P.vy += .05; P.r += P.vr;
    if (P.y > H + 20) { conf.splice(p, 1); continue; }
    cx.globalAlpha = 1; cx.fillStyle = P.c; cx.save(); cx.translate(P.x, P.y); cx.rotate(P.r); cx.scale(1, Math.abs(Math.cos(P.r * 2)) + .2); cx.fillRect(-P.w / 2, -P.h / 2, P.w, P.h); cx.restore();
  }
  cx.globalAlpha = 1;
}
function check() {
  var f = lv() !== 'off' && !!document.querySelector('#quiz.fever:not([hidden])');
  if (f === on) return;
  on = f; document.body.classList.toggle('f3on', f);
  if (f) { size(); t0 = performance.now(); lastBeat = -1; conf.length = 0; burst(lv() === 'max' ? 120 : 30); raf = requestAnimationFrame(frame); }
  else { cancelAnimationFrame(raf); cx.clearRect(0, 0, W, H); }
}
setInterval(check, 200);

/* ---------- ヤクまる: 正解で宙返り、ときどき気まぐれに宙返り ---------- */
function flip(el) { if (!el || lv() === 'off') return; el.classList.remove('f3flip'); void el.offsetWidth; el.classList.add('f3flip'); setTimeout(function () { el.classList.remove('f3flip'); }, 850); }
document.addEventListener('click', function (e) {
  var ch = e.target.closest && e.target.closest('#quiz .ch'); if (!ch) return;
  setTimeout(function () { if (ch.classList.contains('ok')) { flip(document.querySelector('#qm')); flip(document.querySelector('.qscene .runner')); } }, 40);
}, true);
setInterval(function () { if (lv() === 'max' && Math.random() < .35) flip(document.querySelector('.qscene .runner')); }, 2600);
})();
