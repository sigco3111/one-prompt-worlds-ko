"""Natural Earth と ETOPO1 を盤面に変換。実行手順・帰属は GEO.md 参照。"""

import base64
from collections import Counter
import json
import math
from pathlib import Path
import struct
import sys
import zipfile
from PIL import Image, ImageDraw

SOURCE = Path(sys.argv[1])
TARGET = Path(__file__).resolve().parents[1] / "js" / "geo.js"


def features(layer, bounds):
    """必要なポリゴン・折れ線のみ。Shapeの座標列を直接読み込む。"""
    west, south, east, north = bounds
    name = "ne_10m_" + layer
    with zipfile.ZipFile(SOURCE / (name + ".zip")) as z:
        shp, dbf = (z.read(name + ext) for ext in (".shp", ".dbf"))
    count, start, length = struct.unpack_from("<IHH", dbf, 4)
    offset = 100
    for k in range(count):
        pos = offset + 8
        offset = pos + 2 * struct.unpack_from(">I", shp, pos - 4)[0]
        a, b, c, d, m, n = struct.unpack_from("<4dII", shp, pos + 4)
        if a > east or c < west or b > north or d < south:
            continue
        idx = struct.unpack_from("<%dI" % m, shp, pos + 44) + (n,)
        base = pos + 44 + 4 * m
        line = dbf[start+k*length+1:start+(k+1)*length]
        for j in range(m):
            points = list(struct.iter_unpack("<dd", shp[base+16*idx[j]:base+16*idx[j+1]]))
            if not points:
                continue
            lons, lats = zip(*points)
            if min(lons) <= east and max(lons) >= west and min(lats) <= north and max(lats) >= south:
                yield points, line


def topography():
    with (SOURCE / "etopo.csv").open() as f:
        assert next(f).strip() == 'latitude,longitude,altitude'
        next(f)
        heights = [int(line.rsplit(',', 1)[1]) for line in f]
    assert len(heights) == 941 * 701

    def lookup(lon, lat):
        return heights[round((lat - 15) * 20)*941 + round((lon - 100) * 20)]
    return lookup


# 国土交通省の河川一覧を参考に日本の主要河川の概略を補う。
JAPANESE = [
    # 北上川、阿武隈川、信濃川、松本盆地からの合流
    [(141.2,40), (141.06,39.6), (141.1,39.2), (141.3,38.9), (141.23,38.7), (141.42,38.57)],
    [(140.15,37.2), (140.4,37.4), (140.48,37.8), (140.65,37.89), (140.8,38.08), (140.95,38.05)],
    [(138.5,36.09), (138.44,36.29), (138.15,36.52), (138.2,36.78), (138.35,36.86),
     (138.6,36.99), (138.81,37.35), (138.82,37.63), (139.08,37.95)],
    [(137.8,36.2), (137.94,36.34), (138.06,36.59), (138.2,36.66)],
    # 天竜川、木曽川、淀川、加古川
    [(138.04,36.05), (137.95,35.78), (137.82,35.58), (137.8,35.31), (137.88,35.1),
     (137.79,34.95), (137.81,34.62)],
    [(137.72,35.88), (137.6,35.6), (137.48,35.48), (137.25,35.45), (137.02,35.39),
     (136.81,35.42), (136.72,35.24), (136.74,35.05), (136.7,34.98)],
    [(135.92,35.08), (135.91,34.95), (135.8,34.88), (135.67,34.88), (135.54,34.74), (135.39,34.67)],
    [(135.06,35.15), (134.94,34.98), (134.85,34.86), (134.81,34.72)],
    # 旭川、江の川、吉野川、筑後川、球磨川
    [(133.67,35.3), (133.75,35.05), (133.91,34.82), (133.95,34.57)],
    [(132.53,34.73), (132.83,34.81), (132.67,35.0), (132.47,34.97), (132.3,35.03)],
    [(133.31,33.8), (133.72,33.75), (133.83,34.03), (134.1,34.07), (134.62,34.09)],
    [(131.14,33.16), (130.93,33.33), (130.62,33.37), (130.47,33.29), (130.38,33.07)],
    [(130.97,32.23), (130.75,32.19), (130.61,32.3), (130.59,32.43), (130.5,32.49)]
]


def encode(data):
    return base64.b64encode(data).decode()


