// Phase 2A の機能テスト：無料の組み替え・取り消し・試し照射（実験室）・変更前後の比較
//   node beyond3/tools/workshop_test.js [でたらめ操作の回数=3000]
'use strict';
const LR = require('../js/sim.js');
const F = require('../js/flow.js');
const LAB = require('../js/lab.js');

const N = +process.argv[2] || 3000;
let pass = 0, fail = 0;
const ok = (name, cond, detail) => { if (cond) pass++; else { fail++; console.log('  NG ' + name + (detail ? ' ' + detail : '')); } };
const section = (t) => console.log('\n== ' + t);
const MK = s => s.split('').map(ch => LR.cell({ _: 'blank', F: 'flame', L: 'lens', U: 'up', D: 'down', P: 'prism', E: 'ember' }[ch]));
const parts = S => S.reels.map(r => r.strip.map(c => c.t + ':' + c.lv + ':' + (c.n || 0))).flat().sort().join(',');
const lens = S => S.reels.map(r => r.strip.length).join(',');
// 組み立てと資源だけ（テストが品ぞろえを書き換えるので、S.offers は比べない）
const build = S => JSON.stringify({ reels: S.reels.map(r => r.strip), coins: S.coins, src: S.src, maxTokens: S.maxTokens });
function prng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function shopWith(reels, coins, mode, night) {
  F.setRules(F.PHASE2A);
  const G = F.create({});
  G.S = LR.newGame(42, false);
  G.S.night = night || 3;
  F.beginNight(G);
  G.S.reels = reels.map(s => ({ strip: MK(s), pos: 0 }));
  G.S.coins = coins;
  F.resetReelState(G);
  if (mode === 'cargo') F.openCargo(G, 1, { over: false }); else F.openShop(G, mode || 'advance');
  return G;
}

