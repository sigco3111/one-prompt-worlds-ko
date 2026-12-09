# -*- coding: utf-8 -*-
# REALMFORGE I — TOWN ／ カーソルのそばの見通し・資源の説明・目標の表示が、実際の動きと合っているかを実ブラウザで確かめる。
# 使い方: python tools/browser/tips.py   （初見プレイで出た「分かりにくい」への直しの確認）
import re, sys
from drv import G, OUT, bot_saves

ok_n = ng_n = 0
def t(name, ok, info=''):
    global ok_n, ng_n
    if ok: ok_n += 1
    else: ng_n += 1
    print(('  ok  ' if ok else '  NG  ') + name + ('  → ' + str(info) if info != '' else ''))

def tip(g):
    g.wait(180)
    return g.js('const e=document.getElementById("tip"); return e.classList.contains("hidden") ? "" : e.innerText.replace(/\\n/g," ／ ")')

def hover_build(g, x, y, size):
    """建物の左上が (x,y) になるようにカーソルを置く"""
    for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1), (0.5, 0.5)):
        p = g.js('const p=RF.Render.w2s((%f+0.5)*RF.VT,(%f+0.5)*RF.VT,0); return [p[0]*RF.Render.px,p[1]*RF.Render.px]' % (x + dx * (size - 1) / 1.0 * 0.5 if size > 1 else x, y + dy * (size - 1) * 0.5 if size > 1 else y))
        g.pg.mouse.move(p[0], p[1], steps=3)
        g.wait(120)
        gh = g.js('const h=RF.App.ghost; return h?[h.x,h.y]:null')
        if gh and gh[0] == x and gh[1] == y:
            return p
    return None

saves = bot_saves()
g = G(1600, 900)
g.start('ミハラシ')
g.js('RF.App.paused=true')

print('■ 道')
g.look(33, 28, 3.0)
g.card('p:road')
g.drag_tiles([(31, 28), (36, 28)])
px, py = g.tile(33, 28); g.pg.mouse.move(px, py, steps=3)
s = tip(g)
t('道の上に道の道具を重ねると、赤い「置けない」ではなく「もう道になっている」と出る', 'もう道になっている' in s, s)
g.shot(OUT + 'T_road_same.png')

print('■ きこり小屋')
best = g.js('''const S=RF.App.S, Sim=RF.Sim; let best=null;
for (let y=2;y<52;y++) for (let x=2;x<52;x++){ const p=Sim.preview(S,'woodcutter',x,y); if(!p.ok) continue; let u=0;
  for(let dy=0;dy<2;dy++) for(let dx=0;dx<2;dx++) if(S.feat[(y+dy)*RF.N+x+dx]===1) u++;
  if(u>0 && (!best||p.eff>best.eff)) best={x,y,eff:p.eff,n:p.resN,u}; } return best;''')
g.look(best['x'], best['y'], 3.0)
g.card('woodcutter')
p = hover_build(g, best['x'], best['y'], 2)
s = tip(g)
m = re.search(r'はかどり\s*(\d+)%', s)
g.shot(OUT + 'T_wood_before.png')
g.pg.mouse.click(p[0], p[1]); g.wait(250)
after = g.js('const S=RF.App.S; RF.Sim.recalc(S); const b=S.blds[S.blds.length-1]; return {type:b.type, eff:Math.round(b.effRes*100), n:b.resN, just:!!(RF.App.ghost&&RF.App.ghost.just)}')
t('木の上に置いても、置く前の「はかどり」と建てたあとの値が同じ', bool(m) and after['type'] == 'woodcutter' and int(m.group(1)) == after['eff'], '置く前「%s」／建てたあと %d%%（木 %d 本。下になった木 %d 本）' % (s, after['eff'], after['n'], best['u']))
s2 = tip(g)
t('置いた直後、同じ場所で「ほかの建物があります」と赤く出ない', after['just'] and s2 == '', '表示「%s」' % s2)
g.shot(OUT + 'T_wood_placed.png')
nb = g.js('''const S=RF.App.S, Sim=RF.Sim; for (const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2],[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,-2]]) {
  const p=Sim.preview(S,'woodcutter',%d+dx,%d+dy); if (p.ok && p.hurt.length) return {x:%d+dx,y:%d+dy,a:Math.round(p.hurt[0].a*100),b:Math.round(p.hurt[0].b*100),sh:p.shared}; } return null;''' % (best['x'], best['y'], best['x'], best['y']))
