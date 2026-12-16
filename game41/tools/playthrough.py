"""実時間のキーボード通し試験。ゲーム内部の情報を参照しない。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from time import monotonic
out=Path(__file__).resolve().parents[1]
folder=out/'tools'/'qa'
folder.mkdir(exist_ok=True)
print(folder,flush=True)
with sync_playwright() as pl:
    browser=pl.chromium.launch()
    page=browser.new_page(viewport={'width':1366,'height':768})
    page.on('pageerror',lambda m: print('ERROR',m,flush=True))
    page.goto((out/'index.html').as_uri())
    page.wait_for_timeout(850)
    page.screenshot(path=folder/'start.png')
    page.evaluate('''() => {window.records=[];let t0=performance.now(),n=0; function measure(t){n++;if(t-t0>=5000){records.push(Math.round(10000*n/(t-t0))/10);t0=t;n=0}requestAnimationFrame(measure)}requestAnimationFrame(measure)}''')
    page.click('#go')
    then=monotonic()
    held=set()
    nextcut=5.95
    nextdash=8
    count=0
    screen=[1,2.7,5.6,6.3,7,9,11,14,19,27]+list(range(35,226,12))+list(range(226,368,3))+list(range(370,505,10))
    lost=0
    while monotonic()-then<510:
        t=monotonic()-then
        if screen and t>=screen[0]:
            n=screen.pop(0)
            page.screenshot(path=folder/('run%04d.png'%(n*10)))
            print('capture',n,'frames of input',count,flush=True)
        if page.is_visible('#endmenu'):
            page.screenshot(path=folder/('final%d.png'%lost))
            # 画面に表示される終了位置のラベルで、再出撃か記録か分岐
            if page.inner_text('#again')=='もう一度':
                print('result',t,'fps:',page.evaluate('records'),flush=True)
                page.wait_for_timeout(400)
                page.click('#again')
                page.wait_for_timeout(830)
                page.screenshot(path=folder/'again.png')
                page.reload();page.wait_for_timeout(850);page.screenshot(path=folder/'record.png')
                break
            lost+=1
            print('lost',t,flush=True)
            page.wait_for_timeout(700)
            page.click('#again')
            held=set()
        if t>5:
            keys=set()
            if t>10:
                keys.add('ArrowUp' if (t-10)%3.94>1.97 else 'ArrowDown')
            if (t-5)%3.6<1.3:keys.add('ArrowRight')
            elif (t-5)%3.6>2.23:keys.add('ArrowLeft')
            for k in held-keys:page.keyboard.up(k)
            for k in keys-held:page.keyboard.down(k)
            held=keys
            if t>=nextcut:
                page.keyboard.press('Space')
                nextcut=t+.49
            if t>=nextdash:
                page.keyboard.press('Shift')
                nextdash=t+2.52
        count+=1
        page.wait_for_timeout(42)
    browser.close()
