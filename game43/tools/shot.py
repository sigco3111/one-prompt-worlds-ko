# しおまち便 ― 画面確認用（Playwright・Edge ヘッドレス・file:// で開く）
#   python tools/shot.py 出力フォルダ 手順.json [--w 1280 --h 720]
# 手順：[{"js": "..."}, {"wait": ms}, {"shot": "名前"}, {"click": [x, y]}, {"rclick": [x, y]},
#        {"move": [x, y]}, {"key": "Space"}, {"wheel": [x, y, dy]}, {"log": "js式"}]
# 座標は 1280×720 のゲーム画面の座標（窓の大きさが違うときは自動で換算する）。
import sys, json, os, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/')
URL = 'file:///' + HERE.rsplit('/', 1)[0] + '/index.html'


def run(out, steps, w=1280, h=720, url=URL, fresh=True):
    os.makedirs(out, exist_ok=True)
    logs = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', headless=True)
        ctx = b.new_context(viewport={'width': w, 'height': h})
        pg = ctx.new_page()
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text))
        pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        pg.goto(url)
        if fresh:
            pg.evaluate('localStorage.clear()')
            pg.reload()
        pg.wait_for_timeout(1200)
        sc = min(w / 1280, h / 720)
        ox, oy = (w - 1280 * sc) / 2, (h - 720 * sc) / 2
        P = lambda x, y: (ox + x * sc, oy + y * sc)
        for st in steps:
            if 'js' in st:
                r = pg.evaluate(st['js'])
                if r is not None:
                    print('js>', json.dumps(r, ensure_ascii=False)[:600])
            elif 'log' in st:
                print('log>', json.dumps(pg.evaluate(st['log']), ensure_ascii=False)[:1500])
            elif 'wait' in st:
                pg.wait_for_timeout(st['wait'])
            elif 'shot' in st:
                pg.screenshot(path=out + '/' + st['shot'] + '.png')
                print('shot>', st['shot'])
            elif 'click' in st:
                x, y = P(*st['click'])
                pg.mouse.click(x, y)
            elif 'rclick' in st:
                x, y = P(*st['rclick'])
                pg.mouse.click(x, y, button='right')
            elif 'move' in st:
                x, y = P(*st['move'])
                pg.mouse.move(x, y, steps=4)
            elif 'down' in st:
                x, y = P(*st['down'])
                pg.mouse.move(x, y)
                pg.mouse.down()
            elif 'up' in st:
                pg.mouse.up()
            elif 'key' in st:
                pg.keyboard.press(st['key'])
            elif 'wheel' in st:
                x, y = P(st['wheel'][0], st['wheel'][1])
                pg.mouse.move(x, y)
                pg.mouse.wheel(0, st['wheel'][2])
            elif 'text' in st:
                print('text>', pg.inner_text(st['text'])[:800])
        b.close()
    errs = [l for l in logs if 'error' in l.lower()]
    print('--- console (%d, errors %d) ---' % (len(logs), len(errs)))
    for l in logs[:40]:
        print(l)
    return logs


if __name__ == '__main__':
    out = sys.argv[1]
    steps = json.load(open(sys.argv[2], encoding='utf-8'))
    w = int(sys.argv[sys.argv.index('--w') + 1]) if '--w' in sys.argv else 1280
    h = int(sys.argv[sys.argv.index('--h') + 1]) if '--h' in sys.argv else 720
    run(out, steps, w, h, fresh='--keep' not in sys.argv)
