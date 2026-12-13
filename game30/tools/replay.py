"""Chromeでの通常入力再生。作戦とタイル位置だけを事前に別プロセスで計算する。
対象ページにはデータ注入をせず、ボタン、地図クリック、キーボードだけで進める。
"""
import json, sys, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1]) if len(sys.argv)>1 else None
style=sys.argv[2] if len(sys.argv)>2 else 'diplomacy'
script="""
const t=require('./tools/compare.cjs'),j=[],prev=t.campaign(j),b=new Reign(null,prev);
const grid=g=>g.f.towns.map(t=>t.key);
console.log(JSON.stringify([[grid(prev),j],[grid(b),t.run(prev,process.argv[1],75,true)]]))
"""
steps=json.loads(subprocess.check_output(['node','-e',script,style],cwd=root))

def act(name):
    container=page.locator('#modal') if page.locator('#veil').is_visible() else page
    container.locator('[data-act="'+name+'"]:visible').first.click()
def snap(name,delay=300):
    page.wait_for_timeout(delay)
    if out: page.screenshot(path=out/(style+'-'+name+'.png'))
def visit(i):
    act('list')
    act('focus:'+str(i))
def square(i,k,z=100,offset=110):
    from_k=grid[i]
    x=720+offset+(k%124-from_k%124)*z
    y=450+(k//124-from_k//124)*z*.72
    page.mouse.click(x,y)
def send(i,j,n,total):
    visit(i)
    act('march')
    if n!=int(total*.83):
        slider=page.get_by_role('slider')
        slider.press('Home')
        # PageUp は横幅の約1割。誤差は表示された兵数を見て矢印で調節。
        for _ in range(round(10*n/total)): slider.press('PageUp')
        shown=int(page.locator('#amount').inner_text().split()[1][:-1].replace(',',''))//100
        for _ in range(abs(shown-n)): slider.press('ArrowRight' if shown<n else 'ArrowLeft')
    act('targets')
    act('to:'+str(j))
    if c==1 and j==6: snap('march')
    if c==2 and j==6: snap('overseas')
    act('go')

with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    page=browser.new_page(viewport={'width':1440,'height':900})
    page.set_default_timeout(7500)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.goto((root/'index.html').as_uri())
    page.wait_for_selector('[data-act=start]',timeout=20000)
    try:
        snap('cover')
        act('start')
        snap('start')
        for c,(grid,actions) in enumerate(steps,1):
            turn=0
            if c==2:
                snap('unity')
                act('expand')
                snap('asia',2450)
                act('wealth')
                act('homeland')
                act('in')
                act('right')
                snap('domestic')
                act('goal')
                if style!='mass':
                    act('wealth')
                    act('delegate')
                    act('toggle')
            for cmd in actions:
                op,*args=cmd
                if op=='build':
                    i,kind,k=args
                    visit(i)
                    act('build')
                    act('kind:'+kind)
                    if c==1 and turn==0: snap('plots')
                    square(i,k)
                    page.wait_for_selector('[data-act=recruit]:visible')
                elif op=='raise':
                    visit(args[0])
                    act('recruit')
                    act('draft')
                elif op=='march':
                    send(*args)
                elif op=='guard':
                    i,k,left=args
                    act('all')
                    visit(i)
                    act('march')
                    page.get_by_role('slider').press('End')
                    for _ in range(left-1): page.keyboard.press('ArrowLeft')
                    page.keyboard.down('Alt')
                    square(i,k,38,75)
                    page.keyboard.up('Alt')
                    act('go')
                elif op in ['open','pact']:
                    act('foreign')
                    act('talk:'+args[0])
                    if op=='pact': snap('alliance')
                    act(('trade:' if op=='open' else 'pact:')+args[0])
                elif op=='end':
                    act('turn')
                    turn+=1
                    if c==1 and turn==1: snap('first',750)
                    if c==1 and turn==6:
                        page.reload()
                        act('resume')
                    if c==2 and turn in [6,20,41]:
                        act('all')
                        snap('map'+str(turn),800)
                    if turn%10==0:
                        print('第',c,'部',turn,page.locator('#objective').inner_text(),flush=True)
        snap('ending',700)
        if style=='mass':
            assert '落日の旗' in page.locator('#modal').inner_text()
        else:
            assert '天海に旗立つ' in page.locator('#modal').inner_text()
            act('homeland')
            page.keyboard.press('Escape')
            assert '天海に旗立つ' in page.locator('#modal').inner_text()
        act('retry')
        assert page.get_by_text('第二部　東アジア',exact=True).is_visible()
        act('menu')
        act('title')
        act('start')
        act('new')
        assert page.get_by_text('第一部　日本統一',exact=True).is_visible()
        assert not errors,errors
        print('終幕・章再挑戦・新規再開始 合格')
    except Exception:
        snap('failure')
        print('失敗',c,turn,cmd,errors,page.locator('body').inner_text()[-500:])
        raise
    finally:
        browser.close()
