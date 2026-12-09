# -*- coding: utf-8 -*-
# REALMFORGE I — TOWN ／ 実ブラウザ検証の小さな道具箱（Playwright・ヘッドレス Edge）。
# 用意: pip install playwright （Edge は Windows に入っているものを使う）
import json, os, subprocess
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)).replace(os.sep, '/')
GAME = os.path.dirname(os.path.dirname(HERE))
URL = 'file:///' + GAME + '/index.html'
OUT = HERE + '/out/'
os.makedirs(OUT, exist_ok=True)


def bot_saves(mode='smart', seed=1, limit=2400):
    """自動プレイ（tools/bot.js）を node で走らせ、段階ごとの街を out/ に保存データとして書き出す。"""
    if not os.path.exists(OUT + 'save_%s_win.json' % mode):
        subprocess.run(['node', GAME + '/tools/bot.js', mode, str(limit), '--seed=%d' % seed, '--dump=' + OUT.rstrip('/')], check=True, stdout=subprocess.DEVNULL)
    return {k: OUT + 'save_%s_%s.json' % (mode, k) for k in ('tier1', 'tier2', 'tier3', 'win')}


class G:
    def __init__(self, w=1280, h=720, query='', headless=True):
        self.pw = sync_playwright().start()
        self.b = self.pw.chromium.launch(channel='msedge', headless=headless)
        self.pg = self.b.new_page(viewport={'width': w, 'height': h})
        self.logs = []
        self.pg.on('console', lambda m: self.logs.append(m.type + ': ' + m.text))
        self.pg.on('pageerror', lambda e: self.logs.append('PAGEERROR: ' + str(e)))
        self.pg.goto(URL + query)
        self.pg.wait_for_timeout(900)

    def js(self, code):
        return self.pg.evaluate('(()=>{' + code + '})()')

    def wait(self, ms):
        self.pg.wait_for_timeout(ms)

    def start(self, name=None):
        if name:
            self.pg.fill('#nameIn', name)
        self.pg.click('[data-m=new]')
        self.wait(600)

    def state(self):
        return self.js('return RF.debug.state()')

    def tile(self, x, y):
        p = self.js('return RF.debug.tileScreen(%d,%d)' % (x, y))
        return p[0], p[1]

    def tab(self, cat):
        self.pg.click('.tab[data-cat="%s"]' % cat)

    def card(self, item):
        # 分類を自動で切り替えてから札を押す
        cat = self.js('for (const c of RF.CATS) if (RF.CAT_ITEMS[c.id].indexOf("%s")>=0) return c.id; return null' % item)
        cur = self.js('const t=document.querySelector(".tab.on"); return t?t.dataset.cat:null')
        if cat != cur:
            self.tab(cat)
        self.pg.click('.card[data-item="%s"]' % item)

    def click_tile(self, x, y, button='left'):
        px, py = self.tile(x, y)
        self.pg.mouse.move(px, py)
        self.pg.mouse.click(px, py, button=button)

    def drag_tiles(self, pts, steps=6):
        px, py = self.tile(*pts[0])
        self.pg.mouse.move(px, py)
        self.pg.mouse.down()
        for (x, y) in pts[1:]:
            qx, qy = self.tile(x, y)
            self.pg.mouse.move(qx, qy, steps=steps)
        self.pg.mouse.up()

    def cancel(self):
        self.pg.keyboard.press('Escape')

    def sim(self, sec):
        self.js('RF.debug.sim(%f)' % sec)
        self.wait(120)

    def look(self, x, y, s=None, th=None):
        self.js('RF.debug.look(%d,%d,%s,%s)' % (x, y, 'undefined' if s is None else s, 'undefined' if th is None else th))
        self.wait(250)

    def shot(self, path):
        self.pg.screenshot(path=path)

    def load(self, path):
        self.js('RF.debug.load(%s)' % open(path, encoding='utf-8').read())
        self.wait(400)

    def close(self):
        errs = [l for l in self.logs if 'error' in l.lower()]
        for l in errs[:30]:
            print('LOG', l)
        try:
            e = self.js('return RF.App.err||null')
            if e:
                print('APPERR', e)
        except Exception as ex:
            print('STATEERR', ex)
        self.b.close()
        self.pw.stop()
