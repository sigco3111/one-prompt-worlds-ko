# Chromeで新規プレイから通常ボタン・地図クリックのみ。攻略方針は既知。
# 判定には画面に出る文言とボタンの有効状態を用いる。セーブデータには触れない。
import json, math, subprocess, re, sys
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
maps=json.loads(subprocess.check_output(['node','-e',"require('./rules.js');console.log(JSON.stringify(Realm.maps))"],cwd=root).decode())
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'tools'/'play'
out.mkdir(parents=True,exist_ok=True)
width,height=1440,900
scale=min(width/1350,height/760)
errors=[]
def check(m):
 if m.type=='error':errors.append(m.text[:250])
def act(k):return p.locator('[data-act="'+k+'"]:visible').first
def has(k):return act(k).count()>0
def tap(k):
 act(k).click(timeout=4500)
def text(k='actions'):return p.locator('#'+k).inner_text()
def shot(k):
 p.screenshot(path=out/(k+'.jpg'),quality=93)
def month():
 if not p.locator('#turn .on').count():tap('next')
def select(i):
 # 全図に戻してから城の描画位置をクリック。
 month()
 tap('all')
 p.wait_for_timeout(560)
 z=scale*(1.065 if ch==1 else .189)
 a=.36 if ch==1 else -.26
 x,y=maps[ch]['cities'][i]['x'],maps[ch]['cities'][i]['y']
 dx=x-(135.8 if ch==1 else 118.4)*80
 dy=y+(33.92 if ch==1 else 27)*100
 xx=width/2+(dx*math.cos(a)-dy*math.sin(a))*z+(max(width*.07,min(176,518-width*.33)) if ch==2 else 0)
 yy=height/2+(dx*math.sin(a)+dy*math.cos(a))*z*.74
 print(ch,i,maps[ch]['cities'][i]['name'],round(xx),round(yy),flush=True)
 p.mouse.click(xx,yy-5)
 p.wait_for_timeout(75)
 assert maps[ch]['cities'][i]['name'] in text(), text()
def build(k):
 month();tap('build')
 for _ in range(10):
  if act('build-'+k).is_enabled():break
  tap('next')
 tap('build-'+k)
def raise_army(mass=False):
 month();tap('recruit')
 for _ in range(10):
  if act('raise').is_enabled():break
  tap('next')
 tap('mass' if mass and act('mass').is_enabled() else 'raise')
def council():
 if has('policy-convoy'):shot('council');tap('policy-convoy')
 if has('policy-aid'):tap('policy-aid')
 if has('policy-levy'):tap('policy-levy')
def ally(i):
 select(i)
 for u,v in [('deal','trade'),('pact','ally')]:
  month();tap(u)
  for _ in range(12):
   if act(v).is_enabled():break
   tap('next')
  if i==1:shot('shuri-'+v)
  tap(v)
 council()
def attack(i,lose=False):
 select(i)
 for _ in range(40):
  month()
  if has('attack'):tap('attack')
  if '勝利確実' not in text() and not lose:
   raise_army(ch==2)
   continue
  if not act('assault').is_enabled():tap('next');continue
  if i in (9,11):shot('battle-%s-%s'%(ch,i))
  tap('assault')
  p.wait_for_timeout(1800)
  if lose:
   assert '撤退' in text('toast');shot('retreat')
  else:
   assert has('cross') or has('admire') or has('build'),text()
  council()
  return
 raise Exception(text())
url=(root/'index.html').as_uri()
if '--http' in sys.argv:
 class Handler(SimpleHTTPRequestHandler):
  def __init__(self,*args,**kw):
   super().__init__(*args,directory=str(root),**kw)
  def log_message(self,*args): pass
 server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
 Thread(target=server.serve_forever,daemon=True).start()
 url='http://127.0.0.1:%s/'%server.server_port
with sync_playwright() as a:
 b=a.chromium.launch(channel='msedge' if '--edge' in sys.argv else 'chrome')
 print(url,b.version,flush=True)
 p=b.new_page(viewport={'width':width,'height':height})
 p.on('pageerror',lambda e:errors.append(str(e)[:200]));p.on('console',check)
 try:
  p.set_default_timeout(7500)
  ch=1
  p.goto(url);tap('start');p.wait_for_timeout(800)
  build('market');raise_army();tap('next')
  tap('march');tap('go-4');tap('assault');p.wait_for_timeout(1550)
  shot('firstwin')
  build('farm')
  attack(12,True)
  # 劣勢の選択中にその場で募兵し、戦力表示の変化を確認。
  score=text('stock')
  raise_army()
  assert text('stock')!=score and '小田原' in text()
  select(1);build('camp');build('camp')
  for i in (7,5,6,8,9,10,11,14,13,12):attack(i)
  print('統一',text('dialog'),flush=True);shot('unified')
  tap('cross');p.wait_for_timeout(2100);shot('reveal')
  act('close').wait_for();p.wait_for_timeout(400);shot('east');tap('close');ch=2
  print('東方',text('stock'),flush=True)
  p.wait_for_timeout(945);shot('east-start')
  current=text('stock')
  tap('story');tap('memory');p.wait_for_timeout(680)
  shot('memory')
  assert '市' in text() and not has('build')
  p.keyboard.press('Space');tap('memory');p.wait_for_timeout(300)
  assert text('stock')==current
  build('market');build('camp');build('farm')
  for i in [1,3,2,4,16,23]:ally(i)
  p.wait_for_timeout(700);shot('routes')
  tap('stats');shot('commerce');tap('close')
  saved=text('stock');p.reload();tap('resume');act('all').wait_for()
  assert saved==text('stock')
  for i in (5,):attack(i)
  build('camp')
  for i in (6,7):ally(i)
  for i in (15,14,17,18,13,12,10,20,22,11,9):
   attack(i)
   if has('admire'):break
  act('admire').wait_for();shot('end')
  print('結末',text('dialog'),flush=True)
  tap('admire');tap('all');p.wait_for_timeout(650);shot('empire')
  p.reload();tap('resume');act('admire').wait_for();tap('admire');tap('ending')
  tap('restart');tap('new')
  p.wait_for_timeout(800);assert '安土城' in text()
  print('再開成功',text('stock'),errors,flush=True)
  assert not errors
 except Exception:
  print('エラー',errors,text(),flush=True);shot('error');raise
 finally:
  b.close()
  if '--http' in sys.argv:server.shutdown()
