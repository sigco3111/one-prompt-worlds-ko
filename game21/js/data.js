// だれと行く？ — 依頼の地図・ギルド・物語の文
// hmap: 高さ(0-9, a-z)。'.' は谷(足場なし)。tmap: 地面の種類
//   f 石 / g 草 / d 土 / p 板 / m 古い石畳 / x 立てない壁の上 / w 水 / r 流れの速い水 / i 氷 / k 暗い石 / s 砂
(function (root) {
  'use strict';
  const MAPS = {};
  const add = (m) => { MAPS[m.id] = m; };

  // ======================================================================
  // 依頼1　畑あらしの小鬼(退治・はじめての依頼)
  // ======================================================================
  add({
    id: 'm1', name: '밭 망치는 꼬마 도깨비', area: '카자미 언덕 밭',
    W: 13, H: 12,
    hmap: [
      '777777.777777',
      '444444.444444',
      '444444.444444',
      '444444.444444',
      '444444.444444',
      '444444.444444',
      '444444.444444',
      '444444.222222',
      '111111.222222',
      '111111.222222',
      '111111.222222',
      '111111.222222',
    ],
    tmap: [
      'xxxxxx.xxxxxx',
      'ggdggg.gggggg',
      'wwwwww.ggdggg',
      'gggdgg.gggggg',
      'gdgggg.ggggdg',
      'ggggdg.gdgggg',
      'gggggg.gggggg',
      'ggdggg.dddddd',
      'dddddd.dddddd',
      'dddddd.dddddd',
      'dddddd.dddddd',
      'dddddd.dddddd',
    ],
    objs: [
      { k: 'crate', x: 9, y: 8 },
      { k: 'anchor', x: 3, y: 3 },
      { k: 'chest', x: 2, y: 1, coins: 30, say: [['riko', '꼬마 도깨비가 모아 둔 은화다! …한스 아저씨에게 반 돌려줄까']] },
      { k: 'wagon', x: 12, y: 11 },
      { k: 'deco', sub: 'tree', x: 12, y: 1, h: 3 },
      { k: 'deco', sub: 'tree', x: 0, y: 5, h: 3 },
      { k: 'deco', sub: 'pumpkin', x: 7, y: 10, h: 1 },
      { k: 'deco', sub: 'pumpkin', x: 8, y: 11, h: 1 },
      { k: 'deco', sub: 'pumpkin', x: 2, y: 9, h: 1 },
      { k: 'deco', sub: 'pumpkin', x: 4, y: 10, h: 1 },
      { k: 'deco', sub: 'fence', x: 7, y: 7, h: 1 },
    ],
    start: [[10, 10, 3], [11, 9, 3], [9, 10, 3]],
    enemies: [
      { k: 'goblin', x: 2, y: 7, wake: 2 },
      { k: 'goblin', x: 4, y: 6, wake: 2 },
      { k: 'goblin', x: 1, y: 4, wake: 2 },
    ],
    objective: { k: 'kill' },
    goalText: (st, o) => o.done ? '꼬마 도깨비를 쫓아냈다!' : '계단밭 위의 꼬마 도깨비를 쓰러뜨린다(남은 ' + o.left + ')',
    enterSay: [
      ['riko', '여기가 한스 아저씨의 계단밭…. 꼬마 도깨비는 위쪽에 있대'],
      ['gard', '우선 저 나무 상자다. 높은 단 바로 아래로 밀면 발판이 된다'],
    ],
    trig: [
      { id: 'onB', r: [7, 1, 12, 6], say: [['riko', '골짜기 건너편에 쇠고리! 내 갈고리 밧줄이면 닿아']] },
      { id: 'pond', r: [0, 3, 5, 7], flag: 'won1', need: ['freeze'], say: [['sena', '안쪽 연못 너머에 상자가…. 얼리면 건널 수 있어요']] },
    ],
    fightSay: { 1: [['riko', '있다, 꼬마 도깨비다!'], ['gard', '벼랑 끝으로 몰아라. 내가 밀어 떨어뜨리겠다'], ['sena', '얼리면 밀었을 때 미끄러져서 멈추지 않아요']] },
    winSay: { 1: [['riko', '해냈다! 첫 의뢰, 달성이야!']] },
    hints: [
      { done: [9, 5], need: 'push', o: 'o1', mark: [9, 7], text: '높은 단 바로 아래(빛나는 칸)로 나무 상자를 밀면 발판이 된다',
        wrong: '나무 상자는 Z로 되돌릴 수 있다. 높은 단 바로 아래, 빛나는 칸으로 밀면 발판이 된다' },
      { done: [3, 4], need: 'rope', mark: 'o2', text: '골짜기 건너편 쇠고리에 내 갈고리 밧줄을 걸면 건널 수 있어' },
      { done: [2, 1], need: 'freeze', mark: [2, 2], text: '(곁길) 연못을 얼리면 안쪽 상자까지 걸어서 건널 수 있어요' },
    ],
    combatHint: [['gard', '꼬마 도깨비를 벼랑 끝에서 아래 밭으로 밀어 떨어뜨리면 한 방이다'], ['sena', '얼린 뒤에 밀면 멈추지 않고 미끄러져 가요'], ['riko', '붉은 선은 "턴을 끝내면 적이 어떻게 움직이는가". 누가 몇 점 받는지도 나와']],
    bg: { top: '#1c2a4a', mid: '#2a3a5c', bot: '#14182c', ridge: '#1a2238', sky: true },
    music: 'field',
  });

  // ======================================================================
  // 依頼2　見張り塔の角笛(宝物回収)
  // ======================================================================
  add({
    id: 'm2', name: '망루의 뿔피리', area: '카자미 동쪽 망루',
    W: 14, H: 13,
    hmap: [
      '99999999999999',
      '33537775553333',
      '33537775653333',
      '53535555553333',
      '33335555553333',
      '33335555553333',
      '33333333333333',
      '33333333333333',
      '42222222222224',
      '42222222222224',
      '22222222222222',
      '22222222222222',
      '22222222222222',
    ],
    tmap: [
      'xxxxxxxxxxxxxx',
      'ggxgmmmmmmgggg',
      'ggxgmmmmmmgdgg',
      'xpxgmmmmmmgggg',
      'ggggmmmmmmggdg',
      'gdggmmmmmmgggg',
      'ggggggdgggggdg',
      'gggdgggggggggg',
      'xwwwwwwwwwwwwx',
      'xwwwwwwwwwwwwx',
      'gggdggggggggdg',
      'ggggggggdggggg',
      'gggggggggggggg',
    ],
    objs: [
      { k: 'crate', x: 8, y: 2 },
      { k: 'anchor', x: 6, y: 5 },
      { k: 'chest', x: 5, y: 1, item: 'horn', say: [['riko', '있다, 망루의 뿔피리!'], ['gard', '…무겁군. 옛날엔 이걸로 온 마을에 알렸지']] },
      { k: 'door', id: 'dr', x: 1, y: 3 },
      { k: 'target', x: 4, y: 4, on: 'open:dr', label: '과녁을 맞혔다. 오래된 창고의 문이 열렸다' },
      { k: 'chest', x: 0, y: 1, coins: 40, say: [['sena', '망루 사람들의 비상금일까요…']] },
      { k: 'wagon', x: 12, y: 12 },
      { k: 'torch', x: 4, y: 1, fz: 3 },
      { k: 'torch', x: 9, y: 1, fz: 3 },
      { k: 'deco', sub: 'tree', x: 13, y: 6, h: 3 },
      { k: 'deco', sub: 'tree', x: 0, y: 11, h: 3 },
      { k: 'deco', sub: 'rock', x: 12, y: 3, h: 1 },
    ],
    start: [[11, 11, 3], [12, 10, 3], [10, 11, 3]],
    enemies: [
      { k: 'archer', x: 7, y: 4, wake: 6 },
      { k: 'archer', x: 5, y: 3, wake: 6 },
      { k: 'goblin', x: 2, y: 6, wake: 5 },
      { k: 'goblin', x: 11, y: 5, wake: 5 },
      { k: 'goblin', x: 9, y: 7, wake: 5 },
    ],
    objective: { k: 'item', item: 'horn' },
    goalText: (st, o) => o.done ? '뿔피리를 손에 넣었다!' : '탑 꼭대기의 뿔피리를 손에 넣는다',
    enterSay: [
      ['riko', '저게 망루…. 꼭대기에 뿔피리가 있대'],
      ['sena', '앞쪽은 해자네요. 얼리면 건널 수 있어요'],
    ],
    trig: [
      { id: 'tower', r: [0, 6, 13, 7], flag: 'won1', say: [['riko', '탑 중간에 쇠고리! 밧줄로 오를 수 있어']] },
      { id: 'mid', r: [4, 3, 9, 5], say: [['gard', '꼭대기까지 앞으로 2단인가…. 저 대 위의 나무 상자를 떨어뜨리면 발판이 되겠군']] },
    ],
    fightSay: { 1: [['riko', '탑 위에 해골 궁수!'], ['gard', '높은 곳에서 쏘면 아프다. 우선 앞의 꼬마 도깨비부터다']] },
    winSay: { 1: [['sena', '…휴. 높은 곳을 빼앗기면 이렇게 애를 먹는군요']] },
    hints: [
      { done: [6, 7], need: 'freeze', mark: [6, 9], text: '해자 물을 얼리면 얼음 위를 걸어서 건널 수 있어요' },
      { done: [6, 4], need: 'rope', mark: 'o2', text: '탑 중간의 쇠고리에 갈고리 밧줄을 걸자' },
      { done: [5, 2], need: 'push', o: 'o1', mark: [7, 2], text: '대 위의 나무 상자를 꼭대기 단 바로 아래(빛나는 칸)로 떨어뜨리면 발판이 된다',
        wrong: '나무 상자는 Z로 되돌릴 수 있다. 꼭대기 바로 아래의 빛나는 칸으로 떨어뜨리자' },
      { done: [0, 1], need: 'shoot', mark: 'o4', text: '(곁길) 탑 벽의 과녁을 쏘면 왼쪽 옛 창고가 열릴지도' },
    ],
    combatHint: [['riko', '중간의 궁수는 밧줄로 올라가 가까이서 쏘면 좋아'], ['gard', '해자 옆의 적은 밀면 물에 가라앉는다']],
    bg: { top: '#28305a', mid: '#3a4470', bot: '#141a30', ridge: '#1e2644', sky: true },
    music: 'field',
  });

  // ======================================================================
  // 依頼3　石切り場の落盤(救助・トビと出会う)
  // ======================================================================
  add({
    id: 'm3', name: '채석장 낙반', area: '카자미 북쪽 채석장',
    W: 15, H: 14,
    hmap: [
      '999999999999999',
      '6666.5556666666',
      '6666.5556666666',
      '6666.3336666666',
      '3333333333222222'.slice(0, 15),
      '333333333322222',
      '633333333322222',
      '336333333322222',
      '336333333322222',
      '661111111111111',
      '111111111111111',
      '111111111111111',
      '111111111111111',
      '111111111111111',
    ],
    tmap: [
      'xxxxxxxxxxxxxxx',
      'kkkk.fffxxxxxxx',
      'kkkk.fffxxxxxxx',
      'kkkk.fffxxxxxxx',
      'fwwwffffffddddd',
      'ffffffdfffddddd',
      'xfffffffffddddd',
      'ffxfffdfffddddd',
      'ffxfffffffddddd',
      'xxsssssssssssss',
      'sssssssdssssdss',
      'ssdsssssssssss'.padEnd(15, 's'),
      'sssssssssdsssss',
      'sssssssssssssss',
    ],
    objs: [
      { k: 'crate', x: 6, y: 4 },
      { k: 'anchor', x: 3, y: 2 },
      { k: 'fall', x: 2, y: 3, bx: 2, by: 4, label: '폭포가 얼어 바위 턱으로 오를 수 있는 얼음 계단이 되었다' },
      { k: 'crack', x: 1, y: 6, h: 2, on: 'flag:freedMiners', label: '바위가 부서졌다! 광부들의 길이 열렸다' },
      { k: 'chest', x: 7, y: 1, coins: 40, say: [['riko', '채석꾼의 잊은 물건인가?']] },
      { k: 'wagon', x: 13, y: 12 },
      { k: 'deco', sub: 'rock', x: 9, y: 11, h: 1 },
      { k: 'deco', sub: 'rock', x: 4, y: 12, h: 1 },
      { k: 'deco', sub: 'cart', x: 11, y: 9, h: 1 },
      { k: 'torch', x: 6, y: 1, fz: 2 },
      { k: 'torch', x: 9, y: 4, fz: 2 },
    ],
    npcs: [
      { id: 'tb', k: 'tobi', guest: 'tobi', x: 2, y: 2, face: 0,
        foundSay: [['self', '어이! 여기예요! …사, 살았다'], ['self', '발목을 삐어서요. 그래도 발파는 던질 수 있슴다!']],
        safeSay: [['self', '다들, 고맙슴다…!']], onFound: 'wake:2' },
      { id: 'm1', k: 'miner', x: 0, y: 7, found: true, face: 0, name: '광부 보로', safeSay: [['self', '나왔다…! 은혜는 잊지 않겠소']] },
      { id: 'm2', k: 'miner', x: 1, y: 8, found: true, face: 3, name: '광부 단', safeSay: [['self', '짐마차다! 살았다!']] },
    ],
    start: [[12, 11, 3], [11, 12, 3], [13, 10, 3]],
    enemies: [
      { k: 'bat', x: 6, y: 6, wake: 4 },
      { k: 'bat', x: 8, y: 5, wake: 4 },
      { k: 'bat', x: 4, y: 7, wake: 4 },
      { k: 'golem', x: 3, y: 5, wake: 0, grp: 2 },
    ],
    objective: { k: 'rescue', to: [[12, 12], [13, 11], [12, 13], [12, 11], [14, 12], [14, 11], [13, 13], [11, 12], [11, 11]] },
    goalText: (st, o) => o.done ? '셋 모두 구해 냈다!' : '남겨진 사람을 짐마차까지 데려다준다(' + o.n + ' / 3명)',
    enterSay: [
      ['riko', '심하다…바위가 무너졌어. 누구 없나요!'],
      ['narr', '"어이…" 바위 턱 위와 무너진 바위 안쪽에서 소리가 난다'],
    ],
    trig: [
      { id: 'mid', r: [3, 4, 9, 8], say: [['sena', '바위 턱 위에 한 명…. 그리고 왼쪽 바위 안쪽에도'], ['gard', '바위 턱에는 저 대에서라면 밧줄이 닿을 것 같다. 대에는 나무 상자로 올라갈 수 있겠군']] },
    ],
    fightSay: {
      1: [['riko', '박쥐다! 낙반으로 소란을 피운다'], ['sena', '얼리면 떨어져요']],
      2: [['narr', '쿵. 바위 그림자가 일어났다'], ['tb', '바, 바위 인형임다! 무거워서 못 미는 상대도 발파라면 날아감다!']],
    },
    winSay: {
      1: [['gard', '…좋아. 바위 턱의 사람을 먼저 찾자']],
      2: [['tb', '헤헤…제 발파, 도움이 됐슴까?'], ['riko', '됐어, 됐어! 대단해!']],
    },
    hints: [
      { done: [6, 2], need: 'push', o: 'o1', mark: [6, 3], text: '나무 상자를 대 바로 아래(빛나는 칸)로 밀면 대에 오를 수 있다', wrong: '나무 상자는 Z로 되돌릴 수 있다. 대 바로 아래(빛나는 칸)로 밀면 대에 오를 수 있다',
        alt: { need: 'freeze', text: '바위 턱의 폭포를 얼려도 오를 수 있는 얼음 계단이 돼요', mark: 'o3' } },
      { found: 'tb', need: 'rope', mark: 'o2', text: '대에서 바위 턱의 쇠고리로 갈고리 밧줄을 걸자' },
      { flag: 'freedMiners', need: 'blast', mark: 'o4', text: '저 갈라진 바위라면 제 발파로 부술 수 있슴다!(토비를 골라 바위를 민다)' },
      { safe: 'tb', need: 'freeze', mark: 'o3', text: '토비 씨는 밧줄을 못 건너요. 폭포를 얼리면 얼음 계단으로 내려올 수 있어요' },
    ],
    combatHint: [['tb', '바위 인형 옆에서 발파하면 연못으로 날려 보낼 수 있슴다'], ['sena', '바위 인형도 얼리면 밀 때 미끄러져요'], ['riko', '박쥐는 화살로도, 얼려서 떨어뜨려도']],
    bg: { top: '#2a2438', mid: '#3a3048', bot: '#141018', ridge: '#221c2c' },
    music: 'cave',
  });

  // ======================================================================
  // 依頼4　風見の遺跡(調査：四つの装置のうち三つを動かす)
  // ======================================================================
  add({
    id: 'm4', name: '바람개비 유적', area: '북쪽 언덕의 오래된 유적',
    W: 15, H: 15,
    hmap: [
      '999999999999999',
      '777733333337777',
      '777733333337777',
      '777777377777777',
      '777733333335555',
      '333333333335555',
      '333333333335555',
      '333333333335555',
      '333333333335555',
      '333333333334333',
      '333333333333333',
      '333332222233333',
      '333332222233333',
      '333332222233333',
      '333332222233333',
    ],
    tmap: [
      'xxxxxxxxxxxxxxx',
      'xxxxmmmmmmmxxxx',
      'xxxxmmmmmmmxxxx',
      'xxxxxxmxxxxxxxx',
      'xxxxmmmmmmmmmmm',
      'mwwwmmmmmmmmmmm',
      'mwwwmmkmmkmmmmm',
      'mwwwmmmmmmmmmmm',
      'mwwwmmkmmkmmmmm',
      'mwwwmmmmmmmmmmm',
      'mmmmmmmmmmmmmmm',
      'gggggggggggggggg'.slice(0, 15),
      'gmmggggggggggmg',
      'ggggggggggggggg',
      'ggggggggggggggg',
    ],
    objs: [
      { k: 'door', id: 'gate', x: 6, y: 3, h: 4, lamps: ['r1', 'r2', 'r3', 'r4'] },
      { k: 'chest', x: 7, y: 1, item: 'tablet', say: [['sena', '바람개비 석판…! 정말로 있었군요'], ['riko', '글자가 빽빽해. 세나, 읽을 수 있어?'], ['sena', '…조금만요. "큰 거북이 깨어날 때, 골짜기에 바람이 멎는다"']] },
      { k: 'chest', x: 9, y: 2, coins: 50, say: [['riko', '오래된 돈이다! 대장장이 톤보 씨에게 보여 드리자']] },
      { k: 'target', x: 13, y: 1, on: 'rune:r1', label: '과녁을 맞혔다. 문의 첫 번째 등이 켜졌다' },
      { k: 'crystal', x: 0, y: 7, on: 'rune:r2', label: '수정이 얼어붙어 문의 등이 하나 켜졌다' },
      { k: 'block', x: 11, y: 7 },
      { k: 'plate', x: 10, y: 7, on: 'rune:r3', label: '돌 블록이 무게 발판에 올라 문의 등이 하나 켜졌다' },
      { k: 'crack', x: 2, y: 12, h: 2, rubble: false, on: 'rune:r4', label: '봉인석을 부쉈다. 문의 등이 하나 켜졌다' },
      { k: 'wagon', x: 7, y: 14 },
      { k: 'statue', x: 6, y: 6, h: 2 },
      { k: 'statue', x: 9, y: 6, h: 2 },
      { k: 'torch', x: 4, y: 4, fz: 2 },
      { k: 'torch', x: 10, y: 4, fz: 2 },
      { k: 'deco', sub: 'rock', x: 13, y: 12, h: 1 },
      { k: 'deco', sub: 'tree', x: 0, y: 13, h: 3 },
      { k: 'deco', sub: 'tree', x: 14, y: 14, h: 3 },
      { k: 'block', x: 11, y: 5 },
    ],
    start: [[7, 13, 3], [6, 12, 3], [8, 12, 3]],
    enemies: [
      { k: 'golem', x: 5, y: 7, wake: 5 },
      { k: 'golem', x: 9, y: 8, wake: 5 },
      { k: 'archer', x: 12, y: 5, wake: 6 },
      { k: 'archer', x: 3, y: 4, wake: 6, z: 7 },
    ],
    objective: { k: 'runes', need: 3, flags: ['r1', 'r2', 'r3', 'r4'], on: 'open:gate', item: 'tablet' },
    goalText: (st, o) => o.done ? '바람개비 석판을 손에 넣었다!' : st.flags.runesDone ? '문이 열렸다. 안쪽 석판을 손에 넣는다' : '네 장치 중 셋을 움직여 문을 연다(' + o.n + ' / 3)',
    enterSay: [
      ['sena', '여기가 바람개비 유적…. 안쪽 문에 불이 꺼진 돌 넷'],
      ['riko', '과녁, 수정, 무게 발판, 갈라진 돌…. 전부 장치인가'],
    ],
    trig: [
      { id: 'yard', r: [4, 4, 10, 10], flag: 'won1', say: [['sena', '문의 등은 넷. 셋을 켜면 열릴 거예요']] },
    ],
    fightSay: { 1: [['riko', '바위 인형이 움직였다!'], ['gard', '무거운 상대다. 지형을 이용해라']] },
    winSay: { 1: [['riko', '자, 장치를 움직이자! 셋이면 되는 거지?']] },
    hints: [
      { flag: 'r1', need: 'shoot', mark: 'o3', text: '오른쪽 안 높은 벽에 과녁이 있어. 내가 쏘면 등이 켜질지도' },
      { flag: 'r3', need: 'push', o: 'o5', mark: 'o5', text: '오른쪽 단 위의 돌 블록을 아래 무게 발판으로 밀어 떨어뜨리자(단 안쪽에서 민다)', wrong: '블록이 틀어지면 단 위의 다른 블록도 괜찮다. 무게 발판(빛나는 칸) 옆 단 가장자리로 붙여서 안쪽에서 밀어 떨어뜨리자' },
      { flag: 'r3', need: 'blast', o: 'o5', mark: [12, 7], text: '돌 블록 안쪽에서 발파하면 아래 무게 발판으로 날려 떨어뜨릴 수 있슴다', wrong: '블록이 틀어지면 다른 블록으로. 발판 옆 단 가장자리로 붙여서 안쪽에서 발파임다' },
      { flag: 'r2', need: 'freeze', mark: 'o4', text: '왼쪽 연못 섬에 서리 수정. 제가 얼리면 등이 켜질 거예요' },
      { flag: 'r4', need: 'blast', mark: 'o7', text: '앞쪽 왼쪽의 갈라진 봉인석. 제 발파로 부술 수 있슴다' },
      { flag: 'runesDone', mark: [6, 3], text: '셋이 켜지면 문이 열릴 거야. 움직일 수 있는 장치를 찾자' },
      { item: 'tablet', mark: 'o1', text: '문이 열렸다! 안쪽 석판을 가지러 가자' },
    ],
    combatHint: [['gard', '바위 인형은 평평한 곳에서는 못 민다. 단 가장자리나 연못 옆이라면 밀어 떨어뜨릴 수 있다'], ['tb', '바위 인형도 폭풍이라면 날아감다. 연못 옆으로!'], ['sena', '바위 인형은 연못에 떨어뜨리면 가라앉아요']],
    bg: { top: '#24304a', mid: '#34405e', bot: '#121626', ridge: '#1c2438', sky: true },
    music: 'ruins',
  });

  // ======================================================================
  // 依頼5　川辺の村の米倉(防衛)
  // ======================================================================
  add({
    id: 'm5', name: '강변 마을의 쌀창고', area: '카자미 강 마을',
    W: 15, H: 15,
    hmap: [
      '444444444444444',
      '444444444444444',
      '444444444444444',
      '333333333333333',
      '333333333333333',
      '222232222222222',
      '222232222222222',
      '553333333333555',
      '553333333333555',
      '553333333333555',
      '553333333333555',
      '333333333333333',
      '333333333333333',
      '333333333333333',
      '333333333333333',
    ],
    tmap: [
      'ggdgggggggdgggg',
      'ggggggdgggggggg',
      'gdggggggggggdgg',
      'ggggdggggggggdg',
      'gggggggggdggggg',
      'rrrrprrrrrrfrrr',
      'rrrrprrrrrrfrrr',
      'ffggpgggggggfff',
      'ffggggdgggggfff',
      'ffgggggggggdfff',
      'ffgdggggggggfff',
      'ggggggggdgggggg',
      'gggggggggggdggg',
      'ggdgggggggggggg',
      'ggggggggggggggg',
    ],
    objs: [
      { k: 'deco', sub: 'granary', x: 7, y: 12, h: 3 },
      { k: 'boulder', x: 1, y: 7 },
      { k: 'boulder', x: 12, y: 8 },
      { k: 'deco', sub: 'house', x: 2, y: 13, h: 3 },
      { k: 'deco', sub: 'house', x: 12, y: 13, h: 3 },
      { k: 'deco', sub: 'tree', x: 0, y: 0, h: 3 },
      { k: 'deco', sub: 'tree', x: 14, y: 1, h: 3 },
      { k: 'deco', sub: 'tree', x: 6, y: 0, h: 3 },
      { k: 'deco', sub: 'fence', x: 5, y: 12, h: 1 },
      { k: 'deco', sub: 'fence', x: 9, y: 12, h: 1 },
      { k: 'wagon', x: 14, y: 14 },
    ],
    start: [[7, 9, 3], [6, 9, 3], [8, 9, 3]],
    enemies: [
      { k: 'raider', x: 3, y: 1, wake: 99 },
      { k: 'raider', x: 5, y: 2, wake: 99 },
      { k: 'raider', x: 11, y: 1, wake: 99 },
      { k: 'raider', x: 13, y: 2, wake: 99 },
    ],
    waves: [
      { turn: 3, text: '두 번째 파도!', units: [{ k: 'raider', x: 2, y: 0 }, { k: 'raider', x: 12, y: 0 }, { k: 'raider', x: 6, y: 1 }, { k: 'archer', x: 8, y: 2 }], say: [['riko', '또 왔다! 강 건너편!']] },
      { turn: 5, text: '마지막 파도!', units: [{ k: 'raider', x: 4, y: 0 }, { k: 'raider', x: 10, y: 0 }, { k: 'raider', x: 7, y: 1 }, { k: 'raider', x: 13, y: 1 }, { k: 'goblin', x: 1, y: 2 }], say: [['gard', '이게 마지막이다. 버텨라!']] },
    ],
    raid: { cells: [[6, 12], [8, 12], [7, 11], [7, 13]], sacks: 3 },
    objective: { k: 'defend' },
    startFight: 1,
    goalText: (st, o) => { if (o.done) return '쌀창고를 지켜냈다!'; const w = st.waves.filter(q => !q.done).length; return '쌀창고의 쌀가마를 지킨다(남은 ' + o.sacks + ' 가마)' + (w ? '　다음 파도까지 ' + Math.max(0, (st.waves.filter(q => !q.done)[0].turn - st.turn)) + ' 턴' : '　마지막 파도'); },
    enterSay: [
      ['riko', '강 건너에서 도둑 꼬마 도깨비가 온다…!'],
      ['narr', '도둑 꼬마 도깨비는 쌀창고로 일직선. 방해하는 자만 때린다'],
    ],
    fightSay: { 1: [['gard', '건널목은 다리와 오른쪽 징검돌. 거기서 막는다'], ['riko', '붉은 선 끝이 꼬마 도깨비의 목적지야']] },
    winSay: { 1: [['riko', '지켜냈다!'], ['narr', '마을 사람들이 쌀창고 뒤에서 나왔다']] },
    hints: [],
    combatHint: [['gard', '다리 위의 꼬마 도깨비는 밀면 강으로 떨어진다. 내가 다리에 서면 막을 수 있다'], ['tb', '다리 위에서 발파하면 한꺼번에 강으로 날려 보낼 수 있슴다'], ['sena', '다리 위에서 얼리면 뒤의 꼬마 도깨비도 지나가지 못해요'], ['riko', '좌우 벼랑 위의 큰 바위는 밀면 굴러서 줄을 쓰러뜨려']],
    bg: { top: '#2a3c5c', mid: '#3e5478', bot: '#16202e', ridge: '#1e2c44', sky: true, sunset: true },
    music: 'battle2',
  });

  // ======================================================================
  // 依頼6　岩喰い大亀(強敵討伐・第一章のしめくくり)
  // ======================================================================
  add({
    id: 'm6', name: '바위 먹는 큰 거북', area: '바람개비 골짜기의 원형 무대',
    W: 15, H: 15,
    hmap: [
      '999999999999999',
      '666666666666666',
      '666666666666666',
      '666666666666666',
      '444444454444444',
      '444444444444444',
      '444444444444444',
      '444444444444444',
      '322222222222223',
      '222222222222222',
      '222200000002222',
      '222200000002222',
      '222200000002222',
      '222222212222222',
      '222222222222222',
    ],
    tmap: [
      'xxxxxxxxxxxxxxx',
      'kkkkkkkkkkkkkkk',
      'kkgkkkkkkkkkgkk',
      'kkkkkkkkkkkkkkk',
      'gggggggfggggggg',
      'gggdggiiiggdggg',
      'ggggggiiigggggg',
      'gdggggggggggdgg',
      'fmmmmmmmmmmmmmf',
      'mmmmmmmmmmmmmmm',
      'mmmmsssssssmmmm',
      'mmmmsssssssmmmm',
      'mmmmsssssssmmmm',
      'mmmmmmmfmmmmmmm',
      'mmmmmmmmmmmmmmm',
    ],
    objs: [
      { k: 'boulder', x: 4, y: 3 },
      { k: 'boulder', x: 10, y: 3 },
      { k: 'pillar', x: 2, y: 6 },
      { k: 'pillar', x: 12, y: 6 },
      { k: 'wagon', x: 13, y: 14 },
      { k: 'torch', x: 1, y: 1, fz: 2 },
      { k: 'torch', x: 13, y: 1, fz: 2 },
      { k: 'torch', x: 3, y: 9, fz: 2 },
      { k: 'torch', x: 11, y: 9, fz: 2 },
    ],
    start: [[7, 7, 3], [5, 7, 3], [9, 7, 3]],
    enemies: [
      { k: 'turtle', x: 7, y: 2, boss: true, wake: 99 },
      { k: 'goblin', x: 2, y: 5, wake: 99 },
      { k: 'goblin', x: 12, y: 5, wake: 99 },
    ],
    waves: [
      { turn: 4, text: '졸개가 왔다!', units: [{ k: 'bat', x: 2, y: 2, z: 8 }, { k: 'bat', x: 12, y: 2, z: 8 }, { k: 'goblin', x: 7, y: 1 }] },
    ],
    objective: { k: 'boss' },
    startFight: 1,
    goalText: (st, o) => o.done ? '바위 먹는 큰 거북을 쓰러뜨렸다!' : '바위 먹는 큰 거북을 쓰러뜨린다(체력 ' + o.hp + ')　단에서 떨어뜨리면 뒤집힌다',
    enterSay: [
      ['narr', '골짜기 한가운데 원형 무대에서 바위 같은 등껍질이 느릿느릿 움직였다'],
      ['sena', '석판 그대로네요…. 등껍질은 화살도 폭풍도 튕겨 내요. 하지만 뒤집으면'],
    ],
    fightSay: { 1: [['gard', '단에서 떨어뜨리면 뒤집힐 거다'], ['riko', '뒤집히면 다 같이 배를 노리자!']] },
    winSay: { 1: [['riko', '해냈다…! 큰 거북, 쓰러뜨렸어!'], ['gard', '…훌륭하다. 셋 모두']] },
    hints: [],
    combatHint: [['gard', '큰 거북을 단 가장자리로 유인해라. 2단 이상 떨어뜨리면 뒤집힌다'], ['sena', '얼리면 밀 때 미끄러져 단에서 떨어져요'], ['tb', '무거운 큰 거북도 폭풍이라면 날아감다! 단 가장자리에서!'], ['riko', '뒤집힌 큰 거북은 다음 턴 움직일 수 없다. 배에는 화살도 먹혀'], ['gard', '윗단의 큰 바위를 굴려 부딪혀도 뒤집힌다']],
    bg: { top: '#3a2a4a', mid: '#4a3858', bot: '#18121e', ridge: '#2a1e34', sky: true, sunset: true },
    music: 'boss',
  });

  // ======================================================================
  // ギルドの広間(拠点)
  // ======================================================================
  const HUB = {
    id: 'hub', name: '바람개비 길드', W: 12, H: 10,
    hmap: [
      '666666666666',
      '611111111111',
      '611111111111',
      '611111111111',
      '611111111111',
      '611111111111',
      '611111111111',
      '611111111111',
      '611111111111',
      '611111111111',
    ],
    tmap: [
      'xxxxxxxxxxxx',
      'xppppppppppp',
      'xppppppppppp',
      'xppppppppppp',
      'xppppppppppp',
      'xppppppppppp',
      'xppppppppppp',
      'xppppppppppp',
      'xppppppppppp',
      'xppppppppppp',
    ],
    objs: [
      { id: 'board', k: 'deco', sub: 'board', x: 3, y: 1, h: 3 },
      { id: 'shelf', k: 'deco', sub: 'shelf', x: 6, y: 1, h: 3 },
      { id: 'counter1', k: 'deco', sub: 'counter', x: 9, y: 2, h: 1 },
      { id: 'counter2', k: 'deco', sub: 'counter', x: 10, y: 2, h: 1 },
      { id: 'hearth', k: 'deco', sub: 'hearth', x: 1, y: 4, h: 3 },
      { id: 'desk', k: 'deco', sub: 'desk', x: 2, y: 8, h: 1 },
      { id: 'table1', k: 'deco', sub: 'table', x: 5, y: 5, h: 1 },
      { id: 'table2', k: 'deco', sub: 'table', x: 8, y: 7, h: 1 },
      { id: 'anvil', k: 'deco', sub: 'anvil', x: 10, y: 6, h: 1 },
      { id: 'banner', k: 'deco', sub: 'banner', x: 9, y: 1, h: 3 },
      { id: 'barrel', k: 'deco', sub: 'barrel', x: 11, y: 5, h: 1 },
    ],
    start: [[6, 8, 3]],
    bg: { top: '#1a1424', mid: '#221a2c', bot: '#0e0a14', ridge: '#140e1c', indoor: true },
  };

  // ギルドにいる人(出てくる条件つき)。pos は広間の升
  const PEOPLE = [
    { id: 'mimoza', k: 'mimoza', name: '미모자', role: '접수대', x: 9, y: 1, face: 1, when: () => true },
    { id: 'dora', k: 'dora', name: '도라', role: '길드 마스터', x: 1, y: 8, face: 0, when: () => true },
    { id: 'tonbo', k: 'tonbo', name: '톤보', role: '대장장이', x: 11, y: 6, face: 2, when: () => true },
    { id: 'p_gard', k: 'gard', name: '갈드', x: 4, y: 5, face: 0, when: () => true, hero: 'gard' },
    { id: 'p_sena', k: 'sena', name: '세나', x: 2, y: 3, face: 0, when: () => true, hero: 'sena' },
    { id: 'p_tobi', k: 'tobi', name: '토비', x: 7, y: 7, face: 0, when: (p) => p.roster.includes('tobi'), hero: 'tobi' },
    { id: 'hans', k: 'hans', name: '한스', role: '밭 주인', x: 6, y: 5, face: 2, when: (p) => !!p.done.m1 },
    { id: 'kid', k: 'kid', name: '펙', role: '마을 아이', x: 4, y: 2, face: 3, when: (p) => !!p.done.m2 },
    { id: 'bolo', k: 'miner', name: '보로', role: '광부', x: 8, y: 8, face: 3, when: (p) => !!p.done.m3 },
    { id: 'dan', k: 'miner', name: '단', role: '광부', x: 9, y: 7, face: 2, when: (p) => !!p.done.m3 },
    { id: 'elder', k: 'elder', name: '요시노', role: '강변 마을 촌장', x: 7, y: 4, face: 1, when: (p) => !!p.done.m5 },
  ];

  // 会話(新しい順に条件を見る。first は一度だけの話)
  const TALK = {
    mimoza: [
      { when: (p) => p.chapterDone, text: ['후후, 제1장 끝…이라니. 리코의 의뢰첩은 아직 빈 페이지가 한가득이야'] },
      { when: (p) => p.done.m4 && p.done.m5 && !p.done.m6, text: ['큰 거북 건은 길드 전체의 관심사야. 조심해'] },
      { when: (p) => p.roster.includes('tobi'), text: ['토비의 등록은 끝내 뒀어. 의뢰판에 새 의뢰가 세 개나! 누구와 갈지 고민되겠네'] },
      { when: (p) => p.done.m2, text: ['다른 세 사람 조는 모두 먼 의뢰를 나가 있어. 북쪽 고개로 간 "회색 늑대" 조는 아직 소식이 없네', '마을 근처 의뢰는 한동안 리코 일행이 믿을 구석이야'] },
      { when: (p) => p.done.m1, text: ['의뢰판 봤어? 의뢰를 해내면 새 의뢰가 도착해'] },
      { when: () => true, text: ['바람개비 길드에 잘 왔어! …라고, 리코는 이미 알고 있지. 의뢰는 뒤쪽 의뢰판에서'] },
    ],
    dora: [
      { when: (p) => p.chapterDone, text: ['북쪽 고개 너머에서 편지가 왔다. "바람이 멎은 골짜기가 또 있다"고 하더군', '…뭐, 오늘 밤은 마시자. 이야기는 내일 계속하고'] },
      { when: (p) => p.rank >= 3, text: ['실력자인가. 갈드, 자네와 조를 짜던 때가 생각나는군', '큰 거북 소문은 들었지. 준비되면 다녀와'] },
      { when: (p) => p.roster.includes('tobi'), text: ['토비는 광산 마을의 발파공이야. 거칠어 보여도 일은 꼼꼼해', '셋이서 가는 건 변함없어. 누구를 데려갈지는 네가 정해'] },
      { when: (p) => p.rank >= 2, text: ['어엿한 패가 잘 어울리는걸. 의뢰 등급도 올라갈 거야'] },
      { when: () => true, text: ['리코, 오늘부터 정식 모험가네. 세 명이 한 조가 우리 규칙이야', '갈드와 세나는 마침 손이 비어 있어. 사이좋게 지내'] },
    ],
    tonbo: [
      { when: () => true, text: ['어이, 리코. 의뢰로 번 은화로 동료의 장비를 단련해 주마'] },
    ],
    gard: [
      { when: (p) => p.chapterDone, text: ['좋은 의뢰뿐이었어. …다음엔 어디로 가?'] },
      { when: (p) => p.done.m6, text: ['큰 거북이라. 내가 젊을 땐 그런 건 만난 적이 없다'] },
      { when: (p) => p.up.gauntlet, text: ['이 건틀릿이라면 바위 인형이라도 밀어낼 수 있지. 톤보 녀석, 일을 잘하는군'] },
      { when: (p) => p.roster.includes('tobi'), text: ['토비의 발파라. 내 "밀기"와 비슷한 듯하지만 다르다. 한 번에 모조리 날려 버리지'] },
      { when: (p) => p.done.m1, text: ['도라와는 옛날에 조를 짰었다. 그 녀석에게 "허리 조심해"라는 말을 듣는 나이가 되었구나'] },
      { when: () => true, text: ['나는 갈드. 무거운 걸 움직이는 게 일이다. 잘 부탁한다, 리코'] },
    ],
    sena: [
      { when: (p) => p.chapterDone, text: ['석판에는 아직 못 읽는 글자가 많아요. …뒷이야기를 같이 읽으러 가지 않을래요'] },
      { when: (p) => p.done.m4, text: ['바람개비 석판…. 이 마을의 풍향계도 옛사람의 장치였는지도 몰라요'] },
      { when: (p) => p.up.staff, text: ['얼음 결정 지팡이라면 마른 바닥에도 얼음을 만들 수 있어요. 발판도 벽도 돼요'] },
      { when: (p) => p.roster.includes('tobi'), text: ['토비 씨의 폭풍, 계산해 봤어요. 위아래 좌우로 한 칸씩. …예쁜 모양이에요'] },
      { when: () => true, text: ['세나예요. 학원에서 오래된 유적을 조사하고 있어요. …모험은 아직 두 번째예요'] },
    ],
    tobi: [
      { when: (p) => p.chapterDone, text: ['길드는 매일이 축제임다! 다음 의뢰도 불러 주세요'] },
      { when: (p) => p.up.bigbomb, text: ['큰 발파는 두 칸까지 날아감다. …제 입으로 말하긴 뭣하지만 대단함다'] },
      { when: () => true, text: ['토비임다! 채석장에서 구해 준 은혜, 발파로 갚겠슴다', '…높은 데는 조금만 무서움다'] },
    ],
    hans: [{ when: () => true, text: ['밭은 완전히 원래대로야. 보답으로 제일 큰 호박을 가져왔어. 선반에 장식해 줘'] }],
    kid: [
      { when: (p) => p.roster.includes('tobi'), text: ['토비 형, 발파 보고 싶어요! 쾅 하는 거요!'] },
      { when: () => true, text: ['나는 펙이야! 크면 리코 누나 같은 모험가가 될 거야'] },
    ],
    bolo: [{ when: () => true, text: ['당신들이 없었으면 지금쯤 바위 속이었을 거요. 채석장 사람들 다 같이 건배하러 왔소'] }],
    dan: [{ when: () => true, text: ['토비 녀석, 길드에 들어갔다며? 그 녀석 발파는 마을 제일이지'] }],
    elder: [{ when: () => true, text: ['쌀창고를 지켜 줘서 고맙습니다. 마을에서 감사의 깃발을 가져왔어요'] }],
  };

  // ---------- 依頼板 ----------
  // need: どの力があると進めやすいか(画面に出す事前情報)。say: 仲間のひとこと(だれと行くかの手がかり)
  const REQUESTS = [
    {
      id: 'm1', map: 'm1', title: '밭 망치는 꼬마 도깨비', kind: '퇴치', client: '밭 주인 한스', area: '카자미 언덕 밭', stars: 1,
      text: '우리 계단밭에 꼬마 도깨비가 세 마리나 눌러앉았어. 호박은 갉아 먹고 울타리는 부수고…. 쫓아내 줘!',
      goal: '계단밭 위의 꼬마 도깨비를 3마리 쓰러뜨린다', reward: { coins: 80, merit: 1 }, trophy: 'pumpkin',
      features: ['높은 단', '골짜기', '연못'], need: '밀기, 갈고리 밧줄, 얼리기, 전부 쓸 데가 있어',
      unlock: () => true, fixed: true,
      say: { gard: '첫 의뢰구나. 어깨에 힘 빼고 다녀와', sena: '잘 부탁드립니다, 리코 씨' },
    },
    {
      id: 'm2', map: 'm2', title: '망루의 뿔피리', kind: '보물 회수', client: '마을 유지', area: '카자미 동쪽 망루', stars: 1,
      text: '동쪽의 오래된 망루에 마을의 뿔피리가 그대로 남아 있소. 해골 궁수가 어슬렁거리고 있지. 뿔피리를 가져와 주었으면 하오.',
      goal: '탑 꼭대기의 뿔피리를 손에 넣는다', reward: { coins: 120, merit: 1, item: 'rope2' }, trophy: 'flag',
      features: ['해자', '높은 탑', '해골 궁수'], need: '해자를 건너기, 탑 오르기',
      unlock: (p) => !!p.done.m1, fixed: true,
      say: { gard: '탑이라. 높은 곳의 궁수는 만만치 않다', sena: '해자는 제가 얼릴게요' },
    },
    {
      id: 'm3', map: 'm3', title: '채석장 낙반', kind: '구조, 급함', client: '채석장 감독', area: '카자미 북쪽 채석장', stars: 2,
      text: '【급함】채석장에서 낙반이다! 광부 둘과 젊은 발파공 하나가 갇혔다. 누가 좀 도와줘!',
      goal: '갇힌 3명을 짐마차까지 데려다준다', reward: { coins: 150, merit: 2 }, trophy: 'stone',
      features: ['갈라진 바위', '바위 턱', '얼어붙는 폭포'], need: '찾아내는 데서 끝나지 않고, 돌아갈 길을 만든다',
      unlock: (p) => !!p.done.m2, fixed: true,
      say: { gard: '서두르자. 다친 사람은 밧줄로 못 나른다. 걸어갈 수 있는 길을 만들어 줘야 해', sena: '돌아갈 길…. 얼음 계단이라면 걸어서 내려올 수 있어요' },
    },
    {
      id: 'm4', map: 'm4', title: '바람개비 유적', kind: '유적 조사', client: '학원(세나의 스승)', area: '북쪽 언덕의 오래된 유적', stars: 2,
      text: '북쪽 언덕 유적의 문 안쪽에 "바람개비 석판"이 있다는군. 문은 네 개의 장치로 열린다고 전해져. 조사해 와 줘.',
      goal: '네 장치 중 셋을 움직여 안쪽 석판을 손에 넣는다', reward: { coins: 150, merit: 2 }, trophy: 'tablet',
      features: ['과녁', '서리 수정', '무게 발판', '봉인석', '바위 인형'], need: '장치마다 맞는 힘이 달라(셋이면 돼)',
      unlock: (p) => !!p.done.m3,
      say: { gard: '무게 발판이라면 돌을 밀어서 올려 줄 수 있어', sena: '서리 수정…. 저라면 얼려서 불을 켤 수 있어요', tobi: '봉인석이라면 부술 수 있슴다. 돌 블록도 날려 버릴 수 있슴다' },
    },
    {
      id: 'm5', map: 'm5', title: '강변 마을의 쌀창고', kind: '방어', client: '강변 마을 촌장 요시노', area: '카자미 강 마을', stars: 2,
      text: '도둑 꼬마 도깨비 떼가 밤마다 쌀창고를 노려 와요. 오늘 밤이 고비예요. 부디 쌀가마를 지켜 주세요.',
      goal: '세 번의 파도를 버텨 쌀가마를 지킨다(한 가마라도 남으면 성공)', reward: { coins: 150, merit: 2, perSack: 20 }, trophy: 'banner',
      features: ['다리', '징검돌', '물살 빠른 강', '벼랑 위의 큰 바위'], need: '건널목에서 막기, 한꺼번에 강으로 떨어뜨리기',
      unlock: (p) => !!p.done.m3,
      say: { gard: '다리는 내가 막겠다. 밀면 강으로 떨어진다', sena: '다리 위에서 얼리면 길을 막을 수 있어요', tobi: '다리 위에서 발파하면 한꺼번에 강임다!' },
    },
    {
      id: 'm6', map: 'm6', title: '바위 먹는 큰 거북', kind: '강적 토벌, 급함', client: '길드 마스터 도라', area: '바람개비 골짜기의 원형 무대', stars: 3,
      text: '【급함】바람개비 골짜기에 바위를 먹는 큰 거북이 나타났어. 골짜기 바람이 멎고 마을의 풍향계도 돌지 않아. 실력 있는 셋이 가서 멈추고 와.',
      goal: '바위 먹는 큰 거북을 쓰러뜨린다', reward: { coins: 200, merit: 3 }, trophy: 'shell', final: true,
      features: ['3단 원형 무대', '큰 바위', '등껍질(뒤집으면 효과적)'], need: '단에서 떨어뜨리기, 큰 바위 부딪히기',
      unlock: (p) => !!p.done.m4 && !!p.done.m5,
      say: { gard: '등껍질은 단단하다. 단 가장자리로 유인하면 내가 밀어 떨어뜨리겠다. 강철 건틀릿이라면 평평한 곳에서도 밀 수 있다', sena: '얼리면 밀 때 미끄러져요', tobi: '무거운 큰 거북도 폭풍이라면 날아감다' },
    },
  ];

  // 第二章の予告(まだ受けられない)
  const TEASER = { id: 'ch2', title: '북쪽 고개의 바람', kind: '제2장', client: '???', text: '"바람이 멎은 골짜기가 또 있다" ― 북쪽 고개에서 편지가 왔다.(이 의뢰는 아직 준비 중)' };

  // ---------- 鍛冶屋の品 ----------
  const SHOP = [
    { id: 'bow', who: 'riko', name: '사냥꾼의 긴 활', cost: 120, text: '화살 피해 +1, 사거리 +1', when: (p) => !!p.done.m1 },
    { id: 'staff', who: 'sena', name: '얼음 결정 지팡이', cost: 160, text: '사거리 +1. 마른 바닥에 얼음덩이를 만들 수 있다(발판, 벽, 미끄러지는 돌이 된다)', when: (p) => !!p.done.m2 },
    { id: 'gauntlet', who: 'gard', name: '강철 건틀릿', cost: 180, text: '무거운 상대(바위 인형, 큰 거북)를 평평한 곳에서도 밀 수 있다. 돌기둥을 쓰러뜨려 다리로 만들 수 있다', when: (p) => !!p.done.m2 },
    { id: 'bigbomb', who: 'tobi', name: '큰 발파', cost: 160, text: '폭심 피해 +1. 폭풍으로 2칸 날려 보낸다', when: (p) => p.roster.includes('tobi') },
  ];

  // ギルドに飾るもの
  const TROPHY = {
    pumpkin: { name: '큰 호박', from: '한스의 밭' },
    flag: { name: '망루의 낡은 깃발', from: '망루' },
    stone: { name: '채석장 기념석', from: '채석장' },
    tablet: { name: '바람개비 석판(사본)', from: '바람개비 유적' },
    banner: { name: '강변 마을의 감사 깃발', from: '강변 마을' },
    shell: { name: '큰 거북 등껍질 조각', from: '바람개비 골짜기' },
  };
  const ITEM = { rope2: '긴 갈고리 밧줄', horn: '망루의 뿔피리', tablet: '바람개비 석판' };

  const RANKS = [
    { star: 1, name: '견습', merit: 0 },
    { star: 2, name: '어엿한 모험가', merit: 2 },
    { star: 3, name: '실력자', merit: 6 },
    { star: 4, name: '바람개비의 별', merit: 11 },
  ];

  const TEXT = { title: '누구와 갈까?', subtitle: '바람개비 길드의 의뢰첩' };

  const PROLOGUE = [
    '언덕 마을 카자미에서 가장 높은 지붕 위. 풍향계가 빙글 도는 건물이 모험가 길드 「바람개비」다.',
    '의뢰인이 골칫거리를 들고 오면 접수대가 의뢰 게시판에 붙이고, 모험가는 셋이서 한 조로 떠난다.',
    '심부름꾼으로 3년. 척후 리코는 오늘 처음으로 정식 모험가 패를 받았다.',
    '"세 명이 한 조가 우리 규칙이야. 누구와 갈지는 ― 뭐, 처음엔 내가 정해 줄게."',
  ];
  const EPILOGUE = [
    '큰 거북이 잠잠해지자 골짜기에 다시 바람이 불어 들었다. 멀리 마을 지붕 위에서 풍향계가 빙글 돌았다.',
    '그날 밤 바람개비 길드는 온 마을 사람들로 넘쳐 났다. 호박도, 깃발도, 등껍질 조각도 모두 선반 위에서 빛나고 있었다.',
    '"실력자 정도가 아니라 바람개비의 별이야." 도라가 리코의 패에 새 별을 박아 주었다.',
    '하지만 세나의 석판에는 아직 읽지 못한 글자가 남아 있다. 북쪽 고개에서는 낯선 편지가 도착했다.',
    '리코의 의뢰첩은 아직 첫 권의 맨 처음. ― 제1장 끝.',
  ];

  // 帰還したときの、ギルドでの小さな場面(依頼ごと)
  const RETURN_SAY = {
    m1: [['mimoza', '어서 와! 첫 의뢰 달성이네. 한스 씨가 인사하러 와 있어'], ['hans', '고맙네! 우리 집 호박, 선반에 장식해 줘']],
    m2: [['dora', '뿔피리가 울린 건 몇 년 만일까. 리코, 오늘부터 어엿한 모험가다'], ['mimoza', '유지분께서 옛 망루지기가 쓰던 긴 갈고리 밧줄을 주셨어. 먼 고리까지 닿는대']],
    m3: [['bolo', '토비를, 동료를 구해 줘서…고맙소'], ['tobi', '저기…저를 이 길드에 넣어 주실 수 없나요? 은혜는 발파로 갚겠슴다!'], ['dora', '배짱 좋네. 오늘부터 우리 모험가야']],
    m4: [['sena', '석판의 글자…"큰 거북이 깨어날 때, 골짜기에 바람이 멎는다". 불길한 예감이 들어요']],
    m5: [['elder', '쌀가마를 지켜 줬다고 온 마을이 난리예요. 부디 이 깃발을 받아 주세요']],
    m6: [['dora', '잘했다. 오늘 밤은 길드 전체가 잔치다']],
  };

  root.D21 = { MAPS, HUB, PEOPLE, TALK, REQUESTS, TEASER, SHOP, TROPHY, ITEM, RANKS, TEXT, PROLOGUE, EPILOGUE, RETURN_SAY, map: (id) => MAPS[id], req: (id) => REQUESTS.find(r => r.id === id) };
})(typeof window !== 'undefined' ? window : globalThis);
