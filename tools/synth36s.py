# 例文の 音声を 範囲を 分けて 作る（2つの エンジンで 並行して 作るとき）。使い方: python3 synth36s.py <ポート> <はじめ> <おわり> <ファイル名の頭 例 s36> <出力json>。出てきた json を audio/index.json に足す
from flow import flow_query
import json, urllib.request, wave, io, subprocess, sys
H='http://127.0.0.1:'+sys.argv[1]
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def tts(text,spk,speed=1.0):
    q,_=flow_query(H,text,spk)
    q['speedScale']=speed;q['outputSamplingRate']=24000;q['prePhonemeLength']=0.05;q['postPhonemeLength']=0.1
    w=op.open(urllib.request.Request(H+'/synthesis?speaker=%d'%spk,data=json.dumps(q).encode(),headers={'Content-Type':'application/json'})).read()
    with wave.open(io.BytesIO(w)) as f: return f.readframes(f.getnframes())
SR=24000; sil=lambda s:b'\0\0'*int(SR*s)
def mp3(pcm,fn): subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','40k','../audio/'+fn],input=pcm,check=True)
C=json.load(open('clips36.json')); A,B=int(sys.argv[2]),int(sys.argv[3]); base=sys.argv[4]; OUT=sys.argv[5]
MAXD=38.0; idx={}; part=0; buf=bytearray(sil(.3))
def flush():
    global part,buf
    if len(buf)>SR: mp3(bytes(buf),'%s_%d.mp3'%(base,part))
    part+=1; buf=bytearray(sil(.3)); json.dump(idx,open(OUT,'w'),ensure_ascii=False)
for t in C['s'][A:B]:
    try: p=tts(t if isinstance(t,str) else t['t'],3,.9)
    except Exception as e: print('ERR',t,e,flush=True); continue
    if len(buf)/2/SR+len(p)/2/SR>MAXD: flush()
    idx[t]=['%s_%d.mp3'%(base,part),len(buf)/2/SR,len(p)/2/SR]; buf+=p+sil(.3)
flush(); print('DONE',len(idx),flush=True)
