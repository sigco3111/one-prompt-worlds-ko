// ふみあと崖町 ― 地形・構造物・経路探索（DOMに依存しない）
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, T = D.T, U = FM.U;
  const W = D.W, H = D.H, N = W * H, SEA = D.SEA;

  // セルの性質ビット
  const PASS = 1, STAND = 2, CLIMB = 4, LADDER = 8, STAIR = 16, LIFT = 32, PLAT = 64, BFLOOR = 128;
  // 移動の種類
  const M = { WALK: 0, STEPUP: 1, STEPDOWN: 2, DROP: 3, CLIMBUP: 4, CLIMBDOWN: 5, MANTLE: 6, DESCEND: 7, JUMP: 8, STAIR: 9, LADDER: 10, LIFT: 11, HOP: 12 };
  const CLIMBISH = [false, false, false, false, true, true, true, true, true, false, false, false, false];

  const idx = (x, y) => y * W + x;
  const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

  function isSolidTer(t) { return t !== T.AIR && t !== T.WATER; }
  function isClimbTer(t) { return t === T.ROCK || t === T.SOIL || t === T.ORE || t === T.RUBBLE || t === T.SAND; }

  function create(seed) {
    const w = {
      seed: seed || 1,
      ter: new Uint8Array(N), bg: new Uint8Array(N),
      bOcc: new Int16Array(N).fill(-1), sOcc: new Int16Array(N).fill(-1),
      F: new Uint8Array(N), links: new Array(N).fill(null),
      structs: new Map(), nextId: 1, ver: 1,
      props: [], spots: [], plumes: [], warm: new Map(),
      longBridge: false,
    };
    gen(w);
    recompute(w);
    return w;
  }

  // ---------------- 地形の生成 ----------------
  function faceX(y) {
    if (y <= 46) return 76;
    if (y <= 56) return 68;
    if (y <= 70) return 62;
    if (y <= 86) return 58;
    return 55;
  }

  function carve(w, x0, y0, x1, y1, bg) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inb(x, y)) continue;
      w.ter[idx(x, y)] = T.AIR; w.bg[idx(x, y)] = bg === undefined ? 1 : bg;
    }
  }

  function gen(w) {
    const ter = w.ter, bg = w.bg;
    ter.fill(T.AIR); bg.fill(0);
    // 海底と浜
    for (let x = 0; x < 56; x++) {
      const top = x < 14 ? Math.round(99 + (14 - x) * 0.95) : 99;
      for (let y = top; y < H; y++) ter[idx(x, y)] = (y < top + 5) ? T.SAND : T.ROCK;
    }
    // 崖の本体
    for (let y = 26; y < H; y++) {
      const fx = faceX(y);
      for (let x = fx; x < W; x++) {
        if (x >= 158 && x <= 166 && y <= 79) continue; // 裂け谷
        ter[idx(x, y)] = T.ROCK;
      }
    }
    for (let y = 99; y < 104; y++) for (let x = 55; x < 60; x++) ter[idx(x, y)] = T.ROCK;
    // 崖上の土
    for (let x = 76; x < W; x++) {
      if (x >= 156 && x <= 166) continue;
      for (let y = 26; y <= 28; y++) if (ter[idx(x, y)] === T.ROCK) ter[idx(x, y)] = T.SOIL;
    }
    // 小さな丘（崖上）
    for (let x = 101; x <= 109; x++) { ter[idx(x, 25)] = T.SOIL; }
    for (let x = 174; x <= 179; x++) { ter[idx(x, 25)] = T.SOIL; }
    // 玄武岩の帯（L3→L4 はよじ登れない）
    for (let y = 47; y <= 56; y++) for (let x = 68; x <= 70; x++) ter[idx(x, y)] = T.BASALT;
    // 裂け谷の西壁
    for (let y = 27; y <= 82; y++) for (let x = 155; x <= 157; x++) ter[idx(x, y)] = T.BASALT;
    for (let x = 155; x <= 157; x++) ter[idx(x, 26)] = T.BASALT;
    // 岩のアーチ（浜）
    for (let y = 91; y <= 95; y++) for (let x = 44; x <= 51; x++) ter[idx(x, y)] = T.ROCK;
    for (let x = 45; x <= 50; x++) ter[idx(x, 90)] = T.ROCK;
    carve(w, 44, 96, 51, 98, 2);
    // 坑道：入口・炉の広間・東の坑道・縦穴・下の坑道
    carve(w, 62, 69, 71, 70);
    carve(w, 72, 63, 87, 70);
    for (let y = 57; y <= 70; y++) for (let x = 70; x <= 89; x++) {
      const dx = (x - 79.5) / 8.7, dy = (y - 66.5) / 6.8;
      if (dx * dx + dy * dy <= 1 && y <= 70) carve(w, x, y, x, y);
    }
    carve(w, 88, 69, 119, 70);
    carve(w, 118, 71, 118, 81);
    carve(w, 96, 82, 131, 83);
    carve(w, 128, 80, 131, 81); // 深い坑道の奥（新しい火使いが来る）
    // 炉の煙突（よじ登れない熱い割れ目）
    for (let y = 26; y < H; y++) {
      const i = idx(80, y);
      if (ter[i] === T.AIR) break;
      ter[i] = T.VENT;
    }
    // 崩れた古い坑道（瓦礫・安く掘れる）
    for (let x = 85; x <= 86; x++) for (let y = 30; y < H; y++) {
      const i = idx(x, y);
      if (ter[i] !== T.ROCK) break;
      ter[i] = T.RUBBLE;
    }
    // 鉱脈
    const ores = [[92, 68], [93, 68], [101, 71], [106, 68], [107, 68], [113, 71], [104, 81], [105, 81], [116, 84], [122, 81], [123, 81], [127, 84], [74, 62], [86, 63]];
    for (const [x, y] of ores) if (ter[idx(x, y)] === T.ROCK) ter[idx(x, y)] = T.ORE;
    // 蜂飼いの岩窟
    carve(w, 167, 38, 172, 40, 2);
    carve(w, 167, 50, 172, 52, 2);
    carve(w, 167, 62, 173, 64, 2);
    // 海
    for (let y = SEA; y < H; y++) for (let x = 0; x < W; x++) if (ter[idx(x, y)] === T.AIR) ter[idx(x, y)] = T.WATER;

    genProps(w);
    genNature(w);
  }

  function genProps(w) {
    const P = w.props;
    const add = (k, x, y, o) => P.push(Object.assign({ k, x, y }, o || {}));
    // 浜
    add('boat', 9, 99, { v: 0 }); add('boat', 2, 99, { v: 1, away: 1 });
    add('netpole', 40, 98); add('netpole', 43, 98);
    add('campfire', 28, 98); add('basket', 31, 98); add('crates', 22, 98);
    add('shell', 47, 98); add('rocks', 52, 98); add('driftwood', 12, 98);
    add('tidepool', 53, 98);
    // 崖の中腹
    add('nest', 74, 35); add('vines', 75, 30, { h: 14 }); add('grass', 56, 86); add('grass', 65, 56); add('grass', 71, 46);
    add('torch', 61, 70);
    // 坑道
    add('hearth', 79, 70); add('cart', 100, 70); add('cart', 110, 83); add('beam', 90, 70); add('beam', 98, 70); add('beam', 108, 70); add('beam', 116, 70);
    add('beam', 100, 83); add('beam', 112, 83); add('beam', 124, 83); add('mushroom', 104, 83); add('mushroom', 129, 83);
    add('oldbeam', 85, 60);
    // 崖上
    add('tree', 78, 25, { s: 0, wind: 1 }); add('vane', 86, 25); add('stones', 90, 25); add('stones', 82, 25);
    add('pole', 81, 25, { com: 'fish' }); add('pole', 84, 25, { com: 'fire' }); add('pole', 89, 25, { com: 'vine' }); add('pole', 92, 25, { com: 'bee' });
    add('bush', 96, 25); add('tree', 99, 25, { s: 1 }); add('tree', 112, 25, { s: 1 }); add('bush', 117, 25); add('flowers', 114, 25); add('flowers', 105, 24);
    add('tree', 124, 25, { s: 2 }); add('bigtree', 145, 25); add('tree', 133, 25, { s: 2 }); add('tree', 152, 25, { s: 2 });
    add('frame', 135, 25); add('frame', 142, 25); add('bush', 127, 25); add('flowers', 149, 25);
    add('vinerope', 157, 25);
    // 裂け谷と東
    add('pool', 162, 79); add('mushroom', 159, 79); add('fern', 164, 79);
    add('hive', 171, 40); add('hive', 172, 52); add('hive', 172, 64); add('hive', 181, 25); add('hive', 189, 25);
    add('ruinmill', 185, 25); add('flowers', 176, 24); add('flowers', 183, 25); add('flowers', 192, 25); add('flowers', 196, 25); add('tree', 198, 25, { s: 1 });
  }

  // 最初からある家と道（壊せない）
  function genNature(w) {
    const nat = (o) => addStruct(w, Object.assign({ nature: true }, o), true);
    // 漁師の家（砂の上）
    nat({ kind: 'building', type: 'house', x: 16, y: 96, com: 'fish', style: 'fish' });
    nat({ kind: 'building', type: 'house', x: 23, y: 96, com: 'fish', style: 'fish' });
    nat({ kind: 'building', type: 'house', x: 35, y: 96, com: 'fish', style: 'fish' });
    // 桟橋
    nat({ kind: 'plat', cells: rangeH(4, 13, 98), pier: 1 });
    // 火使いの岩室
    nat({ kind: 'building', type: 'house', x: 72, y: 68, com: 'fire', style: 'cave' });
    nat({ kind: 'building', type: 'house', x: 85, y: 68, com: 'fire', style: 'cave' });
    // 古いはしご（縦穴）
    nat({ kind: 'ladder', cells: rangeV(118, 70, 83), old: 1 });
    // 蔦編みの家
    nat({ kind: 'building', type: 'house', x: 128, y: 23, com: 'vine', style: 'vine' });
    nat({ kind: 'building', type: 'house', x: 137, y: 23, com: 'vine', style: 'vine' });
    // 大樹の上の巣箱の家
    nat({ kind: 'plat', cells: rangeH(144, 146, 21), branch: 1 });
    nat({ kind: 'building', type: 'house', x: 144, y: 19, com: 'vine', style: 'pod' });
    nat({ kind: 'ladder', cells: rangeV(147, 21, 25), rope: 1 });
    // 蜂飼い
    nat({ kind: 'building', type: 'house', x: 169, y: 38, com: 'bee', style: 'bee' });
    nat({ kind: 'building', type: 'house', x: 169, y: 50, com: 'bee', style: 'bee' });
    nat({ kind: 'ladder', cells: rangeV(166, 25, 79), rope: 1 });

    // 仕事・遊び・集まりの場所
    const S = w.spots;
    const sp = (id, kind, com, x, y, o) => S.push(Object.assign({ id, kind, com, x, y }, o || {}));
    sp('pier', 'work', 'fish', 5, 98, { act: 'fish', label: "선착장에서 낚시" });
    sp('pier2', 'work', 'fish', 8, 98, { act: 'fish', label: "선착장에서 낚시" });
    sp('boat', 'work', 'fish', 10, 98, { act: 'boat', label: "배로 먼바다에" });
    sp('nets', 'work', 'fish', 41, 98, { act: 'mend', label: "그물 손질" });
    sp('fishhub', 'shop', 'fish', 31, 98, { sells: ['fish'], label: "해변의 물고기 바구니" });
    sp('campfire', 'social', 'fish', 28, 98, { label: "해변 모닥불" });
    sp('lookout', 'play', 'fish', 56, 86, { act: 'look', label: "바위턱에서 바다 바라보기", view: 1 });
    sp('shore', 'play', 'fish', 48, 98, { act: 'play', label: "아치 아래서 조개 줍기" });
    sp('hearth', 'work', 'fire', 78, 70, { act: 'tend', label: "화로 지키기" });
    sp('hearthS', 'social', 'fire', 81, 70, { label: "화롯가" });
    sp('ore1', 'work', 'fire', 93, 70, { act: 'mine', label: "광석 캐기" });
    sp('ore2', 'work', 'fire', 107, 70, { act: 'mine', label: "광석 캐기" });
    sp('ore3', 'work', 'fire', 105, 83, { act: 'mine', label: "아래 갱도에서 광석 캐기" });
    sp('ore4', 'work', 'fire', 123, 83, { act: 'mine', label: "아래 갱도에서 광석 캐기" });
    sp('porch', 'play', 'fire', 59, 70, { act: 'look', label: "갱도 입구에서 바다 보기", view: 1 });
    sp('sky', 'play', 'fire', 64, 56, { act: 'look', label: "바위턱에서 하늘 보기", view: 1 });
    sp('frame1', 'work', 'vine', 134, 25, { act: 'weave', label: "덩굴 짜기" });
    sp('frame2', 'work', 'vine', 141, 25, { act: 'weave', label: "덩굴 짜기" });
    sp('vinehub', 'shop', 'vine', 136, 25, { sells: ['rope'], label: "덩굴 직조공의 밧줄걸이" });
    sp('vines', 'work', 'vine', 75, 36, { act: 'cut', label: "절벽 덩굴 베기", climbSpot: 1 });
    sp('vines2', 'work', 'vine', 75, 42, { act: 'cut', label: "절벽 덩굴 베기", climbSpot: 1 });
    sp('treeS', 'social', 'vine', 140, 25, { label: "큰 나무 아래" });
    sp('rim', 'play', 'vine', 154, 25, { act: 'look', label: "골짜기 너머를 보다" });
    sp('plazaStone', 'rest', null, 83, 25, { act: 'sit', label: "광장의 돌에 앉기", view: 1 });
    sp('hive1', 'work', 'bee', 172, 40, { act: 'hive', label: "벌통 돌보기" });
    sp('hive2', 'work', 'bee', 181, 25, { act: 'hive', label: "들판 벌통" });
    sp('hive3', 'work', 'bee', 189, 25, { act: 'hive', label: "들판 벌통" });
    sp('beehub', 'shop', 'bee', 168, 40, { sells: ['honey'], label: "꿀 선반" });
    sp('beeS', 'social', 'bee', 170, 40, { label: "바위 굴의 거실" });
    sp('meadow', 'play', 'bee', 177, 24, { act: 'play', label: "들판에서 나비 보기" });
    sp('eastrim', 'play', 'bee', 167, 25, { act: 'look', label: "골짜기 너머를 보다" });
  }

  function rangeH(x0, x1, y) { const a = []; for (let x = x0; x <= x1; x++) a.push([x, y]); return a; }
  function rangeV(x, y0, y1) { const a = []; for (let y = y0; y <= y1; y++) a.push([x, y]); return a; }

  // ---------------- セルの性質 ----------------
  function solidAt(w, x, y) {
    if (!inb(x, y)) return true;
    const i = idx(x, y);
    if (isSolidTer(w.ter[i])) return true;
    const b = w.bOcc[i];
    if (b >= 0) { const s = w.structs.get(b); return y < s.y + s.h - 1; }
    return false;
  }
  function climbFaceAt(w, x, y) {
    if (!inb(x, y)) return false;
    const i = idx(x, y);
    if (isClimbTer(w.ter[i])) return true;
    const b = w.bOcc[i];
    if (b >= 0) { const s = w.structs.get(b); return y < s.y + s.h - 1; }
    return false;
  }
  function passAt(w, x, y) { return inb(x, y) && (w.F[idx(x, y)] & PASS) !== 0; }

  function recompute(w) {
    const F = w.F, ter = w.ter;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = idx(x, y);
      let f = 0;
      const t = ter[i];
      if (t === T.AIR) {
        const b = w.bOcc[i];
        let pass = true, floor = false;
        if (b >= 0) {
          const s = w.structs.get(b);
          if (y < s.y + s.h - 1) pass = false; else floor = true;
        }
        if (pass) {
          f |= PASS;
          if (floor) f |= BFLOOR;
          const sid = w.sOcc[i];
          if (sid >= 0) {
            const s = w.structs.get(sid);
            const k = s.cellKind ? s.cellKind.get(i) : s.kind;
            if (k === 'stairs') f |= STAIR;
            else if (k === 'ladder') f |= LADDER;
            else if (k === 'lift') f |= LIFT;
            else if (k === 'plat') f |= PLAT | STAND;
          }
          if (solidAt(w, x, y + 1)) f |= STAND;
          if (climbFaceAt(w, x - 1, y) || climbFaceAt(w, x + 1, y)) f |= CLIMB;
        }
      }
      F[i] = f;
    }
    buildLinks(w);
    computePlumes(w);
    w.ver++;
  }

  function addLink(w, a, b, m) {
    (w.links[a] || (w.links[a] = [])).push(b, m);
  }

  function isNode(w, i) {
    const f = w.F[i];
    return (f & (STAND | LADDER | LIFT | STAIR | PLAT)) !== 0;
  }

  function buildLinks(w) {
    w.links.fill(null);
    for (const s of w.structs.values()) {
      if (s.kind === 'stairs') {
        const c = s.cells, d = s.dir;
        for (let k = 0; k < c.length - 1; k++) {
          const a = idx(c[k][0], c[k][1]), b = idx(c[k + 1][0], c[k + 1][1]);
          addLink(w, a, b, M.STAIR); addLink(w, b, a, M.STAIR);
        }
        const B = c[0], Tp = c[c.length - 1];
        const ex = B[0] - d, ey = B[1];
        if (inb(ex, ey) && isNode(w, idx(ex, ey))) { const a = idx(ex, ey), b = idx(B[0], B[1]); addLink(w, a, b, M.STAIR); addLink(w, b, a, M.STAIR); }
        const tx = Tp[0] + d, ty = Tp[1] - 1;
        if (inb(tx, ty) && isNode(w, idx(tx, ty))) { const a = idx(tx, ty), b = idx(Tp[0], Tp[1]); addLink(w, a, b, M.STAIR); addLink(w, b, a, M.STAIR); }
      } else if (s.kind === 'ladder' || s.kind === 'lift') {
        const m = s.kind === 'ladder' ? M.LADDER : M.LIFT;
        const c = s.cells; // 上から下
        for (let k = 0; k < c.length - 1; k++) {
          const a = idx(c[k][0], c[k][1]), b = idx(c[k + 1][0], c[k + 1][1]);
          addLink(w, a, b, m); addLink(w, b, a, m);
        }
        const conn = (k) => {
          const [x, y] = c[k];
          const a = idx(x, y);
          for (const dx of [-1, 1]) {
            const nx = x + dx;
            if (!inb(nx, y)) continue;
            const b = idx(nx, y);
            const f = w.F[b];
            const hm = s.kind === 'ladder' ? M.WALK : M.LIFT;
            if ((f & STAND) && !(w.sOcc[b] === s.id)) { addLink(w, a, b, hm); addLink(w, b, a, hm); }
          }
        };
        if (s.kind === 'ladder') { for (let k = 0; k < c.length; k++) conn(k); }
        else { conn(0); conn(c.length - 1); }
        const bot = c[c.length - 1], top = c[0];
        if (inb(bot[0], bot[1] + 1)) {
          const b = idx(bot[0], bot[1] + 1);
          if ((w.F[b] & STAND) && w.sOcc[b] !== s.id) { const a = idx(bot[0], bot[1]); addLink(w, a, b, m); addLink(w, b, a, m); }
        }
        if (inb(top[0], top[1] - 1)) {
          const b = idx(top[0], top[1] - 1);
          if ((w.F[b] & STAND) && w.sOcc[b] !== s.id) { const a = idx(top[0], top[1]); addLink(w, a, b, m); addLink(w, b, a, m); }
        }
      }
    }
  }

  // ---------------- 経路探索 ----------------
  const PROF = {
    adult: { walk: 0.385, stepUp: 0.62, stepDown: 0.5, drop: 0.55, maxDrop: 3, climbUp: 1.1, climbDown: 0.85, mantle: 1.0, jump: 1.7, stair: 0.5, ladder: 0.55, lift: 0.2, board: 0.9, climb: true, ladderOK: true, courage: 99, hx: 0.28, hy: 0.18 },
    child: { walk: 0.33, stepUp: 0.5, stepDown: 0.42, drop: 0.45, maxDrop: 3, climbUp: 0.9, climbDown: 0.7, mantle: 0.8, jump: 1.3, stair: 0.42, ladder: 0.48, lift: 0.2, board: 0.9, climb: true, ladderOK: true, courage: 99, hx: 0.25, hy: 0.18 },
    elder: { walk: 0.6, stepUp: 0.95, stepDown: 0.8, drop: 9, maxDrop: 1, climbUp: 99, climbDown: 99, mantle: 99, jump: 99, stair: 0.8, ladder: 99, lift: 0.2, board: 0.9, climb: false, ladderOK: false, courage: 0, hx: 0.3, hy: 0.18 },
  };
  function profFor(age, courage) {
    const p = Object.assign({}, PROF[age] || PROF.adult);
    if (courage !== undefined && age === 'child') p.courage = courage;
    return p;
  }

  const SR = {
    g: new Float32Array(N), came: new Int32Array(N), cm: new Uint8Array(N),
    stamp: new Int32Array(N), closed: new Int32Array(N), run: new Uint8Array(N),
    cur: 0, heap: new U.Heap(4096),
  };

  // 汎用探索：goal(i) が真になる最初のセル（A* は tx,ty の指定時）
  function search(w, start, prof, opt) {
    const F = w.F, links = w.links;
    const S = SR; S.cur++;
    const st = S.cur;
    const g = S.g, came = S.came, cm = S.cm, stamp = S.stamp, closed = S.closed, run = S.run;
    const heap = S.heap; heap.clear();
    const maxCost = opt.maxCost || 1e9;
    const goalIdx = opt.goal !== undefined ? opt.goal : -1;
    const goalSet = opt.goalSet || null;
    const tx = goalIdx >= 0 ? goalIdx % W : 0, ty = goalIdx >= 0 ? (goalIdx / W) | 0 : 0;
    const useH = goalIdx >= 0;
    const hx = prof.hx, hy = prof.hy;
    const night = opt.night ? 1.6 : 1;
    const courage = prof.courage;
    g[start] = 0; stamp[start] = st; came[start] = -1; cm[start] = 0; run[start] = 0;
    heap.push(start, 0);
    let found = -1, expanded = 0;
    const field = opt.field || null;
    while (heap.n > 0) {
      const c = heap.pop();
      if (closed[c] === st) continue;
      closed[c] = st;
      expanded++;
      const gc = g[c];
      if (field) field[c] = gc;
      if (c === goalIdx || (goalSet && goalSet[c])) { found = c; break; }
      if (gc > maxCost) break;
      const x = c % W, y = (c / W) | 0;
      const f = F[c];
      const rc = run[c];
      // 隣を試す
      const tryN = (n, cost, m) => {
        if (closed[n] === st) return;
        const climbish = CLIMBISH[m];
        let r = 0;
        if (climbish) { r = rc + (m === M.JUMP ? 2 : 1); if (r > courage) return; }
        const ng = gc + cost;
        if (stamp[n] !== st || ng < g[n]) {
          stamp[n] = st; g[n] = ng; came[n] = c; cm[n] = m; run[n] = r;
          let h = 0;
          if (useH) { const nx = n % W, ny = (n / W) | 0; h = (Math.abs(nx - tx) * hx + Math.abs(ny - ty) * hy); }
          heap.push(n, ng + h);
        }
      };
      const stand = (f & STAND) !== 0;
      const climb = prof.climb && (f & CLIMB) !== 0;
      if (stand) {
        for (let dx = -1; dx <= 1; dx += 2) {
          const nx = x + dx;
          if (nx < 0 || nx >= W) continue;
          const n = c + dx;
          const fn = F[n];
          if (fn & STAND) tryN(n, prof.walk, M.WALK);
          else if (!(fn & PASS) && w.bOcc[n] >= 0 && y + 1 < H && (F[n + W] & STAND)) {
            // 建物の床へ一段下りる
            tryN(n + W, prof.stepDown, M.STEPDOWN);
          } else if (fn & PASS) {
            // 段差を下りる・飛び降りる
            if (y + 1 < H && (F[n + W] & STAND)) tryN(n + W, prof.stepDown, M.STEPDOWN);
            else if (prof.maxDrop >= 2) {
              for (let k = 2; k <= prof.maxDrop + 1 && y + k < H; k++) {
                const m2 = n + W * (k - 1);
                if (!(F[m2] & PASS)) break;
                const nn = n + W * k;
                if (F[nn] & STAND) { tryN(nn, prof.drop + 0.15 * k, M.DROP); break; }
                if (!(F[nn] & PASS)) break;
              }
            }
            // 崖のふちから岩肌へ下りる
            if (prof.climb && y + 1 < H && (F[n + W] & CLIMB) && !(F[n + W] & STAND)) tryN(n + W, prof.mantle * night, M.DESCEND);
          }
          // 段差を上る（一段なら頭上がふさがっていても上がれる）
          if (y > 0) {
            const up = n - W;
            if ((F[up] & STAND) && !(fn & STAND)) tryN(up, prof.stepUp, M.STEPUP);
          }
        }
        if (prof.climb && y > 0) {
          const up = c - W;
          if ((F[up] & CLIMB) && !(F[up] & STAND)) tryN(up, prof.climbUp * night, M.CLIMBUP);
          else if (y > 1 && (F[up] & PASS) && !(F[up] & CLIMB) && (F[up - W] & CLIMB) && !(F[up - W] & STAND)) tryN(up - W, prof.jump * night, M.JUMP);
        }
      }
      if (climb && !stand) {
        if (y > 0) {
          const up = c - W;
          if (F[up] & CLIMB) tryN(up, prof.climbUp * night, M.CLIMBUP);
          else if (F[up] & PASS) {
            // 上に抜けて岩棚へ
            for (let dx = -1; dx <= 1; dx += 2) {
              const nx = x + dx;
              if (nx < 0 || nx >= W) continue;
              const n2 = up + dx;
              if ((F[n2] & STAND) && climbFaceAt(w, nx, y)) tryN(n2, prof.mantle * night, M.MANTLE);
            }
            if (F[up] & STAND) tryN(up, prof.mantle * night, M.MANTLE);
          }
          if (F[up] & CLIMB) {
            for (let dx = -1; dx <= 1; dx += 2) {
              const nx = x + dx;
              if (nx < 0 || nx >= W) continue;
              const n2 = up + dx;
              if ((F[n2] & STAND) && climbFaceAt(w, nx, y)) tryN(n2, prof.mantle * night, M.MANTLE);
            }
          }
        }
        if (y + 1 < H) {
          const dn = c + W;
          if (F[dn] & (CLIMB | STAND)) tryN(dn, prof.climbDown * night, M.CLIMBDOWN);
          else if (F[dn] & PASS) {
            // 手を離して少し落ちる
            for (let k = 2; k <= 3 && y + k < H; k++) {
              const nn = c + W * k;
              if (F[nn] & (STAND | CLIMB)) { tryN(nn, prof.drop + 0.2 * k, M.DROP); break; }
              if (!(F[nn] & PASS)) break;
            }
          }
        }
        for (let dx = -1; dx <= 1; dx += 2) {
          const nx = x + dx;
          if (nx < 0 || nx >= W) continue;
          const n = c + dx;
          if (F[n] & STAND) tryN(n, prof.walk, M.HOP);
        }
      }
      // 構造物のつながり
      const L = links[c];
      if (L) {
        for (let k = 0; k < L.length; k += 2) {
          const n = L[k], m = L[k + 1];
          let cost;
          if (m === M.STAIR) cost = prof.stair;
          else if (m === M.LADDER) { if (!prof.ladderOK) continue; cost = prof.ladder; }
          else if (m === M.LIFT) cost = prof.lift + ((F[c] & LIFT) && (F[n] & LIFT) ? 0 : prof.board);
          else cost = prof.walk;
          tryN(n, cost, m);
        }
      }
    }
    S.lastExpanded = expanded;
    if (found < 0) return null;
    if (opt.noPath) return { cost: g[found], end: found };
    const path = [], moves = [];
    let c = found;
    while (c !== -1) { path.push(c); moves.push(cm[c]); c = came[c]; }
    path.reverse(); moves.reverse();
    return { cost: g[found], path, moves, end: found };
  }

  function findPath(w, from, to, prof, night) {
    if (from === to) return { cost: 0, path: [from], moves: [0], end: from };
    return search(w, from, prof, { goal: to, night });
  }
  function nearest(w, from, goalSet, prof, maxCost, night) {
    return search(w, from, prof, { goalSet, maxCost, night });
  }
  function costField(w, from, prof, maxCost) {
    const field = new Float32Array(N).fill(Infinity);
    search(w, from, prof, { field, maxCost: maxCost || 1e9, goal: -1 });
    return field;
  }

  // 立てる場所に寄せる（落下・埋まり対策）
  function snapNode(w, x, y, prof) {
    for (let r = 0; r < 12; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const nx = x + dx, ny = y + dy;
        if (!inb(nx, ny)) continue;
        const f = w.F[idx(nx, ny)];
        if (f & (STAND | LADDER | LIFT | STAIR)) return idx(nx, ny);
        if (prof && prof.climb && (f & CLIMB)) return idx(nx, ny);
      }
    }
    return -1;
  }

  // ---------------- 構造物 ----------------
  function addStruct(w, spec, silent) {
    const id = w.nextId++;
    const s = Object.assign({ id }, spec);
    if (s.kind === 'building') {
      const def = D.B[s.type];
      s.w = def.w; s.h = def.h;
      s.workers = s.workers || [];
      s.residents = s.residents || [];
      s.cycles = s.cycles || 0;
      for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) w.bOcc[idx(x, y)] = id;
    } else if (s.kind === 'dig') {
      s.orig = s.orig || s.cells.map(([x, y]) => [w.ter[idx(x, y)], w.bg[idx(x, y)]]);
      for (const [x, y] of s.cells) { w.ter[idx(x, y)] = T.AIR; w.bg[idx(x, y)] = 1; }
    } else {
      s.cellKind = new Map();
      for (const [x, y] of s.cells) { w.sOcc[idx(x, y)] = id; s.cellKind.set(idx(x, y), s.kind); }
      if (s.land) for (const [x, y] of s.land) { w.sOcc[idx(x, y)] = id; s.cellKind.set(idx(x, y), 'plat'); }
    }
    w.structs.set(id, s);
    if (!silent) recompute(w);
    return s;
  }

  function removeStruct(w, id) {
    const s = w.structs.get(id);
    if (!s) return null;
    if (s.kind === 'building') {
      for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) w.bOcc[idx(x, y)] = -1;
    } else if (s.kind === 'dig') {
      s.cells.forEach(([x, y], k) => { w.ter[idx(x, y)] = s.orig[k][0]; w.bg[idx(x, y)] = s.orig[k][1]; });
    } else {
      for (const [x, y] of s.cells) w.sOcc[idx(x, y)] = -1;
      if (s.land) for (const [x, y] of s.land) w.sOcc[idx(x, y)] = -1;
    }
    w.structs.delete(id);
    recompute(w);
    return s;
  }

  function freeAir(w, x, y) {
    if (!inb(x, y) || y >= SEA) return false;
    const i = idx(x, y);
    return w.ter[i] === T.AIR && w.bOcc[i] < 0 && w.sOcc[i] < 0;
  }
  function platCell(w, x, y) {
    if (!inb(x, y)) return false;
    const sid = w.sOcc[idx(x, y)];
    if (sid < 0) return false;
    const s = w.structs.get(sid);
    return s.cellKind && s.cellKind.get(idx(x, y)) === 'plat';
  }

  // 建物を置けるか
  function checkBuilding(w, type, x, y) {
    const def = D.B[type];
    const res = { ok: false, kind: 'building', type, x, y, w: def.w, h: def.h, cost: def.cost, reason: '', bad: [] };
    if (x < 0 || y < 0 || x + def.w > W || y + def.h > H) { res.reason = "지도 밖입니다."; return res; }
    const fy = y + def.h - 1;
    let reason = '';
    for (let yy = y; yy <= fy; yy++) for (let xx = x; xx < x + def.w; xx++) {
      const i = idx(xx, yy);
      const t = w.ter[i];
      let bad = '';
      if (t === T.WATER || yy >= SEA) bad = "물 위에는 지을 수 없습니다.";
      else if (t !== T.AIR) bad = "바위에 부딪칩니다.";
      else if (w.bOcc[i] >= 0) bad = "다른 건물과 겹칩니다.";
      else if (w.sOcc[i] >= 0 && !(yy === fy && platCell(w, xx, yy))) bad = "길 (계단 등)과 겹칩니다.";
      if (bad) { reason = reason || bad; res.bad.push([xx, yy]); }
    }
    if (!reason) {
      for (let xx = x; xx < x + def.w; xx++) {
        if (!(solidAt(w, xx, fy + 1) || platCell(w, xx, fy))) { reason = reason || "바닥 받침이 없습니다. 바위, 건물 또는 테라스 위에 놓으세요."; res.bad.push([xx, fy + 1]); }
      }
    }
    if (!reason && def.needWind) {
      const wind = windAt(w, x + 1, y);
      res.wind = wind;
      if (wind < 0.35) reason = "바람이 부족합니다. 높고 트인 곳에 놓으세요.";
    }
    res.reason = reason;
    res.ok = !reason;
    return res;
  }

  function windAt(w, x, y) {
    // 高さと、上・左（海側）の開け具合
    let open = 0;
    for (let k = 1; k <= 8; k++) { if (!solidAt(w, x, y - k)) open++; }
    let side = 0;
    for (let k = 1; k <= 10; k++) { if (!solidAt(w, x - k, y + 1) && !solidAt(w, x - k, y)) side++; }
    const height = U.clamp((60 - y) / 40, 0, 1);
    return U.clamp(height * 0.6 + open / 8 * 0.2 + side / 10 * 0.3, 0, 1);
  }

  // つなぐ道具を架けられるか
  function checkConnector(w, kind, x0, y0, x1, y1) {
    const res = { ok: false, kind, cells: [], land: [], cost: 0, reason: '', bad: [], ends: [] };
    const def = D.R[kind];
    if (kind === 'stairs') {
      const dx = x1 - x0, dy = y1 - y0;
      const sx = Math.sign(dx) || 1;
      let n = Math.min(Math.abs(dx), Math.abs(dy)) + 1;
      if (dx === 0 || dy === 0) n = 1;
      if (n > 40) n = 40;
      // 下の端を B、上へ向かう横の向きを dir に
      let bx, by, dir;
      if (dy < 0) { bx = x0; by = y0; dir = sx; } else { bx = x0 + sx * (n - 1); by = y0 + (n - 1); dir = -sx; }
      if (n < 2) { res.reason = "대각선으로 드래그하세요."; res.cells = [[x0, y0]]; return res; }
      for (let k = 0; k < n; k++) res.cells.push([bx + dir * k, by - k]);
      res.dir = dir;
      for (const [x, y] of res.cells) if (!freeAir(w, x, y)) res.bad.push([x, y]);
      if (res.bad.length) { res.reason = blockReason(w, res.bad[0]); return finish(res, def); }
      const B = res.cells[0], Tp = res.cells[n - 1];
      const ends = [[B[0] - dir, B[1]], [Tp[0] + dir, Tp[1] - 1]];
      let connected = 0;
      for (const [ex, ey] of ends) {
        if (!inb(ex, ey)) { res.ends.push({ x: ex, y: ey, st: 'bad' }); continue; }
        const i = idx(ex, ey);
        if (isNode(w, i)) { connected++; res.ends.push({ x: ex, y: ey, st: 'ok' }); }
        else if (freeAir(w, ex, ey)) { res.land.push([ex, ey]); res.ends.push({ x: ex, y: ey, st: 'land' }); }
        else res.ends.push({ x: ex, y: ey, st: 'bad' });
      }
      if (!connected) { res.reason = "어느 끝도 걸을 수 있는 곳으로 이어지지 않습니다."; return finish(res, def); }
      res.ok = true;
      return finish(res, def);
    }
    if (kind === 'ladder' || kind === 'lift') {
      const x = x0;
      const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
      const maxLen = kind === 'lift' ? 36 : 40;
      for (let y = ya; y <= yb && res.cells.length < maxLen; y++) res.cells.push([x, y]);
      const minLen = kind === 'lift' ? 4 : 2;
      if (res.cells.length < minLen) { res.reason = kind === 'lift' ? "세로로 4칸 이상 드래그하세요." : "세로로 드래그하세요."; return finish(res, def); }
      for (const [cx, cy] of res.cells) if (!freeAir(w, cx, cy)) res.bad.push([cx, cy]);
      if (res.bad.length) { res.reason = blockReason(w, res.bad[0]); return finish(res, def); }
      const top = res.cells[0], bot = res.cells[res.cells.length - 1];
      const hconn = (cx, cy) => [-1, 1].some(d => inb(cx + d, cy) && (w.F[idx(cx + d, cy)] & STAND));
      const topOK = hconn(top[0], top[1]) || (inb(top[0], top[1] - 1) && (w.F[idx(top[0], top[1] - 1)] & STAND));
      const botOK = hconn(bot[0], bot[1]) || (inb(bot[0], bot[1] + 1) && solidAt(w, bot[0], bot[1] + 1)) || (inb(bot[0], bot[1] + 1) && (w.F[idx(bot[0], bot[1] + 1)] & STAND));
      res.ends.push({ x: top[0], y: top[1], st: topOK ? 'ok' : 'bad' }, { x: bot[0], y: bot[1], st: botOK ? 'ok' : 'bad' });
      if (kind === 'lift') {
        if (!topOK || !botOK) { res.reason = "도르래 위아래에 모두 걸을 수 있는 정거장이 있어야 합니다."; return finish(res, def); }
      } else {
        let mid = false;
        for (const [cx, cy] of res.cells) if (hconn(cx, cy)) mid = true;
        if (!topOK && !botOK && !mid) { res.reason = "아무 곳에도 이어지지 않습니다."; return finish(res, def); }
      }
      res.ok = true;
      return finish(res, def);
    }
    if (kind === 'plat') {
      const y = y0;
      const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
      for (let x = xa; x <= xb && res.cells.length < 30; x++) res.cells.push([x, y]);
      for (const [cx, cy] of res.cells) if (!freeAir(w, cx, cy)) res.bad.push([cx, cy]);
      if (res.bad.length) { res.reason = blockReason(w, res.bad[0]); return finish(res, def); }
      const anch = (ax, ay) => inb(ax, ay) && (solidAt(w, ax, ay) || solidAt(w, ax, ay + 1) || isNode(w, idx(ax, ay)));
      const la = anch(xa - 1, y), ra = anch(xb + 1, y);
      const grounded = res.cells.some(([cx, cy]) => solidAt(w, cx, cy + 1));
      const n = res.cells.length;
      const maxBoth = w.longBridge ? 28 : 16;
      res.ends.push({ x: xa - 1, y, st: la ? 'ok' : 'bad' }, { x: xb + 1, y, st: ra ? 'ok' : 'bad' });
      let max;
      if (la && ra) max = maxBoth; else if (la || ra || grounded) max = 6; else max = 3;
      res.span = (la && ra) ? 'bridge' : (la || ra) ? 'terrace' : 'landing';
      if (n > max) {
        res.reason = (la && ra) ? "다리가 너무 깁니다 (" + max + "칸까지 가능" + (w.longBridge ? '' : ". 긴 현수교 건설 방법은 아직 모릅니다") + ")." : (la || ra) ? "한쪽만 받친 테라스는 6칸까지 가능합니다." : "받침 없는 계단참은 3칸까지 가능합니다.";
        return finish(res, def);
      }
      res.ok = true;
      return finish(res, def);
    }
    if (kind === 'dig') {
      const xa = Math.min(x0, x1), xb = Math.max(x0, x1), ya = Math.min(y0, y1), yb = Math.max(y0, y1);
      let cost = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        if (!inb(x, y)) continue;
        const i = idx(x, y), t = w.ter[i];
        if (t === T.AIR || t === T.WATER) continue;
        if (t === T.BASALT || t === T.VENT) { res.bad.push([x, y]); continue; }
        if (y >= SEA - 1) { res.bad.push([x, y]); continue; }
        if (w.bOcc[idx(x, y - 1)] >= 0 && y - 1 >= 0) { res.bad.push([x, y]); continue; }
        res.cells.push([x, y]);
        cost += t === T.RUBBLE ? 1 : (t === T.SAND || t === T.SOIL) ? 2 : 3;
      }
      res.cost = cost;
      if (res.cells.length + res.bad.length > 60) { res.reason = "한 번에 최대 60칸까지 팔 수 있습니다."; return res; }
      if (res.bad.length) {
        const t = w.ter[idx(res.bad[0][0], res.bad[0][1])];
        res.reason = (t === T.BASALT) ? "검은 현무암은 단단해 팔 수 없습니다." : (t === T.VENT) ? "뜨거운 연기가 지나는 길은 팔 수 없습니다." : (res.bad[0][1] >= SEA - 1) ? "바다 수면 아래는 물이 들어와 팔 수 없습니다." : "건물의 기초는 팔 수 없습니다.";
        return res;
      }
      if (!res.cells.length) { res.reason = "바위 위에서 드래그하세요."; return res; }
      res.ok = true;
      return res;
    }
    return res;
  }
  function finish(res, def) {
    res.cost = (def.base || 0) + def.cost * (res.cells.length + (res.land ? res.land.length : 0));
    return res;
  }
  function blockReason(w, c) {
    const [x, y] = c;
    if (!inb(x, y)) return "지도 밖입니다.";
    if (y >= SEA) return "물속에는 놓을 수 없습니다.";
    const i = idx(x, y);
    if (w.ter[i] !== T.AIR) return w.ter[i] === T.BASALT ? "현무암에 부딪칩니다." : "바위에 부딪칩니다. 파면 터널을 만들 수 있습니다.";
    if (w.bOcc[i] >= 0) return "건물과 겹칩니다.";
    if (w.sOcc[i] >= 0) return "다른 길과 겹칩니다.";
    return "놓을 수 없습니다.";
  }

  // 建物の候補地を探す（目線モードの絵の位置など）
  function findSite(w, type, cx, cy, rad, filter) {
    let best = null, bd = 1e9;
    const def = D.B[type];
    for (let y = cy - rad; y <= cy + rad; y++) for (let x = cx - rad; x <= cx + rad; x++) {
      const tx = x - (def.w >> 1), ty = y - def.h + 1;
      const r = checkBuilding(w, type, tx, ty);
      if (!r.ok) continue;
      if (filter && !filter(tx, ty)) continue;
      const d = Math.abs(x - cx) + Math.abs(y - cy) * 1.4;
      if (d < bd) { bd = d; best = { x: tx, y: ty }; }
    }
    return best;
  }

  // ---------------- 煙と熱 ----------------
  function chimneyOf(s) {
    // 煙の出る位置（建物の上端の右寄り）
    if (s.type === 'forge') return [s.x + 3, s.y - 1];
    if (s.type === 'kiln') return [s.x + 1, s.y - 1];
    if (s.type === 'smoke') return [s.x + 1, s.y - 1];
    if (s.type === 'bakery') return [s.x + 2, s.y - 1];
    return [s.x + 1, s.y - 1];
  }
  function computePlumes(w) {
    const pl = [];
    const warm = new Map();
    const srcs = [];
    for (const s of w.structs.values()) if (s.kind === 'building' && D.B[s.type].fire) srcs.push({ id: s.id, pos: chimneyOf(s), str: s.type === 'smoke' || s.type === 'bakery' ? 0.6 : 1 });
    srcs.push({ id: 'vent', pos: [80, 25], str: 0.7 });
    for (const src of srcs) {
      let [x, y] = src.pos;
      const cells = [];
      let drift = 0;
      for (let k = 0; k < 26 && y >= 0; k++) {
        if (!inb(x, y)) break;
        const t = w.ter[idx(x, y)];
        if (isSolidTer(t)) break;
        cells.push([x, y]);
        const b = w.bOcc[idx(x, y)];
        if (b >= 0 && b !== src.id) {
          if (!warm.has(b)) warm.set(b, { by: src.id, k });
        }
        y--;
        drift += 0.22;
        if (drift >= 1) { drift -= 1; if (inb(x + 1, y) && !isSolidTer(w.ter[idx(x + 1, y)])) x++; }
      }
      pl.push({ src: src.id, cells, str: src.str });
    }
    w.plumes = pl;
    w.warm = warm;
  }

  function plumeCellsFor(w, type, x, y) {
    // 仮置きの建物の煙（プレビュー用）
    const fake = { type, x, y, id: -5 };
    let [cx, cy] = chimneyOf(fake);
    const cells = [], hits = [];
    let drift = 0;
    for (let k = 0; k < 26 && cy >= 0; k++) {
      if (!inb(cx, cy) || isSolidTer(w.ter[idx(cx, cy)])) break;
      cells.push([cx, cy]);
      const b = w.bOcc[idx(cx, cy)];
      if (b >= 0 && !hits.includes(b)) hits.push(b);
      cy--; drift += 0.22;
      if (drift >= 1) { drift -= 1; cx++; }
    }
    return { cells, hits };
  }

  function zoneAt(x, y) {
    for (const z of D.ZONES) if (x >= z.x0 && x < z.x1 && y >= z.y0 && y < z.y1) {
      if (z.inside) return z.name;
      return z.name;
    }
    return '';
  }

  FM.World = {
    PASS, STAND, CLIMB, LADDER, STAIR, LIFT, PLAT, BFLOOR, M, CLIMBISH, PROF,
    idx, inb, create, recompute, solidAt, climbFaceAt, passAt, isNode,
    findPath, nearest, costField, search, snapNode, profFor,
    addStruct, removeStruct, checkBuilding, checkConnector, findSite, windAt,
    plumeCellsFor, chimneyOf, zoneAt, freeAir, platCell, isSolidTer,
  };
})(typeof window !== 'undefined' ? window : globalThis);
