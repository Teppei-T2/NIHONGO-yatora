/* にほんごヤトラ「ヤトラボード２（試作）」v5.53〜（v5.55：効果を まとめずに 1枚ずつ 作り直し）
   設計の柱（yatora-agents/cardgame/PILLARS_draft.md）にそって 作り直した 新しい ボードの 試作。
   ・学習とは 独立した、純粋な カード×ボードゲーム（クイズは 入れない）
   ・ステージごとに マス数・ギミック・勝ち方が かわる（いまは ステージ1〜3）
   ・手札7枚／1ターンに カードは 2枚まで（サイコロの前に1枚＋止まったマスで1枚）
   ・カードを使うのは 毎ターン3つの ⚡エネルギー。ゴールドは 点数（資産）と 通行料・レベルアップだけ
   ・休みは「足止め（次の ターン カード1枚まで）」、手札を すてさせるは「次の 補充が へる」に やわらげる。即勝ちは なし
   ・カードは 減らさない、効果も まとめない：いまの カード（クリーチャー・装備・呪文・土地・罠）を ぜんぶ そのまま 使い、
     1枚ごとの 効果の ちがいを のこす。数字だけ この試作の ルールに あわせる（v2 関数）。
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
'除外':['じょがい','खेलबाट हटाउनु','exile'],'墓地':['ぼち','फ्याँकिएका कार्ड','discard pile'],'呪い':['のろい','श्राप','curse'],'結界':['けっかい','सुरक्षा घेरा','barrier'],
'足止め':['あしどめ','रोकिनु','hold'],'補充':['ほじゅう','थप्नु','refill'],'種':['たね','बीउ','seed'],'爆弾':['ばくだん','बम','bomb'],'保険':['ほけん','बीमा','insurance'],
'強風':['きょうふう','तेज हावा','strong wind'],'日照り':['ひでり','खडेरी','drought'],'向かい風':['むかいかぜ','उल्टो हावा','headwind'],'脱出':['だっしゅつ','भाग्नु','escape'],
'交換':['こうかん','साट्नु','swap'],'格闘':['かくとう','कुस्ती','fight'],'位置':['いち','स्थान','position'],'予約札':['よやくふだ','आरक्षण कार्ड','reserve tag'],'姉妹都市':['しまいとし','भगिनी सहर','sister city'],
'戦闘':['せんとう','लडाइँ','battle'],'能力':['のうりょく','क्षमता','ability'],'値段':['ねだん','मूल्य','price'],'占い':['うらない','भविष्य हेर्ने','fortune'],'地震':['じしん','भूकम्प','earthquake'],
'時限':['じげん','समय सीमा','timer'],'通せんぼ':['とおせんぼ','बाटो छेक्नु','block'],'言霊':['ことだま','शब्दको शक्ति','word spirit'],'供養':['くよう','श्रद्धाञ्जलि','memorial'],
'親和':['しんわ','मेल','affinity'],'召集':['しょうしゅう','बोलाउने','convoke'],'探査':['たんさ','खोज','delve'],'成長':['せいちょう','बढ्ने','growth'],'偵察':['ていさつ','जासुसी','scout'],
'形見':['かたみ','सम्झना','keepsake'],'果敢':['かかん','साहसी','prowess'],'突風':['とっぷう','हुरी','gust'],'絆魂':['はんこん','जीवन बन्धन','lifelink'],'遺言':['ゆいごん','अन्तिम इच्छा','last will'],
'呪い返し':['のろいがえし','श्राप फर्काउने','curse return'],'盗人':['ぬすびと','चोर','thief'],'地鳴り':['じなり','भुइँचालो','rumble'],'墓守':['はかもり','चिहान रक्षक','grave keeper'],'呪いよけ':['のろいよけ','श्राप रोक्ने','curse ward'],
'回復力':['かいふくりょく','निको हुने शक्ति','recovery'],'装備やぶり':['そうびやぶり','उपकरण तोड्ने','gear break'],'能力封じ':['のうりょくふうじ','क्षमता बन्द','ability seal'],'報酬':['ほうしゅう','इनाम','reward'],
'衰弱':['すいじゃく','कमजोरी','weakness'],'腐敗':['ふはい','कुहिनु','rot'],'貧乏':['びんぼう','गरिबी','poverty'],'不況':['ふきょう','मन्दी','recession'],'封印':['ふういん','बन्द','seal'],'鈍足':['どんそく','ढिलो','slow'],'重税':['じゅうぜい','भारी कर','heavy tax'],'繁栄':['はんえい','समृद्धि','prosperity'],
'守るとき':['まもるとき','रक्षा गर्दा','when defending'],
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
 { n: 1, name: 'はじまりの草原', icon: '🌾', sq: 16, w: 6, h: 4, gim: '', win: 'asset', goal: 700, npcR: ['N'],
   txt: 'ギミックなし。資産 700ゴールドで 城に 着いたら 勝ち。' },
 { n: 2, name: '市場の町', icon: '🏪', sq: 20, w: 7, h: 5, gim: 'gate', gates: [5, 15], win: 'asset', goal: 800, npcR: ['N', 'R'],
   txt: '関所が 2つ。両方 通ってから 城に 着くと 周回ボーナス 120。資産 800ゴールドで 城に 着いたら 勝ち。' },
 { n: 3, name: '川の里', icon: '🌧', sq: 20, w: 7, h: 5, gim: 'weather', win: 'lands', goal: 7, npcR: ['N', 'R', 'SR'],
   txt: '天気が 3ラウンドごとに かわる。晴れは 火が 強い、雨は 水が 強い。自分の 土地を 7つ 同時に 持ったら 勝ち。' }
];
var ELS = ['火', '水', '地', '風'];
var ELC = { '火': '#ff5a36', '水': '#2f8bff', '地': '#b07a2a', '風': '#1fbf6b', '無': '#8a86a8' };
var ELI = { '火': '🔥', '水': '💧', '地': '🌱', '風': '🌪', '無': '⚪' };
var KOMI = 30, START_G = 200, LAP = 80, LAP_GATE = 120, ENERGY = 3, HANDN = 7, MAXCARDS = 2, ROUNDCAP = 30;
var TOLL = [0, 20, 50, 110], VAL = [0, 30, 110, 270], LVUP = [0, 80, 160, 0];

/* ---------- カードの 読みかえ（いまの カードを そのまま 使う。効果は 1枚ずつ ちがう まま） ----------
   柱7：効果を まとめて へらさない。カードの 数だけ 個性が ある（オーナーの ことば「ダイバーシティが カードゲームでは 重要」）。
   数字だけ この試作の 経済に あわせる：ゴールドは だいたい 半分（gs）、費用は ⚡1〜3（eCost）。 */
var KS = ['先制', '飛行', '貫通', '守護', '反撃', '収入', '再生', '突撃', '毒', '吸血', '二段攻撃', '接死', '番人', '強打', '武士道', '群れ', '道連れ', '巨人殺し', '怒り', '遺産', '防御型', '先駆け', '盾割り', '鉄壁', '到達', '孤高', '吸収', '破壊不能', '看板', '側面攻撃', '夜行性', '火よけ', '水よけ', '風よけ', '地よけ', '呪文無効', '雷撃', '癒し手', '商売', '知恵', '探索',
  '呪いよけ', '成長', '召集', '親和', '偵察', '形見', '果敢', '突風', '絆魂', '遺言', '呪い返し', '盗人', '地鳴り', '墓守', '回復力', '装備やぶり', '能力封じ'];
var KD = {
 '先制': '戦闘で 先に 攻撃する', '飛行': '攻めるとき、相手の 先制と 土地の 守りを うけない', '貫通': '攻めるとき、相手の 土地の 守りを うけない',
 '守護': '戦闘で 最初の ダメージを 1回だけ 0にする', '反撃': '守るとき 攻撃×1.5', '収入': '城を 通るたびに +30ゴールド', '再生': '自分の ターンの はじめに 体力+20',
 '突撃': '攻めて 勝ったら、あまった ダメージ分の ゴールドを 相手から もらう（50まで）', '毒': 'ダメージを 与えて 相手が 生きのこったら さらに 20', '吸血': '与えた ダメージの 半分 回復',
 '二段攻撃': '2回 攻撃する', '接死': 'ダメージを 1でも 与えたら 倒す', '番人': '守るとき 攻撃+20', '強打': '攻めるとき 攻撃×1.5', '武士道': '戦闘で 攻撃+10・体力+10',
 '群れ': '同じ 属性の 自分の 土地1つにつき 攻撃+10（30まで）', '道連れ': '倒されたら 相手も 倒す', '巨人殺し': '体力60以上の 相手に 攻撃+30', '怒り': '体力が へっていたら 攻撃+20',
 '遺産': '倒されたら 持ち主が +60ゴールド', '防御型': '攻められない（守る 専用）', '先駆け': '攻めるとき 先制', '盾割り': '相手の 守護を むしする', '鉄壁': '攻めるとき 相手の 先制を うけない',
 '到達': '守るとき 相手の 飛行を むしする', '看板': 'この 土地の 通行料が 1.5倍', '側面攻撃': '攻めるとき 相手の 攻撃−10', '夜行性': '2・4・6…ラウンドは 攻撃+20',
 '火よけ': '火の クリーチャーから ダメージを うけない', '水よけ': '水の クリーチャーから ダメージを うけない', '風よけ': '風の クリーチャーから ダメージを うけない', '地よけ': '地の クリーチャーから ダメージを うけない',
 '呪文無効': '呪文の ダメージを うけない', '雷撃': '置いたとき、相手の クリーチャー1体に 20ダメージ', '癒し手': '置いたとき、自分の クリーチャー 全部 全回復', '商売': '置いたとき ゴールド+30', '知恵': '置いたとき 山札から 1枚 引く', '探索': '置いたとき 山札から 1枚 引く', '孤高': '自分の 土地が 2つ以下なら 攻撃+20・体力+20', '吸収': 'うける ダメージを 毎回 10へらす', '破壊不能': '体力が 0になっても 1回だけ 体力1で のこる',
 '呪いよけ': '衰弱・腐敗・もろさ の 呪いを うけない', '成長': '自分が 城を 通るたびに、守るときの 攻撃+10（+30まで）', '召集': '自分の クリーチャーが 3体以上なら ⚡−1', '親和': '自分の 土地が 3つ以上なら ⚡−1',
 '偵察': '置いたとき、相手の 山札の 上2枚を 相手の 墓地へ', '形見': '倒れたとき、持ち主の 次の 手札の 補充が 1枚 多くなる', '果敢': 'この ターン 呪文を 使っていたら、攻めるとき 攻撃+20', '突風': '置いたとき、相手を 2マス 戻す',
 '絆魂': '与えた ダメージの 半分 持ち主の ゴールドが ふえる', '遺言': '倒れたとき、次の 持ち主の ターンに ゴールド+30', '呪い返し': '倒れたとき、相手の 次の 手札の 補充が 1枚 へる', '盗人': '置いたとき、相手の 次の 手札の 補充が 1枚 へる',
 '地鳴り': '置いたとき、相手の 土地1つの レベル−1（最低1）', '墓守': '置いたとき、自分の 墓地の カードを 1枚 手札に もどす',
 '回復力': '戦闘で 生きのこったら 体力+30', '装備やぶり': '戦闘中、相手の 装備（攻撃・体力・能力）を なくす', '能力封じ': '戦闘中、相手の 能力を ぜんぶ なくす'
};
function eCost(c) { c = c || 0; return c <= 30 ? 1 : c <= 60 ? 2 : 3; }
function gs(x) { return Math.max(10, Math.round((x || 0) / 20) * 10); } // むかしの ゴールド → この試作（だいたい 半分）
var EQAB = { first: '先制', pierce: '貫通', counter: '反撃', shield: '守護', regen: '回復力', poison: '毒', drain: '吸血', giant: '巨人殺し', guard: '番人', absorb: '吸収', ind: '破壊不能', reach: '到達', shatter: '盾割り', ds: '二段攻撃', flank: '側面攻撃', pFire: '火よけ', pWater: '水よけ', life: '絆魂', nullEq: '装備やぶり', nullAb: '能力封じ' };
var CN = { cFrail: ['もろさ', 'クリーチャーは 守るとき 体力−10'], cWeak: ['衰弱', 'クリーチャーは 戦闘で 攻撃−10'], cRot: ['腐敗', 'クリーチャー 全部が ターンの おわりに 体力−10'], cLap: ['貧乏', '周回ボーナスが 半分'],
  cPoor: ['不況', '土地の 通行料が 半分'], cSeal: ['封印', '呪文を 使えない'], cSlow: ['鈍足', 'サイコロの 目が 1〜3'], cTax: ['重税', '呪文の ⚡+1'], bToll: ['繁栄', '自分の 土地の 通行料が 1.5倍'] };
var COSTK = ['affin', 'convoke', 'delve', 'discCost', 'esc'];
// 対象を 選ぶ 効果（1枚に 1つまで）
var TGK = { dmg: ['oppCrS'], drainS: ['oppCrS'], soulBolt: ['oppCrS'], bomb: ['oppCrS'], kill: ['oppCr'], exile: ['oppCr'], bounce: ['oppCr'], raze: ['oppLandRaze'], tollCut: ['oppLand'], unprot: ['oppProt'],
  heal1: ['ownCr'], sac: ['ownCr'], fight: ['ownCr', 'oppCr'], swapL: ['ownCr', 'oppCr'], token: ['empty'], seed: ['empty'], rsv: ['empty'], reanim: ['empty'], blk: ['sq'], warp: ['sq', 'sq'], sis: ['ownLand', 'ownLand'] };
