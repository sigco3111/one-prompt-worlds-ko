# 画面の重なりを測る：ボットで中盤まで進め、町の札を開いて、上の帯・左の札・下の札・右の望みの位置を調べる
# 使い方: python layout.py [--w=1280] [--h=720] [--days=300] [--seed=2]
import sys, json
from drv import Drv, ROOT

args = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
w, h = int(args.get('w', 1280)), int(args.get('h', 720))
seed, days = int(args.get('seed', 2)), float(args.get('days', 300))
d = Drv(w, h, query='nosave&seed=%d' % seed)
d.wait(1.0)
d.click_sel('#title [data-t="new"]')
d.wait(1.0)
d.pg.add_script_tag(path=str(ROOT / 'tools' / 'bot.js'))
print(d.js("""(days) => {
  const S = RF3.G.S; let last = -1;
  while (S.t < days) { const dd = Math.floor(S.t); if (dd !== last) { last = dd; BOT3.decide(S, 'smart'); } RF3.Sim.tick(S, 0.25); S.ev.length = 0; }
  RF3.syncReveal();
  return { t: Math.round(S.t), pop: S.pop, goods: Object.keys(S.ever).length, routes: S.routes.length };
}""", days))
RECTS = """() => {
  const r = (s) => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
  const p = document.querySelector('#panel');
  return { top: r('#top'), panel: r('#panel'), build: r('#build'), dreams: r('#dreams'), toasts: r('#toasts'), x: r('#panel .x'),
    panelScroll: p ? [p.scrollTop, p.scrollHeight, p.clientHeight] : null };
}"""
def overlap(a, b):
    return a and b and a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
d.js("() => { RF3.U.select({ kind: 'city', id: 'dormund' }); RF3.G.focus({ kind: 'city', id: 'dormund' }); }")
d.wait(1.5)
r = d.js(RECTS)
print(json.dumps(r))
for a, b in [('top', 'panel'), ('top', 'dreams'), ('panel', 'build'), ('dreams', 'build'), ('top', 'toasts')]:
    if overlap(r[a], r[b]): print('重なり:', a, b)
print(d.shot('lay_%dx%d_city' % (w, h)))
d.js("() => { const p = document.querySelector('#panel'); p.scrollTop = p.scrollHeight; }")
d.wait(0.5)
r2 = d.js(RECTS)
print('scrolled x:', r2['x'], 'panel:', r2['panel'])
print(d.shot('lay_%dx%d_city_scrolled' % (w, h)))
d.report()
d.close()
