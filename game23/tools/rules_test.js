// REALMFORGE I — TOWN ／ ルールの小さな確認（node で数秒）。
// 「置き場所で結果が変わる」「不足には理由がある」「詰みを避ける安全網」など、遊びの土台になる決まりが
// 意図どおり働いているかを、画面なしで確かめる。 使い方: node tools/rules_test.js
'use strict';
const RF = require('./load.js');
const Sim = RF.Sim, B = RF.B, N = RF.N;
const I = (x, y) => y * N + x;
let pass = 0, fail = 0;
const t = (name, ok, info) => { if (ok) pass++; else fail++; console.log((ok ? '  ok  ' : '  NG  ') + name + (info !== undefined ? '  → ' + info : '')); };
// ev（できごと）を集めながら進める
function run(S, sec, seen) {
  for (let i = 0; i < sec * 20; i++) { Sim.step(S, 0.05); if (seen) for (const e of S.ev) seen.push(e); S.ev.length = 0; }
}
const fresh = () => { Math.random = RF.rng(1); const S = Sim.newGame(7, 'test'); Sim.step(S, 0.05); S.ev.length = 0; return S; };
const rich = S => { for (const g of RF.GOOD_ORDER) S.stock[g] = Sim.cap(S); S.gold = 5000; };
// 道に面して置ける、いちばん「はかどる」場所（広場の輪の道の外側に、道を1本のばして使う）
function freeSpots(S, type) {
  const out = [], d = B[type];
  for (let y = 1; y < N - d.size - 1; y++) for (let x = 1; x < N - d.size - 1; x++) {
    let ok = true;
    for (let dy = 0; dy < d.size && ok; dy++) for (let dx = 0; dx < d.size && ok; dx++) { const i = I(x + dx, y + dy); if (S.bld[i] || S.road[i] || S.base[i] === 1 || S.feat[i] >= 2) ok = false; }
    if (ok) out.push([x, y]);
  }
  return out;
}

console.log('■ はじまり');
{
  const S = fresh();
  t('広場があり、集落（段階0）・目標1から始まる', !!S.center && S.tier === 0 && S.goal === 0, '人口 ' + S.pop + ' 木材 ' + S.stock.wood + ' 魚 ' + S.stock.fish + ' 金貨 ' + S.gold);
  t('蓄えの上限は倉庫なしで ' + RF.STORE_BASE, Sim.cap(S) === RF.STORE_BASE);
  for (let x = 31; x <= 34; x++) Sim.paint(S, 'road', x, 28);
  run(S, 1);
  t('道を4マスのばすと、最初の目標が進む', S.goal >= 1, '目標 ' + (S.goal + 1));
}

