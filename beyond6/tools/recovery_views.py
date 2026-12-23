"""表示中の挿絵・地図・手引き等を意図的に消す。障害注入は検査用のChromiumだけ。

reset＋疑似イベントと、イベントや描画設定の変化を伴わない全消去を分けて検査。
時計とタブの非表示は模擬し、サイズ変更・再読み込みにはブラウザの実処理を使う。
"""
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
PRINT = '.story .print canvas'

# キャッシュの変数名を参照せず、表示用Canvasが実際に合成した絵を消す。
# 画素は各絵を同じサイズに縮小して検査。全画面の読み戻しは不要。
PROBE = """() => {
  const sources=new WeakMap(), raw=CanvasRenderingContext2D.prototype.drawImage;
  const sample=document.createElement('canvas');
  sample.width=96;sample.height=64;
  const ink=sample.getContext('2d',{willReadFrequently:true});
  function pixels(canvas) {
    ink.clearRect(0,0,96,64);
    raw.call(ink,canvas,0,0,96,64);
    return ink.getImageData(0,0,96,64).data;
  }
  CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
    if(this.canvas.isConnected && src instanceof HTMLCanvasElement && !src.isConnected){
      if(!sources.has(this.canvas))sources.set(this.canvas,new Set());
      sources.get(this.canvas).add(src);
    }
    return raw.call(this,src,...args)
  };
  const paint=Tales.paint,fx=Music.fx;
  window.notes=[];window.illustrations=0;
  Tales.paint=(canvas,id,ms,...args)=>{
    sources.delete(canvas);window.at=ms;illustrations++;return paint(canvas,id,ms,...args)
  };
  Music.fx=(name,...args)=>{notes.push(name);return fx(name,...args)};
  const select=s=>[...document.querySelectorAll(s)];
  window.positive=s=>select(s).length>0 && select(s).every(c=>pixels(c).some((x,i)=>i%4!==3 && x));
  window.remember=s=>{window.ref=select(s).map(pixels)};
  window.diffs=s=>select(s).map((c,i)=>{
    const p=pixels(c);
    return p.reduce((v,x,k)=>v+Math.abs(x-ref[i][k]),0)/p.length;
  });
  window.erase=([s,event,cache])=>{
    const targets=cache?select(s).flatMap(c=>[...(sources.get(c)||[])]):select(s);
    for(const c of targets){
      const ctx=c.getContext('2d');
      if(event){
        ctx.reset();
        c.dispatchEvent(new Event('contextlost',{cancelable:true}));
        c.dispatchEvent(new Event('contextrestored'));
      }else{
        ctx.save();ctx.resetTransform();ctx.clearRect(0,0,c.width,c.height);ctx.restore();
      }
    }
    return targets.length;
  };
}"""


