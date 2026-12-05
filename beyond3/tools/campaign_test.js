// Phase 3 の決まりのテスト（集光器・双胴船・船団・同じ部品の上限・値上がり・強化の値段・灯芯の段・全 20 夜・保存の移行）
//   node beyond3/tools/campaign_test.js
'use strict';
const LR = require('../js/sim.js');
const F = require('../js/flow.js');
const C = require('../js/campaign.js');
let pass = 0, fail = 0;
const ok = (name, cond, detail) => { if (cond) pass++; else { fail++; console.log('  NG ' + name + (detail ? ' ' + detail : '')); } };
const section = t => console.log('\n== ' + t);
const cell = (t, lv, n) => { const c = LR.cell(t, lv); if (n) c.n = n; return c; };
// 窓（列×3 段）。ゾロ目にならないよう、素通しガラスの列を足して 3 列以上にする
const win3 = cols => cols.concat([['blank', 'blank', 'blank'], ['blank', 'blank', 'blank']]).map(col => col.map(t => typeof t === 'string' ? cell(t) : t));
const winZ = cols => cols.map(col => col.map(t => typeof t === 'string' ? cell(t) : t));

section('A. 集光器（上下の段の光を集めて RULES.colMul 倍。Phase 3F-2 から 2 倍）');
{
  ok('倍率は設定どおり 2（tools/ruleplan.js の上書き col20）', LR.RULES.colMul === 2 && C.RULES.colMul === 2, LR.RULES.colMul);
  // 1 列目の中段に集光器：上・中・下の光源 1 を集めて 3 → ×2 で 6
  let r = LR.compute(win3([['blank', 'col', 'blank']]), 1);
  ok('中段の集光器は三段ぶんを集めて 2 倍', JSON.stringify(r.exits) === JSON.stringify([0, 6, 0]), JSON.stringify(r.exits));
  ok('刻印は設定の倍率（×2）', r.cols[0].links[1].op === '×2', r.cols[0].links[1].op);
  ok('集めた記録（merges）が残る', r.cols[0].merges.length === 2);
  r = LR.compute(win3([['col', 'blank', 'blank']]), 2);
  ok('上の段の集光器は中段だけを集める', JSON.stringify(r.exits) === JSON.stringify([8, 0, 2]), JSON.stringify(r.exits));
  // 同じ列に二つ：上の段の集光器から順に集める
  r = LR.compute(win3([['col', 'blank', 'col']]), 2);
  ok('同じ列に二つあるときは上から順に集める', JSON.stringify(r.exits) === JSON.stringify([8, 0, 4]), JSON.stringify(r.exits));
  // レンズと組む：集めて 2 倍、そのあとレンズで 2 倍
  r = LR.compute(win3([['blank', 'col', 'blank'], ['blank', 'lens', 'blank']]), 2);
  ok('集光器→レンズ', r.exits[1] === 24, JSON.stringify(r.exits));
  // カモメのいる集光器は働かない
  const gc = cell('col'); gc.gull = true;
  r = LR.compute([[cell('blank'), gc, cell('blank')], [cell('blank'), cell('blank'), cell('blank')], [cell('blank'), cell('blank'), cell('blank')]], 3);
  ok('カモメのいる集光器は集めない（その段は止まる）', JSON.stringify(r.exits) === JSON.stringify([3, 0, 3]), JSON.stringify(r.exits));
  ok('値段は 8、強化はない', LR.PRICE.col === 8 && !LR.MAXLV.col);
  // 見こみ（F.preview）と結果（F.fire）が同じ。保存（v0.3 と同じ形式 v2）から読んだ集光器も、いまの倍率で働く
  const G = F.create({});
  F.newGame(G, 31, false); F.dismissIntro(G);
  const st = ts => ({ strip: ts.map(t => cell(t)), pos: 0 });
  G.S.reels = [st(['blank', 'col', 'blank', 'flame']), st(['col', 'lens', 'blank', 'blank']), st(['blank', 'blank', 'col', 'blank'])];
  G.S.src = 3; F.resetReelState(G); G.phase = 'aim';
  const pv = F.preview(G);
  const Gs = F.create({}); F.restore(Gs, F.serialize(G, 'aim'));
  const pv2 = F.preview(Gs), ev = F.fire(Gs);
  // 1 列目：中段に 9 → ×2 で 18。2 列目：上段の集光器が中段 18 を集めて ×2 で 36、中段のレンズは光なし。3 列目：下段の集光器が中段（0）を集める
  ok('集光器の見こみの光（[36, 0, 0]）', JSON.stringify(pv.res.exits) === JSON.stringify([36, 0, 0]), JSON.stringify(pv.res.exits));
  ok('保存から読んでも見こみは同じ', JSON.stringify(pv2.res.exits) === JSON.stringify(pv.res.exits));
  ok('見こみと照射の結果が同じ（集光器）', ev && JSON.stringify(ev.res.exits) === JSON.stringify(pv.res.exits), ev && JSON.stringify(ev.res.exits));
}

section('B. ゾロ目の倍率');
{
  let r = LR.compute(winZ([['flame', 'flame', 'flame'], ['flame', 'lens', 'lens'], ['flame', 'up', 'down']]), 1);
  ok('3 本で 1 列 ×2', r.zmul === 2 && r.zoro.length === 1);
  r = LR.compute(winZ([['flame', 'lens', 'flame'], ['flame', 'lens', 'lens'], ['flame', 'lens', 'down'], ['flame', 'lens', 'up']]), 1);
  ok('4 本で 2 列 ×9（掛け算）', r.zmul === 9 && r.zoro.length === 2, r.zmul);
}

