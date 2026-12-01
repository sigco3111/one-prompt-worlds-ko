# -*- coding: utf-8 -*-
"""
通しの確認：タイトル → アーケード（全 5 戦）→ エンディング → メニュー
  入力はすべてキーボードのイベント（メニューは Playwright のキー入力、試合はページ内ボットがキーイベントを送る）
  python tools/playthrough.py OUTDIR [--char hibana] [--speed 4] [--mode arcade|pilgrim]
"""
import sys, pathlib, time, argparse
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('--char', default='hibana'); ap.add_argument('--speed', default='4'); ap.add_argument('--size', default='800x450')
a = ap.parse_args()
out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
W, H = map(int, a.size.split('x'))
with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx = br.new_context(viewport={'width': W, 'height': H})
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('PAGE ' + str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto((ROOT / 'index.html').as_uri() + f'?speed={a.speed}')
    pg.wait_for_timeout(2000)
    pg.add_script_tag(path=str(ROOT / 'tools' / 'inpage_bot.js'))
    t0 = time.time()
    def key(k, w=400): pg.keyboard.press(k); pg.wait_for_timeout(w)
    def scene(): return pg.evaluate("HN.Menu.cur ? HN.Menu.cur.name : 'none'")
    key('Enter'); key('Enter', 1200)  # タイトル → メニュー → アーケード
    order = pg.evaluate("HN.Menu.roster()")
    for i in range(order.index(a.char)): key('ArrowRight', 300)
    pg.screenshot(path=str(out / '00_select.png'))
    key('Enter', 1500)
    fights = 0; log = []
    deadline = time.time() + 60 * 25
    while time.time() < deadline:
        sc = scene()
        if sc == 'battle':
            pg.wait_for_timeout(1500); continue
        if sc == 'result':
            st = pg.evaluate("(()=>{const c=HN.Menu.cur; const b=c.b; return {win: b.matchWinner===0, items: c.items.map(x=>x.id), p2: b.F[1].def.id, wins: b.wins, stats: b.stats, frame: b.frame}})()")
            fights += 1
            log.append(st)
            print('fight', fights, 'vs', st['p2'], 'win' if st['win'] else 'LOSE', st['wins'], 'frames', st['frame'], 'hits', st['stats']['hits'], 'parries', st['stats']['parries'])
            pg.screenshot(path=str(out / f'{fights:02d}_result.png'))
            key('Enter', 1800)
            continue
        if sc == 'ending':
            pg.screenshot(path=str(out / '99_ending.png')); print('ENDING reached'); key('Enter', 1500); break
        pg.wait_for_timeout(800)
    print('final scene', scene(), 'oboro unlocked', pg.evaluate("HN.Menu.save.oboro"), 'elapsed', round(time.time() - t0), 's')
    print('errors:', errs[:10])
    br.close()
