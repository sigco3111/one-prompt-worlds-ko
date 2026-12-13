# 表示検査専用。途中の状態を作り、実プレイ結果とは分ける。
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
here=Path(__file__).resolve().parent
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':int(sys.argv[1]) if len(sys.argv)>1 else 1366,'height':int(sys.argv[2]) if len(sys.argv)>2 else 768})
 p.on('pageerror',lambda e:print('ERROR',str(e)[:400]))
 p.goto((here.parent/'index.html').as_uri())
 def shot(label):
  p.wait_for_timeout(800)
  p.screenshot(path=here/('look-'+label+'.jpg'),quality=93)
 def click(k):
  p.locator('[data-act="'+k+'"]').first.click()
 p.evaluate("""() => {
 const R=Realm,s=R.start();s.land.forEach(l=>l.status="home");R.cross(s);
 s.g=9000;s.f=9000;
 localStorage.setItem('kaiten1582.29.1',JSON.stringify(s))
 }""")
 p.reload();click('resume');shot('east');click('march');shot('eastmarch');click('go-1');click('deal');click('trade');shot('easttrade')
 click('pact');click('ally');shot('eastally')
 click('menu');click('restart');click('new');p.wait_for_timeout(750);click('march');shot('west')
 b.close()