section('C. 双胴船と船団');
{
  const S = LR.newGame(1, false);
  S.ships = [{ id: 1, type: 'twin', lane: 0, lanes: [0, 1], parts: [5, 7, 0], max: 7, dist: 3 }];
  let h = LR.hitLanes(S, [5, 3, 0], false);
  ok('片方の海路だけ満たしても帰らない', h.guided.length === 0);
  h = LR.hitLanes(S, [5, 7, 0], false);
  ok('両方の海路を満たすと帰る', h.guided.length === 1);
  let ev = LR.fire(Object.assign(S, { reels: S.reels.map(r => r) }), [0, 0, 0]);
  void ev;
  const S2 = LR.newGame(2, false);
  S2.ships = [{ id: 5, type: 'flot', lane: 1, k: 5, per: 10, need: 50, max: 50, dist: 4 }];
  h = LR.hitLanes(S2, [0, 25, 0], false);
  ok('船団：25 の光で 2 隻が帰る（途中の光は次へ持ち越す）', h.flotBoats === 2 && h.guided.length === 0, JSON.stringify(h.lanes[1].hits));
  // 実際に光を当てる（貨幣は全隻で 3、ゼンマイの回復は全隻が帰ったときに 1 隻と数える）
  S2.reels = [{ strip: [cell('lens', 3), cell('lens', 3), cell('lens', 3)], pos: 0 }, { strip: [cell('lens', 3), cell('lens', 3), cell('lens', 3)], pos: 0 }, { strip: [cell('flame', 3), cell('flame', 3), cell('flame', 3)], pos: 0 }];
  S2.src = 5;   // 5×4×4＋3＝83 の光が中の海路へ
  ev = LR.fire(S2, [0, 0, 0]);
  ok('一度に全隻：港へ帰した隻数 5、導いた船 1、貨幣 3', ev.boats === 5 && ev.guided.length === 1 && ev.coins === 3, JSON.stringify({ b: ev.boats, g: ev.guided.length, c: ev.coins }));
  ok('記録：S.guided は 1、S.guidedBoats は 5', S2.guided === 1 && S2.guidedBoats === 5);
  // 難破：残りの隻数に関係なく灯を 1 つ
  const S3 = LR.newGame(3, false);
  S3.ships = [{ id: 9, type: 'flot', lane: 2, k: 6, per: 10, need: 40, max: 60, dist: 1 }];
  const adv = LR.advance(S3);
  ok('船団が岩礁へ：灯は 1 つだけ減り、失った小舟は 4 隻', S3.hearts === 2 && adv.lostBoats === 4);
}

section('D. 同じ部品の上限・値上がり・強化の値段');
{
  const G = F.create({});
  F.newGame(G, 11, false);
  const S = G.S;
  S.coins = 999;
  S.reels[0].strip = ['lens', 'lens', 'lens', 'lens', 'blank', 'blank', 'blank', 'blank'].map(t => cell(t));
  S.reels[1].strip = ['blank', 'lens', 'blank', 'blank', 'blank', 'blank', 'blank', 'blank'].map(t => cell(t));
  S.offers = [{ t: 'lens', sold: false }, { t: 'lens', sold: false }, { t: 'flame', sold: false }, { t: 'prism', sold: false }];
  F.openShop(G, 'advance', true);
  ok('レンズを 5 つ持つと、新しいレンズは 6×(1+0.12×5)=9.6 → 10 貨', LR.price(S, 'lens') === 10, LR.price(S, 'lens'));
  ok('炎は持っていなければ基本の 3 貨', LR.price(S, 'flame') === 3);
  F.selectOffer(G, 0);
  let r = F.cellAction(G, 0, 4);
  ok('1 本目（レンズ 4 つ）の空きには置けない', r.r === 'deny-cap', JSON.stringify(r));
  ok('見こみは cap', F.cellPreview(G, 0, 5).r === 'cap');
  r = F.cellAction(G, 0, 0);
  ok('同じレンズへの重ね強化はできる（数は増えない）', r.r === 'upgraded' && r.price === 6, JSON.stringify(r));
  F.selectOffer(G, 1);
  r = F.cellAction(G, 0, 0);
  ok('Lv2 のレンズを Lv3 へ：6×2=12 貨', r.r === 'upgraded' && r.price === 12, JSON.stringify(r));
  // 無料の入れ替え：2 本目のレンズを 1 本目の空きへは移せない（5 つになる）
  r = F.cellAction(G, 1, 1); r = F.cellAction(G, 0, 4);
  ok('無料の入れ替えでも上限を超えられない', r.r === 'deny-cap' && r.t === 'lens', JSON.stringify(r));
  F.dropHeld(G);
  r = F.cellAction(G, 0, 2); r = F.cellAction(G, 1, 3);
  ok('減らす向きの入れ替えはできる', r.r === 'moved');
  ok('取り消し', F.undoMove(G).r === 'undone' && S.reels[0].strip[2].t === 'lens');
  // 上限の設定値を外すと置ける（設定値で管理）
  const keep = LR.RULES.capPerReel; LR.RULES.capPerReel = null;
  ok('capPerReel=null なら制限なし', LR.capOk(S, 0, 4, 'lens'));
  LR.RULES.capPerReel = keep;
  const own = LR.RULES.ownScale; LR.RULES.ownScale = 0;
  ok('ownScale=0 なら値上がりなし', LR.price(S, 'lens') === 6);
  LR.RULES.ownScale = own;
}

