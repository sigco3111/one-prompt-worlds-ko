"""タッチ経路の回帰確認。フレームの時刻のみ加速、座標は通常のブラウザタッチ。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from math import sin, cos
base=Path(__file__).resolve().parents[1]
dest=base/'tools'/'phone'
dest.mkdir(exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(base)))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pl:
    b=pl.chromium.launch()
    p=b.new_page(viewport=dict(width=844,height=390),is_mobile=True,has_touch=True)
    p.on('pageerror',lambda e:print('ERROR',e,flush=True))
    p.add_init_script("""window.fn=null;window.clock=0;
        window.requestAnimationFrame=f=>(window.fn=f);
        window.frame=n=>{while(n-->0){fn(clock+=100)}}""")
    p.goto('http://127.0.0.1:'+str(server.server_port)+'/index.html')
    session=p.context.new_cdp_session(p)
    def point(x,y,j=0):return dict(x=x,y=y,id=j)
    def send(kind,*pts):
        session.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=list(pts)))
    def key(x,y):
        p.touchscreen.tap(x,y)
        p.wait_for_timeout(25)
    def advance(n):p.evaluate("n=>frame(n)",n)
    def shot(name):p.screenshot(path=dest/(str(name)+'.png'))
    advance(4);key(222,258);p.wait_for_timeout(230);print('go',p.is_visible('#go'),flush=True)
    advance(53);shot('first')
    assert p.is_visible('#slash')
    for i in range(1190):
        if i%2==0:key(745,318)
        if i%7==1:key(653,335)
        send('Start',point(136,281))
        send('Move',point(136+22*cos(i*.82),281+31*sin(i*.74)))
        advance(4)
        send('End')
        if i in [3,30,180,344,528,611,653,750,800,850] or i%80==0:shot(i)
        if p.is_visible('#again'):
            print(i,'終了画面',p.inner_text('#again'),flush=True);shot('result'+str(i))
            if p.inner_text('#again')=='もう一度':
                p.reload();advance(8);shot('saved')
                assert int(p.evaluate("localStorage.getItem('opw41.rv07.best')"))>0
                print('保存確認',flush=True)
                break
            advance(5)
            key(340,326);p.wait_for_timeout(200)
    else:raise Exception('未到達')
    b.close()
server.shutdown()
