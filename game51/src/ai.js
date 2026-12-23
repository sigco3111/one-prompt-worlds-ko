// 敵の判断。人間と同じ入力だけを使い、相手の状態は「反応の遅れ」ぶん古い情報しか見えない
import { RANGES } from './ranges.js'; import { MOVES } from './moves.js'; import { clamp, rng } from './math.js';
export const LEVELS = {
  easy: { name: "초저녁", delay: 25, guard: 0.38, parry: 0.0, evade: 0.10, err: 0.30, rest: [66, 125], combo: 0.25, punish: 0.25, big: 0.5, learn: 0.0, mix: 0.4, delayAtk: 0, dmg: 0.62 },
  normal: { name: "한밤", delay: 18, guard: 0.62, parry: 0.10, evade: 0.24, err: 0.14, rest: [28, 70], combo: 0.6, punish: 0.6, big: 0.8, learn: 0.8, mix: 0.75, delayAtk: 0.12, dmg: 0.9 },
  hard: { name: "새벽", delay: 13, guard: 0.78, parry: 0.26, evade: 0.36, err: 0.05, rest: [12, 38], combo: 0.85, punish: 0.9, big: 1.0, learn: 1.0, mix: 1.0, delayAtk: 0.34, dmg: 1.0 },
};
const reach = (who, m) => RANGES[who][m]?.hi ?? 2, hitAt = (who, m, d) => { const f = RANGES[who][m]?.ff; if (!f) return 20; let b = 20, e = 9; for (const k in f) if (Math.abs(k - d) < e) { e = Math.abs(k - d); b = f[k]; } return b; };
export class AI {
  constructor(sim, i, level = 'normal', seed = 7) { this.s = sim; this.i = i; this.setLevel(level); this.r = rng(seed); this.reset(); this.habit = { h: 1, v: 1, k: 1, guard: 1, side: 1, rush: 1, back: 1, n: 0 }; }
  setLevel(l) { this.L = LEVELS[l] || l; this.level = l; }
  reset() { this.hist = []; this.plan = null; this.rest = 40; this.seen = -1; this.react = null; this.wx = 0; this.wy = 0; this.wt = 0; this.q = []; this.t = 0; this.press = {}; this.bigCd = 260; this.atkT = []; this.ids ??= []; this.wary = 0; this.rev = 0; }
  // 直近の相手の様子を記録（遅れて見る）
  observe(F, E) {
    this.hist.push({ st: E.st, id: E.id, at: E.at, u: E.uid, d: this.s.dist(), fire: E.fire, vside: E.st === 'side' ? E.dir : Math.sign(Math.round(E.iy || 0)), guard: E.st === 'guard' || E.st === 'gstun', hitD: E.hitD, crack: E.crack, hp: E.hp }); if (this.hist.length > this.L.delay + 1) this.hist.shift(); return this.hist[0];
  }
  tap(b, n = 2) { this.press[b] = n; }
  attack(id, o = {}) { // 技名 → 入力
    const F = this.s.f[this.i], T = F.who === 'galan' ? { h1: ['J', 0], v1: ['K', 0], t1: ['K', 1], bt: ['J', -1], k1: ['L', 0], big: ['U', 0] } : { h1: ['J', 0], v1: ['K', 0], fk: ['K', 1], fh: ['J', 1], bh: ['J', -1], bk: ['K', -1], k1: ['L', 0], fl: ['L', 1], sp1: ['U', 0] }; const [b, x] = T[id]; this.fx = x; this.fxT = 3; this.tap(b); if (o.hold) F.want = o.hold; this.lastAtk = id; this.act = { id, t: 0, chain: this.r() < this.L.combo, hold: o.hold };
  }
  think(o) {
    const { s, L, r } = this, F = s.f[this.i], E = s.f[1 - this.i], V = this.observe(F, E), me = F.who, you = E.who, d = s.dist(), I = { x: 0, y: 0, J: 0, K: 0, L: 0, G: 0, U: 0, D: 0 }; this.t++; if (this.bigCd > 0) this.bigCd--; if (this.rest > 0) this.rest--; const gal = me === 'galan';
    const free = F.st === 'free' || F.st === 'guard' || F.st === 'side' || F.st === 'dash';
    // 癖の記録（同じ手を続けると読まれる）
    if (E.uid !== this.seen) { this.seen = E.uid; this.reactTo = null; if (E.st === 'atk') { const k = E.mv.kind; this.habit[k === 'h' ? 'h' : k === 'k' ? 'k' : 'v'] += 1; } } for (const k of ['h', 'v', 'k', 'guard', 'side', 'back']) this.habit[k] = 1 + (this.habit[k] - 1) * 0.9985; if (V.guard) this.habit.guard += 0.012; if (V.st === 'side') this.habit.side += 0.05;
    if (V.st === 'atk' && V.u !== this.lastU) { this.lastU = V.u; this.atkT.push(this.t); this.ids.push(V.id); if (this.ids.length > 5) this.ids.shift(); } while (this.atkT.length && this.t - this.atkT[0] > 130) this.atkT.shift(); const same = this.ids.length ? this.ids.filter(x => x === this.ids[this.ids.length - 1]).length : 0, press = this.atkT.length + (same >= 4 ? 2.4 * L.learn : same === 3 ? 1.2 * L.learn : 0); // 立て続けに攻められているか
    const thr = 0.5 + 0.42 * L.learn * Math.min(1, Math.max(0, press - 1.5) / 1.5); // 押し込まれているほど、出の速い突きで割り込む
    // ── 防御：見えた攻撃に対して一度だけ判断する
    if (V.st === 'atk' && free) {
      if (this.reactTo !== V.u) { this.reactTo = V.u; const m = MOVES[you][V.id], imp = hitAt(you, V.id, d) - V.at - L.delay, danger = reach(you, V.id) + 0.25 > d - 0.1; this.react = null;
        if (danger && V.at < m.act[1]) { const x = r(), pr = L.parry * (1 + 0.8 * L.learn * (this.habit[m.kind === 'h' ? 'h' : 'v'] > 4 ? 1 : 0)); if (r() < L.err * (same >= 3 ? 1 - 0.8 * L.learn : 1)) this.react = { k: 'none' }; else if (m.kind !== 'k' && x < pr && imp > 2) this.react = { k: 'parry', at: this.t + Math.max(0, imp - 4 - Math.floor(r() * 4)) }; else if ((m.kind === 'v' || m.kind === 't') && x < pr + L.evade && imp > 5) this.react = { k: 'side', dir: r() < 0.5 ? 1 : -1 }; else if (x < pr + L.evade + L.guard) this.react = { k: 'guard', until: this.t + Math.max(12, imp + 16) }; else this.react = { k: 'none' }; }
        else if (V.at > m.act[1] && r() < L.punish) this.punish = this.t + 1; }
    }
    if (V.st === 'atk' && this.react?.k !== 'guard' && MOVES[you][V.id] && V.at > MOVES[you][V.id].act[1] + 1 && !V.hitD && free && this.punished !== V.u) { this.punished = V.u; if (r() < L.punish) this.punish = this.t; }
    const R = this.react; if (R && free) { if (R.k === 'guard') { if (this.t < R.until) { I.G = 1; this.go(I, 0, 0); return this.out(I); } this.react = null; this.rest = Math.min(this.rest, 6 + r() * 14); } else if (R.k === 'parry') { if (this.t >= R.at) { this.tap('G', 6); this.react = null; } return this.out(I); } else if (R.k === 'side') { I.y = R.dir; if (this.t % 3 === 0) { this.react = null; if (r() < L.punish) this.punish = this.t + 11; } this.rest = Math.min(this.rest, 14); return this.out(I); } }
    if (F.st === 'gstun') { this.wasG = 1; if (F.t === 2) this.rev = r() < (L.punish * (0.35 + 0.2 * press) + (same >= 3 ? 0.4 * L.learn : 0)) ? 1 : 0; if (F.t >= F.stun - 3 && this.rev) { this.rev = 0; this.wary = 0; this.react = null; const c = gal ? (d < 1.55 ? (r() < 0.75 ? 'bt' : 'k1') : r() < thr ? 't1' : 'h1') : 'h1'; this.attack(c); this.rest = this.nextRest() * 0.6; } else if (!this.press.J && !this.press.K && !this.press.L) I.G = 1; return this.out(I); }
    if (this.t % 12 === 0) this.pd2 = V.d; if (gal && free && press >= 1 && d < 2.4 && this.t % 14 === 0 && this.wary < this.t && r() < L.guard * (0.42 + 0.22 * press) * (this.rest > 0 ? 1 : 0.6)) this.wary = this.t + 24 + r() * 18 + (same >= 3 ? 40 * L.learn : 0);
    if (F.st === 'parry') { if (r() < 0.25 + L.punish) this.attack(gal ? (d < 1.3 ? 'bt' : 'h1') : 'h1'); return this.out(I); }
    // ── 連携
    if (F.st === 'atk' && this.act) { const m = F.mv, A = this.act; A.t++; if (A.chain && m.cx) for (const n in m.cx) { const [b, a0, a1] = m.cx[n]; if (F.at >= a0 && F.at <= a0 + 3) { const good = F.hitD ? 1 : V.guard ? 0.45 : V.vside ? 0.7 : 0.25; if (r() < good * 0.6) this.tap(b); if (F.at >= a0 + 2) A.chain = false; } } return this.out(I); }
    if (!free) return this.out(I); if (F.st !== 'atk') this.act = null;
    // ── 攻撃：間合いと相手の癖から選ぶ
    const down = ['kd', 'down', 'up', 'air', 'fall'].includes(E.st); if (this.punish && this.t >= this.punish) { this.punish = 0; const c = gal ? (d < 1.5 ? ['bt'] : r() < thr ? ['t1', 'h1'] : ['h1', 't1']) : ['fk', 'h1', 'v1']; const k = c.find(m => reach(me, m) > d + 0.05); if (k && !down) { this.attack(k); this.rest = this.nextRest(); return this.out(I); } }
    const rec = V.st === 'atk' && MOVES[you][V.id] && V.at + L.delay * 0.5 > MOVES[you][V.id].act[1], eager = press < 2 || d > 2.7 || r() < 0.05 + (1 - L.mix) * 0.35; if (gal && rec && press >= 2 && !down && this.rest < 30 && r() < L.punish * 0.3) { const k = d < 1.5 ? 'bt' : r() < thr ? 't1' : 'h1'; if (reach(me, k) > d) { this.attack(k); this.rest = this.nextRest(); return this.out(I); } }
    if (this.rest <= 0 && eager && !down && s.phase === 'fight' && !(this.wary > this.t && press >= 2)) {
      const H = this.habit, w = {}; const add = (m, v) => { if (reach(me, m) - 0.08 > d && (RANGES[me][m].lo || 0) <= d + 0.1) w[m] = Math.max(0.01, v * (this.lastAtk === m && press < 3 ? 0.45 : 1)); }; // 同じ技は続けにくい
      const near = this.pd2 !== undefined && this.pd2 - V.d > 0.12, slow = d < 2.7 ? 1 - 0.78 * L.mix * Math.min(1, press / 2 + (near ? 0.4 : 0)) : 1; if (gal) { add('h1', slow * 1.0 + (H.side - 1) * L.learn * 0.9 + (V.vside ? 1.2 * L.mix : 0)); add('v1', slow * 0.55 + (H.guard - 1) * L.learn * 0.5 + (V.guard ? 0.9 * L.mix : 0)); add('t1', (same >= 3 ? 1 - 0.8 * L.learn : 1) * (0.45 + 0.55 * slow) * 0.8 * (d < 1.4 ? 0.35 : 1) + (V.st === 'dash' ? 0.8 : 0)); add('bt', d < 1.6 ? 1.3 + 1.1 * press * L.mix : 0.1); add('k1', d < 1.3 ? 0.7 + (V.guard ? 1.4 * L.mix : 0) : 0.05); if (F.fire >= 100 && this.bigCd <= 0) add('big', ((V.guard ? 1.8 : 0.7) * L.big + (d > 1.8 ? 0.6 : 0)) * slow); }
      else { add('h1', 1.2 + (V.vside ? 1 : 0)); add('v1', 0.8); add('fk', 0.9); add('fh', 0.9); add('k1', V.guard ? 1.2 : 0.4); add('fl', 0.3); add('bk', 0.4); if (F.fire >= 100) add('sp1', V.st === 'atk' ? 2 : 0.5); }
      if (gal && press >= 2 && d < 2.6) w.wait = 1.1 * L.mix * (same >= 3 ? 1.6 : 1); let tot = 0; for (const k in w) tot += w[k]; if (tot > 0) { let x = r() * tot, pick = null; for (const k in w) { x -= w[k]; if (x <= 0) { pick = k; break; } } if (pick === 'wait' && same >= 3 && r() < 0.45 * L.learn) { I.y = r() < 0.5 ? 1 : -1; this.punish = this.t + 12; this.rest = 16; return this.out(I); } if (pick === 'wait') { this.wary = this.t + 26 + r() * 22; this.rest = 20 + r() * 16; I.G = 1; return this.out(I); } if (pick) { if (pick === 'big') this.bigCd = 420; this.attack(pick, { hold: gal && pick === 'v1' && r() < L.delayAtk ? 12 : 0 }); this.rest = this.nextRest(); return this.out(I); } }
    }
    if (gal && press >= 2 && d < 1.75 && this.t % 20 === 7 && r() < L.mix * 0.42 && Math.hypot(F.x + Math.sin(F.yaw) * -1.2, F.z + Math.cos(F.yaw) * -1.2) < 6) { I.x = -1; I.D = 1; this.rest = Math.min(this.rest, 8); return this.out(I); }
    // ── 位置取り：長柄の届く間合いを保つ
    if (--this.wt <= 0) { this.wt = 18 + r() * 34; const want = gal ? (this.rest > 24 ? 2.55 : 2.0) : 1.7, e = d - want; const x = r(); this.wx = down ? (d > 2.2 ? 0 : -1) : e > 0.35 ? 1 : e < -0.55 ? (x < 0.55 ? -1 : 0) : x < 0.25 ? 1 : x < 0.45 ? -1 : 0; this.wy = r() < 0.42 ? (r() < 0.5 ? 1 : -1) : 0; const edge = Math.hypot(F.x, F.z); if (edge > 5.0) { const c = Math.cos(F.yaw), sn = Math.sin(F.yaw), lx = -(F.x * c - F.z * sn), lz = -(F.x * sn + F.z * c); this.wy = Math.abs(lx) > 1 ? Math.sign(lx) : this.wy || 1; this.wx = lz > 0 ? 1 : 0; } if (d > 3.4 && r() < 0.35) this.dash = 1; else if (d < 1.2 && this.rest > 30 && r() < 0.25 && edge < 5) this.dash = -1; if (d < 2.1 && r() < L.guard * (edge > 5.6 ? 0.9 : 0.4) && this.rest > 8) this.wary = this.t + 14 + r() * 22; }
    if (this.wary > this.t && d < 2.4) I.G = 1; if (this.dash) { I.x = this.dash; I.D = 1; this.dash = 0; return this.out(I); }
    this.go(I, this.wx, press >= 2 && this.rest < 12 ? 0 : this.wy); return this.out(I);
  }
  nextRest() { const [a, b] = this.L.rest; let v = a + this.r() * (b - a); const F = this.s.f[this.i]; if (F.hp < F.S.hp * 0.35) v *= 0.7; return v + 30; }
  go(I, x, y) { I.x = x; I.y = y; }
  out(I) { if (this.fxT > 0) { this.fxT--; I.x = this.fx; I.y = 0; } for (const b in this.press) if (this.press[b] > 0) { this.press[b]--; I[b] = 1; } return I; }
}
// 練習用：決まった技を一定の間で繰り返す
export class Drill { constructor(sim, i, id = 'none') { this.s = sim; this.i = i; this.ai = new AI(sim, i, 'easy'); this.id = id; this.w = 60; } think() { const F = this.s.f[this.i], d = this.s.dist(), I = { x: 0, y: 0, J: 0, K: 0, L: 0, G: 0, U: 0, D: 0 }; if (this.id === 'none') return I; if (this.id === 'guard') { I.G = 1; return I; } if (this.id === 'spar') return this.ai.think(); const E = this.s.f[1 - this.i]; if (F.st === 'free' && !['kd', 'down', 'up', 'air'].includes(E.st)) { const m = this.id === 'chain' ? 'h1' : this.id, hi = reach('galan', m) - 0.25; if (d > hi) { I.x = 1; } else if (d < 1.0 && m !== 'bt' && m !== 'k1') I.x = -1; else if (--this.w <= 0) { this.w = 58; if (m === 'big') F.fire = 100; this.ai.attack(m); } } if (F.st === 'atk' && this.id === 'chain' && F.mv.cx) for (const n in F.mv.cx) if (F.at >= F.mv.cx[n][1] && F.at < F.mv.cx[n][1] + 2) this.ai.tap(F.mv.cx[n][0]); return this.ai.out(I); } }
