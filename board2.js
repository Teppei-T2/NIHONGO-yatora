/* にほんごヤトラ「ヤトラボード２（試作）」v5.53〜
   設計の柱（yatora-agents/cardgame/PILLARS_draft.md）にそって 作り直した 新しい ボードの 試作。
   ・学習とは 独立した、純粋な カード×ボードゲーム（クイズは 入れない）
   ・ステージごとに マス数・ギミック・勝ち方が かわる（いまは ステージ1〜3）
   ・手札7枚／1ターンに カードは 2枚まで（サイコロの前に1枚＋止まったマスで1枚）
   ・カードを使うのは 毎ターン3つの ⚡エネルギー。ゴールドは 点数（資産）と 通行料・レベルアップだけ
   ・休み・手札を すてさせる・即勝ちは なし
   ・カードは 減らさない：いまの カード（クリーチャー・装備・呪文・土地・罠）を ぜんぶ そのまま 使う。
     数字と 効果は この試作の ルールに あわせて 読みかえる（v2 関数）。
   今のヤトラボード（board.js）とは 別もの。保存データ（nihongo-yatra-v1）は 読むだけで 書きかえない。 */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function rnd(n) { return Math.floor(Math.random() * n); }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
var HEADLESS = false; // ロボ対戦（tools/board2_sim.js）では 画面を 出さない
var GEN = 0;
function sleep(ms) { if (HEADLESS) return Promise.resolve(); var g = GEN; return new Promise(function (r) { setTimeout(function () { if (g === GEN) r(); }, ms); }); }
function sfx(k) { if (HEADLESS) return; try { window.YT && YT.sfx && YT.sfx[k] && YT.sfx[k](); } catch (e) {} }
function DEFS() { return (window.YBoard && YBoard._DEF) || window.B2_DEF || {}; }

/* ---------- ことば（漢字の語は ふりがな。タップで よみ・ネパール語・英語） ---------- */
var GL = {
'攻撃':['こうげき','आक्रमण','attack'],'体力':['たいりょく','शारीरिक शक्ति (HP)','HP'],'土地':['とち','जमिन','land'],'通行料':['つうこうりょう','बाटो शुल्क','toll'],
'城':['しろ','किल्ला','castle'],'関所':['せきしょ','जाँच चौकी','checkpoint'],'資産':['しさん','सम्पत्ति','total assets'],'手札':['てふだ','हातका कार्ड','hand'],
'回復':['かいふく','निको हुनु','heal'],'全回復':['ぜんかいふく','पूरै निको','full heal'],'属性':['ぞくせい','तत्त्व','element'],'天気':['てんき','मौसम','weather'],'晴れ':['はれ','घमाइलो','sunny'],'雨':['あめ','पानी पर्ने','rain'],
'火':['ひ','आगो','fire'],'水':['みず','पानी','water'],'地':['ち','माटो','earth'],'風':['かぜ','हावा','wind'],'無':['む','केही नभएको','none'],
'自分':['じぶん','आफू','you'],'相手':['あいて','विपक्षी','opponent'],'引く':['ひく','तान्नु (कार्ड)','draw'],'進む':['すすむ','अघि बढ्नु','move'],'戻す':['もどす','फर्काउनु','send back'],
'先制':['せんせい','पहिले आक्रमण','first strike'],'飛行':['ひこう','उड्नु','flying'],'貫通':['かんつう','छेड्नु','pierce'],'守護':['しゅご','रक्षा','shield'],'反撃':['はんげき','प्रतिआक्रमण','counter'],
'収入':['しゅうにゅう','आम्दानी','income'],'再生':['さいせい','पुनर्जीवन','regenerate'],'突撃':['とつげき','धावा','charge'],'毒':['どく','विष','poison'],'吸血':['きゅうけつ','रगत चुस्नु','drain'],
'二段攻撃':['にだんこうげき','दुई पटक आक्रमण','double strike'],'接死':['せっし','छोएरै मार्ने','deathtouch'],'番人':['ばんにん','पहरेदार','guardian'],'強打':['きょうだ','कडा प्रहार','heavy blow'],
'武士道':['ぶしどう','बुशिदो','bushido'],'群れ':['むれ','बथान','herd'],'道連れ':['みちづれ','सँगै लैजानु','take down'],'巨人殺し':['きょじんごろし','राक्षस मार्ने','giant slayer'],
'怒り':['いかり','रिस','enrage'],'遺産':['いさん','विरासत','inheritance'],'防御型':['ぼうぎょがた','रक्षा गर्ने प्रकार','defender'],'先駆け':['さきがけ','अगुवा','vanguard'],'盾割り':['たてわり','ढाल फुटाउने','shield breaker'],
'鉄壁':['てっぺき','फलामे पर्खाल','iron wall'],'到達':['とうたつ','पुग्ने','reach'],'孤高':['ここう','एक्लो','lone'],'吸収':['きゅうしゅう','सोस्ने','absorb'],'破壊不能':['はかいふのう','नटुट्ने','indestructible'],
'罠':['わな','पासो','trap'],'呪文':['じゅもん','मन्त्र','spell'],'装備':['そうび','उपकरण','equipment'],'目標':['もくひょう','लक्ष्य','goal'],'周回':['しゅうかい','चक्कर','lap'],
'倒す':['たおす','ढाल्नु','defeat'],'倒した':['たおした','ढाल्यो','defeated'],'空き地':['あきち','खाली जमिन','empty land'],'勝ち':['かち','जित','win'],'負け':['まけ','हार','lose'],
'置く':['おく','राख्नु','place'],'次':['つぎ','अर्को','next'],'好き':['すき','मन पर्ने','favorite'],'山札':['やまふだ','डेक','deck'],'試作':['しさく','परीक्षण संस्करण','prototype'],
'効果':['こうか','प्रभाव','effect'],'全部':['ぜんぶ','सबै','all'],'選ぶ':['えらぶ','छान्नु','choose'],'持つ':['もつ','राख्नु','have'],'同時':['どうじ','एकै साथ','at the same time']
};
var GK = Object.keys(GL).sort(function (a, b) { return b.length - a.length; });
function kt(s) {
  var out = '', i = 0;
  while (i < s.length) {
    var hit = null;
    for (var k = 0; k < GK.length; k++) { if (s.substr(i, GK[k].length) === GK[k]) { hit = GK[k]; break; } }
    if (hit) { out += '<ruby class="b2k" data-k="' + hit + '">' + hit + '<rt>' + GL[hit][0] + '</rt></ruby>'; i += hit.length; }
    else { out += esc(s[i]); i++; }
  }
  return out;
}

/* ---------- ステージ（22_stages.md） ---------- */
var STAGES = [
 { n: 1, name: 'はじまりの草原', icon: '🌾', sq: 16, w: 6, h: 4, gim: '', win: 'asset', goal: 800, npcR: ['N'],
   txt: 'ギミックなし。資産 800ゴールドで 城に 着いたら 勝ち。' },
 { n: 2, name: '市場の町', icon: '🏪', sq: 20, w: 7, h: 5, gim: 'gate', gates: [5, 15], win: 'asset', goal: 900, npcR: ['N', 'R'],
   txt: '関所が 2つ。両方 通ってから 城に 着くと 周回ボーナス 120。資産 900ゴールドで 城に 着いたら 勝ち。' },
 { n: 3, name: '川の里', icon: '🌧', sq: 20, w: 7, h: 5, gim: 'weather', win: 'lands', goal: 7, npcR: ['N', 'R', 'SR'],
   txt: '天気が 3ラウンドごとに かわる。晴れは 火が 強い、雨は 水が 強い。自分の 土地を 7つ 同時に 持ったら 勝ち。' }
];
var ELS = ['火', '水', '地', '風'];
var ELC = { '火': '#ff5a36', '水': '#2f8bff', '地': '#b07a2a', '風': '#1fbf6b', '無': '#8a86a8' };
var ELI = { '火': '🔥', '水': '💧', '地': '🌱', '風': '🌪', '無': '⚪' };
var KOMI = 30, START_G = 200, LAP = 80, LAP_GATE = 120, ENERGY = 3, HANDN = 7, MAXCARDS = 2, ROUNDCAP = 30;
var TOLL = [0, 20, 50, 110], VAL = [0, 30, 110, 270], LVUP = [0, 80, 160, 0];

