// まちかけら：ルールの確認（Node で動かす）
// 使い方: node tools/rules_test.js
'use strict';
const path = require('path');
const D = require(path.join(__dirname, '../js/data.js'));
const SIM = require(path.join(__dirname, '../js/sim.js'));
const { TYPES, CONST } = D;
let pass = 0, fail = 0;
function ok(c, msg) { if (c) pass++; else { fail++; console.log('NG:', msg); } }
function setOffer(S, k, tpl) { S.offers[k] = { tpl, rot: 0, price: SIM.priceOf(S, SIM.TPL[tpl]) }; }
function spot(S, tpl, x0, y0) {
  // (x0,y0) から近い順に置ける場所を探す
  for (let r = 0; r < 12; r++) for (let y = y0 - r; y <= y0 + r; y++) for (let x = x0 - r; x <= x0 + r; x++) {
    if (SIM.canPlace(S, SIM.cellsAt(tpl, 0, x, y)).ok) return [x, y];
  }
  return null;
}
function run(S, sec) { for (let t = 0; t < sec; t += 0.05) SIM.step(S, 0.05); S.ev.length = 0; }

// 1. 地図と初期状態
{
  const S = SIM.create({ seed: 1 });
  ok(D.MAP.length === CONST.H && D.MAP.every(r => r.length === CONST.W), '地図の大きさ');
  ok(D.REGION_MAP.length === CONST.H && D.REGION_MAP.every(r => r.length === CONST.W), '地域図の大きさ');
  const plaza = Object.values(S.bs).find(b => b.t === 'plaza');
  ok(plaza && plaza.x === 16 && plaza.y === 12, '広場が (16,12) にある');
  ok(S.offers.map(o => o.tpl).join() === D.FIRST_OFFERS.join(), '最初の市の並び');
  ok(S.coins === CONST.START_COINS, '最初のコイン');
  // すべてのかけらの施設名が正しい
  for (const t of D.TEMPLATES) for (const row of t.rows) for (const ch of row) if (ch !== '.') ok(!!TYPES[D.KEY[ch]], 'かけら ' + t.id + ' の記号 ' + ch);
  // 名所はそれぞれ1つずつ
  for (const k in D.MEISHO) ok(S.ter.filter(c => c === k).length === 1, '名所 ' + k + ' が1つ');
}

// 2. 置けるかどうか
{
  const S = SIM.create({ seed: 1 });
  ok(!SIM.canPlace(S, SIM.cellsAt('HH', 0, 16, 12)).ok, '広場の上には置けない');
  ok(!SIM.canPlace(S, SIM.cellsAt('HH', 0, 19, 9)).ok || D.MAP[9][19] !== '~', '川の上には置けない');
  ok(!SIM.canPlace(S, SIM.cellsAt('HH', 0, 33, 12)).ok, '霧の土地には置けない');
  ok(SIM.canPlace(S, SIM.cellsAt('HH', 0, 14, 12)).ok, '草地には置ける');
  // 森に置くと森がなくなる
  const fi = 7 * CONST.W + 14; // (14,7) は森
  ok(S.ter[fi] === 'T', '(14,7) は森');
  setOffer(S, 0, 'HH');
  const r = SIM.place(S, 0, 0, 14, 7);
  ok(r.ok, '森に置ける');
  ok(S.ter[fi] === '.', '置いた森は草地になる');
  // 橋は水の上だけ
  ok(!SIM.canPlace(S, SIM.cellsAt('b', 0, 14, 12)).ok, '橋は陸に置けない');
  ok(D.MAP[10][19] === '~' && SIM.canPlace(S, SIM.cellsAt('b', 0, 19, 10)).ok, '橋は水に置ける');
}

// 3. 回転：軸のマスは動かない、形は保たれる
{
  for (const t of D.TEMPLATES) {
    const n = SIM.shapeOf(t, 0).length;
    for (let r = 0; r < 4; r++) {
      const c = SIM.shapeOf(t, r);
      ok(c.length === n, t.id + ' 回転でマス数が変わらない');
      ok(c.some(x => x.dx === 0 && x.dy === 0), t.id + ' 回転しても軸のマスがある');
    }
    const a = JSON.stringify(SIM.shapeOf(t, 0)), b = JSON.stringify(SIM.shapeOf(t, 4));
    ok(a === b, t.id + ' 4回まわすと元に戻る');
  }
}

