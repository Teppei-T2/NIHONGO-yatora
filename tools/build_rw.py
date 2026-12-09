# v5.44: 読解の 文の ことばに 単語の いみ（ネパール語・英語・レベル）を つける。fugashi + unidic-lite が 必要。
# 使い方: node dump_rw.js rw_in.json && python3 build_rw.py rw_in.json ../data_rw.js
# D.RW={W:[[漢字,よみ,ネパール語,英語,レベル],...], S:[[本文の長さ, 始め,終わり,W番号, ...], ...]}（始め・終わりは ふりがな {漢字|よみ} を ふくむ 本文の 文字位置）
import json,re,collections
from fugashi import Tagger
T=Tagger()
import sys
I=json.load(open(sys.argv[1]))
ENT=[tuple(v) for v in I['V']]+[tuple(v) for v in I['K']]
H=lambda s: ''.join(chr(ord(c)-0x60) if 'ァ'<=c<='ヶ' else c for c in s)
byjp=collections.defaultdict(list); byka=collections.defaultdict(list)
for e in ENT:
    jp=re.sub(r'[（(].*?[）)]','',e[0]).strip(); ka=re.sub(r'[（(].*?[）)]','',e[1]).strip()
    if not jp: continue
    byjp[jp].append(e); byka[ka].append(e)
AUXV={'居る','いる','仕舞う','しまう','置く','おく','見る','みる','来る','くる','行く','いく','有る','ある','貰う','もらう','呉れる','くれる','上げる','あげる','頂く','いただく','下さる','くださる'}
SKIP=('助詞','助動詞','補助記号','記号','空白')
def parse(markup):
    base='';mp=[]   # base char -> (group_start,group_end) in markup
    i=0
    for m in re.finditer(r'\{([^|}]+)\|([^}]+)\}',markup):
        for k in range(i,m.start()): base+=markup[k]; mp.append((k,k+1))
        for ch in m.group(1): base+=ch; mp.append((m.start(),m.end()))
        i=m.end()
    for k in range(i,len(markup)): base+=markup[k]; mp.append((k,k+1))
    return base,mp
def pick(c,lv):
    c=list(dict.fromkeys(c))
    return sorted(c,key=lambda e:(abs(e[4]-lv),-e[4]))[0] if c else None
def annotate(lv,markup):
    global KANA_TEXT
    base,mp=parse(markup)
    KANA_TEXT=not re.search(r'[一-龯]',base)
    toks=[];pos=0
    for w in T(base):
        s=w.surface; p=base.find(s,pos)
        if p<0: continue
        f=w.feature
        toks.append((p,p+len(s),s,getattr(f,'lemma',None) or s,getattr(f,'orthBase',None) or s,H(getattr(f,'kanaBase',None) or getattr(f,'kana',None) or ''),f.pos1 or ''))
        pos=p+len(s)
    out=[];i=0
    while i<len(toks):
        hit=None
        for n in (3,2,1):
            if i+n>len(toks): continue
            seg=toks[i:i+n]
            if any(t[6] in SKIP for t in seg): continue
            if n>1 and any(seg[k][1]!=seg[k+1][0] for k in range(n-1)): continue
            pre=''.join(t[2] for t in seg[:-1]); last=seg[-1]
            forms=[pre+last[2],pre+last[4],pre+re.sub(r'-.*','',last[3])]
            c=[]
            for fm in forms:
                c+=byjp.get(fm,[])
            kanaseg=re.fullmatch(r'[ぁ-んー]+',pre+last[2])
            if not c and kanaseg:
                kb=H(''.join(t[5] for t in seg[:-1]))+last[5]
                lem=pre+re.sub(r'-.*','',last[3])
                cc=byka.get(pre+last[2],[])+byka.get(kb,[])+byjp.get(lem,[])
                jps={e[0] for e in cc}
                if len(jps)>1:   # 同音語: 形態素の 見出し語と 同じ ものだけ
                    cc=[e for e in cc if e[0]==lem]
                c+=cc
            if c and kanaseg and KANA_TEXT and not (seg[0][0]==0 or base[seg[0][0]-1] in ' 　、。「」！？\n'):
                c=[]
            s0,e0=seg[0][0],seg[-1][1]
            if c and (mp[s0][0]!=(mp[s0-1][1] if s0>0 else 0) and mp[s0][1]-mp[s0][0]>1 and s0>0 and mp[s0-1]==mp[s0]): c=[]
            if c and e0<len(mp) and mp[e0-1]==mp[e0] and mp[e0][1]-mp[e0][0]>1: c=[]
            if c and n==1 and i>0 and toks[i-1][2] in ('て','で') and re.sub(r'-.*','',last[3]) in AUXV: c=[]
            if c:
                e=pick(c,lv); hit=(seg[0][0],seg[-1][1],e,n); break
        if hit:
            s,e_,ent,n=hit; ms=mp[s][0]; me=mp[e_-1][1]
            if not out or ms>=out[-1][1]: out.append((ms,me,ent))
            i+=n
        else: i+=1
    return out
W={};S=[];cnt=0
for lv,title,text in I['R']:
    sp=annotate(lv,text); row=[len(text)]
    for ms,me,ent in sp:
        if ent not in W: W[ent]=len(W)
        row+= [ms,me,W[ent]]
    S.append(row); cnt+=len(sp)
WL=[list(e) for e,_ in sorted(W.items(),key=lambda x:x[1])]
open(sys.argv[2],'w').write('/* v5.44 読解の ことばの いみ（tools/build_rw.py で 作る。読解の こたえを ぜんぶ えらんだ あとに 読みこむ） */\nvar DATA=window.DATA||{};DATA.RW='+json.dumps({'W':WL,'S':S},ensure_ascii=False,separators=(',',':'))+';\n')
print(len(WL),cnt)