function sent(t, k, v) { // 1つの 効果の 文
  if (CN[k]) return k === 'bToll' ? '😈 呪い「' + CN[k][0] + '」を 自分に かける：' + CN[k][1] + '（相手の ' + v + 'ターン）' : (t === 't' ? '😈 呪い「' + CN[k][0] + '」：' + CN[k][1] + '（' + v + 'ターン）' : '😈 呪い「' + CN[k][0] + '」を 相手に かける：' + CN[k][1] + '（相手の ' + v + 'ターン）。呪いは 1人1つ、新しい 呪いで 上書き');
  switch (k) {
  case 'affin': return '親和：自分の 土地が 3つ以上なら ⚡−1';
  case 'convoke': return '召集：自分の クリーチャーが 3体以上なら ⚡−1';
  case 'delve': return '探査：墓地が 3枚以上なら ⚡−1（使ったら 墓地の 3枚を 除外）';
  case 'discCost': return '使うとき、手札を ' + v + '枚 選んで 墓地へ';
  case 'esc': return '⚰ 脱出：墓地に あるとき、墓地の ほかの カード3枚を 除外すると もう1回 使える（使ったら 除外）';
  case 'kill': return '相手の クリーチャー1体を 倒す。土地は 空き地に なる';
  case 'exile': return '相手の クリーチャー1体を 除外する（もう もどらない）。かわりに 相手は その クリーチャーの 値段の 半分の ゴールドを もらう';
  case 'bounce': return '相手の クリーチャー1体を 持ち主の 手札に もどす。土地は 空き地に なる';
  case 'dmg': return '相手の クリーチャー1体に ' + v + 'ダメージ';
  case 'drainS': return '相手の クリーチャー1体に ' + v + 'ダメージ。ゴールド +' + gs(v);
  case 'soulBolt': return '自分の 墓地の クリーチャー1体を 除外して、その 攻撃の ぶん 相手の クリーチャー1体に ダメージ';
  case 'fight': return '自分の クリーチャー1体と 相手の クリーチャー1体が、攻撃の ぶん ダメージを 与えあう（格闘）';
  case 'swapL': return '自分の クリーチャー1体と 相手の クリーチャー1体を 入れかえる（土地は そのまま）';
  case 'raze': return '相手の レベル2以下の 土地1つを 空き地に もどす';
  case 'dmgAll': return '相手の クリーチャー 全部に ' + v + 'ダメージ（結界の 土地は のぞく）';
  case 'sweep': return '攻撃' + v + '以上の クリーチャーを 全部 倒す（自分のも。結界の 土地は のぞく）';
  case 'quake': return '🌋 地震：2人の 土地 全部の レベル−1（最低1）';
  case 'heal': return '自分の クリーチャー 全部を 全回復';
  case 'heal1': return '自分の クリーチャー1体を 全回復';
  case 'sac': return '自分の クリーチャー1体を 墓地へ 送り、その 値段の 半分の ゴールドを もらう（売る）';
  case 'goldLand': return '自分の 土地1つにつき ゴールド +' + v;
  case 'steal': return t === 't' ? '相手から ' + v + 'ゴールド うばう' : '相手の ゴールドの ' + v + '%を うばう';
  case 'gN': return '⏳ 次の 自分の ターンの はじめに ゴールド +' + v;
  case 'kuyouG': return '🙏 供養：自分の 墓地を 全部 除外する。1枚につき 次の ターンに ゴールド +5（墓地3枚 以上で 使える）';
  case 'koto': return '🗣 言霊：サイコロを ふる。4〜6なら ゴールド +40と 1枚 引く、1〜3なら ゴールド +20';
  case 'hup': case 'hand1': return '🍙 次の 自分の ターン、手札を ' + v + '枚 多く 補充する';
  case 'cycle': return '🍵 手札を ' + v + '枚まで 選んで 墓地へ。同じ 枚数 引く';
  case 'wheel': return '手札を 全部 墓地へ。同じ 枚数 引く';
  case 'scry': return '🔮 占い' + v + '：山札の 上' + v + '枚を 見て、それぞれ 残すか 墓地へ';
  case 'tutorC': return '山札から クリーチャーを 1枚 選んで 手札に 入れる';
  case 'tutorL': return '山札から 土地の カードを 1枚 選んで 手札に 入れる';
  case 'tutorS': return '山札から 呪文を 1枚 選んで 手札に 入れる';
  case 'regrow': return '自分の 墓地の カードを 1枚 選んで 手札に もどす';
  case 'reclaim': return '自分の 墓地の カードを ' + v + '枚まで 選んで 山札の 一番上に もどす';
  case 'recycle': return '自分の 墓地の カードを 全部 山札に もどして まぜる';
  case 'mill': return '相手の 山札の 上' + v + '枚を 相手の 墓地へ';
  case 'exG': return '相手の 墓地の カードを ' + v + '枚 除外する';
  case 'disc': return '相手の 次の 手札の 補充が ' + v + '枚 へる';
  case 'discPick': return '相手の 手札を 見て、1枚 選んで 相手の 山札の 一番下に もどす';
  case 'discC': return '相手の 手札の クリーチャー1枚を 相手の 山札の 一番下に もどす';
  case 'stealH': return '相手の 手札を 1枚（ランダム） もらう';
  case 'swapH': return '📒 交換日記：自分の 手札1枚（選ぶ）と 相手の 手札1枚（ランダム）を 交換する';
  case 'back': return '相手を ' + v + 'マス 戻す';
  case 'castle': return '相手を 城へ 送り返す（関所も リセット、周回ボーナスは なし）';
  case 'rest': case 'restS': return '足止め：相手は 次の ターン、カードを 1枚しか 使えない';
  case 'tollx2': return '相手は この 土地の 通行料を 2倍 はらう';
  case 'lvUp': return 'この 土地の レベル+1';
  case 'hw': return '🍃 向かい風：相手の 次の 移動を 逆向きに する（城は 数えない）。強風なら 2マス 多く もどる';
  case 'mv': return 'この ターンの 移動は サイコロを ふらずに ' + String(v).replace('-', '〜') + 'から 好きな 目を 選ぶ';
  case 'swapPos': return '自分と 相手の 位置を 入れかえる';
  case 'fpay': return '👣 足あとの 代金：この ターン、通りすぎた 相手の 土地1つにつき、レベル×10ゴールドを 相手から もらう';
  case 'freeToll': return '次に 相手の 土地に 止まったとき、通行料が 0';
  case 'toll2': return '次に もらう 通行料が 2倍';
  case 'tollCut': return '相手の 土地1つの 通行料を ずっと −' + v + '%';
  case 'lvAll': return '自分の レベル1の 土地 全部を レベル2に する';
  case 'gates': return '関所を 2つとも 通ったことに する（関所の ある ステージだけ）';
  case 'token': return '空き地1つに「こうし」（攻撃10・体力20）を 置いて 自分の 土地に する';
  case 'seed': return '🌱 種まき：空き地に 種を 置く。自分が 城を 2回 通ったとき 空き地の ままなら「こうし」が 生まれて 自分の 土地に なる';
  case 'rsv': return '📛 予約札：空き地1つに 置く。3ラウンド、相手は そこに クリーチャーを 置けない';
  case 'reanim': return '自分の 墓地の クリーチャー1体を 空き地に よみがえらせる';
  case 'blk': return '🚧 通せんぼ：マス1つに 置く。相手が そこを 通ると そこで 止まる（1回で 消える）';
  case 'warp': return '🌀 ワープ穴：2つの マスを つなぐ。だれでも 片方に 止まると もう片方へ 飛ぶ（3ラウンド）';
  case 'bomb': return '💣 時限爆弾：相手の クリーチャーが いる 土地に 置く。相手の ターンが 3回 おわると、そこの クリーチャーに 50ダメージ';
  case 'sis': return '🔗 姉妹都市：自分の 土地2つを むすぶ。片方で 通行料が 入ると、もう片方の 通行料の 半分も 入る';
  case 'ins': return '🛡 保険：次に 自分の 土地を 失ったとき、その 価値の 半分を もらう';
  case 'unprot': return '相手の 土地1つの 結界を 外す';
  case 'wx': return { sun: '☀ 日照り（3ラウンド）：火の クリーチャー 攻撃+20、水は −10。火の 土地の 通行料 1.5倍、水は 半分。種は 育たない。時限爆弾が 早く 爆発する', rain: '🌧 雨（3ラウンド）：水の クリーチャー 攻撃+20、火は −10。水の 土地の 通行料 1.5倍、火は 半分。種が 早く 育つ', wind: '🌪 強風（3ラウンド）：風の クリーチャー 攻撃+20。飛行の クリーチャーは 先制を 得る。向かい風が 強くなる' }[v] || '天気が かわる';
  // 土地カード
  case 'lv': return 'レベル+' + v + '（3まで）';
  case 'setEl': return '属性を ' + v + 'に かえる';
  case 'hb': return 'その 土地を 守る クリーチャーは ずっと 体力+' + v;
  case 'sb': return 'その 土地を 守る クリーチャーは ずっと 攻撃+' + v;
  case 'toll': return '通行料 ずっと +' + v + '%';
  case 'inc': return '自分が 城を 通るたび ゴールド +' + v;
  case 'prot': return '結界を はる（相手の 呪文の 対象に ならない）';
  case 'gold': return 'ゴールド +' + v;
  case 'hp20': return 'その 土地の クリーチャー 体力+' + v;
  }
  return '';
}
var V2C = {};
function v2(id) {
  if (V2C[id]) return V2C[id];
  var d = DEFS()[id]; if (!d) return null;
  var f = d.fx || {}, r = { id: id, d: d, t: d.t, name: d.name, cost: eCost(d.cost), ab: [], fx: {} };
  if (d.t === 'c') { r.st = d.st || 0; r.hp = d.hp || 10; r.el = d.el || '無'; r.ab = (d.ab || []).slice(); r.txt = ''; }
  else if (d.t === 'e') {
    r.st = f.st || 0; r.hp = f.hp || 0; r.rew = f.gold ? gs(f.gold) : 0;
    for (var k in EQAB) if (f[k]) r.ab.push(EQAB[k]);
    if (!r.st && !r.hp && !r.ab.length && !r.rew) { r.st = 10; r.hp = 10; }
    r.txt = '自分の クリーチャー1体に つける（サイコロの 前なら、次に 出す クリーチャーにも つけられる）：' + [r.st && '攻撃+' + r.st, r.hp && '体力+' + r.hp].filter(Boolean).join('・') + (r.st || r.hp ? '。' : '') +
      r.ab.map(function (a) { return '\n' + a + '：' + KD[a] + '。'; }).join('') + (r.rew ? '\n戦闘で 生きのこったら ゴールド +' + r.rew + '。' : '');
  }
  else if (d.t === 'l') {
    var lf = {}; Object.keys(f).forEach(function (k) { var v = f[k]; lf[k] = (k === 'gold' || k === 'inc') ? gs(v) : v; });
    if (lf.hand1) { lf.hup = (lf.hup || 0) + 1; delete lf.hand1; }
    if (!Object.keys(lf).length) lf.lv = 1;
    r.fx = lf; r.lv = lf.lv || 0; r.setEl = lf.setEl || '';
    r.txt = '自分の 土地1つ：' + Object.keys(lf).map(function (k) { return k === 'scry' ? sent('s', 'scry', lf[k]) : k === 'heal' ? 'その 土地の クリーチャーを 全回復' : sent('l', k, lf[k]); }).filter(Boolean).join('。') + '。';
  }
  else if (d.t === 's' || d.t === 't') {
    var sf = {}; Object.keys(f).forEach(function (k) {
      var v = f[k];
      if (k === 'gN' || k === 'goldLand' || (k === 'steal' && d.t === 't')) v = gs(v);
      sf[k] = v;
    });
    r.fx = sf;
    if (d.t === 's') for (var tk in TGK) if (sf[tk]) { r.tgKey = tk; r.tg = TGK[tk]; break; }
    var parts = Object.keys(sf).sort(function (a, b) { return (COSTK.indexOf(a) >= 0 ? 0 : 1) - (COSTK.indexOf(b) >= 0 ? 0 : 1); }).map(function (k) { return sent(d.t, k, sf[k]); }).filter(Boolean);
    if (!parts.length) { sf.hup = 1; parts = [sent('s', 'hup', 1)]; }
    r.txt = (d.t === 't' ? '自分の 土地に しかける。相手が 止まったら：\n' : '') + parts.join('。\n') + '。';
  } else return null;
  return (V2C[id] = r);
}
function abList(c) { return (c.ab || []).filter(function (a) { return KS.indexOf(a) >= 0; }); }
function has(cr, a) { return !!(cr && cr.ab && cr.ab.indexOf(a) >= 0); }
function cardText(c) {
  if (c.t !== 'c') return c.txt;
  var ok = abList(c), ng = (c.ab || []).filter(function (a) { return KS.indexOf(a) < 0; });
  var s = ok.map(function (a) { return a + '：' + KD[a] + '。'; }).join('\n');
  if (ng.length) s += (s ? '\n' : '') + '（' + ng.join('・') + 'は 試作では まだ 効かない）';
  if (c.rew) s += (s ? '\n' : '') + '戦闘で 生きのこったら ゴールド +' + c.rew + '。';
  return s || 'とくべつな 効果は ない。';
}
var TYN = { c: 'クリーチャー', e: '装備', l: '土地', s: '呪文', t: '罠' };

