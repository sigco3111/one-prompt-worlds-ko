/*
 * ころころ、ひらけ列島 ― データ（地方・駅・名物・路線・関所・きっぷ・できごと）
 * 地名と名物は 一般的な ものを 使い、名物の 名前は すべて この作品のための 創作。
 * 金額の単位は 万円。季節は 0=春 1=夏 2=秋 3=冬、-1=通年。
 */
(function (root) {
  'use strict';
  const KR = root.KR = root.KR || {};

  KR.SEASONS = [
    { name: '봄', months: '4~6월', color: '#f3a7bd' },
    { name: '여름', months: '7~9월', color: '#3fae6a' },
    { name: '가을', months: '10~12월', color: '#e07a32' },
    { name: '겨울', months: '1~3월', color: '#8fb6e0' },
  ];
  // 1年 = 24 ターン（各月の 上旬・下旬）。4月上旬から 3月下旬まで。
  KR.TURNS = 24;
  KR.turnLabel = function (t) {
    const m = ((Math.floor(t / 2) + 3) % 12) + 1;
    return m + '월 ' + (t % 2 ? '하순' : '상순');
  };
  KR.seasonOf = (t) => Math.floor(t / 6);
  KR.inflation = (t) => 1 + 0.06 * t;

  // ---------------------------------------------------------------- 会社
  KR.COMPANIES = [
    { key: 'you', name: '새벽 철도', short: '새벽', boss: '당신', animal: 'shiba', color: '#e4502f', light: '#ffd7c8', dark: '#9c2d14' },
    { key: 'kon', name: '해질녘 급행', short: '해질녘', boss: '콘 사장', animal: 'fox', color: '#8a55cf', light: '#e6d8fa', dark: '#563087' },
    { key: 'pon', name: '달밤 교통', short: '달밤', boss: '폰 사장', animal: 'tanuki', color: '#2f7fd2', light: '#d3e6fb', dark: '#1d4f8a' },
  ];

  // ---------------------------------------------------------------- 地方
  KR.REGIONS = [
    { id: 'kanto', name: '간토', ink: '#c4473a', open: true, teaser: '' },
    { id: 'tokai', name: '도카이·가이', ink: '#d27d24', open: true, teaser: '' },
    { id: 'hokuriku', name: '호쿠리쿠·신슈', ink: '#3c7db8', teaser: '메밀국수·스키장·게' },
    { id: 'kinki', name: '긴키', ink: '#9a4bb0', teaser: '다코야키·단풍 절·진주' },
    { id: 'chugoku', name: '주고쿠', ink: '#bf9420', teaser: '백도·굴·사구' },
    { id: 'shikoku', name: '시코쿠', ink: '#2f9f78', teaser: '우동·소용돌이·온천' },
    { id: 'kyushu', name: '규슈', ink: '#cf4f2c', teaser: '포장마차·카스텔라·모래찜질 온천' },
    { id: 'tohoku', name: '도호쿠', ink: '#4a8c36', teaser: '소 혀구이·사과·네부타' },
    { id: 'hokkaido', name: '홋카이도', ink: '#2f73c9', teaser: '눈 조각·라벤더·두루미' },
  ];

  // ---------------------------------------------------------------- 駅と名物
  // [名前, 値段, 季節, 種類]  種類：food 食べもの / farm 畑・果樹 / sea 海の幸 / inn 宿・温泉 / sight 景色・見物 / craft 工房 / fest まつり / snow 雪あそび
  KR.STATIONS = [
    // 関東（はじめから ひらいている）
    { id: 'tokyo', name: '도쿄', r: 'kanto', lon: 139.77, lat: 35.68, lab: 'e', tag: '선로가 사방으로 뻗는, 일본의 한가운데',
      props: [['몬자야키 가게', 600, -1, 'food'], ['서민 동네 대중목욕탕', 400, 3, 'inn'], ['스미다강 유람선', 1800, 1, 'sight'], ['유서 깊은 백화점', 5000, -1, 'craft']] },
    { id: 'yokohama', name: '요코하마', r: 'kanto', lon: 139.55, lat: 35.40, lab: 's', tag: '항구의 뱃고동과 차이나타운의 김',
      props: [['만두 가게', 500, 3, 'food'], ['항구의 관람차', 2600, 1, 'sight'], ['붉은 벽돌 창고', 4200, -1, 'craft']] },
    { id: 'chiba', name: '지바', r: 'kanto', lon: 140.17, lat: 35.58, lab: 'e', tag: '유채꽃과 바다, 보소로 가는 입구',
      props: [['땅콩밭', 400, 2, 'farm'], ['어항의 아침 시장', 900, -1, 'sea'], ['보소의 해수욕장', 1500, 1, 'sight']] },
    { id: 'mito', name: '미토', r: 'kanto', lon: 140.47, lat: 36.37, lab: 'e', tag: '매화 향기와 끈기 있는 마을',
      props: [['낫토 공방', 300, -1, 'food'], ['아귀 전골집', 800, 3, 'sea'], ['매화 숲 찻집', 1200, 0, 'farm']] },
    { id: 'utsunomiya', name: '우쓰노미야', r: 'kanto', lon: 139.88, lat: 36.56, lab: 'w', tag: '교자 연기와 닛코로 가는 길',
      props: [['교자 가게', 500, -1, 'food'], ['딸기 농원', 900, 0, 'farm'], ['닛코의 단풍 여관', 3500, 2, 'inn']] },
    { id: 'takasaki', name: '다카사키', r: 'kanto', lon: 139.00, lat: 36.32, lab: 'n', tag: '달마의 마을. 산으로 향하는 갈림길',
      props: [['곤약밭', 400, -1, 'farm'], ['달마 공방', 700, 3, 'craft'], ['구사쓰 온천 여관', 3200, 3, 'inn']] },
    // 東海・甲斐（はじめから ひらいている）
    { id: 'atami', name: '아타미', r: 'tokai', lon: 139.07, lat: 35.10, lab: 's', tag: '온천 김 오르는 언덕과 바다의 불꽃놀이',
      props: [['건어물 가게', 400, -1, 'sea'], ['바다 불꽃놀이 관람석', 1400, 1, 'fest'], ['바닷가 온천 여관', 2800, 3, 'inn']] },
    { id: 'shizuoka', name: '시즈오카', r: 'tokai', lon: 138.38, lat: 34.97, lab: 's', tag: '차밭 너머의 큰 산',
      props: [['오뎅 골목', 400, 3, 'food'], ['차밭', 1000, 0, 'farm'], ['후지산 전망대', 2400, -1, 'sight']] },
    { id: 'hamamatsu', name: '하마마쓰', r: 'tokai', lon: 137.73, lat: 34.70, lab: 's', tag: '장어와 악기와 호수의 바람',
      props: [['하마나호 낚싯배', 700, 2, 'sea'], ['장어 가게', 1500, 1, 'food'], ['악기 공방', 3400, -1, 'craft']] },
    { id: 'nagoya', name: '나고야', r: 'tokai', lon: 136.88, lat: 35.17, lab: 'n', tag: '금빛 샤치호코가 내려다보는 큰 역',
      props: [['된장 돈가스 가게', 700, -1, 'food'], ['천수각 기념품점', 1100, -1, 'craft'], ['히쓰마부시 가게', 1700, 1, 'food'], ['자동차 공장', 7000, -1, 'craft']] },
    { id: 'kofu', name: '고후', r: 'tokai', lon: 138.57, lat: 35.66, lab: 'n', tag: '포도밭과 산으로 둘러싸인 분지',
      props: [['호토 가게', 500, 3, 'food'], ['복숭아밭', 1000, 1, 'farm'], ['포도 농원', 1200, 2, 'farm']] },
    // 北陸・信州
    { id: 'nagano', name: '나가노', r: 'hokuriku', lon: 138.19, lat: 36.65, lab: 'e', tag: '메밀국수와 사과와 눈 덮인 산',
      props: [['메밀국수 가게', 500, -1, 'food'], ['사과 농원', 1100, 2, 'farm'], ['하쿠바 스키장', 4000, 3, 'snow']] },
    { id: 'matsumoto', name: '마쓰모토', r: 'hokuriku', lon: 137.97, lat: 36.23, lab: 'w', tag: '검은 성과 북알프스',
      props: [['성하 마을 민예품점', 700, -1, 'craft'], ['고추냉이 밭', 900, -1, 'farm'], ['가미코치 산장', 1600, 1, 'inn']] },
    { id: 'niigata', name: '니가타', r: 'hokuriku', lon: 139.04, lat: 37.91, lab: 'w', tag: '논의 바다와 맛있는 쌀',
      props: [['사사당고 가게', 400, 0, 'food'], ['쌀 고장의 양조장', 2400, 3, 'craft'], ['에치고의 설국 여관', 2900, 3, 'snow']] },
    { id: 'toyama', name: '도야마', r: 'hokuriku', lon: 137.21, lat: 36.70, lab: 'n', tag: '다테야마를 등지고, 빛나는 오징어의 바닷가',
      props: [['송어 초밥 가게', 800, -1, 'food'], ['반딧불오징어 어업', 1200, 0, 'sea'], ['다테야마 산장', 2500, 1, 'inn']] },
    { id: 'kanazawa', name: '가나자와', r: 'hokuriku', lon: 136.65, lat: 36.58, lab: 'w', tag: '금빛 공예와 겨울 게',
      props: [['찻집 거리의 디저트 가게', 900, 0, 'food'], ['금박 공방', 2000, -1, 'craft'], ['오미초 게 시장', 2200, 3, 'sea']] },
    { id: 'fukui', name: '후쿠이', r: 'hokuriku', lon: 136.22, lat: 36.06, lab: 'w', tag: '공룡과 안경과 에치젠의 바다',
      props: [['안경 공방', 1200, -1, 'craft'], ['에치젠 게 어업', 1800, 3, 'sea'], ['공룡 박물관', 3000, 1, 'sight']] },
    // 近畿
    { id: 'kyoto', name: '교토', r: 'kinki', lon: 135.76, lat: 35.02, lab: 'n', tag: '천년의 도읍. 계절마다 빛깔이 바뀐다',
      props: [['유도후 가게', 700, 3, 'food'], ['단풍 절의 찻집', 2400, 2, 'sight'], ['벚꽃놀이 요릿집', 2800, 0, 'food'], ['니시진 직물 공방', 3500, -1, 'craft']] },
    { id: 'osaka', name: '오사카', r: 'kinki', lon: 135.50, lat: 34.70, lab: 'sw', tag: '먹다 망한다는 마을, 언제나 북적북적',
      props: [['다코야키 가게', 400, -1, 'food'], ['오코노미야키 가게', 600, -1, 'food'], ['먹자 골목', 3200, -1, 'fest'], ['항구의 대수족관', 5500, 1, 'sight']] },
    { id: 'kobe', name: '고베', r: 'kinki', lon: 135.17, lat: 34.72, lab: 'nw', tag: '언덕 위에서 보는 항구와 야경',
      props: [['양과자점', 1100, -1, 'food'], ['야경 케이블카', 1900, 2, 'sight'], ['소고기 스테이크 가게', 2700, -1, 'food']] },
    { id: 'nara', name: '나라', r: 'kinki', lon: 135.86, lat: 34.66, lab: 'e', tag: '사슴이 느긋하게 걷는 옛 도읍',
      props: [['사슴 센베이 가게', 300, -1, 'food'], ['감잎 초밥 가게', 800, 2, 'food'], ['고도의 여관', 2400, 0, 'inn']] },
    { id: 'wakayama', name: '와카야마', r: 'kinki', lon: 135.17, lat: 34.23, lab: 'w', tag: '귤 산과 남쪽 바다',
      props: [['매실장아찌 창고', 700, 1, 'food'], ['귤밭', 900, 3, 'farm'], ['시라하마 해수욕장', 2200, 1, 'sight']] },
    { id: 'ise', name: '이세', r: 'kinki', lon: 136.72, lat: 34.49, lab: 'e', tag: '숲속 깊은 신궁과 진주의 바다',
      props: [['안코로모치 가게', 500, -1, 'food'], ['이세 새우 어업', 1800, 2, 'sea'], ['진주 양식 뗏목', 3000, -1, 'craft']] },
    // 中国
    { id: 'himeji', name: '히메지', r: 'chugoku', lon: 134.69, lat: 34.83, lab: 'n', tag: '하얀 성이 하늘에 떠 있다',
      props: [['히메지 오뎅 가게', 400, 3, 'food'], ['가죽 공방', 1000, -1, 'craft'], ['하얀 성의 찻집', 1500, 0, 'sight']] },
    { id: 'okayama', name: '오카야마', r: 'chugoku', lon: 133.92, lat: 34.66, lab: 'n', tag: '백도와 맑은 날의 고장',
      props: [['기비당고 가게', 500, -1, 'food'], ['백도밭', 1200, 1, 'farm'], ['데님 공방', 2000, -1, 'craft']] },
    { id: 'hiroshima', name: '히로시마', r: 'chugoku', lon: 132.46, lat: 34.40, lab: 'n', tag: '굴 양식 뗏목과 바다의 도리이',
      props: [['오코노미야키 포장마차', 600, -1, 'food'], ['단풍 만주 가게', 900, 2, 'food'], ['굴 양식 뗏목', 1500, 3, 'sea'], ['미야지마 여관', 3400, 0, 'inn']] },
    { id: 'shimonoseki', name: '시모노세키', r: 'chugoku', lon: 130.94, lat: 33.96, lab: 'n', tag: '복어와 해협. 규슈는 바로 저기',
      props: [['성게 병조림 가게', 800, 0, 'sea'], ['해협 시장', 1000, -1, 'sea'], ['복어 요릿집', 2500, 3, 'food']] },
    { id: 'tottori', name: '돗토리', r: 'chugoku', lon: 134.24, lat: 35.50, lab: 'n', tag: '사구의 바람과 배의 결실',
      props: [['20세기 배 과수원', 900, 2, 'farm'], ['사구 낙타 타기', 1200, 1, 'sight'], ['마쓰바 게 어업', 2000, 3, 'sea']] },
    { id: 'matsue', name: '마쓰에', r: 'chugoku', lon: 133.05, lat: 35.47, lab: 'n', tag: '석양의 호수와 인연 맺기',
      props: [['재첩 어업', 500, -1, 'sea'], ['신지호 유람선', 1200, 1, 'sight'], ['인연 맺기 여관', 2500, 2, 'inn']] },
    // 四国
    { id: 'takamatsu', name: '다카마쓰', r: 'shikoku', lon: 134.05, lat: 34.34, lab: 'n', tag: '우동 한 그릇에서 시작되는 여행',
      props: [['우동 가게', 400, -1, 'food'], ['올리브밭', 1200, 2, 'farm'], ['정원의 찻집', 1500, 0, 'sight']] },
    { id: 'tokushima', name: '도쿠시마', r: 'shikoku', lon: 134.55, lat: 34.07, lab: 'e', tag: '소용돌이와 여름의 춤',
      props: [['스다치밭', 600, 2, 'farm'], ['소용돌이 관조선', 1800, 0, 'sight'], ['춤 관람석', 2000, 1, 'fest']] },
    { id: 'kochi', name: '고치', r: 'shikoku', lon: 133.53, lat: 33.56, lab: 's', tag: '가다랑어와 맑은 강, 남쪽의 태양',
      props: [['일요 시장 가게', 500, -1, 'food'], ['가다랑어 타타키 가게', 1000, 1, 'sea'], ['맑은 강 뱃놀이', 1500, 1, 'sight']] },
    { id: 'matsuyama', name: '마쓰야마', r: 'shikoku', lon: 132.77, lat: 33.84, lab: 'nw', tag: '온천 마을과 노면 전차',
      props: [['삼색 당고 가게', 500, -1, 'food'], ['계단식 귤밭', 900, 3, 'farm'], ['도고 온천', 3300, 3, 'inn']] },
    // 九州
    { id: 'hakata', name: '하카타', r: 'kyushu', lon: 130.42, lat: 33.59, lab: 'nw', tag: '포장마차의 불빛과 축제의 함성',
      props: [['라멘 포장마차', 600, 3, 'food'], ['명란젓 가게', 1200, -1, 'sea'], ['야마카사 축제 관람석', 1500, 1, 'fest'], ['포장마차 골목', 2500, -1, 'fest']] },
    { id: 'nagasaki', name: '나가사키', r: 'kyushu', lon: 129.87, lat: 32.75, lab: 'w', tag: '언덕과 교회와 항구의 야경',
      props: [['짬뽕 가게', 600, -1, 'food'], ['카스텔라 가게', 1000, -1, 'food'], ['야경 전망대', 2400, 2, 'sight']] },
    { id: 'kumamoto', name: '구마모토', r: 'kyushu', lon: 130.71, lat: 32.79, lab: 'e', tag: '불의 산 기슭의 큰 성하 마을',
      props: [['이키나리 당고 가게', 400, -1, 'food'], ['말고기 회 가게', 1200, -1, 'food'], ['불의 산 목장', 2000, 1, 'farm']] },
    { id: 'kagoshima', name: '가고시마', r: 'kyushu', lon: 130.56, lat: 31.58, lab: 'w', tag: '연기를 뿜는 섬을 올려다보며',
      props: [['흑돼지 샤브샤브 가게', 1400, 3, 'food'], ['소주 양조장', 1900, 2, 'craft'], ['모래찜질 온천', 2500, 3, 'inn']] },
    { id: 'oita', name: '오이타', r: 'kyushu', lon: 131.61, lat: 33.24, lab: 'e', tag: '온천 김이 여기저기서',
      props: [['토리텐 가게', 500, -1, 'food'], ['카보스밭', 600, 2, 'farm'], ['지옥 순례 온천', 3000, 3, 'inn']] },
    { id: 'miyazaki', name: '미야자키', r: 'kyushu', lon: 131.42, lat: 31.91, lab: 'e', tag: '남국의 햇살과 커다란 석양',
      props: [['토종닭 숯불구이 가게', 800, -1, 'food'], ['망고 농원', 1800, 1, 'farm'], ['남국의 바닷가 여관', 2500, 1, 'inn']] },
    // 東北
    { id: 'fukushima', name: '후쿠시마', r: 'tohoku', lon: 140.47, lat: 37.75, lab: 'w', tag: '과일이 익는 분지',
      props: [['기타카타 라멘 가게', 600, -1, 'food'], ['복숭아밭', 1000, 1, 'farm'], ['아이즈 칠기 공방', 1500, -1, 'craft']] },
    { id: 'sendai', name: '센다이', r: 'tohoku', lon: 140.88, lat: 38.26, lab: 'e', tag: '칠석의 장식과 숲의 도시',
      props: [['즌다 떡 가게', 500, 1, 'food'], ['칠석 장식 가게', 1200, 1, 'fest'], ['소 혀구이 가게', 1500, -1, 'food'], ['마쓰시마 유람선', 2500, 0, 'sight']] },
    { id: 'yamagata', name: '야마가타', r: 'tohoku', lon: 140.36, lat: 38.24, lab: 'w', tag: '체리와 수빙의 산',
      props: [['이모니 모임 강변', 400, 2, 'fest'], ['체리 농원', 1200, 0, 'farm'], ['자오 수빙 스키장', 3500, 3, 'snow']] },
    { id: 'morioka', name: '모리오카', r: 'tohoku', lon: 141.15, lat: 39.70, lab: 'e', tag: '완코소바와 쇠 그릇',
      props: [['완코소바 가게', 600, -1, 'food'], ['냉면 가게', 700, 1, 'food'], ['난부 철기 공방', 1800, -1, 'craft']] },
    { id: 'akita', name: '아키타', r: 'tohoku', lon: 140.10, lat: 39.72, lab: 'w', tag: '간토 등불과 설국의 전골',
      props: [['기리탄포 가게', 500, 3, 'food'], ['간토 축제 관람석', 1500, 1, 'fest'], ['가쿠노다테 벚꽃 찻집', 2000, 0, 'sight']] },
    { id: 'aomori', name: '아오모리', r: 'tohoku', lon: 140.74, lat: 40.82, lab: 'e', tag: '사과와 네부타의 여름',
      props: [['가리비 어업', 1000, 3, 'sea'], ['사과 농원', 1200, 2, 'farm'], ['네부타 작업장', 2000, 1, 'fest']] },
    // 北海道
    { id: 'hakodate', name: '하코다테', r: 'hokkaido', lon: 140.73, lat: 41.77, lab: 'w', tag: '아침 시장과 언덕과 항구의 야경',
      props: [['오징어 낚싯배', 800, 1, 'sea'], ['아침 시장 해산물 덮밥 가게', 1000, -1, 'sea'], ['하코다테산 케이블카', 2500, 3, 'sight']] },
    { id: 'sapporo', name: '삿포로', r: 'hokkaido', lon: 141.35, lat: 43.06, lab: 'e', tag: '눈 축제와 큰길',
      props: [['된장 라멘 가게', 600, 3, 'food'], ['시계탑 기념품점', 1000, -1, 'craft'], ['눈 축제의 눈 조각', 3000, 3, 'fest'], ['맥주 정원', 4000, 1, 'food']] },
    { id: 'otaru', name: '오타루', r: 'hokkaido', lon: 140.99, lat: 43.19, lab: 'w', tag: '운하의 불빛과 유리의 마을',
      props: [['운하의 불빛', 1000, 3, 'sight'], ['유리 공방', 1500, -1, 'craft'], ['초밥 거리', 2000, -1, 'sea']] },
    { id: 'asahikawa', name: '아사히카와', r: 'hokkaido', lon: 142.36, lat: 43.77, lab: 'n', tag: '북쪽 동물들과 꽃 언덕',
      props: [['아사히카와 라멘 마을', 700, 3, 'food'], ['후라노 라벤더밭', 2000, 1, 'farm'], ['북쪽 동물원', 3400, 1, 'sight']] },
    { id: 'obihiro', name: '오비히로', r: 'hokkaido', lon: 143.20, lat: 42.92, lab: 'n', tag: '끝없이 이어지는 도카치의 밭',
      props: [['돼지 덮밥 가게', 600, -1, 'food'], ['도카치 팥밭', 900, 2, 'farm'], ['목장 치즈 공방', 1800, -1, 'craft']] },
    { id: 'kushiro', name: '구시로', r: 'hokkaido', lon: 144.38, lat: 42.98, lab: 's', tag: '안개 낀 항구와 습원의 두루미',
      props: [['로바타야키 가게', 800, -1, 'sea'], ['안개 낀 항구 시장', 1200, 2, 'sea'], ['습원 두루미 투어', 2000, 3, 'sight']] },
  ];

  // ---------------------------------------------------------------- 路線
  // [駅A, 駅B, 途中の点（経度・緯度）, 関所（地方と地方のつなぎ目）]
  KR.LINES = [
    // 関東
    ['tokyo', 'yokohama', []],
    ['tokyo', 'chiba', []],
    ['chiba', 'mito', [[140.42, 35.95]]],
    ['tokyo', 'utsunomiya', [[139.78, 36.12]]],
    ['utsunomiya', 'mito', []],
    ['tokyo', 'takasaki', [[139.45, 36.0]]],
    ['takasaki', 'utsunomiya', [[139.45, 36.42]]],
    // 東海・甲斐
    ['yokohama', 'atami', [[139.32, 35.32], [139.15, 35.24]]],
    ['atami', 'shizuoka', [[138.86, 35.13], [138.62, 35.13]]],
    ['shizuoka', 'hamamatsu', [[138.02, 34.76]]],
    ['hamamatsu', 'nagoya', [[137.38, 34.8], [137.12, 34.98]]],
    ['tokyo', 'kofu', [[139.3, 35.66], [138.92, 35.62]]],
    ['kofu', 'shizuoka', [[138.47, 35.32]]],
    // 北陸・信州
    ['nagano', 'matsumoto', []],
    ['nagano', 'niigata', [[138.38, 37.12], [138.75, 37.52]]],
    ['nagano', 'toyama', [[138.12, 36.98], [137.82, 37.0], [137.5, 36.84]]],
    ['toyama', 'kanazawa', []],
    ['kanazawa', 'fukui', [[136.42, 36.34]]],
    // 近畿
    ['kyoto', 'osaka', []],
    ['osaka', 'kobe', []],
    ['osaka', 'nara', []],
    ['kyoto', 'nara', []],
    ['osaka', 'wakayama', [[135.34, 34.46]]],
    ['nara', 'ise', [[136.1, 34.56], [136.42, 34.5]]],
    // 中国
    ['himeji', 'okayama', [[134.3, 34.76]]],
    ['okayama', 'hiroshima', [[133.42, 34.52], [132.92, 34.44]]],
    ['hiroshima', 'shimonoseki', [[132.02, 34.08], [131.5, 34.04]]],
    ['himeji', 'tottori', [[134.5, 35.16]]],
    ['tottori', 'matsue', [[133.62, 35.47]]],
    ['matsue', 'okayama', [[133.42, 35.15], [133.72, 34.92]]],
    ['matsue', 'shimonoseki', [[132.42, 35.1], [131.82, 34.68], [131.3, 34.36]]],
    // 四国
    ['takamatsu', 'tokushima', [[134.35, 34.2]]],
    ['takamatsu', 'kochi', [[133.8, 34.0], [133.62, 33.78]]],
    ['takamatsu', 'matsuyama', [[133.6, 34.14], [133.2, 34.0], [132.96, 33.95]]],
    ['kochi', 'matsuyama', [[133.12, 33.56], [132.92, 33.66]]],
    // 九州
    ['hakata', 'nagasaki', [[130.2, 33.3], [130.0, 33.0]]],
    ['hakata', 'kumamoto', [[130.55, 33.25], [130.62, 33.0]]],
    ['kumamoto', 'kagoshima', [[130.55, 32.4], [130.42, 32.0]]],
    ['hakata', 'oita', [[130.82, 33.42], [131.2, 33.28]]],
    ['oita', 'miyazaki', [[131.76, 32.9], [131.62, 32.4]]],
    ['miyazaki', 'kagoshima', [[131.12, 31.78], [130.82, 31.7]]],
    ['kumamoto', 'oita', [[131.05, 32.96], [131.35, 33.1]]],
    // 東北
    ['fukushima', 'sendai', [[140.72, 38.0]]],
    ['fukushima', 'yamagata', [[140.3, 38.0]]],
    ['yamagata', 'sendai', []],
    ['sendai', 'morioka', [[141.12, 38.75], [141.16, 39.25]]],
    ['morioka', 'akita', [[140.62, 39.76]]],
    ['morioka', 'aomori', [[141.3, 40.2], [141.02, 40.6]]],
    ['yamagata', 'akita', [[140.3, 38.75], [140.18, 39.25]]],
    ['akita', 'aomori', [[140.3, 40.2], [140.56, 40.6]]],
    // 北海道
    ['hakodate', 'sapporo', [[140.62, 42.1], [140.4, 42.46], [140.96, 42.36], [141.5, 42.66], [141.5, 42.92]]],
    ['sapporo', 'otaru', []],
    ['sapporo', 'asahikawa', [[141.8, 43.36], [142.1, 43.6]]],
    ['sapporo', 'obihiro', [[141.82, 42.96], [142.4, 43.02], [142.8, 42.96]]],
    ['obihiro', 'kushiro', [[143.8, 42.92]]],
    ['asahikawa', 'obihiro', [[142.42, 43.36], [142.78, 43.1]]],
    // 関所（地方と地方のつなぎ目）。ひらいた会社のものになり、ほかの会社が通ると通行料が入る。
    ['takasaki', 'nagano', [[138.62, 36.4]], { id: 'usui', name: '우스이 고개', kind: 'tunnel' }],
    ['kofu', 'matsumoto', [[138.22, 35.9]], { id: 'shiojiri', name: '시오지리 고개', kind: 'tunnel' }],
    ['nagoya', 'kyoto', [[136.55, 35.36], [136.2, 35.26]], { id: 'sekigahara', name: '세키가하라', kind: 'rail' }],
    ['nagoya', 'ise', [[136.62, 34.96], [136.58, 34.7]], { id: 'iseji', name: '이세 길 철교', kind: 'bridge' }],
    ['fukui', 'kyoto', [[136.07, 35.65], [135.92, 35.32]], { id: 'tsuruga', name: '쓰루가 터널', kind: 'tunnel' }],
    ['kobe', 'himeji', [[134.98, 34.7]], { id: 'akashi', name: '아카시 해변', kind: 'rail' }],
    ['okayama', 'takamatsu', [[133.82, 34.5], [133.86, 34.33]], { id: 'seto', name: '세토 대교', kind: 'bridge' }],
    ['kobe', 'tokushima', [[135.0, 34.58], [134.86, 34.36], [134.66, 34.22]], { id: 'naruto', name: '나루토 대교', kind: 'bridge' }],
    ['shimonoseki', 'hakata', [[130.86, 33.88], [130.62, 33.76]], { id: 'kanmon', name: '간몬 터널', kind: 'tunnel' }],
    ['matsuyama', 'oita', [[132.3, 33.52], [131.95, 33.36]], { id: 'hoyo', name: '호요 연락선', kind: 'ship' }],
    ['utsunomiya', 'fukushima', [[140.08, 37.0], [140.3, 37.36]], { id: 'shirakawa', name: '시라카와 관문', kind: 'rail' }],
    ['niigata', 'akita', [[139.45, 38.2], [139.8, 38.85], [139.96, 39.35]], { id: 'uetsu', name: '우에쓰 해변', kind: 'rail' }],
    ['aomori', 'hakodate', [[140.58, 41.05], [140.48, 41.3], [140.56, 41.6]], { id: 'seikan', name: '세이칸 터널', kind: 'tunnel' }],
  ];

  // ---------------------------------------------------------------- きっぷ
  KR.CARDS = {
    kaisoku: { name: '쾌속 표', short: '쾌속', w: 10, desc: '이번 턴, 주사위가 2개가 된다.', col: '#e9a23b' },
    tokkyu: { name: '특급 표', short: '특급', w: 5, desc: '이번 턴, 주사위가 3개가 된다.', col: '#d8463b' },
    kakueki: { name: '완행 표', short: '완행', w: 8, desc: '1~6 중 원하는 수만큼 갈 수 있다. 딱 맞게 도착을 노릴 수 있다.', col: '#4a9e5c' },
    kaisuu: { name: '쾌속 회수권', short: '회수권', w: 3, desc: '주사위 2개. 3번까지 쓸 수 있다.', col: '#c9853a', uses: 3 },
    daruma: { name: '복 달마', short: '복 달마', w: 6, desc: '바로 돈을 받는다 (계절이 갈수록 많다).', col: '#d23c3c' },
    baishu: { name: '매수 표', short: '매수', w: 4, desc: '멈춘 역에서 다른 회사의 명물을 1.5배 가격에 사들일 수 있다 (역 화면에서 사용).', col: '#6f5bb5' },
    fumikiri: { name: '건널목', short: '건널목', w: 4, desc: '고른 회사는 다음 차례에 표를 쓸 수 없고, 주사위 눈이 1~3이 된다.', col: '#e0b52f' },
    tobinori: { name: '점프 표', short: '점프', w: 2, desc: '주사위를 굴리지 않고 목적지와 같은 지방의 어느 역으로 날아간다.', col: '#2f8fc9' },
  };
  KR.HAND_MAX = 5;

  // ---------------------------------------------------------------- できごと
  // 効果：money（＋もらう / −はらう、季節で増える）, cost（先にはらう）, dice（サイコロの表 [[下,上,効果],...]）,
  //       card（きっぷの種類 / 'random'）, duel（ちかくの会社とサイコロ勝負）, fromRival（ちかくの会社から）, perProp（名物1けんごとに）
  KR.EVENTS = [
    { id: 'fukubiki', title: '역 앞 추첨', icon: 'lottery', text: '역 앞 상점가에서 뺑뺑이 추첨을 하고 있다.',
      ch: [{ label: '한 번 돌린다', sub: '100만 엔', eff: { cost: 100, dice: [[6, 6, { money: 1500, say: '대박!' }], [4, 5, { money: 400, say: '당첨!' }], [1, 3, { say: '휴대용 휴지였다.' }]] } },
        { label: '그만둔다', eff: { say: '다음에 또.' } }] },
    { id: 'koinu', title: '길 잃은 강아지', icon: 'dog', text: '승강장 구석에서 목줄을 한 강아지가 떨고 있다.',
      ch: [{ label: '주인을 찾는다', eff: { card: 'random', say: '주인을 찾았다! 사례로 표를 받았다.' } },
        { label: '역무원에게 부탁한다', eff: { money: 150, say: '역무원이 감탄하여 차 값을 주었다.' } }] },
    { id: 'hanami', title: '벚꽃놀이 인파', icon: 'sakura', season: [0], text: '벚꽃이 만개했다. 꽃구경 손님으로 역이 북새통이다.',
      ch: [{ label: '임시 열차를 낸다', eff: { money: 500, say: '만원 사례!' } },
        { label: '꽃구경 도시락을 판다', sub: '200만 엔', eff: { cost: 200, dice: [[3, 6, { money: 900, say: '날개 돋친 듯 팔렸다!' }], [1, 2, { money: 100, say: '비가 부슬부슬 내려 조금만 팔렸다.' }]] } }] },
    { id: 'natsumatsuri', title: '여름 축제 포장마차', icon: 'lantern', season: [1], text: '역 앞이 여름 축제로 북적인다. 포장마차를 내 보라는 권유를 받았다.',
      ch: [{ label: '포장마차를 낸다', sub: '300만 엔', eff: { cost: 300, dice: [[3, 6, { money: 1100, say: '빙수가 대인기!' }], [1, 2, { money: 150, say: '소나기로 일찍 문을 닫았다…' }]] } },
        { label: '구경한다', eff: { card: 'kaisoku', say: '추첨에서 쾌속 표가 당첨되었다.' } }] },
    { id: 'taifu', title: '태풍이 다가오고 있다', icon: 'typhoon', season: [1, 2], text: '큰 태풍이 다가오고 있다. 어떻게 할까?',
      ch: [{ label: '선로를 순찰한다', sub: '200만 엔', eff: { cost: 200, say: '꼼꼼히 점검했다. 무사히 넘겼다.' } },
        { label: '그대로 달린다', eff: { dice: [[4, 6, { say: '어떻게든 무사했다.' }], [1, 3, { money: -700, say: '쓰러진 나무로 선로 수리비가…' }]] } }] },
    { id: 'ooyuki', title: '하룻밤 사이 폭설', icon: 'snow', season: [3], text: '하룻밤 사이 선로가 눈에 묻혔다.',
      ch: [{ label: '눈을 치운다', sub: '250만 엔', eff: { cost: 250, say: '아침까지 제설 완료.' } },
        { label: '설경 열차를 달린다', eff: { dice: [[4, 6, { money: 900, say: '새하얀 풍경에 손님들이 대만족!' }], [1, 3, { money: -400, say: '발이 묶여 사과용 도시락 값이…' }]] } }] },
    { id: 'momiji', title: '단풍놀이 단체 손님', icon: 'momiji', season: [2], text: '단풍을 보러 온 단체 손님이 승강장에 넘쳐난다.',
      ch: [{ label: '증편한다', eff: { money: 600, say: '감사의 목소리가 가득하다.' } },
        { label: '관광 안내를 붙인다', eff: { card: 'tokkyu', say: '사례로 특급 표를 받았다.' } }] },
    { id: 'onsen', title: '온천 김의 유혹', icon: 'onsen', season: [3, 2], text: '역 옆에 족욕탕이 있다. 잠시 쉬고 싶어졌다.',
      ch: [{ label: '느긋하게 담근다', eff: { card: 'kakueki', say: '느긋하게 쉬며 잘 생각했다. 완행 표를 받았다.' } },
        { label: '족욕탕 가게를 돕는다', eff: { money: 350, say: '좋은 땀을 흘렸다.' } }] },
    { id: 'ekiben', title: '에키벤 콘테스트', icon: 'bento', text: '이 역에서 에키벤 콘테스트가 열린다.',
      ch: [{ label: '출품한다', sub: '200만 엔', eff: { cost: 200, dice: [[5, 6, { money: 1600, say: '우승! 예약이 쇄도했다!' }], [3, 4, { money: 500, say: '입상!' }], [1, 2, { say: '아쉽게도 입상 실패…' }]] } },
        { label: '심사위원이 된다', eff: { money: 200, say: '맛있었다. 사례도 받았다.' } }] },
    { id: 'kikanshi', title: '옛날 기관사 아저씨', icon: 'oldman', text: '옛날 이 선로를 달리던 기관사 아저씨가 타셨다.',
      ch: [{ label: '이야기를 듣는다', eff: { card: 'kakueki', say: '\"급할수록 돌아가라는 말이지\" 완행 표를 주었다.' } },
        { label: '운전석을 보여 준다', eff: { money: 300, say: '그립다며 크게 기뻐했다.' } }] },
    { id: 'toushi', title: '수상한 돈벌이 이야기', icon: 'fox', text: '\"절대 돈 되는 얘기가 있는데 말이야…\"',
      ch: [{ label: '올라타 본다', sub: '500만 엔', eff: { cost: 500, dice: [[6, 6, { money: 3500, say: '정말로 돈을 벌었다!' }], [1, 5, { say: '역시 수상한 이야기였다…' }]] } },
        { label: '거절한다', eff: { say: '현명한 판단!' } }] },
    { id: 'aiseki', title: '라이벌과 합석', icon: 'duel', text: '식당차에서 {rival}와(과) 합석하게 되었다.',
      ch: [{ label: '주사위 승부', sub: '500만 엔을 걸고', eff: { duel: 500 } },
        { label: '명함을 교환한다', eff: { money: 200, say: '화기애애하게 정보 교환.' } }] },
    { id: 'hanabi', title: '불꽃놀이 대회 스폰서', icon: 'firework', season: [1], text: '강변 불꽃놀이 대회에서 스폰서를 찾고 있다.',
      ch: [{ label: '스폰서가 된다', sub: '400만 엔', eff: { cost: 400, dice: [[3, 6, { money: 1500, say: '회사 이름이 들어간 불꽃이 밤하늘에!' }], [1, 2, { money: 200, say: '비 때문에 절반밖에 올라가지 못했다.' }]] } },
        { label: '구경한다', eff: { money: 100, say: '예뻤다.' } }] },
    { id: 'takarakuji', title: '연말 복권', icon: 'lottery', season: [2, 3], text: '역 앞에서 연말 복권을 팔고 있다.',
      ch: [{ label: '한 장 산다', sub: '100만 엔', eff: { cost: 100, dice: [[6, 6, { money: 2500, say: '대박!!' }], [5, 5, { money: 500, say: '당첨됐다!' }], [1, 4, { say: '꽝…' }]] } },
        { label: '사지 않는다', eff: { say: '꿈은 선로에서 이룬다.' } }] },
    { id: 'ohenro', title: '오헨로 순례자', icon: 'pilgrim', region: ['shikoku'], text: '흰 복장의 오헨로 순례자가 승강장에서 쉬고 있다.',
      ch: [{ label: '오셋타이를 한다', sub: '100만 엔', eff: { cost: 100, card: 'random', say: '사례로 표를 받았다.' } },
        { label: '배웅한다', eff: { money: 100, say: '좋은 여행 되세요.' } }] },
    { id: 'ryuhyo', title: '유빙이 찾아왔다', icon: 'ice', region: ['hokkaido'], season: [3], text: '바다가 새하얀 유빙으로 가득 찼다.',
      ch: [{ label: '관광선을 낸다', sub: '300만 엔', eff: { cost: 300, dice: [[3, 6, { money: 1400, say: '유빙 위의 물범에게 환호!' }], [1, 2, { money: 100, say: '안개 때문에 아무것도 보이지 않았다.' }]] } },
        { label: '항구에서 본다', eff: { money: 150, say: '춥다! 그래도 예쁘다.' } }] },
    { id: 'ochimono', title: '라이벌의 분실물', icon: 'wallet', text: '{rival} 사장의 지갑을 주웠다.',
      ch: [{ label: '본인에게 전해 준다', eff: { fromRival: 300, say: '\"살았다!\" 사례를 받았다.' } },
        { label: '역 분실물 담당에게', eff: { money: 100, say: '역무원에게 칭찬받았다.' } }] },
    { id: 'chumon', title: '명물 대량 주문', icon: 'box', text: '먼 마을에서 \"당신 회사의 명물을 한꺼번에 보내 주세요\"라는 주문이 왔다.',
      ch: [{ label: '받아들인다', eff: { perProp: 120, say: '가진 명물마다 팔렸다!' } },
        { label: '거절한다', eff: { say: '다음에 또.' } }] },
    { id: 'fan', title: '철도 팬 모임', icon: 'camera', text: '철도 팬들이 모여 촬영회를 열고 싶다고 한다.',
      ch: [{ label: '촬영회를 연다', eff: { money: 500, say: '셔터 소리가 멈추지 않는다.' } },
        { label: '굿즈를 판다', eff: { dice: [[4, 6, { money: 1200, say: '완판!' }], [1, 3, { money: 200, say: '그럭저럭 팔렸다.' }]] } }] },
    { id: 'tsukimi', title: '달맞이 열차', icon: 'moon', season: [2], text: '동그란 보름달. 달맞이 열차를 달리자.',
      ch: [{ label: '경단을 나눠 준다', eff: { money: 500, say: '차 안에 달빛이 스며든다.' } },
        { label: '천천히 달린다', eff: { card: 'kakueki', say: '느긋하게 달려 완행 표를 얻었다.' } }] },
    { id: 'sakuranbo', title: '결실의 계절', icon: 'fruit', season: [0, 1], text: '선로변 과일밭이 결실의 계절이다. 수확을 도와 달라는 요청이 왔다.',
      ch: [{ label: '돕는다', eff: { money: 400, say: '기념품도 가득.' } },
        { label: '직판장을 연다', sub: '200만 엔', eff: { cost: 200, dice: [[3, 6, { money: 900, say: '줄이 생겼다!' }], [1, 2, { money: 100, say: '별로 팔리지 않았다.' }]] } }] },
    { id: 'kaisatsu', title: '새 개찰구', icon: 'gate', text: '낡은 개찰구를 바꿀 때다.',
      ch: [{ label: '반짝반짝 새로 장만', sub: '300만 엔', eff: { cost: 300, card: 'kaisuu', say: '기념으로 회수권을 만들었다!' } },
        { label: '아직 쓴다', eff: { say: '정성껏 손질했다.' } }] },
  ];

  // ---------------------------------------------------------------- ことば（こむぎの ひとこと・社長の せりふ）
  KR.LINES_TALK = {
    kon: {
      buy: ['이 명물은 내가 가져가겠다.', '흥, 먼저 가져갈게.', '이건 좋은 쇼핑이야.'],
      arrive: ['일등은 해질녘 급행!', '곧장 오면 이렇게 된다.'],
      mono: ['이 역은 통째로 해질녘 색.'],
      toll: ['통행료, 고마워요!'],
      card: ['여기서 표를 끊어 주겠다.'],
      fumikiri: ['잠깐 멈춰 주실까.'],
    },
    pon: {
      buy: ['덜컥 사 버리자.', '이것도 저것도 갖고 싶네.', '좋은 명물이네.'],
      arrive: ['느긋하게 왔더니 일등이었다!', '달밤 교통, 도착~.'],
      mono: ['전부 모이면 기쁘겠네.'],
      toll: ['통행료, 고맙네.'],
      card: ['비장의 카드를 쓸게.'],
      fumikiri: ['미안해, 잠깐 기다려 줘.'],
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
