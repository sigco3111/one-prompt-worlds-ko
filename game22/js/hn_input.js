/*
 * 刃鳴 HANARI — 入力（キーボード・ゲームパッド・タッチ）
 * 画面上の向き（x:右+, y:奥+）とボタンを集め、戦士から見た前後・左右へ直す。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE;
  const IN = HN.Input = {};

  // キー割り当て（2 通りの手の置き方を両方受け付ける）
  IN.KEYS = {
    up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
    H: ['KeyJ', 'KeyZ'], V: ['KeyK', 'KeyX'], K: ['KeyL', 'KeyC'], G: ['Space', 'KeyI', 'ShiftRight'],
    T: ['KeyU'], S: ['KeyO'],
  };
  const down = new Set();
  const pressedQ = new Set();
  const keyQ = []; // メニュー用：押した順に全部
  IN.touch = { x: 0, y: 0, H: 0, V: 0, K: 0, G: 0, T: 0, S: 0 };
  IN.anyPressed = false;
  IN.lastDevice = 'key';

  IN.init = function () {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      down.add(e.code); pressedQ.add(e.code); keyQ.push(e.code);
      IN.anyPressed = true; IN.lastDevice = 'key';
    });
    window.addEventListener('keyup', (e) => { down.delete(e.code); });
    window.addEventListener('blur', () => down.clear());
  };

  const has = (list) => list.some((k) => down.has(k));
  const was = (list) => list.some((k) => pressedQ.has(k));

  // ゲームパッド
  let prevPad = {};
  function readPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p || !p.connected) continue;
      const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      const o = {
        x: (b(15) ? 1 : 0) - (b(14) ? 1 : 0) + (ax > 0.45 ? 1 : ax < -0.45 ? -1 : 0),
        y: (b(12) ? 1 : 0) - (b(13) ? 1 : 0) + (ay < -0.45 ? 1 : ay > 0.45 ? -1 : 0),
        H: b(2), V: b(3), K: b(1), G: b(0) || b(4), T: b(5), S: b(7) || b(6),
        start: b(9), back: b(8),
      };
      o.x = Math.sign(o.x); o.y = Math.sign(o.y);
      const pr = {};
      for (const k of ['H', 'V', 'K', 'G', 'T', 'S', 'start', 'back']) pr[k] = o[k] && !prevPad[k];
      for (const k of ['up', 'down', 'left', 'right']) {
        const cur = k === 'up' ? o.y > 0 : k === 'down' ? o.y < 0 : k === 'left' ? o.x < 0 : o.x > 0;
        pr[k] = cur && !prevPad[k]; o[k] = cur;
      }
      if (Object.values(pr).some(Boolean)) { IN.anyPressed = true; IN.lastDevice = 'pad'; }
      if (pr.up) keyQ.push('ArrowUp'); if (pr.down) keyQ.push('ArrowDown'); if (pr.left) keyQ.push('ArrowLeft'); if (pr.right) keyQ.push('ArrowRight');
      if (pr.H || pr.start) keyQ.push('Enter'); if (pr.K || pr.back) keyQ.push('Escape');
      prevPad = o;
      return { o, pr };
    }
    return null;
  }

  // 1 フレームぶんの画面入力（P1）
  IN.poll = function () {
    const pad = readPad();
    const tc = IN.touch;
    const s = {
      x: (has(IN.KEYS.right) ? 1 : 0) - (has(IN.KEYS.left) ? 1 : 0),
      y: (has(IN.KEYS.up) ? 1 : 0) - (has(IN.KEYS.down) ? 1 : 0),
      H: has(IN.KEYS.H), V: has(IN.KEYS.V), K: has(IN.KEYS.K), G: has(IN.KEYS.G), T: has(IN.KEYS.T), S: has(IN.KEYS.S),
      pH: was(IN.KEYS.H), pV: was(IN.KEYS.V), pK: was(IN.KEYS.K), pG: was(IN.KEYS.G), pT: was(IN.KEYS.T), pS: was(IN.KEYS.S),
      pUp: was(IN.KEYS.up), pDown: was(IN.KEYS.down), pLeft: was(IN.KEYS.left), pRight: was(IN.KEYS.right),
      pEnter: pressedQ.has('Enter') || pressedQ.has('NumpadEnter'), pEsc: pressedQ.has('Escape') || pressedQ.has('Backspace'), pPause: pressedQ.has('Escape') || pressedQ.has('KeyP'),
    };
    if (pad) {
      const { o, pr } = pad;
      if (o.x) s.x = o.x; if (o.y) s.y = o.y;
      for (const k of ['H', 'V', 'K', 'G', 'T', 'S']) { s[k] = s[k] || o[k]; s['p' + k] = s['p' + k] || pr[k]; }
      s.pUp = s.pUp || pr.up; s.pDown = s.pDown || pr.down; s.pLeft = s.pLeft || pr.left; s.pRight = s.pRight || pr.right;
      s.pEnter = s.pEnter || pr.start || pr.H; s.pEsc = s.pEsc || pr.back || pr.K; s.pPause = s.pPause || pr.start;
    }
    // タッチ
    if (tc.x) s.x = tc.x; if (tc.y) s.y = tc.y;
    for (const k of ['H', 'V', 'K', 'G', 'T', 'S']) {
      const v = tc[k];
      if (v) { if (!s[k]) s['p' + k] = s['p' + k] || (v === 2); s[k] = true; }
      if (v === 2) tc[k] = 1;
    }
    if (tc.pressedDir) { if (tc.pressedDir === 'up') s.pUp = true; if (tc.pressedDir === 'down') s.pDown = true; tc.pressedDir = null; }
    // タッチ・ゲームパッドの方向も「はじき」として扱えるように、方向の押し始めを記録
    if (tc.x || tc.y) IN.lastDevice = 'touch';
    pressedQ.clear();
    s.keys = keyQ.splice(0, keyQ.length);
    return s;
  };

  // 画面入力 → 戦士から見た入力（opponentOnRight: 相手が画面の右, farIsLeft: 奥がその戦士の左）
  IN.toFighter = function (s, opponentOnRight, farIsLeft) {
    const fwd = opponentOnRight ? s.x : -s.x;
    const lat = farIsLeft ? s.y : -s.y;
    return {
      fwd, lat,
      H: s.H ? 1 : 0, V: s.V ? 1 : 0, K: s.K ? 1 : 0, G: s.G ? 1 : 0,
      pH: s.pH ? 1 : 0, pV: s.pV ? 1 : 0, pK: s.pK ? 1 : 0, pG: s.pG ? 1 : 0,
      pT: s.pT ? 1 : 0, pS: s.pS ? 1 : 0,
    };
  };

  // 戦士と画面の関係（カメラから）
  IN.relation = function (f, cam) {
    const right = new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion); right.y = 0; right.normalize();
    const fwdC = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); fwdC.y = 0; fwdC.normalize();
    const d = f.dirToOpp(new T.Vector3());
    const left = new T.Vector3(d.z, 0, -d.x);
    return { onRight: d.dot(right) >= 0, farIsLeft: left.dot(fwdC) >= 0 };
  };
})(typeof window !== 'undefined' ? window : globalThis);
