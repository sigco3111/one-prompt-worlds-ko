# 画面の確かめ：node 側の手順（JSON）を Edge（ヘッドレス）で実行し、PNG を残す
# python tools/shot.py steps.json outdir [W H]
import json, sys, os, time, pathlib
from playwright.sync_api import sync_playwright
steps = json.load(open(sys.argv[1], encoding='utf-8'))
out = sys.argv[2]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
H = int(sys.argv[4]) if len(sys.argv) > 4 else 900
os.makedirs(out, exist_ok=True)
url = pathlib.Path(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')).resolve().as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    pg = b.new_page(viewport={'width': W, 'height': H})
    logs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text))
    pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
    pg.goto(url)
    pg.wait_for_function('window.__mm && document.getElementById("loading").classList.contains("hidden")', timeout=60000)
    for st in steps:
        if 'js' in st:
            r = pg.evaluate(st['js'])
            if r is not None: print('js ->', json.dumps(r, ensure_ascii=False)[:600])
        if 'wait' in st: pg.wait_for_timeout(st['wait'])
        if 'click' in st: pg.mouse.click(st['click'][0], st['click'][1], button=st.get('button', 'left'))
        if 'move' in st: pg.mouse.move(st['move'][0], st['move'][1])
        if 'key' in st: pg.keyboard.press(st['key'])
        if 'sel' in st: pg.click(st['sel'])
        if 'shot' in st:
            pg.screenshot(path=os.path.join(out, st['shot'] + '.png'))
            print('shot', st['shot'])
    for l in logs: print(l)
    b.close()
