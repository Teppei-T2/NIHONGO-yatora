# 聴解の 音声を 作りなおす（分かち書きの スペースで 切れないように）。flow.py を 使う。
# 使い方: python3 synth_flow.py <L.json> <対象番号.json> <出力json> <ポート> <何番目> <いくつに分けるか>
# L.json は DATA.L を {i,type,lines,ch} に したもの。声・速さ・セリフの間（0.45秒）は synth33rl.py と 同じ。
import json, sys, wave, io, subprocess, os
from flow import flow_query, op
import urllib.request
Lf, Af, OUT, port, part, nparts = sys.argv[1:7]
H = 'http://127.0.0.1:' + port; VO = {'N': 30, 'F': 2, 'M': 11, 'W': 8}; SR = 24000
def tts(text, spk, speed=1.0):
    q, _ = flow_query(H, text, spk)
    q['speedScale'] = speed; q['outputSamplingRate'] = SR; q['prePhonemeLength'] = 0.05; q['postPhonemeLength'] = 0.1
    w = op.open(urllib.request.Request(H + '/synthesis?speaker=%d' % spk, data=json.dumps(q).encode(), headers={'Content-Type': 'application/json'})).read()
    with wave.open(io.BytesIO(w)) as f: return f.readframes(f.getnframes())
sil = lambda s: b'\0\0' * int(SR * s)
def mp3(pcm, fn): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '40k', '../audio/' + fn], input=pcm, check=True)
L = {it['i']: it for it in json.load(open(Lf))}; A = json.load(open(Af))
idx = json.load(open(OUT)) if os.path.exists(OUT) else {}
for n, i in enumerate(A):
    if n % int(nparts) != int(part) or 'L%d' % i in idx: continue
    it = L[i]; pcm = bytearray(); out = {}
    for sp, tx in it['lines']: pcm += tts(tx, VO[sp], 0.95 if sp != 'N' else 1.0) + sil(.45)
    fn = 'l_%d.mp3' % i; mp3(bytes(pcm), fn); out['L%d' % i] = [fn, 0, len(pcm) / 2 / SR]
    if it['type'] in ('sokuji', 'hatsuwa'):
        resp = 11 if (it['lines'][-1][0] == 'F' or it['type'] == 'hatsuwa') else 2
        for k, c in enumerate(it['ch']):
            p = tts(c, resp, 0.95); f2 = 'l_%dc%d.mp3' % (i, k); mp3(p, f2); out['L%dc%d' % (i, k)] = [f2, 0, len(p) / 2 / SR]
    idx.update(out); json.dump(idx, open(OUT, 'w'), ensure_ascii=False); print('L', i, flush=True)
print('DONE', len(idx))
