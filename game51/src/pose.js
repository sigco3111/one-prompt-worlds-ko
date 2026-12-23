// 姿勢の計算。制御値（骨盤・胸・武器・手・足）→ 全ボーンのワールド姿勢
// 武器の軌道を先に決め、腕と脚は IK で合わせるので、手は武器から離れず、接地した足は滑らない
import { DEG, vadd, vsub, vmul, vmad, vdot, vcross, vlen, vnorm, vperp, vlerp, qid, qmul, qinv, qnorm, qaxis, qrot, qslerp, qypr, qfromTo, qbasis, qtwist, clamp, sat, lerp, smooth, pchipTangents, hermite } from './math.js';
import { makeSkeleton } from './skeleton.js';

const Q0 = qbasis([1, 0, 0], [0, 0, 1], [0, -1, 0]); // 刃先=前, 刃=下
export const wquat = (az, el, ro) => qmul(qmul(qaxis([0, 1, 0], az * DEG), qaxis([1, 0, 0], -el * DEG)), qmul(Q0, qaxis([0, 1, 0], ro * DEG)));
// 自由な手の向き：指先の方位・仰角、掌の回り
export const CH = { pel: 6, che: 3, hed: 3, w: 3, wq: 4, lh: 3, lq: 4, ft: 10, mv: 1, el: 2, fin: 2, opt: 4 }; // opt: [左手で柄を握る度合い, 柄の位置, 視線の重み, 武器座標(0=根元,1=胸)]

