# まちかけら：不具合2件（2026-12-12）のブラウザ回帰テスト
#   ① かけらを持ったまま章が進み、市の品が入れ替わると、プレビューと違う施設が建っていた
#   ② 家がなく、コインも尽きると、収入がなくなり先へ進めなかった
# 使い方: python tools/regress_browser.py [--shots DIR] [--old-save FILE]
#   街は tools/regress_states.js でつくり、localStorage に入れて「つづきから」で読み込む。
#   市のカード・回転（R）・マップ・速さ・入れ替え・取り消し・取り壊しはすべて実際のクリックとキー。
#   検証用の窓口（MK31）は、カメラ合わせ・状態の読み取り・章を進める一押し（家の段階を1つ上げる）・速さ8倍にだけ使う。
#   --old-save には、修正前のコードで保存した詰みの街（SIM.save の文字列）を渡せる。
import argparse, json, os, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri()
ap = argparse.ArgumentParser()
ap.add_argument('--shots', default='')
ap.add_argument('--old-save', default='')
a = ap.parse_args()

ST = json.loads(subprocess.run(['node', 'tools/regress_states.js'], cwd=ROOT, capture_output=True, text=True, encoding='utf-8').stdout)
REWARD = ST['rewards']
HINTS = json.dumps({k: 1 for k in ['start', 'hold', 'bellhold', 'placed', 'grow', 'unlock', 'bell', 'alerts']})
results = []


def check(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('OK  ' if cond else 'NG  ') + name + (('  ' + str(detail)) if detail else ''), flush=True)


def shot(pg, name):
    if a.shots:
        os.makedirs(a.shots, exist_ok=True)
        pg.screenshot(path=os.path.join(a.shots, name + '.png'))


def to_title(pg):
    # 遊んでいる街はページを離れるときに自動で保存されるので、いったん空のページへ移ってからタイトルを開く
    pg.goto('about:blank')
    pg.goto(URL)
    pg.wait_for_timeout(300)


def boot(pg, sim):
    save = json.dumps({'v': 1, 'sim': sim, 'speed': 1, 'at': 0})
    to_title(pg)
    pg.evaluate('([s, h]) => { localStorage.clear(); localStorage.setItem("mk31_save_v1", s); localStorage.setItem("mk31_hints_v1", h); }', [save, HINTS])
    pg.reload()
    pg.wait_for_timeout(500)
    pg.click('#btn-continue')
    pg.wait_for_timeout(500)


def S(pg, expr):
    return pg.evaluate('(() => { const S = MK31.G.S, G = MK31.G, SIM = MK31.SIM; return ' + expr + '; })()')


def snap(pg):
    return S(pg, '({ coins: S.coins, rent: S.stats.rentTotal, placed: S.stats.placed, pieces: Object.keys(S.pieces).length, ch: S.ch, found: Object.keys(S.found).length, bought: S.bought, offers: S.offers.map(o => o && o.tpl + ":" + o.price), houses: Object.values(S.bs).filter(b => b.t === "house").length })')


def spot_for_hold(pg, x0=16, y0=14):
    return S(pg, f'''(() => {{
      const h = G.hold; if (!h) return null;
      for (let r = 0; r < 16; r++) for (let y = {y0} - r; y <= {y0} + r; y++) for (let x = {x0} - r; x <= {x0} + r; x++)
        if (SIM.canPlace(S, SIM.cellsAt(h.tpl, h.rot, x, y)).ok) return [x, y];
      return null; }})()''')


def hover_cell(pg, x, y):
    pg.evaluate(f'MK31.focus({x}, {y}, Math.max(MK31.G.cam.cs, 34))')
    pt = pg.evaluate(f'MK31.cellScreen({x}, {y})')
    pg.mouse.move(pt['x'] + 3, pt['y'] + 3, steps=2)
    pg.mouse.move(pt['x'], pt['y'], steps=2)
    pg.wait_for_timeout(120)
    return pt


def card_price(pg, k):
    return pg.evaluate(f'(() => {{ const c = document.querySelector(\'.card[data-k="{k}"] .price\'); return c ? c.textContent.trim() : null; }})()')


