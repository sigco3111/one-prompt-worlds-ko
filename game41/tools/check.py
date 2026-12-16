"""表示とタッチ経路、回転、入力解除の検査。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
out=base/'tools'/'display'
out.mkdir(exist_ok=True)
print(out,flush=True)
with sync_playwright() as pl:
    b=pl.chromium.launch()
    for w,h in [(844,390),(740,360),(1920,1080),(1366,768)]:
        touch=w<1000
        p=b.new_page(viewport=dict(width=w,height=h),has_touch=touch,is_mobile=touch)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.goto((base/'index.html').as_uri())
        def shot(s,ms=115):
            p.wait_for_timeout(ms);p.screenshot(path=out/f'{w}{s}.png')
        def act(selector):
            if touch:p.tap('#'+selector)
            else:p.click('#'+selector)
        shot('title',740)
        act('how')
        shot('info')
        act('catalog')
        for i in range(5):
            shot('model'+str(i))
            act('next')
        act('close')
        act('back');act('audio')
        assert p.locator('#audio').get_attribute('aria-pressed')=='false'
        act('audio')
        assert p.locator('#audio').get_attribute('aria-pressed')=='true'
        act('go')
        p.wait_for_timeout(420)
        if touch:p.touchscreen.tap(w//2, h//2)
        else:p.keyboard.press('Enter')
        if touch:
            c=p.context.new_cdp_session(p)
            def taps(kind,*args):
                c.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(args)]))
            taps('Start',(130,280))
            taps('Move',(186,258))
            shot('flight',660)
            p.wait_for_timeout(300)
            taps('End')
            act('slash')
            shot('cut',216)
            shot('after',711)
            taps('Start',(124,234))
            taps('Move',(68,268))
            btn=p.locator('#boost').bounding_box()
            taps('Start',(68,268),(btn['x']+34,btn['y']+34))
            shot('dash',60)
            taps('End')
        else:
            shot('flight',1680)
            p.keyboard.press('Space');shot('cut',236)
            shot('after',723)
        act('pause')
        shot('pause')
        act('catalog');act('prev');act('close')
        assert p.is_visible('#info')
        act('back')
        assert not p.is_visible('#info')
        if touch:
            p.set_viewport_size(dict(width=h,height=w))
            shot('rotate')
            assert p.locator('#info').get_attribute('hidden') is None
            assert p.is_visible('#turn')
            p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(140)
            assert not p.is_visible('#turn')
            assert p.is_visible('#info')
            act('back')
            shot('back')
        act('pause');act('leave')
        assert p.is_visible('#go')
        if touch:
            p.set_viewport_size(dict(width=h,height=w))
            shot('portrait')
        print(w,h,errors,flush=True)
        p.close()
    b.close()
