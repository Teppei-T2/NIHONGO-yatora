/* エピック（EP）・レジェンダリー（LG）のカード（CARD_DESIGN.md 3章）。
   [id, なまえ, ネパール語, 英語, レア度, ガチャID, 画像コード, よみ] と、効果（D.CARDSPEC の書き方）。
   費用は tools/balance.js がメソッドで決める（クリーチャー・呪文・土地）。 */
(function (D) {
var L = [
 // ---- レジェンダリー：デッキの組み方が変わるカード ----
 ['lg0', 'たびの王さま', 'यात्राका राजा', 'King of Journeys', 'LG', 'yak', '1fac5', 'たびのおうさま', 'o|mvSel:1-6'],
 ['lg1', 'ヒマラヤ大牛', 'हिमालयको ठूलो गोरु', 'Great Himalayan Ox', 'LG', 'nepal', '1f402', 'ヒマラヤおおうし', 'c|地|0|70|90|反撃,再生,群れ'],
 ['lg2', 'ほうき星', 'पुच्छ्रे तारा', 'Comet', 'LG', 'japan', '2604-fe0f', 'ほうきぼし', 's|dmgAll:40,disc:1'],
 ['lg3', 'てらす太陽', 'चम्कने सूर्य', 'Shining Sun', 'LG', 'zoo', '2600-fe0f', 'てらすたいよう', 'l|lv:2,toll:50,inc:50'],
 ['lg4', 'ふしぎなつぼ', 'रहस्यमय गाग्रो', 'Mystic Amphora', 'LG', 'work', '1f3fa', 'ふしぎなつぼ', 'e|st:30,hp:30,shield:1,drain:1'],
 // ---- エピック ----
 ['ep0', 'たつまき', 'आँधी', 'Tornado', 'EP', 'nepal', '1f32a-fe0f', 'たつまき', 's|dmgAll:30,cSlow:2'],
 ['ep1', 'みかづき', 'अर्धचन्द्र', 'Crescent moon', 'EP', 'japan', '1f319', 'みかづき', 's|draw:2,heal:1'],
 ['ep2', 'はぐるま', 'गियर', 'Gear', 'EP', 'work', '2699-fe0f', 'はぐるま', 'e|st:20,hp:20,first:1'],
 ['ep3', 'こうそうビル', 'अग्लो भवन', 'Skyscraper site', 'EP', 'work', '1f3d7-fe0f', 'こうそうびる', 'l|lv:2,toll:40'],
 ['ep4', 'ヘリコプター', 'हेलिकप्टर', 'Helicopter', 'EP', 'yak', '1f681', 'へりこぷたー', 's|two:1,dbl:1,draw:1'],
 ['ep5', 'もんばん', 'ढोकाको पहरेदार', 'Gate guard', 'EP', 'japan', '1f482', 'もんばん', 'c|地|0|40|80|反撃,守護'],
 ['ep6', 'しゃちょう', 'कम्पनीका मालिक', 'Company president', 'EP', 'work', '1f9d1-200d-1f4bc', 'しゃちょう', 'o|tollUp:30,startGold:100'],
 ['ep7', 'おおだいこ', 'ठूलो ढोल', 'Big drum', 'EP', 'nepal', '1f941', 'おおだいこ', 't|rest:1,disc:1'],
 ['ep8', 'えいせいロボ', 'उपग्रह रोबोट', 'Satellite robot', 'EP', 'zoo', '1f6f0-fe0f', 'えいせいろぼ', 'c|風|0|60|60|飛行,呪文無効,毒'],
 ['ep9', 'ベースキャンプ', 'बेस क्याम्प', 'Base camp', 'EP', 'nepal', '26fa', 'べーすきゃんぷ', 'l|lv:1,hb:30,heal:1']
];
D.CARDSPEC = D.CARDSPEC || {}; D.IMGOF = D.IMGOF || {};
L.forEach(function (x) {
  D.CHARS.push([x[0], x[1], x[2], x[3], x[4], x[5], x[6], x[7]]);
  D.CARDSPEC[x[0]] = x[8]; D.IMGOF[x[0]] = x[6];
});
})(typeof DATA !== 'undefined' ? DATA : require('./data.js'));
