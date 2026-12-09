# 描画の速さを測る：はじめ・中盤・終盤の街で、3秒間に描けたフレーム数を数える（ヘッドレス Edge・実機の GPU）
# 使い方: python fps.py [--w=1280] [--h=720]
import sys
from drv import Drv, ROOT

args = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
w, h = int(args.get('w', 1280)), int(args.get('h', 720))
d = Drv(w, h, query='nosave&seed=2')
d.wait(1.0)
d.click_sel('#title [data-t="new"]')
d.wait(2.0)
d.pg.add_script_tag(path=str(ROOT / 'tools' / 'bot.js'))
ADV = """(days) => { const S = RF3.G.S; let last = -1;
  while (S.t < days && !S.flags.victory) { const dd = Math.floor(S.t); if (dd !== last) { last = dd; BOT3.decide(S, 'smart'); } RF3.Sim.tick(S, 0.25); S.ev.length = 0; }
  RF3.syncReveal(); return { t: Math.round(S.t), pop: S.pop, b: S.b.length }; }"""
FPS = """() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(Math.round(n / ((performance.now() - t0) / 1000))); }; requestAnimationFrame(f); })"""
for days in [0, 200, 440]:
    st = d.js(ADV, days) if days else d.js("() => ({ t: 0, pop: RF3.G.S.pop, b: RF3.G.S.b.length })")
    for view, code in [('街', "() => { RF3.G.home(); }"), ('谷', "() => { RF3.R.camFocus(10, -10, 115); }")]:
        d.js(code); d.wait(2.0)
        print(days, '日', st, view, d.js(FPS), 'fps')
d.report()
d.close()
