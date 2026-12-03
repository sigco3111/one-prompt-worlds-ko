# 保存データの移行：旧版（5 夜版。v0.1・v0.2 の保存の形式 v1）を、全 20 夜の版（形式 v2）で「つづきから」再開できるか
#   python beyond3/tools/migrate_test.py [旧版のコミット=94519d7]
# git archive で旧版の beyond3 を一時フォルダに取り出し、そこで保存データを作る（人の保存には触れない、新しいブラウザの文脈）。
# その文字列を、いまの版のページの localStorage に入れて「つづきから」を押し、次を確かめる：
#   ・夜のはじめ／夜明けの工房の保存から、同じ夜・同じ組み立て・同じ貨幣で再開する
#   ・旧版の保存は、読み替える前に lumenreel_beyond.save.v1backup へ写しが残る
#   ・同じ部品が 1 本のリールに 5 つ以上あっても取り上げない（足すことだけを止める）。第 4 夜の 4 本目も取り上げない
#   ・旧版の 5 夜の記録（lumenreel_beyond.best）は消えずに残り、タイトルに出る
#   ・旧版で荒海を遊んでいる途中の保存は、荒海のまま（必要な光 1.5 倍）で続く
import json, os, sys, subprocess, tempfile, tarfile, io, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
REV = sys.argv[1] if len(sys.argv) > 1 else '94519d7'
NOW = (ROOT / 'beyond3' / 'index.html').as_uri()

tmp = tempfile.mkdtemp(prefix='lrb_old_')
data = subprocess.run(['git', '-C', str(ROOT), 'archive', REV, 'beyond3'], capture_output=True, check=True).stdout
tarfile.open(fileobj=io.BytesIO(data)).extractall(tmp)
OLD = (pathlib.Path(tmp) / 'beyond3' / 'index.html').as_uri()

checks = []
def ok(name, cond, detail=''):
    checks.append(bool(cond)); print(('  OK ' if cond else '  NG ') + name + (' ' + detail if detail else ''), flush=True)

