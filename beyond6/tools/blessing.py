"""番人の初登場、見返し、初回の水鏡を、実画面と仮想時計で検査する。"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
KEY = 'onePromptWorlds.beyond6.v3'
SEEN = 'onePromptWorlds.beyond6.welcome.'
SCENES = {'N20': 600, 'N22': 1200, 'N24': 1600}


def verify(browser, w, h):
    touch = w < 600
    p = browser.new_page(viewport=dict(width=w, height=h), is_mobile=touch,
                         has_touch=touch, device_scale_factor=2 if touch else 1)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    p.clock.install(time='2026-01-01T00:00:00Z')
    p.clock.pause_at('2026-01-01T00:00:05Z')
    p.goto((ROOT / 'index.html').as_uri())
    advance = p.clock.fast_forward
    key = p.keyboard.press
    ev = p.evaluate

    def click(cmd):
        p.locator(f'button[data-cmd="{cmd}"]:visible').last.evaluate('e=>e.click()')

    def tap(selector):
        box = p.locator(selector).bounding_box()
        (p.touchscreen.tap if touch else p.mouse.click)(
            box['x'] + box['width']/2, box['y'] + box['height']/2)

    def snap(name):
        if os.environ.get('SHOTS_DIR'):
            folder = Path(os.environ['SHOTS_DIR']) / str(w)
            folder.mkdir(exist_ok=True, parents=True)
            p.screenshot(path=folder / (name + '.png'), scale='css')

    def visiting():
        return bool(p.locator('#game.visiting').count())

    def save():
        return ev('k=>localStorage.getItem(k)', KEY)

    def load(stage, path=None, met=True, reset=True):
        if reset:
            ev('k=>localStorage.removeItem(k)', SEEN + stage)
        # テスト専用の空のブラウザ。途中手順の復元は本体の enter に任せる。
        ev("""([k,id,path,met])=>{
          const record={};
          if(met)for(const g of ['N06','N12','N18'])
            record[g]={revision:1,steps:Floors.find(l=>l.id===g).par,gold:false};
          localStorage.setItem(k,JSON.stringify({id,record,path,started:true,sound:true,
             activeRevision:1,migrated:false,archive:{},unlocked:[id],honors:{clear:[],gold:[]}}));
        }""", [KEY, stage, path or [], met])
        p.reload()
        ev("""()=>{
          const draw=Art.draw, actor=Actors.draw, fx=Music.fx;
          window.notes=[];
          Music.fx=(n,...a)=>{notes.push(n);return fx(n,...a)};
          Actors.draw=(c,k,...a)=>{
            if(c.canvas.id==='effects'&&k==='mio')window.reflection=true;
            if(c.canvas.id==='board'&&['mio','crown','shirabe'].includes(k))faces.push(k);
            return actor(c,k,...a)
          };
          Art.draw=(c,v,t)=>{
            window.faces=[];window.reflection=false;
            window.sample=[v.visit?.ms??null,v.firstRipple,v.active?.other??null];
            return draw(c,v,t)
          }
        }""")
        click('begin')

    for stage, total in SCENES.items():
        load(stage)
        before = save()
        assert visiting()
        last = 0
        for percent in [12, 36, 47, 60, 72, 81, 88, 96]:
            ms = total * percent // 100
            advance(ms-last)
            last = ms
            assert ev('sample[0]') == ms
            if percent == 36:
                assert set(ev('faces')) == ({'crown','mio','shirabe'} if stage=='N24' else {'mio'})
            assert ev("""()=>[...document.querySelectorAll('#guide,.qtitle,.row,#tools')].every(e=>{
              const r=e.getBoundingClientRect();
              return r.bottom<=innerHeight+1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1
            })""")
            snap(f'{stage}-{percent}')
        advance(total-last)
        assert not visiting() and save() == before and ev('sample[0]===null')
        assert ev('notes.filter(n=>n!=="select")') == ['spring','streams','unite' if stage=='N24' else 'bloom']
        advance(2000)
        assert '共闘を見返す' in p.locator('.qtitle').inner_text()
        tap('.welcome')
        advance(120)
        assert visiting()
        tap('[data-p="0"]')
        advance(100)
        assert not visiting() and save() == before and not p.locator('.chosen').count()
        click('retry')
        assert not visiting() and save() == before
        p.reload()
        click('begin')
        assert not visiting() and save() == before
        tap('.welcome')
        key('Space')
        assert not visiting() and save() == before
        if stage == 'N20':
            key('5')
            key('Enter')
            assert not visiting() and ev('k=>JSON.parse(localStorage.getItem(k)).path', KEY) == [[5,4]]
            key('z')
            assert save() == before
            # 指を押したまま演出が終わっても、離した瞬間に一歩進めてはいけない。
            click('welcome')
            advance(460)
            cell = p.locator('[data-p="22"]').bounding_box()
            p.mouse.move(cell['x']+20,cell['y']+20)
            p.mouse.down()
            advance(400)
            p.mouse.up()
            assert not visiting() and save() == before

    # 旧記録で未解放の番人がいる場合は、姿も台詞も先に見せない。
    load('N24', met=False)
    advance(660)
    assert visiting() and ev('faces.length===0')
    assert all(n not in p.locator('#game').inner_text() for n in ['アルク','ミオ','シラベ'])
    click('menu')
    assert not visiting()
    click('close')
    load('N24', reset=False)
    assert visiting()
    key('Enter')
    assert not visiting()

    # 27面の初手、二手目とも火球で紋が開く。履歴を戻すと最初の発動も戻る。
    load('N22')
    key('Space')
    key('2')
    key('ArrowRight')
    advance(700)
    assert ev('sample.slice(1)') == [True,2] and ev('reflection')
    snap('first-wave')
    key('Space')
    before = save()
    click('replay')
    advance(700)
    assert ev('reflection')
    key('Space')
    assert save() == before
    key('5')
    key('ArrowUp')
    advance(700)
    assert ev('sample.slice(1)') == [False,4] and not ev('reflection')
    snap('second-wave')
    key('z')
    key('z')
    assert not visiting()
    key('2')
    key('ArrowRight')
    advance(700)
    assert ev('reflection')
    load('N22', path=[[2,1]])
    assert not visiting()
    key('5')
    key('ArrowUp')
    advance(700)
    assert ev('sample.slice(1)') == [False,4] and not ev('reflection')
    load('N22', met=False)
    key('Space')
    key('2')
    key('ArrowRight')
    advance(700)
    assert ev('sample.slice(1)') == [True,2] and not ev('reflection')
    assert not errors, errors
    p.close()
    print(w, h, '登場・見返し・開花音・中断・未解放・初回の水鏡・途中復帰 一致', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for size in [(375,667),(390,844),(1366,768),(1920,1080)]:
            verify(browser, *size)
        browser.close()
