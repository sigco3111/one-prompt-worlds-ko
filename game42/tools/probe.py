"""初回のフレーム落ちを切り分ける検査。本編の表示を部分的に抑制して比較する。"""
from bench import *
with sync_playwright() as p:
 for mode,seq in [('fade',"for(let n of notices)n.style.transition='opacity .17s'"),('controls',''),('UI',"document.querySelector('#hud').style.display='none'"),('notice off',"for(let n of notices)n.hidden=true"),('no transition',"for(let n of notices)n.style.transition='none'"),('flat',"for(let n of notices)n.style.cssText='opacity:0;transition:none;transform:none;text-shadow:none'"),('always on',"for(let n of notices)n.style.cssText='opacity:1!important'")]:
   with p.chromium.launch(channel='chrome') as b:
    tab=setup(b,'index',1600,900)
    tab.keyboard.press('t');tab.keyboard.press('Tab');tab.keyboard.press('Tab')
    tab.evaluate("()=>{"+seq+"}")
    r=tab.evaluate(driver,2.7)
    print(mode,r['slow'],r['profile'],flush=True)
    tab.close()