// ---------------------------------------------------------------
section('A. 無料の組み替え');
{
  const G = shopWith(['FL_P_E__', 'L_F_UD__', '__LLF___'], 0);
  G.S.reels[0].strip[6].lv = 3; G.S.reels[0].strip[5].n = 7;          // 強化済みの炎（_）は素通しなので別のコマで
  G.S.reels[0].strip[0].lv = 3;                                       // 炎 +3
  G.S.reels[0].strip[5] = LR.cell('ember'); G.S.reels[0].strip[5].n = 7; // 育った種火 +7
  G.shop.entry = JSON.stringify(G.S);
  const p0 = parts(G.S), l0 = lens(G.S), c0 = G.S.coins;
  let r = F.cellAction(G, 0, 0); ok('コマを押すと選ばれる', r.r === 'pick' && G.shop.held.kind === 'move');
  r = F.cellAction(G, 0, 1); ok('同じリールの中で入れ替わる', r.r === 'moved' && G.S.reels[0].strip[1].t === 'flame' && G.S.reels[0].strip[0].t === 'lens');
  ok('強化の段階がそのまま（炎 +3）', G.S.reels[0].strip[1].lv === 3);
  F.cellAction(G, 0, 5); r = F.cellAction(G, 2, 0);
  ok('別のリールへ移せる（種火）', r.r === 'moved' && G.S.reels[2].strip[0].t === 'ember');
  ok('種火の数字がそのまま（+7）', G.S.reels[2].strip[0].n === 7);
  F.cellAction(G, 1, 2); r = F.cellAction(G, 1, 7);
  ok('素通しガラスとの入れ替え', r.r === 'moved' && G.S.reels[1].strip[7].t === 'flame' && G.S.reels[1].strip[2].t === 'blank');
  ok('貨幣 0 でも組み替えられ、貨幣は減らない', G.S.coins === 0 && c0 === 0);
  ok('部品の数・強化・種火の数字が変わらない', parts(G.S) === p0);
  ok('リールの長さが変わらない', lens(G.S) === l0);
  F.cellAction(G, 1, 1); r = F.cellAction(G, 1, 1);
  ok('同じコマをもう一度押すとやめる', r.r === 'move-cancel' && !G.shop.held);
  // 有料の操作は従来どおり
  G.S.coins = 50;
  const offerK = G.S.offers.findIndex(o => o.t === 'flame' || o.t === 'lens' || o.t === 'up' || o.t === 'down');
  if (offerK >= 0) {
    const o = G.S.offers[offerK], price = LR.PRICE[o.t];
    F.selectOffer(G, offerK);
    const bi = G.S.reels[1].strip.findIndex(c => c.t === 'blank');
    r = F.cellAction(G, 1, bi);
    ok('部品の購入は現行価格（' + o.t + ' ' + price + '貨）', r.r === 'placed' && G.S.coins === 50 - price);
  }
  G.S.coins = 50;
  G.S.offers = [{ t: 'lens', sold: false }];
  F.selectOffer(G, 0);
  const li = G.S.reels[2].strip.findIndex(c => c.t === 'lens' && c.lv < 3);
  r = F.cellAction(G, 2, li);
  ok('重ね強化は現行価格（レンズ 6 貨）', r.r === 'upgraded' && G.S.coins === 44);
  F.selectTool(G, 'remove'); r = F.cellAction(G, 1, 3);
  ok('コマを外すのは現行価格（4 貨）', r.r === 'removed' && G.S.coins === 40 && G.S.reels[1].strip.length === 7);
  const wp = LR.wickPrice(G.S); F.buyWick(G);
  ok('灯芯は現行価格（' + wp + ' 貨）', G.S.coins === 40 - wp);
  const zp = LR.zenPrice(G.S), c1 = G.S.coins; F.buyZen(G);
  ok('ゼンマイ追加は現行価格（' + zp + ' 貨）', G.S.coins === c1 - zp);
  const rp = F.rerollPrice(G), c2 = G.S.coins; F.reroll(G);
  ok('品ぞろえ替えは現行価格（' + rp + ' 貨）', G.S.coins === c2 - rp);
  // 道具の「入れ替え」も無料
  const c3 = G.S.coins; F.selectTool(G, 'swap'); F.cellAction(G, 0, 0); r = F.cellAction(G, 2, 1);
  ok('道具の入れ替えも無料', r.r === 'swapped' && G.S.coins === c3);
}
{
  // 積み荷（夜の途中）では、全体の組み替えはできない
  const G = shopWith(['FL_P_E__', 'L_F_UD__', '__LLF___'], 5, 'cargo');
  const before = JSON.stringify(G.S);
  const r = F.cellAction(G, 0, 0);
  ok('積み荷のときは、コマを押しても組み替えにならない', r.r === 'need-select' && !G.shop.held && JSON.stringify(G.S) === before);
  ok('積み荷のときは F.canMove が偽', !F.canMove(G));
}
{
  // Phase 1 の決まりでは、入れ替えは 1 貨（比較用）
  F.setRules(F.PHASE1);
  const G = F.create({}); G.S = LR.newGame(1, false); F.beginNight(G); G.S.coins = 3; F.openShop(G, 'advance');
  F.selectTool(G, 'swap'); F.cellAction(G, 0, 0); const r = F.cellAction(G, 1, 1);
  ok('Phase 1 の決まりでは入れ替えに 1 貨（回帰テスト用）', r.r === 'swapped' && G.S.coins === 2);
  F.dropHeld(G);
  ok('Phase 1 の決まりでは、何も持たずに押しても選ばれない', F.cellAction(G, 0, 0).r === 'need-select');
  F.setRules(F.PHASE2A);
}

