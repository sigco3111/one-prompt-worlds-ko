"""盤面・背景の描画障害を Chromium 上で模擬する。製品には障害注入の入口を作らない。

python tools/recovery.py [--compare] [--mobile] [--shots 画像出力先]
--compare では Git に保存した v1.2.0 の実行ファイルも一時フォルダーで検査する。
実際のGPU障害ではなく、2D画像の消去、イベントと例外の模擬テスト。
"""
import argparse
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

from render_bench import original
from restart import ROOT, KEY

# 実際に表示に使われた転写元を追う。何枚目のCanvasか、DOMの生成順には依存しない。
PROBE = """() => {
  const el=id=>document.getElementById(id), ctx=c=>c.getContext('2d');
  const sources={}, drawImage=CanvasRenderingContext2D.prototype.drawImage;
  window.failNext=false;window.persistent=false;window.attempts=0;
  const getContext=HTMLCanvasElement.prototype.getContext;
  window.failCreate=false;
  HTMLCanvasElement.prototype.getContext=function(...args){
    if(failCreate && !this.isConnected && this.width===1320 && this.height===1320){
      failCreate=false;
      return null
    }
    return getContext.apply(this,args)
  };
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    const id=this.canvas.id;
    if(id==='board'||id==='sky'){
      sources[id]=image;
      if(id==='board'&&(failNext||persistent)){
        attempts++;
        failNext=false;
        throw new DOMException('模擬した転写失敗','InvalidStateError')
      }
    }
    return drawImage.call(this,image,...args)
  };
  const draw=Art.draw, battle=Music.battle;
  window.cues=[];
  Art.draw=(canvas,v,t)=>{
    window.lastView=[v.s,v.select,v.hover];
    window.phase=v.motion?[v.active?.actor??-1,v.motion.ms]:null;
    return draw(canvas,v,t)
  };
  Music.battle=(key,a,...args)=>{ cues.push([key,a?.actor]); return battle(key,a,...args) };
  window.snapshot=()=>[Object.fromEntries(Object.entries(localStorage)),lastView,
    ...['floorName','stats','queue','guide','dialog'].map(id=>el(id).textContent)];
  window.damage=(target,event)=>{
    const c=sources[target]||el(target.replace('#',''));
    window.stale=c;
    if(event==='pixels'||event==='detected'){
      const pen=ctx(c);
      pen.save();pen.resetTransform();pen.clearRect(0,0,c.width,c.height);pen.restore();
      if(event==='detected')pen.isContextLost=()=>true;
      return
    }
    ctx(c).reset();
    if(event==='both'||event==='lost') c.dispatchEvent(new Event('contextlost'));
    if(event==='both'||event==='restored') c.dispatchEvent(new Event('contextrestored'))
  };
  window.delayed=()=>{
    const fresh=sources.board;
    if(fresh===stale)return false;
    window.beforeLate=fresh;
    stale.dispatchEvent(new Event('contextlost'));
    stale.dispatchEvent(new Event('contextrestored'));
    return true
  };
  window.kept=()=>beforeLate===sources.board;
  // 第1面の左上は空きマス。キャラクターの有無とは別に床を判定。
  const pixel=(c,x,y)=>Array.from(ctx(c).getImageData(x,y,1,1).data);
  const tile=c=>pixel(c,160,130);
  const sky=c=>pixel(c,Math.floor(c.width/2),Math.floor(c.height/2)).slice(0,3);
  window.samples=()=>[tile(sources.board),tile(el('board')),sky(sources.sky),sky(el('sky'))];
  window.charVisible=()=>pixel(el('board'),660,640)[3]===255;
}"""


