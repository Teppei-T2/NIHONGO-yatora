# VOICEVOX（ずんだもん）で音声を作り、カテゴリごとに1つのmp3にまとめる（オーディオスプライト）
import json, urllib.request, urllib.parse, wave, io, subprocess, os, sys
H='http://127.0.0.1:50021'; SPK=3
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def tts(text, speed):
    q=json.loads(op.open(urllib.request.Request(H+'/audio_query?'+urllib.parse.urlencode({'text':text,'speaker':SPK}),method='POST')).read())
    q['speedScale']=speed; q['outputSamplingRate']=24000; q['prePhonemeLength']=0.05; q['postPhonemeLength']=0.1
    w=op.open(urllib.request.Request(H+'/synthesis?speaker=%d'%SPK,data=json.dumps(q).encode(),headers={'Content-Type':'application/json'})).read()
    with wave.open(io.BytesIO(w)) as f: return f.readframes(f.getnframes())
C=json.load(open('clips.json')); os.makedirs('../audio',exist_ok=True)
SR=24000; GAP=b'\0\0'*int(SR*0.3)
idx={}
for cat,speed in (('v',1.1),('w',0.85),('s',0.9),('r',0.9)):
    if cat=='r':
        for it in C['r']:
            pcm=tts(it['t'],speed); fn='r_%s.mp3'%it['k']
            subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','40k','../audio/'+fn],input=pcm,check=True)
            idx[it['k']]=[fn,0,len(pcm)/2/SR]; print(cat,it['k'],flush=True)
        continue
    buf=bytearray(GAP); n=0
    for it in C[cat]:
        try: pcm=tts(it['t'],speed)
        except Exception as e: print('ERR',it['t'],e,flush=True); continue
        idx[it['k']]=[cat+'.mp3',len(buf)/2/SR,len(pcm)/2/SR]; buf+=pcm+GAP; n+=1
        if n%25==0: print(cat,n,flush=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','40k','../audio/'+cat+'.mp3'],input=bytes(buf),check=True)
json.dump(idx,open('../audio/index.json','w'),ensure_ascii=False)
print('DONE',len(idx))
