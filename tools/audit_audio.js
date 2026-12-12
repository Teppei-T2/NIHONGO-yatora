// 音声の割り当て漏れを調べる。index.html の読み込み順でデータを読み、アプリが要求する全キーを確認する。
// 使い方: node tools/audit_audio.js   （問題があれば終了コード 1）
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="(data[^"]*\.js)"/g)].map(m => m[1]);
const vm = require('vm'); const ctx = vm.createContext({}); ctx.window = ctx;
for (const f of files) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx, { filename: f });
const D = vm.runInContext('DATA', ctx);
const idx = JSON.parse(fs.readFileSync(path.join(R, 'audio/index.json'), 'utf8'));
const rd = s => String(s).replace(/\{([^|}]+)\|([^}]+)\}/g, '$2');
const kk = s => rd(s).replace(/（[^）]*）/g, '').replace(/[\s　＿【】]/g, '').replace(/[「」]/g, '');
const miss = {}; const need = (cat, k) => { if (!k) return; if (!idx[k]) (miss[cat] = miss[cat] || []).push(k); };
D.L.forEach((l, i) => { need('聴解 本文', 'L' + i); if (l[1] === 'sokuji' || l[1] === 'hatsuwa') l[3].forEach((c, k) => need('聴解 選択肢', 'L' + i + 'c' + k)); });
['NUM1', 'NUM2', 'NUM3', 'NUM4'].forEach(k => need('番号', k));
D.R.forEach((r, i) => need('長文', 'R' + i));
D.V.forEach(v => need('単語', kk(v[1])));
D.K.forEach(v => need('漢字語', kk(v[1])));
D.G.forEach(g => need('文法', kk(g[1].replace('＿＿', g[2][0]))));
D.GD.forEach(g => need('文法解説', kk(g[6])));
D.R.forEach(r => r[5].forEach(q => need('長文の問い', kk(q[0]))));
D.PARA.forEach(p => need('言いかえ', kk(p[1])));
(D.YOHO || []).forEach(y => need('用法', kk(y[2][0])));
D.CTX.forEach(c => need('文脈', kk(c[1].replace('＿＿', c[2][0])))); (D.GOKEI || []).forEach(c => need('語形成', kk(c[1].replace('＿＿', c[2][0]))));
if (D.NP) { D.NP.P.forEach(p => { need('ちがい 音のペア', kk(p[2])); need('ちがい 音のペア', kk(p[3])); }); D.NP.A.forEach(a => { need('ちがい アクセント', kk(a[2] + a[11])); need('ちがい アクセント', kk(a[3] + a[11])); }); D.NP.G.forEach(g => need('ちがい 穴うめ', kk(g[8]))); }
Object.values(D.VOICE || {}).forEach(l => l.forEach(t => need('ずんだもんの声', kk(t))));
// ファイルの実在チェック
const used = new Set(Object.values(idx).map(e => e[0]));
const noFile = [...used].filter(f => !fs.existsSync(path.join(R, 'audio', f)));
let bad = 0;
for (const c in miss) { bad += miss[c].length; console.log('割り当てなし [' + c + '] ' + miss[c].length + '件: ' + miss[c].slice(0, 8).join(' / ')); }
if (noFile.length) { bad += noFile.length; console.log('ファイルがない: ' + noFile.join(', ')); }
// 聴解の音声が本文と合っているか（長さの目安）
D.L.forEach((l, i) => { const e = idx['L' + i]; if (!e) return; const chars = l[2].map(x => x[1]).join('').length; const sec = e[2]; if (sec < chars * 0.08 || sec > chars * 0.4) { bad++; console.log('長さが本文と合わない L' + i + ': ' + chars + '文字 / ' + sec.toFixed(1) + '秒'); } });
console.log(bad ? '問題 ' + bad + ' 件' : 'OK: 全ての音声が割り当て済み（聴解 ' + D.L.length + '問）');
process.exit(bad ? 1 : 0);
