// ルールの確かめ（画面なし）: node tools/rules_test.js
const MM = require('./load.js');
MM.ensureWorld();
const D = MM.DATA, Sim = MM.Sim, W = MM.World;
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('NG:', msg); } };
const ci = id => W.cityIdx[id];

// 1. はじまり
for (const fd of D.factions.filter(f => f.play)) {
  const S = Sim.newGame(fd.id, 7);
  const F = S.fac[fd.id];
  ok(F.ruler && S.ppl[F.ruler].alive, fd.id + ' に君主がいる');
  ok(S.armies.some(a => a.f === fd.id), fd.id + ' に軍勢がある');
  ok(F.gold > 100, fd.id + ' の金 ' + F.gold);
  ok(Sim.bl(S, fd.id, fd.sp) === 2, fd.id + ' は自分の文化の恵みを2つ持つ');
  ok(Sim.hints(S).length > 0, fd.id + ' の道しるべ');
}

// 2. 普請
{
  const S = Sim.newGame('kamakura', 7);
  const k = ci('kamakura');
  const g0 = S.fac.kamakura.gold;
  const cb = Sim.canBuild(S, 'kamakura', k, 'market');
  ok(cb.ok, '鎌倉に市場を建てられる ' + cb.why);
  Sim.build(S, 'kamakura', k, 'market');
  ok(S.fac.kamakura.gold === g0 - cb.cost, '費用が引かれる');
  ok(!Sim.canBuild(S, 'kamakura', k, 'temple').ok, '同時に2つは建てない');
  for (let t = 0; t < cb.turns; t++) Sim.endTurn(S);
  ok(Sim.lvOf(S.cities[k], 'market') === 1, '市場ができる');
  ok(Sim.tradeFree(S, k) >= 1, '交易路の枠ができる');
  const cw = Sim.canBuild(S, 'kamakura', ci('hiraizumi'), 'market');
  ok(cw.ok || cw.why, '理由が返る');
  const c3 = Sim.canBuild(S, 'kamakura', ci('kyoto'), 'academy');
  ok(!c3.ok && /紙/.test(c3.why), '学問所Lv2は紙が要る: ' + c3.why);
}

// 3. 募兵と移動と攻城
{
  const S = Sim.newGame('kamakura', 7);
  const k = ci('hiraizumi'), ezo = ci('ezo');
  S.fac.kamakura.gold = 500;
  const r = Sim.recruit(S, 'kamakura', k, 'samurai', 3);
  ok(!r.ok && /工房/.test(r.why), '武士は工房Lv2が要る: ' + r.why);
  const r2 = Sim.recruit(S, 'kamakura', k, 'infantry', 3);
  ok(r2.ok && r2.k > 0, '歩兵を募れる');
  const a = S.armies.find(x => x.id === r2.army);
  ok(!Sim.recruit(S, 'kamakura', k, 'archer', 3, a.id).ok, '一季節に募れる数には限りがある');
  for (let t = 0; t < 3; t++) { Sim.endTurn(S); S.fac.kamakura.gold = 500; Sim.recruit(S, 'kamakura', k, t % 2 ? 'archer' : 'infantry', 3, a.id); }
  Sim.setLeader(S, a.id, 'wada');
  const before = Sim.armyTroops(a);
  ok(before >= 8, '軍勢に兵がいる ' + before);
  const pv = Sim.preview(S, 'kamakura', [a], ezo);
  ok(pv.ratio > 1.5, '見通しは優勢 ' + pv.label);
  const o = Sim.order(S, a.id, ezo);
  ok(o.ok && o.attack, '蝦夷へ攻めこめる ' + JSON.stringify(o));
  let taken = false;
  for (let t = 0; t < 8 && !taken; t++) { const res = Sim.endTurn(S); if (S.cities[ezo].o === 'kamakura') taken = true; }
  ok(taken, '蝦夷を取れる');
  ok(S.cities[ezo].loyal <= 45, '取った都市の民心は低い');
  const nb = Sim.order(S, a.id, ci('kaegyong'));
  ok(!nb.ok, '戦争していない国へは行けない');
}

