# -*- coding: utf-8 -*-
"""舞台ごとに試合の画面を撮る：python tools/stage_shots.py OUTDIR [stages...]"""
import sys, pathlib, io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
stages = sys.argv[2:] or ['fortress', 'bamboo', 'temple', 'harbor', 'summit']
pairs = [('hibana', 'garmund'), ('ishka', 'rio'), ('garmund', 'rio'), ('rio', 'hibana'), ('hibana', 'oboro')]
with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ims = []
    for i, st in enumerate(stages):
        a, b = pairs[i % len(pairs)]
        pg = br.new_page(viewport={'width': 1280, 'height': 720})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto((ROOT / 'index.html').as_uri() + f'?quick=1&cpu=0&intro=0&shot=1&p1={a}&p2={b}&stage={st}')
        pg.wait_for_timeout(1500)
        pg.evaluate("HNG.hold(); HNG.c.cam.stop(); HNG.c.cam.blend=1; HNG.step(60)")
        pg.wait_for_timeout(200)
        f = out / f'{st}.png'
        pg.screenshot(path=str(f)); print('shot', st, errs[:3])
        ims.append(Image.open(f).convert('RGB'))
        pg.close()
    W, H = ims[0].size
    cols = 2
    rows = (len(ims) + 1) // 2
    sheet = Image.new('RGB', (W * cols, H * rows))
    for i, im in enumerate(ims): sheet.paste(im, ((i % cols) * W, (i // cols) * H))
    sheet.resize((W * cols // 2, H * rows // 2)).save(out / 'sheet.png')
    br.close()
