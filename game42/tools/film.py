"""練習の縦斬り→弾き→反撃を、同じ本編ループの3フレームごとに撮影。"""
from check import *
from PIL import Image
from io import BytesIO
with sync_playwright() as p:
 with p.chromium.launch(channel='chrome') as b:
    t=setup(b,'index',768,432)
    t.evaluate('()=>{start(3); paused=true;render(.016)}')
    frames=[]
    for i in range(60):
        t.evaluate("""i=>{
           if(i===16)edges.add('Space');
           if(i===20)edges.add('KeyK');
           for(let j=0;j<3;j++)tick();
           render(.05)
        }""",i)
        frames.append(Image.open(BytesIO(t.screenshot())).convert('RGB'))
        if i in (18,34):print(t.evaluate("[match.tick,match.fighters.map(f=>[f.act,f.u]),el('damage').textContent,notices[0].getAttribute('aria-label')]"))
    frames[0].save(base/'shots'/'answer.gif',save_all=True,append_images=frames[1:],duration=50,loop=0,optimize=False)
