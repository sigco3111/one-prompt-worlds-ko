#!/usr/bin/env node
// 天下大洋 1565 ― 肖像SVGの生成器
//
// 使い方（リポジトリの game28/ で）:
//   node tools/portraits/gen.js                 全員分と汎用肖像を portraits/ に書き出す
//   node tools/portraits/gen.js --only nobunaga,elizabeth   指定した人物だけ
//   node tools/portraits/gen.js --generic       汎用肖像（_gen_*）だけ
//   node tools/portraits/gen.js --out <dir>     書き出し先を変える（確認用）
//   node tools/portraits/gen.js --force         手描き保護を無視して上書き（manual/ と keep.json は常に優先）
//   node tools/portraits/gen.js --readme        README.md の対応表だけ作り直す
//
// 手描きの差し替え（優先順）:
//   1. portraits/manual/<id>.svg があれば、それを portraits/<id>.svg に複写する（生成はしない）。
//   2. tools/portraits/keep.json に並べたIDは、portraits/<id>.svg に触れない。
//   3. portraits/<id>.svg に生成器の印（<!-- gen:tenka-portrait -->）がなければ、手で描き直したものとみなして上書きしない。
'use strict';
const fs = require('fs');
const path = require('path');
const { makeGenome, portraitAge } = require('./lib/genome');
const { renderPortrait } = require('./lib/render');
const { applyOverride } = require('./lib/overrides');

const ROOT = path.resolve(__dirname, '..', '..');
const MARK = '<!-- gen:tenka-portrait -->';

function loadPeople() {
  globalThis.TT = globalThis.TT || {};
  require(path.join(ROOT, 'js', 'data_people_jp.js'));
  require(path.join(ROOT, 'js', 'data_people_world.js'));
  return [...globalThis.TT.PEOPLE_JP, ...globalThis.TT.PEOPLE_WORLD];
}

// 汎用肖像の定義：[様式, 番号, 年齢, 所属（被り物の型を決める）, 旗]
const MALE_STYLES = ['jp', 'jpmonk', 'jpmer', 'ry', 'cnemp', 'cn', 'cnmil', 'krking', 'kr', 'krmil', 'mn', 'st', 'ot', 'pe', 'ar', 'ka', 'inmu', 'inhi', 'bu', 'th', 'thmonk',
  'vn', 'vnemp', 'ms', 'af', 'eues', 'euit', 'euvn', 'eude', 'eupt', 'eucleric', 'eupope', 'euknight', 'euen', 'eusc', 'eufr', 'euhu', 'eupl', 'eusw', 'euru', 'euruts'];
const FEMALE_STYLES = ['mnf', 'inmuf', 'pef', 'eufrf', 'euplf', 'euenf', 'euscf'];
const GEN_FAC = {
  st: ['kazakh', 'bukhara'], inmu: ['mughal', 'bijapur'], inhi: ['mewar', 'vijayanagara'], ms: ['aceh', 'banten'], euvn: ['venice', 'genoa'], th: ['ayutthaya', 'lanxang'],
  bu: ['toungoo', 'toungoo'], eupl: ['poland', 'poland'], euru: ['russia', 'russia'],
};
function genericPeople() {
  const out = [];
  for (const st of MALE_STYLES.concat(FEMALE_STYLES)) {
    const fem = FEMALE_STYLES.includes(st);
    for (const k of [1, 2]) {
      const id = '_gen_' + st + '_' + k;
      const age = st === 'euruts' || st === 'cnemp' || st === 'vnemp' || st === 'krking' ? (k === 1 ? 26 : 48) : fem ? (k === 1 ? 22 : 40) : (k === 1 ? 30 : 52);
      const fac = (GEN_FAC[st] || [])[k - 1] || 'generic';
      const flags = (fem ? 'f' : '') + (st === 'jpmonk' || st === 'thmonk' ? 'm' : '');
      // 列：id, 名前, 所属, 生年, 寿命, 統率, 政務, 外交, 特技, 役割, 様式, 登場年, 旗
      const role = (st === 'kr' || st === 'cn' || st === 'krmil' || st === 'cnmil' || st === 'vn' || st === 'eucleric') ? '' : 'R';
      out.push([id, '汎用肖像 ' + st + ' ' + k, fac, 1565 - age, 1600, 50, 50, 50, '', role, st, 0, flags]);
    }
  }
  return out;
}

function readKeep() {
  const f = path.join(__dirname, 'keep.json');
  if (!fs.existsSync(f)) return new Set();
  try { return new Set(JSON.parse(fs.readFileSync(f, 'utf8'))); } catch (e) { console.warn('keep.json を読めません:', e.message); return new Set(); }
}

