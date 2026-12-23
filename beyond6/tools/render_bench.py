"""v1.2.0 と手元の通常描画を比較する。製品の保存領域や実際のブラウザは使わない。

python tools/render_bench.py [--shots 画像出力先] [--rounds 3]
画像は固定時計で比較。計測用には別のページを開き、実時計で測る。
"""
import argparse
import json
import re
import statistics
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

from restart import KEY, PATHS, ROOT, VISITS, gold


BASE = '99f8af0'
SIZES = [(1366, 768, 1), (1920, 1080, 1.25), (390, 844, 3), (412, 915, 2.625), (844, 390, 3)]


def original(folder):
    def copy(name):
        data = subprocess.check_output(['git', 'show', f'{BASE}:beyond6/{name}'], cwd=ROOT)
        (folder / name).write_bytes(data)
        return data

    index = copy('index.html').decode()
    assert 'data-version="1.2.0"' in index
    for name in re.findall(r'(?:src|href)="([\w.-]+\.(?:js|css))"', index):
        copy(name)
    return folder


def create(browser, folder, size, errors, script):
    w, h, d = size
    mobile = min(w, h) < 500
    p = browser.new_page(viewport=dict(width=w, height=h), device_scale_factor=d,
                         is_mobile=mobile, has_touch=mobile)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    p.add_init_script(script)
    p.goto((folder / 'index.html').as_uri())
    return p


def images(browser, folder, size, shots, label):
    # Playwright の時計の起点はナビゲーションの度に数msずれるため、絵の時刻を明示する。
    errors = []
    p = create(browser, folder, size, errors, """(() => {
      let t=0,id=0,seed=1;
      const callbacks=new Map();
      performance.now=()=>t;
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      window.requestAnimationFrame=cb=>{callbacks.set(++id,cb);return id};
      window.cancelAnimationFrame=n=>callbacks.delete(n);
      window.frameAt=dt=>{
        t+=dt;
        const batch=[...callbacks.values()];
        callbacks.clear();
        for(const cb of batch)cb(t);
      };
    })()""")
    p.add_style_tag(content='.version{visibility:hidden}*,*::before,*::after{animation:none!important;transition:none!important}')
    result = {}

    def capture(stage, elapsed):
        p.evaluate('dt=>frameAt(dt)', elapsed)
        data = p.screenshot(animations='disabled', scale='device')
        if shots:
            (shots / f'{size[0]}-{label}-{stage}.png').write_bytes(data)
        result[stage] = data

    def click(cmd):
        p.evaluate('cmd=>document.querySelector("button[data-cmd="+cmd+"]").click()', cmd)

    capture('title', 96)
    click('begin')
    capture('prologue', 1650)
    click('first')
    capture('board', 96)
    p.keyboard.press('1')
    capture('forecast', 96)
    p.keyboard.press('ArrowRight')
    capture('shadow', 192)
    capture('spear', 400)
    p.keyboard.press('Space')
    assert p.locator('#dialog.win').is_visible()
    capture('win', 1100)
    click('map')
    capture('map', 96)
    assert not errors, errors
    p.close()
    return result


def metrics(cdp):
    return {i['name']: i['value'] for i in cdp.send('Performance.getMetrics')['metrics']}


def sample(cdp):
    # 計測のための参照は毎回解放。接続中・未接続の両方の Canvas を含む。
    # DOM更新直後は前のフレームで参照した Canvas が合成待ちの場合がある。
    cdp.send('Runtime.evaluate', dict(
        expression='new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))',
        awaitPromise=True))
    cdp.send('HeapProfiler.collectGarbage')
    counts = cdp.send('Memory.getDOMCounters')
    heap = metrics(cdp)['JSHeapUsedSize']
    group = 'canvases'
    try:
        proto = cdp.send('Runtime.evaluate', dict(expression='HTMLCanvasElement.prototype', objectGroup=group))
        objects = cdp.send('Runtime.queryObjects', dict(prototypeObjectId=proto['result']['objectId'], objectGroup=group))
        live = cdp.send('Runtime.callFunctionOn', dict(objectId=objects['objects']['objectId'],
            functionDeclaration='function(){return [this.length,this.reduce((s,x)=>s+x.width*x.height,0)]}',
            returnByValue=True))['result']['value']
    finally:
        cdp.send('Runtime.releaseObjectGroup', dict(objectGroup=group))
    print(f"Canvas {live[0]} ({live[1]/1e6:.2f}Mpx) | listeners {counts['jsEventListeners']} | "
          f"nodes {counts['nodes']} | JS {heap/1048576:.2f}MiB", flush=True)
    return live[0], counts['jsEventListeners']


