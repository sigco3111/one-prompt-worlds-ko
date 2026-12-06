# 通しプレイ（実ブラウザ・実際のタップ／クリック）
#   python beyond3/tools/playthrough.py [--mobile] [--vw 390 --vh 844] [--seed 3] [--fast] [--hard] [--extras] [--reloads] [--shots DIR] [--log 記録.json] [--botlog 記録.json]
# Phase 3：全 20 夜。--reloads は、回したあと・光を放った直後・積み荷・夜明け・工房・失敗・夜の予告で、それぞれ一度ずつ
#   ページを読みこみ直して「つづきから」を押し、保存した状態が画面の状態と同じか・報酬が二重にならないかを確かめる。
# タイトルから結末まで、画面のボタンの座標を実際に押して進める。--mobile はタッチ操作（タップ・スワイプ）。
# --extras を付けると、途中で次の確認もはさむ：
#   部品と舟の説明（タップ）／リール表／あそびかた／固定／スワイプでずらす／言語の切り替え（英語→日本語）
#   画面の向きの切り替え（縦→横→縦）／工房で再読みこみ→「つづきから」
# --log に、画面が進行ルールを呼んだ記録を書き出す（tools/replay_check.js で再生して照合する）。
import argparse, json, os, sys, time, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
URL = (ROOT / 'index.html').as_uri()
RECORDER = (ROOT / 'tools' / 'recorder.js').read_text(encoding='utf-8')
BOT = (ROOT / 'tools' / 'bot_page.js').read_text(encoding='utf-8')

ap = argparse.ArgumentParser()
ap.add_argument('--mobile', action='store_true')
ap.add_argument('--vw', type=int, default=None)
ap.add_argument('--vh', type=int, default=None)
ap.add_argument('--seed', type=int, default=3)
ap.add_argument('--fast', action='store_true')
ap.add_argument('--hard', action='store_true')
ap.add_argument('--extras', action='store_true')
ap.add_argument('--shots', default=None)
ap.add_argument('--log', default=None)
ap.add_argument('--lang', default='ja')
ap.add_argument('--max-min', type=float, default=20)
ap.add_argument('--weak', action='store_true', help='ずらさず、何も買わない（失敗とやり直しを通すため）')
ap.add_argument('--until-retries', type=int, default=0, help='やり直しがこの回数に達したら止める')
ap.add_argument('--keys', action='store_true', help='キーボードでの操作を確かめる（PC）')
ap.add_argument('--reloads', action='store_true', help='いろいろな場面で読みこみ直して「つづきから」を確かめる')
ap.add_argument('--botlog', default=None, help='夜ごとの記録（F.exportLog）を書き出す')
ap.add_argument('--rot', action='store_true', help='Phase 3F-2：鏡の回転も使う（窓の鏡のコマを実際にタップ／クリックする）。回転の確認も行う')
ap.add_argument('--optics', action='store_true', help='Phase 3F-2：工房で、無料の回転を見積もりに入れ、鏡と集光器を少し好む')
a = ap.parse_args()
vw = a.vw or (390 if a.mobile else 1280)
vh = a.vh or (844 if a.mobile else 720)

flog = []
errors = []
badtext = []
checks = []
# 画面に undefined・NaN などが描かれたら知らせる（キャンバスの fillText を見張る。読みこみ直しのあとも有効）
BADTEXT = r"""(() => { const seen = new Set(), ft = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (t, x, y, w) {
    const s = String(t);
    if (/undefined|NaN|\[object/.test(s) && !seen.has(s) && seen.size < 20) { seen.add(s); console.warn('BADTEXT ' + s.slice(0, 80)); }
    return ft.call(this, t, x, y, w);
  }; })();"""
def ok(name, cond, detail=''):
    checks.append((name, bool(cond), detail))
    print(('  OK ' if cond else '  NG ') + name + (' ' + detail if detail else ''), flush=True)

