// 星見台とその主。足を原点に、帽子、結い髪、裾、杖を別々の支点で動かす。
(() => {
  'use strict';
  const { PI, sin, cos } = Math;
  const tau = PI * 2, ink = '#0a0d29', gold = '#f6ce81', rim = '#feffe4';
  let c, terrace;
  const paths = new Map();
  function path(d, fill, stroke, w = .7) {
    let p = paths.get(d);
    if (!p) {
      p = new Path2D(d);
      if (d[0] === 'M' && paths.size < 260) paths.set(d, p);
    }
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(p); }
  }
  function line(d,col,w) { path(d, null, col, w); }
  function oval(x, y, rx, ry, col, a = 0, w = 0) {
    c.beginPath(); c.ellipse(x,y,rx,ry,a,0,tau);
    if (w) { c.strokeStyle=col; c.lineWidth=w; c.stroke(); }
    else { c.fillStyle=col; c.fill(); }
  }
  function joint(x,y,a=0) { c.save(); c.translate(x,y); c.rotate(a); }
  function grad(x0,y0,x1,y1,...stops) {
    const g = c.createLinearGradient(x0,y0,x1,y1);
    stops.forEach((col,i) => g.addColorStop(i/(stops.length-1),col));
    return g;
  }
  function glow(x,y,r,col,opacity) {
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= opacity;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col); g.addColorStop(.32,col+'69'); g.addColorStop(1,col+'00');
    c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2); c.restore();
  }
  function star(x,y,r,col,angle=0,sx=.7) {
    joint(x,y,angle); c.scale(r*sx,r);
    path('M0 -1 Q.11 -.08 1 0 Q.11 .08 0 1 Q-.11 .08 -1 0 Q-.11 -.08 0 -1',col);
    c.restore();
  }
  function gem(x,y,h,col,rot=0) {
    joint(x,y,rot); c.scale(h,h);
    path('M0 -1 L.55 0 0 1 -.55 0Z',col);
    path('M0 -1 L-.55 0 0 .2Z','#faffffc0');
    path('M.55 0 L0 .2 0 1Z','#09114372');
    c.restore();
  }
  function metal() { return grad(-12,0,16,0,'#826047','#f8de8e','#b37945','#fff6bb'); }

  function boots() {
    path('M-13 -45 L2 -43 -10 -31 -18 -10 -18 -7 -11 -4 Q-6 -4 -7 -1 L-16 0 -25 -1 -29 -4 -26 -10 -24 -10 -19 -31Z',grad(-21,-30,-8,-24,'#151328','#41304d','#141636'),ink);
    line('M-10 -32 L-18 -10 -18 -7 -11 -4 -9 -4 M-25 -2 L-17 -1 -9 -2 M-23 -9 L-18 -8','#c28c63',.85);
    line('M-21 -14 L-16 -13 M-20 -19 L-14 -18 M-18 -24 L-13 -23','#906345',1.2);
    path('M5 -43 L18 -47 18 -34 Q20 -28 18 -19 L18 -10 23 -6 Q31 -6 31 -2 L29 0 19 0 14 -1 14 0 9 0 9 -3 10 -8 7 -26 8 -32Z',grad(8,-10,21,-12,'#0a0a24','#32203a','#64425b','#10122e'),ink);
    path('M9 -27 Q13 -28 16 -32 L15 -27 13 -12 13 -7 17 -5 12 -6Z','#4d3e58');
    path('M19 -5 L24 -5 Q30 -5 30 -2 L23 -2Z','#c2826c');
    line('M18 -35 Q20 -27 18 -19 L18 -10 23 -6 Q31 -6 31 -2','#c5e3fa',1);
    line('M9 -3 L14 -3 20 -1 29 -1 M10 -9 L17 -8 M10 -13 L17 -11','#e8ad69',.8);
    line('M16 -25 L13 -22 16 -20 13 -18 16 -16 M13 -25 L16 -22 13 -20 16 -18 13 -16','#b78768',.55);
    gem(12,-10,2,gold);
  }
  function coat(t) {
    const wind=.034*sin(t*2)+.017*sin(t*4);
    // 流れる後ろ身頃と内側のプリーツ
    joint(-5,-72,wind); c.translate(5,72);
    path('M-14 -85 C-38 -42 -64 -69 -91 -35 Q-81 -43 -62 -40 Q-71 -35 -87 -19 C-52 -39 -53 -8 -8 -29 L9 -57Z',grad(-55,-24,-34,-62,'#172354','#0a0f32','#332b63'),ink);
    line('M-11 -72 C-44 -39 -65 -58 -86 -37 M-74 -26 C-53 -36 -43 -13 -9 -30','#b69573',1.25);
    path('M-72 -27 C-47 -29 -47 -17 -11 -32 Q-31 -10 -72 -27','#463a6e');
    path('M-62 -30 Q-46 -56 -10 -64 L17 -62 C13 -46 29 -36 29 -32 Q27 -32 26 -30 Q25 -28 24 -30 Q21 -24 19 -28 Q17 -24 15 -27 Q12 -22 9 -25 Q8 -22 4 -24 Q1 -20 -2 -24 Q-6 -20 -8 -23 Q-12 -20 -16 -24 Q-19 -22 -23 -26 Q-26 -23 -29 -26 Q-34 -25 -36 -29 Q-38 -26 -42 -30 L-50 -29Z',grad(-9,-39,-10,-23,'#4a426c','#9388ab','#dad3da'),ink);
    line('M-23 -33 L-31 -26 M-29 -33 L-39 -29 M-13 -33 L-18 -24 M-8 -30 L-12 -23 M-2 -30 L-3 -24 M6 -31 L7 -24 M12 -30 L15 -26 M17 -32 L21 -28','#65577a',1.6);
    path('M-11 -71 C-32 -41 -64 -57 -81 -24 Q-59 -39 -39 -33 C-21 -29 -13 -23 6 -29 Q17 -29 30 -37 Q16 -56 12 -75Z',grad(-27,-56,-20,-22,'#29396a','#141731','#21275a','#14122f'),ink);
    path('M-75 -29 C-52 -54 -33 -37 -14 -62 Q-22 -49 -31 -43 L-20 -45 Q-36 -33 -55 -35Z','#2d4277');
    path('M-47 -34 Q-23 -36 -6 -56 Q-12 -40 -21 -30Z M2 -61 Q-5 -34 -4 -29 L6 -30Z M11 -59 L11 -32 19 -34Z','#0c1031');
    path('M-23 -32 L-5 -55 -14 -29Z M-11 -29 L0 -58 -5 -29Z M6 -57 L10 -32 13 -33Z M14 -59 L23 -36 28 -37Z','#3d4a82');
    line('M-76 -28 Q-59 -40 -39 -34 C-21 -30 -13 -24 6 -30 Q17 -30 29 -37',grad(-62,0,30,0,'#867679','#ffcd80','#ac8277','#ffe39e'),1.15);
    line('M-63 -35 Q-47 -41 -29 -37 C-16 -33 -2 -30 14 -35 L26 -40','#ebb378',.5);
    star(-34,-36,3,gold); star(-18,-33,2,gold); star(-6,-31,3,gold); star(6,-34,3,gold); star(18,-37,2,gold);
    path('M5 -64 Q11 -58 17 -44 L14 -34 4 -41 0 -55Z',grad(2,-58,15,-39,'#138a9d','#104066','#0e8393'),gold);
    star(12,-45,5,'#f4dbab',-.38);
    line('M27 -41 L30 -37 27 -35','#beeeff',1);
    c.restore();
    // コルセットと腰の小さな星図帳
    path('M-10 -99 L7 -104 Q16 -97 17 -90 Q19 -87 15 -83 L12 -70 15 -59 -13 -59 -10 -72 -19 -94Z',grad(0,-89,22,-80,'#141333','#313460','#497091'),ink);
    path('M9 -96 Q17 -91 16 -87 L11 -76 7 -83 3 -94Z','#f4f3df');
    path('M4 -94 L10 -79 6 -82 5 -78 3 -87Z','#ae7b7a');
    line('M2 -92 L9 -78 14 -86 M7 -75 L7 -65 M10 -75 L9 -65 M14 -79 L12 -70 14 -61','#fcd68d',.8);
    path('M-13 -71 Q-3 -64 14 -70 L14 -64 Q-1 -58 -14 -66Z','#422738','#c38759');
    gem(9,-66,3,gold); gem(9,-66,1.8,'#47b7cf');
    joint(-15,-63,-.32+.04*sin(3*t));
    path('M-9 -2 L8 -2 9 15 -9 15Z','#452b43','#c78c64');
    path('M-8 0 L7 0 7 12 -7 12Z','#6e3942','#a46e54');
    path('M-7 -2 L9 -2 8 6 0 9 -8 6Z','#9e5b48','#391d31');
    line('M-8 5 L0 8 8 5 M-8 13 L9 13',gold,.6);
    gem(0,6,3,gold); c.restore();
    path('M-13 -71 C-24 -48 -37 -55 -47 -37 Q-31 -50 -19 -48 C-28 -42 -40 -36 -46 -18 C-27 -37 -7 -32 -10 -67','#238797','#072039');
    line('M-39 -26 C-28 -36 -10 -36 -12 -65','#ffc17b',.9); star(-22,-39,3,rim);
  }

  function scarf(t,cast) {
    // 両端のうねりをずらし、先端ほど大きくはためかせる
    const wind=sin(t*2.7)+.35*sin(t*4.7), a=6*wind+7*cast,b=7*cos(t*2.7)+5*cast;
    joint(-4,-98,.03*wind+.09*cast);
    path(` M0 0 C-32 -11 -41 ${25+a} -81 ${14+b} Q-114 ${5+b} -145 ${22-a} Q-126 ${18-a} -104 ${25+b} C-54 ${46+b} -34 2 2 6Z`,grad(-30,0,-110,40,'#43e2d6','#137986','#094273','#229aa9'),ink);
    line(` M-40 12 Q-63 ${29+b} -94 ${23+b} Q-113 ${15+b} -136 ${21-a}`,'#f4bf71',.8);
    path(` M-2 -5 C-40 -25 -59 ${13+a} -91 ${-1+a} C-119 ${-15+a} -139 ${-10-b} -172 ${3-b} C-143 ${-3-b} -144 ${14-b} -115 ${13+a} L-129 ${5+a} C-76 ${13+a} -71 ${24+a} -40 7 Q-20 -5 -7 4Z`,grad(-86,-15,-90,18,'#8fffea','#24ced4','#118ea7','#0a416c'),ink);
    path(` M-171 ${3-b} C-139 ${-10-b} -119 ${-15+a} -91 ${-1+a} Q-76 ${6+a} -58 ${0+a} Q-73 ${13+a} -104 ${-1+a} Q-121 ${-9+a} -171 ${3-b}`,'#5de2de');
    line(` M-1 -5 C-40 -25 -59 ${13+a} -91 ${-1+a} C-119 ${-15+a} -139 ${-10-b} -172 ${3-b}`,'#bcffef',1.1);
    line(` M-121 ${5+a} C-82 ${11+a} -73 ${21+a} -41 6 Q-19 -6 -7 3`,'#f4cf88',.95);
    star(-101,2+a,4,rim,.3); star(-83,7+a,1.8,gold); star(-116,-2+a,2,gold);
    c.restore();
  }

  function hair(t) {
    joint(-7,-116,.053*sin(2.2*t)+.018*sin(4.7*t)); c.translate(7,116);
    path('M2 -137 C-30 -148 -14 -106 -45 -103 Q-75 -101 -79 -81 Q-69 -90 -57 -88 C-76 -79 -86 -57 -108 -64 Q-86 -52 -69 -64 C-38 -83 -18 -60 -2 -94 Q-3 -81 -19 -72 Q5 -77 9 -111Z',grad(-56,-107,-43,-67,'#728dc4','#d9e9ff','#787fb4','#324477'),ink);
    path('M-19 -119 C-22 -85 -58 -112 -77 -84 Q-69 -98 -45 -96 C-27 -95 -14 -102 -19 -119 M-14 -108 C-20 -80 -57 -93 -73 -73 Q-61 -90 -31 -93 Q-22 -93 -14 -108 M-4 -103 C-22 -76 -44 -76 -59 -69 Q-34 -68 -18 -78Z','#f5fafc');
    path('M-70 -62 C-28 -85 -19 -57 -6 -95 Q-20 -74 -35 -76Z M-80 -64 Q-53 -91 -24 -85 Q-56 -83 -80 -64','#6b7fb5');
    line('M-25 -105 C-44 -92 -64 -108 -83 -80 M-10 -97 C-44 -90 -86 -40 -111 -72 M0 -93 C-6 -66 -48 -60 -53 -72','#ccdfff',.82);
    line('M-55 -96 Q-41 -97 -33 -97 M-22 -95 L-34 -89 M-57 -78 L-69 -72','#fff',1.2);
    c.restore();
  }

  function face(t,look,hurt) {
    const blinks=(t+1.2)%5.3, blink=hurt>.38 || blinks<.11 || (blinks>1.2 && blinks<1.3);
    path('M-1 -116 L-5 -99 7 -97 9 -108Z','#dc9284',ink);
    joint(1,-113,look); c.translate(-1,113);
    path('M-14 -126 Q-6 -146 12 -136 Q19 -131 17 -121 L20 -116 17.9 -115.6 Q17 -114 18 -113 L17 -111 Q18 -107 14 -106 Q6 -105 0 -109 L-7 -119Z',grad(2,-121,17,-114,'#b77c84','#ffbe9d','#fff0ca'),'#372538',.7);
    path('M-5 -123 L17 -126 16 -121 13 -122 9 -117 7 -120 1 -114 0 -107Z','#ba757d88');
    line('M17 -121 L20 -116 18 -115 M16.9 -110.8 Q17 -107 14 -106',rim,1);
    line('M15 -112 L17.5 -112.7','#a0464b',.65);
    oval(7.2,-114,3.4,1.4,'#ee816d73',-.18);
    line('M8.2 -123.2 Q11 -124.3 14 -123.3','#925b5d',.8);
    if (!blink) {
      path('M8 -119 Q12 -123 15.4 -120 L14.8 -116 Q12 -115 10 -116Z','#fff3d9');
      oval(13.2,-118.3,1.93,2.96,'#252037');
      oval(13.2,-117.5,1.48,1.9,'#2296a0'); oval(13.5,-118.8,1.12,1.65,'#171232');
      oval(12.6,-119.7,.66,.83,'white'); oval(13.7,-116.5,.6,.42,'#c2fff7');
      path('M6.6 -121 L9 -120.8 Q12 -123.3 15.6 -120 Q12 -121 9.1 -118 L7.7 -119.9 6.6 -119.5 8 -120Z','#341932');
    } else line('M8 -118 Q11 -116 15 -118','#502640',1);
    path('M-14 -136 L17 -135 Q16 -127 23 -123 Q18 -123 15 -127 Q16 -119 20 -118 Q15 -118 13 -124 Q11 -121 7 -120 Q9 -123 7 -126 Q6 -117 -3 -113 Q-4 -103 -12 -100 L-15 -104 Q-15 -97 -23 -96 L-19 -119Z',grad(-5,-132,7,-106,'#56588c','#94a0cc','#ddf3ff','#9eaed9'),'#474067',.65);
    path('M15 -132 Q16 -127 23 -123 Q18 -123 15 -127 Q16 -119 20 -118 Q15 -118 13 -124 L11 -128 9 -121 8 -126 4 -119 6 -131Z','#fff5db');
    path('M1 -114 Q-7 -121 -8 -115 Q-6 -109 0 -110Z','#ffbd9e','#77576a');
    path('M-11 -126 Q-15 -110 -32 -103 Q-9 -106 -6 -121 M1 -126 Q-1 -119 -6 -117 L-9 -120Z','#d9f2ff');
    line('M-2 -119 L-6 -122 M-13 -117 L-10 -120 M3 -123 L1 -119 M-20 -106 L-13 -110','#fff',1);
    joint(3,-125,.06*cos(t*3.5));
    path('M0 -3 C7 6 -1 12 2 24 Q4 30 10 33 C1 34 -4 26 -3 19 Q-4 12 -9 11 Q1 11 0 -3',grad(1,0,0,31,'#b7bee2','#fbfff4','#83a1d6'),'#4d4c86',.52);
    line('M4 2 Q1 6 2 15 M1 18 Q1 29 8 32','#fffaea',1);
    c.restore();
    joint(-4,-111,.18+.18*sin(3.7*t));
    oval(0,0,1.5,1.5,gold); line('M0 1V8',gold,.65);
    gem(0,7,3.6,gold); gem(0,7,2.5,'#13d1de'); c.restore();
    hat(t);
    c.restore();
  }

  function hat(t) {
    // つば裏に星図。尖った帽子の曲線を金糸で縁取る
    path('M-58 -120 C-30 -111 30 -123 55 -145 Q64 -153 39 -148 L-47 -131Z',grad(-7,-120,-14,-136,'#332553','#110e2a','#34416a'),ink,1.5);
    line('M-53 -120 Q-12 -113 31 -135 Q49 -142 52 -147','#a97b75',.65);
    line('M-43 -121 Q-9 -119 29 -137','#e4ac77',.6);
    star(26,-132,2.3,gold); star(39,-138,1.6,gold);
    path('M-58 -120 C-61 -128 -44 -136 -21 -141 Q6 -149 42 -149 Q53 -149 56 -151 Q59 -150 55 -147 C40 -133 -17 -120 -58 -120Z',grad(-10,-147,-6,-122,'#49749b','#232855','#131a43'),ink);
    path('M-27 -131 C-30 -141 -26 -145 -22 -150 L-27 -149 Q-21 -151 -20 -157 Q-25 -163 -32 -161 L-49 -153 -47 -157 Q-55 -151 -59 -140 Q-60 -166 -35 -178 L-22 -182 Q-10 -186 -3 -173 L0 -168 Q6 -162 9 -155 L11 -157 12 -151 Q18 -145 19 -142 C5 -132 -11 -130 -27 -131Z',grad(-42,-136,7,-165,'#101c4f','#1b1f4c','#272e68','#38518a'),ink,1);
    path('M-58 -146 Q-52 -177 -22 -180 Q-2 -183 2 -161 L-1 -167 -7 -169 -6 -174 Q-16 -180 -25 -174 L-27 -168 Q-45 -168 -58 -146Z','#404e86');
    path('M-56 -146 L-47 -162 Q-38 -172 -27 -170 L-26 -166 -23 -164 -28 -164 Q-13 -162 -10 -156 L-20 -155 Q-11 -151 -4 -151 Q-21 -149 -25 -140 L-25 -151 -20 -157 Q-25 -163 -32 -161 L-49 -153 -47 -157Z','#0c133a');
    path('M-16 -181 Q-4 -179 1 -161 L-1 -166 7 -158 11 -152 -3 -155 Q-14 -160 -14 -170 Q-11 -167 -8 -167Z','#50649c');
    path('M-27 -142 Q-1 -142 11 -155 L19 -143 Q6 -132 -27 -131Z',grad(-29,-137,13,-148,'#0c505f','#137f92','#51e6d3','#0c566a'),ink,1);
    line('M-27 -142 Q-1 -142 11 -155 M-27 -132 Q2 -133 18 -143',metal(),1.2);
    line('M-59 -142 Q-58 -166 -35 -178 L-22 -182 Q-10 -186 -3 -173 L0 -168 Q6 -162 9 -155 L11 -157 12 -151 16 -147','#8aeef7',1.25);
    line('M-55 -151 Q-40 -173 -31 -172 M-27 -175 Q-12 -176 -10 -161 Q-5 -158 -2 -149 M-12 -149 Q-14 -156 -5 -161 L-7 -168','#efbf7c',.62);
    star(-10,-161,4,gold); star(-19,-175,2,rim); star(-7,-168,1.7,rim); star(-38,-169,1.8,gold);
    line('M-58 -120 C-27 -119 44 -135 56 -149',grad(-47,-117,39,-146,'#e6ba8a','#856477','#f9cf74','#fffade'),1.65);
    line('M15 -146 Q40 -147 56 -151 L55 -148','#c4ffff',1.25);
    line('M-58 -120 Q-56 -131 -30 -136 M-33 -125 Q-2 -129 19 -136','#69c9e3',.7);
    // 指南星のブローチと月の飾り
    line('M-6 -140 Q-24 -121 -43 -132 Q-38 -142 -26 -142 M-7 -139 Q-13 -123 -34 -123','#dfb173',.62);
    star(-34,-123,3,gold); star(-24,-124,1.6,gold);
    path('M-6 -149 A9 9 0 1 0 1 -136 A7.6 7.6 0 0 1 -6 -149',metal(),'#74484d');
    gem(-3,-142,6,rim,.3); gem(-3,-142,4,'#20cecd',.3);
    glow(-3,-142,9,'#19ffff',.34);
    joint(-58,-141,.32+.13*sin(2.6*t));
    line('M0 0 Q-2 5 0 9',gold,.6); oval(0,0,1.5,1.5,gold);
    star(0,12,5,gold); gem(0,12,2,rim); c.restore();
    joint(-47,-120,.44+.17*cos(2*t));
    line('M0 0 Q-1 9 0 21',gold,.66);
    oval(0,0,1.6,1.6,gold); oval(0,12,1,1,gold);
    gem(0,21,5,gold); gem(0,21,3.7,'#26c9e1'); c.restore();
  }

  function sleeve(x,y) {
    joint(1,-93,Math.atan2(y+93,x-1));
    c.scale(Math.hypot(y+93,x-1)/49,1);
    path('M-6 -3 C0 -12 13 -8 20 -4 L35 -10 44 5 Q34 8 23 13 Q12 14 1 9Z',grad(26,-7,26,12,'#45608b','#243668','#0c1037'),ink);
    path('M9 9 L27 2 15 3 32 -6 35 5 24 11Z','#111638');
    path('M29 -7 L40 -10 43 -8 42 -6 Q45 -5 44 -2 L45 0 Q48 4 43 5 L35 7Z',grad(33,-9,40,5,'#f8f7e5','#9399bb','#d8dbf0'),ink);
    line('M34 -7 L42 -6 M36 -4 L42 -2 M38 2 L43 2','#7d7397');
    path('M27 -7 L34 -10 Q31 -4 40 8 L32 9 L25 13 Q29 5 27 -7Z',grad(30,-6,35,9,'#11859a','#104469'),gold);
    star(31,1,3,gold);
    line('M-2 -7 Q8 -9 20 -4 L34 -10 40 -10','#d8fbfa',1.1);
    line('M2 7 L10 9 22 11 27 9 M4 10 L17 10','#ac8060',.7);
    path('M40 -5 L47 -6 51 -4 52 2 46 3 43 4Z','#582f40',ink);
    path('M44 -4 Q46 -9 49 -7 L53 -4 51 -3 47 -4Z','#ffdbab','#864b51');
    c.restore();
    // 肩を覆う短いケープと襟
    path('M-8 -104 L9 -101 Q19 -98 17 -87 L-8 -80 -29 -82 Q-16 -92 -8 -104Z',grad(-8,-102,-2,-82,'#357b93','#2c3e74','#172045'),ink);
    line('M-29 -82 L-8 -80 17 -87 M-24 -85 L-9 -83 17 -90',metal(),.96);
    path('M-18 -106 Q-2 -101 13 -104 L15 -98 11 -94 Q-6 -93 -18 -100 Q-22 -105 -18 -106Z',grad(0,-106,0,-93,'#70ffff','#12809a','#0e3053'),ink);
    line('M-16 -103 Q-6 -98 11 -99','#59d6d5',1);
    gem(10,-96,4,gold); gem(10,-96,2.6,'#59ffe4');
    star(-3,-89,4,gold); star(-12,-87,2,gold);
  }

  function wand(t,x,y,gx,gy,col,cast) {
    // 杖頭を発射点とし、手の動きに合わせて軸を傾ける
    const len=Math.hypot(gx-x,gy-y);
    joint(x,y,Math.atan2(gy-y,gx-x)+PI/2);
    c.save(); c.scale(1,len/56);
    path('M-1 -52 L-2.4 -26 -1.7 -20 -1.25 17 0 23 1.7 17 1.9 -20 2.7 -26 1 -52Z',grad(-2,0,2,0,'#16214b','#622e42','#e69c58','#fff8ba'),ink,.85);
    line('M1.7 -23 L2.2 -31 M-2 -32 L2 -34 M-2 -37 L2 -35 M-2 -30 L2 -28 M-2 14 L2 14',gold,.85);
    gem(0,18,5,gold); gem(0,18,3,col);
    c.restore();
    path('M-1 -6 Q3 -6 4 -4 L3 -2 Q5 0 3 1 Q4 4 1.5 4 L-2 3 -3 1 -2 -1 -4 -3Z','#ffcca5','#663c4e');
    line('M-.8 -2.7 L3 -2 M-.5 .5 L3 1','#b47568');
    path('M-3 -4 L0 -4 -1 2 2 4 -4 5 -6 0Z','#51344c',ink,.6);
    line('M-4 -3 L-5 1 -3 5',gold,.9);
    c.translate(0,-len);
    const brass=metal();
    path('M-2 22 Q-2 14 -10 10 Q-20 2 -9 -15 Q-16 2 -5 7 L0 13 Q10 10 10 -3 Q13 3 7 10 L2 18 0 26Z',brass,ink,.75);
    path('M-6 20 L-4 16 -8 10 -2 14 0 9 2 14 9 10 4 17 6 20 1 18 0 24 -2 18Z',brass,'#5b3749',.64);
    oval(0,0,14,14,brass,0,.78); oval(0,0,11,11,'#fffad3c0',0,.55);
    gem(0,15,4,gold); gem(0,15,2.2,col);
    gem(0,-14,4,rim); gem(14,0,3,gold);
    line('M-13 6 Q-17 -2 -9 -15 M2 20 L5 17','#fffbe0',1);
    c.rotate(.7+.3*sin(t*2));
    glow(0,0,38+cast*32,col,.52+.1*sin(t*3));
    glow(0,0,19,col,.46);
    gem(0,0,10,rim); gem(0,0,8.8,col);
    star(-1,-1,5+sin(t*3),rim); star(0,0,20+cast*24,'#fffde070',0,.98);
    c.restore();
  }
  function familiar(t,hurt,cast,color) {
    joint(-105,0);
    const dark='#0a0922', twitch=cos(t*2), wave=sin(t*1.7)-cast;
    oval(-2,1,20,3,'#070a22a6');
    line(` M-7 -4 C-25 0 -38 -7 -36 ${-15+wave*6} Q-34 ${-24+wave*6} -43 ${-24+twitch*4}`,dark,4.5);
    line(` M-10 -7 C-23 -2 -34 -7 -34 ${-15+wave*6} Q-32 ${-24+wave*6} -43 ${-26+twitch*4}`,'#7ca0d4',.92);
    path('M-12 -1 Q-17 -10 -9 -17 L-4 -26 8 -25 9 -4 Q15 -4 12 0 L-7 0Z',grad(-9,-20,10,-12,'#162350',dark,'#262642'),ink);
    path('M-9 -15 Q-14 -7 -8 -5 L-2 -6 Q-11 -3 -10 -2 Q-17 -6 -9 -15','#25336a');
    line('M8 -25 L9 -4 Q12 -4 13 -2 M5 -11 L5 -3 7 -2','#73cee7',.9);
    joint(2,-24,-.17+.05*wave+.25*hurt-.12*cast);
    path('M-9 -1 L-9 -7 -11 -15 -5 -11 Q0 -12 5 -10 L10 -14 9 -6 12 -1 10 -1 11 1 Q5 5 -4 4 L-11 1 -8 1 -11 -1Z',grad(4,-12,-1,4,'#212d5b',dark),ink);
    line('M-10 -14 L-5 -10 Q0 -12 5 -10 L10 -14 9 -6 12 -1 M11 1 L7 3','#a3def7',1);
    path('M-9 -13 L-6 -10 -8 -8Z M9 -13 L8 -8 6 -9Z','#c98081');
    if ((t+.2)%4>.16 && hurt<.7) {
      oval(1,-4,1.7,2.3,'#ffde82'); oval(8,-4,1,2,'#ffde82');
      oval(1.6,-4,.6,1.7,dark); oval(8.3,-4,.46,1.3,dark);
    } else line('M-1 -3 L3 -3 M7 -3 L9 -3',gold);
    star(-3,-8,1.9,gold);
    line('M-2 -1 L-12 -2 M-3 0 L-13 1 M8 0 L14 1','#95b0df',.54);
    line('M-6 3 Q1 6 7 4','#db5263',2.2); gem(4,6,2.9,gold);
    if(cast) {
      glow(4,6,19,color,cast*.78);
      star(4,6,6*cast,rim);
    }
    c.restore(); c.restore();
  }

  function draw(ctx,t,pose) {
    c=ctx;
    const title=pose.mode==='title'||pose.mode==='end';
    const {cast=0,hurt=0,color='#78efff',angle=0}=pose;
    const look=title?-.235:Math.max(-.26,Math.min(.25,angle*.28));
    const wind=Math.sin(2.3*t), s=title?1.78:1;
    joint(title?275:215,title?690:585);
    c.scale(s,s); c.lineJoin=c.lineCap='round';
    if (!terrace) terrace=buildTerrace();
    c.drawImage(terrace,-225,-75,360,400);
    oval(0,0,39,3.5,'#0c0b2ca0');
    boots();
    const dx=-6*hurt+3*cast, dy=wind*.85+2*hurt;
    joint(dx,dy);
    coat(t); scarf(t,cast); hair(t);
    const x=48-2*hurt+4*cast,y=-79+look*46-9*cast+wind*1.2;
    sleeve(x,y);
    face(t,look+.014*wind-.08*hurt,hurt);
    wand(t,x,y,(title?79:88)-dx-4*cast,(title?-146+wind*2:-117)-dy-3*cast,color,cast);
    if(cast) glow(29,-102,99,color,cast*.53);
    if(hurt) glow(1,-75,105,'#ff544e',hurt*.75);
    c.restore();
    familiar(t,hurt,cast,color);
    for(let i=0;i<11;i++){
      const w=(t*.21+i*.343)%1,k=sin(w*PI);
      const px=(i%3===1?67:i%3===2?-158:-52)+20*sin(i*14+t*.71)-w*15,py=-6-47*w;
      glow(px,py,6*k+.1,'#26f5ff',.36*k);
      star(px,py,k*(2+sin(4*t+i)),i%2?'#d5fff9':'#81fcff');
    }
    c.restore();
  }

  function buildTerrace() {
    const canvas=document.createElement('canvas'),ctx=c;
    canvas.width=720; canvas.height=800;
    c=canvas.getContext('2d'); c.scale(2,2); c.translate(225,75);
    c.lineJoin=c.lineCap='round';
    // 石組みと草花は固定の乱数列で一度だけ描く
    let seed=194733;
    function rng() {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    }
    const between=(a,b)=>a+(b-a)*rng();
    const pick=a=>a[Math.floor(rng()*a.length)];
    const strip=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
    function rock(x,y,w,h,light=1){
      const r=between(1,4);
      joint(x,y);
      path(` M1 0 H${w-3} L${w} 2 ${w-r} ${h-1} L5 ${h} 0 ${h-r}Z`,
        grad(0,0,w*.4,h,pick(['#3b4777','#33446a','#29395d','#334672']),pick(['#122641','#19284c','#1a2f50']),'#131d3a'),'#09102b',1);
      path(` M3 0 H${w-4} L${w-9} 2 ${w*.4} 1 1 ${r}Z`,'#7788a4');
      line(` M${w-3} 1 L${w-2} 4 ${w-r-1} ${h-1}`,light>1?'#7896b7':'#435883',light);
      for(let i=0;i<w*.6;i++) strip(between(0,w-3),between(1,h-1),between(.3,4),between(.4,2),pick(['#768eb632','#060b254d','#929eca33']));
      c.restore();
    }
    strip(-225,10,253,315,'#080e21');
    for(let i=0;i<14;i++){
      let x=40+between(-3,2);
      const y=i*24+25;
      while(x>-225) {
        const w=between(32,65); x-=w;
        rock(x,y,w-1.2,23.6,x+w>34?1.8:.75);
      }
    }
    strip(-225,30,259,295,grad(0,25,0,215,'#060b21','#10142d87','#080e21'));
    for(let i=0;i<4;i++){
      joint(16-i*86,40);
      path('M-42 22 Q-8 38 -8 77 V235 H-76 V77 Q-76 38 -42 22Z',grad(0,40,0,150,'#0e132c','#090e22','#050720'),'#36436b',1.5);
      line('M-42 17 Q-4 38 -4 77 V229 M-42 17 Q-80 38 -80 77 V229','#586890',1);
      line('M-42 28 Q-12 47 -12 70 V229 M-42 28 Q-72 47 -72 70 V229','#644858',1.5);
      line('M-42 38 V158 M-69 108 V89 Q-69 77 -56 68 Q-43 77 -44 90 M-40 90 Q-40 77 -28 68 Q-15 77 -15 89 V108','#33355b',1.2);
      for(let j=0;j<3;j++) {
        rock(-11,j*46+45,28,46);
        strip(-10,47+j*46,17,42,'#10173585');
        strip(7,47+j*46,1.3,42,'#55557e');
      }
      rock(-17,37,40,10,1.4);
      rock(-13,33,33,8);
      rock(-15,86,37,8);
      c.restore();
    }
    path('M-225 2 L67 4 62 24 51 36 42 38 -225 38Z','#080c21','#627fab');
    for(let x=60;x>-225;x-=35) rock(x-36,20,35,13);
    strip(-225,33,278,3,grad(-76,32,18,33,'#404674','#293454','#637795'));
    line('M-225 30 H56 M-225 25 H58','#90705f',1.25);
    for(let x=47;x>-224;x-=19) gem(x,27,3,pick(['#c38760','#b79b75','#ae8174']),PI/2);
    let x=77;
    while(x>-225) {
      const w=between(34,61);
      rock(x-w,3,w,18,1.5);
      x-=w;
    }
    path('M-225 -2 L-166 -6 -50 -3 -24 -4 15 -5 22 -4 35 -5 54 -4 70 -3 78 3 73 5 36 5 29 4 19 5 -8 4 -13 6 -29 5 -34 6 -43 4 -225 7Z',grad(-30,-4,-30,7,'#679bb2','#708bb3','#303f6d'),'#112046',.75);
    line('M-199 6 L-83 4 -43 4 -34 6 -29 5 -13 6 -8 4 19 5 29 4 36 5 73 5 78 3','#9ac1ce',1.1);
    line('M38 4 L28 -4 M-11 4 L-2 -4 M-55 4 L-53 -3','#192444',1);
    for(let i=0;i<160;i++) strip(between(-190,69),between(-3,4),between(1,4),between(.4,1.1),pick(['#b9f4ff51','#f3eeea48','#0e235381']));
    line('M-189 19 L69 19 75 17','#7a829f',1);
    line('M-192 22 L65 22 73 20','#ac8b6e',1);
    // 尖頭アーチに渡した真鍮の天球儀
    joint(-26,69);
    const bronze=grad(-28,-14,29,19,'#485575','#d9985b','#916148','#ffcd7f','#684750');
    path('M-62 -34 Q0 6 62 -34 Q8 12 0 49 Q-8 12 -62 -34Z','#111736',bronze,1);
    oval(0,0,34,34,'#080c20');
    for(const r of [19,28,33,35]) oval(0,0,r,r,bronze,0,r===33?2:1);
    oval(0,0,30,12,bronze,-.64,1);
    oval(0,0,27,11,bronze,.82,.8);
    for(let i=0;i<32;i++){
      joint(0,0,i*tau/32);
      strip(-.5,28,1,i%4?2:5,bronze);
      if(i%8===0) gem(0,34,4,'#cf9d6c');
      else if(i%4===0) gem(0,19,4,'#a58360');
      c.restore();
    }
    star(0,0,28,bronze,0,.87); star(0,0,12,rim,.77);
    gem(0,0,8,'#05bed8'); star(0,0,5,'#a1ffff');
    glow(0,0,27,'#37ddff',.47);
    c.restore();
    // 石の縁から垂れる蔦
    function leaf(x,y,scale,rot,col){
      joint(x,y,rot); c.scale(scale,scale);
      path('M0 0 Q-5 -3 -3 -8 Q2 -6 0 0',col);
      c.restore();
    }
    const foliage=['#0e545a','#173c50','#0c293b','#197978','#124659','#0b1a39'];
    function ivy(x,y,h){
      const phase=rng()*tau;
      c.beginPath(); c.moveTo(x,y);
      c.quadraticCurveTo(x+sin(phase)*14,y+h*.39,x-5,y+h);
      c.strokeStyle='#192a3b'; c.lineWidth=2; c.stroke();
      for(let j=0;j<h;j+=between(1,3.8)){
        const k=j/h,s=between(.68,1.54)*(1-.48*k);
        const X=x+28*k*(1-k)*sin(phase)-5*k*k+between(-2,2);
        leaf(X,y+j,s,between(1.2,4.7),pick(foliage));
        if(rng()<.3) leaf(X,y+j,.43*s,between(1,4.7),'#49a596');
      }
    }
    for(let i=0;i<22;i++) ivy(between(-224,-76),between(0,12),between(25,158));
    for(let i=0;i<15;i++){
      const x=between(26,72);
      ivy(x,between(3,11),between(28,110-Math.max(0,x-45)*2.75));
    }
    for(let i=0;i<6;i++) ivy(between(-65,-43),between(5,12),between(10,35));
    function bloom(x,y,scale){
      glow(x,y,10*scale,'#099aff',.85);
      for(let i=0;i<5;i++){
        const a=i*tau/5;
        oval(x+1.35*cos(a)*scale,y+1.35*sin(a)*scale,1.45*scale,.75*scale,i<3?'#478fff':'#85e8ff',a);
      }
      oval(x,y,.97*scale,.97*scale,rim);
    }
    function grass(x,y,d,count,h){
      for(let i=0;i<count;i++){
        const X=x+between(-d,d),Y=y+between(-3,2);
        const length=h*between(.2,1)*(1-Math.abs(X-x)/d*.5), dx=between(-length*.89,length*.6);
        path(` M${X} ${Y} q1 -4 ${dx} ${-length} q${2-dx*.8} ${length*.7} ${between(1,4)-dx} ${length}`,pick(foliage));
        if(rng()<.14) bloom(X+dx,Y-length,between(.44,1.3));
      }
      for(let i=0;i<count*.72;i++) leaf(x+between(-d,d),y+between(-2,3),between(.45,1.2),between(-1.1,1.8),pick(foliage));
      for(let i=0;i<count*.05;i++) bloom(x+between(-d,d),y-between(2,9),between(.7,1.4));
    }
    grass(-190,5,46,116,61);
    grass(-149,4,30,79,29);
    grass(-74,4,23,61,12);
    grass(-45,5,13,29,10);
    grass(47,3,13,28,14);
    grass(66,4,15,67,27);
    for(let i=0;i<16;i++) bloom(between(44,66),between(5,28),between(.55,1));
    for(let i=0;i<18;i++) bloom(between(-195,-94),between(8,61),between(.45,1.1));
    for(let i=0;i<8;i++) bloom(between(-84,-49),between(4,22),between(.55,1.1));
    c.globalCompositeOperation='source-atop';
    strip(-225,0,358,325,grad(0,6,0,188,'#02021a00','#08112432','#080919cb'));
    c=ctx;
    return canvas;
  }
  window.Witch={draw};
})();
