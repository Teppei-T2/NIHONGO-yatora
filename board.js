/* にほんごヤトラ「ヤトラ・ボード」: ガチャで集めたキャラをカードにして戦う、すごろく＋陣取りのカードゲーム（オリジナル）。
   ねらい: ロジック（どのカードをいつ使うか）と計算（通行料・攻撃力・ボーナス）の練習。文章は全部日本語、漢字の語はタップで ネパール語・英語。
   いまは NPC 対戦のみ。オンライン対戦は サーバー側ができたら追加する（この画面に入口だけある）。 */
(function () {
'use strict';
var D = window.DATA;
var $ = function (s, r) { return (r || document).querySelector(s); };
var IMG = function (c) { return 'img/' + c + '.webp'; };
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function rnd(n) { return Math.floor(Math.random() * n); }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// ゲームの通し番号。やめた（または新しく始めた）ゲームの 待ち時間は もう進まない（古いゲームが 裏で動きつづけないように）
var GEN = 0;
function sleep(ms) { var g = GEN; return new Promise(function (r) { setTimeout(function () { if (g === GEN) r(); }, ms); }); }
function r10(x) { return Math.round(x / 10) * 10; }
function sfx(k) { try { window.YT && YT.sfx && YT.sfx[k] && YT.sfx[k](); } catch (e) {} }

/* ---------- 漢字の語（タップで よみ・ネパール語・英語） ---------- */
var GL = {
'攻撃力':['こうげきりょく','आक्रमण शक्ति','attack power'],'体力':['たいりょく','शारीरिक शक्ति (HP)','HP / stamina'],'戦闘':['せんとう','लडाइँ','battle'],
'土地':['とち','जमिन','land'],'空き地':['あきち','खाली जमिन','empty land'],'通行料':['つうこうりょう','बाटो शुल्क','toll'],'召喚':['しょうかん','बोलाउनु (राख्नु)','summon'],
'属性':['ぞくせい','तत्त्व','element'],'火':['ひ','आगो','fire'],'水':['みず','पानी','water'],'地':['ち','माटो / जमिन','earth'],'風':['かぜ','हावा','wind'],'無':['む','केही नभएको','none'],
'自分':['じぶん','आफू','yourself'],'相手':['あいて','विपक्षी','opponent'],'全回復':['ぜんかいふく','पूरै निको','full recovery'],'回復':['かいふく','निको हुनु','recovery'],
'手札':['てふだ','हातका कार्ड','hand (cards)'],'獲得':['かくとく','प्राप्त गर्नु','to gain'],'周回':['しゅうかい','चक्कर','lap'],'関所':['せきしょ','जाँच चौकी','checkpoint'],
'城':['しろ','किल्ला','castle'],'能力':['のうりょく','क्षमता','ability'],'装備':['そうび','उपकरण / हतियार','equipment'],'呪文':['じゅもん','मन्त्र','spell'],'罠':['わな','पासो','trap'],
'効果':['こうか','प्रभाव','effect'],'発動':['はつどう','सक्रिय हुनु','to trigger'],'先制':['せんせい','पहिले आक्रमण','first strike'],'貫通':['かんつう','छेड्नु','pierce'],
'強打':['きょうだ','कडा प्रहार','heavy blow'],'防御型':['ぼうぎょがた','रक्षा गर्ने प्रकार','defender type'],'無効':['むこう','निष्प्रभावी','nullify / no effect'],'収入':['しゅうにゅう','आम्दानी','income'],
'反撃':['はんげき','प्रतिआक्रमण','counterattack'],'飛行':['ひこう','उड्नु','flying'],'突撃':['とつげき','धावा बोल्नु','charge'],'吸血':['きゅうけつ','रगत चुस्नु','life drain'],'毒':['どく','विष','poison'],'守護':['しゅご','रक्षा','protection'],'再生':['さいせい','पुनर्जीवन','regeneration'],'知恵':['ちえ','बुद्धि','wisdom'],'遺産':['いさん','विरासत','inheritance'],'群れ':['むれ','बथान','herd'],'接死':['せっし','छोएरै मार्ने','deathtouch'],'二段攻撃':['にだんこうげき','दुई पटक आक्रमण','double strike'],'破壊不能':['はかいふのう','नटुट्ने','indestructible'],'到達':['とうたつ','पुग्ने','reach'],'絆魂':['はんこん','जीवन बन्धन','lifelink'],'武士道':['ぶしどう','बुशिदो','bushido'],'側面攻撃':['そくめんこうげき','छेउबाट आक्रमण','flanking'],'吸収':['きゅうしゅう','सोस्ने','absorb'],'果敢':['かかん','साहसी','prowess'],'孤高':['ここう','एक्लो','lone'],'火よけ':['ひよけ','आगो रोक्ने','fire ward'],'水よけ':['みずよけ','पानी रोक्ने','water ward'],'風よけ':['かぜよけ','हावा रोक्ने','wind ward'],'地よけ':['ちよけ','माटो रोक्ने','earth ward'],'巨人殺し':['きょじんごろし','राक्षस मार्ने','giant slayer'],'怒り':['いかり','रिस','enrage'],'番人':['ばんにん','पहरेदार','guardian'],'先駆け':['さきがけ','अगुवा','vanguard'],'盾割り':['たてわり','ढाल फुटाउने','shield breaker'],'呪いよけ':['のろいよけ','श्राप रोक्ने','curse ward'],'成長':['せいちょう','बढ्ने','growth'],'夜行性':['やこうせい','रातको','nocturnal'],'鉄壁':['てっぺき','फलामे पर्खाल','iron wall'],'雷撃':['らいげき','चट्याङ','lightning'],'癒し手':['いやして','निको पार्ने','healer'],'盗人':['ぬすびと','चोर','thief'],'墓守':['はかもり','चिहान रक्षक','gravekeeper'],'偵察':['ていさつ','जासुसी','scout'],'突風':['とっぷう','हुरी','gust'],'地鳴り':['じなり','भुइँचालो','tremor'],'商売':['しょうばい','व्यापार','trade'],'探索':['たんさく','खोज','explore'],'形見':['かたみ','सम्झना','keepsake'],'呪い返し':['のろいがえし','श्राप फर्काउने','curse back'],'遺言':['ゆいごん','अन्तिम इच्छा','last will'],'親和':['しんわ','मेल','affinity'],'召集':['しょうしゅう','बोलाउने','convoke'],'占術':['せんじゅつ','भविष्य हेर्ने','scry'],'貧乏':['びんぼう','गरिबी','poverty'],'重税':['じゅうぜい','भारी कर','heavy tax'],'もろさ':['もろさ','कमजोरी','frailty'],'腐敗':['ふはい','सड्नु','decay'],'除外':['じょがい','बाहिर','exile'],'墓地':['ぼち','चिहान','graveyard'],
'看板':['かんばん','साइनबोर्ड','signboard'],'道連れ':['みちづれ','सँगै लैजानु','take down together'],'倍':['ばい','गुणा','times'],'半分':['はんぶん','आधा','half'],
'支払う':['しはらう','तिर्नु','to pay'],'支払':['しはら','तिर्नु','pay'],'引く':['ひく','तान्नु (कार्ड)','to draw'],'捨てる':['すてる','फाल्नु','to discard'],'捨てさせる':['すてさせる','फाल्न लगाउनु','make discard'],
'休み':['やすみ','विश्राम (पालो छुट्छ)','rest (skip a turn)'],'次':['つぎ','अर्को','next'],'進む':['すすむ','अघि बढ्नु','to advance'],'奪う':['うばう','खोस्नु','to steal'],
'価値':['かち','मूल्य','value'],'費用':['ひよう','खर्च','cost'],'変える':['かえる','बदल्नु','to change'],'上げる':['あげる','बढाउनु','to raise'],'勝利':['しょうり','जित','victory'],
'目標':['もくひょう','लक्ष्य','goal'],'資産':['しさん','सम्पत्ति','total assets'],'連鎖':['れんさ','शृङ्खला','chain'],'全部':['ぜんぶ','सबै','all'],'受けない':['うけない','नपाउने','not receive'],
'与える':['あたえる','दिनु','to deal'],'倒す':['たおす','ढाल्नु','to defeat'],'倒された':['たおされた','ढालियो','was defeated'],'上限':['じょうげん','अधिकतम सीमा','limit'],'振る':['ふる','फाल्नु (पासा)','to roll'],
'振り':['ふり','फाल्नु (पासा)','roll'],'出た目':['でため','पासाको अंक','number rolled'],'合計':['ごうけい','जम्मा','total'],'先':['さき','पहिले','first / ahead'],'攻撃':['こうげき','आक्रमण','attack'],
'中':['ちゅう','भित्र / बेला','during'],'得る':['える','पाउनु','to get'],'毎':['まい','हरेक','every'],'枚':['まい','वटा (कार्ड)','(counter for cards)'],'体':['たい','वटा (प्राणी)','(counter for creatures)'],
'土地ボーナス':['とちボーナス','जमिन बोनस','land bonus'],'宝':['たから','खजाना','treasure'],'台風':['たいふう','आँधी','typhoon'],'道':['みち','बाटो','road'],'迷った':['まよった','बाटो बिराएँ','got lost'],
'計算':['けいさん','हिसाब','calculation'],'正解':['せいかい','सही उत्तर','correct answer'],'税金':['ぜいきん','कर','tax'],'近道':['ちかみち','छोटो बाटो','shortcut'],'落とし物':['おとしもの','हराएको सामान','lost item'],
'届けた':['とどけた','पुर्यायो','delivered'],'お礼':['おれい','धन्यवाद (उपहार)','thanks / reward'],'当たった':['あたった','पर्यो (जित्यो)','won (lottery)'],'宝くじ':['たからくじ','चिट्ठा','lottery'],
'来た':['きた','आयो','came'],'終了':['しゅうりょう','अन्त्य','end'],'残り':['のこり','बाँकी','remaining'],'番':['ばん','पालो','turn'],'選ぶ':['えらぶ','छान्नु','to choose'],
'使う':['つかう','प्रयोग गर्नु','to use'],'条件':['じょうけん','सर्त','condition'],'初期':['しょき','सुरुको','initial'],'資金':['しきん','पूँजी','funds'],'達成':['たっせい','प्राप्ति','achievement'],
'到着':['とうちゃく','पुग्नु','arrival'],'位置':['いち','स्थान','position'],'種類':['しゅるい','प्रकार','type'],'対戦':['たいせん','प्रतिस्पर्धा','match'],'結果':['けっか','नतिजा','result'],
'通過':['つうか','पार गर्नु','passing'],'場合':['ばあい','अवस्थामा','in case'],'以上':['いじょう','भन्दा बढी','or more'],'最大':['さいだい','अधिकतम','maximum'],'設置':['せっち','राख्नु','to set'],
'止まった':['とまった','रोकियो','stopped'],'選んだ':['えらんだ','छानेको','chosen'],'足す':['たす','जोड्नु','to add'],'持つ':['もつ','राख्नु','to hold']
};
var GK = Object.keys(GL).sort(function (a, b) { return b.length - a.length; });
function kt(s) {
  var out = '', i = 0;
  while (i < s.length) {
    var hit = null;
    for (var k = 0; k < GK.length; k++) { if (s.substr(i, GK[k].length) === GK[k]) { hit = GK[k]; break; } }
    if (hit && /[一-龯々]/.test(hit)) { out += '<ruby class="kw" data-k="' + hit + '">' + hit + '<rt>' + GL[hit][0] + '</rt></ruby>'; i += hit.length; }
    else { out += esc(s[i]); i++; }
  }
  return out;
}

/* ---------- カード ---------- */
var TY = { c: 'クリーチャー', e: '装備', l: '土地', s: '呪文', t: '罠' };
var EL = { '火': '#ff5a36', '水': '#2f8bff', '地': '#b07a2a', '風': '#1fbf6b', '無': '#8a86a8' };
var AB = {
 '先制': '先制：戦闘で先に攻撃する。', '強打': '強打：攻撃するとき、攻撃力が1.5倍。', '貫通': '貫通：相手の土地ボーナスを無効にする。',
 '防御型': '防御型：攻撃できない（土地を守る専用）。', '呪文無効': '呪文無効：呪文のダメージを受けない。', '収入': '収入：自分が城を周回するたびに 30ゴールドを獲得。',
 '看板': '看板：この土地の通行料が1.5倍。', '道連れ': '道連れ：戦闘で倒されたとき、相手も倒す。',
 '反撃': '反撃：守るとき、攻撃力が1.5倍。', '飛行': '飛行：攻めるとき、相手の先制と 土地の守り（＋攻撃力・＋体力）を受けない。', '突撃': '突撃：攻めて勝ったとき、あまったダメージ × 2 ゴールドを 相手から奪う。',
 '吸血': '吸血：ダメージを与えたら、その半分だけ 体力が回復する。', '毒': '毒：ダメージを与えて 相手が生き残ったら、さらに 20ダメージ。', '守護': '守護：戦闘で 最初に受けるダメージを 1回だけ 0にする。',
 '再生': '再生：自分が城を周回するたびに、体力+20（最大まで）。', '知恵': '知恵：召喚したとき、占術3（山札の上3枚を見て、残すか 墓地へ）。', '遺産': '遺産：倒れたとき、持ち主が 60ゴールドを得る。', '群れ': '群れ：同じ属性の 自分の土地1つにつき 攻撃力+10（最大+30）。', '接死': '接死：ダメージを1でも与えたら、相手を倒す（守護で0にされたら効かない）。',
 '二段攻撃': '二段攻撃：戦闘で 2回 攻撃する。', '破壊不能': '破壊不能：戦闘で 体力が0になっても 1回だけ 体力1で 残る。', '到達': '到達：守るとき、相手の 飛行を 無効にする。', '絆魂': '絆魂：与えたダメージの分 持ち主の ゴールドが ふえる。', '武士道': '武士道：戦闘で 攻撃力+10・体力+10。', '側面攻撃': '側面攻撃：攻めるとき、守るクリーチャーの 攻撃力−10。', '吸収': '吸収：受けるダメージを 毎回 10へらす。', '果敢': '果敢：このターン 呪文を使っていたら、攻めるとき 攻撃力+20。', '孤高': '孤高：自分の土地が 2つ以下なら、戦闘で 攻撃力+20・体力+20。', '火よけ': '火よけ：火の クリーチャーから ダメージを 受けない。', '水よけ': '水よけ：水の クリーチャーから ダメージを 受けない。', '風よけ': '風よけ：風の クリーチャーから ダメージを 受けない。', '地よけ': '地よけ：地の クリーチャーから ダメージを 受けない。', '巨人殺し': '巨人殺し：体力60以上の 相手と 戦うとき、攻撃力+30。', '怒り': '怒り：体力が 減っているとき、攻撃力+20。', '番人': '番人：守るとき、攻撃力+20。', '先駆け': '先駆け：攻めるとき、先制（先に攻撃）。', '盾割り': '盾割り：相手の 守護を 無視する。', '呪いよけ': '呪いよけ：衰弱・腐敗・もろさ の 呪いを 受けない。', '成長': '成長：自分が 城を 周回するたびに、守るときの 攻撃力+10（最大+30）。', '夜行性': '夜行性：偶数の ラウンドでは 攻撃力+20。', '鉄壁': '鉄壁：攻めるとき、相手の 先制を 受けない。', '雷撃': '雷撃：召喚したとき、相手の クリーチャー1体に 20ダメージ。', '癒し手': '癒し手：召喚したとき、自分の クリーチャー全部の 体力+20。', '盗人': '盗人：召喚したとき、相手の 手札を 1枚 捨てさせる（次の 補充も 1枚 へる）。', '墓守': '墓守：召喚したとき、自分の 墓地の カードを 1枚 手札に もどす。', '偵察': '偵察：召喚したとき、相手の 山札の上 2枚を 墓地へ。', '突風': '突風：召喚したとき、相手を 2マス 後ろへ もどす。', '地鳴り': '地鳴り：召喚したとき、相手の 土地1つの レベル−1。', '商売': '商売：召喚したとき、次の 自分のターンに 30ゴールド。', '探索': '探索：召喚したとき、1枚 引いて 1枚 捨てる。', '形見': '形見：倒れたとき、持ち主の 次の 手札の補充が 1枚 多くなる。', '呪い返し': '呪い返し：倒れたとき、相手の 手札を 1枚 捨てさせる（次の 補充も 1枚 へる）。', '遺言': '遺言：倒れたとき、次の 持ち主のターンに 50ゴールド。', '親和': '親和：自分の 土地1つにつき 費用−10。', '召集': '召集：自分の クリーチャー1体につき 費用−10。'
};
// 呪い（プレイヤーにかかる・1人1つ・相手のターンで数える）BOARD_SPEC 8-2
var CURSE = { cSlow: ['鈍足', 'サイコロの出た目が 1〜3 になる', 0], cSeal: ['封印', '呪文カードを使えない', 0], cWeak: ['衰弱', 'クリーチャーは 戦闘で攻撃力−10', 0], cPoor: ['不況', '土地の通行料が 半分', 0], bToll: ['繁栄', '自分の土地の通行料が 1.5倍', 1], cRot: ['腐敗', 'クリーチャー全部が ターンの終わりに 体力−10', 0], cLap: ['貧乏', '周回ボーナスが 半分', 0], cTax: ['重税', '呪文の費用+20G', 0], cFrail: ['もろさ', 'クリーチャーは 守るとき 体力−10', 0] };
function hasAb(id, a) { return !!(id && DEF[id] && DEF[id].ab && DEF[id].ab.indexOf(a) >= 0); }
function curseOf(f) { for (var k in CURSE) if (f[k]) return k; return null; }
function cursed(p, k) { return p.curse && p.curse.k === k; }
// [id, 種類, 費用, 属性, 攻撃力, 体力, 能力] / 装備・呪文・土地・罠・ソーサラー は [id, 種類, 費用, 効果]
var CD = [
 ['1f431','c',30,'風',20,30,''],['1f436','c',30,'地',30,30,''],['1f43c','c',40,'地',20,50,'防御型'],['1f439','c',20,'地',10,30,''],['1f427','c',30,'水',20,40,''],
 ['1f422','c',40,'水',10,60,'防御型'],['1f40c','c',20,'水',10,40,'防御型'],['1f418','c',60,'地',40,60,''],['1f98a','c',50,'火',30,40,'先制'],['1f42f','c',60,'火',50,40,'強打'],
 ['1f989','c',40,'風',30,30,'飛行'],['1f99c','c',30,'風',20,30,'収入'],['1f985','c',50,'風',40,30,'飛行'],['1f47b','c',40,'無',30,30,'守護'],['1f916','c',50,'無',30,50,'呪文無効'],
 ['1f432','c',80,'火',60,50,'強打'],['1f996','c',90,'地',70,50,'強打'],['1f47e','c',70,'無',50,50,'道連れ'],['1f984','c',80,'風',50,60,'貫通'],['1f409','c',110,'水',70,70,'先制,貫通'],
 ['1f479','c',100,'火',80,60,'強打'],['1f410','c',30,'地',20,30,''],['1f404','c',40,'地',20,50,'収入'],['1f412','c',30,'風',30,20,'先制'],['1f403','c',50,'水',40,50,''],
 ['1f99a','c',50,'風',30,40,'看板'],['1f98f','c',70,'地',50,60,'貫通'],['1f98b','c',20,'風',10,20,''],['1f99e','c',40,'水',30,40,''],['1f42a','c',40,'地',20,50,'収入'],
 ['1f43a','c',50,'風',40,30,'群れ'],['1f9a5','c',30,'地',10,50,'防御型'],['1f988','c',60,'水',50,40,'吸血'],['1f992','c',50,'地',30,50,''],['1f40b','c',80,'水',50,80,'呪文無効'],
 ['1f98d','c',70,'地',60,50,'反撃'],['1f9a3','c',90,'地',60,70,'貫通'],['1f981','c',100,'火',80,60,'先制'],['1f99b','c',100,'水',60,90,'反撃'],
 ['1fa98','e',20,{st:20}],['1f33a','e',20,{hp:30}],['1f38f','e',20,{st:30,hp:-10}],['1f3ee','e',20,{first:1}],['1f527','e',10,{st:10,hp:10}],['1f528','e',20,{st:20}],
 ['1f529','e',10,{hp:20}],['1fa9b','e',30,{nullEq:1}],['1f9ba','e',20,{hp:30}],['1f9ef','e',30,{nullAb:1}],
 ['2615','s',20,{heal:1}],['1f35b','s',20,{draw:2}],['1f95f','s',20,{gold:120}],['1fa81','s',30,{dmg:30}],['1f359','s',20,{gold:100}],['1f363','s',20,{draw:1,dice:2}],
 ['1f35c','s',20,{draw:2}],['1f361','s',20,{disc:1}],['1f375','s',20,{heal:1}],['1f362','s',10,{gold:50,draw:1}],['1f390','s',30,{dmg:30}],['1f38b','s',30,{steal:10}],
 ['1f391','s',20,{two:1}],['1f685','s',30,{dbl:1}],['1f9f0','s',20,{draw:2}],['1f69a','s',10,{dice:3}],['1f4b0','s',0,{gold:200}],
 ['1f6d5','l',60,{lv:1}],['1fab7','l',40,{el:1}],['1f3d4-fe0f','l',150,{lv:2}],['1f3ef','l',60,{lv:1}],['26e9-fe0f','l',80,{lv:1,heal:1}],['1f5fb','l',150,{lv:2}],
 ['1f9f1','l',60,{lv:1}],['1f69c','l',40,{el:1}],['1f3ed','l',60,{lv:1}],
 ['1f6a7','t',30,{rest:1}],['1f41d','t',30,{steal:50}],['1f40d','t',30,{tollx2:1}],['1f419','t',30,{disc:1}],['1f408-200d-2b1b','t',40,{disc:2}],
 ['1f9d9','o',0,{spellHalf:1}],['1f977','o',0,{noTrap:1}],['1f9da','o',0,{hand2:1}],['1f451','o',0,{tollUp:20}],['1fadb','o',0,{loseHalf:1}],
 ['1f9d1-200d-1f33e','o',0,{earthToll:30}],['1f9d1-200d-1f3ed','o',0,{lvCut:20}],['1f9d1-200d-1f527','o',0,{eqFree:1}],['1f1f3-1f1f5','o',0,{lap:100}]
];
var DEF = {};
function nameOf(id) { var c = (D.CHARS || []).find(function (x) { return x[0] === id; }); return c ? c[1] : id; }
function rareOf(id) { var c = (D.CHARS || []).find(function (x) { return x[0] === id; }); return c ? c[4] : 'N'; }
CD.forEach(function (r) {
  var d = { id: r[0], t: r[1], cost: r[2], name: nameOf(r[0]), rare: rareOf(r[0]) };
  if (r[1] === 'c') { d.el = r[3]; d.st = r[4]; d.hp = r[5]; d.ab = r[6] ? r[6].split(',') : []; } else d.fx = r[3];
  DEF[r[0]] = d;
});
// 効果の文字列 "lv:1,toll:30" → {lv:1, toll:30}
function parseFx(str) { var fx = {}; (str || '').split(',').forEach(function (kv) { if (!kv) return; var q = kv.split(':'); fx[q[0]] = isNaN(+q[1]) ? q[1] : +q[1]; }); return fx; }
// 費用 ＝ レア度の基本 ＋ 効果が1つ増えるごとに10G
function fxCost(t, rare, fx) { return COST[t][rare] + (t === 'o' ? 0 : 10 * Math.max(0, Object.keys(fx).length - 1)); }
// 以前からのガチャの 装備・呪文・土地・罠・ソーサラーは、重ならない効果（D.CARDFIX）に置きかえる
Object.keys(D.CARDFIX || {}).forEach(function (id) { var d = DEF[id]; if (!d) return; var a = D.CARDFIX[id].split('|'); d.t = a[0]; d.fx = parseFx(a[1]); });
// data_objs.js の追加オブジェクト（D.CARDSPEC）。費用はレア度で決まる
var COST = { c: null, e: { N: 10, R: 20, SR: 30, SSR: 40, EP: 50, LG: 60 }, s: { N: 10, R: 20, SR: 30, SSR: 40, EP: 50, LG: 60 }, l: { N: 40, R: 60, SR: 90, SSR: 140, EP: 180, LG: 220 }, t: { N: 20, R: 30, SR: 40, SSR: 50, EP: 60, LG: 70 }, o: { N: 0, R: 0, SR: 0, SSR: 0, EP: 0, LG: 0 } };
Object.keys(D.CARDFIX || {}).forEach(function (id) { var d = DEF[id]; if (d) d.cost = fxCost(d.t, d.rare, d.fx); });
Object.keys(D.CARDSPEC || {}).forEach(function (id) {
  var a = D.CARDSPEC[id].split('|'), ch = (D.CHARS || []).find(function (x) { return x[0] === id; }) || [];
  var d = { id: id, t: a[0], name: ch[1] || id, rare: ch[4] || 'N', img: ch[6], yomi: ch[7] };
  if (a[0] === 'c') { d.el = a[1]; d.cost = +a[2]; d.st = +a[3]; d.hp = +a[4]; d.ab = a[5] ? a[5].split(',') : []; }
  else {
    d.fx = parseFx(a[1]); d.cost = fxCost(a[0], d.rare, d.fx);
  }
  DEF[id] = d;
});
// はじめから使えるカード（ガチャが少なくても遊べるように）
DEF.kyak = { id: 'kyak', t: 'c', cost: 20, name: 'こヤク', el: '地', st: 20, hp: 30, ab: [], rare: 'N', masc: 1 };
DEF.tama = { id: 'tama', t: 's', cost: 0, name: 'ちょきん', fx: { gold: 60 }, rare: 'N', img: '1fa99' };
DEF.tok_yak = { id: 'tok_yak', t: 'c', cost: 0, name: 'こうし', yomi: 'こうし', el: '地', st: 10, hp: 20, ab: [], rare: 'N', tok: 1, img: '1f404' };
DEF.yaku = { id: 'yaku', t: 'o', cost: 0, name: 'ヤクまる', fx: { lap: 50 }, rare: 'N', masc: 1 };
// カードの見直し（CARD_DESIGN.md・data_bal.js）。費用・効果を上書きする
Object.keys(D.BAL || {}).forEach(function (id) { var d = DEF[id], b = D.BAL[id]; if (!d) return; for (var k in b) d[k] = b[k]; });
// v5.19（オーナー指示）：ソーサラーを やめて、みんな クリーチャーにする。
// もとの「ずっと効く能力」は、そのクリーチャーが 自分の土地に いるあいだだけ 効く（支援）。同じ効果は 重ならない（いちばん強い1体分だけ）。
// 初期資金+n は「召喚したとき +n÷3 ゴールド」（sumG）に かえた。費用は ほかのクリーチャーと同じ式：(攻撃力＋体力＋支援の点) ÷ レア度の倍率
var SORC = { // id: [属性, 攻撃力, 体力]
 '1f9d9': ['風', 30, 40], '1f977': ['風', 40, 30], '1f9da': ['風', 20, 50], '1f451': ['地', 40, 40], '1fadb': ['地', 30, 50],
 '1f9d1-200d-1f33e': ['地', 30, 40], '1f9d1-200d-1f3ed': ['火', 40, 40], '1f9d1-200d-1f527': ['火', 30, 40], '1f1f3-1f1f5': ['風', 30, 50],
 xhero0: ['火', 30, 30], xhero1: ['地', 20, 40], xhero2: ['水', 30, 30], xhero3: ['水', 20, 40], xhero4: ['地', 30, 40], xhero5: ['地', 40, 30],
 xhero6: ['風', 40, 30], xhero7: ['風', 40, 40], xhero8: ['水', 30, 40], xhero9: ['無', 40, 30], xhero10: ['無', 30, 40], xhero11: ['風', 30, 30],
 xhero12: ['水', 20, 40], xhero13: ['火', 30, 40], xhero14: ['地', 30, 30], xhero15: ['水', 30, 50], xhero16: ['火', 50, 30], xhero17: ['火', 50, 30],
 xhero18: ['風', 50, 30], xhero19: ['水', 40, 40], lg0: ['地', 50, 50], ep6: ['無', 40, 50], yaku: ['地', 20, 30]
};
var CMULT = { N: 2.0, R: 2.2, SR: 2.4, SSR: 2.6, EP: 2.8, LG: 3.0 };
// 支援の 価値点（tools/balance.js の creature() も d.auP を 足す）
var AUP = { lap: .5, tollUp: 1.5, earthToll: .6, fireToll: .6, waterToll: .6, windToll: .6, lvCut: 1, summonCut: 1, stAll: 2, hpAll: 1, sumG: 1, spellGold: 2,
  spellHalf: 40, noTrap: 25, hand2: 20, loseHalf: 30, eqFree: 35, mvSel: 80 };
function auPts(au) { var v = 0; for (var k in au) { var w = AUP[k] == null ? 20 : AUP[k]; v += w >= 20 ? w : w * (+au[k] || 0); } return v; }
Object.keys(DEF).forEach(function (id) {
  var d = DEF[id]; if (d.t !== 'o') return; var s = SORC[id] || ['無', 30, 30], au = Object.assign({}, d.fx);
  if (au.startGold) { au.sumG = Math.round(au.startGold / 3 / 10) * 10; delete au.startGold; }
  d.t = 'c'; d.el = s[0]; d.st = s[1]; d.hp = s[2]; d.ab = []; d.au = au; d.auP = auPts(au); delete d.fx;
  d.cost = Math.max(10, r10((d.st + d.hp + d.auP) / CMULT[d.rare]));
});
// ユニーク（CARD_DESIGN.md 4章）：もとのカードの強化版。id は「もとのid~u」。強さは もとの予算の 1.2倍まで
var UQ = '~u';
function baseId(id) { return String(id).replace(UQ, ''); }
function isU(id) { return String(id).indexOf(UQ) > 0; }
function mkU(d) {
  var u = JSON.parse(JSON.stringify(d)); u.id = d.id + UQ; u.u = 1; u.base = d.id; u.img = d.img || d.id;
  if (d.t === 'c') { var bo = Math.max(10, Math.floor((d.st + d.hp) * 0.2 / 10) * 10), bs = Math.floor(bo / 20) * 10; u.st = d.st + bs; u.hp = d.hp + bo - bs; }
  else if (d.t === 'e') { if (u.fx.st > 0) u.fx.st += 10; if (u.fx.hp > 0) u.fx.hp += 10; if (!(u.fx.st > 0) && !(u.fx.hp > 0)) u.fx.hp = 10; }
  else if (d.t === 's' || d.t === 't') u.cost = Math.max(0, d.cost - 10);
  else if (d.t === 'l') u.cost = Math.round(d.cost * 0.8 / 10) * 10;
  else if (d.t === 'o') Object.keys(u.fx).forEach(function (k) { if (typeof u.fx[k] === 'number' && u.fx[k] > 1) u.fx[k] = Math.round(u.fx[k] * 1.2 / 10) * 10; });
  return u;
}
Object.keys(DEF).forEach(function (id) { var d = DEF[id]; if (!d.masc && id !== 'tama') DEF[id + UQ] = mkU(d); });

function fxText(d) {
  var f = d.fx || {}, a = [];
  if (d.t === 'c') return (d.au ? auText(d.au) + (d.ab.length ? '\n' : '') : '') + (d.ab.length ? d.ab.map(function (x) { return AB[x]; }).join('\n') : d.au ? '' : '能力なし（バニラ）。');
  if (d.t === 'e') {
    if (f.st && f.hp) a.push('戦闘中、攻撃力' + (f.st > 0 ? '+' : '') + f.st + '、体力' + (f.hp > 0 ? '+' : '') + f.hp + '。');
    else if (f.st) a.push('戦闘中、攻撃力+' + f.st + '。'); else if (f.hp) a.push('戦闘中、体力+' + f.hp + '。');
    if (f.first) a.push('戦闘中、先制を得る。'); if (f.nullEq) a.push('相手の装備を無効にする。'); if (f.nullAb) a.push('相手の能力を無効にする。');
    if (f.pierce) a.push('攻めるとき、相手の土地ボーナスを無視する。'); if (f.regen) a.push('戦闘で生き残ったら、体力+30（最大まで）。'); if (f.gold) a.push('戦闘で生き残ったら、' + f.gold + 'ゴールドを獲得。');
    if (f.counter) a.push('守るとき、攻撃力が1.5倍（反撃）。'); if (f.drain) a.push('与えたダメージの半分だけ 体力が回復する（吸血）。'); if (f.poison) a.push('相手が生き残ったら さらに20ダメージ（毒）。'); if (f.shield) a.push('最初に受けるダメージを 1回だけ 0にする（守護）。');
    [['ds', '二段攻撃'], ['ind', '破壊不能'], ['reach', '到達'], ['life', '絆魂'], ['bsd', '武士道'], ['flank', '側面攻撃'], ['absorb', '吸収'], ['giant', '巨人殺し'], ['shatter', '盾割り'], ['guard', '番人'], ['van', '先駆け'], ['iron', '鉄壁'], ['rage', '怒り'], ['night', '夜行性'], ['pFire', '火よけ'], ['pWater', '水よけ'], ['pWind', '風よけ'], ['pEarth', '地よけ'], ['dt', '接死']].forEach(function (q) { if (f[q[0]]) a.push('戦闘中、' + AB[q[1]]); });
  }
  if (d.t === 's') {
    if (f.gold) a.push(f.gold + 'ゴールドを獲得する。'); if (f.draw) a.push('手札を' + f.draw + '枚引く。'); if (f.heal) a.push('自分のクリーチャー全部の体力を全回復する。');
    if (f.dmg) a.push('相手のクリーチャー1体に' + f.dmg + 'ダメージを与える。体力が0になったら、その土地は空き地になる。');
    if (f.mv) a.push('次の移動は サイコロを振らずに ' + f.mv.replace('-', '〜') + ' から 好きな目を選ぶ（何枚使っても、いちばん広い1枚だけ）。');
    if (f.dice) a.push('次のサイコロの出た目+' + f.dice + '。'); if (f.dbl) a.push('このターン、出た目を2倍にする。'); if (f.two) a.push('このターン、サイコロを2回振り、合計の目だけ進む。');
    if (f.steal) a.push('相手のゴールドの' + f.steal + '%を奪う。'); if (f.disc) a.push('相手の手札を' + f.disc + '枚捨てさせる（次の 補充も ' + f.disc + '枚 へる）。');
    if (f.dmgAll) a.push('相手のクリーチャー全部に' + f.dmgAll + 'ダメージ（結界の土地をのぞく）。'); if (f.lvDown) a.push('相手の土地1つのレベルを' + f.lvDown + '下げる（最低1）。');
    if (f.goldLand) a.push('自分の土地1つにつき' + f.goldLand + 'ゴールドを獲得。'); if (f.back) a.push('相手を' + f.back + 'マス後ろへもどす。');
    if (f.drainS) a.push('相手のクリーチャー1体に' + f.drainS + 'ダメージ。同じだけ ゴールドを得る。'); if (f.sac) a.push('自分のクリーチャー1体を 墓地へ送り、その費用の分 ゴールドを得る（売る）。');
    if (f.swapL) a.push('自分のクリーチャー1体と 相手のクリーチャー1体を 入れかえる（土地は そのまま）。'); if (f.raze) a.push('相手の レベル2以下の土地1つを 空き地に もどす。クリーチャーは 墓地へ。');
    if (f.tollCut) a.push('相手の土地1つの 通行料を ずっと−' + f.tollCut + '%。'); if (f.token) a.push('空き地1つに「こうし」（攻撃力10・体力20）を置いて、自分の土地にする。');
    if (f.reanim) a.push('自分の墓地の クリーチャー1体を、空き地に よみがえらせる。'); if (f.scry) a.push('🔮 占術' + f.scry + '：山札の上' + f.scry + '枚を見て、それぞれ 山札の上に残すか 墓地へ。');
    if (f.tutorC) a.push('山札から クリーチャーを1枚 選んで 手札に入れる。'); if (f.tutorS) a.push('山札から 呪文を1枚 選んで 手札に入れる。'); if (f.tutorL) a.push('山札から 土地のカードを1枚 選んで 手札に入れる。');
    if (f.discPick) a.push('相手の手札を見て、1枚 選んで 捨てさせる（次の 補充も 1枚 へる）。'); if (f.wheel) a.push('手札を 全部 捨てて、同じ枚数 引く。');
    if (f.swapPos) a.push('自分と 相手の 位置を 入れかえる。'); if (f.freeToll) a.push('次に 相手の土地に止まったとき、通行料が 0。'); if (f.toll2) a.push('次に 受け取る通行料が 2倍。');
    if (f.restS) a.push('相手は 次のターン 休み。'); if (f.gates) a.push('関所Aと 関所Bを 通ったことにする。'); if (f.lvAll) a.push('自分の レベル1の土地 全部を レベル2にする。');
    if (f.affin) a.push('親和：自分の土地1つにつき 費用−10。'); if (f.convoke) a.push('召集：自分のクリーチャー1体につき 費用−10。');
    if (f.hp20) a.push('自分のクリーチャー全部の 体力+' + f.hp20 + '（最大まで）。'); if (f.heal1) a.push('自分のクリーチャー1体を 全回復する。');
    if (f.kill) a.push('相手のクリーチャー1体を 倒す（墓地へ）。その土地は 空き地になる。'); if (f.exile) a.push('相手のクリーチャー1体を 除外する（もう もどらない）。かわりに 相手は その費用の分 ゴールドを得る。');
    if (f.bounce) a.push('相手のクリーチャー1体を 持ち主の手札に もどす。その土地は 空き地になる。'); if (f.fight) a.push('自分のクリーチャー1体と 相手のクリーチャー1体が、攻撃力の分だけ ダメージを 与えあう（格闘）。');
    if (f.sweep) a.push('攻撃力' + f.sweep + '以上の クリーチャーを 全部 倒す（自分のも。結界の土地はのぞく）。'); if (f.unprot) a.push('相手の土地1つの 結界を 外す。');
    if (f.loot) a.push('そのあと 手札を' + f.loot + '枚 選んで 捨てる。');
    if (f.hup) a.push('🍙 次の 自分のターン、手札を ' + f.hup + '枚 多く 補充する（' + (7 + f.hup) + '枚まで）。'); if (f.cycle) a.push('🍵 手札を' + f.cycle + '枚 選んで 捨てて、' + f.cycle + '枚 引く。'); if (f.discCost) a.push('使うとき、手札を' + f.discCost + '枚 選んで 捨てる。'); if (f.hand1) a.push('📮 この土地を 持っているあいだ、手札の補充が 8枚まで（+1）。');
    if (f.gN) a.push('⏳ 次の 自分のターンの はじめに ' + f.gN + 'ゴールドを 獲得する。');
    if (f.regrow) a.push('自分の墓地のカードを' + f.regrow + '枚 選んで 手札にもどす。'); if (f.reclaim) a.push('自分の墓地のカードを' + f.reclaim + '枚 選んで 山札の一番上に もどす。');
    if (f.recycle) a.push('自分の墓地のカードを 全部 山札にもどして シャッフルする。'); if (f.mill) a.push('相手の山札の上' + f.mill + '枚を 相手の墓地へ 送る。');
    if (f.exG) a.push('相手の墓地のカードを' + f.exG + '枚（費用の高い順）除外する。');
    if (f.fpay) a.push('👣 足あとの代金：このターン、通りすぎた 相手の土地1つにつき、その土地の レベル×10 ゴールドを 相手から もらう。'); if (f.rsv) a.push('📛 予約札：空き地1つに 置く。3ラウンド、相手は そこに 召喚できない。');
    if (f.ins) a.push('🛡 保険：次に 自分の土地を 失ったとき、その価値の 半分を 受け取る。'); if (f.quake) a.push('🌋 地震：2人の 土地 全部の レベル−1（最低1。結界の土地も）。');
    if (f.plant) a.push('✉ 置き手紙：手札の カード1枚を、山札の 上から 好きな位置（1〜5枚目）に 入れる。'); if (f.swapH) a.push('📒 交換日記：自分の手札1枚（選ぶ）と 相手の手札1枚（ランダム）を 交換する。');
    if (f.blk) a.push('🚧 通せんぼ：マス1つに 置く。相手が そこを 通ろうとすると、そこで 止まる（1回で 消える）。'); if (f.warp) a.push('🌀 ワープ穴：2つのマスを つなぐ。だれでも 片方に 止まると もう片方へ 飛ぶ（3ラウンド）。');
    if (f.hw) a.push('🍃 向かい風：相手の 次の移動を 逆向きにする（関所・城は 数えない）。強風のときは さらに 2マス 多く もどる。'); if (f.sis) a.push('🔗 姉妹都市：自分の土地2つを むすぶ。片方で 通行料が 入ると、もう片方の 通行料の 半分も 入る。');
    if (f.wx === 'rain') a.push('🌧 雨（天気・3ラウンド）：水の土地の 通行料 +50%、火の土地 −50%。種まきが 早く育つ（1周で 2つ）。'); if (f.wx === 'sun') a.push('☀ 日照り（天気・3ラウンド）：火の土地の 通行料 +50%、水の土地 −50%。種は 育たない。時限爆弾が 早く 爆発する。');
    if (f.wx === 'wind') a.push('🌪 強風（天気・3ラウンド）：風の クリーチャーは 戦闘で 攻撃力+20。飛行の クリーチャーは 先制を得る。向かい風が 強くなる。');
    if (f.bomb) a.push('💣 時限爆弾：相手の クリーチャーが いる土地に 置く。相手の ターンが 3回 終わると、そこの クリーチャーに 50ダメージ（移動で 逃がせる）。'); if (f.seed) a.push('🌱 種まき：空き地に 種を 置く。自分が 2周すると、空き地のままなら「こうし」が 生まれて 自分の土地になる。');
    if (f.koto) a.push('🗣 言霊：このカードの 名前の 読みを 4つから 選ぶ。正解なら ' + f.koto * 2 + 'ゴールドと カード1枚、まちがいなら ' + f.koto + 'ゴールド。');
    if (f.delve) a.push('探査：自分の墓地のカード1枚につき 費用−10（使ったぶん 除外する）。'); if (f.esc) a.push('⚰️ 脱出：墓地にあるとき、ほかの墓地のカード3枚を 除外すると もう1回 使える（使ったら 除外）。');
    if (f.soulBolt) a.push('自分の墓地の クリーチャー1体を 除外して、その攻撃力の分 相手のクリーチャー1体に ダメージ。'); if (f.kuyouG) a.push('🙏 供養：自分の墓地を 全部 除外する。1枚につき 次のターンに 10ゴールド（墓地3枚以上で使える）。');
    if (f.fb) a.push('⚰️ フラッシュバック：墓地にあるとき、もう1回 使える（使ったら 除外）。');
    var ck = curseOf(f); if (ck) a.push('😈呪い「' + CURSE[ck][0] + '」を' + (CURSE[ck][2] ? '自分' : '相手') + 'にかける：' + (CURSE[ck][2] ? '' : '相手の') + CURSE[ck][1] + '（相手の' + f[ck] + 'ターン）。呪いは1人1つ、新しい呪いで上書き。');
  }
  if (d.t === 'l') {
    if (f.lv) a.push('自分の土地1つのレベルを' + f.lv + '上げる。'); if (f.el) a.push('自分の土地1つの属性を、そこにいるクリーチャーの属性に変える。'); if (f.heal) a.push('その土地のクリーチャーの体力を全回復する。'); if (f.hp20) a.push('その土地のクリーチャーの体力+' + f.hp20 + '（最大まで）。');
    if (f.setEl) a.push('自分の土地1つの属性を「' + f.setEl + '」に変える。');
    if (f.toll) a.push('自分の土地1つの通行料を ずっと+' + f.toll + '%する。');
    if (f.hb) a.push('その土地を守るクリーチャーは ずっと体力+' + f.hb + '。'); if (f.sb) a.push('その土地を守るクリーチャーは ずっと攻撃力+' + f.sb + '。');
    if (f.inc) a.push('その土地は、自分が周回するたびに +' + f.inc + 'ゴールド。'); if (f.prot) a.push('その土地に 結界をはる（相手の呪文の対象にならない）。');
    if (f.gold) a.push(f.gold + 'ゴールドを獲得する。'); if (f.draw) a.push('カードを' + f.draw + '枚引く。');
  }
  if (d.t === 't') {
    a.push('自分の土地1つに設置する。相手がその土地に止まったら発動：');
    if (f.rest) a.push('相手は次のターン休み。'); if (f.steal) a.push('相手から' + f.steal + 'ゴールドを奪う。'); if (f.tollx2) a.push('相手は通行料を2倍支払う。'); if (f.disc) a.push('相手の手札を' + f.disc + '枚捨てさせる（次の 補充も ' + f.disc + '枚 へる）。');
    if (f.back) a.push('相手を' + f.back + 'マス後ろへもどす。'); if (f.castle) a.push('相手を城へ送り返す（関所の通過もリセット）。');
    var tck = curseOf(f); if (tck) a.push('😈相手に 呪い「' + CURSE[tck][0] + '」：' + CURSE[tck][1] + '（' + f[tck] + 'ターン）。');
    if (f.mill) a.push('相手の山札の上' + f.mill + '枚を 墓地へ。'); if (f.exG) a.push('相手の墓地のカードを' + f.exG + '枚 除外する。'); if (f.gN) a.push('⏳ 次の 自分のターンに ' + f.gN + 'ゴールド。'); if (f.discC) a.push('相手の手札の クリーチャーを1枚 捨てさせる（次の 補充も 1枚 へる）。'); if (f.stealH) a.push('🃏 相手の手札から ' + f.stealH + '枚 ランダムに うばう。'); if (f.lvUp) a.push('この土地のレベルが1上がる。'); if (f.drawSelf) a.push('自分はカードを' + f.drawSelf + '枚引く。');
  }
  return a.join('\n');
}
// 支援（もとソーサラー）の 説明。召喚したとき 以外は、自分の土地に いるあいだだけ 効く
function auText(f) {
  var a = [];
    if (f.lap) a.push('周回ボーナス+' + f.lap + 'ゴールド。'); if (f.spellHalf) a.push('呪文の費用が半分。'); if (f.noTrap) a.push('相手の罠が発動しない。'); if (f.hand2) a.push('手札の補充が 9枚まで（+2）。');
    if (f.tollUp) a.push('自分が受け取る通行料+' + f.tollUp + '%。'); if (f.loseHalf) a.push('戦闘で負けたとき、支払う通行料が半分。'); if (f.earthToll) a.push('自分の地の土地の通行料+' + f.earthToll + '%。');
    if (f.lvCut) a.push('土地のレベルを上げる費用-' + f.lvCut + '%。'); if (f.eqFree) a.push('装備の費用が0。');
    if (f.fireToll) a.push('自分の火の土地の通行料+' + f.fireToll + '%。'); if (f.waterToll) a.push('自分の水の土地の通行料+' + f.waterToll + '%。'); if (f.windToll) a.push('自分の風の土地の通行料+' + f.windToll + '%。');
    if (f.mvSel) a.push('毎回の移動で サイコロを振らずに ' + String(f.mvSel).replace('-', '〜') + ' から 好きな目を選べる。'); if (f.sumG) a.push('召喚したとき +' + f.sumG + 'ゴールド（この1回だけ）。'); if (f.summonCut) a.push('クリーチャーの召喚費用-' + f.summonCut + '%。'); if (f.spellGold) a.push('呪文を使うたびに +' + f.spellGold + 'ゴールド。');
    if (f.stAll) a.push('自分のクリーチャーは 戦闘で攻撃力+' + f.stAll + '。'); if (f.hpAll) a.push('自分のクリーチャーは 戦闘で体力+' + f.hpAll + '。');
  return '✨支援（自分の土地に いるあいだ 効く。同じ効果は 重ならない）：\n' + a.join('\n');
}
function pic(d, cls) {
  if (d.masc && window.YT) return '<span class="bdm ' + (cls || '') + '">' + YT.masc('n') + '</span>';
  return '<img class="' + (cls || '') + '" src="' + IMG(d.img || d.id) + '" alt="" draggable="false">';
}

/* ---------- ホロ枠カード（図鑑・ガチャ・手札・デッキで共通） ---------- */
var TCOL = { e: '#3d7bff', s: '#00b5a5', l: '#3fae3a', t: '#c2185b', o: '#ffb300' };
var TSH = { c: 'クリーチャー', e: 'そうび', s: 'じゅもん', l: 'とち', t: 'わな' };
function ycard(d, o) {
  o = o || {}; if (typeof d === 'string') d = DEF[d]; if (!d) return '';
  var col = d.t === 'c' ? EL[d.el] : d.t === 'l' && d.fx.setEl ? EL[d.fx.setEl] : TCOL[d.t];
  var ft = d.t === 'c' ? '<b class="yst">⚔' + d.st + '</b><b class="yel" style="background:' + EL[d.el] + '">' + d.el + '</b><b class="yhp">❤' + d.hp + '</b>' : '<b>' + TSH[d.t] + '</b>';
  var co = o.cost != null ? o.cost : d.cost;
  var abs = d.t === 'c' ? (d.au ? ['✨支援'] : []).concat(d.ab) : d.t === 'e' ? [d.fx.first && '先制', d.fx.pierce && '貫通', d.fx.nullAb && '能力無効', d.fx.nullEq && '装備無効', d.fx.counter && '反撃', d.fx.drain && '吸血', d.fx.poison && '毒', d.fx.shield && '守護'].filter(Boolean) : [];
  var abH = abs.length ? '<div class="yab">' + abs.map(function (a) { return '<i class="' + (a === '先制' ? 'f' : '') + '">' + (a === '先制' ? '⚡' : '') + a + '</i>'; }).join('') + '</div>' : '';
  return '<div class="yc yR-' + d.rare + (d.u ? ' yU' : '') + (o.off ? ' yoff' : '') + '" style="--w:' + (o.w || 90) + 'px;--e:' + col + '">' +
    '<div class="yin"><div class="yart">' + pic(d, 'yimg') + '</div>' +
    (d.t !== 'o' ? '<span class="yco">' + co + '</span>' : '') + '<span class="yra">' + (RLB[d.rare] || d.rare) + '</span>' + (d.u ? '<span class="yu">U</span>' : '') +
    abH + '<div class="ynm">' + esc(d.name) + '</div><div class="yft">' + ft + '</div>' +
    (o.n != null ? '<span class="ycnt' + (o.n ? '' : ' z') + '">×' + o.n + '</span>' : '') + '</div></div>';
}

/* ---------- 盤面 ---------- */
// v5.45（オーナー：マスが少ない）：24 → 32マス。0 城、8・24 関所、4・12・16・20・28 イベント、のこり 24 土地（属性つき）
var SQ = [];
(function () {
  var t = ['城','火','火','火','E','火','火','火','A','風','風','風','E','風','風','風','E','水','水','水','E','水','水','水','B','地','地','地','E','地','地','地'];
  for (var i = 0; i < t.length; i++) {
    var k = t[i];
    if (k === '城') SQ.push({ k: 'castle' }); else if (k === 'A' || k === 'B') SQ.push({ k: 'gate', g: k }); else if (k === 'E') SQ.push({ k: 'event' });
    else SQ.push({ k: 'land', el: k });
  }
})();
var NSQ = SQ.length; // マスの数（32）
// 盤面の 大きさ：横持ちは 横10×縦8、縦持ちは 横8×縦10（どちらも まわりの 32マス）
function portrait() { try { return window.matchMedia('(orientation:portrait)').matches; } catch (e) { return false; } }
function bdW() { return portrait() ? 8 : 10; }
function bdH() { return portrait() ? 10 : 8; }
// マス i の [行, 列]。0（城）は 左上、右まわり
function rc(i) { var W = bdW(), H = bdH(); if (i < W) return [0, i]; if (i < W + H - 1) return [i - W + 1, W - 1]; if (i < 2 * W + H - 2) return [H - 1, W - 1 - (i - (W + H - 2))]; return [H - 1 - (i - (2 * W + H - 3)), 0]; }
var LVV = [0, 100, 200, 400, 700, 1000];
var GOAL = 2000, START = 500, LAPUP = 0; // LAPUP：周回するたびに 周回ボーナスが ふえる額（v5.19 で しくみだけ。0 なら ふえない。オーナー確認待ち）。 ラウンドの上限は なし（v5.18・オーナー：ゴールは 資金の達成だけ）

var G = null; // ゲームの状態
function newGame() {
  var me = { name: (window.YT && YT.P() && YT.P().name) || 'あなた', me: 1, gold: START, pos: 0, hand: [], deck: myDeck(), disc: [], ex: [], gN: 0, gates: {}, rest: 0, dice: 0, dbl: 0, two: 0, col: '#ff5fa8' };
  var npc = { name: 'ロボまる', npc: 1, gold: START, pos: 0, hand: [], deck: npcDeck(me.deck), disc: [], ex: [], gN: 0, gates: {}, rest: 0, dice: 0, dbl: 0, two: 0, col: '#2f8bff' };
  G = { pl: [me, npc], cur: 0, round: 1, land: SQ.map(function (s) { return s.k === 'land' ? { owner: -1, lv: 0, el: s.el, cr: null, hpNow: 0, trap: null } : null; }), log: [], over: false, used: false };
  [me, npc].forEach(function (p) { for (var i = 0; i < HANDN; i++) drawCard(p, true); });
}
// 保存したデッキ（組みかけでもそのまま。持っていない枚数のぶんだけ のぞく）
// デッキは16個まで・名前つき（P.bdecks）。P.bdeck は「使うデッキ」の写し（前の版のデータは 1つ目のデッキになる）
var DECKN = 16;
function decks(P) {
  P = P || (window.YT && YT.P()); if (!P) return [];
  if (!Array.isArray(P.bdecks)) { P.bdecks = []; P.bdeckUse = 0; }
  while (P.bdecks.length < DECKN) P.bdecks.push({ name: 'デッキ' + (P.bdecks.length + 1), ids: P.bdecks.length === 0 && P.bdeck ? P.bdeck.slice() : [] });
  if (!(P.bdeckUse >= 0 && P.bdeckUse < DECKN)) P.bdeckUse = 0;
  return P.bdecks;
}
function useDeck(k) { var P = YT.P(), ds = decks(P); P.bdeckUse = k; P.bdeck = ds[k].ids.slice(); YT.save(); }
// 持っていない枚数のぶんを のぞいた デッキ
function cleanIds(list, coll) { var cnt = {}, fam = {}; return (list || []).filter(function (id) { if (!DEF[id] || DEF[id].t === 'o') return false; var b = baseId(id); cnt[id] = (cnt[id] || 0) + 1; fam[b] = (fam[b] || 0) + 1; if (cnt[id] > capOf(id, coll || {}) || (!DEF[b].masc && b !== 'tama' && fam[b] > CAP3)) { cnt[id]--; fam[b]--; return false; } return true; }); }
function deckList() {
  var p = window.YT && YT.P(); if (!p || !p.bdeck) return [];
  var coll = p.coll || {}, cnt = {};
  return p.bdeck.filter(function (id) { if (!DEF[id] || DEF[id].t === 'o') return false; cnt[id] = (cnt[id] || 0) + 1; return cnt[id] <= capOf(id, coll); });
}
// 対戦に使えるデッキ（ちょうど40枚のときだけ）
function savedDeck() { var d = deckList(); return d.length === DMAX ? d : null; }
// α版（オーナー指定）：ALPHA = true のあいだは 参加料0・合言葉で解放。完成したら false にするだけで 参加料500・合言葉なし にもどる
var ALPHA = true;
var BFEE = ALPHA ? 0 : 500; // 参加料（コイン）
var PASSH = 'edd3be1a'; // 合言葉のハッシュ（合言葉そのものは書かない）
function passHash(s) { s = String(s || '').normalize('NFKC').trim(); var x = 0x811c9dc5; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(16); }
function passGate(next) { // 合言葉を入れるまで 遊べない（1回入れたら その端末では ずっと解放）
  var P = window.YT && YT.P(); if (!ALPHA || !P || P.bpass) return false;
  var m = modal('<h2 style="text-align:center">🔒 ヤトラ・ボード（α版）</h2><div class="tx">' + kt('いまは テスト中です。合言葉を 入れると 遊べます。') + '</div><input id="bdpw" autocomplete="off" style="width:100%;font:inherit;font-size:20px;padding:10px;border-radius:12px;border:2px solid #ffd23f;margin:8px 0"><p id="bdpwm" style="color:#ff6b81;min-height:1.4em;margin:0;text-align:center"></p><div class="row"><button class="b g" id="bdpwok">ひらく</button><button class="b k" id="bdcl">もどる</button></div>');
  $('#bdcl', m).onclick = closeM;
  var go = function () { if (passHash($('#bdpw', m).value) === PASSH) { P.bpass = 1; YT.save(); closeM(); next(); } else { $('#bdpwm', m).textContent = '合言葉が ちがいます'; sfx('ng'); } };
  $('#bdpwok', m).onclick = go; var pw = $('#bdpw', m); pw.onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) go(); }; // 日本語の変換中の Enter では 送らない
  pw.addEventListener('touchend', function () { if (document.activeElement !== pw) pw.focus(); });
  return true;
}
// 順位ごとの報酬（4人対戦を基準）。1位・2位は 案（オーナー確認待ち）、3位・4位は オーナー指定
var PRIZE = { 1: { coins: 3000, tickets: 10 }, 2: { coins: 1200, tickets: 5 }, 3: { coins: 0, tickets: 3 }, 4: { coins: 0, tickets: 2 } };
// CPUとの2人対戦: 勝ち＝4人対戦の2位、負け＝3位
function prizeOf(rank, nPl) { return PRIZE[nPl === 2 ? (rank === 1 ? 2 : 3) : rank]; }
function prizeTxt(z) { return [z.coins ? '🪙' + z.coins + 'コイン' : '', z.tickets ? '🎟️ガチャけん' + z.tickets + '枚' : ''].filter(Boolean).join(' ＋ '); }
var DMIN = 40, DMAX = 40; // デッキはちょうど40枚（カルドセプト・リボルトと同じ）
var CAP3 = 3; // 同じカードは3枚まで（ユニーク版も 同じカードとして数える）。持っている枚数まで
function capOf(id, coll) { var d = DEF[id]; if (d.masc || id === 'tama') return 4; return Math.min(CAP3, (coll || {})[id] || 0); }
// はじめにもらえる40枚（ほとんどN、少しR、SRは1枚だけ）
var STARTER = [['鹿',2],['豚',2],['兎',2],['にわとり',2],['かえる',2],['あひる',2],['とかげ',2],['馬',1],['熊',1],['いるか',1],['サボテン',1],['くも',1],['鶴',1],
 ['手袋',2],['ヘルメット',1],['剣',1],['盾',1],['カレー',2],['お弁当',2],['自転車',1],['大売り出し',1],['花見',1],['給料日',1],['田んぼ',1],['コンビニ',1],['学校',1],['熊本城',1],['ねずみとり',1],['氷',1],['バナナの皮',1]];