/* ---------- ゲームの じょうたい ---------- */
var G = null, ST = null;
var TOK = { id: 'tok_yak', t: 'c', cost: 0, name: 'こうし', el: '地', st: 10, hp: 20, ab: [], rare: 'N', img: '1f404' };
function npcDeck(st) {
  var D = DEFS(), ids = Object.keys(D).filter(function (id) { var d = D[id]; return !d.u && !d.masc && !d.tok && id !== 'tama' && d.t !== 'o' && st.npcR.indexOf(d.rare) >= 0 && v2(id); });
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
  if (!DEFS().tok_yak) DEFS().tok_yak = TOK;
  var sq = []; for (var i = 0; i < ST.sq; i++) {
    var s = { i: i, k: 'land', el: ELS[Math.floor((i - 1) / 2) % 4], own: -1, cr: null, lv: 0, trap: null, hb: 0, sb: 0, tollUp: 0, tollCut: 0, inc: 0, prot: false, sis: -1, bomb: null, seed: null, rsv: null, blk: null, warp: null };
    if (i === 0) s.k = 'castle';
    if (ST.gates && ST.gates.indexOf(i) >= 0) s.k = 'gate';
    sq.push(s);
  }
  function pl(k, name, deck, me) { return { k: k, name: name, me: me, pos: 0, gold: START_G, deck: shuffle(deck.slice()), hand: [], disc: [], en: ENERGY, used: 0, cap: MAXCARDS, gates: {}, mv: '', hupN: 0, discN: 0, capNext: 0, gNext: 0, curse: null, hw: false, freeToll: false, toll2: false, fpay: false, ins: false, spellUsed: false, nextEq: [] }; }
  G = { st: ST, sq: sq, pl: [pl(0, 'あなた', deckA, true), pl(1, 'ロボ', deckB, false)], turn: 0, round: 1, over: false, winner: -1, log: [], phase: 'pre', weather: '晴れ', wx: null, tollMul: 1, stats: { battles: 0, spells: 0, used: {} } };
  G.pl[1].gold += KOMI; // 後手は 少し 多く もつ（先手が 先に 城に 着くぶん）
  if (HEADLESS) G.pl[0].me = false;
  G.pl.forEach(function (p) { refill(p); });
  return G;
}
function draw1(p) { if (!p.deck.length) { p.deck = shuffle(p.disc); p.disc = []; } if (p.deck.length) { p.hand.push(p.deck.pop()); return true; } return false; }
function refill(p) { var n = Math.max(3, Math.min(9, HANDN + p.hupN - p.discN)); p.hupN = 0; p.discN = 0; while (p.hand.length < n && (p.deck.length || p.disc.length)) draw1(p); }
var LOGMAX = 60;
function log(s) { G.log.push(s); if (G.log.length > LOGMAX) G.log.shift(); if (!HEADLESS) renderLog(); }
function lands(k) { return G.sq.filter(function (s) { return s.k === 'land' && s.own === k; }); }
function crs(k) { return lands(k).filter(function (s) { return s.cr; }); }
function empties() { return G.sq.filter(function (s) { return s.k === 'land' && s.own < 0; }); }
function asset(k) { return G.pl[k].gold + lands(k).reduce(function (a, s) { return a + VAL[s.lv]; }, 0); }
function opp(p) { return G.pl[1 - p.k]; }
function cursed(q, k) { return !!(q && q.curse && q.curse.k === k); }
function wxNow() { if (G.wx && G.round <= G.wx.r) return G.wx.k; return ST.gim === 'weather' ? G.weather : ''; }
function wxSt(el) { var w = wxNow(); if (w === '晴れ') return el === '火' ? 20 : el === '水' ? -10 : 0; if (w === '雨') return el === '水' ? 20 : el === '火' ? -10 : 0; if (w === '強風') return el === '風' ? 20 : 0; return 0; }
function costOf(p, c) {
  var n = c.cost, f = c.fx || {};
  if ((f.affin || has(c, '親和')) && lands(p.k).length >= 3) n--;
  if ((f.convoke || has(c, '召集')) && crs(p.k).length >= 3) n--;
  if (f.delve && p.disc.length >= 3) n--;
  if (c.t === 's' && cursed(p, 'cTax')) n++;
  return Math.max(0, n);
}
function tollAt(s) {
  if (!s || s.k !== 'land' || s.own < 0 || !s.cr) return 0;
  var t = TOLL[s.lv], ow = G.pl[s.own], w = wxNow();
  t = t * (1 + s.tollUp / 100) * (1 - Math.min(90, s.tollCut) / 100);
  if (has(s.cr, '看板')) t *= 1.5;
  if (cursed(ow, 'bToll')) t *= 1.5;
  if (cursed(ow, 'cPoor')) t *= 0.5;
  if ((w === '晴れ' && s.el === '火') || (w === '雨' && s.el === '水')) t *= 1.5;
  if ((w === '晴れ' && s.el === '水') || (w === '雨' && s.el === '火')) t *= 0.5;
  return Math.round(t);
}

/* ---------- 戦闘 ---------- */
function mkCr(id, eqs) { // クリーチャーを 場に 出す 形に（装備は べつに 数える）
  var c = v2(id), cr = { id: id, name: c.name, st: c.st, hp: c.hp, max: c.hp, el: c.el, ab: c.ab.slice(), base: c.ab.slice(), eq: { st: 0, hp: 0 }, rew: 0, grow: 0 };
  (eqs || []).forEach(function (e) { addEq(cr, v2(e)); });
  return cr;
}
function addEq(cr, e) { cr.st += e.st; cr.hp += e.hp; cr.max += e.hp; cr.eq.st += e.st; cr.eq.hp += e.hp; cr.rew += e.rew || 0; e.ab.forEach(function (a) { if (!has(cr, a)) cr.ab = cr.ab.concat([a]); }); }
function effOf(cr, other) { // 戦闘での すがた（相手の 装備やぶり・能力封じ を 入れる）
  var e = { st: cr.st, hp: cr.hp, max: cr.max, el: cr.el, ab: (cr.ab || []).slice(), rew: cr.rew || 0, grow: cr.grow || 0 };
  if (has(other, '装備やぶり') && cr.eq && (cr.eq.st || cr.eq.hp || cr.ab.length > (cr.base || []).length || cr.rew)) {
    e.st = Math.max(0, e.st - cr.eq.st); e.hp = Math.max(1, e.hp - cr.eq.hp); e.max = Math.max(1, e.max - cr.eq.hp); e.rew = 0;
    e.ab = e.ab.filter(function (a) { return (cr.base || []).indexOf(a) >= 0; }); e.eqOff = 1;
  }
  if (has(other, '能力封じ')) { e.ab = []; e.abOff = 1; }
  return e;
}
// atk: 攻める クリーチャー（mkCr の 形）、s: 守る 土地。結果だけ 計算（ゲームは かえない）
function battle(atk, s, attacker) {
  var def = s.cr, dOwner = G.pl[s.own], a = effOf(atk, def), d = effOf(def, atk);
  var fly = has(a, '飛行') && !has(d, '到達'), ignoreLand = fly || has(a, '貫通');
  var aHp0 = a.hp, dHp0 = d.hp + (ignoreLand ? 0 : (s.el === d.el ? 10 : 0) + (s.lv - 1) * 10 + (s.hb || 0));
  var aHp = aHp0, dHp = dHp0;
  var ownN = lands(attacker.k).length, defOwn = lands(s.own).length;
  var aSt = a.st + wxSt(a.el), dSt = d.st + wxSt(d.el) + (ignoreLand ? 0 : (s.sb || 0)) + Math.min(30, 10 * d.grow * (has(d, '成長') ? 1 : 0));
  if (has(a, '強打')) aSt = Math.round(aSt * 1.5);
  if (has(a, '果敢') && attacker.spellUsed) aSt += 20;
  if (has(a, '武士道')) { aSt += 10; aHp += 10; } if (has(d, '武士道')) { dSt += 10; dHp += 10; }
  if (has(d, '番人')) dSt += 20; if (has(d, '反撃')) dSt = Math.round(dSt * 1.5);
  if (has(a, '群れ')) aSt += Math.min(30, 10 * lands(attacker.k).filter(function (x) { return x.cr && x.cr.el === a.el; }).length);
  if (has(d, '群れ')) dSt += Math.min(30, 10 * lands(s.own).filter(function (x) { return x.cr && x.cr.el === d.el; }).length);
  if (has(a, '巨人殺し') && dHp >= 60) aSt += 30; if (has(d, '巨人殺し') && aHp >= 60) dSt += 30;
  if (has(d, '怒り') && def.hp < def.max) dSt += 20; if (has(a, '怒り') && atk.hp < atk.max) aSt += 20;
  if (has(a, '側面攻撃')) dSt -= 10; if (G.round % 2 === 0) { if (has(a, '夜行性')) aSt += 20; if (has(d, '夜行性')) dSt += 20; }
  if (has(a, '孤高') && ownN <= 2) { aSt += 20; aHp += 20; } if (has(d, '孤高') && defOwn <= 2) { dSt += 20; dHp += 20; }
  if (cursed(attacker, 'cWeak') && !has(atk, '呪いよけ')) aSt -= 10;
  if (cursed(dOwner, 'cWeak') && !has(def, '呪いよけ')) dSt -= 10;
  if (cursed(dOwner, 'cFrail') && !has(def, '呪いよけ')) dHp -= 10;
  dHp = Math.max(1, dHp);
  aSt = Math.max(0, aSt); dSt = Math.max(0, dSt);
  var wFirst = wxNow() === '強風';
  var aF = has(a, '先制') || has(a, '先駆け') || (wFirst && has(a, '飛行')), dF = has(d, '先制') || (wFirst && has(d, '飛行'));
  var aFirst = !(dF && !aF && !fly && !has(a, '鉄壁'));
  var st = { a: { hp: aHp, sh: has(a, '守護'), ind: has(a, '破壊不能'), dealt: 0 }, d: { hp: dHp, sh: has(d, '守護'), ind: has(d, '破壊不能'), dealt: 0 } };
  function hit(from, to, power, isA) {
    var fab = isA ? a.ab : d.ab, tab = isA ? d.ab : a.ab, fel = isA ? a.el : d.el, times = fab.indexOf('二段攻撃') >= 0 ? 2 : 1;
    for (var i = 0; i < times && to.hp > 0; i++) {
      var dmg = power; if (tab.indexOf(fel + 'よけ') >= 0) dmg = 0; if (to.sh && fab.indexOf('盾割り') < 0) { to.sh = false; dmg = 0; }
      if (tab.indexOf('吸収') >= 0) dmg = Math.max(0, dmg - 10);
      if (dmg > 0 && fab.indexOf('接死') >= 0) dmg = Math.max(dmg, to.hp);
      to.hp -= dmg; from.dealt += Math.max(0, dmg);
      if (to.hp <= 0 && to.ind) { to.ind = false; to.hp = 1; }
      if (fab.indexOf('吸血') >= 0 && dmg > 0) from.hp += Math.floor(dmg / 2);
    }
    if (from.dealt > 0 && to.hp > 0 && fab.indexOf('毒') >= 0) { to.hp -= 20; from.dealt += 20; if (to.hp <= 0 && to.ind) { to.ind = false; to.hp = 1; } }
  }
  var over = 0;
  if (aFirst) { hit(st.a, st.d, aSt, true); over = -st.d.hp; if (st.d.hp > 0) hit(st.d, st.a, dSt, false); }
  else { hit(st.d, st.a, dSt, false); if (st.a.hp > 0) { hit(st.a, st.d, aSt, true); over = -st.d.hp; } }
  var win = st.d.hp <= 0 && st.a.hp > 0;
  // 戦闘が おわったら 土地や 武士道の ぶんを もどす（装備やぶりで 消えた 体力も もどる）
  var aReal = st.a.hp - (aHp - atk.hp), dReal = st.d.hp - (dHp - def.hp);
  return { win: win, aDead: st.a.hp <= 0, dDead: st.d.hp <= 0, aHp: Math.max(1, Math.min(atk.max, aReal)), dHp: Math.max(1, Math.min(def.max, dReal)), over: Math.max(0, over), aSt: aSt, dSt: dSt, dHpFull: dHp,
    aDealt: st.a.dealt, dDealt: st.d.dealt, aAb: a.ab, dAb: d.ab, aRew: a.rew, dRew: d.rew };
}

