"""地形の再生成用。実行時には不要。公開標高データと河川・海岸線を第1引数の一時フォルダへ取得する。"""
from concurrent.futures import ThreadPoolExecutor
import urllib.request as req, pathlib, time, math, sys
base = pathlib.Path(sys.argv[1])
base.mkdir(exist_ok=True)
for name in ['land','lakes','rivers_lake_centerlines']:
    source = f'https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_{name}.zip'
    if not (base/f'{name}.zip').exists():
        req.urlretrieve(source,base/f'{name}.zip')
def tile(z,x,y):
    path = base/f'{z}_{x}_{y}.png'
    if path.exists(): return
    for attempt in range(3):
        try:
            data = req.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=25).read()
            assert data[:4] == b'\x89PNG'
            path.write_bytes(data)
            return
        except Exception as e:
            time.sleep(2)
            if attempt == 2: print(z,x,y,e,flush=True)
def tiles(z,a,b,c,d):
    def xy(lon,lat):
        return int((lon/360+0.5)*(2**z)),int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)*(2**(z-1)))
    x1,y1=xy(a,b)
    x2,y2=xy(c,d)
    return [(z,x,y) for x in range(x1,x2+1) for y in range(y1,y2+1)]
with ThreadPoolExecutor(max_workers=5) as workers:
    tasks=tiles(7,127,42,144,29)+tiles(6,93,52,150,1)
    print('tiles',len(tasks),flush=True)
    list(workers.map(lambda p:tile(*p),tasks))