/* ---------- カードの 読みかえ（いまの カードを そのまま 使う） ---------- */
var KS = ['先制', '飛行', '貫通', '守護', '反撃', '収入', '再生', '突撃', '毒', '吸血', '二段攻撃', '接死', '番人', '強打', '武士道', '群れ', '道連れ', '巨人殺し', '怒り', '遺産', '防御型', '先駆け', '盾割り', '鉄壁', '到達', '孤高', '吸収', '破壊不能', '看板', '側面攻撃', '夜行性', '火よけ', '水よけ', '風よけ', '地よけ', '呪文無効', '雷撃', '癒し手', '商売', '知恵', '探索'];
var KD = {
 '先制': '戦闘で 先に 攻撃する', '飛行': '攻めるとき、相手の 先制と 土地の 守りを うけない', '貫通': '攻めるとき、相手の 土地の 守りを うけない',
 '守護': '戦闘で 最初の ダメージを 1回だけ 0にする', '反撃': '守るとき 攻撃×1.5', '収入': '城を 通るたびに +30ゴールド', '再生': '自分の ターンの はじめに 体力+20',
 '突撃': '攻めて 勝ったら、あまった ダメージ分の ゴールドを 相手から もらう（50まで）', '毒': 'ダメージを 与えて 相手が 生きのこったら さらに 20', '吸血': '与えた ダメージの 半分 回復',
 '二段攻撃': '2回 攻撃する', '接死': 'ダメージを 1でも 与えたら 倒す', '番人': '守るとき 攻撃+20', '強打': '攻めるとき 攻撃×1.5', '武士道': '戦闘で 攻撃+10・体力+10',
 '群れ': '同じ 属性の 自分の 土地1つにつき 攻撃+10（30まで）', '道連れ': '倒されたら 相手も 倒す', '巨人殺し': '体力60以上の 相手に 攻撃+30', '怒り': '体力が へっていたら 攻撃+20',
 '遺産': '倒されたら 持ち主が +60ゴールド', '防御型': '攻められない（守る 専用）', '先駆け': '攻めるとき 先制', '盾割り': '相手の 守護を むしする', '鉄壁': '攻めるとき 相手の 先制を うけない',
 '到達': '守るとき 相手の 飛行を むしする', '看板': 'この 土地の 通行料が 1.5倍', '側面攻撃': '攻めるとき 相手の 攻撃−10', '夜行性': '2・4・6…ラウンドは 攻撃+20',
 '火よけ': '火の クリーチャーから ダメージを うけない', '水よけ': '水の クリーチャーから ダメージを うけない', '風よけ': '風の クリーチャーから ダメージを うけない', '地よけ': '地の クリーチャーから ダメージを うけない',
 '呪文無効': '呪文の ダメージを うけない', '雷撃': '置いたとき、相手の クリーチャー1体に 20ダメージ', '癒し手': '置いたとき、自分の クリーチャー 全部 全回復', '商売': '置いたとき ゴールド+30', '知恵': '置いたとき 山札から 1枚 引く', '探索': '置いたとき 山札から 1枚 引く', '孤高': '自分の 土地が 2つ以下なら 攻撃+20・体力+20', '吸収': 'うける ダメージを 毎回 10へらす', '破壊不能': '体力が 0になっても 1回だけ 体力1で のこる'
};
function eCost(c) { c = c || 0; return c <= 30 ? 1 : c <= 60 ? 2 : 3; }
var V2C = {};
function v2(id) {
  if (V2C[id]) return V2C[id];
  var d = DEFS()[id]; if (!d) return null;
  var f = d.fx || {}, r = { id: id, d: d, t: d.t, name: d.name, cost: eCost(d.cost), ab: [] };
  if (d.t === 'c') { r.st = d.st || 0; r.hp = d.hp || 10; r.el = d.el || '無'; r.ab = (d.ab || []).slice(); r.txt = ''; }
  else if (d.t === 'e') {
    r.st = f.st || 0; r.hp = f.hp || 0;
    var m = { first: '先制', pierce: '貫通', counter: '反撃', shield: '守護', regen: '再生', poison: '毒', drain: '吸血', giant: '巨人殺し', guard: '番人', absorb: '吸収', ind: '破壊不能', reach: '到達', shatter: '盾割り', ds: '二段攻撃' };
    for (var k in m) if (f[k]) r.ab.push(m[k]);
    if (!r.st && !r.hp && !r.ab.length) { r.st = 10; r.hp = 10; }
    r.txt = '自分の クリーチャー1体に つける：' + [r.st && '攻撃+' + r.st, r.hp && '体力+' + r.hp].filter(Boolean).join('・') + (r.ab.length ? (r.st || r.hp ? '・' : '') + r.ab.join('・') + 'を 持つ' : '') + '。';
  }
  else if (d.t === 'l') {
    r.setEl = f.setEl || ''; r.lv = f.setEl ? (f.lv ? 1 : 0) : 1;
    r.txt = '自分の 土地1つ：' + [r.setEl && '属性を ' + r.setEl + 'に かえて 体力 全回復', r.lv && 'レベル+1（3まで）'].filter(Boolean).join('、') + '。';
  }
  else if (d.t === 's') {
    if (f.gN || f.gold || f.goldLand || f.exG) { r.k = 'gold'; r.v = Math.min(100, Math.max(40, f.gN || f.gold || 60)); r.txt = 'ゴールド +' + r.v + '。'; }
    else if (f.hup || f.ins || f.cycle || f.scry || f.tutorC || f.tutorL || f.tutorS || f.wheel || f.recycle || f.delve) { r.k = 'draw'; r.v = Math.min(2, f.hup || 2); r.txt = '山札から ' + r.v + '枚 引く。'; }
    else if (f.heal || f.heal1 || f.hw || f.sis) { r.k = 'heal'; r.txt = '自分の クリーチャー 全部を 全回復。'; }
    else if (f.dmgAll || f.sweep || f.quake || f.bomb) { r.k = 'dmgAll'; r.v = 20; r.txt = '相手の クリーチャー 全部に 20ダメージ。'; }
    else if (f.kill || f.exile || f.raze) { r.k = 'dmg'; r.v = 50; r.txt = '相手の クリーチャー1体に 50ダメージ。'; }
    else if (f.dmg || f.soulBolt || f.drainS || f.fight) { r.k = 'dmg'; r.v = 30; r.txt = '相手の クリーチャー1体に 30ダメージ。'; }
    else if (f.mv || f.warp || f.esc || f.swapPos) { r.k = 'dice2'; r.txt = 'この ターン、サイコロを 2回 ふって 好きな 目で 進む。'; }
    else if (f.back) { r.k = 'back'; r.v = 3; r.txt = '相手を 3マス 戻す。'; }
    else if (f.hup === 0) { r.k = 'draw'; r.v = 1; r.txt = '山札から 1枚 引く。'; }
    else { r.k = 'drawgold'; r.txt = '山札から 1枚 引いて、ゴールド +20。'; }
  }
  else if (d.t === 't') {
    r.k = (f.back || f.rest || f.cSlow || f.cLap) ? 'back' : 'toll2';
    r.txt = '自分の 土地に しかける。相手が 止まったら ' + (r.k === 'back' ? '相手を 3マス 戻す' : '通行料が 2倍') + '（1回だけ）。';
  } else return null;
  return (V2C[id] = r);
}
function abList(c) { return (c.ab || []).filter(function (a) { return KS.indexOf(a) >= 0; }); }
function has(cr, a) { return cr && cr.ab && cr.ab.indexOf(a) >= 0; }
function cardText(c) {
  if (c.t !== 'c') return c.txt;
  var ok = abList(c), ng = (c.ab || []).filter(function (a) { return KS.indexOf(a) < 0; });
  var s = ok.map(function (a) { return a + '：' + KD[a] + '。'; }).join('\n');
  if (ng.length) s += (s ? '\n' : '') + '（' + ng.join('・') + 'は 試作では まだ 効かない）';
  return s || 'とくべつな 効果は ない。';
}
var TYN = { c: 'クリーチャー', e: '装備', l: '土地', s: '呪文', t: '罠' };

