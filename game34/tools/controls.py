"""PCでの購入、保存、復帰、無購入の敗北と救援を検査。--long は別途、検査用の所持状態で長い編成を表示する。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile,sys
dest=Path(tempfile.gettempdir())/'last-train-controls'
dest.mkdir(exist_ok=True)
print(dest,flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True)
    p=b.new_page(viewport={'width':1280,'height':720})
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.set_default_timeout(5000)
    def button(s):return p.locator('[data-act="'+s+'"]').first
    def click(s):button(s).click()
    def shot(name,ms=350):
        p.mouse.move(7,300)
        p.wait_for_timeout(ms)
        p.screenshot(path=str(dest/(name+'.jpg')),quality=91)
        print(name,flush=True)
    p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    click('help')
    shot('book')
    click('close')
    click('sound')
    click('start')
    click('buy:0')
    click('prev')
    click('flip')
    p.keyboard.press('Escape')
    assert p.locator('#gold').inner_text()=='12'
    click('buy:0')
    click('commit')
    assert p.locator('#gold').inner_text()=='5'
    p.reload()
    click('continue')
    assert p.locator('#gold').inner_text()=='5'
    click('list')
    p.locator('#modal [data-act="pair:0"]').first.click()
    click('flip')
    click('next')
    click('commit')
    click('pair:0')
    click('up')
    shot('upgrade')
    click('commit')
    assert button('pause').is_visible()
    p.reload()
    click('continue')
    assert button('pause').is_visible()
    click('pause')
    click('focus:2')
    click('all')
    click('menu')
    click('title')
    click('new')
    click('start')
    click('reroll')
    click('commit')
    assert p.locator('#gold').inner_text()=='11'
    click('menu')
    click('title')
    click('new')
    click('start')
    click('depart')
    click('speed')
    click('speed')
    for i in range(5):
        p.locator('.dock,.failure').first.wait_for(timeout=65000)
        if button('retry').is_visible():break
        click('depart')
    shot('fail')
    click('retry')
    shot('rescue',900)
    assert button('depart').is_visible()
    if button('heal').is_enabled():
        click('heal')
        click('commit')
    if '--long' in sys.argv:
        p.evaluate("""()=>{
          const s=LT.start(7);
          s.stage=9;s.gold=380;
          const keys=Object.keys(LT.types).slice(1);
          s.pairs=Array.from({length:23},(_,i)=>({cars:[keys[(2*i)%12],keys[(2*i+1)%12]],lv:i%3+1}));
          localStorage.setItem('last_train_34_v1',JSON.stringify({s,check:s,ride:false}));
        }""")
        p.reload()
        click('continue')
        click('buy:0')
        click('slot:8')
        shot('long',1050)
        click('cancel')
        click('list')
        shot('scroll')
        click('close')
        click('depart')
        shot('longride',3700)
        click('pause')
        click('focus:6')
        shot('zoom')
    assert not errors, errors
    print('OK')
    b.close()
