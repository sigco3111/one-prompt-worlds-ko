# -*- coding: utf-8 -*-
"""
画面の撮影（Playwright・ヘッドレス Edge）
  python tools/shot.py --page preview.html --out a.png --js "PV.setMove('H')" --js "PV.frame(12)" --wait 300
  複数枚：--seq "JS1|out1.png" --seq "JS2|out2.png"
"""
import argparse, os, sys, time, json, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--page', default='preview.html')
    ap.add_argument('--query', default='')
    ap.add_argument('--out', default=None)
    ap.add_argument('--js', action='append', default=[])
    ap.add_argument('--seq', action='append', default=[])
    ap.add_argument('--wait', type=int, default=400)
    ap.add_argument('--size', default='1280x720')
    ap.add_argument('--console', action='store_true')
    ap.add_argument('--eval', default=None, help='最後に評価して結果を表示')
    a = ap.parse_args()
    w, h = map(int, a.size.split('x'))
    url = (ROOT / a.page).as_uri() + (('?' + a.query) if a.query else '')
    with sync_playwright() as p:
        br = p.chromium.launch(channel='msedge', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = br.new_page(viewport={'width': w, 'height': h})
        logs = []
        pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}'))
        pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
        pg.goto(url)
        pg.wait_for_timeout(a.wait)
        for j in a.js:
            pg.evaluate(j)
            pg.wait_for_timeout(60)
        if a.out:
            pg.wait_for_timeout(a.wait)
            pg.screenshot(path=a.out)
            print('saved', a.out)
        for s in a.seq:
            js, out = s.rsplit('|', 1)
            pg.evaluate(js)
            pg.wait_for_timeout(a.wait)
            pg.screenshot(path=out)
            print('saved', out)
        if a.eval:
            print(json.dumps(pg.evaluate(a.eval), ensure_ascii=False, indent=1)[:4000])
        if a.console or any('error' in l for l in logs):
            print('\n'.join(logs[:60]))
        br.close()

if __name__ == '__main__':
    main()
