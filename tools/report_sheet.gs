/* にほんごヤトラ 学習きろく 受け取り用（Google Apps Script）
   このスクリプトは スプレッドシートの「拡張機能 → Apps Script」に貼り付けて使います。
   - ヤトラから届いた まとめを「データ」シートに 1人1行で保存し、「一覧」「もぎしけん」「習熟度」シートを作り直します。
   - 中身を読み出す仕組みはありません（doGet は "ok" を返すだけ）。見られるのは このシートを開ける人だけです。 */
const TAG = 'yatora1';
const MAXROWS = 1000;
const GOAL_MIN = 60;   /* 1日の使用時間の目標（分） */
const SECN = [['v','ことば'],['k','漢字の読み（語）'],['kj','漢字1字'],['kw','熟語'],['g','文法'],['o','並べる'],['x','言いかえ・文脈'],['r','読解'],['l','聴解']];

function doGet() { return ContentService.createTextOutput('ok'); }

function doPost(e) {
  try {
    const s = (e && e.postData && e.postData.contents) || '';
    if (s.length > 30000) return out_('too big');
    const d = JSON.parse(s);
    if (d.k !== TAG || !d.dev || !d.pid) return out_('bad');
    const lock = LockService.getScriptLock();
    lock.waitLock(25000);
    try { store_(d); rebuild_(); } finally { lock.releaseLock(); }
    return out_('ok');
  } catch (err) { return out_('err'); }
}
function out_(t) { return ContentService.createTextOutput(t); }

function sh_(name) {
  const ss = SpreadsheetApp.getActive();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function store_(d) {
  const sh = sh_('データ');
  if (sh.getLastRow() === 0) sh.appendRow(['キー', '受信日時', 'まとめ(JSON)']);
  const key = String(d.dev).slice(0, 40) + '|' + String(d.pid).slice(0, 40);
  const n = sh.getLastRow();
  const keys = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(r => r[0]) : [];
  const i = keys.indexOf(key);
  const row = [key, new Date(), JSON.stringify(d)];
  if (i >= 0) sh.getRange(i + 2, 1, 1, 3).setValues([row]);
  else if (keys.length < MAXROWS) sh.appendRow(row);
}

function num_(v) { v = Number(v); return isFinite(v) ? v : ''; }
function str_(v, n) { return String(v == null ? '' : v).replace(/^[=+\-@]/, "'$&").slice(0, n || 40); }
function day_(s) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : ''; }

