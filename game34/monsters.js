/* 夜を渡る魔物。左右の翼、甲冑、角は別々の支点を持つ。 */
window.Beasts = (() => {
  'use strict';
  const {sin, cos, PI} = Math;
  const ink='#0c0b21', dark='#1c1532', purple='#482560', plum='#83386d',
    ember='#ff447c', ice='#8ceffc', glow='#fff4bc', copper='#c17241', gold='#ffc95a';
  const tiles = new Map();
  let c, hit;
  function color(x1,y1,x2,y2,...stops) {
    const g=c.createLinearGradient(x1,y1,x2,y2);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  const v=(a,b,...s)=>color(0,a,0,b,...s);
  const u=(a,b,...s)=>color(a,0,b,0,...s);
  function paint(p,f,s,w) {
    if (f) {c.fillStyle=f; c.fill(p)}
    if (s) {c.strokeStyle=s; c.lineWidth=w; c.stroke(p)}
  }
  function path(d,f,s,w=1) {paint(new Path2D(d),f,s,w)}
  function line(d,s,w=1) {path(d,null,s,w)}
  function oval(x,y,w,h,f,s,b=1) {
    const p=new Path2D();
    p.ellipse(x,y,w,h,0,0,2*PI);
    paint(p,f,s,b);
  }
  function gem(x,y,w,h,f,s,b=1) {
    c.beginPath();
    c.moveTo(x-w,y); c.lineTo(x,y-h); c.lineTo(x+w,y); c.lineTo(x,y+h);
    c.closePath();
    c.fillStyle=f; c.fill();
    if(s) { c.strokeStyle=s;c.lineWidth=b;c.stroke() }
  }
  function halo(x,y,r,hue,intensity) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,hue); g.addColorStop(.32,hue+'a2'); g.addColorStop(1,hue+'00');
    c.save(); c.globalAlpha*=Math.min(1,intensity); oval(x,y,r,r,g); c.restore();
  }
  function at(x,y,ang,fn,sx=1,sy=1) {
    c.save(); c.translate(x,y); if(ang)c.rotate(ang);
    if(sx!==1||sy!==1)c.scale(sx,sy);
    fn(); c.restore();
  }
  function mirror(fn) {fn(); at(0,0,0,fn,-1)}
  // 保持するのは関節ごとの絵。被弾時も同じ形に光を重ねる。
  function plate(id,x,y,w,h,fn) {
    let set=tiles.get(id);
    if(!set) {
      const outer=c, res=w>165||h>165?2:3;
      const art=document.createElement('canvas');
      art.width=w*res; art.height=h*res;
      c=art.getContext('2d');
      c.setTransform(res,0,0,res,-x*res,-y*res);
      c.lineCap=c.lineJoin='round';
      fn();
      const white=document.createElement('canvas');
      white.width=art.width; white.height=art.height;
      c=white.getContext('2d'); c.drawImage(art,0,0);
      c.globalCompositeOperation='source-in'; c.fillStyle='#fff2c4';
      c.fillRect(0,0,white.width,white.height);
      c=outer;
      set={art,white}; tiles.set(id,set);
    }
    c.drawImage(set.art,x,y,w,h);
    if(hit>.035) {
      c.save(); c.globalAlpha*=hit*.88; c.drawImage(set.white,x,y,w,h); c.restore();
    }
  }

  function bat(t,a) {
    const flap=sin(t*11.6);
    mirror(()=>{
      at(6,-1,flap*.45-a*.25,()=>{
        plate('batwing',-5,-30,51,48,()=>{
          path('M-3 5 Q6 -21 22 -17 Q29 -15 42 -26 Q34 -16 43 -4 Q28 -8 27 8 Q13 1 13 15 Q7 6 -3 9Z',
            v(-24,9,plum,'#a32966',purple,ink),ink,2);
          path('M0 0 Q8 -20 20 -19 Q31 -17 43 -26 Q29 -10 20 -13 Q7 -11 0 4Z',ink);
          path('M21 -16 Q36 -18 43 -4 Q32 -12 21 -13 Q28 -7 27 8 Q24 -6 19 -12 Q11 -5 13 15 Q8 -1 17 -14Z',dark);
          line('M4 -5 Q12 -20 21 -17 Q29 -15 39 -23 M21 -14 Q27 -8 27 5 M17 -12 Q12 -9 12 5',ember,.9);
          path('M17 -16 L22 -23 L23 -16 L20 -12Z',gold,ink,1);
          path('M6 0 L14 -10 L9 2Z M24 -11 Q31 -10 35 -6 L29 -7 L29 -4Z','#ff7691');
        });
      },1,.84+.15*cos(t*11.6));
    });
    plate('bat',-20,-26,40,52,()=>{
      mirror(()=>{
        path('M1 8 L6 23 L9 16 L12 19 L8 6Z',purple,ink,2);
        path('M1 -9 Q10 -10 17 -23 L14 -4 L18 0 L11 3 Q13 11 0 17Z',v(-22,15,'#733f83',ink,ink,plum),ink,2);
        path('M6 -8 L15 -18 L11 -5Z',ember);
        path('M12 10 L9 17 L6 11 M6 14 L0 23 L0 14Z',ink);
      });
      path('M-13 -2 L-8 -10 L0 -15 L8 -10 L13 -2 L10 7 L0 14 L-10 7Z',v(-16,14,plum,ink,ink),ink,1.6);
      mirror(()=>{
        path('M0 0 L10 -6 Q7 -10 4 -9 L1 -7Z',purple);
        path('M2 3 L3 0 L10 -3 Q8 5 2 3Z',ember);
        path('M2 2 L8 -1 L6 2Z M3 7 L6 6 L4 11Z',glow);
      });
      gem(0,-8,2,4,gold); gem(0,-8,1,2,glow);
    });
    if(a>.05) halo(0,2,22,ember,a);
  }

  function eye(t,a) {
    mirror(()=>{
      at(8,-2,-.12+sin(t*4)*.17-a*.38,()=>{
        plate('eyefin',-5,-27,42,53,()=>{
          path('M0 -6 Q19 -10 32 -24 Q32 -12 18 -5 L31 -8 Q29 1 20 4 L27 6 L9 19Z',
            v(-22,19,'#af62c2',purple,dark),ink,2);
          line('M5 -1 L23 -15 M7 6 L24 -3 M8 12 L19 7',gold,1.5);
          gem(25,11,2.5,5,ice,ink);
        });
      });
    });
    at(0,0,t*.68,()=>{
      plate('eyering',-40,-40,80,80,()=>{
        oval(0,0,26,26,dark,ink,3);
        oval(0,0,25,25,null,gold,1.4);
        for(let j=0;j<8;j++)at(0,0,j*PI/4,()=>{
          gem(0,25,j%2?4:6,j%2?5:11,j%2?copper:plum,ink,1.65);
          gem(0,25,2.1,j%2?2.4:6,j%2?gold:ember,gold,.85);
          oval(9.5,23,1.6,1.6,glow);
        });
      });
    });
    plate('orb',-24,-24,48,48,()=>{
      oval(0,0,21,21,v(-21,21,'#b165c6',purple,ink,plum),ink,1.9);
      line('M-17 -7 Q0 -25 17 -7 M-10 15 Q0 21 10 15',gold,1.3);
      path('M-20 0 Q0 -24 20 0 Q0 26 -20 0Z',v(-12,12,'#fa327e',glow,'#ff5e72'),ink,1.8);
    });
    at(2.6*sin(t*1.7),2+.8*sin(t*3),0,()=>{
      halo(0,0,20+10*a,ember,.34+a*.53);
      oval(0,0,9,10,ember,ink,1.4);
      gem(0,0,5-a*2,11,ink); oval(-3,-5,2.35,2.35,'#fff');
      if(a>.15) gem(0,0,1.3*a,8*a,glow);
    });
  }

  function shell(t,a) {
    mirror(()=>{
      for(let i=0;i<3;i++) at(17,6+i*4,.36*i-.34+sin(t*5-i)*.14,()=>{
        plate('shellleg',-3,-9,34,28,()=>{
          path('M0 -4 L24 -6 L29 14 L21 0 L0 5Z',purple,ink,2);
          path('M8 -3 L23 -5 L24 0 L20 -2Z',gold);
        });
      });
      at(15,-7,-.38+sin(t*20)*.26,()=>{
        plate('shellwing',-5,-17,49,32,()=>{
          path('M0 -5 L39 -14 Q37 1 8 10 L0 7Z',v(-14,10,ice,'#447999',purple),ink,1.7);
          line('M0 3 L33 -10 L10 5',ice);
        });
      });
    });
    plate('shell',-40,-40,80,74,()=>{
      oval(0,3,26,26,ink,ink,2);
      mirror(()=>{
        path('M0 -23 Q13 -22 25 -34 L23 -18 Q37 -10 32 8 L38 14 L18 12 L7 1Z',
          color(6,-15,26,15,'#9e89c2','#352c62','#7864a6','#341b4c',ink),ink,2.4);
        path('M7 -14 L22 -29 L19 -17 Q31 -9 32 4 L29 2 Q25 -9 9 -9Z',v(-28,5,glow,copper,ink,gold));
        path('M9 -9 L31 3 L23 2 L31 10 L15 6Z',dark);
        line('M4 -12 L22 -23 M12 -6 L25 0',glow,1.3);
        oval(24,-7,2.1,2.1,gold,ink);
      });
      path('M-21 5 L0 -5 L21 5 L15 18 L0 27 L-15 18Z',v(5,26,purple,ink),ink,2);
      mirror(()=>{
        path('M4 11 L21 4 L14 13 L5 15Z',ember);
        path('M4 11 L16 7 L9 12Z',glow);
      });
      path('M0 -38 L10 -21 L5 -17 L11 -7 L0 15 L-11 -7 L-5 -17 L-10 -21Z',
        u(-10,10,copper,glow,copper,plum),ink,1.85);
      gem(0,-8,6,15,purple,ink); gem(0,-9,3,8,ember);
      gem(-1,-10,1,5,glow);
    });
    mirror(()=>{
      at(15,15,-.35*a+sin(t*2)*.055,()=>{
        plate('shelljaw',-17,-5,26,29,()=>{
          path('M-3 0 L3 -3 Q10 12 -14 21 Q-5 12 -10 8Z',v(0,21,plum,ink,copper),ink,2);
          path('M0 3 Q3 10 -10 18 L-4 10Z',gold);
        });
      });
    });
    if(a>.08) halo(0,-8,29,ember,a);
  }

  function ray(t,a) {
    for(let j=0;j<2;j++) mirror(()=>{
      at(5*j,-9,.13+sin(t*2.2)*.11+.37*j,()=>{
        plate('raytail',-6,-40,16,45,()=>{
          path('M-4 1 Q5 -24 0 -37 Q10 -22 4 1Z',purple,ink,1.4);
          gem(1,-29,2,5,ice);
        });
      },1,j?.75:1);
    });
    mirror(()=>{
      at(5,1,.19*sin(t*3.8)-.26*a,()=>{
        plate('raywing',-8,-43,76,85,()=>{
          path('M-3 -14 Q22 -6 61 -36 Q46 -5 55 7 Q33 6 15 30 L12 14 L-5 12Z',
            color(6,-23,27,22,plum,'#453170',ink,'#25365b'),ink,2.4);
          path('M6 -7 Q27 -9 56 -31 Q33 -6 21 -4 L32 -5 L7 12Z',
            v(-31,12,glow,ember,purple));
          path('M14 20 Q26 6 48 3 L44 -11 L51 5 Q37 5 14 24Z',ice);
          line('M13 -3 L28 -1 L41 -7 L34 1 L18 9',ice,.9);
          for(const [x,y] of [[13,-3],[28,-1],[41,-7],[34,1],[18,9]]) gem(x,y,1.8,3.1,glow);
          gem(12,-10,4,7,plum,gold,1.1);
        });
      },1,.87+.12*cos(t*3.8));
      at(4,13,.09*sin(t*5)-a*.26,()=>{
        plate('rayhorn',-4,-11,42,44,()=>{
          path('M0 -7 Q33 -10 29 26 L21 16 Q19 6 9 8 L3 17Z',
            v(-6,23,plum,purple,ink,copper),ink,2.1);
          line('M10 -3 Q24 -2 27 17',gold,1.45);
          path('M7 1 L18 4 L14 9 L3 7Z',ice);
        });
      });
    });
    plate('ray',-28,-30,56,64,()=>{
      path('M0 -27 L9 -13 L24 1 L15 20 L0 25 L-15 20 L-24 1 L-9 -13Z',
        v(-27,24,plum,'#383664',ink),ink,1.65);
      mirror(()=>{
        path('M0 18 L2 7 L21 3 L14 12Z',ice,ink,1.7);
        path('M0 10 L9 1 L21 -2 L4 -6 L0 -21Z',u(0,22,'#67488a',ink));
        line('M1 -20 L6 -7 L16 -3',gold,1.35);
        path('M2 20 L12 16 L6 26Z',glow);
      });
      gem(0,-4,7,12,dark,gold,1.4);
      gem(0,-5,3.7,8,ember); gem(0,-6,1.5,5,glow);
    });
    halo(0,8,21+8*a,ice,.22+.52*a);
  }

  const regalia = [
    ['#61233f','#b02e47','#f7632b','#ffcc56','#674156','#f4a064'],
    ['#342367','#6233ad','#af6dff','#72f6fe','#3f3963','#bbabff'],
    ['#581445','#af1854','#ff3076','#ffe66d','#4f2d5f','#ec76bd']
  ];
  function king(t,a,stage) {
    const rank=stage>=9?2:stage>=6?1:0, id='wyrm'+rank;
    const [wine,ruby,red,fire,mauve,edge]=regalia[rank];
    const flex=sin(3.8*t);
    const metal=()=>v(-84,14,glow,gold,copper,glow,'#b45837',gold);
    if(rank===2) {
      at(0,-19,t*.12,()=>{
        plate(id+'corona',-112,-112,224,224,()=>{
          oval(0,0,91,91,'#230d3744',ink,3);
          oval(0,0,90,90,null,gold,1.6);
          oval(0,0,83,83,null,gold);
          for(let i=0;i<36;i++) at(0,0,i*PI/18,()=>{
            if(i%3) line('M0 84V89',gold,2);
            else {
              gem(0,90,5,17,wine,gold,1.6);
              gem(0,90,2,8,glow);
            }
          });
        });
      },1.37,1.08);
    }
    mirror(()=>{
      if(rank===2) {
        at(23,1,.115*sin(t*3.8-1.6)+.06*a,()=>{
          plate(id+'veil',-8,-29,157,135,()=>{
            path('M4 -13 Q60 1 134 -18 L114 0 L144 -3 Q117 5 110 35 L87 22 L98 49 Q67 39 74 79 L50 65 L44 95 L8 51Z',
              color(96,8,52,84,dark,wine,red,ruby,ink),ink,3.5);
            path('M2 8 Q67 -6 145 -8 L104 7 L118 45 Q96 17 68 18 L104 56 Q84 44 66 42 L78 94 Q55 56 24 57Z',
              v(-19,73,mauve,dark,ink),ink,2);
            line('M35 4 L126 -6 M56 4 L94 10 L110 32 M50 12 L86 39 M43 24 L69 72',edge,1.8);
            line('M48 18 L63 26 L61 34 L68 48 M31 37 L54 55',gold,1.2);
            gem(81,25,2,4,fire); gem(69,55,2,4,fire);
          });
        });
      }
      // 腕骨が先に持ち上がり、後ろの膜と爪が少し遅れてたわむ。
      at(22,-10,flex*.104-.1*a,()=>{
        plate(id+'wing',-28,-122,252,222,()=>{
          path('M-17 29 Q23 -49 67 -74 L92 -62 Q154 -106 211 -108 Q166 -62 182 -25 Q129 -31 144 26 Q103 2 105 53 Q77 24 54 75 L10 32Z',
            color(94,-100,75,54,ink,wine,red,ruby,dark),ink,4);
          path('M33 13 Q67 -25 79 -45 L54 68 L59 25 M90 -48 L93 3 L102 41 Q109 -20 90 -48 M112 -53 Q138 -44 145 -28 L139 6 L135 -19Z',
            v(-53,39,dark,wine,ruby));
          path('M100 -51 Q149 -82 199 -100 L162 -72 L157 -48 L138 -53Z M95 -52 Q129 -28 136 -16 L141 15 L117 -25Z M89 -44 L101 39 Q84 21 85 30Z',
            v(-98,30,fire,red,wine));
          // 膜に封じられた光の亀裂。
          line('M47 47 L69 14 L68 1 L83 -20 M80 17 L85 -5 L97 10 M103 -29 L126 -10 L127 0 L134 7 M138 -46 L153 -35 L157 -43 L171 -35',edge,1.5);
          path('M72 -55 Q99 -74 148 -93 Q190 -107 214 -114 Q205 -94 166 -88 L177 -85 Q142 -69 116 -65 L150 -51 Q172 -41 192 -15 Q159 -34 141 -36 L149 -41 Q127 -52 104 -52 Q142 -10 147 34 L132 17 L135 13 Q122 -26 94 -39 Q106 -8 102 15 L109 65 L95 46 Q88 31 89 11 L95 15 L82 -29 Q74 13 47 89 L48 33Z',
            v(-106,21,mauve,dark,ink),ink,2.9);
          line('M88 -56 Q147 -89 200 -106 M94 -59 Q157 -49 180 -25 M87 -53 Q133 -26 142 17 M84 -44 Q100 -12 98 8 M78 -39 Q76 -10 54 59',edge,1.45);
          path('M-19 9 Q11 -51 59 -63 L76 -85 L89 -66 L106 -52 L86 -34 L78 -23 L74 -34 Q48 -16 37 8 L21 13 L34 12 L9 41Z',
            v(-76,24,mauve,dark,ink),ink,3.3);
          path('M-12 8 Q31 -56 67 -57 L47 -42 L44 -43 L14 -8 L13 -15Z',u(0,69,dark,edge,ink));
          path('M53 -39 Q62 -76 99 -93 Q74 -69 83 -58 L90 -47 L71 -42Z',
            v(-92,-36,glow,gold,copper,ink),ink,2.2);
          path('M51 -54 L71 -67 L88 -50 L78 -34 L65 -26Z',mauve,ink,2.8);
          gem(70,-49,10,16,ink,gold,1.7); gem(70,-49,7,12,ruby);
          gem(70,-49,3,8,fire); gem(70,-52,1.5,4,glow);
          line('M6 7 L28 -24 L26 -13 L46 -29 L36 -26 L52 -42',copper,2);
          for(const [x,y] of [[67,15],[87,-5],[117,-13],[152,-52],[124,-45],[169,-68]]) {
            gem(x,y,2.3,4.9,fire);
          }
          if(rank>0) {
            path('M0 28 Q49 3 78 -1 L46 13 L58 14 L21 34 L43 32 L8 61Z',
              v(3,55,mauve,ink),ink,2.3);
            line('M10 22 L54 6 M15 31 L39 19',gold,1.7);
          }
        });
      },1,.92+.082*cos(3.8*t));
      at(28,15,.16*sin(t*3-1)-a*.19,()=>{
        plate(id+'claw',-20,-22,98,120,()=>{
          path('M-14 -19 Q44 -17 49 5 L66 3 L57 17 Q60 32 43 48 L36 66 L-4 54 L24 25 L17 23 L25 17 L-11 15Z',
            v(-14,53,mauve,dark,mauve,ink),ink,3);
          path('M18 1 L46 9 L41 18 L54 14 L47 25 L24 37 L37 21 L26 21Z',ink);
          path('M25 2 L39 6 L49 18 L44 7 L58 6 L47 12 L31 9Z',edge);
          line('M18 31 L30 41 L46 32 M14 37 L28 48 L43 42',gold,2.7);
          path('M14 42 Q44 43 41 66 L24 61 L16 70 L2 59 L-8 64 L-2 47Z',mauve,ink,2.5);
          for(let i=0;i<3;i++) at(2+i*14,i===1?61:54,-.1+.12*i,()=>{
            path('M-7 4 L2 -6 L8 8 Q4 22 -13 30 Q-3 18 -7 4Z',
              v(0,28,copper,glow,gold,glow),ink,2.2);
            line('M-4 5 L2 3 L3 12',copper,1.4);
          });
        });
      });
    });
    plate(id+'chest',-69,-54,138,196,()=>{
      path('M-52 -14 Q-62 23 -35 56 L-31 82 L-20 75 L0 131 L20 75 L31 82 L35 56 Q62 23 52 -14Z',
        v(-10,130,mauve,ink,dark,ink),ink,3);
      mirror(()=>{
        path('M3 57 L56 20 L42 42 L63 34 L47 60 L23 64 L44 65 L9 101Z',v(20,98,dark,mauve,ink),ink,2.5);
        line('M20 59 L47 48 L40 56 M16 74 L32 68',edge,1.7);
      });
      for(let i=0;i<4;i++) at(0,102-13*i,0,()=>{
        path('M-26 -18 L0 -8 L26 -18 L17 1 L0 15 L-17 1Z',
          u(-25,25,mauve,ink,ruby,ink,mauve),ink,2);
        line('M-18 -4 L0 10 L18 -4',gold,1.7);
        gem(0,1,3,6,fire);
      },.6+i*.15);
      gem(0,48,24,41,ink,gold,2);
      gem(0,49,18,28,wine,copper,1.5);
      gem(0,49,11,24,red);
      gem(0,49,6,16,fire);
      gem(0,49,2.3,11,glow);
    });
    // 頭を持ち上げ、顎の奥に光を溜める。
    const neck=-12+sin(t*3.8-.7)*3;
    at(0,neck+12*a,0,()=>{
      plate(id+'jaw',-29,-18,58,77,()=>{
        path('M-24 -11 L24 -11 L23 25 L14 39 L0 48 L-14 39 L-23 25Z',
          v(5,48,wine,ink,ruby,mauve),ink,3);
        path('M-19 3 L19 3 L16 28 L0 35 L-16 28Z',ink);
        mirror(()=>{
          path('M7 37 L14 22 L16 34Z',glow,ink,1.2);
          path('M1 38 L6 29 L9 36Z',gold,ink,1.2);
          line('M0 42 L12 38 L17 33',edge,1.2);
        });
      });
    });
    at(0,neck-12*a,.023*sin(t*1.2),()=>{
      plate(id+'head',-124,-129,248,191,()=>{
        mirror(()=>{
          path('M15 -32 Q63 -51 72 -104 Q85 -78 68 -49 L84 -58 Q76 -27 35 -14Z',
            color(21,-50,81,-20,mauve,dark,ink),ink,3);
          path('M30 -33 Q73 -58 72 -98 Q77 -66 61 -47 L66 -48 L54 -35 L56 -43Z',metal());
          path('M13 -22 Q77 -33 102 -65 L82 -28 L102 -31 L68 -9 L91 -9 L61 9 L79 12 L46 22 L53 33 L23 26Z',
            v(-61,28,mauve,ink,wine,dark),ink,3);
          path('M38 -17 L91 -49 L69 -26 L77 -27 L56 -13 L79 -14 L49 -1 L60 1 L36 9Z',
            v(-48,12,edge,wine,ruby,ink));
          line('M61 -22 L86 -39 M52 -10 L84 -24 M48 1 L73 -5 M41 11 L63 12',gold,1.5);
          path('M4 -32 Q27 -46 35 -87 L45 -71 L51 -76 L46 -42 L58 -45 L46 -17Z',
            u(7,58,dark,mauve,ink),ink,2.8);
          line('M32 -45 L37 -74 L42 -56 L46 -63',edge,1.55);
          if(rank===2) {
            path('M9 -54 Q47 -85 41 -115 Q66 -92 34 -53 L26 -30Z',metal(),ink,2.6);
            path('M31 -58 Q48 -84 46 -105 L49 -86Z',wine);
          }
        });
        path('M0 -64 L31 -43 L47 -21 L37 -6 L48 -3 L31 9 L29 25 L16 30 L0 31 L-16 30 L-29 25 L-31 9 L-48 -3 L-37 -6 L-47 -21 L-31 -43Z',
          v(-49,38,mauve,dark,ink),ink,3.2);
        mirror(()=>{
          path('M6 -4 L48 -26 L30 -5 L12 5Z',ink);
          path('M8 -1 L42 -18 Q33 -1 15 1Z',red);
          path('M10 -1 L37 -13 L27 -4Z',fire);
          gem(24,-7,1.7,5,ink);
          path('M17 6 L51 -9 L35 9 L47 9 L28 18 L19 34Z',v(-9,31,mauve,ink),ink,1.9);
          line('M23 6 L43 -3 L25 14 L32 12 L23 22',edge,1.6);
          path('M17 16 L28 15 L20 39Z',glow,ink,2);
          path('M0 -7 L17 -35 L48 -37 L33 -27 L52 -30 L10 -6Z',
            v(-37,-5,mauve,dark,edge),ink,2);
          line('M6 -7 L28 -24 L38 -24',gold,1.6);
        });
        path('M0 -104 L14 -75 L25 -87 L23 -61 L37 -64 L20 -36 L0 -21 L-20 -36 L-37 -64 L-23 -61 L-25 -87 L-14 -75Z',
          metal(),ink,3);
        path('M-27 -57 L-14 -48 L0 -85 L14 -48 L27 -57 L0 -29Z',wine,ink,1.5);
        gem(0,-51,12,26,ink,gold,2);
        gem(0,-51,7,19,ruby); gem(0,-51,4,13,fire); gem(0,-54,2,7,glow);
        gem(0,-17,11,17,mauve,ink,1.8); gem(0,-17,4,9,gold);
        if(rank>0) gem(0,-109,5,12,fire,ink,1.5);
        path('M0 -6 L13 5 L20 21 L14 28 L0 32 L-14 28 L-20 21 L-13 5Z',u(-20,20,ink,mauve,dark,mauve,ink),ink,2);
        mirror(()=>{
          path('M5 21 Q6 13 15 15 L11 21Z',ink);
          path('M4 29 L13 28 L8 36Z',glow,ink);
          line('M0 3 L8 8 L13 12',edge,1.45);
        });
      });
      mirror(()=>halo(24,-7,17,red,.42+.52*a));
    });
    if(a>.04) {
      const y=neck+33;
      halo(0,y,48,red,a);
      halo(0,y,28,fire,a);
      oval(0,y,11*a,10*a,glow);
      for(let i=0;i<9;i++){
        const q=(i*.38+t*2)%1, f=i*2.4+t*1.4;
        gem(cos(f)*q*55,y+sin(f)*q*32,2.3*a,5*a,fire);
      }
    }
  }
  const painters={bat,eye,shell,ray,king};
  function draw(ctx,k,x,y,scale,t,stage,flash=0,windup=0) {
    c=ctx; hit=Math.min(1,Math.max(0,flash))**2*(k==='king'?.42:1);
    const a=Math.min(1,Math.max(0,windup));
    c.save(); c.translate(x,y); c.scale(scale,scale);
    if(a>.02 && k!=='king') halo(0,0,58,ember,.61*a);
    painters[k](t,a,stage);
    c.restore();
  }
  return {draw};
})();
