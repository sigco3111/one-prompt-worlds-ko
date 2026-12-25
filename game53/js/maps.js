/* 夜光図譜 — 四つの海の地形と配置 */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U;

  /* ==================== 一の海：月のとどく浅瀬 ==================== */
  const Z1 = {
    shape(B) {
      // 入り江（はじまりの場所）
      B.cap(120, -420, 1420, -420, 330);
      B.ell(600, 250, 520, 480); B.ell(1130, 400, 460, 500);
      // 盆地への抜け道
      B.path([[1380, 760, 150], [1700, 900, 118], [2050, 1040, 150]]);
      // 大きな盆地
      B.cap(2350, -420, 4350, -420, 330);
      B.ell(3150, 1150, 1230, 1230); B.ell(3150, 2050, 800, 440);
      B.ell(3900, 650, 720, 640); B.ell(3300, -20, 700, 300);
      // 横穴
      B.path([[2200, 1840, 170], [1650, 1800, 150]]); B.ell(1330, 1720, 380, 270);
      B.path([[4150, 1560, 150], [4420, 1500, 130]]); B.ell(4460, 1420, 250, 250);
      // 亀の下の縦穴
      B.path([[3150, 2380, 200], [3150, 2640, 180], [3060, 3020, 220]]);
      // 岩棚
      B.rock(1840, 1390, 2440, 1440, 62, 40);
      B.rock(4560, 960, 3930, 1010, 74, 40);
      B.rock(4600, 300, 4130, 330, 80, 44);
    },
    fill(B, w) {
      // 最初のひと押し：五本のウミユリ → 眠る三匹
      for (const x of [600, 742, 868, 1000, 1128]) B.floor('lily', x, 420, { sc: 1 });
      B.fishes([[1224, 664, 2.6], [1290, 600, 3.4], [1342, 684, 2.9]]);
      // 左の壁と水面ちかく
      B.floor('anem', 230, 300); B.floor('anem', 330, 420); B.plant('anem', 200, 130, -1, .1); B.plant('pen', 170, 20, -1, .3);
      B.fishes([[620, -40, .4], [700, -90, .8], [790, -60, .2]]);
      // 抜け道の手前：対の灯
      const g1 = B.group({ type: 'gate', name: 'g1', hold: 3.2, lamps: [[1090, 190], [1416, 500]] });
      B.gate(1640, 740, 1580, 1010, g1);
      B.floorRow('coral', 1290, 1420, 2, 760);
      // 左の棚
      B.floorRow('anem', 2010, 2400, 4, 1200); B.floorRow('coral', 2070, 2330, 3, 1200, { sc: .9 });
      B.fishes([[2150, 1180], [2230, 1130], [2330, 1190], [2420, 1240]]);
      // 盆地の左下の穴
      B.floorRow('pen', 1700, 2100, 4, 1800); B.floorRow('coral', 1130, 1500, 4, 1700); B.ceil('fan', 1330, 1650, { sc: .85 }); B.ceil('anem', 1180, 1650); B.ceil('anem', 1500, 1650);
      B.fishes([[1200, 1680], [1290, 1620], [1390, 1690], [1470, 1620]]);
      // 右上の団扇の林
      B.floorRow('fan', 4180, 4480, 3, 200, { sc: .9 }); B.floorRow('fan', 3980, 4460, 4, 860); B.floorRow('lily', 4050, 4380, 3, 860);
      B.fishes([[4060, 760], [4160, 700], [4260, 640], [4340, 560], [4400, 470]]);
      // 右の小部屋（対の灯が遠い）
      const g2 = B.group({ type: 'gate', name: 'g2', hold: 3.4, lamps: [[3640, 1120], [3820, 1640]] });
      B.gate(4240, 1390, 4250, 1660, g2);
      B.floorRow('pen', 4330, 4600, 4, 1450); B.ceil('anem', 4400, 1380); B.ceil('anem', 4520, 1380);
      B.fishes([[4370, 1430], [4460, 1370], [4550, 1420], [4490, 1500], [4410, 1540]]);
      // 盆地の両岸
      B.floorRow('lily', 2230, 2480, 3, 1900); B.floorRow('coral', 2290, 2440, 2, 1900);
      B.floorRow('lily', 3820, 4060, 3, 1800); B.floorRow('coral', 3870, 4010, 2, 1800);
      B.fishes([[2380, 1880], [2470, 1840], [3850, 1810], [3950, 1780]]);
      // 島を背負うもの
      const tx = 3150, ty = 2424, lp = [8, 34, 62, 90, 118, 146, 172].map(d => { const f = d / 180 * Math.PI; return [tx - Math.cos(f) * 472, ty - Math.pow(Math.sin(f), .9) * 332]; });
      const g = B.group({ type: 'giant', name: 'turtle', hold: 5, lamps: lp });
      w.giants.push({ key: 'turtle', idx: 0, x: tx, y: ty, hx: tx, hy: ty, rot: 0, group: g, r: 1000, zoom: .74, solid: { rx: 452, ry: 316 } });
      w.hints.push(
        { id: 'stay', x: 1330, y: 420, r: 560, wait: .3, need: s => !g1.done && s.partial >= 2, text: '머무르려면, 포인터를 <b>토모시에 겹친다</b>(오른쪽 버튼·Shift로도)' },
        { id: 'pair', x: 1330, y: 420, r: 420, need: s => !g1.done && s.fol.length > 0, text: '짝을 이룬 등불은 동시에 타면 열린다' },
        { id: 'line', x: 1330, y: 420, r: 520, need: s => !g1.done && s.fol.length >= 5 && s.partial > 0, text: '줄을 사이에 건너, 한 번에 밝힌다' },
        { id: 'more', x: 3150, y: 2100, r: 760, need: s => !g.done && s.fol.length < 15, text: '더 긴 줄이 필요할 것 같다. 동료를 찾자' },
        { id: 'arc', x: 3150, y: 2100, r: 760, need: s => !g.done && s.fol.length >= 15, text: '등껍질의 등불을 따라 호를 그린다' },
        { id: 'leave1', x: 3150, y: 2500, r: 330, wait: .15, need: s => g.done && !s.zoneSeen[1] && s.fol.filter(f => f.type === 'fish').length > 12, text: '아래 바다로 따라올 수 있는 물고기는 <b>열 마리</b>. 남은 물고기들은 불을 나누어 준다' });
    }
  };

  /* ==================== 二の海：藻の森 ==================== */
  const Z2 = {
    shape(B) {
      B.path([[3060, 3020, 220], [2900, 3280, 260]]);
      B.ell(2350, 3520, 1340, 660); B.ell(1500, 3560, 520, 480);
      // 夜光虫の洞
      B.path([[1100, 3620, 150], [820, 3560, 130]]); B.ell(560, 3480, 420, 330);
      // ガラスの部屋
      B.path([[3560, 3640, 160], [3960, 3600, 140]]); B.ell(4230, 3560, 410, 400);
      // 下へ：石の花のまんなかを通りぬけて、時を巻くものの間へ
      B.path([[1500, 4080, 150], [1470, 4170, 128], [1220, 4400, 112], [1000, 4620, 132], [960, 4860, 116], [1010, 5120, 150], [1420, 5130, 140]]);
      B.ell(2450, 5080, 1080, 690);
      B.path([[2420, 5640, 190], [2360, 6050, 180]]);
      // 棚
      B.rock(980, 3960, 1300, 4010, 60, 50); B.rock(2900, 4060, 3300, 3980, 70, 60);
      B.rockEll(2060, 2960, 190, 90); B.rockEll(2650, 3010, 120, 60);
    },
    fill(B, w) {
      // くらげとの出会い：輪がひろがると、まわりのクシクラゲがいちどに灯る
      B.sleeper('jelly', 2920, 3390, { ang: 0 });
      for (let i = 0; i < 8; i++) { const a = i / 8 * U.TAU + .2; B.add('comb', 2920 + Math.cos(a) * 292, 3390 + Math.sin(a) * 250, { sc: .95 }); }
      // 藻の柱（玉から玉へのぼる）
      const strand = (x, y0, y1, sway, side) => {
        const pts = [], n = Math.round((y0 - y1) / 128), ns = [];
        for (let i = 0; i <= n; i++) { const t = i / n, px = x + Math.sin(t * 3.1 + sway) * 46, py = U.lerp(y0, y1, t); pts.push([px, py]); if (i > 0) ns.push(B.add('kelp', px, py, { flip: (i % 2 ? 1 : -1) * side, rot: -.25 + .1 * Math.sin(i), sc: U.lerp(1.1, .82, t) })); }
        w.strands.push({ pts: [[x, y0 + 40]].concat(pts), nodes: ns });
      };
      strand(2560, 4110, 3180, 0, 1); strand(2280, 4130, 3080, 1.4, -1); strand(1990, 4140, 3120, 2.6, 1); strand(1700, 4080, 3230, .6, -1); strand(3250, 3920, 3240, 2, 1);
      B.fishes([[2420, 3180], [2130, 3160], [1850, 3200], [1840, 3700], [2420, 3760]]);
      B.sleeper('jelly', 2130, 3620, { ang: 0 });
      // 口をあけたホヤの庭
      B.floorRow('ascid', 1060, 1330, 3, 3880); B.floorRow('ascid', 2360, 2820, 4, 3950); B.fishes([[1190, 3790], [1290, 3740]]);
      B.ceil('fan', 1420, 3300, { sc: .8 }); B.ceil('anem', 1300, 3300); B.ceil('anem', 1550, 3260);
      // 夜光虫の洞
      B.cloud('nocti', 540, 3470, 350, 250, 74, 50); B.fishes([[330, 3420], [420, 3580], [540, 3340], [640, 3560], [720, 3420]]); B.sleeper('jelly', 470, 3470, { ang: 0 });
      // ガラスの部屋
      B.floorRow('basket', 4010, 4450, 4, 3700, { sc: .95 }); B.ceil('basket', 4130, 3500, { sc: .7 }); B.ceil('basket', 4330, 3480, { sc: .8 });
      B.floorRow('ascid', 4080, 4380, 2, 3700, { sc: .8 }); B.fishes([[4120, 3560], [4230, 3510], [4330, 3580]]); B.sleeper('jelly', 4230, 3660, { ang: 0 });
      // 下への門：三つの灯
      const g = B.group({ type: 'gate', name: 'g3', hold: 3.8, lamps: [[1500, 3560], [1220, 3900], [1790, 3880]] });
      B.gate(1370, 4150, 1610, 4170, g);
      // 石の花：五枚の花びらは、まんなかから 290 のところ。くらげの輪（340）が まんなかで ひらくと、いちどに届く
      const fx = 1000, fy = 4620, fl = B.group({ type: 'gate', name: 'flower', hold: 4.5, by: 'jelly', cx: fx, cy: fy, lamps: [-9, 63, 135, 207, 279].map(a => [fx + Math.cos(a * Math.PI / 180) * 290, fy + Math.sin(a * Math.PI / 180) * 290]) });
      B.gate(1262, 5000, 1262, 5262, fl); w.fossils.push({ key: 'flower', x: fx, y: fy, rot: -9 * Math.PI / 180, group: fl, r: 420 });
      B.sleeper('jelly', fx - 19, fy + 119, { ang: 0 }); // 起きると 五枚のうち四枚まで届く（まんなかなら ぜんぶ、に気づける場所）
      B.floorRow('ascid', 900, 1120, 2, 5180, { sc: .8 }); B.ceil('anem', 1000, 5060); B.cloud('nocti', 1000, 5130, 150, 60, 10, 46);
      // 時を巻くものの間
      const nx = 2480, ny = 5080, R = 620, k = .42, b = -Math.log(k) / U.TAU, at = (t, m) => { const r = R * Math.exp(-b * t) * (m || 1), a = Math.PI + t; return [nx + Math.cos(a) * r, ny + Math.sin(a) * r]; };
      const ls = [[.62, .84], [1.32, .82], [2.12, .80], [2.98, .78], [3.92, .78], [4.98, .80], [6.3, .84], [8.0, .84], [10.4, .6]].map(q => at(q[0], q[1]));
      const gn = B.group({ type: 'giant', name: 'nautilus', hold: 5.5, lamps: ls });
      B.gate(2250, 5800, 2540, 5830, gn);
      w.giants.push({ key: 'nautilus', idx: 1, x: nx, y: ny, hx: nx, hy: ny, rot: 0, group: gn, r: 1050, zoom: .66 });
      B.floorRow('anem', 1560, 1780, 2, 4900); B.floorRow('basket', 3080, 3320, 3, 5000, { sc: .8 }); B.floorRow('ascid', 1650, 2000, 3, 5300); B.floorRow('ascid', 2760, 3050, 3, 5400);
      B.fishes([[1650, 4960], [1740, 5030], [3150, 4900], [3250, 4960], [3080, 5300]]); B.sleeper('jelly', 3180, 5080, { ang: 0 });
      B.line('comb', 1730, 4700, 1770, 4900, 2); B.line('comb', 3060, 4640, 3300, 4760, 2);
      w.hints.push({ id: 'jelly', x: 2350, y: 3520, r: 900, need: s => s.fol.some(f => f.type === 'jelly'), text: '해파리는 줄 안에서 큰 고리를 펼친다' },
        { id: 'flower', x: fx + 40, y: fy + 160, r: 470, wait: 1.2, need: s => !fl.done, text: '돌꽃. 해파리가 <b>가운데</b>에 왔을 때 밝히면, 고리가 꽃잎까지 닿는다' },
        { id: 'spiral', x: nx, y: ny, r: 900, need: () => fl.done && !gn.done, text: '소용돌이를 따라 헤엄치면, 시대가 이어진다' },
        { id: 'leave2', x: 2400, y: 5700, r: 200, wait: .15, need: s => gn.done && !s.zoneSeen[2] && s.fol.filter(f => f.type === 'fish').length > 12, text: '여기서도 따라올 수 있는 물고기는 <b>열 마리</b>. 해파리는 모두 따라온다' });
    }
  };

  /* ==================== 三の海：大断崖 ==================== */
  const Z3 = {
    shape(B) {
      // 石の矢の間（よこに長い控えの間）を抜けると、断崖がひらける
      B.path([[2360, 6050, 180], [2560, 6030, 165], [3440, 6030, 150]]); B.path([[2350, 6090, 165], [2350, 6440, 150]]); B.rock(1820, 6300, 2160, 6300, 52); B.rock(2540, 6300, 3000, 6290, 52);
      B.path([[2350, 6620, 300], [2350, 6800, 600], [2450, 7300, 720], [2400, 8000, 640], [2300, 8560, 420], [2300, 9000, 220]]);
      B.ell(1180, 6860, 900, 430);                                             // 船の棚
      B.path([[2900, 6560, 170], [3360, 6540, 150]]); B.ell(3700, 6560, 430, 300);
      B.path([[3050, 7380, 170], [3560, 7400, 160]]); B.ell(4000, 7400, 520, 340);  // フクロウナギの巣
      B.path([[1850, 8120, 170], [1500, 8150, 160]]); B.ell(1120, 8160, 470, 320);
      B.path([[2820, 8280, 160], [3280, 8330, 150]]); B.ell(3640, 8340, 430, 300);
      B.rock(1700, 7480, 2060, 7540, 70, 44); B.rock(3260, 7820, 2900, 7850, 70, 44); B.rock(3120, 6960, 2860, 6990, 60, 40);
      // 帯に乗って下る道
      B.path(YZ.RIDE_PATH, 172);
    },
    fill(B, w) {
      // 石の矢：いかの射光（900）が、口から先まで まっすぐ通る。まず、眠っているいかが 起きざまに二つ射ぬいて見せる
      const ax = 3630, ay = 6030, ar = B.group({ type: 'gate', name: 'arrow', hold: 4.5, by: 'squid', hit: 58, r: 112, view: [2980, 4240], cx: 3300, cy: ay, lamps: [60, 242, 424, 606].map(d => [ax + d, ay]) });
      B.gate(2206, 6300, 2494, 6310, ar); w.fossils.push({ key: 'arrow', x: ax, y: ay, rot: 0, group: ar, r: 520 });
      B.sleeper('squid', 3010, 6042, { ang: 0 }); B.fishes([[2700, 5990], [2790, 6090], [2900, 5980]]);
      B.floorRow('gorgon', 2720, 3260, 2, 6120, { sc: .62 }); B.ceil('fan', 2960, 5980, { sc: .5 }); B.line('atolla', 2560, 6010, 2560, 6010, 1, { sc: .7 });
      // 断崖の入り口
      B.line('atolla', 2180, 6560, 2560, 6600, 2, { sc: .95 }); B.sleeper('squid', 2060, 6760, { ang: 0 }); B.sleeper('fish', 2340, 6680); B.sleeper('fish', 2640, 6760); B.sleeper('fish', 2760, 6860);
      // 沈んだ客船
      const sx = 1130, sy = 7010, sr = -.075, c = Math.cos(sr), n = Math.sin(sr); w.ships.push({ x: sx, y: sy, rot: sr });
      for (const q of YZ.SHIP_PORTS) { const p = B.add('port', sx + q[0] * c - q[1] * n, sy + q[0] * n + q[1] * c, { sc: 1, rot: sr, flip: 1 }); p.ship = true; }
      B.fishes([[700, 6700], [820, 6640], [980, 6600], [1420, 6560], [1560, 6620]]); B.sleeper('squid', 1240, 6560, { ang: .1 });
      B.floorRow('gorgon', 1760, 1940, 2, 6900, { sc: .9 });
      // サルパの鎖
      B.along('salp', [[2050, 6820], [2260, 7000], [2620, 6990], [2830, 7160]], 92, { follow: true });
      B.along('salp', [[1900, 7760], [2120, 7900], [2380, 7860]], 92, { follow: true });
      // 右の奥まり
      B.floorRow('gorgon', 3500, 3900, 3, 6650, { sc: .9 }); B.line('atolla', 3520, 6480, 3880, 6470, 3, { sc: .85 }); B.fishes([[3600, 6560], [3700, 6600], [3800, 6550]]); B.sleeper('squid', 3960, 6560, { ang: Math.PI });
      // フクロウナギの巣
      w.gulpers.push({ x: 4080, y: 7420, belly: ['fish', 'fish', 'jelly', 'fish', 'fish'], face: -1 });
      B.floorRow('gorgon', 3760, 4220, 3, 7500, { sc: .85 }); B.ceil('fan', 3800, 7300, { sc: .7 }); B.ceil('fan', 4060, 7300, { sc: .8 });
      // 棚の上
      B.floorRow('gorgon', 1800, 1980, 2, 7360, { sc: .85 }); B.fishes([[1830, 7340], [1930, 7290]]); B.floorRow('gorgon', 2960, 3120, 2, 7680, { sc: .85 }); B.fishes([[3000, 7650], [3090, 7590]]);
      // 左下
      B.line('atolla', 900, 8060, 1340, 8080, 3, { sc: .9 }); B.floorRow('gorgon', 900, 1340, 3, 8250, { sc: .9 }); B.fishes([[960, 8180], [1080, 8130], [1200, 8180]]); B.sleeper('squid', 820, 8140, { ang: 0 });
      w.gulpers.push({ x: 1760, y: 8330, belly: ['fish', 'fish', 'squid', 'fish'], face: 1 });
      // 右下（対の灯は断崖の両岸に）
      const g5 = B.group({ type: 'gate', name: 'g5', hold: 4, lamps: [[1960, 8230], [2214, 8420], [2790, 8080]] });
      B.gate(3140, 8180, 3130, 8480, g5);
      B.cloud('nocti', 3640, 8330, 340, 220, 60, 50); B.fishes([[3480, 8330], [3640, 8240], [3780, 8360], [3680, 8440]]); B.sleeper('jelly', 3640, 8340, { ang: 0 });
      // 帯をひくもの
      const rx = 2440, y0 = 6690, y1 = 8560, ls = []; for (let i = 0; i < 9; i++) { const t = i / 8; ls.push([rx, U.lerp(y0 + 30, y1 - 60, t)]); }
      const gr = B.group({ type: 'giant', name: 'ribbon', hold: 6.5, lamps: ls });
      B.gate(2110, 8880, 2500, 8890, gr);
      w.giants.push({ key: 'ribbon', idx: 2, x: rx, y: (y0 + y1) / 2, hx: rx, hy: (y0 + y1) / 2, y0, y1, rot: 0, group: gr, r: 1150, zoom: .56 });
      w.hints.push({ id: 'arrow', x: 3000, y: 6040, r: 520, wait: 1.2, need: s => !ar.done && s.zone === 2, text: '오징어의 빛은 <b>헤엄치는 방향</b>으로 곧게 날아간다. 돌화살을 향해 헤엄치고, 밝힌다' },
        { id: 'gulp', x: 3800, y: 7400, r: 560, need: s => w.gulpers[0].state !== 'free', text: '배 속에서, 누군가 빛나고 있다' },
        { id: 'column', x: rx, y: 7600, r: 900, need: s => !gr.done, text: '띠를 따라, 곧게 올라갈까 내려갈까. 불이 꺼지기 전에, 다음 불을' },
        { id: 'board', x: 2300, y: 8700, r: 430, wait: .1, need: s => s.G.ribbon.state === 'wait', text: '띠의 <b>머리 곁에서 밝히면</b>, 고래 골짜기로. 남긴 불빛에게는 나중에 돌아올 수 있다' });
      // 下り道：樽の門 → 夜光虫の二重らせん（ひと押しで、光が前へ前へと走る）→ 帰りそびれた群れ（列にくわわる）
      const rp = U.polyline(U.spline(YZ.RIDE_PATH.map(q => [q[0], q[1]]), 20)), side = (d, off) => { const p = rp.at(d), nx = -Math.sin(p.ang), ny = Math.cos(p.ang); while (Math.abs(off) > 10 && B.w.sd(p.x + nx * off, p.y + ny * off) < 26) off *= .93; return [p.x + nx * off, p.y + ny * off, p.ang]; };
      for (let d = 540, i = 0; d < 2480; d += 320, i++) for (const q of [-1, 1]) {
        if (i % 2) { const e = side(d, 110 * q); B.add(i % 4 === 1 ? 'comb' : 'atolla', e[0], e[1], { sc: .78 }); }
        else for (let k = -1; k <= 1; k++) { const e = side(d + k * 88, 122 * q); B.add('salp', e[0], e[1], { rot: e[2], flip: 1 }); }
      }
      for (let d = 2640; d < 4960; d += 42) for (const q of [0, Math.PI]) { const e = side(d, 100 * Math.sin(d / 148 + q)); B.add('nocti', e[0], e[1]); }
      for (let d = 5220, i = 0; d < 7100; d += 310, i++) for (const q of [-1, 1]) {
        const e = side(d, 112 * q); if (i % 3 === 0) B.add('atolla', e[0], e[1], { sc: .74 }); else for (let k = 0; k < 2; k++) { const g = side(d + k * 92 - 46, 116 * q); B.add('salp', g[0], g[1], { rot: g[2], flip: 1 }); }
        const f = side(d + 150, (i % 2 ? 62 : 88) * q); B.sleeper(i === 2 && q > 0 ? 'jelly' : i === 4 && q < 0 ? 'squid' : 'fish', f[0], f[1], { ang: f[2] });
      }
    }
  };
  YZ.RIDE_PATH = [[2300, 9000], [2480, 9150], [2900, 9200], [3500, 9150], [4080, 9190], [4430, 9380], [4300, 9640], [3800, 9700], [3100, 9640], [2400, 9700], [1700, 9620], [1000, 9640], [500, 9760], [360, 10040], [560, 10300], [1100, 10480]];

  /* ==================== 四の海：くじらの谷 ==================== */
  const Z4 = {
    shape(B) {
      B.path([[560, 10300, 190], [1100, 10480, 280]]);
      B.ell(2480, 11050, 2230, 860); B.ell(1300, 11150, 1050, 640); B.ell(3700, 11150, 940, 640);
      B.rock(300, 11980, 4600, 11980, 190); B.rockEll(2600, 10260, 420, 60);
    },
    fill(B, w) {
      const wx = 2560, wy = 11330;
      const W = (s, v) => { const T = YZ.WHALE_AT(s, v); return [wx + T[0], wy + T[1]]; };
      // 体のあちこちに残った灯（ひとまとまりずつ起こす）
      const g1 = B.group({ type: 'giant', name: 'w-tail', hold: 5, lamps: [[wx - 2100, wy - 170], [wx - 1720, wy + 30], [wx - 2090, wy + 260]] });
      const g2 = B.group({ type: 'giant', name: 'w-back', hold: 6, lamps: [W(.29, -.10), W(.42, .03), W(.55, .02), W(.68, .02), W(.81, .04)] });
      // ひれは まるく（くらげの輪が ひといきに届く）、のどは まっすぐ（いかの射光が とおりぬける）。どちらも、長い列で なぞっても灯せる
      const fx = wx + 236, fy = wy + 140, nx = wx + 770, ny = wy + 280;
      const g3 = B.group({ type: 'giant', name: 'w-fin', hold: 5, by: 'jelly', cx: fx, cy: fy, lamps: [-90, -18, 54, 126, 198].map(a => [fx + Math.cos(a * Math.PI / 180) * 280, fy + Math.sin(a * Math.PI / 180) * 280]) });
      const g4 = B.group({ type: 'giant', name: 'w-throat', hold: 5, by: 'squid', hit: 44, r: 130, cx: nx + 390, cy: ny - 28, lamps: [0, 1, 2, 3, 4].map(i => [nx + 195 * i, ny - 14 * i]) });
      // めぐりの灯：四つの灯がもどると、からだじゅうに あらわれる。燃えているうちに、どこから・どの順でめぐるかを えらぶ
      const gr = B.group({ type: 'giant', name: 'w-round', hold: 9, free: true, zmin: .42, mag: 1.3, lamps: [[700, 11090], [1760, 10620], [2060, 11600], [3080, 10600], [4300, 11330]] });
      const ge = B.group({ type: 'heart', name: 'w-eye', hold: 99, r: 260, lamps: [W(.795, .56)] });
      w.giants.push({ key: 'whale', idx: 3, x: wx, y: wy, hx: wx, hy: wy, rot: 0, group: ge, parts: [g1, g2, g3, g4], round: gr, r: 2600, zoom: .62 });
      // 谷の生きもの
      B.floorRow('tube', 520, 960, 4, 11500); B.floorRow('snail', 640, 860, 2, 11500); B.floorRow('osedax', 1020, 1260, 3, 11600);
      B.floorRow('tube', 1500, 1900, 3, 11700); B.floorRow('snail', 2000, 2160, 2, 11700); B.floorRow('osedax', 2300, 2560, 3, 11720); B.floorRow('tube', 3300, 3560, 3, 11720); B.floorRow('harp', 3760, 4180, 3, 11500, { sc: .95 }); B.floorRow('osedax', 4260, 4440, 2, 11400);
      B.ceil('fan', 1500, 10500, { sc: .8 }); B.ceil('fan', 1720, 10450, { sc: .9 }); B.ceil('harp', 2160, 10400, { sc: .8 }); B.ceil('harp', 2900, 10380, { sc: .85 }); B.ceil('harp', 3160, 10400, { sc: .8 }); B.ceil('fan', 3560, 10450, { sc: .9 }); B.ceil('fan', 3760, 10500, { sc: .8 });
      B.cloud('nocti', 1250, 10760, 330, 90, 34, 52); B.cloud('nocti', 4060, 10900, 260, 110, 30, 52); B.line('atolla', 2300, 10560, 2560, 10560, 2, { sc: .85 });
      B.fishes([[900, 10800], [1000, 10860], [2060, 10590], [2700, 10560], [2800, 10600], [3440, 10590], [3560, 10650], [600, 11300], [700, 11240]]);
      B.sleeper('jelly', 1500, 10700, { ang: 0 }); B.sleeper('jelly', 3700, 10760, { ang: 0 }); B.sleeper('squid', 1800, 10620, { ang: 0 }); B.sleeper('squid', 3300, 10560, { ang: Math.PI });
      w.gulpers.push({ x: 900, y: 11080, belly: ['fish', 'squid', 'fish', 'jelly', 'fish'], face: 1 });
      for (const x of [580, 1080, 1740, 3420]) { const p = B.floor('snail', x, 11600, { sc: .7 }); w.vents.push({ x: p.bx + 60, y: p.by + 6 }); }
      w.hints.push({ id: 'parts', x: 1300, y: 10800, r: 700, need: () => ![g1, g2, g3, g4].some(g => g.done), text: '너무 커서 한눈에 보이지 않는다. <b>꼬리·등·지느러미·목</b>에 불이 남아 있다' },
        { id: 'fin', x: fx, y: fy, r: 430, wait: 1, need: () => !g3.done, text: '둥글게 늘어선 지느러미의 등불. <b>해파리</b>의 고리라면, 가운데에서 단숨에 닿는다' },
        { id: 'throat', x: nx + 390, y: ny, r: 330, wait: 1, need: () => !g4.done, text: '곧게 늘어선 목의 등불. <b>오징어</b>의 빛이라면, 한 번에 꿰뚫는다' }, { id: 'round', x: wx + 1100, y: wy, r: 5000, wait: 12, need: () => !gr.locked && !gr.done, text: '도는 등불은 다섯. <b>타고 있는 동안에</b>, 모두 잇는다' }, { id: 'eye', x: wx + 1100, y: wy, r: 5000, need: () => !ge.locked && !ge.done, text: '고래의 눈 곁에서, 마지막 불을' });
    }
  };

  YZ.MAPS = [Z1, Z2, Z3, Z4];
  /** 結末のあと、えらんだ海へもどるときの場所 */
  YZ.ENTRY = [null, [2960, 3240], [2350, 6130], [1000, 10470]];
})(typeof window !== 'undefined' ? window : globalThis);
