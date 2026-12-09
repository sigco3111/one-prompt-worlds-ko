// REALMFORGE I — TOWN ／ 街のルールと状態の進行。描画や入力には触れない（node でも動く）。
// 状態 S は素直なオブジェクト。画面側には S.ev（出来事の列）で知らせる。
(function (root) {
  'use strict';
  const RF = root.RF;
  const N = RF.N, B = RF.B, H = RF.HOUSE;
  const INF = 32767;
  const Sim = RF.Sim = {};
  const I = (x, y) => y * N + x;
  const inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const FOOD_FIRST = { fisher: 1, farm: 1, windmill: 1, bakery: 1 };

  function ev(S, t, o) { o = o || {}; o.t = t; S.ev.push(o); }
  function tilesDirty(S, x0, y0, x1, y1) { ev(S, 'tiles', { x0, y0, x1, y1 }); }

  // ───────── はじまり ─────────
  Sim.newGame = function (seed, name) {
    const W = RF.World.gen(seed);
    const S = {
      v: 1, seed, name: name || RF.TOWN_NAMES[seed % RF.TOWN_NAMES.length], time: 0, tier: 0, won: 0, castleLvl: 0,
      base: W.base, feat: W.feat, fvar: W.fvar,
      road: new Uint8Array(N * N), field: new Uint8Array(N * N), bld: new Uint16Array(N * N),
      blds: [], nextId: 1, stock: {}, gold: 60, pop: 4,
      walkers: [], wid: 1, disc: {}, goal: 0,
      stats: { roads: 0, made: {}, placed: {}, peak: 4, evolved: 0 },
      trade: {}, ev: [], dirty: true, acc: 0, eat: 0, wear: 0, hunger: 0, immT: 2, strollT: 0,
      entry: W.entry, cx: W.cx, cy: W.cy
    };
    for (const g of RF.GOOD_ORDER) S.stock[g] = 0;
    S.stock.wood = 40; S.stock.fish = 14;
    for (const t of W.highway) S.road[t] = 1;
    // 広場をひとまわりする道（人はここを通って行き来する）
    for (let y = W.cy - 2; y <= W.cy + 2; y++) for (let x = W.cx - 2; x <= W.cx + 2; x++)
      if (Math.max(Math.abs(x - W.cx), Math.abs(y - W.cy)) === 2) S.road[I(x, y)] = 1;
    const c = addBld(S, 'center', W.cx - 1, W.cy - 1, 0);
    c.built = 1;
    recalc(S);
    return S;
  };

  function addBld(S, type, x, y, rot) {
    const d = B[type];
    const b = {
      id: S.nextId++, type, x, y, size: d.size, rot: rot | 0, built: 0, on: true, t0: S.time,
      seed: (RF.hash2(x, y, S.seed + 77) * 1e6) | 0, lvl: 1, res: 0, inc: 0, up: 0, bad: 0,
      prog: 0, buf: 0, cyc: false, out: false, staff: 0, eff: 1, effRes: 1, conn: false, st: 'ok', cb: [], radB: 0
    };
    S.blds.push(b);
    for (let dy = 0; dy < d.size; dy++) for (let dx = 0; dx < d.size; dx++) S.bld[I(x + dx, y + dy)] = b.id;
    if (type === 'center') S.center = b;
    return b;
  }
  Sim.byId = function (S, id) { for (const b of S.blds) if (b.id === id) return b; return null; };
  Sim.at = function (S, x, y) { if (!inb(x, y)) return null; const id = S.bld[I(x, y)]; return id ? Sim.byId(S, id) : null; };

  // ───────── 費用 ─────────
  Sim.cap = function (S) {
    let n = 0; for (const b of S.blds) if (b.type === 'store' && b.built >= 1) n++;
    return RF.STORE_BASE + RF.STORE_ADD * n;
  };
  Sim.lack = function (S, cost) {
    const l = [];
    if (cost) for (const k in cost) { const have = k === 'gold' ? S.gold : S.stock[k]; if (have < cost[k]) l.push(k); }
    return l;
  };
  // 資源の出入りの記録（直近の1分ぶんを資源の説明に出す。保存はしない）
  function io(S) { return S._io || (S._io = { use: {}, bld: {}, ring: [] }); }
  function used(S, g, n) { const o = io(S).use; o[g] = (o[g] || 0) + n; }
  function pay(S, cost) { if (cost) for (const k in cost) { if (k === 'gold') S.gold -= cost[k]; else { S.stock[k] -= cost[k]; const o = io(S).bld; o[k] = (o[k] || 0) + cost[k]; } } }
  function give(S, cost, f) { if (cost) for (const k in cost) { const n = Math.floor(cost[k] * f); if (k === 'gold') S.gold += n; else S.stock[k] += n; } }

  // ───────── 置けるか ─────────
  Sim.canPlace = function (S, type, x, y) {
    const d = B[type];
    if (!d || d.cat === 'none') return { ok: false, why: '건설할 수 없습니다' };
    if (d.tier > S.tier) return { ok: false, why: RF.TIERS[d.tier].name + ' 단계가 되면 건설할 수 있습니다' };
    if (d.unique) for (const b of S.blds) if (b.type === type) return { ok: false, why: d.name + '은(는) 하나만 지을 수 있습니다' };
    for (let dy = 0; dy < d.size; dy++) for (let dx = 0; dx < d.size; dx++) {
      const tx = x + dx, ty = y + dy;
      if (!inb(tx, ty)) return { ok: false, why: '지도 밖입니다' };
      const i = I(tx, ty);
      if (S.bld[i]) return { ok: false, why: '다른 건물이 있습니다' };
      if (d.onRoad) {
        if (!S.road[i] || S.road[i] === 3) return { ok: false, why: '길 위에 지어 주세요' };
      } else {
        if (S.base[i] === 1) return { ok: false, why: '물 위에는 지을 수 없습니다' };
        if (S.road[i]) return { ok: false, why: '길 위에는 지을 수 없습니다' };
      }
      if (S.feat[i] >= 2) return { ok: false, why: S.feat[i] === 4 ? '마정석 위에는 지을 수 없습니다' : '바위 지대에는 지을 수 없습니다' };
    }
    const lack = Sim.lack(S, d.cost);
    if (lack.length) return { ok: false, why: '부족합니다', lack };
    return { ok: true };
  };

  // 面している道が多い向きを選ぶ（0=南 1=西 2=北 3=東）
  function sideRoads(S, x, y, size, rot) {
    let n = 0;
    for (let k = 0; k < size; k++) {
      let tx, ty;
      if (rot === 0) { tx = x + k; ty = y + size; } else if (rot === 1) { tx = x - 1; ty = y + k; }
      else if (rot === 2) { tx = x + k; ty = y - 1; } else { tx = x + size; ty = y + k; }
      if (inb(tx, ty) && S.road[I(tx, ty)]) n++;
    }
    return n;
  }
  Sim.autoRot = function (S, x, y, size, pref) {
    let best = pref | 0, bn = sideRoads(S, x, y, size, pref | 0);
    for (let r = 0; r < 4; r++) { const n = sideRoads(S, x, y, size, r); if (n > bn) { bn = n; best = r; } }
    return best;
  };

  Sim.place = function (S, type, x, y, rot, fixedRot) {
    const c = Sim.canPlace(S, type, x, y);
    if (!c.ok) return null;
    const d = B[type];
    pay(S, d.cost);
    let gain = 0;
    for (let dy = 0; dy < d.size; dy++) for (let dx = 0; dx < d.size; dx++) {
      const i = I(x + dx, y + dy);
      if (S.feat[i] === 1) { S.feat[i] = 0; gain++; }
      S.field[i] = 0;
    }
    if (gain) S.stock.wood = Math.min(Sim.cap(S), S.stock.wood + gain);
    const r = (d.noroad && !d.onRoad) || fixedRot ? (rot | 0) : Sim.autoRot(S, x, y, d.size, rot | 0);
    const b = addBld(S, type, x, y, d.onRoad ? gateRot(S, x, y) : r);
    S.stats.placed[type] = (S.stats.placed[type] || 0) + 1;
    S.dirty = true;
    tilesDirty(S, x - 1, y - 1, x + d.size, y + d.size);
    ev(S, 'place', { id: b.id, gain });
    return b;
  };
  function gateRot(S, x, y) {
    const ns = (inb(x, y - 1) && S.road[I(x, y - 1)] ? 1 : 0) + (inb(x, y + 1) && S.road[I(x, y + 1)] ? 1 : 0);
    const ew = (inb(x - 1, y) && S.road[I(x - 1, y)] ? 1 : 0) + (inb(x + 1, y) && S.road[I(x + 1, y)] ? 1 : 0);
    return ew > ns ? 1 : 0;
  }

  function removeBld(S, b, refund) {
    const d = B[b.type];
    if (b.type === 'center') return false;
    const f = refund ? ((b.built < 1 || S.time - b.t0 < 10) ? 1 : 0.5) : 0;
    give(S, d.cost, f);
    if (b.type === 'house') S.pop -= b.res;
    for (let dy = 0; dy < d.size; dy++) for (let dx = 0; dx < d.size; dx++) S.bld[I(b.x + dx, b.y + dy)] = 0;
    S.blds.splice(S.blds.indexOf(b), 1);
    if (b.type === 'castle') S.castleLvl = 0;
    S.dirty = true;
    tilesDirty(S, b.x - 1, b.y - 1, b.x + d.size + 3, b.y + d.size + 3);
    ev(S, 'remove', { id: b.id, x: b.x, y: b.y, size: d.size, type: b.type });
    return true;
  }
  Sim.demolish = function (S, b) { return removeBld(S, b, true); };

  // ───────── なぞる道具 ─────────
  Sim.canPaint = function (S, kind, x, y) {
    if (!inb(x, y)) return { ok: false };
    const i = I(x, y), p = RF.PAINT[kind];
    if (p.tier > S.tier) return { ok: false, why: RF.TIERS[p.tier].name + ' 단계가 되면 쓸 수 있습니다' };
    if (kind === 'erase') {
      if (S.bld[i]) { const b = Sim.byId(S, S.bld[i]); return b.type === 'center' ? { ok: false, why: '광장은 철거할 수 없습니다' } : { ok: true }; }
      return { ok: !!(S.road[i] || S.field[i] || S.feat[i] === 1) };
    }
    if (S.bld[i]) return { ok: false };
    if (S.feat[i] >= 2) return { ok: false, why: '바위 지대입니다' };
    if (kind === 'road') {
      if (S.road[i]) return { ok: false, same: true };
      if (S.base[i] === 1) {
        if (S.tier < 1) return { ok: false, why: '다리는 마을 단계가 되면 놓을 수 있습니다' };
        if (S.stock.wood < 3) return { ok: false, why: '다리에는 목재 3이 필요합니다', lack: ['wood'] };
      }
      return { ok: true };
    }
    if (kind === 'cobble') {
      if (S.road[i] >= 2) return { ok: false, same: S.road[i] === 2 };
      if (S.base[i] === 1) return { ok: false, why: '먼저 다리를 놓아 주세요' };
      if (S.stock.stone < 1) return { ok: false, why: '석재가 부족합니다', lack: ['stone'] };
      return { ok: true };
    }
    if (S.base[i] === 1 || S.road[i]) return { ok: false };
    if (kind === 'field') return S.field[i] ? { ok: false, same: true } : S.feat[i] ? { ok: false, why: '나무 없는 풀밭을 따라 그립니다' } : { ok: true };
    if (kind === 'tree') {
      if (S.feat[i] || S.field[i]) return { ok: false };
      if (S.gold < 2) return { ok: false, why: '금화가 부족합니다', lack: ['gold'] };
      return { ok: true };
    }
    return { ok: false };
  };
  Sim.paint = function (S, kind, x, y) {
    const c = Sim.canPaint(S, kind, x, y);
    if (!c.ok) return false;
    const i = I(x, y);
    if (kind === 'erase') {
      if (S.bld[i]) return removeBld(S, Sim.byId(S, S.bld[i]), true);
      if (S.road[i]) S.road[i] = 0;
      else if (S.field[i]) S.field[i] = 0;
      else if (S.feat[i] === 1) { S.feat[i] = 0; S.stock.wood = Math.min(Sim.cap(S), S.stock.wood + 1); }
      ev(S, 'erase', { x, y });
    } else if (kind === 'road') {
      if (S.base[i] === 1) { pay(S, { wood: 3 }); S.road[i] = 3; }
      else { S.road[i] = 1; if (S.feat[i] === 1) { S.feat[i] = 0; S.stock.wood = Math.min(Sim.cap(S), S.stock.wood + 1); } S.field[i] = 0; }
      S.stats.roads++;
      ev(S, 'paint', { kind, x, y });
    } else if (kind === 'cobble') {
      pay(S, { stone: 1 }); S.road[i] = 2; S.field[i] = 0;
      if (S.feat[i] === 1) S.feat[i] = 0;
      S.stats.roads++;
      ev(S, 'paint', { kind, x, y });
    } else if (kind === 'field') {
      S.field[i] = 1; ev(S, 'paint', { kind, x, y });
    } else if (kind === 'tree') {
      S.gold -= 2; S.feat[i] = 1; S.fvar[i] = (RF.hash2(x, y, (S.time * 10) | 0) * 256) | 0; ev(S, 'paint', { kind, x, y });
    }
    S.dirty = true;
    tilesDirty(S, x - 1, y - 1, x + 3, y + 3);
    return true;
  };

  // ───────── 道の探索 ─────────
  function bfs(S, srcs) {
    const d = new Int16Array(N * N).fill(INF), q = new Int32Array(N * N), road = S.road;
    let h = 0, t = 0;
    for (const s of srcs) if (d[s] === INF && road[s]) { d[s] = 0; q[t++] = s; }
    while (h < t) {
      const i = q[h++], x = i % N, nd = d[i] + 1;
      if (x > 0 && road[i - 1] && d[i - 1] > nd) { d[i - 1] = nd; q[t++] = i - 1; }
      if (x < N - 1 && road[i + 1] && d[i + 1] > nd) { d[i + 1] = nd; q[t++] = i + 1; }
      if (i >= N && road[i - N] && d[i - N] > nd) { d[i - N] = nd; q[t++] = i - N; }
      if (i < N * N - N && road[i + N] && d[i + N] > nd) { d[i + N] = nd; q[t++] = i + N; }
    }
    return d;
  }
  // 距離の場 d を、a から 0 までたどる
  function descend(d, a) {
    if (d[a] >= INF) return null;
    const p = [a]; let i = a;
    while (d[i] > 0) {
      const x = i % N, v = d[i] - 1;
      if (x > 0 && d[i - 1] === v) i = i - 1;
      else if (x < N - 1 && d[i + 1] === v) i = i + 1;
      else if (i >= N && d[i - N] === v) i = i - N;
      else if (i < N * N - N && d[i + N] === v) i = i + N;
      else return null;
      p.push(i);
    }
    return p;
  }
  function findPath(S, a, b) {
    if (a < 0 || b < 0 || !S.road[a] || !S.road[b]) return null;
    return descend(bfs(S, [b]), a);
  }
  Sim.findPath = findPath;

  function accessTiles(S, b) {
    const a = [], s = b.size;
    for (let k = 0; k < s; k++) {
      const c = [[b.x + k, b.y + s], [b.x - 1, b.y + k], [b.x + k, b.y - 1], [b.x + s, b.y + k]];
      for (const [tx, ty] of c) if (inb(tx, ty) && S.road[I(tx, ty)]) a.push(I(tx, ty));
    }
    return a;
  }
  function doorSideTiles(b) {
    const a = [], s = b.size, r = b.rot;
    for (let k = 0; k < s; k++) {
      if (r === 0) a.push([b.x + k, b.y + s]); else if (r === 1) a.push([b.x - 1, b.y + k]);
      else if (r === 2) a.push([b.x + k, b.y - 1]); else a.push([b.x + s, b.y + k]);
    }
    return a;
  }

  // ───────── 資源・相性・景観 ─────────
  function resMatch(S, res, i) {
    switch (res) {
      case 'tree': return S.feat[i] === 1;
      case 'water': return S.base[i] === 1 && !S.road[i];
      case 'rock': return S.feat[i] === 2;
      case 'ore': return S.feat[i] === 3;
      case 'grass': return S.base[i] !== 1 && !S.feat[i] && !S.road[i] && !S.bld[i] && !S.field[i];
    }
    return false;
  }
  function inRad(cx, cy, r, fn) {
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(N - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(N - 1, Math.ceil(cy + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) fn(x, y, I(x, y));
    }
  }
  // 資源の値。self=既にある建物（claims に数えられている）、なければ仮置き。
  function resEval(S, type, x, y, self) {
    const d = B[type], cx = x + d.size / 2, cy = y + d.size / 2;
    const out = { v: 0, n: 0, tiles: [], eff: 1, shared: 0 };
    if (!d.res) return out;
    if (d.res === 'field') {
      let cnt = 0;
      inRad(cx, cy, d.rad, (tx, ty, i) => {
        if (!S.field[i] || cnt >= 12) return;
        const own = S._fown ? S._fown[i] : 0;
        if (self ? own !== self.id : own !== 0) return;
        cnt++; out.n++; out.v += S.base[i] === 2 ? 1.4 : 1; out.tiles.push(i);
      });
    } else {
      const cl = S._cl[d.res];
      inRad(cx, cy, d.rad, (tx, ty, i) => {
        if (!resMatch(S, d.res, i)) return;
        if ((d.res === 'grass' || d.res === 'tree') && !self && tx >= x && tx < x + d.size && ty >= y && ty < y + d.size) return;
        const c = cl[i] + (self ? 0 : 1);
        out.n++; out.v += 1 / Math.max(1, c); out.tiles.push(i);
        if (c > 1) out.shared++;
      });
    }
    out.eff = Math.min(1.5, out.v / d.norm);
    return out;
  }
  function gapTo(x, y, s, t) {
    const dx = Math.max(0, t.x - (x + s), x - (t.x + t.size));
    const dy = Math.max(0, t.y - (y + s), y - (t.y + t.size));
    return Math.max(dx, dy);
  }
  // 相性の相手を探す。見つかれば相手の中心（マス座標）を返す。
  function comboPartner(S, c, x, y, size, selfId, needBuilt) {
    if (typeof c.near === 'string') {
      const k = c.near === 'water' ? 0 : 4, e = c.r + 1;
      let best = null, bd = 1e9;
      for (let ty = y - e; ty < y + size + e; ty++) for (let tx = x - e; tx < x + size + e; tx++) {
        if (!inb(tx, ty)) continue;
        const i = I(tx, ty);
        if (k === 0 ? S.base[i] !== 1 : S.feat[i] !== 4) continue;
        const dd = Math.hypot(tx + 0.5 - (x + size / 2), ty + 0.5 - (y + size / 2));
        if (dd < bd) { bd = dd; best = { x: tx + 0.5, y: ty + 0.5 }; }
      }
      return best;
    }
    for (const t of S.blds) {
      if (t.id === selfId || c.near.indexOf(t.type) < 0) continue;
      if (needBuilt && t.built < 1) continue;
      if (gapTo(x, y, size, t) <= c.r) return { x: t.x + t.size / 2, y: t.y + t.size / 2, id: t.id };
    }
    return null;
  }
  function combosFor(S, type, x, y, size, selfId, needBuilt) {
    const r = [];
    for (const c of RF.COMBOS) if (c.a === type) {
      const p = comboPartner(S, c, x, y, size, selfId, needBuilt);
      if (p) r.push({ c, p });
    }
    return r;
  }
  function mageNear(S, x, y, size, selfId) {
    const cx = x + size / 2, cy = y + size / 2;
    for (const m of S.blds) if (m.type === 'mage' && m.built >= 1 && m.id !== selfId) {
      const r = B.mage.aura + (m.radB || 0);
      if (Math.hypot(m.x + 1 - cx, m.y + 1 - cy) <= r) return m;
    }
    return null;
  }

  function recalc(S) {
    S.dirty = false;
    // 道への接続
    for (const b of S.blds) b.acc = accessTiles(S, b);
    // 道に背を向けた建物は、道のある向きへ直す
    for (const b of S.blds) {
      const d = B[b.type];
      if (d.noroad || b.type === 'center') continue;
      if (sideRoads(S, b.x, b.y, b.size, b.rot) === 0) {
        const r = Sim.autoRot(S, b.x, b.y, b.size, b.rot);
        if (r !== b.rot) { b.rot = r; ev(S, 'turn', { id: b.id }); tilesDirty(S, b.x - 1, b.y - 1, b.x + b.size + 3, b.y + b.size + 3); }
      }
    }
    const dC = S._dC = bfs(S, S.center.acc);
    const src = [];
    for (const b of S.blds) {
      let best = INF, door = -1;
      for (const [tx, ty] of doorSideTiles(b)) if (inb(tx, ty)) { const t = I(tx, ty); if (S.road[t] && dC[t] < best) { best = dC[t]; door = t; } }
      if (door < 0) for (const t of b.acc) if (dC[t] < best) { best = dC[t]; door = t; }
      b.door = door; b.conn = best < INF;
      if (b.type === 'center') { b.conn = true; if (door < 0 && b.acc.length) b.door = b.acc[0]; }
      if (B[b.type].store && b.built >= 1 && b.conn) for (const t of b.acc) if (dC[t] < INF) src.push(t);
    }
    S._dS = bfs(S, src);

    // 資源の取り合い
    const cl = S._cl = { tree: new Uint8Array(N * N), water: new Uint8Array(N * N), rock: new Uint8Array(N * N), ore: new Uint8Array(N * N), grass: new Uint8Array(N * N) };
    for (const b of S.blds) {
      const d = B[b.type];
      if (!d.res || d.res === 'field') continue;
      inRad(b.x + d.size / 2, b.y + d.size / 2, d.rad, (tx, ty, i) => { if (resMatch(S, d.res, i)) cl[d.res][i]++; });
    }
    // 畑の持ち主（近い順に12枚まで）
    const fown = S._fown = new Uint16Array(N * N);
    for (const b of S.blds) if (b.type === 'farm') {
      const d = B.farm, cx = b.x + 1, cy = b.y + 1, list = [];
      inRad(cx, cy, d.rad, (tx, ty, i) => { if (S.field[i] && !fown[i]) list.push([Math.hypot(tx + 0.5 - cx, ty + 0.5 - cy), i]); });
      list.sort((p, q) => p[0] - q[0]);
      for (let k = 0; k < list.length && k < 12; k++) fown[list[k][1]] = b.id;
    }
    // はかどり・相性
    for (const b of S.blds) {
      const d = B[b.type];
      const re = resEval(S, b.type, b.x, b.y, b);
      b.effRes = d.res ? re.eff : 1; b.resN = re.n; b.resSh = re.shared;
      const cs = combosFor(S, b.type, b.x, b.y, b.size, b.id, true);
      b.cb = []; b.radB = 0; b.priceB = 0;
      let mul = 1;
      for (const { c } of cs) {
        b.cb.push(c.id);
        if (c.eff) mul += c.eff;
        if (c.rad) b.radB += c.rad;
        if (c.price) b.priceB += c.price;
        if (b.built >= 1 && !S.disc[c.id]) { S.disc[c.id] = Math.max(1, S.time); ev(S, 'disc', { id: c.id, b: b.id }); }
      }
      b.mage = !!(d.out && mageNear(S, b.x, b.y, b.size, b.id));
      if (b.mage) mul += 0.25;
      b.eff = b.effRes * mul;
    }
    // 景観
    const keys = RF.APPEAL_KEYS, cnt = S._acnt = {};
    for (const k of keys) cnt[k] = new Uint8Array(N * N);
    const add = (k, cx, cy, r) => { const a = cnt[k]; inRad(cx, cy, r, (tx, ty, i) => { if (a[i] < 250) a[i]++; }); };
    for (const b of S.blds) {
      const k = RF.APPEAL_OF[b.type];
      if (k && b.built >= 1) add(k, b.x + b.size / 2, b.y + b.size / 2, RF.APPEAL[k].r + (b.size - 1) / 2);
    }
    for (let i = 0; i < N * N; i++) {
      const x = i % N, y = (i / N) | 0;
      if (S.feat[i] === 1) add('tree', x + 0.5, y + 0.5, RF.APPEAL.tree.r);
      if (S.base[i] === 1) add('water', x + 0.5, y + 0.5, RF.APPEAL.water.r);
      if (S.road[i] === 2) add('cobble', x + 0.5, y + 0.5, RF.APPEAL.cobble.r);
    }
    const ap = S._appeal = new Float32Array(N * N);
    for (const k of keys) { const a = cnt[k], A = RF.APPEAL[k]; for (let i = 0; i < N * N; i++) if (a[i]) ap[i] += A.v * Math.min(a[i], A.cap); }
    services(S);
  }
  Sim.recalc = recalc;
  Sim.appealParts = function (S, x, y) {
    const r = [], i = I(x, y);
    for (const k of RF.APPEAL_KEYS) { const c = S._acnt[k][i]; if (c) r.push({ k, n: RF.APPEAL[k].n, v: RF.APPEAL[k].v * Math.min(c, RF.APPEAL[k].cap) }); }
    return r;
  };

  // 暮らしの建物が働いているか
  function svcActive(S, b) {
    const d = B[b.type];
    if (!d.svc || b.built < 1 || !b.conn || !b.on) return false;
    if (d.workers && b.staff <= 0) return false;
    if (d.uses && b.dry) return false;
    return true;
  }
  Sim.svcActive = svcActive;
  function services(S) {
    const sv = [];
    for (const b of S.blds) if (B[b.type].svc && svcActive(S, b)) sv.push(b);
    for (const h of S.blds) if (h.type === 'house') {
      const f = h.sv = {};
      for (const s of sv) {
        const d = B[s.type];
        if (f[d.svc]) continue;
        if (Math.hypot(s.x + s.size / 2 - h.x - 0.5, s.y + s.size / 2 - h.y - 0.5) <= d.rad + (s.radB || 0)) f[d.svc] = true;
      }
    }
  }
  function needOk(S, h, k) {
    switch (k) {
      case 'road': return h.conn;
      case 'water': return !!h.sv.water;
      case 'food': return S.stock.fish + S.stock.bread > 0;
      case 'market': return !!h.sv.market;
      case 'faith': return !!h.sv.faith;
      case 'bread': return S.stock.bread > 0;
      case 'tavern': return !!h.sv.tavern;
      case 'cloth': return S.stock.cloth > 0;
      case 'appeal': return S._appeal[I(h.x, h.y)] >= H.appealNeed;
    }
    return false;
  }
  // 家の、いまの段階と次の段階の「ほしいもの」
  Sim.houseNeeds = function (S, h) {
    const cur = [{ k: 'road', ok: h.conn, lv: 1 }], next = [];
    for (let l = 2; l <= h.lvl; l++) for (const k of H.needs[l]) cur.push({ k, ok: needOk(S, h, k), lv: l });
    if (h.lvl < 4) for (const k of H.needs[h.lvl + 1]) next.push({ k, ok: needOk(S, h, k), lv: h.lvl + 1 });
    return { cur, next, locked: h.lvl >= H.maxByTier[S.tier] && h.lvl < 4 };
  };

  // ここに type を置くと、まわりの小屋の「はかどり」がどれだけ下がるか（木や草地をつぶす・同じ資源を分け合う）
  function hurtBy(S, type, x, y) {
    const d = B[type], list = [], cx = x + d.size / 2, cy = y + d.size / 2;
    for (const o of S.blds) {
      const od = B[o.type];
      if (!od.res || od.res === 'field') continue;
      const share = d.res === od.res, crush = od.res === 'tree' || od.res === 'grass';
      if (!share && !crush) continue;
      const ox = o.x + od.size / 2, oy = o.y + od.size / 2;
      if (Math.hypot(ox - cx, oy - cy) > od.rad + (share ? d.rad : 0) + d.size) continue;
      const cl = S._cl[od.res]; let v = 0, cut = 0, sh = 0;
      inRad(ox, oy, od.rad, (tx, ty, i) => {
        if (!resMatch(S, od.res, i)) return;
        if (crush && tx >= x && tx < x + d.size && ty >= y && ty < y + d.size) { cut++; return; }
        const mine = share && Math.hypot(tx + 0.5 - cx, ty + 0.5 - cy) <= d.rad;
        if (mine) sh++;
        v += 1 / Math.max(1, cl[i] + (mine ? 1 : 0));
      });
      const e2 = Math.min(1.5, v / od.norm);
      if (e2 < o.effRes - 0.005) list.push({ id: o.id, name: od.name, a: o.effRes, b: e2, cut, sh, res: od.res });
    }
    return list;
  }
  // 資源 g の、直近の約1分の出入り（実際につくった・つかった・建てるのに払った数）と、つくり手・つかい手のようす
  Sim.flow = function (S, g) {
    const o = io(S), r0 = o.ring[0], sec = r0 ? Math.max(1, S.time - r0.t) : 0;
    const dl = (now, was) => (now[g] || 0) - (was && was[g] || 0);
    const f = { sec, made: r0 ? dl(S.stats.made, r0.made) : 0, used: r0 ? dl(o.use, r0.use) : 0, built: r0 ? dl(o.bld, r0.bld) : 0, makers: {}, users: {}, stuck: [] };
    const st = {};
    for (const b of S.blds) {
      const d = B[b.type];
      if (b.built < 1) continue;
      if (d.uses === g) f.users[d.name] = (f.users[d.name] || 0) + 1;
      if (b.type === 'house' && b.lvl === 4 && g === 'cloth') f.users[H.names[4]] = (f.users[H.names[4]] || 0) + 1;
      if (!d.out) continue;
      if (d.in && d.in[g]) f.users[d.name] = (f.users[d.name] || 0) + 1;
      if (!d.out[g]) continue;
      f.makers[d.name] = (f.makers[d.name] || 0) + 1;
      // つくり手が止まっている理由（多い順に出す）
      let why = null;
      if (!b.on) why = '쉬게 하는 중';
      else if (b.st === 'noroad' || b.st === 'nostore') why = '길이 이어져 있지 않음';
      else if (b.st === 'nostaff') why = '일꾼이 없음';
      else if (b.st === 'nores') why = '주변에 ' + ({ tree: '나무', water: '수면', rock: '바위', ore: '광맥', grass: '풀밭', field: '밭' })[d.res] + ' 없음';
      else if (b.st === 'noin') why = RF.GOODS[b.miss].n + (b.keepW ? ' 부족해서 아끼는 중' : ' 기다리는 중');
      else if (b.st === 'wait') why = '운반이 따라가지 못함';
      if (why) { const k = d.name + '\t' + why; st[k] = (st[k] || 0) + 1; }
    }
    for (const k in st) { const p = k.split('\t'); f.stuck.push({ name: p[0], why: p[1], n: st[k] }); }
    f.stuck.sort((p, q) => q.n - p.n);
    return f;
  };
  // 畑をなぞる前の見通し：どの農場の畑になるか
  Sim.fieldInfo = function (S, x, y) {
    if (!inb(x, y)) return null;
    if (S.dirty) recalc(S);
    let near = false, room = false, n = 0, bd = 1e9;
    for (const b of S.blds) {
      if (b.type !== 'farm') continue;
      const dd = Math.hypot(x + 0.5 - b.x - 1, y + 0.5 - b.y - 1);
      if (dd > B.farm.rad) continue;
      near = true;
      if ((b.resN || 0) < 12) { room = true; if (dd < bd) { bd = dd; n = b.resN || 0; } }
    }
    return { near, room, n, rich: S.base[I(x, y)] === 2 };
  };

  // ───────── 置く前の見通し ─────────
  Sim.preview = function (S, type, x, y) {
    if (S.dirty) recalc(S);
    const d = B[type], c = Sim.canPlace(S, type, x, y);
    const out = { ok: c.ok, why: c.why, lack: c.lack, eff: null, resN: 0, tiles: [], combos: [], covers: [], road: false, rad: 0, mage: false };
    let any = false;
    for (let r = 0; r < 4; r++) if (sideRoads(S, x, y, d.size, r) > 0) any = true;
    out.road = any || !!d.noroad;
    if (d.res) { const re = resEval(S, type, x, y, null); out.eff = re.eff; out.resN = re.n; out.tiles = re.tiles; out.shared = re.shared; }
    out.hurt = hurtBy(S, type, x, y);
    let mul = 1, radB = 0;
    for (const { c: cb, p } of combosFor(S, type, x, y, d.size, 0, false)) {
      out.combos.push({ id: cb.id, name: cb.name, p, known: !!S.disc[cb.id], eff: cb.eff || 0 });
      if (cb.eff) mul += cb.eff;
      if (cb.rad) radB += cb.rad;
    }
    if (d.out) { if (mageNear(S, x, y, d.size, 0)) { mul += 0.25; out.mage = true; } out.eff = (out.eff === null ? 1 : out.eff) * mul; }
    if (d.svc) {
      out.rad = d.rad + radB;
      for (const h of S.blds) if (h.type === 'house' && Math.hypot(x + d.size / 2 - h.x - 0.5, y + d.size / 2 - h.y - 0.5) <= out.rad) out.covers.push(h.id);
    }
    if (d.aura) out.rad = d.aura + radB;
    if (type === 'house') {
      out.sv = {};
      for (const s of S.blds) { const sd = B[s.type]; if (sd.svc && s.built >= 1 && Math.hypot(s.x + s.size / 2 - x - 0.5, s.y + s.size / 2 - y - 0.5) <= sd.rad + (s.radB || 0)) out.sv[sd.svc] = true; }
      out.appeal = inb(x, y) ? S._appeal[I(x, y)] : 0;
    }
    return out;
  };

  // ───────── 建て替え（段階）と王城 ─────────
  Sim.tierCheck = function (S) {
    const t = RF.TIERS[S.tier + 1];
    if (!t) return null;
    const need = [];
    if (t.need.pop) need.push({ n: '인구', a: S.pop, b: t.need.pop });
    if (t.need.l3) need.push({ n: '읍내 가옥', a: RF.houses(S, 3), b: t.need.l3 });
    if (t.need.l4) need.push({ n: '석조 저택', a: RF.houses(S, 4), b: t.need.l4 });
    const lack = Sim.lack(S, t.cost);
    return { t, need, lack, ok: need.every(n => n.a >= n.b) && !lack.length && !S.center.upT };
  };
  Sim.upgradeCenter = function (S) {
    const c = Sim.tierCheck(S);
    if (!c || !c.ok) return false;
    pay(S, c.t.cost);
    S.center.upT = S.center.upDur = c.t.time;
    ev(S, 'upstart', { id: S.center.id });
    return true;
  };
  Sim.castleCheck = function (S) {
    let b = null; for (const x of S.blds) if (x.type === 'castle') b = x;
    if (!b || b.built < 1 || b.lvl >= 3) return null;
    const st = RF.CASTLE[b.lvl + 1], lack = Sim.lack(S, st.cost);
    return { b, st, lack, ok: !lack.length && !b.upT };
  };
  Sim.castleNext = function (S) {
    const c = Sim.castleCheck(S);
    if (!c || !c.ok) return false;
    pay(S, c.st.cost);
    c.b.upT = c.b.upDur = c.st.time;
    ev(S, 'upstart', { id: c.b.id });
    return true;
  };

  // ───────── 歩く人 ─────────
  function setPos(w) {
    const a = w.path[w.i], b = w.path[Math.min(w.i + 1, w.path.length - 1)];
    const ax = a % N + 0.5, ay = ((a / N) | 0) + 0.5, bx = b % N + 0.5, by = ((b / N) | 0) + 0.5;
    w.x = ax + (bx - ax) * w.f; w.y = ay + (by - ay) * w.f;
    if (bx !== ax || by !== ay) { w.dx = bx - ax; w.dy = by - ay; }
  }
  function spawn(S, k, path, o) {
    const w = Object.assign({ id: S.wid++, k, path, i: 0, f: 0, dx: 0, dy: 1, wait: 0, look: (Math.random() * 1e6) | 0 }, o);
    setPos(w); S.walkers.push(w);
    return w;
  }
  function arrive(S, w) {
    if (w.k === 'haul') {
      const cap = Sim.cap(S), got = {};
      for (const g in w.carry) { const n = Math.max(0, Math.min(w.carry[g], cap - S.stock[g])); S.stock[g] += n; got[g] = n; }
      const t = w.path[w.path.length - 1];
      ev(S, 'deliver', { x: t % N, y: (t / N) | 0, got, b: w.b });
      w.k = 'back'; w.carry = null; w.path = w.path.slice().reverse(); w.i = 0; w.f = 0; w.wait = 0.5;
      setPos(w);
      return false;
    }
    if (w.k === 'back') { const b = Sim.byId(S, w.b); if (b) b.out = false; return true; }
    if (w.k === 'settler') {
      const h = Sim.byId(S, w.b);
      if (h) { h.inc = Math.max(0, h.inc - 1); if (h.built >= 1 && h.res < H.cap[h.lvl]) { h.res++; S.pop++; ev(S, 'arrive', { id: h.id }); } }
      return true;
    }
    if (w.k === 'stroll' && !w.ret) {
      w.ret = true; w.path = w.path.slice().reverse(); w.i = 0; w.f = 0; w.wait = 2 + Math.random() * 4;
      setPos(w);
      return false;
    }
    return true;
  }
  function moveWalkers(S, dt) {
    const ws = S.walkers;
    for (let n = ws.length - 1; n >= 0; n--) {
      const w = ws[n];
      if (w.wait > 0) { w.wait -= dt; continue; }
      const r = S.road[w.path[w.i]];
      w.f += (r === 2 ? 2.4 : 1.75) * (w.k === 'stroll' ? 0.62 : 1) * dt;
      while (w.f >= 1 && w.i < w.path.length - 1) { w.f -= 1; w.i++; }
      if (w.i >= w.path.length - 1) { w.f = 0; setPos(w); if (arrive(S, w)) ws.splice(n, 1); }
      else setPos(w);
    }
  }

  // ───────── 生産 ─────────
  function produce(S, b, d, dt, cap) {
    let st = 'ok';
    if (!b.on) st = 'off';
    else if (!b.conn) st = 'noroad';
    else if (S._dS[b.door] >= INF) st = 'nostore';
    else if (b.staff <= 0) st = 'nostaff';
    else if (b.eff < 0.02) st = 'nores';
    else {
      if (!b.cyc) {
        if (b.buf >= 2) st = 'wait';
        else {
          let full = true; for (const g in d.out) if (S.stock[g] < cap) full = false;
          let miss = null; if (d.in) for (const g in d.in) if (S.stock[g] < d.in[g] + (d.keep && d.keep[g] || 0)) { miss = g; b.keepW = S.stock[g] >= d.in[g]; break; }
          if (full) st = 'full';
          else if (miss) { st = 'noin'; b.miss = miss; }
          else { if (d.in) for (const g in d.in) { S.stock[g] -= d.in[g]; used(S, g, d.in[g]); } b.cyc = true; }
        }
      }
      if (b.cyc) {
        b.prog += dt * b.eff * b.staff / d.time;
        if (b.prog >= 1) {
          b.prog = 0; b.cyc = false; b.buf++;
          for (const g in d.out) S.stats.made[g] = (S.stats.made[g] || 0) + d.out[g];
          ev(S, 'made', { id: b.id });
        }
        if (b.staff < 1) st = 'short';
      }
    }
    b.st = st;
    if (b.buf > 0 && !b.out && b.conn) {
      const p = descend(S._dS, b.door);
      if (p) {
        const carry = {}; for (const g in d.out) carry[g] = d.out[g] * b.buf;
        b.buf = 0; b.out = true;
        spawn(S, 'haul', p, { b: b.id, carry });
      }
    }
  }

  // ───────── 1秒ごと ─────────
  function second(S) {
    // 働き手の割りふり（食べものを先に）
    let free = S.pop, jobs = 0;
    const order = S.blds.filter(b => B[b.type].workers && b.built >= 1 && b.on && b.conn);
    order.sort((a, b) => ((FOOD_FIRST[b.type] || 0) - (FOOD_FIRST[a.type] || 0)) || (a.id - b.id));
    for (const b of S.blds) if (B[b.type].workers) b.staff = 0;
    for (const b of order) { const need = B[b.type].workers; jobs += need; const a = Math.min(need, free); b.staff = a / need; free -= a; }
    S.jobs = jobs; S.idle = free;

    // 酒場のエール
    for (const b of S.blds) {
      const d = B[b.type];
      if (!d.uses || b.built < 1) continue;
      if (b.dry === undefined) b.dry = true;
      b.useT = (b.useT || 0) + 1;
      if (b.dry || b.useT >= d.useTime) {
        if (S.stock[d.uses] > 0 && b.conn && b.staff > 0) { if (b.useT >= d.useTime || b.dry) { S.stock[d.uses]--; used(S, d.uses, 1); b.useT = 0; } b.dry = false; }
        else if (b.useT >= d.useTime) b.dry = true;
      }
    }
    services(S);

    // 食べる
    S.eat += S.pop * RF.FOOD_PER_SEC;
    let starving = false;
    while (S.eat >= 1) {
      if (S.stock.fish > 0 && S.stock.fish >= S.stock.bread) { S.stock.fish--; S.eat -= 1; used(S, 'fish', 1); }
      else if (S.stock.bread > 0) { S.stock.bread--; S.eat -= 2; used(S, 'bread', 1); }
      else if (S.stock.fish > 0) { S.stock.fish--; S.eat -= 1; used(S, 'fish', 1); }
      else { starving = true; S.eat = 1; break; }
    }
    if (starving) { S.hunger++; if (S.hunger === 12) ev(S, 'warn', { k: 'hunger' }); }
    else S.hunger = Math.max(0, S.hunger - 3);

    // 木材が尽きても詰まないように、広場の人が薪を少しずつ拾う（8まで）
    if (S.stock.wood < 8) { S.glean = (S.glean || 0) + 1; if (S.glean >= 6) { S.glean = 0; S.stock.wood++; } }

    // 家：育つ・しぼむ・税
    let tax = 4 * 0.5, nL4 = 0, cap = 4, houses = [];
    for (const h of S.blds) {
      if (h.type !== 'house' || h.built < 1) continue;
      houses.push(h);
      cap += H.cap[h.lvl];
      tax += h.res * H.tax[h.lvl];
      if (h.lvl === 4) nL4++;
      let okCur = h.conn, warn = h.conn ? null : 'road';
      for (let l = 2; l <= h.lvl && okCur; l++) for (const k of H.needs[l]) if (!needOk(S, h, k)) { okCur = false; warn = k; break; }
      h.warn = warn;
      if (!okCur && h.lvl > 1) {
        h.bad++;
        // 家ごとに少しずつずらして、いっせいにしぼまないようにする
        if (h.bad >= 60 + (h.id % 7) * 12) {
          h.lvl--; h.bad = 0; h.up = 0;
          const over = h.res - H.cap[h.lvl];
          if (over > 0) { h.res -= over; S.pop -= over; }
          ev(S, 'devolve', { id: h.id });
        }
      } else h.bad = Math.max(0, h.bad - 2);
      h.want = null;
      if (okCur && h.lvl < 4) {
        let ok = true;
        for (const k of H.needs[h.lvl + 1]) if (!needOk(S, h, k)) { ok = false; if (!h.want) h.want = k; }
        if (h.lvl >= H.maxByTier[S.tier]) { ok = false; h.want = null; }
        if (ok && h.res > 0) { h.up++; if (h.up >= 4) { h.lvl++; h.up = 0; h.bad = 0; S.stats.evolved++; ev(S, 'evolve', { id: h.id, lvl: h.lvl }); } }
        else h.up = 0;
      }
    }
    S.cap = cap;
    S.gold += tax / 60;
    S.taxRate = tax;

    // 布をつかう
    S.wear += nL4 / 400;
    while (S.wear >= 1) { S.wear -= 1; if (S.stock.cloth > 0) { S.stock.cloth--; used(S, 'cloth', 1); } }

    // 飢えが続くと、住民が去る
    if (S.hunger > 25 && S.hunger % 6 === 0) {
      const hs = houses.filter(h => h.res > 0);
      if (hs.length) {
        const h = hs[(Math.random() * hs.length) | 0]; h.res--; S.pop--;
        const p = h.conn ? findPath(S, h.door, S.entry) : null;
        if (p) spawn(S, 'leave', p, {});
        ev(S, 'left', { id: h.id });
      }
    }

    // そぞろ歩き（見た目だけ）
    S.strollT -= 1;
    if (S.strollT <= 0) {
      S.strollT = 1.5;
      let ns = 0; for (const w of S.walkers) if (w.k === 'stroll') ns++;
      const hs = houses.filter(h => h.res > 0 && h.conn);
      if (hs.length && ns < Math.min(26, S.pop / 4)) {
        const h = hs[(Math.random() * hs.length) | 0];
        const ts = S.blds.filter(t => (B[t.type].svc || t.type === 'center' || t.type === 'house') && t.built >= 1 && t.conn && t !== h && Math.abs(t.x - h.x) + Math.abs(t.y - h.y) < 16);
        if (ts.length) {
          const t = ts[(Math.random() * ts.length) | 0];
          const p = findPath(S, h.door, t.door);
          if (p && p.length > 1 && p.length < 34) spawn(S, 'stroll', p, { b: h.id, to: t.id });
        }
      }
    }

    // 交易
    for (const b of S.blds) {
      if (b.type !== 'trade' || b.built < 1 || !b.conn || b.staff <= 0 || !b.on) continue;
      b.tt = (b.tt || 0) + 1;
      if (b.tt < 4) continue;
      b.tt = 0;
      const capS = Sim.cap(S);
      for (const g in S.trade) {
        const m = S.trade[g], pr = RF.PRICE[g];
        if (m === 'sell' && S.stock[g] > 20) {
          const n = Math.min(2, S.stock[g] - 20); S.stock[g] -= n;
          const gain = n * pr * (1 + (b.priceB || 0)); S.gold += gain; b.sold = (b.sold || 0) + gain;
          ev(S, 'trade', { id: b.id, g, n: -n });
        } else if (m === 'buy' && S.stock[g] < 30 && S.stock[g] < capS) {
          const cost = Math.ceil(pr * 2.5) * 2;
          if (S.gold >= cost) { S.gold -= cost; S.stock[g] += 2; ev(S, 'trade', { id: b.id, g, n: 2 }); }
        }
      }
    }

    if (S.pop > S.stats.peak) S.stats.peak = S.pop;
    // 資源の出入り：10秒ごとに累計を控え、直近60秒ぶんの差を出せるようにする
    { const o = io(S); if (!o.ring.length || S.time - o.ring[o.ring.length - 1].t >= 10) { o.ring.push({ t: S.time, made: Object.assign({}, S.stats.made), use: Object.assign({}, o.use), bld: Object.assign({}, o.bld) }); if (o.ring.length > 7) o.ring.shift(); } }
    // 目標
    while (S.goal < RF.GOALS.length) {
      const g = RF.GOALS[S.goal], p = g.prog(S);
      if (!(g.done ? g.done(S) : p[0] >= p[1]) && !(g.t !== undefined && S.tier > g.t)) break;
      if (g.gift) give(S, g.gift, 1);
      S.goal++;
      ev(S, 'goal', { id: g.id, gift: g.gift });
    }
  }

  // ───────── 時間を進める ─────────
  Sim.step = function (S, dt) {
    S.time += dt;
    if (S.dirty) recalc(S);
    const cap = Sim.cap(S);
    for (const b of S.blds) {
      const d = B[b.type];
      if (b.built < 1) {
        b.built += dt / (d.bt || 3);
        if (b.built >= 1) {
          b.built = 1; S.dirty = true;
          if (b.type === 'castle') S.castleLvl = 1;
          tilesDirty(S, b.x - 1, b.y - 1, b.x + b.size + 3, b.y + b.size + 3);
          ev(S, 'built', { id: b.id });
        }
        continue;
      }
      if (b.upT > 0) {
        b.upT -= dt;
        if (b.upT <= 0) {
          b.upT = 0;
          if (b.type === 'center') { S.tier++; ev(S, 'tier', { tier: S.tier }); }
          else if (b.type === 'castle') {
            b.lvl++; S.castleLvl = b.lvl; ev(S, 'stage', { id: b.id, lvl: b.lvl });
            if (b.lvl >= 3 && !S.won) { S.won = S.time; ev(S, 'win', {}); }
          }
          S.dirty = true;
          tilesDirty(S, b.x - 1, b.y - 1, b.x + b.size + 4, b.y + b.size + 4);
        }
      }
      if (d.out) produce(S, b, d, dt, cap);
    }
    if (S.dirty) recalc(S);
    moveWalkers(S, dt);

    // 移り住む人
    S.immT -= dt;
    if (S.immT <= 0) {
      S.immT = 1.2;
      if (S.stock.fish + S.stock.bread > 0 && S.hunger < 5) {
        let best = null, bf = 0, total = 0;
        for (const h of S.blds) if (h.type === 'house' && h.built >= 1 && h.conn) {
          const f = H.cap[h.lvl] - h.res - h.inc;
          if (f > 0) { total += f; const sc = f + Math.random(); if (sc > bf) { bf = sc; best = h; } }
        }
        if (best) {
          let p = findPath(S, S.entry, best.door);
          if (!p && S.center.door >= 0) p = findPath(S, S.center.door, best.door);
          if (p) { best.inc++; spawn(S, 'settler', p, { b: best.id }); S.immT = total > 8 ? 0.9 : 1.8; }
        }
      }
    }

    S.acc += dt;
    while (S.acc >= 1) { S.acc -= 1; second(S); }
  };

  // 建物のようすを短い言葉に
  Sim.statusText = function (S, b) {
    const d = B[b.type];
    if (b.built < 1) return { k: 'build', s: '건설 중' };
    if (!b.on) return { k: 'off', s: '휴지 중' };
    if (!d.noroad && !b.conn && b.type !== 'center') return { k: 'bad', s: '길이 이어져 있지 않습니다' };
    if (d.out) {
      switch (b.st) {
        case 'nostore': return { k: 'bad', s: '창고나 광장으로 가는 길이 없습니다' };
        case 'nostaff': return { k: 'bad', s: '일꾼이 없습니다' };
        case 'nores': return { k: 'bad', s: d.res === 'field' ? '근처에 밭이 없습니다' : '주변에 자원이 없습니다' };
        case 'noin': return { k: 'warn', s: RF.GOODS[b.miss].n + (b.keepW ? ' ' + d.keep[b.miss] + '개를 넘기를 기다리고 있습니다' : ' 기다리고 있습니다') };
        case 'full': return { k: 'warn', s: '비축이 가득 찼습니다' };
        case 'wait': return { k: 'ok', s: '운반꾼이 돌아오기를 기다리고 있습니다' };
        case 'short': return { k: 'warn', s: '일꾼이 부족합니다' };
      }
      if (d.res && b.effRes < 0.35) return { k: 'warn', s: d.res === 'field' ? '밭이 부족합니다' : '주변 자원이 줄어들고 있습니다', low: true };
      return { k: 'ok', s: '작업 중' };
    }
    if (d.workers && b.staff <= 0) return { k: 'bad', s: '일꾼이 없습니다' };
    if (d.uses && b.dry) return { k: 'warn', s: RF.GOODS[d.uses].n + ' 기다리고 있습니다' };
    if (d.workers && b.staff < 1) return { k: 'warn', s: '일꾼이 부족합니다' };
    return { k: 'ok', s: d.svc ? '주변 집에 배달하고 있습니다' : '' };
  };

  // ───────── 保存と復帰 ─────────
  const enc = a => { let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(48 + a[i]); return s; };
  const dec = (s, a) => { for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i) - 48; };
  Sim.save = function (S) {
    const stock = Object.assign({}, S.stock), cap = Sim.cap(S);
    for (const w of S.walkers) if (w.k === 'haul' && w.carry) for (const g in w.carry) stock[g] = Math.min(Math.max(cap, stock[g]), stock[g] + w.carry[g]);
    return {
      v: 1, seed: S.seed, name: S.name, time: S.time, tier: S.tier, won: S.won, castleLvl: S.castleLvl,
      feat: enc(S.feat), road: enc(S.road), field: enc(S.field), fvar: Array.from(S.fvar),
      blds: S.blds.map(b => ({ id: b.id, type: b.type, x: b.x, y: b.y, rot: b.rot, built: b.built, on: b.on, t0: b.t0, seed: b.seed,
        lvl: b.lvl, res: b.res, prog: b.prog, buf: b.buf, cyc: b.cyc, upT: b.upT || 0, upDur: b.upDur || 0, dry: b.dry })),
      nextId: S.nextId, stock, gold: S.gold, pop: S.pop, disc: S.disc, goal: S.goal, stats: S.stats, trade: S.trade,
      eat: S.eat, wear: S.wear, hunger: S.hunger
    };
  };
  Sim.load = function (o) {
    const S = Sim.newGame(o.seed, o.name);
    S.blds.length = 0; S.bld.fill(0); S.center = null;
    dec(o.feat, S.feat); dec(o.road, S.road); dec(o.field, S.field);
    if (o.fvar) S.fvar.set(o.fvar);
    for (const s of o.blds) {
      const b = addBld(S, s.type, s.x, s.y, s.rot);
      Object.assign(b, s, { inc: 0, out: false, staff: 0 });
    }
    S.nextId = o.nextId;
    Object.assign(S, { time: o.time, tier: o.tier, won: o.won, castleLvl: o.castleLvl || 0, gold: o.gold, pop: o.pop, disc: o.disc || {},
      goal: o.goal, stats: o.stats, trade: o.trade || {}, eat: o.eat || 0, wear: o.wear || 0, hunger: o.hunger || 0 });
    Object.assign(S.stock, o.stock);
    S.ev.length = 0; S.dirty = true;
    recalc(S);
    second(S); S.ev.length = 0;
    return S;
  };
})(typeof window !== 'undefined' ? window : globalThis);
