# -*- coding: utf-8 -*-
# 自動プレイが作った街（序盤・中盤・終盤・完成後）を読み込み、昼と夜の画面を撮り、
# 視点を回している間と止めている間の、1こまの描画時間をはかる。
# 使い方: python tools/browser/shots.py   （画面は tools/browser/out/ に出る）
import json
from drv import G, OUT, bot_saves
sv = bot_saves()
g = G(1600, 900, '?autostart')
print('GPU', g.js("const c=document.createElement('canvas').getContext('webgl'); if(!c) return null; const e=c.getExtension('WEBGL_debug_renderer_info'); return e?c.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'"))
views = {'tier1': (29, 28, 2.4, 0.6), 'tier2': (29, 28, 1.9, -0.7), 'tier3': (28, 28, 1.6, 2.2), 'win': (27, 29, 1.5, 3.9)}
for which in ('tier1', 'tier2', 'tier3', 'win'):
    g.load(sv[which]); g.sim(15)
    g.js('RF.App.S.name="エルダーミア"')
    g.js('RF.Render.forceT=0.42'); g.look(*views[which]); g.pg.mouse.move(800, 300); g.wait(900)
    g.js('document.getElementById("toasts").innerHTML=""'); g.wait(200)
    g.shot(OUT + 'shot_%s_day.png' % which)
    st = g.state(); print(which, '人口', st['pop'], '建物', st['blds'], '住民', st['walkers'])
g.js('RF.Render.forceT=0.8'); g.look(26, 30, 2.6, 2.3); g.wait(1200); g.shot(OUT + 'shot_win_night.png')
g.js('RF.Render.forceT=0.3'); g.look(28, 28, 0.95, 0.6); g.wait(900); g.shot(OUT + 'shot_win_far.png')
g.js('RF.Render.forceT=null')
res = g.js('''
const R=RF.Render, out=[];
RF.debug.hold(true);
for (const [s,th] of [[0.75,0.3],[1.2,1.1],[2.0,2.5],[3.5,4.0]]) {
  RF.debug.look(28,28,s,th);
  for (let i=0;i<40;i++) RF.debug.step(1,1/60);          // 絵の作り直しが落ち着くまで
  let sum=0, mx=0;
  for (let i=0;i<120;i++){ R.cam.tth += 0.025; R.cam.th = R.cam.tth; RF.debug.step(1,1/60); sum+=R.stats.ms; mx=Math.max(mx,R.stats.ms); }
  for (let i=0;i<40;i++) RF.debug.step(1,1/60);
  let sum2=0;
  for (let i=0;i<60;i++){ RF.debug.step(1,1/60); sum2+=R.stats.ms; }
  out.push({zoom:s, rotating_avg_ms:+(sum/120).toFixed(2), rotating_max_ms:+mx.toFixed(1), still_avg_ms:+(sum2/60).toFixed(2), items:R.stats.items});
}
RF.debug.hold(false);
return out;''')
for r in res: print(json.dumps(r))
g.close()
# 記録用に、縮めた画面を gallery/ に残す（Pillow があれば）
try:
    import os
    from PIL import Image
    from drv import GAME
    os.makedirs(GAME + '/gallery', exist_ok=True)
    for src, dst in (('shot_tier1_day', 'shot_1_village'), ('shot_tier2_day', 'shot_2_town'), ('shot_win_day', 'shot_3_city'), ('shot_win_night', 'shot_4_night'), ('shot_win_far', 'shot_5_far')):
        Image.open(OUT + src + '.png').convert('RGB').resize((1280, 720), Image.LANCZOS).save(GAME + '/gallery/' + dst + '.webp', 'WEBP', quality=86, method=6)
    print('gallery/ に5枚を保存')
except ImportError:
    print('Pillow が無いので gallery/ への保存は省略')
