# 漢字データを作る（KANJIDIC/JMdict 由来の kanji-data と KanjiVG から）。
# 使い方: python3 -I build_kanji.py <kanji-dataのdataフォルダ> <strokes.json>
import json, os, sys
DATA, STROKES = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
k2h = lambda s: ''.join(chr(ord(c)-0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)
meta = json.load(open(DATA+'/kanji-meta.json'))
lv = {}
for l in (5, 4):
    for k in json.load(open(DATA+'/lists/jlpt-%d.json' % l)): lv[k] = l
ne = {}
for line in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kanji_ne.txt'), encoding='utf-8'):
    p = line.rstrip('\n').split(':')
    if len(p) >= 3: ne[p[0]] = (p[1], ':'.join(p[2:]))
KJ = []
for k, l in lv.items():
    m = meta[k]
    on = [r for r in m['on_readings'] if '-' not in r]
    kun = [r for r in m['kun_readings'] if '-' not in r][:4]
    KJ.append([k, l, on, kun, ne[k][1], ne[k][0], m['stroke_count']])
KJ.sort(key=lambda x: (-x[1], meta[x[0]].get('freq_mainichi_shinbun') or 9999))
# 読みの候補
def readings(k):
    m = meta[k]; out = []
    for r in m['on_readings']:
        if '-' not in r: out.append((k2h(r), 'on'))
    for r in m['kun_readings']:
        r = r.strip('-')
        out.append((r.split('.')[0], 'kun'))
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
KW = {}
for f in os.listdir(DATA+'/words'):
    for k, arr in json.load(open(DATA+'/words/'+f)).items():
        if k not in lv: continue
        for w in arr:
            v = w['variants'][0]; wr = v['written']; pr = v.get('priorities', [])
            if wr in KW or len(wr) != 2 or not all(c in lv for c in wr): continue
            if 'ichi1' not in pr or not ('news1' in pr or 'spec1' in pr): continue
            sp = align(wr, v['pronounced'])
            if not sp: continue
            g = '; '.join(w['meanings'][0]['glosses'][:2])
            if len(g) > 60: g = g[:57] + '...'
            KW[wr] = [wr, v['pronounced'], g, min(lv[c] for c in wr), sp]
KW = sorted(KW.values(), key=lambda x: (-x[3], x[0]))
with open(OUT + '/data_kanji.js', 'w', encoding='utf-8') as fo:
    fo.write('/* 漢字セクションのデータ（自動生成: tools/build_kanji.py）\n   漢字の読み・熟語: KANJIDIC2 / JMdict (EDRDG, CC BY-SA 4.0) を kanji-data 経由で使用。ネパール語の意味はこのアプリ独自。\n   KJ: [漢字, レベル, 音読み, 訓読み, English, ネパール語, 画数]\n   KW: [熟語, 読み, English, レベル, 読みの分解[[読み, on/kun, 音の変化]...]] */\n')
    fo.write('(function(D){D.KJ=' + json.dumps(KJ, ensure_ascii=False, separators=(',', ':')) + ';\nD.KW=' + json.dumps(KW, ensure_ascii=False, separators=(',', ':')) + ';})(typeof DATA!=="undefined"?DATA:require("./data.js"));\n')
st = json.load(open(STROKES))
json.dump({k: st[k] for k in st}, open(OUT + '/strokes.json', 'w'), ensure_ascii=False, separators=(',', ':'))
import collections
print('KJ', collections.Counter(x[1] for x in KJ), 'KW', collections.Counter(x[3] for x in KW), 'rules', collections.Counter(s[2] for x in KW for s in x[4] if s[2]))
print([ (x[0],x[1],x[4]) for x in KW if any(s[2] for s in x[4])][:8])
