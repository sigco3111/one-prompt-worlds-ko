/* 夜光図譜 — 遊びの本体（描画なし）。泳ぐ・列になる・灯す・光が飛び移る、をここで計算する */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U;

  const TUNE = YZ.TUNE = {
    vmax: 440,          // 泳ぐ速さ
    accel: 6.5,         // 速度の追従（大きいほど素直）
    lead: 52,           // 自分と先頭の魚との間
    gap: 38,            // 列の間隔
    cool: 1.05,         // 次に灯せるまで
    buf: .45,           // 灯せるようになる少し前に押したぶんは、待って灯す
    spent: 1.2,         // 魚がもう一度光れるまで（帯の旅で続けざまに灯すときだけ）
    grace: .32,         // 紋の灯が ぜんぶ届いた瞬間から、これだけ遅れて押しても成立する
    keep: .30,          // ついさっき もっと多く届いていたなら、その届き方も これだけの間は有効（泳ぎながら押しても、見えた数が減らない）
    vLine: 1250,        // 列を走る光の速さ
    vWild: 880,         // 生きもの同士を飛び移る光の速さ
    crystalAt: 8,       // ひと続きで、あたらしい灯がこの数になると 結晶がひとつ生まれる
    crystalStep: 6,     // そこから先は、この数ごとに もうひとつ（こまかく灯すより、ためて灯すほうが多く実る）
    grow: [4, 12, 24, 40], // 結晶がこの数になるたび、列の灯の届く距離がのびる
    growBy: 11,
    board: 330          // 待っている帯のかしらから、この近さで灯すと 乗せてもらえる
  };

  /** ひと続きの新しい灯の数から、生まれる結晶の数 */
  YZ.gemsFor = n => n < TUNE.crystalAt ? 0 : 1 + Math.floor((n - TUNE.crystalAt) / TUNE.crystalStep);

  /** まだ灯っていない（起きていない）いのちか */
  const waiting = m => m.sleeper ? !m.gone : m.lit === false;

  /* ---------- 泳いだ跡 ---------- */
  class Trail {
    constructor() { this.n = 2048; this.x = new Float32Array(this.n); this.y = new Float32Array(this.n); this.head = 0; this.count = 0; }
    reset(x, y, ang, len) {
      this.count = 0; this.head = 0;
      const m = Math.ceil((len || 120) / 6);
      for (let i = m; i >= 0; i--) this.push(x - Math.cos(ang) * i * 6, y - Math.sin(ang) * i * 6, true);
    }
    push(x, y, force) {
      const i = (this.head - 1 + this.n) % this.n;
      if (!force && this.count && U.dist(this.x[i], this.y[i], x, y) < 6) return;
      this.x[this.head] = x; this.y[this.head] = y; this.head = (this.head + 1) % this.n; this.count = Math.min(this.n, this.count + 1);
    }
  }

  class Sim {
    constructor(world) {
      this.w = world; this.t = 0; this.ev = []; this.mode = 'play';
      const K = YZ.KINDS.anko;
      this.head = { key: -1, hero: true, kind: 'anko', K, x: world.start.x, y: world.start.y, vx: 0, vy: 0, ang: 0, face: 1, r: K.r, hit: K.hit, delay: 0, dyn: true, cool: 0, flare: 0, litT: -99, pre: 0, sp: 0 };
      this.trail = new Trail(); this.trail.reset(this.head.x, this.head.y, 0, 60);
      this.fol = []; this.chains = []; this.chainNo = 0; this.nextKey = world.nextKey + 1000;
      this.input = { has: false, mx: 0, my: 0, kx: 0, ky: 0 }; this.fireBuf = 0;
      this.known = {}; this.crystals = []; this.gems = 0; this.loose = []; this.best = 0; this.fires = 0;
      this.preview = { fresh: 0, links: [], lamps: {}, t: 0 }; this.zone = -1; this.zoneSeen = {};
      this.idle = 0; this.playTime = 0;
      this.lamps = []; for (const g of world.groups) for (const l of g.lamps) this.lamps.push(l);
      if (this.setupBeasts) this.setupBeasts();
    }
    emit(e, d) { d = d || {}; d.e = e; this.ev.push(d); }
    drain() { const e = this.ev; this.ev = []; return e; }

    /* ---------- 入力 ---------- */
    pressFire() { const P = this.preview; this.fireBuf = TUNE.buf; this.vow = this.w.groups.filter(g => this.isReady(g)); this.pledge = { trees: [P.tree, P.best && P.best.tree], list: P.best ? P.list.concat(P.best.list) : P.list || [] }; if (this.head.cool > TUNE.buf) this.emit('puff'); }
    /** その組の灯が、いま（またはついさっき）ぜんぶ届いていたか */
    isReady(g) { return !g.done && !g.locked && this.t - (g.rdT === undefined ? -9 : g.rdT) < TUNE.grace; }

    /* ---------- 毎フレーム ---------- */
    update(dt) {
      const n = Math.max(1, Math.ceil(dt / (1 / 60)));
      for (let i = 0; i < n; i++) this.step(dt / n);
    }
    step(dt) {
      this.t += dt;
      if (this.mode === 'play') this.playTime += dt;
      if (this.finale) this.finaleStep(dt); else if (this.ride) this.moveRide(dt); else this.moveHead(dt);
      this.moveFol(dt);
      if (this.beasts) this.beasts(dt);
      this.moveGates(dt); this.moveLoose(dt);
      if (this.head.cool > 0) this.head.cool -= dt;
      if (this.fireBuf > 0) { this.fireBuf -= dt; if (this.head.cool <= 0 && this.mode !== 'cinema') this.fire(); }
      this.runChains(); if (this.mode === 'play') this.touch();
      this.preview.t -= dt; if (this.preview.t <= 0) { this.preview.t = .09; this.calcPreview(); }
      const z = YZ.zoneAt(this.head.y);
      if (z !== this.zone && !this.finale) { const first = !this.zoneSeen[z]; this.zone = z; this.zoneSeen[z] = true; this.emit('zone', { zone: z, first }); if (this.onZone) this.onZone(z, first); }
    }

    moveHead(dt) {
      const h = this.head, I = this.input, T = TUNE;
      let tx = 0, ty = 0;
      if (this.mode === 'play' && !I.stay) {
        if (I.kx || I.ky) { const l = Math.hypot(I.kx, I.ky); tx = I.kx / l * T.vmax; ty = I.ky / l * T.vmax; }
        else if (I.has) {
          const dx = I.mx - h.x, dy = I.my - h.y, d = Math.hypot(dx, dy);
          if (d > 1) { const s = T.vmax * U.smooth(16, 210, d); tx = dx / d * s; ty = dy / d * s; }
        }
      }
      if (this.steer) { const s = this.steer(dt); if (s) { tx = s.x; ty = s.y; } }
      const k = 1 - Math.exp(-T.accel * dt);
      h.vx += (tx - h.vx) * k; h.vy += (ty - h.vy) * k;
      const c = this.flowAt(h.x, h.y);
      h.x += (h.vx + c.x) * dt; h.y += (h.vy + c.y) * dt;
      this.collide(h, 24);
      const sp = Math.hypot(h.vx, h.vy); h.sp = sp;
      if (sp > 14) {
        h.ang = U.dampAng(h.ang, Math.atan2(h.vy, h.vx), 9, dt);
        if (Math.abs(h.vx) > 24) h.face = h.vx > 0 ? 1 : -1;
        this.idle = 0;
      } else this.idle += dt;
      h.flare = Math.max(0, h.flare - dt * 1.6);
      this.trail.push(h.x, h.y);
    }
    flowAt() { return { x: 0, y: 0 }; }
    /** 灯っている生きもののそばを通ると、小さく応える */
    touch() {
      const h = this.head; if (h.sp < 40) return;
      this.w.near(h.x, h.y, 110, n => { if (n.lit && this.t - (n.tT || -99) > 2.4 && this.t - n.litT > 1.2 && U.dist(n.x, n.y, h.x, h.y) < 104) { n.tT = this.t; this.emit('touch', { n }); } });
    }
    /** 結晶の数から、列の灯の届く距離を決める */
    growth() { let l = 0; for (const n of TUNE.grow) if (this.gems >= n) l++; return l; }
    setGrowth(quiet) { const l = this.growth(), up = l > (this.lv || 0); this.lv = l; for (const f of this.fol) f.r = f.K.r + TUNE.growBy * l; if (up && !quiet) this.emit('grow', { lv: l }); }

    collide(o, R) {
      const w = this.w;
      for (let it = 0; it < 2; it++) {
        const s = w.sd(o.x, o.y);
        if (s < R) {
          const g = w.grad(o.x, o.y), p = Math.min(R - s, 40); o.x += g.x * p; o.y += g.y * p;
          const vn = o.vx * g.x + o.vy * g.y; if (vn < 0) { o.vx -= g.x * vn; o.vy -= g.y * vn; }
        }
      }
      for (const g of w.gates) {
        if (g.open > .8) continue;
        const q = U.segDist(o.x, o.y, g.x1, g.y1, g.x2, g.y2), rr = R + 26;
        if (q.d < rr) {
          const cx = g.x1 + (g.x2 - g.x1) * q.t, cy = g.y1 + (g.y2 - g.y1) * q.t; let nx = o.x - cx, ny = o.y - cy; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
          o.x += nx * (rr - q.d); o.y += ny * (rr - q.d); const vn = o.vx * nx + o.vy * ny; if (vn < 0) { o.vx -= nx * vn; o.vy -= ny * vn; }
          if (!g.opening && this.t - (g.bT === undefined ? -9 : g.bT) > 1.6) { g.bT = this.t; this.emit('bump', { gate: g, x: cx, y: cy }); }
        }
      }
      if (this.solids) this.solids(o, R);
      if (o.y < YZ.SURFACE + 26) { o.y = YZ.SURFACE + 26; if (o.vy < 0) o.vy *= -.2; }
      o.x = U.clamp(o.x, 40, w.W - 40);
    }

    /* ---------- 列 ---------- */
    moveFol(dt) {
      const F = this.fol, T = this.trail, h = this.head, N = T.n;
      if (!F.length) return;
      if (this.finale && this.finale.tb > 2.6) { this.floatFol(dt); return; }
      let i = (T.head - 1 + N) % N, left = T.count, ax = h.x, ay = h.y, bx = T.x[i], by = T.y[i], base = 0, seg = U.dist(ax, ay, bx, by), done = false;
      for (let k = 0; k < F.length; k++) {
        const f = F[k], want = TUNE.lead + k * TUNE.gap;
        while (!done && base + seg < want) {
          base += seg; ax = bx; ay = by; left--;
          if (left <= 0) { done = true; break; }
          i = (i - 1 + N) % N; bx = T.x[i]; by = T.y[i]; seg = U.dist(ax, ay, bx, by);
        }
        let tx, ty, dx = ax - bx, dy = ay - by; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        if (done) { const a = k * 2.4, r = 14 + 11 * Math.sqrt(k); tx = ax + Math.cos(a) * r; ty = ay + Math.sin(a) * r; }
        else { const u = seg > 0 ? (want - base) / seg : 0; tx = ax + (bx - ax) * u; ty = ay + (by - ay) * u; }
        const side = f.side * (11 + 4 * Math.sin(this.t * 1.7 + f.ph)) + 3 * Math.sin(this.t * 2.6 + f.ph * 3);
        tx += -dy * side; ty += dx * side;
        if (f.hold > 0) { f.hold -= dt; f.y -= dt * 22; f.ang += dt * 5 * f.side; continue; }
        const ex = tx - f.x, ey = ty - f.y, d = Math.hypot(ex, ey), sp = Math.min(d * 9, this.finale ? 2300 : f.far ? 820 : 1100);
        if (d > .01) {
          const vx = ex / d * sp, vy = ey / d * sp; f.x += vx * dt; f.y += vy * dt;
          if (d > 26) f.ang = U.dampAng(f.ang, Math.atan2(vy, vx), 12, dt); else { f.far = false; f.ang = U.dampAng(f.ang, Math.atan2(dy, dx), 7, dt); }
        }
        f.sp = sp;
      }
    }
    addFollower(type, x, y, ang, quiet) {
      const K = YZ.KINDS[type] || YZ.KINDS.fish;
      const f = { key: this.nextKey++, fol: true, type, kind: type, K, x, y, ang: ang || 0, r: K.r + TUNE.growBy * (this.lv || 0), hit: K.hit, delay: 0, dyn: true, litT: quiet ? -99 : this.t, ph: Math.random() * 10,
        side: [-1, 0, 1][this.fol.length % 3], hold: quiet ? 0 : .32, far: true, sp: 0, v: Math.floor(Math.random() * Math.max(1, K.vars)), pre: 0 };
      this.fol.push(f); this.arrange();
      return f;
    }
    /** 並び順：いかは先頭のすぐうしろ（自分が向いた方へ、光がまっすぐ飛ぶ）。くらげは列に等しく散らばる */
    arrange() {
      const F = this.fol, N = F.length, sq = F.filter(f => f.type === 'squid'), je = F.filter(f => f.type !== 'fish' && f.type !== 'squid'), fi = F.filter(f => f.type === 'fish');
      if (!sq.length && !je.length) return;
      const out = new Array(N).fill(null), put = (f, k) => { while (out[k]) k = (k + 1) % N; out[k] = f; };
      sq.forEach((f, i) => put(f, Math.min(N - 1, 1 + i * 2))); je.forEach((f, i) => put(f, Math.floor((i + .5) * N / je.length)));
      let j = 0; for (let k = 0; k < N; k++) if (!out[k]) out[k] = fi[j++];
      this.fol = out;
    }

    /* ---------- 灯す ---------- */
    fire() {
      const h = this.head; this.fireBuf = 0; h.cool = this.ride ? .5 : TUNE.cool; h.flare = 1; this.fires++;
      const c = { id: ++this.chainNo, t0: this.t, plan: this.promise(), heap: new U.Heap(), seen: new Set(), count: 0, fresh: 0, depth: 0, last: this.t, lastX: h.x, lastY: h.y, kinds: {}, newKinds: [], lamps: 0, zone: this.zone, x0: h.x, y0: h.y }; c.want = this.want;
      this.chains.push(c);
      this.emit('fire', { x: h.x, y: h.y, chain: c });
      c.heap.push({ t: this.t, n: h, d: 0, fx: h.x, fy: h.y });
      this.runChains();
    }
    /**
     * 押した瞬間に画面に出ていた「届き方」を書きとめる。光が列を走るあいだに魚が動いても、糸で結ばれて見えていた相手には かならず届く。
     * 紋の灯がそろっていた（ほんの少し前まで そろっていた）組も、欠けた分をいちばん近い灯から渡して、かならず成立させる。
     */
    promise() {
      const W = this.pledge, vow = new Set(this.vow || []); this.calcPreview(); this.vow = this.pledge = this.bestP = null;
      const tree = this.preview.tree, seen = this.preSeen, as = m => m.gone && m.as ? m.as : m, alias = new Map(); for (const s of this.w.sleepers) if (s.gone && s.as) alias.set(s.key, s.as.key); // 待つあいだに起きた仲間は、列の魚として読みかえる
      const link = (k, q) => { let e = tree.get(k); if (!e) tree.set(k, e = []); e.push(q); };
      if (W) for (const T of W.trees) if (T && T !== tree) for (const [k, L] of T) for (const q of L) link(alias.get(k) || k, { m: as(q.m), mode: q.mode, d: q.d });
      const got = new Set([this.head.key]), go = k => { const st = [k]; while (st.length) { const L = tree.get(st.pop()); if (L) for (const q of L) if (!got.has(q.m.key) && !q.m.gone) { got.add(q.m.key); seen.set(q.m.key, 1); st.push(q.m.key); } } }; go(this.head.key);
      const hand = m => { let b = this.head, d = U.dist(b.x, b.y, m.x, m.y); const near = f => { if (f !== m && got.has(f.key)) { const q = U.dist(f.x, f.y, m.x, m.y); if (q < d) { d = q; b = f; } } }; this.fol.forEach(near); this.lamps.forEach(near); link(b.key, { m, mode: 'near', d }); got.add(m.key); seen.set(m.key, 1); go(m.key); };
      if (W) for (const m of W.list) if (waiting(m) && !got.has(m.key)) hand(m);
      for (const g of this.w.groups) if (this.isReady(g)) vow.add(g);
      for (const g of vow) {
        if (g.done || g.locked) continue;
        for (const l of g.lamps) if (!got.has(l.key)) { if (l.litUntil > this.t + .1) l.litUntil = Math.max(l.litUntil, this.t + 2.6); else hand(l); } // まだ燃えている灯は、残りが届くまで もたせる
      }
      const want = this.want = new Set(); for (const m of this.preview.list.concat(W ? W.list : [])) if (waiting(m)) want.add(m.key);
      return tree;
    }
    runChains() {
      for (let i = this.chains.length - 1; i >= 0; i--) {
        const c = this.chains[i], H = c.heap;
        while (H.size && H.peek().t <= this.t) {
          const e = H.pop();
          if (e.emit) this.radiate(e.n, c, e.d, e.emit);
          else this.light(e.n, c, e.d, e.fx, e.fy);
        }
        if (!H.size && this.t - c.last > .5) { this.chains.splice(i, 1); this.endChain(c); }
      }
    }
    canCarry(n) {
      if (n.gone) return false;
      if (n.fol && this.ride) return this.t - n.litT > TUNE.spent;
      return true;
    }
    light(n, c, depth, fx, fy) {
      if (c.seen.has(n.key) || n.gone) return;
      if (n.fol && !this.canCarry(n)) return;
      c.seen.add(n.key); c.count++; c.last = this.t; c.depth = Math.max(c.depth, depth);
      n.litT = this.t;
      let fresh = false;
      if (n.sleeper) {
        fresh = true; n.gone = true;
        const f = this.addFollower(n.type, n.x, n.y, n.ang); c.seen.add(f.key); n.as = f;
      } else if (n.lamp) {
        n.litUntil = n.group.done ? Infinity : this.t + n.group.hold; c.lamps++; // ひらいた後の灯は、もう消えない
        (c.groups = c.groups || new Set()).add(n.group);
      } else if (!n.hero && !n.fol && !n.lit && n.lit !== undefined) { n.lit = true; fresh = true; }
      if (fresh) { c.fresh++; c.kinds[n.kind] = (c.kinds[n.kind] || 0) + 1; c.lastX = n.x; c.lastY = n.y; }
      if (fresh && n.ship) this.shipLight();
      let first = false;
      if ((fresh || n.lamp) && !this.known[n.kind] && n.kind !== 'lamp') { this.known[n.kind] = true; first = true; c.newKinds.push(n.kind); }
      this.emit('lit', { n, chain: c, depth, fresh, first, fx, fy, no: c.count });
      if (n.lamp) this.checkGroup(n.group, c);
      if (n.onLight) n.onLight(this, c);
      const dl = n.delay * Math.max(.35, 1 - depth * .025);
      if (dl > 0) c.heap.push({ t: this.t + dl, n, d: depth, emit: 'near' }); else this.radiate(n, c, depth, 'near');
    }
    speed(n, depth) { return (n.fol || n.hero) ? TUNE.vLine : TUNE.vWild * (1 + Math.min(1.3, depth * .03)); }

    /** 岩の中では光はとまる：x,y から ang の向きへ、岩に当たるまでの長さ */
    ray(x, y, ang, L) { const c = Math.cos(ang), s = Math.sin(ang); for (let d = 26; d < L; d += 26) if (this.w.sd(x + c * d, y + s * d) < -18) return d; return L; }
    /** 二点のあいだを、岩がさえぎっていないか（紋の灯だけは、岩ごしでも光を受ける） */
    clear2(a, b) { if (b.lamp || b.fol) return true; const n = Math.ceil(U.dist(a.x, a.y, b.x, b.y) / 28); for (let i = 1; i < n; i++) { const t = i / n; if (this.w.sd(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t) < -18) return false; } return true; }
    /** n から届く相手を列挙する。mode: near（ふつうの輪）/ ring（くらげの大輪）/ beam（いかの射光）。輪と射光は、岩にさえぎられる */
    reach(n, mode, cb) {
      const w = this.w;
      if (mode === 'beam') {
        const L = n.K.beam, cx = Math.cos(n.ang), cy = Math.sin(n.ang), mx = n.x + cx * L * .5, my = n.y + cy * L * .5;
        const test = m => {
          if (m === n || m.gone) return; const dx = m.x - n.x, dy = m.y - n.y, p = dx * cx + dy * cy; if (p < 0 || p > L) return;
          if (Math.abs(dx * cy - dy * cx) <= 46 + m.hit && this.clear2(n, m)) cb(m, p / 2600);
        };
        w.near(mx, my, L * .5 + 80, test); this.dynEach(test); return;
      }
      const R = mode === 'ring' ? n.K.ring : n.r; if (mode === 'ring') { const to = cb; cb = (m, d) => { if (this.clear2(n, m)) to(m, d); }; }
      if (n.adj && mode === 'near') { for (const a of n.adj) cb(a.n, a.d); }
      else w.near(n.x, n.y, R + 50, m => { if (m !== n) { const d = U.dist(n.x, n.y, m.x, m.y); if (d <= R + m.hit) cb(m, d); } });
      this.dynEach(m => { if (m !== n && !m.gone) { const dx = m.x - n.x, dy = m.y - n.y, q = R + m.hit; if (dx * dx + dy * dy <= q * q) cb(m, Math.sqrt(dx * dx + dy * dy)); } });
    }
    dynEach(cb) {
      const F = this.fol, S = this.w.sleepers, L = this.lamps;
      for (let i = 0; i < F.length; i++) cb(F[i]);
      for (let i = 0; i < S.length; i++) if (!S[i].gone) cb(S[i]);
      for (let i = 0; i < L.length; i++) if (!L[i].group.locked) cb(L[i]);
      if (this.extra) for (let i = 0; i < this.extra.length; i++) cb(this.extra[i]);
    }
    radiate(n, c, depth, mode) {
      const v = this.speed(n, depth); let thr = false;
      this.reach(n, mode, (m, d) => {
        if (m.lamp) thr = true;
        if (c.seen.has(m.key) || !this.canCarry(m)) return;
        c.heap.push({ t: this.t + (mode === 'beam' ? d : d / (mode === 'ring' ? 760 : v)), n: m, d: depth + 1, fx: n.x, fy: n.y });
      });
      const own = c.plan && c.plan.get(n.key); if (own) for (const e of own) if (e.mode === mode && !c.seen.has(e.m.key) && !e.m.gone) c.heap.push({ t: this.t + (mode === 'beam' ? e.d : e.d / (mode === 'ring' ? 760 : v)), n: e.m, d: depth + 1, fx: n.x, fy: n.y });
      this.emit('radiate', { n, mode, chain: c, depth, fresh: false, len: mode === 'beam' ? (thr ? n.K.beam : this.ray(n.x, n.y, n.ang, n.K.beam)) : 0 });
      if (mode === 'near' && (n.fol || n.sleeper)) {
        if (n.K.ring) c.heap.push({ t: this.t + .16, n, d: depth, emit: 'ring' });
        if (n.K.beam) c.heap.push({ t: this.t + .08, n, d: depth, emit: 'beam' });
      }
    }
    endChain(c) {
      if (c.fresh > this.best) this.best = c.fresh;
      if (c.groups) for (const g of c.groups) if (!g.done) { this.partial = (this.partial || 0) + 1; const miss = g.lamps.filter(l => l.litUntil <= this.t); this.emit('group-miss', { group: g, on: g.lamps.length - miss.length, total: g.lamps.length, miss, chain: c }); }
      const k = YZ.gemsFor(c.fresh);
      if (k) {
        const cr = { seed: (c.id * 7919 + Math.round(c.lastX) * 31 + Math.round(c.lastY)) >>> 0, n: c.fresh, zone: c.zone, kinds: Object.assign({}, c.kinds) };
        this.crystals.push(cr);
        for (let i = 0; i < k; i++) { const a = i * 2.4 + c.id, r = i ? 26 + 15 * Math.sqrt(i) : 0; this.loose.push({ x: c.lastX + Math.cos(a) * r, y: c.lastY + Math.sin(a) * r, t: -.05 * i, i, k, n: c.fresh }); }
      }
      this.emit('chain-end', { chain: c, gems: k });
    }
    moveLoose(dt) {
      const h = this.head;
      for (let i = this.loose.length - 1; i >= 0; i--) {
        const c = this.loose[i]; c.t += dt; if (c.t < 0) continue;
        if (c.t < .9) { c.y -= dt * 26; continue; }
        const dx = h.x - c.x, dy = h.y - c.y, d = Math.hypot(dx, dy) || 1, s = Math.min(1100, 160 + (c.t - .9) * 700);
        c.x += dx / d * s * dt; c.y += dy / d * s * dt;
        if (d < 40) { this.loose.splice(i, 1); this.gems++; this.emit('crystal', { crystal: c }); this.setGrowth(); }
      }
    }

    /* ---------- 紋の灯 ---------- */
    checkGroup(g, c) {
      if (g.done) return;
      const on = g.lamps.filter(l => l.litUntil > this.t).length;
      this.emit('group', { group: g, on, total: g.lamps.length, chain: c });
      if (on === g.lamps.length) {
        g.done = true; for (const l of g.lamps) l.litUntil = Infinity;
        this.emit('group-done', { group: g });
        if (g.gate) g.gate.opening = true;
        if (this.onGroup) this.onGroup(g);
      }
    }
    moveGates(dt) {
      for (const g of this.w.gates) if (g.opening && g.open < 1) { g.open = Math.min(1, g.open + dt / 1.5); if (g.open === 1) this.emit('gate-open', { gate: g }); }
    }

    /* ---------- 「いま灯したらどこまで届くか」 ---------- */
    calcPreview() {
      const P = this.preview, seen = new Map(), q = [], h = this.head, tree = P.tree = new Map(), way = this.chains.map(c => c.want).filter(Boolean); // way：いま走っている光が、これから灯す相手（二重に数えない）
      P.links = []; P.fresh = 0; P.lamps = {}; P.reach = 0; P.list = [];
      seen.set(h.key, 0); q.push(h);
      let qi = 0;
      const visit = (from, m, mode, d) => {
        if (seen.has(m.key) || m.gone) return;
        seen.set(m.key, 1); q.push(m); P.reach++; let e = tree.get(from.key); if (!e) tree.set(from.key, e = []); e.push({ m, mode, d });
        if (!m.fol && P.links.length < 500) P.links.push(from, m);
        if (waiting(m) && !way.some(s => s.has(m.key))) { P.fresh++; P.list.push(m); }
        if (m.lamp && !m.group.done) P.lamps[m.group.id] = (P.lamps[m.group.id] || 0) + 1;
      };
      while (qi < q.length && qi < 900) {
        const n = q[qi++];
        this.reach(n, 'near', (m, d) => visit(n, m, 'near', d)); if (!n.fol && !n.sleeper) continue;
        if (n.K.ring) this.reach(n, 'ring', (m, d) => visit(n, m, 'ring', d));
        if (n.K.beam) this.reach(n, 'beam', (m, d) => visit(n, m, 'beam', d));
      }
      this.preSeen = seen;
      // 少し前（TUNE.keep 秒以内）に もっと多く届いていたなら、その届き方も まだ有効
      const live = m => waiting(m) && !way.some(s => s.has(m.key)); let B = this.bestP; if (B) { B.list = B.list.filter(live); if (this.t - B.t > TUNE.keep || B.list.length <= P.fresh) B = null; }
      if (!B) this.bestP = { t: this.t, tree, list: P.list }; P.best = B; P.show = P.fresh; if (B) for (const m of B.list) if (!seen.has(m.key)) P.show++;
      // 紋の灯：いま灯すと同時に点く数（まだ燃えている灯もかぞえる）。いちばん近づいている組をひとつ選ぶ
      P.grp = null; let top = 0;
      for (const g of this.w.groups) { if (g.done || g.locked) continue; let on = 0; for (const l of g.lamps) if (seen.has(l.key) || l.litUntil > this.t + .7) on++; if (!on) continue; if (on === g.lamps.length) g.rdT = this.t; const r = on / g.lamps.length + on * .001; if (r > top) { top = r; P.grp = { g, on, all: g.lamps.length }; } }
    }

    /* ---------- 集計 ---------- */
    progress(zone) {
      let a = 0, b = 0;
      for (const n of this.w.nodes) if (zone === undefined || n.zone === zone) { b++; if (n.lit) a++; }
      return { lit: a, all: b };
    }
  }
  YZ.Sim = Sim;
  YZ.Trail = Trail;
})(typeof window !== 'undefined' ? window : globalThis);