function grantStarter() {
  var P = window.YT && YT.P(); if (!P || P.bstarter) return false;
  P.coll = P.coll || {}; var ids = [];
  STARTER.forEach(function (x) { var c = (D.CHARS || []).find(function (q) { return q[1] === x[0] && D.CARDSPEC && D.CARDSPEC[q[0]]; }); if (!c) return; P.coll[c[0]] = Math.max(P.coll[c[0]] || 0, x[1]); for (var i = 0; i < x[1]; i++) ids.push(c[0]); });
  P.bstarter = 1; P.bdeck = ids.slice(); var ds = decks(P); ds[P.bdeckUse].ids = ids.slice(); YT.save(); return ids;
}
function myDeck() {
  return shuffle((savedDeck() || autoDeck()).slice());
}
var RK = { LG: 6, EP: 5, SSR: 4, SR: 3, R: 2, N: 1 };
var RLB = { EP: 'EPIC', LG: 'LEGEND' }; // レア度の表示
// 種類ごとの枚数をそろえてデッキを作る。pool: [[id, 枚数]]
function quotaDeck(pool, want) {
  var by = { c: [], e: [], s: [], l: [], t: [] };
  shuffle(pool).sort(function (a, b) { return (RK[DEF[b[0]].rare] + Math.random() * 2) - (RK[DEF[a[0]].rare] + Math.random() * 2); });
  pool.forEach(function (x) { var t = DEF[x[0]].t; if (by[t]) for (var i = 0; i < x[1]; i++) by[t].push(x[0]); });
  var d = []; Object.keys(want).forEach(function (t) { d = d.concat(by[t].slice(0, want[t])); });
  var c = d.filter(function (id) { return DEF[id].t === 'c'; }).length;
  while (c < 16) { d.push('kyak'); c++; }
  var k = 0; while (d.length < DMIN) { d.push(k++ % 2 ? 'tama' : 'kyak'); }
  return d;
}
function autoDeck() {
  var p = window.YT && YT.P(), coll = (p && p.coll) || {};
  var pool = Object.keys(coll).filter(function (id) { return DEF[id] && DEF[id].t !== 'o'; }).map(function (id) { var n = capOf(id, coll); if (!isU(id) && DEF[id + UQ]) n = Math.min(n, CAP3 - capOf(id + UQ, coll)); return [id, n]; }).filter(function (x) { return x[1] > 0; });
  return shuffle(quotaDeck(pool, { c: 20, e: 5, s: 8, l: 4, t: 3 }));
}
// ロボのデッキ（v5.19）：あいての デッキと 同じ くらいの レア度で 組む（前は 全カードから レア度の 高い順に 選んでいたので 強すぎた）。
// 1枚ずつ、あいての デッキから レア度を 1つ くじびきし、その レア度（なければ 下の レア度）の カードを ランダムに えらぶ。N は 2枚まで、ほかは 1枚まで
function npcDeck(ref) {
  var rs = (ref || []).map(function (id) { return DEF[id] && DEF[id].rare; }).filter(function (r) { return RK[r]; });
  if (!rs.length) rs = ['N', 'N', 'N', 'R'];
  var ok = Object.keys(DEF).filter(function (id) { var d = DEF[id]; return d.t !== 'o' && !d.masc && !d.u && !d.tok && id !== 'tama'; }), cnt = {}, d = [];
  var want = { c: 20, e: 5, s: 8, l: 4, t: 3 };
  Object.keys(want).forEach(function (t) {
    var cand = ok.filter(function (id) { return DEF[id].t === t; });
    for (var k = 0; k < want[t]; k++) {
      var r = RK[rs[rnd(rs.length)]], left = cand.filter(function (id) { return (cnt[id] || 0) < (DEF[id].rare === 'N' ? 2 : 1) && RK[DEF[id].rare] <= r; });
      var ex = left.filter(function (id) { return RK[DEF[id].rare] === r; }); if (ex.length) left = ex;
      if (!left.length) break; var id = left[rnd(left.length)]; cnt[id] = (cnt[id] || 0) + 1; d.push(id);
    }
  });
  return shuffle(d);
}
// v5.45（オーナー指示）：手札は 毎ターン 7枚に なるまで 補充する（前のターンに 使った・捨てた 分だけ 引く）。
// 支援「手札+2」は 9枚まで、土地の「補充+1」は 8枚まで（土地どうしは 重ならない）。
var HANDN = 7;
function handMax(p) { var pi = G ? G.pl.indexOf(p) : -1, ex = SF(p).hand2 ? 2 : 0; if (pi >= 0 && !ex && lands(pi).some(function (i) { return G.land[i].hand1; })) ex = 1; return HANDN + ex; }
// ターンのはじめの 補充。hup：次の補充+n（カード）、hcut：次の補充−n（捨てさせられた 分）
function refill(p, quiet) {
  var want = Math.max(0, handMax(p) + (p.hup || 0) - (p.hcut || 0)), n = 0, cut = p.hcut || 0, up = p.hup || 0; p.hup = 0; p.hcut = 0;
  while (p.hand.length < want && drawCard(p, true)) n++;
  if (!quiet) log(p.name + 'は 手札を ' + n + '枚 補充した（' + want + '枚まで' + (up ? '・カードで +' + up : '') + (cut ? '・捨てさせられた 分 −' + cut : '') + '）。');
  return n;
}
// 相手に 手札を 捨てさせる（ランダム）。捨てた 枚数だけ 相手の 次の補充も へる（7枚補充の ルールでも 効くように）
function discRand(q, n, why) { var m = 0; for (var k = 0; k < n && q.hand.length; k++) { var c = q.hand.splice(rnd(q.hand.length), 1)[0]; q.disc.push(c); m++; log((why || '') + q.name + 'は「' + DEF[c].name + '」を捨てた。'); } if (m) { q.hcut = (q.hcut || 0) + m; log(q.name + 'の 次の 補充は ' + m + '枚 へる。'); } return m; }
function drawCard(p, quiet) {
  if (!p.deck.length && p.disc.length) { p.deck = shuffle(p.disc); p.disc = []; if (G && G.log) log('🔄 ' + p.name + 'の 山札が なくなった。墓地を シャッフルして 山札にもどした。'); }
  if (!p.deck.length) return null;
  var c = p.deck.pop(); p.hand.push(c); if (!quiet) log(p.name + 'は カードを1枚引いた。'); return c;
}
// 土地を空き地にもどす。そこのクリーチャーと罠は 持ち主の墓地へ（カードが消えないように）
function insPay(q, l) { if (!q || !q.ins || G.noIns) return; var v = r10(LVV[l.lv] / 2); q.ins = 0; q.gold += v; log('🛡 保険：' + q.name + 'は 土地を 失ったので ' + v + 'ゴールドを 受け取った。'); }
function clearLand(i) {
  var l = G.land[i], q = l.owner >= 0 ? G.pl[l.owner] : null; insPay(q, l);
  if (q && l.cr && !DEF[l.cr].tok) q.disc.push(l.cr); if (q && l.trap) q.disc.push(l.trap);
  G.land[i] = { owner: -1, lv: 0, el: l.el, cr: null, hpNow: 0, trap: null };
}
function wx(k) { return !!(G && G.wx && G.wx.k === k && G.round < G.wx.r); }
var WXN = { rain: '🌧 雨', sun: '☀ 日照り', wind: '🌪 強風' };
function lands(pi) { var a = []; G.land.forEach(function (l, i) { if (l && l.owner === pi) a.push(i); }); return a; }
// 支援（もとソーサラーの能力）：自分の土地に いる クリーチャーの 支援を 集める。同じ効果は いちばん強い1体分だけ
function SF(p) { var f = {}, pi = G ? G.pl.indexOf(p) : -1; if (pi < 0) return f;
  G.land.forEach(function (l) { if (!l || l.owner !== pi || !l.cr || !DEF[l.cr] || !DEF[l.cr].au) return; var au = DEF[l.cr].au;
    for (var k in au) { var v = au[k]; if (k === 'mvSel') { if (!f.mvSel || mvS(mvR(v)) > mvS(mvR(f.mvSel))) f.mvSel = v; } else if (!(f[k] >= v)) f[k] = v; } });
  return f; }
