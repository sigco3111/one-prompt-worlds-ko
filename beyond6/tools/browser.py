"""手順を既知とした、画面上のボタンとキーだけでの進行確認。"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

from restart import CHAPTER_ENDS, KEY, PAGES, PATHS, VISITS, chapter, gold

root = Path(__file__).resolve().parents[1]
HINTS = {
    'N04':'跳ね針', 'N05':'糸引き', 'N06':'四方跳ね', 'N09':'跳ね針', 'N10':'糸引き',
    'X21':'一歩', 'N12':'一歩', 'O07':'一歩', 'N14':'火球', 'X31':'鏡渡り', 'N16':'左に向けて',
    'X32':'鏡渡り', 'N18':'一歩', 'N20':'アルクの助け', 'X41':'一歩', 'X42':'一歩',
    'N22':'火球', 'X43':'鏡渡り', 'N24':'鏡渡り',
}
PREVIEWS = {
    'O01':(1,13), 'O02':(0,17), 'O03':(1,2), 'N04':(1,12), 'N05':(2,2), 'N06':(4,7),
    'O05':(1,24), 'N09':(1,10), 'N10':(1,2), 'X21':(0,6), 'N12':(0,19),
    'O07':(0,13), 'N14':(2,24), 'X31':(3,16), 'N16':(3,10), 'X32':(2,10),
    'O09':(3,22), 'N18':(0,13), 'N20':(5,11), 'X41':(0,17), 'X42':(0,22),
    'N22':(2,4), 'X43':(2,6), 'O12':(2,7), 'N24':(2,20),
}
REPLIES = {'N14':'次 火球→', 'N16':'次 火球←', 'N18':'次 影の刃✛',
           'X31':'次 鏡渡り→', 'X32':'次 鏡渡り↓', 'X43':'次 鏡渡り←'}
dest = Path(os.environ.get('SHOTS_DIR', Path(__file__).parent/'shots'))
url = sys.argv[1] if len(sys.argv)>1 else (root/'index.html').as_uri()
def save():
    return page.evaluate('k=>JSON.parse(localStorage.getItem(k))', KEY)
def screen(name):
    if os.environ.get('CAPTURE'):
        dest.mkdir(exist_ok=True, parents=True)
        page.wait_for_timeout(300)
        page.screenshot(path=dest/(name+'.png'))
def button(cmd):
    page.locator('button[data-cmd="'+cmd+'"]').last.click()
def tile(pos):
    page.locator('[data-p="'+str(pos)+'"]').click()
def press(k):
    page.keyboard.press(k)
def story(scene, watch=False, following=None):
    panel = page.locator(f'.story[data-story="{scene}"]')
    assert panel.is_visible(), scene
    key = 'onePromptWorlds.beyond6.story.' + scene
    if watch and not os.environ.get('FAST'):
        # 全15場面を実時計で最後まで見る。終章も読み終えるまでその頁に残る。
        page.wait_for_function('k=>localStorage.getItem(k)==="1"', arg=key, timeout=13500)
        assert panel.is_visible() and 'is-still' in panel.get_attribute('class').split()
        assert not panel.locator('.unspoken').count(), scene
    screen('story-' + scene)
    button('first' if scene == 'prologue' else 'story-next')
    if following:
        assert page.locator(f'.story[data-story="{following}"]').is_visible(), (scene, following)
    else:
        assert not page.locator('.story:visible').count()
    assert page.evaluate('k=>localStorage.getItem(k)', key) == '1', scene
def play(path):
    for a,d in zip(path[::2],path[1::2]):
        if a!='0':page.locator('.row[data-id="'+a+'"]').click()
        press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','ArrowUp'][int(d)])
        if os.environ.get('FAST'):
            press('Space')
        else:
            page.wait_for_function("""() => !document.querySelector('#queue .qtitle small').textContent.includes('行動中')""")
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch()
    page=b.new_page(viewport={'width':1366,'height':768})
    page.set_default_timeout(5500)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    page.on('requestfailed',lambda req:errors.append(req.url))
    page.goto(url)
    print('Chromium',b.version,url,flush=True)
    title = '影縫いの少女'
    assert page.title() == title
    assert page.locator('#title .version').inner_text() == 'v1.2.1'
    assert page.locator('#marque h1').text_content() == title
    page.wait_for_timeout(250)
    screen('title')
    button('help')
    screen('help')
    button('close')
    button('begin')
    screen('intro')
    story('prologue', watch=True)
    screen('play')
    tile(17)
    page.locator('[data-p="13"]').hover()
    assert '右へ1マス押し出す' in page.locator('#guide').inner_text()
    screen('aim')
    page.mouse.click(500,420,button='right')
    assert '解除' not in page.locator('#guide').inner_text()
    tile(4)
    tile(13)
    press('Space')
    assert '残り 1 手' in ' '.join(page.locator('#stats').inner_text().split())
    screen('wounded')
    button('replay')
    press('Space')
    assert '残り 1 手' in ' '.join(page.locator('#stats').inner_text().split())
    button('speed')
    button('sound')
    page.reload()
    button('begin')
    assert '残り 1 手' in ' '.join(page.locator('#stats').inner_text().split())
    assert page.locator('.row.locked').get_attribute('data-id')=='2'
    assert '×2' in page.locator('nav').inner_text()
    assert '音を出す' in page.locator('nav .sound').get_attribute('title')
    if not os.environ.get('FAST'):
        button('speed')
        assert '×1' in page.locator('nav').inner_text()
    button('sound')
    button('undo')
    assert '残り 2 手' in ' '.join(page.locator('#stats').inner_text().split())
    tile(7)
    press('Space')
    tile(2)
    press('Space')
    assert '影が満ちた' in page.locator('#dialog').inner_text()
    screen('lose')
    button('undo')
    button('retry')
    tile(17)
    tile(7)
    press('Space')
    tile(4)
    tile(2)
    press('Space')
    assert 'リラ、ひと休み' in page.locator('#dialog').inner_text()
    screen('ko')
    button('replay')
    press('Space')
    button('undo')
    assert '残り 1 手' in ' '.join(page.locator('#stats').inner_text().split())
    press('r')
    button('hint')
    assert 'ノクスのヒント' in page.locator('#dialog').inner_text()
    screen('note')
    button('more')
    assert '槍突き' in page.locator('#dialog').inner_text()
    screen('hint')
    button('close')
    for n, (stage, path) in enumerate(PATHS.items(), 1):
        pages = PAGES.get(stage, [])
        for j, name in enumerate(pages):
            story(name, watch=True, following=pages[j+1] if j+1<len(pages) else None)
        if stage in VISITS:
            # 開幕を自然に見届け、最初の操作を演出送りに使わない。
            page.locator('#game.visiting').wait_for(state='detached')
        assert save()['id'] == stage and save()['activeRevision'] == gold(stage)['revision']
        label = page.locator('#floorNo').inner_text()
        assert label.startswith(f'第{chapter(n)}章') and label.endswith(f'{n:02d} / 30'), label
        page.mouse.move(1300,600)
        if stage in HINTS:
            if stage.startswith('N') and stage!='N10':
                assert ('ミオ' if stage=='N22' else 'ノクス') in page.locator('#guide').inner_text(), stage
            button('hint')
            button('more')
            hint = page.locator('#dialog').inner_text()
            assert HINTS[stage] in hint, (stage, hint)
            button('close')
        page.mouse.move(1300,600)
        screen(f'floor{n}')
        assert page.locator('#tools').evaluate('(el) => el.getBoundingClientRect().bottom < el.parentNode.getBoundingClientRect().bottom')
        assert page.locator('.row').evaluate_all('(els) => els.every(el => el.scrollWidth <= el.clientWidth + 1)')
        if stage in ('O06','O08','O09','O10','O11','O12'):
            page.locator('.row[data-id="2"]').click()
            screen(f'select{n}')
            press('Escape')
        if stage in PREVIEWS:
            a,cell_id=PREVIEWS[stage]
            if a:press(str(a))
            page.locator('[data-p="'+str(cell_id)+'"]').hover()
            if stage=='N06':
                guide=page.locator('#guide').inner_text()
                assert all(name in guide for name in ['アルク','糸蜘蛛','火の魔女','一斉']),guide
            if stage=='N09':
                guide=page.locator('#guide').inner_text()
                assert '紋' in guide and '影の主' in guide, guide
            if stage=='N10':
                guide=page.locator('#guide').inner_text()
                assert '糸引き' in guide and '引く' in guide, guide
            if stage=='N20':
                assert '敵は全員行動' in page.locator('#guide').inner_text()
                assert '休み' not in page.locator('.order').inner_text()
            if stage=='N22':
                assert 'リラ自身' in page.locator('#guide').inner_text()
            if stage=='N24':
                assert '影の王' in page.locator('#stats').inner_text()
                assert '次 鏡渡り←' in page.locator('.reply').inner_text()
            if stage in REPLIES:
                row=page.locator('.row[data-echo]')
                assert row.locator('.echoNow').inner_text()=='影の刃'
                assert row.locator('.reply').inner_text()==REPLIES[stage], stage
            screen(f'preview{n}')
            if a:press('Escape')
            page.mouse.move(1300,600)
        if stage=='N12':
            play('000344')
            loss=page.locator('.lose').inner_text()
            assert 'リラ自身' in loss and '合わせ紋' in loss and '0番' not in loss, loss
            screen('self')
            button('retry')
            play('0003130201')
            assert '金の印の条件' in page.locator('.win').inner_text()
            assert page.locator('.tally b').last.inner_text()=='2'
            screen('simultaneous')
            button('retry')
        if stage=='N14':
            # 借りた影で真逆の向きを選んだら、次の敵番では盤外を向いたまま不発。
            play('21')
            row=page.locator('.row[data-echo]')
            assert '右へ火球' in row.get_attribute('aria-label')
            press('1')
            assert '向き' in page.locator('#guide').inner_text()
            page.locator('[data-p="20"]').hover()
            assert '次 火球←' in row.inner_text()
            assert '休み' in row.get_attribute('aria-label') and row.locator('.echoNow').inner_text()=='火球'
            screen('reverse')
            press('ArrowLeft')
            press('Space')
            assert row.locator('.pick').inner_text()=='奪えない'
            assert '左へ火球' in row.get_attribute('aria-label') and '不発' in row.get_attribute('aria-label')
            button('undo')
            assert '右へ火球' in row.get_attribute('aria-label')
            button('retry')
        if stage=='N16':
            # 見かけ上同じ空振りでも、記憶の向きが違えば残り手数内の勝敗も変わる。
            for direction,word in [('30','上'),('33','左')]:
                play(direction)
                assert word+'へ火球' in page.locator('.row[data-echo]').get_attribute('aria-label')
                button('hint')
                button('more')
                hint=page.locator('#dialog').inner_text()
                assert ('手数内に届かない' if word=='上' else '糸引き') in hint, hint
                button('close')
                button('undo')
        play(path)
        page.locator('[data-cmd="next"]').wait_for()
        assert '金の印を獲得' in page.locator('#dialog').inner_text()
        assert page.locator('#dialog').bounding_box()['y']>0
        assert save()['record'][stage] == gold(stage), stage
        screen(f'win{n}')
        if stage=='O01':
            button('replay')
            press('Space')
            page.locator('[data-cmd="next"]').wait_for()
        print('Clear',n,stage,flush=True)
        button('next')
    story('release', watch=True, following='epilogue')
    story('epilogue', watch=True)
    page.wait_for_timeout(400)
    screen('end')
    assert '30 / 30' in page.locator('#dialog').inner_text() and page.locator('.farewell').is_visible()
    data = save()
    assert data['honors'] == dict(clear=[30], gold=[30]) and data['ended'] and data['ending']
    assert not data['migrated'] and not data['archive']
    assert data['record'] == {stage: gold(stage) for stage in PATHS}
    assert sum(r['steps'] for r in data['record'].values()) == 100
    button('backtitle')
    page.reload()
    button('map')
    button('album')
    assert page.locator('.leaves button:enabled').count() == 15
    button('read-epilogue')
    story('epilogue')
    assert page.locator('.leaves').is_visible()
    button('close')
    button('ending')
    story('release', following='epilogue')
    story('epilogue')
    button('map')
    screen('map')
    assert page.locator('.lands .gilt').count()==30
    for ch, end in enumerate(CHAPTER_ENDS, 1):
        button('chapter-'+str(ch))
        start = CHAPTER_ENDS[ch-2] if ch>1 else 0
        assert page.locator('.stop .gilt').count()==end-start
        assert page.locator('.stop').evaluate_all('els=>els.map(e=>e.dataset.stage)') == list(PATHS)[start:end]
        screen('chapter'+str(ch))
        button('chapter-0')
    button('chapter-3')
    button('floor-13')
    assert '風渡る丘' in page.locator('#floorName').inner_text()
    button('menu')
    button('backtitle')
    button('begin')
    assert '風渡る丘' in page.locator('#floorName').inner_text()
    # 盤面を動かしたまま地図を往復。再選択しない限りは戻す履歴も維持する。
    button('menu')
    button('map')
    button('chapter-2')
    button('floor-6')
    play('22')
    snapshot = page.evaluate('k=>localStorage.getItem(k)', KEY)
    assert save()['path'] == [[2,2]]
    labels = page.locator('#cells button').evaluate_all('els=>els.map(e=>e.ariaLabel)')
    button('menu')
    button('map')
    button('ending')
    story('release', following='epilogue')
    story('epilogue')
    button('resume')
    assert page.evaluate('k=>localStorage.getItem(k)', KEY)==snapshot
    assert page.locator('#cells button').evaluate_all('els=>els.map(e=>e.ariaLabel)')==labels
    button('menu')
    button('map')
    button('chapter-4')
    press('Escape')
    press('Escape')
    assert page.evaluate('k=>localStorage.getItem(k)', KEY)==snapshot
    assert page.locator('#cells button').evaluate_all('els=>els.map(e=>e.ariaLabel)')==labels
    button('undo')
    assert '残り 4 手' in ' '.join(page.locator('#stats').inner_text().split())
    assert not errors,errors
    print('All OK')
    b.close()
