/* 月まで、みずきり ― 島・住人・うさぎの造形（すべてコードで組み立てる）
   各モデルの正面は北（-z）。y=0 が水面。 */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M, W = MK.World, B = MK.Builder, mix = MK.mix, shade = MK.shade, TAU = Math.PI * 2;
  const Md = MK.Models = {};

  /* 点のならびを、なめらかな曲線にする */
  const cr = (p, n) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], q = p[i], r = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1, 2].map(j => .5 * (2 * q[j] + (r[j] - a[j]) * t + (2 * a[j] - 5 * q[j] + 4 * r[j] - d[j]) * t * t + (3 * q[j] - a[j] - 3 * r[j] + d[j]) * t * t * t))); } } o.push(p[p.length - 1]); return o; };
  const TOP = { start: 1.1, frog: 1.3, sakura: 2.3, bamboo: 2.0, lotus: 1.1, wheel: 1.7, light: 2.5, ice: 1.8, whirl: 2.2, chime: 2.2, ura: 2.6, cape: 2.8 };
  const PAL = {
    start: ['#59627e', '#6d7590'], frog: ['#6fa552', '#d8c795'], sakura: ['#86b35c', '#e2cfa2'], bamboo: ['#6f9c4c', '#cdbf90'], lotus: ['#5f9e6a', '#b9bd92'],
    wheel: ['#8fb457', '#dcc896'], light: ['#7f8799', '#9aa0b0'], ice: ['#9fc0d6', '#b9d3e2'], whirl: ['#4f7f78', '#8fa095'], chime: ['#7fae7a', '#e6d6b0'], ura: ['#c9b566', '#dccf9c'], cape: ['#a9b48a', '#e8e0c4'],
    restTorii: ['#7d8898', '#a5aab6'], restPine: ['#6f8f5a', '#b9b39a'], restTwin: ['#7d8898', '#a5aab6']
  };

  function edgeR(o, a) { return o.r * (1 + .13 * (M.noise3(Math.cos(a) * 1.7 + o.r, Math.sin(a) * 1.7 + 7, 3.3) - .5) * 1.5); }
  Md.ground = function (o, lx, lz) {
    if (o.look === 'nap') { const q = (lx * lx) / (23.5 * 23.5) + (lz * lz) / (25 * 25); return q < 1 ? -4.2 + 8.4 * Math.sqrt(1 - q) : -4.2; }
    const d = Math.hypot(lx, lz), a = Math.atan2(lz, lx), q = d / edgeR(o, a), top = TOP[o.look] === undefined ? .9 : TOP[o.look];
    let h = top * M.smooth(.98, .45, q) + .55 * M.smooth(1.03, .84, q) - Math.max(0, q - 1) * 9;
    h += (M.noise3(lx * .32 + 3, 1.5, lz * .32 + o.r) - .5) * .7 * M.smooth(.95, .7, q);
    if (o.look === 'light') h += M.noise3(lx * .5, 4, lz * .5) * 1.2 * M.smooth(.85, .4, q);
    return h;
  };
  Md.shoreR = o => o.look === 'nap' ? 18.6 : o.r * .9;
  Md.lantern = o => o.look === 'nap' ? [0, 5] : o.look === 'light' ? [5.5, 5.5] : o.look === 'ura' ? [-2, 4.6] : [0, o.r * .33];
  Md.residentAt = o => { const l = Md.lantern(o); return [l[0] + 2.7, l[1] + .9]; };

  function island(b, o, R) {
    const pal = PAL[o.look], rough = o.look === 'light' || o.look.startsWith('rest') || o.look === 'start';
    b.surf(44, 13, (u, v) => { const a = u * TAU, d = v * 1.25 * edgeR(o, a), x = Math.cos(a) * d, z = Math.sin(a) * d; return [x, Md.ground(o, x, z), z]; },
      (u, v, p) => { const g = M.smooth(.35, .95, p[1]); let c = mix(pal[1], pal[0], g); const n = M.noise3(p[0] * .55, 2, p[2] * .55); c = shade(c, .82 + n * .4); if (p[1] < .12) c = shade(c, .62); return c; }, { closed: true, out: 'up', em: -1 });
    const n = rough ? 9 : 6;
    for (let i = 0; i < n; i++) { const a = R() * TAU, d = o.r * (.93 + R() * .16), r = .5 + R() * (rough ? 1.5 : .9); b.rock(Math.cos(a) * d, .05, Math.sin(a) * d, r); }
  }
  /* 灯籠。火袋の光は、目覚めると灯る */
  function lantern(b, x, y, z, s) {
    b.push(x, y, z, 0, 0, 0, s || 1); const st = '#a9afbd', d = '#747b8d';
    b.lathe(0, 0, 0, [[1.0, -.4], [1.0, .22], [.72, .34], [.34, .46], [.28, 1.5], [.36, 1.62], [.78, 1.82], [.82, 1.98], [.0, 2.0]], st, { seg: 6, c2: d });
    b.box(0, 2.42, 0, .92, .86, .92, '#ffd58a', { em: 1.0 });
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.box(i * .46, 2.42, j * .46, .16, .9, .16, d);
    b.box(0, 2.42, .47, .08, .86, .05, d); b.box(0, 2.42, -.47, .08, .86, .05, d); b.box(.47, 2.42, 0, .05, .86, .08, d); b.box(-.47, 2.42, 0, .05, .86, .08, d);
    b.lathe(0, 2.84, 0, [[1.18, -.02], [1.22, .1], [.72, .34], [.26, .66], [.16, .74], [.24, .86], [.2, 1.02], [.0, 1.2]], st, { seg: 6, c2: d });
    b.pop();
  }
  function torii(b, x, y, z, ry, s, c) {
    b.push(x, y, z, ry || 0, 0, 0, s || 1); c = c || '#c8452f'; const k = '#33344a';
    for (const i of [-1, 1]) { b.cyl([i * 3.2, -1.2, 0], [i * 2.95, 6.2, 0], .34, .28, c, { seg: 9 }); b.cyl([i * 3.22, -1.2, 0], [i * 3.18, .7, 0], .44, .42, k, { seg: 9 }); }
    b.box(0, 4.85, 0, 7.3, .46, .3, c); b.box(0, 5.6, 0, .5, 1.1, .16, k);
    const L = 14; for (let i = 0; i < L; i++) { const a = i / L * 2 - 1, e = (i + 1) / L * 2 - 1, f = q => 6.35 + q * q * .55, m = (a + e) / 2; b.box(m * 4.5, f(m), 0, 4.5 * 2 / L * 1.04, .42, .5, c, { rz: (f(e) - f(a)) / (4.5 * 2 / L) }); b.box(m * 4.7, f(m) + .36, 0, 4.7 * 2 / L * 1.04, .3, .68, k, { rz: (f(e) - f(a)) / (4.7 * 2 / L) }); }
    b.pop();
  }
  Md.torii = torii;
  function pine(b, x, y, z, s, R, lean) {
    b.push(x, y, z, R() * TAU, 0, 0, s); const tr = '#7b5a48', L = lean === undefined ? 1.4 : lean;
    const p = [[0, -.3, 0], [.25 * L, 1.2, .1], [.9 * L, 2.5, -.1], [1.0 * L, 3.8, .2], [1.7 * L, 5.0, .1]];
    b.tube(p, t => .42 * (1 - t * .7), tr, { seg: 7, c2: '#5d4338' });
    const g = '#4f8a5b';
    for (const q of [[1.7 * L, 5.5, .1, 1.7], [-.4, 4.0, .9, 1.35], [2.3 * L, 3.9, -.8, 1.35], [-.5, 2.7, -.8, 1.1], [2.5 * L, 2.6, .9, 1.0]]) { b.cyl([q[0] * .5 + .4 * L, q[1] - .6, q[2] * .3], [q[0], q[1] - .1, q[2]], .13, .07, tr, { seg: 5 }); b.foliage(q[0], q[1], q[2], q[3], g, { R, flat: .4, cards: 34, leaf: .26, sw: .35, hi: '#9fce8c' }); }
    b.pop();
  }
  function flowers(b, o, R, n, cols, rad) {
    n = Math.round(n * 1.8); for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * (rad || o.r * .78), x = Math.cos(a) * d, z = Math.sin(a) * d, y = Md.ground(o, x, z), h = .3 + R() * .35, c = cols[Math.floor(R() * cols.length)]; b.cyl([x, y - .05, z], [x, y + h, z], .025, .02, '#4f7f45', { seg: 3, sw: .15, cap: false }); for (let k = 0; k < 5; k++) { const q = k / 5 * TAU; b.card([x, y + h, z], [x + Math.cos(q - .5) * .13, y + h + .05, z + Math.sin(q - .5) * .13], [x + Math.cos(q) * .22, y + h + .06, z + Math.sin(q) * .22], [x + Math.cos(q + .5) * .13, y + h + .05, z + Math.sin(q + .5) * .13], MK.col(c), [0, 1, 0], .06, .15); } }
  }
  function tufts(b, o, R, n, c, h, opt) { n = Math.round(n * 2.6); for (let i = 0; i < n; i++) { const a = R() * TAU, d = o.r * (.25 + R() * .58), x = Math.cos(a) * d, z = Math.sin(a) * d; b.grass(x, Md.ground(o, x, z), z, h * (.7 + R() * .6), 9, c, Object.assign({ R }, opt)); } }
  function hut(b, x, y, z, ry, s, o) {
    o = o || {}; b.push(x, y, z, ry, 0, 0, s);
    b.box(0, 1.35, 0, 4.2, 2.7, 3.6, o.wall || '#d9c9a8', { c2: '#a08a6c' });
    for (const i of [-2.1, -.7, .7, 2.1]) b.box(i, 1.35, -1.82, .16, 2.7, .12, '#6e4a33');
    b.box(-1.38, 1.6, -1.84, 1.1, 1.1, .06, '#ffcf82', { em: .85 }); b.box(1.38, 1.3, -1.84, 1.1, 2.2, .06, '#ffdca0', { em: .7 }); b.box(0, 1.2, -1.84, 1.1, 2.3, .06, '#7d5439');
    b.box(-1.38, 1.6, -1.9, 1.1, .07, .05, '#6e4a33'); b.box(-1.38, 1.6, -1.9, .07, 1.1, .05, '#6e4a33');
    const r = o.roof || '#c39a57';
    b.box(0, 3.55, 0, 5.6, 2.0, 5.0, r, { taper: .5, taperZ: .04, c2: shade(r, .6) }); b.box(0, 4.6, 0, 3.0, .34, .5, shade(r, .75));
    b.pop();
  }

  /* ---- 島ごとの造形 ---- */
  const LOOK = {
    start(b, o, R) {
      island(b, o, R); b.rock(2.6, 1.2, -1.5, 2.0); b.rock(-3.4, 1, 1.4, 1.5); pine(b, -3, 1, 2.8, .72, R, 1);
      for (let i = 0; i < 7; i++) { const a = R() * TAU, d = 2 + R() * 4; b.ell(Math.cos(a) * d, 1.35, Math.sin(a) * d, .16, .22, .16, '#ffe9b0', { seg: 5, rings: 4, em: .5, noise: .2 }); }
      tufts(b, o, R, 6, '#7fa35c', .7);
    },
    frog(b, o, R) {
      island(b, o, R);
      // しだれ柳
      const y = Md.ground(o, -5, -3); b.tube([[-5, y - .4, -3], [-4.6, y + 2, -2.9], [-3.6, y + 4.4, -3.1], [-3.0, y + 6.2, -3]], t => .75 * (1 - t * .55), '#6f5a48', { seg: 8, c2: '#574436' });
      b.foliage(-2.9, y + 7, -3, 2.5, '#7fb55a', { R, flat: .6, cards: 40 }); b.foliage(-5, y + 6.4, -3.6, 1.9, '#76ab55', { R, flat: .6, cards: 40 });
      for (let i = 0; i < 190; i++) { const a = R() * TAU, d = 1.2 + R() * 2.8, x = -3.6 + Math.cos(a) * d * 1.15, z = -3.2 + Math.sin(a) * d, h = 2.6 + R() * 2.6, t = y + 7.2 - d * .45; const s = b.n; const c = mix('#6da04b', '#b6dc7c', R()), n = [Math.cos(a), .3, Math.sin(a)], w = .055; b.vert([x - w, t, z], n, c, 0, .3); b.vert([x + w, t, z], n, c, 0, .3); b.vert([x - w * .7, t - h * .6, z], n, c, 0, 1); b.vert([x + w * .7, t - h * .6, z], n, c, 0, 1); b.vert([x, t - h, z], n, shade(c, 1.1), 0, 1.8); b.i.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4); }
      // 大きな蓮の葉の傘
      for (const [x, z, h, r] of [[6, -2, 4.2, 2.1], [8, 1.5, 3, 1.6], [4.4, -5.6, 3.3, 1.7], [-9, 3.4, 2.7, 1.5]]) leafUmbrella(b, x, Md.ground(o, x, z), z, h, r, '#77b45f');
      mushrooms(b, o, R, 7); tufts(b, o, R, 16, '#7fb45a', .8); flowers(b, o, R, 26, ['#fff1c9', '#f7d774', '#e9f2ff']);
    },
    sakura(b, o, R) {
      island(b, o, R); const x = -4, z = -4, y = Md.ground(o, x, z), bark = '#6b4b48', k2 = '#4e3636';
      b.push(x, y, z);
      b.tube([[0, -.6, 0], [.3, 1.6, .1], [-.4, 3.6, .3], [-.2, 5.6, 0], [.6, 7.6, -.4]], t => 1.15 * (1 - t * .62), bark, { seg: 9, c2: k2 });
      const br = [[[-.3, 3.4, .3], [-2.8, 5.4, 1.2], [-5.2, 7.0, 1.6]], [[-.3, 4.2, .2], [2.6, 6.0, 1.6], [5.0, 7.2, 2.6]], [[-.2, 5.2, 0], [-1.8, 7.2, -2.6], [-3.4, 8.8, -4.2]], [[.1, 6, -.1], [2.6, 8.0, -2.2], [4.6, 9.4, -3.2]], [[.5, 7.4, -.3], [.6, 9.4, .4], [.2, 11, .8]]];
      br.forEach(p => b.tube(p, t => .48 * (1 - t * .7), bark, { seg: 6, c2: k2 }));
      const pk = ['#f3bfe0', '#fbd3ee', '#eba9d2'];
      [[-5.4, 7.8, 1.7, 2.6], [5.2, 8, 2.8, 2.5], [-3.6, 9.6, -4.2, 2.6], [4.8, 10.2, -3.2, 2.6], [0, 12, .8, 2.9], [-2.4, 10.4, 1.8, 2.5], [2.4, 10.4, 1.2, 2.4], [-6.6, 6.8, 3.2, 1.7], [6.8, 7, 1.2, 1.7], [0, 9.6, -3.6, 2.2]].forEach((q, i) => b.foliage(q[0], q[1], q[2], q[3], pk[i % 3], { R, flat: .72, cards: 44, leaf: .3, c2: '#c06fae', hi: '#ffffff', sw: .5 }));
      b.pop();
      // 野点の席
      const ex = 7, ez = 2, ey = Md.ground(o, ex, ez); b.box(ex, ey + .55, ez, 3.6, .2, 1.7, '#c9302f', { c2: '#8d1f28', ry: .3 }); for (const i of [-1.4, 1.4]) b.box(ex + i, ey + .2, ez - i * .3, .2, .6, 1.3, '#6e4a33');
      b.cyl([ex + 1.8, ey - .2, ez - 1.6], [ex + 1.6, ey + 4.6, ez - 1.4], .09, .07, '#4b3428'); b.lathe(ex + 1.6, ey + 3.8, ez - 1.4, [[2.7, 0], [2.6, .08], [1.4, .52], [.1, .86], [0, 1.0]], (u, v) => (Math.floor(u * 16) % 2 ? MK.col('#d8433a') : MK.col('#c5332f')), { seg: 16 });
      b.ell(ex - .4, ey + .78, ez, .16, .13, .16, '#e9e3cf'); b.ell(ex + .1, ey + .78, ez + .2, .16, .13, .16, '#cfe0c0');
      for (let i = 0; i < 160; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 13, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (Math.hypot(px, pz) > o.r * .95) continue; const py = Md.ground(o, px, pz) + .05, s = .13; b.card([px - s, py, pz], [px, py, pz - s * .6], [px + s, py, pz], [px, py, pz + s * .6], MK.col('#f9cfdb'), [0, 1, 0], .05); }
      tufts(b, o, R, 12, '#8fbb5f', .6); flowers(b, o, R, 16, ['#fbe0e8', '#f3b9c9']);
    },
    bamboo(b, o, R) {
      island(b, o, R);
      for (let i = 0; i < 46; i++) {
        const a = R() * TAU, d = 2.4 + Math.sqrt(R()) * 9.5, x = Math.cos(a) * d - 1, z = Math.sin(a) * d - 4.5; if (Math.hypot(x, z) > o.r * .8 || (z > 1 && Math.abs(x) < 7)) continue;
        const y = Md.ground(o, x, z), h = 10 + R() * 8, l = (R() - .5) * 3, l2 = (R() - .5) * 3, n = 7, p = []; for (let k = 0; k <= n; k++) { const t = k / n; p.push([x + l * t * t, y - .3 + h * t, z + l2 * t * t]); }
        const g = mix('#7fae4d', '#a9cc63', R()); b.tube(p, t => .21 * (1 - t * .65), q => shade(g, (Math.round(q * n) % 2 ? .8 : 1.05)), { seg: 5, sw: t => t * t * 2.6, cap: false });
        for (let k = 0; k < 15; k++) { const t = .42 + R() * .58, q = [x + l * t * t, y + h * t, z + l2 * t * t], aa = R() * TAU, L = .9 + R() * .9, dx = Math.cos(aa), dz = Math.sin(aa), w = .16; b.card(q, [q[0] + dx * L * .5 - dz * w, q[1] - .05, q[2] + dz * L * .5 + dx * w], [q[0] + dx * L, q[1] - .5 * L, q[2] + dz * L], [q[0] + dx * L * .5 + dz * w, q[1] - .05, q[2] + dz * L * .5 - dx * w], mix('#5f9843', '#b7da74', R()), M.norm([dx * .4, 1, dz * .4]), 0, t * t * 2.8); }
      }
      hut(b, 8.4, Md.ground(o, 8.4, -1) - .1, -1, 2.5, .95, { roof: '#a88c50' });
      for (let i = 0; i < 6; i++) { const a = 2.6 + i * .35, x = Math.cos(a) * 9.5, z = Math.sin(a) * 9.5, y = Md.ground(o, x, z); b.cone(x, y - .1, z, .34, 1.1 + R() * .5, '#b0844e', { seg: 7, c2: '#e2cf8d' }); }
      tufts(b, o, R, 16, '#86b254', .7);
    },
    lotus(b, o, R) {
      island(b, o, R);
      for (const [x, z, h, r] of [[-6, -3, 9, 3.6], [6.5, -5, 11.5, 3.9], [-9.5, 3.5, 6, 2.7], [10, 2.5, 6.4, 2.8], [1, -10, 8, 3.1], [-3, -11, 5, 2.4], [12.5, -3, 4, 2]]) leafUmbrella(b, x, Md.ground(o, x, z), z, h, r, '#5fae78');
      for (const [x, z, h, s] of [[-1.5, -5, 12.5, 2.2], [9.6, -7.4, 8, 1.6], [-10.6, -3.2, 7.4, 1.5], [4.4, -9.6, 5.6, 1.2]]) { const y = Md.ground(o, x, z); b.tube([[x, y - .3, z], [x + .5, y + h * .5, z], [x, y + h, z]], .17, '#6fae72', { seg: 6, sw: t => t * t * 1.2 }); bigLotus(b, x, y + h, z, s); }
      tufts(b, o, R, 18, '#69ab72', .9); mushrooms(b, o, R, 4);
    },
    wheel(b, o, R) {
      island(b, o, R); const y = Md.ground(o, -5, -4);
      hut(b, -5, y - .1, -4, .15, 1.7, { roof: '#5d6f94', wall: '#e4d8bd' });
      b.box(-5.2, y + 9.2, -4, 1.1, 2.4, 1.1, '#9aa0b0');
      // 石積みと樋
      b.box(4.4, 1.6, -4.4, 2.2, 5.4, 4.2, '#8b91a1', { c2: '#5a6072' }); b.box(9.4, 6.1, -8.6, .8, .4, 9, '#8a5a38', { ry: -.2 }); for (const i of [-11.4, -6.4]) b.cyl([9.4, -.5, i], [9.4, 6, i], .2, .2, '#6e4a33');
      pine(b, -10.5, 1.4, 4.4, .95, R); pine(b, -2, 1.7, -12, 1.25, R);
      for (let i = 0; i < 9; i++) { const x = -9 + i * 1.5, z = 8.4 + Math.sin(i) * .3; b.cyl([x, Md.ground(o, x, z) - .2, z], [x, Md.ground(o, x, z) + .9, z], .1, .1, '#7b5a48', { seg: 5 }); if (i) b.box(x - .75, Md.ground(o, x - .75, z) + .7, z, 1.6, .1, .08, '#8a6a52'); }
      // 稲
      for (let i = 0; i < 60; i++) { const x = -3 + (i % 10) * .9 + 2, z = 3 - Math.floor(i / 10) * .9 - 1; if (Math.hypot(x, z - o.r * .33) < 3) continue; b.grass(x + 4, Md.ground(o, x + 4, z), z, .9, 5, '#c9c25a', { R, c2: '#7f9340', tip: '#f0dc86', spread: .2 }); }
      tufts(b, o, R, 14, '#93b957', .7); flowers(b, o, R, 14, ['#f7d774', '#ffffff']);
    },
    nap(b, o, R) {
      // 苔むした大きな丸い島……
      b.surf(40, 16, (u, v) => { const a = u * TAU, d = v * 1.03, x = Math.cos(a) * d * 23.5, z = Math.sin(a) * d * 25; return [x, Math.max(-4.4, Md.ground(o, x * .999, z * .999)) + (d < .95 ? (M.noise3(x * .3, 0, z * .3) - .5) * .5 : 0), z]; },
        (u, v, p) => { const n = M.noise3(p[0] * .16 + 4, 1, p[2] * .16 + 2), m = M.smooth(.40, .56, n) * M.smooth(.1, 1.6, p[1]); return shade(mix('#54607c', '#78a563', m), .85 + M.noise3(p[0] * .8, 3, p[2] * .8) * .35); }, { closed: true, out: 'up', em: -1 });
      pine(b, -6, 3.6, 2, .95, R); pine(b, 7.5, 3.3, 6, .7, R);
      for (let i = 0; i < 16; i++) { const a = R() * TAU, d = 4 + R() * 12, x = Math.cos(a) * d, z = Math.sin(a) * d; b.grass(x, Md.ground(o, x, z), z, .9, 8, '#86b266', { R }); }
      flowers(b, o, R, 22, ['#fff1c9', '#cfe1ff'], 13);
      // 目の盛り上がり
      for (const s of [-1, 1]) b.ell(s * 10.5, 1.5, -15, 3.6, 3.2, 3.6, '#5c6886', { seg: 16, c2: '#4a5570', mot: .5 });
    },
    light(b, o, R) {
      island(b, o, R); for (const [x, z, r] of [[-5, -4, 4], [4, -6, 3.4], [-7, 3, 2.8], [1, -8, 3]]) b.rock(x, 1.0, z, r, '#7f8799');
      const x = -1.5, z = -2.5, y = 2.5; b.push(x, y, z);
      b.lathe(0, 0, 0, [[4.2, -3], [4.0, .6], [3.4, .9], [3.1, 1], [2.05, 17.6]], (u, v, p) => { const k = Math.floor((p[1] + 1) / 3.75) % 2; return p[1] < 1 ? MK.col('#8b91a1') : MK.col('#efeae0'); }, { seg: 16 });
      for (let i = 0; i < 3; i++) { const q = 4 + i * 5, r = 3.1 - (q - 1) / 16.6 * 1.05; b.lathe(0, q, 0, [[r + .03, 0], [r - .12, 2.1]], '#c8452f', { seg: 16 }); }
      b.lathe(0, 17.6, 0, [[2.0, -.3], [3.0, 0], [3.0, .3], [2, .32]], '#4a5570', { seg: 16 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.cyl([Math.cos(a) * 2.9, 17.9, Math.sin(a) * 2.9], [Math.cos(a) * 2.9, 18.9, Math.sin(a) * 2.9], .05, .05, '#4a5570', { seg: 4 }); } b.lathe(0, 18.9, 0, [[2.95, -.05], [2.95, .05]], '#4a5570', { seg: 16 });
      b.lathe(0, 18, 0, [[1.45, 0], [1.45, 2.7]], '#ffe2a0', { seg: 10, em: 1.2 }); b.lathe(0, 20.7, 0, [[2.2, 0], [1.9, .3], [.9, 1.4], [.2, 1.9], [.14, 2.8], [0, 2.9]], '#c8452f', { seg: 14 });
      b.box(0, 1.9, 3.35, 1.3, 2.3, .4, '#6e4a33'); b.box(.2, 8.2, 2.66, .7, .9, .3, '#ffd58a', { em: .9 }); b.box(.1, 12.6, 2.38, .7, .9, .3, '#ffd58a', { em: .9 });
      b.pop(); tufts(b, o, R, 9, '#8fa86a', .7);
    },
    ice(b, o, R) {
      island(b, o, R);
      const cr = (x, z, h, r, a, t) => { b.push(x, Md.ground(o, x, z) - .6, z, a, t, 0); b.lathe(0, 0, 0, [[r * .8, 0], [r, h * .3], [r * .72, h * .82], [0, h]], (u, v) => mix('#6fb7dd', '#f2fcff', v * .85 + (Math.floor(u * 6) % 2) * .15), { seg: 6, em: .12 }); b.pop(); };
      [[-7, -5, 13, 2, .3, -.14], [-10, -1, 8, 1.5, 1, -.3], [-4, -9, 17, 2.3, 2, .08], [1, -11, 20, 2.5, .4, .04], [6, -9, 14, 2, 1.2, .16], [9.6, -4.5, 9, 1.7, 2.2, .3], [11.8, .5, 5.4, 1.2, .3, .3], [-12, 4, 4.4, 1.1, .8, -.35]].forEach(q => cr(...q));
      // 祠
      const y = Md.ground(o, 1, -4); b.push(1, y, -4, 0, 0, 0, 1.15); b.box(0, .4, 0, 4.4, 1, 3.8, '#9fb6c8'); b.box(0, 2.4, 0, 3, 3, 2.4, '#b9503f', { c2: '#8c3a34' }); b.box(0, 2.2, 1.24, 1.5, 2.3, .1, '#ffe4b0', { em: .9 }); b.box(0, 2.2, 1.32, .1, 2.3, .1, '#7a3b30'); b.box(0, 4.5, 0, 5, 1.5, 4.4, '#dff0f8', { taper: .55, taperZ: .06, c2: '#8fa9c0' }); b.box(0, 5.3, 0, 3, .3, .5, '#8fa9c0'); b.pop();
      for (let i = 0; i < 22; i++) { const a = R() * TAU, d = o.r * (.5 + R() * .4), x = Math.cos(a) * d, z = Math.sin(a) * d; b.ell(x, Md.ground(o, x, z), z, .5 + R() * .8, .3, .5 + R() * .6, '#f4fbff', { seg: 7, rings: 5 }); }
    },
    whirl(b, o, R) {
      island(b, o, R);
      // 岩の釜：輪になった岩柱と、湯気の立つ器
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .3; if (Math.sin(a) > .55) continue; const d = 9.5 + R() * 1.4, x = Math.cos(a) * d, z = Math.sin(a) * d - 2, h = 5 + R() * 8, y = Md.ground(o, x, z); b.tube([[x, y - 1, z], [x * 1.02, y + h * .5, z * 1.02], [x * .94, y + h, z * .94]], t => (1.7 - t * .7) * (.8 + R() * .3), '#6d7f88', { seg: 7, c2: '#8fb0a4' }); b.ell(x * .94, y + h, z * .94, 1.3, .5, 1.3, '#5f9e7a', { seg: 8, rings: 5, noise: .2 }); }
      b.lathe(-1, Md.ground(o, -1, -4) - .2, -4, [[1.5, 0], [3.2, .7], [3.9, 2.0], [3.6, 3.0], [3.9, 3.3], [3.5, 3.4], [3.2, 2.8]], '#4b5266', { seg: 16, c2: '#2f3444' }); b.lathe(-1, Md.ground(o, -1, -4) + 2.6, -4, [[3.3, 0], [0, .02]], '#7fe0d0', { seg: 16, em: .7 });
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.ell(-1 + Math.cos(a) * 3.4, Md.ground(o, -1, -4) + .2, -4 + Math.sin(a) * 3.4, .7, .4, .7, '#ff9a5a', { seg: 6, rings: 4, em: .9, noise: .3 }); }
      tufts(b, o, R, 14, '#5fa088', .9); mushrooms(b, o, R, 6, '#7fd6c8');
    },
    chime(b, o, R) {
      island(b, o, R); const x = -3, z = -4, y = Md.ground(o, x, z);
      b.push(x, y, z); b.tube([[0, -.5, 0], [.5, 2.6, 0], [-.3, 5.4, .3], [.3, 8.6, 0]], t => .95 * (1 - t * .6), '#8a7b70', { seg: 8, c2: '#6a5d57' });
      const tips = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + R() * .3, h = 4.6 + (i % 3) * 1.7, L = 4.2 + R() * 2.6, e = [Math.cos(a) * L, h + 2.2 + R(), Math.sin(a) * L]; b.tube([[0, h, 0], [e[0] * .5, h + 1.8, e[2] * .5], e], t => .3 * (1 - t * .75), '#8a7b70', { seg: 5 }); tips.push(e, [e[0] * .62, h + 1.9, e[2] * .62]); }
      const cols = ['#8fe0ff', '#ffb3c9', '#c9f29a', '#ffe08a', '#c8b4ff', '#ffffff'];
      tips.forEach((e, i) => { const l = 1.1 + R() * 1.7, c = cols[i % 6], yy = e[1] - l; b.cyl([e[0], e[1], e[2]], [e[0], yy, e[2]], .02, .02, '#cfd6e4', { seg: 3, sw: .3, cap: false }); b.lathe(e[0], yy - .75, e[2], [[.36, 0], [.5, .25], [.46, .55], [.2, .78], [0, .82]], c, { seg: 9, em: .5, sw: .5 }); const p = yy - .85; b.card([e[0] - .16, p, e[2]], [e[0] + .16, p, e[2]], [e[0] + .16, p - 1.0, e[2]], [e[0] - .16, p - 1.0, e[2]], mix(c, '#ffffff', .55), [0, .4, 1], .15, 1.2); });
      b.pop(); hut(b, 8.6, Md.ground(o, 8.6, -4) - .1, -4, 2.7, .85, { roof: '#7b5a78', wall: '#e8dcc8' });
      tufts(b, o, R, 14, '#89b982', .7); flowers(b, o, R, 40, ['#8fb8ff', '#c8b4ff', '#ffffff']);
    },
    ura(b, o, R) {
      island(b, o, R);
      for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 3 + R() * 8.6, x = Math.cos(a) * d, z = Math.sin(a) * d - 1; if (z > 2.5 && Math.abs(x + 1) < 5) continue; b.grass(x, Md.ground(o, x, z), z, 2.4, 5, '#c3b060', { R, c2: '#7d7a48', plume: '#fff3d6', lean: .3, spread: .7, sw: 1.1 }); }
      const x = 4.4, z = 4.2, y = Md.ground(o, x, z); b.box(x, y + .5, z, 1.5, .9, 1.5, '#a9784a'); for (const [i, j, k] of [[-.35, 0, -.35], [.35, 0, -.35], [-.35, 0, .35], [.35, 0, .35], [0, .48, 0]]) b.ell(x + i, y + 1.2 + j, z + k, .34, .32, .34, '#fffaf0', { seg: 8 });
      b.ell(-6, 2, -5, 4, 3.6, 4, '#c0ad5c', { seg: 14, noise: .1, c2: '#7d7a48' }); b.lathe(-4.2, 1.6, -1.6, [[1.25, 0], [1.25, .1]], '#8a5a38', { seg: 12 }); b.box(-4.1, 2.5, -1.35, 1.7, 2.2, .3, '#8a5a38', { ry: .5 }); b.ell(-3.7, 2.5, -1.05, .12, .12, .12, '#ffd58a', { em: .8 });
    },
    cape(b, o, R) {
      island(b, o, R); const st = '#dfe0e4';
      for (let i = 0; i < 6; i++) b.box(0, 2.5 + i * .34, -2.2 - i * 1.15, 9.5 - i * .3, .5, 1.6, i % 2 ? '#d2d4db' : st);
      b.lathe(0, 3.6, -13.2, [[6.6, -4], [6.4, .5], [6.1, .7], [0, .72]], st, { seg: 28, c2: '#9aa0b0' }); b.lathe(0, 4.34, -13.2, [[4.7, 0], [4.4, .02]], '#ffe9b0', { seg: 28, em: .9 });
      torii(b, 0, 2.9, -1, 0, 1.55); for (const i of [-1, 1]) { lantern(b, i * 7.2, 2.4, 1.6, 1); lantern(b, i * 7, 2.6, -7.4, 1); }
      pine(b, -14, 1.6, -3, 1.2, R); pine(b, 14, 1.7, -5, 1.05, R);
      for (let i = 0; i < 40; i++) { const a = R() * TAU, d = 10 + R() * 9, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 7) continue; b.grass(x, Md.ground(o, x, z), z, 2, 5, '#c9bd7c', { R, c2: '#8a8a5c', plume: '#fff7e2', lean: .3, spread: .7, sw: 1.1 }); }
    },
    restTorii(b, o, R) { island(b, o, R); torii(b, 0, .9, -1.2, 0, .82); b.rock(-3.4, .8, 1.4, 1.1); b.rock(3.8, .6, .4, .9); tufts(b, o, R, 5, '#7f9f6a', .6); },
    restPine(b, o, R) { island(b, o, R); pine(b, -1.6, .8, -1.4, 1.05, R); b.rock(2.6, .7, -.6, 1.2); tufts(b, o, R, 5, '#7f9f6a', .6); },
    restTwin(b, o, R) {
      island(b, o, R); b.ell(-2.4, 2.2, -1.4, 2.3, 4.6, 2.1, '#7b8294', { seg: 11, noise: .2, c2: '#4a5063' }); b.ell(2.9, 1.2, -1.2, 1.5, 2.7, 1.4, '#7b8294', { seg: 10, noise: .2, c2: '#4a5063' });
      const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push([M.lerp(-1.2, 2.4, t), 4.0 - t * .9 - Math.sin(t * Math.PI) * .9, -.5]); } b.tube(p, t => .16 + Math.sin(t * Math.PI) * .1, '#e2cf9a', { seg: 6 }); for (const i of [3, 5, 7]) b.card([p[i][0] - .2, p[i][1], -.42], [p[i][0] + .2, p[i][1], -.42], [p[i][0] + .3, p[i][1] - .9, -.38], [p[i][0], p[i][1] - .9, -.38], MK.col('#ffffff'), [0, .3, 1], .05, .5);
    }
  };
  function leafUmbrella(b, x, y, z, h, r, c) {
    b.tube([[x, y - .3, z], [x + .2, y + h * .5, z], [x, y + h, z]], .13 + r * .03, shade(c, .8), { seg: 5, sw: t => t * t * .9 });
    b.surf(18, 4, (u, v) => { const a = u * TAU, q = v * r * (1 + .07 * Math.sin(a * 5)); return [x + Math.cos(a) * q, y + h + .08 + Math.pow(v, 2) * r * .22 + Math.sin(a * 5) * v * .1 - (1 - v) * .1, z + Math.sin(a) * q]; }, (u, v) => shade(mix(mix(c, '#d9f0a8', .5), c, M.smooth(0, .5, v)), (Math.floor(u * 18) % 2 ? .88 : 1.04)), { closed: true, out: 'up', sw: .9 });
  }
  function bigLotus(b, x, y, z, s) {
    [[10, 1.0, .30, 1], [8, .92, .75, .9], [6, .72, 1.12, .7]].forEach(([n, l, t, w], k) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + k * .3; b.push(x, y, z, a, 0, 0, s); b.surf(4, 5, (u, v) => { const q = (u - .5) * 2 * Math.sin(Math.pow(v, .7) * Math.PI) * .42 * w, g = t + v * .35, L = v * l * 1.5; return [q, Math.sin(g) * L + Math.abs(u - .5) * .3 * Math.sin(v * Math.PI), Math.cos(g) * L]; }, (u, v) => mix('#fff3ee', '#f08fb0', M.smooth(.35, 1, v)), { out: 'up', em: .16, sw: 1.2 }); b.pop(); } });
    b.ell(x, y + .25 * s, z, .34 * s, .22 * s, .34 * s, '#f6d25e', { em: .4, sw: 1.2, seg: 8 });
  }
  function mushrooms(b, o, R, n, c) { for (let i = 0; i < n; i++) { const a = R() * TAU, d = o.r * (.35 + R() * .4), x = Math.cos(a) * d, z = Math.sin(a) * d, y = Md.ground(o, x, z), s = .5 + R() * .7; b.cyl([x, y - .1, z], [x, y + s, z], .1 * s + .05, .08 * s + .04, '#f2e8d2', { seg: 6 }); b.lathe(x, y + s, z, [[.55 * s, -.04], [.56 * s, .06], [.36 * s, .3 * s], [0, .42 * s]], c || '#ffb45e', { seg: 9, em: .55 }); } }

  /* ---- 住人 ---- */
  const eye = (b, x, y, z, r) => { b.ell(x, y, z, r, r * 1.15, r * .7, '#20222e', { seg: 7, rings: 5 }); b.ell(x + r * .3, y + r * .45, z - r * .55, r * .32, r * .32, r * .2, '#ffffff', { seg: 5, rings: 4, em: .6 }); };
  const RES = {
    frog(b) { const g = '#7cc05a'; b.ell(0, .72, .1, .82, .7, .8, g, { c2: '#e9efb8' }); b.ell(0, .62, -.42, .56, .5, .42, '#f1f2c8'); b.ell(0, 1.42, -.12, .74, .5, .6, g, { c2: '#dcea9f' }); for (const s of [-1, 1]) { b.ell(s * .42, 1.86, -.2, .25, .26, .24, g); eye(b, s * .43, 1.9, -.4, .14); b.ell(s * .66, .3, -.1, .32, .28, .5, shade(g, .85)); b.ell(s * .5, .1, -.66, .24, .1, .3, g); b.ell(s * .52, 1.36, -.52, .1, .07, .06, '#f0a08a'); } b.tube([[-.42, 1.4, -.56], [-.15, 1.28, -.7], [.15, 1.28, -.7], [.42, 1.4, -.56]], .028, '#3f6b34', { seg: 4 }); leafUmbrella(b, .95, 0, .1, 2.6, 1.0, '#6fb060'); },
    sakura(b) { const c = '#a87c55', d = '#4d3a33', l = '#ecdcbe'; b.ell(0, .85, .1, .78, .85, .72, c, { c2: '#7d5a40' }); b.ell(0, .8, -.4, .52, .62, .36, l); b.ell(0, 1.85, -.05, .66, .55, .56, c); b.ell(0, 1.66, -.5, .27, .2, .24, l); b.ell(0, 1.74, -.72, .09, .07, .06, d); for (const s of [-1, 1]) { b.ell(s * .3, 1.86, -.46, .2, .15, .12, d); eye(b, s * .27, 1.88, -.56, .075); b.ell(s * .48, 2.3, 0, .18, .2, .1, d); b.ell(s * .74, .95, -.3, .2, .38, .2, d); b.ell(s * .36, .12, -.5, .22, .14, .34, d); } b.ell(.2, .55, .95, .34, .34, .72, c, { rot: [.3, .5, 0], c2: d }); b.card([-.2, 2.4, -.25], [.02, 2.46, -.5], [.3, 2.46, -.3], [.06, 2.44, -.08], MK.col('#8ed05a'), [0, 1, 0]); },
    bamboo(b) { const w = '#f4f4f2'; for (const s of [-.16, .16]) { b.cyl([s, 0, .05], [s, 1.25, .1], .045, .05, '#3a3d4c', { seg: 5 }); b.ell(s, .03, -.12, .1, .04, .22, '#3a3d4c', { seg: 6 }); } b.ell(0, 1.62, .2, .5, .46, .82, w, { rot: [0, .2, 0] }); b.ell(0, 1.66, .98, .34, .26, .46, '#2c2f3e', { rot: [0, .5, 0] }); b.tube([[0, 1.85, -.42], [0, 2.4, -.72], [0, 2.95, -.62], [0, 3.35, -.66]], [.24, .15, .12, .16], t => t < .2 ? w : t > .9 ? w : '#2c2f3e', { seg: 7 }); b.ell(0, 3.42, -.72, .2, .2, .26, w); b.ell(0, 3.58, -.72, .13, .08, .16, '#d6402f'); b.cone(0, 3.4, -.92, .07, .7, '#d9b65c', { seg: 5 }); for (const s of [-1, 1]) eye(b, s * .16, 3.46, -.84, .05); b.push(0, 0, 0); b.pop(); },
    lotus(b) { const s = '#e8d3a4'; b.tube(cr([[0, .12, 1.5], [0, .3, .5], [0, .36, -.4], [0, .8, -.92], [0, 1.36, -1.08]], 6), t => t < .3 ? M.lerp(.06, .44, M.smooth(0, .3, t)) : M.lerp(.46, .33, M.smooth(.45, 1, t)), s, { seg: 14 }); b.ell(0, 1.42, -1.12, .40, .36, .40, s, { seg: 14 }); b.push(0, 1.35, .25, Math.PI / 2, 0, 0); for (let i = 0; i < 22; i++) { const a = i * .5 + 2.6, r = .98 * Math.pow(.92, i), q = .5 * Math.pow(.915, i); b.ell(Math.cos(a) * r * .72, Math.sin(a) * r * .72, i * .012, q, q, q * 1.05, mix('#c77b9a', '#f4c7a0', i / 22), { seg: 9, rings: 6 }); } b.pop(); for (const k of [-1, 1]) { b.tube(cr([[k * .16, 1.6, -1.1], [k * .22, 1.95, -1.14], [k * .30, 2.24, -1.24]], 4), t => .085 - t * .03, s, { seg: 8 }); b.ell(k * .30, 2.30, -1.26, .15, .15, .15, s, { seg: 10 }); eye(b, k * .30, 2.31, -1.37, .10); } b.ell(0, 1.32, -1.50, .1, .045, .04, '#c07a5a'); for (const k of [-1, 1]) b.ell(k * .25, 1.40, -1.42, .075, .05, .04, '#eeb08c'); },
    wheel(b) { const c = '#8d6347', l = '#ecd9bd'; b.ell(0, .95, .08, .58, .95, .54, c, { c2: '#6b4a38' }); b.ell(0, .95, -.32, .4, .74, .28, l); b.ell(0, 1.98, -.04, .54, .46, .5, c); b.ell(0, 1.84, -.42, .3, .22, .22, l); b.ell(0, 1.96, -.63, .1, .07, .06, '#3a2b28'); for (const s of [-1, 1]) { eye(b, s * .25, 2.06, -.44, .08); b.ell(s * .46, 2.26, .05, .12, .12, .08, c); b.ell(s * .36, 1.05, -.56, .16, .16, .3, c); b.ell(s * .3, .1, -.4, .24, .12, .36, '#6b4a38'); for (const q of [-.04, .06]) b.cyl([s * .2, 1.84 + q, -.6], [s * .62, 1.86 + q * 2.4, -.62], .012, .008, '#fff', { seg: 3 }); } b.ell(0, .2, .9, .26, .16, .8, c); b.ell(0, 1.12, -.82, .26, .2, .16, '#f3e6d0', { c2: '#c99a7a' }); },
    light(b) { const c = '#8a7363', l = '#e6d6bc'; b.ell(0, 1.05, .05, .8, 1.02, .72, c, { c2: '#64524a', mot: 3 }); b.ell(0, .9, -.32, .55, .72, .46, l, { mot: 4 }); b.ell(0, 1.95, -.05, .72, .56, .62, c); for (const s of [-1, 1]) { b.ell(s * .29, 1.98, -.48, .3, .3, .14, l); b.ell(s * .28, 1.98, -.6, .19, .19, .08, '#f4b83c', { em: .3 }); eye(b, s * .27, 1.98, -.65, .11); b.push(s * .45, 2.3, -.1, 0, 0, -s * .45); b.cone(0, 0, 0, .16, .52, c, { seg: 5 }); b.pop(); b.ell(s * .76, 1.05, .1, .2, .74, .46, '#75614f'); b.ell(s * .25, .08, -.4, .18, .08, .24, '#e0a848'); } b.push(0, 1.88, -.62, 0, -1.9, 0); b.cone(0, 0, 0, .1, .26, '#e0a848', { seg: 5 }); b.pop(); b.lathe(0, 2.46, 0, [[.4, 0], [.42, .05], [.4, .3], [0, .32]], '#2f3a5e', { seg: 10 }); b.box(0, 2.48, -.42, .56, .05, .26, '#1d2338'); },
    ice(b) { const c = '#f6f7fb'; b.ell(0, .82, .15, .55, .82, .6, c, { c2: '#c9d6ea' }); b.ell(0, 1.78, -.1, .5, .42, .46, c); b.push(0, 1.7, -.4, 0, -1.62, 0); b.cone(0, 0, 0, .25, .5, c, { seg: 7 }); b.pop(); b.ell(0, 1.71, -.92, .07, .06, .06, '#2b2d3a'); for (const s of [-1, 1]) { b.push(s * .3, 2.05, -.02, 0, 0, -s * .2); b.cone(0, 0, 0, .19, .62, c, { seg: 5, c2: '#e98f6e' }); b.pop(); b.ell(s * .22, 1.84, -.5, .11, .035, .04, '#3a2f3a', { rot: [0, 0, s * .3] }); b.ell(s * .22, .1, -.34, .15, .12, .26, c); b.cyl([s * .22, .1, -.28], [s * .24, .9, -.2], .11, .15, c, { seg: 6 }); } b.tube([[0, .3, .6], [.5, .6, 1.1], [.8, 1.3, 1.25], [.7, 1.95, 1.0]], [.14, .36, .4, .06], t => t > .8 ? MK.col('#e98f6e') : MK.col('#f6f7fb'), { seg: 9 }); b.lathe(0, 1.32, -.06, [[.4, 0], [.44, .1], [.36, .2]], '#d6402f', { seg: 10 }); b.ell(0, 1.3, -.48, .11, .11, .1, '#f4c84a', { em: .2 }); },
    whirl(b) { const g = '#6fb58a', y = '#e8d58c'; b.ell(0, .85, .08, .62, .82, .52, g, { c2: '#4f9274' }); b.ell(0, .82, -.34, .42, .6, .26, y); b.ell(0, .98, .42, .66, .72, .34, '#7a6a4a', { c2: '#4f4a3a', mot: 2 }); b.ell(0, 1.88, -.04, .54, .48, .5, g); b.ell(0, 1.76, -.5, .3, .12, .24, '#f0b840'); for (const s of [-1, 1]) { eye(b, s * .23, 1.98, -.46, .095); b.tube([[s * .5, 1.3, -.05], [s * .86, 1.05, -.2], [s * .8, .8, -.5]], [.13, .11, .13], g, { seg: 6 }); b.ell(s * .28, .1, -.34, .25, .1, .36, '#4f9274'); } b.lathe(0, 2.22, -.02, [[.62, -.12], [.58, .02], [.44, .1], [.42, .04]], '#33513f', { seg: 14 }); b.lathe(0, 2.28, -.02, [[.42, 0], [0, .01]], '#a9f0f4', { seg: 14, em: .5 }); b.tube([[.8, .8, -.5], [.84, 1.0, -.86], [.8, 1.1, -1.2]], .1, '#8fce5a', { seg: 6 }); },
    chime(b) { const w = '#faf5ea', o = '#e9a04f', k = '#40383c'; b.ell(0, .74, .12, .56, .74, .58, w, { c2: '#d8cdbd' }); b.ell(.3, .95, .3, .34, .42, .36, o); b.ell(0, 1.66, -.08, .55, .46, .48, w); b.ell(-.28, 1.86, .06, .3, .28, .32, o); b.ell(.3, 1.88, .08, .28, .26, .3, k); b.ell(0, 1.55, -.48, .2, .13, .13, w); b.ell(0, 1.62, -.6, .06, .045, .04, '#e58b8b'); for (const s of [-1, 1]) { b.push(s * .34, 1.96, -.04, 0, 0, -s * .28); b.cone(0, 0, 0, .19, .42, s < 0 ? o : k, { seg: 4 }); b.pop(); eye(b, s * .23, 1.74, -.48, .085); b.ell(s * .24, .1, -.42, .16, .12, .28, w); for (const q of [-.03, .05]) b.cyl([s * .16, 1.56 + q, -.56], [s * .62, 1.58 + q * 2.4, -.6], .01, .007, '#fff', { seg: 3 }); } b.tube([[0, .25, .6], [.35, .5, 1.0], [.45, 1.2, 1.1], [.2, 1.75, 1.15]], [.12, .11, .1, .08], t => t > .6 ? MK.col(k) : MK.col(o), { seg: 6 }); b.lathe(0, 1.24, -.05, [[.37, 0], [.4, .07], [.36, .14]], '#c8362f', { seg: 10 }); b.ell(0, 1.2, -.42, .12, .12, .11, '#f4c84a', { em: .3 }); },
    ura(b) { const f = '#f0d9b4', s2 = '#6d5444'; b.ell(0, .66, .18, .78, .68, .84, s2, { c2: f }); b.ell(0, .6, -.42, .52, .48, .42, f); b.push(0, .66, -.76, 0, -1.6, 0); b.cone(0, 0, 0, .26, .42, f, { seg: 7 }); b.pop(); b.ell(0, .68, -1.17, .09, .08, .08, '#2b2d3a'); for (const s of [-1, 1]) { eye(b, s * .26, .84, -.72, .08); b.ell(s * .42, 1.06, -.4, .14, .15, .08, f); b.ell(s * .3, .08, -.5, .16, .09, .22, f); b.ell(s * .42, .62, -.68, .1, .07, .05, '#f3a58d'); } const R = M.rng(3); for (let i = 0; i < 150; i++) { const a = R() * TAU, e = R() * 1.5, d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; if (d[2] < -.35 && d[1] < .75) continue; const p = [d[0] * .74, .66 + d[1] * .66, .18 + d[2] * .8]; b.cyl(p, [p[0] + d[0] * .3, p[1] + d[1] * .3, p[2] + d[2] * .3 + .06], .05, .004, '#7d6250', { seg: 3, c2: '#e8d6bc', cap: false }); } }
  };

  /* ---- うさぎ（部品ごと） ---- */
  function hareParts() {
    const w = '#fbf7f0', sh = '#c9c6d8', pk = '#f2a7ad', red = '#e0482f', P = {}, mk = f => { const b = new B(); f(b); return b; };
    P.body = mk(b => { b.ell(0, .5, .02, .4, .46, .46, w, { seg: 16, c2: sh }); b.ell(0, .46, .46, .17, .17, .16, '#ffffff', { seg: 10, noise: .14, ns: 3 }); });
    P.scarf = mk(b => { b.lathe(0, .82, -.04, [[.27, -.05], [.36, .02], [.36, .13], [.25, .2]], red, { seg: 14, c2: shade(red, .7) }); });
    P.tail = mk(b => { b.surf(3, 7, (u, v) => [(u - .5) * (.3 - v * .1), Math.sin(v * 2.4) * .05, v * .95], (u, v) => mix(red, '#ff8a5a', v), { out: 'up', sw: p => p[2] * .10 }); });
    P.head = mk(b => { b.ell(0, .0, 0, .33, .30, .33, w, { seg: 16, c2: '#dcd8e4' }); b.ell(0, -.08, -.26, .15, .11, .12, w); b.ell(0, -.04, -.375, .035, .026, .02, pk); for (const s of [-1, 1]) { eye(b, s * .17, .04, -.27, .06); b.ell(s * .22, -.08, -.22, .07, .045, .04, pk); } });
    P.ear = mk(b => { b.ell(0, .36, 0, .105, .40, .06, w, { seg: 10, c2: sh }); b.ell(0, .36, -.036, .062, .31, .035, pk, { seg: 8 }); });
    P.paw = mk(b => { b.ell(0, -.12, 0, .085, .17, .09, w, { seg: 8 }); });
    P.foot = mk(b => { b.ell(0, .06, -.10, .115, .085, .23, w, { seg: 8, c2: sh }); });
    return P;
  }
  const STONE_COL = { flat: ['#aab2c4', '#7d8599'], moon: ['#fff0bd', '#d9b96a'], cloud: ['#f4f8ff', '#b9cbe6'], black: ['#4a4f63', '#23263a'], star: ['#c9b8ff', '#7f6fd6'] };
  Md.STONE_COL = STONE_COL;
  function stone(k) {
    const b = new B(), c = STONE_COL[k];
    if (k === 'moon') b.surf(22, 10, (u, v) => { const a = (u - .5) * 4.2, q = v * TAU, t = .17 * Math.pow(Math.cos((u - .5) * Math.PI), .6) + .012; return [Math.sin(a) * .34 + Math.sin(a) * Math.cos(q) * t, Math.sin(q) * t * .6, -Math.cos(a) * .34 + .12 - Math.cos(a) * Math.cos(q) * t]; }, (u, v) => mix(c[1], c[0], Math.sin(v * TAU) * .5 + .5), { out: [0, 0, 0], em: .35 });
    else if (k === 'star') { b.surf(20, 8, (u, v) => { const a = u * TAU, t = (v - .5) * Math.PI, q = .40 * (1 + .20 * Math.cos(a * 5)); return [Math.cos(a) * Math.cos(t) * q, Math.sin(t) * .17, Math.sin(a) * Math.cos(t) * q]; }, (u, v) => mix(c[1], c[0], v), { closed: true, out: [0, 0, 0], em: .4 }); }
    else if (k === 'cloud') { b.ell(0, 0, 0, .36, .18, .32, c[0], { c2: c[1], em: .22, seg: 14, noise: .12, ns: 2.4 }); b.ell(.15, .08, .04, .19, .13, .18, c[0], { c2: c[1], em: .22 }); b.ell(-.14, .07, -.05, .17, .11, .17, c[0], { c2: c[1], em: .22 }); }
    else b.ell(0, 0, 0, .40, .125, .34, c[0], { c2: c[1], seg: 18, noise: .05, ns: 2, em: k === 'black' ? .05 : .16, mot: 4 });
    return b;
  }

  /* ---- まとめて作る ---- */
  Md.build = function () {
    const out = { land: {}, res: {}, hare: hareParts(), stone: {}, parts: {} };
    W.lands.forEach((o, i) => { const b = new B(), R = M.rng(100 + i * 17); LOOK[o.look](b, o, R); if (o.lamp) { const l = Md.lantern(o); lantern(b, l[0], Md.ground(o, l[0], l[1]) - .05, l[1], 1.15); } out.land[o.id] = b; });
    for (const k in RES) { const b = new B(); RES[k](b); out.res[k] = b; }
    for (const k in STONE_COL) out.stone[k] = stone(k);
    // 水車の輪
    let b = new B(); const wd = '#94633f'; for (const s of [-.75, .75]) { b.surf(28, 1, (u, v) => { const a = u * TAU, r = 5.1 - v * .55; return [s, Math.cos(a) * r, Math.sin(a) * r]; }, wd, { closed: true }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.box(s, Math.cos(a) * 2.5, Math.sin(a) * 2.5, .16, 5, .3, '#7b5035', { rx: a }); } } for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; b.box(0, Math.cos(a) * 4.7, Math.sin(a) * 4.7, 1.6, 1.0, .12, '#b07a4c', { rx: a + .2 }); } b.cyl([-1.6, 0, 0], [1.6, 0, 0], .34, .34, '#5d4030', { seg: 8 }); out.parts.wheel = b;
    // 浮き灯籠
    b = new B(); b.box(0, .16, 0, 1.9, .22, 1.9, '#7a5238'); b.box(0, .34, 0, 1.5, .16, 1.5, '#96694a'); b.box(0, 1.15, 0, 1.16, 1.5, 1.16, '#ffd9a0', { em: .9, taper: 1.12, c2: '#ff9a55' }); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.cyl([i * .6, .3, j * .6], [i * .67, 1.95, j * .67], .05, .05, '#5d3d2a', { seg: 4 }); out.parts.float = b;
    b = new B(); b.lathe(0, .1, 0, [[.5, 0], [.62, .25], [.95, 1.2], [.9, 1.7], [.55, 2.05], [0, 2.12]], '#ffd9a0', { seg: 10, em: .9, c2: '#ff9a55' }); b.lathe(0, .02, 0, [[.52, 0], [.52, .1]], '#5d3d2a', { seg: 10 }); out.parts.floatSky = b;
    // 鳥居（湖の中の門）
    b = new B(); torii(b, 0, 0, 0, 0, 1.55, '#cf4a32'); out.parts.gate = b;
    // 岩
    out.parts.rocks = [0, 1, 2].map(i => { const q = new B(); q.ell(0, .25, 0, 1.0, 1.0, .95, '#7d8598', { seg: 12, rings: 8, noise: .30, ns: 1.5 + i * .2, c2: '#454b5e', mot: .9, rot: [i * 2, 0, .12 * i] }); q.ell(.55 - i * .5, .05, .5, .5, .5, .45, '#727a8d', { seg: 8, noise: .28, c2: '#454b5e' }); q.ell(0, 1.12, 0, .55, .14, .5, '#6f9468', { seg: 8, rings: 5, noise: .3 }); return q; });
    out.parts.shard = (() => { const q = new B(); q.ell(0, 0, 0, .5, .4, .45, '#8a92a6', { seg: 5, rings: 4, noise: .3 }); return q; })();
    // なまずの目（目覚めてから見える）
    b = new B(); for (const s of [-1, 1]) { b.push(s * 11.4, 2.6, -17.0, s * -.25, -.1, 0); b.ell(0, 0, 0, 2.5, 2.5, 1.5, '#fdf3d0', { seg: 18, em: .25 }); b.ell(0, .1, -1.15, 1.45, 1.6, .6, '#23263a', { seg: 14 }); b.ell(.5, .8, -1.62, .45, .45, .2, '#ffffff', { em: .8, seg: 8 }); b.ell(0, 1.5, .3, 2.8, 1.5, 1.8, '#5c6886', { seg: 14 }); b.pop(); b.ell(s * 14, -.2, -14, 1.7, 1.0, 1.4, '#e8958a', { seg: 10 }); } out.parts.napFace = b; b = new B(); { b.tube(cr([[-9.6, -.2, -21.2], [-5, .6, -24], [0, .85, -24.9], [5, .6, -24], [9.6, -.2, -21.2]], 8), u => .12 + .24 * Math.sin(u * Math.PI), '#39425a', { seg: 10 }); } out.parts.napMouth = b;
    // ひげ（眠っているあいだは流木のように見える）
    b = new B(); for (const s of [-1, 1]) { b.tube(cr([[s * 13, .2, -20], [s * 19, 1.5, -22], [s * 25, 1.2, -18], [s * 31, .3, -10], [s * 36, .2, -3]], 8), t => .64 * (1 - t * .75), '#66728e', { seg: 11, c2: '#8a95ad', sw: t => t * 2.4 }); b.tube(cr([[s * 9, 0, -22], [s * 13, .8, -27], [s * 18, .7, -29], [s * 24, .15, -28]], 8), t => .44 * (1 - t * .75), '#66728e', { seg: 10, c2: '#8a95ad', sw: t => t * 2.4 }); } out.parts.napWhisk = b;
    b = new B(); b.ell(0, -2.4, 34, 13, 4.6, 26, '#54607c', { seg: 18, c2: '#8f9ab0' }); b.surf(6, 8, (u, v) => [(v - .5) * 24 * (.3 + u * .8), Math.sin(u * 2) * .8 + .4, 56 + u * 16 - Math.abs(v - .5) * 9], (u, v) => mix('#54607c', '#8a95ad', u), { out: 'up' }); out.parts.napBody = b; b = new B(); for (const s of [-1, 1]) b.surf(14, 6, (u, v) => [s * (.34 * (1 - v) + .02), v * 7 * Math.pow(Math.sin((.10 + u * .88) * Math.PI), .8) - .2, 22 + u * 12 + v * 2.4], (u, v) => mix('#5b6782', '#8a95ad', v), { out: [0, 0, 28] }); out.parts.napFin = b;
    // はすの葉（場所ごとに1枚の立体へまとめる）
    out.pads = W.lilies.map((f, fi) => {
      const q = new B(), R = M.rng(900 + fi);
      for (const p of W.pads) {
        if (p.f !== fi) continue; const x = p.x - f.x, z = p.z - f.z, g = mix('#4f9a62', '#8cc46c', R()), a0 = p.a, y = .06 + R() * .05;
        q.surf(16, 3, (u, v) => { const a = a0 + .16 + u * (TAU - .32), r = v * p.r; return [x + Math.cos(a) * r, y + Math.pow(v, 5) * .3, z + Math.sin(a) * r]; }, (u, v) => shade(mix(mix(g, '#d5eda0', .45), g, M.smooth(0, .45, v)), Math.floor(u * 16) % 2 ? .86 : 1.05), { out: 'up' });
        if (p.bud) { const h = .8 + R() * .7; q.cyl([x + p.r * .6, 0, z], [x + p.r * .6, h, z], .06, .05, '#5d9a5e', { seg: 5 }); q.ell(x + p.r * .6, h + .3, z, .27, .42, .27, '#f3a5bd', { c2: '#ffe6ea', seg: 8, em: .25 }); }
      }
      return q;
    });
    // 葦
    out.reeds = W.reeds.map((f, fi) => { const q = new B(), R = M.rng(700 + fi); for (let i = 0; i < f.r * 11; i++) { const a = R() * TAU, d = Math.sqrt(R()) * f.r, x = Math.cos(a) * d, z = Math.sin(a) * d; q.grass(x, 0, z, 3.1, 4, '#7fa56a', { R, c2: '#4b6a52', tip: '#b8cf8a', spread: .6, lean: .18, sw: .9 }); if (R() < .28) { const h = 2.8 + R() * .8; q.cyl([x, 0, z], [x, h, z], .03, .03, '#7a8a5a', { seg: 3, sw: .7, cap: false }); q.ell(x, h, z, .11, .42, .11, '#9a6a48', { seg: 6, rings: 5, sw: .8 }); } } return q; });
    // 氷の上の小さな氷柱
    out.ices = W.ices.map((f, fi) => { const q = new B(), R = M.rng(500 + fi); for (let i = 0; i < 9; i++) { const a = R() * TAU, d = f.r * (.86 + R() * .1), h = .6 + R() * 1.7; q.push(Math.cos(a) * d, -.1, Math.sin(a) * d, R() * 6, R() * .4 - .2, R() * .4 - .2); q.lathe(0, 0, 0, [[h * .3, 0], [h * .26, h * .6], [0, h]], (u, v) => mix('#8fcbe8', '#f4fdff', v), { seg: 5, em: .1 }); q.pop(); } return q; });
    return out;
  };
})(window);
