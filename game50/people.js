// ふみあと崖町 ── 足先を原点にした、海・火・蔦の人々。
(() => {
  'use strict';

  // ひとりずつ異なる髪、上着、肌の色。左から順に影、中間色、光。
  const colors = {
    '#':'282138', k:'17152c', W:'fffbea', w:'dcddee', v:'8894b4',
    b:'942f46', R:'ee4140', P:'ff8271', y:'cf6828', Y:'ffb82f', L:'ffe97d',
    i:'185181', T:'1eacc3', Q:'88ffe5', z:'205458', g:'399e64', G:'a6e54b',
    d:'633442', l:'a95535', e:'e59346', j:'734488', J:'d66ba5', H:'ffb3d2'
  };
  const skins = [
    'da7e56 ffb880 ffe3ab f57156', 'e68d68 ffcc8d fff0c1 f88468',
    'a84f3d d87d50 fcb97a d35545', 'd57460 ffba99 ffe1ba ff766b'
  ];
  const dyes = [
    '2c2443 313b68 5571a6 18367e 187bbf 55d7f5 0',
    '606084 a3b5cd fffde7 c25b25 fcb523 fff16b 0',
    '803339 e95a2c ffa12b 244483 2084d3 61e0fd 1',
    '8d3143 e54847 fe9665 145488 27c4cd 89ffe5 2',
    '81243b e53722 ff8a27 972038 f14a22 ffac27 0',
    '35213d 623149 9e4953 731e39 cf2336 ff7140 2',
    '8a242e eb3921 ff8926 b41f2e fe5216 ffd02d 1',
    '6c546e c59d9a fff2d4 742740 c53528 fc6e1f 2',
    '4a2540 974137 eb8633 155354 1d9c54 9ce74a 1',
    '9a3b65 f46892 ffbfa5 1b5550 349859 aacf42 3',
    'b4542e ffab22 fffd70 35734e 8ecd2b ddfb47 1',
    '472359 754c9e c981dc 0b585e 159277 63e7a3 3'
  ];
  const palettes = dyes.map(dye => {
    const parts = dye.split(' ');
    const ink = {...colors};
    const values = parts.slice(0, 6).concat(skins[parts[6]].split(' '));
    [...'haAucCsfFr'].forEach((key, n) => ink[key] = values[n]);
    // 黄昏にも表情と服の色が残るように、陰側だけわずかに青くする。
    return [0, 1, 2].map(n => {
      const palette = {};
      for (const [key, hex] of Object.entries(ink)) {
        const rgb = hex.match(/../g).map(ch => parseInt(ch, 16));
        const rate = n * ('WFQL'.includes(key) ? 0.016 : 0.084);
        palette[key] = '#' + rgb.map((v, i) =>
          Math.round(v + ([47,38,124][i] - v) * rate).toString(16).padStart(2,'0')).join('');
      }
      return palette;
    });
  });

  // 右向きの顔。下端は顎の位置。o と O がまばたきする目、m が口。
  const heads = [
    // 潮風で少し浮いた白い水兵帽
    `.....WWWWWW
...WWWWWWWWWW
..WWWWWWWWLLWW
..wwWWWWWiiYiW
...viiuuucYLYu
..haaahh#iiiuuuu
..haAAahasffff
..hhaahahsffFf
..hhaasoffffof
.hhsfasOffFfOf
..hshrrffffffr
...hhsfffmmff
.....sssffff`,
    // 油を引いた雨合羽
    `.....CCCCC
...CcCCCCccc
..CcccccCcccc
.CcccccccccCCC
.cccuucCCCCCcccc
.ccuuiiuuuuuuuu
.ucuhhsssssss
.uccahaAAffAAf
.uccasfoffffof
.uccasfOfssFOf
.uccarrsaaffaA
.uucahaAAaaAAa
..uuuhaaaaaaa
....uhaaaAAA
......hhaa`,
    // 尾びれの付いたおさかなフード
    `.......CC
......CcC
....CCccCccc
.C.CCccccc##cc
.ccCcccucW#k#c
.Cccccuucc##ccR
..cuuwwWWWWWWw
..cuwaAassssaf
.ccuhasoffffof
.cucwafOffFfOf
.cuuwarrrfffrr
..uuwasffmmff
...uuwssffff`,
    // 星を染め抜いたバンダナと金の耳輪
    `....CCCCcc
...CcccccCccc
..CcccWcccccc
.cccCWWWcCuccu
..ucccWccccucc
..ucccuuuuhaAa
.CCuhaAAaassff
ccuhAahassffff
.uahhasoffffof
cuhsfafOffFfOf
.ahhLYarrfffrr
.aahYhsffmmff
..ah..ssffff`,
    // 火花よけのゴーグルを上げた職人
    `....A..AA...A
....aAAAaaAAa
..AaaAaaaaAaaa
...aaahaahaahha
.ahdhddddddddd
.hdllYLLYdlYLLY
..hdlYQTid#YQTi
.haahlyyyahsyy
..hhaAahasssaf
.ahaahsoffffof
..hsfhfOffFfOf
.hhhsrrfffFffr
...hhsfffmmff
.....ssffff`,
    // ほどけた巻き毛と真鍮の髪留め
    `...AAaa
..Aaaaaa
..aaAahaAaaa
..hahYYAaaaaaa
...YYAaaAaYaaa
..haaaaahYYLha
.haaahhhYYLYYh
.haaahYYfffffY
.haaYYffFfffff
..hhYasoffffof
.haaYsfOffFfOf
.hhYLrrfffFfrr
..hhYhsffmmff
...h.sssffff`,
    // キツネ耳の小さな火使い
    `..a.........a
..aA.......Aa
..aYA.A..AAwa
..aWWaaaaaWWa
..aaAaAaaAaaa
.aAAaaaaaAAaaa
..aaahaaaahaaa
.ahaaasahfffsf
.aaahasoffffof
.hawWsfOffFfOf
..aWWrrfffffrr
...aWwsffmmff
....wwssffff`,
    // 巻き角と灰色の髭
    `.....AAaa..YL
...aaAaaaAaayL
..YLLYaaaaaahyY
.YyeeyYhaaahhaY
LYeYYeyYaaaAaah
YYeyYyeYhssssf
.YYyeeyYAAfAAf
..yYYYhasssffs
..ahhasoffffof
..hhhasOfsFfOf
..haharsaafaaa
..hhaaaAAaaAAa
...haaahaaaaa
....aAaaaaAa
.....hhaaah`,
    // 被り慣らした羽根帽子
    `..WW
...WWW..CC
...wWWWCCcc
....vWwcccccc
....cYccccucc
..cccuYudddYYY
.ccCCccCCcccCcc
cuuhaAaaaasuuuuu
.hhaaaahahffsf
Fshaahsoffffof
.FssahfOffFfOf
..sYsrrfffFffr
...ahsfffmmff
....hsssffff`,
    // 花冠と大輪のカモミール
    `....AAAAaa
...AAaaAAAaag
..aWWWaagagaGG
.aAWwwgGGGgaaG
.WWLLWWaaAAaaa
WWLYYYWWaaaaaa
.WWLYWwahaffhf
..aWWwaaffffFf
..haaasoffffof
.aaAasfOffFfOf
.aaharrfffffrr
.aahhsfffmmff
..ha..ssffff`,
    // 若葉の髪飾りに、大きな葉の襟
    `...GGG....GCG
....GcG..Ggg
.....ggggg
...AAAagAAAa
..AAaaAAAAAaa
..AaaaAaaaAaaa
..aAaaAaaahaaA
.aAAaashaaffsa
..ahaasoffffof
.FssahfOffFfOf
..asarrrfffrrr
..ahhsfffmmff
....hsssffff`,
    // 風をはらむ三角帽子
    `..CCCCcc
..c..Cccc
....Cccccc
...Ccccuccc
...ccudddYYc
..uddduccLYd
.cccCCccccccccc
uccuuuuaaaaauuuu
..haaAAaasffsf
..haaasoffffof
.FfsahfOffFfOf
..ahaarrfffFfr
.aahhasffmmff
.haah.ssffff`
  ].map(head => head.split('\n'));

  const coats = [
    `WwRRwwwW/wcRRRwcC/uccRcccC/uccccYYY/uccccccC/uddddYLd/uucccccC`,
    `uuTTTTiu/uciiiiuC/ucccccYC/uccYcccC/ucccccYC/uccYcccC/uucccccC`,
    `uuuYLYYu/uucYYYcu/ucwwWWWw/ucccccuu/ucwwWWWw/uccYcuuu`,
    `uucWWWwc/uccwwWWw/ucccWWWW/ucuucccC/udddYLdd/uccccccC/uucccCuC`,
    `uucCCYYc/uuccYYYc/uuYYuuYc/ucdleelY/udllllle/udddYLYd/ddllllle`,
    `uccRRYYc/uuccYYcC/ucucYcuC/ucccccuc/udYYYYYd/ucccYccC/uuccCcuC`,
    `uuWWWWww/uccWWWwc/ucccWccC/ucuccccC/udddYYdd/uucccccC`,
    `uucYccYC/uccYccYc/ucdddYde/udleleel/udllllel/ddddYLdd/udllllle`,
    `ucCCYYcC/uucYYYwc/ucccWwlC/ucccclcc/uccllccc/uddddYLd/uuccccuC`,
    `uccWWWWw/uccwYYwc/uuccYccC/uccccccC/uddddYYd/ucCCcCcC/ucwWWwWw`,
    `ggGCggGG/ucgGGgGC/uccggcCC/uccYYccc/ucuucCcC/uuccccuC`,
    `ucCwWWwC/uuccYYcC/ucucWucC/ucccccuC/udYYdddd/ucccCucC/uuYccYcY`
  ].map(row => row.split('/'));

  // 上から少しだけ見える籠の中身。
  const goodsArt = {
    fish:   '....T/iQQ.T/TQTQi/#QTi./iWWi./.WTi.',
    forge:  'vvWWv/vvwwv/vvivv/..e../..l..',
    loom:   '.HHJ./HjHHJ/JjJHJ/jJJHJ/jYLYJ',
    bakery: '...YL/..YWW/.YYLy/.YLyy/YYWy./YLy..',
    mill:   '.wWW./..e../.yYY./.wWWw/vwWWW/vwYYW',
    inn:    '.WWW./WwwWW/YLLyW/yYYyW/yYYyw/wvww.',
    garden: '....R/.WRLR/WLYR./.Wg.G/G.gG./.gg..',
    dry:    'yyyyy/W.y.W/w.W.w/y.w.y/Y.y.Y/..Y..'
  };
  Object.keys(goodsArt).forEach(key => goodsArt[key] = goodsArt[key].split('/'));

  // 服と持ち物が重なる所は内側に輪郭を、外周は全パーツを合成してから
  // 一度だけ縁取りする。背景や明るさによらず、細い足や指先まで残る。
  const size = 32;
  const step = [0, 1, 2, 1, 0, -1, -2, -1];
  const swing = [0, 1, 1, 1, 0, -1, -1, -1];
  function compose(id, action, p, blink, goods) {
    const px = new Array(size * size);
    const dot = (x, y, code) => { px[(31 + y) * size + 16 + x] = code; };
    const stamp = (x, y, rows) => {
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const color = rows[j][i];
        if (color !== '.') dot(x + i, y + j, color);
      }
    };
    const line = (x, y, u, v, c, w = 1) => {
      const n = Math.max(1, Math.abs(u - x), Math.abs(v - y));
      for (let i = 0; i <= n; i++) {
        const a = x + Math.round((u - x) * i / n);
        const b = y + Math.round((v - y) * i / n);
        for (let s = 0; s < w; s++) dot(a + s, b, c);
      }
    };
    const kid = id % 4 === 2;
    const walk = action === 'walk', climb = action === 'climb';
    const dance = action === 'dance', rest = action === 'rest';
    const work = action === 'work', talk = action === 'talk';
    const beat = step[p], knee = swing[p];
    const jump = dance ? [0,-1,-3,-2,0,-1,-3,-2][p] : 0;
    const bow = work ? [0,0,0,0,1,2,1,1][p] : 0;
    const sway = (dance || climb ? knee : 0) + bow;
    const rise = jump + (walk || climb ? Math.abs(knee) - 1 : 0) + (rest ? (kid ? 1 : 2) : 0);
    const chest = rise - 11 + (kid ? 2 : 0) + (bow > 1 ? 1 : 0);
    const breath = (action === 'idle' || rest) && p < 3 ? -1 : 0;

    // 髪や裾が遅れて揺れる。
    if (id === 3 || id === 9 || id === 11) {
      const tail = walk || dance ? swing[(p + 6) % 8] : 0;
      stamp(sway - 7 + tail, chest - 2, id === 3
        ? ['hAah', 'haa', '.hAa', '.haa', 'cuu', '.ah']
        : ['haAaa','haAaah','haAah','haAah','haah','hh']);
    }
    if (id === 6) {
      stamp(sway - 10, Math.min(-7, chest + 1 + knee), ['Ww','WWA','wAAa','aaaaa','haaaaa','.hhhaa']);
    }
    if (!work && goodsArt[goods]) {
      const x = sway - 11, y = chest + 1;
      stamp(x + 1, y - goodsArt[goods].length, goodsArt[goods]);
      stamp(x, y, ['LLLLYYd','leeeYel','dddddld','.YeYeed','.leeeld','..ldldd']);
    }

    // 片足ずつ地面を蹴り、岩を登るときは片膝を高く上げる。
    for (const side of [1, -1]) {
      const far = side > 0;
      let fx = side * 2, fy = jump - 2;
      if (walk) {
        fx = side * (beat * 2);
        fy -= Math.max(0, step[(p + 2) % 8] * side);
      } else if (climb) {
        fx += 1 + side * knee;
        if (side * beat < 0) fx += 2 * side;
        fy += Math.min(0, side * beat - 1);
      } else if (rest) {
        fx += 4;
      } else if (dance) {
        fx += side * Math.abs(knee);
        if (side === knee) fy -= 2;
      }
      line(sway + side * 2 - 1, rise - 5, fx - 1, fy, far ? '#' : 'd', 2);
      stamp(fx - 1, fy - 1, far ? ['dd.', 'dll'] : ['ll.', 'dee']);
    }

    // 遠い側の手、胴、頭、手前の手の順で奥行きをつける。
    const arm = (side, x, y) => {
      const sx = sway + side * 3, sy = chest + 2;
      line(sx - 1, sy, x - 1, y, '#', 3);
      line(sx - 1, sy, x - 1, y, 'u', 2);
      line(sx, sy, x, y, 'c');
      dot(sx, sy, 'C');
      stamp(x - 1, y, ['sf', 'sF']);
    };
    const tool = goods || (id < 4 ? 'fish' : id < 8 ? 'forge' : 'loom');
    const toolY = chest + [0,-1,-2,-1,2,4,4,2][p];
    if (talk || dance) arm(1, sway + 9 + knee, chest - 1 + beat * 2);
    else if (climb) arm(1, sway + 9, chest - 2 + beat * 3);
    else if (work) arm(1, sway + 6, toolY);
    else if (rest) arm(1, sway + 5, chest + 4);
    else arm(1, sway + 4 + (walk ? beat : 0), chest + 5 - Math.abs(knee));
    stamp(sway - 4, chest, coats[id]);
    if (!work && goodsArt[goods]) {
      line(sway - 4, chest, sway, chest + 4, 'd', 2);
      line(sway - 4, chest, sway, chest + 4, 'e');
      dot(sway - 1, chest + 3, 'Y');
    }
    if (id === 5 || id === 9 || id === 11) {
      stamp(sway - 5, chest + 6, ['ucCccuCccC','uCucccuccu']);
    }

    const hx = sway - 8 + (walk || climb ? 1 : 0) + (talk && p === 2 ? 1 : 0);
    const chin = chest - 1 + (heads[id].length > 14 ? 1 : 0) + breath + (talk && p === 5 ? 1 : 0);
    const head = heads[id];
    for (let j = 0; j < head.length; j++) for (let i = 0; i < head[j].length; i++) {
      const c = head[j][i], x = hx + i, y = chin - head.length + j + 1;
      if (c === '.') continue;
      if (head[j + 1]?.[i] === '.' || !head[j + 1]?.[i]) dot(x, y + 1, '#');
      const closed = blink || rest || (dance && p >= 3 && p <= 5);
      if (c === 'o') {
        dot(x, y, closed ? 'f' : 'k');
        if (dance && closed) dot(x - 1, y, 'k');
      } else if (c === 'O') {
        dot(x, y, 'k');
        if (closed) dot(x - 1, y, dance ? 'f' : 'k');
      } else if (c === 'm') {
        dot(x, y, talk || dance ? 'b' : 's');
        if ((talk && (p === 2 || p === 5)) || (dance && p === 1)) dot(x, y + 1, 'P');
      } else dot(x, y, c);
    }
    if (work) {
      // 打つ、さばく、紡ぐ、かき混ぜる。道具も手元に合わせて傾ける。
      const x = sway + 7;
      if (tool === 'forge') {
        const rot = [0,-1,-1,0,1,2,2,1][p];
        const tx = x + 1 + rot, ty = toolY - (rot > 0 ? 2 : 5);
        line(x - 1, toolY + 1, tx + 1, ty, 'e', 2);
        stamp(tx - 1, ty - 1, rot > 0 ? ['vwv','vWW','ivv','ivv'] : ['vWWWv','vvwwv','ivivv']);
        if (p === 5) stamp(tx - 1, ty - 3, ['.Y..', '...L', '..Y.', 'L...']);
      } else if (tool === 'fish' || tool === 'dry') {
        stamp(x - 2, toolY - 2, ['.TTT..T','T#QQTT.','wWWW..T']);
      } else if (tool === 'loom') {
        stamp(x - 2, toolY, ['.eLLLe.', 'eYJHjYe', '.lllll.']);
        line(x, toolY + 2, x - 2, chest + 5, 'H');
      } else if (tool === 'garden') {
        stamp(x - 1, toolY - 4, goodsArt.garden);
      } else {
        const dx = x + knee + 2;
        line(x, toolY, dx, chest + (kid ? 5 : 7), 'e', 2);
        stamp(dx - 1, chest + (kid ? 3 : 5), ['.e.', 'eYL', 'leY', '.l.']);
      }
      arm(-1, sway + 2, Math.max(chest + 1, toolY + 1));
    } else if (climb) arm(-1, sway - 7, chest - 2 - beat * 3);
    else if (dance) arm(-1, sway - 8 + knee, chest - 1 - beat * 2);
    else if (rest) arm(-1, sway, chest + 4);
    else if (talk) arm(-1, sway - 4, chest + 4);
    else arm(-1, sway - 3 - (walk ? beat : 0), chest + 4 - (walk ? Math.abs(knee) : 0));

    // 同色が横に連なる区間をまとめる。
    const runs = [];
    for (let i = 0; i < size * size; i++) {
      const key = px[i] || ((px[i-1] || px[i+1] || px[i-size] || px[i+size]) && '#');
      if (!key) continue;
      const x = i % size - 16, y = Math.floor(i / size) - 31;
      const prev = runs[runs.length - 1];
      if (prev && prev[0] === key && prev[2] === y && prev[1] + prev[3] === x) prev[3]++;
      else runs.push([key, x, y, 1]);
    }
    return runs;
  }

  const speed = {idle:2.3, rest:1.9, walk:13, work:8.5, climb:8, talk:6.8, dance:10};
  const frames = new Map();
  let sheet, cursor = 0;
  // 表情と姿勢の組み合わせは多いため、使ったコマだけを一枚に並べて再利用。
  function paintFrame(id, action, p, blink, goods, shade) {
    if (!sheet) {
      const atlas = document.createElement('canvas');
      atlas.width = atlas.height = size * 16;
      sheet = atlas.getContext('2d');
    }
    const x = (cursor % 16) * size;
    const y = Math.floor(cursor / 16) * size;
    cursor = (cursor + 1) % 256;
    const palette = palettes[id][shade];
    sheet.clearRect(x, y, size, size);
    for (const [key, x0, y0, w] of compose(id, action, p, blink, goods)) {
      sheet.fillStyle = palette[key];
      sheet.fillRect(x + 16 + x0, y + 31 + y0, w, 1);
    }
    return {x, y};
  }
  function draw(ctx, id, x, y, t, action = 'idle', dir = 1, night = 0, goods = '') {
    const p = Math.floor(t * speed[action] + id * 2.6) & 7;
    const blink = (t * 1.3 + id * 0.7) % 5 > 4.77;
    const shade = Math.max(0, Math.min(2, Math.round(night * 2)));
    const key = id + action + p + shade + (blink ? '*' : '') + goods;
    let frame = frames.get(key);
    if (!frame) {
      if (frames.size >= 256) frames.delete(frames.keys().next().value);
      frame = paintFrame(id, action, p, blink, goods, shade);
      frames.set(key, frame);
    }
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (dir < 0) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sheet.canvas, frame.x, frame.y, size, size, -16, -31, size, size);
    ctx.restore();
  }
  globalThis.Folk = {draw};
})();
