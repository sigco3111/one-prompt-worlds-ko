# -*- coding: utf-8 -*-
"""記録用の GIF と画面写真を作る：python tools/make_media.py"""
import pathlib, io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
MEDIA = ROOT / 'media'; MEDIA.mkdir(exist_ok=True)
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']

def gif(frames, path, ms):
    pal = [f.convert('P', palette=Image.ADAPTIVE, colors=128) for f in frames]
    pal[0].save(path, save_all=True, append_images=pal[1:], duration=ms, loop=0, optimize=True)
    print('saved', path, round(path.stat().st_size / 1024), 'KB')

with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True, args=ARGS)
    # 1) 技のアニメーション（プレビュー、横から）
    pg = br.new_page(viewport={'width': 400, 'height': 400})
    pg.goto((ROOT / 'preview.html').as_uri()); pg.wait_for_timeout(1200)
    frames = []
    for ch, mv in [('hibana', 'V'), ('garmund', 'H'), ('ishka', 'V'), ('rio', 'H')]:
        pg.evaluate(f"PV.hold(); PV.setChar('{ch}'); document.getElementById('ui').style.display='none'; document.getElementById('showHit').checked=false; if(document.getElementById('showDummy').checked) document.getElementById('showDummy').click(); PV.cam({{az:70,el:8,dist:4.6,tx:0,ty:0.95,tz:0.6}}); PV.setMove('{mv}');")
        ln = pg.evaluate(f"PV.F.moves['{mv}'].anim.len")
        f = 0.0
        while f <= ln:
            pg.evaluate(f"PV.frame({f}); PV.renderNow();")
            frames.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB').resize((300, 300)))
            f += 2
        for _ in range(6): frames.append(frames[-1])
    gif(frames, MEDIA / 'moves.gif', 66)
    pg.close()
    # 2) 試合（CPU どうし）
    pg = br.new_page(viewport={'width': 640, 'height': 360})
    pg.goto((ROOT / 'index.html').as_uri() + '?quick=1&cpu=1&lv=2&intro=0&shot=1&p1=hibana&p2=ishka&stage=bamboo')
    pg.wait_for_timeout(1800)
    pg.evaluate("""HNG.hold(); HNG.c.cam.stop(); HNG.c.cam.blend = 1; HNG.c.ais[0] = new HN.AI(HNG.c.battle.F[0], 2, {seed: 5}); HNG.step(30);""")
    frames = []
    for i in range(110):
        pg.evaluate("HNG.step(3)")
        frames.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB').resize((480, 270)))
    gif(frames, MEDIA / 'fight.gif', 50)
    pg.close()
    br.close()
