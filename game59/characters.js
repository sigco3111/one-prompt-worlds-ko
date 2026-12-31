// 体の横幅を100として、翼のつけ根、羽角、足、顔の順に姿勢をつくる。
(() => {
  'use strict';
  const { sin, cos, PI } = Math;
  const lines = new Map();
  const paint = {
    red:  { ink:'#703043', edge:'#a03847', lit:'#ffb468', main:'#ff6051', dark:'#d6374c', tint:'#ffc9ab', shine:'#fff9bb', cheek:'#ff7064', phase:0.2 },
    blue: { ink:'#233f65', edge:'#215c86', lit:'#91fcf0', main:'#42c7ed', dark:'#477bda', tint:'#b7e5f8', shine:'#edfff9', cheek:'#ff91a1', phase:2.1 },
    gold: { ink:'#793b2c', edge:'#b45a29', lit:'#fff592', main:'#ffcb39', dark:'#f18a22', tint:'#ffdf9f', shine:'#fffedf', cheek:'#ff8166', phase:3.8 },
    post: { ink:'#243453', edge:'#465572', lit:'#fffff2', main:'#fffceb', dark:'#acd3e8', tint:'#e4f6f6', shine:'#fffffd', cheek:'#ff9291', phase:5.5 }
  };

  function draw(c, kind, x, y, size, t=0, face=1, mood='idle') {
    const p=paint[kind] || paint.red;
    const post=kind==='post', red=kind==='red', blue=kind==='blue';
    const happy=mood==='happy', sleep=mood==='sleep', sing=mood==='sing';
    const puzzled=mood==='confused', rain=mood==='rain', blow=mood==='blow';
    const fly=mood==='fly', carry=mood==='carry', talk=mood==='talk';
    const u=t+p.phase;
    const beat=sin(u*(sleep?1.9:happy?10:fly?14:4.1));
    const flick=sin(u*(sleep?1.8:fly?25:happy?21:carry?17:10));
    const chin=sin(u*2.7);
    const nod=happy?beat*0.09:talk?sin(u*12)*0.045:beat*0.026;
    const w=2.05;

    function fillStroke(fill, stroke, width, q) {
      if (fill) { c.fillStyle=fill; q?c.fill(q):c.fill(); }
      if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; q?c.stroke(q):c.stroke(); }
    }
    function getPath(d) {
      if (!lines.has(d)) lines.set(d,new Path2D(d));
      return lines.get(d);
    }
    function path(d,fill,stroke,width=w) { fillStroke(fill,stroke,width,getPath(d)); }
    function oval(x,y,rx,ry,fill,stroke,width=w,angle=0) {
      c.beginPath();
      c.ellipse(x,y,rx,ry,angle,0,2*PI);
      fillStroke(fill,stroke,width);
    }
    function line(d,color,width) { path(d,null,color,width); }
    function gradient(x1,y1,x2,y2,...stops) {
      const g=c.createLinearGradient(x1,y1,x2,y2);
      stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));
      return g;
    }
    function place(dx,dy,angle,scaleX=1,scaleY=1) {
      c.save(); c.translate(dx,dy); c.rotate(angle); c.scale(scaleX,scaleY);
    }
    function gloss(x,y,rx,ry,angle=0) {
      oval(x,y,rx,ry,'#ffffffaf',null,0,angle);
    }

    c.save();
    c.translate(x,y+(happy?2.9:1.8)*beat);
    c.scale((face<0?-1:1)*size/100,size/100);
    c.lineJoin='round'; c.lineCap='round';
    c.rotate(nod+(puzzled?-.23:fly? .16:blow? .07:sing?-.13:sleep? .14:carry?-.04:0));
    c.scale(1+beat*.012+(blow? .055:0),1-beat*.015-(sleep? .06:0));

    function wing(side) {
      const open=sleep? .04:fly? .82:carry? .6:happy? .72:rain? .5:.37;
      const tilt=sleep? .92:puzzled&&side<0?-.98:blow?-.55:sing? .38:carry? .35:happy? .31:-.08;
      place(side<0?-38:39,post?10:8,side*(tilt+flick*open),-side*(side<0?1:.84)*(post? .87:1),1);
      if (post) {
        path('M2 2Q-3 -11 -17 -18Q-30 -25 -51 -24Q-46 -13 -36 -8Q-42 -9 -47 -8Q-43 1 -29 4Q-35 4 -37 6Q-30 14 -18 12Q-15 16 -8 14Q1 12 2 2Z',
          gradient(0,-21,0,12,'#5889ab','#354e76','#233050'),p.ink);
        path('M-2 5Q-3 -9 -19 -15L-34 -19Q-29 -12 -22 -9L-31 -10Q-29 -5 -18 -2Q-22 -2 -23 0Q-19 5 -10 6Z','#93bed5');
        path('M1 5Q-5 -8 -19 -11Q-19 -6 -13 -3Q-19 -5 -20 -3Q-16 1 -10 2L-12 5Q-7 10 1 5Z','#fffcf2');
        line('M-37 -9Q-27 -3 -23 -2M-29 4L-20 5',p.ink,1.4);
      } else {
        path('M3 5C2 -9 -6 -13 -14 -16Q-29 -22 -37 -29C-44 -28 -44 -17 -34 -9C-41 -10 -42 1 -29 4C-34 10 -23 17 -14 13C-9 19 2 13 3 5Z',
          gradient(-8,-22,-6,12,'#fffffa','#fffef3',p.tint),p.ink);
        path('M-1 -4Q-7 -10 -14 -11Q-21 -13 -26 -17Q-26 -10 -18 -6C-25 -8 -24 -1 -16 0C-23 3 -13 9 -8 7Q-2 8 0 3Z',
          gradient(0,-10,0,7,p.lit,p.main));
        line('M-34 -9Q-31 -6 -27 -6M-29 4L-24 5',p.edge,1.35);
        gloss(-11,-6,3,1.3,.42);
      }
      c.restore();
    }
    function ear(side) {
      const bend=(sleep? .81:puzzled&&side<0? .65:happy? .04:fly? .18:.12)+beat*.055;
      place(side<0?-22:23,-33,side*bend+(fly?-.48:0)-.04*chin,side,1);
      if (red) {
        path('M-10 5C-15 -18 -7 -37 11 -52Q17 -55 18 -48Q18 -35 16 -30Q22 -34 22 -28Q21 -18 16 -13Q23 -14 19 -7Q15 2 8 7Z',
          gradient(-12,-38,20,-19,p.lit,p.main,p.dark),p.ink);
        path('M-5 -4Q-8 -23 11 -43Q13 -28 7 -18L13 -22Q13 -13 2 -5Z',p.shine);
        path('M-3 -8L9 -30L3 -9Z','#ffb561');
        gloss(3,-39,1.6,5,.68);
      } else if (blue) {
        path('M-11 2C-13 -19 -10 -43 7 -49C26 -56 35 -33 23 -26Q26 -20 21 -16Q20 -3 7 6Z',
          gradient(-13,-39,25,-13,p.lit,p.main,p.dark),p.ink);
        path('M-5 -4Q-7 -38 9 -38Q16 -38 15 -30Q11 -21 12 -17L8 -21Q10 -11 0 -5Z','#efffff');
        path('M7 -31Q5 -14 -3 -9Q-3 -21 7 -31','#8edff0');
        path('M6 -44C28 -53 32 -23 20 -26Q17 -28 16 -34Q15 -41 6 -44Z',p.lit);
        line('M24 -26Q18 -22 16 -32',p.edge,1.6);
        gloss(5,-43,5,2,-.58);
      } else {
        path('M-10 5Q-14 -9 -17 -22Q-20 -39 -8 -38Q-10 -54 3 -53Q12 -51 12 -41Q23 -48 25 -36Q27 -21 17 -12Q20 -6 8 5Z',
          gradient(-14,-34,20,-17,p.lit,p.main,p.dark),p.ink);
        path('M-4 -4Q-4 -14 -9 -27Q-10 -35 -3 -29L1 -25Q-1 -44 5 -42Q9 -41 8 -25Q17 -35 17 -28Q16 -17 6 -8Z',p.shine);
        path('M1 -5L-1 -19L4 -16L9 -21Q8 -11 1 -5','#ffc649');
        gloss(-3,-44,2,4,.25);
      }
      c.restore();
    }
    function tail() {
      place(-32,20,beat*.13);
      if (post) {
        path('M12 -1Q-12 -10 -48 4L-17 9L-43 22Q-4 21 9 11Z','#33466c',p.ink);
        path('M-34 3Q-7 -6 6 1L-11 5Z','#779fbf');
        path('M-24 6L-28 3L-21 3L-18 6ZM-24 17L-18 13L-14 16Z','#e2f5fc');
      } else {
        line('M7 4Q-7 1 -15 11Q-23 23 -30 16',p.ink,6);
        line('M7 4Q-7 1 -15 11Q-23 23 -30 16',p.main,2.7);
        oval(-32,13,8.5,6.4,p.main,p.ink,1.9,-.42);
        gloss(-35,11,3,1.5,-.46);
      }
      c.restore();
    }
    function foot(side) {
      place(side<0?-16:20,37+side*beat*.85+(carry?3:0),side*(carry? .52:.18)+sin(u*6+side*1.55)*.18);
      if (post) {
        path('M-6 -2Q-6 4 -9 8C-10 11 -6 14 -3 10Q1 15 4 10Q10 12 10 7Q10 2 5 -2Z','#ffae44',p.ink,1.8);
        line('M-3 10L-3 7M4 10L3 7','#c56736',1.15);
      } else {
        oval(0,4,10.7,11.6,gradient(0,1,0,18,p.main,p.dark),p.ink);
        oval(1,9,5.6,4,p.tint);
      }
      c.restore();
    }
    function spiritBody() {
      const outline='M-46 -8Q-41 -31 -27 -38Q-20 -43 -11 -44Q-12 -49 -15 -51Q-7 -52 -2 -48Q2 -54 11 -52L8 -46Q19 -47 26 -41Q41 -35 46 -11Q51 -6 51 4L48 3Q53 10 47 20Q41 32 28 37Q22 43 14 42Q4 47 -9 42Q-25 43 -34 35Q-47 30 -50 14L-47 15Q-53 5 -49 -2L-47 1Q-49 -4 -46 -8Z';
      path(outline,gradient(-15,-45,6,37,p.lit,p.main,p.main,p.dark));
      c.save(); c.clip(getPath(outline));
      path('M-54 0Q-47 27 -26 30L38 24Q50 12 53 -9L59 46L-52 48Z',p.dark);
      path('M-44 15Q-38 22 -33 12C-43 -5 -29 -26 -14 -24C-4 -25 4 -19 9 -12C16 -24 33 -30 41 -14Q45 -9 44 0L48 -1Q46 8 43 11L48 11Q46 20 37 25L41 26C32 40 20 43 14 44Q3 48 -15 43Q-31 36 -31 31L-36 32Q-44 25 -44 15Z',
        gradient(-5,2,0,46,'#fffeef','#fffdf1',p.tint));
      path('M-30 25Q6 49 37 26Q27 43 11 42L-22 45Z',p.tint);
      path('M-46 -11Q-43 -31 -28 -37Q-16 -42 -11 -39Q-37 -32 -46 -11Z',p.shine);
      gloss(-26,-31,6.2,2.3,-.52); gloss(-16,-36,2.6,1.8,-.28);
      c.restore(); line(outline,p.ink,w);
      place(8,-31,0);
      if (red) {
        path('M0 9C-21 -2 -6 -11 0 -4C6 -13 20 -3 0 9Z',p.shine);
      } else if (blue) {
        path('M-1 -10C0 -5 -9 -3 -6 4Q0 12 6 4Q9 -3 -1 -10Z',p.shine);
        oval(-11,3,1.8,3,p.shine,null,0,-.7); oval(11,3,1.8,3,p.shine,null,0,.7);
      } else {
        path('M0 -11Q2 -1 11 0Q2 2 0 11Q-2 2 -11 0Q-2 -2 0 -11Z','#fffdf0','#ff9c30',1.2);
        oval(-12,-4,2,2,p.shine); oval(12,-4,2,2,p.shine);
      }
      c.restore();
    }

    function scarfTail() {
      place(-28,20,sin(7*u)*.10,.91,1);
      path('M-1 0Q-19 -8 -29 -1Q-45 8 -56 2L-51 11L-55 16Q-40 20 -28 12Q-16 4 -4 13Z',
        gradient(0,1,0,15,'#ffde55','#f1931d'),p.ink,1.8);
      line('M-48 6L-43 15M-43 6L-39 15','#fff3af',2);
      line('M-6 5Q-18 -1 -26 6','#ce6528',1.7);
      c.restore();
    }
    function postBody() {
      path('M-39 11Q-44 22 -36 33Q-27 45 -5 44Q23 47 33 31Q41 21 37 13Z',
        gradient(0,18,2,44,'#739bc4','#ffffff','#c3deea'),p.ink);
      line('M17 24L-10 41','#6e403a',8);
      line('M17 24L-10 41','#b9633b',4.5);
      path('M-46 -7C-50 -30 -20 -46 2 -46C32 -46 46 -30 47 -12Q51 -3 45 8L49 8Q44 21 30 23Q15 33 -9 29Q-31 29 -39 20Q-48 15 -49 8L-46 8Q-52 0 -50 -8Z',
        gradient(-20,-32,9,27,'#3e709a','#2f527b','#2b3a57'),p.ink);
      path('M-44 4Q-34 5 -32 -5Q-24 -27 -6 -23Q5 -21 10 -11Q23 -32 36 -19Q42 -15 46 -6Q49 -1 43 9L46 9C42 19 34 20 26 23Q9 32 -10 27Q-29 27 -34 20L-38 20Q-45 15 -44 4Z',
        gradient(0,-20,0,29,'#bfdae8','#fffdf1','#fffdf1','#d4e6ee'));
      path('M-36 16Q-25 22 -3 23Q22 25 36 17Q39 22 35 27Q26 36 -4 34Q-28 32 -36 26Q-42 23 -36 16Z',
        gradient(0,18,0,34,'#ffe55d','#ffc629','#ed861b'),p.ink);
      line('M-19 25Q2 33 28 25','#ffef91',1.8);
      line('M-20 30Q-3 34 15 31','#d8711d',1.1);
      path('M-31 18Q-39 14 -44 20Q-45 29 -37 31Q-25 32 -27 23Z','#ffb927',p.ink,1.65);
      // 郵便鞄。少し浮き出た封筒と金具。
      place(-21,33,-.20+chin*.07);
      path('M-17 -12L15 -12Q18 -12 18 -8L18 11Q18 16 13 16L-14 16Q-19 16 -19 11L-19 -9Z','#88463c',p.ink);
      place(2,-10,.14);
      path('M-14 -8H14V8H-14Z','#fff7d9','#713d35',1.4);
      line('M-13 -7L0 2L13 -7','#b08563',1);
      oval(0,1,3.1,2.9,'#d63834');
      path('M8 -6H12V-2H8Z','#479bca');
      c.restore();
      path('M-18 -6H17V1Q17 7 11 7H-13Q-18 6 -18 1Z','#d07b42',p.ink,1.7);
      line('M-16 -4H13','#ffb65d',1.4);
      path('M-3 3H3V10H-3Z','#ffce50','#6e3a32',1.2);
      c.restore();
    }
    function cap() {
      place(-2,-30,-.12+beat*.025);
      path('M-39 4C-61 -11 -48 -24 -25 -29Q-10 -38 11 -36C37 -35 55 -24 52 -13Q50 -6 40 2Z',
        gradient(0,-36,4,1,'#ff9462','#fa4640','#bf2639'),p.ink,2.2);
      path('M-43 -14Q-23 -27 5 -27Q32 -28 48 -18Q37 -27 12 -31Q-25 -34 -43 -14Z','#ffb774');
      line('M-22 -2Q-29 -18 -12 -32M-41 -6Q-30 -9 -23 -6','#af2735',1.6);
      path('M-40 -3Q-4 -16 42 -6L42 5Q1 -2 -39 9Z','#2a3c5c',p.ink,2.2);
      line('M-37 0Q-3 -12 41 -3','#fdd05d',2.4);
      line('M-37 5Q-3 -6 41 1','#fb942f',1.4);
      oval(-29,0,4,4,'#ffc735',p.ink,1.3);
      gloss(-30,-1.25,1.5,1);
      path('M-17 4C-6 -2 33 -2 45 3Q62 7 57 12Q53 17 25 11Q3 6 -17 4Z','#b52230',p.ink,2);
      path('M-14 4Q16 -3 43 3Q60 6 56 11Q41 10 25 7Q2 3 -14 4Z','#fe5e45');
      line('M23 2Q49 4 54 9','#ffb675',1.65);
      // 帽章
      place(12,-13,.04);
      path('M-7 -3L-18 -7Q-17 0 -9 2L-13 3Q-11 7 -6 6L7 6Q11 7 14 3L10 2Q18 0 18 -7L6 -3Z','#ffe061','#962f27',1.4);
      oval(0,0,10,10,'#ffce42','#942934',1.5);
      oval(0,0,8,8,'#d72e37');
      path('M-6 -4H6V4H-6Z','#fff3c2');
      line('M-6 -4L0 0L6 -4','#d43937',1.2);
      c.restore();
      c.restore();
    }
    function eye(side) {
      const right=side>0;
      const blink=((u*1.28)%4.67<.16)||((u*.93)%7.51<.11);
      place(right?29:-12,post?-3:-4,right?-.04:.04,right? .87:1,1);
      if (!post && !sleep && (puzzled||blow||rain||carry)) {
        place(0,-14,(puzzled||rain?-.23:.46)*side);
        line('M-4 0Q0 -2 5 0',p.ink,1.95);
        c.restore();
      }
      if (sleep||rain) line('M-7 0Q0 7 7 0',p.ink,2.65);
      else if (happy||sing) line('M-7 2Q0 -10 7 2',p.ink,3.1);
      else if (blow) {
        if (right) line('M6 -3L-5 1L6 4',p.ink,3);
        else line('M-6 -3L5 1L-6 4',p.ink,3);
      } else if (blink) line('M-6 1Q0 3 6 1',p.ink,2.6);
      else {
        const f=puzzled?(right? .87:1.08):1;
        c.scale(f,f);
        oval(0,0,7.2,9.6,'#fffef8',p.ink,1.7);
        place(puzzled? .2:1.1,0,0);
        oval(0,0,6.8,9.6,gradient(0,-6,0,12,'#191830','#282339',post||blue?'#3386a4':'#ac532f'),p.ink,1.25);
        oval(0,-1,4.4,6.7,'#171729');
        oval(-2,-4,2.8,3.1,'#fff');
        oval(3,2,1.25,1.55,'#fff');
        line('M-2 7Q0 8 2 7',post||blue?'#9be9fb':'#ffd887',1.3);
        c.restore();
      }
      c.restore();
    }
    function expression() {
      const mouth=talk?(.42+.5*(1+sin(t*21))):sing?1.11+.12*cos(t*10):rain? .62:1;
      for (const side of [-1,1]) {
        place(side>0?39:-23,post?7:8,-side*.15,side>0? .74:1,1);
        oval(0,0,blow?10:8,blow?6:4.6,p.cheek);
        line('M-4 1L-2 -1M0 1L2 -1','#ffd1bd',1.25);
        c.restore();
        eye(side);
      }
      place(10,post?4:4,0);
      if (post) {
        if (talk||happy||sing||rain) {
          place(2,2,0,1,mouth);
          path('M-10 0Q-7 10 0 10Q7 9 9 0Z','#fc9231',p.ink,1.65);
          path('M-8 0L8 0Q0 14 -8 0Z','#95362d');
          c.restore();
        }
        path('M-9 1Q-2 -7 5 -4Q11 -2 12 1Q6 5 -2 4Q-8 4 -9 1Z','#ffbb35',p.ink,1.7);
        line('M-4 0Q-2 -2 2 -2','#fff2a1',1.5);
      } else if (blow||puzzled||sleep) {
        oval(blow?3:0,3,blow?4:2.55,sleep?2:3.5,'#963540',p.ink,1.8);
      } else if (sing||talk||happy||rain) {
        c.scale(1,mouth);
        path('M-7 0Q-1 2 7 0C7 13 -6 13 -7 0Z','#90303a',p.ink,1.85);
        path('M-4 6Q0 3 5 5Q0 12 -4 6Z','#ff8982');
      } else {
        line('M-7 1Q-4 6 0 1Q4 6 7 1',p.ink,1.95);
      }
      c.restore();
    }
    tail();
    if (post) scarfTail();
    wing(1);
    foot(-1); foot(1);
    if (post) postBody();
    else { ear(1); ear(-1); spiritBody(); }
    wing(-1);
    expression();
    if (post) cap();
    c.restore();
  }
  window.Pals={draw};
})();