/* ---------- ゲームの じょうたい ---------- */
var G = null, ST = null;
function npcDeck(st) {
  var D = DEFS(), ids = Object.keys(D).filter(function (id) { var d = D[id]; return !d.u && !d.masc && id !== 'tama' && d.t !== 'o' && st.npcR.indexOf(d.rare) >= 0 && v2(id); });
  var by = { c: [], e: [], s: [], l: [], t: [] }; ids.forEach(function (id) { by[D[id].t] && by[D[id].t].push(id); });
  var want = { c: 22, e: 5, s: 6, l: 5, t: 2 }, out = [];
  Object.keys(want).forEach(function (t) { var a = shuffle(by[t].slice()); for (var i = 0; i < want[t] && a.length; i++) { out.push(a[i % a.length]); if (i >= a.length - 1) break; } while (out.filter(function (x) { return D[x].t === t; }).length < want[t] && a.length) out.push(a[rnd(a.length)]); });
  return out;
}
function myDeck(st) {
  var P = window.YT && YT.P && YT.P(), D = DEFS(), ids = [];
  try { var ds = P && P.bdecks; ids = (ds && ds[P.bdeckUse || 0] && ds[P.bdeckUse || 0].ids) || (P && P.bdeck) || []; } catch (e) { ids = []; }
  ids = ids.filter(function (id) { return D[id] && D[id].t !== 'o' && v2(id); }); // 読むだけ。保存データは かえない
  if (ids.length < 20) return { ids: npcDeck(st), auto: true };
  return { ids: ids.slice(), auto: false };
}
function newGame(stageN, deckA, deckB) {
  ST = STAGES[stageN - 1];
  var sq = []; for (var i = 0; i < ST.sq; i++) {
    var s = { i: i, k: 'land', el: ELS[Math.floor((i - 1) / 2) % 4], own: -1, cr: null, lv: 0, trap: null };
    if (i === 0) s.k = 'castle';
    if (ST.gates && ST.gates.indexOf(i) >= 0) s.k = 'gate';
    sq.push(s);
  }
  function pl(k, name, deck, me) { return { k: k, name: name, me: me, pos: 0, gold: START_G, deck: shuffle(deck.slice()), hand: [], disc: [], en: ENERGY, used: 0, gates: {}, dice2: false }; }
  G = { st: ST, sq: sq, pl: [pl(0, 'あなた', deckA, true), pl(1, 'ロボ', deckB, false)], turn: 0, round: 1, over: false, winner: -1, log: [], phase: 'pre', weather: '晴れ', stats: { battles: 0 } };
  G.pl[1].gold += KOMI; // 後手は 少し 多く もつ（先手が 先に 城に 着くぶん）
  if (HEADLESS) G.pl[0].me = false;
  G.pl.forEach(function (p) { refill(p); });
  return G;
}
function draw1(p) { if (!p.deck.length) { p.deck = shuffle(p.disc); p.disc = []; } if (p.deck.length) p.hand.push(p.deck.pop()); }
function refill(p) { while (p.hand.length < HANDN && (p.deck.length || p.disc.length)) draw1(p); }
function log(s) { G.log.push(s); if (G.log.length > 60) G.log.shift(); if (!HEADLESS) renderLog(); }
function lands(k) { return G.sq.filter(function (s) { return s.k === 'land' && s.own === k; }); }
function asset(k) { return G.pl[k].gold + lands(k).reduce(function (a, s) { return a + VAL[s.lv]; }, 0); }
function opp(p) { return G.pl[1 - p.k]; }
function wxSt(el) { if (ST.gim !== 'weather') return 0; if (G.weather === '晴れ') return el === '火' ? 20 : el === '水' ? -10 : 0; return el === '水' ? 20 : el === '火' ? -10 : 0; }

/* ---------- 戦闘 ---------- */
// atk: 攻める クリーチャー（手札から）、s: 守る 土地。結果だけ 計算（ゲームは かえない）
function battle(atk, s, attacker) {
  var def = s.cr, A = { st: atk.st, hp: atk.hp, max: atk.hp, ab: atk.ab, el: atk.el, sh: has(atk, '守護') }, D = { st: def.st, hp: def.hp, max: def.max, ab: def.ab, el: def.el, sh: has(def, '守護'), ind: has(def, '破壊不能') };
  A.ind = has(atk, '破壊不能');
  var fly = has(atk, '飛行') && !has(def, '到達'), ignoreLand = fly || has(atk, '貫通');
  var dHp = D.hp + (ignoreLand ? 0 : (s.el === D.el ? 10 : 0) + (s.lv - 1) * 10);
  var ownN = lands(attacker.k).length, defOwn = lands(1 - attacker.k).length;
  var aSt = A.st + wxSt(A.el), dSt = D.st + wxSt(D.el);
  if (has(atk, '強打')) aSt = Math.round(aSt * 1.5);
  if (has(atk, '武士道')) { aSt += 10; A.hp += 10; } if (has(def, '武士道')) { dSt += 10; dHp += 10; }
  if (has(def, '番人')) dSt += 20; if (has(def, '反撃')) dSt = Math.round(dSt * 1.5);
  if (has(atk, '群れ')) aSt += Math.min(30, 10 * lands(attacker.k).filter(function (x) { return x.cr && x.cr.el === atk.el; }).length);
  if (has(def, '群れ')) dSt += Math.min(30, 10 * lands(1 - attacker.k).filter(function (x) { return x.cr && x.cr.el === def.el; }).length);
  if (has(atk, '巨人殺し') && dHp >= 60) aSt += 30; if (has(def, '巨人殺し') && A.hp >= 60) dSt += 30;
  if (has(def, '怒り') && def.hp < def.max) dSt += 20;
  if (has(atk, '側面攻撃')) dSt -= 10; if (G.round % 2 === 0) { if (has(atk, '夜行性')) aSt += 20; if (has(def, '夜行性')) dSt += 20; }
  if (has(atk, '孤高') && ownN <= 2) { aSt += 20; A.hp += 20; } if (has(def, '孤高') && defOwn <= 2) { dSt += 20; dHp += 20; }
  aSt = Math.max(0, aSt); dSt = Math.max(0, dSt);
  var aFirst = !(has(def, '先制') && !has(atk, '先制') && !has(atk, '先駆け') && !fly && !has(atk, '鉄壁'));
  var st = { a: { hp: A.hp, sh: A.sh, ind: A.ind }, d: { hp: dHp, sh: D.sh, ind: D.ind } };
  function hit(from, to, power, isA) {
    var fab = isA ? atk.ab : def.ab, tab = isA ? def.ab : atk.ab, fel = isA ? atk.el : def.el, times = (fab || []).indexOf('二段攻撃') >= 0 ? 2 : 1, dealt = 0;
    for (var i = 0; i < times && to.hp > 0; i++) {
      var dmg = power; if ((tab || []).indexOf(fel + 'よけ') >= 0) dmg = 0; if (to.sh && (fab || []).indexOf('盾割り') < 0) { to.sh = false; dmg = 0; }
      if ((tab || []).indexOf('吸収') >= 0) dmg = Math.max(0, dmg - 10);
      if (dmg > 0 && (fab || []).indexOf('接死') >= 0) dmg = Math.max(dmg, to.hp);
      to.hp -= dmg; dealt += dmg;
      if (to.hp <= 0 && to.ind) { to.ind = false; to.hp = 1; }
      if ((fab || []).indexOf('吸血') >= 0 && dmg > 0) from.hp += Math.floor(dmg / 2);
    }
    if (dealt > 0 && to.hp > 0 && (fab || []).indexOf('毒') >= 0) { to.hp -= 20; if (to.hp <= 0 && to.ind) { to.ind = false; to.hp = 1; } }
    return dealt;
  }
  var over = 0;
  if (aFirst) { hit(st.a, st.d, aSt, true); over = -st.d.hp; if (st.d.hp > 0) hit(st.d, st.a, dSt, false); }
  else { hit(st.d, st.a, dSt, false); if (st.a.hp > 0) { hit(st.a, st.d, aSt, true); over = -st.d.hp; } }
  var win = st.d.hp <= 0 && st.a.hp > 0;
  return { win: win, aDead: st.a.hp <= 0, dDead: st.d.hp <= 0, aHp: Math.min(A.max, Math.max(0, st.a.hp)), dHp: Math.max(0, st.d.hp - (dHp - D.hp)), over: Math.max(0, over), aSt: aSt, dSt: dSt, dHpFull: dHp };
}

