# Fluent Emoji (MIT) の 3D 画像を クローンなしで取ってくる（raw.githubusercontent.com）。使い方: python3 tools/fetch_fluent_raw.py "Egg" "Eight oclock" ...  → img/<コード>.webp (256px)
# フォルダ名に ’ がある絵は ’ を消した名前で（例: Eight oclock）
import sys,os,json,urllib.request,urllib.parse,io,re
from PIL import Image
B='https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/'
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
for name in sys.argv[1:]:
    q=urllib.parse.quote(name)
    try: meta=json.loads(urllib.request.urlopen(B+q+'/metadata.json',timeout=30).read())
    except Exception as e: print('NOMETA',name,e);continue
    code=meta['unicode'].replace(' ','-')
    snake=re.sub(r'[^a-z0-9]+','_',name.lower()).strip('_')
    cands=[q+'/3D/'+urllib.parse.quote(name.lower().replace(' ','_').replace("'",''))+'_3d.png',q+'/3D/'+snake+'_3d.png',q+'/Default/3D/'+snake+'_3d_default.png']
    data=None
    for c in cands:
        try: data=urllib.request.urlopen(B+c,timeout=30).read();break
        except Exception: pass
    if not data: print('NOPNG',name,code);continue
    dst=os.path.join(out,code+'.webp')
    if not os.path.exists(dst): Image.open(io.BytesIO(data)).convert('RGBA').resize((256,256),Image.LANCZOS).save(dst,'WEBP',quality=86)
    print(name+'\t'+code,flush=True)
