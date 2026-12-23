"""実際の画面で演出時計、発音指示、再生と取り消しを検査する。テスト専用の保存領域を使用。"""
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
THREAD = 340
# 本体の変数には触れず、描画関数と音の入口を記録する。時計は Playwright に任せる。
PROBE = """() => {
    window.clearLog=()=>{ window.framesSeen=[]; window.cues=[]; window.echoes=[] };
    clearLog();
    const draw=Art.draw, echo=Actors.echo, battle=Music.battle;
    Art.draw=(canvas,v,t)=>{
        const a=v.active,m=v.motion;
        window.board=v.s;
        window.strike=a;
        window.busy=!!m;
        if(m)framesSeen.push([a?.actor??-1,m.ms,v.off,m.fast,m.move]);
        return draw(canvas,v,t)
    };
    Actors.echo=(c,kind,...args)=>{ echoes.push(kind); return echo(c,kind,...args) };
    Music.battle=(key,a,...args)=>{ cues.push([key,a?.actor]); return battle(key,a,...args) };
    window.emptyFx=()=>{
        const c=document.querySelector('#effects');
        return !c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x)
    };
    window.saved=()=>JSON.parse(localStorage.getItem('onePromptWorlds.beyond6.v3'));
    window.initial=id=>ClockRules.start(Floors.find(l=>l.id===id));
    window.expected=(id,src,d)=>ClockRules.play(initial(id),src,d).s;
}"""