// ---------------------------------------------------------------
section('B. 取り消し・やり直し');
{
  const G = shopWith(['FL_P_E__', 'L_F_UD__', '__LLF___'], 30);
  const s0 = JSON.stringify(G.S);
  F.cellAction(G, 0, 0); F.cellAction(G, 1, 1);
  const s1 = JSON.stringify(G.S);
  F.cellAction(G, 2, 2); F.cellAction(G, 0, 6);
  const s2 = JSON.stringify(G.S);
  F.cellAction(G, 1, 4); F.cellAction(G, 2, 4);
  ok('三回入れ替えると履歴は 3', G.shop.hist.length === 3);
  F.undoMove(G); ok('一回取り消すと二回目のあとに戻る', JSON.stringify(G.S) === s2);
  F.undoMove(G); F.undoMove(G); ok('三回取り消すと工房に入ったときに戻る', JSON.stringify(G.S) === s0);
  ok('それ以上は取り消せない', F.undoMove(G).r === 'empty');
  F.redoMove(G); ok('やり直すと一回目のあとに戻る', JSON.stringify(G.S) === s1);
  F.cellAction(G, 1, 0); F.cellAction(G, 1, 7);
  ok('新しく入れ替えると、やり直しの履歴は消える', G.shop.redo.length === 0);
  // 有料の操作で履歴が区切られる
  G.S.offers = [{ t: 'flame', sold: false }, { t: 'lens', sold: false }];
  F.selectOffer(G, 0); const bi = G.S.reels[0].strip.findIndex(c => c.t === 'blank');
  F.cellAction(G, 0, bi);
  const afterBuy = JSON.stringify(G.S);
  ok('部品を買うと、取り消しの履歴が区切られる', G.shop.hist.length === 0 && F.undoMove(G).r === 'empty' && JSON.stringify(G.S) === afterBuy);
  F.cellAction(G, 0, bi); F.cellAction(G, 2, 7);
  F.selectTool(G, 'remove'); F.cellAction(G, 2, 0);
  ok('コマを外すと履歴が区切られる（外したあとのコマを指さない）', G.shop.hist.length === 0 && F.undoMove(G).r === 'empty');
  const coinsBeforeReset = G.S.coins;
  F.resetShop(G);
  ok('「最初からやり直す」で貨幣も含めて工房に入ったときに戻る', JSON.stringify(G.S) === G.shop.entry && G.S.coins === 30 && coinsBeforeReset < 30);
  ok('「最初からやり直す」で履歴も消える', G.shop.hist.length === 0 && G.shop.redo.length === 0);
}
{
  // でたらめな操作の列で、不変条件が崩れないこと
  const rnd = prng(7);
  let steps = 0, bad = 0;
  for (let game = 0; game < 30; game++) {
    const G = shopWith(['FL_P_E__', 'L_F_UD__', '__LLF___', 'E_L_P_FL'], 20 + Math.floor(rnd() * 40), 'advance', 4);
    G.S.reels[3].strip[0].n = 5;
    const entryCoins = G.S.coins;
    let expectParts = parts(G.S), checkpoint = build(G.S);
    for (let k = 0; k < N / 30; k++) {
      steps++;
      const roll = rnd();
      const c = Math.floor(rnd() * G.S.reels.length), i = Math.floor(rnd() * G.S.reels[c].strip.length);
      const coins0 = G.S.coins;
      if (roll < 0.45) {
        const r = F.cellAction(G, c, i);
        if (r.r === 'moved' && G.S.coins !== coins0) bad++;
      } else if (roll < 0.6) F.undoMove(G);
      else if (roll < 0.7) F.redoMove(G);
      else if (roll < 0.78) {
        F.dropHeld(G);
        G.S.offers = [{ t: ['flame', 'lens', 'up', 'prism', 'ember'][Math.floor(rnd() * 5)], sold: false }];
        let done = false;
        if (F.selectOffer(G, 0) === 'on') {
          let r = F.cellAction(G, c, i);
          if (r.r === 'confirm') r = F.cellAction(G, c, i);
          done = r.r === 'placed' || r.r === 'upgraded';
          F.dropHeld(G);
        }
        // 買えたときだけ、部品の集合と「全部取り消したときに戻る点」が変わる
        if (done) { expectParts = parts(G.S); checkpoint = build(G.S); }
      } else if (roll < 0.83) {
        F.dropHeld(G); F.selectTool(G, 'remove'); const r = F.cellAction(G, c, i); F.dropHeld(G);
        if (r.r === 'removed') { expectParts = parts(G.S); checkpoint = build(G.S); }
      } else if (roll < 0.86) {
        F.resetShop(G); expectParts = parts(G.S); checkpoint = build(G.S);
        if (G.S.coins !== entryCoins) bad++;
      } else {
        F.dropHeld(G);
      }
      // 不変：組み替え・取り消しでは部品の集合が変わらない、貨幣は工房に入ったときを超えない
      if (parts(G.S) !== expectParts) { bad++; break; }
      if (G.S.coins > entryCoins) { bad++; break; }
      // 履歴を全部取り消すと、最後の有料操作の直後に戻る
      if (rnd() < 0.02) {
        const save = JSON.stringify(G.S), h = G.shop.hist.slice(), rd = G.shop.redo.slice();
        while (F.undoMove(G).r !== 'empty');
        if (build(G.S) !== checkpoint) bad++;
        G.S = JSON.parse(save); G.shop.hist = h; G.shop.redo = rd;
      }
    }
  }
  ok('でたらめな ' + steps + ' 操作で、部品の複製・消失・貨幣の不正な増加・履歴の食い違いがない', bad === 0, 'bad=' + bad);
}

