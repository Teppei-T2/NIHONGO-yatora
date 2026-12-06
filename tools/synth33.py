# 足りない音声だけを作る（dump33.js の clips33.json から）。単語→w<番号>_*.mp3、文→s<番号>_*.mp3、聴解→l_*.mp3、長文→r_R*.mp3。VOICEVOX を 127.0.0.1:50021 で起動しておく
import json, urllib.request, urllib.parse, wave, io, subprocess
H='http://127.0.0.1:50021'; VO={'N':30,'F':2,'M':11,'W':8}
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def tts(text,spk,speed=1.0):
    q=json.loads(op.open(urllib.request.Request(H+'/audio_query?'+urllib.parse.urlencode({'text':text,'speaker':spk}),method='POST')).read())
    q['speedScale']=speed;q['outputSamplingRate']=24000;q['prePhonemeLength']=0.05;q['postPhonemeLength']=0.1
    w=op.open(urllib.request.Request(H+'/synthesis?speaker=%d'%spk,data=json.dumps(q).encode(),headers={'Content-Type':'application/json'})).read()
    with wave.open(io.BytesIO(w)) as f: return f.readframes(f.getnframes())
SR=24000; sil=lambda s:b'\0\0'*int(SR*s)
def mp3(pcm,fn): subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','40k','../audio/'+fn],input=pcm,check=True)
C=json.load(open('clips33.json')); idx=json.load(open('../audio/index.json'))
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
for r in C['R']:
    p=tts(r['t'],3,.9); fn='r_%s.mp3'%r['k']; mp3(p,fn); idx[r['k']]=[fn,0,len(p)/2/SR]; print(r['k'],flush=True)
for it in C['L']:
    i=it['i']; pcm=bytearray()
    for sp,tx in it['lines']: pcm+=tts(tx,VO[sp],0.95 if sp!='N' else 1.0)+sil(.45)
    fn='l_%d.mp3'%i; mp3(bytes(pcm),fn); idx['L%d'%i]=[fn,0,len(pcm)/2/SR]
    if it['type'] in ('sokuji','hatsuwa'):
        resp=11 if (it['lines'][-1][0]=='F' or it['type']=='hatsuwa') else 2
        for k,c in enumerate(it['ch']):
            p=tts(c,resp,0.95); f2='l_%dc%d.mp3'%(i,k); mp3(p,f2); idx['L%dc%d'%(i,k)]=[f2,0,len(p)/2/SR]
    print('L',i,flush=True)
json.dump(idx,open('../audio/index.json','w'),ensure_ascii=False); print('DONE',len(idx))
