# 初見確認用：画面と通常入力だけで遊ぶためのブラウザ常駐サーバー
# 使い方: python tools/blind_server.py --port 8731 --out <スクリーンショットの保存先>
#   操作は tools/blind_cmd.py から送る（クリック・キー・待つ・撮影だけ。ゲーム内部には触れない）
import argparse, json, os, time, pathlib
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--port', type=int, default=8731)
ap.add_argument('--out', required=True)
ap.add_argument('--vw', type=int, default=1280)
ap.add_argument('--vh', type=int, default=720)
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri()

pw = sync_playwright().start()
br = pw.chromium.launch(channel='msedge', headless=True)
ctx = br.new_context(viewport={'width': args.vw, 'height': args.vh})
page = ctx.new_page()
errors = []
page.on('pageerror', lambda e: errors.append(str(e)))
page.goto(URL)
page.evaluate('localStorage.clear()')
page.reload()
page.wait_for_timeout(800)
count = [0]
log = open(os.path.join(args.out, 'actions.log'), 'a', encoding='utf-8')
t0 = time.time()


def shot(tag):
    count[0] += 1
    p = os.path.join(args.out, '%03d_%s.png' % (count[0], tag))
    page.screenshot(path=p)
    return p


def run(q):
    c = q.get('c', [''])[0]
    x = float(q.get('x', ['0'])[0]); y = float(q.get('y', ['0'])[0])
    if c == 'click':
        page.mouse.move(x, y); page.wait_for_timeout(60); page.mouse.click(x, y)
    elif c == 'rclick':
        page.mouse.move(x, y); page.mouse.click(x, y, button='right')
    elif c == 'move':
        page.mouse.move(x, y, steps=4)
    elif c == 'drag':
        x2 = float(q.get('x2', ['0'])[0]); y2 = float(q.get('y2', ['0'])[0])
        page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x2, y2, steps=10); page.mouse.up()
    elif c == 'wheel':
        page.mouse.move(x, y); page.mouse.wheel(0, float(q.get('dy', ['100'])[0]))
    elif c == 'key':
        page.keyboard.press(q.get('k', ['Escape'])[0])
    elif c == 'wait':
        page.wait_for_timeout(min(20000, int(float(q.get('ms', ['1000'])[0]))))
    elif c == 'shot':
        pass
    else:
        return {'error': 'unknown command'}
    page.wait_for_timeout(int(float(q.get('after', ['350'])[0])))
    p = shot(c)
    log.write('%.1f %s %s -> %s\n' % (time.time() - t0, c, json.dumps({k: v[0] for k, v in q.items()}, ensure_ascii=False), os.path.basename(p)))
    log.flush()
    return {'shot': p, 'errors': errors[-3:], 't': round(time.time() - t0, 1)}


class H(BaseHTTPRequestHandler):
    def do_GET(self):
        q = parse_qs(urlparse(self.path).query)
        try:
            res = run(q)
        except Exception as e:
            res = {'error': str(e)}
        b = json.dumps(res, ensure_ascii=False).encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.end_headers()
        self.wfile.write(b)

    def log_message(self, *a):
        pass


print('ready', args.port, flush=True)
HTTPServer(('127.0.0.1', args.port), H).serve_forever()