section('E. 古い保存で、同じ部品が 5 つ以上あるとき（取り上げない）');
{
  const G = F.create({});
  const old = LR.newGame(21, false); delete old.seed; delete old.st; delete old.guidedBoats; delete old.removes;
  old.night = 4; old.coins = 40;
  old.reels.push({ strip: LR.strip('_F___L__'), pos: 0 });   // 旧版は第 4 夜に 4 本目
  old.reels[0].strip = ['lens', 'lens', 'lens', 'lens', 'lens', 'lens', 'blank', 'blank'].map(t => cell(t));
  const v1 = JSON.stringify({ mode: 'night', s: JSON.stringify(old), shopMode: null });
  const r = F.restore(G, v1);
  ok('旧版の夜のはじめの保存を読める', r.mode === 'night' && r.migrated && G.S.night === 4);
  ok('レンズ 6 つのリールはそのまま', G.S.reels[0].strip.filter(c => c.t === 'lens').length === 6);
  ok('第 4 夜でも 4 本目のリールは取り上げない', G.S.reels.length === 4);
  ok('種と乱数の流れが作られる', G.S.seed === 21 && G.S.st && G.S.sched.length > 0);
  // 工房：そのリールへはレンズを足せないが、外へ移すことはできる
  G.S.offers = [{ t: 'lens', sold: false }, { t: 'flame', sold: false }, { t: 'up', sold: false }, { t: 'down', sold: false }];
  F.openShop(G, 'retry', true); G.S.coins = 99;
  F.selectOffer(G, 0);
  ok('上限を超えたリールへは足せない', F.cellAction(G, 0, 6).r === 'deny-cap');
  F.dropHeld(G);
  F.cellAction(G, 0, 0);
  ok('上限を超えたリールから外へは移せる', F.cellAction(G, 1, 0).r === 'moved' && G.S.reels[0].strip.filter(c => c.t === 'lens').length === 5);
  const v1s = JSON.stringify({ mode: 'shop', s: JSON.stringify(old), shopMode: 'advance' });
  const G2 = F.create({});
  ok('旧版の工房の保存を読める', F.restore(G2, v1s).mode === 'shop' && G2.shop.mode === 'advance' && G2.S.offers.length === 4);
}

section('F. 全 20 夜の設定');
{
  ok('20 夜・5 章', LR.NIGHTS.length === 20 && LR.CHAPTERS.length === 5);
  ok('第 1〜3 夜は現行の数値', JSON.stringify(LR.NIGHTS[0].ships) === JSON.stringify([[0, 'boat', 3], [1, 'boat', 3], [3, 'boat', 4], [4, 'boat', 4], [6, 'boat', 5], [6, 'boat', 5], [8, 'cargo', 8], [9, 'boat', 6]]));
  ok('第 4 夜は 3 本、第 5 夜から 4 本', LR.NIGHTS[3].reels === 3 && LR.NIGHTS[4].reels === 4 && LR.NIGHTS.every(d => d.reels <= 4));
  ok('第 4 夜の U は 13、第 8 夜は 40', LR.NIGHTS[3].U === 13 && LR.NIGHTS[7].U === 40);
  ok('ひかり丸は第 8 夜と第 20 夜', LR.NIGHTS.map((d, i) => d.ships.some(e => e[1] === 'liner') ? i + 1 : 0).filter(Boolean).join() === '8,20');
  const first = t => LR.NIGHTS.findIndex(d => d.ships.some(e => e[1] === t)) + 1;
  ok('双胴船は第 6 夜、船団は第 10 夜から', first('twin') === 6 && first('flot') === 10);
  ok('集光器は第 9 夜のあとの工房から', !LR.offerPool({ night: 8 }).includes('col') && LR.offerPool({ night: 9 }).includes('col'));
  ok('灯芯の上限 4・5・6・7（第 9・13・17 夜）', [1, 8, 9, 12, 13, 16, 17, 20].map(n => LR.wickCap(n)).join() === '4,4,5,5,6,6,7,7');
  ok('解放の一覧（第 17 夜は灯芯 7、第 11 夜はなし）', LR.unlocksOf(17).wick === 7 && LR.unlocksOf(11).parts.length === 0 && LR.unlocksOf(11).ships.length === 0);
  // 夜明けの工房は次の夜の上限、やり直しの工房はその夜の上限
  const G = F.create({}); F.newGame(G, 5, false); G.S.night = 8; G.S.src = 4; G.S.coins = 999;
  F.openShop(G, 'retry', true);
  ok('第 8 夜のやり直しでは灯芯 4 まで', F.buyWick(G) === 'disabled');
  F.openShop(G, 'advance', true);
  ok('第 8 夜の夜明けの工房では 5 まで', F.buyWick(G) === 'ok' && G.S.src === 5 && F.buyWick(G) === 'disabled');
  // 荒海は 1.5 倍
  const H = LR.newGame(9, true); H.night = 20; LR.startNight(H, 0);
  const liner = H.sched.concat(H.ships).find(e => e.type === 'liner');
  const base = LR.NIGHTS[19].ships.find(e => e[1] === 'liner')[2];
  ok('荒海は必要光量 1.5 倍（四捨五入）', liner.need === Math.round(base * 1.5), liner.need + ' / ' + base);
  ok('設定ファイルが recPlan と同じ（tools/gen_campaign.js --check）', require('child_process').spawnSync(process.execPath, [require('path').join(__dirname, 'gen_campaign.js'), '--check']).status === 0);
  void C;
}

section('G. 手番ごとの保存（引き直し・二重取りができない）');
{
  const saves = [];
  const G = F.create({ save: m => saves.push(F.serialize(G, m)) });
  F.newGame(G, 77, false); F.dismissIntro(G);
  F.spin(G);
  const pos = G.S.reels.map(r => r.pos).join();
  const G2 = F.create({}); F.restore(G2, saves[saves.length - 1]);
  ok('回したあとの保存から開くと、同じ止まり方', G2.phase === 'aim' && G2.S.reels.map(r => r.pos).join() === pos);
  F.stopped(G); const ev = F.fire(G);
  const G3 = F.create({}); const r3 = F.restore(G3, saves[saves.length - 1]);
  ok('光を放ったあとの保存から開くと、報酬は一度だけ（貨幣が同じ）', G3.S.coins === G.S.coins && G3.S.guided === G.S.guided && (r3.mode === 'advance' || r3.mode === 'cargo'));
  void ev;
  // 積み荷の品ぞろえは、開き直しても同じ
  const Gc = F.create({}); F.newGame(Gc, 5, false);
  const o1 = F.openCargo(Gc, 1).map(o => o.t).join();
  const Gd = F.create({}); F.restore(Gd, F.serialize(Gc, 'fired'));
  ok('積み荷の候補は開き直しても同じ', Gd.shop && Gd.shop.offers.map(o => o.t).join() === o1);
}

