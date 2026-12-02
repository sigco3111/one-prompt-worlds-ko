# 保存データの互換性：Phase 1（v0.1）で作った保存データを、いまの版で「つづきから」再開できるか
#   python beyond3/tools/migrate_test.py [v0.1 のコミット=8f3aea2]
# git archive で v0.1 の beyond3 を一時フォルダに取り出し、そこで「夜のはじめ」と「工房」の保存データを作る。
# その文字列を、いまの版のページの localStorage に入れて「つづきから」を押し、状態が同じかを確かめる。
import json, os, sys, subprocess, tempfile, tarfile, io, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
REV = sys.argv[1] if len(sys.argv) > 1 else '8f3aea2'
NOW = (ROOT / 'beyond3' / 'index.html').as_uri()

tmp = tempfile.mkdtemp(prefix='lrb_v01_')
data = subprocess.run(['git', '-C', str(ROOT), 'archive', REV, 'beyond3'], capture_output=True, check=True).stdout
tarfile.open(fileobj=io.BytesIO(data)).extractall(tmp)
OLD = (pathlib.Path(tmp) / 'beyond3' / 'index.html').as_uri()

checks = []
def ok(name, cond, detail=''):
    checks.append(bool(cond)); print(('  OK ' if cond else '  NG ') + name + (' ' + detail if detail else ''))

with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    for mode in ('night', 'shop'):
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        pg.goto(OLD + '?seed=5'); pg.wait_for_timeout(300)
        # v0.1 で、第三夜まで進めた状態を作り、夜のはじめ／工房で保存させる
        pg.evaluate("""(mode) => {
          const G = LRB.night(3, {seed: 5, prep: S => { S.coins = 31; S.src = 2; S.reels[0].strip[2] = LRB.LR.cell('ember'); S.reels[0].strip[2].n = 6; }});
          if (mode === 'shop') LRB.shop('advance');
        }""", mode)
        saved = pg.evaluate("localStorage.getItem('lumenreel_beyond.save')")
        S_old = pg.evaluate("JSON.stringify(LRB.G.S)")
        ctx.close()
        ok('v0.1 で「%s」の保存データができた' % mode, saved and json.loads(saved)['mode'] == mode)
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        ctx.add_init_script("localStorage.setItem('lumenreel_beyond.save', %s); localStorage.setItem('lumenreel_beyond.prefs', JSON.stringify({lang: 'ja', muted: true}));" % json.dumps(saved))
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(NOW); pg.wait_for_timeout(400)
        btn = pg.evaluate("LRB.buttons().find(b => b.key === 'continue')")
        ok('いまの版のタイトルに「つづきから」がある（%s）' % mode, btn is not None)
        pg.touchscreen.tap(btn['x'], btn['y']); pg.wait_for_timeout(300)
        st = pg.evaluate("({scene: LRB.V.scene, phase: LRB.G.phase, S: JSON.stringify(LRB.G.S), shop: LRB.G.shop && LRB.G.shop.mode})")
        if mode == 'shop':
            ok('工房の保存データから、工房に戻り状態が同じ', st['scene'] == 'shop' and st['S'] == S_old)
            # 再開した工房で、無料の組み替えと取り消しが使える
            c0 = pg.evaluate('LRB.G.S.coins')
            for key in ('scell:0:2', 'scell:1:0'):
                b2 = pg.evaluate("(k) => LRB.buttons().find(b => b.key === k)", key); pg.touchscreen.tap(b2['x'], b2['y']); pg.wait_for_timeout(80)
            ok('再開した工房で、育った種火（+6）を無料で別のリールへ移せる', pg.evaluate('LRB.G.S.reels[1].strip[0].t') == 'ember' and pg.evaluate('LRB.G.S.reels[1].strip[0].n') == 6 and pg.evaluate('LRB.G.S.coins') == c0)
            b2 = pg.evaluate("LRB.buttons().find(b => b.key === 'mvUndo')"); pg.touchscreen.tap(b2['x'], b2['y']); pg.wait_for_timeout(80)
            ok('取り消すと再開した状態に戻る', pg.evaluate('JSON.stringify(LRB.G.S)') == S_old)
        else:
            ok('夜のはじめの保存データから、その夜が始まる', st['scene'] == 'play' and json.loads(st['S'])['night'] == 3)
        ok('エラーなし（%s）' % mode, not errs, ' / '.join(errs[:2]))
        ctx.close()
    b.close()
print('確認 %d 件中 NG %d 件' % (len(checks), checks.count(False)))
sys.exit(0 if all(checks) else 1)
