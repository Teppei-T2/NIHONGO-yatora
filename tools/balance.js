// カードデザインのメソッド（CARD_DESIGN.md）で 全カードを採点し、直した値を data_bal.js に書き出す。
// 使い方: (python3 -m http.server 8766 を動かしてから) NODE_PATH=<jsdom の node_modules> node tools/balance.js
// もとの値は board.js / data_objs.js のまま。data_bal.js を消せば もとにもどる。
// v5.45：ブラウザ（playwright）が ない 環境でも 動くように jsdom で 読む。NODE_PATH に jsdom を 入れておく
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

// ---- メソッドの数字（CARD_DESIGN.md 2章） ----
const MULT = { N: 1.0, R: 1.15, SR: 1.3, SSR: 1.45, EP: 1.6, LG: 1.8 };      // 呪文・土地の予算の倍率
const CMULT = { N: 2.0, R: 2.2, SR: 2.4, SSR: 2.6, EP: 2.8, LG: 3.0 };      // クリーチャー：(攻撃力+体力+能力点) ÷ 費用
const CAP = { N: 20, R: 40, SR: 60, SSR: 80, EP: 100, LG: 120 };              // お金のカードの純益の上限
const ABP = { '先制': 20, '強打': 25, '貫通': 20, '防御型': -20, '呪文無効': 15, '収入': 15, '看板': 15, '道連れ': 30, '反撃': 25, '飛行': 20, '突撃': 15, '吸血': 20, '毒': 20, '守護': 25, '再生': 20, '知恵': 20, '遺産': 15, '群れ': 20, '接死': 40,
  // v5.9（段階③）
  '二段攻撃': 35, '破壊不能': 30, '到達': 10, '絆魂': 20, '武士道': 20, '側面攻撃': 15, '吸収': 20, '果敢': 15, '孤高': 15, '火よけ': 15, '水よけ': 15, '風よけ': 15, '地よけ': 15,
  '巨人殺し': 20, '怒り': 15, '番人': 20, '先駆け': 15, '盾割り': 10, '呪いよけ': 10, '成長': 20, '夜行性': 10, '鉄壁': 15, '雷撃': 25, '癒し手': 20, '盗人': 20, '墓守': 25,
  '偵察': 10, '突風': 15, '地鳴り': 25, '商売': 15, '探索': 15, '形見': 15, '呪い返し': 15, '遺言': 15, '親和': 15, '召集': 15 };
const MV = [null, ['4-6', 25], ['1-6', 35], ['2-9', 50], ['1-12', 65]];     // 移動の目を選ぶ：段階と価値点
const MVMAX = { N: 2, R: 3, SR: 4, SSR: 4, EP: 4, LG: 4 };
const r10 = v => Math.round(v / 10) * 10, c10 = v => Math.ceil(v / 10) * 10;

