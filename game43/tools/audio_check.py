# しおまち便 ― 音の出力を数値で確かめる（耳で聴く代わりの確認）
#   python tools/audio_check.py
# ヘッドレスの Edge で音の仕組みを動かし、全体の音量（ピーク・RMS）を場面ごと・効果音ごとに測る。
# 測るのはミキサーの合流点（圧縮の手前）。実際に耳で聴いた確認ではない。
import sys, json, os
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/')
URL = 'file:///' + HERE.rsplit('/', 1)[0] + '/index.html'

JS_SETUP = """
(() => {
  const A = SM.Audio;
  A.init();
  const an = A.ctx.createAnalyser(); an.fftSize = 2048;
  A.master.connect(an);
  window.__an = an;
  window.__measure = (ms) => new Promise((res) => {
    const buf = new Float32Array(an.fftSize);
    let peak = 0, sum = 0, n = 0, nan = 0;
    const t0 = performance.now();
    const iv = setInterval(() => {
      an.getFloatTimeDomainData(buf);
      for (let i = 0; i < buf.length; i++) { const v = buf[i]; if (!isFinite(v)) { nan++; continue; } const a = Math.abs(v); if (a > peak) peak = a; sum += v * v; n++; }
      if (performance.now() - t0 > ms) { clearInterval(iv); res({ peak: +peak.toFixed(3), rms: +Math.sqrt(sum / Math.max(1, n)).toFixed(4), nan: nan, state: A.ctx.state, time: +A.ctx.currentTime.toFixed(2) }); }
    }, 40);
  });
  return A.ctx.state;
})()
"""

with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True, args=['--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL)
    pg.wait_for_timeout(1200)
    print('state:', pg.evaluate(JS_SETUP))
    pg.wait_for_timeout(800)
    rows = []
    for mood in ['title', 'day', 'night', 'festival']:
        pg.evaluate("SM.Audio.setMood('%s')" % mood)
        pg.wait_for_timeout(600)
        r = pg.evaluate('__measure(5000)')
        rows.append(('BGM+波 ' + mood, r))
    pg.evaluate("SM.Audio.setMood('day')")
    base = pg.evaluate('__measure(1500)')
    for se in ['select', 'sail', 'arrive', 'pickup', 'deliver', 'main', 'treasure', 'blocked', 'whirl', 'fanfare', 'firework', 'undo', 'wait']:
        pg.evaluate("SM.Audio.play('%s')" % se)
        r = pg.evaluate('__measure(1400)')
        rows.append(('効果音 ' + se, r))
        pg.wait_for_timeout(500)
    pg.evaluate('SM.Audio.setMuted(true)')
    pg.wait_for_timeout(400)
    rows.append(('消音中', pg.evaluate('__measure(1200)')))
    pg.evaluate('SM.Audio.setMuted(false)')
    for name, r in rows:
        print('%-18s peak %.3f  rms %.4f  nan %d  (%s, t=%s)' % (name, r['peak'], r['rms'], r['nan'], r['state'], r['time']))
    print('基準（昼の曲と波だけ）peak %.3f rms %.4f' % (base['peak'], base['rms']))
    print('page errors:', errs)
    b.close()
