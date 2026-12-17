"""サブディレクトリでの静的配信、操作とサイズ変更、演武室を検査。"""
from check import *
import threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
# 検証中だけ、対象の作品をマウントする
class Local(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        if path.startswith('/gallery/game42/'):
            return super().translate_path(path[len('/gallery/game42'):])
        return str(base/'invalid')
    def log_message(self,*args):
        pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=base))
threading.Thread(target=http.serve_forever,daemon=True).start()
with sync_playwright() as p:
 with p.chromium.launch(channel='chrome') as b:
    page=b.new_page(viewport={'width':1280,'height':720})
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 and not r.url.endswith('ico') else None)
    kb=page.keyboard
    link='http://127.0.0.1:'+str(http.server_port)+'/gallery/game42/'
    page.goto(link);page.wait_for_selector('#home',state='visible')
    page.click('[data-level="2"]')
    kb.press('Enter');kb.press('Enter');page.wait_for_selector('#hud')
    page.wait_for_function("screenState==='play'")
    assert page.evaluate('level')==2
    kb.press('Escape');page.click('#toHome');page.click('#drill')
    for w,h in [(980,690),(1920,1080),(1440,900),(1280,720)]:
        page.set_viewport_size(dict(width=w,height=h));page.wait_for_timeout(150)
        actual=page.evaluate("[el('field').width,el('field').height]");assert actual==[w,h],actual
    # 短押しの反復。ラウンドの状態は書き換えない
    for k,act in [('j','cut'),('k','drop'),('l','kick'),('u','sun'),('s','dodge')]:
        kb.press('r');kb.press(k)
        page.wait_for_function("match.fighters[0].act==='"+act+"'",timeout=900)
    kb.press('r');kb.down('d');kb.press('k');kb.up('d')
    page.wait_for_function("match.fighters[0].act==='thrust'",timeout=900)
    kb.press('r')
    before=page.evaluate("cam.position.toArray()")
    kb.down('w');page.wait_for_timeout(735);kb.up('w')
    assert abs(page.evaluate("cam.position.x")-before[0])>1
    kb.press('q');assert page.evaluate('low&&!game.renderer.shadowMap.enabled')
    kb.press('q');kb.press('m');assert page.evaluate('muted')
    kb.press('Escape');tick=page.evaluate('match.tick');page.wait_for_timeout(200)
    assert tick==page.evaluate('match.tick')
    page.goto(link+'preview.html')
    page.click('#play');assert page.evaluate('!playing')
    page.select_option('#who',index=1)
    page.select_option('#act','drop')
    page.select_option('#shot',index=1);page.select_option('#rate','0.25')
    page.click('#reset')
    kb.press('ArrowRight');assert page.evaluate('f.id===1&&f.u===1')
    page.check('#line');page.check('#contact')
    page.locator('#scrub').focus();kb.press('Home')
    for i in range(35):page.click('#next')
    assert page.evaluate('path.visible&&live(f)&&spots[0].visible&&ribbons[id].mesh.visible')
    page.mouse.move(500,400);page.mouse.down();page.mouse.move(1040,320,steps=8);page.mouse.up()
    page.mouse.wheel(0,210);page.wait_for_timeout(180)
    assert page.evaluate('angle<0&&zoom>1')
    page.select_option('#shot',index=3);page.select_option('#act','guard')
    page.click('#play');page.wait_for_timeout(280)
    assert page.evaluate('playing&&f.u>0')
    assert not errors,errors
    print('HTTP, HUD, keyboard, preview OK')
http.shutdown()
