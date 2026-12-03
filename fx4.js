/* にほんごヤトラ 演出その4（v3.8）: ホーム画面をゴテゴテに。
   - 背景は宝石色のグラデーションが流れる＋星がただよう
   - カードは虹のホロ枠＋パステルの宝石色（白をへらす）、ラメ
   - 学習ボタンは光の帯がはしり、アイコンがはねる
   - 登頂ルート（app.js の routeSvg）の光の流れ・きらめき・脈打つ目標
   - いちばん上の「ゴールまで あと○XP」（ゴール勾配効果）
   動きは transform / opacity / background-position / stroke-dashoffset だけ。html[data-fx=off] で全部止まる。
   index.html からこのファイルの行を消せば元に戻る。 */
(function () {
'use strict';
var HOLO = 'linear-gradient(115deg,#ff3fa4,#ffd23f,#3fffb2,#3fb8ff,#b35bff,#ff3fa4,#ffd23f)';
var H = 'html:not([data-fx=off]) body[data-r=home]';
var css = [
'@keyframes f4bg{to{background-position:400% 0}}',
'@keyframes f4holo{to{background-position:0 0,300% 0}}',
'@keyframes f4sweep{0%,60%{transform:translateX(-150%) skewX(-20deg)}100%{transform:translateX(250%) skewX(-20deg)}}',
'@keyframes f4bob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-8px) rotate(5deg)}}',
'@keyframes f4pop{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}',
'@keyframes f4stars{to{transform:translateY(-120px)}}',
'@keyframes rflow{to{stroke-dashoffset:-17}}@keyframes rflow2{to{stroke-dashoffset:-34}}',
'@keyframes rpulse{0%{transform:scale(.8);opacity:1}100%{transform:scale(1.9);opacity:0}}',
'@keyframes rtw{0%,100%{transform:scale(.3);opacity:.2}50%{transform:scale(1.15);opacity:1}}',
'@keyframes rspin{to{transform:rotate(360deg)}}',
/* 背景 */
H + '{background:linear-gradient(120deg,#ff5fa8,#ffb347,#ffd23f,#5cf2b0,#5ab8ff,#b07bff,#ff5fa8);background-size:400% 400%;animation:f4bg 18s linear infinite}',
H + '::before{content:"";position:fixed;inset:-120px 0 0;z-index:0;pointer-events:none;opacity:.55;will-change:transform;animation:f4stars 9s linear infinite;' +
  "background:url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><path d='M20 10l2 6 6 2-6 2-2 6-2-6-6-2 6-2z' fill='%23fff'/><path d='M85 60l1.4 4 4 1.4-4 1.4L85 71l-1.4-4-4-1.4 4-1.4z' fill='%23fff8b0'/><circle cx='60' cy='100' r='2' fill='%23fff'/><circle cx='105' cy='20' r='1.6' fill='%23fff'/></svg>\")}",
H + ' #view{position:relative;z-index:1}',
/* カード（白をへらして宝石色＋虹のホロ枠） */
H + ' #view .card{border:4px solid transparent;background:linear-gradient(160deg,#fff4fb,#fff1c9 50%,#e4f6ff) padding-box,' + HOLO + ' border-box;background-size:100% 100%,300% 100%;animation:f4holo 6s linear infinite;box-shadow:0 6px 0 #22184a,0 0 22px rgba(255,63,164,.35)}',
H + ' .bubble{border:4px solid transparent;background:linear-gradient(#fff,#fff0fa) padding-box,' + HOLO + ' border-box;background-size:100% 100%,300% 100%;animation:f4holo 4s linear infinite;box-shadow:0 0 18px rgba(255,63,164,.45)}',
H + ' .fig{border:5px solid transparent;background:' + HOLO + ' border-box;background-size:300% 100%;animation:f4holo 4s linear infinite;box-shadow:0 8px 0 #22184a,0 0 30px rgba(255,63,164,.6),0 0 60px rgba(63,184,255,.45)}',
/* 学習ボタン: 光の帯＋アイコンがはねる＋ネオン */
H + ' .mode{border:3px solid rgba(255,255,255,.9);isolation:isolate}',
H + ' .mode::after{content:"";position:absolute;top:-30%;bottom:-30%;left:0;width:38%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);animation:f4sweep 3.2s ease-in-out infinite;pointer-events:none;z-index:2}',
H + ' .mode:nth-child(3n+1)::after{animation-delay:.4s}' + H + ' .mode:nth-child(3n+2)::after{animation-delay:1.1s}' + H + ' .mode:nth-child(3n)::after{animation-delay:1.8s}',
H + ' .mode img{animation:f4bob 2.2s ease-in-out infinite}' + H + ' .mode:nth-child(even) img{animation-delay:-1.1s}',
H + ' .mode b{font-size:24px;text-shadow:0 2px 0 rgba(0,0,0,.35),0 0 10px rgba(255,255,255,.6)}',
H + ' .lvt.on{box-shadow:0 0 0 3px #fff,0 0 18px #ff2e93;animation:f4pop 1.4s ease-in-out infinite}',
/* ゴールまで あと○XP */
'.ghero{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:10px 12px;border-radius:24px;color:#fff;position:relative;overflow:hidden;isolation:isolate;border:4px solid #fff;' +
  'background:linear-gradient(135deg,#7b2cff,#ff2e93 55%,#ff8a00);box-shadow:0 6px 0 #22184a,0 0 26px rgba(255,46,147,.6)}',
'.ghero.done{background:linear-gradient(135deg,#00a884,#1fe08a 50%,#ffd23f)}',
'.ghero::after{content:"";position:absolute;top:-30%;bottom:-30%;left:0;width:30%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.6),transparent);animation:f4sweep 2.6s ease-in-out infinite;pointer-events:none}',
'.ghero .ghc img{width:58px;height:58px;animation:f4bob 1.6s ease-in-out infinite;filter:drop-shadow(0 0 10px #fff36b)}',
'.ghero .ght{flex:1;min-width:0}.ghero .ght b{font-size:18px;display:block;text-shadow:0 2px 0 rgba(0,0,0,.3)}.ghero em{font-style:normal;font-size:30px;color:#fff36b;text-shadow:0 0 12px #fff36b,0 2px 0 #7a2a00}',
'.ghero small{display:block;font-weight:800;font-size:12px;margin-top:3px}',
'.ghbar{position:relative;height:16px;border-radius:99px;background:rgba(0,0,0,.35);border:2px solid #fff;overflow:hidden;margin-top:4px}',
'.ghbar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#fff36b,#5cff9d,#5ab8ff,#fff36b);background-size:200% 100%;animation:f4bg 2s linear infinite;box-shadow:0 0 10px #fff36b}',
'.ghbar s{position:absolute;top:0;bottom:0;width:3px;background:rgba(255,255,255,.6)}.ghbar s.on{background:#fff;box-shadow:0 0 6px #fff}',
'.ghgo{font:inherit;font-weight:900;border:3px solid #fff;border-radius:18px;color:#22184a;background:linear-gradient(160deg,#fff36b,#ffb300);padding:8px 10px;font-size:22px;line-height:1;display:grid;justify-items:center;box-shadow:0 4px 0 #22184a,0 0 16px #fff36b;animation:f4pop 1s ease-in-out infinite;cursor:pointer}',
'.ghgo span{font-size:11px}',
/* 登頂ルート */
'#mtn .rflow{animation:rflow 1.1s linear infinite}#mtn .rflow2{animation:rflow2 .9s linear infinite}',
'#mtn .rpulse{transform-box:fill-box;transform-origin:center;animation:rpulse 1.4s ease-out infinite}',
'#mtn .rtw{transform-box:fill-box;transform-origin:center;animation:rtw 2s ease-in-out infinite}',
'#mtn .rspin{animation:rspin 8s linear infinite}',
'#mtn .rbob{transform-box:fill-box;transform-origin:center;animation:f4bob 2s ease-in-out infinite}',
'html[data-fx=off] #mtn *,html[data-fx=off] .ghero *,html[data-fx=off] .ghero,html[data-fx=off] .ghero::after{animation:none!important}',
'html[data-fx=low] body[data-r=home]::before{display:none}html[data-fx=low] body[data-r=home] .mode::after{display:none}',
'@media (prefers-reduced-motion:reduce){body[data-r=home] *,body[data-r=home]::before,#mtn *{animation:none!important}}'
].join('\n');
var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
if (!document.body.dataset.r && window.YT) document.body.dataset.r = YT.route || '';
})();
