// ルールの確かめ（node tools/rules_test.js）
// 画面に出す見込みと、実際に起きることが食い違っていないかを中心に見る
'use strict';
const D = require('../js/data.js');
const W = require('../js/world.js');
const Sim = require('../js/sim.js');

let pass = 0, fail = 0;
function ok(cond, name, info) {
  if (cond) { pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  NG   ' + name + (info != null ? '  → ' + JSON.stringify(info) : '')); }
}
function near(a, b, eps) { return Math.abs(a - b) <= (eps || 1e-6); }
function run(S, days) { Sim.tick(S, days); const ev = S.ev.slice(); S.ev.length = 0; return ev; }
// 広場に近い順に、置けるマスを探す
function cellFor(S, type, pred) {
  const B = D.B[type];
  const cs = [];
  for (let i = W.GRID.i0; i <= W.GRID.i1; i++) for (let j = W.GRID.j0; j <= W.GRID.j1; j++) cs.push({ i, j, d: Math.hypot(i + B.w / 2 - W.PLAZA.x, j + B.h / 2 - W.PLAZA.z) });
  cs.sort((a, b) => a.d - b.d);
  for (const c of cs) {
    if (!Sim.footprintFree(S, c.i, c.j, B.w, B.h)) continue;
    if (pred && !pred(c.i, c.j)) continue;
    if (Sim.canPlace(S, type, c.i, c.j).ok) return { i: c.i, j: c.j };
  }
  return null;
}
function give(S, c) { for (const g in c) { if (g === 'gold') S.gold += c[g]; else { S.stock[g] = (S.stock[g] || 0) + c[g]; S.ever[g] = 1; } } }
function build(S, type, pred) {
  give(S, Sim.cost(S, type));
  const c = cellFor(S, type, pred);
  if (!c) return null;
  const r = Sim.place(S, type, c.i, c.j);
  if (!r.ok) return null;
  run(S, D.B[type].days + 0.3);
  return r.b;
}

console.log('== はじまり');
{
  const S = Sim.create(1);
  ok(S.b.filter((b) => b.type === 'house').length === 3, '小屋が3つ');
  ok(S.b.filter((b) => b.type === 'field').length === 3 && S.b.filter((b) => b.type === 'field').every((b) => W.riverAdj(b.i, b.j)), '畑が3つ、どれも川のそば');
  ok(S.b.some((b) => b.type === 'woodcut'), 'きこり小屋がある');
  ok(S.gold === 30 && S.stock.grain === 20 && S.stock.wood === 16, '金貨30・麦20・木材16');
  ok(S.cities.dormund.rev && !S.cities.liefel.rev && !S.cities.harden.rev && !S.cities.celes.rev && !S.cities.astra.rev, '見えている都市はドルムンドだけ');
  const ds = Sim.dreams(S);
  ok(ds.length >= 2 && ds[0].focus.card === 'house', 'はじめの望みは「家を建てる」', ds.map((d) => d.text));
}

console.log('== 置く');
{
  const S = Sim.create(2);
  const occ = S.b[0];
  ok(!Sim.canPlace(S, 'house', occ.i, occ.j).ok, '建物のあるマスには置けない');
  let riverCell = null;
  for (let i = W.GRID.i0; i <= W.GRID.i1 && !riverCell; i++) for (let j = W.GRID.j0; j <= W.GRID.j1; j++) if (W.cell(i, j) === 'river') { riverCell = { i, j }; break; }
  ok(riverCell && !Sim.canPlace(S, 'house', riverCell.i, riverCell.j).ok, '川のマスには置けない');
  const c = cellFor(S, 'house');
  const wood0 = S.stock.wood;
  const r = Sim.place(S, 'house', c.i, c.j);
  ok(r.ok && near(S.stock.wood, wood0 - 4), '家を置くと木材が4へる');
  run(S, 2.9);
  ok(!r.b.done, '3日たつまでは建てているところ');
  run(S, 0.2);
  ok(r.b.done && r.b.res >= 1, '3日で建ち、人が住みはじめる');
  run(S, 10);
  ok(r.b.res === Sim.houseCap(S, r.b), '住める数まで人がふえる', { res: r.b.res, cap: Sim.houseCap(S, r.b) });
  // 取り壊し
  const c2 = cellFor(S, 'house');
  const r2 = Sim.place(S, 'house', c2.i, c2.j);
  const w1 = S.stock.wood;
  Sim.demolish(S, r2.b.id);
  ok(near(S.stock.wood, w1 + 2), '建てている途中で壊すと、費用の半分がもどる');
}

console.log('== 置く前の見込みと、建てたあとの値');
{
  const S = Sim.create(3);
  give(S, { gold: 200 });
  for (const pred of [(i, j) => W.riverAdj(i, j), (i, j) => !W.riverAdj(i, j)]) {
    const c = cellFor(S, 'field', pred);
    const pv = Sim.preview(S, 'field', c.i, c.j);
    const r = Sim.place(S, 'field', c.i, c.j);
    run(S, 2.5);
    S.stock.grain = 10;
    run(S, 0.25);
    const rate = Sim.rateOf(S, r.b).grain;
    ok(near(rate, pv.rate, 1e-6) || r.b.staff < 1, '畑の見込み ' + pv.rate.toFixed(3) + ' と実際 ' + rate.toFixed(3) + (W.riverAdj(c.i, c.j) ? '（川のそば）' : ''), { staff: r.b.staff });
  }
  const cw = cellFor(S, 'woodcut', (i, j) => W.treesNear(i, j, 1, 1, 2.5) >= 3);
  const pvw = Sim.preview(S, 'woodcut', cw.i, cw.j);
  const rw = Sim.place(S, 'woodcut', cw.i, cw.j);
  // 働き手を足りさせる
  for (let k = 0; k < 3; k++) build(S, 'house');
  run(S, 12);
  S.stock.wood = 10;
  run(S, 0.25);
  ok(rw.b.staff < 1 || near(Sim.rateOf(S, rw.b).wood, pvw.rate, 1e-6), 'きこり小屋の見込みと実際', { pv: pvw.rate, real: Sim.rateOf(S, rw.b).wood, staff: rw.b.staff });
}

console.log('== 倉の上限');
{
  const S = Sim.create(4);
  S.stock.grain = D.STORE;
  run(S, 1);
  const f = S.b.find((b) => b.type === 'field');
  ok(S.stock.grain <= D.STORE + 1e-6, '麦は倉の上限 ' + D.STORE + ' をこえない');
  S.stock.grain = D.STORE; run(S, 0.25);
  ok(f.why.indexOf('倉がいっぱい') >= 0, '上限のときは「倉がいっぱい」と理由が出る', f.why);
}

console.log('== 市場と、まわりが見えてくること');
{
  const S = Sim.create(5);
  const ev = (build(S, 'market'), []);
  ok(S.flags.market && S.cities.liefel.rev && S.cities.harden.rev, '市場ができるとリーフェルとハーデンが見える');
  ok(Sim.caravans(S) === 2, '隊商は 2つになる');
  ok(Sim.cardState(S, 'bakery').known && Sim.cardState(S, 'bakery').open, 'パン屋の札があらわれる');
  ok(!Sim.cardState(S, 'smithy').open && Sim.cardState(S, 'smithy').why.length > 0, '鍛冶場は鉄が来るまで閉じていて、わけが出る');
}

console.log('== 交易');
{
  const S = Sim.create(6);
  ok(!Sim.canOpenRoute(S, 'liefel').ok, 'まだ見えない町へは交易路をひらけない');
  const q = Sim.quote(S, 'dormund', 'grain', 'stone');
  ok(q.ok && q.recvN > 0, '麦→石材の見込みが出る', q);
  const r = Sim.openRoute(S, 'dormund', 'grain', 'stone');
  ok(r.ok && S.cities.dormund.met && S.cities.dormund.flv === 1, '交易路をひらくと顔見知りになる');
  ok(!Sim.canOpenRoute(S, 'dormund').ok, '隊商が1つなら、2本目はひらけない');
  S.stock.grain = 60;
  const st0 = S.stock.stone || 0;
  let got = 0, trade = null;
  for (let k = 0; k < 160 && !got; k++) {
    for (const e of run(S, 0.25)) { if (e.type === 'trade') trade = e; if (e.type === 'arrive' && e.home) got = e.n; }
  }
  ok(got > 0 && trade, '隊商が石材を持ち帰る', { got, trade });
  ok(trade && trade.rn === got, '持ち帰った数は取引のときの数と同じ', { trade, got });
  ok((S.stock.stone || 0) >= st0 + got - 1e-6, '倉の石材がふえる');
  ok(S.cities.dormund.pgot.grain > 0, '麦は「深い坑道」の普請に使われる');
  ok(S.cities.dormund.fr > 0, '友好がふえる');
  // 普請が終わると鉄が出る
  const C = S.cities.dormund;
  C.pgot.grain = 30; C.pgot.wood = 15;
  run(S, 1);
  ok(C.rate.iron != null && C.pk === 1, '「深い坑道」ができると鉄が出るようになる', { pk: C.pk, rate: C.rate });
  // 初期選択
  const t = Sim.suggestTrade(S, 'dormund');
  ok((t.send === 'gold' || Sim.wantList(S, C).includes(t.send)) && C.rate[t.recv] != null, '交易の初期選択は、相手がほしい品と、相手が出す品', t);
}

console.log('== 友好と贈り物');
{
  const S = Sim.create(7);
  Sim.openRoute(S, 'dormund', 'grain', 'stone');
  const C = S.cities.dormund;
  C.fr = 29.9; S.stock.grain = 80;
  let gift = null;
  for (let k = 0; k < 200 && !gift; k++) for (const e of run(S, 0.25)) if (e.type === 'gift') gift = e;
  ok(C.flv === 2 && gift && S.gifts.mason === 'ready', '友好 30 で「友好」になり、石工の工房が贈られる', { flv: C.flv, gifts: S.gifts });
  ok(Sim.cardState(S, 'mason').open && Sim.cost(S, 'mason') && Object.keys(Sim.cost(S, 'mason')).length === 0, '贈り物の札はただで置ける');
  build(S, 'mason');
  ok(Sim.discount(S, { stone: 10 }).stone === 8, '石工の工房で石材の費用が 2割引き');
}

console.log('== 家が育つ・もどる（一軒ずつ）');
{
  const S = Sim.create(8);
  build(S, 'market');
  give(S, { bread: 100, gold: 200 });
  const houses = S.b.filter((b) => b.type === 'house');
  for (const h of houses) h.res = D.HOUSE[1].cap;
  // 市場のそばの家がいくつあるか
  const nearN = houses.filter((h) => Sim.inRangeOf(S, h, 'market')).length;
  let ups = [];
  for (let k = 0; k < 40; k++) for (const e of run(S, 0.25)) if (e.type === 'upgrade') ups.push(S.t);
  ok(ups.length >= 1, '市場のそばでパンがあると「木組みの家」に建て替わる', { nearN, ups: ups.length });
  let minGap = 1e9; for (let k = 1; k < ups.length; k++) minGap = Math.min(minGap, ups[k] - ups[k - 1]);
  ok(ups.length < 2 || minGap >= 0.5, '建て替えは一軒ずつ（間をあける）', { minGap });
  const lv2 = S.b.filter((b) => b.type === 'house' && b.lvl === 2);
  // パンを切らす
  S.stock.bread = 0;
  for (const b of S.b) if (b.type === 'bakery') b.done = false;
  let downs = [];
  for (let k = 0; k < 4 * 60; k++) { S.stock.bread = 0; for (const e of run(S, 0.25)) if (e.type === 'down') downs.push(S.t); }
  ok(downs.length === lv2.length && lv2.length > 0, 'パンが切れると、いずれ「小屋」にもどる', { downs: downs.length, lv2: lv2.length });
  let dGap = 1e9; for (let k = 1; k < downs.length; k++) dGap = Math.min(dGap, downs[k] - downs[k - 1]);
  ok(downs.length < 2 || dGap >= 1.9, 'もどるのも一軒ずつ', { dGap });
  ok(Sim.dreams(S).length > 0, '望みの一覧は空にならない');
}

console.log('== 盗賊・トロル・竜');
{
  const S = Sim.create(9);
  build(S, 'market');
  Sim.openRoute(S, 'harden', 'gold', 'wool');
  run(S, 31);
  ok(S.threats.bandit && S.threats.bandit.on, 'ハーデンと出会って 30日で盗賊があらわれる');
  ok(!Sim.canDispatch(S, 'bandit').ok, '兵がいないと出陣できない');
  build(S, 'tower');
  const cd = Sim.canDispatch(S, 'bandit');
  ok(cd.ok, '見張り塔の自警団（強さ 2）で盗賊に出陣できる', cd);
  Sim.dispatch(S, 'bandit');
  let win = null;
  for (let k = 0; k < 400 && !win; k++) for (const e of run(S, 0.25)) if (e.type === 'win') win = e;
  ok(win && !S.threats.bandit.on, '盗賊を追い払える');
  for (let k = 0; k < 800 && S.exp; k++) run(S, 0.25);
  ok(!S.exp, '兵は街へ帰ってくる');
  ok(!Sim.canDispatch(S, 'troll').ok && Sim.canDispatch(S, 'troll').why.indexOf('強さ') >= 0, 'トロル（強さ 8）には足りないと出る');
  S.knights = 2; // 自警団 2 + 騎士 6 = 8
  ok(Sim.canDispatch(S, 'troll').ok, '強さ 8 でトロルに出陣できる');
  Sim.dispatch(S, 'troll');
  let rev = null;
  for (let k = 0; k < 800 && !rev; k++) for (const e of run(S, 0.25)) if (e.type === 'reveal' && e.ids.includes('astra')) rev = e;
  ok(rev && S.cities.astra.rev && !S.threats.troll.on, 'トロルを倒すとアストラが見える');
  // 城と竜
  for (let k = 0; k < 3; k++) { give(S, Sim.castleCost(S)); S.flags.market = S.flags.market || 1; const c = Sim.buildCastle(S); ok(c.ok, '城の ' + (k + 1) + '段目を築ける', c); run(S, D.CASTLE[k].days + 0.5); }
  ok(S.castle.stage === 3 && S.dragon && S.dragon.st === 'stir', '大広間ができると、竜がうごめく');
  run(S, 6.5);
  ok(S.dragon.st === 'awake', 'しばらくして竜が目を覚ます');
  S.knights = 3;
  const f = Sim.forces(S);
  ok(f.guard < D.THREATS.dragon.str && !Sim.canChallenge(S).ok, '守りが足りないと迎え撃てない', f);
  S.knights = 6;
  ok(Sim.canChallenge(S).ok, '騎士 6人と城（3段）で迎え撃てる', Sim.forces(S));
  Sim.challengeDragon(S);
  let vic = null;
  for (let k = 0; k < 60 && !vic; k++) for (const e of run(S, 0.25)) if (e.type === 'victory') vic = e;
  ok(vic && S.rank === 4 && S.flags.victory, '竜を退けると「王都」になる');
}

console.log('== 保存と読み込み');
{
  const S = Sim.create(10);
  build(S, 'market');
  Sim.openRoute(S, 'dormund', 'grain', 'stone');
  run(S, 20);
  const s1 = Sim.save(S);
  const S2 = Sim.load(s1);
  ok(Sim.save(S2) === s1, '保存して読み込むと同じ中身');
  run(S, 30); run(S2, 30);
  ok(Sim.save(S) === Sim.save(S2), '読み込んだあとも同じように進む（乱数も保存されている）');
}

console.log('== 望みの一覧の行き先');
{
  const S = Sim.create(11);
  let bad = [];
  for (let d = 0; d < 400; d += 2) {
    for (const it of Sim.dreams(S)) {
      const f = it.focus;
      if (f.card && !D.B[f.card]) bad.push(it.text);
      if (f.city && !S.cities[f.city]) bad.push(it.text);
      if (f.recv && f.city && S.cities[f.city].rate[f.recv] == null) bad.push(it.text);
    }
    if (d === 40) build(S, 'market');
    run(S, 2);
  }
  ok(bad.length === 0, '望みの行き先は、ある札・ある町・出している品', bad.slice(0, 3));
}
{
  // 止めたまま0日目に交易路をひらいても、「交易路をひらこう」の案内が消える
  const S = Sim.create(3);
  Sim.openRoute(S, 'dormund', 'grain', 'stone');
  ok(!Sim.dreams(S).some((it) => it.focus.city === 'dormund' && it.pri === 95), '0日目にひらいた交易路も「ひらいた」と数える', S.flags);
}
{
  // 家がどこも満員になったら、家を建てる望みが出る
  const S = Sim.create(5);
  build(S, 'market'); build(S, 'bakery'); build(S, 'house');
  Sim.openRoute(S, 'dormund', 'grain', 'stone');
  run(S, 12);
  S.stock.grain = 150; S.stock.wood = 0;
  for (let k = 0; k < 12; k++) { for (const b of S.b) if (b.type === 'house' && b.done) b.res = Sim.houseCap(S, b); run(S, 1); }
  const it = Sim.dreams(S).find((x) => x.text.indexOf('満員') >= 0);
  ok(!!it && it.focus.card === 'house', '家が満員のまま10日をこえると「家を建てよう」が上に出る', Sim.dreams(S).map((x) => x.text));
}

{
  // 騎士の予約：品が足りないうちに頼むと、そろったところで迎えはじめる
  const S = Sim.create(2);
  build(S, 'market');
  S.castle.stage = 1; S.ever.horse = 1;
  build(S, 'hall');
  S.stock.iron = 0; S.stock.horse = 0;
  ok(!Sim.canTrain(S).ok && Sim.canTrain(S).lack && Sim.canReserveKnight(S).ok, '品が足りないときは予約できる', Sim.canTrain(S));
  Sim.reserveKnight(S); Sim.reserveKnight(S);
  run(S, 1);
  ok(S.kres === 2 && !S.ktrain, '品がないうちは予約のまま', { kres: S.kres, ktrain: S.ktrain });
  S.stock.iron = 6; S.stock.horse = 2; S.gold = 100;
  run(S, 0.5); run(S, 0.5);
  ok(S.kres === 0 && S.ktrain && S.kq === 1, '品がそろうと、予約の分を迎えはじめる', { kres: S.kres, ktrain: S.ktrain, kq: S.kq });
  for (let k = 0; k < 4; k++) Sim.reserveKnight(S);
  ok(S.knights + 1 + S.kq + S.kres === D.KNIGHT.max && !Sim.canReserveKnight(S).ok, '予約もふくめて6人まで', { kn: S.knights, kq: S.kq, kres: S.kres });
}

console.log('\n' + pass + ' ok / ' + fail + ' NG');
process.exit(fail ? 1 : 0);
