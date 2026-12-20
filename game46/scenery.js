// 『一手泥棒』の舞台。風景は高さ900を基準に描き、階と窓の大きさが変わる時だけ刷り直す。
(() => {
  'use strict';
  const tau = 2 * Math.PI, H = 900;
  const sheet = document.createElement('canvas');
  const c = sheet.getContext('2d', { alpha: false });
  let seed, key, W, sparks;

  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function paint(g, stops) {
    stops.forEach((s, i) => Array.isArray(s) ? g.addColorStop(...s) : g.addColorStop(i / (stops.length - 1), s));
    return g;
  }
  function grad(x, y, dx, dy, ...s) {
    return paint(c.createLinearGradient(x, y, x + dx, y + dy), s);
  }
  function light(x, y, r, ...s) {
    return paint(c.createRadialGradient(x, y, 0, x, y, r), s);
  }
  function rect(x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }
  function finish(fill, stroke, width = 1) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function path(fill, ...p) {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    finish(fill);
  }
  function circle(x, y, r, fill, stroke, width) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    finish(fill, stroke, width);
  }
  function glow(x, y, r, color) {
    rect(x-r, y-r, r*2, r*2, light(x, y, r, color, color.slice(0, 7)+'00'));
  }
  function repeat(n, fn) {
    c.save();
    for (let i = 0; i < n; i++) {
      fn(i);
      c.rotate(tau / n);
    }
    c.restore();
  }

  // 空の色、月と雲の縁、遠くの家並み。夜半から薄明、そして朝へ。
  const skies = [
    ['#080e2d', '#123668', '#1489a3', '#ffa560', '#8adbe8', '#23708d'],
    ['#081331', '#113a65', '#279c9c', '#ffbe79', '#95fddc', '#245e78'],
    ['#141334', '#3e397c', '#9874ac', '#ff9a6d', '#f5c6e2', '#755189'],
    ['#171832', '#443970', '#e47780', '#ffce81', '#ffdea4', '#a65b74'],
    ['#224379', '#ed8492', '#ffce81', '#fff496', '#fff6c9', '#ae6572']
  ];
  function sky(p, floor, title, end) {
    const x = title ? W*.71 : W*(end ? .73 : .918), y = end ? 368 : 161+Math.sin(floor/3)*34;
    rect(0,0,W,H, grad(0,0,0,H, p[0], [.35, p[1]], [.68, p[2]], p[3]));
    glow(x, y, 590, (end ? '#fff798' : p[4])+'50');
    seed = 52;
    for (let i = 0; i < W * (end ? .07 : .48); ++i) {
      const sx = rnd()*W, sy = rnd()*680, r = .35+Math.pow(rnd(),5)*1.3;
      c.globalAlpha = (.25 + rnd()*.72) * (1-sy/760);
      circle(sx,sy,r,i%5 ? '#ffefd6' : '#96f4ff');
      if (r>1.4) {
        glow(sx,sy,10,p[4]+'99');
        if (!title || sx>W*.5) sparks.push({x:sx,y:sy,r:r*4,t:rnd()*tau});
      }
    }
    c.globalAlpha = 1;
    if (title) {
      glow(x, H*.43, 590, '#ffb541cc');
    } else {
      const r = end ? 111 : Math.min(56, W*.046);
      glow(x,y,4*r,p[4]+'8c');
      circle(x,y,r*1.4,null,p[4]+'22',1);
      circle(x,y,r*1.09,null,p[4]+'4d',1);
      circle(x,y,r,grad(x,y-r,0,2*r,'#fffdf3',end ? '#fff79f' : p[4]));
      if (!end) {
        c.save();
        c.clip();
        // 月の海。空を上ると月も満ちる。
        for (let i=0; i<23; i++)
          circle(x+(rnd()*2-1)*r,y+(rnd()*2-1)*r,(.04 + rnd()*.17)*r,'#70609d15');
        circle(x+r*(.24 + floor*.155),y-r*.28,r*1.09,grad(x,y-r,0,2*r,p[1],p[2]));
        c.restore();
      }
    }
    // 遥か上空を横切る薄い筋雲
    for (let i=0;i<36;i++) {
      const xx = rnd()*W, yy = 130+rnd()*560, size = rnd()*420+60;
      path(p[4]+'0c', xx-size*.63,yy+size*.14, xx+size*.4,yy-size*.11,
        xx+size,yy-size*.3, xx+size*.4,yy-size*.09, xx,yy);
    }
  }

  function cloud(x,y,s,p,lit) {
    c.save();
    c.translate(x,y);
    c.scale(s,s);
    c.beginPath();
    c.moveTo(-284, 20);
    c.bezierCurveTo(-150,15,-201,-16,-139,-13);
    c.bezierCurveTo(-135,-38,-107,-54,-76,-48);
    c.bezierCurveTo(-56,-96,4,-104,31,-58);
    c.bezierCurveTo(58,-73,96,-44,86,-14);
    c.bezierCurveTo(156,-42,139,16,251,17);
    c.quadraticCurveTo(-19,60,-284,20);
    finish(grad(0,-86,0,126, lit ? p[4]+'d8' : p[4]+'8f', p[5]+'82',p[2]+'00'),p[4]+'32',1.6);
    c.beginPath();
    c.moveTo(-195,9);
    c.quadraticCurveTo(-144,-19,-115,-1);
    c.bezierCurveTo(-100,-28,-53,-42,-35,-14);
    c.bezierCurveTo(-12,-44,39,-37,45,-12);
    c.quadraticCurveTo(63,-24,131,11);
    finish(grad(0,-38,0,52,p[5]+'84',p[5]+'00'));
    c.restore();
  }

  // 煙突と銅板葺きの尖塔。各層で同じ建物を再現し、上の階では街を徐々に雲の下へ沈める。
  function tower(x,y,width,depth,roof,p,side) {
    c.save();
    const scale = width / 100;
    c.translate(x,y);
    c.scale(scale,scale);
    const ink = ['#193353','#132344','#0a132d','#060e23'][depth];
    const edge = p[4]+['65','68','4c','44'][depth];
    const fall = Math.min(1400, Math.max(55,(H-y)/scale+5));
    rect(-50,0,101,fall,ink);
    rect(-50,0,36,fall,'#496ca235');
    rect(33,0,13,fall,'#00031655');
    rect(47,0,2,fall,edge);
    const h = roof === 0 ? 12 : roof === 1 ? 60 : roof===3 ? 25+rnd()*32 : 110+rnd()*70;
    if (roof === 2) {
      // 塔の先端、風見、稜線
      rect(-1.6,-h-54,3.2,66,ink);
      circle(0,-h-14,5.5,ink,edge,1.2);
      if (rnd()>.5) path(ink,1,-h-48,44,-h-39,29,-h-37,40,-h-33,0,-h-34);
      c.beginPath();
      c.moveTo(-61,0);
      c.quadraticCurveTo(-19,-47,0,-h-3);
      c.quadraticCurveTo(19,-47,61,0);
      finish(ink);
      path(edge,0,-h,7,-h+29,28,-50,61,0,44,0,22,-50);
      path('#4562a264',0,-h,-8,-h+35,-34,-22,-60,0,-21,0);
      for (let j = 1; j<=4; j++) {
        const a = j/5, m = Math.pow(a,1.45)*53;
        rect(-m,-h*(1-a),m*2,3,ink);
        rect(0,-h*(1-a),m,1.3,edge);
      }
    } else if (roof===3) {
      // 銅葺きの丸屋根
      rect(-1.5,-h-98,3,69,ink);
      circle(0,-h-68,5,ink,edge,1.2);
      rect(-11,-h-53,22,30,ink);
      rect(-8,-h-49,5,16,'#ffbf62');
      rect(3,-h-49,5,16,'#ffbf62');
      path(ink,-16,-h-52,0,-h-70,16,-h-52);
      c.beginPath();
      c.moveTo(-54,0);
      c.quadraticCurveTo(-54,-h-22,0,-h-32);
      c.quadraticCurveTo(54,-h-22,54,0);
      finish(grad(-54,0,108,0,ink,'#356386',ink,ink,'#33728b',ink),edge,1.5);
      for (let i=-2;i<=2;i++) {
        c.beginPath();
        c.moveTo(i*16,0);
        c.quadraticCurveTo(i*17,-h-13,0,-h-32);
        finish(null,edge,1);
      }
      rect(-51,-11,102,4,ink);
    } else {
      const bend = rnd()*28+12;
      path(ink,-60,0,-50+bend,-h,52-bend,-h,61,0);
      path(edge, 50-bend,-h,61,0,42,0,44-bend,-h);
      rect(-52+bend,-h-2,105-bend*2,2,edge);
      const f = rnd()*65-35;
      rect(f,-h-27,12,41,ink);
      rect(f-2,-h-30,16,5,ink);
      rect(f-2,-h-30,16,1.6,edge);
      if (roof===1 && depth>1) {
        for (const j of [-24,0,24]) {
          path('#111933',j-10,-5,j-10,-22,j,-34,j+10,-22,j+10,-5);
          rect(j-5,-21,10,14,rnd()>.6 ? '#ffbc64' : '#2d4361');
        }
      }
    }
    rect(-57,-1,114,7,ink);
    rect(-57,-1,114,1.6,edge);
    rect(-51,6,102,6,'#06062377');
    for (let top=21;top<fall;top+=52) {
      const arched = roof===2 && top===21;
      for (let k=0;k<4;k++) {
        const left = -41+k*23, hot = rnd()>.52;
        const amber = rnd()>.45 ? '#ffca71' : '#f08752';
        const color = hot ? amber : '#30406766';
        if (hot && depth>1) glow(left+6,top+10,26,'#ff99464d');
        rect(left-2,top-3,15,32,'#010616a5');
        if (arched) circle(left+5.5,top,5.5,color);
        rect(left,top,11,26,color);
        rect(left,top+8,11,2,ink);
        if (depth>0) rect(left+4.7,top,1.6,26,ink);
      }
      rect(-53,top+36,107,5,ink);
      rect(-51,top+35,101,1,edge);
      if (top>370) break;
    }
    if (side && roof===2) {
      // 端の見張り塔。窓から漏れる光を円形の風見窓へ。
      circle(0,-18,20,ink,edge,3);
      circle(0,-18,14,'#ffbe64');
      rect(-1.5,-32,3,28,ink);
      rect(-14,-19,28,2,ink);
      glow(0,-18,40,'#ff91455c');
    }
    c.restore();
  }

  function city(floor,p,title,end) {
    const drop = title ? 0 : floor*27;
    seed = 12074;
    for (let i=0;i<W/175;i++)
      cloud(i*208, 380+120*rnd()+drop*.35, .38+rnd()*.93, p, end);
    for (let z=0;z<3;z++) {
      seed = z+23693;
      const base = 515 + z*106 + drop*.86;
      for (let x=-20; x<W+90;) {
        const width = (26+z*24)*(rnd()+.73);
        tower(x,base+rnd()*168 - (rnd()<.23 ? 80 : 0),width,z,Math.floor(rnd()*3.36),p);
        x+=width*(.72+rnd()*.32);
      }
      rect(0,0,W,H,grad(0,base-340,0,505, p[5]+'00',p[5]+['78','44','0d'][z],p[2]+['ba','5d','11'][z]));
      if (z===1 && !title) {
        seed = 365;
        for (let i=0;i<W/250;i++) cloud(340*i,680+105*rnd(),1.02+rnd()*.92,p,end);
      }
    }
    seed = 73;
    if (!title) {
      tower(W*.082,518+drop*.54,106,2,2,p,true);
      tower(W*.027,616+drop*.58,72,2,2,p);
      tower(W*.955,647+drop*.36,122,2,2,p,true);
      if (floor>6) {
        cloud(16,742,1.2,p,end);
        cloud(W-40,828,1.6,p,end);
      }
    }
  }

  // 塔の窓を過ぎる飛行船、気球、暁の渡り鳥
  function travelers(floor) {
    const dark = '#11203b', edge = '#ffdf9a', warm = '#ed914e';
    if (floor<4 || floor>9) return;
    c.save();
    c.translate(W*.078, 223+(floor%3)*19);
    c.scale(Math.min(W/1280,1.24),Math.min(W/1280,1.24));
    if (floor<7) {
      c.rotate(-.12);
      path(dark,-67,-30,-45,-24,-30,-6,-34,14,-66,17,-56,-4);
      path(warm,-67,-30,-45,-24,-42,-20,-64,-24);
      for(const x of [-28,0,28]) {
        c.beginPath();
        c.moveTo(x,0);
        c.lineTo(x*.62,35);
        finish(null,dark,1.7);
      }
      path(dark,-28,31,-22,40,12,40,27,31);
      for(let x=-19;x<=14;x+=7) rect(x,33,4,3,edge);
      c.beginPath();
      c.ellipse(3,0,59,26,0,0,tau);
      finish(grad(0,-26,0,52,edge,'#b05e5e','#682f49',dark),dark,2);
      for(const k of [-1,1]) {
        for(let i=0;i<4;i++) {
          const x = 6+k*i*13;
          c.beginPath();
          c.moveTo(x,-26+i*i);
          c.quadraticCurveTo(x+k*i*9,0,x,26-i*i);
          finish(null,'#ffcb79ad',1.2);
        }
      }
      rect(-55,-2,116,4,dark);
      rect(-53,-2,112,1,edge);
      circle(5,-1,9,dark,edge,1.3);
      path(warm,5,-8,10,-1,5,6,0,-1);
      glow(0,35,28,'#ffa5514d');
    } else {
      for(const [x,y,s] of [[42,-35,.48],[-18,17,1]]) {
        c.save();
        c.translate(x,y);
        c.scale(s,s);
        path(dark,-13,15,-4,42,4,42,13,15);
        rect(-6,41,12,8,dark);
        rect(-4,41,8,3,edge);
        for(const k of [1,.74,.37]) {
          c.beginPath();
          c.moveTo(0,-48);
          c.bezierCurveTo(44*k,-48,43*k,-5,8*k,26);
          c.lineTo(-8*k,26);
          c.bezierCurveTo(-43*k,-5,-44*k,-48,0,-48);
          finish(k===.74 ? grad(0,-48,0,74,edge,warm,dark) : grad(0,-48,0,74,'#f76b60','#862e49',dark),dark,1.2);
        }
        glow(0,36,21,'#ffd371a8');
        c.restore();
      }
    }
    c.restore();
  }

  function birds(ctx,t,end) {
    ctx.save();
    const drift = Math.sin(t*.18)*(end ? W*.07 : 15);
    const s = Math.min(W/1280,1.24);
    ctx.translate((end ? W*.67 : W*.078)+drift, (end ? 286 : 223)+13*Math.sin(t*.38));
    ctx.scale(s,s);
    ctx.fillStyle=end ? '#682e51' : '#ffd9b8b3';
    for (let i=0;i<6;i++) {
      ctx.save();
      const speed = 3.5+i*.15, size = i%3 ? .68 : 1;
      ctx.translate((i-3)*18,-Math.abs(3-i)*11+Math.sin(i*4.6)*9+Math.sin(t+i)*3);
      ctx.rotate(i%2 ? -.16 : .22);
      ctx.scale(size,size);
      const flap = Math.sin(t*speed+i)*6;
      ctx.beginPath();
      ctx.moveTo(-13,flap-4);
      ctx.quadraticCurveTo(-5,flap*.56-6,0,-1);
      ctx.quadraticCurveTo(5,flap*.56-6,13,flap-4);
      ctx.quadraticCurveTo(6,flap*.56-4,0,3);
      ctx.quadraticCurveTo(-6,flap*.56-4,-13,flap-4);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 時計盤。中心を原点とし、外側の真鍮の輪を半径300に正規化。
  function gear(x,y,r,n,col) {
    c.save();
    c.translate(x,y);
    c.scale(r/100,r/100);
    c.beginPath();
    for (let i=0;i<n;i++)
      for (const [a,d] of [[0,88],[.10,100],[.47,100],[.56,88]]) {
        const theta = tau*(i+a)/n;
        c.lineTo(Math.cos(theta)*d,Math.sin(theta)*d);
      }
    c.closePath();
    c.moveTo(70,0);
    c.arc(0,0,70,0,tau,true);
    finish(col);
    repeat(6, () => path(col,-10,-14,-6,-72,6,-72,10,-14));
    circle(0,0,18,null,col,13);
    c.restore();
  }

  // 端末の書体に依存しないよう、ローマ数字のセリフと細い筆画も図形で組む。
  function number(str) {
    let left = -[...str].reduce((w,ch)=>w+(ch==='I' ? 15 : 30),0)/2;
    const col = '#502745';
    for (const ch of str) {
      const w = ch==='I' ? 15 : 30, x = left+w/2;
      if (ch==='I') {
        path(col,x-6,-249,x+6,-249,x+3,-246,x+3,-217,x+6,-214,x-6,-214,x-3,-217,x-3,-246);
      } else {
        const p = ch==='V' ? 0 : 10;
        path(col,x-14,-249,x-2,-249,x-6,-247,x+p+3,-214,x+p-3,-214,x-12,-247);
        path(col,x+4,-249,x+15,-249,x+11,-246,x-p+1,-214,x-p-2,-214,x+8,-246);
        if (ch==='X') {
          rect(x+3,-216,13,2,col);
          rect(x-15,-216,10,2,col);
        }
      }
      left+=w;
    }
  }

  function clock(x,y,r,floor) {
    c.save();
    c.translate(x,y);
    c.scale(r/300,r/300);
    const gold = grad(-214,-205,426,405,'#fff6b3','#cb7234','#ffea9b','#8d4122','#ffbe56','#6e2b26');
    const dark = '#251735', brown = '#814026', ivory = '#ffedac';
    glow(0,0,442,'#ffab45a8');
    gear(0,0,312,105,'#35223a');
    circle(0,0,302,gold,dark,2);
    circle(0,0,297,dark,ivory,1.5);
    circle(0,0,292,null,gold,2.5);
    circle(0,0,278,gold,'#ffca67',2);
    repeat(60, i => {
      if (i%5) {
        circle(0,-285,3,gold);
        circle(-.7,-286,1.3,'#ffe8a0');
      } else {
        path(gold, -14,-285,0,-301,14,-285,0,-273);
        path(brown,-8,-285,0,-294,8,-285,0,-278);
        path(ivory,-4,-286,0,-292,4,-286,0,-282);
      }
    });
    circle(0,0,272,light(0,0,272,'#fffddb','#fff5c1','#ffdb77','#fff4a8','#ffb140'),brown,3);
    repeat(48,i => {
      path((i%2?'#ffe89b':'#fff8c5')+'52',0,0,-17.9,-269,17.9,-269);
    });
    circle(0,0,268,null,brown,1.7);
    circle(0,0,253,null,brown,1);
    circle(0,0,208,null,brown,1.4);
    circle(0,0,203,null,brown,4);
    circle(0,0,196,null,brown,1.2);
    repeat(120,i=>{
      if (i%10===0) path(dark,0,-268,4,-261,0,-254,-4,-261);
      else rect(-.9,-266,1.8,i%2 ? 6 : 10,brown);
    });
    const hours = ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
    repeat(12,i=>{
      number(hours[i]);
      c.save();
      c.rotate(tau/24);
      path(brown,0,-249,4,-231,0,-214,-4,-231);
      path(ivory,0,-240,1.6,-231,0,-222,-1.6,-231);
      c.restore();
      path('#ce68295d',-3,-196,0,-164,3,-196);
    });
    // 象嵌に透ける輪列
    c.save();
    circle(0,0,195,light(0,0,196,'#fffee2','#ffeb9b','#ffba55'));
    c.clip();
    for (const [a,b,size,n] of [[-106,90,79,27],[-115,-31,49,18],[-46,-116,66,24],
      [79,-108,64,24],[136,-19,44,17],[98,89,74,28],[2,143,40,15]]) {
      gear(a,b,size,n,'#a041204d');
      circle(a,b,size*.79,null,'#fffcc28c',2);
    }
    repeat(12,()=>{
      c.beginPath();
      c.moveTo(0,-192);
      c.bezierCurveTo(-30,-175,-48,-118,0,-51);
      c.bezierCurveTo(48,-118,30,-175,0,-192);
      finish('#fff5bc48','#a6582678',1.35);
    });
    c.restore();
    function needle(angle,len) {
      c.save();
      c.rotate(angle);
      path(dark,-5,49,-10,42,-4,23,-5,-len+65,-13,-len+51,0,-len,13,-len+51,5,-len+65,4,23,10,42,5,49);
      path('#ffdb77',0,-len+13,6,-len+49,0,-len+58,-6,-len+49);
      rect(-1,-len+66,2,len-74,'#ffdb77');
      circle(0,40,5,'#ffdb77');
      c.restore();
    }
    needle((floor-1)*tau/12,160);
    needle(0,207);
    circle(0,0,18,gold,dark,6);
    circle(0,0,8,brown,ivory,1.6);
    glow(-80,-30,306,'#fff9d238');
    c.restore();
    for (const a of [-.48,-.13,.12,.33,.61,.82]) {
      const xx = x+r*.985*Math.sin(a*tau), yy = y-r*.985*Math.cos(a*tau);
      glow(xx,yy,33,'#ffc038aa');
      sparks.push({x:xx,y:yy,r:14+rnd()*10,t:rnd()*tau});
    }
  }

  function render(floor,mode) {
    const title = mode==='title', end = mode==='end';
    const p = skies[title ? 0 : end ? 4 : Math.min(3,Math.floor((floor-1)/3))];
    sparks = [];
    sky(p,floor,title,end);
    city(floor,p,title,end);
    if (title) {
      const x=W*.71, y=H*.43, r=Math.min(W*.25,H*.40);
      // 文字盤を受ける塔身と小尖塔
      rect(x-r*.74,y,r*1.48,H,grad(x-r*.74,y,r*1.48,0,'#10152e','#27213e','#0a122d','#251839','#091029'));
      c.save();
      c.translate(x,y+r*.986);
      c.scale(r/300,r/300);
      for (let i=-2;i<=2;i++) {
        const a=i*49, top=26-i*i*5;
        c.beginPath();
        c.moveTo(a-18,236);
        c.lineTo(a-18,top+25);
        c.quadraticCurveTo(a-18,top+12,a,top);
        c.quadraticCurveTo(a+18,top+12,a+18,top+25);
        c.lineTo(a+18,236);
        finish(grad(a,top,0,164,'#e99a4a','#9f433d','#16132f'),'#542838',3);
        rect(a-2,top,4,235,'#271a33');
        for(let j=top+23;j<230;j+=22) rect(a-19,j,38,5,'#241530');
        glow(a,top+20,61,'#f6ae471f');
      }
      c.restore();
      for (const sign of [-1,1]) {
        const base=x+sign*r*.63;
        tower(base,y+r*.79,r*.23,2,2,p);
        tower(x+sign*r*.79,y+r*.6,r*.19,2,2,p);
        rect(x+sign*r*.48,y,4,H,'#cd875455');
        rect(x+sign*r*.42,y,9,H,'#cd875433');
      }
      clock(x,y,r,floor);
      tower(W*.986,687,127,3,2,p,true);
      tower(W*.08,648,105,2,2,p,true);
    } else if (!end) travelers(floor);
    // 近くの屋根を暗い切り絵として置き、文字と盤面の背後を空ける
    seed=881;
    for (let x=0;x<W+150;x+=108) tower(x,H+46+rnd()*88,166,3,1,p);
    rect(0,H-216,W,216,grad(0,H-216,0,216,'#06082100','#040820b5'));
    if (title) {
      rect(0,0,W,H,grad(0,0,W,0,'#060a245e',[.26,'#060924b8'],[.40,'#060a248e'],[.55,'#060a2400'],'#060a2400'));
    } else if (!end) {
      rect(0,0,W,H,grad(0,0,W,0,'#080d2200',[.10,'#080d2219'],[.21,'#060b27ad'],[.5,'#060b27e0'],[.79,'#060b27ad'],[.9,'#080d2219'],'#080d2200'));
    }
    rect(0,0,W,H,light(W*.52,H*.44,Math.hypot(W,H)*.56,'#02082000','#02082000','#0208205e'));
  }

  function draw(ctx,w,h,t=0,floor=1,mode='title') {
    if (!(w>0 && h>0)) return;
    floor=Math.max(1,Math.min(floor,12));
    const ratio=Math.min(2,Math.abs(ctx.getTransform().a)||1,2600/w,1800/h);
    const id=[w,h,ratio,floor,mode].join('/');
    if (key!==id) {
      W=H*w/h;
      sheet.width=Math.ceil(w*ratio);
      sheet.height=Math.ceil(h*ratio);
      c.scale(sheet.width/W,sheet.height/H);
      render(floor,mode);
      key=id;
    }
    ctx.drawImage(sheet,0,0,w,h);
    ctx.save();
    ctx.scale(h/H,h/H);
    if (mode==='end' || (mode==='play' && floor>=10)) birds(ctx,t,mode==='end');
    if (mode==='title') {
      // 街の真上を一瞬だけ滑る流星
      const f=((t+8)%11)/1.6;
      if (f<1) {
        const x=W*.43-f*W*.32, y=32+f*134;
        const trail=ctx.createLinearGradient(x,y,x+178,y-49);
        trail.addColorStop(0,'#ffe4a0');
        trail.addColorStop(1,'#7fdcff00');
        ctx.globalAlpha=Math.sin(f*Math.PI)*.86;
        ctx.fillStyle=trail;
        ctx.beginPath();
        ctx.moveTo(x,y-1.6);
        ctx.lineTo(x+178,y-60);
        ctx.lineTo(x,y+1.6);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x,y,3,0,tau);
        ctx.fill();
      }
    }
    ctx.fillStyle='#fff5c9';
    for (const {x,y,t:phase,r} of sparks) {
      const k=(1+Math.sin(t*1.9+phase))*.5;
      ctx.globalAlpha=.13+.83*k;
      const s=r*(.31+.69*k);
      ctx.beginPath();
      ctx.moveTo(x,y-s);
      ctx.lineTo(x+s*.1,y-s*.12);
      ctx.lineTo(x+s*.69,y);
      ctx.lineTo(x+s*.1,y+s*.12);
      ctx.lineTo(x,y+s);
      ctx.lineTo(x-s*.1,y+s*.12);
      ctx.lineTo(x-s*.69,y);
      ctx.lineTo(x-s*.1,y-s*.12);
      ctx.fill();
    }
    // 屋根から舞い上がる火の粉。盤面と説明の背後は避ける。
    ctx.fillStyle = '#ffd389';
    for (let i=0;i<52;i++) {
      const phase=(i*.618+t*(.022+(i%8)*.002))%1;
      const x=(((i+1)*.741)%1)*W+Math.sin(t*.8+i)*13;
      if (mode==='play' && x>W*.16 && x<W*.84) continue;
      const r=.72+(i%6)*.19;
      ctx.globalAlpha=Math.sin(Math.PI*phase)*.74;
      ctx.beginPath();
      ctx.arc(x,H-phase*624,r,0,tau);
      ctx.fill();
    }
    ctx.restore();
  }
  window.Scenery={draw};
})();
