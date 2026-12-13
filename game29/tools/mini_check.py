"""Python の Playwright で城と施設を回転し、絵と描画コストを確認する。"""
import pathlib, tempfile
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parents[1]
OUT = pathlib.Path(tempfile.gettempdir())
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport=dict(width=1500,height=1150))
    page.on("pageerror",lambda err:print(err))
    page.set_content('<style>body{margin:0;background:linear-gradient(#314640,#122b31)}</style><canvas width="1500" height="1150"></canvas>')
    page.add_script_tag(path=HERE/'miniatures.js')
    page.evaluate('''() => {
        window.c=document.querySelector('canvas').getContext('2d');
        window.all=['azuchi','castle','fort','capital','palace','korea','shuri','south','yurt','camp','farm','market','port'];
        window.paint=(k,x,y,w,a=0)=>Mini.draw(c,k,x,y,w,a,k==='azuchi'?'#efb736':'#d5362f');
    }''')
    print('Chrome',browser.version)
    print('各種の初期生成と描画（ミリ秒）',page.evaluate('''() => {
        let checks=[];
        for(let i=0;i<all.length;i++){
          let k=all[i];
          let now=performance.now();
          if(i<5) paint(k,150+i*300,219,251,.22);
          else paint(k,271+(i-5)%4*320,i<9?536:836,i<9?251:211,.22);
          checks.push([k,Math.round(performance.now()-now)]);
          paint(k,60+i*115,1007,i<9?103:55,.22);
          paint(k,60+i*115,1096,i<9?55:34,.22);
        }
        c.getImageData(0,0,1,1);
        return checks;
    }'''))
    page.screenshot(path=OUT/'miniatures.png')
    print(OUT/'miniatures.png')
    print('描画と読み戻し（ミリ秒）',page.evaluate('''() => {
        c.clearRect(0,0,1500,1150);
        let checks=[];
        for(let i=0;i<24;i++){
          const y=Math.floor(i/6),k=['azuchi','castle','fort','palace'][y];
          const t=performance.now();
          paint(k,125+i%6*250,y*260+177,187,i%6*Math.PI/3);
          c.getImageData(0,0,1,1);
          checks.push((performance.now()-t).toFixed(2));
        }
        return checks;
    }'''))
    page.screenshot(path=OUT/'mini_rotation.png')
    print('40棟・120フレームの所要時間（ミリ秒）と毎秒フレーム数',page.evaluate('''async() => {
        let costs=[];
        for(let q=0;q<3;q++){
          const start=performance.now();
          for(let i=0;i<120;i++) {
            await new Promise(requestAnimationFrame);
            c.clearRect(0,0,1500,1150);
            for(let j=0;j<40;j++) {
               let k=q===0?all[j%13]:j%4===0?all[9+j%3]:'castle';
               paint(k,110+j%8*155,145+Math.floor(j/8)*175,100,q===2?0:i*Math.PI/60);
            }
          }
          const duration=performance.now()-start;
          costs.push([Math.round(duration),Math.round(120000/duration)]);
        }
        return costs;
    }'''))
    browser.close()