/* ---------- 行動 ---------- */
function canPlay(p, id, phase) {
  var c = v2(id); if (!c || p.used >= MAXCARDS || c.cost > p.en || G.phaseUsed) return false;
  var s = G.sq[p.pos];
  if (c.t === 'c') { if (phase !== 'stop' || s.k !== 'land') return false; if (s.own < 0) return true; if (s.own !== p.k) return !has(c, '防御型') && !!s.cr; return false; }
  if (c.t === 'e') return lands(p.k).some(function (x) { return x.cr; });
  if (c.t === 'l') return lands(p.k).some(function (x) { return c.setEl ? true : x.lv < 3; });
  if (c.t === 't') return lands(p.k).some(function (x) { return !x.trap; });
  if (c.t === 's') { if (c.k === 'dmg' || c.k === 'dmgAll') return lands(1 - p.k).some(function (x) { return x.cr && !has(x.cr, '呪文無効'); }); if (c.k === 'heal') return lands(p.k).some(function (x) { return x.cr && x.cr.hp < x.cr.max; }); if (c.k === 'dice2') return phase === 'pre'; return true; }
  return false;
}
function targets(p, c) {
  if (c.t === 'e') return lands(p.k).filter(function (x) { return x.cr; });
  if (c.t === 'l') return lands(p.k).filter(function (x) { return c.setEl ? true : x.lv < 3; });
  if (c.t === 't') return lands(p.k).filter(function (x) { return !x.trap; });
  if (c.t === 's' && c.k === 'dmg') return lands(1 - p.k).filter(function (x) { return x.cr && !has(x.cr, '呪文無効'); });
  return [];
}
function spend(p, id) { var c = v2(id); p.en -= c.cost; p.used++; G.phaseUsed = true; var j = p.hand.indexOf(id); if (j >= 0) p.hand.splice(j, 1); if (c.t !== 'c') p.disc.push(id); }
function killAt(s, by) {
  var o = s.own, cr = s.cr; if (cr) G.pl[o].disc.push(cr.id);
  if (cr && has(cr, '遺産')) { G.pl[o].gold += 60; log('🪙 ' + cr.name + 'の 遺産：' + G.pl[o].name + ' +60G'); }
  s.cr = null; s.own = -1; s.lv = 0; s.trap = null;
}
function useCard(p, id, s) {
  var c = v2(id), o = opp(p); spend(p, id); sfx('coin');
  log(p.name + '：' + c.name + '（' + TYN[c.t] + '）');
  if (c.t === 'e') { s.cr.st += c.st; s.cr.hp += c.hp; s.cr.max += c.hp; c.ab.forEach(function (a) { if (!has(s.cr, a)) s.cr.ab = s.cr.ab.concat([a]); }); }
  else if (c.t === 'l') { if (c.setEl) { s.el = c.setEl; if (s.cr) s.cr.hp = s.cr.max; } if (c.lv) s.lv = Math.min(3, s.lv + c.lv); }
  else if (c.t === 't') { s.trap = { id: id, k: c.k }; }
  else if (c.t === 's') {
    if (c.k === 'gold') p.gold += c.v;
    else if (c.k === 'draw') { for (var i = 0; i < c.v; i++) draw1(p); }
    else if (c.k === 'drawgold') { draw1(p); p.gold += 20; }
    else if (c.k === 'heal') lands(p.k).forEach(function (x) { if (x.cr) x.cr.hp = x.cr.max; });
    else if (c.k === 'dmgAll') lands(o.k).forEach(function (x) { if (x.cr && !has(x.cr, '呪文無効')) { x.cr.hp -= c.v; if (x.cr.hp <= 0) { log('💥 ' + x.cr.name + 'を 倒した'); killAt(x); } } });
    else if (c.k === 'dmg') { s.cr.hp -= c.v; if (s.cr.hp <= 0) { log('💥 ' + s.cr.name + 'を 倒した'); killAt(s); } }
    else if (c.k === 'dice2') p.dice2 = true;
    else if (c.k === 'back') { o.pos = (o.pos - c.v + ST.sq) % ST.sq; log(o.name + 'は 3マス 戻った'); }
  }
  checkLands();
}
function place(p, id) { var c = v2(id), s = G.sq[p.pos]; spend(p, id); s.own = p.k; s.lv = 1; s.cr = { id: id, name: c.name, st: c.st, hp: c.hp, max: c.hp, el: c.el, ab: c.ab.slice() }; sfx('coin'); log(p.name + '：' + c.name + 'を 置いた（' + s.el + 'の 土地）'); onEnter(p, s.cr); checkLands(); }
function onEnter(p, cr) {
  var o = opp(p);
  if (has(cr, '雷撃')) { var es = lands(o.k).filter(function (x) { return x.cr && !has(x.cr, '呪文無効'); }).sort(function (a, b) { return a.cr.hp - b.cr.hp; }); if (es[0]) { es[0].cr.hp -= 20; log('⚡ 雷撃：' + es[0].cr.name + 'に 20ダメージ'); if (es[0].cr.hp <= 0) killAt(es[0]); } }
  if (has(cr, '癒し手')) lands(p.k).forEach(function (x) { if (x.cr) x.cr.hp = x.cr.max; });
  if (has(cr, '商売')) p.gold += 30;
  if (has(cr, '知恵') || has(cr, '探索')) draw1(p);
}
function attack(p, id) {
  var c = v2(id), s = G.sq[p.pos], o = opp(p), r = battle(c, s, p); spend(p, id); G.stats.battles++;
  log('⚔ ' + c.name + '（攻撃' + r.aSt + '）→ ' + s.cr.name + '（体力' + r.dHpFull + '）');
  if (r.win) {
    var gain = has(c, '突撃') ? Math.min(50, r.over, o.gold) : 0; if (gain) { o.gold -= gain; p.gold += gain; }
    var lv = s.lv, el = s.el; G.pl[o.k].disc.push(s.cr.id); if (has(s.cr, '遺産')) { o.gold += 60; }
    var dz = has(s.cr, '道連れ');
    s.own = p.k; s.lv = lv; s.el = el; s.trap = null; s.cr = { id: id, name: c.name, st: c.st, hp: r.aHp, max: c.hp, el: c.el, ab: c.ab.slice() };
    log('🏆 ' + p.name + 'が 土地を うばった！' + (gain ? '（突撃 +' + gain + 'G）' : '')); onEnter(p, s.cr);
    if (dz) { log('💀 道連れ：' + c.name + 'も 倒れた'); killAt(s); }
    sfx('win'); checkLands(); return true;
  }
  p.disc.push(id); if (!r.dDead) s.cr.hp = Math.max(1, Math.min(s.cr.max, r.dHp)); else killAt(s);
  G.halfToll = true; log('🛡 守りきった。' + (r.aDead ? c.name + 'は 倒れた。' : '') + '（通行料は 半分）');
  sfx('ng'); return !r.dDead ? false : true;
}
function payToll(p) {
  var s = G.sq[p.pos], o = opp(p); if (s.k !== 'land' || s.own < 0 || s.own === p.k || !s.cr) return;
  var t = TOLL[s.lv], tr = s.trap; if (has(s.cr, '看板')) t = Math.round(t * 1.5);
  if (tr && tr.k === 'toll2') { t *= 2; s.trap = null; log('🪤 罠：通行料が 2倍！'); }
  if (G.halfToll) t = Math.round(t / 2);
  t = Math.min(t, p.gold); p.gold -= t; o.gold += t; log('💸 ' + p.name + 'は 通行料 ' + t + 'G を はらった');
}
function levelUp(p) { var s = G.sq[p.pos], c = LVUP[s.lv]; if (s.own !== p.k || s.lv >= 3 || p.gold < c) return false; p.gold -= c; s.lv++; log('⬆ ' + p.name + '：土地 レベル' + s.lv + '（' + c + 'G）'); sfx('coin'); return true; }
function checkLands() { if (ST.win === 'lands' && !G.over) { [0, 1].forEach(function (k) { if (!G.over && lands(k).length >= ST.goal) endGame(k, '土地を ' + ST.goal + 'つ 同時に 持った'); }); } }
function passCastle(p) {
  var b = ST.gim === 'gate' ? (p.gates[ST.gates[0]] && p.gates[ST.gates[1]] ? LAP_GATE : 0) : LAP;
  p.gates = {};
  lands(p.k).forEach(function (x) { if (x.cr) { x.cr.hp = x.cr.max; if (has(x.cr, '収入')) b += 30; } });
  if (b) { p.gold += b; log('🏯 ' + p.name + '：周回ボーナス +' + b + 'G'); } else log('🏯 ' + p.name + '：関所を 両方 通っていないので ボーナス なし');
  if (ST.win === 'asset' && asset(p.k) >= ST.goal) endGame(p.k, '資産 ' + ST.goal + 'G で 城に 着いた');
}
function endGame(k, why) { if (G.over) return; G.over = true; G.winner = k; G.why = why; log('🎉 ' + G.pl[k].name + 'の 勝ち！（' + why + '）'); }

