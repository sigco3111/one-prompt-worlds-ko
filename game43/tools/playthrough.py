# しおまち便 ― 通しプレイ（タイトル → 五日間 → 祭り → おわり）を実際のクリックとキーで行う
#   python tools/playthrough.py [--plan optimal|bars] [--shots DIR] [--reload] [--days 1-5]
# 手順は tools/results/plans.json（node tools/plans.js で作る）。
# 島のクリック・潮の暦のクリック（出航時刻）・Space（出航）・ボタンのクリックで進める。
import sys, json, os, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/')
ROOT = HERE.rsplit('/', 1)[0]
URL = 'file:///' + ROOT + '/index.html'
args = sys.argv[1:]
def opt(name, default=None):
    return args[args.index(name) + 1] if name in args else default
PLAN = opt('--plan', 'optimal')
SHOTS = opt('--shots')
DAYS = opt('--days', '1-5')
d0, d1 = [int(x) for x in DAYS.split('-')] if '-' in DAYS else (int(DAYS), int(DAYS))
plans = json.load(open(HERE + '/results/plans.json', encoding='utf-8'))
logs = []
fmt = lambda m: '%d:%02d' % (m // 60, m % 60)


def shot(pg, name):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
        pg.screenshot(path=SHOTS + '/' + name + '.png')


def btn(pg, act, timeout=8):
    t0 = time.time()
    while time.time() - t0 < timeout:
        for b in pg.evaluate('SMD.buttons()'):
            if b['act'] == act:
                pg.mouse.click(b['x'], b['y'])
                pg.wait_for_timeout(250)
                return True
        pg.wait_for_timeout(150)
    raise RuntimeError('button not found: ' + act + ' / ' + json.dumps(pg.evaluate('SMD.buttons()'), ensure_ascii=False))


def idle(pg, timeout=30):
    t0 = time.time()
    while time.time() - t0 < timeout:
        if not pg.evaluate('SMD.busy()'):
            return
        pg.wait_for_timeout(100)
    raise RuntimeError('still busy')


def play_day(pg, did):
    steps = plans[str(did)][PLAN]['steps']
    for i, s in enumerate(steps):
        idle(pg)
        st = pg.evaluate('SMD.state()')
        x, y = pg.evaluate('SMD.pt(%s)' % json.dumps(s['to']))
        pg.mouse.move(x, y, steps=3)
        pg.wait_for_timeout(120)
        pg.mouse.click(x, y)
        pg.wait_for_timeout(150)
        if s['dep'] != st['t']:
            tx, ty = pg.evaluate('SMD.tl(%d)' % s['dep'])
            pg.mouse.click(tx, ty)
            pg.wait_for_timeout(150)
        st2 = pg.evaluate('SMD.state()')
        if st2['sel'] != s['to'] or st2['dep'] != s['dep'] or not st2['ok']:
            raise RuntimeError('day %d step %d: expected %s dep %s, got %s' % (did, i, s['to'], fmt(s['dep']), json.dumps(st2, ensure_ascii=False)))
        if i == 0:
            shot(pg, 'd%d_a_plan' % did)
        pg.keyboard.press('Space')
        pg.wait_for_timeout(500)
        if i == 0:
            shot(pg, 'd%d_b_sailing' % did)
        idle(pg)
        st3 = pg.evaluate('SMD.state()')
        if st3['t'] != s['arr'] or st3['node'] != s['to']:
            raise RuntimeError('day %d step %d arrive mismatch: %s' % (did, i, json.dumps(st3, ensure_ascii=False)))
        print('  day%d %s→%s %s 着' % (did, fmt(s['dep']), s['to'], fmt(st3['t'])))
    pg.wait_for_timeout(600)
    shot(pg, 'd%d_c_end' % did)


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', headless=True)
        ctx = b.new_context(viewport={'width': 1280, 'height': 720})
        pg = ctx.new_page()
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text))
        pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        pg.goto(URL)
        pg.evaluate('localStorage.clear()')
        pg.reload()
        pg.wait_for_timeout(1500)
        shot(pg, '00_title')
        if d0 == 1:
            btn(pg, 'new')
            pg.wait_for_timeout(500)
            shot(pg, '00_prologue')
            btn(pg, 'go')
        else:
            pg.evaluate('(() => { const s = JSON.parse(localStorage.getItem("shiomachi-bin.v1")) || {}; })()')
            pg.evaluate('SMD.G.save.unlocked = %d' % d0)
            pg.evaluate('SMD.intro(%d)' % d0)
        for did in range(d0, d1 + 1):
            pg.wait_for_timeout(2300)
            shot(pg, 'd%d_0_intro' % did)
            btn(pg, 'go')
            pg.wait_for_timeout(600)
            if '--reload' in args and did == d0:
                # 一手だけ進めてから読み込み直し、つづきから
                steps = plans[str(did)][PLAN]['steps']
                play_one = steps[:1]
                s = play_one[0]
                x, y = pg.evaluate('SMD.pt(%s)' % json.dumps(s['to']))
                pg.mouse.click(x, y)
                pg.wait_for_timeout(150)
                st = pg.evaluate('SMD.state()')
                if s['dep'] != st['t']:
                    tx, ty = pg.evaluate('SMD.tl(%d)' % s['dep'])
                    pg.mouse.click(tx, ty)
                pg.keyboard.press('Space')
                pg.wait_for_timeout(300)
                idle(pg)
                before = pg.evaluate('SMD.state()')
                pg.reload()
                pg.wait_for_timeout(1500)
                btn(pg, 'cont')
                pg.wait_for_timeout(2200)
                after = pg.evaluate('SMD.state()')
                ok = before['t'] == after['t'] and before['node'] == after['node'] and before['req'] == after['req']
                print('  reload check:', 'OK' if ok else 'NG', before['t'], after['t'], after['node'])
                if not ok:
                    raise RuntimeError('reload mismatch')
                plans[str(did)][PLAN]['steps'] = steps[1:]
                play_day(pg, did)
                plans[str(did)][PLAN]['steps'] = steps
            else:
                play_day(pg, did)
            btn(pg, 'b-endday')
            pg.wait_for_timeout(700)
            if pg.evaluate("SMD.G.scene") == 'confirm':
                btn(pg, 'yes')
                pg.wait_for_timeout(700)
            shot(pg, 'd%d_d_result' % did)
            txt = pg.inner_text('#screen')
            print('  result:', ' '.join(txt.split())[:160])
            btn(pg, 'next')
        if d1 == 5:
            pg.wait_for_timeout(3000)
            shot(pg, 'e1_festival')
            pg.wait_for_timeout(3500)
            shot(pg, 'e2_ending')
            print('  ending:', ' '.join(pg.inner_text('#screen').split())[:200])
            sv = pg.evaluate('SMD.save()')
            print('  save:', json.dumps({k: sv[k] for k in ['unlocked', 'cleared', 'wonders']}, ensure_ascii=False), {k: v.get('stars') for k, v in sv['days'].items()})
            btn(pg, 'title')
            pg.wait_for_timeout(1500)
            shot(pg, 'e3_title_after')
        b.close()
    errs = [l for l in logs if 'error' in l.lower()]
    print('console lines %d, errors %d' % (len(logs), len(errs)))
    for l in errs[:20]:
        print(l)


main()
