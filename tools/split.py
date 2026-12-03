# 長い音声スプライトを 40 秒以下の小さなファイル（c_*.mp3）に分ける。
# iPhone は長い mp3 を一度に展開するとメモリ不足で失敗するため。
# 元ファイルは消さない（古いキャッシュとの互換のため）。index.json の参照先だけ差し替える。
import json, subprocess, os, sys
A = os.path.join(os.path.dirname(__file__), '..', 'audio')
SR = 24000; MAXSPAN = 40.0; PRE = 0.12; POST = 0.25
idx = json.load(open(os.path.join(A, 'index.json'), encoding='utf8'))
byf = {}
for k, (f, s, l) in idx.items():
    byf.setdefault(f, []).append((s, l, k))
made = 0
for f, clips in sorted(byf.items()):
    end = max(s + l for s, l, k in clips)
    if end <= 45 or f.startswith('c_'):
        continue
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(A, f), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    clips.sort()
    groups, cur = [], []
    for c in clips:
        if cur and c[0] + c[1] - cur[0][0] > MAXSPAN:
            groups.append(cur); cur = []
        cur.append(c)
    if cur: groups.append(cur)
    base = f[:-4]
    for n, g in enumerate(groups):
        a = max(0.0, g[0][0] - PRE); b = min(len(pcm) / 2 / SR, max(s + l for s, l, k in g) + POST)
        seg = pcm[int(a * SR) * 2:int(b * SR) * 2]
        out = 'c_%s_%d.mp3' % (base, n)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        '-codec:a', 'libmp3lame', '-b:a', '40k', os.path.join(A, out)], input=seg, check=True)
        for s, l, k in g:
            idx[k] = [out, round(s - a, 4), l]
        made += 1
    print(f, '->', len(groups), 'files', flush=True)
json.dump(idx, open(os.path.join(A, 'index.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('made', made)