// 4. 交易路
{
  const S = Sim.newGame('song', 7);
  const a = ci('quanzhou');
  const list = Sim.tradeTargets(S, 'song', a);
  ok(list.length > 0, '泉州から交易先がある');
  const g0 = Sim.goods(S, 'song').size;
  const tgt = list.find(t => t.g && !Sim.goods(S, 'song').has(t.g));
  if (tgt) {
    const inc0 = Sim.income(S, 'song').trade;
    const r = Sim.openTrade(S, 'song', a, tgt.b);
    ok(r.ok, '交易路をひらける');
    ok(Sim.income(S, 'song').trade > inc0, '交易の収入が増える');
    ok(Sim.goods(S, 'song').size === g0 + 1, '新しい品が手に入る');
  } else ok(false, '新しい品の交易先がない');
}

// 5. 外交
{
  const S = Sim.newGame('kamakura', 7);
  const r0 = Sim.rel(S, 'kamakura', 'goryeo');
  S.fac.kamakura.gold = 999; S.fac.kamakura.env = 9;
  for (let q = 0; q < 8; q++) Sim.diplo(S, 'kamakura', 'goryeo', 'gift');
  ok(Sim.rel(S, 'kamakura', 'goryeo') > r0 && Sim.rel(S, 'kamakura', 'goryeo') <= 50, '贈り物は50まで ' + Sim.rel(S, 'kamakura', 'goryeo'));
  Sim.diplo(S, 'kamakura', 'goryeo', 'war');
  ok(Sim.atWar(S, 'kamakura', 'goryeo'), '宣戦できる');
  ok(!Sim.canDiplo(S, 'kamakura', 'goryeo', 'war').ok, '二重に宣戦はしない');
  const cp = Sim.canPersuade(S, 'kamakura', ci('ezo'));
  ok(cp.ok && cp.chance > 0, '蝦夷を説得できる');
}

// 6. 保存して読みこんでも同じ
{
  const S = Sim.newGame('khwarazm', 99);
  for (let t = 0; t < 6; t++) Sim.endTurn(S);
  const S2 = Sim.load(Sim.save(S));
  for (let t = 0; t < 6; t++) { Sim.endTurn(S); Sim.endTurn(S2); }
  ok(Sim.save(S) === Sim.save(S2), '保存・読みこみのあとも同じ流れになる');
}

// 7. 80季節を通して数がこわれない
for (const p of ['mongol', 'venice', 'chola']) {
  const S = Sim.newGame(p, 3);
  let bad = null;
  for (let t = 0; t < 80 && !S.over; t++) {
    MM.AI.turn(S, S.player);
    for (const q of S.pending.slice()) Sim.answer(S, q.id, true);
    Sim.endTurn(S);
    for (const f in S.fac) { const F = S.fac[f]; if (!isFinite(F.gold) || !isFinite(F.food)) bad = f + ' gold/food'; for (const sp in F.prog) if (!isFinite(F.prog[sp])) bad = f + ' prog'; }
    S.cities.forEach((c, i) => { if (!isFinite(c.pop) || !isFinite(c.loyal) || !isFinite(c.cul) || !isFinite(c.gar) || c.pop <= 0) bad = 'city ' + i; });
    for (const a of S.armies) { for (const u in a.u) if (!isFinite(a.u[u]) || a.u[u] < 0) bad = 'army ' + a.id; if (a.at < 0 || a.at >= D.cities.length) bad = 'army pos'; }
    if (bad) break;
  }
  ok(!bad, p + ' で80季節 ' + (bad || ''));
  ok(S.over && (S.over.kind === 'time' || S.over.kind === 'fall' || S.over.kind === 'world'), p + ' の終わり ' + JSON.stringify(S.over));
}

