# 初見の遊び手（別のエージェント）用の操作窓口。ブラウザを開いたまま、play.py からの命令を受ける。
# 時間は「wait」の間だけ進む（考えている間にゲームが進まないように）。ゲームの中身には触れない。
# 使い方: python play_server.py [port]   （終わるときは play.py quit）
import json, sys, time, pathlib, os
from http.server import HTTPServer, BaseHTTPRequestHandler
from drv import Drv, OUT

PORT = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 8792
TAG = os.environ.get('RF4_TAG', 'play')
LOG = OUT / (TAG + '_log.txt')
SHOTS = pathlib.Path(os.environ.get('RF4_SHOTS', str(OUT / TAG)))
SHOTS.mkdir(parents=True, exist_ok=True)

d = Drv(1280, 720, query='')
d.js('() => RF4.dbg.hold(true)')
n_shot = [0]
t_wait = [0.0]
logf = open(LOG, 'a', encoding='utf-8')


def frame():
    # 時を進めずに1コマ描く（hold 中でも画面を最新にする）
    d.js('() => RF4.dbg.run(1, 0.0001)')


def game_info():
    try:
        return d.js('''() => { const S = RF4.dbg.S; if (!S) return "title"; const Sim = RF4.Sim;
          return "day " + S.day + " L" + S.c.rievel.L + " gold " + Math.round(S.f.player.gold) + " routes " + Sim.routesOf(S, "player").length + " sphere " + Sim.sphere(S, "player").length + " march " + Sim.sphere(S, "march").length + " troops " + Math.round(Sim.troopsOf(S, "player")) + " phase " + S.phase + " speed " + RF4.dbg.Game.speed + " tut " + S.tut; }''')
    except Exception as e:
        return 'n/a'


VISIBLE = """() => {
  const out = [];
  const vis = (el) => el && el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden';
  const add = (name, sel, max) => { const el = document.querySelector(sel); if (vis(el)) { let t = el.innerText.trim(); if (max) t = t.slice(0, max); if (t) out.push('[' + name + '] ' + t.replace(/\\n+/g, ' / ')); } };
  add('タイトル', '#title'); add('結末', '#ending'); add('上の帯', '#topinfo'); add('勢力圏', '#race'); add('道しるべ', '#goals'); add('使者', '#reqs'); add('便り(新しい順)', '#news', 600);
  add('左の札', '#panel'); add('お知らせ', '#toasts'); add('行き先えらび', '#tbanner'); add('案内', '#coach'); add('吹き出し', '#tip'); add('小窓', '#modal'); add('出来事の札', '#card');
  if (RF4.dbg.S && !vis(document.querySelector('#title'))) {
    const S = RF4.dbg.S, D = RF4.data;
    const host = document.querySelector('#map').getBoundingClientRect();
    const cs = Object.keys(D.CITIES).map(c => { const [x, y] = RF4.dbg.cityScreen(c); const lab = RF4.View.V.cities[c].lab; const t = [...lab.querySelectorAll('text')].map(e => e.textContent).join(' '); const wants = [...lab.querySelectorAll('.want use')].map(u => D.GOODS[u.getAttribute('href').slice(3)].name); return (x > 0 && x < innerWidth && y > 52 && y < innerHeight) ? t + (wants.length ? '(赤い丸:' + wants.join('・') + ')' : '') + ' @(' + x + ',' + y + ')' : null; }).filter(Boolean);
    out.push('[地図の町] ' + cs.join(' | '));
    const us = S.armies.filter(a => !a.aid).map(a => { const p = RF4.dbg.armyScreen(a.id); return p ? D.FACTIONS[a.owner].short + 'の軍勢' + Math.round(a.troops) + ' @(' + p[0] + ',' + p[1] + ')' : null; }).filter(Boolean);
    if (us.length) out.push('[地図の軍勢] ' + us.join(' | '));
  }
  return out.join('\\n');
}"""


def run(cmd):
    a = cmd.split()
    op = a[0]
    if op == 'shot':
        frame()
        n_shot[0] += 1
        p = SHOTS / ('%03d.png' % n_shot[0])
        d.pg.screenshot(path=str(p))
        return str(p)
    if op == 'text':
        frame()
        return d.js(VISIBLE)
    if op in ('click', 'rclick'):
        x, y = float(a[1]), float(a[2])
        d.pg.mouse.move(x, y)
        d.wait(0.05)
        b = 'right' if op == 'rclick' else 'left'
        d.pg.mouse.down(button=b); d.wait(0.05); d.pg.mouse.up(button=b)
        d.wait(0.3)
        frame()
        return 'ok'
    if op == 'move':
        d.pg.mouse.move(float(a[1]), float(a[2]), steps=4)
        d.wait(0.3)
        frame()
        return 'ok'
    if op == 'drag':
        x1, y1, x2, y2 = map(float, a[1:5])
        d.pg.mouse.move(x1, y1)
        d.pg.mouse.down()
        d.pg.mouse.move(x2, y2, steps=14)
        d.pg.mouse.up()
        d.wait(0.3)
        frame()
        return 'ok'
    if op == 'wheel':
        x, y, dy = float(a[1]), float(a[2]), float(a[3])
        d.pg.mouse.move(x, y)
        steps = max(1, int(abs(dy) // 100))
        for _ in range(steps):
            d.pg.mouse.wheel(0, 100 if dy > 0 else -100)
            d.wait(0.05)
        d.wait(0.3)
        frame()
        return 'ok'
    if op == 'key':
        d.pg.keyboard.press(a[1])
        d.wait(0.3)
        frame()
        return 'ok'
    if op == 'drag_range':
        # 横長のつまみ（range）を x1→x2 へ動かす
        x1, y1, x2 = map(float, a[1:4])
        d.pg.mouse.move(x1, y1); d.pg.mouse.down(); d.pg.mouse.move(x2, y1, steps=8); d.pg.mouse.up()
        d.wait(0.3); frame()
        return 'ok'
    if op == 'wait':
        sec = min(60.0, float(a[1]))
        d.js('() => RF4.dbg.hold(false)')
        d.wait(sec)
        d.js('() => RF4.dbg.hold(true)')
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
        try:
            gerr = d.js('() => { const e = RF4.dbg.errors(); window.__rf4err = []; return e; }') or []
        except Exception:
            gerr = []
        errs += ['GAME ' + e[:200] for e in gerr]
        logf.write('%s\t%s\t%s\twait=%.0f\t%s\n' % (time.strftime('%H:%M:%S'), cmd, game_info(), t_wait[0], (' ERR ' + ' | '.join(errs)) if errs else ''))
        logf.flush()
        body = (str(res) + ('\n(画面のエラー: ' + ' | '.join(errs)[:500] + ')' if errs else '')).encode('utf-8')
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
