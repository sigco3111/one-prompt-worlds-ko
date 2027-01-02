// 人物と空の生きもの。原画は足元を (0, 360) とし、配置時に原点へ寄せる。
(() => {
  'use strict';
  let serial = 0;
  const ink = '#39253d', cream = '#fff3cd', white = '#fffefa';
  function Cast(id, mood = 'normal') {
    const key = 'ca' + (++serial) + '-';
    const happy = mood === 'happy', sad = mood === 'sad', wow = mood === 'wow';
    const noa = id === 'noa', tea = id === 'tea';
    const defs = [];
    function gradient(stops, radial = false) {
      const name = key + defs.length;
      const tag = radial ? 'radialGradient' : 'linearGradient';
      const attr = radial ? 'cx="32%" cy="24%" r="80%"' : 'x1="25%" x2="47%" y1="0" y2="100%"';
      defs.push('<' + tag + ' id="' + name + '" ' + attr + '>' + stops.map((color,i) =>
        '<stop offset="' + i/(stops.length-1) + '" stop-color="' + color + '"/>'
      ).join('') + '</' + tag + '>');
      return 'url(#' + name + ')';
    }
    function group(transform, xml) {
      return '<g transform="' + transform + '">' + xml + '</g>';
    }
    function move(x,y,xml,a=0,s=1) {
      return group('translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + s + ')',xml);
    }
    function puppet(name, xml, x=0, y=0, secs=3) {
      const delay = -(serial % 17) * .27;
      return '<g style="transform-origin:' + x + 'px ' + y + 'px;animation:' + key + name + ' ' + secs + 's ease-in-out ' + delay + 's infinite">' + xml + '</g>';
    }
    const both = fn => fn(-1) + fn(1);
    const pen = (w,color) => w ? ' stroke="' + color + '" stroke-width="' + w + '"' : '';
    const p = (fill,d,w=0,color=ink) => '<path fill="' + fill + '" d="' + d + '"' + pen(w,color) + '/>';
    const line = (color,w,d) => p('none',d,w,color);
    const e = (f,x,y,r,h=r,w=0,color=ink) => '<ellipse fill="' + f + '" cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + h + '"' + pen(w,color) + '/>';
    const star = (x,y,r,c=cream,a=0) => move(x,y,p(c,'M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12'),a,r/12);
    const gold = gradient(['#ffeda1','#f3b43c','#b86225','#ffd864']);
    const teal = gradient(['#70dbca','#22888b','#164c61','#243458'],true);
    const blue = gradient(['#43667a','#20405a','#2a274b']);
    const scarlet = gradient(['#ffb04f','#f75a43','#b42b44','#791c40'],true);
    const leather = gradient(['#e0974c','#a34e34','#622d33'],true);
    const linen = gradient([white,'#fff1ca','#d8a190']);
    const skin = noa ? gradient(['#ffc782','#ce7744','#913e35'],true) : gradient(['#fff8de','#ffe0b8','#ee8b73'],true);
    const hair = gradient(noa ? [white,'#d1e8ef','#8a9fba','#5b577a'] : tea ?
      ['#ffb9db','#ce6fa0','#884a8a','#442e69'] : ['#ffbb5a','#da6634','#8f3630','#592332'],true);
    const iris = gradient(noa ? ['#4d2546','#cc5c18','#ffc939','#fff3a2'] : tea ?
      ['#491e56','#8f488b','#fa849b','#ffd9aa'] : ['#1a304a','#206a7c','#2bdabc','#e4ffab']);
    const gem = (x,y,r=10,c=teal) => move(x,y,e(gold,0,0,11,11,2) + e(c,0,0,7.4,7.4,1.3,'#834b30') + e(white,-2,-3,2.1) + line(cream,1.3,'M2 6Q6 5 6 2'),0,r/11);
    function eye(x,y,side,col=iris,brows=true,cat=false) {
      const brow = !brows ? '' : line(noa ? '#322438' : '#793439',noa?4:2.6,sad ?
        'M-11-25Q-5-18 11-20' : wow ? 'M-9-26Q0-33 11-26' : 'M-8-21Q0-28 10-24');
      const tilt = wow ? 1.13 : sad ? .87 : 1;
      let lid = p(white,'M-15 0C-15-22 16-20 15-1C14 22-16 20-15 0');
      lid += e(col,0,0,11.7,15,2) + e('#251d34',0,-3,7.1,10) +
        p('#2e1b3a77','M-14-3Q-12-16 0-16Q15-16 15-3Q4-8-14-3');
      lid += line(ink,2.1,'M-13 9Q-9 16-3 16M11 12L16 10') +
        line(ink,cat?3.8:4.3,noa ? 'M-14-5Q-2-25 16-9L17-10' : 'M-14-4C-10-20 8-18 15-7L19-12') +
        (noa ? '' : p(ink,'M10-9Q17-8 21-15Q21-6 14-4L21-6Q21-3 14 0'));
      lid += e(white,-side*4,-7,4.7) + e(white,side*5,0,2.2) +
        star(side*3,9,3,white) + e('#fffbd0',-5,10,1.5);
      const blink = happy ? line(ink,4.5,'M-12 3Q0-14 13 2L18-1') :
        puppet('blink',group('scale(1 ' + tilt + ')', lid),0,1,noa?3.8:tea?5.4:4.6);
      return move(x,y,group('scale(' + side + ' 1)',brow + blink));
    }
    function mouth(x,y) {
      let shape = line('#743742',2.8,'M-9-1Q-1 8 9-2');
      if (happy || (noa && !sad && !wow)) shape = p('#8e3048','M-14-4Q-2-1 14-6C12 14-12 16-14-4Z',2.8) +
        p('#ff9983','M-8 5Q-2-2 9 3Q2 13-8 5') + p(white,'M-11-3Q-2 0 11-4L9 0Q0 3-10 1Z');
      if (sad) shape = line('#7d3240',3,'M-7 3Q0-4 8 2');
      if (wow) shape = e('#752842',0,0,6,8,2) + e('#ff988a',0,4,4.5,3);
      return move(x,y,shape);
    }
    function blush(x,y,s=1) {
      return move(x,y,e('#ff795b66',0,0,14,6) + line('#e36757',1.4,'M-6-2L-8 1M0-2L-2 2M6-2L4 2') + e('#fff4cc',-9,-3,1.9,1.1),0,s);
    }
    function face() {
      const outline = 'M-64 0C-69-45-38-63 0-64C43-64 67-42 64-1C63 40 24 55-4 54C-36 52-65 35-64 0Z';
      return both(s=> e(skin,s*62,8,13,15,3.4) + e('#c65f54',s*63,9,7,8)) +
        p(skin,outline,3.6) +
        p(noa?'#9e413f66':'#c045483a','M-62 11Q-73-65 2-62Q62-63 63 1Q47-5 31-27Q29-20 14-14L18-25Q4-13-23-14L-18-25Q-44-10-51-17Z') +
        both(s=> blush(41*s-4,23) + eye(28*s-5,6,s)) +
        (sad && !tea ? e('#9bddfa',-43,20,4,5,1.3,'#3e5576') + e(white,-44,19,2.1) : '') +
        line(noa?'#a34938':'#df8160',2,'M-7 16L-9 18L-6 18') + mouth(-6,31) +
        (id === 'hero' ? both(s=> e('#b05a49',29*s-6,23,1.45) + e('#b05a49',24*s-6,20,1.15) + e('#b05a49',20*s-6,24,1)) : '');
    }
    function boot(x,a) {
      return move(x,286,
        p(blue,'M-12-17L12-17L9 37L-10 39Z',3) +
        line(cream,3,'M-11 15L10 16M-10 21L9 22') +
        p(leather,'M-14 30L13 30L15 63Q18 70 6 71H-24C-36 70-33 53-17 52Z',3.8) +
        line(ink,3,'M-30 64Q-23 69 14 64') + line('#ffc477',2.5,'M-23 56L-18 55M-8 42L-1 49M-2 42L-8 49') +
        p(gold,'M-17 27Q0 32 14 27L14 35Q1 40-17 35Z',2.3) + e(cream,5,33,2.5),a);
    }
    function heroHat() {
      return p(teal,'M-136 94C-125 90-114 114-78 84C-56 65-55 41-37 19Q-23-1 3 7Q39 15 71 16C85 21 61 38 33 40L77 76C102 94 124 77 135 94Q146 123 49 126L-80 128Q-144 124-136 94Z',4) +
        p('#499f9e','M-100 99Q-67 88-47 39Q-32 1-9 11L-20 26L7 20Q-37 42-28 49L-12 53Q-45 62-48 91Z') +
        p('#163751','M-25 47Q14 32 34 39L48 54Q30 42-25 47M32 36L36 27Q48 30 66 20Q48 36 32 36') +
        line('#a4f6d0',2.8,'M-68 70Q-59 59-54 44M-45 29Q-28 1-8 11') +
        p(scarlet,'M-75 78Q-11 44 57 62L82 86Q23 72-83 99Z',3.5) +
        line('#ffcd6c',3,'M-70 78Q-10 48 53 63') + line('#cf7835',2,'M-65 85Q-12 63 66 72') +
        p(blue,'M-136 94Q-130 103-102 95C-18 67 46 94 92 94Q122 96 135 94C148 119 112 141 28 135Q-140 146-136 94Z',3.6) +
        line(gold,5,'M-135 96C-113 119-89 79-16 83C48 80 97 112 134 94') +
        line('#fff3aa',1.9,'M-131 96Q-125 103-104 99M-94 95Q-57 83-27 84M91 99L105 100') +
        star(-105,112,7) + star(101,117,7) + star(-35,51,9) + star(11,30,6) +
        line('#f6ac44',1.8,'M-123 115L-123 136') + star(-123,139,10,'#ffde60') +
        puppet('swing',
          p(linen,'M52 82C48 31 97 21 115 4Q116 29 102 42L109 40Q98 61 79 61L85 65Q76 73 52 82Z',3) +
          line('#c77e4a',2.2,'M53 84Q74 50 105 22M74 55L79 39M84 44L95 44') +
          p('#fff','M58 65Q60 40 96 22Q67 47 58 65'),53,82,3.2) +
        p(gold,'M56 59L62 77L78 84L61 91L54 109L47 90L31 82L49 76Z',2.5) +
        gem(55,84,13,scarlet);
    }
    function rikaHair() {
      return p(hair,'M-69 159Q-102 81-13 85C53 78 108 114 66 189Q81 152 47 121Q48 142 22 147Q31 134 15 116Q8 143-30 140Q-16 136-20 122Q-29 135-56 132Z',3.7) +
        p(hair,'M-58 120C-58 149-81 165-54 188Q-81 191-81 151Q-94 119-65 107M49 113C80 142 80 180 45 200C58 180 40 177 50 154Q54 144 42 129',3) +
        p('#ffd380','M-65 118Q-52 108-34 111L-40 114L-30 114Q-51 119-58 124L-57 119ZM-9 107Q10 102 29 112L22 113L24 118Q9 111 2 112L4 109ZM57 133L64 139L67 156L59 149Z') +
        line('#893032',2,'M-26 101Q-31 118-48 126M-1 102Q-1 124-13 130M30 111Q44 131 31 141M-71 134Q-78 159-68 168') +
        line('#f8c874',4,'M-69 123L-48 137M-67 135L-52 124');
    }
    function rika() {
      const locks = p(hair,'M-50 93C-89 99-64 155-93 187Q-106 206-76 222Q-91 207-76 207Q-69 238-32 211L39 199C66 240 106 204 117 179Q91 192 88 162C89 108 74 90 37 86Z',4) +
        line('#e88c45',3,'M-89 190Q-95 201-86 207M79 138Q78 183 102 190M67 192Q78 209 95 196');
      const scarf = puppet('swing',
        p(scarlet,'M8 203C78 228 83 173 134 204L113 211L122 230C76 203 73 255 13 221Z',3.6) +
        line('#ffc357',3,'M75 214Q97 201 112 207M93 202L93 220'),10,209,3.7);
      const outfit = p(teal,'M-31 203Q-56 221-46 251L-69 288Q-7 314 62 288L41 248Q59 205 11 197Z',3.6) +
        p(linen,'M-28 202L-8 244L27 200Z',3) +
        p('#25344d','M-28 249L-36 286L-53 283L-33 259M-9 262L-10 292L-24 290Z') +
        p(gold,'M-63 280Q-10 299 56 280L60 287Q-4 307-66 286Z',1.5) +
        p(leather,'M-44 243Q-11 251 44 242V254Q-3 264-46 254Z',2.7) +
        line('#f8d37a',3,'M-31 214L-17 242M18 211L3 234') +
        line(ink,12,'M-46 207L40 269') + line('#c27c39',7,'M-46 207L40 269');
      const bag = move(52,270,
        p(leather,'M-29-15Q-26-23-19-22L24-24Q32-22 31-11L29 17Q29 27 17 27L-21 27Q-32 26-31 17Z',3.3) +
        p('#d68841','M-31-18Q-13-24 30-22L30-3Q3 14-30 1Z',2.5) +
        line('#fbd383',2,'M-27-14L26-18M-25 8L-25 18L-20 21M21 20L24 17L25 7') +
        gem(1,4,8,scarlet),13);
      const arm = puppet('swing',
        p(teal,'M-32 210Q-46 202-69 221L-85 208L-100 236Q-49 264-32 226',3.5) +
        p(linen,'M-78 208L-88 202L-105 231L-93 236Z',3) +
        p(skin,'M-91 206Q-100 186-104 192L-103 202Q-121 192-128 197Q-133 204-101 224Z',3) +
        line('#ca7155',1.4,'M-113 204L-105 210'),-38,221,3.6);
      const reach = p(teal,'M50 216Q76 261 36 249L10 227L31 207Z',3.4) +
        p(linen,'M39 215L21 237L11 229L29 206Z',3) +
        p(skin,'M23 211C12 196-13 217 2 223Q8 233 17 227L28 215Z',3) +
        line('#c56546',1.8,'M4 224L10 220M9 228L16 223');
      const air = puppet('float',
        move(-109,163,p(linen,'M-34-12L27 2L8 8L-1 21Z',3) +
        p('#dc9663','M-34-12L8 8L20 17L15 7Z',2) + line('#ca8550',1.8,'M-34-12L3 12'),-8) +
        star(-126,140,8,'#fff7af') + star(-81,155,5,white),0,0,2.6);
      return puppet('swing',locks,0,120,4) + scarf +
        p(blue,'M-23 196Q-71 225-71 275Q-79 301-98 303Q11 329 112 280Q82 274 55 218Z',4) +
        line(gold,3,'M-85 301Q-55 315 12 305Q79 298 102 280') +
        boot(-24,5) + boot(24,-11) + arm + outfit + bag +
        p(scarlet,'M-49 194L-20 184L38 188L47 210Q-1 228-49 209Z',3) +
        gem(-19,212,11) + reach +
        puppet('tilt',move(0,149,face()) + rikaHair() +
          group('rotate(3) scale(1 .81) translate(0 3)',heroHat()),0,199,4.7) + air;
    }
    function goggles() {
      const lens = gradient(['#fffde5','#4abfb8','#136086','#1a2852'],true);
      const strap = p(leather,'M-87 0Q-81-29 0-32Q63-36 79-13L84 17Q10-15-84 24Z',4) +
        line('#ffbd4c',3,'M-75-7Q-49-29 0-25Q44-26 68-14') +
        line(ink,12,'M-20-4Q-6-17 9-9') + line(gold,6,'M-20-4Q-6-17 9-9');
      const rim = both(s=>move(37*s-6,-3,
        group('scale(' + s + ' 1)',p(gold,'M21-14H43V11H19Z',3)) +
        e('#763f36',0,0,32,32,4) + e(gold,-1,0,29,29,2) +
        e(lens,-1,0,23,23,3) +
        p('#ecfff9bb','M-22-2Q-19-20-4-21L-1-21L-19 5ZM-16 11L5-20L13-15L-12 16Z') +
        line('#85ecdf',2,'M2 19Q16 18 19 2') +
        e(cream,25,0,1.8) + e(cream,-1,-26,1.9) + e(cream,-1,26,1.8)));
      // 左の金具だけを反転し、両眼の映り込みは同じ方向に揃える。
      return strap + rim;
    }
    function boysHair() {
      return p(hair,'M-74 159Q-94 137-89 106L-97 116Q-105 91-80 74Q-96 77-103 69Q-81 55-71 39Q-66 30-50 27L-65 20Q-34 11-14 28Q-19 8-37 9Q-13-5 3 21Q15-2 43 2Q23 6 24 25Q63 6 88 25Q60 26 55 43L92 47L80 58Q99 64 104 88L83 81Q96 100 90 129Q84 119 75 115Q85 156 55 162Q59 134 38 114L27 104Q29 122 6 131L8 108Q-13 126-48 119L-32 113Q-49 111-60 130L-63 161Z',4) +
        p('#fffbf2','M-82 55Q-61 24-16 36Q-22 21-37 19Q-11 18-3 34L-5 23L10 36Q30 23 46 26L29 39L64 41Q-12 39-82 55Z') +
        p('#727698','M55 105Q78 107 68 146L64 129Q66 118 55 105M-85 115L-68 102L-69 142Q-80 129-85 115') +
        line('#7189a3',2.4,'M-34 112L-7 103M-12 120Q10 113 14 99M45 109L59 112M60 52Q74 48 84 57');
    }
    function wrench() {
      const steel = gradient(['#fff6d7','#89a7b3','#506577','#cccbca']);
      return move(-92,212,
        p(steel,'M-7-61C-28-71-29-92-13-102V-83L-1-76L10-84L9-103Q39-89 9-61L10 16A11 11 0 1 1-9 16Z',4) +
        line('#506072',5,'M0-56V0') + line(cream,2,'M-18-91Q-21-78-11-70M5-57V-8') +
        e(blue,0,19,5,5,1.8) + star(-20,-95,9,white) +
        p(leather,'M-13-12Q-13-19 3-17L14-14Q21-8 14 2Q13 11-7 12Q-17 10-10 3Q-17 2-12-5Z',3.5) +
        p('#e49647','M16-12Q17-21 9-22L-4-18Q-8-12 11-9',2.5) +
        line('#542134',2.2,'M-11-6L-1-6M-11 2L0 1'),happy ? -32 : -18);
    }
    function mechanic() {
      const flying = puppet('swing',
        p(linen,'M18 199C52 178 87 219 132 154L130 176L145 173Q115 223 37 212Z',3.4) +
        line('#e36a45',5,'M115 177L126 193M107 184L117 200'),18,204,3.1);
      const legs = group('translate(-2 2) scale(1 .994)',boot(-29,7) + group('scale(-1 1)',boot(-29,8))) +
        p(blue,'M-45 246L37 246Q61 260 54 296L17 305L0 278L-13 305L-59 296Q-60 272-45 246Z',4) +
        p('#327782','M-46 260L-8 272L-30 278L-17 291L-53 280M10 269Q31 260 44 268L20 275L43 284L23 282Z') +
        both(s=>group('scale(' + s + ' 1)',p('#518896','M13 297L55 285L57 298L16 309Z',3) + line(gold,1.8,'M17 300L52 290')));
      const shirt = p(teal,'M-35 190L33 187Q56 206 44 259L-44 257Q-57 211-35 190Z',3.8) +
        p('#203957','M-5 204L7 253L27 201Z') +
        line(gold,3,'M-10 208L-7 248M16 212L12 246') +
        line('#55c2a6',4,'M-35 230L-21 236M-32 225L-23 229') +
        p(gold,'M-24 196Q-42 197-48 213L-35 212L-41 220L-12 233Z',3.1) +
        p(scarlet,'M32 218L19 219L22 232L31 235L36 226Z',1.9) +
        star(28,226,7) + e(gold,2,230,3) + e(gold,3,240,3);
      const tools = p(leather,'M-54 242Q10 255 48 243L50 260Q2 275-56 260Z',3.2) +
        p(gold,'M-18 247H9L8 266H-17ZM-13 252V261H3V252Z',2.3) +
        move(28,264,line(ink,10,'M13-30L13-6M0-24L0-16') + line('#afbbc8',5,'M13-30L13-6') +
          e(scarlet,13,-29,6,10,2.4) + e(cream,0,-24,5,9,2.1) +
          p(leather,'M-14-13L24-16L26 16L19 20H-9Q-15 20-14 12Z',3.2) +
          p('#cb7135','M-16-13L24-16L25-6L6 3L-17-2Z',2.3) +
          e(gold,5,-4,4,4,1.8),10);
      const sleeves = p(teal,'M44 198Q80 204 78 233Q78 246 52 252L40 230L52 222L37 219',4) +
        p(linen,'M58 225L48 224L44 242L65 250L72 244Z',3) +
        p(leather,'M61 237Q71 252 54 258Q44 255 42 248L49 232Z',2.8) +
        p(teal,'M-38 196Q-49 192-75 215L-78 199L-99 221Q-92 248-68 243Q-51 239-38 219',3.5) +
        p(linen,'M-76 195L-100 222L-90 232L-65 206Z',3) +
        line(gold,3.3,'M-61 211L-84 234M47 205L58 218');
      const head = move(1,140,face()) + boysHair() + move(1,77,goggles(),-6) +
        move(24,168,p('#fff0ca','M-15-4L14-6L15 4L-14 6Z',1.5,'#af5f50') +
          line('#db9d7a',1.7,'M-6-3L-6 4M6-4L6 3'),-12,.78);
      return flying + legs + sleeves + shirt + tools +
        p(linen,'M-48 185Q-6 169 39 179L49 199Q30 204 15 222L-10 213L-46 202Z',3.7) +
        line('#d69374',2.4,'M-23 203Q3 199 27 193M7 211L30 202') +
        gem(-27,200,9,scarlet) + puppet('swing',wrench(),-76,211,2.9) +
        puppet('tilt',head,0,187,3.9);
    }
    function blossom(x,y,s=1,a=0) {
      return move(x,y,Array.from({length:5},(_,i)=>group('rotate(' + i*72 + ')',
        p(linen,'M0 2Q-20-6-13-17Q-9-26 0-21Q9-26 13-17Q20-6 0 2Z',2.4,'#8f476a') +
        line('#ffa773',2.6,'M1-6L4-15'))).join('') +
        e(gold,0,0,9,9,2.2,'#7b3756') + e('#fffaa3',-3,-3,3),a,s);
    }
    function roseHair() {
      const coil = e(hair,5,48,56,43,3.6) + e(hair,26,42,37,30,2.7) +
        line('#fee1be',3,'M-27 47Q-34 22-12 15M11 21Q42 11 55 40M-3 43Q6 22 32 22') +
        p(gold,'M-47 40Q0 57 50 37L57 56H-43Z',3.6);
      const bangs = p(hair,'M-58 136C-120 105-68 18-2 46Q72 27 78 95Q96 119 62 145Q51 125 52 101Q19 112 1 81Q-14 116-58 115Z',3.8) +
        p('#f6a4ca','M-72 87Q-59 37-12 53Q-42 51-46 71L-41 62Q-38 84-59 91L-55 84Z') +
        line('#ffd9c3',3.3,'M-66 70Q-45 40-19 49M17 54Q50 44 63 74M12 67Q27 90 42 85') +
        line('#804275',2,'M7 71Q3 98-30 104M25 63Q33 75 53 77M-56 100Q-34 99-22 79');
      const curls = both(s=>group('scale(' + s + ' 1)',
        p(hair,'M64 85C84 98 56 142 72 147C102 160 76 204 57 177Q75 183 71 169C71 157 38 152 52 108',3.4) +
        line('#f894aa',3,'M60 111Q52 148 70 150M83 159Q85 172 78 177') +
        p(gold,'M57 153L65 165L57 177L50 165Z',2.5) + e(cream,56,163,2.5,4)));
      return coil + bangs + curls +
        line(gold,4.4,'M29 58L83 16') + e(cream,84,15,6,6,2) +
        p(teal,'M50 70Q44 46 72 31L67 51Q83 41 97 52Q77 75 50 70Z',3) +
        blossom(57,65,.96,13) + blossom(77,84,.7) + blossom(71,107,.43,26);
    }
    function spectacles() {
      return both(s=> e('#fff4d724',28*s-5,9,22,21,4,'#55294e') +
        e('none',28*s-5,9,21,20,1.7,'#ffd365') +
        line('#fffdf6',2.4,'M' + (28*s+13) + ' 11q0 7-6 10')) +
        line('#633049',3,'M-11 5Q-5 0 1 5M-54 2L-64-2M44 2L56-4');
    }
    function wand() {
      const shaft = p(leather,'M-6 112L6 111L3 341L0 350L-4 336Z',3.4) +
        line('#fcc978',2.2,'M-3 119L-1 333') + line(gold,9,'M0 129L0 135M0 321L0 335');
      const point = p(gold,'M-7 127C-6 100-55 99-22 55Q-31 94 1 95Q36 94 16 41Q58 89 8 111L7 127Z',3.4) +
        e('#ffe88b3b',-3,72,28,28,2.4,'#ffefb4') +
        line(cream,2.1,'M-18 58Q-12 48 5 50') +
        puppet('float',star(-3,74,19,'#fffbd4') + star(-4,74,9,'#ffbf18') + star(-15,38,7,white),0,0,2.4) +
        blossom(0,114,.72);
      return move(-111,0,shaft + point,-6.4);
    }
    function professor() {
      const purple = gradient(['#b88ccc','#735194','#362c65','#252146'],true);
      const gown = p(blue,'M-38 193Q-78 269-105 329Q-2 368 111 335Q60 262 42 189Z',4) +
        p(purple,'M-19 175Q-49 202-36 246Q-39 284-79 334Q4 362 86 331Q42 275 33 238Q45 178 22 175Z',3.7) +
        p(linen,'M-27 181L-7 234L17 184ZM-13 242Q-18 294-49 345Q0 359 47 343L5 242Z',3.2) +
        line('#e4ba68',3.3,'M-30 193Q-25 231-27 252Q-39 312-61 332M23 194Q8 236 14 250Q26 298 63 331') +
        line('#da9482',1.9,'M-7 263L-17 304M1 278L13 306') +
        p(teal,'M-39 232L36 232V249Q-4 262-39 248Z',3) +
        line('#fbd684',2.4,'M-36 239L30 239M-68 329Q-4 353 73 328') +
        gem(-5,242,11,scarlet) + star(-50,297,7) + star(43,294,8) + star(-39,281,4) + star(54,312,5);
      const sleeve = p(purple,'M-24 180Q-48 165-65 209L-79 196L-108 264Q-60 279-34 216',3.5) +
        p(linen,'M-77 198Q-91 192-90 229Q-116 240-106 250Q-120 257-108 265L-103 268Z',3.2) +
        line(gold,3,'M-74 214L-93 265') + p(skin,'M-78 215C-96 198-107 220-94 231L-84 234Z',3) +
        p(skin,'M-84 207Q-76 199-72 218Q-76 234-89 223L-95 222Q-108 216-97 209Z',3.5) +
        line('#d27762',2.2,'M-98 214H-89M-96 219L-89 220');
      const book = move(55,221,
        p(teal,'M-23-30H18L26-24V31L19 35H-25Z',3.4) +
        p(linen,'M-23-31L-15-36H24L19-29Z',2.8) +
        p(leather,'M17-29L25-35V30L17 35Z',2.4) +
        p('none','M-18-23H12V29H-18Z',2,gold) +
        e('none',-3,2,11,13,1.6,'#ffcd72') + star(-3,1,14,'#ffed87'),15) +
        p(purple,'M74 213Q99 257 50 264L33 258L45 232L62 235',3.2) +
        p(linen,'M55 230Q62 235 55 245Q56 258 43 261L32 254L46 228Z',3) +
        p(skin,'M44 238Q28 228 21 232Q14 233 13 240Q13 253 34 251Z',3.1) +
        line('#d27762',1.6,'M15 239L24 238M17 244L25 243');
      const longHair = p(hair,'M-60 89C-98 154-57 176-105 207Q-88 211-77 206Q-88 219-73 228L-46 206Q0 236 67 222Q109 211 87 181Q104 201 79 198Q87 183 77 156L56 87Z',3.7);
      const cape = p(purple,'M-54 184Q2 154 41 178L68 203Q39 221 5 201Q-48 224-69 208Z',3.4) +
        line('#ffc572',3,'M-61 204Q-28 212 3 197Q26 214 57 203') + blossom(-12,199,.7);
      return longHair + boot(-21,6) + boot(22,-8) + gown + wand() + sleeve + book + cape +
        puppet('tilt',move(0,133,face() + spectacles(),0,.96) + roseHair(),0,186,5.3);
    }
    // 白猫の翼。先端の羽根を左右で鏡写しにする。
    function feathers(base,shadow) {
      return p(base,'M0 0C8-63 56-49 89-109Q99-87 78-59L97-73Q104-46 80-29L95-33Q92-1 62 1Q69 5 79 3Q66 23 33 14Q21 30 0 15Z',4) +
        p(shadow,'M56-56Q88-79 88-97L87-79L77-60L66-49L96-70Q81-42 56-33L68-33L54-24Q75-24 89-30Q79-6 39-7Q49 1 65 1Q51 11 24 4L20 18L8 14L1 2Z') +
        line('#746691',2.1,'M79-62Q68-49 44-37M80-29Q61-19 44-20M62 1L38-5') +
        p(base,'M0 1Q9-32 44-37Q45-29 34-22L44-24Q42-11 28-10L36-5Q28 9 8 10') +
        line('#9986a8',2,'M44-35Q44-25 32-21L44-24Q41-12 27-10L36-5Q30 6 14 9');
    }
    function kitten() {
      const fur = gradient([white,'#fff9e9','#fceccb','#beb9cf'],true);
      const rose = gradient(['#ffcf9b','#ff9989','#d96877']);
      const stripe = gradient(['#80c7bd','#4b9397','#456681']);
      const tail = puppet('swing',
        p(fur,'M23 269Q100 275 97 236C95 214 133 212 132 238Q125 299 46 304Z',4.5) +
        p(stripe,'M100 254Q92 216 116 220Q136 224 128 254Q117 240 100 254M71 267Q93 264 102 292L83 298Q92 287 71 267') +
        line('#b1ede0',3,'M104 232Q109 221 119 225'),45,283,3.6);
      const wings = both(s=>group('scale(' + s + ' 1)',puppet('flap',move(44,237,feathers(fur,'#d8bed1'),0,.98),44,237,happy?.83:1.42)));
      const boots = both(s=>group('scale(' + s + ' 1)',move(43,307,
        p(fur,'M-22-25Q-19-42 8-35Q29-33 20 6C14 34-37 36-22-25Z',4) +
        p(rose,'M-13 6Q-12-5-4-6Q6-8 9 1Q12 13 3 10Q-1 9-7 12Q-15 14-13 6') +
        e(rose,10,-12,5,6) + e(rose,-2,-17,5,6) + e(rose,-14,-12,5,6),32)));
      const body = p(fur,'M-41 207Q-98 285-41 312Q30 340 61 297Q81 252 40 198Z',4.5) +
        e(white,0,270,41,42) + boots +
        p(scarlet,'M-34 224L-48 264L-29 254L-12 268L-7 231L16 266L22 250L53 249L26 220Z',3) +
        p(scarlet,'M24 222L89 231L78 257Q61 237 12 245Z',3.8) +
        gem(0,253,15,gold) + e('#702c42',0,259,3.5) + line('#702c42',3,'M0 260V267');
      const ears = both(s=>group('scale(' + s + ' 1)',
        p(fur,'M22 87Q48 44 83 28Q101 23 94 127Z',4.6) +
        p(rose,'M41 86Q57 61 80 48Q87 67 84 98Z',2.6,'#af5d63') +
        p(white,'M43 89Q51 79 61 83L59 71L74 86L81 80L85 95Z')));
      const eyes = both(s=>group('scale(' + s + ' 1)',blush(61,173,1.4))) +
        both(s=>move(40*s,145,eye(0,0,s,iris,false,true),0,1.52)) +
        (sad ? both(s=>group('scale(' + s + ' 1)',line('#744659',4,'M24 103Q37 115 55 113') +
          e('#61e5f2',53,169,4,5,1,'#207092') + e(white,52,168,2))) : '') +
        p('#cb5965','M-9 166Q0 161 9 166Q7 175 0 175Q-8 173-9 166',2.9) + e('#ffcc9a',-3,166,2);
      const cheeks = both(s=>group('scale(' + s + ' 1)',
        line('#492941',3.3,'M75 161L119 149M78 172L117 175M77 182L107 196') +
        p(fur,'M3 171Q17 163 26 178Q35 195 14 195Q3 195 0 187L-1 173',3.2) +
        e('#ce8667',15,181,1.9) + e('#ce8667',20,178,1.9)));
      const letter = move(0,218,
        p(linen,'M-53-31H54L56 29H-54Z',4) +
        line('#af6849',2.4,'M-52 26L-3-15L54 27') +
        p(cream,'M-52-29H53L3 11Q1 14-3 11Z',2.8,'#ac6546') +
        p(gold,'M29-25H45V-12H29Z',1.2) +
        gem(0,8,13,scarlet) + star(0,8,7,'#fff1a0'),sad?8:happy?-9:-4);
      const head = ears +
        p(fur,'M-93 108Q-67 55-19 65L-25 51Q2 46 7 60L29 43Q33 54 25 65C81 63 98 105 96 145L107 137Q111 161 93 165L103 171C89 204 38 217-6 217Q-75 215-102 174L-93 168Q-109 161-108 143L-97 145Q-99 125-93 108Z',4.4) +
        p(white,'M-88 119Q-76 72-25 73Q-61 83-62 98L-48 91L-60 108L-77 109L-69 100ZM45 83Q78 90 84 122Q74 110 62 109Z') +
        p(stripe,'M-16 76Q-11 69 15 74Q13 102 2 115Q-8 106-16 76M-38 81L-23 78L-20 95ZM23 79L37 81L18 98Z') +
        star(0,87,12,'#fff1a9') + eyes + letter + cheeks;
      const paws = both(s=>group('scale(' + s + ' 1)',move(62,226,
        p(fur,'M-15 1Q-15-18 4-18Q23-16 19 8Q9 30-9 31L-24 21Q-30 4-15 1Z',3.9) +
        line('#a6737a',2.9,'M-15 1Q-11-5-6-4M-23 10Q-18 5-12 6'),21)));
      return puppet('float',tail + wings + body + puppet('tilt',head + paws,0,214,3.9),0,0,3.4);
    }
    function moth() {
      const down = gradient(['#fff7ea','#e5beff','#9a74be','#504177'],true);
      const glow = gradient(['#fffabc','#ffd155','#ff824e']);
      const velvet = gradient(['#a786d9','#80539d','#4b386b','#262344'],true);
      const pupils = gradient(['#402455','#c2528d','#ffad56','#fffbad']);
      const feather = p(velvet,'M30 171C103 75 172 71 169 120Q189 147 156 174Q164 202 136 209Q180 241 145 264Q155 298 119 307Q105 343 73 332Q52 308 46 269Z',4.9) +
        p('#a595e3','M68 163L143 103L115 147L160 131L139 170L156 164L133 196L110 184L128 226L93 211L118 272L109 267L100 300L73 280Z') +
        p(velvet,'M36 176Q83 157 122 129L109 152L145 143L125 180L117 177L106 203L126 223L112 224L102 289L58 263Z') +
        line('#c984c9',3,'M68 153Q122 86 155 109M125 128L142 111M126 241Q143 273 116 292M67 262Q65 317 94 323') +
        p(glow,'M102 140L126 130L114 164L140 152L91 204L106 170L81 183Z',2.6) +
        p(glow,'M82 230L113 222L88 257L105 251L83 284L86 264L73 268Z',2.6) +
        star(147,120,10,white) + star(152,141,6,cream) + star(126,273,9,'#f7ca69') + star(104,302,12) +
        e(gold,82,315,5) + e('#dfaadf',94,309,4) + e('#eb99e9',138,253,4.6);
      const wings = both(s=>group('scale(' + s + ' 1)',puppet('flap',feather,41,199,sad?3.2:1.1)));
      const feelers = both(s=>group('scale(' + s + ' 1)',
        line(ink,9,'M23 126Q10 49 76 28') + line('#f2b7df',4,'M23 126Q10 49 76 28') +
        p(glow,'M74 8L81 25L103 33L81 39L75 61L68 40L47 33L68 26Z',4) + star(75,34,10,white)));
      const body = p(velvet,'M-47 223Q-63 295 0 332Q56 306 48 234Z',4.8) +
        p(gold,'M-45 267Q0 303 45 267Q45 280 36 289Q0 315-42 283ZM-25 309Q0 323 25 307Q5 331 0 330Q-10 327-25 309') +
        e('#715592',0,260,42,14,3,ink) + star(0,291,11,'#ffbf4d');
      const ruff = p(down,'M-39 180Q-103 163-79 217Q-101 252-56 248Q-56 271-28 255Q-11 291 7 258Q43 276 48 251Q83 259 75 222Q101 188 64 179Z',4.4) +
        p('#fffbdc','M-62 206Q-48 236-33 220Q-23 252-6 228Q13 250 35 224Q50 230 66 210Q12 244-62 206') +
        both(s=>group('scale(' + s + ' 1)',e(velvet,41,250,13,21,3.5) +
          e('#bd9de1',38,256,7,11) + e(velvet,39,287,8,13,3.5))) +
        gem(0,244,16,pupils) + star(0,244,10);
      const head = p(down,'M-86 145Q-111 115-62 112Q-59 78-32 87Q-7 55 13 80Q44 69 56 99Q99 93 85 132Q119 148 89 167Q101 193 67 194Q55 231 25 216Q-5 236-27 216Q-67 224-73 195Q-106 195-90 168Q-113 157-86 145Z',4.6) +
        p(velvet,'M-74 162Q-76 123-40 120Q-21 119 0 129Q27 110 55 127Q85 145 69 172Q54 205 3 205Q-58 206-74 162') +
        p('#fff2eb','M-82 122Q-70 113-56 119Q-58 89-31 99Q-4 68 18 95Q-2 87-13 112Q-31 104-42 119Q-62 119-74 141Z') +
        p(glow,'M-11 92L15 90L4 108L17 106L-6 134L-2 113L-15 114Z',2.2) +
        both(s=>move(31*s,155,eye(0,0,s,pupils,false,true),0,1.31)) +
        both(s=>blush(s*53,180,1.05)) +
        (sad ? line('#fff2cf',3.5,'M-10 191Q0 181 10 191M-44 137L-18 126M15 124L43 136') :
          wow || happy ? move(0,187,mouth(0,0)) : line('#fff2cd',3.3,'M-13 186Q-8 194 0 186Q8 194 14 185')) +
        (sad ? both(s=>e('#70effd',47*s,169,5,6,1.6) + e(white,47*s-1,167,2)) : '');
      return puppet('float',wings + body + ruff + puppet('tilt',feelers + head,0,185,3),0,0,2.8);
    }
    function mailHouse() {
      const slate = gradient(['#faaa52','#ef503d','#992941']);
      const light = gradient(['#fffef4','#ffe376','#f89926']);
      const pane = (x,y,r=7) => move(x,y,p(light,'M-7 8V-4Q-7-12 0-12Q7-12 7-4V8Z',2.9) +
        line('#98472d',2,'M-7-2H7M0-11V7') + line(gold,3,'M-9 9H9'),0,r/7);
      const mast = line(ink,4,'M74 74L76 185M21 92Q48 117 74 80M74 80Q134 148 234 133') +
        e(gold,74,70,5,5,1.6) + p(scarlet,'M76 73Q98 65 112 77Q89 77 99 89L76 85Z',2.6) +
        Array.from({length:7},(_,i)=>move(88 + i*19,93 + i*(14 - i*1.25),
          p([cream,'#e65d3e','#70d3be',cream,'#ffbe37','#76bde2','#f56e42'][i],'M-7 0H7L-1 18Z',1.9),33 - i*5)).join('');
      const foundation = p(leather,'M-166 113L117 154L101 186L-144 142Z',4) +
        line(gold,3.2,'M-161 119L111 158') +
        Array.from({length:13},(_,i)=>move(-156+i*20,116+i*2.95,line('#65313a',4,'M0 2V-14') + e(gold,0,-15,3,3,1.5))).join('') +
        line('#834034',2.9,'M-155 102L85 137');
      const turret = p(linen,'M-133 48H-72V128L-131 125Z',3.8) +
        p('#d68955','M-94 51H-75V122H-95Z') +
        p(teal,'M-148 54Q-109 30-108 6Q-90 34-62 56Q-94 63-148 54Z',3.4) +
        e(gold,-108,7,5.1,5.1,2.1) +
        line(gold,4,'M-144 54Q-102 61-65 56M-131 101H-86') +
        line('#fffaa7',2,'M-124 43L-114 27M-138 53L-91 55') +
        e(gold,-108,79,18.5,18.5,2.5) + e(cream,-108,79,14.1,14.1,1.7) +
        line('#553043',3,'M-115 73L-108 79L-102 69') + e('#793341',-108,79,2.1) +
        pane(-118,116,5) + pane(-103,116,5);
      const roof = p(leather,'M9 77V35H26V82Z',2.9) +
        p(slate,'M4 33H31V43H4Z',2.8) +
        p(slate,'M-57 40L10 58L57 107L-33 95Z',4.2) +
        line('#af3445',2.2,'M-46 55L21 72M-40 69L33 84M-31 82L45 96M-17 63L-14 73M19 82L25 92M4 56L11 69') +
        line(gold,4,'M-57 41L9 58L55 105') +
        line('#fff1b0',2.1,'M-32 48L7 58') +
        p(linen,'M-17 73H8V98H-17Z',2.7) + pane(-5,88,5) +
        p(teal,'M-24 78L-7 56L16 80Z',3) + star(-6,70,6);
      const lobby = p(linen,'M-95 88L-58 43L41 98V143L-31 137L-95 130Z',4) +
        p('#cc7943','M-30 61L40 96V143L-31 135Z') + pane(2,119,8) + pane(25,123,7) + roof +
        p(linen,'M-95 81L-57 43L-18 90L-22 137L-96 131Z',3.7) +
        line('#aa5433',3.4,'M-89 81V130M-29 86V134M-88 96L-25 99') +
        p(slate,'M-111 89Q-74 60-59 31L-6 94L-18 98L-58 49L-98 92Z',3.3) +
        line(gold,3.3,'M-103 89L-58 42L-14 94') +
        p(scarlet,'M-74 71H-45L-46 90L-74 89Z',2.1) +
        line(cream,2.3,'M-72 73L-60 82L-48 73') +
        p(teal,'M-69 132V113Q-67 104-59 104Q-49 104-48 115V134Z',2.8) +
        e(gold,-54,122,2.8) + pane(-80,116,4.4) + pane(-37,120,4.2) +
        line('#773542',2.8,'M-59 32V10') + p(scarlet,'M-58 11Q-46 3-17 15L-28 19L-25 27Q-44 19-58 25Z',2) +
        star(-46,17,5) +
        e('#fffddb99',38,16,13,9) + e('#fffefa9c',25,25,8,6) + e('#fffefa99',55,15,11,6);
      return mast + foundation + turret + lobby;
    }
    function postalWhale() {
      const ocean = gradient(['#65d8ee','#348abd','#305593','#303565','#322751'],true);
      const sea = gradient(['#a3f0ff','#54b5df','#4577b2']);
      const snow = gradient(['#fffdf0','#d8fcf2','#88c3e3','#656caa']);
      const outline = '#272451';
      const tail = puppet('tilt',
        p(ocean,'M195 170Q222 152 227 114C196 99 183 66 187 19Q233 22 251 82Q274 39 319 48Q325 105 281 127Q273 163 237 207L202 213Z',5.5,outline) +
        p(sea,'M190 25Q227 28 246 91Q221 71 220 53Q200 48 190 25M256 96Q283 49 315 51Q313 61 297 70Q285 95 256 96') +
        line('#aefff7',3.4,'M206 32Q235 46 241 72M272 73Q287 56 306 53') +
        line('#746dcd',2.6,'M199 66Q213 96 241 106M262 108Q295 108 310 72M270 119Q265 147 248 165') +
        star(251,116,15,'#ffdc75') + star(223,73,9) + star(289,87,8) + e(cream,229,96,2) + e(cream,271,95,2.4),
        215,169,3.9);
      const backFin = puppet('tilt',
        p(ocean,'M-158 295Q-138 342-39 354Q-79 328-80 296Z',4.2) +
        line('#66abc9',3,'M-130 320Q-111 337-69 346'),-125,295,2.8);
      const hull = p(ocean,'M196 166Q249 143 262 142C248 224 140 302 44 322C-30 341-180 353-268 309C-305 291-324 265-318 223C-310 157-248 100-151 112C-18 123 88 191 196 166Z') +
        line(outline,5.5,'M243 187Q196 278 44 322C-30 341-180 353-268 309C-305 291-324 265-318 223C-310 157-248 100-151 112C-18 123 88 191 196 166') +
        p(sea,'M-308 205Q-277 104-161 116Q-37 130 69 162L114 177Q-46 148-67 177Q-101 217-116 172C-126 147-195 148-232 178Q-267 170-308 205Z') +
        p('#8ad8ee','M-238 136C-152 90-33 165 8 154C-2 168-43 154-64 159C-101 168-101 138-119 141Q-179 138-238 136') +
        line('#c1ffee',4,'M-275 162Q-244 126-187 123M-176 123L-158 124M-117 132L-81 140') +
        p('#90fcff66','M-304 196Q-287 161-253 150Q-300 202-304 196M-147 155Q-100 161-104 179Q-113 174-118 164Z') +
        e('#fff7d8',-261,157,10,4) + e('#fff7d8',-276,165,4,3) +
        p(snow,'M-314 260C-293 291-253 273-207 266Q-159 255-113 282Q-13 323 95 278Q164 255 237 201C195 270 99 314 8 330C-83 348-283 349-314 260Z',4.1,outline) +
        p('#fff8dd','M-298 277Q-281 283-252 278C-175 255-156 268-122 283Q-176 269-233 286Q-282 293-298 277') +
        line('#668eb4',3,'M-277 278Q-256 315-208 324M-240 274Q-223 312-159 335M-205 268Q-190 313-102 337M-163 270Q-146 309-46 334M-122 282Q-99 307-4 331M4 297Q39 305 85 308M71 286Q95 294 120 294M110 274Q134 277 149 278M145 259L176 261');
      const scales = star(-137,188,17,'#fff5b9') + star(-60,216,13,'#ffdd72') +
        star(-98,197,6) + star(-96,231,9) + star(-286,218,8) +
        star(163,211,20,'#fff9b2') + star(201,198,10) + star(134,239,11,'#ffe26f') +
        line('#9cdde4',1.9,'M-137 188L-98 197L-60 216L-96 231L-98 197M134 239L163 211L201 198') +
        [-152,-131,-109,-81,-55,-36,118,151,184,217].map((x,i)=>e('#8ce8f7',x,213 + Math.sin(i*23)*19,i%3+2.2)).join('') +
        p('#4c9dcc','M-65 178Q-45 170-18 182Q-56 179-63 196M108 188Q154 198 198 177Q170 202 120 200');
      const facePart = move(-206,219,eye(0,0,1,gradient(['#301856','#065e83','#00cfd0','#cbfff0']),false,true),0,2.08) +
        (sad ? line(outline,6,'M-239 183Q-201 180-178 151') + e('#73ecff',-183,249,8,11,2.4,'#22588b') +
          e(white,-184,246,3) + line(outline,5,'M-308 267Q-289 252-258 262') :
          happy ? p('#853353','M-313 259Q-281 265-242 253Q-258 287-298 282Z',4,outline) +
          p('#ff8a86','M-293 280Q-284 269-263 273Q-277 281-293 280') :
          wow ? e('#79264d',-282,259,11,15,4) + e('#ff9972',-282,266,7,5) :
          line(outline,5,'M-313 258Q-287 276-247 253M-255 251L-242 253L-247 261')) +
        blush(-159,246,1.63) + e('#fff8ec',-164,231,3);
      const trunk = move(38,220,
        p(leather,'M-49-69Q-21-81 30-63L53 69L-9 102Z',4) +
        line('#ffab50',3.5,'M-40-71L-6 97M22-66L44 70') +
        p(scarlet,'M-43-20Q-47-30-31-30H51Q66-29 65-16L62 39Q59 49 46 48L-31 47Q-42 43-42 30Z',4) +
        line('#e57c4e',3.5,'M-32 35L8-3L56 36') +
        p(gradient(['#ffb95e','#eb6445','#ba3141']),'M-48-26Q-48-37-32-37L61-35Q71-35 71-25L65 1L12 24L-45 1Z',4.4) +
        line('#ffca66',3,'M-39-25L64-23M-37-5L12 15L60-4') +
        gem(11,14,17,teal) + star(11,14,11,'#ffec93') +
        line('#ffd96e',3,'M-33 18L-33 35L-16 36M34 37L52 38L54 20'),12);
      const wing = puppet('swing',
        p(ocean,'M-132 265C-71 235-47 274-6 294Q21 312 76 315Q64 331 44 332L51 342Q13 350-13 343Q-37 367-95 334Q-128 316-135 292',5,outline) +
        p(sea,'M-128 270C-65 247-43 300 4 307L-32 302Q12 322 66 318Q31 339-20 321L-7 333Q-51 323-90 288L-85 303Z') +
        line('#81dbe8',3.1,'M-130 297Q-73 349-35 344M-109 272Q-67 268-35 293M-3 327Q26 337 46 335') +
        star(-75,296,14,'#fff3ac') + star(-47,311,9) + star(-27,332,6) + e(cream,-69,320,3) + e(cream,-101,290,2.2),
        -121,269,3.5);
      return tail + backFin + mailHouse() + hull + scales + facePart + trunk + wing;
    }
    const paint = {hero:rika, noa:mechanic, tea:professor, pip:kitten, moth, whale:postalWhale};
    if (!paint[id]) return '';
    const art = paint[id]();
    const motion = '<style>@media(prefers-reduced-motion:no-preference){' +
      '@keyframes ' + key + 'blink{0%,84%,88%,100%{transform:scaleY(1)}86%{transform:scaleY(.07)}}' +
      '@keyframes ' + key + 'swing{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(4deg)}}' +
      '@keyframes ' + key + 'tilt{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}' +
      '@keyframes ' + key + 'float{0%,100%{transform:translateY(1px)}50%{transform:translateY(-8px)}}' +
      '@keyframes ' + key + 'flap{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(8deg) scale(.91,.94)}}' +
      '}</style>';
    return '<defs>' + defs.join('') + motion + '</defs>' +
      '<g transform="translate(0 -360)" stroke-linejoin="round" stroke-linecap="round" stroke="none">' + art + '</g>';
  }
  Cast.face = {
    hero:'-99 -314 198 198', noa:'-94 -317 188 188', tea:'-98 -326 196 196',
    pip:'-130 -353 260 260', whale:'-342 -244 238 238', moth:'-117 -329 234 234'
  };
  window.Cast = Cast;
})();
