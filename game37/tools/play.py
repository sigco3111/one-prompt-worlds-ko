# ルールの検算から得た入力列を、ブラウザの通常のボタン操作で再生する
from pathlib import Path
import subprocess, json, tempfile, sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path(tempfile.gettempdir())
seq=json.loads(subprocess.check_output(['node','tools/check.js','--inputs'],cwd=root))
p=sync_playwright().start()
b=p.chromium.launch(channel='chrome',headless=True)
t=b.new_page(viewport={"width":1366,"height":768})
errors=[]
t.on("pageerror",lambda e:errors.append(str(e)))
def shot(f):
    t.screenshot(path=str(out/('g37'+f+'.png')))
def click(action):
    sel='[data-lot="'+action[1:]+'"]' if action.startswith('@') else '[data-do="'+action+'"]'
    t.locator(sel+':visible').first.click(timeout=4000)
def day():
    return t.locator('.time').inner_text()
try:
    t.goto((root/'index.html').as_uri())
    shot('intro')
    click('new')
    shot('village')
    click('@wood')
    assert t.locator('.go').is_disabled()
    shot('one')
    click('undo')
    assert t.locator('.go').is_disabled()
    for i,actions in enumerate(seq):
        print(i,day(),actions,flush=True)
        for a in actions:
            before=day()
            click(a)
            if a=='go':
                if i==6:
                    t.wait_for_timeout(580)
                    shot('combo')
                t.wait_for_function("d=>document.querySelector('.time').innerText!==d",arg=before,timeout=8000)
            if i==2 and a=='make-mill':shot('site')
            if i==8 and a=='@farm':shot('suggest')
            if i==8 and a=='@mill':shot('pair')
            if i==68 and a=='@port':shot('late')
            if i==26 and a=='rank':t.wait_for_timeout(250);shot('rank')
            if i==47 and a=='inbox':t.wait_for_timeout(250);shot('letters')
        if i in (10,23,36,53,66):
            t.wait_for_timeout(820)
            shot('p'+str(i))
        if i==18:
            d=day()
            click('sound')
            t.reload()
            click('continue')
            assert day()==d
            click('sound')
    t.wait_for_timeout(2100)
    assert t.locator('#ending .theend').is_visible()
    shot('ending')
    click('continue')
    click('repeat')
    click('go')
    t.wait_for_timeout(2300)
    click('inbox')
    click('archive')
    t.wait_for_timeout(300)
    shot('archive')
    click('close')
    click('view')
    click('album-0')
    t.wait_for_timeout(300)
    shot('before')
    click('album-5')
    click('light')
    t.wait_for_timeout(200)
    shot('after')
    t.wait_for_timeout(5000)
    shot('quiet')
    t.mouse.move(630,400)
    click('in')
    click('out')
    click('return')
    click('menu')
    click('title')
    click('continue')
    shot('final')
    click('menu')
    click('reset')
    click('close')
    click('menu')
    click('reset')
    click('new')
    assert day()=='第 1 日目'
    assert not errors,errors
    print("通し確認完了")
except Exception:
    shot('failed')
    print(errors)
    raise
finally:
    b.close()
    p.stop()
