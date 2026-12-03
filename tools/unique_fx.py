# カードの効果が重ならないように割り当てなおす（BOARD_SPEC.md 8-1）
# - 同じ種類のカードで「効果の部品の組み合わせ」が同じものを作らない
# - もとの効果（テーマ）を残し、名前に合った部品を足していく
# - 以前からのガチャ（board.js の CD）の装備・呪文・土地・罠・ソーサラーも data_objs.js の D.CARDSPEC で上書きする
# - クリーチャーは 属性・能力・攻撃力・体力 の組が重ならないように 数値を少しずらす
# 使い方: python3 tools/unique_fx.py  （data_objs.js を書きかえる）
import re, json, itertools, subprocess

ROOT = __file__.rsplit('/tools/', 1)[0]
R = {'N': 0, 'R': 1, 'SR': 2, 'SSR': 3}
MAG = {
 'l': {'lv': [1, 1, 1, 2], 'toll': [20, 30, 40, 60], 'hb': [10, 20, 30, 40], 'sb': [10, 15, 20, 30], 'inc': [20, 30, 50, 80], 'gold': [40, 60, 100, 150], 'draw': [1, 1, 2, 2], 'heal': [1] * 4, 'prot': [1] * 4},
 's': {'gold': [60, 100, 150, 250], 'draw': [1, 2, 2, 3], 'heal': [1] * 4, 'dmg': [20, 30, 40, 60], 'dmgAll': [10, 20, 20, 30], 'lvDown': [1, 1, 1, 2], 'goldLand': [10, 20, 30, 50], 'back': [2, 3, 4, 6], 'dice': [1, 2, 3, 4], 'dbl': [1] * 4, 'two': [1] * 4, 'steal': [5, 10, 15, 20], 'disc': [1, 1, 2, 2]},
 'e': {'st': [10, 20, 30, 40], 'hp': [10, 20, 30, 40], 'first': [1] * 4, 'nullEq': [1] * 4, 'nullAb': [1] * 4, 'pierce': [1] * 4, 'regen': [1] * 4, 'gold': [20, 40, 60, 100]},
 't': {'rest': [1] * 4, 'steal': [30, 50, 80, 120], 'tollx2': [1] * 4, 'disc': [1, 1, 2, 2], 'back': [2, 3, 4, 6], 'castle': [1] * 4, 'lvUp': [1] * 4, 'drawSelf': [1, 1, 2, 2]},
 'o': {'lap': [50, 80, 100, 150], 'spellHalf': [1] * 4, 'noTrap': [1] * 4, 'hand2': [1] * 4, 'tollUp': [10, 20, 30, 40], 'loseHalf': [1] * 4, 'earthToll': [20, 30, 40, 50], 'fireToll': [20, 30, 40, 50], 'waterToll': [20, 30, 40, 50], 'windToll': [20, 30, 40, 50],
       'lvCut': [20, 20, 30, 30], 'eqFree': [1] * 4, 'startGold': [100, 150, 200, 300], 'summonCut': [10, 20, 20, 30], 'spellGold': [10, 20, 20, 30], 'stAll': [5, 10, 10, 20], 'hpAll': [10, 10, 20, 20]},
}
DEFAULT = {
 'l': ['inc', 'hb', 'sb', 'gold', 'draw', 'prot', 'heal', 'toll', 'lv'],
 's': ['draw', 'gold', 'goldLand', 'heal', 'dice', 'steal', 'disc', 'back', 'lvDown', 'dmgAll', 'dmg', 'two', 'dbl'],
 'e': ['st', 'hp', 'first', 'regen', 'gold', 'pierce', 'nullEq', 'nullAb'],
 't': ['drawSelf', 'back', 'lvUp', 'rest', 'steal', 'disc', 'tollx2', 'castle'],
 'o': ['startGold', 'stAll', 'hpAll', 'summonCut', 'spellGold', 'lap', 'tollUp', 'fireToll', 'waterToll', 'windToll', 'earthToll', 'lvCut', 'noTrap', 'hand2', 'loseHalf', 'spellHalf', 'eqFree'],
}
THEME = [  # (種類, 名前に含む語, 足したい部品の順)
 ('l', '城', ['sb', 'hb', 'prot']), ('l', '神社', ['heal', 'prot', 'inc']), ('l', '神宮', ['prot', 'heal', 'inc']), ('l', '大社', ['inc', 'prot', 'heal']),
 ('l', '寺', ['heal', 'prot', 'draw']), ('l', 'ナート', ['prot', 'heal', 'inc']), ('l', 'ルンビニ', ['prot', 'draw']), ('l', '大仏', ['prot', 'hb']),
 ('l', '温泉', ['hb', 'heal']), ('l', '湖', ['heal', 'draw', 'hb']), ('l', '海', ['draw', 'heal']), ('l', '島', ['hb', 'draw', 'inc']), ('l', '港', ['inc', 'gold']), ('l', '橋', ['inc', 'toll']),
 ('l', 'タワー', ['inc', 'gold']), ('l', 'ツリー', ['inc', 'gold']), ('l', '駅', ['inc', 'draw']), ('l', '街', ['gold', 'inc']), ('l', '銀行', ['gold', 'inc']), ('l', 'コンビニ', ['gold', 'draw']),
 ('l', '空港', ['draw', 'inc']), ('l', '競技場', ['sb', 'inc']), ('l', '遊園地', ['inc', 'gold']), ('l', '学校', ['draw', 'hb']), ('l', '病院', ['heal', 'hb']), ('l', '市役所', ['prot', 'gold']),
 ('l', '郵便局', ['draw', 'gold']), ('l', '工場', ['gold', 'inc']), ('l', '広場', ['inc', 'sb']), ('l', '国立公園', ['hb', 'heal']), ('l', 'ベースキャンプ', ['hb', 'draw']),
 ('s', 'ジャトラ', ['draw', 'gold', 'dice']), ('s', '台風', ['dmgAll', 'back']), ('s', '雷', ['dmg', 'lvDown']), ('s', '雪', ['dmgAll', 'back']), ('s', '旅', ['dice', 'draw']),
 ('s', '給料', ['goldLand', 'gold']), ('s', 'ボーナス', ['goldLand', 'draw']), ('s', 'くじ', ['gold', 'steal']), ('s', '売り出し', ['steal', 'gold']),
 ('e', '盾', ['hp', 'regen']), ('e', '剣', ['st', 'first']), ('e', '弓', ['first', 'pierce']), ('e', '斧', ['st', 'pierce']), ('e', '杖', ['nullAb', 'nullEq']), ('e', 'お守り', ['regen', 'hp']),
 ('t', '穴', ['back', 'rest']), ('t', '泥棒', ['steal', 'drawSelf']), ('t', '税務署', ['steal', 'tollx2']), ('t', '通行止め', ['back', 'rest']), ('t', '迷路', ['back', 'castle']),
]
JSOBJ = re.compile(r"\{([^}]*)\}")

