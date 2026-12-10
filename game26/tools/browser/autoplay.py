# ブラウザの中で、自動プレイ（tools/bot.js の方針）に結末まで遊ばせ、画面のエラーを見る
# 使い方: python autoplay.py [方針=guide] [seed=5] [速さ=4]
import sys, pathlib
from drv import Drv, OUT, ROOT
pol = sys.argv[1] if len(sys.argv) > 1 else 'guide'
seed = int(sys.argv[2]) if len(sys.argv) > 2 else 5
sp = int(sys.argv[3]) if len(sys.argv) > 3 else 4
d = Drv(query='seed=%d' % seed)
bot = (ROOT / 'tools' / 'bot.js').read_text(encoding='utf-8')
d.pg.add_script_tag(content='(function(){ var module = {exports: {}}; var process = {argv: []}; var require = function(p){ return p.indexOf("load") >= 0 ? window.RF4 : {}; }; require.main = null;\n' + bot + '\n window.__bot = module.exports; })();')
d.btn('newGame'); d.wait(0.5)
d.btn('coachSkip'); d.wait(0.2)
d.js('RF4.dbg.Game.setSpeed(%d)' % sp)
last = -1; shots = 0; cards = []
for i in range(2000):
    st = d.js('''() => { const S = RF4.dbg.S; const U = RF4.UI.U;
      if (U.card) { const t = U.card.title; if (/本隊/.test(t) && !U.card.__shot) { U.card.__shot = true; return {card: t, day: S.day, phase: S.phase, keep: true}; } RF4.UI.nextCard(); return {card: t, day: S.day, phase: S.phase}; }
      if (U.modal) RF4.UI.closeModal();
      if (S.day - (window.__lastAct || -99) >= 10 && S.phase === "play") { window.__lastAct = S.day; window.__bot.act(S, "%s"); RF4.dbg.Game.flushEvents(); }
      return {day: S.day, phase: S.phase}; }''' % pol)
    if st.get('keep'):
        d.wait(0.8); d.shot('a_card_%s_%d_d%d' % (pol, seed, st['day'])); continue
    if st.get('card'): cards.append((st['day'], st['card']))
    if st.get('card') and '本隊' in st['card']:
        d.wait(0.6); d.shot('a_goal_%s_%d_d%d' % (pol, seed, st['day']))
    if st['phase'] != 'play':
        d.wait(2.5); d.shot('a_end_%s_%d' % (pol, seed)); break
    m = st['day'] // 30
    if m % 12 == 0 and m != last and m > 0:
        last = m; d.shot('a_%s_%d_m%d' % (pol, seed, m))
    d.wait(0.25)
print('result', d.js('({day: RF4.dbg.S.day, phase: RF4.dbg.S.phase, result: RF4.dbg.S.result, chron: (RF4.dbg.S.chron||[]).length})'))
print('cards', len(cards))
for c in cards: print('  M%d %s' % (c[0] // 30, c[1]))
d.report(); d.close()
