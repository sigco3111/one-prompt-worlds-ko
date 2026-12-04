// 代表的な光学回路の比較（盤面を決めて、変更案ごとに光の流れと救助の結果を比べる）
//   node circuits.js            → data/circuits/CIRCUITS.md と charts/circuit_*.svg を作る
// ① 部品の組み合わせ表：集光器の倍率（1.5・2・2.5・3）ごとに、決まった並びを通ったあとの三海路の光
// ② 回路の見本 8 つ：リールの帯と止まった位置・海の船を決め、
//      何もしない／ずらしだけの最善／回転も使った最善（どちらも窓に見えている情報だけの全探索、ゼンマイの範囲で）を、変更案ごとに比べる
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./engine3f.js');
const RS = require('./rules3f.js');
const B3 = require('./bots3f.js');
const BU = require('./builds.js');
const out = [];
const P = s => BU.parse(s);
const fmt = a => a.join(' ／ ');
const DIST = 6;

// ---------- ① 組み合わせ表 ----------
// 列ごとに「上・中・下」の部品を書く。入る光は三海路とも src
const SEQ = [
  { name: '集光器 → レンズ', cols: ['_ C _', '_ L3 _'] },
  { name: 'レンズ → 集光器', cols: ['_ L3 _', '_ C _'] },
  { name: 'レンズ 3 段 → 集光器', cols: ['L3 L3 L3', '_ C _'] },
  { name: '集光器 → プリズム', cols: ['_ C _', '_ P _'] },
  { name: 'プリズム → 集光器', cols: ['_ P _', '_ C _'] },
  { name: '集光器 → レンズ → プリズム', cols: ['_ C _', '_ L3 _', '_ P _'] },
  { name: '集光器 → プリズム → レンズ 3 段', cols: ['_ C _', '_ P _', 'L3 L3 L3'] },
  { name: '集光器 → 集光器（同じ段）', cols: ['_ C _', '_ C _'] },
  { name: '集光器 → 集光器（ちがう段）', cols: ['_ C _', 'C _ _'] },
  { name: '同じ列に集光器 2 つ（上と中）', cols: ['C C _'] },
  { name: '集光器 → プリズム → 集光器 → プリズム', cols: ['_ C _', '_ P _', '_ C _', '_ P _'] },
  { name: '鏡（下向き）→ 集光器', cols: ['D _ _', '_ C _'] },
  { name: '集光器 → 鏡（上向き）', cols: ['_ C _', '_ U _'] },
  { name: '種火 3 段（+9）→ 集光器', cols: ['E9 E9 E9', '_ C _'] },
  { name: '種火 3 段 → 集光器 → プリズム → レンズ 3 段', cols: ['E9 E9 E9', '_ C _', '_ P _', 'L3 L3 L3'] },
  { name: '集光器のゾロ目（中の段に 4 つ）', cols: ['_ C _', '_ C _', '_ C _', '_ C _'], zoroRow: true },
  { name: '（参考）レンズ ×4 のゾロ目（中の段に 4 つ）', cols: ['_ L3 _', '_ L3 _', '_ L3 _', '_ L3 _'] },
  { name: '（参考）プリズム 3 段 × 4 列（ゾロ目 3 列）', cols: ['P P P', 'P P P', 'P P P', 'P P P'] },
  { name: '（参考）プリズム 3 段 × 2 列 → レンズ 3 段 × 2 列', cols: ['P P P', 'P P P', 'L3 L3 L3', 'L3 L3 L3'] },
];
const MULS = [['1.5 倍（現行）', ''], ['2 倍', 'col20'], ['2.5 倍', 'col25'], ['3 倍', 'col30']];
out.push('# 代表的な光学回路の比較', '', '> `node circuits.js` が作る表です。数値は研究用エンジン（現行 v0.3 と同じ光の計算）によるもの。', '');
out.push('## 1. 部品の組み合わせ表（集光器の倍率ごと）', '', '三海路とも灯芯 7 の光が入ったとき、並びを通ったあとの光（上 ／ 中 ／ 下、かっこ内は合計）。ゾロ目が成立する並びはその倍率を含む。', '');
out.push('| 並び（左の列から） | ' + MULS.map(m => m[0]).join(' | ') + ' | 3 倍 ÷ 1.5 倍 |', '|---|' + MULS.map(() => '---:').join('|') + '|---:|');
for (const s of SEQ) {
  const win = s.cols.map(c => P(c));
  const res = MULS.map(m => E.compute(win, 7, RS.get3f(m[1]), 0));
  const tot = r => r.exits[0] + r.exits[1] + r.exits[2];
  out.push(`| ${s.name}${res[0].zoro.length ? '（ゾロ目 ' + res[0].zoro.length + ' 列）' : ''} | ` + res.map(r => `${fmt(r.exits)}（${tot(r)}）`).join(' | ') + ` | ${(tot(res[3]) / Math.max(1, tot(res[0]))).toFixed(1)} 倍 |`);
}
out.push('');

