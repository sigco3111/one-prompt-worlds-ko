// 朝の屋根裏。怪盗の帽子と懐中時計は表紙と共通の原画を使う。
(() => {
  'use strict';
  const ink = '#080d22', gold = '#ffcf65', glow = '#fff6bc', white = '#fff9de';
  const blue = '#7198c1', sin = Math.sin, TAU = Math.PI * 2;
  const paths = new Map();
  let c;

  function place(x, y, a = 0, sx = 1, sy = sx) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(sx, sy);
  }
  function back() { c.restore(); }
  function grad(x, y, xx, yy, ...colors) {
    const g = c.createLinearGradient(x, y, xx, yy);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function brass(x, y, xx, yy) {
    return grad(x, y, xx, yy, '#9b461a', '#ffb942', '#fff6b2', '#ef9b2b', '#97421e', '#ffce65');
  }
  function enamel(x, y, xx, yy) {
    return grad(x, y, xx, yy, '#3e6185', '#1c2444', '#0f152c', '#060b1c');
  }
  function rouge(x, y, xx, yy) {
    return grad(x, y, xx, yy, '#ff8256', '#ff353d', '#bc1239', '#570e35');
  }
  function paint(shape, fill, width, edge) {
    if (fill) { c.fillStyle = fill; c.fill(shape); }
    if (width) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(shape); }
  }
  function p(d, fill, width = 0, edge = ink) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    paint(paths.get(d), fill, width, edge);
  }
  function l(d, edge, width = 2) { p(d, null, width, edge); }
  function o(x, y, rx, ry, fill, width = 0, edge = ink, a = 0) {
    const shape = new Path2D();
    shape.ellipse(x, y, rx, ry, a, 0, TAU);
    paint(shape, fill, width, edge);
  }
  function dot(x, y, r, fill, width = 0, edge = ink) { o(x, y, r, r, fill, width, edge); }
  function star(x, y, r, color = white) {
    place(x, y, 0, r / 10);
    p('M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13', color);
    back();
  }

  // 今朝は秒針がちゃんと進む。
  function watch(x, y, r, t) {
    place(x, y, 0, r / 30);
    dot(0, -41, 8, null, 7, ink);
    dot(0, -41, 8, null, 4, gold);
    p('M-5 -37 H5 L4 -28 H-4 Z', brass(-5, 0, 5, 0), 1.8);
    dot(0, 0, 32, '#ffba46', 3);
    dot(0, 0, 30, brass(-25,-25,25,25), 1, '#72281a');
    dot(0, 0, 23, grad(10,-16,-20,20, '#fff', '#fff8c2', '#f0a949'), 2.8, '#893d18');
    dot(0, 0, 26, null, 1, '#fff7bb');
    dot(0, 0, 15, null, 0.8, '#da9c45');
    for (let i = 0; i < 12; i++) {
      place(0, 0, TAU * i / 12);
      if (i % 3) l('M0 -21 V-18', '#774122', 1.5);
      else p('M0 -22 L2 -19 L0 -14 L-2 -19 Z', '#632513');
      back();
    }
    place(0, 0, Math.floor(t) * TAU / 60);
    l('M0 -19 V6', '#ee393a', 1);
    back();
    l('M-11 -9 L0 0 L5 -15', '#392338', 3);
    dot(0, 0, 3, '#d43132', 1.5, '#55253a');
    p('M-19 -13 Q-8 -32 16 -16 Q-8 -17 -17 9 Q-24 -2 -19 -13Z', '#ffffff75');
    star(-21, -23, 6 + sin(t * 5) * 3);
    back();
  }

  function topHat(t) {
    place(-8, -40, -0.21 + 0.022 * sin(t * 2));
    // 円筒の反射を帯とつばでつなぎ、片側に飾り羽を刺す。
    o(0, 0, 62, 11, grad(-49,0,51,0,'#415375','#111431','#03091b','#32395b'), 4);
    p('M-43 1 Q-36 -17 -49 -46 Q2 -57 45 -46 Q37 -23 40 0 Q0 12 -43 1',
      grad(-45,0,45,0,'#517fa4','#253658','#10152e','#070c21','#101831','#2b2e47'), 4);
    p('M-42 -44 L-31 -43 L-29 -17 L-37 -18 Z', '#5b85ad88');
    p('M-14 -43 L6 -42 L3 -18 L-11 -18 Z', '#8299c214');
    o(-2,-46,47,7,grad(-40,-50,45,-43,'#5178a1','#141a36','#242e52'),3.5);
    l('M-48 -46 Q-41 -55 20 -52 M29 -51 Q42 -50 44 -46','#ffdda0',2.4);
    l('M44 -42 Q40 -33 40 -20','#ffb660',2.1);
    p('M-40 -18 Q2 -10 39 -18 L40 -3 Q8 5 -42 -2 Z', brass(-41,0,42,2),2);
    l('M-39 -15 Q-7 -8 29 -14',glow,1.6);
    l('M-28 -5 Q-2 -1 31 -6','#a64224',1.8);
    l('M-59 1 Q-30 10 24 8 M31 7 Q50 6 60 2', gold, 2.4);
    place(-33, -9, -0.055 * sin(t * 3));
    p('M0 1 Q-3 -14 -26 -18 L-19 -19 Q-36 -23 -41 -42 C-30 -36 -16 -45 -10 -28 L-11 -34 Q3 -23 0 1 Z',
      rouge(-30,-42,0,-4),2.8);
    l('M-35 -38 Q-18 -34 -9 -24','#ffab61',2.1);
    l('M-26 -31 Q-9 -23 0 0',gold,1.5);
    p('M0 -11 L10 0 L0 11 L-10 0 Z',brass(-7,-6,7,7),2);
    p('M0 -7 L6 0 L0 7 L-6 0 Z',grad(0,-5,2,6,'#acfdf6','#00b7bf','#0c3964'),1);
    star(1, -4, 2.9);
    back();
    back();
  }
  function catHead(t) {
    const blink = Math.min(1, Math.max(0, 1 - Math.abs(t % 7.4 - 4.9) * 10, 9 * sin(t*0.86 - 1.7) - 4));
    p('M-60 -1 L-64 -54 Q-62 -67 -53 -60 L-20 -38 Q2 -44 23 -37 L51 -62 Q59 -67 59 -55 L55 0 L60 8 L55 8 Q61 18 63 19 L53 20 C41 46 -27 55 -52 23 L-67 24 L-58 13 L-68 12 Z',
      grad(-34,-58,16,47,'#536b9c','#232f4f','#121932','#070c1e','#111c38'),5);
    p('M-58 -52 L-31 -31 Q-47 -25 -55 -13Z M50 -51 L49 -20 L32 -33 Z',
      grad(0,-50,0,-13,'#fcc092','#d7595c','#5e2949'));
    l('M-59 -22 L-61 -52 M-63 10 Q-57 4 -54 -8 M-57 22 L-48 21 Q-40 31 -28 34',blue,2.7);
    l('M56 -49 L53 -9 M53 -4 L56 5 M53 12 L57 17 L53 17 Q50 28 33 34',gold,2.6);
    p('M-55 -15 L-48 -21 L-49 -14 L-40 -15 Q-47 -11 -52 -1Z M45 -15 L52 -11 L49 -22 Z','#8090b5');
    // 頬と口元にタキシード模様。目線は子猫の方へ。
    p('M-42 21 Q-25 24 -13 18 C-5 13 2 16 14 5 Q20 14 31 14 Q41 19 48 16 C45 49 -18 50 -42 21',
      grad(18,7,5,42,'#fff7cd','#fffdea','#b5c4d9'));
    p('M-47 20 Q-40 19 -35 15 L-37 21 L-28 22 L-34 25Z','#afc3da');
    for (const x of [-14,34]) {
      place(x, -3, 0, x<0 ? 1 : 0.82, 1);
      if (blink < 0.9) {
        place(0, 1, 0, 1, 1 - blink);
        o(0,0,15,15,grad(0,-16,0,15,'#ff9328','#ffce27','#fffca7'),2.7);
        o(3,3,9.2,11,ink);
        dot(6,-4,4,white);
        dot(-5,6,1.8,white);
        back();
      } else l('M-14 7 Q-1 -5 13 6', gold, 3.6);
      o(x<0?-12:8,18,7,2.7,'#ff8a7499');
      back();
    }
    l('M-35 -23 Q-27 -26 -19 -24 M32 -25 Q37 -27 40 -25','#7c9cc8',2.8);
    p('M8 14 Q14 11 21 14 Q18 21 15 21 Q12 21 8 14','#713747',1.9);
    o(16, 14, 3, 1.1, '#ffae8b');
    l('M15 21 Q6 33 -3 23 M15 21 Q21 28 28 21', ink, 2.5);
    l('M-37 9 Q-50 4 -70 4 M-35 14 Q-53 13 -69 19 M47 8 L67 3 M45 13 L67 17','#ffecb9',1.8);
    topHat(t);
  }

  // 夜空を刺繍した、少しへこんだ羽根布団と飾り房。
  function bed(t) {
    for (const [x,a] of [[38,0.35],[364,-0.3]]) {
      place(x,286,a+0.07*sin(2*t));
      l('M0 -4 V27',ink,5);
      l('M0 -4 V27',gold,2.5);
      p('M-5 24 Q-3 35 -13 46 Q-2 55 12 46 Q3 36 5 24Z',brass(-10,26,10,48),2.5);
      dot(0,23,7,brass(-6,15,5,29),2);
      back();
    }
    p('M30 254 C12 217 23 198 49 206 C111 175 300 179 347 208 Q391 185 371 243 Q390 275 375 310 Q355 359 254 365 Q152 384 69 348 Q17 326 30 254Z',
      grad(85,207,56,365,'#0f90a2','#1d5287','#112342','#0d0d22'),4);
    p('M16 263 Q38 214 139 219 Q186 196 232 216 Q308 198 360 238 Q397 256 382 290 L390 315 Q358 308 324 329 Q197 389 53 326 Q39 313 12 318 L23 291Z',
      grad(215,264,232,365,'#0f728e','#144e78','#17224b','#0d0c26'),4.5);
    p('M29 292 C89 347 322 345 376 280 L354 307 Q345 292 325 309 C272 344 93 353 29 292', '#367daa');
    l('M21 310 Q45 311 57 319 Q173 374 306 329 Q361 303 383 308',gold,3);
    l('M48 308 Q136 355 255 336 M301 320 Q349 300 367 299','#8cc0c1',1.5);
    for(const [x,y,r] of [[189,341,5],[204,341,3],[174,341,3],[275,330,4],[60,312,3],[324,312,3],[123,333,3]])
      star(x,y,r,gold);
    p('M23 249 Q12 224 44 217 Q64 198 111 212 Q164 186 235 204 Q276 186 346 217 Q385 219 377 253 Q404 277 372 288 Q352 316 321 306 Q292 329 253 316 Q209 337 174 318 Q139 331 108 313 Q64 314 52 293 Q7 290 23 249',
      grad(148,206,138,330,'#ffd584','#fffde4','#ffecd0','#c78f80'),3.5);
    o(202,267,159,40,'#9455685c');
    l('M23 270 Q42 292 66 281 M327 295 Q362 298 371 273 M155 313 Q173 307 191 318', '#fff1c5',4);
  }

  function ribbon(t) {
    place(258,165,0.08*sin(2*t));
    p('M-5 2 C43 24 58 -28 121 -1 L102 10 L119 25 C72 17 50 61 1 34Z',rouge(73,-15,54,41),4);
    l('M23 25 Q67 -8 110 -1 M50 32 Q83 13 104 18',gold,2);
    p('M74 4 L85 7 L77 12 L68 10Z',gold);
    back();
    p('M183 143 L268 136 Q322 180 324 250 L148 254 Q141 216 183 143Z',enamel(134,170,262,239),4);
    p('M176 188 L190 238 L219 193Z',white);
    p('M235 184 L195 234 L248 217 L238 209 L267 181Z',enamel(219,185,238,242),3);
    l('M265 184 L238 209 L248 217 L202 231',gold,2);
    p('M155 155 Q197 111 269 145 L289 164 Q277 190 233 193 Q172 225 155 155',
      rouge(246,146,260,200),4);
    l('M178 187 Q192 194 207 191 M246 180 Q269 171 276 159','#ff9557',3);
    p('M231 163 L249 175 L236 195 L214 191 L215 173Z',brass(214,172,244,193),3);
    p('M231 169 L243 177 L233 190 L219 187 L220 176Z',grad(217,168,234,189,'#afffff','#15ddcb','#10346d'),2);
    star(225,176,4);
  }

  function paw(x,y,a,s,beans=false) {
    place(x,y,a,s);
    p('M-14 6 Q-22 -5 -14 -12 Q-10 -19 -4 -15 Q1 -21 7 -15 Q17 -16 16 -7 Q21 -3 13 8 Q0 17 -14 6Z',
      grad(4,-16,-2,10,'#fffdda','#fff9ed','#dfa9a1'),2.8,'#462537');
    if (beans) {
      o(0,1,7,5,'#e87975');
      dot(-9,-7,2.8,'#e87975');
      dot(0,-10,2.8,'#e87975');
      dot(9,-7,2.8,'#e87975');
    } else l('M-5 -14 L-4 -9 M6 -14 V-9','#bf8181',1.9);
    back();
  }
  const tabby = '#d26a30', silver = '#57445b', furInk = '#4c2937';
  function kitten(kind,t) {
    const orange=kind===0, sleepy=kind===1;
    const base=orange?grad(-30,-43,29,31,'#ffe48e','#ffa041','#cb542c'):
      sleepy?grad(-25,-44,13,36,'#b6c7dc','#817c9a','#3a3049'):grad(0,-42,0,35,'#fff4c1','#fffbeb','#d7aba6');
    const mark=orange?tabby:silver;
    // 丸い頬、小さめの耳。毛色に合わせ、額の模様も描き分ける。
    p('M-42 -9 L-47 -32 Q-50 -52 -35 -45 L-16 -32 Q0 -37 15 -32 L36 -48 Q48 -52 45 -31 L41 -9 Q56 14 33 27 Q5 43 -28 29 Q-57 19 -42 -9Z',
      base,3.6,furInk);
    if (kind===2) {
      p('M-42 -6 L-46 -32 Q-48 -50 -35 -43 L-16 -30 L-4 -32 Q-11 15 -45 9Z',silver);
      p('M14 -30 L36 -46 Q47 -51 43 -32 L40 -9 Q45 -3 45 7 Q9 2 8 -31Z','#eb8a34');
    } else {
      p('M-39 17 Q-20 22 0 0 Q14 17 39 17 Q20 43 -23 29Z',grad(0,0,1,36,'#fff1ca','#fffbed','#ecb99a'));
      p('M-6 -33 L0 -15 L6 -33 Z M-18 -29 L-11 -19 L-12 -31 Z M17 -30 L10 -18 L12 -32Z M-44 -6 L-33 -3 L-46 0Z M-44 5 L-34 8 L-45 12Z M44 -7 L33 -4 L45 0Z M44 4 L34 7 L45 10Z', mark);
    }
    p('M-40 -37 Q-39 -41 -34 -37 L-22 -26 Q-31 -22 -36 -15Z M21 -25 L37 -40 Q41 -41 39 -34 L35 -16Z',
      grad(0,-40,0,-14,'#dc6862','#ffbd92'));
    l('M-44 -33 Q-46 -44 -40 -44 M-31 -40 L-16 -30 Q-7 -33 -4 -32 M24 -36 L34 -43',glow,2.1);
    for(const k of [-1,1]) {
      place(k*21,-1,0,k,1);
      if (orange) {
        const open=Math.max(0.08,Math.min(1,Math.abs(t%5.3-2.2)*12));
        place(-1,-3,0,1,open);
        o(0,0,10,13,grad(0,-10,0,13,'#243945','#23ab9e','#d5ff9f'),2,furInk);
        o(-2,-3,7.5,9,ink);
        dot(-5,-7,3.2,'#fff');
        dot(3,0,1.9,'#fff');
        back();
      } else if (sleepy) l('M-10 0 Q-2 10 9 -1 L12 -3','#28172c',3.3);
      else l('M-10 4 Q-1 -10 10 4',ink,3.4);
      o(5,11,8,3.5,'#ef75738a');
      l('M14 7 L30 4 M13 12 L27 16',kind===2?'#83433c':white,1.6);
      back();
    }
    p('M-5 7 Q0 5 5 7 Q2 13 0 12 Q-3 12 -5 7','#ee7b7e',1.5,furInk);
    if (kind===2) {
      const h=0.5 + 0.5*sin(1.18*t+0.7);
      if (h < 0.36) l('M0 12 Q3 19 11 14 M0 12 Q-5 20 -11 14',furInk,2.1);
      else {
        place(0,12,0,0.75+0.25*h,h);
        o(0,8,9,10,'#7f263a',2.7,furInk);
        o(0,13,6.8,4.4,'#ff8382');
        back();
      }
    } else l('M0 12 Q3 19 11 14 M0 12 Q-5 20 -11 14',furInk,2.1);
  }

  function family(t) {
    const stretch=sin(t*2.4);
    // 手を伸ばして主人公に甘える茶トラ。
    place(86,235);
    place(-22,42,0.1*stretch);
    const tail='M7 0 Q-44 -3 -40 -60';
    l(tail,furInk,24);
    l(tail,'#fb983f',17);
    l('M-48 -39 L-30 -43 M-43 -23 L-28 -30',tabby,5);
    dot(-40,-60,9,white);
    back();
    o(7,20,43,39,grad(-14,6,35,50,'#ffad4f','#dc5f2b'),3,furInk);
    o(23,28,23,23,white);
    place(13,-20-4*stretch,-0.38+0.03*stretch);
    kitten(0,t);
    back();
    paw(-7,48,2.8,0.87);
    place(47,11,-0.04+0.11*sin(t*2.4));
    p('M-11 15 Q-2 -4 0 -51 L21 -50 Q26 -8 12 13',grad(0,-43,13,-13,white,'#fca253'),3,furInk);
    paw(11,-54,0.25,0.82,true);
    back();
    back();

    // 三毛の大あくび。
    place(308,250,0.04*sin(t*1.6));
    o(-8,24,47,32,grad(0,0,12,57,'#ffdaaa',white,'#d19172'),3.6,furInk);
    place(0,-7-4*sin(t*1.18+0.7),0.21);
    kitten(2,t);
    back();
    paw(-37,3,-0.89,0.92,true);
    paw(42,1,0.6,0.93,true);
    paw(15,44,2.9,0.82);
    back();

    // 枕を占領した銀の子。寝息にあわせて上下する。
    place(197,274+1.8*sin(t*2.15));
    o(28,-5,53,36,grad(0,-23,15,22,'#b5c2dc','#7b7590','#554366'),3.5,furInk);
    place(-18,-9,0.16+0.03*sin(t*2.15),1.04);
    kitten(1,t);
    back();
    paw(-39,22,3.4,0.75);
    paw(-11,29,3.1,0.77);
    const curl='M68 -5 C87 20 58 30 13 25';
    l(curl,furInk,26);
    l(curl,grad(48,9,48,38,'#b5c2dc','#726986'),20);
    l('M61 12 L69 27 M43 17 L46 35 M29 17 L29 35',silver,6);
    dot(12,25,10,white);
    back();

    // そっと撫でる白手袋。
    place(192+4*sin(1.85*t),224+1.8*sin(2.15*t),0.04);
    p('M-22 1 Q-20 -11 -4 -11 L20 -15 Q29 -10 27 0 Q25 6 8 8 L-16 10 Q-27 9 -22 1',
      grad(4,-15,-5,10,'#fff4df','#fffdf0','#bea9c1'),3.3);
    l('M-12 1 Q-15 4 -12 8 M-4 2 Q-6 4 -4 8','#82627a',1.8);
    back();
  }

  window.Morning = function (ctx,x,y,size,t=0) {
    c=ctx;
    place(x,y,0,size/400);
    c.lineCap = c.lineJoin = 'round';
    c.translate(-200,-196);
    bed(t);
    ribbon(t);
    place(231,125+2*sin(t*1.85),-0.23-0.038*sin(t*1.85),-1.23,1.23);
    catHead(t);
    back();
    p('M280 168 Q298 194 268 216 Q250 233 210 226 L209 204 Q241 195 257 181',
      enamel(235,168,269,213),4);
    l('M276 181 Q274 195 248 204',blue,2.4);
    p('M209 203 L222 198 L228 226 L214 228Z',brass(209,203,222,226),3);
    family(t);
    // 取り返した金時計。鎖は子猫の前足の下へ。
    const chain='M77 294 C61 319 77 342 119 308 Q154 362 195 358 Q248 364 288 337';
    l(chain,ink,4.5);
    l(chain,gold,2.9);
    c.setLineDash([1.8,3.3]);
    l(chain,'#8d4a34',1.7);
    c.setLineDash([]);
    place(115,342,0.13+0.045*sin(t*2));
    watch(0,0,24,t);
    back();
    star(48,123+4*sin(2*t),6+sin(t*3),glow);
    star(68,126+3*sin(t*2.3),3,glow);
    star(339,111+3*sin(2*t),8+2*sin(t*3),glow);
    back();
  };
})();
