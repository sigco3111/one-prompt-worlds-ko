"""Chrome の通常入力で通す。検証専用。魚の座標・狙い・判定を内部から読み取る。"""
from pathlib import Path
import sys
import time
from playwright.sync_api import sync_playwright

log = []
shots = '--shots' in sys.argv
root = Path(__file__).resolve().parents[1]
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome', headless=True)
    print(browser.version, flush=True)
    page = browser.new_page(viewport={'width':1280,'height':720},accept_downloads=True)
    page.on('pageerror',lambda e:log.append(e.stack))
    js = page.evaluate
    key,click,wait = page.keyboard.press,page.mouse.click,page.wait_for_timeout
    def snap(name):
        if shots:
            page.screenshot(path=str(root/(name+'.jpg')),quality=93)
    def until(test):
        page.wait_for_function(test,timeout=7000)
    def status():
        return js("""() => {
          const s=g.sea, f=s.target(),t=s.task;
          return [g.mode,g.z*7+g.q,f.x,f.y,g.cam.x,g.cam.y,
            t.zoom??(t.need.reduce((a,b)=>a+b,0)>1?0:1),
            t.echo?.name||'',s.fish[1].show,g.aim?.counts]
        }""")
    page.goto((root/'index.html').as_uri())
    until("g.buttons.length>0")
    snap('title')
    click(350,540)
    until("g.mode==='play'&&g.aim!==null")
    for n in range(35):
        until("g.mode==='play'&&g.buttons.length>0")
        m,num,tx,ty,_,_,lens,echo,awake,_=status()
        assert n==num,(n,status())
        z,q = divmod(n,7)
        # 海図で生息地へ行き、指定のレンズへ。何度か撮り直す。
        click(22+268*tx/3840,596+101*ty/1440)
        until("!g.nav")
        key(str(lens+1))
        for retry in range(4):
            m,num,tx,ty,cx,cy,_,_,awake,_=status()
            x,y=tx-cx,ty-cy
            if q==3 and (z!=0 and not js('g.sea.target().show')):y-=65
            if q==5 and not awake:y-=54
            if not ((z==0 and q in [0,3]) or (z>0 and q==2)):
                click(x,y,button='right')
                wait(720 if q!=5 else 1150)
            if echo:
                pos=status()
                u,v=pos[2]-cx,pos[3]-cy
                page.mouse.move(u+(0 if q==6 else -127),v+(0 if q==6 else 41))
                key('q')
                wait(390)
            # ファインダーを主役の近くに置き、実際の撮影判定を読んで構図を選ぶ。
            deadline=time.monotonic()+3.5
            while time.monotonic()<deadline:
                target=js("""()=>{
                  const s=g.sea,f=s.target(),c=g.cam,w=Tide.frameWidths[g.zoom],h=w*2/3;
                  const wanted=s.task.need;
                  for(let r=0;r<=5;r++){
                    for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){
                      if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
                      const x=clip(f.x-c.x+dx*w*.073,w/2+4,1276-w/2);
                      const y=clip(f.y-c.y+dy*h*.082,h/2+4,716-h/2);
                      if(!buttonAt({x,y})&&s.assess(x+c.x,y+c.y,g.zoom).ok)return [x,y]
                    }
                  }
                }""")
                if target:
                    page.mouse.move(*target)
                    if shots and n in (1,3,6,10,15,19,23,25,26,27,30,33,34):
                        wait(80)
                        snap('shot'+str(n))
                    click(*target)
                    if js("g.mode==='result'"):break
                wait(85)
            if js("g.mode==='result'"):break
            snap('fail')
            print('再試行',status(),flush=True)
        assert js("g.mode==='result'"), (n,status(),log)
        until('g.age>.34')
        print(n+1,js("[g.card.stars,g.sea.task.title,Math.round(g.sea.t*10)/10]"),flush=True)
        if shots and n in [2,10,34]:snap('got'+str(n))
        key('Enter')
    until("g.mode==='ending'&&g.age>1.6")
    assert not log,log
    snap('end')
    print(js("[g.record.progress,g.images.filter(Boolean).length,g.canSave,Object.values(localStorage).join('').length]"))
    click(320,643)
    until("g.mode==='album'&&g.buttons.length>0")
    snap('last')
    click(170,262)
    until("g.mode==='photo'&&g.buttons.length>0")
    with page.expect_download() as dl: click(956,548)
    print(dl.value.suggested_filename,dl.value.failure())
    key('Escape')
    key('Escape')
    until("g.mode==='ending'&&g.buttons.length>0")
    click(636,645)
    until("g.mode==='play'&&g.q===0&&g.z===0")
    page.reload()
    until("g.mode==='title'&&g.images.filter(im=>im?.naturalWidth).length===35")
    key('Enter')
    until("g.mode==='album'&&g.album===4")
    assert not log,log
    print('結末・写真保存・再挑戦・再読み込み後の写真帖を確認')
    browser.close()
