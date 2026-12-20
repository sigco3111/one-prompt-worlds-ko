// 黒猫の怪盗と、真鍮の巻き鍵を持つ衛兵たち。全てのパスをこの場で描く。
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

  // 共通の金時計。小さく描くときは外周の刻みを省略する。
  function watch(x, y, r, t, large = false) {
    place(x, y, 0, r / 30);
    if (large) {
      dot(0, -41, 8, null, 7, ink);
      dot(0, -41, 8, null, 4, gold);
      p('M-5 -37 H5 L4 -28 H-4 Z', brass(-5, 0, 5, 0), 1.8);
      dot(0, 0, 32, '#ffba46', 3);
    }
    dot(0, 0, 30, brass(-25,-25,25,25), large ? 1 : 5, '#72281a');
    dot(0, 0, 23, grad(10,-16,-20,20, '#fff', '#fff8c2', '#f0a949'), 2.8, '#893d18');
    if (large) {
      dot(0, 0, 26, null, 1, '#fff7bb');
      dot(0, 0, 15, null, 0.8, '#da9c45');
      for (let i = 0; i < 12; i++) {
        place(0, 0, TAU * i / 12);
        if (i % 3) l('M0 -21 V-18', '#774122', 1.5);
        else p('M0 -22 L2 -19 L0 -14 L-2 -19 Z', '#632513');
        back();
      }
      place(0, 0, -Math.floor(t) * TAU / 60);
      l('M0 -19 V6', '#ee393a', 1);
      back();
    }
    l('M-11 -9 L0 0 L5 -15', '#392338', large ? 3 : 5);
    dot(0, 0, 3, '#d43132', 1.5, '#55253a');
    if (large) {
      p('M-19 -13 Q-8 -32 16 -16 Q-8 -17 -17 9 Q-24 -2 -19 -13Z', '#ffffff75');
      star(-21, -23, 6 + sin(t * 5) * 3);
    }
    back();
  }

  function eye(x, y, width, h, blink, t) {
    place(x, y, -0.06, width / 16, h / 17);
    if (blink > 0.85) {
      l('M-16 3 Q-1 10 15 2', gold, 4);
    } else {
      place(0, 3 * blink, 0, 1, 1 - blink);
      p('M-19 -15 Q-12 -13 -5 -16 C10 -21 19 -12 16 3 C13 20 -10 25 -15 6 Q-16 -9 -19 -15',
        grad(0,-14,2,17, '#e07816','#ffbf27','#ffeb6a','#fff5b2'), 4);
      p('M-14 -10 Q-1 -14 14 -5 Q12 -18 -14 -10', '#fff491');
      o(3, -1, 8, 14, '#311d30');
      o(4, -2, 6, 12, ink);
      dot(7, -8, 4.2, '#fff');
      dot(-5, 6, 2.4 + sin(t * 2) * 0.6, '#fffdea');
      back();
    }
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
  function catHead(t, hit = 0) {
    const blink = Math.max(hit, 0, 1 - Math.abs(t % 4.75 - 3.9) * 12);
    p('M-60 -1 L-64 -54 Q-62 -67 -53 -60 L-20 -38 Q2 -44 23 -37 L51 -62 Q59 -67 59 -55 L55 0 L60 8 L55 8 Q61 18 63 19 L53 20 C41 46 -27 55 -52 23 L-67 24 L-58 13 L-68 12 Z',
      grad(-34,-58,16,47,'#536b9c','#232f4f','#121932','#070c1e','#111c38'),5);
    p('M-58 -52 L-31 -31 Q-47 -25 -55 -13Z M50 -51 L49 -20 L32 -33 Z',
      grad(0,-50,0,-13,'#fcc092','#d7595c','#5e2949'));
    l('M-59 -22 L-61 -52 M-63 10 Q-57 4 -54 -8 M-57 22 L-48 21 Q-40 31 -28 34',blue,2.7);
    l('M56 -49 L53 -9 M53 -4 L56 5 M53 12 L57 17 L53 17 Q50 28 33 34',gold,2.6);
    p('M-55 -15 L-48 -21 L-49 -14 L-40 -15 Q-47 -11 -52 -1Z M45 -15 L52 -11 L49 -22 Z','#8090b5');
    // 頬と口元にタキシード模様。目線は伸ばした手へ。
    p('M-42 21 Q-25 24 -13 18 C-5 13 2 16 14 5 Q20 14 31 14 Q41 19 48 16 C45 49 -18 50 -42 21',
      grad(18,7,5,42,'#fff7cd','#fffdea','#b5c4d9'));
    p('M-47 20 Q-40 19 -35 15 L-37 21 L-28 22 L-34 25Z','#afc3da');
    eye(-14, -3, 17,18,blink,t);
    eye(34, -4, 13,16,blink,t);
    l('M-35 -23 Q-27 -26 -19 -24 M32 -25 Q37 -27 40 -25','#7c9cc8',2.8);
    p('M8 14 Q14 11 21 14 Q18 21 15 21 Q12 21 8 14','#713747',1.9);
    o(16, 14, 3, 1.1, '#ffae8b');
    l('M15 21 Q6 33 -3 23 M15 21 Q21 28 28 21', ink, 2.5);
    l('M-37 9 Q-50 4 -70 4 M-35 14 Q-53 13 -69 19 M47 8 L67 3 M45 13 L67 17','#ffecb9',1.8);
    topHat(t);
  }

  // 開いた手で竜頭をつかみ、もう片方の手で帽子を押さえる。
  const glove = () => grad(-20,-23,10,19,'#fff5c8','#fffdec','#cfdaea','#7e93af');
  function fist() {
    p('M-10 15 Q-30 3 -17 -11 Q-19 -20 -10 -20 Q-5 -26 3 -21 Q14 -24 15 -14 Q24 -12 18 -2 Q18 11 9 16 Z',
      glove(), 4);
    l('M-12 -9 Q-15 -3 -9 -1 Q-11 -10 5 -9 Q12 -8 8 -1 Q1 -3 -1 6 M-9 -18 L-9 -13 M2 -19 L2 -14 M13 -14 L12 -11','#665473',2);
    l('M-19 -1 Q-17 7 -10 9','#fcf6dc',2);
  }
  function cuff() {
    p('M-18 0 L18 0 L15 13 L-15 13Z',brass(-16,0,16,0),3.4);
    dot(5,7,3.5,ink);
    star(5,6,2,gold);
  }
  function flyingScarf(t) {
    place(196,198,0.059*sin(t*2.7));
    p('M5 -6 C-65 6 -54 -17 -114 -14 Q-157 -9 -179 -45 C-176 -24 -155 -17 -157 9 C-117 55 -78 11 -40 33 L4 23Z',
      rouge(-54,-30,-100,45),4);
    l('M-161 -15 C-139 16 -96 -13 -58 15 M-153 3 Q-126 23 -91 15',gold,2.3);
    back();
    place(196,202,0.053*sin(t*2.7+2));
    p('M9 9 C-38 -6 -41 -62 -111 -56 Q-161 -43 -189 -116 L-155 -95 L-154 -118 C-118 -71 -117 -102 -65 -85 C-26 -70 -44 -17 16 -11Z',
      rouge(-94,-103,-120,-32),4);
    p('M-184 -108 Q-167 -71 -133 -61 Q-157 -76 -153 -89Z','#b11235');
    p('M-151 -110 Q-119 -82 -108 -87 Q-76 -93 -54 -74 Q-81 -82 -107 -78 Q-138 -74 -151 -110','#fe8960');
    l('M-143 -87 Q-121 -67 -86 -72 Q-62 -74 -56 -63 M-148 -69 Q-125 -54 -91 -61 Q-53 -62 -28 -29',gold,1.7);
    l('M-164 -97 L-155 -91 L-152 -113 Q-135 -88 -112 -89 M-102 -89 Q-83 -90 -73 -85', '#ffdd8a',2);
    p('M-123 -69 L-113 -74 L-97 -68 L-106 -63Z',gold);
    back();
  }

  function hero(ctx,x,y,size,t=0) {
    c = ctx;
    place(x,y,0,-size/400,size/400);
    c.lineCap = c.lineJoin = 'round';
    c.translate(-200,-199+3*sin(t*2));
    // チェーンは空中でゆるい弧を描く。
    place(326,184,0.035*sin(t*2));
    const arc = 'M14 2 C93 162 -45 179 -100 83 Q-153 -3 -175 15';
    l(arc,ink,5);
    l(arc,gold,3.4);
    c.setLineDash([2.5,4.3]);
    l(arc,'#9c4f1c',2.1);
    c.setLineDash([]);
    back();
    // 尻尾とコートの燕尾。
    place(170,254,0.085*sin(t*2.2+2));
    const tail = 'M0 0 C-22 87 -165 76 -150 -5 Q-144 -41 -119 -26';
    l(tail,ink,24);
    l(tail,enamel(-156,-31,-89,72),17);
    l('M-19 34 Q-65 81 -124 58 M-142 39 Q-169 6 -150 -20',blue,2.3);
    p('M-159 -8 Q-153 -35 -125 -38 Q-114 -35 -110 -24 Q-113 -12 -124 -16 L-136 -12 L-136 -19 L-147 -8 L-145 -16Z',
      grad(-142,-34,-129,-10,white,'#a4bad6'),2.5);
    back();
    flyingScarf(t);
    p('M169 257 Q109 288 52 213 Q92 205 90 187 Q109 223 172 222 Z',rouge(119,200,94,260),4);
    p('M175 264 Q123 281 76 245 Q134 261 132 187 L188 232Z',enamel(110,209,163,269),4);
    l('M95 252 Q131 266 154 261 M112 244 Q146 229 142 213',gold,2);
    // 蹴り出した後脚、引きつけた前脚。
    place(9,-3,-0.036);
    p('M177 247 Q145 239 108 259 Q92 263 71 256 L70 288 C82 289 98 299 113 295 L167 288Z',
      enamel(117,248,133,296),4);
    p('M99 259 L91 295 L75 294 Q65 309 54 302 Q45 297 51 280 L48 251 Q49 235 60 239 Q76 242 78 258 Z',
      enamel(49,259,96,288),4.4);
    p('M87 256 L98 258 L91 295 L80 293Z',brass(84,257,87,297),2.4);
    l('M60 241 Q69 242 72 249 M52 254 Q58 282 54 294',blue,2.4);
    dot(85,284,4,brass(81,280,88,288),1.3);
    l('M57 241 Q69 237 75 253 M80 258 L96 261 M101 260 L117 257', '#ffce73',2.8);
    back();
    p('M182 270 L224 254 Q276 251 257 286 L208 334 L174 300 L202 286 Q150 294 146 264Z',
      enamel(186,250,230,312),4.5);
    p('M198 286 Q213 279 230 278 L199 292 L222 292 L208 299Z','#38496a');
    p('M205 335 L191 348 Q205 363 193 370 Q173 375 152 348 Q140 339 146 331 L175 298Z',
      enamel(147,322,200,350),4.3);
    p('M167 304 L177 294 L214 329 L203 341Z',brass(174,299,207,333),3);
    dot(185,320,6,brass(181,315,189,325),2);
    l('M169 314 L151 334 Q147 338 155 344 M158 347 Q176 364 192 365',blue,2.6);
    l('M211 323 Q247 294 253 285 M188 349 Q198 354 196 362', gold,2.8);
    // 肩から懐中時計を差し出す腕。
    p('M211 195 Q265 183 318 167 L328 200 Q255 244 218 237Z', enamel(266,168,275,218),4.4);
    l('M252 224 Q271 221 308 202','#536d93',3);
    place(322,181,1.15,1.19);
    cuff();
    back();
    place(345,183,0.15*sin(t*2.8));
    watch(0,64,36,t,true);
    back();
    place(339,174,-0.16);
    p('M-18 -13 Q-9 -31 -3 -32 Q6 -33 2 -25 L-3 -15 Q23 -28 30 -21 Q33 -13 14 -11 Q35 -12 34 -4 Q34 1 16 1 Q30 1 27 9 Q25 13 10 10 Q20 16 12 21 Q6 25 -5 16 L-19 14Z',
      glove(),4);
    l('M-4 -13 Q-8 -3 1 4 M11 -10 L5 -7 M6 0 H12 M2 7 L9 9','#7a6779',2.1);
    l('M3 -17 Q20 -24 25 -21 M17 -9 Q28 -10 30 -5','#fff',2.1);
    back();
    // 燕尾服の襟と留め具。
    p('M173 187 Q214 186 237 213 Q236 265 198 284 L175 264 L142 284 Q141 230 173 187',
      enamel(139,217,205,255),5);
    p('M199 208 L212 256 L233 214Z',grad(220,211,209,253,'#9aa6bc',white,'#c1c8d8'));
    p('M166 207 L195 202 L213 256 L171 235 L181 230Z',enamel(180,211,207,253),2.3);
    l('M165 206 L181 230 L171 235 L210 256 M224 246 L236 227',gold,2);
    for (const [x,y] of [[190,252],[180,259],[198,264]]) dot(x,y,3.2,brass(x-3,y-3,x+3,y+3),1);
    p('M169 177 Q208 182 245 202 Q249 215 230 222 Q211 235 169 212 L159 191Z',
      rouge(236,180,221,226),4);
    l('M172 198 Q190 219 226 214','#ff7742',3);
    p('M197 211 L211 204 L224 219 L216 236 L200 230 Z',brass(201,209,216,232),2.5);
    p('M201 214 L211 209 L219 219 L214 230 L203 227Z',grad(207,212,215,230,'#aeffdf','#00c9c7','#143e68'),2);
    star(206,215,3.4);

    place(227,139+1.4*sin(t*2.4),0.062+0.014*sin(t*2),1.32);
    catHead(t);
    back();
    p('M172 196 Q139 182 139 158 L156 117 L120 104 Q78 174 108 205 Q129 229 163 230 Q185 229 172 196',
      enamel(97,153,149,199),5);
    l('M110 140 Q92 185 111 202 M122 211 Q137 223 156 224',blue,3.7);
    l('M116 125 Q103 147 102 159 M111 202 L119 210',gold,2.7);
    l('M101 182 Q112 170 125 167 L112 179 L133 175','#425677',2.8);
    place(138,110,0.39,1.24);
    cuff();
    back();
    place(147,95,0.17,1.15);
    p('M-17 12 Q-19 1 -18 -13 Q-20 -24 -14 -25 Q-10 -26 -9 -21 Q-9 -29 -1 -29 L5 -21 Q10 -26 16 -22 Q22 -18 14 -14 L8 -13 L11 -4 Q23 -13 25 -5 Q26 1 15 7 L10 17 Z',
      glove(),3.7);
    l('M-9 -21 L-6 -8 M5 -21 Q-2 -20 2 -10 M11 -4 Q3 1 4 6 M-16 -3 Q-13 6 -6 8','#72637a',1.8);
    l('M-14 -22 L-16 -8 M-7 -22 Q-7 -27 -2 -26',white,2);
    back();
    back();
  }

  // 盤面上の怪盗。視線・帽子・手を表紙と共通にし、時計を胸元に戻す。
  function cat(t, bob, power, hit) {
    const tail='M82 168 Q37 201 20 159 Q10 136 26 134';
    place(76,164,0.15*sin(t*3.2));
    c.translate(-76,-164);
    l(tail,ink,21);
    l(tail,enamel(13,138,32,188),12);
    l('M13 149 Q22 198 66 183',blue,3.4);
    p('M9 157 Q6 120 32 125 Q44 134 29 142 L26 149 L21 144 L18 152 L14 148 Z',white,3);
    back();
    p('M85 151 Q64 164 72 183 Q58 193 78 195 L104 193 L105 176 L119 180 L121 193 H151 Q158 181 141 176 Q137 153 120 150Z',
      enamel(126,155,116,197),6);
    l('M70 191 H97 M125 190 H148 M130 163 L138 177 Q150 180 150 187',blue,3);
    place(power*7,bob);
    p('M82 122 Q75 145 50 164 L77 159 L68 177 L102 169 L133 175 L127 128Z',enamel(68,143,118,170),5);
    p('M95 137 L115 167 L131 137Z',white);
    place(116+power*6,141-power*12,0.16-0.31*power);
    p('M1 -9 L44 -21 L47 0 L8 15Z',enamel(19,-21,32,10),5);
    place(42,-13,1.43,0.74);
    cuff();
    back();
    place(53,-19,1.1,0.86);
    fist();
    back();
    back();
    place(87,132,0.09*sin(t*4)-0.15*power);
    p('M0 -6 Q-23 40 -75 -14 L-58 -15 L-81 -44 Q-64 -46 -36 -29 Q-25 -30 0 -20Z',rouge(-44,-36,-59,19),4);
    l('M-67 -36 Q-39 -28 -23 -18 M-60 -8 Q-39 9 -23 7',gold,3);
    back();
    p('M58 117 Q109 143 145 119 Q160 150 103 156 Q64 165 52 132Z',rouge(80,131,86,160),4);
    l('M75 143 Q106 159 140 138','#ff8b50',3.6);
    place(71,154,-0.48-0.38*power,0.83);
    fist();
    back();
    watch(115,157,15,t);
    place(105,95+bob,0.018*sin(t*3.1)+0.055*power,0.97);
    catHead(t,hit);
    back();
    back();
  }

  const metals = {
    king: ['#74243b','#e03e3f','#ff8661','#ffe489','#ff491f'],
    push: ['#1a346d','#2369af','#71c5ff','#92f4ff','#31adff'],
    gun: ['#6d322c','#d06538','#ffab61','#fff065','#ff5a17'],
    hook: ['#3e2158','#804299','#d698eb','#ffb4fa','#ff42ae'],
    swap: ['#0a4055','#0a958b','#78f1d7','#abfff7','#14eabc']
  };
  function metal(kind,x,y,xx,yy) {
    const [d,m,b] = metals[kind];
    return grad(x,y,xx,yy,b,m,d,'#171329');
  }
  function stud(x,y,r=5) {
    dot(x,y,r,brass(x-r,y-r,x+r,y+r),1.6);
  }
  function key(t) {
    place(26,81,-1.34);
    p('M-7 -2 H7 V53 H-7Z',brass(-7,0,7,0),4);
    place(0,0,0,0.32+0.68*Math.abs(Math.cos(t*0.91)),1);
    for (const x of [-14,14]) {
      dot(x,0,14,null,15,ink);
      dot(x,0,14,null,8,brass(x-14,-15,x+14,8));
    }
    back();
    back();
  }
  function boots(kind) {
    for (const x of [64,128]) {
      place(x,182,0,0.95);
      p('M-17 -35 H16 L17 -12 Q37 -7 34 11 H-23 Q-26 -4 -17 -12Z',enamel(13,-17,13,14),5);
      p('M-19 -27 H20 V-13 L-18 -10Z',brass(-19,0,19,0),3);
      p('M-18 -5 Q20 -18 29 2 H-20Z',metal(kind,0,-14,0,13));
      l('M-16 7 H29',blue,2.8);
      back();
    }
  }
  function torso(kind) {
    p('M60 103 Q27 125 39 152 L54 152 L55 165 H136 L140 151 H157 Q168 118 133 101Z',
      metal(kind,88,101,96,168),6);
    l('M57 123 L76 130 L69 149 M132 119 L120 125 L128 147',gold,4);
    p('M52 145 Q99 151 139 144 V160 Q96 169 52 160Z',enamel(50,145,140,160),4);
    l('M56 159 Q93 166 136 158','#a56c44',3);
    p('M84 143 H111 V164 H84 Z',brass(85,144,109,166),3);
    p('M97 147 L104 154 L97 161 L90 154Z',ink);
  }
  function visor(kind,t,hit) {
    const [,,bright,light,flame] = metals[kind];
    p('M45 76 C43 18 143 15 150 77 L143 106 Q111 131 51 108Z',
      metal(kind,73,35,93,135),6);
    p('M57 75 Q93 60 146 70 L145 89 Q145 117 107 116 Q54 118 57 75',
      grad(112,64,112,124,'#020613','#0d1122','#381a35'),5);
    l('M54 73 Q91 58 147 68',gold,6);
    l('M61 79 L64 94 M141 73 L141 78',blue,2.3);
    l('M74 106 Q106 122 134 105',bright,3.4);
    o(49,86,14,19,brass(43,72,49,108),4);
    dot(49,86,7,ink);
    l('M46 90 L52 82','#b6caeb',2.8);
    const blink = Math.max(hit,0,1-Math.abs(t%5.3-4.2)*13);
    for (const x of [89,125]) {
      place(x,89,(x===89 ? -1 : 1)*(kind==='swap' ? -0.16 : 0.19),1,1-0.83*blink);
      o(0,0,12,17,flame+'54');
      o(0,0,8,14,light,2,flame);
      o(-1,-2,3,8,white);
      back();
    }
    if (kind!=='swap') {
      p('M68 79 Q80 74 103 87 L109 86 L136 74 L134 67 L69 68Z',ink);
    }
  }
  function crown(t) {
    p('M53 55 Q44 6 92 18 Q148 11 142 53Z',rouge(81,17,108,54),5);
    p('M46 64 L30 16 L73 36 L93 5 L119 34 L160 12 L145 62 Q96 53 46 64Z',
      brass(45,47,131,20),6);
    p('M67 38 L81 47 L75 55 L55 54 L42 30Z M116 42 L146 27 L136 53 L113 49Z','#a34c21');
    p('M43 55 Q94 43 148 52 L149 65 Q118 57 45 68Z',brass(50,49,146,63),3.5);
    l('M49 57 Q79 51 126 53',glow,3);
    for (const [x,y] of [[30,15],[93,9],[161,13]]) stud(x,y,8);
    p('M94 15 L113 39 L94 55 L76 39Z',gold,3.4);
    p('M94 21 L107 39 L94 50 L81 39Z',rouge(96,23,96,49),2);
    star(90,33,4+1.8*sin(t*4));
    // 口ひげと白い毛皮の襟。
    p('M106 100 C81 91 76 117 56 99 Q60 132 103 116 Q139 131 151 97 C138 111 122 90 106 100Z',
      grad(92,99,92,121,'#fffde1','#ffeed1','#b66849'),4);
    stud(105,103,6);
  }
  function royalMantle() {
    p('M76 93 Q116 87 158 118 Q166 160 185 174 Q165 188 143 166 L127 139 L62 146 Q41 178 9 177 Q24 148 28 124Z',
      rouge(73,125,66,185),6);
    l('M30 137 Q25 162 16 172 M25 172 L39 154 M148 157 Q160 177 178 175',gold,3);
  }
  function capeClasp() {
    p('M45 106 Q30 107 31 122 Q29 133 47 136 Q52 146 69 144 Q89 155 109 144 Q128 147 138 137 Q157 137 158 121 Q155 108 138 109 Q93 126 45 106Z',
      grad(75,107,74,147,'#e6a26e',white,'#d4a37c'),4.4);
    for (const [x,y] of [[46,123],[58,135],[78,134],[125,134],[146,122]]) dot(x,y,3,ink);
    stud(101,139,15);
    dot(101,139,9,rouge(99,131,102,148),2);
    star(98,135,3);
  }
  function knight(t) {
    place(87,38,0.07*sin(t*3));
    p('M-14 4 Q-26 -18 -70 -5 C-65 -39 7 -56 17 6Z',metal('push',-12,-30,-15,10),5.5);
    l('M-60 -15 Q-48 -27 -23 -30 M-33 -21 Q-13 -21 -6 -14','#bde5ff',3);
    back();
    p('M35 74 C35 23 136 4 152 67 Q90 55 35 74Z',metal('push',85,26,91,83),5);
    l('M44 67 Q54 43 76 40 M127 46 L136 55','#97e0ff',4.2);
    p('M81 34 L97 24 L116 32 L114 71 L107 85 L97 72Z',brass(93,25,118,77),3);
    p('M86 109 L106 96 L126 108 L119 122 L95 122Z',brass(94,94,101,124),3);
    l('M100 108 L101 116 M111 108 V116',ink,3.3);
  }
  function plate() {
    p('M0 -46 L41 -30 Q48 12 0 43 Q-42 22 -42 -28Z',brass(-33,-33,28,29),6);
    p('M0 -34 L31 -22 Q34 7 0 31 Q-32 12 -31 -21Z',metal('push',-22,-27,23,20),3.5);
    p('M0 -34 L30 -21 Q34 7 0 30Z','#2d81d1');
    p('M0 -26 L6 -9 L23 -5 L6 2 L0 22 L-7 2 L-23 -5 L-7 -10Z',glow,2);
    p('M0 -14 L4 -5 L0 6 L-4 -5Z',gold);
  }
  function spear(power) {
    place(163,134,0.09+1.14*power);
    p('M-5 -70 H5 V47 H-5Z',brass(-5,0,5,0),4);
    p('M-4 -59 L-17 -72 L0 -123 L18 -73 L5 -59Z',grad(-7,-120,8,-64,white,'#88c5ea','#325080'),5);
    p('M0 -116 L1 -64 L-12 -74Z',white);
    p('M-13 -65 H13 L6 -53 H-6Z',brass(-12,0,12,0),3.3);
    stud(0,0,16);
    l('M-11 -5 L6 -7 M-10 4 L6 2',ink,2.8);
    back();
  }
  function gunCap() {
    p('M43 58 L53 25 Q89 13 130 24 L144 57Z',metal('gun',77,19,86,66),5);
    p('M59 50 L64 26 L80 23 L77 50Z',gold);
    p('M35 55 Q96 40 151 52 L155 68 Q97 57 30 72Z',brass(38,40,140,75),4);
    l('M42 58 Q89 48 144 55',glow,3);
    for (const x of [89,126]) {
      dot(x,87,18,null,9,ink);
      dot(x,87,18,null,5,brass(x-14,73,x+14,100));
    }
  }
  function cannon(power,t) {
    place(69-power*9,149,-0.15-0.21*power);
    o(-17,-1,24,29,brass(-25,-21,-16,29),5);
    p('M-7 -31 L82 -40 L92 40 L-5 31 Q-40 3 -7 -31Z',
      grad(0,-34,0,37,'#f18b45','#9a381e','#572636','#211b33','#863423'),5.3);
    p('M0 -22 L75 -28 L81 -15 L-4 -13Z','#ffbc5f');
    p('M16 -32 Q-3 0 16 31 L30 32 Q16 -3 32 -34Z',brass(7,-25,13,31),3);
    o(86,1,36,43,brass(62,-20,109,25),6);
    o(90,0,27,33,'#5b2131',4);
    o(94,-2,23,29,ink);
    dot(89,1,16+sin(t*4)+power*6,'#ff461c52');
    dot(89,1,7+power*9,'#ff7323');
    dot(88,1,4+power*5,glow);
    l('M61 -26 Q69 -39 87 -39 M93 -37 L99 -35',glow,3.5);
    l('M111 -17 Q123 0 110 18',gold,3.2);
    stud(61,0,4);
    back();
  }
  function hood(t) {
    place(49,42,0.14*sin(t*2));
    p('M0 -2 Q-27 -7 -39 15 Q-38 -15 -7 -30 Q21 -39 40 -16Z',metal('hook',-26,-26,-15,12),5);
    stud(-39,15,7);
    back();
    p('M27 68 Q31 8 90 17 Q134 21 157 72 L106 54 L41 74 L47 108 L30 117Z',metal('hook',59,15,83,83),5);
    l('M39 63 Q44 32 90 21','#edb7ee',3.4);
    l('M36 76 Q81 60 102 47 Q123 58 151 65',gold,4.2);
    p('M102 27 L119 44 L105 64 L87 46Z',brass(89,29,123,66),3.3);
    p('M103 34 L112 44 L104 56 L94 46Z','#720f67');
    star(101,42,4);
    p('M43 105 L103 103 L140 99 L136 120 L88 144 L65 134Z',metal('hook',88,114,90,144),4);
    l('M50 113 L87 123 L126 109','#bd80dc',3);
  }
  function grapnel(power,t) {
    place(30,138,0.07*sin(t*3));
    stud(0,1,15);
    back();
    for(let i=0;i<10;i++){
      const k=i/9, dx=31+117*k, dy=139+21*k+(30+sin(t*4)*2)*sin(k*Math.PI);
      o(dx,dy,11,7,null,8,ink,0.89-1.3*k);
      o(dx,dy,11,7,null,4,i%2?gold:'#b8c8e5',0.89-1.3*k);
    }
    place(152+power*18,156,0.085*sin(t*2.7)+0.76*power);
    stud(0,1,16);
    p('M-12 0 Q-13 -24 7 -39 Q36 -67 11 -87 L3 -69 L-15 -106 C44 -112 55 -62 27 -31 Q12 -16 14 -1Z',
      grad(-22,-103,16,0,white,'#9ebad9','#4176a5','#d8eafa','#4b5875'),6);
    l('M-5 -101 Q30 -101 34 -76 M35 -62 Q35 -47 16 -33',white,3.5);
    p('M-15 -8 H17 V6 H-15Z',brass(-14,0,16,0),3.8);
    back();
  }
  function jester(t) {
    p('M41 69 Q45 34 82 26 Q114 15 147 65 L111 59 L104 67 L82 60Z',metal('swap',71,24,84,70),5);
    for (const x of [1,-1]) {
      place(91,41,x*0.08*sin(3*t+x),x,1);
      p('M0 7 C9 -48 61 -35 78 3 Q51 -16 32 17Z',metal('swap',49,-27,33,14),5);
      l('M14 -4 Q35 -28 60 -11', '#a5ffe1',3);
      stud(78,4,10);
      back();
    }
    p('M85 48 L102 20 L123 47 L106 76Z',brass(88,20,113,72),3.7);
    p('M94 47 L103 30 L115 47 L106 65Z','#00848d');
    star(104,45,7);
    p('M40 113 L85 119 L104 106 L124 116 L143 107 L130 142 L111 134 L90 151 L70 128 L49 135Z',
      metal('swap',68,111,86,145),4);
    stud(90,151,7);
    stud(49,135,6);
  }
  function mirror(power,t) {
    place(159+power*8,130,-0.02+0.07*sin(t*2.9)+0.34*power);
    p('M-6 -2 H6 L5 45 H-5Z',brass(-6,0,6,0),4);
    o(0,-27,32,45,brass(-27,-65,26,4),5);
    o(0,-27,24,35,grad(-14,-56,14,1,'#21b7cd','#dcfff2','#73ecff','#1482b0','#113359'),3.6);
    p('M-17 -42 L-5 -59 L4 -59 L-21 -21Z M-17 -9 L18 -46 L20 -35 L-11 -3Z','#ffffffb5');
    star(6,-24,8+sin(3*t)*3);
    stud(0,26,14);
    back();
    place(32,124+4*sin(t*3));
    p('M-23 1 L0 -35 L23 1 L0 33Z',grad(0,-26,16,25,'#effff7','#48ecd8','#1383b8','#0c3453'),5);
    p('M0 -28 L-6 -2 L-18 0Z',white);
    p('M-6 -2 L18 0 L0 27Z','#2c758c');
    star(3,-3,8);
    back();
  }

  function guard(kind,t,bob,power,hit) {
    if (!Object.hasOwn(metals,kind)) return;
    const king = kind==='king';
    if (king) royalMantle();
    boots(kind);
    place(0,bob);
    key(t);
    torso(kind);
    if (king) capeClasp();
    place(power*3,bob*0.55);
    visor(kind,t,hit);
    switch(kind) {
      case 'king': crown(t); break;
      case 'push': knight(t); break;
      case 'gun': gunCap(); break;
      case 'hook': hood(t); break;
      case 'swap': jester(t); break;
    }
    back();
    if (king) {
      for(const x of [44,153]) {
        stud(x,144,17);
        l(x===44 ? 'M35 139 L44 140 M33 146 L44 147':'M154 140 L165 139 M154 147 L165 146',ink,2.8);
      }
    } else if (kind==='push') {
      place(53,140,-0.07+0.21*power);
      plate();
      back();
      spear(power);
    } else if (kind==='gun') cannon(power,t);
    else if (kind==='hook') grapnel(power,t);
    else if (kind==='swap') mirror(power,t);
    back();
  }

  function draw(ctx,kind,x,y,size,t=0,opt={}) {
    c = ctx;
    const power = opt.power || 0, hit = opt.hit || 0;
    if (opt.idle === false) t = 0;
    const bob = 2.4*sin(3*t);
    place(x,y,0,(opt.face === -1 ? -1 : 1)*size/200,size/200);
    c.lineCap = c.lineJoin = 'round';
    c.translate(0,90);
    c.rotate(0.068*power-0.13*hit);
    c.scale(1+0.055*hit+power*0.024,1-0.11*hit-power*0.048);
    c.translate(-100,-190);
    if (kind === 'cat') cat(t,bob,power,hit);
    else guard(kind,t,bob,power,hit);
    back();
  }
  window.Actors = { hero, draw };
})();