// 8. はじめの2年の猶予：遊ぶ人が手を出さなければ、AI は新しく宣戦せず、都市も奪わない
//    （南宋と金、フランスとイングランドは史実どおり開戦した状態で始まる）
for (const p of ['kamakura', 'song', 'jin', 'france']) for (const seed of [1, 2, 3]) {
  const S = Sim.newGame(p, seed);
  const war0 = new Set(Sim.enemies(S, p));
  const nc0 = Sim.cityCount(S, p);
  let early = null;
  for (let t = 0; t < 8; t++) {
    Sim.endTurn(S);
    const nw = Sim.enemies(S, p).filter(g => !war0.has(g));
    if (!early && nw.length) early = S.turn + ':宣戦 ' + nw.join(',');
    if (!early && Sim.cityCount(S, p) < nc0) early = S.turn + ':都市を失った';
  }
  ok(!early, p + ' seed' + seed + ' はじめの8季に新しく攻められない ' + (early || ''));
}

// 9. 学者を招く：金で学問、1季に1回、招くたびに高くなる
{
  const S = Sim.newGame('song', 5);
  const F = S.fac.song; F.gold = 1000;
  const p0 = F.prog[F.focus] || 0;
  const c1 = Sim.canPatron(S, 'song');
  const r1 = Sim.patron(S, 'song');
  ok(r1.ok && F.gold === 1000 - c1.cost && F.prog[F.focus] === p0 + c1.gain, '学者を招くと金が減り学問が増える');
  ok(!Sim.patron(S, 'song').ok, '同じ季節に2度は招けない');
  Sim.endTurn(S);
  ok(Sim.canPatron(S, 'song').cost > c1.cost, '招くたびに高くなる');
  F.gold = 10;
  ok(!Sim.canPatron(S, 'song').ok, '金が足りなければ招けない');
}

// 10. 見通しの援軍：近くに相手の軍勢がいれば、駆けつけた場合の見通しが下がる
{
  const S = Sim.newGame('song', 7);
  Sim.diplo(S, 'song', 'jin', 'war');
  const a = S.armies.filter(x => x.f === 'song').sort((x, y) => Sim.armyStr(S, y) - Sim.armyStr(S, x))[0];
  const tgt = ci('kaifeng');
  const q1 = Sim.preview(S, 'song', [a], tgt);
  const q2 = Sim.previewReinf(S, 'song', [a], tgt, 3);
  ok(q2 && q2.ratio < q1.ratio, '援軍を含めた見通しは低くなる ' + (q2 ? q2.ratio.toFixed(2) + ' < ' + q1.ratio.toFixed(2) : 'なし'));
  ok(S.armies.every(x => x.at >= 0), '見通しのあと軍勢の位置はもとのまま');
}

// 11. 出発する軍勢には募兵を加えない（都市に新しい軍勢ができる）
{
  const S = Sim.newGame('song', 7);
  const a = S.armies.find(x => x.f === 'song');
  const home = a.at;
  const to = W.adj[home].map(l => l.to).find(b => S.cities[b].o === 'song');
  if (to !== undefined) {
    Sim.order(S, a.id, to);
    S.fac.song.gold = 2000;
    const r = Sim.recruit(S, 'song', home, 'infantry', 2);
    ok(r.ok && r.army !== a.id, '出発する軍勢とは別の軍勢になる');
  } else ok(true, '（隣の自分の都市がない）');
}

// 12. いま学んでいる文化をきわめたら、学ぶ文化が移って知らせが出る
{
  const S = Sim.newGame('song', 7);
  const F = S.fac.song;
  F.prog.han = D.TIERS[2] - 1;
  const evs = [];
  for (let t = 0; t < 2; t++) evs.push(...Sim.endTurn(S).ev);
  ok(F.focus !== 'han', '漢をきわめたあとは別の文化を学ぶ（' + F.focus + '）');
  ok(evs.some(e => e.k === 'learn' && e.mine), '学ぶ文化が移ったことを知らせる');
}

console.log('pass', pass, 'fail', fail);
process.exit(fail ? 1 : 0);
