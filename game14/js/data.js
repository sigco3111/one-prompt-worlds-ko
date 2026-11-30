/* data.js — fixed scenario data: 20 provinces / 20 daimyo (1560 autumn, after Okehazama). */
(function (root) {
  'use strict';
  // stats: econ (経済力), mil (軍事力), def (守備力) — fixed by the brief (1..5)
  // snow: winter snowbound province (雪国)
  const PROVINCES = [
    { key: 'noto', name: '노토', econ: 2, mil: 2, def: 4, snow: true },
    { key: 'echigo', name: '에치고', econ: 4, mil: 5, def: 4, snow: true },
    { key: 'izu', name: '이즈', econ: 4, mil: 5, def: 4, snow: false },
    { key: 'kaga', name: '가가', econ: 3, mil: 4, def: 3, snow: true },
    { key: 'etchu', name: '엣추', econ: 2, mil: 2, def: 3, snow: true },
    { key: 'echizen', name: '에치젠', econ: 4, mil: 4, def: 3, snow: true },
    { key: 'wakasa', name: '와카사', econ: 2, mil: 2, def: 3, snow: false },
    { key: 'hida', name: '히다', econ: 1, mil: 2, def: 5, snow: true },
    { key: 'suruga', name: '도토미·스루가', econ: 4, mil: 3, def: 3, snow: false },
    { key: 'mikawa', name: '미카와', econ: 3, mil: 3, def: 3, snow: false },
    { key: 'mino', name: '미노', econ: 4, mil: 4, def: 4, snow: false },
    { key: 'yamato', name: '야마토', econ: 2, mil: 1, def: 2, snow: false },
    { key: 'kitaomi', name: '기타오미', econ: 3, mil: 3, def: 4, snow: false },
    { key: 'minamiomi', name: '미나미오미', econ: 4, mil: 4, def: 4, snow: false },
    { key: 'iga', name: '이가', econ: 1, mil: 2, def: 5, snow: false },
    { key: 'ise', name: '이세·시마', econ: 3, mil: 3, def: 3, snow: false },
    { key: 'yamashiro', name: '야마시로', econ: 3, mil: 1, def: 2, snow: false },
    { key: 'settsu', name: '셋쓰·가와치', econ: 5, mil: 5, def: 4, snow: false },
    { key: 'kai', name: '가이·시나노', econ: 3, mil: 5, def: 5, snow: true },
    { key: 'owari', name: '오와리', econ: 5, mil: 3, def: 3, snow: false },
  ];

  // daimyo i starts in province i. mon = banner character (旗印). color = clan colour.
  // ai: personality used by the CPU (aggr: willingness to attack, dev: preference for development, risk: accepted odds)
  const DAIMYO = [
    { clan: '하타케야마', name: '하타케야마 요시쓰나', mon: '하', color: '#3E7F9A', ai: { aggr: 0.35, dev: 0.6, risk: 0.70 } },
    { clan: '우에스기', name: '우에스기 겐신', mon: '비', color: '#24407A', ai: { aggr: 0.85, dev: 0.3, risk: 0.55, rival: 'kai' } },
    { clan: '호조', name: '호조 우지야스', mon: '린', color: '#2E7D4A', ai: { aggr: 0.55, dev: 0.6, risk: 0.65 } },
    { clan: '혼간지', name: '혼간지 겐뇨', short: '혼간지', mon: '본', color: '#6A4A8C', ai: { aggr: 0.55, dev: 0.4, risk: 0.60, zeal: true } },
    { clan: '진보', name: '진보 나가모토', mon: '진', color: '#B58E3C', ai: { aggr: 0.45, dev: 0.5, risk: 0.65 } },
    { clan: '아사쿠라', name: '아사쿠라 요시카게', mon: '쿠', color: '#9A5530', ai: { aggr: 0.40, dev: 0.6, risk: 0.70 } },
    { clan: '와카사 다케다', name: '다케다 요시즈미', mon: '와', color: '#84B39A', ai: { aggr: 0.35, dev: 0.6, risk: 0.70 } },
    { clan: '아네가코지', name: '아네가코지 요시요리', short: '아네가코지', mon: '네', color: '#7C8088', ai: { aggr: 0.40, dev: 0.5, risk: 0.65 } },
    { clan: '이마가와', name: '이마가와 우지자네', mon: '마', color: '#C04A6A', ai: { aggr: 0.40, dev: 0.6, risk: 0.70 } },
    { clan: '도쿠가와', name: '도쿠가와 이에야스', mon: '도', color: '#4F9ED6', ai: { aggr: 0.55, dev: 0.5, risk: 0.62 } },
    { clan: '사이토', name: '사이토 요시타쓰', mon: '사', color: '#93B53A', ai: { aggr: 0.55, dev: 0.5, risk: 0.62 } },
    { clan: '쓰쓰이', name: '쓰쓰이 준케이', mon: '쓰', color: '#B39AD0', ai: { aggr: 0.40, dev: 0.5, risk: 0.65 } },
    { clan: '아사이', name: '아사이 나가마사', mon: '이', color: '#E8963A', ai: { aggr: 0.55, dev: 0.5, risk: 0.62 } },
    { clan: '롯카쿠', name: '롯카쿠 요시카타', mon: '롯', color: '#5E4030', ai: { aggr: 0.50, dev: 0.5, risk: 0.64 } },
    { clan: '이가슈', name: '이가슈', short: '이가슈', mon: '닌', color: '#3A3A44', ai: { aggr: 0.45, dev: 0.4, risk: 0.60, ninja: true } },
    { clan: '기타바타케', name: '기타바타케 도모노리', mon: '기', color: '#6F86A6', ai: { aggr: 0.45, dev: 0.5, risk: 0.65 } },
    { clan: '아시카가', name: '아시카가 요시테루', mon: '쇼', color: '#E3A2B4', ai: { aggr: 0.35, dev: 0.6, risk: 0.70 } },
    { clan: '미요시', name: '미요시 나가요시', mon: '요', color: '#7A2635', ai: { aggr: 0.50, dev: 0.6, risk: 0.66 } },
    { clan: '다케다', name: '다케다 신겐', mon: '풍', color: '#D8432A', ai: { aggr: 0.80, dev: 0.35, risk: 0.58, rival: 'echigo' } },
    { clan: '오다', name: '오다 노부나가', mon: '오', color: '#E2B92C', ai: { aggr: 0.75, dev: 0.45, risk: 0.56 } },
  ];

  const ERA = { name: '에이로쿠', baseYear: 1558 }; // 1560 = 永禄三年
  const SEASONS = ['봄', '여름', '가을', '겨울'];

  // difficulty 1 (easy) .. 5 (very hard) — calibrated from headless simulations (tools/sim.js)
  // difficulty index = mean rank - 0.05*win% + 0.04*(100-survival%), from bot players (default AI x40 + 1-step lookahead planner x12 per clan);
  // thresholds 3.2 / 5.5 / 8.5 / 12.8. Bot-based estimate, not measured on humans.
  const DIFF = [1, 2, 1, 4, 5, 4, 3, 2, 4, 5, 4, 5, 4, 3, 2, 5, 5, 1, 3, 3];
  const FLAVOR = [
    '노토의 명문. 이웃 나라는 둘뿐이고 나나오성은 견고하다. <b>수비를 굳혀 힘을 비축</b>하고 이웃의 틈을 노려라.',
    '에치고의 용. 정예 군세로 엣추·시나노로. <b>겨울에는 눈으로 움직일 수 없으니</b> 가을까지 공략을 끝내라.',
    '간토의 영웅. 풍요롭고 강하며 이웃 나라는 이마가와·다케다뿐. <b>등 뒤가 안전</b>한 만큼 착실히 영토를 넓힐 수 있다.',
    '잇코잇키의 나라. 병사는 많지만 국력은 보통. 호쿠리쿠의 요충에서 엣추·에치젠을 노려라.',
    '우에스기·혼간지 사이에 낀 소국. <b>낮은 눈의 모략</b>으로 살아남아 틈을 노려라.',
    '호쿠리쿠의 명가. 풍요로운 에치젠에서 오미·미노·와카사를 노린다. 겨울 눈에 주의.',
    '아사쿠라·아사이 사이에 낀 소국. 이웃은 두 나라뿐이고 등 뒤는 안전하다. <b>수비를 굳히고 기습의 기회</b>를 기다려라.',
    '산골 나라의 수비는 철벽(수비 5). 하지만 가난하고 병사도 적다. <b>개발</b>로 나라를 부유하게 하라.',
    '요시모토를 잃은 이마가와가. 풍요롭지만 다케다·호조·도쿠가와에 둘러싸여 있다. 수비를 굳히고 반격하라.',
    '막 독립한 미카와. 사방이 강국에 둘러싸인 고난의 길. <b>본성의 수비</b>를 살려라.',
    '"미노를 제압하는 자가 천하를 제압한다." 일곱 나라와 접한 요충지. 공격도 수비도 바쁘다.',
    '미요시의 위협에 노출된 야마토. 병사는 최소. <b>모략과 개발</b>로 버텨야 하는 최고 난관.',
    '젊은 당주. 견고한 오다니성을 거점으로 오미·에치젠·미노로.',
    '오미의 명문. 교토에 가깝고 풍요롭고 강하다. 상락하기에 좋은 위치.',
    '닌자의 마을. 가난하지만 수비는 견고하다. <b>기습과 모략</b>을 갈고닦아라.',
    '이세의 국사. 균형 잡힌 국력. 다섯 나라와 접해 어디로든 나갈 수 있다.',
    '무로마치 쇼군. 교토를 품었지만 병사는 얼마 없다. 미요시의 위협에 <b>모략과 수비</b>로 맞서라.',
    '천하인에 가장 가까운 사내. 풍요와 병력으로 기나이를 제압하고 천하로.',
    '가이의 호랑이. 최강의 군세와 견고한 수비. 하지만 <b>여섯 나라와 접해</b> 사방에서 노림받는다. 겨울에는 눈으로 움직일 수 없다.',
    '오케하자마의 승자. <b>경제 5</b>의 재력으로 병사를 모아 미노·이세·미카와로.',
  ];
  root.GAME_DATA = { PROVINCES, DAIMYO, ERA, SEASONS, DIFF, FLAVOR };
})(typeof window !== 'undefined' ? window : globalThis);
