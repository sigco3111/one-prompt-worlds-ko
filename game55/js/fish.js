// 「星すくいの海」 海の住人。各種の輪郭と動きは 32 × 32 の方眼上で描く。
(() => {
  'use strict';

  const list = [
    ['햇별물고기', '#ffbf42', '노을을 한 모금 삼키고 밤바다를 달린다. 꼬리지느러미 끝에는 작은 불티.'],
    ['박하날치', '#5dfae1', '비 갠 뒤 수면을 낮게 난다. 날개가 물결을 치면, 스르르 박하 향이 퍼진다.'],
    ['벚꽃부채', '#ff9ac2', '보름달 밤, 긴 지느러미를 펼쳐 춤춘다. 벚꽃잎으로 착각한 봄바람이 놀러 온다.'],
    ['귤나비고기', '#ff913b', '하얀 줄무늬는 동료에게 가는 이정표. 어두운 산호 미로에서도 다 같이 돌아갈 수 있다.'],
    ['은방울해파리', '#75efff', '맑은 조류에 흔들리며 피는, 투명한 종. 그 노랫소리는 조개 속에 남는다고 한다.'],
    ['루비용', '#ff6582', '작은 말린 꼬리를 산호에 묶고 거꾸로 잔다. 꿈을 꾸면 관이 붉게 빛난다.'],
    ['눈복어', '#ddfaff', '내리는 눈을 보려고 부풀었다가, 자기 자신도 온통 눈덩이가 되었다.'],
    ['목도리펭귄', '#ffd357', '저마다 다른 목도리 무늬. 목을 움츠리고, 바다에 뜬 얼음 사이에서 낮잠을 잔다.'],
    ['달일각고래', '#d1abff', '얼음 천장에 작은 구멍을 내고 헤엄친다. 그 자취로 별자리처럼 달빛이 새어 든다.'],
    ['새벽아귀', '#fa8ccb', '빛이 닿지 않는 바다 밑에서, 머리의 등불을 아침노을 빛으로 물들여 동료를 깨운다.'],
    ['붓반디', '#ff8550', '해저에 빛의 글자를 적는다. 아무도 읽기 전에, 조류가 살며시 쓸어 간다.'],
    ['겹앵무', '#6dffc1', '껍데기 깊이 간직한 것은, 태어난 날의 바다 소리. 잠 못 드는 밤에 귀를 기울인다.'],
    ['밤하늘가오리', '#75caff', '긴 꼬리로 별을 잇고, 큰 날개로 하늘을 건넌다. 길을 잃은 배 곁을 떠나지 않는다.'],
    ['별무리용', '#ff747c', '별똥별을 쫓아 여행한다. 갈기를 장식하는 것은, 가는 곳마다 주운 별의 조각.'],
    ['별고래', '#af9fff', '날이 밝기 조금 전, 바다의 별을 하늘로 돌려보낸다. 작은 등에서 은하수가 한 줄기 솟아오른다.']
  ].map(([name, color, desc]) => ({ name, color, desc }));

  const N = 32;
  const ink = '#101634', white = '#fffef4', cream = '#fff3b0', yellow = '#ffcb46';
  const pink = '#ff8291', lilac = '#d5abff', cyan = '#95fffb', ice = '#cefff9';
  const cache = list.map(() => ({ ready: new Set() }));
  const palette = new Map();

  function paint(id, frame, blink) {
    const grid = Array.from({ length: N }, () => []);
    const theta = frame * Math.PI / 8;
    const wave = (n = 1, offset = 0) => Math.round(n * Math.sin(theta + offset));
    const a = wave(), b = wave(1, 1.6), c = wave(2), d = wave(2, 1.6);

    const dot = (col, x, y) => {
      if (x >= 0 && x < N && y >= 0 && y < N) grid[y][x] = col;
    };
    const dots = (col, ...points) => {
      for (let i = 0; i < points.length; i += 2) dot(col, points[i], points[i + 1]);
    };
    function line(col, x, y, ...points) {
      for (let i = 0; i < points.length; i += 2) {
        const dx = points[i] - x, dy = points[i + 1] - y;
        const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
        for (let j = 0; j <= steps; j++) {
          dot(col, Math.round(x + dx * j / steps), Math.round(y + dy * j / steps));
        }
        x += dx;
        y += dy;
      }
    }
    function poly(col, ...points) {
      const len = points.length;
      const ys = points.filter((_, i) => i % 2);
      for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
        const xs = [];
        for (let i = 0, j = len - 2; i < len; j = i, i += 2) {
          if ((points[i+1] > y) !== (points[j+1] > y)) {
            xs.push(points[i] + (y - points[i+1]) * (points[j] - points[i]) /
                    (points[j+1] - points[i+1]));
          }
        }
        xs.sort((u, v) => u - v);
        for (let i = 0; i < xs.length; i += 2) {
          for (let x = Math.ceil(xs[i]); x <= xs[i+1]; x++) dot(col, x, y);
        }
      }
      line(col, ...points, points[0], points[1]);
    }
    function oval(col, x, y, w, h = w) {
      for (let i = -h; i <= h; i++) {
        const r = Math.round(w * Math.sqrt(1 - (i / (h + .2)) ** 2));
        for (let j = -r; j <= r; j++) dot(col, x + j, y + i);
      }
    }
    function star(col, x, y, size) {
      if (size < 1) { dot(col, x, y); return; }
      if (size >= 3) oval(col, x, y, 1);
      line(col, x, y - size, x, y + size);
      line(col, x - Math.ceil(size * .75), y, x + Math.ceil(size * .75), y);
      dot(white, x, y);
    }
    function eye(x, y, color = '#5964aa') {
      if (blink) {
        line(ink, x - 1, y, x, y + 1, x + 1, y);
        return;
      }
      oval(ink, x, y, 1, 2);
      dot(white, x, y - 1);
      dot(color, x + 1, y + 1);
    }
    function cheek(x, y, col = pink) {
      line(col, x - 1, y, x + 1, y);
      dot(col, x, y + 1);
    }

    switch (id) {
      case 0: { // 流星の尾
        const shade = '#b63848', red = '#ff632c', amber = '#ff9e18', gold = '#ffdd37';
        poly(shade, 12,16, 6,11+a, 2,10+c, 5,17+a, 2,22+c, 7,21+a);
        poly(red, 12,16, 6,12+a, 2,10+c, 7,17, 2,22+c, 8,20+a);
        line(gold, 2,10+c, 6,12+a, 10,16, 5,19+a);
        line(cream, 2,10+c, 5,11+a);
        line(amber, 9,18, 5,21+a, 2,22+c);
        poly(red, 13,14, 9+b,7+a, 15,8, 23,13);
        line(cream, 9+b,7+a, 15,8, 20,11);
        poly(shade, 13,20, 11+b,24, 16,23, 19,20);
        line(red, 11+b,24, 18,21);
        poly(shade, 9,16, 16,11, 21,10, 26,12, 29,16, 28,19, 24,22, 17,22, 12,19);
        poly(amber, 9,16, 16,11, 21,10, 26,12, 29,16, 28,19, 23,21, 17,21);
        poly(gold, 10,16, 15,12, 21,10, 26,12, 29,16, 26,18, 18,17);
        poly(cream, 17,20, 21,19, 27,18, 29,17, 27,20, 23,21);
        line(white, 12,14, 18,11, 23,11, 26,12);
        line(cream, 10,16, 17,15);
        poly(red, 20,17, 14+b,19+a, 13+b,21+a, 18,20);
        line(gold, 13+b,21+a, 19,18);
        star(white, 17,15, 2 + a);
        eye(24,16, shade);
        cheek(21,18, red);
        dot(shade, 28,17);
        star(gold, 5,6+b, 1 - a);
        star(cream, 7,25+a, 1 + b);
        break;
      }
      case 1: { // 風を切る二対の翼
        const dark = '#1857aa', blue = '#188fc1', green = '#21d8ba', mint = '#69ffd1';
        poly(dark, 11,18, 2,13+c, 5,19+a, 2,26+c, 7,23+a);
        poly(green, 10,18, 2,13+c, 6,19+a, 3,25+c, 8,21);
        line(cyan, 2,13+c, 6,15+a, 9,18);
        line(mint, 2,26+c, 7,21+a);
        poly(blue, 13,16, 17,7-c, 23,4-c, 22,10-a, 20,14);
        line(cyan, 16,10-c, 22,4-c, 21,8-a);
        poly(dark, 8,18, 16,14, 23,12, 27,13, 30,16, 25,20, 15,21);
        poly(green, 8,18, 16,14, 23,12, 27,13, 30,16, 25,19, 18,19);
        line(mint, 12,16, 23,12, 27,13, 29,15);
        poly(ice, 14,19, 23,18, 30,16, 25,19, 20,20);
        line(white, 20,13, 24,12, 27,13);
        eye(25,16, blue);
        cheek(22,18, '#fcb5ac');
        poly(dark, 19,17, 13,18, 7,14+a, 3,6+c, 11,7+c, 17,12+a);
        poly(blue, 19,17, 12,16, 9,13+a, 4,6+c, 12,8+c, 16,12+a);
        poly(mint, 18,16, 8,10+c, 3,6+c, 11,7+c, 15,10+a);
        line(ice, 3,6+c, 10,7+c, 14,9+a, 17,13+a);
        line(cyan, 5,10+c, 16,16);
        line(green, 8,14+a, 14,16);
        poly(blue, 18,19, 15,22, 10,24+b, 13,21, 16,19);
        line(mint, 10,24+b, 17,19);
        dots(white, 19,14, 21,15, 8,19, 12,11+c);
        break;
      }
      case 2: { // 花びらのようなひれ
        const red = '#c3386b', rose = '#ff5f93', light = '#ffa5c6', plum = '#7f357b';
        poly(plum, 15,15, 9,10+a, 4,9+a, 1,12+c, 5,14+a, 3,17+a, 6,18, 2,24+c, 9,22+a);
        poly(rose, 15,15, 9,10+a, 4,9+a, 1,12+c, 6,13+a, 4,16+a, 11,16, 6,18, 2,24+c, 9,20+a);
        line(white, 1,12+c, 5,9+a, 8,10+a, 11,12);
        line(light, 3,16+a, 8,14+a, 14,15);
        line(light, 2,24+c, 6,19+a, 11,17);
        poly(red, 13,14, 13,9+a, 8+b,5+c, 18,5+a, 23,9, 24,13);
        poly(light, 13,9+a, 8+b,5+c, 14,5+a, 19,7, 22,11);
        line(white, 8+b,5+c, 15,5+a, 20,7, 22,9);
        poly(plum, 14,19, 12,24, 7+b,27+a, 16,26, 22,21);
        line(rose, 8+b,27+a, 15,23, 18,20);
        line(light, 8+b,27+a, 15,25, 18,23);
        oval(red, 20,16, 8,6);
        oval(rose, 20,15, 8,5);
        oval(light, 21,15, 7,5);
        poly('#ffe2d9', 15,19, 29,16, 27,19, 23,21, 19,21);
        line(white, 14,13, 18,10, 23,10, 27,12);
        poly(red, 21,17, 19,22, 13+d,25+a, 15,20);
        line(light, 13+d,25+a, 18,19, 20,18);
        line(cream, 16,12, 18,14, 20,12);
        dots(white, 15,15, 18,16, 21,14, 12,15);
        eye(24,15, plum);
        cheek(22,18, rose);
        line(red, 28,16, 29,16);
        star(cream, 25,6+a, 1 + b);
        break;
      }
      case 3: { // 珊瑚の縞模様
        const dark = '#442451', red = '#de4033', amber = '#ff861e', light = '#ffc239';
        poly(dark, 9,16, 4,11+c, 1,12+c, 1,21+c, 4,22+c);
        poly(red, 10,16, 4,12+c, 2,13+c, 2,20+c, 5,20+c);
        line(amber, 3,13+c, 7,16, 3,19+c);
        poly(dark, 10,12, 11,5+a, 16,3+a, 21,4+a, 26,12);
        poly(amber, 11,11, 13,6+a, 17,5+a, 21,6+a, 25,11);
        line(cream, 12,6+a, 17,5+a, 21,6+a);
        poly(dark, 11,21, 11,26+b, 15,28+b, 22,23);
        poly(red, 12,21, 12,25+b, 15,26+b, 21,23);
        oval(dark, 18,16, 11,9);
        oval(red, 18,16, 10,8);
        oval(amber, 18,15, 10,7);
        oval(light, 19,12, 9,3);
        poly(dark, 8,14, 12,10, 10,16, 12,22, 8,19);
        line(ice, 9,14, 8,16, 9,19);
        poly(dark, 16,8, 22,8, 19,14, 19,18, 23,24, 16,24, 13,18, 13,13);
        poly(ice, 17,8, 21,8, 18,14, 18,18, 21,23, 17,23, 14,17, 14,14);
        poly(white, 17,8, 21,8, 18,14, 14,14);
        line('#84b7de', 17,22, 20,22);
        line(cream, 11,11, 14,9, 17,8, 22,8, 26,10);
        poly(dark, 21,17, 15+b,17+a, 14+b,20+a, 17+b,22+a, 21,20);
        poly(red, 20,18, 16+b,18+a, 15+b,20+a, 18+b,21+a, 20,19);
        line(light, 16+b,18+a, 20,18);
        poly('#ffbc62', 22,21, 28,18, 26,21, 23,22);
        eye(24,15);
        cheek(22,18, red);
        dot(dark, 28,17);
        break;
      }
      case 4: { // 釣り鐘と房
        const dark = '#5955ba', blue = '#48a9f4', sky = '#55ebff';
        for (let i = 0; i < 5; i++) {
          const x = 7 + i * 4, q = wave(2, i), r = wave(2, i + 2);
          const end = 25 + (i % 2) * 3 + wave(1, i);
          line(dark, x,14, x+q,19, x+r,end-3, x+q,end);
          line(i%2 ? sky : lilac, x+1,15, x+q+1,19, x+r+1,end-3, x+q+1,end);
          oval(i%2 ? yellow : blue, x+q+1,end, 1);
          dot(i%2 ? white : ice, x+q+1,end-1);
        }
        oval(dark, 15,15+a, 11+b,5);
        for (let i = -2; i <= 2; i++) {
          const x = 15 + i * 5;
          oval(blue, x,16+a, 2,3);
          line(cyan, x-2,17+a, x,19+a, x+2,17+a);
        }
        oval(blue, 15,13+a, 11+b,8);
        oval(sky, 15,12+a, 10+b,7);
        oval(cyan, 15,10+a, 8+b,5);
        oval('#bafcfa', 14,9+a, 6+b,4);
        poly('#8ddcff', 6-b,14+a, 10,10+a, 16,9+a, 22,12+a, 25+b,14+a, 15,15+a);
        line(white, 5-b,14+a, 8-b,8+a, 12,5+a, 18,5+a, 22+b,7+a, 24+b,10+a);
        line(white, 9,9+a, 11,7+a, 13,7+a);
        line(ice, 6-b,16+a, 11,15+a, 19,15+a, 25+b,16+a);
        star(white, 20,9+a, 1 + b);
        eye(13,13+a, dark);
        eye(21,13+a, dark);
        cheek(10,15+a);
        cheek(24,15+a);
        line(dark, 16,14+a, 17,15+a, 18,14+a);
        dots(white, 8,12+a, 11,10+a, 15,10+a, 22,11+a);
        break;
      }
      case 5: { // くるりと巻いた尾と珊瑚の冠
        const dark = '#90225d', ruby = '#e93556', coral = '#ff6174', blush = '#ffb68b';
        poly(dark, 12,9, 6,8+a, 9,12, 4+b,13, 10,16, 8+b,21, 17,15, 19,10);
        line(coral, 6,8+a, 12,9, 10,12, 5+b,13);
        line(pink, 4+b,13, 10,16, 8+b,21);
        poly(dark, 19,11, 12,8, 9,13, 10,20, 14,24, 19,25, 22,22, 20,16);
        oval(ruby, 16,17, 6,7);
        oval(blush, 18,18, 4,5);
        line(cream, 18,15, 21,17, 18,18);
        line(coral, 17,19, 21,19);
        line(coral, 17,21, 20,21);
        const tx = 10 + b, ty = 25 + a;
        oval(dark, tx,ty, 5,4);
        oval(ruby, tx,ty, 5,3);
        oval(null, tx-1,ty, 2);
        line(coral, tx+3,ty-1, tx+3,ty+1, tx,ty+3, tx-4,ty+1, tx-4,ty-1);
        line(blush, tx-4,ty-1, tx-2,ty-3, tx,ty-2, tx+1,ty, tx-1,ty+1);
        poly(dark, 16,18, 9-c,16+a, 6-c,20+a, 11,22, 15,20);
        poly(ruby, 15,18, 9-c,16+a, 6-c,19+a, 11,20, 14,19);
        line(yellow, 6-c,19+a, 9-c,16+a, 15,18);
        oval(dark, 18,10, 7,6);
        oval(coral, 18,9, 7,5);
        poly(ruby, 22,10, 27,11, 29,10, 29,14, 25,13, 18,15);
        poly(blush, 18,14, 25,12, 28,12, 24,13);
        line(cream, 16,5, 22,5, 24,7);
        poly(yellow, 12,7, 9,2, 13,4, 15,1, 17,4, 20,2, 18,6);
        line(cream, 12,7, 18,6);
        dots(white, 9,2, 15,1, 20,2, 13,9, 15,8, 14,11);
        dot(ruby, 15,5);
        eye(21,9, dark);
        cheek(18,12, ruby);
        break;
      }
      case 6: { // 雪の結晶のような針
        const dark = '#4c65b0', blue = '#64bdec', frost = '#bcf5ff';
        poly(dark, 9,16, 2,11+c, 1,15+c, 2,21+c);
        poly(blue, 7,16, 2,12+c, 2,19+c);
        line(frost, 2,12+c, 6,15);
        line(ice, 2,15+c, 5,16);
        for (let i = 0; i < 10; i++) {
          const angle = (i+.5)*Math.PI/5;
          const sx = Math.cos(angle), sy = Math.sin(angle);
          const r = 14 + (i % 2 ? 0 : a);
          poly(i < 5 ? blue : frost, 16 + Math.round(9*sx - 2*sy), 16 + Math.round(9*sy + 2*sx),
            16 + Math.round(sx*r), 16 + Math.round(sy*r), 16 + Math.round(9*sx + 2*sy), 16 + Math.round(9*sy - 2*sx));
        }
        oval(dark, 16,16, 11);
        oval(blue, 16,16, 11,10);
        oval(frost, 16,15, 11,10);
        oval(white, 17,15, 10,9);
        poly(ice, 8,19, 14,21, 21,21, 26,18, 23,22, 18,24, 13,23);
        poly(blue, 6,14, 10,8, 15,6, 21,7, 16,10, 14,9, 12,12, 10,11, 8,16);
        dots(white, 12,8, 8,11, 16,8, 14,9, 10,10);
        dots(blue, 12,14, 15,12, 20,10, 17,9, 13,20, 15,21);
        poly(dark, 13,17, 8,16+c, 6,18+c, 8,20+c, 12,19);
        poly(blue, 13,17, 8,16+c, 7,18+c, 12,18);
        line(white, 8,16+c, 12,17);
        eye(18,15, dark);
        eye(24,15, dark);
        cheek(16,18, pink);
        cheek(25,18, pink);
        oval('#ff9665', 22,18, 1);
        dot(dark, 22,18);
        star(white, 12,10, 1+b);
        break;
      }
      case 7: { // 襟巻きを後ろになびかせて泳ぐ
        const dark = '#282a67', blue = '#3f4cb4', light = '#7f9afa', orange = '#fb7333';
        poly(orange, 11,21, 11,28+a, 14,29+a, 16,23);
        poly(yellow, 12,21, 12,27+a, 15,25);
        poly(orange, 14,23, 20,29-b, 22,27-b, 20,22);
        line(yellow, 15,23, 20,27-b, 21,27-b);
        poly(dark, 22,16, 25,15, 29,18-c, 27,21-c, 22,20);
        line(light, 24,16, 29,18-c);
        oval(dark, 16,17, 8,9);
        oval('#9cd0ff', 17,18, 7,7);
        oval(white, 18,17, 6,7);
        oval(dark, 17,11, 8);
        oval(blue, 17,9, 8,6);
        poly(blue, 15,6, 13,1, 17,3, 20,1, 19,5);
        line(light, 10,7, 14,4, 18,3, 22,4, 24,6);
        oval(ice, 17,12, 5,5);
        oval(white, 16,11, 4,4);
        oval(white, 22,11, 3,4);
        poly(orange, 19,12, 27,11, 23,14, 20,14);
        line(yellow, 19,12, 26,11);
        eye(17,10);
        eye(23,10);
        cheek(14,13);
        poly(orange, 12,16, 7,14-a, 1,16-c, 3,13-c, 1,11-c, 7,10-a, 13,15);
        line(yellow, 1,11-c, 7,10-a, 12,14);
        line(cream, 4,11-c, 5,14-c);
        poly(orange, 9,14, 16,16, 24,14, 24,17, 19,19, 13,18, 9,17);
        line(yellow, 9,14, 16,16, 24,14);
        line(yellow, 9,15, 16,17, 24,15);
        line(cream, 13,15, 16,16, 22,15);
        poly(dark, 11,16, 7,17+a, 3,22+c, 7,23+c, 12,21, 13,18);
        poly(blue, 11,16, 7,17+a, 3,22+c, 8,21+c, 12,18);
        line(light, 4,21+c, 8,17+a, 11,16);
        break;
      }
      case 8: { // 螺旋の角
        const violet = '#735bc0', violet2 = '#9970eb', purple = '#c395ff';
        poly(violet, 11,18, 7,12+a, 1,11+c, 3,15+c, 6,18+a, 2,22+c, 2,24+c, 8,22+a);
        poly(purple, 10,18, 6,13+a, 1,11+c, 7,18+a, 3,22+c, 8,20+a);
        line(white, 1,11+c, 6,12+a, 8,14+a);
        line(lilac, 2,23+c, 6,19+a, 10,18);
        poly(violet2, 9,19, 15,13, 21,12, 25,15, 25,20, 22,24, 17,25, 11,21);
        oval(violet2, 18,17, 7);
        oval(purple, 18,16, 7,6);
        poly(lilac, 9,18, 13,12, 17,10, 22,11, 24,14, 22,14, 20,13, 16,16, 14,15);
        poly(ice, 11,20, 18,20, 25,18, 24,21, 19,24, 16,24);
        line(white, 12,14, 16,11, 20,10, 22,11, 24,14);
        poly('#ef903f', 20,12, 30,2, 24,15);
        poly(yellow, 20,12, 30,2, 23,13);
        line(cream, 20,12, 30,2);
        line(white, 22,10, 25,11);
        line(cream, 25,7, 27,8);
        eye(21,17, violet);
        cheek(18,19, pink);
        line(violet, 23,19, 25,18);
        poly(violet, 16,19, 10+b,24+a, 10+b,26+a, 16,24, 17,21);
        line(purple, 10+b,25+a, 16,20);
        line(white, 10+b,24+a, 15,19);
        star(white, 15,15, 2+b);
        star(cream, 18,6-a, 1-b);
        dots(white, 12,17, 17,12, 18,16, 10,18);
        break;
      }
      case 9: { // 灯りをゆらす
        const blue = '#485acc', violet = '#872ecc', dark = '#302761', rose = '#ff5cb2';
        poly(violet, 10,19, 3,14+c, 1,16+c, 3,19+a, 1,23+c, 4,24+c);
        line(rose, 3,14+c, 9,18, 2,23+c);
        line(lilac, 2,16+c, 6,19+a, 2,21+c);
        poly(blue, 12,14, 7,8+b, 11,10, 11,6+b, 17,12);
        line(lilac, 7,8+b, 11,10, 11,6+b, 16,10);
        oval(dark, 17,19, 10,9);
        oval(violet, 17,19, 10,8);
        oval(blue, 17,17, 10,7);
        line(lilac, 8,15, 13,11, 17,10, 23,11, 26,14);
        line(cyan, 9,14, 13,11, 17,10);
        line(rose, 26,18, 22,20, 17,20, 20,24, 24,24, 27,21);
        poly(ink, 18,20, 23,20, 27,18, 26,22, 23,24, 20,23);
        dots(white, 20,20, 21,20, 21,21, 24,20, 25,19, 25,20, 23,23, 24,22);
        line(pink, 21,23, 22,23);
        eye(21,16, rose);
        cheek(18,18, rose);
        poly(dark, 15,19, 8,21+a, 6,24+c, 11,25+a, 15,22);
        line(rose, 6,24+c, 10,21+a, 15,19);
        line(violet, 9,24+a, 14,21);
        dots(cyan, 11,15, 14,16, 15,13, 10,18, 16,25, 18,26);
        line(blue, 16,10, 17,5+a, 20,2+a, 24+b,2+a, 27+b,6+a);
        line(lilac, 15,10, 16,5+a, 20,2+a, 24+b,2+a, 27+b,6+a);
        oval(rose, 26+b,8+a, 3);
        oval(pink, 26+b,8+a, 2);
        star(cream, 26+b,8+a, 2+b);
        dots(white, 25+b,7+a, 27+b,9+a);
        break;
      }
      case 10: { // 燃える筆の穂先
        const orange = '#ff812e', red = '#db3d48', plum = '#9a2552';
        const flame = '#ffd33b';
        for (let i = 0; i < 5; i++) {
          const x = 11 + i * 3, r = wave(2, i + 1.5), s = wave(2, i);
          const end = ((i === 0 || i === 4) ? 28 : 25) + wave(1, i);
          line(plum, x,19, x+r,23, x+s,end);
          line(orange, x-1,19, x+r-1,23, x+s-1,end);
          if (i === 0 || i === 4) {
            oval(flame, x+s-1,end, 1);
            dot(white, x+s-1,end);
          }
        }
        poly(plum, 15,3, 5-b,10+a, 4-b,14+a, 5-b,17+a, 14,14, 26+b,16+a, 27+b,12+a, 25+b,9+a);
        poly(red, 15,3, 5-b,10+a, 5-b,16+a, 13,12, 26+b,15+a, 26+b,11+a, 24+b,9+a);
        line(flame, 5-b,15+a, 5-b,10+a, 12,5, 16,3, 26+b,11+a, 26+b,14+a);
        line(cream, 6-b,11+a, 9,9);
        line(cream, 25+b,12+a, 22,9);
        poly(red, 10,17, 11,8, 15+a,2, 18,4, 21,8, 22,18);
        oval(red, 16,17, 6);
        poly(orange, 10,15, 11,10, 15+a,2, 19,6, 21,13, 20,18, 13,19);
        oval(orange, 16,16, 6,5);
        poly(flame, 11,12, 12,8, 15+a,2, 19,7, 20,11, 17,9, 16,12, 14,10);
        line(white, 10,13, 12,8, 15+a,2, 18,5);
        line(cream, 13,10, 15,6);
        oval(cream, 17,17, 5,3);
        eye(14,16, red);
        eye(20,16, red);
        cheek(12,18, pink);
        cheek(21,18, pink);
        dot(plum, 17,18);
        dots(white, 17,12, 19,11, 12,12, 16,21);
        star(white, 15,9, 1+b);
        break;
      }
      case 11: { // 巻貝のらせん
        const green = '#28d89b', teal = '#137d83', dark = '#1d4865', mint = '#8bffc0';
        const brass = '#db8135';
        for (let i = 0; i < 5; i++) {
          const x = 26 + wave(2, i), y = 14 + i * 3, w = wave(1, i + 1);
          line(brass, 21,19, x,y+1, x+2,y+2+w);
          line(yellow, 21,18, x,y, x+2,y+1+w);
          dot(cream, x+2,y+1+w);
        }
        oval(teal, 13,14, 11);
        oval(green, 13,13, 10);
        oval(mint, 13,12, 9);
        oval(teal, 13,14, 8);
        oval(green, 12,14, 7);
        oval(dark, 12,13, 5);
        oval(teal, 13,13, 4);
        line(cream, 3,12, 5,7, 10,3, 16,3, 21,6, 23,11);
        line(yellow, 23,15, 21,10, 16,6, 11,6, 6,9, 5,14, 8,19, 13,20, 17,17, 17,12, 14,10, 10,11, 10,14);
        line(mint, 6,14, 8,18, 13,19, 16,16, 16,12, 14,11, 11,12);
        line(cream, 10,14, 12,16, 14,14);
        line(white, 5,10, 7,6, 12,4, 15,4);
        line(white, 10,7, 7,10);
        dots(cyan, 4,17, 6,20, 10,22, 20,13, 18,8);
        star(white, 14,14, 1 + a);
        poly(brass, 12,25, 18,21, 21,13, 25,13, 28,17, 26,23, 21,26, 17,26);
        oval(yellow, 22,20, 5,5);
        oval(cream, 22,19, 5,4);
        poly(mint, 17,18, 20,13, 24,12, 27,13, 28,16, 24,15, 20,16);
        line(white, 18,16, 21,13, 25,12, 27,13);
        eye(23,19, teal);
        cheek(20,21, pink);
        dot(brass, 26,21);
        break;
      }
      case 12: { // たなびく星のひも
        const dark = '#3d3189', blue = '#3351c4', sky = '#468dff', light = '#65dafa';
        line(blue, 15,15, 8,17+a, 4,16+c, 1,13+c);
        line(cyan, 14,15, 8,16+a, 4,15+c, 1,12+c);
        line(sky, 13,16, 9,17+a, 6,21+b, 2,22+d);
        star(yellow, 3,22+d, 2);
        star(ice, 3,13+c, 1);
        poly(dark, 9,15, 13,10+a, 14,5+a, 11,3+c, 18,5+a, 24,10, 26,14);
        poly(sky, 9,15, 15,9+a, 14,5+a, 11,3+c, 18,6+a, 24,11, 26,14);
        line(cyan, 11,3+c, 18,5+a, 23,9, 25,12);
        line(light, 14,6+a, 19,9+a, 20,11);
        poly(dark, 10,15, 19,10, 25,11, 30,16, 26,20, 21,21, 13,18);
        poly(blue, 10,15, 18,10, 25,11, 30,16, 26,19, 20,20, 13,17);
        poly(sky, 10,15, 19,11, 25,11, 29,15, 24,16, 17,15);
        poly(ice, 17,17, 24,18, 30,16, 26,19, 21,20);
        line(cyan, 12,14, 18,11, 24,11, 28,13);
        line(yellow, 26,12, 28,11, 29,9+a);
        line(yellow, 27,19, 29,20, 30,19+a);
        eye(24,15, sky);
        cheek(22,17);
        poly(dark, 12,16, 21,17, 20,22+b, 16,26+b, 8+d,28+b, 12,23, 12,19);
        poly(blue, 12,16, 21,17, 19,22+b, 15,25+b, 8+d,28+b, 12,23);
        poly(sky, 20,17, 20,21+b, 16,25+b, 8+d,28+b, 15,23+b);
        line(cyan, 8+d,28+b, 16,25+b, 20,21+b, 21,17);
        line(light, 10+d,27+b, 15,21+b);
        line(lilac, 12,16, 16,19, 17,15, 20,14);
        dots(white, 11,16, 16,19, 20,14, 18,9+a, 14,21+b);
        star(cream, 17,15, 2 - a);
        break;
      }
      case 13: { // 火花をまとう龍
        const red = '#e32752', dark = '#8e255b', gold = '#ff9a39', rose = '#ff6662';
        poly(dark, 11,22, 7,25+a, 1,22+c, 3,25+c, 1,27+c, 8,28+a, 12,26);
        poly(rose, 11,22, 6,25+a, 1,22+c, 5,26+a, 2,27+c, 8,27+a, 12,25);
        line(yellow, 1,22+c, 6,25+a, 10,22);
        poly(gold, 8,13, 2+b,12+a, 5+b,15+a, 2+b,17+a, 7,20, 13,16);
        line(cream, 2+b,12+a, 5+b,15+a, 2+b,17+a, 5,18);
        oval(dark, 12,20, 7,7);
        oval(red, 12,19, 7,7);
        oval(rose, 12,18, 6,6);
        oval(null, 12,20, 3,3);
        line(yellow, 9,24, 14,24, 16,21, 14,17);
        line(cream, 7,18, 10,14, 15,14);
        line(red, 10,14, 15,14);
        poly(dark, 13,14, 17,9, 22,13, 21,18, 17,21, 15,17, 12,16);
        poly(red, 14,15, 17,9, 21,12, 20,17, 17,20, 17,17);
        line(cream, 15,16, 19,18, 21,14);
        poly(red, 19,12, 10,10+a, 5+b,6+a, 11,7, 7+b,3+a, 14,5, 19,7);
        line(yellow, 5+b,6+a, 10,7, 7+b,3+a, 14,5, 17,7);
        line(rose, 7,8+a, 13,10, 16,9);
        poly(gold, 20,7, 18,1, 23,5, 25,2, 24,8);
        poly(yellow, 15,9, 10,2, 15,5, 15,2, 19,7);
        line(cream, 10,2, 15,5, 15,2, 19,7);
        oval(red, 20,10, 6);
        oval(rose, 20,9, 6,4);
        poly(gold, 20,12, 26,11, 29,10, 29,14, 24,16, 21,15);
        poly(cream, 19,14, 24,14, 29,13, 28,15, 22,16);
        line(yellow, 15,8, 19,5, 23,5, 25,7);
        line(cream, 25,12, 28,8, 30,8+a);
        line(cream, 26,14, 28,17, 27,20+b, 24,21+b);
        eye(22,10, red);
        dot(dark, 28,11);
        cheek(19,12, red);
        star(white, 17,9, 1 + a);
        star(yellow, 9,17, 2 + b);
        star(cream, 20,25-a, 1 - b);
        break;
      }
      case 14: { // 背に銀河をのせた子鯨
        const navy = '#46348b', deep = '#4946cb', blue = '#7460fc', periwinkle = '#9993ff';
        poly(navy, 11,18, 9,11+a, 6,8+c, 1,7+c, 2,11+c, 5,14+a, 1,15+c, 3,18+c, 7,18+a, 12,22);
        poly(blue, 11,18, 8,11+a, 5,8+c, 1,7+c, 4,12+a, 7,14+a, 1,15+c, 6,17+a, 12,21);
        line(cyan, 1,7+c, 6,8+c, 9,11+a, 10,16);
        line(lilac, 1,15+c, 5,14+a, 7,14+a);
        line(periwinkle, 2,9+c, 7,12+a);
        poly(deep, 9,16, 13,13, 18,10, 25,10, 29,13, 30,17, 29,22, 25,25, 18,25, 13,23, 9,19);
        poly(blue, 9,16, 13,13, 18,10, 25,10, 29,13, 30,17, 28,20, 21,20, 15,18, 13,20);
        poly(periwinkle, 12,14, 18,10, 25,10, 29,13, 29,15, 25,13, 20,14, 17,13);
        line(cyan, 10,15, 17,11, 22,10, 26,11, 29,13);
        line(white, 17,11, 23,10, 25,10);
        poly(lilac, 10,19, 17,21, 23,22, 30,19, 29,22, 25,25, 18,25);
        poly('#ffe3ed', 18,22, 25,21, 30,19, 28,22, 25,24, 21,24);
        line(ice, 23,21, 30,19);
        line(navy, 23,20, 26,20, 29,19);
        poly(navy, 19,20, 15,21, 10+b,25+a, 9+b,28+a, 14+b,27+a, 18,24);
        poly(blue, 19,20, 15,21, 10+b,25+a, 9+b,27+a, 15+b,25+a);
        line(cyan, 9+b,28+a, 14+b,26+a, 18,22);
        line(periwinkle, 11+b,25+a, 15,21);
        eye(23,17, blue);
        cheek(21,20);
        dots(white, 11,16, 13,18, 15,14, 18,18, 19,15, 20,12, 26,14);
        star(cream, 15,16, 2+b);
        star(white, 26,13, 1-a);
        line(lilac, 19,9, 18,7, 16,5+a, 13,5+a);
        line(cyan, 19,9, 20,7, 23,4-a, 25,4-a);
        star(yellow, 16,4+a, 2);
        star(cream, 23,4-a, 1+b);
        dots(white, 12,6+a, 19,3+b, 25,6-a, 21,8);
        break;
      }
    }

    // 拡大時にも輪郭が途切れないよう、塗った部分の外側に一層だけ墨を引く。
    const tile = new ImageData(N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        let color = grid[y][x];
        if (!color) {
          if (!grid[y][x-1] && !grid[y][x+1] && !grid[y-1]?.[x] && !grid[y+1]?.[x]) continue;
          color = ink;
        }
        if (!palette.has(color)) {
          const rgb = parseInt(color.slice(1), 16);
          palette.set(color, [rgb >> 16, (rgb >> 8) & 255, rgb & 255, 255]);
        }
        tile.data.set(palette.get(color), (y * N + x) * 4);
      }
    }
    return tile;
  }

  function draw(ctx, id, x, y, size, t = 0, flip = false) {
    if (!cache[id]) return;
    const frame = Math.floor(t * 8) & 15;
    const blink = Math.floor(t * 8 + 7 * id) % 35 === 8;
    const index = frame + (blink ? 16 : 0);
    // ひとつの海の住人につき、通常とまばたきの二段にコマをまとめる。
    const sprites = cache[id];
    const sx = frame * N, sy = blink ? N : 0;
    if (!sprites.ready.has(index)) {
      if (!sprites.sheet) {
        sprites.sheet = document.createElement('canvas');
        sprites.sheet.width = 16 * N;
        sprites.sheet.height = 2 * N;
      }
      sprites.sheet.getContext('2d').putImageData(paint(id, frame, blink), sx, sy);
      sprites.ready.add(index);
    }
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprites.sheet, sx, sy, N, N, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  window.Fish = { list, draw };
})();
