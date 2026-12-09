# 節目の街を撮る：ボットで進めた街を、近く・遠く・夜で撮る（紹介画像の素にも使う）
# 使い方: python shots.py [--seed=N] [--days=N] [--tag=名前] [--deco]
import sys
from drv import Drv, ROOT

args = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
seed = int(args.get('seed', 2))
days = float(args.get('days', 360))
tag = args.get('tag', 'm')
d = Drv(1280, 720, query='nosave&seed=%d' % seed)
d.wait(1.0)
d.click_sel('#title [data-t="new"]')
d.wait(1.0)
d.pg.add_script_tag(path=str(ROOT / 'tools' / 'bot.js'))
r = d.js("""(days) => {
  const S = RF3.G.S; let last = -1;
  while (S.t < days) { const dd = Math.floor(S.t); if (dd !== last) { last = dd; BOT3.decide(S, 'smart'); } RF3.Sim.tick(S, 0.25); S.ev.length = 0; }
  RF3.syncReveal();
  return { t: Math.round(S.t), pop: S.pop, rank: S.rank, castle: S.castle.stage, b: S.b.length };
}""", days)
print(r)
if 'deco' in args:
    print(d.js("""() => {
      const S = RF3.G.S; S.gold += 600; S.stock.stone = (S.stock.stone || 0) + 60; S.rank = Math.max(S.rank, 3);
      const out = [];
      for (const t of ['statue', 'fountain', 'fountain', 'flowers', 'flowers', 'flowers', 'flowers']) {
        const c = BOT3.spot(S, t, 'simple'); if (!c) { out.push(t + ':nospot'); continue; }
        const res = RF3.Sim.place(S, t, c.i, c.j); out.push(t + ':' + res.ok + (res.ok ? '' : res.why));
      }
      RF3.Sim.tick(S, 7); S.ev.length = 0;
      return out.join(' ');
    }"""))
d.js("() => { RF3.U.select(null); RF3.R.camFocus(1.5, 2.5, 22, true); }")
d.wait(2.0)
print(d.shot(tag + '_near'))
d.js("() => { RF3.R.cam.goal.yaw += 1.2; RF3.R.camFocus(3, 1, 30); }")
d.wait(2.0)
print(d.shot(tag + '_near2'))
d.js("() => RF3.R.camFocus(5, 0, 120)")
d.wait(2.5)
print(d.shot(tag + '_far'))
d.js("() => { RF3.G.toggleNight(); RF3.R.camFocus(2, 2, 26); }")
d.wait(4.0)
print(d.shot(tag + '_night'))
d.js("() => { RF3.G.photo(true); }")
d.wait(2.0)
print(d.shot(tag + '_photo'))
d.report()
d.close()
