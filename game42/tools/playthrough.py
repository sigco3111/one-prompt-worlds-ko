"""通常の画面とキーのみで進行確認。試合の内部状態変更なし。"""
from check import *
from time import monotonic
sys.stdout.reconfigure(encoding='utf-8')
def duel(page,active):
    page.wait_for_selector('#hud',state='visible')
    until=monotonic()+112
    if active:page.keyboard.down('d')
    i=0
    while not page.is_visible('#result') and monotonic()<until:
        if active:page.keyboard.press(['j','j','k','j','j','u'][i%6])
        page.wait_for_timeout(116 if active else 240);i+=1
    if active:page.keyboard.up('d')
    assert page.is_visible('#result')
    print('result',page.inner_text('#result').replace('\n',' '),flush=True)
    return page.inner_text('#victory')
if __name__=='__main__':
 with sync_playwright() as p:
  with p.chromium.launch(channel='chrome') as b:
   tab=setup(b,'index')
   errors=[]
   tab.on('pageerror',lambda exc:errors.append(str(exc)))
   kb=tab.keyboard
   kb.press('/');assert tab.is_visible('#manual');kb.press('Escape')
   kb.press('ArrowLeft');assert tab.get_by_text('入門',exact=True).get_attribute('aria-pressed')=='true'
   t=monotonic();kb.press('Enter');tab.wait_for_selector('#intro',state='visible')
   tab.wait_for_selector('#hud',state='visible')
   print('intro -> hud',round(monotonic()-t,2),flush=True)
   kb.press('Escape');assert tab.is_visible('#pauseOptions');kb.press('Escape')
   for trial in range(3):
    result=duel(tab,True)
    if result=='VICTORY':break
    if trial<2:kb.press('Enter')
   t=monotonic();kb.press('Enter');tab.wait_for_selector('#hud',state='visible')
   assert not tab.is_visible('#intro')
   print('rematch -> hud',round(monotonic()-t,2),flush=True)
   duel(tab,False)
   kb.press('t');assert tab.is_visible('#training')
   for i in range(6):
      print(tab.inner_text('#pattern'),flush=True)
      kb.press('Tab')
   kb.press('r');kb.press('q');kb.press('m');kb.press('h')
   tab.set_viewport_size(dict(width=1024,height=768));tab.wait_for_timeout(300)
   kb.press('Escape');tab.click('#toHome');assert tab.is_visible('#home')
   assert not errors,errors
   print('ok',flush=True)