def parse_spec(spec):
    a = spec.split('|'); fx = {}
    if a[0] == 'c': return 'c', {}
    for kv in (a[1].split(',') if len(a) > 1 and a[1] else []):
        k, v = kv.split(':'); fx[k] = v if not re.fullmatch(r'-?\d+', v) else int(v)
    return a[0], fx

def keyset(fx):
    return frozenset(k + (':' + str(v) if k == 'setEl' else '') for k, v in fx.items())

def assign(cards):
    """cards: [(id, name, rarity, type, fx)] → {id: fx}"""
    used = {t: set() for t in MAG}; out = {}
    for cid, name, rare, t, fx in cards:
        r = R.get(rare, 0); fx = dict(fx)
        pool = []
        for tt, word, ks in THEME:
            if tt == t and word in name: pool += [k for k in ks if k not in pool]
        pool += [k for k in DEFAULT[t] if k not in pool]
        pool = [k for k in pool if k not in fx]
        cands = [()] + [(a,) for a in pool] + list(itertools.combinations(pool, 2))
        for add in cands:
            f2 = dict(fx)
            for k in add: f2[k] = MAG[t][k][r]
            if keyset(f2) not in used[t]: break
        else:
            raise SystemExit('重ならない組み合わせが見つからない: ' + name)
        used[t].add(keyset(f2)); out[cid] = f2
    return out

def spec_str(t, fx):
    return t + '|' + ','.join(f'{k}:{v}' for k, v in fx.items())

