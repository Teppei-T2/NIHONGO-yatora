// 漢字セクションの読みを、学習者がふつう使う読みにしぼる（data_kanji.js を書きかえる）。
// 使い方: node tools/curate_kanji.js [kanji-data の kanji.json（任意。外した読みの一覧を足す）]
//  - tools/kanji_reads.txt: 1字ずつ「字|音,音|訓,訓」。出題・一覧に使う読みはこれだけ
//  - KJ[7] = それ以外の読み（ひらがな）。1もじ問題で、別の字の読みがたまたまこの字のマイナーな読みと同じ時に、まちがいの選択肢に出さないため
//  - tools/kw_fix.txt: 熟語の読みの直しと削除
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
global.DATA = {}; require(path.join(R, 'data_kanji.js')); const D = global.DATA;
const kd = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : {};
const k2h = s => String(s).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const C = {};
fs.readFileSync(path.join(__dirname, 'kanji_reads.txt'), 'utf8').trim().split('\n').forEach(l => {
  const [c, on, kun] = l.split('|'); C[c] = [on ? on.split(',') : [], kun ? kun.split(',') : []]; });
const allR = {}; // 字 → すべての読み（ひらがな、送りがなを除く）
for (const k of D.KJ) {
  const c = C[k[0]]; if (!c) throw new Error('kanji_reads.txt にない字: ' + k[0]);
  const s = new Set([...k[2].map(k2h), ...k[3].map(r => r.split('.')[0]), ...(k[7] || [])]);
  const m = kd[k[0]]; if (m) { (m.readings_on || []).forEach(r => s.add(k2h(r).replace(/-/g, ''))); (m.readings_kun || []).forEach(r => s.add(r.replace(/-/g, '').split('.')[0])); }
  allR[k[0]] = new Set(s);
  const keep = new Set([...c[0].map(k2h), ...c[1].map(r => r.split('.')[0])]);
  k[2] = c[0]; k[3] = c[1]; k[7] = [...s].filter(r => r && !keep.has(r)).sort();
  c[0].forEach(r => allR[k[0]].add(k2h(r))); c[1].forEach(r => allR[k[0]].add(r.split('.')[0]));
}
// 熟語の読みを1字ずつに分ける（build_kanji.py と同じ考え方）
const DAK = Object.fromEntries([...'かきくけこさしすせそたちつてとはひふへほ'].map((c, i) => [c, 'がぎぐげござじずぜぞだぢづでどばびぶべぼ'[i]]));
const HAN = Object.fromEntries([...'はひふへほ'].map((c, i) => [c, 'ぱぴぷぺぽ'[i]]));
const KJM = Object.fromEntries(D.KJ.map(k => [k[0], k]));
function reads(ch) { const k = KJM[ch]; const out = [];
  const on = new Set(k[2].map(k2h)); const kun = new Set(k[3].map(r => r.split('.')[0]));
  for (const r of allR[ch]) out.push([r, kun.has(r) && !on.has(r) ? 'kun' : on.has(r) ? 'on' : (/[ァ-ヶ]/.test(r) ? 'on' : 'other')]);
  return out; }
function variants(r, first, last) { const v = [[r, '']];
  if (!first && DAK[r[0]]) v.push([DAK[r[0]] + r.slice(1), 'rendaku']);
  if (!first && HAN[r[0]]) v.push([HAN[r[0]] + r.slice(1), 'handaku']);
  if (!last && r.length > 1 && 'つちくき'.includes(r.slice(-1))) v.push([r.slice(0, -1) + 'っ', 'sokuon']);
  return v; }
function align(w, rd) { const n = w.length;
  const go = (i, pos) => { if (i === n) return pos === rd.length ? [] : null;
    for (const [r, t] of reads(w[i])) for (const [v, rule] of variants(r, i === 0, i === n - 1)) if (rd.startsWith(v, pos)) { const rest = go(i + 1, pos + v.length); if (rest) return [[v, t === 'other' ? 'on' : t, rule]].concat(rest); }
    return null; };
  return go(0, 0); }
let fixed = 0, removed = 0;
const FIX = {};
fs.readFileSync(path.join(__dirname, 'kw_fix.txt'), 'utf8').split('\n').forEach(l => { if (!l.trim() || l[0] === '#') return; const [a, en] = l.split(' | '); const p = a.trim().split(/\s+/); FIX[p[0]] = p.slice(1); FIX[p[0]].en = en; });
D.KW = D.KW.filter(w => { const f = FIX[w[0]]; if (!f) return true; if (f[0] === '-') { removed++; return false; }
  if (f.en) w[2] = f.en.trim();
  if (w[1] === f[0]) return true;
  let sp = null;
  if (f[1]) { const parts = f[1].split('/'); sp = parts.map(p => { const [r, t] = p.split(':'); return [r, t || 'on', '']; }); }
  else sp = align(w[0], f[0]);
  if (!sp) throw new Error('読みを分けられない: ' + w[0] + ' ' + f[0]);
  w[1] = f[0]; w[4] = sp; fixed++; return true; });
const out = fs.readFileSync(path.join(R, 'data_kanji.js'), 'utf8').split('\n');
const head = out.slice(0, out.findIndex(l => l.startsWith('(function'))).join('\n')
  .replace('KJ: [漢字, レベル, 音読み, 訓読み, English, ネパール語, 画数]', 'KJ: [漢字, レベル, 音読み, 訓読み, English, ネパール語, 画数, 出題しない読み]（読みは tools/curate_kanji.js でふつう使うものにしぼってある）');
fs.writeFileSync(path.join(R, 'data_kanji.js'), head + '\n(function(D){D.KJ=' + JSON.stringify(D.KJ) + ';\nD.KW=' + JSON.stringify(D.KW) + ';})(typeof DATA!=="undefined"?DATA:require("./data.js"));\n');
console.log('KJ', D.KJ.length, 'KW', D.KW.length, '直した熟語', fixed, '外した熟語', removed);