console.log('■ 置き場所で結果が変わる');
{
  const S = fresh();
  let best = null, worst = null;
  for (const [x, y] of freeSpots(S, 'woodcutter')) { const p = Sim.preview(S, 'woodcutter', x, y); if (!best || p.eff > best.eff) best = { x, y, eff: p.eff }; if (!worst || p.eff < worst.eff) worst = { x, y, eff: p.eff }; }
  t('きこり小屋の「はかどり」は場所で大きく違う', best.eff >= 0.9 && worst.eff <= 0.2, '最高 ' + Math.round(best.eff * 100) + '%（' + best.x + ',' + best.y + '）／最低 ' + Math.round(worst.eff * 100) + '%');
  // となりにもう1棟置くと、木を分け合うので見通しが下がる
  rich(S);
  const a = Sim.place(S, 'woodcutter', best.x, best.y, 0);
  let nb = null;
  for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { const c = Sim.canPlace(S, 'woodcutter', best.x + dx, best.y + dy); if (c.ok) { nb = [best.x + dx, best.y + dy]; break; } }
  if (nb) {
    const S2 = fresh(); const alone = Sim.preview(S2, 'woodcutter', nb[0], nb[1]).eff;
    Sim.recalc(S); const shared = Sim.preview(S, 'woodcutter', nb[0], nb[1]).eff;
    t('同じ森に2棟目を並べると、木を分け合って「はかどり」が下がる', shared < alone, Math.round(alone * 100) + '% → ' + Math.round(shared * 100) + '%');
  } else t('（となりに置ける場所がなく、分け合いの確認は省略）', true);
  t('置いた建物が返る', !!a && a.type === 'woodcutter');
}
{
  const S = fresh(); S.tier = 1;
  let wet = null, dry = null;
  for (const [x, y] of freeSpots(S, 'sawmill')) { const p = Sim.preview(S, 'sawmill', x, y); const w = p.combos.some(c => c.id === 'waterwheel'); if (w && !wet) wet = p; if (!w && !p.combos.length && !dry) dry = p; if (wet && dry) break; }
  t('水辺の製材所は相性「水車の製材所」で 150% になる', !!wet && Math.abs(wet.eff - 1.5) < 1e-6 && !!dry && Math.abs(dry.eff - 1) < 1e-6, wet && dry ? Math.round(wet.eff * 100) + '% ／ ふつうの場所 ' + Math.round(dry.eff * 100) + '%' : '場所が見つからない');
}
{
  // 道に面していない建物は働かない／面していれば働く
  const mk = withRoad => {
    const S = fresh();
    for (let x = 31; x <= 36; x++) Sim.paint(S, 'road', x, 28);
    for (const hx of [31, 32, 33]) Sim.place(S, 'house', hx, 27, 0);
    let best = null;
    // 道（y=28, x=31..36）の南側に面する場所と、道から離れた場所
    for (const [x, y] of freeSpots(S, 'woodcutter')) {
      const near = y === 29 && x >= 31 && x <= 35;
      if (near !== withRoad && !(withRoad === false && Math.abs(y - 28) > 4 && Math.abs(x - 28) > 6)) continue;
      const p = Sim.preview(S, 'woodcutter', x, y);
      if (p.eff > 0 && (!best || p.eff > best.eff)) best = { x, y, eff: p.eff };
    }
    const b = best && Sim.place(S, 'woodcutter', best.x, best.y, 0);
    const w0 = S.stock.wood;
    run(S, 120);
    return { S, b, made: S.stats.made.wood || 0, st: b ? Sim.statusText(S, b) : null, w0 };
  };
  const a = mk(true), c = mk(false);
  t('道に面したきこり小屋は木材をつくる', !!a.b && a.made > 0, '120秒で ' + a.made + '（はかどり ' + (a.b ? Math.round(a.b.effRes * 100) : '-') + '%）');
  t('道に面していないきこり小屋は働かず、理由が出る', !!c.b && c.made === 0 && c.st.k === 'bad', c.st ? c.st.s : '');
}

{
  // 自動プレイが使わない建物と相性（魚河岸・魔晶の共鳴・魔術師の塔）も、決まりどおり働くか
  const S = fresh(); S.tier = 3;
  for (let i = 0; i < 3; i++) { rich(S); }
  let hit = null;
  for (const [x, y] of freeSpots(S, 'fisher')) {
    const p = Sim.preview(S, 'fisher', x, y);
    if (p.eff < 0.8) continue;
    for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (!hit && Sim.canPlace(S, 'market', x + dx, y + dy).ok) hit = { x, y, mx: x + dx, my: y + dy, eff: p.eff };
    if (hit) break;
  }
  if (hit) { Sim.place(S, 'market', hit.mx, hit.my, 0); Sim.recalc(S); }
  const pf = hit ? Sim.preview(S, 'fisher', hit.x, hit.y) : null;
  t('市場の近くの漁師小屋は相性「魚河岸」で 30% はかどる', !!pf && pf.combos.some(c => c.id === 'fishmarket') && Math.abs(pf.eff - hit.eff * 1.3) < 1e-6, pf ? Math.round(hit.eff * 100) + '% → ' + Math.round(pf.eff * 100) + '%' : '場所が見つからない');
  let res = null, plain = null;
  for (const [x, y] of freeSpots(S, 'mage')) { const p = Sim.preview(S, 'mage', x, y); if (p.combos.some(c => c.id === 'resonance')) { if (!res) res = p; } else if (!plain) plain = p; if (res && plain) break; }
  t('魔晶のそばの魔術師の塔は相性「魔晶の共鳴」で力が遠くまで届く', !!res && !!plain && res.rad === plain.rad + 3, res && plain ? plain.rad + ' → ' + res.rad + ' マス' : '場所が見つからない');
  // 魔術師の塔のそばのきこり小屋は 25% はかどる
  let w = null;
  for (const [x, y] of freeSpots(S, 'woodcutter')) { const p = Sim.preview(S, 'woodcutter', x, y); if (p.eff >= 0.6 && p.eff <= 1.1 && Sim.canPlace(S, 'mage', x + 2, y).ok) { w = { x, y, eff: p.eff }; break; } }
  let after = null;
  if (w) { rich(S); const m = Sim.place(S, 'mage', w.x + 2, w.y, 0); m.built = 1; Sim.recalc(S); after = Sim.preview(S, 'woodcutter', w.x, w.y); }
  t('魔術師の塔のそばの建物は 25% はかどる', !!after && after.mage === true && after.eff > w.eff * 1.2, after ? Math.round(w.eff * 100) + '% → ' + Math.round(after.eff * 100) + '%（塔が木を切り開くぶんは差し引き）' : '場所が見つからない');
}

