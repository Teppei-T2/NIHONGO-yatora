#!/usr/bin/env python3
"""にほんごヤトラ 重さの 見積もりモデル（v5.40）
古い Android（2017〜2019年ごろの 安い スマホ）で、どこに どれだけ 時間と メモリを 使うかを 数式で 見積もる。
本物の 古い スマホでは 測れないので、この サーバーで V8（Chrome と 同じ JavaScript エンジン）で 測った 値に、
端末の 遅さの 倍率 k を かけて 見積もる。前提は 下の 定数に まとめてある（変えれば 結果も 変わる）。

使い方: python3 tools/perf_model.py
"""
# ---------- 前提（古い Android の 目安） ----------
K_CPU   = 10        # この サーバーより 何倍 遅いか（Cortex-A53 クラス。幅 6〜15）
VW, VH  = 360, 740  # 画面の 大きさ（CSS ピクセル）
DPR     = 2         # 1 CSS ピクセルあたりの 実際の 点の 細かさ（キャンバスは 最大 2）
RASTER  = 150e6     # 1秒に 塗れる 点の数（安い GPU の 目安）
FRAME   = 1000/60   # 1コマの 持ち時間 16.7ms
RTT     = 0.15      # 遅い 4G の 往復時間（秒）
BW      = 1.6e6/8   # 遅い 4G の 速さ（バイト/秒）

# ---------- この サーバーで 測った 値 ----------
JS_FILES      = 49          # 起動時に 読む ファイル（index.html を 含む）
JS_GZ         = 1397e3      # その 合計（圧縮後）
JS_RAW        = 4414e3      # その 合計（圧縮前） → 毎回の 保存し直し量
COMPILE_MS    = 46          # 全スクリプトの 解析（V8、5回の 中央値）
EXEC_MS       = 60          # 実行（教材 15〜24ms ＋ 画面づくり。jsdom の 計測から）
AUDIO_FS_SRC  = 24000       # 音声ファイルの 細かさ（全部 24kHz モノラル）
AUDIO_MED_S   = 32.3        # 音声ファイル 1本の 長さ（中央値・秒）
AUDIO_MAX_S   = 210.5       # いちばん 長い 音声（読解）

V = VW*VH  # 画面 1枚の 面積

def startup(before):
    cpu = K_CPU*(COMPILE_MS+EXEC_MS)/1000
    if before:
        # ネット優先: 49個 すべて ネットに 確認 → 数往復 ＋ フォントの CSS（別サーバー）を 待ってから 表示
        net = 3*RTT + 4*RTT            # 確認の 往復（並列で 約3往復）＋ フォントCSS（接続 3往復＋1）
        write = JS_RAW                  # 毎回 4.4MB を 保存し直す
    else:
        net = 0.0                       # 保存済みから すぐ。フォントは 表示の あとで
        write = 0
    return cpu, net, write

def paint(items):
    """items: (名前, CSS面積, 重み, 1コマあたりの 回数, DPR) → 1コマに 塗る 点の数"""
    tot = 0; rows = []
    for name, area, w, per, d in items:
        px = area*w*per*d*d; tot += px; rows.append((name, px))
    return tot, rows

CARDS = 2.5*330*180; FIG = 330*250; TILES = 4*165*110; QCARD = 330*200; CHS = 4*330*60
HOME_MAX_BEFORE = [
    ('背景の 色流れ（body）', V, 1, 1, DPR),
    ('カードの 虹のふち', CARDS, 1, 1, DPR),
    ('ふきだし・山の 虹のふち', 300*80+FIG, 1, 1, DPR),
    ('山の 光（まぜる 合成）', FIG, 2, 1, DPR),
    ('山の SVG の 動き', FIG, 1.5, 1, DPR),
    ('タイルの 光（フィルター）', TILES, 4, 1, DPR),
    ('カードの 光る かげ', CARDS, 2, 1, DPR),
    ('背景キャンバス 30fps', V, 1, .5, DPR),
]
HOME_LOW_BEFORE = [r for r in HOME_MAX_BEFORE if not r[0].startswith(('タイル', 'カードの 光る'))]
HOME_LOW_BEFORE = [(n, a, w, (1/3 if 'キャンバス' in n else p), d) for n, a, w, p, d in HOME_LOW_BEFORE]
HOME_LOW_AFTER = [('背景キャンバス 20fps・細かさ1倍', V, 1, 1/3, 1)]
QUIZ_BEFORE = [('出題画面の 色流れ（全面）', V, 1, 1, DPR)]
QUIZ_AFTER = []
FEVER_BEFORE = [('問題・選択肢の ホロ＋ネオン', QCARD+CHS, 4, 1, DPR), ('画面ふちの 色回し（フィルター）', V, 4, 1, DPR),
                ('地面の 色流れ', 360*40, 1, 1, DPR), ('紙ふぶき キャンバス', V, 1, 1, 1.5)]
