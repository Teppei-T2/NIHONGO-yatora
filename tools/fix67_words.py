# v5.67: ことばの 音声で 聞き取りにくい もの（かすれた ささやき声・小さすぎる 音）を 作り直す。
# 使い方: VOICEVOX を 50021〜50023 で 起動 → per.py（声の 周期性 = かすれて いないかの 目安）を 使って 候補を 選び、
# 声が 出るまで pitchScale を 0〜0.15 で 少しずつ 上げ（必要なら 母音を 1.3倍）、最後に 音量を -21dB 付近に そろえる。
# 読みは 元の 音声と 同じ もと（fx44w は 漢字、ほかは かな）から 作り、VOICEVOX の 読みが かなと 一致する ことを 確かめる。
import json,urllib.request,urllib.parse,wave,io,subprocess,sys
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def q(text,spk=3,H='http://127.0.0.1:50021'):
    return json.loads(op.open(urllib.request.Request(H+'/audio_query?'+urllib.parse.urlencode({'text':text,'speaker':spk}),method='POST')).read())
def syn(qq,spk=3,H='http://127.0.0.1:50021'):
    w=op.open(urllib.request.Request(H+'/synthesis?speaker=%d'%spk,data=json.dumps(qq).encode(),headers={'Content-Type':'application/json'})).read()
    with wave.open(io.BytesIO(w)) as f: return f.readframes(f.getnframes())

import numpy as np
SR=24000
def periodic(a,thr=0.6):
    W=720;H=240
    if len(a)<W: return 0,0
    n=(len(a)-W)//H+1
    fr=np.lib.stride_tricks.sliding_window_view(a,W)[::H][:n].astype(np.float64)
    e=np.sqrt((fr**2).mean(1));act=20*np.log10(e+1e-9)>=-45
    fr=fr[act];fr=fr-fr.mean(1,keepdims=True)
    if len(fr)==0: return 0,0
    X=np.fft.rfft(fr,2*W);r=np.fft.irfft(np.abs(X)**2)[:, :W]
    r=r/np.maximum(r[:,:1],1e-12)
    # unbiased-ish: divide by overlap
    r=r*(W/(W-np.arange(W)))
    best=r[:,SR//500:SR//80].max(1)
    return int((best>thr).sum()),int(act.sum())

import json,sys,re,numpy as np,concurrent.futures as cf
o=json.load(open('/home/user/w/an/res3.json'))
H=['http://127.0.0.1:5002%d'%i for i in (1,2,3)]
def kata(s): return ''.join(chr(ord(c)+0x60) if 'ぁ'<=c<='ゖ' else c for c in s)
O='オコソトノホモヨロゴゾドボポョ';E='エケセテネヘメレゲゼデベペ';A='アカサタナハマヤラワガザダバパャァ';I='イキシチニヒミリギジビピィ';U='ウクスツヌフムユルグズブプュゥ'
def norm(s):
    s=s.replace('ヅ','ズ').replace('ヂ','ジ').replace('ヲ','オ')
    s=re.sub('([%s])ウ'%O,r'\1オ',s); s=re.sub('([%s])イ'%E,r'\1エ',s)
    out='';
    for c in s:
        if c=='ー' and out:
            p=out[-1];out+=('ア' if p in A else 'イ' if p in I else 'ウ' if p in U else 'エ' if p in E else 'オ' if p in O else c)
        else: out+=c
    return out
def reading(qq): return ''.join(m['text'] for a in qq['accent_phrases'] for m in a['moras'])
def ev(qq): return sum(m['vowel_length'] for a in qq['accent_phrases'] for m in a['moras'] if m['pitch']>0)/.85
def stats(pcm,qq):
    a=np.frombuffer(pcm,dtype=np.int16).astype(np.float32)/32768
    p,act=periodic(a);fr=240;n=len(a)//fr
    db=20*np.log10(np.sqrt((a[:n*fr].reshape(n,fr)**2).mean(1))+1e-9)
    e=ev(qq);return (p*.01/e if e>0 else 9), float(np.sort(db)[-5:].mean())
def base_query(k,v,h):
    want=norm(re.sub('[、。！？!?・〜～ 　]','',kata(k)))
    srcs=([v['jp'][0]] if v['f'].startswith('fx44w') else [])+[k]+v['jp']
    for s in srcs:
        qq=q(s,3,h)
        if norm(reading(qq))==want and len(qq['accent_phrases'])>=1: return qq,s
    return None,None
def work(i_k):
    i,k=i_k;v=o[k];h=H[i%3]
    try:
        bq,src=base_query(k,v,h)
        if bq is None: return k,{'err':'reading'}
        tried=[]
        for vl in (1,1.3):
            for ps in (0,.03,.06,.09,.12,.15):
                qq=json.loads(json.dumps(bq));qq.update(speedScale=.85,outputSamplingRate=24000,prePhonemeLength=.05,postPhonemeLength=.1,pitchScale=ps)
                for a in qq['accent_phrases']:
                    for m in a['moras']: m['vowel_length']*=vl
                p=syn(qq,3,h);vr,ld=stats(p,qq);tried.append((vr,ld,ps,vl,p))
                if vr>=.6: break
            if tried[-1][0]>=.6: break
        ok=[t for t in tried if t[0]>=.6]
        b=ok[0] if ok else max(tried,key=lambda t:t[0])
        a=np.frombuffer(b[4],dtype=np.int16).astype(np.float32)
        g=10**((-21-b[1])/20); g=min(g,10**(15/20)); g=min(g,0.89*32768/max(1,np.abs(a).max())); g=max(g,1.0)
        a=np.clip(a*g,-32767,32767).astype(np.int16)
        return k,{'src':src,'vr':round(b[0],2),'loud0':round(b[1],1),'ps':b[2],'vl':b[3],'gain_db':round(20*np.log10(g),1),'pcm':a.tobytes().hex()}
    except Exception as e: return k,{'err':str(e)}
if __name__=='__main__':
    cand=[k for k,v in o.items() if v['vr']<.5 or v['loud']<-29]
    print(len(cand),flush=True)
    res={}
    with cf.ThreadPoolExecutor(6) as ex:
        for k,r in ex.map(work,enumerate(cand)): res[k]=r
    json.dump(res,open('/home/user/w/an/regen.json','w'),ensure_ascii=False)
    print('errs',[(k,r['err']) for k,r in res.items() if 'err' in r])