function assets(pi) { var p = G.pl[pi], v = p.gold; lands(pi).forEach(function (i) { v += LVV[G.land[i].lv]; }); return v; }
var CHM = [1, 1, 1.5, 1.8, 2, 2.2]; // 連鎖倍率（1〜5連鎖。カルドセプトの表を参考）
function chainN(pi, el) { return lands(pi).filter(function (i) { return G.land[i].el === el; }).length; }
function tollOf(i) {
  var l = G.land[i]; if (!l || l.owner < 0) return { v: 0, f: '' };
  var o = G.pl[l.owner], base = LVV[l.lv], n = chainN(l.owner, l.el), cm = CHM[Math.min(5, n)], v = base * .5 * cm, f = '価値' + base + ' × 0.5 × 連鎖' + cm;
  if (l.cr && DEF[l.cr].ab.indexOf('看板') >= 0) { v *= 1.5; f += ' × 1.5'; }
  if (l.tb) { v *= 1 + l.tb / 100; f += ' × ' + (1 + l.tb / 100); }
  if (cursed(o, 'bToll')) { v *= 1.5; f += ' × 1.5（繁栄）'; }
  if (cursed(o, 'cPoor')) { v *= .5; f += ' × 0.5（不況）'; }
  if (SF(o).tollUp) { v *= 1 + SF(o).tollUp / 100; f += ' × ' + (1 + SF(o).tollUp / 100); }
  var ET = { '地': SF(o).earthToll, '火': SF(o).fireToll, '水': SF(o).waterToll, '風': SF(o).windToll }[l.el];
  if (ET) { v *= 1 + ET / 100; f += ' × ' + (1 + ET / 100); }
  if ((wx('rain') && l.el === '水') || (wx('sun') && l.el === '火')) { v *= 1.5; f += ' × 1.5（天気）'; }
  if ((wx('rain') && l.el === '火') || (wx('sun') && l.el === '水')) { v *= .5; f += ' × 0.5（天気）'; }
  return { v: r10(v), f: f };
}
function costOf(p, d) { var c0 = costOf0(p, d); if (!G || G.pl.indexOf(p) < 0) return c0; var pi = G.pl.indexOf(p), fx = d.fx || {};
  if ((d.t === 'c' && hasAb(d.id, '親和')) || fx.affin) c0 -= 10 * lands(pi).length;
  if ((d.t === 'c' && hasAb(d.id, '召集')) || fx.convoke) c0 -= 10 * lands(pi).filter(function (i) { return G.land[i].cr; }).length;
  if (d.t === 's' && cursed(p, 'cTax')) c0 += 20;
  if (fx.delve) c0 -= 10 * Math.min(Math.ceil(Math.max(0, c0) / 10), p.disc.filter(function (x) { return x !== d.id; }).length);
  return Math.max(0, c0); }
function costOf0(p, d) { var f = SF(p); if (d.t === 's' && f.spellHalf) return r10(d.cost / 2); if (d.t === 'e' && f.eqFree) return 0; if (d.t === 'c' && f.summonCut) return r10(d.cost * (1 - f.summonCut / 100)); return d.cost; }
function lvCost(p, l, add) { var c = LVV[Math.min(5, l.lv + add)] - LVV[l.lv]; if (SF(p).lvCut) c = r10(c * (1 - SF(p).lvCut / 100)); return c; }

/* ---------- 画面 ---------- */
var CSS = [
'html:has(#bd),html:has(#bd) body{overflow:hidden!important;overscroll-behavior:none}#bd,#bd *,#bdo,#bdo *{overscroll-behavior:none}',
// ボード中は 画面を 固定（v5.17）：指で 動かせるのは 中で スクロールする 所だけ。それ以外は どこを さわっても 画面は 動かない
'html.bdlock,html.bdlock body{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;overflow:hidden!important;overscroll-behavior:none!important;touch-action:none!important}',
// v5.20：ボード中は ブラウザに スクロールさせない（指の動きは app.js が 自分で スクロールに 変える）→ はねる・ゆれるが 起きない
'#bd,#bd *,#bdo,#bdo *{touch-action:none!important;-webkit-overflow-scrolling:auto!important}:is(#bd,#bdo) :is(input,textarea,select){touch-action:manipulation!important}',
'#bd{position:fixed;inset:0;z-index:50;background:radial-gradient(circle at 50% 30%,#3a1c7a,#150a33 70%);color:#fff;overflow:auto;overflow-x:hidden;font-family:inherit;-webkit-user-select:none;user-select:none}',
':is(#bd,#bdo) .top{display:flex;align-items:center;gap:8px;padding:8px 10px;padding-top:calc(8px + env(safe-area-inset-top,0px))}',
':is(#bd,#bdo) .x{width:40px;height:40px;border-radius:50%;border:3px solid #fff;background:#22184a;color:#fff;font-size:18px;font-weight:900}',
'#bd h1{font-size:20px;margin:0;flex:1;text-shadow:0 0 10px #ff5fa8}',
// v5.45：32マス。縦持ちは 横8×縦10、横持ちは 横10×縦8
':is(#bd,#bdo) .brd{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(10,1fr);gap:2px;width:min(96vw,560px);width:min(96vw,560px,calc((100dvh - 290px) * .8));aspect-ratio:8/10;margin:0 auto;position:relative}',
':is(#bd,#bdo) .sq{position:relative;border-radius:9px;border:2px solid rgba(255,255,255,.35);font-size:10px;font-weight:900;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;box-shadow:inset 0 -6px 10px rgba(0,0,0,.25)}',
':is(#bd,#bdo) .sq img.cr,:is(#bd,#bdo) .sq .bdm.cr{position:absolute;inset:8% 14% 22% 14%;width:72%;height:70%;object-fit:contain}',
':is(#bd,#bdo) .sq .bdm.cr svg{width:100%;height:100%}',
':is(#bd,#bdo) .sq .lv{position:relative;background:rgba(0,0,0,.45);border-radius:6px;padding:0 3px;line-height:1.3;font-size:9px}',
':is(#bd,#bdo) .sq.own0{border:3px solid #ff5fa8;box-shadow:0 0 8px #ff5fa8,inset 0 -6px 10px rgba(0,0,0,.25)}:is(#bd,#bdo) .sq.own1{border:3px solid #2f8bff;box-shadow:0 0 8px #2f8bff,inset 0 -6px 10px rgba(0,0,0,.25)}',
':is(#bd,#bdo) .sq .shp{position:absolute;left:8%;right:8%;top:4%;height:5px;border-radius:9px;background:rgba(0,0,0,.6);overflow:hidden;z-index:2}:is(#bd,#bdo) .sq .shp i{display:block;height:100%}',
'.bdwarn{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:58;pointer-events:none;text-align:center;font-weight:900;font-size:34px;color:#fff;padding:14px 26px;border-radius:24px;border:4px solid #fff;background:linear-gradient(135deg,#ff2e93,#ff8a00);box-shadow:0 0 40px #ff2e93;animation:bdw 2.6s ease both;white-space:nowrap}',
'.bdwarn small{display:block;font-size:14px;margin-top:4px}',
'@keyframes bdw{0%{transform:translate(-50%,-50%) scale(.2);opacity:0}12%{transform:translate(-50%,-50%) scale(1.15);opacity:1}20%,85%{transform:translate(-50%,-50%) scale(1)}100%{transform:translate(-50%,-50%) scale(.9);opacity:0}}',
':is(#bd,#bdo) .sq .trap{position:absolute;right:1px;top:1px;font-size:11px}',
':is(#bd,#bdo) .sq .mk{position:absolute;left:1px;top:1px;font-size:9px;line-height:1}',
':is(#bd,#bdo) .sq .ic{position:absolute;inset:14%;width:72%;height:72%;object-fit:contain;opacity:.95}',
':is(#bd,#bdo) .tok{position:absolute;width:11.8%;aspect-ratio:1;z-index:3;transition:left .18s,top .18s;pointer-events:none}',
':is(#bd,#bdo) .tok img,:is(#bd,#bdo) .tok svg{width:100%;height:100%;filter:drop-shadow(0 0 4px #fff)}',
':is(#bd,#bdo) .tok .ring{position:absolute;inset:-6%;border-radius:50%;border:3px solid currentColor;animation:bdp 1s infinite}',
'@keyframes bdp{50%{opacity:.4}}',
// v5.23：ボード（メニュー・デッキ編集・カードの説明も）を 開いているあいだは、動く 演出を ぜんぶ 止める。
// 点滅・脈打ち・光が流れる・拡大縮小・すべる 動きは なし（選んだものは 動かない 枠の色と 光で 示す）。紙ふぶきなどの キャンバスも かくす。
'html.bdlock *,html.bdlock *::before,html.bdlock *::after{animation:none!important;transition:none!important}html.bdlock canvas{visibility:hidden!important}',
// 縦持ちのとき、操作の欄の 高さを 固定（文の長さで 下の手札や 盤面が ずれないように）
'@media (orientation:portrait){#bd .dock .act{height:116px;min-height:116px;overflow:auto;align-content:flex-start}}',
// v5.22：ボードと デッキ編集では、タップで ボタンや カードが 動かない（押した 感じは 色と 光で 出す）
':is(#bd,#bdo) :is(button,.btn,.ch,.mode,.cd,.sq,.chip,.pill):active{transform:none!important}',
':is(#bd,#bdo) .mid{grid-row:2/-2;grid-column:2/-2;display:flex;flex-direction:column;gap:4px;padding:4px;min-height:0}',
':is(#bd,#bdo) .pls{display:grid;grid-template-columns:1fr 1fr;gap:4px}',
':is(#bd,#bdo) .pl{border-radius:10px;padding:3px 6px;font-size:11px;line-height:1.35;background:rgba(255,255,255,.1);border:2px solid transparent}',
':is(#bd,#bdo) .pl.on{border-color:#ffd23f;box-shadow:0 0 10px #ffd23f}',
':is(#bd,#bdo) .pl b{font-size:13px}',
':is(#bd,#bdo) .pl .zn u{text-decoration:none;display:inline-block;padding:0 5px;margin:1px 0;border-radius:8px;background:rgba(255,255,255,.18);cursor:pointer}',
'#bdo .zg{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-height:60vh;overflow:auto}#bdo .zg .cd{cursor:pointer}',
':is(#bd,#bdo) .pl .crs{display:inline-block;margin-top:2px;padding:0 6px;border-radius:8px;background:linear-gradient(90deg,#7a1fa2,#d6249f);color:#fff;font-weight:800;animation:crsP 1.2s ease-in-out infinite alternate}',
'@keyframes crsP{to{box-shadow:0 0 10px #d6249f}}',
':is(#bd,#bdo) .blg{flex:1;min-height:0;overflow:auto;font-size:12px;line-height:1.4;background:rgba(0,0,0,.25);border-radius:10px;padding:4px 6px}',
':is(#bd,#bdo) .blg div:last-child{color:#ffd23f;font-weight:900}',
':is(#bd,#bdo) .dice{font-size:28px;font-weight:900;text-align:center;line-height:1}',
':is(#bd,#bdo) .act{min-height:96px;align-content:center;padding:8px 10px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:560px;margin:0 auto}',
':is(#bd,#bdo) .act p{width:100%;margin:0;text-align:center;font-weight:900;font-size:15px}',
':is(#bd,#bdo) .b{font:inherit;font-weight:900;font-size:15px;border:3px solid #fff;border-radius:14px;padding:9px 14px;color:#fff;background:linear-gradient(145deg,#ff2e93,#ff7a3d);box-shadow:0 4px 0 #22184a}',
':is(#bd,#bdo) .b.g{background:linear-gradient(145deg,#00a884,#00c2ff)}:is(#bd,#bdo) .b.p{background:linear-gradient(145deg,#7b2cff,#2f8bff)}:is(#bd,#bdo) .b.k{background:#4a4570}',
':is(#bd,#bdo) .b:disabled{opacity:.45}',
'#bd .dock{position:sticky;bottom:0;z-index:6;background:linear-gradient(180deg,rgba(21,10,51,.92),#150a33 30%);border-top:2px solid rgba(255,210,63,.5);box-shadow:0 -6px 16px rgba(0,0,0,.45)}',
'#bd .dock .act{min-height:84px;padding:6px 10px}#bd .dock .act p{margin:0;font-size:14px;line-height:1.5;width:100%;text-align:center}',
'#bd .act .tg{font-size:14px;padding:7px 12px}',
'#bd .sq.pk{animation:pkP .8s infinite alternate}@keyframes pkP{to{box-shadow:0 0 18px 4px #ffd23f}}',
'#bd .hand .cd{touch-action:manipulation}',
// iPhone の Safari: 絵（img）を押すと 長押しメニュー・絵のドラッグが始まり タップが消える → 絵は タッチを受けず、下のカード（マス）が受ける
'#bd img,#bdo img,.yc img,.yc svg,.yc .yart,.yc .bdm{pointer-events:none;-webkit-touch-callout:none;-webkit-user-drag:none;user-drag:none}',
'#bd .hand .cd,#bd .sq,.yc{-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;cursor:pointer}',
'#bdo input,#bdo select{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default;color:#22184a;background:#fff}',
':is(#bd,#bdo) .hand{display:flex;gap:6px;overflow-x:auto;padding:6px 10px calc(14px + env(safe-area-inset-bottom,0px));max-width:600px;margin:0 auto}',
':is(#bd,#bdo) .cd{flex:none;width:78px;border-radius:10px;border:2px solid #fff;padding:3px;text-align:center;font-size:11px;font-weight:900;position:relative;color:#fff;box-shadow:0 3px 0 #22184a}',
':is(#bd,#bdo) .cd img,:is(#bd,#bdo) .cd .bdm{width:44px;height:44px;display:block;margin:2px auto}:is(#bd,#bdo) .cd .bdm svg{width:100%;height:100%}',
':is(#bd,#bdo) .cd .ty{font-size:9px;opacity:.9}:is(#bd,#bdo) .cd .co{position:absolute;right:2px;top:2px;background:#22184a;border-radius:6px;padding:0 3px;font-size:10px}',
':is(#bd,#bdo) .cd .sh{font-size:10px}',
':is(#bd,#bdo) .cd.ok{outline:3px solid #ffd23f;box-shadow:0 0 12px #ffd23f}',
':is(#bd,#bdo) .tc{background:linear-gradient(145deg,#ff2e93,#ff7a3d)}:is(#bd,#bdo) .te{background:linear-gradient(145deg,#7b2cff,#2f8bff)}:is(#bd,#bdo) .tl{background:linear-gradient(145deg,#8a5a12,#1fbf6b)}:is(#bd,#bdo) .ts{background:linear-gradient(145deg,#00a884,#00c2ff)}:is(#bd,#bdo) .tt{background:linear-gradient(145deg,#3a3a5a,#e8005c)}:is(#bd,#bdo) .to{background:linear-gradient(145deg,#ffb300,#ff5e00)}',
'.yc{--w:90px;width:var(--w);aspect-ratio:5/7;position:relative;border-radius:calc(var(--w)*.1);padding:calc(var(--w)*.045);font-size:calc(var(--w)*.125);line-height:1.15;color:#fff;flex:none;text-align:center;isolation:isolate}',
'.yc.yR-N{background:linear-gradient(145deg,#f4f6ff,#8d93b5 45%,#e6e9f7 60%,#6c7196)}',
'.yc.yR-R{background:linear-gradient(145deg,#a9d4ff,#1f6fff 40%,#9fe2ff 60%,#1849b8)}',
'.yc.yR-SR{background:linear-gradient(120deg,#ffe58a,#c04bff 30%,#ffd23f 55%,#7b2cff 80%,#ffe58a);background-size:250% 250%;animation:ycm 4s linear infinite;box-shadow:0 0 calc(var(--w)*.1) #c04bff}',
'.yc.yR-SSR{background:linear-gradient(120deg,#ff2e93,#ffb300,#fff36b,#1fe08a,#00c2ff,#7b2cff,#ff2e93);background-size:300% 300%;animation:ycm 2.5s linear infinite;box-shadow:0 0 calc(var(--w)*.14) #ffb300,0 0 calc(var(--w)*.3) rgba(255,46,147,.6)}',
'@keyframes ycm{to{background-position:300% 0}}',
'.yc .yin{position:relative;height:100%;border-radius:calc(var(--w)*.07);overflow:hidden;background:radial-gradient(circle at 50% 38%,#fff 0,var(--e) 30%,#1a0b3d 92%);display:flex;flex-direction:column;align-items:center;justify-content:flex-end}',
'.yc .yin::before{content:"";position:absolute;inset:-30%;background:repeating-conic-gradient(from 0deg at 50% 38%,rgba(255,255,255,.28) 0 7deg,transparent 7deg 22deg);opacity:.7;z-index:0}',
'.yc.yR-SR .yin::after,.yc.yR-SSR .yin::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.75) 48%,rgba(255,240,150,.4) 52%,transparent 65%);transform:translateX(-120%);animation:ycs 2.6s ease-in-out infinite;z-index:3;pointer-events:none;mix-blend-mode:screen}',
'.yc.yR-SSR .yin::after{animation-duration:1.8s}',
'.yc.yR-EP{background:linear-gradient(120deg,#0fd99a,#ffe066 30%,#0b8f6a 55%,#fff3a8 75%,#0fd99a);background-size:250% 250%;animation:ycm 3.2s linear infinite;box-shadow:0 0 calc(var(--w)*.14) #0fd99a,0 0 calc(var(--w)*.28) rgba(255,224,102,.55)}',
'.yc.yR-LG{background:conic-gradient(from 0deg,#ff2e2e,#ffb300,#fff36b,#1fe08a,#00c2ff,#7b2cff,#ff2e93,#ff2e2e);background-size:200% 200%;animation:ycm 1.6s linear infinite;box-shadow:0 0 calc(var(--w)*.18) #fff36b,0 0 calc(var(--w)*.4) rgba(255,179,0,.75)}',
'.yc.yR-EP .yin::after,.yc.yR-LG .yin::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.8) 48%,rgba(255,240,150,.45) 52%,transparent 65%);transform:translateX(-120%);animation:ycs 2.2s ease-in-out infinite;z-index:3;pointer-events:none}',
'.yc.yR-LG .yin::after{animation-duration:1.4s}',
'.yc.yR-EP .yra{background:linear-gradient(90deg,#0b8f6a,#ffe066);color:#fff}.yc.yR-LG .yra{background:linear-gradient(90deg,#ff2e2e,#ffb300,#00c2ff,#7b2cff)}',
'.yc.yU{outline:calc(var(--w)*.03) solid #fff;outline-offset:calc(var(--w)*-.015);filter:saturate(1.35) drop-shadow(0 0 calc(var(--w)*.08) #b3f0ff)}',
'.yc .yu{position:absolute;left:4%;bottom:27%;z-index:4;font-weight:900;font-size:.95em;width:1.6em;height:1.6em;display:grid;place-items:center;border-radius:50%;color:#22184a;background:conic-gradient(#b3f0ff,#ffb3f0,#fff3a8,#b3ffcf,#b3f0ff);border:2px solid #fff;box-shadow:0 0 8px #b3f0ff}',
'#bd.dk .dgrid>button.zz .yc,#bd.dk .dgrid>button.zz .yc *,#bd.dk .dgrid>button.zz .yc::after,#bd.dk .dgrid>button.zz .yin::after{animation-play-state:paused!important}',
'#bd.dk .dgrid .ph{width:96px;border-radius:10px;background:rgba(255,255,255,.06)}',
'#bd.dk .dkc{display:flex;align-items:center;justify-content:center;gap:4px;margin-top:3px;font-size:11px;font-weight:900;color:#fff;width:96px}',
'#bd.dk .dkc .own{background:rgba(0,0,0,.45);border-radius:8px;padding:1px 5px;white-space:nowrap}',
'#bd.dk .dkc .pip{letter-spacing:1px;color:#ffd23f;font-size:12px}#bd.dk .dkc .pip i{font-style:normal;color:#5a5480}',
'#bd.dk .dkc .mn{min-width:30px;height:26px;border-radius:9px;border:2px solid #fff;background:#c2185b;color:#fff;font-weight:900;font-size:16px;line-height:20px;padding:0}#bd.dk .dkc .mn[hidden]{display:inline-block;visibility:hidden}',
'#bd.dk .dgrid>button.full .yc{animation:none}#bd.dk .dgrid>button.bump{animation:bdbump .3s}@keyframes bdbump{50%{box-shadow:0 0 0 3px #ff4757,0 0 14px #ff4757}}',
'#bdo .crow{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center;margin:8px 0}#bdo .crow .kk{font-weight:900;color:#7fe7ff}',
'@keyframes ycs{60%,100%{transform:translateX(120%)}}',
'.yc .yart{position:absolute;left:-2%;right:-2%;top:8%;height:74%;z-index:1;display:grid;place-items:center}',
'.yc .yimg,.yc .yart .bdm{width:100%;height:100%;object-fit:contain;transform:scale(1.08);filter:drop-shadow(0 calc(var(--w)*.03) calc(var(--w)*.03) rgba(0,0,0,.5))}.yc .yart .bdm svg{width:100%;height:100%}',
'.yc .ynm{position:relative;z-index:2;width:100%;font-weight:900;font-size:1.02em;background:linear-gradient(90deg,transparent,rgba(20,6,50,.85) 15%,rgba(20,6,50,.85) 85%,transparent);padding:calc(var(--w)*.02) 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 0 4px #000}',
':is(#bd,#bdo) .bfirst{margin:6px auto 0;text-align:center;font-weight:900;font-size:13px;padding:4px 10px;border-radius:99px;background:rgba(255,255,255,.12);width:fit-content}',
':is(#bd,#bdo) .bfirst.on{font-size:17px;background:linear-gradient(90deg,#ff8a00,#ffd23f);color:#3a1d00;box-shadow:0 0 16px #ffd23f;animation:bfz .5s ease-out 2}',
'@keyframes bfz{50%{box-shadow:0 0 30px 6px #ffd23f}}',
'.yc .yab{position:absolute;z-index:3;left:3%;top:20%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;pointer-events:none}',
'.yc .yab i{font-style:normal;font-weight:900;font-size:calc(var(--w)*.1);line-height:1.25;padding:0 calc(var(--w)*.04);border-radius:99px;background:rgba(20,10,60,.85);color:#fff;box-shadow:0 0 0 1px #fff}',
'.yc .yab i.f{background:linear-gradient(90deg,#ff8a00,#ffd23f);color:#3a1d00;box-shadow:0 0 0 1px #fff,0 0 calc(var(--w)*.08) #ffd23f}',
'.yc .yft{position:relative;z-index:2;width:100%;display:flex;gap:calc(var(--w)*.03);justify-content:center;align-items:center;font-size:.82em;padding:calc(var(--w)*.02) 0 calc(var(--w)*.035);font-weight:900}',
'.yc .yft b{white-space:nowrap}.yc .yft .yel{font-size:.85em;padding:0 .25em}',
'.yc .yft .yst,.yc .yft .yhp{font-size:1.2em;line-height:1.15;padding:0 calc(var(--w)*.05);border-radius:calc(var(--w)*.06);box-shadow:0 0 0 1.5px #fff,0 2px 0 rgba(0,0,0,.4);text-shadow:0 1px 0 rgba(0,0,0,.5)}',
'.yc .yft .yst{background:linear-gradient(180deg,#ff6a3d,#c41f1f);margin-right:auto;margin-left:2%}.yc .yft .yhp{background:linear-gradient(180deg,#3fd18a,#127a4a);margin-left:auto;margin-right:2%}',
'.yc .yft b{background:rgba(0,0,0,.5);border-radius:99px;padding:0 calc(var(--w)*.04)}.yc .yft .yel{color:#fff;box-shadow:0 0 0 1px #fff}',
'.yc .yco{position:absolute;left:3%;top:3%;z-index:2;min-width:1.9em;height:1.9em;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:.9em;background:radial-gradient(circle at 35% 30%,#fff7b0,#ffb300 45%,#b86b00);color:#3a1d00;box-shadow:0 0 0 2px #fff}',
'.yc .yra{position:absolute;right:3%;top:3%;z-index:2;font-weight:900;font-size:.85em;padding:0 .35em;border-radius:6px;background:#22184a;border:1.5px solid #fff}',
'.yc.yR-SSR .yra{background:linear-gradient(90deg,#ff2e93,#ffb300);}.yc.yR-SR .yra{background:linear-gradient(90deg,#7b2cff,#ff5fa8)}.yc.yR-R .yra{background:#1f6fff}',
'.yc .ycnt{position:absolute;right:3%;top:17%;z-index:4;font-weight:900;font-size:1.25em;background:#ff2e93;border:2px solid #fff;border-radius:10px;padding:0 .3em;box-shadow:0 0 8px #ff2e93}.yc .ycnt.z{background:#4a4570;box-shadow:none;opacity:.8}',
'.yc.yoff{filter:grayscale(.85) brightness(.6)}',
'.ycbig{display:flex;justify-content:center;margin:6px 0}',
':is(#bd,#bdo) .cd.cdy{width:auto;padding:0;border:0;background:none;box-shadow:none;border-radius:10px}',
'#bd.dk .dgrid>button{touch-action:manipulation}',
'#bd.dk .dgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;justify-items:center;padding:8px 10px 140px;max-width:640px;margin:0 auto}',
'#bd.dk .dgrid>button{background:none;border:0;padding:0;position:relative;font:inherit}',
'#bd.dk .dgrid .inf{position:absolute;right:-6px;top:42%;z-index:5;width:28px;height:28px;border-radius:50%;border:2px solid #fff;background:#2f8bff;color:#fff;font-weight:900;font-size:14px}',
'#bdo .bprize{margin:8px auto;text-align:center;font-weight:900;font-size:18px;padding:8px 12px;border-radius:14px;background:linear-gradient(90deg,#ff2e93,#ffb300);color:#fff;box-shadow:0 0 18px #ffb300;animation:bfz .5s ease-out 2}',
'#bdtoast{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:10050;max-width:88vw;padding:10px 16px;border-radius:14px;background:#22184a;border:2px solid #ffd23f;color:#fff;font-weight:900;font-size:15px;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.5);animation:bfz .35s ease-out;pointer-events:none}',
'#bd.dk .tabs.srt{align-items:center;padding-top:0}#bd.dk .tabs.srt b{flex:none;font-size:12px;color:#ffd23f}#bd.dk .tabs.srt button{font-size:12px;padding:3px 9px}',
'#bd.dk .tabs{display:flex;gap:6px;overflow-x:auto;padding:4px 10px;max-width:640px;margin:0 auto}',
'#bd.dk .tabs button{flex:none;font:inherit;font-weight:900;font-size:13px;border:2px solid #fff;border-radius:99px;padding:5px 11px;color:#fff;background:rgba(255,255,255,.12)}#bd.dk .tabs button.on{background:linear-gradient(90deg,#ff2e93,#ffb300);box-shadow:0 0 10px #ff2e93}',
'#bd.dk .dbar{position:fixed;left:0;right:0;bottom:0;z-index:6;background:linear-gradient(0deg,#150a33 70%,rgba(21,10,51,0));padding:16px 10px calc(10px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:6px;align-items:center}',
'#bd.dk .dkh{display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:center;padding:4px 10px;max-width:640px;margin:0 auto}',
'#bd.dk .dkh select,#bd.dk .dkh input{font:inherit;font-weight:900;font-size:15px;border-radius:10px;border:2px solid #ffd23f;padding:5px 8px;background:#fff;color:#22184a;-webkit-user-select:text;user-select:text}',
'.dchips{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 8px}.dchips button{flex:0 0 auto;font:inherit;font-weight:900;font-size:14px;border-radius:12px;border:2px solid #8a7fb8;background:#2a2050;color:#fff;padding:6px 10px;line-height:1.2}.dchips button small{display:block;font-size:11px;color:#ff9db0}.dchips button.ok small{color:#5cff9d}.dchips button.on{border-color:#ffd23f;background:#4a3a10}#bd.dk .dchips{margin:4px 8px 0}' +
'#bd.dk .dkh input{width:9em}#bd.dk .dkh .b{font-size:13px;padding:6px 10px}#bd.dk .dkuse{color:#ffd23f;font-weight:900}',
'#bd.dk .dbar .row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}',
'#bd.dk .dsum{font-weight:900;font-size:14px;text-align:center}#bd.dk .dsum .bad{color:#ff6b81}#bd.dk .dsum .good{color:#5cff9d}',
'#bdo{position:fixed;inset:0;z-index:55;background:rgba(10,4,30,.75);display:grid;place-items:center;padding:14px;overflow:auto}',
'#bdo .bx{background:linear-gradient(160deg,#2a1260,#120634);border:3px solid #ffd23f;border-radius:20px;padding:14px;max-width:420px;width:100%;color:#fff;box-shadow:0 0 30px rgba(255,210,63,.5)}',
// 小さいスマホでも「使う」「OK」などのボタンが 画面の外に出ないように、いちばん下のボタンの列は 画面の下に くっつける
'#bdo :is(.bx,.cdR)>.row:last-child{position:sticky;bottom:-14px;z-index:5;margin:10px -14px -14px;padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(18,6,52,.6),#120634 35%);border-radius:0 0 17px 17px}',
'@media (max-height:700px) and (orientation:portrait){#bdo .ycbig .yc{--w:min(170px,26vh)!important}}',
'#bdo h2{margin:0 0 6px;font-size:21px}#bdo .tx{white-space:pre-line;font-size:16px;line-height:2;background:rgba(255,255,255,.08);border-radius:12px;padding:6px 10px;margin:8px 0}',
'#bdo .big{width:110px;height:110px;display:block;margin:4px auto}#bdo .big svg,#bdo .big img{width:100%;height:100%;object-fit:contain}',
'#bdo .st{display:flex;gap:8px;justify-content:center;font-weight:900;font-size:17px;flex-wrap:wrap}',
'#bdo .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}',
'#bdo .note{font-size:12px;opacity:.8;text-align:center}',
'#bd ruby.kw,#bdo ruby.kw{text-decoration:underline dotted #ffd23f;text-underline-offset:4px;cursor:pointer}#bd rt,#bdo rt{font-size:.55em;color:#ffe9a0}',
'#bdk{position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:60;background:#fff;color:#22184a;border:3px solid #ffd23f;border-radius:14px;padding:8px 14px;font-weight:900;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.4);max-width:88vw}',
'#bdk small{display:block;font-size:13px;color:#5a5080}',
'#bdo .vs{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center;text-align:center}',
'#bdo .vs .big{width:80px;height:80px}#bdo .hpbar{height:10px;border-radius:9px;background:#333;overflow:hidden}#bdo .hpbar i{display:block;height:100%;background:linear-gradient(90deg,#1fc46b,#ffd23f);transition:width .4s}',
'#bdo .dmg{font-size:26px;font-weight:900;color:#ff4757;text-shadow:0 0 8px #fff;animation:bdp .5s}',
'#bdo .qz{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}',
'#bdo .qz .b{font-size:18px}',
// ---- カードの くわしい表示（cardHTML）：縦画面は 上に絵・下に説明、横画面は 左に絵・右に全文 ----
'#bdo .cdet h2{margin:0;font-size:21px;line-height:1.3}#bdo .cdm{font-size:14px;font-weight:900;opacity:.9}#bdo .cdm .cra{color:#ffd23f}',
'#bdo .cdet .cdh{text-align:center}#bdo .cdst{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0 0;font-weight:900;font-size:15px}',
'#bdo .cdst span,#bdo .dkd .cdst span,#bd .dkd .cdst span{padding:2px 9px;border-radius:99px;background:rgba(255,255,255,.12);white-space:nowrap}#bdo .cdst b,#bd .dkd .cdst b{font-size:1.2em}',
'#bdo .cdst .bce,#bd .dkd .cdst .bce{color:#fff;box-shadow:0 0 0 1.5px #fff}#bdo .cdst .bcs,#bd .dkd .cdst .bcs{background:linear-gradient(180deg,#ff6a3d,#c41f1f)}#bdo .cdst .bch,#bd .dkd .cdst .bch{background:linear-gradient(180deg,#3fd18a,#127a4a)}#bdo .cdst s{opacity:.6;margin-left:4px;font-size:.85em}',
'#bdo .cdland{background:rgba(47,139,255,.18);border:2px solid rgba(127,231,255,.6);border-radius:12px;padding:6px 10px;margin:0 0 8px;font-size:15px;line-height:1.6;font-weight:700}#bdo .cdland b{font-size:1.1em}#bdo .cdland .sm{font-size:12px;opacity:.8}',
// ---- 縦持ちのときの案内（ボードは 横持ちで 遊ぶ） ----
'#bd .rot{display:none;margin:0 10px 6px;padding:6px 10px;border-radius:12px;background:linear-gradient(90deg,#7b2cff,#2f8bff);font-weight:900;font-size:14px;text-align:center;cursor:pointer}#bd .rot b{margin-left:8px;opacity:.8}',
'@media (orientation:portrait){#bd .rot{display:block}}',
'#bd .dkd{display:none}',
// ---- 横画面（スマホを横にしたとき） ----
'@media (orientation:landscape){',
// ボード：左に盤面（画面の高さいっぱい）、右に 上の帯・やること・手札
' #bd:not(.dk){display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);overflow:hidden;padding:0 env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)}',
' #bd:not(.dk) .brd{grid-row:1/3;grid-column:1;align-self:center;grid-template-columns:repeat(10,1fr);grid-template-rows:repeat(8,1fr);aspect-ratio:10/8;width:min(62vw,calc((100vh - 10px) * 1.25));width:min(62vw,calc((100dvh - 10px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px)) * 1.25));margin:5px 4px}',
' #bd:not(.dk) .top{grid-column:2;grid-row:1;padding:6px 8px 2px;padding-top:calc(6px + env(safe-area-inset-top,0px))}#bd:not(.dk) h1{font-size:17px}#bd:not(.dk) .top .x{width:36px;height:36px;font-size:16px}',
' #bd:not(.dk) .dock{grid-column:2;grid-row:2;position:static;display:flex;flex-direction:column;min-height:0;background:rgba(0,0,0,.18);border:0;border-left:2px solid rgba(255,210,63,.35);border-radius:14px 0 0 0;box-shadow:none}',
' #bd:not(.dk) .dock .act{flex:1 1 auto;min-height:0;overflow:auto;max-width:none;padding:6px 8px}',
' #bd:not(.dk) .dock .act p{font-size:15px}',
' #bd:not(.dk) .hand{flex:none;max-width:none;margin:0;padding:4px 8px calc(6px + env(safe-area-inset-bottom,0px))}',
' #bd:not(.dk) .sq{font-size:9px;border-radius:7px}#bd:not(.dk) .pl{font-size:11px;line-height:1.3}#bd:not(.dk) .blg{font-size:12px}',
// くわしい表示などの まど：横に広く、画面の高さに おさめる
' #bdo{padding:6px max(10px,env(safe-area-inset-right,0px)) 6px max(10px,env(safe-area-inset-left,0px))}',
' #bdo .bx{max-width:min(640px,94vw);max-height:calc(100vh - 12px);max-height:calc(100dvh - 12px);overflow:auto}',
' #bdo .bx.wide{max-width:min(860px,96vw)}',
' #bdo .bx.wide{overflow:hidden;padding:12px}',
' #bdo .cdet{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:start}#bdo .cdet .ycbig{margin:0}',
' #bdo .cdet .cdR{max-height:calc(100vh - 42px);max-height:calc(100dvh - 42px);overflow:auto;padding-right:4px}',
' #bdo .cdR>.row:last-child{bottom:0;margin:8px 0 0;padding:8px 0 2px;border-radius:0;background:linear-gradient(rgba(18,6,52,.5),#160838 40%)}',
' #bdo .cdet .ycbig .yc{--w:min(210px,calc((100vh - 44px) * .71))!important;--w:min(210px,calc((100dvh - 44px) * .71))!important}',
' #bdo .cdet .cdh{text-align:left;border-bottom:2px solid rgba(255,210,63,.5);padding-bottom:6px}#bdo .cdet h2{font-size:24px}#bdo .cdet .cdst{justify-content:flex-start}',
' #bdo .cdet .tx{font-size:17px;line-height:1.9;margin:8px 0 4px}#bdo .cdet .note{text-align:left}',
' #bdo .vs .big{width:64px;height:64px}',
// デッキ編成：左に カードの一覧、右に デッキ・説明・枚数と ほぞん
' #bd.dk{--sw:min(330px,40vw);padding-right:calc(var(--sw) + env(safe-area-inset-right,0px));padding-left:env(safe-area-inset-left,0px)}',
' #bd.dk .dkside{position:fixed;top:0;right:0;bottom:0;width:var(--sw);z-index:6;overflow:auto;display:flex;flex-direction:column;gap:4px;background:linear-gradient(180deg,#24104f,#150a33);border-left:2px solid rgba(255,210,63,.5);padding:calc(6px + env(safe-area-inset-top,0px)) calc(6px + env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) 6px;box-shadow:-6px 0 16px rgba(0,0,0,.4)}',
' #bd.dk .dkside .dchips{margin:0;flex-wrap:wrap;overflow:visible;padding:2px}#bd.dk .dkside .dchips button{font-size:13px;padding:4px 8px}',
' #bd.dk .dkside .dkh{padding:2px;max-width:none;margin:0}',
' #bd.dk .dkd{display:block;flex:1 0 auto;background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.18);border-radius:12px;padding:6px 8px}',
' #bd.dk .dkdh{display:flex;gap:8px;align-items:flex-start}#bd.dk .dkdh>div:last-child{flex:1;min-width:0}#bd.dk .dkdn{font-size:17px;line-height:1.3}#bd.dk .dkd .cdm{font-size:12px;font-weight:900;margin-top:2px}#bd.dk .dkd .cdm .cra{color:#ffd23f}',
' #bd.dk .dkd .cdst{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;font-weight:900;font-size:13px}#bd.dk .dkd .cdst span{padding:1px 7px}',
' #bd.dk .dkd .tx{white-space:pre-line;font-size:15px;line-height:1.8;background:rgba(0,0,0,.2);border-radius:10px;padding:4px 8px;margin:6px 0 0}',
' #bd.dk .dkside .dbar{position:sticky;bottom:calc(-6px - env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(27,13,64,.85),#1a0c3e 30%);padding:6px 0 calc(6px + env(safe-area-inset-bottom,0px));margin-bottom:calc(-6px - env(safe-area-inset-bottom,0px));flex:none}',
' #bd.dk .dkhelp{display:none}#bd.dk .dkside .dsum{font-size:13px}#bd.dk .dkside .dbar .b{font-size:14px;padding:7px 10px}',
' #bd.dk .tabs,#bd.dk .dgrid{max-width:none}#bd.dk .dgrid{padding-bottom:24px}',
'}',
'@media (orientation:landscape) and (min-height:600px){#bd:not(.dk) .sq{font-size:10px}#bd:not(.dk) .pl{font-size:13px}#bd:not(.dk) .blg{font-size:14px}}'
].join('\n');
var stEl = document.createElement('style'); stEl.textContent = CSS; document.head.appendChild(stEl);

