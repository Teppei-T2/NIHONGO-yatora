/* ---------- KANJI SECTION / WRITING / ONOMATOPOEIA ---------- */
const KJ=D.KJ||[],KW=D.KW||[],HOMO=D.HOMO||[],ONO=D.ONO||[];
const KJMAP={};KJ.forEach(k=>KJMAP[k[0]]=k);
const k2h=s=>String(s).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const kunShow=r=>r.includes('.')?r.split('.')[0]+'('+r.split('.')[1]+')':r;
const kjReads=k=>[...new Set([...k[2].map(k2h),...k[3].map(r=>r.split('.')[0])])];
const KITEMS=[];
KJ.forEach(k=>KITEMS.push({id:'kj'+k[0],kind:'j',lv:k[1],k}));
KW.forEach((w,i)=>KITEMS.push({id:'kw'+w[0],kind:'w',lv:w[3],w}));
ITEMS.filter(x=>(x.kind==='v'||x.kind==='k')&&x.jp.length>=2&&x.jp.length<=3&&[...x.jp].every(c=>KJMAP[c])).forEach(x=>KITEMS.push({id:'kc'+x.id,kind:'c',lv:x.lv,v:x}));
HOMO.forEach((h,i)=>h[2].forEach((s,j)=>KITEMS.push({id:'kh'+i+'_'+j,kind:'h',lv:h[3],h,s:s[0],ans:s[1]})));
ONO.forEach((o,i)=>KITEMS.push({id:'on'+i,kind:'n',lv:o[9],o}));
Object.assign(KIND_NAME,{j:['かんじ 1もじ','एक कान्जी','Single kanji'],w:['じゅくご','कान्जी शब्द','Compounds'],c:['くみあわせ','जोडेर अर्थ','Kanji combos'],h:['どうおんいぎご','उस्तै उच्चारण','Homophones'],n:['オノマトペ','अनुकरणात्मक शब्द','Onomatopoeia']});
const KMODES={kj1:'j',kjw:'w',kjc:'c',homo:'h',kmix:'jwch',ono:'n'};
function kList(mode,opt){const p=P();const lv=(opt&&opt.lv)||p.kjLv||5;const kinds=KMODES[mode];
 let pool=KITEMS.filter(x=>kinds.includes(x.kind)&&(mode==='ono'?true:x.lv===lv));if(!pool.length)pool=KITEMS.filter(x=>kinds.includes(x.kind));
 if(opt&&opt.chars)pool=pool.filter(x=>x.kind==='j'?opt.chars.includes(x.k[0]):x.kind==='w'?[...x.w[0]].some(c=>opt.chars.includes(c)):true);
 return pickItems(pool,10)}
function kmastery(p,lv,kinds){const its=KITEMS.filter(x=>x.lv===lv&&kinds.includes(x.kind));if(!its.length)return 0;return its.filter(x=>(p.stats[x.id]||{}).b>=2).length/its.length}
const RULE={rendaku:['にごる（連濁）','ध्वनि भारी हुन्छ (か→が)','voiced (rendaku)'],handaku:['半濁音（ぱ行）','ह→प ध्वनि','h→p sound'],sokuon:['小さい「っ」','सानो っ (रोकिने ध्वनि)','small っ'],'handaku+sokuon':['ぱ行＋っ','प ध्वनि + सानो っ','p + small っ']};
function splitHtml(w){return w[4].map((s,i)=>`<span style="display:inline-block;text-align:center;margin:0 3px"><b style="font-size:30px">${esc(w[0][i])}</b><br><span style="font-size:15px;color:${s[2]?'var(--pink)':'var(--mut)'}">${esc(s[0])}</span><br><small class="ne" style="font-size:12px">${esc((KJMAP[w[0][i]]||[])[5]||'')}</small></span>`).join('<b style="font-size:22px;color:var(--mut)">+</b>')}
function ruleNote(w){const rs=w[4].filter(s=>s[2]);if(!rs.length)return'';return rs.map(s=>{const r=RULE[s[2]];return`<div class="tip" style="margin-top:6px">${im('1f4a1','')}<b>${r[0]}</b> ${NE(r[1],r[2])}</div>`}).join('')}
function wrongReads(w){const out=new Set();const sp=w[4];
 sp.forEach((s,i)=>{const k=KJMAP[w[0][i]];if(!k)return;kjReads(k).forEach(r=>{if(r!==s[0]){const t=sp.map((x,j)=>j===i?r:x[0]).join('');if(t!==w[1])out.add(t)}});
  if(s[2]==='rendaku'||s[2]==='handaku'){const base=kjReads(k).find(r=>r.length===s[0].length&&r.slice(1)===s[0].slice(1));if(base){out.add(sp.map((x,j)=>j===i?base:x[0]).join(''))}}
  if(s[2]==='sokuon'){const base=kjReads(k).find(r=>r.length===s[0].length&&r.slice(0,-1)===s[0].slice(0,-1));if(base)out.add(sp.map((x,j)=>j===i?base:x[0]).join(''))}});
 const arr=shuffle([...out].filter(t=>t!==w[1]));const fill=shuffle(KW.filter(x=>x[1]!==w[1]&&x[1].length===w[1].length)).map(x=>x[1]);
 return [...new Set(arr.concat(fill))].slice(0,3)}
