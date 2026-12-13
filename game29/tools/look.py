from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
here=Path(__file__).resolve().parent
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':int(sys.argv[1]) if len(sys.argv)>1 else 1440,'height':int(sys.argv[2]) if len(sys.argv)>2 else 900})
 p.on('console',lambda m:print(m.type,m.text[:200]))
 p.on('pageerror',lambda e:print('ERROR',str(e)[:400]))
 p.goto((here.parent/'index.html').as_uri())
 p.set_default_timeout(6000)
 def shot(label):
  p.wait_for_timeout(900)
  p.screenshot(path=here/('look-'+label+'.jpg'),quality=93)
 def click(k):
  p.locator('[data-act="'+k+'"]').first.click()
 shot('title')
 click('start');shot('start')
 click('build');shot('build')
 click('build-market');shot('market')
 click('recruit');click('raise');click('next');click('march');shot('march')
 click('go-4');shot('enemy')
 click('assault');p.wait_for_timeout(1000);shot('victory')
 b.close()