/* ---------- 対象えらび ---------- */
function cand(p, kind, picks, c) {
  var o = opp(p), key = c && c.tgKey;
  picks = picks || [];
  switch (kind) {
  case 'oppCrS': return lands(o.k).filter(function (x) { return x.cr && !x.prot && !has(x.cr, '呪文無効') && !(key === 'bomb' && x.bomb); });
  case 'oppCr': return lands(o.k).filter(function (x) { return x.cr && !x.prot; });
  case 'oppLandRaze': return lands(o.k).filter(function (x) { return x.lv <= 2 && !x.prot; });
  case 'oppLand': return lands(o.k).filter(function (x) { return !x.prot && x.tollCut < 90; });
  case 'oppProt': return lands(o.k).filter(function (x) { return x.prot; });
  case 'ownCr': return crs(p.k).filter(function (x) { return picks.indexOf(x) < 0; });
  case 'ownLand': return lands(p.k).filter(function (x) { return picks.indexOf(x) < 0 && x.sis < 0; });
  case 'empty': return empties().filter(function (x) { return !x.seed && !x.rsv; });
  case 'sq': return G.sq.filter(function (x) { return x.k !== 'castle' && picks.indexOf(x) < 0 && !x.warp && (key !== 'blk' || !x.blk); });
  }
  return [];
}
function tgKinds(p, c) { // この カードで 選ぶ 対象の 種類
  if (c.t === 'e') return ['ownCr']; if (c.t === 'l' || c.t === 't') return ['myLand'];
  if (c.t === 's' && c.tg) { if (c.tgKey === 'unprot' && !cand(p, 'oppProt', [], c).length) return []; return c.tg; }
  return [];
}
function targets(p, c, picks) {
  var ks = tgKinds(p, c), k = ks[(picks || []).length]; if (!k) return [];
  if (k === 'myLand') { if (c.t === 't') return lands(p.k).filter(function (x) { return !x.trap; }); return lands(p.k).filter(function (x) { var f = c.fx; return f.setEl || f.hb || f.sb || f.toll || f.inc || f.prot || f.gold || f.hp20 || f.heal || f.scry || f.hup ? true : x.lv < 3; }); }
  return cand(p, k, picks, c);
}
function opts(p) { // 使える カード（手札 ＋ 墓地から 脱出 できる カード）
  var a = p.hand.map(function (id, j) { return { id: id, src: 'h', j: j }; });
  p.disc.forEach(function (id, j) { var c = v2(id); if (c && c.fx && c.fx.esc && p.disc.length >= 4) a.push({ id: id, src: 'd', j: j }); });
  return a;
}
function canPlay(p, id, phase, src) {
  var c = v2(id); if (!c || p.used >= p.cap || costOf(p, c) > p.en || G.phaseUsed) return false;
  if (src === 'd' && !(c.fx.esc && p.disc.length >= 4)) return false;
  var s = G.sq[p.pos], f = c.fx || {}, o = opp(p);
  if (c.t === 'c') { if (phase !== 'stop' || s.k !== 'land') return false; if (s.own < 0) return !(s.rsv && s.rsv.p === p.k && G.round <= s.rsv.r); if (s.own !== p.k) return !has(c, '防御型') && !!s.cr; return false; }
  if (c.t === 'e') return crs(p.k).length > 0 || (phase === 'pre' && p.hand.some(function (h) { return v2(h).t === 'c'; }));
  if (c.t === 'l' || c.t === 't') return targets(p, c, []).length > 0;
  if (c.t === 's') {
    if (cursed(p, 'cSeal')) return false;
    var ks = tgKinds(p, c), pk = [];
    for (var i = 0; i < ks.length; i++) { var cs = cand(p, ks[i], pk, c); if (!cs.length) return false; pk.push(cs[0]); }
    if (ks.length === 2 && ks[0] === ks[1] && cand(p, ks[0], [], c).length < 2) return false;
    var others = p.hand.length - (src === 'd' ? 0 : 1);
    if (f.discCost && others < f.discCost) return false;
    if ((f.cycle || f.swapH) && others < 1) return false;
    if (f.swapH && !o.hand.length) return false;
    if (f.soulBolt && !p.disc.some(function (x) { return v2(x) && v2(x).t === 'c'; })) return false;
    if (f.reanim && !p.disc.some(function (x) { return v2(x) && v2(x).t === 'c'; })) return false;
    if (f.kuyouG && p.disc.length < 3) return false;
    if ((f.regrow || f.reclaim) && !p.disc.length) return false;
    if (f.recycle && !p.disc.length) return false;
    if (f.gates && ST.gim !== 'gate') return false;
    if ((f.mv || f.fpay) && phase !== 'pre') return false;
    if (f.heal && !c.tg && !f.gN && !f.dmg && !crs(p.k).some(function (x) { return x.cr.hp < x.cr.max; })) return false;
    if ((f.dmgAll || f.sweep) && !G.sq.some(function (x) { return x.cr && !x.prot; })) return false;
    if (f.quake && !G.sq.some(function (x) { return x.own >= 0 && x.lv > 1; })) return false;
    if (f.discPick && !o.hand.length) return false;
    if (f.tutorC || f.tutorL || f.tutorS) { var tt = f.tutorC ? 'c' : f.tutorL ? 'l' : 's'; if (!p.deck.some(function (x) { return v2(x) && v2(x).t === tt; })) return false; }
    if (f.lvAll && !lands(p.k).some(function (x) { return x.lv === 1; })) return false;
    return true;
  }
  return false;
}
function spend(p, id, src) {
  var c = v2(id); p.en -= costOf(p, c); p.used++; G.phaseUsed = true; G.stats.used[id] = (G.stats.used[id] || 0) + 1;
  if (src === 'd') { var k = p.disc.indexOf(id); if (k >= 0) p.disc.splice(k, 1); p.disc.splice(0, Math.min(3, p.disc.length)); log('⚰ 脱出：墓地から ' + c.name + '（墓地の 3枚を 除外）'); return; }
  var j = p.hand.indexOf(id); if (j >= 0) p.hand.splice(j, 1);
  if (c.fx && c.fx.delve && p.disc.length >= 3) p.disc.splice(0, 3);
  if (c.t !== 'c') p.disc.push(id);
}
function landReset(s) { G.sq.forEach(function (x) { if (x.sis === s.i) x.sis = -1; }); s.cr = null; s.own = -1; s.lv = 0; s.trap = null; s.hb = 0; s.sb = 0; s.tollUp = 0; s.tollCut = 0; s.inc = 0; s.prot = false; s.sis = -1; s.bomb = null; }
function loseLand(k, s) { var q = G.pl[k]; if (q.ins) { q.ins = false; var v = Math.round(VAL[s.lv] / 2); q.gold += v; log('🛡 保険：' + q.name + ' +' + v + 'G'); } }
function onDeath(k, cr) {
  var q = G.pl[k];
  if (has(cr, '遺産')) { q.gold += 60; log('🪙 ' + cr.name + 'の 遺産：' + q.name + ' +60G'); }
  if (has(cr, '遺言')) { q.gNext += 30; log('📜 ' + cr.name + 'の 遺言：次の ターンに +30G'); }
  if (has(cr, '形見')) { q.hupN++; log('🎁 ' + cr.name + 'の 形見：次の 補充 +1枚'); }
  if (has(cr, '呪い返し')) { G.pl[1 - k].discN++; log('🌀 ' + cr.name + 'の 呪い返し：' + G.pl[1 - k].name + 'の 次の 補充 −1枚'); }
}
function killAt(s, exile) {
  var o = s.own, cr = s.cr;
  if (cr && !exile && cr.id !== 'tok_yak') G.pl[o].disc.push(cr.id);
  if (cr) onDeath(o, cr);
  if (o >= 0) loseLand(o, s);
  landReset(s);
}
function dmgCr(s, n, why) { if (!s.cr) return; s.cr.hp -= n; log((why || '💥') + ' ' + s.cr.name + 'に ' + n + 'ダメージ'); if (s.cr.hp <= 0) { log('💥 ' + s.cr.name + 'が 倒れた。土地は 空き地に'); killAt(s); } }
function curse(q, k, n, by) { q.curse = { k: k, n: n, by: by, fresh: G.turn === q.k && by !== q.k }; log('😈 ' + q.name + 'に 呪い「' + CN[k][0] + '」（' + CN[k][1] + '）'); }
function cval(id) { var d = DEFS()[id]; return d ? (d.cost || 0) + (d.t === 'c' ? 20 : 0) : 0; }

/* ---------- カードを えらぶ 画面（人）／ロボは 自動 ---------- */
function pickCards(p, title, ids, n, mode) { // mode: 'best'（いいものを とる） | 'worst'（いらないものを すてる）
  if (!ids.length || n <= 0) return Promise.resolve([]);
  if (!p.me) {
    var idx = ids.map(function (x, i) { return i; }).sort(function (a, b) { return mode === 'worst' ? cval(ids[a]) - cval(ids[b]) : cval(ids[b]) - cval(ids[a]); });
    if (mode === 'worst') idx = idx.filter(function (i) { return cval(ids[i]) < 45; });
    return Promise.resolve(idx.slice(0, n));
  }
  return new Promise(function (res) {
    var sel = [];
    var m = modal('<h2>' + kt(title) + '</h2><div class="b2pick">' + ids.map(function (id, i) { return '<button class="b2c ok" data-i="' + i + '">' + miniCard(id) + '</button>'; }).join('') + '</div><div class="row"><button class="b g" id="b2ok">OK</button></div>');
    m.querySelectorAll('.b2pick .b2c').forEach(function (b) {
      b.onclick = function () { var i = +b.dataset.i, k = sel.indexOf(i); if (k >= 0) sel.splice(k, 1); else { if (sel.length >= n) sel.shift(); sel.push(i); } m.querySelectorAll('.b2pick .b2c').forEach(function (x) { x.classList.toggle('sel', sel.indexOf(+x.dataset.i) >= 0); }); };
    });
    $('#b2ok', m).onclick = function () { m.remove(); res(sel.slice()); };
  });
}
function chooseNum(list, p) {
  if (!p.me) return Promise.resolve(bestMove(p, list));
  return new Promise(function (res) {
    var m = modal('<h2>🎲 ' + kt('進む') + ' 数を ' + kt('選ぶ') + '</h2><div class="row" style="flex-wrap:wrap">' + list.map(function (n) { return '<button class="b g" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>');
    m.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { m.remove(); res(+b.dataset.n); }; });
  });
}
function bestMove(p, list) { function sc(n) { var s = G.sq[(p.pos + n) % ST.sq]; return s.k === 'land' ? (s.own < 0 ? 3 : s.own === p.k ? 2 : -tollAt(s) / 30) : 1; } return list.slice().sort(function (a, b) { return sc(b) - sc(a); })[0]; }
function rng(str) { var m = String(str).split('-'), a = +m[0], b = +m[1], r = []; for (var i = a; i <= b; i++) r.push(i); return r; }

