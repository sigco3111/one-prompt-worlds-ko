// 魔法一拍分の描画。巻き戻し・倍速でも同じ位置で命中するよう、粒子も拍内の時刻から求める。
(() => {
  'use strict';
  const {sin, cos, PI, min, max} = Math;
  const TAU = PI * 2, HIT = 0.52;
  const clamp = v => min(1, max(0, v));
  const phase = (v, start, end) => clamp((v - start) / (end - start));
  const out = v => 1 - (1 - v) ** 3;
  const tone = ['#50dfff', '#ffe45a', '#ff744c', '#82ffb0', '#e798ff', '#b0a6ff'];
  const deep = ['#126dff', '#ff9318', '#f32316', '#08b784', '#872cff', '#7350ff'];
  const white = '#fffde8', gold = '#ffcd58';
  const rainbow = ['#ff7288', gold, '#abffc6', '#63dbff', '#b4afff', '#ff94ec'];
  const noise = Array.from({length: 512}, (_, i) => {
    const n = sin((i + 137) * 89.341) * 8371.482;
    return n - Math.floor(n);
  });
  const rand = n => noise[n & 511];

  // 発光は小さな放射テクスチャを使い回す。
  const lights = new Map();
  function glow(c, color, x, y, radius, alpha, ry = radius) {
    if (alpha <= 0 || radius <= 0 || ry <= 0) return;
    let tile = lights.get(color);
    if (!tile) {
      tile = document.createElement('canvas');
      tile.width = tile.height = 128;
      const g = tile.getContext('2d');
      const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [p, a] of [[0,'ff'], [.16,'a8'], [.4,'4d'], [.69,'15'], [1,'00']]) {
        grad.addColorStop(p, color + a);
      }
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      lights.set(color, tile);
    }
    c.globalAlpha = clamp(alpha);
    c.drawImage(tile, x - radius, y - ry, radius * 2, ry * 2);
  }

  const spark = new Path2D('M0 -1 C.05 -.07 .05 -.07 .68 0 C.05 .07 .05 .07 0 1 C-.05 .07 -.05 .07 -.68 0 C-.05 -.07 -.05 -.07 0 -1');
  function glint(c, x, y, r, angle, color, opacity) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(r, r);
    c.fillStyle = color;
    c.globalAlpha = clamp(opacity);
    c.fill(spark);
    c.restore();
  }

  function ring(c, radius, width, color, opacity, start = 0, end = TAU) {
    c.beginPath();
    c.arc(0, 0, radius, start, end);
    stroke(c, width, color, opacity);
  }
  function stroke(c, width, color, alpha) {
    c.globalAlpha = clamp(alpha);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function shine(c, w, color, alpha) {
    stroke(c, 3.8 * w, color, alpha * .07);
    stroke(c, 1.6 * w, color, alpha * .38);
    stroke(c, w * .54, white, alpha);
  }

  // 詠唱の花弁と、増幅のときに立ち上がる二重の印。
  function seal(c, t, id, scale, time) {
    if (t >= 1) return;
    const color = tone[id], a = 1 - phase(t, .4, 1);
    const r = (24 + out(t) * 37 + t * 14) * scale;
    glow(c, color, 0, 0, r * 1.6, a * .74);
    c.save();
    c.rotate(time * .66 + t * .75);
    ring(c, r, 1.6, color, a);
    ring(c, r * .93, 1, white, a * .7);
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4);
      c.beginPath();
      c.moveTo(r * .6, 0);
      c.lineTo(r * .91, -r * .13);
      c.lineTo(r * 1.16, 0);
      c.lineTo(r * .91, r * .13);
      c.closePath();
      stroke(c, 1.25, color, a);
      glint(c, r, 0, 10 * scale, PI / 2, white, a);
    }
    c.restore();
    if (id !== 3) return;
    for (let i = 0; i < 3; i++) {
      const p = phase(t, i * .1, .8 + i * .1);
      c.save();
      c.translate(0, 18 - p * 104);
      c.scale(1, .26);
      ring(c, (28 + 27 * sin(PI * p)) * scale, 4, color, sin(PI * p));
      c.restore();
    }
    for (let i = 0; i < 22; i++) {
      const p = phase(t, rand(i) * .35, .64 + rand(31+i) * .36);
      const x = (rand(69 + i) - .5) * 110, y = 21 - p * (96 + rand(i) * 52);
      glow(c, color, x, y, 3, .4 * sin(PI * p), 30);
      glint(c, x, y, 9, 0, white, sin(PI * p));
    }
  }

  // 位置が変わる標的にも追従するよう、発射点と標的を結ぶ直線上で軌道を定義。
  function stream(c, t, length, id, scale, echo = 0) {
    const arc = min(55, length * .24) * (echo || -1);
    const lead = phase(t, .13, HIT);
    const tail = phase(t, .31, .77);
    if (lead <= 0 || tail >= 1) return;
    const a = (1 - phase(t, HIT, .77)) * (echo ? .75 : 1);
    const color = echo ? tone[4] : tone[id];
    const bands = echo ? 2 : id === 5 ? 6 : 4;
    const wave = id === 0 ? 9 : id === 2 ? 18 : 6;
    const height = (u, n) => sin(PI * u) * (arc +
      (n ? scale * (8 + 3 * n) * sin(wave * u - 12 * t + n * TAU / bands) : 0));
    const x = lead * length, y = height(lead, 0);
    for (let n = bands - 1; n >= 0; n--) {
      const tint = echo ? color : id === 5 ? rainbow[n] : n % 2 ? deep[id] : color;
      const w = (n ? 3.5 : 8) * scale;
      c.beginPath();
      for (let i = 0; i <= 18; i++) {
        const u = tail + i / 18 * (lead - tail);
        c.lineTo(u * length, height(u, n));
      }
      shine(c, w, tint, a * (n ? .59 : 1));
    }
    for (let i = 0; i < 24; i++) {
      const u = tail + rand(i) * (lead - tail);
      const dx = u * length, dy = height(u, i % 4) + (rand(i+50) - .5) * 38;
      const r = scale * (2 + rand(i+147) * 3);
      if (id === 0) {
        c.beginPath();
        c.arc(dx, dy, r, 0, TAU);
        stroke(c, 1, color, a * .7);
      } else {
        glow(c, id === 2 ? deep[2] : color, dx, dy, r * 3, a, r * 1.4);
      }
      glint(c, dx, dy - r * .6, r, i, white, a);
    }
    glow(c, color, x, y, scale * 58, a);
    glow(c, white, x, y, scale * 23, a);
    glint(c, x, y, scale * 30, t * 4, white, a);
  }

  // 稲妻は連続した短い線分の折れを維持したまま枝分かれさせる。
  function bolt(c, t, len, width, color, alpha, seed) {
    const n = max(6, Math.ceil(len / 19)), spread = min(26, len * .11);
    let x = 0, y = 0;
    c.beginPath();
    c.moveTo(0, 0);
    for (let j = 1; j <= n; j++) {
      const p = j / n;
      x = len * p;
      y = sin(PI * p) * spread * ((rand(j+seed) - .5) * 2 + .36 * sin(j * 7 + t * 22));
      c.lineTo(x, y);
      if (j % 4 === 2 && j < n - 2) {
        const k = (j % 8 === 2 ? 1 : -1) * spread;
        c.lineTo(x + 8, y + k);
        c.lineTo(x + 18, y + k * .84);
        c.lineTo(x + 28, y + k * 1.63);
        c.moveTo(x, y);
      }
    }
    shine(c, width, color, alpha);
  }

  function lightning(c, t, len, scale, echo) {
    if (t < .23 || t > .72) return;
    const lead = phase(t, .23, HIT) ** .76;
    const a = 1 - phase(t, .57, .72);
    bolt(c, t, len * lead, 6 * scale, tone[1], a, 45);
    glow(c, tone[1], len * lead, 0, 44 * scale, a);
    if (echo || scale > 1.24) {
      bolt(c, t, len * lead, 3 * scale, echo ? tone[4] : gold, a * .8, 74);
    }
  }

  function impact(c, p, id, scale, echo) {
    const a = 1 - p, r = out(p) * scale;
    const color = tone[id];
    glow(c, deep[id], 0, 0, 155 * scale, a * .62);
    glow(c, white, 0, 0, 80 * scale, a ** 6);
    glow(c, color, 0, 0, 211 * scale, a ** 4, 16 * scale);
    glint(c, 0, 0, 93 * scale, PI / 4, white, a ** 7 * .67);
    c.save();
    if (id === 0) c.scale(1, .46);
    ring(c, 12 + r * 87, 1 + 4 * a, color, a);
    if (echo) {
      for (let i = 1; i <= 3; i++) {
        ring(c, 9 + r * (87 + i * 13), 2, tone[4], a);
      }
    }
    c.restore();
    if (id === 5) {
      c.save();
      c.rotate(p * 2.5 - 1.1);
      const radius = 16 + r * 69;
      c.beginPath();
      c.arc(0, 0, radius, 0, PI);
      c.bezierCurveTo(-radius*.38, radius*.86, radius*.38, radius*.86, radius, 0);
      c.fillStyle = gold;
      c.globalAlpha = a;
      c.fill();
      c.restore();
    }
    // 元素ごとに水飛沫、放電、巻き上がる火柱、月の光条を描き分ける。
    for (let i = 0; i < 9; i++) {
      const dir = TAU * (i + .3) / 9, size = (.6 + rand(i+78) * .65) * (18 + r * 93);
      c.save();
      if (id === 1 || id === 5) {
        c.rotate(dir + (id === 5 ? p : 0));
        if (id === 1) {
          c.translate(r * 22, 0);
          bolt(c, p, size * .88, 2.5 * scale * a, color, a, i * 13);
        } else {
          glow(c, rainbow[i % 6], size * .79, 0, size * .57, a, 20 * scale);
          glint(c, size, 0, 19 * scale, p, white, a);
        }
      } else {
        const s = (i % 2 ? -1 : 1) * size;
        c.translate(0, r * 24);
        c.beginPath();
        c.moveTo(0, 0);
        if (id === 0) {
          c.quadraticCurveTo(.66 * s, -size * (1.1 + rand(i)), s, -size * rand(i));
        } else {
          c.translate(s * .24, 0);
          const x = s * (.4 + rand(i+5) * .44), y = -size * (1.02 + rand(i) * .5);
          c.bezierCurveTo(.83*s, -size*.45, -.18*s, -size*.72, x, y);
          c.bezierCurveTo(.08*s, -size*.87, 1.06*s, -size*.36, 0, 0);
          c.fillStyle = deep[2];
          c.globalAlpha = a * .75;
          c.fill();
        }
        shine(c, scale * (id === 0 ? 3 : 4) * a, i % 2 ? deep[id] : color, a * .86);
      }
      c.restore();
    }
    for (let i = 0; i < 35 * scale; i++) {
      const dir = i * 2.4;
      const d = 22 + r * (40 + rand(i+35) * 92);
      const x = cos(dir) * d, y = sin(dir) * d + (id === 0 ? 57*p*p : id === 2 ? -65*p : 0);
      const size = (4 + rand(i) * 10) * scale;
      const tint = id === 5 ? rainbow[i % 6] : color;
      glow(c, tint, x, y, size, a * .85);
      glint(c, x, y, size * .83, dir + p, i % 3 ? white : tint, a);
    }
  }

  function shower(c, t, scale) {
    for (let i = 0; i < 5; i++) {
      const end = .72 + .045 * i;
      const p = phase(t, end - .22, end);
      const fade = phase(t, end, end + .18);
      if (!p || fade >= 1) continue;
      const x = (rand(i) - .5) * 86, y = (rand(i+40) - .5) * 72;
      const a = 1 - fade;
      c.save();
      c.translate(x, y);
      c.rotate(.52 + (i - 2) * .13);
      const dy = (p - 1) * 350;
      c.translate(0, dy);
      c.beginPath();
      c.moveTo(-5 * scale, 0);
      c.lineTo(0, -a * 145);
      c.lineTo(5 * scale, 0);
      c.fillStyle = gold;
      c.globalAlpha = a * .8;
      c.fill();
      glow(c, gold, 0, 0, 44 * scale, a);
      glint(c, 0, 0, 25 * scale, -.45, white, a);
      if (p === 1) ring(c, 8 + out(fade) * 39, 2, gold, a);
      c.restore();
    }
  }

  function draw(c, event, t, from, to, time = 0) {
    if (t < 0 || t >= 1) return;
    const {id, element, power, combo, meteor, boost, repeat} = event;
    const scale = 1 + min(.36, (power || 0) / 250) + (combo ? .16 : 0) + (boost > 1 ? .1 : 0);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = c.lineJoin = 'round';
    c.translate(from.x, from.y);
    seal(c, id === 3 ? t : t / .49, id, scale, time);
    if (element >= 0 && id !== 3 && (power > 0 || meteor)) {
      const dx = to.x - from.x, dy = to.y - from.y;
      const len = Math.hypot(dx, dy);
      c.save();
      c.rotate(Math.atan2(dy, dx));
      if (element === 1) {
        lightning(c, t, len, scale, repeat);
      } else {
        stream(c, t, len, element, scale);
      }
      if (repeat) stream(c, t, len, element, .74, 1);
      c.restore();
      c.translate(dx, dy);
      if (element === 1 && t >= .425 && t < .71) {
        c.save();
        c.rotate(-1.32);
        const reach = phase(t, .425, HIT);
        c.translate(248, 0);
        c.rotate(PI);
        bolt(c, t, 248 * reach, 7 * scale, tone[1], 1 - phase(t, HIT, .71), 114);
        c.restore();
      }
      if (t >= HIT) impact(c, phase(t, HIT, 1), element, scale, repeat);
      if (meteor) shower(c, t, scale);
    }
    c.restore();
  }
  window.Sorcery = {draw};
})();
