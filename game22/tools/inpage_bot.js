// ページの中で動く検証ボット：P1 を CPU の頭で考え、キーボードのイベントとして入力する
(function () {
  const keyOf = { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', H: 'KeyJ', V: 'KeyK', K: 'KeyL', G: 'Space', T: 'KeyU', S: 'KeyO' };
  const held = new Set();
  function setKey(k, on) {
    const code = keyOf[k];
    if (on && !held.has(code)) { held.add(code); window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code })); }
    if (!on && held.has(code)) { held.delete(code); window.dispatchEvent(new KeyboardEvent('keyup', { code, key: code })); }
  }
  window.BOT = { ai: null, f: null, on: true, frames: 0, level: 3 };
  const orig = HN.Game.simStep;
  HN.Game.simStep = function (s) {
    const c = HN.Game.cur;
    if (BOT.on && c && c.battle) {
      const f = c.battle.F[0];
      if (BOT.f !== f) { BOT.f = f; BOT.ai = new HN.AI(f, BOT.level, { seed: 99 }); }
      const want = BOT.ai.think(c.battle);
      const rel = HN.Input.relation(f, HN.Render.camera);
      const x = rel.onRight ? want.fwd : -want.fwd;
      const y = rel.farIsLeft ? want.lat : -want.lat;
      setKey('right', x > 0); setKey('left', x < 0); setKey('up', y > 0); setKey('down', y < 0);
      for (const b of ['H', 'V', 'K', 'G']) {
        if (want['p' + b] && held.has(keyOf[b])) setKey(b, false);
        setKey(b, !!(want[b] || want['p' + b]));
      }
      if (want.pT) { setKey('T', true); } else setKey('T', false);
      if (want.pS) { setKey('S', true); } else setKey('S', false);
      BOT.frames++;
      // 押したキーを今のフレームの入力として取り込む
      s = HN.Input.poll();
    }
    return orig.call(this, s);
  };
})();
