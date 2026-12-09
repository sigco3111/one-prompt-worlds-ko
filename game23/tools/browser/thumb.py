# -*- coding: utf-8 -*-
# ギャラリー用の画面（1280×720 と 640×360 の webp）を gallery/ に作る。
# 自動プレイが作った完成後の街を、昼の光で、遊んでいる時と同じ表示のまま撮る。
# 使い方: python tools/browser/thumb.py   （Pillow が要る: pip install pillow）
import os
from PIL import Image
from drv import G, GAME, OUT, bot_saves
g = G(1280, 720, '?autostart')
g.load(bot_saves()['win']); g.sim(20)
g.js('RF.App.S.name="エルダーミア"; RF.Render.forceT=0.36')
g.look(27, 29, 1.35, 3.95); g.pg.mouse.move(1180, 600); g.wait(1500)
g.js('document.getElementById("toasts").innerHTML=""'); g.wait(300)
g.shot(OUT + 'thumb.png')
g.close()
os.makedirs(GAME + '/gallery', exist_ok=True)
im = Image.open(OUT + 'thumb.png').convert('RGB')
im.save(GAME + '/gallery/realmforge-i-town.webp', 'WEBP', quality=90, method=6)
im.resize((640, 360), Image.LANCZOS).save(GAME + '/gallery/realmforge-i-town-640.webp', 'WEBP', quality=88, method=6)
print('ok', im.size, [os.path.getsize(GAME + '/gallery/' + n) for n in ('realmforge-i-town.webp', 'realmforge-i-town-640.webp')])
