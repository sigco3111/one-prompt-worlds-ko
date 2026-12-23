// 入力：キーボード・ゲームパッド・画面のボタンを、戦闘用（x,y,J,K,L,G,U,D）とメニュー用（up,down,left,right,ok,back,pause）にまとめる
const KEY = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyJ: 'J', KeyK: 'K', KeyL: 'L', Space: 'G', KeyI: 'G', KeyU: 'U', ShiftLeft: 'D', ShiftRight: 'D' };
const NAV = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', KeyJ: 'ok', Space: 'ok', Escape: 'back', Backspace: 'back', KeyP: 'pause' };
export class Input {
  constructor() {
    this.dn = {}; this.latch = {}; this.nav = []; this.any = null; this.pad = {}; this.pn = {}; this.tv = [0, 0]; this.td = {}; this.kind = 'key'; this.extra = [];
    addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code in KEY || e.code in NAV || e.code === 'Tab') e.preventDefault(); this.wake(); if (e.repeat) { if (/^Arrow|Key[WASD]/.test(e.code) && NAV[e.code]) this.nav.push(NAV[e.code]); return; } this.kind = 'key'; const k = KEY[e.code]; if (k) { this.dn[e.code] = k; this.latch[k] = 1; } if (NAV[e.code]) this.nav.push(NAV[e.code]); this.extra.push(e.code); });
    addEventListener('keyup', e => { delete this.dn[e.code]; }); addEventListener('blur', () => { this.dn = {}; this.latch = {}; });
    addEventListener('pointerdown', () => this.wake());
  }
  wake() { this.any && this.any(); }
  poll() { // ゲームパッド：1画面ごとに読む
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.connected) : null, p = this.pad = {}; if (!gp) return; const b = i => gp.buttons[i]?.pressed, ax = gp.axes[0] || 0, ay = gp.axes[1] || 0; if (b(14) || ax < -0.45) p.l = 1; if (b(15) || ax > 0.45) p.r = 1; if (b(12) || ay < -0.5) p.u = 1; if (b(13) || ay > 0.5) p.d = 1; if (b(2)) p.J = 1; if (b(3)) p.K = 1; if (b(1)) p.L = 1; if (b(0) || b(5)) p.G = 1; if (b(4) || b(7)) p.U = 1; if (b(6)) p.D = 1;
    const n = { up: p.u, down: p.d, left: p.l, right: p.r, ok: b(0) || b(2), back: b(1), pause: b(9) }; for (const k in n) { if (n[k] && !this.pn[k]) { this.nav.push(k); this.kind = 'pad'; this.wake(); } this.pn[k] = n[k]; } for (const k in p) if (!this.pp?.[k]) this.latch[k] = 1; this.pp = p;
  }
  // 1コマ分の戦闘入力。押してすぐ離した入力も latch で必ず1回は届く
  read() { const h = { ...this.pad, ...this.td, ...this.latch }; for (const c in this.dn) h[this.dn[c]] = 1; this.latch = {}; const [tx, ty] = this.tv; return { x: (h.r ? 1 : 0) - (h.l ? 1 : 0) || tx, y: (h.u ? 1 : 0) - (h.d ? 1 : 0) || ty, J: +!!h.J, K: +!!h.K, L: +!!h.L, G: +!!h.G, U: +!!h.U, D: +!!h.D }; }
  takeNav() { const n = this.nav; this.nav = []; return n; } takeExtra() { const n = this.extra; this.extra = []; return n; } clear() { this.nav = []; this.extra = []; this.latch = {}; }
  touchUI(el, onPause) {
    if (this.tui) return; this.tui = 1; el.innerHTML = '<div id="pad"><i></i></div>'; const pad = el.querySelector('#pad'), kn = pad.firstChild; let id = null; const mv = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); this.tv = [Math.abs(x) > 0.32 ? Math.sign(x) : 0, Math.abs(y) > 0.42 ? -Math.sign(y) : 0]; kn.style.transform = `translate(${Math.max(-1, Math.min(1, x)) * 40}px,${Math.max(-1, Math.min(1, y)) * 40}px)`; };
    pad.addEventListener('pointerdown', e => { id = e.pointerId; pad.setPointerCapture(id); mv(e); }); pad.addEventListener('pointermove', e => e.pointerId === id && mv(e)); const up = () => { id = null; this.tv = [0, 0]; kn.style.transform = ''; }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
    for (const [k, t, r, b] of [['J', "가로", 150, 26], ['K', "세로", 86, 74], ['L', "발차기", 82, 8], ['G', "방어", 20, 26], ['U', "비기", 20, 100], ['D', "돌진", 214, 8]]) { const d = document.createElement('div'); d.className = 'tb'; d.textContent = t; d.style.right = r + 'px'; d.style.bottom = b + 'px'; d.addEventListener('pointerdown', e => { e.preventDefault(); d.setPointerCapture(e.pointerId); this.td[k] = 1; this.latch[k] = 1; d.classList.add('on'); }); const u = () => { delete this.td[k]; d.classList.remove('on'); }; d.addEventListener('pointerup', u); d.addEventListener('pointercancel', u); el.appendChild(d); }
    const p = document.createElement('div'); p.className = 'tb'; p.textContent = "정지"; p.style.cssText = 'left:50%;margin-left:-22px;top:86px;width:44px;height:44px;font-size:13px'; p.addEventListener('pointerdown', onPause); el.appendChild(p);
  }
}