// ---------------------------------------------------------------
section('C. 試し照射（実験室）の分離');
{
  const G = shopWith(['FE_LP_EF', 'LE_LDL_F', '_FLLEUL_', 'L_LFLL_U'], 25, 'advance', 4);
  G.S.reels.forEach((r, c) => { r.pos = c * 3 + 1; });
  G.S.reels[0].strip[3].gull = true;
  const before = JSON.stringify(G), rs0 = G.S.rs;
  const lab = LAB.create(G.S, 99);
  let grew = 0, shots = 0;
  const rnd = prng(3);
  for (let k = 0; k < 400; k++) {
    const a = rnd();
    if (a < 0.3) LAB.spin(lab);
    else if (a < 0.55) LAB.nudge(lab, Math.floor(rnd() * 4), rnd() < 0.5 ? 1 : -1);
    else if (a < 0.65) LAB.toggleHold(lab, Math.floor(rnd() * 4));
    else { const sh = LAB.shine(lab); shots++; grew += sh.grew.length; }
    if (k === 200) LAB.sync(lab, G.S);
  }
  ok('試し照射を ' + shots + ' 回（種火が ' + grew + ' 回育った）しても、本番の状態（G 全体）が変わらない', JSON.stringify(G) === before);
  ok('本番の乱数（S.rs）が変わらない', G.S.rs === rs0);
  ok('実験の写しにはカモメがいない', lab.S.reels.every(r => r.strip.every(c => !c.gull)));
  ok('種火が育つのは写しだけ', grew > 0 && JSON.parse(before).S.reels[0].strip[1].n === G.S.reels[0].strip[1].n);
}
{
  // 試し照射の計算が、本番の同じ盤面の計算と一致する
  const rnd = prng(11);
  let same = 0, total = 0;
  for (let k = 0; k < 500; k++) {
    const G = shopWith(['FE_LP_EF', 'LE_LDL_F', '_FLLEUL_', 'L_LFLL_U'].map(s => s.split('').sort(() => rnd() - 0.5).join('')), 0, 'advance', 4);
    G.S.src = 1 + Math.floor(rnd() * 4);
    G.S.reels.forEach(r => { r.pos = Math.floor(rnd() * r.strip.length); });
    const lab = LAB.create(G.S, k);
    const a = LAB.preview(lab), b = LR.compute(LR.windowOf(G.S), G.S.src);
    total++; if (JSON.stringify(a) === JSON.stringify(b)) same++;
    // 光を放った結果も同じ（本番の fire と同じ光量）
    const G2 = JSON.parse(JSON.stringify(G.S)); G2.ships = []; G2.sched = [];
    const ev = LR.fire(G2, null);
    const shot = LAB.shine(lab);
    total++; if (JSON.stringify(shot.res.exits) === JSON.stringify(ev.res.exits) && JSON.stringify(G2.reels.map(r => r.strip)) === JSON.stringify(lab.S.reels.map(r => r.strip))) same++;
  }
  ok('試し照射の光量・光路・ゾロ目・種火の成長が、本番の計算と一致（' + same + '/' + total + '）', same === total);
}
{
  // 同じ本番入力に対して、試し照射の有無で結果が変わらない
  function play(withLab) {
    F.setRules(F.PHASE2A);
    const G = F.create({}); G.S = LR.newGame(2024, false); F.beginNight(G); F.dismissIntro(G);
    const rnd = prng(5);
    for (let turn = 0; turn < 400 && G.phase !== 'ending'; turn++) {
      if (G.phase === 'ready') { F.spin(G); F.stopped(G); F.nudge(G, 0, rnd() < 0.5 ? 1 : -1); const ev = F.fire(G); const adv = F.advance(G); F.afterAdvance(G, adv, ev); }
      else if (G.phase === 'dawn') F.dawnNext(G);
      else if (G.phase === 'fail') F.retry(G);
      else if (G.phase === 'shop') {
        if (withLab && G.shop.mode !== 'cargo') { const lab = LAB.create(G.S, turn); for (let k = 0; k < 30; k++) { LAB.spin(lab); LAB.nudge(lab, 1, 1); LAB.shine(lab); } }
        if (G.shop.mode !== 'cargo') { F.cellAction(G, 0, 0); F.cellAction(G, 1, 2); }
        else { F.selectOffer(G, 0); const r = F.cellAction(G, 0, 1); if (r.r === 'confirm') F.cellAction(G, 0, 1); if (G.shop.busy) { F.cargoDone(G); continue; } }
        const r = F.leaveShop(G); if (r.r === 'night') F.dismissIntro(G);
      } else if (G.phase === 'intro') F.dismissIntro(G);
    }
    return JSON.stringify(G.S);
  }
  ok('通しの進行で、試し照射をはさんでも最後の状態が同じ', play(false) === play(true));
}