def basin(elev, japan):
    west, south, east, north = bounds = (127, 29, 143.5, 42.5) if japan else (100, 15, 147, 50)
    w, h = 124, 125 if japan else 110
    dx, dy = (east-west)/w, (north-south)/h
    # 海岸線は8倍の精度を保存。ゲームの地形は常に1マスごと。
    mask = Image.new("L", (w*8, h*8))
    draw = ImageDraw.Draw(mask)
    for ps, _ in features("land", bounds):
        if japan:
            a, b = min(x for x,y in ps), min(y for x,y in ps)
            if a < 127 or b > 41.2 or (a < 129 and b > 33.5) or (a < 131 and b > 34.8):
                continue
        draw.polygon([(round((x-west)/dx*8-.5), round((north-y)/dy*8-.5)) for x,y in ps], 255)
    for ps, db in features("lakes", bounds):
        if db.startswith(b'Lake'):
            draw.polygon([(round((x-west)/dx*8-.5), round((north-y)/dy*8-.5)) for x,y in ps], 0)
    shore = mask.resize((w,h), Image.Resampling.BOX)
    # フィルタで小島が消失する場合に備えて一部を保持する
    islands = [(129.3,34.3), (128.75,32.7), (129.7,33.8), (133.3,36.25), (138.36,38.04),
               (130.5,30.36), (130.96,30.6), (134.86,34.4)]
    if not japan:
        islands += [(127.75,26.38), (127.99,26.6), (124.2,24.45), (125.3,24.78),
                    (129.46,28.3), (128.98,27.8), (126.55,33.35), (119.58,23.58)]
    land = [v >= 116 for v in shore.getdata()]
    for x, y in islands:
        land[int((north-y)/dy)*w+int((x-west)/dx)] = True
    river_mask = Image.new("L", mask.size)
    stream = ImageDraw.Draw(river_mask)
    rivers = []
    for points, db in [*features('rivers_lake_centerlines', bounds), *((p,None) for p in JAPANESE)]:
        rank = int(db[26:28]) if db else 7
        if db and (rank > 8 or (japan and min(x for x,y in points)<135) or b'Canal' in db[:48]):
            continue
        # 扱う領域だけを残し、画素未満の折れ点は間引く
        prev, path = None, []
        for lon,lat in points:
            x,y = round((lon-west)/dx*32), round((north-lat)/dy*32)
            if not -32 <= x <= w*32+32 or not -32 <= y <= h*32+32:
                if len(path) >= 4:
                    rivers.append([rank,path])
                prev, path = None, []
                continue
            if prev and math.dist(prev,(x,y)) < 3:
                continue
            if prev:
                stream.line([(int(prev[0]/4),int(prev[1]/4)), (int(x/4),int(y/4))], 255)
            path += [x,y]
            prev = (x,y)
        if len(path) >= 4:
            rivers.append([rank,path])
    streams = river_mask.resize((w,h), Image.Resampling.BOX)
    # 見た目の起伏にタイルの2倍の密度を残す
    alt = [elev(west+(x+.5)*dx/2, north-(y+.5)*dy/2) for y in range(2*h) for x in range(2*w)]
    codes, sub = '', bytearray()
    for i in range(w*h):
        x, y = i%w, i//w
        z = [max(0, alt[(y*2+v)*2*w+x*2+u]) for u in range(2) for v in range(2)]
        mean, span = sum(z)/4, max(z)-min(z)
        # 平坦な高原や草原を山岳扱いにしない
        if not land[i]:
            t = '.'
        elif any(0<=u<w and 0<=v<h and not land[v*w+u] for u,v in ((x,y-1),(x,y+1),(x-1,y),(x+1,y))):
            t = 'c'
        elif streams.getpixel((x,y)) > 7:
            t = 'r'
        elif (mean > 680 and span > 290) or mean > 2150 or span > 800:
            t = 'm'
        elif (mean > 230 and span > 85) or span > 240:
            t = 'f'
        else:
            t = 'p'
        codes += t
        if t != '.':
            sub.extend(min(255, round(math.sqrt(s)*3)) for s in z)
    # 部分的に陸地がある岸辺のみを列挙
    cuts = bytearray()
    for j in range(h):
        for i in range(w):
            q = shore.getpixel((i,j))
            if 0 < q < 255:
                cuts.extend((i,j))
                cuts.extend(mask.crop((i*8,j*8,i*8+8,j*8+8)).convert("1").tobytes())
    print('日本' if japan else '東アジア', Counter(codes))
    return dict(w=w,h=h,west=west,north=north,dx=dx,dy=dy,rows=[codes[i:i+w] for i in range(0,len(codes),w)],
                relief=encode(sub),shore=encode(cuts),rivers=rivers)


if __name__ == "__main__":
    altitude = topography()
    tpl = Path(__file__).with_name("geo.template").read_text(encoding="utf8")
    data = [basin(altitude, True),basin(altitude,False)]
    TARGET.write_text(tpl.replace("/*地形*/",json.dumps(data,separators=(',',':')).replace('","','",\n"')),encoding='utf8')
