/* 瓦や石積みを含む水平断面を生成し、カメラ方向に回転した薄片を下から順に重ねる。 */
(() => {
  'use strict';
  const P = 80, S = .72, TAU = Math.PI * 2;
  const round = Math.round, abs = Math.abs, min = Math.min, max = Math.max;
  const tint = (c, m) => (min(255, round((c >> 16) * m)) << 16) |
    (min(255, round(((c >> 8) & 255) * m)) << 8) | min(255, round((c & 255) * m));
  const noise = (x, y, z) => {
    let h = Math.imul(x, 158345) ^ Math.imul(y, 842551) ^ Math.imul(z, 67343);
    h = Math.imul(h ^ (h >>> 8), 0x45d9f3b);
    return ((h ^ (h >>> 16)) & 255) / 255;
  };
  function canvas(w, h) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    return el;
  }

  const gold = 0xffcf5b, dark = 0x201d24, timber = 0x704023, ivory = 0xfff4cf;
  // 壁、梁、瓦、棟飾り、軒裏、大扉、石垣
  const palettes = {
    jp: [0xfff6dd, 0x56342a, 0x305065, 0xa0baca, 0x17243a, 0x30212a, 0x958a76],
    cn: [0xcd4031, 0x863120, 0xe99826, 0xffda66, 0x227875, 0x77201c, 0xb5ada0],
    kr: [0xe2efe3, 0xbd3928, 0x3e5366, 0xb6d7ce, 0x188879, 0x883227, 0xa09d91],
    mn: [0xfff6d8, 0x9c4229, 0x328097, 0xffc565, 0x994534, 0x65364c, 0xaa8d66],
    ry: [0xce3720, 0x982121, 0xdf5734, 0xffd387, 0x891f24, 0x603222, 0xf0dbad],
    vn: [0xf4c671, 0x983328, 0x41807a, 0xffc152, 0x653528, 0x7b211a, 0xc9ac7f]
  };

  function model(kind, culture) {
    const jp = culture === 'jp', steppe = culture === 'mn';
    const cn = culture === 'cn', ry = culture === 'ry', kr = culture === 'kr', vn = culture === 'vn';
    const [wall, post, tile, edge, soffit, door, stone] = palettes[culture];
    const R = kind === 'castle' ? 59 : kind === 'house' ? 22 : 43;
    const H = kind === 'castle' ? 137 : kind === 'house' ? 31 : 64;
    const W = 2 * R, A = W * W, origin = R * W + R;
    const voxels = new Uint32Array(A * H);
    function put(x, y, z, c) {
      voxels[z * A + y * W + x + origin] = c;
    }
    function line(x, y, lo, hi, c) {
      let at = lo * A + y * W + x + origin;
      for (let z = lo; z <= hi; z++, at += A) voxels[at] = c;
    }
    function block(x, y, z, rx, ry, h, c) {
      for (let j = y - ry; j <= y + ry; j++)
        for (let i = x - rx; i <= x + rx; i++) line(i, j, z, z + h - 1, c);
    }
    function plinth(x, y, z, rx, ry, h, c, batter = .28) {
      for (let k = 0; k < h; k++) {
        const cut = Math.floor(k * batter);
        const brickY = Math.floor(k / 3);
        for (let j = -ry + cut; j <= ry - cut; j++) {
          for (let i = -rx + cut; i <= rx - cut; i++) {
            const d = max(abs(i) - rx, abs(j) - ry) + cut;
            const u = i + j + (brickY % 2 ? 3 : 0) + 128;
            const mortar = d === 0 && (k % 3 === 0 || u % 6 === 0);
            const shade = k === h - 1 ? 1.14 : mortar ? .61 : .85 + .38 * noise(Math.floor(u / 6), brickY, 72);
            put(x + i, y + j, z + k, tint(c, shade * (.95 + .09 * noise(i, j, k))));
          }
        }
      }
    }
    // 四周に同じ間隔で柱、窓、門扉を配する。出入口は城の表裏にのみ開く。
    function storey(x, y, z, rx, ry, h, base, beam, gate = 0, space = 7) {
      block(x, y, z, rx, ry, h, base);
      block(x, y, z, rx + 1, ry + 1, 1, beam);
      block(x, y, z + h - 1, rx + 1, ry + 1, 1, beam);
      for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const a = dx ? ry : rx, b = dx ? rx : ry;
        const period = a / max(1, round(a / space));
        for (let i = -a; i <= a; i++) {
          const X = x + dx * (b + 1) + dy * i, Y = y + dy * (b + 1) + dx * i;
          const offset = abs(i / period - round(i / period));
          if (gate && dy && abs(i) <= gate) {
            const k = abs(i);
            line(X, Y, z, z + h - 2, k === gate ? beam : !i ? dark : i % 3 ? door : tint(door, .73));
            if (k && k < gate) {
              put(X, Y, z + 2, dark);
              put(X, Y, z + h - 4, dark);
              if (k === 1) put(X, Y, z + round(h / 2), gold);
            }
          } else if (offset < .08 && (!jp || abs(i) === a || base !== wall)) {
            line(X, Y, z, z + h - 1, beam);
            put(X, Y, z + h - 3, tint(beam, 1.4));
          } else if (offset > (jp ? .27 : .17)) {
            line(X, Y, z + Math.floor(.37 * h), z + h - 3, !jp && i % 3 === 0 ? timber : dark);
            if (!jp) put(X, Y, z + 2, edge);
          }
        }
      }
    }
    function gallery(x, y, z, rx, ry, c) {
      block(x, y, z, rx, ry, 1, timber);
      for (const s of [-1, 1]) {
        for (let i = -rx; i <= rx; i++) {
          if (i % 4 === 0 || abs(i) === rx) line(x + i, y + s * ry, z, z + 4, c);
          put(x + i, y + s * ry, z + 3, tint(c, 1.22));
        }
        for (let i = -ry; i <= ry; i++) {
          if (i % 4 === 0) line(x + s * rx, y + i, z, z + 4, c);
          put(x + s * rx, y + i, z + 3, tint(c, 1.22));
        }
      }
    }
    // 寄棟の勾配に二次曲線を使い、四隅で軒を反らせる。交線が降棟、縦筋が瓦。
    function roof(x, y, z, rx, ry, h, c = tile, fine = false, up = 3) {
      const ridge = max(2, rx - ry + round(ry * .32));
      for (let j = -ry; j <= ry; j++) {
        for (let i = -rx; i <= rx; i++) {
          const u = (abs(i) - ridge) / (rx - ridge), v = abs(j) / ry;
          const slope = max(u, v), t = 1 - slope;
          const lift = round(up * Math.pow(max(0, min(u, v)), 3));
          const crest = abs(u - v) < 1.1 / ry || !j && u < 0;
          const rib = (u > v ? j : i) % 3 === 0;
          const shadow = u > v ? i < 0 ? .95 : .74 : j > 0 ? 1.11 : .89;
          const eave = z + lift;
          const cap = eave + 2 + round(h * t * (.63 + .37 * t));
          put(x + i, y + j, eave, soffit);
          line(x + i, y + j, eave + 1, cap, tint(c, shadow * (rib ? 1.26 : .95) * (.92 + .17 * noise(i, j, z))));
          if (slope === 1) put(x + i, y + j, eave + 1, rib && !jp ? gold : edge);
          if (crest) put(x + i, y + j, cap + 1, fine && !jp ? gold : tint(edge, .87));
        }
      }
      block(x, y, z + h + 3, ridge + 1, 1, 1, edge);
      if (fine) {
        for (const s of [-1, 1]) {
          line(x + s * ridge, y, z + h + 3, z + h + 6, gold);
          line(x + s * (ridge + 1), y, z + h + 4, z + h + 7, 0xfdb234);
          put(x + s * (ridge + 2), y, z + h + 7, gold);
          for (const t of [-1, 1])
            line(x + s * rx, y + t * ry, z + up + 3, z + up + 4, gold);
        }
      }
    }
    function gables(x, y, z, rx, ry, size) {
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        for (let i = -size; i <= size; i++) {
          const h = round((size - abs(i)) * .87);
          for (let k = 1; k <= size; k++) {
            const reach = (dx ? rx : ry) - k;
            const X = x + dx * reach + i * dy, Y = y + dy * reach + i * dx;
            const top = z + h + round(k / 2);
            line(X, Y, z, top, ivory);
            if (k === 1 && h >= 3 && i % 3 !== 0) {
              line(X, Y, z, top - 2, dark);
              put(X, Y, z + 1, timber);
            }
            put(X, Y, top + 1, k === 1 ? edge : tile);
            if (k === 1) put(X, Y, top, gold);
          }
        }
      }
    }
    function yurt(x, y, z, r, ornate) {
      const h = round(r * .62);
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const d = Math.hypot(i, j);
          if (d > r) continue;
          const s = z + h + round((r - d) * .56);
          const blue = d > r - 2 || abs(d - r * .37) < 1 || d < 2;
          const panel = round(Math.atan2(i, j) * 12) % 4 === 0;
          const X = x + i, Y = y + j;
          line(X, Y, z, s - 1, abs(i) < r / 4 && j > r * .75 ? post : wall);
          put(X, Y, s, blue ? tile : panel ? 0xe2c79a : ivory);
          put(X, Y, z + 1, tile);
          put(X, Y, z + h - 2, post);
        }
      }
      if (ornate) {
        const tip = z + h + round(r * .56);
        block(x, y, tip, 4, 4, 3, post);
        roof(x, y, tip + 3, 9, 8, 10, tile, true, 4);
        line(x, y, tip + 14, tip + 28, gold);
        block(x, y, tip + 18, 2, 2, 2, gold);
        block(x, y, tip + 22, 1, 1, 2, gold);
      }
    }
    function tower(x, y, z) {
      plinth(x, y, z, 9, 9, 5, stone);
      if (ry) {
        // 白い石の低い隅壁と朱塗りの柵。
        plinth(x, y, z + 5, 8, 8, 6, stone);
        gallery(x, y, z + 11, 8, 8, post);
        return;
      }
      storey(x, y, z + 5, 7, 7, 8, wall, post, 0, 5);
      roof(x, y, z + 13, 10, 10, 5);
      if (jp || vn) {
        storey(x, y, z + 18, 5, 5, 6, wall, post, 0, 5);
        roof(x, y, z + 24, 8, 7, 5);
        if (vn) {
          line(x, y, z + 31, z + 43, gold);
          block(x, y, z + 35, 2, 2, 3, gold);
        }
      }
    }
    function castle() {
      if (steppe) {
        plinth(0, 0, 0, 43, 40, 4, 0xc7a678);
        plinth(0, 0, 4, 31, 31, 9, stone);
        yurt(0, 0, 13, 28, true);
        for (const i of [-1, 1])
          for (const j of [-1, 1]) yurt(i * 34, j * 31, 4, 13, false);
        for (const s of [-1, 1]) {
          storey(0, s * 38, 3, 11, 4, 11, post, timber, 6);
          roof(0, s * 38, 14, 14, 7, 6, tile, true);
        }
        return;
      }
      plinth(0, 0, 0, 51, 45, 10, stone);
      for (const s of [-1, 1]) {
        storey(0, s * 39, 10, 39, 2, 7, wall, post);
        roof(0, s * 39, 17, 40, 4, 1);
        storey(s * 44, 0, 10, 2, 34, 7, wall, post);
        block(s * 44, 0, 17, 4, 34, 2, tile);
        block(s * 44, 0, 19, 2, 34, 1, edge);
        for (const t of [-1, 1]) tower(s * 41, t * 35, 9);
        // 大手門とその両側の灯火
        storey(0, s * 42, 0, 11, 7, 15, jp ? 0x635142 : wall, post, 7);
        storey(0, s * 42, 15, 10, 6, 7, wall, post);
        roof(0, s * 42, 22, kr ? 21 : 15, 9, 6, tile, !jp);
        if (kr) {
          // 石造のアーチ門に二重の楼閣。
          for (let i = -17; i <= 17; i++) {
            const bottom = abs(i) > 6 ? 0 : 5 + round(Math.sqrt(36 - i * i));
            line(i, s * 51, bottom, 14, stone);
            put(i, s * 51, bottom, ivory);
          }
          storey(0, s * 42, 28, 12, 5, 7, wall, post);
          roof(0, s * 42, 35, 17, 8, 6, tile, true);
        }
        for (const i of [-1, 1]) {
          block(i * 9, s * 51, 7, 1, 1, 4, 0xf66422);
          block(i * 9, s * 51, 11, 1, 1, 1, dark);
        }
      }
      if (jp) {
        plinth(0, 0, 10, 35, 29, 18, stone);
        for (let k = 0; k < 5; k++) {
          const x = 26 - k * 4, y = 20 - k * 3, z = 28 + 17 * k;
          storey(0, 0, z, x, y, 11, k === 4 ? 0xa73522 : wall, k === 4 ? gold : post);
          if (k === 4) gallery(0, 0, z, x + 4, y + 3, 0xd74525);
          roof(0, 0, z + 11, x + 6, y + 5, k === 4 ? 10 : 8, tile, k === 4, 3);
          if (k === 0 || k === 2 || k === 4) gables(0, 0, z + 14, x + 6, y + 5, k === 0 ? 13 : 8);
        }
      } else {
        const levels = cn ? 4 : 3;
        plinth(0, 0, 10, 37, 31, 10, stone);
        for (let k = 0; k < levels; k++) {
          const x = 26 - k * (kr ? 3 : vn ? 7 : 5), y = 19 - k * 4, z = 20 + k * (ry ? 17 : 22);
          storey(0, 0, z, x, y, 13, wall, post, 5);
          gallery(0, 0, z, x + 4, y + 4, cn ? ivory : post);
          block(0, 0, z + 12, x + 3, y + 3, 2, soffit);
          roof(0, 0, z + 14, x + 7, y + 7, ry ? 8 : 11, tile, true, ry ? 4 : 6);
          if (ry) gables(0, 0, z + 17, x + 7, y + 7, 9);
          if (vn && k === levels - 1) {
            line(0, 0, z + 27, z + 45, gold);
            for (let j = 0; j < 3; j++) block(0, 0, z + 29 + j * 4, 3 - j, 3 - j, 2, gold);
          }
        }
      }
    }
    function house(x, y, z, rx, ry, c = tile, h = 9) {
      if (steppe) {
        yurt(x, y, z, min(rx, ry) + 2, false);
      } else {
        storey(x, y, z, rx, ry, h, 0xffe1b0, timber, 3);
        roof(x, y, z + h, rx + 3, ry + 3, 6, c, false, 2);
      }
    }
    function tree(x, y, z, r) {
      block(x, y, z, 1, 1, r * 2, timber);
      for (let i = -r; i <= r; i++) {
        for (let j = -r; j <= r; j++) {
          const v = noise(i, j, x);
          const d = Math.hypot(i, j) / r;
          if (d > .88 + .23 * v) continue;
          const k = z + round(r * (2.6 - 1.1 * d + v * .34));
          line(x + i, y + j, z + r, k - 1, 0x284932);
          put(x + i, y + j, k, tint(0x689442, 1.34 - d * .59 + .24 * v));
        }
      }
    }
    function facility() {
      if (kind === 'house') {
        plinth(0, 0, 0, 16, 13, 2, stone);
        house(0, 0, 2, 11, 8, tint(tile, .87));
        tree(12, 10, 0, 6);
      } else if (kind === 'farm') {
        for (let i = -37; i <= 37; i++) for (let j = -37; j <= 37; j++) {
          const dike = abs(i) >= 36 || abs(j) >= 36 || abs(i) <= 1 || abs(j) <= 1;
          const wet = i < 0 && j < 0;
          const hue = wet ? 0x6f9d33 : i <= 0 ? 0xe6ad2e : 0xdac633;
          const v = noise(i, j, 5);
          line(i, j, 0, 1, dike ? 0xab8243 : wet ? 0x8bb4a1 : 0x8a6a28);
          if (dike) put(i, j, 2, tint(0xdcb273, .9 + v * .21));
          else if ((i > 0 ? j : i) % 4 !== 0) {
            const k = wet ? 2 : 3;
            line(i, j, 2, k, tint(hue, .79 + v * .27));
            put(i, j, k + round(v * 2), tint(hue, 1 + .25 * v));
          }
        }
        plinth(17, -19, 2, 16, 13, 3, 0xa48646);
        house(17, -19, 5, 11, 8, 0x986238);
        tree(32, -9, 1, 8);
        tree(3, -26, 1, 5);
      } else if (kind === 'market') {
        plinth(0, 0, 0, 36, 35, 3, 0xc29054);
        house(-15, -17, 3, 14, 11, tile, 16);
        house(16, -19, 3, 10, 9, 0x994e2b, 10);
        for (let i = 0; i < 3; i++) {
          const x = 22 * (i - 1), c = [0xe64527, 0xe3a62e, 0x388e97][i];
          block(x, 17, 3, 9, 7, 4, timber);
          for (const a of [-1, 1]) for (const b of [-1, 1])
            line(x + a * 8, 17 + b * 6, 7, 15, timber);
          for (let j = -9; j <= 9; j++) for (let k = -10; k <= 10; k++) {
            const stripe = (k + 12) % 7 < 4 ? c : ivory;
            const cap = 18 - round(abs(j) / 3);
            line(x + k, 17 + j, cap - (abs(j) === 9 ? 3 : 1), cap, stripe);
            put(x + k, 17 + j, 7, noise(k, j, i) > .5 ? gold : 0xd4451e);
          }
        }
        tree(30, -6, 3, 8);
      } else if (kind === 'barracks') {
        plinth(0, 0, 0, 36, 36, 3, 0xba9963);
        for (let i = -33; i <= 33; i++) for (const j of [-33, 33]) {
          const h = i % 3 ? 11 : 13;
          if (abs(i) > 7) line(i, j, 3, h, i % 3 ? timber : 0xc68855);
          line(j, i, 3, h, i % 3 ? timber : 0xc68855);
        }
        house(-12, -14, 3, 15, 11, tile, 14);
        tower(21, -19, 3);
        for (const s of [-1, 1]) {
          house(17 * s, 13, 3, 10, 8, 0x515d65);
          block(s * 8, 33, 3, 1, 1, 20, 0xb74221);
        }
        block(0, 33, 20, 11, 2, 3, dark);
      } else if (kind === 'port') {
        plinth(0, -14, 0, 36, 23, 4, stone);
        for (const s of [-1, 1]) {
          const x = s * 20;
          for (let j = 7; j < 39; j++)
            block(x, j, 1, 7, 0, 3, j % 3 ? 0xc58c56 : 0x835030);
          for (const j of [10, 22, 36])
            for (const i of [-7, 7]) block(x + i, j, 0, 1, 1, 7, timber);
          house(x, -17, 4, 11, 11, tile, 12);
        }
        for (let i = -18; i <= 18; i++) {
          const r = round(6 * (1 - Math.pow(i / 18, 2)));
          block(0, 21 + i, 0, r, 0, 6, 0x753e28);
          block(0, 21 + i, 6, r, 0, 1, 0xe0a864);
        }
        line(0, 21, 7, 47, dark);
        for (let k = 0; k <= 28; k++) {
          const y = 22 + round(Math.sin(k / 28 * Math.PI) * 5);
          block(0, y, 14 + k, round(10 - k / 9), 1, 1, k % 6 ? ivory : 0xc09c6a);
        }
        block(0, 26, 27, 3, 1, 5, 0xbb2a22);
      }
    }
    if (kind === 'castle') castle();
    else facility();

    // 内部を除く表面の断面のみを保持。斜め上からの採光と軒下の日陰を焼き込む。
    const atlas = canvas(W * 8, W * Math.ceil(H / 8));
    const ctx = atlas.getContext('2d');
    const pixels = ctx.createImageData(atlas.width, atlas.height);
    const a = pixels.data, slices = [];
    for (let z = 0; z < H; z++) {
      const u = z % 8 * W, v = Math.floor(z / 8) * W;
      let x0 = W, y0 = W, x1 = 0, y1 = 0;
      for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = z * A + y * W + x;
        const c = voxels[i];
        if (!c) continue;
        const top = !voxels[i + A], left = !voxels[i - 1], right = !voxels[i + 1];
        const front = !voxels[i + W], back = !voxels[i - W];
        if (!top && !left && !right && !front && !back && voxels[i + 2 * A]
          && voxels[i + W + A] && voxels[i - W + A] && voxels[i + 1 + A] && voxels[i - 1 + A]) continue;
        let l = top ? 1.08 : left ? 1.07 : front ? .93 : back ? .77 : .68;
        if (voxels[i + 5 * A - 3 + W]) l *= .81;
        else if (voxels[i + 11 * A - 7 + W * 3]) l *= .89;
        const p = ((y + v) * atlas.width + x + u) * 4;
        a[p] = (c >> 16) * l;
        a[p + 1] = ((c >> 8) & 255) * l;
        a[p + 2] = (c & 255) * l;
        a[p + 3] = 255;
        x0 = min(x, x0); y0 = min(y, y0);
        x1 = max(x, x1); y1 = max(y, y1);
      }
      if (x1 >= x0) slices.push([u + x0, v + y0, x1 - x0 + 1, y1 - y0 + 1, x0 - R, y0 - R, z]);
    }
    ctx.putImageData(pixels, 0, 0);
    return {atlas, slices, r: Math.ceil(R * 1.43), h: H};
  }

  const models = new Map(), views = new Map(), columns = new Map();
  function cache(m, key, value, limit) {
    m.set(key, value);
    if (m.size > limit) m.delete(m.keys().next().value);
    return value;
  }
  function project(kind, culture, angle) {
    const id = kind + culture;
    const key = id + round(angle * 360 / Math.PI);
    if (views.has(key)) return views.get(key);
    const {atlas, slices, r, h} = models.get(id) || cache(models, id, model(kind, culture), 32);
    const origin = h + Math.ceil(r * S);
    const view = canvas(r * 2, origin + Math.ceil(r * S));
    const ctx = view.getContext('2d');
    const c = Math.cos(angle), s = Math.sin(angle);
    // 同じ角度と様式の建物は、合成した投影像を共有する。
    for (const [sx, sy, w, d, x, y, z] of slices) {
      ctx.setTransform(c, s * S, -s, c * S, r, origin - z);
      ctx.drawImage(atlas, sx, sy, w, d, x, y, w, d);
    }
    return cache(views, key, {view, r, origin}, 128);
  }
  function draw(ctx, kind, culture, x, y, tileSize, angle = 0, color = '#ad3022', level = 0) {
    if (!(culture in palettes)) culture = 'jp';
    const a = angle % TAU, c = Math.cos(a), s = Math.sin(a);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(tileSize / P, tileSize / P);
    const isTown = kind === 'castle';
    const r = isTown ? 68 : 45;
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = 'rgba(36,29,20,.14)';
      ctx.beginPath();
      ctx.ellipse(6, 5, r - k * 4, (r - k * 4) * S, 0, 0, TAU);
      ctx.fill();
    }
    const cluster = [[kind, 0, 0]];
    if (isTown && level > 0 && tileSize > 10) {
      const lots = [[-65, -16], [61, 30], [-31, 59], [25, -58], [-68, 21], [65, -13]];
      for (const [i, j] of lots.slice(0, level * 2)) {
        cluster.push(['house', c * i - s * j, (s * i + c * j) * S]);
      }
      cluster.sort((p, q) => p[2] - q[2]);
    }
    function flags(near) {
      if (!isTown && kind !== 'barracks') return;
      // 対角の櫓へ一本ずつ旗を据え、奥へ回ったものは屋根で隠す。
      for (const i of [-1, 1]) {
        const u = isTown ? culture === 'mn' ? 34 : 41 : 33;
        const v = isTown ? culture === 'mn' ? 31 : 35 : 33;
        const px = i * (c * u - s * v), py = i * (s * u + c * v) * S;
        if ((py >= 0) !== near) continue;
        const h = isTown ? 60 : 38;
        const t = py - h;
        ctx.fillStyle = '#352622';
        ctx.fillRect(px, t, 2, h - (isTown ? culture === 'ry' || culture === 'mn' ? 18 : 34 : 10));
        ctx.fillStyle = '#ffe38b';
        ctx.fillRect(px - 1, t - 2, 4, 4);
        ctx.fillStyle = '#422c20';
        ctx.fillRect(px - 6, t + 2, 14, 24);
        ctx.fillStyle = color;
        ctx.fillRect(px - 5, t + 3, 12, 22);
        ctx.fillStyle = '#fff6c6';
        ctx.fillRect(px - 4, t + 5, 10, 1);
        ctx.fillRect(px - 4, t + 22, 10, 1);
        ctx.beginPath();
        ctx.arc(px + 1, t + 13, 3, 0, TAU);
        ctx.fill();
      }
    }
    flags(false);
    for (const [type, dx, dy] of cluster) {
      const {view, r, origin} = project(type, culture, a);
      ctx.drawImage(view, dx - r, dy - origin);
    }
    flags(true);
    ctx.restore();
  }

  // 軍勢の小さなドット絵。進行方向に従って隊列を回し、遠い兵から手前へ描く。
  function formation(heading, color, atSea, phase) {
    const el = canvas(102, 104);
    const g = el.getContext('2d');
    const ink = '#211f2b', gilt = '#ffd274', paper = '#fff2c4';
    const c = Math.cos(heading), s = Math.sin(heading);
    const side = c >= 0 ? 1 : -1, front = s > -.38, step = [0, 1, 0, -1][phase];
    const tall = abs(s) > .72;
    // 帆船は波・船材・帆で数千画素になるため、ドットをメモリ上でまとめて転送。
    const data = atSea && g.createImageData(el.width, el.height);
    const words = atSea && new Uint32Array(data.data.buffer);
    const inks = {};
    function pixel(x, y, w, h, col) {
      if (!(col in inks)) {
        g.fillStyle = col;
        const rgb = Number.parseInt(g.fillStyle.slice(1), 16);
        inks[col] = 0xff000000 | ((rgb & 255) << 16) | (rgb & 0xff00) | (rgb >> 16);
      }
      const o = 51 + round(x) + el.width * (70 + round(y));
      for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) words[o + el.width * i + j] = inks[col];
    }
    const rect = atSea ? pixel : (x, y, w, h, col) => {
      g.fillStyle = col;
      g.fillRect(round(x), round(y), w, h);
    };
    const stroke = (x, y, u, v, col, width = 1) => {
      const n = max(abs(u - x), abs(v - y), 1);
      for (let k = 0; k <= n; k++) rect(x + (u - x) * k / n, y + (v - y) * k / n, width, width, col);
    };
    function banner(x, y, size) {
      rect(x, y, 2, size + 10, ink);
      rect(x - 1, y, 4, 2, gilt);
      for (let k = 0; k < 13; k++) {
        const t = y + round(Math.sin(k * .38 + step));
        rect(x - k, t + 2, 1, size, ink);
        rect(x - k, t + 3, 1, size - 2, color);
        rect(x - k, t + 4, 1, 1, paper);
        rect(x - k, t + size - 1, 1, 1, paper);
      }
      rect(x - 9, y + 9, 5, 4, paper);
      rect(x - 8, y + 8, 3, 6, paper);
      rect(x - 7, y + 10, 1, 2, color);
    }
    function rider() {
      const w = tall ? 7 : 10;
      const brown = '#925132';
      for (const i of [-1, 1]) {
        const x = (w - 3) * i;
        stroke(x, -8, x + step * i - 2, -2, ink, 3);
        stroke(x, -9, x - step * i, -3, brown, 2);
        rect(x - step * i, -2, 3, 2, ink);
      }
      rect(-w, -15, w * 2, 10, ink);
      rect(-w + 1, -14, w * 2 - 2, 8, brown);
      rect(-w + 1, -14, w * 2 - 4, 2, '#e39849');
      rect(-w, -10, w * 2 - 3, 4, '#73351f');
      stroke(-w + 1, -14, -w - 4, -8 + step, ink, 3);
      rect(-6, -15, 11, 8, ink);
      rect(-5, -14, 9, 6, color);
      rect(-3, -14, 4, 6, gilt);
      const nose = tall ? 3 : w;
      stroke(w - 5, -11, nose - 3, -22, ink, 6);
      stroke(w - 4, -12, nose - 2, -20, brown, 4);
      rect(nose - 3, -23, 7, 7, ink);
      rect(nose + 1, -21, 6, 7, ink);
      rect(nose - 1, -22, 4, 6, brown);
      rect(nose, -21, 1, 6, paper);
      rect(nose + 2, -20, 4, 5, brown);
      rect(nose + 2, -21, 2, 2, ink);
      rect(nose + 4, -17, 2, 1, paper);
      stroke(-3, -20, nose + 3, -16, gilt);
    }
    function soldier(type, leftFoot) {
      const mounted = type === 0;
      const gunner = type === 2;
      const k = leftFoot ? step : -step;
      if (mounted) rider();
      const y = mounted ? -13 : 0;
      g.translate(0, y);
      rect(-4 + k, -7, 3, 7, ink);
      rect(1 - k, -7, 3, 7, ink);
      rect(-4 + k, -3, 3, 1, paper);
      rect(1 - k, -3, 3, 1, paper);
      if (mounted) banner(-5, -40, 19);
      rect(-5, -13, 10, 10, ink);
      rect(-6, -13, 12, 6, ink);
      rect(-5, -12, 10, 3, color);
      rect(-3, -10, 6, 6, color);
      rect(-4, -8, 8, 1, gilt);
      rect(-4, -6, 8, 1, ink);
      rect(-2, -18, 6, 6, ink);
      if (front) {
        rect(-1, -16, 4, 3, '#f8ae69');
        rect(2, -16, 1, 1, ink);
      }
      rect(-3, -20, 6, 5, ink);
      rect(-5, -17, 10, 2, ink);
      rect(-2, -19, 3, 2, '#607288');
      rect(-4, -17, 8, 1, mounted ? gilt : gunner ? '#cad2d5' : '#8e8b85');
      if (mounted) {
        stroke(1, -18, -3, -23, gilt);
        stroke(1, -18, 5, -23, gilt);
        rect(-1, -20, 4, 2, gilt);
      } else if (gunner) {
        stroke(-3, -8, 11, -16, '#6b311c', 3);
        stroke(-1, -9, 14, -19, ink, 2);
        stroke(5, -14, 13, -19, '#b2c5c7');
        rect(4, -12, 2, 3, '#ffbf86');
      } else {
        stroke(3, -3, 9, -25, ink, 2);
        stroke(9, -25, 11, -29, paper, 2);
        rect(7, -22, 5, 2, color);
        rect(4, -10, 3, 2, '#ffbf86');
      }
    }
    function ship() {
      const x = (u, v) => round(c * u - s * v);
      const y = (u, v) => round((s * u + c * v) * S);
      for (let i = 0; i < 5; i++) {
        const u = -28 - 3 * i - phase;
        for (const k of [-1, 1])
          stroke(x(u, k * (6 + i)), y(u, k * (6 + i)), x(u + 4, k * 6), y(u + 4, k * 6), '#c0eee8');
      }
      const plank = [ink, '#512c22', '#804229', '#804229', '#b17441', ink, gilt, '#8b4a27', '#8b4a27', ink, '#d9a465'];
      const sheer = i => round(6 * Math.pow(i / 30, 4));
      for (let h = 0; h <= 10; h++) for (let i = -23 - h / 2; i <= 24 + h; i++) {
        const d = max(0, round((9 + h / 3) * (1 - Math.pow(abs(i - 1) / (27 + h / 2), 3))));
        for (let j = -d; j <= d; j++) {
          const top = abs(j) >= d - 1 ? '#693422' : i % 5 ? '#dba463' : '#ae6630';
          rect(x(i, j), y(i, j) - h - sheer(i), 2, 2, h === 10 ? top : plank[h]);
        }
      }
      for (const t of [-1, 1]) {
        for (let i = -28; i < 30; i++) {
          const d = t * round(12 * (1 - Math.pow(abs(i - 1) / 30, 3)));
          const a = x(i, d), b = y(i, d) - 13 - sheer(i);
          if (i % 4 === 0) rect(a, b, 1, 4, ink);
          rect(a, b, 2, 2, ink);
          rect(a, b, 2, 1, '#f0ba66');
        }
      }
      const stern = x(-17, 0), deck = y(-17, 0);
      rect(stern - 6, deck - 18, 13, 7, '#542e24');
      rect(stern - 5, deck - 16, 11, 2, color);
      rect(stern - 8, deck - 20, 17, 3, ink);
      rect(stern - 5, deck - 22, 11, 2, '#4c6376');
      banner(stern, deck - 42, 16);
      const ox = x(3, 0), oy = y(3, 0);
      stroke(ox, oy - 43, x(31, 0), y(31, 0) - 16, '#6e462b');
      stroke(ox, oy - 43, stern, deck - 22, '#71462a');
      rect(ox, oy - 47, 2, 38, ink);
      rect(ox - 1, oy - 48, 4, 3, gilt);
      for (let i = 0; i < 26; i++) {
        const w = round(9 + i * .15), u = round(Math.sin(i * .12) * 5);
        for (let j = -w; j <= w; j++) {
          const col = abs(j) === w ? '#be9163' : i % 6 === 0 ? '#daac7d' : Math.hypot(i - 12, j) < 5 ? color : paper;
          rect(ox + side * (j + u), oy - 42 + i + round(j * s * .27), 1, 2, col);
        }
      }
      g.putImageData(data, 0, 0);
    }
    g.translate(51, 70);
    if (atSea) ship();
    else {
      const party = [[0, 0, 0], [-16, -16, 2], [-16, 16, 2], [17, -16, 1], [17, 16, 1]];
      const order = party.map(([u, v, type]) => [round(c * u - s * v), round((s * u + c * v) * S), type]);
      order.sort((a, b) => a[1] - b[1]);
      for (const [x, y, t] of order) {
        g.save();
        g.translate(x, y);
        g.fillStyle = '#18242280';
        g.beginPath();
        g.ellipse(0, 0, t === 0 ? 12 : 7, 3, 0, 0, TAU);
        g.fill();
        g.scale(side, 1);
        soldier(t, y < 0);
        g.restore();
      }
    }
    return el;
  }
  function army(ctx, x, y, tileSize, heading = 0, color = '#ba3526', atSea = false, phase = 0) {
    const dir = round(heading * 32 / TAU);
    const frame = Math.floor(phase * 4) & 3;
    const key = [dir, color, atSea, frame].join('.');
    const image = columns.get(key) || cache(columns, key, formation(dir * TAU / 32, color, atSea, frame), 192);
    const unit = tileSize / 56;
    ctx.save();
    ctx.imageSmoothingEnabled = tileSize < 70;
    ctx.drawImage(image, x - 51 * unit, y - 70 * unit, image.width * unit, image.height * unit);
    ctx.restore();
  }
  globalThis.Mini = {draw, army};
})();
