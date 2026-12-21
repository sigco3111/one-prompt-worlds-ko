// ふみあと崖町 ― コードで描くドット絵（住民・建物・小物）
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U;
  const CS = D.CS;

  function mk(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  }
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const P = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); };
  function line(g, x0, y0, x1, y1, c, wdt) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    g.fillStyle = c;
    for (let k = 0; k < 200; k++) {
      g.fillRect(x0, y0, wdt || 1, wdt || 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function circ(g, cx, cy, r, c) {
    g.fillStyle = c;
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt(r * r - y * y + r * 0.6));
      g.fillRect(cx - w, cy + y, w * 2 + 1, 1);
    }
  }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
    if (f < 1) { r *= f; gg *= f; b *= f; } else { r += (255 - r) * (f - 1); gg += (255 - gg) * (f - 1); b += (255 - b) * (f - 1); }
    return '#' + ((1 << 24) + ((r | 0) << 16) + ((gg | 0) << 8) + (b | 0)).toString(16).slice(1);
  }
  // 輪郭線（透明な隣接ピクセルに暗色）
  function outline(c, col) {
    const g = c.getContext('2d');
    const w = c.width, h = c.height;
    const id = g.getImageData(0, 0, w, h);
    const d = id.data;
    const out = new Uint8ClampedArray(d);
    const [or, og, ob, oa] = col || [28, 20, 24, 230];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] > 40) continue;
      let n = false;
      if (x > 0 && d[i - 4 + 3] > 140) n = true;
      else if (x < w - 1 && d[i + 4 + 3] > 140) n = true;
      else if (y > 0 && d[i - w * 4 + 3] > 140) n = true;
      else if (y < h - 1 && d[i + w * 4 + 3] > 140) n = true;
      if (n) { out[i] = or; out[i + 1] = og; out[i + 2] = ob; out[i + 3] = oa; }
    }
    id.data.set(out);
    g.putImageData(id, 0, 0);
  }

  // ---------------- パレット ----------------
  const SKIN = ['#f4cba9', '#e3a97f', '#b8784e', '#8a5636'];
  const HAIR = ['#2b1d16', '#ecd48c', '#6e3c1f', '#d07a34', '#55382a', '#b8452a', '#d9d6cf'];
  const OUT = {
    fish: { shirt: '#2f5687', stripe: '#d8e2ea', pants: '#4a3c30', shoe: '#1f1b1e', hat: '#c0452f', hat2: '#2f5687', acc: '#e4c35a' },
    fire: { shirt: '#3b2c27', apron: '#b9652c', pants: '#3e302b', shoe: '#231a17', lens: '#8fd8e8', strap: '#5c4030', soot: '#4a3a36' },
    vine: { shirt: '#4e8a3b', hood: '#3e7430', pants: '#8b6b42', shoe: '#5a3f25', leaf: '#b5e05a', trim: '#e9dca6' },
    bee: { shirt: '#ece6d4', vest: '#dfa83a', stripe: '#6e4a1e', pants: '#6a5236', shoe: '#3a2a1c', hat: '#e8c86a', hat2: '#b8913c' },
  };

  // ---------------- 住民 ----------------
  // 骨格のポーズ：足・腕・頭のずれ。右向きで描く（左は反転）
  const POSES = {
    idle0: { l: [[-1, 0], [1, 0]], a: 'down', b: 'down' },
    idle1: { l: [[-1, 0], [1, 0]], a: 'down', b: 'down', bob: 1 },
    walk0: { l: [[-2, 0], [2, 0]], a: 'swB', b: 'swF' },
    walk1: { l: [[-1, 0], [1, -1]], a: 'down', b: 'down', bob: -1 },
    walk2: { l: [[2, 0], [-2, 0]], a: 'swF', b: 'swB' },
    walk3: { l: [[1, -1], [-1, 0]], a: 'down', b: 'down', bob: -1 },
    climb0: { l: [[0, -2], [1, 0]], a: 'upW', b: 'midW', wall: 1 },
    climb1: { l: [[1, 0], [0, -2]], a: 'midW', b: 'upW', wall: 1, bob: -1 },
    ladder0: { l: [[-1, -2], [1, 0]], a: 'upL', b: 'midR', back: 1 },
    ladder1: { l: [[-1, 0], [1, -2]], a: 'midL', b: 'upR', back: 1, bob: -1 },
    sit: { l: [[3, -2], [3, -2]], a: 'lap', b: 'lap', sit: 1 },
    hammer0: { l: [[-1, 0], [2, 0]], a: 'up', b: 'fwd', item: 'hammerUp' },
    hammer1: { l: [[-1, 0], [2, 0]], a: 'fwdD', b: 'fwd', item: 'hammerDn', bob: 1 },
    mine0: { l: [[-2, 0], [2, 0]], a: 'upB', b: 'up', item: 'pickUp' },
    mine1: { l: [[-2, 0], [2, 0]], a: 'fwdD', b: 'fwdD', item: 'pickDn', bob: 1 },
    fish0: { l: [[-1, 0], [1, 0]], a: 'fwd', b: 'fwd', item: 'rod' },
    fish1: { l: [[-1, 0], [1, 0]], a: 'fwdU', b: 'fwd', item: 'rod2' },
    work0: { l: [[-1, 0], [1, 0]], a: 'fwd', b: 'fwdD' },
    work1: { l: [[-1, 0], [1, 0]], a: 'fwdD', b: 'fwd', bob: 1 },
    crouch0: { l: [[0, -2], [2, -1]], a: 'fwdD', b: 'fwdD', crouch: 1 },
    crouch1: { l: [[0, -2], [2, -1]], a: 'fwd', b: 'fwdD', crouch: 1, bob: 1 },
    talk0: { l: [[-1, 0], [1, 0]], a: 'fwdU', b: 'down' },
    talk1: { l: [[-1, 0], [1, 0]], a: 'fwd', b: 'down' },
    wave0: { l: [[-1, 0], [1, 0]], a: 'up', b: 'down' },
    wave1: { l: [[-1, 0], [1, 0]], a: 'upB', b: 'down' },
    cheer0: { l: [[-1, 0], [1, 0]], a: 'up', b: 'upB' },
    cheer1: { l: [[-2, -1], [2, -1]], a: 'upB', b: 'up', bob: -2 },
    eat0: { l: [[-1, 0], [1, 0]], a: 'mouth', b: 'down' },
    eat1: { l: [[-1, 0], [1, 0]], a: 'fwd', b: 'down' },
    pray: { l: [[-1, 0], [1, 0]], a: 'pray', b: 'pray', head: 1 },
    look: { l: [[-1, 0], [1, 0]], a: 'brow', b: 'down' },
    lie: { lie: 1 },
    fall: { l: [[-2, -1], [2, 0]], a: 'up', b: 'upB' },
    carry0: { l: [[-2, 0], [2, 0]], a: 'upB', b: 'upB', item: 'load' },
    carry1: { l: [[-1, 0], [1, -1]], a: 'upB', b: 'upB', item: 'load', bob: -1 },
    carry2: { l: [[2, 0], [-2, 0]], a: 'upB', b: 'upB', item: 'load' },
    carry3: { l: [[1, -1], [-1, 0]], a: 'upB', b: 'upB', item: 'load', bob: -1 },
  };
  const ANIMS = {
    idle: ['idle0', 'idle0', 'idle1', 'idle1'], walk: ['walk0', 'walk1', 'walk2', 'walk3'], climb: ['climb0', 'climb1'],
    ladder: ['ladder0', 'ladder1'], sit: ['sit'], hammer: ['hammer0', 'hammer1'], mine: ['mine0', 'mine1'], fish: ['fish0', 'fish0', 'fish1', 'fish0'],
    work: ['work0', 'work1'], crouch: ['crouch0', 'crouch1'], talk: ['talk0', 'talk1', 'talk0', 'idle0'], wave: ['wave0', 'wave1'],
    cheer: ['cheer0', 'cheer1'], eat: ['eat0', 'eat1'], pray: ['pray'], look: ['look'], lie: ['lie'], fall: ['fall'], carry: ['carry0', 'carry1', 'carry2', 'carry3'],
  };
  // 行動 → アニメ
  const ACT2ANIM = {
    fish: 'fish', boat: 'idle', mend: 'work', tend: 'crouch', mine: 'mine', weave: 'work', cut: 'climb', hive: 'work', look: 'look', play: 'cheer',
    sit: 'sit', hammer: 'hammer', blow: 'work', sell: 'talk', hang: 'work', stir: 'work', knead: 'work', serve: 'talk', trade: 'talk', eat: 'eat',
    talk: 'talk', dance: 'cheer', pray: 'pray', drink: 'eat', swing: 'sit', watch: 'look', idle: 'idle', sleepout: 'lie', carry: 'work',
  };

  function bodyDims(age) {
    if (age === 'child') return { leg: 3, body: 3, head: 4, w: 4 };
    return { leg: 4, body: 5, head: 5, w: 5 };
  }
  function armEnd(code, sh, d, side) {
    // sh: 肩の位置。戻り値：手の位置
    const L = d.leg + d.body;
    const [sx, sy] = sh;
    switch (code) {
      case 'down': return [sx, sy + 4];
      case 'swF': return [sx + 2, sy + 3];
      case 'swB': return [sx - 2, sy + 3];
      case 'fwd': return [sx + 3, sy + 1];
      case 'fwdD': return [sx + 3, sy + 3];
      case 'fwdU': return [sx + 3, sy - 1];
      case 'up': return [sx + 1, sy - 4];
      case 'upB': return [sx - 1, sy - 4];
      case 'upW': return [sx + 2, sy - 4];
      case 'midW': return [sx + 3, sy - 1];
      case 'upL': return [sx - 2, sy - 4];
      case 'upR': return [sx + 2, sy - 4];
      case 'midL': return [sx - 2, sy - 1];
      case 'midR': return [sx + 2, sy - 1];
      case 'lap': return [sx + 2, sy + 3];
      case 'mouth': return [sx + 2, sy - 1];
      case 'pray': return [sx + 2, sy + 1];
      case 'brow': return [sx + 2, sy - 3];
    }
    return [sx, sy + 4];
  }

  function personLook(a) {
    const o = OUT[a.com];
    const lk = a.look || {};
    const skin = SKIN[(lk.skin || 0) % SKIN.length];
    let hair = HAIR[(lk.hair || 0) % HAIR.length];
    if (a.age === 'elder') hair = HAIR[6];
    return { o, skin, hair, beard: lk.beard && a.age !== 'child' && a.sex === 'm', hat: lk.hat, com: a.com, age: a.age, sex: a.sex };
  }

  // 1ポーズを小さなキャンバスに描く（足元が (8, 19)）
  function paintPerson(a, poseName) {
    const [c, g] = mk(18, 22);
    const L = personLook(a);
    const d = bodyDims(a.age);
    const pose = POSES[poseName] || POSES.idle0;
    const o = L.o;
    const fx = 8, fy = 19; // 足元
    if (pose.lie) {
      // 寝転び
      R(g, fx - 6, fy - 3, 10, 3, o.shirt);
      R(g, fx + 4, fy - 4, 4, 4, L.skin);
      R(g, fx + 4, fy - 4, 4, 1, L.hair);
      R(g, fx - 9, fy - 2, 4, 2, o.pants);
      outline(c);
      return c;
    }
    const bob = pose.bob || 0;
    const stoop = a.age === 'elder' ? 1 : 0;
    const crouch = pose.crouch ? 2 : 0;
    const sit = pose.sit ? 2 : 0;
    const hipY = fy - d.leg + crouch + sit;
    const shY = hipY - d.body + 1 + (bob > 0 ? 1 : 0);
    const bx = fx - (d.w >> 1);
    const back = !!pose.back;
    // 後ろ腕
    const shoulder = [fx + (back ? -1 : 0), shY + 1];
    const sleeve = a.com === 'bee' ? o.shirt : a.com === 'vine' ? o.hood : o.shirt;
    const sleeveB = shade(sleeve, 0.72);
    const handB = armEnd(pose.b, shoulder, d);
    if (!back) { line(g, shoulder[0], shoulder[1], handB[0], handB[1], sleeveB, 1); P(g, handB[0], handB[1], shade(L.skin, 0.8)); }
    // 足
    const legs = pose.l || [[-1, 0], [1, 0]];
    legs.forEach((lg, k) => {
      const hx = fx + (k === 0 ? -1 : 0);
      let ex = fx + lg[0], ey = fy + lg[1];
      if (pose.sit) { ex = fx + 3; ey = hipY + 1; }
      const col = k === 0 ? shade(o.pants, 0.8) : o.pants;
      if (pose.sit) {
        R(g, hx, hipY, 4, 2, col);
        R(g, hx + 3, hipY + 1, 1, 3, col);
        P(g, hx + 3, hipY + 4, o.shoe); P(g, hx + 4, hipY + 4, o.shoe);
      } else {
        line(g, hx, hipY, ex, ey - 1, col, 1);
        line(g, hx + 1, hipY, ex + 1, ey - 1, col, 1);
        R(g, ex, ey - 1, 2, 1, o.shoe);
        if (!back) P(g, ex + 2, ey - 1, o.shoe);
      }
    });
    // 体
    const bodyCol = a.com === 'bee' ? o.vest : a.com === 'vine' ? o.hood : o.shirt;
    R(g, bx + stoop, shY, d.w, hipY - shY + 1, bodyCol);
    if (a.com === 'fish') { for (let y = shY + 1; y <= hipY; y += 2) R(g, bx + stoop, y, d.w, 1, o.stripe); R(g, bx + stoop, hipY, d.w, 1, shade(o.pants, 1.1)); }
    if (a.com === 'fire') { R(g, bx + stoop + (back ? 0 : 1), shY + 1, d.w - 1, hipY - shY + 1, o.apron); P(g, bx + stoop + 2, shY + 2, shade(o.apron, 1.25)); }
    if (a.com === 'vine') { R(g, bx + stoop + d.w - 1, shY, 1, hipY - shY + 2, shade(o.hood, 0.8)); P(g, bx + stoop + d.w - 2, shY + 1, o.leaf); R(g, bx + stoop, hipY + 1, d.w, 1, o.trim); }
    if (a.com === 'bee') { for (let y = shY + 1; y <= hipY; y += 2) R(g, bx + stoop, y, d.w, 1, o.stripe); }
    // 頭
    const hd = d.head;
    const hx0 = bx + stoop + (a.age === 'elder' ? 1 : 0) - (hd === 4 ? 0 : 0);
    const hy0 = shY - hd + (pose.head ? 1 : 0);
    R(g, hx0, hy0, hd, hd, L.skin);
    if (!back) {
      // 横顔：目・鼻
      P(g, hx0 + hd - 2, hy0 + 2, '#2a1a18');
      P(g, hx0 + hd, hy0 + 2, L.skin);
      if (a.age === 'child') P(g, hx0 + hd - 1, hy0 + 3, shade(L.skin, 0.88));
      // 髪（後ろと上）
      R(g, hx0, hy0, hd, 1, L.hair);
      R(g, hx0, hy0, 2, hd - 1, L.hair);
      if (L.sex === 'f' && a.com !== 'vine') R(g, hx0 - 1, hy0 + 1, 1, hd + 1, L.hair);
      if (L.beard) { R(g, hx0 + 2, hy0 + hd - 1, hd - 1, 2, L.hair); P(g, hx0 + hd - 1, hy0 + hd, L.hair); }
      if (a.com === 'fire') { P(g, hx0 + hd - 2, hy0 + 3, o.soot); }
    } else {
      R(g, hx0, hy0, hd, hd - 1, L.hair);
    }
    // 帽子・頭飾り
    if (a.com === 'fish') {
      const hc = L.hat ? o.hat : o.hat2;
      R(g, hx0 - (hd === 5 ? 0 : 0), hy0 - 1, hd, 2, hc);
      R(g, hx0, hy0 + 1, hd, 1, shade(hc, 0.75));
      P(g, hx0 + 1, hy0 - 2, shade(hc, 1.2));
    } else if (a.com === 'fire') {
      R(g, hx0, hy0 + 1, hd, 1, o.strap);
      if (!back) { P(g, hx0 + hd - 2, hy0 + 1, o.lens); P(g, hx0 + hd - 1, hy0 + 1, shade(o.lens, 1.2)); }
      if (L.sex === 'f') R(g, hx0 - 1, hy0 + 1, 1, 3, L.hair);
    } else if (a.com === 'vine') {
      R(g, hx0 - 1, hy0 - 1, hd + 1, 2, o.hood);
      R(g, hx0 - 1, hy0, 2, hd, o.hood);
      P(g, hx0 + hd - 1, hy0 - 1, o.leaf);
      P(g, hx0 + 1, hy0 - 2, o.leaf);
      if (L.sex === 'f') { P(g, hx0 - 1, hy0 + hd, L.hair); P(g, hx0 - 1, hy0 + hd + 1, L.hair); }
    } else if (a.com === 'bee') {
      R(g, hx0 - 1, hy0 - 1, hd + 3, 1, o.hat);
      R(g, hx0, hy0 - 2, hd, 1, o.hat2);
      R(g, hx0 + 1, hy0 - 3, hd - 2, 1, o.hat);
    }
    // 前腕と持ち物
    const handF = armEnd(pose.a, [shoulder[0] + (back ? 2 : 0), shoulder[1]], d);
    line(g, shoulder[0] + (back ? 2 : 0), shoulder[1], handF[0], handF[1], back ? sleeveB : shade(sleeve, 1.08), 1);
    P(g, handF[0], handF[1], L.skin);
    if (back) {
      const hb2 = armEnd(pose.b, [shoulder[0] - 1, shoulder[1]], d);
      line(g, shoulder[0] - 1, shoulder[1], hb2[0], hb2[1], sleeveB, 1);
      P(g, hb2[0], hb2[1], L.skin);
    }
    drawItem(g, pose.item, handF, a);
    if (a.age === 'elder' && !pose.item && !back && !pose.sit && !pose.wall) {
      // 杖
      line(g, handF[0] + 1, handF[1], handF[0] + 2, fy - 1, '#7a5a38', 1);
    }
    outline(c);
    return c;
  }

  function drawItem(g, item, h, a) {
    if (!item) return;
    const [x, y] = h;
    const wood = '#7d5432', iron = '#8a8f98';
    if (item === 'hammerUp') { line(g, x, y, x, y - 3, wood); R(g, x - 1, y - 5, 3, 2, iron); }
    else if (item === 'hammerDn') { line(g, x, y, x + 3, y, wood); R(g, x + 3, y - 1, 2, 3, iron); }
    else if (item === 'pickUp') { line(g, x, y, x - 1, y - 4, wood); line(g, x - 3, y - 4, x + 1, y - 5, iron); }
    else if (item === 'pickDn') { line(g, x, y, x + 3, y + 1, wood); line(g, x + 3, y - 1, x + 4, y + 3, iron); }
    else if (item === 'rod') { line(g, x, y, x + 6, y - 7, wood); }
    else if (item === 'rod2') { line(g, x, y, x + 5, y - 8, wood); }
    else if (item === 'load') { R(g, x - 3, y - 4, 6, 4, '#9a7044'); R(g, x - 3, y - 4, 6, 1, '#c09060'); }
  }

  // 住民ごとのスプライト（ポーズ名 → キャンバス）
  const cache = new Map();
  function sprite(a, pose) {
    const key = a.id + '|' + pose + '|' + a.age;
    let c = cache.get(key);
    if (!c) { c = paintPerson(a, pose); cache.set(key, c); }
    return c;
  }
  function clearSpriteCache() { cache.clear(); }

  // 肖像（パネル用・大きめ）
  function portrait(a, size) {
    const [c, g] = mk(24, 24);
    const L = personLook(a);
    const o = L.o;
    // 肩
    const body = a.com === 'bee' ? o.vest : a.com === 'vine' ? o.hood : o.shirt;
    R(g, 4, 17, 16, 7, body);
    if (a.com === 'fish') for (let y = 18; y < 24; y += 2) R(g, 4, y, 16, 1, o.stripe);
    if (a.com === 'fire') R(g, 7, 18, 10, 6, o.apron);
    if (a.com === 'vine') { R(g, 4, 17, 16, 2, o.hood); P(g, 15, 19, o.leaf); P(g, 16, 19, o.leaf); }
    if (a.com === 'bee') for (let y = 18; y < 24; y += 2) R(g, 4, y, 16, 1, o.stripe);
    R(g, 10, 15, 4, 3, shade(L.skin, 0.9));
    // 顔
    const s = a.age === 'child' ? 1 : 0;
    R(g, 7 + s, 5 + s * 2, 10 - s * 2, 11 - s, L.skin);
    R(g, 6 + s, 8 + s, 1, 3, L.skin); R(g, 17 - s, 8 + s, 1, 3, L.skin);
    P(g, 10, 10, '#2a1a18'); P(g, 14, 10, '#2a1a18');
    P(g, 10, 9, '#fff');
    R(g, 11, 13, 2, 1, shade(L.skin, 0.75));
    if (a.age === 'child') { P(g, 9, 12, '#f08a7a'); P(g, 15, 12, '#f08a7a'); }
    R(g, 7 + s, 4 + s * 2, 10 - s * 2, 3, L.hair);
    R(g, 6 + s, 5 + s * 2, 2, 5, L.hair); R(g, 16 - s, 5 + s * 2, 2, 5, L.hair);
    if (L.sex === 'f') { R(g, 5 + s, 7, 2, 8, L.hair); R(g, 17 - s, 7, 2, 8, L.hair); }
    if (L.beard) { R(g, 8, 13, 8, 3, L.hair); R(g, 9, 16, 6, 1, L.hair); R(g, 11, 13, 2, 1, shade(L.skin, 0.75)); }
    if (a.age === 'elder') { R(g, 9, 8, 2, 1, shade(L.skin, 0.8)); R(g, 13, 8, 2, 1, shade(L.skin, 0.8)); }
    if (a.com === 'fish') { const hc = L.hat ? o.hat : o.hat2; R(g, 6, 2 + s * 2, 12, 4, hc); R(g, 6, 5 + s * 2, 12, 1, shade(hc, 0.7)); P(g, 11, 1 + s * 2, shade(hc, 1.3)); P(g, 12, 1 + s * 2, shade(hc, 1.3)); }
    if (a.com === 'fire') { R(g, 6, 6 + s * 2, 12, 2, o.strap); R(g, 8, 5 + s * 2, 3, 3, o.lens); R(g, 13, 5 + s * 2, 3, 3, o.lens); P(g, 9, 6 + s * 2, '#fff'); P(g, 14, 6 + s * 2, '#fff'); P(g, 15, 12, o.soot); }
    if (a.com === 'vine') { R(g, 5, 2 + s * 2, 14, 4, o.hood); R(g, 4, 5, 3, 12, o.hood); R(g, 17, 5, 3, 12, o.hood); P(g, 12, 1 + s * 2, o.leaf); P(g, 13, 2 + s * 2, o.leaf); }
    if (a.com === 'bee') { R(g, 3, 4 + s * 2, 18, 2, o.hat); R(g, 7, 1 + s * 2, 10, 3, o.hat2); R(g, 7, 3 + s * 2, 10, 1, '#7a5a2a'); }
    outline(c, [30, 22, 26, 255]);
    return c;
  }

  // ---------------- 小さなアイコン（吹き出し用 7x7） ----------------
  const ICONS = {};
  function icon(name) {
    if (ICONS[name]) return ICONS[name];
    const [c, g] = mk(9, 9);
    const k = '#2a1d1d';
    switch (name) {
      case '!': R(g, 4, 1, 1, 5, '#e0473a'); P(g, 4, 7, '#e0473a'); break;
      case '?': R(g, 3, 1, 3, 1, '#4a7ad0'); P(g, 6, 2, '#4a7ad0'); P(g, 5, 3, '#4a7ad0'); P(g, 4, 4, '#4a7ad0'); P(g, 4, 6, '#4a7ad0'); break;
      case 'heart': R(g, 2, 2, 2, 2, '#e8546a'); R(g, 5, 2, 2, 2, '#e8546a'); R(g, 1, 3, 7, 2, '#e8546a'); R(g, 2, 5, 5, 1, '#e8546a'); R(g, 3, 6, 3, 1, '#e8546a'); P(g, 4, 7, '#e8546a'); P(g, 2, 3, '#ffb0bc'); break;
      case 'note': R(g, 5, 1, 1, 5, k); R(g, 5, 1, 3, 1, k); R(g, 3, 5, 3, 2, k); break;
      case 'talk': R(g, 1, 2, 7, 4, '#fff'); P(g, 2, 6, '#fff'); R(g, 2, 3, 1, 1, k); R(g, 4, 3, 1, 1, k); R(g, 6, 3, 1, 1, k); break;
      case 'star': P(g, 4, 0, '#ffd84a'); R(g, 3, 2, 3, 3, '#ffd84a'); R(g, 1, 3, 7, 1, '#ffd84a'); P(g, 2, 6, '#ffd84a'); P(g, 6, 6, '#ffd84a'); R(g, 4, 1, 1, 6, '#ffd84a'); P(g, 4, 3, '#fff6c0'); break;
      case 'sad': R(g, 2, 2, 5, 5, '#8ab0d8'); P(g, 3, 4, k); P(g, 5, 4, k); R(g, 3, 6, 3, 1, k); break;
      case 'sweat': R(g, 4, 2, 2, 4, '#8fd0f0'); P(g, 3, 4, '#8fd0f0'); P(g, 4, 1, '#8fd0f0'); break;
      case 'cough': R(g, 1, 3, 3, 3, '#a8a8a8'); R(g, 4, 2, 3, 3, '#c8c8c8'); R(g, 3, 5, 3, 2, '#909090'); break;
      case 'zzz': R(g, 1, 1, 4, 1, '#cfe0ff'); P(g, 3, 2, '#cfe0ff'); P(g, 2, 3, '#cfe0ff'); R(g, 1, 4, 4, 1, '#cfe0ff'); R(g, 5, 5, 3, 1, '#cfe0ff'); P(g, 6, 6, '#cfe0ff'); R(g, 5, 7, 3, 1, '#cfe0ff'); break;
      case 'hook': R(g, 5, 0, 1, 5, '#b8c0c8'); R(g, 2, 5, 4, 1, '#b8c0c8'); P(g, 2, 4, '#b8c0c8'); P(g, 2, 3, '#b8c0c8'); break;
      case 'fish': R(g, 1, 3, 5, 3, '#7ab0d8'); P(g, 6, 2, '#7ab0d8'); P(g, 6, 6, '#7ab0d8'); R(g, 7, 3, 1, 3, '#7ab0d8'); P(g, 2, 3, k); R(g, 1, 5, 5, 1, '#5a88b0'); break;
      case 'rope': for (let i = 0; i < 6; i++) P(g, 1 + i, 1 + i, i % 2 ? '#c8a060' : '#8a6a3a'); for (let i = 0; i < 6; i++) P(g, 2 + i, 1 + i, '#a8804a'); break;
      case 'tool': R(g, 4, 3, 1, 5, '#7d5432'); R(g, 2, 1, 5, 2, '#9aa0a8'); break;
      case 'glass': R(g, 3, 1, 3, 1, '#4a4a4a'); R(g, 2, 2, 5, 5, '#5ac0e8'); P(g, 3, 3, '#d0f4ff'); R(g, 3, 7, 3, 1, '#4a4a4a'); break;
      case 'cloth': R(g, 1, 2, 7, 5, '#b05aa8'); R(g, 1, 4, 7, 1, '#e0a0d8'); break;
      case 'honey': R(g, 2, 2, 5, 5, '#e8a830'); R(g, 3, 1, 3, 1, '#8a6a3a'); P(g, 3, 3, '#ffe08a'); break;
      case 'bread': R(g, 1, 3, 7, 4, '#c8823a'); R(g, 2, 2, 5, 1, '#c8823a'); P(g, 3, 3, '#f0c080'); P(g, 5, 3, '#f0c080'); break;
      case 'ore': R(g, 2, 3, 5, 4, '#8a8a90'); P(g, 3, 4, '#ffd84a'); P(g, 5, 5, '#6ad0f0'); break;
      case 'vine': for (let i = 0; i < 7; i++) P(g, 1 + i, 4 + Math.round(Math.sin(i) * 2), '#5aa040'); P(g, 3, 2, '#8ad060'); P(g, 6, 6, '#8ad060'); break;
      case 'flour': R(g, 2, 2, 5, 6, '#ece4d0'); R(g, 3, 1, 3, 1, '#c8b890'); break;
      case 'chalk': R(g, 1, 1, 7, 7, 'rgba(255,255,255,0.15)'); line(g, 2, 6, 4, 2, '#f8f4e8'); line(g, 4, 2, 6, 6, '#f8f4e8'); R(g, 3, 5, 3, 1, '#f8f4e8'); break;
      case 'box': R(g, 2, 2, 5, 5, '#9a7044'); break;
    }
    ICONS[name] = c;
    return c;
  }

  FM.Art = { mk, R, P, line, circ, shade, outline, sprite, portrait, icon, POSES, ANIMS, ACT2ANIM, clearSpriteCache, SKIN, HAIR, OUT };
})(window);
