/* しおまち便 ― 五日間の便（潮・依頼・会話）
 * 時刻は分。h(6) = 360。 */
(function (root) {
  'use strict';
  const SM = root.SM || (root.SM = {});
  const H = (h, m) => h * 60 + (m || 0);

  const DAYS = [];

  // ───────── 一日目 ─────────
  DAYS.push({
    id: 1, title: "첫째 날", name: "첫 배달",
    start: H(6), end: H(18), startNode: 'shiomi', par: H(10, 40),
    tide: { P: 480, phi: H(3), S: 1, A: 1 },
    boat: { v0: 240 },
    nodes: ['shiomi', 'kamome', 'todai', 'mikan'],
    closedEdges: ['todai-mikan'],
    requests: [
      { id: 'r1', item: 'letter', name: "할아버지의 편지", from: null, to: 'todai', main: true },
      { id: 'r2', item: 'jar', name: "등대 기름단지", from: 'todai', to: 'shiomi', main: true },
      { id: 'r3', item: 'yukata', name: "나쓰의 유카타", from: null, to: 'mikan', main: false },
      { id: 'r4', item: 'mikan', name: "여름 귤", from: 'mikan', to: 'shiomi', main: false }
    ],
    treasures: [
      { id: 't_tai', w: 'tai', edge: 'todai-kamome', cond: { flowMin: 0.85 } }
    ]
  });

  // ───────── 二日目 ─────────
  DAYS.push({
    id: 2, title: "둘째 날", name: "물길이 갈리는 곳",
    start: H(6), end: H(18), startNode: 'shiomi', par: H(16),
    tide: { P: 480, phi: H(4), S: 1, A: 1 },
    boat: { v0: 240 },
    nodes: ['shiomi', 'kamome', 'todai', 'mikan', 'funa', 'manabi'],
    requests: [
      { id: 'r1', item: 'sail', name: "할아버지의 낡은 돛", from: null, to: 'funa', main: true },
      { id: 'r2', item: 'oil', name: "등대 등유", from: 'todai', to: 'manabi', main: true },
      { id: 'r3', item: 'nails', name: "겐 아저씨의 배못", from: 'funa', to: 'shiomi', main: false },
      { id: 'r4', item: 'letter', name: "아이들의 편지", from: 'manabi', to: 'mikan', main: false }
    ],
    treasures: [
      { id: 't_tai', w: 'tai', edge: 'todai-kamome', cond: { flowMin: 0.85 } }
    ]
  });

  // ───────── 三日目 ─────────
  DAYS.push({
    id: 3, title: "셋째 날", name: "밀물과 썰물의 여울",
    start: H(6), end: H(18), startNode: 'shiomi', par: H(15, 50),
    tide: { P: 480, phi: H(5), S: 1, A: 1 },
    boat: { v0: 240 },
    nodes: ['shiomi', 'kamome', 'todai', 'mikan', 'funa', 'manabi', 'shio', 'suzu'],
    requests: [
      { id: 'r1', item: 'salt', name: "정화에 쓸 소금", from: 'shio', to: 'shiomi', main: true },
      { id: 'r2', item: 'rope', name: "축제 밧줄", from: 'todai', to: 'shio', main: true },
      { id: 'r3', item: 'basket', name: "소금 굽는 바구니", from: 'shio', to: 'manabi', main: false },
      { id: 'r4', item: 'mikan', name: "제물로 올릴 귤", from: 'mikan', to: 'funa', main: false }
    ],
    treasures: [
      { id: 't_tai', w: 'tai', edge: 'todai-kamome', cond: { flowMin: 0.85 } },
      { id: 't_sakura', w: 'sakura', node: 'suzu', cond: { hMax: -0.75 } },
      { id: 't_tako', w: 'tako', node: 'shio', cond: { hMax: -0.3 } }
    ]
  });

  // ───────── 四日目 ─────────
  DAYS.push({
    id: 4, title: "넷째 날", name: "작은 소용돌이 해협",
    start: H(6), end: H(18), startNode: 'shiomi', par: H(17, 30),
    tide: { P: 480, phi: H(5, 40), S: 1, A: 1 },
    boat: { v0: 280 },
    nodes: ['shiomi', 'kamome', 'todai', 'mikan', 'funa', 'manabi', 'shio', 'suzu', 'kitaura'],
    requests: [
      { id: 'r1', item: 'drum', name: "축제의 큰북", from: 'kitaura', to: 'funa', main: true },
      { id: 'r2', item: 'medicine', name: "선생님의 약", from: 'shiomi', to: 'kitaura', main: true },
      { id: 'r3', item: 'salt', name: "시오하마 소금", from: 'shio', to: 'kitaura', main: false },
      { id: 'r4', item: 'bamboo', name: "등불의 대나무 살", from: 'kitaura', to: 'manabi', main: false }
    ],
    treasures: [
      { id: 't_tai', w: 'tai', edge: 'todai-kamome', cond: { flowMin: 0.85 } },
      { id: 't_sakura', w: 'sakura', node: 'suzu', cond: { hMax: -0.75 } },
      { id: 't_tako', w: 'tako', node: 'shio', cond: { hMax: -0.3 } },
      { id: 't_uzu', w: 'uzu', edge: 'funa-kitaura', cond: { slack: 0.1 } }
    ]
  });

  // ───────── 五日目 ─────────
  DAYS.push({
    id: 5, title: "다섯째 날", name: "사리와 등불 축제",
    start: H(12), end: H(21), startNode: 'shiomi', par: H(20, 30),
    tide: { P: 480, phi: H(17, 30), S: 1.25, A: 1.2 },
    boat: { v0: 280 },
    nodes: ['shiomi', 'kamome', 'todai', 'mikan', 'funa', 'manabi', 'shio', 'suzu', 'kitaura', 'higashi', 'yashiro'],
    requests: [
      { id: 'l1', item: 'lantern', name: "학교섬의 등불", from: 'manabi', to: 'yashiro', main: true },
      { id: 'l2', item: 'lantern', name: "등대의 등불", from: 'todai', to: 'yashiro', main: false, ready: H(13) },
      { id: 'l3', item: 'lantern', name: "귤섬의 등불", from: 'mikan', to: 'yashiro', main: false, ready: H(14, 30) },
      { id: 'l4', item: 'lantern', name: "시오하마의 등불", from: 'shio', to: 'yashiro', main: false, ready: H(12, 30) },
      { id: 'l5', item: 'lantern', name: "할아버지의 등불", from: 'shiomi', to: 'yashiro', main: false, ready: H(16) }
    ],
    treasures: [
      { id: 't_tai', w: 'tai', edge: 'todai-kamome', cond: { flowMin: 0.85 } },
      { id: 't_sakura', w: 'sakura', node: 'suzu', cond: { hMax: -0.75 } },
      { id: 't_tako', w: 'tako', node: 'shio', cond: { hMax: -0.3 } },
      { id: 't_uzu', w: 'uzu', edge: 'funa-kitaura', cond: { slack: 0.1 } },
      { id: 't_torii', w: 'torii', node: 'yashiro', cond: { hMin: 1.1 } },
      { id: 't_yako', w: 'yako', node: 'yashiro', cond: { tMin: 1230 } }
    ]
  });

  SM.DAYS = DAYS;
  SM.H = H;
  if (typeof module !== 'undefined' && module.exports) module.exports = SM;
})(typeof window !== 'undefined' ? window : globalThis);
