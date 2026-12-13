"""地形描画用の原版を地理データから生成。ブラウザでは不要。使い方は GEOGRAPHY.md を参照。"""
import sys, pathlib, math, random, io, base64
import shapefile
import numpy as np
import scipy.ndimage as ndi
from PIL import Image, ImageDraw, ImageFilter

source = pathlib.Path(sys.argv[1])
root = pathlib.Path(__file__).resolve().parent.parent
chapter = int(sys.argv[2])
if chapter == 1:
    left, top, right, bottom, scale, zoom, name = 127, 42, 144, 29, 3, 7, 'japan'
else:
    left, top, right, bottom, scale, zoom, name = 93, 52, 150, 1, 0.75, 6, 'asia'
W = int((right - left)*80*scale)
H = int((top - bottom)*100*scale)
random.seed(1510)
rng = np.random.default_rng(1582)
I = Image.new
draw = ImageDraw.Draw
X = np.arange(W, dtype='f')[None,:]
Y = np.arange(H, dtype='f')[:,None]
landfile = source / f'{name}-land.png'
f32 = np.float32
def unit(x):
    return x.clip(0,1)
def step(low, high, x):
    t = unit((x-low)/(high-low))
    return t*t*(3-2*t)
def gray(x):
    return Image.fromarray((unit(x)*255).astype('uint8'))
def coord(lon, lat):
    return int((lon-left)*80*scale), int((top-lat)*100*scale)
def noise(dx, dy=None):
    dy=dy or dx
    values = rng.normal(0,1,(int(H/dy)+1,int(W/dx)+1)).astype('f')
    return np.asarray(Image.fromarray(values).resize((W,H),Image.Resampling.BICUBIC))
def blur(x, size):
    return ndi.gaussian_filter(x, size, truncate=2)
def sat(x):
    return x.clip(0,255).astype('uint8')
def mix(a,b,t):
    return a*(1-t)+b*t
def composite_rgb(r,g,b):
    return Image.merge('RGB',[Image.fromarray(sat(c)) for c in [r,g,b]])
def parts(layer):
    with shapefile.Reader(str(source/(layer+'.zip'))) as reader:
        for feature in reader.iterShapeRecords(bbox=(left,bottom,right,top)):
            shp = feature.shape
            for a,b in zip(shp.parts,list(shp.parts[1:])+[len(shp.points)]):
                pts = shp.points[a:b]
                if not pts: continue
                lx,ly = zip(*pts)
                if max(lx)<left or min(lx)>right or max(ly)<bottom or min(ly)>top: continue
                if chapter==1 and (min(lx)<128.4 or max(ly)>42 or (max(ly)>34.73 and min(lx)<130) or (min(ly)>36.7 and max(lx)<132) or (min(ly)>41.3)): continue
                yield feature.record,[coord(x,y) for x,y in pts]