/* ---------- 行動 ---------- */
async function useCard(p, id, picks, src) {
  var c = v2(id), o = opp(p), f = c.fx || {}, s = picks && picks[0], s2 = picks && picks[1];
  if (c.t === 's') { p.spellUsed = true; G.stats.spells++; }
  spend(p, id, src); sfx('coin');
  log(p.name + '：' + c.name + '（' + TYN[c.t] + '）');
  if (c.t === 'e') {
    if (s === 'next') { p.nextEq.push(id); log('🃏 次に 出す クリーチャーに つける'); }
    else { addEq(s.cr, c); }
  }
  else if (c.t === 'l') {
    if (f.lv) s.lv = Math.min(3, s.lv + f.lv);
    if (f.setEl) s.el = f.setEl;
    if (f.hb) s.hb += f.hb; if (f.sb) s.sb += f.sb; if (f.toll) s.tollUp += f.toll; if (f.inc) s.inc += f.inc; if (f.prot) s.prot = true;
    if (f.gold) p.gold += f.gold;
    if (s.cr && f.hp20) s.cr.hp = Math.min(s.cr.max, s.cr.hp + f.hp20);
    if (s.cr && f.heal) s.cr.hp = s.cr.max;
    if (f.hup) p.hupN += f.hup;
    if (f.scry) await scry(p, f.scry);
  }
  else if (c.t === 't') { s.trap = { id: id, by: p.k }; }
  else if (c.t === 's') await spell(p, c, s, s2);
  checkLands();
}
async function scry(p, n) {
  var top = p.deck.slice(-n).reverse(); if (!top.length) return;
  var out = await pickCards(p, '🔮 墓地へ 送る カードを 選ぶ（残す カードは そのまま）', top, top.length, 'worst');
  out.sort(function (a, b) { return b - a; }).forEach(function (i) { var k = p.deck.lastIndexOf(top[i]); if (k >= 0) { p.deck.splice(k, 1); p.disc.push(top[i]); } });
  log('🔮 占い：' + out.length + '枚 墓地へ');
}
async function spell(p, c, s, s2) {
  var f = c.fx, o = opp(p), i, ids, pk;
  var keys = Object.keys(f);
  for (var n = 0; n < keys.length; n++) {
    var k = keys[n], v = f[k];
    if (CN[k]) { if (k === 'bToll') curse(p, k, v, p.k); else curse(o, k, v, p.k); continue; }
    switch (k) {
    case 'discCost': ids = await pickCards(p, '手札を ' + v + '枚 選んで 墓地へ', p.hand.slice(), v, 'worst'); while (ids.length < v && p.hand.length > ids.length) { for (i = 0; i < p.hand.length; i++) if (ids.indexOf(i) < 0) { ids.push(i); break; } } ids.sort(function (a, b) { return b - a; }).forEach(function (j) { p.disc.push(p.hand.splice(j, 1)[0]); }); break;
    case 'dmg': if (s && s.cr) dmgCr(s, v); break;
    case 'drainS': if (s && s.cr) { dmgCr(s, v); p.gold += gs(v); } break;
    case 'soulBolt': ids = p.disc.filter(function (x) { return v2(x) && v2(x).t === 'c'; }); pk = await pickCards(p, '除外する クリーチャーを 選ぶ（その 攻撃の ぶん ダメージ）', ids, 1, 'best'); if (pk.length && s && s.cr) { var sid = ids[pk[0]]; p.disc.splice(p.disc.indexOf(sid), 1); dmgCr(s, v2(sid).st); } break;
    case 'kill': if (s && s.cr) { log('☠ ' + s.cr.name + 'を 倒した'); killAt(s); } break;
    case 'exile': if (s && s.cr) { var eg = gs(DEFS()[s.cr.id] ? DEFS()[s.cr.id].cost : 40); log('✈ ' + s.cr.name + 'を 除外。' + o.name + ' +' + eg + 'G'); o.gold += eg; killAt(s, true); } break;
    case 'bounce': if (s && s.cr) { if (s.cr.id !== 'tok_yak') G.pl[s.own].hand.push(s.cr.id); log('🎐 ' + s.cr.name + 'を 手札に もどした'); loseLand(s.own, s); landReset(s); } break;
    case 'raze': if (s) { log('💒 ' + o.name + 'の 土地が 空き地に もどった'); killAt(s); } break;
    case 'fight': if (s && s2 && s.cr && s2.cr) { var a1 = s.cr.st, a2 = s2.cr.st; log('🤼 格闘：' + s.cr.name + ' と ' + s2.cr.name); dmgCr(s2, a1); dmgCr(s, a2); } break;
    case 'swapL': if (s && s2 && s.cr && s2.cr) { var t = s.cr; s.cr = s2.cr; s2.cr = t; log('🔄 ' + s.cr.name + ' と ' + s2.cr.name + 'を 入れかえた'); } break;
    case 'dmgAll': lands(o.k).forEach(function (x) { if (x.cr && !x.prot && !has(x.cr, '呪文無効')) dmgCr(x, v); }); break;
    case 'sweep': G.sq.forEach(function (x) { if (x.cr && !x.prot && x.cr.st >= v) { log('🎫 ' + x.cr.name + 'が 倒れた'); killAt(x); } }); break;
    case 'quake': G.sq.forEach(function (x) { if (x.own >= 0 && x.lv > 1) x.lv--; }); log('🌋 地震：土地の レベルが 1 さがった'); break;
    case 'heal': crs(p.k).forEach(function (x) { x.cr.hp = x.cr.max; }); break;
    case 'heal1': if (s && s.cr) s.cr.hp = s.cr.max; break;
    case 'sac': if (s && s.cr) { var sg = gs(DEFS()[s.cr.id] ? DEFS()[s.cr.id].cost : 20); log('💰 ' + s.cr.name + 'を 売った +' + sg + 'G'); p.gold += sg; killAt(s); } break;
    case 'goldLand': p.gold += v * lands(p.k).length; break;
    case 'steal': var st = Math.floor(o.gold * v / 100); o.gold -= st; p.gold += st; log('💰 ' + st + 'G うばった'); break;
    case 'gN': p.gNext += v; break;
    case 'kuyouG': var kn = p.disc.length; p.disc = []; p.gNext += 5 * kn; log('🙏 供養：' + kn + '枚 除外。次の ターンに +' + 5 * kn + 'G'); break;
    case 'koto': var kd = 1 + rnd(6); if (kd >= 4) { p.gold += 40; draw1(p); log('🗣 言霊：' + kd + '！ +40G と 1枚'); } else { p.gold += 20; log('🗣 言霊：' + kd + '… +20G'); } break;
    case 'hup': p.hupN += v; break;
    case 'cycle': ids = await pickCards(p, '墓地へ 送る 手札を ' + v + '枚まで 選ぶ', p.hand.slice(), v, 'worst'); ids.sort(function (a, b) { return b - a; }).forEach(function (j) { p.disc.push(p.hand.splice(j, 1)[0]); }); for (i = 0; i < ids.length; i++) draw1(p); log('🍵 ' + ids.length + '枚 入れかえた'); break;
    case 'wheel': var wn = p.hand.length; p.disc = p.disc.concat(p.hand); p.hand = []; for (i = 0; i < wn; i++) draw1(p); log('🚕 手札を ' + wn + '枚 入れかえた'); break;
    case 'scry': await scry(p, v); break;
    case 'tutorC': case 'tutorL': case 'tutorS':
      var tt = k === 'tutorC' ? 'c' : k === 'tutorL' ? 'l' : 's', seen = {};
      ids = p.deck.filter(function (x) { if (seen[x] || !v2(x) || v2(x).t !== tt) return false; seen[x] = 1; return true; });
      pk = await pickCards(p, '山札から 手札に 入れる カードを 選ぶ', ids, 1, 'best'); if (pk.length) { var tid = ids[pk[0]]; p.deck.splice(p.deck.indexOf(tid), 1); p.hand.push(tid); shuffle(p.deck); log('🔎 山札から 1枚 さがした'); } break;
    case 'regrow': pk = await pickCards(p, '手札に もどす カードを 選ぶ', p.disc.slice(), 1, 'best'); if (pk.length) { p.hand.push(p.disc.splice(pk[0], 1)[0]); log('🎂 墓地から 1枚 もどした'); } break;
    case 'reclaim': ids = p.disc.slice(); pk = await pickCards(p, '山札の 上に もどす カードを ' + v + '枚まで 選ぶ', ids, v, 'best'); pk.sort(function (a, b) { return b - a; }).forEach(function (j) { p.deck.push(p.disc.splice(j, 1)[0]); }); log('🎰 ' + pk.length + '枚 山札の 上へ'); break;
    case 'recycle': p.deck = shuffle(p.deck.concat(p.disc)); p.disc = []; log('🧹 墓地を 山札に もどした'); break;
    case 'mill': for (i = 0; i < v && o.deck.length; i++) o.disc.push(o.deck.pop()); log('🍛 ' + o.name + 'の 山札 ' + v + '枚を 墓地へ'); break;
    case 'exG': o.disc.splice(0, Math.min(v, o.disc.length)); break;
    case 'disc': o.discN += v; log(o.name + 'の 次の 補充 −' + v + '枚'); break;
    case 'discPick': pk = await pickCards(p, o.name + 'の 手札：山札の 一番下に もどす カードを 選ぶ', o.hand.slice(), 1, 'best'); if (pk.length) { o.deck.unshift(o.hand.splice(pk[0], 1)[0]); log('🍡 ' + o.name + 'の 手札を 1枚 山札の 下へ'); } break;
    case 'swapH': pk = await pickCards(p, 'わたす 手札を 1枚 選ぶ', p.hand.slice(), 1, 'worst'); if (!pk.length) pk = [0]; if (p.hand.length && o.hand.length) { var gv = p.hand.splice(pk[0], 1)[0], tk = o.hand.splice(rnd(o.hand.length), 1)[0]; p.hand.push(tk); o.hand.push(gv); log('📒 手札を 1枚 交換した'); } break;
    case 'back': o.pos = (o.pos - v + ST.sq * 2) % ST.sq; log(o.name + 'は ' + v + 'マス 戻った'); break;
    case 'hw': o.hw = true; log('🍃 ' + o.name + 'の 次の 移動は 逆向き'); break;
    case 'restS': o.capNext = 1; log('⛔ ' + o.name + 'は 次の ターン カード1枚まで'); break;
    case 'mv': if (!p.mv || rng(v).length > rng(p.mv).length) p.mv = v; break;
    case 'swapPos': var tp = p.pos; p.pos = o.pos; o.pos = tp; log('🚲 位置を 入れかえた'); break;
    case 'fpay': p.fpay = true; break;
    case 'freeToll': p.freeToll = true; break;
    case 'toll2': p.toll2 = true; break;
    case 'tollCut': if (s) s.tollCut += v; break;
    case 'lvAll': lands(p.k).forEach(function (x) { if (x.lv === 1) x.lv = 2; }); break;
    case 'gates': ST.gates.forEach(function (g) { p.gates[g] = 1; }); log('🎓 関所を 2つとも 通った'); break;
    case 'token': if (s) { s.own = p.k; s.lv = 1; s.cr = mkCr('tok_yak'); log('🐄「こうし」が 来た。' + p.name + 'の 土地に なった'); } break;
    case 'seed': if (s) { s.seed = { p: p.k, n: 2 }; log('🌱 種を まいた'); } break;
    case 'rsv': if (s) { s.rsv = { p: o.k, r: G.round + 2 }; log('📛 予約札を 置いた'); } break;
    case 'reanim': ids = p.disc.filter(function (x) { return v2(x) && v2(x).t === 'c'; }); pk = await pickCards(p, 'よみがえらせる クリーチャーを 選ぶ', ids, 1, 'best'); if (pk.length && s) { var rid = ids[pk[0]]; p.disc.splice(p.disc.indexOf(rid), 1); s.own = p.k; s.lv = 1; s.cr = mkCr(rid); log('🌠 ' + s.cr.name + 'が よみがえった'); } break;
    case 'blk': if (s) { s.blk = { by: p.k }; log('🚧 通せんぼを 置いた'); } break;
    case 'warp': if (s && s2) { var wr = G.round + 2; s.warp = { to: s2.i, r: wr }; s2.warp = { to: s.i, r: wr }; log('🌀 ワープ穴で 2つの マスを つないだ'); } break;
    case 'bomb': if (s) { s.bomb = { n: 3, by: p.k }; log('💣 時限爆弾を 置いた'); } break;
    case 'sis': if (s && s2) { s.sis = s2.i; s2.sis = s.i; log('🔗 姉妹都市を むすんだ'); } break;
    case 'ins': p.ins = true; break;
    case 'unprot': if (s) { s.prot = false; log('結界を 外した'); } break;
    case 'wx': G.wx = { k: { sun: '晴れ', rain: '雨', wind: '強風' }[v] || '晴れ', r: G.round + 2 }; log('天気が「' + G.wx.k + '」に（ラウンド' + G.wx.r + 'まで）'); break;
    }
  }
}
async function place(p, id) { var c = v2(id), s = G.sq[p.pos]; spend(p, id); s.own = p.k; s.lv = 1; s.seed = null; s.rsv = null; s.cr = mkCr(id, p.nextEq); if (p.nextEq.length) log('🃏 装備 ' + p.nextEq.length + '枚を つけて 出した'); p.nextEq = []; sfx('coin'); log(p.name + '：' + c.name + 'を 置いた（' + s.el + 'の 土地）'); await onEnter(p, s.cr, s); checkLands(); }
async function onEnter(p, cr, here) {
  var o = opp(p);
  if (has(cr, '雷撃')) { var es = lands(o.k).filter(function (x) { return x.cr && !x.prot && !has(x.cr, '呪文無効'); }).sort(function (a, b) { return a.cr.hp - b.cr.hp; }); if (es[0]) dmgCr(es[0], 20, '⚡ 雷撃：'); }
  if (has(cr, '癒し手')) crs(p.k).forEach(function (x) { x.cr.hp = x.cr.max; });
  if (has(cr, '商売')) p.gold += 30;
  if (has(cr, '知恵') || has(cr, '探索')) draw1(p);
  if (has(cr, '偵察')) { for (var i = 0; i < 2 && o.deck.length; i++) o.disc.push(o.deck.pop()); log('👀 偵察：' + o.name + 'の 山札 2枚を 墓地へ'); }
  if (has(cr, '突風')) { o.pos = (o.pos - 2 + ST.sq) % ST.sq; log('🌬 突風：' + o.name + 'は 2マス 戻った'); }
  if (has(cr, '地鳴り')) { var ls = lands(o.k).filter(function (x) { return x.lv > 1 && !x.prot; }).sort(function (a, b) { return b.lv - a.lv; }); if (ls[0]) { ls[0].lv--; log('🌋 地鳴り：' + o.name + 'の 土地 レベル−1'); } }
  if (has(cr, '盗人')) { o.discN++; log('🦝 盗人：' + o.name + 'の 次の 補充 −1枚'); }
  if (has(cr, '墓守') && p.disc.length) { var pk = await pickCards(p, '墓守：手札に もどす カードを 選ぶ', p.disc.slice(), 1, 'best'); if (pk.length) { p.hand.push(p.disc.splice(pk[0], 1)[0]); log('⚰ 墓守：墓地から 1枚 手札へ'); } }
}
function afterBattle(q, cr, ab, rew, alive, dealt) {
  if (ab.indexOf('絆魂') >= 0 && dealt > 0) { var lg = Math.floor(dealt / 2); q.gold += lg; log('💞 絆魂：' + q.name + ' +' + lg + 'G'); }
  if (!alive) return;
  if (ab.indexOf('回復力') >= 0) cr.hp = Math.min(cr.max, cr.hp + 30);
  if (rew) { q.gold += rew; log('💎 ' + cr.name + 'の 報酬 +' + rew + 'G'); }
}
async function attack(p, id) {
  var s = G.sq[p.pos], o = opp(p), atk = mkCr(id, p.nextEq), r = battle(atk, s, p); spend(p, id); G.stats.battles++; p.nextEq = [];
  log('⚔ ' + atk.name + '（攻撃' + r.aSt + '）→ ' + s.cr.name + '（体力' + r.dHpFull + '）');
  var def = s.cr;
  if (r.win) {
    var gain = r.aAb.indexOf('突撃') >= 0 ? Math.min(50, r.over, o.gold) : 0; if (gain) { o.gold -= gain; p.gold += gain; }
    if (def.id !== 'tok_yak') o.disc.push(def.id); onDeath(o.k, def); loseLand(o.k, s);
    afterBattle(o, def, r.dAb, 0, false, r.dDealt);
    var dz = r.dAb.indexOf('道連れ') >= 0;
    s.own = p.k; s.trap = null; s.bomb = null; if (s.sis >= 0) { G.sq[s.sis].sis = -1; s.sis = -1; }
    atk.hp = r.aHp; s.cr = atk;
    afterBattle(p, atk, r.aAb, r.aRew, true, r.aDealt);
    log('🏆 ' + p.name + 'が 土地を うばった！' + (gain ? '（突撃 +' + gain + 'G）' : '')); await onEnter(p, s.cr, s);
    if (dz && s.cr) { log('💀 道連れ：' + atk.name + 'も 倒れた'); killAt(s); }
    sfx('win'); checkLands(); return true;
  }
  if (r.aDead) { p.disc.push(id); onDeath(p.k, atk); } else p.disc.push(id);
  afterBattle(p, atk, r.aAb, 0, false, r.aDealt);
  if (!r.dDead) { def.hp = r.dHp; afterBattle(o, def, r.dAb, r.dRew, true, r.dDealt); } else killAt(s);
  G.halfToll = true; log('🛡 守りきった。' + (r.aDead ? atk.name + 'は 倒れた。' : '') + '（通行料は 半分）');
  sfx('ng'); return false;
}
function payToll(p) {
  var s = G.sq[p.pos], o = opp(p); if (s.k !== 'land' || s.own < 0 || s.own === p.k || !s.cr) return;
  var t = tollAt(s);
  if (G.tollMul > 1) t *= G.tollMul;
  if (G.halfToll) t = Math.round(t / 2);
  if (p.freeToll) { p.freeToll = false; t = 0; log('🍢 通行料 0！'); }
  if (o.toll2 && t > 0) { o.toll2 = false; t *= 2; log('通行料 2倍！'); }
  t = Math.min(t, p.gold); p.gold -= t; o.gold += t; log('💸 ' + p.name + 'は 通行料 ' + t + 'G を はらった');
  if (s.sis >= 0 && G.sq[s.sis].own === o.k) { var b = Math.min(p.gold, Math.round(tollAt(G.sq[s.sis]) / 2)); p.gold -= b; o.gold += b; if (b) log('🔗 姉妹都市から +' + b + 'G'); }
}
async function fireTrap(p, s) {
  var tr = s.trap, c = v2(tr.id), f = c.fx, o = G.pl[tr.by]; s.trap = null;
  log('🪤 罠「' + c.name + '」！'); sfx('ng');
  var keys = Object.keys(f), moved = false;
  if (f.tollx2) { G.tollMul = 2; if (f.back || f.castle) { payToll(p); G.tollMul = 1; G.tollPaid = true; } }
  for (var n = 0; n < keys.length; n++) {
    var k = keys[n], v = f[k];
    if (CN[k]) { curse(p, k, v, o.k); continue; }
    switch (k) {
    case 'steal': var st = Math.min(v, p.gold); p.gold -= st; o.gold += st; log('💰 ' + st + 'G うばわれた'); break;
    case 'back': p.pos = (p.pos - v + ST.sq * 2) % ST.sq; moved = true; log(p.name + 'は ' + v + 'マス 戻された'); break;
    case 'castle': p.pos = 0; p.gates = {}; moved = true; log(p.name + 'は 城へ 送り返された'); break;
    case 'rest': p.capNext = 1; log('⛔ ' + p.name + 'は 次の ターン カード1枚まで'); break;
    case 'disc': p.discN += v; log(p.name + 'の 次の 補充 −' + v + '枚'); break;
    case 'mill': for (var i = 0; i < v && p.deck.length; i++) p.disc.push(p.deck.pop()); break;
    case 'lvUp': if (s.own === o.k && s.lv < 3) s.lv++; break;
    case 'exG': p.disc.splice(0, Math.min(v, p.disc.length)); break;
    case 'gN': o.gNext += v; break;
    case 'stealH': if (p.hand.length) { o.hand.push(p.hand.splice(rnd(p.hand.length), 1)[0]); log('👻 手札を 1枚 とられた'); } break;
    case 'discC': var ci = p.hand.findIndex(function (x) { return v2(x) && v2(x).t === 'c'; }); if (ci >= 0) { p.deck.unshift(p.hand.splice(ci, 1)[0]); log('🐙 手札の クリーチャーが 山札の 下へ'); } break;
    }
  }
  return moved;
}
function levelUp(p) { var s = G.sq[p.pos], c = LVUP[s.lv]; if (s.own !== p.k || s.lv >= 3 || p.gold < c) return false; p.gold -= c; s.lv++; log('⬆ ' + p.name + '：土地 レベル' + s.lv + '（' + c + 'G）'); sfx('coin'); return true; }
function checkLands() { if (ST.win === 'lands' && !G.over) { [0, 1].forEach(function (k) { if (!G.over && lands(k).length >= ST.goal) endGame(k, '土地を ' + ST.goal + 'つ 同時に 持った'); }); } }
function passCastle(p) {
  var b = ST.gim === 'gate' ? (p.gates[ST.gates[0]] && p.gates[ST.gates[1]] ? LAP_GATE : 0) : LAP;
  if (b && cursed(p, 'cLap')) b = Math.round(b / 2);
  p.gates = {};
  lands(p.k).forEach(function (x) { if (x.inc) b += x.inc; if (x.cr) { x.cr.hp = x.cr.max; if (has(x.cr, '収入')) b += 30; if (has(x.cr, '成長') && x.cr.grow < 3) x.cr.grow++; } });
  if (b) { p.gold += b; log('🏯 ' + p.name + '：周回ボーナス +' + b + 'G'); } else log('🏯 ' + p.name + '：関所を 両方 通っていないので ボーナス なし');
  G.sq.forEach(function (x) {
    if (!x.seed || x.seed.p !== p.k) return;
    if (wxNow() === '晴れ' && G.wx) { log('☀ 日照りで 種が 育たない'); return; }
    x.seed.n -= (wxNow() === '雨' && G.wx) ? 2 : 1; if (x.seed.n > 0) return;
    x.seed = null; if (x.own < 0) { x.own = p.k; x.lv = 1; x.cr = mkCr('tok_yak'); log('🌱 種から「こうし」が 生まれた！ ' + p.name + 'の 土地に なった'); }
  });
  if (ST.win === 'asset' && asset(p.k) >= ST.goal) endGame(p.k, '資産 ' + ST.goal + 'G で 城に 着いた');
  checkLands();
}
function endTurnTicks(p) {
  var o = opp(p);
  if (cursed(p, 'cRot')) crs(p.k).forEach(function (x) { if (!has(x.cr, '呪いよけ')) dmgCr(x, 10, '🦠 腐敗：'); });
  lands(p.k).forEach(function (x) { if (!x.bomb) return; x.bomb.n -= (wxNow() === '晴れ' && G.wx) ? 2 : 1; if (x.bomb.n > 0) return; x.bomb = null; if (x.cr) dmgCr(x, 50, '💣 時限爆弾が 爆発！'); });
  G.pl.forEach(function (q) { if (q.curse && q.curse.by !== p.k) { if (q.curse.fresh) { q.curse.fresh = false; return; } q.curse.n--; if (q.curse.n <= 0) { log('😈 ' + q.name + 'の 呪い「' + CN[q.curse.k][0] + '」が とけた'); q.curse = null; } } });
  G.sq.forEach(function (x) { if (x.warp && G.round > x.warp.r) x.warp = null; if (x.rsv && G.round > x.rsv.r) x.rsv = null; });
  p.fpay = false; p.mv = '';
}
function endGame(k, why) { if (G.over) return; G.over = true; G.winner = k; G.why = why; log('🎉 ' + G.pl[k].name + 'の 勝ち！（' + why + '）'); }

