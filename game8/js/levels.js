/*
 * ひつじが いっぴき — 牧場のならび（朝から夜までの一日）
 *   sheep / goats : はじめの位置      walls : 柵 [x1,y1,x2,y2]
 *   ponds : 池 {x,y,rx,ry}            grass : クローバー {x,y,r}
 *   pens  : 小屋 {x,y,w,h,gate:'L|R|T|B',gpos,gw,accept:'any|sheep|goat'}
 *   par   : [星3つの秒数, 星2つの秒数]
 */
(function (root) {
  'use strict';
  function cluster(cx, cy, n, r, seed) {
    var out = [], a = seed || 1;
    for (var i = 0; i < n; i++) {
      a = (a * 9301 + 49297) % 233280;
      var ang = i * 2.39996 + a / 233280, rad = r * Math.sqrt((i + 0.6) / n);
      out.push([Math.round(cx + Math.cos(ang) * rad), Math.round(cy + Math.sin(ang) * rad)]);
    }
    return out;
  }
  var L = [
    {
      name: '처음의 다섯 마리', time: 'morning',
      hint: ['양은 코로에게서 멀어지려 한다.', '뒤로 돌아가서 우리 쪽으로 몰고 가자.'],
      dog: [250, 420],
      sheep: cluster(600, 400, 5, 45, 3),
      pens: [{ x: 1060, y: 300, w: 180, h: 170, gate: 'L', gw: 96 }],
      par: [20, 40]
    },
    {
      name: '좁은 문', time: 'morning',
      hint: ['클릭을 누르고 있는 동안 코로는 달린다.', '달리는 코로에게 놀란 양은 흩어져 버린다. 멀리 돌아가는 데 쓰자.'],
      dog: [120, 400],
      sheep: cluster(330, 430, 8, 60, 5),
      walls: [[700, 78, 700, 310], [700, 430, 700, 690]],
      pens: [{ x: 1040, y: 100, w: 200, h: 165, gate: 'B', gw: 90 }],
      par: [35, 70]
    },
    {
      name: '클로버', time: 'noon',
      hint: ['클로버를 먹기 시작한 양은', '걷는 코로를 신경 쓰지 않는다. ……달리는 코로라면?'],
      dog: [130, 390],
      sheep: cluster(300, 400, 5, 45, 7).concat([[610, 370], [640, 410], [600, 420]]),
      grass: [{ x: 620, y: 395, r: 82 }, { x: 900, y: 580, r: 62 }],
      pens: [{ x: 1060, y: 290, w: 180, h: 180, gate: 'L', gw: 96 }],
      par: [60, 110]
    },
    {
      name: '연못 너머', time: 'noon',
      hint: ['양은 물에 들어가지 못한다. 코로는 헤엄칠 수 있다 (느리게).', '두 갈래로 나뉜 무리를 하나로.'],
      dog: [640, 150],
      sheep: cluster(930, 200, 5, 45, 2).concat(cluster(960, 590, 5, 45, 9)),
      ponds: [{ x: 640, y: 400, rx: 200, ry: 118 }],
      grass: [{ x: 360, y: 610, r: 60 }],
      pens: [{ x: 40, y: 290, w: 180, h: 190, gate: 'R', gw: 96 }],
      par: [105, 190]
    },
    {
      name: '굽은 길', time: 'noon',
      hint: ['구불구불한 울타리 사이를 지나 맨 아래 우리까지.', '서두르지 않고 갈까, 단숨에 달려 빠져나갈까.'],
      dog: [80, 180],
      sheep: cluster(300, 185, 10, 62, 12),
      walls: [[34, 290, 900, 290], [340, 480, 1246, 480]],
      grass: [{ x: 640, y: 425, r: 50 }],
      pens: [{ x: 1060, y: 506, w: 180, h: 178, gate: 'L', gw: 96 }],
      par: [70, 120]
    },
    {
      name: '염소', time: 'evening',
      hint: ['염소는 고집이 세다. 걷는 코로로는 움직이지 않는다.', '달려서 놀라게 하면 코로의 반대쪽으로 곧장 달린다.'],
      dog: [640, 420],
      sheep: cluster(330, 330, 6, 50, 4),
      goats: [[260, 580], [1010, 540], [700, 610]],
      pens: [{ x: 530, y: 100, w: 230, h: 160, gate: 'B', gw: 100 }],
      par: [60, 110]
    },
    {
      name: '가르기', time: 'evening',
      hint: ['양은 왼쪽 우리, 염소는 오른쪽 우리.', '뒤섞인 무리를 어떻게 가를까?'],
      dog: [640, 600],
      sheep: [[600, 340], [650, 330], [690, 370], [620, 400], [580, 380], [670, 420]],
      goats: [[640, 365], [610, 430], [700, 400], [570, 345]],
      pens: [
        { x: 40, y: 280, w: 180, h: 190, gate: 'R', gw: 96, accept: 'sheep' },
        { x: 1070, y: 280, w: 170, h: 190, gate: 'L', gw: 96, accept: 'goat' }
      ],
      par: [80, 150]
    },
    {
      name: '문지기', time: 'dusk',
      hint: ['문 앞 클로버 밭에 염소가 눌러앉아 있다.', '지금까지의 요령을 전부 써서.'],
      dog: [150, 560],
      sheep: cluster(300, 300, 8, 60, 6),
      goats: [[640, 370], [630, 410], [655, 395]],
      walls: [[640, 78, 640, 320], [640, 460, 640, 690]],
      grass: [{ x: 640, y: 390, r: 66 }],
      pens: [{ x: 1050, y: 280, w: 190, h: 200, gate: 'L', gw: 100 }],
      par: [80, 150]
    },
    {
      name: '모두, 어서 와', time: 'night',
      hint: ['곧 밤이다. 남은 건 이게 전부.', '양은 위쪽 우리, 염소는 아래쪽 우리로.'],
      dog: [640, 120],
      sheep: cluster(200, 190, 5, 42, 8).concat(cluster(280, 560, 4, 40, 11), cluster(560, 330, 3, 30, 13)),
      goats: [[440, 600], [600, 170], [930, 330], [960, 380]],
      walls: [[820, 78, 820, 290], [820, 420, 820, 690]],
      ponds: [{ x: 500, y: 470, rx: 120, ry: 70 }],
      grass: [{ x: 200, y: 185, r: 70 }, { x: 700, y: 600, r: 55 }],
      pens: [
        { x: 1030, y: 100, w: 210, h: 185, gate: 'L', gw: 96, accept: 'sheep' },
        { x: 1070, y: 520, w: 170, h: 164, gate: 'L', gw: 96, accept: 'goat' }
      ],
      par: [150, 260]
    }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
  root.LEVELS = L;
})(typeof window !== 'undefined' ? window : globalThis);
