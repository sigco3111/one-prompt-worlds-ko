// 錦地、金糸の縁、中央の紋、二重の飾り紐を重ねて一枚の御守りに仕立てる。
(() => {
  'use strict';
  const navy = '#1d1630', ivory = '#fffae2', amber = '#ffc350', gilt = '#ffdc84';
  const silk = {
    red:   ['#ff8062', '#d2383f', '#a31934', '#6f1732'],
    blue:  ['#79c2ff', '#3472c6', '#224591', '#182764'],
    green: ['#5ae7b7', '#0d9c8c', '#026a68', '#06404c'],
    gold:  ['#fff291', '#ffc149', '#d17e20', '#7f421e']
  };
  const stitches = {
    claw: 'red', fang: 'red', reap: 'red',
    echo: 'blue', glow: 'blue', snow: 'blue',
    gust: 'green', life: 'green', feast: 'green',
    toll: 'gold', spark: 'gold', moon: 'gold'
  };
  const cache = new Map();
  let c;
  function p(d, fill, border, width = 2) {
    const shape = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(shape); }
    if (border) { c.lineWidth = width; c.strokeStyle = border; c.stroke(shape); }
  }
  function dot(x, y, r, fill) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
  }
  function ring(r, color, width) {
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
    c.lineWidth = width; c.strokeStyle = color; c.stroke();
  }
  function grad(x1, y1, x2, y2, colors) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function sides(draw) {
    c.save(); draw(); c.scale(-1, 1); draw(); c.restore();
  }
  function repeat(n, draw) {
    c.save();
    for (let i = 0; i < n; i++) { draw(); c.rotate(2 * Math.PI / n); }
    c.restore();
  }
  function star(x, y, r, fill = gilt) {
    c.save(); c.translate(x, y); c.scale(r / 10, r / 10);
    p('M0 -12 Q2 -2 10 0 Q2 2 0 12 Q-2 2 -10 0 Q-2 -2 0 -12Z', fill);
    c.restore();
  }
  // 細い箇所は明暗を深くし、小さくしたときにも意匠を見分けられるようにする。
  const emblems = {
    claw() {
      p('M-37 12 Q-20 -24 14 -32 Q-14 -14 -28 20Z M-26 28 Q-5 -17 29 -25 Q4 -5 -15 34Z M-5 29 Q9 0 36 -12 L5 31Z', ivory, navy, 2.5);
      p('M-35 12 L-15 -12 -28 17Z M-24 27 L-4 3 -15 32Z M-3 28 L18 7 5 29Z', amber);
      star(-24, -20, 7); star(22, 16, 6);
    },
    fang() {
      sides(() => {
        p('M5 -26 Q21 -31 35 -15 Q18 0 7 32 Q0 11 5 -26Z', ivory, navy, 3);
        p('M30 -16 Q14 1 7 25 L14 -14Z', amber);
        p('M4 -26 Q16 -35 35 -18 L29 -12 Q15 -17 5 -16Z', gilt, navy);
      });
      star(0, 26, 4); star(0, -32, 5);
    },
    reap() {
      repeat(3, () => {
        p('M-8 -1 C-43 -37 20 -53 21 -15 C10 -34 3 -6 -8 -1Z', ivory, navy, 2.5);
        dot(-4, -20, 7, amber); dot(-4, -20, 4, navy);
      });
      star(0, 0, 8);
    },
    echo() {
      dot(11, -14, 15, amber);
      p('M-23 18 L11 -14 34 18Z', gilt, navy, 3);
      p('M-38 17 L-9 -23 23 20 -29 20Z', ivory, navy, 3);
      p('M-32 16 L-20 -4 -17 2 -11 -4 -4 3 0 0 14 16Z', '#3964aa');
      p('M-24 14 L-12 0 -17 14Z M22 14 L15 -1 28 14Z', navy);
      p('M-25 24 L18 24 M-9 30 L10 30', null, gilt, 3);
      star(-26, -14, 6);
    },
    glow() {
      p('M-4 -36 C30 -26 18 -7 14 -4 Q27 -9 26 -18 C46 13 21 34 -2 34 C-32 34 -42 6 -25 -10 Q-27 2 -16 4 C-26 -21 9 -15 -4 -36Z', ivory, navy, 3);
      p('M-2 31 C-24 29 -25 12 -14 8 Q-12 16 -8 13 Q-9 2 9 -16 C3 3 21 3 17 19 Q25 14 25 7 Q24 29 -2 31Z', '#52d4ff');
      p('M0 -2 C0 6 -23 18 0 29 Q13 27 13 11 L7 15Z', amber, navy, 2);
      star(-24, -19, 7);
    },
    snow() {
      repeat(6, () => {
        p('M0 -6 L0 -35 M-9 -27 L0 -19 9 -27 M-6 -35 L0 -29 6 -35', null, ivory, 4);
        dot(8, -14, 2.4, gilt);
      });
      dot(0, 0, 12, navy); dot(0, 0, 9, gilt); star(0, 0, 6, '#164e92');
    },
    gust() {
      p('M-33 -8 C-15 -9 1 -6 6 -17 C11 -31 -6 -32 -6 -21 Q-9 -17 -13 -20 C-18 -35 10 -41 13 -23 Q17 -2 -33 -8Z', ivory);
      p('M-38 2 C-14 -4 31 6 28 -13 C28 -20 18 -17 17 -12 Q16 -28 31 -22 C49 9 -10 12 -38 2Z', ivory);
      p('M-29 12 C-16 11 24 4 22 22 C21 38 -4 34 1 20 Q6 17 8 22 Q14 29 15 22 Q16 13 -29 12Z', gilt);
      star(-22, -19, 6); star(-12, 23, 7);
    },
    life() {
      const heart = 'M0 -13 C-19 -42 -46 -13 -25 7 L0 31 25 7 C46 -13 19 -42 0 -13Z';
      p(heart, '#a82346', navy, 10);
      p(heart, null, gilt, 6);
      p('M-25 -9 Q-18 -18 -11 -11', null, '#ff8c86', 4);
      p('M-34 2 L-12 2 -5 -6 3 12 11 1 34 1', null, ivory, 4);
      star(0, -28, 7);
    },
    feast() {
      sides(() => {
        p('M-11 31 Q25 14 15 -17', null, gilt, 4);
        p('M14 -15 Q3 -27 13 -34 Q22 -28 14 -15Z M18 -10 Q17 -22 30 -23 Q32 -13 18 -10Z M17 4 Q20 -9 35 -7 Q32 5 17 4Z M11 15 Q22 6 33 10 Q25 23 11 15Z M3 23 Q12 19 25 25 Q15 34 3 23Z', gilt, navy, 2);
        p('M13 -5 Q2 -6 2 -20 Q13 -17 13 -5Z M12 9 Q0 5 1 -7 Q11 -5 12 9Z', ivory);
      });
      star(0, -26, 7); star(0, 14, 5, ivory);
    },
    toll() {
      c.rotate(0.3);
      dot(0, -25, 12, ivory); dot(0, -25, 6, navy);
      dot(0, 4, 30, navy); dot(0, 4, 27, amber);
      p('M-23 -3 Q-16 -24 3 -18 Q-12 -12 -11 -4Z', ivory);
      p('M-29 -2 L29 -2 Q34 1 29 6 L-29 6 Q-34 1 -29 -2Z', gilt, navy, 3);
      dot(0, 17, 7.5, navy);
      p('M0 17 L0 33', null, navy, 5);
      star(26, -20, 8, ivory);
    },
    spark() {
      p('M-3 -33 L24 -33 5 -6 26 -6 -19 38 -7 7 -26 7Z', ivory, navy, 3);
      p('M-4 -27 L16 -27 -3 -1 16 -1 -11 24 -3 3 -19 3Z', amber);
      star(20, 17, 8); star(-24, -16, 6);
    },
    moon() {
      p('M8 -34 C-18 -20 -4 22 32 7 C22 44 -33 38 -33 -1 Q-31 -34 8 -34Z', gilt, navy, 3);
      p('M-28 -2 Q-28 -25 0 -31 Q-20 -20 -20 -2 Q-19 15 0 25 Q-26 21 -28 -2Z', ivory);
      star(15, -14, 13, ivory); star(29, -24, 5); star(2, 0, 4);
    }
  };
  function brocade(colors) {
    const [light, mid, dark, shade] = colors;
    const shape = 'M-31 25 Q0 23 31 25 L62 52 Q66 56 65 66 L65 187 Q65 198 54 198 L-54 198 Q-65 198 -65 187 L-65 66 Q-66 56 -62 52Z';
    p(shape, grad(-66, 0, 66, 0, [shade, dark, mid, mid, mid, dark, shade]), navy, 4);
    c.save();
    c.clip(new Path2D(shape));
    // 麻の葉の地紋
    c.globalAlpha = 0.48;
    c.strokeStyle = light; c.lineWidth = 1;
    c.beginPath();
    for (let row = 0; row < 9; row++) {
      for (let col = -3; col < 3; col++) {
        const x = col * 31.176 + (row % 2) * 15.588;
        const y = 27 * row;
        for (let i = 0; i < 6; i++) {
          const a = Math.PI / 3 * i;
          c.moveTo(x, y); c.lineTo(x + 18 * Math.sin(a), y + 18 * Math.cos(a));
          c.lineTo(x + 9 * Math.sin(a + Math.PI / 3), y + 9 * Math.cos(a + Math.PI / 3));
        }
      }
    }
    c.stroke();
    c.globalAlpha = 0.18;
    c.fillStyle = ivory;
    for (let y = 26; y < 199; y += 2.5) c.fillRect(-65, y, 130, 0.8);
    c.globalAlpha = 1;
    p(shape, grad(-70, 0, 70, 0, ['#190f2fa0', '#ffe8ad32', '#fff3df00', '#27163217', '#190c3394']));
    c.restore();
    p(shape, null, '#ffec9e', 1.8);
    const seam = 'M-31 30 L31 30 60 56 V187 Q60 193 53 193 H-53 Q-60 193 -60 187 V56Z';
    p(seam, null, shade, 5);
    p(seam, null, gilt, 1.8);
    c.setLineDash([3, 3]);
    p('M-30 34 L30 34 56 58 V186 Q56 189 52 189 H-52 Q-56 189 -56 186 V58Z', null, '#ffe4a1', 1.6);
    c.setLineDash([]);
    sides(() => {
      p('M56 174 L50 173 V182 L37 182 M52 68 V59 H45 V52 H36', null, '#ffeca6', 2);
      p('M11 179 Q18 169 37 172 Q26 181 11 179Z M24 180 Q31 176 43 177 Q37 184 24 180Z', gilt);
      star(44, 168, 4);
    });
    c.save(); c.translate(0, 178);
    repeat(5, () => dot(0, -5, 4, gilt));
    dot(0, 0, 3, shade); c.restore();
  }
  function medallion(id, colors) {
    c.save(); c.translate(0, 119);
    dot(0, 2, 49, '#21102f70');
    dot(0, 0, 49, colors[3]);
    ring(48, gilt, 2); ring(45, colors[1], 2.7);
    ring(43, '#ffeca7', 1.4);
    dot(0, 0, 42, grad(0, -42, 0, 42, [navy, stitches[id] === 'gold' ? '#5a3451' : colors[3]]));
    c.setLineDash([1.3, 4]);
    ring(45.4, ivory, 1.6);
    c.setLineDash([]);
    sides(() => p('M43 0 L49 -7 55 0 49 7Z', gilt, navy, 1.5));
    emblems[id]();
    c.restore();
  }
  function rope(d, width) {
    p(d, null, '#482032', width + 2.2);
    p(d, null, '#e3922e', width);
    p(d, null, gilt, width * 0.68);
    c.setLineDash([2.3, 3.3]);
    p(d, null, ivory, width * 0.47);
    c.setLineDash([]);
  }
  function knot() {
    c.save(); c.translate(0, 49);
    sides(() => {
      dot(16, -11, 5.2, navy); dot(16, -11, 3.5, '#8a4926');
      rope('M16 -11 Q26 -1 27 6 Q31 13 42 19 L38 30', 5);
      p('M35 18 Q40 15 46 22 L40 37 37 33 31 32Z', amber, navy, 2);
      p('M35 21 L44 25 M38 24 L35 30', null, ivory, 2.5);
      rope('M-3 3 C7 -13 35 -10 34 2 C33 17 14 10 1 -5', 6);
    });
    rope('M-3 8 C-31 -18 30 -18 3 8', 6);
    p('M-9 -6 Q0 -9 9 -6 L9 5 Q0 10 -9 5Z', amber, navy, 2.5);
    p('M-5 -5 L-5 4 M0 -5 V6 M5 -5 V4', null, ivory, 2.4);
    c.restore();
  }
  function make(id) {
    const canvas = document.createElement('canvas');
    canvas.width = 402; canvas.height = 600;
    c = canvas.getContext('2d');
    c.scale(3, 3); c.translate(67, 0);
    c.lineCap = c.lineJoin = 'round';
    const colors = silk[stitches[id]];
    rope('M0 48 C-2 26 -19 19 -10 9 C5 -8 22 16 9 26 L-2 42', 5);
    brocade(colors); medallion(id, colors); knot();
    c = null;
    return canvas;
  }
  // 使った図案だけを高密度で保存し、縮小一覧でも同じ絵を表示する。
  window.drawCharm = function (ctx, id, x, y, size) {
    if (!emblems[id] || !(size > 0)) return;
    if (!cache.has(id)) cache.set(id, make(id));
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cache.get(id), x - size * 0.335, y - size / 2, size * 0.67, size);
    ctx.restore();
  };
})();

