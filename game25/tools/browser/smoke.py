# 起動・タイトル・はじめの画面を撮る
import sys
from drv import Drv

d = Drv()
d.wait(2.5)
print('title', d.shot('s0_title'))
d.click_sel('#title [data-t="new"]')
d.wait(3.5)
print('start', d.shot('s1_start'))
info = d.js('() => { const S = RF3.G.S; return { t: S.t, pop: S.pop, b: S.b.length, gold: S.gold, dreams: RF3.Sim.dreams(S).map(x => x.text) }; }')
print(info)
d.report()
d.close()