document.addEventListener('click', function (e) {
  var k = e.target.closest && e.target.closest('ruby.kw'); var old = $('#bdk'); if (old) old.remove();
  if (!k || k.closest('button,a,[data-id],.cd,.sq')) return; // ボタンの中の漢字は ボタンを優先（意味は出さない）
  e.stopPropagation(); var g = GL[k.dataset.k]; if (!g) return;
  var d = document.createElement('div'); d.id = 'bdk'; d.innerHTML = esc(k.dataset.k) + '（' + g[0] + '）<small>' + esc(g[1]) + ' · ' + esc(g[2]) + '</small>';
  document.body.appendChild(d); setTimeout(function () { if (d.parentNode) d.remove(); }, 3500);
}, true);

function sqHTML(i) {
  var s = SQ[i], l = G.land[i], bg, inner = '', cls = 'sq';
  if (s.k === 'castle') { bg = 'linear-gradient(145deg,#ffd23f,#ff8a00)'; inner = '<img class="ic" src="' + IMG('1f3ef') + '"><span class="lv">' + kt('城') + '</span>'; }
  else if (s.k === 'gate') { bg = 'linear-gradient(145deg,#c2185b,#6a1b9a)'; inner = '<img class="ic" src="' + IMG('26e9-fe0f') + '"><span class="lv">' + kt('関所') + s.g + '</span>'; }
  else if (s.k === 'event') { bg = 'linear-gradient(145deg,#ff5fa8,#8f5bff)'; inner = '<img class="ic" src="' + IMG('1f381') + '"><span class="lv">？</span>'; }
  else {
    bg = 'linear-gradient(160deg,' + EL[l.el] + ',rgba(0,0,0,.55))';
    if (l.owner >= 0) cls += ' own' + l.owner;
    if (l.cr) { var mh = DEF[l.cr].hp, hr = Math.max(0, Math.min(1, l.hpNow / mh)); inner += pic(DEF[l.cr], 'cr') + '<span class="shp"><i style="width:' + Math.round(hr * 100) + '%;background:' + (hr > .6 ? '#1fe08a' : hr > .3 ? '#ffd23f' : '#ff4757') + '"></i></span>'; }
    inner += '<span class="lv">' + l.el + (l.owner >= 0 ? ' Lv' + l.lv : '') + '</span>';
    if (l.trap && (l.owner === 0)) inner += '<span class="trap">⚠</span>'; else if (l.trap) inner += '<span class="trap">？</span>';
    var mk = (l.rsv && G.round < l.rsv.r ? '📛' : '') + (l.blk != null ? '🚧' : '') + (G.warp && G.round < G.warp.r && (G.warp.a === i || G.warp.b === i) ? '🌀' : '') + (l.bomb ? '💣' + l.bomb.n : '') + (l.seed ? '🌱' : '') + (l.sis != null && G.land[l.sis] && G.land[l.sis].owner === l.owner && l.owner >= 0 ? '🔗' : ''); if (mk) inner += '<span class="mk">' + mk + '</span>';
  }
  var p = rc(i);
  return '<div class="' + cls + '" data-i="' + i + '" style="grid-row:' + (p[0] + 1) + ';grid-column:' + (p[1] + 1) + ';background:' + bg + '">' + inner + '</div>';
}
function render() {
  var root = $('#bd'); if (!root || !G) return;
  var me = G.pl[0], np = G.pl[1];
  function plH(p, i) {
    return '<div class="pl ' + (G.cur === i ? 'on' : '') + '" style="color:' + p.col + '"><b style="color:#fff">' + esc(p.name) + '</b><br><span style="color:#fff">💰' + p.gold + 'G　資産' + assets(i) + '</span><br><span style="color:#fff">🃏' + p.hand.length + '　' + kt('関所') + (p.gates.A ? 'A✓' : 'A・') + (p.gates.B ? 'B✓' : 'B・') + '　🏯' + kt('周回') + '+' + (cursed(p, 'cLap') ? r10(lapBon(i).bon / 2) : lapBon(i).bon) + 'G</span><br><span class="zn" style="color:#fff">📚' + p.deck.length + ' <u data-z="' + i + ':disc">⚰️' + p.disc.length + '</u> <u data-z="' + i + ':ex">🚫' + p.ex.length + '</u>' + (p.gN ? ' ⏳+' + p.gN : '') + '</span>' + (p.curse ? '<br><span class="crs">😈' + CURSE[p.curse.k][0] + '・のこり' + p.curse.n + '</span>' : '') + '</div>';
  }
  var b = '';
  for (var i = 0; i < NSQ; i++) b += sqHTML(i);
  b += '<div class="mid"><div class="pls">' + plH(me, 0) + plH(np, 1) + '</div><div class="dice" id="bddice">' + esc(G.dtx || '🎲') + '</div><div class="blg" id="bdlg">' +
    G.log.slice(-30).map(function (x) { return '<div>' + kt(x) + '</div>'; }).join('') + '</div><div style="font-size:11px;text-align:center">' + kt('目標') + kt('資産') + ' ' + GOAL + 'G・ラウンド' + G.round + (G.wx && G.round < G.wx.r ? '・' + WXN[G.wx.k] + '（ラウンド' + G.wx.r + 'まで）' : '') + '</div></div>';
  G.pl.forEach(function (p, k) { b += '<div class="tok" id="tok' + k + '" style="color:' + p.col + '">' + (p.me && window.YT ? YT.masc('n') : pic({ img: '1f916' })) + '<span class="ring"></span></div>'; });
  $('#bdb').innerHTML = b; placeTok();
  var lg = $('#bdlg'); if (lg) lg.scrollTop = 1e6;
  renderHand();
  root.querySelectorAll('.sq').forEach(function (e) { e.onclick = function () { sqInfo(+e.dataset.i); }; });
  root.querySelectorAll('[data-z]').forEach(function (e) { e.onclick = function (ev) { ev.stopPropagation(); var z = e.dataset.z.split(':'); zoneView(+z[0], z[1]); }; });
}
// 向きが かわったら 盤面を 作り直す（縦 8×10 ↔ 横 10×8）
try { window.matchMedia('(orientation:portrait)').addEventListener('change', function () { if (G && $('#bdb')) render(); }); } catch (e) {}
function placeTok() {
  G.pl.forEach(function (p, k) {
    var t = $('#tok' + k); if (!t) return; var q = rc(p.pos), cw = 100 / bdW(), ch = 100 / bdH();
    t.style.width = (cw * .945) + '%'; t.style.left = (q[1] * cw + cw * (k ? .42 : .035)) + '%'; t.style.top = (q[0] * ch + ch * (k ? .42 : .035)) + '%';
  });
}
var HSEL = null; // 手札で光らせるカード（いま使えるもの）
function renderHand() {
  var me = G.pl[0], h = $('#bdh'); if (!h) return;
  var sig = me.hand.join(',') + '|' + me.gold;
  if (h.dataset.sig === sig) { // 同じ手札なら 作り直さず 光だけ変える（タップが消えないように）
    h.querySelectorAll('.cd').forEach(function (e) { var k = +e.dataset.k; e.classList.toggle('ok', !!(HSEL && HSEL(DEF[me.hand[k]], k))); });
    return;
  }
  h.dataset.sig = sig;
  h.innerHTML = me.hand.map(function (id, k) {
    var d = DEF[id], ok = HSEL && HSEL(d, k);
    return '<div class="cd cdy' + (ok ? ' ok' : '') + '" data-k="' + k + '">' + ycard(d, { w: 82, cost: costOf(me, d) }) + '</div>';
  }).join('');
  h.querySelectorAll('.cd').forEach(function (e) { e.onclick = function () { var k = +e.dataset.k; cardInfo(me.hand[k], HSEL && HSEL(DEF[me.hand[k]], k) ? k : -1); }; });
}
function log(s) { G.log.push(s); var lg = $('#bdlg'); if (lg) { lg.insertAdjacentHTML('beforeend', '<div>' + kt(s) + '</div>'); lg.scrollTop = 1e6; } }
// 画面の まんなかに 大きく 出して 2.6秒で 消える お知らせ（移動が 止まった 理由など）
function banner(t, sub) { var b = document.createElement('div'); b.className = 'bdwarn'; b.innerHTML = esc(t) + (sub ? '<small>' + kt(sub) + '</small>' : ''); document.body.appendChild(b); sfx('ng'); setTimeout(function () { b.remove(); }, 2600); }
function act(html) { var a = $('#bda'); if (a) a.innerHTML = html; }

/* モーダル（Promise で答えを待つ） */
function modal(html) {
  var o = document.createElement('div'); o.id = 'bdo'; o.innerHTML = '<div class="bx' + (html.indexOf('class="cdet"') >= 0 ? ' wide' : '') + '">' + html + '</div>';
  // カードの くわしい表示：あとに続く ボタンなどは 右の欄に入れる（横画面で 絵の下に かくれないように）
  var c = o.querySelector('.cdet'), r = c && c.querySelector('.cdR'); if (r) while (c.nextSibling) r.appendChild(c.nextSibling);
  document.body.appendChild(o); return o;
}
// いちばん上のモーダルを閉じる（説明を開いたまま 戦闘などが上に出ても、押したほうが 閉じる）
function closeM(el) { if (el && el.nodeType === 1) { el.remove(); return; } var a = document.querySelectorAll('#bdo'); if (a.length) a[a.length - 1].remove(); }
function nmR(d) { return d.yomi && d.yomi !== d.name ? '<ruby>' + esc(d.name) + '<rt>' + esc(d.yomi) + '</rt></ruby>' : esc(d.name); }
// カードの くわしい表示。横画面では「左に絵・右に 名前／種類／レア度／費用／ステータス／効果の全文」の2列（説明文が 切れないように）
// o.land: 右の いちばん上に出す 土地の情報（盤面のクリーチャーを見るとき）、o.hp: いまの体力
function cardHTML(d, p, o) {
  p = p || (G && G.pl[0]) || {}; o = o || {};
  var co = costOf(p, d), rows = [];
  if (d.t === 'c') {
    rows.push('<span class="bce" style="background:' + EL[d.el] + '">' + kt(d.el) + kt('属性') + '</span>');
    rows.push('<span class="bcs">⚔ ' + kt('攻撃力') + ' <b>' + d.st + '</b></span><span class="bch">❤ ' + kt('体力') + ' <b>' + (o.hp != null ? o.hp + '</b>/' + d.hp : d.hp + '</b>') + '</span>');
  }
  if (d.t !== 'o') rows.push('<span class="bcg">🪙 ' + kt('費用') + ' <b>' + co + '</b>' + (co !== d.cost ? '<s>' + d.cost + '</s>' : '') + 'ゴールド</span>');
  return '<div class="cdet"><div class="cdL"><div class="ycbig">' + ycard(d, { w: 170, cost: co, fx: 1 }) + '</div></div>' +
    '<div class="cdR">' + (o.land || '') + '<div class="cdh"><h2>' + nmR(d) + '</h2><div class="cdm">' + kt(TY[d.t]) + '・<b class="cra">' + (RLB[d.rare] || d.rare) + '</b>' + (d.u ? '・ユニーク' : '') + '</div></div>' +
    (rows.length ? '<div class="cdst">' + rows.join('') + '</div>' : '') + '<div class="tx">' + kt(fxText(d)) + '</div><p class="note">漢字の ことばを タップすると、いみが でます</p></div></div>';
}
// 「使う」が出ないときの理由（だれの番か・いまのフェーズ・ゴールドや対象）
function notNow(d) {
  if (!G || G.over || d.t === 'o') return '';
  if (G.cur !== 0) return G.pl[G.cur].name + 'の番。自分の番を まとう。';
  if (!PICK) return '';
  if (!G.prep && ['s', 'l', 't'].indexOf(d.t) >= 0) return '呪文・土地・罠は、サイコロを振る前（準備フェーズ）に 使える。';
  return whyNot(0, d);
}
function cardInfo(id, useK) {
  var d = DEF[id], o = modal(cardHTML(d) + '<div class="row">' + (useK >= 0 ? '<button class="b g" id="bduse">' + kt(PLBL || '使う') + '</button>' : (notNow(d) ? '<p class="note" style="width:100%;color:#ffd23f;font-size:14px">' + kt('いまは 使えない：' + notNow(d)) + '</p>' : '')) + '<button class="b k" id="bdcl">とじる</button></div>');
  $('#bdcl', o).onclick = closeM;
  if (useK >= 0) $('#bduse', o).onclick = function () { closeM(); if (PICK) PICK(useK); };
}
function sqInfo(i) {
  var s = SQ[i], l = G.land[i], t;
  if (s.k === 'castle') t = '城：周回のスタートとゴール。関所AとBを両方通ってから城を通過すると、周回ボーナスを獲得。目標資産に達して城に到着すると勝利。';
  else if (s.k === 'gate') t = '関所' + s.g + '：通過すると印がつく。';
  else if (s.k === 'event') t = 'イベント：止まると、なにかが起きる。';
  else if (l.cr) { // クリーチャーのいる土地：土地の情報と クリーチャーの くわしい表示を 1つの画面で（横画面では 左に絵・右に全文）
    var tl = tollOf(i), own = l.owner >= 0 ? G.pl[l.owner] : null;
    var lb = '<div class="cdland"><div>' + kt('所有者') + '：<b style="color:' + (own ? own.col : '#fff') + '">' + (own ? esc(own.name) : 'なし') + '</b></div><div>' + kt(l.el) + kt('属性') + 'の' + kt('土地') + '・レベル <b>' + l.lv + '</b></div><div>' + kt('価値') + ' <b>' + LVV[l.lv] + '</b>G・' + kt('通行料') + ' <b>' + tl.v + '</b>G</div>' + (tl.f ? '<div class="sm">（' + kt(String(tl.f)) + '）</div>' : '') + '</div>';
    var o = modal(cardHTML(DEF[l.cr], null, { land: lb, hp: l.hpNow }) + '<div class="row"><button class="b k" id="bdcl">とじる</button></div>');
    $('#bdcl', o).onclick = closeM; o.onclick = function (e) { if (e.target === o) closeM(o); };
    return;
  }
  else t = l.el + '属性の土地。' + (l.owner < 0 ? '空き地。クリーチャーを召喚できる。' : G.pl[l.owner].name + 'の土地。レベル' + l.lv + '・価値' + LVV[l.lv] + '。通行料' + tollOf(i).v + 'ゴールド（' + tollOf(i).f + '）。');
  var o2 = modal('<div class="tx">' + kt(t) + '</div><div class="row"><button class="b k" id="bdcl">とじる</button></div>');
  $('#bdcl', o2).onclick = closeM;
}

/* 人の選択を待つしくみ */
var PICK = null, PLBL = '';
function choose(buttons, msg, sel, lbl) { // buttons: [[label, value, cls]]、lbl: カードの説明に出すボタンの文字（ふつうは「使う」）
  return new Promise(function (res) {
    HSEL = sel || null; PLBL = lbl || ''; renderHand();
    act((msg ? '<p>' + kt(msg) + '</p>' : '') + buttons.map(function (b, k) { return '<button class="b ' + (b[2] || '') + '" data-k="' + k + '">' + b[0] + '</button>'; }).join(''));
    $('#bda').querySelectorAll('button').forEach(function (e) { e.onclick = function () { done(buttons[+e.dataset.k][1]); }; });
    PICK = function (k) { done({ hand: k }); };
    function done(v) { PICK = null; HSEL = null; PLBL = ''; act(''); renderHand(); res(v); }
  });
}
function pickLand(filter, msg) { // 盤面のマスを選ぶ
  return new Promise(function (res) {
    var ok = []; for (var i = 0; i < NSQ; i++) if (filter(i)) ok.push(i);
    if (!ok.length) { res(-1); return; }
    // 盤面のマスを押す か、下のボタンを押す（小さいマスが押しにくいとき用）
    act('<p>' + kt(msg) + '（光っているマス か ボタン）</p>' + ok.map(function (i) { var l = G.land[i]; return '<button class="b p tg" data-t="' + i + '">' + (l.cr ? esc(DEF[l.cr].name) + ' ' + l.hpNow + '/' + DEF[l.cr].hp : esc(l.el) + ' Lv' + l.lv) + '</button>'; }).join('') + '<button class="b k tg" id="bdcan">やめる</button>');
    ok.forEach(function (i) { var e = $('#bd .sq[data-i="' + i + '"]'); if (e) { e.style.outline = '4px solid #ffd23f'; e.style.zIndex = 2; e.classList.add('pk'); e.onclick = function () { fin(i); }; } });
    $('#bda').querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { fin(+b.dataset.t); }; });
    $('#bdcan').onclick = function () { fin(-1); };
    function fin(i) { act(''); render(); res(i); }
  });
}
// 計算チャレンジ（正解でボーナス）
function calcQ(q, ans, why) {
  return new Promise(function (res) {
    var opts = [ans], d = [10, 20, -10, 30, -20, 5, -5, 50];
    shuffle(d).forEach(function (x) { var v = ans + x; if (opts.length < 4 && v >= 0 && opts.indexOf(v) < 0) opts.push(v); });
    shuffle(opts);
    var o = modal('<h2>🧮 ' + kt('計算') + 'チャレンジ</h2><div class="tx" style="font-size:20px;text-align:center">' + kt(q) + '</div><p class="note">' + kt(why) + '</p><div class="qz">' + opts.map(function (v) { return '<button class="b p" data-v="' + v + '">' + v + '</button>'; }).join('') + '</div>');
    o.querySelectorAll('.qz .b').forEach(function (b) {
      b.onclick = function () {
        var ok = +b.dataset.v === ans; o.querySelectorAll('.qz .b').forEach(function (x) { x.disabled = true; if (+x.dataset.v === ans) x.className = 'b g'; });
        if (ok) sfx('ok'); else sfx('ng');
        b.insertAdjacentHTML('afterend', ''); setTimeout(function () { closeM(); res(ok); }, ok ? 650 : 1300);
      };
    });
  });
}

