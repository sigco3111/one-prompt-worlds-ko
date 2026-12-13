// 星鯨鉄道　車両工場
// 座標の原点は車両の左端・レール面。塗装と細工は初めて登場したときに打ち出す。
window.Loco = (() => {
  'use strict';
  const {sin, cos, PI, round, floor, sqrt, abs} = Math;
  const TAU = 2 * PI;
  const ink = '#111429', coal = '#222239', slate = '#413d57', iron = '#6f6e88', steel = '#aebec7',
        bronze = '#78372a', copper = '#ba592e', amber = '#f59f37', gold = '#ffda6e', ivory = '#fff1bb',
        plum = '#731d38', red = '#bc2834', coral = '#ff5141', fire = '#ff8336', ice = '#abffef',
        aqua = '#46def2', blue = '#1484c8', deep = '#234372', white = '#fffef3';
  // 裾の影、庇の下、正面、空の映り込み、稜線
  const paints = [
    ['#122539','#0b4251','#056572','#1a9d99','#68e0c2'],
    ['#451e36','#7e1d35','#c82d38','#f45639','#ffae66'],
    ['#1e2047','#202e6f','#3155a6','#4c88e6','#8ddfff'],
    ['#534562','#977476','#dfb98e','#ffe2b4','#fffddf'],
    ['#321e4e','#542678','#8345a3','#b66ed5','#ffb5fa'],
    ['#1b3940','#205445','#3f8f4c','#83c547','#d8ed74']
  ];
  let g;
  const sprites = new Map();
  function sprite(key, x, y, w, h, painter) {
    let img = sprites.get(key);
    if (!img) {
      img = document.createElement('canvas');
      img.width = w;
      img.height = h;
      const parent = g;
      g = img.getContext('2d');
      g.translate(-x, -y);
      painter();
      sprites.set(key, img);
      g = parent;
    }
    g.drawImage(img, x, y);
  }
  function r(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function p(x, y, c) { r(x, y, 1, 1, c); }
  function line(x, y, X, Y, c) {
    const n = Math.max(abs(X-x),abs(Y-y),1);
    g.fillStyle = c;
    for (let i=0;i<=n;i++) g.fillRect(round(x+(X-x)*i/n),round(y+(Y-y)*i/n),1,1);
  }
  function path(c,...a) {
    for (let i=2;i<a.length;i+=2) line(a[i-2],a[i-1],a[i],a[i+1],c);
  }
  function poly(c,...a) {
    let top = a[1], bottom = top;
    for (let i=3;i<a.length;i+=2) { top = Math.min(top,a[i]); bottom = Math.max(bottom,a[i]); }
    for (let y=top;y<bottom;y++) {
      const cuts=[];
      for (let i=0,j=a.length-2;i<a.length;j=i,i+=2) {
        if ((a[i+1]>y)!==(a[j+1]>y)) cuts.push(round(a[i]+(a[j]-a[i])*(y-a[i+1])/(a[j+1]-a[i+1])));
      }
      cuts.sort((a,b)=>a-b);
      for (let i=0;i<cuts.length;i+=2) r(cuts[i],y,cuts[i+1]-cuts[i],1,c);
    }
  }
  function disc(x,y,R,c) {
    g.fillStyle = c;
    for (let i=-R;i<=R;i++) {
      const w = floor(sqrt((R+0.32)**2-i*i));
      g.fillRect(x-w,y+i,w*2+1,1);
    }
  }
  function rings(x,y,R,...colors) { for (const c of colors) disc(x,y,R--,c); }
  function stack(x,y,w,colors) { colors.forEach((c,i)=>r(x,y+i,w,1,c)); }
  function columns(x,y,h,colors) { colors.forEach((c,i)=>r(x+i,y,1,h,c)); }
  function gleam(x,y,s,c=ivory) {
    r(x-s,y,s*2+1,1,c);
    r(x,y-s,1,s*2+1,c);
    if(s>=3)r(x-1,y-1,3,3,c);
    p(x,y,white);
  }
  function glow(x,y,radius,c,a=1) {
    if(a<=0)return;
    const old = g.globalAlpha;
    g.globalAlpha *= a;
    const f=g.createRadialGradient(x,y,0,x,y,radius);
    f.addColorStop(0,c);
    f.addColorStop(.33,c+'70');
    f.addColorStop(1,c+'00');
    r(x-radius,y-radius,radius*2,radius*2,f);
    g.globalAlpha=old;
  }
  function bolts(x,y,n,step,lit=amber,dark=ink) {
    for(let i=0;i<n;i++,x+=step) {
      p(x,y+1,dark); p(x,y,lit);
    }
  }
  function flange(x,y,w) {
    r(x-1,y+1,w+2,2,ink);
    stack(x,y,w,[ink,gold,copper,ink]);
    r(x+2,y+1,Math.ceil(w/4),1,ivory); r(x+w-3,y+1,2,1,amber);
  }
  function pipe(x,y,X,Y) {
    path(ink,x,y-1,X-3,y-1,X+1,y+3,X+1,Y+1,X+1,Y+2);
    path(ink,x,y+2,X-4,y+2,X-2,y+4,X-2,Y);
    for(let i=0;i<2;i++)path(i?bronze:amber,x,y+i,X-3-i,y+i,X-i,y+3+i,X-i,Y);
    p(X-1,y+2,ivory); r(x+1,y,4,1,gold);
  }

  // 車輪は鋼のタイヤ、動輪の赤いスポーク、つり合いおもりを重ねる。
  function rollingWheel(x,R,angle) {
    const big=R===11;
    const n=big?48:24, step=round(angle/TAU*n)%n;
    g.translate(x,-R-1);
    sprite('wheel'+R+'/'+step,-R,-R,2*R+1,2*R+1,()=>{
      const a=step/n*TAU;
      rings(0,0,R,ink,big?steel:iron,big?plum:slate,ink);
      if (big) {
        for (let i=0;i<12;i++) {
          let u=cos(a+i*PI/6),v=sin(a+i*PI/6);
          const X=round(8.5*u), Y=round(8.5*v);
          line(0,1,X,Y+1,plum); line(0,0,X,Y,red);
          p(round(u*7),round(v*7),coral);
        }
        for(let i=-5;i<=5;i++) {
          let u=-cos(a+i*.1),v=-sin(a+i*.1);
          line(round(5*u),round(5*v),round(8*u),round(8*v),plum);
          p(round(7*u),round(7*v),red);
        }
        r(-4,9,9,1,iron); r(-3,-10,7,1,ivory);
        rings(0,0,3,bronze,gold,copper,slate); p(-1,-1,ivory);
      } else {
        for(let i=0;i<4;i++)p(round(cos(a+i*PI/2)*2),round(sin(a+i*PI/2)*2),steel);
        rings(0,0,1,iron,amber); p(0,-R+1,steel);
      }
    });
    g.translate(-x,R+1);
  }
  function bogie(x) {
    r(x,-14,22,6,ink); r(x+2,-9,18,3,coal);
    stack(x+5,-12,12,[iron,slate,ink,iron,slate]);
    for(let i=1;i<=3;i++) r(x+4+i*3,-13,1,5,coal);
  }
  function runningGear(d) {
    const a=d/11;
    for(const x of [99,112])rollingWheel(x,6,d/6);
    for(const x of [22,46,70])rollingWheel(x,11,a);
    const px=round(5*cos(a)), y=round(5*sin(a))-12;
    // 滑り子はシリンダーの軸を外さず、連結棒と一緒に摺動する
    const X=70+px, Y=round(X+sqrt(24*24-(y+12)**2));
    stack(Y-5,-13,14,[ink,steel,slate]);
    stack(22+px,y-2,49,[ink,steel,iron,ink]);
    for(let i=-2;i<=2;i++)line(X,y+i,Y,-12+i,[ink,ivory,amber,copper,ink][i+2]);
    r(Y-2,-15,4,6,ink); stack(Y-1,-14,2,[steel,iron,steel,slate]);
    for(const x of [22,46,70]) {
      rings(x+px,y,2,ink,x===70?gold:steel,slate);
    }
  }
  // ガス燈とアーチ窓。夜にも金色の室内が残る。
  function windowArch(x,y,w,h) {
    r(x,y+2,w,h-2,ink); r(x+2,y,w-4,2,ink); r(x+1,y+1,w-2,1,ink);
    r(x+1,y+3,w-2,h-4,fire); r(x+2,y+2,w-4,1,copper);
    r(x+2,y+3,w-4,h-5,gold); r(x+2,y+4,w-4,4,ivory);
    r(x+1,y+3,1,h-4,copper); r(x+1,y+h-2,w-2,1,bronze);
    r(x+1,y+h-1,w-2,1,amber); p(x+2,y+2,amber);
  }
  function lamp(x,y) {
    r(x-2,y-4,5,8,ink);
    stack(x-1,y-3,3,[amber,bronze,fire,gold,fire,amber]); r(x,y-1,1,2,ivory);
  }
  function pilot(pal,level) {
    // 排障器
    poly(ink,116,-18,123,-18,134,-3,134,-1,118,-1);
    for(let i=0;i<4;i++) {
      line(118+i,-15,119+4*i,-3,red); line(119+i,-15,120+4*i,-3,plum);
    }
    path(coral,122,-16,132,-3,119,-3); r(121,-2,12,1,plum);
    r(116,-17,12,4,ink); r(124,-18,4,6,ink);
    r(125,-17,1,4,iron); p(125,-17,steel);
    // 煙室扉と前照灯
    r(104,-43,7,23,ink); r(110,-41,4,19,ink); r(114,-38,2,14,ink);
    columns(108,-40,17,[iron,slate,coal,ink,amber,bronze]);
    stack(106,-43,5,[gold,copper,ink]); r(108,-39,1,5,steel);
    if(level>=4){
      poly(ink,112,-40,117,-39,124,-30,118,-21,112,-20);
      path(gold,113,-40,116,-38,121,-31,116,-23,113,-22);
      path(copper,113,-39,115,-38,120,-31,115,-23);
      r(114,-33,3,10,pal[2]);
    }
    r(113,-37,9,10,ink); r(115,-38,6,1,ink);
    stack(114,-36,6,[amber,gold,copper,bronze,plum,copper,amber,bronze]);
    columns(119,-36,4,[ink,gold,ivory]); r(120,-35,3,6,ink);
    r(120,-35,1,6,copper); r(121,-35,1,6,gold);
    r(122,-34,1,4,white);
    stack(112,-24,9,[ink,iron,ink]); lamp(118,-27);
  }
  function chimney(level) {
    const X=96;
    columns(X-5,-54,12,[ink,coal,iron,steel,slate,coal,coal,coal,ink,slate,ink]);
    flange(X-6,-46,13);
    if(!level) {
      r(90,-57,13,6,ink); r(91,-56,11,4,slate);
      flange(88,-58,17); flange(91,-52,11);
      return;
    }
    poly(ink,85,-61,108,-61,108,-58,101,-50,92,-50,85,-58);
    poly(amber,86,-59,107,-59,101,-52,92,-52);
    poly(bronze,89,-59,107,-59,101,-53,94,-53);
    poly(coal,91,-59,104,-59,100,-54,94,-54);
    poly(iron,88,-59,92,-59,96,-54,93,-54);
    r(88,-60,17,2,ink); bolts(89,-58,6,3,gold,bronze);
    flange(85,-62,23); flange(91,-53,11);
    p(89,-61,white); p(97,-52,gold);
    if (level>=4) {
      for(const k of [-1,1]) {
        const x=96+k*9;
        poly(ink,x-3,-68,x+2,-63,x+2,-61,x-2,-61);
        line(x-2,-66,x,-62,gold); p(x,-63,copper);
      }
      rings(96,-58,3,ink,gold,blue,ice);
    }
  }
  function dome(x,y) {
    rings(x,y,6,ink,bronze,copper);
    columns(x-6,y, -44-y, [ink,bronze,amber,gold,amber,copper,copper,bronze,bronze,copper,bronze,slate,ink]);
    path(gold,x-4,y,x-3,y-3,x-1,y-4,x+2,y-4);
    r(x-3,y-3,2,3,amber); p(x-2,y-3,ivory);
    flange(x-7,-47,15);
  }
  function cab(pal,level) {
    const [low,mid,body,lit,edge]=pal;
    r(3,-52,34,36,ink); r(4,-51,31,30,mid);
    r(6,-47,27,18,body); r(8,-46,23,15,lit);
    for(const x of [4,32])columns(x,-49,19,[bronze,amber,copper]);
    // 胴の名板
    stack(3,-33,32,[ink,amber,bronze]);
    r(5,-30,27,7,low); r(6,-30,25,5,body); r(7,-29,23,4,mid);
    for(let i=0;i<3;i++) r(9,-29+i*2,5,1,low);
    bolts(24,-29,3,3);
    rings(19,-28,5,ink,amber,bronze,red);
    gleam(19,-28,3,gold);
    windowArch(7,-48,12,15);
    windowArch(20,-48,12,15);
    r(10,-46,1,11,copper); r(9,-41,8,1,copper);
    // 機関士、制帽と腕
    r(24,-42,4,5,bronze); r(23,-42,3,4,coal);
    r(25,-41,4,3,'#ffa866'); p(27,-40,ink);
    r(23,-44,5,3,ink); r(24,-43,3,1,deep); r(27,-42,3,1,ink);
    p(27,-43,gold); p(28,-39,'#ffc78c');
    r(23,-37,5,3,deep); r(24,-38,3,1,coral); p(27,-37,plum);
    r(24,-35,6,1,ink); r(27,-36,3,1,'#ffb765'); p(28,-36,ivory);
    // 庇と天窓
    stack(0,-53,40,[ink,plum,red,ink,low]);
    poly(ink,0,-53,6,-57,31,-57,40,-53,40,-51,0,-51);
    poly(red,1,-53,8,-56,29,-56,38,-53,38,-52,1,-52);
    r(7,-56,23,1,coral); r(4,-54,30,1,plum); r(15,-57,13,1,ink);
    r(0,-52,40,1,amber); p(1,-52,ivory);
    stack(9,-60,18,[ink,coral,plum,ink]); r(12,-58,12,1,coal);
    if(level>=3) {
      for(let x=0;x<2;x++) {
        let X=x*30+4;
        line(X,-54,X+(x?3:-3),-57,bronze);
        line(X,-53,X+(x?3:-3),-56,gold);
      }
      r(11,-59,14,1,gold); gleam(18,-58,2,ivory);
    }
    columns(36,-53,22,[ink,copper,gold,bronze,ink]); flange(35,-54,7);
    r(38,-58,2,4,ink); p(38,-57,amber); r(37,-59,4,1,bronze);
    r(4,-23,2,17,ink); r(9,-23,2,17,ink);
    for(let i=-18;i<=-5;i+=4)stack(4,i,7,[iron,ink]);
  }
  // 星の翼。一枚ずつ長さの異なる羽根を重ねる。
  function wing(x,y,light=false) {
    g.save(); g.translate(x,y);
    for (let i=3;i>=0;i--) {
      const a=-26+i*3, b=-15+i*6;
      poly(ink,0,-1,1,5,a+6,b+7,a+2,b+4,a,b,a+14,b+3);
      poly(light?blue:copper,0,0,0,4,a+7,b+6,a+3,b+4,a+2,b+1,a+15,b+4);
      path(light?aqua:amber,-3,1,a+11,b+4,a+1,b+1);
      path(light?white:ivory,-6,0,a+10,b+3,a+1,b+1);
    }
    g.restore();
  }
  function crystal(x,y,H) {
    poly(ink,x,y-H-2,x+7,y-8,x+5,y,x-5,y,x-7,y-8);
    poly(blue,x,y-H,x+6,y-8,x+4,y,x-4,y,x-6,y-8);
    poly(aqua,x,y-H,x+1,y-5,x-6,y-8);
    poly(ice,x,y-H,x-2,y-7,x-4,y-8);
    poly(deep,x+6,y-8,x+4,y,x-1,y);
    gleam(x-2,y-9,2);
  }
  function tender(pal,lv) {
    const [low,mid,body,lit]=pal;
    r(-56,-15,60,4,ink); r(-51,-19,46,8,ink);
    for(let i=0;i<12;i++) {
      const X=-49+i*3, Y=-32-(i*7+2)%5;
      rings(X,Y,3,ink,coal); r(X-1,Y-2,3,1,slate); p(X-1,Y-2,iron);
    }
    r(-50,-33,41,5,ink);
    if(lv>=3) {
      crystal(-38,-32,14); crystal(-19,-32,15); crystal(-28,-32,22);
      flange(-41,-36,26);
    }
    r(-53,-32,48,19,ink);
    r(-52,-31,46,16,mid);
    r(-52,-30,46,11,body); r(-52,-30,46,3,lit);
    stack(-54,-33,50,[ink,amber,bronze]);
    stack(-53,-18,48,[copper,amber,ink,red,plum,ink]);
    for(const X of [-52,-46,-14,-8])columns(X,-30,12,[low,amber,copper]);
    r(-42,-27,26,7,mid);
    bolts(-42,-29,7,4); bolts(-42,-20,7,4,copper);
    if(lv>=3) wing(-23,-25);
    else {
      for(const k of [-1,1])for(let i=0;i<3;i++)r(-29+(k<0?i*2-13:5),-26+i*2,8-i*2,1,i===0?gold:amber);
    }
    const x=lv>=3?-23:-29;
    rings(x,-24,6,ink,copper,gold,lv>=3?deep:plum);
    gleam(x,-24,3,lv>=3?ice:ivory);
    lamp(-53,-27);
    bogie(-52); bogie(-28);
  }
  function engineBody(lv,pal) {
    tender(pal,lv);
    r(0,-20,123,9,ink); r(10,-12,85,5,ink);
    r(17,-15,58,11,coal); r(11,-11,77,4,slate);
    bogie(95);
    dome(54,-50);
    if(lv>=1) dome(72,-51);
    if(lv>=2) {
      r(80,-51,2,8,ink); stack(79,-54,4,[ink,amber,bronze]);
    }
    const [low,mid,body,lit,edge]=pal;
    // ボイラーの曲面と締め輪
    r(28,-44,79,25,ink);
    r(30,-43,76,23,mid);
    r(31,-42,75,12,body);
    r(31,-41,75,5,lit);
    r(31,-40,75,1,edge); r(32,-29,72,8,low);
    r(83,-43,24,23,coal); r(83,-42,24,8,slate);
    stack(84,-41,22,[iron,steel,iron,slate]);
    r(85,-31,20,7,ink);
    for(const X of [43,61,80,103]){
      columns(X,-43,22,[ink,amber,bronze,copper,ink]);
      r(X+1,-41,3,5,gold); r(X+1,-39,3,1,ivory); r(X+1,-30,1,9,copper);
      p(X+2,-27,gold);
    }
    chimney(lv); pilot(pal,lv);
    stack(0,-22,120,[ink,amber,bronze,ink,red,plum,ink]);
    bolts(10,-18,16,7,coral);
    stack(35,-29,72,[ink,iron,coal]); bolts(40,-28,7,10,gold);
    pipe(39,-34,91,-22);
    if(lv>=1) {
      pipe(42,-31,86,-20);
      columns(78,-32,8,[ink,amber,bronze,ink]);
      for(let i=0;i<4;i++)stack(93,-34+i*3,10,[ink,iron,slate]);
    }
    cab(pal,lv);
    if(lv===5) {
      wing(66,-39,true);
      wing(63,-32,true);
    }
    if(lv>=2) {
      rings(65,-34,11,ink,copper,amber,bronze,ink,deep,blue);
      path(gold,56,-37,60,-42,68,-43,72,-40);
      for(let i=0;i<8;i++)p(65+round(cos(i*PI/4)*9),-34+round(sin(i*PI/4)*9),ivory);
      rings(65,-34,5,deep,aqua,blue); gleam(65,-34,5,ice);
    }
    if(lv>=4) {
      wing(104,-31);
      rings(105,-30,5,ink,copper,gold,blue); gleam(105,-30,2,ice);
    }
  }
  function cylinder(pal) {
    r(96,-19,18,10,ink); stack(97,-18,16,[pal[3],pal[4],pal[2],pal[2],pal[1],pal[0],pal[1],pal[0]]);
    for(const x of [96,108]) {
      columns(x,-19,10,[ink,copper,amber,bronze,ink]);r(x+1,-18,2,3,gold); p(x+1,-17,ivory);
    }
    stack(95,-10,19,[ink,iron,ink]); r(103,-14,3,1,amber);
  }

  // 客車。発光窓や機械の動くところだけは、あとから時刻に合わせて描く。
  const liveries={rose:5,tide:2,volt:3,forge:1,star:4,cafe:0,post:1,bell:3,moon:4,kite:0};
  function chassis(pal) {
    r(0,-14,90,4,ink); r(4,-19,82,7,ink); r(29,-12,32,6,ink);
    stack(30,-11,30,[slate,iron,coal,coal]); bolts(34,-9,5,5,iron);
    for(const x of [9,59])bogie(x);
    stack(4,-20,82,[ink,pal[3],pal[2],pal[1],amber,bronze,ink]);
    bolts(7,-18,16,5,gold);
    for(const x of [5,83]) {
      r(x,-28,2,10,ink); lamp(x,-25);
    }
  }
  function saloon(pal) {
    r(7,-41,76,22,ink); r(8,-40,74,20,pal[2]);
    stack(8,-40,74,[pal[0],pal[1],pal[3]]);
    for(const x of [9,18,70,79])columns(x,-38,18,[pal[0],amber,bronze]);
    for(const x of [12,73])windowArch(x,-37,6,12);
    r(21,-25,49,5,pal[1]);
    stack(21,-26,49,[amber,pal[0]]);
    bolts(23,-23,9,5);
  }
  function roof(pal) {
    poly(ink,3,-41,10,-47,80,-47,87,-41,87,-39,3,-39);
    stack(10,-46,70,[pal[4],pal[3],pal[2],pal[2],pal[1]]);
    for(const i of [7,79])r(i,-43,4,3,pal[1]);
    stack(4,-41,82,[amber,bronze,ink]);
    for(const x of [10,26,63,78])columns(x,-46,5,[pal[1],pal[3]]);
  }
  function passenger(x,y,hair,coat) {
    r(x-2,y-1,6,4,hair); r(x-1,y-2,4,1,hair);
    r(x,y,4,3,'#ffae68'); p(x+2,y,ink);
    r(x-2,y+3,6,3,coat); p(x+3,y+4,ivory); r(x-1,y+3,3,1,ivory);
  }
  function panes(x,y,w,h) {
    r(x,y,w,h,ink); r(x+1,y+1,w-2,h-2,'#175769');
    r(x+2,y+2,w-4,h-5,'#288785');
    stack(x+2,y+2,w-4,[ice,'#69d7be','#47ab9e']);
    r(x+2,y+4,1,6,ice); line(x+5,y+6,x+9,y+2,ice);
  }
  function roses() {
    // 三連の温室
    for(let x of [19,70,44]) {
      let h=x===44?16:11, y=x===44?-40:-36;
      rings(x,y,h,ink,copper,gold,'#174659','#5bc4b7','#258b93');
      r(x-h,y,2*h+1,-20-y,ink);
      panes(x-h,y,2*h+1,-20-y);
      path(ice,x-h+4,y-3,x-h+6,y-6,x-h+9,y-8);
      columns(x-1,y-h,10,[bronze,gold,copper]);flange(x-5,y-1,11);
      for(let i=-1;i<=1;i+=2) r(x+i*(h-2),y-2,1,-20-y,bronze);
    }
    r(43,-60,3,4,ink); gleam(44,-58,2,gold);
    for(let i=0;i<32;i++){
      let x=12+(i*17)%66,y=-23-((i*7)%12)-(x>31&&x<56?6:0);
      path('#103e3c',x,-20,x,y+5,x+3,y);
      for(let j=0;j<3;j++){
        const y2=y+j*4;
        if(y2>-22)break;
        poly(j%2?'#286b42':'#469631',x-4,y2,x+3,y2+1,x+3,y2+4,x,y2+5);
        r(x-3,y2,3,1,'#abdc3c');
      }
      if(i%2){
        rings(x,y,3,plum,i%3?'#e73354':'#ff70a2',red);
        r(x-1,y-2,3,1,'#ffaea0'); p(x-2,y-1,coral); p(x+1,y,gold);
      }
    }
    for(const [x,y] of [[16,-27],[24,-30],[36,-27],[44,-36],[51,-30],[70,-29]]) {
      rings(x,y,3,plum,'#f43e64',red);r(x-1,y-2,3,1,'#ffaba2');p(x,y,gold);
    }
    for(const x of [8,28,58,79])columns(x,-35,15,[bronze,amber,copper]);
    stack(9,-22,72,[paints[5][2],gold,bronze]);
    for(let x of [9,27,57,79])r(x,-30,1,4,ivory);
  }
  function aquarium(){
    for(const x of [14,43,70]) {
      columns(x,-53,10,[ink,copper,amber,copper,bronze,ink]);
      flange(x-2,-52,10);
    }
    r(8,-46,74,27,ink);
    panes(9,-45,72,26);
    for(let i=0;i<20;i++) {
      r(11,-42+i,68,1,i<3?aqua:i<6?'#1abfe9':i<10?'#008ecd':i<14?'#2862af':deep);
    }
    for(let i=0;i<18;i++) {
      let x=12+i*4;
      if(i<17)r(x,-43+i%3,3,1,ice);
      const k=i%4?paints[0][3]:coral;
      path(k,x,-21,x,-23-i%3,x-2,-25-i%5);
      path(k,x,-21,x+2,-26);
      r(x,-23,4,2,i%3?deep:paints[0][1]);
    }
    for(let x of [8,76])columns(x,-45,25,[ink,amber,gold,bronze,ink]);
    stack(7,-48,75,[ink,amber,copper,ink]);
    for(let x of [18,33,65])line(x,-37,x+4,-41,ice);
    for(let x of [16,69])r(x,-34,1,7,aqua);
    r(11,-22,68,2,deep);
  }
  function battery() {
    for(let x of [10,65]){
      r(x,-41,15,22,ink);
      columns(x+1,-39,18,[bronze,copper,amber,gold,amber,copper,copper,bronze,bronze,bronze,copper,amber,bronze]);
      for(let k=0;k<6;k++)r(x+1,-38+3*k,13,1,coal);
      columns(x+5,-49,10,[ink,iron,steel,slate,ink]);
      for(let y=-49;y<=-41;y+=3)flange(x+3,y,9);
      rings(x+7,-51,4,ink,amber,gold); r(x+5,-53,3,1,ivory);
    }
    r(27,-43,36,24,ink); r(28,-41,34,18,deep);
    for(let x of [27,58])columns(x,-42,22,[ink,copper,gold,bronze,ink]);
    rings(45,-34,15,ink,copper,amber,bronze,ink,deep);
    poly(gold,47,-44,38,-32,44,-32,41,-23,52,-36,46,-36);
    path(white,47,-43,41,-33,46,-33,43,-26);
    bolts(28,-22,7,5);
  }
  function furnace() {
    for(let x of [10,54,66]) {
      columns(x,-50,30,[ink,slate,iron,slate,coal,coal,ink,ink]);
      for(let y of [-50,-44,-30])flange(x-1,y,10);
    }
    r(10,-30,70,10,ink); r(12,-29,66,7,plum);
    for(let x=13;x<78;x+=4)r(x,-28,2,5,fire);
    rings(39,-33,17,ink,red,plum,coal);r(22,-33,35,13,ink);
    columns(28,-53,10,[ink,iron,steel,slate,iron,coal,slate,coal,coal,amber,copper,coal,coal,slate,iron,coal,coal,ink,coal,iron,slate,ink]);
    flange(26,-55,26);flange(26,-48,26);
    rings(39,-32,13,ink,copper,gold,bronze,ink,plum,red);
    r(31,-31,17,8,red); stack(30,-25,19,[amber,copper,plum,ink]);
    bolts(23,-22,9,4);
  }
  function observatory(){
    const violet=paints[4];
    for(let x of [9,65]){
      r(x,-37,16,17,ink); r(x+1,-36,14,16,violet[2]);
      windowArch(x+3,-35,10,12);
      flange(x-2,-39,20);
    }
    rings(43,-31,22,ink,amber,violet[1],violet[2]);
    r(21,-31,45,11,ink); r(23,-30,41,9,violet[1]); r(24,-29,39,2,violet[2]);
    path(violet[4],26,-38,33,-47,40,-50,46,-51);
    path(gold,38,-51,33,-45,30,-37,29,-29);
    path(gold,46,-51,52,-45,55,-37,56,-29);
    stack(20,-33,46,[ink,amber,copper,ink]);
    // 望遠鏡
    poly(ink,35,-41,67,-60,74,-47,43,-32);
    poly(copper,37,-41,67,-58,72,-48,43,-33);
    poly(gold,39,-41,66,-57,68,-54,41,-38);
    poly(amber,42,-38,68,-53,70,-51,44,-36);
    for(let x=51;x<=67;x+=8) {
      let y=-48-(x-51)/2;
      line(x,y,x+5,y+9,bronze);line(x-1,y-1,x+5,y+8,ink);
    }
    path(ink,64,-59,68,-61,75,-49,71,-46);
    for(let i=0;i<4;i++)line(65+i,-59,71+i,-48,[amber,ink,blue,ice][i]);
    rings(41,-35,6,ink,gold,violet[1]);gleam(41,-35,3);
    bolts(26,-24,7,5);
  }
  function restaurant(){
    saloon(paints[0]); roof(paints[0]);
    for(let i=0;i<3;i++){
      const x=22+i*16;
      windowArch(x,-37,15,12);
      if(i!==1) passenger(x+6,-31,i===0?bronze:slate,i===0?red:deep);
      else {
        r(x+4,-30,6,4,white);r(x+10,-30,2,3,ivory);r(x+4,-30,6,1,bronze);
      }
    }
    r(18,-45,54,8,ink);
    for(let i=0;i<10;i++) {
      const x=20+i*5;
      r(x,-44,5,8,i%2?ivory:coral);r(x,-39,5,3,i%2?gold:red);
      r(x+1,-36,3,1,i%2?amber:plum);
    }
    // 屋上のカップ
    r(35,-55,17,10,ink);r(36,-54,15,8,ivory);r(37,-54,13,2,bronze);
    r(51,-54,5,6,ink);r(51,-53,4,4,gold); r(51,-52,2,2,deep);
    r(34,-47,20,1,amber);r(38,-52,2,5,white);
    r(35,-46,18,1,ink);
  }
  function mailCar() {
    saloon(paints[1]); roof([ink,coal,slate,iron,steel]);
    for(let x of [22,59]){
      windowArch(x,-36,9,10);r(x+4,-35,1,9,bronze);
    }
    r(32,-38,26,17,ink); r(33,-37,24,15,gold); r(34,-36,22,13,ivory);
    path(copper,34,-25,43,-32,47,-32,56,-25);
    path(copper,33,-36,45,-28,56,-36);
    rings(45,-30,2,plum,red,coral);
    for(let i=0;i<2;i++){
      const x=20+27*i;
      r(x,-54,22,8,ink); r(x+1,-53,20,6,i?red:copper);
      r(x+1,-53,20,1,i?coral:amber);
      for(let w of [3,17])columns(x+w,-53,6,[bronze,gold]);
      stack(x+8,-56,6,[ink,bronze]);
    }
  }
  function belfry(){
    for(let x of [10,65]){
      r(x,-31,15,11,ink);
      r(x+1,-30,13,9,deep);
      windowArch(x+3,-34,9,12); flange(x-2,-36,19);
      rings(x+7,-38,3,ink,copper,gold);
    }
    for(let x of [25,59]){
      columns(x,-48,28,[ink,bronze,gold,amber,copper,ink]);
      for(let y of [-46,-28,-23])flange(x-1,y,8);
    }
    poly(ink,18,-46,45,-60,72,-46,72,-43,18,-43);
    poly(red,20,-46,45,-58,70,-46); poly(coral,30,-48,45,-58,51,-46);
    path(gold,19,-46,45,-59,71,-46);
    path(amber,32,-46,45,-58,58,-46);
    flange(18,-47,54);rings(45,-59,2,ink,gold,ivory);
  }
  function sleeper(){
    saloon(paints[4]);roof(paints[2]);
    for(let x of [21,33,45,57]){
      windowArch(x,-37,12,12);
      poly(paints[4][1],x+1,-36,x+8,-36,x+1,-27);
      poly(paints[4][2],x+5,-36,x+11,-36,x+11,-28);
      r(x+1,-27,10,1,ice);
    }
    rings(45,-46,11,ink,amber,gold);
    disc(49,-49,8,deep);
    gleam(49,-49,3); gleam(44,-45,1,aqua);
    for(let x of [15,26,63,74])gleam(x,-43,2,gold);
  }
  function airship(){
    for(let x of [22,58]){
      columns(x,-46,21,[ink,amber,bronze,ink]);
      line(x,-39,40,-28,bronze);
    }
    r(22,-30,46,10,ink);r(23,-29,44,8,deep);
    for(let x of [26,36,46,56])windowArch(x,-30,8,9);
    for(let i=0;i<2;i++) {
      const m=i?1:-1;
      poly(ink,45,-45,45+m*35,-57,45+m*30,-44,45+m*35,-34);
      poly(red,45,-45,45+m*33,-55,45+m*28,-44,45+m*33,-36);
      line(45,-45,45+m*32,-54,coral);
    }
    for(let x=-29;x<=29;x++) {
      let h=round(sqrt(1-(x/29)**2)*13);
      r(45+x,-45-h,1,h*2+1,ink);
      if(h<2)continue;
      r(45+x,-44-h,1,h*2-1,copper);r(45+x,-44-h,1,h+2,amber);
      r(45+x,-44-h,1,round(h*.68),gold);
      r(45+x,-44,1,1,bronze);
      if(x%13===0) columns(45+x,-44-h,2*h-1,[bronze]);
    }
    r(27,-54,12,2,ivory);rings(45,-45,7,ink,gold,paints[0][1]);gleam(45,-45,4,ice);
    r(8,-32,16,5,ink); r(10,-31,11,3,red);r(15,-31,2,3,gold);
  }
  const factories={rose:roses,tide:aquarium,volt:battery,forge:furnace,star:observatory,cafe:restaurant,post:mailCar,bell:belfry,moon:sleeper,kite:airship};
  function chime(t,F) {
    const angle=round(3*sin(4*t)+7*F*sin(16*t))*.035;
    g.save();g.translate(0,-44);g.rotate(angle);g.translate(0,44);
    sprite('bronze bell',-13,-44,27,25,()=>{
      rings(0,-23,3,ink,copper,gold);rings(0,-36,8,ink,bronze,amber);
      columns(-8,-36,10,[ink,copper,amber,gold,gold,amber,amber,copper,copper,copper,bronze,bronze,bronze,copper,copper,amber,ink]);
      flange(-10,-30,21);flange(-11,-27,23);
      p(-4,-40,ivory);r(-5,-38,2,5,ivory);r(-5,-36,1,3,white);
      r(-1,-43,3,2,copper);gleam(1,-34,2);
    });
    g.restore();
  }
  function fish(t,i) {
    const a=t*(.58+i*.08)+i*2.15;
    const x=45+round(24*sin(a)), y=-38+i*5+round(sin(3*a));
    const dir=cos(a)<0?-1:1;
    const color=[gold,coral,aqua][i];
    r(x-3,y-1,7,3,ink);r(x-2,y-2,4,1,color);
    r(x-3,y-1,7,2,color);r(x-dir,y-1,2,2,ivory);p(x+dir*2,y-1,ink);
    if(abs(sin(t*8+i))<.7)r(x-dir*5,y-2,1,5,color);
    r(x-dir*4,y-1,1,3,color);
    p(x+4*dir,y-2,ice);
  }
  function animateCar(id,t,F) {
    switch(id) {
      case 'tide':
        for(let i=0;i<3;i++)fish(t,i);
        for(let i=0;i<9;i++) {
          const x=14+i*7+round(sin(t*2+i)), y=-25-floor((8*t+3*i)%16);
          p(x,y,ice);if(i%3===1)p(x+1,y+1,aqua);
        }
        break;
      case 'forge':
        for(let i=-7;i<=7;i++){
          let h=round((1-abs(i)/13)*(10+2*sin(t*12+i)+2*sin(t*10+i*2)));
          r(39+i,-25-h,1,h,fire);r(39+i,-25-floor(h*.6),1,floor(h*.6),gold);
          if(abs(i)<3)r(39+i,-28,1,3,white);
        }
        glow(39,-30,17,coral,.4+.1*sin(t*8));break;
      case 'rose':
        for(let i=0;i<5;i++){
          let x=12+i*14+round(4*sin(t+i)), y=-45+floor((t*7+i*6)%22);
          r(x,y,2,1,'#ff788e');p(x,y-1,'#ffcbc1');
        }break;
      case 'star':
        gleam(74,-55,round(1.6+1.4*sin(3*t)),ice);glow(73,-55,7,aqua,.38);
        break;
      case 'post':
        if(sin(t*2)>.6)gleam(46,-31,1,gold);break;
      case 'cafe':
        for(let i=0;i<6;i++)p(40+i%2*6+round(sin(t*4+i)), -56-floor((t*6+i)%6),white);
        break;
      case 'moon':
        for(let i=0;i<4;i++)gleam(27+i*10,-44-round(6*sin(i*2+t)),round(.9+sin(t*3+i)),ivory);
        break;
      case 'kite': {
        const h=round(12*sin(t*18));
        line(9,-30,7,-30+h,ink);line(9,-30,11,-30-h,ink);
        line(10,-30,8,-30+h,gold);line(10,-30,12,-30-h,gold);
        rings(10,-30,2,ink,copper,ivory);break;
      }
      case 'bell':
        g.translate(45,0);chime(t,F);g.translate(-45,0);break;
      case 'volt': {
        const u=floor(t*10)*2;
        for(let i of [-1,1]) {
          glow(45+28*i,-51,9,gold,.45);
          if(F>0||sin(3*t)>.1)
            path(ivory,45+i*28,-51,45+i*21,-56+round(4*sin(u+i)),45+i*16,-51,45+i*13,-54+round(3*sin(u+2)),45+i*7,-47);
        }
        glow(45,-34,16,gold,.24+.18*sin(4*t));break;
      }
    }
  }
  function wagon(id,x,t,d,F,night) {
    g.save();
    g.translate(x,0);
    const index=liveries[id]??0;
    sprite('car/'+id,0,-62,90,62,()=>{
      chassis(paints[index]);
      (factories[id]??restaurant)();
    });
    for (let X of [14,25,64,75])rollingWheel(X,5,d/5);
    animateCar(id,t,F);
    if(night>.05) {
      glow(5,-25,10,fire,.55*night);glow(83,-25,10,fire,.55*night);
    }
    if(F>.001) {
      let color=[ice,coral,aqua,gold,'#fa8dff','#ccff58'][index];
      g.globalCompositeOperation='lighter';
      glow(45,-31,55,color,.85*F);
      g.globalAlpha*=Math.min(1,F*2);
      for (let i=0;i<18;i++){
        const y=-14-i*13%31-round((1-F)*(30+i*7%26));
        const xx=6+(i*47)%77+round(3*sin(i+t*6));
        gleam(xx,y,i%3?1:3,color);
      }
    }
    g.restore();
  }
  function car(ctx,id,left,rail,t=0) {
    g=ctx;
    g.save();g.imageSmoothingEnabled=false;g.translate(round(left),round(rail));
    wagon(id,0,t,0,0,0);
    g.restore();
  }
  // 急加速や停車で古い煙の位置が跳ねないように、わずかな走行履歴を使う。
  const tracks = new WeakMap();
  function track(x,t,speed) {
    let records=tracks.get(g);
    const last=records?.[records.length-1];
    if(!last||t<last.t||t-last.t>1||x<last.x||x-last.x>170*(t-last.t)+10) {
      records=[{t:t-4,x:x-4*speed},{t,x}];
      tracks.set(g,records);
    }
    else if(t-last.t>.032)records.push({t,x});
    while(records.length>2&&records[1].t<t-4)records.shift();
    let i=records.length-1;
    return age=>{
      const time=t-age;
      while(i>0&&records[i].t>time)i--;
      const a=records[i], b=records[i+1]||{t,x};
      return x-a.x-(b.x-a.x)*(time-a.t)/(b.t-a.t||1);
    };
  }
  function smoke(x,t,speed,level,boost,night) {
    const distance=track(x,t,speed);
    const alpha=g.globalAlpha;
    const nozzle=level===0?-58:-62;
    const draft=Math.min(1,speed/36);
    const dark=night>.5;
    const puffColor=dark?'#8b8fb2':'#a9bdde', mid=dark?'#a4aec6':'#d7e1f1', sun=dark?'#d8d8ff':white;
    // 煙突から最初は勢いよく、上では風に沿って広がる
    for(let i=0;i<32;i++) {
      const age=(i+(t*10)%1)/10;
      const seed=floor(t*10)-i;
      const pulse=sin(seed*1.6)+.5*sin(seed*.43);
      const X=round(96-distance(age)*.88-11*age+age*sin(t*2.3+seed)*3);
      const Y=nozzle-round((11+3*pulse)*(1-Math.exp(-age*6))+age*(14+1.7*cos(seed*3.8))+sin(t*4+seed));
      const R=Math.max(2,round((4+Math.min(9,age*7)+3*pulse+boost)*(.56+.44*draft)));
      g.globalAlpha=alpha*(1-age/3.3)*(.81+.12*pulse)*(.5+.5*draft);
      g.translate(X,Y);
      const pose=abs(seed)%3;
      sprite('puff'+R+dark+pose,-2*R,-2*R,4*R+2,4*R+2,()=>{
        const small=round(R*.55),tiny=round(R*.25);
        disc(0,0,R,puffColor);
        disc(-R,pose,tiny+1,puffColor);disc(small,1,small,puffColor);
        disc(0,-tiny,R,mid);disc(small,0,small+1,mid);disc(-small,pose-1,small,mid);
        disc(-small,-tiny,small,sun);disc(small,-1-pose,small,sun);disc(pose-2,-small,round(R*.78),sun);
        if(pose===1)disc(tiny,tiny,tiny,sun);
        if(pose!==1)disc(-R-tiny,small+2,1,mid);
        if(pose===2)disc(R+2,-small,1,mid);
      });
      g.translate(-X,-Y);
    }
    g.globalAlpha=alpha;
  }
  function steam(t,x,speed,level,boost) {
    const alpha=g.globalAlpha;
    if(speed>2) {
      for(let i=0;i<8;i++){
        const age=((x/34+i*.055)%1);
        const px=round(101-age*27-i),py=-6-round(age*age*12+sin(i*3)*age*4);
        g.globalAlpha=alpha*(1-age)*(.28+.28*boost);
        disc(px,py,1+round(age*4),white);
      }
    }
    g.globalAlpha=alpha;
    if(level===5||boost>.05) {
      const f=level===5?.24+.76*boost:boost;
      g.globalCompositeOperation='lighter';
      for(let i=0;i<34;i++){
        const a=(i*.537+t*(1+i*.018))%1, xx=round(96-a*(84+speed)), y=round(-60-a*(80*((i*3.3)%1)-7));
        g.globalAlpha=alpha*Math.min(1,2*(1-a)*f);
        if(i%6===0)gleam(xx,y,round(1+2*sin(a*PI)),gold);
        else r(xx,y,1+round(a*boost*4),1,i%2?ice:gold);
      }
      for(let i=0;i<26;i++){
        const a=(i*.425+t*2.3)%1, xx=round((i*83)%180-56-a*40), y=-round(2+a*((i*49)%16));
        g.globalAlpha=alpha*(1-a)*f;r(xx,y,1+round(4*a),1,i%3===0?fire:gold);
      }
      g.globalAlpha=alpha;
    }
  }
  function draw(ctx,{front,rail,t=0,x=0,speed=0,level=0,paint=0,cars=[],boost=0,flash=[],night=0}) {
    g=ctx;
    g.save();
    g.imageSmoothingEnabled=false;
    g.translate(round(front)-134,round(rail));
    const pal=paints[paint]||paints[0];
    smoke(x,t,speed,level,boost,night);
    for(let i=cars.length-1;i>=0;i--)wagon(cars[i],-56-90*(i+1),t,x,flash[i]||0,night);
    const bounce=speed>2&&sin(x*.18)>.92?-1:0;
    g.translate(0,bounce);
    sprite('body'+level+'/'+paint,-56,-70,190,70,()=>engineBody(level,pal));
    // 停車中に機関士が窓から手を振る
    if(speed<2 && t%5<2.3){
      const x=29+round(sin(t*12));
      line(26,-35,x,-37,deep);r(x,-39,2,2,white);
    }
    g.translate(0,-bounce);
    for(const X of [-46,-35,-22,-11])rollingWheel(X,5,x/5);
    runningGear(x);
    cylinder(pal);
    // 灯りを重ねる。夜は前照灯の光芒が遠くまで届く。
    g.globalCompositeOperation='lighter';
    if(night>.05) {
      const beam=g.createLinearGradient(122,0,225,0);
      beam.addColorStop(0,'#ffca6e99');beam.addColorStop(1,'#ffe29600');
      g.save();
      g.globalAlpha*=night;
      g.fillStyle=beam;g.beginPath();g.moveTo(122,-35);g.lineTo(225,-56);
      g.lineTo(225,-6);g.lineTo(122,-29);g.closePath();g.fill();
      g.restore();
    }
    glow(122,-32,15+night*14,gold,.57+.25*night);
    glow(19,-41,18,fire,.07+.21*night);glow(-53,-27,8,fire,.34+.36*night);
    if(level>=2) {
      glow(65,-34,16+boost*10,aqua,.25+.15*sin(t*4)+.5*boost);
      if(level>=3)glow(-28,-42,18,aqua,.2+.13*sin(t*3)+.35*boost);
    }
    if(boost>.02) {
      glow(95,-62,26,fire,boost*.6);
      for(let x of [22,46,70])glow(x,-12,17,coral,.4*boost);
    }
    g.globalCompositeOperation='source-over';
    steam(t,x,speed,level,boost);
    g.restore();
  }
  return {draw,car,length:cars=>190+90*cars.length};
})();
