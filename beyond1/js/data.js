/* 戦国すごろく全国版 — 地図・大名データ
   座標は緯度経度（おおよそ）。画面座標への変換は mapgen.js が行う。
   k = 石高（1 = 10万石の目安。開墾で増える）、d = 城の守り（1〜3）、r = 地方、x = 国の形を決める補助点 */
(function (root) {
  'use strict';

  // 国（令制国を基本に、大きな国や陸奥・出羽は遊びのために分割）
  const PROV = [
    // 中国
    { id: 'nagato', n: '나가토', c: '가쓰야마성', lat: 34.2, lon: 131.08, k: 1, d: 1, r: 'chugoku', x: [[34.38, 131.4]] },
    { id: 'suo', n: '스오', c: '다카미네성', lat: 34.18, lon: 131.52, k: 2, d: 1, r: 'chugoku', x: [[34.03, 131.85], [34.1, 132.05]] },
    { id: 'iwami', n: '이와미', c: '야마부키성', lat: 34.92, lon: 132.22, k: 1, d: 1, r: 'chugoku', x: [[34.62, 131.82], [35.08, 132.48]] },
    { id: 'aki', n: '아키', c: '요시다고리야마성', lat: 34.67, lon: 132.71, k: 2, d: 2, r: 'chugoku', x: [[34.38, 132.45], [34.45, 132.95]] },
    { id: 'izumo', n: '이즈모', c: '가쓰야마토다성', lat: 35.37, lon: 133.18, k: 2, d: 2, r: 'chugoku', x: [[35.36, 132.82], [35.18, 133.0]] },
    { id: 'bingo', n: '빈고', c: '간나베성', lat: 34.62, lon: 133.18, k: 2, d: 1, r: 'chugoku', x: [[34.88, 133.02]] },
    { id: 'hoki', n: '호키', c: '하고로모이시성', lat: 35.42, lon: 133.62, k: 1, d: 1, r: 'chugoku', x: [[35.22, 133.45]] },
    { id: 'bitchu', n: '빗추', c: '빗추마쓰야마성', lat: 34.8, lon: 133.54, k: 2, d: 2, r: 'chugoku', x: [[34.55, 133.6]] },
    { id: 'mimasaka', n: '미마사카', c: '다카다성', lat: 35.08, lon: 134.02, k: 2, d: 1, r: 'chugoku', x: [] },
    { id: 'bizen', n: '비젠', c: '덴진야마성', lat: 34.7, lon: 134.16, k: 2, d: 1, r: 'chugoku', x: [[34.6, 133.9]] },
    { id: 'inaba', n: '이나바', c: '돗토리성', lat: 35.47, lon: 134.22, k: 1, d: 1, r: 'chugoku', x: [[35.3, 134.35]] },
    { id: 'tajima', n: '다지마', c: '고노스미야마성', lat: 35.46, lon: 134.8, k: 1, d: 1, r: 'chugoku', x: [[35.58, 134.7], [35.27, 134.74]] },
    { id: 'harima', n: '하리마', c: '오키시오성', lat: 34.88, lon: 134.68, k: 4, d: 1, r: 'chugoku', x: [[34.75, 134.45], [35.02, 134.9]] },
    // 近畿
    { id: 'tango', n: '단고', c: '다케베야마성', lat: 35.58, lon: 135.16, k: 1, d: 1, r: 'kinki', x: [[35.48, 135.36]] },
    { id: 'tanba', n: '단바', c: '야가미성', lat: 35.11, lon: 135.36, k: 3, d: 2, r: 'kinki', x: [[35.24, 135.5], [35.05, 135.08]] },
    { id: 'wakasa', n: '와카사', c: '노치세야마성', lat: 35.49, lon: 135.78, k: 1, d: 1, r: 'kinki', x: [[35.5, 135.52], [35.58, 135.95]] },
    { id: 'settsu', n: '셋쓰', c: '아쿠타가와야마성', lat: 34.78, lon: 135.42, k: 4, d: 2, r: 'kinki', x: [] },
    { id: 'kawachi', n: '가와치', c: '다카야성', lat: 34.62, lon: 135.66, k: 2, d: 2, r: 'kinki', x: [] },
    { id: 'izumi', n: '이즈미', c: '기시와다성', lat: 34.36, lon: 135.32, k: 1, d: 1, r: 'kinki', x: [] },
    { id: 'yamato', n: '야마토', c: '쓰쓰이성', lat: 34.52, lon: 135.88, k: 4, d: 1, r: 'kinki', x: [[34.3, 135.9]] },
    { id: 'kii', n: '기이', c: '사이카', lat: 34.06, lon: 135.45, k: 2, d: 1, r: 'kinki', x: [[33.78, 135.42], [33.78, 135.95], [34.08, 135.85], [33.95, 136.12]] },
    { id: 'yamashiro', n: '야마시로', c: '교토', lat: 35.01, lon: 135.76, k: 2, d: 1, r: 'kinki', x: [[34.8, 135.83]], kyo: true },
    { id: 'kitaomi', n: '기타오미', c: '오다니성', lat: 35.46, lon: 136.27, k: 4, d: 2, r: 'kinki', x: [] },
    { id: 'minamiomi', n: '미나미오미', c: '간논지성', lat: 35.12, lon: 136.15, k: 4, d: 2, r: 'kinki', x: [] },
    { id: 'iga', n: '이가', c: '이가우에노', lat: 34.77, lon: 136.14, k: 1, d: 1, r: 'kinki', x: [] },
    { id: 'ise', n: '이세', c: '기리야마성', lat: 34.66, lon: 136.45, k: 5, d: 1, r: 'kinki', x: [[35.02, 136.6], [34.38, 136.68], [34.28, 136.4]] },
    // 東海・甲信
    { id: 'owari', n: '오와리', c: '기요스성', lat: 35.2, lon: 136.88, k: 5, d: 1, r: 'tokai', x: [] },
    { id: 'mino', n: '미노', c: '이나바야마성', lat: 35.48, lon: 136.78, k: 5, d: 2, r: 'tokai', x: [[35.7, 136.95], [35.38, 137.2]] },
    { id: 'mikawa', n: '미카와', c: '오카자키성', lat: 34.95, lon: 137.2, k: 3, d: 1, r: 'tokai', x: [[35.15, 137.45]] },
    { id: 'totomi', n: '도토미', c: '히쿠마성', lat: 34.78, lon: 137.95, k: 3, d: 1, r: 'tokai', x: [[35.02, 137.85], [35.22, 137.86]] },
    { id: 'suruga', n: '스루가', c: '슨푸', lat: 35.02, lon: 138.4, k: 2, d: 1, r: 'tokai', x: [[35.28, 138.55]] },
    { id: 'izu', n: '이즈', c: '니라야마성', lat: 34.92, lon: 138.95, k: 1, d: 2, r: 'tokai', x: [] },
    { id: 'hida', n: '히다', c: '사쿠라보라성', lat: 36.15, lon: 137.25, k: 1, d: 1, r: 'tokai', snow: true, x: [[36.35, 136.98], [35.95, 137.35]] },
    { id: 'kai', n: '가이', c: '쓰쓰지가사키관', lat: 35.67, lon: 138.58, k: 3, d: 2, r: 'tokai', x: [[35.55, 138.85]] },
    { id: 'minamishinano', n: '미나미시나노', c: '다카토오성', lat: 35.9, lon: 137.98, k: 2, d: 2, r: 'tokai', x: [[35.55, 137.82], [36.2, 137.95], [35.4, 137.88]] },
    { id: 'kitashinano', n: '기타시나노', c: '가이즈성', lat: 36.56, lon: 138.2, k: 2, d: 1, r: 'tokai', snow: true, x: [[36.3, 138.5], [36.8, 138.35]] },
    // 北陸
    { id: 'echizen', n: '에치젠', c: '이치조다니성', lat: 35.98, lon: 136.27, k: 4, d: 2, r: 'hokuriku', snow: true, x: [[35.75, 136.08], [35.88, 136.55]] },
    { id: 'kaga', n: '가가', c: '오야마고보', lat: 36.47, lon: 136.6, k: 4, d: 2, r: 'hokuriku', snow: true, x: [[36.25, 136.45]] },
    { id: 'noto', n: '노토', c: '나나오성', lat: 37.05, lon: 136.95, k: 2, d: 3, r: 'hokuriku', snow: true, x: [[37.3, 136.85], [37.4, 137.15]] },
    { id: 'etchu', n: '엣추', c: '도야마성', lat: 36.68, lon: 137.25, k: 4, d: 1, r: 'hokuriku', snow: true, x: [[36.75, 137.62]] },
    { id: 'echigo', n: '에치고', c: '가스가야마성', lat: 37.15, lon: 138.25, k: 2, d: 2, r: 'hokuriku', snow: true, x: [[37.32, 138.6], [37.0, 138.7]] },
    { id: 'kitaechigo', n: '기타에치고', c: '시바타성', lat: 37.88, lon: 139.2, k: 2, d: 1, r: 'hokuriku', snow: true, x: [[37.6, 139.0], [38.15, 139.48]] },
    { id: 'sado', n: '사도', c: '가와라다성', lat: 38.02, lon: 138.36, k: 1, d: 1, r: 'hokuriku', snow: true, x: [[38.2, 138.42]] },
    // 関東
    { id: 'kozuke', n: '고즈케', c: '미노와성', lat: 36.4, lon: 139.0, k: 4, d: 2, r: 'kanto', x: [[36.68, 139.02]] },
    { id: 'musashi', n: '무사시', c: '가와고에성', lat: 35.9, lon: 139.45, k: 6, d: 1, r: 'kanto', x: [[35.65, 139.65], [36.1, 139.25]] },
    { id: 'sagami', n: '사가미', c: '오다와라성', lat: 35.3, lon: 139.22, k: 2, d: 3, r: 'kanto', x: [] },
    { id: 'shimotsuke', n: '시모쓰케', c: '우쓰노미야성', lat: 36.58, lon: 139.82, k: 3, d: 1, r: 'kanto', x: [[36.85, 139.72]] },
    { id: 'hitachi', n: '히타치', c: '오타성', lat: 36.45, lon: 140.38, k: 5, d: 1, r: 'kanto', x: [[36.78, 140.5]] },
    { id: 'shimousa', n: '시모사', c: '모토사쿠라성', lat: 35.85, lon: 140.15, k: 3, d: 1, r: 'kanto', x: [[36.08, 139.85]] },
    { id: 'kazusa', n: '가즈사', c: '구루리성', lat: 35.38, lon: 140.15, k: 3, d: 1, r: 'kanto', x: [] },
    { id: 'boshu', n: '아와(보소)', c: '이나무라성', lat: 35.02, lon: 139.95, k: 1, d: 1, r: 'kanto', x: [] },
    // 奥羽
    { id: 'tsugaru', n: '쓰가루', c: '오우라성', lat: 40.62, lon: 140.38, k: 1, d: 1, r: 'ou', snow: true, x: [[40.95, 140.4], [41.1, 140.6]] },
    { id: 'nanbu', n: '누카노부', c: '산노헤성', lat: 40.38, lon: 141.26, k: 2, d: 2, r: 'ou', snow: true, x: [[40.75, 141.3], [41.2, 141.15], [40.05, 141.75], [40.2, 140.8]] },
    { id: 'iwate', n: '이와테', c: '고스이지성', lat: 39.62, lon: 141.17, k: 2, d: 1, r: 'ou', snow: true, x: [[39.45, 141.65], [39.85, 141.05]] },
    { id: 'kasai', n: '가사이', c: '데라이케성', lat: 38.95, lon: 141.2, k: 2, d: 1, r: 'ou', snow: true, x: [[39.15, 141.05], [38.75, 141.45]] },
    { id: 'osaki', n: '오사키', c: '나우성', lat: 38.58, lon: 140.85, k: 2, d: 1, r: 'ou', snow: true, x: [[38.75, 140.95], [38.3, 140.85]] },
    { id: 'akita', n: '아키타', c: '히야마성', lat: 40.2, lon: 140.12, k: 1, d: 1, r: 'ou', snow: true, x: [[39.8, 140.1], [39.95, 139.85]] },
    { id: 'senboku', n: '센보쿠', c: '요코테성', lat: 39.31, lon: 140.55, k: 1, d: 1, r: 'ou', snow: true, x: [[39.6, 140.55], [39.05, 140.45]] },
    { id: 'shonai', n: '쇼나이', c: '다이호지성', lat: 38.73, lon: 139.83, k: 1, d: 1, r: 'ou', snow: true, x: [[38.95, 139.9], [39.2, 140.0]] },
    { id: 'mogami', n: '모가미', c: '야마가타성', lat: 38.25, lon: 140.33, k: 2, d: 1, r: 'ou', snow: true, x: [[38.6, 140.35], [38.82, 140.32]] },
    { id: 'okitama', n: '오키타마', c: '요네자와성', lat: 37.91, lon: 140.12, k: 2, d: 2, r: 'ou', snow: true, x: [[38.05, 139.95]] },
    { id: 'shinobu', n: '시노부', c: '오모리성', lat: 37.73, lon: 140.42, k: 2, d: 1, r: 'ou', snow: true, x: [[37.92, 140.6]] },
    { id: 'aizu', n: '아이즈', c: '구로카와성', lat: 37.49, lon: 139.93, k: 2, d: 2, r: 'ou', snow: true, x: [[37.65, 139.7], [37.2, 139.7]] },
    { id: 'soma', n: '소마', c: '오다카성', lat: 37.56, lon: 140.99, k: 1, d: 1, r: 'ou', x: [[37.8, 140.92]] },
    { id: 'tamura', n: '다무라', c: '미하루성', lat: 37.44, lon: 140.49, k: 1, d: 1, r: 'ou', snow: true, x: [[37.6, 140.38]] },
    { id: 'shirakawa', n: '시라카와', c: '시라카와성', lat: 37.11, lon: 140.24, k: 1, d: 1, r: 'ou', snow: true, x: [[36.95, 140.35]] },
    { id: 'iwaki', n: '이와키', c: '오다테성', lat: 37.05, lon: 140.89, k: 1, d: 1, r: 'ou', x: [[37.25, 140.95]] },
    // 四国
    { id: 'awaji', n: '아와지', c: '다이마쓰성', lat: 34.35, lon: 134.88, k: 1, d: 1, r: 'shikoku', x: [] },
    { id: 'awa', n: '아와(시코쿠)', c: '쇼즈이성', lat: 33.98, lon: 134.32, k: 2, d: 1, r: 'shikoku', x: [[33.85, 134.5], [34.0, 134.0]] },
    { id: 'sanuki', n: '사누키', c: '소고성', lat: 34.22, lon: 133.92, k: 2, d: 1, r: 'shikoku', x: [[34.15, 133.65]] },
    { id: 'iyo', n: '이요', c: '유즈키성', lat: 33.85, lon: 132.79, k: 2, d: 1, r: 'shikoku', x: [[33.95, 133.1], [33.95, 133.45]] },
    { id: 'minamiiyo', n: '미나미이요', c: '구로세성', lat: 33.37, lon: 132.53, k: 2, d: 1, r: 'shikoku', x: [[33.55, 132.6], [33.15, 132.55]] },
    { id: 'tosa', n: '도사', c: '오코성', lat: 33.6, lon: 133.65, k: 2, d: 1, r: 'shikoku', x: [[33.55, 133.95], [33.45, 133.35]] },
    { id: 'hatatosa', n: '하타', c: '나카무라고쇼', lat: 32.99, lon: 132.93, k: 1, d: 1, r: 'shikoku', x: [[33.2, 133.05]] },
    // 九州
    { id: 'buzen', n: '부젠', c: '가와라다케성', lat: 33.62, lon: 130.95, k: 1, d: 2, r: 'kyushu', x: [[33.55, 131.2]] },
    { id: 'bungo', n: '분고', c: '후나이', lat: 33.2, lon: 131.55, k: 4, d: 1, r: 'kyushu', x: [[33.0, 131.4], [33.5, 131.6], [33.32, 131.0]] },
    { id: 'chikuzen', n: '지쿠젠', c: '다치바나야마성', lat: 33.66, lon: 130.47, k: 3, d: 2, r: 'kyushu', x: [[33.45, 130.7]] },
    { id: 'chikugo', n: '지쿠고', c: '야나가와성', lat: 33.22, lon: 130.58, k: 3, d: 2, r: 'kyushu', x: [[33.3, 130.75]] },
    { id: 'hizen', n: '히젠', c: '무라나카성', lat: 33.27, lon: 130.12, k: 3, d: 1, r: 'kyushu', x: [[33.4, 129.95]] },
    { id: 'nishihizen', n: '니시히젠', c: '히노에성', lat: 32.88, lon: 129.98, k: 1, d: 1, r: 'kyushu', x: [[33.3, 129.65], [32.75, 129.85], [32.65, 130.25]] },
    { id: 'higo', n: '히고', c: '구마모토성', lat: 32.83, lon: 130.8, k: 2, d: 1, r: 'kyushu', x: [[32.95, 131.1], [33.05, 130.75]] },
    { id: 'minamihigo', n: '미나미히고', c: '히토요시성', lat: 32.21, lon: 130.76, k: 1, d: 1, r: 'kyushu', x: [[32.5, 130.62]] },
    { id: 'hyuga', n: '휴가', c: '도노코리성', lat: 32.08, lon: 131.38, k: 1, d: 1, r: 'kyushu', x: [[32.5, 131.55], [31.7, 131.3]] },
    { id: 'osumi', n: '오스미', c: '다카야마성', lat: 31.33, lon: 130.95, k: 2, d: 1, r: 'kyushu', x: [[31.7, 130.9]] },
    { id: 'satsuma', n: '사쓰마', c: '우치성', lat: 31.6, lon: 130.52, k: 3, d: 2, r: 'kyushu', x: [[31.85, 130.35], [31.35, 130.4]] },
  ];

  // 国境（R=街道 1歩, P=峠 2歩, S=海路 2歩）
  const EDGES = `
nagato suo R; nagato iwami P; nagato buzen S;
suo aki R; suo iwami P; iwami aki P; iwami izumo R; aki bingo R; bingo izumo P; izumo hoki R;
bingo bitchu R; hoki mimasaka P; hoki inaba R; hoki bitchu P; bitchu bizen R; bitchu mimasaka P;
mimasaka bizen R; mimasaka inaba P; mimasaka harima P; bizen harima R; inaba tajima R; tajima harima P;
tajima tango R; tajima tanba P; harima settsu R; harima tanba P; tango tanba R; tango wakasa R;
tanba wakasa P; tanba settsu R; tanba yamashiro R; wakasa echizen R; wakasa kitaomi P;
settsu yamashiro R; settsu kawachi R; settsu izumi R; kawachi izumi R; kawachi yamato P;
kawachi yamashiro R; kawachi kii P; izumi kii P; yamato yamashiro R; yamato kii P; yamato iga P;
yamato ise P; yamashiro minamiomi R; minamiomi kitaomi R; minamiomi iga P; minamiomi ise P;
kitaomi mino R; kitaomi echizen P; iga ise P; ise owari R; ise mino R; ise kii P; owari mino R;
owari mikawa R; mino hida P; mino minamishinano P; mino echizen P; mikawa totomi R;
mikawa minamishinano P; totomi suruga R; totomi minamishinano P; suruga izu R; suruga kai P;
suruga sagami P; izu sagami P; kai minamishinano R; kai sagami P; kai musashi P;
minamishinano kitashinano R; minamishinano hida P; hida etchu P; kitashinano echigo R;
kitashinano kozuke P; echizen kaga R; kaga noto R; kaga etchu P; noto etchu R; etchu echigo P;
echigo kitaechigo R; echigo kozuke P; echigo sado S; sagami musashi R; musashi kozuke R; musashi shimotsuke R;
musashi shimousa R; kozuke shimotsuke R; shimotsuke hitachi R; shimousa hitachi R;
shimousa kazusa R; kazusa boshu R; sagami boshu S;
harima awaji S; awaji awa S; kii awa S; bizen sanuki S; aki iyo S; iyo bungo S;
awa sanuki P; awa tosa P; awa iyo P; sanuki iyo R; iyo tosa P; iyo minamiiyo R; minamiiyo hatatosa P; tosa hatatosa R;
buzen bungo R; buzen chikuzen R; chikuzen chikugo R; chikuzen hizen R; chikugo hizen R; chikugo higo R;
chikugo bungo P; bungo higo P; bungo hyuga P; higo hyuga P; higo minamihigo R; minamihigo hyuga P;
minamihigo satsuma P; minamihigo osumi P; hyuga osumi R; osumi satsuma R; hizen nishihizen R; nishihizen higo S;
tsugaru nanbu P; tsugaru akita P; nanbu iwate R; nanbu akita P; akita senboku R; senboku iwate P;
iwate kasai R; senboku kasai P; senboku mogami P; akita shonai R; shonai mogami R; kasai osaki R;
osaki mogami P; osaki shinobu R; osaki soma R; mogami okitama R; okitama shinobu P; okitama aizu P;
okitama kitaechigo P; shonai kitaechigo R; shinobu soma P; shinobu tamura R; aizu tamura P;
aizu shirakawa P; aizu kitaechigo P; aizu shimotsuke P; tamura shirakawa R; tamura soma P; tamura iwaki P;
shirakawa shimotsuke R; shirakawa hitachi P; shirakawa iwaki P; iwaki hitachi R; iwaki soma R`;

  // 峠・海路の名前（雰囲気づけ。無いものは「〇〇境」）
  const PASS_NAMES = {
    'kitaomi-mino': '세키가하라', 'yamashiro-minamiomi': '오사카', 'minamiomi-ise': '스즈카 고개',
    'izu-sagami': '하코네', 'suruga-sagami': '아시가라 고개', 'kitashinano-kozuke': '우스이 고개',
    'echigo-kozuke': '미쿠니 고개', 'etchu-echigo': '오야시라즈', 'kaga-etchu': '구리카라 고개',
    'kitaomi-echizen': '기노메 고개', 'totomi-minamishinano': '아오쿠즈레', 'tanba-yamashiro': '오이노사카',
    'kawachi-yamato': '구라가리 고개', 'sagami-boshu': '우라가 수도', 'owari-mikawa': '오케하자마',
    'kai-musashi': '가리사카 고개', 'suruga-kai': '나카미치', 'kitashinano-minamishinano': '젠코지 길',
    'kitashinano-echigo': '호쿠리쿠 가도', 'mino-minamishinano': '미사카 고개', 'hida-etchu': '엣추 가도',
    'ise-owari': '나가시마', 'kawachi-kii': '기미 고개', 'izumi-kii': '오노야마 고개', 'settsu-harima': '사이고쿠 가도',
    'nagato-buzen': '간몬 해협', 'harima-awaji': '아카시 해협', 'awaji-awa': '나루토', 'kii-awa': '기이 수도',
    'bizen-sanuki': '빈산 세토', 'aki-iyo': '게이요 제도', 'iyo-bungo': '호요 해협', 'echigo-sado': '사도 해협',
    'awa-sanuki': '오사카 고개', 'shirakawa-shimotsuke': '시라카와 관문', 'iwaki-hitachi': '나코소 관문',
    'okitama-shinobu': '이타야 고개', 'aizu-tamura': '나카야마 고개', 'shonai-kitaechigo': '네즈가세키',
    'okitama-kitaechigo': '주산 고개', 'senboku-iwate': '센간 고개', 'osaki-mogami': '나타기리 고개',
    'senboku-mogami': '시메네 고개', 'nishihizen-higo': '아리아케해', 'aizu-kitaechigo': '아가노가와',
    'aizu-shimotsuke': '산노 고개', 'osaki-shinobu': '오슈 가도', 'minamihigo-satsuma': '가쿠토 고개',
    'bungo-higo': '아소 길', 'tsugaru-nanbu': '쓰가루 고개', 'nanbu-akita': '가즈노',
  };

  // 大名。major = プレイヤーが選べる主要大名（本格的なCPU）。それ以外は簡易CPU。
  // start の先頭が本拠。armies を省いた家は、各国に1軍ずつ（本拠5・他4）。
  const CLANS = [
    { id: 'oda', n: '오다', who: '오다 노부나가', mon: '오', col: '#d9a300', major: true, lvl: 1,
      trait: 'reroll', tn: '천하포무', td: '매 계절 한 번, 원하는 주사위 하나를 다시 굴릴 수 있다',
      start: ['owari'], armies: [['owari', 7], ['owari-mikawa', 6]],
      blurb: '오와리 한 나라의 작은 세력. 동쪽에서 이마가와의 대군이 다가오고, 북쪽에는 사이토의 미노가 있다.' },
    { id: 'imagawa', n: '이마가와', who: '이마가와 요시모토', mon: '이', col: '#7b4ba8', major: true, lvl: 2,
      trait: 'bigarmy', tn: '해도제일의 궁수', td: '새로 출진하는 군세의 병력이 많다(+2)',
      start: ['suruga', 'totomi', 'mikawa'], armies: [['mikawa', 7], ['totomi', 6], ['suruga', 5]],
      blurb: '도카이도 세 나라를 다스리는 대다이묘. 상경길에 올라 있다.' },
    { id: 'takeda', n: '다케다', who: '다케다 신겐', mon: '다', col: '#c7302b', major: true, lvl: 2,
      trait: 'mountain', tn: '풍림화산', td: '고개를 평지와 같은 1걸음으로 넘는다(겨울에도)',
      start: ['kai', 'minamishinano', 'kitashinano'], armies: [['kai', 7], ['minamishinano', 6], ['kitashinano', 6]],
      blurb: '가이와 시나노를 다스리는 기마 군단. 가와나카지마에서 우에스기와 마주한다.' },
    { id: 'uesugi', n: '우에스기', who: '우에스기 겐신', mon: '우', col: '#2950a8', major: true, lvl: 3,
      trait: 'charge', tn: '군신', td: '공격할 때 항상 +1',
      start: ['echigo', 'kitaechigo'], armies: [['echigo', 7], ['kitaechigo', 5]],
      blurb: '에치고의 용. 의를 위해 간토와 시나노로 출진한다.' },
    { id: 'hojo', n: '호조', who: '호조 우지야스', mon: '호', col: '#2b9150', major: true, lvl: 1,
      trait: 'fortress', tn: '난공불락', td: '자국 성의 수비가 모두 +1',
      start: ['sagami', 'izu', 'musashi'], armies: [['musashi', 6], ['sagami', 6], ['izu', 4]],
      blurb: '오다와라를 근거지로 간토의 패권을 노린다.' },
    { id: 'asakura', n: '아사쿠라', who: '아사쿠라 요시카게', mon: '아', col: '#6e7e1c', major: true, lvl: 1,
      trait: 'meimon', tn: '명문의 성하', td: '자국 수비병 상한 +1, 매 계절 2씩 회복',
      start: ['echizen'], armies: [['echizen', 7], ['echizen-kaga', 4]],
      blurb: '이치조다니에서 번영하는 명문. 북쪽에는 가가의 잇코잇키가 있다.' },
    { id: 'miyoshi', n: '미요시', who: '미요시 나가요시', mon: '미', col: '#b8467f', major: true, lvl: 2,
      trait: 'rich', tn: '기나이의 부', td: '쉰 군세의 병력 회복이 +1',
      start: ['settsu', 'yamashiro', 'izumi', 'awa', 'sanuki', 'awaji'], armies: [['yamashiro', 6], ['settsu', 6], ['awa', 5]],
      blurb: '기나이와 시코쿠 동부를 장악한 천하인. 다만 사방에서 노림을 받는다.' },
    { id: 'mori', n: '모리', who: '모리 모토나리', mon: '모', col: '#1d7070', major: true, lvl: 2,
      trait: 'arrows', tn: '세 개의 화살', td: '이웃 아군의 지원이 +2가 아니라 +3',
      start: ['aki', 'suo', 'nagato', 'bingo'], armies: [['aki', 7], ['suo', 5], ['bingo', 5]],
      blurb: '모신. 오우치를 멸하고 아마고와 오토모를 견제한다.' },
    { id: 'amago', n: '아마고', who: '아마고 하루히사', mon: '아', col: '#d9734e', major: true, lvl: 3,
      trait: 'plunder', tn: '산인의 영웅', td: '성을 함락시킨 군세의 병력이 +1',
      start: ['izumo', 'iwami', 'hoki'], armies: [['izumo', 6], ['iwami', 5], ['hoki', 4]],
      blurb: '여덟 나라의 슈고. 모리의 대두를 막을 수 있을까.' },
    { id: 'otomo', n: '오토모', who: '오토모 소린', mon: '토', col: '#3d86c6', major: true, lvl: 3,
      trait: 'cannon', tn: '구니쿠즈시', td: '성을 공격할 때 +2(남만에서 들어온 대포)',
      start: ['bungo', 'buzen', 'chikuzen'], armies: [['bungo', 7], ['chikuzen', 6], ['buzen', 4]],
      blurb: '기타규슈에 패권을 떨친다. 남만의 부와 대포를 가졌다.' },
    { id: 'shimazu', n: '시마즈', who: '시마즈 다카히사', mon: '마', col: '#8a2232', major: true, lvl: 1,
      trait: 'ambush', tn: '쓰리노부세', td: '기습으로 공격할 때 +2',
      start: ['satsuma'], armies: [['satsuma', 7], ['osumi-satsuma', 5]],
      blurb: '사쓰마의 영웅. 남규슈 통일에서 시작한다.' },
    { id: 'chosokabe', n: '조소카베', who: '조소카베 모토치카', mon: '조', col: '#8a5a2b', major: true, lvl: 2,
      trait: 'ichiryo', tn: '이료구소쿠', td: '징병으로 모이는 병력이 +2',
      start: ['tosa'], armies: [['tosa', 7], ['hatatosa-tosa', 5]],
      blurb: '도사의 작은 영주. 반농반병의 이료구소쿠를 이끌고 시코쿠를 노린다.' },
    { id: 'date', n: '다테', who: '다테 하루무네', mon: '다', col: '#4a4378', major: true, lvl: 3,
      trait: 'snow', tn: '오슈 단다이', td: '겨울에도 발이 둔해지지 않는다(눈과 겨울 고개의 추가 없음)',
      start: ['okitama', 'shinobu'], armies: [['okitama', 6], ['shinobu', 6]],
      blurb: '오슈 단다이. 남오우의 여러 가문을 따르게 하려 한다.' },
    { id: 'ryuzoji', n: '류조지', who: '류조지 다카노부', mon: '류', col: '#b5651d', major: true, lvl: 2,
      trait: 'mamushi', tn: '히젠의 곰', td: '합전에서 이기면 적의 피해 +1',
      start: ['hizen'], armies: [['hizen', 7], ['hizen-nishihizen', 5]],
      blurb: '히젠의 곰. 오토모의 그늘에서 벗어날 수 있을까.' },
    { id: 'satake', n: '사타케', who: '사타케 요시시게', mon: '사', col: '#1f8fa8', major: true, lvl: 3,
      trait: 'gold', tn: '히타치의 금산', td: '개간과 축성의 진행이 +2',
      start: ['hitachi'], armies: [['hitachi', 7], ['shirakawa-hitachi', 5]],
      blurb: '반도타로. 금산의 부로 호조와 오슈 사이에 세력을 넓힌다.' },

    // その他の大名（簡易CPU）
    { id: 'saito', n: '사이토', who: '사이토 요시타쓰', mon: '사', col: '#8c6d4f', start: ['mino'] },
    { id: 'azai', n: '아자이', who: '아자이 나가마사', mon: '아', col: '#6d7f99', start: ['kitaomi'], armies: [['kitaomi', 6], ['kitaomi-wakasa', 4]] },
    { id: 'rokkaku', n: '롯카쿠', who: '롯카쿠 요시카타', mon: '로', col: '#9a8455', start: ['minamiomi'] },
    { id: 'kitabatake', n: '기타바타케', who: '기타바타케 도모노리', mon: '세', col: '#7d9a78', start: ['ise', 'iga'] },
    { id: 'hatakeyama', n: '하타케야마', who: '하타케야마 다카마사', mon: '하', col: '#a07a8c', start: ['kawachi', 'kii'] },
    { id: 'tsutsui', n: '쓰쓰이', who: '쓰쓰이 준케이', mon: '쓰', col: '#8a8f5a', start: ['yamato'] },
    { id: 'hatano', n: '하타노', who: '하타노 모토히데', mon: '하', col: '#6f8a8a', start: ['tanba'] },
    { id: 'isshiki', n: '잇시키', who: '잇시키 요시미치', mon: '이', col: '#9c8a70', start: ['tango'] },
    { id: 'wtakeda', n: '와카사 다케다', who: '다케다 모토쓰나', mon: '와', col: '#b08a6a', start: ['wakasa'] },
    { id: 'yamana', n: '야마나', who: '야마나 스케토요', mon: '야', col: '#7a8fae', start: ['tajima', 'inaba'] },
    { id: 'akamatsu', n: '아카마쓰', who: '아카마쓰 요시스케', mon: '아', col: '#a8695d', start: ['harima'] },
    { id: 'urakami', n: '우라가미', who: '우라가미 무네카게', mon: '우', col: '#6f8f6f', start: ['bizen', 'mimasaka'] },
    { id: 'mimura', n: '미무라', who: '미무라 이에치카', mon: '미', col: '#a39a6b', start: ['bitchu'] },
    { id: 'honganji', n: '혼간지', who: '가가 잇코잇키', mon: '혼', col: '#7c6f9a', start: ['kaga'], armies: [['kaga', 6], ['etchu-kaga', 5]] },
    { id: 'nhatakeyama', n: '노토 하타케야마', who: '하타케야마 요시쓰나', mon: '노', col: '#8fa08a', start: ['noto'] },
    { id: 'jinbo', n: '진보', who: '진보 나가모토', mon: '진', col: '#a88f6a', start: ['etchu'] },
    { id: 'mitsuki', n: '미키', who: '미키 요시요리', mon: '기', col: '#7f9488', start: ['hida'] },
    { id: 'honma', n: '혼마', who: '혼마 가문', mon: '마', col: '#7a90a0', start: ['sado'] },
    { id: 'nagano', n: '나가노', who: '나가노 나리마사', mon: '나', col: '#a0906a', start: ['kozuke'] },
    { id: 'utsunomiya', n: '우쓰노미야', who: '우쓰노미야 히로쓰나', mon: '우', col: '#8e7aa0', start: ['shimotsuke'] },
    { id: 'chiba', n: '지바', who: '지바 다네토미', mon: '지', col: '#a07d6a', start: ['shimousa'] },
    { id: 'satomi', n: '사토미', who: '사토미 요시타카', mon: '사', col: '#6a9a8f', start: ['kazusa', 'boshu'] },
    { id: 'nanbu', n: '난부', who: '난부 하루마사', mon: '난', col: '#8a7d5a', start: ['nanbu', 'tsugaru'] },
    { id: 'shiba', n: '시바', who: '고스이지 시바 가문', mon: '바', col: '#7a8aa8', start: ['iwate'] },
    { id: 'ando', n: '안도', who: '안도 치카스에', mon: '도', col: '#a07f6a', start: ['akita'] },
    { id: 'onodera', n: '오노데라', who: '오노데라 가게미치', mon: '노', col: '#6f9a7a', start: ['senboku'] },
    { id: 'kasai', n: '가사이', who: '가사이 하루노부', mon: '가', col: '#a0886f', start: ['kasai'] },
    { id: 'osaki', n: '오사키', who: '오사키 요시나오', mon: '사', col: '#8a7aa0', start: ['osaki'] },
    { id: 'daihoji', n: '다이호지', who: '다이호지 요시마스', mon: '다', col: '#7aa08f', start: ['shonai'] },
    { id: 'mogami', n: '모가미', who: '모가미 요시아키', mon: '모', col: '#a07a80', start: ['mogami'] },
    { id: 'ashina', n: '아시나', who: '아시나 모리우지', mon: '아', col: '#8f9a5f', start: ['aizu'] },
    { id: 'soma', n: '소마', who: '소마 모리타네', mon: '소', col: '#6f8aa5', start: ['soma'] },
    { id: 'tamura', n: '다무라', who: '다무라 다카아키', mon: '타', col: '#a5946a', start: ['tamura'] },
    { id: 'shirakawa', n: '시라카와 유키', who: '시라카와 하루쓰나', mon: '시', col: '#8a9fa8', start: ['shirakawa'] },
    { id: 'iwaki', n: '이와키', who: '이와키 시게타카', mon: '이', col: '#9a7f9a', start: ['iwaki'] },
    { id: 'kono', n: '고노', who: '고노 미치노부', mon: '고', col: '#6f9a95', start: ['iyo'] },
    { id: 'saionji', n: '사이온지', who: '사이온지 사네미쓰', mon: '사', col: '#a58a6a', start: ['minamiiyo'] },
    { id: 'ichijo', n: '이치조', who: '이치조 가네사다', mon: '이', col: '#8f8faf', start: ['hatatosa'] },
    { id: 'kamachi', n: '가마치', who: '가마치 아키모리', mon: '가', col: '#9a9a6a', start: ['chikugo'] },
    { id: 'arima', n: '아리마', who: '아리마 요시사다', mon: '아', col: '#7a9fa0', start: ['nishihizen'] },
    { id: 'aso', n: '아소', who: '아소 고레마사', mon: '소', col: '#a08a8f', start: ['higo'] },
    { id: 'sagara', n: '사가라', who: '사가라 요시하루', mon: '라', col: '#7f9a6a', start: ['minamihigo'] },
    { id: 'ito', n: '이토', who: '이토 요시스케', mon: '이', col: '#9a7fa5', start: ['hyuga'] },
    { id: 'kimotsuki', n: '기모쓰키', who: '기모쓰키 가네쓰구', mon: '기', col: '#a59a7a', start: ['osumi'] },
  ];

  // 海岸線（緯度, 経度）
  const COAST = {
    honshu: [[33.95,130.92],[34.1,130.88],[34.3,130.86],[34.38,130.95],[34.42,131.2],[34.43,131.4],[34.55,131.55],[34.66,131.7],[34.7,131.85],[34.85,132.0],[34.95,132.13],[35.05,132.28],[35.15,132.42],[35.25,132.55],[35.4,132.63],[35.47,132.7],[35.53,132.95],[35.57,133.2],[35.55,133.32],[35.47,133.3],[35.43,133.38],[35.5,133.6],[35.52,133.85],[35.53,134.05],[35.55,134.25],[35.6,134.45],[35.63,134.65],[35.65,134.85],[35.7,135.05],[35.78,135.22],[35.68,135.28],[35.55,135.2],[35.52,135.32],[35.49,135.42],[35.53,135.55],[35.5,135.72],[35.58,135.9],[35.65,136.05],[35.75,136.02],[35.98,135.96],[36.1,136.08],[36.22,136.15],[36.4,136.4],[36.6,136.6],[36.75,136.72],[36.9,136.77],[37.1,136.73],[37.29,136.77],[37.4,136.9],[37.48,137.1],[37.53,137.35],[37.42,137.3],[37.3,137.18],[37.15,137.05],[37.05,136.97],[36.92,137.0],[36.8,137.05],[36.76,137.22],[36.82,137.4],[36.95,137.65],[37.03,137.85],[37.13,138.1],[37.2,138.25],[37.37,138.55],[37.55,138.72],[37.7,138.85],[37.92,139.05],[38.05,139.25],[38.22,139.45],[38.45,139.55],[38.62,139.6],[38.92,139.82],[39.2,139.9],[39.4,140.03],[39.73,140.05],[39.85,139.95],[39.95,139.7],[40.0,139.85],[40.1,140.0],[40.22,140.02],[40.5,139.97],[40.65,139.92],[40.78,140.2],[41.0,140.3],[41.25,140.35],[41.1,140.55],[40.84,140.74],[40.9,140.88],[40.88,141.12],[41.05,141.25],[41.28,141.2],[41.15,140.82],[41.4,140.85],[41.53,140.92],[41.43,141.46],[41.2,141.42],[40.95,141.4],[40.68,141.42],[40.52,141.55],[40.2,141.8],[39.65,141.98],[39.27,141.9],[39.0,141.75],[38.85,141.62],[38.3,141.5],[38.4,141.25],[38.3,141.05],[38.1,140.98],[37.85,140.95],[37.4,141.03],[37.05,140.92],[36.9,140.8],[36.75,140.72],[36.55,140.65],[36.35,140.58],[36.1,140.6],[35.95,140.7],[35.72,140.87],[35.65,140.7],[35.5,140.45],[35.37,140.4],[35.15,140.32],[35.1,140.1],[34.95,139.95],[34.9,139.85],[35.0,139.82],[35.15,139.83],[35.3,139.8],[35.38,139.92],[35.55,140.05],[35.65,140.05],[35.69,139.95],[35.66,139.78],[35.53,139.72],[35.45,139.65],[35.3,139.68],[35.14,139.62],[35.25,139.55],[35.3,139.45],[35.28,139.25],[35.22,139.12],[35.1,139.08],[34.97,139.12],[34.82,139.05],[34.68,138.97],[34.6,138.85],[34.7,138.75],[34.85,138.76],[34.98,138.78],[35.1,138.86],[35.13,138.65],[35.05,138.5],[34.9,138.33],[34.75,138.27],[34.6,138.22],[34.65,138.0],[34.68,137.75],[34.7,137.55],[34.62,137.3],[34.58,137.02],[34.64,137.08],[34.7,137.25],[34.76,137.33],[34.82,137.22],[34.86,137.05],[34.8,136.98],[34.69,136.97],[34.78,136.87],[34.92,136.83],[35.04,136.84],[35.07,136.76],[35.05,136.69],[34.96,136.63],[34.85,136.58],[34.72,136.52],[34.58,136.55],[34.5,136.72],[34.48,136.85],[34.38,136.9],[34.28,136.9],[34.25,136.75],[34.25,136.55],[34.15,136.35],[34.07,136.2],[33.88,136.1],[33.72,135.99],[33.55,135.88],[33.44,135.76],[33.5,135.55],[33.62,135.42],[33.73,135.37],[33.88,135.15],[34.03,135.18],[34.15,135.1],[34.23,135.15],[34.33,135.25],[34.46,135.37],[34.57,135.45],[34.68,135.43],[34.7,135.3],[34.68,135.18],[34.64,135.0],[34.72,134.8],[34.75,134.6],[34.73,134.39],[34.65,134.2],[34.61,134.15],[34.55,134.0],[34.48,133.85],[34.5,133.65],[34.48,133.5],[34.42,133.38],[34.4,133.2],[34.4,133.05],[34.34,132.92],[34.23,132.58],[34.3,132.45],[34.25,132.3],[34.17,132.22],[34.0,132.12],[33.95,131.95],[34.05,131.8],[34.03,131.57],[33.98,131.4],[33.95,131.25],[33.95,131.05]],
    shikoku: [[34.35,134.05],[34.33,134.2],[34.23,134.4],[34.2,134.62],[34.05,134.6],[33.9,134.68],[33.75,134.58],[33.6,134.4],[33.25,134.18],[33.42,133.95],[33.5,133.55],[33.38,133.28],[33.2,133.12],[32.95,133.0],[32.72,133.02],[32.92,132.72],[33.2,132.53],[33.46,132.42],[33.34,132.02],[33.45,132.25],[33.6,132.5],[33.83,132.7],[33.98,132.78],[34.08,133.0],[33.92,133.18],[33.97,133.3],[34.02,133.55],[34.12,133.65],[34.3,133.8],[34.32,133.88]],
    kyushu: [[33.95,130.97],[33.9,130.88],[33.92,130.78],[33.85,130.55],[33.62,130.4],[33.6,130.18],[33.47,129.97],[33.55,129.88],[33.3,129.85],[33.35,129.55],[33.15,129.7],[32.95,129.68],[32.72,129.85],[32.58,129.75],[32.68,129.95],[32.72,130.2],[32.6,130.27],[32.78,130.37],[32.92,130.25],[33.12,130.25],[33.15,130.4],[33.0,130.43],[32.95,130.45],[32.8,130.6],[32.65,130.65],[32.5,130.58],[32.2,130.38],[32.08,130.3],[31.98,130.2],[31.82,130.22],[31.7,130.26],[31.5,130.3],[31.28,130.22],[31.27,130.3],[31.18,130.5],[31.23,130.65],[31.42,130.55],[31.6,130.57],[31.73,130.67],[31.72,130.77],[31.5,130.7],[31.32,130.75],[31.0,130.66],[31.05,130.85],[31.28,131.05],[31.47,131.1],[31.38,131.35],[31.6,131.38],[31.92,131.45],[32.13,131.52],[32.42,131.63],[32.58,131.7],[32.95,131.92],[33.13,131.82],[33.27,131.62],[33.3,131.5],[33.48,131.68],[33.66,131.6],[33.6,131.2],[33.72,131.0]],
    awaji: [[34.6,135.0],[34.45,134.98],[34.33,134.92],[34.22,134.82],[34.25,134.68],[34.4,134.72],[34.52,134.88]],
    sado: [[38.32,138.5],[38.2,138.55],[38.05,138.52],[37.95,138.5],[37.82,138.32],[37.86,138.22],[38.0,138.3],[38.08,138.25],[38.22,138.32],[38.3,138.42]],
    ezo: [[41.77,140.72],[41.68,140.43],[41.42,140.1],[41.55,140.0],[41.87,140.12],[42.1,140.0],[42.45,139.85],[42.7,140.05],[42.98,140.5],[43.35,140.35],[43.2,140.78],[43.2,141.0],[43.25,141.3],[43.6,141.4],[43.6,142.5],[42.5,143.3],[42.17,142.77],[42.33,142.37],[42.5,142.0],[42.62,141.6],[42.55,141.35],[42.42,141.1],[42.32,140.97],[42.47,140.85],[42.52,140.38],[42.25,140.27],[42.1,140.58],[42.03,140.82],[41.82,141.17],[41.73,140.95]],
    oki: [[36.33,133.2],[36.3,133.35],[36.2,133.35],[36.15,133.2],[36.25,133.1]],
    tsushima: [[34.65,129.2],[34.7,129.45],[34.2,129.35],[34.3,129.2]],
    iki: [[33.82,129.68],[33.8,129.78],[33.73,129.75],[33.75,129.66]],
    goto: [[32.75,128.75],[32.8,128.9],[32.62,128.85],[32.65,128.7]],
    amakusa: [[32.55,130.15],[32.5,130.35],[32.35,130.3],[32.2,130.1],[32.4,129.98]],
    shodo: [[34.52,134.18],[34.5,134.35],[34.45,134.38],[34.43,134.25],[34.47,134.15]],
    oshima: [[34.78,139.35],[34.75,139.42],[34.68,139.38],[34.72,139.33]],
  };
  const LAKES = [
    [[35.52,136.15],[35.47,136.22],[35.38,136.26],[35.28,136.18],[35.18,136.08],[35.08,135.98],[35.0,135.88],[35.05,135.86],[35.15,135.93],[35.27,136.0],[35.38,136.02],[35.48,136.05]],
    [[37.55,140.05],[37.52,140.15],[37.42,140.12],[37.43,140.03]],
  ];

  // 遊べない陸地（色だけ）
  const OUTER = [
    { n: '에조', isl: 'ezo', pts: [[42.2, 140.4], [43.0, 141.5]] },
    { n: '오키', isl: 'oki', pts: [[36.24, 133.24]] },
    { n: '쓰시마', isl: 'tsushima', pts: [[34.45, 129.33]] },
    { n: '이키', isl: 'iki', pts: [[33.77, 129.72]] },
    { n: '고토', isl: 'goto', pts: [[32.7, 128.8]] },
    { n: '아마쿠사', isl: 'amakusa', pts: [[32.4, 130.15]] },
    { n: '쇼도시마', isl: 'shodo', pts: [[34.48, 134.26]] },
    { n: '이즈오시마', isl: 'oshima', pts: [[34.73, 139.38]] },
  ];

  // 山がちな国（墨の山を多めに描く）
  const MOUNTAIN = { hida: 1, kai: 0.8, minamishinano: 1, kitashinano: 0.8, kozuke: 0.5, mimasaka: 0.6, tanba: 0.5, kii: 0.7, iga: 0.4, echigo: 0.4, iwami: 0.5, hoki: 0.4, yamato: 0.4, etchu: 0.4, izu: 0.3, suruga: 0.3, mino: 0.3, echizen: 0.4, kaga: 0.3, bingo: 0.3, aki: 0.3, tajima: 0.5, inaba: 0.3, bitchu: 0.3, wakasa: 0.3, totomi: 0.3, mikawa: 0.2, kitaechigo: 0.3, shimotsuke: 0.3,
    tsugaru: 0.3, nanbu: 0.5, iwate: 0.6, kasai: 0.3, akita: 0.3, senboku: 0.5, mogami: 0.4, okitama: 0.4, aizu: 0.7, shinobu: 0.3, tamura: 0.3, shirakawa: 0.3, shonai: 0.3, osaki: 0.2,
    awa: 0.5, tosa: 0.7, iyo: 0.4, minamiiyo: 0.5, hatatosa: 0.5, sanuki: 0.2,
    bungo: 0.5, higo: 0.6, minamihigo: 0.7, hyuga: 0.6, osumi: 0.3, satsuma: 0.3, chikuzen: 0.2, buzen: 0.3, nishihizen: 0.2 };

  // 地方（移動ボタン・表示用）
  const REGIONS = [
    { id: 'ou', n: '오우' }, { id: 'kanto', n: '간토' }, { id: 'hokuriku', n: '호쿠리쿠' }, { id: 'tokai', n: '도카이·고신' },
    { id: 'kinki', n: '긴키' }, { id: 'chugoku', n: '주고쿠' }, { id: 'shikoku', n: '시코쿠' }, { id: 'kyushu', n: '규슈' },
  ];

  const RULES = {
    maxTurn: 40,          // 永禄三年春〜永禄十二年冬（最初の区切り）
    extTurns: 20,         // 延長1回あたり（5年）
    armyMax: 10,
    newArmy: 4,
    momentumCap: 6,
    siegeMinArmy: 8, siegeMax: 6, siegeHighDie: 4,
    siegeLowGain: 2, siegeHighGain: 3, siegeDisruption: 2,
    support: 2,
    passCost: 2, seaCost: 2, winterExtra: 1, snowExtra: 1,
    passDefense: 1,
    capGar: 1, capitalDef: 1, siegeAdj: 1, garWithArmy: 0, lastStand: 2,
    // 国力（石高の合計）から賽と軍勢の枠
    diceBase: 3, diceDiv: 12, diceMax: 8,
    slotBase: 2, slotDiv: 7,
    // 内政
    recruitBase: 2, recruitDiv: 2, recruitAutumn: 1,
    devNeed0: 5, devNeedStep: 3, devCap: 2,
    fortNeed0: 3, fortNeedStep: 3, fortMax: 3,
    garBase: 1, garDiv: 2,
    healCastle: 1, healField: 0,
    // 臣従
    subMaxProv: 2, subRatio: 5, subMinKok: 20, subChance: 0.18, subFar: 0.03, subDom: 0.25, subDeclineWait: 8,
    // 包囲網
    coalitionKok: 45, coalitionRatio: 1.5,
    aiAggr: 0.15,         // CPU（主要大名）の攻めっ気の上乗せ
  };

  const DATA = { PROV, EDGES, PASS_NAMES, CLANS, COAST, LAKES, OUTER, MOUNTAIN, REGIONS, RULES };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else { root.SG = root.SG || {}; root.SG.DATA = DATA; }
})(typeof window !== 'undefined' ? window : globalThis);