/* ---------- ロボの 考え ---------- */
function aiPick(p, phase) {
  var best = null, bs = -1, s = G.sq[p.pos], o = opp(p);
  p.hand.forEach(function (id) {
    if (!canPlay(p, id, phase)) return; var c = v2(id), sc = 0, tg = null;
    if (c.t === 'c') {
      if (s.own < 0) sc = 50 + c.hp + c.st + (c.el === s.el ? 30 : 0);
      else { var r = battle(c, s, p); if (r.win) sc = 80 + TOLL[s.lv] * 2 + VAL[s.lv] - c.cost * 10; else { var save = TOLL[s.lv] / 2 + (r.dHpFull - r.aSt <= 20 ? 15 : 0); sc = save - c.cost * 8 - (c.hp + c.st) / 6; if (sc <= 0) return; } }
    } else if (phase === 'stop' && s.own < 0 && s.k === 'land' && p.hand.some(function (h) { return v2(h).t === 'c' && v2(h).cost <= p.en; })) return; // 置く ほうを 先に
    else if (c.t === 'l') { var ls = targets(p, c).sort(function (a, b) { return b.lv - a.lv; }); tg = ls[0]; sc = 30 + (c.lv ? VAL[tg.lv + 1] - VAL[tg.lv] : 10) / 4; }
    else if (c.t === 'e') { var es = targets(p, c).sort(function (a, b) { return b.lv - a.lv; }); tg = es[0]; sc = 25 + c.st / 2 + c.hp / 2; }
    else if (c.t === 't') { var ts = targets(p, c).sort(function (a, b) { return b.lv - a.lv; }); tg = ts[0]; sc = 20 + tg.lv * 5; }
    else if (c.t === 's') {
      if (c.k === 'dmg') { var ds = targets(p, c).sort(function (a, b) { return (a.cr.hp <= c.v ? -100 : 0) - (b.cr.hp <= c.v ? -100 : 0) || b.lv - a.lv; }); tg = ds[0]; sc = tg.cr.hp <= c.v ? 60 + tg.lv * 10 : 15; }
      else if (c.k === 'gold') sc = 35; else if (c.k === 'draw' || c.k === 'drawgold') sc = p.hand.length < 4 ? 30 : 12;
      else if (c.k === 'heal') sc = 20; else if (c.k === 'dmgAll') sc = 15 + 10 * lands(o.k).filter(function (x) { return x.cr && x.cr.hp <= 20; }).length; else sc = 10;
    }
    // サイコロの前は ⚡を 1つ 残す（止まったマスで 置けるように）
    if (phase === 'pre' && p.en - c.cost < 1 && p.hand.some(function (h) { return v2(h).t === 'c'; })) sc -= 25;
    if (sc > bs) { bs = sc; best = { id: id, tg: tg }; }
  });
  return bs > 0 ? best : null;
}

/* ---------- ターンの 流れ ---------- */
async function turn() {
  if (!G || G.over) return;
  var gen = GEN, p = G.pl[G.turn];
  p.en = ENERGY + (G.round === 1 && p.k === 1 ? 1 : 0); p.used = 0; p.dice2 = false; G.halfToll = false; refill(p); G.phaseUsed = false; G.phase = 'pre';
  if (ST.gim === 'weather' && G.turn === 0) { var w = Math.floor((G.round - 1) / 3) % 2 ? '雨' : '晴れ'; if (w !== G.weather) { G.weather = w; log((w === '雨' ? '🌧' : '☀') + ' 天気が ' + w + 'に なった'); } }
  lands(p.k).forEach(function (x) { if (x.cr && has(x.cr, '再生')) x.cr.hp = Math.min(x.cr.max, x.cr.hp + 20); });
  render();
  // ① サイコロの前（カード1枚まで）
  if (p.me) { await humanPhase(p, 'pre'); }
  else { await sleep(500); var a = aiPick(p, 'pre'); if (a) { var c = v2(a.id); if (c.t === 'c') {} else { useCard(p, a.id, a.tg); render(); await sleep(700); } } }
  if (gen !== GEN || G.over) return;
  // ② サイコロ
  var d1 = 1 + rnd(6), d = d1;
  if (p.dice2) { var d2 = 1 + rnd(6); if (p.me) d = await chooseDice(d1, d2); else d = bestDice(p, d1, d2); log('🎲🎲 ' + d1 + ' と ' + d2 + ' → ' + d); }
  else log('🎲 ' + p.name + '：' + d);
  if (!HEADLESS) showDice(d);
  for (var i = 0; i < d; i++) {
    p.pos = (p.pos + 1) % ST.sq; var s = G.sq[p.pos];
    if (s.k === 'gate') { p.gates[s.i] = 1; }
    if (s.k === 'castle') { passCastle(p); if (G.over) break; }
    render(); await sleep(170);
  }
  if (gen !== GEN || G.over) { render(); if (G.over && !HEADLESS) finish(); return; }
  var s = G.sq[p.pos];
  if (s.trap && s.own >= 0 && s.own !== p.k && s.trap.k === 'back') { s.trap = null; p.pos = (p.pos - 3 + ST.sq) % ST.sq; log('🪤 罠：' + p.name + 'は 3マス 戻された'); s = G.sq[p.pos]; render(); await sleep(400); }
  // ③ 止まったマス（カード1枚まで）
  G.phase = 'stop'; G.phaseUsed = false; render();
  if (p.me) { await humanPhase(p, 'stop'); }
  else {
    await sleep(450);
    var b = aiPick(p, 'stop');
    if (b) { var cb = v2(b.id); if (cb.t === 'c') { if (s.own < 0) place(p, b.id); else attack(p, b.id); } else useCard(p, b.id, b.tg); render(); await sleep(600); }
    if (!G.over && s.own === p.k && s.lv < 3 && p.gold >= LVUP[s.lv] + 60) levelUp(p);
  }
  if (gen !== GEN || G.over) { render(); if (G.over && !HEADLESS) finish(); return; }
  payToll(p);
  // ④ おわり
  if (G.turn === 1) G.round++;
  G.turn = 1 - G.turn;
  if (G.round > ROUNDCAP && !G.over) { var a0 = asset(0), a1 = asset(1); endGame(a0 >= a1 ? 0 : 1, ROUNDCAP + 'ラウンドで 資産が 多いほう'); }
  render();
  if (G.over) { if (!HEADLESS) finish(); return; }
  await sleep(250);
  return turn();
}
function bestDice(p, a, b) { function sc(n) { var s = G.sq[(p.pos + n) % ST.sq]; return s.k === 'land' ? (s.own < 0 ? 3 : s.own === p.k ? 2 : -TOLL[s.lv] / 30) : 1; } return sc(a) >= sc(b) ? a : b; }

