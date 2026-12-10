# 自動プレイの途中の保存データを読みこみ、いろいろな画面を撮る
import sys, json, pathlib
from drv import Drv, OUT

def load(d, name):
    st = (OUT / name).read_text(encoding='utf-8')
    d.js('s => { localStorage.setItem("rf4.save", s); }', st)
    d.btn('continue') if any(b['a'] == 'continue' for b in d.js('RF4.dbg.buttons()')) else d.js('RF4.dbg.Game.continueGame()')
    d.wait(0.6)
    # 札が出ていたら閉じる
    for _ in range(5):
        if d.js('!!RF4.UI.U.card'): d.btn('cardOk'); d.wait(0.2)

d = Drv()
d.js('location.reload()'); d.wait(1.5)
load(d, 'st_m14.json')
d.js('RF4.dbg.Game.setSpeed(0)')
d.shot('t1_m14')
d.city('rievel'); d.wait(0.5); d.shot('t2_rievel')
d.js('document.querySelector("#panel").scrollTop = 400'); d.wait(0.2); d.shot('t3_rievel_b')
d.city('duran'); d.wait(0.6); d.shot('t4_duran')
rs = d.js('RF4.dbg.S.routes.filter(r => r.owner==="player").map(r => r.id)')
d.city('rievel'); d.wait(0.5)
d.btn('tradeEdit', rs[0]); d.wait(0.4); d.shot('t5_tradeedit')
d.btn('modalClose'); d.wait(0.2)
d.btn('help'); d.wait(0.3); d.shot('t6_help'); d.btn('modalClose')
d.btn('menu'); d.wait(0.3); d.shot('t7_menu'); d.btn('modalClose')

load(d, 'st_war.json')
d.js('RF4.dbg.Game.setSpeed(0)')
d.wait(0.3); d.shot('t8_war')
a = d.js('(RF4.dbg.S.armies.find(a => a.owner==="player" && a.mode==="siege")||{}).id')
if a:
    xy = d.js('RF4.dbg.armyScreen(%d)' % a)
    d.click(*xy); d.wait(0.4); d.shot('t9_army')
d.js('RF4.dbg.Game.setSpeed(2)'); d.wait(4); d.js('RF4.dbg.Game.setSpeed(0)'); d.shot('t10_war_later')
cities = d.js('RF4.dbg.S && Object.keys(RF4.dbg.S.c).filter(c => RF4.dbg.S.c[c].owner==="player")')
print('player cities', cities)
src = cities[0]
d.city(src); d.wait(0.4)
if any(b['a'] == 'marchPick' for b in d.js('RF4.dbg.buttons()')):
    d.btn('marchPick'); d.wait(0.4)
    tg = d.js('RF4.UI.U.tgt && RF4.UI.U.tgt.list.map(t => t.c)')
    print('targets', tg)
    if tg:
        x, y = d.js('RF4.dbg.cityScreen(%s)' % json.dumps(tg[0]))
        d.pg.mouse.move(x, y); d.wait(0.3)
        d.shot('t11_target')
        d.js('RF4.UI.endTarget()')

load(d, 'st_end.json')
d.wait(2.5); d.shot('t12_end')
print(d.js('({phase: RF4.dbg.S.phase, ending: !document.querySelector("#ending").classList.contains("hidden")})'))
d.report()
d.close()
