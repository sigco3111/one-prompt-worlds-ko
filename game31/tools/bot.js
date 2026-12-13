// まちかけら：バランス確認用のボット（Node で動かす）
// 使い方: node tools/bot.js [smart|simple|random] [seed] [-q] [--days N] [--json]
//   smart : ★・荷のつながり・足りない施設を見て、置き場所を全探索して選ぶ（画面の情報と同じものを使う）
//   simple: いちばん安いかけらを、回さずに広場に近い空き地へ置く
//   random: 買えるかけらを乱数で選び、置ける場所に乱数で置く
'use strict';
(function (root) {
const NODE = typeof module !== 'undefined' && module.exports && typeof window === 'undefined';
const path = NODE ? require('path') : null;
const D = NODE ? require(path.join(__dirname, '../js/data.js')) : root.MKDATA;
const SIM = NODE ? require(path.join(__dirname, '../js/sim.js')) : root.MKSIM;
const { TYPES, CONST, CHAPTERS } = D;

function countTypes(S) {
  const n = {};
  for (const id in S.bs) { const t = S.bs[id].t; n[t] = (n[t] || 0) + 1; }
  return n;
}

// 街に足りないもの（ボットの「街のようす」読み）
function lacks(S) {
  const n = countTypes(S);
  const houses = n.house || 0;
  const L = {};
  const tier = SIM.tierAvail(S);
  L.field = (n.field || 0) < Math.max(2, houses * 0.45) ? 3 : 0;
  L.mill = (n.mill || 0) < Math.max(1, (n.field || 0) / 3) ? 4 : 0;
  L.bakery = (n.bakery || 0) < Math.max(1, houses / 6) ? 4 : 0;
  L.fishery = (n.fishery || 0) < Math.max(1, houses / 4) ? 4 : 0;
  L.house = 2;
  if (tier >= 1) { L.lumber = (n.lumber || 0) < Math.max(1, houses / 12) ? 4 : -2; L.sawmill = (n.sawmill || 0) < Math.max(1, houses / 12) ? 4 : -3; }
  if (tier >= 2) L.market = (n.market || 0) < 1 + houses / 14 ? 4 : 0;
  if (tier >= 3) {
    L.quarry = (n.quarry || 0) < 2 ? 5 : 0;
    L.pasture = (n.pasture || 0) < 2 ? 4 : 0;
    L.weaver = (n.weaver || 0) < 1 + (n.pasture || 0) / 2 ? 4 : 0;
    // 鐘楼の資材（人が鐘楼の説明と「街のようす」を見て判断するのに近い）
    const bs = SIM.bellSupply(S);
    if (bs) {
      if (bs.stone.status === 'none' || bs.stone.status === 'stalled') L.quarry = 9;
      if (bs.cloth.status === 'none') { L.weaver = 9; L.pasture = Math.max(L.pasture, 5); }
      if (bs.cloth.status === 'stalled') { L.pasture = 9; L.weaver = Math.max(L.weaver, 5); }
      if (bs.plank.status === 'none') { L.sawmill = 9; L.lumber = Math.max(L.lumber, 6); }
      if (bs.plank.status === 'stalled') { L.lumber = 9; L.sawmill = Math.max(L.sawmill, 5); }
    }
  }
  return L;
}

function scorePlacement(S, pv, L) {
  let s = 0;
  const inLinks = {}, outLinks = {};
  for (const l of pv.links) {
    const key = l.to.x + ',' + l.to.y;
    if (l.dir === 'in' || l.dir === 'self') inLinks[key] = (inLinks[key] || 0) + 1;
    const ok = l.from.x + ',' + l.from.y;
    if (l.dir === 'out' || l.dir === 'self') outLinks[ok] = (outLinks[ok] || 0) + 1;
  }
  for (const c of pv.cells) {
    const ty = TYPES[c.k];
    const e = c.ev;
    const key = c.x + ',' + c.y;
    if (ty.kind === 'house') {
      s += 1 + e.comfort * 3 + (inLinks[key] ? 3 : -3) - (SIM.tierAvail(S) >= 1 && e.comfort < 2 ? 3 : 0);
      s += L.house || 0;
    } else if (ty.kind === 'prod') {
      s += e.stars === 0 ? -8 : e.stars * 2;
      s += outLinks[key] ? 2.5 : -6;
      s += L[c.k] || 0;
    } else if (ty.kind === 'proc') {
      s += e.stars * 1.6;
      s += inLinks[key] ? 3 : -5;
      s += outLinks[key] ? 2 : -5;
      s += L[c.k] || 0;
    } else if (ty.kind === 'market') {
      s += Math.min(6, (inLinks[key] || 0) * 0.5) + Math.min(6, (outLinks[key] || 0) * 0.4) + (L.market || 0);
    } else if (ty.kind === 'terrain') {
      s += 0.5;
    } else if (ty.kind === 'bridge') {
      s += 1;
    } else if (ty.kind === 'bell') {
      // 鐘楼：石・板・布のそれぞれが届くか（市場経由も数える）
      const got = {};
      for (const l of pv.links) if (l.dir === 'in' && l.to.x === c.x && l.to.y === c.y) { if (l.good) got[l.good] = 1; else got.market = (got.market || 0) + 1; }
      s += (got.stone ? 12 : 0) + (got.plank ? 12 : 0) + (got.cloth ? 12 : 0) + Math.min(2, got.market || 0) * 5;
      // 三つの産地（岩・高原・森）に近いほどよい
      for (const tag of ['^', ',', 'T']) {
        let best = 99;
        for (let i = 0; i < SIM.W * SIM.H; i++) if (S.ter[i] === tag && S.unlocked[S.reg[i]]) { const d = Math.max(Math.abs(i % SIM.W - c.x), Math.abs(((i / SIM.W) | 0) - c.y)); if (d < best) best = d; }
        s += Math.max(0, 7 - best) * 1.5;
      }
    }
    // 鐘楼へ資材が届く工房はうれしい
    if (S.bellId && S.bs[S.bellId] && !S.bs[S.bellId].done && ['quarry', 'weaver', 'sawmill', 'market', 'lumber', 'pasture'].includes(c.k)) {
      const bb = S.bs[S.bellId];
      const g = TYPES[c.k].out;
      const still = g ? bb.got[g] < D.BELL_NEED[g] : true;
      for (const l of pv.links) if (l.dir === 'out' && l.toT === 'bell' && l.from.x === c.x && l.from.y === c.y && still) { s += 25; break; }
      // 鐘楼へ届く製材所のそばの木こり小屋も
      if (c.k === 'lumber' && bb.got.plank < D.BELL_NEED.plank) for (const l of pv.links) if (l.dir === 'out' && l.toT === 'sawmill' && l.from.x === c.x && l.from.y === c.y) { const sw = SIM.bAt(S, l.to.x, l.to.y); if (sw && SIM.links(S, sw.id).some(k => k.to === bb.id)) { s += 18; break; } }
      // 鐘楼へ届く機織り小屋のそばの牧場も
      if (c.k === 'pasture' && bb.got.cloth < D.BELL_NEED.cloth) for (const l of pv.links) if (l.dir === 'out' && l.toT === 'weaver' && l.from.x === c.x && l.from.y === c.y) { const wv = SIM.bAt(S, l.to.x, l.to.y); if (wv && SIM.links(S, wv.id).some(k => k.to === bb.id)) { s += 18; break; } }
    }
  }
  for (const a of pv.affected) s += (a.after - a.before) * 2.4;
  return s;
}

function candidateAnchors(S) {
  const W = SIM.W, H = SIM.H;
  const out = [];
  // 既存の建物から近いマス（広く探すと遅いので距離7以内）
  const near = new Uint8Array(W * H);
  for (const id in S.bs) {
    const b = S.bs[id];
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const x = b.x + dx, y = b.y + dy;
      if (x >= 0 && y >= 0 && x < W && y < H) near[y * W + x] = 1;
    }
  }
  for (let i = 0; i < W * H; i++) if (near[i] && S.unlocked[S.reg[i]]) out.push([i % W, (i / W) | 0]);
  // 開いたばかりの土地（森・岩山など）も少し探す
  for (let i = 0; i < W * H; i += 2) if (!near[i] && S.unlocked[S.reg[i]] && S.reg[i] !== 0) out.push([i % W, (i / W) | 0]);
  return out;
}

function bestMove(S, opts) {
  const L = lacks(S);
  let best = null;
  const offers = S.offers.map((o, k) => ({ o, k })).filter(x => x.o && x.o.price <= S.coins);
  if (S.bellOffer) offers.push({ o: { tpl: 'X', price: 0 }, k: 'bell' });
  if (!offers.length) return null;
  const anchors = candidateAnchors(S);
  // 鐘楼の資材が足りないときは、鐘楼の近くの候補も残す
  const bb = S.bellId && S.bs[S.bellId] && !S.bs[S.bellId].done ? S.bs[S.bellId] : null;
  const bellTypes = ['quarry', 'weaver', 'sawmill', 'lumber', 'pasture', 'market'];
  // 1段目：★だけで粗く評価（速い）。2段目：上位だけ荷のつながりまで見る。
  const cand = [];
  for (const { o, k } of offers) {
    if (o.price > S.coins) continue;
    for (let rot = 0; rot < 4; rot++) {
      for (const [ax, ay] of anchors) {
        const cells = SIM.cellsAt(o.tpl, rot, ax, ay);
        if (!SIM.canPlace(S, cells).ok) continue;
        const pv = SIM.preview(S, cells, { noLinks: true });
        let q = 0;
        for (const c of pv.cells) q += (c.ev && c.ev.stars !== null) ? c.ev.stars : 0.5;
        for (const a of pv.affected) q += (a.after - a.before) * 1.2;
        if (bb) for (const c of pv.cells) if (bellTypes.includes(c.k)) q += Math.max(0, 9 - Math.max(Math.abs(c.x - bb.x), Math.abs(c.y - bb.y))) * 0.6;
        cand.push({ k, rot, ax, ay, q, o, cells });
      }
    }
  }
  // かけらごとに上位を残す
  const byK = {};
  for (const c of cand) (byK[c.k] = byK[c.k] || []).push(c);
  const top = [];
  for (const k in byK) { byK[k].sort((a, b) => b.q - a.q); top.push(...byK[k].slice(0, opts && opts.top || 14)); }
  for (const c of top) {
    const pv = SIM.preview(S, c.cells);
    let sc = scorePlacement(S, pv, L);
    sc -= c.o.price * 0.15;
    if (c.k === 'bell') sc += 1000;
    if (!best || sc > best.sc) best = { k: c.k, rot: c.rot, ax: c.ax, ay: c.ay, sc, tpl: c.o.tpl, price: c.o.price, cells: c.cells.length };
  }
  return best;
}

function simpleMove(S) {
  let cheap = null;
  S.offers.forEach((o, k) => { if (o && o.price <= S.coins && (!cheap || o.price < cheap.o.price)) cheap = { o, k }; });
  if (S.bellOffer) cheap = { o: { tpl: 'X', price: 0 }, k: 'bell' };
  if (!cheap) return null;
  const plaza = Object.values(S.bs).find(b => b.t === 'plaza');
  const cand = [];
  for (let y = 0; y < SIM.H; y++) for (let x = 0; x < SIM.W; x++) cand.push([x, y, Math.abs(x - plaza.x) + Math.abs(y - plaza.y)]);
  cand.sort((a, b) => a[2] - b[2]);
  for (const [x, y] of cand) {
    const cells = SIM.cellsAt(cheap.o.tpl, 0, x, y);
    if (SIM.canPlace(S, cells).ok) return { k: cheap.k, rot: 0, ax: x, ay: y, tpl: cheap.o.tpl, price: cheap.o.price };
  }
  return null;
}

function randomMove(S) {
  const offs = S.offers.map((o, k) => ({ o, k })).filter(x => x.o && x.o.price <= S.coins);
  if (S.bellOffer) offs.push({ o: { tpl: 'X', price: 0 }, k: 'bell' });
  if (!offs.length) return null;
  const pick = offs[(SIM.rand(S) * offs.length) | 0];
  for (let tries = 0; tries < 400; tries++) {
    const x = (SIM.rand(S) * SIM.W) | 0, y = (SIM.rand(S) * SIM.H) | 0, rot = (SIM.rand(S) * 4) | 0;
    const cells = SIM.cellsAt(pick.o.tpl, rot, x, y);
    if (SIM.canPlace(S, cells).ok) return { k: pick.k, rot, ax: x, ay: y, tpl: pick.o.tpl, price: pick.o.price };
  }
  return null;
}

function run(policy, seed, opts) {
  opts = opts || {};
  const S = SIM.create({ seed });
  const log = [];
  const maxDays = opts.days || 90;
  const dt = 0.1;
  let nextThink = 0;
  let idleCoins = 0; // 買う物がなくて待った時間
  const chTimes = [];
  let lastCh = 0;
  while (S.day <= maxDays && !S.ended) {
    if (S.time >= nextThink) {
      nextThink = S.time + (opts.think || 2);
      let mv = null;
      if (policy === 'smart') mv = bestMove(S, opts);
      else if (policy === 'simple') mv = simpleMove(S);
      else mv = randomMove(S);
      if (mv && (policy !== 'smart' || mv.sc > -2 || mv.k === 'bell')) {
        const r = SIM.place(S, mv.k, mv.rot, mv.ax, mv.ay);
        if (r.ok) log.push({ day: S.day, t: Math.round(S.time), tpl: mv.tpl, at: [mv.ax, mv.ay], rot: mv.rot, sc: mv.sc && +mv.sc.toFixed(1), price: mv.price });
      } else if (policy === 'smart' && mv && mv.sc <= -2 && S.coins >= 12) {
        SIM.reroll(S);
      }
      // 足りない施設が市にないときは、ときどき入れ替える（人が「街のようす」を見て探すのに近い）
      if (policy === 'smart' && (!mv || mv.k !== 'bell') && S.coins >= 14 && SIM.rand(S) < 0.25) {
        const L = lacks(S);
        const need = Object.keys(L).filter(k => L[k] >= 4 && k !== 'house');
        const has = S.offers.some(o => o && SIM.TPL[o.tpl].rows.join('').split('').some(ch => need.includes(D.KEY[ch])));
        if (need.length && !has) SIM.reroll(S);
      }
    }
    SIM.step(S, dt);
    S.ev.length = 0;
    if (S.ch !== lastCh) { chTimes.push({ ch: lastCh, day: S.day, min: +(S.time / 60).toFixed(1), pop: S.pop, coins: S.coins, pieces: S.stats.placed }); lastCh = S.ch; }
    if (opts.stop && opts.stop(S)) break; // 検証用：この状態になったら止める
  }
  const n = countTypes(S);
  const houses = Object.values(S.bs).filter(b => b.lv);
  const lvDist = [0, 0, 0, 0, 0];
  houses.forEach(b => lvDist[b.lv]++);
  const prodStars = Object.values(S.bs).filter(b => TYPES[b.t].kind === 'prod' || TYPES[b.t].kind === 'proc').map(b => b.stars);
  const avgStar = prodStars.length ? prodStars.reduce((a, b) => a + b, 0) / prodStars.length : 0;
  const util = {};
  for (const b of Object.values(S.bs)) if (TYPES[b.t].kind === 'prod' || TYPES[b.t].kind === 'proc') { (util[b.t] = util[b.t] || []).push(b.util); }
  const utilAvg = {};
  for (const k in util) utilAvg[k] = +(util[k].reduce((a, b) => a + b, 0) / util[k].length).toFixed(2);
  return { policy, seed, ended: S.ended, day: S.day, min: +(S.time / 60).toFixed(1), pop: S.pop, coins: S.coins, pieces: S.stats.placed, chTimes, types: n, lvDist, avgStar: +avgStar.toFixed(2), found: Object.keys(S.found), utilAvg, rent: S.lastRent, log, S };
}

if (NODE && require.main === module) {
  const args = process.argv.slice(2);
  const policy = args[0] || 'smart';
  const seed = +(args[1] || 1);
  const q = args.includes('-q');
  const di = args.indexOf('--days');
  const days = di >= 0 ? +args[di + 1] : 90;
  const t0 = Date.now();
  const r = run(policy, seed, { days });
  const out = Object.assign({}, r);
  delete out.S;
  if (q) delete out.log;
  console.log(JSON.stringify(out, null, args.includes('--json') ? 0 : 1).replace(/\n\s+(?=[\d\-"\]}])/g, ' '));
  console.error('real', ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
const API = { run, bestMove, simpleMove, randomMove, scorePlacement, lacks };
if (NODE) module.exports = API; else root.MKBOT = API;
})(typeof window !== 'undefined' ? window : globalThis);
