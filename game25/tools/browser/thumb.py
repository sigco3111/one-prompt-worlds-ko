# 紹介画像をつくる（表示を消した「眺めるモード」で撮り、WebP にする）
# 使い方: python thumb.py [--seed=N] [--days=N]
import sys, pathlib
from PIL import Image
from drv import Drv, ROOT, OUT

args = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
seed = int(args.get('seed', 2))
days = float(args.get('days', 430))
GAL = ROOT / 'gallery'
GAL.mkdir(exist_ok=True)
d = Drv(1280, 720, query='nosave&seed=%d' % seed)
d.wait(1.0)
d.click_sel('#title [data-t="new"]')
d.wait(1.0)
d.pg.add_script_tag(path=str(ROOT / 'tools' / 'bot.js'))
print(d.js("""(days) => {
  const S = RF3.G.S; let last = -1;
  // 竜や城の最後の段は紹介画像に出さない（ネタバレになるので、城の3段目の前で止める）
  while (S.t < days && S.castle.stage < 2) { const dd = Math.floor(S.t); if (dd !== last) { last = dd; BOT3.decide(S, 'smart'); } RF3.Sim.tick(S, 0.25); S.ev.length = 0; }
  // 飾りを少し
  S.gold += 400; S.stock.stone = (S.stock.stone || 0) + 30;
  for (const t of ['fountain', 'flowers', 'flowers', 'flowers']) { const c = BOT3.spot(S, t, 'simple'); if (c) RF3.Sim.place(S, t, c.i, c.j); }
  RF3.Sim.tick(S, 6); S.ev.length = 0;
  RF3.syncReveal();
  return { t: Math.round(S.t), pop: S.pop, rank: S.rank, castle: S.castle.stage };
}""", days))

def take(name, tx, tz, dist, yaw, night=0.0, wait=3.0):
    d.js("([tx, tz, dist, yaw, night]) => { RF3.G.photo(true); document.getElementById('photohint').style.visibility = 'hidden'; RF3.G.nightGoal = night; RF3.G.night = night; RF3.R.cam.goal.yaw = yaw; RF3.R.cam.yaw = yaw; RF3.R.camFocus(tx, tz, dist, true); }", [tx, tz, dist, yaw, night])
    d.wait(wait)
    d.js("() => { RF3.R.cam.goal.yaw = RF3.R.cam.yaw; }")
    p = OUT / (name + '.png')
    d.pg.screenshot(path=str(p))
    return p

shots = {
    'hero': take('g_hero', 3.0, 0.5, 21, 0.55),
    'town': take('g_town', 0.5, 1.5, 15, -0.5),
    'city': take('g_city', -6, -62, 30, 0.5),
    'night': take('g_night', 1.5, 0.5, 17, 0.75, night=0.92, wait=4.0),
}
for k, p in shots.items():
    print(k, p)
d.report()
d.close()

def webp(src, dst, size=None):
    im = Image.open(src).convert('RGB')
    if size:
        im = im.resize(size, Image.LANCZOS)
    im.save(dst, 'WEBP', quality=86, method=6)
    print('->', dst, im.size)

webp(shots['hero'], GAL / 'realmforge-iii-growth.webp')
webp(shots['hero'], GAL / 'realmforge-iii-growth-640.webp', (640, 360))
for i, k in enumerate(['town', 'city', 'night'], 1):
    webp(shots[k], GAL / ('shot_%d_%s.webp' % (i, k)))