// ---------- ② 回路の見本 ----------
// reels：帯（先頭 3 コマが窓の上・中・下）。ships：[種類, 海路(0〜2), 必要光量, 灯台までの距離, 船団の隻数]
const CIRC = [
  { id: 'c1', title: 'レンズ中心の直線増幅', src: 7, tok: 3, note: '終盤のレンズ特化（制作者の最終構築に近い帯）。鏡も集光器も使わないので、変更案の影響を受けない。',
    reels: ['L3 E9 F3 L3 L3 P E9', 'L3 L3 P L3 E9 F3 L3', 'L3 P L3 L3 E9 P L3', 'L3 L3 E9 L2 P F3 L2'],
    ships: [['boat', 0, 510, 3], ['fog', 1, 355, 4], ['flot', 2, 155, 5, 8]], variants: [''] },
  { id: 'c2', title: '種火からレンズへの増幅', src: 7, tok: 3, note: '種火（+9）で光を足してから、レンズで掛ける。',
    reels: ['E9 E9 F3 E9 E9 P L2', 'E9 L3 L3 E9 P F3 L3', 'L3 L3 E9 L3 P P L3', 'L3 P L3 L3 P L2 E9'],
    ships: [['twin', 0, 1300, 5], ['fast', 2, 235, 2]], variants: [''] },
  { id: 'c3', title: '鏡で光を曲げてレンズへ送る', src: 5, tok: 3, note: '中盤。上の段の光を、下向きの鏡でレンズのある中の段へ落とす（足してから掛ける）。「鏡なし」は 1 本目の鏡を素通しガラスにした場合。',
    reels: ['D F3 E6 F2 L2 P F2 L2', '_ L2 F2 L2 E6 P F3 L', 'F2 L2 L2 P E6 F2 L2 P', '_ P _ L2 F2 E6 L P'],
    ships: [['fog', 1, 110, 4], ['boat', 2, 150, 3], ['boat', 0, 115, 5]], variants: ['', 'rotF', 'rot1'], alt: { label: '鏡なし（素通しガラス）', reels: ['_ F3 E6 F2 L2 P F2 L2', '_ L2 F2 L2 E6 P F3 L', 'F2 L2 L2 P E6 F2 L2 P', '_ P _ L2 F2 E6 L P'] } },
  { id: 'c4', title: '鏡を回転して必要な海路へ送る', src: 5, tok: 3, note: '中盤。下の海路に霧の船（一度に 110 の光が要る。あと 2 手で難破）、上の海路に小舟（20）。4 本目の上向きの鏡は、中の段の強い光を上の海路へ送ってしまう。鏡を 1 つ回すと、強い光が下の海路へ届く。',
    reels: ['F3 E6 F2 L2 P F2 L2 U', 'L2 L2 _ F3 E6 P D L', '_ L2 F2 P L2 E6 F2 D', '_ U L F2 L2 P E6 F'],
    ships: [['fog', 2, 110, 2], ['boat', 0, 20, 5]], variants: ['', 'rotF', 'rot1', 'rot2'] },
  { id: 'c5', title: '集光器で光を集めてレンズで増幅する', src: 5, tok: 3, note: '中盤。2 本目の集光器が三段の光を中の段へ集め、3・4 本目のレンズで掛ける。霧の船（一度に必要な光）と船団に強い。「集光器なし」は集光器を素通しガラスにした場合。',
    reels: ['F3 E6 F2 L2 P F2 L2 F', '_ C _ L2 E6 P F3 L', '_ L2 _ P E6 F2 L2 P', '_ L2 _ L2 F2 E6 L P'],
    ships: [['fog', 1, 300, 3], ['flot', 1, 55, 5, 5]], variants: ['', 'col20', 'col25', 'col30'], alt: { label: '集光器なし（素通しガラス）', reels: ['F3 E6 F2 L2 P F2 L2 F', '_ _ _ L2 E6 P F3 L', '_ L2 _ P E6 F2 L2 P', '_ L2 _ L2 F2 E6 L P'] } },
  { id: 'c5b', title: '集光器が裏目に出る場面（船が三海路に散らばる）', src: 5, tok: 3, note: 'c5 と同じ盤面で、船が三つの海路に 1 隻ずつ。集めた海路以外が暗くなり、上・下の船に光が届かない。',
    reels: ['F3 E6 F2 L2 P F2 L2 F', '_ C _ L2 E6 P F3 L', '_ L2 _ P E6 F2 L2 P', '_ L2 _ L2 F2 E6 L P'],
    ships: [['boat', 0, 8, 2], ['boat', 1, 150, 4], ['fast', 2, 7, 2]], variants: ['', 'col30'], alt: { label: '集光器なし（素通しガラス）', reels: ['F3 E6 F2 L2 P F2 L2 F', '_ _ _ L2 E6 P F3 L', '_ L2 _ P E6 F2 L2 P', '_ L2 _ L2 F2 E6 L P'] } },
  { id: 'c6', title: '集光器で光を集めてプリズムで分配する', src: 5, tok: 3, note: '中盤。集めて掛けた光を、プリズムで三海路へ写す。ひかり丸・双胴船のように複数の海路に光が要る船に効く。',
    reels: ['F3 E6 F2 L2 P F2 L2 F', '_ C _ L2 E6 P F3 L', '_ P _ L2 E6 F2 L2 P', 'L2 L2 _ L2 F2 E6 L P'],
    ships: [['liner', 0, 115, 6]], variants: ['', 'col20', 'col25', 'col30'], alt: { label: '集光器なし（素通しガラス）', reels: ['F3 E6 F2 L2 P F2 L2 F', '_ _ _ L2 E6 P F3 L', '_ P _ L2 E6 F2 L2 P', 'L2 L2 _ L2 F2 E6 L P'] } },
  { id: 'c7', title: 'プリズムで分配した光を再集光する', src: 5, tok: 3, note: '中盤。プリズムで増えた光（合計が約 3 倍）を、うしろの集光器で 1 本にまとめる。船団への一点集中。',
    reels: ['F3 E6 F2 L2 P F2 L2 F', '_ P _ L2 E6 P F3 L', '_ C _ L2 E6 F2 L2 P', '_ L2 _ L2 F2 E6 L P'],
    ships: [['flot', 1, 64, 4, 6], ['boat', 1, 230, 6]], variants: ['', 'col20', 'col25', 'col30'], alt: { label: '集光器なし（素通しガラス）', reels: ['F3 E6 F2 L2 P F2 L2 F', '_ P _ L2 E6 P F3 L', '_ _ _ L2 E6 F2 L2 P', '_ L2 _ L2 F2 E6 L P'] } },
  { id: 'c8a', title: '鏡・集光器・プリズムを組み合わせる（分配の場面）', src: 5, tok: 3, note: '中盤。2 本目・上の段の集光器が上と中の光を集め、3 本目の下向きの鏡がそれを中の段へ落とし、4 本目のプリズムが三海路へ写す。三つの海路に船が散らばっている場面では、このまま照らす。',
    reels: ['F3 E6 F2 L2 P F2 L2 F', 'C _ _ L2 E6 P F3 L', 'D _ L3 _ E6 F2 L2 F', 'L3 P _ L2 F2 E6 L P'],
    ships: [['boat', 0, 25, 3], ['boat', 1, 25, 4], ['fast', 2, 30, 2]], variants: ['', 'rotF', 'rot1', 'rotF+col20', 'col30', 'rot1+col30'] },
  { id: 'c8b', title: '鏡・集光器・プリズムを組み合わせる（集中の場面：鏡が切り替えスイッチになる）', src: 5, tok: 3, note: 'c8a と同じ盤面。上の海路に霧の船（一度に 100 の光が要る。あと 2 手で難破）、下の海路に小舟（25）。3 本目をずらすと下の段のレンズが外れて小舟を照らせなくなる。3 本目の鏡だけを回して上向きにすると、上の端なので光はまっすぐ通り、プリズムではなく 4 本目・上の段のレンズ（×4）を通って 1 本の強い光になる。',
    reels: ['F3 E6 F2 L2 P F2 L2 F', 'C _ _ L2 E6 P F3 L', 'D _ L3 _ E6 F2 L2 F', 'L3 P _ L2 F2 E6 L P'],
    ships: [['fog', 0, 100, 2], ['boat', 2, 25, 5]], variants: ['', 'rotF', 'rot1', 'rotF+col20', 'col30', 'rot1+col30'] },
];
function mkState(c, reels) {
  const S = { reels: reels.map(s => ({ strip: P(s), pos: 0 })), src: c.src, tokens: c.tok, maxTokens: c.tok, ships: [], guided: 0, guidedBoats: 0, coins: 0, stars: 0, bestShot: 0, zoros: 0 };
  let id = 1;
  for (const e of c.ships) {
    const sh = { id: id++, type: e[0], lane: e[1], dist: e[3] };
    if (e[0] === 'liner') { sh.lanes = [0, 1, 2]; sh.parts = [e[2], e[2], e[2]]; sh.max = e[2]; }
    else if (e[0] === 'twin') { sh.lanes = [e[1], e[1] + 1]; sh.parts = [0, 0, 0]; sh.parts[e[1]] = e[2]; sh.parts[e[1] + 1] = e[2]; sh.max = e[2]; }
    else if (e[0] === 'fog') sh.thr = e[2];
    else if (e[0] === 'flot') { sh.k = e[4]; sh.per = e[2]; sh.need = e[2] * e[4]; sh.max = sh.need; }
    else { sh.need = e[2]; sh.max = e[2]; }
    S.ships.push(sh);
  }
  return S;
}
const JA = { boat: '小舟', fast: '早舟', fog: '霧の船', cargo: '貨物船', liner: 'ひかり丸', twin: '双胴船', flot: '船団' };
const LANE = ['上', '中', '下'];
const shipStr = e => `${JA[e[0]]}${e[0] === 'flot' ? '（' + e[4] + ' 隻 × ' + e[2] + '）' : e[0] === 'twin' ? '（' + LANE[e[1]] + '・' + LANE[e[1] + 1] + ' 各 ' + e[2] + '）' : e[0] === 'liner' ? '（三海路 各 ' + e[2] + '）' : '（' + LANE[e[1]] + ' ' + e[2] + '）'}`;
const cellStr = c => c.t === 'blank' ? '·' : ({ flame: '炎+' + c.lv, lens: 'レンズ×' + (c.lv + 1), up: '鏡↑', down: '鏡↓', prism: 'プリズム', ember: '種火+' + c.n, col: '集光器' })[c.t];
// 1 つの操作の結果
function evalAct(c, reels, R, offs, flips) {
  const S = mkState(c, reels);
  const win = E.windowOf(S, offs), res = E.compute(win, S.src, R, flips), hit = E.hitLanes(S, res.exits, false);
  const after = res.cols.map((col, i) => i + 1 < res.cols.length ? res.cols[i + 1].inp : res.raw);
  const partial = [];
  for (const l of hit.lanes) for (const h of l.hits) { const sh = S.ships.find(x => x.id === h.id); if (h.boats) partial.push(`船団 ${h.boats} 隻`); else if (sh.lanes && h.take > 0 && hit.guided.indexOf(sh) < 0) partial.push(`${JA[sh.type]}の${LANE[hit.lanes.indexOf(l)]} ${h.take}/${h.before}`); }
  return { win: win, res: res, after: after, guided: hit.guided.map(x => JA[x.type]), partial: partial, used: hit.used, exits: res.exits, zoro: res.zoro.length, zmul: res.zmul };
}
const tokOf = (R, b) => b.nudge + E.flipCost(R, b.flipN);
function actStr(b) {
  const p = [];
  b.offs.forEach((o, c) => { if (o) p.push(`${c + 1} 本目を${o < 0 ? '上' : '下'}へ ${Math.abs(o)}`); });
  if (b.flips) for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) if (b.flips & E.bit(c, r)) p.push(`${c + 1} 本目・${LANE[r]}の鏡を回す`);
  return p.join('、') || '何もしない';
}
const SVGS = [];
out.push('## 2. 回路の見本', '', '「ずらしだけの最善」「回転も使った最善」は、窓に見えている情報だけを使った全探索（各リール −2〜+2、回転は 2 個まで、ゼンマイの範囲）の結果。価値の見積もりはボットと同じ式（導ける船・難破しそうな船・届く光・ゼンマイ 1 つ＝4 点）。', '');
for (const c of CIRC) {
  out.push(`### ${c.id}：${c.title}`, '', c.note, '', `- 灯芯 ${c.src}、ゼンマイ ${c.tok}。海の船：${c.ships.map(shipStr).join('、')}（距離 ${c.ships.map(e => e[3]).join('・')}）`, `- 帯（先頭 3 コマが窓の上・中・下）：${c.reels.map((s, i) => `${i + 1} 本目 \`${s}\``).join('、')}`, '');
  const S0 = mkState(c, c.reels), w0 = E.windowOf(S0);
  out.push('| 段 | 1 本目 | 2 本目 | 3 本目 | 4 本目 |', '|---|---|---|---|---|');
  for (let r = 0; r < 3; r++) out.push(`| ${LANE[r]} | ` + w0.map(col => cellStr(col[r])).join(' | ') + ' |');
  out.push('', '| 条件 | 操作 | ゼンマイ | 1 本目のあと | 2 本目のあと | 3 本目のあと | 海路への光（上 ／ 中 ／ 下） | 合計 | ゾロ目 | 導ける船 | 船に届く光 |', '|---|---|---:|---|---|---|---|---:|---|---|---:|');
  const push = (label, R, b, reels) => {
    const e = evalAct(c, reels || c.reels, R, b.offs, b.flips);
    out.push(`| ${label} | ${actStr(b)} | ${tokOf(R, b)} | ${fmt(e.after[0])} | ${fmt(e.after[1])} | ${fmt(e.after[2])} | **${fmt(e.exits)}** | ${e.exits[0] + e.exits[1] + e.exits[2]} | ${e.zoro ? e.zoro + ' 列 ×' + e.zmul : '—'} | ${e.guided.join('・') || 'なし'}${e.partial.length ? '（' + e.partial.join('、') + '）' : ''} | ${e.used} |`);
    return e;
  };
  const zero = { offs: [0, 0, 0, 0], flips: 0, nudge: 0, flipN: 0 };
  if (c.alt) push(c.alt.label, RS.get3f(''), zero, c.alt.reels);
  const seen = {};
  for (const v of c.variants) {
    const R = RS.get3f(v), name = v === '' ? '現行' : v.split('+').map(x => ({ rotF: '回転（1 個めは無料）', rot1: '回転（ゼンマイ 1）', rot2: '回転（ゼンマイ 2）', col20: '集光器 2 倍', col25: '集光器 2.5 倍', col30: '集光器 3 倍' })[x]).join('＋');
    const e0 = push(`${name}：何もしない`, R, zero);
    const S = mkState(c, c.reels);
    const b = B3.search(S, R, S.tokens, 0, 2, { maxFlips: 2 });
    const nf = b.noFlip;
    if (tokOf(R, nf) > 0) push(`${name}：ずらしだけの最善`, R, nf);
    if (b.flipN > 0) push(`${name}：回転も使った最善`, R, b);
    if (!seen.first) { seen.first = true; SVGS.push({ c: c, label: name + '・何もしない', e: e0, file: `circuit_${c.id}_a.svg` }); }
    const bb = b.flipN > 0 ? b : tokOf(R, nf) > 0 ? nf : zero;
    if (v === c.variants[c.variants.length - 1] && (c.variants.length > 1 || bb !== zero)) {
      seen.b = true;
      SVGS.push({ c: c, label: `${name}・${bb === zero ? '何もしない' : bb.flipN ? '回転も使った最善' : 'ずらしだけの最善'}`, e: evalAct(c, c.reels, R, bb.offs, bb.flips), file: `circuit_${c.id}_b.svg`, flips: bb.flips });
    }
  }
  out.push('', '図：`charts/circuit_' + c.id + '_a.svg`' + (seen.b ? '・`charts/circuit_' + c.id + '_b.svg`' : ''), '');
}

// ---------- 図（光路） ----------
function svgOf(d) {
  const c = d.c, e = d.e, W = 760, H = 330, x0 = 96, cw = 118, y0 = 74, rh = 72;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const p = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="'Hiragino Sans','Yu Gothic',sans-serif" font-size="13">`, `<rect width="${W}" height="${H}" fill="#0f1620"/>`,
    `<text x="16" y="26" fill="#f2e3b3" font-size="15">${esc(c.id + '：' + c.title)}</text>`, `<text x="16" y="46" fill="#9fb0c3" font-size="12">${esc(d.label)}（灯芯 ${c.src}）</text>`];
  const cy = r => y0 + r * rh + rh / 2, lw = v => v <= 0 ? 0 : Math.min(9, 1.2 + Math.log10(v + 1) * 2.2);
  const cols = e.res.cols;
  // 入る光
  for (let r = 0; r < 3; r++) { p.push(`<text x="20" y="${cy(r) + 4}" fill="#9fb0c3">${LANE[r]}</text>`, `<line x1="44" y1="${cy(r)}" x2="${x0}" y2="${cy(r)}" stroke="#e8c468" stroke-width="${lw(c.src)}" stroke-linecap="round" opacity="0.9"/>`, `<text x="52" y="${cy(r) - 8}" fill="#e8c468" font-size="11">${c.src}</text>`); }
  for (let k = 0; k < cols.length; k++) {
    const x = x0 + k * cw;
    for (const m of cols[k].merges) p.push(`<line x1="${x + 4}" y1="${cy(m.from)}" x2="${x + 22}" y2="${cy(m.to)}" stroke="#6fd3c1" stroke-width="${lw(m.p)}" stroke-linecap="round" opacity="0.85"/>`);
    for (let r = 0; r < 3; r++) {
      const cell = e.win[k][r], fl = d.flips && (d.flips & E.bit(k, r));
      p.push(`<rect x="${x + 22}" y="${cy(r) - 22}" width="74" height="44" rx="6" fill="${cell.t === 'blank' ? '#162231' : '#22344a'}" stroke="${fl ? '#ff9f6b' : e.res.zoro.indexOf(r) >= 0 ? '#f2e3b3' : '#3b5270'}" stroke-width="${fl || e.res.zoro.indexOf(r) >= 0 ? 2 : 1}"/>`);
      let label = cellStr(cell);
      if (fl) label = cell.t === 'up' ? '鏡↓（回転）' : '鏡↑（回転）';
      p.push(`<text x="${x + 59}" y="${cy(r) + 5}" fill="${cell.t === 'blank' ? '#55687f' : '#e6edf5'}" text-anchor="middle" font-size="${label.length > 6 ? 10.5 : 12.5}">${esc(label)}</text>`);
      const L = cols[k].links[r];
      for (const t of L.to) p.push(`<line x1="${x + 96}" y1="${cy(r)}" x2="${x + cw + (k + 1 < cols.length ? 4 : 0)}" y2="${cy(t)}" stroke="#e8c468" stroke-width="${lw(L.o)}" stroke-linecap="round" opacity="0.9"/>`);
    }
    const nxt = k + 1 < cols.length ? cols[k + 1].inp : e.res.raw;
    for (let r = 0; r < 3; r++) if (nxt[r] > 0) p.push(`<text x="${x + cw - 2}" y="${cy(r) - 26}" fill="#e8c468" font-size="11" text-anchor="middle">${nxt[r]}</text>`);
  }
  const xe = x0 + cols.length * cw + 8;
  for (let r = 0; r < 3; r++) {
    p.push(`<text x="${xe + 4}" y="${cy(r) + 5}" fill="#fff3c9" font-size="15" font-weight="bold">${e.exits[r]}</text>`);
    const here = c.ships.filter(s => s[0] === 'liner' || s[1] === r || (s[0] === 'twin' && s[1] + 1 === r));
    p.push(`<text x="${xe + 70}" y="${cy(r) + 5}" fill="#9fb0c3" font-size="11.5">${esc(here.map(s => JA[s[0]] + ' ' + (s[0] === 'flot' ? s[2] + '×' + s[4] : s[2])).join('、') || '（船なし）')}</text>`);
  }
  p.push(`<text x="16" y="${H - 34}" fill="#9fb0c3" font-size="12">海路への光：${esc(fmt(e.exits))}（合計 ${e.exits[0] + e.exits[1] + e.exits[2]}）${e.zoro ? '　ゾロ目 ' + e.zoro + ' 列 ×' + e.zmul : ''}</text>`,
    `<text x="16" y="${H - 14}" fill="#9fb0c3" font-size="12">導ける船：${esc(e.guided.join('・') || 'なし')}${e.partial.length ? '（' + esc(e.partial.join('、')) + '）' : ''}　船に届く光 ${e.used}</text>`, '</svg>');
  return p.join('\n');
}
const cdir = path.join(__dirname, 'charts');
fs.mkdirSync(cdir, { recursive: true });
for (const d of SVGS) fs.writeFileSync(path.join(cdir, d.file), svgOf(d) + '\n');
const ddir = path.join(__dirname, 'data', 'circuits');
fs.mkdirSync(ddir, { recursive: true });
fs.writeFileSync(path.join(ddir, 'CIRCUITS.md'), out.join('\n') + '\n');
console.log(`data/circuits/CIRCUITS.md（${out.length} 行）と charts/circuit_*.svg（${SVGS.length} 枚）`);
