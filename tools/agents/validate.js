// node validate.js <out.json> [in.json]  — 形式チェック（00_index.md の目安どおり）
const fs=require('fs'),path=require('path');
const f=process.argv[2];const b=path.basename(f);const inf=process.argv[3]||path.join(__dirname,'in',b);
const LBL=["どうし1","どうし2","どうし3（する）","どうし3（くる）","いA","なA","N","ふつうけい","ていねいけい","かず","ぶん","ぎもんし"];
const KAN=/[㐀-鿿]/;const errs=[],warns=[];
let A,I;try{A=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){console.log('ERR JSON',e.message);process.exit(2)}
try{I=JSON.parse(fs.readFileSync(inf,'utf8'))}catch(e){console.log('ERR in',e.message);process.exit(2)}
if(!Array.isArray(A))errs.push('not array');
if(A.length!==I.length)errs.push(`count ${A.length} != ${I.length}`);
const s=x=>typeof x==='string';
function str(k,p,v){if(!s(v)){errs.push(`${k} ${p}: not string`);return}
 if(/[\n\t　]/.test(v))errs.push(`${k} ${p}: 改行/タブ/全角スペース`);if(/  /.test(v))errs.push(`${k} ${p}: 2つ続きのスペース`);if(v!==v.trim())errs.push(`${k} ${p}: 先頭末尾スペース`);if(!v.length)errs.push(`${k} ${p}: 空`)}
function jpLv(k,p,v,lv){if(!s(v))return;
 if(lv>=3){if(KAN.test(v)||/[{}]/.test(v))errs.push(`${k} ${p}: N${lv} は かなだけ（漢字/{}あり）`);if(!/ /.test(v)&&v.length>8)warns.push(`${k} ${p}: スペースなし？`)}
 else{const out=v.replace(/\{([^|}]+)\|([^}]+)\}/g,(m,a,r)=>{if(!KAN.test(a))errs.push(`${k} ${p}: ルビの親に漢字なし ${m}`);if(/[^ぁ-ゟ゠-ヿー]/.test(r))errs.push(`${k} ${p}: ルビが かなでない ${m}`);return ''});
  if(KAN.test(out))errs.push(`${k} ${p}: ルビのない漢字 ${out.match(/[㐀-鿿]+/g)}`);if(/[{}|]/.test(out))errs.push(`${k} ${p}: ルビの形がおかしい`);if(/ /.test(v))errs.push(`${k} ${p}: N2/N1 にスペース`)}}
const DEV=/[ऀ-ॿ]/;
A.forEach((o,i)=>{const inp=I[i]||{};const k=o&&o.k;if(!inp||k!==inp.k){errs.push(`#${i}: k ${k} != ${inp.k}`)}
 const lv=inp.lv;const keys=Object.keys(o);const want=['k','f','e','x'].concat(inp.gx?[]:['gx'],['flag']);
 if(keys.join()!==want.join())errs.push(`${k}: keys ${keys.join()} (want ${want.join()})`);
 if(!Array.isArray(o.f)||o.f.length<2||o.f.length>6)errs.push(`${k} f: 2〜6行`);
 (o.f||[]).forEach((r,j)=>{if(!Array.isArray(r)||r.length!==4){errs.push(`${k} f[${j}]: 4つ`);return}r.forEach((v,q)=>str(k,`f[${j}][${q}]`,v));
  if(!LBL.includes(r[0])&&!(s(r[0])&&r[0].length<=6))errs.push(`${k} f[${j}][0]: ラベル ${r[0]}`);
  [2,3].forEach(q=>{if(s(r[q])&&(KAN.test(r[q])||/[{} ]/.test(r[q])))errs.push(`${k} f[${j}][${q}]: かな・数字・〔〕のみ ${r[q]}`)});
  if(s(r[3])){const m=r[3].match(/〔/g),n=r[3].match(/〕/g);if(!m||!n||m.length!==1||n.length!==1||r[3].indexOf('〔')>r[3].indexOf('〕'))errs.push(`${k} f[${j}][3]: 〔〕は1組 ${r[3]}`);
   else{const pre=r[3].slice(0,r[3].indexOf('〔'));const full=r[3].replace(/[〔〕]/g,'');if(s(r[2])&&!r[2].startsWith(pre))errs.push(`${k} f[${j}][3]: 〔の前 ${pre} が もとの形 ${r[2]} の先頭でない`);
    else if(s(r[2])){let c=0;while(c<r[2].length&&c<full.length&&r[2][c]===full[c])c++;if(c!==pre.length)warns.push(`${k} f[${j}][3]: 〔の位置 (共通 ${c}, 〔前 ${pre.length}) ${r[2]}→${r[3]}`)}}}});
 if(!Array.isArray(o.e)||o.e.length!==3)errs.push(`${k} e: ちょうど3`);
 (o.e||[]).forEach((r,j)=>{if(!Array.isArray(r)||r.length!==3){errs.push(`${k} e[${j}]: 3つ`);return}r.forEach((v,q)=>str(k,`e[${j}][${q}]`,v));jpLv(k,`e[${j}][0]`,r[0],lv);
  if(s(r[1])&&!DEV.test(r[1]))errs.push(`${k} e[${j}][1]: ネパール語なし`);if(r[0]===inp.ex)errs.push(`${k} e[${j}]: ex と同じ`)});
 if(o.e&&new Set(o.e.map(r=>r[0])).size!==o.e.length)errs.push(`${k} e: 同じ文`);
 if(!Array.isArray(o.x)||o.x.length<1||o.x.length>2)errs.push(`${k} x: 1〜2`);
 (o.x||[]).forEach((r,j)=>{if(!Array.isArray(r)||r.length!==4){errs.push(`${k} x[${j}]: 4つ`);return}r.forEach((v,q)=>str(k,`x[${j}][${q}]`,v));
  [0,1].forEach(q=>{jpLv(k,`x[${j}][${q}]`,r[q],lv);if(s(r[q])&&/^[✕○×〇]/.test(r[q]))errs.push(`${k} x[${j}][${q}]: 記号を入れない`)});
  if(s(r[3])&&!DEV.test(r[3]))errs.push(`${k} x[${j}][3]: ネパール語なし`);if(r[0]===r[1])errs.push(`${k} x[${j}]: ✕と○が同じ`)});
 if(o.gx){const g=o.gx;if(!Array.isArray(g)||g.length!==2||!Array.isArray(g[0])||g[0].length<3||g[0].length>5||!Array.isArray(g[1])||g[1].length!==3)errs.push(`${k} gx: [3〜5部品,3つかいかた]`);
  else{g[0].forEach((r,j)=>{if(!Array.isArray(r)||r.length!==2)errs.push(`${k} gx[0][${j}]`);else r.forEach((v,q)=>str(k,`gx[0][${j}][${q}]`,v))});g[1].forEach((v,j)=>str(k,`gx[1][${j}]`,v))}}
 if(!s(o.flag))errs.push(`${k} flag: string`)});
errs.forEach(e=>console.log('ERR',e));warns.forEach(w=>console.log('WARN',w));console.log(`${b}: ${A.length} items, ${errs.length} errors, ${warns.length} warnings`);process.exit(errs.length?1:0);