// 種類をしぼる（v5.6・オーナー指示）：お金・移動・手札を増やすカードは あってよいが、種類が多すぎた。
// ここに名前があるカードだけが その効果を持てる。ほかのカードからは その効果を外し、何も残らなければ ほかの効果に置きかえる。
const GOLDK = new Set(['ちょきん', 'モモ', 'お年玉', '給料日', 'インドラ・ジャトラ', 'ボーナス', 'ダサイン', 'おきゅうりょう', 'れんが', '銀行', 'パタン・ダルバール広場', '手袋', '宝石']);
const MVK = new Set(['リキシャ', 'トラック', 'しんかんせん', '新幹線の旅', 'ヘリコプター']);
const DRAWK = new Set(['ダルバート', 'おにぎり', 'おちゃ', 'どうぐばこ', '花見', 'ガイジャトラ', 'クリスマス', 'みかづき', 'こうじょう', 'ルンビニ', '郵便局', 'くろねこ', 'いたずらお化け']);
const INCK = new Set(['尾瀬', '草津温泉', '白川郷', 'カトマンズ・ダルバール広場', 'アンナプルナ', 'サガルマータ', '天の川', 'てらす太陽']); // 周回ごとの収入（土地）
// v5.7（EFFECTS.md 段階①）：引く呪文は「引いて 1枚捨てる」（ルーティング）。純粋に増えるのは おにぎり・おちゃ・みかづき だけ
const LOOTK = new Set(['ダルバート', 'どうぐばこ', 'クリスマス']);
// v5.7：墓地・除外を使う 新しい効果を 持たせるカード（段階③で もっと ふやす）
const FX1 = {
  '大掃除': { recycle: 1, disc: 1 }, '誕生日': { regrow: 1 }, 'ガチャガチャ': { reclaim: 2 },
  'カレー': { mill: 3 },
  // v5.8（段階②）：全回復をしぼり、倒す手段をふやす
  'ラッシー': { hp20: 20, back: 2 }, 'こどもの日': { hp20: 20, disc: 1 },
  '虹': { heal1: 1 }, 'テージ': { cRot: 3 }, '運動会': { fight: 1, convoke: 1 }, 'すき焼き': { fight: 1 }, 'ひな祭り': { bounce: 1 }, '大売り出し': { unprot: 1, back: 2 },
  'お正月': { kill: 1, affin: 1 },
  // v5.11：新しく考えた効果（EFFECTS.md I・◎）
  'チャット': { fpay: 1 }, 'チヤ': { ins: 1 }, 'ガイジャトラ': { quake: 1 }, 'おちゃ': { plant: 1 }, 'ラーメン': { rsv: 1 }, '花見': { swapH: 1 },
  // v5.10：墓地から除外して効果が出るカード（オーナー追加）
  'お盆休み': { kuyouG: 1 }, 'ラッシー': { soulBolt: 1 }, 'すし': { soulBolt: 1 }, '台風': { cSlow: 3, dmgAll: 20, delve: 1 }, 'たつまき': { dmgAll: 30, cSlow: 2, delve: 1 }, '大雪': { cSlow: 3, esc: 1 },
  // v5.9（段階③）：ヒマラヤガチャ
  'お茶会': { tutorL: 1 }, 'ロサール': { sac: 1 }, 'ビスケット・ジャトラ': { swapL: 1 }, 'タクシー': { wheel: 1 }, 'セルロティ': { toll2: 1 }, 'たこ焼き': { restS: 1 },
  '卒業式': { gates: 1 }, 'こどもの日': { drainS: 30 }, 'ハロウィン': { cFrail: 3 }, 'ホーリー': { cTax: 3, disc: 1 }, 'たこあげ': { kill: 1 },
  'のこぎり': { st: 20, flank: 1 }, 'ボルト': { hp: 20, absorb: 1 }, 'ボクシンググローブ': { st: 15, ds: 1 }, 'マーダル': { st: 10, giant: 1 }, '弓矢': { st: 20, first: 1, reach: 1 }, '盾': { hp: 20, ind: 1 },
  'へび': { cSlow: 2 }, 'みつばち': { cRot: 2 }, 'かみなり雲': { mill: 3, tollx2: 1 }, '水鉄砲': { exG: 3, lvUp: 1 },
  // v5.9（段階③）：さくらガチャ
  'おつきみ': { scry: 3 }, '夏祭り': { tutorC: 1 }, 'カラオケ': { tutorS: 1 }, 'だんご': { discPick: 1 }, '結婚式': { raze: 1 }, '盆踊り': { token: 1 }, '流れ星': { reanim: 1 },
  '自転車': { swapPos: 1 }, 'おでん': { freeToll: 1 }, 'お弁当': { tollCut: 30 }, '花火大会': { lvAll: 1 }, '満月': { cLap: 3 }, 'ふうりん': { bounce: 1 },
  'かさ': { hp: 20, pWater: 1 }, 'かま': { st: 10, shatter: 1 }, 'しょうかき': { hp: 10, pFire: 1 }, '白衣': { hp: 20, life: 1 }, '剣': { st: 20, ds: 1 }, 'ちょうちん': { first: 1, guard: 1 },
  'タコ': { discC: 1 }, '赤信号': { cTax: 2 }, 'くもの巣': { rest: 1, gN: 50 }, 'こうじちゅう': { cLap: 2 }, '飛行機の旅': { exile: 1 }, '宝くじ': { sweep: 60 }, '七夕': { disc: 1, fb: 1 }, '月見': { dmg: 30, fb: 1 }, 'たなばた': { back: 3, fb: 1 },
  // v5.12（I章 ○）：盤面・天気・時間・言霊。シナジー：雨↔種まき・日照り↔時限爆弾・強風↔向かい風/飛行・通せんぼ↔足あとの代金
  'ひな祭り': { blk: 1 }, 'どうぐばこ': { warp: 1 }, 'ヘリコプター': { hw: 1 }, 'たなばた': { sis: 1 }, '七夕': { wx: 'rain' }, 'ラッシー': { wx: 'sun' }, '台風': { wx: 'wind' }, 'すき焼き': { bomb: 1 }, 'ブッダ・ジャヤンティ': { seed: 1 }, '月見': { koto: 40 },
};
// v5.45（オーナー指示）：手札は 毎ターン 7枚まで 補充する ルールに なったので、ただ「引く」だけの カードは 意味が なくなった。
// その カードの 効果を 作り直す（FX1・BUFF より 先に 見る）。hup：次の補充+n、cycle：n枚 捨てて n枚 引く、discCost：使うとき 手札を n枚 捨てる、
// hand1：持っている あいだ 補充+1（土地）、stealH：相手の手札を うばう（罠）
const FX7 = {
  'おにぎり': { hup: 1 }, 'ダルバート': { hup: 2 }, 'おちゃ': { cycle: 2 }, 'クリスマス': { cWeak: 3, hup: 1 }, 'みかづき': { heal: 1, dmg: 50, discCost: 2 },
  'こうじょう': { lv: 1, hand1: 1 }, 'ルンビニ': { lv: 2, heal: 1, prot: 1, scry: 3 }, '郵便局': { lv: 1, hup: 2 },
  'くろねこ': { disc: 2, mill: 2 }, 'いたずらお化け': { steal: 120, disc: 1, stealH: 1 }
};
const SUB = [{ hp20: 20 }, { dmg: 30 }, { disc: 1 }, { back: 3 }, { cWeak: 2 }, { lvDown: 1 }, { dmgAll: 10 }];
let subI = 0;
// v5.8：全回復の呪文は この3種類だけ（SR 以上）。ほかの呪文の全回復は「体力+20」に。土地の全回復は SR 以上だけ（N・R は +20）
// v5.13：弱すぎる 装備・土地・罠を 強化（費用は そのまま）。オーナー：「弱すぎるカードは強化をお願いします」。tools/cost_audit.md
const BUFF = {"こいのぼり": {"st": 30, "hp": 15}, "おてら": {"lv": 2}, "はす": {"heal": 1, "hb": 30, "lv": 1}, "トラクター": {"hp20": 20, "hb": 30}, "伏見稲荷大社": {"toll": 30, "lv": 2}, "金閣寺": {"lv": 1, "toll": 50, "heal": 1, "hb": 30}, "浅草寺": {"toll": 30, "hp20": 20, "lv": 1}, "バクタプル": {"toll": 30, "lv": 1}, "ランタン谷": {"setEl": "風", "hb": 20}, "サランコット": {"setEl": "風", "hb": 30}, "ララ湖": {"setEl": "水", "hb": 20}, "ムスタン": {"setEl": "火", "hb": 20}, "沖縄の海": {"setEl": "水", "hb": 30}, "鳥取砂丘": {"setEl": "火", "hb": 30}, "奈良公園": {"setEl": "地", "hb": 20}, "東京タワー": {"toll": 50, "lv": 1}, "東京スカイツリー": {"toll": 70, "lv": 2}, "みなとみらい": {"toll": 30, "lv": 1}, "明石海峡大橋": {"setEl": "水", "toll": 30, "lv": 1}, "東京駅": {"toll": 30, "lv": 1}, "中華街": {"toll": 20, "lv": 1}, "遊園地": {"toll": 20, "hb": 10, "lv": 1}, "空港": {"toll": 20, "sb": 10, "lv": 1}, "病院": {"hp20": 20, "hb": 20}, "コンビニ": {"toll": 20, "lv": 1}, "日光東照宮": {"toll": 40, "prot": 1, "lv": 1}, "ポカラ": {"setEl": "水", "toll": 30, "lv": 1}, "バンディプル": {"toll": 20, "hp20": 20, "lv": 1}, "ジョムソン": {"setEl": "風", "hb": 30}, "名古屋港水族館": {"setEl": "水", "toll": 20, "lv": 1}, "京都タワー": {"toll": 30, "sb": 15, "lv": 1}, "二刀流": {"st": 40, "hp": 25, "regen": 1}, "王冠": {"st": 45, "hp": 40, "nullAb": 1, "shield": 1}, "水晶玉": {"first": 1, "nullEq": 1, "st": 15, "hp": 15}, "サリー": {"hp": 70, "st": 15, "regen": 1}, "白衣": {"hp": 20, "life": 1, "st": 20}, "ふしぎなつぼ": {"st": 60, "hp": 60, "shield": 1, "drain": 1}, "はぐるま": {"st": 60, "hp": 60, "first": 1}, "こうそうビル": {"lv": 3, "toll": 40}, "おおだいこ": {"rest": 1, "disc": 3, "back": 2}, "ブラックホール": {"tollx2": 1, "rest": 1, "back": 3}, "料金所": {"tollx2": 1, "back": 4, "steal": 20}, "こうじちゅう": {"cLap": 3}, "斧": {"st": 35, "hp": 0, "pierce": 1}};
const HEALK = new Set(['ダサイン', 'ブッダ・ジャヤンティ', 'みかづき']);
// v5.8：能力を変えるクリーチャー（毒 → 接死）
const ABMOD = { 'さそり': ['接死'], 'くも': ['接死'], 'ふぐ': ['接死'],
  // v5.9（段階③）：ヒマラヤガチャ
  'さる': ['先駆け'], '兎': ['探索'], 'うし': ['商売'], 'にわとり': ['形見'], 'きつね': ['二段攻撃'], 'とら': ['巨人殺し'], 'エルフ': ['到達'], 'くじゃく': ['偵察'], 'フラミンゴ': ['突風'],
  'サボテン': ['防御型', '吸収'], 'ナマケモノ': ['防御型', '成長'], '馬': ['側面攻撃'], 'ヒョウ': ['怒り'], '虎': ['武士道'], '天狗': ['飛行', '盾割り'], '宇宙人': ['雷撃'], 'ドードー': ['遺言'],
  'ゴリラ': ['番人'], 'ライオン': ['二段攻撃'], '九尾の狐': ['夜行性', '知恵'], 'イエティ': ['強打', '風よけ'], 'T-レックス王': ['破壊不能', '突撃'],
  // v5.9（段階③）：さくらガチャ
  'おんどり': ['果敢'], 'かに': ['地よけ'], 'きのこ': ['呪い返し'], 'らくだ': ['親和'], 'ロバ': ['召集'], '鳩': ['癒し手'], 'いか': ['水よけ'], 'おばけ': ['呪いよけ'], 'こうもり': ['絆魂'],
  'ちびドラゴン': ['火よけ'], 'はりねずみ': ['鉄壁'], 'もみの木': ['孤高'], 'カンガルー': ['二段攻撃'], 'ハエトリグサ': ['防御型', '盾割り'], '熊': ['怒り'], '白鳥': ['到達'], 'かっぱ': ['盗人'],
  'ティラノ': ['巨人殺し'], 'ランプの精': ['墓守'], '人魚': ['地鳴り'], 'わに': ['側面攻撃'], '白熊': ['成長'], '雪女': ['風よけ'], 'おに': ['番人'], 'ユニコーン': ['呪いよけ'] };