with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge', headless=True)
    ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=2 if a.mobile else 1,
                              is_mobile=a.mobile, has_touch=a.mobile, locale='ja-JP')
    ctx.add_init_script("if (!localStorage.getItem('lumenreel_beyond.prefs')) localStorage.setItem('lumenreel_beyond.prefs', JSON.stringify({lang: '%s', muted: true}));" % a.lang)
    ctx.add_init_script(RECORDER)
    ctx.add_init_script(BADTEXT)
    page = ctx.new_page()
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('console', lambda m: badtext.append(m.text[8:]) if m.type == 'warning' and m.text.startswith('BADTEXT ') else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    q = '?seed=%d' % a.seed + ('&fast=1' if a.fast else '')
    page.goto(URL + q)
    page.wait_for_timeout(400)
    def botflags():
        if a.weak: page.evaluate('__bot.weak = true')
        if a.rot: page.evaluate('__bot.rot = true')
        if a.optics: page.evaluate('__bot.optics = true')
    page.evaluate(BOT)
    botflags()

    def buttons():
        return page.evaluate('LRB.buttons()')
    def find(key, need_enabled=True):
        for b in buttons():
            if b['key'] == key and (b['enabled'] or not need_enabled):
                return b
        return None
    def press_at(x, y):
        if a.mobile: page.touchscreen.tap(x, y)
        else: page.mouse.click(x, y)
    def press(key, tries=25, need_enabled=True):
        for _ in range(tries):
            b = find(key, need_enabled)
            if b:
                press_at(b['x'], b['y'])
                page.wait_for_timeout(70)
                return True
            page.wait_for_timeout(60)
        return False
    def swipe(x, y, dy):
        if a.mobile:
            cdp = ctx.new_cdp_session(page)
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
            for k in range(1, 11):
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y + dy * k / 10}]})
                page.wait_for_timeout(16)
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        else:
            page.mouse.move(x, y); page.mouse.down()
            for k in range(1, 11): page.mouse.move(x, y + dy * k / 10); page.wait_for_timeout(16)
            page.mouse.up()
        page.wait_for_timeout(80)
    def st():
        return page.evaluate('__bot.state()')
    def shot(name):
        if a.shots:
            os.makedirs(a.shots, exist_ok=True)
            page.screenshot(path=os.path.join(a.shots, name + '.png'))
    def S():
        return page.evaluate('JSON.stringify(LRB.G.S)')
    def collect():
        flog.extend(page.evaluate('window.__flog.splice(0)'))

    if a.hard:
        # 荒海は、全 20 夜の記録があるときだけタイトルに出る。記録を一つ入れてから選ぶ
        page.evaluate("localStorage.setItem('lumenreel_beyond.best20', JSON.stringify({n: {wrecks: 3, stars: 100, shot: 50, clears: 1}})); LRB.toTitle()")
        page.wait_for_timeout(200)
        ok('荒海のボタンがある', press('hard'))
    t0 = time.time()
    done = set()
    seen_banner = set()
    nights_seen = set()
    last_scene = None
    it = 0
    while time.time() - t0 < a.max_min * 60:
        it += 1
        s = st()
        if s['scene'] != last_scene:
            print('scene', s['scene'], 'night', s['night'], 'coins', s['coins'], 'shop', s['shop'], flush=True)
            last_scene = s['scene']
            if s['scene'] == 'shop' and s['shop'] == 'cargo': shot('cargo_n%d' % s['night'])
        # 演出の撮影
        bn = page.evaluate('LRB.V.banner && LRB.V.banner.str')
        if bn and bn not in seen_banner:
            seen_banner.add(bn); page.wait_for_timeout(150); shot('banner_%d' % len(seen_banner))
        if s['scene'] == 'play' and s['night'] not in nights_seen and s['phase'] == 'aim' and not s['overlay']:
            nights_seen.add(s['night']); shot('aim_n%d' % s['night'])
        # ---- 途中の確認 ----
        if a.extras and s['scene'] == 'play' and not s['overlay']:
            n, t, ph = s['night'], s['turn'], s['phase']
            if 'card' not in done and n == 1 and ph == 'aim':
                done.add('card')
                press('cell:1:0', need_enabled=False); page.wait_for_timeout(120)
                ok('部品をタップすると説明が出る', st()['card']); shot('card_part')
                L = page.evaluate('LRB.layout()')
                press_at(L['x0'] + L['w'] * 0.6, L['sea']['y'] + 18); page.wait_for_timeout(100)
                ok('もう一度タップで説明が閉じる', not st()['card'])
                sk = next((b for b in buttons() if b['key'].startswith('ship:')), None)
                if sk:
                    press_at(sk['x'], sk['y']); page.wait_for_timeout(120)
                    ok('舟をタップすると説明が出る', st()['card']); shot('card_ship')
                    press_at(L['x0'] + L['w'] * 0.6, L['sea']['y'] + 18); page.wait_for_timeout(80)
                continue
            if 'chart' not in done and n == 1 and t >= 1 and ph == 'ready':
                done.add('chart')
                ok('リール表が開く', press('chart') and st()['overlay'] == 'chart'); shot('chart')
                ok('リール表が閉じる', press('close') and st()['overlay'] is None)
                ok('あそびかたが開く', press('help') and st()['overlay'] == 'help')
                press('htab:ships'); page.wait_for_timeout(80); shot('help_ships')
                ok('あそびかたが閉じる', press('close') and st()['overlay'] is None)
                continue
            if 'hold' not in done and n == 1 and t >= 2 and ph == 'ready':
                done.add('hold')
                before = page.evaluate('LRB.G.S.reels[0].pos')
                ok('固定を押すと固定される', press('hold:0') and page.evaluate('LRB.G.holds[0]'))
                tok = page.evaluate('LRB.G.S.tokens')
                shot('hold_set')
                press('main')
                page.wait_for_timeout(100)
                ok('固定したリールは回らず、ゼンマイを一つ使う', page.evaluate('LRB.G.S.reels[0].pos') == before and page.evaluate('LRB.G.S.tokens') == tok - 1)
                continue
            if 'swipe' not in done and n == 1 and t >= 3 and ph == 'aim' and page.evaluate('LRB.G.S.tokens') >= 1 and not page.evaluate('LRB.V.reels.some(r => r.tw)'):
                done.add('swipe')
                b = find('cell:0:1') or next((x for x in buttons() if x['key'] == 'cell:0:1'), None)
                o0 = page.evaluate('LRB.G.offs[0]')
                swipe(b['x'], b['y'] + 10, -max(60, b['h'] * 0.75))
                page.wait_for_timeout(150)
                ok('リールを上へなぞると一コマずれる', page.evaluate('LRB.G.offs[0]') == o0 + 1, 'offs=%s' % page.evaluate('LRB.G.offs'))
                shot('swipe_nudge')
                continue
            if 'lang' not in done and n == 2 and ph == 'ready':
                done.add('lang')
                before = S()
                press('settings'); press('lang:en'); page.wait_for_timeout(80); shot('settings_en')
                ok('英語に切り替わる', st()['lang'] == 'en')
                press('close'); page.wait_for_timeout(100); shot('play_en')
                ok('言語を替えても進行は変わらない', S() == before)
                continue
            if 'lang2' not in done and n == 3 and ph == 'ready':
                done.add('lang2')
                press('settings'); press('lang:ja'); press('close')
                ok('日本語に戻る', st()['lang'] == 'ja')
                continue
            if 'rotate' not in done and n == 3 and t >= 2 and ph == 'ready':
                done.add('rotate')
                before = S()
                page.set_viewport_size({'width': vh, 'height': vw}); page.wait_for_timeout(250); shot('rotate_land')
                ok('向きを変えても状態は同じ（横）', S() == before and page.evaluate('LRB.layout().mode') != ('portrait' if vh > vw else 'landscape'))
                page.set_viewport_size({'width': vw, 'height': vh}); page.wait_for_timeout(250)
                ok('元の向きに戻しても状態は同じ', S() == before)
                continue
        if a.extras and s['scene'] == 'shop' and s['shop'] == 'advance' and 'reload' not in done:
            done.add('reload')
            ok('工房からも設定を開ける', press('settings') and st()['overlay'] == 'settings')
            press('lang:en'); press('close')
            before = S()
            collect()
            page.reload(); page.wait_for_timeout(500)
            try: page.wait_for_function("window.LRB && LRB.buttons().some(b => b.key === 'continue')", timeout=15000)
            except Exception: pass
            page.evaluate(BOT); botflags()
            ok('再読みこみ後も英語のまま（言語が保存されている）', st()['lang'] == 'en'); shot('title_en_after_reload')
            ok('再読みこみ後のタイトルに「つづきから」がある', press('continue'))
            page.wait_for_timeout(200)
            ok('「つづきから」で工房に戻り、状態が同じ', st()['scene'] == 'shop' and S() == before)
            shot('shop_en_continue')
            press('settings'); press('lang:ja'); press('close')
            ok('工房で日本語に戻せる', st()['lang'] == 'ja')
            continue
        # ---- 失敗・やり直し ----
        if s['overlay'] == 'fail' and 'failshot' not in done:
            done.add('failshot'); page.wait_for_timeout(400); shot('fail')
            before = page.evaluate('({c: LRB.G.S.coins, r: LRB.G.S.retries, n: LRB.G.S.night})')
            gift = page.evaluate('LRB.F.retryGift(LRB.G)')
            snapCoins = page.evaluate('JSON.parse(LRB.G.snap).coins')
            ok('失敗の画面に「工房で準備し直す」がある', press('failGo'))
            page.wait_for_timeout(200)
            after = page.evaluate('({c: LRB.G.S.coins, r: LRB.G.S.retries, n: LRB.G.S.night, scene: LRB.V.scene, mode: LRB.G.shop && LRB.G.shop.mode})')
            ok('失敗→差し入れ→同じ夜の工房へ', after['scene'] == 'shop' and after['mode'] == 'retry' and after['n'] == before['n'] and after['r'] == before['r'] + 1 and after['c'] == snapCoins + gift, json.dumps(after, ensure_ascii=False))
            shot('retry_shop')
            continue
        if a.until_retries and page.evaluate('LRB.G.S ? LRB.G.S.retries : 0') >= a.until_retries and s['scene'] == 'play' and s['phase'] == 'ready':
            print('やり直しの回数に達したので止める'); break
        # ---- ダブルタップ・二度押し ----
        if a.extras and s['scene'] == 'play' and not s['overlay'] and s['phase'] == 'aim' and s['night'] == 2 and 'dbl_fire' not in done and not page.evaluate('LRB.V.reels.some(r => r.tw)'):
            done.add('dbl_fire')
            b = find('main'); t1 = page.evaluate('LRB.G.S.turn')
            press_at(b['x'], b['y']); page.wait_for_timeout(35); press_at(b['x'], b['y'])
            for _ in range(80):
                if page.evaluate('LRB.G.phase') in ('ready', 'shop', 'dawn', 'fail'): break
                page.wait_for_timeout(60)
            ok('「光を放つ」を二度押ししても、照射は一回だけ', page.evaluate('LRB.G.S.turn') == t1 + 1)
            continue
        if a.extras and s['scene'] == 'shop' and s['shop'] == 'advance' and s['night'] == 2 and 'dbl_shop' not in done:
            done.add('dbl_shop')
            if page.evaluate('LRB.layout().mode') == 'portrait': press('stab:tools')
            press('tool:wick'); src0 = page.evaluate('LRB.G.S.src'); c0 = page.evaluate('LRB.G.S.coins'); wp = page.evaluate('LRB.LR.wickPrice(LRB.G.S)')
            b = find('buy')
            if b and c0 >= wp:
                press_at(b['x'], b['y']); page.wait_for_timeout(40); press_at(b['x'], b['y']); page.wait_for_timeout(120)
                ok('「買う」を二度押ししても、一回だけ買う', page.evaluate('LRB.G.S.src') == src0 + 1 and page.evaluate('LRB.G.S.coins') == c0 - wp)
            else:
                print('  （貨幣が足りないので、二度押しの確認は省略）')
            if page.evaluate('LRB.layout().mode') == 'portrait': press('stab:parts')
            k = page.evaluate('LRB.G.S.offers.findIndex(o => !o.sold)')
            cell = page.evaluate('(() => { const S = LRB.G.S, t = S.offers[%d].t; for (let c = 0; c < S.reels.length; c++) for (let i = 0; i < S.reels[c].strip.length; i++) { const x = S.reels[c].strip[i]; if (x.t !== "blank" && x.t !== t) return [c, i, x.t]; } return null; })()' % k)
            if k >= 0 and cell:
                press('offer:%d' % k)
                b = find('scell:%d:%d' % (cell[0], cell[1]))
                press_at(b['x'], b['y']); page.wait_for_timeout(40); press_at(b['x'], b['y']); page.wait_for_timeout(120)
                ok('取り替えの確認は、ダブルタップでは決まらない', page.evaluate('LRB.G.S.reels[%d].strip[%d].t' % (cell[0], cell[1])) == cell[2] and page.evaluate('!!LRB.G.shop.held'))
                page.wait_for_timeout(400); press_at(b['x'], b['y']); page.wait_for_timeout(120)
                ok('間をおいてもう一度押すと取り替わる', page.evaluate('LRB.G.S.reels[%d].strip[%d].t' % (cell[0], cell[1])) != cell[2])
            # 「最初からやり直す」も二段階（すぐの二度押しでは戻らない）
            c1 = page.evaluate('LRB.G.S.coins')
            if page.evaluate('LRB.layout().mode') == 'portrait': press('stab:tools')
            b = find('tool:undoAll'); press_at(b['x'], b['y']); page.wait_for_timeout(40); press_at(b['x'], b['y']); page.wait_for_timeout(120)
            ok('「最初からやり直す」はダブルタップでは戻らない', page.evaluate('LRB.G.S.coins') == c1)
            page.wait_for_timeout(400); press_at(b['x'], b['y']); page.wait_for_timeout(150)
            ok('間をおいて押すと、工房に入ったときに戻る', page.evaluate('JSON.stringify(LRB.G.S) === LRB.G.shop.entry'))
            if page.evaluate('LRB.layout().mode') == 'portrait': press('stab:parts')
            continue
        # ---- Phase 2A：無料の組み替え・取り消し・試し照射（実際のタップ／クリック）----
        if a.extras and s['scene'] == 'shop' and s['shop'] == 'advance' and s['night'] in (3, 4) and ('ws2a_%d' % s['night']) not in done:
            done.add('ws2a_%d' % s['night'])
            nn = s['night']
            PARTS = '(S => S.reels.map(r => r.strip.map(c => c.t + ":" + c.lv + ":" + (c.n || 0))).flat().sort().join(","))(LRB.G.S)'
            p0 = page.evaluate(PARTS); c0 = page.evaluate('LRB.G.S.coins'); s0 = S()
            pick = page.evaluate('(() => { const S = LRB.G.S; for (let c = 0; c < S.reels.length; c++) for (let i = 0; i < S.reels[c].strip.length; i++) if (S.reels[c].strip[i].t !== "blank") return [c, i]; return null; })()')
            dst = [len(page.evaluate('LRB.G.S.reels')) - 1, 2]
            if pick:
                press('scell:%d:%d' % tuple(pick), need_enabled=False); shot('ws_pick_n%d' % nn)
                ok('第%d夜の工房：部品を押すと選ばれる' % nn, page.evaluate('LRB.G.shop.held && LRB.G.shop.held.kind') == 'move')
                press('scell:%d:%d' % tuple(dst), need_enabled=False); page.wait_for_timeout(120); shot('ws_moved_n%d' % nn)
                ok('別のリールへ移すと入れ替わり、貨幣は減らない', page.evaluate(PARTS) == p0 and page.evaluate('LRB.G.S.coins') == c0 and S() != s0)
                s1 = S()
                ok('「取り消し」で元に戻る', press('mvUndo') and S() == s0)
                ok('「やり直し」で入れ替えた状態に戻る', press('mvRedo') and S() == s1)
                if not a.mobile:
                    # マウスのドラッグでも入れ替えられる
                    b1 = find('scell:%d:%d' % tuple(dst), False); b2 = find('scell:0:%d' % (4 if nn == 3 else 5), False)
                    page.mouse.move(b1['x'], b1['y']); page.mouse.down()
                    for k in range(1, 9): page.mouse.move(b1['x'] + (b2['x'] - b1['x']) * k / 8, b1['y'] + (b2['y'] - b1['y']) * k / 8); page.wait_for_timeout(16)
                    shot('ws_drag_n%d' % nn)
                    page.mouse.up(); page.wait_for_timeout(120)
                    ok('マウスでつかんで別のコマへ落とすと入れ替わる（無料）', page.evaluate(PARTS) == p0 and page.evaluate('LRB.G.S.coins') == c0 and S() != s1 and page.evaluate('LRB.G.shop.hist.length') == 2)
            ok('リール名を押すと、そのリールの中身が出る', press('reel:0', need_enabled=True) and page.evaluate('LRB.V.shopUI.reelInfo') == 0); shot('ws_reelinfo_n%d' % nn)
            press('reel:0')
            # 試し照射
            sg = page.evaluate('JSON.stringify(LRB.G)'); rs0 = page.evaluate('LRB.G.S.rs')
            ok('「試し照射」で光学実験室が開く', press('lab') and page.evaluate('LRB.V.shopUI.lab === true')); shot('lab_open_n%d' % nn)
            for k in range(3):
                press('labSpin'); page.wait_for_timeout(1400 if not a.fast else 500)
                if k == 1: press('lhold:0'); press('lup:1'); press('ldn:2'); page.wait_for_timeout(200)
                press('labShine'); page.wait_for_timeout(2200 if not a.fast else 900)
                if k == 0: shot('lab_shine_n%d' % nn)
            ok('試し照射を 3 回しても、本番の状態（乱数・リールの停止位置・種火を含む）は同じ', page.evaluate('JSON.stringify(LRB.G)') == sg and page.evaluate('LRB.G.S.rs') == rs0)
            ok('実験室では、比べる基準（変更前）を持っている', page.evaluate('!!(LRB.lab && LRB.lab.base)'))
            ok('「基準にする」が押せる', press('labBase'))
            ok('「工房へ」で工房に戻る', press('labBack') and page.evaluate('LRB.V.shopUI.lab === false'))
            # 組み替えてから実験室に戻ると、最新の組み立てが反映され、変更前と比べられる
            if pick:
                press('scell:%d:%d' % tuple(dst), need_enabled=False); press('scell:%d:%d' % tuple(pick), need_enabled=False); page.wait_for_timeout(100)
                press('lab'); page.wait_for_timeout(150)
                ok('実験室に工房の最新の組み立てが反映される', page.evaluate('JSON.stringify(LRB.lab.S.reels.map(r => r.strip)) === JSON.stringify(LRB.G.S.reels.map(r => r.strip.map(c => { const x = Object.assign({}, c); delete x.gull; return x; })))'))
                ok('基準と違う組み立てなら、変更前との比較が出る', page.evaluate('!LRLAB.compare(LRB.lab).same'))
                shot('lab_compare_n%d' % nn)
                press('labShine'); page.wait_for_timeout(2200 if not a.fast else 900); shot('lab_compare_shine_n%d' % nn)
                press('labBack')
            continue
        # ---- キーボード ----
        if a.keys and s['scene'] == 'play' and not s['overlay'] and s['night'] == 1 and 'keys' not in done and s['phase'] == 'ready' and s['turn'] >= 1:
            done.add('keys')
            page.keyboard.press('Digit1'); page.wait_for_timeout(60)
            ok('キー 1 で一本目を固定', page.evaluate('LRB.G.holds[0]'))
            page.keyboard.press('Digit1'); page.wait_for_timeout(60)
            ok('もう一度 1 で固定を外す', not page.evaluate('LRB.G.holds[0]'))
            page.keyboard.press('Space')
            for _ in range(60):
                if page.evaluate('LRB.G.phase') == 'aim' and not page.evaluate('LRB.V.reels.some(r => r.tw)'): break
                page.wait_for_timeout(60)
            ok('スペースで回る（止まると見こみが出る）', page.evaluate('LRB.G.phase') == 'aim')
            page.keyboard.press('KeyQ'); page.wait_for_timeout(200)
            ok('Q で一本目を上へずらす', page.evaluate('LRB.G.offs[0]') == 1)
            page.keyboard.press('KeyA'); page.wait_for_timeout(200)
            ok('A で戻す', page.evaluate('LRB.G.offs[0]') == 0)
            m0 = page.evaluate('SND.muted'); page.keyboard.press('KeyM'); page.wait_for_timeout(50)
            ok('M で音を切り替え', page.evaluate('SND.muted') != m0); page.keyboard.press('KeyM')
            page.keyboard.press('Space'); page.wait_for_timeout(100)
            ok('スペースで光を放つ', page.evaluate('LRB.G.phase') in ('fire', 'ready'))
            continue
        # ---- 読みこみ直し（つづきから） ----
        if a.reloads:
            kind = None
            if s['scene'] == 'play' and s['overlay'] == 'intro': kind = 'intro'
            elif s['scene'] == 'play' and s['overlay'] == 'dawn': kind = 'dawn'
            elif s['scene'] == 'play' and s['overlay'] == 'fail': kind = 'fail'
            elif s['scene'] == 'play' and not s['overlay'] and s['phase'] == 'aim' and s['night'] >= 2: kind = 'aim'
            elif s['scene'] == 'play' and not s['overlay'] and s['phase'] == 'fire' and s['night'] >= 2: kind = 'fire'
            elif s['scene'] == 'shop' and s['shop'] == 'cargo': kind = 'cargo'
            elif s['scene'] == 'shop' and s['shop'] in ('advance', 'retry') and s['night'] >= 3: kind = 'shop'
            if kind and ('rl_' + kind) not in done:
                done.add('rl_' + kind)
                pre = page.evaluate("(() => { const G2 = LRF.create({}); const raw = localStorage.getItem('lumenreel_beyond.save'); const r = LRF.restore(G2, raw); "
                                    "return { same: JSON.stringify(G2.S) === JSON.stringify(LRB.G.S), coins: LRB.G.S.coins, stars: LRB.G.S.stars, guided: LRB.G.S.guided, night: LRB.G.S.night, turn: LRB.G.S.turn, mode: r.mode }; })()")
                collect()
                page.reload(); page.wait_for_timeout(500)
                # 重い処理と並べて動かすと、読みこみに 0.5 秒より長くかかることがある。タイトルの「つづきから」が出るまで待つ
                try: page.wait_for_function("window.LRB && LRB.buttons().some(b => b.key === 'continue')", timeout=15000)
                except Exception: pass
                page.evaluate(BOT)  # 読みこみ直すと自動操作の台本が消えるので入れ直す（記録係は init script なので残る）
                botflags()
                ok('読みこみ直し（%s）：つづきからが出る' % kind, press('continue'))
                page.wait_for_timeout(300)
                post = page.evaluate("({ coins: LRB.G.S.coins, stars: LRB.G.S.stars, guided: LRB.G.S.guided, night: LRB.G.S.night, turn: LRB.G.S.turn, scene: LRB.V.scene, phase: LRB.G.phase })")
                ok('読みこみ直し（%s）：保存＝その時点の状態' % kind, pre['same'], json.dumps(pre, ensure_ascii=False))
                ok('読みこみ直し（%s）：貨幣・星・救助が増えも減りもしない' % kind, (post['coins'], post['stars'], post['guided'], post['night']) == (pre['coins'], pre['stars'], pre['guided'], pre['night']), json.dumps([pre, post], ensure_ascii=False))
                print('reload', kind, pre['mode'], '->', post['scene'], post['phase'], flush=True)
                shot('reload_' + kind)
                continue
        # ---- Phase 3F-2：鏡の回転（実際のタップ／クリック）----
        if a.rot and s['scene'] == 'play' and not s['overlay'] and s['phase'] == 'aim' and 'rot1' not in done and not page.evaluate('LRB.V.reels.some(r => r.tw)'):
            fl = page.evaluate('(() => { const G = LRB.G; return LRB.LR.flippable(LRB.LR.windowOf(G.S, G.offs)).filter(b => !G.flips.length); })()')
            if len(fl) >= 2 and page.evaluate('LRB.G.offs.every(o => o === 0) && LRB.G.S.tokens >= 1'):
                done.add('rot1')
                k1, k2 = 'cell:%d:%d' % (fl[0] // 3, fl[0] % 3), 'cell:%d:%d' % (fl[1] // 3, fl[1] % 3)
                U = 'LRB.F.usedTokens(LRB.G)'; P = 'JSON.stringify(LRB.V.pv.res.exits)'
                u0 = page.evaluate(U); p0 = page.evaluate(P); shot('rot_before_n%d' % s['night'])
                ok('鏡のコマは、狙いの段階で押せる（回せる）', find(k1) is not None)
                press(k1); page.wait_for_timeout(120); page.evaluate('LRB.hold && LRB.step(1, 0.05)'); shot('rot_one_n%d' % s['night'])
                ok('1 個めの回転は無料（予定のゼンマイが増えない）', page.evaluate('LRB.G.flips.length') == 1 and page.evaluate(U) == u0)
                ok('回した鏡で、見こみの光がすぐ変わる（またはそのまま）', isinstance(page.evaluate(P), str))
                page.wait_for_timeout(350)
                press(k2); page.wait_for_timeout(120); shot('rot_two_n%d' % s['night'])
                ok('2 個めの回転でゼンマイ 1 の予定', page.evaluate('LRB.G.flips.length') == 2 and page.evaluate(U) == u0 + 1, 'used=%s' % page.evaluate(U))
                page.wait_for_timeout(350)
                press(k1); page.wait_for_timeout(120)
                ok('もう一度押すと取り消し（予定のゼンマイが 1 減る）', page.evaluate('LRB.G.flips.length') == 1 and page.evaluate(U) == u0)
                # すぐの二度押しは一回ぶん（誤操作の防止）
                b = find(k2); press_at(b['x'], b['y']); page.wait_for_timeout(40); press_at(b['x'], b['y']); page.wait_for_timeout(120)
                ok('同じ鏡のすばやい二度押しは一回ぶん', page.evaluate('LRB.G.flips.length') == 0)
                if a.mobile:
                    # 鏡のコマを縦になぞると、回らずにずれる
                    bb = find(k1, need_enabled=False); o0 = page.evaluate('JSON.stringify(LRB.G.offs)')
                    swipe(bb['x'], bb['y'] + 8, -max(60, bb['h'] * 0.75)); page.wait_for_timeout(200)
                    ok('鏡のコマを縦になぞると、回らずにずれる', page.evaluate('LRB.G.flips.length') == 0 and page.evaluate('JSON.stringify(LRB.G.offs)') != o0)
                ok('最後は予約なし・見こみは元どおり', page.evaluate('LRB.G.flips.length') == 0 and (page.evaluate(P) == p0 or not page.evaluate('LRB.G.offs.every(o => o === 0)')))
                page.evaluate('__bot.planTurn = null')   # ずらしが変わったので、台本を立て直す
                continue
        # ---- ふつうの進行 ----
        act = page.evaluate('__bot.act()')
        if act.get('done'):
            break
        if 'btn' in act:
            if not press(act['btn'], tries=8):
                page.wait_for_timeout(80)
        elif 'key' in act:
            page.keyboard.press(act['key']); page.wait_for_timeout(60)
        else:
            page.wait_for_timeout(act.get('wait', 80))
    s = st()
    collect()
    page.wait_for_timeout(2600 if a.fast else 3500)
    shot('ending')
    res = page.evaluate('({scene: LRB.V.scene, S: LRB.G.S, best: localStorage.getItem("lumenreel_beyond.best20"), save: localStorage.getItem("lumenreel_beyond.save"), orig: localStorage.getItem("lumenreel.save"), log: LRB.exportLog()})')
    if a.botlog:
        with open(a.botlog, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(res['log'], f, ensure_ascii=False, indent=1)
    S_ = res['S']
    if not a.until_retries:
        ok('結末まで到達した', res['scene'] == 'ending', '経過 %.0f 秒' % (time.time() - t0))
        ok('記録が保存された', res['best'] is not None)
        ok('結末で途中の保存が消えた', res['save'] is None)
    ok('原版の保存データには触れていない', res['orig'] is None)
    print('結果: 第 %d 夜・難破 %d・導いた舟 %d（港へ帰した舟 %d）・星明かり %d・やり直し %d・ゾロ目 %d・最大の光 %d・経過 %.0f 秒' % (S_['night'], S_['wrecks'], S_['guided'], S_['guidedBoats'], S_['stars'], S_['retries'], S_['zoros'], S_['bestShot'], time.time() - t0))
    if a.rot or a.optics:
        tt = (res['log'] or {}).get('totals') or {}
        print('回転: 鏡を回した %s 個（回した手番 %s・無料 %s・ゼンマイを使った %s 個・使ったゼンマイ %s）・集光器が光を集めた %s 回' % (tt.get('flips'), tt.get('flipTurns'), tt.get('flipFree'), tt.get('flipPaid'), tt.get('flipTok'), tt.get('colMerge')))
    browser.close()

uniq = list(dict.fromkeys(errors))
ok('コンソールのエラーなし', not uniq, ' / '.join(uniq[:3]))
bt = list(dict.fromkeys(badtext))
ok('画面の文字に undefined・NaN が出ない', not bt, ' / '.join(bt[:3]))
if a.log:
    with open(a.log, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(flog, f, ensure_ascii=False)
    print('呼び出しの記録:', len(flog), '件 →', a.log)
ng = [c for c in checks if not c[1]]
print('確認 %d 件中 NG %d 件' % (len(checks), len(ng)))
sys.exit(1 if ng else 0)
