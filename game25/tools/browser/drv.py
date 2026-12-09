# REALMFORGE III — GROWTH ／ ブラウザ確認の共通部品（Playwright + ヘッドレス Edge、file:// で開く）
import json, os, sys, time, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
URL = ROOT.joinpath('index.html').as_uri()
OUT = pathlib.Path(os.environ.get('RF3_OUT', str(ROOT / 'tools' / 'browser' / 'out')))
OUT.mkdir(parents=True, exist_ok=True)


class Drv:
    def __init__(self, w=1280, h=720, query='nosave', headless=True):
        self.pw = sync_playwright().start()
        self.br = self.pw.chromium.launch(channel='msedge', headless=headless, args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        self.ctx = self.br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
        self.pg = self.ctx.new_page()
        self.errors = []
        self.logs = []
        self.pg.on('console', lambda m: (self.errors if m.type == 'error' else self.logs).append(m.text))
        self.pg.on('pageerror', lambda e: self.errors.append('PAGEERROR ' + str(e)))
        self.pg.goto(URL + ('?' + query if query else ''))
        self.pg.wait_for_function('window.RF3 && window.RF3.R.ready', timeout=30000)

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

    def click_sel(self, sel):
        self.pg.click(sel)

    def text(self, sel):
        return self.pg.inner_text(sel)

    def close(self):
        self.br.close()
        self.pw.stop()

    def report(self):
        if self.errors:
            print('== コンソールのエラー ==')
            for e in self.errors[:30]:
                print('  ', e[:400])
        else:
            print('エラーなし')