function main() {
  const args = process.argv.slice(2);
  const opt = { only: null, out: path.join(ROOT, 'portraits'), force: false, generic: false, readme: false };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--only') opt.only = new Set(args[++i].split(','));
    else if (a === '--out') opt.out = path.resolve(args[++i]);
    else if (a === '--force') opt.force = true;
    else if (a === '--generic') opt.generic = true;
    else if (a === '--readme') opt.readme = true;
  }
  const people = loadPeople();
  const gens = genericPeople();
  if (opt.readme) { writeReadmeTable(people, gens); return; }
  fs.mkdirSync(opt.out, { recursive: true });
  const manualDir = path.join(ROOT, 'portraits', 'manual');
  const keep = readKeep();
  // id の接頭辞：全員の通し番号から作る（どの人物を生成しても同じ値になる）
  // 番号は大文字（A〜Z の26進）、要素ごとの番号は小文字と数字なので、つなげても他の人物の id と重ならない
  const b26 = (i) => (i >= 26 ? b26(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));
  const PFX = new Map(people.concat(gens).map((p, i) => [p[0], 'q' + b26(i)]));
  let list = opt.generic ? gens : people.concat(gens);
  if (opt.only) list = people.concat(gens).filter((p) => opt.only.has(p[0]));
  let made = 0, copied = 0, kept = 0, bytes = 0;
  for (const p of list) {
    const id = p[0];
    const file = path.join(opt.out, id + '.svg');
    const man = path.join(manualDir, id + '.svg');
    if (fs.existsSync(man)) { fs.copyFileSync(man, file); copied++; continue; }
    if (keep.has(id)) { kept++; continue; }
    if (!opt.force && fs.existsSync(file)) {
      const head = fs.readFileSync(file, 'utf8').slice(0, 400);
      if (!head.includes(MARK)) { kept++; console.log('手描きとみなして残す:', id); continue; }
    }
    const g = makeGenome(p);
    applyOverride(g);
    let svg = renderPortrait(g, { prefix: PFX.get(id) });
    // 25KB（25600 バイト）を超えそうなら毛の描線を減らして描き直す
    for (const lite of [0.7, 0.5, 0.3]) {
      if (Buffer.byteLength(svg) <= 25400) break;
      const g2 = makeGenome(p);
      applyOverride(g2);
      svg = renderPortrait(g2, { prefix: PFX.get(id), lite });
    }
    svg = svg.replace('<svg ', MARK + '\n<svg ');
    fs.writeFileSync(file, svg);
    bytes += Buffer.byteLength(svg);
    made++;
  }
  console.log('生成 ' + made + ' 件（' + Math.round(bytes / 1024) + ' KB, 平均 ' + (made ? Math.round(bytes / made / 102.4) / 10 : 0) + ' KB）、manual から複写 ' + copied + ' 件、保護 ' + kept + ' 件');
  if (!opt.only && !opt.generic && opt.out === path.join(ROOT, 'portraits')) writeReadmeTable(people, gens);
}

// README.md の対応表（印のあいだ）を作り直す
function writeReadmeTable(people, gens) {
  const f = path.join(ROOT, 'portraits', 'README.md');
  if (!fs.existsSync(f)) return;
  const src = fs.readFileSync(f, 'utf8');
  const B = '<!-- TABLE:BEGIN -->', E = '<!-- TABLE:END -->';
  const i = src.indexOf(B), j = src.indexOf(E);
  if (i < 0 || j < 0) return;
  const rows = ['| ID | 名前 | 所属 | 様式 | 描いた年齢 | 旗 | ファイル |', '|---|---|---|---|---|---|---|'];
  for (const p of people) {
    rows.push('| `' + p[0] + '` | ' + p[1] + ' | ' + p[2] + ' | ' + p[10] + ' | ' + portraitAge(p) + ' | ' + (p[12] || '') + ' | `' + p[0] + '.svg` |');
  }
  rows.push('', '汎用肖像（専用の肖像がない人物の代わりに使う）:', '', '| 様式 | ファイル |', '|---|---|');
  const by = {};
  for (const p of gens) (by[p[10]] = by[p[10]] || []).push('`' + p[0] + '.svg`');
  for (const k of Object.keys(by)) rows.push('| ' + k + ' | ' + by[k].join('、') + ' |');
  const out = src.slice(0, i + B.length) + '\n' + rows.join('\n') + '\n' + src.slice(j);
  fs.writeFileSync(f, out.replace(/\r?\n/g, '\n'));
}

if (require.main === module) main();
module.exports = { loadPeople, genericPeople, MARK };
