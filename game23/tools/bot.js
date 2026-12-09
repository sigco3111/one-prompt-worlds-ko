// REALMFORGE I — TOWN ／ 検証用の自動プレイ。
// ルール（js/sim.js）だけを node で動かし、
//   ・最後（王城の完成）まで届くか
//   ・どのくらいの時間がかかるか（ゲーム内の秒。人の実測ではない）
//   ・置き方を考える遊び方（smart：はかどり・運ぶ距離・相性・倉庫・景観を見て置く）と、
//     近場に並べるだけの遊び方（careless：はかどり60%以上ならいちばん近い所。相性・倉庫・交易は使わない）で差が出るか
//   ・何もしないと進まないか（idle）
// を確かめる。 使い方: node tools/bot.js [smart|careless|idle|all] [制限秒] [-v] [-l] [--seed=N] [--dump=保存先フォルダ]
// --dump を付けると、段階が上がった時と王城完成時の街を保存データ（JSON）として書き出す（画面での確認用）。
'use strict';
const RF = require('./load.js');
const Sim = RF.Sim, B = RF.B, N = RF.N, H = RF.HOUSE;
const I = (x, y) => y * N + x, inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const INF = 32767;
const NEG = { sawmill: 3.5, quarry: 4.5, smithy: 4.5, mine: 4.5, brewery: 3.5 };

const count = (S, t) => { let n = 0; for (const b of S.blds) if (b.type === t) n++; return n; };
const freeTile = (S, i) => !S.bld[i] && !S.road[i] && S.base[i] !== 1 && S.feat[i] === 0 && !S.field[i];
function inRad(cx, cy, r, fn) {
  for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(N - 1, Math.ceil(cy + r)); y++)
    for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(N - 1, Math.ceil(cx + r)); x++)
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) fn(x, y, I(x, y));
}

// いまの道から、各マスまで「新しく敷く道の枚数」（橋は重く数える）
function roadField(S) {
  const d = new Float32Array(N * N).fill(1e9), prev = new Int32Array(N * N).fill(-1), buckets = [];
  const push = (i, v) => { (buckets[v] || (buckets[v] = [])).push(i); };
  for (let i = 0; i < N * N; i++) if (S.road[i] && S._dC[i] < INF) { d[i] = 0; push(i, 0); }
  for (let v = 0; v < buckets.length; v++) {
    const q = buckets[v]; if (!q) continue;
    for (let k = 0; k < q.length; k++) {
      const i = q[k]; if (d[i] !== v) continue;
      const x = i % N, y = (i / N) | 0;
      for (const [dx, dy] of DIRS) {
        const tx = x + dx, ty = y + dy; if (!inb(tx, ty)) continue;
        const j = I(tx, ty);
        if (S.bld[j] || S.feat[j] >= 2) continue;
        let w;
        if (S.road[j]) w = 0; else if (S.base[j] === 1) { if (S.tier < 1) continue; w = 4; } else w = 1;
        if (v + w < d[j]) { d[j] = v + w; prev[j] = i; push(j, v + w); }
      }
    }
  }
  return { d, prev };
}
function connect(S, rf, x, y, size) {
  let best = -1, bd = 1e9;
  for (let k = 0; k < size; k++) for (const [tx, ty] of [[x + k, y + size], [x - 1, y + k], [x + k, y - 1], [x + size, y + k]]) {
    if (!inb(tx, ty)) continue;
    const j = I(tx, ty);
    if (rf.d[j] < bd) { bd = rf.d[j]; best = j; }
  }
  if (best < 0 || bd >= 1e8) return null;
  const path = []; let i = best, guard = 0;
  while (i >= 0 && rf.d[i] > 0 && guard++ < 400) { path.push(i); i = rf.prev[i]; }
  if (i < 0) return null;
  let water = 0;
  for (const p of path) { const px = p % N, py = (p / N) | 0; if (px >= x && px < x + size && py >= y && py < y + size) return null; if (S.base[p] === 1) water++; }
  return { cost: bd, path, attach: i, water };
}
function haulDist(S, con) { const a = S._dS[con.attach]; return con.path.length + (a >= INF ? 60 : a); }
function rateOf(type, eff, dist) { const d = B[type], T = d.time / Math.max(0.01, eff), rt = 2 * (dist + 1) / 1.75 + 0.5; return Math.min(1 / T, 2 / rt); }
function nearHouses(S, x, y, size, r) { let n = 0; for (const h of S.blds) if (h.type === 'house' && Math.hypot(x + size / 2 - h.x - 0.5, y + size / 2 - h.y - 0.5) <= r) n++; return n; }

