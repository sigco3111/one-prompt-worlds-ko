# 肖像SVGのコンタクトシート（一覧のPNG）を作る確認用スクリプト
# 使い方:
#   python tools/portraits/sheet.py <出力.png> [--cols 10] [--w 120] [--dir portraits] [--ids a,b,c] [--glob "_gen_*"] [--frame]
# Edge（Playwright の msedge チャンネル）で HTML を開いてスクリーンショットを撮る。
import argparse
import glob
import html
import os
import pathlib
import sys
import tempfile

from playwright.sync_api import sync_playwright


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--cols', type=int, default=10)
    ap.add_argument('--w', type=int, default=120)
    ap.add_argument('--dir', default=os.path.join(os.path.dirname(__file__), '..', '..', 'portraits'))
    ap.add_argument('--ids', default='')
    ap.add_argument('--glob', default='*.svg')
    ap.add_argument('--frame', action='store_true', help='ゲームの額縁に近い枠を付ける')
    ap.add_argument('--label', default='1')
    a = ap.parse_args()
    d = pathlib.Path(a.dir).resolve()
    if a.ids:
        files = [d / (i + '.svg') for i in a.ids.split(',') if i]
    else:
        files = sorted(pathlib.Path(p) for p in glob.glob(str(d / a.glob)))
    files = [f for f in files if f.exists()]
    if not files:
        print('ファイルがありません', file=sys.stderr)
        sys.exit(1)
    w = a.w
    h = int(w * 1.25)
    cells = []
    for f in files:
        frame = 'border:3px solid #6b5023;box-shadow:0 0 0 1px #2b1d0c;' if a.frame else ''
        lab = f'<div class="l">{html.escape(f.stem)}</div>' if a.label == '1' else ''
        cells.append(f'<div class="c"><img src="{f.as_uri()}" style="width:{w}px;height:{h}px;{frame}">{lab}</div>')
    page = f'''<!doctype html><meta charset="utf-8"><style>
body{{margin:6px;background:#2a2622;font:10px sans-serif;color:#ddd}}
.g{{display:grid;grid-template-columns:repeat({a.cols},{w + 6}px);gap:4px}}
.c{{text-align:center}} img{{display:block;margin:auto}} .l{{height:12px;overflow:hidden;white-space:nowrap}}
</style><div class="g">{''.join(cells)}</div>'''
    tmp = pathlib.Path(tempfile.gettempdir()) / 'portrait_sheet.html'
    tmp.write_text(page, encoding='utf-8', newline='\n')
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        pg = b.new_page(viewport={'width': a.cols * (w + 10) + 12, 'height': 400}, device_scale_factor=1)
        pg.goto(tmp.as_uri())
        pg.wait_for_timeout(300)
        pg.screenshot(path=a.out, full_page=True)
        b.close()
    print(a.out, len(files))


if __name__ == '__main__':
    main()
