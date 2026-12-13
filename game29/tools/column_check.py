"""8方向の単体表示と地図と同じ隊列をまとめて点検。"""
from pathlib import Path
from tempfile import gettempdir
from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser=playwright.chromium.launch(channel='chrome')
    page=browser.new_page(viewport=dict(width=1520,height=1140))
    page.set_content('<body style="margin:0"><canvas width="1520" height="1140"></canvas></body>')
    page.add_script_tag(path=Path(__file__).resolve().parents[1]/'column.js')
    page.evaluate('''() => {
      const c=document.querySelector('canvas').getContext('2d');
      c.fillStyle='#65884c';c.fillRect(0,0,1520,1140);
      c.fillStyle='#115172';c.fillRect(0,394,1520,219);
      for(let i=0;i<8;i++){
        const x=95+i*190,d=i*Math.PI/4;
        for(let k=0;k<3;k++)Column.foot(c,x,[126,258,365][k],4.5,d,k,0);
        Column.junk(c,x,560,153,d,250);
        Column.junk(c,x,597,36,d,250);
        Column.junk(c,x+52,596,17,d,250);
        function group(y,u,count,bob) {
          const pts=[[0,0,0],[16,6,1],[-15,-7,2],[10,-13,2],[-8,13,0]];
          pts.slice(0,count).map(([a,b,k])=>({
            x:x+u*(a*Math.cos(d)-b*Math.sin(d)),y:y+u*.74*(a*Math.sin(d)+b*Math.cos(d)),k
          })).sort((a,b)=>a.y-b.y).forEach(p=>Column.foot(c,p.x,p.y,u,d,p.k,bob));
        }
        group(740,3.4,3,0);
        group(907,3.4,5,1);
        group(1020,1.5,3,0);
        group(1080,1.5,5,-1);
        group(1125,1,3,0);
      }
    }''')
    page.screenshot(path=Path(gettempdir())/'column.png')
    browser.close()
