// v5.42: 文法解説の「もっと れいぶん」（data_gk.js）で まだ音声が ないものを clips42.json に書き出す
// 使い方: node tools/dump42.js  →  cd tools && python3 synth42.py <ポート> <何番目> <いくつに分けるか>
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..');
const ctx = vm.createContext({}); ctx.window = ctx;
vm.runInContext(fs.readFileSync(path.join(R, 'data_gk.js'), 'utf8'), ctx);
const GK = vm.runInContext('DATA.GK', ctx);
const idx = JSON.parse(fs.readFileSync(path.join(R, 'audio/index.json'), 'utf8'));
const rd = s => String(s).replace(/\{([^|}]+)\|([^}]+)\}/g, '$2');
const kk = s => rd(s).replace(/（[^）]*）/g, '').replace(/[\s　＿【】]/g, '').replace(/[「」]/g, '');
const s = new Map();
for (const v of Object.values(GK)) for (const e of v[1]) { const k = kk(e[0]); if (k && !idx[k] && !s.has(k)) s.set(k, rd(e[0]).replace(/（[^）]*）/g, '')); }
const out = [...s].map(([k, t]) => ({ k, t }));
fs.writeFileSync(path.join(__dirname, 'clips42.json'), JSON.stringify(out));
console.log('s', out.length);