function narrow(d, f, note) {
  const had = Object.keys(f).length;
  if (!GOLDK.has(d.name)) for (const k of ['gold', 'goldLand']) if (f[k]) { delete f[k]; note.push('お金の効果を外した'); }
  if (!INCK.has(d.name) && f.inc) { delete f.inc; note.push('収入の効果を外した'); }
  if (!GOLDK.has(d.name) && d.t === 's' && f.steal) { delete f.steal; note.push('奪う効果を外した'); }
  if (!MVK.has(d.name)) for (const k of ['dice', 'dbl', 'two', 'mv']) if (f[k]) { delete f[k]; if (note.indexOf('移動の効果を外した') < 0) note.push('移動の効果を外した'); }
  if (!DRAWK.has(d.name)) for (const k of ['draw', 'drawSelf']) if (f[k]) { delete f[k]; note.push('引く効果を外した'); }
  if (had && !Object.keys(f).length) {
    if (d.t === 's') { Object.assign(f, SUB[subI++ % SUB.length]); note.push('ほかの効果に置きかえ ' + JSON.stringify(f)); }
    else if (d.t === 'l') { f.hb = 10; note.push('守りの効果に置きかえ'); }
    else if (d.t === 't') { f.rest = 1; note.push('休みの効果に置きかえ'); }
  }
}
// 呪文の効果の価値点（お金以外）
function otherValue(f) {
  let v = 0;
  if (f.draw) v += 20 * f.draw;
  if (f.loot) v -= 10 * f.loot;
  if (f.hup) v += 15 * f.hup;
  if (f.cycle) v += 12.5 * f.cycle;
  if (f.discCost) v -= 10 * f.discCost;
  if (f.hp20) v += f.hp20;
  if (f.heal1) v += 25;
  if (f.kill) v += 90;
  if (f.exile) v += 100;
  if (f.bounce) v += 50;
  if (f.fight) v += 60;
  if (f.sweep) v += 80;
  if (f.unprot) v += 25;
  if (f.cRot) v += 25 * f.cRot;
  for (const k of ['cFrail', 'cLap', 'cTax']) if (f[k]) v += 20 * f[k];
  const PT = { drainS: 0, sac: 30, swapL: 100, raze: 90, tollCut: 40, token: 70, reanim: 90, tutorC: 40, tutorS: 40, tutorL: 40, discPick: 40, wheel: 30, swapPos: 30, freeToll: 40, toll2: 40, restS: 50, gates: 60, lvAll: 120 };
  for (const k in PT) if (f[k]) v += PT[k];
  if (f.drainS) v += f.drainS * 2.3;
  if (f.scry) v += 10 * f.scry;
  if (f.soulBolt) v += 50;
  const PT2 = { fpay: 40, rsv: 40, ins: 40, quake: 80, plant: 25, swapH: 30, blk: 35, warp: 35, hw: 30, sis: 50, wx: 40, bomb: 50, seed: 45, koto: 45 };
  for (const k in PT2) if (f[k]) v += PT2[k];
  if (f.kuyouG) v += 40;
  if (f.esc) v *= 1.4;
  if (f.regrow) v += 35 * f.regrow;
  if (f.reclaim) v += 20 * f.reclaim;
  if (f.recycle) v += 20;
  if (f.mill) v += 8 * f.mill;
  if (f.exG) v += 6 * f.exG;
  if (f.heal) v += 30;
  if (f.dmg) v += f.dmg * 1.3;
  if (f.dmgAll) v += f.dmgAll * 2.5;
  if (f.disc) v += 30 * f.disc;
  if (f.back) v += 8 * f.back;
  if (f.lvDown) v += 60 * f.lvDown;
  if (f.mv) v += MV.find(m => m && m[0] === f.mv)[1];
  for (const k of ['cSeal']) if (f[k]) v += 20 * f[k];
  for (const k of ['cWeak', 'cPoor', 'cSlow', 'bToll']) if (f[k]) v += 15 * f[k];
  if (f.fb) v *= 1.5;
  return v;
}
const goldValue = f => (f.gold || 0) + (f.gN || 0) + 4 * (f.goldLand || 0) + 4 * (f.steal || 0);

