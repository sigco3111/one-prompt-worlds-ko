"""通常のクリックだけで遊ぶ確認用。要 Python Playwright と Chrome。画像は一時フォルダへ。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile, sys
dest = Path(tempfile.gettempdir()) / 'last-train-check'
dest.mkdir(exist_ok=True)
print(dest,flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    print(browser.version,flush=True)
    page=browser.new_page(viewport={'width':1440,'height':810})
    page.on('pageerror',lambda e: print('ERROR',e,flush=True))
    page.set_default_timeout(5000)
    page.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    def at(id):
        return page.locator('[data-act="'+id+'"]').first
    def click(id):
        at(id).click()
    def shot(name,wait=260):
        page.mouse.move(10,540)
        page.wait_for_timeout(wait)
        page.screenshot(path=str(dest/(str(name)+'.jpg')),quality=91)
        print(name,flush=True)
    shot('title',3200)
    click('start')
    for j in range(10):
        shot('station'+str(j),1120)
        if j==0:
            page.locator('.engineArea').hover()
            page.screenshot(path=str(dest/'engine.jpg'),quality=91)
            click('buy:0')
            shot('preview')
            click('flip')
            click('prev')
            shot('flip')
            click('cancel')
            click('buy:0')
            click('commit')
            shot('attached')
            click('pair:0')
            click('flip')
            shot('move')
            click('cancel')
            click('buy:1')
            shot('confirm')
            click('cancel')
            if 'quick' in sys.argv:
                click('depart')
                shot('launch',650)
                shot('early',2800)
                break
        else:
            if j==1:
                click('log')
                shot('record')
                click('close')
            cards=page.locator('.card').all()
            opts=[(sum(w for n,w in [('火鳥',4),('雷雲',3),('陽鏡',4),('魔導炉',3),('結界',5),('工房',3),('輝弓',2),('共鳴',2)] if n in o.inner_text()),i) for i,o in enumerate(cards) if '資金不足' not in o.inner_text()]
            if opts:
                click('buy:'+str(max(opts)[1]))
                if j%2:click('flip')
                if j>=6:click('prev')
                if j in (4,8,9):shot('try'+str(j))
                click('commit')
        if j==9:shot('huge')
        click('depart')
        if j==0:
            shot('launch',620)
            shot('early',2380)
            click('pause')
            shot('paused')
            click('log')
            shot('close')
            click('close')
            click('pause')
            click('speed')
            click('speed')
        if j>=1:
            shot('ride'+str(j),2970)
        if j==7:
            click('focus:4')
            shot('zoom',650)
            click('all')
        if j in (3,6,9):
            page.get_by_text('第 9 / 9 波',exact=True).wait_for(timeout=60000)
            shot('boss'+str(j),610)
        page.locator('.dock,.failure,.epilogue').first.wait_for(timeout=90000)
        if at('retry').is_visible():
            shot('defeat')
            click('retry')
            shot('retry',1000)
            break
    if at('watch').is_visible():
        shot('ending',1200)
        click('watch')
        shot('after',4200)
        page.mouse.click(640,420)
        click('title')
        click('start')
        shot('new',930)
    browser.close()