export class Rig {
  constructor(who) {
    const K = makeSkeleton(who); this.who = who; this.K = K; this.D = K.D; this.bones = K.bones; this.ix = K.index; this.n = K.bones.length;
    this.par = K.bones.map(b => b.p ? K.index[b.p] : -1); this.off = K.bones.map((b, i) => b.p ? vsub(b.r, K.bones[K.index[b.p]].r) : b.r);
    const m = v => [-v[0], v[1], v[2]]; this.side = {};
    for (const s of ['L', 'R']) {
      const f = s === 'L' ? v => v : m, ua = f(K.a), fa = f(K.fa), Y = f(K.FR.Y), T = f(K.FR.T), N = f(K.FR.N), h0 = vnorm(vcross(ua, fa));
      const Xh = vcross(T, Y); this.side[s] = { sx: s === 'L' ? 1 : -1, ua, fa, Y, T, N, h0, bu: qinv(qbasis(h0, ua, vcross(h0, ua))), bf: qinv(qbasis(h0, fa, vcross(h0, fa))), Xh, i: Object.fromEntries(['clav', 'arm0', 'arm1', 'elb', 'fore0', 'fore1', 'hand', 'leg0', 'leg1', 'kne', 'shin', 'foot', 'toe'].map(n => [n, K.index[n + s]])), fing: ['I', 'M', 'N', 'P', 'T'].map(k => [0, 1, 2].map(j => K.index['f' + k + j + s])) };
      const D = K.D, hip = f(D.hip), knee = f(D.knee), ank = f(D.ankle), tl = vsub(knee, hip), sl = vsub(ank, knee), hx = [1, 0, 0]; const S = this.side[s];
      S.thL = vlen(tl); S.shL = vlen(sl); S.td = vnorm(tl); S.sd = vnorm(sl); const hx1 = vperp(hx, S.td); S.btd = qinv(qbasis(hx1, S.td, vcross(hx1, S.td))); const hx2 = vperp(hx, S.sd); S.bsd = qinv(qbasis(hx2, S.sd, vcross(hx2, S.sd)));
    }
    this.tilt = who === 'luce' ? 24 : 0; // 柄を斜めに握る角度
    this.gu = who === 'luce' ? 0.070 : 0.072; this.gn = who === 'luce' ? 0.0255 : 0.030;
    this.reach = (K.D.uarm + K.D.farm) * 0.992; this.ballZ = K.D.toe[2] - K.D.ankle[2] - 0.02; this.ankH = K.D.ankle[1];
    this.Q = Array.from({ length: this.n }, qid); this.P = K.bones.map(b => b.r.slice()); this.sw = { L: null, R: null };
  }
  // ── 武器と手の関係
  handFromWeapon(S, hp, wq, freeRoll, from) { // hp: 握り位置, wq: 武器の回転
    let Y = qrot(wq, [0, 1, 0]), Z = qrot(wq, [0, 0, 1]);
    const f = from ? vnorm(vsub(hp, from)) : Z; let t = 0;
    if (freeRoll) Z = vperp(f, Y); else { // 柄は掌の中で少し回り、傾く：前腕の向きに合わせて握りを変える
      const X = vcross(Y, Z), a = vdot(f, Z), b = vdot(f, X), l = Math.hypot(a, b), r = 38 * DEG * (l > 1e-4 ? b / l : 0) * Math.min(1, l * 1.6); Z = vadd(vmul(Z, Math.cos(r)), vmul(X, Math.sin(r))); const ang = Math.atan2(vdot(f, Y), Math.max(-0.2, vdot(f, Z))) / DEG; t = clamp(ang, 6, 62) * DEG; }
    const c = Math.cos(t), s = Math.sin(t); // Y_w = T c + Yh s,  Z_w = Yh c - T s
    const T = vsub(vmul(Y, c), vmul(Z, s)), Yh = vadd(vmul(Y, s), vmul(Z, c)); const X = vcross(T, Yh);
    const q = qmul(qbasis(X, T, Yh), qinv(qbasis(S.Xh, S.T, S.Y))); const o = qrot(q, vadd(vmul(S.Y, this.gu * this.K.hs), vmul(S.N, this.gn * this.K.hs)));
    return { q, wrist: vsub(hp, o) };
  }
  pole(o, sx, n) { // 肘が自然に向く方向。腕を上げるほど前・外へ回す（真上で向きが不定にならないように）
    const l = qrot(qinv(o.chestQ), n), t = smooth(-0.05, 0.85, l[1]), a = smooth(0.2, 1.0, -l[2]); return qrot(o.chestQ, [sx * (0.62 + 0.15 * t + 0.4 * a), -0.78 * (1 - t) - 0.1, -0.25 * (1 - t) + 0.75 * t]);
  }
  elGuess(o, s, sp, hp) { // 肘のおよその位置（腕が曲がるほど外側・下へ）
    const D = this.D, d = vsub(hp, sp), l = Math.min(vlen(d), D.uarm + D.farm), ca = clamp((D.uarm * D.uarm + l * l - D.farm * D.farm) / (2 * D.uarm * (l || 1e-3)), -1, 1), n = vnorm(d), sx = this.side[s].sx; const u = vperp(this.pole(o, sx, n), n); return vadd(sp, vadd(vmul(n, D.uarm * ca), vmul(u, D.uarm * Math.sqrt(1 - ca * ca))));
  }
  // ── 胴まで（シミュレーションでも使う）
  core(c, look) { // c: 制御値, look: 相手の頭の位置（ルート座標）
    const D = this.D, o = this.C ??= {}, p = c.pel; o.hipsQ = qypr(p[3], p[4], p[5]); o.hipsP = [p[0], D.hipsY + p[1], p[2]];
    const qc = qypr(c.che[0], c.che[1], c.che[2]); o.sp1Q = qmul(o.hipsQ, qslerp(qid(), qc, 0.3)); o.sp2Q = qmul(o.hipsQ, qslerp(qid(), qc, 0.66)); o.chestQ = qmul(o.hipsQ, qc);
    o.sp1P = vadd(o.hipsP, qrot(o.hipsQ, vsub(D.sp1, [0, D.hipsY, 0]))); o.sp2P = vadd(o.sp1P, qrot(o.sp1Q, vsub(D.sp2, D.sp1))); o.chestP = vadd(o.sp2P, qrot(o.sp2Q, vsub(D.chest, D.sp2)));
    o.neckP = vadd(o.chestP, qrot(o.chestQ, vsub(D.neck, D.chest)));
    // 視線：相手の頭へ、首の可動域内で
    let hy = c.hed[0], hp = c.hed[1]; const lw = c.opt[2];
    if (look && lw > 0) { const e = vadd(o.neckP, qrot(o.chestQ, [0, 0.13, 0])), d = qrot(qinv(o.chestQ), vsub(look, e)); const yaw = clamp(Math.atan2(d[0], d[2]) / DEG, -72, 72), pit = clamp(-Math.atan2(d[1], Math.hypot(d[0], d[2])) / DEG, -35, 32); hy = lerp(hy, yaw + hy, lw); hp = lerp(hp, pit + hp, lw); }
    const qh = qypr(hy, hp, c.hed[2]); o.neckQ = qmul(o.chestQ, qslerp(qid(), qh, 0.42)); o.headQ = qmul(o.chestQ, qh); o.headP = vadd(o.neckP, qrot(o.neckQ, vsub(D.head, D.neck)));
    return o;
  }
  shoulder(o, sd, hand) { // 鎖骨を手の方向へ少し動かした肩の位置
    const S = this.side[sd], D = this.D, cr = [S.sx * D.clav[0], D.clav[1], D.clav[2]], sr = [S.sx * D.sho[0], D.sho[1], D.sho[2]], cp = vadd(o.chestP, qrot(o.chestQ, vsub(cr, D.chest)));
    let q = o.chestQ; if (hand) { const l = qrot(qinv(o.chestQ), vsub(hand, cp)), n = vlen(l) || 1, up = clamp(l[1] / n, -0.5, 1) * 20, fw = clamp(l[2] / n, -0.5, 1) * 17, cross = clamp(-S.sx * l[0] / n, 0, 1) * 8; q = qmul(o.chestQ, qmul(qaxis([0, 1, 0], -S.sx * (fw + cross) * DEG), qaxis([0, 0, 1], S.sx * up * DEG))); }
    return { cp, q, sp: vadd(cp, qrot(q, vsub(sr, cr))) };
  }
  weapon(o, c) { // 腕の届く範囲へ武器を寄せる → {p,q}
    let p = c.w, q = c.wq; const f = c.opt[3]; if (f > 0) { const p2 = vadd(o.chestP, qrot(o.chestQ, [p[0], p[1] - this.D.chest[1], p[2]])), q2 = qmul(o.chestQ, q); p = f >= 1 ? p2 : vlerp(p, p2, f); q = f >= 1 ? q2 : qslerp(q, q2, f); }
    const two = c.opt[0] > 0.5, fr = this.who === 'galan'; p = p.slice();
    for (let i = 0; i < (two ? 3 : 1); i++) {
      const sR = this.shoulder(o, 'R', p), h = this.handFromWeapon(this.side.R, p, q, fr, this.elGuess(o, 'R', sR.sp, p)); let d = vsub(h.wrist, sR.sp), l = vlen(d); if (l > this.reach) p = vmad(p, d, -(l - this.reach) / l);
      if (two) { const g = vadd(p, qrot(q, [0, c.opt[1], 0])), sL = this.shoulder(o, 'L', g), k = this.handFromWeapon(this.side.L, g, q, true, this.elGuess(o, 'L', sL.sp, g)); d = vsub(k.wrist, sL.sp); l = vlen(d); if (l > this.reach) p = vmad(p, d, -(l - this.reach) / l); }
    }
    return { p, q };
  }
  // ── 全身（描画用）。feet: ルート座標での足 {L:[x,y,z,yaw,pitch],R}
  full(c, look, dt = 1) {
    const o = this.core(c, look), D = this.D, ix = this.ix, Q = this.Q, P = this.P;
    // 脚が伸び切らないよう骨盤を下げる
    const ank = {}; for (const s of ['L', 'R']) ank[s] = this.ankle(c, s);
    let drop = 0; for (const s of ['L', 'R']) { const S = this.side[s], hr = [S.sx * D.hip[0], D.hip[1] - D.hipsY, D.hip[2]], h = vadd(o.hipsP, qrot(o.hipsQ, hr)), a = ank[s].p, L = (S.thL + S.shL) * 0.996, dx = Math.hypot(a[0] - h[0], a[2] - h[2]); if (dx < L) { const my = a[1] + Math.sqrt(L * L - dx * dx); if (h[1] > my) drop = Math.max(drop, h[1] - my); } }
    if (drop > 0) { drop = Math.min(drop, 0.5); for (const k of ['hipsP', 'sp1P', 'sp2P', 'chestP', 'neckP', 'headP']) o[k] = [o[k][0], o[k][1] - drop, o[k][2]]; }
    const set = (n, p, q) => { const i = ix[n]; P[i] = p; Q[i] = q; }; set('hips', o.hipsP, o.hipsQ); set('sp1', o.sp1P, o.sp1Q); set('sp2', o.sp2P, o.sp2Q); set('chest', o.chestP, o.chestQ); set('neck', o.neckP, o.neckQ); set('head', o.headP, o.headQ);
    const W = this.weapon(o, c); this.W = W; const fr = this.who === 'galan';
    // 右手（武器）
    { const sR = this.shoulder(o, 'R', W.p), h = this.handFromWeapon(this.side.R, W.p, W.q, fr, this.elGuess(o, 'R', sR.sp, W.p)); this.arm('R', sR, h, c.el[0], o, dt); this.fingers('R', c.opt[0] > 0 || true ? 1 : 0, 0); }
    { const g = c.opt[0]; let h; const gp = vadd(W.p, qrot(W.q, [0, c.opt[1], 0])); let sL = this.shoulder(o, 'L', g > 0.5 ? gp : c.lhR || c.lh);
      let lp = c.lh, lq = c.lq; const cf = c.opt[3]; if (cf > 0) { lp = vlerp(lp, vadd(o.chestP, qrot(o.chestQ, [lp[0], lp[1] - D.chest[1], lp[2]])), cf); lq = qslerp(lq, qmul(o.chestQ, lq), cf); }
      const free = { q: qmul(lq, qinv(qbasis(this.side.L.Xh, this.side.L.T, this.side.L.Y))), wrist: lp }; // lq: Z=指先, Y=親指側, X=掌
      if (g > 0) { const k = this.handFromWeapon(this.side.L, gp, W.q, true, this.elGuess(o, 'L', sL.sp, gp)); h = g >= 1 ? k : { q: qslerp(free.q, k.q, g), wrist: vlerp(free.wrist, k.wrist, g) }; } else h = free;
      sL = this.shoulder(o, 'L', h.wrist); this.arm('L', sL, h, c.el[1], o, dt); this.fingers('L', lerp(c.fin[0], 1, g), c.fin[1]); }
    for (const s of ['L', 'R']) this.leg(s, o, ank[s], c);
    for (const e of ['eyeL', 'eyeR']) { const i = ix[e]; P[i] = vadd(o.headP, qrot(o.headQ, this.off[i])); Q[i] = o.headQ; }
    return this;
  }
  arm(s, sh, h, swv, o, dt) {
    const S = this.side[s], D = this.D, a = D.uarm, b = D.farm, i = S.i, Q = this.Q, P = this.P; let d = vsub(h.wrist, sh.sp), l = vlen(d); const L = Math.min(l, (a + b) * 0.9985), n = vmul(d, 1 / (l || 1)), wr = vmad(sh.sp, n, L); l = Math.max(L, Math.abs(a - b) + 0.02);
    const ca = clamp((a * a + l * l - b * b) / (2 * a * l), -1, 1), ha = a * Math.sqrt(1 - ca * ca), mid = vmad(sh.sp, n, a * ca);
    // 肘の向き：手首の曲がりが小さく、体の外側下へ自然に落ちる位置を探す
    const u = vperp(this.pole(o, S.sx, n), n), v = vcross(n, u); const hd = qrot(h.q, S.Y), prev = this.sw[s]; let best = 0, bc = 1e9;
    for (let k = -13; k <= 13; k++) { const an = k * 0.13 + swv * DEG, e = vadd(mid, vadd(vmul(u, Math.cos(an) * ha), vmul(v, Math.sin(an) * ha))), f = vnorm(vsub(wr, e)); let cst = (1 - vdot(f, hd)) * 1.15 + k * k * 0.006; if (prev !== null) cst += (an - prev) * (an - prev) * 0.35; const cx = qrot(qinv(o.chestQ), vsub(e, o.chestP)); if (S.sx * cx[0] < 0.12) cst += (0.12 - S.sx * cx[0]) * 4; if (cst < bc) { bc = cst; best = an; } }
    const an = prev === null ? best : prev + clamp(best - prev, -0.16 * dt, 0.16 * dt); this.sw[s] = an;
    const el = vadd(mid, vadd(vmul(u, Math.cos(an) * ha), vmul(v, Math.sin(an) * ha))), ud = vnorm(vsub(el, sh.sp)), fd = vnorm(vsub(wr, el)); let hx = vcross(ud, fd); hx = vlen(hx) < 1e-3 ? vperp(vcross(u, ud), ud) : vnorm(hx); // 肘の軸
    const q1 = qmul(qbasis(hx, ud, vcross(hx, ud)), S.bu), qf = qmul(qbasis(hx, fd, vcross(hx, fd)), S.bf);
    const rel = qmul(qinv(sh.q), q1), tw = qtwist(rel, S.ua), sw0 = qmul(sh.q, qmul(rel, qinv(tw)));
    P[i.clav] = sh.cp; Q[i.clav] = sh.q; P[i.arm0] = sh.sp; Q[i.arm0] = qmul(sw0, qslerp(qid(), tw, 0.3)); P[i.arm1] = sh.sp; Q[i.arm1] = q1; P[i.elb] = el; Q[i.elb] = qslerp(q1, qf, 0.5); P[i.fore0] = el; 
    const hr = qmul(qinv(qf), h.q), ht = qtwist(hr, S.fa); Q[i.fore0] = qmul(qf, qslerp(qid(), ht, 0.22)); P[i.fore1] = vadd(el, vmul(fd, b * 0.5)); Q[i.fore1] = qmul(qf, qslerp(qid(), ht, 0.72));
    P[i.hand] = wr; Q[i.hand] = h.q; this.wristBend = this.wristBend || {}; this.wristBend[s] = Math.acos(clamp(vdot(fd, hd), -1, 1)) / DEG;
  }
  fingers(s, curl, spread) {
    const S = this.side[s], hq = this.Q[S.i.hand], hp = this.P[S.i.hand], ax = vcross(S.Y, S.N), g = this.who === 'luce' ? 1 : 0.94;
    const A = [62, 88, 52], O = [6, 12, 8]; for (let f = 0; f < 4; f++) { let q = hq, p = hp; for (let j = 0; j < 3; j++) { const i = S.fing[f][j]; p = vadd(p, qrot(q, this.off[i])); const an = lerp(O[j] * (0.6 + f * 0.35), A[j] * (g + (f === 0 ? -0.04 : 0.02 * f)), curl); let r = qaxis(ax, an * DEG); if (j === 0) r = qmul(qaxis(S.N, -S.sx * (1.5 - f) * 5 * spread * DEG), r); q = qmul(q, r); this.P[i] = p; this.Q[i] = q; } }
    let q = hq, p = hp; const tax = vnorm(vadd(vmul(S.Y, -S.sx * 0.9), vmul(S.N, S.sx * 0.1))), t2 = vnorm(vadd(vmul(vcross(S.T, S.N), 1), vmul(ax, 0.6))); for (let j = 0; j < 3; j++) { const i = S.fing[4][j]; p = vadd(p, qrot(q, this.off[i])); q = qmul(q, j === 0 ? qmul(qaxis(tax, -lerp(4, 42, curl) * DEG), qaxis(t2, lerp(0, 14, curl) * DEG)) : qaxis(t2, lerp(6, 46, curl) * DEG)); this.P[i] = p; this.Q[i] = q; }
  }
  ankle(c, s) { // 足の制御 → 足首位置。pitch>0 はかかとを上げる
    const k = s === 'L' ? 0 : 5, x = c.ft[k], y = c.ft[k + 1], z = c.ft[k + 2], yaw = qaxis([0, 1, 0], c.ft[k + 3] * DEG), pt = c.ft[k + 4]; const pz = pt >= 0 ? this.ballZ : -0.04, qp = qmul(yaw, qaxis([1, 0, 0], pt * DEG)); const p = vadd([x, y, z], vadd(qrot(yaw, [0, 0, pz]), qrot(qp, [0, this.ankH, -pz]))); return { p, q: qp, tq: pt > 0 && y < 0.12 ? qmul(yaw, qaxis([1, 0, 0], Math.max(0, pt - 55) * DEG)) : qp, yaw };
  }
  leg(s, o, A, c) {
    const S = this.side[s], D = this.D, i = S.i, Q = this.Q, P = this.P, hr = [S.sx * D.hip[0], D.hip[1] - D.hipsY, D.hip[2]], h = vadd(o.hipsP, qrot(o.hipsQ, hr)); let d = vsub(A.p, h), l = vlen(d); const a = S.thL, b = S.shL, L = clamp(l, Math.abs(a - b) + 0.03, (a + b) * 0.9985), n = vmul(d, 1 / (l || 1)), an = vmad(h, n, L);
    const ca = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), ha = a * Math.sqrt(1 - ca * ca); const ff = qrot(A.q, [0, 0, 1]), pf = qrot(o.hipsQ, [S.sx * 0.35, 0, 1]); let pole = vnorm(vadd(vmul(vnorm([ff[0], ff[1] * 0.5, ff[2]]), 0.75), vmul(pf, 0.5))); const u = vperp(pole, n), k = vadd(vmad(h, n, a * ca), vmul(u, ha));
    const td = vnorm(vsub(k, h)), sd = vnorm(vsub(an, k)); const hx = vnorm(vcross(u, n)); const hx1 = vperp(hx, td), hx2 = vperp(hx, sd); // 膝の軸
    const sg = 1; const q1 = qmul(qbasis(vmul(hx1, sg), td, vcross(vmul(hx1, sg), td)), S.btd), q2 = qmul(qbasis(vmul(hx2, sg), sd, vcross(vmul(hx2, sg), sd)), S.bsd);
    const rel = qmul(qinv(o.hipsQ), q1), tw = qtwist(rel, S.td), sw = qmul(o.hipsQ, qmul(rel, qinv(tw)));
    P[i.leg0] = h; Q[i.leg0] = qmul(sw, qslerp(qid(), tw, 0.35)); P[i.leg1] = h; Q[i.leg1] = q1; P[i.kne] = k; Q[i.kne] = qslerp(q1, q2, 0.5); P[i.shin] = k; Q[i.shin] = q2; P[i.foot] = an; Q[i.foot] = A.q; P[i.toe] = vadd(an, qrot(A.q, this.off[i.toe])); Q[i.toe] = A.tq;
  }
}