/* ---------- ロボの 考え ---------- */
function bestOf(list, fn) { var b = null, bs = -1e9; list.forEach(function (x) { var v = fn(x); if (v > bs) { bs = v; b = x; } }); return b; }
function aiPicks(p, c) { // 呪文の 対象を ロボが 選ぶ
  var key = c.tgKey, ks = tgKinds(p, c), out = [], o = opp(p), f = c.fx;
  for (var i = 0; i < ks.length; i++) {
    var cs = cand(p, ks[i], out, c); if (!cs.length) return null; var t;
    if (ks[i] === 'oppCrS') t = bestOf(cs, function (x) { var v = key === 'soulBolt' ? 40 : key === 'bomb' ? 50 : f[key]; return (x.cr.hp <= v ? 100 : 0) + x.lv * 20 + tollAt(x) / 5; });
    else if (ks[i] === 'oppCr') t = key === 'fight' || key === 'swapL' ? bestOf(cs, function (x) { var mine = out[0] && out[0].cr; return key === 'fight' ? (mine && x.cr.hp <= mine.st ? 100 : 0) + x.lv * 20 - (mine && x.cr.st >= mine.hp ? 30 : 0) : x.cr.st + x.cr.hp; }) : bestOf(cs, function (x) { return x.lv * 30 + x.cr.st + x.cr.hp; });
    else if (ks[i] === 'oppLandRaze' || ks[i] === 'oppLand') t = bestOf(cs, function (x) { return x.lv * 30 + tollAt(x); });
    else if (ks[i] === 'oppProt') t = cs[0];
    else if (ks[i] === 'ownCr') t = key === 'heal1' ? bestOf(cs, function (x) { return x.cr.max - x.cr.hp; }) : key === 'sac' ? bestOf(cs, function (x) { return -(x.lv * 30 + x.cr.st + x.cr.hp); }) : key === 'swapL' ? bestOf(cs, function (x) { return -(x.cr.st + x.cr.hp); }) : bestOf(cs, function (x) { return x.cr.st; });
    else if (ks[i] === 'ownLand') t = bestOf(cs, function (x) { return x.lv; });
    else if (ks[i] === 'empty') t = bestOf(cs, function (x) { var dme = (x.i - p.pos + ST.sq) % ST.sq; return key === 'rsv' ? -Math.abs(((x.i - o.pos + ST.sq) % ST.sq) - 4) : -dme; });
    else if (ks[i] === 'sq') t = key === 'blk' ? bestOf(cs, function (x) { var dd = (x.i - o.pos + ST.sq) % ST.sq; return (x.own === p.k && dd >= 1 && dd <= 6 ? tollAt(x) + 10 : -50) - dd; }) : (i === 0 ? bestOf(cs, function (x) { return x.own === o.k ? tollAt(x) : -1; }) : bestOf(cs, function (x) { return x.own === p.k ? tollAt(x) : x.own < 0 ? 5 : -100; }));
    out.push(t);
  }
  if (key === 'blk' && !(out[0].own === p.k && out[0].cr)) return null;
  return out;
}
function aiSpell(p, c, phase) {
  var f = c.fx, o = opp(p), sc = 0, pk = c.tg ? aiPicks(p, c) : [];
  if (c.tg && !pk) return null;
  var t = pk[0], t2 = pk[1], hl = p.hand.length;
  Object.keys(f).forEach(function (k) {
    var v = f[k];
    if (CN[k]) { var tq = k === 'bToll' ? p : o; if (tq.curse) { sc += 0; return; } sc += k === 'bToll' ? 12 * lands(p.k).length : k === 'cPoor' ? 10 * lands(o.k).length : k === 'cRot' ? 8 * crs(o.k).length : k === 'cSeal' ? 20 : 22; return; }
    switch (k) {
    case 'dmg': case 'drainS': sc += t.cr.hp <= v ? 60 + t.lv * 15 : 12; if (k === 'drainS') sc += gs(v) / 2; break;
    case 'soulBolt': sc += 45 + t.lv * 10; break;
    case 'kill': case 'exile': sc += 70 + t.lv * 20; break;
    case 'bounce': sc += 50 + t.lv * 15; break;
    case 'bomb': sc += t.cr.hp <= 50 ? 40 : 15; break;
    case 'raze': sc += 60 + t.lv * 25; break;
    case 'fight': sc += t2 && t2.cr.hp <= t.cr.st ? 60 + t2.lv * 15 : 0; break;
    case 'swapL': sc += t2 ? (t2.cr.st + t2.cr.hp) - (t.cr.st + t.cr.hp) : 0; break;
    case 'dmgAll': lands(o.k).forEach(function (x) { if (x.cr && !x.prot && !has(x.cr, '呪文無効')) sc += x.cr.hp <= v ? 35 + x.lv * 10 : 6; }); break;
    case 'sweep': G.sq.forEach(function (x) { if (x.cr && !x.prot && x.cr.st >= v) sc += (x.own === p.k ? -1 : 1) * (40 + x.lv * 10); }); break;
    case 'quake': G.sq.forEach(function (x) { if (x.own >= 0 && x.lv > 1) sc += x.own === p.k ? -35 : 35; }); break;
    case 'heal': crs(p.k).forEach(function (x) { sc += (x.cr.max - x.cr.hp) / 2; }); break;
    case 'heal1': sc += (t.cr.max - t.cr.hp) / 2; break;
    case 'sac': sc += p.gold < 120 ? 25 : -10; break;
    case 'goldLand': sc += v * lands(p.k).length / 2; break;
    case 'steal': sc += o.gold * v / 200; break;
    case 'gN': sc += v / 2; break;
    case 'kuyouG': sc += p.disc.length * 2.5; break;
    case 'koto': sc += 22; break;
    case 'hup': case 'cycle': case 'scry': sc += hl <= 4 ? 12 * v : 4 * v; break;
    case 'wheel': sc += hl <= 3 ? 25 : 0; break;
    case 'tutorC': case 'tutorL': case 'tutorS': case 'regrow': sc += 25; break;
    case 'reclaim': sc += 8 * v; break;
    case 'recycle': sc += p.deck.length < 8 ? 25 : 2; break;
    case 'mill': case 'exG': sc += 3 * v; break;
    case 'disc': sc += 14 * v; break;
    case 'discPick': case 'swapH': sc += 18; break;
    case 'back': sc += 4 * v; break;
    case 'hw': sc += o.hw ? 0 : 15; break;
    case 'restS': sc += o.capNext ? 0 : 30; break;
    case 'mv': sc += 18; break;
    case 'swapPos': sc += 6; break;
    case 'fpay': sc += lands(o.k).length * 4; break;
    case 'freeToll': sc += p.freeToll ? 0 : 20; break;
    case 'toll2': sc += p.toll2 ? 0 : 10 + lands(p.k).length * 3; break;
    case 'tollCut': sc += tollAt(t) / 3 + 10; break;
    case 'lvAll': sc += 45 * lands(p.k).filter(function (x) { return x.lv === 1; }).length; break;
    case 'gates': sc += Object.keys(p.gates).length >= 2 ? 0 : 40; break;
    case 'token': case 'reanim': sc += 65; break;
    case 'seed': sc += 25; break;
    case 'rsv': sc += 15; break;
    case 'blk': sc += tollAt(t) / 2 + 10; break;
    case 'warp': sc += 8; break;
    case 'sis': sc += (tollAt(t) + tollAt(t2)) / 4 + 10; break;
    case 'ins': sc += p.ins ? 0 : 6 + lands(p.k).length * 4; break;
    case 'unprot': sc += 10; break;
    case 'wx': var we = { sun: '火', rain: '水', wind: '風' }[v], lose = { sun: '水', rain: '火', wind: '' }[v]; sc += G.wx && G.round <= G.wx.r ? 0 : 10 + 12 * (crs(p.k).filter(function (x) { return x.cr.el === we; }).length - crs(o.k).filter(function (x) { return x.cr.el === we; }).length) + 8 * (crs(o.k).filter(function (x) { return x.cr.el === lose; }).length - crs(p.k).filter(function (x) { return x.cr.el === lose; }).length); break;
    case 'discCost': sc -= 10 * v; break;
    }
  });
  return { sc: sc, picks: pk };
}
function aiPick(p, phase) {
  var best = null, bs = -1, s = G.sq[p.pos], o = opp(p);
  var stopPlace = phase === 'stop' && s.own < 0 && s.k === 'land' && p.hand.some(function (h) { return v2(h).t === 'c' && costOf(p, v2(h)) <= p.en; });
  opts(p).forEach(function (op) {
    var id = op.id; if (!canPlay(p, id, phase, op.src)) return; var c = v2(id), sc = 0, tg = null;
    if (c.t === 'c') {
      if (s.own < 0) sc = 50 + c.hp + c.st + (c.el === s.el ? 30 : 0);
      else { var r = battle(mkCr(id, p.nextEq), s, p); if (r.win) sc = 80 + tollAt(s) * 2 + VAL[s.lv] - c.cost * 10; else { var save = tollAt(s) / 2 + (r.dHpFull - r.aSt <= 20 ? 15 : 0); sc = save - c.cost * 8 - (c.hp + c.st) / 6; if (sc <= 0) return; } }
    } else if (stopPlace) return; // 置く ほうを 先に
    else if (c.t === 'l') { var ls = targets(p, c, []).sort(function (a, b) { return b.lv - a.lv; }); tg = [ls[0]]; var f = c.fx; sc = 25 + (f.lv && ls[0].lv < 3 ? (VAL[Math.min(3, ls[0].lv + f.lv)] - VAL[ls[0].lv]) / 4 : 0) + (f.hb || 0) / 3 + (f.sb || 0) / 3 + (f.toll || 0) / 4 + (f.inc || 0) / 2 + (f.prot ? 8 : 0) + (f.gold || 0) / 2 + (f.hup || 0) * 6; }
    else if (c.t === 'e') {
      var es = targets(p, c, []).sort(function (a, b) { return b.lv - a.lv; });
      if (es.length) { tg = [es[0]]; sc = 25 + c.st / 2 + c.hp / 2 + c.ab.length * 5 + (c.rew || 0) / 4; }
      else { tg = ['next']; sc = 18 + c.st / 2 + c.hp / 3; }
    }
    else if (c.t === 't') { var ts = targets(p, c, []).sort(function (a, b) { return b.lv - a.lv; }); tg = [ts[0]]; sc = 20 + ts[0].lv * 5 + Object.keys(c.fx).length * 3; }
    else if (c.t === 's') { var a = aiSpell(p, c, phase); if (!a) return; sc = a.sc; tg = a.picks; }
    // サイコロの前は ⚡を 1つ 残す（止まったマスで 置けるように）
    if (phase === 'pre' && p.en - costOf(p, c) < 1 && p.hand.some(function (h) { return v2(h).t === 'c'; })) sc -= 25;
    if (sc > bs) { bs = sc; best = { id: id, tg: tg, src: op.src }; }
  });
  return bs > 0 ? best : null;
}

