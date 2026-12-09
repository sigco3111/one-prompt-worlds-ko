# -*- coding: utf-8 -*-
# 実マウス・実キーで、任意の角度・倍率での「マスの指し示し」「建物の選択」「視点操作」「各道具」を確かめる。
# 使い方: python tools/browser/controls.py   （自動プレイが作った完成後の街を読み込んで試す）
import json, sys, math
from drv import G, OUT as D, bot_saves
g = G(1600, 900, '?autostart')
g.load(bot_saves()['win'])
g.pg.keyboard.press('Space')   # 止めておく（住民が動いて選択の邪魔をしないように）
g.wait(100)
print('一時停止', g.js('return RF.App.paused'))
VIEWS = [(0.9, 0.37), (1.7, 1.91), (2.6, 3.3), (4.2, 5.05), (6.0, 0.77), (1.3, -2.2)]

# A. マスの指し示し（道の道具で、狙ったマスに影が出るか）
g.card('p:road')
bad = 0; n = 0
for (s, th) in VIEWS:
    g.look(28, 28, s, th); g.wait(350)
    for k in range(14):
        x = 28 + int(round(math.cos(k * 2.4) * (2 + k * 0.9) / max(1.0, s * 0.6)))
        y = 28 + int(round(math.sin(k * 2.4) * (2 + k * 0.9) / max(1.0, s * 0.6)))
        px, py = g.tile(x, y)
        if not (340 < px < 1560 and 120 < py < 740): continue
        g.pg.mouse.move(px, py); g.wait(40)
        gh = g.js('RF.App.updateGhost(true); const q=RF.App.ghost; return q?[q.x,q.y]:null')
        n += 1
        if gh != [x, y]: bad += 1; print('  ずれ', (s, th), (x, y), gh)
print('A マスの指し示し: %d 回中 ずれ %d' % (n, bad))
g.cancel()

# B. 建物の選択（建物の胴のあたりを押して、その建物か、手前で隠している建物が選ばれるか）
tot = 0; selfhit = 0; front = 0; wrong = 0; none = 0
for (s, th) in VIEWS[:5]:
    g.look(28, 28, s, th); g.wait(350)
    pts = g.js('''const R=RF.Render,S=RF.App.S,VT=RF.VT,out=[];
      for(const b of S.blds){ const m=R.bldModel(b,S), z=Math.min(6, m.h*0.4), cx=(b.x+b.size/2)*VT, cy=(b.y+b.size/2)*VT, p=R.w2s(cx,cy,z);
        out.push([b.id, p[0]*R.px, p[1]*R.px, cx*Math.sin(R.cam.th)+cy*Math.cos(R.cam.th), b.type]); } return out;''')
    dep = {p[0]: p[3] for p in pts}
    for (bid, px, py, dp, tp) in pts:
        if not (350 < px < 1280 and 130 < py < 730): continue
        g.pg.mouse.click(px, py); g.wait(30)
        r = g.js('return [RF.App.sel, RF.App.selW]')
        tot += 1
        if r[1]: g.cancel(); continue_ = True; tot -= 1; continue      # 住民を選んだ場合は数えない
        if r[0] == bid: selfhit += 1
        elif r[0] == 0: none += 1; print('  選べず', (s, th), tp, bid)
        elif dep[r[0]] > dp: front += 1
        else: wrong += 1; print('  奥の建物が選ばれた', (s, th), tp, bid, r[0])
        g.cancel()
print('B 建物の選択: %d 回 → 本人 %d / 手前の建物 %d / 奥の建物（誤り） %d / 選べず（誤り） %d' % (tot, selfhit, front, wrong, none))