if nb:
    hover_build(g, nb['x'], nb['y'], 2)
    s = tip(g)
    t('2棟目をとなりに置く前に、1棟目が下がることと分け合いが知らされる', 'に下がる' in s and '分け合う' in s and ('%d%% → %d%%' % (nb['a'], nb['b'])) in s, s)
    g.shot(OUT + 'T_wood_second.png')
else:
    t('2棟目をとなりに置く前に、1棟目が下がることが知らされる', False, '置ける場所なし')

print('■ 家')
g.look(33, 28, 3.0)
g.card('house')
p = hover_build(g, 32, 27, 1)
g.pg.mouse.click(p[0], p[1]); g.wait(250)
s = tip(g)
t('家を置いた直後も、赤い説明は出ない', 'ほかの建物' not in s, '表示「%s」' % s)
p = hover_build(g, 33, 27, 1)
s = tip(g)
t('となりのマスへ動かすと、いつもの見通しにもどる', g.js('return !!(RF.App.ghost && !RF.App.ghost.just && RF.App.ghost.ok)'), '表示「%s」' % s)
g.js('RF.App.paused=false; RF.debug.sim(1.2)'); g.wait(700)
goal = g.js('return document.getElementById("goal").innerText.replace(/\\n/g," ／ ")')
t('家は建てている最中から目標に数えられる', '1/3' in goal, goal)
g.cancel()

print('■ 畑・倉庫・資源の説明（自動プレイが育てた「町」の街で）')
g.load(saves['tier2'])
g.js('RF.App.paused=true')
farm = g.js('const S=RF.App.S; const f=S.blds.find(b=>b.type==="farm"); return f?{x:f.x,y:f.y,n:f.resN}:null')
g.look(farm['x'], farm['y'], 3.0)
g.card('p:field')
spots = g.js('''const S=RF.App.S, Sim=RF.Sim, f=%s; let inn=null, out=null;
for (let r=1;r<9 && !(inn&&out);r++) for (let dy=-r;dy<=r;dy++) for (let dx=-r;dx<=r;dx++) { const x=f.x+dx, y=f.y+dy; if (!Sim.canPaint(S,'field',x,y).ok) continue; const i=Sim.fieldInfo(S,x,y);
  if (i.near && i.room && !inn) inn=[x,y,i.rich]; if (!i.near && !out) out=[x,y]; }
return {inn,out,full:S.blds.filter(b=>b.type==="farm").every(b=>b.resN>=12)};''' % ('{x:%d,y:%d}' % (farm['x'], farm['y'])))
if not spots['inn']:
    # どの農場も12枚もっている街では、畑を1枚もどして空きをつくる（確認のための手入れ）
    spots['inn'] = g.js("""const S=RF.App.S, Sim=RF.Sim, f=S.blds.find(b=>b.type==='farm');
for (let i=0;i<RF.N*RF.N;i++) if (S._fown[i]===f.id) { const x=i%RF.N, y=(i/RF.N)|0; Sim.paint(S,'erase',x,y); Sim.recalc(S); return [x,y,S.base[i]===2]; } return null;""")
    g.wait(200)
px, py = g.tile(spots['inn'][0], spots['inn'][1]); g.pg.mouse.move(px + 3, py + 3, steps=3); g.pg.mouse.move(px, py, steps=2); s = tip(g)
t('畑：農場の輪の中では、畑になることが分かる', ('農場の畑になる' in s) or ('明るい草地' in s), s)
g.shot(OUT + 'T_field_in.png')
if spots['out']:
    px, py = g.tile(spots['out'][0], spots['out'][1]); g.pg.mouse.move(px, py, steps=3); s = tip(g)
    t('畑：農場の輪の外では、耕されないと知らされる', ('だれも耕さない' in s) or ('もう畑を12枚' in s), s)
    g.shot(OUT + 'T_field_out.png')
