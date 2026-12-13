// まちかけら：シミュレーション本体（描画なし。ブラウザと Node の両方で動く）
(function (root) {
  'use strict';
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.MKDATA;
  const { TYPES, GOODS, GOOD_ORDER, HOUSE, KEY, TEMPLATES, BELL, FIRST_OFFERS, CHAPTERS, BELL_NEED, MEISHO, MAP, REGION_MAP, CONST } = D;
  const W = CONST.W, H = CONST.H, N = W * H;
  const DIRS8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  const DIRS4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const TPL = {};
  TEMPLATES.forEach(t => { TPL[t.id] = t; });
  TPL[BELL.id] = BELL;

  // ---------- 乱数 ----------
  function rand(S) {
    let t = (S.rs = (S.rs + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // ---------- 生成 ----------
  function create(opts) {
    opts = opts || {};
    const S = {
      v: 1,
      seed: opts.seed || ((Math.random() * 1e9) | 0),
      rs: 0,
      ter: [], reg: [],
      unlocked: [true, false, false, false, false],
      bs: {}, pieces: {}, nextId: 1,
      walkers: [],
      coins: CONST.START_COINS,
      time: 0, day: 1, dayT: 4,
      ch: 0, chDone: [],
      offers: [], bought: 0, rerolls: 0, feature: [],
      found: {},
      stats: { bread2house: 0, delivered: {}, produced: {}, rentTotal: 0, placed: 0 },
      pop: 0, popPeak: 0,
      bellId: 0, ended: false, endDay: 0,
      lastRent: 0,
    };
    S.rs = S.seed | 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      S.ter.push(MAP[y][x]);
      S.reg.push(+REGION_MAP[y][x]);
    }
    // 広場
    for (let i = 0; i < N; i++) if (S.ter[i] === 'P') {
      S.ter[i] = '.';
      addBuilding(S, 'plaza', i % W, (i / W) | 0, 0);
    }
    attachCache(S);
    rebuild(S);
    FIRST_OFFERS.forEach(id => S.offers.push(makeOffer(S, TPL[id], 0)));
    return S;
  }

  function attachCache(S) {
    Object.defineProperty(S, '_c', { value: { dist: {}, prev: {}, links: {}, walk: null, seen: {} }, enumerable: false, writable: true, configurable: true });
    Object.defineProperty(S, 'ev', { value: [], enumerable: false, writable: true, configurable: true });
    S.occ = new Array(N).fill(0);
    for (const id in S.bs) {
      const b = S.bs[id];
      for (const i of bCells(b)) S.occ[i] = b.id;
    }
  }

  function load(json) {
    const S = typeof json === 'string' ? JSON.parse(json) : json;
    attachCache(S);
    rebuild(S);
    return S;
  }
  function save(S) {
    const o = Object.assign({}, S);
    delete o.occ;
    return JSON.stringify(o);
  }

  function bCells(b) { return b.cells ? b.cells : [b.y * W + b.x]; }

  function addBuilding(S, t, x, y, pieceId, cells) {
    const id = S.nextId++;
    const ty = TYPES[t];
    const b = { id, t, x, y, piece: pieceId, stock: {}, inc: {}, out: 0, prog: 0, working: false, busy: 0, stars: 1, util: 0, status: 'idle', born: S.time };
    if (cells) b.cells = cells;
    if (ty.kind === 'house') { b.lv = 1; b.eatT = 0; b.grow = 0; b.happy = true; b.comfort = 0; b.maxLv = 1; }
    if (ty.kind === 'bell') { b.got = { stone: 0, plank: 0, cloth: 0 }; b.done = false; }
    S.bs[id] = b;
    if (S.occ) for (const i of bCells(b)) S.occ[i] = id;
    return b;
  }

  // ---------- 地形と条件 ----------
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < H; }
  function isMeisho(ch) { return !!MEISHO[ch]; }

  // マス i の性質（virt: 仮置きのマス→施設名）
  function cellInfo(S, i, virt) {
    const t = S.ter[i];
    let bt = virt && virt.has(i) ? virt.get(i) : (S.occ[i] ? S.bs[S.occ[i]].t : null);
    const o = { water: false, forest: false, rock: false, green: false, open: false, tall: false, noisy: false, bt: bt, meisho: null };
    if (bt) {
      const ty = TYPES[bt];
      o.tall = !!ty.tall; o.noisy = !!ty.noisy;
      if (ty.tags) for (const g of ty.tags) o[g] = true;
      if (bt === 'bridge') o.water = true;
    } else {
      if (t === '~' || t === '=') o.water = true;
      else if (t === 'T') { o.forest = true; o.green = true; }
      else if (t === '^') o.rock = true;
      else if (t === '.' || t === ',' || t === 's') o.open = true;
      if (isMeisho(t)) { o.meisho = t; for (const g of MEISHO[t].tags) o[g] = true; }
    }
    return o;
  }

  function countTag(S, x, y, tag, virt) {
    let n = 0;
    for (const [dx, dy] of DIRS8) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const c = cellInfo(S, ny * W + nx, virt);
      if (tag === 'greenwater') { if (c.green || c.water) n++; }
      else if (c[tag]) n++;
      else if (c.bt === tag) n++;
    }
    return n;
  }

  function condMet(S, cond, x, y, virt) {
    if (cond.kind === 'quiet') return countTag(S, x, y, 'noisy', virt) === 0;
    const n = countTag(S, x, y, cond.tag, virt);
    if (cond.kind === 'near') return n >= cond.n;
    if (cond.kind === 'few') return n <= cond.n;
    return false;
  }

  function meishoBoost(S, t, x, y) {
    for (const [dx, dy] of DIRS8) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const ch = S.ter[ny * W + nx];
      if (isMeisho(ch) && MEISHO[ch].boost.indexOf(t) >= 0) return ch;
    }
    return null;
  }

  // 施設 t を (x,y) に置いたときの評価
  function evalAt(S, t, x, y, virt) {
    const ty = TYPES[t];
    const r = { stars: null, met: [], req: true, boost: null };
    if (!ty.conds) return r;
    r.met = ty.conds.map(c => condMet(S, c, x, y, virt));
    if (ty.req) r.req = condMet(S, ty.req, x, y, virt);
    r.boost = meishoBoost(S, t, x, y);
    const m = r.met.filter(Boolean).length;
    if (ty.kind === 'house') {
      r.comfort = Math.min(3, m + (r.boost ? 1 : 0));
      r.maxLv = 1 + r.comfort;
      r.stars = r.comfort;
    } else {
      r.stars = r.req ? Math.min(4, 1 + m + (r.boost ? 1 : 0)) : 0;
    }
    return r;
  }

  function walkableCell(S, i) {
    if (!S.unlocked[S.reg[i]]) return false;
    const t = S.ter[i];
    const bid = S.occ[i];
    if (bid) {
      const bt = S.bs[bid].t;
      if (TYPES[bt].block) return false;
      return true;
    }
    if (t === '~' || t === '^') return false;
    if (isMeisho(t) && t !== 'E') return false;
    return true;
  }

  function buildableCell(S, i, onWater) {
    if (!S.unlocked[S.reg[i]]) return false;
    if (S.occ[i]) return false;
    const t = S.ter[i];
    if (onWater) return t === '~';
    return t === '.' || t === ',' || t === 's' || t === 'T';
  }

  // ---------- 経路と届く範囲 ----------
  function bfs(S, starts, walk, virtBlock) {
    const dist = new Int16Array(N).fill(-1);
    const prev = new Int32Array(N).fill(-1);
    const q = new Int32Array(N);
    let h = 0, tl = 0;
    for (const s of starts) { dist[s] = 0; q[tl++] = s; }
    while (h < tl) {
      const c = q[h++];
      const cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of DIRS4) {
        const nx = cx + dx, ny = cy + dy;
        if (!inb(nx, ny)) continue;
        const ni = ny * W + nx;
        if (dist[ni] >= 0) continue;
        if (!walk[ni] || (virtBlock && virtBlock.has(ni))) {
          // 歩けないマスでも「到着点」としては距離を記録（建物そのもの・池の工房はない）
          continue;
        }
        dist[ni] = dist[c] + 1; prev[ni] = c; q[tl++] = ni;
      }
    }
    return { dist, prev };
  }

  function isDeliverer(t) { const k = TYPES[t].kind; return k === 'prod' || k === 'proc' || k === 'market'; }
  function outputsOf(t) { const ty = TYPES[t]; if (ty.kind === 'market') return GOOD_ORDER; return ty.out ? [ty.out] : []; }
  function acceptsStatic(t, g) {
    const ty = TYPES[t];
    if (ty.kind === 'proc') return !!ty.in[g];
    if (ty.kind === 'house') return g === 'bread' || g === 'fish' || g === 'plank' || g === 'stone' || g === 'cloth';
    if (ty.kind === 'market') return true;
    if (ty.kind === 'bell') return g === 'stone' || g === 'plank' || g === 'cloth';
    return false;
  }
  function rangeOf(t) { return TYPES[t].range || CONST.RANGE; }

  function rebuild(S) {
    const c = S._c;
    const walk = new Uint8Array(N);
    for (let i = 0; i < N; i++) walk[i] = walkableCell(S, i) ? 1 : 0;
    c.walk = walk;
    c.dist = {}; c.prev = {}; c.links = {};
    // 評価（★）
    for (const id in S.bs) {
      const b = S.bs[id];
      const e = evalAt(S, b.t, b.x, b.y, null);
      b.met = e.met; b.req = e.req; b.boost = e.boost;
      if (e.stars !== null) b.stars = e.stars;
      if (TYPES[b.t].kind === 'house') { b.comfort = e.comfort; b.maxLv = e.maxLv; }
    }
    // 届く範囲
    const ids = Object.keys(S.bs).map(Number);
    for (const id of ids) {
      const b = S.bs[id];
      if (!isDeliverer(b.t)) continue;
      const r = bfs(S, bCells(b), walk);
      c.dist[id] = r.dist; c.prev[id] = r.prev;
      const outs = outputsOf(b.t);
      const R = rangeOf(b.t);
      const list = [];
      for (const tid of ids) {
        if (tid === id) continue;
        const tb = S.bs[tid];
        const tk = TYPES[tb.t].kind;
        if (TYPES[b.t].kind === 'market' && tk === 'market') continue;
        if (!outs.some(g => acceptsStatic(tb.t, g))) continue;
        let best = -1, bestCell = -1;
        for (const ci of bCells(tb)) {
          const d = r.dist[ci];
          if (d >= 0 && (best < 0 || d < best)) { best = d; bestCell = ci; }
        }
        if (best >= 0 && best <= R) list.push({ to: tid, d: best, cell: bestCell, market: tk === 'market' });
      }
      list.sort((a, b2) => a.d - b2.d);
      c.links[id] = list;
    }
  }

  // ---------- かけら ----------
  function shapeOf(tpl, rot) {
    const cells = [];
    tpl.rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] !== '.') cells.push({ dx: x, dy: y, k: KEY[row[x]] }); });
    // 中心に近いマスを軸にする
    const cx = cells.reduce((s, c) => s + c.dx, 0) / cells.length;
    const cy = cells.reduce((s, c) => s + c.dy, 0) / cells.length;
    let piv = cells[0], pd = 1e9;
    for (const c of cells) { const d = Math.hypot(c.dx - cx, c.dy - cy); if (d < pd - 1e-6) { pd = d; piv = c; } }
    let out = cells.map(c => ({ dx: c.dx - piv.dx, dy: c.dy - piv.dy, k: c.k }));
    for (let r = 0; r < ((rot % 4) + 4) % 4; r++) out = out.map(c => ({ dx: -c.dy, dy: c.dx, k: c.k }));
    return out;
  }

  function basePrice(tpl) {
    let p = 0;
    for (const row of tpl.rows) for (const ch of row) if (ch !== '.') p += TYPES[KEY[ch]].price;
    return Math.max(1, p + (tpl.adj || 0));
  }
  function priceOf(S, tpl) {
    if (tpl.id === BELL.id) return 0;
    const n = S.bought;
    return Math.max(1, Math.round(basePrice(tpl) * (1 + n * CONST.PRICE_A + n * n * CONST.PRICE_B)));
  }
  function makeOffer(S, tpl, rot) { return { tpl: tpl.id, rot: rot || 0, price: priceOf(S, tpl) }; }

  function tierAvail(S) {
    let t = 0;
    if (S.unlocked[1]) t = Math.max(t, 1);
    if (S.unlocked[2]) t = Math.max(t, 2);
    if (S.unlocked[3] || S.unlocked[4]) t = Math.max(t, 3);
    return t;
  }

  function genOffer(S, exclude) {
    while (S.feature.length) {
      const id = S.feature.shift();
      if (exclude.indexOf(id) < 0) return makeOffer(S, TPL[id], (rand(S) * 4) | 0);
    }
    const ta = tierAvail(S);
    const pool = TEMPLATES.filter(t => t.tier <= ta && exclude.indexOf(t.id) < 0);
    // 新しい土地のかけらは少し出やすく
    const wts = pool.map(t => t.w * (t.tier === ta && ta > 0 ? 1.25 : 1));
    let sum = wts.reduce((a, b) => a + b, 0), r = rand(S) * sum;
    for (let k = 0; k < pool.length; k++) { r -= wts[k]; if (r <= 0) return makeOffer(S, pool[k], (rand(S) * 4) | 0); }
    return makeOffer(S, pool[pool.length - 1], 0);
  }

  function refillOffers(S) {
    for (let k = 0; k < 3; k++) {
      if (!S.offers[k]) {
        const ex = S.offers.filter(Boolean).map(o => o.tpl);
        S.offers[k] = genOffer(S, ex);
      }
    }
  }

  function reroll(S) {
    if (S.coins < CONST.REROLL) return false;
    S.coins -= CONST.REROLL;
    S.rerolls++;
    const old = S.offers.map(o => o && o.tpl);
    S.offers = [null, null, null];
    for (let k = 0; k < 3; k++) {
      const ex = S.offers.filter(Boolean).map(o => o.tpl).concat(old);
      S.offers[k] = genOffer(S, ex);
    }
    S.ev.push({ e: 'reroll' });
    return true;
  }

  // 置けるか・置いたらどうなるか
  function cellsAt(tplId, rot, ax, ay) {
    const tpl = TPL[tplId];
    return shapeOf(tpl, rot).map(c => ({ x: ax + c.dx, y: ay + c.dy, k: c.k }));
  }

  function canPlace(S, cells) {
    for (const c of cells) {
      if (!inb(c.x, c.y)) return { ok: false, why: 'out' };
      const i = c.y * W + c.x;
      if (!S.unlocked[S.reg[i]]) return { ok: false, why: 'fog' };
      if (!buildableCell(S, i, TYPES[c.k].onWater)) return { ok: false, why: S.occ[i] ? 'occ' : 'terrain' };
    }
    return { ok: true };
  }

  // プレビュー：各マスの★、荷のつながり、まわりの施設への影響
  function preview(S, cells, opt) {
    opt = opt || {};
    const res = { ok: canPlace(S, cells).ok, cells: [], links: [], affected: [] };
    const virt = new Map();
    for (const c of cells) if (inb(c.x, c.y)) virt.set(c.y * W + c.x, c.k);
    for (const c of cells) {
      if (!inb(c.x, c.y)) { res.cells.push(Object.assign({}, c, { ev: null })); continue; }
      const e = evalAt(S, c.k, c.x, c.y, virt);
      res.cells.push(Object.assign({}, c, { ev: e }));
    }
    if (!inb(cells[0].x, cells[0].y)) return res;
    // まわりの施設の★の変化
    const seen = {};
    for (const c of cells) {
      for (const [dx, dy] of DIRS8) {
        const nx = c.x + dx, ny = c.y + dy;
        if (!inb(nx, ny)) continue;
        const bid = S.occ[ny * W + nx];
        if (!bid || seen[bid] || virt.has(ny * W + nx)) continue;
        seen[bid] = 1;
        const b = S.bs[bid];
        if (!TYPES[b.t].conds) continue;
        const e = evalAt(S, b.t, b.x, b.y, virt);
        const before = b.stars, after = e.stars;
        if (before !== after) res.affected.push({ id: bid, x: b.x, y: b.y, t: b.t, before, after });
      }
    }
    if (opt.noLinks) return res;
    // 荷のつながり
    const c = S._c;
    const blockPond = new Set();
    for (const cc of cells) if (TYPES[cc.k].block && inb(cc.x, cc.y)) blockPond.add(cc.y * W + cc.x);
    for (const cc of cells) {
      if (!inb(cc.x, cc.y)) continue;
      const i = cc.y * W + cc.x;
      // 入ってくる荷
      for (const id in c.links) {
        const d = S.bs[id];
        const outs = outputsOf(d.t);
        const g = outs.find(g2 => acceptsStatic(cc.k, g2));
        if (!g) continue;
        if (TYPES[d.t].kind === 'market' && TYPES[cc.k].kind === 'market') continue;
        const dist = c.dist[id][i];
        if (dist >= 0 && dist <= rangeOf(d.t)) res.links.push({ dir: 'in', from: { x: d.x, y: d.y }, to: { x: cc.x, y: cc.y }, good: TYPES[d.t].kind === 'market' ? null : g, fromT: d.t, toT: cc.k, d: dist });
      }
      // 出ていく荷
      if (isDeliverer(cc.k) && !TYPES[cc.k].block) {
        const walk = c.walk.slice();
        for (const [vi] of virt) if (!TYPES[virt.get(vi)].block) walk[vi] = 1;
        const r = bfs(S, [i], walk, blockPond);
        const outs = outputsOf(cc.k);
        const R = rangeOf(cc.k);
        for (const id in S.bs) {
          const tb = S.bs[id];
          if (TYPES[cc.k].kind === 'market' && TYPES[tb.t].kind === 'market') continue;
          const g = outs.find(g2 => acceptsStatic(tb.t, g2));
          if (!g) continue;
          let best = -1;
          for (const ci of bCells(tb)) { const d = r.dist[ci]; if (d >= 0 && (best < 0 || d < best)) best = d; }
          if (best >= 0 && best <= R) res.links.push({ dir: 'out', from: { x: cc.x, y: cc.y }, to: { x: tb.x, y: tb.y }, good: TYPES[cc.k].kind === 'market' ? null : g, fromT: cc.k, toT: tb.t, d: best });
        }
        // かけらの中どうし
        for (const c2 of cells) {
          if (c2 === cc || !inb(c2.x, c2.y)) continue;
          const g = outs.find(g2 => acceptsStatic(c2.k, g2));
          if (!g) continue;
          const d = r.dist[c2.y * W + c2.x];
          if (d >= 0 && d <= R) res.links.push({ dir: 'self', from: { x: cc.x, y: cc.y }, to: { x: c2.x, y: c2.y }, good: g, fromT: cc.k, toT: c2.k, d });
        }
      }
    }
    return res;
  }

  // 空くじらのおすそわけ：家が1軒もなく、家賃が入らず、家のかけらを買うことも
  // 市を入れ替えることもできないときだけ、家×2のかけらを1つ無料でくれる。
  // 状態から毎回判断するので、保存データに何も足さない（前からのセーブでも働く）。
  const RELIEF_TPL = 'HH';
  function hasHouse(S) {
    for (const id in S.bs) if (TYPES[S.bs[id].t].kind === 'house') return true;
    return false;
  }
  function tplHas(tplId, kind) {
    for (const row of TPL[tplId].rows) for (const ch of row) if (ch !== '.' && TYPES[KEY[ch]].kind === kind) return true;
    return false;
  }
  function reliefAvail(S) {
    if (hasHouse(S)) return false;
    if (S.coins >= CONST.REROLL) return false;
    for (const o of S.offers) if (o && o.price <= S.coins && tplHas(o.tpl, 'house')) return false;
    return true;
  }
  function sameOffer(a, b) { return !!a && !!b && a.tpl === b.tpl && a.price === b.price && a.rot === b.rot; }

  // expect：かけらを持ったときの品（{tpl, price}）。市の品がその後で変わっていたら置かない
  function place(S, offerIdx, rot, ax, ay, expect) {
    let off;
    if (offerIdx === 'bell') off = S.bellOffer ? { tpl: BELL.id, rot: 0, price: 0 } : null;
    else if (offerIdx === 'relief') off = reliefAvail(S) ? { tpl: RELIEF_TPL, rot: 0, price: 0 } : null;
    else off = S.offers[offerIdx];
    if (!off) return { ok: false, why: 'nooffer' };
    if (expect && (expect.tpl !== off.tpl || expect.price !== off.price)) return { ok: false, why: 'changed' };
    if (S.coins < off.price) return { ok: false, why: 'coins' };
    const cells = cellsAt(off.tpl, rot, ax, ay);
    const cp = canPlace(S, cells);
    if (!cp.ok) return cp;
    const pid = S.nextId++;
    const piece = { id: pid, tpl: off.tpl, rot, ax, ay, price: off.price, bids: [], day: S.day };
    S.pieces[pid] = piece;
    const bellCells = cells.filter(c => c.k === 'bell');
    for (const c of cells) {
      const i = c.y * W + c.x;
      if (S.ter[i] === 'T') S.ter[i] = '.';
      if (c.k === 'bell') continue;
      const b = addBuilding(S, c.k, c.x, c.y, pid);
      piece.bids.push(b.id);
    }
    if (bellCells.length) {
      const xs = bellCells.map(c => c.x), ys = bellCells.map(c => c.y);
      const b = addBuilding(S, 'bell', Math.min(...xs), Math.min(...ys), pid, bellCells.map(c => c.y * W + c.x).sort((a, b2) => a - b2));
      piece.bids.push(b.id);
      S.bellId = b.id;
      S.bellOffer = false;
    }
    S.coins -= off.price;
    S.stats.placed++;
    let refill = null;
    if (offerIdx === 'relief') {
      // おすそわけは買い物ではないので、市の値上がりには数えない
      piece.relief = true;
      S.stats.relief = (S.stats.relief || 0) + 1;
    } else {
      S.bought++;
      if (offerIdx !== 'bell') { S.offers[offerIdx] = null; refillOffers(S); refill = Object.assign({}, S.offers[offerIdx]); }
    }
    rebuild(S);
    checkMeisho(S);
    S.ev.push({ e: 'place', pid, cells });
    return { ok: true, pid, refill };
  }

  function removePiece(S, pid) {
    const p = S.pieces[pid];
    if (!p) return false;
    for (const bid of p.bids) {
      const b = S.bs[bid];
      if (!b) continue;
      for (const i of bCells(b)) S.occ[i] = 0;
      delete S.bs[bid];
    }
    delete S.pieces[pid];
    // 荷運びの人の後始末
    for (const w of S.walkers) {
      if (!S.bs[w.from]) w.dead = true;
      else if (!w.back && !S.bs[w.to]) turnBack(S, w, true);
    }
    S.walkers = S.walkers.filter(w => !w.dead);
    for (const id in S.bs) { const b = S.bs[id]; b.busy = S.walkers.filter(w => w.from === b.id).length; recountInc(S, b); }
    rebuild(S);
    return true;
  }
  function recountInc(S, b) {
    b.inc = {};
    for (const w of S.walkers) if (!w.back && w.to === b.id) b.inc[w.g] = (b.inc[w.g] || 0) + 1;
  }

  function demolish(S, pid) {
    const p = S.pieces[pid];
    if (!p) return false;
    if (p.tpl === BELL.id) {
      // 鐘楼は完成前なら置き直せる（運びこんだ資材はなくなる）
      const bb = S.bs[S.bellId];
      if (!bb || bb.done) return false;
      S.bellOffer = true; S.bellId = 0;
    }
    removePiece(S, pid);
    S.ev.push({ e: 'demolish', pid });
    return true;
  }

  // 直前の配置を取り消す（代金を返し、市の並びを戻す）
  // rec.refill：置いたあとにその枠へ並んだ品。章が進むなどで市の並びが変わっていたら、並びは戻さない
  function undo(S, rec) {
    const p = S.pieces[rec.pid];
    if (!p) return false;
    removePiece(S, rec.pid);
    S.coins += p.price;
    S.stats.placed--;
    if (p.relief) {
      S.stats.relief = Math.max(0, (S.stats.relief || 0) - 1);
    } else {
      S.bought = Math.max(0, S.bought - 1);
      if (rec.offerIdx === 'bell') { S.bellOffer = true; S.bellId = 0; }
      else if (!rec.refill || sameOffer(S.offers[rec.offerIdx], rec.refill)) S.offers[rec.offerIdx] = rec.offer;
    }
    S.ev.push({ e: 'undo' });
    return true;
  }

  function checkMeisho(S) {
    for (const id in S.bs) {
      const b = S.bs[id];
      if (b.boost && !S.found[b.boost]) {
        S.found[b.boost] = S.day;
        S.coins += CONST.MEISHO_REWARD;
        S.ev.push({ e: 'meisho', m: b.boost, x: b.x, y: b.y });
      }
    }
  }

  // ---------- 荷の需要 ----------
  function houseWant(b, g) {
    const lv = b.lv, maxLv = b.maxLv;
    const cur = HOUSE.needs[lv];
    const nxt = lv < Math.min(4, maxLv) ? HOUSE.needs[lv + 1] : [];
    let w = 0;
    const want = (list) => {
      for (const n of list) {
        if (n === g) w = Math.max(w, CONST.HOUSE_CAP);
        if (n === 'food' && (g === 'bread' || g === 'fish')) w = Math.max(w, CONST.HOUSE_CAP);
      }
    };
    want(cur); want(nxt);
    if (lv < Math.min(4, maxLv)) {
      const bm = HOUSE.build[lv + 1][g];
      if (bm) w = Math.max(w, bm);
    }
    return w;
  }
  function capFor(S, b, g) {
    const ty = TYPES[b.t];
    if (ty.kind === 'proc') return ty.in[g] ? CONST.IN_CAP : 0;
    if (ty.kind === 'house') return houseWant(b, g);
    if (ty.kind === 'market') return ty.cap;
    if (ty.kind === 'bell') return b.done ? 0 : Math.max(0, BELL_NEED[g] - b.got[g]);
    return 0;
  }
  function needOf(S, b, g) {
    const ty = TYPES[b.t];
    const have = ty.kind === 'bell' ? 0 : (b.stock[g] || 0);
    return capFor(S, b, g) - have - (b.inc[g] || 0);
  }

  function pathTo(S, d, cell) {
    const prev = S._c.prev[d.id];
    const path = [];
    let c = cell, guard = 0;
    while (c >= 0 && guard++ < 400) { path.push(c); c = prev[c]; }
    path.reverse();
    return path;
  }

  function send(S, d, link, g) {
    const tb = S.bs[link.to];
    const path = pathTo(S, d, link.cell);
    if (path.length < 1) return false;
    const w = { id: S.nextId++, from: d.id, to: tb.id, g, path, p: 0, back: false };
    S.walkers.push(w);
    d.busy++;
    tb.inc[g] = (tb.inc[g] || 0) + 1;
    if (TYPES[d.t].kind === 'market') d.stock[g]--; else d.out--;
    return true;
  }

  function dispatch(S, d) {
    const ty = TYPES[d.t];
    const carriers = ty.carriers || 1;
    if (d.busy >= carriers) return;
    const links = S._c.links[d.id];
    if (!links || !links.length) return;
    if (ty.kind === 'market') {
      // 市場：手持ちの荷を、いちばん足りていない相手へ
      let best = null, bestScore = 1e9, bestG = null;
      for (const g of GOOD_ORDER) {
        if (!(d.stock[g] > 0)) continue;
        for (const l of links) {
          if (l.market) continue;
          const tb = S.bs[l.to];
          const cap = capFor(S, tb, g);
          if (cap <= 0) continue;
          const need = needOf(S, tb, g);
          if (need <= 0) continue;
          const fill = (cap - need) / cap;
          const pri = TYPES[tb.t].kind === 'house' ? 0 : 0.15;
          const score = fill + pri + l.d * 0.01;
          if (score < bestScore) { bestScore = score; best = l; bestG = g; }
        }
      }
      if (best) send(S, d, best, bestG);
      return;
    }
    if (d.out <= 0) return;
    const g = ty.out;
    let best = null, bestScore = 1e9;
    for (const l of links) {
      const tb = S.bs[l.to];
      const cap = capFor(S, tb, g);
      if (cap <= 0) continue;
      const need = needOf(S, tb, g);
      if (need <= 0) continue;
      const fill = (cap - need) / cap;
      const score = (l.market ? 2 : 0) + fill + l.d * 0.02;
      if (score < bestScore) { bestScore = score; best = l; }
    }
    if (best) send(S, d, best, g);
  }

  function turnBack(S, w, lost) {
    const k = Math.floor(w.p);
    w.path = w.path.slice(0, k + 1).reverse();
    w.p = 0; w.back = true;
    if (lost) w.g = null;
  }

  function arrive(S, w) {
    const tb = S.bs[w.to];
    const d = S.bs[w.from];
    if (tb) {
      tb.inc[w.g] = Math.max(0, (tb.inc[w.g] || 0) - 1);
      if (TYPES[tb.t].kind === 'bell') {
        tb.got[w.g] = (tb.got[w.g] || 0) + 1;
      } else {
        tb.stock[w.g] = (tb.stock[w.g] || 0) + 1;
      }
      S.stats.delivered[w.g] = (S.stats.delivered[w.g] || 0) + 1;
      if (TYPES[tb.t].kind === 'house' && w.g === 'bread') S.stats.bread2house++;
      const key = w.from + '>' + w.to;
      const first = !S._c.seen[key];
      S._c.seen[key] = 1;
      S.ev.push({ e: 'deliver', g: w.g, to: w.to, from: w.from, first, x: tb.x, y: tb.y, fx: d ? d.x : 0, fy: d ? d.y : 0 });
    }
    w.path = w.path.slice().reverse();
    w.p = 0; w.back = true; w.g = null;
  }

  // ---------- 1ステップ ----------
  function step(S, dt) {
    S.time += dt;
    S.dayT += dt;
    if (S.dayT >= CONST.DAY) { S.dayT -= CONST.DAY; dawn(S); }
    const ids = Object.keys(S.bs);
    for (const id of ids) {
      const b = S.bs[id];
      const ty = TYPES[b.t];
      let working = false;
      if (ty.kind === 'prod') {
        if (b.stars <= 0) b.status = 'cond';
        else if (b.out >= CONST.OUT_CAP) b.status = 'full';
        else {
          b.status = 'work'; working = true;
          b.prog += dt * CONST.SPEED[b.stars] / ty.time;
          if (b.prog >= 1) {
            b.prog -= 1; b.out += ty.n;
            S.stats.produced[ty.out] = (S.stats.produced[ty.out] || 0) + ty.n;
            S.ev.push({ e: 'make', id: b.id, g: ty.out });
          }
        }
      } else if (ty.kind === 'proc') {
        if (!b.working) {
          if (b.out + ty.n > CONST.OUT_CAP) b.status = 'full';
          else {
            let ok = true;
            for (const g in ty.in) if ((b.stock[g] || 0) < ty.in[g]) ok = false;
            if (ok) {
              for (const g in ty.in) b.stock[g] -= ty.in[g];
              b.working = true; b.prog = 0;
            } else b.status = 'wait';
          }
        }
        if (b.working) {
          b.status = 'work'; working = true;
          b.prog += dt * CONST.SPEED[b.stars] / ty.time;
          if (b.prog >= 1) {
            b.prog = 0; b.working = false; b.out += ty.n;
            S.stats.produced[ty.out] = (S.stats.produced[ty.out] || 0) + ty.n;
            S.ev.push({ e: 'make', id: b.id, g: ty.out });
          }
        }
      } else if (ty.kind === 'house') {
        houseStep(S, b, dt);
      }
      if (ty.kind === 'prod' || ty.kind === 'proc') {
        const k = Math.min(1, dt / 25);
        b.util = b.util * (1 - k) + (working ? k : 0);
        // 荷が出せずに止まっているか
        if (b.status === 'full') b.stuck = (b.stuck || 0) + dt; else b.stuck = 0;
      }
      if (isDeliverer(b.t)) dispatch(S, b);
    }
    // 運ぶ人
    for (const w of S.walkers) {
      w.p += dt * CONST.WALK;
      if (w.p >= w.path.length - 1) {
        if (!w.back) {
          if (!S.bs[w.to]) { turnBack(S, w, true); continue; }
          arrive(S, w);
        } else {
          const d = S.bs[w.from];
          if (d) d.busy = Math.max(0, d.busy - 1);
          w.dead = true;
        }
      }
    }
    if (S.walkers.some(w => w.dead)) S.walkers = S.walkers.filter(w => !w.dead);
    // 人口
    let pop = 0;
    for (const id of ids) { const b = S.bs[id]; if (b && b.lv) pop += HOUSE.pop[b.lv]; }
    S.pop = pop; S.popPeak = Math.max(S.popPeak, pop);
    checkChapter(S);
  }

  function hasGoods(b, list) {
    for (const n of list) {
      if (n === 'food') { if (!((b.stock.bread || 0) + (b.stock.fish || 0) > 0)) return false; }
      else if (!((b.stock[n] || 0) > 0)) return false;
    }
    return true;
  }

  function houseStep(S, b, dt) {
    const lv = b.lv;
    if (lv >= 2) {
      b.eatT += dt;
      if (b.eatT >= HOUSE.eat[lv]) {
        b.eatT -= HOUSE.eat[lv];
        if (hasGoods(b, HOUSE.needs[lv])) {
          for (const n of HOUSE.needs[lv]) {
            if (n === 'food') {
              const g = (b.stock.bread || 0) >= (b.stock.fish || 0) ? 'bread' : 'fish';
              b.stock[g]--;
            } else b.stock[n]--;
          }
          b.happy = true;
        } else b.happy = false;
      }
    }
    const top = Math.min(4, b.maxLv);
    let canGrow = lv < top && hasGoods(b, HOUSE.needs[lv + 1]);
    if (canGrow) {
      const bm = HOUSE.build[lv + 1];
      for (const g in bm) if ((b.stock[g] || 0) < bm[g]) canGrow = false;
    }
    if (canGrow && (lv < 2 || b.happy)) {
      b.grow += dt;
      if (b.grow >= HOUSE.growTime) {
        const bm = HOUSE.build[lv + 1];
        for (const g in bm) b.stock[g] -= bm[g];
        b.lv = lv + 1; b.grow = 0; b.happy = true; b.eatT = 0;
        S.ev.push({ e: 'grow', id: b.id, lv: b.lv, x: b.x, y: b.y });
      }
    } else b.grow = Math.max(0, b.grow - dt * 0.5);
    // 状態
    if (lv > b.maxLv) b.status = 'noisy';
    else if (lv >= 2 && !b.happy) b.status = 'hungry';
    else if (lv < top) b.status = 'want';
    else b.status = 'ok';
  }

  function dawn(S) {
    S.day++;
    let rent = 0;
    for (const id in S.bs) {
      const b = S.bs[id];
      if (TYPES[b.t].kind !== 'house') continue;
      const ok = b.lv <= 1 || (b.happy && b.lv <= b.maxLv);
      rent += ok ? HOUSE.rent[b.lv] : HOUSE.rentHungry[b.lv];
    }
    S.coins += rent;
    S.lastRent = rent;
    S.stats.rentTotal += rent;
    S.ev.push({ e: 'dawn', rent, day: S.day });
  }

  function chapterProgress(S) {
    const ch = CHAPTERS[S.ch];
    if (!ch) return null;
    const g = ch.goal;
    if (g.type === 'bread') return { cur: Math.min(1, S.stats.bread2house), max: 1 };
    if (g.type === 'pop') return { cur: Math.min(g.n, S.pop), max: g.n };
    if (g.type === 'house') {
      let n = 0;
      for (const id in S.bs) { const b = S.bs[id]; if (b.lv && b.lv >= g.lv) n++; }
      return { cur: Math.min(g.n, n), max: g.n };
    }
    if (g.type === 'bell') {
      const b = S.bs[S.bellId];
      let cur = 0, max = 0;
      for (const k in BELL_NEED) { max += BELL_NEED[k]; cur += b ? Math.min(BELL_NEED[k], b.got[k]) : 0; }
      return { cur, max };
    }
    return null;
  }

  function checkChapter(S) {
    const ch = CHAPTERS[S.ch];
    if (!ch) return;
    const pr = chapterProgress(S);
    if (!pr || pr.cur < pr.max) return;
    if (ch.goal.type === 'bell') {
      const b = S.bs[S.bellId];
      if (b) b.done = true;
      S.ended = true; S.endDay = S.day;
    }
    S.chDone.push({ ch: S.ch, day: S.day, time: S.time });
    S.coins += ch.reward;
    const newTier = [];
    for (const r of ch.unlock) {
      S.unlocked[r] = true;
      TEMPLATES.forEach(t => { if (t.tier === (r >= 3 ? 3 : r) && newTier.indexOf(t.id) < 0) newTier.push(t.id); });
    }
    if (newTier.length) {
      // 新しい土地のかけらを先に並べる（重み順に2つ）
      newTier.sort((a, b2) => TPL[b2].w - TPL[a].w);
      S.feature = newTier.slice(0, 3);
      S.offers = [null, null, null];
      refillOffers(S);
    }
    S.ev.push({ e: 'chapter', ch: S.ch, unlock: ch.unlock.slice() });
    S.ch++;
    if (CHAPTERS[S.ch] && CHAPTERS[S.ch].goal.type === 'bell') S.bellOffer = true;
    if (ch.unlock.length) rebuild(S);
  }

  // ---------- 便利関数（UI とボット用） ----------
  function bAt(S, x, y) { if (!inb(x, y)) return null; const id = S.occ[y * W + x]; return id ? S.bs[id] : null; }
  function links(S, id) { return S._c.links[id] || []; }
  // b に荷を届けられる相手
  function suppliers(S, id) {
    const out = [];
    for (const did in S._c.links) for (const l of S._c.links[did]) if (l.to === +id) out.push({ from: +did, d: l.d });
    return out;
  }
  function walkerPos(S, w) {
    const k = Math.min(w.path.length - 1, Math.floor(w.p));
    const f = w.p - k;
    const a = w.path[k], b = w.path[Math.min(w.path.length - 1, k + 1)];
    const ax = a % W, ay = (a / W) | 0, bx = b % W, by = (b / W) | 0;
    return { x: ax + (bx - ax) * f, y: ay + (by - ay) * f, dx: bx - ax, dy: by - ay };
  }
  // 鐘楼の資材ごとの届き方：done（そろった）／ok（働いている届け手がいる）／stalled（届け手はいるが材料待ち）／none（届け手がいない）
  const BELL_MAKER = { stone: 'quarry', plank: 'sawmill', cloth: 'weaver' };
  function supplierActive(S, d, g, depth) {
    const ty = TYPES[d.t];
    if (ty.kind === 'prod') return ty.out === g && d.stars > 0;
    if (ty.kind === 'proc') {
      if (ty.out !== g) return false;
      if (d.out > 0) return true;
      for (const ig in ty.in) {
        if ((d.stock[ig] || 0) > 0 || (d.inc[ig] || 0) > 0) return true;
        for (const s of suppliers(S, d.id)) { const e = S.bs[s.from]; if (e && depth < 2 && supplierActive(S, e, ig, depth + 1)) return true; }
      }
      return false;
    }
    if (ty.kind === 'market') {
      if ((d.stock[g] || 0) > 0) return true;
      if (depth >= 1) return false;
      for (const s of suppliers(S, d.id)) { const e = S.bs[s.from]; if (e && TYPES[e.t].kind !== 'market' && supplierActive(S, e, g, depth + 1)) return true; }
      return false;
    }
    return false;
  }
  function bellSupply(S) {
    const b = S.bs[S.bellId];
    if (!b) return null;
    const res = {};
    const sups = suppliers(S, b.id).map(s => S.bs[s.from]).filter(Boolean);
    for (const g in BELL_NEED) {
      const r = { g, got: Math.min(BELL_NEED[g], b.got[g] || 0), need: BELL_NEED[g], sources: [], stalled: [], status: 'none' };
      for (const d of sups) {
        const ty = TYPES[d.t];
        if (ty.kind === 'market' || ty.out === g) {
          if (ty.kind === 'market' && !((d.stock[g] || 0) > 0) && !suppliers(S, d.id).some(s => { const e = S.bs[s.from]; return e && TYPES[e.t].out === g; })) continue;
          r.sources.push(d.id);
          if (!supplierActive(S, d, g, 0)) r.stalled.push(d.id);
        }
      }
      if (b.done || r.got >= r.need) r.status = 'done';
      else if ((b.inc[g] || 0) > 0 || r.sources.length > r.stalled.length) r.status = 'ok';
      else if (r.sources.length) r.status = 'stalled';
      res[g] = r;
    }
    return res;
  }
  function houseCount(S, lv) { let n = 0; for (const id in S.bs) if (S.bs[id].lv >= lv) n++; return n; }

  const SIM = {
    W, H, N, TPL, create, load, save, step, place, demolish, undo, reroll, preview, canPlace, cellsAt, shapeOf, evalAt, priceOf, basePrice,
    chapterProgress, bAt, links, suppliers, walkerPos, houseCount, houseWant, capFor, needOf, tierAvail, refillOffers, rebuild, cellInfo, countTag, isDeliverer, outputsOf, acceptsStatic, rangeOf, bCells, rand, bellSupply, BELL_MAKER, reliefAvail, hasHouse, sameOffer, RELIEF_TPL,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SIM;
  else root.MKSIM = SIM;
})(typeof window !== 'undefined' ? window : globalThis);