def test(browser, url, shots, old=False, mobile=False):
    width, height = (390, 844) if mobile else (1366, 768)
    page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=mobile,
                            has_touch=mobile, device_scale_factor=3 if mobile else 1)
    errors, warnings = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: warnings.append(m.text) if m.type=='warning' and '再試行' in m.text else None)
    page.set_default_timeout(5000)
    page.clock.install(time='2026-01-01T00:00:00Z')
    page.clock.pause_at('2026-01-01T00:00:05Z')
    step = page.clock.fast_forward
    js = page.evaluate

    def press(cmd):
        page.locator(f'[data-cmd="{cmd}"]:visible').last.evaluate('e=>e.click()')

    def shot(name):
        if shots:
            page.screenshot(path=shots / (('mobile-' if mobile else '') + name + '.png'))

    def damage(target='board', event=''):
        js('([target,event])=>damage(target,event)', [target,event])

    def lose_display():
        js("""()=>{
          const output=document.getElementById('board');
          output.getContext('2d').isContextLost=()=>true;
          damage('#board','lost')
        }""")

    def restore_display(notify):
        js("""notify=>{
          const output=document.getElementById('board');
          delete output.getContext('2d').isContextLost;
          if(notify)output.dispatchEvent(new Event('contextrestored'))
        }""", notify)

    elapsed = {'reset':[], 'pixels':[]}

    def wait(event):
        # 仮想時計の250ms刻みで、表示先と転写元が両方正常になるまでを計測。
        for n in range(1,17):
            step(250)
            cache, tile, land, sky = js('samples()')
            if cache == tile == normal and any(land) and any(sky):
                elapsed[event or 'reset'].append(n*250)
                return
        raise AssertionError((event, cache, tile, land, sky))

    def check():
        cache, tile, land, sky = js('samples()')
        assert cache == normal and tile == normal, (cache, tile, normal)
        assert any(land) and any(sky), (land, sky)

    page.goto(url)
    js(PROBE)
    press('begin')
    press('first')
    step(80)
    page.keyboard.press('1')
    step(80)
    normal = js('samples()[0]')
    assert normal[3] == 255 and min(normal[:3]) > 100, normal
    check()
    start = js('snapshot()')
    assert start[1][1] == 1
    if old:
        shot('01-normal')
    damage(event='restored')
    assert js('samples()[0][3]') == 0
    step(80)
    if old:
        assert js('samples()[1][3]===0 && charVisible()')
        shot('02-missing')
    else:
        check()
        shot('03-recovered')
    for _ in range(16):
        step(250)
    assert js('snapshot()') == start
    width, height = (844, 390) if mobile else (1280, 720)
    page.set_viewport_size(dict(width=width, height=height))
    for _ in range(10):
        step(40)
        if js('document.getElementById("sky").width') == width * (2 if mobile else 1):
            break
    else:
        raise AssertionError('リサイズが反映されていない')
    step(100)
    if old:
        assert js('samples()[1][3]===0 && charVisible()')
    else:
        check()
    page.keyboard.press('r')
    step(100)
    if old:
        assert js('samples()[1][3]===0 && charVisible()')
        print('v1.2.0 画像消去＋復旧通知後も床は透明。4秒待機・リサイズ・リトライ後も消失、リラは表示', flush=True)
        page.close()
        return
    check()
    # 通知なしで消去した直後、定点検査を待たず再入場した場合も復元。
    for commands in [('retry',), ('menu','map','chapter-1','floor-0'), ('menu','backtitle','begin')]:
        damage()
        for command in commands:
            press(command)
        step(96)
        check()
    page.keyboard.press('1')
    step(100)
    assert js('snapshot()') == start
    print('復旧通知後の次の描画、リサイズ、リトライ、再選択、タイトルからの再開が正常', flush=True)

    # 通知が届かない消失を、入力せず最大4秒の仮想時間で検査する。
    for event in ('','pixels'):
        for targets in [('board',), ('sky',), ('#board','#sky'), ('board','sky','#board','#sky')]:
            for target in targets:
                damage(target,event)
            wait(event)
            check()
            assert js('snapshot()') == start, targets
    print('イベントなしの単独・同時消失（resetとclearRect）から復旧、選択と保存内容は不変', flush=True)

    for event in ['lost', 'both', 'detected', 'restored'] * 2:
        damage(event=event)
        step(96)
        check()
        assert js('delayed()'), event
        step(96)
        assert js('kept()'), event
        assert js('snapshot()') == start
    print('連続8回の消失、isContextLost単独、古い画像からの遅延通知に合格', flush=True)

    # 失われたという通知もなく、復帰のイベントだけがある場合。
    for event in ('pageshow','visibilitychange'):
        damage('board','pixels')
        damage('sky','pixels')
        js("""name=>{
          const where=name==='pageshow'?window:document;
          where.dispatchEvent(new Event(name))
        }""",event)
        step(96)
        check()
        assert js('snapshot()') == start

    # 表示用コンテキストを一時喪失。長引いた場合は復旧通知が来なくても回復する。
    for notify in (True, False):
        lose_display()
        for _ in range(2 if notify else 16):
            step(500)
        assert js('samples()[1][3]') == 0
        restore_display(notify)
        if notify:
            step(96)
        else:
            for n in range(1,41):
                step(250)
                if js('samples()[1]') == normal:
                    break
            else:
                raise AssertionError('8秒間の喪失後、復旧通知がないと10秒待っても表示が戻らない')
            print('表示用の喪失8秒、復旧通知なし。復帰を確認した時刻',n*250,'ms後',flush=True)
        check()
        assert js('snapshot()') == start

    for cmd in ['menu','hint']:
        press(cmd)
        if cmd=='hint':
            press('more')
        step(80)
        paused = js('snapshot()')
        for event in ('both','','pixels'):
            for target in ('board','sky','#board','#sky'):
                damage(target,event)
            if event=='both':
                step(96)
            else:
                wait(event)
            check()
            assert js('snapshot()') == paused
        press('close')
        step(80)
        assert js('snapshot()') == start
    print('メニューと一手ヒントの背後を復旧、選択とヒントは不変', flush=True)
    for label,times in elapsed.items():
        print('通知なし',label,'250ms刻みの検出結果（ms）',times,flush=True)
        assert max(times)<=2250, times

    # 第1面の金手順。時計を同じ刻みで進め、健常な一手再生と音・盤面を比較する。
    def turn(inject):
        js('cues=[]')
        if inject:
            page.keyboard.press('ArrowRight')
        else:
            press('replay')
        phases = []
        for i in range(34):
            if inject and i==2:
                # 取得中に2秒の障害。復旧した瞬間に勝利へ飛ばず、同じ手順で音も鳴る。
                lose_display()
                step(48)
                phases.append(js('phase'))
                frozen = js('[phase,cues,snapshot()]')
                for _ in range(8):
                    step(250)
                assert js('[phase,cues,snapshot()]') == frozen
                restore_display(True)
                continue
            if inject and i in (4,11,19):
                damage(event='both')
                damage('#board','restored')
                damage('#effects','restored')
                damage('sky','restored')
            if inject and i==9:
                # タブ通知のない長いスリープ相当。時計は再開時点から動き始める。
                frozen = js('[phase,cues,snapshot()]')
                damage(event='pixels')
                step(60000)
                check()
                assert js('[phase,cues,snapshot()]') == frozen
            step(48)
            check()
            phases.append(js('phase'))
        assert phases[3][0] == -1 and phases[11][0] == 0 and phases[19][0] == 2
        assert phases[-1] is None and page.locator('#dial').count() == 1
        return phases, js('cues'), js('snapshot()')

    result = turn(True)
    damage(event='both')
    damage('#board','both')
    step(96)
    check()
    assert js('snapshot()') == result[-1]
    # 初回勝利後は「取得済」の表記だけが追加される。
    replay = turn(False)
    assert replay[:2] == result[:2] and replay[-1][:2] == result[-1][:2]
    press('retry')
    page.keyboard.press('1')
    page.keyboard.press('ArrowUp')
    page.keyboard.press('Space')
    step(96)
    assert js('lastView[0].turn') == 1
    damage(event='restored')
    step(96)
    check()
    press('undo')
    step(96)
    assert js('lastView[0]') == start[1][0]
    assert js("k=>JSON.parse(localStorage.getItem(k)).path", KEY) == []
    print('取得中・槍・火球・勝利の復旧、等速再生と進行・音・記録が一致。Undoで初期盤面に復帰', flush=True)
    idle = js('snapshot()')
    original_matrix = js("document.getElementById('board').getContext('2d').getTransform().toJSON()")
    for flag in ['failNext','failCreate']:
        if flag=='failCreate':
            damage(event='restored')
        js(flag+'=true')
        step(96)
        assert not js(flag), flag
        for _ in range(16):
            step(125)
        check()
        assert js('snapshot()') == idle
        assert js("document.getElementById('board').getContext('2d').getTransform().toJSON()") == original_matrix
    print('転写の一過性例外、生成時のgetContext失敗から描画再開。未処理例外なし', flush=True)
    # 例外が止まない場合、毎フレーム失敗し続けず、復旧通知または通常の操作を待つ。
    for resume in ('contextrestored', 'retry'):
        count = len(warnings)
        js('persistent=true;attempts=0')
        for _ in range(16):
            step(500)
        assert js('attempts') == 6
        assert len(warnings) == count+1, warnings
        js('persistent=false')
        if resume=='retry':
            press('retry')
        else:
            js("document.getElementById('board').dispatchEvent(new Event('contextrestored'))")
        step(96)
        check()
        assert js('snapshot()') == idle
    assert not errors, errors
    print('障害継続中は初回＋再試行5回、警告1回。復旧通知またはリトライで復帰', flush=True)
    # 画素の読み取りが制限された環境でも通常描画と通知による復旧は続ける。
    js("""() => {
      const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData;
      window.denied=0;
      proto.getImageData=function(...args){
        if(this.canvas.height===8){
          denied++;
          throw new DOMException('模擬した画素読み取り制限','SecurityError')
        }
        return read.apply(this,args)
      }
    }""")
    step(2300)
    damage(event='both')
    step(100)
    check()
    step(2300)
    assert js('denied')==1 and js('snapshot()')==idle and not errors, errors
    print('60秒の時計停止と、検査用画素の読み取り拒否を確認',flush=True)
    page.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shots', type=Path)
    parser.add_argument('--compare', action='store_true')
    parser.add_argument('--mobile', action='store_true', help='DPR 3の390×844→844×390でも検査')
    args = parser.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        browser = pw.chromium.launch()
        print('Chromium', browser.version, flush=True)
        old = original(Path(tmp)) if args.compare else None
        for mobile in ([False, True] if args.mobile else [False]):
            print('390×844→844×390 DPR3' if mobile else '1366×768→1280×720 DPR1', flush=True)
            if old:
                test(browser, (old/'index.html').as_uri(), args.shots, old=True, mobile=mobile)
            test(browser, (ROOT/'index.html').as_uri(), args.shots, mobile=mobile)
        browser.close()
