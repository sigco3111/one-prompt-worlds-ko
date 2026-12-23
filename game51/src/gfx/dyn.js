// 揺れもの（三つ編み・裾・帯・外套・鎧裾・名札）。ワールド座標の質点列を距離拘束で解く
import { vadd, vsub, vmul, vmad, vdot, vlen, vnorm, qrot, qinv, qmul, qfromTo, clamp, sat, vdist } from '../math.js';
const segClosest = (p, a, b) => { const ab = vsub(b, a), t = clamp(vdot(vsub(p, a), ab) / (vdot(ab, ab) || 1), 0, 1); return vmad(a, ab, t); };
export class Dyn {
  constructor(json, D) {
    const ix = Object.fromEntries(json.bones.map((b, i) => [b.n, i])), R = n => json.bones[ix[n]].r; this.rest = json.bones.map(b => b.r); const r = D.r;
    // 当たり判定用の体の芯（ボーン, 始点, 終点, 半径）
    const cap = (b, p, q, rad) => ({ b: ix[b], p, q, rad }); this.caps = [cap('hips', [0, D.hipsY - 0.10, 0], [0, D.hipsY + 0.08, 0], r.torso * 1.05), cap('sp2', D.sp1, D.sp2, r.torso * 0.95), cap('chest', D.sp2, [0, D.clav[1] - 0.06, -0.01], r.chest)];
    for (const s of ['L', 'R']) { const m = v => s === 'L' ? v : [-v[0], v[1], v[2]]; this.caps.push(cap('leg1' + s, m(D.hip), m(D.knee), r.thigh), cap('shin' + s, m(D.knee), m(D.ankle), r.shin), cap('clav' + s, m([D.clav[0] + 0.04, D.clav[1] - 0.01, -0.01]), m(D.sho), r.uarm * 1.2), cap('arm1' + s, m(D.sho), R('elb' + s), r.uarm)); }
    this.ch = json.chains.map(c => {
      const n = c.pts.length, len = [], par = ix[c.parent], pr = json.bones[par].r; for (let i = 0; i < n - 1; i++) len.push(vdist(c.pts[i], c.pts[i + 1]));
      const lim = c.pts.map((p, i) => this.caps.map((k, j) => { const d = vdist(p, segClosest(p, k.p, k.q)); return !c.col || i < 1 ? 0 : Math.min(k.rad + c.r, d * 0.97); }));
      const stiff = c.name.startsWith('bg') ? 0.82 : c.name.startsWith('lk') ? 0.34 : c.name === 'br' ? 0.045 : c.stiff; return { ...c, stiff, drag: c.name === 'br' ? 0.07 : c.drag, grav: c.name === 'br' ? 1.7 : 1.15, n, len, par, off: c.pts.map(p => vsub(p, pr)), dir: len.map((l, i) => vnorm(vsub(c.pts[i + 1], c.pts[i]))), bi: c.bones.map(b => ix[b]), x: null, v: null, lim };
    });
    for (const c of this.ch) if (c.link) { c.lk = this.ch.find(k => k.name === c.link); c.ll = c.pts.map((p, i) => i < c.lk.pts.length ? vdist(p, c.lk.pts[i]) : 0); }
    this.wind = [0, 0, 0];
  }
  reset() { for (const c of this.ch) c.x = null; }
  step(P, Q, dt, floor = 0, calm = 0) { // P,Q: ワールド姿勢
    const h = clamp(dt, 0, 1 / 24), k60 = h * 60, caps = this.caps; const cw = caps.map(k => [vadd(P[k.b], qrot(Q[k.b], vsub(k.p, this.rest[k.b]))), vadd(P[k.b], qrot(Q[k.b], vsub(k.q, this.rest[k.b])))]);
    for (const c of this.ch) {
      const pp = P[c.par], pq = Q[c.par]; c.tg = c.off.map(o => vadd(pp, qrot(pq, o)));
      if (!c.x || vdist(c.x[0], c.tg[0]) > 0.7) { c.x = c.tg.map(p => p.slice()); c.v = c.tg.map(() => [0, 0, 0]); }
      c.old = c.x.map(p => p.slice()); c.x[0] = c.tg[0]; if (h <= 0) continue; const dr = Math.pow(1 - c.drag, k60);
      for (let i = 1; i < c.n; i++) { const v = c.v[i]; v[0] = v[0] * dr + this.wind[0] * h * (i / c.n); v[1] = v[1] * dr - 9.0 * c.grav * h; v[2] = v[2] * dr + this.wind[2] * h * (i / c.n); const s = 1 - Math.pow(1 - Math.min(0.95, c.stiff * (1.25 - 0.8 * i / c.n) + (i === 1 ? 0.12 : 0) + calm), k60); const x = c.x[i], t = c.tg[i]; for (let a = 0; a < 3; a++) x[a] += v[a] * h + (t[a] - x[a]) * s; }
    }
    if (h > 0) for (let it = 0; it < 4; it++) for (const c of this.ch) {
      const x = c.x; for (let i = 0; i < c.n - 1; i++) { const a = x[i], b = x[i + 1], d = vsub(b, a), l = vlen(d) || 1e-6, e = (l - c.len[i]) / l; if (i === 0) { b[0] -= d[0] * e; b[1] -= d[1] * e; b[2] -= d[2] * e; } else { const wa = 0.3, wb = 0.7; for (let q = 0; q < 3; q++) { a[q] += d[q] * e * wa; b[q] -= d[q] * e * wb; } } }
      if (c.lk && c.lk.x) for (let i = 1; i < Math.min(c.n, c.lk.n); i++) { const a = x[i], b = c.lk.x[i], d = vsub(b, a), l = vlen(d) || 1e-6, e = (l - c.ll[i]) / l * 0.5; for (let q = 0; q < 3; q++) { a[q] += d[q] * e; b[q] -= d[q] * e; } }
      if (c.col) for (let i = 1; i < c.n; i++) { const p = x[i], lm = c.lim[i]; for (let j = 0; j < cw.length; j++) { const R = lm[j]; if (R < 0.02) continue; const q = segClosest(p, cw[j][0], cw[j][1]), dx = p[0] - q[0], dy = p[1] - q[1], dz = p[2] - q[2], l2 = dx * dx + dy * dy + dz * dz; if (l2 < R * R && l2 > 1e-8) { const l = Math.sqrt(l2), s = (R - l) / l; p[0] += dx * s; p[1] += dy * s; p[2] += dz * s; } } if (p[1] < floor + c.r) p[1] = floor + c.r; }
    }
    for (const c of this.ch) {
      if (h > 0) for (let i = 1; i < c.n; i++) { const v = vmul(vsub(c.x[i], c.old[i]), 1 / h), l = vlen(v), m = 5.5; c.v[i] = l > m ? vmul(v, m / l) : v; }
      let q = Q[c.par]; for (let i = 0; i < c.n - 1; i++) { const d = vnorm(vsub(c.x[i + 1], c.x[i])), r = qrot(q, c.dir[i]); q = qmul(qfromTo(r, d), q); P[c.bi[i]] = c.x[i]; Q[c.bi[i]] = q; }
    }
  }
}
