"""4画面で初回の章遷移・各章の主・合わせ紋・こだま・地図・終幕を検査。記録は毎回空のブラウザで作る。"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

from restart import KEY, PATHS, gold

ROOT = Path(__file__).resolve().parents[1]
STORY = "onePromptWorlds.beyond6.story."
SIZES = [(375, 667), (390, 844), (1366, 768), (1920, 1080)]


def check(browser, width, height):
    touch = width < 600
    errors = []

    def create_page():
        page = browser.new_page(viewport=dict(width=width, height=height),
                                is_mobile=touch, has_touch=touch, device_scale_factor=2 if touch else 1)
        page.set_default_timeout(5000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        return page

    p = create_page()
    p.goto((ROOT / 'index.html').as_uri())

    def press(selector):
        target = p.locator(selector + ':visible').last
        target.tap() if touch else target.click()

    def button(cmd):
        press(f'[data-cmd="{cmd}"]')

    def tile(pos):
        selector = f'[data-p="{pos}"]'
        if not touch:
            press(selector)
            return
        # 同じ位置が次手の合法手にもなる。再試行を含まない1回のタップで手順を検査する。
        box = p.locator(selector).bounding_box()
        x, y = box['x'] + box['width']/2, box['y'] + box['height']/2
        assert p.evaluate('([x,y])=>document.elementFromPoint(x,y)?.dataset.p', [x,y]) == str(pos)
        p.touchscreen.tap(x,y)

    def saved():
        return p.evaluate('k=>JSON.parse(localStorage.getItem(k))', KEY)

    def story(scene, following=None):
        panel = p.locator(f'.story[data-story="{scene}"]')
        assert panel.is_visible(), (width, scene)
        assert panel.locator('.leafKey').is_visible()
        if scene.startswith('N'):
            # 以前の静止画に相当する終端も確認し、そこから一度見返す。
            button('finish-page')
            assert 'is-still' in panel.get_attribute('class').split()
            assert not panel.locator('.unspoken').count()
            button('finish-page')
            assert 'is-still' not in panel.get_attribute('class').split()
        screen('story-' + scene)
        button('first' if scene == 'prologue' else 'story-next')
        if following:
            assert p.locator(f'.story[data-story="{following}"]').is_visible(), (width, scene, following)
        else:
            assert not p.locator('.story:visible').count()
        assert p.evaluate('k=>localStorage.getItem(k)', STORY + scene) == '1'

    def screen(name):
        if not touch:
            p.mouse.move(2, 2)
        p.wait_for_timeout(115)
        assert p.evaluate("""() => {
          const atlas=document.querySelector('#dialog.atlas.full'),top=atlas?.scrollTop;
          const ok=[...document.querySelectorAll(
            '#dialog,#floorNo,#floorName,#nav,#tools,.row,#guide,.stop,.land,.chartTitle,.atlas .actions,#marque h1,#marque .sub,#board'
        )].every(e=>{
            if(atlas && atlas!==e && atlas.contains(e)){
                e.scrollIntoView({block:'nearest',behavior:'instant'});
                const r=e.getBoundingClientRect(),d=atlas.getBoundingClientRect();
                if(r.top<d.top-1 || r.bottom>d.bottom+1)return false
            }
            const r=e.getBoundingClientRect();
            return !r.width || (r.left>=-1 && r.right<=innerWidth+1 &&
                r.top>=-1 && r.bottom<=innerHeight+1 && e.scrollWidth<=e.clientWidth+1)
          });
          if(atlas)atlas.scrollTop=top;
          return ok
        }"""), (width, name)
        if os.environ.get('SHOTS_DIR'):
            dest = Path(os.environ['SHOTS_DIR']) / str(width)
            dest.mkdir(exist_ok=True, parents=True)
            p.screenshot(path=dest / (name + '.png'), scale='css')

    screen('title')
    button('help')
    screen('help')
    # 小さい画面では文字を縮めずに本文をスクロール。各行と末尾のボタンまで読めること。
    assert p.locator('.skilllist span').count() == 10
    assert p.locator('#dialog').evaluate("""d=>{
        const r=d.getBoundingClientRect();
        const ok=d.scrollTop===0 && d.scrollWidth<=d.clientWidth+1 &&
          [...d.querySelectorAll('.explain>div,.skilllist span,.actions button')].every(el=>{
            el.scrollIntoView({block:'nearest',behavior:'instant'});
            const t=el.getBoundingClientRect();
            return t.left>=r.left-1 && t.top>=r.top-1 && t.bottom<=r.bottom+1 &&
              t.right<=r.right+1 && el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1
          });
        d.scrollTop=0;
        return ok;
    }"""), (width, '手引きの各行と操作')
    button('close')
    button('begin')
    story('prologue')
    screen('forest')
    button('menu')
    button('map')
    screen('locked')
    button('chapter-4')
    assert p.locator('.stop:disabled').count() == 9
    button('chapter-0')
    button('close')
    button('close')

    # 操作マスのクリックまたはタップだけで新しい面へ。最初の三面は演出を送る。
    def play(code, clear=True):
        moves = saved()['path']
        for src, d in zip(code[::2], code[1::2]):
            pos = p.evaluate("""([key,id,d])=>{
                const v=JSON.parse(localStorage.getItem(key));
                let s=ClockRules.start(Floors.find(l=>l.id===v.id));
                for(const a of v.path)s=ClockRules.play(s,...a).s;
                const move = ClockRules.moves(s).find(a=>a.source===id && a.d===d);
                if (!move) throw Error(JSON.stringify({v,id,d}));
                return move.cells[0]
            }""", [KEY, int(src), int(d)])
            if src != '0':
                press(f'.row[data-id="{src}"]')
            tile(pos)
            # タップから click が届くのを確認した後で演出を送る。
            moves.append([int(src), int(d)])
            try:
                p.wait_for_function("""([k,path])=>JSON.stringify(JSON.parse(localStorage.getItem(k)).path)
                                    ===JSON.stringify(path)""", arg=[KEY, moves])
            except Exception:
                print(width, saved()['id'], '期待', moves, '実際', saved()['path'], p.locator('#guide').inner_text())
                screen('input-error')
                raise
            p.keyboard.press('Space')
            p.wait_for_function("() => !document.querySelector('#queue .qtitle small').textContent.includes('行動中')")
            assert saved()['path'] == moves, (width, saved()['id'], moves, saved()['path'])
        if clear:
            p.locator('[data-cmd=next]').wait_for()
        else:
            assert not p.locator('#dialog h2').count()

    for path in ['11', '0203', '1044']:
        play(path)
        button('next')
    assert saved()['id'] == 'N04'
    screen('rabbit')
    button('menu')
    button('map')
    screen('journey')
    button('chapter-1')
    screen('village')
    button('floor-3')
    # 有効な空マスに跳ね針。次手の鍵、再開、取り消しを確認。
    tile(24)
    tile(0)
    p.locator('.row.locked[data-id="1"]').wait_for()
    assert saved()['path'] == [[1, 0]]
    p.reload()
    button('begin')
    assert p.locator('.row.locked[data-id="1"]').count() == 1
    button('undo')
    tile(24)
    screen('choice')
    tile(12)
    p.locator('[data-cmd=next]').wait_for()
    assert saved()['record']['N04'] == gold('N04')
    screen('victory')
    # 実時間での通しプレイと仮想時計を分離。直前の手順を別環境で復元して観察する。
    def replay_frames(prefix, times, phases, expected):
        nonlocal p
        live, record = p, saved()
        p = create_page()
        p.clock.install(time='2026-01-01T00:00:00Z')
        p.clock.pause_at('2026-01-01T00:00:05Z')
        p.goto(live.url)
        p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))', [KEY, record])
        p.reload()
        p.locator('#title [data-cmd=begin]').evaluate('el=>el.click()')
        assert not p.locator('.story:visible').count()
        p.clock.fast_forward(80)
        p.evaluate("""()=>{
            const draw=Art.draw;
            Art.draw=(c,v,t)=>{window.sample=[v.active?.actor??-1, v.motion?.ms]; return draw(c,v,t)}
        }""")
        panel = '#dialog' if expected == '.win' else '#queue'
        p.locator(panel + ' [data-cmd=replay]').evaluate('el=>el.click()')
        last = 0
        for ms in times:
            p.clock.fast_forward(ms-last)
            last = ms
            start, actor = max(pair for pair in phases if pair[0] <= ms)
            assert p.evaluate('window.sample') == [actor, ms-start], (
                width, record['id'], record['path'], ms, p.evaluate('window.sample'), p.evaluate('performance.now()'))
            screen(f'{prefix}{ms}')
        p.clock.fast_forward(1600)
        assert p.locator(expected).is_visible() and saved() == record
        p.close()
        p = live

    assert saved()['path'] == [[1, 1]]
    replay_frames('p', [72, 179, 305, 388, 466, 540, 619, 713, 818, 1050],
                  [(0, -1), (340, 0), (805, 2)], '.win')
    button('next')
    assert saved()['id'] == 'N05' and 'N06' not in saved()['unlocked']
    screen('grove')
    play('2001')
    assert saved()['record']['N05'] == gold('N05')
    button('next')
    assert saved()['id'] == 'N06'
    story('N06')
    screen('guardian')
    button('menu')
    button('map')
    button('chapter-1')
    screen('six')
    assert p.locator('.stop').count() == 6 and p.locator('.stop .gilt').count() == 5
    assert p.locator('.stop.boss.here.ahead').get_attribute('data-stage') == 'N06'
    button('floor-5')
    assert not p.locator('.story:visible').count()
    tile(7)
    screen('aim')
    tile(19)  # 任意の有効な着地点から発動し、主と左右の2体に同時命中。
    p.locator('.row.locked[data-id="4"]').wait_for()
    assert saved()['path'] == [[4, 4]]
    assert p.locator('.row').count() == 2
    screen('lock')
    replay_frames('cast', [132, 202, 290, 393, 495, 538, 586, 619, 660, 731, 845, 1010],
                  [(0, -1), (340, 0), (900, 1)], '.row.locked[data-id="4"]')
    snapshot = saved()
    button('menu')
    button('map')
    button('chapter-1')
    button('close')
    button('close')
    assert saved() == snapshot and p.locator('.row.locked[data-id="4"]').is_visible()
    tile(5)
    tile(7)
    p.locator('.row[data-id="4"]:only-child').wait_for()
    replay_frames('reply', [850, 902, 976, 1045, 1130],
                  [(805, 4)], '.row[data-id="4"]:only-child')
    tile(7)
    tile(7)
    p.locator('.win').wait_for()
    assert saved()['record']['N06'] == gold('N06')
    assert '水鏡の運河' in p.locator('.next').inner_text()
    screen('liberation')
    button('next')
    assert saved()['id'] == 'O04'
    story('grove', 'canal')
    story('canal')
    screen('play7')
    for path in ['22021333', '112300']:
        play(path)
        button('next')
    assert saved()['id'] == 'N09'
    screen('play9')
    for pos in (10, 14):
        assert '合わせ紋' in p.locator(f'[data-p="{pos}"]').get_attribute('aria-label')
    tile(2)
    screen('pair-aim')
    tile(10)
    p.locator('.win').wait_for()
    assert saved()['record']['N09'] == gold('N09')
    replay_frames('wave', [180, 490, 560, 586, 605, 667, 710, 816, 1040, 1120],
                  [(0, -1), (340, 0), (805, 2)], '.win')
    button('next')
    assert saved()['id'] == 'N10'
    screen('play10')
    tile(4)
    tile(2)
    p.locator('.row.locked[data-id="1"]').wait_for()
    replay_frames('cross', [560, 750, 1010, 1094, 1160, 1410],
                  [(0, -1), (340, 0), (906, 2), (1174, 3)], '.row.locked[data-id="1"]')
    button('undo')
    play(PATHS['N10'])
    assert saved()['record']['N10'] == gold('N10')
    button('next')
    assert saved()['id'] == 'X21'
    screen('play11')
    play(PATHS['X21'])
    button('next')
    play('1333214421')
    button('next')
    assert saved()['id'] == 'N12'
    story('N12')
    screen('play13')
    assert p.locator('.row[data-id="4"] canvas[data-unit=mio]').is_visible()
    button('menu')
    button('map')
    button('chapter-2')
    screen('canal')
    assert p.locator('.stop.boss.here.ahead').get_attribute('data-stage') == 'N12'
    button('floor-12')
    play('00031331')
    assert saved()['record']['N12'] == gold('N12')
    replay_frames('gate', [490, 643, 1110, 1256, 1320, 1410, 1510],
                  [(0, -1), (340, 0), (849, 1), (1058, 4)], '.win')
    assert '風の歌う空' in p.locator('.next').inner_text()
    screen('liberation2')
    # 別の手順でミオの分身も再生。金の印と最短記録は前回のまま。
    button('retry')
    play('0003133244')
    replay_frames('mio', [210, 485, 570, 632, 690, 808], [(0, -1), (340, 0)], '.win')
    assert saved()['record']['N12'] == gold('N12')
    button('next')
    story('gate', 'sky')
    story('sky')
    screen('play14')
    play(PATHS['O07'])
    button('next')
    assert saved()['id'] == 'N14'
    screen('play15')
    tile(4)
    screen('prepare')
    tile(23)
    row = '.row[data-echo]'
    p.locator('.row.locked[data-id="2"]').wait_for()
    assert '右へ火球' in p.locator(row).get_attribute('aria-label')
    screen('remember')
    tile(10)
    screen('echo-aim')
    tile(21)
    p.locator(row + '.locked').wait_for()
    assert '左へ火球' in p.locator(row).get_attribute('aria-label')
    assert '不発' in p.locator(row).inner_text()
    screen('echo-lock')
    replay_frames('bird', [188, 406, 473, 542, 610, 643, 710, 1024],
                  [(0, -1), (340, 0), (797, 2)], row + '.locked')
    button('undo')
    assert '右へ火球' in p.locator(row).get_attribute('aria-label')
    play('01')
    assert saved()['record']['N14'] == gold('N14')
    replay_frames('answer', [280, 362, 419, 502, 535, 636, 1010],
                  [(0, 0), (248, 1), (783, 2)], '.win')
    button('next')
    assert saved()['id'] == 'X31'
    screen('play16')
    play(PATHS['X31'])
    button('next')
    play('03205401')
    button('next')
    assert saved()['id'] == 'N16'
    screen('play18')
    play('3323', clear=False)
    assert '左へ糸引き' in p.locator(row).get_attribute('aria-label')
    p.reload()
    button('begin')
    assert '左へ糸引き' in p.locator(row).get_attribute('aria-label')
    screen('song')
    play('44', clear=False)
    replay_frames('tug', [831, 977, 1045, 1103, 1211], [(785, 1)], row)
    play('32')
    assert saved()['record']['N16'] == gold('N16')
    button('next')
    assert saved()['id'] == 'X32'
    screen('play19')
    play(PATHS['X32'])
    button('next')
    play('32015441')
    button('next')
    assert saved()['id'] == 'N18'
    story('N18')
    screen('play21')
    button('menu')
    button('map')
    button('chapter-3')
    assert p.locator('.stop.boss.here.ahead').get_attribute('data-stage') == 'N18'
    screen('sky')
    button('floor-20')
    assert p.locator(row + ' canvas[data-unit=shirabe]').is_visible()
    play('0033', clear=False)
    assert '左へ鏡渡り' in p.locator(row).get_attribute('aria-label')
    screen('before-mirror')
    play('02', clear=False)
    assert '影の刃' in p.locator(row).get_attribute('aria-label')
    assert '鐘守シラベ' in p.locator('[data-p="21"]').get_attribute('aria-label')
    replay_frames('chime', [890, 985, 1082, 1162, 1254], [(857, 4)], row)
    play('12', clear=False)
    assert '下へ槍突き' in p.locator(row).get_attribute('aria-label')
    screen('last-note')
    play('42')
    assert saved()['record']['N18'] == gold('N18')
    assert '鐘守シラベ' in p.locator('.win h2').inner_text()
    assert '黒月の王城' in p.locator('.next').inner_text()
    replay_frames('bell', [152, 414, 489, 553, 582, 633, 762, 1265, 1378, 1449, 1540, 1660],
                  [(0, -1), (340, 0), (817, 1), (1008, 2)], '.win')
    screen('liberation3')
    button('next')
    story('bridge', 'castle')
    story('castle')
    screen('play22')
    play('230131542202')
    button('next')
    assert saved()['id'] == 'N20'
    story('N20')
    p.locator('#game.visiting').wait_for(state='detached')
    screen('play23')
    button('menu')
    button('map')
    screen('guardians')
    button('chapter-4')
    screen('castle')
    assert p.locator('.stop.boss').get_attribute('data-stage') == 'N24'
    button('floor-22')
    press('.loan')
    screen('lend')
    assert 'アルク' in p.locator('#guide').inner_text() and '休み' not in p.locator('.order').inner_text()
    tile(11)
    p.locator('.win').wait_for()
    assert saved()['record']['N20'] == gold('N20')
    assert p.locator('.tally b').nth(1).inner_text() == '3'
    replay_frames('arc', [95, 196, 285, 407, 493, 580, 660, 753, 956, 1140, 1500, 1670, 2150],
                  [(0, -1), (340, 0), (864, 1), (1317, 2), (1776, 3)], '.win')
    button('next')
    assert saved()['id'] == 'X41'
    screen('play24')
    play(PATHS['X41'])
    button('next')
    screen('play25')
    play('4020541020')
    button('next')
    assert saved()['id'] == 'X42'
    screen('play26')
    play(PATHS['X42'])
    button('next')
    p.locator('#game.visiting').wait_for(state='detached')
    screen('play27')
    assert saved()['id'] == 'N22'
    play('21', clear=False)
    screen('duet')
    assert '火球' in p.locator('.loan').inner_text() and '右へ火球' in p.locator(row).get_attribute('aria-label')
    play('50', clear=False)
    snapshot = saved()
    p.reload()
    button('begin')
    assert snapshot == saved() and p.locator('.loan.locked').is_visible()
    assert '上へ火球' in p.locator(row).get_attribute('aria-label')
    replay_frames('voice', [158, 279, 450, 515, 600, 666, 782, 960, 1100],
                  [(0, -1), (340, 0), (885, 1), (1094, 4)], '.loan.locked')
    play('01')
    assert saved()['record']['N22'] == gold('N22')
    button('next')
    assert saved()['id'] == 'X43'
    screen('play28')
    play(PATHS['X43'])
    button('next')
    screen('play29')
    play('2033430143')
    assert not saved()['ending'] and '月の裏縫い' in p.locator('.next').inner_text()
    button('next')
    story('stitch', 'N24')
    story('N24')
    p.locator('#game.visiting').wait_for(state='detached')
    screen('play30')
    assert saved()['id'] == 'N24' and p.locator(row + ' canvas[data-unit=moon]').is_visible()
    play('2340', clear=False)
    press('.loan')
    assert 'リラ自身' in p.locator('#guide').inner_text() and '四方跳ね' in p.locator('.reply').inner_text()
    screen('return')
    tile(2)
    p.locator('.loan.locked').wait_for()
    screen('royal')
    assert '四方跳ね' in p.locator('.echoNow').inner_text()
    snapshot = saved()
    button('undo')
    assert p.locator(row+'.locked').is_visible() and not p.locator('.loan.locked').count()
    play('54', clear=False)
    assert snapshot == saved()
    play('30', clear=False)
    replay_frames('king', [1100, 1160, 1220, 1294, 1358, 1416, 1490],
                  [(909, 2), (1118, 4)], '.row.locked[data-id="3"]')
    play('40')
    assert saved()['record']['N24'] == gold('N24')
    assert p.locator('.tally b').nth(1).inner_text() == '2'
    replay_frames('release', [191, 290, 461, 507, 590, 703, 790, 880, 990, 1085],
                  [(0, -1), (340, 0)], '.win')
    screen('liberation4')
    button('retry')
    play('2340543020')
    assert p.locator('.tally b').nth(1).inner_text() == '3'
    button('next')
    story('release', 'epilogue')
    story('epilogue')
    p.locator('.end').wait_for()
    assert saved()['honors'] == dict(clear=[30], gold=[30])
    assert p.locator('.farewell').is_visible()
    screen('ending')
    button('map')
    screen('complete')
    button('album')
    assert p.locator('.leaves button:enabled').count() == 15
    button('read-epilogue')
    story('epilogue')
    assert p.locator('.leaves').is_visible()
    button('close')
    button('ending')
    story('release', 'epilogue')
    story('epilogue')
    assert p.locator('.farewell').is_visible()
    assert saved()['ending'] and not errors, errors
    print(width, height, 'touch' if touch else 'mouse', 'OK', flush=True)
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for size in SIZES:
            check(browser, *size)
        browser.close()
