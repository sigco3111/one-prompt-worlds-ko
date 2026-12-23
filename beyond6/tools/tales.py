"""絵本の全視聴と全送り、未読・既読・見返し、消音・復帰、手詰まりの操作を比較する。"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
KEY = 'onePromptWorlds.beyond6.v3'
PREFIX = 'onePromptWorlds.beyond6.story.'
# 各章の末尾だけ、攻略済みの手順を begin で復元。全30面の連続入力は browser.py で確認。
CHAPTERS = [
    ('N06', '441044', 'canal', 'O04'),
    ('N12', '00031331', 'sky', 'O07'),
    ('N18', '0033021242', 'castle', 'O10'),
    ('N24', '2340543040', 'epilogue', 'N24'),
]
PAIRS = {'canal': 'grove', 'sky': 'gate', 'castle': 'bridge', 'epilogue': 'release'}
# 音と動作の同期が意図せず変化しないよう、本文とは別に発音時刻を固定。
NOTES = {
    'prologue': (12000, [(420, 'needle'), (1660, 'seam'), (2650, 'darkMoon'), (3820, 'tug'), (5640, 'needle'), (7030, 'takeNeedle'), (7910, 'loose'), (9300, 'paws')]),
    'N06': (4000, [(420, 'tug'), (1320, 'paws'), (2840, 'needle')]),
    'grove': (3400, [(530, 'loose'), (1570, 'paws'), (2610, 'seam')]),
    'canal': (5600, [(860, 'splash'), (1720, 'water'), (2250, 'dusk'), (3900, 'paws'), (4710, 'seam')]),
    'N12': (4400, [(590, 'water'), (1320, 'tug'), (2270, 'call'), (3220, 'seam')]),
    'gate': (4000, [(510, 'loose'), (1030, 'call'), (1860, 'splash'), (2630, 'stairs')]),
    'sky': (4400, [(220, 'stride'), (760, 'stride'), (1870, 'wind')]),
    'N18': (4900, [(1200, 'call'), (1800, 'answer'), (3400, 'paws')]),
    'bridge': (3700, [(250, 'loose'), (1050, 'tower'), (2680, 'seam')]),
    'castle': (4200, [(380, 'needle'), (980, 'needle'), (1450, 'drawSilk'), (2630, 'needle'), (3230, 'needle'), (3690, 'drawSilk')]),
    'N20': (4100, [(360, 'wind'), (1420, 'spring'), (2810, 'takeNeedle')]),
    'stitch': (4300, [(1120, 'needle'), (3000, 'call'), (3600, 'answer')]),
    'N24': (7200, [(430, 'tug'), (1600, 'call'), (2200, 'answer'), (3410, 'dusk'), (5650, 'tug')]),
    'release': (6900, [(460, 'unite'), (3550, 'loose'), (4640, 'call'), (5240, 'answer'), (5910, 'seam')]),
    'epilogue': (10000, [(360, 'loose'), (1870, 'finch'), (2670, 'call'), (3270, 'answer'), (6550, 'paws'), (8700, 'seam')]),
}


def run(browser, w, h, watch):
    touch = w < 600
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=touch,
                            is_mobile=touch, device_scale_factor=2 if touch else 1)
    page.set_default_timeout(3500)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.clock.install(time='2026-01-01T00:00:00Z')
    page.clock.pause_at('2026-01-01T00:00:05Z')
    ev, key, advance = page.evaluate, page.keyboard.press, page.clock.fast_forward
    page.goto((ROOT / 'index.html').as_uri())

    def save():
        return ev('k=>JSON.parse(localStorage.getItem(k))', KEY)

    def seen(name):
        return ev('k=>localStorage.getItem(k)', PREFIX + name)

    def click(command):
        page.locator(f'[data-cmd="{command}"]:visible').last.evaluate('b=>b.click()')

    def press(selector):
        r = page.locator(selector).last.bounding_box()
        (page.touchscreen.tap if touch else page.mouse.click)(r['x']+r['width']/2, r['y']+r['height']/2)

    def observe():
        ev("""()=>{
          const fx=Music.fx, paint=Tales.paint;
          window.notes=[];window.paintCount=0;
          Music.fx=(n,...a)=>{notes.push(n);return fx(n,...a)};
          Tales.paint=(c,k,t,f)=>{window.at=t;paintCount++;return paint(c,k,t,f)};
        }""")

    def seed(stage, path='', all_done=False):
        ev("""([key,id,path,done])=>{
          const record={};
          for(const l of Floors){
            if(!done && l.id===id)break;
            record[l.id]={steps:l.par,gold:true,revision:l.revision??1}
          }
          localStorage.setItem(key,JSON.stringify({id,record,unlocked:Floors.map(l=>l.id),
            migrated:false,archive:{},activeRevision:Floors.find(l=>l.id===id).revision??1,
            started:true,fast:true,sound:true,honors:{clear:[],gold:[]},
            path:(path.match(/../g)||[]).map(m=>[+m[0],+m[1]])}))
        }""", [KEY, stage, path, all_done])
        page.reload()
        observe()

    def scene(name):
        return page.locator('.story[data-story="'+name+'"]').is_visible()

    def frame(label):
        assert ev("""()=>{const d=document.querySelector('#dialog'), r=d.getBoundingClientRect();
          return r.top>=-1 && r.bottom<=innerHeight+1 && d.scrollWidth<=d.clientWidth+1 &&
            d.scrollHeight<=d.clientHeight+1 && [...d.querySelectorAll('button,.words p')].every(b=>{
              const t=b.getBoundingClientRect();
              return t.left>=r.left && t.right<=r.right && t.bottom<=r.bottom+1
            })
        }"""), (w, label)
        if watch and os.getenv('SHOTS_DIR'):
            dest = Path(os.environ['SHOTS_DIR']) / str(w)
            dest.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=dest/(label+'.png'), scale='css')

    def play(name, following=None):
        assert scene(name) and not seen(name)
        before = save()
        total, cues = NOTES[name]
        ev('notes=[]')
        if watch:
            frame(name + '-start')
            t = 0
            for when, sound in cues:
                advance(when-t)
                t = when
                assert ev('at') == t and ev('notes.at(-1)') == sound, (name, t, ev('notes'))
                if when == cues[len(cues)//2][0]:
                    frame(name+'-mid')
            advance(total-40-t)
            assert scene(name) and not seen(name)
            frame(name+'-near')
            assert ev('notes.filter(n=>!["select","clear"].includes(n))') == [n for _, n in cues]
            advance(40)
        elif name == 'prologue':
            key('Space')
        else:
            press('.story .print')
        assert seen(name)=='1'
        assert page.locator('.story.is-still').is_visible()
        assert ev('at') == total
        assert not page.locator('.words .unspoken').count()
        count = ev('paintCount')
        advance(3000)
        assert ev('paintCount') == count
        assert save() == before
        press('.story .gold')
        if following:
            assert scene(following)
        else:
            assert not page.locator('.story').count()
        if name == 'epilogue':
            assert page.locator('.end.home').is_visible()

    # 初めの絵を閉じた時点では未読。音声が切れた状態で送っても一手を使わない。
    observe()
    key('Enter')
    advance(350)
    key('Escape')
    assert not seen('prologue') and not save()
    click('begin')
    play('prologue')
    states = [save()]
    assert states[0]['id']=='O01' and not states[0]['path']
    click('menu')
    click('map')
    click('album')
    assert page.locator('.leaves button:disabled').count()==14
    assert '影の王' not in page.locator('#dialog').inner_text()
    click('close')
    click('close')
    click('close')
    assert save() == states[0]
    for chapter, (boss, path, name, target) in enumerate(CHAPTERS, 1):
        seed(boss)
        click('map')
        click('chapter-'+str(chapter))
        page.locator(f'[data-stage="{boss}"]').evaluate('el=>el.click()')
        assert scene(boss) and not seen(boss)
        before = save()
        play(boss)
        assert not scene(boss) and seen(boss)=='1' and save()==before
        if boss == 'N24':
            assert page.locator('#game.visiting').is_visible()
            key('Space')
        click('retry')
        assert not page.locator('.story').count()
        click('menu')
        click('map')
        click('chapter-'+str(chapter))
        page.locator(f'[data-stage="{boss}"]').evaluate('el=>el.click()')
        assert not page.locator('.story').count()
        seed(boss,path)
        click('begin')
        assert page.locator('.win').is_visible() and not seen(name)
        click('next')
        assert save()['id']==target and save()['record'][boss]['gold']
        play(PAIRS[name], name)
        play(name)
        states.append(save())
        if name!='epilogue':
            assert not save()['path']
            # 結果画面から同じ章をまたいでも、読んだ挿絵は流れない。
            seed(boss,path)
            click('begin')
            click('next')
            assert save()==states[-1] and not page.locator('.story').count()
    seed('N20')
    click('map')
    click('chapter-4')
    page.locator('[data-stage="N20"]').evaluate('el=>el.click()')
    play('N20')
    assert page.locator('#game.visiting').is_visible()
    key('Space')
    seed('O12','2033430143')
    click('begin')
    click('next')
    play('stitch')
    assert len(ev('k=>Object.keys(localStorage).filter(s=>s.startsWith(k))', PREFIX))==15

    # 途中の盤面を失わず、地図から何度でも読める。非表示・消音・再表示の発音も検査。
    seed('N16','33',True)
    click('begin')
    before = save()
    click('menu')
    click('map')
    click('album')
    assert page.locator('.leaves button:enabled').count()==15
    click('read-prologue')
    advance(350)
    ev("""()=>{
      window.notes=[];window.started=0;
      const start=OscillatorNode.prototype.start;
      OscillatorNode.prototype.start=function(...a){started++;return start.apply(this,a)};
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'))
    }""")
    advance(3400)
    assert ev('at')==350 and ev('notes.length')==0
    ev("""()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}""")
    key('m')
    ev('started=0')
    advance(70)
    assert ev('at')==420 and ev('notes')==['needle'] and ev('started')==0
    key('m')
    advance(2230)
    assert ev('at')==2650
    assert ev('notes.filter(n=>n==="darkMoon").length')==1
    press('.leafKey')
    assert ev('at')==12000
    press('.leafKey')
    assert ev('at')==0
    key('Escape')
    assert page.locator('.album').is_visible()
    click('read-epilogue')
    key('Space')
    key('Space')
    assert page.locator('.album').is_visible()
    click('read-all')
    for name in NOTES:
        assert scene(name), name
        frame('review-' + name)
        advance(220)
        assert not ev('document.querySelector(".words p").classList.contains("unspoken")')
        if name == 'N24':
            advance(1680)
            assert page.locator('.words p.unspoken').count() == 3
            advance(500)
            assert page.locator('.words p.unspoken').count() == 2
        click('story-next')
    assert page.locator('.album').is_visible() and save()==before
    click('close')
    click('ending')
    assert scene('release')
    click('story-next')
    assert scene('epilogue')
    click('story-next')
    click('resume')
    assert save()==before
    key('z')
    assert not save()['path'] and not page.locator('.story').count()
    key('3')
    key('ArrowUp')
    key('Space')
    click('hint')
    click('more')
    assert '空振り' in page.locator('#dialog').inner_text()
    press('#dialog [data-cmd=undo]')
    assert not save()['path'] and not page.locator('.story').count()
    assert not errors, errors
    page.close()
    return states


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch()
        for size in [(375,667),(390,844),(1366,768),(1920,1080),(960,720),(320,568),(568,320),(844,390)]:
            full=run(b,*size,True)
            assert run(b,*size,False)==full
            print(size, '全視聴・全送りで記録一致。章の主、既読、見返し、非表示、消音、手戻り合格', flush=True)
        b.close()
