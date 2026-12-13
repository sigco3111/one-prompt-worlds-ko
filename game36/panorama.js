// 地底の空。遠景・中景・樹冠は地層ごとに一度だけ描き、別々の奥行きで送る。
(() => {
  'use strict';
  const {PI, cos, sin, min, max, floor, abs} = Math;
  const TAU = PI * 2;
  let seed, c, zone, p, inks, falls, lights, layers, dust, shade, star;
  const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const between = (a,b) => a + (b-a)*rng();
  const any = a => a[floor(rng()*a.length)];
  const limit = (v,end) => max(0,min(end,v));
  const ink = (s,a) => s + floor(a * 255).toString(16).padStart(2,'0');

  const colors = [
    // 空、光斑、霞、遠い影、中景の影、近い影、縁の反射光、発光、暗転時の空
    ['#101637','#17578b','#4dcac4','#3679a0','#274b82','#15275c','#121538','#54f5da','#c9ffcd','#050f38'],
    ['#180f39','#935274','#f09475','#9f5369','#6d355e','#431d47','#241739','#ffbe72','#fff5a7','#210f39'],
    ['#293370','#686cc0','#c7caff','#6463aa','#45439b','#222760','#121947','#9efbff','#fffefc','#091038'],
    ['#220a2a','#93334a','#e4644c','#903148','#491d3c','#2d1530','#17142b','#ff7439','#ffde89','#1f0e2e'],
    ['#14274c','#387aac','#98e1da','#5a9ec2','#295a91','#153a77','#0f2352','#ffbe59','#fff8c4','#0c1335']
  ];

  function surface(w,h) {
    const el = document.createElement('canvas');
    el.width = Math.ceil(w);
    el.height = Math.ceil(h);
    return el;
  }
  function brush(g,stops) {
    stops.forEach((s,i) => g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  const ramp = (a,b,d,e,...stops) => brush(c.createLinearGradient(a,b,d,e),stops);
  function box(x,y,w,h,style) {
    c.fillStyle = style;
    c.fillRect(x,y,w,h);
  }
  function oval(x,y,w,h,style,angle=0) {
    c.beginPath();
    c.ellipse(x,y,w,h,angle,0,TAU);
    c.fillStyle = style;
    c.fill();
  }
  function aura(x,y,w,h,color,a=1) {
    c.save();
    c.translate(x,y);
    c.scale(w,h);
    const g = brush(c.createRadialGradient(0,0,0,0,0,1),[ink(color,a),ink(color,a*.55),ink(color,a*.17),ink(color,a*.045),ink(color,0)]);
    box(-1,-1,2,2,g);
    c.restore();
  }
  function path(pts) {
    c.beginPath();
    c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1]);
  }
  function poly(color,...pts) {
    path(pts);
    c.fillStyle = color;
    c.fill();
  }
  function line(color,w,...pts) {
    path(pts);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function at(x,y,s=1,v=s,a=0) {
    c.save();
    c.translate(x,y);
    c.rotate(a);
    c.scale(s,v);
  }

  // 霞に混ぜる揺らぎ。複数の波長を重ね、空気の濃いところだけ淡くたなびかせる。
  function makeMist() {
    const canvas = surface(256,256), g = canvas.getContext('2d');
    const img = g.createImageData(256,256);
    const field = new Float32Array(65536);
    for(let size=64;size>=1;size/=2) {
      const N = 256/size, amp = size**.58 * 10;
      const noise = Float32Array.from({length:N*N},()=>between(-amp,amp));
      for(let y=0,i=0;y<256;y++) {
        const j = floor(y/size), u = y/size - j, j2 = ((j+1)%N)*N;
        for(let x=0;x<256;x++,i++) {
          const k = floor(x/size), v = x/size - k, k2 = (k+1)%N;
          field[i] += (1-u)*((1-v)*noise[j*N+k]+v*noise[j*N+k2]) + u*((1-v)*noise[j2+k]+v*noise[j2+k2]);
        }
      }
    }
    for(let i=0;i<65536;i++) {
      const value = field[i];
      img.data[i*4] = value>0 ? 222 : 0;
      img.data[i*4+1] = value>0 ? 248 : 13;
      img.data[i*4+2] = value>0 ? 255 : 54;
      img.data[i*4+3] = abs(value);
    }
    g.putImageData(img,0,0);
    return canvas;
  }
  function air(x,y,w,h,zoom,vertical,alpha) {
    at(x,y,zoom,vertical);
    c.globalAlpha *= alpha;
    box(0,0,w/zoom,h/vertical,c.createPattern(dust,'repeat'));
    c.restore();
  }

  // 破断した柱状の岩盤。各面の幅と高さを崩して地層の奥行きをつくる。
  function ridge(x,y,w,h,col,roughness,step) {
    const a = between(0,20), b = between(0,20), pts=[x,y+h];
    let v = 0, prev = y;
    for(let t=0;t<w;t+=between(step*.45,step*1.6)) {
      v = .62*v + between(-.18,.18);
      const py = y + roughness*(sin(t/151+a)*.39 + sin(t/81+b)*.28 + sin(t/34)*.1 + v);
      if(zone===3) pts.push(x+t,prev+(py-prev)*.12,x+t+between(-1,2),py);
      else pts.push(x+t,py,x+t+between(1,4),py+between(-4,4));
      prev = py;
    }
    poly(col,...pts,x+w,y+h);
  }
  function tooth(x,y,w,h,col,lit) {
    const end = x+between(-.32,.32)*w;
    const v=between(.11,.31), yy=y+h*between(.56,.84);
    poly(col,x-w,y,x-w*.73,y+h*.32,x-w*.48,y+h*.4,end-w*v,yy,end,y+h,end+w*v*.32,y+h*.91,
      x+w*.45,y+h*.56,x+w*.42,y+h*.38,x+w*.68,y+h*.33,x+w,y);
    poly(lit,end,y+h,end+w*v*.32,y+h*.91,x+w*.45,y+h*.56,x+w*.42,y+h*.38,x+w*.68,y+h*.33,x+w,y,x+w*.23,y+h*.21);
  }
  function taper(x,y,w,h,col,lit) {
    tooth(x,y,w,h,col,lit);
    for(let i=0;i<(w>10?17:3);i++) {
      const f = between(-1,1), r = 1-abs(f);
      tooth(x+w*f,y,w*between(.06,.3),h*(r*between(.29,1.03)+between(.04,.48)),col,lit);
    }
  }

  function creepers(x,y,reach) {
    const n = floor(reach*.19);
    for(let j=0;j<n;j++) {
      const xx = x+between(-reach,reach);
      const yy = y+between(.14,1)*reach;
      const curve = between(-9,9);
      const dark = any([p[6],p[5]]);
      line(dark,between(.45,1.7),xx,y,xx+curve,yy-.3*reach,xx+curve*.8,yy);
      for(let m=0;m<7;m++) {
        const r=between(.8,3.4), rise=between(.01,.5)*reach;
        oval(xx+curve*.8,yy-rise,r*.48,r,dark,between(-.85,.85));
      }
      if(rng()>.4) {
        oval(xx+curve*.8,yy,1.1,2.7,ink(p[7],.68));
        aura(xx+curve*.8,yy,7,12,p[7],.38);
      }
    }
  }

  // 胞子傘の薄い襞が発光し、足元を青く照らす。
  function fungus(x,y,s,h,tilt,depth) {
    const near = depth===2, far = !depth;
    const black = inks[depth], blue = inks[max(0,depth-1)];
    const top = near?'#3479a2':far?'#5bd6d4':'#389cb9';
    const sea = near?'#36e1d6':'#7effe2';
    const stem = between(-1,1);
    at(x,y,s);
    c.beginPath();
    c.moveTo(-14,0);
    c.bezierCurveTo(stem*34-3,84,-stem*75-34,h*.76,-stem*40-85,h);
    c.lineTo(-stem*40+71,h);
    c.bezierCurveTo(-stem*75+8,h*.66,stem*34+13,65,18,0);
    c.fillStyle = ramp(0,-10,0,166,sea,blue,black);
    c.fill();
    if(!far) {
      for(let j=0;j<11;j++) {
        const r = between(-12,13);
        c.beginPath();
        c.moveTo(r+4,0);
        c.bezierCurveTo(stem*34+r*.4,84,-stem*75-5+r*1.7,h*.72,-stem*40+r*4,h);
        c.lineWidth = between(.4,2.1);
        c.strokeStyle = ramp(0,0,0,240,ink(p[8],.54),ink(p[7],.03));
        c.stroke();
      }
      aura(0,1,180,107,sea,.25);
    }
    c.rotate(tilt);
    if(!far) {
      for(let i=0;i<(near?21:9);i++) {
        const px = between(-96,96), len = between(19,140)*(1-abs(px)*.004);
        const turn = between(-5,5);
        c.beginPath();
        c.moveTo(px,0);
        c.quadraticCurveTo(px+turn,24,px-turn,len);
        c.lineWidth = between(.3,1.1);
        c.strokeStyle = ramp(0,0,0,len,sea,ink(sea,.1));
        c.stroke();
        if(rng()>.36) {
          oval(px-turn,len,1,1.6,ink(p[8],.62));
          aura(px-turn,len,4,6,p[7],.46);
        }
      }
    }
    const height = between(30,71), bias = between(-14,14);
    const edge = u => sin(u*19)*2+sin(u*47)*.52-3;
    const section = (u,t) => [u*100+bias*t,edge(u)*(1-t)-height*t*(1+sin(u*8)*.03)];
    const dome = (u,t=1) => section(u,t*((1-u*u)**.69));
    const border=[];
    for(let i=-60;i<=60;i++) border.push(...dome(i/60));
    for(let i=60;i>=-60;i--) border.push(i/.6,edge(i/60)-2);
    poly(ramp(0,-height,0,0,top,blue,black),...border);
    if(!far) {
      c.save();
      c.clip();
      for(let i=0;i<(near?73:24);i++) {
        const u = between(-1,1);
        poly(ink(rng()>.42?top:black,between(.04,.21)),bias,-height,...dome(u,0),...dome(u+between(.015,.1),0));
      }
      for(let i=0;i<(near?191:56);i++) {
        const u = between(-1,1), t = between(.01,1.04);
        const [px,py] = dome(u,t), r = between(.28,1.5)*(rng()>.95?2.6:1);
        const a = between(.09,.58)*(t+.26);
        oval(px,py,r*(1-abs(u)*.34),r*.78,ink(rng()>.84?p[8]:sea,a),u*.68);
        if(r>2) aura(px,py,r*3,r*3,sea,.18);
      }
      c.restore();
    }
    line(ink(sea,.61),1.3,...border.slice(0,242));
    const lower=[];
    for(let i=-60;i<=60;i++) {
      const u=i/60;
      lower.push(u*100,edge(u)-Math.sqrt(1-u*u)*5);
    }
    const lip = lower.slice();
    for(let i=60;i>=-60;i--) {
      const u=i/60;
      lower.push(u*100,edge(u)*.4+Math.sqrt(1-u*u)*13);
    }
    poly(ramp(0,-9,0,16,p[8],sea,blue),...lower);
    if(!far) {
      c.save();
      c.clip();
      for(let j=-42;j<=42;j++) {
        const px=j*2.4;
        poly(ink(black,between(.12,.52)),px,-11,px+between(.6,2),-9,px*.48,11);
      }
      c.restore();
    }
    line(p[8],far?1.8:2.4,...lip);
    aura(0,-6,140,21,p[7],.5);
    aura(22,-7,62,8,p[8],.45);
    c.restore();
    if(near) lights.push([x,y,s*150,tilt]);
  }

  // 朱の扇珊瑚と暁の白い木。先端ほど細く、影側には小枝が群生する。
  function grove(x,y,s,angle,depth) {
    const tree = zone===4;
    const dark = inks[depth];
    const wood = tree?['#adddd7','#9fcfd7','#c5e6eb'][depth]:['#c36966','#e54b38','#ca2040'][depth];
    const wisps = tree?'#ffefb4':'#ff8054';
    const ends = [];
    function limb(x,y,d,a,l,w) {
      const tx = x+sin(a)*l, ty = y-cos(a)*l;
      const x2 = x+sin(a-.22)*l*.56, y2 = y-cos(a-.22)*l*.56;
      const f = cos(a)*w, g = sin(a)*w;
      poly(d>1?wood:wisps,x-f,y-g,x2-f*.83,y2-g*.83,tx-f*.5,ty-g*.5,tx+f*.7,ty+g*.7,x2+f*.78,y2+g*.78,x+f,y+g);
      if(d>1) poly(ink(dark,tree?.36:.52),x-f,y-g,x2-f*.83,y2-g*.83,tx-f*.5,ty-g*.5,tx,ty,x2-f*.31,y2-g*.31,x+f*.5,y+g*.5);
      oval(tx,ty,w*.66,w*.66,d>1?wood:wisps);
      if(!d) {
        ends.push([tx,ty]);
        return;
      }
      const dir = rng()<.5?-1:1;
      limb(tx,ty,d-1,a*.83+dir*between(.18,.74),l*between(.53,.86),w*.64);
      limb(tx,ty,d-1,a*.83-dir*between(.12,.68),l*between(.52,.79),w*.62);
      if(d>2&&rng()>.25) limb(x2,y2,d-2,a+dir*between(.69,1.32),l*.57,w*.55);
    }
    at(x,y,s,s,angle);
    limb(0,0,depth===2&&s>.8?6:depth&&s>.5?5:4,0,tree?116:81,tree?27:14);
    if(depth) {
      // 幹の陰から出た根が浮島を抱く。
      const r=tree?26:14;
      for(let i=-5;i<=5;i++) {
        const f=i/5, mid=f*r*1.92, tip=mid*1.46;
        c.beginPath();
        c.moveTo(-r*.19+f*r*.89,-r*1.25);
        c.bezierCurveTo(f*r,-r*.33,mid-r*.51,-14,tip,20+19*sin(i));
        c.bezierCurveTo(mid,-7,f*r+r*.42,-3,r*.07+f*r*.89,-r*1.16);
        c.fillStyle=ramp(0,-r,0,22,ink(wood,.33),wood,ink(wood,.07));
        c.fill();
      }
    }
    if(tree) {
      for(const [xx,yy] of ends) {
        const hue = any(['#feebae','#ffe2a0','#f8ffff','#fabb65']);
        oval(xx,yy,between(7,26),between(3,9),ink(hue,.42),between(-.42,.21));
        for(let j=0;j<(depth===2?7:2);j++) {
          oval(xx+between(-22,22),yy+between(-12,8),between(.6,4.6),between(.4,2.3),ink(hue,between(.27,.9)),between(-.6,.3));
        }
      }
      aura(0,-278,315,162,p[8],.22);
    } else {
      for(const [xx,yy] of ends) {
        oval(xx,yy,2,2.8,ink(p[8],.82));
        if(depth===2) aura(xx,yy,12,16,p[7],.39);
      }
    }
    c.restore();
  }

  // 逆さの湖の氷柱は、鋭い稜線に沿って空の色を映す。
  function ice(x,y,s,a,depth) {
    at(x,y,s,s,a);
    const dark = inks[depth], core = depth===2?'#505abc':'#878beb';
    for(let i=0;i<9;i++) {
      const f = i?between(-1,1):0, h = i?between(50,216):304;
      const w = h*between(.08,.19);
      at(f*68,0,1,1,f*between(.12,.6));
      poly(ramp(0,-h,0,0,p[7],core,dark),-w,0,-w,-h*.84,3,-h,w,-h*.77,w,0);
      poly(ink(p[8],.42),-w,-h*.84,3,-h,5,-h*.72);
      poly(ink(dark,.5),3,-h,w,-h*.77,w,0,5,-h*.72);
      poly(ink(dark,.73),5,-h*.72,w,0,-w*.38,0);
      poly(ink('#bdcaff',.57),5,-h*.72,-w,0,-w,-h*.36);
      line(ink(p[8],.57),1,-w,0,-w,-h*.84,3,-h);
      for(let j=0;j<12;j++) {
        const yy=between(-.63,-.21)*h;
        line(ink(p[7],between(.08,.3)),between(.4,2),-w,yy,w,yy-w*1.5);
      }
      c.restore();
    }
    c.restore();
  }

  function tower(x,y,w,h,d) {
    const black = inks[d], warm = '#ff8544';
    box(x,y,w,h,black);
    const n = floor(w/7);
    box(x,y,w*.25,h,ink('#180f2b',.3));
    box(x+w*.91,y,w*.09,h,ink('#e1502c',.2));
    for(let j=1;j<n;j++) {
      for(let k=8;k<h-4;k+=12) {
        if(rng()>.62) box(x+j*7,y+k,1.6,between(2,6),ink(warm,between(.3,.84)));
      }
    }
    for(let k=0;k<h;k+=48) box(x-3,y+k,w+6,4,black);
    if(rng()>.23) {
      const high = y-w*between(.56,1.5);
      poly(black,x-3,y+1,x+w*.29,y-w*.33,x+w*.5,high,x+w*.68,y-w*.33,x+w+3,y+1);
      line(black,1.8,x+w*.5,high-10,x+w*.5,y);
      line(ink(p[7],.38),1,x+w*.5,high,x+w*.68,y-w*.33,x+w+3,y+1);
    } else {
      box(x+3,y-7,w-6,7,black);
      for(let j=1;j<n;j++) box(x+j*7,y-13,3,7,black);
    }
  }
  function arch(x,y,w,d) {
    const black=inks[d];
    at(x,y,w/380);
    c.beginPath();
    c.moveTo(0,820);
    c.lineTo(0,0);
    c.lineTo(381,0);
    c.lineTo(381,820);
    c.lineTo(332,820);
    c.lineTo(332,240);
    c.bezierCurveTo(332,110,220,96,190,40);
    c.bezierCurveTo(160,96,48,110,48,240);
    c.lineTo(48,820);
    c.fillStyle = black;
    c.fill();
    for(let i=0;i<2;i++) {
      at(i*380,0,i?-1:1,1);
      for(let j=0;j<3;j++) {
        c.beginPath();
        c.moveTo(44-j*9,820);
        c.lineTo(44-j*9,240);
        c.bezierCurveTo(44-j*9,110-j*11,160,92-j*10,190,32-j*10);
        c.strokeStyle = ink(p[7],j?.09:.36);
        c.lineWidth = j?4:2;
        c.stroke();
      }
      for(let j=220;j<800;j+=182) {
        box(0,j,54,19,black);
        box(0,j+3,54,3,ink(p[7],.16));
      }
      for(let j=0;j<6;j++) {
        const xx=58+j*16;
        const len=between(1,23);
        box(xx,-len,10,len+1,black);
      }
      c.restore();
    }
    tower(-36,-95,72,256,d);
    // 石造の水路の古い封印。
    for(const side of [-1,1]) {
      at(0,0,side,1);
      poly(black,0,125,42,152,37,197,0,225,-12,162);
      poly(ink(p[7],.34),0,140,25,175,0,210,19,175);
      poly(ink(p[8],.81),0,148,6,174,0,195);
      c.restore();
    }
    aura(0,173,38,66,p[7],.32);
    for(let j=0;j<7;j++) {
      const tx = between(30,330);
      line(black,2,tx,10,tx+1,between(12,38));
    }
    box(0,8,380,3,ink(p[7],.2));
    c.restore();
  }

  function cascade(x,y,w,h,d) {
    const hot = zone===1||zone===3;
    const tone = zone===3?'#ff500f':p[7];
    const core = hot?p[8]:'#bfffff';
    const a = d===2?.57:.39;
    const trail = (xx,r,style,length) => {
      const bent = between(-6,6);
      poly(style,xx,y,xx+r,y,xx+r+bent,y+length,xx+bent,y+length);
    };
    trail(x,w,ramp(0,y,0,y+h,ink(tone,a),ink(tone,a*.5),ink(tone,0)),h);
    for(let i=0;i<w*.76;i++) {
      const xx = x+between(-.12,1.2)*w;
      const v = rng()>.45?core:tone;
      const len = h*between(.44,1.18);
      trail(xx,between(.4,3),ramp(0,y,0,y+len,ink(v,between(.14,a)),ink(v,0)),len);
    }
    aura(x+w/2,y+h*.37,w*2.3,h*.67,tone,hot?.29:.19);
    aura(x+w/2,y,w*1.9,w*.61,tone,.58);
    for(let j=0;j<105;j++) {
      const f=(j*.7163)%1;
      const jitter=sin(j*13.1)*w*(.5+f*.56);
      oval(x+w*.5+jitter,y+f*h*.89,.4+.4*(j%3),.85+(j%2),ink(core,(1-f)*(hot?.64:.35)));
    }
    if(d) falls.push([x,y,w,h,d]);
  }
  function ledge(x,y,w,h,d,wet=true) {
    const black=inks[d], reflect=ink(p[7],.085);
    taper(x,y,w,h,black,reflect);
    const out = x+w*.33, wide = w*(zone===1?.5:.27);
    for(let j=0;j<w*.66;j++) {
      const xx = x+between(-1,1)*w, r = w*between(.018,.128);
      const yy = y-between(.02,.11)*w;
      box(xx-r,yy,r*2,y-yy+1,black);
      oval(xx,yy,r,r*between(.45,1.13),black);
      oval(xx,yy-r*.52,r,r*.52,ink(p[7],between(.03,.14)));
      if(rng()>.77) {
        const len = between(.18,1.27)*w;
        line(black,between(.45,1.5),xx,yy,xx+between(-1,2),yy+len);
        oval(xx,yy+len,1.6,3,black);
      }
    }
    if(zone===0) {
      for(let j=0;j<5;j++) {
        const xx = x+w*between(-.86,.53), s = w*between(.00076,.0028);
        fungus(xx,y-140*s,s,140,between(-.16,.16),0);
      }
    } else if(zone===2) ice(x,y,w*.003,-.17,d);
    else if(zone===3) {
      for(let j=0;j<13;j++) tower(x+between(-.83,.74)*w,y-w*between(.16,.42),w*between(.06,.21),w*.42,d);
    } else grove(x,y,w*(zone===1?.0055:.0034),-.17,d);
    if(wet) cascade(out,y-3,wide,h*3.12,d);
  }

  function sun(x,y) {
    at(x,y);
    aura(0,0,483,440,'#ffad57',.68);
    aura(0,0,269,258,'#fff4b1',.93);
    for(let r of [98,111,113,142,174,175,221]) {
      c.beginPath();
      c.arc(0,0,r,0,TAU);
      c.lineWidth = 1;
      c.strokeStyle = ink(p[8],between(.25,.61));
      c.stroke();
    }
    for(let j=0;j<96;j++) {
      c.rotate(TAU/96);
      if(j%8===0) {
        poly(ink(p[8],.76),0,120,-3,142,0,178,3,142);
        oval(0,221,2.4,2.4,p[8]);
      } else line(ink(p[8],.51),1,0,109,0,j%2?116:124);
    }
    oval(0,0,78,78,ramp(0,-69,0,79,'#ffffee','#ffe69e'));
    aura(0,0,95,95,'#ffffff',.48);
    c.restore();
  }

  function beams(x,y,w,n,alpha) {
    for(let j=0;j<n;j++) {
      const offset = between(-w,w);
      const xx = x+offset;
      const end = between(210,788);
      const spread = between(2,60);
      const move = (-.47+offset*.0008)*(end-y);
      const a = alpha*between(.1,.88);
      poly(ramp(0,y,0,end,ink(p[8],a*.38),ink(p[8],a),ink(p[8],0)),
        xx,y,xx+spread,y,xx+move+spread*2,end,xx+move,end);
    }
  }

  // 遠くの空は白く霞み、最奥のシルエットはほとんど同じ空色に溶ける。
  function horizon(left,top,w,h) {
    const Y=zone===2?245:214;
    box(left,top,w,h,ramp(0,-70,0,810,p[0],p[1],p[2],p[1],p[0]));
    aura(905,Y,710,495,p[2],.97);
    aura(928,Y+34,336,309,zone===3?'#fea446':p[8],.63);
    aura(38,304,385,447,p[0],.6);
    air(left,top,w,h,1.6,.45,.13);
    for(let j=0;j<430;j++) {
      oval(between(left,left+w),between(0,507),between(.2,1),between(.35,1.1),ink(p[8],between(.08,.47)));
    }
    if(zone===4) sun(920,231);
    for(let layer=0;layer<2;layer++) {
      c.save();
      c.globalAlpha = layer?.71:.38;
      const level = 420+layer*98;
      ridge(left,level,w,660,p[3],116,12);
      for(let x=left;x<left+w;x+=between(50,170)) {
        const width = between(20,79);
        const span = between(115,294)*(abs(x-900)<206?.57:1);
        taper(x,level+100,width,-span,p[3],ink(p[1],.08));
        if(zone===0) fungus(x,level-span*.72,width*.015,392,between(-.19,.22),0);
        if(zone===1||zone===4) grove(x,level+41,span*.0032,.15,0);
        if(zone===2) ice(x,level+57,span*.0039,between(-.3,.22),0);
      }
      if(zone===3) {
        for(let x=left;x<left+w;x+=between(12,36)) {
          const hh=between(66,269);
          tower(x,level+39-hh,between(13,48),hh+100,0);
        }
        for(let x=left;x<left+w;x+=171) arch(x,level-80,171,0);
      }
      c.restore();
      box(left,level-186,w,390,ramp(0,level-186,0,level+212,ink(p[2],0),ink(p[2],.48),ink(p[1],.13)));
    }
    if(zone!==2) {
      at(0,0,1,-1);
      ridge(left,-8,w,140,p[0],109,21);
      c.restore();
      for(let j=0;j<45;j++) {
        const x=between(left,left+w), r=min(1,abs(x-932)/332);
        taper(x,-60,between(13,91),between(120,310)*r,p[0],ink(p[1],.08));
      }
      if(zone!==3) {
        beams(955,-24,288,42,.111);
        beams(936,34,76,19,.088);
      }
    } else {
      box(left,top,w,130-top,ramp(0,0,0,130,p[0],p[2]));
      for(let x=left;x<left+w;x+=between(90,253)) {
        ice(x,35,between(.28,.68),PI+between(-.4,.4),0);
        cascade(x,92,between(7,45),between(112,348),0);
      }
      box(left,77,w,64,ramp(0,77,0,141,ink(p[2],0),ink(p[2],.8),ink(p[2],0)));
      beams(970,85,539,60,.059);
      for(let i=0;i<470;i++) {
        box(between(left,left+w),between(37,122),between(5,122),between(.3,2),ink(p[8],between(.08,.46)));
      }
    }
    aura(885,326,461,387,p[2],.28);
    box(left,356,w,650,ramp(0,356,0,909,ink(p[1],0),ink(p[1],.58),p[0]));
    air(left,top,w,h,.71,1.47,.09);
  }

  function middle(left,top,w,h) {
    if(zone===3) {
      for(let x=68;x<left+w+400;x+=382) arch(x,207,382,1);
      for(let x=left;x<left+w;x+=between(17,42)) {
        const hh=between(59,246);
        tower(x,651-hh,between(17,63),hh+100,1);
      }
    } else {
      for(let x=left;x<left+w;x+=between(82,235)) {
        const s = between(.3,1.18);
        if(zone===0) fungus(x,670-s*250,s,580,between(-.21,.21),1);
        if(zone===1||zone===4) grove(x,710,s*(zone===1?1:.78),between(-.37,.32),1);
        if(zone===2) ice(x,684,s*1.21,between(-.32,.32),1);
      }
    }
    ridge(left,654,w,480,p[4],138,13);
    if(zone===0) {
      fungus(121,292,2.24,304,-.14,1);
      fungus(1269,297,1.51,414,.08,1);
      fungus(1711,324,1.83,408,.12,1);
    }
    if(zone!==3) {
      const high = zone===2?117:0;
      ledge(570,257+high,78,78,1);
      if(zone!==4) {
        ledge(738,341+high,24,43,1,false);
        ledge(1028,408+high,43,61,1,false);
        ledge(1298,197+high,126,155,1);
        ledge(1639,284+high,99,191,1);
      }
      ledge(1980,251+high,83,107,1);
    } else {
      cascade(161,204,32,430,1);
      cascade(547,204,21,345,1);
      cascade(1117,204,32,415,1);
      cascade(1621,204,47,467,1);
    }
    if(zone!==2) {
      for(let x=left;x<left+w;x+=between(195,443)) {
        if(abs(x-902)>287) {
          taper(x,-61,between(94,167),between(117,208),p[5],ink(p[1],.08));
          creepers(x,top,between(93,183));
        }
      }
    }
    for(let j=0;j<28;j++) {
      const x=between(left,left+w), y=between(126,446);
      taper(x,y,between(1,6),between(3,10),ink(p[4],.41),ink(p[1],.12));
    }
    if(zone===0||zone===1||zone===4) beams(939,31,154,14,.069);
    box(left,125,w,693,ramp(0,125,0,818,ink(p[2],0),ink(p[2],.23),ink(p[1],.57),ink(p[0],.68)));
    aura(816,480,537,183,p[2],.37);
    aura(1616,487,575,220,p[2],.31);
  }

  function canopy(left,top,w,h) {
    if(zone===0) {
      for(const [x,y,s,a] of [
        [26,385,2.24,.12],[293,637,1.28,-.11],[134,533,1.61,-.08],
        [1084,670,1.47,-.14],[1264,533,2.59,-.17],[1577,739,1.55,.13],
        [1866,472,2.08,.09],[2027,712,1.4,-.17],[2467,578,1.72,-.06],
        [2676,670,1.1,.08],[2791,343,2.32,.12],[3020,571,1.92,-.16],[3304,645,2.3,-.16]
      ]) fungus(x,y,s,419,a,2);
      ledge(64,702,207,168,2);
      ledge(1547,293,87,146,2);
      ledge(2356,364,123,183,2);
      for(const x of [44,513,1305,2179,3047]) creepers(x,top,between(213,292));
    }
    if(zone===3) {
      for(let x=left;x<left+w;x+=597) arch(x,509,597,2);
      for(const x of [0,1074,1782,2505,3065]) {
        tower(x,263,90,840,2);
        cascade(x+89,505,61,490,2);
      }
    }
    if(zone===2||zone===1||zone===4) {
      for(const [x,y,s,a] of [
        [0,741,1.52,.2],[292,788,.93,-.1],[738,836,.68,.13],
        [1298,741,1.41,-.11],[1623,823,1.07,.25],[1946,781,1.2,-.2],
        [2255,721,.72,-.43],[2789,820,1.56,.1],[3174,808,.99,.37]
      ]) {
        if(zone===2) ice(x,y,s*1.18,a,2);
        else grove(x,y,s*(zone===1?1.56:.84),a,2);
        ledge(x,y-5,s*134,309,2);
      }
      if(zone===2) {
        for(const x of [96,1149,1690,2341,2811,3175]) ice(x,-8,between(.68,1.18),PI+between(-.32,.31),2);
      }
    }
    // 下方へ潜ると、次の森や尖塔の頂きが手前に現れる。
    for(let x=left;x<left+w;x+=between(69,163)) {
      const s = between(.37,1.21), y = between(864,1068);
      if(zone===0) fungus(x,y-71*s,s,372,between(-.26,.26),2);
      if(zone===1||zone===4) grove(x,y+133,s*.65,between(-.22,.27),2);
      if(zone===2) ice(x,y+67,s,between(-.37,.31),2);
      if(zone===3) tower(x,y-126*s,67*s,570,2);
    }
    ridge(left,976,w,452,p[6],149,18);
    box(left,566,w,734,ramp(0,566,0,1134,ink(p[1],0),ink(p[1],.25),ink(p[0],.64)));
  }

  function layer(draw,k,v) {
    const w = 1280+7700*k, h = 720+3250*v;
    const canvas = surface(w,h);
    c = canvas.getContext('2d');
    c.translate(400*k,400*v);
    draw(-400*k,-400*v,w,h);
    return {canvas,k,v};
  }

  function landscape(biome) {
    zone = biome;
    seed = 81049+zone;
    p = colors[zone];
    inks = [p[3],p[4],p[5]];
    falls = [];
    lights = [];
    dust = makeMist();
    layers = [layer(horizon,.039,.025),layer(middle,.123,.061),layer(canopy,.267,.109)];
    shade = surface(1280,720);
    c = shade.getContext('2d');
    const vignette = brush(c.createRadialGradient(708,348,103,708,348,802),['#04082300','#0308222e','#040527bc']);
    box(0,0,1280,720,vignette);
    air(0,0,1280,720,1,.72,.041);
    star = surface(128,128);
    c = star.getContext('2d');
    aura(64,64,64,64,p[7],.44);
  }

  // 珊瑚の谷に残った小さな魚群。遠くの光を横切るときだけ輪郭が見える。
  function shoal(camX,camY,t,intensity) {
    const x = 1560-((t*49+camX*.17+412)%1910);
    const y = 267-camY*.032+sin(t*.47)*44;
    c.save();
    c.fillStyle = p[5];
    for(let j=0;j<32;j++) {
      const f = j*.618%1, k = t*1.5+j*1.2;
      const v = x+f*255+sin(k)*6;
      const u = y+sin(t*.37-f*2+j)*63*(.15+f)+sin(k)*6;
      const r = .27+.65*(j*.802%1);
      const tail = 6+sin(k*6)*3;
      c.globalAlpha = (.22+intensity*.19)*r;
      c.beginPath();
      c.moveTo(v-r*16,u);
      c.quadraticCurveTo(v-r*3,u-r*9,v+r*7,u);
      c.lineTo(v+r*16,u-tail*r);
      c.lineTo(v+r*16,u+tail*r);
      c.lineTo(v+r*7,u);
      c.quadraticCurveTo(v-r*3,u+r*8,v-r*16,u);
      c.fill();
    }
    c.restore();
  }

  function draw(ctx,biome,x,y,time,light=0) {
    if(zone!==biome) landscape(biome);
    const cx = limit(x+400,7700), cy = limit(y+400,3250), power = limit(light,1);
    c = ctx;
    c.save();
    for(let i=0;i<3;i++) {
      const {canvas,k,v} = layers[i];
      c.drawImage(canvas,cx*k,cy*v,1280,720,0,0,1280,720);
      if(i===0) {
        if(zone===1) shoal(cx-400,cy-400,time,power);
        continue;
      }
      c.save();
      c.translate((400-cx)*k,(400-cy)*v);
      c.fillStyle = ink(p[8],.16+.21*power);
      for(const [xx,yy,w,h,d] of falls) {
        if(i!==d||xx<cx*k-w-110||xx>cx*k+1279) continue;
        for(let j=0;j<13;j++) {
          const f = (time*(.22+.067*(j%4))+j*.617)%1;
          c.globalAlpha = 1-f;
          c.fillRect(xx+w*(j*.733%1),yy+f*h,.8+(j%2),f*33+1);
        }
      }
      if(i===2) {
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'lighter';
        for(const [xx,yy,r,turn] of lights) {
          if(xx<cx*k-r-110||xx>cx*k+r+1280) continue;
          c.globalAlpha = (.19+power*.67)*(.87+.13*sin(time*1.6+xx));
          c.drawImage(star,xx-r,yy-r*.38,r*2,r*.76);
          const pulse=sin(time*.64+xx)*.56;
          c.drawImage(star,xx+r*(pulse-.21),yy+r*(turn*pulse-.11),r*.42,r*.18);
        }
      }
      c.restore();
    }
    // 昼と夜で重ねる色を変える。新しい傘や滝の光も同じ強さで目を覚ます。
    c.globalAlpha = .365*(1-power)+.022;
    box(0,0,1280,720,p[9]);
    c.globalAlpha = 1;
    if(power>.01) {
      aura(899-x*.039,107-y*.025,518,499,p[8],power*.245);
    }
    for(let j=0;j<75;j++) {
      const f = j*.527%1;
      const px = ((j*821+sin(j*3+time*.24)*18-x*(.09+f*.28))%1310+1310)%1310-15;
      const speed = zone===3?1.8:zone===4?-1:1;
      const py = ((j*59-time*(5+f*14)*speed-y*(.09+f*.28))%760+760)%760-20;
      c.globalAlpha = (.29+.67*power)*(.67+.33*sin(time*1.7+j))*f;
      if(j%3===0) c.drawImage(star,px-13,py-13,26,26);
      if(zone===4) oval(px,py,1+f*4,.27+abs(sin(time*1.7+j))*f*1.6,p[8],sin(time+j));
      else if(zone===3) oval(px,py,f,1.2+f*2.7,p[7],sin(time+j)*.5);
      else oval(px,py,.44+f,.41+f,p[8]);
    }
    c.globalAlpha = 1;
    c.drawImage(shade,0,0);
    c.restore();
  }

  window.HollowSky = {draw};
})();