// 4. ★の計算
{
  const S = SIM.create({ seed: 1 });
  // 川のそばの畑は★2以上、となりに畑があれば★3
  const e1 = SIM.evalAt(S, 'field', 18, 10, null);
  ok(e1.met[0] === true, '川のそばの畑は「水がそば」');
  const v = new Map([[10 * CONST.W + 17, 'field'], [10 * CONST.W + 18, 'field']]);
  const e2 = SIM.evalAt(S, 'field', 18, 10, v);
  ok(e2.stars === 3, 'となりに畑がある川辺の畑は★3（' + e2.stars + '）');
  // 漁師小屋は水がないと止まる
  const e3 = SIM.evalAt(S, 'fishery', 14, 12, null);
  ok(e3.stars === 0 && !e3.req, '水のない漁師小屋は★0');
  // 家：うるさい施設がとなりにあると「静か」を満たさない
  const v2 = new Map([[12 * CONST.W + 14, 'house'], [12 * CONST.W + 13, 'sawmill']]);
  const e4 = SIM.evalAt(S, 'house', 14, 12, v2);
  ok(e4.met[0] === false, '製材所のとなりの家は静かでない');
  // 名所：湧き水 (23,9) のそばの畑は★+1
  const e5 = SIM.evalAt(S, 'field', 23, 10, null);
  ok(e5.boost === 'A', '湧き水のそばの畑は名所の★');
  ok(e5.stars >= 3, '湧き水のそばの畑は★3以上（' + e5.stars + '）');
}

// 5. 麦 → 粉 → パン → 家 が流れ、家が育ち、第1章が終わる
{
  const S = SIM.create({ seed: 2 });
  ok(SIM.place(S, 0, 0, 17, 10).ok, '麦畑と風車を置く');
  ok(SIM.place(S, 1, 0, 15, 11).ok, 'パン屋と家を置く');
  const ch0 = S.ch;
  run(S, 60);
  ok(S.stats.produced.wheat > 0, '麦ができる');
  ok(S.stats.produced.flour > 0, '粉ができる');
  ok(S.stats.produced.bread > 0, 'パンが焼ける');
  ok(S.stats.bread2house > 0, 'パンが家に届く');
  ok(S.ch === ch0 + 1, '第1章が終わる');
  const house = Object.values(S.bs).find(b => b.t === 'house');
  ok(house.lv >= 2, '家が育つ（lv' + house.lv + '）');
  ok(S.day >= 2 && S.stats.rentTotal > 0, '朝に家賃が入る');
}

// 6. 届く範囲の外には運ばない
{
  const S = SIM.create({ seed: 3 });
  setOffer(S, 0, 'FM');
  ok(SIM.place(S, 0, 0, 13, 17).ok, '左下に畑と風車');
  setOffer(S, 1, 'BH');
  ok(SIM.place(S, 1, 0, 25, 7).ok, '右上にパン屋と家');
  run(S, 60);
  const bak = Object.values(S.bs).find(b => b.t === 'bakery');
  ok(!(bak.stock.flour > 0) && !S.walkers.some(w => w.to === bak.id), '遠すぎるパン屋には粉が届かない');
  // ただし広場（市場）を経由すれば届くことはある：ここでは届かないことだけ確かめる
}

// 7. 保存と復帰
{
  const S = SIM.create({ seed: 4 });
  SIM.place(S, 0, 0, 17, 10); SIM.place(S, 1, 0, 15, 11);
  run(S, 40);
  const js = SIM.save(S);
  const S2 = SIM.load(js);
  ok(Object.keys(S2.bs).length === Object.keys(S.bs).length, '復帰で施設の数が同じ');
  ok(S2.coins === S.coins && S2.day === S.day, '復帰でコインと日付が同じ');
  ok(S2.occ.filter(Boolean).length === S.occ.filter(Boolean).length, '復帰で占有マスが同じ');
  run(S, 10); run(S2, 10);
  ok(S2.pop === S.pop && Math.abs(S2.coins - S.coins) < 1e-9, '復帰後も同じように進む');
  ok(js.indexOf('"_c"') < 0, '保存データに作業用キャッシュが入らない');
}

