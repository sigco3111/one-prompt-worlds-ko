# 初見の遊び手（別のエージェント）用の操作窓口。ブラウザ（Edge ヘッドレス）を開いたまま、play.py からの命令を受ける。
# 遊び手に渡すのは、画面写真・画面に見えている文字・地図に描かれた都市と軍勢の位置だけ。ゲームの中身には触れない。
# 使い方: python tools/browser/play_server.py [port] [出力フォルダ]   （終わるときは play.py quit）
import json, sys, time, pathlib, os
from http.server import HTTPServer, BaseHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
URL = ROOT.joinpath('index.html').as_uri()
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8793
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'tools' / 'out' / 'play'
OUT.mkdir(parents=True, exist_ok=True)
LOG = open(OUT / 'log.txt', 'a', encoding='utf-8')

pw = sync_playwright().start()
br = pw.chromium.launch(channel='msedge', headless=True)
ctx = br.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
pg = ctx.new_page()
errors = []
pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
pg.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
pg.goto(URL)
pg.evaluate('localStorage.clear()')
pg.goto(URL)
pg.wait_for_function('document.getElementById("loading").classList.contains("hidden")', timeout=90000)
n_shot = [0]

VISIBLE = """() => {
  const out = [];
  const vis = el => el && !el.classList.contains('hidden') && el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden';
  const add = (name, sel, max) => { const el = document.querySelector(sel); if (vis(el)) { let t = el.innerText.trim(); if (max) t = t.slice(0, max); if (t) out.push('[' + name + '] ' + t.replace(/\\n+/g, ' / ')); } };
  add('タイトル画面', '#title'); add('上の帯', '#top'); add('右の札', '#side', 1500); add('左下の案内', '#hints'); add('下の帯', '#modebar'); add('右下', '#endbar');
  add('帳面', '#sheet', 2500); add('小窓', '#dlg', 2000); add('お知らせ', '#toast'); add('吹き出し', '#tip');
  const G = window.__mm && __mm.G, R = window.__mm && __mm.R;
  if (G && G.S && __mm.phase() === 'play' && R.hits) {
    const S = G.S, D = __mm.MM.DATA, FD = __mm.Sim.FD;
    const cs = [], as = [], seen = new Set();
    for (const h of R.hits) {
      if (h.x < 0 || h.y < 52 || h.x > innerWidth || h.y > innerHeight) continue;
      const k = h.type + h.id; if (seen.has(k)) continue; seen.add(k);
      if (h.type === 'city') { const o = S.cities[h.id].o; cs.push(D.cities[h.id].n + '(' + (o === 'free' ? '独立' : FD[o].n) + ') @(' + Math.round(h.x) + ',' + Math.round(h.y) + ')'); }
      if (h.type === 'army') { const a = S.armies.find(x => x.id === h.id); if (a) { let k = 0; for (const u in a.u) k += a.u[u]; as.push(FD[a.f].n + 'の軍勢 ' + (k >= 10 ? (k / 10).toFixed(1) + '万' : k.toFixed(1) + '千') + ' @(' + Math.round(h.x) + ',' + Math.round(h.y) + ')'); } }
    }
    if (cs.length) out.push('[地図の都市] ' + cs.slice(0, 40).join(' | '));
    if (as.length) out.push('[地図の軍勢] ' + as.slice(0, 30).join(' | '));
  }
  return out.join('\\n');
}"""


def info():
    try:
        return pg.evaluate("""() => { const G = window.__mm && __mm.G; if (!G || !G.S || __mm.phase() !== 'play') return 'phase ' + (window.__mm ? __mm.phase() : '?');
          const S = G.S, F = S.fac[S.player]; return 'turn ' + S.turn + ' ' + S.player + ' cities ' + S.cities.filter(c => c.o === S.player).length + ' gold ' + Math.round(F.gold) + ' title ' + F.title + ' armies ' + S.armies.filter(a => a.f === S.player).length + ' over ' + !!S.over; }""")
    except Exception as e:
        return 'n/a'


def run(cmd):
    a = cmd.split()
    op = a[0]
    if op == 'shot':
        pg.wait_for_timeout(120)
        n_shot[0] += 1
        p = OUT / ('%03d.png' % n_shot[0])
        pg.screenshot(path=str(p))
        return str(p)
    if op == 'text':
        return pg.evaluate(VISIBLE)
    if op in ('click', 'rclick'):
        x, y = float(a[1]), float(a[2])
        pg.mouse.move(x, y)
        pg.wait_for_timeout(60)
        b = 'right' if op == 'rclick' else 'left'
        pg.mouse.down(button=b); pg.wait_for_timeout(50); pg.mouse.up(button=b)
        pg.wait_for_timeout(350)
        return 'ok'
    if op == 'move':
        pg.mouse.move(float(a[1]), float(a[2]), steps=4)
        pg.wait_for_timeout(300)
        return 'ok'
    if op == 'drag':
        x1, y1, x2, y2 = map(float, a[1:5])
        pg.mouse.move(x1, y1); pg.mouse.down(); pg.mouse.move(x2, y2, steps=12); pg.mouse.up()
        pg.wait_for_timeout(300)
        return 'ok'
    if op == 'wheel':
        x, y, dy = float(a[1]), float(a[2]), float(a[3])
        pg.mouse.move(x, y); pg.mouse.wheel(0, dy)
        pg.wait_for_timeout(500)
        return 'ok'
    if op == 'key':
        pg.keyboard.press(a[1])
        pg.wait_for_timeout(300)
        return 'ok'
    if op == 'wait':
        pg.wait_for_timeout(int(float(a[1]) * 1000))
        return 'ok'
    if op == 'errors':
        return '\n'.join(errors) or 'none'
    return 'unknown command'


class H(BaseHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0))
        cmd = self.rfile.read(n).decode('utf-8').strip()
        if cmd == 'quit':
            self.send_response(200); self.end_headers(); self.wfile.write(b'bye')
            LOG.write('%s quit | %s\n' % (time.strftime('%H:%M:%S'), info())); LOG.flush()
            os._exit(0)
        try:
            res = run(cmd)
        except Exception as e:
            res = 'error: ' + str(e).splitlines()[0]
        LOG.write('%s %s | %s\n' % (time.strftime('%H:%M:%S'), cmd, info())); LOG.flush()
        self.send_response(200); self.send_header('Content-Type', 'text/plain; charset=utf-8'); self.end_headers()
        self.wfile.write(str(res).encode('utf-8'))

    def log_message(self, *a):
        pass


print('ready on', PORT, flush=True)
HTTPServer(('127.0.0.1', PORT), H).serve_forever()