def main():
    src = open(ROOT + '/data_objs.js', encoding='utf-8').read()
    board = open(ROOT + '/board.js', encoding='utf-8').read()
    gacha = open(ROOT + '/data_gacha.js', encoding='utf-8').read()
    # 以前からのカード（CD）の効果と名前・レア
    names = {}
    for m in re.finditer(r"\['([0-9a-f-]+)','([^']*)','[^']*','[^']*','(N|R|SR|SSR)'", gacha): names[m.group(1)] = (m.group(2), m.group(3))
    old = []; old_cr = []
    for m in re.finditer(r"\['([0-9a-f-]+)','([eslto])',(\d+),\{([^}]*)\}\]", board):
        cid, t, _, body = m.groups(); fx = {}
        for kv in filter(None, [x.strip() for x in body.split(',')]):
            k, v = kv.split(':'); fx[k] = int(v)
        if 'el' in fx and t == 'l': fx.pop('el'); fx['heal'] = fx.get('heal', 1)  # 古い「クリーチャーの属性に変える」は 回復に置きかえ
        nm, rr = names.get(cid, (cid, 'N')); old.append((cid, nm, rr, t, fx))
    for m in re.finditer(r"\['([0-9a-f-]+)','c',(\d+),'(.)',(\d+),(\d+),'([^']*)'\]", board):
        old_cr.append((m.group(3), m.group(6), int(m.group(4)), int(m.group(5))))
    # 新しいカード
    rows = re.findall(r"\['([^']*)','([^']*)','[^']*','[^']*','(N|R|SR|SSR)','[^']*','([^']*)'\]", src)
    order = ['meisho', 'matsuri', 'dougu', 'wana', 'ikimono', 'umi', 'hero']
    # id を data_objs.js と同じ規則で作る
    blocks = {}
    for b in order:
        m = re.search(b + r": \[\n(.*?)\n\]", src, re.S); blocks[b] = re.findall(r"\['([^']*)','([^']*)','[^']*','[^']*','(N|R|SR|SSR)','[^']*','([^']*)'\]", m.group(1))
    new = []; new_cr = []
    for b in order:
        for i, (nm, yomi, rr, spec) in enumerate(blocks[b]):
            cid = 'x' + b + str(i); t, fx = parse_spec(spec)
            if t == 'c': new_cr.append((cid, nm, spec))
            else: new.append((cid, nm, rr, t, fx))
    res = assign(old + new)
    # クリーチャー: 重ならないように 体力を10ずつずらす
    seen = set((el, ab, st, hp) for el, ab, st, hp in old_cr); cr_out = {}
    for cid, nm, spec in new_cr:
        _, el, cost, st, hp, ab = spec.split('|'); st, hp = int(st), int(hp); k = 0
        while (el, ab, st, hp) in seen:
            k += 1; hp = int(spec.split('|')[4]) + (10 if k % 2 else -10) * ((k + 1) // 2)
            if hp < 10: hp = int(spec.split('|')[4]) + 10 * k
        seen.add((el, ab, st, hp)); cr_out[cid] = f'c|{el}|{cost}|{st}|{hp}|{ab}'
    # data_objs.js を書きかえ（新しいカードの行の spec、と 古いカードの上書き）
    def fix_block(b, text):
        lines = text.split('\n'); out = []; i = 0
        for ln in lines:
            m = re.match(r"(\['[^']*','[^']*','[^']*','[^']*','(?:N|R|SR|SSR)','[^']*',')([^']*)('\],?)$", ln)
            if m:
                cid = 'x' + b + str(i); i += 1
                ns = cr_out.get(cid) or spec_str(parse_spec(m.group(2))[0], res[cid])
                ln = m.group(1) + ns + m.group(3)
            out.append(ln)
        return '\n'.join(out)
    for b in order:
        m = re.search(b + r": \[\n(.*?)\n\]", src, re.S)
        src = src[:m.start(1)] + fix_block(b, m.group(1)) + src[m.end(1):]
    ov = {cid: spec_str(t, res[cid]) for cid, _, _, t, _ in old}
    mark = '// 以前からのガチャの 装備・呪文・土地・罠・ソーサラーの効果（tools/unique_fx.py が作る）'
    src = re.sub(r"\n" + re.escape(mark) + r"\n[^\n]*\n", "\n", src)
    src = src.replace('var CH = D.CHARS', mark + '\nD.CARDFIX = ' + json.dumps(ov, ensure_ascii=False) + ';\nvar CH = D.CHARS', 1)
    open(ROOT + '/data_objs.js', 'w', encoding='utf-8').write(src)
    print('cards', len(old) + len(new), 'creatures', len(new_cr))

main()
