"""rAF時刻と直前描画時のエフェクト生存状態、レンダラ情報を計測する。"""
from check import *
import json
driver="""duration=>new Promise(done=>{
 const g=game.renderer.getContext();
 const info={renderer:g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),width:g.canvas.width,height:g.canvas.height};
 const bins=[[],[],[]],draws=[0,0,0],faces=[0,0,0];
 let start,last,prev,number=0;
 const slow=[],profile=[];
 const meter=new PerformanceObserver(list=>profile.push(...list.getEntries().map(e=>[Math.round(e.startTime),Math.round(e.duration)])));
 meter.observe({type:'longtask',buffered:false});
 function record(t){
   if(!start)start=t;
   if(last!==undefined){
      const i=prev;
      bins[i].push(t-last);
      if(t-last>25)slow.push([Math.round(last),Math.round(t-start),Math.round(t-last),match.tick,match.fighters.map(f=>f.act)])
   }
   const [p,c]=match.fighters,R=game.renderer.info.render;
   prev=Number(fx.life>0)+Number(trails.some(trail=>trail.mesh.visible));
   draws[+prev]=Math.max(draws[+prev],R.calls);faces[+prev]=Math.max(faces[+prev],R.triangles);
   last=t;
   if(screenState==='play'){
    if(c.act==='drop'&&c.u>=30&&c.u<=39)keys.add('Space');else keys.delete('Space');
    if(c.act==='stagger'&&isFree(p)){edges.add('KeyK');number++}
    if(c.act==='idle'&&distance(p,c)>2.3)keys.add('KeyD');else keys.delete('KeyD');
   }
   if(t-start>=duration*1000){
     meter.disconnect();done({...info,slow,profile,duration:t-start,draws,faces,number,data:bins.map(a=>{
       let total=a.reduce((x,y)=>x+y,0);a.sort((x,y)=>x-y);
       return {frames:a.length,ms:total,fps:1000*a.length/total,p95:a[Math.ceil(a.length*.95)-1],max:a.at(-1)}
     })})
   }else requestAnimationFrame(record)
 }
 requestAnimationFrame(record)
})"""
if __name__=='__main__':
 with sync_playwright() as p:
  with p.chromium.launch(channel='chrome') as b:
   print(b.version)
   tab=setup(b,'index',1600,900)
   tab.keyboard.press('t')
   tab.keyboard.press('Tab')
   tab.keyboard.press('Tab')
   tab.wait_for_timeout(2700)
   for i in range(2):
    if i:
        tab.keyboard.press('q')
        tab.keyboard.press('r')
        tab.wait_for_timeout(1500)
    print(json.dumps(tab.evaluate(driver,int(sys.argv[1]) if len(sys.argv)>1 else 14)),flush=True)
