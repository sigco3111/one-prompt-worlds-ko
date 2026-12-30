/* 背景：場面ごとの風景を、奥の層と手前の層に描いておく */
(function (root) {
  'use strict';
  const { hex, mix, css, lerp, rng, blob, E, grainPat, TAU } = root.Art;
  const W = 1280, H = 720;
  const ridge = x => 420 - 14 * Math.sin((x - 180) / 260) - 9 * Math.sin(x / 97) + Math.pow((x - 640) / 640, 2) * -34;
  const T = {
    morning: { sky: ['#9fcbd3', '#d6e3cf', '#f6e6c3'], far: ['#a9c3bd', '#93b3a5', '#7fa48b'], hill: ['#93b567', '#6f9a55'], ground: ['#a8bf6c', '#7d9f56'], road: '#e2c897', dab: ['#c3d180', '#7fa352', '#5f8a4d', '#dfe09a'], fl: ['#f7f0dc', '#f0a3a8', '#f4cf6a'], amb: null },
    night:   { sky: ['#1d2748', '#33426b', '#5a6488'], far: ['#33406a', '#2b385e', '#253154'], hill: ['#33507a', '#24395f'], ground: ['#3d5a7c', '#28405f'], road: '#7a86a6', dab: ['#4d6c8e', '#2a4363', '#5f7fa0', '#22375a'], fl: ['#8fa0c8', '#7f93c4', '#a9b4d6'], amb: [70, 84, 138], k: 0.42, stars: 1, wood: 1 },
    rain:    { sky: ['#7f9aa6', '#a9bab6', '#d2d4c2'], far: ['#8ea6a8', '#7c9893', '#6b8a7f'], hill: ['#7da071', '#5d8461'], ground: ['#8dab6e', '#668a5a'], road: '#cbb78f', dab: ['#a4bd7c', '#6c9160', '#54795a', '#bccb92'], fl: ['#f1ead6', '#c9b1d8', '#e9c98a'], amb: [120, 146, 150], k: 0.16 },
    gold:    { sky: ['#e8b583', '#f3d3a0', '#fbeac6'], far: ['#d9b294', '#c99f84', '#b18a72'], hill: ['#c4ab5f', '#a08b4e'], ground: ['#cfb768', '#a3904f'], road: '#f0d5a4', dab: ['#e0ca80', '#a99450', '#8a7c46', '#f2e0a0'], fl: ['#fff0d0', '#e98a6c', '#f4c95a'], amb: [240, 190, 130], k: 0.12 },
    plaza:   { sky: ['#94c3d6', '#c9dfd8', '#f3ead0'], far: ['#a2c0bf', '#8fb1a4', '#7ba28c'], hill: ['#8fb36a', '#6c9756'], ground: ['#b9b77c', '#94985f'], road: '#ead5ac', dab: ['#b8cb82', '#7d9f56', '#5f8a4d', '#dcdc9c'], fl: ['#f7f0dc', '#f0a3a8', '#f4cf6a'], amb: null, plaza: 1 },
    dusk:    { sky: ['#5a5b8f', '#c08596', '#f4bd8c'], far: ['#8f7796', '#7b6888', '#675a7b'], hill: ['#7d7f6a', '#5d6458'], ground: ['#a08a74', '#7a6b64'], road: '#dcb393', dab: ['#9c9874', '#6c7360', '#565f57', '#c9ae86'], fl: ['#f7dcc4', '#e98f92', '#f4c07a'], amb: [186, 120, 130], k: 0.24, plaza: 1 },
    feast:   { sky: ['#1a2145', '#38416f', '#6a5f86'], far: ['#3a3f6c', '#323760', '#2b3055'], hill: ['#3f5570', '#2c3f5c'], ground: ['#5f6078', '#434861'], road: '#a08f94', dab: ['#54708a', '#30455f', '#6a86a0', '#283c58'], fl: ['#a9b0d0', '#c99ab0', '#d9be8a'], amb: [84, 84, 138], k: 0.36, stars: 1, plaza: 1 },
    wide:    { sky: ['#1a2145', '#38416f', '#6a5f86'], far: ['#3a3f6c', '#323760', '#2b3055'], hill: ['#3f5570', '#2c3f5c'], ground: ['#4b6076', '#33465f'], road: '#8c8a9c', dab: ['#54708a', '#30455f', '#6a86a0', '#283c58'], fl: ['#a9b0d0', '#c99ab0', '#d9be8a'], amb: [84, 84, 138], k: 0.36, stars: 1, wide: 1 },
  };
  const groundTop = x => 440 + 6 * Math.sin(x / 150);

  function mountain(ctx, r, y, amp, col, colB, seed) {
    const R = rng(seed), pts = []; let x = -60; while (x < W + 120) { pts.push([x, y - R() * amp - (pts.length % 2 ? amp * 0.5 : 0)]); x += 70 + R() * 90; }
    ctx.save(); ctx.beginPath(); ctx.moveTo(-60, H); pts.forEach((p, i) => { if (!i) ctx.lineTo(p[0], p[1]); else { const q = pts[i - 1]; ctx.quadraticCurveTo(q[0] + (p[0] - q[0]) * 0.5, (q[1] + p[1]) / 2 + (R() - 0.5) * 12, p[0], p[1]); } }); ctx.lineTo(W + 120, H); ctx.closePath();
    const g = ctx.createLinearGradient(0, y - amp * 1.5, 0, y + 150); g.addColorStop(0, css(col)); g.addColorStop(1, css(colB)); ctx.fillStyle = g; ctx.fill(); ctx.clip();
    for (let i = 0; i < 220; i++) { const px = R() * W, py = y - amp * 1.4 + R() * 220; ctx.strokeStyle = css(mix(col, R() > 0.5 ? [255, 250, 235] : [40, 40, 80], 0.14), 0.4); ctx.lineWidth = 3 + R() * 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 14 + R() * 30, py + 18 + R() * 30); ctx.stroke(); }
    ctx.restore();
  }

  function paint(name, S) {
    const th = T[name], R = rng(name.length * 991 + 7), back = document.createElement('canvas'), front = document.createElement('canvas');
    back.width = front.width = Math.ceil(W * S); back.height = front.height = Math.ceil(H * S);
    let c = back.getContext('2d'); c.scale(S, S);
    const sk = th.sky.map(hex), g = c.createLinearGradient(0, 0, 0, 470); g.addColorStop(0, css(sk[0])); g.addColorStop(0.55, css(sk[1])); g.addColorStop(1, css(sk[2])); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.lineCap = 'round';
    for (let i = 0; i < 260; i++) { const y = R() * 460, k = y / 460, col = k < 0.55 ? mix(sk[0], sk[1], k / 0.55) : mix(sk[1], sk[2], (k - 0.55) / 0.45); c.strokeStyle = css(mix(col, R() > 0.5 ? [255, 255, 250] : sk[0], 0.16), 0.3); c.lineWidth = 6 + R() * 20; const x = R() * W, l = 60 + R() * 200; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 6 + R() * 12, x + l, y + (R() - 0.5) * 8); c.stroke(); }
    if (th.stars) for (let i = 0; i < 150; i++) { c.fillStyle = `rgba(255,248,220,${0.25 + R() * 0.65})`; const s = 0.7 + R() * 1.5; E(c, R() * W, R() * 330, s, s); c.fill(); }
    c.fillStyle = grainPat(c); c.globalAlpha = 0.12; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    const f = th.far.map(hex);
    mountain(c, R, 300, 74, mix(f[0], sk[2], 0.35), mix(f[0], sk[2], 0.6), 11); mountain(c, R, 356, 56, f[1], mix(f[1], sk[2], 0.4), 23);
    if (!th.wide) mountain(c, R, 404, 34, f[2], mix(f[2], sk[2], 0.25), 37);

    c = front.getContext('2d'); c.scale(S, S); c.lineCap = 'round';
    const hill = th.hill.map(hex), gr = th.ground.map(hex), dab = th.dab.map(hex);
    const rg = th.wide ? (x => 470 - 6 * Math.sin(x / 160)) : ridge;
    // 丘
    c.save(); c.beginPath(); c.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 10) c.lineTo(x, rg(x)); c.lineTo(W + 10, H); c.closePath();
    let q = c.createLinearGradient(0, 380, 0, 500); q.addColorStop(0, css(hill[0])); q.addColorStop(1, css(hill[1])); c.fillStyle = q; c.fill(); c.clip();
    for (let i = 0; i < 1500; i++) { const x = R() * W, y = rg(x) - 2 + Math.pow(R(), 1.4) * 90, l = 5 + R() * 11; c.strokeStyle = css(mix(dab[(R() * 4) | 0], hill[1], 0.35), 0.5); c.lineWidth = 1.6 + R() * 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (R() - 0.5) * 5, y - l * 0.6, x + (R() - 0.5) * 9, y - l); c.stroke(); }
    c.restore();
    for (let i = 0; i < 170; i++) { const x = R() * W, y = rg(x) + 2; c.strokeStyle = css(mix(hill[0], dab[3], 0.4), 0.9); c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 7, y - 6 - R() * 8); c.stroke(); }
    // 手前の地面
    const gt = th.wide ? (x => 486 + 5 * Math.sin(x / 130)) : groundTop;
    c.save(); c.beginPath(); c.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 10) c.lineTo(x, gt(x)); c.lineTo(W + 10, H); c.closePath();
    q = c.createLinearGradient(0, 440, 0, 580); q.addColorStop(0, css(gr[0])); q.addColorStop(1, css(gr[1])); c.fillStyle = q; c.fill(); c.clip();
    for (let i = 0; i < 1100; i++) { const x = R() * W, y = gt(x) + R() * 130, l = 5 + R() * 9; c.strokeStyle = css(mix(dab[(R() * 4) | 0], gr[0], 0.4), 0.55); c.lineWidth = 2 + R() * 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 6, y - l); c.stroke(); }
    // 道
    const rc = hex(th.road);
    const rt = th.wide ? 500 : 474, rb = th.wide ? 520 : 512;
    if (th.plaza) {
      E(c, 640, 494, 620, 34); c.fillStyle = css(mix(rc, gr[1], 0.25)); c.fill(); E(c, 640, 491, 612, 31); c.fillStyle = css(rc); c.fill(); c.save(); c.clip();
      for (let i = 0; i < 210; i++) { const x = 30 + R() * 1220, y = 462 + R() * 62; c.fillStyle = css(mix(rc, R() > 0.5 ? [255, 250, 235] : gr[1], 0.2 + R() * 0.2), 0.75); E(c, x, y, 13 + R() * 14, 4 + R() * 3); c.fill(); }
      c.restore();
    } else {
      c.beginPath(); c.moveTo(-10, rt + 4); for (let x = -10; x <= W + 10; x += 20) c.lineTo(x, rt + 5 * Math.sin(x / 120)); for (let x = W + 10; x >= -10; x -= 20) c.lineTo(x, rb + 6 * Math.sin(x / 140 + 1)); c.closePath(); c.fillStyle = css(rc); c.fill(); c.save(); c.clip();
      for (let i = 0; i < 240; i++) { const x = R() * W, y = rt - 6 + R() * (rb - rt + 14); c.fillStyle = css(mix(rc, R() > 0.5 ? [255, 250, 235] : gr[1], 0.3), 0.5); E(c, x, y, 4 + R() * 20, 1.5 + R() * 2.5); c.fill(); } c.restore();
      for (let i = 0; i < 150; i++) { const x = R() * W, top = R() > 0.5, y = top ? rt + 5 * Math.sin(x / 120) + 3 : rb + 6 * Math.sin(x / 140 + 1) + 4; c.strokeStyle = css(mix(dab[(R() * 4) | 0], gr[0], 0.2), 0.9); c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 6, y - 6 - R() * 7); c.stroke(); }
    }
    // 草むらの点（花びらほどの色）
    const fl = th.fl.map(hex); for (let i = 0; i < 90; i++) { const x = R() * W, y = (R() > 0.5 ? 436 + R() * 26 : 524 + R() * 50); c.fillStyle = css(fl[(R() * 3) | 0], 0.85); E(c, x, y, 1.6 + R() * 1.6, 1.4 + R()); c.fill(); }
    c.restore();
    c.globalAlpha = 0.1; c.globalCompositeOperation = 'source-atop'; c.fillStyle = grainPat(c); c.fillRect(0, 360, W, 360); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (th.plaza) { // 旗かざり
      const line = (x1, y1, x2, y2, sag, n) => { const at = u => [lerp(x1, x2, u), lerp(y1, y2, u) + Math.sin(u * Math.PI) * sag]; c.strokeStyle = 'rgba(80,60,60,.55)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 30; i++) { const p = at(i / 30); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); for (let i = 1; i < n; i++) { const p = at(i / n), cc = [hex('#d8574a'), hex('#efc15a'), hex('#6fa6a0'), hex('#f3ead2'), hex('#8a6fa3')][i % 5]; c.fillStyle = css(th.amb ? mix(cc, th.amb, th.k * 0.7) : cc); c.beginPath(); c.moveTo(p[0] - 9, p[1]); c.lineTo(p[0] + 9, p[1]); c.lineTo(p[0], p[1] + 19); c.fill(); } };
      line(-10, 34, 420, 18, 44, 13); line(860, 18, 1290, 30, 44, 13);
      // 鐘をつる柱
      c.lineWidth = 11; c.strokeStyle = css(th.amb ? mix(hex('#8b6148'), th.amb, th.k) : hex('#8b6148')); c.beginPath(); c.moveTo(1222, 474); c.lineTo(1216, 176); c.lineTo(1132, 176); c.moveTo(1216, 220); c.lineTo(1170, 178); c.stroke();
    }
    if (th.wood) { // 森の影
      const tr = (x, w, lean) => { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#131b38'); g.addColorStop(1, '#1b2648'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, 560); c.quadraticCurveTo(x - w * 0.6, 300, x - w * 0.7 + lean, -10); c.lineTo(x + w * 0.7 + lean, -10); c.quadraticCurveTo(x + w * 0.5, 300, x + w * 1.3, 560); c.fill(); };
      tr(-4, 40, 26); tr(1284, 44, -30);
      for (let i = 0; i < 70; i++) { const left = i % 2, x = left ? R() * 190 - 30 : 1090 + R() * 220, y = R() * 70 - 14; c.fillStyle = R() > 0.5 ? '#16203f' : '#1d2a4e'; E(c, x, y, 26 + R() * 30, 16 + R() * 14); c.fill(); }
    }
    return { back, front, th, ridge: rg };
  }
  root.BG = { paint, T, ridge, W, H };
})(window);
