# Fluent Emoji (MIT, Microsoft) の 3D 画像を取ってきて img/<コード>.webp (256px) にする
# 使い方: python3 tools/fetch_fluent.py <fluentui-emoji のクローン> "フォルダ名" ...  → 標準出力に "フォルダ名\tコード"
import sys, os, json, subprocess, urllib.request, io
from PIL import Image
repo = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), '..', 'img')
for name in sys.argv[2:]:
    meta = json.loads(subprocess.check_output(['git', '-C', repo, 'show', f'HEAD:assets/{name}/metadata.json']))
    code = meta['unicode'].replace(' ', '-')
    files = subprocess.check_output(['git', '-C', repo, 'ls-tree', '-r', '--name-only', 'HEAD', f'assets/{name}/']).decode().split('\n')
    pngs = [f for f in files if f.endswith('.png') and '/3D/' in f]
    pick = next((f for f in pngs if '/Default/' in f), None) or next((f for f in pngs if '/3D/' in f and f.count('/') == 3), None) or pngs[0]
    dst = os.path.join(out, code + '.webp')
    if not os.path.exists(dst):
        url = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/' + urllib.parse.quote(pick)
        data = urllib.request.urlopen(url, timeout=60).read()
        Image.open(io.BytesIO(data)).convert('RGBA').resize((256, 256), Image.LANCZOS).save(dst, 'WEBP', quality=86)
    print(f'{name}\t{code}', flush=True)