function spell(d) {
  const f = Object.assign({}, FX7[d.name] || FX1[d.name] || d.fx), r = d.rare, note = [];
  if (FX7[d.name]) note.push('7枚補充ルールで 作り直し（v5.45）'); else if (FX1[d.name]) note.push('新しい効果（墓地・除外）');
  delete f.once;
  narrow(d, f, note);
  if (f.heal && !HEALK.has(d.name)) { delete f.heal; f.hp20 = 20; note.push('全回復→体力+20'); }
  if (f.draw && LOOTK.has(d.name)) { f.loot = 1; note.push('引いて1枚捨てる'); }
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
  if (G) { // 原則2（v5.7）：お金は 次の自分のターンのはじめに入る（同じターンに つなげられない）。純益は上限まで
    if (f.gold) { f.gN = f.gold; delete f.gold; note.push('お金は次のターン'); }
    cost = Math.max(10, c10(G - CAP[r] + O / MULT[r]));
  } else cost = Math.max(10, r10(O / MULT[r]));
  return { cost, fx: f, note };
}

function creature(d) {
  const abl = ABMOD[d.name] || d.ab;
  const ab = abl.reduce((s, a) => s + (ABP[a] == null ? 20 : ABP[a]), 0);
  // v5.19：もとソーサラーの 支援の点（board.js の AUP で 計算した d.auP）も 足す
  const cost = Math.max(10, r10((d.st + d.hp + ab + (d.auP || 0)) / CMULT[d.rare]));
  return ABMOD[d.name] ? { cost, ab: abl, note: ['能力 ' + d.ab.join('・') + ' → ' + abl.join('・')] } : { cost };
}

