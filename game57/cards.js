// 狐火夜行の絵札。64×92 の原画を初回に一度だけ描き、以降は同じ版を使う。
(() => {
  'use strict';
  const plates = [];
  const ink = '15162c', cream = 'fff0c6', white = 'fffbe1';
  const brass = 'bf7939', gold = 'ffca60', red = 'db3733', vermilion = 'ff6231';
  const teal = '105969', blue = '163659', green = '57a490';

  function paint(rank) {
    const card = document.createElement('canvas');
    card.width = 64;
    card.height = 92;
    const g = card.getContext('2d');
    const round = Math.round;
    function rect(c, x, y, w = 1, h = 1) {
      g.fillStyle = '#' + c;
      g.fillRect(round(x), round(y), w, h);
    }
    function oval(c, x, y, a, b = a) {
      for (let i = -b; i <= b; i++) {
        const w = round(a * Math.sqrt(1 - i * i / ((b + .25) ** 2)));
        rect(c, x - w, y + i, 2 * w + 1);
      }
    }
    function line(c, ...v) {
      for (let j = 2; j < v.length; j += 2) {
        const x = v[j - 2], y = v[j - 1], dx = v[j] - x, dy = v[j + 1] - y;
        const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
        for (let i = 0; i <= n; i++) rect(c, x + i * dx / n, y + i * dy / n);
      }
    }
    // 斜辺の縁取りと塗りの間に半透明の隙間ができないよう、走査線で塗る。
    function poly(c, ...v) {
      const ys = v.filter((_, i) => i % 2);
      for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
        const edges = [];
        for (let i = 0, j = v.length - 2; i < v.length; j = i, i += 2) {
          const a = v[i + 1], b = v[j + 1];
          if ((a > y) !== (b > y)) edges.push(round(v[i] + (v[j] - v[i]) * (y - a) / (b - a)));
        }
        edges.sort((a, b) => a - b);
        for (let i = 0; i < edges.length; i += 2) rect(c, edges[i], y, edges[i + 1] - edges[i] + 1);
      }
      line(c, ...v, v[0], v[1]);
    }
    function frame(i, d, c) {
      const x = 63 - i, y = 91 - i;
      poly(c, i, i + d, i + d, i, x - d, i, x, i + d, x, y - d, x - d, y, i + d, y, i, y - d);
    }
    function bands(...stops) {
      for (const [y, c] of stops) rect(c, 0, y, 64, 92 - y);
    }
    function spark(c, x, y) {
      rect(c, x - 1, y, 3);
      rect(c, x, y - 2, 1, 5);
    }
    function cloud(c, x, y) {
      rect(c, x - 10, y, 24);
      rect(c, x - 4, y - 2, 12, 2);
      rect(c, x, y - 3, 5);
      rect(c, x + 4, y + 2, 14);
      rect(c, x - 7, y + 2, 6);
    }
    function stars(c) {
      for (const [x, y] of [[32, 10], [10, 37], [54, 28], [25, 33], [43, 19]]) spark(c, x, y);
      for (let i = 0; i < 22; i++) rect(c, 5 + i * 47 % 54, 6 + (i * i * 23 + i * 7) % 38);
    }
    function pine(c, x, y, s) {
      rect(c, x - 1, y, 2, 8 * s);
      for (let i = 1; i < 5; i++) {
        const a = y + (i - 1) * s, d = round((i + 1) * s / 2);
        poly(c, x, a, x - d, a + 3 * s, x + d, a + 3 * s);
      }
    }
    function eye(x, y) {
      oval(ink, x, y, 2);
      rect(white, x - 1, y - 1, 2);
      rect(brass, x + 1, y + 1);
    }

    function blossom(x, y, r) {
      for (let i = 0; i < 5; i++) {
        const a = (i * .4 - .5) * Math.PI;
        const u = round(Math.cos(a) * r), v = round(Math.sin(a) * r);
        oval('9c344f', x + u, y + v, r);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i * .4 - .5) * Math.PI;
        const u = round(Math.cos(a) * r), v = round(Math.sin(a) * r);
        oval('fa969a', x + u, y + v, r - 1);
        oval('ffd0ba', x + u, y + v - 1, r - 2);
        rect('fff7cf', x + u - 1, y + v - r + 1, 2);
        line('ed5e7a', x, y, x + u, y + v);
        rect('c64f69', x + 2 * u, y + 2 * v);
      }
      oval('aa3651', x, y, 2);
      rect(gold, x, y - 2, 2);
      rect(gold, x - 2, y);
      rect(gold, x + 2, y + 1);
      rect(cream, x, y + 1);
    }
    function sakura() {
      bands([0, '44999c'], [17, '61b8aa'], [26, '90d4b8'], [42, 'b6dfb2'], [53, 'ffe5a9']);
      oval('ffcf7e', 43, 22, 12);
      oval(white, 43, 22, 11);
      cloud(cream, 29, 18);
      cloud(cream, 53, 31);
      cloud(white, 9, 37);
      poly(green, 0, 53, 13, 44, 25, 52, 37, 47, 61, 53, 61, 69, 0, 69);
      bands([64, teal], [82, blue]);
      for (let i = 0; i < 11; i++) pine(i % 2 ? teal : '237275', i * 6, 49 + i * 7 % 9, 3);
      for (let i = 0; i < 8; i++) pine(blue, i * 9, 61 + i * 7 % 10, 4);
      poly(ink, 63, 82, 42, 66, 35, 49, 16, 40, 4, 39, 18, 37, 36, 44, 48, 61, 63, 69);
      poly('713043', 61, 75, 44, 64, 38, 48, 48, 62, 59, 68);
      poly(ink, 46, 62, 46, 40, 54, 20, 49, 41, 51, 65);
      line(ink, 47, 43, 37, 35, 36, 24);
      poly(ink, 34, 46, 24, 57, 10, 60, 23, 55, 30, 44);
      for (const [x, y] of [[12, 34], [52, 22], [33, 31], [11, 58], [45, 48], [36, 58]]) {
        oval('b43458', x, y, 2, 3);
        rect('ffb2ae', x - 1, y - 2, 2, 3);
      }
      for (const [x, y, s] of [[48, 34, 4], [17, 41, 4], [31, 45, 6], [43, 55, 4], [54, 60, 5], [20, 62, 4]])
        blossom(x, y, s);
      for (const [x, y] of [[12, 72], [24, 81], [33, 69], [36, 14], [51, 79], [54, 11], [28, 25], [9, 49]]) {
        poly('ee7684', x - 2, y + 2, x, y - 1, x + 2, y - 1, x, y + 2);
        rect('ffd0ba', x, y - 1, 2);
        rect(cream, x - 1, y);
      }
    }

    function bubbles() {
      for (const [x, y, r] of [[30, 12, 2], [51, 15, 3], [37, 22, 1], [11, 33, 2], [26, 30, 2],
        [51, 38, 1], [33, 74, 2], [12, 70, 3], [45, 79, 1], [16, 26, 1], [8, 41, 1]]) {
        oval('7edbcc', x, y, r);
        oval('248899', x, y, r - 1);
        rect(white, x - r + 1, y - 1, 2);
      }
    }
    function goldfish() {
      bands([0, '66c9bd'], [22, '389fa8'], [38, '187581'], [54, teal], [67, blue]);
      for (let i = 0; i < 13; i++) {
        const x = (i * 7 + 21) % 59, y = i * 6 + 5;
        line(i % 2 ? green : '71c5b5', x, y, x + 3, y - 1, x + 7, y - 1, x + 11, y);
      }
      for (const [x, d, h] of [[6, 1, 40], [13, 1, 23], [55, -1, 30], [42, 1, 23], [21, -1, 16]]) {
        const y = 86 - h;
        poly('228d80', x, 86, x - 3 * d, y + 9, x, y + 4, x + 5 * d, y,
          x + d, y + 6, x + 2 * d, y + 16, x + 6 * d, 86);
        line(green, x, 85, x - d, y + 9, x + 4 * d, y + 1);
      }
      bubbles();
      const wine = '9c2636', honey = 'ff993f';
      // 三つ尾と、透けるような尾筋。
      poly(wine, 31, 43, 41, 39, 45, 30, 55, 20, 57, 34, 54, 43, 44, 49, 48, 49, 56, 54,
        57, 62, 52, 60, 54, 71, 47, 69, 42, 64, 37, 54, 31, 49);
      poly(vermilion, 34, 44, 44, 38, 46, 31, 55, 22, 55, 35, 53, 42, 41, 49, 50, 51, 55, 55,
        55, 60, 50, 58, 52, 69, 46, 67, 39, 55, 34, 49);
      poly(cream, 38, 44, 50, 37, 55, 22, 55, 35, 52, 41, 43, 46);
      poly(honey, 41, 45, 53, 36, 52, 40);
      line(gold, 39, 44, 47, 38, 51, 28);
      poly(cream, 41, 52, 52, 55, 55, 60, 50, 58, 52, 69, 47, 64);
      line(honey, 39, 51, 48, 59, 50, 66);
      poly(wine, 19, 38, 24, 32, 30, 28, 41, 26, 37, 32, 37, 39, 32, 41);
      poly(vermilion, 22, 37, 30, 29, 39, 27, 35, 32, 35, 39);
      line(gold, 26, 37, 30, 31, 36, 29);
      poly(wine, 16, 53, 28, 52, 21, 64, 14, 67, 17, 62);
      poly(vermilion, 18, 54, 26, 54, 20, 63, 16, 65, 19, 60);
      oval(wine, 24, 46, 15, 12);
      oval(cream, 24, 46, 14, 11);
      oval(vermilion, 24, 44, 13, 9);
      oval(red, 20, 45, 10, 9);
      poly(cream, 11, 48, 20, 49, 28, 53, 38, 46, 35, 52, 29, 56, 18, 55);
      line(honey, 14, 39, 21, 36, 28, 36, 32, 38);
      line(cream, 17, 39, 21, 37, 26, 37);
      line(wine, 22, 40, 24, 45, 22, 50, 19, 51);
      for (const [x, y] of [[24, 40], [29, 38], [30, 43], [26, 45], [34, 44]]) {
        line(gold, x, y, x + 2, y + 1, x + 1, y + 3);
      }
      poly(wine, 25, 49, 36, 48, 37, 54, 34, 59, 30, 55);
      poly(honey, 25, 49, 35, 49, 36, 54, 34, 57);
      line(cream, 26, 49, 34, 52, 35, 54);
      oval(wine, 16, 44, 4);
      oval(gold, 16, 44, 3);
      eye(16, 44);
      rect(wine, 8, 48, 6);
      rect(vermilion, 8, 47, 3);
      rect('ff9975', 9, 49, 3);
    }

    function butterfly() {
      bands([0, 'f99c69'], [16, 'ffb978'], [25, 'ffd490'], [36, cream], [56, 'e3d8a1']);
      oval(white, 41, 22, 13);
      cloud(white, 30, 19);
      cloud('ffe1ab', 54, 29);
      poly(green, 0, 53, 9, 51, 26, 57, 58, 46, 63, 73, 0, 78);
      bands([64, teal], [79, blue]);
      for (let i = 0; i < 20; i++) {
        const x = i * 17 % 60, y = 57 + i * 7 % 20;
        line(i % 2 ? '378085' : green, x - 6, 90, x, y + 5, x + 4, y);
        if (i % 2) {
          oval(i % 3 ? gold : 'ff8454', x + 3, y, 3, 2);
          rect(cream, x + 1, y - 1, 3);
          rect(brass, x + 3, y + 1, 2);
        }
      }
      for (const s of [-1, 1]) {
        const x = u => 32 + s * u;
        const wing = (c, ...v) => poly(c, ...v.map((u, i) => i % 2 ? u : x(u)));
        wing(ink, 0, 50, 12, 47, 20, 50, 19, 59, 15, 64, 16, 73, 14, 72, 11, 65, 7, 64, 3, 60);
        wing('225fc3', 2, 51, 16, 51, 15, 58, 10, 61, 6, 59);
        wing('38d0de', 3, 51, 13, 51, 10, 57, 6, 57);
        line(ink, x(2), 52, x(13), 61);
        oval(vermilion, x(15), 60, 1);
        rect(white, x(10), 62, 2);
        wing(ink, 1, 49, 6, 39, 14, 33, 22, 29, 26, 28, 26, 39, 23, 46, 18, 51, 7, 53, 2, 52);
        wing('1a58b4', 2, 49, 8, 39, 17, 33, 22, 32, 22, 40, 17, 48, 10, 50);
        wing('21a6dc', 3, 48, 12, 36, 19, 35, 17, 45, 10, 49);
        wing('62f5e2', 3, 47, 11, 37, 17, 36, 10, 46);
        line(ink, x(1), 49, x(14), 41, x(22), 33);
        line(ink, x(1), 51, x(14), 45, x(23), 42);
        line(ink, x(13), 41, x(20), 39);
        for (const [u, y] of [[24, 32], [24, 36], [23, 41], [21, 44], [18, 48], [12, 50]]) {
          rect('a5f8ee', x(u), y, 1, 2);
        }
        line(ink, 32, 44, x(2), 38, x(7), 33);
        rect(ink, x(7), 32, 2, 2);
      }
      oval(ink, 32, 52, 1, 9);
      oval(ink, 32, 44, 2);
      rect('75a4c4', 32, 46, 1, 4);
      rect('75a4c4', 32, 52, 1, 2);
    }

    function rabbit() {
      const lilac = 'a9a5c6', blush = 'f89a87', shade = 'e1d2c9';
      bands([0, '242453'], [24, '373369'], [35, '554477'], [46, '965076'], [53, 'e17c70'], [58, 'ffb772']);
      stars('ffd8a0');
      oval(gold, 45, 19, 10);
      oval(cream, 45, 18, 9);
      oval('242453', 40, 15, 10);
      cloud('85739c', 33, 30);
      cloud('d68c8c', 56, 39);
      poly('392759', 4, 54, 17, 57, 35, 66, 61, 50, 61, 72, 5, 75);
      poly(ink, 4, 59, 28, 64, 58, 58, 63, 90, 1, 90);
      function reed(x, y, s, c) {
        line(brass, x - 4 * s, 88, x, y, x + 5 * s, y - 8);
        poly(c, x, y, x + 2 * s, y - 9, x + 9 * s, y - 13, x + 4 * s, y - 6);
        line(cream, x + s, y - 4, x + 4 * s, y - 10, x + 8 * s, y - 13);
        rect(c, x + 4 * s, y - 5, 1, 2);
        rect(c, x + 7 * s, y - 9);
      }
      reed(6, 50, 1, brass);
      reed(10, 62, 1, 'eaae71');
      reed(56, 47, -1, 'eaae71');
      reed(51, 68, 1, brass);
      // 尾と後ろ足
      oval(lilac, 14, 69, 6);
      oval(cream, 13, 68, 5);
      oval(white, 13, 66, 4, 3);
      oval(lilac, 27, 66, 13, 12);
      oval(shade, 35, 59, 7, 13);
      oval(cream, 29, 66, 13, 11);
      oval(white, 35, 61, 6, 11);
      poly(white, 20, 59, 32, 49, 36, 60);
      oval(shade, 27, 68, 9, 8);
      oval(white, 26, 66, 8, 7);
      oval(shade, 33, 76, 9, 2);
      oval(white, 35, 75, 6, 1);
      rect(blush, 39, 76);
      poly(lilac, 37, 60, 44, 57, 46, 62, 39, 66, 35, 64);
      poly(cream, 37, 59, 43, 56, 46, 60, 44, 62, 42, 61, 38, 64, 35, 63);
      line(white, 37, 60, 43, 57, 45, 60);
      // 耳を後ろになびかせ、鼻先を上げる。
      poly(shade, 32, 44, 29, 28, 31, 18, 34, 18, 37, 23, 37, 38);
      poly(white, 32, 43, 31, 21, 33, 18, 36, 23, 36, 40);
      poly(blush, 34, 38, 32, 23, 33, 21, 35, 26, 35, 38);
      poly(lilac, 29, 46, 17, 38, 15, 32, 20, 31, 32, 37, 35, 44);
      poly(white, 29, 45, 17, 37, 16, 32, 20, 31, 32, 37, 35, 44);
      poly(blush, 31, 42, 19, 36, 18, 33, 22, 33, 31, 38);
      oval(shade, 36, 46, 10, 9);
      oval(white, 36, 45, 10, 8);
      oval(white, 44, 45, 4, 4);
      eye(40, 43);
      rect(blush, 34, 47, 4, 2);
      rect('ca6467', 47, 42, 2, 2);
      line('9c6172', 47, 44, 47, 46, 45, 47);
      rect(shade, 44, 47, 1, 2);
      for (let i = 0; i < 17; i++) {
        const x = 5 + i * 17 % 54, y = 76 + i * 3 % 9;
        line(i % 2 ? brass : '73445c', x + 4, 88, x, y);
        line(i % 3 ? '4f3c62' : gold, x, 87, x + 4, y - 1);
      }
      reed(56, 76, -1, gold);
      reed(7, 79, 1, brass);
      spark(cream, 49, 68);
    }
    function koi() {
      const gray = '88a4bf', steel = '47537c';
      bands([0, '258790'], [22, teal], [35, '114c69'], [52, blue], [69, ink]);
      bubbles();
      function wave(x, y, s) {
        const crest = (c, d, ...v) => poly(c, ...v.map((n, i) => i % 2 ? y + n + d : x + n * s));
        for (const [c, d] of [[cream, 0], ['8ed9d2', 2], ['4598ac', 4], ['196087', 6], [blue, 9]]) {
          crest(c, d, -10, 6, -4, 4, -1, -1, 3, -6, 9, -7, 13, -5, 14, 0, 11, 2, 12, -2,
            7, -2, 6, 1, 11, 6, 21, 7, 21, 13, -10, 14);
        }
      }
      wave(4, 49, 1);
      wave(58, 71, -1);
      wave(20, 75, 1);
      // 尾びれ
      poly(ink, 29, 58, 41, 63, 46, 60, 51, 51, 53, 61, 50, 66, 44, 69, 48, 75, 45, 83,
        43, 77, 36, 71, 30, 63);
      poly(gray, 30, 59, 41, 64, 47, 60, 50, 54, 51, 62, 47, 66, 40, 68, 46, 74, 45, 80, 43, 75, 34, 65);
      line(cream, 37, 65, 47, 62, 50, 56);
      line(white, 38, 65, 46, 64, 50, 60);
      line(cream, 37, 66, 44, 73, 45, 77);
      poly(vermilion, 29, 58, 41, 64, 39, 69, 35, 67, 26, 62);
      // 背びれと胸びれ
      poly(ink, 31, 28, 26, 27, 22, 30, 11, 32, 15, 39, 16, 50, 21, 54);
      poly(gray, 28, 29, 21, 31, 13, 33, 16, 37, 17, 49, 20, 50);
      line(white, 26, 30, 18, 34, 15, 34);
      line(steel, 24, 35, 17, 39, 17, 44);
      poly(ink, 37, 36, 48, 33, 54, 34, 54, 42, 49, 47, 42, 48);
      poly(gray, 39, 37, 49, 34, 53, 35, 52, 42, 44, 47);
      line(cream, 39, 37, 49, 35, 53, 36);
      line(cream, 41, 39, 50, 38, 52, 39);
      line(steel, 42, 42, 50, 42);
      poly(ink, 49, 14, 51, 21, 49, 30, 37, 43, 31, 49, 30, 55, 35, 63, 30, 65,
        19, 55, 17, 45, 20, 34, 26, 25, 34, 19, 44, 14);
      poly(gray, 48, 15, 50, 21, 48, 29, 36, 42, 30, 49, 29, 56, 34, 63, 30, 64, 20, 55,
        18, 45, 21, 34, 27, 25, 34, 20, 44, 15);
      poly(cream, 47, 15, 49, 23, 46, 28, 31, 42, 27, 52, 30, 62, 21, 54, 19, 44, 22, 34, 28, 25,
        35, 20, 44, 15);
      oval(red, 39, 23, 6, 5);
      oval(vermilion, 38, 23, 5, 4);
      oval(cream, 38, 25, 3, 3);
      eye(38, 25);
      line(steel, 31, 24, 32, 30, 37, 34, 41, 33);
      line(white, 31, 23, 36, 20, 43, 17);
      poly(blue, 22, 35, 28, 27, 31, 28, 30, 34, 27, 37);
      poly(vermilion, 30, 33, 34, 34, 39, 36, 29, 46, 27, 43, 26, 37);
      poly(red, 23, 37, 32, 41, 27, 49, 19, 47, 20, 40);
      oval(blue, 24, 51, 4, 3);
      oval(vermilion, 27, 57, 2, 3);
      for (const [x, y] of [[26, 31], [25, 35], [29, 36], [33, 35], [30, 40], [22, 39],
        [26, 42], [28, 46], [21, 45], [23, 49], [24, 53], [26, 57]]) {
        line(y % 3 ? gold : gray, x - 1, y, x - 1, y + 2, x + 1, y + 3, x + 3, y + 2);
      }
      line(cream, 47, 16, 49, 12, 46, 9, 43, 9, 42, 11);
      line(cream, 49, 19, 54, 20, 56, 23, 55, 27, 53, 28);
      line(red, 46, 14, 50, 18);
      line(cream, 46, 13, 48, 13, 51, 16, 51, 18);
      wave(7, 72, 1);
      wave(16, 85, -1);
      wave(50, 86, -1);
      for (const [x, y] of [[9, 53], [14, 60], [26, 66], [32, 68], [20, 75], [47, 50], [55, 62]]) {
        line(white, x, y, x + 1, y + 2);
      }
    }
    function crane() {
      const shadow = 'c5b6b1';
      bands([0, 'ffb462'], [15, 'ffcb7a'], [30, 'ffdc91'], [48, 'ffe7b1']);
      oval('df4a31', 41, 23, 13);
      oval(vermilion, 41, 21, 12, 11);
      cloud(cream, 54, 20);
      cloud(cream, 30, 14);
      cloud(white, 43, 39);
      cloud(gold, 8, 52);
      poly('547491', 0, 70, 11, 64, 20, 59, 28, 59, 45, 48, 61, 61, 65, 78, 0, 78);
      poly(cream, 32, 57, 44, 48, 47, 48, 56, 57, 48, 54, 50, 58, 45, 54, 41, 57, 42, 53);
      poly(blue, 4, 67, 17, 62, 31, 68, 47, 65, 63, 60, 63, 81, 4, 79);
      bands([73, 'e6945d'], [78, 'bf6050'], [83, '984453']);
      for (let i = 0; i < 15; i++) rect(i % 2 ? cream : gold, 18 + (i * 13 % 35), 73 + i * 7 % 14, 3 + i % 8);
      for (const [x, y, s] of [[5, 48, 5], [11, 60, 4], [17, 74, 3], [56, 60, 4], [51, 74, 2]]) pine(ink, x, y, s);
      // 脚と尾羽、奥の翼
      line(ink, 26, 48, 17, 60, 8, 67);
      line(ink, 26, 50, 19, 60, 10, 68);
      poly(ink, 18, 57, 24, 45, 29, 49, 25, 57, 26, 54, 21, 58, 23, 55);
      poly(ink, 29, 42, 28, 22, 32, 11, 33, 22, 35, 15, 35, 24, 38, 22, 37, 36, 40, 40, 36, 46);
      poly(shadow, 31, 42, 29, 24, 33, 28, 36, 26, 36, 37, 38, 41);
      // 白い翼の外側から風切羽を伸ばす。
      poly(ink, 33, 46, 23, 45, 16, 42, 9, 36, 16, 39, 11, 31, 18, 36, 17, 30, 22, 34,
        21, 28, 26, 33, 26, 21, 32, 34, 34, 42);
      line(blue, 14, 38, 21, 41);
      line(blue, 19, 34, 25, 39);
      poly(ink, 21, 52, 25, 44, 32, 40, 37, 39, 41, 32, 41, 26, 44, 23, 48, 23, 52, 26, 46, 29,
        45, 35, 41, 43, 37, 48, 30, 51);
      poly(white, 23, 51, 26, 44, 35, 40, 41, 35, 43, 28, 45, 24, 48, 24, 49, 26, 44, 28, 44, 35,
        40, 43, 35, 48, 30, 49);
      poly(white, 23, 39, 22, 35, 26, 37, 25, 31, 28, 34, 27, 26, 30, 32, 34, 42, 29, 44);
      line(shadow, 23, 39, 30, 43);
      line(shadow, 25, 36, 32, 41);
      line(shadow, 29, 35, 31, 38);
      line(shadow, 28, 48, 35, 47, 39, 43);
      line(ink, 47, 27, 45, 29, 44, 34);
      rect('b72729', 44, 23, 4, 2);
      rect(ink, 47, 25);
      line(ink, 49, 25, 56, 29, 49, 27);
      rect(gold, 50, 26, 2);
    }

    function deer() {
      const bark = '4b2231', wine = '862f33', amber = 'e56832', orange = 'ff9841';
      bands([0, 'f6b350'], [18, 'ffcc62'], [29, 'ffdc82'], [42, 'ffe19d'], [57, 'df7752']);
      oval(cream, 42, 26, 14);
      cloud('fff4c8', 51, 19);
      cloud('ffeca9', 10, 40);
      poly('d56139', 1, 49, 12, 45, 35, 58, 60, 39, 63, 70, 0, 70);
      for (const [x, y, s] of [[6, 36, 5], [15, 51, 5], [54, 29, 5], [50, 48, 4], [42, 54, 4]])
        pine(wine, x, y, s);
      bands([68, bark], [80, ink]);
      pine(ink, 5, 51, 5);
      pine(bark, 52, 47, 7);
      // 左奥の角、右手前の角
      poly(bark, 26, 39, 25, 28, 27, 20, 27, 10, 29, 14, 29, 18, 35, 13, 33, 17, 29, 21,
        27, 29, 32, 24, 30, 29, 28, 32, 29, 39);
      poly(bark, 30, 37, 35, 29, 35, 23, 38, 18, 37, 23, 37, 27, 42, 23, 44, 15, 42, 9, 46, 13,
        46, 19, 52, 12, 51, 16, 45, 23, 50, 23, 55, 20, 52, 24, 43, 25, 37, 32, 34, 40);
      line('be693c', 31, 36, 36, 30, 42, 24, 45, 20, 45, 15);
      line('be693c', 27, 36, 26, 29, 28, 21);
      // 耳と首、肩
      poly(ink, 18, 39, 15, 31, 24, 34, 28, 41);
      poly(amber, 19, 37, 17, 33, 23, 36, 25, 39);
      poly(ink, 21, 38, 30, 35, 33, 36, 45, 30, 43, 37, 36, 43, 47, 56, 62, 59,
        62, 90, 32, 90, 25, 74, 23, 55, 17, 54, 12, 55, 8, 50, 14, 47);
      poly(wine, 22, 38, 30, 36, 33, 37, 44, 31, 42, 37, 34, 42, 47, 57, 61, 60,
        61, 87, 32, 87, 26, 72, 24, 54, 19, 51, 13, 54, 9, 50, 15, 46);
      poly(amber, 21, 39, 30, 36, 38, 48, 46, 57, 59, 60, 59, 79, 41, 78, 33, 70, 27, 52,
        23, 49, 13, 52, 12, 49, 17, 46);
      poly(orange, 21, 39, 29, 36, 33, 40, 26, 39, 21, 42, 13, 49, 14, 47);
      poly(orange, 32, 42, 46, 57, 59, 60, 59, 64, 46, 60, 40, 56);
      poly(orange, 31, 38, 43, 32, 40, 37, 33, 41);
      poly(bark, 33, 39, 41, 34, 38, 38);
      line(cream, 34, 40, 39, 38, 41, 36);
      poly(cream, 11, 51, 18, 50, 24, 47, 24, 51, 18, 52, 14, 54);
      poly(cream, 24, 51, 27, 52, 30, 61, 34, 64, 31, 64, 35, 72, 32, 70, 35, 82, 27, 73, 24, 63);
      line('c4906a', 25, 54, 26, 64, 29, 70);
      line(ink, 10, 51, 14, 52, 17, 51);
      oval(ink, 10, 50, 2);
      rect(cream, 9, 49, 2);
      line(cream, 19, 42, 23, 40, 26, 40);
      eye(23, 43);
      line(ink, 24, 42, 27, 41);
      line('ac3932', 28, 48, 27, 52, 24, 52);
      for (const [x, y] of [[37, 54], [42, 58], [48, 60], [54, 61], [38, 60], [45, 63],
        [51, 65], [55, 67], [42, 67], [48, 69], [39, 64]]) {
        rect(cream, x, y, 3);
        rect(gold, x, y + 1, 2);
      }
      for (const [x, y, c] of [[10, 38, red], [49, 30, red], [11, 61, amber], [50, 50, gold],
        [21, 69, red], [6, 73, vermilion], [16, 76, gold], [39, 75, red], [32, 80, vermilion],
        [54, 75, gold], [48, 82, red], [24, 82, red], [9, 83, amber]]) {
        poly(c, x, y + 2, x - 4, y + 1, x - 2, y, x - 4, y - 3, x - 1, y - 2,
          x, y - 5, x + 1, y - 1, x + 4, y - 3, x + 2, y, x + 4, y + 1);
        rect(c === gold ? white : gold, x, y - 2, 1, 3);
        rect(bark, x, y + 2, 1, 2);
      }
    }
    function gate() {
      const wine = '7c2333', coral = 'ff794a', dusk = '59345c';
      bands([0, '2b2b59'], [12, '493667'], [23, '765076'], [35, 'bc5970'], [43, 'ef7669'], [53, 'ffab69']);
      stars('ffcf85');
      cloud('ad5877', 26, 22);
      cloud('eb8d6b', 55, 28);
      cloud('ffd787', 41, 49);
      oval(gold, 32, 56, 10);
      oval(cream, 32, 56, 9);
      poly(dusk, 0, 52, 6, 47, 19, 51, 27, 57, 34, 60, 44, 53, 63, 48, 63, 69, 0, 69);
      poly(blue, 0, 50, 9, 58, 24, 59, 31, 62, 44, 59, 50, 56, 64, 51, 64, 69, 0, 69);
      bands([63, 'd35b62'], [66, '904567'], [70, dusk], [76, blue], [84, ink]);
      for (let i = 0; i < 20; i++) {
        const y = 63 + 13 * i % 23;
        rect(i % 3 ? gold : white, 25 + (i * 7 % 12), y, 2 + i % 6);
        rect(i % 2 ? 'ea7362' : '876990', i * 29 % 55, y, 3 + i % 5);
      }
      for (const [x, y, s] of [[6, 34, 5], [10, 46, 3], [57, 32, 5], [53, 45, 3]]) pine(ink, x, y, s);
      for (const x of [15, 43]) {
        const d = x > 30 ? 2 : -2;
        poly(ink, x, 32, x + 6, 32, x + d + 6, 71, x + d, 71);
        poly(wine, x + 1, 34, x + 5, 34, x + d + 5, 66, x + 1 + d, 66);
        poly(red, x + 1, 36, x + 4, 36, x + d + 4, 65, x + 1 + d, 65);
        line(coral, x + 1, 36, x + d + 1, 65);
        rect(ink, x + d - 1, 67, 9, 5);
        rect(brass, x + d, 66, 7);
        rect(ink, x + d - 4, 72, 14);
        rect(red, x + d + 1, 74, 6);
        rect(wine, x + d + 3, 76, 5);
      }
      rect(ink, 8, 38, 48, 5);
      rect(red, 9, 38, 46, 4);
      rect(coral, 9, 38, 46);
      rect(wine, 10, 41, 44);
      poly(ink, 6, 25, 14, 28, 48, 28, 57, 25, 54, 32, 47, 35, 16, 35, 9, 32);
      line(brass, 6, 25, 14, 28, 49, 28, 57, 25);
      poly(wine, 10, 30, 19, 32, 45, 32, 54, 30, 51, 34, 44, 36, 19, 36, 13, 34);
      poly(vermilion, 10, 30, 18, 31, 46, 31, 54, 30, 51, 32, 44, 34, 19, 34, 13, 32);
      rect(brass, 28, 32, 8, 10);
      rect(ink, 29, 33, 6, 8);
      spark(gold, 32, 36);
      line(ink, 19, 45, 28, 48, 36, 48, 44, 45);
      line(brass, 19, 44, 28, 47, 36, 47, 44, 44);
      line(gold, 19, 43, 28, 46, 36, 46, 44, 43);
      for (const x of [23, 28, 35, 40]) {
        const y = x === 23 || x === 40 ? 46 : 48;
        line(wine, x + 1, y, x, y + 2, x + 2, y + 2, x + 1, y + 4);
        line(white, x, y, x - 1, y + 2, x + 1, y + 2, x, y + 4);
      }
      for (const x of [7, 56]) {
        rect(ink, x - 1, 68, 3, 20);
        rect(ink, x - 4, 66, 9, 8);
        rect(vermilion, x - 3, 67, 7, 5);
        rect(gold, x - 2, 67, 5, 5);
        rect(white, x - 1, 68, 3, 3);
        poly(ink, x - 6, 66, x - 2, 63, x, 60, x + 2, 63, x + 6, 66);
        line(brass, x - 4, 65, x, 62, x + 4, 65);
      }
      poly(ink, 2, 78, 12, 80, 23, 86, 0, 90);
      poly(ink, 43, 86, 57, 79, 64, 80, 64, 92);
    }
    function fox() {
      const amber = 'f49430', apricot = 'ffc770', shade = 'eeaf76';
      bands([0, ink], [16, '20254c'], [35, '2a3665'], [50, '155173'], [67, blue], [74, ink]);
      stars(gold);
      oval(brass, 36, 31, 21);
      oval(cream, 36, 31, 20);
      oval(gold, 36, 31, 19);
      oval('ffdf80', 36, 29, 17);
      oval('ffe892', 32, 25, 12);
      for (const [x, y, w] of [[32, 14, 3], [47, 24, 4], [45, 19, 3], [31, 30, 4], [22, 33, 3]]) {
        oval(gold, x, y, w, w - 1);
      }
      cloud(brass, 54, 21);
      cloud('fee49e', 53, 20);
      cloud(brass, 9, 39);
      cloud(gold, 9, 38);
      cloud('c38747', 55, 46);
      spark(white, 30, 22);
      spark(white, 42, 15);
      for (const s of [-1, 1]) {
        const x = u => 32 + u * s;
        const shape = (c, ...v) => poly(c, ...v.map((n, i) => i % 2 ? n : x(n)));
        // 尾は狐火の輪郭をなぞる。
        shape(brass, 7, 77, 14, 61, 13, 52, 22, 47, 24, 42, 26, 54, 22, 65, 23, 72);
        shape(apricot, 9, 76, 15, 61, 14, 52, 22, 48, 24, 44, 25, 54, 20, 66, 22, 71);
        shape(cream, 14, 61, 17, 52, 23, 47, 23, 51, 19, 58, 17, 65);
        shape(amber, 8, 78, 10, 67, 17, 61, 20, 55, 22, 63, 19, 72);
        shape(gold, 8, 79, 12, 67, 18, 62, 20, 59, 19, 69, 14, 74);
      }
      oval(ink, 32, 68, 13, 14);
      oval(shade, 32, 68, 12, 13);
      poly(cream, 22, 59, 42, 59, 39, 68, 36, 66, 32, 76, 29, 70, 27, 71);
      poly(white, 23, 58, 40, 58, 36, 65, 34, 64, 31, 71);
      for (const s of [-1, 1]) {
        const x = u => 32 + u * s;
        const shape = (c, ...v) => poly(c, ...v.map((n, i) => i % 2 ? n : x(n)));
        // 耳、目尻の隈取、白い頬毛。
        shape(ink, 0, 36, 5, 36, 12, 28, 17, 26, 17, 36, 14, 46, 17, 51, 14, 51, 18, 56, 10, 56,
          12, 59, 6, 58, 0, 64);
        shape(shade, 0, 37, 6, 37, 12, 29, 16, 27, 16, 36, 13, 46, 16, 50, 12, 50, 16, 55,
          9, 55, 10, 58, 6, 57, 0, 63);
        shape(white, 0, 37, 6, 37, 12, 30, 15, 29, 14, 37, 11, 46, 15, 49, 10, 49, 15, 53,
          7, 53, 9, 56, 5, 55, 0, 61);
        shape(red, 8, 39, 14, 31, 12, 43);
        shape(ink, 9, 39, 13, 34, 11, 41);
        shape(vermilion, 3, 43, 8, 40, 11, 42, 7, 42);
        shape(red, 3, 50, 12, 44, 11, 49, 7, 51);
        line(ink, x(3), 51, x(7), 50, x(11), 47);
        line(ink, x(4), 50, x(8), 49, x(10), 47);
        line(red, x(6), 53, x(10), 52);
        line(red, x(2), 42, x(5), 38);
        line(amber, x(2), 53, x(3), 55, x(6), 56);
        // 両脇の灯り
        shape('12bcae', 24, 56, 25, 64, 21, 69, 23, 67, 26, 70, 25, 75, 20, 78,
          16, 75, 16, 69, 22, 63);
        shape('79fbea', 24, 61, 20, 70, 24, 68, 25, 73, 21, 77, 17, 73, 18, 69);
        shape(white, 21, 68, 21, 72, 24, 71, 21, 76, 18, 73);
        spark(gold, x(13), 67);
      }
      poly(red, 32, 37, 34, 41, 32, 46, 30, 41);
      rect(gold, 32, 40, 1, 3);
      poly(ink, 30, 55, 34, 55, 32, 57);
      line(ink, 30, 59, 32, 58, 34, 59);
      poly(cream, 22, 78, 28, 76, 40, 77, 46, 72, 44, 79, 36, 82, 21, 81, 17, 76);
      line(gold, 18, 78, 26, 80, 37, 80, 43, 77);
      rect(brass, 7, 83, 11);
      rect(gold, 9, 81, 14);
      rect(gold, 42, 83, 13);
      spark(cream, 48, 80);
    }

    function back() {
      const wine = '78182a', light = 'dd4931', dark = '9b1d2e';
      rect(dark, 0, 0, 64, 92);
      // 青海波
      for (let j = -1; j < 11; j++) {
        for (let i = -1; i < 5; i++) {
          const x = i * 16 + (j % 2) * 8, y = 12 + j * 8;
          [wine, light, dark, wine, light, dark, wine, light, dark].forEach((c, k) => oval(c, x, y, 8 - k));
        }
      }
      for (const s of [-1, 1]) {
        const y = 45 + 32 * s;
        for (const x of [14, 50]) {
          spark(gold, x, y);
          spark(gold, x + (32 - x) / 3, y - 6 * s);
        }
        poly(brass, 27, y, 32, y + 5, 37, y, 32, y - 5);
        poly(cream, 29, y, 32, y + 3, 35, y, 32, y - 3);
        rect(red, 31, y - 1, 3, 3);
      }
      [wine, gold, wine, brass, cream, brass, wine].forEach((c, i) => oval(c, 32, 45, 24 - i));
      oval(dark, 32, 45, 17);
      oval(wine, 32, 45, 15);
      for (const x of [10, 54]) {
        rect(wine, x - 2, 42, 5, 7);
        spark(cream, x, 45);
      }
      poly(brass, 33, 26, 33, 33, 40, 39, 39, 45, 44, 40, 45, 51, 40, 57,
        33, 61, 24, 58, 18, 50, 19, 42, 23, 38, 22, 44, 26, 40, 26, 35);
      poly(gold, 32, 26, 32, 33, 39, 39, 38, 46, 44, 40, 43, 50, 39, 56, 33, 59, 25, 57, 19, 50,
        20, 42, 23, 38, 21, 45, 26, 42, 27, 35);
      poly(cream, 30, 32, 30, 38, 36, 42, 37, 50, 42, 46, 39, 53, 33, 58, 27, 56, 22, 50, 28, 43);
      poly(dark, 23, 44, 30, 48, 34, 48, 41, 44, 38, 51, 32, 57, 26, 51);
      line(cream, 27, 50, 30, 51);
      line(cream, 34, 51, 37, 50);
      rect(cream, 31, 54, 3);
      rect(white, 32, 49, 1, 2);
    }

    function number() {
      const digits = [
        '',
        '0c 1c 3c 0c 0c 0c 0c 0c 0c 3f',
        '3e 7f 63 03 06 0c 18 30 7f 7f',
        '3e 7f 63 03 1e 0f 03 63 7f 3e',
        '0e 1e 36 36 66 66 7f 7f 06 06',
        '7f 7f 60 60 7e 3f 03 63 7f 3e',
        '1e 3c 60 60 7e 7f 63 63 7f 3e',
        '7f 7f 63 06 06 0c 0c 18 18 18',
        '3e 7f 63 63 3e 3e 63 63 7f 3e',
        '3e 7f 63 63 7f 3f 03 03 1e 3c'
      ];
      poly(brass, 4, 4, 24, 4, 24, 26, 19, 31, 4, 31);
      poly(cream, 4, 4, 23, 4, 23, 25, 18, 30, 4, 30);
      const c = rank < 4 ? '075a63' : rank < 7 ? ink : 'b41d27';
      digits[rank].split(' ').forEach((row, j) => {
        for (let i = 0; i < 7; i++) if (parseInt(row, 16) & (64 >> i)) rect(c, 6 + 2 * i, 6 + 2 * j, 2, 2);
      });
    }

    // 図案と、共通の銘・縁は重ね刷りする。
    frame(0, 4, ink);
    frame(1, 3, brass);
    frame(2, 2, rank ? cream : '7d1832');
    frame(4, 1, rank ? brass : gold);
    g.save();
    g.beginPath();
    g.rect(5, 5, 54, 82);
    g.clip();
    [back, sakura, goldfish, butterfly, rabbit, koi, crane, deer, gate, fox][rank]();
    g.restore();
    if (rank) number();
    return card;
  }

  window.drawCard = (ctx, rank) => {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(plates[rank] ??= paint(rank), 0, 0);
    ctx.restore();
  };
})();
