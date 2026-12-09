# v5.40: 聴解の 音声を もっと なめらかに する 共通部品（flow.py の 次の 版）。
# 1) 文（。！？…）ごとに 分けて 作り、文と 文の 間は こちらで きめた 長さ（0.3秒）に する。
# 2) 文の 中の 分かち書きの スペースは 読み方の 区切りにだけ 使い、スペースの 間は 消す。「、」の 間は 最大 0.15秒。
# 3) 「〜て います」「〜て ください」「入院 して」で 1つの ことばが 2つの アクセント句に 分かれて
#    音の 高さが リセットされるのを、1つに まとめて なおす（/mora_data で 高さと 長さを 計算しなおす）。
import json, re, wave, io, urllib.request, urllib.parse
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
SR = 24000
SEP = re.compile(r'(?:[\s　、，．！？!?…。]|,(?!\d)|(?<!\d)[,.])+')
CAP_COMMA = 0.15
GAP_END = {'。': 0.30, '．': 0.30, '！': 0.30, '!': 0.30, '？': 0.35, '?': 0.35, '…': 0.40}
AUX = ('イマス', 'イマシ', 'イマセ', 'イル', 'イタ', 'イテ', 'イナ', 'イラ', 'クダサ', 'キマス', 'キマシ', 'キマセ', 'キテ', 'クル', 'キタ',
       'コナ', 'オキマ', 'オイテ', 'オク', 'オイタ', 'シマ', 'ミマ', 'ミテ', 'ミル', 'ミタ', 'モラ', 'アゲ', 'クレ', 'イタダ',
       'アリマ', 'アル', 'アッ', 'イキマ', 'イク', 'イッ', 'ホシ', 'オリマ', 'ゴラン', 'クダサ')
NOT_AUX = ('アルイ', 'アルク', 'アルケ', 'クルマ', 'クルシ', 'イタイ', 'イタミ', 'ミルク', 'イッショ', 'イッパ', 'イッカ', 'イッテン', 'オクサ', 'オクリ', 'クレジ')
SURU = ('シテ', 'シマス', 'シマシ', 'シマセ', 'スル', 'シタ', 'サレ', 'シナ', 'サセ', 'シヨ', 'デキ')
PART = set('オガニワモノトヘカヤデネヨ'); PART2 = ('カラ', 'マデ', 'ヨリ', 'ナド', 'ダケ', 'シカ', 'バカリ', 'クライ', 'グライ')
def post(H, path, body=None):
    r = urllib.request.Request(H + path, data=json.dumps(body).encode() if body is not None else None, method='POST',
                               headers={'Content-Type': 'application/json'} if body is not None else {})
    return op.open(r).read()
def query(H, text, spk): return json.loads(post(H, '/audio_query?' + urllib.parse.urlencode({'text': text, 'speaker': spk})))
mt = lambda a: ''.join(m['text'] for m in a['moras'])
def merge_ok(a, b):
    am, bm = mt(a), mt(b)
    if a.get('pause_mora') or len(bm) > 9 or bm.startswith(NOT_AUX): return False
    if bm.startswith(AUX) and (am[-1:] == 'テ' or (am[-1:] == 'デ' and am[-2:-1] in ('ン', 'イ'))): return True
    if bm.startswith(SURU) and len(am) >= 2 and am[-1:] not in PART and not am.endswith(PART2): return True
    return False
def sentence_query(H, t, spk, merge=True):
    """文の中だけの audio_query: スペースの 間を 消し、「、」の 間を 短く し、アクセント句を まとめる"""
    q = query(H, t, spk)
    runs = [m.group() for m in SEP.finditer(t) if m.end() < len(t)]
    kinds = ['s' if not re.search(r'[、，,．。！？!?…]', g) else 'c' for g in runs]
    pz = [a for a in q['accent_phrases'] if a.get('pause_mora')]
    if len(pz) == len(kinds):
        for a, k in zip(pz, kinds):
            if k == 's': a['pause_mora'] = None
    elif re.search(r'[ 　]', t):
        q = query(H, re.sub(r'[ 　]', '', t), spk)   # 数が あわない ときは スペースを とって 読ませる
    n = 0
    if merge:
        ap = q['accent_phrases']; out = [ap[0]]
        for b in ap[1:]:
            a = out[-1]
            if merge_ok(a, b):
                la = len(a['moras'])
                out[-1] = {'moras': a['moras'] + b['moras'], 'accent': a['accent'] if a['accent'] < la else la + b['accent'],
                           'pause_mora': b.get('pause_mora'), 'is_interrogative': b.get('is_interrogative', False)}; n += 1
            else: out.append(b)
        if n: q['accent_phrases'] = json.loads(post(H, '/mora_data?speaker=%d' % spk, out))
    for a in q['accent_phrases']:
        if a.get('pause_mora'): a['pause_mora']['vowel_length'] = min(a['pause_mora']['vowel_length'], CAP_COMMA)
    return q, n
def split_sentences(t):
    parts = re.findall(r'[^。．！？!?…]*(?:[。．！？!?…]+[」』）]*|$)', t.strip())
    return [p for p in parts if p.strip()]
def synth(H, q, spk):
    w = post(H, '/synthesis?speaker=%d' % spk, q)
    with wave.open(io.BytesIO(w)) as f: return f.readframes(f.getnframes())
sil = lambda s: b'\0\0' * int(SR * s)
def tts_line(H, text, spk, speed=1.0, info=None):
    """1人の セリフ（いくつかの 文）を なめらかに 読んだ PCM（24kHz 16bit mono）"""
    ss = split_sentences(text); pcm = bytearray()
    for k, s in enumerate(ss):
        body = s.strip()
        if not re.search(r'[ぁ-んァ-ヶ一-龯々A-Za-z0-9０-９]', body):   # 「……」だけ など
            pcm += sil(0.4); continue
        q, n = sentence_query(H, body, spk)
        if info is not None: info['merge'] = info.get('merge', 0) + n
        q['speedScale'] = speed; q['outputSamplingRate'] = SR
        q['prePhonemeLength'] = 0.05 if k == 0 else 0.0; q['postPhonemeLength'] = 0.1 if k == len(ss) - 1 else 0.0
        pcm += synth(H, q, spk)
        if k < len(ss) - 1:
            end = re.sub(r'[」』）]', '', body)[-1:]; pcm += sil(GAP_END.get(end, 0.3))
    return bytes(pcm)