section('H. プレイテスト用の記録');
{
  const G = F.create({});
  F.newGame(G, 3, false); F.dismissIntro(G);
  for (let i = 0; i < 40 && G.phase !== 'dawn'; i++) {
    F.spin(G); F.stopped(G); const ev = F.fire(G);
    if (ev.cargo) { F.openCargo(G, ev.cargo); while (G.shop) { const r = F.leaveShop(G); if (r.r === 'cargo-done') break; } }
    const adv = F.advance(G); const r = F.afterAdvance(G, adv);
    if (r === 'fail') { F.retry(G); F.leaveShop(G); F.dismissIntro(G); }
  }
  const log = F.exportLog(G);
  ok('夜を越えると、夜ごとの記録が残る', log.nights.length === 1 && log.nights[0].night === 1 && log.nights[0].turns > 0 && log.nights[0].build && log.nights[0].tokens);
}

// ---------- Phase 3F（v0.4） ----------
section('I. 予報の「救える n 隻」（U1：舟を 1 隻ずつ数える。ルールは変えない）');
{
  const RU = LR.RULES;
  const flot = (id, lane, k, per, left) => ({ id: id, type: 'flot', lane: lane, k: k, per: per, need: left != null ? left : k * per, max: k * per, dist: 4 });
  const boat = (id, lane, need) => ({ id: id, type: 'boat', lane: lane, need: need, max: need, dist: 4 });
  // 照射の光を固定するため、この検査の間だけ LR.compute を差しかえる（LR.fire は LR.compute を呼ぶ）
  const fireWith = (S, exits) => {
    const keep = LR.compute;
    LR.compute = () => ({ exits: exits.slice(), raw: exits.slice(), cols: [], grow: [], shoo: [], zoro: [], zmul: 1 });
    try { return LR.fire(S, S.reels.map(() => 0)); } finally { LR.compute = keep; }
  };
  const cases = [
    { name: '1 船団（9 隻）の一部だけ（3 隻ぶん）', ships: () => [flot(1, 1, 9, 10)], exits: [0, 30, 0], guided: [], flotBoats: 3, save: 3, fk: { 1: 3 } },
    { name: '2 船団（9 隻）をすべて', ships: () => [flot(1, 1, 9, 10)], exits: [0, 90, 0], guided: ['flot'], flotBoats: 9, save: 9, fk: { 1: 9 } },
    { name: '3 通常の船 1 隻＋船団の一部（3 隻）', ships: () => [boat(1, 0, 5), flot(2, 1, 9, 10)], exits: [5, 30, 0], guided: ['boat'], flotBoats: 3, save: 4, fk: { 2: 3 } },
    { name: '4 通常の船 1 隻＋船団の全体（9 隻）', ships: () => [boat(1, 0, 5), flot(2, 1, 9, 10)], exits: [5, 90, 0], guided: ['boat', 'flot'], flotBoats: 9, save: 10, fk: { 2: 9 } },
    { name: '5 複数の船団（5 隻すべて＋9 隻のうち 2 隻）', ships: () => [flot(1, 0, 5, 10), flot(2, 2, 9, 10)], exits: [50, 0, 20], guided: ['flot'], flotBoats: 7, save: 7, fk: { 1: 5, 2: 2 } },
  ];
  for (const cs of cases) {
    const S = LR.newGame(31, false);
    S.ships = cs.ships(); S.tokens = 1; S.maxTokens = 5;
    const hit = LR.hitLanes(S, cs.exits, false);
    const types = hit.guided.map(s => s.type).sort().join();
    ok('U1 ' + cs.name + '：guided と flotBoats', types === cs.guided.slice().sort().join() && hit.flotBoats === cs.flotBoats, types + ' / ' + hit.flotBoats);
    ok('U1 ' + cs.name + '：予報は ' + cs.save + ' 隻', F.saveCount(hit) === cs.save, F.saveCount(hit));
    const fk = {};
    for (const ln of hit.lanes) for (const h of ln.hits) if (h.boats) fk[h.id] = (fk[h.id] || 0) + h.boats;
    ok('U1 ' + cs.name + '：船団の札の「k 隻帰る」＝ hits[].boats', JSON.stringify(fk) === JSON.stringify(cs.fk), JSON.stringify(fk));
    // 同じ手番を照射：boats は予報と同じ。貨・ゼンマイの回復・記録は v0.3 のルールのまま
    const g0 = S.guided, b0 = S.guidedBoats, c0 = S.coins, t0 = S.tokens;
    const ev = fireWith(S, cs.exits);
    const coins = hit.guided.reduce((a, s) => a + RU.coin[s.type], 0) + hit.flotBoats * RU.coin.flotBoat;
    const tok = Math.min(hit.guided.length >= 2 ? RU.tokens.multi : 0, S.maxTokens - t0);
    ok('U1 ' + cs.name + '：照射の boats が予報と同じ', ev.boats === cs.save, ev.boats);
    ok('U1 ' + cs.name + '：貨・ゼンマイの回復・S.guided・S.guidedBoats は変わらない', ev.coins === coins && S.coins === c0 + coins && ev.tokens === tok && S.guided === g0 + cs.guided.length && S.guidedBoats === b0 + cs.save,
      JSON.stringify({ coins: ev.coins, want: coins, tok: ev.tokens, wantTok: tok, guided: S.guided - g0, boats: S.guidedBoats - b0 }));
  }
}