/* ---------- 画面（人の 番） ---------- */
var SEL = null, RES = null, PICKT = null;
function humanPhase(p, phase) {
  return new Promise(function (res) { RES = function () { RES = null; SEL = null; PICKT = null; res(); }; render(); });
}
function chooseDice(a, b) {
  return new Promise(function (res) {
    var m = modal('<h2>🎲🎲 ' + kt('好き') + 'な 目を ' + kt('選ぶ') + '</h2><div class="row"><button class="b g" id="b2d1">' + a + '</button><button class="b g" id="b2d2">' + b + '</button></div>');
    $('#b2d1', m).onclick = function () { m.remove(); res(a); }; $('#b2d2', m).onclick = function () { m.remove(); res(b); };
  });
}
function modal(html) { var o = document.createElement('div'); o.id = 'bdo'; o.innerHTML = '<div class="bx">' + html + '</div>'; document.body.appendChild(o); bindK(o); return o; }
function toast(html) { var t = document.getElementById('b2toast'); if (t) t.remove(); t = document.createElement('div'); t.id = 'b2toast'; t.innerHTML = html; document.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.remove(); }, 2600); }
function bindK(root) { root.querySelectorAll('ruby.b2k').forEach(function (r) { if (r.closest('button')) return; r.onclick = function (e) { e.stopPropagation(); var g = GL[r.dataset.k]; if (g) toast('<b>' + esc(r.dataset.k) + '</b>（' + esc(g[0]) + '）<br>' + esc(g[1]) + '<br><small>' + esc(g[2]) + '</small>'); }; }); }
function cardImg(d) { return 'img/' + (d.img || String(d.id).replace(/~u$/, '')) + '.webp'; }
function miniCard(id, opt) {
  var c = v2(id), d = c.d; opt = opt || {};
  if (window.YBoard && YBoard.card) return YBoard.card(id, { w: opt.w || 74, cost: '⚡' + c.cost });
  return '<div class="b2mc">' + esc(c.name) + ' ⚡' + c.cost + '</div>';
}
function sqPos(i) { // 外まわりの マス → グリッドの 行・列（城は 左下、時計まわり）
  var W = ST.w, H = ST.h, top = W, right = H - 2;
  if (i < H) return { r: H - i, c: 1 };            // 左の列（下→上）
  i -= H; if (i < W - 1) return { r: 1, c: 2 + i }; // 上の行（左→右）
  i -= W - 1; if (i < H - 1) return { r: 2 + i, c: W }; // 右の列（上→下）
  i -= H - 1; return { r: H, c: W - 1 - i };       // 下の行（右→左）
}
function render() {
  if (HEADLESS || !G) return; var root = $('#bd.b2'); if (!root) return;
  var p = G.pl[G.turn], me = G.pl[0], s0 = G.sq[me.pos], my = G.turn === 0 && RES;
  // 盤面
  var h = '';
  G.sq.forEach(function (s) {
    var ps = sqPos(s.i), cls = 'b2sq' + (s.own >= 0 ? ' o' + s.own : '') + (PICKT && PICKT.indexOf(s) >= 0 ? ' pk' : '');
    var bg = s.k === 'castle' ? '#ffd23f' : s.k === 'gate' ? '#c9a46a' : ELC[s.el];
    var inner = s.k === 'castle' ? '<span class="ic">🏯</span>' : s.k === 'gate' ? '<span class="ic">⛩</span>' : '';
    if (s.cr) inner += '<img src="' + cardImg(DEFS()[s.cr.id] || { id: s.cr.id }) + '" alt=""><span class="hp">⚔' + s.cr.st + ' ❤' + s.cr.hp + '</span>';
    else if (s.k === 'land') inner += '<span class="el">' + ELI[s.el] + '</span>';
    if (s.lv) inner += '<span class="lv">' + '★'.repeat(s.lv) + '</span>';
    if (s.trap && s.own === 0) inner += '<span class="tr">🪤</span>';
    var tk = G.pl.filter(function (q) { return q.pos === s.i; }).map(function (q) { return '<i class="tk t' + q.k + '"></i>'; }).join('');
    h += '<div class="' + cls + '" data-i="' + s.i + '" style="grid-row:' + ps.r + ';grid-column:' + ps.c + ';--bg:' + bg + '">' + inner + tk + '</div>';
  });
  var w = ST.gim === 'weather' ? (G.weather === '雨' ? '🌧 ' : '☀ ') + kt(G.weather) : '';
  h += '<div class="b2mid" style="grid-row:2/' + ST.h + ';grid-column:2/' + ST.w + '"><div class="b2st">' + ST.icon + ' ' + esc(ST.name) + (w ? '　' + w : '') + '</div><div class="b2goal">' + kt(ST.win === 'asset' ? '目標：資産 ' + ST.goal + 'G で 城' : '目標：土地 ' + ST.goal + 'つ 同時') + '　R' + G.round + '</div><div id="b2dice" class="b2dice"></div></div>';
  var b = $('.b2brd', root); b.style.gridTemplateColumns = 'repeat(' + ST.w + ',1fr)'; b.style.gridTemplateRows = 'repeat(' + ST.h + ',1fr)'; b.style.aspectRatio = ST.w + '/' + ST.h; b.innerHTML = h;
  b.querySelectorAll('.b2sq').forEach(function (e) { e.onclick = function () { tapSq(G.sq[+e.dataset.i]); }; });
  // プレイヤー
  $('.b2pls', root).innerHTML = G.pl.map(function (q) {
    var goal = ST.win === 'asset' ? '資産 ' + asset(q.k) + '/' + ST.goal : '土地 ' + lands(q.k).length + '/' + ST.goal;
    return '<div class="b2pl t' + q.k + (G.turn === q.k ? ' on' : '') + '"><b>' + esc(q.name) + '</b> 🪙' + q.gold + '<br>' + kt(goal) + (ST.gim === 'gate' ? '<br>⛩' + Object.keys(q.gates).length + '/2' : '') + '<br>⚡' + (G.turn === q.k ? q.en : ENERGY) + '　🃏' + q.hand.length + '</div>';
  }).join('');
  // 行動
  var a = '';
  if (my) {
    var s = G.sq[me.pos];
    a += '<div class="b2ph">' + (G.phase === 'pre' ? kt('① サイコロの 前：カードを 1枚 使える') : kt('③ 止まった マス：カードを 1枚 使える')) + '<br>⚡' + me.en + '　' + kt('カード') + ' ' + me.used + '/' + MAXCARDS + '</div>';
    if (SEL) { var c = v2(SEL); a += '<div class="b2sel"><b>' + esc(c.name) + '</b> ⚡' + c.cost + '　' + kt(TYN[c.t]) + (c.t === 'c' ? '　' + ELI[c.el] + '⚔' + c.st + '❤' + c.hp : '') + '<div class="b2tx">' + kt(cardText(c)).replace(/\n/g, '<br>') + '</div>' + (canPlay(me, SEL, G.phase) ? '<button class="b g" id="b2use">' + useLabel(me, c) + '</button>' : '<small>' + kt(whyNot(me, SEL)) + '</small>') + '</div>'; }
    if (PICKT) a += '<p class="b2msg">' + kt('光っている マスを タップして 選ぶ') + '</p>';
    if (G.phase === 'pre') a += '<button class="b p" id="b2roll">🎲 サイコロを ふる</button>';
    else {
      if (s.own === 0 && s.lv < 3) a += '<button class="b k" id="b2lv"' + (me.gold >= LVUP[s.lv] ? '' : ' disabled') + '>⬆ レベル' + (s.lv + 1) + '（' + LVUP[s.lv] + 'G）</button>';
      a += '<button class="b p" id="b2end">' + (s.own === 1 && s.cr ? kt('通行料 ' + (G.halfToll ? Math.round(TOLL[s.lv] / 2) : TOLL[s.lv]) + 'G を はらって おわる') : kt('ターンを おわる')) + '</button>';
    }
  } else a = '<div class="b2ph">' + esc(p.name) + 'の 番…</div>';
  var ac = $('.b2act', root); ac.innerHTML = a;
  if ($('#b2use', ac)) $('#b2use', ac).onclick = useSel;
  if ($('#b2roll', ac)) $('#b2roll', ac).onclick = function () { sfx('tap'); RES && RES(); };
  if ($('#b2end', ac)) $('#b2end', ac).onclick = function () { sfx('tap'); RES && RES(); };
  if ($('#b2lv', ac)) $('#b2lv', ac).onclick = function () { if (levelUp(me)) render(); };
  // 手札
  var hd = $('.b2hand', root);
  hd.innerHTML = me.hand.map(function (id, j) { var ok = my && canPlay(me, id, G.phase); return '<button class="b2c' + (SEL === id && SELJ === j ? ' sel' : '') + (ok ? ' ok' : '') + '" data-j="' + j + '">' + miniCard(id) + '</button>'; }).join('');
  hd.querySelectorAll('.b2c').forEach(function (e) { e.onclick = function () { var j = +e.dataset.j; SELJ = j; SEL = me.hand[j]; PICKT = null; sfx('tap'); render(); }; });
  bindK(root);
}
var SELJ = -1;
function useLabel(p, c) { var s = G.sq[p.pos]; if (c.t === 'c') return s.own < 0 ? '置く' : '⚔ 攻める'; return '使う'; }
function whyNot(p, id) {
  var c = v2(id), s = G.sq[p.pos];
  if (p.used >= MAXCARDS) return 'この ターンは もう 2枚 使った。'; if (G.phaseUsed) return 'この 場面では もう 1枚 使った。'; if (c.cost > p.en) return '⚡が たりない。';
  if (c.t === 'c') { if (G.phase === 'pre') return 'クリーチャーは 止まった マスで 使う。'; if (s.k !== 'land') return 'ここには 置けない。'; if (s.own === p.k) return '自分の 土地には もう いる。'; if (has(c, '防御型')) return '防御型は 攻められない。'; }
  if (c.t === 's' && c.k === 'dice2') return 'サイコロの 前に 使う。';
  return 'いまは 使えない。';
}
function useSel() {
  var me = G.pl[0], id = SEL, c = v2(id); if (!canPlay(me, id, G.phase)) return;
  if (c.t === 'c') { var s = G.sq[me.pos]; if (s.own < 0) place(me, id); else { var r = battle(c, s, me); attack(me, id); toast(r.win ? '🏆 勝った！' : '🛡 守られた…'); } SEL = null; render(); if (G.over) { finish(); } return; }
  var tg = targets(me, c);
  if (!tg.length) { useCard(me, id, null); SEL = null; render(); if (G.over) finish(); return; }
  PICKT = tg; render();
}
function tapSq(s) {
  if (PICKT && PICKT.indexOf(s) >= 0 && SEL) { var id = SEL; PICKT = null; useCard(G.pl[0], id, s); SEL = null; render(); if (G.over) finish(); return; }
  if (s.cr) { var c = v2(s.cr.id); var m = modal('<div class="b2det"><img src="' + cardImg(c.d) + '" alt=""><div><b>' + esc(c.name) + '</b>　' + (s.own === 0 ? 'あなた' : 'ロボ') + 'の ' + kt('土地') + '<br>' + ELI[s.cr.el] + ' ⚔' + s.cr.st + ' ❤' + s.cr.hp + '/' + s.cr.max + '　★' + s.lv + '<br>' + kt('土地') + '：' + ELI[s.el] + kt(s.el) + '　' + kt('通行料') + ' ' + TOLL[s.lv] + 'G<div class="b2tx">' + kt(cardText({ t: 'c', ab: s.cr.ab })).replace(/\n/g, '<br>') + '</div></div></div><div class="row"><button class="b k" id="b2cl">とじる</button></div>'); $('#b2cl', m).onclick = function () { m.remove(); }; }
}
function showDice(d) { var e = $('#b2dice'); if (e) { e.textContent = '🎲 ' + d; e.classList.remove('roll'); void e.offsetWidth; e.classList.add('roll'); } sfx('tap'); }
function renderLog() { var e = $('.b2log'); if (e) { e.innerHTML = G.log.slice(-12).map(function (x) { return '<div>' + kt(x) + '</div>'; }).join(''); e.scrollTop = e.scrollHeight; } }
function finish() {
  if (HEADLESS) return; render(); var win = G.winner === 0; sfx(win ? 'win' : 'ng'); try { if (win && YT.confetti) YT.confetti(60); } catch (e) {}
  var m = modal('<h2>' + (win ? '🎉 ' + kt('勝ち') + '！' : '😢 ' + kt('負け')) + '</h2><div class="tx">' + kt(G.why) + '<br>' + G.round + 'ラウンド</div><div class="row"><button class="b g" id="b2again">もう1回</button><button class="b k" id="b2back">ステージを 選ぶ</button></div>');
  $('#b2again', m).onclick = function () { m.remove(); start(ST.n); };
  $('#b2back', m).onclick = function () { m.remove(); close(); open(); };
}