// 8. 取り壊しと取り消し
{
  const S = SIM.create({ seed: 5 });
  const off = Object.assign({}, S.offers[0]);
  const coins = S.coins;
  const r = SIM.place(S, 0, 0, 17, 10);
  ok(r.ok, '置く');
  ok(SIM.undo(S, { pid: r.pid, offerIdx: 0, offer: off }), '取り消せる');
  ok(S.coins === coins, '取り消すと代金が戻る');
  ok(S.offers[0].tpl === off.tpl, '取り消すと市の並びが戻る');
  ok(Object.keys(S.bs).length === 1, '取り消すと施設がなくなる（広場だけ）');
  const r2 = SIM.place(S, 0, 0, 17, 10);
  const n = Object.keys(S.bs).length;
  ok(SIM.demolish(S, r2.pid), '取り壊せる');
  ok(Object.keys(S.bs).length === n - 3, '取り壊すとかけらのマスが丸ごとなくなる');
  ok(SIM.canPlace(S, SIM.cellsAt('FFM', 0, 17, 10)).ok, '取り壊した場所にまた置ける');
}

// 9. 章の進行と土地の開放、鐘楼
{
  const S = SIM.create({ seed: 6 });
  S.ch = 1;
  const before = S.unlocked[1];
  // 家を並べて人口60を満たす
  S.coins = 9999;
  for (let k = 0; k < 4; k++) { setOffer(S, 0, 'HH'); const p = spot(S, 'HH', 13, 15); SIM.place(S, 0, 0, p[0], p[1]); }
  for (const id in S.bs) if (S.bs[id].t === 'house') S.bs[id].lv = 4;
  run(S, 0.1);
  ok(!before && S.unlocked[1], '第2章を終えると東の森が開く');
  ok(S.offers.every(o => SIM.TPL[o.tpl].tier >= 1), '新しい土地のかけらが市に並ぶ（同時に第3章も満たすので tier2 でもよい）');
  // 鐘楼
  S.ch = 4; S.bellOffer = true; S.coins = 999;
  S.unlocked = [true, true, true, true, true];
  SIM.rebuild(S);
  const r = SIM.place(S, 'bell', 0, 14, 8);
  ok(r.ok, '鐘楼を置ける（' + JSON.stringify(r) + '）');
  const bell = S.bs[S.bellId];
  ok(bell && bell.cells.length === 4, '鐘楼は4マス');
  ok(!S.bellOffer, '鐘楼のおくりものが消える');
  ok(SIM.demolish(S, bell.piece) && S.bellOffer, '完成前の鐘楼は置き直せる');
  const r2 = SIM.place(S, 'bell', 0, 14, 8);
  const bell2 = S.bs[S.bellId];
  bell2.got = Object.assign({}, D.BELL_NEED);
  run(S, 0.1);
  ok(S.ended && bell2.done, '資材がそろうと鐘が鳴る');
  ok(!SIM.demolish(S, bell2.piece), '完成した鐘楼は取り壊せない');
}

// 10. 長く動かしても荷の数が負にならない（smart ボット 1 回分）
{
  const bot = require('./bot.js');
  const r = bot.run('smart', 11, { days: 30 });
  const S = r.S;
  let neg = false;
  for (const id in S.bs) { const b = S.bs[id]; for (const g in b.stock) if (b.stock[g] < 0) neg = true; for (const g in b.inc) if (b.inc[g] < 0) neg = true; if (b.out < 0 || b.busy < 0) neg = true; }
  ok(!neg, '荷・運ぶ人の数が負にならない');
  // 入荷予定の数が実際の運び手と合う
  let mism = 0;
  for (const id in S.bs) { const b = S.bs[id]; const real = {}; S.walkers.forEach(w => { if (!w.back && w.to === b.id) real[w.g] = (real[w.g] || 0) + 1; }); for (const g in b.inc) if ((b.inc[g] || 0) !== (real[g] || 0)) mism++; }
  ok(mism === 0, '入荷予定の数が運び手の数と合う（ずれ ' + mism + '）');
  ok(r.chTimes.length >= 2, '30日で第2章まで進む');
}