def pick(pg, k, rot=0):
    pg.click(f'.card[data-k="{k}"]')
    pg.wait_for_timeout(80)
    for _ in range(rot):
        pg.keyboard.press('r')
    pg.wait_for_timeout(60)
    return S(pg, 'G.hold && { k: G.hold.k, tpl: G.hold.tpl, rot: G.hold.rot, price: G.hold.price }')


def place_here(pg, pt):
    pg.mouse.click(pt['x'], pt['y'])
    pg.wait_for_timeout(120)


def set_speed(pg, sp):
    # 速さはキー（1〜3）で変える（マウスを動かすと、持っているかけらのプレビューが消えるため）。8倍は検証用
    pg.keyboard.press(str(min(3, sp)))
    if sp > 3:
        pg.evaluate(f'MK31.G.speed = {sp}')


def pause(pg):
    if not S(pg, 'G.paused'):
        pg.keyboard.press(' ')
    pg.wait_for_timeout(60)


def stale_ui(pg):
    # 持つのをやめたあと、古いプレビュー・配送線・選択の印が残っていないか
    return S(pg, '({ hold: G.hold, pv: G.pv, sel: document.querySelectorAll(".card.sel").length, cls: document.getElementById("game") ? document.getElementById("game").className : document.querySelector("canvas").className, keys: document.getElementById("keys").classList.contains("show"), info: !document.getElementById("info").classList.contains("hidden") })')


def wait_ch(pg, ch, ms):
    t = 0
    while t < ms:
        if S(pg, 'S.ch') >= ch:
            return True
        pg.wait_for_timeout(100)
        t += 100
    return False


def repick_and_place(pg, k, rot, tag):
    # 入れ替わった市から選び直して置く：プレビューどおりの施設が、カードの値段で建つか
    pause(pg)
    pg.wait_for_timeout(1000)  # 章が進んで 1.2 秒後に、カメラが新しい土地へ動きはじめる
    b = snap(pg)
    price_txt = card_price(pg, k)
    h = pick(pg, k, rot)
    off = S(pg, f'S.offers[{k}] && {{ tpl: S.offers[{k}].tpl, price: S.offers[{k}].price }}')
    check(f'{tag} 選び直したかけらが今の市の品と同じ', h and off and h['tpl'] == off['tpl'] and h['price'] == off['price'] and price_txt == str(off['price']), (h, off, price_txt))
    at = spot_for_hold(pg)
    pt = hover_cell(pg, at[0], at[1])
    # 土地が開いたあとの自動のカメラ移動が終わるのを待ってから、見えているプレビューを記録して置く
    pg.wait_for_function('!MK31.G.camT', timeout=4000)
    pg.wait_for_timeout(100)
    pv = S(pg, 'G.pv && { ok: G.pv.ok, cells: G.pv.cells.map(c => c.x + "," + c.y + ":" + c.k) }')
    place_here(pg, pt)
    a2 = snap(pg)
    built = S(pg, '(() => { const p = S.pieces[Math.max(...Object.keys(S.pieces).map(Number))]; return { tpl: p.tpl, cells: p.bids.map(id => { const q = S.bs[id]; return q.x + "," + q.y + ":" + q.t; }) }; })()')
    meisho = (a2['found'] - b['found']) * 8
    check(f'{tag} プレビューと同じ施設が建つ', pv and pv['ok'] and built['tpl'] == h['tpl'] and sorted(built['cells']) == sorted(pv['cells']), (h['tpl'], built, pv))
    check(f'{tag} カードの値段どおりに払う', abs(a2['coins'] - (b['coins'] - off['price'] + meisho)) < 1e-6 and a2['placed'] == b['placed'] + 1, (b['coins'], off['price'], a2['coins'], meisho))