section('J. やり直した挑戦の記録（U6）');
{
  const G = F.create({});
  F.newGame(G, 41, false); F.dismissIntro(G);
  // 1 回目の挑戦：届かない舟を置いて、わざと灯を失う
  G.S.hearts = 1; G.S.ships = [{ id: 900, type: 'boat', lane: 0, need: 9999, max: 9999, dist: 1 }]; G.S.sched = [];
  F.spin(G); F.stopped(G); F.nudge(G, 0, 1); F.fire(G);
  let adv = F.advance(G);
  ok('失敗する', F.afterAdvance(G, adv) === 'fail');
  const cur = F.exportLog(G).current;
  ok('越えていない夜の挑戦も書き出せる（current）', cur && cur.night === 1 && cur.attempt === 1 && cur.shots === 1);
  F.retry(G);
  const f0 = G.ext.acc.failed[0];
  ok('失敗した挑戦：v0.3 と同じ項目（turns・wrecks・gift）', f0.turns === 1 && f0.wrecks === 1 && f0.gift === LR.retryGift(0));
  ok('失敗した挑戦：挑戦の番号・照射・ゼンマイ・最大の光・組み立て', f0.attempt === 1 && f0.shots === 1 && f0.tokens && f0.tokens.nudges === 1 && f0.tokens.spent >= 1 && f0.bestShot >= 0 && f0.build && f0.build.reels === 3, JSON.stringify(f0));
  F.leaveShop(G); F.dismissIntro(G);
  for (let i = 0; i < 60 && G.phase !== 'dawn'; i++) {
    F.spin(G); F.stopped(G); const ev = F.fire(G);
    if (ev.cargo) { F.openCargo(G, ev.cargo); while (G.shop) { const r = F.leaveShop(G); if (r.r === 'cargo-done') break; } }
    adv = F.advance(G); const r = F.afterAdvance(G, adv);
    if (r === 'fail') { F.retry(G); F.leaveShop(G); F.dismissIntro(G); }
  }
  const n1 = F.exportLog(G).nights[0];
  ok('越えた夜の記録に、やり直した挑戦が挑戦ごとに残る', n1 && Array.isArray(n1.failed) && n1.failed.length === n1.attempts - 1 && n1.failed[0].attempt === 1, n1 && JSON.stringify({ a: n1.attempts, f: n1.failed.length }));
  ok('越えた挑戦の数字（turns）に、失敗した挑戦は混ざらない', n1.turnsFailed === n1.failed.reduce((a, f) => a + f.turns, 0) && n1.turns >= 1);
  // 古いセーブ（失敗の記録が 3 項目だけ）を読んでも、夜を閉じられる
  const G2 = F.create({}); F.newGame(G2, 43, false); F.dismissIntro(G2);
  G2.ext.acc.failed = [{ turns: 2, wrecks: 3, gift: 4 }];
  const G3 = F.create({}); F.restore(G3, F.serialize(G2, 'turn'));
  ok('古い形の失敗の記録を読める', G3.ext.acc.failed.length === 1 && G3.ext.acc.failed[0].attempt == null);
  F.openDawn(G3);
  const h3 = G3.ext.hist[0];
  ok('古い形の失敗の記録のまま夜を閉じられる', h3.turnsFailed === 2 && h3.wrecksFailed === 3 && h3.failed.length === 1);
  ok('保存の形式は 2 のまま', F.SAVE_V === 2 && JSON.parse(F.serialize(G3, 'dawn')).v === 2);
}