/* ---------- ターンの 流れ ---------- */
async function turn() {
  if (!G || G.over) return;
  var gen = GEN, p = G.pl[G.turn], o = opp(p);
  p.en = ENERGY + (G.round === 1 && p.k === 1 ? 1 : 0); p.used = 0; p.cap = p.capNext ? 1 : MAXCARDS; p.capNext = 0; p.spellUsed = false;
  G.halfToll = false; G.tollMul = 1; G.tollPaid = false; G.phaseUsed = false; G.phase = 'pre';
  if (p.gNext) { p.gold += p.gNext; log('⏳ ' + p.name + '：+' + p.gNext + 'G'); p.gNext = 0; }
  refill(p);
  if (ST.gim === 'weather' && G.turn === 0) { var w = Math.floor((G.round - 1) / 3) % 2 ? '雨' : '晴れ'; if (w !== G.weather) { G.weather = w; if (!(G.wx && G.round <= G.wx.r)) log((w === '雨' ? '🌧' : '☀') + ' 天気が ' + w + 'に なった'); } }
  if (G.wx && G.round > G.wx.r) G.wx = null;
  crs(p.k).forEach(function (x) { if (has(x.cr, '再生')) x.cr.hp = Math.min(x.cr.max, x.cr.hp + 20); });
  if (p.cap < MAXCARDS) log('⛔ ' + p.name + 'は この ターン カード1枚まで');
  render();
  // ① サイコロの前（カード1枚まで）
  if (p.me) { await humanPhase(p, 'pre'); }
  else { await sleep(500); var a = aiPick(p, 'pre'); if (a && v2(a.id).t !== 'c') { await useCard(p, a.id, a.tg, a.src); render(); await sleep(700); } }
  if (gen !== GEN || G.over) { render(); if (G.over && !HEADLESS) finish(); return; }
  // ② サイコロ
  var d;
  if (p.mv) { var lst = rng(p.mv); d = p.me ? await chooseNum(lst, p) : bestMove(p, lst); log('🚄 ' + p.name + '：' + d + 'マス（えらんだ）'); }
  else if (cursed(p, 'cSlow')) { d = 1 + rnd(3); log('🐌 ' + p.name + '：' + d + '（鈍足）'); }
  else { d = 1 + rnd(6); log('🎲 ' + p.name + '：' + d); }
  if (!HEADLESS) showDice(d);
  var dir = 1; if (p.hw) { p.hw = false; dir = -1; if (wxNow() === '強風') d += 2; log('🍃 向かい風で ' + d + 'マス もどる'); }
  for (var i = 0; i < d; i++) {
    p.pos = (p.pos + dir + ST.sq) % ST.sq; var s = G.sq[p.pos];
    if (dir > 0 && s.k === 'gate') { p.gates[s.i] = 1; }
    if (dir > 0 && s.k === 'castle') { passCastle(p); if (G.over) break; }
    if (p.fpay && i < d - 1 && s.own === o.k) { var fp = Math.min(o.gold, s.lv * 10); o.gold -= fp; p.gold += fp; log('👣 足あと +' + fp + 'G'); }
    if (s.blk && s.blk.by !== p.k && i < d - 1) { s.blk = null; log('🚧 通せんぼで 止まった'); render(); break; }
    render(); await sleep(170);
  }
  if (gen !== GEN || G.over) { render(); if (G.over && !HEADLESS) finish(); return; }
  var s = G.sq[p.pos];
  if (s.warp && G.round <= s.warp.r) { p.pos = s.warp.to; log('🌀 ワープ！'); s = G.sq[p.pos]; render(); await sleep(300); }
  if (s.trap && s.own >= 0 && s.own !== p.k) { await fireTrap(p, s); s = G.sq[p.pos]; render(); await sleep(400); }
  if (gen !== GEN || G.over) { render(); if (G.over && !HEADLESS) finish(); return; }
  // ③ 止まったマス（カード1枚まで）
  G.phase = 'stop'; G.phaseUsed = false; render();
  if (p.me) { await humanPhase(p, 'stop'); }
  else {
    await sleep(450);
    var b = aiPick(p, 'stop');
    if (b) { var cb = v2(b.id); if (cb.t === 'c') { if (s.own < 0) await place(p, b.id); else await attack(p, b.id); } else await useCard(p, b.id, b.tg, b.src); render(); await sleep(600); }
    if (!G.over && s.own === p.k && s.lv < 3 && p.gold >= LVUP[s.lv] + 60) levelUp(p);
  }
  if (gen !== GEN || G.over) { render(); if (G.over && !HEADLESS) finish(); return; }
  if (!G.tollPaid) payToll(p);
  // ④ おわり
  endTurnTicks(p); checkLands();
  if (G.turn === 1) G.round++;
  G.turn = 1 - G.turn;
  if (G.round > ROUNDCAP && !G.over) { var a0 = asset(0), a1 = asset(1); endGame(a0 >= a1 ? 0 : 1, ROUNDCAP + 'ラウンドで 資産が 多いほう'); }
  render();
  if (G.over) { if (!HEADLESS) finish(); return; }
  await sleep(250);
  return turn();
}

