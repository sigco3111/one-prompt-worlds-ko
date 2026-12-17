/* 暁環　砂海の上に浮かぶ「昼の秤」。
   模様はすべて起動時に描く。床以外の石組みと砂丘は頂点に光を焼き込む。 */
(() => {
'use strict';
const T = THREE;
const { PI, sin, cos, pow, abs, floor } = Math;
const turn = PI * 2;
function rng(seed) {
  return () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
}
function canvas(w,h=w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c.getContext('2d');
}
function paint(ctx) {
  const map = new T.CanvasTexture(ctx.canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function polygon(c,color,...p) {
  c.beginPath(); c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1]);
  c.fillStyle=color; c.fill();
}
function circle(c,x,y,r,color,w) {
  c.beginPath();
  c.arc(x,y,r,0,turn);
  if(w) {
    c.strokeStyle = color; c.lineWidth = w; c.stroke();
  } else { c.fillStyle = color; c.fill(); }
}

// 時計の文字盤を思わせる同心円の石板、青磁と金糸の象嵌
function dial() {
  const c=canvas(2048), rand=rng(6150);
  c.translate(1024,1024);
  const join='#665344', seam='#524540', jade='#28646b', gold='#d6a655', light='#ffe09a';
  const patina = c.createLinearGradient(-800,-830,780,890);
  for(const [t,col] of [[0,gold],[.18,'#b98442'],[.25,light],[.4,gold],[.6,'#c18341'],[.68,light],[.79,gold],[1,'#956734']]) patina.addColorStop(t,col);
  const ring=(r,w,col=patina)=>circle(c,0,0,r,col,w);
  const tiles=(n,f,start=0)=>{
    c.save(); c.rotate(start);
    for(let i=0;i<n;i++){f(i);c.rotate(turn/n);}
    c.restore();
  };
  c.fillStyle='#745343'; c.fillRect(-1024,-1024,2048,2048);
  for(const [r,inner,n,offset] of [[1024,930,48,0],[930,835,48,.5],[835,630,32,0],[630,406,24,.5],[406,292,24,0],[292,0,16,.5]]){
    tiles(n,()=>{
      const t=turn/n;
      c.beginPath(); c.arc(0,0,r,0,t);
      c.arc(0,0,inner,t,0,true); c.closePath();
      c.fillStyle=['#b48767','#af866b','#b08a6e','#ae8263','#b2886e','#b58a64','#b18969'][floor(rand()*7)];
      c.strokeStyle=join;c.lineWidth=3.6;c.fill(); c.stroke();
      c.beginPath(); c.moveTo(inner,3.4); c.lineTo(r,3.4);
      c.lineWidth=2;c.strokeStyle='#e8c295a0';c.stroke();
      // 石板の節理
      if(rand()<.4) {
        let y=0;
        c.beginPath(); c.moveTo(r,0);
        for(let j=0;j<7;j++){
          y+=rand()*13; c.lineTo(r-(r-inner)*j/11, y+rand()*10);
        }
        c.strokeStyle='#5d3c274c';c.lineWidth=1+rand();c.stroke();
      }
    },offset*turn/n);
  }
  for(const r of [942,831,626,400,292]){
    ring(r,11,seam); ring(r,7); ring(r-3,1.5,light);
  }
  ring(994,63,seam); ring(991,51); ring(989,41,'#26434b');
  ring(978,2,gold); ring(1005,3); ring(1019,8);ring(1014,2,light);
  ring(883,96,join);ring(883,89,jade);ring(883,66,'#234955');ring(883,64);
  ring(883,56,'#284b53');ring(847,3);ring(920,3);
  tiles(48,i=>{
    polygon(c,gold,979,-5,1005,-2,1005,2,979,5);
    polygon(c,patina,832,0,883,-32,934,0,883,32);
    polygon(c,'#193d46',846,0,883,-22,920,0,883,22);
    polygon(c,i%4?'#448787':'#c9593b',860,0,883,-15,906,0,883,15);
    polygon(c,'#fdd69780',860,0,883,-15,906,0,882,0);
    c.rotate(PI/48);
    for (const s of [-1,1]) {
      c.save(); c.scale(1,s);
      polygon(c,patina,861,1,883,22,905,1,896,1,883,13,870,1);
      c.restore();
    }
  });
  // 四方の方位針と二重の蓮弁
  tiles(8,i=>{
    const r=i%2?480:585;
    polygon(c,'#76584b',r,0,348,-56,259,0,348,56);
    polygon(c,patina,r-9,0,348,-50,259,0,348,50);
    polygon(c,'#37646c',r-38,0,348,-39,271,0,348,39);
    polygon(c,'#bfc39066',r-38,0,348,-39,271,0);
    polygon(c,patina,r-40,0,351,-7,287,0,351,7);
    const end=i%2?714:794;
    polygon(c,join,end,0,628,-34,585,0,628,34);
    polygon(c,patina,end-13,0,628,-28,592,0,628,28);
    polygon(c,'#6c5240',end-52,0,628,-19,603,0,628,19);
    circle(c,628,0,10,'#55a09c');
  });
  ring(263,52,'#28555d'); ring(280,4);ring(240,8);
  tiles(48,i=>polygon(c,patina,244,-2,244,2, i%4?263:277,1,i%4?263:277,-1));
  circle(c,0,0,228,'#825f4a');
  tiles(24,i=>{
    polygon(c,patina,i%2?208:227,0,108,-17,78,0,108,17);
    polygon(c,'#574539',190,0,107,-9,96,0,107,9);
  });
  circle(c,0,0,109,seam);ring(101,10);ring(86,3);circle(c,0,0,79,'#22444b');
  ring(56,14); ring(36,4,'#427c7d');
  // 砂の薄い堆積、磨耗、濃淡
  for(const n of [24,94,512]){
    const d=canvas(n), a=d.createImageData(n,n);
    for(let i=0;i<a.data.length;i+=4){
      a.data[i]=a.data[i+1]=a.data[i+2]=rand()*255; a.data[i+3]=255;
    }
    d.putImageData(a,0,0);
    c.globalCompositeOperation='overlay';
    c.globalAlpha=n===24?.14:.09;
    c.drawImage(d.canvas,-1024,-1024,2048,2048);
  }
  c.globalCompositeOperation='source-over'; c.globalAlpha=1;
  for(let i=0;i<9200;i++){
    c.fillStyle=rand()>.57?'#ffefbc3e':'#28192734';
    c.fillRect(rand()*2048-1024,rand()*2048-1024,1+rand()*6,1+rand()*1.8);
  }
  const shade = c.createLinearGradient(-660,-850,760,920);
  shade.addColorStop(0,'#ffe9be29');shade.addColorStop(.3,'#ac675600');
  shade.addColorStop(.81,'#392e4720');shade.addColorStop(1,'#271f373f');
  c.fillStyle=shade;c.fillRect(-1024,-1024,2048,2048);
  const tex=paint(c);tex.anisotropy=4;return tex;
}

// 空の色、薄雲、星は方位角と高度に沿った一周分の帯に描く
function skyMap(){
  const c=canvas(4096,768), rand=rng(1836);
  const at=h=>(.5-h*1.42)*768;
  const sky=c.createLinearGradient(0,0,0,768);
  for(const [y,col] of [[.36,'#081632'],[.21,'#102554'],[.15,'#1e5280'],[.102,'#6ba2af'],[.064,'#fc9e71'],[.025,'#ffcb84'],[-.03,'#ffdf9b'],[-.16,'#d88557'],[-.36,'#884655']]) {
    sky.addColorStop(Math.min(1,Math.max(0,at(y)/768)),col);
  }
  c.fillStyle=sky;c.fillRect(0,0,4096,768);
  for(let i=0;i<1000;i++){
    const x=rand()*4096,y=rand()*at(.113),r=rand()*1.2;
    circle(c,x,y,r,'#fbf1d391');
    if(r>1.16){
      c.fillStyle='#fffdc98a';
      c.fillRect(x-.4,y-4,.8,8); c.fillRect(x-3.5,y-.5,7,1);
    }
  }
  for(let i=0;i<210;i++) {
    const x=rand()*4096, a=.026+pow(rand(),1.8)*.25, y=at(a);
    const w=rand()*165+20, h=(rand()*4+1)*(.5+a*8), alpha=rand()*.55+.15;
    const swell=rand()<.42;
    const cloud=(offset,fill,scale)=>{
      c.globalAlpha=alpha*scale;
      c.beginPath();
      c.moveTo(x+offset-w,y);
      for(let j=0;j<=72;j++){
        const p=j/72;
        const top=h*(swell? 1.6+.6*sin(p*15)+.37*cos(p*23)+.18*sin(p*51)+.11*cos(p*92): .3+.15*sin(p*20));
        c.lineTo(x+offset-w+p*2*w,y-4*p-sin(PI*p)*top);
      }
      c.lineTo(x+offset+w*.2,y-1.1);c.closePath();
      c.fillStyle=fill;c.fill();
    };
    const offsets=x<w?[0,4096]:x>4096-w?[0,-4096]:[0];
    for(const offset of offsets) {
      cloud(offset,a>.165?'#edc0a0':'#ffe5ae',swell?.91:1);
      if(swell) {
        c.save();c.translate(0,-2.3);cloud(offset,a>.115?'#455884':'#cc6c59',.96);c.restore();
      }
    }
  }
  const m=new T.CanvasTexture(c.canvas);
  m.wrapS=T.RepeatWrapping;
  return m;
}

function makeSky(scene) {
  const g=new T.SphereGeometry(135,72,24);
  const m=new T.ShaderMaterial({
    uniforms:{uMap:{value:skyMap()}},
    side:T.BackSide,depthWrite:false,
    vertexShader:`
    varying vec3 vDir; varying float vU;
    void main(){
      vDir=position; vU=uv.x;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    uniform sampler2D uMap;
    varying vec3 vDir; varying float vU;
    void main(){
      vec3 d=normalize(vDir);
      vec3 col=texture2D(uMap,vec2(vU,clamp(.5+d.y*1.42,0.,1.))).rgb;
      vec3 q=d-normalize(vec3(.124,.078,-1.));
      float r=length(q), e=abs(r-.064);
      float streak=pow(max(0.,1.-abs(q.y)*44.),7.);
      float a=atan(q.x,q.y);
      float ray=sin(a*23.+sin(a*19.)*3.)*.5+.5;
      float bloom=1./(1.+r*r*62.);
      col=mix(col,vec3(1.,.8,.38),bloom*.54);
      col+=vec3(.25,.125,.055)*bloom*(.85+.15*ray);
      col+=vec3(1.,.76,.3)*(.27*streak*bloom+.15*exp(-e*44.));
      vec3 disk=mix(vec3(.045,.108,.157),vec3(.45,.195,.164),smoothstep(.038,.067,r));
      col=mix(disk,col,smoothstep(.062,.064,r));
      col+=vec3(1.,.86,.45)*(.98*(1.-smoothstep(.001,.004,e))+.49*exp(-e*127.));
      col+=vec3(.15,.086,.024)*(1.-smoothstep(.0002,.0015,abs(r-.104)));
      gl_FragColor=vec4(col,1.);
    }`
  });
  const sky=new T.Mesh(g,m);
  sky.renderOrder=30;
  scene.add(sky);
  return sky;
}

// 同じ材質で描ける石、砂、黄金の部材を一括して送る
function landscape(scene){
  const xyz=[], colors=[], indices=[], rand=rng(347), palette=new Map();
  const c=hex=>{
    if(typeof hex==='object') return hex;
    if(!palette.has(hex)) palette.set(hex,new T.Color(hex));
    return palette.get(hex);
  };
  function face({p,a,b,d}){
    const n=xyz.length/3;
    for(let i=0;i<p.length;i++){
      xyz.push(...p[i]);
      const tint=c(i<2?a:(b||a)), value=d||1;
      // 砂塵の逆光。近景の金の縁は残し、遠景の明暗差を落とす
      const [x,y,z]=p[i], r=Math.hypot(x,z);
      const haze=r<10?0:Math.min(.48,.035+.005*r+.12*Math.max(0,Math.min(1,(1-y)*.24)));
      const glow=r<10?0:Math.max(0,Math.min(1,1-(abs(x-.12*r)/r+1+z/r)*2.5));
      const mist=c(r<27?'#cf9390':'#ffbd8d'), f=1-haze;
      colors.push(tint.r*value*f+mist.r*haze+glow*.15,
                  tint.g*value*f+mist.g*haze+glow*.07,
                  tint.b*value*f+mist.b*haze+glow*.013);
    }
    indices.push(n,n+1,n+2);
    if(p.length===4)indices.push(n+2,n+3,n);
  }
  function point(x,y,z,r,i,n,angle) {
    const a=i*turn/n+angle;
    return [x+sin(a)*r,y,z+cos(a)*r];
  }
  function rim(x,z,y1,r1,y2,r2,n,angle,bottom,top=bottom,contrast=.31){
    for(let i=0;i<n;i++){
      const a=(i+.5)*turn/n+angle;
      face({p:[
        point(x,y1,z,r1,i,n,angle),point(x,y1,z,r1,i+1,n,angle),
        point(x,y2,z,r2,i+1,n,angle),point(x,y2,z,r2,i,n,angle)
      ],a:bottom,b:top,d:1-contrast*(1+sin(a-.55))});
    }
  }
  function prism(x,z,n,angle,rows,k=1) {
    for(let i=1;i<rows.length;i++){
      const [y,r]=rows[i-1],[Y,R,color,end]=rows[i];
      rim(x,z,y,r*k,Y,R*k,n,angle,color,end);
    }
  }
  // 地平線の向こうの段丘と砂の稜線。帯ごとに異なる奥行きを与える
  const strata=[
    [116,1.3,4.7,'#bd6c5e','#ffcf8d',19],
    [98,.5,3.6,'#df9465','#fbc781',16],
    [86,.5,2,'#eaa064','#ffd186',12],
    [65,-.3,1.8,'#d5875b','#ffbf70',10],
    [54,-1,.8,'#efac74','#ffda95',14],
    [39,-1.45,1,'#bf6653','#ffc473',13],
    [30,-2.8,1.28,'#a25056','#ffcb82',12],
    [22,-4,1,'#7e4760','#e7864d',11],
    [16,-5.7,.85,'#754051','#faac5d',9],
    [9,-10,1,'#933951','#d68053',7]
  ];
  for(const [r,base,height,a,b,hz] of strata){
    const n=170, elements=[];
    for(let i=0;i<n;i++){
      const t=i*turn/n, amplitude=sin(hz*t+r)*.39+cos(4*t-r)*.38+sin(2*hz*t+r)*.18;
      const h=base+height*(amplitude+(r>90?rand()*.48:0));
      const rr=r*(1+.032*sin(6*t)+sin(14*t)*.018);
      elements.push([
        [rr*sin(t),h,rr*cos(t)],
        [(rr-1)*sin(t+.025),h-height*.24,(rr-1)*cos(t+.025)],
        [(rr-1.5)*sin(t+.034),-32,(rr-1.5)*cos(t+.034)]
      ]);
    }
    for(let i=0;i<n;i++){
      const [p,l,d]=elements[i],[q,m,e]=elements[(i+1)%n];
      const k=.95+.05*sin(13*i*turn/n+r);
      face({p:[p,q,m,l],a:b,b:a,d:k});
      face({p:[l,m,e,d],a:a,b:'#ffbd7b',d:k});
    }
  }
  // 頂の光るピラミッド
  for(const [angle,dist,peak,R] of [
    [-.146,65,6.95,12.5],[-.026,78,3.85,7],[.319,69,3.85,10],[.45,72,3.3,8],
    [.934,75,11,17],[1.29,71,5.6,10],[1.8,74,6,12],[1.99,83,4.1,10],[2.58,60,5,11],
    [2.8,62,8.2,16],[3.46,71,4.5,10],[3.69,83,8.7,16],[4.44,69,3.4,8],
    [4.78,73,8.8,15],[4.94,68,3.9,10],[5.61,70,4.5,9]
  ]){
    const x=sin(angle)*dist,z=-cos(angle)*dist;
    const light=angle-PI*.16;
    prism(x,z,4,-light,[
      [peak-R,R],[peak-R*.28,R*.28,'#ffca85','#ffc37b'],
      [peak-R*.27,R*.27,'#ce8054'],[peak-R*.14,R*.14,'#ffcf94'],
      [peak-R*.12,R*.12,'#c88765'],[peak,0,'#fff3aa']
    ]);
  }
  // 浮島。岩の根を不揃いに伸ばし、上には遺跡の壁面や祭壇を置く
  function island(angle,radius,h,R,distant=false){
    const x=sin(angle)*radius,z=-cos(angle)*radius;
    const rock=distant?'#d98566':'#b36d58',sand=distant?'#f2b076':'#e49d69';
    const edge=distant?'#f9be89':'#fcc473';
    prism(x,z,8,-angle,[
      [h-R*1.55,.04],[h-R*.45,.81,rock],[h-R*.38,1,rock],
      [h-R*.18,1.03,sand],[h-R*.12,1.07,rock],[h,1.07,edge],[h,0,edge]
    ],R);
    for(let i=0;i<6;i++){
      const a=rand()*turn, dx=x+sin(a)*R*.66,dz=z+cos(a)*R*.66;
      prism(dx,dz,5,a,[
        [h-R*(.84+rand()*.8),.02],[h-R*.28,.29,rock,sand]
      ],R);
    }
    for(let i=-2;i<=2;i++){
      const dx=x+cos(angle)*R*i*.29,dz=z+sin(angle)*R*i*.29,H=R*(1.45-.43*abs(i)+rand()*.37);
      prism(dx,dz,4,-angle+.51,[
        [h,.13],[h+.84*H,.09,sand],[h+.87*H,.1,rock],[h+.92*H,.09,sand],
        [h+H,0,edge]
      ],R);
    }
  }
  for (const [a,h,r] of [[-.36,2.55,1.75],[.268,1.9,1.03],[.76,3.2,1.5],[1.45,3.9,2.2],[1.8,1,1.2],[2.26,3.5,2.25],[2.99,2.5,1.65],[3.31,4.05,1.62],[4.22,1.68,1.64],[4.63,2.9,1.8],[5.12,3.7,1.3],[5.57,2.3,1.89]]){
    island(a,38+rand()*12,h,r,true);
    island(a-.063,39,h-.45,r*.26,true);
  }
  for(let i=1;i<18;i++){
    if(i%3===0)continue;
    island(i*turn/18+.12,28+rand()*8,-2.5-rand()*1.3,1.4+rand()*1.8);
  }
  // 競技場外周の金属帯
  prism(0,0,128,0,[
    [-8,.15],[-4.4,2.76,'#736057'],[-3.3,3.2,'#9c7056'],[-3,3.5,'#c88e4c'],[-1.6,3.5,'#425061'],
    [-1.1,4.37,'#938371'],[-.97,4.37,'#d9a25f'],[-.91,4.3,'#db9744'],
    [-.58,4.3,'#325669'],[-.56,4.45,'#c38346'],[-.51,4.45,'#ffd884'],[-.48,4.43,'#b38252'],
    [-.21,4.43,'#b98763'],[-.19,4.51,'#d4a35b'],[-.11,4.51,'#325166'],[-.092,4.6,'#94623b'],
    [-.012,4.6,'#ebb352'],[-.0001,4.59,'#ffdd8a']
  ]);
  const flags=[];
  const dark='#4e5363', shadow='#885c54', stone='#ac6c57',gilt='#f6bd6a', teal='#26606a';
  // 八組の双柱と垂れ旗。柱径と欠損を組ごとに変える
  function column(a,r,h,k,side){
    const x=sin(a)*r, z=-cos(a)*r;
    const front= -a, base=h-5.65*k;
    const tower=[
      [-11,1.17],[base-.9,1.21,shadow,stone],[base-.75,1.32,gilt],
      [base-.5,1.32,dark],[base-.45,1.28,gilt],[base-.38,1.27,shadow],
      [base-.37,1.04,gilt],[base,.99,stone],[base+.05,.99,gilt],
      [base+.06,.82,dark],[base+.18,.82,teal],[base+.25,.82,gilt],
      [base+.27,.76,dark],[h-1.45*k,.61,stone,'#efb177'],
      [h-1.38*k,.64,gilt],[h-1.29*k,.65,dark],[h-1.22*k,.66,gilt],
      [h-.98*k,.66,teal],[h-.91*k,.66,gilt],[h-.84*k,.72,shadow],
      [h-.47*k,.95,teal],[h-.42*k,.96,gilt],[h-.34*k,.99,shadow],
      [h-.19*k,.99,stone],[h-.16*k,1.04,gilt],[h-.11*k,1.04,dark],
      [h,1.13,gilt],[h,0,'#ffca86'],[h,.69,shadow],
      [h+.13*k,.69,teal],[h+.2*k,.66,gilt],[h+1.8*k,.44,stone,'#e4ac76'],
      [h+1.93*k,.43,dark],[h+2.49*k,.005,gilt,'#fff8b6']
    ];
    prism(x,z,8,front+PI/8,tower,k);
    function pt(u,v,w){return [x+k*(cos(a)*u-sin(a)*w),h+k*v,z+k*(sin(a)*u+cos(a)*w)];}
    function panel(pts,col,d=0){
      face({p:pts.map(([u,v])=>pt(u,v,.571+d-(v+1.45)*.0365)),a:col});
    }
    panel([[-.178,-5.1],[.178,-5.1],[.178,-1.5],[-.178,-1.5]],'#81504a');
    panel([[-.143,-4.99],[.143,-4.99],[.143,-1.54],[-.143,-1.54]],teal,.008);
    for(let j=0;j<7;j++){
      const b=-1.68-j*.45;
      panel([[0,b],[.09,b-.15],[0,b-.29],[-.09,b-.15]],gilt,.015);
      if(j%2)panel([[0,b-.04],[.057,b-.15],[0,b-.25],[-.057,b-.15]],shadow,.021);
    }
    // 柱を貫く細い金の旗竿
    if(side) {
      for(let j=0;j<2;j++){
        const l=-.75-.08*j;
        face({p:[pt(0,l,.17),pt(2.47*side,l,.17),pt(2.47*side,l-.08,.17),pt(0,l-.08,.17)],a:j?shadow:gilt});
      }
      const [fx,fy,fz]=pt(1.7*side,-.86,.14);
      flags.push({x:fx,y:fy,z:fz,a,k,side});
    }
  }
  for(let i=0;i<8;i++){
    const a=i===0?.475:i===7?-.475:(i+.5)*turn/8+.037;
    const s=i%2?-1:1;
    column(a,18,4.23+(i%3)*.67,1.24,s);
    column(a+.184*s,21,2.16+rand()*2,1.03,0);
    column(a-.112*s,24,(i===0||i===7?-2.25:.15)+rand()*.84,.83,0);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);
  const terrain=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  // 人物と床を先に描き、隠れる領域の背景処理を抑える。
  terrain.renderOrder=18;
  scene.add(terrain);
  return flags;
}

// 風が上から遅れて伝わる布。二色の帯には同じ日輪紋
function silks(scene, flags, time) {
  const xyz=[], uv=[], seeds=[], idx=[];
  for (const [i,{x,y,z,a,k}] of flags.entries()){
    const n=xyz.length/3;
    for(let j=0;j<=24;j++)for(let s=0;s<=6;s++){
      const u=s/6, v=j/24, dx=(u-.5)*1.21*k, dy=v*(3.5+.45*abs(2*u-1))*k;
      xyz.push(x+cos(a)*dx,y-dy,z+sin(a)*dx);
      uv.push(u,v);seeds.push(i,a);
      const p=j*7+s+n;
      if(j&&s) idx.push(p-8,p-7,p,p-8,p,p-1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('seed',new T.Float32BufferAttribute(seeds,2));
  g.setIndex(idx);
  const m=new T.ShaderMaterial({
    side:T.DoubleSide, uniforms:{time},
    vertexShader:`
      attribute vec2 seed; varying vec2 v; varying float color, fold;
      uniform float time;
      void main(){
        float a=seed.y;
        vec3 p=position;
        v=uv; color=mod(seed.x,2.);
        float phase=v.y*8.-time*3.1+seed.x;
        float wave=phase+v.x*1.7;
        p.y+=v.y*(.14+.14*sin(phase*.57));
        p.x+=v.y*(.32+.21*sin(phase*.45));
        p.xz+=v.y*(vec2(-sin(a),cos(a))*(.55+.24*sin(wave)+.08*cos(wave*2.2))
                 +vec2(cos(a),sin(a))*.13*sin(phase*.51));
        fold=.91+.1*cos(wave)+.075*sin(wave*2.2)+.025*sin(v.x*20.+phase);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 v; varying float color, fold;
      void main(){
        vec3 gold=vec3(1.,.75,.39);
        vec3 cloth=mix(vec3(.8,.24,.13),vec3(.09,.44,.5),color);
        float x=abs(v.x-.5),y=abs(v.y-.41),r=length(vec2(x,y*3.1));
        float bands=max(step(.467,x),step(.957,v.y));
        bands=max(bands,step(abs(.403-x),.012));
        bands=max(bands,step(abs(r-.206),.028));
        if(x<.019 && y>.104 && y<.41) bands=1.;
        if(abs(x+y*1.3-.32)<.019) bands=1.;
        if(v.y<.036 || abs(v.y-.88)<.013) bands=1.;
        gl_FragColor=vec4(mix(mix(cloth,gold,bands)*fold, vec3(.9,.62,.48), .21),1.);
      }`
  });
  const fabric=new T.Mesh(g,m);
  fabric.renderOrder=19;
  scene.add(fabric);
}

function sand(scene,time){
  const g=new T.BufferGeometry(),xyz=[],rand=rng(718);
  for(let i=0;i<220;i++)xyz.push(rand()*16-8,rand()*6-1,rand()*16-8);
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  const m=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{time},
    vertexShader:`
      uniform float time; varying float strength;
      void main(){
        vec3 p=position;
        p.x=mod(p.x+8.+time*.45,16.)-8.;
        p.y+=.38*sin(p.x+time*.53);
        p.z+=.3*cos(time*.71+p.y);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp(20./max(1.,-mv.z),1.,5.);
        strength=(.3+.28*cos(p.z+time*1.9))*smoothstep(1.,4.,-mv.z);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying float strength;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.82,.27,strength*max(0.,1.-r*2.2));
      }`
  });
  const dust=new T.Points(g,m);
  scene.add(dust);
  return dust;
}
window.makeStage=function(scene) {
  const time={value:0};
  const sky=makeSky(scene);
  const floor=new T.Mesh(new T.CircleGeometry(4.6,128),new T.MeshLambertMaterial({map:dial()}));
  floor.rotation.x=-PI/2;
  floor.receiveShadow=true;
  scene.add(floor);
  silks(scene,landscape(scene),time);
  const dust=sand(scene,time);
  return {update(t,camera,low){
    time.value=t;
    sky.position.copy(camera.position);
    dust.visible=!low;
  }};
};
})();
