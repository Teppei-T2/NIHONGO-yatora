# v5.49: np_cats.py（ちがいの しゅるい・出典）と np_items.py（問題）から ../data_np.js と clips49.json（たりない 音声）を 作る。tools/ で python3 gen_np.py
import json,re
exec(open('np_cats.py').read());exec(open('np_items.py').read())
def rd(s): return re.sub(r'\{([^|}]*)\|([^}]*)\}',r'\2',s)
def kk(s): return re.sub(r'[「」]','',re.sub(r'[\s　＿【】]','',re.sub(r'（[^）]*）','',rd(s))))
def saytxt(q,ans):
    s=q.replace('＿＿',ans)
    if 'B「' in s: s=s.split('B「')[1].rstrip('」')
    return s
cnt={};items=[]
def nid(cat):
    cnt[cat]=cnt.get(cat,0)+1; return 'nd%s%02d'%(cat,cnt[cat])
Pout=[];Aout=[];Gout=[]
for p in P: Pout.append([nid(p[0])]+p)
for a in A: Aout.append([nid(a[0])]+a)
for g in G:
    s=saytxt(g[2],g[3][0]); Gout.append([nid(g[0])]+g[:6]+[g[6] if len(g)>6 else '',s])
cats=[]
for c in C:
    EM=dict(chou='23f1',soku='1f6d1',daku='1f4a7',hatsu='1f50a',you='1f4ab',aku='1f3a4',waga='1f4ac',lai='1f3af',ma='1f5fa-fe0f',chha='1f4a1',dinu='1f381',tara='1f9ed',keigo='1f454',jita='1f6aa',pani='2728',re='1f4fb',rentai='1f9e9')
    cats.append(dict(id=c[0],g=c[1],e=EM.get(c[0],'1f4a1'),ja=c[3],ne=c[4],en=c[5],ev=c[6],src=c[7],xne=c[8],xja=c[9],xen=c[10]))
NP=dict(S=S,C=cats,P=Pout,A=Aout,G=Gout)
hdr='''/* にほんごヤトラ  data_np.js（v5.49）: ネパール語と 日本語の「ちがい」
   C=ちがいの しゅるい（ev: L=学習者の データが ある研究 / D=ネパール語の 音の 研究＋この アプリの 予想 / A=この アプリの 分析）
   P=音の ペア [id,ちがい,A,B,ne A,ne B,en A,en B]、A=アクセントの ペア [id,ちがい,漢字A,漢字B,かな,アクセントA,アクセントB,ne,ne,en,en,音声の うしろ]
   G=穴うめ [id,ちがい,レベル,問題,[正解,…],ne,en,ネパール語の ヒント,音声の 文]
   id は 進み具合（stats）の キー。かえない・けさない。ふやす ときは うしろに 番号を たす。
   ※ネパール語は まだ 母語話者の チェックを して いない。 */
'''
open('../data_np.js','w').write(hdr+'window.DATA=window.DATA||{};DATA.NP='+json.dumps(NP,ensure_ascii=False,separators=(',',':'))+';\n')
idx=json.load(open('../audio/index.json'))
clips=[]
seen=set()
for p in Pout:
    for w in (p[2],p[3]):
        if kk(w) not in idx and kk(w) not in seen: seen.add(kk(w));clips.append(dict(k=kk(w),t=w))
for a in Aout:
    for kj,acc in ((a[2],a[5]),(a[3],a[6])):
        k=kk(kj+a[11]); clips.append(dict(k=k,t=a[4]+a[11],acc=acc))
for g in Gout:
    k=kk(g[8])
    if k not in idx and k not in seen: seen.add(k);clips.append(dict(k=k,t=rd(g[8])))
json.dump(clips,open('../tools/clips49.json','w'),ensure_ascii=False,indent=0)
print(len(Pout),len(Aout),len(Gout),'clips',len(clips))
