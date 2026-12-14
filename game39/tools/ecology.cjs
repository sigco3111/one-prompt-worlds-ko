// 明かりの位置や撮り方を含む検証用。node game39/tools/ecology.cjs
// 通常の入力テストとは別に、各課題を直接初期化して海のモデルを比較する。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'tide.js'), 'utf8');
const { Sea, quests, dist, W, H, frameWidths, clip } = Function(source + '\nreturn Tide;')();
const phases = [.5, 3.5, 8.5, 13.5, 18.5, 23.5, 28.5, 33.5];
const plans = ['鈴なし', '対象で鳴らす', '構図も調整'];
const counts = plans.map(() => ({ ok: 0, full: 0, any: 0, gold: 0 }));

// 魚の現在位置・種類・棲み処、目印、課題条件、撮影判定を読める。
// 探索時間やカーソル移動は含めず、カメラはその場で対象へ移せるものとする。
function photograph(sea, p, zoom) {
  const w = frameWidths[zoom] / 2 + 4, h = frameWidths[zoom] / 3 + 4;
  return sea.assess(clip(p.x, w, W - w), clip(p.y, h, H - h), zoom);
}

function mean(list) {
  return {
    x: list.reduce((s, f) => s + f.x, 0) / list.length,
    y: list.reduce((s, f) => s + f.y, 0) / list.length
  };
}

function gather(sea, kind) {
  const f = sea.target();
  // 写真からの呼び出しは全方針で実施。単純な方針は目印の横へ。
  if (sea.task.echo) {
    const chorus=sea.task.echo.chorus;
    sea.echo(f.x+(chorus?0:-127), f.y+(chorus?0:(f.k===3||f===sea.shell)?-95:41));
  }
  let p = f;
  if (kind === 0) return;
  if (kind === 2) {
    // 臆病な魚には鳴らさない。変身を撮る時は近くの変身魚に鈴を聴かせる。
    if (sea.task.pose) p = sea.fish.filter(a => a.k === 1)
      .sort((a, b) => dist(f, a) - dist(f, b))[0];
    else if (f.k === 2 || (f.k === 0 && sea.task.need[0] === 1)) return;
    // 隠れ家は少し上、群れは中心で鳴らす。
    if (f.k === 0) p = mean(sea.fish.filter(a => !a.k && a.pool === f.pool));
    if (f.k === 3 || f === sea.shell) p = { x: f.x, y: f.y - 105 };
    if (f.k === 5) p = sea.lord;
  }
  sea.ring(p.x, p.y);
}

function compose(sea, kind) {
  // 単純な方針でも指定レンズは守る。指定がなければ標準で対象を追う。
  const f = sea.target(), { need, zoom } = sea.task;
  if (kind !== 2) return photograph(sea, f, zoom ?? 1);
  const lens = zoom ?? (need.reduce((a, b) => a + b, 0) > 1 ? 0 : 1);
  if (f === sea.shell) return photograph(sea, f, lens);
  const subject = need.flatMap((n, k) => n ? sea.fish.concat(sea.echoes)
    .filter(a => a.show && a.k === k)
    .sort((a, b) => dist(f, a) - dist(f, b)).slice(0, n) : []);
  if (!subject.length) return photograph(sea, f, lens);
  // 必要な被写体の端と端の中点へ寄せ、収まらなければ主役の中心も試す。
  function middle(axis, size) {
    const lo = Math.min(...subject.map(a => a[axis] - a[size] / 2));
    const hi = Math.max(...subject.map(a => a[axis] + a[size] / 2));
    return (lo + hi) / 2;
  }
  const p = { x: middle('x', 'w'), y: middle('y', 'h') };
  const center = photograph(sea, p, lens);
  if (center.ok && center.stars === 3) return center;
  const main = photograph(sea, f, lens);
  return main.ok && (!center.ok || main.stars > center.stars) ? main : center;
}

function trial(z, q, phase, kind) {
  const sea = new Sea(z, q);
  for (let i = 0; i < phase * 60; i++) sea.update(1 / 60);
  gather(sea, kind);
  // 鈴は最大一度。6秒間を0.1秒ごとに調べ、撮れる時間の途切れも見る。
  let longest = 0, current = 0, stars = 0;
  for (let i = 0; i < 60; i++) {
    for (let j = 0; j < 6; j++) sea.update(1 / 60);
    const a = compose(sea, kind);
    current = a.ok ? current + 1 : 0;
    longest = Math.max(longest, current);
    if (a.ok) stars = Math.max(stars, a.stars);
  }
  return { longest, stars };
}

console.log('課題   ' + plans.join('   ') + '   構図調整で連続成立した最長区間の最小値');
let n = 0;
for (const [z, tasks] of quests.entries()) for (const [q, task] of tasks.entries()) {
  n++;
  let shortest = Infinity;
  const row = plans.map((_, kind) => {
    const r = phases.map(t => trial(z, q, t, kind));
    const wins = r.filter(a => a.longest > 0).length;
    counts[kind].ok += wins;
    counts[kind].full += Number(wins === phases.length);
    counts[kind].any += Number(wins > 0);
    counts[kind].gold += r.filter(a => a.stars === 3).length;
    if (kind === 2) shortest = Math.min(...r.map(a => a.longest));
    return wins + '/' + phases.length;
  });
  console.log((z+1) + '-' + (q+1), '  ', row.join('         '),
    '       ', (shortest / 10).toFixed(1), '秒', task.title);
}
counts.forEach(({ok, full, any, gold}, i) => {
  console.log(plans[i], '成立', ok + '/' + n * phases.length,
    '星3', gold, '少なくとも1回成立した課題', any + '/' + n, '全位相で成立', full + '/' + n);
});
