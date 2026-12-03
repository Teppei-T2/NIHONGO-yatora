/* ガチャの種類（バナー）と、追加のキャラ。
   キャラ: [画像コード, なまえ, ネパール語, 英語, レア度, ガチャID]
   もとからいる D.CHARS（25体）は「ヤクまるガチャ」(yak)。 */
(function (D) {
D.CHARS.forEach(function (c) { if (!c[5]) c[5] = 'yak'; });
D.BANNERS = [
 {id:'yak',   ja:'ヤクまるガチャ', ne:'याकमारु ग्याचा', en:'Yakumaru Gacha', icon:'1f3b0', c1:'#ff5fa8', c2:'#8f5bff', sub:['दुर्लभ साथी जम्मा गर्नुहोस्!','Collect rare buddies!']},
 {id:'nepal', ja:'ネパールガチャ', ne:'नेपाल ग्याचा', en:'Nepal Gacha', icon:'1f1f3-1f1f5', c1:'#dc143c', c2:'#003893', sub:['आफ्नो देशका साथीहरू!','Buddies from home!']},
 {id:'japan', ja:'にほんガチャ', ne:'जापान ग्याचा', en:'Japan Gacha', icon:'1f5fb', c1:'#ff8fb1', c2:'#e8384f', sub:['जापानी संस्कृति सङ्कलन!','Collect Japanese culture!']},
 {id:'work',  ja:'しごとガチャ', ne:'काम ग्याचा', en:'Work Gacha', icon:'1f9f0', c1:'#ffb000', c2:'#3a3a5a', sub:['कामका औजार र साथी!','Tools and work buddies!']},
 {id:'zoo',   ja:'どうぶつガチャ', ne:'जनावर ग्याचा', en:'Animal Gacha', icon:'1f981', c1:'#1fc46b', c2:'#0b6e7a', sub:['संसारका जनावरहरू!','Animals of the world!']}
];
[
 // ネパール
 ['2615','チヤ','चिया','Chiya (tea)','N','nepal'],['1f35b','ダルバート','दालभात','Dal bhat','N','nepal'],['1f95f','モモ','म:म','Momo','N','nepal'],
 ['1f410','やぎ','बाख्रा','Goat','N','nepal'],['1f404','うし','गाई','Cow','N','nepal'],['1f412','さる','बाँदर','Monkey','N','nepal'],
 ['1fa81','たこあげ','चङ्गा','Kite','R','nepal'],['1fa98','マーダル','मादल','Madal drum','R','nepal'],['1f33a','あかい はな','रातो फूल','Red flower','R','nepal'],
 ['1f403','すいぎゅう','भैँसी','Water buffalo','R','nepal'],['1f99a','くじゃく','मयूर','Peacock','R','nepal'],
 ['1f98f','いっかくサイ','गैँडा','One-horned rhino','SR','nepal'],['1f6d5','おてら','मन्दिर','Temple','SR','nepal'],['1fab7','はす','कमल','Lotus','SR','nepal'],
 ['1f3d4-fe0f','サガルマータ','सगरमाथा','Sagarmatha (Everest)','SSR','nepal'],['1f1f3-1f1f5','ネパールこっき','नेपालको झण्डा','Flag of Nepal','SSR','nepal'],
 // にほん
 ['1f359','おにぎり','ओनिगिरी (भात डल्लो)','Onigiri','N','japan'],['1f363','すし','सुशी','Sushi','N','japan'],['1f35c','ラーメン','रामेन','Ramen','N','japan'],
 ['1f361','だんご','दाङ्गो','Dango','N','japan'],['1f375','おちゃ','हरियो चिया','Green tea','N','japan'],['1f362','おでん','ओदेन','Oden','N','japan'],
 ['1f38f','こいのぼり','माछा झण्डा (कोइनोबोरी)','Carp streamer','R','japan'],['1f390','ふうりん','हावा घण्टी','Wind chime','R','japan'],['1f3ee','ちょうちん','कागजको लालटिन','Paper lantern','R','japan'],
 ['1f38b','たなばた','तानाबाता चाड','Tanabata','R','japan'],['1f391','おつきみ','जून हेर्ने चाड','Moon viewing','R','japan'],
 ['1f685','しんかんせん','बुलेट रेल','Shinkansen','SR','japan'],['1f3ef','おしろ','महल','Castle','SR','japan'],['26e9-fe0f','じんじゃ','मन्दिर (जिन्जा)','Shrine','SR','japan'],
 ['1f5fb','ふじさん','फुजी हिमाल','Mt. Fuji','SSR','japan'],['1f479','おに','राक्षस (ओनि)','Oni','SSR','japan'],
 // しごと
 ['1f527','スパナ','रेन्च','Wrench','N','work'],['1f528','かなづち','हथौडा','Hammer','N','work'],['1f529','ボルト','बोल्ट','Nut and bolt','N','work'],
 ['1fa9b','ドライバー','पेचकस','Screwdriver','N','work'],['1f9f1','れんが','इँटा','Brick','N','work'],['1f9ba','あんぜんベスト','सुरक्षा भेस्ट','Safety vest','N','work'],
 ['1f9f0','どうぐばこ','औजारको बाकस','Toolbox','R','work'],['1f69a','トラック','ट्रक','Truck','R','work'],['1f69c','トラクター','ट्र्याक्टर','Tractor','R','work'],
 ['1f6a7','こうじちゅう','निर्माण कार्य','Under construction','R','work'],['1f9ef','しょうかき','आगो निभाउने यन्त्र','Fire extinguisher','R','work'],
 ['1f3ed','こうじょう','कारखाना','Factory','SR','work'],['1f9d1-200d-1f527','メカニック','मिस्त्री','Mechanic','SR','work'],['1f9d1-200d-1f33e','のうか','किसान','Farmer','SR','work'],
 ['1f9d1-200d-1f3ed','こうじょうマイスター','कारखाना विशेषज्ञ','Factory master','SSR','work'],['1f4b0','おきゅうりょう','तलब','Payday bag','SSR','work'],
 // どうぶつ
 ['1f41d','みつばち','मौरी','Honeybee','N','zoo'],['1f98b','ちょうちょ','पुतली','Butterfly','N','zoo'],['1f40d','へび','सर्प','Snake','N','zoo'],
 ['1f419','タコ','अक्टोपस','Octopus','N','zoo'],['1f99e','ロブスター','लबस्टर','Lobster','N','zoo'],['1f42a','らくだ','ऊँट','Camel','N','zoo'],
 ['1f43a','おおかみ','ब्वाँसो','Wolf','R','zoo'],['1f9a5','ナマケモノ','स्लथ','Sloth','R','zoo'],['1f988','サメ','सार्क माछा','Shark','R','zoo'],
 ['1f408-200d-2b1b','くろねこ','कालो बिरालो','Black cat','R','zoo'],['1f992','キリン','जिराफ','Giraffe','R','zoo'],
 ['1f40b','くじら','ह्वेल','Whale','SR','zoo'],['1f98d','ゴリラ','गोरिल्ला','Gorilla','SR','zoo'],['1f9a3','マンモス','म्यामथ','Mammoth','SR','zoo'],
 ['1f981','ライオン','सिंह','Lion','SSR','zoo'],['1f99b','カバ','हिप्पो','Hippo','SSR','zoo']
].forEach(function (c) { D.CHARS.push(c); });
})(typeof DATA !== 'undefined' ? DATA : require('./data.js'));