// ---------- 不具合の回帰テスト（2026-12-12） ----------
function spotR(S, tpl, rot, x0, y0) {
  for (let r = 0; r < 14; r++) for (let y = y0 - r; y <= y0 + r; y++) for (let x = x0 - r; x <= x0 + r; x++) {
    if (SIM.canPlace(S, SIM.cellsAt(tpl, rot, x, y)).ok) return [x, y];
  }
  return null;
}
function houses(S) { return Object.values(S.bs).filter(b => b.t === 'house').sort((a, b) => a.id - b.id); }
function clone(S) { return SIM.load(SIM.save(S)); }
function addHH(S, n) { for (let k = 0; k < n; k++) { setOffer(S, 0, 'HH'); const p = spot(S, 'HH', 15, 14); SIM.place(S, 0, 0, p[0], p[1]); } }
// 章を終える一歩手前の街をつくる。trig(S) を呼ぶと、その章の目標を満たす
function preChapter(idx) {
  const S = SIM.create({ seed: 20 + idx });
  S.ch = idx; S.coins = 500;
  for (let r = 1; r < idx; r++) S.unlocked[r] = true;
  if (idx === 3) S.unlocked[2] = true;
  SIM.rebuild(S);
  let trig;
  if (idx === 1) { // 人口60：家10軒、9軒を Lv2・1軒を Lv1（57人）。最後の1軒が Lv2 になると60人
    addHH(S, 5); const hs = houses(S); hs.forEach((b, i) => { b.lv = i < 9 ? 2 : 1; });
    trig = T => { houses(T)[9].lv = 2; };
  } else if (idx === 2) { // 二階屋3軒：2軒が Lv3。3軒目が Lv3 になると達成
    addHH(S, 3); const hs = houses(S); hs[0].lv = 3; hs[1].lv = 3;
    trig = T => { houses(T)[2].lv = 3; };
  } else { // 人口300：18軒を Lv4・1軒を Lv1（291人）。最後の1軒が Lv4 になると304人
    addHH(S, 10); const hs = houses(S); hs.forEach((b, i) => { b.lv = i < 18 ? 4 : (i === 18 ? 1 : 1); });
    trig = T => { houses(T)[18].lv = 4; };
  }
  // 値上がりで旧い品と新しい品の値段が変わるように、何度か買った扱いにしておく
  S.bought = 12;
  S.offers = [null, null, null]; SIM.refillOffers(S);
  run(S, 0.1);
  return { S, trig };
}

