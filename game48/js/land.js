// 旅立ちの老樹と、世代ごとの丘。背景を下絵に焼き、風と光だけを毎フレーム描く。
(() => {
  'use strict';
  const W = 1440, H = 810, PI = Math.PI, TAU = PI*2;
  const { sin, cos, abs, pow, floor } = Math;
  let c, seed, hill, bloom;
  const cache = {};
  const rnd = () => (seed = (Math.imul(1664525, seed)+1013904223)>>>0) / 4294967296;
  const R = (lo,hi) => lo + rnd()*(hi-lo);
  const pick = list => list[floor(rnd()*list.length)];
  const grad = (g, stops) => {
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s)); return g;
  };
  const linear = (x,y,u,v,...s) => grad(c.createLinearGradient(x,y,u,v),s);
  const rad = (x,y,r,...s) => grad(c.createRadialGradient(x,y,0,x,y,r),s);
  function oval(x,y,w,h,col,a=0) {
    c.fillStyle=col; c.beginPath(); c.ellipse(x,y,w,h,a,0,TAU); c.fill();
  }
  function paint(shape,col) {
    c.fillStyle=col; c.fill(new Path2D(shape));
  }
  function line(shape,col,w=1) {
    c.strokeStyle=col; c.lineWidth=w; c.stroke(new Path2D(shape));
  }
  function poly(pts,col) {
    c.beginPath(); c.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++) c.lineTo(pts[i][0],pts[i][1]);
    c.fillStyle=col; c.fill();
  }
  function glow(x,y,w,col,h=w) {
    c.save(); c.translate(x,y); c.scale(w,h);
    c.fillStyle=rad(0,0,1,col,col.slice(0,7)+'00'); c.fillRect(-1,-1,2,2); c.restore();
  }
  function leaf(x,y,a,l,w,col,vein) {
    const dx=l*cos(a), dy=l*sin(a), nx=-w*sin(a), ny=w*cos(a);
    c.beginPath(); c.moveTo(x,y);
    c.quadraticCurveTo(x+dx*.3+nx,y+dy*.3+ny,x+dx,y+dy);
    c.quadraticCurveTo(x+dx*.58-nx,y+dy*.58-ny,x,y);
    c.fillStyle=col; c.fill();
    if (vein) {
      c.beginPath(); c.moveTo(x,y);
      c.quadraticCurveTo(x+dx*.3+nx*.16,y+dy*.3+ny*.16,x+dx*.85,y+dy*.85);
      c.strokeStyle=vein; c.lineWidth=Math.max(.7,w*.07); c.stroke();
    }
  }
  function flower(x,y,s,col) {
    const a=R(0,TAU);
    for(let k=0;k<5;k++) {
      const b=a+k*TAU/5;
      oval(x+s*.59*cos(b),y+s*.44*sin(b),s*.53,s*.34,col,b);
    }
    oval(x,y,s*.36,s*.28,'#ef922c'); oval(x-s*.05,y-s*.12,s*.24,s*.17,'#ffe568');
  }
  function cloud(x,y,w,h,high) {
    const style=linear(x,y-h,x,y,high?'#fffdf2ce':'#ffffee86',high?'#fff8dba8':'#fff1ce64');
    for (let i=0;i<44;i++) {
      const p=R(-1,1), d=(.94-p*p)*R(.21,.48);
      oval(x+p*w,y-h*(.2+Math.max(0,d))+R(-1,1),w*R(.08,.32),h*(.12+Math.max(.01,d)),style,-.02);
    }
    for (let i=0;i<19;i++)
      oval(x+w*R(-1.37,1.37), y+R(-h*.3,h*.13),w*R(.05,.52),R(.8,4),'#fffce191',R(-.03,.005));
  }
  // 山稜の間隔を変え、風の抜ける谷に光を通す。
  function ridge(points,top,bottom,jag,forest=0) {
    const chain=[];
    function rough([x,y],[u,v],height) {
      if (u-x<4) {chain.push([x,y]); return;}
      const p=[(x+u)/2,(y+v)/2+R(-height,height)];
      rough([x,y],p,height*.64); rough(p,[u,v],height*.64);
    }
    for(let i=1;i<points.length;i++) rough(points[i-1],points[i],jag);
    chain.push(points[points.length-1]);
    const ys=points.map(p=>p[1]);
    const g=linear(0,Math.min(...ys),0,Math.max(...ys)+45,top,bottom);
    poly([...chain,[W,H],[0,H]],g);
    if(forest) for(const [x,y] of chain) {
      const z=forest*(.42+.3*sin(x*.043)+R(.05,.58));
      for(let k=0;k<2;k++){
        const u=x+R(-3,3);
        if(k) oval(u,y,z*.65,z*R(.26,.68),g);
        else poly([[u-z*.27,y+2],[u+z*.03,y-z*R(.15,1)],[u+z*.27,y+2]],g);
      }
    }
  }
  function sky() {
    c.fillStyle=hill?linear(0,0,0,214,'#69cddf','#b7e6e1','#ffebbb'):
      linear(0,-32,0,528,'#4bbed0','#96e0db','#ffefb9','#ffce87','#ffefc7');
    c.fillRect(0,0,W,H);
    if(hill) {
      cloud(142,100,189,105,true); cloud(719,119,265,80,true);
      cloud(434,140,254,37,false);
      ridge([[0,118],[87,92],[164,167],[205,146],[300,192],[502,143],[584,173],[778,117],[900,154],[975,109],[1384,58],[W,121]],'#71bbbf','#d5e9c8',11);
      ridge([[0,135],[139,178],[357,201],[574,184],[659,172],[729,201],[838,160],[1160,164],[W,137]],'#56a7a6','#a6d8ae',7,9);
      ridge([[0,174],[121,195],[274,217],[550,199],[738,217],[829,194],[1000,181],[W,201]],'#397d7b','#89baa3',3,14);
      glow(289,113,550,'#fff5ba85');
      return;
    }
    cloud(129,238,288,183,true); cloud(259,203,185,81,true);
    cloud(600,280,191,63,false); cloud(444,133,198,24,false);
    cloud(706,83,245,42,false); cloud(1347,392,378,233,true);
    cloud(119,386,238,102,true);
    glow(302,278,475,'#fff8d9');
    glow(640,327,307,'#fff4c0');
    glow(640,327,132,'#fffcdd');
    oval(640,327,58,58,'#ffffeb');
    for(let k=0;k<65;k++) oval(R(0,1050), R(320,480),R(70,300),R(.2,2.6),'#fffbd275');
    ridge([[0,365],[86,411],[136,387],[224,475],[349,450],[523,475],[624,418],[688,468],[780,365],[889,445],[1000,397],[1344,310],[W,333]],'#91bfc2','#ffde9e',17);
    ridge([[0,406],[111,431],[180,463],[264,449],[386,516],[515,468],[620,491],[744,459],[844,422],[905,446],[961,394],[997,400],[1083,467],[W,362]],'#6aa9b2','#f7dc9f',11);
    // 乾きかけた台地の先にある石の門。
    for(const [x,y,s] of [[47,442,.83],[770,474,1],[1353,422,1.25]]) {
      c.save(); c.translate(x,y); c.scale(s,s);
      paint('M-57 25 L-37 -5 L-31 -44 L-27 -44 L-24 -69 L-5 -69 L-5 -61 L4 -61 L8 -26 L20 -21 L24 -40 L38 -41 L42 -7 L61 21Z','#81acaa');
      paint('M-57 25 L-37 -5 L-31 -44 L-27 -44 L-24 -69 L-17 -69 L-19 -28 L-13 -24 L-17 -8 L-3 19Z','#f9d88eaf');
      c.restore();
    }
    for(let k=0;k<30;k++) oval(R(0,W), R(408,505),R(44,197),R(.2,3.5),'#fff6c959');
    ridge([[0,455],[174,501],[268,520],[368,529],[505,495],[658,523],[802,461],[950,516],[1025,472],[W,425]],'#72aba5','#fcdf93',5,6);
    ridge([[0,497],[227,531],[509,547],[726,510],[796,516],[1008,469],[1121,525],[W,420]],'#58978e','#edda8a',3,9);
    // 水面と反射
    c.fillStyle=linear(0,537,0,690,'#c9dfa1','#8bcdc1','#367c85');
    c.fillRect(0,537,W,220);
    for(let k=0;k<490;k++) oval(R(100,1200),R(538,680),R(2,69),R(.2,1.6),'#e3facc99');
    for(let k=0;k<105;k++) oval(631+R(-137,137)*rnd(),R(538,633),R(1,43),R(.25,1.6),'#ffffe9');
    ridge([[0,504],[153,534],[260,561],[497,565],[572,598],[741,646],[1084,730],[W,710]],'#38867c','#a9cb7d',3,9);
    ridge([[0,649],[381,643],[641,597],[702,570],[761,577],[824,527],[939,507],[1313,522],[W,466]],'#3a8880','#8cbd72',3,13);
    ridge([[0,567],[162,551],[343,582],[464,597],[636,674],[1053,669],[W,527]],'#236766','#8ebd73',4,15);
    // 題字のために白く霞ませる
    glow(313,298,587,'#fff9d9',425);
    glow(337,346,451,'#fff4c7',337);
    glow(634,371,376,'#fff4bcbc',243);
    glow(637,322,135,'#fff18b');
    oval(635,321,48,48,'#fffef1');
    glow(633,322,70,'#fffefa');
    for(let i=0;i<8;i++) {
      const a=.26+i*.12, b=a+R(.03,.125);
      poly([[639,319],[625+510*cos(a),340+510*sin(a)],[625+510*cos(b),340+510*sin(b)]],rad(639,319,457,'#ffffdd92','#ffffc400'));
    }
  }

  function rim(x) {
    return hill ? 204+pow((x-491)/88,2)+5*sin(x*.01) :
      545+142/(1+Math.exp((x-660)*.008))+22*cos(.004*x)+17*sin(x*.005);
  }
  const greens=['#477f38','#73a940','#aec542','#e2da54','#feef93'];
  const shade=['#133e41','#146151','#277756','#438845','#6ca03b'];
  function grass(x,y,z,pal) {
    for(let i=0;i<4;i++) {
      const l=z*R(.48,1.36), a=R(-2,-.65), dx=cos(a)*l, dy=sin(a)*l;
      const w=z*.17;
      c.fillStyle=pick(pal); c.beginPath(); c.moveTo(x-w,y);
      c.quadraticCurveTo(x+dx*.35-w,y+dy*.7,x+dx,y+dy);
      c.quadraticCurveTo(x+dx*.35+w,y+dy*.7,x,y); c.fill();
    }
  }
  function meadow() {
    const pts=[];
    for(let x=0;x<=W;x+=5) pts.push([x,rim(x)]);
    poly([...pts,[W,H],[0,H]],hill?
      linear(0,211,0,H,'#b7d660','#a3c856','#7ab254','#539555'):
      linear(0,546,0,H,'#f6e56d','#bfdd50','#8fb634','#519443','#1d654b'));
    for(let i=0;i<870;i++) {
      const x=R(0,W), y=rim(x)+R(0,14);
      grass(x,y,R(2,11),greens.slice(2));
    }
    c.save();
    c.beginPath(); pts.forEach(([x,y])=>c.lineTo(x,y));
    c.lineTo(W,H); c.lineTo(0,H); c.clip();
    for(let i=0;i<1180;i++){
      const x=R(0,W), y=R(rim(x),H), r=R(10,80);
      oval(x,y,r,R(1,13),pick(['#3b735614','#ffe07629','#ffffcd1a']),-.06);
    }
    if(!hill) {
      glow(1132,632,382,'#005e56ad',112);
      paint('M996 608Q1110 543 1520 603L1480 733Q1289 731 1148 671L899 654L1098 639L870 618Z',linear(913,623,1221,633,'#155f4c00','#155f4cb7'));
      glow(780,630,260,'#fcf89aaf',130);
    }
    for(let i=0;i<(hill?4250:2900);i++){
      const x=R(0,W), y=R(rim(x),H), z=hill?y*.011:1+(y-rim(x))*.04;
      const shadow=!hill && ((x>1000&&y>578&&y<686) || y>735+19*sin(x*.008));
      c.globalAlpha=hill?.34:.82;
      const pal=shadow?shade:greens;
      if(rnd()<.49) grass(x,y,z*R(.6,1.6),pal);
      else oval(x,y,z*R(.4,3),z*R(.08,.38),pick(pal),R(-.24,.04));
    }
    c.restore();
  }
  function sprig(x,y,z,a,pal) {
    const dx=z*cos(a),dy=z*sin(a);
    c.beginPath(); c.moveTo(x,y);
    c.quadraticCurveTo(x+dx*.21,y+dy*.59,x+dx,y+dy);
    c.lineWidth=z*.028; c.strokeStyle=pal[3]; c.stroke();
    for(let k=0;k<8;k++) {
      const f=.15+k*.113;
      const u=x+dx*(.42*f+.58*f*f),v=y+dy*(1.18*f-.18*f*f);
      leaf(u,v,a+(k%2?-1:1)*(.77+.5*(1-f)),z*(1-f*.6)*.38,z*.18*(1-f*.6),pal[k%2?1:2],pal[3]);
    }
    leaf(x+dx,y+dy,a,z*.26,z*.12,pal[2],pal[3]);
  }
  const petals=['#ffffff','#fffbe5','#ffdb62','#ff9672','#ff7361'];
  function daisies(x,y,z,n) {
    const color=pick(petals);
    for(let k=0;k<n;k++) {
      const u=x+z*R(-3,3),v=y+R(-1,1)*z*.44;
      const l=R(1.6,4)*z;
      line('M'+u+' '+v+'q'+(-l*.15)+' '+(-l*.68)+' '+(l*.21)+' '+(-l),'#4d8139',z*.16);
      leaf(u,v-l*.16,R(-2.9,-2.2),z*1.3,z*.7,'#73a83c');
      leaf(u,v-l*.32,R(-.95,-.29),z*1.6,z*.7,'#b3c844');
      flower(u+l*.21,v-l,R(.45,1)*z,color);
    }
  }
  function border() {
    const edge=x=>hill?818-150*Math.exp(-x*.038):
      786+15*sin(x*.009)-145*Math.exp(-x*.008)-180*Math.exp((x-W)*.006);
    if(!hill) for(let i=0;i<220;i++) {
      const x=R(0,W),y=R(rim(x)+15,H);
      if(x>720 && x<1020 && y<747) continue;
      const s=1+(y-rim(x))*.029;
      if(i<143) daisies(x,y,s*R(.52,1.45),3);
      else grass(x,y,s*4,shade);
    }
    for(let k=0;k<700;k++){
      const x=R(0,W),y=R(edge(x)+10,H+36);
      grass(x,y,R(10,52),shade);
    }
    for(let i=0;i<100;i++) {
      const x=R(0,W),y=R(edge(x)+18,H+48);
      const s=R(15,48)+30*Math.exp(-x*.009)+30*Math.exp((x-W)*.009);
      const a=R(-2.58,-.42);
      if(!hill && rnd()<.19) daisies(x,y,s*.3,4);
      else sprig(x,y,s,a,shade);
    }
    for(let i=0;i<66;i++){
      const x=R(0,W),y=R(edge(x)+47,H+75);
      for(let j=0;j<6;j++) leaf(x,y,R(-2.8,-.3),R(40,112),R(18,36),pick(['#082f34','#113d3d','#125044']),'#246657');
    }
    if(hill) {
      for(let i=0;i<28;i++) {
        const x=R(0,1010);
        daisies(x,R(795,826),R(4,12),3);
      }
      for(let i=0;i<6;i++) {
        const x=R(-6,0);
        sprig(x,R(530,745),R(38,83),R(-1.09,-.6),shade);
      }
      for(let i=0;i<33;i++) {
        const x=R(0,1000);
        daisies(x,rim(x)+R(5,18),R(2,3.6),3);
      }
    } else {
      for(let i=0;i<24;i++){
        const x=R(0,W); daisies(x,edge(x)+12,R(3,10),3);
      }
      for(const [x,y] of [[17,672],[1342,711],[1269,765],[219,789],[1419,670],[101,750],[500,817]]) {
        sprig(x,y,102,R(-2.1,-.81),['#163b3e','#1d5449','#217251','#8dba5c']);
        daisies(x,y,R(9,14),4);
      }
    }
  }

  // 中心線のベジエ曲線に太さを加え、うねりに沿って幾筋もの木目を重ねる。
  function bole(data,dir=1,shadow=false) {
    const pts=[];
    const width=data[2], arm=width>24;
    const N=arm?22:9;
    for(let i=0;i<data.length-3;i+=9) {
      for(let j=(i===0?0:1);j<=N;j++){
        const t=j/N,s=1-t;
        const at=k=>s*s*s*data[i+k]+3*s*s*t*data[i+k+3]+3*s*t*t*data[i+k+6]+t*t*t*data[i+k+9];
        pts.push([at(0),at(1),at(2)]);
      }
    }
    const tangents=pts.map((p,i)=>{
      const a=pts[Math.max(0,i-1)], b=pts[Math.min(pts.length-1,i+1)];
      const r=Math.atan2(b[1]-a[1],b[0]-a[0]);
      return [sin(r)*dir,-cos(r)*dir];
    });
    function ribbon(lo,hi,col,noise=0,start=0,end=pts.length,cap=false,phase=0){
      const left=[],right=[];
      for(let k=start;k<end;k++){
        const [x,y,w]=pts[k],[u,v]=tangents[k];
        const ripple=(.6*sin(k*.31+phase)+.4*sin(k*.78-phase))*noise;
        const l=w*(lo+ripple),r=l+w*(hi-lo)*(cap?sin((k-start)*PI/(end-start)):1);
        left.push([x+u*l,y+v*l]); right.push([x+u*r,y+v*r]);
      }
      poly(left.concat(right.reverse()),col);
    }
    const bark=shadow?['#223c3d','#354945','#42584b','#65704c','#a38b4f','#ddaa51']:
      ['#28373b','#4d4039','#70503a','#96603b','#bf8044','#f1b854'];
    ribbon(-1,1,bark[0]);
    ribbon(-.68,1,bark[1],.066);
    ribbon(-.28,.9,bark[2],.09);
    ribbon(.21,.97,bark[3],.08);
    ribbon(.58,1,bark[4],.09);
    ribbon(.89,1,bark[5],.034);
    if(!arm)return;
    ribbon(-1,-.8,shadow?'#34615987':'#3d666385',.045);
    for(let n=0;n<Math.round(width*.67);n++){
      const l=R(-.9,.85), w=R(.013,.119);
      const a=floor(R(0,pts.length-5)), b=floor(Math.min(pts.length,a+R(5,pts.length*.71)));
      const tint=l>.55?'#ffdc7c':l>.05?'#ffad5d':'#ba7252';
      ribbon(l,l+w,pick([tint+'80','#281e2b87','#31253047','#ffc2653e']),R(.018,.105),a,b,true,R(0,6));
    }
  }
  const moss=['#13614d','#348242','#569f3b','#aabb33','#d9dc56'];
  function woodenKnot(x,y,w,h,a) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(w,h);
    const layers=['#9d6638','#533a31','#c57c3f','#6f472f','#91562c','#3d3834','#352934','#212f30'];
    layers.forEach((col,i)=>{
      paint('M0 -1.48 C.16 -.55 1 -.54 1 .19 C1 .89 .13 .99 -.02 1.42 C-.29 1.05 -1 .84 -1 .15 C-1 -.43 -.2 -.62 0 -1.48Z',col);
      c.translate(-.02,.039); c.scale(.88,.85);
    }); c.restore();
  }
  function trunk() {
    // 陰になる根と、奥の枝
    bole([1134,516,70,1182,599,46,1291,534,18,1340,582,1],1,true);
    bole([1090,519,80,1022,601,41,942,555,28,879,609,2],-1,true);
    bole([1124,458,42,1149,377,34,1201,404,22,1219,278,15,1234,204,11,1186,171,8,1250,66,1],1,true);
    bole([1214,299,15,1260,233,10,1295,232,8,1317,145,0],1,true);
    bole([1127,365,43,1104,309,31,1066,259,18,1062,201,13,1056,141,12,993,104,6,957,94,0],-1,true);
    bole([1176,390,31,1245,331,23,1285,387,9,1351,288,0],1,true);
    bole([1140,480,66,1151,394,58,1249,387,32,1286,351,21,1345,294,19,1379,333,10,1452,242,1]);
    bole([1262,368,19,1305,335,19,1295,278,8,1381,232,0]);
    bole([1318,331,12,1372,303,12,1349,233,5,1393,216,0]);
    bole([1253,364,23,1305,312,19,1262,239,11,1284,213,8,1301,191,7,1345,161,5,1342,112,0]);
    // 陽のほうへ伸びる枝
    bole([1110,417,40,1042,350,33,953,384,13,908,339,9,853,285,9,818,344,7,760,307,1],-1,true);
    bole([1005,341,28,957,291,24,987,237,17,942,211,13,875,170,11,907,133,9,855,86,0],-1);
    bole([959,231,12,922,198,12,869,243,8,817,179,0],-1);
    bole([976,272,13,972,205,10,1028,222,5,1016,138,1]);
    bole([887,307,16,852,302,12,836,245,7,846,196,2],-1);
    bole([1101,416,61,1024,340,56,971,292,33,899,306,23,826,322,20,771,292,9,715,211,2],-1);
    bole([843,308,13,802,293,14,811,254,9,780,232,6,757,214,4,774,166,3,731,151,0],-1);
    bole([896,309,13,831,320,8,823,267,6,761,282,5,727,289,5,691,256,4,682,210,0],-1);
    bole([918,302,12,859,268,8,892,259,4,865,226,0],-1);
    // 幹と地を這う根
    bole([1110,565,101,1134,467,77,1105,422,68,1097,365,56,1080,267,47,1203,227,36,1135,55,8]);
    bole([1100,367,0,1107,342,21,1098,339,30,1110,317,38,1141,247,26,1112,224,17,1142,152,12,1169,86,8,1109,48,6,1057,57,0]);
    bole([1130,259,0,1151,247,8,1151,247,15,1158,232,17,1185,162,16,1256,175,9,1281,88,1]);
    bole([1066,448,0,1056,463,10,1047,481,17,1043,501,20,1032,560,39,990,549,22,961,577,16,941,594,11,899,584,7,882,607,0],-1);
    bole([1163,423,0,1142,468,14,1154,471,37,1151,504,51,1150,571,58,1184,580,32,1248,592,23,1312,605,19,1299,648,7,1397,628,1]);
    bole([1190,567,27,1230,580,18,1299,554,16,1332,604,2]);
    bole([1122,416,0,1134,440,12,1142,451,26,1134,477,41,1118,560,51,1139,573,32,1175,599,24,1208,623,22,1215,604,14,1259,651,0]);
    bole([1120,439,0,1110,465,23,1111,493,46,1098,514,54,1065,599,58,1030,552,29,990,606,15,956,638,12,906,614,6,871,626,0],-1);
    bole([1110,280,0,1104,300,13,1100,330,20,1100,352,25,1102,419,32,1182,451,43,1134,527,35,1106,570,38,1109,570,25,1091,602,20,1081,620,15,1033,620,10,1038,652,0],-1);
    // 周囲を年輪でふち取る
    for (const [d,k] of [
      ['M1051 524C1082 508 1050 478 1045 441S1075 349 1056 320',2.4],
      ['M1127 389C1143 437 1200 473 1147 531S1116 591 1090 605',2.6],
      ['M1094 358C1088 298 1146 260 1130 175',1.8],
      ['M1174 534Q1187 592 1281 612',1.4],
      ['M818 289C900 325 921 264 1014 321',1.25],
      ['M1031 335C966 289 936 333 889 320',1.35],
      ['M991 588C1017 563 1057 570 1098 490',1.5],
      ['M1174 388C1215 355 1246 359 1280 341',1.3]
    ]){
      line(d,'#40282a3a',k*4.5); line(d,'#ffe2728a',k);
    }
    woodenKnot(1091,458,35,59,-.38);
    woodenKnot(1007,327,11,24,-.86);
    woodenKnot(1181,408,8,21,.62);
    woodenKnot(1187,601,8,21,-1.12);
    for(const [x,y,r] of [[902,607,43],[980,613,24],[1282,624,47],[1278,574,39],[1053,592,32],[1109,603,16],[950,575,35],[834,293,32],[876,288,17],[932,284,37],[1286,326,30],[1034,501,20],[1204,562,22],[1114,378,20]]){
      for(let n=0;n<r*1.8;n++) {
        const u=R(-r,r),v=y+R(-5,9)+abs(u)*.15;
        oval(x+u,v,R(2,8),R(1,4),pick(moss.slice(v>y+2?0:2,v>y+2?3:5)),R(-.4,.4));
        if(n%9===0) grass(x+u,v,R(3,12),moss);
        if(n%13===0 && y>500) flower(x+u,v-6,R(2,4),'#fff9b3');
      }
    }
    // 木を這う小さな実蔓
    const fixed=seed;
    for(const [x,y,s] of [[1041,505,-1],[1119,378,1],[1180,539,1],[1234,577,1],[957,579,-1],[1305,329,-1],[1042,351,-1],[1153,217,1],[1001,601,1],[1235,598,1]]) {
      c.save(); c.translate(x,y); c.scale(s,1);
      c.rotate(.6*sin(x)); c.scale(.73+.23*cos(y),.68+.3*sin(y));
      line('M-29 -19 Q44 -35 20 26','#384938',2.3);
      for(let k=0;k<22;k++){
        const t=k/21, u=-29+(1-t)*t*146+t*t*49, v=-19-(1-t)*t*32+t*t*45;
        const z=(1.43-t)*R(9,17);
        const a=(k%2?-1.4:1.4)+t*2.2;
        leaf(u,v,a,z,z*.61,pick(jade.slice(1,6)),'#c9df7661');
        if(rnd()<.18) flower(u,v-2,z*.26,pick(petals));
      }
      c.restore();
    }
    seed=fixed;
    // 朽ちた樹洞にも灯りの実がひとつ
    glow(1088,463,47,'#fea335dc');
    glow(1088,463,18,'#ffeda3');
    paint('M1086 447 Q1074 474 1090 473 Q1104 471 1086 447','#fffacc');
  }

  // 葉を大きな房、細かな茂み、一枚ずつの照り返しの順に描く。
  const jade=['#123f3f','#175948','#167351','#258e51','#52a840','#95c745','#d4dd4b','#fff187'];
  function grove(x,y,w,h,light) {
    const hue=l=>jade[Math.max(0,Math.min(7,floor(l)))];
    const cloudHue=linear(x-w*.1,y-h,x,y+h,hue(light+3),hue(light+1),hue(light-1));
    oval(x,y,w*.92,h*.76,cloudHue,-.06);
    const n=Math.floor(w*h*.0047+13), tufts=[];
    for(let j=0;j<n;j++){
      const a=R(0,TAU), r=Math.sqrt(rnd());
      const dx=r*cos(a),dy=r*sin(a);
      const u=x+w*dx,v=y+h*dy;
      const z=R(.7,1.4)*Math.min(h*.31,22);
      const l=light+R(-.41,.8)-dx*.81-dy*1.91;
      tufts.push([u,v,z,l]);
    }
    tufts.sort((a,b)=>a[1]-b[1]);
    for(const [u,v,z,l] of tufts) {
      oval(u,v,z*1.43,z*.84,hue(l+.17),-.11);
      for(let k=0;k<10;k++){
        const a=R(0,TAU);
        oval(u+z*cos(a),v+z*sin(a)*.63,z*R(.31,.86),z*R(.19,.68),hue(l+R(-.29,.88)),R(-.65,.63));
      }
      for(let k=0;k<23;k++) {
        const a=R(0,TAU), dx=cos(a), dy=sin(a), s=R(.42,1.1);
        leaf(u+z*dx*s*1.5,v+z*dy*s,a+R(-.58,.59),z*R(.44,1.2),z*R(.22,.66),hue(l+R(-.52,1.46)-dy*.73));
      }
    }
    for(let j=0;j<n*8;j++){
      const a=R(0,TAU), r=Math.sqrt(rnd()), dx=r*cos(a),dy=r*sin(a);
      const u=x+w*dx,v=y+h*dy;
      const l=light+R(.2,2.2)-dx*.49-dy*1.34;
      const s=R(3,9);
      if(bloom && j%6===0) {
        flower(u,v,s*.78,pick(petals)); continue;
      }
      if (j%12===0) oval(u,v,1.3,1.8,'#ffe599b3');
      leaf(u,v,R(-3.4,-1.6),s*1.6,s*.71,hue(l));
      leaf(u,v,R(.1,1.34),s*1.6,s*.68,hue(l-1));
    }
  }
  function hanging(x,y,l,z) {
    const wave=R(3,10);
    const pts=[];
    for(let i=0;i<=l;i+=3) pts.push([x+wave*sin(i*.052),y+i]);
    c.strokeStyle='#4d6632';c.lineWidth=z*1.4;c.beginPath();
    pts.forEach(([u,v])=>c.lineTo(u,v)); c.stroke();
    for(let i=1;i<pts.length;i+=2) {
      const [u,v]=pts[i];
      const s=R(8,25)*z*(1-i/pts.length*.65);
      const color=pick(jade.slice(2,7));
      leaf(u,v,i%4===1?R(.27,1.48):R(1.61,2.63),s,s*.45,color);
      if(rnd()<.16) oval(u,v+6,2.6,3.2,bloom?'#ffd8bd':'#f5bd65');
    }
  }
  function tree() {
    for(const tuft of [[836,170,113,72,3],[1124,154,168,98,1],[1288,135,163,121,1],[1430,186,138,90,1],[745,198,68,42,4],[990,141,128,48,2],[975,22,240,102,3]]) grove(...tuft);
    for(let j=0;j<41;j++){
      const x=R(733,1481);
      hanging(x,x<856?210:135,R(101,215),R(.52,.93));
    }
    trunk();
    for(const [x,y] of [[704,268],[824,300],[964,305],[1331,299],[1240,343]]) hanging(x,y,R(52,95),R(.6,1));
    for(const tuft of [[1472,64,181,147,1],[856,69,124,89,4],[1130,40,172,116,2],[990,100,115,91,3],[1303,76,118,69,2],[1394,177,97,55,1],[748,137,83,53,5],[820,178,73,36,4],[680,190,55,40,5],[891,144,60,33,3],[1065,121,62,41,2],[1271,168,63,36,2],[1185,106,88,40,2],[928,12,102,56,4]]) grove(...tuft);
    for(const [x,y,l] of [[654,208,67],[686,219,92],[727,184,124],[787,155,114],[913,156,117],[1006,154,74],[1103,148,113],[1211,112,97],[1271,180,86],[1329,156,121],[1421,191,110]]) {
      hanging(x,y,l,.96); hanging(x+16,y,l*.71,.78);
    }
    // 風にしなる細枝
    const leafSeed=seed;
    for(const [x,y,s,a] of [[733,81,-1,.32],[670,150,-1,.02],[114,21,1,.2],[1348,213,1,.87]]) {
      c.save();c.translate(x,y); c.scale(s,1);c.rotate(a);
      line('M0 0 Q47 10 101 -23','#577536a6',2);
      for(let i=0;i<19;i++) {
        const p=i/19, u=94*p+7*p*p, v=20*p-43*p*p;
        leaf(u,v,(i%2?-1.16:.74)-.38*p,22+4*sin(i*4)-11*p,9-5*p,pick(jade.slice(x===114?1:3,x===114?5:7)));
      }
      c.restore();
    }
    seed=leafSeed;
    // 画面の手前にかぶる枝
    bole([-51,158,31,-16,93,19,61,78,13,96,37,9,136,-6,7,151,-26,2,251,-40,0],1,true);
    for(const tuft of [[1,32,107,94,0],[114,-10,86,62,2],[208,-25,72,33,3],[-16,144,35,72,2]]) grove(...tuft);
    hanging(56,48,132,1.05);hanging(161,19,86,1);
    glow(688,290,276,'#ffbd4b47');
    glow(677,271,124,'#fff6b35b');
    // 枝から枝へ、朝露が光る細糸
    for(const [x,y,u,v,q] of [[785,209,903,312,67],[955,164,1080,224,97],[1138,205,1269,185,139],[1304,197,1422,199,110],[845,301,991,320,71],[1190,399,1306,340,82],[763,219,846,288,56]]){
      const d='M'+x+' '+y+' Q'+((x+u)*.5)+' '+((y+v)*.5+q)+' '+u+' '+v;
      line(d,'#ffe58e88',1.25);
      for(let i=1;i<9;i++) {
        const t=i/9,a=(1-t)*x+t*u,b=(1-t)*y+t*v+2*t*(1-t)*q;
        oval(a,b,i%3?1.1:1.8,i%3?1.1:2.3,'#fff6b2bf');
      }
    }
    for(let i=0;i<64;i++) {
      const a=R(715,1440),b=R(36,264),s=R(1,4);
      glow(a,b,s*4,'#ffe77163');
      flash(a,b,s,'#ffffcaab');
    }
  }
  function paper(){
    // 絵本の紙らしく、全体にごく薄い粒子を敷く。
    const p=document.createElement('canvas'); p.width=p.height=192;
    const b=p.getContext('2d'), im=b.createImageData(192,192), data=im.data;
    for(let i=0;i<data.length;i+=4) {
      const d=rnd()>.5?255:0;
      data[i]=data[i+1]=data[i+2]=d; data[i+3]=floor(R(0,12));
    }
    b.putImageData(im,0,0);
    c.fillStyle=c.createPattern(p,'repeat'); c.fillRect(0,0,W,H);
  }
  function picture(mode) {
    const canvas=document.createElement('canvas');
    canvas.width=W; canvas.height=H;
    c=canvas.getContext('2d',{alpha:false,willReadFrequently:true}); c.lineCap='round'; c.lineJoin='round';
    seed=34425;
    sky(); meadow();
    if(!hill) tree();
    border();
    paper(); cache[mode]=canvas;
  }

  const fruit=[
    [713,209,109,.72],[785,182,169,1.11],[873,295,81,1.31],[937,171,94,.72],[1009,319,104,.76],[1086,130,119,.7],
    [1224,150,135,1.07],[1287,339,119,1.4],[1361,187,86,.69],[1404,212,177,1.02],[1165,201,114,.65],[835,192,55,.48],
  ];
  function flash(x,y,s,col) {
    const d=s*.17;
    poly([[x,y+s*1.32],[x+d,y+d],[x+s*.68,y],[x+d,y-d],[x,y-s*1.32],[x-d,y-d],[x-s*.68,y],[x-d,y+d]],col);
  }
  function drop(x,y,l,z,t) {
    c.save();
    c.translate(x,y); c.rotate(.031*sin(t*1.68+x)+.035*sin(t*.92));
    line('M0 0C-6 18 7 21 0 '+l,'#584831',z*2.2);
    line('M-1 0C-7 18 6 21 -1 '+l,'#ffe382',z);
    c.translate(0,l); c.scale(z,z);
    for(let k=0;k<3;k++) oval(0,-k*7-4,2-k*.4,2-k*.4,'#fff198');
    const pulse=sin(t*2+x);
    glow(0,10,53+pulse*6,'#ffde4dd9');
    glow(0,12,29,'#fff490ef');
    const g=linear(-3,-1,5,25,'#fff8b0','#fffda8','#fac239','#f78a27');
    const d='M0 -2 C-3 5 -12 13 -10 20 A10.4 10.6 0 0 0 10 20 C12 13 3 5 0 -2Z';
    paint(d,g); line(d,'#fffece',1.45);
    paint('M0 5 C-2 11 -10 19 -6 23 Q0 30 6 23 C9 19 2 11 0 5','#fffdc3');
    paint('M-.6 7 C0 13 6 14 3 23 Q9 20 -.6 7','#ffdfa1');
    leaf(0,0,.15,12,5,'#c4cf46'); leaf(0,0,2.84,14,6,'#80ad4d');
    leaf(0,0,-.48,10,4,'#fed45f');
    oval(-5,14,1.5,3,'white',.34);
    flash(0,17,6+pulse*2,'#ffffee');
    flash(9,8,2.5+pulse*1.9,'#fffde4');
    c.restore();
  }
  function glide(t) {
    for(let i=0;i<6;i++){
      const p=(t*.025+i*.093)%1;
      const x=hill?216+p*618:570+p*221,y=390-52*sin(p*PI)+7*sin(i*11.1+t*.36);
      c.save(); c.translate(x,y); c.rotate(-.39*cos(p*PI)); c.scale(sin(p*PI),sin(p*PI));
      const h=-6-3*sin(i+t*3.1);
      paint('M-10 '+h+' Q-4 '+(h*.66)+' 0 -1 Q4 '+h+' 11 '+(h+1)+' Q5 '+(h+2)+' 0 2 Q-4 -1 -10 '+h,'#4e766ba1');
      c.restore();
    }
  }
  function butterfly(t,i) {
    const x=(hill?40:716)+(hill?857:620)*(.48+.4*sin(t*.32+i*17)) + 69*cos(t*.75+i*1.64);
    const y=(hill?248:406)+(hill?330:191)*(.5+.52*cos(t*.6+i)) + 28*sin(t*1.75+i*18);
    c.save();
    c.translate(x,y); c.rotate(.41+.52*sin(t*1.79+i));
    const s=hill?.72:1;
    c.scale(s*(.58+.42*sin(t*11+i)),s);
    for (const k of [1,-1]) {
      c.scale(k,1);
      oval(5,-4,9,4.6,'#f8be54',-.74);
      oval(4,3,5,4,'#ffdf6d',.7);
      oval(4,-3,7,3.8,'#fffee4',-.78);
      oval(3,3,4,3,'#fff8b5',.7);
    }
    oval(0,0,1.1,5,'#677340');
    c.restore();
  }
  function breeze(t,count) {
    seed=93297;
    const alpha=c.globalAlpha;
    const wind=['#e1d63e','#ffd969','#98bb46','#fffaf2'];
    for(let i=0;i<count;i++) {
      const x=((R(0,1550)+t*R(10,28))%1550)-55;
      const y=R(98,830)+24*sin(t*R(.38,.74)+i);
      const p=.55+.45*sin(t*R(.8,2)+i);
      const size=p*R(1,4);
      if(x>60 && x<638 && !hill && y<565) continue;
      if (i%6===0){
        c.globalAlpha=alpha*.74;
        leaf(x,y,.6*sin(t*1.6+i)-.8,size*4+6,(size+4)*(.58+.46*sin(t*3+i)),wind[(i/6)%4]);
      } else {
        c.globalAlpha=alpha*(.36+.64*p);
        if(i%3===1) glow(x,y,size*4,'#ffffad94');
        if(i%4===2) flash(x,y,size*2,'#fffde1');
        else oval(x,y,size*.65,size*.65,'#fffddb');
      }
      c.globalAlpha=alpha;
    }
  }
  // 植樹のたびに一群だけ花が増える。小さな花叢ごとにキャッシュする。
  const clusters=[];
  function newFlowers(i) {
    const sprite=document.createElement('canvas'), ctx=c;
    sprite.width=76; sprite.height=52;
    c=sprite.getContext('2d',{willReadFrequently:true});
    seed=30152+Math.imul(i*(i+13),0x9e3779b9);
    const x=R(0,986), y=R(235,794);
    daisies(38,43,y*.009,4);
    c=ctx;
    clusters.push({x:x-38,y:y-43,sprite});
  }
  function draw(ctx,mode,t=0,growth=0) {
    hill=mode==='hill'; bloom=mode==='end';
    if (!cache[mode]) picture(mode);
    c=ctx; c.save(); c.drawImage(cache[mode],0,0);
    if(!hill) {
      for(const [x,y,l,z] of fruit) drop(x,y,l,z,t);
      glide(t);
    } else {
      for(let i=0;i<Math.min(growth,36);i++) {
        if (!clusters[i]) newFlowers(i);
        const {sprite,x,y}=clusters[i];
        c.drawImage(sprite,Math.round(x),Math.round(y));
      }
      c.save(); c.translate(14,-209); glide(t); c.restore();
    }
    if(hill||bloom) {
      const n=bloom?10:Math.min(7,Math.floor(growth/3));
      for(let i=0;i<n;i++) butterfly(t,i);
    }
    breeze(t,hill?35+Math.min(40,growth*2):bloom?221:104);
    c.restore(); c=null;
  }
  window.Land={draw};
})();