def measure(browser, folder, size, rounds, frames):
    errors = []
    save = dict(id='X43', activeRevision=1, record={i: gold(i) for i in PATHS}, archive={},
                migrated=False, unlocked=list(PATHS), path=[], started=True, ended=False,
                sound=False, fast=False, ending=True, honors=dict(clear=[30], gold=[30]))
    p = create(browser, folder, size, errors,
        f"localStorage.setItem('{KEY}',JSON.stringify({json.dumps(save)}));" +
        ''.join(f"localStorage.setItem('onePromptWorlds.beyond6.welcome.{i}','{'111' if i=='N24' else '1'}');"
                for i in VISITS))
    cdp = p.context.new_cdp_session(p)
    cdp.send('Performance.enable')
    p.evaluate("""() => {
      window.cmd=name=>[...document.querySelectorAll('[data-cmd="'+name+'"]')].find(el=>el.offsetWidth).click();
      window.press=key=>document.dispatchEvent(new KeyboardEvent('keydown',{key}));
      window.paint=()=>new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('描画待ちが10秒を超えた')),10000);
        window.nextPaint=()=>{clearTimeout(timer);resolve()};
      });
      const draw=Art.draw;
      window.times=[];
      window.probes=[];
      if(window.Surfaces?.inspect){
        const inspect=Surfaces.inspect;
        Surfaces.inspect=(...args)=>{
          const start=performance.now(),missing=inspect(...args);
          if(probes)probes.push([performance.now()-start,missing]);
          return missing
        }
      }
      Art.draw=function(...args) {
        const start=performance.now(),result=draw.apply(this,args);
        if(times)times.push([start,performance.now()-start]);
        if(nextPaint){nextPaint();window.nextPaint=null}
        return result;
      };
      window.nextPaint=null;
      cmd('begin');
    }""")
    p.wait_for_function('times.length>=12')
    before = metrics(cdp)
    # 実際の描画間隔と、Art.draw の呼び出しに要した時間を分ける。
    times, probes = p.evaluate("""async n=>{
        times.length=probes.length=0;
        while(times.length<n)await paint();
        const result=[times,probes];window.times=window.probes=null;return result
    }""", frames)
    cpu = (metrics(cdp)['TaskDuration']-before['TaskDuration'])*1000/len(times)
    interval = [b[0]-a[0] for a, b in zip(times, times[1:])]
    print(f"{size} {len(times)} frames: median frame {statistics.median(interval):.2f}ms, "
          f"draw {statistics.median(t[1] for t in times):.2f}ms, task/frame {cpu:.2f}ms", flush=True)
    if probes:
        print('定点検査(ms)', [round(t, 2) for t, _ in probes], flush=True)
        assert not any(missing for _, missing in probes), probes
    samples, tiles = [], []
    for lap in range(rounds):
        # 4章とも訪れ、初手の演出を描いてから戻す。毎回同じ最終面でGC後の数を比べる。
        rgb = p.evaluate("""async ([paths,first])=>{
          const data=()=>JSON.parse(localStorage.getItem('onePromptWorlds.beyond6.v3'));
          // 1周目のみ、最初の転写元から盤面の内側だけを5×5に縮小。
          // 本体やキャッシュに対して getImageData は発行しない。
          const pixels=[];
          async function firstFrame(){
            const ctx=document.querySelector('#board').getContext('2d');
            const chip=document.createElement('canvas');
            chip.width=chip.height=5;
            const small=chip.getContext('2d'),draw=ctx.drawImage;
            let copied=false;
            ctx.drawImage=function(src,...args){
              if(!copied&&src.width===1320&&src.height===1320){
                small.drawImage(src,50,50,1220,1220,0,0,5,5);
                copied=true
              }
              return draw.call(this,src,...args)
            };
            try{await paint()}finally{delete ctx.drawImage}
            pixels.push([...small.getImageData(0,0,5,5).data])
          }
          cmd('menu');cmd('map');cmd('album');cmd('read-all');
          for(const id of Object.keys(Tales.pages)){
            if(document.querySelector('#dialog').dataset.story!==id)throw Error('絵本 '+id);
            if(Tales.pages[id].time)cmd('finish-page');
            cmd('story-next')
          }
          cmd('close');cmd('close');cmd('close');
          for(const [i,l] of Floors.entries()){
            cmd('menu');cmd('map');cmd('chapter-'+l.chapter);cmd('floor-'+i);
            if(first)await firstFrame();else await paint();
            const [owner,d]=paths[l.id];
            if(owner!=='0')press(owner);
            press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','ArrowUp'][d]);
            await paint();
            if(data().id!==l.id||data().path.length!==1)throw Error('入力 '+l.id);
            press('z');
            if(data().path.length)throw Error('一手戻す '+l.id);
            press('r');
            await paint();
          }
          return pixels
        }""", [PATHS, lap == 0])
        if lap == 0:
            assert len(rgb) == 30
            for i, row in enumerate(rgb, 1):
                for j in range(25):
                    r, g, b, a = row[4*j:4*j+4]
                    assert a == 255 and r+g+b >= 90, (i, j, r, g, b, a)
            tiles = rgb
        samples.append(sample(cdp))
    assert not errors, errors
    p.close()
    if samples:
        # 旧版は離れた地図などの保持数が揺れる。作業版は同じ終点で増えないことも検査。
        assert all(listeners == samples[0][1] for _, listeners in samples), samples
        if folder == ROOT:
            assert all(count <= samples[0][0] for count, _ in samples), samples
    return tiles


def main():
    options = argparse.ArgumentParser(description=__doc__)
    options.add_argument('--shots', type=Path)
    options.add_argument('--rounds', type=int, default=3)
    options.add_argument('--frames', type=int, default=120)
    options.add_argument('--only', choices=['images', 'measure'])
    args = options.parse_args()
    if args.rounds < 0 or args.frames < 2:
        options.error('周回は0以上、描画数は2以上を指定してください')
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        old = original(Path(tmp))
        browser = pw.chromium.launch()
        print('Chromium', browser.version, flush=True)
        if args.only != 'measure':
            for size in SIZES:
                a = images(browser, old, size, args.shots, 'before')
                b = images(browser, ROOT, size, args.shots, 'after')
                changed = [name for name in a if a[name] != b[name]]
                print(size, 'PNG', len(a), '差分', changed, flush=True)
                assert not changed, (size, changed)
        if args.only != 'images':
            for size in (SIZES[0], SIZES[2]):
                for label, folder in [('v1.2.0', old), ('作業版', ROOT)]:
                    print(label, flush=True)
                    tiles = measure(browser, folder, size, args.rounds, args.frames)
                    if folder == old:
                        baseline = tiles
                    elif args.rounds:
                        assert tiles == baseline, size
                        print('全30面 × 25マスの転写元サンプルが一致', flush=True)
        browser.close()


if __name__ == '__main__':
    main()