// 参道の提灯。和紙・竹ひご・季節の紋は一度だけ描き、灯の揺れと房を別に動かす。
(() => {
  'use strict';
  const cache = new Map(), ink = '#211729';
  const paints = [
    ['#7388a4', '#536787', '#334364', '#192848', '#203044', '#9eacc3', '#526782'],
    ['#fff4aa', '#ff893d', '#f82426', '#9b1026', '#92112b', '#ffec9b', '#ea3c2e'],
    ['#ffffe7', '#fff184', '#ffba19', '#d06a0a', '#823710', '#ffffc2', '#ffbb1d']
  ];
  function path(c, d, fill, edge, width = 2) {
    const shape = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(shape); }
    if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(shape); }
  }
  function crest(c, chapter, dark, light) {
    c.save();
    c.translate(0, -8);
    if (chapter === 1) {
      c.rotate(0.31);
      path(c, 'M-2 12 L-23 19 -16 8 -34 3 -25 1 -35 -11 -12 -5 -22 -27 -13 -22 -6 -12 0 -36 6 -12 13 -22 22 -27 12 -5 35 -11 25 1 34 3 16 8 23 19 3 12 Q3 27 10 30 L6 34 Q-2 27 -2 12Z', dark, light, 2.5);
      path(c, 'M-20 -2 L0 9 20 -2 M0 9 V-20', null, light, 1.8);
    } else if (chapter === 2) {
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < 6; i++) {
          path(c, 'M0 0 V-32 M-10 -26 L0 -17 10 -26 M0 -11 L10 -6', null, pass ? dark : light, pass ? 4 : 7);
          c.rotate(Math.PI / 3);
        }
      }
      path(c, 'M0 -8 L7 -4 V4 L0 8 -7 4 V-4Z', light);
    } else {
      path(c, 'M3 -32 C-20 -10 3 15 30 3 C21 36 -28 37 -31 0 Q-32 -28 3 -32Z', dark, light, 2.5);
      path(c, 'M14 -31 Q16 -17 29 -16 Q15 -13 14 -1 Q12 -13 0 -16 Q12 -18 14 -31Z M31 -27 L35 -32 31 -38 27 -32Z', dark, light, 1.4);
    }
    c.restore();
  }
  function paper(kind, chapter) {
    const [core, mid, base, rim, dark, light] = paints[kind];
    const panel = document.createElement('canvas');
    panel.width = 384; panel.height = 600;
    const c = panel.getContext('2d');
    c.scale(3, 3);
    c.translate(64, 100);
    c.lineCap = c.lineJoin = 'round';
    const loop = 'M-15 -74 C-24 -104 24 -104 15 -74';
    path(c, loop, null, ink, 7); path(c, loop, null, light, 3);
    const body = 'M-32 -67 C-71 -53 -71 37 -32 51 Q0 61 32 51 C71 37 71 -53 32 -67Z';
    const g = c.createRadialGradient(-5, -11, 1, 0, -8, 67);
    g.addColorStop(0, core); g.addColorStop(0.38, mid);
    g.addColorStop(0.78, base); g.addColorStop(1, rim);
    path(c, body, g, ink, 7);
    path(c, body, null, kind ? mid : base, 2.5);
    c.save(); c.clip(new Path2D(body));
    for (let i = -5; i <= 5; i++) {
      const y = -8 + i * 10;
      c.globalAlpha = 0.5;
      path(c, 'M-65 ' + y + ' q65 ' + (3.8 * i) + ' 130 0', null, rim, 2.1);
      c.globalAlpha = 0.32;
      path(c, 'M-65 ' + (y + 2) + ' q65 ' + (3.8 * i) + ' 130 0', null, light, 1.7);
    }
    c.globalAlpha = 0.78;
    path(c, 'M-50 -32 Q-41 -55 -31 -52 L-38 -40Z M-52 -26 L-43 -31 -49 -12 -55 -10Z M49 -1 L55 -4 51 13 46 16Z M45 20 L49 18 42 31 37 33Z', light);
    c.globalAlpha = 0.45;
    const wash = c.createRadialGradient(0, -8, 22, 0, -8, 49);
    wash.addColorStop(0, core); wash.addColorStop(1, core + '00');
    c.fillStyle = wash; c.fillRect(-50, -58, 100, 100);
    c.restore();
    crest(c, chapter, dark, light);
    // 漆塗りの上下の輪と、光を受ける縁取り。
    for (const side of [1, -1]) {
      c.save(); c.translate(0, -8); c.scale(1, side);
      path(c, 'M-36 -67 Q0 -76 36 -67 L39 -55 Q0 -62 -39 -55Z', kind === 2 ? '#67301a' : '#272033', ink, 4);
      path(c, 'M-33 -66 Q0 -73 33 -66 M-36 -57 Q0 -64 36 -57', null, light, 2.4);
      path(c, 'M-25 -65 L-19 -66 -18 -62 -24 -61Z M22 -66 L25 -65 24 -62 21 -62Z', mid);
      c.restore();
    }
    if (kind === 2) {
      for (const side of [1, -1]) {
        c.save(); c.scale(side, side);
        path(c, 'M49 -61 Q50 -49 60 -48 Q50 -46 49 -34 Q47 -45 38 -48 Q47 -49 49 -61Z', '#fffdd8', '#ffb637', 1.5);
        c.restore();
      }
    }
    return panel;
  }
  window.drawLamp = function (ctx, x, y, h, kind, chapter, t = 0) {
    const key = kind * 3 + chapter;
    if (!cache.has(key)) cache.set(key, paper(kind, chapter));
    const [,, base,, dark, light, cord] = paints[kind];
    const phase = t * 2.36 + x * 0.024;
    ctx.save(); ctx.translate(x, y); ctx.scale(h / 200, h / 200);
    ctx.lineCap = ctx.lineJoin = 'round';
    if (kind) {
      ctx.save();
      const halo = ctx.createRadialGradient(0, -8, 39, 0, -8, 100);
      halo.addColorStop(0, base); halo.addColorStop(1, base + '00');
      ctx.globalAlpha *= 0.4 + 0.05 * Math.sin(phase);
      ctx.fillStyle = halo; ctx.fillRect(-100, -108, 200, 200);
      ctx.restore();
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cache.get(key), -64, -100, 128, 200);
    ctx.translate(0, 62);
    ctx.rotate(0.14 * Math.sin(phase) + 0.04 * Math.cos(phase * 1.7));
    path(ctx, 'M0 -2 V11', null, light, 4);
    path(ctx, 'M0 11 Q9 15 10 33 L5 31 2 36 -3 33 -10 35 Q-10 18 0 11Z', cord, dark, 3);
    path(ctx, 'M-2 16 L-4 29 M3 17 L5 26', null, light, 2);
    path(ctx, 'M0 1 L9 9 0 17 -9 9Z', light, ink, 2.5);
    path(ctx, 'M0 5 L4 9 0 13 -4 9Z', dark);
    ctx.restore();
  };
})();