# C. 視点操作
g.look(28, 28, 2.0, 0.5); g.wait(400)
c0 = g.js('const c=RF.Render.cam; return [c.x,c.y,c.s,c.th]')
g.pg.mouse.move(900, 400); g.pg.mouse.down(button='right'); g.pg.mouse.move(1100, 420, steps=8); g.pg.mouse.up(button='right'); g.wait(700)
c1 = g.js('const c=RF.Render.cam; return [c.x,c.y,c.s,c.th]')
print('C 右ドラッグ200px: 角度 %.3f → %.3f（差 %.3f、期待 -1.24）中心のずれ %.2f' % (c0[3], c1[3], c1[3] - c0[3], math.hypot(c1[0] - c0[0], c1[1] - c0[1])))
g.pg.mouse.move(1150, 330); g.wait(100)
g0 = g.js('return RF.Render.s2g(1150/RF.Render.px, 330/RF.Render.px)')
g.pg.mouse.wheel(0, -450); g.wait(900)
g1 = g.js('return RF.Render.s2g(1150/RF.Render.px, 330/RF.Render.px).concat([RF.Render.cam.s])')
print('C ホイールで寄る: 倍率 %.2f → %.2f カーソル下の地面のずれ %.2f（ボクセル）' % (c1[2], g1[2], math.hypot(g1[0] - g0[0], g1[1] - g0[1])))
g.pg.mouse.wheel(0, 900); g.wait(900)
g2 = g.js('return RF.Render.s2g(1150/RF.Render.px, 330/RF.Render.px).concat([RF.Render.cam.s])')
print('C ホイールで引く: 倍率 → %.2f カーソル下の地面のずれ %.2f' % (g2[2], math.hypot(g2[0] - g0[0], g2[1] - g0[1])))
p0 = g.js('return RF.Render.s2g(700/RF.Render.px, 400/RF.Render.px)')
g.pg.mouse.move(700, 400); g.pg.mouse.down(); g.pg.mouse.move(880, 520, steps=8); g.pg.mouse.up(); g.wait(500)
p1 = g.js('return RF.Render.s2g(880/RF.Render.px, 520/RF.Render.px).concat([RF.App.sel])')
print('C 左ドラッグで動かす: つかんだ地面のずれ %.2f（選択は起きない: sel=%d）' % (math.hypot(p1[0] - p0[0], p1[1] - p0[1]), p1[2]))
def cam(): return g.js('const c=RF.Render.cam; return [c.x,c.y,c.s,c.th]')
a = cam(); g.pg.keyboard.down('d'); g.wait(400); g.pg.keyboard.up('d'); g.wait(400); b = cam()
print('C Dキー: 位置の動き %.1f' % math.hypot(b[0] - a[0], b[1] - a[1]))
a = cam(); g.pg.keyboard.down('q'); g.wait(400); g.pg.keyboard.up('q'); g.wait(500); b = cam()
print('C Qキー: 角度の動き %.3f' % (b[3] - a[3]))
a = cam(); g.pg.keyboard.down('Equal'); g.wait(300); g.pg.keyboard.up('Equal'); g.wait(500); b = cam()
print('C ＋キー: 倍率 %.2f → %.2f' % (a[2], b[2]))
g.pg.keyboard.press('Home'); g.wait(900); b = cam()
print('C Home: 角度 %.4f（2πの倍数からのずれ %.4f）' % (b[3], abs(b[3] / (2 * math.pi) - round(b[3] / (2 * math.pi)))))
a = cam(); bx = g.pg.locator('[data-key=KeyE]').bounding_box(); g.pg.mouse.move(bx['x'] + 8, bx['y'] + 8); g.pg.mouse.down(); g.wait(400); g.pg.mouse.up(); g.wait(500); b = cam()
print('C 画面の回すボタン: 角度の動き %.3f' % (b[3] - a[3]))
g.shot(D + 'G_ctrl.png')

# D. 道具
S = lambda code: g.js('const S=RF.App.S,Sim=RF.Sim,N=RF.N;' + code)
g.look(28, 28, 2.0, 1.1); g.wait(300)
# 速さ
g.pg.click('[data-speed="3"]'); print('D 3倍速', S('return [RF.App.speed, RF.App.paused]'))
g.pg.keyboard.press('Space'); print('D Spaceで止める', S('return RF.App.paused'))
# 交易所
tr = S('const b=S.blds.find(b=>b.type==="trade"); return b?[b.x,b.y,b.size,b.id]:null')
if tr:
    g.look(tr[0], tr[1], 2.4, 0.4); g.wait(300)
    px, py = g.tile(tr[0], tr[1]); g.pg.mouse.click(px, py - 10); g.wait(300)
    print('D 交易所を選ぶ', S('return RF.App.sel') == tr[3])
    g.shot(D + 'G_trade.png')
    b4 = S('return JSON.stringify(S.trade)')
    btn = g.pg.locator('[data-act^="trade:"]').first
    act = btn.get_attribute('data-act'); btn.click(); g.wait(200)
    print('D 交易の切り替え', act, b4, '→', S('return JSON.stringify(S.trade)'))
    btn = g.pg.locator('[data-act="%s"]' % act); btn.click(); g.wait(200)
    print('D もう一度押す', S('return JSON.stringify(S.trade)'))
    g.cancel()
# 休ませる／働かせる
sw = S('const b=S.blds.find(b=>b.type==="sawmill"); return [b.x,b.y,b.id,b.on]')
g.look(sw[0], sw[1], 2.4, 2.0); g.wait(300)
px, py = g.tile(sw[0], sw[1]); g.pg.mouse.click(px, py - 10); g.wait(300)
if S('return RF.App.sel') == sw[2]:
    g.pg.click('[data-act=toggle]'); g.wait(200); r1 = S('return S.blds.find(b=>b.id===%d).on' % sw[2])
    g.pg.click('[data-act=toggle]'); g.wait(200); r2 = S('return S.blds.find(b=>b.id===%d).on' % sw[2])
    print('D 休ませる／働かせる', sw[3], '→', r1, '→', r2)