function prepK(it,mode){const q={it};
 if(it.kind==='j'){const k=it.k;const reads=kjReads(k);const sub=mode==='kj1'||mode==='kmix'?pick(['read','read','mean']):'read';const ex=KW.filter(w=>w[0].includes(k[0])).slice(0,3);
  q.html=`<div class="qbig" style="font-size:96px;line-height:1.1">${esc(k[0])}</div>`;
  if(sub==='read'){q.jl='漢字（1もじ）';q.type=T('この かんじの よみかたは どれ？','यो कान्जी कसरी पढिन्छ?','Which is a reading of this kanji?');const ans=pick(reads);
   const others2=shuffle(KJ.filter(x=>x[0]!==k[0]&&x[1]===k[1]).flatMap(kjReads)).filter(r=>!reads.includes(r));const ch=[ans,...[...new Set(others2)].slice(0,3)];q.ch=shuffle(ch).map(c=>({key:c,html:esc(c)}));q.ans=ans;q.say=ans}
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
  q.ch=shuffle(h[1].map(o=>({key:o[0],html:`<span style="font-size:28px">${esc(o[0])}</span>`})));const base=h[1].find(o=>it.ans.startsWith(o[0][0]))||h[1][0];q.ans=h[1].find(o=>it.ans.startsWith(o[0].slice(0,1))&&it.ans.slice(0,1)===o[0].slice(0,1))?h[1].find(o=>it.ans.slice(0,1)===o[0].slice(0,1))[0]:it.ans;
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
 const bar=(kinds,lab)=>{const m=Math.round(kmastery(p,lv,kinds)*100);return`<div style="display:grid;grid-template-columns:minmax(0,130px) minmax(0,1fr) 44px;gap:8px;align-items:center;margin:4px 0"><span style="font-size:14px">${lab}</span><div class="xpbar"><b style="width:${m}%"></b></div><b style="text-align:right">${m}%</b></div>`};
 const MK=[['kj1','1f9e0','1もじの よみ','एक कान्जीको पढाइ','Single-kanji readings','#2f6bff','#1b45c4'],['kjw','1f4dd','じゅくごの よみ','कान्जी शब्दको पढाइ','Compound readings','#ff4757','#c22a37'],['kjc','1f9e9','くみあわせ','जोडेर अर्थ बुझ्ने','Kanji combos','#1fc46b','#0f8a48'],['homo','1f50a','どうおんいぎご','उस्तै आवाज, फरक कान्जी','Homophones','#8f5bff','#5f33c9'],['write','270d','かく（なぞる）','औंलाले लेख्ने','Trace & write','#ff8a1f','#c45f00'],['kmix','1f3af','ミックス','सबै मिसाएर','Mixed','#22184a','#000']];
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f4dd','')} ${T('かんじ','कान्जी','Kanji')}</h1>
 <p class="mut">${NE('कान्जी नपढी जापानी परीक्षा पास हुँदैन। एक-एक कान्जी, जोडिएका शब्द र उस्तै आवाजका शब्द यहाँ अभ्यास गर्नुहोस्।','Kanji is the key to the exam: practice single kanji, compounds and homophones here.')}</p>
 <div class="chips" id="kjlv">${[5,4,3].map(l=>`<button class="chipb${lv===l?' on':''}" data-l="${l}">N${l}</button>`).join('')}</div>
 <div class="card" style="margin:12px 0">${bar('j',T('1もじ','एक कान्जी','Single'))}${bar('w',T('じゅくご','शब्द','Compounds'))}${bar('h',T('どうおんいぎご','उस्तै आवाज','Homophones'))}</div>
 <div class="modes" id="kmodes">${MK.map(m=>`<button class="mode" data-m="${m[0]}" style="background:linear-gradient(160deg,${m[5]},${m[6]});box-shadow:0 6px 0 ${m[6]}">${im(m[1],'')}<b>${m[2]}</b><span class="sub">${NE(m[3],m[4])}</span></button>`).join('')}</div>
 <h2>N${lv} ${T('の かんじ','का कान्जी','kanji')} <small class="mut">${kjs.length}</small></h2>
 ${kjs.length?`<div id="kgrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));gap:6px">${kjs.map(k=>{const s=p.stats['kj'+k[0]]||{};const b=s.b||0;return`<button data-k="${esc(k[0])}" style="font:inherit;font-size:30px;font-weight:800;aspect-ratio:1;border-radius:14px;cursor:pointer;color:var(--ink);border:3px solid ${b>=3?'var(--green)':b>=1?'var(--yel)':'var(--line)'};background:${b>=3?'#d8ffe6':b>=1?'#fff3c4':'#fff'}">${esc(k[0])}</button>`}).join('')}</div>`:`<p class="mut">${NE('N3 का एकल कान्जी तयार हुँदैछन्। अहिले उस्तै आवाजका शब्द अभ्यास गर्नुहोस्।','N3 single-kanji drills are coming soon. Practice homophones for now.')}</p>`}
 <p class="note" style="margin-top:14px">${NE('हरियो = राम्ररी सम्झेको, पहेँलो = अभ्यास हुँदैछ','Green = mastered, yellow = practicing')}</p></div>`;
 bindTop();
 $('#kjlv').onclick=e=>{const b=e.target.closest('[data-l]');if(b){p.kjLv=+b.dataset.l;save();vKanji()}};
 $('#kmodes').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;sfx.tap();const m=b.dataset.m;if(m==='write'){go('write',{chars:pickWrite(p,lv)})}else startQuiz(m,{lv})};
 const g=$('#kgrid');if(g)g.onclick=e=>{const b=e.target.closest('[data-k]');if(b){sfx.tap();go('kcard',b.dataset.k)}}}
function pickWrite(p,lv){p.wr=p.wr||{};const ks=KJ.filter(k=>k[1]===(lv===3?4:lv));return ks.map(k=>[k[0],(p.wr[k[0]]||0)+Math.random()*.9]).sort((a,b)=>a[1]-b[1]).slice(0,5).map(a=>a[0])}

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
 let idx=0,stars=0,xp=0;$('#nav').hidden=true;
 const run=()=>{if(idx>=list.length)return done();const ch=list[idx],k=KJMAP[ch]||[ch,0,[],[],'',''];const paths=STK[ch];let si=0,miss=0,missAll=0;
  $('#view').innerHTML=`<div class="wrap"><div class="topbar"><button class="x" id="wx">✕</button><div class="prog" style="flex:1"><b style="width:${idx/list.length*100}%"></b></div><span class="pill">${idx+1}/${list.length}</span></div>
  <div style="text-align:center"><b style="font-size:20px">${NE(esc(k[5]||''),esc(k[4]||''))}</b> <span class="mut">${esc((k[2]||[]).slice(0,2).join('・'))} ${esc((k[3]||[]).slice(0,2).map(kunShow).join('・'))}</span></div>
  <div id="wbox" style="position:relative;width:min(88vw,380px);aspect-ratio:1;margin:10px auto;background:#fff;border-radius:22px;border:4px solid var(--line);touch-action:none;background-image:linear-gradient(rgba(255,180,60,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(255,180,60,.35) 1px,transparent 1px);background-size:50% 50%;background-position:center">
   <svg viewBox="0 0 109 109" style="position:absolute;inset:0;width:100%;height:100%"><g id="wguide" fill="none" stroke="#e9e1f7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${paths.map(d=>`<path d="${esc(d)}"/>`).join('')}</g><g id="wdone" fill="none" stroke="#22184a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></g><g id="whint" fill="none" stroke="#ff4fa0" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 5"></g><circle id="wstart" r="4" fill="#ff4757"/></svg>
   <canvas id="wcv" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
  <p style="text-align:center" id="wmsg" class="mut">${NE('रातो थोप्लोबाट सुरु गरेर क्रमैसँग लेख्नुहोस्','Start at the red dot and follow the stroke order')} · ${si+1}/${paths.length}</p>
  <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn w" id="wguideb">${T('ガイド','गाइड','Guide')}</button><button class="btn w" id="wshow">▶ ${T('かきじゅん','क्रम','Order')}</button><button class="btn w" id="wskip">${T('スキップ','छोड्ने','Skip')}</button></div></div>`;
  $('#wx').onclick=()=>go('kanji');
  const box=$('#wbox'),cv2=$('#wcv'),g=cv2.getContext('2d');const dpr=Math.min(2,devicePixelRatio||1);const sz=box.clientWidth;cv2.width=sz*dpr;cv2.height=sz*dpr;g.setTransform(dpr,0,0,dpr,0,0);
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
  const finishChar=()=>{const st=missAll===0?3:missAll<=2?2:1;stars+=st;xp+=st*5;p.wr[ch]=(p.wr[ch]||0)+1;const id='kj'+ch;const s=p.stats[id]||{b:0,d:0,w:0,n:0};s.n++;if(st>=2){s.b=Math.min(6,s.b+1);s.d=NOW()+INT[s.b]}p.stats[id]=s;save();
   $('#wguide').setAttribute('stroke','#d8ffe6');bigText('★'.repeat(st),'#ffc82e');if(st===3){confetti(80);voice('ok')}say(kjReads(k)[0]||ch);setTimeout(()=>{idx++;run()},1300)};
  $('#wguideb').onclick=()=>{const gd=$('#wguide');gd.style.opacity=gd.style.opacity==='0'?'1':'0'};
  $('#wshow').onclick=()=>{const h=$('#whint');h.innerHTML=paths.map(d=>`<path d="${esc(d)}"/>`).join('');animateStrokes(h,140);setTimeout(()=>{if(h.isConnected)h.innerHTML=''},paths.length*900+600)};
  $('#wskip').onclick=()=>{idx++;run()}};
 const done=()=>{const lvup=addXp(p,xp);p.coins+=Math.round(xp/3);mission('ok',list.length);save();
  $('#view').innerHTML=`<div class="wrap res">${masc('h')}<h1>${T('かけた！','लेख्यौं!','Well written!')}</h1><p class="rank" style="font-size:70px">${'★'.repeat(Math.round(stars/Math.max(1,list.length)))}</p><p style="font-size:22px;font-weight:900">+${xp} XP · ${im('1fa99')} +${Math.round(xp/3)}</p><div style="display:flex;gap:10px;justify-content:center"><button class="btn y" id="wagain">${T('もっと かく','अझै लेख्ने','Write more')}</button><button class="btn w" id="wback">${T('もどる','फर्कने','Back')}</button></div></div>`;
  confetti(120);sfx.win();$('#wagain').onclick=()=>go('write',{chars:pickWrite(p,p.kjLv||5)});$('#wback').onclick=()=>go('kanji');if(lvup)lvUp(lvOf(p.xp))};
 if(!list.length)return go('kanji');run()}

