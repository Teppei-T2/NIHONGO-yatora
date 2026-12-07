// N1 の 漢字・熟語を data_kanji.js に 足す（v5.39）。N5〜N2 の 既存データは そのまま 残す。
// 使い方: node tools/build_kanji_n1.js <kanji-data の kanji.json> <読み.txt> <意味.txt> <KanjiVG の svg フォルダ> <熟語の候補.json>
//   読み.txt: 「字|音,音|訓,訓」（ふつう使う読みだけ。tools/kanji_reads.txt に 足す）
//   意味.txt: 「字:ネパール語:English」（tools/kanji_ne.txt に 足す）
//   熟語の候補: [[表記, よみ, English], ...]（N1・N2 の 語彙から。2〜3字で、N1 の 字を 1つ 以上 ふくむ 語だけ 使う）
//   このあと 必ず node tools/curate_kanji.js を 実行する
const fs = require('fs'), path = require('path');
const [KD, READS, NE, SVG, CAND] = process.argv.slice(2);
const R = path.join(__dirname, '..');
global.DATA = {}; require(path.join(R, 'data_kanji.js')); const D = global.DATA;
const kd = JSON.parse(fs.readFileSync(KD, 'utf8'));
const k2h = s => String(s).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const h2k = s => String(s).replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
const rl = fs.readFileSync(READS, 'utf8').trim().split('\n'), nl = fs.readFileSync(NE, 'utf8').trim().split('\n');
const NEM = {}; nl.forEach(l => { const p = l.split(':'); NEM[p[0]] = [p[1], p.slice(2).join(':')]; });
const have = new Set(D.KJ.map(k => k[0]));
const st = JSON.parse(fs.readFileSync(path.join(R, 'strokes.json'), 'utf8'));
let addK = 0, addS = 0;
const readsOut = [], neOut = [];
for (const l of rl) {
  const [c, on, kun] = l.split('|'); if (have.has(c)) continue;
  const m = kd[c]; if (!m) throw new Error('kanji.json にない字: ' + c);
  const onA = on ? on.split(',') : [], kunA = kun ? kun.split(',') : [];
  const keep = new Set([...onA.map(k2h), ...kunA.map(r => r.split('.')[0])]);
  const minor = [...new Set([...(m.readings_on || []).map(r => r.replace(/-/g, '')), ...(m.readings_kun || []).map(r => r.replace(/-/g, '').split('.')[0])])].filter(r => r && !keep.has(r)).sort();
  D.KJ.push([c, 1, onA, kunA, NEM[c][1], NEM[c][0], m.strokes, minor]); have.add(c); addK++;
  readsOut.push(l); neOut.push(c + ':' + NEM[c][0] + ':' + NEM[c][1]);
  const f = path.join(SVG, c.codePointAt(0).toString(16).padStart(5, '0') + '.svg');
  if (!st[c] && fs.existsSync(f)) { const d = [...fs.readFileSync(f, 'utf8').matchAll(/<path[^>]*\sd="([^"]+)"/g)].map(x => x[1]); if (d.length) { st[c] = d; addS++; } }
}
// 熟語: 読みを 1字ずつに 分ける（curate_kanji.js と 同じ 考え方。ここでは すべての 読みを 使う）
const KJM = Object.fromEntries(D.KJ.map(k => [k[0], k]));
const N1 = new Set(D.KJ.filter(k => k[1] === 1).map(k => k[0]));
function reads(ch) { const k = KJM[ch]; const on = new Set(k[2].map(k2h)), kun = new Set(k[3].map(r => r.split('.')[0])); const all = new Set([...on, ...kun, ...(k[7] || [])]);
  return [...all].map(r => [r, kun.has(r) && !on.has(r) ? 'kun' : 'on']); }
const DAK = Object.fromEntries([...'かきくけこさしすせそたちつてとはひふへほ'].map((c, i) => [c, 'がぎぐげござじずぜぞだぢづでどばびぶべぼ'[i]]));
const HAN = Object.fromEntries([...'はひふへほ'].map((c, i) => [c, 'ぱぴぷぺぽ'[i]]));
function variants(r, first, last) { const v = [[r, '']];
  if (!first && DAK[r[0]]) v.push([DAK[r[0]] + r.slice(1), 'rendaku']);
  if (!first && HAN[r[0]]) v.push([HAN[r[0]] + r.slice(1), 'handaku']);
  if (!last && r.length > 1 && 'つちくき'.includes(r.slice(-1))) v.push([r.slice(0, -1) + 'っ', 'sokuon']);
  return v; }
function align(w, rd) { const n = w.length;
  const go = (i, pos) => { if (i === n) return pos === rd.length ? [] : null;
    for (const [r, t] of reads(w[i])) for (const [v, rule] of variants(r, i === 0, i === n - 1)) if (rd.startsWith(v, pos)) { const rest = go(i + 1, pos + v.length); if (rest) return [[v, t, rule]].concat(rest); }
    return null; };
  return go(0, 0); }
const oldW = new Set(D.KW.map(w => w[0])); const neww = {};
let miss = 0;
for (const [w, rd, en] of JSON.parse(fs.readFileSync(CAND, 'utf8'))) {
  const ch = [...w];
  if (oldW.has(w) || neww[w] || ch.length < 2 || ch.length > 3 || !ch.every(c => KJM[c]) || !ch.some(c => N1.has(c)) || !/^[ぁ-ゖー]+$/.test(rd)) continue;
  const sp = align(ch, rd); if (!sp) { miss++; continue; }
  neww[w] = [w, rd, String(en).length > 60 ? String(en).slice(0, 57) + '...' : en, 1, sp];
}
D.KW = D.KW.concat(Object.values(neww).sort((a, b) => a[0] < b[0] ? -1 : 1));
const src = fs.readFileSync(path.join(R, 'data_kanji.js'), 'utf8').split('\n');
const head = src.slice(0, src.findIndex(l => l.startsWith('(function'))).join('\n');
fs.writeFileSync(path.join(R, 'data_kanji.js'), head + '\n(function(D){D.KJ=' + JSON.stringify(D.KJ) + ';\nD.KW=' + JSON.stringify(D.KW) + ';})(typeof DATA!=="undefined"?DATA:require("./data.js"));\n');
fs.writeFileSync(path.join(R, 'strokes.json'), JSON.stringify(st));
fs.appendFileSync(path.join(__dirname, 'kanji_reads.txt'), readsOut.join('\n') + '\n');
fs.appendFileSync(path.join(__dirname, 'kanji_ne.txt'), neOut.join('\n') + '\n');
console.log('KJ +', addK, '=', D.KJ.length, 'KW +', Object.keys(neww).length, '=', D.KW.length, '分けられない', miss, 'strokes +', addS, '=', Object.keys(st).length);