/* ---------- ゲームの進行 ---------- */
// 「目を選ぶ」カード（CARD_DESIGN.md 原則3）
function mvR(t) { var q = String(t).split('-'); return [+q[0], +q[1]]; }
function mvS(m) { return m[1] * 100 + (m[1] - m[0]); }
// NPC：選べる目のうち、止まるマスが いちばん良い目
function npcMv(pi, m) {
  var p = G.pl[pi], best = m[1], bs = -1e9;
  for (var v = m[0]; v <= m[1]; v++) {
    var i = (p.pos + v) % NSQ, sq = SQ[i], l = G.land[i], sc = v;
    if (l) { if (l.owner === pi) sc += 30; else if (l.owner < 0) sc += 40; else sc -= tollOf(i).v / 5; }
    if (sq.k === 'castle') sc += 50;
    if (sc > bs) { bs = sc; best = v; }
  }
  return best;
}
async function rollDie() {
  var e = $('#bddice'), v = 1;
  for (var k = 0; k < 8; k++) { v = 1 + rnd(6); if (e) e.textContent = '🎲 ' + v; await sleep(60); }
  sfx('coin'); return v;
}
async function turn() {
  if (G.over) return;
  var pi = G.cur, p = G.pl[pi]; G.used = false; G.acted = 0; p.spT = 0; G.dtx = ''; render();
  log('―― ' + p.name + 'の番 ――');
  if (p.gN) { p.gold += p.gN; log('⏳ ' + p.name + 'は 前のターンの カードで ' + p.gN + 'ゴールドを 受け取った。'); p.gN = 0; render(); }
  if (p.rest > 0) { p.rest--; log(p.name + 'は 休み。'); await sleep(700); tickCurse(pi); return next(); }
  refill(p); render(); await sleep(300);
  if (SF(p).mvSel) { var ms = mvR(SF(p).mvSel); if (!p.mv || mvS(ms) > mvS(p.mv)) p.mv = ms; }
  // サイコロの前: 呪文・土地・罠を1枚使える
  if (p.me) {
    G.prep = true;
    while (true) {
      var fbB = fbList(pi).map(function (k) { var dd = DEF[p.disc[k]]; return ['⚰️ ' + esc(dd.name) + 'を 墓地から（' + costOf(p, dd) + 'G）', { g: k }, 'p']; });
      var ch = await choose([['🎲 サイコロを振る', 'roll', 'g']].concat(fbB), '準備フェーズ：呪文・土地・罠のカードを 何枚でも使える（光っているカード）。', function (d) { return canUse(pi, d); });
      if (ch === 'roll') break;
      if (ch && ch.g !== undefined) { await useCard(pi, ch.g, 1); render(); if (G.over) return; continue; }
      if (ch && ch.hand !== undefined) { var r = await useCard(pi, ch.hand); render(); if (G.over) return; }
    }
  } else { await npcPre(pi); }
  G.prep = false;
  var steps, extra = '';
  p.mvUsed = 0;
  if (p.mv) {
    var m = p.mv; p.mv = null;
    if (p.me) { var bs = []; for (var v = m[0]; v <= m[1]; v++) bs.push([String(v), v, 'g']); steps = await choose(bs, '進む目を 選ぶ（' + m[0] + '〜' + m[1] + '）。'); }
    else steps = npcMv(pi, m);
    extra = '選んだ目'; p.mvUsed = 1; var de = $('#bddice'); if (de) de.textContent = '🎯 ' + steps;
  } else steps = await rollDie();
  if (p.two) { var s2 = await rollDie(); extra = '＋' + s2; steps += s2; p.two = 0; }
  if (p.dbl) { steps *= 2; extra += '×2'; p.dbl = 0; }
  if (p.dice) { steps += p.dice; extra += '＋' + p.dice; p.dice = 0; }
  if (cursed(p, 'cSlow') && steps > 3) { var s0 = steps; steps = (steps - 1) % 3 + 1; extra += '→鈍足で' + steps; banner('😈 鈍足の呪い', p.name + 'の 目 ' + s0 + ' → ' + steps + 'マス（1〜3 しか 進めない）'); }
  var bw = 1; if (p.hw) { p.hw = 0; bw = -1; if (wx('wind')) { steps += 2; extra += '＋2（強風）'; } }
  G.dtx = (p.mvUsed ? '🎯 ' : '🎲 ') + steps; var dd = $('#bddice'); if (dd) dd.textContent = G.dtx;
  log(p.name + 'の出た目：' + steps + (extra ? '（' + extra + '）' : '')); if (bw < 0) log('🍃 向かい風：' + p.name + 'は 逆向きに 進む。');
  for (var s = 0; s < steps; s++) {
    p.pos = (p.pos + bw + NSQ) % NSQ; placeTok(); await sleep(170);
    var Lf = G.land[p.pos]; if (p.fpay && s < steps - 1 && Lf && Lf.owner === 1 - pi) { var fv = Math.min(Math.max(0, G.pl[1 - pi].gold), Lf.lv * 10); G.pl[1 - pi].gold -= fv; p.gold += fv; log('👣 足あとの代金：' + G.pl[1 - pi].name + 'から ' + fv + 'ゴールド。'); }
    var Lk = G.land[p.pos]; if (Lk && Lk.blk != null && Lk.blk !== pi && s < steps - 1) { var bo = G.pl[Lk.blk] ? G.pl[Lk.blk].name : '相手'; Lk.blk = null; steps = s + 1; log('🚧 通せんぼ！ ' + p.name + 'は ' + steps + 'マス 進んだ ところで 止まった（' + bo + 'が 置いた）。'); G.dtx = '🚧 ' + steps; render(); banner('🚧 通せんぼ！', p.name + 'は ' + steps + 'マスで 止まった（' + bo + 'が 置いた）'); await sleep(900); }
    var sq = SQ[p.pos]; if (bw < 0) continue;
    if (sq.k === 'gate' && !p.gates[sq.g]) { p.gates[sq.g] = 1; log(p.name + 'は 関所' + sq.g + 'を通過した。'); render(); }
    if (sq.k === 'castle') { await passCastle(pi); if (G.over) return; }
  }
  p.fpay = 0;
  if (G.warp && G.round < G.warp.r && (p.pos === G.warp.a || p.pos === G.warp.b)) { p.pos = p.pos === G.warp.a ? G.warp.b : G.warp.a; placeTok(); log('🌀 ワープ穴！ ' + p.name + 'は つながった マスへ 飛んだ。'); await sleep(300); }
  await land(pi);
  if (G.over) return;
  if (G.pushBack || G.pushCastle) {
    if (G.pushCastle) { p.pos = 0; p.gates = {}; log(p.name + 'は 城へ 送り返された！（関所の通過も リセット）'); }
    else { p.pos = (p.pos + NSQ - G.pushBack) % NSQ; log(p.name + 'は ' + G.pushBack + 'マス 後ろへ もどされた。'); }
    G.pushBack = 0; G.pushCastle = 0; placeTok(); await sleep(400);
  }
  if (!G.acted) { await terrCmd(pi); if (G.over) return; }
  // 手札の上限
  while (p.hand.length > handMax(p)) {
    if (p.me) { var c = await choose([], '手札が多すぎる（' + handMax(p) + '枚まで）。捨てるカードを1枚選ぶ。', function () { return true; }, '🗑 捨てる'); if (c && c.hand !== undefined) { p.disc.push(p.hand.splice(c.hand, 1)[0]); } }
    else { p.hand.sort(function (a, b) { return DEF[a].cost - DEF[b].cost; }); p.disc.push(p.hand.shift()); }
  }
  tickCurse(pi);
  render(); await sleep(400); next();
}
// 呪いは「相手のターン」で数える：自分にかかった呪い（繁栄以外）と、相手の繁栄が 1減る
function tickCurse(pi) {
  lands(pi).forEach(function (i) { var l = G.land[i]; if (!l.bomb) return; l.bomb.n -= wx('sun') ? 2 : 1; if (l.bomb.n > 0) return; l.bomb = null; if (!l.cr) { log('💣 時限爆弾が 爆発した。でも クリーチャーは いなかった。'); return; } l.hpNow -= 50; var nm = DEF[l.cr].name; log('💣 時限爆弾が 爆発！ ' + nm + 'に 50ダメージ。'); if (l.hpNow <= 0) { legacy(pi, l.cr); clearLand(i); log(nm + 'が 倒れた。土地は 空き地になった。'); } });
  var q0 = G.pl[pi]; if (cursed(q0, 'cRot')) { var nr = 0; lands(pi).forEach(function (i) { var l = G.land[i]; if (!l.cr || hasAb(l.cr, '呪いよけ')) return; l.hpNow -= 10; nr++; if (l.hpNow <= 0) { var nm = DEF[l.cr].name; legacy(pi, l.cr); clearLand(i); log('腐敗で ' + nm + 'が 倒れた。'); } }); if (nr) log('😈 腐敗の呪い：' + q0.name + 'の クリーチャー全部が 体力−10。'); }
  G.pl.forEach(function (q, k) { if (!q.curse) return; var mine = CURSE[q.curse.k][2]; if ((k === pi) !== !!mine) { if (--q.curse.n <= 0) { log(q.name + 'の呪い「' + CURSE[q.curse.k][0] + '」が とけた。'); q.curse = null; } } });
}
function next() {
  if (G.over) return;
  G.cur = (G.cur + 1) % G.pl.length;
  if (G.cur === 0) G.round++;
  turn();
}
// 周回ボーナス：100 ＋ 土地の数 × 20 ＋ これまでの周回数 × LAPUP（＋ソーサラー・収入）。周回するたびに ふえる（v5.19・オーナー指示）
function lapBon(pi) {
  var p = G.pl[pi], n = lands(pi).length, inc = 0, k = p.laps || 0;
  lands(pi).forEach(function (i) { var l = G.land[i]; if (l.inc) inc += l.inc; if (l.cr && DEF[l.cr].ab.indexOf('収入') >= 0) inc += 30; });
  return { bon: 100 + n * 20 + k * LAPUP + (SF(p).lap || 0) + inc, f: '100 + 土地' + n + ' × 20' + (k ? ' + 周回' + k + ' × ' + LAPUP : '') + (SF(p).lap ? ' + ' + SF(p).lap : '') + (inc ? ' + 収入' + inc : '') };
}
async function passCastle(pi) {
  var p = G.pl[pi];
  if (p.gates.A && p.gates.B) {
    var n = lands(pi).length, inc = 0;
    lands(pi).forEach(function (i) { var l = G.land[i]; if (hasAb(l.cr, '成長') && (l.gst || 0) < 30) { l.gst = (l.gst || 0) + 10; log('成長！ ' + DEF[l.cr].name + 'は 守るとき 攻撃力+' + l.gst + '。'); } });
    lands(pi).forEach(function (i) { var l = G.land[i]; if (l.cr && DEF[l.cr].ab.indexOf('再生') >= 0 && l.hpNow < DEF[l.cr].hp) { l.hpNow = Math.min(DEF[l.cr].hp, l.hpNow + 20); log('再生！ ' + DEF[l.cr].name + 'の体力 +20（' + l.hpNow + '）。'); } });
    var LB = lapBon(pi), bon = LB.bon; p.laps = (p.laps || 0) + 1;
    if (cursed(p, 'cLap')) { bon = r10(bon / 2); log('😈 貧乏の呪いで 周回ボーナスが 半分。'); }
    p.gold += bon; p.gates = {}; log(p.name + 'は 周回ボーナス ' + bon + 'ゴールドを獲得（' + LB.f + '）。' + (LAPUP ? '次の 周回は さらに +' + LAPUP + '。' : '')); sfx('coin');
    G.land.forEach(function (l) { if (!l || !l.seed || l.seed.p !== pi) return; if (wx('sun')) { log('☀ 日照りで 種が 育たない。'); return; } l.seed.n -= wx('rain') ? 2 : 1; if (l.seed.n > 0) { log('🌱 種が 育っている（あと ' + l.seed.n + '周）。'); return; } l.seed = null; if (l.owner < 0) { l.owner = pi; l.lv = 1; l.cr = 'tok_yak'; l.hpNow = DEF.tok_yak.hp; l.gst = 0; log('🌱 種から「こうし」が 生まれた！ ' + p.name + 'の 土地になった。'); } });
    render();
  }
  if (assets(pi) >= GOAL) return endGame(pi, 'goal');
}
async function land(pi) {
  var p = G.pl[pi], i = p.pos, sq = SQ[i], l = G.land[i];
  if (sq.k === 'castle') { if (assets(pi) >= GOAL) return endGame(pi, 'goal'); return; }
  if (sq.k === 'gate') return;
  if (sq.k === 'event') return eventSq(pi);
  if (l.owner < 0) {
    if (l.rsv && l.rsv.p !== pi && G.round < l.rsv.r) { log('📛 予約札：この空き地は ' + G.pl[l.rsv.p].name + 'の 予約。召喚できない（ラウンド' + l.rsv.r + 'まで）。'); return; }
    var cs = p.hand.map(function (id, k) { return [id, k]; }).filter(function (x) { return DEF[x[0]].t === 'c' && costOf(p, DEF[x[0]]) <= p.gold; });
    if (p.me) {
      if (!cs.length) { log('空き地。召喚できるクリーチャーがない。'); return; }
      var c = await choose([['なにもしない', 'no', 'k']], l.el + '属性の空き地。クリーチャーを召喚する？（光っているカード）', function (d) { return d.t === 'c' && costOf(p, d) <= p.gold; }, '召喚する');
      if (c && c.hand !== undefined) await summon(pi, i, c.hand);
    } else { var k = npcPickSummon(p, l); if (k >= 0) await summon(pi, i, k); }
    return;
  }
  if (l.owner === pi) { log(p.name + 'は 自分の土地に止まった。'); return; } // レベルアップは 領地コマンドで
  // 相手の土地
  var o = G.pl[l.owner];
  if (l.trap && !SF(p).noTrap) { await trapFire(pi, i); if (G.over) return; }
  else if (l.trap && SF(p).noTrap) log(p.name + 'の クリーチャーの 支援で 罠が発動しなかった。');
  var cand = p.hand.map(function (id, k) { return [id, k]; }).filter(function (x) { var d = DEF[x[0]]; return d.t === 'c' && d.ab.indexOf('防御型') < 0 && costOf(p, d) <= p.gold; });
  var choice = null;
  if (p.me) {
    var tl = tollOf(i);
    var r2 = await choose([['通行料を払う（' + tl.v * (G.tollx2 ? 2 : 1) + 'G）', 'pay', 'k']], o.name + 'の土地。クリーチャーで戦闘する？（光っているカード）または 通行料を支払う。',
      function (d) { return d.t === 'c' && d.ab.indexOf('防御型') < 0 && costOf(p, d) <= p.gold; }, '⚔ 戦闘する');
    if (r2 && r2.hand !== undefined) choice = r2.hand;
  } else choice = npcPickAttack(pi, i);
  if (choice !== null && choice >= 0) { await battle(pi, i, choice); }
  else await payToll(pi, i, false);
  G.tollx2 = 0;
}
async function summon(pi, i, k) {
  var p = G.pl[pi], id = p.hand.splice(k, 1)[0], d = DEF[id], l = G.land[i], cc = costOf(p, d);
  p.gold -= cc; l.seed = null; l.owner = pi; l.lv = Math.max(1, l.lv); l.cr = id; l.hpNow = d.hp; l.gst = 0; G.acted = 1;
  log(p.name + 'は ' + d.name + 'を召喚して 土地を手に入れた。（費用' + cc + 'G）'); if (d.ab.indexOf('知恵') >= 0) { log('知恵！ ' + p.name + 'は 山札の上を 見る。'); await scry(pi, 3); }
  if (d.au && d.au.sumG) { p.gold += d.au.sumG; log(d.name + 'の 支援：+' + d.au.sumG + 'ゴールド。'); }
  await etb(pi, id); sfx('win'); render();
}
// 召喚したときの能力（EFFECTS.md G）
async function etb(pi, id) {
  var p = G.pl[pi], o = G.pl[1 - pi], d = DEF[id], h = function (a) { return d.ab.indexOf(a) >= 0; };
  if (h('雷撃')) { var t = npcKillTarget(pi); if (t >= 0) { var L = G.land[t]; L.hpNow -= 20; log('雷撃！ ' + DEF[L.cr].name + 'に 20ダメージ。'); if (L.hpNow <= 0) { var nm = DEF[L.cr].name; legacy(L.owner, L.cr); clearLand(t); log(nm + 'は 倒れた。'); } } }
  if (h('癒し手')) { lands(pi).forEach(function (i) { var L = G.land[i]; if (L.cr) L.hpNow = Math.min(DEF[L.cr].hp, L.hpNow + 20); }); log('癒し手！ 自分のクリーチャー全部の 体力+20。'); }
  if (h('盗人') && o.hand.length) discRand(o, 1, '盗人！ ');
  if (h('墓守') && p.disc.length) { var gk = await pickGrave(pi, '墓守：墓地から 手札にもどすカードを選ぶ。'); if (gk >= 0) { var gid = p.disc.splice(gk, 1)[0]; p.hand.push(gid); log('墓守！ ' + p.name + 'は「' + DEF[gid].name + '」を 手札にもどした。'); } }
  if (h('偵察')) { var nm2 = 0; for (var q = 0; q < 2 && o.deck.length; q++) { o.disc.push(o.deck.pop()); nm2++; } log('偵察！ ' + o.name + 'の 山札の上 ' + nm2 + '枚が 墓地へ。'); }
  if (h('突風')) { o.pos = (o.pos + NSQ - 2) % NSQ; log('突風！ ' + o.name + 'は 2マス 後ろへ。'); placeTok(); }
  if (h('地鳴り')) { var b = -1; lands(1 - pi).forEach(function (i) { var L2 = G.land[i]; if (!L2.prot && L2.lv > 1 && (b < 0 || L2.lv > G.land[b].lv)) b = i; }); if (b >= 0) { G.land[b].lv--; log('地鳴り！ ' + o.name + 'の 土地が レベル' + G.land[b].lv + 'に 下がった。'); } }
  if (h('商売')) { p.gN += 30; log('商売！ 次の ' + p.name + 'のターンに 30ゴールド。'); }
  if (h('探索')) { drawCard(p); await discardOwn(pi, 1); }
}
async function payToll(pi, i, lost) {
  var p = G.pl[pi], l = G.land[i], o = G.pl[l.owner], t = tollOf(i), v = t.v, f = t.f;
  if (G.tollx2) { v *= 2; f += ' × 2（罠）'; }
  if (o.t2) { v *= 2; f += ' × 2（カード）'; o.t2 = 0; }
  if (p.free) { v = 0; f += ' → 0（カード）'; p.free = 0; }
  if (lost && SF(p).loseHalf) { v = r10(v / 2); f += ' × 0.5'; }
  p.gold -= v; o.gold += v; log(p.name + 'は ' + o.name + 'に 通行料 ' + v + 'ゴールドを支払った（' + f + '）。');
  var Ls2 = l.sis != null ? G.land[l.sis] : null; if (v > 0 && Ls2 && Ls2.owner === l.owner && Ls2.sis === i) { var sv = r10(tollOf(l.sis).v / 2); p.gold -= sv; o.gold += sv; log('🔗 姉妹都市：むすんだ 土地の 通行料の 半分 ' + sv + 'ゴールドも 支払った。'); }
  render();
  await solvency(pi);
}
async function solvency(pi) {
  var p = G.pl[pi];
  while (p.gold < 0) {
    var ls = lands(pi);
    if (!ls.length) { // カルドセプトの「魔力枯渇」: 負けにはならず、城にもどって 周回ボーナス分のゴールドで再出発
      var bon = 100 + (SF(p).lap || 0);
      log(p.name + 'は ゴールドがなくなった（破産）。城にもどり、' + bon + 'ゴールドで 再出発。');
      p.gold = bon; p.pos = 0; p.gates = {}; render(); placeTok(); sfx('ng'); await sleep(700); return;
    }
    ls.sort(function (a, b) { return LVV[G.land[a].lv] - LVV[G.land[b].lv]; });
    var i = ls[0], l = G.land[i], v = r10(LVV[l.lv] * .8);
    p.gold += v; G.noIns = 1; clearLand(i); G.noIns = 0;
    log(p.name + 'は ゴールドが足りないので 土地を売った（価値の80% = ' + v + 'G）。'); render(); await sleep(500);
  }
}
async function trapFire(pi, i) {
  var p = G.pl[pi], l = G.land[i], d = DEF[l.trap], f = d.fx, o = G.pl[l.owner];
  log('罠「' + d.name + '」が 発動！'); sfx('ng');
  if (f.rest) { p.rest = 1; log(p.name + 'は 次のターン 休み。'); }
  if (f.steal) { var v = Math.min(f.steal, Math.max(0, p.gold)); p.gold -= v; o.gold += v; log(o.name + 'は ' + v + 'ゴールドを奪った。'); }
  if (f.tollx2) { G.tollx2 = 1; log('この土地の通行料は 2倍！'); }
  if (f.disc) discRand(p, f.disc);
  if (f.stealH) for (var sh = 0; sh < f.stealH && p.hand.length; sh++) { var shc = p.hand.splice(rnd(p.hand.length), 1)[0]; o.hand.push(shc); log('🃏 ' + o.name + 'は ' + p.name + 'の 手札から「' + DEF[shc].name + '」を うばった。'); }
  if (f.lvUp && l.lv < 5) { l.lv++; log('罠の土地が レベル' + l.lv + 'になった。'); }
  if (f.drawSelf) for (var q = 0; q < f.drawSelf; q++) drawCard(o, true), log(o.name + 'は カードを1枚引いた。');
  if (f.back) G.pushBack = f.back;
  if (f.castle) G.pushCastle = 1;
  var ck = curseOf(f); if (ck) { if (p.curse) log(p.name + 'の呪い「' + CURSE[p.curse.k][0] + '」は 上書きされた。'); p.curse = { k: ck, n: f[ck] }; log('😈 ' + p.name + 'に 呪い「' + CURSE[ck][0] + '」：' + CURSE[ck][1] + '（' + f[ck] + 'ターン）。'); }
  if (f.mill) { var nm = 0; for (var mi = 0; mi < f.mill && p.deck.length; mi++) { p.disc.push(p.deck.pop()); nm++; } log(p.name + 'の 山札の上 ' + nm + '枚が 墓地へ。'); }
  if (f.exG) { for (var xi = 0; xi < f.exG && p.disc.length; xi++) { var bx = 0; p.disc.forEach(function (x, j) { if (DEF[x].cost > DEF[p.disc[bx]].cost) bx = j; }); var xid = p.disc.splice(bx, 1)[0]; p.ex.push(xid); log('🚫 ' + p.name + 'の 墓地の「' + DEF[xid].name + '」を 除外した。'); } }
  if (f.gN) { o.gN += f.gN; log('⏳ 次の ' + o.name + 'のターンに ' + f.gN + 'ゴールド。'); }
  if (f.discC) { var cks = []; p.hand.forEach(function (x, j) { if (DEF[x].t === 'c') cks.push(j); }); if (cks.length) { var cc2 = p.hand.splice(cks[rnd(cks.length)], 1)[0]; p.disc.push(cc2); p.hcut = (p.hcut || 0) + 1; log(p.name + 'は クリーチャー「' + DEF[cc2].name + '」を 捨てた（次の 補充も 1枚 へる）。'); } }
  o.disc.push(l.trap); l.trap = null; render();
  if (p.me) { var m = modal(cardHTML(d, o) + '<div class="row"><button class="b k" id="bdcl">OK</button></div>'); await new Promise(function (r) { $('#bdcl', m).onclick = function () { closeM(); r(); }; }); }
  else await sleep(600);
}

