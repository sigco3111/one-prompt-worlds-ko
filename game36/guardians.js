// 地底の三体。翼や石の腕は奥に、触れると危険な胴は朱い縁を付けて手前に描く。
(() => {
  'use strict';
  const { PI, sin, cos, abs } = Math;
  const tau = PI * 2;
  const ink = '#100b22', hot = '#ff3257', pink = '#ff9385', brass = '#d59968';
  const paths = new Map();
  function draw(c, level, x, y, t, phase = 0, warn = 0) {
    c.save();
    c.translate(x,y);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const charge = warn * warn;
    const pulse = .5 + .5*sin(t*3.51);
    function paint(p, fill, stroke, width=1) {
      if (typeof p === 'string') {
        if (!paths.has(p)) paths.set(p, new Path2D(p));
        p = paths.get(p);
      }
      if (fill) {
        c.fillStyle = fill;
        c.fill(p);
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke(p);
      }
    }
    const line = (p, color, width) => paint(p, null, color, width);
    function oval(a,b,r,h,fill,stroke,width) {
      const p = new Path2D();
      p.ellipse(a,b,r,h,0,0,tau);
      paint(p,fill,stroke,width);
    }
    const dot = (a,b,r,fill,stroke,width) => oval(a,b,r,r,fill,stroke,width);
    function tones(g,colors) {
      colors.forEach((v,i) => g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    const linear = (a,b,u,v,...colors) => tones(c.createLinearGradient(a,b,u,v),colors);
    const radial = (a,b,r,...colors) => tones(c.createRadialGradient(a,b,0,a,b,r),colors);
    function glow(a,b,r,color) {
      dot(a,b,r,radial(a,b,r,color,color.slice(0,7)+'00'));
    }
    function pair(fn) {
      for(const s of [-1,1]) {
        c.save();
        c.scale(s,1);
        fn(s);
        c.restore();
      }
    }
    function repeat(n,offset,fn) {
      c.save();
      c.rotate(offset);
      for(let j=0;j<n;j++) {
        fn(j);
        c.rotate(tau/n);
      }
      c.restore();
    }

    function eye(fire=false) {
      const v = fire ? '#ff6c33' : hot;
      const iris = fire ? '#ffb440' : '#ff7168';
      glow(0,0,91+charge*38,fire?'#ff49069e':'#ec005eab');
      c.save();
      c.scale(1, .86 + .09*pulse + .08*phase + .19*warn);
      const socket = fire ? 'M-62 0L-27-35H27L62 0L27 35H-27Z'
        : 'M-62 0Q0-77 62 0Q0 77-62 0Z';
      paint(socket,radial(0,0,60,'#a80042','#5a0631','#230c26'),ink,7);
      line(socket, iris, 1.6);
      pair(()=>{
        paint('M0-44Q26-45 45-38L40-31L76-18L60-6Q35-36 0-44',linear(0,-44,0,-6,'#bc4369','#4c133b','#b5254a'),ink,2);
        paint('M4-43Q35-39 59-12L67-19Q37-39 4-43',pink);
        paint('M6 43Q37 37 56 15Q66 23 73 17Q55 36 34 37L41 41Z',linear(5,40,51,13,'#67193b','#e65762'),ink,2);
      });
      dot(0,0,34,'#190520',v,2);
      const r=27+warn*5;
      dot(0,0,r,radial(0,0,r,'#ffe8b6',iris,v,'#881035'),pink,1.5);
      repeat(18,.12*t,()=>{
        line('M0 16L1 25','#fff4baae',1.36);
      });
      c.save();
      c.scale(1-.66*charge,1);
      paint(fire?'M0-28L14 0L0 28L-14 0Z':'M0-28Q-25 2 0 28Q25 2 0-28','#160925','#ffdb8e',1.5);
      c.restore();
      dot(-11,-12,4.4,'#fff1cd');
      dot(-5,-18,1.7,'#fff4e9');
      dot(10,8,2.6,pink);
      c.restore();
    }

    // 柔らかな傘の上下動に少し遅れて、口腕の先までうねりが伝わる。
    function jelly() {
      const beat=t*(2.7+.25*phase);
      c.rotate(.058*sin(t*1.9));
      pair(s=>{
        for(let j=0;j<6;j++) {
          const dark = j%2===0;
          const h=238-j*17 + sin(beat-j+s)*13;
          const sway = (f)=> 16+j*13+f*(j-1)*24
            +(17+j*3)*f*sin(beat*.7-f*6.2+j*2+s)
            +f*22*sin(f*10+beat*.85-s*.74);
          const arm = new Path2D();
          const edge = new Path2D();
          const w = 10-j*.88;
          for(let k=0;k<=36;k++) {
            const f=k/36, u = sway(f), v=28+h*f;
            arm.lineTo(u-w*(1-f),v);
            edge.lineTo(u-.66*w*(1-f),v);
          }
          for(let k=36;k>=0;k--) {
            const f=k/36;
            arm.lineTo(sway(f)+w*(1-f)*(1.9+.64*cos(f*47-beat*1.5)),28+h*f);
          }
          paint(arm,linear(0,32,0,h,'#230f37',dark?'#382044':'#90325e','#30194272'),dark?'#693c6a':'#ee798bc0',1.12);
          line(edge,dark?'#77508a':'#fca9bc',1.66);
          if (!dark) {
            for(let k=1;k<8;k++){
              const f=(k/8+(.16*t)%1)%1;
              dot(sway(f)+w*.3*(1-f),28+h*f,1.7*(1.25-f),pink);
            }
            const u=sway(1), v=28+h;
            glow(u,v,16,'#fc3a8980');
            oval(u,v,2.7,4,'#f4a7bf');
          }
        }
        // 羽の名残。
        c.translate(86,-27);
        c.rotate(sin(beat+.3)*.19-phase*.48);
        paint('M-24 44Q30 11 95-74Q88-28 58-6L69-1L50 7L52 22L34 19L14 58Z',
          linear(6,49,78,-56,'#201731','#774468ad','#f69aba6b'),'#d879a6',2);
        line('M1 34Q51-8 89-62M24 28L58-4M5 43L41 14','#f0bfd194',1.5);
      });
      c.save();
      c.scale(1+.058*sin(beat),1-.067*sin(beat));
      pair(()=>{
        c.rotate(-phase*.17);
        paint('M10-84Q83-87 108-153Q104-83 68-59Z',
          linear(28,-78,103,-145,'#5e1941','#b65a8f','#ffbb96'),ink,2);
        line('M24-82Q77-80 105-144','#ef948c',2.1);
      });
      paint('M-143 45Q-108 37-99-10C-78-140 78-140 99-10Q108 37 143 45Q126 69 95 61Q72 80 45 76Q0 107-45 76Q-72 80-95 61Q-126 69-143 45Z',
        radial(-24,-57,150,'#ac668f','#6b2b58','#291434','#641847'),ink,4);
      pair(()=>{
        paint('M0-108Q56-106 77-67Q94-28 112 20L138 44Q95 30 77 8Q74-33 54-61Q29-98 0-108',
          linear(92,-87,56,33,'#e997a1','#74375c','#260d31'),'#ff9d99',1.2);
        paint('M2-107Q49-94 65-31Q25-47 6-94Z',linear(2,-109,68,-31,'#f198ac','#b64888','#561741'));
        paint('M11-99Q25-96 38-77Q20-80 11-99','#ffe2d2be');
        paint('M23-82Q37-75 42-67L30-72Z','#ffe2d28e');
        line('M0-104Q62-80 72-10M70-65Q83-33 88-18','#e7789b',1.8);
        for (let i=0;i<9;i++) {
          const a=81-39*cos(i*.43), b=-53+i*12;
          dot(a,b,1.3+(i%3),i%3===1?'#ffcaab':'#e772a3');
          dot(a+5,b+5,.91,'#ffe1bd');
        }
        paint('M0 55Q53 35 87 39L136 46Q123 68 98 56Q77 76 52 67Q19 92 0 85',
          linear(0,40,0,86,'#451130','#8b2d5e','#cd5574'),ink,2);
        line('M0 80Q22 86 51 62Q82 71 97 51Q112 64 132 48','#ffc7ac',2);
        for(let i=1;i<=4;i++){
          const u=i*24, v=72-i*5;
          oval(u,v,4.5,7,'#421034','#fb9e93',1.5);
          dot(u,v+1,2,'#ffa87d');
        }
      });
      if(phase) {
        paint('M0-153L11-122L39-129L26-105L0-83L-26-105L-39-129L-11-122Z',
          linear(0,-153,0,-83,'#d987a0','#8a1f4a','#381436'),ink,2);
        paint('M0-143L6-120L0-99L-6-120Z',pink);
      }
      c.restore();
      eye();
    }

    function stone() {
      const rock=linear(0,-177,0,111,'#7d6971','#42283f','#1b142c','#51303b');
      const iron=linear(0,-147,0,81,'#ebae69','#803b40','#331930','#c3704f');
      function rivet(u,v,r) {
        dot(u,v,r,'#271629','#cd8757',1.36);
        dot(u,v,r*.56,'#8f473a');
        dot(u-.22*r,v-.28*r,r*.24,'#eea567');
      }
      pair(s=>{
        c.translate(0,5*sin(t*1.9+s));
        paint('M35-51L83-113L129-97L157-115L181-77L197-43L156-3L101 10Z',rock,ink,4);
        paint('M83-113L129-97L157-115L142-89L111-85L98-92Z','#bc7560');
        paint('M135-79L154-106L178-71L162-50L141-52Z','#654855');
        line('M180-63L148-34L112-39L86-78M170-61L146-41L114-46L103-64','#a86f58',3);
        line('M126-91L131-72L120-58L133-60L132-43','#27142d',4);
        rivet(146,-66,10);
        c.translate(153,-36);
        c.rotate(.1*sin(t*2+s)-.36*charge-.2*phase);
        // 分離した前腕と拳。石の指が炉を抱きこむ。
        paint('M0 5L48 29L26 94L-31 71Z','#25162a',ink,4);
        paint('M-4-15L26-21L68 14L63 58L40 72L7 55L-18 31Z',
          linear(6,2,58,65,'#5f4553','#372039','#160e24'),ink,5);
        paint('M26-21L68 14L50 22L14-7Z','#8e6066');
        line('M-7 16L3-3L38 23L21 39Z','#bf7a50',3);
        paint('M-14 10L61 59L53 78L-28 29Z',iron,ink,4);
        line('M-17 16L58 65','#e89c60',2);
        c.translate(12,74);
        c.rotate(.09*sin(t*2.9+s)-.27*warn);
        paint('M-47-48L39-4L10 45L-56 57L-83 21L-78-11Z',rock,ink,5);
        paint('M39-4L24 23L-11 38L-1-18Z','#211225');
        for(let i=0;i<4;i++){
          c.save();
          c.translate(-25-i*20,22-i*8);
          c.rotate(.33+i*.14-.24*warn);
          paint('M-12-13L2-19L15-8L16 18L7 33L-13 29L-17 5Z',linear(-17,-9,11,26,'#86616a','#35243a','#170d24'),ink,3);
          paint('M-9-11L0-15L13-6L-3-5L-10 7Z','#aa775f');
          line('M-12 14L7 18L14 11','#70414a',3);
          c.restore();
        }
        rivet(-15,-12,9);
        if(phase) {
          line('M18-10L3 1L13 9L-5 16L-3 30M-54 0L-45 6L-40-2L-29 2','#db5a49',2);
        }
      });
      // 石冠の奥に佇む顔。
      c.save();
      c.translate(0,-124-11*phase+4*cos(t*2));
      paint('M-37-16H37L64 74H-64Z','#2b1731',ink,4);
      paint('M-68-62L-31-46L0-81L31-46L68-62L54 2L26 23H-26L-54 2Z',
        linear(0,-75,0,29,'#935863','#523348','#1d102a'),ink,4);
      pair(()=>{
        paint('M0-80L29-45L67-62L53-18L28-37L0-14',linear(22,-80,22,-25,'#f89d4e','#943738','#663347'),ink,3);
        line('M6-66L27-41L61-56L51-31',brass,2);
        paint('M6-15L46-22L38-9L14-6Z',ink);
        paint('M9-14L43-20L34-12L15-8Z','#ff6634');
        glow(24,-15,17,'#ff5012a8');
        paint('M50-9L33-3L13 18L39 13Z','#754452',ink,2);
        line('M12-3L6 6L6 18M20 0L13 10L13 17',brass,1.75);
      });
      paint('M0-56L10-30L0-19L-10-30Z',iron,brass,2);
      c.restore();
      // 炉の外枠は六角の石組み、中心は風を吸い込む熾火。
      repeat(8,PI/8,()=>{
        paint('M-41-90L-40-108L-26-116H26L40-108L41-90L23-67H-23Z',rock,ink,3);
        paint('M-39-107L-25-115L25-115L39-107L23-104H-23Z','#96706b');
        line('M-29-101H29L18-83H-18Z','#a76850',2);
        rivet(0,-99,6.8);
      });
      dot(0,0,91,'#2a1428',ink,5);
      dot(0,0,86,'#4d1723',brass,3);
      dot(0,0,78,radial(0,0,81,'#fff197','#ff9323','#cb3122','#65122d'),ink,4);
      repeat(14,-t*.24, j=>{
        c.save();
        c.scale(1, .88+.1*sin(t*4+j*9)+.16*warn);
        paint('M-14-39Q-2-50-6-75Q11-62 8-42L14-49L11-36Z',
          linear(0,-75,0,-33,'#ff4e22','#ffae39','#fff9ca'));
        c.restore();
      });
      repeat(8,t*.31,()=>{
        paint('M-5-79L0-92L5-79L7-59L0-48L-7-59Z',iron,ink,2.5);
        line('M0-79V-57',brass,1.3);
      });
      eye(true);
      for(let i=0;i<18;i++){
        const f=(t*.53+i*.061)%1;
        const a=sin(i*5.1)*(70+f*100)+sin(f*7+i)*9;
        const b=-41-f*158;
        oval(a,b,(1-f)*2.8,4-f*3,'#ff9953');
      }
    }

    // 羽化していく繭。鱗粉の模様は羽面に固定し、翅脈と一緒に折り畳む。
    function moth() {
      const fly=sin(2.35*t+.4*sin(1.3*t));
      const silk='#ecc2b994';
      pair(s=>{
        c.rotate(.072*sin(t*2.35+.2*s));
        c.scale(.78+.14*fly+.064*phase,.92+.08*phase);
        // 尾状突起のある後翅。
        c.save();
        c.rotate(-.19*fly+.12*phase);
        const lower='M44-15Q168-66 257 15Q245 35 235 53L247 67L219 84L224 101L192 106Q183 128 205 164Q237 228 169 267Q196 204 146 160Q73 150 44 53Z';
        paint(lower,linear(80,-40,176,190,'#120c2c','#34234b','#7f3658','#35214d','#1d102b'),ink,5);
        line('M248 19Q205 28 172 80Q142 127 179 155Q214 193 187 242M188 116Q137 161 84 66',
          '#a85a79',3.5);
        paint('M75 31Q124 77 189 13Q143 72 156 103Q101 91 75 31', '#1d1435');
        paint('M104 58L153 50L141 82Z','#a73164');
        line('M88 32L146 86L129 88L93 62L120 102','#cf7585',1.6);
        for(let j=0;j<6;j++){
          c.save();
          c.translate(216-j*9, 30+j*25);
          c.rotate(.67-.26*j);
          oval(0,0,4.7,10,'#371432','#eca09c',1.4);
          oval(0,0,1.75,5,'#f59898');
          c.restore();
        }
        c.restore();
        // 肩から先へしなる前翅。
        c.rotate(.14*fly+.1-.085*phase-.07*charge);
        const upper='M46 22Q43-105 125-136Q222-160 314-229Q310-198 286-176Q301-183 330-195Q321-145 269-112L298-110Q291-78 258-59L282-45Q248-6 200 7L205 24L175 17Q148 35 102 30Z';
        paint(upper,linear(162,-204,186,34,'#6e3b6b','#372358','#291739','#6c294c','#160b29'),ink,5);
        c.save();
        c.clip(paths.get(upper));
        for(let j=0;j<7;j++){
          c.save();
          c.translate(72,6);
          c.rotate(-1.17+j*.15);
          c.scale(1.05+.39*sin(j*.52),1);
          paint('M7 0Q46-23 175-27Q134 0 7 0Z',
            linear(23,0,174,-24,'#481336','#97325e','#492247','#231032'),'#e0909966',1.5);
          paint('M115-16Q136-26 162-22Q140-16 115-16',j%2?'#d98395':'#916388');
          c.restore();
        }
        for(let j=0;j<46;j++) {
          const u=80+(j*67%250), v=-205+j*53%240;
          dot(u,v,.8+1.4*abs(sin(j*6.57)),j%3?'#eb99be7d':'#ffe6d4c4');
        }
        c.restore();
        line('M52-39Q94-120 160-137Q220-151 310-221M282-171L318-185Q313-149 259-106L286-101Q277-77 247-61',
          '#cd84ab',2.7);
        // 前翅の眼状紋。
        c.save();
        c.translate(162,-66);
        c.rotate(-.66);
        paint('M-74 0Q-2-98 96 1Q43 7 18 31Q-21 64-74 0Z',radial(0,0,78,'#19112c','#452353','#c0537c'),ink,4);
        line('M-68-1Q-5-77 81-2Q31 11 3 34Q-25 44-68-1Z','#ffadad',2);
        dot(0,0,31,'#8f4879');
        dot(3,-4,29,'#1e1035');
        dot(1,0,18,phase?'#85234a':'#4b2957');
        paint('M-17 0Q0-9 17 0Q0 9-17 0',phase?'#ec5771':'#a05c85');
        if(phase===2)dot(0,0,4.5,ink);
        c.restore();
        // 触角と先で震える薄膜。
        c.save();
        c.rotate(.09*sin(3*t+s)-phase*.08);
        paint('M16-53Q59-174 126-213Q77-175 84-142L71-151L69-122L59-132Q47-121 31-57Z',
          linear(67,-211,32,-66,'#f99caf','#9b5174','#39193a'),ink,2);
        line('M19-53Q64-182 123-210',silk,2);
        for(let j=0;j<6;j++) {
          c.save();
          const f=.34+j*.103, g=1-f;
          c.translate(19*g*g+128*f*g+123*f*f,-53*g*g-364*f*g-210*f*f);
          line('M0 0L13 20','#d79098',1.5);
          c.restore();
        }
        c.restore();
      });
      // 日食の縁と、それを包む糸。
      const spin=t*.31;
      repeat(18,spin,j=>{
        c.save();
        c.scale(1,.91+.08*sin(t*3+j*4)+.05*phase);
        paint('M-14-67Q-23-104 8-133Q3-98 15-83Z',
          linear(0,-140,0,-79,'#ff9966','#ab2553','#32142f'),ink,2.4);
        line('M-7-88Q-10-106 3-121','#ffb175',1.8);
        c.restore();
      });
      oval(0,0,84,119,radial(12,-17,123,'#110d20','#2b112e','#a03353'),ink,4);
      pair(()=>{
        for(let i=0;i<7-2*phase;i++) {
          c.save();
          c.rotate((i-3)*.061);
          c.translate(i*3,i*4);
          paint('M-45-91Q44-84 81-4Q36-68-45-91',
            linear(-30,-90,64,-12,'#e398ae','#752c5c','#b9486a'),ink,1);
          line('M-46-91Q28-84 70-27M72-17Q41 77-48 79',silk,1.4);
          c.restore();
        }
      });
      dot(0,0,77,radial(0,0,78,'#150a21','#110a21','#2b1030','#f45155'),pink,2);
      glow(0,-69,28,'#ff81395e');
      repeat(12,-spin,j=>{
        paint('M0-88L6-77L0-66L-6-77Z',j%3? '#be3d62':'#f1876b',ink,1.6);
      });
      eye();
    }
    glow(0,0,221,'#0f062aa8');
    if(level===1) jelly();
    if(level===3) stone();
    if(level===4) moth();
    // 胴の接触範囲をなぞる赤い棘。攻撃の直前だけ光を中央へ引き寄せる。
    dot(0,0,99,null,'#681232',4);
    dot(0,0,99,null,'#ff5871',1.85+1.5*warn);
    repeat(12,.08*t,()=>{
      paint('M-6-98L0-109L6-98L0-95Z',hot,'#ffb7ac',1.2);
    });
    if(warn>0){
      c.globalAlpha*=Math.min(1,4*warn);
      glow(0,0,99+42*charge,'#ff093480');
      c.save();
      c.scale(1-.66*warn,1-.66*warn);
      dot(0,0,128,null,'#ffb29e',2);
      repeat(8,t,()=>{
        paint('M0-143L5-125L0-97L-5-125Z','#ff9285');
      });
      c.restore();
      c.globalAlpha*=charge;
      glow(0,0,64,'#ffdf98');
      dot(0,0,13,'#ffefcd');
    }
    c.restore();
  }
  window.Guardians = { draw };
})();
