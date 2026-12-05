// LUMEN REEL Beyond — 全 20 夜のキャンペーンの設定（Phase 3）
// 数値は Phase 2B の推奨案 recPlan（research/phase2b/params/recPlan.json）に、Phase 3F の上書き（rotF+col20）を重ねたもの。
// tools/gen_campaign.js が作った（上書きは tools/ruleplan.js）。
// プレイテストで調整するときは、ゲームのコードではなく、このファイル（または gen_campaign.js）を直す。
//   RULES.capPerReel：1 本のリールに置ける同じ部品の数（null で制限なし）
//   RULES.ownScale：同じ部品を 1 つ持つごとの新規購入の値上がり（0 で値上がりなし）
//   RULES.colMul：集光器が集めた光にかける倍率（説明文と刻印も、この値から作る）
//   RULES.rot：鏡の回転（{ cost, free }：1 回の照射で free 個までは無料、それより多いと 1 個ごとにゼンマイ cost）。無ければ回転なし
//   NIGHTS[n].ships：[出現の手番, 種類, 必要光量（船団は 1 隻ぶん）, 船団の隻数]。U は必要光量の物差し（記録用）
// ブラウザでは window.LRC、node では module.exports として使う。
(function (root) {
  'use strict';
  const C = {};
  C.RULES = {
   "capPerReel": 4,
   "ownScale": 0.12,
   "upgradeByLevel": true,
   "price": {
    "flame": 3,
    "lens": 6,
    "up": 2,
    "down": 2,
    "prism": 7,
    "ember": 5,
    "col": 8
   },
   "maxLv": {
    "flame": 3,
    "lens": 3
   },
   "wickCap": [
    4,
    4,
    4,
    4,
    4,
    4,
    4,
    4,
    5,
    5,
    5,
    5,
    6,
    6,
    6,
    6,
    7,
    7,
    7,
    7
   ],
   "wickPrice": [
    10,
    8
   ],
   "zenCap": 6,
   "zenPrice": [
    6,
    4
   ],
   "removePrice": 4,
   "minStrip": 5,
   "rerollPrice": 1,
   "offerCount": 4,
   "coin": {
    "boat": 2,
    "fast": 3,
    "fog": 3,
    "cargo": 2,
    "liner": 0,
    "twin": 4,
    "flot": 3,
    "flotBoat": 0
   },
   "speed": {
    "boat": 1,
    "fast": 2,
    "fog": 1,
    "cargo": 1,
    "liner": 0.5,
    "twin": 0.5,
    "flot": 1
   },
   "colMul": 2,
   "rot": {
    "cost": 1,
    "free": 1
   },
   "zoroMult": {
    "3": 2,
    "4": 3,
    "5": 3
   },
   "emberMax": 9,
   "gullShoo": 3,
   "dist": 6,
   "tokens": {
    "start": 3,
    "multi": 1,
    "zoro": 1,
    "windEvery": 2
   },
   "src0": 1,
   "coins0": 0,
   "hearts": 3,
   "hardMul": 1.5,
   "retryGift": [
    5,
    3
   ],
   "dawn": [
    3,
    1
   ],
   "startReels": [
    "F___F___",
    "_L___F__",
    "__F___L_"
   ],
   "addReel": {
    "3": "_F___L__",
    "4": "_F___L__"
   },
   "pool": [
    {
     "from": 1,
     "add": [
      "flame",
      "flame",
      "lens",
      "up",
      "down"
     ]
    },
    {
     "from": 2,
     "add": [
      "prism",
      "lens"
     ]
    },
    {
     "from": 3,
     "add": [
      "ember",
      "ember",
      "prism"
     ]
    },
    {
     "from": 9,
     "add": [
      "col",
      "col"
     ]
    }
   ]
  };
  C.CHAPTERS = [{"n":1,"from":1,"to":4},{"n":2,"from":5,"to":8},{"n":3,"from":9,"to":12},{"n":4,"from":13,"to":16},{"n":5,"from":17,"to":20}];
  C.NIGHTS = [
    {"name":"凪の夜","en":"Calm Night","ch":1,"role":"learn","sea":"凪","reels":3,"U":null,"ships":[[0,"boat",3],[1,"boat",3],[3,"boat",4],[4,"boat",4],[6,"boat",5],[6,"boat",5],[8,"cargo",8],[9,"boat",6]],"gulls":[]},
    {"name":"うねりの夜","en":"Night of Swells","ch":1,"role":"learn","sea":"うねり","reels":3,"U":null,"ships":[[0,"boat",7],[0,"boat",6],[2,"fast",3],[3,"boat",9],[4,"cargo",13],[6,"boat",10],[6,"fast",4],[8,"boat",10],[9,"boat",10],[10,"fast",5],[11,"boat",11]],"gulls":[]},
    {"name":"霧の夜","en":"Night of Fog","ch":1,"role":"discover","sea":"霧・カモメ","reels":3,"U":null,"ships":[[0,"boat",10],[0,"fog",5],[2,"boat",12],[3,"fog",6],[4,"fast",7],[5,"cargo",20],[7,"fog",8],[7,"boat",14],[9,"boat",14],[10,"fog",9],[11,"fast",8],[12,"boat",16]],"gulls":[[4,1],[9,1]]},
    {"name":"潮騒の夜","en":"Night of the Roaring Tide","ch":1,"role":"finale","sea":"風・カモメ","reels":3,"U":13,"ships":[[0,"boat",23],[0,"fast",12],[1,"fog",13],[3,"boat",29],[4,"cargo",39],[5,"fast",16],[6,"fog",17],[8,"boat",34],[8,"boat",29],[10,"fog",20],[11,"fast",18],[12,"boat",39]],"gulls":[[3,1],[7,1],[11,1]]},
    {"name":"歯車の夜","en":"Night of the Fourth Gear","ch":2,"role":"release","sea":"凪","reels":4,"U":22,"ships":[[0,"boat",33],[0,"boat",33],[2,"boat",44],[3,"cargo",55],[4,"fast",22],[5,"boat",44],[6,"boat",44],[7,"boat",55],[8,"cargo",66],[9,"fast",26],[10,"boat",55],[11,"boat",66]],"gulls":[]},
    {"name":"双子の帆の夜","en":"Night of Twin Sails","ch":2,"role":"discover","sea":"薄霧・カモメ","reels":4,"U":25,"ships":[[0,"boat",38],[1,"twin",165],[3,"fog",25],[4,"boat",50],[5,"fast",25],[6,"cargo",63],[7,"twin",195],[8,"fog",30],[9,"boat",63],[10,"fast",30],[12,"boat",63]],"gulls":[[6,1]]},
    {"name":"深い霧の夜","en":"Night of Deep Fog","ch":2,"role":"mid","sea":"濃霧・カモメ","reels":4,"U":38,"ships":[[0,"fog",38],[0,"boat",57],[2,"fog",46],[3,"boat",76],[4,"fog",49],[5,"cargo",115],[6,"fast",46],[7,"fog",57],[8,"boat",95],[9,"fog",61],[10,"twin",295],[11,"fast",49],[12,"fog",68]],"gulls":[[4,1],[9,1]]},
    {"name":"ひかり丸の夜","en":"Night of the Hikari-maru","ch":2,"role":"finale","sea":"嵐・カモメ","reels":4,"U":40,"ships":[[0,"boat",80],[0,"fog",40],[1,"fast",40],[3,"boat",96],[4,"fog",52],[5,"liner",290],[6,"fast",48],[8,"boat",105],[9,"fog",60],[11,"fast",52],[12,"boat",115],[14,"fog",64]],"gulls":[[2,1],[6,2],[10,1],[13,1]]},
    {"name":"灯芯の夜","en":"Night of the Brighter Wick","ch":3,"role":"release","sea":"凪","reels":4,"U":76,"ships":[[0,"boat",115],[0,"boat",14],[1,"fog",9],[2,"boat",150],[3,"cargo",190],[4,"fog",99],[5,"boat",150],[6,"boat",22],[6,"fog",13],[7,"cargo",230],[8,"boat",190],[9,"fast",91],[10,"fog",115],[11,"boat",190],[12,"boat",230]],"gulls":[]},
    {"name":"船団の夜","en":"Night of the Convoy","ch":3,"role":"discover","sea":"凪・カモメ","reels":4,"U":92,"ships":[[0,"flot",46,4],[1,"boat",185],[2,"fog",110],[3,"flot",55,5],[4,"boat",185],[5,"cargo",275],[6,"fast",110],[7,"flot",55,5],[8,"boat",230],[9,"fog",130],[10,"flot",64,6],[11,"twin",710],[12,"boat",230]],"gulls":[[5,1]]},
    {"name":"潮目の夜","en":"Night of the Turning Tide","ch":3,"role":"build","sea":"霧・カモメ","reels":4,"U":88,"ships":[[0,"boat",175],[0,"fog",105],[2,"twin",680],[3,"boat",195],[4,"cargo",265],[5,"fast",105],[6,"fog",125],[7,"flot",53,5],[8,"boat",220],[9,"twin",775],[10,"fast",115],[11,"fog",140],[12,"boat",265]],"gulls":[[3,1],[8,1]]},
    {"name":"嵐の前触れ","en":"Omen of the Storm","ch":3,"role":"finale","sea":"嵐・カモメ","reels":4,"U":87,"ships":[[0,"boat",175],[0,"fast",96],[1,"fog",115],[2,"twin",765],[3,"boat",220],[4,"fog",130],[5,"cargo",260],[6,"fast",115],[7,"flot",61,5],[8,"fog",150],[9,"boat",245],[10,"twin",860],[11,"fast",120],[12,"fog",155],[13,"boat",260]],"gulls":[[2,1],[5,1],[8,2],[11,1]]},
    {"name":"大潮の夜","en":"Night of the Spring Tide","ch":4,"role":"release","sea":"凪","reels":4,"U":140,"ships":[[0,"boat",210],[0,"boat",210],[0,"flot",70,6],[1,"boat",30],[2,"cargo",350],[3,"flot",84,6],[4,"boat",280],[4,"boat",280],[5,"fog",16],[6,"fast",140],[7,"flot",84,8],[8,"boat",350],[9,"cargo",420],[10,"boat",350],[11,"flot",98,8]],"gulls":[]},
    {"name":"双胴船団の夜","en":"Night of the Twin Convoys","ch":4,"role":"mid","sea":"霧・カモメ","reels":4,"U":120,"ships":[[0,"twin",925],[1,"boat",240],[2,"flot",72,6],[3,"fog",170],[4,"twin",1050],[5,"cargo",360],[6,"fast",155],[7,"flot",84,6],[8,"fog",190],[9,"twin",1200],[10,"boat",335],[11,"fast",170],[12,"flot",96,6],[13,"boat",360]],"gulls":[[4,1],[10,1]]},
    {"name":"嵐の夜","en":"Night of the Storm","ch":4,"role":"challenge","sea":"嵐・カモメ多数","reels":4,"U":130,"ships":[[0,"boat",285],[0,"fog",180],[1,"fast",170],[2,"fog",195],[3,"boat",340],[4,"twin",1300],[5,"fast",180],[6,"fog",220],[7,"cargo",390],[8,"boat",390],[9,"fog",235],[10,"fast",195],[11,"flot",105,6],[12,"fog",260],[13,"boat",415],[14,"fast",210]],"gulls":[[1,1],[4,2],[7,1],[10,2],[13,1]]},
    {"name":"星降る凪","en":"Starfall Calm","ch":4,"role":"release","sea":"凪","reels":4,"U":100,"ships":[[0,"flot",50,8],[0,"boat",44],[1,"boat",200],[2,"flot",60,8],[3,"fog",24],[4,"boat",200],[5,"cargo",250],[6,"flot",60,10],[7,"boat",250],[8,"twin",770],[9,"flot",70,10],[10,"boat",250],[11,"cargo",300],[12,"flot",80,10]],"gulls":[]},
    {"name":"霧の大船団","en":"Great Convoy in the Fog","ch":5,"role":"challenge","sea":"濃霧・カモメ","reels":4,"U":170,"ships":[[0,"fog",240],[0,"flot",120,6],[1,"boat",425],[2,"fog",270],[3,"flot",135,6],[4,"twin",1700],[5,"fog",305],[6,"cargo",510],[7,"flot",135,8],[8,"fog",340],[9,"fast",255],[10,"boat",510],[11,"fog",355],[12,"flot",155,8],[13,"twin",1850]],"gulls":[[3,1],[9,1]]},
    {"name":"灯台守の宴","en":"Keepers' Feast","ch":5,"role":"release","sea":"凪","reels":4,"U":160,"ships":[[0,"flot",96,10],[0,"boat",320],[1,"boat",40],[2,"flot",96,10],[3,"boat",320],[4,"cargo",400],[5,"flot",110,10],[6,"twin",1250],[7,"boat",400],[8,"flot",110,12],[9,"boat",400],[10,"fog",240],[11,"flot",130,12]],"gulls":[]},
    {"name":"大嵐の前夜","en":"Eve of the Tempest","ch":5,"role":"challenge","sea":"嵐・カモメ多数","reels":4,"U":160,"ships":[[0,"boat",400],[0,"fog",255],[1,"twin",1600],[2,"fast",240],[3,"fog",290],[4,"flot",130,8],[5,"boat",480],[6,"fog",320],[7,"twin",1750],[8,"fast",255],[9,"cargo",480],[10,"fog",350],[11,"flot",145,8],[12,"boat",530],[13,"fast",270],[14,"fog",370]],"gulls":[[2,1],[5,2],[9,1],[12,2]]},
    {"name":"ひかり丸の帰還","en":"Return of the Hikari-maru","ch":5,"role":"final","sea":"大嵐・カモメ多数","reels":4,"U":130,"ships":[[0,"boat",325],[0,"fog",210],[1,"flot",105,8],[2,"fast",195],[3,"twin",1300],[4,"fog",235],[5,"liner",1150],[6,"flot",115,8],[7,"fast",210],[8,"fog",260],[9,"twin",1450],[10,"boat",390],[11,"flot",130,10],[12,"fog",285],[13,"boat",430],[14,"fast",235]],"gulls":[[2,1],[6,2],[10,1],[13,2]]}
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
  else root.LRC = C;
})(typeof window !== 'undefined' ? window : globalThis);
