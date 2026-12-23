// 『影縫いの少女』　星の湖を望む王国。風景を一枚の絵に焼き、瞬きと光の粒だけを重ねる。
(() => {
  'use strict';
  const H = 900, tau = Math.PI * 2;
  const sheet=Surfaces.cache();
  const glows = new Map(), petals = new Map();
  let c, W, seed, sparks;
  const rnd = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = a => a[Math.floor(rnd()*a.length)];

  function gradient(g, colors) {
    colors.forEach((v,i) => Array.isArray(v) ? g.addColorStop(...v) : g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  const wash = (y, h, ...colors) => gradient(c.createLinearGradient(0,y,0,y+h),colors);
  const sweep = (x, w, ...colors) => gradient(c.createLinearGradient(x,0,x+w,0),colors);
  const light = (x,y,r,...colors) => gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
  function rect(x,y,w,h,fill) {
    c.fillStyle=fill;
    c.fillRect(x,y,w,h);
  }
  function place(x,y,s=1,a=0) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(s,s);
  }
  function shape(d,fill,stroke,width=1) {
    const path = new Path2D(d);
    if (fill) { c.fillStyle=fill; c.fill(path); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(path); }
  }
  function orb(x,y,r,fill,stroke,width=1) {
    c.beginPath(); c.arc(x,y,r,0,tau);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function haze(x,y,r,height,color) {
    if (r>76) {
      // 薄い星雲の広がりには拡大した光の版を重ねる。
      if (!glows.has(color)) {
        const stamp=document.createElement('canvas');
        stamp.width=stamp.height=128;
        const ctx=Surfaces.context(stamp);
        ctx.fillStyle=gradient(ctx.createRadialGradient(64,64,0,64,64,64),[color,color.slice(0,7)+'00']);
        ctx.fillRect(0,0,128,128);
        glows.set(color,stamp);
      }
      c.drawImage(glows.get(color),x-r,y-height,2*r,2*height);
      return;
    }
    c.save();
    c.translate(x,y); c.scale(r,height);
    rect(-1,-1,2,2,light(0,0,1,color,color.slice(0,7)+'00'));
    c.restore();
  }
  const glint = new Path2D('M0 -1 Q.066 -.075 .74 0 Q.066 .075 0 1 Q-.066 .075 -.74 0 Q-.066 -.075 0 -1');
  function star(x,y,r,fill) {
    place(x,y,r);
    c.fillStyle=fill; c.fill(glint); c.restore();
  }

  // 上空、星雲、中空、地平、稜線、湖、雲の影。表紙・森・湖・浮橋・王城・夜明け。
  const skies = [
    ['#060928','#182b70','#306cb7','#ffaf98','#514e9b','#42c6d3','#8368a8'],
    ['#07192f','#123c61','#2d9b98','#f8bb91','#356488','#5adabe','#6f9dab'],
    ['#091546','#234895','#458fc5','#f7a6c4','#505798','#7bd9ee','#8e85c6'],
    ['#130f40','#513480','#9c6ac1','#ffb987','#645199','#c09ade','#c586bc'],
    ['#100c30','#342568','#9e4d89','#ffa475','#573671','#d77ac6','#8f518e'],
    ['#3662a2','#6fbddb','#ffbcad','#ffefb9','#9981b0','#85e3da','#fbab9d']
  ];

  // 皆既日食のコロナ。遠くの光の筋の上に、縁の熱と月の冷たい色を重ねる。
  function eclipse(x,y,r) {
    sparks=sparks.filter(s=>(s.x-x)**2+(s.y-y)**2>r*r);
    place(x,y,r/300);
    orb(0,0,550,light(0,0,550,'#ffcb54',[.53,'#ffce77'],[.61,'#ffa8568a'],[.73,'#ff85904f'],'#b4559100'));
    seed=1375;
    c.save();
    c.rotate(.317);
    for(let i=0;i<330;i++) {
      const size=18+160*rnd()**4, b=1+rnd()**2*12;
      const tint=pick(['#ffc37523','#ff96612c','#ffe0a630']);
      shape(`M${-b} -296 Q-1 -318 3 ${-300-size} Q1 -322 ${b} -296`,tint);
      c.rotate(tau/330);
    }
    c.restore();
    orb(0,0,359,light(0,0,359,'#ffefbf',[.84,'#fff6c7'],[.85,'#ffe38dba'],[.90,'#ffc13a33'],'#ffc13a00'));
    orb(0,0,300,light(0,0,301,'#070a26',[.75,'#080821'],[.92,'#120e29'],[.985,'#281634'],'#633246'),'#fffac4',3);
    orb(0,0,296,null,'#f9b26d8a',1);
    orb(0,0,313,null,'#ffda8461',.9);
    // 月縁で砕ける星屑
    for(let j=0;j<180;j++){
      const a=rnd()*tau,d=300+67*rnd()**3;
      orb(d*Math.cos(a),d*Math.sin(a),.6+1.7*rnd(),pick(['#fff6cbcc','#ffc66899','#fffcdd66']));
    }
    for (const [a,k] of [[-2.52,20],[-2.23,8],[-1.05,39],[-.51,10],[.25,7],[.52,21],[2.9,11]]){
      const X=300*Math.cos(a), Y=300*Math.sin(a);
      haze(X,Y,k*2.5,k*2.5,'#ffb32a9c');
      star(X,Y,k,'#ffffda');
      sparks.push({x:x+X*r/300,y:y+Y*r/300,r:k*r/220,phase:rnd()*tau});
    }
    c.restore();
  }

  function sky(p,zone,title,end,narrow,card) {
    seed=571;
    rect(0,0,W,H,wash(0,709,p[0],[.34,p[1]],[.62,p[2]],[.84,end?'#ffccaa':'#9d83c1'],p[3]));
    // 夜の帯。星は斜めに連なる淡い靄に集まる。
    if (!end) {
      for (let i=0;i<42;i++) {
        const x=rnd()*W,y=490-x/W*520+(rnd()-.5)*155;
        haze(x,y,100+245*rnd(),50+130*rnd(),pick(['#8460ee1e','#9578ff1e','#63feff12','#40baff2f']));
      }
      for(let i=0;i<W*1.06;i++) {
        const x=rnd()*W, y=i%2?rnd()*576:490-x/W*520+(rnd()+rnd()-1)*162;
        const r=.28+1.62*rnd()**8;
        c.globalAlpha = (.37+.63*rnd()) * Math.min(1, Math.max(0,(590-y)/220));
        orb(x,y,r, pick(['#f2fbff','#b9fcff','#ffd898','#ffcde0']));
        if(r>1.72) {
          haze(x,y,10,10,'#86d9ff8a');
          star(x,y,r*3,'#edfaff');
          if ((!title || x>W*.46 || y<136) && rnd()>.35) sparks.push({x,y,r:r*5,phase:rnd()*tau});
        }
      }
      c.globalAlpha=1;
      // 夜空を縫う流星
      for(const [mx,my,k] of [[.349,74,1],[.121,234,.38],[.987,308,1.2]]) {
        const x=W*mx;
        place(x,my,k);
        const tail=gradient(c.createLinearGradient(0,0,228,-66),['#c6fdffb4','#9fd7ff2f','#4aafff00']);
        shape('M0 0 L230 -75 Q159 -50 0 2',tail);
        for (let i=0;i<30;i++) {
          const u=150*rnd()**2;
          orb(u,-u*.31+7*rnd()-3,.4+rnd(),tail);
        }
        haze(0,0,24,24,'#88e8ff64'); star(0,0,7,'#dbffff');
        c.restore();
      }
      // 低くたなびく天の川
      for(let i=0;i<12;i++) {
        place(-71,206+i*13,1,-.095+i*.004);
        c.scale(W/1600,1);
        shape('M0 86 Q175 91 489 30 Q775 -38 907 -121 Q755 -31 536 24 C355 67 124 88 0 86',
          sweep(0,915,'#8498e909','#b284ff12','#7bbcf421'));
        c.restore();
      }
    }
    if(card){
      // 黒月は森では梢の向こうに小さく、王城で最も大きく見せる。
      const [mx,my,r]=[null,[.62,330,87],[.69,306,107],[.59,292,122],[.64,360,190]][zone];
      eclipse(W*mx,my,r);
    } else if (title) {
      if (narrow) eclipse(W*.52,H*.265,Math.min(W*.42,H*.24));
      else eclipse(W*.73,H*.385,Math.min(W*.217,H*.37));
    } else if (end) {
      const x=W*(narrow?.71:.79),y=narrow?201:323;
      haze(x,y,620,490,'#fff1b2f0');
      for(let i=0;i<28;i++) {
        const xx=rnd()*W;
        shape(`M${x} ${y} L${xx} 0 h${rnd()*100}`, '#fff5d018');
      }
      orb(x,y,104,'#fffed3'); haze(x,y,182,182,'#fffecea0');
    } else {
      eclipse(.943*W,zone===3?129:164+19*Math.sin(zone*1.9),Math.min(W*.035,58));
    }
    haze(W*.28,666,W*.63,219,p[3]+'9e');
    haze(W*.95,609,W*.38,188,p[3]+'83');
  }

  // 雲の上辺は逆光の切り絵、下端は霧に溶かす。
  function cloud(x,y,s,p,end) {
    place(x,y,s);
    const top='M-330 11 C-235 9 -247 -17 -186 -15 C-172 -48 -149 -46 -135 -46 C-124 -74 -87 -86 -66 -85 C-29 -163 58 -123 61 -84 C110 -99 135 -58 133 -40 C194 -62 183 -16 257 -20 L309 -19 Q220 -17 211 -14';
    shape(top+' Q181 25 105 31 L-209 43 Z',wash(-126,169,end?'#fff7d2':p[6]+'b3',p[6]+'56',p[6]+'00'));
    shape(top,null,wash(-126,139,end?'#fffcd0':'#ffd3bfce',p[3]+'00'),2.5);
    shape('M-234 2 Q-174 0 -146 -26 Q-111 -68 -74 -60 Q-29 -131 26 -75 Q14 -72 1 -59 Q78 -84 102 -43 C133 -52 144 -20 211 -18 Q67 20 -234 2',wash(-118,137,p[6]+'8f',p[6]+'00'));
    shape('M-271 -9 Q-217 -7 -208 -10 Q-192 -16 -132 -16 L-181 -10 L-81 -12 Z M90 -2 Q121 -7 279 -8 L333 -13 L365 -12 L245 -4 Z',p[3]+'50');
    c.restore();
  }
  function bank(y,p,end) {
    for(let i=0;i<W/168+2;i++) {
      cloud(i*171+rnd()*66-68, y+52*rnd(),.44+rnd()*.54,p,end);
    }
  }

  // 蘭の蕾を思わせる曲がった屋根。城の窓には村と同じ灯をともす。
  function turret(x,y,width,height,style,end) {
    place(x,y,width/100);
    const h=height*100/width, stone=end?'#615586':'#1e2050', edge=end?'#ffd29e':'#ffb687', ink=end?'#413866':'#101238';
    const face=sweep(-48,96,ink,stone,end?'#8476a4':'#3a457f',end?'#c89eb5':'#695589');
    rect(-47,0,94,h,face);
    rect(41,0,5,h,edge+'9c');
    rect(-37,0,10,h,ink+'99');
    rect(18,0,9,h,'#ebcfff19');
    for(let row=13;row<h-37;row+=66) {
      for(const i of [-2,-1,0,1,2]){
        const left=i*17, top=row+(i*i)*1.8;
        const lit=(style===0 && row===13)||rnd()>.37;
        place(left,top);
        shape('M-6 34 L-6 8 Q-5 4 0 0 Q5 4 6 8 V34Z',ink);
        if (lit) {
          rect(-4,9,8,23,pick(['#ffc878','#fe8c63','#fff0a3']));
          rect(-4,20,8,2,stone);
        }
        c.restore();
      }
      rect(-50,row+45,100,4,ink);
      rect(-48,row+44,96,1.6,edge);
    }
    shape('M-52 -44 L54 -44 L54 -3 L47 19 L-47 19 L-53 0Z',face);
    for(let j=-48;j<=48;j+=12) rect(j-3,-27,7,23,ink);
    rect(-56,-3,112,6,ink);
    rect(-54,-4,108,2,edge);
    const peak=style===2 ? -135 : style===1 ? -173 : -232;
    c.save(); c.translate(0,-33); c.scale(1,(-peak-33)/156);
    const roof=end?'#ac536b':['#304da1','#693381','#804284'][style];
    shape('M-65 0 Q-22 -39 -8 -119 L0 -156 Q23 -31 65 0 Z',wash(-156,160,ink,roof,ink));
    shape('M0 -156 Q-10 -26 -29 0 L-61 0 Q-20 -47 -8 -119 Z',stone);
    shape('M0 -156 Q23 -31 65 0 L42 0 Q21 -24 0 -156',edge+'b9');
    shape('M0 -138 Q6 -48 18 -4',null,'#bd72a68d',2.4);
    for (let i=1;i<4;i++) rect(-i*i*4,-132+i*35,i*i*8,3,ink);
    c.restore();
    rect(-67,-35,134,8,ink);
    rect(-64,-36,128,2,edge);
    rect(-1.8,peak-54,3.6,68,ink);
    orb(0,peak-10,6,edge,stone,2);
    if(style!==2) {
      place(0,peak-53);
      shape('M0 -1 C36 -9 45 19 93 5 Q73 16 56 14 Q66 20 81 22 C43 30 32 15 0 20Z',end?'#dd5977':'#c43b70',stone,1.3);
      shape('M0 0 C36 -10 45 18 93 5 Q55 15 36 8 T0 4Z','#ffbe7e');
      c.restore();
    }
    c.restore();
  }

  function castle(x,y,s,end) {
    place(x,y,s);
    const ink=end?'#4b416b':'#17193e';
    for(const [dx,w,h,type] of [
      [-104,33,177,1],[69,46,193,0],[118,28,170,1],[-59,36,219,1],
      [0,64,245,0],[-161,33,98,1],[153,35,120,2],[186,31,89,2]
    ]) turret(dx,-h,w,h+12,type,end);
    shape('M-194 4 L-194 -86 L-61 -146 L-48 -158 L0 -239 L53 -158 L190 -86 L196 5 Z',ink);
    shape('M-57 -135 L0 -239 L58 -135 L0 -202Z',end?'#af5075':'#443772',end?'#e68391':'#875e9d',1);
    star(0,-182,8,'#ffdf8f');
    for (const side of [-1,1]) {
      turret(84*side,-126,46,149,1,end);
      turret(140*side,-80,34,110,1,end);
      turret(43*side,-161,30,182,2,end);
      turret(183*side,-49,23,70,0,end);
    }
    shape('M-63 -2 L-49 -111 L0 -162 L50 -111 L63 -2Z',wash(-156,148,'#776194',ink));
    shape('M-63 -99 L-46 -124 L0 -183 L48 -124 L62 -99 L0 -150Z',ink,'#da9496',1.8);
    orb(0,-106,19,'#f98d59',ink,5); orb(0,-106,15,null,'#ffcf7d',2);
    star(0,-106,16,'#fff6bc');
    haze(0,-106,54,54,'#ffc46877');
    shape('M-24 4 L-24 -41 Q-24 -59 0 -76 Q24 -59 24 -41 L24 3Z',wash(-76,80,'#ff7b4a','#ffe395'),ink,9);
    for(let i=-16;i<=16;i+=8) rect(i,-44,1.5,46,'#702355');
    haze(0,-24,68,62,'#ffb14f82');
    for(let j=-198;j<200;j+=19){
      if(Math.abs(j)<32)continue;
      rect(j,-41,3,44,ink);
      orb(j+1,-41,2.4,'#ffeb95');
      haze(j,-35,17,24,'#ff9c354f');
    }
    shape('M-237 -12 Q-153 -2 -140 -35 Q-116 -29 -75 -39 Q-22 -33 -22 -23 Q68 -28 85 -33 L170 -20 Q215 -14 235 6 L-222 9Z',ink);
    c.restore();
  }

  function cottage(x,y,s,end) {
    place(x,y,s);
    const ink=end?'#544576':'#141939';
    c.scale(.8+.44*rnd(),.57+.6*rnd());
    shape('M-33 0 L-31 -42 L-11 -63 L27 -58 L32 -2 Z',end?'#a58195':'#343660');
    rect(-19,-50,36,47,ink);
    rect(17,-89,9,34,ink);
    shape('M-45 -41 Q-12 -51 -8 -104 Q11 -61 44 -48 L38 -40 L29 -41 L29 -45 Q13 -47 0 -53 Q-16 -43 -45 -41',end?'#af5075':pick(['#492c5f','#7b365c','#30488b']),ink,3);
    shape('M-8 -104 Q12 -59 44 -48 L28 -49 Q7 -56 -8 -104','#ffa28aba');
    shape('M-22 -35 L-1 -66 L23 -39 L4 -46 L7 -6 L-14 -5 L-14 -43Z',ink);
    orb(-2,-43,6,'#fcc07d');
    rect(-8,-30,12,21,'#ffbc6e'); rect(-3,-30,2,22,ink);
    rect(15,-29,7,11,'#ffdb93');
    haze(1,-28,42,40,'#ff902980');
    c.restore();
  }

  // 尖塔を結ぶ石のアーチ。床の下はほとんど空に抜ける。
  function viaduct(y,span,peak,ink) {
    for(let x=-span/2;x<W+span;x+=span){
      place(x,y);
      c.scale(span/100,peak/90);
      shape('M-5 2 L-5 220 H3 V92 C3 38 21 16 50 9 C79 16 97 38 97 92 V220 H105 V2Z',ink);
      shape('M3 104 C2 44 22 15 50 9 C82 16 97 40 97 94 C94 37 70 18 50 13 C24 23 5 43 3 104Z','#cc83ae90');
      shape('M-9 11 H11 L7 43 L0 61 L-7 43Z',ink);
      c.restore();
      const lamp=Math.min(13,span*.09);
      rect(x-1.2,y-lamp*2,2.4,lamp*2,ink);
      orb(x,y-lamp*2,lamp*.25,'#ffda7a');
      haze(x,y-lamp*2,lamp*1.42,lamp*1.42,'#ffab61a8');
    }
    rect(0,y,W,peak*.065,ink); rect(0,y,W,1,'#f5a976');
    rect(0,y-5,W,1.5,ink);
    for(let x=0;x<W;x+=7) rect(x,y-5,1.4,6,ink);
  }

  function pine(x,y,h,ink) {
    // 三角形を少し崩し、奥ほど霞ませる。
    place(x,y,h*.01);
    c.beginPath(); c.moveTo(0,-100);
    for(let i=1;i<=6;i++) {
      c.lineTo(4+i*2.6,-94+i*14); c.lineTo(i*1.5,-99+i*14);
    }
    c.lineTo(3,0); c.lineTo(-2,0);
    for(let i=6;i>=1;i--) {
      c.lineTo(-i*1.5,-99+i*14); c.lineTo(-6-i*2.2,-95+i*14);
    }
    c.fillStyle=ink; c.fill();
    c.restore();
  }

  function woods(s,shore,p,end,side) {
    c.save();
    if(side===1){ c.translate(W,0); c.scale(-1,1); }
    for(let j=0;j<3;j++) {
      const forest=wash(-100,100,
        end ? ['#b486a5','#835987','#484572'][j] : ['#373878','#11294d','#101c3f'][j],
        end ? '#625288' : '#132445');
      const range=(482-j*53)*s;
      for(let x=range;x>-61*s;x-=15*s+rnd()*16*s) {
        const tall=(91+(295-j*41)*(1-x/range)**1.35)*s;
        pine(x,shore,tall*(.85+rnd()*.46),forest);
      }
      haze(range*.34,shore-57*s,range,192*s,p[5]+(j===2?'32':'7d'));
    }
    c.restore();
  }

  function ridge(y,amplitude,ink,trees) {
    const phase=rnd()*tau;
    c.beginPath(); c.moveTo(-4,H);
    for(let x=-4;x<W+13;x+=11) {
      const altitude=amplitude*(.56+.38*Math.sin(x*.008+phase)+.11*Math.sin(x*.029)+.13*rnd());
      c.lineTo(x,y-altitude);
    }
    c.lineTo(W+14,H); c.closePath();
    c.fillStyle=ink; c.fill();
    if (trees) for(let x=-4;x<W+10;x+=5+rnd()*9) {
      const altitude=amplitude*(.45+.38*Math.sin(x*.008+phase)+.11*Math.sin(x*.029));
      pine(x,y-altitude,20+rnd()*48,ink);
    }
  }

  // 星の湖。細長い横の筆跡に対岸の灯りが映る。
  function lake(y,p,zone,end,card) {
    rect(0,y,W,H-y,wash(y,H-y,p[5],end?'#6185b0':'#254888',end?'#2f4e76':'#101939'));
    haze(W*.27,y,W*.37,98,p[3]+'cb');
    for (let x=-25;x<W;x+=16+rnd()*32) {
      const color=rnd()>.63?'#ffc178':'#7dfef2',depth=19+rnd()**2*170;
      haze(x,y,17,depth,color+'59');
      for(let j=0;j<19;j++) {
        const dy=depth*rnd()**1.4,b=(2+rnd()*13)*(1+dy*.008);
        rect(x-b*.5-4+rnd()*10,y+dy,b,1.2+dy*.007,color+'93');
      }
    }
    for(let i=0;i<W*.44;i++) {
      const x=rnd()*W,d=rnd()*(H-y),l=2+rnd()**2*(9+d*.55);
      rect(x,y+d,l,.5+rnd()*2,pick(['#18245133','#ffeac757','#ff8ed441','#76fff48d']));
    }
    if(zone===2 || end) {
      // 水辺の場面だけは岸を上げ、風をはらんだ帆とその波紋を見せる。
      const shipSize=Math.min(1.18,W/1560);
      for(const x of card?[W*.58,W*.76]:[W*.057,W*.943]) {
        const close=card&&x>W*.7;
        place(x,y+(end?58:close?114:86),close?3.7:shipSize);
        for(let j=0;j<4;j++) {
          c.beginPath();
          c.ellipse(0,7,35+j*17,4+j*5,0,0,tau);
          c.strokeStyle='#95f9ffa1';c.lineWidth=1.6-j*.3;c.stroke();
        }
        shape('M-36 -2 Q-11 3 35 -9 L20 6 L-20 6Z','#1d2444');
        rect(-6,-59,2,58,'#1d2444');
        shape('M-4 -59 Q17 -41 25 -12 Q11 -20 -4 -6Z',end?'#fffdd7':'#e090ab');
        shape('M-4 -59 Q13 -34 15 -16 Q20 -16 25 -12 Q16 -41 -4 -59','#ffe29b');
        shape('M-8 -48 Q-12 -27 -29 -10 L-8 -7Z','#ffce93');
        shape('M-5 -59 L-29 -66 L-8 -72 L-5 -60','#ae415f');
        star(5,-28,6,'#ffedd8');
        haze(-5,-2,20,20,'#ffbf3996');
        orb(-5,-3,2,'#fffdd7'); c.restore();
      }
    }
  }

  // 花と蔦は角から画面を囲う。花芯にだけ月と同じ金色を使う。
  const leafShape=new Path2D('M0 0 Q-4 -19 4 -30 Q11 -40 9 -55 C27 -18 9 -17 0 0');
  const petal=new Path2D('M0 0 C-6 -7 -18 -14 -12 -24 Q-9 -29 -3 -30 Q0 -29 1 -33 Q9 -31 11 -26 C18 -19 9 -7 0 0');
  function sprig(x,y,s,angle,base,lit) {
    place(x,y,s,angle);
    c.fillStyle=base; c.fill(leafShape);
    shape('M0 0 Q5 -14 9 -55 Q12 -34 6 -14',lit);
    c.restore();
  }
  // 花は4色の版を一度だけ描き、花ごとに角度と大きさを変えて置く。
  function makeFlower(top,base) {
    const stamp=document.createElement('canvas');
    stamp.width=stamp.height=144;
    const ctx=Surfaces.context(stamp);
    ctx.translate(72,72); ctx.scale(2,2);
    const grad=gradient(ctx.createLinearGradient(0,-34,0,4),[top,base]);
    for(let j=0;j<5;j++){
      ctx.fillStyle=grad; ctx.fill(petal);
      ctx.fillStyle=top+'94';
      ctx.fill(new Path2D('M-2 -3 Q5 -13 2 -24 L5 -15 L2 -5Z M-4 -3 L-9 -16 L-4 -11 Z'));
      ctx.strokeStyle=top; ctx.lineWidth=1.5;
      ctx.stroke(new Path2D('M-12 -21 Q-10 -31 -3 -30 Q0 -29 1 -33 Q10 -31 11 -25'));
      ctx.rotate(tau/5);
    }
    ctx.fillStyle=gradient(ctx.createRadialGradient(0,0,0,0,0,14),['#ffffbd','#ffb65f','#ffd97700']);
    ctx.fillRect(-14,-14,28,28);
    ctx.fillStyle='#fff4b5';ctx.scale(10,10);ctx.fill(glint);
    return stamp;
  }
  function blossom(x,y,s,end) {
    place(x,y,s,rnd()*tau);
    const tone=rnd(),base=end?'#df5986':tone>.62?'#743b7c':tone>.20?'#343b82':'#164e71';
    const top=end?'#ffefd0':tone>.62?'#ff90b8':tone>.20?'#b28bff':'#55dbf7';
    if(!petals.has(top))petals.set(top,makeFlower(top,base));
    c.drawImage(petals.get(top),-36,-36,72,72);
    c.restore();
  }

  function garden(side,span,s,end,flowers) {
    c.save(); c.translate(side>0?0:W,H); c.scale(side*s,s);
    const ink=end?'#243354':'#080e2c';
    const colors=end ? ['#1a5956','#2a5365','#397179','#186267'] : ['#082439','#13193c','#231a4b','#083e4d'];
    const n=span/s;
    // 自然な傾斜の前景
    const ground=x=>-127*Math.exp(-x/117)-17-8*Math.sin((x+42)/63);
    c.beginPath(); c.moveTo(0,10);
    for (let x=0;x<=n;x+=5) c.lineTo(x,ground(x)+rnd()*16);
    c.lineTo(n+14,10); c.fillStyle=ink; c.fill();
    for(let j=0;j<2;j++) {
      for(let x=-5;x<n;x+=3+rnd()*8) {
        const size=(1-x/n)**.55, y=ground(x)+15+50*j;
        sprig(x,y,.28+size*(.55+1.36*rnd()),-1.4+rnd()*2.87,j?ink:pick(colors),'#79c4e538');
      }
      for(let i=0;i<n*.057*flowers;i++) {
        const x=n*rnd()**1.52, y=ground(x)+j*52-17-rnd()**2*73;
        const flex=27*rnd()-11;
        place(x,y);
        shape(`M0 0 Q${flex} 41 0 103`,null,j?ink:'#285274',2);
        sprig(flex*.43,23,.41,-.76,pick(colors),'#77becc68');
        sprig(flex*.43,34,.48,.52,pick(colors),'#77becc68');
        c.restore();
        blossom(x,y,(.25+.69*rnd())*(1-x/n)**.54,end);
      }
    }
    for (let i=0;i<32;i++) {
      const x=n*rnd(),y=ground(x)+rnd()*105-110;
      const light=pick(['#ffcf6d','#88ffea','#f7aaaa']);
      haze(x,y,9,9,light+'67'); orb(x,y,.9+1.42*rnd(),light);
    }
    c.restore();
  }

  function branch(side,s,end) {
    c.save(); c.translate(side>0?0:W,0); c.scale(side*s,s);
    const dark=end?'#304562':'#070e2a', bright=end?'#31716c':'#103456';
    shape('M-30 -24 H356 C188 -1 127 94 44 81 Q17 132 -7 199 Z',dark);
    shape('M-14 217 Q32 96 77 78 Q137 51 151 0 L109 15 Q126 61 48 78Z',dark);
    for(let j=0;j<4;j++) {
      const k=70+j*79;
      place(k,57-j*19,1,.44-j*.3);
      shape('M-36 -45 Q-22 19 92 23 Q-25 27 -55 -34Z',dark);
      for(let i=-1;i<7;i++){
        sprig(15*i,21-50/(i+3),.6+rnd()*.7,rnd()*.97+1.18,pick([dark,dark,bright]),'#b2dbff27');
      }
      c.restore();
    }
    for(let i=0;i<13;i++) sprig(8+rnd()*14,20+i*15,.45+rnd()*.7,2.1+rnd()*1.4,dark,bright);
    c.restore();
  }

  function pendant(x,y,s) {
    place(x,y,s);
    const gold='#f7cf89';
    rect(-.6,-390,1.2,387,'#ffe9a799');
    orb(0,-38,3,gold); orb(0,-16,2,gold);
    shape('M0 -9 L9 8 L0 25 L-9 8 Z',null,gold,1.6);
    shape('M0 2 L4 8 L0 14 L-4 8 Z','#ffcc79');
    haze(0,8,28,28,'#ffbf6440');
    rect(-.6,25,1,17,gold); orb(0,45,3.4,gold);
    c.restore();
  }

  function render(zone,mode) {
    const title=mode==='title',end=mode==='end',narrow=W<H;
    const p=skies[zone];
    const s=Math.min(1.13,W/1350);
    const shore=narrow&&title?498:zone===2?588:712;
    const ink=end?'#454472':'#161846';
    sparks=[];
    sky(p,zone,title,end,narrow,mode==='card');
    seed=120;
    bank(shore-83,p,end);
    ridge(shore-50,131,p[4]+'6b',false);
    haze(W*.56,shore-57,W*.76,150,p[3]+'9d');
    ridge(shore-23,92,p[4],true);
    haze(W*.55,shore-29,W*.76,108,p[3]+'92');
    seed=883+zone;
    if (zone===3) {
      // 天を渡る橋と、その下にたなびく雲海
      viaduct(shore-265,133,123,'#4a3571');
      turret(W*.935,shore-333,36*s,60,1,end);
      turret(W*.97,shore-317,23*s,44,2,end);
      castle(W*.046,shore-278,.57*s,end);
      rect(0,shore-278,W,17,'#423268');
      bank(shore-145,p,end);
      haze(W*.5,shore-134,W*.71,108,'#ffc99781');
      viaduct(shore-66,221,171,ink);

      bank(shore+23,p,end);
      if(mode==='card'){
        // 花園と風にたなびく吹き流し。橋の街から手前に浮かぶ小島。
        place(W*.79,536,1);
        haze(0,68,340,134,'#ffd99291');
        shape('M-205 -6 L-127 87 -102 70 -39 201 4 139 51 166 117 52 147 69 201 -13Z','#2a214f');
        shape('M-177 0 L-116 76 -126 31 -79 48 -39 188 0 24 45 137 65 37 96 63 139 4Z','#523274');
        shape('M-206 -8 Q-100 -106 206 -16 Q80 65 -206 -8Z','#396081','#ffdb92',5);
        for(let i=0;i<25;i++)pine(-145+i*12,-12,50+rnd()*114,'#273056');
        turret(30,-13,76,107,2,false);
        cottage(-59,-8,1.45,false);
        for(let i=0;i<32;i++){
          const x=i*12-183,y=-8+Math.sin(i*.11)*21;
          orb(x,y,6+rnd()*22,pick(['#e27d9d','#eda8b3','#9c6ca9','#ec8864']));
          star(x,y,10,'#fff6ce')
        }
        for(const dir of [-1,1]){
          place(dir*132,0,1);
          rect(0,-192,4,189,'#36285f');
          shape('M2 -190Q-35 -225 -135 -199Q-58 -194 -101 -166Q-20 -197 1 -145Z','#ffd67d');
          star(2,-190,17,'#fffde6');c.restore()
        }
        c.restore()
      }
    } else {
      if (zone===1) {
        woods(s,shore,p,end,0);
        woods(s,shore,p,end,1);
        haze(W*.5,shore-66,W*.85,118,p[5]+'94');
      }
      if(zone!==1) {
        const scale=zone===4?1.21:zone===2?.5:.77;
        woods(s*(zone===2?.47:.72),shore,p,end,1);
        if(title||zone===2) woods(s*.56,shore,p,end,0);
        viaduct(shore-(zone===4?106:76),92,81,p[4]);
        castle(W*(title?.072:.061),shore-7,scale*s,end);
        turret(W*.955,shore-117*s,43*s,132*s,1,end);
        turret(W*.984,shore-84*s,31*s,88*s,2,end);
        if(zone===4) castle(W*.97,shore-20,scale*s*.65,end);
      }
      for(let x=-18;x<=W+18;x+=(16+rnd()*24)*Math.max(s,.54)) {
        const size=zone===1?.72:.43;
        if(zone!==1 && Math.abs(x-W*(title?.072:.061))<38*s)continue;
        if(rnd()>.69) pine(x,shore,27+rnd()*71*s,ink);
        else cottage(x,shore-6,s*size*(.47+rnd()),end);
      }
      rect(0,shore-12,W,15,ink);
      if(zone===1) {
        for (const x of [W*.057,W*.944]) cottage(x,shore-3,s*1.18,end);
      }
      if(mode==='card'){
        if(zone===1){
          pine(W*.89,shore,578,ink);
          cottage(W*.76,shore,2.27,end);
          cottage(W*.62,shore,1.44,end);
          pendant(W*.84,260,1.6);
          pendant(W*.91,146,.99);
          for(let i=0;i<24;i++){
            const x=W*(.48+.5*rnd()),y=687-rnd()*235;
            haze(x,y,31,29,'#ffc14097');star(x,y,6+rnd()*5,'#fff585')
          }
        }else if(zone===2){
          viaduct(shore-91,236,130,ink);
          turret(W*.81,shore-88,100,184,1,end);
          turret(W*.57,shore-88,55,109,2,end);
        }else castle(W*.78,shore-9,1.37,end);
      }
      lake(shore,p,zone,end,mode==='card');
    }
    if(title) {
      if(narrow) rect(0,H*.43,W,H*.57,wash(H*.43,H*.57,'#0e144200','#0b1239ba','#091134ba'));
      else {
        rect(0,0,W,H,sweep(0,W*.61,'#050e2a18',[.42,'#0a103b79'],[.72,'#0b123958'],'#0b123900'));
        haze(W*.271,H*.442,W*.35,347,'#060e37d7');
      }
    }
    if(mode==='play') {
      rect(0,0,W,H,sweep(0,W,'#070c2940',[.12,'#070c298c'],[.39,'#0a1038b9'],[.87,'#070c298c'],'#070c2940'));
      rect(0,0,W,H,wash(0,H,'#050a267d',[.21,'#070c2900'],[.82,'#0a103800'],'#070c2975'));
    }
    seed=211;
    if(title||zone===1) {
      pendant(75*s,185*s,.8*s);
      pendant(148*s,161*s,.52*s);
      if(zone===1) pendant(W-20*s,282*s,.66*s);
    }
    for(const side of [1,-1]){
      branch(side,(side===1?1:.64)*s,end);
      garden(side,W*(title?.45:.31),s*(title?1:.81),end,zone===1?1.14:1);
    }
  }

  // 星の位置は下絵と一緒に更新。花と星雲の小さな版は一枚を描き終えたら手放す。
  function landscape(pen,width,zone,mode){
    const prev={W,seed,sparks};
    try{
      c=pen;W=width;c.scale(c.canvas.width/W,c.canvas.height/H);
      render(zone,mode);
      return sparks
    }finally{
      c=null;glows.clear();petals.clear();
      ({W,seed,sparks}=prev)
    }
  }
  const cards=Array.from({length:4},Surfaces.cache);
  function card(chapter){
    return cards[chapter-1].get(chapter,960,420,
      pen=>landscape(pen,H*960/420,chapter,'card'))
  }
  function postcard(canvas,chapter){
    Surfaces.context(canvas).drawImage(card(chapter),0,0)
  }
  function draw(ctx,w,h,t=0,chapter=1,mode='title',position=0) {
    if(!(w>0&&h>0))return;
    const ratio=Math.min(2,Math.abs(ctx.getTransform().a)||1,2600/w,1800/h);
    const zone=mode==='end'?5:mode==='title'?0:chapter;
    const id=[w,h,ratio,mode,zone].join('/');
    const image=sheet.get(id,Math.ceil(w*ratio),Math.ceil(h*ratio),pen=>{
      sparks=landscape(pen,H*w/h,zone,mode);
      W=H*w/h
    },true);
    ctx.drawImage(image,0,0,w,h);
    ctx.save(); ctx.scale(h/H,h/H);
    for(const {x,y,r,phase} of sparks){
      const a=.5+.5*Math.sin(t*1.42+phase), k=r*(.28+.72*a);
      ctx.save(); ctx.translate(x,y); ctx.scale(k,k);
      ctx.globalAlpha=.09+.8*a;
      ctx.fillStyle='#ffface'; ctx.fill(glint); ctx.restore();
    }
    // 茂みから吹き上がる蛍。中央のプレイ領域は避ける。
    const count=mode==='play'?42+Math.min(position,5)*15:54;
    for(let i=0;i<count;i++){
      const life=(i*.618+t*(.025+.003*(i%6)))%1;
      const x=W*((i*.741)%1)+17*Math.sin(i*3+t*.73);
      if(mode==='play'&&x>W*.153&&x<W*.847)continue;
      ctx.globalAlpha=Math.sin(Math.PI*life)*.89;
      ctx.fillStyle=i%2||i>=42?'#ffd984':'#a8ffec';
      ctx.beginPath();
      ctx.arc(x,H-life*(317+i%13*22),.94+.22*(i%6),0,tau);
      ctx.fill();
    }
    ctx.restore();
  }
  window.Scenery={draw,postcard,card};
})();