function rebuild() { rebuild_(); }
function rebuild_() {
  const dsh = sh_('データ');
  const n = dsh.getLastRow();
  const raw = n > 1 ? dsh.getRange(2, 1, n - 1, 3).getValues() : [];
  const list = [];
  raw.forEach(r => { try { const d = JSON.parse(r[2]); d._got = r[1]; list.push(d); } catch (e) {} });

  /* 一覧 */
  const head = ['状態', 'なまえ（ローマ字）', 'アプリの名前', '最後に学習した日', '何日前', '7日間の学習日数', '7日間の学習時間（分）', '7日間の正答率',
    '1日平均の使用時間（分・直近7日）', '使った日の平均（分・直近30日）', '30日間で使った日数',
    '連続日数', 'ひらいているレベル', 'いま選んでいるレベル'].concat(SECN.map(s => s[1] + '（選んでいるレベル）'))
    .concat(['選んでいるレベル全体', 'N5全体', 'N4全体', 'N3全体', 'N2全体', 'N1全体', 'もぎしけん 最新の日', '最新のレベル', '最新の点数（/180）', '最新の合否', 'もぎしけん回数', 'XP', '受信日時', '端末']);
  const rows = list.map(d => {
    const m = d.mast || {}, ms = m[d.sel] || {};
    const pct = v => (v === undefined || v === '') ? '' : num_(v) / 100;
    const mo = (d.moshi || [])[0];
    const tot7 = num_(d.ok7) + num_(d.ng7);
    return ['', str_(d.rname), str_(d.name), day_(d.last), '', num_(d.d7), num_(d.min7), tot7 ? num_(d.ok7) / tot7 : '',
      d.u7 === undefined ? '' : Math.round(num_(d.u7) / 7), d.ud30 ? Math.round(num_(d.u30) / num_(d.ud30)) : (d.u30 === undefined ? '' : 0), d.ud30 === undefined ? '' : num_(d.ud30),
      num_(d.streak), d.open ? 'N' + num_(d.open) : '', d.sel ? 'N' + num_(d.sel) : '']
      .concat(SECN.map(s => pct(ms[s[0]])))
      .concat([pct(ms.all), pct((m[5] || {}).all), pct((m[4] || {}).all), pct((m[3] || {}).all), pct((m[2] || {}).all), pct((m[1] || {}).all),
        mo ? new Date(num_(mo.t)) : '', mo ? 'N' + num_(mo.lv) : '', mo ? num_(mo.g) + num_(mo.r) + num_(mo.l) : '', mo ? (mo.pass ? '合格' : '不合格') : '',
        (d.moshi || []).length, num_(d.xp), d._got, str_(d.dev, 8)]);
  });
  rows.sort((a, b) => (a[3] || 0) - (b[3] || 0));   /* 学習していない人が上 */
  const sh = sh_('一覧');
  sh.clear(); sh.clearConditionalFormatRules();
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#fff3c4').setWrap(true);
  sh.setFrozenRows(1); sh.setFrozenColumns(2);
  if (rows.length) {
    sh.getRange(2, 1, rows.length, head.length).setValues(rows);
    const L = rows.length + 1;
    const f = [];
    for (let r = 2; r <= L; r++) f.push(['=IF(D' + r + '="","⚪ まだ記録なし",IF(E' + r + '>=7,"🔴 止まっている",IF(E' + r + '>=3,"🟡 少しあいている","🟢 学習中")))', '=IF(D' + r + '="","",TODAY()-D' + r + ')']);
    sh.getRange(2, 1, rows.length, 1).setFormulas(f.map(x => [x[0]]));
    sh.getRange(2, 5, rows.length, 1).setFormulas(f.map(x => [x[1]]));
    sh.getRange(2, 4, rows.length, 1).setNumberFormat('yyyy/mm/dd');
    sh.getRange(2, 8, rows.length, 1).setNumberFormat('0%');
    sh.getRange(2, 15, rows.length, SECN.length + 6).setNumberFormat('0%');
    const c0 = 15 + SECN.length + 6;
    sh.getRange(2, c0, rows.length, 1).setNumberFormat('yyyy/mm/dd');
    sh.getRange(2, head.length - 1, rows.length, 1).setNumberFormat('yyyy/mm/dd hh:mm');
    const all = sh.getRange(2, 1, rows.length, head.length);
    sh.setConditionalFormatRules([
      SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND(ISNUMBER($E2),$E2>=7)').setBackground('#ffd6d6').setRanges([all]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND(ISNUMBER($E2),$E2>=3,$E2<7)').setBackground('#fff1c2').setRanges([all]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenCellNotEmpty().setGradientMaxpoint('#7bd389').setGradientMinpoint('#ffffff')
        .setRanges([sh.getRange(2, 15, rows.length, SECN.length + 6)]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThanOrEqualTo(GOAL_MIN).setBackground('#b7ebc0').setBold(true).setRanges([sh.getRange(2, 9, rows.length, 2)]).build()
    ]);
  }
  sh.setColumnWidth(1, 130); sh.setColumnWidth(2, 150);

  /* もぎしけん（ぜんぶ） */
  const mh = ['日付', 'なまえ（ローマ字）', 'アプリの名前', 'レベル', '文字・語彙・文法', '読解', '聴解', '合計（/180）', '合否'];
  const mr = [];
  list.forEach(d => (d.moshi || []).forEach(m => mr.push([new Date(num_(m.t)), str_(d.rname), str_(d.name), 'N' + num_(m.lv), num_(m.g), num_(m.r), num_(m.l), num_(m.g) + num_(m.r) + num_(m.l), m.pass ? '合格' : '不合格'])));
  mr.sort((a, b) => b[0] - a[0]);
  const msh = sh_('もぎしけん');
  msh.clear();
  msh.getRange(1, 1, 1, mh.length).setValues([mh]).setFontWeight('bold').setBackground('#fff3c4');
  msh.setFrozenRows(1);
  if (mr.length) { msh.getRange(2, 1, mr.length, mh.length).setValues(mr); msh.getRange(2, 1, mr.length, 1).setNumberFormat('yyyy/mm/dd hh:mm'); }

  /* 習熟度（レベルごと くわしく） */
  const kh = ['なまえ（ローマ字）', 'アプリの名前', 'レベル'].concat(SECN.map(s => s[1])).concat(['レベル全体']);
  const kr = [];
  list.forEach(d => { const m = d.mast || {}; [5, 4, 3, 2, 1].forEach(lv => { const x = m[lv]; if (!x) return;
    kr.push([str_(d.rname), str_(d.name), 'N' + lv].concat(SECN.map(s => x[s[0]] === undefined ? '' : num_(x[s[0]]) / 100)).concat([num_(x.all) / 100])); }); });
  const ksh = sh_('習熟度');
  ksh.clear();
  ksh.getRange(1, 1, 1, kh.length).setValues([kh]).setFontWeight('bold').setBackground('#fff3c4');
  ksh.setFrozenRows(1);
  if (kr.length) { ksh.getRange(2, 1, kr.length, kh.length).setValues(kr); ksh.getRange(2, 4, kr.length, SECN.length + 1).setNumberFormat('0%'); }

  /* まとめ（全員の平均） */
  const has = list.filter(d => d.u7 !== undefined);
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : '';
  const act7 = list.filter(d => num_(d.d7) > 0).length;
  const st = list.filter(d => d.min7 !== undefined);
  const sum = [
    ['項目', '値', 'メモ'],
    ['実習生の人数', list.length, '届いた記録の数（1台に1人の場合）'],
    ['直近7日に学習した人数', act7, ''],
    ['全員の1日平均の使用時間（分・直近7日）', avg(has.map(d => num_(d.u7) / 7)), '使用時間は v5.48 から数えています（目標 ' + GOAL_MIN + ' 分）'],
    ['使った日の平均の使用時間（分・直近30日）', avg(has.filter(d => num_(d.ud30) > 0).map(d => num_(d.u30) / num_(d.ud30))), '使った日だけで平均'],
    ['目標（' + GOAL_MIN + '分）に届いている人数', has.filter(d => num_(d.u7) / 7 >= GOAL_MIN).length, '直近7日の1日平均で判定'],
    ['全員の1日平均の学習時間（分・直近7日）', avg(st.map(d => num_(d.min7) / 7)), '問題を解いていた時間。以前の分も入っています'],
    ['更新日時', new Date(), '']
  ];
  const ssh = sh_('まとめ');
  ssh.clear();
  ssh.getRange(1, 1, sum.length, 3).setValues(sum);
  ssh.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#fff3c4');
  ssh.getRange(sum.length, 2).setNumberFormat('yyyy/mm/dd hh:mm');
  ssh.setColumnWidth(1, 300); ssh.setColumnWidth(3, 320);

  const ss = SpreadsheetApp.getActive();
  ss.setActiveSheet(ssh); ss.moveActiveSheet(1);
  ss.setActiveSheet(sh); ss.moveActiveSheet(2);
}

/* 動作テスト用：エディタで testPost を実行すると、ためしの実習生「TEST」が 1人 入ります（あとで「データ」シートの その行を消してください） */
function testPost() {
  doPost({ postData: { contents: JSON.stringify({ k: TAG, dev: 'dtest', pid: 'utest', name: 'TEST', rname: 'TEST TARO', sel: 5, open: 5, xp: 120, streak: 2,
    last: Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd'), d7: 3, d30: 3, min7: 42, min30: 42, u7: 300, u30: 300, ud30: 3, ok7: 80, ng7: 20,
    mast: { 5: { v: 40, kj: 10, kw: 5, g: 30, o: 20, x: 0, r: 10, l: 15, all: 25 } },
    moshi: [{ t: Date.now(), lv: 5, g: 50, r: 20, l: 25, pass: true }] }) } });
}
