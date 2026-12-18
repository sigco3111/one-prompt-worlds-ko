/* しおまち便 ― 海の地図（島・港・航路）
 * 座標は 1600×900 の「海図座標」。
 * 航路 fl: 満ち潮が a→b に流れるなら +1、b→a なら -1。
 * C: 潮の強さ（舟の速さと同じ単位：海図px/時）。 */
(function (root) {
  'use strict';
  const SM = root.SM || (root.SM = {});

  const W = { width: 1600, height: 900 };

  // 港・入り江・砂州などの「寄れる場所」
  W.nodes = {
    shiomi:  { name: "시오미섬",   kana: "시오미섬",   kind: 'port', x: 792, y: 513, anchor: true, island: 'shiomi', label: [800, 448] },
    kamome:  { name: "갈매기 만", kana: "갈매기 만", kind: 'cove', x: 636, y: 487, anchor: true, island: 'kamome', label: [606, 452] },
    todai:   { name: "등대섬",   kana: "등대섬", kind: 'port', x: 304, y: 452, anchor: true, island: 'todai', label: [250, 420] },
    mikan:   { name: "귤섬",   kana: "귤섬",   kind: 'port', x: 568, y: 316, anchor: true, island: 'mikan', label: [505, 245] },
    shio:    { name: "시오하마섬",   kana: "시오하마섬", kind: 'port', x: 532, y: 655, anchor: true, island: 'shio', label: [468, 700], dry: -0.45 },
    suzu:    { name: "방울 모래톱", kana: "방울 모래톱",   kind: 'sandbar', x: 664, y: 612, anchor: true, island: null, label: [664, 640], land: -0.3, pass: 0.3 },
    funa:    { name: "배목수섬", kana: "배목수섬", kind: 'port', x: 1062, y: 338, anchor: true, island: 'funa', label: [1048, 280] },
    manabi:  { name: "학교섬", kana: "학교섬", kind: 'port', x: 1052, y: 616, anchor: true, island: 'manabi', label: [1112, 668] },
    kitaura: { name: "기타우라",     kana: "기타우라",     kind: 'port', x: 1196, y: 118, anchor: true, island: null, label: [1206, 78] },
    higashi: { name: "동쪽 만", kana: "동쪽 만", kind: 'cove', x: 1296, y: 590, anchor: true, island: null, label: [1262, 628] },
    yashiro: { name: "야시로섬",     kana: "야시로섬",   kind: 'port', x: 1474, y: 468, anchor: true, island: 'yashiro', label: [1528, 410] }
  };

  // 航路。kind: open（ふつうの海）／strait（瀬戸：逆潮が強いと進めない）
  W.edges = [
    // ── 西の海（満ち潮は東＝汐見島へ流れる）
    { id: 'kamome-shiomi', a: 'kamome', b: 'shiomi', kind: 'open', C: 60, fl: 1,
      pts: [[636, 487], [690, 506], [745, 516], [792, 513]] },
    { id: 'todai-kamome', a: 'todai', b: 'kamome', kind: 'strait', C: 450, fl: 1, name: "갈매기 해협",
      pts: [[304, 452], [372, 474], [452, 492], [540, 498], [600, 496], [636, 487]] },
    { id: 'mikan-shiomi', a: 'mikan', b: 'shiomi', kind: 'open', C: 100, fl: 1,
      pts: [[568, 316], [628, 360], [688, 420], [728, 478], [792, 513]] },
    { id: 'todai-mikan', a: 'todai', b: 'mikan', kind: 'open', C: 65, fl: 1,
      pts: [[304, 452], [352, 412], [420, 366], [500, 336], [568, 316]] },
    { id: 'mikan-kamome', a: 'mikan', b: 'kamome', kind: 'open', C: 30, fl: 1,
      pts: [[568, 316], [604, 378], [632, 440], [636, 487]] },
    // 南（高さの日）
    { id: 'shio-kamome', a: 'shio', b: 'kamome', kind: 'open', C: 45, fl: 1,
      pts: [[532, 655], [560, 600], [598, 540], [636, 487]] },
    { id: 'shio-suzu', a: 'shio', b: 'suzu', kind: 'open', C: 30, fl: 1,
      pts: [[532, 655], [596, 640], [664, 612]] },
    { id: 'suzu-shiomi', a: 'suzu', b: 'shiomi', kind: 'open', C: 40, fl: 1,
      pts: [[664, 612], [722, 576], [792, 513]] },
    { id: 'todai-shio', a: 'todai', b: 'shio', kind: 'open', C: 60, fl: 1,
      pts: [[304, 452], [330, 530], [400, 600], [470, 640], [532, 655]] },
    // ── 東の海（満ち潮は西＝汐見島へ流れる）
    { id: 'shiomi-funa', a: 'shiomi', b: 'funa', kind: 'open', C: 100, fl: -1,
      pts: [[792, 513], [868, 506], [940, 450], [1004, 386], [1062, 338]] },
    { id: 'shiomi-manabi', a: 'shiomi', b: 'manabi', kind: 'open', C: 100, fl: -1,
      pts: [[792, 513], [880, 556], [972, 596], [1052, 616]] },
    { id: 'funa-manabi', a: 'funa', b: 'manabi', kind: 'open', C: 25, fl: -1,
      pts: [[1062, 338], [1078, 420], [1070, 520], [1052, 616]] },
    { id: 'funa-kitaura', a: 'funa', b: 'kitaura', kind: 'strait', C: 450, fl: 1, name: "작은 소용돌이 해협",
      whirl: { at: 0.62, max: 100 },
      pts: [[1062, 338], [1110, 300], [1160, 248], [1184, 200], [1194, 160], [1196, 118]] },
    { id: 'manabi-higashi', a: 'manabi', b: 'higashi', kind: 'open', C: 90, fl: -1,
      pts: [[1052, 616], [1120, 592], [1210, 580], [1296, 590]] },
    { id: 'funa-higashi', a: 'funa', b: 'higashi', kind: 'open', C: 70, fl: -1,
      pts: [[1062, 338], [1150, 400], [1240, 490], [1296, 590]] },
    { id: 'higashi-yashiro', a: 'higashi', b: 'yashiro', kind: 'strait', C: 400, fl: -1, name: "큰 소용돌이 해협",
      whirl: { at: 0.5, max: 110 },
      pts: [[1296, 590], [1338, 524], [1390, 455], [1436, 452], [1474, 468]] }
  ];

  // 島の形と飾り（描画用）
  W.islands = {
    shiomi: { cx: 800, cy: 452, rx: 80, ry: 54, rot: -0.12, seed: 11, style: 'home' },
    kamome: { cx: 596, cy: 470, rx: 20, ry: 16, rot: 0.3, seed: 23, style: 'islet' },
    todai:  { cx: 250, cy: 428, rx: 46, ry: 34, rot: 0.2, seed: 31, style: 'lighthouse' },
    mikan:  { cx: 508, cy: 252, rx: 84, ry: 60, rot: -0.25, seed: 47, style: 'mikan' },
    shio:   { cx: 468, cy: 702, rx: 80, ry: 46, rot: 0.08, seed: 53, style: 'salt' },
    funa:   { cx: 1046, cy: 282, rx: 64, ry: 48, rot: 0.15, seed: 61, style: 'shipyard' },
    manabi: { cx: 1112, cy: 668, rx: 72, ry: 52, rot: -0.1, seed: 71, style: 'school' },
    yashiro:{ cx: 1528, cy: 452, rx: 50, ry: 44, rot: 0.0, seed: 83, style: 'shrine' }
  };

  // 小さな岩や小島（飾り。航路はよける）
  W.rocks = [
    [700, 352, 9], [712, 344, 5], [905, 395, 12], [918, 402, 6], [392, 560, 7], [380, 566, 4],
    [968, 688, 10], [1206, 520, 8], [1218, 512, 5], [1350, 396, 6], [1356, 504, 7], [1405, 405, 5], [1402, 498, 6],
    [276, 520, 5], [736, 650, 6], [1140, 460, 7], [860, 640, 5]
  ];

  // 本土の海岸線（多角形）
  W.lands = [
    { id: 'north', seed: 101, pts: [
      [-400, -400], [2000, -400], [2000, 70], [1600, 70], [1540, 110], [1492, 190], [1452, 290], [1420, 352], [1392, 402],
      [1372, 398], [1346, 352], [1300, 290], [1258, 236], [1236, 206], [1226, 196],
      [1246, 150], [1262, 92], [1250, 50], [1204, 36], [1160, 52], [1146, 98], [1160, 150], [1150, 196], [1136, 204],
      [1108, 168], [1060, 128], [990, 104], [900, 96], [820, 112], [748, 104], [680, 90], [610, 96], [540, 88],
      [470, 104], [400, 118], [330, 138], [250, 166], [180, 210], [120, 262], [70, 300], [30, 318], [0, 324], [-400, 330]
    ]},
    { id: 'south', seed: 202, pts: [
      [-400, 1300], [-400, 570], [0, 574], [40, 590], [96, 628], [150, 690], [220, 748], [300, 786], [390, 800], [470, 798],
      [560, 806], [650, 800], [740, 812], [830, 826], [920, 822], [1000, 800], [1070, 772], [1150, 760],
      [1210, 748], [1250, 712], [1270, 662], [1300, 630], [1336, 600], [1356, 552], [1380, 508], [1396, 498],
      [1420, 520], [1450, 580], [1490, 660], [1540, 740], [1600, 790], [2000, 800], [2000, 1300]
    ]}
  ];

  SM.W = W;

  // 航路の長さ・形を準備（描画と計算で共有）
  W.prepare = function () {
    const U = SM.U;
    const byId = {};
    for (const e of W.edges) {
      e.line = U.spline(e.pts);
      e.cum = U.polyLen(e.line);
      e.len = e.cum[e.cum.length - 1];
      byId[e.id] = e;
    }
    W.edgeById = byId;
    W.adj = {};
    for (const k in W.nodes) { W.adj[k] = []; W.nodes[k].id = k; }
    for (const e of W.edges) {
      W.adj[e.a].push({ e: e.id, to: e.b, dir: 1 });
      W.adj[e.b].push({ e: e.id, to: e.a, dir: -1 });
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SM;
})(typeof window !== 'undefined' ? window : globalThis);
