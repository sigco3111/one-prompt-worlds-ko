# 5 本リール試作の撮影と実寸の書き出し（研究用）
#   python beyond3/research/phase2b/proto/shoot.py
# 出力：proto/shots/*.png と proto/measure.json
import json, os, pathlib
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
URL = (HERE / 'reel5.html').as_uri()
OUT = HERE / 'shots'
DEVICES = [
    ('android360', 360, 740, 24, 0),
    ('se375', 375, 667, 20, 0),
    ('mini375', 375, 812, 44, 34),
    ('i14_390', 390, 844, 47, 34),
]
CASES = [(4, 'cur'), (5, 'cur'), (5, 'adj')]

def main():
    os.makedirs(OUT, exist_ok=True)
    rows = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge', headless=True)
        for name, w, h, st, sb in DEVICES:
            ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True)
            page = ctx.new_page()
            errs = []
            page.on('pageerror', lambda e: errs.append(str(e)))
            for n, mode in CASES:
                page.goto(URL + f'?n={n}&mode={mode}&st={st}&sb={sb}')
                page.wait_for_timeout(150)
                m = page.evaluate('window.MEASURE')
                m['device'] = name
                rows.append(m)
                page.screenshot(path=str(OUT / f'{name}_n{n}_{mode}.png'))
            for n in (4, 5):
                page.goto(URL + f'?n={n}&shop=1&st={st}&sb={sb}')
                page.wait_for_timeout(150)
                m = page.evaluate('window.MEASURE'); m['device'] = name; rows.append(m)
                page.screenshot(path=str(OUT / f'{name}_shop_n{n}.png'))
            if errs:
                print(name, 'エラー', errs)
            ctx.close()
        # PC（横長）は現行の配置計算がそのまま 5 本に対応できるかの確認だけ
        ctx = browser.new_context(viewport={'width': 1280, 'height': 720})
        page = ctx.new_page()
        for n in (4, 5):
            page.goto(URL + f'?n={n}&shop=1')
            page.wait_for_timeout(150)
            m = page.evaluate('window.MEASURE'); m['device'] = 'pc1280'; rows.append(m)
            page.screenshot(path=str(OUT / f'pc1280_shop_n{n}.png'))
        ctx.close()
        browser.close()
    json.dump(rows, open(HERE / 'measure.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for r in rows:
        print(r)

if __name__ == '__main__':
    main()
