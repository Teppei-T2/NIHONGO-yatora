# v5.40: 聴解の 音声を ぜんぶ flow2.py で 作りなおす（全レベル）。出力は ../audio/lg_<番号>.mp3・lg_<番号>c<k>.mp3
# 使い方: python3 synth_flow2.py <L.json> <出力json> <ポート> <何番目> <いくつに分けるか>
# L.json は DATA.L を {i,lv,type,lines,ch} に したもの。声・速さ・話す人の 交代の 間（0.45秒）は 今までと 同じ。
import json, sys, subprocess, os
from flow2 import tts_line, sil, SR
Lf, OUT, port, part, nparts = sys.argv[1:6]
H = 'http://127.0.0.1:' + port; VO = {'N': 30, 'F': 2, 'M': 11, 'W': 8}
def mp3(pcm, fn): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '40k', '../audio/' + fn], input=pcm, check=True)
L = json.load(open(Lf)); idx = json.load(open(OUT)) if os.path.exists(OUT) else {}
for n, it in enumerate(L):
    i = it['i']
    if n % int(nparts) != int(part) or 'L%d' % i in idx: continue
    pcm = bytearray(); out = {}; info = {}
    for sp, tx in it['lines']: pcm += tts_line(H, tx, VO[sp], 0.95 if sp != 'N' else 1.0, info) + sil(.45)
    fn = 'lg_%d.mp3' % i; mp3(bytes(pcm), fn); out['L%d' % i] = [fn, 0, len(pcm) / 2 / SR]
    if it['type'] in ('sokuji', 'hatsuwa'):
        resp = 11 if (it['lines'][-1][0] == 'F' or it['type'] == 'hatsuwa') else 2
        for k, c in enumerate(it['ch']):
            p = tts_line(H, c, resp, 0.95, info); f2 = 'lg_%dc%d.mp3' % (i, k); mp3(p, f2); out['L%dc%d' % (i, k)] = [f2, 0, len(p) / 2 / SR]
    idx.update(out); json.dump(idx, open(OUT, 'w'), ensure_ascii=False); print('L', i, info.get('merge', 0), flush=True)
print('DONE', len(idx))
