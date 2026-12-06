# N2 の 漢字・熟語を data_kanji.js に 足す（v5.33）。N5〜N3 の 既存データは そのまま 残す。
# 使い方: python3 -I build_kanji_n2.py <kanji-dataのdataフォルダ> <N2漢字の一覧JSON> <N2の書き順JSON>
#   N2漢字の一覧: [[字, 音, 訓, ネパール語, English], ...]（読みは ふつう使うものだけ。tools/kanji_reads.txt にも 同じ行を 足す）
#   このあと必ず node tools/curate_kanji.js を実行する
import json, os, sys, subprocess
DATA, LIST, STK = sys.argv[1], sys.argv[2], sys.argv[3]
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
k2h = lambda s: ''.join(chr(ord(c)-0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)
cur = json.loads(subprocess.run(['node', '-e', 'global.DATA={};require(process.argv[1]);process.stdout.write(JSON.stringify({KJ:DATA.KJ,KW:DATA.KW}))', os.path.join(R, 'data_kanji.js')], capture_output=True, check=True).stdout)
KJ, KW = cur['KJ'], cur['KW']
meta = json.load(open(DATA+'/kanji-meta.json'))
n2 = json.load(open(LIST))
lv = {k[0]: k[1] for k in KJ}
have = set(lv)
for k in n2:
    if k[0] in have: continue
    m = meta[k[0]]
    on = [r for r in m['on_readings'] if '-' not in r]
    kun = [r for r in m['kun_readings'] if '-' not in r]
    KJ.append([k[0], 2, on, kun, k[4], k[3], m['stroke_count']])
    lv[k[0]] = 2
def readings(ch):
    m = meta[ch]; out = []
    for r in m['on_readings']:
        if '-' not in r: out.append((k2h(r), 'on'))
    for r in m['kun_readings']:
        out.append((r.strip('-').split('.')[0], 'kun'))
    return out
DAK = dict(zip('かきくけこさしすせそたちつてとはひふへほ', 'がぎぐげござじずぜぞだぢづでどばびぶべぼ'))
HAN = dict(zip('はひふへほ', 'ぱぴぷぺぽ'))
def variants(r, first, last):
    v = [(r, '')]
    if not first and r[0] in DAK: v.append((DAK[r[0]] + r[1:], 'rendaku'))
    if not first and r[0] in HAN: v.append((HAN[r[0]] + r[1:], 'handaku'))
    if not last and len(r) > 1 and r[-1] in 'つちくき': v.append((r[:-1] + 'っ', 'sokuon'))
    if not first and not last and len(r) > 1 and r[-1] in 'つちくき' and r[0] in HAN: v.append((HAN[r[0]] + r[1:-1] + 'っ', 'handaku+sokuon'))
    return v
def align(word, rd):
    n = len(word)
    def go(i, pos):
        if i == n: return [] if pos == len(rd) else None
        for r, t in readings(word[i]):
            for v, rule in variants(r, i == 0, i == n-1):
                if rd.startswith(v, pos):
                    rest = go(i+1, pos+len(v))
                    if rest is not None: return [[v, t, rule]] + rest
        return None
    return go(0, 0)
old = {w[0] for w in KW}; new = {}
for f in sorted(os.listdir(DATA+'/words')):
    for k, arr in json.load(open(DATA+'/words/'+f)).items():
        if lv.get(k) != 2: continue
        for w in arr:
            v = w['variants'][0]; wr = v['written']; pr = v.get('priorities', [])
            if wr in old or wr in new or not (2 <= len(wr) <= 3) or not all(c in lv for c in wr): continue
            if 'ichi1' not in pr: continue
            sp = align(wr, v['pronounced'])
            if not sp: continue
            g = '; '.join(w['meanings'][0]['glosses'][:2])
            if len(g) > 60: g = g[:57] + '...'
            new[wr] = [wr, v['pronounced'], g, min(lv[c] for c in wr), sp]
KW += sorted(new.values(), key=lambda x: x[0])
src = open(os.path.join(R, 'data_kanji.js'), encoding='utf-8').read().split('\n')
head = '\n'.join(src[:next(i for i, l in enumerate(src) if l.startswith('(function'))])
open(os.path.join(R, 'data_kanji.js'), 'w', encoding='utf-8').write(head + '\n(function(D){D.KJ=' + json.dumps(KJ, ensure_ascii=False, separators=(',', ':')) + ';\nD.KW=' + json.dumps(KW, ensure_ascii=False, separators=(',', ':')) + ';})(typeof DATA!=="undefined"?DATA:require("./data.js"));\n')
st = json.load(open(os.path.join(R, 'strokes.json'))); st2 = json.load(open(STK))
for k in st2:
    if k not in st: st[k] = st2[k]
json.dump(st, open(os.path.join(R, 'strokes.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('KJ', len(KJ), 'KW', len(KW), 'new KW', len(new), 'strokes', len(st))