# 倉庫：倉庫をほとんど建てない遊び方（careless）の街で、遠い仕事場のそばに置いてみる
g.load(bot_saves('careless')['tier2'])
g.js('RF.App.paused=true')
g.card('store')
far = g.js("""const S=RF.App.S, Sim=RF.Sim; S.stock.wood=Math.max(S.stock.wood,30); Sim.recalc(S); let best=null;
for (const b of S.blds) { const d=RF.B[b.type]; if (!d.out || b.built<1 || !b.conn) continue; const dist=S._dS[b.door]; if (dist<8 || (best && dist<=best.dist)) continue;
  for (let dy=-3;dy<=3;dy++) for (let dx=-3;dx<=3;dx++) { const p=Sim.preview(S,'store',b.x+dx,b.y+dy); if (p.ok && p.road) { best={x:b.x+dx,y:b.y+dy,dist,name:d.name}; dx=dy=9; } } }
return best;""")
if far:
    g.look(far['x'], far['y'], 3.0)
    hover_build(g, far['x'], far['y'], 2)
    s = tip(g)
    t('倉庫：置く前に、蓄えの上限と、届け先が近くなる仕事場の数が出る', '蓄えの上限 +60' in s and '届け先が近くなる' in s and '仕事場' in s, '%s（広場まで %d マスの%sのそば）' % (s, far['dist'] + 1, far['name']))
    g.shot(OUT + 'T_store.png')
    # その場所に実際に建てて、届け先が近くなったかを見る
    res = g.js("""const S=RF.App.S, Sim=RF.Sim; const before={}; for (const b of S.blds) if (RF.B[b.type].out && b.conn) before[b.id]=S._dS[b.door];
S.stock.wood=Math.max(S.stock.wood,20); const st=Sim.place(S,'store',%d,%d,0); if(!st) return null; st.built=1; S.dirty=true; Sim.recalc(S);
let n=0; for (const b of S.blds) if (before[b.id]!==undefined && S._dS[b.door]<before[b.id]) n++; return n;""" % (far['x'], far['y']))
    m = re.search(r'仕事場\s*(\d+)\s*棟', s)
    t('倉庫：建てると、実際に届け先が近くなる仕事場がある（表示の数は目安）', res is not None and res > 0 and bool(m), '表示 %s 棟／実際に近くなった %s 棟' % (m.group(1) if m else '-', res))
else:
    t('倉庫：届け先まで8マス以上の仕事場が見つからない', False)
g.cancel()
g.load(saves['tier2'])
g.js('RF.debug.sim(70); RF.App.paused=true'); g.wait(500)
g.pg.hover('.chip[data-g="plank"]'); g.wait(500)
s = g.js('return document.getElementById("cardtip").innerText.replace(/\\n/g," ／ ")')
fl = g.js('const f=RF.Sim.flow(RF.App.S,"plank"); return [f.made,f.used,f.built,Math.round(f.sec)]')
t('資源にカーソルを乗せると、直近の1分につくった数と、つくり手（止まっていれば理由も）が出る', 'この1分' in s and ('つくった %d' % fl[0]) in s and 'つくる：製材所' in s, s + '  （記録: %s）' % fl)
g.shot(OUT + 'T_goods_tip.png')
g.pg.mouse.move(800, 500); g.wait(200)

print('■ 目標の表示')
g.load(saves['tier1'])
idx = g.js('const S=RF.App.S; S.tier=1; const i=RF.GOALS.findIndex(q=>q.label); S.goal=i; return i')
g.wait(700)
s = g.js('return document.getElementById("goal").innerText.replace(/\\n/g," ／ ")')
t('町へ進む目標は、町屋の軒数と人口の両方が出る', '町屋' in s and '人口' in s and '/4' in s and '/40' in s, s)
g.shot(OUT + 'T_goal_label.png')

