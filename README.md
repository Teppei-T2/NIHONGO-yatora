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
2. 右上の「︙」→「ホーム画面に追加」（または「アプリをインストール」）
3. ホーム画面のアイコンから、アプリのように全画面で使える。一度開いたあとはオフラインでも動く

### 注意
- 学習記録は、それぞれのスマホの中に保存される
- 「クラスランキング（本物の仲間との対戦）」は claude.ai 版だけの機能。GitHub Pages 版では CPU のリーグだけが表示される

## 提供元の表示

`brand.js` の `name` に団体名、`logo` にロゴ画像のパス（例: `img/logo.png`）を入れると、起動画面に表示されます。

## クレジット

- 音声: VOICEVOX:ずんだもん
- 画像: Microsoft Fluent Emoji（MIT License）
- フォント: M PLUS Rounded 1c / Mukta（SIL OFL）
- 漢字の書き順: KanjiVG（© Ulrich Apel, CC BY-SA 3.0）
- 漢字の読み・熟語: KANJIDIC2 / JMdict（EDRDG, CC BY-SA 4.0）
