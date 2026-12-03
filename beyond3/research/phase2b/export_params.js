// 設計案ごとの設定値を書き出す（params/）。rulesets.js の内容を、夜ごとに評価した数値の形で残す
//   node export_params.js
// 出力：params/<名前>.json（夜ごとの船・必要光量・カモメ・リール本数・品ぞろえ、経済の数値）、params/PARAMS.md（一覧）
// どの数値も研究用の候補で、制作者の承認前。ゲーム本体には使われない。
'use strict';
const fs = require('fs'), path = require('path');
const RS = require('./rulesets.js');
const E = require('./engine.js');
const OUT = path.join(__dirname, 'params');
fs.mkdirSync(OUT, { recursive: true });

// 書き出す設計案（名前・ルールセット・較正・変更案・説明・状態）
const SETS = [
  { file: 'current5', rules: 'current5', label: '現行 5 夜（Phase 2A の決まり）', status: '基準（現行のゲームと同じ数値）' },
  { file: 'camp20A4@try1', rules: 'camp20A4', calib: 'try1', label: '全 20 夜の初案・4 本（現行の経済のまま）', status: '設計の途中（econ・zoro・mono の実験の土台）' },
  { file: 'camp20B5@try1', rules: 'camp20B5', calib: 'try1', label: '全 20 夜の初案・5 本（第 13 夜に 5 本目）', status: '設計の途中' },
  { file: 'recA4', rules: 'recA4', label: '推奨の経済・4 本（最終検証に使った設定）', status: '研究による推奨案の土台（未承認）。工房に集光器（集めるだけ）と蓄光石が並ぶ' },
  { file: 'recB5', rules: 'recB5', label: '推奨の経済・5 本（最終検証に使った設定）', status: '比較した候補（未承認）' },
  { file: 'recPlan', rules: 'recA4', variant: 'colOnly+col15+ease48', label: '推奨案 4 本（部品と第 4・8 夜の調整まで推奨どおり）', status: '研究による推奨案（未承認）。通しの検証は data/final_plan（jobs/next_recplan.json、2026-12-02）' },
];

const TYPES = ['boat', 'fast', 'fog', 'cargo', 'liner', 'twin', 'flot'];
const evalN = (v, n) => typeof v === 'function' ? v(n) : v;
function exportSet(s) {
  const R = RS.get(s.rules, s.variant || null);
  if (s.calib) { RS.applyNights(R, RS.loadU(s.calib)); R.id = R.id + '@' + s.calib; }
  const NN = R.nights.length;
  const coin = {}; for (const t of TYPES) coin[t] = E.coinOf(R, { type: t });
  coin.flotBoat = (R.coin && R.coin.flotBoat != null) ? R.coin.flotBoat : 1;
  const speed = {}; for (const t of TYPES) speed[t] = E.speed(R, t);
  const T = R.tokens || {};
  const up = {}; for (const p of ['flame', 'lens']) { up[p] = []; for (let lv = 1; lv <= 3; lv++) up[p].push(R.upPrice ? R.upPrice(R.price[p], lv) : R.price[p]); }
  const removeP = []; for (let k = 0; k < 4; k++) removeP.push(typeof R.remove.price === 'function' ? R.remove.price(k) : R.remove.price);
  const nights = R.nights.map((d, i) => {
    const n = i + 1;
    return { night: n, name: d.name, en: d.en, chapter: d.ch, role: d.role, sea: d.sea, unlock: RS.unlocksOf(R, n), reels: d.reels, U: d.U == null ? null : d.U,
      wickCap: evalN(R.wick.cap, n), maxlv: { flame: evalN(R.maxlv.flame, n), lens: evalN(R.maxlv.lens, n) },
      pool: R.pool ? R.pool(n) : null,
      ships: d.ships.map(e => ({ turn: e[0], type: e[1], need: e[2], k: e[3] && e[3].k ? e[3].k : undefined })),
      gulls: d.gulls.map(g => ({ turn: g[0], n: g[1] })) };
  });
  const out = {
    name: s.file, label: s.label, status: s.status, ruleset: s.rules, calib: s.calib || (R.calibId && R.calibId !== s.rules ? R.calibId : (/^rec/.test(s.rules) ? s.rules : null)), variant: s.variant || null,
    note: '研究用の候補。制作者の承認前。船の need は必要光量（荒海は hardMul 倍）。flot（船団）の need は 1 隻あたりで、k 隻が並ぶ。turn は現れる手番（海路は乱数）。',
    start: { reels: R.startReels, addReel: R.addReel, reelAt: R.reelAt || { 4: 4 }, src0: R.src0, tokens0: R.tokens0, coins0: R.coins0, hearts: 3, DIST: R.DIST },
    economy: {
      price: R.price, ownScale: R.ownScale || 0, capPerReel: R.capPerReel || null,
      upgradePrice: up, upgradeRule: R.upPrice ? String(R.upPrice) : '部品の値段と同じ',
      wickPrice: Array.from({ length: 7 }, (_, lv) => R.wick.price(lv)), zen: { cap: R.zen.cap, price: Array.from({ length: R.zen.cap }, (_, lv) => R.zen.price(lv)) },
      remove: { price: removeP, minCells: R.remove.min }, reroll: R.reroll, offerCount: R.offerCount || 4, coin: coin,
    },
    rules: {
      zoro: R.zoro, tokens: { multi: T.multi != null ? T.multi : 1, zoro: T.zoro != null ? T.zoro : 1, bonusCap: T.bonusCap != null ? T.bonusCap : null, windEvery: T.half != null ? T.half : 2 },
      maxHolds: R.maxHolds != null ? R.maxHolds : 'リールの本数 − 1', emberMax: R.emberMax, speed: speed,
      newParts: R.parts ? { col: R.parts.col || null, glow: R.parts.glow || null, wild: R.parts.wild || null, colMul: R.colMul || 1, glowRate: R.glowRate, glowResetNight: R.glowResetNight } : null,
      twinScale: R.twinScale || 1, hard: { mul: R.hardMul, hearts: R.hardHearts || 3, extraGull: R.hardGull || 0 },
    },
    nights: nights,
  };
  fs.writeFileSync(path.join(OUT, s.file + '.json'), JSON.stringify(out, null, 1) + '\n');
  return out;
}
const all = SETS.map(exportSet);

