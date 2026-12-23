"""初期化の二段階確認、対象外の記録の保持、競合・保存失敗を隔離した環境で検査。"""
import json
from threading import Thread

from playwright.sync_api import sync_playwright

from port import (CURRENT_FILES, Handler, OLD, SAVE, STORY, V2, WELCOME, TestServer,
                  click_button as click, current, session, turn)


LEGACY = json.dumps(dict(record={'0': dict(steps=1, gold=True)}, index=1, path=[[0, 2]],
                         started=True, ended=False, sound=False, fast=True))
KEEP = {OLD: LEGACY, 'onePromptWorlds.game46.v1': '原型の記録', 'another.game': '別の作品'}
OLD_GOLD = json.dumps(dict(id='O02', path=[[0, 2]], started=True, ended=False, fast=True, sound=False,
                           unlocked=['O01', 'O02', 'O07'], honors=dict(clear=[], gold=[]),
                           record={'O01':dict(steps=1, gold=True), 'O07':dict(steps=1, gold=True)}))
MARKS = {STORY + key: '1' for key in
         ['prologue', 'N06', 'grove', 'canal', 'N12', 'gate', 'sky', 'N18', 'bridge', 'castle',
          'N20', 'stitch', 'N24', 'release', 'epilogue']}
MARKS.update({WELCOME + 'N20': '1', WELCOME + 'N22': '1', WELCOME + 'N24': '111'})


def storage(page):
    return page.evaluate('() => ({...localStorage})')


def prepare(page, url, keep=KEEP):
    page.goto(url)
    assert storage(page) == {}
    fresh = page.evaluate('() => Progress.open(Floors, ClockRules).data')
    # 旧形式からの移行、物語と共闘の既読、同一オリジンの別作品を模擬する。
    page.evaluate('data => Object.assign(localStorage, data)', {**keep, **MARKS})
    page.reload()
    click(page, 'begin')
    assert current(page)['path'] == [[0, 2]] and current(page)['record']['O01']['gold']
    click(page, 'menu')
    return fresh


def confirm_dialog(page):
    click(page, 'reset')
    assert not page.locator('[data-cmd="reset-confirm"]:visible').count()
    first = page.locator('[data-cmd="reset-next"]').bounding_box()
    click(page, 'reset-next')
    final = page.locator('[data-cmd="reset-confirm"]').bounding_box()
    # 同じ位置の連打で「次へ」→「記録を消す」が続けて押せないこと。
    assert first and final and first['x'] + first['width'] <= final['x'], (page.viewport_size, first, final)
    for rect in [first, final]:
        assert 0 <= rect['x'] <= page.viewport_size['width'] - rect['width']
        assert 0 <= rect['y'] <= page.viewport_size['height'] - rect['height']


def cancel(page):
    before = storage(page)
    for stage in ['reset-next', 'reset-confirm']:
        for action in ['close', 'やめる', 'Escape', 'Enter']:
            if stage == 'reset-next':
                click(page, 'reset')
            else:
                confirm_dialog(page)
            if action == 'close':
                click(page, 'close')
            elif action == 'やめる':
                page.get_by_role('button', name='やめる').click()
            else:
                page.keyboard.press(action)
                # 入力欄にフォーカスのない Enter は確定も次段への遷移もしない。
                if action == 'Enter' and page.locator(f'[data-cmd="{stage}"]').is_visible():
                    page.keyboard.press('Escape')
            assert page.locator('[data-cmd="reset"]').is_visible(), (stage, action)
            assert storage(page) == before, (stage, action)
    for w, h in [(320, 568), (568, 320), (375, 667), (667, 375), (390, 844),
                 (844, 390), (768, 1024), (1920, 1080)]:
        page.set_viewport_size(dict(width=w, height=h))
        confirm_dialog(page)
        page.keyboard.press('Escape')
        assert storage(page) == before
    page.set_viewport_size(dict(width=1366, height=768))
    print('縦横9サイズで「次へ」と「記録を消す」の位置を分離、画面内に表示 OK')
    click(page, 'close')
    assert 'リラ' in page.locator('[data-p="17"]').get_attribute('aria-label')
    click(page, 'menu')


