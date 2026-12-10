# 保存まわり：つづきから・1年前から・保存してタイトルへ
from drv import Drv, OUT
d = Drv()
d.btn('newGame'); d.wait(0.4); d.btn('coachSkip'); d.wait(0.2)
d.js('RF4.dbg.Game.setSpeed(4)')
d.js('RF4.UI.blocking = () => false')
d.wait(14)   # 4倍で 14秒 ≒ 140日
d.js('RF4.dbg.Game.setSpeed(0)')
day = d.js('RF4.dbg.S.day')
print('day', day, 'keys', d.js('Object.keys(localStorage)'), 'hist', d.js('JSON.parse(localStorage.getItem("rf4.hist")||"[]").length'))
d.js('location.reload()'); d.wait(1.5)
print('title buttons', [b['a'] for b in d.js('RF4.dbg.buttons()')])
d.btn('continue'); d.wait(0.5)
print('continued day', d.js('RF4.dbg.S.day'), '(保存は月ごと)')
d.btn('menu'); d.wait(0.3); d.btn('saveTitle'); d.wait(0.5)
print('title again', [b['a'] for b in d.js('RF4.dbg.buttons()')])
if any(b['a'] == 'retryYear' for b in d.js('RF4.dbg.buttons()')):
    d.btn('retryYear'); d.wait(0.5)
    print('retry day', d.js('RF4.dbg.S.day'))
d.report(); d.close()
