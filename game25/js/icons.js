// REALMFORGE III — GROWTH ／ 小さな絵（品物・印）。canvas に描いて dataURL にする。
(function (root) {
  'use strict';
  const cache = {};
  function mk(size) { const c = document.createElement('canvas'); c.width = c.height = size; return c; }
  function rr(x, y, w, h, r, ctx) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  const OUT = '#3a2c1e';
  function line(ctx, w) { ctx.lineWidth = w; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }

  const DRAW = {
    grain(c) {
      line(c, 3);
      for (const a of [-0.35, -0.12, 0.12, 0.35]) {
        c.save(); c.translate(32, 52); c.rotate(a);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -30); c.stroke();
        for (let k = 0; k < 4; k++) {
          c.fillStyle = '#f2c94c';
          c.beginPath(); c.ellipse(-4, -26 + k * 5, 3.2, 5, -0.5, 0, 7); c.fill(); c.stroke();
          c.beginPath(); c.ellipse(4, -26 + k * 5, 3.2, 5, 0.5, 0, 7); c.fill(); c.stroke();
        }
        c.restore();
      }
      c.fillStyle = '#b5523b'; rr(22, 38, 20, 7, 3, c); c.fill(); c.stroke();
    },
    wood(c) {
      line(c, 3);
      for (const [x, y] of [[20, 42], [44, 42], [32, 24]]) {
        c.fillStyle = '#b07a45'; rr(x - 14, y - 9, 28, 18, 8, c); c.fill(); c.stroke();
        c.fillStyle = '#e8c48a'; c.beginPath(); c.ellipse(x + 10, y, 5, 8, 0, 0, 7); c.fill(); c.stroke();
        c.strokeStyle = '#b07a45'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x + 10, y, 2, 4, 0, 0, 7); c.stroke(); line(c, 3);
      }
    },
    stone(c) {
      line(c, 3);
      c.fillStyle = '#a9adb3'; rr(8, 30, 48, 24, 4, c); c.fill(); c.stroke();
      c.fillStyle = '#c4c7cc'; rr(16, 12, 32, 20, 4, c); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(32, 30); c.lineTo(32, 54); c.stroke();
    },
    bread(c) {
      line(c, 3);
      c.fillStyle = '#d9a05b'; c.beginPath(); c.ellipse(32, 36, 26, 16, -0.15, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#f6dcae'; c.lineWidth = 3;
      for (const x of [20, 30, 40]) { c.beginPath(); c.moveTo(x - 3, 30); c.lineTo(x + 5, 40); c.stroke(); }
    },
    wool(c) {
      line(c, 3);
      c.fillStyle = '#f6f1e2'; c.beginPath(); c.arc(32, 34, 20, 0, 7); c.fill(); c.stroke();
      c.lineWidth = 2;
      for (const a of [-0.6, 0, 0.6]) { c.beginPath(); c.ellipse(32, 34, 18, 8, a, 0, 3.4); c.stroke(); }
      c.beginPath(); c.moveTo(48, 46); c.quadraticCurveTo(58, 54, 52, 60); c.stroke();
    },
    cloth(c) {
      line(c, 3);
      c.fillStyle = '#d9677a'; rr(10, 18, 44, 30, 5, c); c.fill(); c.stroke();
      c.fillStyle = '#ee95a3'; rr(10, 18, 44, 10, 5, c); c.fill(); c.stroke();
      c.strokeStyle = '#f6d36a'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 38); c.lineTo(50, 38); c.stroke();
    },
    iron(c) {
      line(c, 3);
      c.fillStyle = '#7d8a96'; c.beginPath(); c.moveTo(14, 46); c.lineTo(50, 46); c.lineTo(44, 26); c.lineTo(20, 26); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#a9b4be'; c.beginPath(); c.moveTo(20, 26); c.lineTo(44, 26); c.lineTo(40, 20); c.lineTo(24, 20); c.closePath(); c.fill(); c.stroke();
    },
    tools(c) {
      line(c, 3);
      c.fillStyle = '#9a6a3c'; c.save(); c.translate(32, 32); c.rotate(-0.7); rr(-4, -6, 8, 34, 3, c); c.fill(); c.stroke();
      c.fillStyle = '#8f9aa6'; rr(-14, -16, 28, 12, 3, c); c.fill(); c.stroke(); c.restore();
    },
    glass(c) {
      line(c, 3);
      c.fillStyle = '#8fd6e8';
      c.beginPath(); c.moveTo(26, 10); c.lineTo(38, 10); c.lineTo(38, 22); c.quadraticCurveTo(52, 28, 50, 44); c.quadraticCurveTo(48, 56, 32, 56);
      c.quadraticCurveTo(16, 56, 14, 44); c.quadraticCurveTo(12, 28, 26, 22); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(22, 34); c.lineTo(20, 44); c.stroke();
    },
    horse(c) {
      line(c, 3);
      c.fillStyle = '#9a6a44';
      c.beginPath(); c.moveTo(20, 56); c.lineTo(22, 30); c.quadraticCurveTo(24, 14, 38, 10); c.lineTo(42, 4); c.lineTo(44, 12);
      c.quadraticCurveTo(56, 22, 54, 34); c.lineTo(46, 36); c.lineTo(40, 28); c.quadraticCurveTo(36, 40, 40, 56); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#3a2c1e'; c.beginPath(); c.arc(43, 20, 2.5, 0, 7); c.fill();
      c.strokeStyle = '#4a3020'; c.lineWidth = 4; c.beginPath(); c.moveTo(30, 14); c.quadraticCurveTo(22, 22, 22, 36); c.stroke();
    },
    crystal(c) {
      line(c, 3);
      c.fillStyle = '#b98cf0'; c.beginPath(); c.moveTo(32, 6); c.lineTo(48, 26); c.lineTo(32, 58); c.lineTo(16, 26); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#dcc4ff'; c.beginPath(); c.moveTo(32, 6); c.lineTo(40, 26); c.lineTo(32, 58); c.lineTo(24, 26); c.closePath(); c.fill(); c.stroke();
    },
    gold(c) {
      line(c, 3);
      c.fillStyle = '#ffd54a'; c.beginPath(); c.arc(32, 32, 22, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#c79a1e'; c.lineWidth = 3; c.beginPath(); c.arc(32, 32, 15, 0, 7); c.stroke();
      c.fillStyle = '#c79a1e'; c.font = 'bold 20px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('G', 32, 33);
    },
    pop(c) {
      line(c, 3);
      c.fillStyle = '#e8b27a'; c.beginPath(); c.arc(32, 20, 10, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#5a8ac8'; c.beginPath(); c.moveTo(14, 56); c.quadraticCurveTo(14, 32, 32, 32); c.quadraticCurveTo(50, 32, 50, 56); c.closePath(); c.fill(); c.stroke();
    },
    worker(c) {
      line(c, 3);
      c.fillStyle = '#e8b27a'; c.beginPath(); c.arc(28, 22, 9, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#7a9a4a'; c.beginPath(); c.moveTo(12, 56); c.quadraticCurveTo(12, 34, 28, 34); c.quadraticCurveTo(44, 34, 44, 56); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#9a6a3c'; c.save(); c.translate(46, 30); c.rotate(0.5); rr(-3, -14, 6, 28, 2, c); c.fill(); c.stroke(); c.fillStyle = '#8f9aa6'; rr(-9, -18, 18, 8, 2, c); c.fill(); c.stroke(); c.restore();
    },
    caravan(c) {
      line(c, 3);
      c.fillStyle = '#c9363a'; c.beginPath(); c.moveTo(10, 36); c.quadraticCurveTo(10, 14, 30, 14); c.quadraticCurveTo(50, 14, 50, 36); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#b98a56'; rr(8, 34, 46, 10, 2, c); c.fill(); c.stroke();
      c.fillStyle = '#6b4a30'; for (const x of [18, 44]) { c.beginPath(); c.arc(x, 48, 7, 0, 7); c.fill(); c.stroke(); }
    },
    heart(c) {
      line(c, 3);
      c.fillStyle = '#e05a6a'; c.beginPath(); c.moveTo(32, 54); c.bezierCurveTo(4, 34, 10, 10, 32, 22); c.bezierCurveTo(54, 10, 60, 34, 32, 54); c.fill(); c.stroke();
    },
    shield(c) {
      line(c, 3);
      c.fillStyle = '#c9363a'; c.beginPath(); c.moveTo(14, 12); c.lineTo(50, 12); c.lineTo(50, 30); c.quadraticCurveTo(50, 50, 32, 58); c.quadraticCurveTo(14, 50, 14, 30); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f0c04a'; c.beginPath(); c.moveTo(32, 18); c.lineTo(37, 30); c.lineTo(32, 44); c.lineTo(27, 30); c.closePath(); c.fill();
    },
    castle(c) {
      line(c, 3);
      c.fillStyle = '#d8d0bd';
      c.beginPath(); c.moveTo(10, 56); c.lineTo(10, 26); c.lineTo(16, 26); c.lineTo(16, 32); c.lineTo(22, 32); c.lineTo(22, 26); c.lineTo(26, 26); c.lineTo(26, 14);
      c.lineTo(38, 14); c.lineTo(38, 26); c.lineTo(42, 26); c.lineTo(42, 32); c.lineTo(48, 32); c.lineTo(48, 26); c.lineTo(54, 26); c.lineTo(54, 56); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#6b4a30'; rr(27, 40, 10, 16, 4, c); c.fill(); c.stroke();
      c.fillStyle = '#c9363a'; c.beginPath(); c.moveTo(32, 14); c.lineTo(32, 4); c.lineTo(42, 7); c.lineTo(32, 10); c.fill(); c.stroke();
    },
    dragon(c) {
      line(c, 3);
      c.fillStyle = '#6a4a58';
      c.beginPath(); c.moveTo(6, 40); c.quadraticCurveTo(20, 30, 30, 36); c.lineTo(22, 12); c.lineTo(36, 28); c.lineTo(44, 10); c.lineTo(42, 32);
      c.quadraticCurveTo(52, 30, 58, 22); c.lineTo(56, 34); c.quadraticCurveTo(46, 46, 30, 46); c.quadraticCurveTo(16, 48, 6, 40); c.fill(); c.stroke();
      c.fillStyle = '#ffb030'; c.beginPath(); c.arc(54, 27, 2, 0, 7); c.fill();
    },
    bandit(c) {
      line(c, 3);
      c.fillStyle = '#5a4a3a'; c.beginPath(); c.arc(32, 26, 14, Math.PI, 0); c.lineTo(46, 30); c.lineTo(18, 30); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#2a2a2a'; rr(16, 26, 32, 8, 3, c); c.fill(); c.stroke();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(26, 30, 2, 0, 7); c.arc(38, 30, 2, 0, 7); c.fill();
      c.strokeStyle = '#9aa4ae'; c.lineWidth = 4; c.beginPath(); c.moveTo(14, 58); c.lineTo(46, 38); c.stroke(); line(c, 3);
    },
    troll(c) {
      line(c, 3);
      c.fillStyle = '#7f8a78'; c.beginPath(); c.arc(32, 36, 22, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#ffd040'; c.beginPath(); c.arc(25, 30, 3, 0, 7); c.arc(39, 30, 3, 0, 7); c.fill();
      c.strokeStyle = OUT; c.beginPath(); c.moveTo(24, 44); c.lineTo(40, 44); c.stroke();
    },
    bridge(c) {
      line(c, 3);
      c.fillStyle = '#8fc8e8'; rr(4, 44, 56, 14, 4, c); c.fill();
      c.fillStyle = '#b07a45'; c.beginPath(); c.moveTo(4, 40); c.quadraticCurveTo(32, 18, 60, 40); c.lineTo(60, 46); c.quadraticCurveTo(32, 26, 4, 46); c.closePath(); c.fill(); c.stroke();
      for (const x of [16, 32, 48]) { c.beginPath(); c.moveTo(x, x === 32 ? 28 : 33); c.lineTo(x, 22); c.stroke(); }
    },
    gift(c) {
      line(c, 3);
      c.fillStyle = '#5a9a4a'; rr(12, 26, 40, 30, 4, c); c.fill(); c.stroke();
      c.fillStyle = '#7ab85a'; rr(9, 18, 46, 10, 3, c); c.fill(); c.stroke();
      c.fillStyle = '#f0c04a'; c.fillRect(28, 18, 8, 38); c.strokeRect(28, 18, 8, 38);
      c.beginPath(); c.ellipse(24, 14, 8, 5, 0.4, 0, 7); c.ellipse(40, 14, 8, 5, -0.4, 0, 7); c.fill(); c.stroke();
    },
    proj(c) {
      line(c, 3);
      c.fillStyle = '#c4a46a'; c.beginPath(); c.moveTo(8, 56); c.lineTo(32, 10); c.lineTo(56, 56); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#6b4a30'; c.lineWidth = 3; for (const y of [28, 40]) { c.beginPath(); c.moveTo(32 - (y - 10) * 0.52, y); c.lineTo(32 + (y - 10) * 0.52, y); c.stroke(); }
      line(c, 3); c.beginPath(); c.moveTo(32, 10); c.lineTo(32, 56); c.stroke();
    },
    rush(c) {
      line(c, 3);
      c.fillStyle = '#f0c04a'; c.beginPath(); c.moveTo(36, 4); c.lineTo(14, 36); c.lineTo(30, 36); c.lineTo(26, 60); c.lineTo(50, 26); c.lineTo(34, 26); c.closePath(); c.fill(); c.stroke();
    },
    bounty(c) {
      line(c, 3);
      c.fillStyle = '#5ab85a'; c.beginPath(); c.moveTo(32, 58); c.lineTo(10, 30); c.lineTo(22, 30); c.lineTo(22, 8); c.lineTo(42, 8); c.lineTo(42, 30); c.lineTo(54, 30); c.closePath(); c.fill(); c.stroke();
    },
    knight(c) {
      line(c, 3);
      c.fillStyle = '#c8d0d8'; c.beginPath(); c.moveTo(18, 58); c.lineTo(18, 26); c.quadraticCurveTo(18, 8, 32, 8); c.quadraticCurveTo(46, 8, 46, 26); c.lineTo(46, 58); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#2a2a2a'; rr(22, 24, 20, 5, 2, c); c.fill();
      c.fillStyle = '#c9363a'; c.beginPath(); c.moveTo(32, 8); c.quadraticCurveTo(44, 0, 54, 8); c.quadraticCurveTo(44, 6, 34, 12); c.fill(); c.stroke();
    },
    market(c) {
      line(c, 3);
      c.fillStyle = '#b98a56'; rr(10, 32, 44, 22, 2, c); c.fill(); c.stroke();
      c.fillStyle = '#d94a3c'; c.beginPath(); c.moveTo(6, 32); c.lineTo(14, 14); c.lineTo(50, 14); c.lineTo(58, 32); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f6f3ea'; for (const x of [18, 34]) { c.beginPath(); c.moveTo(x - 4, 32); c.lineTo(x, 14); c.lineTo(x + 8, 14); c.lineTo(x + 8, 32); c.closePath(); c.fill(); }
      c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(24, 44, 5, 0, 7); c.fill(); c.fillStyle = '#9fc35a'; c.beginPath(); c.arc(40, 44, 5, 0, 7); c.fill();
    },
    house(c) {
      line(c, 3);
      c.fillStyle = '#f3e9d2'; rr(14, 30, 36, 26, 2, c); c.fill(); c.stroke();
      c.fillStyle = '#b5523b'; c.beginPath(); c.moveTo(8, 32); c.lineTo(32, 10); c.lineTo(56, 32); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#6b4a30'; rr(27, 40, 10, 16, 2, c); c.fill(); c.stroke();
    },
    trade(c) { DRAW.caravan(c); },
    star(c) {
      line(c, 3);
      c.fillStyle = '#ffd54a'; c.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 11 : 26; c.lineTo(32 + Math.cos(a) * r, 34 + Math.sin(a) * r); }
      c.closePath(); c.fill(); c.stroke();
    },
    warn(c) {
      line(c, 3);
      c.fillStyle = '#f0a030'; c.beginPath(); c.moveTo(32, 6); c.lineTo(60, 56); c.lineTo(4, 56); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = OUT; c.fillRect(29, 22, 6, 18); c.beginPath(); c.arc(32, 48, 3.5, 0, 7); c.fill();
    }
  };
  DRAW.knightIcon = DRAW.knight;

  function canvas(name, size) {
    size = size || 64;
    const k = name + ':' + size;
    if (cache[k]) return cache[k];
    const c = mk(size);
    const ctx = c.getContext('2d');
    ctx.scale(size / 64, size / 64);
    (DRAW[name] || DRAW.star)(ctx);
    cache[k] = c;
    return c;
  }
  function url(name, size) {
    const k = 'u:' + name + ':' + (size || 64);
    if (!cache[k]) cache[k] = canvas(name, size).toDataURL();
    return cache[k];
  }
  function img(name, cls, size) { return '<img class="ic ' + (cls || '') + '" src="' + url(name, size) + '" alt="">'; }

  root.RF3_ICONS = { canvas, url, img, DRAW };
})(window);
