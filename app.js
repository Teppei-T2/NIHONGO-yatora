/* にほんごヤトラ  app.js */
// 版番号（画面の すみに 小さく 出す。公開ごとに 上げる）
window.YATRA_VER='v5.65';
(function(){
'use strict';
const D=window.DATA,BR=window.BRAND||{name:'',logo:''};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const DAY=864e5,NOW=()=>Date.now();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const rd=s=>String(s).replace(/\{([^|}]+)\|([^}]+)\}/g,'$2');
const plain=s=>String(s).replace(/\{([^|}]+)\|([^}]+)\}/g,'$1');
const rb=s=>esc(s).replace(/\{([^|}]+)\|([^}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>');
const kk=s=>rd(s).replace(/（[^）]*）/g,'').replace(/[\s　＿【】]/g,'').replace(/[「」]/g,'');
const IMG=c=>'img/'+((D.IMGOF&&D.IMGOF[c])||c)+'.webp';
const im=(c,cls)=>`<img src="${IMG(c)}" alt="" class="${cls||'em'}">`;
const NE=(ne,en)=>`<span class="ne">${ne}</span><span class="sep"> · </span><span class="en">${en}</span>`;
const T=(ja,ne,en)=>`${ja}<span class="sub">${NE(ne,en)}</span>`;
const LV=[5,4,3,2,1];
/* 端末の 見分け（v5.40）: iPhone/iPad と、古い・遅い Android（メモリ 2GB 以下 か CPU 4コア以下、
   または 前に 動きが 遅いと 分かった 端末）。fx2.js も window.Y_LOWEND を 読む */
const UA=navigator.userAgent||'';
const IOS=/iP(hone|ad|od)/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let LOWEND=false;try{LOWEND=/Android/i.test(UA)&&((navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=4||localStorage.getItem('yatra_fx_auto')==='low')}catch(e){}
window.Y_LOWEND=LOWEND;window.Y_IOS=IOS;

/* ホーム画面に 入れる 案内（v5.42 → v5.59 で 作り直し）
   ・ホームの「📲 ホームに 入れる」を 押すと「Android」「iPhone」を 選ぶ 画面が 出る。初めて ホームを 開いた 時も 1回だけ 自動で 出す（キー yatra_inst_auto）。
   ・Android: Chrome が「入れられる」と 知らせて きて いれば（beforeinstallprompt）、「Android」を 押した その場で 確認を 出し、「インストール」1回で 入る。
     知らせが 来て いない 時は ︙メニューから 入れる 手順を 絵で 出す。LINE など アプリの 中の ブラウザや Chrome 以外では「Chrome で ひらく」ボタン。
   ・iPhone: ウェブから 自動では 入れられない（Apple の 決まり）。Safari なら 画面の 下の 共有ボタンを 矢印で 指して「ホーム画面に追加」→「追加」まで 絵で 案内。
     Safari 以外（LINE、Chrome など）では Safari で 開き直す 案内（LINE は ?openExternalBrowser=1、ほかは リンクを コピー）。
   ・ホーム画面の アイコンから 開いている 時・パソコンでは 何も 出さない。カードの ✕ で 消せる（キー yatra_inst_hide）。案内画面の ✕ は その時だけ 閉じる。
   ・学習記録（nihongo-yatra-v1）には さわらない。動きは ふわっと 出るだけ（はねる 動きは 入れない） */
const ANDROID=/Android/i.test(UA);
const INAPP=/\bLine\/|FBAN|FBAV|FB_IAB|Instagram|; wv\)|\bwv\b/i.test(UA);
const ISLINE=/\bLine\//i.test(UA);
const ACHROME=ANDROID&&!INAPP&&/Chrome\/\d/.test(UA)&&!/SamsungBrowser|EdgA|OPR\/|Opera|YaBrowser|Firefox|UCBrowser|MiuiBrowser|HeyTapBrowser|VivoBrowser|HuaweiBrowser|Brave/i.test(UA);
const ISAFARI=IOS&&!/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|YaBrowser|DuckDuckGo|Line\/|FBAN|FBAV|Instagram/i.test(UA);
const IPAD=/iPad/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const PHONE=ANDROID||IOS;
let instEvt=null,instDone=false,instPanel='';
const isStandalone=()=>{try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: minimal-ui)').matches||/^android-app:/.test(document.referrer)}catch(e){return false}};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const instHidden=()=>lsGet('yatra_inst_hide')==='1';
const instNeed=()=>PHONE&&!instDone&&!isStandalone();
function instCard(){
  if(!instNeed()||instHidden())return '';
  setTimeout(instAuto,1800);
  const x=`<button id="instx" aria-label="close" style="position:absolute;top:6px;right:8px;border:0;background:none;font:inherit;font-size:20px;color:var(--ink);opacity:.5;cursor:pointer;padding:4px 8px">✕</button>`;
  return `<div class="card" id="instcard" style="position:relative;margin-bottom:10px;padding:10px 14px;background:linear-gradient(90deg,#e6fff1,#fff7d6)">${x}
    <b>📲 ${T('ホーム画面に 入れよう','होम स्क्रिनमा राख्नुहोस्','Add to home screen')}</b>
    <div style="font-size:14px;margin:4px 0 8px">${NE('एप जस्तै खोल्न सकिन्छ, इन्टरनेट नभए पनि चल्छ।','Opens like an app, works offline.')}</div>
    <button class="btn g" id="instgo" style="width:100%">📲 ホームに 入れる</button></div>`;
}
function instRefresh(){const c=document.getElementById('instcard');const h=instCard();if(c){if(h)c.outerHTML=h;else c.remove()}else if(h&&typeof route!=='undefined'&&route==='home'){const v=document.querySelector('#view .wrap .masc-row');if(v)v.insertAdjacentHTML('beforebegin',h)}}
/* 初めて ホームを 開いた 時、ほかの お知らせ（ログインボーナス など）が 閉じてから 1回だけ 出す */
let instAutoTry=0;
function instAuto(){
  if(lsGet('yatra_inst_auto')==='1'||!instNeed()||instHidden()||document.getElementById('instov'))return;
  if(typeof route==='undefined'||route!=='home'||!P()||!$('#quiz').hidden||$('#ovs').children.length){if(++instAutoTry<30)setTimeout(instAuto,2000);return}
  lsSet('yatra_inst_auto','1');instOpen();
}
/* 絵の 部品 */
const SHARE_SVG=`<svg viewBox="0 0 24 24" width="22" height="22" style="vertical-align:-5px" fill="none" stroke="#1b6cff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9H6a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1h-2"/><path d="M12 3v12"/><path d="M8.5 6.5 12 3l3.5 3.5"/></svg>`;
const KEYB=s=>`<span style="display:inline-block;border:2px solid #22184a;border-radius:10px;padding:0 8px;background:#fff;font-weight:900;white-space:nowrap">${s}</span>`;
const STEP=(n,ja,ne,en,pic)=>`<div style="display:flex;gap:10px;align-items:flex-start;text-align:left;margin:10px 0"><div style="flex:0 0 30px;height:30px;border-radius:50%;background:var(--org);color:#fff;font-weight:900;display:grid;place-items:center">${n}</div><div style="flex:1;min-width:0"><div style="font-weight:900;line-height:1.45">${ja}</div><div class="sub" style="font-size:14px">${NE(ne,en)}</div>${pic?`<div style="margin-top:6px">${pic}</div>`:''}</div></div>`;
/* スマホの 画面の 小さな 絵（top: 上の バー、bottom: 下の バー） */
const PHONEPIC=(top,bottom,mid)=>`<div style="width:170px;max-width:100%;border:3px solid #22184a;border-radius:18px;overflow:hidden;background:#f4f4f8;font-size:12px">${top?`<div style="display:flex;align-items:center;gap:4px;padding:5px 6px;background:#fff;border-bottom:1px solid #ddd">${top}</div>`:''}<div style="padding:8px 6px;min-height:44px;color:#666">${mid||'にほんごヤトラ'}</div>${bottom?`<div style="display:flex;align-items:center;justify-content:space-around;padding:5px 6px;background:#fff;border-top:1px solid #ddd">${bottom}</div>`:''}</div>`;
const HI=s=>`<span style="display:inline-grid;place-items:center;min-width:26px;height:26px;border-radius:50%;outline:3px solid var(--red);outline-offset:1px;background:#fff;font-weight:900">${s}</span>`;
const MENU=(items,on)=>`<div style="width:190px;max-width:100%;border:3px solid #22184a;border-radius:14px;background:#fff;font-size:13px;overflow:hidden">${items.map((t,i)=>`<div style="padding:5px 9px;border-top:${i?'1px solid #eee':'0'};${i===on?'background:#fff1b8;outline:3px solid var(--red);outline-offset:-3px;font-weight:900':'color:#777'}">${t}</div>`).join('')}</div>`;
const CHROMEBTN=`<button class="btn g" id="instchrome" style="width:100%;margin-top:6px">Chrome で ひらく</button>`;
function instBody(){
  const sw=(want,ja,ne,en)=>`<div style="background:#fff3c4;border-radius:12px;padding:6px 10px;font-size:14px;margin-bottom:6px;text-align:left">${ja} <span class="sub">${NE(ne,en)}</span> <button class="btn w" data-ip="${want}" style="min-height:36px;padding:4px 10px;font-size:14px;margin-top:4px">${want==='i'?'iPhone':'Android'} に する</button></div>`;
  if(instPanel===''){
    const guess=IOS?'i':ANDROID?'a':'';
    const b=(k,ic,name,ne)=>`<button class="btn ${guess===k?'g':'w'}" data-ip="${k}" style="flex:1;flex-direction:column;min-height:110px;font-size:20px;gap:2px"><span style="font-size:34px">${ic}</span>${name}<span class="sub" style="font-size:13px;font-weight:600">${ne}</span></button>`;
    return `<h2 style="margin:4px 0 2px">📲 ${T('ホーム画面に 入れる','होम स्क्रिनमा राख्नुहोस्','Add to home screen')}</h2>
      <p style="margin:6px 0 12px;font-weight:900">${T('あなたの スマホは どちら？','तपाईंको फोन कुन हो?','Which phone do you have?')}</p>
      <div style="display:flex;gap:12px">${b('a','🤖','Android','एन्ड्रोइड')}${b('i','🍎','iPhone','आईफोन')}</div>
      ${guess?`<p class="sub" style="font-size:13px;margin:10px 0 0">${NE(guess==='i'?'तपाईंको फोन सायद iPhone हो (हरियो बटन)।':'तपाईंको फोन सायद Android हो (हरियो बटन)।',guess==='i'?'Your phone looks like an iPhone (green button).':'Your phone looks like Android (green button).')}</p>`:''}`;
  }
  if(instPanel==='ok')return `<h2 style="margin:4px 0">🎉 ${T('ホーム画面に 入りました！','होम स्क्रिनमा राखियो!','Added to home screen!')}</h2>
    <p style="font-weight:900;margin:8px 0">${T('これからは ホーム画面の「ヤトラ」の アイコンから ひらいてね','अब होम स्क्रिनको "ヤトラ" आइकनबाट खोल्नुहोस्।','From now on, open it from the "ヤトラ" icon.')}</p>
    <p class="sub" style="font-size:13px">${NE('तपाईंको प्रगति (रेकर्ड) उस्तै रहन्छ।','Your progress stays the same.')}</p>
    <button class="btn" id="instclose" style="width:100%;margin-top:8px">OK</button>`;
  if(instPanel==='a'){
    let h=`<h2 style="margin:4px 0">🤖 Android</h2>`;
    if(IOS)h+=sw('i','この スマホは iPhone の ようです。','यो फोन iPhone जस्तो देखिन्छ।','This phone looks like an iPhone.');
    if(IOS)return h;
    if(INAPP){
      h+=`<p style="font-weight:900;margin:8px 0">${T('ここ（LINE などの 中）では 入れられません。Chrome で ひらいて ください','यहाँ (LINE आदि भित्र) राख्न सकिँदैन। Chrome मा खोल्नुहोस्।','You cannot install here (inside LINE etc.). Open in Chrome.')}</p>${CHROMEBTN}`;
      return h;
    }else if(instEvt){
      h+=`<p style="font-weight:900;margin:8px 0">${T('下の ボタンを おして、出てきた 画面で「インストール」を おして ください','तलको बटन थिच्नुहोस्, अनि देखिएको सन्देशमा "Install" थिच्नुहोस्।','Tap the button below, then tap "Install".')}</p>
        <button class="btn g" id="instnow" style="width:100%;font-size:20px">📲 インストール</button>`;
      return h;
    }else if(!ACHROME){
      h+=`<p style="font-weight:900;margin:8px 0">${T('Chrome で ひらくと かんたんに 入れられます','Chrome मा खोल्दा सजिलै राख्न सकिन्छ।','It is easiest in Chrome.')}</p>${CHROMEBTN}
        <p class="sub" style="font-size:13px;margin:10px 0 0">${NE('Chrome नभए: ब्राउजरको मेनु (︙ वा ≡) → "Add to Home screen" / "Install"।','No Chrome? Browser menu (︙ or ≡) → "Add to Home screen" / "Install".')}</p>`;
      return h;
    }
    h+=STEP(1,'右上の ︙ を おす','माथि दायाँको ︙ थिच्नुहोस्।','Tap ︙ at the top right.',PHONEPIC(`<span style="flex:1;background:#eee;border-radius:9px;padding:2px 6px;color:#888;overflow:hidden;white-space:nowrap">yatora…</span>${HI('︙')}`,'',''))
      +STEP(2,'「ホーム画面に追加」か「アプリを インストール」を おす','"Add to Home screen" वा "Install app" (वा "Install and create shortcut") थिच्नुहोस्।','Tap "Add to Home screen" or "Install app".',MENU(['新しいタブ','履歴','ダウンロード','ホーム画面に追加 / アプリをインストール','設定'],3))
      +STEP(3,'「インストール」を おす','"Install" थिच्नुहोस्।','Tap "Install".',`${KEYB('インストール')} ${KEYB('Install')}`)
      +`<p class="sub" style="font-size:13px;margin:6px 0 0">${NE('यदि मेनुमा छैन भने, केही सेकेन्डपछि फेरि यो पेज खोल्नुहोस्।','If it is not in the menu, reopen this page after a few seconds.')}</p>`;
    return h;
  }
  /* iPhone */
  let h=`<h2 style="margin:4px 0">🍎 iPhone</h2>`;
  if(ANDROID)return h+sw('a','この スマホは Android の ようです。','यो फोन Android जस्तो देखिन्छ।','This phone looks like Android.');
  if(IOS&&!ISAFARI){
    h+=`<p style="font-weight:900;margin:8px 0">${T('iPhone では Safari で ひらいて ください','iPhone मा Safari मा खोल्नुहोस्।','On iPhone, please open in Safari.')}</p>`;
    if(ISLINE)h+=`<button class="btn g" id="instsafari" style="width:100%">Safari で ひらく</button>
      <p class="sub" style="font-size:13px;margin:8px 0 0">${NE('Safari बाहेक अर्को ब्राउजर खुल्यो भने, तलको "लिङ्क कपी" थिचेर Safari मा टाँस्नुहोस्।','If another browser opens, copy the link below and paste it in Safari.')}</p>`;
    h+=STEP(1,'下の ボタンで リンクを コピー','तलको बटनले लिङ्क कपी गर्नुहोस्।','Copy the link with the button below.',`<button class="btn w" id="instcopy" style="min-height:40px;padding:6px 12px;font-size:15px">🔗 リンクを コピー</button>`)
      +STEP(2,'Safari を ひらいて、上の 入力らんに はりつける','Safari खोल्नुहोस्, ठेगाना राख्ने ठाउँमा टाँस्नुहोस्।','Open Safari and paste it into the address bar.','🧭 Safari')
      +STEP(3,'Safari で もう一度「📲 ホームに 入れる」を おす','Safari मा फेरि "📲 ホームに 入れる" थिच्नुहोस्।','In Safari, tap "📲 ホームに 入れる" again.','');
    return h;
  }
  h+=STEP(1,IPAD?'右上の 共有ボタン を おす':'画面の 下の 共有ボタン を おす',IPAD?'माथि दायाँको शेयर बटन थिच्नुहोस्।':'स्क्रिनको तल शेयर बटन थिच्नुहोस्। नदेखिए तल दायाँको "…" थिचेर "Share" थिच्नुहोस्।',IPAD?'Tap the Share button at the top right.':'Tap the Share button at the bottom. If you cannot see it, tap "…" at the bottom right, then "Share".',
      (IPAD?PHONEPIC(`<span style="flex:1;background:#eee;border-radius:9px;padding:2px 6px;color:#888">yatora…</span>${HI(SHARE_SVG)}`,'',''):PHONEPIC('',`<span style="color:#1b6cff">‹</span><span style="color:#1b6cff">›</span>${HI(SHARE_SVG)}<span style="color:#1b6cff">…</span>`,''))
      +(IPAD?'':`<div style="font-size:13px;margin-top:4px">${SHARE_SVG} ${NE('यो चिन्ह (□ मा ↑)','this mark (↑ in a box)')} ／ ${KEYB('…')} → ${KEYB('共有')}</div>`))
    +STEP(2,'下に うごかして「ホーム画面に追加」を おす','तल सार्नुहोस् र "Add to Home Screen" थिच्नुहोस्।','Scroll down and tap "Add to Home Screen".',MENU(['コピー','リーディングリストに追加','ブックマークを追加','ホーム画面に追加 ＋','ページ上で検索'],3))
    +STEP(3,'右上の「追加」を おす','माथि दायाँको "Add" थिच्नुहोस्।','Tap "Add" at the top right.',`${KEYB('追加')} ${KEYB('Add')}`)
    +`<p class="sub" style="font-size:13px;margin:6px 0 0">${NE('त्यसपछि होम स्क्रिनको "ヤトラ" आइकनबाट खोल्नुहोस्।','Then open it from the "ヤトラ" icon on your home screen.')}</p>`
    +`<p style="font-size:13px;margin:6px 0 0;text-align:left">※ iPhone では、Safari と ホーム画面の アイコンで きろくが べつべつに なります。これからは アイコンで つかってね。<br><span class="sub">${NE('iPhone मा Safari र होम स्क्रिन आइकनको रेकर्ड छुट्टाछुट्टै हुन्छ। अबदेखि आइकनबाट प्रयोग गर्नुहोस्।','On iPhone, Safari and the home-screen icon keep separate progress. Use the icon from now on.')}</span></p>`;
  return h;
}
/* iPhone の Safari では 画面の はし（共有ボタンの ある 方）に 矢印を 出す。動きは うすく なったり こく なったり だけ */
function instArrow(){const old=document.getElementById('instarr');if(old)old.remove();
  if(instPanel!=='i'||!ISAFARI)return;
  const d=document.createElement('div');d.id='instarr';
  d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;text-align:center;font-weight:900;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.6);animation:instblink 1.2s ease-in-out infinite;'+(IPAD?'top:calc(4px + env(safe-area-inset-top,0px));left:auto;right:16px;transform:none':'bottom:calc(2px + env(safe-area-inset-bottom,0px))');
  d.innerHTML=IPAD?`<div style="font-size:44px;line-height:1">⬆</div><div style="font-size:14px">共有 / Share</div>`:`<div style="font-size:14px">共有 / Share</div><div style="font-size:44px;line-height:1">⬇</div>`;
  document.body.appendChild(d);
}
function instDraw(){const o=document.getElementById('instov');if(!o)return;const m=o.querySelector('.modal');if(m)m.innerHTML=`<button id="instovx" aria-label="close" style="position:absolute;top:6px;right:8px;border:0;background:none;font:inherit;font-size:22px;color:var(--ink);opacity:.55;cursor:pointer;padding:4px 10px">✕</button>`+instBody()+(instPanel&&instPanel!=='ok'?`<button class="btn w" data-ip="" style="width:100%;margin-top:12px;min-height:44px">← ${T('もどる','पछाडि','Back')}</button>`:'');instArrow()}
function instOpen(){if(document.getElementById('instov'))return;instPanel='';
  if(!document.getElementById('instcss')){const s=document.createElement('style');s.id='instcss';s.textContent='@keyframes instblink{0%,100%{opacity:1}50%{opacity:.35}}#instov .modal{animation:fade .2s;position:relative;max-height:calc(100svh - 32px);overflow:auto;overscroll-behavior:contain}';document.head.appendChild(s)}
  const o=ov(`<div class="modal"></div>`);o.id='instov';o.addEventListener('click',e=>{if(e.target===o)instClose()});instDraw()}
function instClose(){const o=document.getElementById('instov');if(o)o.remove();const a=document.getElementById('instarr');if(a)a.remove();instPanel=''}
function instPrompt(){const ev=instEvt;if(!ev)return false;instEvt=null;
  try{ev.prompt();ev.userChoice.then(r=>{if(r&&r.outcome==='accepted'){instDone=true;instPanel='ok'}instDraw();instRefresh()}).catch(()=>{instDraw()})}catch(x){instDraw();return false}
  return true}
try{
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEvt=e;if(instPanel==='a')instDraw()});
  window.addEventListener('appinstalled',()=>{instDone=true;instEvt=null;if(document.getElementById('instov')){instPanel='ok';instDraw()}setTimeout(instRefresh,0)});
  document.addEventListener('click',e=>{const t=e.target&&e.target.closest?e.target.closest('#instx,#instgo,#instchrome,#instovx,#instclose,#instnow,#instsafari,#instcopy,[data-ip]'):null;if(!t)return;
    if(t.id==='instx'){lsSet('yatra_inst_hide','1');instRefresh();return}
    if(t.id==='instgo'){instOpen();return}
    if(t.id==='instovx'||t.id==='instclose'){instClose();return}
    if(t.hasAttribute('data-ip')){const k=t.getAttribute('data-ip');
      /* Android の Chrome で 知らせが 来て いれば、押した その場で 確認を 出す（ブラウザは タップの 中でしか 出させない） */
      if(k==='a'&&ANDROID&&!INAPP&&instEvt){instPanel='a';instDraw();instPrompt();return}
      instPanel=k;instDraw();const m=document.querySelector('#instov .modal');if(m)m.scrollTop=0;return}
    if(t.id==='instnow'){if(!instPrompt())instDraw();return}
    const base=location.origin+location.pathname;
    if(t.id==='instsafari'){location.href=base+'?openExternalBrowser=1';return}
    if(t.id==='instcopy'){const done=()=>{t.textContent='✅ コピーしました';};
      try{navigator.clipboard.writeText(base).then(done).catch(()=>{prompt('URL',base)})}catch(x){try{prompt('URL',base)}catch(y){}}return}
    if(t.id==='instchrome'){
      if(ISLINE){location.href=base+'?openExternalBrowser=1'}
      else{location.href='intent://'+location.host+location.pathname+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(base)+';end'}}
  });
}catch(e){}

/* ---------- items ---------- */
const ITEMS=[];
D.V.forEach((v,i)=>ITEMS.push({id:'v'+i,kind:'v',jp:v[0],ka:v[1],ne:v[2],en:v[3],lv:v[4]}));
D.K.forEach((v,i)=>ITEMS.push({id:'k'+i,kind:'k',jp:v[0],ka:v[1],ne:v[2],en:v[3],lv:v[4]}));
D.G.forEach((v,i)=>ITEMS.push({id:'g'+i,kind:'g',lv:v[0],q:v[1],c:v[2],ne:v[3],en:v[4]}));
D.O.forEach((v,i)=>ITEMS.push(v[1]==='c'?{id:'o'+i,kind:'o',t:'c',lv:v[0],ne:v[2],en:v[3],parts:v[4],gl:v[5],pre:v[6]||'',post:v[7]||''}:{id:'o'+i,kind:'o',t:'s',lv:v[0],ne:v[2],en:v[3],pre:v[4],parts:v[5],post:v[6],star:v[7]}));
(D.PARA||[]).forEach((v,i)=>ITEMS.push({id:'xp'+i,kind:'x',sub:'para',lv:v[0],q:v[1],c:v[2],ne:v[3],en:v[4]}));
(D.CTX||[]).forEach((v,i)=>ITEMS.push({id:'xc'+i,kind:'x',sub:'ctx',lv:v[0],q:v[1],c:v[2],ne:v[3],en:v[4]}));
(D.YOHO||[]).forEach((v,i)=>ITEMS.push({id:'xy'+i,kind:'x',sub:'yoho',lv:v[0],q:v[1],c:v[2],ne:v[3],en:v[4]}));
(D.GOKEI||[]).forEach((v,i)=>ITEMS.push({id:'xg'+i,kind:'x',sub:'gokei',lv:v[0],q:v[1],c:v[2],ne:v[3],en:v[4]}));/* 語形成（v5.33、N2） */
(D.L||[]).forEach((v,i)=>ITEMS.push({id:'l'+i,kind:'l',n:i,lv:v[0],t:v[1],lines:v[2],c:v[3],ne:v[4],en:v[5]}));
D.PR.forEach((v,i)=>ITEMS.push({id:'p'+i,kind:'p',lv:5,a:[v[0],v[1]],m:[v[2],v[3]],me:[v[4],v[5]],tip:v[6]}));
/* ネパール語との「ちがい」（v5.49, data_np.js）: ITEMS には 入れない（レベルの ％は かわらない）。id は data_np.js に 固定 */
const NPD=D.NP||{S:{},C:[],P:[],A:[],G:[]},NITEMS=[],NCAT={};NPD.C.forEach(c=>NCAT[c.id]=c);
NPD.P.forEach(v=>NITEMS.push({id:v[0],kind:'nd',t:'pair',cat:v[1],lv:5,a:[v[2],v[3]],m:[v[4],v[5]],me:[v[6],v[7]]}));
NPD.A.forEach(v=>NITEMS.push({id:v[0],kind:'nd',t:'acc',cat:v[1],lv:5,a:[v[2],v[3]],ka:v[4],m:[v[7],v[8]],me:[v[9],v[10]],sx:v[11]}));
NPD.G.forEach(v=>NITEMS.push({id:v[0],kind:'nd',t:'fill',cat:v[1],lv:v[2],q:v[3],c:v[4],ne:v[5],en:v[6],hint:v[7],sy:v[8]}));
const KIND_NAME={r:['どっかい','पढाइ','Reading'],v:['ことば','शब्द','Vocabulary'],k:['かんじ','कान्जी','Kanji'],g:['ぶんぽう','व्याकरण','Grammar'],o:['ならべる','वाक्य क्रम','Word order'],p:['ききわけ','उच्चारण भेद','Sound pairs'],x:['いいかえ・ぶんみゃく','अर्थ / सन्दर्भ','Paraphrase / context'],l:['ちょうかい','सुनाइ (JLPT)','Listening (JLPT)'],r:['どっかい','पढाइ','Reading']};KIND_NAME.nd=['ちがい','नेपालीसँग भिन्नता','Nepali vs Japanese'];

/* ---------- storage ---------- */
const KEY='nihongo-yatra-v1';
let DB=null;try{DB=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!DB||!Array.isArray(DB.profiles))DB={profiles:[],cur:null};
DB.snd=DB.snd!==false;DB.voice=DB.voice!==false;DB.lang=DB.lang||'both';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}};
const P=()=>DB.profiles.find(p=>p.id===DB.cur);
const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const weekKey=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return dk(d)};
function norm(p){const def={start:5,sel:5,xp:0,coins:100,streak:0,lastDay:'',todayXp:0,todayDay:'',stats:{},badges:[],freeze:0,best:0,sessions:0,boss:0,log:{},hist:[],typ:{},coll:{},avatar:'',tickets:1,loginN:0,lastLogin:'',mis:null,week:'',weekXp:0,league:0,boostUntil:0,readDone:{},gdSeen:{},pulls:0,minis:0};
  for(const k in def)if(p[k]===undefined)p[k]=JSON.parse(JSON.stringify(def[k]));if(p.sel>5||p.sel<1)p.sel=5;return p}
DB.profiles.forEach(norm);
function newProfile(name,start){return norm({id:'u'+NOW().toString(36)+(Math.random()*1e4|0),name,start,sel:start,ul2:1})}
function applyLang(){document.body.classList.toggle('l-ne',DB.lang==='ne');document.body.classList.toggle('l-en',DB.lang==='en')}
applyLang();

/* ---------- audio (Zundamon sprites) ---------- */
let AC=null,AIDX=null,AIDXp=null;const BUF={},BUFp={};let curSrc=null;
/* iPhone（ホーム画面アプリ）対策:
   - 消音スイッチがオンでも鳴るよう「音楽と同じ扱い」にする（iOS 17 以降）
   - 裏に回ると状態が "interrupted" になるので、running 以外なら毎回 resume する
   - タッチのたびに無音を1回鳴らして音の機能を有効にし直す */
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
let AC_UNLOCKED=false,AC_STALE=false;
/* 音声ファイルは すべて 24kHz・モノラル。Android では 音の出口も 24kHz に すると、
   展開した 音の メモリが 半分（48kHz の時の 1/2）になり、変換の 計算も いらない（v5.40。iPhone は 今まで どおり） */
function newAC(){const A=window.AudioContext||window.webkitAudioContext;if(!IOS){try{return new A({sampleRate:24000})}catch(e){}}return new A()}
function ac(){if(!AC){try{const c=newAC();AC=c;c.onstatechange=()=>{if(c!==AC)return;if(c.state!=='running')AC_UNLOCKED=false;if(c.state==='interrupted')AC_STALE=true}}catch(e){}}if(AC&&AC.state!=='running'){try{AC.resume().catch(()=>{})}catch(e){}}return AC}
/* 別のアプリに切り替えて戻ると、iPhone では音の出口（AudioContext）が止まったまま／「動いているのに無音」になることがある。
   戻ってきたら古い出口を捨て、次にタップした瞬間に新しく作り直す（タップの中で作らないと iPhone は音を出させない）。 */
function freshAC(){AC_STALE=false;AC_UNLOCKED=false;GEN++;SEQ++;BUSY=0;try{if(curSrc)curSrc.stop()}catch(e){}curSrc=null;const old=AC;AC=null;try{if(old)old.close().catch(()=>{})}catch(e){}for(const k in BUF)delete BUF[k];for(const k in BUFp)delete BUFp[k];BUFUSE.length=0}
function unlockAudio(){if(AC_STALE&&!document.hidden)freshAC();const c=ac();if(!c||AC_UNLOCKED&&c.state==='running')return;try{const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0);AC_UNLOCKED=c.state==='running'}catch(e){}}
['touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,unlockAudio,{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){AC_STALE=true;try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}else AC_UNLOCKED=false});
window.addEventListener('pageshow',e=>{if(e.persisted)AC_STALE=true});
['touchstart','pointerdown'].forEach(ev=>document.addEventListener(ev,()=>{if(AC_STALE&&!document.hidden){freshAC();unlockAudio()}},{passive:true,capture:true}));
/* 失敗は覚えない（次に呼ばれたらもう一度読み込む）。展開済みの音は最大 BUFMAX 個まで（iPhone のメモリ対策） */
function loadIdx(){if(!AIDXp)AIDXp=fetch('audio/index.json').then(r=>r.json()).then(j=>AIDX=j).catch(()=>{AIDXp=null;AIDX=null});return AIDXp}
const BUFMAX=LOWEND?4:8,BUFUSE=[],PIN=new Set();/* 古い Android は 4個まで（メモリ対策 v5.40） */
function touchBuf(f){const i=BUFUSE.indexOf(f);if(i>=0)BUFUSE.splice(i,1);BUFUSE.push(f);while(BUFUSE.length>BUFMAX){const j=BUFUSE.findIndex(x=>!PIN.has(x));if(j<0)break;const old=BUFUSE.splice(j,1)[0];delete BUF[old];delete BUFp[old]}}
/* 先読み: 次に使う音声ファイルを、鳴らす前にダウンロードだけしておく（展開はしないのでメモリを食わない）。最大 RAWMAX 個 */
const RAW={},RAWU=[],RAWMAX=24;
function rawGet(f){if(!RAW[f]){RAW[f]=fetch('audio/'+f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{delete RAW[f];return null});RAWU.push(f);while(RAWU.length>RAWMAX)delete RAW[RAWU.shift()]}return RAW[f]}
function prefetchKeys(keys){if(!keys||!keys.length)return;loadIdx().then(()=>{if(AIDX)keys.forEach(k=>{const e=AIDX[k];if(e)rawGet(e[0])})})}
function loadBuf(f){touchBuf(f);if(!BUFp[f])BUFp[f]=rawGet(f).then(b=>{if(!b)throw 0;return new Promise((ok,ng)=>ac().decodeAudioData(b.slice(0),ok,ng))}).then(b=>BUF[f]=b).catch(()=>{delete BUFp[f];delete RAW[f];return null});return BUFp[f]}
/* 音声は1本ずつ順番に流す。
   - GEN: 新しい音で「割り込む」たびに増える。古い呼び出しは読み込み後に取り消される（二重再生を防ぐ）
   - BUSY: 今の音が終わる時刻。follow=true の音はそれまで待ってから流す（途中で切らない） */
let GEN=0,BUSY=0;
function playing(){return performance.now()<BUSY-50}
async function playKey(key,vol,follow){const my=follow?GEN:++GEN;const c=ac();if(!c)return false;if(c.state!=='running'){try{await Promise.race([c.resume(),sleep(400)])}catch(e){}if(c.state!=='running')return false}await loadIdx();const e=AIDX&&AIDX[key];if(!e)return false;const b=await loadBuf(e[0]);if(!b)return false;
  if(follow){while(my===GEN&&playing())await sleep(60)}
  if(my!==GEN)return true;
  try{if(curSrc)curSrc.stop()}catch(x){}const s=c.createBufferSource(),g=c.createGain();g.gain.value=vol||1;s.buffer=b;s.connect(g);g.connect(c.destination);const d=e[2]+.2;s.start(0,e[1],d);curSrc=s;BUSY=c.state==='running'?performance.now()+d*1000:0;return true}
let SEQ=0;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* 聴解などの連続再生。押したら今の音を止めて最初から流す。
   録音が見つからない／読み込めない時は端末の読み上げ（TTS）で必ず音を出す（無音にしない）。 */
const SEQTXT={};
async function playSeq(keys){stopAudio();const my=SEQ;await loadIdx();if(my!==SEQ)return;if(AIDX)keys.forEach(k=>{const e=AIDX[k];if(e)loadBuf(e[0])});for(const k of keys){if(my!==SEQ)return;
  const ok=await playKey(k,1,true);if(my!==SEQ)return;
  if(!ok){const t=SEQTXT[k];if(t){ttsFallback(t);await sleep(Math.max(1200,t.length*230))}continue}
  while(my===SEQ&&playing())await sleep(60);await sleep(250)}}
function stopAudio(){SEQ++;GEN++;BUSY=0;try{if(curSrc)curSrc.stop()}catch(e){}try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}
function ttsFallback(t){try{if(!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
async function say(text,follow){const ok=await playKey(kk(text),1,follow);if(!ok)ttsFallback(rd(text))}
const sayNext=t=>say(t,true);
function voice(cat){if(!DB.voice)return;const l=D.VOICE[cat];if(!l)return;if(playing())return;playKey(kk(pick(l)),.95,true)}
function warm(){ac();loadIdx().then(()=>{if(!AIDX)return;const fs=new Set();Object.values(D.VOICE||{}).forEach(l=>l.forEach(t=>{const e=AIDX[kk(t)];if(e)fs.add(e[0])}));fs.forEach(f=>{PIN.add(f);loadBuf(f)})})}

/* ---------- synth SFX ---------- */
function tone(f,d,type,when,vol){if(!DB.snd)return;const c=ac();if(!c)return;try{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+(when||0);o.type=type||'triangle';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol||.16,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sfx={
 ok:c=>{const b=523*Math.pow(1.06,Math.min(c,14));[1,1.26,1.5,2].forEach((m,i)=>tone(b*m,.16,'square',i*.06,.09));tone(b*4,.3,'sine',.24,.06)},
 ng:()=>{tone(220,.2,'sawtooth',0,.12);tone(150,.35,'sawtooth',.12,.12)},
 win:()=>[523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>tone(f,.22,'square',i*.09,.09)),
 coin:()=>{tone(988,.08,'square',0,.08);tone(1319,.25,'square',.07,.08)},
 tap:()=>tone(880,.05,'triangle',0,.08),
 spin:()=>{for(let i=0;i<14;i++)tone(400+i*60,.05,'square',i*.08,.05)},
 rare:()=>[392,523,659,784,1047,1319,1568,2093].forEach((f,i)=>tone(f,.4,'sawtooth',i*.07,.06)),
 lvup:()=>[523,659,784,1047,1319,1047,1319,1568,2093].forEach((f,i)=>tone(f,.3,'square',i*.08,.08))};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};

/* ---------- FX ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[],raf=0;
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function resizeFx(){cv.width=innerWidth;cv.height=innerHeight}resizeFx();addEventListener('resize',resizeFx);
const CS=['#2f6bff','#ff4757','#1fc46b','#ffc82e','#ff5fa8','#8f5bff','#ffffff'];
function burst(x,y,n,spd){if(RM())return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=(spd||8)*(.4+Math.random());parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,r:Math.random()*6+3,c:pick(CS),a:Math.random()*6,life:50+Math.random()*30,st:Math.random()<.35})}if(!raf)loop()}
function confetti(n){if(RM())return;for(let i=0;i<n;i++)parts.push({x:Math.random()*innerWidth,y:-20-Math.random()*200,vx:(Math.random()-.5)*4,vy:Math.random()*3+2,r:Math.random()*6+4,c:pick(CS),a:Math.random()*6,life:160+Math.random()*60,st:false});if(!raf)loop()}
function loop(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.life-->0);for(const p of parts){p.vy+=.25;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=.2;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;if(p.st){cx.beginPath();for(let k=0;k<5;k++){cx.lineTo(Math.cos(k*1.2566)*p.r*1.4,Math.sin(k*1.2566)*p.r*1.4);cx.lineTo(Math.cos(k*1.2566+.628)*p.r*.6,Math.sin(k*1.2566+.628)*p.r*.6)}cx.fill()}else cx.fillRect(-p.r,-p.r/2,p.r*2,p.r);cx.restore()}raf=parts.length?requestAnimationFrame(loop):0;if(!raf)cx.clearRect(0,0,cv.width,cv.height)}
function bigText(t,color){if(RM())return;const d=document.createElement('div');d.className='big-txt';d.textContent=t;if(color)d.style.color=color;document.body.appendChild(d);setTimeout(()=>d.remove(),1150)}
function flash(c){if(RM())return;const d=document.createElement('div');d.className='flash';d.style.background=c||'#fff';document.body.appendChild(d);setTimeout(()=>d.remove(),460)}
function shake(){document.body.classList.remove('shake');void document.body.offsetWidth;document.body.classList.add('shake');setTimeout(()=>document.body.classList.remove('shake'),320)}
function floatTxt(t,x,y){const d=document.createElement('div');d.className='float';d.textContent=t;d.style.left=(x-50)+'px';d.style.top=(y-20)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1000)}
function toast(html,img){const d=document.createElement('div');d.className='toast';d.innerHTML=(img?im(img,''):'')+'<div>'+html+'</div>';document.body.appendChild(d);setTimeout(()=>d.remove(),2700)}
function ov(html,cls){const d=document.createElement('div');d.className='ov '+(cls||'');d.innerHTML=html;$('#ovs').appendChild(d);return d}
const ctr=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};

/* ---------- mascot: ヤクまる (original baby yak with a Nepali dhaka topi) ---------- */
let MID=0;function masc(mood,cls){const m=mood||'n';const u='m'+(++MID);
  const eyes=m==='h'?'<path d="M70,96 Q80,84 90,96" stroke="#2a1a10" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M110,96 Q120,84 130,96" stroke="#2a1a10" stroke-width="6" fill="none" stroke-linecap="round"/>'
   :`<circle cx="80" cy="94" r="13" fill="#fff"/><circle cx="120" cy="94" r="13" fill="#fff"/><circle cx="${m==='s'?79:82}" cy="${m==='s'?98:95}" r="8" fill="#2a1a10"/><circle cx="${m==='s'?119:122}" cy="${m==='s'?98:95}" r="8" fill="#2a1a10"/><circle cx="85" cy="91" r="3" fill="#fff"/><circle cx="125" cy="91" r="3" fill="#fff"/>`;
  const mouth=m==='h'?'<path d="M88,128 Q100,146 112,128 Z" fill="#d6344a"/>':m==='s'?'<path d="M90,136 Q100,126 110,136" stroke="#2a1a10" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M128,104 q4,10 0,14 q-4,-4 0,-14" fill="#5ab4ff"/>':'<path d="M90,130 Q100,138 110,130" stroke="#2a1a10" stroke-width="4" fill="none" stroke-linecap="round"/>';
  return `<svg class="masc ${cls||''}" viewBox="0 0 200 200" aria-label="ヤクまる"><defs><pattern id="${u}dk" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#f4ecdc"/><path d="M0,16 L8,0 L16,16Z" fill="#d6344a"/><path d="M4,16 L8,8 L12,16Z" fill="#1d1d3a"/><rect y="0" width="16" height="3" fill="#ff8a1f"/></pattern><radialGradient id="${u}fur" cx=".4" cy=".35"><stop offset="0" stop-color="#a7714b"/><stop offset="1" stop-color="#6e4428"/></radialGradient></defs>
  <ellipse cx="100" cy="190" rx="56" ry="8" fill="rgba(0,0,0,.15)"/>
  <rect x="62" y="160" width="20" height="28" rx="9" fill="#5a361f"/><rect x="118" y="160" width="20" height="28" rx="9" fill="#5a361f"/>
  <ellipse cx="100" cy="148" rx="62" ry="40" fill="url(#${u}fur)"/>
  <path d="M46,72 Q18,62 26,34" stroke="#f3e6cc" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M154,72 Q182,62 174,34" stroke="#f3e6cc" stroke-width="11" fill="none" stroke-linecap="round"/>
  <circle cx="100" cy="100" r="58" fill="url(#${u}fur)"/>
  ${[60,74,88,100,112,126,140].map((x,i)=>`<circle cx="${x}" cy="${66+(i%2)*6}" r="15" fill="#f3e3c4"/>`).join('')}
  <path d="M64,58 L136,58 L128,22 Q100,12 72,22 Z" fill="url(#${u}dk)" stroke="#2a1a10" stroke-width="3"/><rect x="62" y="54" width="76" height="9" rx="4" fill="#1d1d3a"/>
  ${eyes}<ellipse cx="68" cy="116" rx="10" ry="6" fill="#ff8fa5" opacity=".8"/><ellipse cx="132" cy="116" rx="10" ry="6" fill="#ff8fa5" opacity=".8"/>
  <ellipse cx="100" cy="124" rx="28" ry="18" fill="#e9c9a1"/><ellipse cx="91" cy="119" rx="4" ry="3" fill="#5a361f"/><ellipse cx="109" cy="119" rx="4" ry="3" fill="#5a361f"/>${mouth}</svg>`}
const MASC_LINES=[['きょうも いっしょに がんばるのだ！','आज पनि सँगै मेहनत गरौं!','Let us do our best today too!'],['れんぞく きろくを のばすのだ！','लगातार रेकर्ड बढाऔं!','Keep your streak going!'],['ガチャで レアキャラを ねらうのだ！','ग्याचामा दुर्लभ साथी खोजौं!','Aim for a rare buddy in the gacha!'],['にがてを なくせば つよく なるのだ！','कमजोरी हटाए बलियो बनिन्छ!','Beat your weak points to get stronger!'],['ミッションを クリアして コインを ゲットなのだ！','मिसन पूरा गरेर कोइन पाऔं!','Clear missions to earn coins!']];

/* ---------- progress ---------- */
const INT=[0,.2,1,3,7,16,35].map(d=>d*DAY);
const mcache={};
function mastery(p,lv){const its=ITEMS.filter(x=>x.lv===lv);if(!its.length)return 0;return its.filter(x=>(p.stats[x.id]||{}).b>=2).length/its.length}
/* レベル解放（v5.36〜）: p.start ＝ いま あそべる いちばん 上の レベル。p.start の もぎしけんに ごうかくすると 1つ 上が ひらく（finish）。
   前の しくみ（1つ下の 習熟度50%）で ひらいていた レベルと、すでに ごうかくした もぎしけんの 1つ上は、1回だけ p.start に 入れて そのまま のこす */
function migUL(p){if(p.ul2)return;let s=p.start||5;for(const l of [4,3,2,1])if(mastery(p,l+1)>=.5)s=Math.min(s,l);p.mbest=p.mbest||{};(p.moshi||[]).forEach(m=>{const t=(m.g||0)+(m.r||0)+(m.l||0),b=p.mbest[m.lv];if(!b||t>b.tot)p.mbest[m.lv]={tot:t,pass:!!(m.pass||(b&&b.pass))};else if(m.pass)b.pass=true;if(m.pass&&m.lv>1)s=Math.min(s,m.lv-1)});p.start=s;p.ul2=1;save()}
function unlocked(p,lv){migUL(p);return lv===5||p.start<=lv}
const MLINE={5:80,4:90,3:95,2:90,1:100};
/* ホームの「つぎの レベルを ひらくには」カード */
function unlockCard(p){const l=p.sel,b=(p.mbest||{})[l];const best=b?`${T('ベスト','उत्तम','Best')} <b>${b.tot}</b>/180${b.pass?' ✅':''}`:T('まだ うけていません','अहिलेसम्म दिनुभएको छैन','Not taken yet');
 const head=l===1?T('N1 の もぎしけん','N1 नमुना परीक्षा','N1 mock exam'):p.start<l?`✅ ${T(`N${l-1} は ひらいています`,`N${l-1} खुलिसकेको छ`,`N${l-1} is open`)}`:`🔒 ${T(`N${l-1} は N${l} の もぎしけんに ごうかくすると ひらきます`,`N${l} को नमुना परीक्षा पास गरेपछि N${l-1} खुल्छ`,`Pass the N${l} mock exam to unlock N${l-1}`)}`;
 return`<div class="card" id="ulcard" style="margin-bottom:14px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center;text-align:left"><div><div style="font-weight:900;font-size:16px">${head}</div><div class="mut" style="font-size:14px">${T('ごうかくライン','उत्तीर्ण रेखा','Pass line')} ${MLINE[l]}/180 ・ ${best}</div></div><button class="btn y" id="moshigo2" style="white-space:nowrap">${im('1f4dd','')} N${l} ▶</button></div>`}
const lvOf=xp=>Math.floor(Math.sqrt(xp/40))+1;const lvXp=l=>40*(l-1)*(l-1);
function streakNow(p){const t=NOW();return(p.lastDay===dk(t)||p.lastDay===dk(t-DAY))?p.streak:0}
function addXp(p,x){const t=NOW(),today=dk(t);if(p.todayDay!==today){p.todayDay=today;p.todayXp=0}
  if(p.lastDay!==today){if(p.lastDay===dk(t-DAY))p.streak++;else if(p.freeze>0&&p.lastDay===dk(t-2*DAY)){p.freeze--;p.streak++}else p.streak=1;p.lastDay=today}
  const L0=lvOf(p.xp);ensureSeason(p);ensurePass(p);p.xp+=x;p.pxp=(p.pxp||0)+x;p.todayXp+=x;rollWeek(p);p.weekXp+=x;const lg=p.log[today]||(p.log[today]={xp:0,ok:0,ng:0,sec:0});lg.xp+=x;return lvOf(p.xp)>L0}
function logAns(p,kind,ok){const t=dk(NOW());const lg=p.log[t]||(p.log[t]={xp:0,ok:0,ng:0,sec:0});ok?lg.ok++:lg.ng++;const ty=p.typ[kind]||(p.typ[kind]=[0,0]);ty[ok?0:1]++}
const GOAL=100;
const BADGES=[['first','1f3c5','はじめの いっぽ','पहिलो कदम','First step',p=>p.sessions>=1],['c10','1f525','10コンボ','लगातार १०','10 combo',p=>p.best>=10],['c20','1f4ab','20コンボ','लगातार २०','20 combo',p=>p.best>=20],['s3','1f4c5','3にち れんぞく','३ दिन लगातार','3-day streak',p=>p.streak>=3],['s7','1f525','7にち れんぞく','७ दिन लगातार','7-day streak',p=>p.streak>=7],['s30','1f451','30にち れんぞく','३० दिन लगातार','30-day streak',p=>p.streak>=30],['xp1k','1f4af','1000 XP','१००० XP','1000 XP',p=>p.xp>=1000],['xp5k','1f48e','5000 XP','५००० XP','5000 XP',p=>p.xp>=5000],['boss','1f479','ボス げきは','बोस जित','Boss defeated',p=>p.boss>=1],['read','1f4d6','どくしょか','पाठक','Reader',p=>Object.keys(p.readDone).length>=3],['dex','1f3b0','コレクター','सङ्कलक','Collector',p=>Object.keys(p.coll).length>=10],
 ...LV.map(l=>['n'+l,'1f3c6','N'+l+' マスター','N'+l+' मास्टर','N'+l+' master',p=>mastery(p,l)>=.8])];
function checkBadges(p){const nw=[];BADGES.forEach(b=>{if(!p.badges.includes(b[0])&&b[5](p)){p.badges.push(b[0]);nw.push(b)}});return nw}
function boosted(p){return p.boostUntil>NOW()}

/* ---------- missions ---------- */
const MPOOL=[['ok',15,'15もん せいかい','१५ प्रश्न सही','15 correct answers',60,'2705'],['ok',40,'40もん せいかい','४० प्रश्न सही','40 correct answers',120,'2705'],['combo',5,'5コンボ','लगातार ५ सही','5 combo',60,'1f525'],['combo',12,'12コンボ','लगातार १२ सही','12 combo',120,'1f525'],['sess',2,'クイズを 2かい クリア','२ पटक क्विज','Clear 2 quizzes',60,'1f3af'],['g',1,'ぶんぽうクイズ 1かい','व्याकरण क्विज १ पटक','1 grammar quiz',50,'1f9e9'],['read',1,'ちょうぶんを 1つ よむ','१ लामो पाठ पढ्ने','Read 1 passage',80,'1f4d6'],['lis',1,'きくクイズ 1かい','सुन्ने क्विज १ पटक','1 listening quiz',50,'1f442'],['boss',1,'ボスせんに ちょうせん','बोससँग लड्ने','Challenge the boss',80,'1f479'],['mini',1,'ミニゲームで あそぶ','मिनी गेम खेल्ने','Play a mini game',40,'1f3ae'],['gd',3,'ぶんぽうかいせつを 3つ よむ','व्याकरण व्याख्या ३ वटा','Read 3 grammar notes',50,'1f4da'],['kj',1,'かんじの れんしゅう 1かい','कान्जी अभ्यास १ पटक','1 kanji practice',50,'1f4dd']];
function missions(p){const t=dk(NOW());if(!p.mis||p.mis.day!==t){let s=[...t].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;const types=new Set(),list=[];const pool=MPOOL.map((m,i)=>i);while(list.length<3){s=(s*16807)%2147483647;const i=pool[s%pool.length];if(types.has(MPOOL[i][0]))continue;types.add(MPOOL[i][0]);list.push({i,prog:0,done:false,claimed:false})}p.mis={day:t,list}}return p.mis}
function mission(type,n,mode){const p=P();if(!p)return;const ms=missions(p);ms.list.forEach(m=>{const d=MPOOL[m.i];if(d[0]!==type||m.done)return;m.prog=mode==='max'?Math.max(m.prog,n):m.prog+n;if(m.prog>=d[1]){m.prog=d[1];m.done=true;toast(`ミッション クリア！<span class="sub">${NE(d[3],d[4])}</span>`,'1f3af');voice('mission');sfx.win()}});save()}

/* ---------- league (CPU rivals) ---------- */
const TIERS=[['ブロンズ','काँसा','Bronze','#c97a3f'],['シルバー','चाँदी','Silver','#9aa6b8'],['ゴールド','सुन','Gold','#ffb800'],['プラチナ','प्लाटिनम','Platinum','#30c5c9'],['ダイヤ','हिरा','Diamond','#4f8bff'],['レジェンド','लेजेन्ड','Legend','#ff4fa0']];
const RIVALS=['Sita','Hari','たけし','Bikash','ゆい','Anita','けんた','Suman','Pooja'];
function rollWeek(p){const w=weekKey(NOW());if(p.week===w)return null;let msg=null;if(p.week){const r=leagueRank(p,p.week,true);if(r<=3&&p.league<TIERS.length-1){p.league++;p.coins+=200;msg=['up',r]}else if(r>=9&&p.league>0){p.league--;msg=['down',r]}else msg=['stay',r]}p.week=w;p.weekXp=0;return msg}
function rivals(p,w,end){const days=end?7:((new Date().getDay()+6)%7)+1;const base=180*(1+p.league*.7);return RIVALS.map((n,i)=>{let s=[...(w+n)].reduce((a,c)=>a*33+c.charCodeAt(0)|0,5)>>>0;s=(s*16807)%2147483647;const f=.25+(s%1000)/700;return{n,xp:Math.round(base*f*days/7*(1+i*.02))}})}
function leagueRank(p,w,end){const all=rivals(p,w,end).concat([{n:'me',xp:p.weekXp}]).sort((a,b)=>b.xp-a.xp);return all.findIndex(x=>x.n==='me')+1}

/* ---------- routing ---------- */
let route='home';
const NAV=[['home','1f3d4','ホーム','होम','Home'],['kanji','1f4dd','かんじ','कान्जी','Kanji'],['dict','1f4da','ぶんぽう','व्याकरण','Grammar'],['read','1f4d6','どっかい','पढाइ','Reading'],['game','1f3ae','ゲーム','गेम','Games'],['rec','1f4c8','きろく','रेकर्ड','Records']];
function renderNav(){$('#nav').innerHTML=NAV.map(n=>`<button data-r="${n[0]}" class="${route===n[0]?'on':''}">${im(n[1],'')}<span>${n[2]}</span></button>`).join('')}
$('#nav').onclick=e=>{const b=e.target.closest('[data-r]');if(b){sfx.tap();go(b.dataset.r)}};
function go(r,arg){route=r;document.body.dataset.r=r;$('#quiz').hidden=true;$('#view').hidden=false;const p=P();if(!p&&r!=='prof'){route='prof'}
  $('#nav').hidden=route==='prof';renderNav();window.scrollTo(0,0);
  ({kanji:vKanji,kcard:vKcard,write:vWrite,ono:vOno,rankres:vRankRes,pass:vPass,prof:vProf,home:vHome,dict:vDict,gd:vGd,read:vRead,reader:vReader,game:vGame,dex:vDex,rec:vRec,res:vRes,diff:vDiff})[route](arg)}
function topbar(p){const st=streakNow(p);const L=lvOf(p.xp);
  return `<div class="topbar"><button class="av${tierIdx(p.rp||0)>=6?' legend':''}" id="tav" style="cursor:pointer;border:4px solid ${tierOf(p.rp||0).c};box-shadow:0 0 0 3px #fff,0 0 14px ${tierOf(p.rp||0).c}">${p.avatar?im(p.avatar,''):esc(p.name.slice(0,1))}</button>
  <div class="grow" style="min-width:110px"><b>${esc(p.name)}</b> <span class="mut">Lv.${L}</span>${p.title?` <span style="font-size:12px;font-weight:900;color:#fff;background:linear-gradient(90deg,#8f5bff,#ff5fa8);border-radius:8px;padding:1px 6px">${esc(TITLES[p.title][0])}</span>`:''}<div class="xpbar"><b style="width:${(p.xp-lvXp(L))/(lvXp(L+1)-lvXp(L))*100}%"></b></div></div>
  <span class="pill">${im('1f525',st?'flame':'')}${st}</span><span class="pill" id="coinpill">${im('1fa99','')}${p.coins}</span><span class="pill">${im('1f39f','')}${p.tickets}</span>
  <button class="pill" id="langb" aria-label="language">${DB.lang==='both'?'ने+EN':DB.lang==='ne'?'नेपाली':'EN'}</button></div>`}
function bindTop(){const l=$('#langb');if(l)l.onclick=()=>{DB.lang=DB.lang==='both'?'ne':DB.lang==='ne'?'en':'both';save();applyLang();go(route)};const a=$('#tav');if(a)a.onclick=()=>go('dex')}

/* ---------- splash ---------- */
function splash(){const s=$('#splash');s.hidden=false;
  s.innerHTML=`<div class="rays" style="opacity:.6"></div><div class="in">${BR.name||BR.logo?`<div class="brand">${BR.logo?`<img src="${esc(BR.logo)}" alt="">`:''}${BR.name?`<span>${esc(BR.name)}</span>`:''}<small>提供 / प्रस्तुतकर्ता / Presented by</small></div>`:''}
  ${masc('h')}<h1 style="color:#fff;-webkit-text-stroke:2px #22184a;text-shadow:0 5px 0 #22184a">にほんごヤトラ</h1><b class="ne" style="font-size:19px">जापानी भाषाको यात्रा · Japanese Journey</b><span class="tapgo">タップして スタート ▶</span><span class="note" style="color:#22184a">VOICEVOX:ずんだもん</span><span style="position:absolute;right:8px;bottom:6px;font-size:11px;color:#22184a;opacity:.6" data-ylog>${window.YATRA_VER}</span></div>`;
  s.onclick=()=>{warm();playKey(kk('にほんごヤトラ'));s.style.transition='opacity .4s';s.style.opacity='0';setTimeout(()=>{s.hidden=true;s.style.opacity=''},400);boot()}}

/* ---------- profiles ---------- */
let startSel='5';
function vProf(){$('#view').innerHTML=`<div class="wrap"><div class="masc-row">${masc('h')}<div class="bubble">${T('ようこそ！ぼくは ヤクまる。','स्वागत छ! म याकमारु हुँ।','Welcome! I am Yakumaru.')}</div></div>
 <h1>にほんごヤトラ</h1><p class="ne" style="font-weight:800">N5 → N1 · जापानी भाषाको यात्रा</p><p class="en mut">Japanese journey from N5 to N1</p>
 <div class="gl" id="plist">${DB.profiles.map(p=>`<button class="gi" data-id="${esc(p.id)}"><span class="av">${p.avatar?im(p.avatar,''):esc(p.name.slice(0,1))}</span><span><b>${esc(p.name)}</b><br><span class="mut">Lv.${lvOf(p.xp)} · N${p.sel} · ${p.xp} XP</span></span></button>`).join('')}</div>
 <div class="card" style="margin-top:14px"><h2 style="margin-top:0">${T('あたらしく はじめる','नयाँ सुरु','Start new')}</h2>
 <form id="newf"><label for="nm">${T('なまえ','नाम','Name')}</label><input class="input" id="nm" maxlength="16" autocomplete="off" placeholder="Ram / ラム">
 <p class="note" style="margin-top:8px">${NE('सुरुमा जापानी तह जाँच हुन्छ (२–५ मिनेट)। नतिजाअनुसार खेल्न मिल्ने तह खुल्छ।','First, a short level test (2–5 min) decides which levels you can play.')}</p>
 <p style="margin-top:12px"><button class="btn g full">${im('1f3af','')} ${T('レベルテスト スタート！','तह जाँच सुरु!','Start level test!')}</button></p><p><button type="button" class="btn w full" id="skipt">${T('テストなしで N5から','जाँच बिना N5 बाट','Skip test, start at N5')}</button></p></form></div>
 <details class="card" style="margin-top:14px"><summary>${T('データを うつす','अर्को फोनबाट डाटा','Import data')}</summary><textarea class="input" id="impt" rows="3"></textarea><p><button class="btn" id="impb" type="button">${T('よみこむ','ल्याउनुहोस्','Import')}</button> <span id="impm" class="mut"></span></p></details></div>`;
 $('#plist').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;DB.cur=b.dataset.id;save();enterHome()};
 const mk=test=>{const n=$('#nm').value.trim();if(!n){$('#nm').focus();$('#nm').placeholder='なまえ / नाम / name';return}const p=newProfile(n,5);if(!test)p.placed=1;DB.profiles.push(p);DB.cur=p.id;save();if(test)startQuiz('place');else enterHome()};
 $('#newf').onsubmit=e=>{e.preventDefault();mk(true)};$('#skipt').onclick=()=>mk(false);
 $('#impb').onclick=()=>{try{const p=JSON.parse(decodeURIComponent(escape(atob($('#impt').value.trim()))));if(!p||!p.stats||!p.name)throw 0;if(DB.profiles.some(x=>x.id===p.id))p.id='u'+NOW().toString(36);DB.profiles.push(norm(p));DB.cur=p.id;save();enterHome()}catch(e){$('#impm').textContent='コードが ちがいます / कोड मिलेन / Invalid code'}}}

/* ---------- login bonus ---------- */
const LOGIN_R=[30,50,80,100,150,200,'t'];
function enterHome(){go('home');const p=P();const t=dk(NOW());const lw=rollWeek(p);ensurePass(p);
  if(p.lastLogin!==t){p.lastLogin=t;const d=p.loginN%7;const r=LOGIN_R[d];if(r==='t')p.tickets++;else p.coins+=r;p.loginN++;save();
    const o=ov(`<div class="modal" style="position:relative;overflow:hidden"><h2 style="margin-top:0">${T('ログインボーナス！','लगइन बोनस!','Login bonus!')}</h2>${masc('h')}
    <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:10px 0">${LOGIN_R.map((x,i)=>`<div style="border-radius:12px;padding:4px 0;border:3px solid ${i===d?'var(--pink)':'var(--line)'};background:${i<d?'#d8ffe6':i===d?'#ffe0f0':'#fff'};${i===d?'animation:pulse 1s infinite':''}"><small>${i+1}</small>${im(x==='t'?'1f39f':'1fa99','')}<b style="display:block;font-size:13px">${x==='t'?'×1':x}</b></div>`).join('')}</div>
    <p style="font-size:26px;font-weight:900">${r==='t'?im('1f39f')+' ガチャけん ×1':im('1fa99')+' +'+r}</p><button class="btn g full" id="okb">${T('うけとる','लिनुहोस्','Collect')}</button></div>`);
    setTimeout(()=>{voice('login');sfx.win();confetti(80)},150);
    o.querySelector('#okb').onclick=e=>{const[x,y]=ctr(e.target);burst(x,y,40);sfx.coin();o.remove();go('home');if(lw)leagueMsg(lw)}}
  else if(lw)leagueMsg(lw);if(p.lastPassMsg){const m=p.lastPassMsg;p.lastPassMsg=null;save();setTimeout(()=>{toast(`${T('シーズンパス NEW WEEK!','सिजन पास नयाँ हप्ता!','Season pass: new week!')} ${m[0]?im('1fa99','')+'+'+m[0]:''} ${m[1]?im('1f39f','')+'×'+m[1]:''} <span class="sub">${NE('लिन बिर्सेको इनाम दिइयो','Unclaimed rewards added')}</span>`,'1f39f');sfx.coin()},p.lastSeasonMsg?3600:600)}if(p.lastSeasonMsg){const m=p.lastSeasonMsg;p.lastSeasonMsg=null;save();setTimeout(()=>{toast(`NEW SEASON! ${m[0]} ${NE('इनाम','reward')} +${m[1]}`,'1f3c6');confetti(150);sfx.lvup()},800)}}
function leagueMsg(lw){const p=P();const t=TIERS[p.league];toast(lw[0]==='up'?`${t[0]}リーグに しょうかく！ +200 <span class="sub">${NE('लिग माथि!','Promoted!')}</span>`:lw[0]==='down'?`リーグ ダウン… <span class="sub">${NE('फेरि माथि जाऔं!','Climb back up!')}</span>`:`せんしゅう ${lw[1]}い`,'1f3c6')}

/* ---------- home ---------- */
function vHome(){const p=P();if(!p)return go('prof');if(!unlocked(p,p.sel))p.sel=5;const ms=missions(p);
 const due=ITEMS.filter(x=>x.lv===p.sel&&p.stats[x.id]&&p.stats[x.id].d<=NOW()).length;
 const weak=ITEMS.concat(KITEMS,NITEMS).filter(x=>p.stats[x.id]&&p.stats[x.id].w>0&&p.stats[x.id].b<3).length;
 const L=pick(MASC_LINES);const g=Math.min(1,(p.todayDay===dk(NOW())?p.todayXp:0)/GOAL);
 const M=[['vocab','1f9e0','ことば','शब्द','Vocabulary','#2f6bff','#1b45c4',due],['kanji','1f4dd','かんじ','कान्जी','Kanji','#ff4757','#c22a37'],['ono','1f4a5','オノマトペ','अनुकरणात्मक शब्द','Onomatopoeia','#ff5fa8','#c8337c'],['grammar','1f9e9','ぶんぽう','व्याकरण','Grammar','#1fc46b','#0f8a48'],['order','1f3af','ならべる','वाक्य क्रम','Word order','#8f5bff','#5f33c9'],['chokai','1f3a7','ちょうかい','सुनाइ (JLPT)','Listening (JLPT)','#ff8a1f','#c45f00'],['listen','1f442','ききわけ','उच्चारण भेद','Sound drills','#00a6b8','#007a88'],['diff','1f1f3-1f1f5','ちがい','नेपाली र जापानीको भिन्नता','Nepali vs Japanese','#dc143c','#003893'],['review','1f4aa','にがて','कमजोर ठाउँ','Weak points','#ff5fa8','#c8337c',weak],['boss','1f479','ボスせん','बोस ×2 XP','Boss ×2 XP','#22184a','#000'],['read','1f4d6','どっかい','लामो पाठ','Reading','#3d4fd6','#2a37a0']];
 const riv=rivals(p,p.week||weekKey(NOW())).concat([{n:'me',xp:p.weekXp}]).sort((a,b)=>b.xp-a.xp);const myR=riv.findIndex(x=>x.n==='me');const tier=TIERS[p.league];
 const show=riv.map((r,i)=>[r,i]).filter(([r,i])=>i<3||Math.abs(i-myR)<=1);
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}
 ${boosted(p)?`<div class="card" style="background:linear-gradient(90deg,#ffe0f0,#fff3c4);margin-bottom:10px;padding:8px 14px;font-weight:900">${im('1f680')} XP ×2 ブースト ${Math.ceil((p.boostUntil-NOW())/60000)}ふん</div>`:''}
 ${instCard()}
 <div class="masc-row">${masc('n')}<div class="bubble">${T(L[0],L[1],L[2])}</div></div>
 ${goalHero(p,g)}<div id="tgoal">${timeGoal(p)}</div>
 <div class="fig" id="mtn" role="img" aria-label="map"></div>
 <div class="lvtabs" id="lvtabs">${LV.map(l=>{const u=unlocked(p,l),m=Math.round(mastery(p,l)*100);return`<button class="lvt${p.sel===l?' on':''}" data-l="${l}" ${u?'':'disabled'}><b>N${l}</b><small>${u?m+'%':'🔒'}</small></button>`}).join('')}</div>
 ${unlockCard(p)}
 ${rankHero(p)}
 <div class="modes" id="modes">${M.map(m=>`<button class="mode" data-m="${m[0]}" style="background:linear-gradient(160deg,${m[5]},${m[6]});box-shadow:0 6px 0 ${m[6]}">${im(m[1],'')}${m[7]?`<em>${m[7]}</em>`:''}<b>${m[2]}</b><span class="sub">${NE(m[3],m[4])}</span></button>`).join('')}</div>
 ${kHome(p)}
 ${passCard(p)}
 <div class="card" id="realboard" hidden style="margin-top:14px"></div>
 <div class="row2"><div class="card"><h2 style="margin:0 0 6px">${im('1f3af')} ${T('きょうの ミッション','आजको मिसन','Daily missions')}</h2>
  ${ms.list.map((m,i)=>{const d=MPOOL[m.i];return`<div class="mis">${im(d[6],'')}<div><b>${d[2]}</b><span class="sub">${NE(d[3],d[4])}</span><div class="minibar"><b style="width:${m.prog/d[1]*100}%"></b></div></div>${m.claimed?'<span class="mut">✔</span>':m.done?`<button class="btn y" data-claim="${i}" style="min-height:40px;padding:6px 10px;animation:pulse 1s infinite">${im('1fa99')}${d[5]}</button>`:`<span class="mut">${m.prog}/${d[1]}</span>`}</div>`}).join('')}</div>
  <div class="card"><h2 style="margin:0 0 6px">${im('1f3c6')} <span style="color:${tier[3]}">${tier[0]}</span> ${T('リーグ','लिग','League')}</h2><p class="note">${NE('हप्ताको XP · माथिका ३ जना माथिल्लो लिगमा (CPU प्रतिद्वन्द्वी)','Weekly XP · Top 3 promote (CPU rivals)')}</p>
  ${show.map(([r,i])=>`<div class="lg${r.n==='me'?' me':''}"><span class="rk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="av" style="width:30px;height:30px;font-size:13px;border-width:2px;background:${r.n==='me'?'var(--pink)':'#9a8fd0'}">${r.n==='me'?(p.avatar?im(p.avatar,''):esc(p.name.slice(0,1))):esc(r.n.slice(0,1))}</span><span>${r.n==='me'?esc(p.name):esc(r.n)+' <small class="mut">CPU</small>'}</span><b>${r.xp}</b></div>`).join('')}</div></div>
 <div class="row2"><div class="card" style="display:flex;gap:14px;align-items:center"><svg viewBox="0 0 80 80" style="width:84px;height:84px;flex:none"><circle cx="40" cy="40" r="32" fill="none" stroke="#ffeec4" stroke-width="11"/><circle cx="40" cy="40" r="32" fill="none" stroke="${g>=1?'#1fc46b':'#ff8a1f'}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${201*g} 201" transform="rotate(-90 40 40)"/><text x="40" y="47" text-anchor="middle" style="font-size:18px">${Math.round(g*100)}%</text></svg><div><b>${T('きょうの もくひょう','आजको लक्ष्य','Daily goal')}</b><div class="mut">${p.todayDay===dk(NOW())?p.todayXp:0} / ${GOAL} XP</div></div></div>
  <div class="card"><b>${T('バッジ','ब्याज','Badges')}</b> <span class="mut">${p.badges.length}/${BADGES.length}</span><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${BADGES.map(b=>`<img src="${IMG(b[1])}" title="${esc(b[2])}" style="width:34px;height:34px;${p.badges.includes(b[0])?'':'filter:grayscale(1) opacity(.3)'}">`).join('')}</div></div></div>
 <h2>${im('1f1f3-1f1f5')} ${T('ネパール人のための ポイント','नेपालीका लागि विशेष','Tips for Nepali speakers')}</h2>
 <div class="gl">${TIPS.map(t=>`<div class="card"><b style="font-size:18px">${t[0]}</b><p class="ne">${t[1]}</p><p class="en mut">${t[2]}</p></div>`).join('')}</div>
 <details class="card" style="margin-top:12px"><summary>${T('ひらがな ＋ देवनागरी','हिरागाना तालिका','Hiragana chart')}</summary><div class="kana" id="kana">${D.KANA.map(k=>`<button data-k="${k[0]}"><b>${k[0]}</b><small>${k[1]} · ${k[2]}</small></button>`).join('')}</div></details></div>`;
 bindTop();drawMtn();renderBoard();if(window.YBoard&&!p.bstarter){const wt=()=>{if(route!=='home'||P().bstarter)return;if(document.querySelector('.modal,#bdo'))return setTimeout(wt,800);YBoard.welcome()};setTimeout(wt,700)}const gh=$('#ghgo');if(gh)gh.onclick=()=>{sfx.tap();startQuiz('vocab')};const rk=$('#rankgo');if(rk)rk.onclick=()=>{sfx.tap();startQuiz('ranked')};const mg=$('#moshigo');if(mg)mg.onclick=()=>{sfx.tap();startQuiz('moshi')};const mg2=$('#moshigo2');if(mg2)mg2.onclick=()=>{sfx.tap();startQuiz('moshi')};const pc=$('#passgo');if(pc)pc.onclick=()=>go('pass');const kh=$('#khome');if(kh)kh.onclick=()=>{sfx.tap();p.kjLv=p.sel;save();go('kanji')};
 $('#lvtabs').onclick=e=>{const b=e.target.closest('[data-l]');if(!b||b.disabled)return;p.sel=+b.dataset.l;save();sfx.tap();go('home')};
 $('#modes').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;sfx.tap();const m=b.dataset.m;if(m==='read')go('read');else if(m==='diff')go('diff');else if(m==='kanji')go('kanji');else if(m==='ono')go('ono');else startQuiz(m)};
 $('#kana').onclick=e=>{const b=e.target.closest('[data-k]');if(b)say(b.dataset.k)};
 $('#view').querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{const m=ms.list[+b.dataset.claim];const d=MPOOL[m.i];m.claimed=true;p.coins+=d[5];addXp(p,20);save();const[x,y]=ctr(b);burst(x,y,60,10);sfx.coin();floatTxt('+'+d[5],x,y);const sy=scrollY;go('home');scrollTo(0,sy)});
 const mc=$('.masc-row .masc');if(mc)mc.onclick=()=>{mc.classList.remove('jump');void mc.offsetWidth;mc.classList.add('jump');voice(pick(['ok','combo','login']));const[x,y]=ctr(mc);burst(x,y,20)}}
/* ゴール勾配効果（ゴールが近いほど がんばれる）＋ やりかけ効果。「あと○XP」を いちばん上に 大きく */
/* 1日の 目標時間（v5.51）: アプリを つかった 時間（p.use、report.js が 数える）が 30分に なった 日に 1回だけ コイン+100。
   ホームに いまの 分数を 出す。ごほうびを わたした 日は p.tgDay（日付）。進み具合（stats）は さわらない */
const TGOAL=30,TGOAL_COIN=100;
function timeGoal(p){const m=useMin(p).today,done=p.tgDay===dk(NOW()),r=Math.min(1,m/TGOAL);
 return`<div class="card" style="display:flex;gap:10px;align-items:center;margin:8px 0;padding:10px 14px">${im(done?'1f3c6':'23f1','')}<div style="flex:1;min-width:0"><b>${done?T('きょうの 30ぷん クリア！','आजको ३० मिनेट पूरा!','30 minutes done today!'):T(`きょう ${m}ぷん / ${TGOAL}ぷん`,`आज ${m} / ${TGOAL} मिनेट`,`Today ${m} / ${TGOAL} min`)}</b>
 <div class="xpbar" style="margin:4px 0"><b style="width:${Math.max(3,r*100)}%"></b></div><small class="mut">${done?NE(`+${TGOAL_COIN} कोइन पाउनुभयो`,`You got +${TGOAL_COIN} coins`):NE(`${TGOAL} मिनेट पुगेपछि +${TGOAL_COIN} कोइन`,`+${TGOAL_COIN} coins at ${TGOAL} minutes`)}</small></div></div>`}
function tgCheck(){try{const p=P();if(!p)return;const d=dk(NOW());if(p.tgDay!==d&&useMin(p).today>=TGOAL){p.tgDay=d;p.coins=(p.coins||0)+TGOAL_COIN;save();toast(`${T('きょうの 30ぷん クリア！','आजको ३० मिनेट पूरा!','30 minutes today!')} +${TGOAL_COIN}`,'1fa99');try{sfx.coin()}catch(e){}}
 const el=document.getElementById('tgoal');if(el&&route==='home')el.innerHTML=timeGoal(p)}catch(e){}}
setInterval(tgCheck,30000);
function goalHero(p,g){const xp=p.todayDay===dk(NOW())?p.todayXp:0,need=Math.max(0,GOAL-xp),st=streakNow(p),done=g>=1;
 return`<div class="ghero${done?' done':''}"><div class="ghc">${im(done?'1f3c6':'1f381','')}</div><div class="ght">
  <b>${done?T('きょうの ゴール クリア！','आजको लक्ष्य पूरा!','Daily goal cleared!'):`${T('ゴールまで あと','लक्ष्यसम्म','To goal')} <em>${need}</em> XP`}</b>
  <div class="ghbar"><i style="width:${Math.max(4,g*100)}%"></i>${[.25,.5,.75].map(k=>`<s style="left:${k*100}%" class="${g>=k?'on':''}"></s>`).join('')}</div>
  <small>${st>0?`🔥 ${st}${T('日 れんぞく！','दिन लगातार!','-day streak!')} ${done?'':NE('आज नखेले ० हुन्छ','Skip today and it resets')}`:NE('आज सुरु गर्नुहोस्!','Start your streak today!')}</small></div>
  <button class="ghgo" id="ghgo">▶<span>START</span></button></div>`}
const TIPS=[['ごじゅん（語順）は おなじ！','नेपाली र जापानी दुवैमा क्रिया वाक्यको अन्तिममा आउँछ (SOV)। म भात खान्छु → わたしは ごはんを たべます।','Nepali and Japanese both put the verb at the end (SOV).'],['じょし ＝ विभक्ति','ले/चाहिँ → が/は · लाई → に/を · मा → に/で · बाट → から · सम्म → まで · को → の · सँग → と','Particles work like Nepali postpositions.'],['は と が','नेपालीमा "ले" एउटै, जापानीमा दुई। は = विषय ("चाहिँ"), が = नयाँ कुरा। "को आयो?" → だれが きましたか।','は marks the topic, が marks new information.'],['のばす おと・ちいさい っ','おばさん (आन्टी) ≠ おばあさん (हजुरआमा) · きて (आऊ) ≠ きって (टिकट)। "पक्का" को "क्क" जस्तै रोकिनुहोस्।','Long vowels and small っ change meaning.'],['「つ」と「ざ」','つ = "त्सु" (ts), "चु" होइन। ざ・ず・ぜ・ぞ = "z" ध्वनि, "ज" होइन।','つ is "tsu"; ざ-row is a "z" sound, not "j".'],['けいご（敬語）','तँ / तिमी / तपाईं / हजुर जस्तै जापानीमा पनि तह छ। हाकिमलाई: いらっしゃいます (आउनुहुन्छ)। आफ्नो लागि: まいります।','Japanese politeness levels resemble Nepali honorifics.']];

/* ---------- mountain map ---------- */
const PATH=[[.06,.94],[.3,.86],[.16,.76],[.44,.68],[.3,.58],[.54,.5],[.4,.41],[.6,.33],[.48,.25],[.64,.18],[.7,.09]];
function drawMtn(){const s=$('#mtn');if(!s||!s.clientWidth)return;const p=P();if(!p)return;const W=s.clientWidth,H=s.clientHeight;const pt=PATH.map(a=>[a[0]*W,a[1]*H]);
 const t=LV.reduce((a,l)=>a+mastAll(p,l),0)/5;const seg=[];let tot=0;for(let i=1;i<pt.length;i++){const d=Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]);seg.push(d);tot+=d}
 let r=t*tot,cx0=pt[0][0],cy0=pt[0][1];for(let i=0;i<seg.length;i++){if(r<=seg[i]){const k=r/seg[i];cx0=pt[i][0]+(pt[i+1][0]-pt[i][0])*k;cy0=pt[i][1]+(pt[i+1][1]-pt[i][1])*k;break}r-=seg[i];cx0=pt[i+1][0];cy0=pt[i+1][1]}
 const fc=['#2f6bff','#ffffff','#ff4757','#1fc46b','#ffc82e'];let flags='';const n=Math.max(9,Math.round(W/30));for(let i=0;i<n;i++){const x=i/(n-1)*W,y=H*.04+Math.sin(i/(n-1)*Math.PI)*H*.08;flags+=`<path d="M${x-9},${y} L${x+9},${y+1} L${x},${y+24}Z" fill="${fc[i%5]}" stroke="rgba(0,0,0,.12)"/>`}
 let clouds='';for(let i=0;i<4;i++){const x=(i*.27+.05)*W,y=H*(.2+(i%2)*.12);clouds+=`<g opacity=".9" class="cl"><ellipse cx="${x}" cy="${y}" rx="${W*.07}" ry="${H*.035}" fill="#fff"/><ellipse cx="${x+W*.04}" cy="${y-H*.02}" rx="${W*.05}" ry="${H*.035}" fill="#fff"/></g>`}
 const st=[[0,'N5'],[2,'N4'],[4,'N3'],[6,'N2'],[8,'N1'],[10,'ゴール']];
 const avs=Math.min(W,H)*.13;
 s.innerHTML=`<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb3ff"/><stop offset=".7" stop-color="#bfe8ff"/><stop offset="1" stop-color="#fff2c2"/></linearGradient><linearGradient id="mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f9cff"/><stop offset="1" stop-color="#4459c9"/></linearGradient><radialGradient id="sun"><stop offset="0" stop-color="#fff7b0"/><stop offset=".5" stop-color="#ffd52e"/><stop offset="1" stop-color="#ffd52e" stop-opacity="0"/></radialGradient></defs>
 <image href="img/mtn_photo.webp" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMin slice"/>
 ${routeSvg(pt,seg,tot,t,cx0,cy0,W,H)}
 ${flags}
 <image href="${IMG('1f1f3-1f1f5')}" x="${W*.01}" y="${H*.62}" width="${H*.16}" height="${H*.16}"/><image class="rbob" href="${IMG('1f3c6')}" x="${pt[10][0]-H*.07}" y="${pt[10][1]-H*.17}" width="${H*.14}" height="${H*.14}"/>
 <image href="${IMG('1f338')}" x="${W*.82}" y="${H*.8}" width="${H*.13}" height="${H*.13}"/>
 ${(()=>{const cum=[0];seg.forEach((d,i)=>cum.push(cum[i]+d));const at=t*tot;let nx=-1;return st.map(a=>{const q=pt[a[0]],right=q[0]>W*.55,done=at>=cum[a[0]]-1,next=!done&&nx<0;if(next)nx=a[0];
  const lab=a[1]+(next?` あと${Math.max(1,Math.round((cum[a[0]]-at)/tot*100))}%`:'');const lw=lab.length*11+16,lx=right?q[0]-18-lw:q[0]+18;
  return`${next?`<circle class="rpulse" cx="${q[0]}" cy="${q[1]}" r="15" fill="none" stroke="#fff36b" stroke-width="4"/>`:''}<circle cx="${q[0]}" cy="${q[1]}" r="${next?13:11}" fill="${done?'url(#gold)':next?'#ff2e93':'#5b4a9a'}" stroke="#fff" stroke-width="3" filter="url(#gl)"/>${done?`<path d="M${q[0]-5},${q[1]} l4,4 l7,-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`:''}
  <rect x="${lx}" y="${q[1]-12}" width="${lw}" height="24" rx="12" fill="${done?'#ffb300':next?'#ff2e93':'rgba(34,24,74,.75)'}" stroke="#fff" stroke-width="2"/><text x="${lx+lw/2}" y="${q[1]+6}" text-anchor="middle" style="font-size:15px;fill:#fff;font-weight:900">${lab}</text>`}).join('')})()}
 <g transform="translate(${cx0},${cy0})"><g class="rspin"><path d="${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,b=a+.16;const R=avs*1.25;return`M0,0 L${Math.cos(a)*R},${Math.sin(a)*R} L${Math.cos(b)*R},${Math.sin(b)*R}Z`}).join(' ')}" fill="rgba(255,243,107,.55)"/></g><circle class="rpulse" r="${avs*.72}" fill="none" stroke="#fff36b" stroke-width="4"/><circle r="${avs*.62}" fill="url(#avg)" stroke="#fff" stroke-width="4" filter="url(#gl)"/>${p.avatar?`<image href="${IMG(p.avatar)}" x="${-avs/2}" y="${-avs/2}" width="${avs}" height="${avs}"/>`:`<text y="7" text-anchor="middle" style="font-size:18px">${esc(p.name.slice(0,1))}</text>`}</g>
 <rect x="${W-132}" y="${H-40}" width="122" height="30" rx="15" fill="url(#rb)" stroke="#fff" stroke-width="2"/><text x="${W-71}" y="${H-19}" text-anchor="middle" style="font-size:15px;fill:#fff;font-weight:900">ぜんたい ${Math.round(t*100)}%</text></svg>`}
/* 登頂ルート: 進んだぶんは虹色に光る太い道、のこりは流れる光の点。きらきらは道の上に */
function routeSvg(pt,seg,tot,t,cx0,cy0,W,H){const P2=a=>a.map(q=>q.join(',')).join(' ');let at=t*tot,done=[pt[0]];for(let i=0;i<seg.length;i++){if(at>=seg[i]){done.push(pt[i+1]);at-=seg[i]}else{done.push([cx0,cy0]);break}}
 let sp='';for(let i=0;i<9;i++){const k=(i+.5)/9*seg.length,j=Math.min(seg.length-1,Math.floor(k)),f=k-j,x=pt[j][0]+(pt[j+1][0]-pt[j][0])*f+(i%2?14:-14),y=pt[j][1]+(pt[j+1][1]-pt[j][1])*f;sp+=`<path class="rtw" style="animation-delay:${(i*.37)%2}s" d="M${x},${y-8} L${x+2.4},${y-2.4} L${x+8},${y} L${x+2.4},${y+2.4} L${x},${y+8} L${x-2.4},${y+2.4} L${x-8},${y} L${x-2.4},${y-2.4}Z" fill="#fff"/>`}
 return`<defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <linearGradient id="rb" gradientUnits="userSpaceOnUse" x1="0" y1="${H}" x2="${W*.4}" y2="0"><stop offset="0" stop-color="#ff2e93"/><stop offset=".25" stop-color="#ffb300"/><stop offset=".5" stop-color="#1fe08a"/><stop offset=".75" stop-color="#00c2ff"/><stop offset="1" stop-color="#b35bff"/></linearGradient>
 <radialGradient id="gold"><stop offset="0" stop-color="#fff7b0"/><stop offset="1" stop-color="#ff9d00"/></radialGradient><radialGradient id="avg"><stop offset="0" stop-color="#ffd1ea"/><stop offset="1" stop-color="#ff2e93"/></radialGradient></defs>
 <polyline points="${P2(pt)}" fill="none" stroke="rgba(34,24,74,.55)" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
 <polyline class="rflow" points="${P2(pt)}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="1 16" stroke-linecap="round" stroke-linejoin="round" filter="url(#gl)"/>
 <polyline points="${P2(done)}" fill="none" stroke="url(#rb)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" filter="url(#gl)"/>
 <polyline class="rflow2" points="${P2(done)}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 26" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>${sp}`}
const ro=new ResizeObserver(()=>{if(route==='home')drawMtn()});ro.observe(document.body);

/* ---------- quiz ---------- */
let Q=null;
// v5.44: ダミーに 正解と おなじ よみ・おなじ いみの ことばが 入らないように する（4択の 正解が 2つに ならないように）
const senses=(s,en)=>String(s||'').toLowerCase().replace(/\([^)]*\)|（[^）]*）/g,'').split(en?/[\/,;]| or /:/[\/,;、।]/).map(w=>(en?w.replace(/^\s*(to|a|an|the)\s+/,''):w).trim()).filter(w=>w.length>1);
function clash(a,b){if(!a||!b)return false;if(a.ka&&a.ka===b.ka)return true;if(a.jp&&a.jp===b.jp)return true;const e=senses(a.en,1),n=senses(a.ne);return senses(b.en,1).some(w=>e.includes(w))||senses(b.ne).some(w=>n.includes(w))}
function others(kind,lv,field,not,n,ref){const pool=ITEMS.filter(x=>x.kind===kind&&x[field]!==not&&!clash(ref,x));const out=[];for(const x of shuffle(pool.filter(x=>x.lv===lv)).concat(shuffle(pool.filter(x=>x.lv!==lv)))){if(!out.some(o=>o[field]===x[field]))out.push(x);if(out.length>=n)break}return out}
function meanChoice(x){return{key:x.ne,html:`<span class="ne">${esc(x.ne)}</span><span class="en">${esc(x.en)}</span>`}}
function prep(it,mode){if(it.kind==='nd')return prepND(it);if(it.kind.length===1&&'jwchn'.indexOf(it.kind)>=0)return prepK(it,mode);const q={it};
 if(it.kind==='v'){const subs=['j2n','n2j','lis','spell'];if(it.jp!==it.ka)subs.push('hyoki','hyoki');const sb=it.ms||(mode==='listen'?pick(['lis','spell']):mode==='place'?'j2n':pick(subs));const lab=it.jp===it.ka?it.ka:`${it.jp}（${it.ka}）`;q.say=it.ka;q.note=`<b>${esc(lab)}</b> = ${NE(esc(it.ne),esc(it.en))}`;
  if(sb==='j2n'){q.type=T('いみは？','अर्थ के हो?','What does it mean?');q.html=`<div class="qbig">${esc(it.jp)}</div>${it.jp!==it.ka?`<div class="mut" style="font-size:20px">${esc(it.ka)}</div>`:''}`;q.ch=shuffle([it,...others('v',it.lv,'ne',it.ne,3,it)]).map(meanChoice);q.ans=it.ne}
  else if(sb==='n2j'){q.type=T('にほんごで？','जापानीमा?','In Japanese?');q.html=`<div class="qbig" style="font-size:clamp(28px,8vw,44px)">${NE(esc(it.ne),esc(it.en))}</div>`;q.ch=shuffle([it,...others('v',it.lv,'ka',it.ka,3,it)]).map(x=>({key:x.ka,html:esc(x.ka)}));q.ans=it.ka}
  else if(sb==='hyoki'){q.jl='表記';q.type=T('かんじで かくと？','कान्जीमा कसरी लेख्ने?','How is it written in kanji?');q.html=`<div class="qbig">${esc(it.ka)}</div><div class="mut">${NE(esc(it.ne),esc(it.en))}</div>`;q.ch=shuffle([it,...others('v',it.lv,'jp',it.jp,3,it).filter(x=>x.jp!==x.ka).concat(others('v',it.lv,'jp',it.jp,6,it)).filter((x,i,a)=>a.findIndex(y=>y.jp===x.jp)===i).slice(0,3)]).map(x=>({key:x.jp,html:esc(x.jp)}));q.ans=it.jp}
  else if(sb==='spell'){q.jl='ききとり';q.type=T('きいて かなを ならべる','सुनेर अक्षर मिलाउनुहोस्','Listen and spell');q.html=`<button class="speak" data-say="${esc(it.ka)}">▶</button><div class="mut" style="margin-top:8px">${NE(esc(it.ne),esc(it.en))}</div>`;q.order=true;q.spell=it.ka;const ch=[...it.ka];const extra=shuffle(D.KANA.map(k=>k[0]).filter(k=>!ch.includes(k))).slice(0,ch.length>4?3:4);q.pool=shuffle(ch.concat(extra).map((t,i)=>({t,i})));q.pick=[];q.auto=true}
  else{q.type=T('きいて えらぶ','सुनेर छान्नुहोस्','Listen and choose');q.html=`<button class="speak" data-say="${esc(it.ka)}">▶</button>`;q.ch=shuffle([it,...others('v',it.lv,'ka',it.ka,3,it)]).map(x=>({key:x.ka,html:esc(x.ka)}));q.ans=it.ka;q.auto=true}}
 else if(it.kind==='k'){q.say=it.ka;q.note=`<b>${esc(it.jp)}（${esc(it.ka)}）</b> = ${NE(esc(it.ne),esc(it.en))}`;
  if(it.ms==='read'||(!it.ms&&Math.random()<.6)){q.jl='漢字読み';q.type=T('よみかたは？','कसरी पढ्ने?','How do you read it?');q.html=`<div class="qbig">${esc(it.jp)}</div>`;q.ch=shuffle([it,...others('k',it.lv,'ka',it.ka,3,it)]).map(x=>({key:x.ka,html:esc(x.ka)}));q.ans=it.ka}
  else{q.type=T('いみは？','अर्थ के हो?','What does it mean?');q.html=`<div class="qbig">${esc(it.jp)}</div>`;q.ch=shuffle([it,...others('k',it.lv,'ne',it.ne,3,it)]).map(meanChoice);q.ans=it.ne}}
 else if(it.kind==='x'&&it.sub==='yoho'){/* 用法（v5.31）: ことばの つかいかたが 正しい 文を えらぶ */q.jl='用法';q.type=T('つぎの ことばの つかいかたが いちばん よい ものは？','यो शब्दको सबैभन्दा सही प्रयोग कुन वाक्यमा छ?','Which sentence uses this word correctly?');q.one=true;
  q.html=`<div class="qbig" style="font-size:34px">${esc(it.q)}</div>`;q.ch=shuffle(it.c).map(c=>({key:c,html:`<span style="display:block;text-align:left;font-size:17px;font-weight:700">${esc(c)}</span>`}));q.ans=it.c[0];q.say=it.c[0];q.note=`<b>${esc(it.c[0])}</b><br><b>${esc(it.q)}</b>：${NE(esc(it.ne),esc(it.en))}`}
 else if(it.kind==='x'){const para=it.sub==='para';q.jl=para?'言い換え類義':it.sub==='gokei'?'語形成':'文脈規定';q.type=para?T('【 】と だいたい おなじ いみは？','【 】को नजिकको अर्थ?','Closest meaning to 【 】?'):T('（　）に いれる ことばは？','खाली ठाउँमा कुन शब्द?','Which word fits?');
  q.html=`<div class="qmid">${esc(it.q).replace(/【([^】]+)】/,'<u style="color:var(--pink);text-decoration-thickness:3px">$1</u>').replace('＿＿','<span style="color:var(--pink)">（　）</span>')}</div>`;q.ch=shuffle(it.c).map(c=>({key:c,html:esc(c)}));q.ans=it.c[0];q.say=it.q.replace('＿＿',it.c[0]);q.note=`<b>${esc(it.q.replace('＿＿',it.c[0]).replace(/[【】]/g,''))}</b><br>${para?'<b>'+esc(it.c[0])+'</b><br>':''}${NE(esc(it.ne),esc(it.en))}`}
 else if(it.kind==='l'){const LT={kadai:['課題理解','कार्य बुझाइ','Task'],point:['ポイント理解','मुख्य बुँदा','Key point'],gaiyo:['概要理解','सारांश','Summary'],sokuji:['即時応答','तुरुन्त जवाफ','Quick response'],hatsuwa:['発話表現','के भन्ने','What to say'],togo:['統合理解','एकीकृत बुझाइ','Integrated']}[it.t];q.jl=LT[0];q.listen=true;
  const audioCh=it.t==='sokuji'||it.t==='hatsuwa';q.lkey='L'+it.n;q.ans=it.c[0];
  const opts=it.c.map((c,k)=>({t:c,a:'L'+it.n+'c'+k,ok:k===0}));
  if(audioCh){const pool=ITEMS.filter(x=>x.kind==='l'&&x.n!==it.n&&(x.t==='sokuji'||x.t==='hatsuwa'));while(opts.length<4&&pool.length){const o=pool.splice(Math.random()*pool.length|0,1)[0];const k=1+(Math.random()*(o.c.length-1)|0);if(!opts.some(x=>x.t===o.c[k]))opts.push({t:o.c[k],a:'L'+o.n+'c'+k,ok:false})}}
  /* 絵を見て答える問題（v5.31）: 選択肢が "@コード+コード|ことば" のとき 絵で 出す */const pic=it.c.some(c=>c[0]==='@'),pcs=c=>c.slice(1).split('|')[0].split('+'),plb=c=>c.split('|')[1]||'';const order=shuffle(opts);q.ch=order.map((o,j)=>({key:o.t,html:audioCh?`<b style="font-size:26px">${j+1}</b>`:pic?`<span class="pn">${j+1}</span><span class="pics">${pcs(o.t).map(c=>im(c,pcs(o.t).length>1?'pic':'pic pic1')).join('')}</span>`:esc(o.t)}));
  q.type=pic?T('はなしを きいて、ただしい えを えらんで ください','कुराकानी सुनेर सही चित्र छान्नुहोस्','Listen and choose the right picture'):T(audioCh?'きいて、いちばん いい へんじを えらんで ください':'はなしを きいて、こたえを えらんで ください',audioCh?'सुनेर सबैभन्दा उपयुक्त जवाफ छान्नुहोस्':'कुराकानी सुनेर उत्तर छान्नुहोस्',audioCh?'Listen and choose the best response':'Listen and choose the answer');
  q.seq=audioCh?[q.lkey,...order.flatMap((o,j)=>['NUM'+(j+1),o.a])]:[q.lkey];
  SEQTXT[q.lkey]=it.lines.map(x=>x[1]).join('。');order.forEach((o,j)=>{SEQTXT[o.a]=o.t;SEQTXT['NUM'+(j+1)]=(j+1)+'ばん'});
  q.html=`<div style="display:flex;gap:12px;justify-content:center;align-items:center"><button class="speak" data-seq="1">▶</button>${audioCh?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${order.map((o,j)=>`<button class="chip" data-one="${o.a}">▶ ${j+1}</button>`).join('')}</div>`:''}</div><p class="note">${NE('बटन थिचेर जति पटक पनि सुन्न सकिन्छ','Tap to listen as many times as you like')}</p>`;
  q.autoSeq=true;const SP={N:'ナレーター',M:'おとこ',F:'おんな',W:'おんな２'};
  q.note=`<div style="text-align:left;font-size:15px;line-height:1.7">${it.lines.filter(l=>l[0]!=='N'||it.lines.length<3).map(l=>`<div><b>${SP[l[0]]}</b>：${esc(l[1])}</div>`).join('')}${audioCh||pic?`<div style="margin-top:6px">${order.map((o,j)=>`<div>${j+1}. ${esc(pic?plb(o.t):o.t)}${o.ok?' ✅':''}</div>`).join('')}</div>`:''}</div><div class="tr ne">${esc(it.ne)}</div><div class="tr en">${esc(it.en)}</div>`}
 else if(it.kind==='r'){q.jl=it.bun?'文章の文法':'読解';q.type=it.bun?T('ぶんしょうを よんで、（　）に いれる ものを えらんで ください','पाठ पढेर खाली ठाउँमा मिल्ने छान्नुहोस्','Read and choose what fits the blank'):T('ぶんしょうを よんで、こたえて ください','पाठ पढेर उत्तर दिनुहोस्','Read and answer');
  q.html=`<div class="card" style="text-align:left;max-height:42vh;overflow:auto;font-size:17px;line-height:1.9;margin-bottom:10px"><div style="display:flex;align-items:center;gap:8px;justify-content:space-between"><b style="font-size:18px">${rb(it.title)}</b>${furiBtn()}</div><div id="rpass" style="margin-top:6px">${rb(it.text).replace(/\n/g,'<br>')}</div></div><div class="qmid" style="font-size:19px">${rb(it.q)}</div>`;
  q.ch=shuffle(it.c).map(c=>({key:c,html:rb(c)}));q.ans=it.c[0];q.note=`<div class="tr ne">${esc(it.ne)}</div><div class="tr en">${esc(it.en)}</div>`}
 else if(it.kind==='g'){q.jl='文法形式';q.type=T('（　）に はいるのは？','खाली ठाउँमा के आउँछ?','Fill in the blank');q.html=`<div class="qmid">${esc(it.q).replace('＿＿','<span style="color:var(--pink)">（　）</span>')}</div>`;q.ch=shuffle(it.c).map(c=>({key:c,html:esc(c)}));q.ans=it.c[0];q.say=it.q.replace('＿＿',it.c[0]);q.note=`<b>${esc(q.say)}</b><br>${NE(esc(it.ne),esc(it.en))}`}
 else if(it.kind==='o'&&it.t==='c'){q.jl='文の組み立て';q.type=T('ならべて ください','क्रम मिलाउनुहोस्','Put in order');q.order=true;q.pool=shuffle(it.parts.map((t,i)=>({t,i})));q.pick=[];q.say=it.pre+it.parts.join('')+it.post;
  q.html=`<div class="qbig" style="font-size:clamp(22px,6vw,30px)">${NE(esc(it.ne),esc(it.en))}</div>${it.pre||it.post?`<div class="slots" style="margin-top:8px">${it.pre?`<span>${esc(it.pre)}</span>`:''}<span class="slot" style="min-width:110px;color:var(--mut)">？</span>${it.post?`<span>${esc(it.post)}</span>`:''}</div>`:''}`;
  q.note=`<b>${esc(it.pre)} ${esc(it.parts.join(' '))} ${esc(it.post)}</b><div class="gloss ne">${it.gl.map((g,i)=>`<span>${esc(it.parts[i])} = ${esc(g)}</span>`).join('')}</div>${NE('नेपाली र जापानीको क्रम उस्तै!','Japanese word order follows Nepali!')}`}
 else if(it.kind==='o'){q.jl='文の組み立て (★)';q.type=T('★に はいるのは どれ？','★ मा कुन आउँछ?','Which goes in ★?');const sl=it.parts.map((_,i)=>`<span class="slot${i===it.star?' star':''}">${i===it.star?'★':'＿'}</span>`).join('');
  q.html=`<div class="slots"><span>${esc(it.pre)}</span>${sl}<span>${esc(it.post)}</span></div><p>${NE(esc(it.ne),esc(it.en))}</p><p class="note">${NE('खाली ठाउँका शब्दहरू (क्रम मिलाएर सोच्नुहोस्)','Words for the blanks (think about the order)')}: ${esc(it.parts.slice().sort().join(' / '))}</p>`;
  q.ch=shuffle(it.parts).map(c=>({key:c,html:esc(c)}));q.ans=it.parts[it.star];q.say=it.pre+it.parts.join('')+it.post;
  q.note=`<b>${esc(it.pre)} ${it.parts.map((x,i)=>i===it.star?`<span style="color:var(--pink)">${esc(x)}</span>`:esc(x)).join(' ')} ${esc(it.post)}</b><br>${NE(`★ = ${it.star+1} औं शब्द`,`★ = word no. ${it.star+1}`)}`}
 else{const t=Math.random()<.5?0:1;q.type=T('どっち？','कुन सुनियो?','Which did you hear?');q.html=`<button class="speak" data-say="${esc(it.a[t])}">▶</button><p class="ne mut">${esc(it.tip)}</p>`;const ex4=shuffle(ITEMS.filter(x=>x.kind==='p'&&x!==it).flatMap(x=>x.a)).filter(w=>!it.a.includes(w)).slice(0,2);q.ch=shuffle([...it.a,...ex4]).map(w=>({key:w,html:esc(w)}));q.ans=it.a[t];q.auto=true;q.say=it.a[t];
  q.note=`<b>${esc(it.a[0])}</b> = ${NE(esc(it.m[0]),esc(it.me[0]))}<br><b>${esc(it.a[1])}</b> = ${NE(esc(it.m[1]),esc(it.me[1]))}`}
 return q}
/* 「ちがい」の 問題（v5.49）: 音の ペア・アクセントの ペア・穴うめ。こたえの あとに ネパール語との ちがいの 説明を 出す */
function prepND(it){const q={it},c=NCAT[it.cat]||{};const ex=`<div style="margin-top:8px;padding-top:6px;border-top:1px dashed #ddd;font-size:14px;text-align:left"><b>${esc(c.ja||'')}</b><div class="ne">${esc(c.xne||'')}</div><div class="en mut">${esc(c.xen||'')}</div></div>`;
 if(it.t==='pair'){const t=Math.random()<.5?0:1;q.type=T('どっち？','कुन सुनियो?','Which did you hear?');q.html=`<button class="speak" data-say="${esc(it.a[t])}">▶</button>`;
  const more=shuffle(NITEMS.filter(x=>x.t==='pair'&&x.cat===it.cat&&x!==it).flatMap(x=>x.a)).filter((w,i,a)=>!it.a.includes(w)&&a.indexOf(w)===i).slice(0,2);
  q.ch=shuffle([...it.a,...more]).map(w=>({key:w,html:esc(w)}));q.ans=it.a[t];q.auto=true;q.say=it.a[t];
  q.note=`<b>${esc(it.a[0])}</b> = ${NE(esc(it.m[0]),esc(it.me[0]))}<br><b>${esc(it.a[1])}</b> = ${NE(esc(it.m[1]),esc(it.me[1]))}${ex}`}
 else if(it.t==='acc'){const t=Math.random()<.5?0:1,key=it.a[t]+it.sx;q.type=T('どっち？','कुन सुनियो?','Which did you hear?');q.html=`<button class="speak" data-say="${esc(key)}">▶</button><p class="mut">${esc(it.ka+it.sx)}</p>`;
  q.ch=shuffle([0,1]).map(i=>({key:it.a[i],html:`${esc(it.a[i])}<span class="sub">${NE(esc(it.m[i]),esc(it.me[i]))}</span>`}));q.ans=it.a[t];q.auto=true;q.say=key;
  q.note=`<b>${esc(it.a[0])}</b>（${esc(it.ka)}） = ${NE(esc(it.m[0]),esc(it.me[0]))} <button class="play" data-say="${esc(it.a[0]+it.sx)}" style="width:34px;height:34px;font-size:13px">▶</button><br><b>${esc(it.a[1])}</b>（${esc(it.ka)}） = ${NE(esc(it.m[1]),esc(it.me[1]))} <button class="play" data-say="${esc(it.a[1]+it.sx)}" style="width:34px;height:34px;font-size:13px">▶</button>${ex}`}
 else{q.type=T('（　）に はいるのは？','खाली ठाउँमा के आउँछ?','Fill in the blank');q.html=`<div class="qmid">${esc(it.q).replace('＿＿','<span style="color:var(--pink)">（　）</span>')}</div><p class="mut" style="margin:6px 0 0">${NE(esc(it.ne),esc(it.en))}</p>`;
  q.ch=shuffle(it.c).map(x=>({key:x,html:esc(x)}));q.ans=it.c[0];q.say=it.sy;
  q.note=`<b>${esc(it.q.replace('＿＿',it.c[0]))}</b>${it.hint?`<div class="ne" style="margin-top:4px">💡 ${esc(it.hint)}</div>`:''}${ex}`}
 return q}
let SKIP=null;/* 「つぎ」のとき いま といた もんだいを うしろに まわす */
/* 出題の えらびかた（v5.46）: 1回の うち 復習（時期が きた 問題）は 3問まで（10問より 少ない 回は 3割）。
   のこりは まだ といて いない 問題から。たりない ときだけ ほかの 問題で うめる。
   直前の 2回に 出た 問題と 「つぎ」の 問題は できるだけ さける。さいごに 順番を まぜる。
   進み具合（stats）は 読むだけで、ここでは 書きかえない
   v5.52: その レベルの まだ といて いない 問題が なくなったら、1つ上の レベル（ひらいて いれば）の まだ といて いない 問題で うめる（more）。
   かんじの 練習は レベルの カギが ないので いつでも 上の レベルから。復習は これまでどおり 3問まで */
const RECENT_K='yatra_recent';let RECENT=[];try{RECENT=JSON.parse(localStorage.getItem(RECENT_K)||'[]');if(!Array.isArray(RECENT))RECENT=[]}catch(e){RECENT=[]}
function noteRecent(list){const ids=list.map(x=>x&&x.id).filter(Boolean);if(!ids.length)return;RECENT=ids.concat(RECENT.filter(id=>!ids.includes(id))).slice(0,40);try{localStorage.setItem(RECENT_K,JSON.stringify(RECENT))}catch(e){}}
function pickItems(pool,n,more){const p=P(),t=NOW(),rec=new Set(RECENT);const av=x=>(SKIP&&SKIP.has(x.id)?2:0)+(rec.has(x.id)?1:0);
 const due=[],fresh=[],rest=[];pool.forEach(x=>{const s=p.stats[x.id];if(!s)fresh.push(x);else if(s.d<=t)due.push(x);else rest.push(x)});
 const by=f=>a=>a.map(x=>[f(x)+Math.random()*.9,x]).sort((u,v)=>u[0]-v[0]).map(u=>u[1]);
 const capN=Math.min(3,Math.max(1,Math.round(n*.3)));
 const dueS=by(x=>av(x)*10+p.stats[x.id].b*.5)(due),freshS=by(x=>av(x)*10)(fresh),restS=by(x=>av(x)*10+p.stats[x.id].b*.3)(rest);
 const out=dueS.slice(0,capN);out.push(...freshS.slice(0,n-out.length));
 if(more&&out.length<n){const used=new Set(out.map(x=>x.id));for(const pl of more){if(out.length>=n)break;const f=by(x=>av(x)*10)(pl.filter(x=>!p.stats[x.id]&&!used.has(x.id)));f.slice(0,n-out.length).forEach(x=>{used.add(x.id);out.push(x)})}}
 if(out.length<n){const used=new Set(out);const more=by(x=>av(x)*10+(p.stats[x.id]&&p.stats[x.id].d<=t?0:1+p.stats[x.id].b*.3))(dueS.concat(restS).filter(x=>!used.has(x)));out.push(...more.slice(0,n-out.length))}
 return shuffle(out)}
/* 上の レベルの 問題（ひらいて いる レベルだけ）。lv-1 から じゅんに */
function upLv(lv,f,p){const a=[];for(let l=lv-1;l>=1;l--)if(!p||unlocked(p,l))a.push(f(l));return a}
function startQuiz(mode,opt){const p=P();const lv=(opt&&opt.lv)||p.sel;let list=[];SKIP=opt&&opt.skip?new Set(opt.skip):null;const byK=k=>ITEMS.filter(x=>x.kind===k&&x.lv===lv);const upK=ks=>upLv(lv,l=>ITEMS.filter(x=>ks.includes(x.kind)&&x.lv===l),p);
 if(mode==='vocab')list=pickItems(byK('v').concat(byK('x')),10,upK('vx'));else if(mode==='chokai'){list=pickItems(byK('l'),5,upK('l'));if(list.length<5)list=list.concat(pickItems(ITEMS.filter(x=>x.kind==='l'&&x.lv>lv),5-list.length))}else if(mode==='kanji')list=pickItems(byK('k'),10,upK('k'));else if(mode==='grammar')list=pickItems(byK('g'),8,upK('g'));
 else if(mode==='order')list=pickItems(byK('o'),5,upK('o'));else if(mode==='listen')list=pickItems(ITEMS.filter(x=>x.kind==='p'||(x.kind==='v'&&x.lv===lv)),10,upK('v'));
 else if(mode==='review'){list=shuffle(ITEMS.concat(KITEMS,NITEMS).filter(x=>p.stats[x.id]&&p.stats[x.id].w>0&&p.stats[x.id].b<3)).slice(0,10);if(!list.length)list=pickItems(ITEMS.filter(x=>x.lv===lv),10)}
 else if(mode==='ranked')list=pickItems(ITEMS.filter(x=>x.lv===lv&&'vkgx'.includes(x.kind)),10);
 else if(mode==='boss')list=pickItems(ITEMS.filter(x=>x.lv===lv&&x.kind!=='p'),12);
 else if(mode==='moshi'){const sub=(k,f)=>ITEMS.filter(x=>x.kind===k&&x.lv===lv&&(!f||f(x)));const r=(a,n)=>shuffle(a).slice(0,n);/* N3〜N1 は 本番と おなじ 3つの 区分（げんごちしき・どっかい・ちょうかい 各60点）で、問題を すこし 多く */const N3=lv<=3;if(lv===1){/* N1（v5.39）: 本番と おなじ 問題の 形と 数（100問）。漢字読み6・文脈規定7・言い換え類義6・用法6・文法形式10・文の組み立て5・文章の文法1本（5問）、読解 短文4・中文3本（9問）・長文1本（4問）・統合理解1本（2問）・主張理解1本（4問）・情報検索1本（2問）、聴解 課題理解5・ポイント理解6・概要理解5・即時応答11・統合理解3 */const mk=(a,n,ms)=>r(a,n).map(x=>Object.assign({},x,{ms}));const RR=(D.R||[]).map((x,i)=>[x,i]).filter(([x])=>x[0]===1);const pR=([x,i],bun)=>x[5].forEach((qq,j)=>list.push({id:'r'+i+'_'+j,kind:'r',bun:bun?1:0,lv:x[0],title:x[1],text:x[2],ne:x[3],en:x[4],q:qq[0],c:qq[1]}));list=[...mk(sub('k'),6,'read'),...r(sub('x',x=>x.sub==='ctx'),7),...r(sub('x',x=>x.sub==='para'),6),...r(sub('x',x=>x.sub==='yoho'),6),...r(sub('g'),10),...r(sub('o',x=>x.t==='s'),5)];r(RR.filter(([x])=>x[6]==='bun'),1).forEach(p=>pR(p,1));[['tan',4],['chu',3],['cho',1],['togo',1],['shucho',1],['joho',1]].forEach(([t,n])=>r(RR.filter(([x])=>x[6]===t),n).forEach(p=>pR(p)));[['kadai',5],['point',6],['gaiyo',5],['sokuji',11],['togo',3]].forEach(([t,n])=>{list=list.concat(r(sub('l',x=>x.t===t),n))})}else if(lv===2){/* N2（v5.33）: 本番と おなじ 問題の 形と 数（日本語能力試験 公式ガイドブックの 構成）。ms で 問題の 形を きめる */const mk=(a,n,ms)=>r(a,n).map(x=>Object.assign({},x,{ms}));const RR=(D.R||[]).map((x,i)=>[x,i]).filter(([x])=>x[0]===2);const pR=([x,i],bun)=>x[5].forEach((qq,j)=>list.push({id:'r'+i+'_'+j,kind:'r',bun:bun?1:0,lv:x[0],title:x[1],text:x[2],ne:x[3],en:x[4],q:qq[0],c:qq[1]}));list=[...mk(sub('k'),5,'read'),...mk(sub('v',x=>x.jp!==x.ka),5,'hyoki'),...r(sub('x',x=>x.sub==='gokei'),5),...r(sub('x',x=>x.sub==='ctx'),7),...r(sub('x',x=>x.sub==='para'),5),...r(sub('x',x=>x.sub==='yoho'),5),...r(sub('g'),12),...r(sub('o',x=>x.t==='s'),5)];r(RR.filter(([x])=>x[6]==='bun'),1).forEach(p=>pR(p,1));[['tan',5],['chu',3],['togo',1],['shucho',1],['joho',1]].forEach(([t,n])=>r(RR.filter(([x])=>x[6]===t),n).forEach(p=>pR(p)));[['kadai',5],['point',6],['gaiyo',5],['sokuji',12],['togo',4]].forEach(([t,n])=>{list=list.concat(r(sub('l',x=>x.t===t),n))})}else{list=[...r(sub('k'),N3?8:6),...r(sub('v'),6),...r(sub('x',x=>x.sub==='para'),N3?4:3),...r(sub('x',x=>x.sub==='ctx'),N3?6:3),...r(sub('g'),N3?12:10),...r(sub('x',x=>x.sub==='yoho'),N3?4:0),...r(sub('o',x=>x.t==='s'),N3?4:2)];if(N3)r((D.R||[]).map((x,i)=>[x,i]).filter(([x])=>x[0]===lv&&x[6]==='bun'),1).forEach(([x,i])=>x[5].forEach((qq,j)=>list.push({id:'r'+i+'_'+j,kind:'r',bun:1,lv:x[0],title:x[1],text:x[2],ne:x[3],en:x[4],q:qq[0],c:qq[1]})));const rdOf=l=>(D.R||[]).map((x,i)=>[x,i]).filter(([x])=>x[0]===l&&x[6]!=='bun');const nR=N3?4:2;let rp=r(rdOf(lv),nR);if(rp.length<nR)rp=rp.concat(r(rdOf(lv+1),nR-rp.length));rp.forEach(([x,i])=>x[5].forEach((qq,j)=>list.push({id:'r'+i+'_'+j,kind:'r',lv:x[0],title:x[1],text:x[2],ne:x[3],en:x[4],q:qq[0],c:qq[1]})));
 const nL=N3?12:8,ls=sub('l');list=list.concat(r(ls,nL));if(ls.length<nL)list=list.concat(r(ITEMS.filter(x=>x.kind==='l'&&x.lv===lv-1),nL-ls.length))}}
 else if(mode==='place')list=placeBlock(5);
 else if(mode==='ndiff'){const c=opt&&opt.cat;list=pickItems(NITEMS.filter(x=>!c||x.cat===c),c?8:10)}
 else if(mode==='ndiag')list=NPD.C.map(c=>{const a=NITEMS.filter(x=>x.cat===c.id);return a.length?pick(a):null}).filter(Boolean);
 if(KMODES[mode])list=kList(mode,opt);
 if(opt&&opt.same&&opt.same.length)list=opt.same.slice();/* 「もういちど」: おなじ もんだいを もう一度 */
 if(!list.length)list=pickItems(ITEMS.filter(x=>x.lv===lv),8);SKIP=null;if(mode!=='place'&&mode!=='moshi')noteRecent(list);
 Q={mode,lv,cat:(opt&&opt.cat)||null,qs:list.map(x=>prep(x,mode)),i:0,combo:0,best:0,ok:0,xp:0,hearts:mode==='boss'?3:0,lvOk:{},t0:NOW(),time:mode==='boss'?110:0,fever:false,plv:5,pblock:0,speed:0,quick:0};
 $('#view').hidden=true;$('#nav').hidden=true;const z=$('#quiz');z.hidden=false;z.className='';
 z.innerHTML=`<div class="qtop"><button class="x" id="qx" aria-label="close">✕</button><div class="prog"><b id="qp"></b></div><span class="pill" id="qh"></span></div><div class="tbar" id="tbar" ${mode==='boss'||mode==='ranked'?'':'hidden'}><b id="tb"></b></div><div class="qmain"><div class="qhead"><span id="qm">${masc('n')}</span><div class="combo" id="combo"></div><span class="mult" id="mult" hidden></span></div><div id="qbox"></div></div><div class="fb" id="fb" hidden><div class="in"><div class="fbs"><h3 id="fbh"></h3><div id="fbt"></div></div><button class="btn full" id="fbn">${T('つぎへ','अर्को','Next')}</button></div></div>`;
 window.scrollTo(0,0);
 if(mode==='ranked'){bigText('MATCH START','#ffc82e');sfx.lvup()}
 if(mode==='boss'){voice('boss');bigText('BOSS!','#ff4757');Q.tm=setInterval(()=>{if(!Q)return;Q.time-=.25;$('#tb').style.width=(Q.time/110*100)+'%';if(Q.time<=0){clearInterval(Q.tm);finish()}},250)}
 $('#qx').onclick=()=>{stopAudio();clearInterval(Q&&Q.tm);const pl=Q&&Q.mode==='place';Q=null;if(pl&&P()&&!P().placed){P().placed=1;save();enterHome()}else go('home')};
 $('#qbox').onclick=qclick;$('#fbn').onclick=next;$('#fbt').onclick=e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say);if(e.target.closest('[data-say-seq]')&&Q)playSeq(Q.qs[Q.i].seq)};
 renderQ()}
/* レベルテスト（v5.36〜）: 1レベル 10問（ことば4〔いみ2・にほんごで2〕・かんじの よみ2・ぶんぽう4）、8問 いじょうで 合格して つぎへ。
   4たくの あてずっぽうで 8/10 は 約0.04%。合格した いちばん 上の レベルまで ひらく（不合格の レベルは ひらかない）。その上は もぎしけん */
const PLACE_OK=.8;
function placeBlock(l){const pk=(k,n,f)=>shuffle(ITEMS.filter(x=>x.lv===l&&x.kind===k&&(!f||f(x)))).slice(0,n);return shuffle(pk('v',4).map((x,i)=>Object.assign({},x,{ms:i<2?'j2n':'n2j'})).concat(pk('k',2).map(x=>Object.assign({},x,{ms:'read'})),pk('g',4)))}
function placePass(ok,n){return n>0&&ok>=Math.ceil(n*PLACE_OK)}
function placeStep(){if(Q.i+1<Q.qs.length)return false;const blk=Q.qs.slice(Q.pblock);const ok=blk.filter(q=>q.pok).length;Q.lvOk[Q.plv]=ok;Q.lvN=Q.lvN||{};Q.lvN[Q.plv]=blk.length;
 if(placePass(ok,blk.length)&&Q.plv>1){toast(`N${Q.plv} クリア！ → N${Q.plv-1} <span class="sub">${NE('अर्को तह','Next level')}</span>`,'1f525');sfx.win();burst(innerWidth/2,innerHeight/3,80,12);Q.plv--;Q.pblock=Q.qs.length;Q.qs=Q.qs.concat(placeBlock(Q.plv).map(x=>prep(x,'place')));Q.i++;renderQ();return true}
 finish();return true}
function mult(){let m=1;if(Q.fever)m*=2;if(Q.mode==='boss')m*=2;if(boosted(P()))m*=2;return m}
function renderQ(){const q=Q.qs[Q.i];$('#fb').hidden=true;$('#qp').style.width=(Q.mode==='place'?(5-Q.plv+(Q.i-Q.pblock)/Math.max(1,Q.qs.length-Q.pblock))/5:Q.i/Q.qs.length)*100+'%';
 $('#qh').innerHTML=Q.mode==='place'?`テスト N${Q.plv}`:Q.mode==='boss'?'<span style="color:var(--red)">'+'❤'.repeat(Math.max(0,Q.hearts))+'</span>':`${Q.i+1}/${Q.qs.length}`;
 const m=mult();$('#mult').hidden=m<2;$('#mult').textContent='×'+m;
 let h=`<div class="qcard">${q.jl?`<span class="pill" style="padding:1px 10px;font-size:13px;margin-bottom:6px">JLPT · ${esc(q.jl)}</span>`:''}<div class="qtype">${q.type}</div>${q.html}</div>`;
 if(q.order)h+=`<div class="ans" id="oans"></div><div class="pool" id="opool"></div><p style="margin-top:14px"><button class="btn g full" id="ochk" disabled>${T('チェック','जाँच','Check')}</button></p>`;
 else h+=`<div class="chs${q.one?' one':''}">${q.ch.map((c,i)=>`<button class="ch" data-i="${i}">${c.html}</button>`).join('')}</div>`;
 $('#qbox').innerHTML=h;stopAudio();if(q.order)drawOrder(q);if(q.auto)setTimeout(()=>say(q.spell||q.say),300);if(q.autoSeq)setTimeout(()=>playSeq(q.seq),400);for(let j=1;j<=2;j++){const nq=Q.qs[Q.i+j];if(nq&&nq.seq)prefetchKeys(nq.seq)}
 if(Q.mode==='ranked'){Q.qStart=NOW();clearInterval(Q.qtm);Q.qtm=setInterval(()=>{if(!Q){return}const left=10-(NOW()-Q.qStart)/1000;const tb=$('#tb');if(tb)tb.style.width=Math.max(0,left*10)+'%';if(left<=0){clearInterval(Q.qtm);const qq=Q.qs[Q.i];if(qq.done)return;document.querySelectorAll('.ch').forEach(x=>{x.disabled=true;if(qq.ch&&qq.ch[+x.dataset.i]&&qq.ch[+x.dataset.i].key===qq.ans)x.classList.add('ok')});bigText('TIME UP','#ff4757');answer(false,null)}},100)}}
function drawOrder(q){const inA=new Set(q.pick.map(x=>x.i));$('#oans').innerHTML=q.pick.map((x,k)=>`<button class="chip" data-a="${k}">${esc(x.t)}</button>`).join('')||`<span class="mut" style="padding:10px">${NE('यहाँ थिच्दै राख्नुहोस्','Tap words to place them')}</span>`;
 $('#opool').innerHTML=q.pool.map((x,k)=>inA.has(x.i)?'':`<button class="chip" data-p="${k}">${esc(x.t)}</button>`).join('');$('#ochk').disabled=q.spell?q.pick.length<1:q.pick.length!==q.pool.length}
function qclick(e){if(!Q)return;const q=Q.qs[Q.i];const sp=e.target.closest('[data-say]');if(sp){say(sp.dataset.say);return}const sq=e.target.closest('[data-seq]');if(sq){playSeq(q.seq);return}const one=e.target.closest('[data-one]');if(one){stopAudio();playKey(one.dataset.one);return}if(q.done)return;
 if(q.order){const a=e.target.closest('[data-a]'),pp=e.target.closest('[data-p]');
  if(pp){const t=q.pool[+pp.dataset.p];q.pick.push(t);if(q.spell)say(t.t);else sfx.tap();drawOrder(q)}else if(a){q.pick.splice(+a.dataset.a,1);drawOrder(q)}
  else if(e.target.closest('#ochk')){const s=q.spell?q.pick.map(x=>x.t).join('')===q.spell:q.pick.map(x=>x.t).join('|')===q.it.parts.join('|');answer(s,$('#ochk'))}return}
 const b=e.target.closest('[data-i]');if(!b)return;const ok=q.ch[+b.dataset.i].key===q.ans;
 document.querySelectorAll('.ch').forEach(x=>{x.disabled=true;if(q.ch[+x.dataset.i].key===q.ans)x.classList.add('ok')});if(!ok)b.classList.add('ng');answer(ok,b)}
function answer(ok,el){const q=Q.qs[Q.i];q.done=true;q.res=ok;if(Q.mode==='moshi'){const sk=q.it.kind==='l'?'L':(q.it.kind==='r'&&!q.it.bun&&Q.lv<=3)?'R':'G';Q.ms=Q.ms||{G:[0,0],R:[0,0],L:[0,0]};Q.ms.R=Q.ms.R||[0,0];Q.ms[sk][1]++;if(ok)Q.ms[sk][0]++}if(Q.mode==='ranked'){clearInterval(Q.qtm);if(ok){const dt=(NOW()-Q.qStart)/1000;Q.speed+=Math.max(0,10-dt);if(dt<3){Q.quick++;setTimeout(()=>bigText('QUICK!','#1fc46b'),250)}}}const p=P(),id=q.it.id,s=p.stats[id]||{b:0,d:0,w:0,n:0};s.n++;const[x,y]=el?ctr(el):[innerWidth/2,innerHeight/2];
 let crit=false;
 if(Q.mode==='place'){q.pok=ok;if(ok){Q.ok++;sfx.ok(2);burst(x,y,30)}else sfx.ng()}
 else if(ok){s.b=Math.min(6,s.b+1);s.d=NOW()+INT[s.b];Q.combo++;Q.best=Math.max(Q.best,Q.combo);Q.ok++;
  if(Q.combo===5&&!Q.fever){Q.fever=true;$('#quiz').className='fever';bigText('FEVER!!','#ffc82e');voice('fever');flash('#ffe14d');confetti(120)}
  crit=Math.random()<.12;let g=(10+Math.min(Q.combo,10)*2)*mult();if(crit)g*=3;Q.xp+=g;
  sfx.ok(Q.combo);buzz(crit?[40,30,80]:35);burst(x,y,crit?90:30+Math.min(Q.combo,10)*4,crit?14:8);floatTxt('+'+g+' XP',x,y);
  const KC={2:'DOUBLE!',3:'TRIPLE!',5:'RAMPAGE!!',7:'GODLIKE!!!',10:'UNSTOPPABLE!!!'};if(Q.mode==='ranked'&&KC[Q.combo]){bigText(KC[Q.combo],'#ff4757');voice('combo');flash('#ffe14d')}else if(crit){bigText('CRITICAL!','#ff4fa0');flash('#fff');shake();voice('crit')}else if(Q.combo>=3&&Q.combo%3===0){bigText(Q.combo+' COMBO!','#2f6bff');voice('combo')}else voice('ok');
  mission('ok',1);mission('combo',Q.combo,'max')}
 else{s.b=0;s.d=NOW();s.w++;Q.combo=0;if(Q.fever){Q.fever=false;$('#quiz').className=''}sfx.ng();buzz([80,40,80]);shake();flash('#ff4757');voice('ng');if(Q.mode==='boss')Q.hearts--}
 p.stats[id]=s;if(Q.mode!=='place')logAns(p,q.it.kind,ok);save();
 $('#qm').innerHTML=masc(ok?'h':'s','jump');
 const c=$('#combo');c.textContent=Q.combo>=2?Q.combo+' COMBO':'';c.classList.remove('pop');void c.offsetWidth;if(Q.combo>=2)c.classList.add('pop');
 const m=mult();$('#mult').hidden=m<2;$('#mult').textContent='×'+m;
 const fb=$('#fb');fb.className='fb '+(ok?'ok':'ng');fb.hidden=false;
 const praise=[['すごい！','गजब!','Great!'],['てんさい！','जिनियस!','Genius!'],['かんぺき！','एकदम सही!','Perfect!'],['やったね！','स्याबास!','Well done!']];const pr=pick(praise);
 $('#fbh').innerHTML=ok?`${crit?'CRITICAL! ':''}${pr[0]} <span class="sub">${NE(pr[1],pr[2])}</span>`:`ざんねん… <span class="sub">${NE('ठिक छ, यो फेरि आउँछ!','It is OK, this will come again!')}</span>`;
 if(q.it&&q.it.kind==='r')rwQuiz(q);$('#fbt').innerHTML=q.note+(q.listen?` <button class="play" data-say-seq="1" style="width:38px;height:38px;font-size:14px">▶</button>`:'')+(q.say?` <button class="play" data-say="${esc(q.say)}" style="width:38px;height:38px;font-size:14px;vertical-align:middle">▶</button>`:'');
 if(q.say&&!q.auto&&ok)setTimeout(()=>sayNext(q.say),300);$('#fbn').focus()}
function next(){if(!Q)return;stopAudio();if(Q.mode==='place'&&placeStep())return;Q.i++;if(Q.i>=Q.qs.length||(Q.mode==='boss'&&Q.hearts<=0))finish();else renderQ()}
/* 課題が終わったら「つぎ」: 同じセクションの 次の単元へ進む（v5.28）
   かんじ: 1もじ → じゅくご → くみあわせ → どうおんいぎご → かく → ミックス → かんじメニューへ もどる
   ほかのセクション: 同じセクションの つぎの もんだい（いま といた もんだいは うしろに まわす） */
const KCH=['kj1','kjw','kjc','homo','write','kmix'];
const KNM={kj1:['1もじの よみ','एक कान्जीको पढाइ','Single-kanji readings'],kjw:['じゅくごの よみ','कान्जी शब्दको पढाइ','Compound readings'],kjc:['くみあわせ','जोडेर अर्थ बुझ्ने','Kanji combos'],homo:['どうおんいぎご','उस्तै आवाज, फरक कान्जी','Homophones'],write:['かく（なぞる）','औंलाले लेख्ने','Trace & write'],kmix:['ミックス','सबै मिसाएर','Mixed']};
function nextStep(m){if(m==='ndiag')return{m:'diffv',lab:T('けっかを 見る','नतिजा हेर्ने','See results')};const i=KCH.indexOf(m);if(i<0)return{m,lab:T('つぎの もんだい','अर्को प्रश्नहरू','Next questions')};const n=KCH[i+1];return n?{m:n,lab:T('つぎ','अर्को','Next')+': '+T(...KNM[n])}:{m:'kmenu',lab:T('かんじ メニューへ','कान्जी मेनुमा','To kanji menu')}}
function goNext(s,lv,ids,cat){if(s.m==='diffv')go('diff');else if(s.m==='kmenu')go('kanji');else if(s.m==='write')go('write',{chars:pickWrite(P(),P().kjLv||5)});else startQuiz(s.m,{lv,skip:ids,cat})}
function finish(){clearInterval(Q.tm);const p=P();const n=Q.qs.length,pct=Q.ok/n;const sec=Math.min(900,(NOW()-Q.t0)/1000|0);
 if(Q.mode==='place'){const o=Q.lvOk,on=Q.lvN||{};const ps=l=>o[l]!==undefined&&placePass(o[l],on[l]);const passed=LV.filter(ps);const st=passed.length?Math.min(...passed):5;const first=!p.placed;p.start=first?st:Math.min(p.start,st);p.sel=p.start;p.placed=1;save();
  route='res';$('#quiz').hidden=true;$('#view').hidden=false;$('#nav').hidden=true;
  $('#view').innerHTML=`<div class="wrap res"><div class="rays" style="opacity:.5;z-index:-1;background:repeating-conic-gradient(rgba(255,200,46,.35) 0 10deg,transparent 10deg 20deg)"></div>${masc('h')}<h1>${T('レベル けってい！','तह निर्धारण!','Level decided!')}</h1><div class="rank">N${p.start}</div>
  <p style="font-size:20px;font-weight:900">${p.start===5?T('N5 から スタート','N5 बाट सुरु','Start from N5'):T(`N5〜N${p.start} が あそべます`,`N5–N${p.start} खेल्न सकिन्छ`,`N5–N${p.start} unlocked`)}</p>
  <div class="card" style="text-align:left">${LV.map(l=>`<div style="display:grid;grid-template-columns:44px minmax(0,1fr) 60px;gap:8px;align-items:center;margin:4px 0"><b>N${l}</b><div class="xpbar"><b style="width:${(o[l]||0)/(on[l]||10)*100}%"></b></div><b>${o[l]===undefined?'—':o[l]+'/'+on[l]}${ps(l)?' ✅':''}</b></div>`).join('')}</div>
  <p class="note">${NE('१० मध्ये ८ सही भए त्यो तह पास। पास भएको तहसम्म खुल्छ। माथिको तह नमुना परीक्षा पास गरेपछि खुल्छ।','8 of 10 correct passes a level. Levels you pass are opened. The next level opens when you pass the mock exam.')}</p><button class="btn g full" id="rh">${T('ぼうけんへ！','यात्रा सुरु!','Start the journey!')}</button></div>`;
  $('#rh').onclick=enterHome;confetti(160);sfx.lvup();voice('lvup');Q=null;return}
 const win=Q.mode==='boss'&&Q.hearts>0&&pct>=.6;if(win){p.boss++;Q.xp+=150}
 const lg=p.log[dk(NOW())]||(p.log[dk(NOW())]={xp:0,ok:0,ng:0,sec:0});lg.sec+=sec;
 const lvup=addXp(p,Q.xp);p.sessions++;p.best=Math.max(p.best,Q.best);const coins=Math.round(Q.xp/4);p.coins+=coins;
 p.hist.unshift({t:NOW(),m:Q.mode,lv:Q.lv,ok:Q.ok,n,xp:Q.xp});p.hist=p.hist.slice(0,60);
 if(Q.mode==='ndiag'){const r={};Q.qs.forEach(q=>{if(q.it&&q.it.cat)r[q.it.cat]=q.res?1:0});p.npDiag={t:NOW(),r}}
 mission('sess',1);if(Q.mode==='grammar')mission('g',1);if(Q.mode==='listen'||Q.mode==='chokai')mission('lis',1);if(Q.mode==='boss')mission('boss',1);if(KMODES[Q.mode]&&Q.mode!=='ono')mission('kj',1);
 const newB=checkBadges(p);save();
 const rank=pct>=.9?'S':pct>=.7?'A':pct>=.5?'B':'C';const R={mode:Q.mode,cat:Q.cat,ok:Q.ok,n,xp:Q.xp,best:Q.best,rank,win,lvup,newB,coins,ms:Q.ms,lv:Q.lv,ids:Q.qs.map(q=>q.it&&q.it.id).filter(Boolean),its:Q.qs.map(q=>q.it).filter(Boolean)};if(Q.ms){const g=Q.ms.G,l=Q.ms.L;const rr=Q.ms.R||[0,0];R.three=R.lv<=3;R.sL=Math.round(l[0]/Math.max(1,l[1])*60);R.line={5:80,4:90,3:95,2:90,1:100}[R.lv]||90;if(R.three){R.sG=Math.round(g[0]/Math.max(1,g[1])*60);R.sR=Math.round(rr[0]/Math.max(1,rr[1])*60);R.pass=R.sG+R.sR+R.sL>=R.line&&R.sG>=19&&R.sR>=19&&R.sL>=19}else{R.sG=Math.round(g[0]/Math.max(1,g[1])*120);R.sR=0;R.pass=R.sG+R.sL>=R.line&&R.sG>=38&&R.sL>=19}p.moshi=(p.moshi||[]);p.moshi.unshift({t:NOW(),lv:Q.lv,g:R.sG,r:R.sR,l:R.sL,pass:R.pass});p.moshi=p.moshi.slice(0,20);p.mbest=p.mbest||{};const tt=R.sG+R.sR+R.sL,ob=p.mbest[R.lv];p.mbest[R.lv]={tot:Math.max(tt,ob?ob.tot:0),pass:!!(R.pass||(ob&&ob.pass))};/* ごうかく → 1つ 上の レベルを ひらく */if(R.pass&&R.lv>1&&p.start>=R.lv){p.start=R.lv-1;R.unlock=R.lv-1}save()}boardPush();if(R.mode==='ranked'){Object.assign(R,rankedSettle(p,Q));Q=null;go('rankres',R)}else{Q=null;go('res',R)}}
function vRes(R){const p=P();const msg={S:['てんさい！','तपाईं जिनियस!','You are a genius!'],A:['すごい！','धेरै राम्रो!','Awesome!'],B:['いいね！','राम्रो! अझै अभ्यास गरौं।','Nice! Keep practicing.'],C:['だいじょうぶ！','गल्तीबाटै सिकिन्छ!','Mistakes help you learn!']}[R.rank];
 $('#nav').hidden=true;
 $('#view').innerHTML=`<div class="wrap res" style="overflow:hidden"><div class="rays" style="opacity:.5;z-index:-1;background:repeating-conic-gradient(rgba(255,200,46,.35) 0 10deg,transparent 10deg 20deg)"></div>
 ${R.mode==='boss'?`<h1>${R.win?'ボス げきは！':'まけた…'}</h1>`:''}<div class="rank">${R.rank}</div><h2 style="margin-top:0">${T(msg[0],msg[1],msg[2])}</h2>
 ${R.ms&&R.three?`<div class="card" style="text-align:left"><h3 style="margin:0 0 6px">${im('1f4dd','')} ${T('もぎしけん','नमुना परीक्षा','Mock exam')} N${R.lv}</h3><div>${T('げんごちしき（もじ・ごい・ぶんぽう）','भाषा ज्ञान (अक्षर·शब्द·व्याकरण)','Language knowledge (vocab·grammar)')}（${R.ms.G[0]}/${R.ms.G[1]}）: <b>${R.sG}</b> / 60</div><div>${T('どっかい','पढाइ','Reading')}（${R.ms.R[0]}/${R.ms.R[1]}）: <b>${R.sR}</b> / 60</div><div>${T('ちょうかい','सुनाइ','Listening')}（${R.ms.L[0]}/${R.ms.L[1]}）: <b>${R.sL}</b> / 60</div><div style="font-size:22px;margin-top:6px"><b>${R.sG+R.sR+R.sL}</b> / 180 → <b style="color:${R.pass?'var(--green,#1fc46b)':'#ff4757'}">${R.pass?T('ごうかく ラインこえ！','उत्तीर्ण रेखा पार!','Above the pass line!'):T('もうすこし！','अलि बाँकी!','Not yet!')}</b></div><p class="note">${NE(`अनुमान मात्र। वास्तविक N${R.lv} जस्तै ३ भाग (प्रत्येक ६० अङ्क)। उत्तीर्ण रेखा: जम्मा ${R.line}+, र प्रत्येक भाग 19+।`,`Estimate only. Three sections like the real N${R.lv} (60 points each). Pass line: total ${R.line}+, and 19+ in every section.`)}</p></div>`:R.ms?`<div class="card" style="text-align:left"><h3 style="margin:0 0 6px">${im('1f4dd','')} ${T('もぎしけん','नमुना परीक्षा','Mock exam')} N${R.lv}</h3><div>${T('げんごちしき・どっかい','भाषा ज्ञान · पढाइ','Language knowledge · Reading')}（${R.ms.G[0]}/${R.ms.G[1]}）: <b>${R.sG}</b> / 120</div><div>${T('ちょうかい','सुनाइ','Listening')}（${R.ms.L[0]}/${R.ms.L[1]}）: <b>${R.sL}</b> / 60</div><div style="font-size:22px;margin-top:6px"><b>${R.sG+R.sL}</b> / 180 → <b style="color:${R.pass?'var(--green,#1fc46b)':'#ff4757'}">${R.pass?T('ごうかく ラインこえ！','उत्तीर्ण रेखा पार!','Above the pass line!'):T('もうすこし！','अलि बाँकी!','Not yet!')}</b></div><p class="note">${NE(`अनुमान मात्र। भाषा ज्ञानमा शब्द, व्याकरण र पढाइ (どっかい) पर्छन्। उत्तीर्ण रेखा: जम्मा ${R.line}+, भाषा 38+, सुनाइ 19+।`,`Estimate only. Language knowledge includes vocabulary, grammar and reading. Pass line: total ${R.line}+, language 38+, listening 19+.`)}</p></div>`:''}
 ${R.unlock?`<div class="card" style="background:linear-gradient(135deg,#fff3c4,#ffe0f0);border-color:#ffc82e"><div style="font-size:30px;font-weight:900">🎉 ${T(`N${R.unlock} が ひらきました！`,`N${R.unlock} खुल्यो!`,`N${R.unlock} unlocked!`)}</div><p style="margin:6px 0">${NE(`N${R.lv} नमुना परीक्षा पास! अब N${R.unlock} खेल्न सकिन्छ।`,`You passed the N${R.lv} mock exam! Now you can play N${R.unlock}.`)}</p><button class="btn g full" id="rgoul">N${R.unlock} ${T('へ いく','मा जाने','Go')} ▶</button></div>`:''}<div class="stats3"><div><b>${R.ok}/${R.n}</b>${NE('सही','Correct')}</div><div><b>+${R.xp}</b>XP</div><div><b>${R.best}</b>${NE('कम्बो','Combo')}</div></div>
 <p class="pill" style="font-size:20px">${im('1fa99','')}+${R.coins}</p>
 ${R.newB.map(b=>`<p class="card" style="display:flex;gap:8px;align-items:center;justify-content:center">${im(b[1])} <b>${b[2]}</b> <span class="sub">${NE(b[3],b[4])}</span></p>`).join('')}
 <p>${T('たからばこを タップ！','सन्दुक थिच्नुहोस्!','Tap the treasure box!')}</p>
 <button class="chest shk" id="chest" aria-label="chest">${im('1f381','')}</button><p id="chestm" style="font-size:26px;font-weight:900;min-height:40px"></p>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn p" id="rnext" style="flex-basis:100%">${nextStep(R.mode).lab} ▶</button><button class="btn g" id="ragain">${T('もういちど','फेरि','Again')}</button><button class="btn w" id="rhome">${T('ホーム','होम','Home')}</button></div></div>`;
 if(R.unlock){setTimeout(()=>{if(route!=='res')return;sfx.lvup();confetti(220);bigText(`N${R.unlock} OPEN!`,'#ffc82e');voice('lvup')},300);$('#rgoul').onclick=()=>{p.sel=R.unlock;save();sfx.tap();go('home')}}else if(R.rank==='S'||R.rank==='A'||R.win){sfx.win();confetti(160);voice('win')}
 if(R.lvup)setTimeout(()=>{if(route==='res'&&!Q)lvUp(lvOf(p.xp))},500);
 $('#ragain').onclick=()=>startQuiz(R.mode,{lv:R.lv,same:R.its,cat:R.cat});$('#rnext').onclick=()=>goNext(nextStep(R.mode),R.lv,R.ids,R.cat);$('#rhome').onclick=()=>go('home');
 if(R.mode==='ndiff'||R.mode==='ndiag'){const h=$('#rhome');h.innerHTML=im('1f1f3-1f1f5','')+' '+T('ちがい','भिन्नता','Differences');h.onclick=()=>go('diff')}
 let opened=false;$('#chest').onclick=e=>{if(opened)return;opened=true;const r=Math.random();const jp=r<.04,rare=r<.16;const c=jp?500:rare?150:15+(Math.random()*45|0)+(R.rank==='S'?30:0);p.coins+=c;let tk='';if(Math.random()<.08){p.tickets++;tk=` + ${im('1f39f')}`}save();
  const b=$('#chest');b.classList.remove('shk');b.innerHTML=im(jp?'1f48e':rare?'1f4b0':'1fa99','');const[x,y]=ctr(b);burst(x,y,jp?200:rare?120:60,jp?16:11);flash(jp?'#ffd52e':'#fff');
  $('#chestm').innerHTML=(jp?'JACKPOT!! ':rare?'レア！ ':'')+`+${c} ${im('1fa99')}${tk}`;if(jp){voice('jackpot');sfx.rare();bigText('JACKPOT!','#ffc82e')}else{sfx.coin();if(rare)voice('sr')}}}
function lvUp(L){const o=ov(`<div class="modal" style="position:relative;overflow:hidden;background:linear-gradient(160deg,#fff3c4,#ffe0f0)"><div class="rays"></div><div style="position:relative">${masc('h')}<h1>LEVEL UP!</h1><p class="rank" style="font-size:90px">${L}</p><p>${NE('नयाँ लेभलमा पुग्नुभयो!','You reached a new level!')}</p><button class="btn g full" id="lok">OK</button></div></div>`);
 sfx.lvup();voice('lvup');confetti(200);flash('#ffd52e');o.querySelector('#lok').onclick=()=>o.remove()}

/* ---------- grammar dictionary ---------- */
let dictLv=5,dictQ='';
/* v5.60 検索欄で 日本語が 打てない 問題を 直した：
   前は 1文字 打つたびに 画面ごと 作り直して 入力欄も 新しく していたので、
   iPhone の 日本語変換（まだ 確定していない 文字）が 毎回 切れていた。
   いまは 入力欄は そのまま のこし、下の リストだけ 作り直す。変換中（composition）は 作り直さない。 */
function dictBody(p){const q=dictQ.trim().toLowerCase();const list=D.GD.map((g,i)=>[g,i]).filter(([g])=>(q?(g[1]+g[4]+g[5]+g[3]).toLowerCase().includes(q):g[0]===dictLv));
 return`<div class="chips" id="dlv">${LV.map(l=>`<button class="chipb${!q&&dictLv===l?' on':''}" data-l="${l}">N${l} <small>(${D.GD.filter(g=>g[0]===l).length})</small></button>`).join('')}</div>
 <div class="gl" id="dl">${list.map(([g,i])=>`<button class="gi${p.gdSeen[i]?' seen':''}" data-g="${i}"><span class="lvb">N${g[0]}</span><span><b>${esc(g[1])}</b><span class="sub">${NE(esc(g[4]),esc(g[5]))}</span></span>${p.gdSeen[i]?'<span style="margin-left:auto">✅</span>':''}</button>`).join('')||'<p class="mut">—</p>'}</div>
 ${q?'':`<p style="margin-top:14px"><button class="btn g full" id="dpr">${im('1f9e9','')} N${dictLv} ${T('ぶんぽう クイズ','व्याकरण क्विज','Grammar quiz')}</button></p>`}`}
/* v5.62 ことば（たんご）の けんさく：この 画面に「ぶんぽう」「ことば」の タブを つけた。
   ことばは DATA.V（N5〜N1）。かんじ・ひらがな・カタカナ・ローマじ・ネパールご・えいごの いみ で さがせる。
   ローマじは 打ちかたの ちがい（si/shi・tu/tsu・のばす 音・小さい っ）を ゆるす。
   学習記録（stats）は ✅ を 出すために 読むだけ。かきかえない。タブと 入力は 記録に のこさない。 */
let dictTab='g',wordLv=5,wordQ='',wordLim=60;const WSTEP=60;
const kHira=s=>String(s).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const K2R=(()=>{const m={},b='あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa ゐi ゑe をo んn がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda ぢji づzu でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo ぁa ぃi ぅu ぇe ぉo ゃya ゅyu ょyo ゎwa ゔvu';
 b.split(' ').forEach(x=>{m[x[0]]=x.slice(1)});
 [['き','ky'],['ぎ','gy'],['に','ny'],['ひ','hy'],['び','by'],['ぴ','py'],['み','my'],['り','ry'],['し','sh'],['じ','j'],['ち','ch'],['ぢ','j']].forEach(([k,c])=>{m[k+'ゃ']=c+'a';m[k+'ゅ']=c+'u';m[k+'ょ']=c+'o'});
 [['ふ','f'],['う','w'],['て','t'],['で','d'],['ゔ','v']].forEach(([k,c])=>{m[k+'ぁ']=c+'a';m[k+'ぃ']=c+'i';m[k+'ぇ']=c+'e';m[k+'ぉ']=c+'o'});m['てゅ']='tyu';m['でゅ']='dyu';return m})();
function k2r(h){let o='',dbl=false;for(let i=0;i<h.length;i++){const c=h[i],two=K2R[h.slice(i,i+2)];
 if(c==='っ'){dbl=true;continue}if(c==='ー'){const v=o.match(/[aiueo]$/);if(v)o+=v[0];continue}
 let r=two||K2R[c];if(two)i++;if(r===undefined){o+=c;dbl=false;continue}if(dbl){o+=r[0];dbl=false}o+=r}return o}
/* 打ちかたの ちがいを そろえる（どちらも この 形に してから くらべる） */
const rFlat=s=>s.replace(/tch/g,'ch').replace(/ou/g,'o').replace(/ei/g,'e').replace(/([a-z])\1+/g,'$1');
function rNorm(q){q=q.toLowerCase().replace(/[\s'’\-ー]/g,'');
 q=q.replace(/sy/g,'sh').replace(/si/g,'shi').replace(/zy|jy/g,'j').replace(/zi|di/g,'ji').replace(/ty|cy/g,'ch').replace(/ti/g,'chi').replace(/tu/g,'tsu').replace(/du/g,'zu').replace(/(^|[^sc])hu/g,'$1fu').replace(/wo/g,'o').replace(/m([bp])/g,'n$1');
 return rFlat(q)}
const wTerms=s=>String(s).toLowerCase().split(/[\/;,、・]/).map(t=>t.replace(/\(.*?\)|（.*?）/g,'').trim()).filter(Boolean).flatMap(t=>t.startsWith('to ')?[t,t.slice(3)]:[t]);
let WIDX=null;function wIdx(){if(WIDX)return WIDX;
 WIDX=D.V.map(v=>{const h=kHira(v[1]);return{j:String(v[0]),jh:kHira(v[0]),h,r:rFlat(k2r(h)),ne:String(v[2]).normalize('NFC'),neT:wTerms(String(v[2]).normalize('NFC')),en:String(v[3]).toLowerCase(),enT:wTerms(v[3])}});return WIDX}
/* 0=ぴったり 1=はじまりが おなじ 2=どこかに ふくむ 9=ちがう */
const wSc=(f,q)=>!q||!f?9:f===q?0:f.startsWith(q)?1:f.includes(q)?2:9;
const wScT=(T,f,q)=>T.includes(q)?0:wSc(f,q);
function wordSearch(raw){const q0=raw.trim().normalize('NFC');if(!q0)return[];const X=wIdx();
 const isJa=/[぀-ヿ一-鿿㐀-䶿々〆]/.test(q0),isNe=/[ऀ-ॿ]/.test(q0),isA=/^[\x20-\x7e]+$/.test(q0);
 const qh=kHira(q0),ql=q0.toLowerCase(),qr=isA?rNorm(q0):'';const out=[];
 for(let i=0;i<X.length;i++){const x=X[i];let s=9;
  if(isJa)s=Math.min(wSc(x.j,q0),wSc(x.jh,qh),wSc(x.h,qh));
  else if(isNe)s=wScT(x.neT,x.ne,q0);
  else if(isA){s=wScT(x.enT,x.en,ql);if(qr.length>=2||qr===ql)s=Math.min(s,wSc(x.r,qr))}
  else s=Math.min(wSc(x.j,q0),wSc(x.h,qh),wScT(x.neT,x.ne,q0),wScT(x.enT,x.en,ql));
  if(s<9)out.push([s,i])}
 out.sort((a,b)=>a[0]-b[0]||D.V[b[1]][4]-D.V[a[1]][4]||X[a[1]].h.length-X[b[1]].h.length||a[1]-b[1]);
 return out.map(a=>a[1])}
function wordBody(p){const q=wordQ.trim();const res=q?wordSearch(q):D.V.map((v,i)=>i).filter(i=>D.V[i][4]===wordLv);const st=p.stats||{};
 return`<div class="chips" id="wlv">${LV.map(l=>`<button class="chipb${!q&&wordLv===l?' on':''}" data-wl="${l}">N${l} <small>(${D.V.filter(v=>v[4]===l).length})</small></button>`).join('')}</div>
 ${q?`<p class="mut" style="margin:10px 0 0">${res.length?T(`${res.length} こ みつかりました`,`${res.length} वटा भेटियो`,`${res.length} found`):T('みつかりません','भेटिएन','Not found')}</p>`:''}
 <div class="gl" id="wl">${res.slice(0,wordLim).map(i=>{const v=D.V[i],s=st['v'+i],ok=s&&s.b>=3;return`<button class="gi wi${ok?' seen':''}" data-w="${i}"><span class="lvb">N${v[4]}</span><span><b>${esc(v[0])}</b>${v[0]!==v[1]?`<span class="wk">${esc(v[1])}</span>`:''}<span class="sub">${NE(esc(v[2]),esc(v[3]))}</span></span><span class="wp">${ok?'✅ ':''}▶</span></button>`}).join('')}</div>
 ${res.length>wordLim?`<p style="margin-top:12px"><button class="btn w full" id="wmore">${T('もっと みる','थप हेर्नुहोस्','Show more')} <small class="mut">(${wordLim} / ${res.length})</small></button></p>`:''}`}
function vDict(){const p=P(),w=dictTab==='w';
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<div class="dtab" id="dtab"><button data-t="g" class="${w?'':'on'}">${im('1f4da','')} ${T('ぶんぽう','व्याकरण','Grammar')}</button><button data-t="w" class="${w?'on':''}">${im('1f9e0','')} ${T('ことば','शब्द','Words')}</button></div>
 <input class="input" id="dq" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${w?'ことば・よみ・romaji / शब्द / word':'さがす / खोज्नुहोस् / search'}" value="${esc(w?wordQ:dictQ)}" style="margin:0 0 6px">
 <p class="mut" id="dinfo" style="margin:0 0 10px;font-size:13px;line-height:1.4;-webkit-touch-callout:none"><b style="color:var(--ink)">${w?`${T('ことば じてん','शब्दकोश','Word dictionary')}`:`${T('ぶんぽう かいせつ','व्याकरण व्याख्या','Grammar guide')}`}</b> · ${w?`${D.V.length} ${NE('वटा शब्द · N5 देखि N1 सम्म · कान्जी, हिरागाना, रोमाजी, नेपाली वा अंग्रेजीमा खोज्नुहोस्','words · N5 to N1 · search by kanji, kana, romaji, Nepali or English')}`:`${D.GD.length} ${NE('वटा व्याकरण · N5 देखि N1 सम्म','grammar points · N5 to N1')}`}</p>
 <div id="dbody">${w?wordBody(p):dictBody(p)}</div></div>`;
 bindTop();
 const q=$('#dq'),body=$('#dbody');let comp=false,last=q.value;
 const upd=()=>{if(q.value===last)return;last=q.value;if(w){wordQ=q.value;wordLim=WSTEP;body.innerHTML=wordBody(P())}else{dictQ=q.value;body.innerHTML=dictBody(P())}};
 q.addEventListener('compositionstart',()=>{comp=true});
 q.addEventListener('compositionend',()=>{comp=false;setTimeout(upd,0)});
 q.addEventListener('input',e=>{if(comp||e.isComposing)return;upd()});
 q.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();q.blur()}});
 /* v5.61 キーボードが 出ている 間は 下の リストの 高さを へらさない（しぼりこみで 短く なっても 画面が 上下に とばないように） */
 q.addEventListener('focus',()=>{body.style.minHeight=body.offsetHeight+'px'});
 q.addEventListener('blur',()=>{body.style.minHeight=''});
 $('#dtab').onclick=e=>{const b=e.target.closest('[data-t]');if(!b||b.dataset.t===dictTab)return;sfx.tap();dictTab=b.dataset.t;vDict()};
 body.onclick=e=>{const l=e.target.closest('[data-l]');if(l){dictLv=+l.dataset.l;dictQ='';vDict();return}
  const wl=e.target.closest('[data-wl]');if(wl){wordLv=+wl.dataset.wl;wordQ='';wordLim=WSTEP;vDict();return}
  const wb=e.target.closest('[data-w]');if(wb){const v=D.V[+wb.dataset.w];if(v){say(v[1]);wb.classList.remove('pl');void wb.offsetWidth;wb.classList.add('pl')}return}
  if(e.target.closest('#wmore')){wordLim+=WSTEP;const sy=scrollY;body.innerHTML=wordBody(P());scrollTo(0,sy);return}
  const b=e.target.closest('[data-g]');if(b){sfx.tap();go('gd',+b.dataset.g);return}
  if(e.target.closest('#dpr'))startQuiz('grammar',{lv:dictLv})}}
/* v5.41 かたちの かわりかた・もっと れいぶん・まちがえやすい（data_gk.js は ここで はじめて 読みこむ） */
/* v5.44 ふりがな ON/OFF（ボタン。せってい は 学習記録とは べつの キー yatra_furi に のこす）と 読解の ことばの いみ */
const FURI_K='yatra_furi';function furiOn(){try{return localStorage.getItem(FURI_K)!=='0'}catch(e){return true}}
function applyFuri(){document.body.classList.toggle('nofuri',!furiOn());document.querySelectorAll('[data-furi]').forEach(b=>{b.textContent='ふりがな '+(furiOn()?'ON':'OFF');b.classList.toggle('w',!furiOn())})}
function furiBtn(){return`<button class="btn sm" data-furi style="min-height:40px;padding:6px 14px">ふりがな ${furiOn()?'ON':'OFF'}</button>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-furi]');if(b){e.preventDefault();e.stopPropagation();try{localStorage.setItem(FURI_K,furiOn()?'0':'1')}catch(x){}applyFuri();return}
 const w=e.target.closest('.rw');if(w){e.stopPropagation();rwPop(+w.dataset.w);return}const pp=document.querySelector('.rwpop');if(pp&&!e.target.closest('.rwpop'))pp.remove()},true);
applyFuri();
let RWP=null;function loadRW(){if(D.RW)return Promise.resolve();if(!RWP)RWP=new Promise(r=>{const s=document.createElement('script');s.src='data_rw.js';s.onload=()=>r();s.onerror=()=>{RWP=null;r()};document.head.appendChild(s)});return RWP}
function rwHtml(i,text,br){const S=D.RW&&D.RW.S[i];if(!S||S[0]!==text.length)return null;const sel=(P()||{}).sel||5;let s=text;const ins=[];for(let k=1;k<S.length;k+=3)ins.push([S[k],S[k+1],S[k+2]]);
 for(let k=ins.length-1;k>=0;k--){const[a,b,g]=ins[k];s=s.slice(0,a)+'\u0001'+g+'\u0002'+s.slice(a,b)+'\u0003'+s.slice(b)}
 let h=rb(s).replace(/\u0001(\d+)\u0002/g,(m,g)=>`<span class="rw${D.RW.W[+g][4]<=sel?' hi':''}" data-w="${g}">`).replace(/\u0003/g,'</span>');return br?h.replace(/\n/g,'<br>'):h}
function rwPop(g){const w=D.RW&&D.RW.W[g];if(!w)return;const o=document.querySelector('.rwpop');if(o)o.remove();const d=document.createElement('div');d.className='rwpop';
 d.innerHTML=`<div style="display:flex;align-items:center;gap:10px"><b style="font-size:24px">${esc(w[0])}</b>${w[0]!==w[1]?`<span class="mut" style="font-size:17px">${esc(w[1])}</span>`:''}<span class="lvb">N${w[4]}</span><button class="play" data-say="${esc(w[1])}" style="width:36px;height:36px;font-size:13px;margin-left:auto">▶</button><button class="btn w sm" data-x style="min-height:36px;padding:4px 12px">×</button></div><div class="tr ne" style="margin-top:6px">${esc(w[2])}</div><div class="tr en" style="margin-top:6px">${esc(w[3])}</div>`;
 d.onclick=e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say);if(e.target.closest('[data-x]'))d.remove()};document.body.appendChild(d)}
function rwOn(el,i,text,br){if(!el)return;loadRW().then(()=>{const h=rwHtml(i,text,br);if(!h)return;el.innerHTML=h;el.classList.add('rwon');if(!el.previousElementSibling||!el.previousElementSibling.classList||!el.previousElementSibling.classList.contains('rwhint'))el.insertAdjacentHTML('beforebegin',`<div class="rwhint">${T('ことばを タップすると いみが みられます','शब्द थिच्दा अर्थ हेर्न सकिन्छ','Tap a word to see its meaning')}</div>`)})}
function rwQuiz(q){const m=/^r(\d+)_/.exec(q.it.id||'');if(!m)return;const i=+m[1];if(!D.R[i]||D.R[i][2]!==q.it.text)return;if(Q.qs.slice(Q.i+1).some(x=>x.it&&(x.it.id||'').startsWith('r'+i+'_')))return;rwOn($('#rpass'),i,q.it.text,true)}
let GKP=null;function loadGK(){if(D.GK)return Promise.resolve();if(!GKP)GKP=new Promise(r=>{const s=document.createElement('script');s.src='data_gk.js';s.onload=()=>r();s.onerror=()=>{GKP=null;r()};document.head.appendChild(s)});return GKP}
const gkE=g=>(D.GK||{})[g[0]+'|'+g[1]];
const GKL={'どうし1':['क्रिया समूह १','verb group 1'],'どうし2':['क्रिया समूह २','verb group 2'],'どうし3（する）':['क्रिया समूह ३ (する)','verb group 3 (する)'],'どうし3（くる）':['क्रिया समूह ३ (くる)','verb group 3 (くる)'],'いA':['い-विशेषण','い-adjective'],'なA':['な-विशेषण','な-adjective'],'N':['नाम','noun'],'ふつうけい':['साधारण रूप','plain form'],'ていねいけい':['विनम्र रूप','polite form'],'かず':['संख्या','number'],'ぶん':['वाक्य','sentence'],'ぎもんし':['प्रश्नवाचक शब्द','question word']};
function gkH(g){const x=gkE(g);if(!x)return'';const[f,e,m]=x;const hl=t=>esc(t).replace(/〔([^〕]*)〕/,'<b class="gkc">$1</b>');
 return `<div class="gk"><h3>${im('1f527','')} ${T('かたちの かわりかた','शब्दको रूप कसरी बदलिन्छ','How the words change')}</h3>
 <div class="gkt">${f.map(([l,r,a,b])=>{const L=GKL[l];return`<div class="gkr"><div class="gkl"><b>${esc(l)}</b>${L?`<small>${NE(L[0],L[1])}</small>`:''}</div><div class="gkf"><span class="gkb">${esc(a)}</span><span class="gka">→</span><span class="gkv">${hl(b)}</span><small>${esc(r)}</small></div></div>`}).join('')}</div>
 <h3>${im('1f4dd','')} ${T('もっと れいぶん','थप उदाहरण','More examples')}</h3>
 ${e.map(([j,n,en])=>`<div class="ex gke"><div style="display:flex;gap:10px;align-items:flex-start"><button class="play" data-say="${esc(j)}">▶</button><div><div class="jp">${rb(j)}</div><div class="ne">${esc(n)}</div><div class="en mut">${esc(en)}</div></div></div></div>`).join('')}
 ${m.length?`<h3>${im('1f440','')} ${T('まちがえやすい','गल्ती हुने ठाउँ','Common mistakes')}</h3>${m.map(([w,o,j,n])=>`<div class="gkm"><div class="gkw">✕ ${rb(w)}</div><div class="gko">○ ${rb(o)}</div><div class="gkj">${esc(j)}</div><div class="ne">${esc(n)}</div></div>`).join('')}`:''}</div>`}
function gxH(g){const gk=gkE(g);const x=(D.GX||{})[g[1]]||(gk&&gk[3]);if(!x)return'';const[kz,use]=x;
 return `<div class="gx"><h3>${im('1f9f1','')} ${T('くみたて','वाक्यको बनोट','How the sentence is built')}</h3><div class="gxk">${kz.map(([a,b])=>`<div class="gxp"><b>${rb(a)}</b>${b?`<small>${esc(b)}</small>`:''}</div>`).join('<span class="gxa">＋</span>')}</div>
 <h3>${im('1f4a1','')} ${T('つかいかた','प्रयोग गर्ने तरिका','How to use it')}</h3><ol class="gxu">${use.map(u=>`<li>${esc(u)}</li>`).join('')}</ol></div>`}
function vGd(i){const p=P(),g=D.GD[i];if(!p.gdSeen[i]){p.gdSeen[i]=1;mission('gd',1);addXp(p,5);save()}
 const same=D.GD.map((x,j)=>[x,j]).filter(([x])=>x[0]===g[0]);const k=same.findIndex(([,j])=>j===i);const prev=same[k-1],nx=same[k+1];
 $('#view').innerHTML=`<div class="wrap"><button class="btn w" id="gb">← ${T('もどる','फर्कने','Back')}</button>
 <div class="card" style="margin-top:12px"><span class="pill" style="padding:3px 10px">N${g[0]}</span><h1 style="margin:10px 0 4px">${esc(g[1])}</h1>
 <p><b>${T('せつぞく','जोड्ने तरिका','Form')}</b>: <span style="font-size:18px">${esc(g[2])}</span></p>
 <p style="font-size:18px">${esc(g[3])}</p><p class="ne" style="font-size:19px;font-weight:600">${esc(g[4])}</p><p class="en" style="font-size:17px">${esc(g[5])}</p>
 <div class="ex"><div style="display:flex;gap:10px;align-items:flex-start"><button class="play" data-say="${esc(g[6])}">▶</button><div><div class="jp">${rb(g[6])}</div><div class="ne">${esc(g[7])}</div><div class="en mut">${esc(g[8])}</div></div></div></div>
 <div id="gkbox">${gkH(g)}</div>${gxH(g)}${g[9]?`<div class="tip">${im('1f1f3-1f1f5')} <b>${NE('नेपालीका लागि','For Nepali speakers')}</b><p class="ne" style="margin:4px 0 0">${esc(g[9])}</p></div>`:''}
 <div style="margin-top:10px">${furiBtn()}</div></div>
 <div style="display:flex;gap:10px;margin-top:14px">${prev?`<button class="btn w" data-go="${prev[1]}" style="flex:1">← ${esc(prev[0][1])}</button>`:''}${nx?`<button class="btn" data-go="${nx[1]}" style="flex:1">${esc(nx[0][1])} →</button>`:''}</div>
 <p style="margin-top:12px"><button class="btn g full" id="gq">${im('1f9e9','')} N${g[0]} ${T('れんしゅう','अभ्यास','Practice')}</button></p></div>`;
 $('#gb').onclick=()=>go('dict');$('#gq').onclick=()=>startQuiz('grammar',{lv:g[0]});
 $('#view').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go('gd',+b.dataset.go));
 $('#view').querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));
 setTimeout(()=>say(g[6]),250);
 const bindSay=r=>r.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));
 if(!D.GK)loadGK().then(()=>{const bx=$('#gkbox');if(!bx||route!=='gd'||D.GD[i]!==g)return;bx.innerHTML=gkH(g);bindSay(bx);
  const gx=bx.nextElementSibling;if(!(gx&&gx.classList.contains('gx'))){const h=gxH(g);if(h)bx.insertAdjacentHTML('afterend',h)}})}

/* ---------- reading ---------- */
function vRead(){const p=P();/* v5.50: N5〜N1 の タブ。はじめは 今の レベル（p.sel）、えらんだ タブは p.rdLv に おぼえる */let lv=p.rdLv;if(!lv||!unlocked(p,lv))lv=unlocked(p,p.sel)?p.sel:5;
 const RI=D.R.map((r,i)=>[r,i]);const cnt=l=>{const a=RI.filter(([r])=>r[0]===l);return[a.filter(([r,i])=>p.readDone[i]).length,a.length]};
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f4d6','')} ${T('ちょうぶん どっかい','लामो पाठ पढाइ','Reading')}</h1>
 <p class="mut">${NE('पढेर प्रश्नको उत्तर दिनुहोस्। ज्याक्मारुको आवाजमा सुन्न पनि सकिन्छ।','Read and answer. You can also listen to the whole passage.')}</p>
 <div class="lvtabs" id="rdlv">${LV.map(l=>{const u=unlocked(p,l),[d,n]=cnt(l);return`<button class="lvt${lv===l?' on':''}" data-l="${l}" ${u?'':'disabled'}><b>N${l}</b><small>${u?d+'/'+n:'🔒'}</small></button>`}).join('')}</div>
 <div class="gl">${RI.filter(([r])=>r[0]===lv).map(([r,i])=>`<button class="gi" data-r="${i}"><span class="lvb">N${r[0]}</span><span><b>${rb(r[1]).replace(/<rt>[^<]*<\/rt>/g,'')}</b><span class="sub">${p.readDone[i]?'✅ '+p.readDone[i]+'/'+r[5].length:NE('नयाँ','New')}</span></span>${im('1f4dc','')}</button>`).join('')||`<p class="mut">${T('この レベルの 文章は まだ ありません','यो तहको पाठ अहिले छैन','No passages for this level yet')}</p>`}</div></div>`;
 bindTop();$('#rdlv').onclick=e=>{const b=e.target.closest('[data-l]');if(!b||b.disabled)return;p.rdLv=+b.dataset.l;save();sfx.tap();vRead()};
 $('#view').querySelector('.gl').onclick=e=>{const b=e.target.closest('[data-r]');if(b&&!b.disabled)go('reader',+b.dataset.r)}}
function vReader(i){const p=P(),r=D.R[i];const ans={};
 $('#view').innerHTML=`<div class="wrap"><button class="btn w" id="rb">← ${T('もどる','फर्कने','Back')}</button>
 <h1 style="margin:12px 0">${rb(r[1])}</h1><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" id="rplay">▶ ${T('ぜんぶ きく','पूरै सुन्ने','Listen')}</button>${furiBtn()}</div>
 <div class="passage" id="rpass" style="margin-top:12px">${rb(r[2])}</div>
 <div id="rq">${r[5].map((q,k)=>{const ch=shuffle(q[1]);return`<div class="card" style="margin-top:12px"><b style="font-size:18px">Q${k+1}. ${rb(q[0])}</b><div class="gl">${ch.map(c=>`<button class="ch" style="font-size:17px;min-height:54px" data-q="${k}" data-c="${esc(c)}">${rb(c)}</button>`).join('')}</div></div>`}).join('')}</div>
 <details class="card" style="margin-top:12px" id="trd"><summary>${T('やく','अनुवाद','Translation')}</summary><div class="tr ne">${esc(r[3])}</div><div class="tr en">${esc(r[4])}</div></details></div>`;
 $('#rb').onclick=()=>go('read');$('#rplay').onclick=()=>playKey('R'+i).then(ok=>{if(!ok)ttsFallback(rd(r[2]))});
 $('#rq').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const k=+b.dataset.q;if(ans[k]!==undefined)return;const ok=b.dataset.c===r[5][k][1][0];ans[k]=ok;
  b.parentNode.querySelectorAll('[data-q]').forEach(x=>{x.disabled=true;if(x.dataset.c===r[5][k][1][0])x.classList.add('ok')});if(!ok)b.classList.add('ng');
  const[x,y]=ctr(b);logAns(p,'r',ok);if(ok){sfx.ok(2);burst(x,y,40);voice('ok');floatTxt('+30 XP',x,y)}else{sfx.ng();voice('ng');shake()}
  if(Object.keys(ans).length===r[5].length){const n=Object.values(ans).filter(Boolean).length;const xp=n*30;const lvup=addXp(p,xp);p.coins+=n*10;p.readDone[i]=Math.max(p.readDone[i]||0,n);mission('read',1);checkBadges(p);save();$('#trd').open=true;rwOn($('#rpass'),i,r[2]);
   toast(`${n}/${r[5].length} せいかい！ +${xp} XP +${n*10}`,'1f4d6');if(n===r[5].length){confetti(120);sfx.win();voice('win')}if(lvup)setTimeout(()=>lvUp(lvOf(p.xp)),900)}else save()}}

/* ---------- game hub ---------- */
const COST={gacha:100,catch:30,mem:20,slot:20};
function vGame(){const p=P();
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<div class="masc-row">${masc('h')}<div class="bubble">${T('コインで あそぶのだ！','कोइनले खेलौं!','Play with your coins!')}</div></div>
 <div class="games" id="games">
  <button class="game" data-g="board" style="background:linear-gradient(160deg,#ff8a00,#7b2cff 60%,#22184a);grid-column:1/-1;min-height:150px">${im('1f3ef','')}<b>ヤトラ・ボード</b><span class="sub" style="color:#fff">${NE('ग्याचाका पात्रले खेल्ने कार्ड बोर्ड खेल','Card board game with your gacha buddies')}</span></button>
  <button class="game" data-g="shoot" style="background:linear-gradient(160deg,#22184a,#ff4757);grid-column:1/-1;min-height:170px">${im('1f3af','')}<b>${T('ことばスナイパー','शब्द स्नाइपर','Word Sniper')}</b><span class="sub" style="color:#fff">${NE('सही शब्द भएको ड्रोन खसाल्नुहोस्! HEADSHOT = बोनस','Shoot the drone with the right word! HEADSHOT = bonus')}</span><span class="cost">FREE</span></button>
  ${bannerCards(p)}
  <button class="game" data-g="catch" style="background:linear-gradient(160deg,#2f6bff,#00a6b8)">${im('1f680','')}<b>${T('ことばキャッチ','शब्द समात्ने','Word catch')}</b><span class="cost">${im('1fa99','')}${COST.catch}</span></button>
  <button class="game" data-g="mem" style="background:linear-gradient(160deg,#1fc46b,#0f8a48)">${im('1f0cf','')}<b>${T('しんけいすいじゃく','जोडी मिलाउने','Memory')}</b><span class="cost">${im('1fa99','')}${COST.mem}</span></button>
  <button class="game" data-g="slot" style="background:linear-gradient(160deg,#ff8a1f,#ff4757)">${im('1f3b2','')}<b>${T('クイズスロット','क्विज स्लट','Quiz slot')}</b><span class="cost">${im('1fa99','')}${COST.slot}</span></button>
 </div>
 <h2>${im('1f6e1','')} ${T('ショップ','पसल','Shop')}</h2>
 <div class="games"><button class="game" data-g="boost" style="background:linear-gradient(160deg,#8f5bff,#22184a)">${im('1f680','')}<b>XP×2 15ふん</b><span class="cost">${im('1fa99','')}150</span></button>
  <button class="game" data-g="freeze" style="background:linear-gradient(160deg,#00a6b8,#2f6bff)">${im('1f9ea','')}<b>${T('ストリーク まもり','लगातार जोगाउने','Streak freeze')}</b><span class="sub" style="color:#fff">×${p.freeze}</span><span class="cost">${im('1fa99','')}150</span></button></div>
 <p style="margin-top:14px"><button class="btn w full" id="dexb">${im('1f4d6','')} ${T('ずかん','सङ्ग्रह','Collection')} ${Object.keys(p.coll).length}/${D.CHARS.length}</button></p></div>`;
 bindTop();$('#dexb').onclick=()=>go('dex');
 $('#games').parentNode.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=b.dataset.g;sfx.tap();
  if(g==='gacha'){const bid=b.dataset.b||'yak';if(!gPay(1))return;gacha(1,bid)}
  else if(g==='glist'){gList(b.dataset.b||'yak');return}
  else if(g==='gacha10'){if(!gPay(10))return;gacha(10,b.dataset.b||'yak')}
  else if(g==='boost'){if(!pay(150))return;p.boostUntil=Math.max(NOW(),p.boostUntil)+15*60000;save();bigText('XP ×2!','#8f5bff');sfx.win();go('game')}
  else if(g==='freeze'){if(!pay(150))return;p.freeze++;save();sfx.coin();go('game')}
  else if(g==='board'){if(window.YBoard)YBoard.open()}
  else if(g==='shoot'){p.minis++;mission('mini',1);gShoot()}
  else{if(!pay(COST[g]))return;p.minis++;mission('mini',1);({catch:gCatch,mem:gMem,slot:gSlot})[g]()}})}
/* ガチャの はらいかた（v5.25）：ガチャけん（チケット）を 先に つかう。
   1かい＝チケット1枚 か 100コイン。10れん＝チケット10枚。チケットが 10枚 ないときは、たりない 分を 1かい 90コインで はらう */
function gCost(n,p){p=p||P();if(n===1)return p.tickets>0?{t:1,c:0}:{t:0,c:COST.gacha};const t=Math.min(p.tickets,10);return{t,c:(10-t)*90}}
function gCostLbl(n,p){const k=gCost(n,p);return[k.t?`${im('1f39f','')}${k.t}`:'',k.c?`${im('1fa99','')}${k.c}`:''].filter(Boolean).join(' + ')}
function gPay(n){const p=P(),k=gCost(n,p);if(k.c&&!pay(k.c))return false;p.tickets-=k.t;save();return true}
function pay(c){const p=P();if(p.coins<c){toast(`コインが たりない… <span class="sub">${NE('कोइन पुगेन। क्विज खेल्नुहोस्!','Not enough coins. Play a quiz!')}</span>`,'1fa99');sfx.ng();return false}p.coins-=c;save();return true}

/* gacha */
/* レア度の確率（CARD_DESIGN.md 3章）。ユニークは 引いたカードが 5000分の1 で 強化版になる */
const RATE=[['LG',.003],['EP',.012],['SSR',.04],['SR',.12],['R',.3],['N',1]],UQP=1/5000,RORD='LG EP SSR SR R N'.split(' ');
const RCOL={N:'#8a8aa8',R:'#2f6bff',SR:'#b04bff',SSR:'#ff4fa0',EP:'#0fd99a',LG:'#ffb300'};
const RLB=r=>window.YBoard&&YBoard.rlabel?YBoard.rlabel(r):r;
/* ガチャの種類。日本時間で日ごとに1つが「ピックアップ」（SSR 4%→8%） */
const BAN=id=>(D.BANNERS||[]).find(b=>b.id===id)||{id:'yak',ja:'ヤクまるガチャ',ne:'ग्याचा',en:'Gacha',icon:'1f3b0',c1:'#ff5fa8',c2:'#8f5bff',sub:['','']};
function pickupId(){const L=D.BANNERS||[];if(!L.length)return'yak';return L[Math.floor((NOW()+9*3600e3)/864e5)%L.length].id}
const inBan=(c,bid)=>(c[5]||'yak')===bid;
function bannerCards(p){return (D.BANNERS||[BAN('yak')]).map(b=>{const all=D.CHARS.filter(c=>inBan(c,b.id)),own=all.filter(c=>p.coll[c[0]]).length,pu=pickupId()===b.id;
 return`<div class="game banner" style="background:linear-gradient(160deg,${b.c1},${b.c2});grid-column:1/-1;cursor:default">${pu?`<span class="pu">PICK UP! SSR ×2</span>`:''}
  <div style="display:flex;align-items:center;gap:10px">${im(b.icon,'')}<div style="text-align:left;flex:1"><b>${T(b.ja,b.ne,b.en)}</b><span class="sub" style="color:#fff;display:block">${NE(b.sub[0],b.sub[1])} · SSR ${pu?8:4}% · EPIC 1.2% · LEGEND 0.3%</span><span class="sub" style="color:#fff">${im('1f4d6','')} ${own}/${all.length}</span></div></div>
  <div style="margin-top:8px;font-weight:900;color:#fff">${im('1f39f','')} ガチャけん ${p.tickets}まい · ${im('1fa99','')} ${p.coins}</div>
  <div style="display:flex;gap:8px;margin-top:6px"><button class="btn w" style="flex:1" data-g="gacha" data-b="${b.id}"><b>1かい</b>${gCostLbl(1,p)}</button><button class="btn y" style="flex:1" data-g="gacha10" data-b="${b.id}"><b>10れん</b>${gCostLbl(10,p)} · SR!</button></div>
  <button class="btn w" style="width:100%;margin-top:8px" data-g="glist" data-b="${b.id}">📜 ${T('でる カードの いちらん','निस्कने कार्डहरूको सूची','Card list')}（${all.length}${T('しゅるい','प्रकार',' kinds')}）</button></div>`}).join('')}
function roll(minR,bid){bid=bid||'yak';const rate=RATE.map(([k,v])=>[k,k==='SSR'&&pickupId()===bid?v*2:v]);let r=Math.random(),rar='N';for(const[k,v]of rate){if(r<v){rar=k;break}r-=v}if(minR==='SR'&&(rar==='N'||rar==='R'))rar='SR';const pool=D.CHARS.filter(c=>c[4]===rar&&inBan(c,bid));return pick(pool.length?pool:D.CHARS.filter(c=>c[4]===rar))}
function gacha(n,bid){bid=bid||'yak';const p=P();const res=[];for(let i=0;i<n;i++)res.push(roll(n===10&&i===9?'SR':null,bid));
 // ユニーク（強化版）：1枚ごとに 5000分の1
 const uq=res.map(c=>Math.random()<UQP&&window.YBoard&&YBoard.has(c[0]+'~u'));
 let dup=0;res.forEach((c,i)=>{const k=uq[i]?c[0]+'~u':c[0];const had=p.coll[k]||0;p.coll[k]=had+1;if(!uq[i]&&had>=3)dup++});p.pulls+=n;checkBadges(p);save();
 const bi=res.map((c,i)=>i).sort((a,b)=>(uq[b]-uq[a])||RORD.indexOf(res[a][4])-RORD.indexOf(res[b][4]))[0],best=res[bi],bu=uq[bi],bonus=0;
 voice('gacha');const o=ov(`<div class="modal" style="padding:14px"><div class="reveal" id="rv" style="background:radial-gradient(circle,#4a3a9a,#22184a)"><div style="position:relative;display:grid;justify-items:center;gap:8px">${im('1f381','big')}<b style="font-size:18px">${esc(BAN(bid).ja)}</b><b style="font-size:22px">${NE('के निस्कन्छ?','What will it be?')}</b></div></div></div>`);
 const rv=o.querySelector('#rv');const gift=rv.querySelector('img');gift.style.animation='wob .25s infinite';sfx.spin();
 setTimeout(()=>{const R=best[4];const ssr=R==='SSR'||R==='EP'||R==='LG'||bu,sr=R==='SR';
  rv.style.background=ssr?'linear-gradient(135deg,#ff4757,#ffc82e,#1fc46b,#2f6bff,#8f5bff)':`radial-gradient(circle,${RCOL[R]},#22184a)`;if(ssr){rv.style.backgroundSize='300% 300%';rv.style.animation='rain 2s linear infinite'}
  flash(ssr?'#ffe14d':sr?'#e0b0ff':'#fff');if(ssr||sr){shake();sfx.rare();voice(ssr?'ssr':'sr');bigText((bu?'UNIQUE':RLB(R))+'!!',bu?'#b3f0ff':R==='EP'?'#0fd99a':ssr?'#ffc82e':'#d79bff');confetti(bu?600:R==='LG'?420:ssr?260:120)}else sfx.win();
  rv.innerHTML=`<div class="rays"></div><div style="position:relative;display:grid;justify-items:center;gap:6px"><div class="rar">${bu?'UNIQUE · ':''}${RLB(R)}</div><div class="gbig">${window.YBoard&&YBoard.has(best[0])?YBoard.card(best[0]+(bu?'~u':''),{w:150}):`<img class="big" src="${IMG(best[0])}" alt="">`}</div><b style="font-size:26px">${nmR(best)}</b><span class="sub" style="color:#fff">${NE(esc(best[2]),esc(best[3]))}</span>
   ${n>1?`<div class="g10">${res.map((c,i)=>`<button class="g10c g10y R${c[4]}" data-gi="${i}" style="animation-delay:${.15+i*.12}s">${uq[i]?YBoard.card(c[0]+'~u',{w:62}):YC(c,{w:62})}</button>`).join('')}</div><p class="sub" style="color:#fff;margin:2px 0 0">${NE('थिचेर ठूलो हेर्नुहोस्','Tap a card to see it big')}</p>`:''}
   ${bu?'<b>✨ 5000分の1 ユニーク！ ✨</b>':dup?`<b>💠 ${T('4枚目からは かけらに 分解できる','चौथो देखि टुक्रा बनाउन सकिन्छ','From the 4th copy you can break it into shards')} ×${dup}</b>`:'<b>NEW!</b>'}</div>`;
  const ok=document.createElement('div');ok.style.cssText='display:flex;gap:8px;margin-top:12px';const pq=P();ok.innerHTML=`<button class="btn p" id="again" style="flex:1"><b>${n>1?'もう10れん':'もう1かい'}</b> ${gCostLbl(n,pq)}</button><button class="btn w" id="gok" style="flex:1">OK</button>`;o.querySelector('.modal').appendChild(ok);
  const gl=document.createElement('p');gl.style.cssText='margin:8px 0 0;font-weight:900;text-align:center';gl.innerHTML=`${im('1f39f','')} のこり ガチャけん ${pq.tickets}まい · ${im('1fa99','')} ${pq.coins}`;o.querySelector('.modal').appendChild(gl);
  o.querySelectorAll('[data-gi]').forEach(x=>x.onclick=()=>{const c=res[+x.dataset.gi];if(window.YBoard&&YBoard.has(c[0])){const z=YBoard.info(c[0]+(uq[+x.dataset.gi]?'~u':''),`<p class="note">${NE(esc(c[2]),esc(c[3]))}</p>`);return}const z=ov(`<div class="modal g10z"><span class="r R-${c[4]}">${c[4]}</span><img class="big" src="${IMG(c[0])}" alt=""><b style="font-size:26px;display:block">${nmR(c)}</b><span class="sub">${NE(esc(c[2]),esc(c[3]))}</span><button class="btn full" style="margin-top:12px">OK</button></div>`);z.style.zIndex=45;const cl=()=>z.remove();z.querySelector('button').onclick=cl;z.onclick=e=>{if(e.target===z)cl()}});
  o.querySelector('#gok').onclick=()=>{o.remove();go('game')};o.querySelector('#again').onclick=()=>{o.remove();if(!gPay(n))return go('game');gacha(n,bid)}},1500)}
/* ガチャごとの 出るカードの一覧（レア度ごとの確率と、1枚あたりの確率） */
function gRates(bid){const pu=pickupId()===bid;const r={LG:.003,EP:.012,SSR:pu?.08:.04,SR:.12,R:.3};r.N=1-r.LG-r.EP-r.SSR-r.SR-r.R;return r}
function gList(bid){const p=P(),b=BAN(bid),rt=gRates(bid),all=D.CHARS.filter(c=>inBan(c,bid));const TY={c:'クリーチャー',e:'そうび',s:'じゅもん',l:'とち',t:'わな'};
 const sec=RORD.map(R=>{const cs=all.filter(c=>c[4]===R);if(!cs.length)return'';const per=rt[R]/cs.length*100;
  return`<h3 style="margin:12px 0 4px"><span class="r R-${R}" style="position:static;display:inline-block;padding:0 8px;border-radius:8px;color:#fff">${RLB(R)}</span> ${(rt[R]*100).toFixed(1)}% <small class="mut">${cs.length}しゅるい · 1まい ${per<0.1?per.toFixed(3):per.toFixed(2)}%</small></h3>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px">${cs.map(c=>{const d=window.YBoard&&YBoard._DEF[c[0]],own=p.coll[c[0]]||0;return`<button class="gi" data-gl="${c[0]}" style="padding:4px 6px;gap:6px;min-height:0;${own?'':'opacity:.75'}"><img src="${IMG(c[0])}" alt="" style="width:30px;height:30px" loading="lazy"><span style="flex:1;text-align:left;line-height:1.2"><b style="font-size:14px">${esc(c[1])}</b><span class="sub" style="display:block;font-size:11px">${d?TY[d.t]||'':''}</span></span>${own?`<b style="color:#1fc46b;font-size:13px">✓${own}</b>`:''}</button>`}).join('')}</div>`}).join('');
 const o=ov(`<div class="modal" style="max-height:86vh;overflow:auto;text-align:left;padding:14px"><h2 style="margin:0">📜 ${T(b.ja,b.ne,b.en)}</h2><p class="mut" style="margin:4px 0">${all.length}しゅるい · どのカードも 5000分の1で ユニーク（強化版）に なる${pickupId()===bid?' · PICK UP! SSR ×2':''}</p>${sec}<button class="btn full" id="glok" style="margin-top:12px;position:sticky;bottom:0">OK</button></div>`);
 o.querySelector('#glok').onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()};
 o.querySelectorAll('[data-gl]').forEach(x=>x.onclick=()=>{if(window.YBoard&&YBoard.has(x.dataset.gl)){const z=YBoard.info(x.dataset.gl);if(z)z.style.zIndex=10060}})}
const YC=(c,o)=>window.YBoard&&YBoard.has(c[0])?YBoard.card(c[0],o):im(c[0],'');
const nmR=c=>c[7]&&c[7]!==c[1]?`<ruby>${esc(c[1])}<rt>${esc(c[7])}</rt></ruby>`:esc(c[1]);
let dexTab=null;
function vDex(){const p=P();if(window.YBoard)YBoard.starter();const bans=D.BANNERS||[BAN('yak')];if(!dexTab||!bans.find(b=>b.id===dexTab))dexTab=bans[0].id;
 const tot=Object.keys(p.coll).filter(k=>D.CHARS.some(c=>c[0]===k)).length;
 const cs=D.CHARS.filter(c=>inBan(c,dexTab)),b=BAN(dexTab);
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f4d6','')} ${T('ずかん','सङ्ग्रह','Collection')} <span class="mut" style="font-size:16px">${tot}/${D.CHARS.length}</span></h1>
 <div class="dexbar"><div style="width:${Math.round(tot/D.CHARS.length*100)}%"></div></div>
 <p style="display:flex;gap:8px;margin:8px 0"><button class="btn y" style="flex:1" id="dkb">${im('1f0cf','')} ${T('デッキ','डेक','Deck')}</button><button class="btn p" style="flex:1" id="tog">${im('1f3b0','')} ${T('ガチャへ','ग्याचा','To gacha')}</button></p>
 <div class="dextabs">${bans.map(x=>{const a=D.CHARS.filter(c=>inBan(c,x.id));return`<button data-t="${x.id}" class="${x.id===dexTab?'on':''}" style="--c1:${x.c1};--c2:${x.c2}">${im(x.icon,'')}<span>${esc(x.ja.replace('ガチャ',''))}</span><small>${a.filter(c=>p.coll[c[0]]).length}/${a.length}</small></button>`}).join('')}</div>
 <p class="mut" style="margin:6px 0">${NE('थिचेर प्रभाव हेर्नुहोस् / अवतार बनाउनुहोस्','Tap to see the effect / set as avatar')}</p>
 <div class="dexg" id="dex">${cs.map(c=>{const own=p.coll[c[0]],uo=p.coll[c[0]+'~u']||0,bd=window.YBoard&&YBoard.has(c[0]);return own||uo?`<button data-c="${c[0]}" class="${p.avatar===c[0]?'cur':''}">${uo&&bd?YBoard.card(c[0]+'~u',{w:100}):YC(c,{w:100})}<small>×${own||0}${uo?' ・U×'+uo:''}</small></button>`:`<button class="no"${bd?` data-c="${c[0]}" data-no="1"`:' disabled'}><span class="q">？</span><span class="r R-${c[4]}">${RLB(c[4])}</span></button>`}).join('')}</div></div>`;
 bindTop();$('#tog').onclick=()=>go('game');$('#dkb').onclick=()=>{if(window.YBoard)YBoard.deck(()=>vDex())};
 document.querySelectorAll('.dextabs [data-t]').forEach(x=>x.onclick=()=>{dexTab=x.dataset.t;sfx.tap();vDex()});
 $('#dex').onclick=e=>{const bt=e.target.closest('[data-c]');if(!bt)return;const c=D.CHARS.find(x=>x[0]===bt.dataset.c);sfx.tap();
  if(bt.dataset.no){if(window.YBoard)YBoard.info(c[0],`<p class="note">${T('まだ 持っていない。かけらで 作れる。','अझै छैन। टुक्राले बनाउन सकिन्छ।','Not owned yet. You can craft it with shards.')}</p>`,()=>vDex());return}
  const uo=p.coll[c[0]+'~u']||0;
  const extra=`<p class="note">${NE(esc(c[2]),esc(c[3]))} · ×${p.coll[c[0]]||0}${uo?' ・ユニーク×'+uo:''}</p><div class="row"><button class="b p" id="dxav">${T('アバターにする','अवतार बनाउने','Set as avatar')}</button>${uo?`<button class="b g" id="dxu">${T('ユニークを見る','युनिक हेर्ने','See unique')}</button>`:''}</div>`;
  const o=window.YBoard&&YBoard.info(p.coll[c[0]]?c[0]:c[0]+'~u',extra,()=>vDex());
  if(o&&o.querySelector('#dxu'))o.querySelector('#dxu').onclick=()=>{o.remove();YBoard.info(c[0]+'~u','',()=>vDex())};
  const setAv=()=>{p.avatar=c[0];save();sfx.coin();const[x,y]=ctr(bt);burst(x,y,40);if(o)o.remove();vDex()};
  if(o)o.querySelector('#dxav').onclick=setAv;else setAv()}}

/* mini games */
function gameShell(title,body){$('#nav').hidden=true;$('#view').innerHTML=`<div class="wrap"><div class="topbar"><button class="x" id="gx">✕</button><h2 style="margin:0;flex:1">${title}</h2><span class="pill" id="gs">0</span><span class="pill" id="gt"></span></div>${body}</div>`;$('#gx').onclick=()=>{gStop();go('game')}}
let gTimer=null,gSpawn=null;function gStop(){clearInterval(gTimer);clearInterval(gSpawn);gTimer=gSpawn=null}
function gEnd(score,coins,xp){gStop();const p=P();p.coins+=coins;const lvup=addXp(p,xp);save();
 const o=ov(`<div class="modal">${masc('h')}<h1>${T('おわり！','सकियो!','Finished!')}</h1><p class="rank" style="font-size:80px">${score}</p><p style="font-size:22px;font-weight:900">${im('1fa99')} +${coins} · +${xp} XP</p><button class="btn g full" id="ge">OK</button></div>`);
 sfx.win();confetti(100);voice('win');o.querySelector('#ge').onclick=()=>{o.remove();go('game');if(lvup)lvUp(lvOf(p.xp))}}
function gCatch(){const p=P();const pool=ITEMS.filter(x=>x.kind==='v'&&x.lv>=p.sel);let score=0,time=30,target=null;
 gameShell(T('ことばキャッチ','शब्द समात्ने','Word catch'),`<div class="card" style="text-align:center;margin-bottom:10px"><span class="mut">${NE('यो अर्थको जापानी शब्द थिच्नुहोस्!','Tap the Japanese word with this meaning!')}</span><div id="tg" style="font-size:28px;font-weight:900"></div></div><div class="arena" id="ar"></div>`);
 const newT=()=>{target=pick(pool);$('#tg').innerHTML=NE(esc(target.ne),esc(target.en))};newT();
 const ar=$('#ar');const spawn=()=>{const opts=[target,...others('v',target.lv,'ka',target.ka,2,target)];const x=Math.random()<.45?target:pick(opts);const b=document.createElement('button');b.className='fall';b.textContent=x.ka;b.dataset.k=x.ka;b.style.left=(5+Math.random()*60)+'%';b.style.animationDuration=(4+Math.random()*2.5-Math.min(score,20)*.08)+'s';b.onanimationend=()=>b.remove();ar.appendChild(b)};
 ar.onclick=e=>{const b=e.target.closest('.fall');if(!b)return;const[x,y]=ctr(b);if(b.dataset.k===target.ka){score++;$('#gs').textContent=score;sfx.ok(score);burst(x,y,30);floatTxt('+1',x,y);say(target.ka);b.remove();newT()}else{time=Math.max(0,time-3);sfx.ng();shake();b.remove()}};
 $('#gt').textContent=time+'s';gSpawn=setInterval(spawn,800);spawn();gTimer=setInterval(()=>{time--;$('#gt').textContent=time+'s';if(time<=0)gEnd(score,score*4,score*3)},1000)}
function gMem(){const p=P();const its=shuffle(ITEMS.filter(x=>x.kind==='v'&&x.lv>=p.sel)).slice(0,6);let cards=shuffle(its.flatMap((x,i)=>[{i,t:x.ka},{i,t:x.ne,n:1}]));let open=[],done=0,time=0,miss=0;
 gameShell(T('しんけいすいじゃく','जोडी मिलाउने','Memory'),`<p class="mut">${NE('जापानी शब्द र नेपाली अर्थको जोडी मिलाउनुहोस्','Match each Japanese word with its Nepali meaning')}</p><div class="mem" id="mm">${cards.map((c,k)=>`<button class="mc${c.n?' ne':''}" data-k="${k}">${esc(c.t)}</button>`).join('')}</div>`);
 gTimer=setInterval(()=>{time++;$('#gt').textContent=time+'s'},1000);
 $('#mm').onclick=e=>{const b=e.target.closest('.mc');if(!b||b.classList.contains('open')||b.classList.contains('done')||open.length===2)return;b.classList.add('open');sfx.tap();const c=cards[+b.dataset.k];if(!c.n)say(c.t);open.push(b);
  if(open.length===2){const[a,bb]=open.map(x=>cards[+x.dataset.k]);if(a.i===bb.i&&a!==bb){open.forEach(x=>{x.classList.add('done');const[px,py]=ctr(x);burst(px,py,25)});sfx.ok(++done);open=[];$('#gs').textContent=done;if(done===6){const sc=Math.max(10,100-time-miss*3);gEnd(sc,Math.round(sc/2),sc)}}
  else{miss++;setTimeout(()=>{open.forEach(x=>x.classList.remove('open'));open=[]},800);sfx.ng()}}}}
/* ---------- クイズスロット（v5.56 で 作り直し） ----------
   あそびかた: もんだいに 正解 → スタート → リールを 1つずつ タップで 止める（STOPボタン か リールそのもの）。
   - 当たりは スタートを おした 時に 決まる（内部抽選）。止めた ところから 4〜5コマ すべって 止まる（目押し風）。
   - コインと XP は 抽選の 時点で 保存する（とちゅうで 画面を とじても なくならない）。
   - 演出: 予告（激アツ!?）、リーチ（青・赤・虹。虹ほど 当たりやすい）、リーチ中は 最後のリールが ゆっくりになり 心音が なる、
     おしい（ねらいの 図柄が 1つ上か下で 止まる）、当たりは 図柄が 光り、コインが 数えあがる。
   - はやおし CHANCE: 6秒以内に 正解すると 大当たりの 確率が 1.6倍。
   - 1回あたりの 期待値は 前の版と ほぼ 同じ（約35〜45コイン）。コインを ふやしすぎない。
   - バネのような はね返りは 使わない（止まる時は 一定の ブレーキで なめらかに 止まるだけ）。点滅は 1秒に 3回未満。 */
const QS_SYM=['7','1fadb','1f451','1f48e','1f525','2b50','1f338'],QS_PAY=[1000,500,300,200,120,80,50],QS_P=[.005,.008,.012,.02,.03,.04,.06],QS_PAIR=.25,QS_PAIRPAY=20,QS_MISS=5,QS_FAST=6000;
let QSIMG=null;
/* 絵の 見えている 部分の 中心と 大きさを はかる（王冠や 宝石は 画像の 下よりに 描かれているので、そのまま 置くと 線から ずれる。v5.57） */
function qsBox(i){try{const n=64,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.drawImage(i,0,0,n,n);const d=x.getImageData(0,0,n,n).data;let x0=n,y0=n,x1=-1,y1=-1;
 for(let y=0;y<n;y++)for(let k=0;k<n;k++)if(d[(y*n+k)*4+3]>40){if(k<x0)x0=k;if(k>x1)x1=k;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0)return null;return{cx:(x0+x1+1)/2/n,cy:(y0+y1+1)/2/n,s:Math.max(x1-x0+1,y1-y0+1)/n}}catch(e){return null}}
function qsImgs(){if(!QSIMG)QSIMG=QS_SYM.map(k=>{if(k==='7')return null;const i=new Image();i.onload=()=>{i.box=qsBox(i)};i.src=IMG(k);if(i.complete&&i.naturalWidth)i.box=qsBox(i);return i});return QSIMG}
function qsDraw(chance){const m=chance?1.6:1;let r=Math.random();for(let i=0;i<QS_P.length;i++){const v=QS_P[i]*m;if(r<v)return{k:'big',s:i};r-=v}
 const s=Math.random()*7|0,alt=(s+1+(Math.random()*6|0))%7;if(r<QS_PAIR)return{k:'pair',s,alt,reach:Math.random()<.6};return{k:'miss',m:shuffle([0,1,2,3,4,5,6]).slice(0,3)}}
function gSlot(){const p=P();const LOW=(document.documentElement.dataset.fx||'max')==='off'||RM();const imgs=qsImgs();
 const tbl=QS_SYM.map((s,i)=>{const ic=s==='7'?'<b class="qs-7">7</b>':im(s,'');return`<div class="qs-tr"><span>${ic}${ic}${ic}</span><b>${QS_PAY[i]} ${im('1fa99','')}</b></div>`}).join('')
  +`<div class="qs-tr"><span>${T('おなじ 2つ','उस्तै २ वटा','Any 2 same')}</span><b>${QS_PAIRPAY} ${im('1fa99','')}</b></div><div class="qs-tr"><span>${T('はずれ','केही मिलेन','No match')}</span><b>${QS_MISS} ${im('1fa99','')}</b></div>`;
 gameShell(T('クイズスロット','क्विज स्लट','Quiz slot'),`<div class="qsl" id="qsl">
 <div class="qs-m" id="qsm"><div class="qs-top"><div class="qs-bulbs">${Array.from({length:14},(_,i)=>`<i style="animation-delay:-${(i*.085).toFixed(3)}s"></i>`).join('')}</div><b class="qs-ttl" id="qsttl">QUIZ SLOT</b><span class="qs-chance" id="qsch">CHANCE</span></div>
 <div class="qs-win"><div class="qs-reels">${[0,1,2].map(i=>`<div class="qs-reel" data-sr="${i}"><canvas></canvas></div>`).join('')}</div><div class="qs-line"></div></div>
 <div class="qs-btns">${[0,1,2].map(i=>`<button class="qs-stop" data-sr="${i}">STOP</button>`).join('')}</div>
 <div class="qs-pay" id="qspay"></div>
 <button class="qs-go" id="qsgo" disabled></button></div>
 <div id="qsq" style="margin-top:12px"></div>
 <details class="card qs-tbl" style="margin-top:12px"><summary>${T('やくの いちらん','पुरस्कार सूची','Payouts')}</summary>${tbl}<p class="note">${NE('६ सेकेन्डभित्र सही जवाफ दिए CHANCE: ठूलो जितको सम्भावना १.६ गुणा','Answer within 6 s for CHANCE: big wins 1.6× more likely')}</p></details></div>`);
 const root=$('#qsl'),M=$('#qsm'),goB=$('#qsgo'),payEl=$('#qspay'),ttl=$('#qsttl'),SB=[...root.querySelectorAll('.qs-stop')];
 const dim=document.createElement('div');dim.className='qs-dim';document.body.appendChild(dim);
 const R=[...root.querySelectorAll('.qs-reel canvas')].map((cv,i)=>({i,cv,cx:cv.getContext('2d'),pos:Math.random()*7,v:0,vmax:16,st:'idle',seq:new Map(),last:0,win:false,q:false}));
 let H=60,W=90,DPR=1,S='q',OUT=null,REACH=null,stopN=0,brk=null,queue=[],t0q=0,chance=false,spinAt=0,raf=0,lastTs=0,hb=0,autoT=0,hum=null,dead=false;const timers=[];
 const alive=()=>!dead&&document.body.contains(root);
 const later=(f,ms)=>{timers.push(setTimeout(()=>{if(alive())f()},ms))};
 const showCoins=()=>{const g=$('#gs');if(g)g.innerHTML=`${im('1fa99','')}${p.coins}`};
 const setTtl=(t,c)=>{ttl.textContent=t;ttl.style.color=c||'';if(!LOW&&ttl.animate)try{ttl.animate([{opacity:.15},{opacity:1}],{duration:220,easing:'ease-out'})}catch(e){}};
 /* ---- 音 ---- */
 const leverSnd=()=>{tone(150,.08,'square',0,.12);[330,392,494,587,698,880].forEach((f,i)=>tone(f,.06,'square',.06+i*.035,.05))};
 const stopSnd=()=>{tone(210,.05,'square',0,.11);tone(95,.16,'triangle',.01,.22)};
 const premoSnd=()=>{tone(110,.5,'sawtooth',0,.1);tone(1760,.12,'sine',.35,.08);tone(2349,.45,'sine',.47,.08)};
 const reachSnd=c=>{tone(988,.09,'square',0,.09);tone(988,.09,'square',.14,.09);tone(1319,.34,'square',.28,.1);if(c==='red')tone(1568,.35,'sawtooth',.55,.05);if(c==='rainbow')[1047,1319,1568,2093,2637].forEach((f,i)=>tone(f,.28,'sine',.5+i*.07,.07))};
 function humOn(){if(hum||!DB.snd)return;try{const c=ac();if(!c)return;const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=60;f.type='lowpass';f.frequency.value=380;
  g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(.045,c.currentTime+.25);o.connect(f);f.connect(g);g.connect(c.destination);o.start();
  hum={o,g,c,n:-1,f(n){if(n===this.n)return;this.n=n;try{o.frequency.setTargetAtTime(38+n*18,c.currentTime,.08);g.gain.setTargetAtTime(n?.045:0,c.currentTime,.1)}catch(e){}}}}catch(e){}}
 function humOff(){if(!hum)return;const{o,g,c}=hum;hum=null;try{g.gain.cancelScheduledValues(c.currentTime);g.gain.setTargetAtTime(0,c.currentTime,.06);o.stop(c.currentTime+.4)}catch(e){}}
 /* ---- リールの 絵 ---- */
 const sym=(r,n)=>{let s=r.seq.get(n);if(s===undefined){s=Math.random()*7|0;r.seq.set(n,s)}return s};
 function drawSym(c,s,x,y,sz,a){c.globalAlpha=a;if(s===0){const fs=Math.round(sz*1.05);c.font=`900 ${fs}px system-ui,-apple-system,"Hiragino Sans",sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';c.lineWidth=sz*.13;c.strokeStyle='#7a3b00';
   /* 「7」は 文字の 本当の 高さで まん中に そろえる（端末ごとの 文字の ずれを なくす） */
   let asc=fs*.72,desc=0;try{const mt=c.measureText('7');if(mt.actualBoundingBoxAscent>0){asc=mt.actualBoundingBoxAscent;desc=mt.actualBoundingBoxDescent||0}}catch(e){}
   const by=y+(asc-desc)/2;c.strokeText('7',x,by);const g=c.createLinearGradient(0,y-sz/2,0,y+sz/2);g.addColorStop(0,'#ff8a8a');g.addColorStop(.5,'#e8283b');g.addColorStop(1,'#a50f22');c.fillStyle=g;c.fillText('7',x,by)}
  else{const m=imgs[s];if(m&&m.complete&&m.naturalWidth){const b=m.box,k=b&&b.s>.3?Math.min(1.2,.9/b.s):1,dz=sz*k;c.drawImage(m,x-dz*(b?b.cx:.5),y-dz*(b?b.cy:.5),dz,dz)}}c.globalAlpha=1}
 function draw(r,t){const c=r.cx,h3=H*3;c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#fff';c.fillRect(0,0,W,h3);
  if(r.win){const a=.45+.3*Math.sin(t*5),g=c.createRadialGradient(W/2,h3/2,2,W/2,h3/2,H*.95);g.addColorStop(0,`rgba(255,200,40,${a})`);g.addColorStop(1,'rgba(255,200,40,0)');c.fillStyle=g;c.fillRect(0,H*.6,W,H*1.8)}
  const base=Math.floor(r.pos),sz=H*.76,blur=!LOW&&r.v>7;
  for(let n=base-2;n<=base+3;n++){const y=h3/2+(r.pos-n)*H;if(y<-H||y>h3+H)continue;const s=sym(r,n);
   if(blur){const d=Math.min(H*.36,r.v*1.5);drawSym(c,s,W/2,y-d,sz,.22);drawSym(c,s,W/2,y+d,sz,.22);drawSym(c,s,W/2,y,sz,.6)}else drawSym(c,s,W/2,y,sz,1)}
  const g=c.createLinearGradient(0,0,0,h3);g.addColorStop(0,'rgba(20,10,50,.6)');g.addColorStop(.24,'rgba(20,10,50,0)');g.addColorStop(.76,'rgba(20,10,50,0)');g.addColorStop(1,'rgba(20,10,50,.6)');c.fillStyle=g;c.fillRect(0,0,W,h3);
  if(r.seq.size>48)for(const k of [...r.seq.keys()])if(k<base-3)r.seq.delete(k)}
 function size(){if(!alive())return;DPR=Math.min(2,devicePixelRatio||1);const w=R[0].cv.parentNode.clientWidth||90;const h=Math.round(Math.max(42,Math.min(62,w*.66,innerHeight*.075)));
  if(w!==W||h!==H||R[0].cv.width!==Math.round(w*DPR)){W=w;H=h;R.forEach(r=>{r.cv.width=Math.round(w*DPR);r.cv.height=Math.round(H*3*DPR);r.cv.style.height=H*3+'px'})}
  R.forEach(r=>draw(r,performance.now()/1000));
  /* 赤い線は リールの 絵の まん中に 置く（CSS の 50% まかせに しない。v5.57） */
  const ln=root.querySelector('.qs-line'),wn=ln&&ln.parentNode,cv=R[0].cv;if(ln&&wn){const a=wn.getBoundingClientRect(),b=cv.getBoundingClientRect();if(b.height>0){ln.style.top=(b.top-a.top-wn.clientTop+b.height/2)+'px'}}}
 function loop(ts){raf=0;if(!alive()){cleanup();return}const dt=lastTs?Math.min(.05,(ts-lastTs)/1000):.016;lastTs=ts;let busy=false,moving=0;
  for(const r of R){if(r.st==='spin'){r.v+=(r.vmax-r.v)*Math.min(1,dt*(r.v<r.vmax?5:2.2));r.pos+=r.v*dt;busy=true;moving++}
   else if(r.st==='brake'){const u=Math.min(1,Math.max(0,(performance.now()-r.t0)/r.T));r.pos=r.from+r.d*(1-(1-u)*(1-u));r.v=r.v0*(1-u);busy=true;moving++;if(u>=1){r.pos=r.to;r.v=0;r.st='stopped'}}
   const b=Math.floor(r.pos+1e-6);if(b!==r.last){r.last=b;if((r.st==='spin'||r.st==='brake')&&r.v>0&&r.v<8)tone(1500,.02,'square',0,.025)}
   if(r.win)busy=true;draw(r,ts/1000);if(r.st==='stopped'&&r.brk){r.brk=false;onStop(r)}}
  if(hum)hum.f(moving);
  if(busy&&alive()){if(!raf)raf=requestAnimationFrame(loop)}else lastTs=0}
 const kick=()=>{if(!raf&&alive())raf=requestAnimationFrame(loop)};
 /* ---- スタート・ストップ ---- */
 function stopBtns(){SB.forEach((b,i)=>{const on=S==='stop'&&R[i].st==='spin'&&!R[i].q;b.classList.toggle('on',on);b.classList.toggle('lastb',on&&!!REACH&&REACH.r===R[i])})}
 function centerFor(k){const o=OUT;if(o.k==='big')return o.s;if(o.k==='pair')return o.reach?(k<2?o.s:o.alt):(k===1?o.alt:o.s);return o.m[k]}
 function reachColor(){const r=Math.random(),o=OUT;if(o.k==='big'){if(o.s<=1)return r<.45?'rainbow':r<.9?'red':'blue';if(o.s<=3)return r<.5?'red':'blue';return r<.2?'red':'blue'}return r<.12?'red':'blue'}
 function start(){if(S!=='ready')return;S='go';size();goB.disabled=true;goB.classList.remove('on');
  OUT=qsDraw(chance);OUT.pay=OUT.k==='big'?QS_PAY[OUT.s]:OUT.k==='pair'?QS_PAIRPAY:QS_MISS;
  p.coins+=OUT.pay;addXp(p,10);save();/* 先に 保存（とちゅうで とじても なくならない） */
  stopN=0;queue=[];REACH=null;brk=null;R.forEach(r=>{r.win=false;r.q=false;r.brk=false});M.classList.remove('won','jp','premo');payEl.innerHTML='';
  goB.innerHTML=T('リールを タップして とめる','रिल थिचेर रोक्नुहोस्','Tap the reels to stop');
  const go=()=>{leverSnd();humOn();spinAt=performance.now();R.forEach((r,i)=>later(()=>{r.st='spin';r.vmax=16;r.v=Math.max(r.v,2);kick()},i*90));
   later(()=>{S='stop';stopBtns();setTtl('STOP!','#ffe14d')},380);clearInterval(autoT);autoT=setInterval(auto,500)};
  const pm=OUT.k==='big'?[.7,.5,.25,.25,.08,.08,.08][OUT.s]:.03;
  if(Math.random()<pm){M.classList.add('premo');premoSnd();setTtl('激アツ!?','#ff6b78');bigText('激アツ!?','#ff3045');later(go,900)}else{setTtl('GO!','#ffe14d');go()}}
 function press(i){const r=R[i];if(S!=='stop'||r.st!=='spin'||r.q)return;r.q=true;SB[i].classList.add('hit');setTimeout(()=>SB[i].classList.remove('hit'),130);stopBtns();queue.push(r);pump()}
 function pump(){if(brk||!queue.length||!alive())return;const r=queue[0];
  /* リーチの 最後の リールは すこし ためてから 止める */
  if(REACH&&r===REACH.r&&performance.now()<REACH.until){later(pump,REACH.until-performance.now()+10);return}
  queue.shift();brake(r)}
 function brake(r){const k=stopN++,c=centerFor(k),isR=!!REACH&&r===REACH.r,P=Math.floor(r.pos)+(isR?6:5);let up=Math.random()*7|0,dn=Math.random()*7|0;
  if(isR&&OUT.k==='pair'&&Math.random()<.7){if(Math.random()<.5)up=OUT.s;else dn=OUT.s;REACH.near=true}
  r.seq.set(P-1,dn);r.seq.set(P,c);r.seq.set(P+1,up);
  r.from=r.pos;r.to=P;r.d=P-r.pos;r.v0=Math.max(isR?3.5:7,r.v);r.T=2*r.d/r.v0*1000;r.t0=performance.now();r.st='brake';r.brk=true;brk=r;kick()}
 const cen=r=>r.seq.get(r.to);
 function onStop(r){brk=null;stopSnd();buzz(12);const rw=r.cv.parentNode;rw.classList.add('thud');setTimeout(()=>rw.classList.remove('thud'),170);
  const done=R.filter(x=>x.st==='stopped');
  if(done.length===2&&!REACH&&cen(done[0])===cen(done[1]))startReach(R.find(x=>x.st!=='stopped'));
  if(done.length===3){finish();return}
  stopBtns();pump()}
 function startReach(r){const col=reachColor();REACH={r,col,until:performance.now()+1500,near:false};r.vmax=4.5;
  M.classList.add('rch','rch-'+col);r.cv.parentNode.classList.add('last');if(!LOW)dim.classList.add('on');
  setTtl(col==='rainbow'?'激アツ リーチ!!':'リーチ!',col==='blue'?'#8fbaff':col==='red'?'#ff6b78':'#fff');reachSnd(col);
  if(col!=='blue')bigText(col==='rainbow'?'激アツ!!':'リーチ!',col==='red'?'#ff3045':'#ffc82e');
  clearInterval(hb);hb=setInterval(()=>{if(!alive())return;tone(70,.12,'sine',0,.3);tone(58,.16,'sine',.15,.24)},col==='blue'?640:480);stopBtns()}
 function finish(){S='res';clearInterval(hb);clearInterval(autoT);humOff();dim.classList.remove('on');R.forEach(r=>r.cv.parentNode.classList.remove('last'));M.classList.remove('rch','rch-blue','rch-red','rch-rainbow','premo');stopBtns();
  const o=OUT;
  if(o.k==='big'){R.forEach(r=>r.win=true);kick();M.classList.add('won');const top=o.s<=1;if(top)M.classList.add('jp');
   setTtl(top?(o.s===0?'JACKPOT!!':'ずんだ BONUS!!'):o.s<=3?'BIG WIN!':'WIN!',top?'#fff':'#ffe14d');flash(top?'#ffd52e':'#fff');
   if(top){sfx.rare();voice('jackpot');bigText(o.s===0?'JACKPOT!!':'ZUNDA!!','#ffc82e');confetti(o.s===0?320:220)}else if(o.s<=3){sfx.rare();voice('ok');bigText('BIG WIN!','#ffc82e');confetti(120)}else{sfx.win();voice('ok');confetti(50)}
   const[x,y]=ctr(root.querySelector('.qs-win'));burst(x,y,top?80:40,top?12:9)}
  else if(o.k==='pair'){R.forEach(r=>{if(cen(r)===o.s)r.win=true});kick();
   if(REACH){setTtl(REACH.near?'おしい!':'ざんねん…','#9fb4ff');tone(392,.14,'triangle',0,.1);tone(294,.32,'triangle',.12,.1)}else{setTtl('WIN!','#ffe14d');sfx.coin()}}
  else{setTtl('はずれ','#b9b0dd');tone(330,.1,'triangle',0,.08);tone(247,.22,'triangle',.1,.08)}
  countUp(o.pay,()=>{showCoins();goB.disabled=false;goB.innerHTML=`${T('もういっかい','फेरि','Again')} ${im('1fa99','')}${COST.slot}`})}
 function countUp(n,cb){const dur=n>=300?2200:n>=100?1500:n>=20?800:400,t0=performance.now();let shown=-1;
  const st=()=>{const u=Math.min(1,(performance.now()-t0)/dur),v=Math.round(n*u);if(v!==shown){shown=v;payEl.innerHTML=`+${v} ${im('1fa99','')}`;tone(1100+(v%5)*70,.03,'square',0,.04)}if(u<1)later(st,60);else cb()};st()}
 function auto(){if(S!=='stop'||performance.now()-spinAt<15000)return;const r=R.find(x=>x.st==='spin'&&!x.q);if(r)press(r.i)}
 /* ---- もんだい ---- */
 function newQ(){S='q';OUT=null;REACH=null;chance=false;R.forEach(r=>r.win=false);kick();M.classList.remove('won','jp','premo','rch','rch-blue','rch-red','rch-rainbow');$('#qsch').classList.remove('on');
  setTtl('QUIZ SLOT');payEl.innerHTML='';goB.disabled=true;goB.classList.remove('on');goB.innerHTML=T('せいかいで スタート','सही भए सुरु','Answer right to start');stopBtns();
  let pool=ITEMS.filter(x=>x.kind==='v'&&x.lv===p.sel);if(!pool.length)pool=ITEMS.filter(x=>x.kind==='v');const q=prep(pick(pool),'place');
  $('#qsq').innerHTML=`<div class="card" style="text-align:center" id="qsc"><p class="mut" style="margin:0 0 4px">${NE('सही भए स्लट घुम्छ! ६ सेकेन्डभित्र = CHANCE','Answer right to spin! Within 6 s = CHANCE')}</p>${q.html}<div class="qs-tm"><i id="qstm"></i></div></div><div class="chs" id="sq" style="margin-top:10px">${q.ch.map((c,i)=>`<button class="ch" data-i="${i}">${c.html}</button>`).join('')}</div>`;
  const tm=$('#qstm');tm.style.transform='scaleX(1)';requestAnimationFrame(()=>requestAnimationFrame(()=>{tm.style.transition=`transform ${QS_FAST}ms linear`;tm.style.transform='scaleX(0)'}));t0q=performance.now();
  $('#sq').onclick=e=>{const b=e.target.closest('[data-i]');if(!b||b.disabled||S!=='q')return;const ok=q.ch[+b.dataset.i].key===q.ans,el=performance.now()-t0q;
   document.querySelectorAll('#sq .ch').forEach(x=>{x.disabled=true;if(q.ch[+x.dataset.i].key===q.ans)x.classList.add('ok')});
   tm.style.transition='none';tm.style.transform=`scaleX(${Math.max(0,1-el/QS_FAST)})`;
   if(q.note){const d=document.createElement('div');d.className='note';d.style.marginTop='6px';d.innerHTML=q.note;$('#qsc').appendChild(d)}
   if(q.say)say(q.say);
   if(!ok){b.classList.add('ng');sfx.ng();S='wrong';setTtl('ざんねん…','#9fb4ff');payEl.innerHTML=`<span style="font-size:17px">${NE('गलत… स्लट घुमेन','Wrong... no spin')}</span>`;goB.disabled=false;goB.innerHTML=`${T('もういっかい','फेरि','Again')} ${im('1fa99','')}${COST.slot}`;return}
   sfx.ok(3);chance=el<=QS_FAST;S='ready';
   if(chance){$('#qsch').classList.add('on');setTtl('CHANCE!','#ff6b78');tone(1568,.12,'square',.25,.07);tone(2093,.28,'square',.36,.07)}else setTtl('スタート!','#ffe14d');
   goB.disabled=false;goB.classList.add('on');goB.innerHTML=T('スタート！','सुरु!','START!');
   try{M.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}}}
 function next(){if(S!=='res'&&S!=='wrong')return;if(!pay(COST.slot))return;p.minis++;showCoins();newQ()}
 /* ---- タップ（指が ふれた 瞬間に 反応。二重に 反応しないよう 状態で ガード） ---- */
 const tap=(el,f)=>el.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();f()});
 SB.forEach((b,i)=>{tap(b,()=>press(i));b.addEventListener('click',()=>press(i))});
 root.querySelectorAll('.qs-reel').forEach((rw,i)=>tap(rw,()=>{if(S==='ready')start();else press(i)}));
 tap(goB,()=>{if(S==='ready')start();else next()});goB.addEventListener('click',()=>{if(S==='ready')start();else next()});
 function cleanup(){if(dead)return;dead=true;cancelAnimationFrame(raf);raf=0;clearInterval(hb);clearInterval(autoT);clearInterval(watch);timers.forEach(clearTimeout);humOff();dim.remove();removeEventListener('resize',size);try{ro&&ro.disconnect()}catch(e){}}
 const watch=setInterval(()=>{if(!document.body.contains(root))cleanup()},700);
 addEventListener('resize',size);let ro=null;try{ro=new ResizeObserver(()=>{if(alive())size()});ro.observe(R[0].cv.parentNode);ro.observe(root)}catch(e){}imgs.forEach(m=>{if(m&&!m.complete)m.addEventListener('load',()=>{if(alive())R.forEach(r=>draw(r,0))},{once:true})});
 showCoins();size();newQ()}

/* ---------- records ---------- */
/* アプリを つかった 時間（p.use は report.js が 数える。v5.48〜）: きょうと、数えはじめてから 7日までの 1日平均 */
function useMin(p){const U=p.use||{},t=NOW(),ks=Object.keys(U).sort();const today=Math.floor((U[dk(t)]||0)/60);if(!ks.length)return{today,avg7:0};
 let s=0,n=0;for(let i=0;i<7;i++){const k=dk(t-i*864e5);if(k<ks[0])break;s+=U[k]||0;n++}return{today,avg7:Math.round(s/Math.max(1,n)/60)}}
/* ネパール語と 日本語の「ちがい」（v5.49）: しんだん → にがての ちがいから れんしゅう。根拠（研究か アプリの 分析か）を かならず 出す */
function npStat(p,cat){const a=NITEMS.filter(x=>x.cat===cat);let m=0,w=0,tr=0;a.forEach(x=>{const s=p.stats[x.id];if(!s)return;tr++;if(s.b>=2)m++;if(s.w>0&&s.b<3)w++});return{n:a.length,m,w,tr}}
const NEV={L:['けんきゅう（がくしゅうしゃの データ）','अनुसन्धान (विद्यार्थीको डाटा)','Research (learner data)','#1fc46b'],D:['けんきゅう（ネパールごの おと）＋よそう','अनुसन्धान (नेपाली ध्वनि) + अनुमान','Research (Nepali sounds) + prediction','#2f6bff'],A:['アプリの ぶんせき','एपको विश्लेषण','App analysis','#8f5bff']};
function vDiff(){const p=P();const dg=p.npDiag;const all=NPD.C.map(c=>[c,npStat(p,c.id)]);const tot=all.reduce((a,[,s])=>(a[0]+=s.m,a[1]+=s.n,a),[0,0]);
 const bad=c=>dg&&dg.r&&dg.r[c.id]===0;const weak=([c,s])=>(bad(c)&&s.m<s.n/2)||s.w>0;
 const ord=dg?all.slice().sort((a,b)=>weak(b)-weak(a)):all;const dgok=dg?Object.values(dg.r).filter(x=>x).length:0,dgn=dg?Object.keys(dg.r).length:0;
 const row=([c,s])=>{const pc=s.n?Math.round(s.m/s.n*100):0,ev=NEV[c.ev]||NEV.A;return`<div class="card" style="margin-bottom:8px;text-align:left">
  <div style="display:flex;gap:8px;align-items:center">${im(c.e,'')}<div style="flex:1;min-width:0"><b style="font-size:17px">${esc(c.ja)}</b><span class="sub">${NE(esc(c.ne),esc(c.en))}</span></div>${weak([c,s])?`<span class="pill" style="background:#ff4757;color:#fff;font-size:12px">${T('にがて','कमजोर','Weak')}</span>`:''}</div>
  <div style="display:grid;grid-template-columns:minmax(0,1fr) 70px;gap:8px;align-items:center;margin:6px 0"><div class="xpbar"><b style="width:${pc}%"></b></div><b style="text-align:right;font-size:14px">${s.m}/${s.n}</b></div>
  <span style="display:inline-block;font-size:12px;font-weight:900;color:#fff;background:${ev[3]};border-radius:8px;padding:1px 8px">${T(ev[0],ev[1],ev[2])}</span>
  <details style="margin-top:6px"><summary style="cursor:pointer;font-weight:900">${T('せつめい','व्याख्या','Explanation')}</summary><p class="ne" style="margin:6px 0">${esc(c.xne)}</p><p style="margin:6px 0">${esc(c.xja)}</p><p class="en mut" style="margin:6px 0">${esc(c.xen)}</p><p class="note" style="margin:4px 0">${c.src.map(k=>NPD.S[k]?esc(NPD.S[k][0]):'').filter(Boolean).join(' / ')}</p></details>
  <button class="btn g full" data-nd="${c.id}" style="margin-top:8px">${T('れんしゅう','अभ्यास','Practice')} ▶</button></div>`};
 const grp=(g,lab)=>{const r=ord.filter(([c])=>c.g===g);return r.length?`<h2>${lab}</h2>${r.map(row).join('')}`:''};
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f1f3-1f1f5','')} ${T('ネパールごと にほんごの ちがい','नेपाली र जापानीको भिन्नता','Nepali vs Japanese')}</h1>
 <p class="ne" style="margin:0 0 4px">${esc('नेपाली बोल्ने मान्छेलाई गाह्रो हुने ठाउँ छुट्टाछुट्टै अभ्यास गर्नुहोस्। पहिले जाँच गरेर आफ्नो कमजोर ठाउँ हेर्नुहोस्।')}</p><p class="en mut" style="margin:0 0 10px">Practise the points that are hard for Nepali speakers. Start with the check to find your weak points.</p>
 <div class="card" style="text-align:left;background:linear-gradient(135deg,#fff3c4,#ffe0f0)"><b style="font-size:18px">${im('1f3af','')} ${T('しんだん','जाँच','Check')}（${NPD.C.length}${T('もん','प्रश्न',' Q')}）</b>
 <p style="margin:6px 0">${dg?NE(`अघिल्लो जाँच: ${dgn} मध्ये ${dgok} सही (${new Date(dg.t).getMonth()+1}/${new Date(dg.t).getDate()})। रातो "कमजोर" भएको माथि आउँछ।`,`Last check: ${dgok} of ${dgn} correct (${new Date(dg.t).getMonth()+1}/${new Date(dg.t).getDate()}). Weak points are listed first.`):NE('हरेक भिन्नताबाट १ प्रश्न। ५ मिनेट जति।','One question from each difference. About 5 minutes.')}</p>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn p" id="ndiag">${dg?T('もういちど しんだん','फेरि जाँच','Check again'):T('しんだん スタート','जाँच सुरु','Start check')} ▶</button><button class="btn w" id="ndmix">${T('ぜんぶ ミックス','सबै मिसाएर','Mix all')}</button></div>
 <p class="note" style="margin:8px 0 0">${NE(`जम्मा मास्टर: ${tot[0]}/${tot[1]} (२ पटक लगातार सही = मास्टर)`,`Mastered: ${tot[0]}/${tot[1]} (2 correct in a row = mastered)`)}</p></div>
 ${grp('oto',T('おと','आवाज','Sounds'))}${grp('bun',T('ぶんぽう','व्याकरण','Grammar'))}
 <details class="card" style="text-align:left;margin-top:12px"><summary style="cursor:pointer;font-weight:900">${T('こんきょ（けんきゅう）','स्रोत (अनुसन्धान)','Sources')}</summary>${Object.values(NPD.S).map(v=>`<p style="margin:8px 0"><b>${esc(v[0])}</b><br><span class="mut">${esc(v[1])}</span></p>`).join('')}
 <p class="note">${NE('नेपाली अनुवाद अझै नेपाली मातृभाषीले जाँचेको छैन। गल्ती भेटे संघलाई भन्नुहोस्।','The Nepali text has not yet been checked by a native speaker.')}</p></details></div>`;
 bindTop();$('#view').onclick=e=>{const b=e.target.closest('[data-nd]');if(b){sfx.tap();startQuiz('ndiff',{cat:b.dataset.nd})}};$('#ndiag').onclick=()=>{sfx.tap();startQuiz('ndiag')};$('#ndmix').onclick=()=>{sfx.tap();startQuiz('ndiff')}}
function vRec(){const p=P();const days=Object.keys(p.log).sort();const tot=days.reduce((a,d)=>{const l=p.log[d];a.xp+=l.xp;a.ok+=l.ok;a.ng+=l.ng;a.sec+=l.sec;return a},{xp:0,ok:0,ng:0,sec:0});
 const acc=tot.ok+tot.ng?Math.round(tot.ok/(tot.ok+tot.ng)*100):0;
 const heat=[];const today=new Date();today.setHours(12,0,0,0);const st0=new Date(today);st0.setDate(st0.getDate()-34);const pad=(st0.getDay()+6)%7;for(let i=0;i<pad;i++)heat.push(null);for(let i=0;i<35;i++){const d=new Date(st0);d.setDate(st0.getDate()+i);heat.push(d)}
 const mx=Math.max(50,...days.map(d=>p.log[d].xp));const col=x=>x<=0?'#f3ecd9':`color-mix(in srgb,#ff8a1f ${Math.round(25+x/mx*75)}%,#fff3c4)`;
 const last14=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);const k=dk(d);return[d,(p.log[k]||{}).xp||0]});const m14=Math.max(10,...last14.map(a=>a[1]));
 const MN={write:'かく',kj1:'かんじ1もじ',kjw:'じゅくご',kjc:'くみあわせ',homo:'どうおんいぎご',kmix:'かんじミックス',ono:'オノマトペ',ranked:'ランク',moshi:'もし',ndiff:'ちがい',ndiag:'ちがい しんだん',chokai:'ちょうかい',vocab:'ことば',kanji:'かんじ',grammar:'ぶんぽう',order:'ならべる',listen:'きく',review:'にがて',boss:'ボス'};
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f4c8','')} ${T('がくしゅう きろく','अध्ययन रेकर्ड','Study records')}</h1>
 <div class="kv" style="margin-top:12px"><div>${NE('जम्मा XP','Total XP')}<b>${p.xp}</b></div><div>${NE('पढेका दिन','Study days')}<b>${days.length}</b></div><div>${NE('उत्तर','Answers')}<b>${tot.ok+tot.ng}</b></div><div>${NE('शुद्धता','Accuracy')}<b>${acc}%</b></div><div>${NE('समय','Time')}<b>${Math.round(tot.sec/60)}<small>ふん</small></b></div><div>${NE('आज एप चलाएको','App time today')}<b>${useMin(p).today}<small>ふん</small></b></div><div>${NE('७ दिनको औसत (एप)','7-day average (app)')}<b>${useMin(p).avg7}<small>ふん</small></b></div><div>${NE('लगातार','Streak')}<b>${streakNow(p)}</b></div></div>
 <h2>${T('カレンダー','क्यालेन्डर','Calendar')}</h2><div class="card"><div class="heat">${['月','火','水','木','金','土','日'].map(w=>`<div style="background:none;font-size:12px;font-weight:900">${w}</div>`).join('')}${heat.map(d=>{if(!d)return'<div style="background:none"></div>';const x=(p.log[dk(d)]||{}).xp||0;return`<div title="${dk(d)}: ${x}XP" style="background:${col(x)};${dk(d)===dk(new Date())?'outline:3px solid var(--pink)':''}">${d.getDate()}</div>`}).join('')}</div></div>
 <h2>${T('さいきん 14にち','पछिल्लो १४ दिन','Last 14 days')} (XP)</h2><div class="card" style="padding-bottom:30px"><div class="bars">${last14.map(([d,x])=>`<div style="height:${x/m14*100}%" title="${x}"><span>${d.getDate()}</span></div>`).join('')}</div></div>
 <h2>${T('レベルべつ マスター','तहअनुसार','Mastery by level')}</h2><div class="card">${LV.map(l=>{const m=Math.round(mastery(p,l)*100);return`<div style="display:grid;grid-template-columns:44px minmax(0,1fr) 48px;gap:8px;align-items:center;margin:6px 0"><b>N${l}</b><div class="xpbar"><b style="width:${m}%"></b></div><b style="text-align:right">${m}%</b></div>`}).join('')}<p class="note" style="margin:4px 0 0">${NE('शब्द, व्याकरण, सुनाइ आदि (कान्जी खण्ड तल छुट्टै)','Vocabulary, grammar, listening, etc. (kanji section is shown below)')}</p></div>
 <h2>${T('かんじの きろく','कान्जीको प्रगति','Kanji progress')}</h2>${LV.filter(l=>KITEMS.some(x=>x.lv===l&&KK.includes(x.kind))).map(l=>`<div class="card" style="margin-bottom:8px"><b>N${l}</b>${KBARS(p,l)}</div>`).join('')}${KLEG()}
 <h2>${T('ぶんや べつ せいかいりつ','विषयअनुसार शुद्धता','Accuracy by type')}</h2><div class="card">${Object.keys(KIND_NAME).map(k=>{const t=p.typ[k]||[0,0];const a=t[0]+t[1]?Math.round(t[0]/(t[0]+t[1])*100):0;return`<div style="display:grid;grid-template-columns:minmax(0,120px) minmax(0,1fr) 90px;gap:8px;align-items:center;margin:6px 0"><span><b>${KIND_NAME[k][0]}</b><span class="sub">${NE(KIND_NAME[k][1],KIND_NAME[k][2])}</span></span><div class="minibar" style="height:14px"><b style="width:${a}%"></b></div><span style="text-align:right;font-variant-numeric:tabular-nums">${a}% <small class="mut">(${t[0]+t[1]})</small></span></div>`}).join('')}</div>
 <h2>${T('さいきんの きろく','हालका सत्र','Recent sessions')}</h2><div class="card">${p.hist.slice(0,15).map(h=>{const d=new Date(h.t);return`<div class="hr"><span>${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} · N${h.lv} ${MN[h.m]||h.m}</span><b>${h.ok}/${h.n} · +${h.xp}XP</b></div>`}).join('')||'<p class="mut">—</p>'}</div>
 <h2>${T('せってい・データ','सेटिङ / डाटा','Settings / data')}</h2><div class="card">
 <form id="rnf" style="margin-bottom:14px"><label for="rnm"><b>${T('なまえを かえる','नाम बदल्नुहोस्','Change name')}</b></label><div style="display:flex;gap:8px;margin-top:6px"><input class="input" id="rnm" maxlength="16" autocomplete="off" value="${esc(p.name)}" style="flex:1;min-width:0"><button class="btn g" id="rnb">${T('ほぞん','सेभ','Save')}</button></div><span id="rnmsg" class="mut"></span></form>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn w" id="snd">${DB.snd?'🔊':'🔇'} ${T('こうかおん','आवाज','Sound')}</button><button class="btn w" id="vce">${DB.voice?'🗣':'🔇'} ${T('ボイス','भ्वाइस','Voice')}</button></div><div id="rptset"></div>
 <p class="note" style="margin-top:12px">${NE('प्रगति यही फोन/ब्राउजरमा सेभ हुन्छ। फोन बदल्दा तलको कोड कपि गरेर नयाँ फोनमा टाँस्नुहोस्।','Progress is saved in this phone/browser. To move it, copy the code below into the new phone.')}</p>
 <textarea class="input" id="expt" rows="3" readonly></textarea><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" id="expb">${T('コピー','कपि','Copy')}</button><button class="btn" id="rept">${T('きろくを コピー','रेकर्ड कपि','Copy report')}</button><button class="btn y" id="retest">${im('1f3af','')} ${T('レベルテスト','तह जाँच','Level test')}</button><button class="btn w" id="swb">${T('ユーザー きりかえ','प्रयोगकर्ता बदल्ने','Switch user')}</button><button class="btn r" id="delb">${T('けす','मेटाउने','Delete')}</button></div><p id="expm" class="mut"></p>
 <p class="note">VOICEVOX:ずんだもん / No.7 / 四国めたん / 玄野武宏 · Images: Microsoft Fluent Emoji (MIT) · Kanji strokes: KanjiVG (CC BY-SA 3.0) · Kanji data: KANJIDIC2 / JMdict (EDRDG, CC BY-SA 4.0) · ${BR.name?esc(BR.name):''}</p></div></div>`;
 bindTop();
 $('#rnf').onsubmit=e=>{e.preventDefault();const n=$('#rnm').value.trim().slice(0,16);if(!n){$('#rnm').focus();$('#rnmsg').textContent='なまえを いれてね / नाम लेख्नुहोस् / Enter a name';return}if(n===p.name)return;p.name=n;save();try{boardPush()}catch(x){}sfx.coin();toast(`${esc(n)} ${T('に かえました','मा बदलियो','saved')}`,'2b50');vRec()};
 $('#snd').onclick=()=>{DB.snd=!DB.snd;save();vRec()};$('#vce').onclick=()=>{DB.voice=!DB.voice;save();vRec()};window.YRPT&&YRPT.mount();$('#swb').onclick=()=>go('prof');$('#retest').onclick=()=>startQuiz('place');
 const cp=(s,msg)=>{$('#expt').value=s;$('#expt').select();try{navigator.clipboard.writeText(s).then(()=>$('#expm').textContent=msg,()=>$('#expm').textContent='↑ コピーしてね / कपि गर्नुहोस्')}catch(e){$('#expm').textContent='↑ コピーしてね'}};
 $('#expb').onclick=()=>cp(btoa(unescape(encodeURIComponent(JSON.stringify(p)))),'コピーしました / कपि भयो / Copied');
 $('#rept').onclick=()=>cp(`【にほんごヤトラ】${p.name}\nLv.${lvOf(p.xp)} / ${p.xp}XP / ${days.length}日 / せいかいりつ ${acc}% / ${Math.round(tot.sec/60)}分\n`+LV.map(l=>`N${l}: ${Math.round(mastery(p,l)*100)}%`).join(' / ')+'\n'+'かんじ '+LV.filter(l=>KITEMS.some(x=>x.lv===l&&KK.includes(x.kind))).map(l=>`N${l}: ${Math.round(kmastery(p,l,KK)*100)}%`).join(' / ')+'\n'+days.slice(-14).map(d=>`${d} ${p.log[d].xp}XP ${p.log[d].ok}/${p.log[d].ok+p.log[d].ng}`).join('\n'),'コピーしました / Copied');
 let arm=false;$('#delb').onclick=()=>{if(!arm){arm=true;$('#delb').innerHTML=T('ほんとうに？','पक्का? फेरि थिच्नुहोस्','Sure? Tap again');setTimeout(()=>{arm=false},4000);return}DB.profiles=DB.profiles.filter(x=>x.id!==DB.cur);DB.cur=null;save();go('prof')}}

/* ---------- RANKED / SEASON / PASS / SNIPER / CLASS BOARD ---------- */
const RT=[['ブロンズ','काँसा','Bronze','#c97a3f',0],['シルバー','चाँदी','Silver','#8e9bb0',400],['ゴールド','सुन','Gold','#f0a500',800],['プラチナ','प्लाटिनम','Platinum','#20b5b9',1200],['ダイヤ','हिरा','Diamond','#3f7bff',1600],['マスター','मास्टर','Master','#a33bff',2000],['レジェンド','लेजेन्ड','Legend','#ff3f8e',2600]];
function tierIdx(rp){let i=0;RT.forEach((t,k)=>{if(rp>=t[4])i=k});return i}
function tierOf(rp){const i=tierIdx(rp),t=RT[i];const div=i===RT.length-1?'':' '+['IV','III','II','I'][Math.min(3,Math.floor((rp-t[4])/100))];const nx=RT[i+1];const lo=i===RT.length-1?t[4]:t[4]+Math.min(3,Math.floor((rp-t[4])/100))*100;return{i,name:t[0]+div,ne:t[1],en:t[2]+div,c:t[3],lo,hi:i===RT.length-1?lo+400:lo+100}}
const seasonKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
function ensureSeason(p){const s=seasonKey();if(p.season===s)return;if(p.season){const pk=tierIdx(p.peak||0);const rw=[100,200,350,500,800,1200,2000][pk];p.coins+=rw;p.tickets+=pk;p.lastSeasonMsg=[RT[pk][0],rw,pk]}p.season=s;p.rp=Math.floor((p.rp||0)*.6);p.peak=p.rp}
function emblem(rp,size){const t=tierOf(rp),u='e'+(++MID);const stars=t.i===RT.length-1?5:['IV','III','II','I'].indexOf(t.name.split(' ')[1]||'IV')+1;
 return `<svg viewBox="0 0 100 110" style="width:${size}px;height:${size*1.1}px;filter:drop-shadow(0 0 ${size/8}px ${t.c})"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${t.c}"/><stop offset="1" stop-color="#1d1440"/></linearGradient></defs><path d="M50,4 L92,20 L88,66 Q80,92 50,106 Q20,92 12,66 L8,20Z" fill="url(#${u})" stroke="#fff" stroke-width="4"/><path d="M50,22 L74,32 L71,62 Q66,80 50,88 Q34,80 29,62 L26,32Z" fill="rgba(0,0,0,.25)"/>${[...Array(Math.max(1,stars))].map((_,k)=>`<text x="${50+(k-(stars-1)/2)*13}" y="64" text-anchor="middle" style="font-size:16px;stroke:none;fill:#ffe14d">★</text>`).join('')}</svg>`}
function rankHero(p){ensureSeason(p);const t=tierOf(p.rp||0);return `<div class="card" style="margin-bottom:14px;background:linear-gradient(135deg,#22184a,${t.c});border-color:#22184a;box-shadow:0 6px 0 #000;color:#fff;display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 14px;align-items:center;position:relative;overflow:hidden"><div class="rays" style="opacity:.25"></div><div style="position:relative">${emblem(p.rp||0,72)}</div><div style="flex:1;position:relative"><div style="font-size:13px;opacity:.9">SEASON ${esc(p.season)}</div><b style="font-size:24px">${t.name}</b><div class="xpbar" style="margin:6px 0"><b style="width:${Math.min(100,((p.rp||0)-t.lo)/(t.hi-t.lo)*100)}%"></b></div><span style="font-size:13px">${p.rp||0} RP</span></div><button class="btn y full glow" id="rankgo" style="position:relative;grid-column:1/-1;font-size:22px">${im('1f3c6','')} ${T('ランクマッチ','र्‍याङ्क म्याच','Ranked match')} ▶</button><button class="btn full" id="moshigo" style="grid-column:1/-1;font-size:18px">${im('1f4dd','')} ${T('もぎしけん','नमुना परीक्षा','Mock exam')} N${p.sel} ▶</button></div>`}
function rankedSettle(p,Q){ensureSeason(p);const before=p.rp||0,ti=tierIdx(before);const cost=30+ti*12;let d=Q.ok*12+Math.round(Q.speed*1.5)-cost;if(Q.ok===Q.qs.length)d+=25;p.rp=Math.max(0,before+d);p.peak=Math.max(p.peak||0,p.rp);p.rankN=(p.rankN||0)+1;save();boardPush();return{rpBefore:before,rpAfter:p.rp,rpDelta:d,up:tierIdx(p.rp)>ti||tierOf(p.rp).name!==tierOf(before).name&&d>0,down:d<0&&tierOf(p.rp).name!==tierOf(before).name}}
function vRankRes(R){const p=P();const tb=tierOf(R.rpBefore),ta=tierOf(R.rpAfter);$('#nav').hidden=true;
 $('#view').innerHTML=`<div class="wrap res" style="color:#fff"><div style="position:fixed;inset:0;z-index:-1;background:radial-gradient(circle at 50% 30%,${ta.c},#140c33 70%)"></div><div class="rays" style="position:fixed;opacity:.25;z-index:-1"></div>
 <p style="font-weight:900;letter-spacing:.1em">${R.rpDelta>=0?'VICTORY':'DEFEAT'}</p><div id="emb" style="display:grid;place-items:center">${emblem(R.rpBefore,150)}</div><h1 id="tname" style="color:#fff">${tb.name}</h1>
 <p style="font-size:44px;font-weight:900;margin:0;color:${R.rpDelta>=0?'#7dffb0':'#ff8a96'}">${R.rpDelta>=0?'+':''}${R.rpDelta} RP</p>
 <div class="xpbar" style="height:20px;margin:10px 0"><b id="rpbar" style="width:${Math.min(100,(R.rpBefore-tb.lo)/(tb.hi-tb.lo)*100)}%"></b></div>
 <div class="stats3" style="color:var(--ink)"><div><b>${R.ok}/${R.n}</b>${NE('सही','Correct')}</div><div><b>${R.best}</b>${NE('कम्बो','Combo')}</div><div><b>+${R.xp}</b>XP</div></div>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn y" id="again">${T('もう1戦','फेरि खेल्ने','Play again')} ▶</button><button class="btn w" id="rhome">${T('ホーム','होम','Home')}</button></div></div>`;
 setTimeout(()=>{if(route!=='rankres')return;$('#rpbar').style.width=Math.min(100,(R.rpAfter-ta.lo)/(ta.hi-ta.lo)*100)+'%';if(ta.name!==tb.name){$('#emb').innerHTML=emblem(R.rpAfter,150);$('#tname').textContent=ta.name;if(R.rpDelta>0){bigText('RANK UP!','#ffe14d');sfx.lvup();voice('lvup');confetti(250);flash('#fff')}else{sfx.ng();shake()}}else if(R.rpDelta>0){sfx.win();confetti(80)}},900);
 if(R.lvup)setTimeout(()=>{if(route==='rankres')lvUp(lvOf(p.xp))},2600);
 $('#again').onclick=()=>startQuiz('ranked');$('#rhome').onclick=()=>go('home')}
const TITLES=[['ひよっこ','नयाँ यात्री','Rookie'],['ことばハンター','शब्द शिकारी','Word Hunter'],['かんじスナイパー','कान्जी स्नाइपर','Kanji Sniper'],['ぶんぽうマスター','व्याकरण मास्टर','Grammar Master'],['ききとりの鬼','सुनाइको राक्षस','Listening Demon'],['N1への挑戦者','N1 चुनौतीकर्ता','N1 Challenger']];
const PASS_N=50,PASS_XP=250;
function passReward(t){return t%10===0?{k:'title',v:t/10}:t%5===0?{k:'ticket',v:1}:{k:'coin',v:40+t*3}}
/* シーズンパスは 1週間ごと（月曜 0時、端末の時刻＝日本時間）に 新しく なる（v5.58）。
   ランクマッチの シーズン（RP）は これまでどおり 毎月。
   週が かわった時、うけとり忘れの ほうびは 自動で わたしてから 0に もどす。
   コイン・ガチャけん・しょうごう・カードは 消さない。リセットするのは pxp と passClaim だけ。 */
function passTierOf(p){return Math.min(PASS_N,Math.floor((p.pxp||0)/PASS_XP))}
function passGrant(p,tier){let c=0,tk=0;const nt=[];for(let t=(p.passClaim||0)+1;t<=tier;t++){const r=passReward(t);if(r.k==='coin')c+=r.v;else if(r.k==='ticket')tk++;else{p.titles=p.titles||[0];if(!p.titles.includes(r.v)){p.titles.push(r.v);nt.push(r.v)}}}p.coins+=c;p.tickets+=tk;p.passClaim=Math.max(p.passClaim||0,tier);return{c,tk,nt}}
function ensurePass(p){const w=weekKey(NOW());if(p.passWeek===w)return false;
 /* はじめて この版を 開いた時（passWeek が まだ 無い）は、今の 進み具合を そのまま 今週の ぶんに する */
 if(p.passWeek){const g=passGrant(p,passTierOf(p));if(g.c||g.tk||g.nt.length)p.lastPassMsg=[g.c,g.tk,g.nt.length];p.pxp=0;p.passClaim=0}
 p.passWeek=w;save();return true}
const keyDate=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
function passDaysLeft(){const n=new Date(NOW()),m=keyDate(weekKey(NOW()));m.setDate(m.getDate()+7);return Math.max(1,Math.ceil((m-n)/DAY))}
function passWeekLabel(p){const a=keyDate(p.passWeek||weekKey(NOW())),b=new Date(a);b.setDate(b.getDate()+6);return `${a.getMonth()+1}/${a.getDate()}〜${b.getMonth()+1}/${b.getDate()}`}
function passCard(p){ensurePass(p);const tier=passTierOf(p);const left=tier-(p.passClaim||0);return `<button class="card" id="passgo" style="width:100%;font:inherit;text-align:left;cursor:pointer;margin-top:14px;background:linear-gradient(90deg,#fff3c4,#ffe0f0);display:flex;gap:12px;align-items:center;color:var(--ink)">${im('1f39f','')}<div style="flex:1"><b>${T('シーズンパス','सिजन पास','Season pass')} ${tier}/${PASS_N}</b><div class="xpbar" style="margin-top:4px"><b style="width:${tier>=PASS_N?100:((p.pxp||0)%PASS_XP)/PASS_XP*100}%"></b></div></div>${left>0?`<span class="pill" style="background:var(--pink);color:#fff;border-color:var(--pinkD);animation:pulse 1s infinite">🎁 ${left}</span>`:''}</button>`}
function vPass(){const p=P();ensurePass(p);const tier=passTierOf(p);const cl=p.passClaim||0;
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f39f','')} ${T('シーズンパス','सिजन पास','Season pass')}</h1><p class="mut">${passWeekLabel(p)} · ${T(`まいしゅう げつようび 0じに リセット（あと ${passDaysLeft()}日）`,`${PASS_XP} XP = १ तह · हरेक सोमबार रिसेट (बाँकी ${passDaysLeft()} दिन)`,`${PASS_XP} XP per tier · resets every Monday (${passDaysLeft()} days left)`)}</p>
 ${tier>cl?`<button class="btn p full" id="claimall" style="animation:pulse 1s infinite">🎁 ${T('まとめて うけとる','सबै लिनुहोस्','Claim all')} (${tier-cl})</button>`:''}
 <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:12px">${[...Array(PASS_N)].map((_,k)=>{const t=k+1,r=passReward(t);const done=t<=cl,ready=t<=tier&&!done;return`<div style="border-radius:14px;padding:6px 2px;text-align:center;border:3px solid ${ready?'var(--pink)':done?'#a8ecc2':'var(--line)'};background:${done?'#d8ffe6':ready?'#ffe0f0':'#fff'};${t>tier?'opacity:.55':''}"><small style="font-weight:900">${t}</small>${im(r.k==='title'?'1f451':r.k==='ticket'?'1f39f':'1fa99','')}<div style="font-size:11px;font-weight:900">${r.k==='title'?esc(TITLES[r.v][0]):r.k==='ticket'?'×1':r.v}</div></div>`}).join('')}</div>
 <h2>${T('しょうごう','उपाधि','Titles')}</h2><div style="display:flex;flex-wrap:wrap;gap:6px">${TITLES.map((t,i)=>{const own=(p.titles||[0]).includes(i);return`<button class="chipb${p.title===i?' on':''}" data-t="${i}" ${own?'':'disabled style="opacity:.4"'}>${esc(t[0])}</button>`}).join('')}</div></div>`;
 bindTop();const ca=$('#claimall');if(ca)ca.onclick=e=>{if(ensurePass(p)){vPass();return}const{c,nt}=passGrant(p,tier);save();const[x,y]=ctr(e.target);burst(x,y,120,14);confetti(150);sfx.rare();voice('bonus');bigText(`+${c}`,'#ffc82e');if(nt.length)setTimeout(()=>{bigText(TITLES[nt[nt.length-1]][0]+'!','#ff5fa8')},900);{const sy=scrollY;vPass();scrollTo(0,sy)}};
 $('#view').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{p.title=+b.dataset.t;save();sfx.coin();vPass()})}

/* sniper */
const IMC={};function imgObj(c){if(!IMC[c]){const i=new Image();i.src=IMG(c);IMC[c]=i}return IMC[c]}
function gShoot(){const p=P();const pool=ITEMS.filter(x=>x.kind==='v'&&x.lv>=p.sel&&x.lv<=Math.min(5,p.sel+1));let score=0,combo=0,time=45,target=null,hits=0,heads=0,tg=[],run=true,last=NOW();
 gameShell(T('ことばスナイパー','शब्द स्नाइपर','Word Sniper'),`<div class="card" style="text-align:center;margin-bottom:8px;padding:8px"><span class="mut" style="font-size:13px">${NE('यो अर्थको शब्द भएको ड्रोन खसाल्नुहोस्!','Shoot the drone with this meaning!')}</span><div id="tg" style="font-size:24px;font-weight:900;line-height:1.2"></div></div><div style="position:relative"><canvas id="sc" style="width:100%;height:min(62svh,560px);display:block;border-radius:20px;background:linear-gradient(#0f1a4a,#3b2a8a 60%,#ff7a59);touch-action:none"></canvas><div id="cmb" style="position:absolute;left:12px;top:8px;color:#fff;font-weight:900;font-size:22px;text-shadow:0 2px 0 #000"></div></div>`);
 const cv2=$('#sc'),g=cv2.getContext('2d');['touchstart','touchmove'].forEach(ev=>cv2.addEventListener(ev,e=>{if(e.cancelable)e.preventDefault()},{passive:false}));const dpr=Math.min(2,devicePixelRatio||1);let W=0,H=0;const fit=()=>{W=cv2.clientWidth;H=cv2.clientHeight;cv2.width=W*dpr;cv2.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)};fit();
 const stars=[...Array(40)].map(()=>[Math.random(),Math.random()*.6,Math.random()*1.5+.5]);const DR=['1f47e','1f916','1f47b','1f479','1f680'];
 const newT=()=>{target=pick(pool);$('#tg').innerHTML=NE(esc(target.ne),esc(target.en));if(!tg.some(t=>t.w.ka===target.ka))spawn(target)};
 const spawn=w=>{const r=Math.max(26,Math.min(38,W/12));const fromL=Math.random()<.5;tg.push({w,r,x:fromL?-r:W+r,y:r+20+Math.random()*(H*.62),vx:(fromL?1:-1)*(40+Math.random()*50+Math.min(score,600)/12),ph:Math.random()*6,img:pick(DR),hp:1})};
 newT();
 const sp=setInterval(()=>{if(tg.length<6){const opts=others('v',target.lv,'ka',target.ka,3,target);spawn(Math.random()<.35?target:pick(opts))}},700);
 gTimer=setInterval(()=>{time--;$('#gt').textContent=time+'s';if(time<=5&&time>0)tone(880,.08,'square',0,.08);if(time<=0){run=false;clearInterval(sp);gEnd(score,Math.round(score/6),Math.round(score/3))}},1000);$('#gt').textContent=time+'s';
 const exps=[];
 const frame=()=>{if(!run||!document.body.contains(cv2))return;const now=NOW(),dt=Math.min(.05,(now-last)/1000);last=now;g.clearRect(0,0,W,H);
  stars.forEach(s=>{g.fillStyle='rgba(255,255,255,.7)';g.fillRect(s[0]*W,s[1]*H,s[2],s[2])});
  g.fillStyle='#2a1a5a';g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=W/8)g.lineTo(x,H*.86-Math.sin(x/W*9)*H*.05);g.lineTo(W,H);g.fill();
  for(const t of tg){t.x+=t.vx*dt;t.ph+=dt*3;const y=t.y+Math.sin(t.ph)*10;const im2=imgObj(t.img);if(im2.complete)g.drawImage(im2,t.x-t.r,y-t.r,t.r*2,t.r*2);
   g.strokeStyle='rgba(255,80,80,.0)';g.font=`900 ${Math.max(15,t.r*.55)}px "M PLUS Rounded 1c",sans-serif`;g.textAlign='center';const tw=g.measureText(t.w.ka).width+16;g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.roundRect?g.roundRect(t.x-tw/2,y+t.r+2,tw,t.r*.75,8):g.rect(t.x-tw/2,y+t.r+2,tw,t.r*.75);g.fill();g.fillStyle='#22184a';g.fillText(t.w.ka,t.x,y+t.r+t.r*.58);t.cy=y}
  tg=tg.filter(t=>t.x>-80&&t.x<W+80);
  for(const e of exps){e.t+=dt;g.globalAlpha=Math.max(0,1-e.t*2);g.fillStyle=e.c;g.beginPath();g.arc(e.x,e.y,e.r+e.t*140,0,7);g.fill();g.globalAlpha=1}
  while(exps.length&&exps[0].t>.6)exps.shift();
  requestAnimationFrame(frame)};requestAnimationFrame(frame);
 cv2.addEventListener('pointerdown',ev=>{const r=cv2.getBoundingClientRect();const x=ev.clientX-r.left,y=ev.clientY-r.top;let best=null,bd=1e9;for(const t of tg){const d=Math.hypot(t.x-x,(t.cy||t.y)-y);if(d<t.r+22&&d<bd){bd=d;best=t}}
  tone(1200,.05,'square',0,.06);if(!best){combo=0;$('#cmb').textContent='';return}
  if(best.w.ka===target.ka){const head=bd<best.r*.45;combo++;hits++;const pts=(head?25:10)*Math.min(8,combo);score+=pts;if(head){heads++;bigText('HEADSHOT!','#ff4757');flash('#fff')}else if(combo>=3)bigText(combo+' KILL STREAK','#ffc82e');
   exps.push({x:best.x,y:best.cy,r:best.r,t:0,c:'#ffd52e'},{x:best.x,y:best.cy,r:best.r*.5,t:0,c:'#ff4757'});burst(ev.clientX,ev.clientY,head?90:45,head?15:10);shake();sfx.ok(combo);buzz(head?[30,20,60]:40);floatTxt('+'+pts,ev.clientX,ev.clientY);say(best.w.ka);
   tg=tg.filter(t=>t!==best);$('#gs').textContent=score;$('#cmb').textContent=combo>=2?'×'+Math.min(8,combo)+' COMBO':'';mission('ok',1);newT()}
  else{combo=0;time=Math.max(0,time-3);$('#cmb').textContent='-3s';sfx.ng();shake();flash('#ff4757');buzz([80,40,80]);exps.push({x:best.x,y:best.cy,r:best.r,t:0,c:'#ff4757'});tg=tg.filter(t=>t!==best)}});
 gSpawn=sp}

/* class board (real players, via the artifact database) */
const BOARD={db:null,uid:null,rows:[],ro:false,wait:null,state:'off'};
async function boardInit(){try{if(!window.claude||!window.claude.use)return;const db=await window.claude.use('db');const user=await window.claude.use('user');if(!db||!user)return;const uid=await user.id();if(!uid)return;BOARD.db=db;BOARD.uid=uid;BOARD.state='loading';
 const to=setTimeout(()=>{if(BOARD.state==='loading'){BOARD.state='slow';renderBoard()}},10000);
 db.collection('board').limit(500).onSnapshot(snap=>{clearTimeout(to);BOARD.state='ok';const rows=[];snap.docs.forEach(d=>{const b=d.data()||{};const ps=b.profiles||{};for(const k in ps){const r=ps[k];if(r&&typeof r==='object')rows.push({k:d.id+'/'+k,mine:d.id===BOARD.uid,n:String(r.n||'?').slice(0,16),av:/^[0-9a-f-]{4,20}$/.test(r.av||'')?r.av:'',wk:String(r.wk||''),wxp:+r.wxp||0,rp:+r.rp||0,lv:+r.lv||1})}});BOARD.rows=rows;renderBoard()},e=>{clearTimeout(to);BOARD.state='err';renderBoard()});
 renderBoard();boardPush()}catch(e){}}
let pushChain=Promise.resolve();
function boardPush(){if(!BOARD.db||!BOARD.uid||BOARD.ro)return;const wk=weekKey(NOW());const profiles={};DB.profiles.forEach(p=>{rollWeek(p);profiles[p.id.replace(/[^A-Za-z0-9_-]/g,'')]={n:p.name.slice(0,16),av:p.avatar||'',wk:p.week||wk,wxp:p.weekXp||0,rp:p.rp||0,lv:lvOf(p.xp)}});
 pushChain=pushChain.then(()=>BOARD.db.doc('board/'+BOARD.uid).set({profiles,t:NOW()})).catch(e=>{if(e&&e.code==='invalid_argument')BOARD.ro=true})}
function renderBoard(){const el=$('#realboard');if(!el)return;if(!BOARD.db){el.hidden=true;return}el.hidden=false;const p=P();const wk=weekKey(NOW());
 const rows=BOARD.rows.filter(r=>r.wk===wk).sort((a,b)=>b.wxp-a.wxp).slice(0,15);
 el.innerHTML=`<h2 style="margin:0 0 4px">${im('1f3c6')} ${T('クラス ランキング','कक्षाको र्‍याङ्किङ','Class ranking')} <small class="mut">LIVE</small></h2><p class="note">${NE('यो एपका साथीहरूसँग हप्ताको XP प्रतियोगिता (वास्तविक खेलाडी)','Weekly XP vs. real classmates using this app')}</p>
 ${BOARD.state==='loading'?`<p class="mut">${NE('लोड हुँदैछ…','Loading…')}</p>`:BOARD.state==='slow'?`<p class="mut">${NE('अहिले जोडिन सकिएन','Cannot reach the ranking right now')}</p>`:BOARD.state==='err'?`<p class="mut">${NE('र्‍याङ्किङ देखाउन सकिएन','Ranking unavailable')}</p>`:''}
 ${rows.map((r,i)=>{const me=r.mine&&p&&r.k.endsWith('/'+p.id.replace(/[^A-Za-z0-9_-]/g,''));return`<div class="lg${me?' me':''}"><span class="rk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="av" style="width:30px;height:30px;font-size:13px;border:3px solid ${tierOf(r.rp).c}">${r.av?im(r.av,''):esc(r.n.slice(0,1))}</span><span>${esc(r.n)} <small class="mut">${esc(tierOf(r.rp).name)}</small></span><b>${r.wxp}</b></div>`}).join('')||(BOARD.state==='ok'?`<p class="mut">${NE('यस हप्ता अहिलेसम्म कोही छैन। पहिलो बन्नुहोस्!','No one yet this week. Be the first!')}</p>`:'')}
 ${BOARD.ro?`<p class="note">${NE('तपाईंको स्कोर पठाउन अनुमति छैन (हेर्न मात्र)','You can view but not post scores')}</p>`:''}`}

/* ---------- KANJI SECTION / WRITING / ONOMATOPOEIA ---------- */
const KJ=D.KJ||[],KW=D.KW||[],HOMO=D.HOMO||[],ONO=D.ONO||[];
const KJMAP={};KJ.forEach(k=>KJMAP[k[0]]=k);
const k2h=s=>String(s).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const kunShow=r=>r.includes('.')?r.split('.')[0]+'('+r.split('.')[1]+')':r;
const kjReads=k=>[...new Set([...k[2].map(k2h),...k[3].map(r=>r.split('.')[0])])];
/* 1もじの よみの 選択肢。訓は 送りがなを （ ）で つける（で(る)）。k[7] は 出題しない マイナーな 読み */
const kjOpts=k=>{const o=[];k[2].forEach(r=>{const h=k2h(r);o.push({d:h,s:h,say:h})});k[3].forEach(r=>o.push({d:kunShow(r),s:r.split('.')[0],say:r.replace('.','')}));return o.filter((x,i,a)=>a.findIndex(y=>y.d===x.d)===i)};
const KITEMS=[];
KJ.forEach(k=>KITEMS.push({id:'kj'+k[0],kind:'j',lv:k[1],k}));
KW.forEach((w,i)=>KITEMS.push({id:'kw'+w[0],kind:'w',lv:w[3],w}));
ITEMS.filter(x=>(x.kind==='v'||x.kind==='k')&&x.jp.length>=2&&x.jp.length<=3&&[...x.jp].every(c=>KJMAP[c])).forEach(x=>KITEMS.push({id:'kc'+x.id,kind:'c',lv:x.lv,v:x}));
HOMO.forEach((h,i)=>h[2].forEach((s,j)=>KITEMS.push({id:'kh'+i+'_'+j,kind:'h',lv:h[3],h,s:s[0],ans:s[1]})));
ONO.forEach((o,i)=>KITEMS.push({id:'on'+i,kind:'n',lv:o[9],o}));
Object.assign(KIND_NAME,{wr:['かく（なぞる）','औंलाले लेख्ने','Writing'],j:['かんじ 1もじ','एक कान्जी','Single kanji'],w:['じゅくご','कान्जी शब्द','Compounds'],c:['くみあわせ','जोडेर अर्थ','Kanji combos'],h:['どうおんいぎご','उस्तै उच्चारण','Homophones'],n:['オノマトペ','अनुकरणात्मक शब्द','Onomatopoeia']});
const KMODES={kj1:'j',kjw:'w',kjc:'c',homo:'h',kmix:'jwch',ono:'n'};
function kList(mode,opt){const p=P();const lv=(opt&&opt.lv)||p.kjLv||5;const kinds=KMODES[mode];
 let pool=KITEMS.filter(x=>kinds.includes(x.kind)&&(mode==='ono'?true:x.lv===lv));if(!pool.length)pool=KITEMS.filter(x=>kinds.includes(x.kind));
 if(opt&&opt.chars)pool=pool.filter(x=>x.kind==='j'?opt.chars.includes(x.k[0]):x.kind==='w'?[...x.w[0]].some(c=>opt.chars.includes(c)):true);
 const more=(mode==='ono'||(opt&&opt.chars))?null:upLv(lv,l=>KITEMS.filter(x=>kinds.includes(x.kind)&&x.lv===l));
 return pickItems(pool,10,more)}
function kmastery(p,lv,kinds){const its=KITEMS.filter(x=>x.lv===lv&&kinds.includes(x.kind));if(!its.length)return 0;return its.filter(x=>(p.stats[x.id]||{}).b>=2).length/its.length}
/* かんじの きろく（v5.35）: 1かい でも せいかいした数（うすい色）と おぼえた数＝2かい いじょう つづけて せいかい（こい色）を 出す。
   1回 クリアした だけでも 数字が うごくように する。レベル解放の 計算には 入れない */
const KK='jwch';
const kDone=s=>!!s&&((s.b||0)>=1||(s.n||0)-(s.w||0)>0);
function kprog(p,lv,kinds){const its=KITEMS.filter(x=>x.lv===lv&&kinds.includes(x.kind));let a=0,m=0;its.forEach(x=>{const s=p.stats[x.id];if(kDone(s))a++;if(s&&s.b>=2)m++});return{n:its.length,a,m}}
function kbar(p,lv,kinds,lab){const r=kprog(p,lv,kinds);if(!r.n)return'';const pa=r.a/r.n*100,pm=Math.round(r.m/r.n*100);
 return`<div style="display:grid;grid-template-columns:minmax(0,120px) minmax(0,1fr) 62px;gap:8px;align-items:center;margin:5px 0"><span style="font-size:14px">${lab}</span><div class="xpbar" style="position:relative"><i style="position:absolute;left:0;top:0;bottom:0;width:${pa}%;background:#ffd3a8;border-radius:9px"></i><b style="position:relative;width:${pm}%"></b></div><b style="text-align:right;line-height:1.1">${pm}%<small style="display:block;font-size:11px;font-weight:700;color:var(--mut)">${r.a}/${r.n}</small></b></div>`}
const KLEG=()=>`<p class="note" style="margin:6px 0 0">${NE('गाढा रङ = सम्झेको (२ पटक लगातार सही), हल्का रङ = १ पटक सही। अंक = सही गरेका / जम्मा','Dark = learned (2 correct in a row), light = answered correctly once. Numbers = done / total')}</p>`;
const KBARS=(p,lv)=>kbar(p,lv,'j',T('1もじ','एक कान्जी','Single'))+kbar(p,lv,'w',T('じゅくご','शब्द','Compounds'))+kbar(p,lv,'c',T('くみあわせ','जोडेर अर्थ','Combos'))+kbar(p,lv,'h',T('どうおんいぎご','उस्तै आवाज','Homophones'));
function kHome(p){const lv=p.sel;if(!KITEMS.some(x=>x.lv===lv&&KK.includes(x.kind)))return'';
 return`<div class="card" id="khome" style="margin-top:14px;cursor:pointer"><h2 style="margin:0 0 6px">${im('1f4dd')} N${lv} ${T('かんじの きろく','कान्जीको प्रगति','Kanji progress')} <small class="mut">▶</small></h2>${KBARS(p,lv)}${KLEG()}</div>`}
/* ホームの 山・記録の 表示用：ふつうの 問題＋かんじセクションを あわせた 習熟度（レベル解放には つかわない） */
function mastAll(p,lv){const its=ITEMS.filter(x=>x.lv===lv).concat(KITEMS.filter(x=>x.lv===lv&&KK.includes(x.kind)));if(!its.length)return 0;return its.filter(x=>(p.stats[x.id]||{}).b>=2).length/its.length}
const RULE={rendaku:['にごる（連濁）','ध्वनि भारी हुन्छ (か→が)','voiced (rendaku)'],handaku:['半濁音（ぱ行）','ह→प ध्वनि','h→p sound'],sokuon:['小さい「っ」','सानो っ (रोकिने ध्वनि)','small っ'],'handaku+sokuon':['ぱ行＋っ','प ध्वनि + सानो っ','p + small っ']};
function splitHtml(w){return w[4].map((s,i)=>`<span style="display:inline-block;text-align:center;margin:0 3px"><b style="font-size:30px">${esc(w[0][i])}</b><br><span style="font-size:15px;color:${s[2]?'var(--pink)':'var(--mut)'}">${esc(s[0])}</span><br><small class="ne" style="font-size:12px">${esc((KJMAP[w[0][i]]||[])[5]||'')}</small></span>`).join('<b style="font-size:22px;color:var(--mut)">+</b>')}
function ruleNote(w){const rs=w[4].filter(s=>s[2]);if(!rs.length)return'';return rs.map(s=>{const r=RULE[s[2]];return`<div class="tip" style="margin-top:6px">${im('1f4a1','')}<b>${r[0]}</b> ${NE(r[1],r[2])}</div>`}).join('')}
function wrongReads(w){const out=new Set();const sp=w[4];
 sp.forEach((s,i)=>{const k=KJMAP[w[0][i]];if(!k)return;kjReads(k).forEach(r=>{if(r!==s[0]){const t=sp.map((x,j)=>j===i?r:x[0]).join('');if(t!==w[1])out.add(t)}});
  if(s[2]==='rendaku'||s[2]==='handaku'){const base=kjReads(k).find(r=>r.length===s[0].length&&r.slice(1)===s[0].slice(1));if(base){out.add(sp.map((x,j)=>j===i?base:x[0]).join(''))}}
  if(s[2]==='sokuon'){const base=kjReads(k).find(r=>r.length===s[0].length&&r.slice(0,-1)===s[0].slice(0,-1));if(base)out.add(sp.map((x,j)=>j===i?base:x[0]).join(''))}});
 const arr=shuffle([...out].filter(t=>t!==w[1]&&Math.abs(t.length-w[1].length)<=1));const fill=shuffle(KW.filter(x=>x[1]!==w[1]&&x[1].length===w[1].length)).map(x=>x[1]);
 return [...new Set(arr.concat(fill))].slice(0,3)}
function prepK(it,mode){const q={it};
 if(it.kind==='j'){const k=it.k;const reads=kjReads(k);const sub=mode==='kj1'||mode==='kmix'?pick(['read','read','mean']):'read';const ex=KW.filter(w=>w[0].includes(k[0])).slice(0,3);
  q.html=`<div class="qbig" style="font-size:96px;line-height:1.1">${esc(k[0])}</div>`;
  if(sub==='read'){q.jl='漢字（1もじ）';q.type=T('この かんじの よみかたは どれ？','यो कान्जी कसरी पढिन्छ?','Which is a reading of this kanji?');const opts=kjOpts(k);const ans=pick(opts);const mine=new Set([...reads,...(k[7]||[])]);
   const ch=[ans];for(const o of shuffle(KJ.filter(x=>x[0]!==k[0]&&x[1]===k[1]).flatMap(kjOpts))){if(ch.length>=4)break;if(!mine.has(o.s)&&!ch.some(c=>c.d===o.d||c.s===o.s))ch.push(o)}
   q.ch=shuffle(ch).map(c=>({key:c.d,html:esc(c.d)}));q.ans=ans.d;q.say=ans.say}
  else{q.jl='漢字の いみ';q.type=T('この かんじの いみは？','यो कान्जीको अर्थ?','What does this kanji mean?');const o=shuffle(KJ.filter(x=>x[0]!==k[0]&&x[5]!==k[5])).slice(0,3);q.ch=shuffle([k,...o]).map(x=>({key:x[5],html:`<span class="ne">${esc(x[5])}</span><span class="en">${esc(x[4])}</span>`}));q.ans=k[5];q.say=ex[0]?ex[0][1]:reads[0]}
  q.note=`<div style="display:flex;gap:12px;align-items:center"><b style="font-size:56px;line-height:1">${esc(k[0])}</b><div><div>${NE(esc(k[5]),esc(k[4]))}</div><div><b>音</b> ${esc(k[2].join('・')||'—')}</div><div><b>訓</b> ${esc(k[3].map(kunShow).join('・')||'—')}</div></div></div>${ex.map(w=>`<div style="margin-top:4px"><b>${esc(w[0])}</b>（${esc(w[1])}） <span class="en mut">${esc(w[2])}</span></div>`).join('')}<p class="note">${NE('音 = चिनियाँबाट आएको पढाइ (कातााकानामा), 訓 = जापानी पढाइ (हिरागानामा)','音 = Chinese-origin reading (katakana), 訓 = native Japanese reading')}</p>`;
  return q}
 if(it.kind==='w'){const w=it.w;q.jl='じゅくごの よみ';q.type=T('よみかたは？','कसरी पढ्ने?','How do you read it?');q.html=`<div class="qbig">${esc(w[0])}</div><div style="display:flex;gap:14px;justify-content:center">${[...w[0]].map(c=>`<span class="mut" style="font-size:15px"><b>${esc(c)}</b> <span class="ne">${esc((KJMAP[c]||[])[5]||'')}</span></span>`).join('')}</div>`;
  q.ch=shuffle([w[1],...wrongReads(w)]).map(c=>({key:c,html:esc(c)}));q.ans=w[1];q.say=w[1];
  q.note=`<div style="text-align:center">${splitHtml(w)}</div><div style="margin-top:6px"><b>${esc(w[0])}</b>（${esc(w[1])}） = ${esc(w[2])}</div>${ruleNote(w)}`;return q}
 if(it.kind==='c'){const v=it.v;q.jl='じゅくごの いみ';q.type=T('くみあわせると どんな いみ？','जोड्दा के अर्थ हुन्छ?','What do they mean together?');
  q.html=`<div style="display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap">${[...v.jp].map(c=>`<div style="background:#fff3c4;border-radius:16px;padding:6px 10px;min-width:72px"><b style="font-size:44px;line-height:1.1">${esc(c)}</b><div class="ne" style="font-size:14px">${esc((KJMAP[c]||[])[5]||'')}</div><div class="en" style="font-size:12px;color:var(--mut)">${esc((KJMAP[c]||[])[4]||'')}</div></div>`).join('<b style="font-size:28px">+</b>')}<b style="font-size:28px">= ?</b></div>`;
  const pool=KITEMS.filter(x=>x.kind==='c'&&x.v.ne!==v.ne);const o=shuffle(pool.filter(x=>x.lv===it.lv)).concat(shuffle(pool)).map(x=>x.v).filter((x,i,a)=>a.findIndex(y=>y.ne===x.ne)===i).slice(0,3);
  q.ch=shuffle([v,...o]).map(meanChoice);q.ans=v.ne;q.say=v.ka;q.note=`<b style="font-size:22px">${esc(v.jp)}</b>（${esc(v.ka)}） = ${NE(esc(v.ne),esc(v.en))}`;return q}
 if(it.kind==='h'){const h=it.h;q.jl='同音異義語';q.type=T('ただしい かんじは どれ？','सही कान्जी कुन?','Which kanji is correct?');
  q.html=`<div class="qmid">${esc(it.s).replace(/【([^】]+)】/,'<u style="color:var(--pink);text-decoration-thickness:3px">$1</u>')}</div>`;
  const hopts=h[1].map(o=>o[0]);const hpool=shuffle(HOMO.filter(x=>x!==h).flatMap(x=>x[1].map(o=>o[0])));for(const w of hpool.filter(w=>w.length===hopts[0].length).concat(hpool)){if(hopts.length>=4)break;if(!hopts.includes(w))hopts.push(w)}
  q.ch=shuffle(hopts).map(w=>({key:w,html:`<span style="font-size:28px">${esc(w)}</span>`}));q.ans=it.ans;
  q.say=it.s;q.note=`<b>${esc(it.s.replace(/【[^】]+】/,it.ans))}</b>${h[1].map(o=>`<div><b>${esc(o[0])}</b>（${esc(h[0])}） = ${NE(esc(o[1]),esc(o[2]))}</div>`).join('')}`;return q}
 if(it.kind==='n'){const o=it.o;const subs=['mean','fill'];if(o[4])subs.push('nep');const sb=pick(subs);q.jl='オノマトペ';q.say=o[0];
  const others3=shuffle(ONO.filter(x=>x[0]!==o[0])).slice(0,3);
  if(sb==='mean'){q.type=T('どんな いみ？','के अर्थ?','What does it mean?');q.html=`<div class="qbig">${esc(o[0])}</div>`;q.ch=shuffle([o,...others3]).map(x=>({key:x[2],html:`<span class="ne">${esc(x[2])}</span><span class="en">${esc(x[3])}</span>`}));q.ans=o[2];q.auto=true}
  else if(sb==='fill'){q.type=T('（　）に はいる ことばは？','खाली ठाउँमा कुन शब्द?','Which word fits?');q.html=`${im(o[8],'')}<div class="qmid">${esc(o[5]).replace(o[0],'<span style="color:var(--pink)">（　）</span>')}</div><p>${NE(esc(o[6]),esc(o[7]))}</p>`;q.ch=shuffle([o,...others3]).map(x=>({key:x[0],html:esc(x[0])}));q.ans=o[0]}
  else{q.type=T('にほんごの オノマトペは？','जापानीमा के भनिन्छ?','Which Japanese word matches?');q.html=`<div class="qbig ne">${esc(o[4])}</div><p class="mut">${NE('नेपालीको यो शब्द जापानीमा?','This Nepali sound word in Japanese?')}</p>`;q.ch=shuffle([o,...others3]).map(x=>({key:x[0],html:esc(x[0])}));q.ans=o[0]}
  q.note=`<div style="display:flex;gap:10px;align-items:center">${im(o[8],'')}<div><b style="font-size:22px">${esc(o[0])}</b> ${o[1]==='on'?'<span class="pill" style="font-size:12px;padding:0 8px">擬音語 (आवाज)</span>':'<span class="pill" style="font-size:12px;padding:0 8px">擬態語 (अवस्था)</span>'}<div>${NE(esc(o[2]),esc(o[3]))}</div>${o[4]?`<div class="ne">नेपालीमा: <b>${esc(o[4])}</b></div>`:''}</div></div><div class="ex" style="margin:6px 0 0"><b>${esc(o[5])}</b><div class="ne">${esc(o[6])}</div><div class="en mut">${esc(o[7])}</div></div>`;
  return q}
 return q}

/* kanji screen */
function vKanji(){const p=P();const lv=p.kjLv||5;const kjs=KJ.filter(k=>k[1]===lv);
 const MK=[['kj1','1f9e0','1もじの よみ','एक कान्जीको पढाइ','Single-kanji readings','#2f6bff','#1b45c4'],['kjw','1f4dd','じゅくごの よみ','कान्जी शब्दको पढाइ','Compound readings','#ff4757','#c22a37'],['kjc','1f9e9','くみあわせ','जोडेर अर्थ बुझ्ने','Kanji combos','#1fc46b','#0f8a48'],['homo','1f50a','どうおんいぎご','उस्तै आवाज, फरक कान्जी','Homophones','#8f5bff','#5f33c9'],['write','270d','かく（なぞる）','औंलाले लेख्ने','Trace & write','#ff8a1f','#c45f00'],['kmix','1f3af','ミックス','सबै मिसाएर','Mixed','#22184a','#000']];
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f4dd','')} ${T('かんじ','कान्जी','Kanji')}</h1>
 <p class="mut">${NE('कान्जी नपढी जापानी परीक्षा पास हुँदैन। एक-एक कान्जी, जोडिएका शब्द र उस्तै आवाजका शब्द यहाँ अभ्यास गर्नुहोस्।','Kanji is the key to the exam: practice single kanji, compounds and homophones here.')}</p>
 <div class="chips" id="kjlv">${[5,4,3,2,1].map(l=>`<button class="chipb${lv===l?' on':''}" data-l="${l}">N${l}</button>`).join('')}</div>
 <div class="card" style="margin:12px 0">${KBARS(p,lv)}${KLEG()}</div>
 <div class="modes" id="kmodes">${MK.map(m=>`<button class="mode" data-m="${m[0]}" style="background:linear-gradient(160deg,${m[5]},${m[6]});box-shadow:0 6px 0 ${m[6]}">${im(m[1],'')}<b>${m[2]}</b><span class="sub">${NE(m[3],m[4])}</span></button>`).join('')}</div>
 <h2>N${lv} ${T('の かんじ','का कान्जी','kanji')} <small class="mut">${kjs.length}</small></h2>
 ${kjs.length?`<div id="kgrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));gap:6px">${kjs.map(k=>{const s=p.stats['kj'+k[0]]||{};const b=s.b||0;return`<button data-k="${esc(k[0])}" style="font:inherit;font-size:30px;font-weight:800;aspect-ratio:1;border-radius:14px;cursor:pointer;color:var(--ink);border:3px solid ${b>=3?'var(--green)':b>=1?'var(--yel)':'var(--line)'};background:${b>=3?'#d8ffe6':b>=1?'#fff3c4':'#fff'}">${esc(k[0])}</button>`}).join('')}</div>`:`<p class="mut">${NE('N3 का एकल कान्जी तयार हुँदैछन्। अहिले उस्तै आवाजका शब्द अभ्यास गर्नुहोस्।','N3 single-kanji drills are coming soon. Practice homophones for now.')}</p>`}
 <p class="note" style="margin-top:14px">${NE('हरियो = राम्ररी सम्झेको, पहेँलो = अभ्यास हुँदैछ','Green = mastered, yellow = practicing')}</p></div>`;
 bindTop();
 $('#kjlv').onclick=e=>{const b=e.target.closest('[data-l]');if(b){p.kjLv=+b.dataset.l;save();vKanji()}};
 $('#kmodes').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;sfx.tap();const m=b.dataset.m;if(m==='write'){go('write',{chars:pickWrite(p,lv)})}else startQuiz(m,{lv})};
 const g=$('#kgrid');if(g)g.onclick=e=>{const b=e.target.closest('[data-k]');if(b){sfx.tap();go('kcard',b.dataset.k)}}}
function pickWrite(p,lv){p.wr=p.wr||{};const ks=KJ.filter(k=>k[1]===lv);return ks.map(k=>[k[0],(p.wr[k[0]]||0)+Math.random()*.9]).sort((a,b)=>a[1]-b[1]).slice(0,5).map(a=>a[0])}

/* strokes */
let STK=null,STKp=null;function loadStrokes(){if(!STKp)STKp=fetch('strokes.json').then(r=>r.json()).then(j=>STK=j).catch(()=>STK={});return STKp}
function strokeSvg(ch,cls){const ps=(STK&&STK[ch])||[];return`<svg viewBox="0 0 109 109" class="${cls||''}" style="width:100%;height:100%"><g fill="none" stroke="#22184a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${ps.map((d,i)=>`<path d="${esc(d)}" data-i="${i}"/>`).join('')}</g></svg>`}
function animateStrokes(box,speed){const ps=[...box.querySelectorAll('path')];let t=0;ps.forEach(pa=>{const L=pa.getTotalLength();pa.style.transition='none';pa.style.strokeDasharray=L;pa.style.strokeDashoffset=L});void box.offsetWidth;
 ps.forEach(pa=>{const L=pa.getTotalLength();const d=Math.max(.25,L/(speed||120));setTimeout(()=>{pa.style.transition=`stroke-dashoffset ${d}s linear`;pa.style.strokeDashoffset=0},t*1000);t+=d+.15});return t}
async function vKcard(ch){const p=P();const k=KJMAP[ch];if(!k)return go('kanji');await loadStrokes();if(route!=='kcard')return;
 const ws=KW.filter(w=>w[0].includes(ch)).slice(0,14);const vs=ITEMS.filter(x=>(x.kind==='v'||x.kind==='k')&&x.jp.includes(ch)).slice(0,10);
 $('#view').innerHTML=`<div class="wrap"><button class="btn w" id="kb">← ${T('もどる','फर्कने','Back')}</button>
 <div class="card" style="margin-top:12px;display:grid;grid-template-columns:minmax(0,160px) minmax(0,1fr);gap:14px;align-items:center">
  <div id="kanim" style="aspect-ratio:1;background:#fff8e1;border-radius:18px;border:3px solid var(--line);background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:50% 50%;background-position:center">${strokeSvg(ch)}</div>
  <div><span class="pill" style="padding:1px 10px">N${k[1]} · ${k[6]}${NE(' रेखा',' strokes')}</span><h1 style="margin:6px 0">${esc(ch)}</h1><div style="font-size:18px">${NE(esc(k[5]),esc(k[4]))}</div></div></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><button class="btn" id="kplay">▶ ${T('かきじゅん','लेख्ने क्रम','Stroke order')}</button><button class="btn y" id="kwrite">${im('270d','')} ${T('かいてみる','लेखेर हेर्ने','Try writing')}</button></div>
 <div class="card"><div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 12px;align-items:center;font-size:18px">
  <b>音</b><div>${k[2].map(r=>`<button class="chip" data-say="${esc(k2h(r))}" style="min-height:40px;padding:4px 10px">${esc(r)}</button>`).join(' ')||'—'}</div>
  <b>訓</b><div>${k[3].map(r=>`<button class="chip" data-say="${esc(r.replace('.',''))}" style="min-height:40px;padding:4px 10px">${esc(kunShow(r))}</button>`).join(' ')||'—'}</div></div>
  <p class="note">${NE('音 = चिनियाँ मूलको पढाइ (प्रायः अरू कान्जीसँग जोडिँदा), 訓 = जापानी पढाइ (प्रायः एक्लै वा हिरागानासँग)','音 (on) = Chinese-origin reading, mostly in compounds; 訓 (kun) = Japanese reading, mostly alone or with hiragana')}</p></div>
 ${vs.length?`<h2>${T('この かんじを つかう ことば','यो कान्जी भएका शब्द','Words with this kanji')}</h2><div class="gl">${vs.map(v=>`<button class="gi" data-say="${esc(v.ka)}"><b style="font-size:22px;min-width:3.5em">${esc(v.jp)}</b><span>${esc(v.ka)}<span class="sub">${NE(esc(v.ne),esc(v.en))}</span></span><span style="margin-left:auto">▶</span></button>`).join('')}</div>`:''}
 ${ws.length?`<h2>${T('じゅくご','कान्जी शब्दहरू','Compounds')}</h2><div class="gl">${ws.map(w=>`<button class="gi" data-say="${esc(w[1])}" style="flex-wrap:wrap"><span>${splitHtml(w)}</span><span class="en mut" style="font-size:13px;flex:1;min-width:120px">${esc(w[2])}</span><span>▶</span></button>`).join('')}</div>`:''}
 <p style="margin-top:12px"><button class="btn g full" id="kq">${im('1f3af','')} ${T('この かんじで クイズ','यो कान्जीको क्विज','Quiz on this kanji')}</button></p></div>`;
 $('#kb').onclick=()=>go('kanji');$('#kplay').onclick=()=>animateStrokes($('#kanim'));$('#kwrite').onclick=()=>go('write',{chars:[ch]});
 $('#kq').onclick=()=>startQuiz('kmix',{lv:k[1],chars:[ch]});
 $('#view').querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));setTimeout(()=>{if(route==='kcard')animateStrokes($('#kanim'))},300)}

/* tracing */
async function vWrite(arg){const p=P();await loadStrokes();if(route!=='write')return;p.wr=p.wr||{};const list=(arg&&arg.chars&&arg.chars.length?arg.chars:pickWrite(p,p.kjLv||5)).filter(c=>STK[c]);
 let idx=0,stars=0,xp=0,okN=0;const t0=NOW();$('#nav').hidden=true;
 const run=()=>{if(idx>=list.length)return done();const ch=list[idx],k=KJMAP[ch]||[ch,0,[],[],'',''];const paths=STK[ch];let si=0,miss=0,missAll=0;
  $('#view').innerHTML=`<div class="wrap"><div class="topbar"><button class="x" id="wx">✕</button><div class="prog" style="flex:1"><b style="width:${idx/list.length*100}%"></b></div><span class="pill">${idx+1}/${list.length}</span></div>
  <div style="text-align:center"><b style="font-size:20px">${NE(esc(k[5]||''),esc(k[4]||''))}</b> <span class="mut">${esc((k[2]||[]).slice(0,2).join('・'))} ${esc((k[3]||[]).slice(0,2).map(kunShow).join('・'))}</span></div>
  <div id="wbox" style="position:relative;width:min(88vw,380px);aspect-ratio:1;margin:10px auto;background:#fff;border-radius:22px;border:4px solid var(--line);touch-action:none;background-image:linear-gradient(rgba(255,180,60,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(255,180,60,.35) 1px,transparent 1px);background-size:50% 50%;background-position:center">
   <svg viewBox="0 0 109 109" style="position:absolute;inset:0;width:100%;height:100%"><g id="wguide" fill="none" stroke="#e9e1f7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${paths.map(d=>`<path d="${esc(d)}"/>`).join('')}</g><g id="wdone" fill="none" stroke="#22184a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></g><g id="whint" fill="none" stroke="#ff4fa0" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 5"></g><circle id="wstart" r="4" fill="#ff4757"/></svg>
   <canvas id="wcv" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
  <p style="text-align:center" id="wmsg" class="mut">${NE('रातो थोप्लोबाट सुरु गरेर क्रमैसँग लेख्नुहोस्','Start at the red dot and follow the stroke order')} · ${si+1}/${paths.length}</p>
  <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn w" id="wguideb">${T('ガイド','गाइड','Guide')}</button><button class="btn w" id="wshow">▶ ${T('かきじゅん','क्रम','Order')}</button><button class="btn w" id="wskip">${T('スキップ','छोड्ने','Skip')}</button></div></div>`;
  $('#wx').onclick=()=>go('kanji');
  const box=$('#wbox'),cv2=$('#wcv'),g=cv2.getContext('2d');
  ['touchstart','touchmove','touchend'].forEach(ev=>box.addEventListener(ev,e=>{if(e.cancelable)e.preventDefault()},{passive:false}));const dpr=Math.min(2,devicePixelRatio||1);const sz=box.clientWidth;cv2.width=sz*dpr;cv2.height=sz*dpr;g.setTransform(dpr,0,0,dpr,0,0);
  const tmp=document.createElementNS('http://www.w3.org/2000/svg','path');const samp=d=>{tmp.setAttribute('d',d);const svg=box.querySelector('svg');svg.appendChild(tmp);const L=tmp.getTotalLength();const pts=[];for(let i=0;i<=24;i++){const q=tmp.getPointAtLength(L*i/24);pts.push([q.x,q.y])}tmp.remove();return pts};
  const S=paths.map(samp);
  const setStart=()=>{const c=$('#wstart');if(si<S.length){c.setAttribute('cx',S[si][0][0]);c.setAttribute('cy',S[si][0][1])}else c.setAttribute('r',0);$('#wmsg').innerHTML=`${NE('रातो थोप्लोबाट सुरु गर्नुहोस्','Start at the red dot')} · ${Math.min(si+1,paths.length)}/${paths.length}`};setStart();
  const addDone=i=>{const pa=document.createElementNS('http://www.w3.org/2000/svg','path');pa.setAttribute('d',paths[i]);$('#wdone').appendChild(pa)};
  const hint=()=>{const h=$('#whint');h.innerHTML=`<path d="${esc(paths[si])}"/>`;animateStrokes(h,90);setTimeout(()=>{if(h.isConnected)h.innerHTML=''},1600)};
  let pts=null;
  const pos=e=>{const r=cv2.getBoundingClientRect();return[(e.clientX-r.left)/r.width*109,(e.clientY-r.top)/r.height*109]};
  cv2.onpointerdown=e=>{if(si>=S.length)return;e.preventDefault();cv2.setPointerCapture(e.pointerId);pts=[pos(e)];g.clearRect(0,0,sz,sz);g.lineWidth=10;g.lineCap='round';g.lineJoin='round';g.strokeStyle='rgba(47,107,255,.85)';g.beginPath();const[x,y]=pts[0];g.moveTo(x/109*sz,y/109*sz)};
  cv2.onpointermove=e=>{if(!pts)return;const q=pos(e);pts.push(q);g.lineTo(q[0]/109*sz,q[1]/109*sz);g.stroke()};
  cv2.onpointerup=cv2.onpointercancel=()=>{if(!pts)return;const u=pts;pts=null;g.clearRect(0,0,sz,sz);if(u.length<2&&S[si].length){}
   const s=S[si];const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);const near=(p0,arr)=>Math.min(...arr.map(a=>d(p0,a)));
   const len=u.reduce((a,c,i)=>i?a+d(c,u[i-1]):0,0),slen=s.reduce((a,c,i)=>i?a+d(c,s[i-1]):0,0);
   const ok=d(u[0],s[0])<20&&d(u[u.length-1],s[s.length-1])<22&&s.reduce((a,c)=>a+near(c,u),0)/s.length<14&&u.reduce((a,c)=>a+near(c,s),0)/u.length<14&&len>slen*.4;
   if(ok){addDone(si);si++;miss=0;sfx.ok(si);const r=box.getBoundingClientRect();burst(r.left+s[s.length-1][0]/109*r.width,r.top+s[s.length-1][1]/109*r.height,18,6);setStart();if(si>=S.length)finishChar()}
   else{miss++;missAll++;sfx.ng();buzz(60);hint();if(miss>=3){addDone(si);si++;miss=0;setStart();if(si>=S.length)finishChar()}}};
  const finishChar=()=>{const st=missAll===0?3:missAll<=2?2:1;stars+=st;xp+=st*5;p.wr[ch]=(p.wr[ch]||0)+1;const id='kj'+ch;const s=p.stats[id]||{b:0,d:0,w:0,n:0};s.n++;if(st>=2){s.b=Math.min(6,s.b+1);s.d=NOW()+INT[s.b];okN++}p.stats[id]=s;logAns(p,'wr',st>=2);save();
   $('#wguide').setAttribute('stroke','#d8ffe6');bigText('★'.repeat(st),'#ffc82e');if(st===3){confetti(80);voice('ok')}setTimeout(()=>sayNext(kjReads(k)[0]||ch),150);setTimeout(()=>{idx++;run()},1300)};
  $('#wguideb').onclick=()=>{const gd=$('#wguide');gd.style.opacity=gd.style.opacity==='0'?'1':'0'};
  $('#wshow').onclick=()=>{const h=$('#whint');h.innerHTML=paths.map(d=>`<path d="${esc(d)}"/>`).join('');animateStrokes(h,140);setTimeout(()=>{if(h.isConnected)h.innerHTML=''},paths.length*900+600)};
  $('#wskip').onclick=()=>{idx++;run()}};
 const done=()=>{const lvup=addXp(p,xp);p.coins+=Math.round(xp/3);mission('ok',list.length);
  /* v5.35: かいた 回も きろく（さいきんの きろく・べんきょう時間・ミッション）に 入れる */
  const lg=p.log[dk(NOW())]||(p.log[dk(NOW())]={xp:0,ok:0,ng:0,sec:0});lg.sec+=Math.min(900,(NOW()-t0)/1000|0);p.sessions++;
  p.hist.unshift({t:NOW(),m:'write',lv:p.kjLv||5,ok:okN,n:list.length,xp});p.hist=p.hist.slice(0,60);mission('sess',1);mission('kj',1);checkBadges(p);save();
  $('#view').innerHTML=`<div class="wrap res">${masc('h')}<h1>${T('かけた！','लेख्यौं!','Well written!')}</h1><p class="rank" style="font-size:70px">${'★'.repeat(Math.round(stars/Math.max(1,list.length)))}</p><p style="font-size:22px;font-weight:900">+${xp} XP · ${im('1fa99')} +${Math.round(xp/3)}</p><div style="display:grid;gap:12px;max-width:340px;margin:0 auto"><button class="btn p" id="wnext">${nextStep('write').lab} ▶</button><button class="btn y" id="wagain">${T('もっと かく','अझै लेख्ने','Write more')}</button><button class="btn w" id="wback">${T('もどる','फर्कने','Back')}</button></div></div>`;
  confetti(120);sfx.win();$('#wnext').onclick=()=>goNext(nextStep('write'),p.kjLv||5);$('#wagain').onclick=()=>go('write',{chars:pickWrite(p,p.kjLv||5)});$('#wback').onclick=()=>go('kanji');if(lvup)lvUp(lvOf(p.xp))};
 if(!list.length)return go('kanji');run()}

/* onomatopoeia */
const ONO_LESSON=[
 ['オノマトペって なに？','"ओनोमातोपे" भनेको के हो?','What is onomatopoeia?','आवाज वा अवस्थालाई शब्दले नक्कल गर्ने शब्दलाई जापानीमा オノマトペ भनिन्छ। <b>नेपालीमा पनि यस्ता शब्द धेरै छन्!</b> हामी दिनहुँ प्रयोग गर्छौं, तर यसको नाम थाहा नहुन सक्छ।','Words that imitate sounds or states. Nepali has many too!',[['ढुकढुक','ドキドキ','2764'],['झमझम','ザーザー','1f327'],['थरथर','ブルブル','1f976']]],
 ['2つの しゅるい','दुई किसिम','Two kinds','<b>擬音語 (ぎおんご)</b> = साँच्चै सुनिने आवाज: कुकुर (ワンワン), पानी (ザーザー), ढोका (トントン)।<br><b>擬態語 (ぎたいご)</b> = आवाज नभएको अवस्था वा भावना: हाँसो (ニコニコ), चम्किनु (キラキラ), झर्को (イライラ)। नेपालीमा "मुसुमुसु हाँस्नु" मा पनि आवाज हुँदैन — त्यो पनि यही किसिम हो!','Sound words (giongo) and state/feeling words (gitaigo).',[['भुक् भुक्','ワンワン','1f436'],['मुसुमुसु','ニコニコ','1f60a'],['झिलिमिली','キラキラ','2b50']]],
 ['つかいかた','कसरी प्रयोग गर्ने','How to use them','नेपालीमा "ढुकढुक <b>गर्नु</b>" भनेजस्तै जापानीमा "ドキドキ<b>する</b>"। ढाँचा उस्तै!<br>① ～する: ドキドキする, イライラする<br>② ～と ＋ क्रिया: ニコニコと わらう<br>③ ～だ／～に なる: ビショビショだ, ピカピカに なる<br>धेरैजसो शब्द दोहोरिन्छन् (ABAB): ドキ+ドキ, नेपाली ढुक+ढुक जस्तै।','Like Nepali "garnu", Japanese adds する. Most repeat: ABAB.',[['ढुकढुक गर्नु','ドキドキする','2764'],['लुथ्रुक्क भिज्नु','ビショビショに なる','1f4a6'],['मुसुमुसु हाँस्नु','ニコニコ わらう','1f60a']]],
 ['しごとと びょういんで だいじ','काम र अस्पतालमा महत्त्वपूर्ण','Important at work and at the hospital','<b>अस्पतालमा</b> दुखाइ बताउन: ズキズキ (चसचस), ガンガン (टाउको टनटन), チクチク (घोचेजस्तो), ヒリヒリ (पोलेजस्तो)।<br><b>कारखानामा</b>: ガタガタ (मेसिन खडखड — असामान्य!), グラグラ (डगमग), ビリビリ (करेन्ट), ピーピー (अलार्म)।<br>JLPT को शब्द र सुनाइमा पनि आउँछ।','Use them to describe pain to a doctor and machine trouble at work.',[['चसचस दुख्नु','ズキズキ','1f9b7'],['टाउको टनटन','ガンガン','1f915'],['मेसिन खडखड','ガタガタ','2699']]]];
function vOno(page){const p=P();if(page===undefined)page=p.onoSeen?-1:0;
 if(page>=0){const L=ONO_LESSON[page];
  $('#view').innerHTML=`<div class="wrap"><div class="topbar"><button class="x" id="ox">✕</button><div class="prog" style="flex:1"><b style="width:${(page+1)/ONO_LESSON.length*100}%"></b></div><span class="pill">${page+1}/${ONO_LESSON.length}</span></div>
  <div class="masc-row">${masc('h')}<div class="bubble">${T(L[0],L[1],L[2])}</div></div>
  <div class="card"><p class="ne" style="font-size:18px;line-height:1.7">${L[3]}</p><p class="en mut">${esc(L[4])}</p></div>
  <div class="gl" style="margin-top:12px">${L[5].map(e=>`<button class="gi" data-say="${esc(e[1])}">${im(e[2],'')}<span class="ne" style="font-size:20px;font-weight:800;min-width:6em">${esc(e[0])}</span><b style="font-size:22px">= ${esc(e[1])}</b><span style="margin-left:auto">▶</span></button>`).join('')}</div>
  <div style="display:flex;gap:10px;margin-top:14px">${page>0?`<button class="btn w" id="oprev" style="flex:1">←</button>`:''}<button class="btn g" id="onext" style="flex:2">${page<ONO_LESSON.length-1?T('つぎへ','अर्को','Next')+' →':T('いちらんへ','सूचीमा','To the list')}</button></div></div>`;
  $('#ox').onclick=()=>go('home');$('#view').querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));
  const pv=$('#oprev');if(pv)pv.onclick=()=>vOno(page-1);$('#onext').onclick=()=>{if(page<ONO_LESSON.length-1)vOno(page+1);else{p.onoSeen=1;save();vOno(-1)}};return}
 const groups={};ONO.forEach(o=>(groups[o[10]]=groups[o[10]]||[]).push(o));
 const GN={きもち:['भावना','Feelings'],てんき:['मौसम','Weather'],おと:['आवाज','Sounds'],どうぶつ:['जनावर','Animals'],からだ:['शरीर','Body'],びょうき:['दुखाइ / बिरामी','Pain'],しごと:['काम (कारखाना)','Work'],ようす:['अवस्था','States'],たべもの:['खाना','Food']};
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f4a5','')} ${T('オノマトペ','अनुकरणात्मक शब्द','Onomatopoeia')}</h1>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"><button class="btn g" id="oquiz">${im('1f3af','')} ${T('クイズ','क्विज','Quiz')}</button><button class="btn w" id="olesson">${im('1f4d6','')} ${T('はじめから','पाठ फेरि हेर्ने','Lesson again')}</button></div>
 ${Object.keys(groups).map(gk=>`<h2>${esc(gk)} <small class="mut">${NE(...(GN[gk]||['','']))}</small></h2><div class="gl">${groups[gk].map(o=>`<button class="gi" data-say="${esc(o[0])}" data-ex="${esc(o[5])}">${im(o[8],'')}<span style="flex:1"><b style="font-size:21px">${esc(o[0])}</b> <small class="mut">${o[1]==='on'?'擬音語':'擬態語'}</small><span class="sub">${NE(esc(o[2]),esc(o[3]))}</span>${o[4]?`<span class="ne" style="font-size:14px;background:#e8fff0;border-radius:8px;padding:0 6px">नेपाली: ${esc(o[4])}</span>`:''}<span style="display:block;font-size:15px;margin-top:2px">${esc(o[5])}</span></span><span>▶</span></button>`).join('')}</div>`).join('')}</div>`;
 bindTop();$('#oquiz').onclick=()=>startQuiz('ono');$('#olesson').onclick=()=>vOno(0);
 $('#view').querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>{say(b.dataset.say);setTimeout(()=>sayNext(b.dataset.ex),200)})}

/* ---------- boot ---------- */
function boot(){if(P())enterHome();else go('prof');boardInit()}
/* サービスワーカー（v5.40 から 保存済み優先で すぐ 起動）。新しい版が 届いたら:
   開いてすぐ（30秒以内・まだ さわっていない・ホーム画面）なら その場で 1回 読み直す。
   それ以外は、アプリに もどって きた時に ホーム画面なら 読み直す（勉強や ゲームの 途中では 読み直さない）。 */
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname)){
  const sw=navigator.serviceWorker,hadCtl=!!sw.controller,t0=NOW();let touched=false,upd=false,gone=false;
  ['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{touched=true},{passive:true,capture:true}));
  const idle=()=>route==='home'&&!Q&&$('#quiz').hidden&&!document.getElementById('bd')&&!document.getElementById('bdo')&&!$('#ovs').children.length;
  const reload=()=>{if(gone)return;gone=true;try{save()}catch(e){}location.reload()};
  sw.addEventListener('controllerchange',()=>{if(!hadCtl)return;upd=true;if(!touched&&NOW()-t0<30000&&idle())reload()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&upd&&idle())reload()});
  sw.register('sw.js').catch(()=>{});
}}catch(e){}
document.addEventListener('pointerdown',()=>ac(),{passive:true});
/* fx2.js（演出）が読むための窓口。読み取りだけ。 */
window.YT={get Q(){return Q},get route(){return route},masc:(m)=>masc(m),P:()=>P(),save:()=>save(),sfx:sfx,go:(r)=>go(r),voice:(c)=>voice(c),confetti:(n)=>confetti(n)};
/* report.js（くみあいへの きろく送信）が読むための窓口。読み取りだけ。 */
Object.assign(window.YT,{db:()=>DB,items:()=>ITEMS,kitems:()=>KITEMS,lvOf:lvOf,streakNow:streakNow});
splash();
setTimeout(()=>loadIdx(),1200);
})();

/* 画面が バネのように はねる（iPhone の 引っぱり）のを 止める（v5.16 → v5.17 で 強化）
   ・ボードを 開いている あいだは html と body を 固定（html.bdlock）し、拡大も 止める。
   ・指を動かしたとき、その方向に まだ スクロールできる 場所が なければ 動きを 止める。
   ・中で スクロールする 所（手札・ログ・デッキ一覧など）は 端に ぴったり 着かないように して、外側まで 引っぱられないように する。 */
(function(){
'use strict';
var sx=0,sy=0,locked=false,saveY=0,fx0=null,vp=document.querySelector('meta[name=viewport]'),vp0=vp?vp.getAttribute('content'):'';
function boardOpen(){return !!(document.getElementById('bd')||document.getElementById('bdo'))}
function lock(on){
  if(on===locked)return;locked=on;var h=document.documentElement;if(!window.Y_IOS)moveHook(on);
  if(on){saveY=window.scrollY||0;fx0=h.getAttribute('data-fx');h.setAttribute('data-fx','off');h.classList.add('bdlock');if(vp)vp.setAttribute('content',vp0.replace(/,?\s*(maximum-scale|user-scalable)=[^,]*/g,'')+',maximum-scale=1,user-scalable=no');}
  else{h.classList.remove('bdlock');if(fx0!=null)h.setAttribute('data-fx',fx0);else h.removeAttribute('data-fx');if(vp)vp.setAttribute('content',vp0);try{window.scrollTo(0,saveY)}catch(e){}}
}
new MutationObserver(function(){lock(boardOpen())}).observe(document.body,{childList:true});
function scrollable(el,axis){
  var cs=getComputedStyle(el);
  if(axis==='x')return /(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+1;
  return /(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1;
}
function canScroll(el,dx,dy){
  if(Math.abs(dx)>Math.abs(dy)){if(!scrollable(el,'x'))return false;return dx>0?el.scrollLeft>0:el.scrollLeft+el.clientWidth<el.scrollWidth-1}
  if(!scrollable(el,'y'))return false;return dy>0?el.scrollTop>0:el.scrollTop+el.clientHeight<el.scrollHeight-1;
}
/* ボード中（locked）：ブラウザの スクロールは 全部 止めて、指の動きを 自分で スクロールに 変える。
   ブラウザが スクロールしないので、端で はねる・画面ごと ゆれる ことが 起きない。慣性も 端で ぴたっと 止まる。 */
var st=null,raf=0;
function stopInertia(){if(raf){cancelAnimationFrame(raf);raf=0}}
function findScroller(el,axis){for(;el&&el.nodeType===1&&el!==document.body;el=el.parentElement){if(scrollable(el,axis))return el}return null}
function isField(el){return el&&el.closest&&el.closest('input,textarea,select,[contenteditable="true"]')}
document.addEventListener('touchstart',function(e){
  if(e.touches.length!==1)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;
  if(!locked)return;stopInertia();
  st={el:e.target,axis:null,sc:null,lx:sx,ly:sy,lt:performance.now(),v:0};
},{passive:true});
function onMove(e){
  if(locked){
    if(isField(e.target))return;
    if(e.cancelable)e.preventDefault();else if(window.YLOG)YLOG.mv('nc');
    if(!st||e.touches.length!==1)return;
    var t=e.touches[0],now=performance.now();
    if(!st.axis){var tx=t.clientX-sx,ty=t.clientY-sy;if(Math.max(Math.abs(tx),Math.abs(ty))<6)return;
      st.axis=Math.abs(tx)>Math.abs(ty)?'x':'y';st.sc=findScroller(st.el,st.axis);st.lx=t.clientX;st.ly=t.clientY;st.lt=now;return}
    var d=st.axis==='x'?t.clientX-st.lx:t.clientY-st.ly,dt=Math.max(1,now-st.lt);
    if(st.sc){if(st.axis==='x')st.sc.scrollLeft-=d;else st.sc.scrollTop-=d}
    st.v=st.v*.3+(d/dt)*.7;st.lx=t.clientX;st.ly=t.clientY;st.lt=now;
    return;
  }
  if(!e.cancelable){if(window.YLOG)YLOG.mv('nc');return}
  if(e.touches.length!==1)return;
  var t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  if(!dx&&!dy)return;
  var el=e.target,f=isField(el);
  /* v5.61 入力欄の 上で 指を 動かしても 画面が はねないように する。
     前は 入力欄なら 何も しなかったので、検索欄を さわると 画面ごと バネのように はねていた。
     ・1行の 入力欄：入力中に 横に なぞる（カーソル移動）だけ そのまま。ほかは ふつうの 所と 同じ あつかい
     ・textarea：中で スクロール できる 時だけ そのまま */
  if(f){
    if(f.tagName==='TEXTAREA'){if(canScroll(f,dx,dy))return}
    else if(f.tagName==='INPUT'||f.tagName==='SELECT'){if(document.activeElement===f&&Math.abs(dx)>Math.abs(dy))return}
    else return;
    el=f.parentElement;
  }
  for(;el&&el.nodeType===1;el=el.parentElement){
    if(el===document.body||el===document.documentElement)break;
    if(canScroll(el,dx,dy))return;
  }
  if(!boardOpen()){var se=document.scrollingElement||document.documentElement;
    if(Math.abs(dx)<=Math.abs(dy)&&(dy>0?se.scrollTop>0:se.scrollTop+innerHeight<se.scrollHeight-1)){if(window.YLOG)YLOG.mv('ok');return}}
  e.preventDefault();if(window.YLOG)YLOG.mv('blk');
}
/* 指の動きを 止める 仕組みは iPhone の はね 対策。Android は CSS（overscroll-behavior）で はねないので、
   ボードを 開いている 時だけ つける。ふだんは ブラウザが 待たずに すぐ スクロール できる（v5.40） */
var onMoveOn=false;
function moveHook(on){if(on===onMoveOn)return;onMoveOn=on;if(on)document.addEventListener('touchmove',onMove,{passive:false});else document.removeEventListener('touchmove',onMove,{passive:false})}
if(window.Y_IOS)moveHook(true);
document.addEventListener('touchend',function(){
  if(!locked||!st||!st.sc)return;
  var sc=st.sc,ax=st.axis,v=st.v,last=performance.now();
  if(performance.now()-st.lt>80||Math.abs(v)<.15){st=null;return}
  st=null;
  function step(now){var dt=Math.max(1,Math.min(32,now-last));last=now;var before=ax==='x'?sc.scrollLeft:sc.scrollTop;
    if(ax==='x')sc.scrollLeft-=v*dt;else sc.scrollTop-=v*dt;
    var after=ax==='x'?sc.scrollLeft:sc.scrollTop;v*=Math.pow(.95,dt/16);
    if(Math.abs(v)<.02||after===before){raf=0;return}raf=requestAnimationFrame(step)}
  raf=requestAnimationFrame(step);
},{passive:true});
/* v5.63 入力欄を タップした 時に iPhone が 画面を 自動で 上に 動かすのを 止める。
   画面の 上の ほう（キーボードに かくれない 所）に ある 入力欄だけ：タップを 自分で 受けて、
   画面を 動かさずに 入力欄を えらぶ（focus の preventScroll）。それでも 動いたら 元の 位置に もどす。
   下の ほうの 入力欄は キーボードに かくれるので、今までどおり iPhone に まかせる。長おし（はりつけ）も そのまま。 */
if(window.Y_IOS){
  var ft=null;
  var fieldOK=function(el){var f=el&&el.closest&&el.closest('input,textarea');if(!f||f.readOnly||f.disabled)return null;
    if(f.tagName==='INPUT'&&!/^(text|search|email|tel|url|password|number|)$/.test((f.getAttribute('type')||'').toLowerCase()))return null;return f};
  document.addEventListener('touchstart',function(e){var f=e.touches.length===1?fieldOK(e.target):null;ft=f&&document.activeElement!==f?{f:f,x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}:null},{passive:true,capture:true});
  document.addEventListener('touchend',function(e){if(!ft)return;var f=ft.f,c=e.changedTouches&&e.changedTouches[0],o=ft;ft=null;
    if(!c||Math.abs(c.clientX-o.x)>10||Math.abs(c.clientY-o.y)>10||Date.now()-o.t>500||!e.cancelable)return;
    var r=f.getBoundingClientRect(),vh=(window.visualViewport&&window.visualViewport.height)||window.innerHeight;if(r.top<0||r.bottom>vh*.5)return;
    e.preventDefault();window.YLOG&&YLOG('fix: focus(preventScroll)');try{f.focus({preventScroll:true})}catch(x){f.focus()}},{passive:false,capture:true});
  /* v5.65 v5.63〜64 の「画面が 動いたら すぐ 元に もどす」は やめた（iPhone の 動きと 引っぱりあって、画面が 上下に 跳ねる 原因に なりうる ため） */
  /* キーボードを 閉じた あと 画面が ずれた ままに ならないように（iPhone の ホーム画面アプリの くせ） */
  document.addEventListener('focusout',function(e){if(!fieldOK(e.target))return;setTimeout(function(){var a=document.activeElement;if(a&&fieldOK(a))return;try{window.scrollTo(0,window.scrollY||0)}catch(x){}},80)},true);
}
/* v5.65 文字を 入力している 間は 下の タブバーを かくす（iPhone では キーボードが 出ている 間、下に 固定した バーが 画面の 動きに あわせて 跳ねて 見える ため） */
var kbdOn=function(on){document.body.classList.toggle('kbd',on)};
document.addEventListener('focusin',function(e){if(isField(e.target)&&!e.target.readOnly)kbdOn(true)},true);
document.addEventListener('focusout',function(){setTimeout(function(){var a=document.activeElement;kbdOn(!!(a&&isField(a)&&!a.readOnly))},60)},true);
// ボード中は 2本指の 拡大（iPhone の gesture）も 止める
['gesturestart','gesturechange'].forEach(function(n){document.addEventListener(n,function(e){if(locked)e.preventDefault()},{passive:false})});
})();

/* v5.65 動きの きろく（しらべる ための 画面。ふだんは 出ない・学習記録には さわらない）
   ひらき方：ぶんぽう／ことば 画面の 検索欄の 下の 小さい 説明の 行を 1秒 長おし（スタート画面 右下の 版の 数字でも 可）。もう一度 長おしか ✕ で とじる。
   出すもの：時間・できごと（タッチ／入力欄を えらぶ・はなす／画面の スクロール／画面の 大きさ／visualViewport の 変化／エラー）と、
   その時の scrollY(y)・innerHeight(ih)・visualViewport の 高さ(vh)・ずれ(vo)・pageTop(vp)・検索欄の 画面上の 位置(q)・ページの 高さ(sh)。
   指を 動かした 回数は blk＝はね止めで 止めた／ok＝ふつうに スクロール／nc＝止められなかった（iPhone が すでに 動かしていた）。 */
(function(){
'use strict';
var K='yatra_log',on=false,box=null,lines=[],t0=performance.now(),mv={blk:0,ok:0,nc:0},lastY=null;
function n(v){return Math.round(v||0)}
function el(e){if(!e||!e.tagName)return e===document?'document':'?';var s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;else if(typeof e.className==='string'&&e.className)s+='.'+e.className.split(' ')[0];return s}
function state(){var vv=window.visualViewport,q=document.getElementById('dq'),r=q?q.getBoundingClientRect():null;
  return 'y'+n(window.scrollY)+' ih'+window.innerHeight+(vv?' vh'+n(vv.height)+' vo'+n(vv.offsetTop)+' vp'+n(vv.pageTop):'')+(r?' q'+n(r.top):'')+' sh'+(document.scrollingElement||document.documentElement).scrollHeight}
var raf=0;function draw(){if(raf||!box)return;raf=requestAnimationFrame(function(){raf=0;if(box)box.querySelector('pre').textContent=lines.slice(-32).join('\n')})}
function log(m){if(!on)return;lines.push(((performance.now()-t0)/1000).toFixed(2)+' '+m+' | '+state());if(lines.length>300)lines.shift();draw()}
function open(){if(box)return;on=true;try{localStorage.setItem(K,'1')}catch(e){}
  box=document.createElement('div');box.id='ylog';
  box.style.cssText='position:fixed;top:calc(4px + env(safe-area-inset-top,0px));right:4px;width:60vw;max-width:380px;z-index:2147483000;pointer-events:none;background:rgba(0,0,0,.75);color:#9f9;font:9px/1.25 ui-monospace,Menlo,monospace;border-radius:8px;padding:4px;-webkit-user-select:none;user-select:none';
  box.innerHTML='<div style="display:flex;gap:4px;align-items:center;margin-bottom:2px"><b style="color:#fff;flex:1;font:bold 10px sans-serif">LOG '+(window.YATRA_VER||'')+'</b><button data-yc style="pointer-events:auto;font:11px sans-serif;padding:4px 8px">コピー</button><button data-yx style="pointer-events:auto;font:11px sans-serif;padding:4px 8px">✕</button></div><pre style="margin:0;white-space:pre-wrap;word-break:break-all;max-height:44vh;overflow:hidden"></pre>';
  document.body.appendChild(box);
  box.querySelector('[data-yc]').onclick=function(e){e.stopPropagation();var txt=(window.YATRA_VER||'')+' | '+navigator.userAgent+' | standalone:'+(navigator.standalone?1:0)+'\n'+lines.join('\n');
    try{navigator.clipboard.writeText(txt).then(function(){log('copied')},function(){log('copy NG')})}catch(x){log('copy NG')}};
  box.querySelector('[data-yx]').onclick=function(e){e.stopPropagation();close()};
  log('open '+((navigator.userAgent.match(/OS [\d_]+/)||['?'])[0])+' standalone'+(navigator.standalone?1:0)+' dpr'+window.devicePixelRatio+' route '+(document.body.dataset.r||''))}
function close(){on=false;try{localStorage.removeItem(K)}catch(e){}if(box){box.remove();box=null}lines=[]}
window.YLOG=function(m){log(m)};window.YLOG.mv=function(k){if(on&&k in mv)mv[k]++};
document.addEventListener('scroll',function(e){if(!on)return;var t=e.target;
  if(t===document||t===document.documentElement||t===document.body){var y=n(window.scrollY);if(y===lastY)return;lastY=y;log('scroll')}
  else log('elscroll '+el(t)+' '+n(t.scrollTop))},{passive:true,capture:true});
window.addEventListener('resize',function(){log('resize')});
var vv=window.visualViewport;if(vv){vv.addEventListener('resize',function(){log('vv-resize')});vv.addEventListener('scroll',function(){log('vv-scroll')})}
document.addEventListener('focusin',function(e){log('focus '+el(e.target))},true);
document.addEventListener('focusout',function(e){log('blur '+el(e.target))},true);
document.addEventListener('touchstart',function(e){if(on){mv={blk:0,ok:0,nc:0};log('touch '+el(e.target))}},{passive:true,capture:true});
window.addEventListener('touchend',function(e){if(on)log('release '+el(e.target)+(e.defaultPrevented?' (handled)':'')+' move blk'+mv.blk+' ok'+mv.ok+' nc'+mv.nc)},{passive:true});
window.addEventListener('error',function(e){log('ERROR '+e.message+' '+String(e.filename||'').split('/').pop()+':'+e.lineno)});
window.addEventListener('unhandledrejection',function(e){log('ERROR promise '+String(e.reason&&e.reason.message||e.reason).slice(0,80))});
try{new MutationObserver(function(){log('route '+(document.body.dataset.r||''))}).observe(document.body,{attributes:true,attributeFilter:['data-r']})}catch(e){}
/* 長おしで ひらく／とじる */
var lp=null,lx=0,ly=0;
document.addEventListener('touchstart',function(e){var t=e.target&&e.target.closest&&e.target.closest('#dinfo,[data-ylog]');if(!t||e.touches.length!==1)return;lx=e.touches[0].clientX;ly=e.touches[0].clientY;clearTimeout(lp);lp=setTimeout(function(){lp=null;if(on)close();else open();try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}},900)},{passive:true,capture:true});
document.addEventListener('touchmove',function(e){if(lp&&e.touches[0]&&(Math.abs(e.touches[0].clientX-lx)>10||Math.abs(e.touches[0].clientY-ly)>10)){clearTimeout(lp);lp=null}},{passive:true,capture:true});
['touchend','touchcancel'].forEach(function(n){document.addEventListener(n,function(){if(lp){clearTimeout(lp);lp=null}},{passive:true,capture:true})});
var want=false;try{want=localStorage.getItem(K)==='1'||/[?&]log=1/.test(location.search)}catch(e){}
if(want){if(document.body)open();else document.addEventListener('DOMContentLoaded',open)}
})();
