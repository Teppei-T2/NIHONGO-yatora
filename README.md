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

GitHub Pages などで公開し、スマホのブラウザで開いて「ホーム画面に追加」を押すと、アプリのように全画面で使えます。一度開いたあとはオフラインでも動きます。

## 提供元の表示

`brand.js` の `name` に団体名、`logo` にロゴ画像のパス（例: `img/logo.png`）を入れると、起動画面に表示されます。

## クレジット

- 音声: VOICEVOX:ずんだもん
- 画像: Microsoft Fluent Emoji（MIT License）
- フォント: M PLUS Rounded 1c / Mukta（SIL OFL）
- 漢字の書き順: KanjiVG（© Ulrich Apel, CC BY-SA 3.0）
- 漢字の読み・熟語: KANJIDIC2 / JMdict（EDRDG, CC BY-SA 4.0）
