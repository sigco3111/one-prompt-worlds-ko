# しおまち便 ― ギャラリー用サムネイル（1280×720 と 640×360 の WebP）を作る
#   python tools/thumb.py
# タイトル画面からボタンと注意書きを隠して撮り、game43/thumbs/ に保存する（assets/ には置かない）。
import os, io
from playwright.sync_api import sync_playwright
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/')
ROOT = HERE.rsplit('/', 1)[0]
OUT = ROOT + '/thumbs'
os.makedirs(OUT, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    pg = b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=2)
    pg.goto('file:///' + ROOT + '/index.html')
    pg.evaluate('localStorage.clear()')
    pg.reload()
    pg.wait_for_timeout(2500)
    pg.add_style_tag(content='#title .menu, #title .foot { display: none !important; }')
    pg.wait_for_timeout(600)
    png = pg.screenshot()
    b.close()
im = Image.open(io.BytesIO(png)).convert('RGB')
im.resize((1280, 720), Image.LANCZOS).save(OUT + '/game43.webp', 'WEBP', quality=86, method=6)
im.resize((640, 360), Image.LANCZOS).save(OUT + '/game43-640.webp', 'WEBP', quality=86, method=6)
for f in ['game43.webp', 'game43-640.webp']:
    print(f, Image.open(OUT + '/' + f).size, os.path.getsize(OUT + '/' + f), 'bytes')