// 土地：引くとお金を同時に持たない。お金は純益の上限まで
function landCard(d) {
  const f = Object.assign({}, FX7[d.name] || BUFF[d.name] || d.fx); let cost = d.cost; const note = []; if (FX7[d.name]) note.push('7枚補充ルールで 作り直し（v5.45）'); else if (BUFF[d.name]) note.push('強化（v5.13）');
  narrow(d, f, note);
  if (f.heal && ['N', 'R'].includes(d.rare)) { delete f.heal; f.hp20 = 20; note.push('全回復→体力+20'); }
  if (f.draw && f.gold) { delete f.gold; note.push('引くので お金の効果を外した'); }
  if (f.gold && f.gold - cost > CAP[d.rare]) { cost = c10(f.gold - CAP[d.rare]); note.push('純益を上限まで'); }
  return { cost, fx: f, note };
}

(async () => {
  const PORT = process.env.PORT || 8766, base = 'http://127.0.0.1:' + PORT + '/';
  class RL extends ResourceLoader { fetch(url, o) { if (/data_bal\.js/.test(url)) return Promise.resolve(Buffer.from('')); return super.fetch(url, o); } }
  const dom = await JSDOM.fromURL(base + 'index.html', { runScripts: 'dangerously', resources: new RL(), virtualConsole: new VirtualConsole(), pretendToBeVisual: true,
    beforeParse(w) { w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {}, removeEventListener() {} }); w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.HTMLCanvasElement.prototype.getContext = () => null; w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.speechSynthesis = { speak() {}, cancel() {}, getVoices: () => [] }; w.scrollTo = () => {}; } });
  await new Promise(r => dom.window.addEventListener('load', r)); await new Promise(r => setTimeout(r, 1500));
  const DEF = JSON.parse(JSON.stringify(dom.window.YBoard._DEF)); dom.window.close();
  const names = new Set(Object.values(DEF).map(d => d.name));
  for (const k of [...GOLDK, ...MVK, ...DRAWK, ...INCK]) if (!names.has(k)) console.log('見つからない:', k);
  const BAL = {}, rep = [];
  for (const id of Object.keys(DEF).sort()) {
    const d = DEF[id]; let o = null; if (d.u) continue;
    if (d.t === 's') o = spell(d); else if (d.t === 'c' && !d.masc) o = creature(d); else if (d.t === 'l') o = landCard(d);
    else if (d.t === 'e' || d.t === 't') { const f = Object.assign({}, FX7[d.name] || BUFF[d.name] || FX1[d.name] || d.fx), note = []; if (FX7[d.name]) note.push('7枚補充ルールで 作り直し（v5.45）'); else if (FX1[d.name]) note.push('新しい効果'); if (BUFF[d.name]) note.push('強化（v5.13）'); narrow(d, f, note); o = { cost: d.cost, fx: f, note }; }
    if (!o) continue;
    const ch = { cost: o.cost }; if (o.fx) ch.fx = o.fx; if (o.ab) ch.ab = o.ab;
    const same = !o.ab && o.cost === d.cost && (!o.fx || JSON.stringify(o.fx) === JSON.stringify(d.fx));
    if (same) continue;
    BAL[id] = ch;
    rep.push('| ' + d.name + ' | ' + d.rare + ' | ' + ({ s: '呪文', c: 'クリーチャー', l: '土地', e: '装備', t: '罠' })[d.t] + ' | ' + d.cost + ' → ' + o.cost + ' | ' +
      (d.t === 'c' ? '⚔' + d.st + ' ❤' + d.hp + (d.ab.length ? ' ' + d.ab.join('・') : '') : JSON.stringify(d.fx) + ' → ' + JSON.stringify(o.fx)) + ' | ' + (o.note || []).join('、') + ' |');
  }
  fs.writeFileSync(path.join(ROOT, 'data_bal.js'),
    '/* カードの見直し（CARD_DESIGN.md のメソッド）。tools/balance.js が作る。手で直さない。\n   このファイルを消すと もとの値にもどる。 */\n(function (D) {\nD.BAL = ' +
    JSON.stringify(BAL).replace(/\},"/g, '},\n"') + ';\n})(typeof DATA !== \'undefined\' ? DATA : require(\'./data.js\'));\n');
  fs.writeFileSync(path.join(ROOT, 'tools', 'balance_report.md'), '# カードの見直し 一覧（tools/balance.js が作る）\n\n' + rep.length + '枚を変えた。\n\n| カード | レア | 種類 | 費用 | 効果・能力 | メモ |\n|---|---|---|---|---|---|\n' + rep.join('\n') + '\n');
  console.log('changed', rep.length);
})();
