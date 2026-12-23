/* 盤上と技一覧の挿絵。各駒を 200×200 の座標で描く。足元の影、番号、体力は盤面側で重ねる。 */
(() => {
  'use strict';
  const {sin} = Math;
  const ink='#19132f', gold='#ffd17c', light='#fff9d7', white='#fffefa';
  const paths = new Map();
  let c;

  function put(x,y,angle=0,sx=1,sy=sx) {
    c.save();
    c.translate(x,y);
    if (angle) c.rotate(angle);
    c.scale(sx,sy);
  }
  function pop() { c.restore(); }
  function grad(x,y,xx,yy,...colors) {
    const g = c.createLinearGradient(x,y,xx,yy);
    colors.forEach((v,i) => g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  const foil=(x,y,xx,yy)=>grad(x,y,xx,yy,'#bc653e','#ffcc62','#fffbd0','#ffcc66','#ae5330');
  const velvet=(top,bottom)=>grad(0,top,0,bottom,'#655299','#32295c','#1a1747','#493d83');
  const ivory=(top,bottom)=>grad(0,top,0,bottom,white,'#fff8ea','#e6dffa','#aaa1d7');
  function paint(shape,fill,width,line) {
    if (fill) { c.fillStyle=fill; c.fill(shape); }
    if (width) { c.strokeStyle=line; c.lineWidth=width; c.stroke(shape); }
  }
  // 固定の輪郭のみキャッシュ。アニメーションはパーツごとの座標変換だけで行う。
  function p(d,fill,width=0,line=ink) {
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    paint(paths.get(d),fill,width,line);
  }
  const l=(d,col=ink,width=3)=>p(d,null,width,col);
  function oval(x,y,w,h,fill,width=0,line=ink,angle=0) {
    const a=new Path2D();
    a.ellipse(x,y,w,h,angle,0,Math.PI*2);
    paint(a,fill,width,line);
  }
  const dot=(x,y,r,fill,width,line)=>oval(x,y,r,r,fill,width,line);
  function glint(x,y,r,col=light) {
    put(x,y,0,r);
    p('M0 -1 Q.13 -.16 .8 0 Q.13 .12 0 1 Q-.13 .12 -.8 0 Q-.13 -.16 0 -1',col);
    pop();
  }
  function gem(x,y,r,aqua=false) {
    put(x,y,0,r/10);
    p('M0 -15L12 0L0 15L-12 0Z',foil(-8,-6,4,12),2.8);
    p('M0 -10L8 0L0 10L-8 0Z',aqua?'#197c9d':'#94194b',1.6);
    p('M0 -9L7 0L0 8L-3 0Z',aqua?'#23f4e0':'#ff427c');
    p('M0 -9L-3 0L-7 0Z',white);
    pop();
  }
  function mirror(center,fn) {
    for (const side of [-1,1]) {
      put(center,0,0,side,1);
      fn();
      pop();
    }
  }
  // 影の支配を受けた敵の瞳。紅紫の縁、淡い芯、桃色の反射。
  function shadeEye(x,y,size,blink,angle=0) {
    put(x,y,angle,size,size*blink);
    oval(0,0,10,15,grad(0,-13,0,15,'#b20e64','#ff3188','#ff9c92'),2.5);
    oval(-.3,0,5.3,11,'#fff4cd');
    dot(-4,-7,3.2,white);
    pop();
  }

  function lilacEye(x,blink) {
    put(x,89,0,1,blink);
    oval(0,0,14,18,white);
    oval(1,-1,11.5,16,grad(0,-14,0,14,'#291340','#562c99','#a051df','#efb0ff'),2.7);
    oval(1,-3,5.5,9.7,'#271537');
    dot(-3,-8,4.6,white);
    dot(7,4,2.5,'#ffe8fe');
    l('M-4 10Q2 15 6 10','#ffd9ff',2.4);
    p('M-17 -9Q-5 -28 15 -14L20 -19L17 -10L20 -11L14 -5Q0 -22 -17 -5Z',ink);
    pop();
  }
  function lilasHead(t,blink,swing) {
    // フードの三角と月。顔の輪郭を二重の縫い目で縁取る。
    put(20,39,.12*sin(2.7*t));
    l('M0 0Q-7 5 -7 16',ink,8);
    l('M0 0Q-7 5 -7 16',gold,3);
    gem(-7,18,6,true);
    pop();
    p('M24 106C14 85 20 60 43 45L12 40Q61 4 102 8C151 12 172 49 163 110L165 122Q139 147 79 135Q38 133 24 106Z',
      grad(44,16,105,126,'#9396ff','#3d4997','#202451','#0d1536'),5.6);
    p('M24 38Q60 11 91 13Q62 15 46 32L55 25Q49 27 24 38M116 16Q152 26 159 58Q144 35 116 16','#99cfff');
    l('M36 104C30 11 143 -9 156 104',ink,13);
    l('M36 104C30 11 143 -9 156 104',foil(49,18,93,83),8);
    c.setLineDash([4,6]);
    l('M25 90C24 60 44 40 59 32M134 29Q155 42 162 73','#ffe5a1',2.5);
    c.setLineDash([]);
    p('M40 64Q65 20 109 34Q147 41 152 85Q153 116 159 120L141 119L144 128Q108 146 64 130L45 134L48 124L26 122Q36 107 34 92Z',
      ivory(57,131),4);
    oval(95,86,49,40,grad(99,66,100,127,'#ec9180','#ffdec0','#fff0d3'),3,'#6f3d57');
    p('M48 89Q66 76 72 75L68 83L86 73L84 82Q98 76 103 65Q116 74 145 88L138 59L66 49Z','#e389805c');
    for(const x of [59,131]) {
      oval(x,105,9,5,'#ff957f');
      put(x,105);
      l('M-4 -2L-6 2M1 -2L-1 2M6 -2L4 2','#db5470',1.6);
      pop();
    }
    lilacEye(73,blink);
    put(194,0,0,-1,1);
    lilacEye(74,blink);
    pop();
    l('M91 110Q96 115 102 109','#913b52',2.9);

    // 銀の前髪と編み込み
    p('M56 116Q35 101 39 78Q45 34 91 31Q137 28 149 69Q156 94 137 117Q143 94 132 78Q115 75 105 59Q100 72 86 76L90 63L73 76L75 68Q62 80 54 81Q48 91 56 116Z',
      grad(75,30,83,113,'#bcbeeb','#fffef2','#ecf0ff','#aaaada'),2.6,'#503a72');
    p('M45 78Q54 58 69 51L63 51L78 43Q56 48 45 78M77 48Q92 39 104 43L93 48L99 48L82 55L88 48Z',white);
    p('M49 83Q62 78 68 58Q61 71 49 71ZM87 37Q90 48 79 60Q85 46 87 37M95 69Q105 61 106 48Q107 61 115 68L104 61Z','#abaabf');
    put(43,106,.14*sin(t*2.5)+swing);
    for (let i=0;i<3;i++) {
      put(-i*2,i*11,i%2 ? .55 : -.55);
      oval(0,0,8,11,ivory(-10,9),2.6,'#362857');
      pop();
    }
    p('M-5 29L-1 45L-13 46Z',white,3);
    dot(-6,31,5,'#da3267',2);
    pop();
    put(142,55,-.18);
    p('M3 -20C-9 -5 2 12 19 7C11 29 -23 22 -20 -3Q-18 -18 3 -20Z',foil(5,-21,-4,20),3.4);
    glint(10,-7,12,'#ffe597');
    glint(10,-7,7,white);
    pop();
  }

  function lila(t,bob,power,hit,blink,pose) {
    const {ready=0,pull=0,cast=0,wind:brace=0,d}=pose;
    const wind=sin(t*2);
    const lift=ready+brace*.25;
    const swing=.23*pull+.54*cast-.25*brace;
    put(68,127,-.08*wind-.17*power+swing*.42,1+.1*cast,1+.1*pull);
    p('M0 0Q-36 11 -58 18Q-56 36 -37 46L-42 49Q-6 59 46 39L83 42Q98 39 99 31Q73 24 60 -4Z',velvet(-4,49),5);
    l('M-52 18Q-43 45 -6 42M93 31Q78 45 49 29',gold,3);
    p('M-52 17Q-34 18 -12 7Q-36 27 -49 24','#707dd1');
    pop();
    for (const side of [-1,1]) {
      put(95+side*19,163,side*-.08,side,1);
      p('M-10 0L11 0L10 10Q25 11 25 22Q24 27 19 27L-10 27Z',velvet(0,25),4);
      l('M-8 9L9 8',gold,3);
      oval(13,17,5,2.5,'#8d7bab');
      pop();
    }
    put(0,bob);
    p('M76 116H120Q127 149 137 160Q111 183 51 164L62 157Q47 159 44 154Q71 134 76 116Z',ivory(128,173),4.5);
    p('M66 159L85 141L81 164L97 151L105 166L109 147L124 161Q119 139 110 123L79 128Z','#bfb7e3');
    l('M58 158Q97 174 130 157','#f8b252',3.6);
    p('M68 105Q54 140 28 147L38 154Q72 153 94 129Q122 157 163 143Q144 130 128 100Z',
      grad(54,105,99,155,'#7272db','#202454','#464eaf'),4.5);
    l('M40 148Q88 136 91 118M105 129Q133 145 149 139',gold,3);
    put(95,121,.09*cast-.08*pull-.07*brace);
    c.translate(-95,-121);
    lilasHead(t,blink,swing);
    pop();
    p('M95 133Q53 106 69 143L86 141L76 157L95 150L104 157L103 140Q139 153 122 123Z',
      grad(94,125,98,149,'#ff617a','#b41056','#600d3d'),3.5);
    gem(95,134,10,true);
    oval(62+pull*19-cast*13,147-13*pull,10,9,'#ffdab2',3.8);
    // 手首は針と一緒に回す。上へかざすとき、横に振り抜くときで肘の高さを変える。
    const up=d===0||d===4, down=d===2;
    const wrist=148-4*power+lift*12-9*pull+cast*(up?10:17);
    const height=141-19*lift+16*pull+(down?23:up?-32:-6)*cast;
    const angle=.26+.04*wind+.19*power-.15*lift+.65*pull+cast*(up?-.13:down?1.76:.94);
    if(lift||pull||cast) {
      c.beginPath(); c.moveTo(131,137); c.quadraticCurveTo(145,147,wrist,height);
      c.lineWidth=25; c.strokeStyle=ink; c.stroke();
      c.lineWidth=17; c.strokeStyle='#c5baef'; c.stroke();
    }
    oval(wrist-10,height+1,14,12,ivory(height-11,height+13),4);
    put(wrist,height,angle);
    // 振り抜く瞬間だけ奥行き方向に針が傾く。
    put(0,0,0,1,1-.27*cast);
    p('M-5 2L-9 -78Q-10 -94 0 -94Q10 -94 9 -78L5 2L0 45Z',foil(-9,0,9,0),4.5);
    oval(0,-79,3.4,9,ink);
    const taut=Math.max(ready,pull,cast,brace);
    let eye;
    if(pose!==still) {
      // 針穴は手首・姿勢・左右反転を反映済みの盤面座標に戻す。
      const m=c.getTransform(), unit=660/c.canvas.width;
      eye=[(m.e-79*m.c)*unit,(m.f-79*m.d)*unit];
      if(taut) {
        glint(0,-79,(16+wind*4)*taut,'#ffe062');
        glint(0,-79,10*taut,white);
      }
    }
    if(taut<1){
      c.save(); c.globalAlpha*=1-taut;
      l('M0 -79C28 -82 38 -51 28 -20Q15 32 56 24',ink,5);
      l('M0 -79C28 -82 38 -51 28 -20Q15 32 56 24','#ffcc53',2.8);
      pop();
    }
    glint(7,-57,10+3*wind,white);
    pop();
    oval(-1,-3,10.6,10,'#ffd8ac',4);
    l('M4 -6H9M3 -1H8','#ce7451',1.8);
    pop();
    pop();
    return eye;
  }

  const steel=(x,y,xx,yy)=>grad(x,y,xx,yy,'#155278','#4fc8c8','#d1ffef','#38b6bf','#104776','#0b2148');
  function greaves(color) {
    for (const s of [-1,1]) {
      put(97+s*25,156,s*-.12,s,1);
      p('M-14 0H17L18 9Q35 14 32 29Q14 34 -16 29Z',color,5);
      p('M-13 6H16L14 14L1 20L-13 13Z',color,3.5);
      l('M-10 24Q8 29 28 24',gold,2);
      l('M17 15L23 18',light,3);
      pop();
    }
  }
  function knight(t,bob,power,hit,blink,{wind=0,drive=0,launch=0,d}) {
    const plume=sin(t*2.4), mail=steel(45,119,52,176);
    greaves(mail);
    put(0,bob);
    p('M69 106H121Q136 134 134 162Q105 173 58 159L51 133Z',mail,5);
    p('M67 129L94 143L121 125L115 151L95 160L74 153Z',foil(77,121,98,161),3);
    p('M113 104Q150 92 156 128L122 141L111 113Z',steel(130,99,150,143),5);
    l('M126 134L152 126',gold,4);
    put(0,bob*.55);
    // 兜の房は大きな流線形を作り、横からでも槍と区別する。
    put(82,45,.06*plume-.19*power+.21*wind-.25*drive);
    p('M9 3Q1 -56 -52 -29Q-43 -29 -41 -27Q-71 -20 -74 8L-58 -2Q-63 5 -61 13Q-33 -20 -15 6Z',
      grad(-54,-27,-43,6,'#46fff0','#16bbb5','#087393','#273271'),5);
    p('M-59 -13Q-25 -46 0 -16Q-27 -33 -59 -13M-54 -9Q-22 -28 -10 -9Q-24 -21 -54 -9','#a4fff0');
    pop();
    p('M65 47L64 27L92 23L99 42Z',foil(58,24,90,28),4.5);
    p('M28 79Q25 34 85 35Q146 34 146 87L133 117L99 131Q55 123 33 112Z',steel(44,31,69,106),5.5);
    l('M45 54Q59 41 78 42','#eaffed',4);
    p('M92 34L100 34L113 74L97 85Z',foil(87,62,112,58),3);
    p('M35 73L104 82L144 66L139 105L98 127L39 109Z','#0e1233',4);
    p('M21 69Q38 61 106 76L142 63L145 76L106 88Q65 76 26 82Z',foil(39,65,147,72),4);
    shadeEye(83,94,.87,blink,-.16);
    shadeEye(126,92,.8,blink,.19);
    p('M54 96L106 112L143 94L140 117L106 135L54 120Z',steel(50,111,149,111),4);
    l('M105 113V131M94 113L94 125M82 109V122M117 110V123M128 105V117',ink,3);
    p('M32 70L54 80L54 114L34 125L25 98Z',steel(30,75,44,121),4);
    dot(40,84,8,foil(32,77,49,90),3.2);
    pop();

    // 押し出し用の大盾と穂先の長いランス
    put(46+power*5+13*wind-6*drive,146-13*wind+4*drive,-.085-.07*power-.16*wind+.24*drive,.89);
    p('M0 -54Q19 -39 42 -39L42 -5Q39 32 0 53Q-39 32 -42 -5L-42 -39Q-18 -39 0 -54Z',foil(-40,-42,36,31),5.7);
    p('M0 -43L33 -30Q39 16 0 42Q-37 16 -33 -30Z',steel(-33,-42,15,26),3.5);
    p('M0 -41V39Q34 14 32 -29Z','#142b6c96');
    p('M-27 -17L-11 -13L0 -30L11 -13L27 -17L17 -3L7 1L0 30L-7 1L-17 -3Z',foil(-24,-19,17,17),3);
    gem(0,-5,9);
    for(const s of [-1,1])dot(35*s,-32,3.5,light,1);
    pop();
    put(165+power*2-14*wind,141+5*wind,.038+.025*plume+.045*power-.11*wind+launch*(d===0?-.3:d===2?2.74:1.4));
    // 槍を構え直し、発射中の穂先は技の描画へ引き継ぐ。
    if(launch<1) {
      put(0,0,0,1-.3*launch,1-.98*launch);
      p('M-5 -75H5V42H-5Z',foil(-7,0,10,0),4);
      p('M0 -114L20 -65L9 -70L0 -56L-9 -70L-20 -65Z',steel(-18,-81,17,-81),5.5);
      p('M0 -103L1 -66L-10 -78Z',white);
      p('M-14 -52H14L5 -40H-5Z',foil(-14,-52,14,-52),4);
      pop();
    }
    oval(-5,0,18,15,steel(-6,-15,-6,16),5);
    l('M-6 -4H11M-6 4H11',ink,3.2);
    pop();
    pop();
  }

  function witch(t,bob,power,hit,blink,{wind=0,drive=0,d}) {
    const flicker=sin(t*4), ember=sin(t*7), drift=sin(t*2.3);
    put(0,bob*1.7);
    // 袖口、スカート、くるりと反る小さな靴。
    p('M65 151L83 158Q76 196 49 184L41 169Q57 177 65 151M102 155H119Q129 174 143 167L140 183Q115 196 102 155',
      velvet(159,189),4);
    l('M48 178Q58 188 74 177M111 177Q129 187 138 176','#f39a59',3);
    p('M65 114L118 112Q122 144 146 154L124 165L112 159L98 174L81 162L58 171L54 158L27 160Q52 137 65 114Z',
      grad(55,129,110,174,'#b63762','#fa773c','#de3540','#7e1645'),5);
    p('M70 122L112 117L124 152L98 165L65 152Z',velvet(132,167),3);
    l('M68 146L97 158L116 147',gold,3);
    p('M69 95Q53 123 73 149Q46 161 37 131Q21 133 23 115Q37 119 43 98Z',
      grad(50,101,54,152,'#581444','#c53154','#ff7834','#ffcc61'),4);
    p('M45 123Q45 148 65 144Q55 141 59 119Q55 136 45 123','#ffd780');
    oval(94,98,51,38,grad(93,86,91,137,'#110d2a','#291433','#6c295c'),4.5);
    shadeEye(77,106,1,blink,-.05);
    shadeEye(117,104,.91,blink,.04);
    l('M92 119Q97 124 102 118','#ffe9c9',2.9);
    oval(64,119,7,3,'#ea7196');
    oval(137,115,6,3,'#ea7196');

    put(94,84,-.033*drift-.059*power+.13*wind-.12*drive);
    // 大きな折れ帽子。先端に房とともに火のしずくを下げる。
    p('M-64 -12C-39 -47 -34 -54 -9 -76Q15 -59 52 -17Z',
      grad(-50,-67,27,-10,'#ffba68','#fd6b35','#cf1748','#5c1846'),5.5);
    p('M-22 -44Q-13 -68 -6 -67L-2 -64Q-15 -58 -22 -44M4 -64Q27 -46 33 -32L26 -30Q21 -49 4 -64','#ffa446');
    p('M-45 -31Q5 -23 39 -39L52 -18L-63 -6Z',velvet(-36,-5),4);
    l('M-44 -29Q-9 -24 38 -36',gold,3);
    p('M-9 -76Q-61 -71 -61 -39Q-53 -48 -27 -45Q-17 -69 -9 -76Z',
      grad(-52,-66,-44,-41,'#ffbd5a','#ff7b33','#b51846'),4.3);
    l('M-52 -49Q-45 -60 -30 -63',light,2.5);
    p('M-53 -19Q-4 -7 48 -26Q69 -26 76 -10C47 -4 11 12 -51 8Q-84 7 -89 -6Q-76 1 -53 -19Z',
      grad(-33,-24,-25,10,'#f95a43','#da2741','#811338','#3b1239'),5.5);
    l('M-80 -3Q-69 13 26 -3Q62 -14 69 -12','#ffcc63',3.7);
    l('M-69 -6L-50 -14L-39 -12','#ff9c53',3.5);
    gem(10,-21,14);
    put(-60,-38,.15*drift);
    l('M0 0L-3 20',ink,4);
    dot(-2,13,5,gold,2.3);
    glint(-3,22,8,'#ffec95');
    pop();
    pop();

    // 炎を掌の上に集める。放った瞬間に小さな種火を残し、帽子と袖が跳ねる。
    put(153-7*wind+7*drive,150-5*power-10*wind+drive*(d===0?-22:d===2?14:0),-.2*wind+.16*drive);
    p('M-10 -19Q-37 -10 -25 9L-12 20Q17 11 19 -12Z',velvet(-9,16),4.6);
    l('M-6 12Q7 4 10 -10',gold,4);
    oval(4,-7,18,10,'#f9945c',3);
    put(6,-12,.035*flicker,.93-power*.07+.28*wind-.53*drive,1+.045*ember+.14*power+.31*wind-.74*drive);
    p('M-2 3C-35 2 -39 -23 -20 -48Q-23 -29 -15 -34C-5 -43 -21 -59 6 -75Q-3 -55 13 -44Q22 -33 20 -25Q27 -31 24 -45C52 -19 28 7 -2 3Z',
      grad(8,-58,5,4,'#ffe570','#ff862e','#ff3221','#c21840'),4.8);
    p('M0 0Q-26 -3 -16 -26Q-13 -16 -8 -19Q1 -26 -2 -42Q11 -34 10 -21L18 -24Q24 -11 13 -4Q4 0 0 0',
      grad(0,-40,0,1,'#ffb632','#ffe45d','#fffcaf'));
    p('M-6 -5Q-13 -10 -7 -16L-4 -13L1 -24L7 -13Q9 -5 0 -4Z',white);
    glint(24,-62+drift*6,7,'#ff9c1a');
    pop();
    pop();
    pop();
  }

  function spider(t,bob,power,hit,blink,{wind=0,drive=0}) {
    const wave=sin(t*2.1);
    put(0,bob*.65+1);
    // 後脚の間に張った巣。
    p('M35 21Q35 64 15 90L100 123L185 90Q164 67 165 21Q130 50 100 5Q70 50 35 21Z',
      grad(50,39,48,111,'#3a2969','#703892','#22184c'),4);
    l('M19 88L100 76L181 88M35 24L100 76L165 24M100 76V5M31 54Q56 58 60 31M169 54Q144 58 140 31M32 68Q59 70 73 31M168 68Q141 70 127 31M32 43Q47 43 50 28M168 43Q153 43 150 28','#d7edff',3.4);
    // 四本ずつの関節。奥の脚ほど動きを小さくする。
    mirror(100,()=>{
      put(46,107,.025*wave-.09*wind+.18*drive);
      p('M-12 -6L23 -42L24 -74L42 -40L12 19Z',velvet(-70,9),5.2);
      p('M22 -28L30 -38L29 -58L37 -41L31 -31Z','#dab1ff');
      dot(27,-38,7,gold,3);
      pop();
      put(46,119,.065*wave-.16*power+.25*wind-.2*drive);
      p('M0 -14L27 -38Q56 -33 45 23L27 -13L6 12Z',velvet(-36,23),5);
      l('M22 -29L34 -29L40 -8','#c584ff',4);
      oval(29,-26,9,7,foil(25,-31,34,-20),3);
      pop();
    });
    oval(100,76,44,52,grad(106,17,107,109,'#de96ff','#9559c6','#351b62','#1a1530'),5.6);
    p('M63 60Q68 38 88 32L76 44L86 39Q71 51 63 60M135 55Q129 37 114 33Q129 45 128 51','#ffddfb');
    p('M63 62L83 56L100 29L117 56L137 62L121 76L100 66L79 76Z',foil(87,34,97,74),4);
    gem(100,52,11);
    mirror(100,()=>{
      put(49,132,-.03*wave-.1*power+.31*wind-.22*drive);
      p('M-9 -9L22 -21Q51 -17 42 42L29 21L20 1L-6 14Z',velvet(-16,37),5);
      l('M23 -15Q39 -11 41 34','#ca8bf9',4);
      p('M31 20L41 24L42 39Z',gold);
      dot(26,-9,9,foil(23,-21,34,-5),3.4);
      pop();
    });
    // ビロードの顔と六つの瞳。
    put(0,bob-4*power+7*wind-5*drive);
    p('M42 115L31 96L51 99Q45 72 74 69Q100 60 114 70Q142 64 149 96L167 90L156 112Q166 157 104 165Q33 164 42 115Z',
      grad(100,72,100,158,'#934db0','#311e61','#1c103e','#542e7a'),5.7);
    mirror(100,()=>{
      p('M13 87Q32 67 44 91Q29 81 13 87','#dc9aff');
      dot(37,98,6.5,'#ff7697',2.9);
      dot(17,89,5.7,'#ffbcaa',2.5);
      oval(24,123,19,23,'#150e2a',3.4,'#914299');
      shadeEye(24,122,1.34,blink,.06);
      p('M10 151Q11 175 24 173L25 152Z',ivory(144,177),3.6);
    });
    l('M94 142Q100 148 106 142','#fcb0d7',2.5);
    pop();
    mirror(100,()=>{
      put(51,151,-.32+.12*wave+.46*power+.48*wind-.82*drive);
      p('M-16 7L-9 -9Q8 -17 19 -6L17 17L1 36L-2 10Z',velvet(-14,34),5);
      l('M-3 -7L13 -7L15 14','#dcadff',3.7);
      p('M1 23L16 9L15 18L3 32Z',foil(7,8,14,26),2);
      pop();
    });
    // 吐いた糸としずく
    put(100,147+7*wind-5*drive,.09*wave+.14*power,1,1-.45*wind+.15*drive);
    l('M0 0C19 10 -16 14 1 21L0 30',ink,7);
    l('M0 0C19 10 -16 14 1 21L0 30','#ddffff',3.5);
    gem(0,33,6.8,true);
    pop();
    pop();
  }

  function fox(t,bob,power,hit,blink,{wind=0,drive=0,d}) {
    const sway=sin(2.7*t);
    // 鏡の長い柄と反対側に尾を流す。
    for (let i=0;i<3;i++) {
      put(92,152,-.51*i-.041+sin(t*3+i)*.038-power*.025+(.21-.2*i)*drive+.13*wind,.785-i*.133+.15*drive);
      p('M-8 10C-39 9 -80 -8 -74 -56Q-72 -97 -91 -110Q-41 -99 -33 -55Q-30 -28 0 -24Z',
        ivory(-90,3),5);
      p('M-76 -58L-65 -71L-59 -55L-42 -73Q-55 -94 -86 -106Q-70 -83 -76 -58Z',
        grad(-69,-107,-58,-52,'#fff3ac','#ff7c42','#d7204d'),2.5);
      l('M-61 -48Q-54 -33 -42 -28M-65 -38Q-59 -21 -35 -13','#ffeeac',3.6);
      pop();
    }
    p('M78 118Q42 166 58 181Q86 197 132 180L123 123Z',ivory(125,187),4.5);
    for(const side of [-1,1]) {
      put(98+side*18,162,-.09*side,side,1);
      p('M-11 -6L13 -4L12 11Q24 21 11 26H-8Q-15 25 -11 -6Z',ivory(6,25),4);
      l('M-9 4L9 6','#e84144',4);
      pop();
    }
    put(0,bob);
    p('M49 114L44 143L62 139L56 162L88 153L100 167L117 146L135 159L146 113Z',ivory(119,158),4.5);
    p('M48 109L62 138L99 146L134 140L143 113Z',
      grad(50,133,140,133,'#b51745','#ff7231','#a31449'),3);
    gem(99,145,11);

    put(0,.5*bob-3*power);
    // 長い耳の炎のような模様と、跳ね上がる紅化粧。
    mirror(96,()=>{
      put(42,64,.045*sway-power*.08+.22*wind-.06*drive);
      p('M-33 -6Q-27 -25 20 -52Q32 -4 12 17Z',ivory(-41,10),5.5);
      p('M-20 -8L15 -39Q16 -11 8 2L2 -9L-5 -1Z',grad(10,-32,0,4,'#fd8c52','#ff4158','#991333'),2.4);
      pop();
    });
    p('M36 95Q38 42 97 42Q147 41 154 87L167 79L161 102L171 100L154 116L155 123L121 128Q95 149 71 129Q44 128 28 110L37 108L23 85Z',
      grad(96,43,102,136,'#fff4bd','#fffef7','#ffe6c9','#e1a88c'),5.4);
    p('M50 73Q65 47 98 46L88 54L98 53L81 61Q70 59 50 73M30 103Q55 112 68 108Q61 116 73 126L54 121L60 124Q46 121 30 103',white);
    mirror(98,()=>{
      p('M12 87Q24 73 49 75L56 67Q55 85 43 90Q47 93 54 91Q39 99 13 101Z','#d82948');
      put(26,94,-.24,.95,blink);
      p('M-19 2Q-9 -11 14 -11L24 -14Q21 -2 12 2Q0 17 -16 9Z',ink,3.7);
      oval(0,1,8.4,10,grad(0,-9,0,10,'#e52666','#ffc0af','#ff4593'));
      oval(0,.5,2.4,8,ink);
      dot(-4,-5,3.4,white);
      pop();
      p('M26 111L53 100L46 110ZM32 115L44 112L41 118Z','#f44f43');
    });
    p('M91 109Q98 105 105 109Q99 123 91 109Z',ink);
    l('M89 118Q93 123 98 116Q103 123 109 117',ink,2.2);
    p('M97 51L106 64L97 81L87 64Z','#e82941',2.4,'#a51842');
    glint(97,64,8);
    pop();

    // 天空を映す鏡。真鍮の枠の中で星がまたたく。
    // 鏡の面を傾けて光を反射する。
    put(163,138-12*wind+(d===0?-20:7)*drive,.062+.032*sway-.07*power-.27*wind+.33*drive,1-.47*wind,1);
    p('M-6 -11L6 -11L6 37L-6 42Z',foil(-5,9,9,9),4);
    oval(0,-39,28,35,foil(-22,-59,18,-22),5);
    oval(0,-39,21,28,grad(-15,-60,9,-15,'#142f9d','#81fbff','#0faed6','#6552b9'),3);
    p('M-15 -52L1 -64H8L-17 -29L-16 -40L-10 -48ZM-7 -15L17 -50L18 -40L2 -14Z','#effffb99');
    glint(-8+14*drive,-40-6*drive,9+3*sway+11*drive,white);
    gem(0,-73,6);
    oval(-11,10,15,12,ivory(-5,22),4);
    l('M-5 5L0 8M-8 11L-4 14','#bb8258',2.4);
    pop();
    pop();
  }

  // 月兎。右耳の月に針を留める。耳の根元は頬の後ろに隠し、片耳だけ少し遅れて揺らす。
  function moonPin(wind,launch) {
    put(0,0,.48-.34*wind);
    if(launch<1){
      c.save();
      c.globalAlpha*=1-launch;
      put(0,0,.42);
      p('M0 -36Q11 12 5 23Q0 29 -5 23Q-11 12 0 -36Z',foil(-4,0,5,0),2.8);
      l('M0 -25L1 6',light,1.8);
      oval(0,20,1.8,4,ink);
      pop();
      pop();
    }
    p('M9 -17C-1 -6 5 7 19 7C7 28 -23 14 -15 -7Q-10 -18 9 -17Z',
      foil(-17,-15,15,13),3.8);
    l('M-10 -5Q-12 7 1 12',light,2.8);
    glint(10,-5,7+6*wind,white);
    pop();
  }
  function hareEar(side,t,wind,drive,launch,react) {
    const near=side===1;
    const ripple=sin(t*3+side*.8);
    const twitch=Math.max(0,sin(t*1.65+side*.52))**18;
    const angle=(near?.18:.32)+ripple*.04+.12*twitch+.62*wind-.14*drive+.28*react;
    put(98+side*19,88,angle*side,side*.83,1.09-.12*wind-.12*react);
    p('M-12 11C-29 -23 -23 -74 0 -77C28 -80 25 -28 12 7Z',ivory(-71,4),5.6);
    p('M-9 -4C-19 -28 -13 -64 1 -64Q18 -62 8 -8Z',
      grad(0,-61,0,-7,'#ff648a','#ff9ea8','#ffe4cd'),2.9,'#ae5591');
    l('M-6 -42Q-5 -54 0 -55','#fff3e2',3.8);
    p('M-14 -29L-2 -17L7 -31L11 -22L20 -36L15 -10L-13 0Z',white);
    if(near){
      p('M-18 -53Q-4 -39 21 -41L20 -30Q-6 -27 -19 -43Z',velvet(-54,-29),3.5);
      l('M-16 -49Q-2 -37 19 -38',gold,3);
      put(20,-36,-.38,1.15,.91);
      moonPin(wind,launch);
      pop();
    }else{
      l('M-18 -38Q-4 -25 18 -29',ink,8);
      l('M-18 -38Q-4 -25 18 -29',gold,4);
    }
    pop();
  }
  function hareEye(x,y,side,blink) {
    put(x,y,-.07*side,side,blink);
    p('M-14 5Q-16 -18 3 -18Q15 -14 20 -20L16 -12L21 -13L15 -5Q16 14 3 16Q-11 18 -14 5Z',ink);
    oval(0,1,11.5,13.8,grad(0,-10,0,15,'#5b154c','#d71169','#ff8b7a'));
    oval(-1,-2,6.8,10,ink);
    l('M-6 9Q0 15 7 9','#ffdfa8',2.8);
    dot(-5*side,-7,5,white);
    dot(5*side,4,2.4,'#fff2bd');
    pop();
  }
  function hare(t,bob,power,hit,blink,{wind=0,drive=0,launch=0,react=0,d}) {
    const hop=drive*(d===2?1:-1);
    const sway=sin(t*2.8+.4);
    // 踏み込む前に腰を落とす。白い尾とマントの裾は耳の動きと逆に持ち上がる。
    put(40,155+3*sway-7*wind-5*drive);
    p('M-6 -17Q-22 -24 -21 -6Q-34 2 -21 13Q-19 28 0 20Q18 24 22 6Q30 -8 13 -15Q8 -27 -6 -17Z',
      ivory(-16,23),4.7);
    pop();
    oval(96,150,49,34,ivory(120,183),5);
    for(const side of [-1,1]){
      put(99+side*30,175,.34*side,side,1);
      oval(0,0,18,15,ivory(-10,17),4.5);
      l('M0 6L2 11M7 4L10 9','#c87e95',2.8);
      pop();
    }
    put(0,bob+5*wind+6*hop);
    put(80,134,-.14*sway+.22*wind+.16*drive);
    p('M0 -18Q-32 16 -63 -6Q-51 26 -27 24L-38 31Q-6 39 10 13Z',velvet(-12,32),4.7);
    l('M-52 6Q-39 20 -12 20',gold,3.6);
    glint(-34,10,6);
    pop();
    p('M49 115Q44 150 63 170L80 161L101 173L124 160L140 169Q154 148 151 116Z',
      grad(40,152,148,124,'#3d2e88','#8368d9','#524499','#302869'),5);
    l('M57 150L64 164L79 155L101 167L125 154L139 162L142 154',gold,3.6);
    put(98,109,-.046*sway-.12*wind+.06*hop-.11*react);
    c.translate(-98,-109);
    hareEar(-1,t,wind,drive,launch,react);
    hareEar(1,t,wind,drive,launch,react);
    // まんまるの頬と小さな口。耳と顔を別々に動かしても目線は技の先に残す。
    put(3,16,0,.97,.91);
    p('M37 101Q39 67 79 62L71 53Q87 51 99 59Q107 47 123 51L116 61Q159 67 161 101Q181 123 151 139Q134 151 99 149Q60 151 41 137Q17 119 37 101Z',
      grad(0,57,0,150,'#e9dcff','#fffcf1','#fffcee','#dfccf2'),5.5);
    p('M43 92Q48 74 79 68L87 69Q53 79 43 92M85 57L101 64L111 55L107 67L91 76Z',white);
    mirror(100,()=>{
      oval(45,121,11,5.5,'#ffabba');
      l('M40 123L42 119M47 123L49 119','#df6681',2.4);
    });
    hareEye(70,102,-1,blink);
    hareEye(134,102,1,blink);
    p('M96 117Q103 113 109 117Q104 128 96 117Z','#72344f',2);
    l('M90 123Q96 132 103 122Q109 131 116 123',ink,3);
    p('M89 72Q100 80 115 70Q109 86 102 88Q95 85 89 72Z','#9071d5');
    glint(102,73,8,light);
    pop();
    pop();
    for(const side of [-1,1]){
      put(100+side*(39+wind*6)+drive*9,151+drive*(d===0?-12:d===2?13:-5),side*.45);
      oval(0,0,13,15,ivory(-10,16),4);
      l('M-4 -10L-4 -6M2 -11L2 -7','#ca84a1',2.6);
      pop();
    }
    gem(101,151,11.5);
    pop();
  }
  function lord(t,bob,power,hit,blink,{wind=0,drive=0}) {
    // 影の主は左右対称。冠、角、合わせた両手、四方向の刃を持つ紋。
    const wave=sin(2.3*t);
    put(0,-1+power*.5);
    put(100,0,0,1+.12*drive,1+.018*wave);
    p('M-62 95Q-71 140 -91 166L-68 163L-79 177Q0 188 79 177L68 163L91 166Q71 140 62 95Z',
      grad(0,110,0,181,'#5e2257','#c5285b','#69183a','#310f35'),5);
    l('M-68 174Q0 184 68 174M-82 161L-66 157M82 161L66 157',gold,3);
    pop();
    greaves(velvet(160,186));
    put(0,bob);
    p('M60 107H140L150 146L100 173L50 146Z',velvet(109,160),5);
    mirror(100,()=>{
      put(33,117,.2*wind-.38*drive);
      c.translate(-33,-117);
      p('M33 104L59 96Q79 99 88 138L70 134L75 150Q43 146 30 131Z',velvet(100,149),5);
      p('M41 107Q69 100 82 133L69 126Q61 116 41 116Z',foil(44,101,82,133),2.5);
      l('M44 130L69 144','#c192ef',4);
      p('M30 106Q53 128 37 157L7 145Z',foil(17,118,42,148),4);
      pop();
    });

    put(0,bob*.36+power*3+9*wind-11*drive);
    mirror(100,()=>{
      put(61,91,.035*wave+.24*drive);
      p('M-10 16Q-7 6 21 0L11 -11Q38 -29 25 -53Q18 -20 -19 -25L-35 -4Z',
        grad(3,-52,6,9,'#b885ff','#453167','#151230','#892758'),5);
      p('M-9 -2L17 -14L7 -18Q20 -23 24 -40Q11 -20 -17 -19Z','#b780e1');
      l('M-5 7L13 1',gold,3);
      pop();
    });
    p('M39 72Q50 45 100 42Q152 45 161 72L151 111L100 142L49 111Z',
      grad(100,60,100,137,'#423567','#1a122e','#361b42'),6);
    p('M46 73Q69 83 100 81Q131 83 154 73L141 109L100 125L59 109Z','#0d0c23',3.3);
    mirror(100,()=>{
      p('M0 97L50 73L43 112L0 135Z','#291850');
      p('M8 95L38 83L30 105L12 110Z','#a60e58',3);
      put(21,97,0,1,blink);
      p('M-13 1L16 -12L9 9L-8 13Z',grad(0,-6,0,11,'#ff4998','#fff6a0','#fe2d97'));
      p('M-4 -2L0 -4L-1 8Z',ink);
      pop();
      p('M0 133L9 106L36 102L54 85L49 113Z',velvet(92,134),3.4);
      l('M5 124L41 110L48 99',gold,3.8);
      l('M9 128L41 116','#936ed8',2.5);
    });
    p('M87 81L100 65L113 81L100 123Z',foil(90,81,107,81),4);
    p('M100 86L107 85L100 114Z','#72275e');

    // 三本の大きな頂点と、遠くからも分かる紅玉。
    p('M40 72L27 21L69 48L100 8L131 48L173 21L160 72L100 95Z',
      grad(100,16,100,89,'#fff1a3','#ffcc67','#a9542c','#ffe995','#d88b43'),5.6);
    p('M49 60L39 39L73 60L100 24L127 60L161 39L151 60L100 80Z',
      grad(0,32,0,80,'#8f103d','#e43371','#5b194b'),3.4);
    p('M37 63L57 62L100 78L143 62L163 63L156 83L100 97L44 83Z',foil(87,63,96,94),4);
    l('M46 74L85 83M154 74L115 83','#fffbd9',4);
    gem(100,62,20);
    glint(91,51,8+wave*2,white);
    for(const x of [28,172]) dot(x,21,7.4,foil(x-5,15,x+7,28),4);
    pop();

    mirror(100,()=>{
      put(42+4*power-22*wind+25*drive,147-4*power+4*wind-11*drive,.3-.49*drive);
      oval(0,0,16,17,velvet(-17,17),4);
      l('M-8 -7L7 -6M-8 0L7 1','#bd8aea',2.6);
      pop();
    });
    put(100,142,Math.PI*(.5*power-.21*wind),1+.33*drive);
    p('M0 -24L9 -9L28 0L9 9L0 24L-9 9L-28 0L-9 -9Z',foil(-7,-16,3,22),4.3);
    dot(0,0,9,'#321337',2.2);
    glint(0,0,6+9*wind,wind?'#fff4d6':'#f874a8');
    pop();
    pop();
    pop();
  }

  // 四本の枝先を持つ角冠。実体と分身で同じ形を使い、光も飛び出す位置も枝先に置く。
  function antlers(t,wind,drive,launch,spirit=false) {
    const glowAt=wind+.45*drive;
    const points=launch||wind||drive?[]:null;
    for(const side of [-1,1]){
      // 番号札と「休」の間に四つの灯を残す。頭巾の上へ出る分身は左右に大きく開く。
      const fan=spirit?.15*drive-.19*wind:-.17-.095*wind+.21*drive;
      put((spirit?26:21)*side,0,side*(.025*sin(t*2.1)+fan),side*(spirit?1:.86),1-.18*wind);
      const branch='M-8 4Q-3 -6 1 -11Q-8 -27 4 -48Q4 -29 12 -20Q26 -27 35 -37Q37 -11 16 -6L6 6Z';
      if(spirit){
        rim(branch,-42,6);
        l('M-1 2Q4 -7 11 -12Q25 -16 31 -27M9 -12Q2 -21 2 -31',thread,3.8);
      }else{
        p(branch,grad(0,-45,0,5,'#fff5ae','#ffc04f','#e6792d','#ffdf68','#a65235'),5);
        l('M-2 1Q3 -9 10 -13Q23 -17 30 -27M7 -12Q-.5 -20 1 -33',light,3);
      }
      // 内側から上と下、外側から左右の光が跳ぶ。姿勢や画面倍率を戻して演出へ渡す。
      for(const inner of [true,false]){
        put(inner?4:35,inner?-44:-36,inner?-.08:.44);
        p('M0 -12Q-15 2 0 10Q15 2 0 -12Z',spirit?thread:foil(-8,-9,9,-1),4);
        p('M0 -6L4 1L0 6L-4 1Z',spirit?glow:'#ffffed');
        if(points){
          const m=c.getTransform(), unit=660/c.canvas.width;
          const left=m.a<0;
          points[inner?(left?0:2):(left?3:1)]=[m.e*unit,m.f*unit];
          glint(0,0,glowAt*24,spirit?glow:gold);
          glint(0,0,glowAt*17,white);
        }
        pop();
      }
      pop();
    }
    return points;
  }

  function grove(t,bob,power,hit,blink,{wind=0,drive=0,launch=0},bow,skill,ally) {
    const leaf=(a,b)=>grad(0,a,0,b,'#b1ffd9','#37b795','#116767','#152f4a');
    const wave=sin(2.1*t);
    // 解放の冠が顔の前に上がるまでに目を閉じ、一礼する。
    const nod=sin(Math.min(1,bow*2.7)*Math.PI/2);
    put(100,0);
    // 外套の裾と、石畳を踏む小さな割れ蹄。
    put(0,2*wave,0,1+.09*drive,1);
    p('M-47 102L-85 170L-61 163L-66 177Q0 186 66 177L61 163L85 170L47 102Z',velvet(113,184),5);
    l('M-73 161L-56 155L-60 171Q0 179 60 171L56 155L73 161',gold,3);
    pop();
    mirror(0,()=>{
      put(27,160);
      p('M-17 -5L10 -3Q30 5 28 22Q2 31 -18 24Z',grad(-8,-9,7,30,'#f29d62','#762a3a','#28162e','#614565'),5);
      l('M-13 5L17 -1',gold,5);
      l('M11 26L9 15M20 14L24 16',ink,3);
      pop();
    });
    put(0,bob+5*wind-4*drive);
    p('M-46 103Q-46 136 -40 152L0 174L40 152Q46 136 46 103Z',leaf(109,169),5);
    l('M-36 147L0 166L36 147',gold,4);
    // 二枚の肩当ては新芽のように開き、発射で葉脈を見せる。
    mirror(0,()=>{
      put(39,116,.2*wind-.33*drive-.04*wave);
      p('M-12 4Q36 10 45 45Q7 45 -12 4Z',leaf(23,56),5);
      p('M-8 4Q24 -18 53 28L31 25L37 34Q2 32 -8 4Z',leaf(7,41),5);
      l('M-3 7Q20 10 42 23M15 12L18 19',gold,3.2);
      pop();
      put(43-9*wind+17*drive,146-6*wind-11*drive,-.2+.4*drive);
      oval(0,0,15,16,velvet(-15,18),4.5);
      l('M-11 -4L12 -6M-10 3L9 1',gold,3.4);
      pop();
    });
    put(0,92+bob*.4+10*wind-5*drive+17*nod,-.024*wave,1,1-.14*nod);
    mirror(0,()=>{
      put(43,-7,.04*wave-.07*drive+.13*wind+.24*nod);
      p('M-3 -16Q21 -39 49 -31Q43 4 2 8Z',grad(22,-33,30,8,'#f9c17b','#ab5241','#722944'),5);
      p('M1 -9Q20 -27 40 -25Q28 -3 3 -2Z',grad(8,-16,37,-20,'#c84b5a','#ffb198'),3);
      glint(32,-17,7);
      pop();
    });
    // 栗色の毛と白い頬。番人のまなざしは険しく、小さな鼻先は丸く。
    p('M-58 1Q-56 -42 0 -42Q56 -42 58 1L66 13L55 12Q58 25 59 25Q39 40 0 42Q-39 40 -59 25Q-58 25 -55 12L-66 13Z',
      grad(0,-39,0,36,'#5a2544','#c85f37','#f1a75f','#a94732'),5.3);
    mirror(0,()=>{
      p('M-3 18L4 -6Q29 -32 50 -16L44 -5L55 2L42 12L55 18Q49 31 -3 36Z',ivory(-12,40));
      put(28,3,.16,1,Math.max(.06,blink*(1-nod)));
      p('M-18 3Q-15 -13 13 -16L18 -20L16 -8Q16 11 0 15Q-11 17 -18 3Z','#411838');
      oval(0,0,12,15,ally?grad(0,-15,0,16,'#173446','#0ea289','#bbffb2'):grad(0,-15,0,16,'#3b113a','#cd1863','#ff7a7e'),3);
      oval(-1,-1,5,11,'#2b1133');
      dot(-4,-6,4.3,white);dot(5,6,3,'#fff7b1');
      pop();
      if(nod>.48||blink<.35)l('M15 4Q26 14 42 3',ink,4);
      else l('M14 -4L42 -15',ink,4);
      l('M38 19L42 16M46 17L48 15','#df8075',2.8);
    });
    oval(0,23,19,14,'#fffbe9');
    p('M-8 18Q0 14 8 18Q4 26 0 25Q-4 26 -8 18Z',ink,1.8);
    l('M-5 19L0 18','#ddaa9f',2);
    l('M0 24L0 29',ink,2.8);
    put(0,-32);
    const points=antlers(t,wind,drive,launch);
    pop();
    p('M-52 -38L-18 -35L0 -55L18 -35L52 -38L38 -19L0 -5L-38 -19Z',foil(0,-53,0,-7),5);
    p('M-41 -31L0 -22L41 -31L30 -21L0 -12L-30 -21Z','#432349',2.5);
    gem(0,-28,16,ally);
    glint(-6,-35,8+2*wave,white);
    pop();
    gem(0,143,11,true);
    pop();
    pop();
    return points;
  }

  // 水門守ミオ。二枚の扇は肩の留め金を支点にたたみ、影の刃と同時に開く。
  function floodgate(t,wind,open,spirit=false) {
    const fan='M0 5L2 -72Q21 -80 31 -61Q50 -59 51 -36Q66 -23 58 -2L18 12Z';
    mirror(0,()=>{
      put(37,5,.035*sin(t*2)-.28*wind+.25*open,.95+.06*open-.2*wind,1+.1*open);
      if(spirit)rim(fan,-72,9);
      else p(fan,grad(26,-72,46,7,'#dcffff','#31b3cc','#185491','#152850'),5.2);
      l('M8 -67Q22 -68 28 -55Q43 -54 46 -32Q58 -21 54 -6L18 7',spirit?glow:gold,3.8);
      l('M8 1L29 -56M12 4L47 -33',dusk,6.5);
      l('M8 1L29 -56M12 4L47 -33',spirit?lilac:light,2.9);
      glint(33,-36,6+3*open,spirit?glow:light);
      pop();
    });
  }
  // ふた筋の波をかたどった金冠。両端の雫は首をかしげた後にゆっくり揺れる。
  function tideCrown(t,wind,open,spirit=false){
    const shape='M0 -43C-7 -32 -21 -22 -18 -10Q-38 0 -46 -20Q-28 -18 -38 -32C-56 -44 -74 -10 -46 8L-38 18Q-12 18 0 30Q12 18 38 18L46 8C74 -10 56 -44 38 -32Q28 -18 46 -20Q38 0 18 -10C21 -22 7 -32 0 -43Z';
    if(spirit)rim(shape,-35,30);
    else p(shape,foil(0,-36,2,26),5);
    let drop;
    for(const side of [-1,1]){
      put(0,0,0,side,1);
      p('M3 2Q31 -9 49 0L37 12L5 21Z',spirit?'#7040ab':'#105972',2.7);
      l('M14 9L33 5M44 -27Q55 -26 53 -12',spirit?thread:light,3.1);
      put(54,3,.1*sin(t*2.4-.7)+.26*wind-.47*open);
      l('M0 0V22',ink,7);l('M0 0V21',thread,3);
      dot(0,0,6.2,spirit?glow:foil(-4,-5,4,4),3.4);
      p('M0 11C-5 21 -17 31 0 40C17 31 5 21 0 11Z',spirit?glow:grad(0,14,0,42,'#effffd','#72ebee','#0381ba'),4);
      // 分身の針側の雫。頭の傾きと振り子の動きに糸の先を合わせる。
      if(spirit&&side===1){
        const m=c.getTransform(),unit=660/c.canvas.width;
        drop=[(m.e-3*m.a+27*m.c)*unit,(m.f-3*m.b+27*m.d)*unit];
      }
      glint(-3,27,5+open*7,white);
      pop();
      pop()
    }
    p('M0 -35Q-17 -16 0 -14Q17 -16 0 -35Z',spirit?glow:'#21aebb',2.7);
    dot(-3,-22,2.7,white);
    gem(0,7,13,spirit);
    glint(-6,1,7+3*sin(2*t),white);
    return drop;
  }
  function mio(t,bob,power,hit,blink,{wind=0,drive=0,launch=0,react=0,offer,smile,wave=0,reach=0},bow,skill,ally) {
    const nod=sin(Math.min(1,bow*2.4)*Math.PI*.5);
    // 王城では、水門を小さく閉じてから羽の先で両岸を指す。
    const visit=offer!=null;
    const open=visit?offer:ally?.72:.55*drive+.45*launch+nod;
    // 水鳥の羽衣と、小さな橙色の水かき。
    put(100,0);
    mirror(0,()=>{
      p('M10 174Q16 161 32 166L45 157Q58 164 55 177Q47 185 17 185Z',foil(0,166,0,184),4.8);
      l('M35 181L38 174M46 180L46 173','#873238',3);
    });
    put(0,bob+5*wind-4*drive);
    p('M-37 112Q-55 125 -69 155L-53 155L-58 166Q-25 180 0 178Q25 180 58 166L53 155L69 155Q55 125 37 112Z',
      grad(0,114,0,176,'#2acecc','#114b79','#061e4c','#1973a2'),5);
    l('M-46 162Q0 183 46 162',gold,3.6);
    put(0,117);
    floodgate(t,wind,open);
    pop();
    mirror(0,()=>{
      // 絵本で手を振り返すときだけ、左右の翼を肩から大きく伸ばす。
      put(40+12*reach,131-4*reach,.32*wind-.71*open-(visit?.28*open:0)-wave,1+.72*reach,1+.3*reach);
      p('M-15 -15Q17 -21 35 20L23 17L28 30Q2 31 -15 5Z',ivory(-11,35),4.8);
      l('M19 20L7 12M6 21L0 17','#7456a3',3);
      dot(2,7,10,foil(-3,-5,8,12),3);
      dot(2,7,4,'#205079');
      pop();
    });
    // 目線は左右の岸を交互に追う。刃を返すときだけ正面に戻す。
    const watch=sin(1.12*t)*(1-wind)*(1-launch);
    put(0,91+bob*.3+6*wind-5*drive+16*nod,.055*watch+.08*react,1,1-.16*nod);
    p('M-52 10Q-62 -44 0 -44Q62 -44 52 10L58 14Q44 43 0 44Q-44 43 -58 14Z',
      grad(0,-39,0,35,'#384985','#168fab','#115177','#202449'),5);
    p('M0 -3Q24 -37 44 -11Q55 9 46 15L52 15Q39 41 0 41Q-39 41 -52 15L-46 15Q-55 9 -44 -11Q-24 -37 0 -3Z',
      grad(0,-20,0,41,'#ffebdc',white,'#fff4df','#c3b6e3'));
    l('M-4 -9L0 -6L4 -9','#affefa',2.8);
    for(const side of [-1,1]){
      put(24*side,4,0,side,1);
      oval(10,17,9,5,'#ffa9a0');
      if(smile&&nod>.42)l('M-12 4Q-1 -10 13 3',ink,4.3);
      else if(nod>.42||blink<.3)l('M-12 3Q-1 12 13 1',ink,4.3);
      else{
        put(2.8*side*watch,0,-.09,1,blink);
        p('M-15 6Q-17 -22 11 -14L19 -20L16 -10L20 -12Q15 -2 15 -1Q11 15 0 16Q-10 16 -15 6Z',ink);
        oval(-1,1,11.6,13.6,ally?grad(0,-12,0,15,'#0a3861','#0eb6bc','#a3ffee'):grad(0,-12,0,15,'#771148','#f01861','#ffaba0'));
        oval(-2,-2,6.8,10,ink);
        dot(-5*side,-7,4.6,white);
        dot(5*side,5,2.6,light);
        l('M-5 10Q-1 14 4 11','#ffdc85',2.8);
        pop();
      }
      pop();
    }
    p('M-12 18Q0 4 12 18L0 29Z',grad(0,13,0,26,light,'#ffb439','#ed6942'),3.7);
    l(visit?'M-10 18Q0 25 10 18':'M-10 18L0 19L10 18','#a44538',2.6);
    put(0,-37);
    tideCrown(t,wind,visit?open*.8:launch);
    pop();
    pop();
    put(0,148,Math.PI*.5*drive,1+.15*open);
    p('M0 -20L7 -7L25 0L7 7L0 20L-7 7L-25 0L-7 -7Z',foil(-6,-14,5,19),4);
    dot(0,0,8,'#213065',2.3);glint(0,0,7+6*wind,'#75ffff');
    pop();
    pop();
    pop();
  }

  // こだま鳥と鐘守シラベ。喉と胸の留め具には、今返す技の形を一つ置く。
  // 分身では同じ印を開いた翼の内側に移し、リラのフードに隠さない。
  function refrain(skill,spirit){
    const line=spirit?glow:ink;
    if(skill==='gun'){
      p('M-4 -18Q7 -13 7 -5L11 -10C23 12 4 18 -3 15Q-19 12 -10 -6L-7 -1Q0 -7 -4 -18Z','#ff5737',3,line);
      p('M2 -6Q12 10 0 13Q-9 11 2 -6Z','#ffef87');
    }else if(skill==='hook'){
      p('M0 -16L15 -3L10 12L-10 12L-15 -3Z','#5d46aa',3,line);
      l('M0 -14V2L9 11M0 2L-9 11M-14 -3L0 2L14 -3M-7 -5L0 -10L7 -5L6 5L-6 5Z',white,2.8);
    }else if(skill==='swap'){
      oval(0,-4,12,13,'#ffdfa0',3,line);
      oval(0,-4,8,9,'#16aad1',2);
      l('M-4 -3L1 -9M1 2L6 -4',white,3);
      l('M0 10V16',line,7);
    }else if(skill==='push'){
      p('M-3 16V3L-11 7L0 -18L11 7L3 3V16Z',spirit?lilac:'#799acf',3,line);
      p('M0 -13L7 2L0 -2Z',white);
    }else if(skill==='jump'){
      l('M-13 10Q-2 -26 13 4',line,4);
      p('M13 -4L19 7L10 12L5 4Z',gold,3,line);
    }else if(skill==='crown'){
      // 四方跳ねは独立した四粒。隣を狙う影の刃のひと続きの星と区別。
      for(let i=0;i<4;i++){
        put(0,0,i*Math.PI/2);
        p('M0 -20L6 -12L0 -4L-6 -12Z',spirit?glow:'#16c790',2.6,line);
        pop();
      }
    }else{
      p('M0 -17L5 -5L17 0L5 5L0 17L-5 5L-17 0L-5 -5Z',spirit?lilac:'#8055d2',3.7,line);
      glint(0,0,8,white);
    }
  }
  // 二段の風切羽は音符の返しの形。外側の一拍を内側で返す。
  function songWings(t,wind,drive,launch,spirit){
    const plume='M-8 14C-16 -1 2 -13 10 -18C28 -31 23 -51 42 -62Q53 -31 42 -10Q25 24 -8 14Z';
    mirror(0,()=>{
      for(const inner of [false,true]){
        const beat=inner?launch:drive;
        const fold=.18*sin(4.1*t-(inner?.8:0))+.34*wind-.38*beat;
        put(41-5*wind,inner?10:-4,fold+(inner?.73:0),inner?.76:1,inner?.82:1-.14*wind);
        if(spirit)rim(plume,-62,18);
        else p(plume,grad(18,-54,25,17,'#6fe8ff','#165bb0','#03225b','#293980'),5.5);
        p('M5 3Q38 -16 41 -52Q49 -17 20 1Q9 9 5 3Z',spirit?glow:'#69ffec');
        oval(13,4,10,7,spirit?thread:foil(10,-1,17,14),2.8,ink,-.31);
        pop();
      }
    });
  }
  function songTuft(spirit){
    const quill='M-12 4Q-15 -24 -4 -30Q6 -21 3 -11C10 -32 31 -35 42 -28Q25 -24 24 -14Q23 -1 13 3Z';
    if(spirit)rim(quill,-31,4);
    else p(quill,grad(0,-31,2,5,'#88fdff','#299edd','#223667'),5);
    l('M6 -5Q16 -23 24 -23',spirit?glow:light,3);
  }
  function songbird(t,bob,power,hit,blink,{wind=0,drive=0,launch=0,react=0,d},bow,skill){
    const open=drive+.26*launch,nod=sin(Math.min(1,bow*2)*Math.PI*.5);
    put(100,2*bob+6*wind-6*drive);
    put(0,112);
    songWings(t,wind,drive,launch,false);
    pop();
    mirror(0,()=>{
      put(22,164,-.16+.3*wind-.4*open);
      p('M-5 -9Q27 -3 30 15L15 10L19 21Q-8 19 -10 -1Z',grad(0,-5,0,17,light,'#ffc243','#d64c28'),4.3);
      pop();
    });
    p('M-46 85C-76 144 -50 173 0 176C50 173 76 144 46 85Z',grad(0,100,0,182,'#211734','#253698','#05629b'),5);
    // 吸い込んだ音で白いのどをふくらませ、鳴く瞬間にすぼめる。
    put(0,145,0,1+.11*wind-.06*open);
    p('M-36 -24Q-32 6 -47 14Q0 52 47 14Q32 6 36 -24Z',ivory(-22,36),4.2);
    put(0,5);
    refrain(skill,false);
    pop();
    pop();
    put(0,87+2*wind-7*open+9*nod,.08*sin(t*2.1)+.17*react-.08*wind);
    put(-6,-43,-.18*sin(t*3)-.22*wind+.2*drive);
    songTuft(false);
    pop();
    p('M-61 7C-68 -67 64 -72 61 7L70 3Q69 39 0 48Q-69 39 -70 3Z',
      grad(0,-50,0,42,'#177ebb','#152456','#100d2d','#442985'),5.6);
    p('M0 24Q33 36 63 11Q49 43 0 46Q-49 43 -63 11Q-33 36 0 24Z',ivory(17,51));
    mirror(0,()=>{
      p('M10 -12Q29 -37 53 -16Q33 -19 10 -12Z','#5bdae8');
      oval(42,20,10,5,'#ff8a82');
      if(blink<.3||nod>.3)l('M12 4Q22 16 39 4',white,5);
      else{
        put(26,4+(d===0?-3:d===2?4:0)*drive,-.12,1,blink);
        oval(0,0,16,18,white,3.5);
        oval(-1,1,13,15,grad(0,-14,0,16,'#9c124e','#fb2570','#ffc379'));
        oval(-1,-1,8.5,11,'#290e3b');
        dot(-7,-6,5,white);
        dot(5,5,2.7,light);
        pop();
      }
    });
    p('M0 -12Q-20 -4 -29 -26Q-10 -22 0 -24Q10 -22 29 -26Q20 -4 0 -12Z','#1665ac');
    gem(0,-20,8.3);
    put(0,11,0,1,1+open*.68);
    p('M-12 0L0 15L12 0Z',open>.1?'#ed4762':'#fe9834',3.5);
    pop();
    p('M-13 6Q-1 -10 13 6L0 12Z',foil(-6,2,1,13),3.5);
    pop();
    pop();
  }

  // 吊り環の付いた大きな鐘。金の縁からひとつだけ紅玉の振り子を吊るす。
  function bellCrown(wind,drive,swing,spirit){
    const dome='M-63 7C-40 -4 -58 -45 0 -46C58 -45 40 -4 63 7L57 14Q0 6 -57 14Z';
    const brim='M-65 4Q0 -11 65 4L69 16Q0 6 -69 16Z';
    oval(0,-43,10,12,null,13,dusk);
    oval(0,-43,10,12,null,5,spirit?glow:gold);
    if(spirit)rim(dome,-48,14);
    else p(dome,foil(-47,-16,-4,29),5.7);
    mirror(0,()=>{
      p('M11 -40Q38 -41 47 -5L33 -5Q34 -28 11 -40Z',spirit?lilac:'#b45433');
      l('M9 -35Q21 -28 22 -16',spirit?glow:white,4.8);
      dot(40,-5,4.7,thread);
    });
    p('M-49 -35L-29 -16L0 -34L29 -16L49 -35L44 2H-44Z',
      spirit?'#5d3d9a':grad(0,-28,0,2,'#ff8974','#a82258','#6c184e'),4);
    l('M-37 -21L-29 -11L0 -26L29 -11L37 -21',spirit?glow:gold,3.2);
    if(spirit)rim(brim,-1,17);
    else p(brim,foil(-64,0,59,25),5);
    glint(-41,3,8,white);
    put(0,1,swing+.26*wind-.35*drive);
    l('M0 -5V17',ink,10);
    l('M0 -5V17',light,4);
    gem(0,17,12,spirit);
    pop();
    dot(0,-5,7,spirit?glow:foil(-4,-10,4,0),3.4);
  }
  // 先に片翼を持ち上げ、もう一枚で返す。肩の留め具を中心に回転する外套。
  function choir(t,wind,drive,launch,spirit){
    const cape='M-6 9Q20 -2 55 -34Q65 -9 54 4L58 5Q55 23 43 27L46 32Q29 44 0 38Z';
    for(const side of [-1,1]){
      const note=side<0?wind:drive;
      put(0,0,0,side,1);
      put(36,0,.36-.68*note-.28*launch+.045*sin(t*2-side),1,.92);
      if(spirit)rim(cape,-36,42);
      else p(cape,grad(56,-12,27,40,'#ff9874','#d2395d','#752053','#3b1747'),5.5);
      p('M4 9Q30 -5 51 -24Q48 4 4 15Q37 9 47 1Q40 22 4 21Q35 24 38 22Q19 34 4 27Z',spirit?glow:ivory(-14,41));
      l('M11 34Q24 35 35 31',thread,3);
      pop();
      pop();
    }
  }
  function shirabe(t,bob,power,hit,blink,{wind=0,drive=0,launch=0,react=0,d},bow,skill,ally){
    const nod=sin(Math.min(1,bow*2)*Math.PI*.5),swing=.17*sin(3*t);
    put(100,0);
    mirror(0,()=>{
      p('M8 153Q50 155 53 180Q45 188 10 186Z',velvet(156,184),5);
      l('M19 180Q35 182 44 178',gold,3);
    });
    put(0,bob+6*wind-5*drive);
    p('M-37 104L-61 160Q0 187 61 160L37 104Z',grad(0,129,0,175,'#83204b','#e84666','#f59b72'),5);
    l('M-51 155Q0 174 51 155',thread,4);
    put(0,119);
    choir(t,wind,drive,launch,false);
    pop();
    // 雲色の巻き毛。聞き耳を立てると、鐘と振り子が逆に傾く。
    const listen=.045*sin(2.23*t)+.1*wind-.15*drive+.08*react;
    put(0,93+bob*.35+12*nod,listen,1,1-.14*nod);
    mirror(0,()=>{
      put(44,3,-.09-.23*wind+.43*launch);
      p('M0 -32Q23 -37 22 -20Q43 -12 26 7Q30 25 8 24Q17 40 0 44Q-33 39 -20 10Z',ivory(-26,43),4.8);
      l('M15 -9Q27 11 4 12Q-4 7 4 0','#9a6297',3.7);
      dot(9,23,6,foil(6,19,11,29),3);
      pop();
    });
    oval(0,0,53,44,grad(0,-12,0,42,'#e58e76','#ffddbd','#fff0cd'),4);
    p('M-49 11Q-65 -22 -40 -31Q5 -62 40 -31Q65 -22 49 11L35 -12Q23 -1 10 -10L-4 -5Q-21 -4 -33 -14Z',ivory(-20,17),4.6);
    for(const side of [-1,1]){
      put(22*side,9,0,side,1);
      oval(12,15,9,5,'#ff959a');
      if(nod>.25||blink<.3)l('M-12 1Q0 11 12 0',ink,4.8);
      else{
        put(0,(d===0?-3:d===2?3:0)*drive,.08,1,blink);
        p('M-14 5Q-18 -19 12 -14L20 -19L17 -13L23 -15L13 -5Q8 19 -3 16Z',ink);
        oval(0,1,12,14,ally?grad(0,-7,0,14,'#712548','#ef8417','#fff494'):grad(0,-7,0,14,'#810d65','#f43866','#ffb55b'),2.7);
        oval(-1,-1,6.7,10,'#3e164b');
        dot(-5*side,-6,4.6,white);
        glint(5*side,6,5,light);
        pop();
      }
      pop();
    }
    if(drive>.1||launch>.25)oval(0,25,6,6+3*drive,'#ff8061',3);
    else l('M-7 24Q0 31 7 24',ink,3);
    put(0,-25,-listen*.68+.037*sin(2*t));
    bellCrown(wind,drive,swing-listen,false);
    pop();
    pop();
    put(0,150,0,.84+.14*wind);
    dot(0,0,24,foil(-18,-12,11,17),4.7);
    dot(0,0,18,'#fff9d7',3);
    refrain(skill,false);
    pop();
    mirror(0,()=>{
      put(37,142,.31*wind-.51*launch);
      p('M-16 0Q-8 -20 9 -10Q21 4 5 17L-10 10Z',ivory(-10,16),4);
      l('M-8 10L3 15',gold,3);
      pop();
    });
    pop();
    pop();
  }
  // 影の王。四方跳ねの光は上下が冠の星、左右が外套の星から来る。
  // 四隅のどこに立っても、実際の射程外には飛ばさない（射出は strikes.js）。
  function royalStar(points,index,x,y,power,spirit){
    put(x,y);
    dot(0,0,7,spirit?lilac:gold,3);
    glint(0,0,8,white);
    if(points){
      const m=c.getTransform(), unit=660/c.canvas.width;
      points[index]=[m.e*unit,m.f*unit];
      glint(0,0,24*power,spirit?glow:'#ff9e98');
      glint(0,0,16*power,white);
    }
    pop();
  }
  function eclipse(points,power,spirit){
    const frame='M-63 0L-40 16L-31 -12L0 9L31 -12L40 16L63 0L51 42L0 56L-51 42Z';
    if(spirit)rim(frame,-10,56);
    else p(frame,foil(-52,6,39,54),5);
    p('M-53 14L-38 26L-26 12L0 21L26 12L38 26L53 14L46 34L0 47L-46 34Z',spirit?'#331569':'#91274e',3);
    for(const side of [-1,1]){
      royalStar(points,side<0?0:2,side*31,-10,power,spirit);
      glint(43*side,30,7);
    }
    // 月の内側は黒。縁の光だけが星図の上に浮かぶ。
    dot(0,9,25,spirit?lilac:foil(-18,-4,13,30),5);
    dot(0,8,20,grad(0,-11,0,26,'#3e276a','#090b2a','#161432'),2);
    p('M-18 6Q-12 30 10 20Q-15 40 -18 6Z',light);
    glint(16,-6,12,white);
    p('M-51 36Q0 48 51 36L47 48Q17 48 0 65Q-17 48 -47 48Z',spirit?thread:foil(-26,36,22,57),4);
    gem(0,46,11,spirit);
  }
  function nightCape(t,wind,drive,launch,points,spirit){
    const swing=.035*sin(t*2.4)+.17*wind-.32*drive;
    for(const side of [-1,1]){
      put(0,0,0,side,1);
      put(26,-6,swing);
      const fold='M-15 6Q15 -14 50 -32Q35 11 68 43L42 38L53 52L-6 42Z';
      if(spirit)rim(fold,-27,43);
      else p(fold,grad(14,-14,35,44,'#723876','#382967','#403099','#24183f'),5);
      l('M44 -21Q32 9 56 37L33 31L43 46L-1 37',thread,3.1);
      l('M7 24L28 12L38 27L47 20',spirit?glow:'#e7a0ff',2.2);
      glint(39,28,6);dot(9,23,3,light);
      const n=points&&c.getTransform().a<0?3:1;
      royalStar(points,n,28,12,wind+.55*launch,spirit);
      pop();pop();
    }
  }
  function regent(t,bob,power,hit,blink,{wind=0,drive=0,launch=0,react=0,d},bow,skill){
    const points=skill==='crown'&&(wind||drive||launch)?[]:null;
    const freed=Math.min(1,2.5*bow);
    const sway=sin(1.7*t);
    put(100,bob+4*wind-4*drive);
    mirror(0,()=>{
      p('M12 168Q54 154 56 181Q30 192 7 185Z',velvet(158,184),5);
      l('M17 178L37 174',gold,3.6);
    });
    put(0,128);
    nightCape(t,wind,drive,launch,points,false);
    pop();
    p('M-43 105Q-34 148 -45 170Q0 187 45 170Q34 148 43 105Z',velvet(121,176),5);
    l('M-37 164Q0 181 37 164',gold,3.3);
    put(0,95+8*wind+9*freed-5*drive,.025*sway+.08*react-.04*wind,1,1-.1*freed);
    // 白い横髪を覗かせた藍色の仮面。手を離す瞬間だけ目を閉じる。
    mirror(0,()=>{
      put(40,0,.05*sway+.19*drive-.1*wind);
      p('M-4 -34Q32 -36 22 -4Q21 4 35 11L21 14Q21 28 31 36Q6 40 -6 27Z',ivory(-32,37),5);
      l('M16 -14Q9 8 19 10L14 13L16 25','#9a6bae',3.5);
      pop();
    });
    p('M-52 -15Q-47 -44 0 -44Q47 -44 52 -15L43 17L0 46L-43 17Z',
      grad(0,-29,0,41,'#673b88','#1a1039','#261e4e','#5f3376'),5.5);
    mirror(0,()=>{
      p('M2 0Q24 -22 49 -28L39 9L0 30Z','#130929');
      l('M6 33L37 14L42 4',gold,3);
      if(freed>.35||blink<.27)l('M10 3Q21 12 33 2',light,3.8);
      else{
        put(22,1+(d===0?-3:d===2?3:0)*drive,.15,1,blink);
        oval(0,0,11,14,grad(0,-11,0,13,'#c11f62','#ff529f','#ffc589'),2.6);
        oval(0,0,5,11,light);
        dot(-4,-7,3.7,white);
        pop();
        l('M11 -14Q18 -9 35 -10','#dfcbfd',3);
      }
      glint(32,15,5,light);
    });
    put(0,-75,0,.98);
    eclipse(points,wind+.55*launch,false);
    pop();
    pop();
    // 絡みついた黒糸。技を放つと張り、解放されると左右の指が開く。
    const spread=37-10*wind+17*drive+14*freed;
    const wrist=148-8*wind-14*drive+12*freed;
    mirror(0,()=>{
      put(spread,wrist,.11+.38*drive+.51*freed);
      p('M-12 14Q-24 -15 -7 -15L-2 -10Q12 -19 16 -4Q20 8 7 14Z',ivory(-13,15),4.3);
      l('M-9 0L10 -5M-6 7L13 1',ink,3);
      pop();
    });
    put(0,wrist,0,spread/40,1-freed*.5);
    l('M-48 -10Q-5 6 47 -9M-50 7Q0 -13 50 6',dusk,5);
    l('M-45 -10L-32 -7M31 4L46 6',lilac,2);
    pop();
    put(0,148-6*drive,0,.94+.13*wind);
    dot(0,0,25,foil(-12,-13,11,17),4.7);
    dot(0,0,20,'#fffbdf',3);
    refrain(skill,false);
    pop();
    pop();
    return points;
  }
  // 未解放なら肖像を出さず、刺繍枠に浮かぶ角と鐘の意匠で伝える。
  function stitch(horn){
    put(100,101);
    dot(0,0,80,velvet(-77,80),6);
    dot(0,0,75,null,gold,4);
    c.setLineDash([7,7]);dot(0,0,67,null,light,2.5);c.setLineDash([]);
    if(horn){
      put(0,20);
      antlers(0,0,0,0);
      p('M-45 3L-19 -5L0 -24L19 -5L45 3L0 24Z',foil(-26,-16,23,8),5);
      gem(0,0,15,true);pop();
    }else{
      put(0,9,0,.93);bellCrown(0,0,-.14,false);pop();
    }
    glint(0,53,10);glint(-42,-37,9);glint(49,-32,8);
    pop();
  }
  const still = {};
  const pieces = {cat:lila, push:knight, gun:witch, hook:spider, swap:fox, jump:hare, king:lord, crown:grove,
    mio, echo:songbird, shirabe, moon:regent, horn:()=>stitch(true), bell:()=>stitch(false)};
  function draw(ctx,kind,x,y,size,t=0,opt={}) {
    const drawPiece=pieces[kind];
    if (!drawPiece) return;
    c=ctx;
    const power=opt.power||0, hit=opt.hit||0, pose=opt.pose||still;
    const {react=0,wind=0,drive=0,pull=0,cast=0}=pose;
    if (opt.idle===false) t=0;
    const bob=sin(2.8*t)*2.3;
    const blink=hit>.45 ? .1 : react>.6 ? .55 : wind||drive||cast||pull ? 1 : Math.min(1,Math.abs((t+1.9)%4.1-3.9)*10+.065);
    put(x,y,0,(opt.face===-1?-1:1)*size/200,size/200);
    c.lineCap=c.lineJoin='round';
    c.translate(0,88);
    c.rotate(.04*power-.11*hit-.08*wind+.05*drive-.13*pull+.07*cast-.1*react);
    c.scale(1+.04*hit+power*.02+.05*wind-.05*react,1-.09*hit-.035*power-.07*wind+.09*react);
    c.translate(-100,-188);
    const anchor=drawPiece(t,bob,power,hit,blink,pose,opt.bow||0,opt.skill,opt.ally);
    pop();c=null;
    return anchor;
  }

  // 影の衣。金の糸に縫いつけられた胸像なので脚と接地の影は持たない。
  // 200角の中央が原点。下側はリラの背中で隠れ、見分ける目印を上端に集める。
  const dusk='#180d36', lilac='#ac83f9', thread='#ffe396', glow='#8bfff4';
  const shade=(y,yy)=>grad(0,y,0,yy,'#55349f','#2c195d','#130a32','#25134d');
  function rim(shape,top,bottom) {
    p(shape,shade(top,bottom),9,dusk);
    l(shape,lilac,3);
  }
  function sparkEye(x,y,angle=0,w=1,color=glow){
    put(x,y,angle,w,1);
    oval(0,0,10,14,'#8c55ff6b');
    oval(0,0,6.4,10.5,color);
    oval(0,-1,2.8,8,white);
    dot(-3,-6,2.7,white);
    pop();
  }
  function knightEcho(t,wind,drive){
    // 羽根の房を後ろへなびかせ、半身になって盾を引く。
    put(-13,-68,.22*wind-.28*drive+.06*sin(t*4));
    rim('M0 4Q-9 -38 -54 -20L-45 -18Q-71 -14 -80 19L-61 6L-64 15Q-39 -15 -13 9Z',-24,16);
    p('M-71 3Q-36 -34 -10 -6Q-37 -19 -71 3M-58 5Q-28 -18 -11 2Q-32 -11 -58 5',glow);
    pop();
    rim('M-59 -46Q-56 -79 0 -80Q52 -80 56 -45L48 -13L7 5L-51 -11Z',-80,6);
    p('M-52 -54L9 -45L49 -56L47 -27L10 -12L-47 -22Z','#100823');
    p('M-4 -78H4L19 -44L9 -41Z',thread);
    p('M-64 -57L12 -47L56 -60L53 -51L13 -38L-64 -49Z',foil(-38,-54,48,-44),2.7,dusk);
    sparkEye(-13,-33,-.23);
    sparkEye(30,-34,.24);
    p('M-45 -30L11 -17L51 -31L49 -16L10 4L-44 -13Z',shade(-28,3),3,lilac);
    l('M11 -17V-1M-1 -20V-6M-12 -22V-9M23 -21V-6M34 -24V-11',thread,3);
    put(-59+wind*10-drive*8,12-wind*10+drive*12,-.18-.24*wind+.24*drive,.75);
    rim('M0 -55Q22 -41 44 -40Q49 13 0 56Q-49 13 -44 -40Q-22 -41 0 -55Z',-55,56);
    l('M0 -43L33 -30Q39 16 0 42Q-37 16 -33 -30Z',thread,3.7);
    p('M-27 -17L-11 -13L0 -30L11 -13L27 -17L17 -3L7 1L0 30L-7 1L-17 -3Z',glow);
    glint(0,-7,12,white);
    pop();
  }
  function witchEcho(t,wind,drive){
    // 炎と帽子のつば。投げる直前だけ炎が白く膨らむ。
    p('M-44 -36C-77 -12 -32 -16 -67 16C-35 27 -18 11 -19 -18 M40 -33Q65 -16 54 -8L61 -6C59 6 45 20 28 11Z',shade(-31,23),4,lilac);
    oval(0,-28,48,35,'#160b32',4,dusk);
    sparkEye(-15,-29,-.07);
    sparkEye(22,-31,.03);
    l('M-3 -17Q4 -12 9 -18',thread,3);
    put(-1,-51,-.09-.13*wind+.14*drive);
    rim('M-53 -5L-32 -30L-53 -22Q-51 -45 -11 -48Q12 -40 43 -9Q63 -8 74 4Q14 18 -51 9Q-73 8 -78 -3Q-67 4 -53 -5Z',-48,7);
    p('M-43 -18Q-8 -9 29 -24L42 -8Q-3 6 -53 -5Z','#7c49d2');
    l('M-40 -19Q-6 -12 27 -25M-64 2Q-15 16 59 -1',thread,3.3);
    gem(2,-11,11,true);
    l('M-52 -20L-57 -1',thread,2);
    glint(-58,0,9,white);
    pop();
    put(-62+14*drive,23-4*wind-10*drive,.2*wind-.11*drive);
    rim('M-20 -8Q0 -10 16 -21L23 5Q4 30 -20 -8Z',-15,10);
    put(-4,-7,.08*sin(t*4.6)+.32*drive,.78+.28*wind-.49*drive);
    p('M-1 -1C-30 -6 -21 -34 -20 -43Q-17 -29 -9 -31Q-13 -45 5 -65Q-2 -45 16 -27L20 -41C30 -14 16 1 -1 -1Z',
      grad(0,-55,0,0,'#ffdb98','#f37cea','#9356ff'),4,dusk);
    p('M-2 -8Q-13 -8 -13 -23L-8 -18Q-1 -26 0 -36Q25 -8 -2 -8',light);
    glint(17,-58,8,white);
    pop();
    pop();
  }
  function spiderEcho(t,wind,drive) {
    // 巣の両端を持ち上げ、糸を吐く瞬間に前脚が開く。
    rim('M-60 -69Q-16 -65 0 -87Q24 -64 60 -69L51 -26L-49 -26Z',-87,-26);
    l('M-58 -67L0 -33L58 -67M-57 -55Q0 -48 0 -84Q0 -48 57 -55','#d5bdff',2.7);
    mirror(0,()=>{
      put(32,-22,.04*sin(4*t)+.16*wind+.33*drive);
      for(let i=0;i<3;i++){
        put(0,i*7,-.55+i*.52-.25*wind);
        p('M0 0L29 -23Q49 -36 61 21L45 9L33 -6L3 14Z',shade(-24,9),4,dusk);
        l('M38 -18L52 -1',lilac,3);
        dot(37,-15,4,thread);
        pop();
      }
      pop();
    });
    rim('M-45 -43Q-38 -72 -10 -66L0 -72L11 -66Q40 -71 45 -42L53 -46Q48 -1 0 -4Q-48 -1 -53 -46Z',-68,0);
    mirror(0,()=>{
      dot(30,-53,5,thread,1.7,dusk);
      dot(14,-59,3.6,'#f7aedf');
      oval(20,-35,16,18,dusk,2.2,'#7746ac');
      sparkEye(20,-35,.1,1.24);
      p('M8 -14L20 -16L12 3Z',white);
      put(38,-14,-.24*wind+.55*drive);
      rim('M-10 3Q12 -11 19 2L17 18L0 33L5 13Z',0,29);
      pop();
    });
    gem(0,-67,8,true);
  }
  function foxEcho(t,wind,drive){
    // 尾は左、鏡は右。扇のように三枚の尾をひらく。
    for(let i=0;i<3;i++){
      put(-22,21,-.37+i*.56+(.45*i-.65)*drive+.08*sin(t*3+i),.84+.08*wind);
      rim('M5 8Q-51 29 -69 -6Q-61 -7 -76 -26Q-48 -9 -40 -16Q-20 -20 5 8Z',-30,15);
      p('M-72 -21L-46 -2L-51 -11L-34 -6L-40 -15Q-50 -10 -72 -21Z',thread);
      pop();
    }
    mirror(0,()=>{
      put(30,-47,.04*wind-.12*drive);
      rim('M-21 -8Q-5 -28 27 -44Q33 -14 19 9Z',-44,-9);
      p('M-10 -8L22 -33L17 -9L12 -17L5 -9Z',lilac);
      pop();
    });
    rim('M-43 -35Q-39 -66 0 -66Q42 -66 45 -36L57 -43L52 -24L60 -24L32 -9Q0 12 -32 -9L-60 -24L-52 -24L-57 -43Z',-67,2);
    mirror(0,()=>{
      p('M8 -42Q17 -50 45 -47L35 -36L39 -36L23 -25L12 -27Z','#a751ee');
      p('M8 -29Q13 -43 37 -42L27 -31Q18 -24 8 -29Z',glow);
      p('M19 -39L24 -39L21 -30ZM13 -20L42 -28L27 -19Z',thread);
    });
    glint(0,-51,12,light);
    l('M-5 -20Q0 -16 5 -20',thread,4);
    put(56+5*drive,-18-13*wind,.38*drive-.14*wind,1-.34*drive,1);
    oval(0,-6,19,24,grad(-7,-26,14,9,'#412796','#469fdf','#99faff','#27277e'),4,thread);
    l('M0 18V32',thread,6);
    glint(-6,-11,11+wind*6,white);
    pop();
  }
  function hareEcho(t,wind,drive,launch){
    // 影は耳の内側を細い白糸で縫い取り、伏せる拍と弾く拍を本体にそろえる。
    for(const side of [-1,1]){
      put(18*side,-46,side*((side>0?.19:.33)+.65*wind-.17*drive+.04*sin(3*t+side)),side,1-.12*wind);
      rim('M-10 8C-21 -14 -14 -64 4 -64C24 -64 16 -19 9 4Z',-65,5);
      p('M-6 -5C-11 -26 -3 -58 6 -55Q17 -50 3 -13L1 -31Z',grad(0,-58,0,-8,glow,'#8263ed','#d285ff'));
      l('M-14 -22L11 -14L18 -24',thread,3.4);
      if(side>0){
        put(13,-27,-.35,.85);
        moonPin(wind,launch);
        pop();
      }
      pop();
    }
    rim('M-49 -28Q-51 -56 -19 -58L-23 -66Q-7 -66 0 -61Q10 -70 19 -66L15 -60Q44 -56 46 -30Q61 -11 38 -4Q8 6 -21 2Q-67 -3 -49 -28Z',-63,0);
    for(const side of [-1,1]){
      put(24*side,-30,.15*side,side,1);
      p('M-12 3Q-8 -16 11 -11L18 -16L13 -4Q13 14 -2 13Z','#9760f7');
      oval(1,-1,8.1,11.4,glow);
      oval(1,-2,5.7,9.5,white);
      l('M5 15L16 10',thread,3.2);
      pop();
      put(side*(47+9*wind)+6*drive,-1-9*drive,.24*side);
      oval(0,0,12,14,shade(-12,16),5,dusk);
      oval(0,0,12,14,null,2.4,lilac);
      glint(0,-1,6,thread);
      pop();
    }
    glint(0,-48,10+4*wind,thread);
    l('M-9 -18Q-4 -11 0 -17Q4 -11 9 -18',white,3.1);
  }
  function lordEcho(t,wind,drive){
    mirror(0,()=>{
      put(51,-20,-.14*wind+.3*drive);
      rim('M-27 -31Q21 -12 32 -50Q44 -28 16 -2L44 14L20 10L26 23L-20 13Z',-49,19);
      l('M0 -4L19 5M-7 0L14 11',thread,3);
      pop();
    });
    rim('M-51 -58L51 -58L43 -18L0 13L-43 -18Z',-54,-9);
    mirror(0,()=>{
      p('M6 -29L37 -46L32 -28L13 -24Z',glow);
      p('M23 -34L24 -27L23 -24L21 -31Z',dusk);
      l('M8 -13L35 -21',lilac,3);
      l('M6 -7L35 -16',thread,3);
    });
    p('M-7 -35L0 -12L7 -35Z',thread);
    put(0,-37-6*drive+4*wind);
    rim('M0 4L-53 -14L-67 -53L-27 -33L0 -60L27 -33L67 -53L53 -14Z',-56,6);
    l('M-54 -36L-25 -20L0 -47L25 -20L54 -36M-46 -17L0 -4L46 -17',thread,4);
    gem(0,-24,15,true);
    glint(-6,-32,9+wind*5,white);
    pop();
  }
  function groveEcho(t,wind,drive,launch,skill,side,ally){
    // 肩の葉と長い耳は持ち上げ、リラの頭巾の左右に出す。
    mirror(0,()=>{
      put(36,-14,.12*wind-.22*drive);
      rim('M-18 11Q12 -16 45 15L25 12L35 24Q-2 19 -18 11Z',-11,23);
      l('M0 7L26 10',thread,3);
      pop();
      put(41,-38,.04*sin(3*t)-.14*drive+.18*wind);
      rim('M-4 -7Q10 -26 37 -19Q31 4 -4 7Z',-20,10);
      l('M3 -4L24 -14',thread,3);
      pop();
    });
    put(0,-32,0,.92);
    rim('M-53 1Q-52 -39 0 -39Q52 -39 53 1L60 14L48 11L53 24Q0 47 -53 24L-48 11L-60 14Z',-38,31);
    mirror(0,()=>{
      p('M10 0Q24 -9 39 -8L43 -14Q44 15 24 17Q13 17 10 0Z','#824cd5');
      sparkEye(26,4,.17,1.37,ally?'#adff7d':glow);
      l('M28 21L40 16',ally?'#afff91':thread,3.4);
    });
    p('M-8 17Q0 13 8 17Q0 28 -8 17Z',thread);
    put(0,-31);
    const points=antlers(t,wind,drive,launch,true);
    pop();
    rim('M-49 -35L-13 -29L0 -46L13 -29L49 -35L33 -19L0 -6L-33 -19Z',-46,-5);
    l('M-40 -30L0 -12L40 -30',thread,3.5);
    gem(0,-26,13,true);
    pop();
    return points;
  }
  function mioEcho(t,wind,drive,launch){
    const open=.55*drive+.45*launch;
    put(0,-4);
    floodgate(t,wind,open,true);
    pop();
    put(0,-30+5*wind-4*drive);
    rim('M-45 6Q-49 -33 0 -35Q49 -33 45 6L51 12Q39 33 0 37Q-39 33 -51 12Z',-28,36);
    mirror(0,()=>{
      p('M0 1Q33 -27 39 6L43 10Q23 30 0 28Z','#6b3fb6');
      sparkEye(22,4,-.12,1.35);
      l('M11 2Q17 -11 35 -7',thread,2.9);
    });
    p('M-9 15Q0 5 9 15L0 24Z',thread,2.7);
    put(0,-32);
    const drop=tideCrown(t,wind,launch,true);
    pop();
    pop();
    return drop;
  }
  // 分身の顔は翼の上に置く。外側の翼には放つ技、針側の翼には縫い留める光。
  function refrainEcho(skill,wind,drive,launch,side){
    const lift=wind*.84+drive*.4;
    put(65*side,-11-16*lift,0,.9+wind*.25+.13*drive);
    dot(0,0,22,dusk,3,thread);
    refrain(skill,true);
    pop();
    put(-60*side,-31-10*wind,0,1+launch*.38);
    glint(0,0,10,thread);
    const m=c.getTransform(),unit=660/c.canvas.width;
    pop();
    return [m.e*unit,m.f*unit];
  }
  function songbirdEcho(t,wind,drive,launch,skill,side){
    put(0,-21);
    songWings(t,wind,drive,launch,true);
    pop();
    put(0,-36+7*wind-3*drive);
    put(-2,-36,-.24*wind+.29*drive,.91);
    songTuft(true);
    pop();
    rim('M-49 7C-58 -57 53 -58 49 7L56 1Q53 36 0 35Q-53 36 -56 1Z',-45,27);
    mirror(0,()=>{
      p('M0 27Q29 28 47 13Q33 31 0 34Z','#793acb');
      l('M11 -7Q28 -22 43 -9',glow,3.5);
      sparkEye(22,0,-.1,1.45);
    });
    gem(0,-16,8,true);
    put(0,12,0,1,1+drive*.5);
    p('M-11 0Q0 -11 11 0L0 13Z',thread,3);
    pop();
    pop();
    return refrainEcho(skill,wind,drive,launch,side);
  }
  function shirabeEcho(t,wind,drive,launch,skill,side,ally){
    // 翼を振り下ろしたときも外套の襟と肩の縫い目がつながる。
    rim('M-37 -15Q0 6 37 -15L52 17L0 42L-52 17Z',-15,41);
    l('M-38 7L0 24L38 7',thread,4);
    gem(0,21,10,true);
    choir(t,wind,drive,launch,true);
    put(0,-27+4*wind-4*drive);
    mirror(0,()=>{
      put(43,-6,-.18*wind+.31*launch);
      rim('M-5 -24C19 -31 18 -14 14 -11C33 -6 24 17 17 13C16 25 -4 26 -6 18Z',-22,20);
      l('M14 -2Q21 6 9 8',thread,3);
      pop();
    });
    rim('M-46 -7Q-49 -41 0 -39Q49 -41 46 -7Q48 30 0 36Q-48 30 -46 -7Z',-39,34);
    mirror(0,()=>{
      p('M4 -11L14 -4Q19 -1 32 -10L44 9L49 -17L43 -24L4 -21Z',lilac);
      sparkEye(20,8,.08,1.25,ally?'#ffcc60':glow);
      l('M11 1Q18 -5 32 -2',thread,3);
    });
    oval(0,22,4,2+drive*4,glow);
    put(0,-21,-.07*wind+.08*drive,.86);
    bellCrown(wind,drive,.12*sin(t*3),true);
    pop();
    pop();
    return refrainEcho(skill,wind,drive,launch,side);
  }
  function regentEcho(t,wind,drive,launch,skill,side){
    const points=skill==='crown'?[]:null;
    put(0,-23,0,.93);
    nightCape(t,wind,drive,launch,points,true);
    pop();
    put(0,-36+5*wind-4*drive,0,.94);
    mirror(0,()=>{
      rim('M36 -22Q66 -27 57 -1L66 14L54 12L60 32Q35 29 30 20Z',-22,32);
    });
    rim('M-49 -24Q0 -53 49 -24L38 15L0 41L-38 15Z',-24,42);
    mirror(0,()=>{
      p('M3 4L42 -20L34 10L0 28Z',dusk);
      l('M9 24L33 13',thread,3.1);
      sparkEye(21,3,.13,1.37);
    });
    put(0,-64,0,.88);
    eclipse(points,wind+.55*launch,true);
    pop();pop();
    const bud=refrainEcho(skill,wind,drive,launch,side);
    return points||bud;
  }
  function hornEcho(t,wind,drive,launch){
    put(0,-38+8*wind-4*drive,0,1.19);
    const points=antlers(t,wind,drive,launch,true);
    rim('M-46 -4L-18 -9L0 -28L18 -9L46 -4L0 22Z',-24,22);
    gem(0,0,14,true);
    pop();
    return points;
  }
  function bellEcho(t,wind,drive,launch,skill,side){
    put(0,-48+5*wind-3*drive,0,.97);
    bellCrown(wind,drive,.12*sin(t*3),true);
    pop();
    return refrainEcho(skill,wind,drive,launch,side);
  }
  const echoes={push:knightEcho,gun:witchEcho,hook:spiderEcho,swap:foxEcho,jump:hareEcho,king:lordEcho,crown:groveEcho,
    mio:mioEcho,echo:songbirdEcho,shirabe:shirabeEcho,moon:regentEcho,horn:hornEcho,bell:bellEcho};
  function echo(ctx,kind,x,y,size,t=0,opt={}) {
    const piece=echoes[kind];
    if(!piece)return;
    c=ctx;
    const {wind=0,drive=0}=opt.pose||still;
    put(x,y,0,(opt.face===-1?-1:1)*size/200,size/200);
    c.lineCap=c.lineJoin='round';
    c.rotate(-.06*wind+.05*drive);
    c.translate(-6*wind+7*drive,6*wind-3*drive);
    p('M-34 -29C-60 -21 -84 45 -91 -3C-103 21 -80 54 -48 53L-56 43Q-19 59 8 94Q22 64 66 39L54 52C82 48 107 -5 88 -26Q85 9 61 -12L34 -27Z',
      grad(0,-25,0,89,'#130833','#291259','#7242cfb0','#5524c200'),3,'#7b4bccad');
    mirror(0,()=>{
      l('M34 14Q84 32 87 7Q88 31 44 47',lilac,3);
      l('M5 70Q36 47 65 45',thread,2);
    });
    const anchor=piece(t,wind,drive,opt.pose?.launch||0,opt.skill,opt.side||-1,opt.ally);
    pop();c=null;
    return anchor;
  }

  window.Actors={draw,echo};
})();
