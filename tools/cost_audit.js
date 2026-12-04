// コストと強さの見合い（価値点 ÷ 予算）を全カードで調べる
const D = require(process.argv[2] || './def.json');
const MULT = { N: 1.0, R: 1.15, SR: 1.3, SSR: 1.45, EP: 1.6, LG: 1.8, U: 1.8 };
const CMULT = { N: 2.0, R: 2.2, SR: 2.4, SSR: 2.6, EP: 2.8, LG: 3.0, U: 3.0 };
const src = require('fs').readFileSync(process.argv[3], 'utf8');
const ABP = eval('(' + src.match(/const ABP = (\{[\s\S]*?\});/)[1] + ')');
// 呪文の価値（balance.js の otherValue と同じ）
const ov = eval('(' + src.match(/function otherValue\(f\) \{[\s\S]*?\n\}/)[0].replace('function otherValue', 'function') + ')');
const MV = [null, ['4-6', 25], ['1-6', 35], ['2-9', 50], ['1-12', 65]];
global.MV = MV;
const EQ = { first: 20, pierce: 20, nullEq: 20, nullAb: 25, counter: 25, regen: 20, shield: 25, poison: 20, drain: 20, giant: 20, guard: 20, absorb: 20, ind: 30, ds: 35, reach: 10, shatter: 10, flank: 15, life: 20, pFire: 15, pWater: 15 };
function eqV(f) { let v = (f.st || 0) + (f.hp || 0) + (f.gold || 0); for (const k in EQ) if (f[k]) v += EQ[k]; return v; }
function landV(f) { let v = 0; v += 60 * (f.lv || 0); if (f.heal) v += 30; v += f.hp20 || 0; v += 2.5 * (f.inc || 0); v += 1.5 * ((f.hb || 0) + (f.sb || 0)); v += f.gold || 0; v += 20 * (f.draw || 0); v += .8 * (f.toll || 0); if (f.prot) v += 40; if (f.setEl || f.el) v += 30; return v; }
function trapV(f) { let v = 0; if (f.rest) v += 50; v += 8 * (f.back || 0); v += f.steal || 0; if (f.tollx2) v += 40; if (f.castle) v += 60; if (f.lvUp) v += 40; v += 30 * (f.disc || 0); v += 20 * (f.drawSelf || 0); v += f.gN || 0; v += 20 * ((f.cLap || 0) + (f.cTax || 0)); v += 25 * (f.cRot || 0); v += 15 * (f.cSlow || 0); if (f.discC) v += 30; v += 6 * (f.exG || 0) + 8 * (f.mill || 0); return v; }
const rows = [];
for (const k in D) {
  const d = D[k]; if (d.u || d.t === 'o' || d.tok || d.masc) continue;
  const m = MULT[d.rare] || 1; let v, b;
  if (d.t === 'c') { v = d.st + d.hp + (d.auP || 0) + d.ab.reduce((s, a) => s + (ABP[a] == null ? 20 : ABP[a]), 0); b = d.cost * (CMULT[d.rare] || 2); }
  else if (d.t === 's') { const f = d.fx; v = ov(f) + (f.gN || 0) + (f.gold || 0) + 4 * (f.goldLand || 0) + 4 * (f.steal || 0); b = d.cost * m + ((f.gN || f.gold || f.goldLand || f.steal) ? ({ N: 20, R: 40, SR: 60, SSR: 80, EP: 100, LG: 120 }[d.rare] || 0) : 0); }
  else if (d.t === 'e') { v = eqV(d.fx); b = d.cost * m * 2; }
  else if (d.t === 'l') { v = landV(d.fx); b = d.cost * m; }
  else if (d.t === 't') { v = trapV(d.fx); b = d.cost * m; }
  else continue;
  rows.push({ n: d.name, t: d.t, r: d.rare, c: d.cost, v: Math.round(v), b: Math.round(b), q: b ? v / b : 9, s: d.t === 'c' ? '⚔' + d.st + ' ❤' + d.hp + ' ' + d.ab.join('・') : JSON.stringify(d.fx) });
}
const seen = {}; const R = rows.filter(r => { const key = r.n + r.t; if (seen[key]) return false; seen[key] = 1; return true; });
const T = { c: 'クリーチャー', s: '呪文', e: '装備', l: '土地', t: '罠' };
for (const t of ['c', 's', 'e', 'l', 't']) {
  const a = R.filter(r => r.t === t).sort((x, y) => x.q - y.q); const med = { c: 1, s: 1, e: 0.65, l: 0.75, t: 1.74 }[t]; // v5.13 しらべの ときの 中央値で 固定（強化しても 基準が 動かない ように）
  console.log('\n## ' + T[t] + ' ' + a.length + '枚  中央値 ' + med.toFixed(2));
  const hi = a.filter(r => r.q > 1.3 * med), lo = a.filter(r => r.q < 0.75 * med); // 種類ごとの 中央値と くらべる
  console.log('割安（強すぎ）' + hi.length + '：' + hi.reverse().map(r => r.n + '(' + r.r + ' 費用' + r.c + ' ' + r.q.toFixed(2) + ' ' + r.s + ')').join(' / '));
  console.log('割高（弱すぎ）' + lo.length + '：' + lo.map(r => r.n + '(' + r.r + ' 費用' + r.c + ' ' + r.q.toFixed(2) + ' ' + r.s + ')').join(' / '));
}
