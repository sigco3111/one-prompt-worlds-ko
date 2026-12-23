"""既読の冒険を「はじめから」で遊び直す。検査用のブラウザだけに旧版相当の記録を作る。"""
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
V2 = 'onePromptWorlds.beyond6.v2'
KEY = 'onePromptWorlds.beyond6.v3'
# 本編の配列とは独立した順路と金の手順。画面番号と章の区切りもこれに照らす。
PATHS = {
    'O01': '11', 'O02': '0203', 'O03': '1044', 'N04': '11', 'N05': '2001', 'N06': '441044',
    'O04': '22021333', 'O05': '112300', 'N09': '10', 'N10': '102034',
    'X21': '03024421', 'O06': '1333214421', 'N12': '00031331',
    'O07': '0344', 'N14': '2101', 'X31': '310221', 'O08': '03205401',
    'N16': '33234432', 'X32': '22114414', 'O09': '32015441', 'N18': '0033021242',
    'O10': '230131542202', 'N20': '54', 'X41': '01003311', 'O11': '4020541020',
    'X42': '03001054', 'N22': '215001', 'X43': '23523151', 'O12': '2033430143', 'N24': '2340543040',
}
CHAPTER_ENDS = (6, 13, 21, 30)
PAGES = {'N06': ['N06'], 'O04': ['grove', 'canal'], 'N12': ['N12'], 'O07': ['gate', 'sky'],
         'N18': ['N18'], 'O10': ['bridge', 'castle'], 'N20': ['N20'], 'N24': ['stitch', 'N24']}
VISITS = {'N20', 'N22', 'N24'}


def chapter(n):
    return next(i for i, end in enumerate(CHAPTER_ENDS, 1) if n <= end)