// 11. 不具合①：かけらを持ったまま章が進み、市の品が入れ替わる（第2→3章、第3→4章、第4→5章）
{
  let cases = 0, diffTpl = 0, diffPrice = 0, wrongBuild = 0, spent = 0, rejected = 0, sameOk = 0;
  for (const idx of [1, 2, 3]) {
    const base = preChapter(idx);
    ok(base.S.ch === idx, '第' + (idx + 1) + '章の手前の街ができる（ch=' + base.S.ch + '）');
    for (let k = 0; k < 3; k++) for (let rot = 0; rot < 4; rot++) {
      const S = clone(base.S);
      // かけらを持つ（画面がすること：その時の品そのものと値段を覚える）
      const held = S.offers[k];
      const hold = { k, tpl: held.tpl, rot, price: held.price, offer: held };
      const coins0 = S.coins, n0 = Object.keys(S.bs).length, placed0 = S.stats.placed;
      base.trig(S);
      run(S, 0.1);
      cases++;
      ok(S.ch === idx + 1, '目標を満たすと章が進む（' + idx + '→' + S.ch + '）');
      ok(S.offers[k] !== hold.offer, '章が進むと市の品が入れ替わる（画面は持っているかけらを手放す） idx' + idx + ' k' + k);
      const now = S.offers[k];
      if (now.tpl !== hold.tpl) diffTpl++;
      if (now.price !== hold.price) diffPrice++;
      const reward = D.CHAPTERS[idx].reward;
      ok(Math.abs(S.coins - (coins0 + reward)) < 1e-9, '持っているだけではコインは減らない');
      // それでも配置を確定しようとしたら：持ったときの品と違えば置かない
      const at = spotR(S, now.tpl, rot, 16, 14);
      const r = SIM.place(S, k, rot, at[0], at[1], { tpl: hold.tpl, price: hold.price });
      if (now.tpl !== hold.tpl || now.price !== hold.price) {
        ok(!r.ok && r.why === 'changed', '品が変わっていたら置かない idx' + idx + ' k' + k + ' rot' + rot + ' ' + hold.tpl + '→' + now.tpl);
        if (!r.ok) rejected++;
        if (r.ok) wrongBuild++;
        if (S.coins !== coins0 + reward) spent++;
        ok(Object.keys(S.bs).length === n0 && S.stats.placed === placed0, '意図しない施設が建たない');
      } else {
        // 同じ品・同じ値段がたまたま並んだときは、プレビューどおりに建つ
        ok(r.ok, '同じ品なら置ける');
        const p = S.pieces[r.pid];
        const want = SIM.cellsAt(hold.tpl, rot, at[0], at[1]).map(c => c.k).join();
        const got = p.bids.map(id => S.bs[id].t).join();
        ok(p.tpl === hold.tpl && got === want, 'プレビューと同じ施設が建つ');
        ok(Math.abs(S.coins - (coins0 + reward - hold.price)) < 1e-9, '選んだときの値段で買える');
        sameOk++;
      }
    }
    // 第4→5章：鐘楼のおくりものが届く（普通のかけらとは別）
    if (idx === 3) {
      const S = clone(base.S); base.trig(S); run(S, 0.1);
      ok(S.ch === 4 && S.bellOffer, '第5章になると鐘楼のおくりものが届く');
    }
  }
  ok(wrongBuild === 0 && spent === 0, '別の施設が建つ・お金が減ることが一度もない（' + cases + '通り）');
  ok(diffTpl > 0 && diffPrice > 0, '新旧で施設も値段も違う場面を含む（施設違い ' + diffTpl + '・値段違い ' + diffPrice + '）');
  console.log('  不具合①：' + cases + '通り（施設違い ' + diffTpl + '、値段違い ' + diffPrice + '、置かずに止めた ' + rejected + '、同じ品で置けた ' + sameOk + '）');
}

// 12. 不具合①のまわり：ふつうの購入・取り消し・入れ替え・鐘楼
{
  // ふつうの購入：持ったときの品のまま置ける
  const S = SIM.create({ seed: 5 });
  const o = S.offers[0];
  const c0 = S.coins;
  const r = SIM.place(S, 0, 1, 17, 10, { tpl: o.tpl, price: o.price });
  ok(r.ok && S.pieces[r.pid].tpl === o.tpl && S.coins === c0 - o.price, 'ふつうの購入は今までどおり');
  ok(r.refill && r.refill.tpl === S.offers[0].tpl, '置いたあとに並んだ品を返す');
  // 取り消し（章が進まないとき）：市の並びが戻る
  ok(SIM.undo(S, { pid: r.pid, offerIdx: 0, offer: Object.assign({}, o), refill: r.refill }) && S.offers[0].tpl === o.tpl && S.coins === c0, '取り消すと代金と並びが戻る');
  // 入れ替え：市の品がすべて新しくなる（画面は持っているかけらを手放す）
  const before = S.offers.slice();
  ok(SIM.reroll(S) && S.offers.every((x, k) => x !== before[k]), '入れ替えると市の品がすべて新しくなる');
  // 置いてすぐ章が進み、市が入れ替わってから取り消した：新しい土地の品は残す
  const pre = preChapter(1);
  const T = pre.S;
  const off = Object.assign({}, T.offers[1]);
  const at = spotR(T, off.tpl, 0, 16, 14);
  const r2 = SIM.place(T, 1, 0, at[0], at[1], { tpl: off.tpl, price: off.price });
  ok(r2.ok, '章の手前で置く');
  const coinsAfterBuy = T.coins, boughtAfter = T.bought;
  pre.trig(T); run(T, 0.1);
  ok(T.ch === 2, '置いてすぐ章が進む');
  const newOffers = JSON.stringify(T.offers);
  ok(SIM.undo(T, { pid: r2.pid, offerIdx: 1, offer: off, refill: r2.refill }), '章が進んだあとでも取り消せる');
  ok(JSON.stringify(T.offers) === newOffers, '章で入れ替わった市の品は、取り消しでも上書きしない');
  ok(Math.abs(T.coins - (coinsAfterBuy + D.CHAPTERS[1].reward + off.price)) < 1e-9 && T.bought === boughtAfter - 1, '取り消すと代金は戻る');
  // 鐘楼：おくりものがあるときだけ置ける
  const B = SIM.create({ seed: 6 });
  B.unlocked = [true, true, true, true, true]; SIM.rebuild(B);
  ok(SIM.place(B, 'bell', 0, 14, 8).why === 'nooffer', 'おくりものが届く前は鐘楼を置けない');
  B.ch = 4; B.bellOffer = true;
  ok(SIM.place(B, 'bell', 0, 14, 8, { tpl: 'X', price: 0 }).ok && !B.bellOffer, '鐘楼のおくりものは今までどおり置ける');
}