def verify(p):
    def click(cmd):
        p.locator(f'[data-cmd="{cmd}"]:visible').last.evaluate('el=>el.click()')

    def cast(src, direction='Right'):
        p.evaluate('clearLog()')
        p.keyboard.press(str(src))
        p.keyboard.press('Arrow' + direction)

    def check_idle(path):
        p.clock.fast_forward(80)
        assert p.evaluate('!busy && emptyFx()')
        assert p.evaluate('saved().path') == path

    p.clock.install(time='2026-01-01T00:00:00Z')
    p.clock.pause_at('2026-01-01T00:00:05Z')
    p.goto((ROOT / 'index.html').as_uri())
    p.evaluate(PROBE)
    click('begin')
    assert p.locator('.story[data-story="prologue"]').is_visible()
    click('first')
    assert not p.locator('.story:visible').count()
    p.clock.fast_forward(80)
    # 第1面。切替直前までの実時間を元の倍率で足し、切替後の予想時刻と照合する。
    for replay in (False, True):
        if replay:
            p.evaluate('clearLog()')
            click('replay')
        else:
            cast(1)
        # 等速換算。取得中2回、槍の着弾2ms前、敵の火球の直前などで切り替え。
        toggles = [64, 160, 580, 644, 884, 1012, 1140]
        at = 0
        fast = False
        while at < 1504:
            if not replay and toggles and at == toggles[0]:
                toggles.pop(0)
                click('speed')
                fast = not fast
            # 取得が100 ms延びたため、1コマだけ4 ms伸ばして命中2 ms前に合わせる。
            step = 20 if not replay and at == 560 else 16
            p.clock.fast_forward(step)
            at += step * (2 if fast else 1)
            if at >= 1504:
                break
            actor, ms, off, speed, move = p.evaluate('framesSeen.at(-1)')
            start, who = (817, 2) if at >= 817 else (THREAD, 0) if at >= THREAD else (0, -1)
            assert (actor, ms, off, speed) == (who, at-start, 1, fast), (at, actor, ms, speed)
            if actor < 0:
                assert p.evaluate('cues.filter(c=>c[0]==="pull").length') == int(at >= THREAD // 2)
            elif at <= (1044 if actor else 582):
                assert move == 0
        assert replay or not toggles
        check_idle([[1, 1]])
        assert p.evaluate('board') == p.evaluate('expected("O01",1,1)')
        assert p.evaluate('saved().record.O01') == dict(gold=True, steps=1, revision=1)
        assert p.evaluate('saved().fast')
        assert p.evaluate('cues.filter(c=>c[0]!=="ready")') == [
            ['pluck', 0], ['pull', 0], ['take', 0], ['launch', 0], ['impact', 0], ['unravel', 0],
            ['charge', 2], ['launch', 2], ['impact', 2]]
        assert p.evaluate('Array.from(new Set(echoes))') == ['push']
    print('7回の速度変更と倍速設定からの等速再生で進捗・発音指示・盤面・記録が一致')

    click('retry')
    # v0.2.0 の再現手順。倍速の112 msに等速の32 msを足した時点でも影は移動中。
    cast(1)
    p.clock.fast_forward(112)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [-1, 224]
    click('speed')
    p.clock.fast_forward(32)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [-1, 256]
    p.clock.fast_forward(100)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [0, 16]
    assert p.evaluate('cues.filter(c=>c[0]==="pull").length') == 1
    # 実タブの切り替えとは分け、非表示イベントと復帰の間の時間だけを模擬する。
    p.evaluate("""()=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'))
    }""")
    p.clock.fast_forward(5000)
    p.evaluate("""()=>{
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'))
    }""")
    p.clock.fast_forward(32)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [0, 48]
    assert p.evaluate('cues.every(c=>c[0]!=="impact")')
    p.keyboard.press('z')
    check_idle([])
    # 中断後に時間を進めても古い技の音や分身は復活しない。
    for delay, key in [(128, 'z'), (250, 'r'), (548, 'r'), (660, 'z'), (932, 'r')]:
        cast(1)
        p.clock.fast_forward(delay)
        assert p.evaluate('busy')
        if delay > THREAD:
            assert not p.evaluate('emptyFx()')
        p.keyboard.press(key)
        p.evaluate('clearLog()')
        check_idle([])
        p.clock.fast_forward(1700)
        assert p.evaluate('!cues.length && !echoes.length && !busy && emptyFx()')
        assert p.evaluate('board') == p.evaluate('initial("O01")')

    # 空振りで行動を止め、次の手の提供元と鍵の対象を区別する。
    cast(1, 'Up')
    p.clock.fast_forward(490)
    p.keyboard.press('Space')
    check_idle([[1, 0]])
    assert p.evaluate('board') == p.evaluate('expected("O01",1,0)')
    assert p.locator('.row.locked[data-id="1"]').count() == 1
    cast(2, 'Up')
    p.clock.fast_forward(120)
    assert p.evaluate('framesSeen.at(-1)[2]===2 && board.stolen===1')
    p.clock.fast_forward(2000)
    assert p.evaluate('board.out==="ko"')
    click('undo')
    check_idle([[1, 0]])
    click('replay')
    p.clock.fast_forward(510)
    p.keyboard.press('z')
    check_idle([])

    # 連続する敵行動の途中でも切り替える。最後に勝敗のつかない一手からメニューへ。
    cast(2)
    for delay in [268, 168, 168, 168, 168]:
        p.clock.fast_forward(delay)
        click('speed')
    p.clock.fast_forward(168)
    check_idle([[2, 1]])
    assert p.evaluate('board') == p.evaluate('expected("O01",2,1)')
    assert p.evaluate('Array.from(new Set(framesSeen.map(f=>f[0])))') == [-1, 0, 1, 3]
    assert p.evaluate('cues.filter(c=>c[0]==="impact").map(c=>c[1])') == [0, 1]
    click('retry')
    cast(2)
    p.clock.fast_forward(180)
    click('menu')
    click('map')
    click('chapter-1')
    click('floor-1')
    check_idle([])
    assert p.evaluate('board') == p.evaluate('initial("O02")')
    p.keyboard.press('ArrowDown')
    p.clock.fast_forward(64)
    click('menu')
    click('backtitle')
    assert p.locator('#title').is_visible()
    click('begin')
    check_idle([[0, 2]])
    assert p.evaluate('board') == p.evaluate('expected("O02",0,2)')
    print('中断、スキップ、休みと鍵、敗北、一手戻し、再挑戦、連続行動、面変更と再開を確認')


def resume(p, stage, path, speed):
    # テスト用の v3 に面IDと途中手順を置く。局面はゲーム自身に復元させる。
    p.evaluate("""([id,path,fast])=>localStorage.setItem('onePromptWorlds.beyond6.v3',
        JSON.stringify({...saved(),id,path,fast,sound:false}))""", [stage, path, speed == 2])
    p.reload()
    p.evaluate(PROBE)
    p.locator('[data-cmd=begin]').evaluate('el=>el.click()')
    p.clock.fast_forward(80)
    assert p.evaluate('saved().id') == stage
    assert not p.locator('.story:visible').count(), (stage, path)
    if p.locator('#game.visiting').count():
        p.keyboard.press('Space')
        assert not p.locator('#game.visiting').count() and p.evaluate('saved().path') == path


def verify_casts(p, speed):
    for stage, path, src, direction, kind, hits, impact in [
        ('O01', [], 1, 1, 'push', 1, 242),
        ('O01', [], 1, 0, 'push', 0, 242),
        ('O02', [], 1, 1, 'gun', 1, 303),
        ('O03', [], 1, 0, 'hook', 1, 326),
        ('O05', [], 1, 1, 'swap', 1, 281),
        ('O10', [[1, 0], [3, 1]], 5, 4, 'king', 3, 291),
        ('N04', [], 1, 0, 'jump', 0, 265),
        ('N04', [], 1, 1, 'jump', 1, 265),
        ('N05', [], 2, 0, 'hook', 1, 326),
        ('N06', [], 4, 4, 'crown', 3, 320),
        ('N06', [[0, 1]], 4, 4, 'crown', 0, 320),
        ('N12', [[0, 0], [0, 3]], 4, 4, 'king', 1, 291),
        ('N14', [], 1, 4, 'king', 0, 291),
        ('N14', [[2, 1]], 1, 3, 'gun', 0, 303),
        ('N16', [[3, 3], [2, 3]], 1, 3, 'hook', 0, 302),
        ('N18', [[0, 0], [3, 3]], 4, 1, 'swap', 1, 281),
        ('N18', [[0, 0], [3, 3], [0, 2], [1, 2]], 4, 2, 'push', 1, 242),
    ]:
        resume(p, stage, path, speed)
        event, final = p.evaluate("""([src,d])=>{
            const {events,s}=ClockRules.play(board,src,d);
            return [events[0],s]
        }""", [src, direction])
        assert event['kind'] == kind and len(event['hits']) == hits
        assert p.evaluate('a=>Motion.plan(a).impact', event) == impact
        p.keyboard.press(str(src))
        p.keyboard.press(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][direction])
        # 取得の中間点と分身への切替を、1コマ前と境界ちょうどで検査する。
        half = THREAD // (2 * speed)
        at = 0
        for delay in (half-16, 16) * 2:
            p.clock.fast_forward(delay)
            at += delay
            frame = p.evaluate('framesSeen.at(-1).slice(0,4)')
            actor, ms = (-1, at*speed) if at < 2*half else (0, 0)
            assert frame == [actor, ms, src, speed == 2], (kind, speed, at, frame)
            assert not p.evaluate('echoes.length')
            expected = ['pluck', 'pull', 'take'][:1 + at // half]
            assert p.evaluate('cues.map(c=>c[0]).filter(k=>k!=="ready")') == expected
        # 倍速で奇数 ms の接触を通る場合は、接触を超えた最初の整数 ms に指示が出る。
        arrival = (impact + speed - 1) // speed
        if kind == 'jump':
            assert event['cells'] == ([12] if hits else [0])
            assert p.evaluate('a=>Motion.plan(a).total', event) == (465 if hits else 419)
        if kind == 'crown':
            assert event['cells'] == ([7, 19, 15] if hits else [18])
            assert p.evaluate('a=>Motion.plan(a).total', event) == (560 if hits else 474)
        p.clock.fast_forward(arrival - 16)
        holder = {'N12': 'mio', 'N14': 'echo', 'N16': 'echo', 'N18': 'shirabe'}.get(stage, kind)
        assert p.evaluate('echoes') == [holder]
        assert p.evaluate('framesSeen.at(-1)[4]===0 && !cues.some(c=>c[0]==="impact")')
        assert p.evaluate('cues.filter(c=>c[0]==="launch").length') == 1
        p.clock.fast_forward(16)
        assert p.evaluate('framesSeen.at(-1)[1]') == arrival * speed
        assert p.evaluate('cues.filter(c=>c[0]==="impact").length') == int(hits > 0)
        move = p.evaluate('framesSeen.at(-1)[4]')
        if (kind == 'swap' or not hits) and arrival * speed > impact:
            # 停止なしで接触を1 ms越える。鏡は移動を始め、空振りは補間値だけ進む。
            assert 0 < move < .001
            if not hits:
                assert event['after']['units'] == p.evaluate('board.units')
        else:
            assert move == 0
        p.clock.fast_forward(110 // speed)
        if kind in ('hook', 'swap', 'push') and hits:
            assert 0 < p.evaluate('framesSeen.at(-1)[4]') < 1
        p.keyboard.press('Space')
        p.clock.fast_forward(80)
        assert p.evaluate('board') == final and p.evaluate('emptyFx()')
    print(f'{speed}倍速、取得{THREAD // speed} ms。10種類の分身・空振り・3体同時命中で、'
          '取得音・接触時刻と移動開始・確定結果を確認')


def verify_jump(p):
    # 兎の飛び石。B3 の封晶を越えて C3 の主に着弾し、残した魔女につなげる。
    resume(p, 'N04', [], 1)
    hp = p.locator('#stats .king svg[fill="currentColor"]')
    speed = p.locator('[data-cmd=speed]')
    p.keyboard.press('m')
    assert p.evaluate('saved().sound')
    p.keyboard.press('1')
    p.keyboard.press('ArrowRight')
    p.clock.fast_forward(448)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [0, 108]
    assert p.evaluate('!cues.some(c=>c[0]==="launch")')
    speed.evaluate('el=>el.click()')
    p.clock.fast_forward(16)  # 480 ms、射出
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [0, 140]
    assert p.evaluate('cues.at(-1)') == ['launch', 0]
    p.clock.fast_forward(46)
    speed.evaluate('el=>el.click()')
    p.clock.fast_forward(17)  # 589 ms、接触の1コマ前
    assert hp.count() == 2 and p.evaluate('!emptyFx() && !cues.some(c=>c[0]==="impact")')
    p.clock.fast_forward(16)  # 605 ms、着弾
    assert hp.count() == 1 and p.evaluate('cues.at(-1)') == ['impact', 0]
    p.clock.fast_forward(110)
    p.clock.fast_forward(90)  # 805 ms、魔女に交代
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [2, 0]
    assert p.evaluate('cues.filter(c=>c[0]==="impact").length') == 1
    assert p.evaluate('Array.from(new Set(echoes))') == ['jump']
    p.keyboard.press('Space')
    p.clock.fast_forward(80)
    assert p.evaluate('!busy && emptyFx() && board.out==="win"')
    assert p.evaluate('saved().record.N04') == dict(steps=1, gold=True, revision=1)

    # 飛行中の一手戻しとスキップ。古い技の余韻や遅れた命中を残さない。
    p.keyboard.press('r')
    p.clock.fast_forward(80)
    for key in ('z', 'Space'):
        p.keyboard.press('1')
        p.keyboard.press('ArrowRight')
        p.clock.fast_forward(550)
        assert p.evaluate('busy && !emptyFx()')
        p.keyboard.press(key)
        p.evaluate('clearLog()')
        p.clock.fast_forward(1600)
        assert p.evaluate('!busy && emptyFx() && !cues.length && !echoes.length')
        assert p.evaluate('saved().path') == ([] if key == 'z' else [[1, 1]])
        assert p.evaluate('board') == p.evaluate('initial("N04")' if key == 'z' else 'expected("N04",1,1)')

    # 上へ一歩。兎本人は右端から空マスへ飛ばす。分身と打撃音は出ない。
    p.keyboard.press('r')
    p.clock.fast_forward(80)
    p.evaluate('clearLog()')
    p.keyboard.press('ArrowUp')
    p.clock.fast_forward(248)
    p.clock.fast_forward(56)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [1, 56]
    assert p.evaluate('cues.at(-1)') == ['launch', 1]
    p.clock.fast_forward(102)
    assert p.evaluate('!echoes.length && !emptyFx() && !cues.some(c=>c[0]==="impact")')
    p.keyboard.press('Space')
    p.clock.fast_forward(80)
    assert p.evaluate('!busy && emptyFx()')
    assert p.evaluate('board') == p.evaluate('expected("N04",0,0)')
    print('跳ね針の速度変更・射出と着弾・主の体力・魔女への交代・中断・兎本人の空振りを確認')


def verify_crown(p):
    resume(p, 'N06', [], 1)
    speed = p.locator('[data-cmd=speed]')
    hp = p.locator('#stats .crown svg[fill="currentColor"]')
    p.keyboard.press('m')
    assert p.evaluate('saved().sound')
    advance = p.clock.fast_forward
    # 封晶を越えた上と両脇の3体に一斉着弾。倍率を戻しても音・体力の更新は1回。
    p.keyboard.press('4')
    p.keyboard.press('ArrowLeft')
    advance(470)
    speed.evaluate('el=>el.click()')
    advance(21)
    assert p.evaluate('framesSeen.at(-1).slice(0,4)') == [0, 172, 4, True]
    assert p.evaluate('cues.at(-1)') == ['launch', 0]
    advance(37)
    speed.evaluate('el=>el.click()')
    advance(58)
    assert hp.count() == 4 and p.evaluate('!emptyFx() && !cues.some(c=>c[0]==="impact")')
    advance(16)
    assert hp.count() == 3 and p.evaluate('cues.at(-1)') == ['impact', 0]
    advance(110)
    advance(130)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [1, 0]
    advance(217)
    assert hp.count() == 2 and '2連撃' in p.locator('#guide').inner_text()
    advance(242)
    assert p.evaluate('!busy && emptyFx()')
    first = p.evaluate('expected("N06",4,4)')
    assert p.evaluate('board') == first
    assert p.evaluate('cues.filter(c=>c[0]==="impact")') == [['impact', 0], ['impact', 1]]

    # 倍速からの一手再生は等速。その次は倍速のまま、アルク自身がリラと月兎に同時命中。
    speed.evaluate('el=>el.click()')
    p.evaluate('clearLog()')
    p.locator('[data-cmd=replay]').evaluate('el=>el.click()')
    for delay in (170, 170, 172, 74, 74, 110, 130, 92, 125, 242):
        advance(delay)
    assert p.evaluate('framesSeen.every(f=>!f[3]) && saved().fast && !busy && emptyFx()')
    assert p.evaluate('board') == first
    assert p.evaluate('cues.filter(c=>c[0]==="impact")') == [['impact', 0], ['impact', 1]]
    p.evaluate('clearLog()')
    p.keyboard.press('1')
    p.keyboard.press('ArrowUp')
    for delay in (170, 70, 63, 100, 46):
        advance(delay)
    assert p.evaluate('framesSeen.at(-1).slice(0,4)') == [4, 93, 1, True]
    assert p.evaluate('cues.at(-1)') == ['launch', 4]
    advance(57)
    assert p.evaluate('!emptyFx() && cues.at(-1)[0]==="launch"')
    advance(17)
    assert p.evaluate('cues.at(-1)') == ['impact', 4]
    advance(142)
    assert p.evaluate('!busy && emptyFx() && board.units[0].hp===1 && !board.units[1].hp')
    assert p.evaluate('cues.filter(c=>c[0]==="impact")') == [['impact', 0], ['impact', 4]]
    assert p.evaluate('Array.from(new Set(echoes))') == ['jump']

    # 止めた飛翔に打音や残像が続かないことと、最終打から章の主の解放までを確認。
    for undo in (True, False):
        p.evaluate('clearLog()')
        p.keyboard.press('4')
        p.keyboard.press('ArrowUp')
        for delay in (170, 86, 37):
            advance(delay)
        assert p.evaluate('busy && !emptyFx()')
        if undo:
            p.keyboard.press('z')
            p.evaluate('clearLog()')
            advance(1200)
            assert p.evaluate('!busy && emptyFx() && !cues.length && !echoes.length')
            assert p.evaluate('saved().path') == [[4, 4], [1, 0]]
    for delay in (37, 70, 63, 75):
        advance(delay)
    assert p.evaluate('!busy && emptyFx() && board.out==="win"')
    assert p.evaluate('saved().record.N06') == dict(steps=3, gold=True, revision=1)
    assert p.evaluate('cues.filter(c=>c[0]==="impact")') == [['impact', 0]]
    print('四方跳ねの速度変更、3体同時命中、連撃、一手再生、本人の2体同時命中、中断、解放を確認')


def verify_pairs(p):
    advance = p.clock.fast_forward
    hp = p.locator('#stats .king svg[fill="currentColor"]')
    guide = p.locator('#guide')
    dialog = p.locator('#dialog')

    def start(stage, path=(), speed=1):
        resume(p, stage, list(path), speed)
        p.keyboard.press('m')
        # 空の紋の応答と実際の打撃を区別。Web Audio に渡った両端の水音も記録する。
        p.evaluate("""() => {
            window.drops=[];
            const set=AudioParam.prototype.setValueAtTime,battle=Music.battle;
            let contact=false;
            Music.battle=(cue,...args)=>{
                contact=cue==='impact'||cue==='ripple';
                try{return battle(cue,...args)}finally{contact=false}
            };
            AudioParam.prototype.setValueAtTime=function(value,at){
                if(contact&&(value===392||value===588))drops.push([value,at]);
                return set.call(this,value,at)
            }
        }""")

    def play(src, d):
        p.evaluate('clearLog();drops=[]')
        if src:
            p.keyboard.press(str(src))
        p.keyboard.press(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][d])

    def check_wave(actor, other, via, count=1, cue='impact'):
        assert p.evaluate('cues.at(-1)') == [cue, actor]
        assert p.evaluate('[strike.other,strike.hits.filter(h=>h.via).map(h=>h.id)]') == [other, via]
        assert p.evaluate('drops.map(d=>d[0])') == [392, 588] * count
        assert p.evaluate('drops.at(-1)[1]===drops.at(-2)[1]')
        assert p.evaluate('!emptyFx()')

    # 跳ね針は入口で止まり、離れた主だけが被弾。速度を2回切り替え、途中で戻す。
    start('N09')
    speed = p.locator('[data-cmd=speed]')
    play(1, 0)
    advance(340)
    speed.evaluate('el=>el.click()')
    advance(100)
    speed.evaluate('el=>el.click()')
    advance(49)
    assert hp.count() == 2 and not p.evaluate('drops.length')
    advance(16)
    check_wave(0, 14, [3])
    assert hp.count() == 1 and p.evaluate('strike.cells') == [10]
    advance(60)
    p.keyboard.press('z')
    advance(1500)
    assert p.evaluate('!busy && emptyFx() && drops.length===2 && !saved().path.length')
    assert hp.count() == 2
    # 倍速、勝利画面からの等速再生。二撃目の入口には主、対岸は空。
    speed.evaluate('el=>el.click()')
    for rate in (2, 1):
        if rate == 2:
            play(1, 0)
        else:
            p.evaluate('clearLog();drops=[]')
            dialog.locator('[data-cmd=replay]').evaluate('el=>el.click()')
        first = (605+rate-1) // rate
        advance(first)
        check_wave(0, 14, [3])
        advance(1032 // rate - first)
        check_wave(2, 10, [], 2)
        assert '2連撃' in guide.inner_text() and hp.count() == 0
        advance(460 // rate)
        assert p.evaluate('!busy && emptyFx() && saved().fast && board.out==="win"')
        assert p.evaluate('saved().record.N09') == dict(steps=1, gold=True, revision=1)

    # 旧版の第10面を移行。鏡渡りは紋を動かさず、通過した火球で離れた主に同士討ちが成立。
    p.evaluate("""()=>{
        const old={id:'N10',record:{},unlocked:['N10'],path:[],started:true,honors:{clear:[],gold:[]}};
        localStorage.removeItem('onePromptWorlds.beyond6.v3');
        localStorage.setItem('onePromptWorlds.beyond6.v2',JSON.stringify(old))
    }""")
    p.reload()
    p.evaluate(PROBE)
    assert p.evaluate('saved().migrated && saved().activeRevision===1')
    start('N10')
    play(1, 1)
    advance(621)
    assert p.evaluate('strike.other==null && !drops.length')
    advance(473)
    check_wave(2, 22, [3])
    assert '同士討ち' in guide.inner_text() and hp.count() == 2
    p.keyboard.press('Space')
    advance(80)
    assert p.evaluate('!busy && emptyFx() && board.cross===1 && drops.length===2')
    play(0, 3)
    p.keyboard.press('Space')
    advance(80)
    play(3, 4)
    advance(631)
    check_wave(0, 11, [])
    advance(668)
    check_wave(2, 22, [3], 2)
    advance(500)
    assert p.evaluate('saved().archive.N10[1]') == dict(steps=3, gold=True)
    assert p.evaluate('!saved().record.N10')

    # 初手のミオの刃は両端とも空。次の手から同じ紋でリラ、ミオが順に被弾する。
    start('N12')
    play(0, 0)
    advance(1287)
    check_wave(4, 18, [], cue='ripple')
    assert not p.evaluate('strike.hits.length')
    advance(128)
    assert p.evaluate('!busy && emptyFx()')
    play(0, 3)
    advance(1098)
    check_wave(4, 18, [0])
    advance(300)
    play(1, 3)
    advance(1154)
    check_wave(3, 18, [4])
    assert '同士討ち' in guide.inner_text()
    advance(446)
    check_wave(4, 18, [4], 2)
    assert '同士討ち' not in guide.inner_text() and '連撃' not in guide.inner_text()
    advance(232)
    play(3, 1)
    advance(643)
    # 直撃が両端を含むため伝達なし。ミオの反射は主への同士討ちに含めない。
    assert p.evaluate('strike.other==null && strike.hits.length===1 && !drops.length')
    advance(613)
    check_wave(4, 18, [4])
    advance(444)
    assert p.evaluate('!busy && emptyFx() && board.out==="win" && board.cross===1')
    assert p.evaluate('saved().record.N12') == dict(steps=4, gold=True, revision=1)
    assert '水門守ミオ' in dialog.inner_text()

    start('N12', [[0, 0], [0, 3]])
    play(4, 4)
    advance(631)
    check_wave(0, 18, [0])
    assert p.evaluate('echoes.at(-1)') == 'mio'
    advance(400)
    assert p.evaluate('board.out==="ko" && emptyFx()')
    assert 'リラ自身' in dialog.inner_text() and '合わせ紋' in dialog.inner_text()
    start('N12', [[0, 0], [0, 3], [1, 3], [0, 2]])
    play(0, 1)
    advance(744)
    check_wave(3, 18, [4])
    assert p.evaluate('strike.hits.map(h=>h.id)') == [0, 4]
    assert hp.count() == p.locator('#stats .cat svg[fill="currentColor"]').count() == 0
    advance(460)
    assert p.evaluate('!busy && emptyFx() && board.out==="win" && board.cross===2')
    print('合わせ紋3面の水音、直撃・伝達・空の対岸、ミオの反射、自己被弾、相打ち、再生と中断を確認')


def verify_echo(p):
    advance = p.clock.fast_forward
    speed = p.locator('[data-cmd=speed]')

    def start(stage, path=(), rate=1):
        resume(p, stage, list(path), rate)
        p.keyboard.press('m')
        # 戦闘音だけを観測し、こだまの二音の間隔と解放の鐘の鳴った回数を検査する。
        p.evaluate("""() => {
            const set=AudioParam.prototype.setValueAtTime,battle=Music.battle;
            let cue;
            Music.battle=(name,...args)=>{
                cue=name;
                try{return battle(name,...args)}finally{cue=null}
            };
            AudioParam.prototype.setValueAtTime=function(f,at){
                if(cue==='bell'||((cue==='charge'||cue==='take')&&[935,1319,589,882].includes(f)))
                    if(f>1)tones.push([f,at]);
                return set.call(this,f,at)
            }
        }""")

    def play(src, d):
        p.evaluate('clearLog(); window.tones=[]')
        if src:
            p.keyboard.press(str(src))
        p.keyboard.press(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'Enter'][d])

    def check_reply(notes, ms):
        actual = p.evaluate('tones')
        assert [f for f, _ in actual] == notes, actual
        assert abs((actual[1][1]-actual[0][1])*1000-ms) < .001

    # 初手の空振りは本人が撃ち終えてから記憶されるまで、鳥は影の刃を返す。
    start('N14')
    play(2, 1)
    advance(797)
    assert p.evaluate('[strike.actor,strike.kind,strike.d,board.memory]') == [1, 'king', 4, ['king', 4]]
    check_reply([935, 1319], 25)
    advance(41)
    assert p.evaluate('!emptyFx()')
    advance(377)
    assert p.evaluate('board.memory') == ['gun', 1]
    # 右火球を奪って左へ。鳥は休み、鍵が掛かっても左火球。盤外のため発射音はない。
    play(1, 3)
    advance(340)
    check_reply([935, 1319], 64)
    advance(180)
    assert p.evaluate('echoes.at(-1)==="echo" && strike.kind==="gun" && strike.d===3')
    advance(961)
    assert p.evaluate('board.memory') == ['gun', 3]
    assert p.locator('.row.locked[data-id="1"]').is_visible()
    assert not p.evaluate('framesSeen.some(f=>f[0]===1)')
    play(0, 1)
    advance(312)
    assert p.evaluate('strike.actor===1 && !strike.cells.length && !emptyFx()')
    assert '不発' in p.locator('#guide').inner_text()
    advance(146)
    assert p.evaluate('!tones.length && !cues.some(c=>c[1]===1)')
    p.keyboard.press('z')
    p.keyboard.press('z')
    advance(80)
    assert p.evaluate('board.memory') == ['gun', 1]
    # 途中で速度を切り替えても最初の火球と続く同士討ちが各一回。
    play(0, 1)
    advance(248)
    check_reply([935, 1319], 42)
    assert p.evaluate('[strike.from,strike.kind,strike.d,strike.hits[0].id]') == [10, 'gun', 1, 3]
    advance(92)
    speed.evaluate('el=>el.click()')
    advance(85)
    speed.evaluate('el=>el.click()')
    advance(25)
    assert p.evaluate('cues.at(-1)') == ['impact', 1]
    advance(475)
    assert p.evaluate('cues.filter(c=>c[0]==="impact")') == [['impact', 1], ['impact', 2]]
    advance(460)
    assert p.evaluate('saved().record.N14') == dict(steps=2, gold=True, revision=1)

    # 糸引きで主が移動するのは実際にこだまが当たった後。前の手に空振りした向きに従う。
    start('N16', [[3, 3], [2, 3]])
    play(4, 4)
    advance(785)
    assert p.evaluate('[strike.kind,strike.d,strike.from,strike.hits[0].to]') == ['hook', 3, 24, 23]
    advance(260)
    assert p.evaluate('framesSeen.at(-1)[4]===0 && cues.at(-1)[0]==="impact"')
    advance(130)
    assert 0 < p.evaluate('framesSeen.at(-1)[4]') < 1
    advance(319)
    assert p.evaluate('[board.memory,board.units[4].p]') == [['king', 4], 23]
    play(3, 2)
    advance(1047)
    assert p.evaluate('strike.actor===1 && strike.kind==="king" && strike.after.out==="win"')
    advance(486)
    assert p.evaluate('saved().record.N16') == dict(steps=4, gold=True, revision=1)

    # 鏡を覚えた鐘守。歩いた手では魔女と交換し、次の手は新しい位置で影の刃。
    start('N18', [[0, 0], [3, 3]])
    play(0, 2)
    advance(857)
    check_reply([589, 882], 42)
    assert p.evaluate('[strike.kind,strike.d,strike.from,strike.hits[0].id]') == ['swap', 3, 24, 2]
    advance(471)
    assert p.evaluate('[board.memory,board.units[4].p]') == [['king', 4], 21]
    play(1, 2)
    advance(1729)
    assert p.evaluate('[strike.from,strike.kind,strike.hits[0].id]') == [21, 'king', 0]
    p.keyboard.press('Space')
    advance(80)
    assert p.evaluate('board.memory') == ['push', 2]
    # クリア確定から鐘の直前で戻す。過去の返事と解放音は次の手に持ち越さない。
    play(4, 2)
    advance(340)
    check_reply([589, 882], 64)
    advance(242)
    assert p.evaluate('echoes.at(-1)==="shirabe" && strike.kind==="push"')
    advance(844)
    assert p.evaluate('strike.after.out==="win" && !cues.some(c=>c[0]==="bell")')
    p.keyboard.press('z')
    advance(2000)
    assert p.evaluate('!busy && emptyFx() && !cues.some(c=>c[0]==="bell") && board.units[4].hp===2')
    speed.evaluate('el=>el.click()')
    for rate in (2, 1):
        if rate == 2:
            play(4, 2)
        else:
            p.evaluate('clearLog(); tones=[]')
            p.locator('#dialog [data-cmd=replay]').evaluate('el=>el.click()')
        advance(340 // rate)
        check_reply([589, 882], 64 / rate)
        advance((1449+rate-1) // rate - 340 // rate - 16)
        assert p.evaluate('strike.actor===2 && strike.after.out==="win" && tones.length===2')
        advance(16)
        assert p.evaluate('cues.at(-1)') == ['bell', 2]
        assert p.evaluate('tones.slice(2).map(v=>v[0])') == [294, 590, 1193, 1996]
        advance(300 // rate)
        assert p.evaluate('!busy && emptyFx() && cues.filter(c=>c[0]==="bell").length===1')
        assert p.evaluate('saved().record.N18') == dict(steps=5, gold=True, revision=1)
        assert '鐘守シラベ' in p.locator('.win').inner_text()
    print('こだまの向き・不発・空振り・歩いた後の記憶、鏡と糸、鐘の二音と解放音、倍速・再生・取り消しを確認')


def verify_castle(p):
    """王城の助けと王自身の返事。既存の面の5番と盤外の5番は同じキーを使う。"""
    advance = p.clock.fast_forward

    def start(stage, path, speed, met=True):
        p.evaluate("""met=>{
          const d=saved();
          d.record=met?{N06:{steps:3,gold:true,revision:1},N12:{steps:4,gold:true,revision:1},
                        N18:{steps:5,gold:false,revision:1}}:{};
          d.ended=false;
          localStorage.setItem('onePromptWorlds.beyond6.v3',JSON.stringify(d))
        }""", met)
        resume(p, stage, path, speed)
        p.keyboard.press('m')
        p.evaluate("""()=>{
          const battle=Music.battle,set=AudioParam.prototype.setValueAtTime;
          let cue; window.tones=[];
          Music.battle=(key,...rest)=>{
            cue=key;
            try{return battle(key,...rest)}finally{cue=null}
          };
          AudioParam.prototype.setValueAtTime=function(f,t){
            if(cue&&f>1)tones.push([cue,f,t]);
            return set.call(this,f,t)
          };
          clearLog()
        }""")

    def note(cue, hz):
        assert p.evaluate('([key,hz])=>tones.some(([k,f])=>k===key&&f===hz)', [cue,hz]), (cue,hz)

    for speed in (1, 2):
        for stage, path, met, face, skill, impact, hz in [
            ('N20', [], False, 'horn', 'crown', 320, 392),
            ('N20', [], True, 'crown', 'crown', 320, 392),
            ('N22', [[2, 1]], False, 'bell', 'gun', 303, 784),
            ('N22', [[2, 1]], True, 'shirabe', 'gun', 303, 784),
        ]:
            start(stage, path, speed, met)
            assert p.locator('.loan canvas').get_attribute('data-unit') == face
            p.keyboard.press('5')
            assert '休み' not in p.locator('.order').inner_text()
            assert '敵は全員行動' in p.locator('#guide').inner_text()
            p.keyboard.press('Enter' if skill=='crown' else 'ArrowUp')
            note('pluck', hz)
            advance(170//speed)
            assert p.evaluate('framesSeen.at(-1).slice(0,3)') == [-1,170,5]
            assert p.evaluate('cues.at(-1)') == ['pull',0]
            advance(170//speed)
            assert p.evaluate('framesSeen.at(-1).slice(0,3)') == [0,0,5]
            assert p.evaluate('[strike.kind,strike.from,board.units.length]') == [skill,21 if stage=='N20' else 12,5]
            if skill=='gun':
                note('take',589)
                note('take',882)
            advance((impact+speed-1)//speed-16)
            assert p.evaluate('echoes.at(-1)') == face
            assert p.evaluate('!cues.some(c=>c[0]==="impact")')
            advance(16)
            assert p.evaluate('cues.at(-1)') == ['impact',0]
            p.keyboard.press('Space')
            advance(80)
            assert p.evaluate('emptyFx() && !busy && board.stolen===5 && board.units.length===5')
            assert p.evaluate('board.cross') == (3 if stage=='N20' else 0)
            if stage=='N22':
                assert p.locator('.loan.locked').is_visible()
                assert not p.locator('.row[data-echo].locked').count()
                p.keyboard.press('5')
                assert not p.locator('.row.chosen').count()
                p.keyboard.press('z')
                advance(80)
                assert not p.locator('.loan.locked').count() and p.evaluate('saved().path') == path

        prior = [[2,3],[4,0],[5,4]]
        start('N24', prior, speed)
        # 同じ四方跳ねを王からも借りられる。姿と起点は角冠や王本人の攻撃と別。
        p.keyboard.press('4')
        p.keyboard.press('Enter')
        advance(340//speed)
        note('take',294)
        note('take',441)
        advance(320//speed)
        assert p.evaluate('[echoes.at(-1),strike.kind,strike.from,strike.actor]') == ['moon','crown',20,0]
        p.keyboard.press('z')
        advance(2000)
        assert p.evaluate('!busy && emptyFx() && board.stolen===5 && board.cross===2')
        p.keyboard.press('3')
        p.keyboard.press('ArrowUp')
        advance(1118//speed)
        assert p.evaluate('[strike.actor,strike.kind,strike.from,strike.cells]') == [4,'crown',0,[2,10]]
        note('charge',294)
        note('charge',441)
        advance(240//speed)
        assert p.evaluate('strike.hits[0].via && strike.hits[0].id===4 && strike.after.cross===2')
        advance(300)
        assert p.evaluate('!busy && board.units[4].hp===1 && emptyFx()')
        p.keyboard.press('4')
        p.keyboard.press('ArrowUp')
        advance(340//speed)
        advance((530+speed-1)//speed-16)
        assert p.evaluate('strike.after.out==="win" && !cues.some(c=>c[0]==="bell")')
        advance(16)
        assert p.evaluate('cues.at(-1)') == ['bell',0]
        for hz in (220,438,881):
            note('bell',hz)
        advance(600)
        assert p.evaluate('!busy && emptyFx() && cues.filter(c=>c[0]==="bell").length===1')
        assert p.evaluate('saved().record.N24') == dict(steps=5,gold=True, revision=1)

    # 盤外の影を引いている途中で倍速にし、取得後に等速へ。中断時の予約音も点検。
    start('N20', [], 1)
    p.keyboard.press('5')
    p.keyboard.press('Enter')
    advance(120)
    p.locator('[data-cmd=speed]').evaluate('e=>e.click()')
    advance(110)
    p.locator('[data-cmd=speed]').evaluate('e=>e.click()')
    advance(320)
    assert p.evaluate('framesSeen.map(f=>f.slice(0,2))') == [[-1,120],[0,0],[0,320]]
    assert p.evaluate('cues.filter(c=>c[0]==="impact").length===1')
    p.keyboard.press('r')
    p.evaluate('clearLog()')
    advance(2600)
    assert p.evaluate('!busy && emptyFx() && !cues.length && !saved().path.length')
    print('盤外の影と未解放の刺繍、王の四方跳ね・分身・反射・解放音、等倍と倍速・切替・中断を確認')


def verify_landings(p):
    # 架空の盤面だけを別の Canvas に描き、打撃光の中心と封晶の中心の不透明度を調べる。
    p.reload()
    samples = p.evaluate("""() => {
      const R=ClockRules,b=document.createElement('canvas'),fx=document.createElement('canvas');
      b.width=b.height=1320;fx.width=fx.height=660;
      const ctx=fx.getContext('2d',{willReadFrequently:true});
      return [[12,[7,11,13,17],[2,14,22,10]],[0,[1,5,2],[10]],[4,[3,9],[14,2]],
        [20,[15,21],[10,22]],[24,[19,23,14],[22]]].map(([cat,walls,targets])=>{
          const enemies=targets.map((q,i)=>[i===targets.length-1?'crown':'gun',q,'1',4]);
          const s=R.start({cat,walls,enemies,limit:1}),active=R.play(s,enemies.length,4).events[0];
          const plan=Motion.plan(active);
          function frame(ms){
            const vm={s,active,motion:Motion.sample(plan,ms,false),select:0,off:enemies.length};
            Art.draw(b,vm,1);
            ctx.clearRect(0,0,660,660);Strikes.draw(ctx,vm);
            const at=(x,y)=>ctx.getImageData(x,y,1,1).data[3];
            const [x,y]=Art.xy(cat);
            const flashes=targets.map(q=>{
               const [tx,ty]=Art.xy(q);
               return at(tx-22*Math.sign(tx-x),ty+(ty===y?13:-22*Math.sign(ty-y)))
            });
            return [flashes,walls.map(q=>at(...Art.xy(q)))]
          }
          return [frame(plan.impact-74), frame(plan.impact), frame(plan.total-1)]
        })
    }""")
    assert len(samples) == 5
    for count, (flight, contact, end) in zip([4, 1, 2, 2, 1], samples):
        assert flight[0] == end[0] == [0] * count
        assert contact[0] == [255] * count
        assert all(not any(walls) for _, walls in (flight, contact, end))
    print('中央と四隅の仮盤面で、発動中・着弾時・終了時の打撃光の位置と封晶の通過を確認')

    # 四方向すべてに直接命中し、盤面左上（番号0）にも伝わる。通常の技の終点と
    # 遠くの紋の両方が同時に光り、関係のない対角のマスには届かないことを画素で確認。
    flashes = p.evaluate("""() => {
        const R=ClockRules,b=document.createElement('canvas'),fx=document.createElement('canvas');
        b.width=b.height=1320;fx.width=fx.height=660;
        const ctx=fx.getContext('2d',{willReadFrequently:true});
        return ['king','crown'].map(kind=>{
            const targets=kind==='king'?[7,11,13,17]:[2,14,22,10];
            const enemies=[...targets.map(q=>['gun',q,'1']),[kind,0,'',4]];
            const s=R.start({cat:12,enemies,limit:1,boss:kind==='king'?'mio':undefined,pair:[targets[0],0]});
            const active=R.play(s,5,4).events[0],plan=Motion.plan(active);
            return [plan.impact-52,plan.impact,plan.total].map(ms=>{
                const vm={s,active,motion:Motion.sample(plan,ms,false),select:0,off:5};
                Art.draw(b,vm,1);
                ctx.clearRect(0,0,660,660);Strikes.draw(ctx,vm);
                return [...targets,0,24].map(q=>ctx.getImageData(...Art.xy(q),1,1).data[3]>0)
            })
        })
    }""")
    assert flashes == [[[False]*6, [True]*5+[False], [False]*6]]*2
    print('ミオとアルクの仮盤面で、四方向の直撃と合わせ紋の5体同時命中を確認')


def verify_touch_skip(browser):
    """技を放つマスが、次の手で「一歩」の行き先になる2例。Space を離しても動かない。"""
    p = browser.new_page(viewport={'width': 375, 'height': 667}, is_mobile=True,
                         has_touch=True, device_scale_factor=2)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    p.set_default_timeout(5000)
    p.clock.install()
    p.goto((ROOT / 'index.html').as_uri())
    p.locator('[data-cmd=begin]').tap()
    p.locator('[data-cmd=first]').tap()
    p.evaluate(PROBE)
    for stage, src, d, pos in [('O04', 2, 2, 13), ('O05', 1, 1, 23)]:
        resume(p, stage, [], 1)
        for repeat in (False, True):
            p.locator(f'.row[data-id="{src}"]').tap()
            box = p.locator(f'[data-p="{pos}"]').bounding_box()
            p.touchscreen.tap(box['x'] + box['width']/2, box['y'] + box['height']/2)
            p.wait_for_function('()=>saved().path.length===1')
            p.keyboard.down('Space')
            if repeat:
                p.keyboard.down('Space')
            assert not p.evaluate("document.activeElement.matches('#cells button')")
            p.keyboard.up('Space')
            p.wait_for_function('()=>!busy && board.turn===1')
            assert p.evaluate('saved().path') == [[src, d]]
            assert p.evaluate('board') == p.evaluate('a=>expected(...a)', [stage, src, d])
            assert p.evaluate('q=>ClockRules.moves(board).some(a=>!a.source&&a.cells.includes(q))', pos)
            p.keyboard.press('z')
            assert p.evaluate('saved().path') == []
    assert not errors, errors
    p.close()
    print('7・8面の同じ入力マスでタップ→Space の単押し・長押し後も追加の一歩なし')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        try:
            page = browser.new_page()
            page.set_default_timeout(4000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            verify(page)
            verify_casts(page, 1)
            verify_casts(page, 2)
            verify_jump(page)
            verify_crown(page)
            verify_pairs(page)
            verify_echo(page)
            verify_castle(page)
            verify_landings(page)
            assert not errors, errors
            verify_touch_skip(browser)
        finally:
            browser.close()
