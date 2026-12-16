// 星空・大気・居住環。遠景は初回にのみ描き込み、以降は視差と灯火を動かす。
(() => {
  'use strict';

  const TAU = 2 * Math.PI, W = 1280, H = 720;
  const {sin, cos, sqrt, min, max, floor, exp, PI} = Math;
  const sat = x => min(1, max(0, x));
  const mod = (x, m) => (x % m + m) % m;
  const ease = x => (x = sat(x), x * x * (3 - 2 * x));
  const rng = seed => () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  const random = rng(20261215);
  const cache = {};
  function plate(name, w, h, draw) {
    if (!cache[name]) {
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      draw(cv.getContext('2d'));
      cache[name] = cv;
    }
    return cache[name];
  }
  function box(c, color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function gradient(g, stops) {
    for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
    return g;
  }
  function pool(c, x, y, r, stops) {
    box(c, gradient(c.createRadialGradient(x, y, 0, x, y, r), stops), x-r, y-r, 2*r, 2*r);
  }
  function haze(c, x, y, radius, color) {
    pool(c, x, y, radius, [0, color, 1, color.slice(0,7) + '00']);
  }
  function poly(c, col, p) {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  function line(c, color, width, x, y, dx, dy) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + dx, y + dy);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  // 周期的な値ノイズ。恒星間雲と海面の雲を異なる歪みで合成する。
  const lattice = Float32Array.from({length: 65536}, random);
  function noise(x,y) {
    const i = floor(x), j = floor(y) & 255;
    x -= i;
    y -= floor(y);
    const a = x*x*(3-2*x), b = y*y*(3-2*y);
    const k = i & 255, l = (i+1) & 255;
    const p = j<<8, q = (j+1 & 255)<<8;
    return (lattice[p+k]*(1-a) + lattice[p+l]*a)*(1-b) +
           (lattice[q+k]*(1-a) + lattice[q+l]*a)*b;
  }
  function fractal(x, y) {
    return .48*noise(x, y) + .246*noise(2*x+31, 2*y) + .134*noise(4*x, 4*y+21) +
      .082*noise(8*x, 8*y) + .041*noise(16*x, 16*y) + .017*noise(32*x, 32*y);
  }
  function starfield() {
    return plate('stars', 1600, 900, c => {
      const w = 640, h = 360;
      const low = document.createElement('canvas');
      low.width = w;
      low.height = h;
      const g = low.getContext('2d'), img = g.createImageData(w,h), d = img.data;
      const roll = rng(700);
      let p = 0;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const x = i*.01, y = (j+i*.47)*.015;
          const f = fractal(x, y+.4*noise(2*x, y));
          const v = fractal(x+9*f, y*1.7 + 3*f);
          const t = (f + .28*v + .025*roll());
          const band = 1 / (1+11*(y-4.05+.34*v)**2) + .5 / (1+7*(y-3.2-f)**2);
          const t4 = t*t*t*t;
          const b = t4*((.12 + .6*v) + t * band * 3.7) * ease(.75 + .5*(v-f)) * (.56+.43*ease(x/2.6));
          const k = (roll()-.5)*4;
          d[p++] = 4 + b*(32 + 39*v) + k;
          d[p++] = 8 + 13*f + b*(138 - 109*v) + k;
          d[p++] = 24 + 27*f + b*164 + k;
          d[p++] = 255;
        }
      }
      g.putImageData(img,0,0);
      c.drawImage(low,0,0,1600,900);
      // 密度の違う、銀河面と単独星
      const palette = ['#aed7ff','#f5cdaa','#b4cbff','#c7ebff','#fffff9'];
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 7200; i++) {
        const x = roll()*1600;
        const y = i > 3900 ? roll()*900 : 661 - .47*x + (roll()+roll()+roll()-1.5)*151;
        const a = roll(), b = roll(), s = .54 + a**8 * 1.6;
        const col = palette[floor(roll()*5)];
        c.globalAlpha = .11+.81*b;
        if (a > .958 && b > .45) haze(c, x, y, s*2.5, '#4189ff8c');
        box(c, col, x-s/2, y-s/2, s, s*.88);
        if (a>.996 && b>.5) {
          line(c, '#9ddaff99', .6, x-6,y, 12,0);
          line(c, '#abdcff99', .7, x,y-4, 0,8);
        }
      }
    });
  }

  // 地平線。雲を周縁で圧縮し、低い太陽で照らした上面・影・都市の灯りを重ねる。
  const R = 1996, CX = 1070, CY = 2433;
  const horizon = x => CY-sqrt(R*R-(x-CX)*(x-CX));
  function weatherMap() {
    const field = new Float32Array(513*513);
    for (let i=0; i<512; i++) {
      for (let j=0; j<512; j++) {
        // 境界の2格子だけ反対側の値と補間し、継ぎ目を消す。
        const x=i/32, y=j/32, a=ease((x-14)/2), b=ease((y-14)/2);
        let v = fractal(x,y);
        if (a) v += a*(fractal(x-16,y)-v);
        if (b) {
          let w = fractal(x,y-16);
          if (a) w += a*(fractal(x-16,y-16)-w);
          v += b*(w-v);
        }
        field[i+j*513] = v;
      }
    }
    for (let j=0;j<512;j++) field[j*513+512] = field[j*513];
    field.set(field.subarray(0,513),512*513);
    return (x,y) => {
      x*=32; y*=32;
      const i=floor(x), j=floor(y), k=(i&511)+(j&511)*513;
      x-=i; y-=j;
      return (field[k]*(1-x)+field[k+1]*x)*(1-y) + (field[k+513]*(1-x)+field[k+514]*x)*y;
    };
  }
  function planet() {
    return plate('planet', 1600, 605, c => {
      const img = c.createImageData(1600,605), d = img.data;
      const roll = rng(224), weather = weatherMap();
      for (let i=0; i<1600; i++) {
        const x = i-112, h = horizon(x)-321;
        const light = exp(-((x-621)**2) / 122000);
        for (let j=floor(h)-86; j<605; j++) {
          const depth = j-h, p = (i+j*1600)*4;
          if (depth < 0) {
            const ray = .29*exp(depth/24) + .44*exp(depth/8) + .85*exp(depth/1.75);
            d[p] = 26 + 179 * exp(depth/4);
            d[p+1] = 121 + 143 * exp(depth/7);
            d[p+2] = 255;
            d[p+3] = ray*255;
            continue;
          }
          const y = sqrt(depth*2780);
          const lon = (x-.24*y)/236, lat = y/214;
          const a = weather(lon,lat);
          const coast = weather(lon*2.1+3.7*a, lat*2.1+1.8*a);
          const land = sat((coast-.53)*13);
          const curl = noise(lon*3, lat*2)-.5;
          const belt = weather(lon*2 + curl*.7, lat*2.2+lon*.48+2.6*a);
          const broad = weather(lon*4.6 + 3.5*belt, lat*6-2*belt+2*a);
          const cloud = ease((.46*belt+.54*broad + roll()*.048 - .436)*4.15);
          const shadow = (broad-.45)*.24;
          const at = exp(-depth/68), sky = exp(-depth/12), rim = exp(-depth/2.8);
          const shine = (.32+.68*light)*(.55+.45*at);
          const white = (cloud+shadow)*shine;
          const glint = (1-land)*light*(.21+.79*at)*(.35 + .65*belt);
          const city = land * sat((a-.31)*6) * sat((.68-coast)*13) * (1-cloud) * (1-at) * (1-light*.65);
          const lamp = city * sat((roll()+.7*noise(lon*38,lat*32)-1.315)*8);
          const grit = (roll()-.5)*5;
          d[p]   = 4 + grit + 13*at + 40*sky + 154*rim + 17*glint + 168*white + 238*lamp;
          d[p+1] = 11 + grit + 61*at + 72*sky + 125*rim + 64*glint + 9*land + 168*white + 176*lamp;
          d[p+2] = 41 + grit + 110*at + 66*sky + 81*rim + 106*glint - 7*land + 144*white + 60*lamp;
          d[p+3] = 255;
        }
      }
      c.putImageData(img, 0, 0);
    });
  }

  function sun(c, x, y, s, t, warm = false) {
    c.save();
    c.translate(x, y);
    c.scale(s,s);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha *= .93+.07*sin(1.22*t);
    pool(c, 0,0, 358, warm
      ? [0,'#ffbd93',.15,'#ff794fba',.48,'#ff443d4d',1,'#e4225e00']
      : [0,'#9dbdee',.18,'#596aba85',.53,'#2354d34a',1,'#2671fc00']);
    c.save();
    c.rotate(-.225);
    c.scale(1,.16);
    haze(c,0,0,370,'#729bff7d');
    c.restore();
    pool(c, 0, 0, 162, [0,'#ffffd3',.17,'#ffae58d1',.5,'#ff782650',1,'#ff4c1800']);
    c.globalCompositeOperation = 'source-over';
    pool(c, 0, 0, 116, [0,'#ffffff',.12,'#ffffe7',.24,'#ffdbacb9',.47,'#ff9b616b',1,'#ff621800']);
    c.globalCompositeOperation = 'lighter';
    const f = rng(241);
    for (let i=0; i<16; i++) {
      c.save();
      c.rotate((i/16+f()*.029)*TAU + sin(t*.12)*.016);
      const l = 65+f()**4*232;
      poly(c, gradient(c.createLinearGradient(0,0,l,0), [0,'#ffffb990',1,'#ff986100']), [0,-1.8,l,0,0,1.8]);
      c.restore();
    }
    c.scale(1,.044);
    haze(c,0,0,375,'#ffcc8cb8');
    c.scale(1,.23);
    haze(c,0,0,610,'#ffcf82a6');
    c.restore();
  }
  function streak(c, x,y, dx,dy, w, color, opacity) {
    const g = gradient(c.createLinearGradient(x,y,x+dx,y+dy), [0, color, 1, color+'00']);
    c.save();
    c.globalAlpha *= opacity;
    line(c,g,w,x,y,dx,dy);
    c.restore();
  }
  function title(c,t) {
    const f = rng(912);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i=0; i<33; i++) {
      const length = 90+380*f(), x = mod(f()*1700+t*(i%5+3)*3,1750)-32, y = f()*800-x*.47;
      const col = i%5 === 2 ? '#ffa779' : '#94ceff';
      const a = .25+.13*sin(.68*t+i*2.09);
      streak(c,x,y,-length,length*.47,.4+f()*.93,col,a);
      if (i%5===2) haze(c,x,y,4,col+'a0');
    }
    for (let i=0; i<4; i++) {
      const u = mod(.14*t+i*.25,1), x = 2020*u-276;
      const l = 320 + 166*f();
      const y = 260 + f()*550 - .47*x;
      const col = i%2 ? '#ffa64e' : '#4894ff';
      haze(c,x,y,13,col+'b9');
      streak(c,x,y,-l,.47*l,5,col,.27);
      streak(c,x,y,-.88*l,.47*l*.88,1.46,col,.9);
      streak(c,x,y,-.55*l,.47*l*.55,.88,'#fffaf0',1);
    }
    c.restore();
    c.save();
    c.translate(0,4*sin(t*.122));
    c.drawImage(planet(), -112,321);
    sun(c,620,horizon(620)-2,1,t);
    c.restore();
  }

  // 居住環を斜め上から投影。遠側内壁、軸港とスポーク、手前外壁の順で重ねる。
  const at = (a,r,z) => [r*cos(a), r*.35*sin(a)-z];
  function wall(c, color, a,b, r,s, z,w) {
    poly(c,color,[...at(a,r,z),...at(b,r,z),...at(b,s,w),...at(a,s,w)]);
  }
  function hub(c) {
    for (let i=0; i<10; i++) {
      const a = i*TAU/10+.3;
      const x = cos(a), y = .35*sin(a);
      for (const h of [-22,16]) {
        line(c,'#111833',17,0,-h,600*x,600*y);
        line(c,'#414969',8,0,-h-4,600*x,600*y);
        line(c,'#8193ac',2,0,-h-8,600*x,600*y);
      }
      for (let j=2; j<11; j++) {
        const r=j*53;
        line(c,'#1c2545',4,x*r,y*r+18,x*53,y*53-32);
        line(c,'#515778',3,x*r,y*r-12,x*53,y*53+32);
        line(c,'#253053',7,x*r,y*r-15,0,36);
        box(c,'#9ddaff',x*r,y*r-15,5,2);
      }
    }
    const g = gradient(c.createLinearGradient(-147,0,147,0), [
      0,'#8796a4',.12,'#505e7e',.42,'#283458',.7,'#121d3a',1,'#536788'
    ]);
    const decks = [[19,57],[46,25],[79,29],[98,9],[68,36],[108,41],[145,67],
                   [125,17],[149,24],[100,54],[86,42],[49,82],[32,50],[12,123]];
    let z=decks.reduce((t,d)=>t+d[1],-279);
    for (const [r,h] of decks.reverse()) {
      z-=h;
      box(c,g,-r,z,r*2,h);
      c.beginPath();
      c.ellipse(0,z+h,r,r*.35,0,0,TAU);
      c.fillStyle=g;
      c.fill();
      c.beginPath();
      c.ellipse(0,z,r,r*.35,0,0,TAU);
      c.fillStyle='#485779';
      c.fill();
      c.strokeStyle='#8497b9';
      c.lineWidth=1.8;
      c.stroke();
      for (let i=0; i<26; i++) {
        const a=PI*i/26, b=a+PI/26;
        if (i%4===0 && h>20) wall(c,'#3b496b',a,a+.055,r,r,-z,-z-h);
        wall(c,'#0e1937',a,b,r,r,-z-h*.33,-z-h*.33-4);
        if (i%3===0) wall(c,'#60b4ec',a,b-.03,r,r,-z-h*.33-1,-z-h*.33-3);
      }
    }
    line(c,'#a6c6e2',4,-6,-347,0,70);
    line(c,'#576ca3',2,5,-380,0,102);
  }
  function habitat(lit) {
    return plate(lit?'lit':'ring',1600,930,c=>{
      c.translate(800,465);
      const roll=rng(9176);
      for (let i=-64;i<64;i++) {
        if (i===0) {
          c.save();
          if (lit) c.globalCompositeOperation='destination-out';
          hub(c);
          c.restore();
        }
        const a=i*PI/64, b=a+PI/64, r=i<0?568:741, k=cos(a);
        if (!lit) {
          const m = 54-27*k+roll()*14;
          wall(c,'#101b37',a,b,r,r,51,-66);
          wall(c,`rgb(${m-18} ${m} ${m+28})`,a,b-.001,r,r,43,-54);
          wall(c,'#283357',a,b,r,r,21,-26);
          wall(c,'#0c1635',a,b,r,r,13,-18);
          for (const z of [-59,-41,26,47]) {
            wall(c,'#91a1bc',a,b,r,r,z+2,z);
            wall(c,'#08162b',a,b,r,r,z,z-8);
          }
          wall(c,'#192844',a,b,566,742,51,51);
          wall(c,i%4===0?'#617091':'#4b5875',a,b-.002,568,739,51,51);
          wall(c,'#304565',a+.001,b-.004,578,731,52,52);
          wall(c,'#121b39',a,b,609,686,53,53);
          wall(c,'#255887',a+.002,b-.002,614,681,53,53);
          wall(c,'#4592b4',a+.001,b-.002,616,629,53,53);
          wall(c,'#7491b0',a,b,572,575,55,55);
          wall(c,'#132445',a,b,720,727,55,55);
          wall(c,'#839cb6',a,b,728,732,55,55);
          if (i%4===0) {
            const d = i%16===0?74:20;
            const side = k>0 ? a : b;
            poly(c,'#394867',[...at(side,r,61+d),...at(side,659,61+d),...at(side,659,51),...at(side,r,42)]);
            wall(c,'#25304e',a,b,r,r,61+d,-74);
            wall(c,'#6c809b',a,a+.006,r,r,60+d,-60);
            wall(c,'#6b7b91',a,b,r,659,61+d,61+d);
            wall(c,'#16213f',a+.007,b-.007,r,r,44,-36);
            for (const z of [-22,-16,-10,31]) wall(c,'#46678e',a+.007,b-.007,r,r,z,z-2.5);
            line(c,'#91aabe',2,...at(a,r,d+60),0,-d*.72);
            box(c,'#ff7559',...at(a,r,d+60+d*.72),3,4);
          }
        }
        if (i%4===0) continue;
        for (let j=0;j<6;j++) {
          const f=a+.002+j*.0074;
          for (const z of [-36,-9,-3,4,11,33]) {
            const hasLight=roll();
            if (lit && hasLight<.67)
              wall(c,hasLight<.24?'#fff8c5':'#ffb458',f,f+.006,r,r,z,z-3.6);
            if (!lit && hasLight<.18)
              wall(c,'#5eb2df',f,f+.006,r,r,z,z-3);
          }
        }
        if (lit) {
          wall(c,'#ff8a485c',a,b,r,r,24,-27);
          wall(c,'#ffedb4',a,b-.002,616,622,53,53);
          wall(c,'#ffbf66',a,b-.002,684,688,53,53);
          haze(c,...at((a+b)/2,r,0),58,'#ff922934');
        }
      }
    });
  }
  function station(c,x,y,s,angle,lights=0) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.scale(s,s);
    c.drawImage(habitat(false),-800,-465);
    if (lights>0) {
      c.globalCompositeOperation='lighter';
      c.save();
      c.beginPath();
      c.rect(-800,-465,1600*lights,930);
      c.clip();
      c.drawImage(habitat(true),-800,-465);
      c.restore();
      if (lights<1) {
        const xx=1600*lights-800;
        for (const sign of [1,-1]) {
          const r = sign<0 ? 568 : 741;
          if (xx>-r && xx<r) haze(c,xx,sign*sqrt(r*r-xx*xx)*.35,105,'#ffb44388');
        }
      }
    }
    c.restore();
  }
  // 遠方の艦隊。深度ごとに移動量、噴射、砲撃の間隔と残光をずらす。
  function vessel(enemy) {
    return plate(enemy?'picket':'carrier',520,184,c=>{
      c.translate(215,94);
      const hull = enemy?'#564054':'#34476c', back='#10182d', edge=enemy?'#b38b91':'#8299af';
      const lamp = enemy?'#ff9c67':'#77cdfc', roll=rng(141);
      poly(c,back,[-157,-31,-87,-30,-60,-47,-18,-41,13,-24,173,-24,205,-14,236,-12,
        253,-29,281,-30,275,-1,215,14,115,21,55,44,-27,44,-66,33,-145,39]);
      poly(c,hull,[-148,-30,-42,-38,18,-23,172,-23,203,-11,165,-6,-128,3]);
      poly(c,edge,[-151,-30,-55,-42,15,-24,178,-23,161,-18,6,-20,-47,-33,-157,-23]);
      poly(c,hull,[27,19,65,12,221,5,244,-10,273,-13,221,13,137,25,73,27,48,42,32,42]);
      poly(c,hull,[236,-11,251,-30,282,-33,276,-16]);
      poly(c,edge,[241,-16,251,-30,282,-33,279,-28,257,-26]);
      poly(c,hull,[116,-3,171,-11,207,-13,218,-9,191,-2]);
      poly(c,hull,[-110,-12,-66,-22,61,-16,47,9,9,25,-81,25]);
      poly(c,edge,[-116,-14,-55,-26,61,-19,35,-15,-60,-20]);
      if (!enemy) {
        poly(c,hull,[-76,-34,-86,-62,-77,-68,-52,-68,-45,-51,2,-45,36,-20]);
        poly(c,hull,[-96,-72,-23,-70,-31,-61,-88,-62]);
        box(c,edge,-96,-73,72,3);
        box(c,back,-90,-69,62,4);
        line(c,edge,1,-37,-72,-2,-17);
        line(c,edge,2,-71,-60,0,-31);
        for (let i=0;i<10;i++) box(c,lamp,-86+i*6,-68,3,2);
        for (let i=0;i<3;i++) {
          const x=i*46+45;
          box(c,back,x,-30,22,10);
          box(c,edge,x,-32,16,3);
          line(c,edge,1.6,x+20,-27,36,-8);
          line(c,back,2,x+20,-25,36,-7);
        }
      } else {
        poly(c,hull,[-139,-22,-208,-91,-117,-77,-42,-33,-4,-27]);
        poly(c,edge,[-208,-91,-117,-77,-34,-32,-126,-73]);
        poly(c,hull,[-98,32,-179,82,-113,75,-35,39]);
        poly(c,back,[-160,-73,-114,-63,-58,-34,-103,-42]);
      }
      for (let i=0;i<72;i++) {
        const x=roll()*287-112, y=roll()*22-13;
        box(c,roll()<.6?back:edge,x,y,roll()*19,roll()*3);
        if (roll()<.61) box(c,lamp,x,y,2.7,1.2);
      }
      for (let i=0;i<14;i++) {
        box(c,hull,-76+i*7,32,4,6);
        box(c,'#ffe8ac',-34+i*7,16,3.8,1.8);
      }
      for (let j=0;j<3;j++) {
        const y=-44+j*32, x= -154+(j===1?-20:0);
        poly(c,back,[x,y-5,x+56,y-5,x+98,y+15,x+64,y+29,x,y+29]);
        poly(c,hull,[x,y-5,x+56,y-5,x+98,y+15,x+7,y+15]);
        box(c,edge,x,y-4,60,4);
        box(c,lamp,x+42,y-2,3,11);
        box(c,lamp,x-1,y,4,22);
        for (let k=0;k<5;k++) box(c,back,x+11+k*5,y+4,3,12);
      }
    });
  }
  function carrier(c,x,y,s,angle,t,enemy=false) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.scale(enemy?-s:s,s);
    c.drawImage(vessel(enemy),-215,-94);
    c.globalCompositeOperation='lighter';
    const color=enemy?'#ff5a36':'#439fff';
    for (let j=0;j<3;j++) {
      const yy=-34+32*j, xx=-154+(j===1?-20:0);
      const dx=-190-12*sin(t*31+j);
      streak(c,xx,yy,dx,0,11,color,.48);
      streak(c,xx,yy,dx*.76,0,4,'#c8edff',.76);
      haze(c,xx,yy,39,color+'aa');
    }
    c.restore();
  }
  function pastBattle(c,x,y,r,time) {
    if (time<0 || time>3.1) return;
    c.save();
    c.translate(x,y);
    c.scale(r,r);
    c.globalCompositeOperation='lighter';
    const glow=1-ease(time/3);
    c.globalAlpha*=glow;
    haze(c,0,0,92+time*76,'#ff6b33b4');
    if (time<.45) {
      c.save();
      c.scale(1,.07);
      haze(c,0,0,387*(1-time/.46),'#ffb065cd');
      c.restore();
    }
    const roll=rng(7182);
    for (let i=0;i<23;i++) {
      const a=roll()*TAU, l=roll()*134, d=l*sqrt(time);
      const xx=cos(a)*d, yy=sin(a)*d;
      line(c,'#ffad64',2,xx,yy,-xx*.16,-yy*.16);
      if (l<75) haze(c,xx,yy,roll()*40+19,'#ff7936cd');
    }
    c.restore();
  }
  function ferry(c,x,y,s) {
    const ship=plate('ferry',360,100,g=>{
      poly(g,'#172540',[54,14,259,11,294,31,345,42,348,55,271,79,82,91,54,69]);
      poly(g,'#64728e',[66,8,273,8,322,44,235,49,201,36,61,37]);
      poly(g,'#afb6c8',[66,8,273,8,278,12,61,14]);
      poly(g,'#3a4f69',[66,32,230,31,252,51,345,42,317,67,62,77]);
      poly(g,'#172540',[225,43,269,43,293,31,320,37,312,43,277,47]);
      box(g,'#78c6ef',284,39,28,3);
      for (let i=0;i<7;i++) {
        const u=62+i*24;
        box(g,'#132441',u,28,21,47);
        box(g,'#344b65',u,42,21,28);
        box(g,'#62718d',u,42,21,5);
        box(g,'#172441',u+4,8,2,22);
        for (let k=0;k<3;k++) {
          box(g,'#ffbb64',u+3+k*6,31,3,3);
          box(g,'#ffdb94',u+3+k*6,37,3,2);
          box(g,'#75ccf4',u+3+k*6,62,3,3);
        }
      }
      for (let y=14;y<90;y+=29) {
        box(g,'#172441',32,y,51,25);
        box(g,'#446986',32,y,51,8);
        box(g,'#8b9ebe',32,y,53,3);
        box(g,'#91d7f9',30,y+4,4,17);
      }
    });
    c.save();
    c.translate(x,y);
    c.rotate(-.16);
    c.scale(s,s);
    c.drawImage(ship,-180,-50);
    c.globalCompositeOperation='lighter';
    for (let j=0;j<3;j++) {
      const yy=-24+29*j;
      haze(c,-149,yy,37,'#6db5ffad');
      streak(c,-149,yy,-131,0,6,'#69bffa',.68);
    }
    c.restore();
  }
  function armada(c,t,u,quality) {
    c.save();
    for (let i=quality?18:10;i>=0;i--) {
      const enemy=i%3===2;
      const s=1/(2.14+.57*i);
      const progress=mod(271*i+941-u*(58+200*s)*(enemy?1.52:1),2060);
      const x=progress-337;
      if (x<-310 || x>1560) continue;
      const y=118+mod(i*313,486)+59*sin(i*3+u*.13);
      const f=mod(u+i*.917,6.8);
      const fall=(670+mod(i*187,651)-x)/(58+200*s);
      const wreck=i%4===1 && !enemy && fall>0;
      c.globalAlpha=(.31+.92*s)*(wreck?1-ease(fall/1.63):1);
      carrier(c,x,y,s,(enemy ? .18 : -.12)+(wreck?fall*.17:0),t,enemy);
      if (f<1.65) {
        const d=f*851*(enemy?-1:1);
        c.globalAlpha=.34*(1-f/1.65);
        for (let j=0;j<3;j++) {
          const a=enemy ? .25 : -.18, m=d*(1-j*.021);
          streak(c,x+m,y-22*s+m*a+11*j,-m*.64,-m*a*.64,1.2,
            enemy?'#f79881':'#7ccbf8',.95);
        }
      }
      if (wreck) {
        c.globalAlpha=.61;
        pastBattle(c,x-18,y,1.3*s,fall);
      }
    }
    c.globalAlpha=.91;
    const X=mod(1008+u*94,2240)-473;
    for (let i=0;i<3;i++) ferry(c,X+i*132,550+i*56-X*.12,.42-i*.05);
    c.restore();
  }

  function moon() {
    return plate('moon',540,540,c=>{
      c.translate(270,270);
      c.beginPath();
      c.arc(0,0,248,0,TAU);
      c.clip();
      box(c,gradient(c.createLinearGradient(-149,215,124,-147),
        [0,'#f8cab6',.27,'#b87577',.59,'#734a6a',1,'#321f47']),-264,-264,528,528);
      const roll=rng(328);
      for (let j=0;j<3400;j++) {
        const x=roll()*500-250, y=roll()*500-250;
        const k=max(.05,sqrt(max(0,1-(x*x+y*y)/61504)));
        const r=j<180?29*roll():roll()*5;
        const a=Math.atan2(y,x);
        c.beginPath();
        c.ellipse(x,y,r*k,r,a,0,TAU);
        c.fillStyle='#ffbbaf27';
        c.fill();
        c.beginPath();
        c.ellipse(x+r*k*.15,y-r*k*.2,r*k,r,a,0,TAU);
        c.fillStyle='#100a2966';
        c.fill();
      }
      pool(c,52,-71,380,[0,'#120d25',.67,'#120d25fe',.73,'#1d102aec',.78,'#381d356a',.96,'#421f3300']);
      pool(c,0,0,248,[0,'#81345a00',.96,'#81345a00',1,'#d7858739']);
    });
  }
  function eclipse(c,t,u) {
    c.save();
    const x=849-237*sin(u*.021), y=155-56*sin(u*.02);
    c.translate(x,y);
    c.scale(1.22,1.22);
    haze(c,-120,168,612,'#ca3d659e');
    haze(c,-112,200,237,'#ff694698');
    sun(c,-127-32*sin(u*.029),204,.79,t,true);
    c.drawImage(moon(),-270,-270);
    c.restore();
  }
  function latticeTower() {
    return plate('tower',475,1100,c=>{
      const roll=rng(8172);
      c.translate(230,0);
      for (let j=0;j<2;j++) {
        c.save();
        if (j) c.scale(-1,1);
        for (let i=0;i<14;i++) {
          const y=i*88;
          line(c,'#13172e',13,7,y,99,85);
          line(c,'#35324b',3,7,y-6,99,85);
          box(c,'#0b1022',89,y,16,94);
          box(c,'#44415a',99,y,4,94);
          box(c,'#27324b',4,y-9,108,10);
        }
        for (let i=0;i<4;i++) {
          const y=i*292+29;
          poly(c,'#131425',[8,y-14,142,y-31,173,y+45,115,y+157,26,y+178]);
          poly(c,'#34314b',[129,y-27,152,y-29,174,y+32,145,y+29]);
          poly(c,'#4c4a67',[15,y-6,128,y-27,147,y-23,110,y-18,45,y+3,29,y+16]);
          box(c,'#1e2239',36,y+19,62,103);
          box(c,'#3d4157',44,y+18,38,103);
          for (let k=0;k<10;k++) {
            box(c,'#18182c',47,y+30+k*9,64,6);
            box(c,'#ff9d63',131,y-9+k*5,6,2);
          }
          if (i%2===0) {
            box(c,'#222a42',95,y+39,126,27);
            box(c,'#64617a',95,y+39,126,3);
            box(c,'#171e31',210,y+62,8,126);
            box(c,'#171e31',185,y+62,5,77);
            box(c,'#ffa36f',210,y+181,8,5);
          }
          for(let k=0;k<21;k++) {
            box(c,'#9399b65c',43+roll()*74,y+roll()*42,roll()*13,roll()*7);
          }
        }
        c.restore();
      }
      box(c,'#090d1e',-34,0,68,1100);
      box(c,'#292638',-15,0,30,1100);
      box(c,'#534457',-14,0,5,1100);
    });
  }
  function tower(c,x,y,s,angle) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.scale(s,s);
    c.drawImage(latticeTower(),-230,-550);
    c.restore();
  }
  function approach(c,t,u) {
    haze(c,1010,400,1080,'#b94147cf');
    haze(c,990,518,670,'#fb73369c');
    c.save();
    c.translate(0,431);
    c.rotate(-.18);
    const start = -mod(u*59,727)-280;
    for (let j=0;j<5;j++) {
      const x=start+727*j;
      line(c,'#281b30',21,x,13,727,0);
      line(c,'#553341',3,x,5,727,0);
      for (const y of [-76,103]) {
        line(c,'#281b30',12,x,y,727,0);
        line(c,'#8b5161',3,x,y-6,727,0);
        for (let k=0;k<9;k++) {
          line(c,'#281b30',8,x+k*81,y,81,y===103?-90:89);
          line(c,'#281b30',6,x+k*81,y,0,y===103?-90:89);
          box(c,'#fcad6f',x+k*81,y-4,12,3);
          box(c,'#a16e57',x+k*81,10,4,8);
        }
      }
    }
    for (let j=0;j<5;j++) tower(c,start+727*j,0,1.07,0);
    c.restore();
    for (let i=0;i<4;i++) {
      const X=mod(713*i-u*157,1872)-324;
      const Y=46+i*206;
      carrier(c,X,Y,.26+.09*i,-.14,t,true);
    }
  }
  function orbit(c,t,u,quality) {
    const x=67-min(230,u*3);
    c.drawImage(planet(), x-112,254+u*3);
    sun(c,620+x, horizon(620)-68+u*3,.74,t);
    if (quality) {
      c.save();
      c.globalAlpha=.67;
      for (let i=0;i<5;i++) {
        carrier(c,mod(i*121+412+u*13,1660)-185,117+mod(227*i+u*.8,332),.138+i*.02,-.19,t);
      }
      c.restore();
    }
  }
  function dusk(c,t,u) {
    const s=ease(u/11);
    c.drawImage(planet(),-166,383-94*s);
    haze(c,477,531,790,'#f15236a6');
    haze(c,966,-48,870,'#33225bb6');
    station(c,899-44*s,250-15*s,.42+s*.12,-.25-.053*s,ease((u-2)/6));
    sun(c,505,588-94*s,.86,t,true);
    c.save();
    c.globalAlpha=.76;
    for (let i=0;i<3;i++) {
      ferry(c,mod(i*137+730+u*18,1670)-197,621-i*43-37*sin(u*.05),.20-i*.026);
    }
    c.restore();
  }
  function debris(c,t,fast,quality) {
    const roll=rng(113), n=quality?76:37;
    c.save();
    for (let i=0;i<n;i++) {
      const f=roll(), x=mod(1490*roll()-t*(52+f*f*(fast?360:210)),1490)-85;
      const y=696*roll()+12;
      const s=.3+f*f*2;
      box(c,'#d8eeff80',x,y,s*(fast?3:1.7),s*.55);
      if (i<11 && fast) {
        const h=roll()*34+7;
        c.save();
        c.translate(x+49,y);
        c.rotate(1.62*i+t*.64);
        c.scale(.022*h,.022*h);
        poly(c,'#11182e',[-19,-5,-7,-12,14,-12,19,3,6,7,-2,3,-14,6]);
        poly(c,'#556182',[-19,-5,-7,-12,14,-12,4,-9,-8,-8]);
        box(c,'#293551',-8,-7,19,5);
        c.restore();
      }
    }
    c.restore();
  }
  function pinpoints(c,t,quality) {
    const roll=rng(914);
    c.save();
    for (let i=0;i<(quality?166:81);i++) {
      const x=mod(roll()*1280-t*(17+roll()*26),1280);
      const y=roll()*720;
      const a=.5+.25*sin(t*2.91+i);
      if (i<11) haze(c,x,y,6,'#6384cc66');
      box(c,'#c8e4ff99',x,y,.86+1.3*a,a*1.6);
    }
    c.restore();
  }

  function distant(c,t,scene,u,quality) {
    c.save();
    const drift = 124 + 112*sin(t*.019);
    if (scene==='title') {
      c.drawImage(starfield(), -24-13*sin(t*.023),-48);
      title(c,t);
    } else {
      const calm=scene==='home';
      c.drawImage(starfield(),-drift,-79+68*cos(t*.022));
      box(c,scene==='ace'?'#120c2382':calm?'#120d3149':'#040b2283',0,0,W,H);
      pinpoints(c,t,quality);
      if (scene==='launch' || scene==='orbit') orbit(c,t,u,quality);
      if (scene==='fleet') {
        c.save();
        c.scale(-1,-1);
        c.globalAlpha=.76;
        c.drawImage(planet(),-1413-min(u,70),-510);
        c.restore();
        haze(c,915,675,753,'#9d437bbc');
        armada(c,t,u,quality);
      }
      if (scene==='ring') {
        haze(c,866,34,981,'#1882ae8f');
        station(c,1460-u*26,235+3.9*u,.77+u*.013,-.19-.007*u);
        for (let i=0;i<6;i++) {
          carrier(c,mod(i*711-u*132,1890)-244,105+i*106,.26,-.23,t,true);
        }
      }
      if (scene==='ace') eclipse(c,t,u);
      if (scene==='fort') approach(c,t,u);
      if (calm) dusk(c,t,u);
      else {
        box(c,gradient(c.createLinearGradient(0,0,0,H),[
          0,'#03081e32',.36,'#070f2b7a',.69,'#070e2981',1,'#080c223d'
        ]),0,0,W,H);
      }
    }
    c.restore();
  }
  // 移動量の少ない遠景を別の面に保持。機体・破片・近くを横切る物体は毎フレーム更新。
  let frame, lastTime, lastScene, lastU;
  function draw(c,t,scene,u=0,quality=1) {
    if (scene==='title' || scene==='home') {
      lastScene=scene;
      distant(c,t,scene,u,quality);
      return;
    }
    const w = quality ? 1024 : 640;
    if (!frame) frame=document.createElement('canvas');
    if (lastScene!==scene || frame.width!==w || t<lastTime ||
        t-lastTime >= (quality ? .032 : .061) || u<lastU || u-lastU>.1) {
      if (frame.width!==w) {
        frame.width=w;
        frame.height=w*H/W;
      }
      const g = frame.getContext('2d',{alpha:false});
      g.setTransform(w/W,0,0,w/W,0,0);
      distant(g,t,scene,u,quality);
      lastScene=scene;
      lastTime=t;
      lastU=u;
    }
    c.drawImage(frame,0,0,W,H);
    debris(c,t,scene==='fleet' || scene==='fort' || scene==='ring',quality);
  }
  function front(c,t,scene,u,quality=1) {
    if (!quality || !['fleet','ring','fort'].includes(scene)) return;
    const x = 1850 - mod(u+3.5,12.8)*1860;
    if (x<-606) return;
    const side=floor((u+3.5)/12.8)%2;
    c.save();
    c.globalAlpha=.46;
    tower(c,x,side?-683:1403,1.35,side ? .29 : -.29);
    c.restore();
  }
  window.Cosmos = {draw,front};
})();
