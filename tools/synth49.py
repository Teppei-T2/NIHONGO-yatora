# v5.49: ネパール語との「ちがい」の 音声（clips49.json）。acc が ある ものは アクセントを 指定して 作る（雨が/飴が など）。
# 使い方: python3 synth49.py <ポート> <何番目> <いくつに分けるか>  →  idx49_<何番目>.json
import json, sys, subprocess
from flow2 import tts_line, sil, SR, query, post, synth
port, part, nparts = sys.argv[1:4]; tag = sys.argv[4] if len(sys.argv) > 4 else ''; H = 'http://127.0.0.1:' + port  # 追加分は tag（b など）で 別ファイルに
def mp3(pcm, fn): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '40k', '../audio/' + fn], input=pcm, check=True)
def acc_line(t, acc):
    # 高さを 直接 きめる（東京の アクセント）。acc＝さがる 前の 拍（1＝頭高）、0＝平板。高 6.05・低 5.55
    q = query(H, t, 3); q['speedScale'] = .85
    a = q['accent_phrases'][0]
    for i, m in enumerate(a['moras'], 1):
        if not m['pitch']: continue
        hi = (i == 1) if acc == 1 else (i >= 2 and (acc == 0 or i <= acc))
        m['pitch'] = 6.05 if hi else 5.55
    return synth(H, q, 3)
C = [c for n, c in enumerate(json.load(open('clips49.json'))) if n % int(nparts) == int(part)]
OUT = 'idx49%s_%s.json' % (tag, part); idx = {}
fno = 0; buf = bytearray(sil(.3)); pend = {}
def flush():
    global fno, buf, pend
    if pend: mp3(bytes(buf), 'n49%s_%s_%d.mp3' % (tag, part, fno)); idx.update(pend); json.dump(idx, open(OUT, 'w'), ensure_ascii=False)
    fno += 1; buf = bytearray(sil(.3)); pend = {}
for c in C:
    try: p = acc_line(c['t'], c['acc']) if 'acc' in c else tts_line(H, c['t'], 3, .9)
    except Exception as e: print('ERR', c['k'], e, flush=True); continue
    if len(buf) / 2 / SR + len(p) / 2 / SR > 38.0: flush()
    pend[c['k']] = ['n49%s_%s_%d.mp3' % (tag, part, fno), len(buf) / 2 / SR, len(p) / 2 / SR]; buf += p + sil(.3)
flush(); print('DONE', len(idx), flush=True)
