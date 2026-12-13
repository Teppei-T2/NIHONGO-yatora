# にほんごヤトラ（Nihongo Yatra）

ネパール語話者のための日本語学習ゲーム（JLPT N5〜N1）。マスコットは子ヤクの「ヤクまる」、声はVOICEVOXのずんだもんです。

詳しい仕様は [SPEC.md](SPEC.md) を見てください。

## 動かし方

サーバーを1つ立てて `index.html` を開くだけで動きます（音声ファイルを読み込むため、ファイルを直接ダブルクリックで開くと音声が出ません）。

```bash
python3 -m http.server 8000
# ブラウザで http://localhost:8000/ を開く
```

## スマホ（Android / iPhone）でアプリとして使う

GitHub Pages で公開すると、次のアドレスで誰でも使えるようになります（claude.ai のアカウントは不要）。

https://teppei-t2.github.io/NIHONGO-yatora/

### 公開のしかた（最初の1回だけ）
1. GitHub でこのリポジトリを開き、「Settings」→ 左のメニューの「Pages」を開く
2. 「Build and deployment」の「Source」を「Deploy from a branch」にする
3. 「Branch」を `main`、フォルダを `/ (root)` にして「Save」を押す
4. 1〜2分待つと、上のアドレスで開けるようになる

### Android のホーム画面に追加する
1. Chrome で上のアドレスを開く
2. アプリの ホームの「📲 ホームに 入れる」を 押して「Android」を 選ぶと、確認が 出るので「インストール」（v5.59〜。初めて 開いた 時は 自動で この 画面が 出る）。確認が 出ない ときは 画面に 出る 絵の とおり 右上の「︙」→「アプリをインストール」/「ホーム画面に追加」（英語の Chrome では「Install and create shortcut」→「Install」、古い Chrome では「Install app」/「Add to Home screen」）
   - LINE などで リンクを 開くと アプリの 中の ブラウザに なり、追加できない。ホームの「Chrome で ひらく」ボタンで Chrome に 移ってから 追加する
3. ホーム画面のアイコンから、アプリのように全画面で使える。一度開いたあとはオフラインでも動く

### iPhone のホーム画面に追加する
1. **Safari** で上のアドレスを開く（Chrome など他のブラウザでは追加できない場合がある）
2. 下の共有ボタン（□に↑のマーク）→「ホーム画面に追加」→「追加」（アプリの「📲 ホームに 入れる」→「iPhone」で、矢印と 絵つきの 手順が 出る。LINE や Chrome で 開いている 時は Safari で 開き直す 案内が 出る）
3. ホーム画面の「ヤトラ」アイコンから開く
- iOS 16 以降で動作。音が出ないときは、iPhone 横のスイッチ（消音モード）を切る
- iPhone では、Safari で開いたときとホーム画面のアイコンから開いたときで学習記録が別々に保存される。最初からホーム画面のアイコンで使うこと

### 更新できる人
- このリポジトリを更新できるのは持ち主（Teppei-T2）だけ。共同編集者（Settings → Collaborators）は追加しないこと
- 公開リポジトリでも、他の人は見ることやコピーすることはできるが、このリポジトリや公開中のアプリを書き換えることはできない

### 注意
- 学習記録は、それぞれのスマホの中に保存される
- 「クラスランキング（本物の仲間との対戦）」は claude.ai 版だけの機能。GitHub Pages 版では CPU のリーグだけが表示される

## 提供元の表示

`brand.js` の `name` に団体名、`logo` にロゴ画像のパス（例: `img/logo.png`）を入れると、起動画面に表示されます。

## クレジット

- 音声: VOICEVOX:ずんだもん、No.7、四国めたん、玄野武宏、春日部つむぎ
- N2 語彙の選定: open-anki-jlpt-decks（MIT License）
- 画像: Microsoft Fluent Emoji（MIT License）
- フォント: M PLUS Rounded 1c / Mukta（SIL OFL）
- 漢字の書き順: KanjiVG（© Ulrich Apel, CC BY-SA 3.0）
- 漢字の読み・熟語: KANJIDIC2 / JMdict（EDRDG, CC BY-SA 4.0）
