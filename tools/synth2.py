# 聴解（3人の声）と新しい問題の音声を追加で作る
import json, urllib.request, urllib.parse, wave, io, subprocess
H='http://127.0.0.1:50021'; VO={'N':30,'F':2,'M':11,'Z':3}
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def tts(text,spk,speed=1.0):
    q=json.loads(op.open(urllib.request.Request(H+'/audio_query?'+urllib.parse.urlencode({'text':text,'speaker':spk}),method='POST')).read())
    q['speedScale']=speed;q['outputSamplingRate']=24000;q['prePhonemeLength']=0.05;q['postPhonemeLength']=0.1
    w=op.open(urllib.request.Request(H+'/synthesis?speaker=%d'%spk,data=json.dumps(q).encode(),headers={'Content-Type':'application/json'})).read()
    with wave.open(io.BytesIO(w)) as f: return f.readframes(f.getnframes())
SR=24000; sil=lambda s:b'\0\0'*int(SR*s)
def mp3(pcm,fn): subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','40k','../audio/'+fn],input=pcm,check=True)
C=json.load(open('clips2.json')); idx=json.load(open('../audio/index.json'))
buf=bytearray(sil(.3))
def add(key,pcm):
    global buf; idx[key]=['x.mp3',len(buf)/2/SR,len(pcm)/2/SR]; buf+=pcm+sil(.3)
for t in C['x']:
    if t not in idx: add(t,tts(t,3,.9))
for n,w in ((1,'いち'),(2,'に'),(3,'さん')): add('NUM%d'%n,tts(w,30))
mp3(bytes(buf),'x.mp3'); print('x done',flush=True)
for it in C['L']:
    i=it['i']; pcm=bytearray()
    for sp,tx in it['lines']: pcm+=tts(tx,VO[sp],0.95 if sp!='N' else 1.0)+sil(.45)
    fn='l_%d.mp3'%i; mp3(bytes(pcm),fn); idx['L%d'%i]=[fn,0,len(pcm)/2/SR]
    if it['type'] in ('sokuji','hatsuwa'):
        first=it['lines'][-1][0]; resp=11 if first=='F' else 2
        if it['type']=='hatsuwa': resp=11
        for k,c in enumerate(it['ch']):
            p=tts(c,resp,0.95); f2='l_%dc%d.mp3'%(i,k); mp3(p,f2); idx['L%dc%d'%(i,k)]=[f2,0,len(p)/2/SR]
    print('L',i,flush=True)
json.dump(idx,open('../audio/index.json','w'),ensure_ascii=False); print('DONE',len(idx))