print('■ 二度目の初見プレイで出た指摘の直し')
g.load(saves['tier1'])
g.js('RF.App.paused=true')
# なぞった直後の最後のマスでは、注意を出さない
g.card('p:road')
free = g.js("""const S=RF.App.S, Sim=RF.Sim; for (let y=20;y<36;y++) for (let x=16;x<40;x++) { let ok=true; for (let k=0;k<4;k++) if (!Sim.canPaint(S,'road',x+k,y).ok || S.feat[y*RF.N+x+k]) ok=false; if (ok) return [x,y]; } return null;""")
g.look(free[0] + 2, free[1], 3.0)
g.drag_tiles([(free[0], free[1]), (free[0] + 3, free[1])])
s = tip(g)
t('道をなぞり終えた直後、最後のマスに「もう道になっている」を出さない', s == '', '表示「%s」' % s)
px, py = g.tile(free[0] + 1, free[1]); g.pg.mouse.move(px, py, steps=3); s = tip(g)
t('ほかの道のマスへ動かすと「もう道になっている」が出る', 'もう道になっている' in s, s)
# 足りないとき：何が・あといくつ・どこでつくるか
g.js('RF.App.S.stock.plank=1')
g.card('farm')
sp = g.js("""const S=RF.App.S, Sim=RF.Sim; for (let y=20;y<36;y++) for (let x=16;x<40;x++) { const c=Sim.canPlace(S,'farm',x,y); if (!c.ok && c.lack && c.lack.length) return [x,y]; } return null;""")
g.look(sp[0], sp[1], 3.0); hover_build(g, sp[0], sp[1], 2); s = tip(g)
t('材料が足りないとき、何が・あといくつ・どこでつくるかが出る', '材料が足りません' in s and '板材 あと 3' in s and '製材所でつくる' in s, s)
g.shot(OUT + 'T_lack.png')
g.js('RF.App.S.stock.wood=40; RF.App.S.stock.plank=40; RF.App.S.stock.stone=40; RF.App.S.gold=300')
# きこり小屋のそばの木の上に倉庫：下がる理由が出る
g.card('store')
sp = g.js("""const S=RF.App.S, Sim=RF.Sim; Sim.recalc(S); for (const b of S.blds) if (b.type==='woodcutter') for (let dy=-3;dy<=3;dy++) for (let dx=-3;dx<=3;dx++) { const p=Sim.preview(S,'store',b.x+dx,b.y+dy); if (p.ok && p.hurt.length && p.hurt[0].cut>0) return [b.x+dx,b.y+dy,p.hurt[0].cut]; } return null;""")
if sp:
    g.look(sp[0], sp[1], 3.0); hover_build(g, sp[0], sp[1], 2); s = tip(g)
    t('木の上に倉庫を置く前に、きこり小屋が下がる理由（なくなる木の数）が出る', 'に下がる' in s and ('この下の木 %d本がなくなる' % sp[2]) in s, s)
    g.shot(OUT + 'T_store_cut.png')
else:
    t('木の上に倉庫を置く前に、きこり小屋が下がる理由が出る', False, '場所なし')
