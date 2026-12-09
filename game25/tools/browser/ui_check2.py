# 初見プレイ二度目の指摘を、実際の画面で確かめる
# 使い方: python ui_check2.py [--w=1280] [--h=720]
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
  return { t: Math.round(S.t), pop: S.pop, castle: S.castle.stage, market: !!S.flags.market };
}"""
CARDS = "() => Object.fromEntries([...document.querySelectorAll('#build .card')].map((e) => [e.dataset.t, [Math.round(e.getBoundingClientRect().left), e.classList.contains('full')]]))"
res = {}

# 1) 市場を建てているあいだの望み（空なら「建てているところ」と出るか）
print(d.js(ADV, [60, 'S.b.some((b) => b.type === "market" && !b.done)']))
d.wait(0.6)
print('市場の普請中の望み:', d.js("() => document.querySelector('#dreams').innerText.replace(/\\n/g, ' / ')"))

# 2) 置けない所を押すと、理由が出るか
d.js("() => { RF3.G.home(); }")
d.wait(1.5)
cell = d.js("() => { for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (RF3.W.cell(i, j) === 'river') return [i, j]; return null; }")
d.js("() => RF3.U.setTool('house')")
x, y = d.js("([i, j]) => { const p = RF3.R.project(i + 0.5, RF3.R.hAt(i + 0.5, j + 0.5), j + 0.5); return [Math.round(p.x), Math.round(p.y)]; }", cell)
d.pg.mouse.move(x, y); d.wait(0.2); d.pg.mouse.click(x, y); d.wait(0.3)
d.pg.mouse.click(x, y); d.wait(0.3)
t = d.js("() => [...document.querySelectorAll('#toasts .toast')].map((e) => e.innerText)")
print('川を押したときの知らせ:', t)
res['置けない理由が出る'] = any('置けない' in s for s in t) and sum('置けない' in s for s in t) == 1
d.js("() => RF3.U.setTool(null)")
d.shot('v01_place_fail_' + tag)

# 3) 札を建てきっても、ほかの札の位置が変わらないか（市場を2つ目まで建てる）
print(d.js(ADV, [200, 'S.flags.market && S.t > 40']))
d.js("() => RF3.U.buildCards(true)")
d.wait(0.5)
before = d.js(CARDS)
d.js("""() => { const S = RF3.G.S; S.stock.wood = 200; S.stock.stone = 200;
  while (RF3.Sim.count(S, 'market') < 2) { const c = BOT3.spot(S, 'market', 'simple'); if (!c) break; RF3.Sim.place(S, 'market', c.i, c.j); }
  RF3.U.buildCards(true); }""")
d.wait(0.5)
after = d.js(CARDS)
moved = [k for k in before if k in after and before[k][0] != after[k][0]]
print('市場を建てきる前:', before)
print('建てきった後  :', after)
res['建てきっても札が動かない'] = ('market' in after) and after['market'][1] and not moved
d.shot('v02_cards_full_' + tag)

# 4) 地図の札が、枠や札の下にあれば隠れているか（いくつかの視点で）
bad = 0; seen = 0
for f in [(0, -40, 120), (20, -20, 80), (-10, 10, 60), (30, -30, 50)]:
    d.js("([x, z, dd]) => { RF3.R.camFocus(x, z, dd, true); }", list(f))
    d.wait(0.8)
    r = d.js("""() => {
      const ui = ['top', 'dreams', 'panel', 'build', 'compass'].map((id) => document.getElementById(id)).filter((e) => e && !e.classList.contains('hidden')).map((e) => e.getBoundingClientRect()).filter((q) => q.width > 0);
      let bad = 0, n = 0;
      for (const e of document.querySelectorAll('#labels .lbl')) {
        if (e.style.display === 'none') continue;
        const q = e.getBoundingClientRect(); if (!q.width) continue;
        const hit = ui.some((u) => q.left < u.right && u.left < q.right && q.top < u.bottom && u.top < q.bottom);
        if (hit) { n++; if (getComputedStyle(e).visibility !== 'hidden') bad++; }
      }
      return [n, bad];
    }""")
    seen += r[0]; bad += r[1]
print('枠に重なった札:', seen, 'そのうち見えたまま:', bad)
res['枠の下の札は隠れる'] = bad == 0
d.shot('v03_labels_' + tag)

# 5) 遊びかたの「閉じる」がスクロールせずに見えるか
d.js("() => RF3.U.help()")
d.wait(0.5)
r = d.js("() => { const b = [...document.querySelectorAll('#modal button')].find((e) => e.textContent.includes('閉じる')); const q = b.getBoundingClientRect(); return [Math.round(q.top), Math.round(q.bottom), innerHeight]; }")
print('遊びかたの閉じる:', r)
res['遊びかたの閉じるが見える'] = r[1] <= r[2]
d.shot('v04_help_' + tag)
d.js("() => RF3.U.modal(null)")

# 6) 騎士の予約（館あり・鉄と馬なし）
d.js("""() => { const S = RF3.G.S; S.castle.stage = Math.max(1, S.castle.stage); S.ever.horse = 1; S.stock.wood = 200; S.stock.stone = 200; S.gold += 200;
  const c = BOT3.spot(S, 'hall', 'simple'); const r = RF3.Sim.place(S, 'hall', c.i, c.j); RF3.Sim.tick(S, 9); S.ev.length = 0; S.stock.iron = 0; S.stock.horse = 0;
  RF3.U.select({ kind: 'building', id: r.b.id }); }""")
d.wait(0.6)
d.click_sel('#panel [data-act="kres"]')
d.wait(0.6)
p = d.js("() => document.querySelector('#panel').innerText.replace(/\\n/g, ' / ')")
print('館の札:', p[:300])
res['騎士を予約できる'] = '予約 1人' in p.replace('　', ' ') or '予約 ' in p
d.shot('v05_knight_reserve_' + tag)
# 6b) 品がそろっているとき、本物のマウスで3回押すと、1人を迎えながら2人が順番待ちになるか
d.js("() => { const S = RF3.G.S; RF3.Sim.reserveKnight(S, true); S.stock.iron = 30; S.stock.horse = 10; S.gold += 100; RF3.G.setSpeed(1); }")
d.wait(0.6)
for k in range(3):
    b = d.js("() => { const e = document.querySelector('#panel [data-act=\"train\"]'); if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2)]; }")
    if b: d.pg.mouse.click(b[0], b[1]); d.wait(0.35)
q = d.js("() => { const S = RF3.G.S; return [S.knights, !!S.ktrain, S.kq || 0]; }")
p = d.js("() => document.querySelector('#panel').innerText.replace(/\s+/g, ' ')")
print('3回押したあと（騎士・迎えている・待ち）:', q, p[:160])
res['騎士をまとめて頼める'] = q[1] and q[2] == 2 and 'あと 2人' in p
d.shot('v05b_knight_queue_' + tag)
d.js("() => RF3.U.select(null)")

# 7) 最速のときの大きな知らせ：ふつうの速さに落として、見せたら戻す。記録にも残る
d.pg.wait_for_function("() => !document.getElementById('banner').classList.contains('show')", timeout=20000)
d.wait(0.3)
d.js("() => { RF3.G.setSpeed(3); RF3.U.banner('ためしの知らせ', '最速のときは、いったんふつうの速さになる'); }")
d.pg.wait_for_function("() => document.getElementById('banner').innerText.includes('ためしの知らせ') && document.getElementById('banner').classList.contains('show')", timeout=20000)
s1 = d.js("() => RF3.G.speed")
d.pg.wait_for_function("() => !document.getElementById('banner').classList.contains('show')", timeout=20000)
d.wait(0.3)
s2 = d.js("() => RF3.G.speed")
print('知らせの間の速さ:', s1, '見せ終えたあと:', s2)
res['知らせの間はふつうの速さ'] = s1 == 1 and s2 == 3
d.js("() => { RF3.G.setSpeed(1); RF3.U.menu(); }")
d.wait(0.4)
d.click_sel('#modal [data-m="log"]')
d.wait(0.4)
lg = d.js("() => document.querySelector('#modal').innerText.replace(/\\n/g, ' / ')")
print('これまでの出来事:', lg[:200])
res['出来事の記録が読める'] = 'ためしの知らせ' in lg
d.shot('v06_log_' + tag)
d.js("() => RF3.U.modal(null)")

# 8) 上の帯（品が9つそろったとき）
d.js("() => { const S = RF3.G.S; for (const g of RF3.D.GOOD_ORDER) { S.ever[g] = 1; S.stock[g] = 150; } }")
d.wait(0.8)
r = d.js("() => { const t = document.getElementById('top'); return [Math.round(t.getBoundingClientRect().height), document.getElementById('goods').offsetHeight, t.classList.contains('tight')]; }")
print('上の帯の高さ・品の段の高さ・詰めたか:', r)
res['上の帯が低い（品は2段まで）'] = r[0] <= 52
d.shot('v07_top_' + tag)

# 9) 街の境目と、眺めるモードのもどり方
d.js("() => { RF3.G.home(); }")
d.wait(1.8)
d.shot('v08_town_edge_' + tag)
d.js("() => RF3.G.photo(true)")
d.wait(0.5)
r = d.js("() => [getComputedStyle(document.getElementById('photohint')).display, RF3.R.townEdge.visible]")
print('眺めるモード: 案内の表示, 境目の線:', r)
res['眺めるモードで、もどり方が出る'] = r[0] == 'block' and r[1] is False
d.shot('v09_photo_hint_' + tag)
d.js("() => RF3.G.photo(false)")

print(json.dumps(res, ensure_ascii=False, indent=1))
d.report()
d.close()
