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

section('A. 集光器（上下の段の光を集めて 1.5 倍）');
{
  // 1 列目の中段に集光器：上・中・下の光源 1 を集めて 3 → ×1.5 で 4（切り捨て）
  let r = LR.compute(win3([['blank', 'col', 'blank']]), 1);
  ok('中段の集光器は三段ぶんを集めて 1.5 倍（切り捨て）', JSON.stringify(r.exits) === JSON.stringify([0, 4, 0]), JSON.stringify(r.exits));
  ok('集めた記録（merges）が残る', r.cols[0].merges.length === 2);
  r = LR.compute(win3([['col', 'blank', 'blank']]), 2);
  ok('上の段の集光器は中段だけを集める', JSON.stringify(r.exits) === JSON.stringify([6, 0, 2]), JSON.stringify(r.exits));
  // 同じ列に二つ：上の段の集光器から順に集める
  r = LR.compute(win3([['col', 'blank', 'col']]), 2);
  ok('同じ列に二つあるときは上から順に集める', JSON.stringify(r.exits) === JSON.stringify([6, 0, 3]), JSON.stringify(r.exits));
  // レンズと組む：集めて 1.5 倍、そのあとレンズで 2 倍
  r = LR.compute(win3([['blank', 'col', 'blank'], ['blank', 'lens', 'blank']]), 2);
  ok('集光器→レンズ', r.exits[1] === 18, JSON.stringify(r.exits));
  // カモメのいる集光器は働かない
  const gc = cell('col'); gc.gull = true;
  r = LR.compute([[cell('blank'), gc, cell('blank')], [cell('blank'), cell('blank'), cell('blank')], [cell('blank'), cell('blank'), cell('blank')]], 3);
  ok('カモメのいる集光器は集めない（その段は止まる）', JSON.stringify(r.exits) === JSON.stringify([3, 0, 3]), JSON.stringify(r.exits));
  ok('値段は 8、強化はない', LR.PRICE.col === 8 && !LR.MAXLV.col);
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

console.log(`\n確認 ${pass + fail} 件、NG ${fail} 件`);
process.exit(fail ? 1 : 0);