else: print('D 製材所を選べず')
g.cancel()
# 空き地を探す（街の南西の草地）
spot = S('''for(let y=40;y<52;y++)for(let x=8;x<24;x++){let ok=true;for(let j=0;j<6&&ok;j++)for(let i=0;i<8&&ok;i++){const k=(y+j)*N+x+i; if(S.bld[k]||S.road[k]||S.base[k]===1||S.feat[k]||S.field[k]) ok=false;} if(ok) return [x,y];} return null''')
print('D 空き地', spot)
x0, y0 = spot
g.look(x0 + 4, y0 + 3, 2.6, 2.3); g.wait(400)
# 道をなぞる
g.card('p:road'); g.drag_tiles([(x0, y0 + 2), (x0 + 7, y0 + 2)]); g.wait(200)
print('D 道をなぞる（8マス）', S('let n=0;for(let i=0;i<8;i++) if(S.road[(%d)*N+%d+i]) n++; return n' % (y0 + 2, x0)))
# 石畳
g.card('p:cobble'); g.drag_tiles([(x0, y0 + 2), (x0 + 3, y0 + 2)]); g.wait(200)
print('D 石畳にする（4マス）', S('let n=0;for(let i=0;i<4;i++) if(S.road[(%d)*N+%d+i]===2) n++; return n' % (y0 + 2, x0)))
# 植樹
g.card('p:tree'); g.click_tile(x0 + 1, y0 + 4); g.wait(150)
print('D 植樹', S('return S.feat[(%d)*N+%d]' % (y0 + 4, x0 + 1)))
# 家をなぞって3軒
g.card('house'); g.drag_tiles([(x0, y0 + 1), (x0 + 2, y0 + 1)]); g.wait(200)
print('D 家をなぞる（3軒）', S('let n=0;for(let i=0;i<3;i++){const b=Sim.at(S,%d+i,%d); if(b&&b.type==="house") n++;} return n' % (x0, y0 + 1)))
# 城壁・門・見張り塔
g.card('wall'); g.drag_tiles([(x0 + 3, y0 + 5), (x0 + 6, y0 + 5)]); g.wait(200)
print('D 城壁をなぞる（4つ）', S('let n=0;for(let i=0;i<4;i++){const b=Sim.at(S,%d+i,%d); if(b&&b.type==="wall") n++;} return n' % (x0 + 3, y0 + 5)))
g.card('tower'); g.click_tile(x0 + 7, y0 + 5); g.wait(150)
print('D 見張り塔', S('const b=Sim.at(S,%d,%d); return b?b.type:null' % (x0 + 7, y0 + 5)))
# 門は道の上にだけ建つ（草地では断られ、理由が出る）
g.card('gate'); px, py = g.tile(x0 + 2, y0 + 5); g.pg.mouse.move(px, py); g.wait(200)
gi = S('const q=RF.App.ghost; return q?[q.ok,q.prev&&q.prev.why]:null'); g.pg.mouse.click(px, py); g.wait(150)
print('D 門（草地）', gi, S('const b=Sim.at(S,%d,%d); return b?b.type:null' % (x0 + 2, y0 + 5)))
g.click_tile(x0 + 6, y0 + 2); g.wait(150)
print('D 門（道の上）', S('const b=Sim.at(S,%d,%d); return b?b.type:null' % (x0 + 6, y0 + 2)))
# 向きを変える（R）
g.card('sawmill'); px, py = g.tile(x0 + 5, y0); g.pg.mouse.move(px, py); g.wait(250)
r0 = S('return RF.App.ghost?RF.App.ghost.rot:null'); g.pg.keyboard.press('r'); g.wait(250); r1 = S('return RF.App.ghost?RF.App.ghost.rot:null')
print('D Rで向きを変える', r0, '→', r1)
g.shot(D + 'G_tools.png')
# 右クリックでやめる
g.pg.mouse.click(px, py, button='right'); g.wait(150)
print('D 右クリックでやめる', S('return RF.App.tool'))
# 取り壊し（Xキー → なぞる）
g.pg.keyboard.press('x'); g.wait(100)
g.drag_tiles([(x0 + 3, y0 + 5), (x0 + 7, y0 + 5)]); g.wait(200)
print('D 取り壊し（城壁と塔）', S('let n=0;for(let i=3;i<8;i++){ if(Sim.at(S,%d+i,%d)) n++;} return n' % (x0, y0 + 5)), '（0 なら全部消えた）')
g.cancel()
# 色分け・ほしいもの
g.pg.keyboard.press('l'); g.wait(300); ov = S('return RF.App.overlay'); g.shot(D + 'G_overlay.png'); g.pg.keyboard.press('l')
g.pg.keyboard.press('n'); g.wait(300); nd = S('return RF.App.showNeeds'); g.pg.keyboard.press('n')
print('D 景観の色分け(L)', ov, ' ほしいもの(N)', nd)
# 住民を選ぶ
w = S('const w=S.walkers[0]; if(!w) return null; return w.id')
print('D 住民の数', S('return S.walkers.length'))
g.close()
