# まちかけら：通しプレイ（実際のマウスとキーで、タイトルから結末まで）
# 使い方: python tools/playthrough.py [--speed 6] [--seed 3] [--until 5] [--shots DIR] [--reload] [--minutes 40]
#   ボット（tools/bot.js の smart）が選んだ手を、市のカードのクリック → R キーで回転 → マップのクリック で入力する。
#   カメラ合わせ（MK31.focus）と速さの上げ下げだけは検証用の窓口を使う。それ以外の操作は通常の入力。
import argparse, json, os, pathlib, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri()
BOT = (ROOT / 'tools' / 'bot.js').read_text(encoding='utf-8')

ap = argparse.ArgumentParser()
ap.add_argument('--speed', type=float, default=6)
ap.add_argument('--seed', type=int, default=3)
ap.add_argument('--until', type=int, default=5, help='この章まで終えたら止める（5 = 結末まで）')
ap.add_argument('--shots', default='')
ap.add_argument('--reload', action='store_true', help='途中で再読み込みして「つづきから」を確かめる')
ap.add_argument('--minutes', type=float, default=40, help='実時間の上限（分）')
a = ap.parse_args()


def shot(pg, name):
    if a.shots:
        os.makedirs(a.shots, exist_ok=True)
        pg.screenshot(path=os.path.join(a.shots, name + '.png'))


def main():
    t0 = time.time()
    with sync_playwright() as p:
        br = p.chromium.launch(channel='msedge', headless=True)
        ctx = br.new_context(viewport={'width': 1280, 'height': 720})
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(URL)
        pg.evaluate('localStorage.clear()')
        pg.reload()
        pg.wait_for_timeout(500)
        shot(pg, '00_title')
        # はじめから（実クリック）
        pg.click('#btn-new')
        pg.wait_for_timeout(500)
        # 乱数の種をそろえる（同じ市の並びで比べるため）
        pg.evaluate(f'MK31.newGame({a.seed})')
        pg.wait_for_timeout(400)
        pg.add_script_tag(content=BOT)
        shot(pg, '01_start')
        pg.click('.speed button[data-speed="3"]')
        pg.evaluate(f'MK31.G.speed = {a.speed}')
        placed = 0
        last_ch = 0
        reloaded = False
        shots_done = set()
        while time.time() - t0 < a.minutes * 60:
            st = pg.evaluate('MK31.state()')
            if st['ch'] != last_ch:
                print(f"[{time.time()-t0:6.1f}s] 第{last_ch+1}章 達成  日{st['day']} 人口{st['pop']} かけら{st['placed']}", flush=True)
                pg.wait_for_timeout(900)
                shot(pg, f'ch{last_ch+1}_done')
                last_ch = st['ch']
                if a.reload and not reloaded and last_ch >= 2:
                    reloaded = True
                    pg.reload()
                    pg.wait_for_timeout(600)
                    pg.click('#btn-continue')
                    pg.wait_for_timeout(500)
                    pg.add_script_tag(content=BOT)
                    st2 = pg.evaluate('MK31.state()')
                    print('  再読み込み → つづきから:', st2['ch'], st2['placed'], st2['coins'] , flush=True)
                    assert st2['placed'] == st['placed'], 'つづきから で置いた数が合わない'
                    pg.click('.speed button[data-speed="3"]')
                    pg.evaluate(f'MK31.G.speed = {a.speed}')
            if st['ended'] or st['ending']:
                print(f"[{time.time()-t0:6.1f}s] 鐘が鳴った  日{st['day']} 人口{st['pop']} かけら{st['placed']}", flush=True)
                pg.wait_for_timeout(3500)
                shot(pg, 'end_bell')
                pg.wait_for_selector('#m-cont', timeout=20000)
                shot(pg, 'end_modal')
                pg.click('#m-cont')
                pg.wait_for_timeout(500)
                shot(pg, 'end_free')
                break
            if last_ch >= a.until:
                break
            if pg.evaluate('MK31.G.modalOpen'):
                pg.keyboard.press('Escape')
            mv = pg.evaluate('(() => { const m = MKBOT.bestMove(MK31.G.S); return m && (m.sc > -2 || m.k === "bell") ? m : null; })()')
            if not mv:
                pg.wait_for_timeout(250)
                continue
            # カードをクリック
            k = mv['k']
            pg.click(f'.card[data-k="{k}"]')
            pg.wait_for_timeout(60)
            hold = pg.evaluate('MK31.G.hold')
            if not hold:
                pg.wait_for_timeout(100)
                continue
            n = (mv['rot'] - hold['rot']) % 4
            for _ in range(n):
                pg.keyboard.press('r')
            # カメラを合わせて、実際にマウスで置く
            pg.evaluate(f"MK31.focus({mv['ax']}, {mv['ay']}, Math.max(MK31.G.cam.cs, 34))")
            pt = pg.evaluate(f"MK31.cellScreen({mv['ax']}, {mv['ay']})")
            pg.mouse.move(pt['x'], pt['y'], steps=3)
            pg.wait_for_timeout(40)
            before = pg.evaluate('MK31.G.S.stats.placed')
            if placed in (0, 1) and 'hold%d' % placed not in shots_done:
                shots_done.add('hold%d' % placed)
                shot(pg, 'hold%d' % placed)
            pg.mouse.click(pt['x'], pt['y'])
            pg.wait_for_timeout(60)
            after = pg.evaluate('MK31.G.S.stats.placed')
            if after > before:
                placed += 1
                if placed in (1, 3, 8, 20, 40):
                    pg.wait_for_timeout(1200)
                    shot(pg, f'placed{placed:02d}')
            else:
                print('  置けなかった', mv, flush=True)
                pg.keyboard.press('Escape')
        print('real', round(time.time() - t0, 1), 's  errors:', errs[:5], flush=True)
        st = pg.evaluate('MK31.state()')
        print(json.dumps(st, ensure_ascii=False), flush=True)
        br.close()


main()
