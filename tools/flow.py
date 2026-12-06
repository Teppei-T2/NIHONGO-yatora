# 分かち書き（ことばの あいだの スペース）で 音声が 切れないようにする 共通部品。
# VOICEVOX は スペースを 「間（ま）」として 読むので、スペースは 読み方の 区切りにだけ 使い、
# 「、」「。」「？」など 句読点の ところの 間だけ 残す。
import json, re, urllib.request, urllib.parse
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
P = set('、。，．,.！？!?…')
SEP = re.compile(r'[\s　、。，．,.！？!?…]+')
def query(H, text, spk):
    return json.loads(op.open(urllib.request.Request(H + '/audio_query?' + urllib.parse.urlencode({'text': text, 'speaker': spk}), method='POST')).read())
def flow_query(H, text, spk):
    """スペースで できた 間を けした audio_query を かえす。(query, 'ok'|'nospace'|'fallback')"""
    t = text.strip()
    if not re.search(r'[ 　]', t): return query(H, t, spk), 'nospace'
    q = query(H, t, spk)
    runs = [m for m in SEP.finditer(t) if m.end() < len(t)]
    kinds = ['p' if any(c in P for c in m.group()) else 's' for m in runs]
    pz = [a for a in q['accent_phrases'] if a.get('pause_mora')]
    if len(pz) == len(kinds):
        for a, k in zip(pz, kinds):
            if k == 's': a['pause_mora'] = None
        return q, 'ok'
    # 数が あわない ときは スペースを とって 読ませる
    return query(H, re.sub(r'[ 　]', '', t), spk), 'fallback'
