/*
 * 刃鳴 HANARI — 戦士（状態・入力の解釈・動き・姿勢）
 * 1 フレーム = 1/60 秒の固定刻み。描画には依存しない（Node の検証ボットでも動く）。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, L = HN.PL;
  const DEG = HN.DEG;
  const V = () => new T.Vector3();

  HN.RULES = {
    hp: 200,
    guardMax: 100,
    guardRegen: 0.22,      // 1 フレームあたり
    guardRegenDelay: 70,
    parryWindow: 7,        // ガードを押してから弾きになるフレーム数
    parryLockout: 24,      // 離してすぐ押し直すと弾きにならない
    meterMax: 100,
    throwRange: 1.05,
    bodyR: 0.3,
    turnRate: 9 * DEG,
  };
  const R = HN.RULES;

  // 構えの足（作者空間）
  function stanceFoot(st, k) { const b = k === 'L' ? L.fL : L.fR; return [st[b], st[b + 1], st[b + 2], st[b + 3]]; }

  // 作者空間（右,上,前）を基準(origin,yaw)でワールドへ
  function a2w(ax, ay, az, origin, yaw, out) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    // 前 = (s,0,c), 右 = (-c,0,s)
    return out.set(origin.x + s * az - c * ax, ay, origin.z + c * az + s * ax);
  }
  function w2a(w, origin, yaw, out) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const dx = w.x - origin.x, dz = w.z - origin.z;
    return out.set(-c * dx + s * dz, w.y, s * dx + c * dz);
  }
  HN.a2w = a2w; HN.w2a = w2a;

  class Fighter {
    constructor(def, idx, opt) {
      opt = opt || {};
      this.def = def;
      this.idx = idx;
      this.D = JSON.parse(JSON.stringify(def.dims));
      this.weapon = opt.weapon || (HN.baseWeapon ? HN.baseWeapon(def.id) : null); // 武器の差し替え（長さ・重さ）
      const wdefs = JSON.parse(JSON.stringify(def.weapons));
      if (this.weapon) for (const k in wdefs) {
        const w = wdefs[k];
        const s = this.weapon.lenScale || 1;
        w.hitTo *= s; w.len = (w.len || w.hitTo) * s;
      }
      this.wdefs = wdefs;
      this.rig = new HN.Rig(this.D, wdefs);
      this.stance = HN.compileStance(def.stance);
      this.guardPose = HN.compileStance(Object.assign({}, def.stance, def.guard || {}));
      this.moves = HN.buildMoves(def, this.stance);
      this.reacts = HN.buildReactions(def, this.stance);
      this.player = new HN.AnimPlayer();
      this.P = HN.newPose(); this.Pl = HN.newPose(); this.entry = HN.newPose(); this.tmpP = HN.newPose();
      this.pos = V(); this.yaw = 0; this.vel = V(); this.y = 0; this.vy = 0;
      this.origin = V(); this.oyaw = 0; // 再生中アニメの基準
      this.feetW = { L: { p: V(), yaw: 0 }, R: { p: V(), yaw: 0 } };
      this.step = { L: null, R: null };
      this.feetRig = { L: { p: V(), yaw: 0, pitch: 0 }, R: { p: V(), yaw: 0, pitch: 0 } };
      this.rngSeed = opt.seed || (idx + 1) * 7919;
      this.speedMul = 1;
      this.dmgMul = def.dmgMul || 1;
      this.guardMul = def.guardMul || 1; // 受けたときのゲージ減り
      if (this.weapon) {
        this.speedMul = this.weapon.speed || 1;
        this.dmgMul = (this.weapon.power || 1) * (def.dmgMul || 1);
        this.guardMul = (this.weapon.guardMul || 1) * (def.guardMul || 1);
      }
      this.reset(V(), 0);
    }

    reset(pos, yaw) {
      this.pos.copy(pos); this.yaw = yaw; this.vel.set(0, 0, 0); this.y = 0; this.vy = 0;
      this.hp = R.hp; this.guard = R.guardMax; this.guardIdle = 0;
      this.state = 'free'; this.t = 0; this.mt = 0;
      this.move = null; this.hitDone = {};
      this.stun = 0; this.combo = 0; this.comboDmg = 0; this.juggle = 0;
      this.gHeld = 0; this.gReleased = 99; this.gPressAt = -99; this.parryOK = false;
      this.buf = []; this.hist = [];
      this.sidestep = null; this.dash = false; this.lastTap = { f: -99, b: -99, u: -99, d: -99 };
      this.invuln = 0; this.armorHit = false;
      this.react = null; this.reactLen = 0;
      this.lastHitBy = null;
      this.chargeGlow = 0;
      this.frame = 0;
      this.koFlag = false;
      this.ringout = false; this.ringable = false; this.thrower = null; this.throwing = null;
      this.downT = 0; this.rollDir = 0; this.refillT = 0; this.parryLock = false;
      this.events = [];
      this.P.set(this.stance);
      for (const k of ['L', 'R']) {
        const f = stanceFoot(this.stance, k);
        a2w(f[0], 0, f[2], this.pos, this.yaw, this.feetW[k].p);
        this.feetW[k].yaw = this.yaw - f[3] * DEG;
        this.step[k] = null;
      }
      this.animMode = 'loco';
      this.blendFrom = HN.newPose(); this.blendT = 0; this.blendLen = 0;
    }

    get opp() { return this._opp; }
    set opp(o) { this._opp = o; }

    emit(type, data) { this.events.push(Object.assign({ type, who: this.idx }, data || {})); }

    // ---- 向き・距離 ----
    dirToOpp(out) {
      out = out || V();
      out.subVectors(this.opp.pos, this.pos); out.y = 0;
      const d = out.length();
      if (d < 1e-5) out.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); else out.multiplyScalar(1 / d);
      return out;
    }
    yawToOpp() { const d = this.dirToOpp(V()); return Math.atan2(d.x, d.z); }
    dist() { const dx = this.opp.pos.x - this.pos.x, dz = this.opp.pos.z - this.pos.z; return Math.sqrt(dx * dx + dz * dz); }
    facingOpp(limitDeg) {
      const a = Math.abs(HN.angWrap(this.yawToOpp() - this.yaw));
      return a < (limitDeg || 100) * DEG;
    }

    actionable() { return this.state === 'free' || this.state === 'guard' || (this.state === 'sidestep' && this.t >= 7) || this.state === 'dash'; }

    // ---- 入力（相手に対する向き：fwd 前+ / lat 奥+）----
    readInput(inp) {
      this.frame++;
      this.inp = inp;
      this.hist.push(inp);
      if (this.hist.length > 30) this.hist.shift();
      const f = this.frame;
      // 方向のはじき（二度押し判定）
      const prev = this.hist.length > 1 ? this.hist[this.hist.length - 2] : null;
      const edge = (cur, pr) => cur && !pr;
      if (prev) {
        if (edge(inp.fwd > 0, prev.fwd > 0)) { this.tapF = (f - this.lastTap.f <= 12) ? f : -99; this.lastTap.f = f; }
        if (edge(inp.fwd < 0, prev.fwd < 0)) { this.tapB = (f - this.lastTap.b <= 12) ? f : -99; this.lastTap.b = f; }
        if (edge(inp.lat > 0, prev.lat > 0)) this.tapU = f;
        if (edge(inp.lat < 0, prev.lat < 0)) this.tapD = f;
      }
      // ボタンの先行入力
      for (const b of ['H', 'V', 'K', 'G']) if (inp['p' + b]) this.buf.push({ b, f, fwd: inp.fwd, lat: inp.lat });
      if (inp.pT) this.buf.push({ b: 'T', f, fwd: inp.fwd, lat: inp.lat });
      if (inp.pS) this.buf.push({ b: 'S', f, fwd: inp.fwd, lat: inp.lat });
      while (this.buf.length && f - this.buf[0].f > 8) this.buf.shift();
      // ガード
      if (inp.G) { this.gHeld++; } else { if (this.gHeld > 0) this.gReleased = 0; this.gHeld = 0; this.gReleased++; }
      if (this.gStopPress && inp.G) { this.gStopPress = false; }
    }

    // 先行入力から攻撃ボタンを取り出す（同時押しの判定込み）
    takeAttack() {
      const f = this.frame;
      let i = -1;
      for (let k = 0; k < this.buf.length; k++) if (this.buf[k].b !== 'G') { i = k; break; }
      if (i < 0) return null;
      const e = this.buf[i];
      const near = (b) => this.buf.find((x) => x.b === b && Math.abs(x.f - e.f) <= 2);
      // 同時押しは 2 フレーム待つ
      if (e.b === 'H' || e.b === 'V' || e.b === 'G') {
        if (f - e.f < 2 && !near(e.b === 'H' ? 'V' : 'H') && !near('G') && this.inp.H + this.inp.V + this.inp.G === 1) {
          // まだ相方が来るかもしれない
        }
      }
      let b = e.b;
      if (b === 'S' || ((b === 'H' || b === 'V') && near(b === 'H' ? 'V' : 'H'))) b = 'S';
      else if (b === 'T' || (b === 'H' && near('G'))) b = 'T';
      this.buf = this.buf.filter((x) => !(x === e || (Math.abs(x.f - e.f) <= 2 && (b === 'S' || b === 'T'))));
      return { b, fwd: e.fwd, lat: e.lat, f: e.f };
    }

    cmdFor(a) {
      const mv = this.moves;
      const b = a.b;
      if (b === 'T') return mv.throw ? 'throw' : null;
      if (b === 'S') return (mv.super && this.meter >= R.meterMax) ? 'super' : (mv.H ? 'H' : null);
      const ss = this.state === 'sidestep' || (this.sidestep && this.frame - this.sidestep.end < 6);
      if (ss && mv['ss' + b]) return 'ss' + b;
      if (this.state === 'dash' && mv['d' + b]) return 'd' + b;
      if (a.fwd > 0 && mv['6' + b]) return '6' + b;
      if (a.fwd < 0 && mv['4' + b]) return '4' + b;
      return mv[b] ? b : null;
    }

    // ---- 1 フレーム進める ----
    // ヒットストップ中：押したボタンだけ覚えておく
    readInputStop(inp) {
      for (const b of ['H', 'V', 'K']) if (inp['p' + b]) this.buf.push({ b, f: this.frame, fwd: inp.fwd, lat: inp.lat });
      if (inp.pT) this.buf.push({ b: 'T', f: this.frame, fwd: inp.fwd, lat: inp.lat });
      if (inp.pS) this.buf.push({ b: 'S', f: this.frame, fwd: inp.fwd, lat: inp.lat });
      if (inp.pG) this.gStopPress = true;
      this.inp = Object.assign({}, inp, { pH: 0, pV: 0, pK: 0, pG: 0, pT: 0, pS: 0 });
    }

    update(world) {
      this.t++;
      this.events.length = 0;
      if (this.invuln > 0) this.invuln--;
      const inp = this.inp || HN.NOINPUT;
      // ゲージの回復
      if (this.state !== 'block' && this.state !== 'guard') { this.guardIdle++; if (this.guardIdle > R.guardRegenDelay) this.guard = Math.min(R.guardMax, this.guard + R.guardRegen); }

      switch (this.state) {
        case 'free': case 'guard': case 'dash': this.updFree(inp, world); break;
        case 'sidestep': this.updSidestep(inp, world); break;
        case 'backstep': this.updBackstep(inp, world); break;
        case 'move': this.updMove(inp, world); break;
        default: this.updReact(inp, world); break;
      }
      this.computePose(world);
    }

    // 自由（歩き・ガード・ダッシュ）
    updFree(inp, world) {
      // 攻撃
      const a = this.takeAttack();
      if (a) {
        const id = this.cmdFor(a);
        if (id && this.canStart(id)) { this.startMove(id); this.updMove(inp, world, true); return; }
      }
      // ガード
      if (inp.G && !this.noGuard) {
        if (this.state !== 'guard') {
          this.state = 'guard'; this.t = 0;
          this.gPressAt = this.frame;
          this.parryLock = this.gReleased <= R.parryLockout;
          this.dash = false;
          this.emit('guardOn', {});
        }
        // ガード中の横移動（はじき）
        if (this.frame - (this.tapU || -99) === 0 || this.frame - (this.tapD || -99) === 0) { this.startSidestep(this.frame === this.tapU ? 1 : -1); return; }
        this.vel.multiplyScalar(0.7);
        this.turnToOpp(R.turnRate);
        this.integrate(world);
        return;
      }
      if (this.state === 'guard') { this.state = 'free'; this.t = 0; }
      // 横移動（はじき）
      if (this.tapU === this.frame) { this.startSidestep(1); return; }
      if (this.tapD === this.frame) { this.startSidestep(-1); return; }
      // ダッシュ・バックステップ
      if (this.tapF === this.frame) { this.dash = true; }
      if (this.tapB === this.frame) { this.startBackstep(); return; }
      if (inp.fwd <= 0) this.dash = false;
      if (this.dash && this.state !== 'dash') { this.state = 'dash'; this.t = 0; }
      if (!this.dash && this.state === 'dash') { this.state = 'free'; this.t = 0; }
      // 歩き
      const C = this.def.move || {};
      const d = this.dirToOpp(V());
      const tg = V();
      let sp = 0;
      if (this.state === 'dash') { tg.copy(d).multiplyScalar(C.dash || 4.4); sp = 1; }
      else {
        if (inp.fwd > 0) tg.addScaledVector(d, C.fwd || 1.7);
        if (inp.fwd < 0) tg.addScaledVector(d, -(C.back || 1.45));
        if (inp.lat) { const lat = V().set(-d.z, 0, d.x).multiplyScalar(-inp.lat); tg.addScaledVector(lat, C.side || 1.5); }
      }
      const acc = this.state === 'dash' ? 0.35 : 0.28;
      this.vel.x += (tg.x - this.vel.x) * acc;
      this.vel.z += (tg.z - this.vel.z) * acc;
      this.turnToOpp(R.turnRate);
      const before = this.dist();
      this.integrate(world);
      // 横歩きは相手のまわりを回る
      if (inp.lat && !inp.fwd && this.state !== 'dash') this.keepDist(before);
    }

    canStart(id) {
      const m = this.moves[id];
      if (!m) return false;
      if (id === 'super') return this.meter >= R.meterMax;
      return true;
    }

    turnToOpp(rate) {
      const target = this.yawToOpp();
      const d = HN.angWrap(target - this.yaw);
      this.yaw += HN.clamp(d, -rate, rate);
    }
    keepDist(d0) {
      const dir = V().subVectors(this.pos, this.opp.pos); dir.y = 0;
      const d = dir.length();
      if (d > 1e-4 && d0 > 0.5) this.pos.copy(this.opp.pos).addScaledVector(dir, d0 / d).setY(0);
    }
    integrate(world) {
      this.pos.x += this.vel.x * HN.DT;
      this.pos.z += this.vel.z * HN.DT;
    }

    // ---- 横移動・バックステップ ----
    startSidestep(dir) {
      const C = this.def.move || {};
      this.state = 'sidestep'; this.t = 0;
      this.sidestep = { dir, len: C.ssLen || 18, dist: C.ssDist || 0.95, end: 0, d0: this.dist() };
      this.emit('step', { kind: 'side' });
    }
    updSidestep(inp, world) {
      const s = this.sidestep;
      // 7 フレーム目以降は攻撃・ガードで切り上げられる
      if (this.t >= 7) {
        const a = this.takeAttack();
        if (a) { const id = this.cmdFor(a); if (id) { s.end = this.frame; this.startMove(id); this.updMove(inp, world, true); return; } }
        if (inp.G && this.t >= 10) { s.end = this.frame; this.state = 'free'; this.updFree(inp, world); return; }
      }
      const u = this.t / s.len;
      const sp = (s.dist / s.len) * 60 * 1.9 * Math.max(0, 1 - u) * (1 - u * 0.2);
      const d = this.dirToOpp(V());
      const lat = V().set(-d.z, 0, d.x).multiplyScalar(-s.dir);
      this.vel.set(lat.x * sp, 0, lat.z * sp);
      this.turnToOpp(R.turnRate * 1.4);
      this.integrate(world);
      this.keepDist(s.d0);
      if (this.t >= s.len) {
        s.end = this.frame;
        this.state = 'free'; this.t = 0;
        this.vel.multiplyScalar(0.3);
      }
    }
    startBackstep() {
      this.state = 'backstep'; this.t = 0;
      this.emit('step', { kind: 'back' });
    }
    updBackstep(inp, world) {
      const len = 20;
      const u = this.t / len;
      const d = this.dirToOpp(V());
      const sp = -(this.def.move && this.def.move.bstep || 1.1) / len * 60 * 2.0 * Math.max(0, 1 - u * 1.1);
      this.vel.set(d.x * sp, 0, d.z * sp);
      this.turnToOpp(R.turnRate);
      this.integrate(world);
      if (this.t >= len) { this.state = 'free'; this.t = 0; this.vel.set(0, 0, 0); }
    }

    // ---- 技 ----
    startMove(id) {
      const m = this.moves[id];
      this.foldRy();
      this.move = m; this.moveId = id;
      this.moveSerial = (this.moveSerial || 0) + 1;
      this.state = 'move'; this.t = 0; this.mt = 0;
      this.origin.copy(this.pos); this.oyaw = this.yaw;
      this.makeEntry();
      this.player.start(m.anim, this.entry, this.stance, 1);
      this.animMode = 'move';
      this.hitDone = {}; this.hitRes = {};
      this.trackLeft = (m.track || 0) * DEG;
      this.connected = false; this.blocked = false; this.whiffed = false;
      this.queued = null;
      this.dash = false;
      this.armorHit = false;
      this.vel.set(0, 0, 0);
      if (id === 'super') { this.meter = 0; this.emit('superStart', {}); }
      this.emit('move', { id });
    }
    // 現在の姿勢を、新しい基準（いまの位置・向き）での開始姿勢にする
    makeEntry() {
      const E = this.entry;
      E.set(this.P);
      E[L.root] = 0; E[L.root + 1] = 0; E[L.ry] = 0;
      const tmp = V();
      for (const k of ['L', 'R']) {
        const b = k === 'L' ? L.fL : L.fR;
        w2a(this.feetW[k].p, this.pos, this.yaw, tmp);
        E[b] = tmp.x; E[b + 1] = Math.max(0, this.feetW[k].p.y); E[b + 2] = tmp.z;
        E[b + 3] = -HN.angWrap(this.feetW[k].yaw - this.yaw) / DEG;
      }
    }
    foldRy() {
      if (this.animMode === 'move' && this.P[L.ry]) { this.yaw -= this.P[L.ry] * DEG; this.P[L.ry] = 0; }
    }

    updMove(inp, world, first) {
      const m = this.move;
      const spd = (m.speed || 1) * this.speedMul;
      const prevMt = this.mt;
      if (!first) this.mt += spd * (this.slowMo || 1);
      const f = this.mt;
      if (m.swing && prevMt < m.swing && f >= m.swing) this.emit('swing', { w: m.w, kind: m.hits && m.hits[0] ? m.hits[0].kind : '' });
      if (m.quake && prevMt < m.quake && f >= m.quake) this.emit('quake', {});
      // 追尾（出だしのみ）
      const lastAct = m.hits && m.hits.length ? m.hits[0].from : 0;
      if (this.trackLeft > 0 && f < lastAct) {
        const d = HN.angWrap(this.yawToOpp() - this.oyaw);
        const rate = Math.min(this.trackLeft, 6 * DEG);
        const step = HN.clamp(d, -rate, rate);
        this.oyaw += step; this.trackLeft -= Math.abs(step);
      }
      // 溜め技への分岐
      if (m.charge && f >= m.charge.at && f < m.charge.at + spd && inp.V) { this.startMove(m.charge.to); return; }
      // 連携（つなぎ）
      const a = this.peekAttack();
      if (m.next && a) {
        for (const k in m.next) {
          const n = m.next[k];
          if (a.b === k && f >= (n.from || 0) && f <= n.to) {
            if (n.onHit && !this.connected) continue;
            this.queued = { id: n.id, at: n.at };
            this.takeAttack();
            break;
          }
        }
      }
      if (this.queued && f >= this.queued.at) { const q = this.queued; this.queued = null; this.startMove(q.id); this.updMove(inp, world, true); return; }
      // 根元の動き（ルートモーション）
      // → computePose で位置を出す
      if (f >= m.anim.len) {
        // 終わり
        this.foldRy();
        this.endMove();
        return;
      }
      // 後半はガード・移動・攻撃でキャンセルできる（技の cancel 以降）
      const cancelAt = m.cancel !== undefined ? m.cancel : m.anim.len - 4;
      if (f >= cancelAt) {
        const b = this.peekAttack();
        if (b || inp.G || inp.fwd || inp.lat) { this.foldRy(); this.endMove(); this.updFree(inp, world); return; }
      }
    }
    peekAttack() {
      for (const e of this.buf) if (e.b !== 'G') return e;
      return null;
    }
    endMove() {
      this.syncPosFromAnim();
      this.state = 'free'; this.t = 0; this.move = null; this.moveId = null;
      this.vel.set(0, 0, 0);
      this.beginBlendToLoco(8);
    }
    syncPosFromAnim() {
      // 最後の姿勢のルートを位置に反映（computePose で毎フレーム反映済み）
    }
    beginBlendToLoco(n) {
      this.blendFrom.set(this.P);
      // 足は世界座標で持っているので、ブレンド元の足は不要
      this.blendT = 0; this.blendLen = n;
      this.animMode = 'loco';
    }

    // ---- 被弾・ガード・ダウンなど（アニメ再生） ----
    playReact(name, len, opt) {
      opt = opt || {};
      this.foldRy();
      const def = this.reacts[name];
      this.state = opt.state || 'hit';
      this.t = 0; this.mt = 0;
      this.react = def; this.reactLen = len || def.len;
      this.reactSpeed = def.len / this.reactLen;
      this.origin.copy(this.pos); this.oyaw = this.yaw;
      this.makeEntry();
      this.player.start(def, this.entry, this.stance, 1);
      this.animMode = def.frame === 'root' ? 'react' : 'move';
      this.move = null; this.moveId = null; this.queued = null;
      this.dash = false;
    }
    updReact(inp, world) {
      this.mt += this.reactSpeed || 1;
      // 押し返し（摩擦で止まる）
      this.pos.x += this.vel.x * HN.DT; this.pos.z += this.vel.z * HN.DT;
      const fr = this.state === 'air' ? 0.985 : 0.86;
      this.vel.x *= fr; this.vel.z *= fr;
      const st = this.state;
      if (st === 'air') {
        this.vy -= 9.8 * 1.35 * HN.DT;
        this.y += this.vy * HN.DT;
        if (this.y <= 0 && this.vy < 0) {
          this.y = 0; this.vy = 0;
          this.emit('land', {});
          this.playReact('down', 30, { state: 'down' });
          this.vel.multiplyScalar(0.4);
          this.downT = 0;
          return;
        }
        return;
      }
      if (st === 'down') {
        this.downT = (this.downT || 0) + 1;
        if (this.koFlag || this.ringout) return;
        const wantUp = this.downT > 16 && (inp.pH || inp.pV || inp.pK || inp.pG || inp.lat || inp.fwd);
        if (this.downT > 56 || wantUp) {
          const roll = this.downT > 16 && inp.lat ? inp.lat : 0;
          this.playReact('getup', 34, { state: 'getup' });
          this.invuln = 16;
          if (roll) { this.rollDir = roll; } else this.rollDir = 0;
        }
        return;
      }
      if (st === 'getup' && this.rollDir) {
        const d = this.dirToOpp(V());
        const lat = V().set(-d.z, 0, d.x).multiplyScalar(-this.rollDir);
        const u = this.mt / (this.react.len || 34);
        this.pos.addScaledVector(lat, 0.045 * Math.max(0, 1 - u));
      }
      if (st === 'parried' || st === 'crush' || st === 'hit' || st === 'block' || st === 'parryOK' || st === 'getup' || st === 'thrown' || st === 'throwing' || st === 'clash' || st === 'teched') {
        if (st === 'block' || st === 'parryOK' || st === 'clash') this.turnToOpp(R.turnRate * 0.5);
        if (this.t >= this.reactLen) {
          if (st === 'thrown') { this.playReact('down', 30, { state: 'down' }); this.downT = 0; return; }
          this.state = 'free'; this.t = 0; this.combo = 0; this.comboDmg = 0; this.juggle = 0;
          this.react = null;
          this.beginBlendToLoco(st === 'block' ? 4 : 8);
          if (this.inp && this.inp.G) { this.state = 'guard'; this.gPressAt = -99; }
        } else if (st === 'parryOK' && this.t >= 6) {
          // 弾いた直後は攻撃で切り返せる
          const a = this.takeAttack();
          if (a) { const id = this.cmdFor(a); if (id) { this.state = 'free'; this.startMove(id); this.updMove(inp, world, true); } }
        } else if (st === 'block' && this.t >= this.reactLen - 2) {
          // ガード硬直明けの先行入力
        }
      }
    }

    // ---- 姿勢を作る ----
    computePose(world) {
      const P = this.P;
      if (this.animMode === 'loco') this.locoPose(P, world);
      else {
        const f = this.state === 'move' ? this.mt : this.mt;
        this.player.eval(f, P);
        if (this.animMode === 'move') {
          // 基準＋ルートモーション → 位置
          const rx = P[L.root], rz = P[L.root + 1];
          const np = a2w(rx, 0, rz, this.origin, this.oyaw, V());
          if (this.state === 'move' || this.state === 'throwing' || this.state === 'thrown') { this.pos.x = np.x; this.pos.z = np.z; }
          this.yaw = this.oyaw - P[L.ry] * DEG;
          for (const k of ['L', 'R']) {
            const b = k === 'L' ? L.fL : L.fR;
            a2w(P[b], P[b + 1], P[b + 2], this.origin, this.oyaw, this.feetW[k].p);
            this.feetW[k].yaw = this.oyaw - P[b + 3] * DEG;
            this.feetW[k].pitch = P[b + 4] * DEG;
          }
        } else {
          // 基準＝いまの位置（押されても足ごと動く）
          for (const k of ['L', 'R']) {
            const b = k === 'L' ? L.fL : L.fR;
            a2w(P[b], P[b + 1], P[b + 2], this.pos, this.yaw, this.feetW[k].p);
            this.feetW[k].yaw = this.yaw - P[b + 3] * DEG;
            this.feetW[k].pitch = P[b + 4] * DEG;
          }
        }
        if (this.state === 'move' && this.move && this.move.glow) {
          const g = this.move.glow;
          this.chargeGlow = this.mt >= g[0] && this.mt <= g[1] ? Math.min(1, (this.mt - g[0]) / 12) : Math.max(0, this.chargeGlow - 0.1);
        } else this.chargeGlow = Math.max(0, this.chargeGlow - 0.1);
      }
      // リグへ
      const root = this.rig.root;
      root.position.set(this.pos.x, this.y, this.pos.z);
      root.rotation.set(0, this.yaw, 0);
      for (const k of ['L', 'R']) {
        const fw = this.feetW[k], fr = this.feetRig[k];
        HN.worldToRig(fw.p, this.pos, this.yaw, fr.p);
        fr.p.y = fw.p.y;
        fr.yaw = HN.angWrap(fw.yaw - this.yaw);
        fr.pitch = fw.pitch || 0;
      }
      if (this.opp) {
        const hp = this.opp.rig.J.head;
        // 相手の頭（相手のリグ空間）→ ワールド → 自分のリグ空間
        const w = HN.rigToWorld(hp, this.opp.pos, this.opp.yaw, V());
        w.y = hp.y + this.opp.y - this.y;
        this.rig.lookTarget = HN.worldToRig(w, this.pos, this.yaw, this.rig.lookTarget || V());
        this.rig.lookTarget.y = w.y;
      }
      this.rig.apply(P, this.feetRig);
    }

    // 歩き・構え（手続き的）
    locoPose(P, world) {
      const st = this.state === 'guard' ? this.guardPose : this.stance;
      const t = this.frame / 60;
      P.set(st);
      // ガードへの移行のなめらかさ
      if (this.state === 'guard') {
        const w = Math.min(1, this.t / 4);
        if (w < 1) HN.blendPose(this.stance, this.guardPose, w, P);
      } else if (this.prevGuardBlend && this.t < 5) {
        HN.blendPose(this.guardPose, this.stance, this.t / 5, P);
      }
      this.prevGuardBlend = this.state === 'guard';
      // 呼吸
      const br = Math.sin(t * 2.1 + this.idx);
      P[L.chest] += br * 1.2; P[L.hip + 1] += br * 0.004;
      P[L.hR] += Math.sin(t * 1.3 + this.idx) * 1.2; P[L.hR + 1] += Math.sin(t * 1.7) * 0.8;
      // 移動の傾き
      const d = this.dirToOpp(V());
      const vf = this.vel.x * d.x + this.vel.z * d.z;
      const vl = this.vel.x * -d.z + this.vel.z * d.x; // 左+
      P[L.chest] += vf * 2.5; P[L.spine] += vf * 1.5;
      P[L.chest + 2] += -vl * 2.0;
      if (this.state === 'dash') { P[L.spine] += 10; P[L.chest] += 8; P[L.hip + 1] -= 0.06; P[L.hR + 1] -= 8; }
      if (this.state === 'sidestep') { P[L.hip + 1] -= 0.05; P[L.chest + 2] += this.sidestep.dir * 4; }
      if (this.state === 'backstep') { P[L.chest] -= 8; P[L.hip + 1] -= 0.04; }
      // 足：世界に置いたまま、離れすぎたら踏み直す
      this.updFeet(P);
      // 腰の上下（踏み出し中は沈む）
      let bob = 0;
      for (const k of ['L', 'R']) if (this.step[k]) bob += Math.sin(Math.PI * this.step[k].u) * 0.018;
      P[L.hip + 1] -= bob;
      // 技・被弾からの戻りをなめらかに
      if (this.blendLen > 0 && this.blendT < this.blendLen) {
        this.blendT++;
        const w = HN.smooth(this.blendT / this.blendLen);
        const keepFeet = [P[L.fL], P[L.fL + 1], P[L.fL + 2], P[L.fL + 3], P[L.fL + 4], P[L.fR], P[L.fR + 1], P[L.fR + 2], P[L.fR + 3], P[L.fR + 4]];
        HN.blendPose(this.blendFrom, P, w, P);
        for (let i = 0; i < 5; i++) { P[L.fL + i] = keepFeet[i]; P[L.fR + i] = keepFeet[5 + i]; }
        P[L.root] = 0; P[L.root + 1] = 0; P[L.ry] = 0;
      }
    }

    updFeet(P) {
      const speed = Math.sqrt(this.vel.x * this.vel.x + this.vel.z * this.vel.z);
      const lead = this.state === 'sidestep' ? 0.12 : 0.17;
      const home = { L: V(), R: V() };
      const homeYaw = {};
      for (const k of ['L', 'R']) {
        const f = stanceFoot(this.stance, k);
        a2w(f[0], 0, f[2], this.pos, this.yaw, home[k]);
        const lx = this.vel.x * lead, lz = this.vel.z * lead, ll = Math.hypot(lx, lz);
        const cap = ll > 0.32 ? 0.32 / ll : 1;
        home[k].x += lx * cap; home[k].z += lz * cap;
        homeYaw[k] = this.yaw - f[3] * DEG;
      }
      // 踏み出し中の足
      for (const k of ['L', 'R']) {
        const s = this.step[k];
        if (!s) continue;
        const nNow = HN.clamp(Math.round(14 - speed * 2.1), 5, 14);
        s.u = Math.min(1, s.u + 1 / Math.min(s.n, nNow));
        s.to.copy(home[k]);
        const e = HN.ease.io(s.u);
        const fw = this.feetW[k];
        fw.p.lerpVectors(s.from, s.to, e);
        fw.p.y = Math.sin(Math.PI * s.u) * s.h;
        fw.yaw = s.yaw0 + HN.angWrap(homeYaw[k] - s.yaw0) * e;
        fw.pitch = Math.sin(Math.PI * s.u) * 0.25;
        if (s.u >= 1) { this.step[k] = null; fw.p.y = 0; fw.pitch = 0; this.emit('foot', { k }); }
      }
      // 新しく踏み出すか
      if (!this.step.L || !this.step.R) {
        const thr = this.state === 'free' && speed < 0.2 ? 0.085 : 0.06;
        let best = null, bestE = 0;
        for (const k of ['L', 'R']) {
          if (this.step[k]) continue;
          const other = k === 'L' ? 'R' : 'L';
          const fw0 = this.feetW[k];
          const lag = Math.hypot(fw0.p.x - home[k].x, fw0.p.z - home[k].z);
          if (this.step[other] && this.step[other].u < (lag > 0.4 ? 0.2 : 0.5)) continue;
          const fw = this.feetW[k];
          const dx = fw.p.x - home[k].x, dz = fw.p.z - home[k].z;
          const e = Math.sqrt(dx * dx + dz * dz) + Math.abs(HN.angWrap(fw.yaw - homeYaw[k])) * 0.12;
          if (e > thr && e > bestE) { best = k; bestE = e; }
        }
        if (best) {
          const n = HN.clamp(Math.round(14 - speed * 2.1), 5, 14);
          this.step[best] = { from: this.feetW[best].p.clone().setY(0), to: home[best].clone(), u: 0, n, h: HN.clamp(0.04 + bestE * 0.22 + speed * 0.01, 0.04, 0.14), yaw0: this.feetW[best].yaw };
        }
      }
      // 速すぎて追いつかない足は引きずる（横移動・飛び退き）
      for (const k of ['L', 'R']) {
        if (this.step[k]) continue;
        const fw = this.feetW[k];
        const lag = Math.hypot(fw.p.x - home[k].x, fw.p.z - home[k].z);
        if (lag > 0.26) { const t = Math.min(0.5, (lag - 0.26) * 2.5); fw.p.x += (home[k].x - fw.p.x) * t; fw.p.z += (home[k].z - fw.p.z) * t; }
      }
      // 姿勢へ（現在のルート基準）
      const tmp = V();
      for (const k of ['L', 'R']) {
        const b = k === 'L' ? L.fL : L.fR;
        w2a(this.feetW[k].p, this.pos, this.yaw, tmp);
        P[b] = tmp.x; P[b + 1] = this.feetW[k].p.y; P[b + 2] = tmp.z;
        P[b + 3] = -HN.angWrap(this.feetW[k].yaw - this.yaw) / DEG;
        P[b + 4] = (this.feetW[k].pitch || 0) / DEG;
      }
    }

    // ---- 判定に使う形（ワールド） ----
    hurtCapsW(out) {
      const caps = HN.hurtCaps(this.rig);
      const m = this.rig.root.matrixWorld;
      out = out || [];
      out.length = 0;
      for (const c of caps) {
        const a = HN.rigToWorld(c.a, this.pos, this.yaw, V()); a.y = c.a.y + this.y;
        const b = HN.rigToWorld(c.b, this.pos, this.yaw, V()); b.y = c.b.y + this.y;
        out.push({ a, b, r: c.r, part: c.part });
      }
      return out;
    }
    // 攻撃に使う線分（刃・脚など）
    strikeSeg(limb, outA, outB) {
      const J = this.rig.J;
      let a, b, r;
      const ta = V(), tb = V();
      switch (limb) {
        case 'legR': case 'legL': { const k = limb[3]; a = J['knee' + k]; b = J['toe' + k]; r = 0.07; break; }
        case 'body': a = J.pelvis; b = J.chestTop; r = 0.2; break;
        case 'bladeL': if (!this.rig.blade('L', ta, tb)) return 0; a = ta; b = tb; r = this.wdefs.L.radius; break;
        default: if (!this.rig.blade('R', ta, tb)) return 0; a = ta; b = tb; r = this.wdefs.R.radius; break;
      }
      HN.rigToWorld(a, this.pos, this.yaw, outA); outA.y = a.y + this.y;
      HN.rigToWorld(b, this.pos, this.yaw, outB); outB.y = b.y + this.y;
      return r;
    }
  }
  HN.Fighter = Fighter;
  HN.NOINPUT = { fwd: 0, lat: 0, H: 0, V: 0, K: 0, G: 0, pH: 0, pV: 0, pK: 0, pG: 0, pT: 0, pS: 0 };
})(typeof window !== 'undefined' ? window : globalThis);
