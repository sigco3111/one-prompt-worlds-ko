// 暁環　装束と甲冑。型紙の寸法を mm で記述し、関節ごとに一つの頂点配列へ縫い合わせる。
(() => {
'use strict';
const T = THREE, {sin,cos,PI,abs,pow,max,min} = Math, TAU = PI*2;
const mix=(a,b,t)=>a+(b-a)*t, clamp=t=>min(1,max(0,t));
const tint=(hex,spec=0.03,glow=0)=>[...new T.Color(hex).toArray(),spec,glow];
const [
  skin,sun,gold,bronze,amber,flame,ivory,white,teal,sea,jade,navy,blue,
  violet,black,steel,edge,red,wine,boot,strap
]=[
  tint(0xdf966e,.045,.023), tint(0xfff1ad,.75), tint(0xffc365,.64),
  tint(0xaa5529,.36), tint(0xff8326,.6,.45), tint(0xffd459,.4,1),
  tint(0xffeaca),tint(0xfffbed),tint(0x1ae6ce,.4,.18),tint(0x048897,.06),
  tint(0x055066,.1),tint(0x151a37,.025),tint(0x28406a,.06),tint(0x572038),
  tint(0x101120,.18),tint(0x232e4c,.3),tint(0x52658a,.32),tint(0xf43827,.055),
  tint(0x971935),tint(0x212039,.095),tint(0x392643,.055)
];
const material = new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide});
material.onBeforeCompile = s => {
  s.vertexShader='attribute vec2 surface;\nvarying vec2 finish;\n'+s.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\n finish=surface;');
  s.fragmentShader='varying vec2 finish;\n'+s.fragmentShader
    .replace('#include <lights_phong_fragment>',T.ShaderChunk.lights_phong_fragment+
      'material.specularShininess=14.0+finish.x*98.; material.specularStrength=1.; material.specularColor=finish.x*mix(vec3(0.48),diffuseColor.rgb+vec3(0.25),0.7); totalEmissiveRadiance+=diffuseColor.rgb*finish.y;');
};
const pv=(p)=>new T.Vector3(...p);
class Form {
  constructor() {
    this.pos=[]; this.col=[]; this.surf=[]; this.tri=[];
  }
  vertex(x,y,z,c=navy,d=1) {
    this.pos.push(x*.001,y*.001,z*.001);
    this.col.push(c[0]*d,c[1]*d,c[2]*d);
    this.surf.push(c[3],c[4]);
  }
  sheet(n,m,fn,loop=false) {
    const index=this.col.length/3, width=loop?n:n+1;
    for(let j=0;j<=m;++j)for(let i=0;i<width;++i){
      this.vertex(...fn(i/n,j/m,i,j));
      if(j===m||!loop&&i===n)continue;
      const a=index+j*width+i, b=a+1-(i===n-1&&loop?n:0);
      this.tri.push(a,b,b+width,a,b+width,a+width);
    }
    return this;
  }
  // 輪切りの列。中心のずれ、陰、任意の衣紋を断面ごとに指定可能。
  loft(c,rows,n=20,warp) {
    this.sheet(n,rows.length-1,(u,v,i,j)=>{
      let [y,rx,rz=rx,z=0,x=0,d=1]=rows[j],a=u*TAU;
      let p=[x+sin(a)*rx,y,z+cos(a)*rz,typeof c==='function'?c(a,v,j):c,d];
      if(warp)warp(p,a,v,j);
      return p;
    },true);
    return this;
  }
  oval(c,x,y,z,w,h,d,n=14,r=8) {
    this.sheet(n,r,(u,v)=>{
      const a=u*TAU,b=(v-.5)*PI;
      return [x+sin(a)*cos(b)*w,y+sin(b)*h,z+cos(a)*cos(b)*d,c,.89+.11*sin(b)];
    },true);
    return this;
  }
  // 縁取り、縫い目、チェーン、指。折れ線に沿って円断面を運ぶ。
  cord(c,r,path,n=6) {
    let axis;
    const sections=path.map((p,i)=>{
      let tangent=pv(path[min(i+1,path.length-1)]).sub(pv(path[max(i-1,0)])).normalize();
      if(!axis)axis=abs(tangent.z)<.85?pv([0,0,1]):pv([1,0,0]);
      let b=tangent.clone().cross(axis).normalize();
      axis=b.clone().cross(tangent).normalize();
      return [pv(p),axis,b,p[3]??r];
    });
    this.sheet(n,path.length-1,(u,v,i,j)=>{
      const [p,a,b,w]=sections[j];
      return [...p.clone().addScaledVector(a,w*cos(u*TAU)).addScaledVector(b,w*sin(u*TAU)).toArray(),typeof c==='function'?c(j):c];
    },true);
    return this;
  }
  arc(c,r,fn,n=12,k=5){
    return this.cord(c,r,Array.from({length:n+1},(_,i)=>fn(i/n)),k);
  }
  // 中央に稜線のある透かし細工・宝石。面ごとの反射を残す。
  jewel(c,x,y,z,w,h,d,rot=0,n=4,tilt=0) {
    const start=this.col.length/3;
    const point=(s,a,f,light)=>{
      const u=sin(a)*w*s,v=cos(a)*h*s,X=u*cos(rot)+v*sin(rot);
      this.vertex(x+X*cos(tilt)+f*d*sin(tilt),y+v*cos(rot)-u*sin(rot),z-X*sin(tilt)+f*d*cos(tilt),c,light);
    };
    for(let i=0;i<n;i++) {
      const a=i*TAU/n,b=(i+1)*TAU/n,k=start+i*6,l=.74+.26*cos((a+b)*.5);
      point(1,a,0,l); point(1,b,0,l); point(0,0,1,l*1.45);
      point(1,b,0,l*.6); point(1,a,0,l*.6); point(0,0,-.9,l*.5);
      this.tri.push(k,k+1,k+2,k+3,k+4,k+5);
    }
    return this;
  }
  ring(c,y,rx,rz,h=10,z=0,warp=null,n=20){
    this.loft(c,[[-.5, -2,.6],[-.27,1,1],[.25,1,1.08],[.5,-2,.76]].map(
      ([offset,e,l])=>[y+h*offset,rx+e,rz+e,z,0,l]),n,warp);
    return this;
  }
  build() {
    const root=new T.Group(), g=new T.BufferGeometry();
    for(const [key,data,k] of [['position',this.pos,3],['color',this.col,3],['surface',this.surf,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,k));
    g.setIndex(this.tri);
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    mesh.castShadow=true;
    root.add(mesh);
    return root;
  }
}
const fold=(p,a,v)=>{ let k=1+(.024+.029*sin(v*PI))*cos(a*10+.6*v); p[0]*=k;p[2]*=k; };
const dip=(h,n=1)=>(p,a)=>{p[1]-=h*pow(abs(cos(a)),n);};

// 半分ずつ受け継いだ日輪の徽章
function sunDisc(f,x,y,z,r,dark,back=false) {
  const dir=back?PI:0,h=back?-1:1;
  f.jewel(bronze,x,y,z,r*1.05,r*1.05,9,0,12,dir)
    .jewel(gold,x,y,z+h*4,r,r,10,0,12,dir)
    .jewel(dark?black:jade,x,y,z+h*9,r*.82,r*.82,9,0,12,dir);
  for(let i=0;i<12;i++){
    let a=i*PI/6;
    f.jewel(i%2?gold:sun,x+sin(a)*r*.68,y+cos(a)*r*.68,z+h*13,r*.065,r*(i%2?.16:.27),4,a,4,dir);
  }
  f.jewel(gold,x,y,z+h*15,r*.51,r*.51,6,0,8,dir)
    .jewel(dark?amber:teal,x,y,z+h*19,r*.38,r*.45,10,0,8,dir)
    .jewel(dark?flame:white,x-r*.09,y+r*.16,z+h*27,r*.09,r*.12,3,0,4,dir);
}
function maiden() {
  let f=new Form();
  // 背面の僧帽筋から首筋まで一続き。肌着と襟の間を残す。
  f.loft(skin,[[248,148,82],[293,170,92,6],[332,187,89,0,0,.94],[358,204,76],
    [373,196,71],[393,148,68,-3],[405,100,62,-5],[418,68,57,-8,0,.8],
    [439,57,53,-9,0,.7],[470,55,56,-10,0,.7],[510,60,62,-8,0,.69],[548,55,50,-3]],28,
    (p,a,v)=>{if(v>.2&&v<.48)p[1]+=sin(a)**2*10;});
  // 中央の白布と脇の織りを一枚の曲面として縫う。模様の境をそのまま金糸がなぞる。
  f.loft(navy,[[-68,119,92],[-33,131,97],[0,124,94],[37,116,89],[61,116,91],[100,122,98],[133,123,98]],28);
  const cloth=[[110,125,102],[132,134,109],[152,139,115],[166,147,123],[186,159,139],
    [211,173,151],[231,181,154],[248,183,151],[269,180,143],[292,179,129],
    [311,178,115],[326,181,109],[342,181,105]];
  const panel=(j,k,bias=0)=>{
    const [y,w,d]=cloth[j], t=j/12, h=abs(k),s=k<0?-1:1;
    const slit=.14+.48*(1-abs(1-1.2*t)),right=2.57-.27*t;
    const a=s*(h<6?slit*h/6:h<20?mix(slit,right,(h-6)/14):mix(right,PI,(h-20)/6));
    const c=cos(a),x=sin(a),rnd=.015*sin(13*a+4*t)*sin(PI*t),split=(j>2&&j<10?min(j-2,10-j)/4:0);
    return [(w+bias)*x*(1+rnd),y-39*x*x*t**3,(bias+(c<0?106-6*t:d))*c*(1+rnd)-split*max(0,c)**21*13];
  };
  f.sheet(52,12,(u,v,i,j)=>{
    const k=i-26,h=abs(k);
    return [...panel(j,k),h<=6||h>=20?white:h===8||h===18?teal:sea,
      (.86+.09*cos(k*1.6-v*4))*(.76+.24*v)];
  },true);
  for(const s of [-1,1]) {
    for(const k of [6,7,19,20]) f.cord(k===6||k===20?gold:jade,k===6||k===20?3:1.8,
      cloth.map((r,j)=>panel(j,k*s,1.5)));
    for(const k of [3,5])f.cord(ivory,1.2,cloth.map((r,j)=>panel(j,k*s,1.1)));
    for(let j=5;j<12;j+=2){
      const p=panel(j,14*s,4);
      f.jewel(gold,...p,5,12,4,.1*s,4,1.6*s);
    }
  }
  f.cord(gold,4,Array.from({length:53},(_,i)=>panel(12,i-26,0)));
  f.loft(jade,[[72,122,96],[100,129,108],[136,144,118],[153,150,123]],32,dip(14,3))
    .ring(gold,79,126,102,10,0,dip(14,3),32).ring(gold,151,151,124,9,0,dip(14,3),32)
    .ring(teal,134,145,120,4,0,dip(14,3),32);
  // 腰の縦縫いと連なる小菱
  for(let i=0;i<16;i++){
    let a=i*TAU/16;
    f.jewel(gold,sin(a)*137,112-14*abs(cos(a))**3,cos(a)*114,i%2?4:8,i%2?9:15,4,0,4,a);
    f.cord(blue,1.6,[[sin(a)*119,76,cos(a)*94],[sin(a)*117,38,cos(a)*90],[sin(a)*125,0,cos(a)*95],[sin(a)*131,-34,cos(a)*98]]);
  }
  sunDisc(f,0,108,123,30,false);
  sunDisc(f,0,173,-104,37,false,true);
  // 手打ちの首飾り。前後の鎖、肩へ開く羽根の意匠。
  f.loft(jade,[[397,103,76,-5],[419,77,65,-6],[443,62,57,-8]],28)
    .ring(gold,441,63,59,9,-8,null,28).ring(gold,424,76,65,5,-6,null,28);
  const collar=(a,u,bias=0)=>{
    const x=sin(a),z=cos(a);
    let w=mix(177,78,u),d=mix(106,67,u),y=mix(405,418,u)-mix(64,8,u)*z*z;
    return [x*(w+bias),y,z*(d+bias)-u*5];
  };
  f.sheet(40,8,(a,u)=>[...collar(a*TAU,u),gold,.92-.1*cos(u*11)],true);
  f.sheet(40,1,(a,v)=>{
    const [x,y,z]=collar(a*TAU,0,-v*6);
    return [x,y-v*11,z,bronze];
  },true);
  for(const [v,w,c] of [[0,3.6,sun],[.14,2.8,bronze],[.83,2,bronze],[.99,3,gold]])
    f.arc(c,w,u=>collar(u*TAU,v,2),40);
  for(let i=0;i<24;i++){
    const a=i*TAU/24;
    if(abs(cos(a))>.55)f.jewel(i%2?jade:sun,...collar(a,.49,2),7,i%2?12:10,5,sin(a)*.46,4,a);
  }
  f.jewel(bronze,0,339,114,36,55,15).jewel(gold,0,340,120,34,50,15)
    .jewel(jade,0,342,128,26,36,12).jewel(teal,0,342,134,19,29,13)
    .jewel(white,-5,353,145,4,6,2);
  return f.build();
}

function guardian() {
  let f=new Form();
  f.loft(black,[[-75,166,124],[-30,170,132],[0,168,132],[60,171,135],[169,192,148],
    [238,218,156],[302,248,162],[365,267,152],[427,265,128],[461,224,106],
    [483,162,92],[511,104,82],[541,87,78,-8],[603,88,82,-10],[630,61,60]],24);
  // 腹板は菱形の稜線をそろえて、腰帯の中に下端を納める。
  for(let i=0;i<4;i++){
    let y=i*48+15,w=178+i*10,d=145+i*8;
    const warp=(p,a,v)=>{
      p[1]-=(1-abs(sin(a)))*45;
      p[2]+=cos(a)**9*(15-10*v);
    };
    f.loft(steel,[[y-12,w-9,d-12,0,0,.5],[y,w,d],[y+15,w,d-4],[y+62,w,d-5,0,0,.48]],16,warp)
      .ring(i%2?bronze:edge,y+1,w+3,d+2,7,0,warp,16);
  }
  // 胸板の鎬と日輪から放射状に展開する金の飾り
  const cuirass=[[168,206,176],[183,223,182],[222,236,195],[281,251,202],
    [326,264,203],[366,268,192],[401,254,171],[436,242,145],[460,214,118],[478,172,98]];
  const shape=(a,j,g=0)=>{
    let [y,w,d]=cuirass[j],c=cos(a),s=sin(a);
    return [s*(w+g),y-42*(1-abs(s))*(1-j/9),c*((c<0?d*.81:d)+g)-c**23*11];
  };
  f.sheet(32,9,(u,v,i,j)=>[...shape(u*TAU,j),steel,.7+.25*cos(u*TAU*10)+.2*v],true);
  for(const s of [-1,1]){
    f.sheet(10,9,(u,v,i,j)=>[...shape(s*(.76+u*1.24-.53*v),j,5),black,.85+.15*cos(u*42)]);
    for(const u of [0,.1,.75,1]) {
      f.cord(u===0||u===1?gold:edge,u===0?6:3,
        cuirass.map((r,j)=>shape(s*(.76+u*1.24-.53*j/9),j,7)));
    }
    for(const j of [1,2,3,4,5]){
      const angle=.81-j*.06;
      const frame=(u,h=0)=>{
        const a=s*mix(.09,angle+1.13,u);
        const p=shape(a,j,h+9);
        p[1]+=59*pow(u,.8)-24*cos(u*PI);
        return p;
      };
      f.arc(j===1?gold:bronze,j===1?6:3,u=>frame(u));
      for(let i=0;i<3;++i){
        const u=.43+i*.15;
        f.jewel(gold,...frame(u,5),5,9,4,.45*s,4,s*mix(.09,angle+1.13,u));
      }
    }
    f.cord(gold,6,[[s*220,452,-82],[s*183,407,-101],[s*95,362,-146],[0,292,-159]]);
    for(let i=0;i<4;i++){
      let x=88+i*35;
      f.jewel(i%2?gold:bronze,s*x,361+i*18,199-i*18,17,67,12,s*.9,4,s*.54);
    }
    f.cord(gold,7,[[s*222,405,93],[s*190,395,142],[s*113,371,186],[s*63,334,207]]);
    f.cord(sun,3,[[s*222,419,87],[s*190,409,134],[s*113,385,181],[s*63,348,204]]);
  }
  f.jewel(black,0,292,203,103,144,20).jewel(bronze,0,292,211,93,140,18)
    .jewel(gold,0,292,218,90,130,17).jewel(black,0,292,224,74,114,17);
  sunDisc(f,0,292,237,73,true);
  sunDisc(f,0,296,-160,63,true,true);
  f.jewel(amber,0,178,230,7,19,4);
  // 外套の折り返し。金輪で留めて対角に掛ける。
  const wrap=(p,a,v)=>{p[1]+=15*sin(2*a)-27*cos(a)+7*sin(4*a);p[2]*=(1+.018*cos(a*15))*(cos(a)<0?.77:1);};
  f.loft((a,v,j)=>j%3===1?wine:violet,[[413,238,201],[432,245,204],[449,245,191],
    [456,240,180],[463,232,172],[475,210,156],[488,181,139],[498,154,126],[512,120,109],[519,96,94]],32,wrap)
    .ring(gold,432,248,207,7,0,wrap,32);
  f.loft(black,[[484,136,117,-6],[528,116,112,-6],[564,126,102,-8],[579,102,90,-8]],
    24,(p,a)=>{p[1]-=max(0,cos(a))*68;});
  f.ring(gold,565,126,104,10,-8,(p,a)=>{p[1]-=max(0,cos(a))*68;},24);
  for(const s of [-1,1])sunDisc(f,s*164,443,145,42,true);
  return f.build();
}

function belt(e) {
  let f=new Form();
  if(e)f.loft(navy,[[-105,128,102],[-86,190,125],[-38,230,148,-9],[15,226,158,-8],
    [64,217,153,-8],[85,201,143],[145,176,134],[206,166,127]]);
  else f.loft(navy,[[-94,102,72],[-79,148,93,-5],[-46,179,117,-12],[-12,190,127,-16],
    [25,182,126,-12],[66,165,113,-6],[95,149,104],[143,127,96],[185,115,86]],28);
  const x=e?220:175,z=e?169:136;
  const sash=(p,a,v)=>{p[1]+=(e?13:26)*sin(a+.62)-18*cos(a);p[2]*=1+.015*cos(a*8+v*3);};
  f.loft(e?violet:red,[[10,x+18,z+4,-4,0,.7],[18,x+19,z+8,-4],[42,x+5,z+6,-4],
    [54,x+6,z-4,-4,0,.73],[66,x+2,z+1,-4],[81,x-17,z-13,-4],[96,x-27,z-27,-4,0,.67]],28,sash)
    .ring(e?wine:gold,16,x+20,z+10,9,-4,sash,28);
  const edge=(p,a,v)=>{p[1]-=(e?22:15)*cos(a)**4+(e?0:12)*sin(a-.65);};
  f.loft(e?black:strap,[[53,x+11,z+7],[70,x+5,z+9],[132,x-13,z-4],[143,x-19,z-9],[145,x-40,z-28]],28,edge);
  for(const [y,dx,dz] of [[60,11,9],[127,-10,1],[139,-14,-3]])
    f.ring(y===127?bronze:gold,y,x+dx,z+dz,8,0,edge,28);
  for(let i=0;i<18;i++) {
    let a=i*TAU/18;
    let p=[sin(a)*(x+2),92,cos(a)*(z+7)];
    edge(p,a);
    f.jewel(gold,...p,13,20,6,0,4,a);
    f.jewel(e?black:sea,p[0]+sin(a)*4,p[1],p[2]+cos(a)*4,8,13,5,0,4,a);
  }
  // 前垂れは上辺を帯に隠し、下辺を脚の開きにぶつけないよう中央へ絞る。
  const drape=(u,v,lift=0)=>{
    const a=(2*u-1),w=(e?127:86)-v*14;
    return [a*w,64-v*(e?248:186)+45*v*abs(a),z+2+v*(e?43:34)-a*a*22+8*cos(a*7)*v+lift];
  };
  f.sheet(16,9,(u,v)=>[...drape(u,v),e?violet:jade,.9+.1*sin(u*13)]);
  for(const u of [0,.08,.92,1])f.arc(u===0||u===1?gold:e?wine:teal,2.5,v=>drape(u,v,1),9);
  for(const v of [1,.94])f.arc(gold,2.5,u=>drape(u,v,1),16);
  f.jewel(gold,...drape(.5,.54,1),26,e?67:45,9).jewel(e?amber:teal,...drape(.5,.54,7),16,e?46:32,7);
  sunDisc(f,0,79,z+8,e?60:45,e);
  sunDisc(f,0,80,-z-8,e?58:37,e,true);
  for(const s of [-1,1]){
    f.arc(gold,3,u=>[s*(27+u*x*.91),65-(e?62:75)*sin(u*PI),z+25-z*pow(u,3.3)],20);
    for(let i=1;i<8;++i){
      const u=i/8;
      f.jewel(i%2?gold:e?amber:teal,s*(27+u*x*.91),59-(e?62:75)*sin(u*PI),z+25-z*pow(u,3.3),6,i===4?17:9,5,0,4,s*u*1.15);
    }
  }
  if(!e) {
    // 腰の後ろを覆う房飾り。二本の舞帯の間からのぞく。
    const plume=(u,v,bias=0)=>{
      const a=2*u-1;
      return [a*(151-v*25),38-215*v+v*(46*abs(a)+18*sin(a*6)**2),-151-85*v+64*a*a+6*sin(u*TAU*5)-bias];
    };
    f.sheet(24,8,(u,v)=>[...plume(u,v),v>.72?jade:ivory,.90-.1*sin(u*TAU*5)]);
    for(const u of [0,.04,.96,1])f.arc(gold,3,v=>plume(u,v,2),8);
    for(const v of [1,.91,.7])f.arc(gold,2.5,u=>plume(u,v,2),24);
    f.jewel(gold,0,-47,-193,41,60,19,0,4,PI).jewel(sea,0,-47,-204,31,46,16,0,4,PI);
  }
  return f.build();
}

// 縦に重なる肩の月片。上腕に付けたまま、かざした肘を隠さない奥行きに留める。
function arm(e,s) {
  let f=new Form();
  const tilt=(p,a)=>{p[1]+=sin(a)*s*min(32,max(0,31-p[1]));};
  if(e) {
    f.loft(navy,[[-417,3],[-405,45],[-369,72],[-313,78],[-249,81,91,4],
      [-194,91,98,7],[-119,87,92],[-58,98,96],[0,87,88],[69,10]],20);
    f.ring(black,-310,83,83,32).ring(gold,-275,88,92,10)
      .ring(black,-249,92,96,26).ring(bronze,-229,93,98,9);
    for(let i=0;i<3;i++) {
      const h=i*55-182,x=110+i*17,z=127+i*17;
      const shell=(p,a,v)=>{
        p[0]+=s*(i*9+8);
        p[1]+=(sin(a)*s*27+sin(a)**2*16)*(1-v*v);
        p[2]*=1-.08*cos(6*a);
      };
      f.loft(i===2?steel:black,[[h-25,80,89],[h,x,z,0,0,.6],[h+12,x+1,z+1],[h+68,x-6,z-6],[h+109,x-26,z-25],[h+142,x-46,z-50],[h+172,x-89,z-92,0,-20*s],[h+185,0,0,0,-20*s]],16,shell)
        .ring(gold,h+7,x+5,z+5,11,0,shell,16)
        .ring(edge,h+22,x+4,z+4,6,0,shell,16);
      if(i!==2)continue;
      for(let j=-2;j<=2;j++){
        let a=s*(PI/2+j*.48);
        const p=[sin(a)*(x+1),h+51,cos(a)*(z+1)];shell(p,a,.48);
        f.jewel(gold,...p,13,22,7,0,4,a);
      }
    }
    f.jewel(bronze,s*151,60,0,63,127,33,0,4,s*PI/2)
      .jewel(gold,s*161,60,0,55,114,32,0,4,s*PI/2)
      .jewel(steel,s*170,60,0,44,92,29,0,4,s*PI/2)
      .jewel(amber,s*193,66,0,15,41,12,0,4,s*PI/2);
  } else {
    f.loft(skin,[[-343,1],[-336,28],[-307,48],[-273,47],[-246,46],[-213,50,56,4],
      [-167,53,60,4],[-126,54,58,2],[-85,56,58],[-51,62,63],[-20,65,68],
      [7,62,65,0,-5*s],[29,53,55,-2,-11*s],[45,35,34,-3,-15*s],[50,2,2,-3,-22*s]],20);
    f.ring(gold,-123,58,63,11,2).ring(jade,-145,57,63,23,3).ring(gold,-159,57,64,7,3);
    // 右腕の鱗肩当て、左腕の白い袖
    if(s<0) {
      for(let i=0;i<2;i++) {
        const y=-89+i*35,w=74+i*12;
        f.loft(i?white:sea,[[y-14,w-13,w-8],[y,w,w+6],[y+17,w+2,w+8],[y+38,w-3,w+2],[y+76,w-13,w-12],[y+102,w-39,w-35],[y+116,1,1]],20,tilt)
          .ring(gold,y,w+4,w+10,8,0,tilt).ring(jade,y+13,w+6,w+12,6,0,tilt);
      }
      f.jewel(gold,-82,7,0,30,56,12,0,4,-PI/2)
        .jewel(sea,-90,7,0,22,41,10,0,4,-PI/2)
        .jewel(teal,-96,7,0,11,28,8,0,4,-PI/2);
    } else {
      f.loft(white,[[-278,48],[-253,67],[-223,85],[-192,88],[-159,78],[-132,71],[-104,63],[-95,59]],28,fold)
        .ring(gold,-266,61,63,10).ring(sea,-251,74,75,17)
        .ring(gold,-240,80,81,7).ring(gold,-97,67,68,11);
    }
  }
  const upper=f.build();
  f=new Form();
  const k=e?1.2:1;
  f.loft(e?black:(a,v,j)=>j<6?boot:skin,[[-286,5],[-269,36,34],[-226,38,39],[-189,41,43],
    [-148,49,50],[-94,56,55],[-57,56,53],[-29,51,48],[-10,48,47],[9,44],[23,31],[33,2]]);
  for(let i=0;i<3;i++) {
    const y=-239+i*53,w=(e?49:41)+i*9;
    const bevel=(p,a)=>{p[1]+=cos(a)**2*11;};
    f.loft(e?steel:i===1?sea:jade,[[y-8,w-5,w-4],[y,w,w+4],[y+36,w+5,w+7],[y+56,w+5,w+8],[y+61,w-3,w+1]],16,bevel)
      .ring(i===1?bronze:gold,y+1,w+4,w+6,9,0,bevel,16);
  }
  f.loft(e?black:jade,[[-96,e?63:55,e?66:58],[-63,e?70:61,e?71:64],[-48,e?72:65,e?75:67],[-42,e?70:64,e?73:65],[-41,48,47]],20)
    .ring(gold,-48,e?75:68,e?78:71,16)
    .ring(sun,-259,e?46:42,e?46:42,9)
    .loft(e?steel:strap,[[-265,39],[-256,e?45:41],[-226,e?46:39]],16);
  const ridge=(p,a,v)=>{p[0]+=s*(v-.5)*23;};
  for(const [x,w,h,z,c] of [[e?65:58,38,83,15,gold],[e?69:62,30,76,14,e?black:sea],[e?79:72,13,35,8,e?amber:teal]]) {
    f.loft(c,[[-137-h,1,2,0,x*s],[-137,z,w,0,x*s],[-137+h,1,2,0,x*s]],4,ridge);
  }
  for(const z of [-1,1]){
    f.cord(gold,2.4,[[s*(e?36:31),-243,z*23],[s*(e?48:41),-179,z*30],[s*(e?58:50),-107,z*37],[s*(e?63:56),-49,z*36]]);
  }
  const lower=f.build();
  lower.scale.setScalar(k);
  return {upper,lower,hand:glove(e,s)};
}
function glove(e,s) {
  const f=new Form(),grip=s<0,base=e?black:boot,tip=e?steel:skin;
  // 掌のアーチ。武器の柄は z 軸沿いに通す。
  f.loft(base,[[-106,2,3,0,s*17],[-95,16,37,-2,s*21],[-80,19,43,0,s*23],
    [-56,22,44,0,s*19],[-32,24,37,1,s*12],[-14,23,31,2,s*6],[2,26,32],[16,18,28],[23,2,3]],16);
  f.oval(base,s*4,-57,24,19,26,20);
  f.jewel(e?edge:gold,s*38,-61,0,33,41,7,0,4,s*1.57)
    .jewel(e?steel:sea,s*43,-61,0,25,34,6,0,4,s*1.57)
    .jewel(e?amber:teal,s*47,-61,0,9,18,5,0,4,s*1.57);
  const fingers=f.pos.length;
  function digit(path){
    const seam=path[1].map((p,i)=>mix(p,path[2][i],.94));
    f.cord(j=>j<3?base:tip,9,[path[0],path[1],seam,...path.slice(2)],10);
  }
  for(let i=0;i<4;i++){
    const z=28-i*18.4,w=10-i*.64,h=[0,4,1,-9][i],a=z*.19;
    const path=grip?[
      [-24,-79-h,z,w+2],[-21,-98,z,w],[-3,-106,z,w-.5],[11,-105,z,w-1],
      [24,-93,z,w-1],[27,-75,z,w-2],[24,-65,z,w-2],[20,-61,z,2]
    ]:[
      [22,-82,z,w+2],[17,-100-h,z,w],[10-i*4,-120-h,z+a,w-.6],
      [6-i*6,-135-h,z+a*1.5,w-1],[-3-i*9,-151-h,z+a*1.7,w-2],
      [-15-i*10,-158-h,z+a*2,w-2],[-19-i*10,-159-h,z+a*2,.1]
    ];
    digit(path);
    f.oval(e?edge:gold,s*27,-92,z,w*.64,w*.92,w*.61,8,4);
  }
  const end=f.pos.length;
  const thumb=grip?[[-12,-42,33,12],[6,-48,38,13],[24,-59,38,12],[34,-76,33,11],
    [34,-88,24,10],[31,-93,18,2]]:[[7,-37,19,14],[-6,-49,36,14],[-21,-61,48,12],
    [-31,-76,56,11],[-40,-89,54,10],[-42,-95,53,.1]];
  digit(thumb);
  // 遊手の四指。曲げるほど中節と末節の屈曲が強くなる。
  const hand=f.build();
  if(!grip) {
    const mesh=hand.children[0],g=mesh.geometry,morph=f.pos.slice();
    for(let i=fingers;i<end;i+=3){
      const x=f.pos[i]-.017,y=f.pos[i+1]+.096,k=clamp(-y/.061);
      const a=-k*(1.04-.15*(f.pos[i+2]/.035));
      morph[i]=.017+x*cos(a)-y*sin(a);
      morph[i+1]=-.096+x*sin(a)+y*cos(a);
    }
    g.morphAttributes.position=[new T.Float32BufferAttribute(morph,3)];
    mesh.updateMorphTargets();
  }
  if(e)hand.scale.set(1.22,1.155,1.22);
  return hand;
}

function leg(e,s) {
  let f=new Form();
  const scale=e?1.125:1;
  f.loft(e?navy:boot,[[-486,3],[-474,37],[-458,56],[-438,64,67],[-403,62,67],
    [-377,62,71],[-337,66,79,3],[-294,72,85,5],[-241,79,90,6],[-201,84,93,6],
    [-158,89,98,4],[-100,93,105],[-51,95,111,-7],[-9,89,111,-13],[34,75,95,-7],[68,36,50],[79,2]],20);
  f.loft(e?black:navy,[[-359,67,76],[-316,74,89,5],[-289,78,93,5],[-267,78,94,5]],20,dip(10,3))
    .ring(gold,-279,85,98,9,5,dip(10,3)).ring(e?bronze:sea,-293,85,100,14,5,dip(10,3))
    .ring(gold,-318,78,94,5,5,dip(10,3))
    .ring(e?black:strap,-364,69,75,18).ring(bronze,-372,69,76,5);
  f.cord(e?blue:jade,4,[[s*68,-369,5],[s*75,-302,8],[s*84,-220,8],[s*92,-143,12]]);
  f.jewel(gold,s*37,-312,84,13,39,6,-s*.1,4,s*.53);
  // 脇に垂れる分割裙、蹴り上げると大腿とともに開く
  const cut=(p,a,v)=>{p[1]+=s*39*sin(a)+11*sin(3*a);p[2]*=1+.025*sin(a*9-v*4);};
  if(e){
    for(let i=0;i<3;i++){
      const y=-291+i*83,w=110+i*3;
      f.loft(i===1?steel:black,[[y-11,w-17,96],[y,w,119,0,s*14],[y+12,w+1,119,0,s*14],
        [y+85,w-7,123,0,s*14],[y+109,w-26,103]],16,cut)
        .ring(gold,y+6,w+2,122,11,0,(p,a,v)=>{cut(p,a,v);p[0]+=14*s;},16);
      for(let j=-2;j<=2;j++){
        let a=j*.6+s*.72;
        f.jewel(gold,sin(a)*w+s*14,y+43+s*39*sin(a),cos(a)*122,7,13,6,0,4,a);
      }
    }
  } else {
    f.loft(ivory,[[-185,92,111],[-170,105,121],[-101,106,128],[-26,98,123],[11,84,102]],28,cut)
      .ring(gold,-176,106,121,8,0,cut,28).ring(jade,-157,110,126,22,0,cut,28)
      .ring(gold,-142,110,127,7,0,cut,28);
    f.jewel(jade,s*102,-92,4,62,133,14,0,4,s*1.57)
      .jewel(gold,s*110,-92,4,50,112,11,0,4,s*1.57)
      .jewel(sea,s*114,-95,4,43,101,11,0,4,s*1.57)
      .jewel(teal,s*121,-118,4,13,54,7,0,4,s*1.57);
  }
  f.oval(e?steel:boot,0,-427,46,57,66,30)
    .jewel(e?gold:bronze,0,-432,64,63,72,20)
    .jewel(e?black:gold,0,-432,74,55,68,17)
    .jewel(e?steel:jade,0,-432,80,46,55,19)
    .jewel(e?amber:teal,0,-432,96,12,22,6);
  const upper=f.build();
  upper.scale.set(e?1.22:1,scale,e?1.2:1);
  f=new Form();
  f.loft(e?black:boot,[[-461,5],[-443,35],[-428,43,50],[-401,42,47],[-383,39,48,-4],
    [-342,39,48,-9],[-294,45,54,-13],[-239,50,60,-18],[-198,58,64,-20],[-154,63,71,-19],
    [-107,63,69,-11],[-64,59,63,-4],[-22,58,60],[8,53,52],[39,25],[47,1]]);
  f.loft(e?steel:jade,[[-393,40,48,-4],[-364,49,58,-7],[-299,51,62,-11],[-223,59,70,-15],
    [-154,71,78,-15],[-96,70,78,-10],[-61,61,65,-4]],16);
  const slope=(p,a)=>{p[1]+=25*cos(a);};
  f.ring(gold,-94,75,82,14,-11,slope).ring(e?bronze:teal,-111,73,81,6,-10,slope)
    .ring(gold,-368,50,60,13,-7).ring(e?black:strap,-348,54,63,21,-6).ring(sun,-336,53,63,6,-7);
  f.jewel(e?bronze:gold,0,-208,53,48,149,21).jewel(e?edge:ivory,0,-206,66,40,154,15)
    .jewel(e?steel:white,0,-212,71,35,130,17).jewel(gold,0,-169,87,10,48,5);
  for(const side of [-1,1]) {
    f.cord(gold,3,[[side*34,-338,39],[side*47,-218,38],[side*60,-135,38],[side*59,-81,36]]);
  }
  const lower=f.build();
  lower.scale.set(e?1.27:1,scale,e?1.26:1);
  f=new Form();
  // 踵から少し反ったつま先まで。
  const shoe=[[-73,21,25,-35],[-62,36,32,-34],[-34,43,36,-31],[4,45,38,-30],
    [37,43,37,-33],[72,43,29,-39],[105,48,25,-43],[129,49,24,-44],
    [155,45,20,-43],[179,35,16,-43],[194,16,9,-41],[199,0,0,-40]];
  f.sheet(18,shoe.length-1,(u,v,i,j)=>{
    const [z,w,h,k]=shoe[j],a=u*TAU;
    return [sin(a)*w+5*s*v,k+max(-1,cos(a)*1.15)*h,z,cos(a)<-.5?black:j>7?e?steel:jade:boot];
  },true);
  f.sheet(12,shoe.length-1,(u,v,i,j)=>{
    const [z,w]=shoe[j],a=u*TAU;
    return [sin(a)*(w+1)+5*s*v,-71+cos(a)*10+max(0,j-8)**2*2,z,j>8?bronze:black];
  },true);
  f.loft(e?steel:navy,[[-64,39,57],[-41,45,76,9],[-12,48,68,7],[17,47,55],[39,44,52],[41,31,32]]);
  f.ring(gold,23,49,56,9);
  for(const j of [6,8]){
    let [z,w,h,k]=shoe[j];
    f.arc(j===6?bronze:gold,4,u=>[sin((u-.5)*3.7)*(w+1)+4*s,k+cos((u-.5)*3.7)*(h+4),z-11*sin(u*PI)]);
  }
  f.jewel(gold,0,-10,77,19,30,9);
  const foot=f.build();
  if(e)foot.scale.set(1.28,95/81,1.24);
  return {upper,lower,foot};
}

// 織り柄。縁の鋸歯、金糸と前後の交点を含め、動く生地に沿って一度だけ焼く。
const silk=[];
function embroider(e) {
  const id=+e;
  if(silk[id])return silk[id];
  if(typeof document==='undefined')return material;
  let canvas=document.createElement('canvas');
  const w=canvas.width=e?768:144,h=canvas.height=1024,x=w/2;
  const c=canvas.getContext('2d');
  const dye=c.createLinearGradient(0,0,0,h);
  dye.addColorStop(0,e?'#4e1330':'#ab1023');
  dye.addColorStop(.46,e?'#991439':'#fa2c0c');
  dye.addColorStop(1,e?'#570f29':'#dc1730');
  c.fillStyle=dye;c.fillRect(0,0,w,h);
  const silkGold='#ffcc69',thread='#c26a39';
  function line(points,width=3,color=silkGold,fill=false) {
    c.beginPath();
    for(const [a,b] of points)c.lineTo(a,b);
    if(fill){c.fillStyle=color;c.fill()}
    else{c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  }
  function mark(cx,cy,r,z,color,width=0){
    line([[cx,cy-z],[cx-r,cy],[cx,cy+z],[cx+r,cy],[cx,cy-z]],width,color,!width);
  }
  for(const sign of [-1,1]) {
    c.save();
    c.translate(x,0);c.scale(sign,1);
    line([[x,0],[x,h],[0,h]],e?60:23,e?'#1a1c30':'#9c1521');
    const l=e?26:9;
    line([[x-l,0],[x-l,h-l],[0,h-l]],e?7:5);
    line([[x-l-9,0],[x-l-9,h-l-9],[0,h-l-9]],e?4:3);
    if(e) {
      for(let j=0;j<25;j++)mark(x-12,20+j*40,6,14,thread);
      for(let i=0;i<10;i++)mark(x-55-i*33,h-55,10,14,thread);
      line([[x-44,550],[x-44,777],[0,964]],5,thread);
      line([[x-44,810],[x-44,932],[x-258,932],[x-44,810]],4);
      for(let j=0;j<4;j++)mark(x-73-j*36,h-113,12,19,silkGold);
    }
    c.restore();
  }
  if(e) {
    // 日蝕紋と放射状の菱形
    c.save();c.translate(x,403);
    for(let j=0;j<16;j++){
      c.rotate(PI/8);
      line([[0,106],[-20,148],[0,j%2?184:228],[20,148],[0,106]],4,thread);
      if(j%2===0)mark(0,152,8,26,silkGold);
    }
    for(const r of [106,96,75]){
      c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=r===75?12:4;c.strokeStyle=r===96?silkGold:thread;c.stroke();
    }
    mark(0,0,34,69,silkGold,6);mark(0,0,16,38,silkGold);
    c.restore();
    mark(x,771,58,141,silkGold,6);mark(x,771,43,109,thread,8);
    mark(x,771,15,43,silkGold);
  } else {
    for(let j=0;j<19;j++){
      mark(x,15+j*45,10,21,'#ff6830',2);
      mark(x,15+j*45,3,8,'#ff9d49');
    }
    mark(x,923,44,71,silkGold,5);
    mark(x,923,32,53,silkGold,3);
    mark(x,923,11,26,silkGold);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return silk[id]=new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,specular:0x272032,shininess:21});
}

// マントと二本の舞帯。裾に向かって遅れる風と、身を伏せたときの床への押し戻し。
function fabric(parent,e,s) {
  const f=new Form(), n=e?46:10, m=e?28:22;
  const uv=[],light=tint(0xffffff);
  f.sheet(n,m,(u,v,i,j)=>{
    uv.push(u,1-v);
    return [0,0,0,light,.88+.16*cos(u*PI*12)+.12*sin(v*PI)];
  });
  const group=f.build(),mesh=group.children[0],g=mesh.geometry,p=g.attributes.position;
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.material=embroider(e);
  mesh.frustumCulled=false;
  parent.add(group);
  const down=new T.Vector3(),inverse=new T.Quaternion();
  return (t,a,q,energy)=>{
    let gust=energy*.13+(['cut','back','drop','thrust','sun','parry'].includes(a)?sin(PI*clamp(q))*.22:0);
    down.set(0,1,0).applyQuaternion(inverse.copy(parent.quaternion).invert());
    for(let j=0;j<=m;j++){
      let v=j/m,b=sin(t*4-6*v+2*s),turn=sin(t*3-5*v+s);
      for(let i=0;i<=n;i++){
        let u=2*i/n-1,w=abs(u);
        let x,y,z;
        if(e){
          x=u*(.221+.29*v)+(.093*turn+.045)*v*v;
          y=.465-1.41*v+v*(.14*w+.037*cos(u*12)+.05*b+gust);
          z=-.167+.092*u*u-.47*v-.042*cos(u*PI*5)*(.35+v)-v*(.06*turn+gust);
        }else{
          x=s*(.125+v*(.31+gust+.09*turn))+u*(.047+.024*v);
          y=.075+v*(s>0?-.81:-.68)+.19*sin(v*PI)+v*(.082*b+gust)+u*(.047*turn+.055)+.125*w*v**6;
          z=-.112-v*(s>0?.81:.62)+v*.052*turn+.023*u-.016*cos(u*PI);
        }
        const hit=.024-(parent.position.y+down.x*x+down.y*y+down.z*z);
        if(hit>0){
          x+=down.x*hit;y+=down.y*hit;z+=down.z*hit;
          z-=hit*.44;
        }
        p.setXYZ(j*(n+1)+i,x,y,z);
      }
    }
    p.needsUpdate=true;
    g.computeVertexNormals();
    if(!g.boundingSphere)g.boundingSphere=new T.Sphere(new T.Vector3(),2);
  };
}
window.makeBody=enemy=>{
  const pelvis=belt(enemy), chest=enemy?guardian():maiden();
  const arms=[-1,1].map(s=>arm(enemy,s)),legs=[-1,1].map(s=>leg(enemy,s));
  const cloth=enemy?[fabric(chest,true,0)]:[-1,1].map(s=>fabric(pelvis,false,s));
  return {pelvis,chest,arms,legs,
    update(t,action,phase=0,energy=0) {
      arms[1].hand.children[0].morphTargetInfluences[0]=clamp((enemy?.28:.14)+.095*sin(t*3.1)+energy*.37+(action==='guard'?.46:0));
      for(const fn of cloth)fn(t,action,phase,energy);
    }
  };
};
})();