console.log('■ 不足と安全網');
{
  const S = fresh();
  S.stock.wood = 0;
  let mx = 0;
  for (let i = 0; i < 240; i++) { run(S, 1); mx = Math.max(mx, S.stock.wood); }
  t('木材が尽きても、落ち枝ひろいで少しずつ戻る（8まで）', S.stock.wood > 0 && mx <= 8, '240秒後 ' + S.stock.wood + '（最大 ' + mx + '）');
}
{
  // 製材所は、建設のための木材（15）を残して使う
  const S = fresh(); S.tier = 1;
  for (let x = 31; x <= 36; x++) Sim.paint(S, 'road', x, 28);
  for (const hx of [31, 32, 33]) Sim.place(S, 'house', hx, 27, 0);
  S.stock.stone = 10; S.stock.wood = 40;
  let b = null;
  for (const x of [31, 32, 33, 30]) if (!b && Sim.canPlace(S, 'sawmill', x, 29).ok) b = Sim.place(S, 'sawmill', x, 29, 0);
  run(S, 20);                       // 建つのを待つ（目標の贈り物もここで受け取っておく）
  S.stock.wood = 15; S.stock.fish = 60;
  const p0 = S.stats.made.plank || 0;
  run(S, 60);
  const st = b ? Sim.statusText(S, b) : null;
  // （切り替えた瞬間に挽いている最中の1回ぶんは仕上がる）
  t('木材が15のとき、製材所は手をつけずに待つ', !!b && (S.stats.made.plank || 0) - p0 <= B.sawmill.out.plank && S.stock.wood >= 15 && b.st === 'noin', (st ? st.s : '置けなかった') + '（木材 ' + S.stock.wood + '／この間の板材 +' + ((S.stats.made.plank || 0) - p0) + '）');
  S.stock.wood = 40;
  let mn = 99; for (let i = 0; i < 90; i++) { run(S, 1); mn = Math.min(mn, S.stock.wood); }
  t('木材が増えると挽きはじめ、15より減らさない', (S.stats.made.plank || 0) > p0 && mn >= 15, '板材 ' + (S.stats.made.plank || 0) + '／木材の最小 ' + mn);
}
{
  const S = fresh(); const seen = [];
  run(S, 600, seen);
  t('何もしないと食べものが尽き、知らせが出る', seen.some(e => e.t === 'warn'), '魚 ' + S.stock.fish + '／人口 ' + S.pop);
  t('何もしないと目標は進まない', S.goal === 0 && S.tier === 0);
}
{
  const S = fresh();
  const w0 = S.stock.wood;
  for (let x = 31; x <= 34; x++) Sim.paint(S, 'road', x, 28);
  const h = Sim.place(S, 'house', 31, 27, 0);
  const w1 = S.stock.wood;
  Sim.demolish(S, h);
  t('建ててすぐの取り壊しは、費用が全額戻る', w1 === w0 - B.house.cost.wood && S.stock.wood === w0, w0 + ' → ' + w1 + ' → ' + S.stock.wood);
}

