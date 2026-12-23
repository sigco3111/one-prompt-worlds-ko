"""追加・改訂面の演出。仮想時計で着弾・連撃・等速の一手再生を比較。
python tools/sequence120.py [撮影先]。Web Audio の指示と描画中のガイドを観察する。
"""
from expansion import BOARDS, fresh, move, pairs, run, shot, result


def frames(browser, url, errors):
    p = fresh(browser, url, (1100, 770), errors)
    p.clock.install(time='2026-01-01T00:00:00Z')
    p.clock.pause_at('2026-01-01T00:00:05Z')
    p.evaluate("""()=>{
        const draw=Art.draw,battle=Music.battle;
        window.trace=[];
        Art.draw=(canvas,v,t)=>{
          window.busy=!!v.motion;
          if(busy){
            const a=v.active,m=v.motion;
            if(a&&m.impact!=null&&m.ms>=m.impact&&!trace.some(x=>x[0]===a.actor))
              trace.push([a.actor,a.kind,v.combo,document.querySelector('#guide').innerText])
          }
          return draw(canvas,v,t)
        };
        window.audio=[];
        Music.battle=(cue,a,num,fast)=>{
          if(cue==='impact'||cue==='ripple')audio.push([a.actor,cue,num,fast]);
          return battle(cue,a,num,fast)
        };
    }""")

    def press(cmd):
        p.locator(f'[data-cmd="{cmd}"]:visible').last.evaluate('el=>el.click()')

    def animate(label, capture):
        prev = 0
        for _ in range(120):
            p.clock.fast_forward(48)
            busy, num = p.evaluate('[busy,trace.length]')
            if capture and num > prev:
                shot(p, f'{label}-{num}')
            prev = num
            if not busy:
                break
        assert not busy, label
        return p.evaluate('[trace,audio,saveData().path]')

    press('extras')
    # 各手を最後まで再生。重要な瞬間は同じ入力を追加せず「一手を再生」でも照合。
    capture = {'N10': [2, 3], 'X21': [1], 'O07': [2], 'X31': [1, 2],
               'X32': [3], 'X41': [1, 3], 'X42': [2, 4], 'X43': [2, 4]}
    for b in BOARDS:
        bid = b['id']
        p.locator(f'[data-stage={bid}]').evaluate('e=>e.click()')
        p.clock.fast_forward(100)
        if bid == 'X41':
            for src, d in pairs('0001'):
                move(p, src, d)
            p.clock.fast_forward(100)
            assert not p.locator('.row[data-id="2"]').count()
            shot(p, 'rabbit-gone')
            press('retry')
        for num, (src, d) in enumerate(pairs(b['path']), 1):
            p.evaluate('trace=[];audio=[]')
            move(p, src, d, skip=False)
            label = f'{bid}-{num}'
            watching = num in capture[bid]
            trace, sounds, path = animate(label, watching)
            if bid == 'X41' and num == 2:
                assert p.locator('.row[data-id="2"]').count()
                shot(p, 'rabbit-kept')
            if not watching:
                continue
            print(label, ' / '.join(x[-1].split('\n')[-1] for x in trace), flush=True)
            p.evaluate('trace=[];audio=[]')
            press('replay')
            again = animate(label, False)
            assert again == [trace, sounds, path], (label, trace, sounds, again)
            if label == 'X21-1':
                assert [x[:2] for x in trace] == [[1, 'jump'], [2, 'gun'], [3, 'hook'], [4, 'king']]
                assert '自身' in trace[0][-1] and 'リラ' in trace[2][-1]
            if label in ('O07-2', 'X42-4', 'X43-4'):
                n = 4 if bid == 'X42' else 3
                assert f'{n}連撃' in trace[-1][-1]
                assert [x[2] for x in sounds if x[1] == 'impact'][-n:] == list(range(1, n+1))
        result(p, True, b['path'])
        press('map')
        press('extras')
    p.close()


if __name__ == '__main__':
    run(frames)