section('K. 鏡の回転（Phase 3F-2。research/phase3f/IMPROVEMENT_PLAN.md 5 節「回転の検査」1〜12）');
{
  const RU = LR.RULES;
  ok('回転の設定は 1 個めが無料・2 個めからゼンマイ 1（tools/ruleplan.js の上書き rotF）', RU.rot && RU.rot.free === 1 && RU.rot.cost === 1 && C.RULES.rot.free === 1, JSON.stringify(RU.rot));
  // 研究用エンジン（Phase 2B の計算そのもの＝v0.3・段階 2 と同じ計算、と Phase 3F の回転つきの計算）
  const PLAN = require('./ruleplan.js');
  const E = require(require('path').join(__dirname, '..', 'research', 'phase3f', 'engine3f.js'));
  const R = PLAN.rules(), R0 = require(PLAN.RULES3F).get3f('col20');
  let seed = 20261205;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x80000000; };
  const KINDS = ['flame', 'lens', 'up', 'down', 'prism', 'ember', 'col', 'blank', 'up', 'down'];
  const rndCell = () => { const t = KINDS[Math.floor(rnd() * KINDS.length)]; const c = { t: t, lv: (t === 'flame' || t === 'lens') ? 1 + Math.floor(rnd() * 3) : 1 }; if (t === 'ember') c.n = 1 + Math.floor(rnd() * 9); if (rnd() < 0.07) c.gull = true; return c; };
  const clone = w => JSON.parse(JSON.stringify(w));
  const sameRes = (a, b) => a.exits.join() === b.exits.join() && a.raw.join() === b.raw.join() && a.zoro.join() === b.zoro.join() && a.zmul === b.zmul &&
    JSON.stringify(a.grow) === JSON.stringify(b.grow) && JSON.stringify(a.shoo) === JSON.stringify(b.shoo);
  // 1・2・5：乱数の窓 10 万通りで、ゲーム本体（LR.compute）と研究用エンジン（E.compute）を突き合わせる
  let n = 0, bad1 = 0, bad2 = 0, bad5 = 0, badF = 0;
  for (let k = 0; k < 100000; k++) {
    const nc = rnd() < 0.3 ? 3 : 4, win = [];
    for (let c = 0; c < nc; c++) win.push([rndCell(), rndCell(), rndCell()]);
    const src = 1 + Math.floor(rnd() * 7);
    let flips = 0;
    for (let c = 0; c < nc; c++) for (let r = 0; r < 3; r++) if (rnd() < 0.35) flips |= 1 << (c * 3 + r);   // 鏡でない・カモメのコマのビットも混ぜる
    n++;
    // 1：回転なしは、引数を足す前の計算（Phase 2B の E.compute。engine_match で v0.3・段階 2 と一致を確かめている）と同じ
    const g0 = LR.compute(clone(win), src), g00 = LR.compute(clone(win), src, 0), e0 = E.base3f.compute(clone(win), src, R0);
    if (!sameRes(g0, e0) || !sameRes(g00, e0)) bad1++;
    // 回転つき：研究用の変更案 rotF+col20 の E.compute と同じ
    const g1 = LR.compute(clone(win), src, flips), e1 = E.compute(clone(win), src, R, flips);
    if (!sameRes(g1, e1)) bad2++;
    // 5：鏡でないコマ・カモメのコマのビットは無視される（回せるビットだけに絞っても同じ）
    let fl = 0; for (const b of LR.flippable(win)) if (flips & (1 << b)) fl |= 1 << b;
    if (!sameRes(LR.compute(clone(win), src, fl), g1)) bad5++;
    if (LR.flippable(win).join() !== E.flippable(win, R).join()) badF++;
  }
  ok('1 回転なしの光が、引数を足す前の計算と同じ（乱数の窓 ' + n + ' 通り）', bad1 === 0, bad1 + ' 件ちがう');
  ok('回転つきの光が、研究用エンジン（rotF+col20）と同じ（乱数の窓 ' + n + ' 通り）', bad2 === 0, bad2 + ' 件ちがう');
  ok('5 鏡でない・カモメのいるコマのビットは無視される', bad5 === 0, bad5 + ' 件ちがう');
  ok('回せる鏡の一覧が研究用エンジンと同じ', badF === 0, badF + ' 件ちがう');
  let fc = true; for (let k = 0; k <= 9; k++) if (LR.flipCost(k) !== E.flipCost(R, k)) fc = false;
  ok('回転のゼンマイ（0〜9 個）が研究用エンジンと同じ（0・0・1・2…）', fc && LR.flipCost(0) === 0 && LR.flipCost(1) === 0 && LR.flipCost(2) === 1 && LR.flipCost(3) === 2);

  // 2：上向きを回すと、下向きと同じ行き先（逆も同じ）。ゾロ目が出ない窓で比べる
  let r1 = LR.compute(win3([['blank', 'up', 'blank']]), 2, LR.flipBit(0, 1)), r2 = LR.compute(win3([['blank', 'down', 'blank']]), 2);
  ok('2 中段の上向きを回すと、下向きと同じ', r1.exits.join() === r2.exits.join() && r1.exits.join() === '2,0,4', r1.exits.join());
  r1 = LR.compute(win3([['blank', 'down', 'blank']]), 2, LR.flipBit(0, 1)); r2 = LR.compute(win3([['blank', 'up', 'blank']]), 2);
  ok('2 中段の下向きを回すと、上向きと同じ', r1.exits.join() === r2.exits.join() && r1.exits.join() === '4,0,2', r1.exits.join());
  ok('2 回した鏡の記録に flipped が付く', r1.cols[0].links[1].flipped === true && !r2.cols[0].links[1].flipped);
  // 3：端。上の段の上向き・下の段の下向きは素通し。回すと中の段へ曲げる
  r1 = LR.compute(win3([['up', 'blank', 'blank']]), 1);
  ok('3 上の段の上向きは素通し', r1.exits.join() === '1,1,1', r1.exits.join());
  r1 = LR.compute(win3([['up', 'blank', 'blank']]), 1, LR.flipBit(0, 0));
  ok('3 上の段の上向きを回すと、中の段へ曲げる', r1.exits.join() === '0,2,1', r1.exits.join());
  r1 = LR.compute(win3([['blank', 'blank', 'down']]), 1, LR.flipBit(0, 2));
  ok('3 下の段の下向きを回すと、中の段へ曲げる', r1.exits.join() === '1,2,0', r1.exits.join());
  r1 = LR.compute(win3([['down', 'blank', 'blank']]), 1, LR.flipBit(0, 0));
  ok('3 上の段の下向きを回すと素通し（働く鏡を、まっすぐ通す向きにもできる）', r1.exits.join() === '1,1,1', r1.exits.join());
  // 4：回してもゾロ目は変わらない（刻印の向きで数える）
  const z4 = winZ([['flame', 'up', 'lens'], ['flame', 'up', 'lens'], ['flame', 'up', 'prism'], ['flame', 'up', 'lens']]);
  const za = LR.compute(z4, 1), zb = LR.compute(z4, 1, LR.flipBit(2, 1));
  ok('4 上向きが 4 つ並んだ段の 1 つを回しても、ゾロ目のまま', za.zoro.join() === '0,1' && zb.zoro.join() === '0,1' && za.zmul === zb.zmul, za.zoro.join() + ' / ' + zb.zoro.join());
  const z5 = winZ([['flame', 'up', 'lens'], ['flame', 'up', 'lens'], ['flame', 'up', 'prism'], ['flame', 'down', 'lens']]);
  ok('4 上・上・上・下の下を回しても、ゾロ目にならない', LR.compute(z5, 1, LR.flipBit(3, 1)).zoro.join() === '0' && LR.compute(z5, 1).zoro.join() === '0');
  // 5：カモメのいる鏡は回せない
  const gm = cell('up'); gm.gull = true;
  ok('5 カモメのいる鏡は回せない（canFlip）', !LR.canFlip(gm) && LR.canFlip(cell('up')) && LR.canFlip(cell('down')) && !LR.canFlip(cell('lens')));

  // 6：LR.fire のゼンマイ。帯のデータは変わらない
  const reelOf = ts => ({ strip: ts.map(t => cell(t)), pos: 0 });
  const mkS = () => {
    const S = LR.newGame(51, false);
    S.reels = [reelOf(['up', 'down', 'up', 'blank', 'blank']), reelOf(['down', 'blank', 'up', 'blank', 'blank']), reelOf(['blank', 'blank', 'blank', 'blank', 'blank'])];
    S.ships = []; S.sched = []; S.tokens = 5; S.maxTokens = 5; S.src = 2;
    return S;
  };
  const strips = S => S.reels.map(r => r.strip.map(c => c.t).join()).join('|');
  for (const [name, offs, bits, want] of [
    ['1 個だけ回すと 0', [0, 0, 0], LR.flipBit(0, 0), 0],
    ['2 個で 1', [0, 0, 0], LR.flipBit(0, 0) | LR.flipBit(0, 1), 1],
    ['3 個で 2', [0, 0, 0], LR.flipBit(0, 0) | LR.flipBit(0, 1) | LR.flipBit(1, 0), 2],
    ['ずらし 1 ＋ 回転 1 は 1', [0, 0, 1], LR.flipBit(0, 0), 1],
    ['回せないコマのビット（素通しガラス・窓の外）は数えない', [0, 0, 0], LR.flipBit(2, 0) | LR.flipBit(0, 0) | (1 << 14), 0],
  ]) {
    const S = mkS(), st0 = strips(S), t0 = S.tokens;
    const ev = LR.fire(S, offs, bits);
    ok('6 ' + name, ev.cost === want && S.tokens === t0 - want + ev.tokens && ev.flipCost === LR.flipCost(ev.flipN), JSON.stringify({ cost: ev.cost, flipN: ev.flipN }));
    ok('6 ' + name + '：帯のデータは変わらない', strips(S) === st0);
  }

  // 7〜12：進行（flow.js）
  const mkG = (tokens) => {
    const G = F.create({});
    F.newGame(G, 61, false); F.dismissIntro(G);
    G.S.reels = [reelOf(['up', 'down', 'up', 'blank', 'flame']), reelOf(['down', 'lens', 'up', 'blank', 'blank']), reelOf(['blank', 'blank', 'blank', 'blank', 'blank']), reelOf(['flame', 'up', 'blank', 'blank', 'blank'])];
    G.S.ships = [{ id: 900, type: 'boat', lane: 1, need: 4, max: 4, dist: 3 }, { id: 901, type: 'boat', lane: 2, need: 3, max: 3, dist: 3 }]; G.S.sched = [];
    G.S.src = 2; G.S.tokens = tokens; G.S.maxTokens = 5; F.resetReelState(G); G.phase = 'aim';
    return G;
  };
  // 7：見こみと結果
  {
    const G = mkG(3);
    F.nudge(G, 1, 1); F.toggleFlip(G, 0, 0); F.toggleFlip(G, 0, 2); F.toggleFlip(G, 3, 1);
    const pv = F.preview(G), used = F.usedTokens(G), t0 = G.S.tokens, ev = F.fire(G);
    ok('7 見こみ（F.preview）と結果（F.fire）の光が同じ（ずらし＋回転 3 個）', ev && ev.res.exits.join() === pv.res.exits.join() && ev.flipN === 3, pv.res.exits.join() + ' / ' + (ev && ev.res.exits.join()));
    ok('7 予定のゼンマイ（ずらし 1 ＋ 回転 3 個で 3）どおりに払う', used === 3 && ev.cost === 3 && G.S.tokens === t0 - 3 + ev.tokens, used + ' / ' + ev.cost);
    ok('10 光を放ったあと G.flips は空（次の手番は元の向き）', G.flips.length === 0 && F.flipBits(G) === 0);
    ok('記録：回転 3 個・回した手番 1・無料 1・ゼンマイを使った回転 2・回転のゼンマイ 2・ずらし 1', G.ext.cur.flips === 3 && G.ext.cur.flipTurns === 1 && G.ext.cur.flipFree === 1 && G.ext.cur.flipPaid === 2 && G.ext.cur.flipTok === 2 && G.ext.cur.nudges === 1,
      JSON.stringify(G.ext.cur));
  }
  // 8：ずらしについていく。窓の外へ出たら取り消す
  {
    const G = mkG(3);
    ok('8 窓の下の段の鏡を回す', F.toggleFlip(G, 0, 2) === 'on' && G.flips.length === 1 && G.flips[0].i === 2);
    F.nudge(G, 0, 1);
    ok('8 窓の中でずれたときは、回したまま（部品についていく）', G.flips.length === 1 && F.flipBits(G) === LR.flipBit(0, 1), F.flipBits(G));
    F.nudge(G, 0, -1); F.nudge(G, 0, -1);
    ok('8 窓の外へ出すと予約が消える', G.flips.length === 0 && F.usedTokens(G) === 1);
    F.nudge(G, 0, 1);
    ok('8 窓の中へ戻しても、予約は戻らない（払わない）', G.flips.length === 0 && F.usedTokens(G) === 0);
    // ゼンマイ 1：回転 2 個（1 個ぶん払う）。ずらしで 1 個が外へ出るなら、そのずらしは受け付ける
    const G2 = mkG(1);
    F.toggleFlip(G2, 0, 2); F.toggleFlip(G2, 3, 1);
    ok('8 ゼンマイ 1 で 2 個回す（予定 1）', G2.flips.length === 2 && F.usedTokens(G2) === 1);
    ok('8 外へ出ない向きのずらしは、ゼンマイが足りない', F.nudgeCheck(G2, 0, 1) === 'deny-tokens');
    ok('8 回した鏡を外へ出すずらしは、払いが減るので受け付ける', F.nudge(G2, 0, -1) === 'ok' && G2.flips.length === 1 && F.usedTokens(G2) === 1);
  }
  // 9：ゼンマイの上限
  {
    const G = mkG(3);
    F.nudge(G, 2, 1); F.nudge(G, 2, 1);
    ok('9 ゼンマイ 3：ずらし 2 ＋ 回転 1 個め（無料）', F.toggleFlip(G, 0, 0) === 'on' && F.usedTokens(G) === 2);
    ok('9 ゼンマイ 3：回転 2 個め（ゼンマイ 1）まで受け付ける', F.toggleFlip(G, 0, 1) === 'on' && F.usedTokens(G) === 3);
    ok('9 ゼンマイ 3：回転 3 個めは断る', F.flipCheck(G, 0, 2) === 'deny-tokens' && F.toggleFlip(G, 0, 2) === 'deny-tokens' && G.flips.length === 2);
    ok('9 ゼンマイを超えるずらしも断る', F.nudgeCheck(G, 2, 1) === 'deny-tokens');
    ok('9 2 個回してから 1 個戻すと、予定のゼンマイが 1 減る', F.toggleFlip(G, 0, 1) === 'off' && F.usedTokens(G) === 2 && G.flips.length === 1);
    const G0 = mkG(0);
    ok('9 ゼンマイ 0 でも 1 個は回せる', F.toggleFlip(G0, 0, 0) === 'on' && F.usedTokens(G0) === 0);
    ok('9 ゼンマイ 0 で 2 個めは断る', F.toggleFlip(G0, 0, 1) === 'deny-tokens');
    const t0 = G0.S.tokens, ev = F.fire(G0);
    ok('9 ゼンマイ 0 で 1 個回して光を放つと、ゼンマイは減らない', ev.cost === 0 && ev.flipN === 1 && G0.S.tokens === t0 + ev.tokens && G0.S.tokens >= 0);
    const Gg = mkG(3); Gg.S.reels[0].strip[0].gull = true;
    ok('9 カモメのいる鏡は断る（deny-gull）・鏡でないコマは deny-kind', F.toggleFlip(Gg, 0, 0) === 'deny-gull' && F.toggleFlip(Gg, 2, 0) === 'deny-kind' && F.toggleFlip(Gg, 1, 1) === 'deny-kind' && Gg.flips.length === 0);
  }
  // 10：aim のときだけ
  {
    const G = mkG(3); G.phase = 'ready';
    ok('10 狙いの段階でなければ回せない', F.toggleFlip(G, 0, 0) === 'ignore' && G.flips.length === 0);
    const G2 = mkG(3); F.toggleFlip(G2, 0, 0); F.fire(G2); F.advance(G2);
    ok('10 照射のあと（次の手番の前）は回せない', G2.phase !== 'aim' && F.toggleFlip(G2, 0, 0) === 'ignore');
  }
  // 11：保存は予約を含まない（再開すると消えていて、ゼンマイは減っていない）
  {
    const saves = [];
    const G = F.create({ save: m => saves.push(F.serialize(G, m)) });
    F.newGame(G, 71, false); F.dismissIntro(G);
    G.S.reels[0] = reelOf(['up', 'down', 'up', 'blank', 'flame']); G.S.tokens = 3; F.resetReelState(G);
    F.spin(G); F.stopped(G);
    const last = saves[saves.length - 1];
    const k = G.S.reels.map((r, c) => [0, 1, 2].filter(row => LR.canFlip(LR.cellAt(r, row)))).findIndex(a => a.length);
    let rowK = -1; if (k >= 0) rowK = [0, 1, 2].find(row => LR.canFlip(LR.cellAt(G.S.reels[k], row)));
    const on = k >= 0 && F.toggleFlip(G, k, rowK) === 'on';
    const G2 = F.create({}); F.restore(G2, F.serialize(G, 'aim'));
    const G3 = F.create({}); F.restore(G3, last);
    ok('11 回した直後に保存して開き直すと、予約は消えている（保存の形式 2 のまま）', on && G2.flips.length === 0 && G3.flips.length === 0 && JSON.parse(F.serialize(G, 'aim')).v === 2 && !('flips' in JSON.parse(F.serialize(G, 'aim'))));
    ok('11 開き直してもゼンマイは減っていない・出目は同じ', G2.S.tokens === G.S.tokens && G3.S.tokens === G.S.tokens && G2.S.reels.map(r => r.pos).join() === G.S.reels.map(r => r.pos).join() && F.usedTokens(G2) === 0);
  }
  // 12：同じ操作をくり返すと、同じ結果（記録の再生 replay_check.js が回転を含めて一致することは、ブラウザの通しプレイで確かめる）
  {
    const run = () => {
      const G = F.create({});
      F.newGame(G, 81, false); F.dismissIntro(G);
      G.S.reels[0] = reelOf(['up', 'down', 'up', 'down', 'flame', 'lens']); G.S.reels[1] = reelOf(['down', 'up', 'lens', 'up', 'down']); F.resetReelState(G);
      const out = [];
      for (let t = 0; t < 30 && G.phase !== 'dawn'; t++) {
        if (G.phase !== 'ready') break;
        F.spin(G); F.stopped(G);
        for (let c = 0; c < G.S.reels.length; c++) for (let r = 0; r < 3; r++) if ((t + c + r) % 3 === 0) F.toggleFlip(G, c, r);
        if (t % 2) F.nudge(G, t % G.S.reels.length, 1);
        const ev = F.fire(G);
        out.push(ev.res.exits.join() + ':' + ev.cost + ':' + ev.flipN);
        if (ev.cargo) { F.openCargo(G, ev.cargo); while (G.shop) { const x = F.leaveShop(G); if (x.r === 'cargo-done') break; } }
        const r = F.afterAdvance(G, F.advance(G));
        if (r === 'fail') break;
      }
      return out.join('|') + '#' + F.serialize(G, 'turn');
    };
    const a = run(), b = run();
    ok('12 回転を含む同じ操作をくり返すと、照射も保存も同じ', a === b && a.indexOf(':') > 0);
  }
}

console.log(`\n確認 ${pass + fail} 件、NG ${fail} 件`);
process.exit(fail ? 1 : 0);
