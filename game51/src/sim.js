// 戦闘のシミュレーション（60Hz・決定的・描画に依存しない）。武器の当たりは実際の姿勢から求めた刃の線分で判定する
import { DEG, clamp, sat, lerp, smooth, wrapPi, approach, vadd, vsub, vmul, vmad, vlen, vdist, vnorm, vlerp, qrot, qmul, qinv, qslerp, qaxis, qid, rng, segSegDist } from './math.js';
import { Rig } from './pose.js'; import { ANIMS } from './anims.js'; import { MOVES, STATS } from './moves.js';
export const RING = 7.5, ROUND_T = 60 * 60, START_D = 2.7;
const BTN = ['J', 'K', 'L', 'G', 'U'];
export const NOINPUT = { x: 0, y: 0, J: 0, K: 0, L: 0, G: 0, U: 0, D: 0 };
const copyC = c => ({ pel: c.pel.slice(), che: c.che.slice(), hed: c.hed.slice(), w: c.w.slice(), wq: c.wq.slice(), lh: c.lh.slice(), lq: c.lq.slice(), el: c.el.slice(), fin: c.fin.slice(), opt: c.opt.slice(), ft: c.ft.slice(), mv: c.mv });
const LIN = ['pel', 'che', 'hed', 'w', 'lh', 'el', 'fin', 'opt'], ANG = { pel: 3, che: 0, hed: 0 };
const wrap180 = d => { d = (d + 180) % 360; if (d < 0) d += 360; return d - 180; };

