# はじめから終わりまで：最初の数手は本物のマウスで、あとはページの中でボットに進めさせ、節目ごとに撮る
# 使い方: python tour.py [--seed=N] [--w=1280] [--h=720]
import sys, json
from drv import Drv, ROOT

args = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
seed = int(args.get('seed', 3))
W, H = int(args.get('w', 1280)), int(args.get('h', 720))
tag = args.get('tag', 't')
d = Drv(W, H, query='nosave&seed=%d' % seed)
d.wait(1.5)
d.click_sel('#title [data-t="new"]')
d.wait(2.5)

def cell_xy(i, j):
    return d.js('([i,j]) => { const R = RF3.R; const p = R.project(i + 0.5, R.hAt(i + 0.5, j + 0.5) + 0.1, j + 0.5); return [p.x, p.y]; }', [i, j])

# 1) 家の札 → 置く場所にマウスを乗せる → 撮る → 置く
d.click_sel('.card[data-t="house"]')
d.wait(0.3)
c = d.js("() => BOT3 ? null : null") if False else None
d.pg.add_script_tag(path=str(ROOT / 'tools' / 'bot.js'))
c = d.js("() => BOT3.spot(RF3.G.S, 'house', 'smart')")
x, y = cell_xy(c['i'], c['j'])
d.pg.mouse.move(x, y)
d.wait(0.4)
print(d.shot(tag + '01_place_house'))
d.click(x, y)
d.wait(0.5)
d.pg.keyboard.press('Escape')
d.wait(4)
print(d.shot(tag + '02_after_house'))

# 2) 街の望みからドルムンドへ → 交易の札
d.js("() => RF3.G.focus({ kind: 'city', id: 'dormund' })")
d.wait(1.6)
print(d.shot(tag + '03_dormund'))
d.click_sel('#panel [data-act="open"]')
d.wait(1.0)
print(d.shot(tag + '04_route_open'))

ADV = """([days, keep, cond]) => {
  const S = RF3.G.S; const end = S.t + days; let last = -1;
  const stop = cond ? new Function('S', 'return !!(' + cond + ');') : null;
  while (S.t < end) {
    if (stop && stop(S)) break;
    const d = Math.floor(S.t);
    if (d !== last) { last = d; BOT3.decide(S, POL); }
    RF3.Sim.tick(S, 0.25);
    S.ev = S.ev.filter(e => keep.includes(e.type));
  }
  RF3.syncReveal();
  return { t: Math.round(S.t), pop: S.pop, rank: S.rank, castle: S.castle.stage, dragon: S.dragon && S.dragon.st, gold: Math.round(S.gold), knights: S.knights, routes: S.routes.length };
}""".replace('POL', repr(args.get('pol', 'smart')))
def adv(days, keep=(), cond=None):
    r = d.js(ADV, [days, list(keep), cond])
    print('  ', r)
    return r

def until(cond, limit=1500, keep=()):
    return adv(limit, keep, cond)

# 3) 市場ができるまで
until('S.flags.market')
d.js("() => RF3.G.home()")
d.js("() => RF3.R.camFocus(4, 6, 130)")
d.wait(2.5)
print(d.shot(tag + '05_valley'))
d.js("() => RF3.G.home()")
d.wait(1.5)
print(d.shot(tag + '06_town_market'))

# 4) 中盤
adv(120)
d.js("() => RF3.G.home()")
d.wait(1.5)
print(d.shot(tag + '07_mid_town'))
d.js("() => RF3.G.focus({ kind: 'city', id: 'harden' })")
d.wait(1.6)
print(d.shot(tag + '08_harden'))
d.js("() => RF3.U.select(null)")

# 5) 城壁まで
until('S.castle.stage >= 2')
d.js("() => RF3.G.focus({ kind: 'castle' })")
d.wait(1.6)
print(d.shot(tag + '09_castle'))
d.js("() => RF3.U.select(null)")

# 6) 竜が目を覚ます
until("S.dragon && S.dragon.st === 'awake'", keep=('dragonWake',))
d.wait(1.0)
d.js("() => RF3.G.focus({ kind: 'dragon' })")
d.wait(2.0)
print(d.shot(tag + '10_dragon'))
d.js("() => RF3.U.select(null)")

# 7) 竜との戦い → 王都
until("S.flags.victory", keep=('dragonBattle', 'victory', 'rank'))
d.wait(9.5)
print(d.shot(tag + '11_ending'))
d.click_sel('#modal [data-m="free"]')
d.wait(2.5)
d.js("() => RF3.R.camFocus(2, 3, 24)")
d.wait(2.0)
print(d.shot(tag + '12_night'))
print(d.js("() => { const S = RF3.G.S; return { t: Math.round(S.t), pop: S.pop, b: S.b.length }; }"))
d.report()
d.close()
