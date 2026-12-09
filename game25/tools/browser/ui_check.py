# 初見テストで見つかった画面の問題を、ひとつずつ実際の画面で確かめる
# 使い方: python ui_check.py [--w=1280] [--h=720]
import sys, json
from drv import Drv, ROOT

args = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
w, h = int(args.get('w', 1280)), int(args.get('h', 720))
tag = '%dx%d' % (w, h)
d = Drv(w, h, query='nosave&seed=4')
d.wait(1.0)
d.click_sel('#title [data-t="new"]')
d.wait(1.5)
d.pg.add_script_tag(path=str(ROOT / 'tools' / 'bot.js'))
ADV = """([days, cond]) => {
  const S = RF3.G.S; let last = -1; const f = cond ? new Function('S', 'return ' + cond) : null;
  while (S.t < days) { if (f && f(S)) break; const dd = Math.floor(S.t); if (dd !== last) { last = dd; BOT3.decide(S, 'smart'); } RF3.Sim.tick(S, 0.25); S.ev.length = 0; }
  RF3.syncReveal();
  return { t: Math.round(S.t), pop: S.pop, castle: S.castle.stage, prog: !!S.castle.prog, market: !!S.flags.market };
}"""
def cell_xy(i, j):
    return d.js("([i, j]) => { const p = RF3.R.project(i + 0.5, RF3.R.hAt(i + 0.5, j + 0.5), j + 0.5); return [Math.round(p.x), Math.round(p.y)]; }", [i, j])

# 1) 置けない理由：家の札を持って、川・森・建物の上を指す
d.js("() => { RF3.G.home(); }")
d.wait(1.5)
cells = d.js("""() => {
  const W = RF3.W, S = RF3.G.S, out = {};
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
    const k = W.cell(i, j);
    const key = RF3.Sim.at(S, i, j) ? 'occupied' : k;
    if (!out[key]) out[key] = [i, j];
  }
  return out;
}""")
d.js("() => RF3.U.setTool('house')")
for k in ['river', 'tree', 'street', 'occupied', 'land']:
    if k not in cells: continue
    x, y = cell_xy(*cells[k])
    d.pg.mouse.move(x, y)
    d.wait(0.4)
    tip = d.js("() => document.querySelector('#tip').innerText.replace(/\\n/g, ' / ')")
    print('置く', k, '->', tip[-60:])
d.shot('u01_place_reason_' + tag)
d.js("() => RF3.U.setTool(null)")

# 2) 市場のあと、橋とトロルへ視点を飛ばす（雲の中にならないか）
print(d.js(ADV, [200, 'S.flags.market && S.t > 40']))
d.js("() => { RF3.G.focus({ kind: 'bridge' }); }")
d.wait(2.0)
print(d.shot('u02_bridge_' + tag))
d.js("() => { RF3.G.focus({ kind: 'threat', id: 'troll' }); }")
d.wait(2.0)
print(d.shot('u03_troll_' + tag))

# 3) 城の普請中の札
print(d.js(ADV, [400, 'S.castle.prog && S.castle.stage >= 1']))
d.js("() => { RF3.U.select(null); RF3.R.camFocus(6.5, -6.5, 22); }")
d.wait(2.0)
print('城の札:', d.js("() => { const e = [...document.querySelectorAll('#labels > *')].find((x) => x.innerText.includes('普請中') || x.innerText.includes('城')); return e ? [e.innerText, e.getBoundingClientRect().width, e.getBoundingClientRect().height] : null; }"))
print(d.shot('u04_castle_label_' + tag))