FEVER_AFTER = [('紙ふぶき キャンバス（細かさ1倍）', V, 1, 1, 1)]

def ms(px): return px/RASTER*1000

def audio_mb(files, dur, fs): return files*dur*fs*4/1e6

if __name__ == '__main__':
    print('== 起動（古い Android・遅い 4G、ふだんの 起動）')
    for lab, b in (('前', True), ('後', False)):
        c, n, w = startup(b)
        print(f'  {lab}: 計算 {c:.2f}秒 ＋ ネット待ち {n:.2f}秒 = {c+n:.2f}秒、毎回の 保存し直し {w/1e6:.1f}MB')
    print(f'  更新が ある日の ダウンロード: 前 最大 {2*JS_GZ/1e6:.1f}MB（{2*JS_GZ/BW:.0f}秒）→ 後 {JS_GZ/1e6:.1f}MB（裏で {JS_GZ/BW:.0f}秒、待たない）')
    print('  電波が 弱い 時: 前 = 49個 それぞれ 通信の 失敗を 待つ（数秒〜数十秒）／後 = 待たない')
    print('\n== 1コマ（1/60秒）あたりの 描き直し（持ち時間 16.7ms）')
    for lab, items in (('ホーム MAX（前・今までの ふつうの 設定）', HOME_MAX_BEFORE), ('ホーム ふつう（前）', HOME_LOW_BEFORE),
                       ('ホーム ふつう（後・古い Android は 自動で これ）', HOME_LOW_AFTER),
                       ('出題画面（前）', QUIZ_BEFORE), ('出題画面 ふつう（後）', QUIZ_AFTER),
                       ('フィーバー（前）', FEVER_BEFORE), ('フィーバー ふつう（後）', FEVER_AFTER)):
        t, rows = paint(items)
        print(f'  {lab}: {t/1e6:.2f}M点 → {ms(t):.1f}ms（持ち時間の {ms(t)/FRAME*100:.0f}%）')
    print('\n== メモリ')
    print(f'  音声（ふつうの 長さ）: 前 8本×48kHz = {audio_mb(8, AUDIO_MED_S, 48000):.0f}MB → 後 4本×24kHz = {audio_mb(4, AUDIO_MED_S, 24000):.0f}MB')
    print(f'  音声（いちばん 長い 読解）: 前 {audio_mb(8, AUDIO_MAX_S, 48000):.0f}MB → 後 {audio_mb(4, AUDIO_MAX_S, 24000):.0f}MB')
    cv = lambda d: 2*VW*VH*d*d*4/1e6
    print(f'  背景・タップの キャンバス: 前 {cv(DPR):.1f}MB → 後 {cv(1):.1f}MB')
    mtn = (2.6*330)**2*DPR*DPR*4/1e6; stars = VW*(VH+120)*DPR*DPR*4/1e6
    print(f'  回る 光・星の 重ね絵（GPU）: 前 {mtn+stars:.0f}MB → 後 0MB')
    print('\n== スクロールの 出だし')
    print('  前: Android でも 指の 動き 1回ごとに プログラムの 返事を 待つ（画面が 忙しいと 遅れる）')
    print('  後: Android は ボード中 だけ 待つ。ふだんは ブラウザが すぐ スクロール（待ち 0）')