/* 領地コマンド（カルドセプト）: 召喚も戦闘もしなかったターンの終わりに、自分の土地1つに1回 */
var ELCOST = 300;
function adjFree(i) { return [(i + NSQ - 1) % NSQ, (i + 1) % NSQ].filter(function (j) { var l = G.land[j]; return l && l.owner < 0; }); }
async function terrCmd(pi) {
  var p = G.pl[pi], mine = lands(pi); if (!mine.length) return;
  if (!p.me) { // NPC: いちばん価値の高い土地のレベルを上げる
    mine.sort(function (a, b) { return LVV[G.land[b].lv] - LVV[G.land[a].lv]; });
    for (var q = 0; q < mine.length; q++) { var L = G.land[mine[q]]; if (L.lv < 5 && p.gold - lvCost(p, L, 1) >= 250) { p.gold -= lvCost(p, L, 1); L.lv++; log(p.name + 'は 領地コマンドで 土地をレベル' + L.lv + 'に上げた。'); render(); await sleep(400); return; } }
    return;
  }
  while (true) {
    var r = await choose([['🏰 領地コマンド', 'tc', 'p'], ['ターン終了 ▶', 'end', 'k']], '自分の土地1つに 領地コマンドが使える（1ターン1回）。', null);
    if (r !== 'tc') return;
    var i = await pickLand(function (j) { var l = G.land[j]; return l && l.owner === pi; }, 'コマンドを使う 自分の土地を選ぶ。');
    if (i < 0) continue;
    var l = G.land[i], bt = [];
    for (var lv = l.lv + 1; lv <= 5; lv++) { var c = lvCost(p, l, lv - l.lv); bt.push(['⬆ レベル' + lv + '（' + c + 'G）', 'lv' + lv, c <= p.gold]); }
    ['火', '水', '地', '風'].forEach(function (e) { if (e !== l.el) bt.push([e + '属性に 変える（' + ELCOST + 'G）', 'el' + e, ELCOST <= p.gold]); });
    if (l.cr) adjFree(i).forEach(function (j) { bt.push(['➡ 隣の空き地（' + G.land[j].el + '）へ 移動（0G）', 'mv' + j, true]); });
    var sw = p.hand.some(function (id) { return DEF[id].t === 'c' && costOf(p, DEF[id]) <= p.gold; });
    bt.push(['🔁 手札のクリーチャーと 交換', 'sw', sw]);
    var o = modal('<h2>🏰 領地コマンド</h2><div class="tx">' + kt(l.el + '属性・レベル' + l.lv + '・価値' + LVV[l.lv] + 'G' + (l.cr ? '・' + DEF[l.cr].name : '')) + '</div><div class="row" style="flex-direction:column">' +
      bt.map(function (b, k) { return '<button class="b ' + (b[1] === 'sw' ? 'p' : b[1][0] === 'l' ? 'g' : '') + '" data-k="' + k + '"' + (b[2] ? '' : ' disabled') + '>' + kt(b[0]) + '</button>'; }).join('') + '<button class="b k" id="tcno">やめる</button></div>');
    var pickd = await new Promise(function (res) { o.querySelectorAll('button[data-k]').forEach(function (e) { e.onclick = function () { closeM(); res(bt[+e.dataset.k][1]); }; }); $('#tcno', o).onclick = function () { closeM(); res(null); }; });
    if (!pickd) continue;
    if (pickd.slice(0, 2) === 'lv') { var to = +pickd.slice(2), cc = lvCost(p, l, to - l.lv); p.gold -= cc; l.lv = to; log(p.name + 'は 土地をレベル' + to + 'に上げた（' + cc + 'G）。'); }
    else if (pickd.slice(0, 2) === 'el') { p.gold -= ELCOST; l.el = pickd.slice(2); log(p.name + 'は 土地の属性を ' + l.el + 'に変えた（' + ELCOST + 'G）。'); }
    else if (pickd.slice(0, 2) === 'mv') { var j = +pickd.slice(2), L2 = G.land[j]; L2.owner = pi; L2.lv = 1; L2.cr = l.cr; L2.hpNow = l.hpNow; l.cr = null; G.noIns = 1; clearLand(i); G.noIns = 0; log(p.name + 'は ' + DEF[L2.cr].name + 'を 隣の土地へ 移動した。もとの土地は 空き地になった。'); }
    else {
      var ch = await choose([['やめる', 'no', 'k']], '交換する 手札のクリーチャーを選ぶ（光っているカード）。', function (d) { return d.t === 'c' && costOf(p, d) <= p.gold; }, '交換する');
      if (!ch || ch.hand === undefined) continue;
      var nid = p.hand.splice(ch.hand, 1)[0], nd = DEF[nid]; p.gold -= costOf(p, nd); if (l.cr && !DEF[l.cr].tok) p.hand.push(l.cr); l.gst = 0;
      log(p.name + 'は ' + (l.cr ? DEF[l.cr].name + 'を手札にもどし、' : '') + nd.name + 'と 交換した（' + costOf(p, nd) + 'G）。'); l.cr = nid; l.hpNow = nd.hp;
    }
    G.acted = 1; sfx('win'); render(); return;
  }
}
function landOk(l, pi, f) { return l.owner === pi && (!f.lv || l.lv < 5) && (!f.el || (l.cr && DEF[l.cr].el !== '無' && DEF[l.cr].el !== l.el)); }
/* いま使えるか（対象がいないカードは 光らせない） */
// 墓地・除外（EFFECTS.md A-2）
function fbList(pi) { var p = G.pl[pi], a = []; p.disc.forEach(function (id, k) { var d = DEF[id]; if (d && d.t === 's' && d.fx && (d.fx.fb || (d.fx.esc && p.disc.length > 3)) && canUse(pi, d)) a.push(k); }); return a; }
// 自分の墓地から 費用の安いカードを n 枚 除外する（探査・脱出・供養）。skip は 除外しない id
function exileOwn(p, n, skip) { var m = 0; for (var q = 0; q < n; q++) { var b = -1; p.disc.forEach(function (x, j) { if (x !== skip && (b < 0 || DEF[x].cost < DEF[p.disc[b]].cost)) b = j; }); if (b < 0) break; p.ex.push(p.disc.splice(b, 1)[0]); m++; } return m; }
// 自分の手札を n 枚 捨てる（ルーティング）。人は選ぶ、ロボは いちばん安いカード
async function discardOwn(pi, n) {
  var p = G.pl[pi];
  for (var i = 0; i < n && p.hand.length; i++) {
    var k = -1;
    if (p.me) { var c = await choose([], '手札を1枚 選んで 墓地へ 捨てる。', function () { return true; }, '🗑 捨てる'); k = c && c.hand !== undefined ? c.hand : 0; }
    else { k = 0; p.hand.forEach(function (x, j) { if (DEF[x].cost < DEF[p.hand[k]].cost) k = j; }); }
    var id = p.hand.splice(k, 1)[0]; p.disc.push(id); log(p.name + 'は「' + DEF[id].name + '」を 捨てた。');
  }
  render();
}
// 自分の墓地から1枚 選ぶ（ロボは いちばん費用の高いカード）。やめたら -1
function pickGrave(pi, msg) {
  var p = G.pl[pi];
  if (!p.disc.length) return Promise.resolve(-1);
  if (!p.me) { var b = 0; p.disc.forEach(function (x, j) { if (DEF[x].cost > DEF[p.disc[b]].cost) b = j; }); return Promise.resolve(b); }
  return new Promise(function (res) {
    var o = modal('<h2>⚰️ ' + kt('墓地') + '</h2><p>' + kt(msg) + '</p>' + zoneGrid(p.disc, 1) + '<div class="row"><button class="b k" id="bdcl">やめる</button></div>');
    o.querySelectorAll('[data-zk]').forEach(function (e) { e.onclick = function () { closeM(o); res(+e.dataset.zk); }; });
    $('#bdcl', o).onclick = function () { closeM(o); res(-1); };
  });
}
// 自分の墓地から ある種類のカードを選ぶ（ロボは いちばん費用の高いもの）
function pickGraveT(pi, t, msg) {
  var p = G.pl[pi], ks = []; p.disc.forEach(function (x, j) { if (DEF[x].t === t) ks.push(j); });
  return pickFromList(p, p.disc, ks, '⚰️ ' + kt('墓地'), msg);
}
function pickDeckT(pi, t) {
  var p = G.pl[pi], ks = []; p.deck.forEach(function (x, j) { if (DEF[x].t === t) ks.push(j); });
  return pickFromList(p, p.deck, ks, '📚 ' + kt('山札'), '山札から 手札に入れる カードを 選ぶ。');
}
function pickOppHand(pi) {
  var p = G.pl[pi], o = G.pl[1 - pi], ks = o.hand.map(function (x, j) { return j; });
  return pickFromList(p, o.hand, ks, '🃏 ' + esc(o.name) + 'の ' + kt('手札'), '捨てさせる カードを 選ぶ。');
}
function pickFromList(p, arr, ks, title, msg) {
  if (!ks.length) return Promise.resolve(-1);
  if (!p.me) { var b = ks[0]; ks.forEach(function (j) { if (DEF[arr[j]].cost > DEF[arr[b]].cost) b = j; }); return Promise.resolve(b); }
  return new Promise(function (res) {
    var o = modal('<h2>' + title + '</h2><p>' + kt(msg) + '</p><div class="zg">' + ks.map(function (j) { return '<div class="cd cdy ok" data-zk="' + j + '">' + ycard(DEF[arr[j]], { w: 76 }) + '</div>'; }).join('') + '</div><div class="row"><button class="b k" id="bdcl">やめる</button></div>');
    o.querySelectorAll('[data-zk]').forEach(function (e) { e.onclick = function () { closeM(o); res(+e.dataset.zk); }; });
    $('#bdcl', o).onclick = function () { closeM(o); res(p === G.pl[0] && arr !== p.deck && arr !== p.disc ? ks[0] : -1); };
  });
}
// 占術：山札の上 n 枚を見て、それぞれ 山札の上に残すか 墓地へ
async function scry(pi, n) {
  var p = G.pl[pi], top = p.deck.slice(-n).reverse(); if (!top.length) return;
  var keep = top.map(function () { return true; });
  if (!p.me) keep = top.map(function (x) { return DEF[x].cost <= p.gold; });
  else await new Promise(function (res) {
    var o = modal('<h2>🔮 ' + kt('占術') + '</h2><p>' + kt('山札の上の カード。押すと「残す ↔ 墓地へ」が かわる。いちばん左が 次に引くカード。') + '</p><div class="zg" id="scg"></div><div class="row"><button class="b g" id="scok">きめる</button></div>');
    function draw() { $('#scg', o).innerHTML = top.map(function (x, j) { return '<div class="cd cdy' + (keep[j] ? ' ok' : '') + '" data-j="' + j + '" style="opacity:' + (keep[j] ? 1 : .45) + '">' + ycard(DEF[x], { w: 76 }) + '<div style="text-align:center;font-weight:900">' + (keep[j] ? '⬆ 残す' : '⚰️ 墓地へ') + '</div></div>'; }).join(''); o.querySelectorAll('[data-j]').forEach(function (e) { e.onclick = function () { keep[+e.dataset.j] = !keep[+e.dataset.j]; draw(); }; }); }
    draw(); $('#scok', o).onclick = function () { closeM(o); res(); };
  });
  p.deck.splice(p.deck.length - top.length, top.length);
  var g = 0; for (var j = top.length - 1; j >= 0; j--) { if (keep[j]) p.deck.push(top[j]); else { p.disc.push(top[j]); g++; } }
  log(p.name + 'は 山札の上 ' + top.length + '枚を 見て、' + g + '枚を 墓地へ 送った。');
}
function zoneGrid(ids, pick) {
  if (!ids.length) return '<p class="note">' + kt('カードは ありません。') + '</p>';
  var a = ids.map(function (id, k) { return [id, k]; }).reverse(); // 新しいものから
  return '<div class="zg">' + a.map(function (x) { return '<div class="cd cdy' + (pick ? ' ok' : '') + '" data-zk="' + x[1] + '">' + ycard(DEF[x[0]], { w: 76 }) + '</div>'; }).join('') + '</div>';
}
// 山札・墓地・除外を見る（だれでも見られる。山札は枚数だけ）
function zoneView(i, z) {
  var p = G.pl[i], t = z === 'ex' ? '🚫 除外' : '⚰️ 墓地';
  var o = modal('<h2>' + esc(p.name) + 'の ' + kt(t) + '（' + p[z].length + '）</h2><p class="note">' + kt(z === 'ex' ? '除外された カードは このゲームでは もどらない。' : '使った カード・倒れた クリーチャー・捨てた カード。山札が なくなったら シャッフルして 山札に もどる。') + '　📚' + kt('山札') + ' ' + p.deck.length + '</p>' + zoneGrid(p[z]) + '<div class="row"><button class="b k" id="bdcl">とじる</button></div>');
  o.querySelectorAll('[data-zk]').forEach(function (e) { e.onclick = function () { info(p[z][+e.dataset.zk]); }; });
  $('#bdcl', o).onclick = function () { closeM(o); }; o.onclick = function (e) { if (e.target === o) closeM(o); };
}
function canUse(pi, d) {
  var f = d.fx || {}, p = G.pl[pi];
  if (['s', 'l', 't'].indexOf(d.t) < 0 || costOf(p, d) > p.gold) return false;
  if (d.t === 's' && cursed(p, 'cSeal')) return false;
  var some = function (fn) { return G.land.some(function (l, i) { return l && fn(l, i); }); };
  if (d.t === 'l') return some(function (l) { return landOk(l, pi, f); });
  if (d.t === 't') return some(function (l) { return l.owner === pi && !l.trap; });
  if (f.dmg && !some(function (l) { return l.owner === 1 - pi && l.cr && !l.prot && DEF[l.cr].ab.indexOf('呪文無効') < 0; })) return false;
  if (f.lvDown && !some(function (l) { return l.owner === 1 - pi && !l.prot && l.lv > 1; })) return false;
  if ((f.regrow || f.reclaim) && !p.disc.length) return false;
  var oppT = function (l) { return l.owner === 1 - pi && l.cr && !l.prot && DEF[l.cr].ab.indexOf('呪文無効') < 0; };
  if (d.t === 's' && (f.kill || f.exile || f.bounce || f.fight) && !some(oppT)) return false;
  if (d.t === 's' && f.fight && !some(function (l) { return l.owner === pi && l.cr; })) return false;
  if (d.t === 's' && f.heal1 && !some(function (l) { return l.owner === pi && l.cr && l.hpNow < DEF[l.cr].hp; })) return false;
  var empty = function (l) { return l.owner < 0; };
  if (d.t === 's' && f.drainS && !some(oppT)) return false;
  if (d.t === 's' && f.soulBolt && !(some(oppT) && p.disc.some(function (x) { return DEF[x].t === 'c'; }))) return false;
  if (d.t === 's' && f.kuyouG && p.disc.length < 3) return false;
  if (d.t === 's' && f.rsv && !some(empty)) return false;
  if (d.t === 's' && (f.plant || f.swapH || f.cycle) && p.hand.length < 2) return false;
  if (f.discCost && p.hand.length < f.discCost + 1) return false;
  if (d.t === 's' && f.swapH && !G.pl[1 - pi].hand.length) return false;
  if (d.t === 's' && f.ins && p.ins) return false;
  if (d.t === 's' && f.sis && lands(pi).length < 2) return false;
  if (d.t === 's' && f.bomb && !some(function (l) { return oppT(l) && !l.bomb; })) return false;
  if (d.t === 's' && f.seed && !some(function (l) { return l.owner < 0 && !l.seed; })) return false;
  if (d.t === 's' && f.sac && !some(function (l) { return l.owner === pi && l.cr; })) return false;
  if (d.t === 's' && f.swapL && !(some(function (l) { return l.owner === pi && l.cr; }) && some(oppT))) return false;
  if (d.t === 's' && (f.raze || f.tollCut) && !some(function (l) { return l.owner === 1 - pi && !l.prot && (!f.raze || l.lv <= 2); })) return false;
  if (d.t === 's' && (f.token || f.reanim) && !some(empty)) return false;
  if (d.t === 's' && f.reanim && !p.disc.some(function (x) { return DEF[x].t === 'c'; })) return false;
  if (d.t === 's' && (f.tutorC || f.tutorS || f.tutorL) && !p.deck.some(function (x) { return DEF[x].t === (f.tutorC ? 'c' : f.tutorS ? 's' : 'l'); })) return false;
  if (d.t === 's' && f.discPick && !G.pl[1 - pi].hand.length) return false;
  if (d.t === 's' && f.scry && !p.deck.length) return false;
  if (d.t === 's' && f.unprot && !f.dmg && !some(function (l) { return l.owner === 1 - pi && l.prot; })) return false;
  return true;
}
function whyNot(pi, d) {
  var f = d.fx || {}, p = G.pl[pi];
  if (['s', 'l', 't'].indexOf(d.t) < 0) return d.t === 'c' ? 'クリーチャーは、空き地に止まったときに 召喚できる。' : d.t === 'e' ? '装備は、戦闘のときに 使える。' : '';
  if (costOf(p, d) > p.gold) return 'ゴールドが 足りない。';
  if (d.t === 's' && cursed(p, 'cSeal')) return '封印の呪いで、呪文を使えない。';
  if (d.t === 'l' || d.t === 't') return '自分の土地が まだない。クリーチャーを召喚して 土地を手に入れよう。';
  if (f.dmg) return 'ダメージを与えられる 相手のクリーチャーが いない。';
  if (f.lvDown) return 'レベルを下げられる 相手の土地が ない。';
  return '';
}
/* カードを使う（サイコロの前） */
async function useCard(pi, k, fromG) {
  var p = G.pl[pi], src = fromG ? p.disc : p.hand, id = src[k], d = DEF[id], f = d.fx, c = costOf(p, d), opp = G.pl[1 - pi], tgt = -1;
  if (c > p.gold) return false;
  if (d.t === 's' && cursed(p, 'cSeal')) { log(p.name + 'は 封印の呪いで 呪文を使えない。'); return false; }
  if (d.t === 'l') {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && landOk(l, pi, f); }, '使う土地を選ぶ（自分の土地）。') : npcLandTarget(pi, f);
    if (tgt < 0) return false;
  }
  if (d.t === 't') {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === pi && !l.trap; }, '罠を設置する土地を選ぶ（自分の土地）。') : npcTrapTarget(pi);
    if (tgt < 0) return false;
  }
  if (d.t === 's' && (f.dmg || f.drainS || f.soulBolt)) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === 1 - pi && l.cr && !l.prot && DEF[l.cr].ab.indexOf('呪文無効') < 0; }, 'ダメージを与える相手のクリーチャーを選ぶ。') : npcDmgTarget(pi);
    if (tgt < 0) return false;
  }
  var tgt2 = -1;
  if (d.t === 's' && (f.kill || f.exile || f.bounce)) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === 1 - pi && l.cr && !l.prot && DEF[l.cr].ab.indexOf('呪文無効') < 0; }, (f.kill ? '倒す' : f.exile ? '除外する' : '手札にもどす') + ' 相手のクリーチャーを選ぶ。') : npcKillTarget(pi);
    if (tgt < 0) return false;
  }
  if (d.t === 's' && f.fight) {
    tgt2 = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === pi && l.cr; }, '戦わせる 自分のクリーチャーを選ぶ。') : npcFight(pi)[0];
    if (tgt2 < 0) return false;
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === 1 - pi && l.cr && !l.prot && DEF[l.cr].ab.indexOf('呪文無効') < 0; }, '相手のクリーチャーを選ぶ（攻撃力の分だけ ダメージを 与えあう）。') : npcFight(pi)[1];
    if (tgt < 0) return false;
  }
  if (d.t === 's' && f.heal1) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === pi && l.cr && l.hpNow < DEF[l.cr].hp; }, '全回復する 自分のクリーチャーを選ぶ。') : npcHurt(pi);
    if (tgt < 0) return false;
  }
  if (d.t === 's' && f.sac) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === pi && l.cr; }, '墓地へ送る（売る）自分のクリーチャーを選ぶ。') : npcSac(pi);
    if (tgt < 0) return false;
  }
  if (d.t === 's' && f.swapL) {
    tgt2 = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === pi && l.cr; }, '入れかえる 自分のクリーチャーを選ぶ。') : npcSwap(pi)[0];
    if (tgt2 < 0) return false;
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === 1 - pi && l.cr && !l.prot && DEF[l.cr].ab.indexOf('呪文無効') < 0; }, '入れかえる 相手のクリーチャーを選ぶ。') : npcSwap(pi)[1];
    if (tgt < 0) return false;
  }
  if (d.t === 's' && (f.raze || f.tollCut)) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === 1 - pi && !l.prot && (!f.raze || l.lv <= 2); }, f.raze ? '空き地にする 相手の土地を選ぶ。' : '通行料を下げる 相手の土地を選ぶ。') : npcBestOppLand(pi, f.raze);
    if (tgt < 0) return false;
  }
  if (d.t === 's' && f.rsv) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner < 0; }, '予約札を置く 空き地を選ぶ。') : npcEmpty(pi);
    if (tgt < 0) return false;
  }
  if (d.t === 's' && f.blk) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.blk == null; }, '通せんぼを 置く マスを選ぶ（相手が 通ると そこで 止まる）。') : npcBlk(pi);
    if (tgt < 0) return false;
  }
  if (d.t === 's' && f.warp) {
    tgt2 = p.me ? await pickLand(function (i) { return !!G.land[i]; }, 'ワープ穴の 入口を選ぶ。') : npcWarp(pi)[0];
    if (tgt2 < 0) return false;
    tgt = p.me ? await pickLand(function (i) { return !!G.land[i] && i !== tgt2; }, 'ワープ穴の 出口を選ぶ。') : npcWarp(pi)[1];
    if (tgt < 0) return false;
  }
  if (d.t === 's' && f.sis) {
    tgt2 = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === pi; }, 'むすぶ 自分の土地（1つめ）を選ぶ。') : npcSis(pi)[0];
    if (tgt2 < 0) return false;
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === pi && i !== tgt2; }, 'むすぶ 自分の土地（2つめ）を選ぶ。') : npcSis(pi)[1];
    if (tgt < 0) return false;
  }
  if (d.t === 's' && f.bomb) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === 1 - pi && l.cr && !l.prot && !l.bomb && DEF[l.cr].ab.indexOf('呪文無効') < 0; }, '時限爆弾を 置く 相手の土地を選ぶ。') : npcKillTarget(pi);
    if (tgt < 0 || G.land[tgt].bomb) return false;
  }
  if (d.t === 's' && f.seed) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner < 0 && !l.seed; }, '種を まく 空き地を選ぶ。') : npcEmpty(pi);
    if (tgt < 0 || G.land[tgt].seed) return false;
  }
  if (d.t === 's' && (f.token || f.reanim)) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner < 0; }, (f.token ? '「こうし」を置く' : 'クリーチャーを よみがえらせる') + ' 空き地を選ぶ。') : npcEmpty(pi);
    if (tgt < 0) return false;
  }
  if (d.t === 's' && f.unprot) {
    tgt2 = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === 1 - pi && l.prot; }, '結界を外す 相手の土地を選ぶ。') : lands(1 - pi).filter(function (i) { return G.land[i].prot; })[0];
    if (tgt2 == null) tgt2 = -1;
  }
  if (d.t === 's' && f.lvDown) {
    tgt = p.me ? await pickLand(function (i) { var l = G.land[i]; return l && l.owner === 1 - pi && !l.prot && l.lv > 1; }, 'レベルを下げる 相手の土地を選ぶ。') : (function () { var b = -1; lands(1 - pi).forEach(function (i) { var l = G.land[i]; if (!l.prot && l.lv > 1 && (b < 0 || l.lv > G.land[b].lv)) b = i; }); return b; })();
    if (tgt < 0) return false;
  }
  if (f.delve) { var dv = Math.min(Math.ceil(costOf0(p, d) / 10), p.disc.filter(function (x) { return x !== id; }).length); if (dv) log('探査：墓地の ' + exileOwn(p, dv, id) + '枚を 除外して 費用を へらした。'); }
  if (fromG && f.esc && !f.fb) log('脱出：墓地の ' + exileOwn(p, 3, id) + '枚を 除外した。');
  src.splice(k, 1); p.gold -= c; if (d.t === 's') p.spT = (p.spT || 0) + 1; log(p.name + 'は「' + d.name + '」を' + (fromG ? '墓地から ' : '') + '使った。（費用' + c + 'G）');
  if (d.t === 't') { G.land[tgt].trap = id; log(p.name + 'は 土地に 罠を設置した。'); render(); return true; }
  if (d.t === 'l') {
    var l = G.land[tgt];
    if (f.lv) { l.lv = Math.min(5, l.lv + f.lv); log('土地のレベルが ' + l.lv + 'になった。'); }
    if (f.el && l.cr) { l.el = DEF[l.cr].el === '無' ? l.el : DEF[l.cr].el; log('土地の属性が ' + l.el + 'になった。'); }
    if (f.heal && l.cr) l.hpNow = DEF[l.cr].hp;
    if (f.hp20 && l.cr) { l.hpNow = Math.min(DEF[l.cr].hp, l.hpNow + f.hp20); log(DEF[l.cr].name + 'の体力 +' + f.hp20 + '。'); }
    if (f.setEl) { l.el = f.setEl; log('土地の属性が ' + l.el + 'になった。'); }
    if (f.toll) { l.tb = (l.tb || 0) + f.toll; log('この土地の通行料が +' + l.tb + '%になった。'); }
    if (f.hb) { l.hb = (l.hb || 0) + f.hb; log('この土地を守るとき 体力+' + l.hb + '。'); }
    if (f.sb) { l.sb = (l.sb || 0) + f.sb; log('この土地を守るとき 攻撃力+' + l.sb + '。'); }
    if (f.inc) { l.inc = (l.inc || 0) + f.inc; log('この土地は 周回のたびに +' + l.inc + 'ゴールド。'); }
    if (f.prot) { l.prot = 1; log('この土地は 結界で 相手の呪文から守られる。'); }
    if (f.gold) { p.gold += f.gold; log(f.gold + 'ゴールドを獲得。'); }
    if (f.hand1) { l.hand1 = 1; log('この土地を 持っているあいだ、' + p.name + 'の 手札は 8枚まで 補充される。'); }
    if (f.hup) { p.hup = (p.hup || 0) + f.hup; log(p.name + 'の 次の 補充は ' + f.hup + '枚 多い。'); }
    if (f.scry) await scry(pi, f.scry);
    if (f.draw) for (var q2 = 0; q2 < f.draw; q2++) drawCard(p);
  } else {
    if (f.gold) { p.gold += f.gold; log(f.gold + 'ゴールドを獲得。'); }
    if (f.draw) for (var q = 0; q < f.draw; q++) drawCard(p);
    if (f.loot) await discardOwn(pi, f.loot);
    if (f.hup) { p.hup = (p.hup || 0) + f.hup; log('🍙 ' + p.name + 'の 次の 補充は ' + f.hup + '枚 多い（' + (HANDN + f.hup) + '枚まで）。'); }
    if (f.cycle) { var ncy = Math.min(f.cycle, p.hand.length); await discardOwn(pi, ncy); for (var cy = 0; cy < ncy; cy++) drawCard(p, true); log('🍵 ' + p.name + 'は ' + ncy + '枚 捨てて、' + ncy + '枚 引いた。'); }
    if (f.gN) { p.gN += f.gN; log('⏳ 次の ' + p.name + 'のターンの はじめに ' + f.gN + 'ゴールドが 入る。'); }
    if (f.regrow) for (var rg = 0; rg < f.regrow && p.disc.length; rg++) { var gk = await pickGrave(pi, '墓地から 手札にもどすカードを選ぶ。'); if (gk < 0) break; var gid = p.disc.splice(gk, 1)[0]; p.hand.push(gid); log(p.name + 'は 墓地の「' + DEF[gid].name + '」を 手札にもどした。'); }
    if (f.reclaim) for (var rc2 = 0; rc2 < f.reclaim && p.disc.length; rc2++) { var gk2 = await pickGrave(pi, '墓地から 山札の一番上に もどすカードを選ぶ。'); if (gk2 < 0) break; var gid2 = p.disc.splice(gk2, 1)[0]; p.deck.push(gid2); log(p.name + 'は 墓地の「' + DEF[gid2].name + '」を 山札の一番上に もどした。'); }
    if (f.recycle) { var nR = p.disc.length; p.deck = shuffle(p.deck.concat(p.disc)); p.disc = []; log(p.name + 'は 墓地の ' + nR + '枚を 山札にもどして シャッフルした。'); }
    if (f.mill) { var nm = 0; for (var mi = 0; mi < f.mill && opp.deck.length; mi++) { opp.disc.push(opp.deck.pop()); nm++; } log(opp.name + 'の 山札の上 ' + nm + '枚が 墓地へ 行った。'); }
    if (f.exG) { var ne = 0; for (var xi = 0; xi < f.exG && opp.disc.length; xi++) { var bx = 0; opp.disc.forEach(function (x, j) { if (DEF[x].cost > DEF[opp.disc[bx]].cost) bx = j; }); var xid = opp.disc.splice(bx, 1)[0]; opp.ex.push(xid); ne++; log('🚫 ' + opp.name + 'の 墓地の「' + DEF[xid].name + '」を 除外した。'); } if (!ne) log(opp.name + 'の 墓地は 空っぽ。'); }
    if (f.drainS) { var Ld = G.land[tgt]; Ld.hpNow -= f.drainS; p.gold += f.drainS; log(DEF[Ld.cr].name + 'に ' + f.drainS + 'ダメージ。' + p.name + 'は ' + f.drainS + 'ゴールドを得た。'); if (Ld.hpNow <= 0) { legacy(Ld.owner, Ld.cr); clearLand(tgt); log('クリーチャーが倒れ、その土地は空き地になった。'); } }
    if (f.soulBolt) { var sk = await pickGraveT(pi, 'c', '除外する クリーチャーを 墓地から選ぶ（その攻撃力の分 ダメージ）。'); if (sk >= 0) { var sid2 = p.disc.splice(sk, 1)[0], sv2 = DEF[sid2].st, Lb2 = G.land[tgt]; p.ex.push(sid2); Lb2.hpNow -= sv2; log('👻 ' + DEF[sid2].name + 'の たましい！ ' + DEF[Lb2.cr].name + 'に ' + sv2 + 'ダメージ（' + DEF[sid2].name + 'は 除外）。'); if (Lb2.hpNow <= 0) { legacy(Lb2.owner, Lb2.cr); clearLand(tgt); log('クリーチャーが倒れ、その土地は空き地になった。'); } } }
    if (f.kuyouG) { var nk = p.disc.length; p.ex = p.ex.concat(p.disc); p.disc = []; p.gN += 10 * nk; log('🙏 供養：墓地の ' + nk + '枚を 除外した。次の ' + p.name + 'のターンに ' + 10 * nk + 'ゴールド。'); }
    if (f.sac) { var Ls = G.land[tgt], sid = Ls.cr, sv = DEF[sid].cost; legacy(pi, sid); clearLand(tgt); p.gold += sv; log(p.name + 'は ' + DEF[sid].name + 'を 墓地へ送って ' + sv + 'ゴールドを得た。土地は 空き地になった。'); }
    if (f.swapL) { var A1 = G.land[tgt2], B1 = G.land[tgt], tc = A1.cr, th = A1.hpNow; A1.cr = B1.cr; A1.hpNow = B1.hpNow; B1.cr = tc; B1.hpNow = th; A1.gst = 0; B1.gst = 0; log('🔄 クリーチャーを 入れかえた：' + p.name + 'の土地に ' + DEF[A1.cr].name + '、' + opp.name + 'の土地に ' + DEF[B1.cr].name + '（土地は そのまま）。'); }
    if (f.raze) { var Lr = G.land[tgt]; if (Lr.cr) legacy(Lr.owner, Lr.cr); clearLand(tgt); G.land[tgt].lv = 0; log('💥 ' + opp.name + 'の 土地が 空き地に もどった。'); }
    if (f.tollCut) { var Lc = G.land[tgt]; Lc.tb = Math.max(-50, (Lc.tb || 0) - f.tollCut); log('この土地の 通行料が ' + (Lc.tb >= 0 ? '+' : '') + Lc.tb + '% になった。'); }
    if (f.token) { var Lt2 = G.land[tgt]; Lt2.owner = pi; Lt2.lv = 1; Lt2.cr = 'tok_yak'; Lt2.hpNow = DEF.tok_yak.hp; Lt2.gst = 0; log('🐄「こうし」（攻撃力10・体力20）が 空き地に 来た。' + p.name + 'の 土地になった。'); }
    if (f.reanim) { var rk = await pickGraveT(pi, 'c', 'よみがえらせる クリーチャーを 墓地から選ぶ。'); if (rk >= 0) { var rid = p.disc.splice(rk, 1)[0], Lv = G.land[tgt]; Lv.owner = pi; Lv.lv = 1; Lv.cr = rid; Lv.hpNow = DEF[rid].hp; Lv.gst = 0; log('✨ ' + DEF[rid].name + 'が 墓地から よみがえった。'); } }
    if (f.scry) await scry(pi, f.scry);
    if (f.blk) { G.land[tgt].blk = pi; log('🚧 ' + p.name + 'は マスに 通せんぼを 置いた。'); }
    if (f.warp) { G.warp = { a: tgt2, b: tgt, r: G.round + 3 }; log('🌀 ワープ穴が 2つの マスを つないだ（ラウンド' + (G.round + 3) + 'まで）。'); }
    if (f.hw) { opp.hw = 1; log('🍃 ' + opp.name + 'の 次の移動は 向かい風（逆向き）。'); }
    if (f.sis) { G.land[tgt].sis = tgt2; G.land[tgt2].sis = tgt; log('🔗 ' + p.name + 'の 土地2つが 姉妹都市に なった。'); }
    if (f.wx) { G.wx = { k: f.wx, r: G.round + 3 }; log(WXN[f.wx] + '！ ラウンド' + (G.round + 3) + 'まで 天気が かわる（2人とも）。'); }
    if (f.bomb) { G.land[tgt].bomb = { p: pi, n: 3 }; log('💣 ' + DEF[G.land[tgt].cr].name + 'の 土地に 時限爆弾を 置いた（' + opp.name + 'の ターン 3回で 爆発）。'); }
    if (f.seed) { G.land[tgt].seed = { p: pi, n: 2 }; log('🌱 空き地に 種を まいた（' + p.name + 'が 2周すると 育つ）。'); }
    if (f.koto) { var kok = await kotoQ(pi, d), kg = kok ? f.koto * 2 : f.koto; p.gold += kg; if (kok) drawCard(p, true); log('🗣 言霊：' + (kok ? '正解！ ' + kg + 'ゴールドと カード1枚。' : 'ざんねん（正しい 読みは「' + d.yomi + '」）。' + kg + 'ゴールド。')); }
    if (f.fpay) { p.fpay = 1; log('👣 このターン、通りすぎた ' + opp.name + 'の 土地から お金を もらう。'); }
    if (f.rsv) { G.land[tgt].rsv = { p: pi, r: G.round + 3 }; log('📛 空き地に 予約札を置いた（' + opp.name + 'は ラウンド' + (G.round + 3) + 'まで 召喚できない）。'); }
    if (f.ins) { p.ins = 1; log('🛡 ' + p.name + 'は 保険に 入った（次に 土地を 失ったら 価値の半分）。'); }
    if (f.quake) { G.land.forEach(function (Lq) { if (Lq && Lq.owner >= 0 && Lq.lv > 1) Lq.lv--; }); log('🌋 地震！ 2人の 土地 全部の レベルが 1 下がった（最低1）。'); }
    if (f.plant && p.hand.length) { var pk = 0, pos = 1; if (p.me) { var pc = await choose([], '山札に 入れる 手札のカードを 選ぶ。', function () { return true; }, '✉ これを入れる'); pk = pc && pc.hand !== undefined ? pc.hand : 0; pos = await choose([1, 2, 3, 4, 5].map(function (n) { return ['上から ' + n + '枚目', n, 'g']; }), '山札の 何枚目に 入れる？'); } else { p.hand.forEach(function (x, j) { if (DEF[x].cost > DEF[p.hand[pk]].cost) pk = j; }); } var pid = p.hand.splice(pk, 1)[0]; p.deck.splice(Math.max(0, p.deck.length - pos + 1), 0, pid); log('✉ 置き手紙：' + p.name + 'は 手札の カードを 山札の 上から ' + pos + '枚目に 入れた。'); }
    if (f.swapH && p.hand.length && opp.hand.length) { var gk3 = 0; if (p.me) { var hc = await choose([], '相手に わたす 手札のカードを 選ぶ。', function () { return true; }, '📒 これを わたす'); gk3 = hc && hc.hand !== undefined ? hc.hand : 0; } else { p.hand.forEach(function (x, j) { if (DEF[x].cost < DEF[p.hand[gk3]].cost) gk3 = j; }); } var give = p.hand.splice(gk3, 1)[0], got = opp.hand.splice(rnd(opp.hand.length), 1)[0]; p.hand.push(got); opp.hand.push(give); log('📒 交換日記：' + p.name + 'と ' + opp.name + 'が 手札を 1枚ずつ 交換した。' + (p.me ? '（もらったのは「' + DEF[got].name + '」）' : '')); }
    if (f.tutorC || f.tutorS || f.tutorL) { var tt = f.tutorC ? 'c' : f.tutorS ? 's' : 'l', tk = await pickDeckT(pi, tt); if (tk >= 0) { var tid = p.deck.splice(tk, 1)[0]; p.hand.push(tid); log(p.name + 'は 山札から「' + (p.me ? DEF[tid].name : '？') + '」を 手札に入れた。'); } p.deck = shuffle(p.deck); }
    if (f.discPick && opp.hand.length) { var dk = await pickOppHand(pi); var did2 = opp.hand.splice(dk, 1)[0]; opp.disc.push(did2); opp.hcut = (opp.hcut || 0) + 1; log(opp.name + 'は「' + DEF[did2].name + '」を 捨てた（選ばれた）。次の 補充も 1枚 へる。'); }
    if (f.wheel) { var nw = p.hand.length; while (p.hand.length) p.disc.push(p.hand.pop()); for (var wq = 0; wq < nw; wq++) drawCard(p, true); log(p.name + 'は 手札を ' + nw + '枚 捨てて、' + nw + '枚 引いた。'); }
    if (f.swapPos) { var tp0 = p.pos; p.pos = opp.pos; opp.pos = tp0; log('🔄 ' + p.name + 'と ' + opp.name + 'の 位置を 入れかえた。'); placeTok(); }
    if (f.freeToll) { p.free = 1; log(p.name + 'は 次に 相手の土地に止まったとき 通行料が 0。'); }
    if (f.toll2) { p.t2 = 1; log(p.name + 'が 次に 受け取る通行料は 2倍。'); }
    if (f.restS) { opp.rest = 1; log(opp.name + 'は 次のターン 休み。'); }
    if (f.gates) { p.gates.A = 1; p.gates.B = 1; log(p.name + 'は 関所Aと 関所Bを 通ったことに なった。'); }
    if (f.lvAll) { var nl = 0; lands(pi).forEach(function (i) { if (G.land[i].lv === 1) { G.land[i].lv = 2; nl++; } }); log(p.name + 'の レベル1の土地 ' + nl + 'つが レベル2に なった。'); }
    if (f.hp20) { var nh = 0; lands(pi).forEach(function (i) { var l = G.land[i]; if (l.cr && l.hpNow < DEF[l.cr].hp) { l.hpNow = Math.min(DEF[l.cr].hp, l.hpNow + f.hp20); nh++; } }); log('自分のクリーチャー' + (nh ? nh + '体の 体力 +' + f.hp20 : 'は みんな 元気（回復なし）') + '。'); }
    if (f.heal1) { var Lh = G.land[tgt]; Lh.hpNow = DEF[Lh.cr].hp; log(DEF[Lh.cr].name + 'が 全回復した。'); }
    if (f.kill || f.exile || f.bounce) {
      var Lk = G.land[tgt], kid = Lk.cr, kd = DEF[kid], ko = G.pl[Lk.owner];
      if (f.kill) { legacy(Lk.owner, kid); clearLand(tgt); log('💀 ' + kd.name + 'を 倒した。土地は 空き地になった。'); }
      else { Lk.cr = null; clearLand(tgt); if (kd.tok) log(kd.name + 'は 消えた。'); else if (f.exile) { ko.ex.push(kid); ko.gold += kd.cost; log('🚫 ' + kd.name + 'を 除外した（もう もどらない）。かわりに ' + ko.name + 'は ' + kd.cost + 'ゴールドを得た。'); } else { ko.hand.push(kid); log('↩ ' + kd.name + 'は ' + ko.name + 'の 手札に もどった。土地は 空き地になった。'); } }
    }
    if (f.fight) {
      var La = G.land[tgt2], Lb = G.land[tgt], ca = DEF[La.cr], cb = DEF[Lb.cr], sa = ca.st, sb2 = cb.st;
      Lb.hpNow -= sa; La.hpNow -= sb2; log('🥊 ' + ca.name + '（攻撃力' + sa + '）と ' + cb.name + '（攻撃力' + sb2 + '）が 戦った。');
      if (Lb.hpNow <= 0) { legacy(Lb.owner, Lb.cr); clearLand(tgt); log(cb.name + 'は 倒れた。'); } else log(cb.name + 'の体力 ' + Lb.hpNow + '。');
      if (La.hpNow <= 0) { legacy(La.owner, La.cr); clearLand(tgt2); log(ca.name + 'は 倒れた。'); } else log(ca.name + 'の体力 ' + La.hpNow + '。');
    }
    if (f.sweep) { var nsw = 0; G.land.forEach(function (Ls, j) { if (Ls && Ls.cr && !Ls.prot && DEF[Ls.cr].st >= f.sweep) { var nmS = DEF[Ls.cr].name; legacy(Ls.owner, Ls.cr); clearLand(j); nsw++; log('💥 ' + nmS + 'が 倒れた。'); } }); log('攻撃力' + f.sweep + '以上の クリーチャー ' + nsw + '体が 倒れた（結界の土地をのぞく）。'); }
    if (f.unprot && tgt2 >= 0) { G.land[tgt2].prot = 0; log('相手の土地の 結界を 外した。'); }
    if (f.heal) { lands(pi).forEach(function (i) { var l = G.land[i]; if (l.cr) l.hpNow = DEF[l.cr].hp; }); log('自分のクリーチャーが 全回復した。'); }
    if (f.dice) p.dice += f.dice; if (f.dbl) p.dbl = 1; if (f.two) p.two = 1;
    if (f.mv) { var nv = mvR(f.mv); if (!p.mv || mvS(nv) > mvS(p.mv)) p.mv = nv; log('次の移動は ' + p.mv[0] + '〜' + p.mv[1] + ' から 選べる。'); }
    if (f.goldLand) { var gl = f.goldLand * lands(pi).length; p.gold += gl; log('土地' + lands(pi).length + ' × ' + f.goldLand + ' = ' + gl + 'ゴールドを獲得。'); }
    if (f.back) { opp.pos = (opp.pos + NSQ - f.back) % NSQ; log(opp.name + 'を ' + f.back + 'マス 後ろへ もどした。'); placeTok(); }
    if (f.dmgAll) { lands(1 - pi).forEach(function (j) { var L3 = G.land[j]; if (!L3.cr || L3.prot || DEF[L3.cr].ab.indexOf('呪文無効') >= 0) return; L3.hpNow -= f.dmgAll; if (L3.hpNow <= 0) { var nm3 = DEF[L3.cr].name; legacy(1 - pi, L3.cr); clearLand(j); log(nm3 + 'が 倒れた。'); } }); log('相手のクリーチャー全部に ' + f.dmgAll + 'ダメージ。'); }
    if (f.lvDown) { var Lt = G.land[tgt]; Lt.lv = Math.max(1, Lt.lv - f.lvDown); log('相手の土地が レベル' + Lt.lv + 'に 下がった。'); }
    if (SF(p).spellGold) { p.gold += SF(p).spellGold; log('支援で +' + SF(p).spellGold + 'ゴールド。'); }
    var ck = curseOf(f); if (ck) { var tp = CURSE[ck][2] ? p : opp; if (tp.curse) log(tp.name + 'の呪い「' + CURSE[tp.curse.k][0] + '」は 上書きされた。'); tp.curse = { k: ck, n: f[ck] }; log('😈 ' + tp.name + 'に 呪い「' + CURSE[ck][0] + '」：' + CURSE[ck][1] + '（相手の' + f[ck] + 'ターン）。'); }
    if (f.steal) { var v = r10(Math.max(0, opp.gold) * f.steal / 100); opp.gold -= v; p.gold += v; log(opp.name + 'から ' + v + 'ゴールドを奪った（' + (opp.gold + v) + ' × ' + f.steal + '%）。'); }
    if (f.disc) discRand(opp, f.disc);
    if (f.discCost) { await discardOwn(pi, f.discCost); }
    if (f.dmg) {
      var L = G.land[tgt]; L.hpNow -= f.dmg; log(DEF[L.cr].name + 'に ' + f.dmg + 'ダメージ（体力 ' + Math.max(0, L.hpNow) + '）。');
      if (L.hpNow <= 0) { legacy(L.owner, L.cr); clearLand(tgt); log('クリーチャーが倒れ、その土地は空き地になった。'); }
    }
  }
  if (fromG) { p.ex.push(id); log('🚫「' + d.name + '」は 除外された（もう もどらない）。'); } else p.disc.push(id);
  sfx('win'); render(); return true;
}