def run(browser, w, h, dpr):
    phone = w < 600
    page = browser.new_page(viewport=dict(width=w, height=h), device_scale_factor=dpr,
                            has_touch=phone, is_mobile=phone)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.clock.install(time='2026-01-01T00:00:00Z')
    page.clock.pause_at('2026-01-01T00:00:05Z')
    ev, advance = page.evaluate, page.clock.fast_forward
    page.goto((ROOT / 'index.html').as_uri())
    ev(PROBE)
    advance(80)

    def click(cmd):
        page.locator(f'[data-cmd="{cmd}"]:visible').last.evaluate('b=>b.click()')

    def saves():
        return ev('Object.fromEntries(Object.entries(localStorage))')

    def erase(sel, event=True, cache=False):
        count = ev('a=>erase(a)', [sel, event, cache])
        assert count > 0, (sel, cache)
        if not cache:
            assert not ev('s=>positive(s)', sel), sel
        return count

    def keep(sel):
        assert ev('s=>positive(s)', sel), sel
        ev('s=>remember(s)', sel)

    def compare(sel):
        diff = ev('s=>diffs(s)', sel)
        # 小数丸めを許容。絵が消えた場合とCanvasの数が変わった場合は失敗。
        assert diff and len(diff) == ev('ref.length') and max(diff) < 0.5, (sel, diff)
        assert ev('s=>positive(s)', sel), sel

    def still(sel, event=True, cache=False):
        before = saves()
        keep(sel)
        if cache:
            erase('[data-land]', event, True)
        erase(sel, event)
        for _ in range(3 if event else 16):
            advance(100 if event else 250)
        compare(sel)
        assert before == saves(), sel

    def hide(hidden):
        ev("""hidden=>{
          if(hidden)Object.defineProperty(document,'hidden',{configurable:true,value:true});
          else delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'))
        }""", hidden)

    # 表紙と手引き。復旧時に高DPIの変換行列が戻ることも確認する。
    def title():
        assert ev("positive('#sky,#cover')")
        assert ev("""[...document.querySelectorAll('#sky,#cover')].every(c=>
          c.width===Math.round(innerWidth*Math.min(devicePixelRatio,2)) &&
          c.getContext('2d').getTransform().a===Math.min(devicePixelRatio,2))""")

    title()
    erase('#sky,#cover')
    advance(100)
    title()
    click('help')
    advance(100)
    still('#dialog canvas')
    still('#dialog canvas', event=False)
    erase('#sky,#cover', event=False)
    ev("dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))")
    advance(100)
    title()
    if not phone:
        # CSSの寸法を変えずにDPRだけ動かす。停止中も2倍を上限に描き直す。
        cdp = page.context.new_cdp_session(page)
        for ratio in (1.25, 2, 3, 1):
            cdp.send('Emulation.setDeviceMetricsOverride',
                     dict(width=w, height=h, mobile=False, deviceScaleFactor=ratio))
            advance(100)
            assert ev('[innerWidth,innerHeight,devicePixelRatio]') == [w, h, ratio]
            title()
        cdp.detach()
    click('close')

    # 同じ頁を同時刻で比較。前景・下絵・ページめくりの消失で時計や音が戻らない。
    def moving(offset, layers):
        advance(offset)
        advance(150)
        keep(PRINT)
        click('finish-page')
        click('finish-page')
        ev('notes=[]')
        advance(offset)
        before = saves()
        assert erase(PRINT, cache=True) == layers
        erase(PRINT)
        advance(150)
        compare(PRINT)
        assert ev('at') == offset + 150 and saves() == before

    click('begin')
    moving(2550, 2)
    hide(True)
    erase(PRINT, event=False)
    advance(2300)
    assert ev('at') == 2700
    hide(False)
    advance(100)
    assert ev('at') == 2800 and ev('s=>positive(s)', PRINT)
    assert ev('notes.filter(n=>n==="darkMoon").length') == 1
    click('finish-page')
    assert ev('at') == 12000
    still(PRINT)
    still(PRINT, event=False)
    frames = ev('illustrations')
    advance(4000)
    assert ev('illustrations') == frames
    click('first')
    advance(100)
    click('menu')
    advance(100)
    still('#clock,#queue canvas')

    # 専用のブラウザだけに全章の記録を作り、解放済みの番人と帰り道も確認する。
    ev("""()=>{
      const k='onePromptWorlds.beyond6.v3',s=JSON.parse(localStorage.getItem(k));
      for(const l of Floors)s.record[l.id]={steps:l.par,gold:true,revision:l.revision||1};
      s.unlocked=Floors.map(l=>l.id);s.ending=true;localStorage.setItem(k,JSON.stringify(s))
    }""")
    page.reload()
    ev(PROBE)
    advance(100)
    click('map')
    advance(100)
    still('#dialog canvas', cache=True)
    still('#dialog canvas', event=False, cache=True)
    click('chapter-4')
    advance(100)
    still('#dialog canvas')
    keep('#dialog canvas')
    prior = saves()
    for width, height in [(h, w), (w, h)]:
        erase('#dialog canvas', event=False)
        page.set_viewport_size(dict(width=width, height=height))
        for _ in range(10):
            advance(50)
            if ev('s=>positive(s)', '#dialog canvas'):
                break
        compare('#dialog canvas')
    assert prior == saves()
    click('chapter-0')
    click('album')
    click('read-canal')
    moving(1400, 1)
    click('finish-page')
    still(PRINT)
    click('story-next')
    click('close')
    click('ending')
    click('story-next')
    click('finish-page')
    still(PRINT)
    click('story-next')
    advance(100)
    still('.farewell')
    assert not errors, errors
    page.close()
    print(f'{w}×{h} DPR{dpr} 表紙・手引き・絵本・地図・時計・帰り道の復旧合格', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for size in [(1366, 768, 1), (390, 844, 3)]:
            run(browser, *size)
        browser.close()
