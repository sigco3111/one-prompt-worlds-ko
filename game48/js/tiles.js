// 荒野の小景。半径44を基準に、地面の面取り → 地表 → 立ち上がる物の順で描く。
(() => {
  'use strict';
  const tau = Math.PI * 2;
  const rim = new Path2D('M0 -44L38.105 -22V22L0 44L-38.105 22V-22Z');
  const soil = new Path2D('M0 -44L38.105 -22V18.7L0 40.7L-38.105 18.7V-22Z');
  const terrain = {
    plain: ['#fff2b4', '#efcd7e', '#cf9651', '#aa7348'],
    green: ['#e6f497', '#a4d866', '#68ae69', '#477e58'],
    home: ['#eff893', '#b3dc56', '#58ad60', '#377451'],
    well: ['#eef6a8', '#a3d78b', '#60b699', '#4a836c'],
    ruin: ['#ffe2a4', '#e3b765', '#ad7856', '#845345'],
    spring: ['#fbe6ba', '#ddac8b', '#bb795e', '#864c4b'],
    arch: ['#ebdfea', '#ada7c7', '#707699', '#575580'],
    0: ['#c2d1c1', '#82949b', '#536879', '#3d425b'],
    1: ['#ffe4ab', '#d99f73', '#be7956', '#93524a'],
    2: ['#d4f1dc', '#8ec5c8', '#649cab', '#435f79'],
    3: ['#ffdf85', '#fc9750', '#df623f', '#b44837'],
    4: ['#dde787', '#93ae65', '#6c8e52', '#496341'],
    5: ['#f9d1ed', '#c996de', '#9268ab', '#694882']
  };

  // マスの地表と建物だけを保存。霧が晴れた時・緑化した時は同じ位置の絵を差し替える。
  // 元の小数座標を描画先に引き継ぎ、画像の転写は整数位置にそろえる。
  const cache = new Map();
  function draw(c, kind, x, y, R, seed, green = false) {
    const left = Math.floor(x - R);
    const top = Math.floor(y - 1.5 * R);
    let tile = cache.get(seed);
    if (!tile || tile.kind !== kind || tile.green !== green || tile.R !== R || tile.x !== x || tile.y !== y) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(2 * R) + 2;
      canvas.height = Math.ceil(2.5 * R) + 2;
      render(canvas.getContext('2d'), kind, x - left, y - top, R, seed, green);
      tile = {kind, green, R, x, y, canvas};
      cache.set(seed, tile);
    }
    c.drawImage(tile.canvas, left, top);
  }

  function render(c, kind, x, y, R, seed, green) {
    c.save();
    c.translate(x, y);
    c.scale(R / 44, R / 44);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // 同じマスは再訪しても、地面の草や石の並びが変わらない。
    let state = (Math.imul(seed | 0, 0x1b873593) ^ 0x8c6f7a31) >>> 0;
    function rand() {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    }
    const between = (a, b) => a + (b - a) * rand();
    function colors(g, stops) {
      stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
      return g;
    }
    const grad = (x1, y1, x2, y2, ...stops) => colors(c.createLinearGradient(x1, y1, x2, y2), stops);
    const halo = (x, y, r, ...stops) => colors(c.createRadialGradient(x, y, 0, x, y, r), stops);
    const vertical = (a, b, ...stops) => grad(0, a, 0, b, ...stops);
    function paint(d, fill, stroke, w = 1) {
      const p = typeof d === 'string' ? new Path2D(d) : d;
      if (fill) {
        c.fillStyle = fill;
        c.fill(p);
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = w;
        c.stroke(p);
      }
    }
    function line(d, stroke, w) {
      paint(d, null, stroke, w);
    }
    function oval(x, y, rx, ry, fill, stroke, w = 1, a = 0) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, a, 0, tau);
      c.fillStyle = fill;
      c.fill();
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = w;
        c.stroke();
      }
    }
    function local(x, y, s, fn, angle = 0, sy = s) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(s, sy);
      fn();
      c.restore();
    }
    function sparkle(x, y, r, color = '#fffdd0') {
      oval(x, y, 2.4 * r, 2.4 * r, halo(x, y, 2.4 * r, '#fffcd996', '#ffe99000'));
      local(x, y, r, () => paint('M-1 0Q0 0 0-1.55Q0 0 1 0Q0 0 0 1.55Q0 0-1 0', color));
    }
    function pebble(x, y, s, grey = false) {
      const shades = grey ? ['#fcf2c5', '#9ea892', '#586e6e'] : ['#ffebae', '#cd955c', '#95634a'];
      local(x, y, s, () => {
        oval(1, 0, 6.7, 1.9, '#50383944');
        paint('M-5 0L-4-3L-1-5L3-4L5-2L4 .2L-.6 1Z', shades[1], '#54434255', .7);
        paint('M-1 1L.4-2.4L3-4L5-2L4 .2Z', shades[2]);
        paint('M-5 0L-4-3L-1-5L3-4L.4-2.4L-3-2.3Z', shades[0]);
      });
    }
    function tuft(x, y, s, wet, bloom) {
      local(x, y, s, () => {
        oval(1, 0, 6.6, 1.35, '#48382b35');
        paint('M-2 .5Q-4-3-6-4Q-2-4-1-2L-2-8Q1-6 1-2Q4-6 7-6L2 .4', wet ? '#347850' : '#aa6c25');
        paint('M-3-.5L-7-5Q-4-5-2-3L-3-8Q0-6 0-2L1-6Q3-8 5-8L1-.6', wet ? '#82bb36' : '#e2ad3b');
        line('M-3-7L-1-2M1-4L4-8M-3-3L-6-5', wet ? '#edf26b' : '#ffeb86', 1.1);
        if (bloom) {
          oval(-3, -7.5, 2.2, 1.9, bloom);
          oval(-3.5, -8, 1, 1, '#ffef87');
          oval(3.6, -6, 1.7, 1.5, '#fff7c3');
        }
      });
    }
    function bush(x, y, s, light = false) {
      local(x, y, s, () => {
        oval(1, 0, 9.8, 2, '#233e2e61');
        paint('M-8-1Q-11-7-6-8Q-6-13 0-12Q5-14 5-8Q11-8 8-1Q5 3-1 1Q-6 3-8-1',
          grad(-4, -11, 3, 0, light ? '#f1ef68' : '#a9dc4c', light ? '#86b934' : '#5caa42', '#297752'));
        paint('M-9-4Q-9-8-6-8L-5-6Q-6-12-1-12Q4-12 3-9Q-2-11-4-6L-5-4Q-7-7-9-4', '#ffffb35e');
        for (let i = 0; i < 12; ++i) {
          const px = between(-7, 7);
          oval(px, between(-11 + Math.abs(px) * .75, -2), 1.5, .8, i % 2 ? '#eafe7c88' : '#115a4350', null, 1, px * .16);
        }
      });
    }
    function flecks(n, shadow, light) {
      for (let i = 0; i < n; i++) {
        const x = between(-38, 38), y = between(-39, 39);
        const s = between(.4, 1.8);
        oval(x, y, s, s * between(.26, .83), rand() < .56 ? shadow : light, null, 0, between(-.34, .34));
      }
    }

    function cloudSea() {
      // 多数並べたときに雲の凹凸が一様にならないよう、陰の濃さと雲の高さも変える。
      paint(rim, grad(-13, -36, 7, 47, '#dae9df', '#accac6', '#80aaaa'), '#aac7c5', 1);
      c.save();
      c.clip(rim);
      const height = between(0, 11);
      for (let i = 0; i < 3; i++) {
        let x = between(-58, -36);
        while (x < 58) {
          const r = between(11, 24), y = height - 21 + 22 * i + between(-10, 6);
          const fill = halo(x - r * .35, y - r * .53, r * 1.6,
            i === 1 ? '#fffef3' : '#e3f1e8', '#daece68c', '#d5dfd900');
          oval(x, y, r, r * .82, fill);
          x += r * 1.1;
        }
      }
      flecks(22, '#86ada828', '#fffde588');
      c.restore();
      line(rim, '#4f838337', .72);
    }
    function ground() {
      const [hi, mid, lo, side] = terrain[green && kind !== 'well' && kind !== 'home' ? 'green' : kind] || terrain.plain;
      paint(rim, side, side, .96);
      paint('M0 44V40L-38.1 18V22Z', '#ffed9a40');
      paint(soil, grad(-15, -35, between(4, 24), 42, hi, mid, lo));
      c.save();
      c.clip(soil);
      for (let i = 0; i < 13; i++) {
        oval(between(-35, 35), between(-40, 40), between(8, 21), between(1, 6),
          i % 2 ? '#fffdbc2a' : '#7b46210b', null, 0, between(-.4, .4));
      }
      flecks(52, '#75452928', '#fff6bc80');
      if (kind === 'plain') {
        const shift = between(-8, 10);
        local(0, shift, 1, () => {
          paint('M-42-5C-15-10-12-26 18-13C1-18-1-6-42 1', '#fff5a435');
          paint('M-14 8C13 11 22-11 48-5L44 0C18-5 34 13-14 8', '#81472311');
          line('M-14 8C13 11 22-11 48-5M-28-8L-15-12', '#fff8b784', .9);
        });
        const n = green ? 5 : 3, angle = rand() * tau;
        for (let i = 0; i < n; i++) {
          const a = angle + i * tau / n, x = Math.cos(a) * between(16, 29), y = Math.sin(a) * between(15, 28);
          if (i === 0 || rand() < .23) {
            pebble(x, y, between(.45, 1.15), green);
            pebble(x + 5, y + 2, .42, green);
          } else {
            tuft(x, y, between(.55, 1.1), green, green && i % 2 ? '#fff5be' : null);
            tuft(x - 4, y + 2, .54, green);
          }
        }
      }
      c.restore();
      line('M-38 17V-22L0-44L38-22', '#fffce67d', 1.8);
      line('M-38 18.7L0 40.7L38 18.7', '#fff1bc80', 1.1);
      line(rim, '#4c392855', .8);
    }

    function cottage() {
      // 赤い葉の屋根に、真鍮の取手と丸窓の小さな家。
      paint('M-5 13C-12 25 10 26-6 36L2 39L7 35C18 26 2 25 3 14', '#fce19a');
      line('M1 19L5 20M6 25L10 26M6 30L8 31', '#d3976e', 1.5);
      bush(-22, 5, 1.65);
      bush(20, 3, 1.8);
      oval(3, 13, 28, 7.4, '#31533a75');
      line('M11-27Q20-31 13-34T19-41Q23-40 25-44', '#ffffedb8', 3.8);
      paint('M8-15L9-29L16-30V-13', '#a26546', '#793b30', 1);
      paint('M9-21V-29L13-30V-20', '#ffca89');
      line('M8-29L17-30', '#773c34', 3);
      paint('M-19-6V12Q0 21 18 11V-11L0-28Z',
        grad(-10, 13, 9, -6, '#fff3b3', '#f8d684', '#c27f54'), '#80422d', 1.4);
      paint('M7-10L6 15L18 11L18-12M-19-6V1L0-15L13 3L17-11L0-25', '#80372d6e');
      paint('M-25-4Q-12-15-3-36Q-1-39 1-37C6-25 11-11 26-7Q24-3 16-3Q7-4 0-19Q-10-5-21-3Z',
        grad(-10, -29, 9, -6, '#ffae50', '#f0532f', '#972c2c'), '#812f27', 1.5);
      paint('M-25-4Q-12-15-3-36L-2-24Q-11-10-25-4', '#ffcf65');
      line('M-25-4Q-13-4 0-23Q8-2 25-6', '#863329', 2);
      line('M-24-5Q-15-6 0-24Q6-8 18-6M-7-24L-3-25M7-16L12-18M13-11L17-12', '#ffb657', 1.2);
      paint('M-7 15V7C-7-3 4-3 4 7V15', grad(-7, 10, 3, 9, '#34897a', '#19504d'), '#7c412c', 1.4);
      line('M-4 6V14M0 5V13', '#7eb27d', .85);
      oval(1, 10, 1.2, 1.2, '#ffe888');
      for (const [x, y, r] of [[-13, 6, 3.2], [11, 6, 3.1], [-1, -9, 4]]) {
        oval(x, y, r, r, '#fff196', '#7b3d28', 1.5);
        line(`M${x - r} ${y}h${r * 2}M${x} ${y - r}v${r * 2}`, '#ac673b', 1);
      }
      bush(-21, 15, .99, true);
      bush(22, 14, .84, true);
      tuft(-13, 16, .8, true, '#ff7445');
      tuft(-22, 21, .92, true, '#ff7445');
      tuft(16, 18, .97, true, '#fff7c3');
      tuft(8, 21, .48, true);
    }

    function oasis() {
      bush(-17, -7, 1.24);
      bush(-8, -11, 1.6, true);
      bush(15, -6, 1.5);
      const pond = 'M-21-5C-16-13-4-9 2-11C14-15 19-7 17-3C16 0 30 1 28 9C26 15 13 12 10 16C0 26-8 18-17 19C-30 20-34 10-27 6Q-20 2-21-5Z';
      line(pond, '#fff4ad', 5);
      paint(pond, vertical(-10, 20, '#085778', '#029bc0', '#44e8df'), '#77a475', 1.6);
      line('M-27 12Q-19 22-5 16M10 9Q22 11 25 8M-18 7H-11M1 13H7', '#c7fff7', 1.45);
      line('M-19-3Q-3-5 14-2M-11 2C-22 7 15 8 10 3M-24 10H-19', '#61f3ec', .9);
      for (const [x, y, s] of [[-6, -6, 2.7], [-11, -4, 1.9], [6, -4, 2.1], [17, 0, 1], [22, 13, .8], [-18, -1, 1]]) {
        pebble(x, y, s, true);
      }
      paint('M-7-14Q-3-18 2-14C-1-10 3-2 5 2Q0 4-9 2Q-3-7-7-14',
        grad(-6, 0, 3, 0, '#e4fffa', '#53dede', '#f6ffeb'));
      line('M-7-14Q-4-17 1-15M-3-10Q-1-3-4 0M-11 2Q-7 0-6 3Q-2-1 0 2Q4-1 7 2', '#f6fff4', 1.7);
      tuft(-24, 6, 1.6, true);
      tuft(19, 17, 1.35, true, '#fff7c3');
      tuft(-17, 23, .79, true, '#ffe4ac');
      oval(15, 5, 3.7, 1.35, '#68bc5c');
      oval(11, 6, 2.2, 1.1, '#b9ed54');
      oval(14.5, 3, 1.8, 1.9, '#ffecf8');
      sparkle(-14, 11, 2);
      sparkle(5, 8, 2.4);
    }

    // 遺構は共通の面取りと石材色。門は青い石、源泉は白い石と金の縁飾り。
    function step(x, y, w, h, ivory = false) {
      const base = ivory ? '#926044' : '#5f4a48';
      local(x, y, w, () => {
        paint('M-1 0V1L0 2L1 1V0Z', grad(-.7, 0, .5, 0, ivory ? '#ebb171' : '#b08051', base));
        paint('M-1 0L0-1L1 0L0 1Z', ivory ? '#fff1b8' : '#f1c87a');
      }, 0, h);
    }
    function pillar(x, y, s, tall, broken) {
      local(x, y, s, () => {
        step(0, -2, 7, 1.8);
        const top = broken ? 'L-6-20L-2-21L1-26L6-24' : 'L-5-28L0-35L5-28';
        paint('M-6-3' + top + 'L6-3L0-1Z', grad(-5, 0, 5, 3, '#ffe398', '#c58954'), '#6e4335', 1);
        paint(broken ? 'M0-1L1-24L6-24V-3Z' : 'M0-1V-26L5-28L6-3Z', '#75443cbd');
        if (!broken) {
          paint('M-5-21V-28L0-35L5-28L0-26L-3-27Z', '#ffefb1');
          line('M-5-27L0-25L5-27M-5-24L0-22L5-24', '#865039', 1.4);
          line('M0-30V-33M-5-25L0-23L5-25', '#fff3a6', 1.1);
        } else paint('M-5-20L-2-21L1-26L6-24L4-22L1-23L-2-19', '#ffe094');
        line('M-5-15L-2-12L-3-10L0-8L2-8M3-19V-12M-6-6L0-4L6-6', '#673d366c', 1.1);
        line('M-3-17V-13M-5-7L0-5', '#ffe89e', .9);
      }, 0, tall);
    }
    function monument() {
      oval(3, 10, 29, 7.7, '#693b385a');
      step(-.5, 10, 26, 6);
      step(-.5, 6, 20, 5);
      pillar(-17, 6, .77, .84, true);
      pillar(17, 7, .92, .71, true);
      pillar(0, 6, 1.74, 1.35, false);
      paint('M0-25L7-13L0 0L-7-13Z', '#523737', '#ffe590', 1.6);
      paint('M0-21L4.5-13L0-4.5L-4.5-13Z', green ? '#53f3cd' : '#f07b32');
      paint('M0-21V-4.5L4.5-13Z', green ? '#109c96' : '#b53f26');
      paint('M0-21L-4.5-13L0-14Z', '#fff993');
      line('M-6 10L0 12L6 10M-6 13L0 15L6 13M-6 16L0 18L6 16', '#6a483a', 1.6);
      pebble(-23, 11, .86, false);
      if (green) {
        bush(-17, 13, 1, true);
        bush(19, 11, 1.1);
        oval(0, -13, 25, 25, halo(0, -13, 25, '#ffffadaa', '#ffea5000'));
        sparkle(0, -13, 4.2);
        sparkle(-12, -25, 1.9);
        sparkle(14, -2, 2);
      }
      tuft(-11, 20, .8, green);
      tuft(14, 17, 1.24, green);
      tuft(18, 18, .8, green);
    }
    function starGate() {
      oval(3, 11, 30, 6.9, '#3b2b6044');
      step(0, 9, 25, 5);
      step(0, 5, 21, 4.7);
      const arc = 'M-20 9L-20-11Q-20-28 0-43Q20-28 20-11V9L12 11L11-9Q10-24 0-30Q-10-24-11-9L-12 11Z';
      paint('M-13 8V-17L0-33L13-17V8Q0 14-13 8',
        vertical(-30, 10, ...(green ? ['#057a91', '#5ff2db', '#ffffb8'] : ['#221943', '#443483', '#8072b0'])));
      paint(arc, grad(-17, -27, 10, 11, '#a3bdd6', '#61649d', '#393c72'), '#3f2e62', 1.6);
      line('M-19 8V-10Q-19-28 0-42L4-39M12 9V-9Q12-23 0-31', '#f9edaf', 1.7);
      line('M-16 8V-11Q-16-26 0-37Q16-26 16-11V8', '#e6b961', 1);
      for (const side of [-1, 1]) {
        local(0, 0, side, () => {
          line('M10-22L17-25M11-14L20-17M12-10L20-11M12-8L20-9M12 5L20 3', '#4f3865', 1.6);
          line('M11-12L20-14M12-9L20-10M12 4L20 2', '#ffd469', 1.4);
          paint('M11 7L21 5L23 10L11 12L9 10Z', '#585694', '#3e335e', 1.1);
          paint('M11 7L21 5L16 8L9 10Z', '#aab9e7');
        }, 0, 1);
      }
      paint('M-6-40L0-48L6-40L3-32L0-30L-3-32Z', '#f6be54', '#68405b', 1.2);
      paint('M0-45L3-39L0-35L-3-39Z', '#fff5bb');
      for (let i = 0; i < 16; i++) oval(between(-9, 9), between(-20, 8), .58, .58, '#fff8c0');
      if (!green) {
        paint('M0-22L2-14L10-12L2-9L0-1L-2-9L-10-12L-2-14Z', '#ffce56', '#fff5bc', .6);
        paint('M0-22L0-1L-2-9L-10-12L-2-14Z', '#fff7ca');
        sparkle(6, -19, 1.5);
      } else {
        bush(-23, 11, .9, true);
        bush(21, 12, .8);
        line('M-9 7L-7-9M-5 5V-3M6 6V-10', '#efffd3', 1);
        sparkle(0, -9, 4.2);
        sparkle(-21, -16, 1.6);
        sparkle(5, 9, 2.1);
      }
      tuft(-16, 17, .84, green);
      tuft(14, 19, .92, green);
    }
    function sanctuary() {
      oval(1, 10, 32, 11, '#79434c63');
      oval(0, -25, 29, 29, halo(0, -25, 29, '#fffed4', '#ffe87153', '#ffe09e00'));
      line('M-20-21A20 20 0 1 1 20-21', '#c67d37', 3.3);
      line('M-20-21A20 20 0 1 1 20-21', '#fff598', 1.8);
      step(0, 9, 31, 7.5, true);
      for (const side of [-1, 1]) {
        local(0, 0, side, () => {
          paint('M16 1L18-20L22-31L26-21L27 4Z', '#fff1c6', '#98553a', 1.1);
          paint('M21 2L22-17L26-21L27 4Z', '#ae7553');
          paint('M18-20L22-31L26-21L22-17Z', '#f7be4f');
          line('M18-17L22-14L26-17M18-14L22-11L26-14', '#a9753b', 1.3);
        }, 0, 1);
      }
      oval(0, 10, 26, 8.5, '#e4a550', '#9a5d43', 1.4);
      oval(0, 7, 26, 8.5, green ? '#50d6d9' : '#ad7852', '#fff7ce', 3);
      paint('M-10 6Q-3 2-6-13L6-13Q3 2 10 6Q0 11-10 6', grad(-7, 4, 6, 4, '#ffe480', '#fff8bd', '#bd7340'), '#935632', 1);
      // 源泉の杯は、つぼみのような三弁の器。
      paint('M0-8C-12-7-15-17-16-24Q-9-24-6-18Q-5-28 0-34Q5-28 6-18Q9-24 16-24Q15-7 0-8Z',
        grad(-9, -21, 7, -10, '#fff9c4', '#ebb342', '#a86336'), '#a9652f', 1.35);
      line('M-16-24Q-4-21 0-9Q5-22 16-24M-5-19Q-4-27 0-33', '#fff6b5', 1.8);
      line('M-9-10Q0-6 9-10', '#ffe799', 2.2);
      if (green) {
        for (const side of [-1, 1]) {
          local(0, 0, side, () => {
            paint('M0-25Q8-45 11-27Q8-38 4-22Z', '#30c4d1', '#edffff', 1);
            paint('M11-15C19-13 9-1 24 6Q17 9 10 6C15-6 7-4 11-15',
              vertical(-16, 6, '#70e5e0', '#fff', '#66f1f1'), '#fffeda', .8);
            sparkle(20, 4, 2.7);
            bush(23, 13, .86);
          }, 0, 1);
        }
        line('M-2-23Q-5-42 1-46L3-24', '#c9ffff', 3.2);
        sparkle(1, -41, 6);
        sparkle(-8, -14, 3);
      } else {
        line('M4-23L2-19L5-17L3-13M-14 1L-9 3L-14 5L-10 10M10 17L5 20L6 22', '#a45135', 1.2);
        tuft(-24, 16, .81);
        tuft(22, 16, .97);
      }
    }

    function cavern() {
      oval(3, 11, 31, 8, '#2423445e');
      paint('M-30 6L-25-7L-23-18L-9-26L-4-35L6-33L17-22L21-21L29 3L25 8L-19 11Z',
        grad(-13, -26, 2, 8, '#a6bdb4', '#6b848b', '#34425a'), '#384354', 1.35);
      paint('M-30 6L-25-7L-23-18L-9-26L-4-35L6-33L-1-31L-5-20L-18-13L-22-3Z', '#d1d4bd');
      paint('M-23-18L-20-15L-22-3L-25-7M-1-31L10-19L18-12L13-25L10-28L6-33M17-22L21-21L29 3L21-2Z', '#31456384');
      paint('M-17 11L-16-5L-7-16L1-20L13-12L17-3L18 11Q0 15-17 11Z',
        vertical(-14, 10, green ? '#104562' : '#100d2e', green ? '#f8f2a4' : '#342055'), '#19223c', 1.35);
      paint('M-17 11L-20-2L-13-13L-4-22L7-21L16-14L20 0L17 9L13-4L7-12L-1-15L-9-9L-13 0Z',
        grad(-15, -13, 17, 4, '#859ca5', '#435873', '#627687'), '#35445d', 1.1);
      paint('M-17-7L-4-22L7-21L1-17L-7-16Z', '#afc7bb');
      line('M-21-3L-16-9M-9-17L-5-13M7-21L4-15M12-7L17-9', '#334563', 1.2);
      if (green) {
        line('M0 8L6 3M3 8L7 5', '#fdefae', 1.4);
        bush(20, 11, 1.4);
        bush(-19, 10, 1.14);
        line('M-14-20Q-16-9-9-12M-15-19L-18-12L-20-3', '#608143', 2);
        sparkle(-4, 2, 3);
      } else {
        paint('M-6-11L-3-4L-2-14L1-15L4-9L7-12L2-16L-2-16Z', '#2b3554');
        for (const x of [-5, -1]) oval(x, 3, 1, 1.3, '#ffcf7c');
      }
      pebble(-20, 12, 1.6, true);
      pebble(-13, 14, .78, true);
      pebble(21, 13, 1.23, true);
      tuft(14, 14, 1.16, green);
      tuft(-24, 17, .82, green);
    }

    function mesa() {
      oval(3, 10, 30, 7, '#7f3c3964');
      paint('M-27 0L-22-19L-9-26L6-18L9 5L-10 11Z', '#b86544', '#8b4536', 1.1);
      paint('M-27 0L-22-19L-9-26L-10 11Z', '#e49354');
      paint('M-24-18L-11-25L6-22L-7-15Z', '#ffe39a');
      paint('M-16 9L-13-10L-8-14L-9-29L3-37L20-32L22-21L19-18L24-13L25-2L30 5L7 17Z',
        grad(-10, 0, 25, 0, '#ffb769', '#d47548', '#84443c'), '#874432', 1.45);
      paint('M6-24L19-31L22-21L19-18L24-13L25-2L30 5L7 17L4 8L7-9L4-16Z', '#8d453e');
      paint('M-9-29L3-37L20-32L6-24Z', green ? '#bbd948' : '#ffe097');
      line('M-9-29L6-24L20-32M-8-16L4-12L21-19M-12-8L7-1L24-9', green ? '#ffe59d' : '#ffce7b', 1.9);
      paint('M-8-26L6-21L21-28L21-26L6-18L-9-23M-8-16L4-12L21-19L23-16L6-8L-13-11M-15-3L6 3L26-5L27-3L6 8L-15 .5', '#82332775');
      line('M-9-21L-7-23L-8-25M-5 0L-1 2L-3 9M18-16L15-12L16-10M15 4L16 10', '#733a3499', 1.15);
      pebble(-19, 12, 1.26);
      pebble(23, 12, .88);
      if (green) {
        bush(-18, 2, 1.15);
        bush(19, 11, 1.27);
        line('M2-27L-4 14M-6-28L-12 11', '#664a31', 1.7);
        line('M-8-22L3-20M-9-16L2-14M-10-10L1-8M-11-4L0-2M-12 2L-1 4M-13 8L-2 10', '#ffeea2', 2);
        tuft(8, -30, .99, true);
      } else {
        tuft(2, -31, .6);
        tuft(-22, 9, 1.12);
      }
      tuft(13, 18, 1.14, green);
      tuft(-11, 19, .82, green);
    }
    function divide() {
      c.save();
      c.clip(soil);
      paint('M1-37L21-33L12-18L19-8L4 4L10 13L-12 38L-28 29L-13 15L-17 4L-3-9L-7-18Z',
        vertical(-18, 25, '#49879d', '#2b4262', '#5b8094'), '#34647b', 1.2);
      paint('M-3-9L-7-18L1-37L-2-16L1-9L-10 5L-8 13L-13 23L-20 31L-28 29L-13 15L-17 4Z', '#456079');
      paint('M-3-9L1-9L-10 5L-8 13L-13 15L-17 4Z', '#457e8a');
      line('M1-37L-7-18L-3-9L-17 4L-13 15L-28 29M21-33L12-18L19-8L4 4L10 13L-12 38',
        green ? '#f8ec8a' : '#e0fff6', 2.4);
      line('M-6-17L-1-12M-14 7L-12 11M-10 13L-13 19', '#6c99a1', 2);
      c.restore();
      if (green) {
        line('M-22-2Q0 11 16 6M-24 7Q0 21 16 15', '#704536', 2.2);
        for (let i = 0; i < 8; i++) {
          local(-19 + i * 4.5, 4 + i * 1.9 - i * i * .125, 1, () =>
            paint('M-2-7H2V7H-2Z', i % 2 ? '#ffdc72' : '#ffd891', '#965630', 1.05), .4 - i * .05);
        }
        line('M-20-10Q-8 2 15-2M-23 2Q-6 14 16 11M-20-10V-1M15-2V4M-23 2V9M16 11V17', '#8f5930', 1.7);
        bush(23, 4, .99);
        sparkle(4, -13, 2);
      } else {
        const wind = 'M-28-11C-12-7 25-10 12-21Q7-24 6-18M-25-6C-7-4 8-2 25-13M-10 0C5 3 22-1 17 6Q14 9 12 5';
        line(wind, '#36778c6e', 4.1);
        line(wind, '#f6ffff', 2.35);
        line('M-24-17L-15-14M-29-2L-17-.4M3 15L18 17M20 5Q23 3 20 0', '#d4ffff', 1.49);
        oval(22, -7, 3.7, 1.3, '#ffefaa', null, 1, -.42);
        oval(-10, -17, 2.8, 1.4, '#ffe199', null, 1, .5);
      }
      pebble(20, 10, .91, true);
      tuft(-24, 11, 1.05, green);
      tuft(15, 20, .8, green);
    }

    function dunes() {
      c.save();
      c.clip(soil);
      const sunY = -20;
      oval(-5, sunY, 22, 22, halo(-5, sunY, 22, '#fffad2', '#ffcb4f', '#ffd06300'));
      oval(-5, sunY, 9.3, 9.3, vertical(-29, -10, '#fffce3', '#ffea7d'));
      if (!green) {
        line('M-23-15C-21-18-26-19-22-23M12-14C14-18 10-19 14-24M18-11C24-17 15-20 21-23', '#fffb9f', 1.4);
      }
      paint('M-39-1Q-25-10-13-12Q0-14 20-3V20H-39Z', vertical(-14, 6, '#ffc345', '#f5792c'));
      paint('M-12-12Q1-13 20-3L28 2L-8 10Q-17-6-12-12', '#d75f2f');
      line('M-37-2Q-24-11-12-12Q0-13 17-5', '#ffeb70', 1.1);
      paint('M-38 17Q-20 9 3-3Q19-14 39-5V21L0 37Z',
        grad(-17, 20, 4, -7, '#de5630', '#fe9131', '#ffc24b'));
      paint('M-1 1Q21-15 39-5V10Q21 24-1 27C25 3 34-17-1 1', '#d4572a');
      line('M-30 13Q-9 6 8-5Q22-14 39-5', '#fff393', 1.3);
      paint('M-39 5Q-13-1 7 11Q29 24 39 17V30L0 46L-39 26Z',
        vertical(5, 33, ...(green ? ['#cbdd4d', '#65aa51'] : ['#ffa43b', '#d75336'])));
      line('M-39 5Q-13-1 7 11Q29 24 39 17M-6 11L8 17M3 12L9 15', '#ffde70', 1.1);
      flecks(42, '#7f3a2a28', '#fff394');
      c.restore();
      if (green) {
        oval(1, 5, 16, 4.2, '#33d3db', '#e3fba2', 1.5);
        bush(7, 0, .87);
        bush(-5, 1, .6, true);
        sparkle(-3, 5, 2);
      }
      function cactus() {
        const plant = 'M-2 2V-7Q-8-7-8-12V-15C-8-18-5-18-5-15Q-5-10-2-11V-19C-2-23 3-23 3-19V-13Q6-13 6-17C6-20 9-20 9-17Q9-10 3-10V2Z';
        oval(3, 2, 6, 1.25, '#99432f70');
        paint(plant, grad(-4, 0, 3, 1, '#a7cb63', '#599c5b', '#286659'), '#78412f', .96);
        line('M-.6-20V-1M-7-15V-12M7-17V-15', '#edf39b', .85);
        if (green) {
          oval(1.2, -21.5, 3.2, 2.9, '#ff776f');
          oval(.3, -22.4, 1.7, 1.4, '#fff08c');
        }
      }
      local(-18, 16, 1.1, cactus);
      local(21, 11, .74, cactus);
      pebble(-10, 17, .86, false);
      pebble(12, 20, .62, false);
    }
    function thicket() {
      oval(2, 12, 30, 8, '#41533783');
      function vine(d, back = false) {
        line(d, '#462939', 6);
        line(d, back ? '#5e3b41' : '#874348', 4.3);
        local(-.9, -1, 1, () => line(d, back ? '#a76855' : '#cd7658', 1.35));
      }
      function thorn(x, y, angle) {
        local(x, y, .98, () => {
          paint('M-3 0Q0-2 0-8L4 0Z', '#e74948', '#772631', .8);
          paint('M-3 0L0-7V0Z', '#ffac60');
        }, angle);
      }
      function rose(x, y, s) {
        local(x, y, s, () => {
          paint('M0 1Q-10 0-10-8Q-5-8 0 1Q4-7 11-8Q11-1 0 1', '#288f55');
          paint('M-6 1Q-9-2-5-4Q-5-9 0-7Q4-9 5-5Q10-2 6 2Q5 7 1 5Q-5 8-6 1',
            grad(0, -8, 3, 5, '#ffdfaa', '#ff7362', '#d22f51'), '#ad3845', 1.1);
          line('M-4-2Q0-6 3-3Q6 0 1 2Q-2 3-2-1L1-1', '#fff1a7', 1.1);
        });
      }
      bush(-15, -3, 1.3);
      bush(0, -11, 1.75, true);
      bush(14, -4, 1.5);
      if (green) {
        bush(-18, 6, 1.44, true);
        bush(11, 8, 1.45, true);
        line('M-24 9Q-22-6-10-1T1-17Q17-4 20 11', '#348a43', 2.8);
        rose(0, -17, 1.25);
        rose(14, -7, 1.15);
        rose(-17, -4, .92);
        rose(-8, -2, .6);
        rose(21, 4, .55);
        sparkle(7, -8, 2.5);
      } else {
        vine('M-17 13C-30-14-12-28 2-17C20-5-13-5 0 13', true);
        vine('M11 14C7-4 29-9 17-20Q10-26 4-17', true);
        vine('M-23 10C-9 12-13-14 3-11C21-9 6 20 24 6');
        vine('M16 13C-5 22 8-13-13-7Q-25-5-24-16');
        for (const [x, y, a] of [[-11, -19, -.26], [5, -18, -.46], [19, -19, .98],
          [-21, -7, -1.9], [21, -9, 1.7], [-10, 0, 2], [1, -10, -.4], [12, -6, 1], [6, 10, 2.2],
          [13, 5, -1.08], [-3, -3, .6], [-15, 6, -.8], [21, 9, 2]]) thorn(x, y, a);
      }
      bush(-24, 13, .8);
      bush(21, 15, 1);
      tuft(-16, 17, 1.31, true, green ? '#fff6c6' : null);
      tuft(9, 19, 1.02, true);
      tuft(14, 18, .78, true);
    }
    function mushrooms() {
      oval(1, 13, 29, 7, '#4d236963');
      function cap(color) {
        paint('M-7 1Q0-8-6-18L4-19Q2-6 7 0Q1 3-7 1',
          grad(-5, -2, 6, -4, '#ffffea', '#eed4f1', '#9c6ea2'), '#733c79', 1.2);
        line('M-4-15L0-12L5-15M-4-3L-3-8', '#ac67b1', 1);
        oval(-1, -19, 16, 5.4, '#f3abc5', '#713472', 1.5);
        line('M-14-17L-5-18M-9-15L-4-17M8-15L3-17M12-16L4-18', '#9c4994', 1.2);
        paint('M-17-18Q-20-22-12-28C-6-32-6-39 1-37C7-36 7-31 11-28Q18-22 15-18Q-3-23-17-18',
          grad(-7, -35, 7, -17, '#ffe0fe', color, '#633b9f'), '#653069', 1.4);
        line('M-16-19Q0-23 15-19M-12-27Q-6-33-2-35', '#ffdab6', 1.6);
        oval(-6, -27, 2.7, 2.1, '#fff0d2', null, 1, -.59);
        oval(4, -30, 2, 2.3, '#fff6fa', null, 1, -.3);
        oval(8, -24, 2.6, 1.6, '#ffdba9', null, 1, .36);
        oval(-1, -24, 1.35, 1.24, '#ffeedb');
      }
      if (green) {
        bush(8, 3, 1.56);
        bush(-13, 8, 1.21, true);
        local(-4, 7, .74, () => cap('#fa90a9'), -.18);
        local(14, 11, .48, () => cap('#efa3ba'), .21);
        tuft(-14, 16, 1, true, '#fff6d6');
      } else {
        local(1, 9, 1.18, () => cap('#9f51de'), -.1);
        local(-14, 15, .68, () => cap('#e06ace'), -.38);
        local(13, 16, .81, () => cap('#c85cce'), .36);
        for (const side of [-1, 1]) {
          sparkle(19 * side, -16 + side * 3, 2);
          sparkle(26 * side, -7, 1.45);
          sparkle(8 * side, 3, 1.2);
        }
      }
      tuft(6, 19, .8, green);
      tuft(19, 18, 1.03, green);
      tuft(-21, 15, 1.12, green);
    }

    if (kind === 'fog') cloudSea();
    else {
      ground();
      if (kind === 'home') cottage();
      if (kind === 'well') oasis();
      if (kind === 'ruin') monument();
      if (kind === 'arch') starGate();
      if (kind === 'spring') sanctuary();
      if (kind === 0) cavern();
      if (kind === 1) mesa();
      if (kind === 2) divide();
      if (kind === 3) dunes();
      if (kind === 4) thicket();
      if (kind === 5) mushrooms();
    }
    c.restore();
  }
  window.Tiles = { draw };
})();