def gold(stage):
    return dict(steps=len(PATHS[stage])//2, gold=True, revision=2 if stage in ('N10', 'O07') else 1)


def check(browser, width, height):
    touch = width < 600
    p = browser.new_page(viewport=dict(width=width, height=height), is_mobile=touch, has_touch=touch)
    p.set_default_timeout(3000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    # 最短600msの共闘演出も、表示の直後に取りこぼさず検査する。
    p.clock.install(time='2026-01-01T00:00:00Z')
    p.clock.pause_at('2026-01-01T00:00:05Z')
    p.goto((ROOT / 'index.html').as_uri())
    key = p.keyboard.press

    def button(cmd):
        b = p.locator(f'[data-cmd="{cmd}"]:visible').last
        # 現在地は章を開いた直後の位置で押す。一覧の末尾にある操作はスクロールして押す。
        if not cmd.startswith('floor-') and b.evaluate("b=>!!b.closest('.atlas')"):
            b.tap() if touch else b.click()
            return
        r = b.bounding_box()
        x, y = r['x'] + r['width']/2, r['y'] + r['height']/2
        assert 0 <= x < width and 0 <= y < height, (cmd, r)
        assert b.evaluate('(b,[x,y])=>b.contains(document.elementFromPoint(x,y))', [x, y]), cmd
        (p.touchscreen.tap if touch else p.mouse.click)(x, y)

    def save():
        return p.evaluate('k=>JSON.parse(localStorage.getItem(k))', KEY)

    def scene(name):
        assert p.locator(f'.story[data-story="{name}"]').is_visible(), name

    def board():
        assert p.locator('#game').is_visible()
        assert not p.locator('#game.visiting, #shade:visible').count(), save()['id']

    def move(code):
        for src, direction in zip(code[::2], code[1::2]):
            if src != '0':
                key(src)
            key(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][int(direction)])
            key('Space')

    def restart():
        button('restart')
        button('restart-confirm')
        scene('prologue')

    assert not p.locator('[data-cmd=restart]').count()
    button('begin')
    scene('prologue')
    button('first')
    assert save()['id'] == 'O01'

    # 第2面の途中からの再出発では、未開放の面や終幕を開けない。
    move('11')
    button('next')
    move('02')
    button('menu')
    button('backtitle')
    partial = save()
    assert partial['id'] == 'O02' and partial['path'] == [[0, 2]]
    restart()
    button('close')
    assert save() == partial
    restart()
    button('first')
    assert save()['id'] == 'O01' and save()['path'] == []
    assert save()['unlocked'] == ['O01', 'O02'] and not save()['ending']
    assert save()['record'] == partial['record']
    p.reload()
    button('begin')
    board()
    assert save()['id'] == 'O01' and save()['path'] == []

    # v1.1.0で全金取得後に旧第16面に戻り、一手だけ指した記録。全挿絵・全共闘が既読。
    p.evaluate("""([key,current,record])=>{
      localStorage.removeItem(current);
      localStorage.setItem(key,JSON.stringify({
        id:'N16',record,unlocked:Object.keys(record),path:[[3,3]],
        started:true,ended:false,sound:false,fast:true,ending:true,honors:{clear:[12,24],gold:[12,24]}
      }));
      for(const id in Tales.pages)localStorage.setItem('onePromptWorlds.beyond6.story.'+id,'1');
      for(const id of ['N20','N22','N24'])
        localStorage.setItem('onePromptWorlds.beyond6.welcome.'+id,id==='N24'?'111':'1')
    }""", [V2, KEY, {stage: dict(steps=1 if stage == 'O07' else len(code)//2, gold=True)
                    for stage, code in PATHS.items() if not stage.startswith('X')}])
    p.reload()
    original = save()
    records = original['record'].copy()
    assert original['migrated'] and len(records) == 22 and len(original['unlocked']) == 30
    assert original['archive'] == {'N10': {'1': dict(steps=3, gold=True)}, 'O07': {'1': dict(steps=1, gold=True)}}
    before = p.evaluate('({...localStorage})')
    assert 'つづきから' in p.locator('#title').inner_text()
    assert 'はじめから' in p.locator('#title').inner_text()
    button('restart')
    button('close')
    assert not p.locator('#shade').is_visible()
    assert p.evaluate('({...localStorage})') == before
    restart()
    p.clock.fast_forward(12200)
    scene('prologue')
    key('Escape')
    assert p.evaluate('({...localStorage})') == before
    p.reload()
    button('begin')
    board()
    assert save() == original and '風見の五線譜' in p.locator('#floorName').inner_text()
    assert p.locator('.row.locked[data-id="3"]').is_visible()
    button('menu')
    button('backtitle')
    restart()
    button('finish-page')
    button('finish-page')  # プロローグをもう一度再生しても、出発前の記録を維持。
    assert p.evaluate('({...localStorage})') == before
    button('first')
    assert save()['id'] == 'O01' and not save()['path'] and not save()['ended']

    def retained():
        now = save()
        assert now['record'] == records
        honors = [12, 24, 30] if len(records) == 30 else [12, 24]
        assert now['honors'] == dict(clear=honors, gold=honors)
        for field in ('archive', 'migrated', 'unlocked', 'ending', 'sound', 'fast'):
            assert now[field] == original[field], (now['id'], field)
        stored = p.evaluate('({...localStorage})')
        for name, value in before.items():
            if name != KEY:
                assert stored.get(name) == value, (now['id'], name)

    retained()
    assert '×2' in p.locator('nav').inner_text()
    assert '音を出す' in p.locator('nav .sound').get_attribute('title')
    button('menu')
    button('map')
    button('album')
    assert p.locator('.leaves button:enabled').count() == 15
    for _ in range(3):
        button('close')

    # 初回進入だけ再生。再挑戦や一手戻しはすぐ盤面へ。途中で閉じても残りの挿絵を再生。
    for n, (stage, code) in enumerate(PATHS.items(), 1):
        for name in PAGES.get(stage, []):
            scene(name)
            button('story-next')
        if stage in VISITS:
            assert p.locator('#game.visiting').is_visible(), n
            key('Space')
        board()
        assert p.locator('#floorNo').inner_text().endswith(f'{n:02d} / 30')
        assert save()['id'] == stage and save()['activeRevision'] == gold(stage)['revision']
        if stage in PAGES or stage in VISITS:
            button('retry')
            board()
            if stage in ('N06', 'N20', 'N24'):
                button('menu')
                button('map')
                button('chapter-' + str(chapter(n)))
                button('floor-' + str(n - 1))
                board()
            if len(code) > 2:
                move(code[:2])
                assert len(save()['path']) == 1
                button('undo')
                board()
                assert not save()['path']
        if stage in ('N06', 'N10', 'O07', 'N16', 'N22'):
            move(code[:2])
            snapshot = save()
            p.reload()
            button('begin')
            board()
            assert save() == snapshot
            code = code[2:]
        move(code)
        assert p.locator('.win .medal:not(.dim)').is_visible(), n
        records[stage] = gold(stage)
        retained()
        button('next')
    scene('release')
    button('story-next')
    scene('epilogue')
    button('story-next')
    assert p.locator('.end.home').is_visible() and save()['ended']
    button('backtitle')
    p.reload()
    restart()
    button('first')
    board()
    assert save()['id'] == 'O01' and not save()['path'] and not save()['ended']
    retained()
    # 序章を見ている間に他のタブで記録が変わった場合は、上書きせずに表紙へ。
    button('menu')
    button('backtitle')
    restart()
    p.evaluate('([k,data])=>localStorage.setItem(k,JSON.stringify(data))', [KEY, partial])
    button('first')
    assert p.locator('#title').is_visible() and save() == partial
    assert '別のタブ' in p.locator('#notice').inner_text()
    p.reload()
    button('begin')
    board()
    assert save() == partial
    assert not errors, errors
    p.close()
    print(width, height, '取消・再開、全30面の再出発、全15場面・共闘3面、終幕後の再出発と旧版を含む記録保持に合格')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for size in [(1366, 768), (375, 667)]:
            check(browser, *size)
        browser.close()