console.log('■ 段階と目標');
{
  const S = fresh();
  t('はじめは建て替えられない（人口が足りない）', Sim.tierCheck(S).ok === false);
  S.pop = 12; S.stock.wood = 30;
  const ok = Sim.tierCheck(S).ok, did = Sim.upgradeCenter(S), seen = [];
  S.pop = 12; run(S, RF.TIERS[1].time + 2, seen);
  t('人口と費用がそろうと建て替えられ、村になる', ok && did && S.tier === 1 && seen.some(e => e.t === 'tier'));
}
{
  const S = fresh(); S.tier = 1; run(S, 2);
  let n0 = 0; for (const g of RF.GOALS) if (g.t === 0) n0++;
  t('段階が進むと、前の段階の目標はひとりでに済む（詰まり防止）', S.goal >= n0, '目標 ' + (S.goal + 1) + ' へ');
}
{
  const S = fresh();
  for (let x = 31; x <= 36; x++) Sim.paint(S, 'road', x, 28);
  S.stock.wood = 60;
  const st = Sim.place(S, 'store', 31, 29, 0);
  run(S, 60);
  t('倉庫を建てると蓄えの上限が増える', !!st && st.built >= 1 && Sim.cap(S) === RF.STORE_BASE + RF.STORE_ADD, '' + Sim.cap(S));
}
{
  // 王城：3段階を築くと完成（勝ち）
  const S = fresh(); S.tier = 3;
  for (let i = 0; i < 4; i++) { rich(S); const b = Sim.place(S, 'store', 31 + i * 2, 29, 0); }
  for (let x = 31; x <= 40; x++) Sim.paint(S, 'road', x, 28);
  for (const hx of [31, 32, 33, 34, 35, 36]) Sim.place(S, 'house', hx, 27, 0);
  rich(S); run(S, 40); rich(S);
  let spot = null;
  for (const [x, y] of freeSpots(S, 'castle')) if (Sim.canPlace(S, 'castle', x, y).ok) { spot = [x, y]; break; }
  const c = spot && Sim.place(S, 'castle', spot[0], spot[1], 0);
  const seen = [];
  for (let k = 0; k < 400 && !S.won; k++) { S.stock.fish = Math.max(S.stock.fish, 30); run(S, 1, seen); const cc = Sim.castleCheck(S); if (cc && !cc.b.upT) { rich(S); Sim.castleNext(S); } }
  t('王城を3段階まで築くと完成する', !!c && !!S.won && seen.some(e => e.t === 'win') && seen.filter(e => e.t === 'stage').length >= 2, c ? '段階 ' + c.lvl : '置けなかった');
}