/* ---------- 入口 ---------- */
var CSS = [
'#bd.b2{display:grid;grid-template-columns:1fr minmax(190px,26vw);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"top top" "brd side" "hand side";gap:4px;padding:4px max(6px,env(safe-area-inset-right,0px)) 4px max(6px,env(safe-area-inset-left,0px));overflow:hidden}',
'#bd.b2 .b2top{grid-area:top;display:flex;align-items:center;gap:8px}#bd.b2 .b2top h1{font-size:16px;margin:0;flex:1}',
'#bd.b2 .b2x{width:34px;height:34px;border-radius:50%;border:3px solid #fff;background:#22184a;color:#fff;font-weight:900}',
'#bd.b2 .b2wrap{grid-area:brd;min-height:0;display:grid;place-items:center}',
'#bd.b2 .b2brd{display:grid;gap:3px;height:100%;max-height:100%;max-width:100%;margin:auto}',
'#bd.b2 .b2sq{position:relative;border-radius:8px;background:var(--bg);border:2px solid rgba(255,255,255,.35);overflow:hidden;min-width:0;min-height:0;box-shadow:inset 0 -6px 10px rgba(0,0,0,.25)}',
'#bd.b2 .b2sq.o0{border:3px solid #39d0ff;box-shadow:0 0 8px #39d0ff}#bd.b2 .b2sq.o1{border:3px solid #ff5f7e;box-shadow:0 0 8px #ff5f7e}',
'#bd.b2 .b2sq.pk{outline:3px solid #ffd23f;animation:b2pk .8s infinite alternate}@keyframes b2pk{to{outline-color:#fff}}',
'#bd.b2 .b2sq img{position:absolute;inset:6% 16% 26% 16%;width:68%;height:68%;object-fit:contain}',
'#bd.b2 .b2sq .ic,#bd.b2 .b2sq .el{position:absolute;inset:0;display:grid;place-items:center;font-size:clamp(14px,3.4vmin,26px);opacity:.9}',
'#bd.b2 .b2sq .hp{position:absolute;left:0;right:0;bottom:0;font-size:clamp(8px,1.8vmin,11px);font-weight:900;text-align:center;background:rgba(0,0,0,.55);line-height:1.3}',
'#bd.b2 .b2sq .lv{position:absolute;left:2px;top:0;font-size:9px;color:#ffd23f;text-shadow:0 0 3px #000}#bd.b2 .b2sq .tr{position:absolute;right:1px;top:0;font-size:11px}',
'#bd.b2 .tk{position:absolute;width:28%;aspect-ratio:1;border-radius:50%;border:2px solid #fff;top:4%;z-index:3}#bd.b2 .tk.t0{background:#39d0ff;left:4%}#bd.b2 .tk.t1{background:#ff5f7e;right:4%}',
'#bd.b2 .b2mid{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center;min-height:0}',
'#bd.b2 .b2st{font-weight:900;font-size:clamp(12px,2.6vmin,18px)}#bd.b2 .b2goal{font-size:clamp(10px,2vmin,13px);opacity:.9}',
'#bd.b2 .b2dice{font-size:clamp(18px,5vmin,34px);font-weight:900}#bd.b2 .b2dice.roll{animation:b2r .4s}@keyframes b2r{from{transform:rotate(-30deg) scale(1.4)}}',
'#bd.b2 .b2side{grid-area:side;min-height:0;display:flex;flex-direction:column;gap:4px;overflow-y:auto;overflow-x:hidden;padding-bottom:2px}',
'#bd.b2 .b2pls{display:grid;grid-template-columns:1fr 1fr;gap:4px}#bd.b2 .b2pl{border-radius:10px;padding:3px 6px;font-size:11px;line-height:1.35;background:rgba(255,255,255,.1);border:2px solid transparent}',
'#bd.b2 .b2pl.t0 b{color:#39d0ff}#bd.b2 .b2pl.t1 b{color:#ff7a93}#bd.b2 .b2pl.on{border-color:#ffd23f}',
'#bd.b2 .b2act{display:flex;flex-direction:column;gap:4px;font-size:12px}#bd.b2 .b2act .b{padding:6px 8px;font-size:13px;margin:0}',
'#bd.b2 .b2ph{background:rgba(0,0,0,.3);border-radius:8px;padding:3px 6px;line-height:1.5}#bd.b2 .b2sel{background:rgba(255,255,255,.12);border-radius:8px;padding:4px 6px}',
'#bd.b2 .b2tx,#bdo .b2tx{font-size:12px;line-height:1.7;margin:2px 0}#bd.b2 .b2msg{margin:0;color:#ffd23f;font-weight:900}',
'#bd.b2 .b2log{flex:1 1 auto;min-height:44px;overflow:auto;font-size:11px;line-height:1.5;background:rgba(0,0,0,.25);border-radius:8px;padding:3px 6px}#bd.b2 .b2log div:last-child{color:#ffd23f;font-weight:900}',
'#bd.b2 .b2hand{grid-area:hand;display:flex;gap:4px;overflow-x:auto;overflow-y:hidden;padding:2px 2px 4px}',
'#bd.b2 .b2c{flex:0 0 auto;padding:0;border:3px solid transparent;border-radius:10px;background:none;opacity:.6}#bd.b2 .b2c.ok{opacity:1}#bd.b2 .b2c.sel{border-color:#ffd23f;opacity:1}',
'#bd.b2 rt,#bdo rt{font-size:.55em}#b2toast{position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:70;background:#22184a;color:#fff;border:2px solid #ffd23f;border-radius:12px;padding:8px 14px;text-align:center;font-size:15px}',
'#bdo .b2det{display:flex;gap:10px;align-items:flex-start;text-align:left}#bdo .b2det img{width:90px;height:90px;object-fit:contain}',
'#bdo .b2stg{display:flex;flex-direction:column;gap:6px;margin:6px 0}#bdo .b2stg button{text-align:left;line-height:1.6;font-size:14px}',
// 縦持ち：上に盤面、下に情報（はねる スクロールは なし。手札だけ 横に 動く）
'#bd.b2 .b2rot{display:none;grid-area:rot;font-size:12px;background:#ffd23f;color:#22184a;border-radius:8px;padding:2px 8px;font-weight:900}',
'@media (orientation:portrait){#bd.b2{grid-template-columns:1fr;grid-template-rows:auto auto minmax(0,1fr) auto auto;grid-template-areas:"top" "rot" "brd" "side" "hand"}#bd.b2 .b2side{max-height:36vh}#bd.b2 .b2rot{display:block}}'
].join('');
function css() { if (document.getElementById('b2css')) return; var s = document.createElement('style'); s.id = 'b2css'; s.textContent = CSS; document.head.appendChild(s); }
function landLock(on) { try { var so = screen.orientation; if (!so) return; if (on) { var r = so.lock && so.lock('landscape'); if (r && r.catch) r.catch(function () {}); } else if (so.unlock) so.unlock(); } catch (e) {} }
function close() { GEN++; RES = null; SEL = null; PICKT = null; SELJ = -1; landLock(false); var r = $('#bd.b2'); if (r) r.remove(); document.querySelectorAll('#bdo').forEach(function (x) { x.remove(); }); G = null; }
function open() {
  css();
  var m = modal('<h2>🧪 ' + kt('ヤトラボード２（試作）') + '</h2><p class="note">' + kt('新しい ルールの 試作。ステージごとに マス・ギミック・勝ち方が かわる。コインは いらない（もらえない）。') + '</p>' +
    '<details class="tx" style="font-size:13px;line-height:1.9"><summary style="font-weight:900">📖 ' + kt('ルール') + '</summary>' + [
      '・毎ターン ⚡3。カードを 使うと ⚡が へる（のこりは 次に もちこさない）。',
      '・1ターンに カードは 2枚まで：サイコロの 前に 1枚、止まった マスで 1枚。',
      '・空き地に 止まったら クリーチャーを 置いて 自分の 土地に する。',
      '・相手の 土地に 止まったら クリーチャーで 攻める か、通行料を はらう。',
      '・攻めて 負けても、通行料は 半分で すむ（カードは なくなる）。',
      '・土地と 同じ 属性の クリーチャーは 守るとき 体力+10。土地の レベルが 高いほど 守りも 強い。',
      '・ゴールドは 資産（点数）。通行料と レベルアップに 使う。城を 通ると 周回ボーナス。',
      '・手札は 7枚まで ふえる。デッキは いまの デッキを そのまま 使う。'
    ].map(kt).join('<br>') + '</details>' +
    '<div class="b2stg">' + STAGES.map(function (s) { return '<button class="b g" data-n="' + s.n + '">' + s.icon + ' <b>ステージ' + s.n + '　' + esc(s.name) + '</b>（' + s.sq + 'マス）<br><small>' + kt(s.txt) + '</small></button>'; }).join('') + '</div>' +
    '<div class="row"><button class="b k" id="b2cl">もどる</button></div>');
  $('#b2cl', m).onclick = function () { m.remove(); };
  m.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { m.remove(); start(+b.dataset.n); }; });
}
function start(n) {
  close(); css(); GEN++;
  var st = STAGES[n - 1], mine = myDeck(st);
  newGame(n, mine.ids, npcDeck(st));
  var root = document.createElement('div'); root.id = 'bd'; root.className = 'b2';
  root.innerHTML = '<div class="b2top"><button class="b2x" id="b2x">✕</button><h1>🧪 ' + st.icon + ' ' + esc(st.name) + '</h1></div><div class="b2rot">📱↻ ' + kt('スマホを 横にすると 大きく 使えるよ') + '</div><div class="b2wrap"><div class="b2brd"></div></div><div class="b2side"><div class="b2pls"></div><div class="b2act"></div><div class="b2log"></div></div><div class="b2hand"></div>';
  document.body.appendChild(root); landLock(true);
  $('#b2x').onclick = function () { var m = modal('<div class="tx">ゲームを やめる？</div><div class="row"><button class="b" id="b2y">やめる</button><button class="b k" id="b2n">つづける</button></div>'); $('#b2y', m).onclick = function () { close(); }; $('#b2n', m).onclick = function () { m.remove(); }; };
  log('ゲーム開始！ ' + st.txt + (mine.auto ? '（デッキが 20枚 ない ので、おまかせデッキで あそぶ）' : ''));
  render(); turn();
}
// ロボ どうしの 対戦（tools/board2_sim.js から 使う。画面は 出さない）
async function sim(n) { HEADLESS = true; var st = STAGES[n - 1]; newGame(n, npcDeck(st), npcDeck(st)); G.pl[0].me = false; G.pl[0].name = '先手'; G.pl[1].name = '後手'; await turn(); return { winner: G.winner, round: G.round, why: G.why, battles: G.stats.battles, a0: asset(0), a1: asset(1) }; }
window.YBoard2 = { open: open, start: start, _sim: sim, _v2: v2, _stages: STAGES, _G: function () { return G; } };
})();