function scan(S, type, scoreFn, maxRoad) {
  const d = B[type], rf = roadField(S);
  let best = null;
  for (let y = 0; y <= N - d.size; y++) for (let x = 0; x <= N - d.size; x++) {
    const cp = Sim.canPlace(S, type, x, y);
    if (!cp.ok && !cp.lack) continue;
    const con = connect(S, rf, x, y, d.size);
    if (!con || con.cost > (maxRoad || 14)) continue;
    const sc = scoreFn(x, y, con);
    if (sc === null || sc === undefined || isNaN(sc)) continue;
    if (!best || sc > best.sc) best = { x, y, con, sc };
  }
  return best;
}
function build(S, type, c) {
  const d = B[type];
  if (Sim.lack(S, d.cost).length) return null;
  if (c.con) {
    if (c.con.water * 3 > S.stock.wood - (d.cost.wood || 0)) return null;
    for (const p of c.con.path) if (!S.road[p] && !Sim.paint(S, 'road', p % N, (p / N) | 0)) return null;
  }
  return Sim.place(S, type, c.x, c.y, 0, false);
}

function makeBot(S, cfg) {
  const smart = cfg.mode === 'smart';
  const mem = { acts: 0, built: {}, roads: 0, waits: 0, starve: {}, reserve: {} };
  const cnt = t => count(S, t);
  const fieldPlan = (x, y) => {
    const list = [];
    inRad(x + 1, y + 1, 3.5, (tx, ty, i) => { if (tx >= x && tx < x + 2 && ty >= y && ty < y + 2) return; if (freeTile(S, i)) list.push([S.base[i] === 2 ? 1.4 : 1, i]); });
    list.sort((a, b) => b[0] - a[0]);
    return list.slice(0, 12);
  };
  const uncovered = svc => {
    const sv = S.blds.filter(b => B[b.type].svc === svc);
    return S.blds.filter(h => h.type === 'house' && !sv.some(s => Math.hypot(s.x + s.size / 2 - h.x - 0.5, s.y + s.size / 2 - h.y - 0.5) <= B[s.type].rad + (s.radB || 0)));
  };

  // ── 置き場所さがし ──
  const find = {
    res(type) {
      const q = Object.values(B[type].out)[0];
      return scan(S, type, (x, y, con) => {
        const p = Sim.preview(S, type, x, y);
        if (p.eff < (smart ? 0.5 : 0.6)) return null;
        if (!smart) return -Math.hypot(x - S.cx, y - S.cy) - con.cost * 0.5;
        let sc = rateOf(type, p.eff, haulDist(S, con)) * 60 * q - con.cost * 0.12;
        if (NEG[type]) sc -= nearHouses(S, x, y, 2, NEG[type]) * 0.8;
        return sc;
      }, type === 'mine' || type === 'quarry' ? 40 : smart ? 16 : 10);
    },
    farm() {
      return scan(S, 'farm', (x, y, con) => {
        let v = 0; for (const f of fieldPlan(x, y)) v += f[0];
        const eff = Math.min(1.5, v / 8);
        if (eff < 0.6) return null;
        if (!smart) return -Math.hypot(x - S.cx, y - S.cy) - con.cost * 0.5;
        return rateOf('farm', eff, haulDist(S, con)) * 60 * 3 - con.cost * 0.12 - nearHouses(S, x, y, 2, 3) * 0.3;
      });
    },
    proc(type) {
      const q = Object.values(B[type].out)[0];
      return scan(S, type, (x, y, con) => {
        if (!smart) return -Math.hypot(x - S.cx, y - S.cy) - con.cost * 0.5;
        const p = Sim.preview(S, type, x, y);
        let sc = rateOf(type, p.eff, haulDist(S, con)) * 60 * q - con.cost * 0.15;
        if (NEG[type]) sc -= nearHouses(S, x, y, 2, NEG[type]) * 0.8;
        return sc;
      }, 8);
    },
    svc(type) {
      const d = B[type], U = uncovered(d.svc);
      if (!U.length) return null;
      return scan(S, type, (x, y, con) => {
        const r = smart ? Sim.preview(S, type, x, y).rad : d.rad;
        let n = 0; for (const h of U) if (Math.hypot(x + d.size / 2 - h.x - 0.5, y + d.size / 2 - h.y - 0.5) <= r) n++;
        if (!n) return null;
        return n * 10 - con.cost * 0.4 - Math.hypot(x - S.cx, y - S.cy) * 0.02;
      }, 5);
    },
    trade() {
      return scan(S, 'trade', (x, y, con) => {
        const p = Sim.preview(S, 'trade', x, y);
        return (smart && p.combos.length ? 10 : 0) - Math.hypot(x - S.cx, y - S.cy) * 0.1 - con.cost * 0.3;
      }, 8);
    },
    store() {
      let worst = null, wd = 7;
      for (const b of S.blds) if (B[b.type].out && b.conn && b.door >= 0 && S._dS[b.door] < INF && S._dS[b.door] > wd) { wd = S._dS[b.door]; worst = b; }
      if (!worst) return null;
      return scan(S, 'store', (x, y, con) => {
        const dd = Math.hypot(x + 1 - worst.x - 1, y + 1 - worst.y - 1);
        return dd > 5 ? null : -dd - con.cost * 0.4;
      }, 4);
    },
    house() {
      let best = null;
      const neg = S.blds.filter(b => NEG[b.type]);
      for (let i = 0; i < N * N; i++) {
        if (!freeTile(S, i) && !(S.feat[i] === 1 && !S.bld[i] && !S.road[i] && S.base[i] !== 1)) continue;
        const x = i % N, y = (i / N) | 0;
        const dc = Math.hypot(x - S.cx, y - S.cy);
        if (dc > 15) continue;
        let adj = false;
        for (const [dx, dy] of DIRS) { const tx = x + dx, ty = y + dy; if (inb(tx, ty) && S.road[I(tx, ty)] && S._dC[I(tx, ty)] < INF) adj = true; }
        if (!adj) continue;
        const p = Sim.preview(S, 'house', x, y);
        let sc = Object.keys(p.sv).length * 2 - dc * 0.1;
        if (smart) { sc += (S.tier >= 2 ? Math.min(4, p.appeal) * 0.6 : 0); for (const b of neg) if (Math.hypot(b.x + 1 - x - 0.5, b.y + 1 - y - 0.5) <= NEG[b.type]) sc -= 3; }
        if (S.feat[i] === 1) sc -= 0.3;
        if (!best || sc > best.sc) best = { x, y, sc };
      }
      return best;
    },
    street() {
      let best = null;
      for (let i = 0; i < N * N; i++) {
        if (!S.road[i] || S._dC[i] >= INF) continue;
        const x = i % N, y = (i / N) | 0;
        if (Math.hypot(x - S.cx, y - S.cy) > 13) continue;
        for (const [dx, dy] of DIRS) {
          let len = 0, side = 0;
          for (let k = 1; k <= 6; k++) {
            const tx = x + dx * k, ty = y + dy * k;
            if (!inb(tx, ty)) break;
            const j = I(tx, ty);
            if (S.bld[j] || S.road[j] || S.base[j] === 1 || S.feat[j] >= 2) break;
            // 並んだ道を作らない（となりが道なら不可）
            const a = I(tx + dy, ty + dx), b2 = I(tx - dy, ty - dx);
            if ((inb(tx + dy, ty + dx) && S.road[a]) || (inb(tx - dy, ty - dx) && S.road[b2])) break;
            len++;
            if (inb(tx + dy, ty + dx) && freeTile(S, a)) side++;
            if (inb(tx - dy, ty - dx) && freeTile(S, b2)) side++;
          }
          if (len < 3) continue;
          const sc = side * 1.2 + len - Math.hypot(x + dx * 3 - S.cx, y + dy * 3 - S.cy) * 0.5;
          if (!best || sc > best.sc) best = { x, y, dx, dy, len, sc };
        }
      }
      return best;
    },
    deco() {
      // 景観が足りない家のまわりに、いちばん効く飾りを置く
      const needy = S.blds.filter(h => h.type === 'house' && h.built >= 1 && h.lvl >= 3 && S._appeal[I(h.x, h.y)] < H.appealNeed);
      if (!needy.length) return null;
      const types = ['fountain', 'garden', 'lamp', 'statue'].filter(t => !Sim.lack(S, B[t].cost).length);
      let best = null;
      const seen = new Set();
      for (const h of needy) inRad(h.x + 0.5, h.y + 0.5, 3.6, (x, y, i) => {
        if (seen.has(i) || !freeTile(S, i)) return; seen.add(i);
        // 道に面したマスは家のために空けておく
        let adj = false; for (const [dx, dy] of DIRS) if (inb(x + dx, y + dy) && S.road[I(x + dx, y + dy)]) adj = true;
        for (const t of types) {
          const A = RF.APPEAL[t]; let gain = 0;
          for (const hh of needy) {
            if (Math.hypot(x + 0.5 - hh.x - 0.5, y + 0.5 - hh.y - 0.5) > A.r) continue;
            const hi = I(hh.x, hh.y);
            if (S._acnt[t][hi] >= A.cap) continue;
            gain += Math.min(A.v, H.appealNeed - S._appeal[hi]);
          }
          if (gain <= 0) continue;
          const sc = gain / (4 + (B[t].cost.gold || 0) * 0.1 + (B[t].cost.stone || 0) * 0.2) - (adj ? 0.05 : 0);
          if (!best || sc > best.sc) best = { x, y, type: t, sc };
        }
      });
      return best;
    }
  };

  // ── 食べものの見積もり（1秒あたり、食べもの単位） ──
  function food() {
    let fish = 0, wheat = 0, mill = 0, bake = 0;
    for (const b of S.blds) {
      const e = b.built >= 1 ? Math.max(0.2, b.eff) : 0.9;
      const dist = b.conn && b.door >= 0 && S._dS[b.door] < INF ? S._dS[b.door] : 6;
      if (b.type === 'fisher') fish += 2 * rateOf('fisher', e, dist);
      if (b.type === 'farm') wheat += 3 * rateOf('farm', b.built >= 1 ? Math.max(0.3, b.eff) : 1, dist);
      if (b.type === 'windmill') mill += 2 * rateOf('windmill', e, dist);
      if (b.type === 'bakery') bake += 3 * rateOf('bakery', e, dist);
      if (b.type === 'brewery') wheat -= 2 * rateOf('brewery', e, dist);
    }
    const flour = Math.min(mill, Math.max(0, wheat));
    const bread = Math.min(bake, flour * 3);
    return { rate: fish + bread * 2, fish, wheat, mill, bake, bread, stock: S.stock.fish + S.stock.bread * 2 };
  }

  const TARGET = [14, 46, 100, 116];
  const tryBuild = (type, c, reserve) => {
    if (!c) return 0;
    const cost = B[type].cost;
    for (const k in cost) if (reserve[k]) return 0;
    const b = build(S, type, c);
    if (!b) return 0;
    mem.built[type] = (mem.built[type] || 0) + 1; mem.roads += c.con ? c.con.path.length : 0; mem.starve = {};
    return 4 + (c.con ? c.con.path.length * 0.4 : 0);
  };

  // ── 一手 ──
  // 足りないまま待ちつづけている資源は、作り手を増やす
  const SUP = { wood: ['woodcutter', 6], plank: ['sawmill', 3], stone: ['quarry', 4], tool: ['smithy', 2], cloth: ['weaver', 2] };
  function act() {
    const t = act0(), r = mem.reserve;
    for (const g of RF.GOOD_ORDER) mem.starve[g] = r[g] ? (mem.starve[g] || 0) + t : Math.max(0, (mem.starve[g] || 0) - t * 2);
    return t;
  }
  function act0() {
    if (S.dirty) Sim.recalc(S);
    mem.acts++;
    const tc = Sim.tierCheck(S);
    if (tc && tc.ok) { Sim.upgradeCenter(S); return 3; }
    const cc = Sim.castleCheck(S);
    if (cc && cc.ok) { Sim.castleNext(S); return 3; }
    const reserve = mem.reserve = {};
    const hold = cost => { for (const k of Sim.lack(S, cost)) reserve[k] = 1; };
    // 段階の条件を満たしたら、建て替えの費用をためる
    if (tc && tc.need.every(n => n.a >= n.b)) hold(tc.t.cost);
    if (cc) hold(cc.st.cost);
    if (S.tier >= 3 && !cnt('castle') && S.goal >= 14) hold(B.castle.cost);

    const popCap = S.cap || 4, f = food();
    const tgt = TARGET[S.tier];
    const jobs = S.jobs || 0;
    const wants = [];   // [type, finder, critical]
    const W = (type, finder, crit) => wants.push({ type, finder, crit });

    // 畑を耕す
    for (const b of S.blds) if (b.type === 'farm') {
      let own = 0; inRad(b.x + 1, b.y + 1, 3.5, (x, y, i) => { if (S.field[i]) own++; });
      if (own < 9) { const pl = fieldPlan(b.x, b.y); let n = 0; for (const p of pl) { if (own + n >= 12) break; if (Sim.paint(S, 'field', p[1] % N, (p[1] / N) | 0)) n++; } if (n) return 1 + n * 0.3; }
    }
    // 交易（考える遊び方だけ）：あふれた分を売り、王城の石を買う
    if (smart && cnt('trade')) {
      const cap = Sim.cap(S);
      for (const g of RF.GOOD_ORDER) {
        if (S.stock[g] >= cap * 0.92 && !reserve[g]) S.trade[g] = 'sell';
        else if (S.trade[g] === 'sell' && S.stock[g] < cap * 0.6) delete S.trade[g];
      }
      if (S.tier >= 3 && S.gold > 500 && reserve.stone) S.trade.stone = 'buy'; else if (S.trade.stone === 'buy') delete S.trade.stone;
    }

    // 0. はじめの手ほどき（目標の順に）
    if (S.goal === 0 && S.stats.roads < 4) { const s = find.street(); if (s) { let n = 0; for (let k = 1; k <= 4; k++) if (Sim.paint(S, 'road', s.x + s.dx * k, s.y + s.dy * k)) n++; mem.roads += n; if (n) return 2 + n * 0.4; } }
    if (S.tier === 0 && S.goal >= 2 && !cnt('woodcutter')) W('woodcutter', null, true);
    // 1. 食べもの
    const needFood = Math.max(S.pop, Math.min(popCap, tgt)) / 75;
    const foodShort = f.rate < needFood * 1.2 || f.stock < 6;
    if (foodShort) {
      if (S.tier >= 1 && cnt('sawmill') && cnt('quarry')) {
        if (!cnt('farm')) W('farm', find.farm, true);
        else if (!cnt('windmill')) W('windmill', () => find.proc('windmill'), true);
        else if (!cnt('bakery')) W('bakery', () => find.proc('bakery'), true);
        else if (f.wheat < f.mill * 0.9 && f.wheat * 3 < f.bake * 1.05) W('farm', find.farm, true);
        else if (f.bake < Math.min(f.mill, f.wheat) * 3 * 0.9) W('bakery', () => find.proc('bakery'), true);
        else if (f.mill < f.wheat * 0.9) W('windmill', () => find.proc('windmill'), true);
        else W('farm', find.farm, true);
      }
      W('fisher', () => find.res('fisher'), S.tier === 0);
    }
    // 2. 井戸
    if (uncovered('water').length) W('well', () => find.svc('well'), true);
    // 2.5 足りない資源の作り手
    for (const g in SUP) if ((mem.starve[g] || 0) > 30) {
      let t = SUP[g][0], mx = SUP[g][1];
      if (g === 'tool' && S.stock.ore < 4) { t = 'mine'; mx = 2; }
      if (g === 'cloth' && S.stock.wool < 4) { t = 'pasture'; mx = 3; }
      if (g === 'plank' && S.stock.wood < 18) { t = 'woodcutter'; mx = 6; }
      if (B[t].tier <= S.tier && cnt(t) < mx) W(t, B[t].res ? null : () => find.proc(t), false);
    }
    // 3. 家
    const wantWorkers = jobs > S.pop - 1;
    if ((S.pop >= popCap - 2 || wantWorkers) && (popCap < tgt || wantWorkers) && !foodShort) W('house', null, wantWorkers);
    else if (S.pop >= popCap - 1 && popCap < tgt + 8 && f.rate > needFood * 1.3) W('house', null, false);
    // 4. 段階ごとの仕事場
    const ensure = (type, n, finder, crit) => { if (cnt(type) < n) W(type, finder || (() => find.res(type)), crit); };
    ensure('woodcutter', 1, null, true);
    if (S.goal >= 3 || S.tier >= 1) ensure('fisher', 1, null, true);
    if (S.tier >= 1) {
      ensure('quarry', 1, null, true);
      ensure('sawmill', 1, () => find.proc('sawmill'), true);
      ensure('woodcutter', 2);
      ensure('farm', 1, find.farm); ensure('windmill', 1, () => find.proc('windmill')); ensure('bakery', 1, () => find.proc('bakery'));
      if (uncovered('market').length >= 2) W('market', () => find.svc('market'), true);
      if (uncovered('faith').length >= 2) W('chapel', () => find.svc('chapel'), true);
    }
    if (S.tier >= 2) {
      ensure('quarry', 2); ensure('woodcutter', 4);
      ensure('mine', 1, null, true); ensure('smithy', 1, () => find.proc('smithy'), true);
      ensure('sawmill', 2, () => find.proc('sawmill'));
      ensure('pasture', 1); ensure('weaver', 1, () => find.proc('weaver'));
      ensure('farm', 2, find.farm); ensure('brewery', 1, () => find.proc('brewery'));
      if (cnt('brewery') && uncovered('tavern').length >= 2) W('tavern', () => find.svc('tavern'), true);
      if (smart) ensure('trade', 1, find.trade);
    }
    if (S.tier >= 3) { ensure('quarry', 3); if (!cnt('castle')) W('castle', () => scan(S, 'castle', (x, y) => -Math.hypot(x + 2 - S.cx, y + 2 - S.cy), 99), true); }
    // 5. 倉庫（考える遊び方だけ）
    if (smart && S.tier >= 0 && cnt('store') < 1 + S.tier * 2) W('store', find.store);
    // 蓄えの上限が費用に届かないなら、倉庫がいる
    if (tc || cc) { const cost = cc ? cc.st.cost : tc.t.cost; let mx = 0; for (const k in cost) if (k !== 'gold') mx = Math.max(mx, cost[k]); if (mx > Sim.cap(S)) W('store', () => scan(S, 'store', (x, y, con) => -Math.hypot(x - S.cx, y - S.cy) - con.cost, 6), true); }

    for (const w of wants) {
      if (w.type === 'house') {
        // 家は道ぞいに。場所がなければ通りをのばす
        if (reserve.wood) continue;
        if (S.stock.wood < 4) { if (w.crit) reserve.wood = 1; continue; }
        const h = find.house();
        if (h && h.sc > -1.2) { if (Sim.place(S, 'house', h.x, h.y, 0, false)) { mem.built.house = (mem.built.house || 0) + 1; return 1.5; } }
        const s = find.street();
        if (s) { let n = 0; for (let k = 1; k <= Math.min(5, s.len); k++) if (Sim.paint(S, 'road', s.x + s.dx * k, s.y + s.dy * k)) n++; mem.roads += n; if (n) return 2 + n * 0.4; }
        if (h && Sim.place(S, 'house', h.x, h.y, 0, false)) { mem.built.house = (mem.built.house || 0) + 1; return 1.5; }
        continue;
      }
      const d = B[w.type];
      // 働き手が足りないなら、先に家
      if (d.workers && jobs + d.workers > S.pop + 2 && !w.crit) continue;
      const lack = Sim.lack(S, d.cost);
      let blocked = false; for (const k in d.cost) if (reserve[k]) blocked = true;
      if (lack.length || blocked) { if (w.crit) for (const k of lack) reserve[k] = 1; continue; }
      const c = w.finder ? w.finder() : find.res(w.type);
      const t = tryBuild(w.type, c, reserve);
      if (t) return t;
    }
    // 6. 景観（町から）
    if (S.tier >= 2) {
      const dc = find.deco();
      if (dc && !reserve.gold && !reserve.stone) { if (Sim.place(S, dc.type, dc.x, dc.y, 0, true)) { mem.built[dc.type] = (mem.built[dc.type] || 0) + 1; return 2.5; } }
      // 石畳：景観の足りない家の前の道
      if (!reserve.stone && S.stock.stone > 30) {
        for (const h of S.blds) if (h.type === 'house' && h.lvl >= 3 && S._appeal[I(h.x, h.y)] < H.appealNeed && !S._acnt.cobble[I(h.x, h.y)]) {
          for (const [dx, dy] of DIRS) { const tx = h.x + dx, ty = h.y + dy; if (inb(tx, ty) && S.road[I(tx, ty)] === 1 && Sim.paint(S, 'cobble', tx, ty)) return 0.8; }
        }
      }
    }
    mem.waits++;
    return 1;
  }
  return { act, mem, food };
}

