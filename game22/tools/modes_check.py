# -*- coding: utf-8 -*-
"""
モードの確認（キーボード操作で）：刃の巡礼の 1 戦 → 武器入手 → その武器で練習 → 再読み込みで保存の確認
→ 対戦 → 画面サイズの変更
  python tools/modes_check.py OUTDIR
"""
import sys, pathlib, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx = br.new_context(viewport={'width': 800, 'height': 450})
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('PAGE ' + str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    url = (ROOT / 'index.html').as_uri() + '?speed=6'
    pg.goto(url); pg.wait_for_timeout(2000)
    pg.evaluate("localStorage.removeItem('hanari_save_v1'); location.reload()")
    pg.wait_for_timeout(2500)
    pg.add_script_tag(path=str(ROOT / 'tools' / 'inpage_bot.js'))
    def key(k, w=400): pg.keyboard.press(k); pg.wait_for_timeout(w)
    def scene(): return pg.evaluate("HN.Menu.cur ? HN.Menu.cur.name : 'none'")
    def shot(n): pg.wait_for_timeout(500); pg.screenshot(path=str(out / f'{n}.png'))
    # 巡礼
    key('Enter'); key('ArrowDown'); key('ArrowDown'); key('Enter', 1500)
    print('map:', scene(), pg.evaluate("HN.PILGRIM[HN.Menu.cur.sel].id")); shot('01_map')
    key('Enter', 1500); print('select:', scene(), pg.evaluate("HN.Menu.cur.mode")); shot('02_pilgrim_select')
    key('Enter', 2000)
    t0 = time.time()
    while scene() == 'battle' and time.time() - t0 < 600: pg.wait_for_timeout(1500)
    print('after battle:', scene(), pg.evaluate("HN.Menu.cur.items && HN.Menu.cur.items.map(x=>x.id)"), 'weapons', pg.evaluate("HN.Menu.save.weapons"))
    shot('03_pilgrim_result')
    # 手に入れた武器で練習
    if pg.evaluate("HN.Menu.cur.items && HN.Menu.cur.items[0].id") == 'tryw':
        key('Enter', 1800); print('training select:', scene(), pg.evaluate("[HN.Menu.cur.p1, HN.Menu.cur.w1]")); shot('04_training_select')
        pg.evaluate("BOT.on = false")
        key('Enter', 2500); print('training:', scene())
        # 相手を「縦を振ってくる」にして、こちらはガードを押す
        pg.evaluate("HN.Game.cur.o.dummy = 2")
        pg.keyboard.down('Space'); pg.wait_for_timeout(4000); pg.keyboard.up('Space')
        for i in range(6):
            pg.wait_for_timeout(700); pg.keyboard.press('Space')
        pg.wait_for_timeout(1500)
        print('training HUD:', pg.evaluate("document.getElementById('training').innerText.replace(/\\n/g,' | ')"))
        shot('05_training')
        key('Escape', 800); shot('06_pause'); print('pause:', scene())
        for i in range(4): key('ArrowDown', 250)
        key('Enter', 1500); print('back to:', scene())
    # 保存の確認（再読み込み）
    pg.reload(); pg.wait_for_timeout(2500)
    print('after reload weapons:', pg.evaluate("Object.keys(HN.Menu.save.weapons)"), 'pilgrim:', pg.evaluate("HN.Menu.save.pilgrim"))
    pg.add_script_tag(path=str(ROOT / 'tools' / 'inpage_bot.js'))
    # 対戦（強さ：達人）
    key('Enter'); key('ArrowDown'); key('Enter', 1500)
    for i in range(4): key('ArrowDown', 250)
    key('ArrowRight', 300); key('Enter', 300); key('Enter', 2500)
    print('versus:', scene(), pg.evaluate("HN.Game.cur && [HN.Game.cur.o.p1, HN.Game.cur.o.p2, HN.Game.cur.o.level]"))
    # 画面サイズの変更
    for (w, h) in [(1280, 720), (1024, 768), (600, 900), (1600, 900)]:
        pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(1200)
        c = pg.evaluate("(()=>{const c=HN.Render.renderer.domElement; return [c.width, c.height, HN.Render.camera.aspect.toFixed(2), HN.Render.camera.fov.toFixed(1)]})()")
        print('viewport', w, h, '-> canvas', c)
        shot(f'07_size_{w}x{h}')
    print('errors:', errs[:10])
    br.close()
