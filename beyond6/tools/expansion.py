"""v1.2.0 の追加・改訂面を実画面で再挑戦。専用の空のブラウザだけで実行する。
python tools/expansion.py [画像出力先]。時計を止めるのは連続写真の検査だけ。
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import subprocess
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
V2 = 'onePromptWorlds.beyond6.v2'
V3 = 'onePromptWorlds.beyond6.v3'


def load(module):
    return json.loads(subprocess.check_output(
        ['node', '-e', f"console.log(JSON.stringify(require('./tools/design/v120/{module}')))"], cwd=ROOT))


OLD = load('levels110')
BOARDS = load('boards')
DATA = dict(started=True, ended=True, ending=True, sound=True, fast=False,
            path=[[2, 3], [4, 0], [5, 4], [3, 0], [4, 0]], id='N24', honors=dict(clear=[24], gold=[24]),
            unlocked=[l['id'] for l in OLD],
            record={l['id']: dict(steps=l['par'], gold=True) for l in OLD})


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == '/favicon.ico':
            self.send_response(204)
            self.end_headers()
        else:
            super().do_GET()


def shot(p, name):
    if OUT:
        OUT.mkdir(parents=True, exist_ok=True)
        p.screenshot(path=OUT / (name+'.png'), scale='css', animations='disabled')


def click(p, cmd):
    item = p.locator(f'[data-cmd="{cmd}"]:visible').last
    if p.evaluate('navigator.maxTouchPoints'):
        item.tap()
    else:
        item.click()


def fresh(browser, url, size, errors):
    w, h = size
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=min(size) < 450)
    p.set_default_timeout(12000)
    p.on('pageerror', lambda exc: errors.append(str(exc)))
    p.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    p.goto(url)
    p.evaluate('([key,data])=>localStorage.setItem(key,JSON.stringify(data))', [V2, DATA])
    p.reload()
    p.evaluate("""() => {
      window.saveData=()=>JSON.parse(localStorage.getItem('onePromptWorlds.beyond6.v3'));
      window.cell=(src,d)=>{
        const r=ClockRules, save=saveData();
        let s=r.start(Floors.find(x=>x.id===save.id));
        for(const [i,j] of save.path)s=r.play(s,i,j).s;
        return r.moves(s).find(a=>a.source===src&&a.d===d).cells[0]
      };
    }""")
    assert p.evaluate('Object.values(saveData().record).filter(x=>x.gold).length') == 22
    assert '旧24面 全金達成' in p.locator('#marque').inner_text()
    return p


def pairs(path):
    return zip(map(int, path[::2]), map(int, path[1::2]))


def move(p, src, d, skip=True, tap=False):
    if tap:
        n = p.evaluate(f'cell({src},{d})')
        if src:
            p.locator(f'.row[data-id="{src}"]').tap()
        p.locator(f'#cells button[data-p="{n}"]').tap()
    else:
        if src:
            p.keyboard.press(str(src))
        p.keyboard.press(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][d])
    if skip:
        p.keyboard.press('Space')


def result(p, gold, path):
    p.locator('.win').wait_for()
    assert p.evaluate('saveData().path') == [list(t) for t in pairs(path)]
    assert p.locator('.win .medal.dim').count() == int(not gold)
    assert (p.locator('.checks .met').count() == 2) == gold


def layout(p, name, sel, scroll=False):
    bad = p.evaluate("""([s,scroll])=>[...document.querySelectorAll(s)].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width && (r.left< -1 || r.right>innerWidth+1 ||
         (!scroll&&(r.top< -1||r.bottom>innerHeight+1)) || e.scrollWidth>e.clientWidth+2)
    }).map(e=>[e.className,e.textContent.slice(0,28),e.scrollWidth,e.clientWidth])""", [sel, scroll])
    assert not bad, (name, bad)


def campaign(browser, url, errors):
    p = fresh(browser, url, (1366, 768), errors)
    shot(p, 'honors')
    click(p, 'extras')
    assert p.locator('.stop').count() == 8
    shot(p, 'extras')
    click(p, 'chapter-0')
    shot(p, 'map')
    click(p, 'chapter-4')
    assert p.locator('.stop').count() == 9
    shot(p, 'castle')
    click(p, 'chapter-0')
    click(p, 'extras')
    for b in BOARDS:
        bid = b['id']
        p.locator(f'button[data-stage="{bid}"]').click()
        assert p.locator('#floorName').inner_text() == b['name']
        assert not p.locator('#game.visiting,.row.loan.locked,.welcome').count()
        p.mouse.move(5, 5)
        p.wait_for_timeout(140)
        shot(p, bid)
        click(p, 'hint')
        assert not p.locator('[data-cmd=gold-hint]').count()
        click(p, 'close')
        for src, d in pairs(b['alt']):
            move(p, src, d)
        result(p, False, b['alt'])
        if bid == 'X32':
            assert '4手以内' in p.locator('.checks .met').inner_text()
            assert '主に' in p.locator('.checks .missing').inner_text()
            shot(p, 'four-normal')
            click(p, 'map')
            click(p, 'chapter-3')
            assert '同士討ちも' in p.locator('[data-stage=X32] .seal').inner_text()
            shot(p, 'map-normal')
            click(p, 'close')
        click(p, 'retry')
        click(p, 'hint')
        click(p, 'gold-hint')
        if bid == 'X41':
            assert 'あと一撃' in p.locator('.advice').inner_text()
        click(p, 'gold-more')
        assert '金への一手' in p.locator('h2').inner_text()
        click(p, 'close')
        if bid == 'X41':
            # 兎が生きていても金に届かない場合。同じ言葉から判断を続けられる。
            for src, d in pairs('0100330200'):
                move(p, src, d)
            result(p, False, '0100330200')
            click(p, 'retry')
        if bid == 'X32':
            move(p, 3, 2)
            for cmd in ['hint', 'gold-hint', 'gold-more']:
                click(p, cmd)
            assert 'クリアはできる' in p.locator('.advice').inner_text()
            click(p, 'more')
            assert '次の一手の例' in p.locator('h2').inner_text()
            click(p, 'close')
            click(p, 'undo')
        for src, d in pairs(b['path']):
            move(p, src, d)
        result(p, True, b['path'])
        if bid == 'X32':
            shot(p, 'four-gold')
            click(p, 'retry')
            for src, d in pairs(b['alt']):
                move(p, src, d)
            result(p, False, b['alt'])
            assert p.evaluate("saveData().record.X32.gold")
            assert '取得記録' in p.locator('.medal').inner_text()
        print(b['name'], '非金・ヒント・金 OK', flush=True)
        click(p, 'map')
        click(p, 'extras')
    data = p.evaluate('saveData()')
    assert data['honors']['gold'] == [24, 30] and data['honors']['clear'] == [24, 30]
    assert sum(x['steps'] for x in data['record'].values()) == 100
    assert p.evaluate('k=>JSON.parse(localStorage.getItem(k))', V2) == DATA
    shot(p, 'completed')
    p.close()


def screens(browser, url, errors):
    for size in [(960, 720), (390, 844), (375, 667), (844, 390), (320, 568)]:
        w, h = size
        p = fresh(browser, url, size, errors)
        prefix = str(w)+'-'
        shot(p, prefix+'title')
        layout(p, '表紙', '#marque button,#marque p')
        click(p, 'map')
        shot(p, prefix+'map')
        layout(p, '地図', '.land,.thread,.ribbon,.actions button', True)
        click(p, 'chapter-4')
        shot(p, prefix+'castle')
        layout(p, '王城', '.stop,.stopText,.seal,.actions button', True)
        p.locator('[data-stage=N24]').scroll_into_view_if_needed()
        shot(p, prefix+'tail')
        click(p, 'chapter-0')
        click(p, 'extras')
        layout(p, '旧配置', '.stop,.stopText,.seal,.actions button', True)
        shot(p, prefix+'extras')
        click(p, 'floor-27')
        move(p, 2, 3, tap=w != 960)
        p.keyboard.press('5')
        p.wait_for_timeout(160)
        shot(p, prefix+'twins')
        layout(p, '鏡と札', '#guide,#stats,.row,.skill,.pick,#tools,#floorNo,#nav')
        p.keyboard.press('Escape')
        for src, d in pairs('523151'):
            move(p, src, d, tap=w != 960)
        result(p, True, '23523151')
        shot(p, prefix+'win')
        layout(p, '金', '.checks,.medal,.actions button,.win .plain')
        click(p, 'retry')
        click(p, 'hint')
        shot(p, prefix+'hint')
        layout(p, 'ヒント', '.actions,.actions button,.advice')
        click(p, 'close')
        for src, d in pairs('2344223151'):
            move(p, src, d, tap=w != 960)
        result(p, False, '2344223151')
        shot(p, prefix+'again')
        layout(p, '非金', '.checks,.medal,.actions button,.win .plain')
        print(size, '地図、実操作、ヒント、金取得後の再挑戦 OK', flush=True)
        p.close()


def run(*tests):
    errors = []
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT))) as server:
        worker = Thread(target=server.serve_forever)
        worker.start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch()
                try:
                    for test in tests:
                        test(browser, f'http://127.0.0.1:{server.server_port}/', errors)
                        assert not errors, errors
                finally:
                    browser.close()
        finally:
            server.shutdown()
            worker.join()


if __name__ == '__main__':
    run(campaign, screens)
