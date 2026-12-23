"""小型端末の縦横切り替え、札とマスの対応、地図と終幕のボタンを検査する。"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
KEY = 'onePromptWorlds.beyond6.v3'
# 同じページを広げたり縮めたりする。タブレットから小型縦画面への縮小も含む。
SIZES = [(320, 568), (568, 320), (768, 1024), (375, 667), (667, 375),
         (390, 844), (844, 390), (896, 414), (1024, 768), (320, 568)]


def check(browser):
    page = browser.new_page(viewport=dict(width=320, height=568), is_mobile=True,
                            has_touch=True, device_scale_factor=2)
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.goto((ROOT / 'index.html').as_uri())
    ev = page.evaluate
    ev("""key=>{
      const record=Object.fromEntries(Floors.map(l=>[l.id,{steps:l.par,gold:true,revision:l.revision??1}]));
      localStorage.setItem(key,JSON.stringify({id:'N24',record,unlocked:Floors.map(l=>l.id),
        migrated:false,archive:{},activeRevision:1,
        started:true,ended:false,sound:false,fast:false,ending:true,path:[],honors:{gold:[30],clear:[30]}}))
    }""", KEY)
    page.reload()

    def tap(cmd):
        page.locator(f'[data-cmd="{cmd}"]:visible').last.tap()

    def scene(name, selectors):
        # 章内だけは縦にスクロールできる。各行の全体と両端の操作が枠内に入ること。
        if name == 'chapter':
            assert page.locator('#dialog').evaluate("""(d,sel)=>{
              const start=d.scrollTop, frame=d.getBoundingClientRect();
              const ok=[...d.querySelectorAll(sel)].every(el=>{
                el.scrollIntoView({block:'nearest',behavior:'instant'});
                const r=el.getBoundingClientRect();
                return r.top>=frame.top-1 && r.bottom<=frame.bottom+1 && r.left>=frame.left-1 &&
                       r.right<=frame.right+1 && el.scrollWidth<=el.clientWidth+1
              });
              d.scrollTop=start;
              return ok
            }""", selectors), (w,h,name)
            selectors = '#dialog'
        bad = ev("""sel=>[...document.querySelectorAll(sel)].filter(e=>{
          const r=e.getBoundingClientRect();
          return r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth+1 ||
                             r.bottom > innerHeight+1 || e.scrollWidth > e.clientWidth+1)
        }).map(e=>[e.id||e.className,e.textContent.slice(0,18)])""", selectors)
        assert not bad, (w,h,name,bad)
        if os.getenv('SHOTS_DIR'):
            folder = Path(os.environ['SHOTS_DIR']) / f'{w}x{h}'
            folder.mkdir(parents=True, exist_ok=True)
            page.wait_for_timeout(260)
            page.screenshot(path=folder / (name + '.png'), scale='css')

    w, h = SIZES[0]
    scene('title', '#title button,#marque h1,#title .version')
    tap('begin')
    page.locator('#game').wait_for()
    if page.locator('#game.visiting').count():
        page.keyboard.press('Space')
    for w, h in SIZES:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_function("""([w,h])=>innerWidth===w && innerHeight===h &&
            document.getElementById('sky').width===w*2""", arg=[w,h])
        scene('board', '#floorNo,#floorName,#nav,#board,aside,#stats,.qtitle,.row,#guide,#tools')
        assert ev("""()=>{
          const board=document.querySelector('#board').getBoundingClientRect();
          const k=board.width/660;
          return [...document.querySelectorAll('#cells button')].every((b,i)=>{
            const x=board.left+(86+122*(i%5))*k, y=board.top+(86+122*Math.floor(i/5))*k;
            return document.elementFromPoint(x,y)===b && b.dataset.p===String(i)
          }) && document.querySelectorAll('#cells button').length===25
        }"""), (w,h,'盤と入力位置')
        assert ev("""()=>document.querySelector('#tools').getBoundingClientRect().bottom <=
            document.querySelector('aside').getBoundingClientRect().bottom"""), (w,h,'札と操作')
        page.locator('.row[data-id="5"]').tap()
        scene('aim', '.row,.pick,.skill,#guide,#tools')
        tap('cancel')
        tap('hint')
        scene('hint', '#dialog,.advice,.actions button')
        tap('close')
        tap('menu')
        scene('menu', '#dialog,.actions button')
        tap('map')
        scene('map', '#dialog,.land,.actions button')
        for ch, count in [(2,7),(4,9)]:
            tap(f'chapter-{ch}')
            assert page.locator('.stop').count() == count
            if ch == 4:
                assert page.locator('.stop.here').evaluate("""el=>{
                  const r=el.getBoundingClientRect(),d=el.closest('#dialog').getBoundingClientRect();
                  return r.top>=d.top-1 && r.bottom<=d.bottom+1
                }"""), (w,h,'現在地')
            scene('chapter', '.stop,.stopText,.seal,.actions button')
            tap('chapter-0')
        tap('album')
        assert page.locator('.leaves button').count() == 15
        scene('album', '#dialog,.leaves button,.actions button')
        tap('read-epilogue')
        tap('story-next')
        assert page.locator('.album').is_visible()
        tap('close')
        tap('ending')
        for name in ['release', 'epilogue']:
            assert page.locator(f'.story[data-story="{name}"]').is_visible()
            tap('story-next')
        scene('end', '#dialog,.scene,.medal,.actions button')
        tap('resume')
        assert ev('k=>JSON.parse(localStorage.getItem(k)).path.length', KEY) == 0
        assert not errors, errors
        print(w,h,'盤・札・ヒント・地図・見返し・復帰 OK', flush=True)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        check(b)
        b.close()
