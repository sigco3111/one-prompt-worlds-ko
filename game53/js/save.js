/* 夜光図譜 — 記録の書き出し・読み戻し・まっさらに戻す（描画なし） */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const bits = (list, f) => { let o = ''; for (let i = 0; i < list.length; i += 4) { let v = 0; for (let k = 0; k < 4; k++) if (i + k < list.length && f(list[i + k])) v |= 1 << k; o += v.toString(16); } return o; };
  const each = (s, list, f) => { for (let i = 0; i < list.length; i++) if (parseInt(s[i >> 2] || '0', 16) >> (i & 3) & 1) f(list[i]); };

  Object.assign(YZ.Sim.prototype, {
    dump() {
      const w = this.w, h = this.head, fin = !!this.finale, p = fin ? w.start : h;
      return {
        v: 1, n: w.nodes.length, lit: bits(w.nodes, n => n.lit), gone: bits(w.sleepers, s => s.gone), fol: this.fol.map(f => f.type[0] + f.v).join(''), sch: this.schools.map(S => S.length), grp: w.groups.filter(g => g.done).map(g => g.name),
        gul: w.gulpers.map(u => u.state === 'free' || u.state === 'laugh' && !u.belly.length ? '-' : u.belly.map(b => b.type[0]).join('')), known: Object.keys(this.known), cry: this.crystals.map(c => [c.seed, c.n, c.zone, c.kinds]), best: this.best, fires: this.fires, pt: Math.round(this.playTime), pos: [Math.round(p.x), Math.round(p.y)], zs: [0, 1, 2, 3].map(z => this.zoneSeen[z] ? 1 : 0), end: fin || this.ended ? 1 : 0, step: this.uiStep || 0
      };
    },
    /** 失敗したら false（呼び出し側はまっさらな海で始める） */
    restore(d) {
      const w = this.w; if (!d || d.v !== 1 || d.n !== w.nodes.length || !Array.isArray(d.pos)) return false; this.clear(); const T = { f: 'fish', j: 'jelly', s: 'squid' };
      each(d.lit, w.nodes, n => { n.lit = true; n.litT = -99; }); each(d.gone, w.sleepers, s => { s.gone = true; });
      for (const g of w.groups) if (d.grp.includes(g.name)) { g.done = true; for (const l of g.lamps) l.litUntil = Infinity; if (g.gate) { g.gate.opening = true; g.gate.open = 1; } }
      for (const f of w.fossils) if (f.group.done) f.t0 = -99;
      const G = this.G; for (const k of ['turtle', 'nautilus']) if (G[k].group.done) { G[k].state = 'awake'; G[k].t = 60; this.power++; }
      if (G.ribbon.group.done) { const R = G.ribbon; this.power++; R.t = 60; if (d.zs[3]) { R.state = 'cruise'; R.s = R.sLap0 + YZ.RIB.len + 260; R.v = 95; } else { R.state = 'wait'; R.s = R.sWait; } }
      const W = G.whale; W.parts.forEach((p, i) => { if (p.done) W.partT[i] = -99; }); W.round.locked = !W.parts.every(p => p.done); W.group.locked = !W.round.done; W.rT = this.t; if (W.group.done) { W.state = 'awake'; W.t = 60; this.power++; } this.setPower();
      w.gulpers.forEach((u, i) => { const b = (d.gul || [])[i]; if (b === undefined) return; if (b === '-') { u.belly = []; u.state = 'free'; u.lit = true; } else u.belly = b.split('').map(c => ({ type: T[c] || 'fish', v: 0 })); });
      for (const k of d.known || []) this.known[k] = true; this.crystals = (d.cry || []).map(c => ({ seed: c[0], n: c[1], zone: c[2], kinds: c[3] })); this.gems = this.crystals.reduce((a, c) => a + YZ.gemsFor(c.n), 0); this.best = d.best || 0; this.fires = d.fires || 0; this.playTime = d.pt || 0; (d.zs || []).forEach((v, z) => { if (v) this.zoneSeen[z] = true; }); this.ended = !!d.end; this.uiStep = d.step || 0; this.setGrowth(true); if (this.known.ship) { const S = w.ships[0]; S.awake = true; S.t0 = -99; }
      const h = this.head; h.x = d.pos[0]; h.y = d.pos[1]; if (w.sd(h.x, h.y) < 26) { h.x = w.start.x; h.y = w.start.y; } this.trail.reset(h.x, h.y, 0, 60);
      const F = d.fol || ''; for (let i = 0; i + 1 < F.length; i += 2) { const f = this.addFollower(T[F[i]] || 'fish', h.x, h.y, 0, true); f.v = +F[i + 1] % Math.max(1, f.K.vars); }
      (d.sch || []).forEach((n, z) => { const g = z === 2 ? YZ.RIB.at(G.ribbon, 400, 0) : z ? G.nautilus : G.turtle; if (this.schools[z]) for (let i = 0; i < n; i++) this.schools[z].push({ type: 'fish', K: YZ.KINDS.fish, x: g.x + Math.cos(i) * 500, y: g.y + Math.sin(i) * 300, ang: 0, v: i % 3, ph: i, litT: 0 }); });
      if (G.turtle.state !== 'sleep') for (let i = 0; i < 2; i++) this.turtle(G.turtle, .01); return true;
    },
    /** 海をはじめの、灯のない姿にもどす */
    clear() {
      const w = this.w, h = this.head; for (const n of w.nodes) { n.lit = false; n.litT = -99; n.tT = undefined; } for (const s of w.sleepers) { s.gone = false; s.as = null; } for (const g of w.groups) { g.done = false; g.rdT = undefined; for (const l of g.lamps) { l.litUntil = -1; l.litT = -99; l.mT = undefined; l.x = l.lx; l.y = l.ly; } } for (const g of w.gates) { g.open = 0; g.opening = false; g.bT = undefined; } for (const f of w.fossils) f.t0 = undefined;
      for (const u of w.gulpers) { u.belly = u.b0.map(t => ({ type: t, v: 0 })); Object.assign(u, { x: u.hx, y: u.hy, vx: 0, vy: 0, ang: 0, state: 'lurk', t: 0, rest: 1.5, lit: false, litT: -99, mouth: 0 }); }
      for (const g of w.giants) { Object.assign(g, { state: 'sleep', t: 0, x: g.hx, y: g.hy, rot: 0, sc: 1, alpha: 1, eng: 0, rise: false, partT: {} }); } YZ.RIB.build(this.G.ribbon); this.G.whale.group.locked = this.G.whale.round.locked = true; Object.assign(this.G.whale.round, { tries: 0, hold: this.G.whale.round.hold0 }); Object.assign(this.G.whale, { rOn: 0, rF: 0, rD: 0, bt: 1, eyeT: 0 });
      this.fol = []; this.chains = []; this.loose = []; this.crystals = []; this.gems = 0; this.known = {}; this.schools = [[], [], []]; this.zoneSeen = {}; this.zone = -1; this.ride = null; this.finale = null; this.power = 0; this.partial = 0; this.best = 0; this.fires = 0; this.playTime = 0; this.ended = false; this.uiStep = 0; this.lv = 0; this.bestP = this.vow = this.pledge = this.want = null; this.fireBuf = 0; w.ships[0].awake = false; this.setPower();
      Object.assign(h, { x: w.start.x, y: w.start.y, vx: 0, vy: 0, ang: 0, face: 1, cool: 0, flare: 0, out: 0 }); this.trail.reset(h.x, h.y, 0, 60); this.ev = [];
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
