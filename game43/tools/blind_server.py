# しおまち便 ― 目かくし試遊（ブラインドプレイ）用の操作サーバー
#   python tools/blind_server.py WORKDIR
# ゲームを開いたままにして、WORKDIR/cmd_N.json の操作（クリック・キーなど）を順に実行し、
# 実行後の画面を WORKDIR/shot_N.png に保存する。結果は WORKDIR/done_N.json。
# 操作は blind_cmd.py から送る。15 分なにも来なければ終わる。
import sys, json, os, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/')
URL = 'file:///' + HERE.rsplit('/', 1)[0] + '/index.html'
WD = sys.argv[1]
os.makedirs(WD, exist_ok=True)
KEYS = {'space': 'Space', 'enter': 'Enter', 'esc': 'Escape', 'escape': 'Escape', 'left': 'ArrowLeft', 'right': 'ArrowRight',
        'up': 'ArrowUp', 'down': 'ArrowDown', 'tab': 'Tab', 'backspace': 'Backspace'}


def run(pg, acts):
    for a in acts:
        if 'click' in a:
            x, y = a['click']; pg.mouse.move(x, y, steps=4); pg.wait_for_timeout(80); pg.mouse.click(x, y)
        elif 'move' in a:
            x, y = a['move']; pg.mouse.move(x, y, steps=6)
        elif 'drag' in a:
            x1, y1, x2, y2 = a['drag']; pg.mouse.move(x1, y1); pg.mouse.down(); pg.mouse.move(x2, y2, steps=12); pg.mouse.up()
        elif 'wheel' in a:
            x, y, dy = a['wheel']; pg.mouse.move(x, y); pg.mouse.wheel(0, dy)
        elif 'key' in a:
            k = a['key']; pg.keyboard.press(KEYS.get(k.lower(), k))
        elif 'wait' in a:
            pg.wait_for_timeout(min(15000, int(a['wait'])))
        pg.wait_for_timeout(120)


with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True, args=['--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    logs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
    pg.goto(URL)
    pg.evaluate('localStorage.clear()')
    pg.reload()
    pg.wait_for_timeout(1500)
    pg.screenshot(path=WD + '/shot_0.png')
    n, last = 1, time.time()
    while time.time() - last < 900:
        f = WD + '/cmd_%d.json' % n
        if not os.path.exists(f):
            time.sleep(0.1)
            continue
        time.sleep(0.05)
        try:
            acts = json.load(open(f, encoding='utf-8'))
        except Exception as e:
            time.sleep(0.2); acts = json.load(open(f, encoding='utf-8'))
        if any(a.get('quit') for a in acts):
            json.dump({'ok': True, 'quit': True}, open(WD + '/done_%d.json' % n, 'w', encoding='utf-8'))
            break
        err = None
        logs.clear()
        try:
            run(pg, acts)
            pg.wait_for_timeout(450)
            pg.screenshot(path=WD + '/shot_%d.png' % n)
        except Exception as e:
            err = str(e)
        json.dump({'ok': err is None, 'error': err, 'shot': WD + '/shot_%d.png' % n, 'console': logs[:10]},
                  open(WD + '/done_%d.json' % n, 'w', encoding='utf-8'), ensure_ascii=False)
        n += 1
        last = time.time()
    b.close()
