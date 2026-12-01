/*
 * 刃鳴 HANARI — 試合（判定・ガード・弾き・鍔迫り・投げ・リングアウト・ラウンド）
 * 描画に依存しない。Node の検証ボットでも同じものが動く。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, L = HN.PL;
  const DEG = HN.DEG;
  const V = () => new T.Vector3();
  const R = HN.RULES;

  // 当たりの強さ → 止まる時間・やられ
  const WEIGHT = {
    light: { stop: 5, shake: 0.012 },
    mid: { stop: 7, shake: 0.022 },
    heavy: { stop: 10, shake: 0.045 },
  };
  HN.WEIGHT = WEIGHT;

  class Battle {
    constructor(defA, defB, opt) {
      opt = opt || {};
      this.opt = opt;
      this.stage = opt.stage || { shape: 'circle', radius: 6.2 };
      this.F = [new HN.Fighter(defA, 0, { weapon: opt.weaponA }), new HN.Fighter(defB, 1, { weapon: opt.weaponB })];
      this.F[0].opp = this.F[1]; this.F[1].opp = this.F[0];
      this.rounds = opt.rounds || 2; // 先取
      this.roundTime = opt.roundTime || 60;
      this.wins = [0, 0];
      this.round = 0;
      this.events = [];
      this.hitstop = 0;
      this.slow = 1; this.slowT = 0;
      this.frame = 0;
      this.phase = 'init';
      this.stats = { hits: [0, 0], blocks: [0, 0], parries: [0, 0], clashes: 0, throws: [0, 0], ringouts: [0, 0], maxCombo: [0, 0], moveUse: [{}, {}], moveHit: [{}, {}], dmgBy: [{}, {}] };
      this.prevSeg = [{ R: null, L: null }, { R: null, L: null }];
      this.rule = opt.rule || {};
      this.startRound();
    }

    emit(type, d) { this.events.push(Object.assign({ type, frame: this.frame }, d || {})); }

    startRound() {
      this.round++;
      const sep = 2.6;
      const ang = this.opt.startAngle || 0;
      const d = V().set(Math.sin(ang), 0, Math.cos(ang));
      const c = this.stage.center || V();
      const a = V().copy(c).addScaledVector(d, -sep / 2), b = V().copy(c).addScaledVector(d, sep / 2);
      this.F[0].reset(a, ang);
      this.F[1].reset(b, ang + Math.PI);
      for (const f of this.F) {
        f.meter = f.meterKeep || 0;
        f.noGuard = !!(this.rule.noGuard && f.idx === 0);
        f.hp = Math.round(R.hp * (f.def.hpMul || 1));
        if (this.rule.hpMul) f.hp = Math.round(f.hp * (f.idx === 1 ? this.rule.hpMul[1] : this.rule.hpMul[0]));
        f.maxHp = f.hp;
        f.computePose(this);
      }
      for (const f of this.F) f.computePose(this);
      this.time = this.roundTime * 60;
      this.phase = this.opt.skipIntro ? 'fight' : 'intro';
      this.phaseT = 0;
      this.koSlow = 0;
      this.winner = -1;
      this.prevSeg = [{ R: null, L: null }, { R: null, L: null }];
      this.emit('roundStart', { round: this.round });
    }

    // inputs: [inpA, inpB]（相手に対する前後・左右）
    step(inputs) {
      this.frame++;
      this.events.length = 0;
      const F = this.F;
      if (this.phase === 'intro') {
        this.phaseT++;
        for (const f of F) { f.readInput(HN.NOINPUT); f.update(this); }
        if (this.phaseT >= (this.opt.introLen || 150)) { this.phase = 'fight'; this.phaseT = 0; this.emit('fight', {}); }
        this.flushFighterEvents();
        return;
      }
      if (this.hitstop > 0) {
        this.hitstop--;
        // 止まっている間も入力は受け付ける（先行入力）
        for (let i = 0; i < 2; i++) if (this.phase === 'fight') F[i].readInputStop(inputs[i] || HN.NOINPUT);
        return;
      }
      const live = this.phase === 'fight';
      for (let i = 0; i < 2; i++) F[i].readInput(live ? (inputs[i] || HN.NOINPUT) : HN.NOINPUT);
      // 演出のスロー
      for (let i = 0; i < 2; i++) F[i].update(this);
      this.flushFighterEvents();
      this.collide();
      if (live || this.phase === 'ko') this.checkHits();
      this.ringCheck();
      this.updateRound();
    }

    flushFighterEvents() {
      for (const f of this.F) for (const e of f.events) {
        this.events.push(Object.assign({ frame: this.frame }, e));
        if (e.type === 'superStart') this.hitstop = Math.max(this.hitstop, 34);
        if (e.type === 'move') { const u = this.stats.moveUse[f.idx]; u[e.id] = (u[e.id] || 0) + 1; }
      }
    }

    // ---- 体の押し合い・リングの端 ----
    collide() {
      const [a, b] = this.F;
      if (a.y > 0.6 || b.y > 0.6) return;
      if (a.state === 'thrown' || b.state === 'thrown' || a.state === 'down' || b.state === 'down') return;
      const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z;
      const d = Math.sqrt(dx * dx + dz * dz);
      const min = R.bodyR * 2;
      if (d < min && d > 1e-5) {
        const push = (min - d) / 2;
        const nx = dx / d, nz = dz / d;
        // 動いている方を多めに押し戻す
        const wa = a.state === 'move' ? 0.65 : 0.5, wb = 1 - wa;
        const pa = push * 2 * wa, pb = push * 2 * wb;
        a.pos.x -= nx * pa; a.pos.z -= nz * pa;
        b.pos.x += nx * pb; b.pos.z += nz * pb;
        if (a.state === 'move') { a.origin.x -= nx * pa; a.origin.z -= nz * pa; }
        if (b.state === 'move') { b.origin.x += nx * pb; b.origin.z += nz * pb; }
      }
    }
    // 位置がリングの外なら距離（負＝内側）
    outside(p) {
      const s = this.stage;
      const c = s.center || { x: 0, z: 0 };
      const x = p.x - c.x, z = p.z - c.z;
      if (s.shape === 'square') return Math.max(Math.abs(x), Math.abs(z)) - s.radius;
      if (s.shape === 'none') return -1;
      return Math.sqrt(x * x + z * z) - s.radius;
    }
    clampIn(f, margin) {
      const s = this.stage;
      const c = s.center || { x: 0, z: 0 };
      const lim = s.radius - margin;
      const x = f.pos.x - c.x, z = f.pos.z - c.z;
      let nx = x, nz = z;
      if (s.shape === 'square') { nx = HN.clamp(x, -lim, lim); nz = HN.clamp(z, -lim, lim); }
      else if (s.shape !== 'none') { const d = Math.sqrt(x * x + z * z); if (d > lim) { nx = x * lim / d; nz = z * lim / d; } }
      if (nx !== x || nz !== z) {
        const ddx = nx - x, ddz = nz - z;
        f.pos.x += ddx; f.pos.z += ddz;
        if (f.state === 'move') { f.origin.x += ddx; f.origin.z += ddz; }
        return true;
      }
      return false;
    }
    ringCheck() {
      for (const f of this.F) {
        if (f.ringout) {
          // 落ちていく
          f.vy -= 9.8 * HN.DT; f.y += f.vy * HN.DT;
          f.pos.x += f.vel.x * HN.DT; f.pos.z += f.vel.z * HN.DT;
          continue;
        }
        const o = this.outside(f.pos);
        const canFall = (f.state === 'air' || f.state === 'down' || f.state === 'thrown' || (f.state === 'hit' && f.ringable) || f.state === 'crush' || f.state === 'parried') && this.stage.shape !== 'none' && !this.stage.walls;
        if (canFall && o > 0.15 && this.phase === 'fight') {
          this.doRingout(f);
        } else this.clampIn(f, canFall ? -0.2 : 0.32);
      }
    }
    doRingout(f) {
      f.ringout = true;
      f.playReact('fall', 40, { state: 'ringout' });
      f.vy = Math.max(f.vy, 1.2);
      const c = this.stage.center || { x: 0, z: 0 };
      const dir = V().set(f.pos.x - c.x, 0, f.pos.z - c.z).normalize();
      f.vel.set(dir.x * 2.2, 0, dir.z * 2.2);
      this.stats.ringouts[f.opp.idx]++;
      this.emit('ringout', { who: f.idx });
      if (this.rule.ringoutWin && f.idx === 1) this.wins[0] = Math.max(this.wins[0], this.rounds - 1);
      this.endRound(f.opp.idx, 'ringout');
    }

    // ---- 判定 ----
    checkHits() {
      const F = this.F;
      const segs = [this.activeSegs(F[0]), this.activeSegs(F[1])];
      // 鍔迫り（両者の攻撃が同時に有効で、刃が触れ合った）
      if (segs[0].length && segs[1].length && !F[0].move.noClash && !F[1].move.noClash) {
        const pa = V(), pb = V();
        for (const s0 of segs[0]) for (const s1 of segs[1]) {
          if (s0.limb.startsWith('leg') || s1.limb.startsWith('leg') || s0.limb === 'body' || s1.limb === 'body') continue;
          const d = this.sweepSegSeg(s0, s1, pa, pb);
          if (d < s0.r + s1.r + 0.03) {
            this.doClash(F[0], F[1], s0, s1, pa.add(pb).multiplyScalar(0.5));
            return;
          }
        }
      }
      const res = [null, null];
      for (let i = 0; i < 2; i++) {
        const A = F[i], B = F[1 - i];
        for (const s of segs[i]) {
          if (B.invuln > 0 || B.state === 'down' || B.ringout || B.koFlag) continue;
          if (B.state === 'getup' && B.t < 14) continue;
          const caps = B.hurtCapsW();
          const hp = V();
          const hit = this.sweepCaps(s, caps, hp);
          if (hit) { res[i] = { s, part: hit.part, at: hp, m: A.move, id: A.moveId, mt: A.mt }; break; }
        }
      }
      // 両方当たった＝相打ち（両方に当たる）
      for (let i = 0; i < 2; i++) if (res[i]) this.resolveHit(F[i], F[1 - i], res[i].s.h, res[i].s.hi, res[i].at, res[i].part, !!res[1 - i], res[i]);
      // 投げ
      for (let i = 0; i < 2; i++) this.checkThrow(F[i], F[1 - i]);
      // 前フレームの線分を保存
      for (let i = 0; i < 2; i++) this.saveSegs(F[i]);
    }

    activeSegs(f) {
      const out = [];
      if (f.state !== 'move' || !f.move || !f.move.hits) return out;
      const m = f.move;
      for (let hi = 0; hi < m.hits.length; hi++) {
        const h = m.hits[hi];
        if (f.hitDone[hi]) continue;
        if (h.req !== undefined && f.hitRes[h.req] !== 'hit') continue;
        if (f.mt < h.from || f.mt > h.to + 0.999) continue;
        const limbs = h.limbs || [h.limb || 'blade'];
        for (const limb of limbs) {
          const a = V(), b = V();
          const r = f.strikeSeg(limb, a, b);
          if (!r) continue;
          const key = limb === 'bladeL' ? 'L' : limb;
          const prev = f._prevSeg && f._prevSeg[key];
          out.push({ a, b, pa: prev ? prev.a : a.clone(), pb: prev ? prev.b : b.clone(), r: r * (h.reach || 1), h, hi, limb, f });
        }
      }
      return out;
    }
    saveSegs(f) {
      f._prevSeg = f._prevSeg || {};
      for (const limb of ['blade', 'bladeL', 'legR', 'legL', 'body']) {
        const a = V(), b = V();
        const r = f.strikeSeg(limb, a, b);
        if (r) f._prevSeg[limb === 'bladeL' ? 'L' : limb] = { a, b };
      }
    }
    // 前フレーム→今フレームの刃の掃引と、体のカプセル
    sweepCaps(s, caps, outP) {
      const A = V(), B = V(), p1 = V(), p2 = V();
      let best = null, bestD = 1e9;
      const N = 5;
      for (let k = 0; k <= N; k++) {
        const u = k / N;
        A.lerpVectors(s.pa, s.a, u); B.lerpVectors(s.pb, s.b, u);
        for (const c of caps) {
          const d = HN.segSeg(A, B, c.a, c.b, p1, p2) - c.r - s.r;
          if (d < 0 && d < bestD) { bestD = d; best = c; outP.copy(p1).lerp(p2, 0.5); }
        }
        if (best) return best;
      }
      return best;
    }
    sweepSegSeg(s0, s1, pa, pb) {
      let best = 1e9;
      const A0 = V(), B0 = V(), A1 = V(), B1 = V(), q0 = V(), q1 = V();
      for (let k = 0; k <= 4; k++) {
        const u = k / 4;
        A0.lerpVectors(s0.pa, s0.a, u); B0.lerpVectors(s0.pb, s0.b, u);
        A1.lerpVectors(s1.pa, s1.a, u); B1.lerpVectors(s1.pb, s1.b, u);
        const d = HN.segSeg(A0, B0, A1, B1, q0, q1);
        if (d < best) { best = d; pa.copy(q0); pb.copy(q1); }
      }
      return best;
    }

    // ---- 当たりの解決 ----
    resolveHit(A, B, h, hi, at, part, trade, info) {
      const m = info ? info.m : A.move;
      const amt = info ? info.mt : A.mt;
      A.hitDone[hi] = true;
      A.hitRes = A.hitRes || {};
      if (h.once !== false) for (let j = 0; j < m.hits.length; j++) if (m.hits[j].group !== undefined && m.hits[j].group === h.group) A.hitDone[j] = true;
      const w = WEIGHT[h.w || 'mid'];
      const spd = (m.speed || 1) * A.speedMul;
      const remain = Math.max(0, (m.anim.len - amt) / spd);
      const facing = B.facingOpp(100);
      const id = info ? info.id : A.moveId;
      const meet = () => {
        const a1 = V(), a2 = V(), b1 = V(), b2 = V(), p1 = V(), p2 = V();
        if (!A.strikeSeg(h.limb || 'blade', a1, a2) || !B.strikeSeg('blade', b1, b2)) return at;
        HN.segSeg(a1, a2, b1, b2, p1, p2);
        return p1.lerp(p2, 0.5);
      };
      // 弾き
      const pw = (B.weapon && B.weapon.parryWindow) || R.parryWindow;
      const inParry = B.state === 'guard' && (B.frame - B.gPressAt) <= pw && !B.parryLock && facing && !h.noParry;
      if (inParry && !trade) {
        this.stats.parries[B.idx]++;
        B.playReact('parry', 18, { state: 'parryOK' });
        A.playReact('parried', h.parriedLen || 40, { state: 'parried' });
        A.vel.copy(A.dirToOpp(V())).multiplyScalar(-1.6);
        B.meter = Math.min(R.meterMax, (B.meter || 0) + 16);
        A.hitRes[hi] = 'parry';
        at = meet();
        this.hitstop = 13;
        this.emit('parry', { at, who: B.idx, by: A.idx, kind: h.kind });
        return;
      }
      // ガード
      const guarding = (B.state === 'guard' || B.state === 'block') && facing;
      if (guarding && h.kind !== 'X') {
        this.stats.blocks[B.idx]++;
        A.hitRes[hi] = 'block';
        if (h.kind !== 'K') at = meet();
        const gd = (h.guard !== undefined ? h.guard : h.dmg * 0.8) * B.guardMul * (this.rule.guardDmgMul || 1);
        B.guard -= gd; B.guardIdle = 0;
        A.meter = Math.min(R.meterMax, (A.meter || 0) + 2); B.meter = Math.min(R.meterMax, (B.meter || 0) + 3);
        const kbB = h.kbB !== undefined ? h.kbB : (h.kb || 0.25) * 0.7;
        const dir = A.dirToOpp(V());
        if (B.guard <= 0) {
          B.guard = R.guardMax * 0.5;
          B.playReact('crush', 52, { state: 'crush' });
          B.vel.copy(dir).multiplyScalar(kbB * 7 + 1.2);
          this.hitstop = 14;
          this.emit('crush', { at, who: B.idx, by: A.idx });
          if (this.rule.crushWin && B.idx === 1) this.endRound(0, 'crush');
          return;
        }
        const bstun = Math.max(6, Math.round(remain + (h.adv ? h.adv[0] : -4)));
        B.playReact(h.w === 'heavy' ? 'blockH' : 'block', bstun, { state: 'block' });
        B.vel.copy(dir).multiplyScalar(kbB * 6.5);
        if (h.pushSelf) A.origin.addScaledVector(dir, -h.pushSelf);
        this.hitstop = Math.max(this.hitstop, w.stop - 1);
        this.emit('block', { at, who: B.idx, by: A.idx, w: h.w || 'mid', kind: h.kind, low: B.guard < 30, early: B.frame - B.gPressAt, locked: !!B.parryLock });
        return;
      }
      // 鎧（ひるまない）
      if (B.state === 'move' && B.move.armor && B.mt >= B.move.armor[0] && B.mt <= B.move.armor[1] && !B.armorHit && h.w !== 'heavy') {
        B.armorHit = true;
        const dmg = Math.round(h.dmg * 0.6 * A.dmgMul);
        this.applyDamage(A, B, dmg, id);
        this.hitstop = w.stop;
        this.emit('armor', { at, who: B.idx, by: A.idx, dmg });
        return;
      }
      // 命中
      const ch = B.state === 'move' && B.move && B.move.hits && B.mt <= Math.max.apply(null, B.move.hits.map((x) => x.to)) + 1;
      const back = !B.facingOpp(95);
      const air = B.state === 'air';
      const inCombo = B.state === 'hit' || B.state === 'air' || B.state === 'stagger' || B.state === 'crush' || B.state === 'parried';
      B.combo = inCombo ? B.combo + 1 : 1;
      let mul = A.dmgMul * (ch ? 1.25 : 1) * (back ? 1.15 : 1);
      if (B.combo > 1) mul *= Math.max(0.35, 1 - 0.12 * (B.combo - 1));
      if (air) mul *= 0.75;
      if (this.rule.dmgMul) mul *= this.rule.dmgMul[A.idx] || 1;
      let dmg = Math.max(1, Math.round(h.dmg * mul));
      if (this.rule.onlyCH && B.idx === 1 && !ch) dmg = 0;
      A.hitRes[hi] = 'hit';
      this.applyDamage(A, B, dmg, id);
      this.stats.hits[A.idx]++;
      this.stats.maxCombo[A.idx] = Math.max(this.stats.maxCombo[A.idx], B.combo);
      const dir = A.dirToOpp(V());
      const spec = (ch && h.ch) ? Object.assign({}, h, h.ch) : h;
      let react = spec.react || 'M';
      const kb = spec.kb !== undefined ? spec.kb : 0.3;
      B.ringable = !!(spec.ringout || react === 'down' || react === 'launch' || react === 'H' || react === 'stagger');
      if (B.hp <= 0) {
        // KO
        B.hp = 0;
        this.doKO(A, B, at, dir, kb, h);
        this.emit('hit', { at, who: B.idx, by: A.idx, dmg, w: 'heavy', ch, combo: B.combo, kind: h.kind, part, ko: true, id });
        return;
      }
      if (air || react === 'launch') {
        // 空中・浮かせ
        const lift = air ? Math.max(1.2, (spec.juggle || 2.4) * Math.pow(0.72, B.juggle)) : (spec.launch || 5.2);
        if (!air) B.playReact('air', 30, { state: 'air' });
        B.state = 'air';
        B.vy = lift; B.juggle++;
        B.vel.copy(dir).multiplyScalar(kb * 3 + (air ? 0.6 : 0.4));
        if (B.juggle > 4) B.vy = Math.min(B.vy, 0.5);
      } else if (react === 'down') {
        B.playReact('down', 30, { state: 'down' }); B.downT = 0;
        B.vel.copy(dir).multiplyScalar(kb * 6 + 1.5);
        B.invuln = 0;
      } else {
        const name = { L: 'hitL', M: 'hitM', H: 'hitH', stagger: 'stagger' }[react] || 'hitM';
        const adv = spec.adv ? spec.adv[1] : 2;
        const stun = Math.max(8, Math.round(remain + adv + (ch && !h.ch ? 4 : 0)));
        B.playReact(name, stun, { state: 'hit' });
        B.vel.copy(dir).multiplyScalar(kb * 6.5);
      }
      if (back) B.yaw = A.yaw + Math.PI;
      this.hitstop = Math.max(this.hitstop, w.stop + (ch ? 3 : 0));
      if (trade) this.hitstop = Math.max(this.hitstop, 8);
      A.connected = true;
      this.emit('hit', { at, who: B.idx, by: A.idx, dmg, w: h.w || 'mid', ch, combo: B.combo, kind: h.kind, part, back, id, react });
    }

    applyDamage(A, B, dmg, id) {
      B.hp -= dmg;
      if (this.rule.minHp && B.idx === 1) B.hp = Math.max(this.rule.minHp, B.hp);
      if (this.rule.training) { B.lastDmg = dmg; B.hp = Math.max(1, B.hp); }
      A.meter = Math.min(R.meterMax, (A.meter || 0) + dmg * 0.45);
      B.meter = Math.min(R.meterMax, (B.meter || 0) + dmg * 0.6);
      const st = this.stats;
      st.dmgBy[A.idx][id] = (st.dmgBy[A.idx][id] || 0) + dmg;
      st.moveHit[A.idx][id] = (st.moveHit[A.idx][id] || 0) + 1;
    }

    doClash(a, b, s0, s1, at) {
      for (const [f, s] of [[a, s0], [b, s1]]) {
        f.hitDone[s.hi] = true;
        f.playReact('clash', 22, { state: 'clash' });
        f.vel.copy(f.dirToOpp(V())).multiplyScalar(-1.8);
      }
      this.stats.clashes++;
      this.hitstop = 11;
      this.emit('clash', { at });
    }

    // ---- 投げ ----
    checkThrow(A, B) {
      if (A.state !== 'move' || !A.move.throw) return;
      const th = A.move.throw;
      if (A.mt < th.from || A.mt > th.to || A.hitDone.throw) return;
      const d = A.dist();
      const ok = d < (th.range || R.throwRange) && B.facingOpp(180) && A.facingOpp(45) && (B.state === 'free' || B.state === 'guard' || B.state === 'dash' || B.state === 'sidestep' || B.state === 'backstep') && B.y < 0.1 && !B.invuln;
      if (!ok) return;
      A.hitDone.throw = true;
      // つかんだ：抜けの受付
      A.startMove(A.move.throwTo || 'throwHit');
      A.state = 'move';
      B.playReact('thrown', 999, { state: 'thrown' });
      B.thrower = A; B.techWin = 14; B.techT = 0;
      B.yaw = A.yaw + Math.PI;
      this.emit('grab', { who: B.idx, by: A.idx });
      A.throwing = B;
    }
    updateThrows() {
      for (const B of this.F) {
        if (B.state !== 'thrown' || !B.thrower) continue;
        const A = B.thrower;
        B.techT++;
        // 抜け
        if (B.techT <= B.techWin && B.inp && (B.inp.pG || B.inp.pH || B.inp.pT) && B.techT > 1) {
          A.playReact('teched', 22, { state: 'teched' }); B.playReact('teched', 22, { state: 'teched' });
          const d = A.dirToOpp(V());
          A.vel.copy(d).multiplyScalar(-2.2); B.vel.copy(d).multiplyScalar(2.2);
          B.thrower = null; A.throwing = null;
          this.hitstop = 6;
          this.emit('tech', { at: V().addVectors(A.pos, B.pos).multiplyScalar(0.5).setY(1.2) });
          continue;
        }
        if (A.state !== 'move' || !A.move) { B.thrower = null; continue; }
        // 相手の前に固定
        const off = A.move.hold ? A.move.hold(A.mt) : [0, 0.62];
        const p = HN.a2w(off[0], 0, off[1], A.pos, A.yaw, V());
        B.pos.x = p.x; B.pos.z = p.z;
        B.yaw = A.yaw + Math.PI + (off[2] || 0) * DEG;
        // 投げの決め
        const imp = A.move.impact;
        if (imp && A.mt >= imp.at && !A.hitDone.impact) {
          A.hitDone.impact = true;
          B.thrower = null; A.throwing = null;
          const dmg = Math.round(imp.dmg * A.dmgMul);
          this.applyDamage(A, B, dmg, 'throw');
          this.stats.throws[A.idx]++;
          const dir = A.dirToOpp(V());
          const at = V().copy(B.rig.J.chestTop); HN.rigToWorld(at, B.pos, B.yaw, at); at.y = 1.1;
          B.ringable = true;
          if (B.hp <= 0) { B.hp = 0; this.doKO(A, B, at, dir, imp.kb || 0.6, { w: 'heavy' }); }
          else {
            B.playReact('down', 30, { state: 'down' }); B.downT = 0;
            B.vel.copy(dir).multiplyScalar((imp.kb || 0.6) * 6 + 1.2);
          }
          this.hitstop = 9;
          this.emit('hit', { at, who: B.idx, by: A.idx, dmg, w: 'heavy', throw: true, id: 'throw' });
        }
      }
    }

    // ---- KO・ラウンド ----
    doKO(A, B, at, dir, kb, h) {
      B.koFlag = true;
      B.playReact('ko', 60, { state: 'down' });
      B.vel.copy(dir).multiplyScalar(kb * 5 + 2.0);
      this.hitstop = 18;
      this.emit('ko', { who: B.idx, by: A.idx, at });
      this.endRound(A.idx, 'ko');
    }
    endRound(winner, how) {
      if (this.phase !== 'fight') return;
      this.phase = 'ko'; this.phaseT = 0;
      this.winner = winner; this.how = how;
      if (winner >= 0) this.wins[winner]++;
      else { this.wins[0]++; this.wins[1]++; if (this.wins[0] >= this.rounds && this.wins[1] >= this.rounds) { this.wins[0] = this.wins[1] = this.rounds - 1; } }
      for (const f of this.F) f.meterKeep = f.meter;
      this.emit('roundEnd', { winner, how, wins: this.wins.slice() });
    }
    updateRound() {
      this.updateThrows();
      if (this.phase === 'fight') {
        if (!this.rule.noTimer) this.time--;
        if (this.time <= 0) {
          const [a, b] = this.F;
          let w = a.hp / (a.maxHp || 1) > b.hp / (b.maxHp || 1) ? 0 : b.hp / (b.maxHp || 1) > a.hp / (a.maxHp || 1) ? 1 : -1;
          if (this.rule.ringoutOnly || this.rule.parryWin || this.rule.crushWin) w = 1; // 条件を満たせなければ負け
          this.emit('timeup', {});
          this.endRound(w, 'time');
        }
        if (this.rule.tick) this.rule.tick(this);
        if (this.rule.drain) {
          const P = this.F[0];
          if (P.state !== 'down') P.hp -= this.rule.drain;
          if (P.hp <= 0) { P.hp = 0; P.koFlag = true; P.playReact('ko', 60, { state: 'down' }); this.emit('ko', { who: 0, by: 1, at: P.pos.clone().setY(1) }); this.endRound(1, 'ko'); }
        }
        if (this.rule.parryWin && this.stats.parries[0] >= this.rule.parryWin) { this.emit('parryWin', {}); this.endRound(0, 'parry'); }
        if (this.rule.training) {
          // 練習：連撃が終わったら体力を戻す
          for (const f of this.F) if ((f.state === 'free' || f.state === 'guard') && f.hp < f.maxHp) { f.refillT = (f.refillT || 0) + 1; if (f.refillT > 40) { f.hp = f.maxHp; f.refillT = 0; } } else f.refillT = 0;
          for (const f of this.F) f.guard = Math.max(f.guard, f.state === 'free' ? HN.RULES.guardMax : f.guard);
        }
        return;
      }
      if (this.phase === 'ko') {
        this.phaseT++;
        if (this.phaseT === 100 && this.winner >= 0) {
          const W = this.F[this.winner];
          if (W.state === 'free' || W.state === 'guard') {}
        }
        if (this.phaseT >= (this.opt.koLen || 190)) {
          const done = this.wins[0] >= this.rounds || this.wins[1] >= this.rounds;
          if (done) { this.phase = 'over'; this.matchWinner = this.wins[0] > this.wins[1] ? 0 : 1; this.emit('matchEnd', { winner: this.matchWinner }); }
          else this.startRound();
        }
      }
    }
  }
  HN.Battle = Battle;
})(typeof window !== 'undefined' ? window : globalThis);