def make_mask():
    land = I('1',(W,H))
    d = draw(land)
    for _,pts in parts('land'):
        d.polygon(pts,1)
    for row,pts in parts('lakes'):
        if row[0]=='Lake': d.polygon(pts,0)
    land.save(landfile,optimize=True)
    # 1ビットのパレット画像として透明色を指定する
    palette=land.convert('L').point(lambda c:c//255).convert('P')
    palette.putpalette([0,0,0,255,255,255])
    encoded=io.BytesIO()
    palette.save(encoded,format='PNG',transparency=0,bits=1,optimize=True)
    script=root/'terrain.js'
    lines=script.read_text('utf-8').splitlines()
    lines[lines.index('  const masks = [')+chapter]='    "'+base64.b64encode(encoded.getvalue()).decode()+'"'+(',' if chapter==1 else '')
    script.write_text('\n'.join(lines)+'\n',encoding='utf-8')
    return np.asarray(land.convert('L'))>0
def elevation():
    # 緯度経度から Web メルカトル標高タイル上の点を逆算する
    tilex = (0.5+(left+X/(80*scale))/360) * 2**zoom
    tiley = (1-np.arcsinh(np.tan(np.radians(top-Y/(100*scale))))/np.pi)*2**(zoom-1)
    x0,y0=int(tilex.min()),int(tiley.min())
    x1,y1=int(tilex.max()),int(tiley.max())
    raw = np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),'f')
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            channels = np.asarray(Image.open(source/f'{zoom}_{x}_{y}.png'),dtype='f')
            data = channels[:,:,0]*256+channels[:,:,1]+channels[:,:,2]/256-32768
            raw[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=data
    return ndi.map_coordinates(raw,np.array(np.broadcast_arrays((tiley-y0)*256-.5,(tilex-x0)*256-.5)),order=3)
def dist(land):
    dist = ndi.distance_transform_edt(~land).astype('f')
    dist -= ndi.distance_transform_edt(land).astype('f')
    return dist
def edge_mask():
    d = np.minimum(np.minimum(X,W-X),np.minimum(Y,H-Y))
    fray = noise(85,28)*12+noise(25)*8
    return step(0,1,d/(130 if chapter==1 else 225)+fray*unit(d/60)/180)

def sea(elev,dist):
    print('海面',flush=True)
    depth = np.maximum(-elev,0)
    deep = unit(depth/6000)
    stirred = noise(60,14)*0.45 + noise(12,4)*0.25 + noise(180,80)
    depthTone = unit(1-np.exp(-dist.clip(0)/170))
    if chapter==2: depthTone = unit(depthTone*0.5+deep**.45*.5)
    else: depthTone = unit(depthTone*.7+deep**.6*.3)
    d = np.maximum(0,dist+noise(12)*1.5+noise(30)*3)
    foam = np.exp(-np.maximum(0,dist-1)*.44)
    # 近岸の白波、浅瀬の砂に透ける水、湾の奥のゆるい波紋
    turquoise = np.exp(-d/28)
    reef = np.exp(-d/74)
    silt = np.exp(-dist.clip(0)/9)
    rough = noise(4,1.1)*1.4+noise(11,2.6)*1.6
    ripples = np.maximum(0,np.cos(blur(dist,3)*.36+stirred*.85+rough*.06)-.78)*np.exp(-d/43)*170
    ripples += noise(10,1.55)*1.5
    shade = stirred*3.3 + rough + ripples
    gloss = step(1.7,2.9,noise(7,1.3)+stirred*.3)*32
    shade += gloss
    r = 28 - 12*depthTone + reef*6 + turquoise*24 + silt*49 + shade*.68
    g = 101 - 36*depthTone + reef*23 + turquoise*46 + silt*20 + shade
    b = 122 - 24*depthTone + reef*16 + turquoise*27 + silt*7 + shade
    sea = composite_rgb(mix(r,239,foam*.84),mix(g,247,foam*.84),mix(b,211,foam*.84))
    # 刷毛で掃いたような白い小波
    d=draw(sea,'RGBA')
    for i in range(int(W*H/680)):
        x=random.randrange(W)
        y=random.randrange(H)
        h=dist[y,x]
        if h<4: continue
        a=random.randint(15,72)
        w=random.randint(3,16)
        if random.random()<.5:
            d.line([(x,y),(x+w//3,y-1),(x+w,y)],fill=(193,235,220,a))
            if random.random()<.3: d.line([(x+w/3,y+2),(x+w+4,y+2)],fill=(200,230,226,a//2))
        else:
            d.line([(x,y),(x+w,y)],fill=(172,220,223,a))
    return sea
def mountain_colors(elev):
    print('尾根と谷',flush=True)
    h = np.maximum(elev,0)
    # 近景の森、小丘、中景の尾根、遠景の山塊を重ねる
    narrow = blur(h,1.3)
    medium = blur(h,4)
    wide = blur(h,11)
    def sun(z,amount,k):
        zy,zx=np.gradient(z)
        slope = np.sqrt(zy**2+zx**2)/amount
        return (((zx*.82+zy*.58)/amount+.88)/np.sqrt(1+slope**2)-.68)*k
    if chapter==1:
        light = sun(narrow,48,42)+sun(medium,36,35)+sun(wide,25,43)
        terrain = h*.38+medium*.34+wide*.28
        ridge = (h-1.35*medium+.35*wide)/190
    else:
        light = sun(narrow,80,50)+sun(medium,61,41)+sun(wide,43,36)
        terrain = h*.46+medium*.54
        ridge = (h-1.25*medium+.25*wide)/285
    light += ridge.clip(-1.35,1.5)*18
    # 山塊の東側に落ちる影
    cast = np.zeros_like(h)
    for k in [3,7,12,19,30,50]:
        cast=np.maximum(cast, np.roll(narrow,(int(k*.61),int(k*.82)),axis=(0,1))-narrow-k*(25 if chapter==1 else 50))
    light -= unit(cast/540)*32
    brush = noise(24,19)*.8+noise(9)*.5+noise(4)*.27
    grain = noise(1)*3.3 + noise(4)*2.9 + noise(12)*3.2
    light = (light + brush*6 + grain).clip(-91,109)
    table = np.array([
        [0,171,178,94],[60,144,171,78],[150,105,151,79],[360,66,126,84],[640,47,108,82],
        [940,59,111,95],[1330,91,126,107],[1650,122,145,127],[1900,152,159,140],
        [2300,205,214,190],[2600,249,244,222],[3100,249,253,237]
    ],'f')
    if chapter==1:
        level = terrain+brush*42+unit((terrain-900)/1000)*brush*120+ridge*47
    else:
        level = terrain+brush*65 +ridge*89
    # 草原と砂地、北方の寒冷地、南方の常緑樹林
    lat = top-Y/(scale*100)
    lon = left+X/(scale*80)
    if chapter==2:
        arid = step(127,99,lon+brush*.45)*step(33,44,lat+brush*.4)*step(53,46,lat+brush*.3)
        arid = np.sqrt(arid)
        south = step(31,12,lat)*unit(1-arid)*step(1000,0,terrain)
        subalpine = step(123,101,lon)
        level = mix(level, level*.56,subalpine)
    light += unit((terrain-1380)/500)*unit(ridge)*21
    channels = []
    for c in range(3):
        channel = np.interp(level,table[:,0],table[:,c+1]).astype('f')
        if chapter==2:
            channel = mix(channel,[191,158,94][c]+brush*7,arid)
            channel -= south*[54,2,7][c]
        channel += np.where(light>0,light*[1.12,.97,.69][c],light*[.76,.83,.42][c])
        channel += step(0,1,unit(ridge))*[13,10,5][c]
        channels.append(Image.fromarray(sat(channel)))
    return Image.merge('RGB',channels),terrain
def plant(paint,terrain,distance):
    print('水田と林',flush=True)
    # 河岸・盆地・平野だけに、不揃いな小区画の田畑をまとまりで置く。
    rng2 = random.Random(1582)
    r=rng2.random
    d=draw(paint,'RGBA')
    for i in range(W*H//(190 if chapter==1 else 245)):
        x=10+int(r()*(W-20))
        y=10+int(r()*(H-20))
        if distance[y,x]>-6 or terrain[y,x]>90+r()*65: continue
        if chapter==2 and y<550: continue
        angle = (r()-.5)*1.17
        ca,sa=math.cos(angle),math.sin(angle)
        def point(a,b):
            return (round(x+a*ca-b*sa),round(y+a*sa+b*ca))
        side = rng2.randint(6,13) if chapter==1 else rng2.randint(5,11)
        for j in range(0,rng2.randint(2,4)):
            offs = -side/2+r()*side*.32
            height = side*rng2.uniform(.63,.92)
            y0 = (j-1.5)*height
            for k in range(rng2.randint(1,3)):
                width = side*(1.1+r()*.85)
                c=point(offs+width*.5,y0+height*.5)
                offs+=width
                if not (0<=c[0]<W and 0<=c[1]<H) or distance[c[1],c[0]]>-4 or terrain[c[1],c[0]]>150:continue
                poly=[point(offs-width,y0),point(offs,y0),point(offs,y0+height),point(offs-width,y0+height)]
                base=rng2.choice([(219,200,114),(195,183,87),(230,189,96),(184,202,103),(138,165,81),(139,180,99),(128,151,91),(123,155,119)])
                d.polygon(poly,fill=base+(rng2.randint(75,137),))
                d.line([poly[0],poly[1],poly[2]],fill=(63,96,61,83))
                d.line([poly[2],poly[3],poly[0]],fill=(246,226,150,105))
                for row in range(2,int(height)-1,3):
                    d.line([point(offs-width+1,y0+row),point(offs-1,y0+row)],fill=(251,225,139,52))
    # 曲線状の森の輪郭。高い尾根から平野へ、場所に応じて樹冠の色と形も変わる。
    trees = noise(55,34)*.74+noise(22,18)*.67+noise(7)*.38
    trees += step(60,420,terrain)*.6
    trees -= step(780,1450,terrain)*1.35
    if chapter==2:
        trees -= unit((1000-Y)/300)*unit((1800-X)/500)*3
        trees += unit((Y-1930)/850)*.6
    def crown(size,needle,palette):
        # 俯瞰時・回転時にも木に見えるように、真上から見た段状の葉を描く。
        canvas=I('RGBA',(size*2,size*2))
        shade=I('RGBA',canvas.size)
        soil=draw(shade)
        s=size
        u=s//2
        soil.ellipse((u+2,u+1,u+s+3,u+s+2),fill=(17,48,34,140))
        shade = shade.filter(ImageFilter.GaussianBlur(1.15))
        g=draw(canvas)
        for layer in range(3):
            radius=s*(.51-layer*.13)
            x,y=s-layer*s*.076,s-layer*s*.058
            n=14 if needle else 10
            path=[]
            for j in range(n):
                angle = math.pi*2*j/n
                length=radius*rng2.uniform(.8,1.15)*(1 if j%2 or not needle else .6)
                path.append((x+math.cos(angle)*length,y+math.sin(angle)*length))
            g.polygon(path,fill=palette[layer]+(229,))
            if not needle:
                for j,(a,b) in enumerate(path):
                    if j%2==0:
                        g.ellipse((a-radius*.24,b-radius*.24,a+radius*.24,b+radius*.24),fill=palette[layer]+(230,))
        g.ellipse((s-s*.30,s-s*.24,s-s*.10,s-s*.07),fill=palette[3]+(220,))
        return Image.alpha_composite(shade,canvas)
    palettes=[
        [(24,72,54),(46,111,75),(72,144,85),(154,178,100)],
        [(18,63,49),(39,101,65),(62,123,69),(116,159,82)],
        [(25,73,49),(59,116,59),(95,148,71),(171,189,80)],
        [(47,92,52),(82,135,71),(127,163,72),(205,201,101)],
        [(20,65,62),(40,101,81),(55,130,91),(106,168,104)]
    ]
    pine=[[crown(s,True,palettes[i]) for s in range(5,16)] for i in (0,1,4)]
    oak=[[crown(s,False,palettes[i]) for s in range(5,16)] for i in (1,2,3,4)]
    shadow=blur(unit(trees-.68)*step(-3,-12,distance),2)
    paint.paste((23,72,47),(0,0,W,H),gray(shadow*.43))
    # 樹冠を北西から南東へ重ねる
    step_size=5 if chapter==1 else 4
    for y0 in range(5,H-5,step_size):
        for x0 in range(5,W-5,step_size):
            x=x0+int(r()*step_size)
            y=y0+int(r()*step_size)
            if distance[y,x]>-4 or trees[y,x]<.66+r()*1.01: continue
            height=terrain[y,x]
            if height>1390:continue
            evergreen=height>r()*790
            size = rng2.randint(7,14) if chapter==1 else rng2.randint(5,11)
            if evergreen:
                sprite = rng2.choice(pine)[size-5]
            else:
                sprite = rng2.choice(oak)[size-5]
            paint.paste(sprite,(x-size,y-size),sprite)
def riverbeds(paint):
    print('河川',flush=True)
    # 日本では縮尺に合わせ、河口・合流点をつなぎ流路を模式化。
    # 利根川は東遷前に向いていた江戸湾側へ。厳密な中世の地形復元ではない。
    japan=[
      [(139.03,36.84),(139.01,36.58),(139.03,36.40),(139.20,36.28),(139.52,36.15),(139.75,35.90),(139.83,35.62)],
      [(138.72,36.04),(138.45,36.29),(138.26,36.42),(138.12,36.51),(138.17,36.62),(138.36,36.92),(138.57,37.04),(138.69,37.20),(138.82,37.34),(138.84,37.58),(139.07,37.96)],
      [(135.89,34.99),(135.91,34.90),(135.75,34.90),(135.67,34.88),(135.52,34.73),(135.38,34.66)],
      [(135.2,35.34),(135.48,35.25),(135.53,35.00),(135.68,34.94),(135.67,34.88)],
      [(137.89,36.01),(137.7,35.84),(137.57,35.57),(137.27,35.47),(137.03,35.43),(136.88,35.35),(136.73,35.28),(136.69,35.16),(136.72,35.00)],
      [(136.96,35.93),(136.90,35.70),(136.91,35.51),(136.76,35.41),(136.66,35.21),(136.68,35.02)],
      [(138.05,36.05),(137.88,35.85),(137.84,35.52),(137.86,35.24),(137.81,35.04),(137.78,34.66)],
      [(138.35,35.88),(138.53,35.64),(138.47,35.47),(138.45,35.26),(138.62,35.11)],
      [(137.36,36.17),(137.22,36.33),(137.27,36.61),(137.22,36.77)],
      [(136.77,35.85),(136.47,35.97),(136.2,36.11),(136.13,36.25)],
      [(136.10,34.33),(135.76,34.35),(135.40,34.28),(135.11,34.23)],
      [(133.92,35.33),(133.78,35.06),(133.87,34.79),(133.98,34.58)],
      [(132.45,34.70),(132.70,34.60),(132.87,34.82),(132.84,34.97),(132.61,34.97),(132.49,35.02),(132.19,35.04)],
      [(133.31,33.8),(133.58,33.76),(133.77,33.79),(133.81,34.01),(134.13,34.05),(134.54,34.09),(134.66,34.09)],
      [(131.18,33.11),(130.94,33.30),(130.55,33.32),(130.33,33.12)],
      [(140.52,39.04),(140.56,39.43),(140.42,39.50),(140.22,39.63),(140.04,39.67)],
      [(141.19,39.97),(141.12,39.57),(141.1,39.09),(141.20,38.84),(141.22,38.57),(141.31,38.40)],
      [(140.21,37.18),(140.43,37.49),(140.52,37.83),(140.79,38.04),(140.96,38.06)],
      [(139.83,37.22),(139.87,37.52),(139.59,37.64),(139.32,37.66),(139.13,37.96)]
    ]
    def meander(a,b):
        dx,dy=b[0]-a[0],b[1]-a[1]
        if dx*dx+dy*dy<49: return [a]
        q=random.uniform(-.11,.11)
        mid=(int(a[0]+dx/2+q*dy),int(a[1]+dy/2-q*dx))
        return meander(a,mid)+meander(mid,b)
    paths=[]
    for row,pts in parts('rivers_lake_centerlines'):
        if row[3]=='Tone' or row[2] not in ('River','Lake Centerline'):continue
        if chapter==1 and row[3]!='Mogami':continue
        width=3 if chapter==1 else max(1,5-row[1]//2)
        if row[3]=='Huang' and min(pts)[0]>coord(114.80,35)[0]:
            # 黄河下流を明代の南流する河道へ寄せる
            junctions=[pts[0]]+[coord(*q) for q in [
                (115.04,34.86),(115.37,34.57),(115.82,34.48),(116.39,34.40),
                (116.91,34.31),(117.20,34.29),(117.90,34.29),(118.23,33.96),
                (118.62,33.88),(119.00,33.62),(119.41,33.64),(119.85,33.87),
                (120.45,34.17)
            ]]
            pts=[]
            for a,b in zip(junctions,junctions[1:]):pts.extend(meander(a,b))
        paths.append((pts,width,False))
    for coords in japan:
        points = [coord(*pt) for pt in coords]
        pts=[]
        for a,b in zip(points,points[1:]):
            pts.extend(meander(a,b))
        pts.append(points[-1])
        paths.append((pts,3 if chapter==1 else 1,True))
    banks=draw(paint,'RGBA')
    for extra,rgb in [(3,(247,224,159,79)),(1,(33,100,90,178)),(0,(61,156,166,233)),(-2,(132,207,188,198))]:
        for pts,w,taper in paths:
            lw=w+extra
            if lw<1:continue
            if taper and chapter==1:
                n=max(2,len(pts)//4)
                if lw>2: banks.line(pts[:n+1],fill=rgb,width=lw-2,joint='curve')
                if lw>1: banks.line(pts[n:2*n+1],fill=rgb,width=lw-1,joint='curve')
                pts=pts[2*n:]
            banks.line(pts,fill=rgb,width=lw,joint='curve')
def bake():
    print('海岸線',flush=True)
    land=make_mask()
    if chapter==1:
        assert land[2040,2300] and not land[20,20]
    dem=elevation()
    distance=dist(land)
    landcolors,terrain=mountain_colors(dem)
    water=sea(dem,distance)
    plant(landcolors,terrain,distance)
    riverbeds(landcolors)
    # 明るい浜と海岸段丘
    edge = blur(distance,.72)
    sand = step(-4.5,-1,edge)
    landcolors.paste((228,197,124),(0,0,W,H),gray(sand*.88))
    landcolors.paste((255,239,173),(0,0,W,H),gray(step(-2.5,0,edge)))
    print('出力',flush=True)
    mask = gray(step(0.9,-0.9,edge))
    water.paste(landcolors,(0,0),mask)
    water = Image.composite(water,I('RGB',(W,H),'#113b55'),gray(edge_mask()))
    water.save(root/f'terrain-{name}.webp',quality=89,method=5)
    water.resize((1360,int(H*1360/W))).save(source/f'{name}-test.png')
if __name__=='__main__':
    bake()