/* 戦闘 */
function bstat(d, eq, ab, isAtk, landB, hpNow) {
  var e = (eq && DEF[eq].fx) || {}, s = { st: d.st, hp: hpNow, first: 0, pierce: 0, f: '' };
  var useAb = ab;
  s.f = '攻撃力 ' + d.st;
  if (e.st) { s.st += e.st; s.f += (e.st > 0 ? ' + ' : ' − ') + Math.abs(e.st) + '（装備）'; }
  if (useAb && isAtk && d.ab.indexOf('強打') >= 0) { s.st = Math.round(s.st * 1.5); s.f = '（' + s.f + '）× 1.5（強打）'; }
  if (e.hp) s.hp += e.hp;
  if (!isAtk) s.hp += landB;
  s.mx = d.hp + (e.hp || 0) + (isAtk ? 0 : landB); // 体力の最大（バーの100%）
  if ((useAb && d.ab.indexOf('先制') >= 0) || e.first) { s.first = 1; s.firstBy = e.first ? '装備「' + DEF[eq].name + '」' : '能力'; }
  if (useAb && d.ab.indexOf('貫通') >= 0) s.pierce = 1;
  var has = function (a, k) { return (useAb && d.ab.indexOf(a) >= 0) || !!e[k]; };
  if (!isAtk && has('反撃', 'counter')) { s.st = Math.round(s.st * 1.5); s.f = '（' + s.f + '）× 1.5（反撃）'; }
  s.el = d.el; s.ds = has('二段攻撃', 'ds'); s.ind = has('破壊不能', 'ind'); s.reach = !isAtk && has('到達', 'reach'); s.life = has('絆魂', 'life'); s.flank = isAtk && has('側面攻撃', 'flank');
  s.absorb = has('吸収', 'absorb'); s.giant = has('巨人殺し', 'giant'); s.shatter = has('盾割り', 'shatter'); s.iron = isAtk && has('鉄壁', 'iron');
  s.pro = has('火よけ', 'pFire') ? '火' : has('水よけ', 'pWater') ? '水' : has('風よけ', 'pWind') ? '風' : has('地よけ', 'pEarth') ? '地' : '';
  if (has('武士道', 'bsd')) { s.st += 10; s.hp += 10; s.mx += 10; s.f += ' + 10（武士道）'; }
  if (!isAtk && has('番人', 'guard')) { s.st += 20; s.f += ' + 20（番人）'; }
  if (isAtk && has('先駆け', 'van')) { s.first = 1; s.firstBy = '先駆け'; }
  if (has('夜行性', 'night') && G && G.round % 2 === 0) { s.st += 20; s.f += ' + 20（夜行性）'; }
  if (has('怒り', 'rage') && hpNow < d.hp) { s.st += 20; s.f += ' + 20（怒り）'; }
  s.dt = has('接死', 'dt'); s.drain = has('吸血', 'drain'); s.poison = has('毒', 'poison'); s.shield = has('守護', 'shield');
  s.fly = isAtk && useAb && d.ab.indexOf('飛行') >= 0;
  return s;
}
function simBattle(aD, aEq, dD, dEq, landLv, landEl, dHp, x) {
  x = x || {};
  var ae = aEq ? DEF[aEq].fx : {}, de = dEq ? DEF[dEq].fx : {};
  if (ae.nullEq) dEq = null; if (de.nullEq) aEq = null;
  var aAb = !de.nullAb, dAb = !ae.nullAb;
  var lb = landEl === dD.el ? 10 * landLv : 0;
  var A = bstat(aD, aEq, aAb, true, 0, aD.hp), Dd = bstat(dD, dEq, dAb, false, 0, dHp);
  if (A.pierce || ae.pierce) lb = 0; Dd.hp += lb; Dd.mx += lb;
  if (x.aSt) { A.st += x.aSt; A.f += ' + ' + x.aSt; } if (x.aHp) { A.hp += x.aHp; A.mx += x.aHp; }
  if (x.dSt) { Dd.st += x.dSt; } if (x.dHp) { Dd.hp += x.dHp; Dd.mx += x.dHp; }
  if (!A.fly) { if (x.lSt) Dd.st += x.lSt; if (x.lHp) { Dd.hp += x.lHp; Dd.mx += x.lHp; } } // 土地の守り（飛行は受けない）
  if (aAb && aD.ab.indexOf('群れ') >= 0 && x.aHerd) { A.st += 10 * Math.min(3, x.aHerd); A.f += ' + ' + 10 * Math.min(3, x.aHerd) + '（群れ）'; }
  if (dAb && dD.ab.indexOf('群れ') >= 0 && x.dHerd) Dd.st += 10 * Math.min(3, x.dHerd);
  A.st = Math.max(0, A.st); Dd.st = Math.max(0, Dd.st);
  if (wx('wind')) { if (aD.el === '風') { A.st += 20; A.f += ' + 20（強風）'; } if (dD.el === '風') Dd.st += 20; if (aAb && aD.ab.indexOf('飛行') >= 0) A.first = 1; if (dAb && dD.ab.indexOf('飛行') >= 0 && !Dd.first) { Dd.first = 1; Dd.firstBy = '強風の 飛行'; } }
  if (Dd.reach && A.fly) { A.fly = 0; A.f += '（到達で 飛行が 無効）'; }
  if (A.giant && dD.hp >= 60) { A.st += 30; A.f += ' + 30（巨人殺し）'; } if (Dd.giant && aD.hp >= 60) Dd.st += 30;
  if (A.flank) Dd.st = Math.max(0, Dd.st - 10);
  if (A.iron && Dd.first) { Dd.first = 0; Dd.flyOff = 1; }
  if (A.fly && Dd.first) { Dd.first = 0; Dd.flyOff = 1; }
  var order = Dd.first && !A.first ? ['d', 'a'] : ['a', 'd'], log2 = [];
  var why = Dd.flyOff ? '飛行で 相手の先制を受けない → 攻める側が先' : Dd.first && !A.first ? '⚡先制！ 守る側が 先に攻撃（' + Dd.firstBy + '）' : A.first && Dd.first ? '両方 先制 → ふつうどおり 攻める側が先' : A.first ? '攻める側が先（先制あり）' : 'ふつうは 攻める側が先';
  var ah = A.hp, dh = Dd.hp, aSh = A.shield && !Dd.shatter, dSh = Dd.shield && !A.shatter, aHit = 0, dHit = 0, aInd = A.ind, dInd = Dd.ind, aLife = 0, dLife = 0;
  if (A.ds) order.push('a'); if (Dd.ds) order.push('d');
  // 1回の攻撃：守護 → ダメージ → 吸血（steps: [だれ, ダメージ, 受けた側の体力, 種類, 攻めた側の体力]）
  function hit(w) {
    var me = w === 'a' ? A : Dd, dmg = me.st, kind = '';
    if (w === 'a' ? dSh : aSh) { if (w === 'a') dSh = 0; else aSh = 0; dmg = 0; kind = 'shield'; }
    var you = w === 'a' ? Dd : A;
    if (dmg > 0 && you.pro && you.pro === me.el) { dmg = 0; kind = 'pro'; }
    if (dmg > 0 && you.absorb) dmg = Math.max(0, dmg - 10);
    if (me.life && dmg > 0) { if (w === 'a') aLife += dmg; else dLife += dmg; }
    if (w === 'a') dh -= dmg; else ah -= dmg;
    if (dmg > 0) { if (w === 'a') aHit = 1; else dHit = 1; }
    if (dmg > 0 && me.dt && (w === 'a' ? dh : ah) > 0) { if (w === 'a') dh = 0; else ah = 0; kind = 'dt'; }
    if (w === 'a' && dh <= 0 && dInd) { dh = 1; dInd = 0; kind = 'ind'; } if (w === 'd' && ah <= 0 && aInd) { ah = 1; aInd = 0; kind = 'ind'; }
    var heal = 0; if (me.drain && dmg > 0) { heal = Math.floor(dmg / 2); if (w === 'a') { heal = Math.max(0, Math.min(heal, A.mx - ah)); ah += heal; } else { heal = Math.max(0, Math.min(heal, Dd.mx - dh)); dh += heal; } }
    log2.push([w, dmg, w === 'a' ? dh : ah, kind, heal, w === 'a' ? ah : dh]);
  }
  for (var k = 0; k < order.length; k++) {
    if (order[k] === 'a') { if (ah <= 0) break; hit('a'); if (dh <= 0) break; }
    else { if (dh <= 0) break; hit('d'); if (ah <= 0) break; }
  }
  if (A.poison && aHit && ah > 0 && dh > 0) { dh -= 20; log2.push(['a', 20, dh, 'poison', 0, ah]); }
  if (Dd.poison && dHit && dh > 0 && ah > 0) { ah -= 20; log2.push(['d', 20, ah, 'poison', 0, dh]); }
  return { why: why, A: A, D: Dd, lb: lb, ah: ah, dh: dh, steps: log2, aLife: aLife, dLife: dLife, aEq: aEq, dEq: dEq, aAb: aAb, dAb: dAb };
}
// 戦闘の追加ボーナス（支援・土地の守り・衰弱の呪い）
function bonusX(p, o, l, aD) {
  var pi = G.pl.indexOf(p), oi = G.pl.indexOf(o), li = G.land.indexOf(l), aid = aD && aD.id, did = l.cr;
  var aS = (SF(p).stAll || 0) - (cursed(p, 'cWeak') && !hasAb(aid, '呪いよけ') ? 10 : 0), aH = SF(p).hpAll || 0;
  var dS = (SF(o).stAll || 0) - (cursed(o, 'cWeak') && !hasAb(did, '呪いよけ') ? 10 : 0) + (l.gst || 0), dH = (SF(o).hpAll || 0) - (cursed(o, 'cFrail') && !hasAb(did, '呪いよけ') ? 10 : 0);
  if (hasAb(aid, '果敢') && p.spT) aS += 20;
  if (hasAb(aid, '孤高') && lands(pi).length <= 2) { aS += 20; aH += 20; }
  if (hasAb(did, '孤高') && lands(oi).length <= 2) { dS += 20; dH += 20; }
  return { aSt: aS, aHp: aH, dSt: dS, dHp: dH,
    lSt: l.sb || 0, lHp: l.hb || 0, aHerd: aD ? herd(pi, aD.el, li) : 0, dHerd: l.cr ? herd(oi, DEF[l.cr].el, li) : 0 };
}
// 群れ：同じ属性の 自分の土地の数（その土地はのぞく）
function herd(pi, el, skip) { return lands(pi).filter(function (j) { var L = G.land[j]; return j !== skip && L.cr && DEF[L.cr].el === el; }).length; }
// 遺産：倒れたとき 持ち主に60ゴールド
function legacy(pi, id) {
  if (!DEF[id] || DEF[id].t !== 'c') return; var p = G.pl[pi], o = G.pl[1 - pi];
  if (hasAb(id, '遺産')) { p.gold += 60; log('遺産！ ' + p.name + 'は 60ゴールドを得た。'); }
  if (hasAb(id, '形見')) { p.hup = (p.hup || 0) + 1; log('形見！ ' + p.name + 'の 次の 補充は 1枚 多い。'); }
  if (hasAb(id, '呪い返し') && o.hand.length) discRand(o, 1, '呪い返し！ ');
  if (hasAb(id, '遺言')) { p.gN += 50; log('遺言！ 次の ' + p.name + 'のターンに 50ゴールド。'); }
}
async function battle(pi, i, k) {
  var p = G.pl[pi], l = G.land[i], o = G.pl[l.owner], aid = p.hand.splice(k, 1)[0], aD = DEF[aid], dD = DEF[l.cr]; G.acted = 1;
  p.gold -= costOf(p, aD); log(p.name + 'は ' + aD.name + 'で 戦闘をしかけた！（費用' + costOf(p, aD) + 'G）'); render();
  // 装備を選ぶ（攻撃側 → 防御側）
  var aEq = null, dEq = null;
  if (p.me) {
    var r = await choose([['装備なし', 'no', 'k']], '装備を使う？（光っているカード）', function (d) { return d.t === 'e' && costOf(p, d) <= p.gold; }, '装備する');
    if (r && r.hand !== undefined) { aEq = p.hand.splice(r.hand, 1)[0]; p.gold -= costOf(p, DEF[aEq]); }
  } else { var ek = npcEq(p, aD, dD, l, true, null); if (ek >= 0) { aEq = p.hand.splice(ek, 1)[0]; p.gold -= costOf(p, DEF[aEq]); } }
  if (o.me) {
    var r3 = await choose([['装備なし', 'no', 'k']], p.name + 'が ' + aD.name + '（攻撃力' + aD.st + '）で攻めてきた！' + (aEq ? '装備「' + DEF[aEq].name + '」つき。' : '') + '守りの装備を使う？', function (d) { return d.t === 'e' && costOf(o, d) <= o.gold; }, '装備する');
    if (r3 && r3.hand !== undefined) { dEq = o.hand.splice(r3.hand, 1)[0]; o.gold -= costOf(o, DEF[dEq]); }
  } else { var dk = npcEq(o, dD, aD, l, false, aEq); if (dk >= 0) { dEq = o.hand.splice(dk, 1)[0]; o.gold -= costOf(o, DEF[dEq]); } }
  var BX = bonusX(p, o, l, aD);
  var R = simBattle(aD, aEq, dD, dEq, l.lv, l.el, l.hpNow, BX);
  if ((l.sb || l.hb) && R.A.fly) log('飛行で 土地の守りを受けない。'); else if (l.sb || l.hb) log('土地の守り：' + (l.sb ? '攻撃力+' + l.sb + ' ' : '') + (l.hb ? '体力+' + l.hb : ''));
  var hp0 = l.hpNow;
  // ダメージは そのまま 本体の体力から へる（土地ボーナス・装備などの 体力は その戦闘で 倒れにくくなるだけ）〔v5.18〕
  R.aAfter = R.ah > 0 ? Math.max(1, Math.min(aD.hp, aD.hp - (R.A.hp - R.ah) + (aF0(R).regen ? 30 : 0))) : 0;
  R.dAfter = R.dh > 0 ? Math.max(1, Math.min(dD.hp, hp0 - (R.D.hp - R.dh) + (dF0(R).regen ? 30 : 0))) : 0;
  if (!R.dAfter && R.aAfter && R.dAb && dD.ab.indexOf('道連れ') >= 0) R.aAfter = 0; else if (!R.aAfter && R.dAfter && R.aAb && aD.ab.indexOf('道連れ') >= 0) R.dAfter = 0;
  await showBattle(p, o, aD, dD, R, aid, l.cr);
  R.steps.forEach(function (st) { var w = st[0] === 'a' ? aD.name : dD.name, t = st[0] === 'a' ? dD.name : aD.name; if (st[3] === 'shield') log('守護！ ' + t + 'は ' + w + 'の攻撃を 0にした。'); if (st[3] === 'poison') log('毒！ ' + t + 'に さらに 20ダメージ。'); if (st[3] === 'dt') log('接死！ ' + t + 'は ' + w + 'の攻撃で 倒れる。'); if (st[3] === 'pro') log(t + 'は ' + w + 'の 属性の ダメージを 受けない（よけ）。'); if (st[3] === 'ind') log('破壊不能！ ' + (st[0] === 'a' ? dD.name : aD.name) + 'は 体力1で 残った。'); if (st[4]) log('吸血！ ' + w + 'の体力が ' + st[4] + '回復。'); });
  var aDead = R.ah <= 0, dDead = R.dh <= 0;
  if (dDead && !aDead && DEF[l.cr].ab.indexOf('道連れ') >= 0 && R.dAb) { aDead = true; log('道連れ！ ' + aD.name + 'も 倒れた。'); }
  else if (aDead && !dDead && aD.ab.indexOf('道連れ') >= 0 && R.aAb) { dDead = true; log('道連れ！ ' + dD.name + 'も 倒れた。'); }
  var aF = (R.aEq && DEF[R.aEq].fx) || {}, dF = (R.dEq && DEF[R.dEq].fx) || {};
  if (!aDead && aF.gold) { p.gold += aF.gold; log('装備の効果で ' + aF.gold + 'ゴールド。'); }
  if (!dDead && dF.gold) { o.gold += dF.gold; log('装備の効果で ' + dF.gold + 'ゴールド。'); }
  if (R.aLife) { p.gold += R.aLife; log('絆魂！ ' + p.name + 'は ' + R.aLife + 'ゴールドを得た。'); } if (R.dLife) { o.gold += R.dLife; log('絆魂！ ' + o.name + 'は ' + R.dLife + 'ゴールドを得た。'); }
  if (aEq) p.disc.push(aEq); if (dEq) o.disc.push(dEq);
  if (dDead) legacy(l.owner, l.cr); if (aDead) legacy(pi, aid);
  if (dDead && !aDead && R.aAb && aD.ab.indexOf('突撃') >= 0 && R.dh < 0) { var tv = Math.min(-R.dh * 2, Math.max(0, o.gold)); if (tv > 0) { o.gold -= tv; p.gold += tv; log('突撃！ あまったダメージ ' + (-R.dh) + ' × 2 = ' + tv + 'ゴールドを 奪った。'); } }
  if (dDead && !aDead) {
    if (!DEF[l.cr].tok) o.disc.push(l.cr); if (l.trap) { o.disc.push(l.trap); l.trap = null; } // 相手の罠は 土地といっしょに 奪わない（相手の墓て札へ）
    insPay(o, l); l.owner = pi; l.cr = aid; l.gst = 0; l.hpNow = R.aAfter; // 受けたダメージは のこる
    log(p.name + 'の 勝利！ 土地を奪った。' + aD.name + 'の体力 ' + aD.hp + ' → ' + l.hpNow + (aF.regen ? '（装備の効果で 体力+30）' : '') + '。'); sfx('win');
  } else if (dDead && aDead) {
    p.disc.push(aid); clearLand(i);
    log('両方 倒れた。土地は空き地になった。');
  } else {
    if (!dDead) { l.hpNow = R.dAfter; log(dD.name + 'の体力 ' + hp0 + ' → ' + l.hpNow + (dF.regen ? '（装備の効果で 体力+30）' : '') + '。'); } // 受けたダメージは のこる
    if (aDead) { p.disc.push(aid); log(aD.name + 'は 倒れた。'); } else { p.disc.push(aid); log(aD.name + 'は 土地を 奪えず、墓地へ 行った（攻めて 負けたら 墓地へ）。'); }
    log(o.name + 'が 土地を守った。'); sfx('ng');
    await payToll(pi, i, true);
  }
  render();
}
function aDef(id) { return DEF[id]; }
function aF0(R) { return (R.aEq && DEF[R.aEq].fx) || {}; } function dF0(R) { return (R.dEq && DEF[R.dEq].fx) || {}; }
async function showBattle(p, o, aD, dD, R, aid, did) {
  var hpA = R.A.mx, hpD = R.D.mx; // バーは 最大体力が100%（傷ついていれば 最初から へっている）
  var m = modal('<h2 style="text-align:center">⚔ ' + kt('戦闘') + '</h2><div class="vs"><div><div class="big">' + pic(aD) + '</div><b>' + esc(aD.name) + '</b><br>' + kt('攻撃力') + ' ' + R.A.st + '<br>' + kt('体力') + ' <span id="bha">' + R.A.hp + '</span>/' + hpA + '<div class="hpbar"><i id="bia" style="width:' + Math.round(R.A.hp / hpA * 100) + '%"></i></div></div><div style="font-size:26px;font-weight:900">VS</div>' +
    '<div><div class="big">' + pic(dD) + '</div><b>' + esc(dD.name) + '</b><br>' + kt('攻撃力') + ' ' + R.D.st + '<br>' + kt('体力') + ' <span id="bhd">' + R.D.hp + '</span>/' + hpD + (R.D.hp < hpD ? '<br><small style="color:#ff9db0">' + kt('前の戦闘のダメージが のこっている') + '</small>' : '') + '<div class="hpbar"><i id="bid" style="width:' + Math.round(R.D.hp / hpD * 100) + '%"></i></div></div></div>' +
    '<div class="bfirst' + (R.D.first && !R.A.first ? ' on' : '') + '">' + kt(R.why) + '</div>' + '<div class="tx" id="bdbl" style="font-size:14px;line-height:1.8">' + (R.aAb && aD.ab.length ? '攻め：' + kt('能力') + '「' + aD.ab.join('・') + '」<br>' : '') + (R.dAb && dD.ab.length ? '守り：' + kt('能力') + '「' + dD.ab.join('・') + '」<br>' : '') + (R.lb ? kt('土地ボーナス') + '：' + kt('体力') + '+' + R.lb + '（' + kt('属性') + 'が同じ・Lv' + Math.round(R.lb / 10) + ' × 10）<br>' : (R.A.pierce ? kt('貫通') + 'で ' + kt('土地ボーナス') + 'なし<br>' : '')) +
    (R.aEq ? '攻め：' + kt('装備') + '「' + DEF[R.aEq].name + '」' + kt(fxText(DEF[R.aEq])) + '<br>' : '') + (R.dEq ? '守り：' + kt('装備') + '「' + DEF[R.dEq].name + '」' + kt(fxText(DEF[R.dEq])) + '<br>' : '') + '</div><div class="row"><button class="b g" id="bdcl" disabled>…</button></div>');
  await sleep(700);
  for (var k = 0; k < R.steps.length; k++) {
    var s = R.steps[k], who = s[0] === 'a' ? aD.name : dD.name, tgt = s[0] === 'a' ? dD.name : aD.name;
    var msg = s[3] === 'pro' ? who + 'の 攻撃！ ' + tgt + 'は よけて ダメージ0' : s[3] === 'ind' ? who + 'の 攻撃！ ' + tgt + 'は 破壊不能で 体力1' : s[3] === 'dt' ? who + 'の 接死！ ' + tgt + 'は 倒れる' : s[3] === 'poison' ? who + 'の 毒！ ' + tgt + 'に ' + s[1] + 'ダメージ' : s[3] === 'shield' ? who + 'の 攻撃！ ' + tgt + 'の 守護で ダメージ0' : who + 'の 攻撃！ ' + s[1] + 'ダメージ';
    if (s[4]) msg += '（吸血で ' + s[4] + '回復）';
    $('#bdbl', m).insertAdjacentHTML('beforeend', kt(msg) + '<br>');
    var setA = function (v) { $('#bha', m).textContent = Math.max(0, v); $('#bia', m).style.width = Math.max(0, v / hpA * 100) + '%'; }, setD = function (v) { $('#bhd', m).textContent = Math.max(0, v); $('#bid', m).style.width = Math.max(0, v / hpD * 100) + '%'; };
    if (s[0] === 'a') { setD(s[2]); if (s[5] !== undefined) setA(s[5]); } else { setA(s[2]); if (s[5] !== undefined) setD(s[5]); }
    sfx(s[2] <= 0 ? 'win' : 'ng');
    await sleep(900);
  }
  var aft = R.dAfter > 0 ? dD.name + 'の体力 ' + R.dAfter + '/' + dD.hp + '（土地を守った）' : R.aAfter > 0 ? aD.name + 'の体力 ' + R.aAfter + '/' + aD.hp + '（土地を奪った）' : '両方 倒れた';
  $('#bdbl', m).insertAdjacentHTML('beforeend', '<b>' + kt('戦闘のあと：' + aft + (R.dAfter > 0 || R.aAfter > 0 ? '。受けた ダメージは のこる' : '')) + '</b><br>');
  var b = $('#bdcl', m); b.disabled = false; b.textContent = 'OK';
  if (!p.me && !o.me) { closeM(); return; }
  await new Promise(function (r) { b.onclick = function () { closeM(); r(); }; });
}

/* イベントマス */
async function eventSq(pi) {
  var p = G.pl[pi], ev = rnd(9), t = '';
  if (Math.random() < 1 / 5000) { // 伝説の大当たり：その場で勝利（5000分の1）
    log('🌈 ' + p.name + '：伝説の大当たり！！ 5000分の1！');
    if (p.me) { var jm = modal('<h2 style="text-align:center;font-size:28px">🌈 伝説の大当たり！！</h2><div class="tx">' + kt('5000分の1の 奇跡！ この瞬間 勝利が決まった。') + '</div><div class="row"><button class="b g" id="bdcl">やったー！</button></div>'); await new Promise(function (r) { $('#bdcl', jm).onclick = function () { closeM(); r(); }; }); }
    return endGame(pi, 'jackpot');
  }
  if (ev === 0) { p.gold += 100; t = '宝くじに当たった！ 100ゴールドを獲得。'; }
  else if (ev === 1) { p.gold += 50; t = '落とし物を届けた。お礼に 50ゴールドを獲得。'; }
  else if (ev === 2) { lands(pi).forEach(function (i) { var l = G.land[i]; if (l.cr) l.hpNow = Math.max(1, l.hpNow - 10); }); t = '台風が来た！ 自分のクリーチャー全部に 10ダメージ。'; }
  else if (ev === 3) { p.rest = 1; t = '道に迷った。次のターンは休み。'; }
  else if (ev === 4) { p.hup = (p.hup || 0) + 1; t = 'ふくぶくろを もらった！ 次の ターン、手札を 1枚 多く 補充する。'; }
  else if (ev === 5) { var tax = r10(assets(pi) * .05); p.gold -= tax; t = '税金：資産' + assets(pi) + ' × 5% = ' + tax + 'ゴールドを支払う。'; }
  else if (ev === 6) { p.dice += 2; t = '近道を見つけた！ 次のサイコロの出た目+2。'; }
  else if (ev === 7) {
    var a = 3 + rnd(9), b = 3 + rnd(9), ans = a * b; t = '計算クイズ！';
    if (p.me) { var ok = await calcQ(a + ' × ' + b + ' = ？', ans, '正解すると 80ゴールド'); if (ok) { p.gold += 80; t += '正解！ 80ゴールドを獲得。'; } else t += '残念。'; }
    else if (Math.random() < .6) { p.gold += 80; t += p.name + 'は 正解した。80ゴールドを獲得。'; }
  } else {
    t = '日本語クイズ！';
    if (p.me) { var ok2 = await wordQ(); if (ok2) { p.gold += 100; t += '正解！ 100ゴールドを獲得。'; } else t += '残念。'; }
    else if (Math.random() < .6) { p.gold += 100; t += p.name + 'は 正解した。100ゴールドを獲得。'; }
  }
  log(p.name + '：' + t); render();
  if (p.me) { var m = modal('<h2>🎁 イベント</h2><div class="tx">' + kt(t) + '</div><div class="row"><button class="b g" id="bdcl">OK</button></div>'); await new Promise(function (r) { $('#bdcl', m).onclick = function () { closeM(); r(); }; }); }
  await solvency(pi);
}
function wordQ() {
  return new Promise(function (res) {
    var pool = (D.V || []).filter(function (v) { return v[4] >= 3 && v[4] <= 5 && /[一-龯]/.test(v[0]); });
    if (pool.length < 4) pool = D.V || [];
    var w = pool[rnd(pool.length)], opts = [w];
    while (opts.length < 4) { var x = pool[rnd(pool.length)]; if (opts.indexOf(x) < 0 && x[2] !== w[2]) opts.push(x); }
    shuffle(opts);
    var o = modal('<h2>📝 日本語クイズ</h2><div class="tx" style="text-align:center;font-size:26px;font-weight:900"><ruby>' + esc(w[0]) + '<rt>' + esc(w[1]) + '</rt></ruby></div><p class="note">いみは どれ？</p><div class="qz">' +
      opts.map(function (v, k) { return '<button class="b p" data-k="' + k + '" style="font-size:14px">' + esc(v[2]) + '<br><small>' + esc(v[3]) + '</small></button>'; }).join('') + '</div>');
    o.querySelectorAll('.qz .b').forEach(function (b) {
      b.onclick = function () { var ok = opts[+b.dataset.k] === w; o.querySelectorAll('.qz .b').forEach(function (x) { x.disabled = true; if (opts[+x.dataset.k] === w) x.className = 'b g'; }); sfx(ok ? 'ok' : 'ng'); setTimeout(function () { closeM(); res(ok); }, ok ? 650 : 1400); };
    });
  });
}

/* ---------- NPC の考え ---------- */
async function npcPre(pi) {
  var p = G.pl[pi]; await sleep(500);
  var best = -1, score = 0;
  p.hand.forEach(function (id, k) {
    var d = DEF[id], f = d.fx || {}, c = costOf(p, d), sc = 0; if (!canUse(pi, d)) return;
    if (d.t === 's' && cursed(p, 'cSeal')) return;
    if (d.t === 's') { if (f.gold) sc = f.gold - c; if (f.draw) sc = p.gold - c >= 200 ? 30 * f.draw - c / 2 : 0; if (f.steal) sc = G.pl[1 - pi].gold * f.steal / 100 - c; if (f.dmg && npcDmgTarget(pi) >= 0) sc = 60; if (f.heal) sc = lands(pi).some(function (i) { var l = G.land[i]; return l.cr && l.hpNow < DEF[l.cr].hp; }) ? 40 : 0; if (f.disc) sc = 25; if (f.dice || f.dbl || f.two) sc = 10; if (f.mv) sc = p.mv && mvS(p.mv) >= mvS(mvR(f.mv)) ? 0 : 20; if (f.goldLand) sc = f.goldLand * lands(pi).length - c; if (f.dmgAll) sc = 25 * lands(1 - pi).length; if (f.lvDown) sc = lands(1 - pi).some(function (i) { return G.land[i].lv > 1 && !G.land[i].prot; }) ? 70 : 0; if (f.back) sc = 15; if (f.gN) sc = f.gN - c; if (f.kill || f.exile) sc = npcKillTarget(pi) >= 0 ? 90 : 0; if (f.bounce) sc = npcKillTarget(pi) >= 0 ? 55 : 0; if (f.fight) sc = npcFight(pi)[1] >= 0 ? 80 : 0; if (f.hp20 || f.heal1) sc = npcHurt(pi) >= 0 ? 35 : 0; if (f.fpay) sc = 20; if (f.blk) sc = npcBlk(pi) >= 0 ? 30 : 0; if (f.warp) sc = npcWarp(pi)[0] >= 0 ? 25 : 0; if (f.hw) sc = G.pl[1 - pi].hw ? 0 : 20; if (f.sis) sc = lands(pi).length >= 2 ? 35 : 0; if (f.wx) { var wc = function (q, e) { return lands(q).filter(function (i) { return f.wx === 'wind' ? G.land[i].cr && DEF[G.land[i].cr].el === '風' : G.land[i].el === e; }).length; }, wg = f.wx === 'rain' ? '水' : '火', wb = f.wx === 'rain' ? '火' : '水'; sc = (G.wx && G.round < G.wx.r) ? 0 : f.wx === 'wind' ? 20 * (wc(pi) - wc(1 - pi)) + 10 : 15 * (wc(pi, wg) - wc(pi, wb) - wc(1 - pi, wg) + wc(1 - pi, wb)) + 10; } if (f.bomb) sc = npcKillTarget(pi) >= 0 ? 50 : 0; if (f.seed) sc = npcEmpty(pi) >= 0 ? 35 : 0; if (f.koto) sc = f.koto; if (f.rsv) sc = npcEmpty(pi) >= 0 ? 25 : 0; if (f.ins) sc = lands(pi).length >= 3 ? 35 : 0; if (f.quake) { var lvs = function (q) { return lands(q).filter(function (i) { return G.land[i].lv > 1; }).length; }; sc = 40 * (lvs(1 - pi) - lvs(pi)); } if (f.plant) sc = 5; if (f.swapH) sc = 15; if (f.hup) sc = p.hand.length <= 3 ? 15 * f.hup : 5 * f.hup; if (f.cycle) sc = 12; if (f.discCost && p.hand.length < f.discCost + 3) sc = Math.min(sc, 20); if (f.soulBolt) sc = npcKillTarget(pi) >= 0 ? 60 : 0; if (f.kuyouG) sc = 10 * p.disc.length - c; if (f.drainS) sc = npcKillTarget(pi) >= 0 ? 40 + f.drainS : 0; if (f.sac) sc = npcSac(pi) >= 0 && p.gold < 150 ? 40 : 0; if (f.swapL) sc = npcSwap(pi)[0] >= 0 ? 110 : 0; if (f.raze) sc = npcBestOppLand(pi, 1) >= 0 ? 60 + 30 * G.land[npcBestOppLand(pi, 1)].lv : 0; if (f.tollCut) sc = npcBestOppLand(pi) >= 0 ? 30 : 0; if (f.token) sc = npcEmpty(pi) >= 0 ? 70 : 0; if (f.reanim) sc = npcEmpty(pi) >= 0 && p.disc.some(function (x) { return DEF[x].t === 'c'; }) ? 80 : 0; if (f.scry) sc = 10; if (f.tutorC || f.tutorS || f.tutorL) sc = 30; if (f.discPick) sc = 35; if (f.wheel) sc = p.hand.length <= 3 ? 25 : 0; if (f.swapPos) sc = 10; if (f.freeToll || f.toll2) sc = 25; if (f.restS) sc = 40; if (f.gates) sc = p.gates.A && p.gates.B ? 0 : 45; if (f.lvAll) sc = 50 * lands(pi).filter(function (i) { return G.land[i].lv === 1; }).length - c; if (f.unprot) sc = lands(1 - pi).some(function (i) { return G.land[i].prot; }) ? 30 : 0; if (f.sweep) { var sw = function (q) { return lands(q).filter(function (i) { var L = G.land[i]; return L.cr && !L.prot && DEF[L.cr].st >= f.sweep; }).length; }; sc = 45 * (sw(1 - pi) - sw(pi)); } if (f.regrow) sc = 35; if (f.reclaim) sc = 15; if (f.recycle) sc = p.deck.length < 6 ? 30 : 0; if (f.mill) sc = 8 * f.mill; if (f.exG) sc = G.pl[1 - pi].disc.length ? 8 * f.exG : 0; var ck = curseOf(f); if (ck) { var tp = CURSE[ck][2] ? p : G.pl[1 - pi]; sc = tp.curse && (tp.curse.k === ck || (tp === p && !CURSE[tp.curse.k][2])) ? 0 : ck === 'bToll' ? 20 * lands(pi).length : ck === 'cPoor' ? 15 * lands(1 - pi).length : 50; } }
    if (d.t === 'l' && npcLandTarget(pi, f) >= 0) sc = (f.lv ? 80 * f.lv : 0) + (f.toll ? 50 : 0) + (f.inc ? 40 : 0) + (f.hb || f.sb ? 35 : 0) + (f.gold || 0) / 2 + (f.draw ? 25 : 0) + (f.hand1 ? 30 : 0) + (f.scry ? 10 : 0) + (f.hup ? 10 * f.hup : 0) + 15;
    if (d.t === 't' && npcTrapTarget(pi) >= 0) sc = 45;
    if (p.gold - c < 120) sc -= 40;
    if (sc > score) { score = sc; best = k; }
  });
  if (best < 0 && score <= 0) { var fl = fbList(pi).filter(function (k) { return !DEF[p.disc[k]].fx.esc || DEF[p.disc[k]].fx.fb || p.disc.length > 6; }); if (fl.length && p.gold - costOf(p, DEF[p.disc[fl[0]]]) >= 150) { var u2 = await useCard(pi, fl[0], 1); await sleep(500); if (u2 && (p.npcN = (p.npcN || 0) + 1) < 5) return npcPre(pi); } }
  if (best >= 0) { var used = await useCard(pi, best); await sleep(500); if (used && (p.npcN = (p.npcN || 0) + 1) < 5) return npcPre(pi); }
  p.npcN = 0;
}
function npcLandTarget(pi, f) {
  var ls = lands(pi).filter(function (i) { var l = G.land[i]; return landOk(l, pi, f) && (!f.setEl || f.lv || l.el !== f.setEl); });
  ls.sort(function (a, b) { return LVV[G.land[b].lv] - LVV[G.land[a].lv]; }); return ls.length ? ls[0] : -1;
}
function npcTrapTarget(pi) { var ls = lands(pi).filter(function (i) { return !G.land[i].trap; }); ls.sort(function (a, b) { return G.land[b].lv - G.land[a].lv; }); return ls.length ? ls[0] : -1; }
function npcSac(pi) { var b = -1, bv = 1e9; lands(pi).forEach(function (i) { var l = G.land[i]; if (l.cr && !DEF[l.cr].tok && LVV[l.lv] + l.hpNow < bv) { bv = LVV[l.lv] + l.hpNow; b = i; } }); return b; }
function npcBestOppLand(pi, low) { var b = -1; lands(1 - pi).forEach(function (i) { var l = G.land[i]; if (!l.prot && (!low || l.lv <= 2) && (b < 0 || l.lv > G.land[b].lv)) b = i; }); return b; }
function npcBlk(pi) { var o = G.pl[1 - pi], b = -1, bv = -1; for (var k = 1; k <= 6; k++) { var i = (o.pos + k) % NSQ, l = G.land[i]; if (!l || l.blk != null) continue; var v = l.owner === pi ? tollOf(i).v : 0; if (v > bv) { bv = v; b = i; } } return bv > 0 ? b : -1; }
function npcWarp(pi) { var o = G.pl[1 - pi], a = -1, b = -1, bv = -1; lands(pi).forEach(function (i) { var v = tollOf(i).v; if (v > bv) { bv = v; b = i; } }); for (var k = 4; k <= 9 && b >= 0; k++) { var i = (o.pos + k) % NSQ; if (G.land[i] && G.land[i].owner !== pi && i !== b) { a = i; break; } } return a >= 0 && b >= 0 ? [a, b] : [-1, -1]; }
function npcSis(pi) { var ls = lands(pi).sort(function (x, y) { return tollOf(y).v - tollOf(x).v; }); return ls.length >= 2 ? [ls[0], ls[1]] : [-1, -1]; }
function kotoQ(pi, d) {
  var p = G.pl[pi]; if (!p.me) return Promise.resolve(Math.random() < .6);
  var pool = {}; Object.keys(DEF).forEach(function (k) { var y = DEF[k].yomi; if (y && y !== d.yomi && y !== DEF[k].name) pool[y] = 1; });
  var ops = shuffle(shuffle(Object.keys(pool)).slice(0, 3).concat([d.yomi]));
  return choose(ops.map(function (y) { return [y, y, 'p']; }), '🗣 言霊：「' + d.name + '」の 読みは？（正解なら 効果が 2倍）', function () { return false; }).then(function (r) { return r === d.yomi; });
}
function npcEmpty(pi) { var b = -1; G.land.forEach(function (l, i) { if (l && l.owner < 0 && (b < 0 || chainN(pi, l.el) > chainN(pi, G.land[b].el))) b = i; }); return b; }
function npcSwap(pi) { var a = -1, b = npcKillTarget(pi), pw = function (i) { var l = G.land[i]; return DEF[l.cr].st + l.hpNow; }; lands(pi).forEach(function (i) { if (G.land[i].cr && (a < 0 || pw(i) < pw(a))) a = i; }); return a >= 0 && b >= 0 && pw(b) > pw(a) + 30 ? [a, b] : [-1, -1]; }
function npcKillTarget(pi) { var b = -1, bv = -1; G.land.forEach(function (l, i) { if (l && l.owner === 1 - pi && l.cr && !l.prot && DEF[l.cr].ab.indexOf('呪文無効') < 0) { var v = LVV[l.lv] + DEF[l.cr].st + l.hpNow; if (v > bv) { bv = v; b = i; } } }); return b; }
function npcHurt(pi) { var b = -1, bv = 0; lands(pi).forEach(function (i) { var l = G.land[i]; if (l.cr && DEF[l.cr].hp - l.hpNow > bv) { bv = DEF[l.cr].hp - l.hpNow; b = i; } }); return b; }
// 格闘：自分の いちばん強い1体で、倒せる相手（いちばん価値の高い土地）を選ぶ
function npcFight(pi) {
  var me = -1, ms = -1; lands(pi).forEach(function (i) { var l = G.land[i]; if (l.cr && DEF[l.cr].st > ms) { ms = DEF[l.cr].st; me = i; } });
  if (me < 0) return [-1, -1];
  var t = -1, tv = -1; G.land.forEach(function (l, i) { if (l && l.owner === 1 - pi && l.cr && !l.prot && DEF[l.cr].ab.indexOf('呪文無効') < 0 && l.hpNow <= ms) { var v = LVV[l.lv] + DEF[l.cr].st; if (v > tv) { tv = v; t = i; } } });
  return [t < 0 ? -1 : me, t];
}
function npcDmgTarget(pi) {
  var best = -1, bv = -1;
  G.land.forEach(function (l, i) { if (l && l.owner === 1 - pi && l.cr && !l.prot && DEF[l.cr].ab.indexOf('呪文無効') < 0 && l.hpNow <= 30) { var v = LVV[l.lv]; if (v > bv) { bv = v; best = i; } } });
  if (best < 0) G.land.forEach(function (l, i) { if (best < 0 && l && l.owner === 1 - pi && l.cr && !l.prot && DEF[l.cr].ab.indexOf('呪文無効') < 0) best = i; });
  return best;
}
function npcPickSummon(p, l) {
  var best = -1, bs = -1;
  p.hand.forEach(function (id, k) { var d = DEF[id]; if (d.t !== 'c') return; var c = costOf(p, d); if (c > p.gold - 60) return; var s = d.hp + d.st + (d.el === l.el ? 30 : 0) - c * .3; if (s > bs) { bs = s; best = k; } });
  return best;
}
function npcPickAttack(pi, i) {
  var p = G.pl[pi], l = G.land[i], dD = DEF[l.cr], best = -1, bc = 1e9, best2 = -1, bc2 = 1e9, toll = tollOf(i).v;
  p.hand.forEach(function (id, k) {
    var d = DEF[id]; if (d.t !== 'c' || d.ab.indexOf('防御型') >= 0) return; var c = costOf(p, d); if (c > p.gold) return;
    var BXn = bonusX(p, G.pl[l.owner], l, d), R = simBattle(d, null, dD, null, l.lv, l.el, l.hpNow, BXn);
    var eqs = p.hand.filter(function (x) { return DEF[x].t === 'e' && costOf(p, DEF[x]) + c <= p.gold; });
    var win = R.dh <= 0 && R.ah > 0;
    if (!win) eqs.forEach(function (e) { var R2 = simBattle(d, e, dD, null, l.lv, l.el, l.hpNow, BXn); if (R2.dh <= 0 && R2.ah > 0) win = true; });
    if (win && c < bc && (c < toll + LVV[l.lv])) { bc = c; best = k; }
    // 互角でも攻める（オーナー採用 A）：相打ち、または 生き残って 相手の体力を半分以上けずれる。通行料が費用以上のとき
    var even = (R.dh <= 0 && R.ah <= 0) || (R.ah > 0 && R.D.hp - R.dh >= R.D.hp / 2);
    if (!win && even && toll >= c && c + 1e6 < bc2) { bc2 = c + 1e6; best2 = k; }
  });
  return best >= 0 ? best : best2;
}
function npcEq(p, mine, other, l, atk, otherEq) {
  var best = -1;
  p.hand.forEach(function (id, k) {
    if (best >= 0) return; var d = DEF[id]; if (d.t !== 'e' || costOf(p, d) > p.gold) return;
    var R0 = atk ? simBattle(mine, null, other, otherEq, l.lv, l.el, l.hpNow) : simBattle(other, otherEq, mine, null, l.lv, l.el, l.hpNow);
    var R1 = atk ? simBattle(mine, id, other, otherEq, l.lv, l.el, l.hpNow) : simBattle(other, otherEq, mine, id, l.lv, l.el, l.hpNow);
    var good0 = atk ? R0.dh <= 0 && R0.ah > 0 : R0.dh > 0, good1 = atk ? R1.dh <= 0 && R1.ah > 0 : R1.dh > 0;
    if (good1 && !good0) best = k;
  });
  return best;
}

