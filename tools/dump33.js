// まだ音声がないものを clips33.json に書き出す（index.html の読み込み順でデータを読む。app.js の kk() と同じ正規化）
// 使い方: node tools/dump33.js  →  cd tools && python3 synth33.py <名前の番号>
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="(data[^"]*\.js)"/g)].map(m => m[1]);
const ctx = vm.createContext({}); ctx.window = ctx;
for (const f of files) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx, { filename: f });
const D = vm.runInContext('DATA', ctx);
const idx = JSON.parse(fs.readFileSync(path.join(R, 'audio/index.json'), 'utf8'));
const rd = s => String(s).replace(/\{([^|}]+)\|([^}]+)\}/g, '$2');
const kk = s => rd(s).replace(/（[^）]*）/g, '').replace(/[\s　＿【】]/g, '').replace(/[「」]/g, '');
const w = new Set(), s = new Set();
D.V.forEach(v => w.add(kk(v[1]))); D.K.forEach(v => w.add(kk(v[1])));
D.G.forEach(g => s.add(kk(g[1].replace('＿＿', g[2][0])))); D.GD.forEach(g => s.add(kk(g[6])));
D.O.forEach(o => s.add(kk(o[1] === 'c' ? o[4].join('') : o[4] + o[5].join('') + o[6])));
D.R.forEach(r => r[5].forEach(q => s.add(kk(q[0]))));
(D.YOHO || []).forEach(y => s.add(kk(y[2][0]))); (D.GOKEI || []).forEach(c => s.add(kk(c[1].replace('＿＿', c[2][0])))); D.PARA.forEach(p => s.add(kk(p[1]))); D.CTX.forEach(c => s.add(kk(c[1].replace('＿＿', c[2][0]))));
const out = { w: [...w].filter(k => k && !idx[k]), s: [...s].filter(k => k && !idx[k]),
  R: D.R.map((r, i) => ({ k: 'R' + i, t: kk(r[2]) })).filter(x => !idx[x.k]),
  L: D.L.map((l, i) => ({ i, type: l[1], lines: l[2], ch: l[3] })).filter(x => !idx['L' + x.i]) };
fs.writeFileSync(path.join(__dirname, 'clips33.json'), JSON.stringify(out));
console.log('w', out.w.length, 's', out.s.length, 'R', out.R.length, 'L', out.L.length);
