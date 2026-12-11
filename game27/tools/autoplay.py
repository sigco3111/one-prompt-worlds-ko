# ブラウザ（Edge ヘッドレス）で、プレイヤー国も AI に任せて最後まで季節を進める確かめ
# python tools/autoplay.py 国id 種 出力フォルダ [季数]
# 画面のエラー、1季ごとの所要時間、描画の重さ、ときどきの画面写真を残す
import json, sys, os, time, pathlib
from playwright.sync_api import sync_playwright

fid = sys.argv[1] if len(sys.argv) > 1 else 'kamakura'
seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1
out = sys.argv[3] if len(sys.argv) > 3 else 'tools/out/auto'
turns = int(sys.argv[4]) if len(sys.argv) > 4 else 80
os.makedirs(out, exist_ok=True)
url = pathlib.Path(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')).resolve().as_uri()

with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    pg = b.new_page(viewport={'width': 1600, 'height': 900})
    logs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
    pg.goto(url)
    pg.wait_for_function('window.__mm && document.getElementById("loading").classList.contains("hidden")', timeout=60000)
    pg.evaluate(f"__mm.start('{fid}', {seed})")
    # 描画の重さ（地形を読みこんだあとで）
    perf = pg.evaluate("""() => {
      const out = {};
      const S = __mm.G.S, cap = __mm.MM.World.cityPos[S.fac[S.player].cap];
      for (const z of [11, 40, 120, 300]) {
        __mm.jump(cap.x, cap.y, z); __mm.pumpAll();
        const t0 = performance.now();
        for (let i = 0; i < 20; i++) __mm.R.draw(S, performance.now());
        out['z' + z] = +((performance.now() - t0) / 20).toFixed(1);
      }
      __mm.jump(cap.x, cap.y, 40);
      return out;
    }""")
    print('draw ms/frame', perf)
    t_all = time.time()
    rows = []
    for t in range(turns):
        info = pg.evaluate("""() => {
          const G = __mm.G, S = G.S;
          if (S.over && !S.endless) return { over: true };
          const t0 = performance.now();
          __mm.MM.AI.turn(S, S.player);
          const tai = performance.now() - t0;
          const t1 = performance.now();
          G.endTurn();
          return { tai: +tai.toFixed(0), tend: +(performance.now() - t1).toFixed(0) };
        }""")
        if info.get('over'): break
        pg.wait_for_function('!__mm.G.busy', timeout=30000)
        nd = 0
        # 終わりの画面（.ending）が出たら押さずに残す。使者は「あとで」、それ以外は先頭のボタン
        while pg.evaluate("!!document.querySelector('#dlg:not(.hidden) button') && !document.querySelector('#dlg .ending')") and nd < 30:
            pg.evaluate("""() => { const bs = [...document.querySelectorAll('#dlg button')]; const later = bs.find(b => b.dataset.v === 'later'); (later || bs[0]).click(); }""")
            nd += 1
        st = pg.evaluate("""() => { const S = __mm.G.S, F = S.fac[S.player]; return { turn: S.turn, cities: S.cities.filter(c => c.o === S.player).length, gold: Math.round(F.gold), title: F.title, alive: F.alive, armies: S.armies.filter(a => a.f === S.player).length, over: !!S.over }; }""")
        rows.append(dict(info, **st, dlg=nd))
        if t % 10 == 9 or st['over']:
            pg.evaluate("() => { const S = __mm.G.S, cap = __mm.MM.World.cityPos[S.fac[S.player].cap] || {x: 100, y: -50}; __mm.jump(cap.x, cap.y, 14); __mm.pumpAll(); }")
            pg.screenshot(path=os.path.join(out, 'turn%02d.png' % st['turn']))
        if st['over']: break
    pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(out, 'final.png'))
    end_txt = pg.evaluate("document.getElementById('dlg').innerText.slice(0, 1200)")
    print('elapsed', round(time.time() - t_all, 1), 's')
    for r in rows: print(json.dumps(r, ensure_ascii=False))
    print('--- final dialog ---'); print(end_txt)
    print('--- console ---')
    for l in logs[:40]: print(l)
    print('errors', len(logs))
    b.close()
