# ギャラリー用サムネイルの撮影
# 1) node でボットに街を育てさせて保存データを作る
# 2) ブラウザで「つづきから」を押して読み込み、かけらを持った場面を撮る
# 使い方: python tools/thumb.py --seed 3 --days 16 --out <png>
import argparse, json, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--seed', type=int, default=3)
ap.add_argument('--days', type=int, default=16)
ap.add_argument('--out', required=True)
ap.add_argument('--card', type=int, default=0)
ap.add_argument('--at', default='')      # 例 "18,14"（かけらを置こうとしているマス）
ap.add_argument('--cam', default='')     # 例 "20,13,40"（カメラの中心と拡大率）
ap.add_argument('--daytime', type=float, default=9)  # 一日のうちの時刻（秒、0〜30）
args = ap.parse_args()

ROOT = pathlib.Path(__file__).resolve().parent.parent
js = f"""
const SIM = require('./js/sim.js'); const bot = require('./tools/bot.js');
const r = bot.run('smart', {args.seed}, {{ days: {args.days} }});
process.stdout.write(SIM.save(r.S));
"""
sim = subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, encoding='utf-8').stdout
save = json.dumps({'v': 1, 'sim': sim, 'speed': 1, 'at': 0})
hints = json.dumps({k: 1 for k in ['start', 'hold', 'bellhold', 'placed', 'grow', 'unlock', 'bell', 'alerts']})

with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True)
    pg = br.new_page(viewport={'width': 1280, 'height': 720})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((ROOT / 'index.html').as_uri())
    pg.evaluate('([s, h]) => { localStorage.clear(); localStorage.setItem("mk31_save_v1", s); localStorage.setItem("mk31_hints_v1", h); }', [save, hints])
    pg.reload()
    pg.wait_for_timeout(600)
    pg.click('#btn-continue')
    pg.wait_for_timeout(900)
    pg.evaluate(f'MK31.G.S.dayT = {args.daytime}')
    if args.cam:
        x, y, cs = [float(v) for v in args.cam.split(',')]
        pg.evaluate(f'MK31.focus({x}, {y}, {cs})')
    pg.wait_for_timeout(2500)
    if args.card >= 0:
        c = pg.evaluate(f'MK31.cardScreen({args.card})')
        pg.mouse.click(c['x'], c['y'])
        pg.wait_for_timeout(300)
    if args.at == 'auto':
        # カメラの近くで、置けて★の合計が多い場所を探す
        best = pg.evaluate('''(() => {
          const G = MK31.G, S = G.S, SIM = MK31.SIM; const h = G.hold; let best = null;
          const cx = Math.round(G.cam.x), cy = Math.round(G.cam.y);
          for (let y = cy - 5; y <= cy + 4; y++) for (let x = cx - 7; x <= cx + 5; x++) {
            const cells = SIM.cellsAt(h.tpl, h.rot, x, y);
            if (!SIM.canPlace(S, cells).ok) continue;
            let sc = 0; const virt = new Map(cells.map(c => [c.y * 40 + c.x, c.k]));
            for (const c of cells) { const e = SIM.evalAt(S, c.k, c.x, c.y, virt); sc += (e.stars || 0); }
            sc -= Math.hypot(x - cx, y - cy) * 0.15;
            if (!best || sc > best.sc) best = { x, y, sc };
          }
          return best;
        })()''')
        print('auto at', best)
        args.at = '%d,%d' % (best['x'], best['y'])
    if args.at:
        ax, ay = [int(v) for v in args.at.split(',')]
        pt = pg.evaluate(f'MK31.cellScreen({ax}, {ay})')
        pg.mouse.move(pt['x'] - 30, pt['y'] - 20)
        pg.mouse.move(pt['x'], pt['y'], steps=5)
    pg.wait_for_timeout(1200)
    pg.screenshot(path=args.out)
    print(json.dumps(pg.evaluate('MK31.state()'), ensure_ascii=False), 'errors:', errs)
    br.close()
