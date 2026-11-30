/*
 * そこから、そら ― 層と へや と おとしもの
 *
 * 地図の記号（1行20文字・19行。左右の端は岩盤の壁）
 *   #  岩盤（こわれない・支え）      =  ふた石（こわすと上の へやへの穴があく）
 *   d  つち（1回）   s  いし（2回）   S  かたいし（4回）   o  きらら石（2回・きららが多い）
 *   x  はぜ石（こわれると まわりを まきこんで はぜる）   t  おとしもの入りの石
 *   A  くさび（守り主をつなぎとめている）   G  守り主の体   O  ビー玉のバンパー
 *   r  ねっこ（1回）   p  ビー玉ぶくろ   b こうもり   m どろむし   w しずくぐも
 */
(function (root) {
  'use strict';

  // アオ（井戸のカエル）が見つける おとしもの。name はアオの よびかた、real は ほんとうの名前
  const ITEMS = [
    { layer: 0, name: '소용돌이 돌', real: '암모나이트 화석', note: '빙글빙글 안쪽에 누가 살았던 걸까.' },
    { layer: 0, name: '뼈 물고기', real: '물고기 화석', note: '돌 속에서 계속 헤엄치고 있다.' },
    { layer: 0, name: '얼어붙은 빛', real: '수정', note: '차갑지 않다. 신기해.' },
    { layer: 0, name: '둥근 돌기둥', real: '가나메이시(요석)', note: '큰 메기의 머리를 누르고 있던 돌. 더는 흔들리지 않기를.' },
    { layer: 1, name: '새끼줄 무늬 돌', real: '조몬 토기 조각', note: '누군가 손가락으로\n무늬를 낸 것 같다.' },
    { layer: 1, name: '굽은 초록', real: '곡옥', note: '올챙이였을 때의 나와 닮았다.' },
    { layer: 1, name: '뾰족한 검은 유리', real: '흑요석 화살촉', note: '만지면 위험해. 그래도 예뻐.' },
    { layer: 1, name: '눈이 큰 흙사람', real: '토우', note: '눈이 나랑 닮았다. 친구일까?' },
    { layer: 2, name: '구멍 뚫린 동그라미', real: '간에이쓰호 (옛날 돈)', note: '구멍에 손가락을 넣으면 딱 맞는다.' },
    { layer: 2, name: '꽃 달린 막대', real: '비녀', note: '머리에 꽂았더니 조금 대단해진 기분이 든다.' },
    { layer: 2, name: '떼굴떼굴 소리 나는 동그라미', real: '방울', note: '흔들면 우물 안에\n소리가 퍼진다.' },
    { layer: 2, name: '천으로 된 작은 주머니', real: '수신님의 부적', note: '「水」라고 적혀 있다. 우물을 지키고 있었는지도.' },
    { layer: 3, name: '하늘의 알', real: '구슬', note: '안에 파란 줄무늬. 하늘은 이런 색일까?' },
    { layer: 3, name: '그림 그려진 둥근 종이', real: '딱지', note: '뒤에 용사가 그려져 있다.\n강해 보여.' },
    { layer: 3, name: '구슬을 가둔 물병', real: '라무네 병', note: '구슬을 꺼내 주고 싶다.\n그런데 나오지 않는다.' },
    { layer: 3, name: '돌아가는 열쇠', real: '태엽 열쇠', note: '돌리면 무언가 움직이기 시작할 것 같다.' },
    { layer: 4, name: '갈색의 둥근 빛', real: '10엔 동전', note: '건물 그림이 새겨져 있다. 위에는 이런 집이 있는 걸까?' },
    { layer: 4, name: '무언가를 여는 뼈', real: '자전거 열쇠', note: '열 것이 보이지 않는다.' },
    { layer: 4, name: '접힌 종이', real: '편지', note: '', letter: ['우물 개구리 님에게', '하늘은 정말 넓어.', '언젠가 보러 와.'] },
    { layer: 4, name: '모자를 쓴 씨앗', real: '도토리', note: '뿌리 주인의 아이. 위에서 묻어 주자.' }
  ];

  const LAYERS = [
    { name: '잠의 층', sub: '생물 모양을 한 돌이 잠들어 있다', speed: 400 },
    { name: '흙의 층', sub: '새끼줄 무늬 조각이 섞여 있다', speed: 415 },
    { name: '옛날의 층', sub: '돌벽. 누군가 쌓은 흔적이 있다', speed: 430 },
    { name: '조금 옛날의 층', sub: '유리구슬이 여기저기서 빛나고 있다', speed: 445 },
    { name: '뿌리의 층', sub: '흙냄새가 달콤하다. 하늘은 이제 가깝다', speed: 460 }
  ];

  const E = '#..................#';
  function fill(rows) { while (rows.length < 19) rows.push(E); return rows; }

  const CHAMBERS = [
    // ---------------- 第一層 ----------------
    {
      id: '1-1', layer: 0, name: '잠의 바닥', items: [0],
      hint: '마우스로 겨냥해서 클릭.\n빛나는 덩어리는 통째로 떨어진다.',
      map: fill([
        '########====########',
        '#dddddddddddddddddd#',
        '#dddddddddddddddddd#',
        '#dddddddddddddddddd#',
        '#ddd.....dd.....ddd#',
        '#dd......dd......dd#',
        '#...dddddddddddd...#',
        '#...ddtdd..ddddd...#',
        '#....dddd..dddd....#',
        '#.....dd....dd.....#'
      ])
    },
    {
      id: '1-2', layer: 0, name: '반짝돌', items: [1, 2],
      hint: '버튼을 누른 채 기다리면 떨어진 공을 혀로 문다. 놓으면 뱉는다.',
      map: fill([
        '#####====###########',
        '#ssssssssssssssssss#',
        '#sssddddssssssoooss#',
        '#s.b........s.SSSSS#',
        '#s..........s.SStSS#',
        '#s...ssssssss.SSSSS#',
        '#....sostsos.......#',
        '#....ssoosss.......#',
        '#.....sssss........#',
        '#.......b..........#'
      ])
    },
    {
      id: '1-3', layer: 0, name: '큰 메기', guardian: 'namazu', bossItem: 3, items: [],
      hint: '큰 메기는 좌우의 금줄에 매달려 있다. 줄 어딘가를 끊으면…',
      map: fill([
        '########====########',
        '#ddd..A......A..ddd#',
        '#ddd..A......A..ddd#',
        '#ss...AGGGGGGA...ss#',
        '#ss....GGGGGG....ss#',
        '#so....GGGGGG....os#',
        '#s................s#'
      ])
    },
    // ---------------- 第二層 ----------------
    {
      id: '2-1', layer: 1, name: '터짐돌', items: [4],
      hint: '붉은 터짐돌은 주변을 휘말리게 하며 연달아 터진다.',
      map: fill([
        '########====########',
        '#ssssssssssssssssss#',
        '#sddddddxddddddddss#',
        '#sdddddxdddddddddss#',
        '#sddddxddd......dss#',
        '#sdddxdd..ssssssdss#',
        '#sddxd....sotsos..s#',
        '#s.xd.....ssssss...#',
        '#s.m......sssss....#',
        '#s.................#'
      ])
    },
    {
      id: '2-2', layer: 1, name: '선반 방', items: [5, 6],
      hint: '진흙벌레는 틈을 진흙으로 막아 바위를 이어 버린다.',
      map: fill([
        '###########====#####',
        '#ssssssssssssssssss#',
        '#dddddddddddddddddd#',
        '#ddd...............#',
        '#....ssssssssssssss#',
        '#....sssstsssssss..#',
        '#..................#',
        '#sssssssssssss.....#',
        '#.sssssosssssm.....#',
        '#..................#',
        '#......ssssssssssss#',
        '#......ssstsssssss.#',
        '#..........m.......#'
      ])
    },
    {
      id: '2-3', layer: 1, name: '흙거미', guardian: 'tsuchigumo', bossItem: 7, items: [],
      hint: '흙거미는 끊어진 실을 다시 친다. 서둘러 전부 끊자.',
      map: fill([
        '########====########',
        '#sss....A..A....sss#',
        '#sss....A..A....sss#',
        '#ssss...GGGG...ssss#',
        '#ssssAAAGGGGAAAssss#',
        '#sss....GGGG....sss#',
        '#ss..............ss#',
        '#s................s#'
      ])
    },
    // ---------------- 第三層 ----------------
    {
      id: '3-1', layer: 2, name: '매달린 상자', items: [8],
      hint: '단단한 돌은 단단하다. 탄력을 붙여 치면 2배의 힘.',
      map: fill([
        '########====########',
        '#SSSSSSSddddSSSSSSS#',
        '#SSSSSSSddddSSSSSSS#',
        '#S.w..d.dddd.d..w.S#',
        '#S....d..dd..d....S#',
        '#.SSSSd......dSSSS.#',
        '#.StdS........SdoS.#',
        '#.SddS........SddS.#',
        '#.SSSS........SSSS.#'
      ])
    },
    {
      id: '3-2', layer: 2, name: '돌다리', items: [10, 9],
      hint: '커다란 돌다리는 어디서 받쳐지고 있을까?',
      map: fill([
        '####====############',
        '#ssssssssssssssssss#',
        '#sddddddddddddddsss#',
        '#sdddd.ddddd.dddtss#',
        '#sdd............Sss#',
        '#s................s#',
        '#xSSSSSSStSSSSSSS..#',
        '#.SSSSSSSSSSSSSSS..#',
        '#.....w.....w......#'
      ])
    },
    {
      id: '3-3', layer: 2, name: '두레박 떨어뜨리기', guardian: 'tsurube', bossItem: 11, items: [],
      hint: '물통이 떨어진다. 그림자를 보고 피하자.',
      map: fill([
        '########====########',
        '#SSSS...A..A...SSSS#',
        '#SSSS...A..A...SSSS#',
        '#SSd...GGGGGG...dSS#',
        '#SSSddAGGGGGGAddSSS#',
        '#SS....GGGGGG....SS#',
        '#S................S#'
      ])
    },
    // ---------------- 第四層 ----------------
    {
      id: '4-1', layer: 3, name: '구슬 방', items: [12, 13],
      hint: '구슬 주머니를 깨면 구슬이 튀어나와 함께 날뛴다.',
      map: fill([
        '########====########',
        '#dddddddddddddddddd#',
        '#dddpdddddddddpdddd#',
        '#ddddddddtddddddddd#',
        '#ddd..........d.ddd#',
        '#dd...ssssssssd..dd#',
        '#d....ssptpsss....d#',
        '#.....ssssssss.....#',
        '#......ssssss......#',
        '#..................#',
        '#...O..........O...#',
        '#........O.........#'
      ])
    },
    {
      id: '4-2', layer: 3, name: '잡동사니 산', items: [14],
      hint: '박쥐는 눈이 붉게 빛나면 덤벼든다.',
      map: fill([
        '#############====###',
        '#ssssssssssssssssss#',
        '#ddddddddddddddddss#',
        '#dddd.b....d.....ss#',
        '#dd..SSSSSSx......s#',
        '#d...SoSSpS........#',
        '#....StoopS........#',
        '#....SSSSSS........#',
        '#..................#',
        '#............O.....#',
        '#..O...............#'
      ])
    },
    {
      id: '4-3', layer: 3, name: '꼭두각시 장치', guardian: 'karakuri', bossItem: 15, items: [],
      hint: '장치의 몸에 맞히면 구슬을 흘린다.',
      map: fill([
        '########====########',
        '#SSSS..A....A..SSSS#',
        '#SSSS..GGGGGG..SSSS#',
        '#SSS...GGGGGG...SSS#',
        '#SSSSSAGGGGGGASSSSS#',
        '#SS....GGGGGG....SS#',
        '#S................S#',
        '#...O..........O...#',
        '#..................#',
        '#........O.........#'
      ])
    },
    // ---------------- 第五層 ----------------
    {
      id: '5-1', layer: 4, name: '뿌리의 흙', items: [16],
      hint: '뿌리는 약하다. 가는 곳을 끊으면 덩어리째 떨어진다.',
      map: fill([
        '##====##############',
        '#ssssssssssssssssss#',
        '#dddddddddddddddddd#',
        '#dddd..r.....r.dddd#',
        '#d.....r.....r.m.dd#',
        '#.dddddr.....r....d#',
        '#.ddddd..ssssr....d#',
        '#.ddodd..sots.....d#',
        '#..ddd...ssss......#',
        '#...d.....ss.......#'
      ])
    },
    {
      id: '5-2', layer: 4, name: '흙 속의 편지', items: [17, 18],
      hint: '가운데 덩어리는 좌우의 뿌리에 매달려 있다.',
      map: fill([
        '####====############',
        '#ssssssssssssssssss#',
        '#ddddddddddddddSStS#',
        '#dd.b...........SSS#',
        '#d...............SS#',
        '#d................d#',
        '#drrrrrddddddrrrrrd#',
        '#d.....dddtdd.....d#',
        '#......dsssod......#',
        '#.......dddd.......#',
        '#........w.........#'
      ])
    },
    {
      id: '5-3', layer: 4, name: '뿌리의 주인', guardian: 'nekko', bossItem: 19, items: [],
      hint: '뿌리는 자라서 끊어진 곳도 다시 잇는다.',
      map: fill([
        '########====########',
        '#dddd..A....A..dddd#',
        '#dddd..GGGGGG..dddd#',
        '#ddddAAGGGGGGAAdddd#',
        '#ddd...GGGGGG...ddd#',
        '#dd..............dd#',
        '#d................d#'
      ])
    }
  ];

  for (const ch of CHAMBERS) ch.speed = LAYERS[ch.layer].speed + (ch.guardian ? 0 : 0);

  const API = { ITEMS, LAYERS, CHAMBERS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SKS_DATA = API;
})(typeof window !== 'undefined' ? window : this);