// 13. 不具合②：家がなく、コインも尽きたときの空くじらのおすそわけ
function reliefPlace(S, x0, y0) {
  for (let rot = 0; rot < 2; rot++) { const at = spotR(S, SIM.RELIEF_TPL, rot, x0 || 15, y0 || 12); if (at) { const r = SIM.place(S, 'relief', rot, at[0], at[1]); if (r.ok) return r; } }
  return { ok: false };
}
// ボットの手で、置けるかけらを置きながら進める（復帰できるかを見る）
function playOn(S, days) {
  const bot = require('./bot.js');
  let next = 0;
  const end = S.day + days;
  while (S.day < end && !S.ended) {
    if (S.time >= next) {
      next = S.time + 2;
      const mv = bot.bestMove(S);
      if (mv && (mv.sc > -2 || mv.k === 'bell')) SIM.place(S, mv.k, mv.rot, mv.ax, mv.ay);
    }
    SIM.step(S, 0.1); S.ev.length = 0;
  }
}
{
  // A：新しいゲームで入れ替えを10回
  const S = SIM.create({ seed: 1 });
  ok(!SIM.reliefAvail(S), 'はじめはおすそわけがない');
  let n = 0; while (SIM.reroll(S)) n++;
  ok(n === 10 && S.coins === 0 && S.pop === 0, '入れ替え10回で残高0・人口0（' + n + '回）');
  ok(SIM.reliefAvail(S), '家もコインもないと、おすそわけが届く');
  const offers = JSON.stringify(S.offers), bought = S.bought;
  const r = reliefPlace(S);
  ok(r.ok && houses(S).length === 2 && S.coins === 0, 'おすそわけ（家×2）を無料で置ける');
  ok(S.bought === bought && JSON.stringify(S.offers) === offers, 'おすそわけは市の並びも値上がりも変えない');
  ok(!SIM.reliefAvail(S) && SIM.place(S, 'relief', 0, 2, 2).why === 'nooffer', '家が建つと、おすそわけは消える（続けてはもらえない）');
  run(S, 31);
  ok(S.coins >= 2, '翌朝に家賃が入る（' + S.coins + '）');
  playOn(S, 25);
  ok(S.ch >= 2, '入れ替え10回から立ち直り、第2章を終える（今 第' + (S.ch + 1) + '章、日' + S.day + '）');
  console.log('  不具合②A：おすそわけのあと25日で 第' + (S.ch + 1) + '章・人口' + S.pop + '・コイン' + Math.floor(S.coins));
}
{
  // B：シード8、家のない施設だけで使い切る（麦畑×2・風車、麦畑×2・風車、麦畑×2・池）
  const S = SIM.create({ seed: 8 });
  const buy = (tpl) => { const k = S.offers.findIndex(o => o && o.tpl === tpl); const at = spotR(S, tpl, 0, 14, 9); return k >= 0 && SIM.place(S, k, 0, at[0], at[1]).ok; };
  ok(buy('FFM') && buy('FFM'), '麦畑×2・風車を2つ買う');
  ok(S.offers.some(o => o.tpl === 'FoF'), '麦畑×2・池が並ぶ');
  ok(buy('FoF') && S.coins === 0 && S.pop === 0, '残高0・人口0になる');
  run(S, 6 * 30);
  ok(S.coins === 0, '待っても収入はない（' + S.day + '日目）');
  ok(SIM.reliefAvail(S), 'おすそわけが届く');
  ok(reliefPlace(S, 15, 11).ok, 'おすそわけを置く');
  playOn(S, 25);
  ok(S.ch >= 2, 'シード8の詰みから立ち直り、第2章を終える（今 第' + (S.ch + 1) + '章、日' + S.day + '）');
  console.log('  不具合②B：おすそわけのあと25日で 第' + (S.ch + 1) + '章・人口' + S.pop + '・コイン' + Math.floor(S.coins));
}
{
  // 残高1、家のかけらが市にない、残高2以上（入れ替えはできる）
  const S = SIM.create({ seed: 3 });
  S.coins = 1;
  ok(SIM.reliefAvail(S), '残高1で何も買えないときも届く');
  S.coins = 2;
  ok(!SIM.reliefAvail(S), '入れ替えができるうちは届かない');
  S.coins = 20; S.offers = [{ tpl: 'FFM', rot: 0, price: 7 }, { tpl: 'SS', rot: 0, price: 6 }, { tpl: 'MB', rot: 0, price: 7 }];
  ok(!SIM.reliefAvail(S), '家のかけらが市になくても、入れ替えで探せるうちは届かない');
  S.coins = 1;
  ok(SIM.reliefAvail(S), '家のかけらが市になく、入れ替えもできないと届く');
}
{
  // 家があれば、残高0でも翌朝の家賃で戻る（おすそわけは届かない）
  const S = SIM.create({ seed: 4 });
  addHH(S, 1); S.coins = 0;
  ok(!SIM.reliefAvail(S), '家があるときは届かない');
  run(S, 31);
  ok(S.coins >= 2, '家があれば翌朝の家賃で戻る（' + S.coins + '）');
  // 最後の家を取り壊す
  S.coins = 0;
  const pid = houses(S)[0].piece;
  ok(SIM.demolish(S, pid) && SIM.reliefAvail(S), '最後の家を取り壊して一文なしになると届く');
  // 繰り返し：置く→取り壊す を何度しても、家は2軒より増えず、コインも市も変わらない
  const offers = JSON.stringify(S.offers), bought = S.bought;
  let maxH = 0;
  for (let k = 0; k < 6; k++) {
    const r = reliefPlace(S);
    ok(r.ok, 'おすそわけを置く ' + (k + 1) + '回目');
    ok(SIM.place(S, 'relief', 0, 30, 3).why === 'nooffer', '家があるうちは2つめはもらえない');
    maxH = Math.max(maxH, houses(S).length);
    ok(SIM.demolish(S, r.pid), '取り壊す');
  }
  ok(maxH === 2 && S.coins === 0 && S.bought === bought && JSON.stringify(S.offers) === offers, '何度くり返しても家は2軒まで、コインも市も増えない');
  // 取り消し：代金0、もう一度届く
  const r = reliefPlace(S);
  ok(SIM.undo(S, { pid: r.pid, offerIdx: 'relief', offer: null }) && S.coins === 0 && SIM.reliefAvail(S) && S.bought === bought, 'おすそわけを取り消すと、コインは増えずにまた届く');
}
{
  // セーブ・ロード：詰んだ街を保存して読み込んでも届く。置いたあとも保存できる
  const S = SIM.create({ seed: 1 });
  while (SIM.reroll(S)) { /* 使い切る */ }
  const js = SIM.save(S);
  ok(js.indexOf('relief') < 0, '詰んだ状態の保存データに新しい項目はない（前からのセーブと同じ形）');
  const L = SIM.load(js);
  ok(SIM.reliefAvail(L), '読み込んだあとも届く');
  ok(reliefPlace(L).ok, '読み込んだ街に置ける');
  const L2 = SIM.load(SIM.save(L));
  ok(houses(L2).length === 2 && !SIM.reliefAvail(L2) && L2.pieces[houses(L2)[0].piece].relief, '置いたあとの保存・読み込みも正しい');
  // 前からのセーブ：stats に relief がなくても動く
  const o = JSON.parse(js); delete o.stats.relief;
  const L3 = SIM.load(o);
  ok(SIM.reliefAvail(L3) && reliefPlace(L3).ok && L3.stats.relief === 1, '前の形のセーブでも置ける');
}

console.log('pass', pass, 'fail', fail);
process.exit(fail ? 1 : 0);
