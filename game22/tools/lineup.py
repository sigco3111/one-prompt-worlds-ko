# -*- coding: utf-8 -*-
"""全員を並べて撮る：python tools/lineup.py OUT.png [az] [el]"""
import sys, pathlib, io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
out = sys.argv[1]; az = sys.argv[2] if len(sys.argv) > 2 else '25'; el = sys.argv[3] if len(sys.argv) > 3 else '6'
dist = sys.argv[4] if len(sys.argv) > 4 else '4.3'; ty = sys.argv[5] if len(sys.argv) > 5 else '1.0'
with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 560, 'height': 760})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((ROOT / 'preview.html').as_uri()); pg.wait_for_timeout(1200)
    ids = pg.evaluate("Object.keys(HN.CHARS)")
    ims = []
    for cid in ids:
        pg.evaluate(f"PV.hold(); PV.setChar('{cid}'); document.getElementById('ui').style.display='none'; document.getElementById('showHit').checked=false; if(document.getElementById('showDummy').checked) document.getElementById('showDummy').click(); PV.cam({{az:{az},el:{el},dist:{dist},tx:0,ty:{ty},tz:0.15}}); PV.renderNow();")
        pg.wait_for_timeout(300)
        ims.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
    W, H = ims[0].size
    sheet = Image.new('RGB', (W * len(ims), H))
    for i, im in enumerate(ims): sheet.paste(im, (i * W, 0))
    sheet.save(out); print('saved', out, ids, errs[:5])
    br.close()