def transition_case(pg, name, sim, k, rot, speed, trig=None, ch_from=1, off_map=False, wait_ms=6000):
    boot(pg, sim)
    pause(pg)  # かけらを持って場所を決めるまでは止めておく
    b = snap(pg)
    h = pick(pg, k, rot)
    price_txt = card_price(pg, k)
    check(f'{name} かけらを持つ', h and h['k'] == k and str(h['price']) == price_txt, (h, price_txt))
    if not h:
        return None, None
    at = spot_for_hold(pg)
    pt = hover_cell(pg, at[0], at[1])
    pv = S(pg, 'G.pv && G.pv.cells.map(c => c.k).join()')
    want = S(pg, f'SIM.cellsAt("{h["tpl"]}", {h["rot"]}, {at[0]}, {at[1]}).map(c => c.k).join()')
    check(f'{name} プレビューは持っているかけら', pv == want, (pv, want))
    if name.startswith('第4→5章(自然') and a.shots:
        shot(pg, 'r1_hold_before')
    if off_map:
        g = pg.evaluate('(() => { const r = document.getElementById("goal").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()')
        pg.mouse.move(g['x'], g['y'], steps=3)
        pg.wait_for_timeout(80)
    set_speed(pg, speed)
    if trig:
        pg.evaluate(f'MK31.G.S.bs[{trig["id"]}].lv = {trig["lv"]}')
    moved = wait_ch(pg, ch_from + 1, wait_ms)
    pg.wait_for_timeout(250)
    a1 = snap(pg)
    check(f'{name} 章が進み、市の品が入れ替わる', moved and a1['offers'] != b['offers'], (b['ch'], a1['ch'], b['offers'], a1['offers']))
    old_tpl, new_tpl = h['tpl'], S(pg, f'S.offers[{k}] && S.offers[{k}].tpl')
    ui = stale_ui(pg)
    check(f'{name} 持っていたかけらを手放す（古いプレビュー・選択の印が残らない）', ui['hold'] is None and ui['pv'] is None and ui['sel'] == 0 and 'holding' not in (ui['cls'] or '') and not ui['keys'] and not ui['info'], ui)
    note = S(pg, 'G.floats.filter(f => f.text && f.text.indexOf("新しい品") >= 0).map(f => ({ screen: !!f.screen }))')
    check(f'{name} 「新しい品が届いた」と知らせる（市のカードの上）', len(note) == 1 and note[0]['screen'], note)
    gained = REWARD[ch_from] + (a1['rent'] - b['rent'])
    check(f'{name} コインは減らない（章のごほうび・家賃のみ増える）', abs(a1['coins'] - (b['coins'] + gained)) < 1e-6 and a1['placed'] == b['placed'] and a1['pieces'] == b['pieces'], (b['coins'], a1['coins'], gained))
    if name.startswith('第4→5章(自然') and a.shots:
        pg.wait_for_timeout(500)
        shot(pg, 'r1_after_transition')
    # 手放したあとにマップをクリックしても、何も建たない
    pt2 = hover_cell(pg, at[0], at[1])
    place_here(pg, pt2)
    a2 = snap(pg)
    check(f'{name} 手放したあとのクリックで何も建たない', a2['placed'] == a1['placed'] and a2['pieces'] == a1['pieces'], (a1['placed'], a2['placed']))
    repick_and_place(pg, k, rot, name)
    return old_tpl, new_tpl


