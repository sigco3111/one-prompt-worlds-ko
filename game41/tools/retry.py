"""時刻を進める再出撃テスト。内部の勝敗や装甲値は変えない。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pl:
    b=pl.chromium.launch()
    p=b.new_page(viewport={'width':1280,'height':720})
    p.on('pageerror',lambda e: print('ERROR',e))
    p.add_init_script("""const raf=window.requestAnimationFrame.bind(window);let t=0;
      window.requestAnimationFrame = fn=>raf(()=>fn(t+=100));""")
    p.goto((root/'index.html').as_uri())
    p.click('#go')
    p.keyboard.press('Enter')
    p.wait_for_selector('#again',timeout=75000)
    p.screenshot(path=root/'tools'/'down.png')
    assert p.inner_text('#again')=='再出撃'
    p.click('#again')
    p.wait_for_timeout(330)
    p.screenshot(path=root/'tools'/'retry.png')
    assert p.is_visible('#pause')
    p.keyboard.press('Escape')
    assert p.is_visible('#info')
    p.keyboard.press('Escape')
    assert not p.is_visible('#info')
    p.keyboard.press('KeyM')
    p.reload();assert p.locator('#audio').get_attribute('aria-pressed')=='false'
    print('OK')
    b.close()
