"""Chromiumでタッチの長押し、予告、続行、キーボードの操作を検査する。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()
KEY = 'onePromptWorlds.beyond6.v3'


def check(browser, w, h):
    p = browser.new_page(viewport={'width': w, 'height': h}, is_mobile=True,
                         has_touch=True, device_scale_factor=3)
    p.set_default_timeout(5000)
    session = p.context.new_cdp_session(p)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    p.goto(URL)

    def touch(selector=None, action='touchStart'):
        points = []
        if selector:
            r = p.locator(selector).bounding_box()
            points.append(dict(id=1, x=round(r['x']+r['width']/2), y=round(r['y']+r['height']/2)))
        session.send('Input.dispatchTouchEvent', dict(type=action, touchPoints=points))

    def hold(selector, expect):
        touch(selector)
        p.wait_for_function('t=>document.querySelector("#guide").innerText.includes(t)', arg=expect)

    def release(cancel=False):
        touch(action='touchCancel' if cancel else 'touchEnd')
        p.wait_for_timeout(120)

    def save():
        return p.evaluate('k=>JSON.parse(localStorage.getItem(k))', KEY)

    def button(name):
        p.locator(f'[data-cmd="{name}"]:visible').last.tap()

    def cell(n):
        return f'[data-p="{n}"]'

    def row(n):
        return f'.row[data-id="{n}"]'

    def path(moves):
        p.wait_for_function('([k,v])=>JSON.stringify(JSON.parse(localStorage.getItem(k)).path)===JSON.stringify(v)',
                            arg=[KEY, moves])

    button('begin')
    button('first')
    start = save()
    assert start['path'] == []
    hold(row(1), '上へ槍突き')
    assert p.locator(row(1)).get_attribute('aria-pressed') == 'false'
    release()
    hold(cell(4), '下へ火球')
    release(True)
    assert save() == start
    assert p.locator('.chosen').count() == 0
    p.locator(cell(17)).tap()
    assert p.locator(row(1)).get_attribute('aria-pressed') == 'true'
    assert '槍突き' in p.locator(cell(13)).get_attribute('aria-label')
    hold(cell(13), '右へ1マス押し出す')
    assert '影の主' in p.locator(row(2)).get_attribute('aria-label')
    assert '操作直後' in p.locator('.qtitle').inner_text()
    touch(cell(7), 'touchMove')
    p.wait_for_function('()=>document.querySelector("#guide").innerText.includes("空振り")')
    release()
    assert '空振り' in p.locator(row(2)).get_attribute('aria-label')
    assert save() == start
    # 別タブへ移った場合を模擬。長押しを消し、復帰後の指離しを発動にしない。
    hold(cell(13), '押し出す')
    p.evaluate("""()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'))
    }""")
    release()
    assert save() == start
    assert p.locator('.chosen').count() == 1
    p.locator(cell(13)).tap()
    path([[1, 1]])
    p.keyboard.press('Space')
    button('next')
    assert save()['id'] == 'O02'
    hold(cell(17), '離してからタップで移動')
    release()
    assert save()['path'] == []
    p.locator(cell(17)).tap()
    path([[0, 2]])
    p.keyboard.press('Space')
    button('menu')
    button('backtitle')
    assert '木漏れ月の森' in p.locator('#marque p').inner_text()
    p.reload()
    button('begin')
    path([[0, 2]])
    button('undo')
    assert save()['path'] == []
    assert not errors, errors
    print(w, h, '長押し・移動中の予告・取消・非表示復帰・タップ確定・再開 OK', flush=True)
    p.close()


def keys(browser):
    p = browser.new_page(viewport={'width': 1366, 'height': 768})
    p.set_default_timeout(5000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL)
    key = p.keyboard.press
    key('Enter')
    key('Space')
    key('Enter')
    key('h')
    assert p.locator('#dialog').get_attribute('aria-label') == 'ノクスのヒント'
    key('Tab')
    key('Enter')
    assert '次の一手' in p.locator('#dialog h2').inner_text()
    key('Escape')
    key('1')
    key('ArrowRight')
    key('Space')
    p.locator('.win').wait_for()
    # 長押しした Enter の自動反復で、次の面のボタンを押さない。
    p.keyboard.down('Enter')
    p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    assert p.locator('#floorName').inner_text() == '木漏れ月の森'
    p.locator('[data-cmd="menu"]').focus()
    key('3')
    key('Enter')
    assert p.evaluate('k=>JSON.parse(localStorage.getItem(k)).path', KEY) == [[3, 4]]
    key('z')
    assert p.evaluate('k=>JSON.parse(localStorage.getItem(k)).path', KEY) == []
    assert not errors, errors
    print('キーボードで序章、ヒント、一手、次の面、数字→四方発動、取り消し OK')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        try:
            for size in [(375, 667), (844, 390)]:
                check(b, *size)
            keys(b)
        finally:
            b.close()