def main():
    with sync_playwright() as p:
        br = p.chromium.launch(channel='msedge', headless=True)
        pg = br.new_page(viewport={'width': 1280, 'height': 720})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(URL)
        pg.wait_for_timeout(300)

        # ---------- 不具合① ----------
        pairs = []
        names = {1: '第2→3章', 2: '第3→4章', 3: '第4→5章'}
        for idx in (1, 2, 3):
            st = ST[f'pre{idx}']
            # 枠0：回さず・ふつうの速さ／枠1：1回まわし・とても速い／枠2：3回まわし・8倍速、マウスはマップの外
            for k, rot, sp, off in ((0, 0, 1, False), (1, 1, 3, False), (2, 3, 8, True)):
                pairs.append(transition_case(pg, f'{names[idx]}(枠{k}・回転{rot}・速さ{sp})', st['save'], k, rot, sp, trig=st['trig'], ch_from=idx, off_map=off))
        for idx in (1, 2, 3):
            st = ST[f'nat{idx}']
            if not st:
                check(f'{names[idx]}(自然) の街がつくれた', False)
                continue
            pairs.append(transition_case(pg, f'{names[idx]}(自然・シード{st["seed"]}・枠{idx - 1})', st['save'], idx - 1, idx, 8, ch_from=idx, wait_ms=20000))
            if idx == 3:
                # そのまま第5章：鐘楼のおくりものを置く
                pause(pg)
                h = pick(pg, 'bell')
                at = spot_for_hold(pg, 20, 12)
                pt = hover_cell(pg, at[0], at[1])
                place_here(pg, pt)
                bs = S(pg, '({ bellId: S.bellId, offer: !!S.bellOffer, t: S.bs[S.bellId] && S.bs[S.bellId].t })')
                check('第5章 鐘楼を置ける（おくりものは消える）', h and h['tpl'] == 'X' and bs['bellId'] and bs['t'] == 'bell' and not bs['offer'], (h, bs))
        diff = sum(1 for o, n in pairs if o != n)
        check(f'新旧で施設が違う場面を含む（{diff}/{len(pairs)}）', diff > 0)

        # 取り消し：置いた直後に、補充された同じ枠のかけらを持ったまま取り消す
        pg.evaluate('MK31.newGame(5)')
        pg.wait_for_timeout(400)
        pause(pg)
        b = snap(pg)
        h0 = pick(pg, 0)
        at = spot_for_hold(pg, 17, 10)
        place_here(pg, hover_cell(pg, *at))
        h1 = pick(pg, 0)
        pg.click('#btn-undo')
        pg.wait_for_timeout(200)
        ui = stale_ui(pg)
        a1 = snap(pg)
        quiet = S(pg, 'G.floats.filter(f => f.text && f.text.indexOf("品") >= 0).length')
        check('取り消し 補充された枠を持ったまま取り消すと、黙って手放す', h1 and h1['tpl'] != h0['tpl'] and ui['hold'] is None and ui['pv'] is None and ui['sel'] == 0 and quiet == 0, (h0, h1, ui))
        check('取り消し 代金と市の並びが戻る', a1['coins'] == b['coins'] and a1['offers'] == b['offers'] and a1['placed'] == b['placed'], (b, a1))
        repick_and_place(pg, 0, 0, '取り消し後')
        # カメラ：かけらを持ったままキーでカメラを動かしても、プレビューはマウスの下のマスにあり、そこに建つ
        h = pick(pg, 1)
        at = spot_for_hold(pg, 20, 8)
        pt = hover_cell(pg, *at)
        cell0 = S(pg, 'G.hover && [G.hover.x, G.hover.y]')
        pg.keyboard.down('d')
        pg.wait_for_timeout(350)
        pg.keyboard.up('d')
        pg.wait_for_timeout(200)
        under = S(pg, '(() => { const r = document.querySelector("canvas").getBoundingClientRect(); return [Math.floor((G.mouse.x - innerWidth / 2) / G.cam.cs + G.cam.x), Math.floor((G.mouse.y - innerHeight / 2) / G.cam.cs + G.cam.y)]; })()')
        hv = S(pg, 'G.hover && [G.hover.x, G.hover.y]')
        pv = S(pg, 'G.pv && G.pv.ok && G.pv.cells.map(c => c.x + "," + c.y + ":" + c.k)')
        check('カメラ キーでカメラが動くと、プレビューもマウスの下のマスへ移る', cell0 != hv and hv == under, (cell0, hv, under))
        if pv:
            place_here(pg, pt)
            built = S(pg, '(() => { const p = S.pieces[Math.max(...Object.keys(S.pieces).map(Number))]; return p.bids.map(id => { const q = S.bs[id]; return q.x + "," + q.y + ":" + q.t; }); })()')
            check('カメラ 見えているプレビューの場所に建つ', sorted(built) == sorted(pv), (pv, built))
        else:
            pg.keyboard.press('Escape')
            check('カメラ 動かした先で置ける場所だった', False, hv)
        # 入れ替え：持ったまま入れ替えると手放す
        h = pick(pg, 1)
        c0 = snap(pg)['coins']
        pg.click('#btn-reroll')
        pg.wait_for_timeout(150)
        ui = stale_ui(pg)
        check('入れ替え 持ったまま入れ替えると手放す（代金2）', h and ui['hold'] is None and ui['pv'] is None and ui['sel'] == 0 and snap(pg)['coins'] == c0 - 2, ui)
        # 置いてすぐ章が進んだあとの取り消し：新しい土地の品は残る
        st = ST['pre1']
        boot(pg, st['save'])
        pause(pg)
        h = pick(pg, 1)
        at = spot_for_hold(pg)
        place_here(pg, hover_cell(pg, *at))
        b = snap(pg)
        pg.keyboard.press(' ')
        pg.evaluate(f'MK31.G.S.bs[{st["trig"]["id"]}].lv = {st["trig"]["lv"]}')
        wait_ch(pg, 2, 3000)
        pause(pg)
        a1 = snap(pg)
        pg.click('#btn-undo')
        pg.wait_for_timeout(200)
        a2 = snap(pg)
        check('取り消し 章で入れ替わった市の品は、取り消しても上書きしない', a1['ch'] == 2 and a2['offers'] == a1['offers'] and a2['placed'] == a1['placed'] - 1, (a1['offers'], a2['offers']))
        check('取り消し 代金は戻る', abs(a2['coins'] - (a1['coins'] + h['price'])) < 1e-6, (a1['coins'], h['price'], a2['coins']))

        # ---------- 不具合② ----------
        # A：新しいゲーム（実際のクリック）で入れ替えを10回
        to_title(pg)
        pg.evaluate('([h]) => { localStorage.clear(); localStorage.setItem("mk31_hints_v1", h); }', [HINTS])
        pg.reload()
        pg.wait_for_timeout(500)
        pg.click('#btn-new')
        pg.wait_for_timeout(600)
        check('②A 新しいゲームではおすそわけは出ない', pg.query_selector('.card[data-k="relief"]') is None)
        n = 0
        for _ in range(12):
            if pg.evaluate('document.getElementById("btn-reroll").disabled'):
                break
            pg.click('#btn-reroll')
            n += 1
            pg.wait_for_timeout(60)
        pg.wait_for_timeout(500)
        b = snap(pg)
        card = pg.query_selector('.card[data-k="relief"]')
        hint = pg.evaluate('document.getElementById("hint").classList.contains("hidden") ? "" : document.getElementById("hint").textContent')
        check('②A 入れ替え10回で残高0・人口0', n == 10 and b['coins'] == 0 and b['houses'] == 0, (n, b))
        check('②A 空くじらのおすそわけが市に届く', card is not None and card_price(pg, 'relief') == 'おすそわけ' and 'おすそわけ' in hint, (card_price(pg, 'relief'), hint))
        shot(pg, 'r2_relief_card')
        pg.hover('.card[data-k="relief"]')
        pg.wait_for_timeout(100)
        info = pg.evaluate('document.getElementById("info").textContent')
        check('②A カードの説明に「空くじらのおすそわけ」', '空くじらのおすそわけ' in info, info[:60])
        h = pick(pg, 'relief', 1)
        at = spot_for_hold(pg, 15, 11)
        pt = hover_cell(pg, *at)
        shot(pg, 'r2_relief_hold')
        place_here(pg, pt)
        a1 = snap(pg)
        check('②A おすそわけ（家×2）を無料で置ける', h and h['tpl'] == 'HH' and a1['houses'] == 2 and a1['coins'] == 0 and a1['bought'] == b['bought'] and a1['offers'] == b['offers'], (h, a1))
        pg.wait_for_timeout(400)
        check('②A 家が建つとおすそわけは消える', pg.query_selector('.card[data-k="relief"]') is None)
        set_speed(pg, 8)
        pg.wait_for_timeout(4500)
        a2 = snap(pg)
        check('②A 朝になると家賃が入る', a2['coins'] >= 2 and a2['rent'] >= 2, a2['coins'])
        # B：シード8で、家のないかけらだけを実際に買って使い切る
        pg.evaluate('MK31.newGame(8)')
        pg.wait_for_timeout(400)
        pause(pg)
        for tpl in ('FFM', 'FFM', 'FoF'):
            k = S(pg, f'S.offers.findIndex(o => o && o.tpl === "{tpl}")')
            h = pick(pg, k)
            at = spot_for_hold(pg, 14, 9)
            place_here(pg, hover_cell(pg, *at))
        b = snap(pg)
        pg.wait_for_timeout(400)
        check('②B シード8で残高0・人口0', b['coins'] == 0 and b['houses'] == 0 and b['placed'] == 3, b)
        check('②B おすそわけが届く', pg.query_selector('.card[data-k="relief"]') is not None)
        # セーブ・ロード：再読み込みして「つづきから」でも届いている
        pg.evaluate('MK31.G.save()')
        pg.reload()
        pg.wait_for_timeout(500)
        pg.click('#btn-continue')
        pg.wait_for_timeout(700)
        check('②B 再読み込み→つづきから でもおすそわけが届いている', pg.query_selector('.card[data-k="relief"]') is not None and snap(pg)['placed'] == 3)
        pause(pg)
        h = pick(pg, 'relief')
        at = spot_for_hold(pg, 15, 11)
        place_here(pg, hover_cell(pg, *at))
        check('②B 読み込んだ街におすそわけを置ける', snap(pg)['houses'] == 2)
        pg.keyboard.press(' ')
        set_speed(pg, 8)
        pg.wait_for_timeout(4500)
        check('②B 家賃が入りはじめる', snap(pg)['coins'] >= 2, snap(pg)['coins'])
        # C：修正前のコードで保存した、詰んだ街
        if a.old_save:
            boot(pg, pathlib.Path(a.old_save).read_text(encoding='utf-8'))
            pg.wait_for_timeout(400)
            ok_card = pg.query_selector('.card[data-k="relief"]') is not None
            pause(pg)
            h = pick(pg, 'relief')
            at = spot_for_hold(pg, 15, 11)
            place_here(pg, hover_cell(pg, *at))
            check('②C 修正前のセーブ（詰み）でも、おすそわけが届いて置ける', ok_card and snap(pg)['houses'] == 2, snap(pg))
        # D：最後の家を取り壊す。くり返しても増えない
        st = ST['lastHouse']
        boot(pg, st['save'])
        pg.wait_for_timeout(400)
        check('②D 家があるときはおすそわけは出ない（残高0でも）', pg.query_selector('.card[data-k="relief"]') is None)
        pause(pg)
        b = snap(pg)
        maxh = 0
        for rep in range(3):
            hx = S(pg, '(() => { const q = Object.values(S.bs).find(x => x.t === "house"); return [q.x, q.y]; })()')
            pg.click('#btn-demolish')
            pt = hover_cell(pg, *hx)
            place_here(pg, pt)
            place_here(pg, pt)
            pg.keyboard.press('Escape')
            pg.wait_for_timeout(400)
            ok_card = pg.query_selector('.card[data-k="relief"]') is not None
            check(f'②D 最後の家を取り壊すと、おすそわけが届く（{rep + 1}回目）', snap(pg)['houses'] == 0 and ok_card, snap(pg))
            h = pick(pg, 'relief')
            at = spot_for_hold(pg, 15, 11)
            place_here(pg, hover_cell(pg, *at))
            maxh = max(maxh, snap(pg)['houses'])
            pg.wait_for_timeout(300)
            check(f'②D 置くと消え、2つめはもらえない（{rep + 1}回目）', pg.query_selector('.card[data-k="relief"]') is None)
        a1 = snap(pg)
        check('②D くり返しても家は2軒まで・コインも市も増えない', maxh == 2 and a1['coins'] == 0 and a1['bought'] == b['bought'] and a1['offers'] == b['offers'], (maxh, a1))
        # E：家があって残高0（ふつうのお金不足）
        boot(pg, ST['housePoor'])
        pg.wait_for_timeout(300)
        check('②E 家があって残高0のときは、おすそわけは出ない', pg.query_selector('.card[data-k="relief"]') is None)
        pg.wait_for_timeout(5500)
        check('②E 翌朝の家賃で戻る', snap(pg)['coins'] >= 2 and pg.query_selector('.card[data-k="relief"]') is None, snap(pg)['coins'])

        check('ページのエラーがない', not errs, errs[:5])
        br.close()
    ng = [r for r in results if not r[1]]
    print(f'\n合計 {len(results)} 件　OK {len(results) - len(ng)}　NG {len(ng)}', flush=True)
    sys.exit(1 if ng else 0)


main()
