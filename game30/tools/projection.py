"""内部参照ありの描画確認。通常操作による通し再生は replay.py で行う。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    print(browser.version)
    page=browser.new_page(viewport={'width':1280,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.goto((root/'index.html').as_uri())
    def act(a):page.locator('[data-act="'+a+'"]:visible').last.click()
    def snap(name):
        page.wait_for_timeout(350)
        if len(sys.argv)>1:page.screenshot(path=Path(sys.argv[1])/(name+'.png'))
    act('start')
    act('all')
    snap('checkall')
    def visible():
        return page.evaluate("""()=>map.hits.filter(r=>!r.object&&g.f.tiles[r.k].town!=null&&
          (r.x<360&&r.y>420||r.x>innerWidth-85||r.y<72||r.y>innerHeight-15)).map(r=>r.k)""")
    print('全図の端・操作欄近くの城',visible())
    act('build')
    page.mouse.move(680,390)
    page.mouse.down(button='right')
    page.mouse.move(820,410,steps=7)
    page.mouse.up(button='right')
    page.mouse.wheel(0,100)
    snap('checkrot')
    k,x,y=page.evaluate("""()=>{
       const t=ui.sites.find(t=>t.distance>2.2&&t.distance<3.1);
       return [t.key,...map.pos(t.key)]
    }""")
    page.mouse.click(x,y)
    assert page.evaluate('(k)=>g.s.plots[k]',k)=='farm'
    print('回転、ホイール拡縮後の建設',k)
    act('march')
    page.keyboard.down('Alt')
    page.mouse.click(840,360)
    page.keyboard.up('Alt')
    assert page.evaluate('ui.to===map.at(840,360,true)&&!!ui.plan')
    act('go')
    page.evaluate('''()=>{nextMonth();map.draw(ui,map.anim.time-2)}''')
    snap('after_animation')
    print('早い描画時刻の回帰確認')
    print(page.evaluate("""()=>{
      const results=[];
      for(let chapter=1;chapter<=2;chapter++){
        if(chapter===2){
          g=new Reign(null,g);map.use(g);select(g.town(0).key);
          for(const h of new Set(g.s.owners))for(const i of g.cities(h)){
            for(const kind of ['market','barracks','farm']){
              const tile=g.sites(i,kind)[0];
              if(tile)g.s.plots[tile.key]=kind;
            }
            const tile=g.town(i).around.find(t=>t.town==null);
            g.s.armies.push({id:g.s.next++,k:tile.key,h,n:85,route:[],base:i});
          }
        }
        map.all();
        const times=[],sizes=[map.z,42,106];let count=0;
        for(const z of sizes){
          map.z=z;
          for(let i=0;i<16;i++){
            map.angle=i*Math.PI/8;map.basis();
            for(const t of g.f.tiles){
              const [x,y]=map.pos(t.key);
              if(map.at(x,y,true)!==t.key)throw new Error('座標ずれ');
              count++;
            }
          }
        }
        map.all();map.draw(ui,performance.now());
        for(let i=1;i<=30;i++){
          const start=performance.now();
          map.angle=i*.058;map.draw(ui,start);
          map.c.getImageData(0,0,1,1);
          times.push(performance.now()-start);
        }
        times.sort((a,b)=>a-b);
        results.push({chapter,count,plots:Object.keys(g.s.plots).length,armies:g.s.armies.length,
          median:times[15].toFixed(1),p90:times[26].toFixed(1),max:times.at(-1).toFixed(1)});
      }
      map.all();
      return results;
    }"""))
    snap('stress')
    print('例外',errors)
    assert not errors
    browser.close()
