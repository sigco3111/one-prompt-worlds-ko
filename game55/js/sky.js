// 水平線より上の遠景。静かな層は海域ごとに一度だけ描き、動く光を重ねる。
window.Sky = (() => {
  'use strict';
  const cache = new Map();
  const round = Math.round, floor = Math.floor, sin = Math.sin, cos = Math.cos;
  const W = 480;
  const paints = [
    // 空の天頂から水平線まで、月光、雲の縁と影、島の遠景から近景まで
    ['#101339','#1c2660','#34347c','#865195','#f2778e','#ffbd85',
      '#ff976e','#ffcf86','#ff8788','#ac5386','#de6d80','#8f4b80','#4c3874','#272457','#121735'],
    ['#062248','#074977','#1d8caa','#6ccbc2','#ffbd86','#ffe6ab',
      '#ffdc8c','#fff6b4','#fcaf74','#cf7472','#ad877d','#59728a','#285a72','#143f57','#0a233e'],
    ['#101336','#16295c','#27437e','#356fb3','#5dbbda','#a0edf4',
      '#44d9ff','#c9fff7','#5ebdcd','#326697','#609ec1','#3265a2','#273d7e','#212e5d','#0f1e44'],
    ['#100c28','#251038','#51245a','#a73662','#e85370','#fb87af',
      '#ff434c','#ff9d92','#df4667','#902555','#c13c60','#75234e','#481949','#30153e','#150c29'],
    ['#100d36','#2b1f70','#6441a1','#b156ad','#f384ba','#f7c8ee',
      '#ff8ec7','#ffefa9','#f896b6','#984295','#b66bac','#7f4dac','#503287','#342265','#1a1242']
  ];
  function glow(c,x,y,r,col,alpha) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col+'ff');
    g.addColorStop(.27,col+'7f');
    g.addColorStop(.62,col+'28');
    g.addColorStop(1,col+'00');
    c.globalAlpha = alpha;
    c.fillStyle = g;
    c.fillRect(round(x-r),round(y-r),r*2,r*2);
    c.globalAlpha = 1;
  }
  function dot(c,x,y,color,w=1,h=1) {
    c.fillStyle = color;
    c.fillRect(round(x),round(y),round(w),round(h));
  }
  function sparkle(c,x,y,n,col) {
    dot(c,x-n,y,col,2*n+1,1);
    dot(c,x,y-n,col,1,2*n+1);
  }
  function generate(zone,title) {
    const h = title ? 158 : 55, s = title ? 1 : .46;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = h;
    const c = canvas.getContext('2d',{willReadFrequently:true});
    const P = paints[zone];
    const stars = [], lights = [], falls = [];
    let state = 1091+zone;
    function rand() {
      state = (Math.imul(1664525,state)+1013904223) >>> 0;
      return state / 4294967296;
    }
    const ri = n => floor(n*rand());
    const jitter = n => ri(n*2+1)-n;
    const p = (x,y,col,w=1,h=1) => dot(c,x,y,col,w,h);
    const glowAt = (x,y,r,col,a) => glow(c,x,y,r,col,a);
    function line(x,y,u,v,col) {
      const n = Math.max(Math.abs(u-x),Math.abs(v-y),1);
      for (let i=0;i<=n;i++) p(x+(u-x)*i/n,y+(v-y)*i/n,col);
    }
    function disc(x,y,r,col) {
      for (let j=-r;j<=r;j++) {
        const a = floor(Math.sqrt((r+.18)**2-j*j));
        p(x-a,y+j,col,a*2+1);
      }
    }
    function lamp(x,y,r,col='#ff992c') {
      glowAt(x,y,r,col,.84);
      p(x,y,'#fff6a4');
      lights.push([x,y,r,col,rand()*7]);
    }

    // 空の勾配と微かな星雲
    const sky = c.createLinearGradient(0,0,0,h);
    const stops = title ? [0,.25,.53,.72,.90,1] : [0,.20,.42,.63,.85,1];
    stops.forEach((y,i) => sky.addColorStop(y,P[i]));
    c.fillStyle = sky;
    c.fillRect(0,0,W,h);
    if (title) {
      glowAt(117,44,215,'#030e33',.76);
      glowAt(331,126,135,P[6],.63);
      if (zone===1 || zone===4) glowAt(123,42,188,'#061136',.55);
    }
    for (let i=0;i<(title?490:210);i++) {
      const x=ri(W), y=round(h*(.44-.003*(x-304)+jitter(24)*.008));
      if (title && x<258) continue;
      glowAt(x,y,round((6+ri(18))*s),i%4?'#756cfa':'#ff79be',.09);
    }
    if (zone === 2) {
      // 互い違いのカーテン状の極光
      for (let k=0;k<2;k++) {
        for (let x=0;x<W;x++) {
          const y = h*(.3+.25*k+.14*sin(x*.037+k*3)+.10*cos(x*.019));
          const g = c.createLinearGradient(0,y-h*.68,0,y+4);
          g.addColorStop(0,'#0affe300');
          g.addColorStop(.62,k?'#31f8cf45':'#3bdade42');
          g.addColorStop(.92,k?'#63ffb479':'#18ffef63');
          g.addColorStop(1,'#66bcee00');
          c.globalAlpha = (.4+rand()*.22+.36*cos(x*.09+k)**2) * (title && x<240?.33:1);
          p(x,y-h*.68,g,1,h*.68+5);
        }
      }
      c.globalAlpha = 1;
    }
    const mx=title?354:348, my=title?76:25, r=title?34:15;
    for (let i=0;i<(title?360:118)*(zone===4?2:1);i++) {
      const x=ri(W),y=ri(h*.81);
      if ((x-mx)**2+(y-my)**2<(r+2)**2) continue;
      const quiet=title && x<270 && y>18 && y<100;
      const z = rand();
      const color = ['#ffe6a2','#d6e9ff','#f9abbb','#89baff','#fff9e2'][ri(5)];
      const size = !quiet && z>.925 ? (title&&z>.985?2:1) : 0;
      if (size) glowAt(x,y,4+size*2,color,.42);
      c.globalAlpha = quiet ? .32 : size ? .85 : rand()*.66+.18;
      sparkle(c,x,y,size,color);
      c.globalAlpha = 1;
      if (!quiet && z>.82) stars.push([x,y,size,color,rand()*9]);
    }

    const starLayer = new Uint32Array(c.getImageData(0,0,W,h).data.buffer);
    // 月。大きな凹凸は明度差を抑えた斑で、縁は階段状の光で描く
    function moon() {
      glowAt(mx,my,r*4,P[6],.57);
      glowAt(mx,my,r*2.35,P[7],.78);
      for (let k=4;k>0;k--) {
        c.globalAlpha = .13/k;
        disc(mx,my,round(r*(1+k*.14)),'#fff1ad');
      }
      c.globalAlpha = 1;
      const pale = zone === 2;
      const rim = pale?'#edffff':'#fff9ca';
      disc(mx,my,r+1,zone===3?'#ff524c':P[7]);
      disc(mx,my,r,rim);
      for (let y=-r+1;y<r;y++) {
        for (let x=-r+1;x<r;x++) {
          if (x*x+y*y>(r-.8)**2) continue;
          const a=x/r,b=y/r;
          const f = b*.6 - a*.25 + .53*(a*a+b*b) + rand()*.06;
          let color;
          if (zone===4) {
            const belt = b-.18*a*a+.3*a;
            color = ['#f498c6','#ffc0bc','#fff2c4','#ffe4b2','#ffc0bc','#ffabc1','#eb86ae','#f8a098','#e886ac','#ac64a7'][Math.max(0,Math.min(9,floor(belt*5+4.7+sin(belt*22)*.35)))];
          } else if (zone===3) {
            color = f>.8?'#ff4962':f>.3?'#ff714a':'#ffb969';
          } else {
            const marks = sin(13*a+4*b)+.68*sin(20*b-3*a)+cos(9*a-12*b)+.4*sin(30*a+19*b);
            const lum = f + (marks>1.5 && f>.12?.5:0);
            const tones = pale?['#f6fff7','#dcfffc','#befaf9','#a8eaff']:['#fffbd5','#fff5b8','#ffe79d','#ffd78c'];
            color = tones[lum<.28?0:lum<.72?1:lum<.93?2:3];
          }
          p(mx+x,my+y,color);
        }
      }
      if (zone===3) {
        disc(mx+round(3*s),my-round(3*s),r-1,'#431738');
        disc(mx+round(4*s),my-round(4*s),r-3,'#321333');
      }
      if (zone===4) {
        for (let d=0;d<4;d++) {
          const R = round(r*[1.45,1.59,1.66,1.79][d]);
          for (let x=-R;x<=R;x++) {
            const y=-.31*x, z=Math.sqrt(R*R-x*x)*.19;
            const color=['#ffcbbb','#ffeda7','#faffff','#ffbcdb'][d];
            if (x*x+(y-z)**2>r*r) p(mx+x,my+y-z,color);
            p(mx+x,my+y+z,color,1,d===1&&title?3:1);
          }
        }
        for (const [x,y,a] of [[-68,3,10],[59,-33,5],[-47,39,3]]) {
          disc(mx+round(x*s),my+round(y*s),round(a*s),'#fff1ce');
          disc(mx+round((x-2)*s),my+round((y+1)*s),round(a*s)-1,'#b682cf');
        }
      }
    }
    moon();

    // 雲底を揃え、上に積み重なる塊に水平線側からの照り返しを加える
    function cloud(x,y,width,height,side) {
      const n = 6+ri(6), peaks = [];
      for (let i=0;i<n;i++) {
        const f = (i+rand())/n;
        const widthScale = .065+rand()*.15;
        peaks.push([f,widthScale,(.28+rand()*.73)*sin(f*Math.PI)**.6]);
      }
      let rough=0;
      const bright = zone===0 && y<h*.67 ? '#f38ca5' : P[7];
      for (let j=0;j<width;j++) {
        const u = j/width;
        let q = 0;
        for (const [v,r,a] of peaks) {
          const d=(u-v)/r;
          if (d*d<1) q=Math.max(q,a*Math.sqrt(1-d*d));
        }
        if (rand()<.43) rough=jitter(1);
        const m = Math.max(1,round(q*height)+rough);
        const px = x+j;
        if (m===1 && rand()<.46) continue;
        const py = y-m;
        p(px,py,bright,1,m);
        if (m>1) p(px,py+1,P[8],1,m-1);
        if (m>3) {
          const shadow = Math.min(m-1,round(m*(.18-.16*sin(j*.24)+.07*sin(j*.67)))+1);
          p(px,py+shadow,P[9],1,m-shadow);
        }
        if (side && m>6 && rand()<.67) p(px,y-1,P[8]);
      }
      for (let k=0;k<7;k++) p(x+ri(width)-width*.1,y+ri(4),k%3?P[8]:bright,ri(width*.3)+1);
    }
    if (zone!==2 && zone!==4) {
      const factor=zone===1?1.5:zone===3?.65:1;
      cloud(-15,h*(title?.83:.69),title?143:93,(title?27:14)*factor,true);
      cloud(387,h*.66,110,(title?48:21)*factor,true);
      cloud(241,h*.81,63,(title?10:6)*factor,false);
      cloud(126,h*.88,74,(title?12:5)*factor,false);
    }
    for (let i=0;i<(title?34:16);i++) {
      const x=ri(490)-20, y=h*(.62+.32*rand());
      c.globalAlpha=.26+rand()*.49;
      p(x,y,i%3?P[8]:P[7],ri(39)+3);
    }
    if (zone!==4) {
      for (const [a,b,w] of [[-71,16,56],[-47,18,24],[16,8,42],[24,6,21],[-12,26,52],[11,28,62]]) {
        c.globalAlpha=.85;
        p(mx+a*s,my+b*s,P[7],w*s);
        if (title) p(mx+(a+4)*s,my+b*s+1,P[8],(w-11)*s);
      }
    }
    c.globalAlpha=1;

    // 稜線と岩壁。座標は左端または右端からの距離と海面からの高さ
    function ridge(nodes,front,mirror=false,noise=1) {
      const colors=[P[10],P[11],P[12],P[13],P[14]];
      const color=colors[front];
      const edge=front<2?P[8]:colors[front-1];
      let rough=0;
      for (let k=1;k<nodes.length;k++) {
        const [a,b]=nodes[k-1], [d,e]=nodes[k];
        for (let i=a;i<d;i++) {
          const x=mirror?W-1-i:i;
          const t = (i-a)/(d-a);
          const path=b+(e-b)*t;
          if (rand()<.54) rough=rough*.53+jitter(noise);
          const height=round((path+rough)*s);
          if (height<=0) continue;
          const y=h-height;
          p(x,y,color,1,height);
          if (front>1 && e<b && rand()<.74) p(x,y,edge,1,Math.min(height,ri(3)+1));
          if (zone===2 && front<4 && path>6) {
            const snow = [P[7],'#a9e6f6','#6999d5','#5c6ebe'][front];
            const size = e<b ? .46 : .17;
            const depth = Math.max(1,round(height*(size+.09*cos(x*.44)+rand()*.09)));
            p(x,y,snow,1,depth);
            if (e<b && height>9) p(x,y,'#e8ffff',1,1+ri(2));
          }
          if (front>1 && height>6) {
            for (let row=1;row<height;row+=2+ri(4)) {
              if (sin(i*.47+row*.17)+rand()<1.32) continue;
              p(x,y+row,edge,ri(3)+1);
            }
          }
        }
      }
    }
    if (zone===2) {
      ridge([[0,60],[40,34],[82,51],[110,24],[148,40],[180,13],[202,24],[228,0],[270,6],[310,24],[338,6],[393,33],[417,70],[480,8]],0);
      ridge([[0,60],[33,title?60:83],[66,34],[89,53],[126,11],[155,29],[185,0]],1);
      ridge([[0,21],[37,52],[53,26],[83,45],[119,8],[148,0]],1,true);
      ridge([[0,38],[14,64],[23,51],[29,56],[61,9],[76,17],[106,0]],2);
      ridge([[0,38],[30,69],[40,43],[51,49],[90,2],[110,0]],2,true);
    } else if (zone===3) {
      for (const side of [false,true]) {
        ridge([[0,37],[90,41],[122,12],[178,22],[208,5],[232,0]],0,side,2);
        ridge([[0,48],[47,32],[85,63],[105,22],[142,1],[165,36],[173,11],[195,0]],1,side,2);
      }
    } else {
      ridge([[0,18],[18,28],[55,19],[84,28],[117,14],[148,22],[175,8],[199,16],[219,12],[249,1],[268,7],[291,0],[323,0],[365,9],[394,7],[439,20],[480,20]],0);
      ridge([[0,36],[35,26],[59,29],[117,9],[135,11],[164,2],[181,9],[219,0]],1);
      ridge([[0,39],[42,21],[71,25],[95,9],[124,6],[151,1],[160,0]],1,true);
    }

    // 岬の集落
    function house(x,y,n,tile=P[11]) {
      const w=round(n*s), m=Math.max(3,round(.7*w));
      const left=round(x-w/2), top=y-m;
      p(left,top,P[14],w,m);
      p(left,top,P[12],round(.38*w),m);
      for (let i=0;i<m*.61;i++) {
        p(left-1+i,top-i,P[14],w+2-i*2);
        p(left-1+i,top-i,tile,2);
        if (title && m>8) p(left+i,top-i,P[12],2);
      }
      if (w>8) p(left+w-3,top-5,P[14],2,5);
      for (let i=1;i<w-1;i+=3) {
        if (rand()<.70) p(left+i,top+2,rand()<.65?'#ffab5d':'#ffee95',1,Math.max(1,round(2*s)));
      }
      lamp(left+1,top+2,round(6*s));
    }
    function port() {
      ridge([[0,46],[32,34],[47,38],[79,19],[88,21],[119,7],[157,0]],2);
      ridge([[0,42],[30,26],[46,32],[63,16],[105,9],[119,0]],3,false,2);
      ridge([[0,24],[16,26],[40,13],[56,16],[84,5],[100,0]],4);
      const leftX=title?1:.84;
      for (const [x,y,w] of [[32,20,15],[65,13,10],[10,10,24],[44,8,11],[56,6,15],[75,5,12],[94,2,15],[107,1,9]]) {
        house(round(x*leftX),h-round(y*s),w,x%3===0?'#ff8b6d':P[11]);
      }
      if (title) {
        // 電線と、漁具を干す桟橋の灯り
        p(22,h-34,P[14],1,34);
        p(18,h-32,P[14],9);
        p(71,h-22,P[14],1,22);
        p(68,h-20,P[14],7);
        for (let j=-22;j<=49;j++) {
          const f=j/49;
          p(22+j,h-32+12*f+6*sin(Math.PI*f),P[14]+'c0');
        }
        p(3,h-8,P[14],66,8);
        p(52,h-4,P[13],28);
        p(29,h-8,P[12],20);
        for (let j=3;j<69;j+=9) {
          p(j,h-10,P[14],2,9);
          lamp(j,h-10,4);
        }
      }
      for (let j=0;j<37;j++) {
        const x=ri(155), y=ri((159-x)*.079*s)+1;
        p(x,h-y,j%2?'#ffb151':'#fff199',1+ri(2));
      }
      // 堤防と杭
      p(90,h-2,P[14],54,2);
      for (let i=0;i<6;i++) p(110+i*6,h-4,P[14],1,4);
      lamp(141,h-4,5);
      // 右の崖と灯台
      const X=title?426:419, Y=h-round(43*s);
      ridge([[0,55],[20,59],[40,46],[57,41],[75,38],[87,21],[107,7],[129,0]],2,true,2);
      ridge([[0,49],[23,54],[40,44],[63,44],[74,39],[83,33],[90,15],[112,0]],3,true,1);
      ridge([[0,45],[31,34],[57,33],[76,21],[89,6],[104,1],[118,0]],4,true,2);
      house(X+17,Y+3,14);
      house(X+33,Y-2,12);
      for (let i=0;i<19;i++) {
        const x=455+ri(28), y=Y-ri(12);
        disc(x,y,ri(4)+1,P[14]);
      }
      const u=round(44*s), L=Y-u;
      for (let i=0;i<u;i++) {
        const w=round((4+4*i/u)*s);
        const red=i/u>.24&&i/u<.47||i/u>.7&&i/u<.92;
        p(X-w,L+i,P[14],w*2+1);
        p(X-w,L+i,red?'#ab384b':'#937998',w+round(2*s));
        p(X-w,L+i,red?'#fc6151':'#ffd88d',w);
        p(X-w,L+i,red?'#ff8f65':'#fff4bb');
      }
      for (const v of [8,23,38]) p(X-1,L+v*s,P[14],Math.max(1,round(2*s)),round(4*s));
      const lx=X, ly=L-round(6*s);
      for (let j=5;j<63*s;j++) {
        const w=1+round(j*.12);
        c.globalAlpha=.22*(1-j/(63*s));
        p(lx-j,ly-w,'#ffda81',1,2*w);
      }
      c.globalAlpha=1;
      function ledge(x,y,w,h,col) {
        p(X+round(x*s),L+round(y*s),col,Math.max(1,round(w*s)),Math.max(1,round(h*s)));
      }
      ledge(-7,0,15,3,P[14]);
      ledge(-5,-11,11,11,P[14]);
      ledge(-4,-9,9,8,'#ff982c');
      ledge(-3,-8,5,6,'#fffbb1');
      ledge(-6,-12,13,2,P[14]);
      for (let j=0;j<5;j++) ledge(-5+j,-12-j,11-j*2,1,P[14]);
      ledge(0,-21,1,5,P[14]);
      if (title) {
        ledge(-9,-4,19,1,P[14]);
        ledge(-9,0,19,1,P[14]);
        for (let i=-9;i<=9;i+=3) ledge(i,-4,1,4,P[14]);
        ledge(-1,-20,3,1,P[14]);
        for (let j=0;j<5;j++) p(X-5+j,L-12-j,'#fa745b',2);
        lamp(X,L-21,3,'#ff5360');
        p(X-15,Y-1,P[14],30,2);
        for (let j=0;j<11;j++) {
          const x=X-14-j, y=Y+2+round(j*.67);
          p(x,y,'#c67885',2);
          if (j%5===0) p(x,y-3,P[14],1,4);
        }
        line(X-15,Y-2,X-25,Y+5,P[14]);
        lamp(X-14,Y-3,5);
      }
      lamp(lx,ly,round(21*s),'#ffad48');
      lamp(lx,ly,round(8*s),'#fffa92');
      for (let i=0;i<11;i++) {
        const x=X+ri(55), y=h-2-ri(8);
        p(x,y,'#ffa869');
      }
      // 岩の縁と小さな波
      for (let i=0;i<16;i++) {
        const x=ri(67), y=2+ri(6);
        p(W-1-x,h-y,P[13],ri(4)+1);
      }
    }
    function palms() {
      for (const mirror of [true,false]) {
        const coast=mirror?84:111;
        ridge([[0,35],[21,39],[52,28],[coast-20,16],[coast,0]],2,mirror,2);
        ridge([[0,20],[25,26],[coast-20,8],[coast+10,0]],3,mirror,2);
        ridge([[0,14],[25,6],[coast,0]],4,mirror,1);
        for (let j=0;j<95;j++) {
          const x=ri(coast-4), y=h-round((1-x/coast)*(10+ri(10))*s);
          disc(mirror?W-x:x,y,round(s*(2+ri(6))),P[14]);
        }
      }
      for (const [x,y,a,d] of [[6,8,title?44:67,1],[49,4,39,1],[62,4,30,-1],[118,0,23,-1],[462,11,68,-1],[477,11,45,1],[397,2,43,1],[408,1,28,1]]) {
        const height = round(a*s);
        let X,Y;
        for (let i=0;i<=height;i++) {
          const u=i/height;
          X=x+d*round((1-(1-u)**2)*height*.23);
          Y=h-i-round(y*s);
          p(X,Y,P[14],1+round(height*.04*(1-u)));
        }
        for (let i=0;i<8;i++) {
          const dx=(i<4?-1:1)*(.43-.077*(i%4))*height;
          const dy=height*(.08+.18*(i%4)+rand()*.12);
          for (let k=0;k<Math.abs(dx)+5;k++) {
            const f=k/(Math.abs(dx)+5);
            const py=Y-dy*f+.37*height*f*f;
            const len=1+round((.048+rand()*.066)*height*sin(f*Math.PI));
            p(X+dx*f,py,P[14],1,len);
          }
        }
      }
    }
    function basalt() {
      for (const [x,width,height] of [[0,43,70],[43,27,43],[68,20,52],[88,30,17],[115,15,28],[138,9,9],[345,12,18],[361,23,12],[380,26,42],[406,30,62],[429,40,28],[458,33,75]]) {
        const y=h-round(height*s);
        for (let i=0;i<width;i++) {
          const b=round(y+Math.abs(i-width*.57)*.7+rand()*2);
          const q=sin(i*.35+1);
          p(x+i,b,q<.1?P[14]:P[13],1,h-b);
          if (q>.9) p(x+i,b,P[12],1,h-b);
        }
        if (height>25) {
          const u=x+floor(.57*width);
          for (let j=y+3;j<h;j++) {
            const k=u+round(sin(j*.23+x)*2+sin(j*.13-x)*2)+ri(2);
            p(k,j,P[6],ri(2)+1);
            if (rand()<.11) lamp(k,j,6,'#ff3466');
            if (rand()<.16) line(k,j,k+jitter(5),j+ri(4),P[9]);
            if (j%5===0) glowAt(k,j,8,'#ff3964',.31);
          }
          glowAt(u,y,11,'#ff4076',.53);
        }
      }
    }
    function heavens() {
      ridge([[0,40],[37,14],[55,19],[71,12],[92,0]],3);
      ridge([[0,38],[23,23],[48,28],[81,8],[104,0]],3,true);
      ridge([[0,31],[27,9],[70,0]],4,false,2);
      ridge([[0,17],[47,12],[71,0]],4,true,2);
      for (const [x,z,w] of [[25,45,37],[81,28,18],[139,21,23],[387,32,12],[432,48,33],[472,69,43]]) {
        const y=h-round(z*s);
        for (let i=-w;i<=w;i++) {
          const depth=round((1-Math.abs(i)/w)*w*s*(.35+rand()*.34));
          p(x+i,y,P[13],1,depth);
          p(x+i,y,P[7],1,1+ri(2));
        }
        const roof=y-round(w*.52*s);
        for (const k of [-.6,-.3,.3,.6]) {
          const i=round(x+w*k);
          const a=y-roof;
          p(i,y-a,P[12],round(w*.11),a);
          p(i-1,y-a,P[12],round(w*.11)+2,2);
          p(i,y-a+1,P[8],1,a-1);
        }
        p(x-round(w*.68),roof,P[13],round(w*1.38),2);
        for (let i=-round(w*.7);i<=w*.7;i++) {
          const rise=round((w*.7-Math.abs(i))*.47*s);
          p(x+i,roof-rise,P[13],1,rise);
          p(x+i,roof-rise,P[8]);
        }
        for (let j=0;j<3;j++) {
          const u=x+jitter(3);
          p(u,y,'#86d3f899',1,h-y);
          falls.push([u,y]);
        }
        glowAt(x,y,10,'#42faff',.7);
        lamp(x,y-round(w*s),round(10*s),'#fff7d8');
      }
    }
    if (zone===0) port();
    if (zone===1) palms();
    if (zone===2) {
      ridge([[0,33],[28,13],[48,12],[88,0]],3);
      ridge([[0,12],[18,23],[52,15],[74,4],[104,0]],3,true);
      ridge([[0,21],[13,11],[34,10],[54,0]],4);
      ridge([[0,10],[18,6],[39,9],[58,0]],4,true);
    }
    if (zone===3) basalt();
    if (zone===4) heavens();
    // 島や雲で隠れた星はまたたかせない
    const pixels = new Uint32Array(c.getImageData(0,0,W,h).data.buffer);
    const visible = stars.filter(([x,y]) => pixels[y*W+x]===starLayer[y*W+x]);
    const clip=new Path2D();
    clip.rect(0,0,W,h);
    return {canvas,h,stars:visible,lights,falls,clip};
  }

  function draw(c,zone,t,mode) {
    const title=mode==='title', key=zone*2+Number(title);
    if (!cache.has(key)) cache.set(key,generate(zone,title));
    const {canvas,h,stars,lights,falls,clip}=cache.get(key);
    c.save();
    c.clip(clip);
    c.imageSmoothingEnabled=false;
    c.drawImage(canvas,0,0);
    for (const [x,y,n,color,f] of stars) {
      const a=sin(t*(2+f*.2)+f);
      if (a<.15) continue;
      c.globalAlpha=a*.95;
      sparkle(c,x,y,a>.96&&n>0?n+1:n,color);
    }
    c.globalAlpha=1;
    for (const [x,y,r,col,f] of lights) glow(c,x,y,r,col,.22+.19*sin(f+t*3));
    if (zone===0 || zone===1) {
      // カモメの小さな群れ
      for (let i=0;i<4;i++) {
        const x=round((191+6*t+9*i)%560)-32;
        const y=round(h*(.69+.036*(i%3)) + sin(t*.8+i)*1.4);
        const dy=round(sin(t*4.4+i*1.7));
        dot(c,x,y+1,'#432b61');
        for (const d of [-1,1]) {
          dot(c,x+d,y,'#432b61');
          dot(c,x+d*2,y+dy,'#432b61');
        }
      }
    } else if (zone===4) {
      for (const [x,y] of falls) {
        const dy=(t*15+x*8)%(h-y);
        dot(c,x,Math.min(h-1,y+dy),'#d4fff9');
      }
    } else {
      const snow=zone===2;
      for (let i=0;i<53;i++) {
        const y=((t*(4+i%4)+i*15)%h);
        c.globalAlpha=.5+.3*sin(t*2+i);
        dot(c,round((i*41.13+sin(i+t)*3)%W),snow?floor(y):h-1-floor(y),snow?'#ffffff':'#ffb355');
      }
    }
    if (title || zone===4) {
      const f=((t+2)%9)*1.3;
      if (f<1) {
        for (let i=0;i<27;i++) {
          c.globalAlpha=sin(Math.PI*f)*(1-i/27);
          dot(c,327-f*94+i,3+f*38-i*.40,'#fff6dc');
        }
      }
    }
    c.restore();
  }
  return {draw};
})();