// ── アニメーション：チャンネルごとに独立したキーを持つ
export class Anim {
  constructor(name, def, stance, chestY = 1.255) {
    this.name = name; this.len = def.len; this.loop = !!def.loop; this.def = def; this.ch = {}; const acc = {}; let cf = 0; // cf: 胸を基準に書いた区間（値は胸からの相対。つなぎ目が跳ねないよう静止時の胸の高さを足しておく）
    const put = (k, f, v) => { (acc[k] ??= []).push([f, v]); };
    for (const key of def.keys) {
      const f = key.f, st = key.st ? stance : null;
      const src = st ? { ...st, ...key } : { ...key }; if (src.opt) cf = src.opt[3]; if (cf >= 0.5) for (const k of ['w', 'lh']) if (src[k]) src[k] = [src[k][0], src[k][1] + chestY, ...src[k].slice(2)];
      for (const k of ['pel', 'che', 'hed', 'mv', 'el', 'fin', 'opt']) if (src[k] !== undefined) { if (st && key[k] === undefined && k === 'mv') continue; put(k, f, Array.isArray(src[k]) ? src[k] : [src[k]]); }
      if (src.w) { put('w', f, src.w.slice(0, 3)); put('wq', f, wquat(src.w[3], src.w[4], src.w[5] || 0)); }
      if (src.lh) { put('lh', f, src.lh.slice(0, 3)); put('lq', f, handQ(src.lh[3], src.lh[4], src.lh[5] || 0)); }
      for (const [k, i] of [['fL', 0], ['fR', 5]]) if (src[k]) { let v = src[k].slice(); while (v.length < 5) v.push(0); if (st && !key[k] && key.mvf) v[2] += key.mvf; put(k, f, v); }
    }
    for (const k in acc) {
      const a = acc[k].sort((p, q) => p[0] - q[0]), xs = a.map(p => p[0]), n = a[0][1].length; if (k === 'wq' || k === 'lq') for (let i = 1; i < a.length; i++) { const p = a[i - 1][1], q = a[i][1]; if (p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3] < 0) a[i][1] = q.map(v => -v); }
      const vs = [], ms = []; for (let c = 0; c < n; c++) { const ys = a.map(p => p[1][c]); vs.push(ys); ms.push(xs.length > 1 ? (k === 'fL' || k === 'fR' ? new Array(xs.length).fill(0) : pchipTangents(xs, ys)) : [0]); }
      this.ch[k] = { xs, vs, ms, n };
    }
  }
  get(k, t, out) {
    const c = this.ch[k]; if (!c) return null; const xs = c.xs, N = xs.length; let i = 0; out = out || new Array(c.n); if (N === 1 || t <= xs[0]) { for (let q = 0; q < c.n; q++) out[q] = c.vs[q][0]; return out; } if (t >= xs[N - 1]) { for (let q = 0; q < c.n; q++) out[q] = c.vs[q][N - 1]; return out; }
    while (i < N - 2 && t > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], u = (t - xs[i]) / h; for (let q = 0; q < c.n; q++) out[q] = hermite(c.vs[q][i], c.vs[q][i + 1], c.ms[q][i], c.ms[q][i + 1], h, u); return out;
  }
  foot(k, t) { // 足：踏み替えのあいだは自動で少し持ち上げ、床をこすらせない
    const o = this.get(k, t), c = this.ch[k]; if (!o || this.def.rootFeet) return o; const xs = c.xs; for (let i = 0; i < xs.length - 1; i++) if (t > xs[i] && t < xs[i + 1]) { const d = Math.hypot(c.vs[0][i + 1] - c.vs[0][i], c.vs[2][i + 1] - c.vs[2][i]), y = Math.max(c.vs[1][i], c.vs[1][i + 1]); if (d > 0.02 && y < 0.05) { const u = (t - xs[i]) / (xs[i + 1] - xs[i]); o[1] += Math.min(0.11, 0.03 + d * 0.16) * Math.sin(Math.PI * u); } } return o;
  }
  sample(t, S) { // S: 既定（構え）の制御値
    const c = {}, g = (k, d) => this.get(k, t) || d.slice(); c.pel = g('pel', S.pel); c.che = g('che', S.che); c.hed = g('hed', S.hed); c.w = g('w', S.w); c.wq = qnorm(g('wq', S.wq)); c.lh = g('lh', S.lh); c.lq = qnorm(g('lq', S.lq)); c.el = g('el', S.el); c.fin = g('fin', S.fin); c.opt = g('opt', S.opt);
    const mv = this.get('mv', t); c.mv = mv ? mv[0] : 0; const L = this.foot('fL', t), R = this.foot('fR', t); c.ft = L ? [...L, ...(R || S.ft.slice(5))] : R ? [...S.ft.slice(0, 5), ...R] : S.ft.slice(); c.ftAnim = !!(L || R); if (!this.def.rootFeet) { c.ft[2] -= c.mv; c.ft[7] -= c.mv; } return c;
  }
}
// 自由な手の向き：az/el=指先の方位・仰角, ro=指先まわりの回転（0で親指が上）
export const handQ = (az, el, ro) => { const y = qmul(qaxis([0, 1, 0], az * DEG), qaxis([1, 0, 0], -el * DEG)); return qmul(y, qaxis([0, 0, 1], ro * DEG)); };
export const stanceCtrl = s => ({ pel: s.pel, che: s.che, hed: s.hed || [0, 0, 0], w: s.w.slice(0, 3), wq: wquat(s.w[3], s.w[4], s.w[5] || 0), lh: s.lh.slice(0, 3), lq: handQ(s.lh[3], s.lh[4], s.lh[5] || 0), el: s.el || [0, 0], fin: s.fin || [0.35, 0.3], opt: s.opt, ft: [...pad5(s.fL), ...pad5(s.fR)], mv: 0 });
const pad5 = v => { v = v.slice(); while (v.length < 5) v.push(0); return v; };
