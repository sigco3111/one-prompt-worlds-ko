"""Chromium の実時計で初回消音・復帰・第1面の音量を調べる。マイク、録音ファイル、実セーブは使わない。"""
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()

# 最終ゲインから分岐。100msごとに前回の読み出し以降の信号を左右別に拾う。
# RMS・ピークは Web Audio 内の目安で、スピーカーでの聞こえ方ではない。
PROBE = r"""
(() => {
  const contexts=[], timers=new Set();
  let started=0, calls=0;
  const interval=window.setInterval, clear=window.clearInterval;
  window.setInterval=(fn,ms,...args)=>{
    if(fn.name!=='schedule'||ms!==50)return interval(fn,ms,...args);
    const id=interval(()=>{calls++;fn()},ms);
    timers.add(id);return id;
  };
  window.clearInterval=id=>{timers.delete(id);clear(id)};
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dest,...args){
    if(dest===this.context.destination)this.context.master=this;
    return connect.call(this,dest,...args);
  };
  window.AudioContext=class extends AudioContext{
    constructor(...args){super(...args);contexts.push(this)}
  };
  for(const t of [OscillatorNode,AudioBufferSourceNode]){
    const start=t.prototype.start;
    t.prototype.start=function(...args){started++;return start.apply(this,args)};
  }
  window.stats=()=>({contexts:contexts.length,state:contexts[0]?.state,
    t:contexts[0]?.currentTime,rate:contexts[0]?.sampleRate,started,calls,timers:timers.size});
  window.hideTab=hidden=>{
    if(hidden)Object.defineProperty(document,'hidden',{configurable:true,value:true});
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  };
  // 終幕の先まで予約した音が、タブ非表示で全て短く打ち切られるか。
  window.hideDuringFinal=()=>{
    const notes=new Map(), stop=OscillatorNode.prototype.stop;
    OscillatorNode.prototype.stop=function(t){notes.set(this,t);return stop.call(this,t)};
    try {
      Music.fx('final');
      const later=[...notes.values()].some(t=>t>contexts[0].currentTime+2);
      hideTab(true);
      return later && [...notes.values()].every(t=>t<=contexts[0].currentTime+.02);
    } finally { OscillatorNode.prototype.stop=stop }
  };
  window.attachMeter=()=>{
    const ctx=contexts[0], split=ctx.createChannelSplitter(2);
    ctx.master.connect(split);
    const samples=new Float32Array(32768);
    const channels=[0,1].map(i=>{
      const meter=ctx.createAnalyser();
      meter.fftSize=samples.length;split.connect(meter,i);return meter;
    });
    let t=ctx.currentTime,n=0,sum=0,peak=0,missed=0;
    function sample(){
      const now=ctx.currentTime,len=Math.round((now-t)*ctx.sampleRate);
      if(len<=0)return;
      t=now;missed+=Math.max(0,len-samples.length);
      for(const ch of channels){
        ch.getFloatTimeDomainData(samples);
        for(let i=Math.max(0,samples.length-len);i<samples.length;i++){
          const v=samples[i];peak=Math.max(peak,Math.abs(v));sum+=v*v;n++;
        }
      }
    }
    setInterval(sample,100);
    window.level=()=>{
      sample();
      const result={n,peak,rms:Math.sqrt(sum/n),missed};
      n=sum=peak=missed=0;
      return result;
    };
  };
})();
"""


def test(browser):
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(PROBE)
    page.goto(URL)
    key, ev, wait = page.keyboard.press, page.evaluate, page.wait_for_timeout
    button = page.locator('#title .sound')

    def running():
        page.wait_for_function("stats().state==='running' && stats().timers===1")
        assert ev('stats().contexts') == 1

    def paused():
        page.wait_for_function("stats().state==='suspended' && !stats().timers")
        before = ev('stats()')
        ev("Music.unlock(); Music.fx('select')")
        wait(1000)
        assert before == ev('stats()'), (before, ev('stats()'))

    for action in ['長押し', 'タップ', 'M', 'Tab→Enter']:
        ev('localStorage.clear()')
        page.reload()
        if action == 'タップ':
            button.tap()
        elif action == 'M':
            key('m')
        elif action == 'Tab→Enter':
            key('Tab')
            assert button.evaluate('el=>el===document.activeElement')
            key('Enter')
        else:
            r = button.bounding_box()
            page.mouse.move(r['x'] + r['width']/2, r['y'] + r['height']/2)
            page.mouse.down()
            wait(340)
            page.mouse.up()
        assert '音を出す' in button.get_attribute('aria-label'), action
        assert ev('!stats().contexts && !stats().started'), action
    page.reload()
    page.locator('[data-cmd=begin]').tap()
    assert ev('!stats().contexts')
    key('m')
    running()
    key('m')
    paused()
    key('m')
    running()
    assert ev('hideDuringFinal()')
    paused()
    ev('hideTab(false)')
    running()
    # 停止タイマーが保留のまま、すぐ再開。重複した先読みや後からの停止を検出。
    ev('()=>{for(let i=0;i<6;i++){hideTab(true);hideTab(false)}}')
    before = ev('stats()')
    wait(850)
    after = ev('stats()')
    assert after['timers'] == 1 and after['state'] == 'running'
    assert after['started'] > before['started'] and after['calls'] > before['calls']
    print('初回4通りの消音、消音の引き継ぎ、解除、模擬非表示と復帰、連続切替に合格')

    ev('localStorage.clear()')
    page.reload()
    page.locator('[data-cmd=begin]').tap()
    page.locator('[data-cmd=first]').tap()
    running()
    ev('attachMeter()')

    def level(name, ms):
        wait(ms)
        audio = ev('level()')
        assert audio['n'] and not audio['missed'], audio
        assert 0 < audio['rms'] <= audio['peak'] < 1, audio
        print(f"{name}　ピーク {audio['peak']:.4f}　実効値 {audio['rms']:.4f}")

    print(browser.version, ev('stats().rate'), 'Hz')
    level('開始', 1600)
    level('盤面の曲', 1800)
    key('1')
    key('ArrowRight')
    page.locator('.win').wait_for()
    level('槍突きからクリア画面', 1700)
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        try:
            test(chromium)
        finally:
            chromium.close()
