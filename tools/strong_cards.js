// 強すぎる（費用の わりに 得が 大きい）カードを、わかる ことばで 一覧に する。
// 使い方：node tools/strong_cards.js <def.json>  → tools/strong_cards.md
// 数字は tools/cost_audit.js と 同じ 価値点（装備・土地・罠は 仮の 点）。
const fs = require('fs'), path = require('path');
const D = require(path.resolve(process.argv[2]));
const MULT = { N: 1.0, R: 1.15, SR: 1.3, SSR: 1.45, EP: 1.6, LG: 1.8 };
const T = { // [価値点, ことば]
  rest: [50, '相手を 次のターン 休ませる'], castle: [60, '相手を 城へ もどす（関所の 通過も 消える。周回ボーナスが 遠くなる）'],
  steal: [1, '相手から {v}G うばう'], tollx2: [40, 'その ターン 通行料が 2倍'], lvUp: [40, '罠の 土地の レベルが 1 上がる'],
  disc: [30, '相手の 手札を {v}枚 捨てさせる'], drawSelf: [20, '自分が {v}枚 引く'], back: [8, '相手を {v}マス もどす'],
  gN: [1, '次の 自分の ターンに {v}G'], cLap: [20, '貧乏の 呪い {v}ターン（周回ボーナス 半分）'], cTax: [20, '税の 呪い {v}ターン'],
  cRot: [25, '腐敗の 呪い {v}ターン（相手の クリーチャー 全部 毎ターン 体力−10）'], cSlow: [15, '鈍足の 呪い {v}ターン'],
  discC: [30, '相手の 手札の クリーチャーを 1枚 捨てさせる'], exG: [6, '相手の 墓地を {v}枚 除外'], mill: [8, '相手の 山札を {v}枚 墓地へ'],
  lv: [60, '土地の レベルを {v} 上げる（レベル1→2 なら ふつうは 100G かかる）'], inc: [2.5, '周回の たびに +{v}G（ずっと）'],
  hb: [1.5, '守る クリーチャーが ずっと 体力+{v}'], sb: [1.5, '守る クリーチャーが ずっと 攻撃力+{v}'], gold: [1, '{v}G もらう'],
  draw: [20, '{v}枚 引く'], toll: [0.8, '通行料が ずっと +{v}%'], prot: [40, '結界（相手の 呪文が とどかない）'], setEl: [30, '属性を 変える'],
  heal: [30, '全回復'], hp20: [1, '体力+{v}'],
};
const rows = [], seen = {};
for (const k in D) {
  const d = D[k]; if (d.u || !['t', 'l'].includes(d.t) || seen[d.name]) continue; seen[d.name] = 1;
  let v = 0; const parts = [];
  for (const f in d.fx) { const t = T[f]; if (!t) continue; const n = typeof d.fx[f] === 'number' ? d.fx[f] : 1; v += t[0] * (f === 'setEl' ? 1 : n); parts.push(t[1].replace('{v}', d.fx[f])); }
  const b = d.cost * (MULT[d.rare] || 1), q = v / b;
  if (q >= 1.3) rows.push({ n: d.name, t: d.t, r: d.rare, c: d.cost, v: Math.round(v), q, parts });
}
rows.sort((a, b) => b.q - a.q);
const why = r => r.parts.some(p => p.includes('城へ')) ? '城へ もどすと、相手は 関所を やりなおし。周回ボーナスが 大きく 遅れる。' :
  r.parts.some(p => p.includes('周回の たびに')) ? 'お金が 周回の たびに ずっと 入る。早く 使うほど 得。' :
  r.parts.some(p => p.includes('休ませる')) ? '休みは 相手の 1ターンを まるごと 消す。' :
  r.parts.some(p => p.includes('うばう')) ? 'うばった お金は 相手が へって 自分が ふえるので、差が 2倍に ひらく。' :
  r.parts.some(p => p.includes('レベルを')) ? 'レベルアップを 費用より 安く できる。' : '';
let md = '# 強すぎる カードの 一覧（v5.13）\n\nオーナーの言葉：「強すぎるカードはあって良い。…どの様に強すぎるか教えて欲しいです。」→ 費用は 変えて いない。\n\n' +
  '「ふつうの 値段」は、同じ 効果を ほかの カードで 手に 入れる ときの めやす（価値点。1点 ≒ 1G）。倍率は「ふつうの 値段 ÷（費用 × レア度の 倍率）」。\n' +
  '装備は 強すぎる ものが なかった。クリーチャー・呪文は 費用を 自動で きめて いるので ない。\n\n| カード | 種類 | レア | 費用 | なにが できるか | ふつうの 値段 | 倍率 | なぜ 強いか |\n|---|---|---|---|---|---|---|---|\n';
for (const r of rows) md += '| ' + r.n + ' | ' + (r.t === 't' ? '罠' : '土地') + ' | ' + r.r + ' | ' + r.c + ' | ' + r.parts.join('、') + ' | 約' + r.v + ' | ' + r.q.toFixed(1) + '倍 | ' + why(r) + ' |\n';
fs.writeFileSync(path.join(__dirname, 'strong_cards.md'), md);
console.log(rows.length, rows.map(r => r.n + ' ' + r.q.toFixed(1)).join(' / '));
