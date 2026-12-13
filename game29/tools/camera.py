# 通常操作によるカメラ・保存・メニューの検査。描画間隔は requestAnimationFrame を観測。
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'tools'/'camera'
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':1366,'height':768})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:200]))
 p.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
 p.goto((root/'index.html').as_uri())
 def shot(name):
  p.screenshot(path=out/(name+'.jpg'),quality=94)
 def click(k):
  p.locator('[data-act="'+k+'"]:visible').first.click()
 def check():
  assert '安土城' in p.locator('#actions').inner_text()
 click('start');p.wait_for_timeout(750)
 click('sound');click('menu');click('help');p.keyboard.press('Escape')
 for k in ('market','farm','camp'):
  if not p.locator('#turn .on').count():click('next')
  click('build')
  if not p.locator('[data-act="build-'+k+'"]').is_enabled():click('next')
  click('build-'+k)
 click('story');click('detail');p.wait_for_timeout(650)
 shot('close')
 p.mouse.move(744,371);p.mouse.wheel(0,-220);p.wait_for_timeout(500)
 p.mouse.down(button='right');p.mouse.move(1164,371,steps=40);p.mouse.up(button='right');p.wait_for_timeout(300);shot('reverse')
 p.mouse.click(766,363);check()
 p.mouse.move(770,355);p.mouse.down();p.mouse.move(654,292,steps=5);p.mouse.up()
 p.mouse.click(651,304);check()
 p.keyboard.down('q')
 result=p.evaluate("""async ()=>{const t=performance.now(),ts=[];
 while(performance.now()-t<8000){ts.push(await new Promise(requestAnimationFrame))}
 const ds=ts.slice(1).map((v,i)=>v-ts[i]).sort((a,b)=>a-b);
 return {fps:ts.length*1000/(ts.at(-1)-ts[0]),p95:ds[Math.floor(ds.length*.95)],max:ds.at(-1)};}""")
 p.keyboard.up('q');print(result,flush=True)
 click('north');p.wait_for_timeout(500);shot('north')
 click('all');p.wait_for_timeout(600)
 click('goal');click('overview')
 p.reload();click('resume');p.wait_for_timeout(600)
 assert '開発済み' in p.locator('#actions').inner_text()
 for w,h in [(1024,680),(1280,720),(1920,1080)]:
  p.set_viewport_size({'width':w,'height':h});click('all');p.wait_for_timeout(600)
  shot('size-'+str(w))
  assert p.locator('header').bounding_box()['width']<w-120
 print('Errors',errors);assert not errors
 b.close()