def success(page, url):
    # v1とv2が両方ある場合も、旧版の金の記録としおりが初期化後に復活しない。
    keep = {**KEEP, V2: OLD_GOLD}
    fresh = prepare(page, url, keep)
    assert current(page)['archive'] == {'O07': {'1': dict(steps=1, gold=True)}}
    cancel(page)
    other = page.context.new_page()
    other.goto(url)
    confirm_dialog(page)
    click(page, 'reset-confirm')
    page.locator('#title [data-cmd="begin"]').wait_for()
    after = storage(page)
    assert current(page) == fresh and set(after) == set(keep) | {SAVE}
    assert all(after[key] == value for key, value in keep.items())
    # 初期化以前に開いたタブから古い記録を復活させない。
    other.keyboard.press('m')
    assert storage(other) == after
    other.close()
    for _ in range(2):
        assert '旅をはじめる' in page.locator('#title').inner_text()
        assert not page.locator('#title [data-cmd="map"]:visible').count()
        assert '音を消す' in page.locator('#title .sound').get_attribute('title')
        click(page, 'begin')
        assert page.locator('.story[data-story="prologue"]').is_visible()
        click(page, 'close')
        assert storage(page) == after
        page.reload()
    click(page, 'begin')
    assert page.locator('.story[data-story="prologue"]').is_visible()
    click(page, 'first')
    assert page.locator('#floorName').inner_text() == '星灯りの村'
    assert '×1' in page.locator('[data-cmd="speed"]').inner_text()
    assert current(page) == dict(fresh, started=True)
    assert storage(page)[STORY + 'prologue'] == '1'
    print('二段階の取消・Esc・Enter、初期化、旧記録と他作品の保護、再読込と序章からの再開 OK')


def failure(page, url, case):
    prepare(page, url)
    confirm_dialog(page)
    if case == '別タブ':
        other = page.context.new_page()
        other.goto(url)
        click(other, 'begin')
        turn(other, '0', '3')
        assert current(other)['record']['O02']['gold']
        other.close()
    elif case == '削除無効':
        page.evaluate("Storage.prototype.removeItem = () => {}")
    elif case == 'しおり削除失敗':
        # しおりの削除途中で失敗。すでに消した分も進行記録も復元する。
        page.evaluate("""() => {
          const remove = Storage.prototype.removeItem;
          let n = 0;
          Storage.prototype.removeItem = function(key) {
            if (++n === 4) throw new DOMException('削除不可', 'SecurityError');
            remove.call(this, key)
          }
        }""")
    else:
        # 書き込み例外と、例外が出ず保存もされない場合を区別する。
        page.evaluate("""silent => {
          Storage.prototype.setItem = () => {
            if (!silent) throw new DOMException('容量不足', 'QuotaExceededError')
          }
        }""", case == '書き込み無効')
    before = storage(page)
    click(page, 'reset-confirm')
    assert storage(page) == before, case
    assert not page.locator('#title:visible').count(), case
    page.reload()
    assert storage(page) == before and 'つづきから' in page.locator('#title').inner_text(), case
    print(case, '最終確認時に記録・しおりを保護 OK')


def read_only(page, url):
    page.goto(url)
    page.evaluate('data => Object.assign(localStorage, data)', {**KEEP, **MARKS, SAVE: '{'})
    before = storage(page)
    page.reload()
    click(page, 'begin')
    if page.locator('.story').is_visible():
        click(page, 'first')
    click(page, 'menu')
    assert '保存できません' in page.locator('#dialog').inner_text()
    assert not page.locator('[data-cmd="reset"]:visible:enabled').count()
    assert storage(page) == before
    print('保存禁止時は初期化できず、破損した記録も保護 OK')


if __name__ == '__main__':
    with TestServer(('127.0.0.1', 0), Handler) as server, sync_playwright() as pw:
        server.files = CURRENT_FILES
        url = f'http://127.0.0.1:{server.server_port}/beyond6/'
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch()
        try:
            with session(browser) as p:
                success(p, url)
            for reason in ['別タブ', '容量不足', '書き込み無効', 'しおり削除失敗', '削除無効']:
                with session(browser) as p:
                    failure(p, url, reason)
            with session(browser) as p:
                read_only(p, url)
        finally:
            browser.close()
            server.shutdown()
