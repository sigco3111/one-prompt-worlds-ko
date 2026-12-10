# 紹介画像をつくる（自動プレイの途中の保存を読みこみ、時間を少し流してから撮る。WebP にする）
# 使い方: python thumb.py [保存ファイル名=st_g3_m26.json] [--nowebp]
import sys, pathlib
from PIL import Image
from drv import Drv, ROOT, OUT

name = next((a for a in sys.argv[1:] if not a.startswith('--')), 'st_g3_m26.json')
GAL = ROOT / 'gallery'
GAL.mkdir(exist_ok=True)
d = Drv(1280, 720)
st = (OUT / name).read_text(encoding='utf-8')
d.js('s => localStorage.setItem("rf4.save", s)', st)
d.js('location.reload()'); d.wait(1.5)
d.btn('continue'); d.wait(0.5)
d.js('RF4.UI.blocking = () => false')
d.js('RF4.dbg.Game.setSpeed(1)')
d.wait(6)
d.js('RF4.dbg.Game.setSpeed(0)')
d.js('document.querySelectorAll(".toast").forEach(t => t.remove())')

def take(fn, hud, view=None, keep=False):
    d.js('h => { document.querySelector("#side").style.visibility = h ? "" : "hidden"; document.querySelector("#top").style.visibility = h ? "" : "hidden"; document.querySelector("#toasts").style.visibility = h ? "" : "hidden"; }', hud)
    if view:
        # 表示を消した絵：地図を画面いっぱいに
        d.js('([cx, cy, z]) => { const M = RF4.Map.M; M.pad = {l: 0, r: 0, t: 0, b: 0}; M.view.cx = cx; M.view.cy = cy; M.view.z = z; RF4.Map.applyView(); RF4.dbg.run(2); }', view)
    elif not keep:
        d.js('() => { const M = RF4.Map.M; M.pad = {l: 0, r: (M.W <= 1100 ? 250 : 300) + 16, t: 52, b: 0}; RF4.Map.resetView(); RF4.dbg.run(2); }')
    d.wait(0.4)
    return d.shot(fn)

shots = {
    'hero': take('g_hero', False, [830, 412, 0.86]),
    'play': take('g_play', True),
}
d.city('rievel'); d.wait(0.8)
shots['city'] = take('g_city', True, keep=True)
d.report(); d.close()
for k, p in shots.items(): print(k, p)
if '--nowebp' in sys.argv: sys.exit(0)

def webp(src, dst, size=None):
    im = Image.open(src).convert('RGB')
    if size:
        im = im.resize(size, Image.LANCZOS)
    im.save(dst, 'WEBP', quality=86, method=6)
    print('->', dst, im.size)

webp(shots['hero'], GAL / 'realmforge-iv-realms.webp')
webp(shots['hero'], GAL / 'realmforge-iv-realms-640.webp', (640, 360))
webp(shots['play'], GAL / 'shot_1_play.webp')
webp(shots['city'], GAL / 'shot_2_city.webp')
