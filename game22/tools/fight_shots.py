# -*- coding: utf-8 -*-
"""試合の場面を撮る：python tools/fight_shots.py OUTDIR [p1] [p2] [stage]"""
import sys, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
p1 = sys.argv[2] if len(sys.argv) > 2 else 'hibana'
p2 = sys.argv[3] if len(sys.argv) > 3 else 'hibana'
stage = sys.argv[4] if len(sys.argv) > 4 else 'fortress'
steps = json.loads(sys.argv[5]) if len(sys.argv) > 5 else None
url = (ROOT / 'index.html').as_uri() + f'?quick=1&cpu=0&intro=0&shot=1&p1={p1}&p2={p2}&stage={stage}'
DEF = [
  ['idle', 'HNG.step(70)'],
  ['H_contact', "(()=>{const N=HN.NOINPUT,a=Object.assign({},N,{pH:1,H:1,fwd:1});HNG.step(30,[Object.assign({},N,{fwd:1}),N]);HNG.step(1,[a,N]);HNG.step(13,[N,N]);})()"],
  ['V_windup', "(()=>{const N=HN.NOINPUT;HNG.step(40,[N,N]);HNG.step(1,[Object.assign({},N,{pV:1,V:1}),N]);HNG.step(7,[N,N]);})()"],
  ['V_contact', "HNG.step(8,[HN.NOINPUT,HN.NOINPUT])"],
]
with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 1280, 'height': 720})
    logs = []
    pg.on('console', lambda m: logs.append(m.text) if m.type in ('error',) else None)
    pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)))
    pg.goto(url); pg.wait_for_timeout(1500)
    pg.evaluate('HNG.hold(); HNG.c.cam.stop(); HNG.c.cam.blend = 1;')
    for name, js in (steps or DEF):
        pg.evaluate(js); pg.wait_for_timeout(250)
        pg.screenshot(path=str(out / f'{name}.png')); print('shot', name)
    print('\n'.join(logs[:20]))
    br.close()