/* ---------- 終わり ---------- */
function endGame(w, why) {
  if (G.over) return; G.over = true; G.why = why;
  if (w < 0) { var a0 = assets(0), a1 = assets(1); w = a0 >= a1 ? 0 : 1; log('ラウンド終了。資産の多いほうの勝利。'); }
  var WHY = { goal: G.pl[w].name + 'が 目標資産 ' + GOAL + 'ゴールドで 城に到着した。', broke: G.pl[1 - w].name + 'の ゴールドと 土地が なくなった（破産）。', jackpot: G.pl[w].name + 'が 伝説の大当たり（5000分の1）を引いた！' }[why] || '';
  var me = G.pl[0], win = w === 0, rank = win ? 1 : 2, prize = prizeOf(rank, G.pl.length);
  try { var P = YT.P(); P.coins += prize.coins; P.tickets = (P.tickets || 0) + prize.tickets; P.boardW = (P.boardW || 0) + (win ? 1 : 0); P.boardN = (P.boardN || 0) + 1; YT.save(); } catch (e) {}
  sfx(win ? 'win' : 'ng');
  var m = modal('<h2 style="text-align:center;font-size:30px">' + (win ? '🏆 勝利！' : '😢 まけ…') + '</h2><div class="tx">' + kt(G.pl[w].name + 'の 勝利。') + '\n【理由】' + kt(WHY) + '\n' + kt('資産') + '：' + me.name + ' ' + assets(0) + 'G ／ ' + G.pl[1].name + ' ' + assets(1) + 'G</div><div class="bprize">' + (win ? '🏆 ' : '') + 'ごほうび：' + prizeTxt(prize) + '</div><div class="row"><button class="b g" id="bdag">もう一回（' + BFEE + '🪙）</button><button class="b k" id="bdcl">おわる</button></div>');
  $('#bdcl', m).onclick = function () { closeM(); closeBoard(); };
  $('#bdag', m).onclick = function () { if (!payFee()) return; closeM(); start(); };
}
// ボードは 横持ちで 遊ぶ。Android の ホーム画面アプリなら 横に固定する（iPhone は できないので 案内だけ出す）
function landLock(on) { try { var so = screen.orientation; if (!so) return; if (on) { var r = so.lock && so.lock('landscape'); if (r && r.catch) r.catch(function () {}); } else if (so.unlock) so.unlock(); } catch (e) {} }
function closeBoard() { landLock(false); GEN++; var r = $('#bd'); if (r) r.remove(); document.querySelectorAll('#bdo').forEach(function (x) { x.remove(); }); G = null; try { YT.go('game'); } catch (e) {} }

/* ---------- 入口（ルール説明） ---------- */
var RULE = [
'【目標】資産（ゴールド＋土地の価値）が ' + GOAL + 'ゴールド以上で 城に止まるか 通過すると勝ち。ラウンドの 上限は ない（目標に とどくまで つづく）。破産では 負けない。',
'【はじめ】資金 ' + START + 'ゴールド・手札' + HANDN + '枚・デッキ ' + DMAX + '枚。盤面は ' + NSQ + 'マス。',
'【1 補充】手札が ' + HANDN + '枚に なるまで 引く（自動）。前のターンに 使った・捨てた 分だけ 補充される。相手に 捨てさせられた 分は、次の 補充が その枚数 へる。🍙のカードで 次の 補充を ふやせる。',
'【2 準備】呪文・土地・罠のカードを 何枚でも使える（ゴールドが足りるかぎり）。→ サイコロを振る。',
'【3〜4 移動】出た目だけ進む。関所AとBを通ってから城を通ると 周回ボーナス（100 ＋ 土地の数 × 20' + (LAPUP ? ' ＋ それまでの 周回数 × ' + LAPUP + '）。周回するたびに ' + LAPUP + 'ずつ ふえる。' : '）。') + '画面の 🏯 は 次の 周回ボーナス。',
'【5 止まったマス】空き地：クリーチャーを召喚できる。相手の土地：罠が発動 → 侵略（戦闘）か 通行料。イベント：何かが起きる。',
'【6 領地コマンド】召喚も侵略もしなかったら、自分の土地1つに1回：レベルアップ・属性変更（' + ELCOST + 'G）・隣の空き地へ移動・手札のクリーチャーと交換。',
'【7 終わり】手札が ' + HANDN + '枚を超えたら 捨てる（支援や 土地で 上限が ふえる）。ゴールドがマイナスなら 土地を価値の80%で売る。土地もなければ 城から100ゴールドで再出発。',
'【通行料】価値 × 0.5 × 連鎖倍率（同じ属性の土地 2つ1.5倍・3つ1.8倍・4つ2倍・5つ以上2.2倍）。',
'【戦闘】攻める側が先（守る側だけ先制なら守る側が先）。守る側は、属性が土地と同じなら 体力+（レベル × 10）。受けた ダメージは 本体の 体力から へり、次の 戦闘にも のこる（土地ボーナスや 装備の 体力は その戦闘で 倒れにくくなるだけ）。回復するのは 呪文・能力「再生」（周回で+20）・装備の「再生」など だけ。',
'【戦闘のあと】攻めて 土地を 奪えなかった クリーチャーは、生きていても 墓地へ 行く。',
'【天気】雨・日照り・強風の カードを 使うと、3ラウンド 天気が かわる（2人とも 受ける。天気は 1つだけ。あとから 使うと 上書き）。',
'【墓地と除外】使ったカード・倒れたクリーチャー・捨てたカードは「⚰️墓地」へ。山札が0枚になったら 墓地をシャッフルして 山札にもどす。「🚫除外」されたカードは このゲームでは もどらない。自分と相手の ⚰️・🚫 を押すと 中身が見られる。',
'【お金のカード】大きなお金は ⏳次の自分のターンの はじめに 入る。',
'【デッキ】' + DMAX + '枚ちょうど。同じカードは4枚まで（持っている枚数まで）。はじめに40枚のスターターがもらえる。'
];
function welcome(after) {
  var got = grantStarter();
  if (got) {
    var m = modal('<h2>🎁 ようこそ！ カード40枚 プレゼント！</h2><p class="note">ヤトラ・ボード（ゲームタブ）で つかえる デッキだよ。ガチャで つよい カードを あつめて、デッキを つよくしよう！</p><div class="dgrid" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-height:46vh;overflow:auto">' +
      got.filter(function (id, i) { return got.indexOf(id) === i; }).map(function (id) { return ycard(DEF[id], { w: 72 }); }).join('') + '</div><div class="row"><button class="b g" id="bdst">やったー！</button></div>');
    sfx('win');
    $('#bdst', m).onclick = function () { closeM(); if (after) after(); }; return true;
  }
  return false;
}
// デッキを ボタンで えらぶ（select は iPhone で こわれやすいので つかわない）
function deckChips(P, coll, on, id) {
  var ds = decks(P);
  return '<div class="dchips" id="' + id + '">' + ds.map(function (d, k) { var n = cleanIds(d.ids, coll).length; if (!n && k !== on && k > 0 && !cleanIds(ds[k - 1].ids, coll).length) return ''; return '<button data-k="' + k + '" class="' + (k === on ? 'on' : '') + (n === DMAX ? ' ok' : '') + '">' + (k === P.bdeckUse ? '⭐ ' : '') + esc(d.name) + '<small>' + n + '/' + DMAX + '</small></button>'; }).join('') + '</div>';
}
function open() {
  if (passGate(open)) return;
  if (welcome(open)) return;
  var P = window.YT && YT.P(), coll = (P && P.coll) || {};
  var dk = deckList(), ok40 = dk.length === DMAX, coins = (P && P.coins) || 0, cnt = { c: 0, e: 0, s: 0, l: 0, t: 0 }; dk.forEach(function (id) { cnt[DEF[id].t]++; });
  var o = modal('<h2>🏯 ヤトラ・ボード <span style="font-size:11px;opacity:.55;font-weight:400">' + esc(window.YATRA_VER || '') + '</span></h2><p class="note">ガチャのキャラで戦う、すごろく＋陣取りのカードゲーム</p>' +
    '<p style="margin:6px 0;font-weight:900">' + kt('使うデッキ（タップで 切りかえ）') + '：</p>' + deckChips(P, coll, P.bdeckUse, 'bdsel') + '<p style="margin:6px 0;font-weight:900">' + esc(decks(P)[P.bdeckUse].name) + '：<span style="color:' + (ok40 ? '#5cff9d' : '#ff6b81') + '">' + dk.length + '/' + DMAX + '枚</span>（' + kt('クリーチャー') + cnt.c + '・' + kt('装備') + cnt.e + '・' + kt('呪文') + cnt.s + '・' + kt('土地') + cnt.l + '・' + kt('罠') + cnt.t + '）</p>' +
    (ok40 ? '' : '<p class="note" style="color:#ff9db0;font-size:14px">' + kt('デッキが ' + DMAX + '枚ではないので 対戦できない。デッキを組もう。') + '</p>') +
    '<div class="row" style="margin:0 0 6px"><button class="b" id="bddk">🃏 デッキを組む</button></div>' +
    '<details class="tx" style="font-size:14px;line-height:2"><summary style="font-weight:900">📖 ' + kt('ルール') + '</summary>' + RULE.map(kt).join('\n') + '</details>' +
    '<p style="margin:6px 0;font-weight:900;text-align:center">🪙 参加料 ' + (ALPHA ? '0コイン（α版のあいだは 無料）' : BFEE + 'コイン') + '　持っている：' + coins + '</p><p style="margin:2px 0 6px;font-size:13px;text-align:center">🏆 勝ち：' + prizeTxt(prizeOf(1, 2)) + '<br>😢 負け：' + prizeTxt(prizeOf(2, 2)) + '</p>' +
    '<div class="row"><button class="b g" id="bdgo"' + (ok40 && coins >= BFEE ? '' : ' disabled') + '>NPCと対戦' + (BFEE ? '（' + BFEE + '🪙）' : '') + '</button><button class="b p" id="bdon">オンライン対戦</button><button class="b k" id="bdcl">もどる</button></div>' +
    (window.YBoard2 ? '<div class="row"><button class="b" id="bd2" style="background:linear-gradient(90deg,#1fbf6b,#2f8bff)">🧪 ' + kt('新しい ルールの 試作（ステージ1〜3）') + '</button></div>' : ''));
  $('#bdcl', o).onclick = closeM;
  if ($('#bd2', o)) $('#bd2', o).onclick = function () { closeM(); YBoard2.open(); };
  $('#bddk', o).onclick = function () { closeM(); deckEdit(open); };
  o.querySelectorAll('#bdsel button').forEach(function (b) { b.onclick = function () { useDeck(+b.dataset.k); sfx('tap'); closeM(); open(); }; });
  $('#bdon', o).onclick = function () { var n = modal('<h2>🌐 オンライン対戦</h2><div class="tx">' + kt('じゅんびちゅう。サーバーの用意ができたら、友だちと対戦できるようになる。いまは NPC と対戦してね。') + '</div><div class="row"><button class="b k" id="bdc2">OK</button></div>'); $('#bdc2', n).onclick = function () { n.remove(); }; };
  $('#bdgo', o).onclick = function () { if (!payFee()) return; closeM(); start(); };
}
function payFee() {
  var P = YT.P(); if (!savedDeck()) return false;
  if ((P.coins || 0) < BFEE) { var m = modal('<div class="tx">' + kt('コインが たりない。参加料は ' + BFEE + 'コイン。クイズで ためよう！') + '</div><div class="row"><button class="b k" id="bdc3">OK</button></div>'); $('#bdc3', m).onclick = function () { m.remove(); }; return false; }
  P.coins -= BFEE; YT.save(); return true;
}
function start() {
  var r = $('#bd'); if (r) r.remove();
  GEN++; PICK = null; HSEL = null;
  newGame();
  var root = document.createElement('div'); root.id = 'bd';
  root.innerHTML = '<div class="top"><button class="x" id="bdx">✕</button><h1>🏯 ヤトラ・ボード</h1><button class="b k" id="bdhelp" style="padding:5px 10px;font-size:13px">ルール</button></div><div class="rot" id="bdrot">📱↻ ' + kt('スマホを 横にすると、画面が 大きく 使えるよ') + '<b>✕</b></div><div class="brd" id="bdb"></div><div class="dock" id="bddock"><div class="act" id="bda"></div><div class="hand" id="bdh"></div></div>';
  document.body.appendChild(root);
  landLock(true);
  $('#bdrot').onclick = function () { this.remove(); };
  $('#bdx').onclick = function () { var m = modal('<div class="tx">ゲームを やめる？（進みは のこらない）</div><div class="row"><button class="b" id="bdy">やめる</button><button class="b k" id="bdn">つづける</button></div>'); $('#bdy', m).onclick = function () { G && (G.over = true); closeBoard(); }; $('#bdn', m).onclick = closeM; };
  $('#bdhelp').onclick = function () { var m = modal('<div class="tx" style="font-size:14px;line-height:2">' + RULE.map(kt).join('\n') + '</div><div class="row"><button class="b k" id="bdcl">とじる</button></div>'); $('#bdcl', m).onclick = closeM; };
  log('ゲーム開始！ 目標資産 ' + GOAL + 'ゴールド。');
  render(); turn();
}
/* ---------- デッキ編成 ---------- */
function toast(msg) { var o = document.getElementById('bdtoast'); if (o) o.remove(); var t = document.createElement('div'); t.id = 'bdtoast'; t.innerHTML = kt(msg); document.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.remove(); }, 2600); }
/* ---------- かけら（CARD_DESIGN.md 7章）：4枚目からを分解して、好きなカードを作る ---------- */
var SHD = { N: [5, 40], R: [20, 100], SR: [50, 400], SSR: [200, 1600], EP: [400, 2400], LG: [800, 3200] }, SHDU = 3000; // [分解でもらえる, 作る値段]
function craftable(id) { var d = DEF[id]; return d && !d.masc && id !== 'tama' && SHD[d.rare]; }
function craftHTML(id) {
  var P = window.YT && YT.P(), d = DEF[id]; if (!P || !craftable(id)) return '';
  var own = (P.coll || {})[id] || 0, sh = P.shards || 0, v = SHD[d.rare];
  var h = '<div class="crow"><span class="kk">💠 ' + kt('かけら') + ' ' + sh + '</span><span>' + kt('持っている') + '：' + own + '枚</span></div><div class="crow">';
  if (d.u) { if (own) h += '<button class="b k" data-cf="dis">💠 ' + kt('分解') + '（+' + SHDU + '）</button>'; else h += '<span class="note">' + kt('ユニークは 作れない（5000分の1の たからもの）') + '</span>'; }
  else {
    if (own < CAP3) h += '<button class="b g" data-cf="make"' + (sh < v[1] ? ' disabled' : '') + '>🔨 ' + kt('作る') + '（' + v[1] + kt('かけら') + '）</button>';
    if (own > CAP3) h += '<button class="b k" data-cf="dis">💠 ' + kt('余分を1枚 分解') + '（+' + v[0] + '）</button>';
    if (own === CAP3) h += '<span class="note">' + kt('3枚 そろっている。4枚目からは 分解できる') + '</span>';
  }
  return h + '</div>';
}
function bindCraft(o, id, after) {
  o.querySelectorAll('[data-cf]').forEach(function (b) {
    b.onclick = function () {
      var P = YT.P(), d = DEF[id], v = SHD[d.rare]; P.coll = P.coll || {}; P.shards = P.shards || 0;
      if (b.dataset.cf === 'make') { if (P.shards < v[1]) return; P.shards -= v[1]; P.coll[id] = (P.coll[id] || 0) + 1; sfx('win'); toast('「' + d.name + '」を 1枚 作った！'); }
      else {
        if (d.u && !window.confirm('ユニーク「' + d.name + '」を 分解しますか？ もどせません。')) return;
        if (!d.u && (P.coll[id] || 0) <= CAP3) return;
        P.coll[id]--; if (!P.coll[id]) delete P.coll[id]; P.shards += d.u ? SHDU : v[0]; sfx('coin'); toast('💠 かけら +' + (d.u ? SHDU : v[0]));
      }
      YT.save(); closeM(); if (after) after();
    };
  });
}
// 4枚目から（デッキに入れられない分）を まとめて分解
function extras() { var P = YT.P(), c = P.coll || {}, n = 0, g = 0; Object.keys(c).forEach(function (id) { if (!craftable(id) || DEF[id].u) return; var x = c[id] - CAP3; if (x > 0) { n += x; g += x * SHD[DEF[id].rare][0]; } }); return { n: n, g: g }; }
function shardMenu(after) {
  var P = YT.P(), ex = extras();
  var m = modal('<h2>💠 ' + kt('かけら') + '</h2><div class="tx" style="font-size:14px;line-height:1.9">' + kt('いま') + '：<b>' + (P.shards || 0) + '</b> ' + kt('かけら') + '\n' +
    kt('同じカードは デッキに 3枚まで。4枚目からを 分解すると かけらになる。かけらで 好きなカードを 作れる（図鑑や カードの説明から）。') + '\n\n' +
    'N +5／R +20／SR +50／SSR +200／EPIC +400／LEGEND +800／' + kt('ユニーク') + ' +' + SHDU + '</div>' +
    '<div class="row">' + (ex.n ? '<button class="b g" id="shall">' + kt('余分') + ' ' + ex.n + '枚を 分解（+' + ex.g + '）</button>' : '<p class="note">' + kt('分解できる 余分は ない。') + '</p>') + '<button class="b k" id="bdcl">とじる</button></div>');
  $('#bdcl', m).onclick = closeM;
  if ($('#shall', m)) $('#shall', m).onclick = function () {
    var c = P.coll; Object.keys(c).forEach(function (id) { if (!craftable(id) || DEF[id].u) return; if (c[id] > CAP3) c[id] = CAP3; });
    P.shards = (P.shards || 0) + ex.g; YT.save(); sfx('win'); toast('💠 かけら +' + ex.g); closeM(); if (after) after();
  };
}
function deckEdit(back) {
  var P = YT.P(), coll = P.coll || {}, tab = 'all', srt = P.bsort || 'rare', rev = !!P.bsortRev;
  var ids = Object.keys(DEF).filter(function (id) { return DEF[id].t !== 'o' && (coll[id] || DEF[id].masc || id === 'tama'); });
  var TO = { c: 0, e: 1, s: 2, l: 3, t: 4 };
  var EO = { '火': 0, '水': 1, '地': 2, '風': 3, '無': 4 };
  // 並べ替え（えらんだ順 → 同じなら 種類・レア度・費用）
  var SORTS = [['rare', 'レア度'], ['cost', '費用'], ['st', '攻撃力'], ['hp', '体力'], ['el', '属性'], ['own', '持っている数'], ['in', 'デッキの枚数']];
  function key(id) { var d = DEF[id]; return srt === 'rare' ? RK[d.rare] || 0 : srt === 'cost' ? -(d.cost || 0) : srt === 'st' ? (d.t === 'c' ? d.st : -1) : srt === 'hp' ? (d.t === 'c' ? d.hp : -1) : srt === 'el' ? -(d.t === 'c' ? EO[d.el] : d.t === 'l' && d.fx.setEl ? EO[d.fx.setEl] + 0.5 : 9) : srt === 'own' ? (coll[id] || 0) : (cnt[id] || 0); }
  function sortIds() { ids.sort(function (a, b) { var x = DEF[a], y = DEF[b], k = (key(b) - key(a)) * (rev ? -1 : 1); return k || TO[x.t] - TO[y.t] || RK[y.rare] - RK[x.rare] || x.cost - y.cost || (x.name < y.name ? -1 : 1); }); }
  var ds = decks(P), ed = P.bdeckUse, cnt = {};
  function load(k) { ed = k; cnt = {}; cleanIds(ds[k].ids, coll).forEach(function (id) { cnt[id] = (cnt[id] || 0) + 1; }); }
  function cur() { var d = []; Object.keys(cnt).forEach(function (k) { for (var i = 0; i < cnt[k]; i++) d.push(k); }); return d; }
  function store() { ds[ed].ids = cur(); if (ed === P.bdeckUse) P.bdeck = ds[ed].ids.slice(); YT.save(); }
  load(ed);
  function mx(id) { return capOf(id, coll); }
  function fam(id) { var b = baseId(id); return (cnt[b] || 0) + (cnt[b + UQ] || 0); }
  function famMax(id) { var b = baseId(id); return DEF[b].masc || b === 'tama' ? mx(id) : CAP3; }
  function total() { var n = 0; Object.keys(cnt).forEach(function (k) { n += cnt[k]; }); return n; }
  function byT(t) { var n = 0; Object.keys(cnt).forEach(function (k) { if (DEF[k].t === t) n += cnt[k]; }); return n; }
  var root = document.createElement('div'); root.id = 'bd'; root.className = 'dk'; document.body.appendChild(root); landLock(true);
  function close() { if (IO) IO.disconnect(); root.remove(); landLock(false); if (back) back(); }
  // 横画面の 右の欄に出す、えらんだカードの くわしい説明（説明文は 全文）
  var selId = null;
  function selHTML() {
    if (!selId || !DEF[selId]) return '<p class="note" style="margin:8px 0">' + kt('カードを タップすると、ここに 説明が 出る。') + '</p>';
    var d = DEF[selId], n = cnt[selId] || 0, st = d.t === 'c' ? '<div class="cdst"><span class="bce" style="background:' + EL[d.el] + '">' + kt(d.el) + '</span><span class="bcs">⚔ <b>' + d.st + '</b></span><span class="bch">❤ <b>' + d.hp + '</b></span></div>' : '';
    return '<div class="dkdh">' + ycard(d, { w: 74 }) + '<div><b class="dkdn">' + nmR(d) + '</b><div class="cdm">' + kt(TY[d.t]) + '・<b class="cra">' + (RLB[d.rare] || d.rare) + '</b>' + (d.u ? '・ユニーク' : '') + '</div><div class="cdm">🪙 ' + kt('費用') + ' <b>' + d.cost + '</b>　' + kt('デッキに') + ' <b>' + n + '</b>/' + mx(selId) + '枚</div>' + st + '</div></div><div class="tx">' + kt(fxText(d)) + '</div>';
  }
  function drawSel() { var e = $('.dkd', root); if (e) e.innerHTML = selHTML(); }
  function barHTML() {
    var n = total(), ok = n >= DMIN && n <= DMAX, c = byT('c');
    var over = n > DMAX ? '<br><span class="bad">' + kt('あと ' + (n - DMAX) + '枚 はずす') + '</span>' : n < DMIN ? '<br><span class="bad">' + kt('あと ' + (DMIN - n) + '枚 入れる') + '</span>' : '';
    return '<div class="dsum"><span class="' + (ok ? 'good' : 'bad') + '">' + n + '/' + DMAX + '枚</span>　' + kt(TY.c) + c + '・' + kt(TY.e) + byT('e') + '・' + kt(TY.s) + byT('s') + '・' + kt(TY.l) + byT('l') + '・' + kt(TY.t) + byT('t') +
      over + (c < 16 ? '<br><span class="bad">' + kt('クリーチャーは 16枚以上が おすすめ') + '</span>' : '') + '</div>' +
      '<div class="row"><button class="b p" id="dkau">おまかせ</button><button class="b k" id="dkcl">ぜんぶ はずす</button><button class="b g" id="dksv">' + (ok ? 'ほぞん' : 'とちゅうで ほぞん') + '</button></div>';
  }
  function bindBar() {
    $('#dkau', root).onclick = function () { cnt = {}; autoDeck().forEach(function (id) { cnt[id] = (cnt[id] || 0) + 1; }); sfx('win'); draw(); };
    $('#dkcl', root).onclick = function () { cnt = {}; draw(); };
    $('#dksv', root).onclick = function () { store(); sfx('win'); close(); };
  }
  // カード1枚ぶん：絵（ホロ枠）・所持数・入っている数（●●○）・［－］（シャドウバース／MTGアリーナを参考）
  function cellHTML(id) {
    var n = cnt[id] || 0, m = mx(id), own = coll[id] || 0, pips = '';
    for (var i = 0; i < Math.max(m, 1) && i < 4; i++) pips += i < n ? '●' : '<i>○</i>';
    return ycard(DEF[id], { w: 96, n: n, off: !n }) + '<span class="inf" data-i="' + id + '">i</span>' +
      '<div class="dkc"><span class="own">' + (DEF[id].masc || id === 'tama' ? '∞' : '所持' + own) + '</span><span class="pip">' + pips + '</span><span class="mn" data-m="1"' + (n ? '' : ' hidden') + '>－</span></div>';
  }
  // タップした1枚と 下のバーだけを 書きかえる（全部を作り直すと スマホで1秒以上かかる）
  function patch(btn, id) {
    var st = root.scrollTop; // iPhone で 書きかえのあと 一番上に もどされないように
    btn.innerHTML = cellHTML(id); btn.dataset.r = '1';
    var o = isU(id) ? baseId(id) : id + UQ, ob = root.querySelector('.dgrid>button[data-id="' + o + '"][data-r]'); if (ob) ob.innerHTML = cellHTML(o);
    $('.dbar', root).innerHTML = barHTML(); bindBar(); padGrid(); drawSel();
    if (root.scrollTop !== st) root.scrollTop = st;
    requestAnimationFrame(function () { if (Math.abs(root.scrollTop - st) > 2) root.scrollTop = st; });
  }
  // 下のバーの高さぶん 空ける（いちばん下の段が バーに かくれないように）
  function padGrid() { var g = $('.dgrid', root), b = $('.dbar', root); if (g && b) g.style.paddingBottom = (getComputedStyle(b).position === 'fixed' ? b.offsetHeight + 24 : 24) + 'px'; }
  function draw() {
    var tabs = [['all', 'ぜんぶ'], ['in', 'デッキの中'], ['c', TY.c], ['e', TY.e], ['s', TY.s], ['l', TY.l], ['t', TY.t]];
    var list = ids.filter(function (id) { return tab === 'all' || (tab === 'in' ? cnt[id] : DEF[id].t === tab); });
    // 横画面では .dkside が 右の欄になる（デッキ・名前・えらんだカードの説明・枚数と ほぞん）。縦画面では 今までどおり 上と 下
    root.innerHTML = '<div class="top"><button class="x" id="dkx">✕</button><h1>🃏 デッキ編成</h1></div>' +
      '<div class="dkside">' + deckChips(P, coll, ed, 'dksel') +
      '<div class="dkh"><input id="dknm" maxlength="12" value="' + esc(ds[ed].name) + '" aria-label="デッキの名前">' +
      '<span class="dkuse">⭐ 使用中</span><button class="b k" id="dksh">💠 ' + (P.shards || 0) + '</button></div>' +
      '<div class="dkd">' + selHTML() + '</div><div class="dbar">' + barHTML() + '</div></div>' +
      '<div class="tabs">' + tabs.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + kt(t[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="tabs srt"><b>' + kt('並べ替え') + '</b>' + SORTS.map(function (s) { return '<button data-s="' + s[0] + '" class="' + (srt === s[0] ? 'on' : '') + '">' + kt(s[1]) + (srt === s[0] ? (rev ? ' ▲' : ' ▼') : '') + '</button>'; }).join('') + '</div>' +
      '<p class="dsum dkhelp" style="margin:4px 10px">' + kt('カードを タップすると 1枚 入る。［－］で 1枚 ぬく。同じカードは 3枚まで（ユニークも 同じカードとして 数える）。ⓘ で 効果を 見る。') + '</p>' +
      '<div class="dgrid">' + list.map(function (id, k) { return k < EAGER ? '<button data-id="' + id + '" data-r="1">' + cellHTML(id) + '</button>' : '<button data-id="' + id + '"><div class="ph" style="height:' + PH + 'px"></div></button>'; }).join('') + '</div>';
    var y = window.scrollY;
    $('#dkx', root).onclick = close;
    // デッキの切りかえ（いまの中身は そのデッキに のこす）・名前・使うデッキ
    // えらんだ デッキが そのまま「使うデッキ」になる（v5.14）
    root.querySelectorAll('#dksel button').forEach(function (b) { b.onclick = function () { var k = +b.dataset.k; if (k === ed) return; store(); load(k); useDeck(k); sfx('tap'); draw(); root.scrollTop = 0; }; });
    var nm = $('#dknm', root); nm.onchange = function () { ds[ed].name = (nm.value || '').trim().slice(0, 12) || 'デッキ' + (ed + 1); YT.save(); draw(); };
    nm.addEventListener('touchend', function () { if (document.activeElement !== nm) nm.focus(); });
    nm.onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) nm.blur(); };
    root.querySelectorAll('.tabs button[data-t]').forEach(function (b) { b.onclick = function () { tab = b.dataset.t; draw(); root.scrollTop = 0; }; });
    root.querySelectorAll('.tabs button[data-s]').forEach(function (b) { b.onclick = function () { if (srt === b.dataset.s) rev = !rev; else { srt = b.dataset.s; rev = false; } P.bsort = srt; P.bsortRev = rev; YT.save(); sfx('tap'); sortIds(); draw(); root.scrollTop = 0; }; });
    root.querySelectorAll('.dgrid>button').forEach(function (b) {
      b.onclick = function (e) {
        var id = b.dataset.id; selId = id;
        if (e.target.closest('.inf')) { drawSel(); var m = modal(cardHTML(DEF[id]) + craftHTML(id) + '<div class="row"><button class="b k" id="bdcl">とじる</button></div>'); $('#bdcl', m).onclick = closeM; bindCraft(m, id, function () { var st = root.scrollTop; coll = P.coll || {}; ids = Object.keys(DEF).filter(function (q) { return DEF[q].t !== 'o' && (coll[q] || DEF[q].masc || q === 'tama'); }); sortIds(); draw(); root.scrollTop = st; }); return; }
        var v = cnt[id] || 0, msg = '';
        if (e.target.closest('.mn')) { if (!v) return; v--; }
        else if (v >= mx(id) || fam(id) >= famMax(id)) {
          b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); sfx('ng'); drawSel();
          toast(fam(id) >= famMax(id) && v < mx(id) ? '同じカードは ユニークと あわせて ' + famMax(id) + '枚まで。' : mx(id) < famMax(id) ? '「' + DEF[id].name + '」は ' + mx(id) + '枚しか 持っていない。' : '同じカードは ' + famMax(id) + '枚まで。［－］で ぬける。');
          return;
        } else v++;
        cnt[id] = v; if (!v) delete cnt[id]; sfx(v ? 'coin' : 'tap');
        if (!msg && total() > DMAX) msg = 'デッキは40枚。あと ' + (total() - DMAX) + '枚 はずしてね（ほかのカードを タップして へらす）。';
        if (msg) toast(msg);
        if (tab === 'in' && !cnt[id]) { var st = root.scrollTop; draw(); root.scrollTop = st; } else patch(b, id);
      };
    });
    if ($('#dksh', root)) $('#dksh', root).onclick = function () { shardMenu(function () { var st = root.scrollTop; coll = P.coll || {}; load2(); draw(); root.scrollTop = st; }); };
    bindBar(); padGrid(); lazy();
  }
  function load2() { ids = Object.keys(DEF).filter(function (q) { return DEF[q].t !== 'o' && (coll[q] || DEF[q].masc || q === 'tama'); }); sortIds(); }
  // 見えているカードだけ 描く。画面の外のカードは キラキラを 止める（キラキラは そのまま、重さだけ 軽く）
  var EAGER = 18, PH = 170, IO = null;
  function lazy() {
    if (IO) IO.disconnect();
    var f = root.querySelector('.dgrid>button[data-r] .yc'); if (f) { var bt = f.parentNode; PH = Math.round(bt.getBoundingClientRect().height) || PH; }
    if (!('IntersectionObserver' in window)) { root.querySelectorAll('.dgrid>button:not([data-r])').forEach(function (b) { b.innerHTML = cellHTML(b.dataset.id); b.dataset.r = '1'; }); return; }
    IO = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var b = en.target;
        if (en.isIntersecting) { if (!b.dataset.r) { b.innerHTML = cellHTML(b.dataset.id); b.dataset.r = '1'; } b.classList.remove('zz'); }
        else b.classList.add('zz');
      });
    }, { root: root, rootMargin: '300px 0px' });
    root.querySelectorAll('.dgrid>button').forEach(function (b) { IO.observe(b); });
  }
  sortIds(); draw();
}
// 図鑑などから使う：カードの絵（ホロ枠）とくわしい効果
function info(id, extra, after) {
  if (!DEF[id]) return null;
  var o = modal(cardHTML(DEF[id]) + (extra || '') + craftHTML(id) + '<div class="row"><button class="b k" id="bdcl">とじる</button></div>');
  $('#bdcl', o).onclick = closeM; o.onclick = function (e) { if (e.target === o) closeM(); }; bindCraft(o, id, after); return o;
}
window.YBoard = { _lapup: function (v) { LAPUP = v; }, _start: function () { start(); }, _auto: function (ref, refBoth) { var p = G.pl[0], q = G.pl[1]; p.me = 0; p.npc = 1; p.deck = ref ? (refBoth ? npcDeck(ref) : shuffle(ref.slice())) : npcDeck(q.deck); if (ref) { q.deck = npcDeck(ref); q.hand = []; for (var j = 0; j < HANDN; j++) drawCard(q, true); } p.hand = []; for (var i = 0; i < HANDN; i++) drawCard(p, true); GEN++; PICK = null; HSEL = null; act(''); turn(); }, _end: function (w, y) { return endGame(w, y); }, _sim: simBattle, _battle: battle, _use: useCard,  open: open, welcome: welcome, deck: deckEdit, _fx: fxText, _render: function () { render(); }, card: function (id, op) { return DEF[id] ? ycard(DEF[id], op) : ''; }, info: info, starter: grantStarter, has: function (id) { return !!DEF[id]; }, rlabel: function (r) { return RLB[r] || r; }, capN: CAP3, _G: function () { return G; }, _DEF: DEF, _SF: function (k) { return SF(G.pl[k]); } };
})();
