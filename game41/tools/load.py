"""戦闘負荷と音声の部分試験。計測では専用の場面を構成する。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pl:
    b=pl.chromium.launch()
    p=b.new_page(viewport=dict(width=1366,height=768))
    p.on('pageerror',lambda e:print('ERROR',e))
    p.add_init_script("""const NativeAudio=window.AudioContext;
    window.AudioContext=class extends NativeAudio{
      constructor(...args){super(...args);window.ac=this;
        const meter=window.meter=this.createAnalyser(), real=AudioNode.prototype.connect;
        AudioNode.prototype.connect=function(target,...args){
          if(target===ac.destination)real.call(this,meter);
          return real.call(this,target,...args);
        };
        window.level=()=>{const data=new Float32Array(2048);meter.getFloatTimeDomainData(data);return [ac.state,ac.currentTime,Math.max(...data.map(x=>Math.abs(x)))]};
      }
    };""")
    p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    p.click('#go');p.keyboard.press('Enter')
    for k in [None,'m','m','p','p']:
        if k:p.keyboard.press(k)
        p.wait_for_timeout(550)
        print(k,p.evaluate('level()'),flush=True)
    p.keyboard.press('p')
    # 更新停止後、同じ描画APIに合成した高負荷の状況を渡して比較
    p.evaluate("""() => {
      window.requestAnimationFrame=()=>0;
      window.g=Battle.start();
      for(let i=0;i<114;i++)Battle.update(g,1/60,{x:0,y:0});
      const e=g.en[0];
      g.en=Array.from({length:12},(_,i)=>({...e,x:495+185*(i%4),y:164+181*Math.floor(i/4)}));
      g.targets=g.en.slice(0,5);
      window.testLoad=async quality=>{
        const ctx=document.querySelector('canvas').getContext('2d'),times=[];
        for(let i=0;i<154;i++){
          View.tick(1/60);g.time+=1/60;
          if(i%22===0)for(let j=0;j<5;j++)View.handle({kind:'destroy',e:g.en[j],n:j+1});
          const t=performance.now();
          View.battle(g,g.time,quality,false,null);
          ctx.getImageData(0,0,1,1);
          if(i>=22)times.push(performance.now()-t);
          if(i%10===0)await new Promise(r=>setTimeout(r,1));
        }
        times.sort((a,b)=>a-b);
        return [times[66],times[125],times[131]];
      }
    }""")
    p.wait_for_timeout(110)
    for q in [1,0]:
        print('描画ms 中央値、95%、最大',q,p.evaluate('testLoad('+str(q)+')'),flush=True)
    b.close()
