# まちかけら：画面を撮る（検証用）。
# 使い方: python tools/shot.py 出力フォルダ steps.json
#   steps.json: [{"js": "..."}, {"click": [x, y]}, {"clickjs": "MK31.cellScreen(16,12)"}, {"move": [x,y]},
#                {"key": "r"}, {"wait": 500}, {"shot": "name"}, {"rclick": [x,y]}]
# 環境変数 VW / VH で画面の大きさを変えられる（既定 1280x720）。
import json, os, sys, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri()


def run(outdir, steps, vw=1280, vh=720, url=URL, log=print):
    os.makedirs(outdir, exist_ok=True)
    with sync_playwright() as p:
        br = p.chromium.launch(channel='msedge', headless=True)
        ctx = br.new_context(viewport={'width': vw, 'height': vh})
        pg = ctx.new_page()
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url)
        pg.wait_for_timeout(400)
        for st in steps:
            if 'js' in st:
                r = pg.evaluate(st['js'])
                if r is not None and st.get('print', True):
                    log('js ->', json.dumps(r, ensure_ascii=False)[:600])
            elif 'click' in st:
                pg.mouse.click(st['click'][0], st['click'][1])
            elif 'rclick' in st:
                pg.mouse.click(st['rclick'][0], st['rclick'][1], button='right')
            elif 'clickjs' in st:
                pt = pg.evaluate(st['clickjs'])
                pg.mouse.move(pt['x'], pt['y'])
                pg.wait_for_timeout(60)
                pg.mouse.click(pt['x'], pt['y'])
            elif 'movejs' in st:
                pt = pg.evaluate(st['movejs'])
                pg.mouse.move(pt['x'], pt['y'], steps=4)
            elif 'move' in st:
                pg.mouse.move(st['move'][0], st['move'][1], steps=4)
            elif 'key' in st:
                pg.keyboard.press(st['key'])
            elif 'wait' in st:
                pg.wait_for_timeout(st['wait'])
            elif 'shot' in st:
                path = os.path.join(outdir, st['shot'] + '.png')
                pg.screenshot(path=path)
                log('shot', path)
        if errs:
            log('ERRORS:', errs[:10])
        br.close()
        return errs


if __name__ == '__main__':
    out = sys.argv[1]
    steps = json.load(open(sys.argv[2], encoding='utf-8'))
    vw = int(os.environ.get('VW', 1280)); vh = int(os.environ.get('VH', 720))
    run(out, steps, vw, vh)
