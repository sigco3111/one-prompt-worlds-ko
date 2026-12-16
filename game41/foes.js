// 敵側の作画。小さい機体は部品ごとに塗りを焼き込み、関節と光源は毎フレーム動かす。
(() => {
  'use strict';
  const ink = '#090e21', iron = '#222a41', metal = '#647389', ice = '#edfaff';
  const colors = {
    line:  ['#172838','#355361','#648c8b','#a7c5b4','#eeffde','#ffc25b','#ff632f'],
    rush:  ['#26192f','#503853','#996279','#d39491','#ffe8ce','#ffc043','#fd4555'],
    heavy: ['#302433','#735043','#ba7947','#ebb871','#fff3bd','#feeb92','#f24224'],
    ace:   ['#260e29','#720d2f','#cf1336','#ff4050','#ffb499','#ffcd60','#ff3774']
  };
  const outlines = new Map(), cells = new Map();
  let c, small, kind, ace, heavy, rush, black, deep, mid, light, edge, gold, lamp;
  function path(d) {
    if (!outlines.has(d)) outlines.set(d, new Path2D(d));
    return outlines.get(d);
  }
  function line(d,color=ink,w=2) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke(path(d));
  }
  function fill(d,color) {
    c.fillStyle=color;
    c.fill(path(d));
  }
  function p(d,color,width=3) {
    fill(d,color);
    line(d,ink,width);
  }
  function disk(x,y,r,color) {
    c.beginPath();
    c.arc(x,y,r,0,Math.PI*2);
    c.fillStyle=color;
    c.fill();
  }
  function rect(x,y,w,h,color) {
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
  }
  function glow(x,y,r,color,ratio=1) {
    c.save();
    c.translate(x,y);
    c.scale(1,ratio);
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color);
    g.addColorStop(.3,color+'88');
    g.addColorStop(1,color+'00');
    rect(-r,-r,2*r,2*r,g);
    c.restore();
  }
  function specular(d,x,y,dx,dy) {
    const g=c.createLinearGradient(x,y,x+dx,y+dy);
    g.addColorStop(0,'#ffdd8a00');
    g.addColorStop(.28,'#ffedd344');
    g.addColorStop(.36,'#ffffcc8a');
    g.addColorStop(.52,'#ffefff00');
    g.addColorStop(1,'#420d3766');
    fill(d,g);
  }
  function flash(x,y,value) {
    if (!value) return;
    c.save();
    c.globalAlpha*=Math.min(1,value);
    glow(x,y,64,'#ff6c31');
    glow(x,y,91,ice,.11);
    glow(x,y,29,'#fff8c4');
    c.restore();
  }
  function joint(x,y,r) {
    disk(x,y,r,ink);
    disk(x,y,r*.8,metal);
    disk(x,y+r*.1,r*.7,iron);
    disk(x,y,r*.46,ink);
    disk(x,y,r*.24,metal);
  }
  function label(s,x,y,size,color) {
    c.font='900 '+size+'px Arial, sans-serif';
    c.textAlign='left';
    c.textBaseline='alphabetic';
    c.fillStyle=color;
    c.fillText(s,x,y);
  }
  function at(x,y,angle,draw) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    draw();
    c.restore();
  }
  function part(name,x,y,w,h,draw) {
    if (!small) return draw();
    const key=kind+'-'+name;
    if (!cells.has(key)) {
      const dst=c, bmp=document.createElement('canvas');
      bmp.width=w;
      bmp.height=h;
      c=bmp.getContext('2d');
      c.translate(-x,-y);
      c.lineJoin='round';
      draw();
      cells.set(key,bmp);
      c=dst;
    }
    c.drawImage(cells.get(key),x,y);
  }

  // 主噴口。噴流は機体の可動部から生やす。
  function exhaust(t,length,w) {
    const k=1+.11*Math.sin(t*48)+.07*Math.cos(t*69);
    const col=ace?'#ff126e':'#ff8537';
    c.save();
    c.scale(k*length/100,w);
    const g=c.createLinearGradient(0,0,100,0);
    g.addColorStop(0,'#fffefa');
    g.addColorStop(.16,ace?'#ffe6ff':'#fff7c0');
    g.addColorStop(.6,col+'ac');
    g.addColorStop(1,col+'00');
    fill('M-5 0 0-1 100-0.15 94 .24 0 1Z',g);
    fill('M-5 0 1-.65 70 0 0 .7Z',g);
    fill('M10-.89 42-.68 92-.58 10-.65Z M8 1.04 62 .91 11 .86Z',g);
    fill('M0-.36 24-.31 79 0 1 .42Z',g);
    c.restore();
    glow(3,0,w*2.3,col);
    glow(0,0,w,'#fffbff');
  }
  function mechanicalPack() {
    part('pack',-38,-71,170,140,()=>{
      p('M-26-29 -9-61 44-62 66-50 79-8 70 49 2 55-21 25Z',black);
      for (let i=0;i<2;i++) at(i*15,-29+50*i,0,()=>{
        p('M22-14 61-15 82-21 89-17 89 15 83 20 61 15 24 15Z',metal);
        fill('M46-12 67-13 83-18 77-8 78 10 83 18 63 12 46 11Z',ink);
        line('M69-14V14M64-12V12M59-12V12',iron,3);
        fill('M84-18 88-16 88 15 84 18Z',ice);
        p('M-9-25 38-24 51-12 49 17 9 21-9 13Z',mid);
        fill('M21-23 38-23 50-12 44 13 33 15Z',deep);
        line('M-6-23H33L43-16',edge);
      });
    });
  }
  function bladeWing() {
    part('wing',-32,-215,334,274,()=>{
      // 分割された放熱翼と二重の金色の前縁。
      p('M-18 1 27-71 106-147 261-202 134-124 128-103 50-27-8 35Z',black,5);
      fill('M39-73 108-143 246-197 135-135Z',gold);
      fill('M61-88 134-130 179-146 104-100Z',deep);
      line('M132-122 42-40 M114-117 39-51',metal,4);
      p('M-19-11 33-66 40-81 106-127 274-188 213-143 210-130 146-74 89-47 83-27 18 35-20 23Z',mid,4);
      fill('M-16-8 38-67 112-124 258-180 182-133 95-93 54-53Z',light);
      fill('M-13 22 82-59 92-83 166-121 156-96 253-173 212-139 208-130 144-75 89-48 82-28 19 33Z',deep);
      fill('M31 0 81-44 106-60 84-30 17 27Z',black);
      fill('M88-48 132-81 154-108 208-135 148-78Z',black);
      fill('M104-61 134-78 157-103 183-112 145-78 90-50Z',gold);
      line('M25-61 43-81 108-126 256-181',edge,3);
      line('M68-46 79-79 158-121 178-137 214-151M151-143 142-129 132-125M96-114 97-95',black,2);
      for(let i=0;i<4;i++) at(71+9*i,-91-6*i,-.6,()=>rect(0,0,5,9,black));
      at(105,-98,-.46,()=>{
        label('KV',0,0,8,edge);
        rect(12,-5,24,1,edge);
        rect(12,-3,13,1.3,gold);
      });
      specular('M19-51 109-125 269-185 177-134 110-109 69-79Z',58,-111,156,-100);
      line('M131-95 171-119 193-125 201-136 M178-96 190-107 199-110',black,1.3);
      line('M197-148 229-163M187-146 202-152',edge,1.2);
      p('M20 5 89-28 217-62 164-18 112-3 108 7 40 41-13 42Z',deep,4);
      fill('M29 5 89-27 211-59 151-34 99-24 75-10 25 13Z',light);
      fill('M104-8 179-38 161-21 118-9 111-5Z',black);
      fill('M93 2 161-21 115-4 107 5 43 36Z',gold);
      line('M57-10 125-33 199-54',edge);
      p('M5-11 55-27 72-17 67 12 35 36-9 20Z',iron);
      fill('M11-6 57-23 63-16 33 2Z',metal);
      joint(23,10,16);
    });
  }
  function wing(t,b,back) {
    const opening=Math.sin(1.9*t)*.05;
    at(back?5:25,-91,(back?-.4:.03)+opening+b*.27,()=>{
      at(99,-14,.16,()=>exhaust(t,100+b*330,10+b*7));
      at(74,10,.44,()=>exhaust(t+.08,80+b*290,8+b*5));
      bladeWing();
    });
  }

  function head() {
    if (ace) part('head',-53,-68,151,116,()=>{
      p('M-45-5 -31-26-4-39 25-29 43-6 31 22 23 38-13 37-36 26Z',iron,4);
      fill('M-22 10 12-2 35 9 26 35 1 34Z',black);
      line('M9 19 22 21 18 26 10 26',metal);
      p('M-44-6 -30-29 4-39 32-25 44-4 38 23 33 14 18 2 8-14-24-2Z',mid);
      fill('M-43-7 -30-27 -8-36 7-35 16-29-10-27-25-14Z',light);
      fill('M-14-8 8-23 28-20 43-3 37 17 27-8 8-11Z',deep);
      line('M-35-22-12-34 4-37 22-29',edge,2);
      p('M-43-1 -29-24 -15-31 51-60 12-24-8-14-30 2Z',deep,2);
      fill('M-39-6 -26-25 43-55 4-29Z',gold);
      line('M-40-10 -25-25 40-54',ice,1.6);
      fill('M-43-5 -39-10 -29-20-20-7-13-7-32 0Z',mid);
      fill('M-44-3-38-10-26-20-33-7-41 2Z',light);
      line('M-39-7-30-17',edge,1.5);
      specular('M-34-10 -26-25 43-55 2-28Z',-30,-24,63,-20);
      p('M-44 0 -27-5 11-20 2 11-19 33-32 39-36 21Z',ink);
      fill('M-41 2 -31 5-5-5 -18 8-31 11Z','#ff376a');
      fill('M-27 6-10-1 -20 7-28 8Z',ice);
      fill('M-37 20 -30 12 -20 14 -31 35Z',metal);
      fill('M-34 19 -30 14-27 16-32 25Z',ice);
      fill('M-26 31 -12 11-8 18Z',gold);
      p('M-4-12 22-20 85-30 43-13 25-2 9 29-18 43-10 25-14 13Z',mid);
      fill('M-11 18-1-10 29-17 72-27 6-4-7 18Z',light);
      fill('M-9 29 2 17 6-3 61-21 25-4 8 28-14 39Z',deep);
      fill('M-13 7 4-15 76-28 24-16 1-7Z',gold);
      line('M-3 11 1-3 9-7 M-5 21 8 13 M25-5 33-10 41-11',black,1.3);
      line('M-2 13 0 7 2 6 M4-14 21-17',edge,1.1);
      joint(13,3,9);
      disk(13,3,3,gold);
      line('M-7 30 6 21 9 14',edge);
      line('M-47-1 -34-2-8-14 13-18',gold,3);
      glow(-23,5,24,'#ff0c6e',.42);
      glow(-23,5,9,'#fff9ec',.32);
    });
    else part('head',-54,-69,130,119,()=>{
      p('M-39-10 -31-24 8-33 39-18 49 17 26 37-25 31-45 15Z',iron,4);
      p('M-39-16 -17-38 23-35 39-24 54 2 44 17 18 9-9-1-48 0Z',mid);
      fill('M-43-5 -17-36 20-33 29-28-8-26-29-5Z',light);
      fill('M2-17 28-28 39-22 52 1 44 14 16 4Z',deep);
      line('M-38-15 -17-37 20-35',edge,3);
      line('M-26-7 -10-27 27-27 M-4-15 3-7 7 5',black,2);
      p('M-47-1 -25-8 15-6 13 17-25 20-44 13Z',ink);
      p('M-42 14 -27 16 8 12 4 30-23 35-40 26Z',deep);
      line('M-34 19 -22 21-2 18 M-32 25-20 27-3 24',metal);
      rect(-41,1,11,8,lamp);
      rect(-24,-2,27,12,lamp);
      rect(-22,-1,21,6,ice);
      rect(-21,8,8,3,ice);
      glow(-13,4,29,lamp,.55);
      glow(-14,2,14,ice,.43);
      p('M10-8 40-8 47 16 36 31 9 29 4 19Z',mid);
      fill('M10-7 39-7 37 0 15 2 8 18Z',light);
      joint(26,12,11);
      line('M41-6 39-46',ink,5);
      if (heavy) p('M-34-20 -27-41-2-46 15-40 23-21 7-12-25-13Z',deep);
      if (rush) p('M-48-2 -31-29 62-50 31-28-39 0Z',light);
    });
  }
  function body() {
    part('torso',-90,-81,173,195,()=>{
      p('M-67-52 -27-62 45-49 60-24 44 18 12 64-35 50-52 22Z',black,5);
      for(let i=0;i<3;i++) at(3*i,10+i*15,0,()=>{
        p('M-54-10 -24-4 24-11 14 7-24 14-50 4Z',iron);
        line('M-22 1 17-5',metal,3);
        fill('M-44-6-30 0-30 9-43 3Z',deep);
      });
      p('M-72-55 -41-67 9-73 40-64 55-46 53-11 15 7-24 30-61 16-82-18Z',mid);
      fill('M-77-24 -72-54-42-66 10-71 26-66 3-56-31-53-54-28-41-18Z',light);
      fill('M-54-28 -31-53 2-56 18-64 38-62 40-56 0-39-42-18Z',edge);
      fill('M-81-17 -42-17-26 27-59 14Z',deep);
      fill('M-40-17 29-50 46-21 21 0-23 28Z',deep);
      line('M-70-52 -43-65 8-71',edge,3);
      line('M-80-19 -42-18 20-48 M-56-28-32-53-20-54 M-43-17 -34 12',black);
      p('M-51-8 -39-10-27 9-26 33-47 18Z',iron);
      fill('M-48-5-41-7-30 9-31 25-36 15Z',gold);
      if (ace) {
        p('M-69-49 -56-76-35-55-42-36-61-27Z',deep);
        p('M-28-51 15-75 43-74 14-51-37-28Z',mid);
        fill('M-21-51 13-73 39-72 4-56-34-31Z',light);
        p('M-65-25 -43-21 28-52 6-17-21 0-22 33-46 12Z',black,2);
        fill('M-65-25 -45-20 28-52 7-36-40-12-29 13-54-9Z',gold);
        fill('M-33-12 5-34-12-15-24-11-25 15Z',light);
        fill('M-29-9-9-18-21-9-25 2Z',ice);
        glow(-23,-10,22,lamp);
        glow(-21,-11,8,ice);
        p('M8 12 44-7 39 36-4 63Z',mid);
        fill('M6 21 42-2 30 21 6 38Z',light);
        line('M8 40 38 18',gold);
      } else {
        p('M-37-15 19-41 24-22-24 5Z',iron);
        for(let i=0;i<4;i++) at(-28+i*11,-10-i*5,-.44,()=>rect(0,-1,5,10,metal));
        p('M-76-31 -65-44-49-43-53-30Z',iron,2);
        fill('M-72-33 -64-41-54-40-56-34Z',lamp);
      }
      p('M-41 48 -13 50 30 33 58 53 48 77-6 89-38 75Z',ink);
      p('M-41 48 -26 40 3 54-10 93-29 106-54 83Z',mid);
      fill('M-41 51 -28 43 0 55-7 63-30 52-48 79Z',light);
      fill('M-26 58 -7 67-13 90-29 102Z',deep);
      p('M-19 42 6 39 15 53 8 67-18 70-27 53Z',iron);
      line('M-16 49 6 47',gold,5);
      p('M11 53 38 37 54 47 74 82 59 99 3 108-4 76Z',mid);
      fill('M14 55 38 40 49 49 23 63 0 80Z',light);
      fill('M34 70 53 50 73 80 58 96 12 103Z',deep);
      line('M6 94 39 86 58 64 M8 82 29 73',black);
      if (ace) fill('M11 94 43 81 56 68 51 82 24 93Z',gold);
    });
  }

  function leg(front,t,b,kick) {
    const drift=Math.sin(t*2.8+(front?0:2));
    const thigh=(front?.79:-.29)-b*.56+.11*drift+(front?.51:-.31)*kick;
    const shin=(front?-.28:-.82)-.13*drift-b*.46-.25*kick;
    at(front?19:-14,0,thigh,()=>{
      part('thigh',-34,-24,71,128,()=>{
        p('M-19-5 12-13 23 16 20 75-16 83-27 21Z',iron);
        p('M-21 4 8-1 22 15 23 54 9 66-23 57-31 20Z',mid);
        fill('M-28 20-20 6 4 3-3 52-20 49Z',light);
        fill('M11 3 21 15 22 53 9 64-21 54 6 54Z',deep);
        line('M-22 43-1 47 14 43M3 49 6 25',black);
        line('M-28 22-21 7-7 5',edge,3);
        joint(0,74,21);
      });
      at(0,74,shin-thigh,()=>{
        at(0,99,-shin*.55+.07*drift-kick*.22,()=>{
          part('foot',-66,-16,107,67,()=>{
            p('M-14-12 17-6 22 12 14 32-43 32-56 22-45 11-23 5Z',iron);
            p('M-15-9 5-4 3 10-19 27-55 22-49 12-33 9Z',mid);
            fill('M-14-7 -1-4-19 9-48 15-38 10Z',light);
            fill('M-19 14 2 1-1 9-22 25-51 21Z',deep);
            line('M-8 20 10 11 16 12 M-12 26 11 21',metal);
            if (ace) fill('M-57 21 -42 20-19 15-55 25Z',gold);
          });
        });
        if (b>.36 && !front) at(23,86,-shin+.22,()=>exhaust(t,105*b,8));
        part('shin',-44,-35,107,151,()=>{
          p('M-17-2 21 2 28 35 19 64 15 104-11 104-26 69Z',iron);
          joint(0,93,16);
          p('M13 28 43 28 50 38 43 64 23 77Z',iron);
          line('M44 39 41 51 M37 41 33 57',metal,4);
          p('M-21 6 6 1 29 13 40 36 31 66 22 89 0 99-23 87-32 40Z',mid);
          fill('M-30 40-20 11-12 17-6 40-7 83-1 94-22 83Z',light);
          fill('M3 3 28 14 39 36 30 63 18 84 4 92-5 63 16 46Z',deep);
          line('M-27 62 -12 65 2 80 22 70M7 25 22 36 18 48 6 55',black);
          line('M-29 38-22 78',edge,3);
          p('M-33-8 -19-22 0-14 17-6 15 19-1 35-26 25Z',deep);
          fill('M-32-7-19-20-8-13-13 19-26 21Z',light);
          joint(2,5,11);
          if (ace) {
            p('M-35 4 -34-28-8-8-21 46Z',mid);
            fill('M-33-24 -24 7-21 30-26 22Z',gold);
            p('M21 27 54-7 37 49 16 73Z',mid);
            fill('M24 27 51-2 36 29 21 45Z',light);
            line('M-24 47-18 66-9 70 M-19 42-15 60-10 62',edge);
            line('M-18 76-9 82 4 79',gold,4);
          } else {
            fill('M-19 30-9 32-10 39-20 36Z',gold);
            for (let i=0;i<3;i++) rect(19,32+5*i,9-i*2,3,ink);
          }
        });
      });
    });
  }

  function shoulder() {
    if (ace) part('shoulder',-50,-87,194,159,()=>{
      p('M-44-2-21-38 3-52 48-49 122-77 104-47 69-20 53 32 22 51-27 24Z',mid,4);
      fill('M-41-4-20-37 3-51 48-47 118-74 86-50 15-31-22-9Z',light);
      fill('M-21-33 1-49 49-47 94-64 56-44 7-41Z',edge);
      fill('M-18-10 15-30 83-48 38-7 15-4 8 29-26 21Z',deep);
      fill('M-9 17 8 1 38-7 101-45 67-20 51 29 21 49Z',black);
      p('M-38 2-6-15 25-19 57-37 35-4 26 32 7 47-22 32Z',mid);
      fill('M-36 2 -4-14 21-17 11-6-14-1-21 26Z',light);
      fill('M10-4 48-29 34-3 25 32 7 46-12 30Z',deep);
      fill('M-8 11 27-8 47-29 30 0 6 19 0 35Z',gold);
      fill('M-5 12 21 0 8 13Z',ice);
      specular('M-8 11 27-8 47-29 30 0 6 19 0 35Z',-9,15,55,-24);
      line('M-9 5-2-5 18-11 M4 36 11 22 22 17 30 4M24-30 60-44 75-49',black,1.4);
      line('M4 38 9 29 13 26 M41-43 58-46 105-68',edge,1.1);
      for (let i=0;i<3;i++) at(-17+i*3,12-i*2,-.45,()=>rect(0,0,1.3,6,black));
      line('M-37 2-20-5-7-7 M-21 24-24 7-13 0',edge,2);
      line('M-23-19-6-27 1-40 30-38 M1-41 1-50',black);
      p('M21 46 69-9 96-20 58 20 47 46 18 59Z',mid);
      fill('M21 47 68-6 78-10 48 23Z',light);
      fill('M46 34 53 24 46 45 25 54Z',deep);
      line('M-11-23 13-34 52-38 115-72',gold,2);
      line('M19-25 37-30 52-30 M23-23 34-26',edge,1.4);
    });
    else part('shoulder',-59,-64,154,140,()=>{
      p('M-44-25-12-49 38-49 64-32 70 15 53 41-13 39-38 20Z',mid,4);
      fill('M-42-23-12-47 36-47 61-31 12-34-7-18Z',light);
      fill('M-4-17 14-34 59-30 68 13 52 39 0 36Z',deep);
      line('M-36-26 -13-45 36-46',edge,3);
      p('M-31-17 -8-31 30-28 45-17 48 29 33 52-13 48-26 33Z',mid);
      fill('M-30-17-8-29 28-27 42-16-10-17-19 33-24 30Z',light);
      fill('M35-15 43-15 47 27 32 50-12 47-20 37 30 38Z',deep);
      line('M-17 29 36 30M27-13 32 2 32 7',black,2);
      line('M-26-16 -8-26 19-25',edge,3);
      if (rush) {
        p('M-25-20-14-41 77-58 58-35 32-27Z',deep);
        fill('M-23-21 -13-39 72-56Z',light);
      }
      label(heavy?'H6':rush?'J2':'14',-12,16,24,edge);
      for (let i=0;i<3;i++) rect(-12+i*11,19,8,5,gold);
    });
  }
  function battery() {
    part('battery',-190,-53,298,106,()=>{
      p('M-115-23-76-36 69-36 99-22 94 15 65 30-96 24Z',deep,4);
      p('M-154-16-135-20-87-20-70 11-139 13-160 8Z',metal);
      p('M-169-18-152-21-139-17-135 11-151 16-168 12Z',iron);
      fill('M-169-14-161-16-159 11-168 9Z',lamp);
      glow(-165,-1,18,lamp);
      p('M-113-21-82-32 54-33 83-25 75 7-33 3-39 18-99 11Z',mid);
      fill('M-112-20-81-31 50-32 66-26-66-21-70-6-105-8Z',light);
      line('M-102-22-75-31 57-31',edge,3);
      fill('M-58-8 63-21 75-11 73 5-37 2-42 16-64 11Z',deep);
      for (let i=0;i<6;i++) rect(9+9*i,-17-i,5,14,ink);
      rect(-89,-12,17,7,lamp);
    });
  }
  function rifle() {
    part('rifle',-190,-71,244,111,()=>{
      p('M-173-23-130-26-99-35-33-33 2-45 27-35 46-14 37 8-65 12-91-2-169-3Z',iron);
      p('M-177-25 -157-30-126-25-126-2-155 1-177-2Z',metal);
      fill('M-175-22-156-25-155-2-175-3Z',ink);
      rect(-177,-21,6,16,gold);
      line('M-149-23V-3 M-142-23V-3 M-135-23V-3',iron,4);
      p('M-111-32-94-42-66-43-61-53-26-52-18-41 24-39 37-21 5-20-4-8-73-7-83-15-111-17Z',metal);
      fill('M-109-31-95-40-65-40-67-35-85-30Z',ice);
      fill('M-102-19-89-28-63-30-39-36 25-36 35-22 3-21-4-10-72-8-82-16Z',iron);
      fill('M-60-50 -30-49-24-41-62-41Z',lamp);
      fill('M-50-26 -31-27-23-17-52-17Z',mid);
      for(let i=0;i<4;i++) rect(-95+i*8,-28,4,10,ink);
      p('M-74 4-45 2-48 33-71 32Z',iron);
      line('M-70 9 -57 8-60 24',metal,3);
    });
  }
  function forearm(bladed) {
    part('hand',-106,-37,128,79,()=>{
      p('M-99-4 -88-16-61-12-60 13-81 19-96 12Z',iron);
      for(let i=0;i<3;i++) {
        rect(-94+9*i,-6,6,14,metal);
        rect(-93+9*i,-4,5,7,iron);
      }
      p('M-71-22-25-26 6-13 10 16-28 26-62 20-73 7Z',mid);
      fill('M-69-21-23-25-7-19-34-14-63-10Z',light);
      fill('M-66 9-24 0 0-14 8 15-28 24-60 18Z',deep);
      line('M-64-20-26-24-15-22',edge,3);
      line('M-53-13-48-1-49 14 M-44 4-29 8-18 3',black);
      joint(0,0,15);
      fill('M-64 8-54 8-54 14-62 13Z',gold);
    });
    if (bladed) part('blade',-263,-80,289,118,()=>{
      p('M-8-16 -39-40 -73-42 -104-32-136-21-246-32-168-10-105-11-70 3Z',deep);
      fill('M-13-17 -39-37 -70-40-124-24-86-26-65-30Z',light);
      fill('M-96-19-236-31-170-13Z',gold);
      fill('M-211-27-156-20-175-17Z',ice);
      p('M-4-2-53-14-103-5-116 2-189 17-119 18-81 14-61 30Z',mid);
      fill('M-9-2-51-12-100-4-115 3-73-5Z',light);
      fill('M-79 5-102 12-161 15-119 17-82 13-62 29-16 3Z',deep);
      fill('M-120 3-188 16-129 11-105 5Z',edge);
      if(ace) {
        line('M-113-27-87-24-60-33-32-28 M-104-22-82-21-69-26 M-89-3-66-6-48 2-29 2 M-78 15-58 19-34 10',black,1.55);
        line('M-39-37-71-39-88-34M-17-3-50-11-76-9',edge,1.9);
        for(let i=0;i<5;i++) at(-76+i*6,-18,-.35,()=>rect(0,0,4,6,ink));
        joint(-32,-23,7);
        joint(-63,9,8);
        disk(-63,9,2,gold);
        specular('M-96-19-236-31-170-13Z',-189,-26,89,5);
        specular('M-120 3-188 16-129 11-105 5Z',-167,15,72,-7);
      }
    });
  }
  function arm(front,t,b,recoil,sweep) {
    const swing=Math.sin(3.4*t+.3)*.06;
    const a=front?.22-b*.36+swing-sweep*.76-recoil*.17:.42-b*.27+swing;
    const ang=front?.09+swing*.6+sweep*1.07-recoil*.095:.47-swing-b*.28;
    at(front?29:-67,front?-108:-113,a,()=>{
      part('upper',-29,-18,67,111,()=>{
        p('M-22-7 19-6 24 29 18 70-17 69-24 20Z',iron);
        p('M-21 15 24 10 24 48-13 56-22 48Z',mid);
        fill('M-19 18 -8 16-6 51-12 54-20 47Z',light);
        fill('M5 33 22 21 22 48-6 52Z',deep);
        joint(0,68,19);
      });
      at(0,68,ang-a,()=>{
        if (front && !ace && !rush) at(-85,-5,0,rifle);
        forearm((front && ace)||rush);
        if (front && !ace && !rush) flash(-262,-18,recoil);
      });
      at(0,0,-a*.7,shoulder);
    });
  }

  function unit(ctx,type,x,y,height,t,opts={}) {
    c=ctx;
    small=height<=225;
    kind=type;
    ace=type==='ace';
    rush=type==='rush';
    heavy=type==='heavy';
    [black,deep,mid,light,edge,gold,lamp]=colors[type] || colors.line;
    const {boost:b=0,fire=0,slash=0,hurt=0,tilt=0,flip=false,damage=0}=opts;
    const kick=Math.sin(slash*Math.PI);
    const sweep=kick*Math.cos(slash*Math.PI)*2;
    const idle=Math.sin(t*2.6);
    const s=height/400;
    c.save();
    c.lineJoin='round';
    c.translate(x,y);
    c.rotate(tilt);
    c.scale(flip?-s:s,s);
    c.rotate(hurt*.14+.03*idle-.06*b);
    if(ace) wing(t,b,true);
    at(25,-88,.12,()=>{
      at(86,-28,0,()=>exhaust(t,70+180*b,15));
      at(101,21,.13,()=>exhaust(t+.12,60+190*b,14));
      mechanicalPack();
    });
    leg(false,t,b,kick);
    if (heavy) at(-22,-139,-.12+.08*fire,battery);
    arm(false,t,b,0,0);
    leg(true,t,b,kick);
    at(0,0,fire*.04-b*.07-sweep*.125+.025*idle,()=>{
      if (ace) wing(t,b,false);
      at(0,-78,0,body);
      at(-42,-154+idle*3,.04-.08*idle+b*.04+sweep*.12,head);
      if(ace) {
        glow(-65,-149+idle*3,48,'#ff326e',.075);
        glow(-65,-149+idle*3,12,ice,.18);
      }
      if (heavy) at(63,-194,.12+fire*.05,()=>{
        p('M-35-1 54 0 44 70-6 64-28 42Z',iron);
        line('M-15 29-6 46 34 54 M0 28 4 38 32 43',metal,4);
        battery();
        flash(-165,-1,fire);
      });
      arm(true,t,b,fire,sweep);
      if(ace) flash(-90,-68,fire);
      if (damage>.35) {
        line('M37-118 31-110 40-111 31-99 34-91 M-29-73-22-70-17-62',ink,4);
        glow(32,-110,18+6*idle,'#ff612f');
        disk(32,-110,3,ice);
      }
      if(hurt>0) {
        c.globalAlpha*=Math.min(1,hurt);
        glow(-32,-57,198,'#ff9955');
        glow(-32,-57,85,ice);
      }
    });
    c.restore();
  }

  // 巨艦。縦通フレームの奥に格納層、手前に二枚の装甲甲板を重ねる。
  const hullDark='#22233a', hullShade='#363955', hullTint='#595f80', hullLight='#898eac',
    rim='#d0e0f0', oxide='#83304c', red='#c44855', cherry='#ff7371', seam='#ffba64';
  function gallery(x,y,length,rows,seed) {
    let r=seed;
    function random() {
      r=(r*16807)%2147483647;
      return r/2147483647;
    }
    for(let j=0;j<rows;j++) {
      const z=y+j*9;
      rect(x,z,length,7,ink);
      rect(x,z+6,length,1,metal);
      for(let i=2;i<length-8;i+=7) {
        if(random()>.55) rect(x+i,z+2,2+random()*4,1+random()*1.7,random()<.33?seam:rim);
      }
    }
  }
  function bulkhead(direction) {
    c.save();
    c.scale(1,direction);
    p('M-10-51 59-121 102-253 214-396 267-470 540-470 540 0 73 0Z',hullDark);
    fill('M79-98 181-248 303-317 495-420 525-77 224-36Z',hullShade);
    for (let i=0;i<5;i++) at(66+i*26,-146-i*68,-.2,()=>{
      p('M0-5 29-55 102-55 139-22 378-22 378-1Z',iron);
      line('M6-10 31-52 102-52 126-30',hullTint,2);
      gallery(27,-29,82,2,i*512+99);
    });
    // 翼端のアンテナブロックと、外装の下に覗く鉄骨
    p('M115-298 139-397 180-402 209-335 182-274Z',hullTint);
    fill('M116-295 141-394 152-397 136-308Z',hullLight);
    line('M152-366 164-427 M113-296 116-393 M133-311 146-449 M163-360 202-457',ink,4);
    line('M113-296 116-393 M133-311 146-449 M163-360 202-457',metal,1.3);
    p('M88-290 91-333 117-355 161-351 179-304 147-277Z',hullShade);
    fill('M91-326 94-333 117-352 160-348 165-339 121-345Z',hullLight);
    line('M98-313 125-327 143-325M98-305 125-319 142-317',ink,4);
    line('M98-313 125-327M98-305 125-319',cherry,1.6);
    p('M125-224 149-330 192-358 221-476H529V-287L306-193Z',hullTint,4);
    fill('M124-240 150-328 193-357 222-472H251L222-345 176-323Z',hullLight);
    fill('M128-231 189-309 232-317 276-466 516-464V-232Z',hullShade);
    line('M146-282 157-319 205-346 236-476',rim,2);
    line('M197-331 218-336 242-413 M228-359 256-358 274-428',hullDark);
    p('M170-266 222-303 326-323 345-451 538-458 504-240 397-208 237-203Z',iron);
    gallery(239,-294,245,5,11);
    gallery(337,-340,139,3,32);
    for(let i=0;i<6;i++) at(215+i*29,-304-i*6,.31,()=>{
      p('M-14 28 -6-9 3-16 16-16 7 28Z',hullTint);
      line('M-10 24-3-8 6-13',rim);
    });
    // 外殻の朱色帯
    p('M188-300 237-377 259-428 345-468 531-465 511-323 411-352 294-315Z',oxide);
    fill('M191-303 239-376 259-424 351-465 345-429 285-397 225-316Z',red);
    fill('M242-326 307-407 382-433 391-393 307-342Z','#561f39');
    line('M194-304 239-376 258-422 349-464',cherry,4);
    line('M221-333 265-399 292-411M248-334 272-363 309-376 311-390 340-399',hullDark);
    for (let i=0;i<5;i++) at(243+11*i,-347-5*i,-.38,()=>rect(0,0,6,12,ink));
    // 横方向のリブ。中央の発光室から脇へ連なる。
    p('M46-79 116-163 189-172 266-226 503-248V-66L138-30Z',ink,3);
    for (let i=0;i<12;i++) at(70+i*28,-76-i*4,.16,()=>{
      p('M0 0 0-64 17-83 29-83 14-59 16 0Z',hullTint,2);
      fill('M1-60 9-68 11-9 0-1Z',hullShade);
      line('M1-62 15-79 22-80',rim);
      rect(5,-54,5,14,oxide);
      rect(16,-46,11,3,red);
      rect(17,-39,10,2,seam);
    });
    p('M22-65 109-154 188-154 235-206 287-254 463-275V-170L288-127 236-103 156-112 91-47Z',hullShade);
    fill('M47-85 111-151 189-151 239-202 295-247 432-270 428-249 296-228 249-187 215-140 128-132Z',hullTint);
    line('M33-74 110-152 186-152 241-211 287-252 447-271',hullLight,3);
    line('M250-178 315-218 382-223 408-238M277-153 299-174 324-174 344-190 437-213',iron);
    gallery(302,-210,105,2,344);
    for (let i=0;i<4;i++) at(310+i*11,-232-i*2,.34,()=>{
      rect(0,0,6,9,hullDark);
      rect(1,0,3,7,hullLight);
    });
    line('M224-153 253-183 276-190 M271-198 290-200 M249-151 263-168 308-184',hullLight,1);
    fill('M36-54 156-97 308-106 500-148V-2H43Z',hullDark);
    gallery(148,-80,311,3,173);
    gallery(287,-114,190,2,293);
    if(direction===-1) {
      // 背光側は冷たい影。
      fill('M-10-51 55-120 100-203 87-315 132-335 179-359 203-391 300-463H534V0H43Z','#111a3b55');
    }
    c.restore();
  }
  function hull() {
    part('hull',-120,-456,664,912,()=>{
      bulkhead(1);
      bulkhead(-1);
      // 上部艦橋。二層の観測窓と通信用のマスト。
      p('M88-276 72-299 86-369 98-379 99-338 133-349 185-334 199-303 168-289 151-252Z',iron);
      line('M78-318 48-362 M88-316 88-407 M115-321 101-387 M63-313 29-337',ink,4);
      line('M78-318 48-362 M88-316 88-407 M115-321 101-387 M63-313 29-337',hullLight,1.5);
      p('M48-323 77-336 131-344 186-320 148-292 105-277 67-298Z',hullShade);
      fill('M49-322 79-335 132-342 182-319 151-314 126-326 80-318Z',hullLight);
      line('M54-324 80-334 128-342',rim,2);
      fill('M52-320 77-324 144-324 163-317 148-308 75-311Z',ink);
      for(let i=0;i<12;i++) rect(72+i*6,-321,4,4,i%4===0?cherry:seam);
      line('M77-315 124-315 144-312',cherry,1.4);
      gallery(96,-307,41,2,91);
      glow(111,-319,52,'#ff4a2b',.21);
      p('M152-330 209-370 235-367 202-318 159-285 135-281Z',hullTint);
      fill('M137-283 154-328 209-368 232-366 188-341Z',hullLight);
      line('M144-299 158-330 201-360',rim,2);
      line('M174-304 190-331 209-341M190-331 201-318',ink,1);
      p('M70 307 103 287 187 304 237 352 198 365 105 348Z',hullDark);
      fill('M74 308 103 289 176 304 198 317 113 301Z',hullTint);
      gallery(105,308,68,2,7);
      p('M87 316 121 333 166 335 203 379 144 361 65 334 40 299Z',hullShade);
      fill('M42 302 117 333 160 335 202 375 137 350 61 316Z',hullTint);
      line('M44 303 115 333 151 335',hullLight,2);
      line('M66 322 150 354',ink,4);
      line('M66 322 147 353',oxide,2);
      p('M36-48 105-61 222-64 287-137 453-164 536-123V102L298 129 207 56 104 62 28 51Z',hullTint,4);
      fill('M62-43 214-57 292-132 410-150 326-119 242-30 63-16Z',hullLight);
      fill('M48 8 225 0 264-61 428-108 520-33V99L293 126 210 55 72 55Z',hullShade);
      fill('M90 23 247 44 298 97 440 116 325 124 217 55 105 60Z',iron);
      line('M51-47 222-62 288-134 453-161',rim,3);
      line('M201-43 234-44 267-86 288-88 305-109 386-121 M258-113 272-103 M302-123 319-102',hullDark);
      line('M239-65 293-127 338-134 M106-46 177-51',rim,1.4);
      line('M242 75 271 81 289 101 331 105M240 82 268 90 278 104',hullLight,1.2);
      p('M204-4 233-30 255-31 302-75 461-115V61L322 78 277 29 235 27Z',hullDark);
      fill('M255-25 306-71 425-102 386-70 320-52 288-25Z',hullTint);
      fill('M274 28 316 35 334 56 419 66 322 75Z',hullShade);
      gallery(310,-36,170,3,87);
      gallery(302,2,174,2,412);
      p('M46-49 123-47 149-32 272-27 301-10 304 17 264 35 213 33 174 43 73 40Z',oxide);
      fill('M55-47 125-45 150-30 273-24 300-11 143-8Z',red);
      fill('M170 9 291 13 263 31 211 31 172 41Z','#501c39');
      line('M113-47 149-32 271-26',cherry,3);
      for(let i=0;i<10;i++) at(184+i*9,-7,.22,()=>rect(0,0,5,18,ink));
      label('08',274,20,14,rim);
      line('M242 19H269M242 23H270',seam,1.4);
      p('M-27-55 19-89 69-104 126-96 178-49 189-12 184 36 131 90 71 101 16 86-32 42Z',iron,5);
      fill('M-14-59 22-87 70-101 126-93 175-48 181-16 121-67 38-68Z',hullTint);
      line('M-9-60 24-87 67-101 125-93 169-56',rim,3);
      line('M112-75 164-36 170-5M101 80 132 70 171 27',hullTint,4);
      for (let i=0;i<5;i++) {
        at(138-i*22,0,0,()=>{
          c.scale(.56,1);
          disk(0,0,84,ink);
          disk(-3,0,80,i===0?oxide:hullTint);
          disk(-7,0,77,hullDark);
          fill('M-68-31-56-54-32-71-8-77 18-71 41-59 48-52 6-62-48-37Z',hullLight);
          line('M49-53 63-30 69 0 64 26',metal,2);
        });
      }
    });
  }

  function damaged(t,level) {
    if(level>.66) return;
    p('M8-35 29-25 42-29 40-14 63-8 49 2 55 17 38 24 21 22 12 31 8 20-10 12-13-17 4-20Z',hullDark);
    fill('M12-31 28-21 38-23 35-9 56-8 43 0 49 14 32 17 15 23 0 9-4-12Z',ink);
    line('M42-27 49-40 60-39 68-48M48 9 76 12 81 25 96 29 M20 17 26 37 33 40 31 50',ink,3);
    line('M22 13 35 20 46 14 65 13 M22-22 12-31 8-22',red,2);
    for(let i=0;i<4;i++) {
      const k=Math.sin(t*(9+i)+i*2.52)*.3+.7;
      const x=14+i*7,y=19*Math.sin(7.3*i+2);
      glow(x,y,(8+k*11)*(1-level),'#ff4212');
      at(x,y,Math.sin(i*5.17)*1.7,()=>{
        c.scale(k*(1-level),k);
        fill('M-10-8-1-3 8-4 3-1 5 5-1 4-6 10-4 3-11 4-5 1Z','#fb4a11');
        fill('M-3-2 5-3 3 0 4 2-4 4-1 0Z','#ffcf50');
      });
      if(level<=0) {
        const elapsed=(t*(1.2+.26*i)+i*.25)%1;
        const offset=elapsed*27;
        c.save();
        c.globalAlpha*=(1-elapsed)*.77;
        disk(x-offset,y-1.4*offset,7+offset*.48,'#190e21');
        disk(x-offset-4,y-offset*1.7,4+offset*.42,'#271826');
        c.restore();
        rect(x+11-2*offset,y+offset*.3,1.7,1.8,'#ffc14c');
      }
    }
  }
  function iris(t,ring,size,color) {
    at(0,0,ring,()=>{
      const scale=size/100;
      c.scale(scale,scale);
      disk(0,0,100,ink);
      disk(0,0,95,hullTint);
      disk(0,0,90,hullDark);
      disk(0,0,80,ink);
      for (let i=0;i<12;i++) at(0,0,i*Math.PI/6,()=>{
        fill('M73 0 88 0 81 32 56 40 68 22Z',i%2?iron:metal);
        fill('M67 11 73 12 65 34 60 37Z',color);
        line('M94 5 94 15 M90 19 88 28',rim,2);
      });
      disk(0,0,62,color);
      disk(0,0,57,ink);
      disk(0,0,49,color);
      disk(0,0,42,'#711e41');
      disk(0,0,28,'#ff4d34');
      disk(0,0,18,'#fffad0');
    });
    glow(0,0,(.91+.07*Math.sin(t*8))*size,color);
    glow(0,0,size*.45,ice);
  }
  function turret(t,hp,direction) {
    // 摺動装甲はわずかに上下し、砲座で逆位相に動く。
    c.save();
    c.scale(1,direction);
    const live=hp>0;
    const slide=live?Math.sin(t*2.1+direction)*5:13;
    part('mount',-72,-93,308,184,()=>{
      p('M-17-36 16-58 94-71 132-52 190-32 206 10 171 55 110 73 39 64-4 47Z',iron,4);
      gallery(86,-27,97,5,14);
      p('M-6-43 78-52 130-39 151-22 149 21 100 44 13 43-7 33Z',hullShade);
      fill('M-4-42 79-49 130-38 140-28 82-38 16-32Z',hullLight);
      fill('M30 8 126-2 146 12 98 42 21 41Z',hullDark);
      gallery(58,-18,72,3,78);
      for(let i=0;i<4;i++) at(42+7*i,-19,.24,()=>{
        rect(0,0,4,42,metal);
        rect(0,1,1,30,rim);
      });
    });
    for(const s of [1,-1]) at(slide,s*-slide*.7,0,()=>{
      c.scale(1,s);
      part('gunPlate',-70,-92,295,117,()=>{
        p('M-21-27 19-66 141-82 210-44 177-21 120-24 86-13Z',hullTint);
        fill('M-12-32 21-64 137-80 201-47 170-40 133-55 77-48Z',hullLight);
        fill('M60-26 104-47 132-54 171-40 202-44 175-23 114-27 85-14Z',hullShade);
        line('M1-45 20-64 141-80 166-65',rim,2);
        line('M21-45 134-61 169-43 192-46M112-42 133-49 166-35M147-45 160-57',iron);
        p('M-42-25-15-49 59-64 88-45 64-21 34-14-22-15Z',oxide);
        fill('M-41-25 -14-47 59-62 82-45 31-46-21-28Z',red);
        line('M-26-36-14-47 58-62',cherry,3);
        for (let i=0;i<4;i++) at(20+i*11,-35,.34,()=>rect(0,0,6,11,ink));
        line('M147-34 176-30 193-38',seam,2);
      });
      if (s<0) fill('M-39-25-15-49 19-56 21-66 140-80 208-43 176-21 113-25 73-15-23-16Z','#141c3b66');
    });
    p('M-26-35 11-45 39-34 64-5 49 30 21 42-13 41-37 26-41-18Z',hullDark,4);
    line('M-32-27-25-34 12-44 38-33 54-16',hullLight,3);
    if(live) {
      at(0,0,0,()=>{
        c.scale(.83,1);
        iris(t,t*direction,43,'#ff552c');
      });
      glow(-1,0,65,'#ff5728',.26);
      glow(-1,0,35,ice,.17);
    } else {
      disk(0,0,38,ink);
      line('M-31-23-11-33 8-32 22-26M-23 27-9 33 9 34',oxide,3);
      fill('M-27-19 -12-23 -23-10 -8 3-29 20-26 4-34-5Z',iron);
      at(-34,-8,.2,()=>damaged(t,0));
    }
    if(hp<.66) at(live?70:20,live?-44:1,live?-.15:.8,()=>damaged(t,hp));
    if(hp<.32) at(94,30,.21,()=>damaged(t+2,hp));
    c.restore();
  }
  function ship(ctx,x,y,t,status={}) {
    c=ctx;
    small=true;
    kind='ship';
    const {top=1,core=1,bottom=1,charge=0}=status;
    const sealed=top>0||bottom>0;
    c.save();
    c.lineJoin='round';
    c.translate(x,y);
    hull();
    at(100,-212,0,()=>turret(t,top,1));
    at(100,212,0,()=>turret(t,bottom,-1));
    for(const s of [-1,1]) {
      const alpha=.5+.5*Math.sin(t*6+s);
      const xx=s<0?88:40, yy=s<0?-358:299;
      glow(xx,yy,10+11*alpha,'#ff4a3e');
      disk(xx,yy,1.7,ice);
      for(let i=0;i<3;i++) rect(200+i*8,s*87,6,3,i===Math.floor(t*6)%3?ice:red);
    }
    at(0,0,0,()=>{
      c.scale(.76,1);
      disk(0,0,86,ink);
      if(core>0) iris(t,t*(sealed?.23:1.32),83,sealed?'#768aad':'#ff2351');
      else {
        disk(0,0,74,hullDark);
        disk(0,0,66,ink);
        at(-51,-22,.7,()=>damaged(t,0));
        at(-12,37,-1,()=>damaged(t+1,0));
      }
    });
    // 双砲の停止で遮蔽板を排除。
    for(const s of [1,-1]) at(0,sealed?0:-48*s,0,()=>{
      c.scale(1,s);
      p('M-57-42 -31-84 21-104 95-100 132-65 86-42 52-31 24-39 3-30-32-36Z',hullShade,4);
      fill('M-55-43 -30-82 23-102 89-98 41-86-3-85-34-51Z',hullLight);
      fill('M5-34-15-40 7-83 44-85 90-99 130-66 85-43 53-34 19-43Z',hullTint);
      fill('M-38-53 8-84-13-40-35-38Z',hullDark);
      fill('M32-60 66-78 116-75 84-46 55-35 20-47Z',hullShade);
      line('M-56-44-31-83 22-102 85-98',rim,3);
      line('M-19-79 27-92 58-87M22-51 29-71 64-81 90-81',iron);
      p('M-7-34 19-65 56-68 97-54 82-36 46-24 24-29Z',oxide);
      fill('M-3-34 20-63 54-66 92-54 44-56 25-48Z',red);
      line('M5-45 19-63 54-66',cherry,2);
      for(let i=0;i<5;i++) at(23+i*10,-48,.42,()=>rect(0,0,5,12,ink));
      if (s<0) fill('M-55-42 -30-83 21-103 94-99 130-65 84-42 47-25 3-32-32-36Z','#11163355');
    });
    if(sealed) {
      p('M-62-21-45-44 20-45 52-30 64-2 48 37 16 48-44 44-64 21Z',iron,4);
      p('M-61-20-44-42 13-42 47-29 56-4 45 28 12 42-41 39-60 17Z',hullTint);
      fill('M-59-18-42-39 12-40 45-27 20-21-21-28Z',hullLight);
      fill('M-60 1 3-2 48-18 54-3 44 25 9 40-39 37-59 16Z',hullShade);
      line('M-57-21-42-40 16-40',rim);
      line('M-61-2-12-4 1 5 49 2',ink,3);
      for(let i=0;i<7;i++) at(-42+10*i,-16,.45,()=>{
        rect(0,0,6,8,ink);
        rect(1,0,4,8,seam);
      });
      for(const [j,h] of [top,bottom].entries()) rect(-39+32*j,12,25,4,h>0?cherry:ink);
    } else if (core>0) {
      glow(0,0,100+charge*54,'#ff2948',.16);
      glow(0,0,46+charge*42,ice,.11);
      if(charge>0) {
        c.save();
        c.globalAlpha*=Math.min(charge,1);
        glow(0,0,156,'#ff3767');
        glow(0,0,60,ice);
        glow(0,0,300,'#ff3267',.025);
        c.restore();
      }
    }
    if (core<.66) at(86,-31,-.26,()=>damaged(t,core));
    if (core<.42) at(169,19,.08,()=>damaged(t+.5,core));
    if (core<.21) at(57,74,-.42,()=>damaged(t-.32,core));
    c.restore();
  }
  window.Foes={unit,ship};
})();