console.log('■ 置く前の見通しが、置いたあとと合う');
{
  // 置く前に出る「はかどり」と、建てたあとの値が同じ（建物の下になる木は切られるので、数えない）
  const S0 = fresh();
  const spots = freeSpots(S0, 'woodcutter').map(([x, y]) => ({ x, y, p: Sim.preview(S0, 'woodcutter', x, y) })).filter(o => o.p.ok && o.p.eff > 0.3);
  spots.sort((u, v) => v.p.eff - u.p.eff);
  let n = 0, bad = 0, under = 0;
  for (let k = 0; k < spots.length && n < 40; k += Math.max(1, (spots.length / 40) | 0)) {
    const o = spots[k], S = fresh(); rich(S);
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) if (S.feat[I(o.x + dx, o.y + dy)] === 1) { under++; dx = dy = 9; }
    const b = Sim.place(S, 'woodcutter', o.x, o.y, 0); Sim.recalc(S);
    n++; if (!b || Math.abs(b.effRes - o.p.eff) > 1e-9) bad++;
  }
  t('きこり小屋：置く前の「はかどり」が、置いたあとの値と一致する', n >= 10 && bad === 0 && under > 0, n + ' か所（うち木の上 ' + under + ' か所）／ずれ ' + bad);
  // 2棟目を並べると、1棟目がどこまで下がるかを置く前に知らせる
  const best = spots[0], S = fresh(); rich(S);
  const a = Sim.place(S, 'woodcutter', best.x, best.y, 0); Sim.recalc(S);
  let hit = null;
  for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [3, 0], [-3, 0], [0, 3], [0, -3]]) {
    const pv = Sim.preview(S, 'woodcutter', best.x + dx, best.y + dy);
    if (pv.ok && pv.hurt.length) { hit = { x: best.x + dx, y: best.y + dy, pv }; break; }
  }
  if (hit) {
    const was = a.effRes, say = hit.pv.hurt.find(h => h.id === a.id);
    const b2 = Sim.place(S, 'woodcutter', hit.x, hit.y, 0); Sim.recalc(S);
    t('となりに2棟目を置く前に、1棟目の下がり幅が正しく知らされる', !!say && Math.abs(say.a - was) < 1e-9 && Math.abs(say.b - a.effRes) < 1e-9 && Math.abs(b2.effRes - hit.pv.eff) < 1e-9 && hit.pv.shared > 0,
      say ? Math.round(say.a * 100) + '% → ' + Math.round(say.b * 100) + '%（分け合う木 ' + hit.pv.shared + ' 本）' : 'なし');
  } else t('となりに2棟目を置く前に、1棟目の下がり幅が正しく知らされる', false, '置ける場所なし');
}
{
  const S = fresh(); S.tier = 1; rich(S);
  for (let x = 31; x <= 36; x++) Sim.paint(S, 'road', x, 28);
  const again = Sim.canPaint(S, 'road', 33, 28);
  t('もう道のあるマスは「置けない」ではなく「もう道」と返る', !again.ok && again.same === true && !again.why);
  let f = null;
  for (const [x, y] of freeSpots(S, 'farm')) if (y === 29 && x >= 31 && x <= 35 && Sim.canPlace(S, 'farm', x, y).ok) { f = Sim.place(S, 'farm', x, y, 0); break; }
  if (f) {
    const near = Sim.fieldInfo(S, f.x + 2, f.y + 2), far = Sim.fieldInfo(S, f.x + 9, f.y + 9);
    t('畑：農場の輪の中かどうかを、なぞる前に見分けられる', near.near && near.room && !far.near, '近く ' + JSON.stringify(near) + '／遠く ' + JSON.stringify(far));
  } else t('畑：農場の輪の中かどうかを、なぞる前に見分けられる', false, '農場を置けなかった');
}
{
  // 資源の説明に出す「直近の1分」の出入りが、実際の数と合う
  const S = fresh();
  for (let x = 31; x <= 36; x++) Sim.paint(S, 'road', x, 28);
  for (const hx of [31, 32, 33]) Sim.place(S, 'house', hx, 27, 0);
  let best = null;
  for (const [x, y] of freeSpots(S, 'woodcutter')) { if (!(y === 29 && x >= 31 && x <= 35)) continue; const p = Sim.preview(S, 'woodcutter', x, y); if (p.eff > 0 && (!best || p.eff > best.eff)) best = { x, y, eff: p.eff }; }
  const b = best && Sim.place(S, 'woodcutter', best.x, best.y, 0);
  run(S, 150); S.stock.fish = 30;
  const m0 = S.stats.made.wood || 0, f0 = S.stock.fish;
  Sim.place(S, 'house', 34, 27, 0);
  run(S, 60);
  const f = Sim.flow(S, 'wood'), ff = Sim.flow(S, 'fish'), real = (S.stats.made.wood || 0) - m0, ate = f0 - S.stock.fish;
  t('資源の説明：直近の1分につくった木材の数が、実際と合う', !!b && f.sec >= 55 && f.sec <= 70 && real > 0 && Math.abs(f.made - real) <= 2 && f.makers[B.woodcutter.name] === 1, '表示 ' + f.made + '／実際 ' + real + '（' + Math.round(f.sec) + '秒ぶん）');
  t('資源の説明：建てるのに払った木材と、食べた魚が数えられる', f.built === B.house.cost.wood && ate > 0 && Math.abs(ff.used - ate) <= 1, '家に木材 ' + f.built + '／魚 ' + ff.used + '（実際 ' + ate + '）');
  // 材料を待っているつくり手は、理由つきで出る
  const S2 = fresh(); S2.tier = 1; rich(S2);
  for (let x = 31; x <= 36; x++) Sim.paint(S2, 'road', x, 28);
  for (const hx of [31, 32, 33]) Sim.place(S2, 'house', hx, 27, 0);
  let sm = null;
  for (const [x, y] of freeSpots(S2, 'sawmill')) if (y === 29 && x >= 31 && x <= 35 && Sim.canPlace(S2, 'sawmill', x, y).ok) { sm = Sim.place(S2, 'sawmill', x, y, 0); break; }
  run(S2, 40); S2.stock.wood = 3; S2.stock.plank = 0; run(S2, 30); S2.stock.wood = 3; S2.stock.plank = 0; run(S2, 3);
  const fp = Sim.flow(S2, 'plank');
  t('資源の説明：材料を待っている製材所が、理由つきで出る', !!sm && fp.stuck.length === 1 && fp.stuck[0].name === B.sawmill.name && fp.stuck[0].why.indexOf(RF.GOODS.wood.n) === 0, fp.stuck.length ? fp.stuck[0].name + 'が、' + fp.stuck[0].why : 'なし');
}

