# -*- coding: utf-8 -*-
"""タイトル → メニュー → 各モードの画面を実際のキー入力で通し、画面を撮る"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    ctx = br.new_context(viewport={'width': 1280, 'height': 720})
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('PAGE ' + str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto((ROOT / 'index.html').as_uri())
    pg.wait_for_timeout(2500)
    def shot(n): pg.wait_for_timeout(900); pg.screenshot(path=str(out / f'{n}.png')); print('shot', n)
    def key(k, w=250): pg.keyboard.press(k); pg.wait_for_timeout(w)
    shot('01_title')
    key('Enter'); shot('02_main')
    key('ArrowDown'); key('Enter', 1500); shot('03_select_versus')
    key('ArrowRight'); key('ArrowDown'); key('ArrowDown'); key('ArrowRight', 1200); shot('04_select_changed')
    key('Escape'); key('ArrowDown'); key('Enter', 1500); shot('05_map')
    key('Escape'); key('ArrowDown'); key('ArrowDown'); key('Enter'); shot('06_howto')
    key('Escape'); key('ArrowUp'); key('ArrowUp'); key('ArrowUp'); key('ArrowUp'); key('Enter', 1200); shot('07_select_arcade')
    key('Enter', 3000); shot('08_arcade_vs')
    pg.wait_for_timeout(2500); shot('09_arcade_fight')
    key('Escape'); shot('10_pause')
    key('ArrowDown'); key('Enter'); shot('11_movelist')
    print('\n'.join(errs[:20]))
    br.close()