# 道に面していない市場：どうなるかまで出る。置いた建物に重なっている間は赤い説明を出さない
g.card('market')
sp = g.js("""const S=RF.App.S, Sim=RF.Sim; for (let y=14;y<42;y++) for (let x=12;x<44;x++) { const p=Sim.preview(S,'market',x,y); if (p.ok && !p.road && !p.hurt.length) return [x,y]; } return null;""")
g.look(sp[0], sp[1], 3.0); pp = hover_build(g, sp[0], sp[1], 2); s = tip(g)
t('道に面していない場所では「つなぐまで働かない」と出る', '道に面していない（つなぐまで働かない）' in s, s)
g.shot(OUT + 'T_noroad.png')
idle0 = g.js('RF.debug.sim(1); return RF.App.S.idle')
g.pg.mouse.click(pp[0], pp[1]); g.wait(250)
hover_build(g, sp[0] + 1, sp[1], 2); s = tip(g)
t('置いた建物に重なっている間は、赤い説明を出さない', s == '', '表示「%s」' % s)
hover_build(g, sp[0] + 3, sp[1], 2); s = tip(g)
t('離れると、いつもの見通しにもどる', g.js('return !!(RF.App.ghost && !RF.App.ghost.just)'), '表示「%s」' % s)
g.cancel()
r = g.js("""const S=RF.App.S; const b=S.blds[S.blds.length-1]; b.built=1; S.dirty=true; RF.debug.sim(3); return [b.type, b.conn, b.staff, S.idle];""")
t('道のつながっていない市場は、働き手を取らない', r[0] == 'market' and not r[1] and r[2] == 0 and r[3] >= idle0, '手のあいている人 %s → %s' % (idle0, r[3]))
# 人口の説明
g.js('RF.App.paused=false'); g.wait(300)
g.pg.hover('#cPop'); g.wait(500)
s = g.js('return document.getElementById("cardtip").innerText.split(String.fromCharCode(10)).join(" ／ ")')
st = g.js('const S=RF.App.S; return [S.pop, S.cap]')
t('人口にカーソルを乗せると、増えない理由か、これから来ることが分かる', ('家がいっぱい' in s) if st[0] >= st[1] else ('やって来る' in s or '人が来ない' in s), s)
g.pg.mouse.move(800, 500); g.wait(200)
# 住民を押しても視点は動かない。「ついていく」で追いかける
g.js('RF.App.paused=true')
w = g.js("""const S=RF.App.S; const w=S.walkers.find(q=>q.k!=='settler'); if(!w) return null; RF.debug.look(Math.round(w.x)+4, Math.round(w.y)+3, 3.0); return w.id;""")
g.wait(400)
if w is not None:
    q = g.js("""const S=RF.App.S, R=RF.Render, w=S.walkers.find(q=>q.id===%d); const p=R.w2s(w.x*RF.VT, w.y*RF.VT, 0); return [p[0]*R.px, (p[1]-3*R.cam.s)*R.px, R.cam.tx, R.cam.ty];""" % w)
    g.pg.mouse.click(q[0], q[1]); g.wait(500)
    r = g.js('const R=RF.Render; return [RF.App.selW, RF.App.follow, R.cam.tx, R.cam.ty, document.getElementById("inspector").innerText.split(String.fromCharCode(10)).join(" ／ ")]')
    t('住民を押すと詳細は出るが、視点は動かない', r[0] == w and r[1] == 0 and abs(r[2] - q[2]) < 0.01 and abs(r[3] - q[3]) < 0.01 and 'ついていく' in r[4], r[4])
    g.pg.click('[data-act=follow]'); g.wait(300)
    r = g.js('return [RF.App.follow, document.getElementById("inspector").innerText.split(String.fromCharCode(10)).join(" ／ ")]')
    t('「ついていく」を押すと追いかけ、もう一度押すとやめる', r[0] == w and 'やめる' in r[1], r[1])
    g.pg.click('[data-act=follow]'); g.wait(200)
    g.pg.click('[data-act=close]'); g.wait(200)
else:
    t('住民を押すと詳細は出るが、視点は動かない', False, '住民がいない')
# 目標の「岩場を見る」
g.js('const S=RF.App.S; S.goal=RF.GOALS.findIndex(q=>q.id==="stone"); RF.App.paused=false; RF.debug.look(S.cx, S.cy, 2.0)'); g.wait(700)
s = g.js('return document.getElementById("goal").innerText.split(String.fromCharCode(10)).join(" ／ ")')
g.pg.click('#goal [data-act=see]'); g.wait(1500)
r = g.js("""const S=RF.App.S, R=RF.Render; const tx=R.cam.x/RF.VT, ty=R.cam.y/RF.VT; let d=99; for (let i=0;i<RF.N*RF.N;i++) if (S.feat[i]===2) d=Math.min(d, Math.hypot(i%RF.N+0.5-tx, ((i/RF.N)|0)+0.5-ty)); return [Math.round(d*10)/10, Math.round(Math.hypot(tx-S.cx, ty-S.cy)*10)/10];""")
t('目標の「岩場を見る」を押すと、いちばん近い岩場へ視点が動く', '岩場を見る' in s and r[0] < 1.5, '%s／岩までの距離 %s マス（広場から %s マスの所）' % (s, r[0], r[1]))
g.shot(OUT + 'T_goal_see.png')

print('■ 夜の見やすさ（画面の記録だけ）')
g.load(saves['tier2'])
rock = g.js('const S=RF.App.S; for (let y=10;y<46;y++) for (let x=10;x<46;x++) if (S.feat[y*RF.N+x]===2) return [x,y]; return [20,20]')
g.js('RF.Render.forceT=0.8'); g.look(rock[0], rock[1], 2.6); g.wait(1200); g.shot(OUT + 'T_night_rocks.png')

g.close()
print('\n' + ('NG %d 件' % ng_n if ng_n else 'すべて ok') + '（%d / %d）' % (ok_n, ok_n + ng_n))
sys.exit(1 if ng_n else 0)
