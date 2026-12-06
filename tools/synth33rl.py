# 長文・聴解の 音声だけを 別の エンジンで 作る（synth33.py と 同時に 動かす。あとで index.json に まぜる）。使い方: python3 synth33rl.py <出力json> <ポート> [作成ずみで使う長文キー,…]（とちゅうで止まっても 続きから 作れる）
# もとの 説明: 足りない音声だけを作る（dump33.js の clips33.json から）。単語→w<番号>_*.mp3、文→s<番号>_*.mp3、聴解→l_*.mp3、長文→r_R*.mp3。VOICEVOX を 127.0.0.1:50021 で起動しておく
import json, urllib.request, urllib.parse, wave, io, subprocess
import sys
H='http://127.0.0.1:'+(sys.argv[2] if len(sys.argv)>2 else '50021'); VO={'N':30,'F':2,'M':11,'W':8}
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def tts(text,spk,speed=1.0):
    q=json.loads(op.open(urllib.request.Request(H+'/audio_query?'+urllib.parse.urlencode({'text':text,'speaker':spk}),method='POST')).read())
    q['speedScale']=speed;q['outputSamplingRate']=24000;q['prePhonemeLength']=0.05;q['postPhonemeLength']=0.1
    w=op.open(urllib.request.Request(H+'/synthesis?speaker=%d'%spk,data=json.dumps(q).encode(),headers={'Content-Type':'application/json'})).read()
    with wave.open(io.BytesIO(w)) as f: return f.readframes(f.getnframes())
SR=24000; sil=lambda s:b'\0\0'*int(SR*s)
def mp3(pcm,fn): subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','40k','../audio/'+fn],input=pcm,check=True)
C=json.load(open('clips33.json')); idx=json.load(open('../audio/index.json'))
idx={}
OUT=sys.argv[1]
import os,re
if os.path.exists(OUT): idx=json.load(open(OUT))
def dur(fn): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','../audio/'+fn],capture_output=True,text=True).stdout)
def ttsl(text,spk,speed):
    # 長い文は 文ごとに 分けて つなぐ（エンジンの メモリ 不足を さける）
    if len(text)<=150: return tts(text,spk,speed)
    out=bytearray()
    for part in [x for x in re.split(r'(?<=[。！？\n])',text) if x.strip()]: out+=tts(part,spk,speed)
    return bytes(out)
RESUME=set(sys.argv[3].split(',')) if len(sys.argv)>3 else set()
for r in C['R']:
    fn='r_%s.mp3'%r['k']
    if r['k'] in idx: continue
    if r['k'] in RESUME: idx[r['k']]=[fn,0,dur(fn)]; print('keep',r['k'],flush=True); continue
    p=ttsl(r['t'],3,.9); fn='r_%s.mp3'%r['k']; mp3(p,fn); idx[r['k']]=[fn,0,len(p)/2/SR]; print(r['k'],flush=True)
json.dump(idx,open(OUT,'w'),ensure_ascii=False)
for it in C['L']:
    i=it['i']
    if 'L%d'%i in idx: continue
    pcm=bytearray()
    for sp,tx in it['lines']: pcm+=tts(tx,VO[sp],0.95 if sp!='N' else 1.0)+sil(.45)
    fn='l_%d.mp3'%i; mp3(bytes(pcm),fn); idx['L%d'%i]=[fn,0,len(pcm)/2/SR]
    if it['type'] in ('sokuji','hatsuwa'):
        resp=11 if (it['lines'][-1][0]=='F' or it['type']=='hatsuwa') else 2
        for k,c in enumerate(it['ch']):
            p=tts(c,resp,0.95); f2='l_%dc%d.mp3'%(i,k); mp3(p,f2); idx['L%dc%d'%(i,k)]=[f2,0,len(p)/2/SR]
    print('L',i,flush=True); json.dump(idx,open(OUT,'w'),ensure_ascii=False)
json.dump(idx,open(OUT,'w'),ensure_ascii=False); print('DONE',len(idx))
