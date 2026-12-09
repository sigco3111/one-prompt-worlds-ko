// REALMFORGE I — TOWN ／ 入力。マウスとキーを、カメラ操作・建設・選択に振り分ける。
(function (root) {
  'use strict';
  const RF = root.RF, R = RF.Render, Sim = RF.Sim, B = RF.B, VT = RF.VT, WS = RF.N * RF.VT;
  const In = RF.Input = { keys: new Set(), m: { x: 0, y: 0, mode: null, moved: 0, btn: -1, in: false }, last: null };
  let App, cv;
  const cam = R.cam;

  In.init = function (canvas, app) {
    cv = canvas; App = app;
    cv.addEventListener('mousedown', down);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    cv.addEventListener('wheel', wheel, { passive: false });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('mouseleave', () => { In.m.in = false; });
    cv.addEventListener('mouseenter', () => { In.m.in = true; });
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', e => In.keys.delete(e.code));
    window.addEventListener('blur', () => { In.keys.clear(); In.m.mode = null; });
  };
  function pos(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / R.px, (e.clientY - r.top) / R.px]; }
  In.clampCam = function () {
    cam.tx = RF.clamp(cam.tx, 0, WS); cam.ty = RF.clamp(cam.ty, 0, WS);
    cam.ts = RF.clamp(cam.ts, 0.75, 6);
  };
  // カーソルの下の地面を動かさずに拡大・縮小する
  In.zoomAt = function (px, py, f) {
    const g = R.s2g(px, py);
    const ns = RF.clamp(cam.ts * f, 0.75, 6);
    const c = Math.cos(cam.tth), s = Math.sin(cam.tth);
    const rx = (px - R.W / 2) / ns, ry = (py - R.H / 2) / (ns * R.KY);
    cam.ts = ns; cam.tx = g[0] - (rx * c + ry * s); cam.ty = g[1] - (-rx * s + ry * c);
    In.clampCam();
  };

  function down(e) {
    if (!App.S || !App.running) return;
    const p = pos(e), m = In.m;
    m.x = p[0]; m.y = p[1]; m.moved = 0; m.btn = e.button; m.in = true;
    App.orbit = false;
    if (e.button === 0) {
      const t = App.tool;
      if (t && !App.photo) {
        In.last = null;
        if (t.kind === 'paint') { m.mode = 'paint'; paintTo(); }
        else { m.mode = B[t.type].drag || t.type === 'house' ? 'place' : 'placed'; App.tryPlace(); }
      } else m.mode = 'pan';
    } else if (e.button === 2) m.mode = 'rot';
    else if (e.button === 1) { m.mode = 'pan'; e.preventDefault(); }
  }
  function move(e) {
    if (!App.S) return;
    const p = pos(e), m = In.m, dx = p[0] - m.x, dy = p[1] - m.y;
    if (m.mode) m.moved += Math.abs(dx) + Math.abs(dy);
    if (m.mode === 'pan' && m.moved > 2) {
      const a = R.s2g(m.x, m.y), b = R.s2g(p[0], p[1]);
      cam.tx += a[0] - b[0]; cam.ty += a[1] - b[1]; In.clampCam();
      cam.x = cam.tx; cam.y = cam.ty;
      App.follow = 0;
    } else if (m.mode === 'rot') {
      cam.tth -= dx * R.px * 0.0062;
    }
    m.x = p[0]; m.y = p[1];
    if (m.mode === 'paint') paintTo();
    else if (m.mode === 'place') { App.updateGhost(true); const g = App.ghost; if (g && (!In.last || In.last[0] !== g.x || In.last[1] !== g.y)) App.tryPlace(); }
  }
  function up(e) {
    const m = In.m;
    if (!m.mode) return;
    const mode = m.mode; m.mode = null;
    if (!App.S || !App.running) return;
    if (mode === 'pan' && m.btn === 0 && m.moved < 4 && !App.photo) App.clickSelect(m.x, m.y);
    else if (mode === 'rot' && m.moved < 4) App.cancel();
  }
  function wheel(e) {
    e.preventDefault();
    if (!App.S || !App.running) return;
    const p = pos(e);
    In.zoomAt(p[0], p[1], Math.pow(1.0018, -e.deltaY * (e.deltaMode === 1 ? 30 : 1)));
    App.orbit = false;
  }
  function paintTo() {
    const t = App.tool; if (!t) return;
    const tt = R.pickTile(In.m.x, In.m.y);
    let x = In.last ? In.last[0] : tt[0], y = In.last ? In.last[1] : tt[1];
    if (!In.last) App.paint(t.p, x, y);
    let guard = 0;
    while ((x !== tt[0] || y !== tt[1]) && guard++ < 80) {
      const ddx = tt[0] - x, ddy = tt[1] - y;
      if (Math.abs(ddx) >= Math.abs(ddy)) x += Math.sign(ddx); else y += Math.sign(ddy);
      App.paint(t.p, x, y);
    }
    In.last = [tt[0], tt[1]];
  }
  function keydown(e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    In.keys.add(e.code);
    if (!App.S) return;
    if (App.onKey(e.code, e)) e.preventDefault();
  }

  // 押しっぱなしのキーでカメラを動かす
  In.update = function (dt) {
    const k = In.keys;
    if (!App.running) return;
    let mx = 0, my = 0;
    if (k.has('KeyA') || k.has('ArrowLeft')) mx -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) mx += 1;
    if (k.has('KeyW') || k.has('ArrowUp')) my -= 1;
    if (k.has('KeyS') || k.has('ArrowDown')) my += 1;
    if (mx || my) {
      const v = 230 / cam.s * dt, c = Math.cos(cam.th), s = Math.sin(cam.th);
      cam.tx += (mx * c + my * s / R.KY * 0.75) * v; cam.ty += (-mx * s + my * c / R.KY * 0.75) * v;
      App.follow = 0; App.orbit = false;
    }
    if (k.has('KeyQ')) { cam.tth += dt * 1.5; App.orbit = false; }
    if (k.has('KeyE')) { cam.tth -= dt * 1.5; App.orbit = false; }
    if (k.has('Equal') || k.has('NumpadAdd') || k.has('PageUp')) In.zoomAt(R.W / 2, R.H / 2, 1 + dt * 1.4);
    if (k.has('Minus') || k.has('NumpadSubtract') || k.has('PageDown')) In.zoomAt(R.W / 2, R.H / 2, 1 - dt * 1.4);
    In.clampCam();
  };
})(window);