/* ---------- 画面（人の 番） ---------- */
var SEL = null, SELJ = -1, SELSRC = 'h', RES = null, PICKT = null, PICKS = [];
function humanPhase(p, phase) {
  return new Promise(function (res) { RES = function () { RES = null; SEL = null; PICKT = null; PICKS = []; res(); }; render(); });
}
function modal(html) { var o = document.createElement('div'); o.id = 'bdo'; o.innerHTML = '<div class="bx">' + html + '</div>'; document.body.appendChild(o); bindK(o); return o; }
function toast(html) { var t = document.getElementById('b2toast'); if (t) t.remove(); t = document.createElement('div'); t.id = 'b2toast'; t.innerHTML = html; document.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.remove(); }, 2600); }
function bindK(root) { root.querySelectorAll('ruby.b2k').forEach(function (r) { if (r.closest('button')) return; r.onclick = function (e) { e.stopPropagation(); var g = GL[r.dataset.k]; if (g) toast('<b>' + esc(r.dataset.k) + '</b>（' + esc(g[0]) + '）<br>' + esc(g[1]) + '<br><small>' + esc(g[2]) + '</small>'); }; }); }
function cardImg(d) { return 'img/' + (d.img || String(d.id).replace(/~u$/, '')) + '.webp'; }
function miniCard(id, opt) {
  var c = v2(id); opt = opt || {};
  var cost = G && G.pl ? costOf(G.pl[0], c) : c.cost;
  if (window.YBoard && YBoard.card && id !== 'tok_yak') return YBoard.card(id, { w: opt.w || 74, cost: '⚡' + cost });
  return '<div class="b2mc">' + esc(c.name) + ' ⚡' + cost + '</div>';
}
function sqPos(i) { // 外まわりの マス → グリッドの 行・列（城は 左下、時計まわり）
  var W = ST.w, H = ST.h;
  if (i < H) return { r: H - i, c: 1 };            // 左の列（下→上）
  i -= H; if (i < W - 1) return { r: 1, c: 2 + i }; // 上の行（左→右）
  i -= W - 1; if (i < H - 1) return { r: 2 + i, c: W }; // 右の列（上→下）
  i -= H - 1; return { r: H, c: W - 1 - i };       // 下の行（右→左）
}
var WXI = { '晴れ': '☀', '雨': '🌧', '強風': '🌪' };
function render() {
  if (HEADLESS || !G) return; var root = $('#bd.b2'); if (!root) return;
  var p = G.pl[G.turn], me = G.pl[0], my = G.turn === 0 && RES;
  // 盤面
  var h = '';
  G.sq.forEach(function (s) {
    var ps = sqPos(s.i), cls = 'b2sq' + (s.own >= 0 ? ' o' + s.own : '') + (PICKT && PICKT.indexOf(s) >= 0 ? ' pk' : '') + (PICKS.indexOf(s) >= 0 ? ' pkd' : '');
    var bg = s.k === 'castle' ? '#ffd23f' : s.k === 'gate' ? '#c9a46a' : ELC[s.el];
    var inner = s.k === 'castle' ? '<span class="ic">🏯</span>' : s.k === 'gate' ? '<span class="ic">⛩</span>' : '';
    if (s.cr) inner += '<img src="' + cardImg(DEFS()[s.cr.id] || { id: s.cr.id }) + '" alt=""><span class="hp">⚔' + s.cr.st + ' ❤' + s.cr.hp + '</span>';
    else if (s.k === 'land') inner += '<span class="el">' + (s.seed ? '🌱' : s.rsv ? '📛' : ELI[s.el]) + '</span>';
    if (s.lv) inner += '<span class="lv">' + '★'.repeat(s.lv) + '</span>';
    var mk = (s.trap && s.own === 0 ? '🪤' : '') + (s.prot ? '🛡' : '') + (s.bomb ? '💣' : '') + (s.blk ? '🚧' : '') + (s.warp ? '🌀' : '') + (s.sis >= 0 ? '🔗' : '');
    if (mk) inner += '<span class="tr">' + mk + '</span>';
    var tk = G.pl.filter(function (q) { return q.pos === s.i; }).map(function (q) { return '<i class="tk t' + q.k + '"></i>'; }).join('');
    h += '<div class="' + cls + '" data-i="' + s.i + '" style="grid-row:' + ps.r + ';grid-column:' + ps.c + ';--bg:' + bg + '">' + inner + tk + '</div>';
  });
  var wn = wxNow(), w = wn ? WXI[wn] + ' ' + kt(wn) : '';
  h += '<div class="b2mid" style="grid-row:2/' + ST.h + ';grid-column:2/' + ST.w + '"><div class="b2st">' + ST.icon + ' ' + esc(ST.name) + (w ? '　' + w : '') + '</div><div class="b2goal">' + kt(ST.win === 'asset' ? '目標：資産 ' + ST.goal + 'G で 城' : '目標：土地 ' + ST.goal + 'つ 同時') + '　R' + G.round + '</div><div id="b2dice" class="b2dice"></div></div>';
  var b = $('.b2brd', root); b.style.gridTemplateColumns = 'repeat(' + ST.w + ',1fr)'; b.style.gridTemplateRows = 'repeat(' + ST.h + ',1fr)'; b.style.aspectRatio = ST.w + '/' + ST.h; b.innerHTML = h;
  b.querySelectorAll('.b2sq').forEach(function (e) { e.onclick = function () { tapSq(G.sq[+e.dataset.i]); }; });
  // プレイヤー
  $('.b2pls', root).innerHTML = G.pl.map(function (q) {
    var goal = ST.win === 'asset' ? '資産 ' + asset(q.k) + '/' + ST.goal : '土地 ' + lands(q.k).length + '/' + ST.goal;
    var st = (q.curse ? '<br>😈' + kt(CN[q.curse.k][0]) + '（' + q.curse.n + '）' : '') + (q.gNext ? ' ⏳+' + q.gNext : '') + (q.ins ? ' 🛡' : '') + (q.hw ? ' 🍃' : '') + (q.capNext ? ' ⛔' : '');
    return '<div class="b2pl t' + q.k + (G.turn === q.k ? ' on' : '') + '"><b>' + esc(q.name) + '</b> 🪙' + q.gold + '<br>' + kt(goal) + (ST.gim === 'gate' ? '<br>⛩' + Object.keys(q.gates).length + '/2' : '') + '<br>⚡' + (G.turn === q.k ? q.en : ENERGY) + '　🃏' + q.hand.length + st + '</div>';
  }).join('');
  // 行動
  var a = '';
  if (my) {
    var s = G.sq[me.pos];
    a += '<div class="b2ph">' + (G.phase === 'pre' ? kt('① サイコロの 前：カードを 1枚 使える') : kt('③ 止まった マス：カードを 1枚 使える')) + '<br>⚡' + me.en + '　' + kt('カード') + ' ' + me.used + '/' + me.cap + (me.nextEq.length ? '　🃏' + kt('装備') + me.nextEq.length + '（次に 出す クリーチャーへ）' : '') + '</div>';
    if (SEL) { var c = v2(SEL); a += '<div class="b2sel"><b>' + esc(c.name) + '</b> ⚡' + costOf(me, c) + (SELSRC === 'd' ? ' ⚰' : '') + '　' + kt(TYN[c.t]) + (c.t === 'c' ? '　' + ELI[c.el] + '⚔' + c.st + '❤' + c.hp : '') + '<div class="b2tx">' + kt(cardText(c)).replace(/\n/g, '<br>') + '</div>' + (PICKT ? '' : canPlay(me, SEL, G.phase, SELSRC) ? '<button class="b g" id="b2use">' + useLabel(me, c) + '</button>' : '<small>' + kt(whyNot(me, SEL)) + '</small>') + '</div>'; }
    if (PICKT) {
      a += '<p class="b2msg">' + kt('光っている マスを タップして 選ぶ') + (tgKinds(me, v2(SEL)).length > 1 ? '（' + (PICKS.length + 1) + '/' + tgKinds(me, v2(SEL)).length + '）' : '') + '</p>';
      if (v2(SEL).t === 'e' && G.phase === 'pre' && me.hand.some(function (x) { return v2(x).t === 'c'; })) a += '<button class="b k" id="b2next">🃏 ' + kt('次に 出す クリーチャーに つける') + '</button>';
      a += '<button class="b k" id="b2cancel">やめる</button>';
    }
    if (G.phase === 'pre') a += '<button class="b p" id="b2roll">🎲 ' + (me.mv ? kt('進む') + ' 数を ' + kt('選ぶ') : 'サイコロを ふる') + '</button>';
    else {
      if (s.own === 0 && s.lv < 3) a += '<button class="b k" id="b2lv"' + (me.gold >= LVUP[s.lv] ? '' : ' disabled') + '>⬆ レベル' + (s.lv + 1) + '（' + LVUP[s.lv] + 'G）</button>';
      var tl = tollAt(s) * (G.tollMul || 1); if (G.halfToll) tl = Math.round(tl / 2); if (me.freeToll) tl = 0; if (opp(me).toll2) tl *= 2;
      a += '<button class="b p" id="b2end">' + (s.own === 1 && s.cr && !G.tollPaid ? kt('通行料 ' + tl + 'G を はらって おわる') : kt('ターンを おわる')) + '</button>';
    }
  } else a = '<div class="b2ph">' + esc(p.name) + 'の 番…</div>';
  var ac = $('.b2act', root); ac.innerHTML = a;
  if ($('#b2use', ac)) $('#b2use', ac).onclick = useSel;
  if ($('#b2next', ac)) $('#b2next', ac).onclick = function () { var id = SEL, src = SELSRC; PICKT = null; PICKS = []; SEL = null; useCard(me, id, ['next'], src).then(function () { render(); }); };
  if ($('#b2cancel', ac)) $('#b2cancel', ac).onclick = function () { PICKT = null; PICKS = []; render(); };
  if ($('#b2roll', ac)) $('#b2roll', ac).onclick = function () { sfx('tap'); RES && RES(); };
  if ($('#b2end', ac)) $('#b2end', ac).onclick = function () { sfx('tap'); RES && RES(); };
  if ($('#b2lv', ac)) $('#b2lv', ac).onclick = function () { if (levelUp(me)) render(); };
  // 手札（＋ 墓地から 脱出 できる カード）
  var hd = $('.b2hand', root), ops = opts(me);
  hd.innerHTML = ops.map(function (op, n) { var ok = my && canPlay(me, op.id, G.phase, op.src); return '<button class="b2c' + (SEL === op.id && SELJ === op.j && SELSRC === op.src ? ' sel' : '') + (ok ? ' ok' : '') + (op.src === 'd' ? ' ds' : '') + '" data-n="' + n + '">' + (op.src === 'd' ? '<span class="b2esc">⚰</span>' : '') + miniCard(op.id) + '</button>'; }).join('');
  hd.querySelectorAll('.b2c').forEach(function (e) { e.onclick = function () { var op = ops[+e.dataset.n]; SELJ = op.j; SELSRC = op.src; SEL = op.id; PICKT = null; PICKS = []; sfx('tap'); render(); }; });
  bindK(root);
}
function useLabel(p, c) { var s = G.sq[p.pos]; if (c.t === 'c') return s.own < 0 ? '置く' : '⚔ 攻める'; return '使う'; }
function whyNot(p, id) {
  var c = v2(id), s = G.sq[p.pos], f = c.fx || {};
  if (p.used >= p.cap) return 'この ターンは もう ' + p.cap + '枚 使った。'; if (G.phaseUsed) return 'この 場面では もう 1枚 使った。'; if (costOf(p, c) > p.en) return '⚡が たりない。';
  if (c.t === 'c') { if (G.phase === 'pre') return 'クリーチャーは 止まった マスで 使う。'; if (s.k !== 'land') return 'ここには 置けない。'; if (s.own === p.k) return '自分の 土地には もう いる。'; if (s.rsv && s.rsv.p === p.k) return '予約札が あって 置けない。'; if (has(c, '防御型')) return '防御型は 攻められない。'; }
  if (c.t === 's') { if (cursed(p, 'cSeal')) return '呪い「封印」で 呪文を 使えない。'; if ((f.mv || f.fpay)) return 'サイコロの 前に 使う。'; if (f.gates) return '関所の ある ステージだけ。'; return '使える 相手や 場所が ない。'; }
  return 'いまは 使えない。';
}
async function useSel() {
  var me = G.pl[0], id = SEL, src = SELSRC, c = v2(id); if (!canPlay(me, id, G.phase, src)) return;
  if (c.t === 'c') { var s = G.sq[me.pos]; SEL = null; if (s.own < 0) await place(me, id); else { var r = battle(mkCr(id, me.nextEq), s, me); await attack(me, id); toast(r.win ? '🏆 勝った！' : '🛡 守られた…'); } render(); if (G.over) { finish(); } return; }
  var tg = targets(me, c, []);
  if (!tgKinds(me, c).length || (!tg.length && c.t === 's')) { SEL = null; await useCard(me, id, [], src); render(); if (G.over) finish(); return; }
  PICKS = []; PICKT = tg; render();
}
async function tapSq(s) {
  if (PICKT && PICKT.indexOf(s) >= 0 && SEL) {
    var me = G.pl[0], c = v2(SEL); PICKS.push(s);
    var ks = tgKinds(me, c);
    if (PICKS.length < ks.length) { PICKT = targets(me, c, PICKS); render(); return; }
    var id = SEL, src = SELSRC, pk = PICKS.slice(); PICKT = null; PICKS = []; SEL = null;
    await useCard(me, id, pk, src); render(); if (G.over) finish(); return;
  }
  if (s.cr) { var c2 = v2(s.cr.id); var m = modal('<div class="b2det"><img src="' + cardImg(c2.d) + '" alt=""><div><b>' + esc(c2.name) + '</b>　' + (s.own === 0 ? 'あなた' : 'ロボ') + 'の ' + kt('土地') + '<br>' + ELI[s.cr.el] + ' ⚔' + s.cr.st + ' ❤' + s.cr.hp + '/' + s.cr.max + '　★' + s.lv + '<br>' + kt('土地') + '：' + ELI[s.el] + kt(s.el) + '　' + kt('通行料') + ' ' + tollAt(s) + 'G' + (s.hb || s.sb ? '<br>' + kt('守るとき') + ' ⚔+' + s.sb + ' ❤+' + s.hb : '') + (s.inc ? '<br>' + kt('城を 通るたび') + ' +' + s.inc + 'G' : '') + (s.prot ? '<br>🛡' + kt('結界') : '') + '<div class="b2tx">' + kt(cardText({ t: 'c', ab: s.cr.ab, rew: s.cr.rew })).replace(/\n/g, '<br>') + '</div></div></div><div class="row"><button class="b k" id="b2cl">とじる</button></div>'); $('#b2cl', m).onclick = function () { m.remove(); }; }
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
'#bd.b2 .b2sq.pkd{outline:3px solid #fff}#bdo .b2pick{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-height:52vh;overflow:auto;overscroll-behavior:contain}#bdo .b2pick .b2c{padding:0;border:3px solid transparent;border-radius:10px;background:none}#bdo .b2pick .b2c.sel{border-color:#ffd23f}#bd.b2 .b2c{position:relative}#bd.b2 .b2c.ds{border-style:dashed;border-color:#8a86a8}#bd.b2 .b2esc{position:absolute;left:2px;top:0;z-index:2;font-size:14px}',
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
      '・手札は 7枚まで ふえる。デッキは いまの デッキを そのまま 使う。',
      '・カードの 効果は 1枚ずつ ちがう（まとめない）。数字だけ この ルールに あわせて ある。'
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
async function sim(n) { HEADLESS = true; var st = STAGES[n - 1]; newGame(n, npcDeck(st), npcDeck(st)); G.pl[0].me = false; G.pl[0].name = '先手'; G.pl[1].name = '後手'; await turn(); return { winner: G.winner, round: G.round, why: G.why, battles: G.stats.battles, used: G.stats.used, a0: asset(0), a1: asset(1) }; }
window.YBoard2 = { open: open, start: start, _sim: sim, _logmax: function (n) { LOGMAX = n; }, _v2: v2, _stages: STAGES, _G: function () { return G; } };
})();