class Foot { // 接地した足を世界に固定し、ずれたら踏み替える
  constructor() { this.m = 'lock'; this.p = [0, 0, 0]; this.yaw = 0; this.pt = 0; this.err = [0, 0, 0, 0]; this.t = 0; this.T = 9; this.from = [0, 0, 0, 0]; }
}
class Fighter {
  constructor(who, i) { this.who = who; this.i = i; this.S = STATS[who]; this.M = MOVES[who]; this.A = ANIMS[who]; this.rig = new Rig(who); this.feet = [new Foot(), new Foot()]; this.fire = 0; this.wins = 0; this.reset(0, 0, 0); }
  reset(x, z, yaw) {
    Object.assign(this, { x, z, y: 0, vy: 0, yaw, kx: 0, kz: 0, vx: 0, vz: 0, hp: this.S.hp, crack: 0, crackT: 0, st: 'free', t: 0, mv: null, an: 'idle', at: 0, as: 1, pmv: 0, hit: 0, cool: 0, parry: 0, parryCd: 0, buf: {}, held: {}, dtap: { d: 0, t: 0 }, stun: 0, dir: 0, combo: 0, comboD: 0, air: 0, off: null, ot: 0, oT: 1, seg: null, pseg: null, moved: 0, hold: 0, inv: 0, lean: [0, 0], walk: [0, 0], armorHit: 0, lastHitT: 999, rip: 0, burn: this.burn || 0, tint: 0 });
    for (const b of BTN) this.buf[b] = 0; this.c = this.A.idle.sample(0, this.A.stance); this.wf = this.c.ft.slice(); for (let k = 0; k < 2; k++) { const w = this.w2(this.c.ft.slice(k * 5, k * 5 + 5)); const F = this.feet[k]; F.m = 'lock'; F.p = [w[0], 0, w[2]]; F.yaw = w[3]; F.pt = w[4]; } this.pose(null, true); this.pc = copyC(this.c); this.pr = { x, y: 0, z, yaw };
  }
  w2(f) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return [this.x + f[0] * c + f[2] * s, f[1], this.z - f[0] * s + f[2] * c, this.yaw / DEG + f[3], f[4]]; }
  local(p) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), dx = p[0] - this.x, dz = p[2] - this.z; return [dx * c - dz * s, p[1] - this.y, dx * s + dz * c]; }
  world(p) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return [this.x + p[0] * c + p[2] * s, p[1] + this.y, this.z - p[0] * s + p[2] * c]; }
  play(an, { blend = 7, at = 0, as = 1 } = {}) { // 動作の切り替え：いまの姿勢との差を持ち越し、なめらかに消す
    const cur = copyC(this.c), a = this.A[an], n = a.sample(at, this.A.stance), off = {}; for (const k of LIN) { off[k] = cur[k].map((v, i) => { let d = v - n[k][i]; if (ANG[k] === i) d = wrap180(d); return d; }); } off.wq = qmul(cur.wq, qinv(n.wq)); off.lq = qmul(cur.lq, qinv(n.lq)); if (off.wq[3] < 0) off.wq = off.wq.map(v => -v); if (off.lq[3] < 0) off.lq = off.lq.map(v => -v);
    this.off = off; this.ot = 0; this.oT = blend; this.an = an; this.at = at; this.as = as; this.pmv = n.mv;
  }
  pose(look, snap) {
    const a = this.A[this.an], c = a.sample(a.loop ? this.at % a.len : this.at, this.A.stance); this.rf = !!a.def.rootFeet;
    if (this.off) { const u = this.ot / this.oT; if (u >= 1) this.off = null; else { const w = 1 - u * u * u * (u * (u * 6 - 15) + 10); for (const k of LIN) for (let i = 0; i < c[k].length; i++) c[k][i] += this.off[k][i] * w; c.wq = qmul(qslerp(qid(), this.off.wq, w), c.wq); c.lq = qmul(qslerp(qid(), this.off.lq, w), c.lq); } }
    // 歩き・移動の傾き
    c.pel[4] += this.lean[1] * 90; c.pel[5] += -this.lean[0] * 80; c.pel[1] -= Math.min(0.05, Math.hypot(this.walk[0], this.walk[1]) * 0.9) + this.bob * 0.012;
    this.footStep(c, snap); this.c = c;
    const o = this.rig.core(c, look), W = this.rig.weapon(o, c), S = this.S; this.W = W; this.pseg = this.seg; const at = y => this.world(vadd(W.p, qrot(W.q, [0, y, 0]))); this.seg = [at(S.wpn[0]), at(S.wpn[1])]; this.pbutt = this.butt; this.butt = [at(-0.45), at(-0.82)];
    const H = S.hurt; this.hd = this.world(vadd(o.headP, qrot(o.headQ, [0, this.rig.D.headO[1] - this.rig.D.head[1], 0]))); this.chestW = this.world(o.chestP); const hip = this.world(o.hipsP), nk = this.world(o.neckP); this.hipW = hip; this.nk = nk;
    this.caps = [[hip, this.chestW, H.t, 'M'], [this.chestW, nk, H.t * 0.92, 'H'], [this.hd, vadd(this.hd, [0, 0.04, 0]), H.h, 'H']]; for (let k = 0; k < 2; k++) { const f = this.world(c.ft.slice(k * 5, k * 5 + 3)); this.caps.push([hip, [f[0], f[1] + 0.08, f[2]], H.l, 'L']); }
  }
  get bob() { return 0; }
  footStep(c, snap) {
    const spd = Math.hypot(this.vx, this.vz), F = this.feet; for (let k = 0; k < 2; k++) {
      const f = F[k], raw = c.ft.slice(k * 5, k * 5 + 5), T = this.w2(raw), air = raw[1] > 0.012 || this.rf || this.y > 0.01, th = this.st === 'atk' ? 0.10 : 0.055 + Math.min(0.10, spd * 1.6);
      if (snap) { f.m = 'lock'; f.p = [T[0], 0, T[2]]; f.yaw = T[3]; f.pt = T[4]; f.err = [0, 0, 0, 0]; }
      else if (air) { if (f.m !== 'air') { f.err = [f.p[0] - T[0], f.p[1] - T[1], f.p[2] - T[2], wrap180(f.yaw - T[3])]; f.m = 'air'; } for (let i = 0; i < 4; i++) f.err[i] *= 0.80; f.p = [T[0] + f.err[0], Math.max(0, T[1] + f.err[1]), T[2] + f.err[2]]; f.yaw = T[3] + f.err[3]; f.pt = T[4]; }
      else {
        if (f.m === 'air') { f.m = 'lock'; f.p[1] = 0; }
        const lead = 4.5, tx = T[0] + this.vx * lead, tz = T[2] + this.vz * lead, d = Math.hypot(f.p[0] - tx, f.p[2] - tz), dy = Math.abs(wrap180(f.yaw - T[3])), o = F[1 - k];
        if (f.m === 'lock' && (d > th || dy > 32) && (o.m !== 'step' || (d > 0.42 && o.t > o.T * 0.6))) { f.m = 'step'; f.t = 0; f.T = Math.round(clamp(12 - spd * 90, 6, 11)); f.from = [f.p[0], f.p[1], f.p[2], f.yaw]; f.h = Math.min(0.10, 0.025 + d * 0.16); }
        if (f.m === 'step') { f.t++; const u = f.t / f.T, e = u * u * (3 - 2 * u), ax = T[0] + this.vx * (lead + (f.T - f.t) * 0.5), az = T[2] + this.vz * (lead + (f.T - f.t) * 0.5); f.p = [lerp(f.from[0], ax, e), f.h * Math.sin(Math.PI * u), lerp(f.from[2], az, e)]; f.yaw = f.from[3] + wrap180(T[3] - f.from[3]) * e; f.pt = T[4] * e + 16 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - e); if (u >= 1) { f.m = 'lock'; f.p[1] = 0; f.pt = T[4]; } }
        else f.pt = lerp(f.pt, T[4], 0.35);
      }
      const l = this.local([f.p[0], f.p[1] + this.y, f.p[2]]); c.ft[k * 5] = l[0]; c.ft[k * 5 + 1] = f.p[1]; c.ft[k * 5 + 2] = l[2]; c.ft[k * 5 + 3] = wrap180(f.yaw - this.yaw / DEG); c.ft[k * 5 + 4] = f.pt;
    }
  }
}
export class Sim {
  constructor({ seed = 1, who = ['luce', 'galan'], practice = false, need = 2 } = {}) { this.rand = rng(seed); this.f = who.map((w, i) => new Fighter(w, i)); this.practice = practice; this.need = need; this.ev = []; this.tick = 0; this.uid = 0; this.round = 0; this.stats = { parry: [0, 0], clash: 0, counter: [0, 0], hits: [0, 0], maxCombo: [0, 0], evade: [0, 0], moves: [{}, {}], guard: [0, 0], ringout: 0, dmg: [0, 0] }; this.newRound(true); }
  emit(k, o = {}) { this.ev.push({ k, tick: this.tick, ...o }); }
  newRound(first) {
    this.round = first ? 1 : this.round + 1; const d = START_D / 2; this.f[0].reset(-d, 0, Math.PI / 2); this.f[1].reset(d, 0, -Math.PI / 2); this.hs = 0; this.time = ROUND_T; this.phase = 'ready'; this.pt = 0; this.winner = -1; this.how = ''; this.slow = 0; this.look(); this.emit('round', { n: this.round });
  }
  look() { for (const F of this.f) F.eye = this.f[1 - F.i].hd; }
  dist() { return Math.hypot(this.f[0].x - this.f[1].x, this.f[0].z - this.f[1].z); }
  // ── 1コマ進める。inp=[入力0, 入力1]（x:+前 -後, y:+左 -右）
  step(inp) {
    this.ev = []; this.tick++; const fight = this.phase === 'fight'; for (const F of this.f) this.readInput(F, fight ? inp[F.i] || NOINPUT : NOINPUT);
    for (const F of this.f) { F.pc = F.c; F.pr = { x: F.x, y: F.y, z: F.z, yaw: F.yaw }; }
    if (this.hs > 0) { this.hs--; return this.ev; }
    this.pt++; if (this.phase === 'ready' && this.pt >= (this.practice ? 24 : 96)) { this.phase = 'fight'; this.pt = 0; this.emit('fight'); }
    if (fight && !this.practice) { this.time--; if (this.time <= 0) { const [a, b] = this.f, ra = a.hp / a.S.hp, rb = b.hp / b.S.hp; this.finish(ra === rb ? -1 : ra > rb ? 0 : 1, 'time'); } }
    for (const F of this.f) this.update(F, this.f[1 - F.i]);
    this.bodies(); for (const F of this.f) { const e = this.f[1 - F.i]; F.pose(F.local(e.hd || [0, 1.6, 0])); }
    if (this.phase === 'fight' || this.phase === 'ko') this.combat();
    if (this.phase === 'ko' && this.pt > (this.how === 'ring' ? 150 : 170)) { const m = this.f.some(F => F.wins >= this.need); this.phase = m ? 'over' : 'between'; this.pt = 0; this.emit(m ? 'match' : 'between', { w: this.winner }); }
    return this.ev;
  }
  finish(w, how) { if (this.phase !== 'fight') return; this.phase = 'ko'; this.pt = 0; this.winner = w; this.how = how; if (w >= 0) this.f[w].wins++; else for (const F of this.f) F.wins++; if (this.f.every(F => F.wins >= this.need)) { if (this.need < 9) this.f.forEach(F => { F.wins = this.need - 1; }); } this.emit('ko', { w, how }); }
  readInput(F, I) {
    for (const b of BTN) { if (F.buf[b] > 0) F.buf[b]--; if (I[b] && !F.held[b]) { F.buf[b] = b === 'G' ? 3 : 9; F.bx = I.x; F.by = I.y; if (b === 'G') F.gEdge = 1; } F.held[b] = I[b]; }
    // ダッシュ：同じ方向を2回、または専用ボタン
    const d = I.x > 0.5 ? 1 : I.x < -0.5 ? -1 : 0; F.dash = 0; if (F.dtap.t > 0) F.dtap.t--; if (d && d !== F.pd) { if (F.dtap.d === d && F.dtap.t > 0) { F.dash = d; F.dtap.t = 0; } else { F.dtap.d = d; F.dtap.t = 14; } } F.pd = d; if (I.D && !F.held.D) F.dash = d || (Math.abs(I.y) > 0.5 ? 0 : -1); F.held.D = I.D;
    const s = I.y > 0.5 ? 1 : I.y < -0.5 ? -1 : 0; F.side = s && s !== F.ps ? s : 0; if (F.side) { F.sbuf = 6; F.sdir = F.side; } else if (F.sbuf > 0) F.sbuf--; if (F.dash) { F.dbuf = 6; F.ddir = F.dash; } else if (F.dbuf > 0) F.dbuf--; F.ps = s; F.ix = I.x; F.iy = I.y;
    if (F.parry > 0 && this.hs <= 0) F.parry--; if (F.parryCd > 0) F.parryCd--; if (F.gEdge) { F.gEdge = 0; if (F.parryCd <= 0) F.parry = 10; F.parryCd = 26; }
  }
  setState(F, st, an, o = {}) { F.uid = ++this.uid; F.st = st; F.t = 0; F.mv = null; F.hold = 0; if (an) F.play(an, o); }
  startMove(F, id, o = {}) { const m = F.M[id]; F.uid = ++this.uid; F.st = 'atk'; F.t = 0; F.mv = m; F.id = id; F.hitD = 0; F.hold = o.hold || 0; F.warped = 0; F.link = 0; F.play(m.a, { blend: o.blend ?? Math.min(7, m.act[0] - 3) }); F.rip = 0; if (m.sp && F.who === 'luce' && id === 'sp1') { F.fire = 0; } if (id === 'big') F.fire = 0; const s = this.stats.moves[F.i]; s[id] = (s[id] || 0) + 1; this.emit('move', { i: F.i, id, m }); }
  takeBuf(F, b) { if (F.buf[b] > 0) { F.buf[b] = 0; return true; } return false; }
  tryAttack(F) { // 押されたボタンと方向から技を選ぶ
    const x = F.bx ?? F.ix, l = F.who === 'luce'; const both = F.buf.J > 0 && F.buf.K > 0; if (F.buf.U > 0 || (both && F.fire >= 100)) { if (F.fire >= 100) { F.buf.U = F.buf.J = F.buf.K = 0; this.startMove(F, l ? 'sp1' : 'big'); return true; } if (F.buf.U > 0) { F.buf.U = 0; this.emit('nofire', { i: F.i }); } }
    if (F.rip > 0 && (F.buf.J > 0 || F.buf.K > 0)) { F.buf.J = F.buf.K = 0; this.startMove(F, l ? 'rip' : 'h1', { blend: 5 }); return true; }
    if (this.takeBuf(F, 'K')) { this.startMove(F, l ? (x > 0.4 ? 'fk' : x < -0.4 ? 'bk' : 'v1') : x > 0.4 ? 't1' : 'v1', { hold: F.want || 0 }); F.want = 0; return true; }
    if (this.takeBuf(F, 'J')) { this.startMove(F, l ? (x > 0.4 ? 'fh' : x < -0.4 ? 'bh' : 'h1') : x < -0.4 ? 'bt' : 'h1'); return true; }
    if (this.takeBuf(F, 'L')) { this.startMove(F, l && x > 0.4 ? 'fl' : 'k1'); return true; }
    return false;
  }
  face(F, E, rate) { const want = Math.atan2(E.x - F.x, E.z - F.z), d = wrapPi(want - F.yaw); F.yaw = wrapPi(F.yaw + clamp(d, -rate * DEG, rate * DEG)); return d / DEG; }
  update(F, E) {
    const S = F.S, sg = Math.sin(F.yaw), cg = Math.cos(F.yaw); F.t++; F.lastHitT++; if (F.off) F.ot++; if (F.rip > 0) F.rip--; if (F.inv > 0) F.inv--; if (F.st === 'free' || F.st === 'guard') { F.combo = 0; F.comboD = 0; F.airHits = 0; }
    F.crackT++; if (F.crackT > 80 && F.st !== 'crush') F.crack = Math.max(0, F.crack - 0.22); let vx = 0, vz = 0; const an = F.A[F.an], go = (f, s) => { vx += sg * f + cg * s; vz += cg * f - sg * s; };
    const adv = () => { let sp = F.as; const m = F.mv; if (m && m.spd && F.at < m.act[0]) sp *= m.spd; if (m && m.warp && F.hold > 0 && F.at >= m.warp && F.at < m.warp + 2) { F.hold--; sp = 0.05; } F.at += sp; const mv = an.get('mv', F.at); const v = mv ? mv[0] : 0; const d = v - F.pmv; F.pmv = v; return an.loop ? 0 : d; };
    const active = this.phase === 'fight'; const st = F.st;
    if (st === 'free' || st === 'guard') {
      this.face(F, E, S.turn); let wx = 0, wy = 0; const guard = active && F.held.G;
      if (active) {
        if (this.tryAttack(F)) return this.move0(F, E, 0, 0);
        if (F.dbuf > 0 && !guard) { F.dbuf = 0; const f = F.ddir > 0; this.setState(F, 'dash', 'idle', { blend: 8, at: F.at }); F.dir = F.ddir; this.emit('dash', { i: F.i, d: F.dir }); return this.move0(F, E, 0, 0); }
        if (F.sbuf > 0) { F.sbuf = 0; this.setState(F, 'side', 'idle', { blend: 8, at: F.at }); F.dir = F.sdir; this.emit('side', { i: F.i }); return this.move0(F, E, 0, 0); }
        if (guard && st === 'free') this.setState(F, 'guard', 'gd', { blend: 5 }); else if (!guard && st === 'guard') this.setState(F, 'free', 'idle', { blend: 9 });
        const k = guard ? 0.45 : 1; wx = F.ix > 0.3 ? S.fwd * k : F.ix < -0.3 ? -S.back * k : 0; wy = Math.abs(F.iy) > 0.3 ? Math.sign(F.iy) * S.side * k : 0; if (wx && wy) { wx *= 0.75; wy *= 0.8; }
        if (F.crackT > 30 && guard) F.crackT = Math.min(F.crackT, 80);
      } else if (st === 'guard') this.setState(F, 'free', 'idle', { blend: 9 });
      F.walk[0] = lerp(F.walk[0], wy, 0.18); F.walk[1] = lerp(F.walk[1], wx, 0.18); go(F.walk[1], F.walk[0]); adv();
    } else if (st === 'dash') {
      const [T, D] = F.dir > 0 ? S.dash : S.bstep, u = F.t / T; this.face(F, E, S.turn); const v = D / T * (F.dir > 0 ? 1.55 * (1 - u * u * 0.95) : 2.0 * (1 - u)) * F.dir; go(v, 0); F.walk = [0, v * 0.6]; adv();
      if (F.dir > 0 && F.t > 5 && active && this.tryAttack(F)) return this.move0(F, E, vx, vz); if (F.dir > 0 && F.t > 6 && F.held.G) this.setState(F, 'free', null); if (F.t >= T) this.setState(F, 'free', null);
    } else if (st === 'side') {
      const [T, D] = S.sstep, u = F.t / T, v = D / T * 1.75 * (1 - u * u) * F.dir; this.face(F, E, S.turn); go(0, v); F.walk = [v * 0.5, 0]; adv(); if (F.t > 9 && active && this.tryAttack(F)) return this.move0(F, E, vx, vz); if (F.t > 11 && F.held.G) this.setState(F, 'free', null); if (F.t >= T) this.setState(F, 'free', null);
    } else if (st === 'atk') {
      const m = F.mv; F.walk = [0, 0]; if (F.at < m.trk[1]) this.face(F, E, m.trk[0]); let d = adv(); const gap = Math.hypot(E.x - F.x, E.z - F.z) - S.body - E.S.body; if (d > 0 && gap < 0.18 && E.st !== 'down') d *= sat(gap / 0.18); go(d, 0);
      if (m.slam && F.at >= m.slam && !F.warped) { F.warped = 1; const p = F.seg[1]; this.emit('slam', { i: F.i, p: [p[0], 0, p[2]], big: m.sp ? 1 : 0 }); }
      if (active && m.cx) for (const id in m.cx) { const [b, a0, a1] = m.cx[id]; if (F.at >= a0 && F.at <= a1 && F.buf[b] > 0) { F.buf[b] = 0; this.startMove(F, id, { blend: 6 }); return this.move0(F, E, vx, vz); } }
      if (m.next && F.link && F.at >= m.act[1] + 6) { this.startMove(F, m.next, { blend: 6 }); return this.move0(F, E, vx, vz); }
      if (F.at >= m.tot) { if (!F.hitD && active) this.emit('whiff', { i: F.i, id: F.id }); this.setState(F, 'free', 'idle', { blend: 10 }); }
    } else if (st === 'gstun') { go(adv(), 0); this.face(F, E, 4); if (F.t >= F.stun) this.setState(F, F.held.G ? 'guard' : 'free', F.held.G ? 'gd' : 'idle', { blend: 8 }); if (active && F.parry > 0 && F.t > 4) { /* 連続攻撃の2発目も弾ける */ } }
    else if (st === 'parry') { go(adv(), 0); this.face(F, E, 6); if (active && F.t > 3 && (F.buf.J > 0 || F.buf.K > 0 || F.buf.U > 0) && this.tryAttack(F)) return this.move0(F, E, vx, vz); if (F.t >= 20) this.setState(F, 'free', 'idle', { blend: 10 }); }
    else if (st === 'hit' || st === 'stag' || st === 'crush') { go(adv(), 0); if (F.t >= F.stun) this.setState(F, 'free', 'idle', { blend: 10 }); }
    else if (st === 'air') { F.vy -= 0.0085; F.y += F.vy; F.at = Math.min(16, F.at + 0.7); if (F.y <= 0 && F.vy < 0) { F.y = 0; F.st = 'kd'; F.t = 0; F.play('kd', { blend: 5, at: 18 }); this.emit('fall', { i: F.i, p: [F.x, 0, F.z] }); } }
    else if (st === 'kd') { go(adv(), 0); if (F.at >= 23 && !F.fell) { F.fell = 1; this.emit('fall', { i: F.i, p: [F.x, 0, F.z] }); } if (F.at >= an.len - 6) { F.fell = 0; this.setState(F, 'down', 'dn', { blend: 6 }); } }
    else if (st === 'down') { adv(); F.at %= an.len; if (active && F.hp > 0 && F.t > (F.ix || F.iy || F.held.G || F.held.J ? 10 : 26)) this.setState(F, 'up', 'up', { blend: 8 }); }
    else if (st === 'up') { adv(); this.face(F, E, 3); if (F.at >= an.len - 4) { F.inv = 8; this.setState(F, 'free', 'idle', { blend: 10 }); } }
    else if (st === 'pok') { go(adv(), 0); this.face(F, E, 4); if (F.t >= F.stun) this.setState(F, 'free', 'idle', { blend: 10 }); }
    else if (st === 'fall') { F.vy -= 0.0075; F.y += F.vy; F.at = Math.min(16, F.at + 0.5); }
    else if (st === 'pose') { adv(); }
    this.move0(F, E, vx, vz);
  }
  move0(F, E, vx, vz) {
    if (F.st !== 'dash' && F.st !== 'side' && F.st !== 'free' && F.st !== 'guard') F.walk = [F.walk[0] * 0.8, F.walk[1] * 0.8]; F.lean = [lerp(F.lean[0], F.walk[0], 0.2), lerp(F.lean[1], F.walk[1], 0.2)];
    F.kx *= 0.86; F.kz *= 0.86; if (Math.hypot(F.kx, F.kz) < 0.0008) F.kx = F.kz = 0; F.vx = vx + F.kx; F.vz = vz + F.kz; F.x += F.vx; F.z += F.vz;
  }
  bodies() { // 体の重なりと闘技場の縁
    const [a, b] = this.f, solid = f => !['down', 'fall', 'kd', 'air'].includes(f.st) || f.st === 'air'; let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1e-4, min = a.S.body + b.S.body; if (solid(a) && solid(b) && d < min) { const e = (min - d) / d, wa = 0.62, wb = 0.38; a.x -= dx * e * wa; a.z -= dz * e * wa; b.x += dx * e * wb; b.z += dz * e * wb; }
    for (const F of this.f) { const r = Math.hypot(F.x, F.z); if (F.st === 'fall') continue; const knocked = ((F.st === 'kd' && F.at < 22) || F.st === 'air') && F.ringable; if (r > RING - 0.22) { if (knocked && r > RING + 0.05) { F.st = 'fall'; F.vy = 0.012; F.kx = F.x / r * 0.07; F.kz = F.z / r * 0.07; this.emit('ringout', { i: F.i, p: [F.x, 0, F.z] }); this.stats.ringout++; this.finish(1 - F.i, 'ring'); } else if (!knocked) { const k = (RING - 0.22) / r; F.x *= k; F.z *= k; } } }
  }
  strike(F) { // いま当たりの出ている線分
    const m = F.mv; if (F.st !== 'atk' || !m) return null; let k = 0; if (F.at >= m.act[0] && F.at <= m.act[1]) k = 1; else if (m.act2 && F.at >= m.act2[0] && F.at <= m.act2[1]) k = 2; if (!k || F.hitD >= k) return null;
    if (m.kind === 'k') { const s = m.limb === 'L' ? 0 : 5, f = F.c.ft, a = F.world([f[s], f[s + 1] + 0.10, f[s + 2]]), h = F.hipW, kn = vlerp(a, h, 0.35); const p = F.pk || [kn, a]; F.pk = [kn, a]; return { k, cur: [kn, a], prev: p, r: 0.09 }; }
    const cur = m.butt ? F.butt : F.seg, prev = (m.butt ? F.pbutt : F.pseg) || cur; return { k, cur, prev, r: m.r ?? 0.035 };
  }
  combat() {
    const res = []; for (const F of this.f) { if (F.st !== 'atk' || F.mv.kind !== 'k') F.pk = null; F.sk = this.strike(F); }
    const [a, b] = this.f; // 武器同士の衝突
    if (a.sk && b.sk && a.mv.kind !== 'k' && b.mv.kind !== 'k' && !a.mv.sp && !b.mv.sp && this.phase === 'fight') { const o = {}; let best = 9, bp = null; for (let i = 0; i <= 3; i++) { const u = i / 3, d = segSegDist(vlerp(a.sk.prev[0], a.sk.cur[0], u), vlerp(a.sk.prev[1], a.sk.cur[1], u), vlerp(b.sk.prev[0], b.sk.cur[0], u), vlerp(b.sk.prev[1], b.sk.cur[1], u), o); if (d < best) { best = d; bp = vlerp(o.p, o.q, 0.5); } } if (best < 0.10) { this.stats.clash++; for (const F of this.f) { this.setState(F, 'pok', 'pok', { blend: 4 }); F.stun = 24; F.kx = -Math.sin(F.yaw) * 0.07; F.kz = -Math.cos(F.yaw) * 0.07; F.fire = Math.min(100, F.fire + 6); } this.hs = 9; this.emit('clash', { p: bp }); return; } }
    for (const F of this.f) { if (!F.sk) continue; const E = this.f[1 - F.i]; if (E.inv > 0 || ['kd', 'down', 'up', 'fall'].includes(E.st) || (this.phase !== 'fight')) continue; if (E.st === 'atk' && E.mv.inv && E.at >= E.mv.inv[0] && E.at < E.mv.inv[1]) continue; const s = F.sk, o = {}; let hit = null;
      for (let i = 1; i <= 4 && !hit; i++) { const u = i / 4, p = vlerp(s.prev[0], s.cur[0], u), q = vlerp(s.prev[1], s.cur[1], u); for (const c of E.caps) { const d = segSegDist(p, q, c[0], c[1], o); if (d < c[2] + s.r) { hit = { p: vlerp(o.q, o.p, c[2] / Math.max(0.01, d)), z: c[3], v: vsub(s.cur[1], s.prev[1]), s: o.s }; break; } } }
      if (hit) res.push([F, E, s.k, hit]); }
    for (const [F, E, k, h] of res) this.contact(F, E, k, h);
  }
  contact(F, E, k, h) {
    const m = F.mv; if (!m) return; F.hitD = k; const dir = [Math.sin(F.yaw), Math.cos(F.yaw)], two = k === 2, dmg0 = two ? m.dmg2 : m.dmg, fx = two ? m.fx2 : m.fx, kb = two ? m.kb2 : m.kb, stop = two ? m.stop2 : m.stop; const face = Math.abs(wrapPi(Math.atan2(F.x - E.x, F.z - E.z) - E.yaw)) / DEG;
    const canG = (E.st === 'free' || E.st === 'guard' || E.st === 'gstun') && face < 80; const L = { p: h.p, v: h.v, i: F.i, e: E.i, id: F.id, m, z: h.z };
    { const ux = -dir[0], uz = -dir[1], t = (h.p[0] - E.x) * ux + (h.p[2] - E.z) * uz, k = t < 0.1 ? 0.2 - t : 0; L.p = [h.p[0] + ux * k, h.p[1], h.p[2] + uz * k]; const g = E.S.body + 0.1; L.g = [E.x + ux * g, clamp(h.p[1], 0.75, 1.45), E.z + uz * g]; } // 火花は受けた側の手前に出す
    if (canG && E.parry > 0 && m.kind !== 'k') { // 弾き
      E.parry = 0; E.parryCd = 0; this.stats.parry[E.i]++; E.fire = Math.min(100, E.fire + 28); this.setState(E, 'parry', 'par', { blend: 3 }); E.rip = 46; this.setState(F, 'stag', 'st', { blend: 5, as: 1 }); F.stun = m.heavy ? 50 : 42; F.as = F.A.st.len / F.stun; F.kx = -dir[0] * 0.05; F.kz = -dir[1] * 0.05; this.hs = 12; this.emit('parry', L); return; }
    if (canG && (E.st === 'guard' || E.st === 'gstun' || E.held.G)) { // 防御
      this.stats.guard[E.i]++; E.crack = Math.min(100, E.crack + (two ? m.gd : m.gd)); E.crackT = 0; const p = kb * 0.034; E.kx += dir[0] * p; E.kz += dir[1] * p; F.kx -= dir[0] * 0.018; F.kz -= dir[1] * 0.018; const chip = m.sp ? dmg0 * 0.2 : m.heavy ? dmg0 * 0.06 : 0; if (chip) E.hp = Math.max(1, E.hp - chip); E.fire = Math.min(100, E.fire + 2);
      if (E.crack >= 100) { E.crack = 0; this.setState(E, 'crush', 'crush', { blend: 5 }); E.stun = 72; E.as = E.A.crush.len / 72; this.hs = 14; this.emit('crush', L); return; }
      this.setState(E, 'gstun', 'gh', { blend: 3 }); E.stun = m.gs; E.as = E.A.gh.len / m.gs; this.hs = Math.max(3, Math.round(stop * 0.6)); this.emit('guard', L); return; }
    // 大技の踏ん張り：軽い攻撃では止まらない
    let armor = E.st === 'atk' && E.mv.armor && E.at >= E.mv.armor[0] && E.at <= E.mv.armor[1] && !m.heavy;
    const ctr = E.st === 'atk' && !armor && E.at <= (E.mv.act2 ? E.mv.act2[1] : E.mv.act[1]), pun = !ctr && (E.st === 'atk' || E.st === 'stag' || E.st === 'crush'); E.combo++; const n = E.combo, scale = n === 1 ? 1 : Math.max(0.3, 1 - 0.14 * (n - 1)); let dmg = dmg0 * scale * (ctr ? 1.25 : 1) * (F.dmgK || 1); const was = E.st; E.hp = Math.max(0, E.hp - dmg); this.stats.dmg[F.i] += dmg; E.comboD += dmg; this.stats.hits[F.i]++; this.stats.maxCombo[F.i] = Math.max(this.stats.maxCombo[F.i], n); if (ctr) this.stats.counter[F.i]++;
    if (this.practice && E.hp < 1) E.hp = 1; if (!m.sp) F.fire = Math.min(100, F.fire + dmg0 * 0.9); E.fire = Math.min(100, E.fire + dmg0 * 0.55); E.lastHitT = 0; if (m.next && !armor) F.link = 1;
    const ko = E.hp <= 0; this.hs = armor ? 4 : Math.round(stop * (ctr ? 1.35 : 1)) + (ko ? 8 : 0); this.emit('hit', { ...L, dmg, ctr, pun, n, total: E.comboD, armor, ko, fx, heavy: !!m.heavy, two });
    if (armor && !ko) return; const push = kb * (ctr ? 1.2 : 1) * 0.036; E.kx = dir[0] * push; E.kz = dir[1] * push; E.ringable = kb >= 2.4; /* 場外へ落とせるのは、大きく押す技だけ */ let r = fx; if (ko) r = 'kd'; if (was === 'air') { E.airHits = (E.airHits || 0) + 1; r = E.airHits >= 2 || fx === 'kd' ? 'kd' : 'air'; } if (!r && ctr && m.heavy && m.kind === 'v') r = 'stag';
    if (n >= 6 && r !== 'air') r = 'kd'; E.fell = 0; this.turnTo(E, F);
    if (r === 'air') { E.st = 'air'; E.t = 0; E.mv = null; E.vy = was === 'air' ? 0.095 : 0.135; E.play('kd', { blend: 5, at: 6 }); }
    else if (r === 'kd') { if (was === 'air' && E.y > 0.05) { E.st = 'air'; E.mv = null; E.vy = 0.05; E.airHits = 9; E.inv = 40; } else { this.setState(E, 'kd', 'kd', { blend: 4 }); E.y = 0; } }
    else if (r === 'stag') { this.setState(E, 'stag', 'st', { blend: 4 }); E.stun = 40; E.as = E.A.st.len / 40; }
    else { const a = h.z === 'H' && m.kind !== 'k' ? 'hH' : 'hM', s = m.st + (ctr ? 6 : 0); this.setState(E, 'hit', a, { blend: 3 }); E.stun = s; E.as = E.A[a].len / s; }
    if (ko) this.finish(F.i, 'ko');
  }
  turnTo(E, F) { const want = Math.atan2(F.x - E.x, F.z - E.z), d = wrapPi(want - E.yaw); E.yaw = wrapPi(E.yaw + clamp(d, -40 * DEG, 40 * DEG)); }
}
// 技ごとの間合いを実測する（CPU の判断と資料に使う）：正面に立つ相手に当たる距離の範囲と、当たるコマ
export function measure(who = ['luce', 'galan']) {
  const out = {}; for (const i of [0, 1]) { const S = new Sim({ who: i ? [who[1], who[0]] : who }), id = who[i]; out[id] = {}; for (const mv in MOVES[id]) { if (mv === 'sp2') continue; let lo = 99, hi = 0, ff = {}, w = 0; for (let d = 0.72; d <= 4.6; d += 0.12) for (const lat of [0]) { S.newRound(true); S.phase = 'fight'; const A = S.f[0], B = S.f[1]; A.reset(0, 0, 0); B.reset(lat, d, Math.PI); A.hd ||= [0, 1.6, 0]; S.hs = 0; S.startMove(A, mv); let h = 0; for (let t = 0; t < MOVES[id][mv].tot; t++) { const ev = S.step([NOINPUT, NOINPUT]); const e = ev.find(e => e.k === 'hit'); if (e) { h = A.at; break; } } if (h) { lo = Math.min(lo, d); hi = Math.max(hi, d); ff[d.toFixed(2)] = Math.round(h); } } out[id][mv] = { lo, hi, ff }; } }
  return out;
}