function run(mode, limit, verbose, seed, dump) {
  // 住民の歩き出しなどに乱数を使うので、種を決めて毎回同じ結果にする
  Math.random = RF.rng(seed || 1);
  const S = Sim.newGame(7, 'bot');
  const bot = makeBot(S, { mode });
  const log = [], t0 = Date.now();
  let next = 2, lastGoalT = 0;
  const marks = {};
  while (S.time < limit && !S.won) {
    Sim.step(S, 0.05);
    for (const e of S.ev) {
      if (e.t === 'goal') { log.push([S.time, 'goal ' + e.id]); lastGoalT = S.time; }
      if (dump && (e.t === 'tier' || e.t === 'win')) require('fs').writeFileSync(dump + '/save_' + mode + '_' + (e.t === 'win' ? 'win' : 'tier' + e.tier) + '.json', JSON.stringify(Sim.save(S)));
      if (e.t === 'tier') { marks['tier' + e.tier] = S.time; log.push([S.time, '== ' + RF.TIERS[e.tier].name + ' pop ' + S.pop]); }
      if (e.t === 'stage') log.push([S.time, 'castle stage ' + e.lvl]);
      if (e.t === 'disc') log.push([S.time, 'combo ' + e.id]);
      if (e.t === 'warn') log.push([S.time, 'HUNGER']);
      if (e.t === 'left') marks.left = (marks.left || 0) + 1;
      if (e.t === 'devolve') marks.devolve = (marks.devolve || 0) + 1;
    }
    S.ev.length = 0;
    if (mode !== 'idle' && S.time >= next) next = S.time + bot.act();
    if (verbose && Math.floor(S.time) % 120 === 0 && Math.floor(S.time - 0.05) % 120 !== 0) {
      const st = RF.GOOD_ORDER.map(g => g.slice(0, 2) + Math.floor(S.stock[g])).join(' ');
      console.log(('t' + Math.floor(S.time)).padEnd(6), 'T' + S.tier, 'pop', String(S.pop).padStart(3) + '/' + String(S.cap || 4).padEnd(3), 'job', String(S.jobs || 0).padStart(3), 'g', String(Math.floor(S.gold)).padStart(4), st, 'L', [1, 2, 3, 4].map(l => S.blds.filter(b => b.type === 'house' && b.lvl === l).length).join('/'), 'goal', S.goal);
    }
  }
  const hs = [1, 2, 3, 4].map(l => S.blds.filter(b => b.type === 'house' && b.lvl === l).length);
  return { mode, won: S.won, time: S.time, tier: S.tier, pop: S.pop, goal: S.goal, marks, log, houses: hs, blds: S.blds.length, built: bot.mem.built, roads: bot.mem.roads, disc: Object.keys(S.disc), ms: Date.now() - t0, S };
}

