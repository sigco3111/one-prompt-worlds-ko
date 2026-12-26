/* 月まで、みずきり ― 立体を組み立てる道具箱 */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M;

  const hexCache = {};
  const C = MK.col = function (c) {
    if (typeof c !== 'string') return c;
    return hexCache[c] || (hexCache[c] = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255));
  };
  MK.mix = (a, b, t) => { a = C(a); b = C(b); return [M.lerp(a[0], b[0], t), M.lerp(a[1], b[1], t), M.lerp(a[2], b[2], t)]; };
  MK.shade = (a, k) => { a = C(a); return [a[0] * k, a[1] * k, a[2] * k]; };

  class Builder {
    constructor() { this.v = []; this.i = []; this.n = 0; this.stack = []; this.m = null; }
    push(x, y, z, ry, rx, rz, s, sy, sz) { const t = M.trs(x, y, z, ry, rx, rz, s === undefined ? 1 : s, sy, sz); this.stack.push(this.m); this.m = this.m ? M.mul(this.m, t) : t; return this; }
    pop() { this.m = this.stack.pop(); return this; }
    vert(p, n, c, e, s) {
      const m = this.m;
      if (m) {
        p = [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
        n = M.norm([m[0] * n[0] + m[4] * n[1] + m[8] * n[2], m[1] * n[0] + m[5] * n[1] + m[9] * n[2], m[2] * n[0] + m[6] * n[1] + m[10] * n[2]]);
      }
      this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], e || 0, s || 0);
      return this.n++;
    }
    tri(a, b, c) { this.i.push(a, b, c); }

    /* 格子状の面。fn(u,v)->位置、col(u,v,p)->色。closed=u方向がつながる。out=中心点（法線を外向きに）か 'up' */
    surf(nu, nv, fn, col, o) {
      o = o || {};
      const P = [], N = [], w = o.closed ? nu : nu + 1, id = (i, j) => (o.closed ? i % nu : i) + j * w;
      for (let j = 0; j <= nv; j++) for (let i = 0; i < w; i++) { P.push(fn(i / nu, j / nv)); N.push([0, 0, 0]); }
      const tris = [];
      const acc = (a, b, c) => {
        const A = P[a], B = P[b], D = P[c], n = M.cross([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [D[0] - A[0], D[1] - A[1], D[2] - A[2]]);
        for (const k of [a, b, c]) { N[k][0] += n[0]; N[k][1] += n[1]; N[k][2] += n[2]; } tris.push(a, b, c);
      };
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1); acc(a, b, c); acc(b, d, c); }
      let s = 1;
      if (o.out) {
        let k = 0; for (let q = 0; q < P.length; q++) k += o.out === 'up' ? N[q][1] : N[q][0] * (P[q][0] - o.out[0]) + N[q][1] * (P[q][1] - o.out[1]) + N[q][2] * (P[q][2] - o.out[2]);
        if (k < 0) s = -1;
      }
      const base = this.n;
      for (let q = 0; q < P.length; q++) {
        const n = M.norm([N[q][0] * s, N[q][1] * s, N[q][2] * s]), u = (q % w) / nu, v = Math.floor(q / w) / nv;
        this.vert(P[q], n, C(typeof col === 'function' ? col(u, v, P[q], n) : col), typeof o.em === 'function' ? o.em(u, v) : o.em, typeof o.sw === 'function' ? o.sw(P[q]) : o.sw);
      }
      for (const t of tris) this.i.push(base + t);
      return this;
    }
    /* だ円体。c2=下側の色 */
    ell(x, y, z, rx, ry, rz, c, o) {
      o = o || {}; const seg = o.seg || 12, rg = o.rings || Math.max(6, Math.round(seg * .65)), c2 = o.c2 ? C(o.c2) : null, cc = C(c), ns = o.ns || 1.4;
      if (o.rot) { this.push(x, y, z, o.rot[0], o.rot[1], o.rot[2]); x = y = z = 0; }
      this.surf(seg, rg, (u, v) => {
        const a = u * M.TAU, b = (v - .5) * Math.PI, k = Math.cos(b); let q = 1;
        const dx = Math.cos(a) * k, dy = Math.sin(b), dz = Math.sin(a) * k;
        if (o.noise) q += (M.noise3(dx * ns + x * .7 + 9, dy * ns + y * .7 + 5, dz * ns + z * .7 + 3) - .5) * 2 * o.noise;
        return [x + dx * rx * q, y + dy * ry * q, z + dz * rz * q];
      }, (u, v, p) => { let k = c2 ? MK.mix(c2, cc, M.smooth(.1, .8, v)) : cc; if (o.mot) k = MK.shade(k, 1 + (M.noise3(p[0] * o.mot, p[1] * o.mot, p[2] * o.mot) - .5) * .4); return k; },
      { closed: true, out: [x, y, z], em: o.em, sw: o.sw });
      if (o.rot) this.pop();
      return this;
    }
    /* 点列にそった管 */
    tube(pts, rad, c, o) {
      o = o || {}; const seg = o.seg || 7, n = pts.length - 1, R = i => typeof rad === 'function' ? rad(i / n) : Array.isArray(rad) ? rad[i] : rad;
      const fr = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], t = M.norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); const s = M.norm(M.cross(t, Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); return [s, M.cross(s, t)]; });
      const base = this.n, c2 = o.c2 ? C(o.c2) : null;
      for (let i = 0; i <= n; i++) for (let k = 0; k < seg; k++) {
        const a = k / seg * M.TAU, r = R(i), s = fr[i][0], u = fr[i][1], d = [s[0] * Math.cos(a) + u[0] * Math.sin(a), s[1] * Math.cos(a) + u[1] * Math.sin(a), s[2] * Math.cos(a) + u[2] * Math.sin(a)];
        this.vert([pts[i][0] + d[0] * r, pts[i][1] + d[1] * r, pts[i][2] + d[2] * r], d, C(typeof c === 'function' ? c(i / n) : c2 ? MK.mix(c, c2, i / n) : c), o.em, typeof o.sw === 'function' ? o.sw(i / n) : o.sw);
      }
      for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) { const a = base + i * seg + k, b = base + i * seg + (k + 1) % seg; this.i.push(a, b, a + seg, b, b + seg, a + seg); }
      if (o.cap !== false) for (const e of [0, n]) { const q = pts[e], nn = M.norm(M.cross(fr[e][0], fr[e][1])), s = e ? -1 : 1, cc = C(typeof c === 'function' ? c(e / n) : c2 && e ? c2 : c); const m = this.vert(q, [nn[0] * s, nn[1] * s, nn[2] * s], cc, o.em, typeof o.sw === 'function' ? o.sw(e / n) : o.sw); for (let k = 0; k < seg; k++) this.i.push(m, base + e * seg + k, base + e * seg + (k + 1) % seg); }
      return this;
    }
    cyl(a, b, r0, r1, c, o) { return this.tube([a, b], [r0, r1], c, o); }
    cone(x, y, z, r, h, c, o) { return this.tube([[x, y, z], [x, y + h, z]], [r, .001], c, Object.assign({ cap: false }, o)); }
    /* 回転体 profile=[[r,y],...] */
    lathe(x, y, z, prof, c, o) {
      o = o || {}; const seg = o.seg || 12, base = o.flat;
      return this.surf(seg, prof.length - 1, (u, v) => { const q = prof[Math.round(v * (prof.length - 1))], a = u * M.TAU + (o.rot || 0); return [x + Math.cos(a) * q[0], y + q[1], z + Math.sin(a) * q[0]]; },
        typeof c === 'function' ? c : (o.c2 ? (u, v) => MK.mix(o.c2, c, v) : c), { closed: true, out: [x, y + (prof[0][1] + prof[prof.length - 1][1]) / 2, z], em: o.em, sw: o.sw });
    }
    /* 箱。taper=上面の縮み */
    box(x, y, z, sx, sy, sz, c, o) {
      o = o || {}; if (o.ry || o.rx || o.rz) { this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0); x = y = z = 0; }
      const t = o.taper === undefined ? 1 : o.taper, tz = o.taperZ === undefined ? t : o.taperZ, hx = sx / 2, hy = sy / 2, hz = sz / 2;
      const q = [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz], [-hx * t, hy, -hz * tz], [hx * t, hy, -hz * tz], [hx * t, hy, hz * tz], [-hx * t, hy, hz * tz]].map(p => [p[0] + x, p[1] + y, p[2] + z]);
      const cc = C(c), c2 = o.c2 ? C(o.c2) : cc;
      for (const f of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]]) {
        const [a, b, d, e] = f.map(i => q[i]); let n = M.norm(M.cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [e[0] - a[0], e[1] - a[1], e[2] - a[2]]));
        const mid = [(a[0] + d[0]) / 2 - x, (a[1] + d[1]) / 2 - y, (a[2] + d[2]) / 2 - z]; if (M.dot(n, mid) < 0) n = [-n[0], -n[1], -n[2]];
        const s = this.n; f.forEach(i => this.vert(q[i], n, i > 3 ? cc : c2, o.em, o.sw)); this.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
      }
      if (o.ry || o.rx || o.rz) this.pop();
      return this;
    }
    /* 両面の三角・四角の薄片 */
    card(a, b, c, d, col, n, em, sw) { const s = this.n; this.vert(a, n, col, em, sw); this.vert(b, n, col, em, sw); this.vert(c, n, col, em, sw); if (d) { this.vert(d, n, col, em, sw); this.i.push(s, s + 1, s + 2, s, s + 2, s + 3); } else this.i.push(s, s + 1, s + 2); return this; }

    /* 葉のかたまり：もこっとした芯＋表面の葉 */
    foliage(x, y, z, r, c, o) {
      o = o || {}; const R = o.R || Math.random, c2 = o.c2 || MK.shade(c, .55), hi = o.hi || MK.mix(c, '#ffffff', .25), ry = r * (o.flat || .78), sw = o.sw === undefined ? .8 : o.sw;
      this.ell(x, y, z, r * .92, ry * .92, r * .92, c, { seg: 10, noise: .16, ns: 2, c2, sw });
      const n = Math.round((o.cards === undefined ? 34 : o.cards) * r);
      for (let i = 0; i < n; i++) {
        const b = Math.asin(R() * 1.7 - .7), a = R() * M.TAU, k = Math.cos(b), d = [Math.cos(a) * k, Math.sin(b), Math.sin(a) * k];
        const p = [x + d[0] * r * 1.0, y + d[1] * ry * 1.0, z + d[2] * r * 1.0], s = (o.leaf || .34) * (.6 + R() * .8);
        const t = M.norm(M.cross(d, [R() - .5, R() - .2, R() - .5])), u = M.cross(d, t), tilt = (R() - .3) * .7;
        const q = (e, f) => [p[0] + (t[0] * e + (u[0] + d[0] * tilt) * f) * s, p[1] + (t[1] * e + (u[1] + d[1] * tilt) * f) * s, p[2] + (t[2] * e + (u[2] + d[2] * tilt) * f) * s];
        this.card(q(-1, 0), q(0, -.6), q(1, 0), q(0, .6), MK.mix(MK.mix(c2, c, M.sat(d[1] * .5 + .65)), hi, R() * M.sat(d[1] + .4)), M.norm([d[0], d[1] + .3, d[2]]), 0, sw);
      }
      return this;
    }
    /* 草むら */
    grass(x, y, z, h, n, c, o) {
      o = o || {}; const R = o.R || Math.random, c2 = o.c2 || MK.shade(c, .5), sp = o.spread || h * .45;
      for (let i = 0; i < n; i++) {
        const a = R() * M.TAU, d = Math.sqrt(R()) * sp, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, hh = h * (.6 + R() * .6), l = (o.lean || .35) * hh, w = (o.w || .055) * (1 + h * .25), b = R() * M.TAU, dx = Math.cos(b), dz = Math.sin(b), s = this.n, nn = M.norm([dz * .3, 1, -dx * .3]);
        const k = o.sw === undefined ? .5 : o.sw;
        this.vert([px - dz * w, y - .1, pz + dx * w], nn, C(c2), 0, 0); this.vert([px + dz * w, y - .1, pz - dx * w], nn, C(c2), 0, 0);
        this.vert([px - dz * w * .7 + dx * l * .3, y + hh * .6, pz + dx * w * .7 + dz * l * .3], nn, C(c), 0, k * .4); this.vert([px + dz * w * .7 + dx * l * .3, y + hh * .6, pz - dx * w * .7 + dz * l * .3], nn, C(c), 0, k * .4);
        this.vert([px + dx * l, y + hh, pz + dz * l], nn, C(o.tip || c), o.tipEm || 0, k);
        this.i.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4);
        if (o.plume) this.ell(px + dx * l * 1.15, y + hh * 1.02, pz + dz * l * 1.15, .09 * h * .5, .34 * h * .4, .09 * h * .5, o.plume, { seg: 5, rings: 4, sw: k * 1.1, rot: [-b, 0, .5] });
      }
      return this;
    }
    rock(x, y, z, r, c, o) { o = o || {}; return this.ell(x, y, z, r, r * (o.flat || .75), r * (o.z || .9), c || '#7b8294', { seg: o.seg || 9, rings: 6, noise: .26, ns: 1.7, c2: o.c2 || '#4a5063', mot: .8 }); }
  }
  MK.Builder = Builder;
})(window);
