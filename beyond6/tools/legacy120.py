"""v1.2.0で旧配置を再開し、地図から改訂版を選び直す。隔離したChromiumだけに合成記録を置く。"""
import json
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
PREFIX = 'onePromptWorlds.beyond6.'
V1, V2, V3 = [PREFIX + 'v' + str(n) for n in (1, 2, 3)]
BOOKMARKS = {PREFIX + 'story.prologue': '1', PREFIX + 'welcome.N24': '111'}
# v1.1.0での順序と最短手数。新しい収録順に依存しない。
ORDER = 'O01 O02 O03 N04 N05 N06 O04 O05 N09 N10 O06 N12 O07 N14 O08 N16 O09 N18 O10 N20 O11 N22 O12 N24'.split()
GOLD = {name: dict(steps=int(n), gold=True) for name, n in zip(ORDER, '122123431354124445615355', strict=True)}
ARCHIVE = {name: {'1': GOLD[name]} for name in ['N10', 'O07']}


def path(code):
    return [[int(a), int(b)] for a, b in zip(code[::2], code[1::2])]


def check(browser, width, height):
    touch = width < 600
    page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=touch, has_touch=touch)
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.clock.install(time='2026-01-01T00:00:00Z')
    page.clock.pause_at('2026-01-01T00:00:05Z')
    page.goto((ROOT / 'index.html').as_uri())
    key = page.keyboard.press
    text = lambda selector: page.locator(selector).inner_text()
    raw = lambda name=V3: page.evaluate('k => localStorage.getItem(k)', name)
    saved = lambda: json.loads(raw())
    cells = lambda: page.locator('#cells button').evaluate_all('all => all.map(b=>b.dataset.place)')

    def button(cmd):
        element = page.locator(f'[data-cmd="{cmd}"]:visible').last
        (element.tap if touch else element.click)()

    def move(code):
        for src, direction in path(code):
            if src:
                key(str(src))
            key(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][direction])
            key('Space')

    def seed(stage, code, count=None, ended=False):
        count = ORDER.index(stage) if count is None else count
        record = {name: GOLD[name] for name in ORDER[:count]}
        old = dict(id=stage, record=record, path=path(code), unlocked=ORDER[:min(count+1, 24)],
                   started=True, ended=ended, ending=ended, sound=False, fast=True,
                   honors=dict(clear=[], gold=[]))
        values = {**BOOKMARKS, V2: json.dumps(old, indent=1),
                  V1: json.dumps(dict(index=0, record={}, path=[], started=False))}
        page.evaluate('([key,values])=>{localStorage.removeItem(key);Object.assign(localStorage,values)}',
                      [V3, values])
        page.reload()
        converted = raw()
        data = saved()
        assert data['migrated'] and data['id'] == stage and data['path'] == path(code)
        assert data['activeRevision'] == 1 and data['fast'] and not data['sound']
        assert data['archive'] == {k: v for k, v in ARCHIVE.items() if k in record}
        assert data['record'] == {k: dict(v, revision=1) for k, v in record.items() if k not in ARCHIVE}
        page.reload()
        assert raw() == converted
        return values

    def protected(values):
        assert all(raw(k) == v for k, v in values.items())
        assert not errors, errors

    def replay():
        before, board = raw(), cells()
        button('replay')
        assert '番号順に行動中' in text('#queue')
        assert not page.locator('#shade').is_visible()
        key('Space')
        assert '番号順に行動中' not in text('#queue')
        assert raw() == before and cells() == board

    def old_board(stage, code):
        data = saved()
        assert data['id'] == stage and data['activeRevision'] == 1 and data['path'] == path(code)
        assert '旧配置のつづき' in text('#floorNo')
        assert text('#floorNo').endswith('10 / 30' if stage == 'N10' else '14 / 30')
        assert '鏡渡り' in text('#queue') if stage == 'N10' else '槍突き' in text('#queue')
        assert str(GOLD[stage]['steps']) + '手以内' in text('.contract')

    def map_and_back(stage, result=False):
        before, board = raw(), cells()
        if not result:
            button('menu')
        button('map')
        button('chapter-2' if stage == 'N10' else 'chapter-3')
        assert '旧配置' in text(f'[data-stage="{stage}"]')
        button('close')
        if not result:
            button('close')
        assert raw() == before and cells() == board

    # 初手前、途中、勝利手の確定直後（記録前）、敗北の4状態をそれぞれ独立に移行。
    for stage, mid, win, loss, revised, following in [
            ('N10', '11', '110334', '0111', '102034', 'X21'),
            ('O07', '10', '11', '1020', '0344', 'N14')]:
        pos = ORDER.index(stage)
        chapter = 'chapter-2' if stage == 'N10' else 'chapter-3'
        old = {stage: ARCHIVE[stage]}
        if stage == 'O07':
            old['N10'] = ARCHIVE['N10']
        for code in ['', mid, win, loss]:
            values = seed(stage, code)
            assert '旧配置のつづき' in text('#title')
            button('begin')
            old_board(stage, code)
            map_and_back(stage, code in [win, loss])
            if code:
                replay()
                old_board(stage, code)
            if code == mid:
                # 旧10の「11」は現行でも合法。位置・体力・技を見て同じ入力の誤変換を検知する。
                if stage == 'N10':
                    assert 'リラ' in cells()[24] and '影の主 残り体力2' in cells()[22]
                else:
                    assert 'リラ 残り体力1' in cells()[7] and '影の主 残り体力3' in cells()[8]
                button('undo')
                old_board(stage, '')
                move(mid)
                old_board(stage, mid)
                button('retry')
                old_board(stage, '')
                assert stage not in saved()['record'] and stage not in saved()['archive']
            elif code == loss:
                assert page.locator('#dialog.lose').is_visible()
                button('undo')
                old_board(stage, loss[:-2])
                button('retry')
                old_board(stage, '')
                assert stage not in saved()['archive']
            elif code == win:
                assert page.locator('#dialog.win').is_visible() and saved()['archive'] == old
                assert stage not in saved()['record'] and following in saved()['unlocked']
                button('retry')
                old_board(stage, '')
                assert saved()['archive'] == old and '取得済' in text('.contract')
            else:
                button('hint')
                assert ('だれかに貸して' if stage == 'N10' else '魔女が二人') in text('#dialog')
                button('close')
                move(win)
                assert '旧配置' in text('#dialog') and '金の印を獲得' in text('#dialog')
                assert saved()['archive'] == old and stage not in saved()['record']
                button('next')
                assert saved()['id'] == following and saved()['path'] == []
                assert '旧配置' not in text('#floorNo')
                # 旧配置の金を地図で確認して同じ場所の改訂版に入り、途中再開して金を記録。
                button('menu')
                button('map')
                button(chapter)
                stop = f'[data-stage="{stage}"]'
                assert '改訂' in text(stop) and '金' in text(stop + ' .pastRecord')
                assert not page.locator(stop + ' .seal.gilt').count()
                button('floor-9' if stage == 'N10' else 'floor-13')
                assert '旧配置' not in text('#floorNo') and saved()['activeRevision'] == 2
                assert ('糸引き' if stage == 'N10' else '跳ね針') in text('#queue')
                assert '取得済' not in text('.contract') and saved()['archive'] == old
                move(revised[:2])
                before = raw()
                page.reload()
                button('begin')
                assert raw() == before and '旧配置' not in text('#floorNo')
                move(revised[2:])
                assert '金の印を獲得' in text('#dialog')
                assert saved()['record'][stage] == dict(steps=len(revised)//2, gold=True, revision=2)
                assert saved()['archive'] == old
                button('map')
                button(chapter)
                assert page.locator(stop + ' .seal.gilt').count() == 1
                assert f'最短{GOLD[stage]["steps"]}手' in text(stop + ' .pastRecord')
            protected(values)
        print(width, height, '旧第' + str(pos+1) + '面の再開4種・地図取消・再生・取り消し・旧勝利・改訂版の分離を確認')

    values = seed('O11', '402054')
    button('begin')
    assert text('#floorNo').endswith('25 / 30') and '月影の回廊' in text('#floorName')
    assert 'リラ 残り体力1' in cells()[14] and '影の主 残り体力2' in cells()[9]
    assert 'X41' in saved()['unlocked'] and 'X41' not in saved()['record']
    replay()
    button('undo')
    assert saved()['path'] == path('4020')
    move('541020')
    assert saved()['record']['O11'] == dict(steps=5, gold=True, revision=1)
    button('next')
    assert saved()['id'] == 'X42'
    protected(values)

    values = seed('O12', '', count=22)
    assert len(saved()['record']) == 20 and saved()['honors'] == dict(clear=[], gold=[])
    button('map')
    assert '20 / 30' in text('.chartTitle')
    protected(values)
    values = seed('N24', '2340543040', count=24, ended=True)
    assert '旧24面' in text('#title') and saved()['honors'] == dict(clear=[24], gold=[24])
    button('extras')
    assert page.locator('.stops [data-stage]:enabled').count() == 8
    assert '22 / 30' in text('.chartTitle') and '旧24面' in text('#dialog')
    assert page.locator('.pastRecord').count() == 2
    assert page.locator('.stops .seal.gilt').count() == 0
    assert len(saved()['record']) == sum(r['gold'] for r in saved()['record'].values()) == 22
    protected(values)
    page.close()
    print(width, height, '旧21面途中から新25面への復帰・旧22金と旧24金の移行、現行金と旧記録の表示を確認')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        try:
            for size in [(1366, 768), (375, 667)]:
                check(browser, *size)
        finally:
            browser.close()