// ---------------------------------------------------------------
section('D. 変更前後の比較');
function cmpCase(name, baseStrips, nowStrips, pos, src0, src1, check) {
  const G = shopWith(baseStrips, 0, 'advance', 4);
  G.S.src = src0;
  const lab = LAB.create(G.S, 1);
  LAB.setBase(lab, G.S, 'mark');
  G.S.reels = nowStrips.map(s => ({ strip: MK(s), pos: 0 }));
  G.S.src = src1;
  LAB.sync(lab, G.S);
  lab.S.reels.forEach((r, c) => { r.pos = pos[c] % r.strip.length; });
  const cmp = LAB.compare(lab);
  const res = check(cmp);
  ok(name + '：' + res.msg, res.ok);
  return cmp;
}
const ex = r => r.exits.join('/');
cmpCase('炎→レンズ と レンズ→炎', ['F____', 'L____', '_____'], ['L____', 'F____', '_____'], [0, 0, 0], 1, 1, c => ({ ok: ex(c.before) === '4/1/1' && ex(c.after) === '3/1/1' && c.exact, msg: '変更前 ' + ex(c.before) + ' → 変更後 ' + ex(c.after) }));
cmpCase('レンズの重ね強化', ['F____', 'L____', '_____'], ['F____', 'L____', '_____'], [0, 0, 0], 1, 1, c => ({ ok: c.same, msg: '同じ組み立てなら「同じ」と判定' }));
{
  const G = shopWith(['F____', 'L____', '_____'], 0, 'advance', 4);
  const lab = LAB.create(G.S, 1); LAB.setBase(lab, G.S, 'mark');
  G.S.reels[1].strip[0].lv = 2; LAB.sync(lab, G.S);
  const c = LAB.compare(lab);
  ok('レンズの重ね強化（×2→×3）：' + ex(c.before) + ' → ' + ex(c.after), ex(c.before) === '4/1/1' && ex(c.after) === '6/1/1' && !c.same);
}
cmpCase('鏡による集光', ['_____', '_____', '_____'], ['D____', 'L____', '_____'], [0, 4, 0], 1, 1, c => ({ ok: ex(c.before) === '1/1/1' && ex(c.after) === '0/4/1', msg: ex(c.before) + ' → ' + ex(c.after) + '（上の光を中へ集めてから ×2）' }));
cmpCase('プリズムによる分配', ['_____', 'F____', 'L____'], ['_P___', 'F____', 'L____'], [0, 0, 0], 1, 1, c => ({ ok: ex(c.before) === '4/1/1' && ex(c.after) === '6/1/2', msg: ex(c.before) + ' → ' + ex(c.after) + '（中段の光を上下にも分ける）' }));
cmpCase('プリズムを一コマずらす（総量は同じで配分が変わる）', ['_P___', '_LF__', '_____'], ['P____', '_LF__', '_____'], [0, 0, 0], 1, 1, c => ({ ok: ex(c.before) !== ex(c.after), msg: ex(c.before) + ' → ' + ex(c.after) }));
{
  const G = shopWith(['F____', 'E____', '_____'], 0, 'advance', 4);
  G.S.reels[1].strip[0].n = 2;
  const lab = LAB.create(G.S, 1);
  LAB.setBase(lab, G.S, 'mark');
  const pv = LAB.preview(lab);
  const em = LAB.emberInfo(LAB.window(lab), pv);
  ok('種火への入射光量：炎 +1 のあとの種火 +2 に入る光 2（育つ）', em.length === 1 && em[0].p === 2 && em[0].grow === true);
  LAB.shine(lab);
  ok('照射で写しの種火だけが +3 に育つ', lab.S.reels[1].strip[0].n === 3 && G.S.reels[1].strip[0].n === 2);
  const c = LAB.compare(lab);
  ok('育ったあとの比較には注記が付く', c && c.notes.some(n => n.kind === 'grown'));
}
cmpCase('ゾロ目の成立', ['FL___', '_L___', 'F____'], ['FL___', 'FL___', 'F____'], [0, 0, 0], 1, 1, c => ({ ok: c.after.zoro.length === 1 && c.after.zmul === 2 && c.before.zoro.length === 0, msg: '上の段が炎のゾロ目 ×' + c.after.zmul + '（変更前はなし）' }));
cmpCase('灯芯強化', ['F____', 'L____', '_____'], ['F____', 'L____', '_____'], [0, 0, 0], 1, 2, c => ({ ok: ex(c.before) === '4/1/1' && ex(c.after) === '6/2/2' && c.notes.some(n => n.kind === 'src'), msg: ex(c.before) + ' → ' + ex(c.after) + '（もとの光 1→2 の注記つき）' }));
cmpCase('コマ除去によるリール長の変更', ['F_______', 'L_______', '________'], ['F______', 'L_______', '________'], [6, 6, 6], 1, 1, c => ({ ok: !c.exact && c.notes.some(n => n.kind === 'length' && n.from === 8 && n.to === 7), msg: '長さ 8→7 で「完全に同じ条件ではない」と明示（exact=' + c.exact + '）' }));

console.log('\n確認 ' + (pass + fail) + ' 件、NG ' + fail + ' 件');
process.exit(fail ? 1 : 0);
