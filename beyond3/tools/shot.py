# 画面の撮影（開発・検証用）
#   python beyond3/tools/shot.py シナリオ.json 出力フォルダ [名前の絞りこみ]
# シナリオ：[{ "name": "...", "vw": 390, "vh": 844, "mobile": true, "lang": "ja", "query": "?seed=5", "steps": [...] }]
# 手順：{"js": "式"} / {"wait": ミリ秒} / {"step": [フレーム数, dt]} / {"btn": "ボタンのキー"} / {"tap": [x, y]}
#       {"click": [x, y]} / {"key": "Space"} / {"swipe": [x, y, dy]} / {"shot": "ファイル名"} / {"fps": 秒}
import json, sys, os, time, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
URL = (ROOT / 'index.html').as_uri()

def run(scen_path, out_dir, only=None):
    scens = json.load(open(scen_path, encoding='utf-8'))
    os.makedirs(out_dir, exist_ok=True)
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge', headless=True)
        for sc in scens:
            if only and only not in sc['name']:
                continue
            mobile = sc.get('mobile', False)
            ctx = browser.new_context(viewport={'width': sc['vw'], 'height': sc['vh']}, device_scale_factor=sc.get('dpr', 2 if mobile else 1),
                                      is_mobile=mobile, has_touch=mobile, locale='ja-JP' if sc.get('lang', 'ja') == 'ja' else 'en-US')
            page = ctx.new_page()
            errors = []
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.add_init_script("localStorage.setItem('lumenreel_beyond.prefs', JSON.stringify({lang: '%s', muted: true}));" % sc.get('lang', 'ja'))
            page.goto(URL + sc.get('query', ''))
            page.wait_for_timeout(300)
            for st in sc['steps']:
                if 'js' in st:
                    page.evaluate(st['js'])
                elif 'wait' in st:
                    page.wait_for_timeout(st['wait'])
                elif 'step' in st:
                    n, dt = st['step']
                    page.evaluate('([n, dt]) => { LRB.hold = true; for (let i = 0; i < n; i++) LRB.step(1, dt); }', [n, dt])
                elif 'btn' in st:
                    b = page.evaluate('(k) => LRB.buttons().find(b => b.key === k)', st['btn'])
                    if not b:
                        errors.append('button not found: ' + st['btn'])
                        continue
                    if mobile:
                        page.touchscreen.tap(b['x'], b['y'])
                    else:
                        page.mouse.click(b['x'], b['y'])
                    page.wait_for_timeout(st.get('after', 80))
                    page.evaluate('LRB.hold && LRB.step(1, 0.016)')
                elif 'tap' in st:
                    page.touchscreen.tap(*st['tap'])
                elif 'click' in st:
                    page.mouse.click(*st['click'])
                elif 'key' in st:
                    page.keyboard.press(st['key'])
                elif 'swipe' in st:
                    x, y, dy = st['swipe']
                    cdp = ctx.new_cdp_session(page)
                    pts = [{'x': x, 'y': y}]
                    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': pts})
                    for k in range(1, 9):
                        cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y + dy * k / 8}]})
                    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
                elif 'shot' in st:
                    path = os.path.join(out_dir, st['shot'] + '.png')
                    page.screenshot(path=path)
                    results.append(path)
                elif 'fps' in st:
                    page.evaluate('LRB.hold = false')
                    page.wait_for_timeout(int(st['fps'] * 1000))
                    print(sc['name'], 'fps', page.evaluate('LRB.fps'))
                elif 'print' in st:
                    print(sc['name'], json.dumps(page.evaluate(st['print']), ensure_ascii=False))
            if errors:
                print(sc['name'], 'ERRORS:', list(dict.fromkeys(errors))[:4])
            ctx.close()
        browser.close()
    print('\n'.join(results))

if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
