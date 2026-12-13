// 星鯨鉄道　車窓のパノラマ。各層を一度だけ描き、速度の違いで奥行きを出す。
window.Land = (() => {
  'use strict';
  const {floor: F, round: R, sin, cos, PI, abs, sqrt, max, min} = Math;
  const mod = (a, n) => (a % n + n) % n;
  const pal = s => s.split(' ').map(v => '#' + v);
  const skies = [
    '155bb8 2295e4 49c9fe 84e2ff d4fcf9 fffadd',
    '6d508e b86686 f28a70 ffab66 ffdb82 ffffcc',
    '171443 352279 673eab a168c7 ec94d6 ffb4d3',
    '0e1748 132d64 16498c 317faf 75d5db d6fcfc',
    '0d0b31 201558 352786 5d49a9 947be0 f7bee7',
    '6754ac c674af fd91a4 ffb582 ffe395 fffff0'
  ].map(pal);
  const clouds = [
    '749fe9 9bcaff caf2ff f4ffff fffff5',
    'b34964 df6256 ff9a52 ffd579 fff8c8',
    '3c2981 653199 8b4bae da72ca f7b3ec',
    '244888 3364a3 4188bf 78d0e5 beffe7',
    '362164 573e9e 7555c3 a16bd7 f7bce8',
    'ad5593 e87587 ff9b75 ffd287 fffbd0'
  ].map(pal);
  const peaks = [
    '4a96c6 85d2de b6f8fe e5fffb 7cdede 227ca8 47aebe',
    'bd6064 e68b63 f6ac6e ffd782 ec9160 b34351 d7734b',
    '472181 7538a3 c067cd ff94d1 7d4db8 381c6e 592f93',
    '28599b 4db3cc 93e6ea d4fff8 41a7bf 1c467f 2e77aa',
    '38266c 5d4d9c 8568d4 efb3ed 5845a8 291955 47377c',
    'c06787 ee8084 ffb27c fff6b2 ed9496 9c4d78 e7827a'
  ].map(pal);
  const leaves = [
    '0c505e 0d7771 26a671 79cb57 bbea60 f5fb8a',
    '672c54 982d3b d04429 f66a2b ffb32e fff585',
    '261951 462885 4941b0 3e9fe3 55dfea affffc',
    '123661 225a8a 4f92c5 8ccada b6f5f8 ffffff',
    '211849 392279 713797 be5cbc f794c7 ffdeb5',
    '6a386f ae4f7f e97186 fa9b85 ffd19c fff5b6'
  ].map(pal);
  const rocks = [
    '204d71 216283 367e97 5493a1 8ab5ae',
    '512145 853855 a2434c c7604b fc9957',
    '1b1247 282060 3c2676 643b8c 9064bb',
    '192e63 1d4880 2468a0 46a4c6 b5f8f6',
    '190f36 30205a 462d79 654490 9168c2',
    '643866 804877 a8577b c97480 f3ab84'
  ].map(pal);
  const inks = [
    '295a8c 517fab 9cc2db e1efeb fff7d8 ffffef 144987 0c78bf 39beeb 97f7ff d2913d ffe073 c43246 ff7061',
    '7e2f4f b24b47 e07a4d ffaf5a ffd77d fff3af 832245 b62a32 f35122 ff8738 ec762c ffcc6b f86b23 ffff73',
    '24144b 453885 8b61b6 cd91c8 f9c9ed fff6f0 692e8b be409f f665ca ffb6cc f58469 ffefa3 4fd1d7 93ffea',
    '243265 356294 63afcf 8ddfea d7ffff ffffff 175883 2686b5 40dfef a2ffff d39350 fffda0 62bdf1 b1ffff',
    '281856 4b327e 694dac a771c8 d896ce ffdfa0 35207a 6246b8 9774ef aab5ff d26658 ffcd6b f98b52 fff0ac',
    '824372 b76579 d68389 f9ad8b ffdc9d fffee0 993a60 cf5059 fb8260 ffa245 fe9341 fffaaa e6565b ff8993'
  ].map(pal);
  let c, world, P, B, G, H, K, seed;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const n = m => F(rand() * m);
  const rect = (x, y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(R(x), R(y), R(w), R(h));
  };
  const pt = (x, y, k) => rect(x, y, 1, 1, k);
  function line(x1, y1, x2, y2, k) {
    const steps = max(1, R(max(abs(x2-x1), abs(y2-y1))));
    for (let i = 0; i <= steps; ++i) pt(x1+(x2-x1)*i/steps, y1+(y2-y1)*i/steps, k);
  }
  function oval(x, y, a, b, k) {
    a = max(0, R(a));
    b = max(0, R(b));
    for (let j = -b; j <= b; ++j) {
      const w = F(a * sqrt(1 - (j/(b+.25))**2));
      rect(x - w, y + j, 2*w+1, 1, k);
    }
  }
  function grad(y, h, colors) {
    const g = c.createLinearGradient(0, y, 0, y+h);
    colors.forEach((p, i) => g.addColorStop(i/(colors.length-1), p));
    return g;
  }
  function glow(x,y,r,k) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0,k);
    g.addColorStop(1,k.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,g);
  }
  function layer(w, h, draw) {
    const field = document.createElement('canvas');
    field.width = w;
    field.height = h;
    const last = c;
    c = field.getContext('2d');
    c.imageSmoothingEnabled = false;
    draw();
    c = last;
    return field;
  }
  function tile(img, scroll, y) {
    for (let x = -mod(R(scroll), img.width); x < 640; x += img.width) c.drawImage(img, x, R(y));
  }
  function star(x, y, r, k) {
    rect(x-r, y, r*2+1, 1, k);
    rect(x, y-r-1, 1, r*2+3, k);
    if (r >= 3) rect(x-1,y-1,3,3,k);
  }

  // 太陽、月、天球。遠景は線路の高さに合わせてゆっくり上下する。
  function heavens() {
    rect(0,0,640,440,grad(0,225,skies[world]));
    if (world >= 2) {
      for (let i = 0; i < 480; i++) {
        const x=n(640), y=n(175);
        pt(x,y,i%3?'#ffaef64f':'#c0faff87');
        if(i%45===0) {
          glow(x,y,9,'#aedeff87');
          star(x,y,1,'#ffffe9');
        }
      }
    }
    if (world===0) {
      glow(387,57,118,'#ceffff51');
      return;
    }
    const x = [0,392,326,479,390,358][world], y = [0,127,99,69,96,118][world];
    const r = [0,32,24,13,49,39][world];
    const warm = world===1 || world===5;
    const halo = warm ? '#ffde51' : '#a5d4ff';
    glow(x,y,r*5,halo+'9f');
    glow(x,y,r*2,halo+'bd');
    if (world === 4) {
      for (let i=0; i<4; ++i) {
        const a=74+i*8, b=17+i*2;
        for (let q=0; q<=PI; q+=.008) pt(x+a*cos(q)+b*sin(q)*.45,y-a*cos(q)*.45+b*sin(q),i===1?'#fff4af':'#ffcfa266');
      }
      oval(x,y,r,r,grad(y-r,2*r,['#fff4c8','#ffa6ad','#bf70cf','#655bc4']));
      for(let j=0; j<150; ++j) {
        const dy=n(2*r)-r, a=F(sqrt(r*r-dy*dy));
        const k=n(a*1.3);
        rect(x-a+n(2*a-k),y+dy,k,1,j%2?'#ffb69852':'#be5fc451');
      }
      for (let i=0; i<4; ++i) {
        const a=74+i*8, b=17+i*2;
        for (let q=0; q<=PI; q+=.008) {
          const X=x+a*cos(q)+b*sin(q)*.45, Y=y-a*cos(q)*.45+b*sin(q);
          rect(X,Y,1,i===1?6:1,i===1?'#ffce8e':'#fff2bc');
        }
      }
      oval(x+81, y-38, 6, 6, '#ffeead');
    } else {
      if (!warm) {
        const moon=layer(r*2+2,r*2+2,()=>{
          oval(r,r,r,r,'#fffcea');
          c.globalCompositeOperation='destination-out';
          oval(r+8,r-6,r-1,r-1,'#ffffff');
        });
        c.drawImage(moon,x-r,y-r);
      } else {
        oval(x,y,r,r,grad(y-r,2*r,['#fffbd9','#ffffed','#fff8bc']));
        for(const d of [r+5,r+18,r+19,r+47]) {
          for(let a=0;a<PI*2;a+=.008) pt(x+d*cos(a),y+d*sin(a),'#fffcb77c');
        }
        for(let i=0;i<32;++i) rect(x-n(75),y+8+n(40),n(100),1,'#ffba6457');
      }
    }
  }
  function aurora() {
    for (let i = 0; i < 3; ++i) {
      for (let x=0;x<960;x++) {
        const p=2*PI*x/960, u=p*(2+i)+sin(3*p)+.17*sin(10*p)+i*1.4;
        const y=R(68 + 19*sin(u) + i*19 + 13*cos(4*p));
        const k=i===1?'#8cffae':i===2?'#57d8ff':'#be7aff';
        c.globalAlpha=.22+.21*rand()+.1*sin(x*.29);
        rect(x,y-85,1,89,grad(y-85,89,[k+'00',k+'43',k+'aa',k,k+'00']));
      }
    }
    c.globalAlpha=1;
  }
  // 雄大な積乱雲。小さな房を何層も重ね、風下にほぐす。
  function bank(x, y, s, w, k) {
    for(let i=0;i<18;i++) {
      rect(x+n(w*3)-w*1.5,y+n(14)-7,2+n(w*.55),1+n(2),k[2]);
    }
    const blooms=[];
    const lump=(X,Y,r) => {
      blooms.push([X,Y,r]);
      for(let i=0;i<7;i++) {
        const a=rand()*6.28, m=.5+rand()*.35;
        blooms.push([X+r*m*cos(a),Y+r*m*sin(a),r*(.2+rand()*.27)]);
      }
    };
    for(let i=0;i<12;i++) {
      const a=(i-5.5)/6, r=(1-abs(a)*.76)*s*(.38+rand()*.4);
      lump(x+w*a,y-r*.5,r);
      if(i%2===1) lump(x+w*a*.66,y-r*(.8+rand()),r*(.65+rand()*.3));
    }
    for(const [X,Y,r] of blooms) oval(X,Y,r,r*.87,k[4]);
    blooms.sort((a,b)=>a[1]-b[1]);
    for(const [X,Y,r] of blooms) {
      oval(X+1,Y+1,r-1,r*.86-1,k[3]);
      oval(X+1+r*.1,Y+1+r*.22,r*.91,r*.72,k[2]);
      if(Y>y-s*.65) oval(X+1,Y+r*.4,r*.94,r*.55,k[1]);
    }
    for(let i=0;i<14;i++){
      const a=(i-6.5)/7,r=(1-abs(a)*.61)*s*(.19+rand()*.36);
      oval(x+w*a,y,r*1.7,r*.56,k[1]);
      oval(x+w*a,y+2,r*1.4,r*.44,k[0]);
    }
    for(let i=0;i<26;i++) {
      const z=n(5);
      rect(x+n(w*2.5)-w*1.3,y+n(14)-4,3+n(31),1+n(2),k[z]);
    }
  }
  function mist() {
    for(let i=0;i<75;i++) {
      const x=n(1220), y=56+n(128), r=4+n(45);
      rect(x,y,r,1,B[3]+'90');
      if(i%3===0) {
        oval(x+r*.59,y-1,r*.58,2,B[3]+'bf');
        rect(x-10,y+2,r+24,1,B[3]+'80');
      }
    }
    bank(109,175,23,72,B);
    bank(370,146,38,85,B);
    bank(622,153,58,128,B);
    bank(878,134,24,85,B);
    bank(1040,165,58,127,B);
    if(world===0 || world===5) bank(65,155,45,110,B);
  }
  function mountain(back) {
    const N = 1280;
    const count=back?9:7;
    const a=Array.from({length:count},(_,i)=>{
      const x=i*N/count+n(69), y=(back?111:145)+n(46)-(world===3?37:0);
      return [x,y,.46+rand()*.52,.4+rand()*.74];
    });
    const sharp=world===3?1.17:.94;
    const shade=back?P[0]:P[5], light=back?P[1]:P[6];
    const snow=back?P[3]:P[2], blue=back?P[2]:P[1];
    const haze=grad(93,152,[P[4]+'00',P[4]+'31',P[4]]);
    const heights=[], caps=[];
    for(let x=0;x<N;++x) {
      let best=400, top=0;
      for (const [u,v,k,l] of a) {
        const d=mod(x-u+N/2,N)-N/2;
        const h=v+abs(d)*(d<0?k:l)*sharp;
        if (h < best) {best=h;top=v;}
      }
      const t=x*2*PI/N;
      heights[x]=R(best+sin(t*94)*2+sin(t*32)*3+sin(t*16)*8+n(2));
      caps[x]=top+(world===3?32:13)+sin(19*t)*6+sin(t*105)*1.9;
    }
    // 山稜を斜めに投影して尾根と谷筋を作る
    for(let x=0;x<N;++x) {
      const y=heights[x];
      rect(x,y,1,340,shade);
      const angle=.32+.37*sin(x*2*PI/128)+.18*sin(x*2*PI/40);
      let prev=shade, y0=y;
      for(let j=0;j<=80;j++) {
        const i=mod(x+R(j*angle+sin((j+y)*.29)*1.6),N);
        const slope=heights[(i+4)%N]-heights[(i+N-3)%N];
        const sun=slope<1 && j<52-2*slope;
        const ice=(back || world===3) && y+j<caps[x]+(sun?4:-4)+n(3);
        const k=ice?(sun?snow:blue):(sun?light:shade);
        if(k!==prev || j===80) {
          if(prev!==shade)rect(x,y0,1,j+y-y0,prev);
          prev=k;
          y0=y+j;
        }
      }
    }
    c.globalCompositeOperation='source-atop';
    rect(0,100,N,300,haze);
    if(back) rect(0,0,N,340,skies[world][3]+'48');
  }

  // 浮島と渓谷。針葉樹と広葉樹を混ぜ、山肌には縦の岩脈を刻む。
  function pine(x,y,r) {
    const w=R(r*.24), spacing=4+n(6);
    rect(x,y-r,1,r,G[0]);
    for(let j=0;j<r-2;++j) {
      const u=(j%spacing)/spacing;
      const l=F(w*j/r*(.48+.58*u)+rand());
      rect(x-l,y-r+j,l*2+1,1,G[1]);
      rect(x-l,y-r+j,l+n(l),1,G[j<r*.34?3:2]);
      if(u<.84 || !n(3)) rect(x-l,y-r+j,max(1,l*.63),1,G[n(2)+2]);
      if(j<r*.28 || !n(6))pt(x-l,y-r+j,G[4]);
    }
  }
  // 葉の房はサイズごとに数種類だけ用意し、離れたところで繰り返す。
  const foliage=new Map();
  function bush(x,y,r) {
    const radius=R(r);
    if(radius<1)return;
    const key=radius*4+n(4);
    const l=radius*2+1;
    if(!foliage.has(key))foliage.set(key,layer(2*l,2*l,()=>leavesAt(l,l,radius)));
    c.drawImage(foliage.get(key),R(x)-l,R(y)-l);
  }
  function leavesAt(x,y,r) {
    oval(x,y,r,r*.84,G[1]);
    for(let j=0;j<11;j++) {
      const a=rand()*6.28, u=cos(a)*r*.77, v=sin(a)*r*.63, d=R((.22+rand()*.28)*r);
      const k=min(4,max(1,F(2-(u+v)/r*1.6)+n(2)));
      oval(x+u,y+v,d,d*.8,G[k-1]);
      oval(x+u-1,y+v-1,d,d*.63,G[k]);
      for(let i=0;i<d*1.34;++i){
        const X=x+u+n(d*1.9)-d, Y=y+v+n(d)-d;
        const l=1+n(3);
        rect(X,Y+1,l,1,G[k-1]);
        rect(X,Y,l,1,G[k+1]);
      }
    }
  }
  function cliff(x,y,w,height) {
    let f=0, vein=0, k=1;
    for(let i=-w;i<=w;i++) {
      const g=1-abs(i/w);
      const X=x+i, a=y+n(3)-2, h=R((.16+.6*g+.11*sin(i*.17)+.11*sin(i*.42))*height+5+n(6));
      if(f<=0) {
        f=2+n(9);
        vein=n(16);
        k=n(2)+(i<0?1:0);
      }
      f--;
      rect(X,a,1,h,H[0]);
      rect(X,a,1,h*.78,H[k]);
      rect(X,a,1,3+min(h*.44,vein+n(8)),H[k+1]);
      if(f===0 || !n(7)) rect(X,a+5,1,h*.47,H[0]);
      if(f===1) rect(X,a+2,1,h*.63,H[k+2]);
      rect(X,a,1,n(7)+3,G[0]);
      rect(X,a,1,n(4)+2,G[1+n(2)]);
      if(!n(5)){
        const l=n(12);
        rect(X,a,1,l,G[2]);
        pt(X-1,a+l,G[3]);
      }
    }
  }
  function cluster(x,y,a) {
    rect(x-1,y-a,2,a,'#553355');
    for(let i=0;i<3;i++) bush(x+(i-1)*a*.25,y-a*.69-(!i ? a*.24:0),a*.34);
  }
  // 尖塔、胸壁、時計、色ガラス窓
  function wall(x, y, w, h, round=true) {
    const l=x-w;
    rect(l,y,2*w+1,h,K[1]);
    rect(l+1,y,w*.59,h,K[4]);
    rect(l+1+w*.59,y,w*.55,h,K[3]);
    rect(l+w*1.16,y,w*.54,h,K[2]);
    rect(l+1,y,1,h,K[5]);
    if(!round) {
      rect(l+1,y,w*1.68,h,K[4]);
      rect(l+2,y,1,h,K[5]);
    }
    for(let j=0;j<h*w*.08;j++){
      const u=n(w*2);
      rect(l+u,y+n(h),1+n(2),1,u<w?K[3]:K[1]);
    }
  }
  function cornice(x,y,w,teeth) {
    rect(x-w,y,2*w+1,4,K[1]);
    rect(x-w,y,2*w+1,2,K[3]);
    rect(x-w,y,w*1.37,1,K[5]);
    if(teeth) for(let i=-w;i<=w-1;i+=3){
      rect(x+i,y-2,2,2,K[2]);
      pt(x+i,y-2,K[5]);
      pt(x+i,y+3,K[3]);
    }
  }
  function windowRow(x,y,count,d,h) {
    for(let i=0;i<count;++i) {
      const l=x+(i-(count-1)*.5)*d;
      const w=h>5?3:1;
      rect(l-1,y+1,w+2,h,K[2]);
      rect(l,y+1,w,h-1,K[0]);
      pt(l+F(w/2),y,K[0]);
      rect(l,y+2,1,h-3,world>=2?K[11]:K[7]);
      rect(l-1,y+h,w+2,1,K[5]);
    }
  }
  function roof(x,y,w,h,dome) {
    for(let j=0;j<=h;j++){
      const p=j/h;
      const u=R(w*(dome?sqrt(1-(1-p)**2):Math.pow(p,1.52)));
      const X=x-u;
      rect(X,y-h+j,u*2+1,1,K[6]);
      rect(X,y-h+j,u*1.3,1,j%4===0?K[6]:K[7]);
      rect(X+1,y-h+j,u*.61,1,K[8]);
      if(j%4 && u>3) pt(X+2,y-h+j,K[9]);
      if(u>6 && j%5===1) pt(x+1,y-h+j,K[8]);
    }
    rect(x,y-h-6,1,8,K[10]);
    oval(x,y-h,1,1,K[11]);
    rect(x-w-1,y,2*w+3,1,K[6]);
    rect(x-w,y+1,2*w+1,1,K[10]);
    rect(x-w,y+1,w,1,K[11]);
  }
  function tower(x,y,w,h,top,flag=false,dome=false) {
    const b=y-h;
    wall(x,b,w,h);
    for(let i=b+5;i<y-5;i+=14){
      windowRow(x-1,i,w<6?1:3,3,w<5?4:5);
      if(i+9<y) cornice(x,i+8,w,false);
    }
    cornice(x,b+1,w+1,true);
    roof(x,b-1,w+2,top,dome);
    if(flag) {
      const v=b-top-7;
      for(let j=1;j<=13;j++){
        const Y=v+sin(.5*j);
        rect(x-j,Y,1,1+(13-j)*.25,K[12]);
        pt(x-j,Y-1,K[13]);
      }
      pt(x,v-2,K[11]);
    }
  }
  function clock(x,y,w) {
    oval(x,y,w+1,w+1,K[0]);
    oval(x,y,w,w,K[11]);
    oval(x,y,w-1,w-1,K[5]);
    if(w>8) {
      for(let j=0;j<12;j++) {
        const u=cos(j*PI/6), v=sin(j*PI/6);
        line(x+u*(w-2),y+v*(w-2),x+u*(w-(j%3?3:4)),y+v*(w-(j%3?3:4)),K[0]);
      }
    }
    line(x,y,x+w-2,y-1,K[0]);
    line(x,y,x-1,y-w+1,K[0]);
    pt(x,y,K[10]);
  }
  function castle(x,y) {
    // 奥の塔群
    for(const [u,v,w,h,r] of [[-39,1,4,33,19],[-22,-6,4,48,29],[2,1,7,67,38],[17,1,5,46,17],[31,0,4,55,24],[44,1,3,41,17],[53,2,3,22,12]]) {
      tower(x+u,y+v,w,h,r,u===2 || u===31);
    }
    wall(x+2,y-32,38,39,false);
    windowRow(x,y-29,11,6,8);
    cornice(x+2,y-32,38,true);
    tower(x-29,y-2,6,36,24,true);
    tower(x+21,y-4,7,32,14,false,true);
    tower(x+3,y-4,11,53,21);
    tower(x-9,y-4,5,58,26,true);
    tower(x+12,y-11,4,43,18);
    clock(x+3,y-40,7);
    for(const l of [-44,-14,37]) {
      wall(x+l,y-16,16,19,false);
      windowRow(x+l,y-13,5,5,6);
      cornice(x+l,y-16,17,true);
    }
    for(const l of [-56,-33,-8,14,32,48])tower(x+l,y+1,4,19+n(9),11+n(6));
    // 正門と跳ね橋
    wall(x+3,y-22,9,25,false);
    cornice(x+3,y-22,10,true);
    for(let i=0;i<=2;i++) {
      oval(x+3,y-9,6-i,7-i,[K[2],K[3],K[0]][i]);
      rect(x-3+i,y-9,13-2*i,10,[K[2],K[3],K[0]][i]);
    }
    for(const i of [-2,0,2])rect(x+3+i,y-10,1,10,K[6]);
    rect(x+2,y-20,3,6,K[12]);
    pt(x+3,y-17,K[11]);
  }
  // 丘の上の風車小屋
  function mill(x,y,w,r) {
    const h=R(r*1.1);
    for(let i=0;i<h;i++) {
      const a=R(w*(.6+.4*i/h));
      rect(x-a,y-h+i,2*a+1,1,K[1]);
      rect(x-a,y-h+i,a*1.6,1,K[3]);
      rect(x-a+1,y-h+i,a*.83,1,K[4]);
    }
    roof(x,y-h,w+1,R(w*1.7),true);
    windowRow(x,y-h+5,1,3,6);
    windowRow(x-1,y-9,1,3,10);
    cornice(x,y-h+12,w+2,false);
    for(let i=-w-1;i<=w+1;i+=3) rect(x+i,y-h+8,1,5,K[0]);
    rect(x-w-2,y-h+7,2*w+5,1,K[10]);
    rect(x-w-2,y-h+6,2*w+5,1,K[11]);
    return [x,y-h-2,r];
  }
  function blades(x,y,r,t,k) {
    for(let i=0;i<4;i++) {
      const a=t*.47+i*PI/2, u=cos(a), v=sin(a);
      for(let d=0;d<r*.19;d++) {
        const L=d===0?1:.92, inner=d===0?0:.26;
        line(x+u*r*inner-v*d,y+v*r*inner+u*d,x+u*r*L-v*d,y+v*r*L+u*d,d===0?k[0]:d===1?k[2]:d%5===1?k[3]:k[5]);
      }
      for(let j=.28;j<.92;j+=.16) {
        line(x+u*r*j,y+v*r*j,x+u*r*j-v*r*.19,y+v*r*j+u*r*.19,k[2]);
      }
    }
    oval(x,y,3,3,k[0]);
    oval(x-1,y-1,2,2,k[11]);
    pt(x-1,y-1,k[8]);
  }

  function mushroom(x,y,h,magenta=false) {
    const k=magenta?pal('72267a c636aa fe72eb ffb6ea fff3ce'):pal('2d3692 375bd8 2fcfe9 8cfbff ffffc8');
    const a=R(h*.54), Y=y-h;
    const stroke=R(h*.1);
    for(let j=0;j<h;j++) {
      const side=(1-j/h)*.64;
      const s=R(stroke*(.44+side+(.5-side)**2*3)), X=x+sin(j/h*4)*5;
      rect(X-s,Y+j,s*2,1,'#463095');
      rect(X-s+1,Y+j,s*1.25,1,'#705dd1');
      rect(X-s+1,Y+j,1,1,k[3]);
      if (j<h*.45)rect(X-s+2,Y+j,s*1.65,1,grad(Y,h*.45,[k[3],k[1]+'00']));
    }
    glow(x,Y,a*1.9,k[2]+'75');
    oval(x,Y,a,a*.27,k[0]);
    oval(x,Y-1,a-1,a*.24,k[3]);
    for(let j=-a;j<a;j+=3) {
      line(x,Y-4,x+j,Y+sqrt(1-(j/a)**2)*a*.24-2,k[1]);
      if(n(6)===0) {
        const v=Y+n(h*.38);
        rect(x+j,Y,1,v-Y,k[2]+'bd');
        star(x+j,v,1,k[4]);
        glow(x+j,v,6,k[2]+'ed');
      }
    }
    const rr=a*.78;
    for(let j=0;j<rr;j++) {
      const r=R(a*Math.pow(1-(j/rr)**2,.74));
      const v=Y-j;
      rect(x-r,v,r*2+1,1,k[0]);
      rect(x-r,v,r*1.77,1,k[1]);
      rect(x-r+1,v,r*.55,1,k[2]);
      if(j>rr*.72)rect(x-r+1,v,r*1.22,1,k[2]);
      if(n(8)===0) rect(x-r+n(r),v,r*.57,1,k[2]);
    }
    for(let j=0;j<R(a*.52);j++) {
      const p=rand()*1.6-.8, u=R(sqrt(1-p*p)*rr*.7*rand());
      oval(x+p*a,Y-u-3,1+n(3),1+n(2),k[3]);
      pt(x+p*a,Y-u-4,k[4]);
    }
    rect(x-a+1,Y-1,a*2-1,2,k[2]);
    rect(x-a+2,Y-1,a*2-3,1,k[4]);
    glow(x-4,Y+4,a*.76,k[3]+'9c');
  }
  function crystal(x,y,h,lean) {
    const w=h*.24;
    for(let j=0;j<=h;j++) {
      const r=R(min(j*1.83/h,.48)*w);
      const center=R((.4+.42*sin(j/h*PI*2))*r);
      const X=R(x+(1-j/h)*lean), Y=R(y-h+j);
      rect(X-r,Y,2*r+1,1,'#19549a');
      rect(X-r,Y,r+center,1,j<h*.29?'#cdfaff':j<h*.5?'#4bbddf':'#3994ce');
      rect(X+center,Y,r-center,1,j<h*.23?'#76c4ff':j<h*.73?'#2558b5':'#184597');
      if(j<h*.43 && j>h*.23)rect(X-center,Y,r*.63,1,'#84f5ff');
      if(j<h*.83)pt(X-r,Y,'#eaffff');
      pt(X+center,Y,'#86ffff');
      if(!n(16)) rect(X-r+1,Y,n(r),1,'#afeffa');
    }
    star(x+lean,y-h,2,'#fffecf');
    glow(x+lean,y-h,12,'#8cffffec');
  }
  function arc(x,y,r,from,to,k,h=1) {
    for(let a=from; a<to;a+=.56/r)rect(x+r*cos(a),y+r*sin(a),1,h,k);
  }
  function observatory(x,y) {
    for(let j=0;j<4;j++) {
      const r=32+7*j;
      arc(x,y-51,r,1.14*PI,1.92*PI,j===1?K[4]:K[10]);
      for(let i=-5;i<=5;i++) {
        const a=-PI/2+i*.23;
        if(j%2 && i%2===0) {
          const X=x+r*cos(a), Y=y-51+r*sin(a);
          oval(X,Y,2,2,K[11]);
          glow(X,Y,5,'#ff8725cf');
        }
      }
    }
    for(const q of [-1,1]) {
      tower(x+q*49,y,6,28,15,false,true);
      tower(x+q*29,y,5,51,18);
      tower(x+q*10,y,9,37,29,false,true);
    }
    wall(x,y-46,19,45);
    windowRow(x,y-36,6,6,10);
    roof(x,y-46,24,26,true);
    cornice(x,y-45,23,true);
    for(let j=0;j<4;j++) {
      const q=PI+j*.4;
      arc(x,y-44,26,q,q+.4,K[11]);
    }
    for(let j=0;j<3;j++) {
      const z=27+j*6;
      wall(x,y-20+j*8,z,10);
      windowRow(x,y-18+j*8,9,5,6);
      cornice(x,y-20+j*8,z,true);
    }
    star(x,y-80,4,K[11]);
    glow(x,y-79,20,'#ffc050b8');
  }
  function gate(x,y) {
    for (let j=0; j<4; ++j) {
      const r=40+j*6, k=[K[11],K[4],K[1],K[3]][j];
      arc(x,y-35,r,PI*.95,PI*2.05,k,2);
      if(j!==1)continue;
      for(let i=-6;i<=6;i++){
        const a=PI*1.5+i*.22;
        const X=x+cos(a)*r, Y=y-35+sin(a)*r;
        line(X,Y,x+cos(a)*(r+10),y-35+sin(a)*(r+10),K[10]);
        oval(X,Y,3,4,K[11]);
        oval(X,Y,1,2,K[7]);
      }
    }
    for (const q of [-1,1]) {
      for(let j=0;j<3;j++) {
        const X=x+q*(34+j*10), Y=y-37-j*5;
        wall(X,Y,3,49);
        cornice(X,Y,5,false);
        cornice(X,Y+6,4,false);
        bush(X,Y+3,3);
      }
      for(let i=0;i<9;++i) {
        const X=x+q*(41+i*5);
        const Y=y-31+i*2;
        line(X,Y,X+q*(19-i*2),Y-13+i,K[4]);
        line(X,Y+1,X+q*(19-i*2),Y-12+i,K[11]);
      }
    }
    star(x,y-87,5,'#fff9d0');
    glow(x,y-87,21,'#fff784cf');
  }
  function steps(x,y,count) {
    for(let i=0;i<count;i++) {
      const w=21+i*4;
      wall(x,y+i*7,w,8);
      windowRow(x,y+2+i*7,7+i*2,4,5);
      cornice(x,y+i*7,w+1,false);
    }
  }
  function village(x,y,market) {
    for(let a=0;a<2;a++) for(let i=0;i<6;i++) {
      const X=x-53+19*i+6*a, Y=y-(a?12:31)-n(10);
      wall(X,Y,9,21,false);
      roof(X,Y,11,12+n(8));
      windowRow(X,Y+4,3,5,5);
      rect(X+4,Y-10,3,8,K[2]);
      rect(X+3,Y-11,5,1,K[1]);
      if(market && a) {
        for(let j=-9;j<10;j++) {
          const k=[K[5],K[8],K[7],K[11]][i%4];
          const flag=F((j+9)/3)%2;
          rect(X+j,Y+10,1,4+n(3),flag?k:K[5]);
          rect(X+j,Y+10,1,1,K[0]);
        }
      }
    }
    if(market) {
      for(const u of [-56,53]) {
        cluster(x+u,y-33,35);
        for(let j=0;j<9;j++) oval(x+u-9+n(21),y-53-n(12),1,1,K[11]);
      }
      for(let i=0;i<=110;i++) {
        const X=x+i-56, Y=y-52+R(15*sin(PI*i/110));
        pt(X,Y,K[0]);
        if(i%9===4) {
          oval(X,Y+4,2,3,K[11]);
          pt(X,Y+4,K[5]);
        }
      }
    }
  }
  function watermill(x,y,t,k) {
    const ang=t*.47;
    for(let j=0;j<12;j++) {
      const a=ang+j*PI/6, X=cos(a), Y=sin(a);
      line(x,y,x+X*17,y+Y*17,k[0]);
      line(x+1,y,x+X*17+1,y+Y*17,k[10]);
      rect(x+X*18-2,y+Y*18-2,5,5,k[0]);
      rect(x+X*18-1,y+Y*18-1,3,3,k[10]);
      pt(x+X*18-1,y+Y*18-1,k[11]);
    }
    for(const i of [16,15,14]) arc(x,y,i,0,2*PI,i===15?k[11]:k[0]);
    oval(x,y,3,3,k[0]);
    oval(x-1,y-1,2,2,k[11]);
  }
  function spiritTree(x,y) {
    for(let j=0;j<88;j++){
      const w=6+R(16*(j/88)**5+4*sin(j*.1));
      const u=x+6*sin(j*.08);
      rect(u-w,y-88+j,2*w+1,1,H[0]);
      rect(u-w,y-88+j,w*.62,1,H[2]);
      rect(u-w,y-88+j,2,1,G[3]);
    }
    for(let j=0;j<12;j++) {
      const X=x-45+n(91), Y=y-85-n(17)+abs(x-X)*.31;
      for(let k=-4;k<=4;k++)line(x+k,y-31,X+k,Y,H[k===-4?3:1]);
      if(j%3) {
        const v=Y+25+n(32);
        rect(X,Y,1,v-Y,G[2]);
        star(X,v,2,K[11]);
        glow(X,v,9,'#ffb98fdc');
      }
    }
    for(let j=0;j<31;j++) {
      const u=n(107)-53, v=n(30)+76-u*u*.008;
      bush(x+u,y-v,8+n(11));
      glow(x+u,y-v,11,'#6edcff8f');
    }
    for(let j=0;j<41;j++) {
      const u=n(115)-57, v=n(32)+77-u*u*.009;
      star(x+u,y-v,n(2),K[11]);
    }
  }
  function sailboat(x,y) {
    for(let i=-1;i<2;i++)line(x+37,y-8+i,x+61,y-21+i,K[1]);
    line(x+1,y-81,x-46,y-9,K[0]);
    line(x+1,y-81,x+61,y-21,K[0]);
    for(let j=0;j<10;j++) rect(x-50+j,y-11+j,101-2*j,1,j===2?K[11]:K[0]);
    for(let j=0;j<3;j++) {
      const X=x-30+j*30, Y=y-58+(j===1?-23:0)+4*j;
      rect(X-1,Y,3,y-Y-10,K[1]);
      for(let b=0;b<(j===1?3:2);b++) {
        const v=Y+b*18+7;
        rect(X-14,v-1,29,1,K[0]);
        for(let i=0;i<16;i++) {
          const u=sin(i*.21)*4, w=8+b*2;
          rect(X-w+u,v+i,w*2,1,i>12?K[2]:K[4]);
          rect(X-w+u,v+i,3,1,K[2]);
          rect(X+u-1,v+i,3,1,K[11]);
        }
      }
      rect(X-12,Y,12,3,K[11]);
    }
    for(let i=-42;i<=43;i+=6) rect(x+i,y-8,3,3,K[11]);
  }
  function beacon(x,y,clockFace) {
    if(clockFace) {
      tower(x-31,y,7,37,19,false,true);
      tower(x+31,y,7,46,17,false,true);
      steps(x,y-27,4);
      tower(x,y,14,80,27,true);
      cornice(x,y-45,17,true);
      clock(x,y-63,13);
      glow(x,y-63,29,'#ffbd7d80');
    } else {
      for(let i=0;i<65;i++) {
        const w=8+i*.13;
        rect(x-w,y-65+i,w*2,1,i%26<10?K[6]:K[2]);
        rect(x-w,y-65+i,w*1.23,1,i%26<10?K[8]:K[4]);
      }
      windowRow(x,y-49,1,3,6);
      windowRow(x,y-23,1,3,6);
      wall(x,y-81,8,14);
      roof(x,y-82,11,9,true);
      cornice(x,y-66,12,false);
      rect(x-6,y-78,13,11,K[11]);
      star(x,y-73,5,'#fffbe0');
      glow(x,y-73,21,'#ffffaeef');
      rect(x-44,y-73,89,1,'#ffffafa8');
    }
  }
  function landmark(x,y,s,bladesList) {
    switch(world*3+s) {
      case 0:
        tower(x,y-4,8,36,17,true);
        tower(x+18,y,6,23,11,false,true);
        tower(x-22,y,5,20,12);
        break;
      case 1:
        tower(x+33,y-8,6,49,22,true);
        village(x,y,false);
        break;
      case 2: castle(x,y-4); break;
      case 3: village(x,y,true); break;
      case 4:
        village(x,y,true);
        bladesList.push(mill(x+39,y-3,9,26));
        bladesList.push(mill(x-11,y,17,45));
        break;
      case 5:
        for(const i of [-1,1]) {
          tower(x+39*i,y,11,47,24,true);
          tower(x+58*i,y,6,26,19);
        }
        for(let j=0;j<9;j++)arc(x,y,33+j,PI,2*PI,j<7?K[3]:K[11]);
        for(let i=-3;i<=3;i++)rect(x+i*9-1,y-41+abs(i)*3,3,6,K[12]);
        break;
      case 6:
        mushroom(x-43,y,45,true);
        mushroom(x,y,72);
        mushroom(x+33,y,39,true);
        mushroom(x-17,y,34,true);
        break;
      case 7:
        crystal(x-15,y,72,-15);
        crystal(x+14,y,92,11);
        mushroom(x-31,y,34,true);
        mushroom(x+25,y,39);
        break;
      case 8: spiritTree(x,y); break;
      case 9:
        crystal(x-37,y,58,-18);
        crystal(x+42,y,71,11);
        sailboat(x,y-17);
        crystal(x-48,y,26,-3);
        crystal(x+46,y,34,7);
        break;
      case 10:
        for(let j=0;j<25;j++) crystal(x+n(96)-48,y,18+n(69),n(42)-21);
        crystal(x-11,y,110,15);
        crystal(x-47,y,62,-13);
        tower(x+32,y,8,21,18,true);
        tower(x+4,y,10,35,22,true);
        crystal(x+11,y,42,12);
        break;
      case 11:
        gate(x,y);
        crystal(x-42,y,39,-13);
        crystal(x+42,y,48,11);
        break;
      case 12:
        tower(x-21,y,8,54,29,false,true);
        tower(x+13,y,12,61,21,false,true);
        village(x,y,false);
        break;
      case 13: observatory(x,y); break;
      case 14: beacon(x,y,true); break;
      case 15:
        tower(x-28,y,6,41,20,true);
        tower(x+24,y,8,32,20,true);
        steps(x,y-19,3);
        break;
      case 16: beacon(x,y,false); break;
      case 17:
        gate(x,y);
        for(let j=-4;j<=4;j++) {
          const X=x+j*7, Y=y-54+abs(j)*3;
          star(X,Y,j===0?4:1,K[11]);
          glow(X,Y,j===0?18:7,'#fffbe59c');
        }
        break;
    }
  }
  // 車窓を横切る島。流れる滝と風車の羽根だけは毎フレーム描く。
  function island(mode,s=0) {
    const a=mode===0?76:mode===1?55:27;
    const y=135, x=106;
    const bladesList=[],water=[];
    const large=mode===0;
    const image=layer(212,391,()=>{
      const l=large?95:mode===1?62:30;
      cliff(x,y,a,l);
      for(let i=0;i<(large?12:4);i++){
        const u=x+n(2*a)-a;
        if(world===3) pine(u,y,9+n(18));
        else if(world===2 || world===4) bush(u,y-5,4+n(8));
        else cluster(u,y,8+n(16));
      }
      if(large) landmark(x,y,s,bladesList);
      else if(world===0) {
        if(mode===1) {
          for(let i=0;i<5;i++)tower(x-28+i*15,y,4+n(3),14+n(25),9+n(8),i===1);
          wall(x,y-13,22,17,false);
          windowRow(x,y-11,7,6,7);
          cornice(x,y-13,23,true);
        } else tower(x,y,5,15,13,true);
      } else if(world===1) {
        for(let i=-2;i<3;i++) if(abs(i*18)<a-7){
          const u=x+i*18, v=y-7-n(8);
          wall(u,v,8,16,false);
          roof(u,v,10,10);
          windowRow(u,v+2,3,4,4);
        }
        const r=mode===1?34:19;
        bladesList.push(mill(x-11,y,R(r*.37),r));
      } else if(world===2) {
        mushroom(x,y,mode===1?48:26,true);
        if(mode!==2) mushroom(x+33,y,22);
        mushroom(x-17,y,16,true);
      } else if(world===3) {
        for(let j=0;j<a/4;j++) crystal(x+n(a)-a*.5,y,13+n(l*.48),n(a*.5)-a*.25);
        crystal(x-3,y,l+9,14);
        crystal(x-21,y,l*.64,-a*.28);
        crystal(x+11,y,l*.44,12);
      } else if(world===4) {
        tower(x-10,y,7,24,17,false,true);
        tower(x+8,y,6,35,16,false,true);
      } else {
        for(let j=-1;j<=1;j++) {
          const u=x+j*13, h=15+n(25);
          wall(u,y-h,4,h);
          cornice(u,y-h,6,true);
        }
      }
      for(let i=-a+4;i<=a;i+=5) {
        if(!n(3) && abs(i)>a*.69)pine(x+i,y+3,9+n(15));
        bush(x+i,y,2+n(abs(i)>a*.76?8:4));
      }
      for(let j=0;j<7;++j) {
        const u=x+(n(2)?1:-1)*(a+n(20)),v=y+n(42), r=n(6)+2;
        cliff(u,v,r,n(16)+4);
        if(j%2) bush(u,v,r-2);
      }
      if(world===0 || world===5 || (world===2 && s===1)) {
        for(let i=0;i<(large?4:2);i++) {
          const X=x+R([-a*.68,-a*.52,a*.33,a*.39][i]);
          const W=R((i%2?.04:.12)*a)+1, Y=y+1;
          for(let j=0;j<W;j++) {
            const k=world===5?['#d17b90','#ff9988','#ffdd93','#fffee8']:['#338dd9','#4fc8f9','#a3f8ff','#eaffff'];
            const tone=j===0?0:j===W-1?2:n(2)+1;
            rect(X+j,Y-1,1,240,grad(Y,171+n(55),[k[3],k[tone],k[tone]+'a0',k[3]+'00']));
          }
          rect(X-2,Y,W+3,1,'#fffed8');
          water.push([X,Y,W]);
        }
      }
    });
    return {image,bladesList,water,wheel:large && world===0 && s===1};
  }

  function shoals() {
    for(let i=0;i<11;++i) {
      const x=60+i*109+n(40), y=88+n(83), r=5+n(20);
      for(let j=-r;j<r;j++) {
        const h=R((r-abs(j))*.85+2*sin(j*.8))+n(8);
        rect(x+j,y-2-n(4),1,h+4,j<0?P[1]:P[0]);
      }
      rect(x-r,y-3,2*r,1,P[2]);
      if(!n(2)) rect(x,y-2,2,67,grad(y,67,[P[3],P[2]+'00']));
      for(let j=0;j<6;j++) {
        const X=x+n(r*2)-r, h=5+n(14);
        rect(X-2,y-h,5,h-3,P[0]);
        rect(X-2,y-h,2,h-3,P[2]);
        rect(X-1,y-h-3,3,4,P[0]);
        rect(X,y-h-6,1,5,P[0]);
      }
    }
  }
  function downlands() {
    const N=1280, ridge=(x)=>R(75+19*sin(x*.019635)+12*cos(x*.04418)+3*sin(x*.1031));
    for(let x=0;x<N;x++) {
      const y=ridge(x)+n(4);
      rect(x,y,1,245,G[n(2)]);
      rect(x,y,1,6+n(11),G[n(2)+2]);
    }
    for(let x=10;x<N-12;x+=3+n(4)) {
      const y=ridge(x);
      pine(x,y+4,8+n(18));
      if(n(2)) bush(x,y+9,3+n(7));
    }
    for(let d=0;d<4;d++) {
      const x=105+315*d+n(69);
      cliff(x,103,86,179);
      for(let j=-70;j<77;j+=6) {
        if(!n(4))pine(x+j,104,23+n(31));
        bush(x+j,101,5+n(6));
      }
    }
    c.globalCompositeOperation='source-atop';
    rect(0,0,N,270,grad(40,195,[P[4]+'61',P[6]+'ab',P[5]+'cd']));
  }
  function orchard() {
    for(let i=0;i<11;i++) {
      const x=56+i*110+n(20), y=134+n(28);
      if(i%3===0){
        cliff(x,y,53,130);
        for(let j=-36;j<=39;j+=8) {
          pine(x+j,y,30+n(49));
          bush(x+j,y,4+n(7));
        }
      } else if(world===2) {
        mushroom(x,y,26+n(27),i%2);
      } else if(world===3) {
        crystal(x,y,21+n(57),7);
      } else {
        for(let j=-26;j<36;j+=11) cluster(x+j,y+n(13),17+n(31));
      }
      for(let j=-50;j<55;j+=11)bush(x+j,y+7,9+n(9));
    }
    const base=grad(143,123,[G[1],G[0],H[0]]);
    for(let x=0;x<1280;x++) rect(x,144+n(8),1,180,base);
    for(let x=9;x<1270;x+=7)bush(x,151+n(14),5+n(6));
    for(let x=12;x<1265;x+=8+n(7))bush(x,175+n(29),6+n(7));
    c.globalCompositeOperation='source-atop';
    rect(0,149,1280,140,grad(150,77,[G[0]+'00',G[0]+'d0']));
  }
  function surface() {
    const k=world===0?['#85fff9','#40cfdd','#358cb7','#275385']:P.slice(1,4).reverse().concat(P[5]);
    rect(0,0,960,215,grad(0,180,k));
    for(let i=0;i<1600;i++) rect(n(960),n(155),2+n(12),1,i%2?'#fffed570':P[0]+'80');
    for(let i=0;i<230;++i) {
      const u=n(960);
      rect(u,0,2+n(23),n(6),P[5]+'76');
    }
  }

  function sunbeams() {
    for(let i=0;i<6;i++) {
      const x=223+n(382), w=12+n(56);
      const color=world===0?'#d4fff1':world===2?'#9c77eb':'#ffdb75';
      const fill=grad(0,209,[color+'00',color+'17',color+'00']);
      for(let j=0;j<210;j++)rect(x-j*.61,j,w+j*.09,1,fill);
    }
  }

  // 背景を切り替えるたびに同じ地形を再現できるよう、景色の乱数は独立させる。
  function build(num) {
    world=num;
    B=clouds[world];
    P=peaks[world];
    G=leaves[world];
    H=rocks[world];
    K=inks[world];
    seed=31007+num;
    foliage.clear();
    const sky=layer(640,440,heavens);
    const curtain=world===3?layer(960,209,aurora):null;
    const cumulus=layer(1280,248,mist);
    const far=layer(1280,340,()=>mountain(true));
    const near=layer(1280,340,()=>mountain(false));
    const sea=layer(960,216,surface);
    const little=layer(1280,260,shoals);
    const hills=layer(1280,245,downlands);
    const trees=layer(1280,300,orchard);
    const isles=[island(1),island(2)];
    const main=[island(0,0),island(0,1),island(0,2)];
    const glowLayer=layer(768,210,sunbeams);
    const flat=layer(1280,160,()=>{
      for(let i=0;i<8;i++) bank(76+i*157,93+n(27),18+n(17),56+n(28),B);
    });
    foliage.clear();
    return {sky,curtain,cumulus,far,near,sea,little,hills,trees,isles,main,flat,glowLayer};
  }
  function showIsland(o,x,y,t) {
    const u=R(x)-106, v=R(y)-135;
    c.drawImage(o.image,u,v);
    for(const [X,Y,r] of o.bladesList) blades(u+X,v+Y,r,t+X,inks[1]);
    for(const [X,Y,w] of o.water) {
      for(let i=0;i<w*2;i++) {
        const offset=F(mod(t*57+i*46,137));
        const x=u+X+F(mod(i*31,w));
        rect(x,v+Y+offset,1,2+i%6,'#ffffecab');
        if(i%3===1) rect(x+sin(i*2)*4,v+Y+offset-4,1,2,'#dfffffd6');
      }
    }
    if(o.wheel)watermill(x-28,y-4,t,inks[0]);
  }
  // 風に運ばれる花、光、雪。渡り鳥の翼も少しずつ位相を変える。
  function weather(w,t,x,rail) {
    if (w===0 || w===1 || w===5) {
      for(let i=0;i<6;i++) {
        const u=mod(281+t*9-x*.063,833)-78+i*12;
        const v=rail*.38+11*sin(t*.5)+abs(i-3)*6+3*cos(t+i);
        const h=sin(t*5+i)*2;
        const k=w===0?'#256d9e':'#834676';
        line(u-4,v-h,u,v,k);
        line(u,v,u+3,v-h,k);
        pt(u+1,v+1,'#fffbdd');
      }
    }
    const count=[27,58,76,98,42,58][w], color=['#fff8a8','#ffdb5b','#88ffdf','#fffaff','#ffeabe','#fff9bc'][w];
    for(let j=0;j<count;j++) {
      const p=t*(.58+j%5*.18)+j;
      const X=R(mod(112*j+sin(j)*115-x*(.11+j%5*.1)-t*(8+j%7)+sin(p)*5,658))-9;
      const Y=R(mod(61*j+t*[3,8,-6,13,0,-4][w]+cos(p)*5,rail+57))-14;
      if(w===2 || w===4) {
        c.globalAlpha=.54+.44*sin(4*p);
        if(j%5===0)star(X,Y,1,color);
        if(w===2) {
          rect(X-1,Y-1,3,3,color+'55');
          rect(X-2,Y-2,5,5,color+'22');
        }
      }
      if(w===1 || w===0) {
        if(cos(p)<.14)continue;
        rect(X,Y,2,1,color);
        pt(X+1,Y+R(sin(p)),w===1?'#fe7446':'#d2fe84');
      } else {
        pt(X,Y,color);
        if(j%4===0 && w===3) rect(X,Y,2,2,color+'91');
      }
    }
    c.globalAlpha=1;
  }
  let cache = null, current = -1;
  function draw(ctx,{world:w=0,stage=0,x=0,t=0,rail=162,title=rail>=225 && stage===0}) {
    if(current!==w) {
      cache=build(w);
      current=w;
    }
    c=ctx;
    c.save();
    c.imageSmoothingEnabled=false;
    const {sky,curtain,cumulus,far,near,sea,little,hills,trees,isles,main,flat,glowLayer}=cache;
    const d=rail-237, s=title?0:mod(stage,3);
    c.drawImage(sky,0,R(d*.52));
    if(curtain) {
      c.globalAlpha=.82+sin(.37*t)*.18;
      tile(curtain,t*7+x*.025,d*.43-8);
      c.globalAlpha=1;
    }
    c.globalAlpha=[.96,.63,.34,.25,.24,.82][w];
    tile(cumulus,t*2.1+x*.033+s*375,d*.71);
    c.globalAlpha=1;
    tile(far,x*.04+s*289,d*.8);
    c.globalAlpha=w===0?.59:.33;
    tile(little,x*.061+s*143,d*.78+sin(t*.44)*4);
    c.globalAlpha=1;
    tile(near,x*.088+s*103,d*.82);
    c.globalAlpha=1;
    tile(sea,x*.11,rail-22);
    c.globalAlpha=.75;
    tile(flat,x*.094+t*2,rail-105);
    c.globalAlpha=.92;
    tile(hills,x*.18+s*513,rail-55);
    c.globalAlpha=1;
    if(w!==3&&w!==4) {
      c.globalAlpha=.76+.22*sin(t*.63);
      tile(glowLayer,x*.055+sin(t*.44)*13,d*.32);
      c.globalAlpha=1;
    }
    const scroll=title?sin(x*.0009)*11:x*.089;
    const islands=title?[[2,536,-14]]:[[2,243,0],[0,629,-4],[1,422,14],[1,861,-11],[1,1158,5]];
    for(const [i,X,Y] of islands) {
      const u=mod(X-scroll+106,1280)-106;
      if(u>746)continue;
      const h=168+d*(i===2?(stage===8?.25:.45):.62)+Y+sin(t*.57+X)*2;
      showIsland(i===2?main[title?2:s]:isles[i],u,h,t);
    }
    c.globalAlpha=.67;
    tile(flat,x*.24+t*4+610,rail-37);
    c.globalAlpha=1;
    tile(trees,x*.39+s*437,rail-76);
    weather(w,t,x,rail);
    c.restore();
  }
  return {draw};
})();