{
  // きこり小屋のそばの木の上に、ほかの建物（倉庫）を置くときも、下がり幅と理由（なくなる木の数）が合う
  const S0 = fresh();
  const spots = freeSpots(S0, 'woodcutter').map(([x, y]) => ({ x, y, p: Sim.preview(S0, 'woodcutter', x, y) })).filter(o => o.p.ok && o.p.eff > 0.6);
  spots.sort((u, v) => v.p.eff - u.p.eff);
  const best = spots[0], S = fresh(); rich(S);
  const a = Sim.place(S, 'woodcutter', best.x, best.y, 0); Sim.recalc(S);
  let hit = null;
  for (let dy = -3; dy <= 3 && !hit; dy++) for (let dx = -3; dx <= 3 && !hit; dx++) {
    const pv = Sim.preview(S, 'store', best.x + dx, best.y + dy);
    if (pv.ok && pv.hurt.length && pv.hurt[0].cut > 0) hit = { x: best.x + dx, y: best.y + dy, pv };
  }
  if (hit) {
    const u = hit.pv.hurt[0], was = a.effRes, n0 = a.resN;
    Sim.place(S, 'store', hit.x, hit.y, 0); Sim.recalc(S);
    t('木の上に倉庫を置く前に、となりのきこり小屋の下がり幅と、なくなる木の数が正しく知らされる', Math.abs(u.a - was) < 1e-9 && Math.abs(u.b - a.effRes) < 1e-9 && u.cut === n0 - a.resN && u.sh === 0,
      Math.round(u.a * 100) + '% → ' + Math.round(u.b * 100) + '%（なくなる木 ' + u.cut + ' 本／実際 ' + (n0 - a.resN) + ' 本）');
  } else t('木の上に倉庫を置く前に、となりのきこり小屋の下がり幅と、なくなる木の数が正しく知らされる', false, '置ける場所なし');
}
{
  // 道のつながっていない建物は、働き手を取らない
  const S = fresh(); rich(S);
  for (let x = 31; x <= 36; x++) Sim.paint(S, 'road', x, 28);
  for (const hx of [31, 32, 33, 34]) Sim.place(S, 'house', hx, 27, 0);
  run(S, 60);
  let lone = null;
  for (const [x, y] of freeSpots(S, 'woodcutter')) if (Math.abs(y - 28) > 6 && Math.abs(x - 28) > 8 && Sim.canPlace(S, 'woodcutter', x, y).ok && !Sim.preview(S, 'woodcutter', x, y).road) { lone = Sim.place(S, 'woodcutter', x, y, 0); break; }
  const idle0 = S.idle;
  run(S, 20);
  t('道のつながっていない建物は、働き手を取らない', !!lone && lone.built >= 1 && !lone.conn && lone.staff === 0 && S.pop >= 4 && S.idle === S.pop, '人口 ' + S.pop + '／手のあいている人 ' + S.idle + '／状態「' + (lone ? Sim.statusText(S, lone).s : '-') + '」');
}

console.log('■ 保存');
{
  const S = fresh();
  for (let x = 31; x <= 34; x++) Sim.paint(S, 'road', x, 28);
  Sim.place(S, 'house', 31, 27, 0); Sim.place(S, 'house', 32, 27, 0);
  run(S, 45);
  const o = JSON.parse(JSON.stringify(Sim.save(S))), S2 = Sim.load(o);
  const same = S2.tier === S.tier && S2.pop === S.pop && S2.goal === S.goal && S2.blds.length === S.blds.length && S2.stock.wood === S.stock.wood && Math.floor(S2.gold) === Math.floor(S.gold) && S2.name === S.name;
  let roads = 0, roads2 = 0; for (let i = 0; i < N * N; i++) { if (S.road[i]) roads++; if (S2.road[i]) roads2++; }
  run(S2, 30);
  t('保存して読み込むと、同じ街に戻り、そのまま進められる', same && roads === roads2 && S2.time > S.time, '建物 ' + S2.blds.length + '／道 ' + roads2 + '／人口 ' + S2.pop);
}

console.log('\n' + (fail ? 'NG ' + fail + ' 件' : 'すべて ok') + '（' + pass + ' / ' + (pass + fail) + '）');
process.exit(fail ? 1 : 0);
