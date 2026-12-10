# REALMFORGE IV — REALMS ／ ブラウザ確認の共通部品（Playwright + ヘッドレス Edge、file:// で開く）
import json, os, sys, time, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
URL = ROOT.joinpath('index.html').as_uri()
OUT = pathlib.Path(os.environ.get('RF4_OUT', str(ROOT / 'tools' / 'browser' / 'out')))
OUT.mkdir(parents=True, exist_ok=True)


class Drv:
    def __init__(self, w=1280, h=720, query='', headless=True, clear=True):
        self.pw = sync_playwright().start()
        self.br = self.pw.chromium.launch(channel='msedge', headless=headless)
        self.ctx = self.br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
        self.pg = self.ctx.new_page()
        self.errors = []
        self.logs = []
        self.pg.on('console', lambda m: (self.errors if m.type == 'error' else self.logs).append(m.text))
        self.pg.on('pageerror', lambda e: self.errors.append('PAGEERROR ' + str(e)))
        self.pg.goto(URL + ('?' + query if query else ''))
        if clear:
            self.pg.evaluate('localStorage.clear()')
            self.pg.goto(URL + ('?' + query if query else ''))
        self.pg.wait_for_function('window.RF4 && RF4.dbg && !document.body.classList.contains("loading")', timeout=60000)

    def js(self, code, arg=None):
        return self.pg.evaluate(code, arg) if arg is not None else self.pg.evaluate(code)

    def wait(self, sec):
        self.pg.wait_for_timeout(int(sec * 1000))

    def shot(self, name):
        p = OUT / (name + '.png')
        self.pg.screenshot(path=str(p))
        return str(p)

    def click(self, x, y, button='left'):
        self.pg.mouse.move(x, y)
        self.pg.mouse.down(button=button)
        self.pg.mouse.up(button=button)

    def btn(self, a, x=None):
        """data-a（と data-x）の見えているボタンを、本物のマウスで押す"""
        self.js('([a, x]) => { const b = [...document.querySelectorAll("[data-a]")].find(e => e.dataset.a === a && (x === null || e.dataset.x === x) && e.offsetParent && !e.disabled); if (b) b.scrollIntoView({block: "nearest"}); }', [a, None if x is None else str(x)])
        self.wait(0.15)
        bs = self.js('RF4.dbg.buttons()')
        for b in bs:
            if b['a'] == a and (x is None or b['x'] == str(x)):
                self.click(b['cx'], b['cy'])
                return b
        raise RuntimeError('ボタンがない: %s %s / %s' % (a, x, [(b['a'], b['x']) for b in bs][:40]))

    def city(self, cid):
        x, y = self.js('RF4.dbg.cityScreen(%s)' % json.dumps(cid))
        self.click(x, y)

    def close(self):
        self.br.close()
        self.pw.stop()

    def report(self):
        errs = self.errors + ['GAMEERR ' + e for e in (self.js('RF4.dbg.errors()') or [])]
        if errs:
            print('== エラー ==')
            for e in errs[:30]:
                print('  ', e[:500])
        else:
            print('エラーなし')
        return errs