# 旧版で作る保存：[名前, 夜, 工房の種類 or None, 状態を整える JS]
CASES = [
    ('第三夜のはじめ', 3, None, "S.coins = 31; S.src = 2; S.reels[0].strip[2] = LRB.LR.cell('ember'); S.reels[0].strip[2].n = 6;"),
    ('第三夜の夜明けの工房', 3, 'advance', "S.coins = 31; S.src = 2;"),
    ('第四夜の夜明けの工房（4 本・レンズ 6 つ）', 4, 'advance', "S.coins = 60; S.reels[0].strip = 'LLLLLL__'.split('').map(ch => LRB.LR.cell(ch === 'L' ? 'lens' : 'blank'));"),
    ('荒海の第二夜のはじめ', 2, None, "S.hard = true; S.coins = 12;"),
]
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    for name, night, shop, prep in CASES:
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        pg.goto(OLD + '?seed=5'); pg.wait_for_timeout(300)
        pg.evaluate("""([night, shop, prep]) => {
          LRB.night(night, { seed: 5, prep: S => { (new Function('S', 'LRB', prep))(S, LRB); } });
          if (night >= 4) { const S = LRB.G.S; if (S.reels.length < 4) S.reels.push({ strip: 'F___L___'.split('').map(ch => LRB.LR.cell(ch === 'F' ? 'flame' : ch === 'L' ? 'lens' : 'blank')), pos: 0 }); }
          if (shop) LRB.shop(shop);
        }""", [night, shop, prep])
        saved = pg.evaluate("localStorage.getItem('lumenreel_beyond.save')")
        S_old = json.loads(pg.evaluate("JSON.stringify(LRB.G.S)"))
        ctx.close()
        d = json.loads(saved)
        ok('旧版で保存ができた：%s' % name, saved and 'v' not in d and d['mode'] == ('shop' if shop else 'night'))
        snap = json.loads(d['s'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        ctx.add_init_script("if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('lumenreel_beyond.save', %s); localStorage.setItem('lumenreel_beyond.best', JSON.stringify({n: {wrecks: 2, stars: 80, shot: 60}})); localStorage.setItem('lumenreel_beyond.prefs', JSON.stringify({lang: 'ja', muted: true})); }" % json.dumps(saved))
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(NOW); pg.wait_for_timeout(400)
        btn = pg.evaluate("LRB.buttons().find(b => b.key === 'continue')")
        ok('いまの版のタイトルに「つづきから」がある：%s' % name, btn is not None)
        title_ok = pg.evaluate("LRB.V.legacy && LRB.V.legacy.n && LRB.V.legacy.n.wrecks === 2")
        ok('旧版の 5 夜の記録が残っている：%s' % name, title_ok)
        pg.touchscreen.tap(btn['x'], btn['y']); pg.wait_for_timeout(400)
        st = pg.evaluate("({scene: LRB.V.scene, phase: LRB.G.phase, S: LRB.G.S, shop: LRB.G.shop && LRB.G.shop.mode, bak: localStorage.getItem('lumenreel_beyond.save.v1backup'), saveV: JSON.parse(localStorage.getItem('lumenreel_beyond.save')).v})")
        S = st['S']
        ok('元の保存の写しが残る：%s' % name, st['bak'] == saved)
        ok('新しい形式（v2）で保存し直される：%s' % name, st['saveV'] == 2)
        same_build = json.dumps([r['strip'] for r in S['reels']][:len(snap['reels'])]) == json.dumps([[{k: v for k, v in c.items() if k != 'gull'} for c in r['strip']] for r in snap['reels']])
        ok('同じ夜・同じ組み立て・同じ貨幣：%s' % name, S['night'] == snap['night'] and same_build and S['coins'] == snap['coins'] and S['src'] == snap['src'], json.dumps([S['night'], S['coins'], snap['coins']]))
        if shop:
            ok('工房から再開：%s' % name, st['scene'] == 'shop' and st['shop'] == shop)
        else:
            ok('その夜のはじめから再開：%s' % name, st['scene'] == 'play')
        if snap.get('hard'):
            ok('荒海のまま再開し、必要な光が 1.5 倍', S['hard'] is True and all(sh.get('need', 0) == round(sh.get('need', 0)) for sh in S['ships']) and pg.evaluate("LRB.G.S.sched.concat(LRB.G.S.ships).some(e => e.type !== 'fog')"))
            need = pg.evaluate("(() => { const d = LRB.LR.NIGHTS[1]; const e = d.ships.find(x => x[1] === 'boat'); return [e[2], Math.round(e[2] * LRB.LR.RULES.hardMul), LRB.G.S.ships.concat(LRB.G.S.sched).filter(x => x.type === 'boat').map(x => x.need || x.max)]; })()")
            ok('荒海の倍率がかかった船の予定', need[1] in need[2], json.dumps(need))
        if night == 4:
            ok('4 本目のリールとレンズ 6 つを取り上げない', len(S['reels']) == 4 and sum(1 for c in S['reels'][0]['strip'] if c['t'] == 'lens') == 6)
            r = pg.evaluate("(() => { const G = LRB.G; G.S.coins = 99; G.S.offers = [{t:'lens',sold:false},{t:'flame',sold:false},{t:'up',sold:false},{t:'down',sold:false}]; LRB.F.selectOffer(G, 0); const a = LRB.F.cellAction(G, 0, 6).r; LRB.F.dropHeld(G); LRB.F.cellAction(G, 0, 0); const b = LRB.F.cellAction(G, 1, 1).r; return [a, b]; })()")
            ok('上限を超えたリールへは足せず、外へは移せる', r == ['deny-cap', 'moved'], json.dumps(r))
            lv = pg.evaluate("(() => { LRB.F.dropHeld(LRB.G); const r = LRB.F.leaveShop(LRB.G); return { r: r.r, night: LRB.G.S.night, reels: LRB.G.S.reels.length }; })()")
            ok('工房を出ると第五夜（4 本のまま）', lv['r'] == 'night' and lv['night'] == 5 and lv['reels'] == 4, json.dumps(lv))
        ok('エラーなし：%s' % name, not errs, ' / '.join(errs[:2]))
        ctx.close()
    b.close()
print('確認 %d 件中 NG %d 件' % (len(checks), checks.count(False)))
sys.exit(0 if all(checks) else 1)
