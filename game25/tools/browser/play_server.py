# 初見の遊び手（別のエージェント）用の操作窓口。ブラウザを開いたまま、play.py からの命令を受ける。
# 時間は「wait」の間だけ進む（考えている間にゲームが進まないように）。ゲームの中身には触れない。
# 使い方: python play_server.py [port] [--save=保存ファイル]  （終わるときは play.py quit）
import json, sys, time, pathlib, os
from http.server import HTTPServer, BaseHTTPRequestHandler
from drv import Drv, OUT

PORT = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 8791
LOG = OUT / 'play_log.txt'
SHOTS = OUT / 'play'
SHOTS.mkdir(parents=True, exist_ok=True)

d = Drv(1280, 720, query='')
d.js('() => localStorage.clear()')
d.pg.reload()
d.pg.wait_for_function('window.RF3 && window.RF3.R.ready', timeout=30000)
d.js('() => RF3.hold(true)')
n_shot = [0]
t_wait = [0.0]
logf = open(LOG, 'a', encoding='utf-8')


def game_info():
    try:
        return d.js('() => { const S = RF3.G.S; return RF3.G.mode + " day " + Math.round(S.t) + " pop " + S.pop + " rank " + S.rank + " castle " + S.castle.stage + " speed " + RF3.G.speed; }')
    except Exception as e:
        return 'n/a'


VISIBLE = """() => {
  const out = [];
  const vis = (el) => el && el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > 0.05;
  const add = (name, sel) => { const el = document.querySelector(sel); if (vis(el)) { const t = el.innerText.trim(); if (t) out.push('[' + name + '] ' + t.replace(/\\n+/g, ' / ')); } };
  add('タイトル', '#title'); add('上の帯', '#top'); add('右の枠', '#dreams'); add('左の札', '#panel'); add('下の札', '#build');
  add('お知らせ', '#toasts'); add('見出し', '#banner'); add('手引き', '#coach'); add('吹き出し', '#tip'); add('窓', '#modal');
  const labels = [...document.querySelectorAll('#labels .lbl')].filter(vis).map(l => { const r = l.getBoundingClientRect(); return l.innerText.trim().replace(/\\n+/g, ' ') + ' @(' + Math.round(r.left + r.width / 2) + ',' + Math.round(r.top + r.height / 2) + ')'; }).filter(t => t[0] !== ' ');
  if (labels.length) out.push('[地図の上の札] ' + labels.join(' | '));
  return out.join('\\n');
}"""


def run(cmd):
    a = cmd.split()
    op = a[0]
    if op == 'shot':
        n_shot[0] += 1
        p = SHOTS / ('%03d.png' % n_shot[0])
        d.pg.screenshot(path=str(p))
        return str(p)
    if op == 'text':
        return d.js(VISIBLE)
    if op in ('click', 'rclick', 'dblclick'):
        x, y = float(a[1]), float(a[2])
        d.pg.mouse.move(x, y)
        d.wait(0.05)
        if op == 'dblclick':
            d.pg.mouse.dblclick(x, y)
        else:
            b = 'right' if op == 'rclick' else 'left'
            d.pg.mouse.down(button=b); d.wait(0.05); d.pg.mouse.up(button=b)
        d.wait(0.35)
        return 'ok'
    if op == 'move':
        d.pg.mouse.move(float(a[1]), float(a[2]), steps=4)
        d.wait(0.35)
        return 'ok'
    if op == 'drag':
        x1, y1, x2, y2 = map(float, a[1:5])
        b = 'right' if len(a) > 5 and a[5] == 'right' else 'left'
        d.pg.mouse.move(x1, y1)
        d.pg.mouse.down(button=b)
        d.pg.mouse.move(x2, y2, steps=14)
        d.pg.mouse.up(button=b)
        d.wait(0.5)
        return 'ok'
    if op == 'wheel':
        x, y, dy = float(a[1]), float(a[2]), float(a[3])
        d.pg.mouse.move(x, y)
        steps = max(1, int(abs(dy) // 100))
        for _ in range(steps):
            d.pg.mouse.wheel(0, 100 if dy > 0 else -100)
            d.wait(0.05)
        d.wait(0.5)
        return 'ok'
    if op == 'key':
        k = a[1]
        if len(a) > 2:
            d.pg.keyboard.down(k); d.wait(float(a[2])); d.pg.keyboard.up(k)
        else:
            d.pg.keyboard.press(k)
        d.wait(0.35)
        return 'ok'
    if op == 'wait':
        sec = min(60.0, float(a[1]))
        d.js('() => RF3.hold(false)')
        d.wait(sec)
        d.js('() => RF3.hold(true)')
        t_wait[0] += sec
        return 'ok（%.0f秒すすめた）' % sec
    if op == 'quit':
        return 'bye'
    return '知らない命令: ' + op


class H(BaseHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0))
        cmd = self.rfile.read(n).decode('utf-8').strip()
        try:
            res = run(cmd)
        except Exception as e:
            res = 'エラー: ' + str(e)[:300]
        errs = d.errors[:]
        d.errors.clear()
        logf.write('%s\t%s\t%s\twait=%.0f\t%s\n' % (time.strftime('%H:%M:%S'), cmd, game_info(), t_wait[0], (' ERR ' + ' | '.join(errs)) if errs else ''))
        logf.flush()
        body = (res + ('\n(画面のエラー: ' + ' | '.join(errs)[:500] + ')' if errs else '')).encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.end_headers()
        self.wfile.write(body)
        if cmd.startswith('quit'):
            import threading
            threading.Thread(target=self.server.shutdown).start()

    def log_message(self, *a):
        pass


print('ready on', PORT, flush=True)
HTTPServer(('127.0.0.1', PORT), H).serve_forever()
d.close()