if (require.main === module) {
  const mode = process.argv[2] || 'smart', limit = +(process.argv[3] || 3600), verbose = process.argv.indexOf('-v') >= 0;
  const modes = mode === 'all' ? ['smart', 'careless', 'idle'] : [mode];
  const fmt = t => t ? Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') : '--';
  for (const m of modes) {
    const sd = process.argv.find(a => a.indexOf('--seed=') === 0);
    const dp = process.argv.find(a => a.indexOf('--dump=') === 0);
    const r = run(m, m === 'idle' ? Math.min(limit, 900) : limit, verbose, sd ? +sd.slice(7) : 1, dp ? dp.slice(7) : null);
    console.log('\n[' + m + '] ' + (r.won ? '王城完成 ' + fmt(r.won) : '未完 (' + fmt(r.time) + ' で打ち切り)') + ' / 段階 ' + r.tier + ' / 人口 ' + r.pop + ' / 目標 ' + r.goal + '/16 / 建物 ' + r.blds + ' / 家 ' + r.houses.join('/') + ' / 相性 ' + r.disc.length);
    console.log('  村 ' + fmt(r.marks.tier1) + '  町 ' + fmt(r.marks.tier2) + '  都市 ' + fmt(r.marks.tier3) + '  去った住民 ' + (r.marks.left || 0) + '  しぼんだ家 ' + (r.marks.devolve || 0) + '  (' + r.ms + 'ms)');
    if (verbose || process.argv.indexOf('-l') >= 0) for (const l of r.log) console.log('   ' + fmt(l[0]).padStart(6) + '  ' + l[1]);
    console.log('  建てたもの', JSON.stringify(r.built), '道', r.roads);
  }
}
module.exports = { run, makeBot };
