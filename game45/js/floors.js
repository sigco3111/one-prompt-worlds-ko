/*
 * 一手泥棒 ― 階のデータ
 * map: '.' 床 / '#' 柱 / 'o' 奈落（穴）
 * units: k=種類, o=行動順, face=並んでいないときの向き(0上1右2下3左), cap=隊長, stay=その場を動かない
 * par: 定刻（この手数以内で勝つと勲章）  trick: 妙技の種類（rules.js の TRICKS）
 * intro: 階に入ったときの会話  learn: 新しい要素の説明  hints: ヒント（順に開く）
 */
(function (root) {
  'use strict';
  var E = ['.....', '.....', '.....', '.....', '.....'];
  var FLOORS = [
    {
      id: 1, hour: 1, name: "도둑의 방", cap: "이치베에", par: 1, trick: 'allDown',
      map: E,
      units: [
        { k: 'thief', x: 1, y: 2 },
        { k: 'shield', x: 1, y: 3, o: 1 },
        { k: 'shield', x: 2, y: 2, o: 2, cap: true, hp: 1, stay: true }
      ],
      intro: [
        ['cap', "첫 번째 시각은 이 이치베에가 맡았다! 되찾고 싶다면 덤벼라!"],
        ['kochi', "적 머리 위의 표시는 다음에 쓸 기술이야. 바닥의 빨간 표시는 그 기술이 향하는 곳이고."],
        ['kochi', "적 하나를 골라 기술을 훔치자. 기술을 빼앗긴 적은 이번 차례에 기술을 쓸 수 없어. 너는 훔친 기술을 네 자리에서 원하는 방향으로 쓸 수 있지."]
      ],
      learn: { title: "훔치기", glyph: "훔", text: "적을 클릭하고 방향을 골라. 괴도의 자리에서 그 기술을 쓰고, 적은 이번 차례에 기술을 쓰지 못해." },
      hints: ["대장은 한 번 맞히면 쓰러져. 훔친 찌르기를 어느 쪽으로 쓰면 될까?", "대장의 찌르기를 훔쳐 대장에게 돌려줘도 돼."],
      win: "으, 분하다… 첫 번째 시각은 가져가라…."
    },
    {
      id: 2, hour: 2, name: "남겨 두는 방", cap: "후타바", par: 1, trick: 'noSteal',
      map: E,
      units: [
        { k: 'thief', x: 3, y: 2 },
        { k: 'cannon', x: 0, y: 2, o: 1 },
        { k: 'shield', x: 3, y: 1, o: 2 },
        { k: 'shield', x: 2, y: 2, o: 3, cap: true, hp: 2, stay: true }
      ],
      intro: [
        ['cap', "두 번째 시각은 후타바가 지킨다. 포병, 방패병, 저 도둑을 노려!"],
        ['kochi', "모든 기술을 막을 필요는 없어. 기술을 빼앗기지 않은 적은 예고대로 움직여. 그 앞에 아군이 있어도 상관하지 않지."],
        ['kochi', "숫자는 행동 순서야. ①부터 차례대로 움직여."]
      ],
      learn: { title: "남기기", glyph: "남", text: "기술을 빼앗기지 않은 적은 예고대로 움직여. 적의 공격은 대장이나 병사에게도 맞을 수 있어. 마우스를 올려 볼 수 있는 예고는 괴도의 행동 결과까지야. 남겨 둔 공격은 행동 순서 ①부터 읽어 봐." },
      hints: ["왼쪽 포병의 포탄은 누구에게 먼저 맞을까? 그 공격은 남겨 두자.", "대장을 한 번 맞히면 ①번 포병이 마무리해 줄 거야."],
      win: "이봐, 포병! 어딜 쏘는 거야…!"
    },
    {
      id: 3, hour: 3, name: "밀어내는 방", cap: "미쓰기", par: 1, trick: 'capOwn',
      map: E,
      units: [
        { k: 'thief', x: 1, y: 1 },
        { k: 'shield', x: 1, y: 2, o: 1 },
        { k: 'cannon', x: 3, y: 4, o: 2, face: 0 },
        { k: 'shield', x: 2, y: 1, o: 3, cap: true, hp: 2, stay: true }
      ],
      intro: [
        ['cap', "세 번째 시각의 미쓰기다. 내가 포탄이 날아오는 길에 설 리 없지."],
        ['kochi', "찌르기는 맞은 상대를 한 칸 밀어내. 조준 방향은 병사가 바라보는 쪽이라, 밀린 병사는 밀려난 자리에서 기술을 쓰지."],
        ['kochi', "포병이 쏘는 길 위로 누군가를 밀어넣을 수 있다면…?"]
      ],
      learn: { title: "밀어내기", glyph: "밀", text: "찌르기에 맞은 상대는 한 칸 밀려나. 벽이나 병사에 부딪치면 부딪친 양쪽에 피해 1을 줘." },
      hints: ["오른쪽 아래 포병은 위쪽을 똑바로 노려. 그 선 위에 대장을 둘 수 있다면 좋겠네.", "방패병의 찌르기를 훔쳐 대장을 오른쪽으로 밀자."],
      win: "밀지 말라고 했거늘…."
    },
    {
      id: 4, hour: 4, name: "유인의 방", cap: "요쓰바", par: 2, trick: 'waitWin',
      map: E,
      units: [
        { k: 'thief', x: 3, y: 2 },
        { k: 'cannon', x: 0, y: 1, o: 1, face: 2 },
        { k: 'shield', x: 2, y: 3, o: 2, face: 0 },
        { k: 'cannon', x: 0, y: 2, o: 3, face: 1 },
        { k: 'shield', x: 2, y: 1, o: 4, cap: true, hp: 2, stay: true, face: 2 }
      ],
      intro: [
        ['cap', "네 번째 시각은 요쓰바의 차례다. 포병들은 괴도만 바라보고 있지."],
        ['kochi', "적은 차례가 끝나면 몸을 돌려. 네가 같은 가로나 세로 줄에 서면 너를 바라보지. 방패병은 먼저 한 걸음 가까이 와."],
        ['kochi', "그러니 네가 선 자리에 따라 다음 사선이 정해지는 거야."]
      ],
      learn: { title: "유인하기", glyph: "유", text: "같은 가로나 세로 줄에 있는 병사는 차례가 끝나면 괴도 쪽을 봐. 같은 줄이 아니면 방향을 유지해." },
      hints: ["포병과 네 사이에 대장을 끼워 넣어 보자.", "먼저 위로 한 걸음. 왼쪽 위 포병이 어느 쪽을 보는지 확인해 봐."],
      win: "나, 나를 쏘면 어쩌자는 거냐…."
    },
    {
      id: 5, hour: 5, name: "갈고리의 방", cap: "이쓰키", par: 2, trick: 'ff3',
      map: E,
      units: [
        { k: 'thief', x: 1, y: 2 },
        { k: 'hook', x: 1, y: 4, o: 1 },
        { k: 'cannon', x: 2, y: 4, o: 2, face: 0 },
        { k: 'cannon', x: 4, y: 2, o: 3, cap: true, hp: 3, stay: true }
      ],
      intro: [
        ['cap', "다섯 번째 시각은 이쓰키가 맡았다. 아무리 멀리 있어도 맞혀 주지."],
        ['kochi', "갈고리 밧줄은 처음 맞은 상대를 코앞까지 끌어와. 멀리 있는 대장도 끌어오면 얼마든지 노릴 수 있지."]
      ],
      learn: { title: "갈고리 밧줄", glyph: "갈", text: "똑바로 던져 처음 맞은 상대를 코앞까지 끌어와." },
      hints: ["아래 포병은 위로 똑바로 쏘지. 그 선 위로 대장을 끌어올 수 있다면 좋겠네.", "갈고리병의 밧줄을 훔쳐 오른쪽 대장을 끌어오자."],
      win: "끌어당기다니… 비겁한, 아니, 도둑이었지…."
    },
    {
      id: 6, hour: 6, name: "낭떠러지의 방", cap: "무쓰미", par: 2, trick: 'stealOnce',
      map: ['.....', '.o...', '.....', '.....', '.....'],
      units: [
        { k: 'thief', x: 3, y: 0 },
        { k: 'hook', x: 3, y: 2, o: 1 },
        { k: 'cannon', x: 4, y: 1, o: 2, face: 3 },
        { k: 'shield', x: 0, y: 1, o: 3, cap: true, hp: 6, stay: true }
      ],
      intro: [
        ['cap', "여섯 번째 시각의 무쓰미다. 내 몸은 여섯 번 맞아도 깨지지 않아."],
        ['kochi', "바닥의 구멍은 시계의 기계실까지 이어져 있어. 병사는 빠지면 못 돌아오지. 너는 안전줄이 있으니 가장자리에서 멈추고."]
      ],
      learn: { title: "낭떠러지", glyph: "구", text: "밀리거나 끌려서 구멍에 들어간 병사는 떨어져 쓰러져. 포탄과 빛은 구멍 위를 지나가." },
      hints: ["대장과 구멍이 같은 가로줄에 있어. 끌어당기면 어떻게 될까?", "갈고리 밧줄을 훔치려면 대장과 같은 줄에 서야 해. 한 걸음 옮기는 동안 누구의 공격을 멈출 거야?"],
      win: "바, 바닥이 안 보여…."
    },
    {
      id: 7, hour: 7, name: "폭풍의 방", cap: "나나오", par: 2, trick: 'bumpWin',
      map: E,
      units: [
        { k: 'thief', x: 1, y: 4 },
        { k: 'bomber', x: 1, y: 1, o: 1, face: 2 },
        { k: 'shield', x: 3, y: 3, o: 2, face: 3 },
        { k: 'cannon', x: 0, y: 3, o: 3, cap: true, hp: 3, stay: true, face: 3 }
      ],
      intro: [
        ['cap', "일곱 번째 시각의 나나오 님이시다! 폭탄병의 화력을 맛봐라!"],
        ['kochi', "폭탄은 두 칸 앞에 떨어져 십자로 터져. 한가운데에 없어도 휘말릴 수 있어."]
      ],
      learn: { title: "폭탄", glyph: "폭", text: "두 칸 앞에 던져 중심과 상하좌우 다섯 칸에 피해 1을 줘. 던진 사람은 휘말리지 않아." },
      hints: ["폭탄이 떨어질 곳은 던지기 전에 정해져 있어. 십자에서 비스듬히 벗어나면 맞지 않아.", "네가 빠져나간 뒤 십자 범위에는 누가 남지?"],
      win: "아군의 폭탄에… 나나오, 평생의 실수다…."
    },
    {
      id: 8, hour: 8, name: "화약고", cap: "야쓰데", par: 2, trick: 'ff4',
      map: E,
      units: [
        { k: 'thief', x: 0, y: 4 },
        { k: 'cannon', x: 4, y: 0, o: 1, face: 2 },
        { k: 'keg', x: 1, y: 1 }, { k: 'keg', x: 2, y: 1 }, { k: 'keg', x: 3, y: 1 }, { k: 'keg', x: 1, y: 2 }, { k: 'keg', x: 3, y: 2 },
        { k: 'shield', x: 4, y: 4, o: 2, face: 3 },
        { k: 'shield', x: 2, y: 2, o: 3, cap: true, hp: 3, stay: true, face: 2 }
      ],
      intro: [
        ['cap', "여덟 번째 시각은 야쓰데가 지킨다. 화약통이 둘러싼 이 안에서는 아무도 날 건드리지 못해."],
        ['kochi', "화약통이 깨지면 상하좌우로 터져. 옆 통도 같이 터지고… 알겠지?"]
      ],
      learn: { title: "화약통", glyph: "화", text: "깨지면 상하좌우 네 칸에 피해 1을 주고 옆 통에도 불이 옮겨붙어." },
      hints: ["통 하나만 쏘면 둥글게 늘어선 통이 모두 불을 뿜어.", "쏘려면 통과 같은 줄에 서야 해. 다가오는 방패병도 조심하고."],
      win: "내가 두른 통이… 나를…."
    },
    {
      id: 9, hour: 9, name: "거울의 방", cap: "고코노에", par: 1, trick: 'noSteal',
      map: E,
      units: [
        { k: 'thief', x: 2, y: 2 },
        { k: 'cannon', x: 2, y: 0, o: 1 },
        { k: 'cannon', x: 0, y: 2, o: 2 },
        { k: 'shield', x: 3, y: 2, o: 3 },
        { k: 'mirror', x: 0, y: 4, o: 4, face: 0 },
        { k: 'shield', x: 2, y: 4, o: 5, cap: true, hp: 3, stay: true }
      ],
      intro: [
        ['cap', "아홉 번째 시각의 고코노에다. 십자 포화 한가운데서도 용케 웃는구나."],
        ['kochi', "거울병의 빛은 처음 맞은 상대와 자리를 바꿔. 적이 노리는 건 바로 「그 자리」야."]
      ],
      learn: { title: "자리 바꾸기", glyph: "교", text: "똑바로 빛을 쏴 처음 맞은 상대와 자리를 바꿔." },
      hints: ["공격 셋이 지금 네가 서 있는 자리를 향해 모여들고 있어.", "그 자리에 다른 누군가를 대신 세울 수 있다면?"],
      win: "제가… 대신 맞는다고요…?"
    },
    {
      id: 10, hour: 10, name: "엇갈림의 방", cap: "도오루", par: 3, trick: 'borrowed',
      map: E,
      units: [
        { k: 'thief', x: 2, y: 2 },
        { k: 'cannon', x: 4, y: 1, o: 1, face: 3 },
        { k: 'shield', x: 3, y: 3, o: 2, face: 2 },
        { k: 'shield', x: 3, y: 4, o: 3, face: 2 },
        { k: 'mirror', x: 2, y: 4, o: 4, face: 2 },
        { k: 'cannon', x: 0, y: 4, o: 5, cap: true, hp: 4, face: 2 }
      ],
      intro: [
        ['cap', "열 번째 시각은 도오루가 지킨다. 내 기술이 엇갈리는 틈을 읽을 수 있겠느냐."],
        ['kochi', "여기부터는 지금까지 배운 것이 모두 얽혀. 적이 어떻게 움직일지 한 수씩 상상해 봐."],
        ['kochi', "곤란하면 한 수 되돌려 다시 하면 돼. 도둑은 실수해도 도망은 빠르거든."]
      ],
      hints: ["거울병의 기술을 일부러 남겨 두면 너를 옮겨 줄 거야.", "방패병끼리 맞붙지 않게 하자. 나중에 둘 다 쓸모가 있어."],
      win: "훌륭한 수였어… 지나가라…."
    },
    {
      id: 11, hour: 11, name: "끌어오는 방", cap: "도이치", par: 3, trick: 'waitWin',
      map: E,
      units: [
        { k: 'thief', x: 1, y: 0 },
        { k: 'cannon', x: 4, y: 4, o: 1, face: 3 },
        { k: 'keg', x: 2, y: 0 },
        { k: 'shield', x: 2, y: 4, o: 2, face: 3 },
        { k: 'cannon', x: 2, y: 3, o: 3, face: 1 },
        { k: 'hook', x: 0, y: 4, o: 4, cap: true, hp: 4, stay: true, face: 1 }
      ],
      intro: [
        ['cap', "열한 번째 시각의 도이치. 내 갈고리 밧줄에서 벗어날 자는 없다."],
        ['kochi', "갈고리 대장은 뭐든 끌어당겨. 적이든 아군이든 말이야."]
      ],
      hints: ["대장의 밧줄이 오른쪽 아래 포병을 끌어오면… 그 포탄은 누구에게 맞을까?", "밧줄의 길을 막는 방패병은 포병이 치워 줄 거야. 먼저 어디에 서야 할까?"],
      win: "내가 끌어당긴 건… 내 최후였나…."
    },
    {
      id: 12, hour: 12, name: "자정의 방", cap: "자정", par: 4, trick: 'capOwn', boss: true,
      map: ['.....', '.....', '.....', '.....', '#....'],
      units: [
        { k: 'thief', x: 3, y: 3 },
        { k: 'boss', x: 2, y: 0, o: 1, hp: 5, face: 1 },
        { k: 'mirror', x: 0, y: 2, o: 2, face: 2 },
        { k: 'cannon', x: 3, y: 1, o: 3, face: 2 }
      ],
      intro: [
        ['cap', "잘 왔다, 한 수 도둑. 나는 자정. 이 마을의 가장 아름다운 시간을 멈춘 자다."],
        ['cap', "네가 쓰는 모든 수를 따라 해 주마."],
        ['kochi', "자정은 네가 직전에 훔친 기술을 다음 차례에 그대로 써. 훔치지 않았으면 포격을 하지."],
        ['kochi', "훔칠 기술을 고르는 건 자정에게 다음 기술을 알려 주는 일이기도 해. 잘 생각해 봐."]
      ],
      learn: { title: "자정", glyph: "복", text: "괴도가 직전에 훔친 기술을 다음 차례에 써. 훔치지 않은 뒤에는 포격해." },
      hints: ["자정은 네가 훔친 기술을 다음 차례에 따라 해. 자리 바꾸기를 보여 주면 누구와 자리를 바꿀까?", "포병이 조준한 선 위에서 자정이 자리를 바꾸러 오기를 기다려 봐."],
      win: "…다시 움직이는구나. 가장 아름다운 시간이 지나가 버려…."
    }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = FLOORS;
  else { root.ITTE = root.ITTE || {}; root.ITTE.FLOORS = FLOORS; }
})(typeof window !== 'undefined' ? window : this);
