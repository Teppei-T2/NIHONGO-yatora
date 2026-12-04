// カードデザインのメソッド（CARD_DESIGN.md）で 全カードを採点し、直した値を data_bal.js に書き出す。
// 使い方: (python3 -m http.server 8766 を動かしてから) NODE_PATH=/opt/node22/lib/node_modules node tools/balance.js
// もとの値は board.js / data_objs.js のまま。data_bal.js を消せば もとにもどる。
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

// ---- メソッドの数字（CARD_DESIGN.md 2章） ----
const MULT = { N: 1.0, R: 1.15, SR: 1.3, SSR: 1.45, EP: 1.6, LG: 1.8 };      // 呪文・土地の予算の倍率
const CMULT = { N: 2.0, R: 2.2, SR: 2.4, SSR: 2.6, EP: 2.8, LG: 3.0 };      // クリーチャー：(攻撃力+体力+能力点) ÷ 費用
const CAP = { N: 20, R: 40, SR: 60, SSR: 80, EP: 100, LG: 120 };              // お金のカードの純益の上限
const ABP = { '先制': 20, '強打': 25, '貫通': 20, '防御型': -20, '呪文無効': 15, '収入': 15, '看板': 15, '道連れ': 30, '反撃': 25, '飛行': 20, '突撃': 15, '吸血': 20, '毒': 20, '守護': 25, '再生': 20, '知恵': 20, '遺産': 15, '群れ': 20 };
const MV = [null, ['4-6', 25], ['1-6', 35], ['2-9', 50], ['1-12', 65]];     // 移動の目を選ぶ：段階と価値点
const MVMAX = { N: 2, R: 3, SR: 4, SSR: 4, EP: 4, LG: 4 };
const r10 = v => Math.round(v / 10) * 10, c10 = v => Math.ceil(v / 10) * 10;

// 呪文の効果の価値点（お金以外）
function otherValue(f) {
  let v = 0;
  if (f.draw) v += 20 * f.draw;
  if (f.heal) v += 30;
  if (f.dmg) v += f.dmg * 1.3;
  if (f.dmgAll) v += f.dmgAll * 2.5;
  if (f.disc) v += 30 * f.disc;
  if (f.back) v += 8 * f.back;
  if (f.lvDown) v += 60 * f.lvDown;
  if (f.mv) v += MV.find(m => m && m[0] === f.mv)[1];
  for (const k of ['cSeal']) if (f[k]) v += 20 * f[k];
  for (const k of ['cWeak', 'cPoor', 'cSlow', 'bToll']) if (f[k]) v += 15 * f[k];
  return v;
}
const goldValue = f => (f.gold || 0) + 4 * (f.goldLand || 0) + 4 * (f.steal || 0);

function spell(d) {
  const f = Object.assign({}, d.fx), r = d.rare, note = [];
  // 原則3：サイコロは「足す」をやめて「目を選ぶ」
  const s = (f.dice || 0) + (f.dbl ? 4 : 0) + (f.two ? 3 : 0);
  if (s) {
    let t = s <= 2 ? 1 : s <= 3 ? 2 : s <= 6 ? 3 : 4; t = Math.min(t, MVMAX[r]);
    delete f.dice; delete f.dbl; delete f.two; f.mv = MV[t][0]; note.push('サイコロ→目を選ぶ ' + f.mv);
  }
  // 原則1：引くカードは お金を増やさない
  if (f.draw && goldValue(f)) { delete f.gold; delete f.goldLand; delete f.steal; note.push('引くので お金の効果を外した'); }
  let cost;
  const G = goldValue(f), O = otherValue(f);
  if (G) { // 原則2：お金のカードは使い切り。純益は上限まで
    f.once = 1; cost = Math.max(10, c10(G - CAP[r] + O / MULT[r]));
  } else cost = Math.max(10, r10(O / MULT[r]));
  return { cost, fx: f, note };
}

function creature(d) {
  const ab = d.ab.reduce((s, a) => s + (ABP[a] == null ? 20 : ABP[a]), 0);
  const cost = Math.max(10, r10((d.st + d.hp + ab) / CMULT[d.rare]));
  return { cost };
}

// 土地：引くとお金を同時に持たない。お金は純益の上限まで
function landCard(d) {
  const f = Object.assign({}, d.fx); let cost = d.cost; const note = [];
  if (f.draw && f.gold) { delete f.gold; note.push('引くので お金の効果を外した'); }
  if (f.gold && f.gold - cost > CAP[d.rare]) { cost = c10(f.gold - CAP[d.rare]); note.push('純益を上限まで'); }
  return { cost, fx: f, note };
}

(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.route('**/data_bal.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await pg.goto('http://127.0.0.1:8766/index.html'); await pg.waitForTimeout(1500);
  const DEF = await pg.evaluate(() => JSON.parse(JSON.stringify(YBoard._DEF)));
  await b.close();
  const BAL = {}, rep = [];
  for (const id of Object.keys(DEF).sort()) {
    const d = DEF[id]; let o = null; if (d.u) continue;
    if (d.t === 's') o = spell(d); else if (d.t === 'c' && !d.masc) o = creature(d); else if (d.t === 'l') o = landCard(d);
    if (!o) continue;
    const ch = { cost: o.cost }; if (o.fx) ch.fx = o.fx;
    const same = o.cost === d.cost && (!o.fx || JSON.stringify(o.fx) === JSON.stringify(d.fx));
    if (same) continue;
    BAL[id] = ch;
    rep.push('| ' + d.name + ' | ' + d.rare + ' | ' + ({ s: '呪文', c: 'クリーチャー', l: '土地' })[d.t] + ' | ' + d.cost + ' → ' + o.cost + ' | ' +
      (d.t === 'c' ? '⚔' + d.st + ' ❤' + d.hp + (d.ab.length ? ' ' + d.ab.join('・') : '') : JSON.stringify(d.fx) + ' → ' + JSON.stringify(o.fx)) + ' | ' + (o.note || []).join('、') + ' |');
  }
  fs.writeFileSync(path.join(ROOT, 'data_bal.js'),
    '/* カードの見直し（CARD_DESIGN.md のメソッド）。tools/balance.js が作る。手で直さない。\n   このファイルを消すと もとの値にもどる。 */\n(function (D) {\nD.BAL = ' +
    JSON.stringify(BAL).replace(/\},"/g, '},\n"') + ';\n})(typeof DATA !== \'undefined\' ? DATA : require(\'./data.js\'));\n');
  fs.writeFileSync(path.join(ROOT, 'tools', 'balance_report.md'), '# カードの見直し 一覧（tools/balance.js が作る）\n\n' + rep.length + '枚を変えた。\n\n| カード | レア | 種類 | 費用 | 効果・能力 | メモ |\n|---|---|---|---|---|---|\n' + rep.join('\n') + '\n');
  console.log('changed', rep.length);
})();
