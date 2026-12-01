# -*- coding: utf-8 -*-
"""ギャラリー用の画面：弾きの瞬間を撮る  python tools/thumb.py OUT.png [stage] [p1] [p2] [gAt] [extra]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
out = sys.argv[1]; stage = sys.argv[2] if len(sys.argv) > 2 else 'fortress'
p1 = sys.argv[3] if len(sys.argv) > 3 else 'hibana'; p2 = sys.argv[4] if len(sys.argv) > 4 else 'garmund'
gAt = int(sys.argv[5]) if len(sys.argv) > 5 else 15
after = int(sys.argv[6]) if len(sys.argv) > 6 else 1
with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 1280, 'height': 720})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((ROOT / 'index.html').as_uri() + f'?quick=1&cpu=0&intro=0&shot=1&p1={p1}&p2={p2}&stage={stage}')
    pg.wait_for_timeout(1800)
    r = pg.evaluate("""(()=>{
      HNG.hold(); HNG.c.cam.stop(); HNG.c.cam.blend = 1;
      const N = HN.NOINPUT;
      HNG.step(50, [N, N]);
      // 相手（P2）が縦斬り、こちらは当たる直前にガード
      HNG.step(1, [N, Object.assign({}, N, {pV:1, V:1})]);
      let got = null;
      for (let i = 0; i < 40 && !got; i++) {
        const g = i >= %d;
        HNG.step(1, [Object.assign({}, N, {G: g?1:0, pG: i===%d?1:0}), N]);
        if (HNG.c.battle.stats.parries[0] > 0) got = i;
      }
      HNG.step(%d, [Object.assign({}, N, {G:1}), N]);
      return {got, st: HNG.c.battle.F.map(f=>f.state)};
    })()""" % (gAt, gAt, after))
    print(r, errs[:3])
    pg.evaluate("document.getElementById('hud').style.opacity='1'")
    pg.wait_for_timeout(300)
    pg.screenshot(path=out)
    br.close()
