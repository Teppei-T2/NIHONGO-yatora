# 足りない音声だけを作る（dump36.js の clips36.json から）。単語→w<番号>_*.mp3、文→s<番号>_*.mp3 だけ（長文・聴解は synth36rl.py）。VOICEVOX を 127.0.0.1:50021 で起動しておく
from flow import flow_query
import json, urllib.request, urllib.parse, wave, io, subprocess
H='http://127.0.0.1:50021'; VO={'N':30,'F':2,'M':11,'W':8}
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def tts(text,spk,speed=1.0):
    q,_=flow_query(H,text,spk)  # v5.34: 分かち書きの スペースで 音声が 切れないように（flow.py）
    q['speedScale']=speed;q['outputSamplingRate']=24000;q['prePhonemeLength']=0.05;q['postPhonemeLength']=0.1
    w=op.open(urllib.request.Request(H+'/synthesis?speaker=%d'%spk,data=json.dumps(q).encode(),headers={'Content-Type':'application/json'})).read()
    with wave.open(io.BytesIO(w)) as f: return f.readframes(f.getnframes())
SR=24000; sil=lambda s:b'\0\0'*int(SR*s)
def mp3(pcm,fn): subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','40k','../audio/'+fn],input=pcm,check=True)
C=json.load(open('clips36.json')); idx=json.load(open('../audio/index.json'))
MAXD=38.0  # 1ファイル約40秒まで（iPhoneのメモリ対策）
import sys
TAG=sys.argv[1]
for cat,base,speed in (('w','w'+TAG,.85),('s','s'+TAG,.9)):
    part=0; buf=bytearray(sil(.3))
    def flush():
        global part,buf
        if len(buf)>SR: mp3(bytes(buf),'%s_%d.mp3'%(base,part))
        part+=1; buf=bytearray(sil(.3))
    for t in C[cat]:
        try: p=tts(t if isinstance(t,str) else t['t'],3,speed)
        except Exception as e: print('ERR',t,e,flush=True); continue
        if len(buf)/2/SR+len(p)/2/SR>MAXD: flush()
        idx[t]=['%s_%d.mp3'%(base,part),len(buf)/2/SR,len(p)/2/SR]; buf+=p+sil(.3)
    flush()
    json.dump(idx,open('../audio/index.json','w'),ensure_ascii=False)
