# 画面の大きさを変えて、配置が崩れないかを見る
import sys
from drv import Drv, OUT
for (w, h) in [(1100, 680), (1920, 1080), (1366, 768)]:
    d = Drv(w, h)
    st = (OUT / 'st_g3_m22.json').read_text(encoding='utf-8')
    d.js('s => localStorage.setItem("rf4.save", s)', st)
    d.js('location.reload()'); d.wait(1.5)
    d.btn('continue'); d.wait(0.5)
    while d.js('!!RF4.UI.U.card'): d.btn('cardOk'); d.wait(0.2)
    d.js('RF4.dbg.Game.setSpeed(0)')
    d.city('rievel'); d.wait(0.5)
    d.shot('l_%dx%d' % (w, h))
    # 上の帯がはみ出していないか
    print(w, h, d.js('(() => { const t = document.querySelector("#top"); const r = [...t.children].map(c => c.getBoundingClientRect()); return {scrollW: t.scrollWidth, clientW: t.clientWidth, overlap: r.some((a, i) => r.some((b, j) => i < j && a.right > b.left + 2 && a.left < b.right - 2 && a.bottom > b.top && a.top < b.bottom))}; })()'))
    d.report(); d.close()
