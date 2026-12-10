# 初見プレイ1回目の指摘の確認：値の表示・交易の小窓の並び・建物の理由・上の帯の吹き出し・町の上の軍勢・札を閉じたら地図が戻る
import json
from drv import Drv, OUT
d = Drv()
st = (OUT / 'st_g3_m22b.json').read_text(encoding='utf-8')
d.js('s => localStorage.setItem("rf4.save", s)', st)
d.js('location.reload()'); d.wait(1.5)
d.btn('continue'); d.wait(0.5)
while d.js('!!RF4.UI.U.card'): d.btn('cardOk'); d.wait(0.2)
d.js('RF4.dbg.Game.setSpeed(0)')
# 上の帯の吹き出し
chips = d.js(r'[...document.querySelectorAll("#topinfo .chip")].map(c => { const r = c.getBoundingClientRect(); return [Math.round(r.left + r.width/2), Math.round(r.top + r.height/2)]; })')
d.pg.mouse.move(*chips[0]); d.wait(0.2); d.pg.mouse.move(chips[0][0] + 2, chips[0][1]); d.wait(0.2)
print('gold tip:', d.js('document.querySelector("#tip").innerText'))
d.shot('u1_goldtip')
d.pg.mouse.move(*chips[4]); d.wait(0.1); d.pg.mouse.move(chips[4][0] + 1, chips[4][1]); d.wait(0.2)
print('good tip:', d.js('document.querySelector("#tip").innerText'))
# 町の札の値と、交易の小窓の値をくらべる
view0 = d.js('({...RF4.Map.M.view})')
d.city('sylvarie'); d.wait(0.6)
print('view moved:', view0, d.js('({...RF4.Map.M.view})'))
print('panel trade:', d.js(r'[...document.querySelectorAll("#panel .sec")][0].innerText.replace(/\s+/g," ")'))
bs = d.js('RF4.dbg.buttons()')
if any(b['a'] == 'tradeOpen' for b in bs): d.btn('tradeOpen')
elif any(b['a'] == 'tradeEdit' for b in bs): d.btn('tradeEdit')
d.wait(0.4)
if d.js('!!RF4.UI.U.modal'):
    d.shot('u2_trade')
    print('trade opts:', d.js(r'[...document.querySelectorAll(".gopt")].map(b => b.innerText.replace(/\s+/g," ")).join(" | ")'))
    print('preview:', d.js(r'document.querySelector(".pv") && document.querySelector(".pv").innerText.replace(/\s+/g," ")'))
    d.btn('modalClose'); d.wait(0.2)
d.btn('closePanel'); d.wait(0.8)
print('view back:', d.js('({...RF4.Map.M.view})'))
# 建物
d.city('rievel'); d.wait(0.5)
d.js('document.querySelector("#panel").scrollTop = 300'); d.wait(0.2)
d.shot('u3_build')
print('build:', d.js(r'[...document.querySelectorAll("#panel .bi")].map(b => b.innerText.replace(/\s+/g," ")).join(" | ")'))
d.btn('closePanel'); d.wait(0.5)
# 町の上に留まっている軍勢があっても、町を押せる
st = d.js('RF4.dbg.S.armies.filter(a => a.at && a.mode !== "march").map(a => [a.id, a.owner, a.mode, a.at])')
print('armies at cities:', st)
for a in st[:3]:
    x, y = d.js('RF4.dbg.cityScreen(%s)' % json.dumps(a[3]))
    print(' click city', a[3], '->', d.js('RF4.dbg.hit(%d,%d)' % (x, y + 4)), ' flag ->', d.js('(() => { const p = RF4.dbg.armyScreen(%d); return p ? RF4.dbg.hit(p[0], p[1]) : null; })()' % a[0]))
d.report(); d.close()
