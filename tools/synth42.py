# v5.42: 文法解説の「もっと れいぶん」の 音声（clips42.json）を flow2.py で なめらかに 作る。出力は ../audio/g42_<何番目>_<番号>.mp3
# 使い方: python3 synth42.py <ポート> <何番目> <いくつに分けるか>  →  idx42_<何番目>.json（あとで audio/index.json に まとめる）
import json, sys, subprocess, os
from flow2 import tts_line, sil, SR
port, part, nparts = sys.argv[1:4]; H = 'http://127.0.0.1:' + port
def mp3(pcm, fn): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '40k', '../audio/' + fn], input=pcm, check=True)
C = [c for n, c in enumerate(json.load(open('clips42.json'))) if n % int(nparts) == int(part)]
OUT = 'idx42_%s.json' % part; idx = {}
MAXD = 38.0  # 1ファイル 約40秒まで（iPhoneの メモリ対策）
fno = 0; buf = bytearray(sil(.3)); pend = {}
def flush():
    global fno, buf, pend
    if pend: mp3(bytes(buf), 'g42_%s_%d.mp3' % (part, fno)); idx.update(pend); json.dump(idx, open(OUT, 'w'), ensure_ascii=False)
    fno += 1; buf = bytearray(sil(.3)); pend = {}
for c in C:
    try: p = tts_line(H, c['t'], 3, .9)
    except Exception as e: print('ERR', c['k'], e, flush=True); continue
    if len(buf) / 2 / SR + len(p) / 2 / SR > 38.0: flush()
    pend[c['k']] = ['g42_%s_%d.mp3' % (part, fno), len(buf) / 2 / SR, len(p) / 2 / SR]; buf += p + sil(.3)
flush(); print('DONE', len(idx), flush=True)