# 4) 大きな見出しとお知らせが重ならないか
d.js("() => { RF3.G.home(); RF3.U.banner('勝った！', '盗賊団を追い払った'); RF3.U.toast('お知らせ その1'); RF3.U.toast('お知らせ その2'); RF3.U.toast('お知らせ その3'); }")
d.wait(0.8)
r = d.js("() => { const b = document.querySelector('#banner').getBoundingClientRect(); const t = [...document.querySelectorAll('#toasts .toast')].map((e) => { const q = e.getBoundingClientRect(); return [Math.round(q.top), Math.round(q.bottom)]; }); return { banner: [Math.round(b.top), Math.round(b.bottom)], toasts: t }; }")
print('見出しとお知らせ:', r, '重なり' if any(t[0] < r['banner'][1] and r['banner'][0] < t[1] for t in r['toasts']) else '重ならない')
print(d.shot('u05_banner_toasts_' + tag))
d.wait(3.5)

# 5) 町の札：下の札に隠れないか、スクロールしても×が見えるか
d.js("() => { RF3.U.select({ kind: 'city', id: 'dormund' }); }")
d.wait(0.8)
r = d.js("""() => {
  const q = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
  const pin = document.querySelector('#panel .pin');
  pin.scrollTop = pin.scrollHeight;
  return { top: q('#top'), panel: q('#panel'), build: q('#build'), dreams: q('#dreams'), compass: q('#compass'), x: q('#panel .x'), scroll: [pin.scrollTop, pin.scrollHeight, pin.clientHeight] };
}""")
print('配置:', json.dumps(r))
def ov(a, b): return a and b and a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
for a, b in [('top', 'panel'), ('top', 'dreams'), ('panel', 'build'), ('dreams', 'build'), ('panel', 'compass'), ('build', 'compass')]:
    print('  ', a, b, '重なる' if ov(r[a], r[b]) else 'ok')
d.wait(1.0)
print('1秒後のスクロール位置（書き直しで戻らないか）:', d.js("() => document.querySelector('#panel .pin').scrollTop"))
print(d.shot('u06_panel_scrolled_' + tag))

# 6) 望みをたたむ
d.js("() => { RF3.U.select(null); }")
d.click_sel('#dreams .dtoggle')
d.wait(0.6)
print('たたんだ望み:', d.js("() => document.querySelector('#dreams').innerText"))
print(d.shot('u07_dreams_folded_' + tag))
d.click_sel('#dreams .dtoggle')

# 7) 置いた直後の Esc でメニューが開かないか（パン屋をもう一つ置く）
spot = d.js("() => { const S = RF3.G.S; S.stock.wood = 80; S.stock.stone = 80; const c = BOT3.spot(S, 'bakery', 'simple'); return c; }")
d.js("() => { RF3.G.home(); }")
d.wait(1.5)
if spot:
    d.js("() => RF3.U.setTool('bakery')")
    x, y = d.js("([i, j]) => { const p = RF3.R.project(i + 0.5, RF3.R.hAt(i + 0.5, j + 0.5), j + 0.5); return [Math.round(p.x), Math.round(p.y)]; }", [spot['i'], spot['j']])
    d.pg.mouse.move(x, y); d.wait(0.3)
    d.pg.mouse.click(x, y); d.wait(0.4)
    print('置いたあと: 札=', d.js("() => RF3.U.sel && RF3.U.sel.kind"), '道具=', d.js("() => RF3.U.tool"))
    d.pg.keyboard.press('Escape'); d.wait(0.3)
    d.pg.keyboard.press('Escape'); d.wait(0.3)
    print('Esc 2回のあと メニュー:', d.js("() => RF3.G.modalOpen"))
    d.wait(1.8)
    d.pg.keyboard.press('Escape'); d.wait(0.3)
    print('少し待って Esc: メニュー', d.js("() => RF3.G.modalOpen"))
    d.js("() => RF3.U.modal(null)")

# 8) 方角：回してから Home
d.js("() => RF3.R.camRotate(2.4)")
d.wait(1.5)
print(d.shot('u08_rotated_' + tag))
d.pg.keyboard.press('Home')
d.wait(1.8)
print('Home のあとの向き:', d.js("() => RF3.R.cam.yaw.toFixed(2)"))
print(d.shot('u09_home_' + tag))
d.report()
d.close()
