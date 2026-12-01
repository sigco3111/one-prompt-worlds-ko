# -*- coding: utf-8 -*-
"""
技のコマ割り（連続フレーム）を 1 枚にまとめる。
  python tools/move_sheet.py OUT.png CHAR MOVE [--frames 0,6,10,...] [--az 90] [--el 8] [--n 8]
  MOVE=all で全技を 1 技 1 行に並べる
"""
import argparse, pathlib, io, json
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out'); ap.add_argument('char'); ap.add_argument('move')
    ap.add_argument('--frames', default=None)
    ap.add_argument('--n', type=int, default=8)
    ap.add_argument('--az', type=float, default=90)
    ap.add_argument('--el', type=float, default=6)
    ap.add_argument('--dist', type=float, default=4.2)
    ap.add_argument('--tz', type=float, default=0.6)
    ap.add_argument('--cell', default='360x300')
    a = ap.parse_args()
    cw, ch = map(int, a.cell.split('x'))
    url = (ROOT / 'preview.html').as_uri()
    with sync_playwright() as p:
        br = p.chromium.launch(channel='msedge', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = br.new_page(viewport={'width': cw * 2, 'height': ch * 2})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url); pg.wait_for_timeout(1200)
        pg.evaluate(f"PV.hold(); PV.setChar('{a.char}'); document.getElementById('ui').style.display='none'; PV.cam({{az:{a.az},el:{a.el},dist:{a.dist},tx:0,ty:0.95,tz:{a.tz}}}); document.getElementById('showDummy').click();")
        moves = pg.evaluate("Object.keys(PV.F.moves)") if a.move == 'all' else a.move.split(',')
        rows = []
        for mv in moves:
            ln = pg.evaluate(f"(PV.setMove('{mv}'), PV.F.moves['{mv}'].anim.len)")
            hits = pg.evaluate(f"(PV.F.moves['{mv}'].hits||[]).map(h=>[h.from,h.to])")
            if a.frames:
                fr = [float(x) for x in a.frames.split(',')]
            else:
                fr = [round(ln * i / (a.n - 1), 1) for i in range(a.n)]
                for h in hits[:1]:
                    fr[a.n // 2] = h[0]; fr[a.n // 2 + 1] = h[1]
                fr = sorted(set(fr))
            cells = []
            for f in fr:
                pg.evaluate(f"PV.frame({f}); PV.renderNow();")
                png = pg.screenshot()
                im = Image.open(io.BytesIO(png)).convert('RGB').resize((cw, ch))
                d = ImageDraw.Draw(im)
                act = any(h[0] <= f <= h[1] for h in hits)
                d.rectangle([0, 0, cw, 18], fill=(150, 20, 20) if act else (20, 20, 20))
                d.text((4, 3), f'{mv} f{f:g}', fill=(255, 255, 255))
                cells.append(im)
            rows.append(cells)
        cols = max(len(r) for r in rows)
        cw2, ch2 = rows[0][0].size
        sheet = Image.new('RGB', (cw2 * cols, ch2 * len(rows)), (0, 0, 0))
        for y, r in enumerate(rows):
            for x, im in enumerate(r):
                sheet.paste(im, (x * cw2, y * ch2))
        sheet.save(a.out)
        print('saved', a.out, sheet.size, errs[:5])
        br.close()

if __name__ == '__main__':
    main()