/* onomatopoeia */
const ONO_LESSON=[
 ['オノマトペって なに？','"ओनोमातोपे" भनेको के हो?','What is onomatopoeia?','आवाज वा अवस्थालाई शब्दले नक्कल गर्ने शब्दलाई जापानीमा オノマトペ भनिन्छ। <b>नेपालीमा पनि यस्ता शब्द धेरै छन्!</b> हामी दिनहुँ प्रयोग गर्छौं, तर यसको नाम थाहा नहुन सक्छ।','Words that imitate sounds or states. Nepali has many too!',[['ढुकढुक','ドキドキ','2764'],['झमझम','ザーザー','1f327'],['थरथर','ブルブル','1f976']]],
 ['2つの しゅるい','दुई किसिम','Two kinds','<b>擬音語 (ぎおんご)</b> = साँच्चै सुनिने आवाज: कुकुर (ワンワン), पानी (ザーザー), ढोका (トントン)।<br><b>擬態語 (ぎたいご)</b> = आवाज नभएको अवस्था वा भावना: हाँसो (ニコニコ), चम्किनु (キラキラ), झर्को (イライラ)। नेपालीमा "मुसुमुसु हाँस्नु" मा पनि आवाज हुँदैन — त्यो पनि यही किसिम हो!','Sound words (giongo) and state/feeling words (gitaigo).',[['भुक् भुक्','ワンワン','1f436'],['मुसुमुसु','ニコニコ','1f60a'],['झिलिमिली','キラキラ','2b50']]],
 ['つかいかた','कसरी प्रयोग गर्ने','How to use them','नेपालीमा "ढुकढुक <b>गर्नु</b>" भनेजस्तै जापानीमा "ドキドキ<b>する</b>"। ढाँचा उस्तै!<br>① ～する: ドキドキする, イライラする<br>② ～と ＋ क्रिया: ニコニコと わらう<br>③ ～だ／～に なる: ビショビショだ, ピカピカに なる<br>धेरैजसो शब्द दोहोरिन्छन् (ABAB): ドキ+ドキ, नेपाली ढुक+ढुक जस्तै।','Like Nepali "gharnu", Japanese adds する. Most repeat: ABAB.',[['ढुकढुक गर्नु','ドキドキする','2764'],['लुथ्रुक्क भिज्नु','ビショビショに なる','1f4a6'],['मुसुमुसु हाँस्नु','ニコニコ わらう','1f60a']]],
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
 $('#view').querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>{say(b.dataset.say);setTimeout(()=>say(b.dataset.ex),1300)})}

