// 空の奥行きは雲・遠い島・手前の庭を別々に動かして描く。
(() => {
  'use strict';

  const tau = Math.PI * 2;
  const { sin, cos, floor } = Math;
  const pick = (r, a) => a[floor(r() * a.length)];
  function dice(seed) {
    let s = seed | 0;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function paint(w, h, fn, scale = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = w * scale;
    canvas.height = h * scale;
    const c = canvas.getContext('2d');
    c.scale(scale, scale);
    c.lineJoin = c.lineCap = 'round';
    fn(c);
    return canvas;
  }
  function grade(g, colors) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  const wash = (c, y, y2, colors) => grade(c.createLinearGradient(0, y, 0, y2), colors);
  function bloom(c, x, y, size, color) {
    const g = grade(c.createRadialGradient(x, y, 0, x, y, size), [color, color.slice(0,7) + '00']);
    c.fillStyle = g;
    c.fillRect(x - size, y - size, size*2, size*2);
  }
  function fill(c, color, path) {
    c.fillStyle = color;
    c.fill(typeof path === 'string' ? new Path2D(path) : path);
  }
  function line(c, color, w, path) {
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke(typeof path === 'string' ? new Path2D(path) : path);
  }
  function oval(c, color, x, y, rx, ry = rx, a = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, tau);
    c.fill();
  }
  function star(c, x, y, r, color) {
    c.save();
    c.translate(x, y);
    c.scale(r, r * 1.45);
    fill(c, color, 'M0 -1 Q.08 -.07 .84 0 Q.08 .07 0 1 Q-.08 .07 -.84 0 Q-.08 -.07 0 -1');
    c.restore();
  }
  // 空、雲のてっぺん、斜面、影、底の照り返し、山なみ、遠い島の霞。
  const palettes = [
    { sky:['#2377c8','#43bdea','#81e1f3','#d9fbf4','#79cde3'],
      cloud:['#fffef1','#e1f8ff','#a8dbf5','#80bde6','#d0f5f7'], peak:'#69b8d6', mist:'#bcf1fd', light:'#fff5b7' },
    { sky:['#444fba','#769fe6','#afcefd','#ffe2da','#9fa3dc'],
      cloud:['#fff9e7','#ffe8e9','#c6c9f4','#918bd7','#ffdbe1'], peak:'#8b95db', mist:'#e2dffe', light:'#ffd498' },
    { sky:['#835790','#e97c79','#ffc581','#fff4ba','#ed988b'],
      cloud:['#fff3b5','#ffd190','#f2917d','#b75e78','#ffd2a1'], peak:'#ae677d', mist:'#ffc89d', light:'#ffe48e' },
    { sky:['#140f48','#272274','#485aca','#9583e3','#4e5ab7'],
      cloud:['#97bffc','#7c8adb','#4d51a2','#302a75','#785cac'], peak:'#433e99', mist:'#7474dc', light:'#93dfff' },
    { sky:['#286ac0','#67adc9','#fddfac','#ffecc0','#f39d86'],
      cloud:['#fffadc','#ffeeba','#f8b897','#b490b4','#ffd7af'], peak:'#b18ba4', mist:'#ffdaa9', light:'#fff9a9' }
  ];
  function aurora(c, r) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let band = 0; band < 3; band++) {
      for (let i = -120; i < 920; i++) {
        const x = i * 2;
        const y = 175 + sin(i * .009 + band) * 76 + sin(.022*i + .18*band)*26 + band*12;
        const h = 170 + sin(.035*i) * 50 + 110*r();
        const tint = ['#228bd0','#29e9b3','#f070fd'][band];
        c.fillStyle = wash(c, y - h, y+35, [tint+'00', tint+'05', tint+'10', tint+'1c', tint+'00']);
        c.save();
        c.translate(x,0);
        c.transform(1,0,.25-.00032*x,1,0,0);
        c.fillRect(0, y-h, 4.8, h+35);
        c.restore();
      }
    }
    c.restore();
  }
  function heavens(c, phase, route, p) {
    const r = dice(203 + 971*route);
    const night = phase === 3;
    c.fillStyle = wash(c, -40, 820, p.sky);
    c.fillRect(0,0,1600,900);
    const x = [1200,1125,1050,1250,1000][phase] + 45*sin(route * 4);
    const y = [125,160,285,130,325][phase] + 20*cos(route);
    if (night) {
      aurora(c,r);
      for (let i=0; i<830; i++) {
        const xx = r()*1600, yy = r()**1.3*492;
        c.globalAlpha = .15 + .75*r();
        oval(c, i%6===0 ? '#a2ffff' : '#fffaea', xx, yy, .35 + r()**4 * 1.6);
      }
      c.globalAlpha = 1;
    } else {
      // 淡い斜光と巻雲。
      for (let i=0; i<14; i++) {
        const x0 = r() * 1800, w = r()**2*62+3;
        fill(c, wash(c, -40, 440, ['#ffffec19','#fffdf100']), 'M'+x0+' -50 l'+w+' 0 -460 560 h-'+(w*1.9)+' Z');
      }
      for (let i=0; i<20; i++) {
        c.save();
        c.translate(r()*1900-230, r()*460);
        c.scale(.4+r()*2, .3+r()*1.1);
        c.rotate(-.1 - r() * .2);
        fill(c,'#fffefa23','M0 0 Q85 6 172 -1 L142 4 Q192 3 225 1 Q140 12 107 9 L126 7 Q30 6 0 0');
        c.restore();
      }
    }
    const radius = [49,48,73,48,72][phase];
    bloom(c,x,y,night ? 250 : 515,p.light+'75');
    bloom(c,x,y,140,night ? '#c6fffe6a' : '#fffed6a8');
    oval(c,'#ffffec1f',x,y,radius*1.5);
    oval(c,'#ffffee40',x,y,radius*1.15);
    oval(c,night ? '#dbfaff' : '#ffffdf',x,y,radius);
    if (night) {
      for (let i=0; i<20; i++) {
        const a=r()*tau, d=r()*34;
        oval(c,'#81b9e640',x+cos(a)*d,y+sin(a)*d,2+r()*8);
      }
    }
    // 雲の谷の向こうの、雪をまとった遠峰。
    for (let j=0; j<3; j++) {
      const base = 628 + 58*j;
      c.globalAlpha = .31+j*.13;
      const slope = wash(c, 446+j*55, base+50, [p.peak,p.peak,p.mist]);
      for (let i=-2; i<14; i++) {
        c.save();
        c.translate(138*i+r()*85,base);
        c.scale(.6+r()*.9,.6+r()*.5);
        const h=96+r()*115;
        c.scale(1, h/200);
        fill(c,slope,'M-222 32 L-118 -68 -92 -85 -69 -123 -43 -135 -17 -170 -10 -172 0 -200 22 -171 38 -165 76 -105 89 -102 118 -65 155 -44 240 40 Z');
        fill(c,p.cloud[1]+'99','M-53 -131 L-17 -170 -10 -172 0 -200 22 -171 38 -165 64 -122 33 -149 18 -147 10 -166 -15 -133 -9 -151 Z');
        fill(c,p.cloud[0]+'69','M0 -200 L22 -171 38 -165 76 -105 89 -102 120 -62 67 -99 47 -106 42 -120 21 -142 14 -135 6 -165 Z');
        c.restore();
      }
    }
    c.globalAlpha = 1;
    c.fillStyle=wash(c,500,768,[p.mist+'00',p.mist+'ba',p.mist]);
    c.fillRect(0,500,1600,400);
  }

  // 雲の大きな輪郭に大小の房を足し、光の側と陰の側で房の形を描き分ける。
  function cloud(c, x, y, scaleX, scaleY, p, seed, small = false) {
    const r=dice(seed);
    const [top,bright,shade,deep,bottom]=p.cloud;
    c.save();
    c.translate(x,y);
    c.scale(scaleX,scaleY);
    const outline=new Path2D();
    function puff(x,y,w,h,a=0) {
      outline.moveTo(x+w*cos(a),y+w*sin(a));
      outline.ellipse(x,y,w,h,a,0,tau);
      outline.closePath();
    }
    puff(0,-16,302,43);
    const mounds = [
      [-265,-17,56,35],[-220,-54,52,43],[-176,-52,70,73],[-112,-119,68,56],
      [-44,-136,92,106],[32,-119,79,65],[91,-80,72,70],[166,-62,49,46],[212,-30,73,44],[275,-14,63,22],
      [-152,0,111,36],[-68,-5,83,60],[27,-2,52,34],[137,-5,84,42],[219,0,81,20]
    ];
    for(const item of mounds){
      let [px,py,w,h]=item;
      px+=r()*13; py+=r()*18; w*=.94+.22*r(); h*=.84+.35*r();
      puff(px,py,w,h);
      for(let i=0; i<(small ? 4 : 13); i++) {
        const a=r()*tau, d=.83+r()*.12;
        const s=w*(.07+.25*r()**2);
        puff(px+cos(a)*w*d,py+sin(a)*h*d,s,s*(.61+r()*.36));
      }
    }
    c.clip(outline);
    c.fillStyle=wash(c,-235,56,[top,bright,shade,deep,bottom]);
    c.fillRect(-410,-320,820,450);
    // 染み込んだような影と斜めの刷毛目。
    for(let i=0; i<(small?8:32); i++) {
      const a=r()*600-300, b=-197*r()**2;
      const w=16+r()*79;
      oval(c, i%3===0 ? deep+'28' : top+'39',a,b,w,w*(.04+r()*.28),-.14);
    }
    for (let i=0; i<mounds.length-5; i++) {
      const [px,py,w,h]=mounds[i];
      c.save();
      c.translate(px+14,py+12);
      c.scale(w*.01,h*.01);
      fill(c,wash(c,-106,96,[top,bright+'a1',shade+'05']),
        'M-116 -4 Q-114 -66 -72 -70 C-49 -127 51 -119 64 -69 Q117 -55 111 12 Q85 -50 51 -33 Q27 -64 0 -29 Q-34 -58 -68 -25 Q-85 -39 -116 -4');
      fill(c,wash(c,-55,119,[shade+'02',deep+'47',deep+'00']),
        'M-73 77 Q-80 -24 -25 -28 Q-26 -1 4 3 Q41 -26 66 6 Q80 -36 65 -68 Q121 -25 102 51 Q100 109 -73 77');
      c.restore();
    }
    for(let i=0; i<(small?6:24); i++) {
      const a=670*r()-336,b=-96*r()**3, s=10+r()*57;
      oval(c,wash(c,b-s*.69,b+s*.6,[bright+'95',shade+'00']),a,b,s,s*.7);
    }
    c.restore();
  }
  function clouds(c, phase, route, p) {
    const r=dice(143+651*route);
    const base=956*(route+5);
    c.translate(96,0);
    c.globalAlpha=.75;
    cloud(c,490,490,.82,.49+r()*.24,p,base+5);
    cloud(c,1080,510,-.86,.58+r()*.25,p,base+3);
    c.globalAlpha=1;
    cloud(c,80+100*r(),417+70*r(),-1.38,1+r()*.46,p,base);
    cloud(c,1510-120*r(),432+52*r(),1.21,.98+r()*.38,p,base+1);
    cloud(c,-18,560,1.53,.7,p,base+8);
    cloud(c,1590,574,-1.39,.84,p,base+12);
    for (let i=0; i<6; i++) cloud(c,340*i,692+56*r(),.87+r()*.32,.3+r()*.39,p,base+i+70,true);
    c.fillStyle=wash(c,621,748,[p.mist+'00',p.mist]);
    c.fillRect(-96,621,1792,300);
    for (let i=0; i<5; i++) cloud(c,425*i,785+140*r(),i%2 ? -1.38 : 1.26,.48+r()*.3,p,base+i+146,true);
    c.fillStyle=wash(c,739,899,[p.cloud[2]+'00',p.cloud[2]]);
    c.fillRect(-96,739,1792,161);
    for (let i=0; i<3; i++) cloud(c,730*i,965+70*r(),1.9,.62+r()*.36,p,base+i+184,true);
    for(let i=0; i<90; i++) {
      const x=r()*1780-80, y=r()*336+356, w=14+155*r()**2;
      oval(c,p.cloud[1]+'69',x,y,w,1+r()*w*.037,-.018);
    }
  }

  // 小さな町の瓦屋根と風車。
  function hamlet(c, x, y, k, t, p, seed, mill) {
    const r=dice(seed);
    c.save();
    c.translate(x,y);
    c.scale(k,Math.abs(k));
    fill(c, wash(c,0,95,[p.peak,p.mist]), 'M-106 0 L-99 28 -71 35 -60 50 -37 52 -31 61 -13 74 11 81 18 65 31 67 54 40 85 29 101 4Z');
    fill(c,p.mist+'65','M-77 14 L-65 42 -39 51 -56 20 -22 23 3 71 7 23Z');
    oval(c,p.peak,-2,0,105,22);
    oval(c,p.mist+'9a',0,-5,98,12);
    for(let j=0;j<18;j++){
      const xx=r()*171-84, h=10+r()*30;
      fill(c,p.peak,'M'+xx+' '+(-h-6)+' l-8 '+h+' h16Z');
    }
    for (let i=0; i<5; i++){
      const xx=i*22-76, yy=-19-r()*15, w=10+r()*9;
      c.fillStyle=p.cloud[1];
      c.fillRect(xx,yy,w,-yy-4);
      c.fillStyle=p.peak;
      c.fillRect(xx+w*.57,yy,w*.43,-yy-4);
      fill(c,p.peak,'M'+(xx-4)+' '+yy+' l'+(w/2+2)+' -13 '+(w/2+7)+' 13Z');
      c.fillStyle=p.light;
      c.fillRect(xx+3,yy+4,4,6);
    }
    if (mill) {
      c.translate(36,-63);
      fill(c,p.cloud[1],'M-12 -7 L-24 61 21 61 13 -7Z');
      fill(c,p.peak,'M5 -7 L9 61 21 61 13 -7Z M-20 -4 L-3 -31 20 -4Z');
      c.rotate(-t*.39);
      for(let i=0;i<4;i++){
        c.rotate(tau/4);
        fill(c,p.peak,'M-1 0 L-1 -57 10 -57 6 -12 1 -12 1 0Z');
        fill(c,p.cloud[1],'M1 -55 L9 -55 5 -15 1 -15Z');
      }
      oval(c,p.peak,0,0,4);
    }
    c.restore();
  }
  function air(c,t,p,route,night) {
    const r=dice(972*route+997);
    for(let i=0; i<12; i++) {
      const x=(r()*2100 + t*(7+14*r()))%2100-400, y=95+r()*457;
      c.save();
      c.translate(x, y+sin(.3*t+i)*6);
      c.scale(.24+r()*.6,.24+r()*.42);
      c.rotate(-.07);
      c.globalAlpha*=.15+.4*r();
      fill(c,p.cloud[0],'M0 0 Q93 0 156 -7 Q175 -22 201 -19 Q216 -42 254 -30 Q294 -31 288 -12 Q309 -18 329 -5 Q361 -4 408 2 Q204 -2 150 3 Z M80 7 L250 4 190 9Z');
      c.restore();
    }
    for(let i=0; i<8; i++){
      const x=(t*22+route*203+2000)%2200-200-21*i;
      const y=233+57*sin(x/277)+sin(i*3.7)*24 - 8*sin(t*.8+i);
      c.save();
      c.translate(x,y);
      const f=sin(t*3.6+i*.8);
      c.scale(.7+.29*r(),.34+f*.56);
      fill(c,p.peak,'M0 7 Q-3 1 -13 -4 Q-3 -4 0 2 Q6 -4 14 -4 Q4 0 0 7');
      c.restore();
    }
    for(let i=0; i<(night ? 68 : 20); i++){
      const x=r()*1600, y=r()*520;
      const phase=i*1.95+t*(.7+r()*.6);
      const size=Math.max(0,sin(phase))**4*(2+4*r());
      if(size>.5) star(c,x,y,size,p.cloud[0]);
    }
  }
  let last;
  function back(c,phase=0,t=0,route=0) {
    const p=palettes[phase];
    if(!last || last.phase!==phase || last.route!==route) {
      last={phase, route,
        sky:paint(1600,900,g=>heavens(g,phase,route,p)),
        vapor:paint(1792,900,g=>clouds(g,phase,route,p))};
    }
    c.save();
    c.drawImage(last.sky,0,0);
    c.drawImage(last.vapor,-96+75*sin(.043*t+route),0);
    const alpha=c.globalAlpha;
    c.globalAlpha=alpha*.67;
    const dir=route%2 ? 1 : -1;
    hamlet(c,800+dir*674+32*sin(.09*t),331+18*cos(route)+6*sin(.47*t+route),-dir*.96,t,p,route+4,true);
    c.globalAlpha=alpha*.52;
    hamlet(c,800-dir*551+62*sin(t*.05),258+53*sin(route)+5*cos(.65*t),dir*.48,t,p,route+313,false);
    c.globalAlpha=alpha*.44;
    hamlet(c,843+213*sin(route)+38*cos(.12*t),399+7*cos(.41*t),.37,t,p,route+513,true);
    c.globalAlpha=alpha;
    air(c,t,p,route,phase===3);
    c.restore();
  }

  // ひとつの庭を幅400で描く。手前の芝と岩の切れ目に沿って草花や蔓を植える。
  const rockColors = ['#3e3a51','#564259','#704a59','#945759','#b1715b','#da9766','#f7be73'];
  function cliff(c,r,phase) {
    const taper= .64+r()*.36;
    const off=(r()-.5)*75;
    const n=12;
    const drop=(i)=> 50+taper*134*(1-Math.abs(i/n*2-1))**.67;
    // 対岸の暗い岩から描き、柱ごとの割れ目には暖色の照り返しをつける。
    fill(c,'#49354a','M-185 5 L-139 78 -17 '+(142*taper)+' 36 '+(136*taper)+' 133 82 181 8 Z');
    const stones=[];
    for(let i=0;i<=n;i++) {
      const x=-168+i*336/n, w=39+r()*13;
      const y=drop(i)+r()*29;
      const d=-x*(.11+r()*.18)+off*Math.max(0,1-Math.abs(x/176));
      const side=(x+200)/400;
      stones.push({x,w,y,d,side,i});
    }
    for(const {x,w,y,d,side} of stones.sort((a,b)=>Math.abs(b.x)-Math.abs(a.x))){
      const low= x+d;
      const l=low-w*.34, h=low+w*.35;
      const m=low+(r()-.55)*w*.37;
      const idx= Math.min(4, 1+floor(side*1.9+r()*1.9));
      const f = x-w*.45, a = x+w*.48;
      const k = x+d*.62;
      const yy=y*(.44+r()*.23);
      const piece = new Path2D();
      piece.moveTo(f,4);
      piece.lineTo(a,4);
      piece.lineTo(k+w*.41, yy*.94);
      piece.lineTo(h-2, y-22);
      piece.lineTo(h-4,y-5);
      piece.lineTo(m,y);
      piece.lineTo(l+4,y-7);
      piece.lineTo(l+1,y-19);
      piece.lineTo(k-w*.49,yy+6);
      piece.closePath();
      fill(c,wash(c,18,y,[rockColors[0],rockColors[idx],rockColors[Math.max(0,idx-1)]]),piece);
      c.save();
      c.clip(piece);
      fill(c,rockColors[0]+'89','M'+f+' 0 L'+(x+6)+' 0 '+(k-4)+' '+(yy-11)+' '+(m-4)+' '+(y-35)+' '+(m+3)+' '+y+' '+(l-15)+' '+y+'Z');
      fill(c,rockColors[idx+1]+'ab','M'+a+' 6 L'+(k+9)+' '+(yy+2)+' '+(h-6)+' '+(y-18)+' '+(m+8)+' '+y+' '+(h+25)+' '+y+' '+(a+44)+' 8Z');
      fill(c,rockColors[0]+'9c','M'+(l-8)+' '+(y-30)+' L'+m+' '+(y-8)+' '+h+' '+(y-21)+' V'+y+' H'+(l-9)+'Z');
      for(let j=0; j<7; j++){
        const s=r(), xx=x+d*s+(r()-.5)*w*.85, y1=y*s;
        const length=1+r()**2*17;
        fill(c,pick(r,['#ffb78366','#632b4563','#351f487c']),'M'+xx+' '+y1+' l'+(length*d/y)+' '+length+' -3 -4Z');
      }
      c.restore();
    }
    c.save();
    c.globalCompositeOperation='source-atop';
    c.fillStyle=wash(c,10,87,['#3c2139','#39203896','#7b424000']);
    c.fillRect(-225,0,450,90);
    c.fillStyle=wash(c,82,235,['#50959c00',phase===3?'#725bbd6b':'#65e0dd57']);
    c.fillRect(-225,82,450,142);
    c.restore();
  }
  function ivy(c,r,x,y,reach,green) {
    const wiggle=r()*10, a=r()*tau, dx=7*(r()-.5);
    const path = new Path2D();
    for(let i=0; i<reach;i+=3) path.lineTo(x+wiggle*sin(i*.08+a)+dx*i/reach,y+i);
    line(c,'#214d43',2.2,path);
    for(let i=0,j=0; i<reach; i+=3.5+r()*7, j++){
      const s=j%2===0?1:-1;
      const length=(1-i/reach*.64)*(6+r()*7);
      const xx=x+wiggle*sin(i*.08+a)+dx*i/reach, yy=y+i;
      c.save();
      c.translate(xx,yy);
      c.scale(s*length,length);
      c.rotate((r()-.4)*.8);
      const col=pick(r,green);
      fill(c,'#1c5349','M0 0 Q1 -.55 1.26 1.12 Q-.28 1.24 0 0');
      fill(c,col,'M0 0 Q1 -.55 1.26 1.12 Q.26 .56 0 0');
      c.restore();
    }
  }
  const bushLight=['#57be67','#83d956','#91d747','#c4ea4d','#d5ef72'];
  const bushDark=['#195747','#1f7757','#27935e','#3db260','#5cc05c'];
  const berry=['#fd9152','#ef6156','#ffe580','#fb6875','#fff9be'];
  function bush(c,r,x,y,radius) {
    c.save();
    c.translate(x,y);
    c.scale(radius,radius);
    oval(c,bushDark[0],0,0,.95,.73);
    for(let i=0;i<48;i++){
      const a=tau*.618*i, d=.46+r()*.43, size=.12+r()*.31;
      const u=cos(a)*d, v=sin(a)*d*.7;
      oval(c,bushDark[Math.max(0,Math.min(4, floor(1.4+u-v*2.05+r()*1.3)))],u,v,size,size*.76,a);
    }
    for(let i=0;i<39;i++){
      const a=r()*tau,d=r()*.84, u=.11+cos(a)*d, v=-.46+sin(a)*d*.51;
      const s=.04+.18*r();
      oval(c,pick(r,bushLight),u,v,s,s*.54,r()*3);
    }
    if(r()>.37) for(let i=0;i<7;i++) {
      const a=r()*5+.34;
      const u=cos(a)*r()*.88,v=sin(a)*r()*.48;
      oval(c,pick(r,berry),u,v,.11);
      oval(c,'#fffeb8',u+.02,v-.04,.033);
    }
    c.restore();
  }
  function tuft(c,r,x,y,h,colors) {
    for(let i=0;i<5;i++) {
      const xx=x-5+r()*11, dx=(i-2)*h*.36, hh=h*(.3+r()*.85);
      fill(c,pick(r,colors),'M'+xx+' '+y+' q0 -'+(hh*.61)+' '+dx+' -'+hh+' q'+(-dx+3)+' '+(hh*.57)+' 3 '+hh+'Z');
    }
  }
  function meadow(c,r,phase,seed) {
    c.translate(220,102);
    const night=phase===3;
    cliff(c,r,phase);
    for(let i=0;i<18;i++){
      const x=(r()-.5)*372;
      ivy(c,r,x,14+29*Math.sqrt(1-(x/200)**2),21+r()**2*99,bushDark);
    }
    const base=new Path2D();
    base.ellipse(0,10,196,47,0,0,tau);
    fill(c,wash(c,0,56,['#acda50','#69b93f','#268853','#1d6449']),base);
    const glade=new Path2D();
    glade.ellipse(0,0,195,38,0,0,tau);
    fill(c,wash(c,-39,42,['#7bbe38','#cee644','#dff26a','#a0d840','#73be3c']),glade);
    c.save();
    c.clip(glade);
    const light=grade(c.createLinearGradient(-191,0,185,0),['#588d3190','#fffda400','#fff99271']);
    c.fillStyle=light;
    c.fillRect(-198,-39,400,82);
    // 草地に投じる木漏れ日。
    for(let i=0;i<175;i++){
      const a=r()*tau, d= r()**.38;
      const x=cos(a)*196*d, y=sin(a)*38*d;
      oval(c,pick(r,['#fffb9747','#6fa93d3f','#fff1ab75','#f8ffb39d']),x,y,1+r()**3*22,.35+r()**3*3.1,-.06);
    }
    c.restore();
    for(let i=0;i<82;i++) {
      const a=i/81*Math.PI;
      const x=190*cos(a), y=43*sin(a)+5;
      const w=7+r()*9;
      oval(c,pick(r,bushDark),x,y,w,w*.72);
    }
    for(let i=0;i<16;i++) {
      const x=(r()-.5)*369;
      const y=4+34*Math.sqrt(1-(x/196)**2);
      ivy(c,r,x,y,r()**2*56+12,['#4aa844','#53b951','#85ce4d','#95d939']);
    }
    for(let i=0;i<132;i++) {
      const a=i/131*Math.PI;
      const x=189*cos(a),y=38*sin(a)+4, s=r()*9+2;
      oval(c,pick(r,['#3ca554','#6ab936','#63c043','#75bc2b','#86cf33']),x,y,s*1.35,s);
      if(i%3===0) tuft(c,r,x,y-1,4+r()*8,bushLight);
      oval(c,pick(r,['#a7db3c','#a8d73a','#bfdc34','#dff446']),x,y-7,3+r()*6,2+r()*3);
    }
    for(let i=0;i<23;i++){
      const x=159*cos(i*2.39996),y=-31*Math.sqrt(1-(x/182)**2);
      tuft(c,r,x,y,4+10*r(),['#84c836','#b7d441','#95d546']);
    }
    // 両端は低木で縁取り、中央は乗り手のために空ける。
    for(const side of [-1,1]){
      const k=side===((seed%2)*2-1)?1.16:.77;
      bush(c,r,side*147,-17,(18+r()*10)*k);
      bush(c,r,side*175,-6,(14+r()*9)*k);
      bush(c,r,side*121,-12,(10+r()*8)*k);
      for(let i=0;i<12;i++) tuft(c,r,side*(119+r()*68),-7+16*r(),7+r()*18,bushLight);
    }
    for(let i=0;i<28;i++){
      const x=(r()-.5)*360,y=31*Math.sqrt(1-(x/187)**2);
      tuft(c,r,x,y,2+7*r(),['#9fc53d','#79c531','#d9ed58','#fffb79']);
    }
    for(let i=0;i<116;i++){
      const a=r()*Math.PI;
      const x=183*cos(a),y=44*sin(a)+7+15*r();
      const q=r()**3*3+.65;
      oval(c,pick(r,['#b6dc52','#ffde55','#fff7bb','#a3cf3b','#c9ee4e']),x,y,q,q*.71,-r());
    }
    if(phase!==0) {
      c.save();
      c.globalCompositeOperation='source-atop';
      c.fillStyle=[null,'#9a52af16','#ff692c39','#24196453','#ffb33924'][phase];
      c.fillRect(-220,-102,440,344);
      if(night) {
        c.fillStyle=wash(c,-49,108,['#35c5d790','#14dcd65f','#127daf29','#2b137e33']);
        c.fillRect(-220,-102,440,344);
      }
      c.restore();
    }
  }
  const flowers=['#fffff2','#ff6857','#ffe031','#ff88aa','#f3b5ff'];
  function flower(c,x,y,h,k,angle,color) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    line(c,'#398947',1.3,'M0 0 q-2 -'+(h*.38)+' 0 -'+h);
    oval(c,'#469e3c',-3,-h*.4,4,1.4,.71);
    oval(c,'#5fae25',2,-h*.57,3.4,1.7,-.52);
    c.translate(0,-h);
    c.scale(k,k);
    for(let j=0;j<5;j++){
      const a=tau*j/5;
      oval(c,color,cos(a)*3,sin(a)*3,2.65,2,a);
    }
    oval(c,'#ed8b21',0,0,2.45);
    oval(c,'#ffed61',.36,-.5,1.72);
    c.restore();
  }
  const gardens=new Map();
  function island(c,x,y,width,phase=0,t=0,seed=0) {
    const key=phase+':'+seed;
    if(!gardens.has(key)){
      if(gardens.size>=8) gardens.delete(gardens.keys().next().value);
      const r=dice(seed*1732+58);
      gardens.set(key,paint(440,344,g=>meadow(g,r,phase,seed),1.6));
    }
    c.save();
    c.translate(x,y);
    c.scale(width/400,width/400);
    c.drawImage(gardens.get(key),-220,-102,440,344);
    const r=dice(seed*748+871);
    for(let i=0;i<22;i++){
      const xx=(i%2 ? 1:-1)*(123+r()*59);
      const yy=r()*16-1;
      const k=.54+r()*.72;
      const col=i%3===0?flowers[0]:flowers[Math.abs((floor(seed)+(i%2))%4)+1];
      const sw=.18*sin(t*2.3+xx*.034)+.12*sin(t*5+i);
      flower(c,xx,yy,k*(12+r()*16),k,sw+r()*.57-.23,col);
    }
    for(let i=0;i<10;i++){
      const xx=(r()-.5)*268;
      const yy=37*Math.sqrt(1-(xx/182)**2);
      flower(c,xx,yy,6+r()*5,.37+r()*.32,.2*sin(t*2.3+xx*.034),pick(r,flowers));
    }
    // 日なたに舞う綿毛、宵の蛍。
    for(let j=0;j<12;j++){
      const u=r()+t*(.07+r()*.13), q=u-floor(u);
      const xx=(j%2===0 ? 1 : -1)*(114+r()*76)+q*37+6*sin(7*q+j);
      const yy=-4-q*(47+r()*61);
      const size=(1+r()*1.5)*sin(q*Math.PI);
      if(phase===3) bloom(c,xx,yy,size*8,'#ffeb6275');
      oval(c,phase===3?'#fff7a0':'#fffed2',xx,yy,size,size*.78);
    }
    c.restore();
  }
  window.Sky={back,island};
})();
