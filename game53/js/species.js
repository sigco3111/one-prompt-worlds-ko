/* 夜光図譜 — 生きものの定義（光の届く距離・図譜の文章）。描画は plates.js / giants.js */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U;

  /*
   * r     … 灯ったとき、隣へ光が飛び移る距離
   * hit   … 光を受けとめる大きさ（大きな生きものほど遠くから届く）
   * delay … 受けとってから灯るまでの間（ドミノのような「ポン、ポン」の間合い）
   * col   … 灯の色
   * w,h   … 絵の大きさ（ワールド単位） / ax,ay … 絵の中の根もと位置（0..1）
   * ly    … 根もとから光の中心までの高さ（h に対する割合）
   * grow  … 'floor' は岩に生える、'float' は水中に漂う
   */
  const K = YZ.KINDS = {
    // --- 一の海：月のとどく浅瀬
    lily: { fig: 1, name: '바다나리', latin: 'Crinoidea', zone: 0, r: 158, hit: 20, delay: .07, col: '#ffb27a', w: 150, h: 210, ax: .5, ay: .97, ly: .74, grow: 'floor', up: 0.82, sway: 9, vars: 3,
      note: '꽃처럼 보이지만 꽃이 아니다. 흐름에 팔을 펼쳐, 떨어져 내리는 빛을 먹는다.' },
    coral: { fig: 2, name: '가지산호', latin: 'Acropora', zone: 0, r: 146, hit: 26, delay: .07, col: '#ff7f8e', w: 170, h: 150, ax: .5, ay: .95, ly: .58, grow: 'floor', up: 0.35, sway: 1.5, vars: 3,
      note: '가지 끝의 알맹이마다 다른 꿈을 꾸고 있다. 불이 들면, 모두 같은 꿈이 된다.' },
    anem: { fig: 3, name: '말미잘', latin: 'Actiniaria', zone: 0, r: 132, hit: 24, delay: .06, col: '#8fe8c8', w: 130, h: 110, ax: .5, ay: .95, ly: .62, grow: 'floor', up: 0.3, sway: 6, vars: 2,
      note: '만지면 오므라든다. 불을 들이면 활짝 핀다.' },
    fan: { fig: 4, name: '부채산호', latin: 'Gorgonia', zone: 0, r: 172, hit: 36, delay: .08, col: '#c58cff', w: 210, h: 210, ax: .5, ay: .97, ly: .56, grow: 'floor', up: 0.5, sway: 6, vars: 2,
      note: '바다가 흔들릴 때 가장 먼저 알아차리는 것은 이 그물눈이다.' },
    pen: { fig: 5, name: '바다깃펜', latin: 'Pennatulacea', zone: 0, r: 144, hit: 18, delay: .06, col: '#ffd76a', w: 90, h: 190, ax: .5, ay: .97, ly: .64, grow: 'floor', up: 0.8, sway: 10, vars: 2,
      note: '누군가 두고 간 깃펜. 아직, 아무것도 쓰이지 않았다.' },

    // --- 二の海：藻の森
    kelp: { fig: 6, name: '자이언트켈프', latin: 'Macrocystis', zone: 1, r: 138, hit: 20, delay: .05, col: '#b7e85a', w: 120, h: 96, ax: .16, ay: .5, ly: 0, grow: 'strand', sway: 6, vars: 2,
      note: '하루에 어른 팔만큼 자란다. 숲은 언제나 어제보다 높다.' },
    comb: { fig: 7, name: '빗해파리', latin: 'Ctenophora', zone: 1, r: 165, hit: 24, delay: .07, col: '#7fe9ff', w: 90, h: 130, ax: .5, ay: .5, ly: 0, grow: 'float', sway: 4, vars: 2,
      note: '여덟 개의 빗으로 물을 빗는다. 빗긴 물은 무지개 빛이 된다.' },
    nocti: { fig: 8, name: '야광충', latin: 'Noctiluca', zone: 1, r: 74, hit: 10, delay: .015, col: '#4fb8ff', w: 46, h: 46, ax: .5, ay: .5, ly: 0, grow: 'float', sway: 5, vars: 3,
      note: '하나로는 보이지 않는다. 놀라면 일제히 빛난다.' },
    basket: { fig: 9, name: '유리해면', latin: 'Euplectella', zone: 1, r: 184, hit: 26, delay: .09, col: '#e9f6ff', w: 100, h: 250, ax: .5, ay: .98, ly: .6, grow: 'floor', up: 0.8, sway: 2, vars: 2,
      note: '유리로 엮은 바구니. 안에 작은 새우 두 마리가 사는 경우가 있다.' },
    ascid: { fig: 10, name: '큰입멍게', latin: 'Megalodicopia', zone: 1, r: 136, hit: 24, delay: .07, col: '#ffc9e4', w: 110, h: 150, ax: .5, ay: .97, ly: .7, grow: 'floor', up: 0.75, sway: 4, vars: 2,
      note: '큰 입을 벌리고 기다린다. 웃는 얼굴처럼 보이는 건 보는 사람 사정이다.' },

    // --- 三の海：大断崖
    salp: { fig: 11, name: '살파', latin: 'Salpida', zone: 2, r: 112, hit: 16, delay: .03, col: '#ff9f5e', w: 78, h: 54, ax: .5, ay: .5, ly: 0, grow: 'float', sway: 3, vars: 2,
      note: '투명한 통들이 손을 잡고 흘러간다. 맨 앞도 맨 뒤도 모른다.' },
    port: { fig: 12, name: '가라앉은 여객선의 창', latin: 'Navis mersa', zone: 2, r: 96, hit: 14, delay: .028, col: '#ffe0a0', w: 44, h: 44, ax: .5, ay: .5, ly: 0, grow: 'fixed', sway: 0, vars: 1,
      note: '아주 오래전에 사라진 불빛. 누군가 돌아오기를 기다리듯, 차례로 켜진다.' },
    gorgon: { fig: 13, name: '거미불가사리', latin: 'Gorgonocephalus', zone: 2, r: 176, hit: 34, delay: .09, col: '#ff8ac0', w: 210, h: 170, ax: .5, ay: .93, ly: .5, grow: 'floor', up: 0.4, sway: 5, vars: 2,
      note: '팔이 둘로 갈라지고, 그 끝이 다시 둘로 갈라진다. 세어 본 사람은 아직 없다.' },
    atolla: { fig: 14, name: '아톨라해파리', latin: 'Atolla', zone: 2, r: 205, hit: 28, delay: .08, col: '#b06bff', w: 130, h: 150, ax: .5, ay: .36, ly: 0, grow: 'float', sway: 6, vars: 2,
      note: '습격받으면 빛의 고리를 돌려 도움을 청한다. 심해의 비상벨.' },

    // --- 四の海：くじらの谷
    tube: { fig: 15, name: '리프티아', latin: 'Riftia', zone: 3, r: 138, hit: 22, delay: .05, col: '#ff5a55', w: 156, h: 190, ax: .5, ay: .97, ly: .78, grow: 'floor', up: 0.8, sway: 5, vars: 3,
      note: '입도 위도 없다. 바다 밑바닥의 따뜻함만으로 살아간다.' },
    harp: { fig: 16, name: '하프해면', latin: 'Chondrocladia', zone: 3, r: 196, hit: 40, delay: .1, col: '#dfe8ff', w: 230, h: 200, ax: .5, ay: .97, ly: .55, grow: 'floor', up: 0.8, sway: 2, vars: 2,
      note: '아무도 뜯지 않는 수금. 불이 지나가면, 딱 한 번 울린다.' },
    osedax: { fig: 17, name: '뼈먹는벌레', latin: 'Osedax', zone: 3, r: 116, hit: 16, delay: .045, col: '#ffa0b8', w: 90, h: 110, ax: .5, ay: .96, ly: .72, grow: 'floor', up: 0.4, sway: 7, vars: 2,
      note: '뼈에 피는 꽃. 큰 목숨이 지나간 자리에서 작은 목숨이 북적인다.' },
    snail: { fig: 18, name: '비늘발고둥', latin: 'Chrysomallon', zone: 3, r: 122, hit: 20, delay: .06, col: '#ffcf6b', w: 96, h: 76, ax: .5, ay: .93, ly: .5, grow: 'floor', up: 0.0, sway: 0, vars: 2,
      note: '철 비늘을 두른 고둥. 뜨거운 물 곁에서 느긋하게 지낸다.' },

    // --- 列にくわわる仲間
    fish: { fig: 19, name: '샛비늘치', latin: 'Myctophidae', zone: 0, r: 106, hit: 12, delay: 0, col: '#8fdcff', w: 50, h: 26, ax: .5, ay: .5, ly: 0, grow: 'fish', vars: 3,
      note: '배에 별자리를 지닌 물고기. 불을 받으면 따라온다.' },
    jelly: { fig: 20, name: '안개해파리', latin: 'Aequorea', zone: 1, r: 106, hit: 16, delay: 0, col: '#7dffb8', w: 66, h: 84, ax: .5, ay: .36, ly: 0, grow: 'fish', vars: 1, ring: 340,
      note: '불이 들면 우산 테두리에서 큰 빛의 고리가 퍼진다. 먼 곳의 친구에게도 잘 보인다.' },
    squid: { fig: 21, name: '반딧불오징어', latin: 'Watasenia', zone: 2, r: 106, hit: 14, delay: 0, col: '#6f9bff', w: 70, h: 32, ax: .5, ay: .5, ly: 0, grow: 'fish', vars: 1, beam: 900,
      note: '불이 들면 헤엄치는 쪽으로 곧게 빛을 쏜다. 어디까지 닿았는지는 자기 자신도 모른다.' },

    // --- 出会うもの
    gulper: { fig: 22, name: '펠리컨장어', latin: 'Eurypharynx', zone: 2, r: 120, hit: 40, delay: .05, col: '#ff9ad0', w: 420, h: 220, ax: .5, ay: .5, ly: 0, grow: 'beast', vars: 1,
      note: '무엇이든 삼키지만 불만은 힘들어한다. 간지러운 모양이다.' },
    anko: { fig: 0, name: '초롱아귀 새끼', latin: 'Himantolophus', zone: 0, r: 176, hit: 18, delay: 0, col: '#ffc46b', w: 92, h: 78, ax: .5, ay: .5, ly: 0, grow: 'hero', vars: 1,
      note: '마지막 불을 하나 지니고 있다. 이름은 토모시.' },

    // --- 紋の灯（門と、巨きなものの体にある）
    lamp: { fig: 0, name: '무늬의 등불', latin: '', zone: 0, r: 152, hit: 18, delay: .05, col: '#ffd98a', w: 0, h: 0, ax: .5, ay: .5, ly: 0, grow: 'lamp', vars: 0, note: '' }
  };
  for (const k in K) { K[k].key = k; K[k].rgb = U.hex(K[k].col); }

  /** 巨きなもの（図版） */
  YZ.GIANTS = [
    { key: 'turtle', plate: 'I', name: '섬을 짊어진 것', latin: 'Chelonia insularis', fig: 23,
      note: '너무 오래 잠들어 있어서 등에 숲이 자랐다. 누구나 섬이라고 생각했다.' },
    { key: 'nautilus', plate: 'II', name: '시간을 감는 것', latin: 'Nautilus aeternus', fig: 24,
      note: '방을 하나 늘릴 때마다 시대가 하나 끝난다. 가장 안쪽 방에는 바다의 시작이 들어 있다.' },
    { key: 'ribbon', plate: 'III', name: '띠를 끄는 것', latin: 'Regalecus lucens', fig: 25,
      note: '바다 밑바닥과 하늘 사이를 잇는 은빛 띠. 끝에서 끝까지 불이 든 것을 본 사람은 없다.' },
    { key: 'whale', plate: 'IV', name: '밤을 삼키는 것', latin: 'Balaena nox', fig: 26,
      note: '바다의 불빛은, 이 이의 심장이었다.' }
  ];

  /** 番外の図版：石になったもの（仲間の力で灯す）と、沈んだ客船（窓をぜんぶ灯すと、思い出して汽笛を鳴らす） */
  YZ.EXTRAS = {
    flower: { key: 'flower', plate: '번외 1', name: '돌꽃', latin: 'Clypeaster saxeus', where: '해초 숲 깊은 곳에서, 고리가 퍼지기를 기다리고 있다.',
      note: '아주 옛 바다의 성게 무리. 가운데에서 퍼지는 빛을 다섯 장의 꽃잎이 기억하고 있었다.' },
    arrow: { key: 'arrow', plate: '번외 2', name: '돌화살', latin: 'Orthoceras saxeum', where: '큰 절벽 앞에서, 곧은 빛을 기다리고 있다.',
      note: '곧게 살다가 곧은 채로 돌이 된 조개. 오징어의, 아주 아주 먼 할아버지.' },
    ship: { key: 'ship', plate: '번외 3', name: '돌아옴을 기다리는 배', latin: 'Navis reditura', where: '불이 모두 모이기를 기다리고 있다.',
      note: '마지막 창에 불이 들었을 때, 멈춰 있던 시계가 하나만큼 나아갔다.' }
  };

  /** 海域 */
  YZ.ZONES = [
    { name: '달이 닿는 얕은 바다', en: 'Mare Primum', y0: -600, y1: 2760 },
    { name: '해초 숲', en: 'Mare Secundum', y0: 2760, y1: 5850 },
    { name: '큰 절벽', en: 'Mare Tertium', y0: 5850, y1: 9500 },
    { name: '고래 골짜기', en: 'Mare Ultimum', y0: 9500, y1: 12200 }
  ];
  YZ.zoneAt = y => { for (let i = 0; i < 4; i++) if (y < YZ.ZONES[i].y1) return i; return 3; };

  /* 絵と配置の両方で使う形：くじらの輪郭と、客船の窓の位置 */
  const WH = YZ.WHALE = { x0: -1750, x1: 1900 };
  const wt = U.polyline(U.spline([[0, 6], [.08, -10], [.2, -120], [.27, -206], [.4, -330], [.55, -418], [.68, -440], [.8, -400], [.9, -300], [.955, -205], [.985, -110], [.998, -30], [1, 10]].map(q => [q[0] * 1000, q[1]]), 14));
  const wb = U.polyline(U.spline([[0, 66], [.08, 90], [.2, 168], [.34, 270], [.5, 372], [.64, 440], [.76, 452], [.87, 392], [.94, 290], [.98, 170], [.996, 70], [1, 10]].map(q => [q[0] * 1000, q[1]]), 14));
  const find = (pl, s) => { let lo = 0, hi = pl.pts.length - 1; const x = s * 1000; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pl.pts[m][0] <= x) lo = m; else hi = m; } const a = pl.pts[lo], b = pl.pts[hi], t = b[0] > a[0] ? U.sat((x - a[0]) / (b[0] - a[0])) : 0; return a[1] + (b[1] - a[1]) * t; };
  WH.top = s => find(wt, s); WH.bot = s => find(wb, s); WH.x = s => U.lerp(WH.x0, WH.x1, s); WH.P = (s, v) => [WH.x(s), U.lerp(WH.top(s), WH.bot(s), v)];
  WH.eye = WH.P(.795, .56); YZ.WHALE_AT = WH.P;
  YZ.SHIP_PORTS = (() => { const o = []; for (let i = 0; i < 17; i++) o.push([-600 + i * 74, 40]); for (let i = 0; i < 15; i++) o.push([-560 + i * 74, -34]); for (let i = 0; i < 11; i++) o.push([-420 + i * 74, -112]); for (let i = 0; i < 6; i++) o.push([-250 + i * 74, -186]); return o; })();
})(typeof window !== 'undefined' ? window : globalThis);
