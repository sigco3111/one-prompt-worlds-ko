/* 芽の子と、面影の残る木。座標は足下を原点、身長を100とする。 */
(() => {
  'use strict';
  const colors = ['#e75448', '#229567', '#f1cc80', '#289fc7', '#e69128', '#9467d3'];
  const pigments = [
    ['#ffad70','#f25e45','#b9323d','#6f2734'],
    ['#b6e867','#52c66a','#168867','#10514c'],
    ['#fffbd4','#ffdf90','#c68b4a','#854c35'],
    ['#8effec','#31c5df','#187caa','#214573'],
    ['#ffef78','#ffb722','#d56c1e','#8f3b22'],
    ['#fbd2ff','#bf8bf7','#8452bf','#4a306c']
  ];
  const moss = ['#dff679','#a4cf3f','#4a923b','#245238'];
  const pine = ['#aff594','#59bd79','#208273','#194748'];
  const bough = ['#fff292','#b5ce5c','#5e924c','#314c35'];
  const rust = ['#ffdb85','#dd9958','#985144','#512e31'];
  const outline = '#203436', gold = '#ffcc59', ivory = '#fff9d3';
  const {sin,cos,PI} = Math;
  const shapes = new Map();
  let c;
  function paint(path, f, s, w) {
    if (f) { c.fillStyle = f; c.fill(path); }
    if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(path); }
  }
  function p(d, f, s, w = 1) {
    if (!shapes.has(d)) shapes.set(d,new Path2D(d));
    paint(shapes.get(d), f, s, w);
  }
  function line(d,s,w) { p(d,null,s,w); }
  function dot(x,y,rx,ry,f,s,w = 1,angle = 0) {
    c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,2*PI);
    if (f) { c.fillStyle = f; c.fill(); }
    if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); }
  }
  function ramp(g, stops) {
    for (let i=0;i<stops.length;i++) g.addColorStop(i/(stops.length-1),stops[i]);
    return g;
  }
  function grad(x,y,u,v,...stops) { return ramp(c.createLinearGradient(x,y,u,v),stops); }
  function glow(x,y,r,...stops) { return ramp(c.createRadialGradient(x,y,0,x,y,r),stops); }
  function begin(x,y,a=0,sx=1,sy=sx) {
    c.save();
    c.translate(x,y);
    if (a) c.rotate(a);
    if (sx!==1 || sy!==1) c.scale(sx,sy);
  }
  function end() { c.restore(); }
  function setup(ctx,x,y,h) {
    c = ctx;
    begin(x,y,0,h/100);
    c.lineJoin = 'round';
    c.lineCap = 'round';
  }
  function shade(w) {
    begin(0,-1,0,1,.18);
    dot(0,0,w,w,glow(0,0,w,'#19252788','#20363055','#1d373000'));
    end();
  }

  // 輪郭、葉脈、折り目を一組で描く。角度は真上から時計回り。
  function leaf(x,y,a,h,w,g=pine) {
    begin(x,y,a,w/10,h/20);
    p('M0 0C-4 0 -10 -8 -2 -16L1 -20Q3 -15 5 -10C7 -4 3 -1 0 0Z',
      grad(-4,-17,3,0,g[0],g[1],g[2]), g[3],1.15);
    p('M0 0Q-3 -6 1 -19Q1 -10 3 -7Q4 -4 0 0',g[2]+'98');
    line('M0 0Q-2 -8 0 -14M-1 -7L-3 -10',g[0],.8);
    end();
  }
  function flower(x,y,r,a) {
    begin(x,y,a,r/14);
    for (let i=0;i<5;i++) {
      begin(0,0,i*PI*.4);
      p('M0 3C-7 -2 -9 -12 -3 -14Q-1 -15 1 -13Q5 -15 6 -10C7 -7 6 -2 0 3Z',
        grad(-4,-14,2,0,'#ffb577','#ff6250','#bd2543'),'#9a2f36',1.05);
      p('M-5 -10Q-5 -14 -2 -13L0 -12Q-3 -12 -5 -10','#ffeabb');
      p('M0 0Q-3 -6 -2 -9L0 -4L2 -8Q1 -3 0 0','#ffce65');
      end();
    }
    dot(0,0,5,5,glow(-1,-2,7,'#ffffe6','#ffe043','#ff9322'),'#b53a28',.85);
    for (let i=0;i<5;i++) dot(6*cos(i*1.257),6*sin(i*1.257),.95,.95,'#fff8a4');
    dot(-1.6,-1.8,1.6,1.45,'#fffde9');
    end();
  }
  function cotton(x,y,a,s) {
    begin(x,y,a,s);
    p('M0 0C-5 -2 -10 -8 -8 -12C-11 -18 -7 -24 -5 -24Q-4 -28 0 -29Q3 -29 4 -25C9 -22 9 -17 8 -15Q10 -10 6 -6Q6 -3 0 0Z',
      grad(-6,-22,5,-4,'#fffff0','#ffefc4','#d48a51'),'#8a5636',1.4);
    p('M0 -1Q-6 -7 -4 -10Q-6 -16 0 -24C2 -21 6 -16 4 -12Q6 -9 0 -1',
      grad(1,-23,0,-4,'#ffbb78','#ffe59e','#fffdc4'));
    line('M0 -4Q-1 -8 0 -20M0 -9L4 -15M0 -12L-3 -17','#fffcea',1.2);
    p('M-7 -12Q-9 -19 -5 -20Q-7 -18 -6 -16Q-5 -15 -7 -12M-4 -23Q-3 -28 1 -27L-1 -24','#fff');
    end();
  }
  function waterLeaf(x,y,a,s) {
    begin(x,y,a,s);
    p('M0 0C-13 -2 -10 -14 0 -26C11 -11 11 -2 0 0Z',
      grad(-5,-23,4,0,'#a5ffff','#21bfe1','#116aa5'),'#125573',1.25);
    p('M0 -23C0 -9 9 -11 1 -2Q10 -6 0 -23','#1274ca');
    p('M-5 -7Q-7 -12 0 -23Q-5 -12 -5 -7','#fffede');
    dot(-3,-6,1.5,1.6,'#dcfff9');
    line('M-2 -2Q0 -1 3 -3','#75ffee',1.2);
    end();
  }
  function bell(x,y,a,s) {
    begin(x,y,a,s);
    line('M0 6L0 14','#843e43',1.5);
    dot(0,14,2.5,2.6,'#ffcc51','#944d27',.9);
    p('M0 -2C-8 -2 -5 6 -9 10L-4 9L0 12L4 9L9 10C5 5 8 -1 0 -2Z',
      grad(-5,0,5,10,'#eab6ff','#a261e5','#6332aa'),'#4b327b',1.25);
    p('M-8 9Q-5 4 -3 7L0 10L3 7Q6 6 8 9L4 9L0 12L-4 9Z','#ffe4ef');
    p('M-4 -2Q-2 -6 0 -4Q5 -5 5 -1Q1 -3 -1 0Q0 -2 -4 -2','#7045ab','#463468',.8);
    dot(-3,3,1.25,2.1,'#fff7e8',null,0,.38);
    end();
  }
  function sprout(gene) {
    switch(gene) {
      case 0:
        line('M-1 1Q-3 -10 3 -19',pine[3],3.6);
        leaf(0,0,-1.04,20,11,moss);
        leaf(2,0,1.16,18,11,pine);
        flower(1,-18,15,-.25);
        break;
      case 1: {
        const curl = 'M-3 0C-13 -14 -7 -29 4 -29C20 -29 15 -8 5 -14Q0 -17 6 -21';
        line(curl,pine[3],5.5);
        line(curl,grad(-6,-28,7,0,'#bef659','#53cf73','#139a62'),3.1);
        leaf(-7,-14,-1.02,17,10,moss);
        leaf(-6,-7,.93,12,7,pine);
        line('M-5 -22Q-2 -29 5 -29','#ecffa8',1.2);
        break;
      }
      case 2:
        cotton(-3,1,-.42,1.05);
        cotton(3,1,.42,1.19);
        break;
      case 3:
        waterLeaf(1,1,.12,1.23);
        waterLeaf(-2,1,-.95,.91);
        waterLeaf(2,2,1.02,.82);
        break;
      case 4:
        p('M0 1Q-17 -4 -21 -16L-9 -12L-14 -27L-4 -19L1 -33L6 -19L15 -25L11 -12L21 -15Q14 -1 0 1Z',
          grad(-6,-31,6,0,'#fff8a2','#ffbc2b','#df5b1b'),'#934023',1.35);
        p('M0 0L-19 -15L-10 -7L-13 -25L-4 -10L1 -31L3 -9L14 -24L8 -6L19 -14Q11 -1 0 0','#e57418');
        p('M0 1L-11 -19L-3 -11L1 -26L5 -10L12 -18L7 -5Z','#ffda43');
        line('M1 -26L-1 -6L-8 -14M2 -9L10 -15','#fffbc8',1.2);
        break;
      case 5:
        line('M-2 1Q-6 -34 4 -31Q11 -30 11 -23M-3 -2Q-7 -27 -15 -17',pine[3],3.2);
        line('M-3 -3Q-6 -33 4 -31Q11 -30 11 -23M-3 -2Q-7 -27 -15 -17',pine[1],1.3);
        leaf(-3,-21,-1,11,6.5,moss);
        bell(-13,-16,.49,.94);
        bell(10,-23,-.34,1.23);
        break;
    }
  }

  // 幼い木の実を模した鞄には、旅に持っていく雫。
  function satchel(x,y,a,s) {
    begin(x,y,a,s);
    p('M-9 -5Q-8 -10 -3 -9L7 -8C10 -6 11 4 8 7Q4 10 -7 8Q-11 7 -9 -5Z',
      grad(-6,-6,3,9,'#d68c44','#90482c','#50302c'),'#482830',1.3);
    p('M-9 -3Q-11 -9 -6 -10Q2 -12 8 -8Q13 -2 3 1L1 2L-7 0Z',
      grad(-3,-8,1,0,'#ffcb6b','#cd7131'),'#542d22',1.1);
    line('M-7 -5Q-3 -8 3 -7','#ffe095',1.2);
    p('M0 -4C-4 1 -3 4 0 4Q5 3 0 -4','#65e2d9',gold,1.2);
    end();
  }
  function boot(x,y,a) {
    begin(x,y,a);
    p('M-4 -12L4 -12L3 -6Q9 -6 6 -1Q2 1 -5 -1Z',
      grad(-2,-10,3,0,'#cb8d4c','#905031','#4e302d'),outline,1.5);
    p('M-5 -11L4 -11L5 -6L-5 -7Z','#efa45a','#663b2b',.9);
    line('M1 -4L3 -4','#ffda7f',1.1);
    end();
  }
  function cloak(g,coat,back,happy,walk,breath,wave) {
    // 風を受ける二重の襟布
    const sign = back ? -1 : 1;
    begin(0,-27,breath*.09+walk*.09,sign,1);
    p('M-6 -3C-18 -7 -26 5 -34 -1L-29 6L-34 9Q-27 12 -20 8L-5 4Z',
      grad(-21,-2,-19,10,g[0],g[1],g[2]),outline,1.4);
    line('M-29 1L-25 8M-26 1L-22 7',g[0],1);
    end();
    p('M-9 -32Q-24 -21 -20 -10Q-5 -4 19 -10Q21 -17 10 -32Z',coat[3],outline,1.7);
    p('M-6 -32Q-15 -20 -14 -9Q0 -6 13 -9L8 -29Z',
      grad(-10,-24,7,-9,'#fff7bc','#f7c076','#b77149'),outline,1.2);
    line('M-10 -11Q0 -9 9 -11',ivory,1.3);
    for (const side of [-1,1]) {
      begin(11*side,-24,happy ? -1.18*side : walk*.56+breath*.10-wave*(side===1 ? .96 : 0),side,1);
      dot(10,8,3.8,4.4,grad(6,5,10,13,'#fff8cd','#f7ab6c'),outline,1.4,-.52);
      p('M-5 1Q4 -7 11 1L13 5L7 10L0 8Z',coat[2],outline,1.3);
      line('M7 8L11 5',coat[0],1);
      end();
    }
    begin(0,0,0,sign,1);
    p('M-8 -31Q-21 -22 -22 -9Q-10 -10 -2 -18Q8 -11 21 -11Q18 -22 11 -30Z',
      grad(-10,-25,-4,-8,coat[1],coat[2],coat[3]),outline,1.6);
    p('M-9 -27Q-14 -17 -20 -11Q-10 -14 -2 -21L-5 -26',coat[1]);
    line('M-19 -11Q-8 -14 -3 -21M6 -18L15 -14',coat[0],.9);
    if (!back) {
      line('M12 -30Q7 -17 -11 -12','#472f2f',3.2);
      line('M12 -30Q7 -17 -11 -12','#d9934f',1.6);
      satchel(-12,-13,-.22+walk*.2,.63);
    }
    p('M-14 -33Q0 -27 13 -33C20 -31 17 -23 5 -23L0 -20C-11 -22 -21 -26 -14 -33Z',
      grad(-8,-31,-9,-21,g[3],g[1],g[0]),outline,1.4);
    line('M-14 -28Q-10 -24 1 -24',g[0],1.5);
    if (back) {
      line('M-13 -27L-10 -20M10 -26L6 -20','#74402a',2.2);
      satchel(-3,-17,-.09+walk*.09,1.05);
      p('M-14 -24Q-17 -27 -14 -30L7 -30Q12 -26 7 -24Z',grad(0,-30,0,-24,ivory,'#cd9949'),outline,1.1);
      dot(7,-27,2.8,3.1,gold,'#612e21',1);
      line('M-10 -30V-24M1 -30V-24M6 -27Q7 -29 8 -27Q8 -25 6 -25','#85422a',1.4);
    }
    else dot(3,-24,2.5,2.5,ivory,gold,1.3);
    end();
  }

  // 目元、前髪、そばかすの組を代々引き継ぐ。
  const fringes = [
    'M-23 6Q-22 -4 -16 -9Q-16 -4 -18 -2Q-8 -3 -4 -11Q-3 -6 4 -5Q4 -9 8 -12Q10 -6 20 -5L21 1Q28 -7 18 -16L-12 -19Z',
    'M-21 7Q-23 -4 -15 -7L-13 -4Q-9 -8 0 -8Q12 -8 14 -5L17 -8Q22 -4 22 3Q25 -1 21 -13L10 -18L-18 -17Z',
    'M-21 7Q-21 -2 -16 -6Q-17 -2 -13 -2C-15 -12 -2 -4 4 -11L14 -17Q8 -8 21 -3L21 3C29 -9 17 -18 13 -18L-12 -19Z',
    'M-21 9Q-24 0 -16 -4Q-12 -4 -10 -10Q-7 -2 -1 -5Q-3 -11 2 -12Q6 -3 12 -5L14 -9Q14 -5 21 -4L21 3C26 0 23 -15 11 -18L-13 -18Z'
  ];
  function face(look,blink,happy) {
    const style = Math.floor(look/4);
    for (const side of [-1,1]) {
      begin(side*(style===0?10:9.6),style===1?3.8:2.7,0,side,1);
      dot(4.3,5.3,6,3.5,glow(4,5,6,'#fc796eac','#ff9b8944','#ff948000'));
      if (style===1) {
        dot(4.2,5.2,.8,.8,'#ba6348');
        dot(6.7,4.8,.72,.72,'#ba6348');
        dot(5.5,7,.54,.54,'#ba6348');
      } else {
        line('M3 5L2.3 6.4M5.4 5L4.7 6.4','#d86b57',.75);
      }
      if (blink || happy) line('M-3 1Q0 -4 3 1','#342329',1.9);
      else {
        const w = style===1 ? 2.85 : 3.6;
        const h = style===2 ? 4.3 : 5;
        dot(0,0,w,h,grad(0,0,0,5,'#192834','#442f30','#b06229'),'#272128',.8);
        dot(1.28*side,-2,1.42,1.46,'#fff9df');
        dot(-1.3*side,2.2,.72,.72,'#ffd46a');
        if (style===2) line('M2 -2Q4 -1 5 -4','#302024',1.35);
      }
      line(style===0 ? 'M-2 -7Q0 -8 2 -7' : style===1 ? 'M-2 -8L2 -9' : 'M-2 -8L2 -7','#754332',1.25);
      end();
    }
    if (happy) {
      p('M-4 7Q0 8 4 7C3 13 -3 13 -4 7','#914236','#622829',1);
      p('M-2 10Q0 8 2 10Q0 13 -2 10','#ff9480');
    } else if (look%4===2) dot(0,8,1.3,1.6,'#813831');
    else if (look%4===3) line('M-3 7Q-2 10 0 8Q2 10 3 7','#773636',1.05);
    else line('M-2.4 7Q0 9.8 2.4 7','#6c3030',1.2);
  }
  const headShape = 'M-25 -3C-24 -16 -14 -21 -2 -21C14 -22 23 -13 24 -3Q28 5 21 12C14 21 -11 20 -20 13Q-27 9 -25 -3Z';
  function head(look,coat,back,blink,happy) {
    const hair = [pine,bough,rust,moss][look%4];
    for (const side of [-1,1]) {
      if (back && side<0) continue;
      begin(22*side,4,0,side,1);
      p('M-1 5Q9 4 11 -6Q5 -7 -1 -3Z',grad(4,-6,0,4,'#fff3b1','#f7ac6b'),outline,1.35);
      p('M0 1L7 -4L3 1Z','#d57349');
      end();
    }
    p(headShape,glow(-6,-5,33,'#fffdeb','#ffefbe','#db8349'),outline,1.7);
    if (back) {
      begin(-19,1,-.04,.74,1);
      if (blink) line('M-2 1Q0 -3 2 1',outline,2);
      else {
        dot(-.75,.5,2.8,4.2,outline);
        dot(-1.55,-1,1,1,ivory);
      }
      dot(0,7,3,2,'#f4a16f');
      end();
      p('M-20 -7Q-14 -4 -15 5Q-17 11 -13 16C3 21 28 17 25 -3C22 -21 -8 -28 -20 -11Z',
        grad(-15,-13,4,18,hair[0],hair[1],hair[2],hair[3]),outline,1.5);
      p('M-19 -6C-15 -1 -12 7 -19 13Q-13 13 -9 9Q-6 16 3 16Q9 16 10 11Q14 15 24 12L21 7C26 6 29 2 29 -4Q25 -1 23 -9C18 -25 -12 -28 -21 -12Q-25 -8 -26 -5Z',
        grad(-8,-18,5,15,hair[0],hair[1],hair[2]),outline,1.4);
      p('M-20 -7Q-10 -16 -1 -17Q-13 -17 -20 -7M5 -19Q19 -15 21 -7Q13 -14 5 -19',ivory);
      line('M-4 -17Q-15 -8 -9 8M-2 -17Q8 -4 4 9M0 -17Q15 -9 17 5',hair[2],1.1);
      line('M-4 -17Q-16 -9 -11 3M0 -17Q12 -6 14 0',hair[0],1.3);
      leaf(-.5,-17,-1.62,18,9,coat);
      p('M-17 5Q-11 6 -6 -3Q-12 -4 -17 -1',grad(-16,-3,-12,4,'#fff3b1','#f7ac6b'),outline,1.35);
      p('M-15 1L-10 -2L-13 1Z','#d57349');
    } else {
      begin(1.5,0);
      face(look,blink,happy);
      end();
      p(fringes[look%4],grad(-4,-13,2,2,hair[1],hair[2],hair[3]),outline,1.25);
      p('M-24 5Q-27 1 -25 -6Q-22 -22 -3 -22C11 -24 24 -14 25 -4Q20 -12 10 -11Q1 -10 -5 -14Q-7 -11 -14 -9Q-23 -5 -24 5Z',
        grad(-10,-20,7,-8,hair[0],hair[1],hair[2]),outline,1.3);
      p('M-22 -8Q-15 -18 -4 -18Q-12 -20 -19 -13M2 -20Q11 -16 14 -16Q11 -20 2 -20','#fff8b9');
      line('M-20 -6Q-12 -13 -6 -13M12 -11L18 -10',hair[0],1.1);
      if (look%4===2) line('M-17 -7Q-12 -11 -3 -10',hair[0],1.4);
      if (look%4===3) {
        dot(-20,6,1.4,1.6,gold,hair[3],.65);
        dot(-20,10,1.65,2,ivory,'#b55a2a',.65);
      }
    }
  }
  function kid(ctx,person,x,feetY,height,t=0,pose='idle') {
    if (!(height>0)) return;
    const {id=1,genes,face:look=0} = person;
    const back = pose==='back', happy = pose==='happy';
    const phase = id*4.512;
    const breeze = sin(t*2+phase);
    const breath = sin(t*(2.65+.12*(look%4))+phase);
    const blink = (t+phase)%(3.3+look*.07)<.10;
    const walk = pose==='walk' ? sin(t*12+phase) : 0;
    const hop = happy ? Math.max(0,cos(5*t+phase))**3*3.5 : 0;
    const coat = [pine,moss,bough][(look+genes[0])%3];
    const scarf = pigments[genes[1]??genes[0]];
    setup(ctx,x,feetY,height*.97);
    shade(20);
    begin(0,-hop,0,back?-1:1,1);
    boot(-7+5*walk,-Math.max(0,walk)*5,walk*.55);
    boot(7-5*walk,Math.min(0,walk)*5,-walk*.55);
    begin(0,-Math.abs(walk)*2.5-.38*breath,walk*.045+.021*breeze,back?-1:1,1);
    const wave = pose==='idle' ? Math.max(0,cos(t*.91+phase))**9 : 0;
    cloak(scarf,coat,back,happy,walk,breath,wave);
    begin(0,-47-.5*breath,.046*breeze+walk*.04+((look%3)-1)*.047-.083*wave);
    head(look,coat,back,blink,happy);
    for (let i=0;i<genes.length;i++) {
      const twin = genes.length>1, side = twin ? (i===0 ? -1 : 1) : 0;
      const sway = side*.43+.055*breeze+.06*walk;
      begin(side*6,-18,sway,(i===0?1:-1)*(twin ? .80 : 1),twin ? .92 : 1);
      sprout(genes[i]);
      end();
    }
    // 若葉を額の前に重ね、花や耳を一株にまとめる
    begin(0,-16,.05*breeze);
    leaf(-1,0,-1.29,15,8,coat);
    leaf(1,0,1.16,12.5,7,coat);
    end();
    end(); end(); end(); end();
  }
  // 旅を終えた木。花房の輪郭を決める乱数は木ごとに固定する。
  const crowns = [
    ['#ffd982','#ff9760','#c54841','#783240'],
    ['#c6f378','#65c256','#258460','#11434b'],
    ['#fffcda','#f8d777','#bf8748','#78432f'],
    ['#a5fcde','#3fc6bf','#237f97','#1d425a'],
    ['#ffeb70','#ffae26','#d36621','#763324'],
    ['#f6cdff','#c386df','#7751a7','#463068']
  ];
  function twigs() {
    const bark = grad(-7,-23,8,-23,'#e7a75b','#9b5936','#573235');
    for (const side of [-1,1]) {
      begin(-2,-25,side===1 ? .08 : 0,side,1);
      p('M-2 2C9 -4 9 -7 15 -9Q22 -10 19 -21L21 -23L23 -16L30 -21L31 -17C22 -12 25 -8 18 -6C8 -3 7 -1 2 9Z',
        grad(10,-15,13,-4,'#f2bb6d','#754035'),outline,1.35);
      line('M8 -4Q10 -7 14 -7L19 -9','#f6b346',.95);
      end();
    }
    p('M-20 -1Q-9 -7 -8 -13C-5 -23 -11 -32 -14 -42L-21 -57L-14 -58L-7 -48L-5 -66L4 -62L-1 -42L16 -58L21 -55Q6 -38 6 -32C1 -18 5 -9 12 -6L18 -2Q9 -1 4 -4L6 -1Q4 1 -4 -2L-9 0L-10 -4Q-16 0 -20 -1Z',
      bark,outline,1.65);
    p('M-18 -3Q-3 -9 -9 -32Q-7 -29 -6 -25C-4 -15 -6 -6 -18 -3M-8 -3Q-3 -8 -5 -15Q0 -8 -8 -3','#ffca6a');
    p('M0 -16Q-2 -7 3 -4C-3 -4 -4 -12 0 -16M-7 -30Q1 -34 -3 -48Q6 -40 -7 -30','#603534');
    line('M12 -3Q3 -5 2 -12M-1 -28Q6 -32 7 -39M-11 -41Q-9 -35 -7 -35','#db9254',.9);
  }
  function tuft(x,y,w,h,gene,rand) {
    begin(x,y,(rand()-.5)*.28,w,h);
    const col = crowns[gene];
    const count = gene===4 ? 13 : 10;
    const shape = new Path2D();
    shape.moveTo(1,0);
    for (let i=0;i<count;i++) {
      const a = (i+1)*2*PI/count;
      const b = a-PI/count;
      const r = 1.24+rand()*.23;
      if (gene===4) {
        shape.lineTo(r*cos(b),r*sin(b));
        shape.lineTo(cos(a),sin(a));
      } else {
        shape.quadraticCurveTo(r*cos(b),r*sin(b),cos(a),sin(a));
      }
    }
    shape.closePath();
    paint(shape,grad(-.3,-1,.5,1,...col),col[3],.09);
    c.clip(shape);
    // 横に重なる小葉に、梢の奥の陰と朝日を分けて載せる
    for (let row=2; row>=0; row--) {
      const start = -.98-.15*rand();
      for (let u=start;u<1.3;u+=.39+rand()*.13) {
        const v = -.7+row*.53+rand()*.16;
        const a = u*.42+rand()*.52;
        const size = .24+rand()*.09;
        dot(u,v,size,size*.77,col[1+row]+'9d',null,0,a);
        dot(u-.06,v-.14,size,size*.88,col[row],null,0,a);
        dot(u-.13,v-.25,size*.57,.057,row===0 ? '#fff9bb' : col[row-1],null,0,a-.65);
      }
    }
    end();
  }
  function fruit(gene,x,y,s,a) {
    begin(x,y,a,s);
    if (gene===0) flower(0,0,13.8,0);
    if (gene===1) {
      begin(0,12);
      sprout(1);
      end();
    }
    if (gene===2) {
      cotton(-2,10,-.54,.96);
      cotton(2,11,.4,.93);
    }
    if (gene===3) {
      waterLeaf(2,10,.61,.9);
      waterLeaf(-1,10,-.36,1.07);
    }
    if (gene===4) {
      begin(0,12,0,.86);
      sprout(4);
      end();
    }
    if (gene===5) bell(0,-8,0,1.4);
    end();
  }
  function drawTree(person) {
    const {genes,face=0,id=1} = person;
    const a = genes[0], b = genes[1]??a;
    let state = (id+9)*971;
    const rand = () => {
      state = (Math.imul(state,1664525)+1013904223)>>>0;
      return state/4294967296;
    };
    const lean = (face%3-1)*4+(rand()-.5)*3;
    const shadeLeaf = [pine,moss,bough][(face+a)%3];
    const scarf = pigments[b];
    const capH = [16,15,17,18,16,15][a];
    const baseW = [16,17,15,15,13,16][a];
    shade(24);
    twigs();
    for (const side of [-1,1]) {
      leaf(12*side,-3,side*1.05,14,6,shadeLeaf);
      leaf(10*side,-3,side*.36,9,5,pine);
      dot(18*side,-2,2.9,1.3,'#5d8248');
    }
    begin(-2,-21,-.12);
    p('M-5 -2Q-16 -7 -18 -3L-15 -2L-18 2L-8 0L-6 2Z',scarf[1],outline,1.1);
    p('M-5 -3Q1 -1 7 -4L7 1Q1 4 -6 2Z',grad(0,-3,0,3,scarf[0],scarf[2]),outline,1.25);
    line('M-2 -2L4 -2',scarf[0],.9);
    dot(-3,0,2,2,ivory,'#e9a125',.8);
    end();
    // 根付いた木にはあの鞄と同じ雫が懸かる。
    line('M18 -42Q15 -39 17 -32','#633837',1.2);
    begin(17,-29,0,.46);
    waterLeaf(0,10,0,.69);
    end();
    for (const sign of [-1,1]) {
      const gene = sign===-1?a:b;
      const rise = lean*sign;
      leaf(sign*25,-52+rise,sign*1.48,15,7,shadeLeaf);
      leaf(sign*23,-60+rise,sign*.95,17,9,pine);
      leaf(sign*13,-73+rise,sign*.48,18,8,shadeLeaf);
      tuft(sign*22,-48-rand()*3+rise,baseW,11+rand()*3,gene,rand);
      tuft(sign*17,-64+rand()*4+rise,baseW*.86,11+rand()*3,gene,rand);
    }
    tuft(-4,-50,16,15,a,rand);
    if (a!==b) tuft(8,-54,13,14,b,rand);
    tuft(lean,-74,17,capH,a,rand);
    if (a!==b) tuft(lean+10,-71,14,capH*.92,b,rand);
    for (const sign of [-1,1]) {
      const gene = sign===-1?a:b;
      const rise = lean*sign;
      leaf(sign*23,-55+rise,sign*.8,13,7,shadeLeaf);
      leaf(sign*21,-55+rise,sign*-.27,11,6,pine);
      fruit(gene,sign*24,-49+rise,.65,sign*.32);
      if (gene===0 || gene===5) fruit(gene,sign*16,-63+rise,.43,sign*.48);
      if (gene===1 || gene===5) {
        line(sign===1 ? 'M30 -46Q29 -33 32 -28' : 'M-30 -46Q-29 -33 -32 -28','#325132',1.1);
        leaf(sign*30,-37,sign*2.28,9,5,pine);
        if (gene===5) bell(sign*32,-29,-sign*.27,.54);
        else leaf(sign*32,-29,-sign*2.72,7,4,moss);
      }
    }
    leaf(-4,-69,-1.05,14,8,moss);
    leaf(5,-69,.91,14,8,pine);
    if (a===b) fruit(a,lean,-79,1.04,-.12);
    else {
      fruit(a,-10,-79,.88,-.4);
      fruit(b,10,-78,.9,.27);
    }
    if (a===b) fruit(a,-4,-47,.49,-.12);
    else {
      leaf(-2,-49,-.8,11,6,shadeLeaf);
      leaf(-1,-49,.68,12,7,pine);
      dot(-1,-49,2.2,2.2,gold,outline,.8);
    }
  }
  // 一つの森で多数の木が同時に揺れるため、花房の描き込みを再利用する。
  const treeCache = new Map();
  function tree(ctx,person,x,baseY,height,t=0) {
    if (!(height>0)) return;
    const key = [person.id,person.face,...person.genes].join('/');
    let treeImage = treeCache.get(key);
    if (!treeImage) {
      treeImage = document.createElement('canvas');
      treeImage.width = 240;
      treeImage.height = 264;
      setup(treeImage.getContext('2d'),120,252,240);
      drawTree(person);
      end();
      if (treeCache.size>=64) treeCache.delete(treeCache.keys().next().value);
      treeCache.set(key,treeImage);
    }
    const phase = (person.id||1)*7.25;
    const breeze = sin(t*1.67+phase)+.5*sin(t*2.37+phase);
    setup(ctx,x,baseY,height);
    c.transform(1,0,.013*breeze,1,0,0);
    if (height<100) c.imageSmoothingQuality='medium';
    c.drawImage(treeImage,-50,-105,100,110);
    const f = .5+.5*sin(t*3.1+phase);
    dot(17,-29,9,9,glow(17,-29,9,'#fffee87f','#fcdf6100'));
    begin(17,-29,0,.5+f);
    p('M-3 0Q0 0 0 -4Q0 0 3 0Q0 0 0 4Q0 0 -3 0',ivory);
    end();
    end();
  }
  window.Flora = {kid,tree,colors};
})();
