"""本編と同じプレビューを実ブラウザで撮影。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
base=Path(__file__).resolve().parents[1]
def setup(b,page='preview',width=1280,height=720):
    tab=b.new_page(viewport=dict(width=width,height=height))
    tab.on("pageerror",lambda e:print("ERR",e))
    tab.on("console",lambda m:print(m.type,m.text[:240]) if m.type in ('warning','error') else None)
    tab.goto((base/(page+'.html')).as_uri())
    tab.wait_for_timeout(300)
    return tab
def pose(tab,i=0,angle=.6,k=0,act='idle',u=30,zoom=1):
    tab.evaluate("""([i,a,k,act,u,z])=>{play(false);id=i;options();select(act,true);angle=a;height=k===1?.045:.063;get('shot').selectedIndex=k;zoom=z;get('panel').hidden=true;seek(u)}""",[i,angle,k,act,u,zoom])
def snap(tab,name):
    tab.screenshot(path=base/'shots'/name)
if __name__=='__main__':
 with sync_playwright() as p:
    with p.chromium.launch(channel='chrome') as b:
        tab=setup(b)
        print(tab.evaluate("view.renderer.info.render"))
        for i,name in enumerate(['sena','ordo']):
            for k in [0,1]:
                pose(tab,i,.65 if not i else .55,k)
                snap(tab,name+('-face' if k else '-full')+'.png')
