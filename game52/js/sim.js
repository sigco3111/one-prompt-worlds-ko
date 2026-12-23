'use strict';
/* ほねおこし ― 掘る・転がる・鳴らす。描画も音も知らない、ルールだけの部分。1/120 秒ずつ進む。 */
(function (root) {
  const HO = root.HO, U = HO.U, W = HO.W;
  const T = HO.T = {
    WALK: 205, WG: 1500, JUMP: 480, CLIMB: 165, R: 14,
    BG: 1250, BR: 17, LEAN: 140, BRAKE: 420, AIRLEAN: 420, LEANCAP: 110, HOP: 380, ACC: 60, MAX: 1150,
    ROCKV: 740, ROCKV_GON: 420, PLOWV: 330,
    BOOST: 780, RIDEBOOST: 850, KICK: 6, DRAG: 0.0005,
    REACH: 98, BITE: 0.155,
    LV: [14, 45, 95, 160, 240], HARD: [1, 1.1, 1.28, 1.32, 1.25, 1.42, 1]
  };
  const DT = HO.DT = 1 / 120;

  class Sim {
    constructor(save) {
      this.g = W.build();
      this.ev = [];
      this.time = 0;
      this.phase = 'dig';
      const g = this.g;
      this.bst = g.secs.map((S) => new Uint8Array(S.bones.length));     // 0 土の中 / 1 出ている / 2 灯っている
      this.awake = [0, 0, 0, 0, 0, 0];
      this.breath = [0, 0, 0, 0, 0, 0];
      this.palSt = g.pals.map(() => 0);
      this.palP = g.pals.map(() => 0);
      this.looseSt = g.loose.map(() => 0);                              // 0 / 1 飛んでいる / 2 はまった
      this.looseT = g.loose.map(() => 0);
      this.findSt = g.finds.map(() => 0);                              // 掘りあてもの 0 / 1
      this.rockSt = g.rocks.map(() => 1);
      this.crySt = g.crystals.map(() => 1);
      this.blaSt = g.blasts.map(() => 1);
      this.ambSt = g.amber.map(() => 0);                                // 0 土の中 / 1 出た / 2 拾った
      this.loosePick = [];                                              // 飛び散ったこはく
      this.timers = [];
      this.amber = 0; this.level = 0;
      this.stat = { time: 0, bites: 0, notes: 0, rocks: 0, crystals: 0, best: 0, rideNotes: 0, sparks: 0, rideTime: 0 };
      this.sparks = [];
      this.cleared = 0;
      this.p = { x: 1190, y: W.surf(1190) - 14, vx: 0, vy: 0, ball: false, ground: 0, gx: 0, gy: -1, face: 1, climb: 0, spin: 0, spd: 0, onRail: null, railT: 0, hopT: 0, drop: 0, glide: 0, wind: 0, cur: null, stillT: 0, swing: 0, aimx: 1, aimy: 0, fast: 0 };
      this.biteT = 0; this.jbuf = 0; this.coy = 0;
      this.run = null; this.chain = 0;
      this.dirty = null;
      this.buildRailIndex();
      g.secs.forEach((S, k) => S.bones.forEach((b, i) => { if (b.pre) this.bst[k][i] = (b.counted ? 1 : (k === 0 ? 1 : 1)); }));
      if (save) this.load(save);
      this.dirtyAll();
    }
    emit(t, o) { o = o || {}; o.t = t; this.ev.push(o); }
    dirtyAll() { this.dirty = [0, 0, W.GW - 1, W.GH - 1]; this.bedDirty = true; }
    mark(x, y, r) {
      const i0 = Math.max(0, Math.floor((x - r) / 10) - 1), i1 = Math.min(W.GW - 1, Math.ceil((x + r) / 10) + 1);
      const j0 = Math.max(0, Math.floor((y - r - W.GY0) / 10) - 1), j1 = Math.min(W.GH - 1, Math.ceil((y + r - W.GY0) / 10) + 1);
      if (!this.dirty) this.dirty = [i0, j0, i1, j1];
      else { const d = this.dirty; d[0] = Math.min(d[0], i0); d[1] = Math.min(d[1], j0); d[2] = Math.max(d[2], i1); d[3] = Math.max(d[3], j1); }
    }

    /* ---------- 骨の面 ---------- */
    buildRailIndex() {
      const H = this.idx = new Map();
      this.g.secs.forEach((S, k) => S.pts.forEach((p, i) => {
        const key = (Math.floor(p.x / 80) * 1000) + Math.floor((p.y + 400) / 80);
        let a = H.get(key); if (!a) H.set(key, a = []);
        a.push(k * 10000 + i);
      }));
      this.g.secs.forEach((S) => { S.boneAt = S.pts.map(() => -1); S.bones.forEach((b) => { const i0 = Math.ceil((b.s - b.len / 2) / S.step - 0.01), i1 = Math.floor((b.s + b.len / 2) / S.step + 0.01); for (let i = Math.max(0, i0); i <= Math.min(S.pts.length - 1, i1); i++) S.boneAt[i] = b.i; }); });
      // 頭の骨の上（椎骨のない区間）も転がれる
    }
    isMissing(k, bi) { const b = this.g.secs[k].bones[bi]; if (!b.missing) return false; const L = this.g.loose.find((q) => q.sec === k && q.bone === bi); return this.looseSt[L.i] !== 2; }
    rail(x, y, maxd) {
      const cx = Math.floor(x / 80), cy = Math.floor((y + 400) / 80);
      let best = null, bd = maxd * maxd;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const L = this.idx.get((cx + a) * 1000 + cy + b);
        if (!L) continue;
        for (const id of L) {
          const p = this.g.secs[(id / 10000) | 0].pts[id % 10000];
          if (p.air) continue;
          const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
          if (d < bd) { bd = d; best = id; }
        }
      }
      if (best === null) return null;
      const k = (best / 10000) | 0, i = best % 10000, S = this.g.secs[k], p = S.pts[i];
      const u = (x - p.x) * p.tx + (y - p.y) * p.ty;
      if ((i === 0 && u < -3) || (i === S.pts.length - 1 && u > 3)) return null;
      const j = u >= 0 ? Math.min(S.pts.length - 1, i + 1) : Math.max(0, i - 1);
      const q = S.pts[j], f = U.clamp(Math.abs(u) / S.step, 0, 1);
      let nx = p.nx + (q.nx - p.nx) * f, ny = p.ny + (q.ny - p.ny) * f;
      const l = U.hyp(nx, ny) || 1; nx /= l; ny /= l;
      const px = p.x + (q.x - p.x) * f, py = p.y + (q.y - p.y) * f;
      const bi = S.boneAt[i];
      if (bi >= 0 && this.isMissing(k, bi)) return null;
      return { sec: k, i, s: p.s + u, d: (x - px) * nx + (y - py) * ny, nx, ny, tx: p.tx, ty: p.ty, bone: bi };
    }

    /* 最後の転がり：骨から外れたまま進めなくなったら、竜の風が背骨の上へ運びもどす */
    carry(dt, rail, touched, sp) {
      const p = this.p;
      const go = (k, i) => { const m = k * 1e4 + i; if (m > (p.best || 0) + 2) { p.best = m; p.bestT = 0; } };
      p.bestT = (p.bestT || 0) + dt;
      if (rail) { p.rs = [rail.sec, rail.i]; p.offT = 0; go(rail.sec, rail.i); if (p.bestT < 6) return; }
      if ((p.wind || !p.rs) && p.bestT < 6) { p.offT = 0; return; }
      if (!p.rs) p.rs = [0, 0];
      // いまいる所に近い背骨（来た道より先のものだけ）
      let near = null, bd = 420;
      for (let k = p.rs[0]; k <= Math.min(5, p.rs[0] + 1); k++) this.g.secs[k].pts.forEach((q, i) => { if (q.air || (k === p.rs[0] && i < p.rs[1])) return; const d = U.hyp(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; near = [k, i]; } });
      if (near && bd < 170 && !touched) go(near[0], near[1]);
      if (p.bestT > 6) { near = [Math.floor(p.best / 1e4), p.best % 1e4 + 24]; p.offT = 9; p.best += 24; }      // 進まないまま時間がたったら、少し先へ
      else if (near && bd < 170 && !touched && sp > 140) { p.offT = 0; return; }     // 背骨のそばを飛んでいるあいだは、そのまま
      p.offT = (p.offT || 0) + dt * (touched || sp < 140 ? 2 : 1);
      if (p.offT < 1.5) return;
      let [k, i] = near || p.rs; i += near ? 2 : 6; while (this.g.secs[k].pts[i] && this.g.secs[k].pts[i].air) i++;
      if (i >= this.g.secs[k].pts.length - 2) { if (k < 5) { k++; i = 6; } else i = this.g.secs[k].pts.length - 3; }
      const q = this.g.secs[k].pts[i];
      this.emit('carry', { x: p.x, y: p.y, tx: q.x + q.nx * 24, ty: q.y + q.ny * 24 });
      p.x = q.x + q.nx * 24; p.y = q.y + q.ny * 24; p.vx = q.tx * 460; p.vy = q.ty * 460; p.offT = 0; p.rs = [k, i]; p.bestT = 0;
    }

    /* 風の道（骨のとぎれた所）。近くにいれば、道に沿う向きを返す */
    airPath(x, y, maxd) {
      const cx = Math.floor(x / 80), cy = Math.floor((y + 400) / 80);
      let best = null, bd = maxd * maxd;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
        const L = this.idx.get((cx + a) * 1000 + cy + b);
        if (L) for (const id of L) { const p = this.g.secs[(id / 10000) | 0].pts[id % 10000]; if (!p.air) continue; const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; best = p; } }
      }
      return best;
    }

    /* ---------- 地面との当たり ---------- */
    solid(x, y) { return this.g.solid(x, y); }
    ground(x, y, r) {
      let bt = r, bx = 0, by = 0, hit = false;
      for (let a = 0; a < 20; a++) {
        const c = COS[a], s = SIN[a];
        if (this.solid(x + c * r, y + s * r) <= 127.5 && this.solid(x + c * r * 0.6, y + s * r * 0.6) <= 127.5) continue;
        let t = r * 0.15;
        while (t < r && this.solid(x + c * t, y + s * t) <= 127.5) t += 2;
        // 境目を細かく
        let lo = t - 2, hi = t;
        for (let k = 0; k < 4; k++) { const m = (lo + hi) / 2; if (this.solid(x + c * m, y + s * m) > 127.5) hi = m; else lo = m; }
        if (hi < bt) { bt = hi; bx = c; by = s; hit = true; }
      }
      if (!hit) return null;
      const qx = x + bx * bt, qy = y + by * bt;
      let nx = this.solid(qx - 5, qy) - this.solid(qx + 5, qy), ny = this.solid(qx, qy - 5) - this.solid(qx, qy + 5);
      const l = U.hyp(nx, ny);
      if (l > 4) { nx = nx / l * 0.7 - bx * 0.3; ny = ny / l * 0.7 - by * 0.3; } else { nx = -bx; ny = -by; }
      const m = U.hyp(nx, ny) || 1;
      return { nx: nx / m, ny: ny / m, pen: r - bt, x: qx, y: qy };
    }

    /* ---------- 1歩 ---------- */
    step(inp) {
      const p = this.p, dt = DT;
      this.time += dt;
      if (this.phase !== 'end') this.stat.time += dt;
      if (this.phase === 'ride') this.stat.rideTime += dt;
      for (let i = this.timers.length - 1; i >= 0; i--) { const q = this.timers[i]; q.t -= dt; if (q.t <= 0) { this.timers.splice(i, 1); q.f(); } }
      if (this.phase === 'end') { this.pickups(dt); return; }
      if (p.drop > 0) p.drop -= dt;
      if (inp.roll) { if (p.ball) this.uncurl(); else this.curl(); }
      if (inp.dig && p.ball && !this.lockBall) this.uncurl();
      this.jbuf = inp.jump ? 0.12 : Math.max(0, this.jbuf - dt);
      const ax = inp.aimx - p.x, ay = inp.aimy - (p.y - 6), al = U.hyp(ax, ay) || 1;
      p.aimx = ax / al; p.aimy = ay / al;
      p.wind = 0;
      for (const w of W.WINDS) if (this.windOn(w) && p.x > w.x0 && p.x < w.x1 && p.y > w.y0 && p.y < w.y1) p.wind = 1;
      if (p.ball) this.ball(inp, dt); else this.walk(inp, dt);
      p.x = U.clamp(p.x, 84, W.X1 - 84);
      if (p.y > W.Y1 - 40) { p.y = W.Y1 - 120; p.vy = 0; }
      if (p.y < W.GY0 - 260) { p.y = W.GY0 - 260; p.vy = Math.max(0, p.vy); }
      this.biteT -= dt;
      if (p.swing > 0) p.swing = Math.max(0, p.swing - dt / 0.155);
      if (inp.dig && !p.ball && this.biteT <= 0) { this.biteT = T.BITE; this.bite(); }
      this.pickups(dt);
      for (const q of this.g.loose) if (q.float && !this.looseSt[q.i] && this.floatNear(q)) { this.looseSt[q.i] = 1; this.looseT[q.i] = 0; this.emit('loose', { i: q.i, x: q.x, y: q.y, sec: q.sec, float: 1 }); }   // 風に舞う骨は、飛びこんでつかむ
      for (let i = 0; i < this.looseSt.length; i++) if (this.looseSt[i] === 1) { this.looseT[i] += dt / (this.g.loose[i].float ? 0.75 : 1.5); if (this.looseT[i] >= 1) this.placeLoose(i); }
      if (this.phase === 'dig' && this.awake[5] && this.g.layerAt(p.x, p.y) === 6 && p.x < 1330) { this.phase = 'head'; this.emit('headroom'); }
    }
    windOn(w) { return true; }

    curl() {
      const p = this.p;
      if (this.palSt[0] !== 2) { this.emit('nocurl'); return; }
      p.ball = true; p.hopT = 0; p.stillT = 0;
      this.run = null; this.chain = 0;
      this.emit('curl', { x: p.x, y: p.y });
    }
    uncurl() {
      const p = this.p;
      p.ball = false; p.ground = 0; this.coy = 0.1;
      p.vx = U.clamp(p.vx, -340, 340); p.vy = U.clamp(p.vy, -420, 300);
      this.endRun();
      this.emit('uncurl', { x: p.x, y: p.y });
    }
    endRun() { this.stat.best = Math.max(this.stat.best, this.chain); this.run = null; this.chain = 0; }

    walk(inp, dt) {
      const p = this.p;
      const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
      if (dir) p.face = dir;
      if (inp.dig) p.face = p.aimx >= 0 ? 1 : -1;
      if (inp.down && p.ground && p.onRail) { p.drop = 0.28; p.ground = 0; }
      const want = dir * T.WALK * (inp.dig ? 0.86 : 1);
      if (p.ground) {
        let tx = -p.gy, ty = p.gx;
        const vt = p.vx * tx + p.vy * ty;
        const a = (dir ? 2100 : 2600) * dt;
        const nv = vt + U.clamp(want - vt, -a, a);
        p.vx = tx * nv - p.gx * 26; p.vy = ty * nv - p.gy * 26;
        this.coy = 0.1;
      } else {
        const a = 1250 * dt;
        p.vx += U.clamp(want - p.vx, -a, a);
        p.vy += T.WG * dt;
        this.coy -= dt;
        p.glide = 0;
        if (this.palSt[2] === 2 && inp.jumpHeld && p.vy > 70 && !p.climb) { p.vy = U.damp(p.vy, 80, 14, dt); p.glide = 1; }
        if (p.vy > 760) p.vy = 760;
      }
      if (p.wind) { p.vy += (-330 - p.vy) * Math.min(1, 7 * dt) - T.WG * dt * (p.ground ? 0 : 1); p.ground = 0; }
      const up = inp.dig && inp.jumpHeld && p.aimy < -0.35;                     // Space を押したまま上を掘る：とびつき、のぼりつづける
      if (up && p.ground && p.hopT <= 0) this.jbuf = 0.05;
      if (this.jbuf > 0 && (p.ground || this.coy > 0)) {
        p.vy = -T.JUMP; this.jbuf = 0; this.coy = 0; p.ground = 0; p.hopT = 0.14;
        this.emit('jump', { x: p.x, y: p.y });
      }
      if (p.climb > 0) p.climb -= dt;
      if (p.hopT > 0) p.hopT -= dt;
      const wasG = p.ground, wasV = p.vy;
      p.ground = 0; p.onRail = null;
      const n = Math.max(1, Math.ceil(U.hyp(p.vx, p.vy) * dt / 3));
      let wall = 0, lip = null;
      for (let k = 0; k < n; k++) {
        p.x += p.vx * dt / n; p.y += p.vy * dt / n;
        for (let it = 0; it < 3; it++) {
          const c = this.ground(p.x, p.y, T.R);
          if (!c) break;
          p.x += c.nx * c.pen * 0.85; p.y += c.ny * c.pen * 0.85;
          this.wcontact(c.nx, c.ny);
          if (Math.abs(c.nx) > 0.62) wall = -Math.sign(c.nx);
          if (c.ny > 0.3) lip = c;
        }
        for (const o of this.g.rocks) if (this.rockSt[o.i]) {
          const dx = p.x - o.x, dy = p.y - o.y, d = U.hyp(dx, dy);
          if (d < o.r + T.R && d > 0) { const nx = dx / d, ny = dy / d; p.x += nx * (o.r + T.R - d); p.y += ny * (o.r + T.R - d); this.wcontact(nx, ny); if (Math.abs(nx) > 0.62) wall = -Math.sign(nx); }
        }
        if (p.drop <= 0) {
          const r = this.rail(p.x, p.y, 70);
          if (r && r.d > -2 && r.d < T.R && p.vx * r.nx + p.vy * r.ny < 40) {
            const push = Math.min(4, T.R - r.d);
            p.x += r.nx * push; p.y += r.ny * push;
            this.wcontact(r.nx, r.ny); p.onRail = r;
            if (Math.abs(r.nx) > 0.62) wall = -Math.sign(r.nx);
          }
        }
      }
      // 壁をよじのぼる
      if (inp.jumpHeld && p.hopT <= 0 && !p.wind) {
        let w = wall;
        if (!w && dir) { const c = this.ground(p.x + dir * 5, p.y, T.R); if (c && Math.abs(c.nx) > 0.5) w = -Math.sign(c.nx); }
        if (!w && up) for (const d of [p.face, -p.face]) { const c = this.ground(p.x + d * 15, p.y, T.R); if (c && Math.abs(c.nx) > 0.5) { w = -Math.sign(c.nx); break; } }
        if (lip && (w || dir) && this.time > (p.lipT || 0)) { p.lipT = this.time + 0.09; const c = lip; if (this.g.sampBed(c.x - c.nx * 5, c.y - c.ny * 5) < 110 && this.dig(c.x - c.nx * 3, c.y - c.ny * 3, 13) > 0.2) this.emit('plow', { x: c.x, y: c.y, layer: this.g.layerAt(c.x, c.y), cut: 1, v: 200 }); }   // 土のひさしは、のぼると崩れる
        if (w && (dir === w || !dir) && (dir || p.climb > 0 || up)) {
          p.vy = Math.min(p.vy, -T.CLIMB); p.vx = w * 60; p.climb = 0.12; p.ground = 0; p.face = w; p.glide = 0;
        }
      }
      if (!wasG && p.ground && wasV > 260) this.emit('land', { x: p.x, y: p.y + T.R, v: wasV });
      p.spd = U.hyp(p.vx, p.vy);
    }
    wcontact(nx, ny) {
      const p = this.p;
      const vn = p.vx * nx + p.vy * ny;
      if (vn < 0) { p.vx -= nx * vn; p.vy -= ny * vn; }
      if (ny < -0.45) { p.ground = 1; p.gx = nx; p.gy = ny; }
    }

    ball(inp, dt) {
      const p = this.p, g = this.g;
      const lean = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
      p.glide = 0;
      const ride = this.phase === 'ride';
      if (p.hopT > 0) p.hopT -= dt;
      if (p.railT > 0) p.railT -= dt;
      this.coy = Math.max(0, this.coy - dt);
      if (p.swimT > 0) {                               // ルーの力で土を泳ぐ：沈みにくく、傾けた向き・Space の上・S の下へ曲がれる
        p.swimT -= dt; const near = this.rail(p.x, p.y, 120);
        if (near && near.ny < 0 && !inp.jumpHeld) p.vy += T.BG * dt;     // 真下に骨があれば、そちらへ下りる
        else p.vy = U.damp(p.vy, inp.jumpHeld ? -240 : inp.down ? 300 : 60, 4, dt);
      } else p.vy += T.BG * dt;
      if (p.onRail) { const r = p.onRail; const s = (r.tx >= 0 ? 1 : -1) * lean; if (lean) { const k = (p.vx * r.tx + p.vy * r.ty) * s < -30 ? T.BRAKE : T.LEAN; p.vx += r.tx * s * k * dt; p.vy += r.ty * s * k * dt; } }
      else if (lean * p.vx < 700) p.vx += lean * (p.wind ? T.LEAN : T.AIRLEAN) * dt;      // 宙では、前にも後ろにも向きを変えられる
      const air = p.onRail ? null : this.airPath(p.x, p.y, 130);
      if (air) {                                       // 竜のねいきに乗る：道の上へ引き寄せられ、進んでいる向きへ運ばれる
        const s = p.vx * air.tx + p.vy * air.ty >= 0 ? 1 : -1;
        const v = Math.max(440, Math.min(600, Math.abs(p.vx * air.tx + p.vy * air.ty)));
        const off = (p.x - air.x) * air.nx + (p.y - air.y) * air.ny - 24;
        const wx = air.tx * s * v - air.nx * off * 5, wy = air.ty * s * v - air.ny * off * 5;
        const q = Math.min(1, 9 * dt);
        p.vx += (wx - p.vx) * q; p.vy += (wy - p.vy) * q - T.BG * dt; p.wind = 2;
      } else if (p.wind) p.vy += (-300 - p.vy) * Math.min(1, 7 * dt) - T.BG * dt;
      if (this.jbuf > 0 && this.coy > 0) {
        p.vx += p.gx * T.HOP; p.vy += p.gy * T.HOP;
        this.jbuf = 0; this.coy = 0; p.hopT = 0.22; p.hopA = this.time; p.hopV = p.spd; this.emit('hop', { x: p.x, y: p.y });
      }
      if (!p.onRail && this.coy <= 0 && this.palSt[2] === 2 && inp.jumpHeld && p.vy > 60) { p.vy = U.damp(p.vy, 70, 12, dt); p.glide = 1; }
      let sp = U.hyp(p.vx, p.vy);
      if (sp > T.MAX) { p.vx *= T.MAX / sp; p.vy *= T.MAX / sp; sp = T.MAX; }
      p.fast = sp;
      const n = Math.max(1, Math.ceil(sp * dt / 3));
      const h = dt / n;
      let rail = null, touched = false;
      for (let k = 0; k < n; k++) {
        p.x += p.vx * h; p.y += p.vy * h;
        // 骨の上
        const r = this.rail(p.x, p.y, 90);
        if (r && r.d > -3 && r.d < T.BR + 14) {
          const vn = p.vx * r.nx + p.vy * r.ny;
          if (r.d < T.BR && vn < 60) {
            const push = Math.min(4, T.BR - r.d);
            p.x += r.nx * push; p.y += r.ny * push;
            if (vn < 0) { if (vn < -300) this.emit('land', { x: p.x - r.nx * 17, y: p.y - r.ny * 17, v: -vn, bone: 1 }); p.vx -= r.nx * vn; p.vy -= r.ny * vn; }
            rail = r; touched = true; p.gx = r.nx; p.gy = r.ny; this.coy = 0.12;
          } else if (p.hopT <= 0 && vn > -80 && vn < 170) { p.vx -= r.nx * 1500 * h; p.vy -= r.ny * 1500 * h; rail = rail || r; }
        }
        // 岩
        for (const o of g.rocks) if (this.rockSt[o.i]) {
          const dx = p.x - o.x, dy = p.y - o.y, d = U.hyp(dx, dy);
          if (d < o.r + T.BR && d > 0) this.hitRock(o, dx / d, dy / d, o.r + T.BR - d);
        }
        // 土と岩盤
        for (let it = 0; it < 3; it++) {
          const c = this.ground(p.x, p.y, T.BR);
          if (!c) break;
          const vn = p.vx * c.nx + p.vy * c.ny, s0 = U.hyp(p.vx, p.vy);
          const bed = g.sampBed(c.x - c.nx * 5, c.y - c.ny * 5) > 110;
          const swim = this.palSt[4] === 2 && !ride;
          if (!bed && s0 > (swim ? 190 : T.PLOWV) && vn < -(swim ? 50 : 105)) {
            const cut = this.dig(p.x + p.vx / s0 * 9, p.y + p.vy / s0 * 9, T.BR + 8);
            if (cut > 0.3) {
              const L = g.layerAt(p.x, p.y);
              const k2 = Math.exp(-cut * (swim ? 0.0035 : 0.028) * T.HARD[L]);
              p.vx *= k2; p.vy *= k2;
              if (swim) p.swimT = 0.1;
              this.emit('plow', { x: c.x, y: c.y, layer: L, cut, v: s0 });
              continue;
            }
          }
          if (swim && !bed && lean && c.nx * lean < -0.25 && s0 < 200) { p.vx += lean * 1500 * dt; p.swimT = 0.12; if (c.ny > -0.75) this.dig(p.x + lean * 12, p.y - 2, T.BR + 7); }   // ルー：止まりかけても、傾けた向きの土へもぐれる
          p.x += c.nx * c.pen * 0.85; p.y += c.ny * c.pen * 0.85;
          if (vn < 0) {
            const e = vn < -240 ? 0.2 : 0;
            p.vx -= c.nx * vn * (1 + e); p.vy -= c.ny * vn * (1 + e);
            if (vn < -240) { this.emit('land', { x: c.x, y: c.y, v: -vn, bed: bed ? 1 : 0 }); if (bed) this.checkGate(c.x, c.y, -vn); }
          }
          touched = true;
          if (c.ny < 0.2) { p.gx = c.nx; p.gy = c.ny; this.coy = 0.12; }
        }
        this.touchThings();
      }
      sp = U.hyp(p.vx, p.vy);
      p.onRail = rail;
      if (rail && p.hopA && p.hopT <= 0) {            // 跳ねて骨に着地すると、和音が鳴って、少し勢いがつく
        const air = this.time - p.hopA; p.hopA = 0;
        if (air > 0.26 && rail.bone >= 0) { const s = Math.max(1, U.hyp(p.vx, p.vy)), f = Math.max(1, Math.min(960, Math.max(s, (p.hopV || 0) * .98) + T.ACC) / s); p.vx *= f; p.vy *= f; sp = s * f; const S = g.secs[rail.sec], b = S.bones[rail.bone]; if (ride) this.stat.rideHops = (this.stat.rideHops || 0) + 1; this.stat.hopped = 1; this.emit('accent', { sec: rail.sec, k: b.k, v: sp, x: b.x + b.nx * 10, y: b.y + b.ny * 10 }); }
      }
      if (ride) this.carry(dt, rail, touched, sp);
      if (rail) {
        p.railT = 0.12;
        const S = g.secs[rail.sec];
        const bi = rail.bone;
        const lit = bi < 0 ? this.awake[5] : this.bst[rail.sec][bi] === 2 && !(this.run && this.run.fresh.has(rail.sec * 100 + bi) && !ride);   // いま灯したばかりの骨は、まだ押してくれない
        if (sp > 1) {
          const inPipe = rail.s < S.headS - 40;
          let f = Math.exp(-(0.05 + sp * T.DRAG) * dt);
          const back = ride && (p.vx * rail.tx + p.vy * rail.ty) < 0;
          if (lit && !(inPipe && !ride) && !back) {
            const fw = lean * Math.sign(p.vx || 1);         // 進む向きへ傾けると、もっと速く。逆へ傾けると、ゆっくりになる
            const cap = (ride ? T.RIDEBOOST : T.BOOST) + (fw > 0 ? T.LEANCAP : fw < 0 ? (ride ? -330 : -200) : 0);
            if (sp > 40 && sp < cap) f *= (sp + (ride ? 1000 : 700) * dt) / sp;
          }
          p.vx *= f; p.vy *= f;
          if (ride && back && !inPipe) { p.vx += rail.tx * 900 * dt; p.vy += rail.ty * 900 * dt; }
          if (ride && sp < 260) { p.vx += rail.tx * 700 * dt; p.vy += rail.ty * 700 * dt; }
        }
        if (bi >= 0 && rail.d < T.BR + 22) this.touchBone(rail.sec, bi, sp);
        if (ride && rail.sec === 5 && rail.s > S.len - 60) this.finale();
      } else if (touched) { const f = Math.exp(-0.42 * dt); p.vx *= f; p.vy *= f; }
      else {
        const f = Math.exp(-0.03 * dt); p.vx *= f; p.vy *= f;
        const r = this.rail(p.x, p.y, 124);            // 跳ねていても、近くを通れば骨は鳴る
        if (r && r.bone >= 0 && r.d > 0 && r.d < 112) this.touchBone(r.sec, r.bone, sp);
      }
      p.ground = touched || rail ? 1 : 0;
      p.spd = U.hyp(p.vx, p.vy);
      const tv = rail || touched ? (p.vx * -p.gy + p.vy * p.gx) : p.spinv || 0;
      p.spinv = tv; p.spin += tv / T.BR * dt;
      if (Math.abs(p.vx) > 20) p.face = p.vx > 0 ? 1 : -1;
      if (p.spd < 36) { p.stillT += dt; if (p.stillT > 0.7 && this.run) this.endRun(); } else p.stillT = 0;
    }

    /* ---------- 骨を鳴らす・灯す ---------- */
    touchBone(k, i, sp) {
      const p = this.p, S = this.g.secs[k], b = S.bones[i];
      if (p.cur === k * 100 + i && this.run) return;
      if (sp < (i === S.head ? 20 : 60)) return;     // 節の頭では、ころがりだしの遅い勢いでも鳴る
      let st = this.bst[k][i];
      if (st === 0) { this.expose(k, i, true); st = this.bst[k][i]; if (st === 0) return; }
      if (!this.run) {
        this.run = { set: [new Set(), new Set(), new Set(), new Set(), new Set(), new Set()], fresh: new Set() };
        if (i > S.head && i <= S.head + 2) for (let j = S.head; j < i; j++) if (this.bst[k][j]) { p.cur = -1; this.touchBone(k, j, Math.max(60, sp)); }   // 頭のすぐ先から転がりだしても、頭の骨から数える
      }
      p.cur = k * 100 + i;
      this.chain++; this.stat.notes++;
      if (this.phase === 'ride') this.stat.rideNotes++;
      let first = false;
      if (st === 1 && b.counted) {
        first = true; this.bst[k][i] = 2; this.run.fresh.add(k * 100 + i);
        const s = U.hyp(p.vx, p.vy);
        if (s < T.BOOST && s > 1) { const f = (s + T.KICK) / s; p.vx *= f; p.vy *= f; }
      }
      this.emit('note', { sec: k, i, k: b.k, v: sp, first, chain: this.chain, x: b.x, y: b.y });
      if (b.counted) {
        const R = this.run.set[k]; R.add(i);
        if (first) this.checkWake(k);
        if (R.size === S.count && !this.breath[k]) { this.breath[k] = 1; this.emit('breath', { sec: k }); this.burst(p.x, p.y - 20, 12); }
      }
    }
    litCount(k) { let n = 0; const S = this.g.secs[k]; for (const b of S.bones) if (b.counted && this.bst[k][b.i] === 2) n++; return n; }
    outCount(k) { let n = 0; const S = this.g.secs[k]; for (const b of S.bones) if (b.counted && this.bst[k][b.i] >= 1 && !this.isMissing(k, b.i)) n++; return n; }
    checkWake(k) { if (!this.awake[k] && this.litCount(k) === this.g.secs[k].count) this.wake(k); }
    wake(k) {
      this.awake[k] = 1;
      const S = this.g.secs[k], G = S.gate;
      for (const b of S.bones) this.bst[k][b.i] = 2;
      this.g.setSeal(k, false);
      for (const q of this.g.seals[k]) if (this.g.soil[q[0]] === 255 && q[2] < 128) this.g.soil[q[0]] = 0;
      for (let h = 16; h <= 70; h += 18) this.dig(G.px + G.nx * h, G.py + G.ny * h, 40);
      this.mark(G.x, G.y, 130); this.bedDirty = true;
      this.emit('wake', { sec: k, x: G.x, y: G.y });
    }
    checkGate(x, y, v) { for (let k = 0; k < 6; k++) if (!this.awake[k]) { const G = this.g.secs[k].gate; if (U.hyp(G.x - x, G.y - y) < G.r + 30) { this.emit('gatehit', { sec: k, x, y, left: this.g.secs[k].count - this.litCount(k) }); return; } } }

    /* ---------- 掘る ---------- */
    dig(x, y, r) { const c = this.g.brush(x, y, r); if (c > 0) { this.mark(x, y, r + 14); this.after(x, y, r); } return c; }
    bite() {
      const p = this.p, g = this.g;
      p.swing = 1;
      const ox = p.x, oy = p.y - 6, dx = p.aimx, dy = p.aimy;
      let hit = null, what = '';
      for (let t = 4; t <= T.REACH && !hit; t += 3) {
        const x = ox + dx * t, y = oy + dy * t;
        for (const o of g.crystals) if (this.crySt[o.i] === 1 && U.hyp(o.x - x, o.y - y) < o.r + 5) { this.shatter(o.i, 0); hit = [x, y, t]; what = 'cry'; break; }
        if (hit) break;
        for (const o of g.rocks) if (this.rockSt[o.i] && U.hyp(o.x - x, o.y - y) < o.r) { hit = [x, y, t]; what = 'rock'; break; }
        if (hit) break;
        for (const o of g.blasts) if (this.blaSt[o.i] === 1 && U.hyp(o.x - x, o.y - y) < o.r + 3) { this.ignite(o.i, 0.55, 0); hit = [x, y, t]; what = 'blast'; break; }
        if (hit) break;
        if (g.sampBed(x, y) > 127) { hit = [x, y, t]; what = 'bed'; } else if (g.sampSoil(x, y) > 127) { hit = [x, y, t]; what = 'soil'; }
      }
      if (!hit) { this.emit('swing', { x: ox + dx * T.REACH, y: oy + dy * T.REACH }); return; }
      if (what === 'rock' || what === 'bed') { this.emit('clang', { x: hit[0], y: hit[1], what }); return; }
      if (what !== 'soil') return;
      const L = g.layerAt(hit[0], hit[1]);
      const R = (25 + this.level * 2.2) * (this.palSt[5] === 2 ? 1.22 : 1);
      const adv = R * 0.7 * (1 + this.level * 0.13) / T.HARD[L];
      const cx = hit[0] + dx * (adv - R), cy = hit[1] + dy * (adv - R);
      const cut = this.dig(cx, cy, R);
      this.stat.bites++;
      this.emit('bite', { x: hit[0], y: hit[1], dx, dy, layer: L, cut });
      this.islands(cx, cy, R);
    }
    /* 削れたあとの確かめ（骨・こはく・化石が出たか） */
    after(x, y, r) {
      const g = this.g;
      const R = r + 60;
      for (let k = 0; k < 6; k++) {
        const S = g.secs[k];
        for (const b of S.bones) if (this.bst[k][b.i] === 0 && U.hyp(b.x + b.nx * 24 - x, b.y + b.ny * 24 - y) < R + 30) {
          let e = 0;
          for (let u = -1; u <= 1; u++) for (let h = 0; h < 3; h++) { const q = HH[h]; if (g.sampSoil(b.x + b.tx * u * b.len * 0.36 + b.nx * q, b.y + b.ty * u * b.len * 0.36 + b.ny * q) < 128) e++; }
          if (e >= 6) this.expose(k, b.i, false);
        }
      }
      for (const a of g.amber) if (this.ambSt[a.i] === 0 && Math.abs(a.x - x) < r + 12 && Math.abs(a.y - y) < r + 12 && g.sampSoil(a.x, a.y) < 128) { this.ambSt[a.i] = 1; this.emit('ambout', { x: a.x, y: a.y }); }
      g.pals.forEach((q, i) => {
        if (this.palSt[i] || U.hyp(q.x - x, q.y - y) > R + q.a) return;
        let e = 0;
        for (let a = 0; a < 20; a++) { const m = a < 13 ? 0.92 : 0.45, t = a * 0.4833 * (a < 13 ? 1 : 1.9); if (g.sampSoil(q.x + Math.cos(t) * q.a * m, q.y + Math.sin(t) * q.b * m) < 128) e++; }
        const was = this.palP[i]; this.palP[i] = Math.max(was, e / 20);
        if (e / 20 >= 0.5) { this.palSt[i] = 1; for (let u = -1; u <= 1; u++) g.brush(q.x + u * q.a * 0.55, q.y, q.b + 10); this.mark(q.x, q.y, q.a + q.b + 20); this.emit('palout', { i, x: q.x, y: q.y }); this.timers.push({ t: 1.5, f: () => { this.palSt[i] = 2; this.emit('pal', { i, x: q.x, y: q.y }); } }); }
      });
      g.finds.forEach((q, i) => { if (!this.findSt[i] && U.hyp(q.x - x, q.y - y) < R + 8) { this.findSt[i] = 1; g.brush(q.x, q.y, 34); this.mark(q.x, q.y, 50); this.emit('find', { i, x: q.x, y: q.y, sec: q.sec }); } });
      g.loose.forEach((q, i) => {
        if (q.float || this.looseSt[i] || U.hyp(q.x - x, q.y - y) > R + 40) return;
        let e = 0;
        for (let a = 0; a < 12; a++) { const m = a < 8 ? 34 : 14; if (g.sampSoil(q.x + Math.cos(a * 0.785) * m, q.y + Math.sin(a * 0.785) * m) < 128) e++; }
        if (e >= 5) { this.looseSt[i] = 1; this.looseT[i] = 0; this.emit('loose', { i, x: q.x, y: q.y, sec: q.sec }); }
      });
    }
    blocked(b) { for (const o of this.g.rocks) if (o.rail && this.rockSt[o.i] && U.hyp(o.x - b.x - b.nx * 24, o.y - b.y - b.ny * 24) < o.r + 4) return true; return false; }
    expose(k, i, rolling) {
      const S = this.g.secs[k], b = S.bones[i];
      if (this.bst[k][i] !== 0 || this.blocked(b)) return;
      if (!b.counted && !this.awake[k]) return;
      this.bst[k][i] = 1;
      for (let u = -2; u <= 2; u++) { const x = b.x + b.tx * u * b.len * 0.24 + b.nx * 27, y = b.y + b.ty * u * b.len * 0.24 + b.ny * 27; this.g.brush(x, y, 31); }
      if (b.counted) for (let u = 0; u < S.pts.length; u += 2) { const q = S.pts[u]; if (q.air && Math.abs(q.s - b.s) < 230) { this.g.brush(q.x + q.nx * 28, q.y + q.ny * 28, 34); this.mark(q.x, q.y, 60); } }   // 風の道の出入口もひらく
      this.mark(b.x, b.y, 110);
      this.emit('expose', { sec: k, i, k: b.k, x: b.x + b.nx * 10, y: b.y + b.ny * 10, rolling: rolling ? 1 : 0, miss: this.isMissing(k, i) ? 1 : 0 });
      this.after(b.x + b.nx * 27, b.y + b.ny * 27, 44);
    }
    placeLoose(i) {
      const q = this.g.loose[i], b = this.g.secs[q.sec].bones[q.bone];
      this.looseSt[i] = 2;
      this.emit('placed', { i, x: b.x, y: b.y, sec: q.sec });
      this.after(b.x + b.nx * 24, b.y + b.ny * 24, 30);
    }
    /* 周りを掘って切り離した土のかたまりは、まとめて崩れる */
    islands(x, y, r) {
      const g = this.g, GW = W.GW, GH = W.GH, soil = g.soil, bed = g.bed, LIM = 330;
      const seen = new Set();
      for (let a = 0; a < 12; a++) {
        const sx = Math.round((x + Math.cos(a * U.TAU / 12) * (r + 15)) / 10), sy = Math.round((y + Math.sin(a * U.TAU / 12) * (r + 15) - W.GY0) / 10);
        if (sx < 1 || sy < 1 || sx >= GW - 1 || sy >= GH - 1) continue;
        const id0 = sy * GW + sx;
        if (soil[id0] < 128 || bed[id0] > 127 || seen.has(id0)) continue;
        const comp = [id0]; seen.add(id0);
        let ok = true;
        for (let h = 0; h < comp.length && ok; h++) {
          const id = comp[h];
          for (const d of [1, -1, GW, -GW]) {
            const n = id + d;
            if (soil[n] < 128) continue;
            if (bed[n] > 127) { ok = false; break; }
            if (seen.has(n)) { if (!comp.includes(n)) { ok = false; break; } continue; }
            seen.add(n); comp.push(n);
            if (comp.length > LIM) { ok = false; break; }
          }
        }
        if (!ok) continue;
        let mx = 0, my = 0;
        const pts = [];
        for (const id of comp) { const cx = (id % GW) * 10, cy = ((id / GW) | 0) * 10 + W.GY0; mx += cx; my += cy; if (pts.length < 40 && (id * 7919) % 5 < 2) pts.push([cx, cy]); }
        mx /= comp.length; my /= comp.length;
        for (const id of comp) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) soil[id + j * GW + i] = Math.min(soil[id + j * GW + i], 0);
        let R = 0; for (const id of comp) R = Math.max(R, U.hyp((id % GW) * 10 - mx, ((id / GW) | 0) * 10 + W.GY0 - my));
        this.mark(mx, my, R + 20);
        this.emit('crumble', { x: mx, y: my, n: comp.length, pts, layer: g.layerAt(mx, my) });
        if (comp.length > 14) this.burst(mx, my, Math.min(6, 1 + (comp.length / 40 | 0)));
        this.after(mx, my, R + 10);
      }
    }

    /* ---------- 岩・水晶・はじけ石 ---------- */
    rockV() { return this.palSt[3] === 2 ? T.ROCKV_GON : T.ROCKV; }
    hitRock(o, nx, ny, pen) {
      const p = this.p, sp = U.hyp(p.vx, p.vy), vn = p.vx * nx + p.vy * ny;
      const need = o.kind === 'geode' ? 330 : this.rockV();
      if (sp >= need && vn < -sp * 0.2) { this.breakRock(o.i, 0); p.vx *= 0.88; p.vy *= 0.88; return; }
      p.x += nx * pen; p.y += ny * pen;
      if (vn < 0) {
        const e = vn < -120 ? 0.42 : 0;
        p.vx -= nx * vn * (1 + e); p.vy -= ny * vn * (1 + e);
        if (vn < -90) this.emit('rockhit', { i: o.i, x: o.x + nx * o.r, y: o.y + ny * o.r, v: sp, need, kind: o.kind });
      }
    }
    breakRock(i, step) {
      if (!this.rockSt[i]) return;
      const o = this.g.rocks[i];
      this.rockSt[i] = 0; this.stat.rocks++;
      this.emit('rockbreak', { i, x: o.x, y: o.y, r: o.r, kind: o.kind, vx: this.p.vx, vy: this.p.vy });
      this.dig(o.x, o.y, o.r + 6);
      this.burst(o.x, o.y, o.kind === 'geode' ? 14 : 5);
      if (o.rail) this.after(o.x, o.y, o.r + 30);
    }
    shatter(i, step) {
      if (this.crySt[i] !== 1) return;
      this.crySt[i] = 0; this.stat.crystals++;
      const o = this.g.crystals[i];
      this.emit('crystal', { i, x: o.x, y: o.y, step, hue: o.hue, r: o.r, ang: o.ang });
      this.burst(o.x, o.y, 1);
      const near = this.g.crystals.filter((q) => this.crySt[q.i] === 1 && U.hyp(q.x - o.x, q.y - o.y) < 124).sort((a, b) => U.hyp(a.x - o.x, a.y - o.y) - U.hyp(b.x - o.x, b.y - o.y));
      near.forEach((q, j) => { this.timers.push({ t: 0.075 * (j + 1), f: () => this.shatter(q.i, step + j + 1) }); });
    }
    ignite(i, fuse, step) {
      if (this.blaSt[i] !== 1) return;
      this.blaSt[i] = 2;
      const o = this.g.blasts[i];
      this.emit('fuse', { i, x: o.x, y: o.y, fuse });
      this.timers.push({ t: fuse, f: () => this.explode(i, step) });
    }
    explode(i, step) {
      if (this.blaSt[i] === 0) return;
      this.blaSt[i] = 0;
      const o = this.g.blasts[i], p = this.p;
      this.emit('blast', { i, x: o.x, y: o.y, step });
      this.dig(o.x, o.y, 92);
      this.islands(o.x, o.y, 92);
      for (const r of this.g.rocks) if (this.rockSt[r.i] && U.hyp(r.x - o.x, r.y - o.y) < 92 + r.r) this.breakRock(r.i, step + 1);
      for (const q of this.g.blasts) if (this.blaSt[q.i] === 1 && U.hyp(q.x - o.x, q.y - o.y) < 185) this.ignite(q.i, 0.11, step + 1);
      const dx = p.x - o.x, dy = p.y - o.y, d = U.hyp(dx, dy) || 1;
      if (d < 150) {
        if (p.ball && p.spd > 150) { const f = Math.min(1.25, 900 / p.spd); if (f > 1) { p.vx *= f; p.vy *= f; } }
        else { p.vx += dx / d * 260; p.vy += dy / d * 200 - 120; p.ground = 0; }
      }
      this.burst(o.x, o.y, 2);
    }
    touchThings() {
      const p = this.p;
      for (const o of this.g.crystals) if (this.crySt[o.i] === 1 && Math.abs(o.x - p.x) < 60 && U.hyp(o.x - p.x, o.y - p.y) < o.r + T.BR + 4) this.shatter(o.i, 0);
      for (const o of this.g.blasts) if (this.blaSt[o.i] === 1 && Math.abs(o.x - p.x) < 60 && U.hyp(o.x - p.x, o.y - p.y) < o.r + T.BR + 3 && p.spd > 120) this.ignite(o.i, 0.01, 0);
    }

    /* ---------- こはく ---------- */
    burst(x, y, n) {
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.5 + Math.sin(i * 12.9 + x) * 0.3, v = 150 + 90 * Math.abs(Math.sin(i * 78.2 + y)); this.loosePick.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, v: 1 }); }
    }
    floatPos(q) { return [q.x + Math.sin(this.time * 1.1) * 14, q.y + Math.sin(this.time * 1.9) * 40]; }
    floatNear(q) { const f = this.floatPos(q); return U.hyp(f[0] - this.p.x, f[1] - this.p.y) < 56; }
    pickups(dt) {
      const p = this.p, mag = this.palSt[1] === 2 ? 240 : 92;
      this.ambT = (this.ambT || 0) - dt;             // まわりの土がなくなって宙に残ったこはくも、拾えるようにする
      if (this.ambT <= 0) { this.ambT = 0.2; for (const a of this.g.amber) if (this.ambSt[a.i] === 0 && U.hyp(a.x - p.x, a.y - p.y) < 420 && this.g.sampSoil(a.x, a.y) < 100) this.ambSt[a.i] = 1; }
      for (const a of this.g.amber) if (this.ambSt[a.i] === 1) {
        const d = U.hyp(a.x - p.x, a.y - p.y);
        if (d < mag) { this.ambSt[a.i] = 2; this.loosePick.push({ x: a.x, y: a.y, vx: 0, vy: -60, t: 0.35, v: a.v, big: a.big }); }
      }
      for (let i = this.loosePick.length - 1; i >= 0; i--) {
        const q = this.loosePick[i];
        q.t += dt;
        const dx = p.x - q.x, dy = p.y - 8 - q.y, d = U.hyp(dx, dy) || 1;
        if (q.t > 0.4) { const v = 300 + (q.t - 0.4) * 1500 + p.spd * 0.9; const k = Math.min(1, 12 * dt); q.vx += (dx / d * v - q.vx) * k; q.vy += (dy / d * v - q.vy) * k; if (d < 22 || q.t > 4) { this.loosePick.splice(i, 1); this.gain(q.v, p.x, p.y, q.big); continue; } }
        else q.vy += 500 * dt;
        q.x += q.vx * dt; q.y += q.vy * dt;
      }
      if (this.phase === 'ride') for (const s of this.sparks) if (!s.got && U.hyp(s.x - p.x, s.y - p.y) < 40) { s.got = 1; this.stat.sparks++; this.emit('spark', { x: s.x, y: s.y, n: this.stat.sparks }); }
    }
    gain(v, x, y, big) {
      this.amber += v; this.emit('amber', { x, y, v, big, total: this.amber });
      while (this.level < T.LV.length && this.amber >= T.LV[this.level]) { this.level++; this.emit('level', { level: this.level, x, y }); }
    }

    /* ---------- もどる・最後のひと転がり ---------- */
    here() { const l = this.g.layerAt(this.p.x, this.p.y); return U.clamp(l === 255 ? 0 : l, 0, 6); }
    headPos(k) {
      if (k === 0) return { x: 1492, y: -168 - 20 };
      const S = this.g.secs[k], b = S.bones[S.head]; return { x: b.x + b.nx * 16, y: b.y + b.ny * 16 };
    }
    goHead(k) {
      const p = this.p, q = this.headPos(k);
      this.endRun();
      const from = { x: p.x, y: p.y };
      p.x = q.x; p.y = q.y; p.vx = p.vy = 0; p.ball = false; p.ground = 0; p.drop = 0; p.cur = null; p.face = this.g.secs[k].dir; p.glide = 0;
      this.emit('warp', { sec: k, x: p.x, y: p.y, fx: from.x, fy: from.y });
    }
    home() {
      if (this.phase === 'end') return;
      if (this.phase === 'ride') { this.stat.rideNotes = 0; this.stat.sparks = 0; this.stat.rideTime = 0; for (const s of this.sparks) s.got = 0; this.p.best = 0; this.p.bestT = 0; this.p.rs = null; this.goHead(0); return; }
      let k = Math.min(5, this.here());
      const q = this.headPos(k);
      if (k > 0 && U.hyp(this.p.x - q.x, this.p.y - q.y) < 130) k--;
      this.goHead(k);
    }
    startRide() {
      if (this.phase !== 'head') return;
      this.phase = 'ride';
      for (const S of this.g.secs) for (let i = 0; i < S.pts.length; i += 3) { const p = S.pts[i]; if (S.id === 5 && p.x < 1330) continue; const r = p.air ? 74 : 62; this.g.brush(p.x + p.nx * 48, p.y + p.ny * 48, r); }
      for (let k = 0; k < 6; k++) { const S = this.g.secs[k]; for (const p of S.pts) if (p.s < S.headS && k > 0 && Math.round(p.s / S.step) % 6 === 0) this.g.brush(p.x + p.nx * 78, p.y + p.ny * 78, 80); }
      this.g.rocks.forEach((o) => { if (o.rail) this.rockSt[o.i] = 0; });
      this.g.crystals.forEach((o) => { if (this.g.railDist(o.x, o.y) < 60) this.crySt[o.i] = 0; });
      this.g.blasts.forEach((o) => { if (this.g.railDist(o.x, o.y) < 130) this.blaSt[o.i] = 0; });
      this.sparks = []; this.stat.rideHops = 0;
      for (const S of this.g.secs) {
        const c = S.bones.filter((b) => b.counted && b.k > 1);
        c.forEach((b, j) => {
          const m = j % 8;                            // 低い光2つのあとに、跳ねて取る高い光4つの弧
          if (m === 0 || m === 7) return;
          const up = m === 1 || m === 6 ? 24 : m === 2 || m === 5 ? 64 : 82;
          this.sparks.push({ i: this.sparks.length, x: b.x + b.nx * up, y: b.y + b.ny * up, hi: up > 40 ? 1 : 0, got: 0, sec: S.id });
        });
      }
      this.stat.rideNotes = 0; this.stat.sparks = 0; this.stat.rideTime = 0; this.p.best = 0; this.p.bestT = 0; this.p.rs = null;
      this.dirtyAll();
      this.goHead(0);
      this.emit('ridestart');
    }
    finale() {
      this.phase = 'end'; this.cleared = 1; this.endRun();
      this.emit('finale', { x: this.p.x, y: this.p.y });
    }

    /* ---------- 保存 ---------- */
    save() {
      const g = this.g, p = this.p;
      const phase = this.phase === 'ride' || this.phase === 'end' ? 'head' : this.phase;
      const k = this.phase === 'dig' ? Math.min(5, this.here()) : 6;
      return {
        v: 1, phase, sec: k, x: p.x, y: p.y, ball: p.ball ? 1 : 0, soil: U.packBytes(g.soil),
        bst: this.bst.map((a) => Array.from(a).join('')), awake: this.awake.slice(), breath: this.breath.slice(),
        pal: this.palSt.map((v) => v ? 2 : 0), loose: this.looseSt.map((v) => v ? 2 : 0), find: this.findSt.join(''), rock: this.rockSt.join(''), cry: this.crySt.join(''), bla: this.blaSt.map((v) => v === 1 ? 1 : 0).join(''),
        amb: this.ambSt.join(''), amber: this.amber + this.loosePick.reduce((a, b) => a + b.v, 0), stat: this.stat, cleared: this.cleared
      };
    }
    load(s) {
      const g = this.g;
      if (!U.unpackBytes(s.soil, g.soil)) throw new Error("저장 파일의 지형을 읽을 수 없습니다.");
      s.bst.forEach((a, k) => { for (let i = 0; i < a.length; i++) this.bst[k][i] = +a[i]; });
      this.awake = s.awake.slice(); this.breath = s.breath.slice();
      this.awake.forEach((v, k) => { if (v) g.setSeal(k, false); });
      this.palSt = s.pal.slice(); this.palP = s.pal.map((v) => v ? 1 : 0); this.looseSt = s.loose.slice(); if (s.find) this.findSt = Array.from(s.find, Number);
      this.rockSt = Array.from(s.rock, Number); this.crySt = Array.from(s.cry, Number); this.blaSt = Array.from(s.bla, Number); this.ambSt = Array.from(s.amb, Number);
      this.amber = s.amber; this.level = 0; while (this.level < T.LV.length && this.amber >= T.LV[this.level]) this.level++;
      Object.assign(this.stat, s.stat); this.phase = s.phase; this.cleared = s.cleared || 0;
      const p = this.p;
      p.x = s.x; p.y = s.y;
      if (s.phase === 'head') { p.x = 1120; p.y = 3300; }
      if (g.solid(p.x, p.y) > 127) { const q = this.headPos(Math.min(5, s.sec)); p.x = q.x; p.y = q.y; }
    }
  }
  const COS = [], SIN = [];
  for (let a = 0; a < 20; a++) { COS.push(Math.cos(a / 20 * U.TAU)); SIN.push(Math.sin(a / 20 * U.TAU)); }
  const HH = [12, 26, 40];
  HO.Sim = Sim;
  HO.noInput = () => ({ left: 0, right: 0, jump: 0, jumpHeld: 0, down: 0, dig: 0, roll: 0, aimx: 0, aimy: 0 });
})(typeof window !== 'undefined' ? window : globalThis);
