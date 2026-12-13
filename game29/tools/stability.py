# 別の一時ブラウザで月送り、地図の繰り返し操作、音源信号を検査する。
from pathlib import Path
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parents[1]
out=root/'tools'/'inspection'
out.mkdir(exist_ok=True)
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':1440,'height':900})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:200]))
 p.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
 # 音量検査専用。ゲームの音声出力へ別の解析ノードを並列につなぐ。
 p.add_init_script("""const orig=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(node,...rest){
 if(node===this.context.destination){
   window.meter=this.context.createAnalyser();
   orig.call(this,window.meter);
 }
 return orig.call(this,node,...rest);
 };""")
 p.goto((root/'index.html').as_uri())
 def vol():return p.evaluate("""()=>{const d=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(d);return Math.max(...d.map(Math.abs))}""")
 def click(k):p.locator('[data-act="'+k+'"]:visible').first.click()
 def shot(n):p.screenshot(path=out/(n+'.jpg'),quality=94)
 p.locator('[data-act="start"]').wait_for()
 p.wait_for_timeout(1050);shot('title')
 click('start');p.wait_for_timeout(150);audible=vol();p.wait_for_timeout(700);shot('azuchi')
 click('sound');p.wait_for_timeout(430);mute=vol()
 print('音声信号',audible,mute,flush=True)
 assert audible>.001 and mute<.0001
 click('march');p.wait_for_timeout(650);shot('all')
 click('back')
 click('build');click('build-market');p.wait_for_timeout(350);shot('build')
 for k in range(240):
  p.keyboard.press('Space')
  if k%20==0:
   p.mouse.move(750,370)
   p.mouse.wheel(0,-125)
   p.mouse.down(button='right')
   p.mouse.move(906,370,steps=9)
   p.mouse.up(button='right')
   p.keyboard.press('f')
   p.wait_for_timeout(545)
 def read(key):return p.locator('#'+key).inner_text()
 assert '1602年' in read('objective')
 print(read('stock'),flush=True)
 current=read('stock');p.reload();click('resume');p.locator('#stock').wait_for()
 assert current==read('stock')
 click('menu');click('restart');click('cancelNew');click('close')
 assert current==read('stock')
 assert not errors,errors
 print('240か月、再読込と初期化取り消し確認済み')
 b.close()
