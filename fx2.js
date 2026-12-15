/* 派手さと動き（v3.2）。
   1) タップした場所に光の輪とキラキラ  2) ボタンがぷるんと弾む
   3) 背景に花びら・旗・星がゆっくり動く  4) 画面を開くとカードが順にポンと出る
   5) クイズの下の空いた所に、ヤクまるが山を走る「すすみぐあい」の景色
   6) 記録タブの設定で「MAX / ふつう / OFF」を選べる（低スペックの端末や酔いやすい人のため）
   このファイルを読み込まなければ、もとの見た目に戻る。 */
(function () {
'use strict';
var KEY = 'yatra_fx';
function rm() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
var AKEY = 'yatra_fx_auto'; // 自分で 選んでいない人の「おまかせ」の結果（v5.40）
var LV = null; try { LV = localStorage.getItem(KEY); } catch (e) {}
var PICKED = LV === 'max' || LV === 'low' || LV === 'off';
/* 自分で 選んでいなければ おまかせ: 古い・遅い スマホ（app.js の Y_LOWEND）や 前に 遅いと 分かった スマホは「ふつう（軽い）」 */
if (!PICKED) { var AUTO = null; try { AUTO = localStorage.getItem(AKEY); } catch (e) {} LV = (rm() || AUTO === 'low' || window.Y_LOWEND) ? 'low' : 'max'; }
// ボードを 開いているあいだは 演出なし（v5.23）
function bdOn() { return document.documentElement.classList.contains('bdlock'); }
function setLv(v) { LV = v; PICKED = true; try { localStorage.setItem(KEY, v); } catch (e) {} applyLv(); }
/* html.lowfx: 「ふつう」「OFF」のしるし（ボード中に data-fx が off に なっても 残る） */
function applyLv() { var h = document.documentElement; h.dataset.fx = LV; h.classList.toggle('lowfx', LV !== 'max'); if (typeof bc !== 'undefined' && bc) { bsize(); tsize(); bgReset(); } }
document.documentElement.dataset.fx = LV; document.documentElement.classList.toggle('lowfx', LV !== 'max');
var PAL = ['#ff5fa8', '#ffc82e', '#2f6bff', '#1fc46b', '#8f5bff', '#ff8a1f', '#00d2ff', '#ff4757'];
function pk(a) { return a[Math.floor(Math.random() * a.length)]; }

/* ---------- 見た目（CSS） ---------- */
var css = [
'#fxbg{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}',
'#fxtap{position:fixed;inset:0;width:100%;height:100%;z-index:61;pointer-events:none}',
/* タイルを光がなでる */
'html:not([data-fx=off]) .mode::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%);transform:translateX(-130%);animation:fxshine 5s ease-in-out infinite;pointer-events:none}',
'html:not([data-fx=off]) .mode:nth-child(2n)::after{animation-delay:.6s}html:not([data-fx=off]) .mode:nth-child(3n)::after{animation-delay:1.2s}html:not([data-fx=off]) .mode:nth-child(4n)::after{animation-delay:1.8s}',
'@keyframes fxshine{0%,55%{transform:translateX(-130%)}85%,100%{transform:translateX(130%)}}',
/* タイルの絵がふわふわ */
'html[data-fx=max] .mode img{animation:fxbob 2.6s ease-in-out infinite}html[data-fx=max] .mode:nth-child(2n) img{animation-delay:-.9s}html[data-fx=max] .mode:nth-child(3n) img{animation-delay:-1.7s}',
'@keyframes fxbob{0%,100%{translate:0 0;rotate:0deg}50%{translate:0 -7px;rotate:-6deg}}',
/* 下のタブ: えらんだ絵がはねる */
'html:not([data-fx=off]) .nav button.on img{animation:fxhop .9s ease-in-out infinite}',
'@keyframes fxhop{0%,100%{translate:0 0}40%{translate:0 -5px}60%{translate:0 0}75%{translate:0 -2px}}',
/* カードのふちがきらっ */
'html[data-fx=max] #view .card{position:relative}',
/* クイズの景色 */
'#quiz>.qtop,#quiz>.tbar,#quiz>.qmain{position:relative;z-index:1}',
'.qscene{position:fixed;left:0;right:0;bottom:0;height:170px;z-index:0;pointer-events:none;overflow:hidden}',
'html[data-fx=off] .qscene{display:none}',
'.qscene svg.far{position:absolute;left:0;bottom:44px;width:100%;height:120px}',
'.qscene .hills{position:absolute;left:0;bottom:30px;width:200%;height:70px;animation:fxscroll 18s linear infinite}',
'.qscene .ground{position:absolute;left:0;right:0;bottom:0;height:40px;background:linear-gradient(#7ad35a,#4fae3f);border-top:4px solid #5cc04a}',
'.qscene .road{position:absolute;left:4%;right:4%;bottom:14px;height:10px;border-radius:9px;background:repeating-linear-gradient(90deg,#fff6d0 0 18px,transparent 18px 30px);opacity:.9}',
'.qscene .trail{position:absolute;left:4%;bottom:14px;height:10px;border-radius:9px;background:linear-gradient(90deg,#ffc82e,#ff5fa8,#8f5bff);box-shadow:0 0 12px #ffc82e;transition:width .6s cubic-bezier(.3,1.4,.5,1)}',
'.qscene .goal{position:absolute;right:3%;bottom:18px;width:54px;height:54px;animation:fxbob 2s ease-in-out infinite}',
'.qscene .runner{position:absolute;bottom:16px;width:76px;height:76px;margin-left:-38px;transition:left .7s cubic-bezier(.3,1.5,.5,1)}',
'.qscene .runner>div{width:100%;height:100%;animation:fxrun .45s ease-in-out infinite alternate}',
'.qscene .runner svg{width:100%;height:100%}',
'.qscene .runner.jump>div{animation:fxjump .6s cubic-bezier(.3,1.6,.5,1)}',
'.qscene .runner.sad>div{animation:fxsad .5s}',
'@keyframes fxrun{from{translate:0 0;rotate:-4deg}to{translate:0 -6px;rotate:4deg}}',
'@keyframes fxjump{0%{translate:0 0;scale:1}35%{translate:0 -60px;scale:1.15;rotate:-20deg}70%{translate:0 0;scale:1.1 .9}100%{translate:0 0;scale:1}}',
'@keyframes fxsad{0%,100%{translate:0 0}20%{translate:-8px 0}40%{translate:8px 0}60%{translate:-6px 0}80%{translate:6px 0}}',
'@keyframes fxscroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
'.qscene .meter{position:absolute;left:12px;top:10px;font-weight:900;font-size:15px;color:#fff;background:rgba(34,24,74,.55);border-radius:99px;padding:2px 12px;backdrop-filter:blur(2px)}',
'.qscene .cmb{position:absolute;right:14px;top:4px;font-weight:900;font-size:34px;color:#fff;-webkit-text-stroke:2px #22184a;text-shadow:0 4px 0 #22184a;display:flex;align-items:center;gap:2px}',
'.qscene .cmb img{width:40px;height:40px;animation:fxflame .5s ease-in-out infinite alternate}',
'.qscene .cmb.pop{animation:fxpop .45s cubic-bezier(.3,1.8,.5,1)}',
'@keyframes fxflame{from{scale:1;rotate:-6deg}to{scale:1.2;rotate:6deg}}',
'@keyframes fxpop{0%{scale:.4}60%{scale:1.4}100%{scale:1}}',
'#quiz.fever .qscene .ground{background:linear-gradient(90deg,#ff5fa8,#ffc82e,#1fc46b,#2f6bff,#8f5bff);background-size:300% 100%;animation:rain 2s linear infinite}',
/* ===== 光ドバドバ（v3.3） ===== */
/* 山の地図: 太陽から回る光の筋・まぶしい光のふくらみ・ゆっくり流れる光 */
'#mtn{isolation:isolate}',
'html:not([data-fx=off]) #mtn::before{content:"";position:absolute;left:12%;top:19%;width:260%;aspect-ratio:1;translate:-50% -50%;z-index:2;pointer-events:none;background:repeating-conic-gradient(rgba(255,244,190,.38) 0 3deg,transparent 3deg 11deg,rgba(255,220,140,.22) 11deg 13deg,transparent 13deg 20deg);-webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,.6) 22%,transparent 48%);mask:radial-gradient(circle,#000 0,rgba(0,0,0,.6) 22%,transparent 48%);mix-blend-mode:screen;animation:fxspin 60s linear infinite}',
'html:not([data-fx=off]) #mtn::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(circle at 12% 19%,rgba(255,255,240,.95) 0,rgba(255,226,140,.55) 9%,rgba(255,190,90,.18) 26%,transparent 46%),radial-gradient(circle at 46% 46%,rgba(140,255,200,.18) 0,transparent 5%),radial-gradient(circle at 63% 63%,rgba(150,170,255,.16) 0,transparent 9%),linear-gradient(105deg,transparent 40%,rgba(255,250,220,.4) 50%,transparent 60%);background-size:100% 100%,100% 100%,100% 100%,250% 100%;background-repeat:no-repeat;animation:fxsun 4s ease-in-out infinite,fxsweep 7s linear infinite}',
'@keyframes fxspin{to{rotate:360deg}}',
'@keyframes fxsun{0%,100%{opacity:.85}50%{opacity:1}}',
'@keyframes fxsweep{0%{background-position:0 0,0 0,0 0,160% 0}100%{background-position:0 0,0 0,0 0,-60% 0}}',
/* 学習モードのタイル: つやつや・指を追う光・3Dで傾く・光るふち・キラ星 */
'html:not([data-fx=off]) .mode{transform:perspective(600px) rotateX(var(--ry,0deg)) rotateY(var(--rx,0deg));transition:transform .18s ease-out;will-change:transform}',
'html:not([data-fx=off]) .mode:active{transform:perspective(600px) rotateX(var(--ry,0deg)) rotateY(var(--rx,0deg)) translateY(5px) scale(.97)}',
'html:not([data-fx=off]) .mode::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;background:radial-gradient(circle at var(--mx,30%) var(--my,20%),rgba(255,255,255,.55) 0,rgba(255,255,255,.12) 22%,transparent 45%),linear-gradient(180deg,rgba(255,255,255,.42) 0,rgba(255,255,255,.08) 38%,transparent 52%,rgba(0,0,0,.12) 100%);box-shadow:inset 0 0 0 2px rgba(255,255,255,.55),inset 0 0 18px rgba(255,255,255,.35)}',
'html[data-fx=max] .mode{animation:fxtile 3.2s ease-in-out infinite}html[data-fx=max] .mode:nth-child(2n){animation-delay:-1.1s}html[data-fx=max] .mode:nth-child(3n){animation-delay:-2.2s}',
'@keyframes fxtile{0%,100%{filter:brightness(1) saturate(1.1) drop-shadow(0 0 0 rgba(255,230,120,0))}50%{filter:brightness(1.12) saturate(1.35) drop-shadow(0 0 12px rgba(255,236,140,.85))}}',
'.mode .fxsp{position:absolute;width:14px;height:14px;pointer-events:none;z-index:1;background:radial-gradient(circle,#fff 0,#fff 18%,transparent 20%),conic-gradient(from 45deg,transparent 0 10%,#fff 12%,transparent 14% 35%,#fff 37%,transparent 39% 60%,#fff 62%,transparent 64% 85%,#fff 87%,transparent 89%);-webkit-mask:radial-gradient(circle,#000 30%,transparent 72%);mask:radial-gradient(circle,#000 30%,transparent 72%);animation:fxtw 1.8s ease-in-out infinite;filter:drop-shadow(0 0 4px #fff)}',
'html:not([data-fx=max]) .mode .fxsp{display:none}',
'@keyframes fxtw{0%,100%{opacity:0;scale:.2;rotate:0deg}50%{opacity:1;scale:1.2;rotate:90deg}}',
'.mode b,.mode .sub{z-index:1}',
'html[data-fx=max] .mode b{text-shadow:0 2px 0 rgba(0,0,0,.25),0 0 12px rgba(255,255,255,.75)}',
/* カード（ウィンドウ）: あたたかい光のふち */
'html[data-fx=max] #view .card{animation:fxcard 4.5s ease-in-out infinite}',
'@keyframes fxcard{0%,100%{box-shadow:0 6px 0 var(--line),0 0 0 rgba(255,190,40,0)}50%{box-shadow:0 6px 0 var(--line),0 0 24px rgba(255,190,40,.55)}}',
/* 弾むアニメ用 */
'.fxj{animation:fxjelly .5s cubic-bezier(.3,1.6,.5,1)!important}',
'@keyframes fxjelly{0%{scale:1 1}30%{scale:1.1 .9}55%{scale:.94 1.06}75%{scale:1.03 .97}100%{scale:1 1}}',
'@media (max-height:640px){.qscene{height:120px}.qscene .runner{width:56px;height:56px;margin-left:-28px}.qscene svg.far{height:80px}}',
/* ===== 軽いモード（ふつう・OFF / v5.40）: 広い面を 毎コマ 描き直す 動き（背景の 色流れ・虹のふち・光るかげ・SVG の 動き）を 止めて 静止画に する。
   形が 動く だけの 軽い 動き（ぴょんぴょん・ふわふわ）は 残す。 */
'html.lowfx body[data-r=home]{animation:none!important}',
'html.lowfx body[data-r=home]::before{animation:none!important;will-change:auto!important}',
'html.lowfx body[data-r=home] #view .card,html.lowfx body[data-r=home] .bubble,html.lowfx body[data-r=home] .fig{animation:none!important}',
'html.lowfx #mtn::before,html.lowfx #mtn::after,html.lowfx #mtn svg *{animation:none!important}',
'html.lowfx #quiz,html.lowfx #quiz .qscene .ground{animation:none!important}',
'html.lowfx #quiz.fever .qcard,html.lowfx #quiz.fever .ch:not(.ok):not(.ng),html.lowfx #quiz.fever .chs,html.lowfx #f3edge{animation:none!important}',
'html.lowfx .yc[class*="yR-"],html.lowfx .dexbar div{animation:none!important}',
'html.lowfx #bd .sq.pk{animation:none!important;box-shadow:0 0 12px 3px #ffd23f}',
'html.lowfx #bd .pl .crs,html.lowfx #bdo .pl .crs{animation:none!important;box-shadow:0 0 6px #d6249f}'
].join('\n');
var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

/* ---------- タップのキラキラ（いちばん上の canvas） ---------- */
var tc = document.createElement('canvas'); tc.id = 'fxtap'; document.body.appendChild(tc);
var tx = tc.getContext('2d'), TP = [], traf = 0, DPR = Math.min(2, window.devicePixelRatio || 1);
/* 軽いモードでは キャンバスを 細かさ 1倍で 描く（描く 点の数が 1/4 になる。見た目は ほぼ 同じ） */
function dpr() { return LV === 'max' ? DPR : 1; }
function tsize() { var d = dpr(); tc.width = innerWidth * d; tc.height = innerHeight * d; tx.setTransform(d, 0, 0, d, 0, 0); }
tsize(); addEventListener('resize', tsize);
function star4(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); }
function tapAt(x, y, big, col) {
  if (LV === 'off' || bdOn()) return;
  var n = LV === 'max' ? (big ? 26 : 12) : (big ? 10 : 4);
  TP.push({ k: 'ring', x: x, y: y, r: 6, vr: big ? 9 : 5, life: 26, max: 26, c: col || pk(PAL), w: big ? 7 : 4 });
  if (LV === 'max') TP.push({ k: 'ring', x: x, y: y, r: 2, vr: big ? 5 : 3, life: 30, max: 30, c: '#ffffff', w: 3 });
  for (var i = 0; i < n; i++) {
    var a = Math.random() * Math.PI * 2, s = (big ? 7 : 4) * (.5 + Math.random());
    TP.push({ k: Math.random() < .6 ? 'star' : 'dot', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: (big ? 8 : 5) * (.6 + Math.random() * .7), life: 30 + Math.random() * 20, max: 50, c: col && Math.random() < .5 ? col : pk(PAL), sp: (Math.random() - .5) * .4, a: 0 });
  }
  if (TP.length > 400) TP.splice(0, TP.length - 400);
  if (!traf) traf = requestAnimationFrame(tloop);
}
function tloop() {
  tx.clearRect(0, 0, innerWidth, innerHeight);
  TP = TP.filter(function (p) { return p.life-- > 0; });
  for (var i = 0; i < TP.length; i++) {
    var p = TP[i], al = Math.max(0, p.life / p.max);
    tx.globalAlpha = al;
    if (p.k === 'ring') { p.r += p.vr; p.vr *= .9; tx.strokeStyle = p.c; tx.lineWidth = p.w * al + .5; tx.beginPath(); tx.arc(p.x, p.y, p.r, 0, 6.283); tx.stroke(); }
    else { p.x += p.vx; p.y += p.vy; p.vx *= .92; p.vy = p.vy * .92 + .08; p.a += p.sp; tx.fillStyle = p.c;
      if (p.k === 'star') { tx.save(); tx.translate(p.x, p.y); tx.rotate(p.a); star4(tx, 0, 0, p.r * (.5 + al * .5)); tx.restore(); }
      else { tx.beginPath(); tx.arc(p.x, p.y, p.r * .45 * al + .5, 0, 6.283); tx.fill(); } }
  }
  tx.globalAlpha = 1;
  traf = TP.length ? requestAnimationFrame(tloop) : 0;
  if (!traf) tx.clearRect(0, 0, innerWidth, innerHeight);
}
var TAPSEL = 'button,.mode,.ch,.chip,.lvt,.gi,.pill,a,[data-r],[data-m],[data-g],[data-i],[data-say],[data-seq],input[type=submit]';
document.addEventListener('pointerdown', function (e) {
  if (LV === 'off' || bdOn()) return;
  // 入力欄（検索・なまえ など）を さわった 時は キラキラを 出さない（v5.63）
  if (e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"]')) return;
  var el = e.target && e.target.closest ? e.target.closest(TAPSEL) : null;
  tapAt(e.clientX, e.clientY, !!el);
}, { capture: true, passive: true });
document.addEventListener('pointerup', function (e) {
  if (LV === 'off' || bdOn()) return;
  var el = e.target && e.target.closest ? e.target.closest(TAPSEL) : null;
  if (!el) return;
  // ボードと デッキ編集では ボタンを ぷにっと 動かさない（画面が 揺れて 見えるため。v5.22）
  if (el.closest('#bd,#bdo,#qsm')) return; // クイズスロットの 台も 動かさない（v5.56）
  if (el.animate && LV === 'max') { try { el.animate([{ scale: '1 1' }, { scale: '1.08 .92' }, { scale: '.95 1.05' }, { scale: '1.02 .98' }, { scale: '1 1' }], { duration: 420, easing: 'ease-out' }); } catch (err) {} }
  // 答えのボタンなら、正解/まちがいで追加の演出
  if (el.classList.contains('ch') || el.hasAttribute('data-q')) {
    var x = e.clientX, y = e.clientY;
    setTimeout(function () {
      if (el.classList.contains('ok')) { tapAt(x, y, true, '#1fc46b'); setTimeout(function () { tapAt(x, y, true, '#ffc82e'); }, 120); }
      else if (el.classList.contains('ng')) { TP.push({ k: 'ring', x: x, y: y, r: 10, vr: 12, life: 22, max: 22, c: '#ff4757', w: 9 }); if (!traf) traf = requestAnimationFrame(tloop); }
    }, 60);
  }
}, { capture: true, passive: true });

/* ---------- 背景（花びら・旗・星・しゃぼん玉） ---------- */
var bc = document.createElement('canvas'); bc.id = 'fxbg'; document.body.insertBefore(bc, document.body.firstChild);
var bx = bc.getContext('2d'), BG = [], bLast = 0;
function bsize() { var d = dpr(); bc.width = innerWidth * d; bc.height = innerHeight * d; bx.setTransform(d, 0, 0, d, 0, 0); }
bsize(); addEventListener('resize', bsize);
var FLAG = ['#2f6bff', '#ffffff', '#ff4757', '#1fc46b', '#ffc82e'];
function bnew(top) {
  var t = Math.random(), W = innerWidth, H = innerHeight;
  if (t < .38) return { k: 'petal', x: Math.random() * W, y: top ? -20 : Math.random() * H, vx: .3 + Math.random() * .5, vy: .5 + Math.random() * .7, r: 5 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - .5) * .06, ph: Math.random() * 6, c: pk(['#ffb3d1', '#ff8fbf', '#ffd1e3']) };
  if (t < .58) return { k: 'flag', x: top ? -30 : Math.random() * W, y: 40 + Math.random() * H * .8, vx: .4 + Math.random() * .5, vy: 0, r: 9 + Math.random() * 6, a: 0, va: 0, ph: Math.random() * 6, c: pk(FLAG) };
  if (t < .8) return { k: 'spark', x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, r: 4 + Math.random() * 6, ph: Math.random() * 6, c: pk(['#ffffff', '#ffe14d', '#ffd1e3', '#bfe3ff']) };
  return { k: 'bub', x: Math.random() * W, y: top ? H + 20 : Math.random() * H, vx: 0, vy: -(.3 + Math.random() * .5), r: 6 + Math.random() * 12, ph: Math.random() * 6, c: pk(['#ffffff', '#cfe9ff', '#ffe3f1']) };
}
function bcount() { return LV === 'max' ? Math.min(40, Math.round(innerWidth * innerHeight / 16000)) : LV === 'low' ? 8 : 0; }
function bgReset() { BG = []; var n = bcount(); for (var i = 0; i < n; i++) BG.push(bnew(false)); if (!n) bx.clearRect(0, 0, innerWidth, innerHeight); }
bgReset();
var bHid = 0;
function bloop(ts) {
  requestAnimationFrame(bloop);
  if (document.hidden || !BG.length) return;
  if (document.querySelector('#quiz:not([hidden])')) { if (!bHid) { bx.clearRect(0, 0, innerWidth, innerHeight); bHid = 1; } return; } bHid = 0; // 出題中は背景に隠れて見えないので描かない
  if (ts - bLast < (LV === 'max' ? 33 : 50)) return; // 30fps で十分（電池にやさしく）。軽いモードは 20fps
  bLast = ts;
  var W = innerWidth, H = innerHeight, fever = !!document.querySelector('#quiz.fever:not([hidden])');
  bx.clearRect(0, 0, W, H);
  for (var i = 0; i < BG.length; i++) {
    var p = BG[i]; p.ph += .05;
    var sp = fever ? 2.2 : 1;
    if (p.k === 'petal') { p.x += (p.vx + Math.sin(p.ph) * .6) * sp; p.y += p.vy * sp; p.a += p.va;
      bx.save(); bx.translate(p.x, p.y); bx.rotate(p.a); bx.scale(1, .55 + .45 * Math.sin(p.ph * 1.3)); bx.globalAlpha = .75; bx.fillStyle = p.c;
      bx.beginPath(); bx.ellipse(0, 0, p.r, p.r * .6, 0, 0, 6.283); bx.fill(); bx.restore(); }
    else if (p.k === 'flag') { p.x += p.vx * sp; var yy = p.y + Math.sin(p.ph) * 8;
      bx.save(); bx.globalAlpha = .55; bx.fillStyle = p.c; bx.strokeStyle = 'rgba(34,24,74,.15)'; bx.lineWidth = 1;
      bx.beginPath(); bx.moveTo(p.x, yy); bx.lineTo(p.x + p.r * 1.6, yy + Math.sin(p.ph * 2) * 3); bx.lineTo(p.x, yy + p.r * 1.3); bx.closePath(); bx.fill(); bx.stroke(); bx.restore(); }
    else if (p.k === 'spark') { var al = (Math.sin(p.ph) + 1) / 2; bx.globalAlpha = al * (fever ? 1 : .8); bx.fillStyle = fever ? pk(PAL) : p.c; star4(bx, p.x, p.y, p.r * (.4 + al * .6)); bx.globalAlpha = 1; }
    else { p.y += p.vy * sp; p.x += Math.sin(p.ph) * .4; bx.globalAlpha = .35; bx.strokeStyle = '#ffffff'; bx.lineWidth = 2; bx.fillStyle = p.c;
      bx.beginPath(); bx.arc(p.x, p.y, p.r, 0, 6.283); bx.fill(); bx.globalAlpha = .7; bx.stroke();
      bx.beginPath(); bx.arc(p.x - p.r * .35, p.y - p.r * .35, p.r * .22, 0, 6.283); bx.fillStyle = '#fff'; bx.fill(); bx.globalAlpha = 1; }
    if (p.y > H + 30 || p.x > W + 40 || p.y < -40 || (p.k === 'spark' && Math.random() < .002)) BG[i] = bnew(true);
  }
  bx.globalAlpha = 1;
}
requestAnimationFrame(bloop);

/* ---------- おまかせ: 動きが カクカクする スマホは 自動で「ふつう（軽い）」へ（v5.40） ----------
   自分で 選んでいない Android だけ。起動の 4秒後から 90コマの 間隔を はかり、
   まんなかの値が 22ミリ秒より 長い（1秒に 45コマ 出ない）なら 軽くして、次からも そうする。 */
if (!PICKED && LV === 'max' && /Android/i.test(navigator.userAgent || '')) setTimeout(function probe() {
  if (PICKED || LV !== 'max') return;
  if (document.hidden || bdOn()) { setTimeout(probe, 3000); return; }
  var ds = [], last = 0;
  function f(t) { if (last) ds.push(t - last); last = t; if (ds.length < 90 && !document.hidden) requestAnimationFrame(f); else done(); }
  function done() {
    if (ds.length < 60 || PICKED) return;
    ds.sort(function (a, b) { return a - b; });
    if (ds[ds.length >> 1] > 22) { LV = 'low'; try { localStorage.setItem(AKEY, 'low'); } catch (e) {} applyLv(); }
  }
  requestAnimationFrame(f);
}, 4000);

/* ---------- 画面を開いたとき、カードが順にポンと出る ---------- */
var lastRoute = null, view = document.getElementById('view');
function popIn() {
  if (LV === 'off' || !view || view.hidden) return;
  var r = window.YT ? YT.route : '';
  if (r === lastRoute) return; lastRoute = r;
  var els = view.querySelectorAll('.wrap > *, .modes > .mode');
  var n = 0;
  for (var i = 0; i < els.length && n < 22; i++) {
    var el = els[i], b = el.getBoundingClientRect();
    if (b.top > innerHeight + 40 || !el.animate) continue;
    try { el.animate([{ opacity: 0, translate: '0 26px', scale: '.94' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: LV === 'max' ? 520 : 300, delay: n * (LV === 'max' ? 55 : 30), easing: 'cubic-bezier(.2,1.35,.4,1)', fill: 'backwards' }); } catch (e) {}
    n++;
  }
}
if (view && window.MutationObserver) new MutationObserver(function () { popIn(); setTimeout(addSetting, 0); }).observe(view, { childList: true });

/* ---------- タイル: 指の位置で傾いて、光がついてくる ＋ キラ星を散らす ---------- */
function tilt(e) {
  if (LV === 'off' || bdOn()) return;
  var m = e.target && e.target.closest ? e.target.closest('.mode') : null;
  if (!m) return;
  var b = m.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
  m.style.setProperty('--mx', (px * 100).toFixed(1) + '%'); m.style.setProperty('--my', (py * 100).toFixed(1) + '%');
  if (LV === 'max') { m.style.setProperty('--rx', ((px - .5) * 16).toFixed(1) + 'deg'); m.style.setProperty('--ry', ((.5 - py) * 16).toFixed(1) + 'deg'); }
}
function untilt(e) {
  var m = e.target && e.target.closest ? e.target.closest('.mode') : null;
  if (!m) return;
  setTimeout(function () { m.style.setProperty('--rx', '0deg'); m.style.setProperty('--ry', '0deg'); }, 120);
}
document.addEventListener('pointermove', tilt, { passive: true });
document.addEventListener('pointerdown', tilt, { passive: true, capture: true });
document.addEventListener('pointerup', untilt, { passive: true });
document.addEventListener('pointercancel', untilt, { passive: true });
document.addEventListener('pointerout', untilt, { passive: true });
function sparkleTiles() {
  if (LV !== 'max') return;
  document.querySelectorAll('.mode').forEach(function (m) {
    if (m.querySelector('.fxsp')) return;
    for (var i = 0; i < 3; i++) {
      var s = document.createElement('i'); s.className = 'fxsp';
      s.style.left = (8 + Math.random() * 70) + '%'; s.style.top = (8 + Math.random() * 60) + '%';
      s.style.animationDelay = (-Math.random() * 1.8).toFixed(2) + 's'; s.style.animationDuration = (1.4 + Math.random() * 1.2).toFixed(2) + 's';
      m.appendChild(s);
    }
  });
}
setInterval(sparkleTiles, 700);

/* ---------- クイズの下の景色（ヤクまるが ゴールへ走る） ---------- */
var quiz = document.getElementById('quiz'), scene = null, sLast = { i: -1, ok: -1, combo: 0 };
var FAR = '<svg class="far" viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0 120 L40 60 L70 85 L120 20 L160 70 L200 35 L250 90 L300 30 L340 75 L370 50 L400 80 L400 120Z" fill="#b9c8ff" opacity=".8"/><path d="M120 20 L105 42 L118 38 L128 46 L136 34Z M300 30 L287 50 L300 45 L310 52 L316 42Z M200 35 L190 50 L201 47 L210 53Z" fill="#fff"/></svg>';
var HILLS = '<svg class="hills" viewBox="0 0 800 70" preserveAspectRatio="none"><path d="M0 70 Q50 10 100 45 T200 35 T300 40 T400 30 Q450 10 500 45 T600 35 T700 40 T800 30 L800 70Z" fill="#8fdc6e"/></svg>';
function sceneMake() {
  if (scene || !quiz) return;
  scene = document.createElement('div'); scene.className = 'qscene';
  var face = window.YT ? YT.masc('h') : '';
  scene.innerHTML = FAR + HILLS + '<div class="ground"></div><div class="road"></div><div class="trail"></div>' +
    '<img class="goal" src="img/1f1f3-1f1f5.webp" alt="">' +
    '<div class="runner"><div>' + face + '</div></div><div class="meter"></div><div class="cmb"></div>';
  quiz.appendChild(scene);
}
function sceneTick() {
  var Q = window.YT ? YT.Q : null;
  if (!quiz || quiz.hidden || LV === 'off' || !Q || !Q.qs) { if (scene && quiz && !quiz.contains(scene)) scene = null; return; }
  if (!scene || !quiz.contains(scene)) { scene = null; sceneMake(); sLast = { i: -1, ok: -1, combo: 0 }; }
  var tot = Q.qs.length || 1, done = Q.i + (Q.qs[Q.i] && Q.qs[Q.i].done ? 1 : 0), pr = Math.min(1, done / tot);
  var run = scene.querySelector('.runner'), tr = scene.querySelector('.trail');
  /* 変わった時だけ 書きかえる（0.15秒ごとの むだな 描き直しを なくす v5.40） */
  var lf = (6 + pr * 80) + '%', mt = 'ゴールまで あと ' + Math.max(0, tot - done) + 'もん';
  if (run.style.left !== lf) { run.style.left = lf; tr.style.width = (pr * 82) + '%'; }
  var me = scene.querySelector('.meter'); if (me.textContent !== mt) me.textContent = mt;
  var cm = scene.querySelector('.cmb');
  if (Q.combo !== sLast.combo) {
    cm.innerHTML = Q.combo >= 2 ? '<img src="img/1f525.webp" alt="">×' + Q.combo : '';
    cm.classList.remove('pop'); void cm.offsetWidth; if (Q.combo >= 2) cm.classList.add('pop');
  }
  if (sLast.ok >= 0 && Q.ok > sLast.ok) { run.classList.remove('jump', 'sad'); void run.offsetWidth; run.classList.add('jump');
    var b = run.getBoundingClientRect(); tapAt(b.left + b.width / 2, b.top + b.height / 2, true, '#ffc82e'); }
  else if (sLast.combo > 0 && Q.combo === 0 && Q.ok === sLast.ok) { run.classList.remove('jump', 'sad'); void run.offsetWidth; run.classList.add('sad'); }
  sLast = { i: Q.i, ok: Q.ok, combo: Q.combo };
}
setInterval(sceneTick, 150);

/* ---------- 設定（記録タブ）: エフェクトの強さ ---------- */
function addSetting() {
  var f = document.getElementById('rnf');
  if (!f || document.getElementById('fxset')) return;
  var card = f.closest('.card') || f;
  var d = document.createElement('div'); d.className = 'card'; d.id = 'fxset'; d.style.margin = '14px 0';
  function draw() {
    var o = [['max', 'MAX', 'धेरै', 'Max'], ['low', 'ふつう', 'सामान्य', 'Normal'], ['off', 'OFF', 'बन्द', 'Off']];
    d.innerHTML = '<b>エフェクト（うごき・キラキラ）</b><div class="sub"><span class="ne">इफेक्ट (चाल र चमक)</span><span class="sep"> · </span><span class="en">Effects (motion & sparkles)</span></div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px">' +
      o.map(function (x) { return '<button class="btn" data-fxl="' + x[0] + '" style="min-height:48px;padding:8px;' + (LV === x[0] ? '' : 'background:#fff;color:var(--ink);box-shadow:0 5px 0 var(--line)') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<p class="mut" style="font-size:13px;margin-top:8px"><span class="ne">फोन ढिलो भए वा रिँगटा लागे "सामान्य" वा "बन्द" छान्नुहोस्।</span><span class="sep"> · </span><span class="en">Choose Normal or Off if your phone is slow or the motion bothers you.</span></p>';
    d.querySelectorAll('[data-fxl]').forEach(function (b) { b.onclick = function () { setLv(b.dataset.fxl); draw(); }; });
  }
  draw();
  card.parentNode.insertBefore(d, card.nextSibling);
}
})();