// 変更案の説明（rulesets.js の注釈から）
const src = fs.readFileSync(path.join(__dirname, 'rulesets.js'), 'utf8');
const vdesc = {};
for (const line of src.split(/\r?\n/)) { const m = line.match(/^\s+(\w+): R => \{(.*)\},?\s*(?:\/\/\s*(.*))?$/); if (m) vdesc[m[1]] = { code: m[2].trim(), note: (m[3] || '').trim() }; }
// どの実験で使ったか（各実験の nightly.csv の variant 列から。GitHub の中身だけで決まる）
const used = {};
for (const t of fs.existsSync(path.join(__dirname, "data")) ? fs.readdirSync(path.join(__dirname, "data")) : []) {
  const f = path.join(__dirname, "data", t, "nightly.csv");
  if (!fs.existsSync(f)) continue;
  const [head, ...rows] = fs.readFileSync(f, "utf8").trim().split(/\r?\n/);
  const iv = head.split(",").indexOf("variant");
  for (const r of rows) for (const v of (r.split(",")[iv] || "").split("+").filter(Boolean)) (used[v] = used[v] || new Set()).add(t);
}

const L = [];
L.push('# 設計案ごとの設定値（params/）', '');
L.push('> `node export_params.js` が `rulesets.js` から作る一覧です。**どの数値も研究用の候補で、制作者の承認前**です。', '> 夜ごとの船（現れる手番・種類・必要光量）・カモメ・品ぞろえは各 JSON の `nights` にあります。', '');
L.push('## 設計案', '', '| ファイル | 内容 | 状態 |', '|---|---|---|');
for (const o of all) L.push(`| [${o.name}.json](${encodeURIComponent(o.name)}.json) | ${o.label}（ルールセット \`${o.ruleset}\`${o.calib ? '、U は `data/calib/' + o.calib + '.json`' : ''}${o.variant ? '、変更案 `' + o.variant + '`' : ''}） | ${o.status} |`);
L.push('');
const col = all.filter(o => o.nights.length === 20);
L.push('## 夜ごとの光の単位 U とリールの本数', '', '船の必要光量は「相対値 × U」（第 1〜3 夜は現行の数値のまま）。', '');
L.push('| 夜 | 名前 | 章 | 役割 | ' + col.map(o => o.name).join(' | ') + ' |', '|---:|---|---:|---|' + col.map(() => '---').join('|') + '|');
for (let i = 0; i < 20; i++) {
  const n0 = col[0].nights[i];
  L.push(`| ${i + 1} | ${n0.name} | ${n0.chapter} | ${n0.role} | ` + col.map(o => { const n = o.nights[i]; return (n.U == null ? '現行' : n.U) + `（${n.reels} 本）`; }).join(' | ') + ' |');
}
L.push('');
L.push('## 経済と成長の上限', '', '| 項目 | ' + all.map(o => o.name).join(' | ') + ' |', '|---|' + all.map(() => '---').join('|') + '|');
const row = (k, f) => L.push(`| ${k} | ` + all.map(o => f(o)).join(' | ') + ' |');
row('部品の値段（炎・レンズ・鏡・プリズム・種火）', o => ['flame', 'lens', 'up', 'prism', 'ember'].map(p => o.economy.price[p]).join('・'));
row('同じ部品を 1 つ持つごとの値上がり', o => o.economy.ownScale ? '+' + Math.round(o.economy.ownScale * 100) + '%' : 'なし');
row('1 本のリールに同じ部品', o => o.economy.capPerReel ? o.economy.capPerReel + ' つまで' : '制限なし');
row('強化の値段（レンズ Lv1→2・2→3）', o => o.economy.upgradePrice.lens.slice(0, 2).join('・'));
row('灯芯の上限（夜ごと）', o => { const seq = []; let last = null; o.nights.forEach(n => { if (n.wickCap !== last) { seq.push(`${n.wickCap}（第 ${n.night} 夜〜）`); last = n.wickCap; } }); return seq.join(' → '); });
row('灯芯の値段（Lv0→1, 1→2, …）', o => o.economy.wickPrice.slice(0, 6).join('・'));
row('強化の上限（炎・レンズ、最終夜）', o => { const n = o.nights[o.nights.length - 1]; return n.maxlv.flame + '・' + n.maxlv.lens; });
row('ゼンマイの上限', o => o.economy.zen.cap);
row('報酬（小舟・速い舟・霧・積み荷・双胴船・船団）', o => { const c = o.economy.coin; return [c.boat, c.fast, c.fog, c.cargo, c.twin].join('・') + '・' + (c.flot ? `全隻で ${c.flot}` : `1 隻 ${c.flotBoat}`); });
row('4 本目・5 本目のリール', o => { const r = o.start.reelAt; return `第 ${r[4] || '-'} 夜` + (r[5] ? `・第 ${r[5]} 夜` : ''); });
row('新部品（集光器・蓄光石・万華鏡の解放夜）', o => o.rules.newParts ? [o.rules.newParts.col, o.rules.newParts.glow, o.rules.newParts.wild].map(v => v ? '第 ' + v + ' 夜' : 'なし').join('・') + (o.rules.newParts.colMul !== 1 ? `（集光器 ×${o.rules.newParts.colMul}）` : '') : 'なし');
row('ゾロ目の倍率（3・4・5 本）', o => [3, 4, 5].map(k => '×' + o.rules.zoro.mult[k]).join('・') + (o.rules.zoro.stack === 'mul' ? '、列は掛け算' : '、列は足し算'));
row('双胴船の必要光量の係数', o => o.rules.twinScale);
row('荒海', o => `×${o.rules.hard.mul}`);
L.push('');
L.push('## 比較した変更案（`RS.VARIANTS`）', '', '`node run.js --rules <ルールセット> --variant a+b` で、ルールセットに一つずつ（`+` で重ねて）足す。', '');
L.push('| 変更案 | 内容 | 使った実験 |', '|---|---|---|');
for (const [k, v] of Object.entries(vdesc)) L.push(`| \`${k}\` | ${v.note || '`' + v.code.replace(/\|/g, '\\|') + '`'} | ${used[k] ? [...used[k]].join('・') : '—'} |`);
L.push('');
fs.writeFileSync(path.join(OUT, 'PARAMS.md'), L.join('\n') + '\n');
console.log('書き出し：params/' + all.map(o => o.name + '.json').join('、params/') + '、params/PARAMS.md');
