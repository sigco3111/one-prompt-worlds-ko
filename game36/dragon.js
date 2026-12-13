// ルウ。首を原点、鼻先を右側に置いて、左向きのときは全体を反転する。
(() => {
  'use strict';
  const { sin, cos, abs, PI } = Math;
  const ink = '#1b374d', shade = '#47788b', bronze = '#8a4827', lit = '#fffbd7';
  const shapes = new Map();
  function outline(spec) {
    if (typeof spec !== 'string') return spec;
    if (!shapes.has(spec)) shapes.set(spec, new Path2D(spec));
    return shapes.get(spec);
  }

  function draw(c, x, y, scale, angle, time, rush = 0, turn = 0) {
    const facing = cos(angle) < 0 ? -1 : 1;
    const drift = 1 - rush;
    const t = time;
    const wave = t * 4.25;
    const bank = Math.min(1, Math.max(-1, turn * facing));
    const detail = scale > 1.2;
    c.save();
    c.translate(x, y);
    c.scale(scale * facing, scale);
    c.rotate(Math.atan2(sin(angle), abs(cos(angle))));
    c.lineJoin = c.lineCap = 'round';

    function paint(spec, fill, stroke, width) {
      const path = outline(spec);
      if (fill) {
        c.fillStyle = fill;
        c.fill(path);
      }
      if (stroke) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke(path);
      }
    }
    const line = (path, color, width) => paint(path, null, color, width);
    function dot(a, b, r, color, ry = r) {
      c.beginPath();
      c.ellipse(a, b, r, ry, 0, 0, PI * 2);
      c.fillStyle = color;
      c.fill();
    }
    function grad(a, b, u, v, ...colors) {
      const g = c.createLinearGradient(a, b, u, v);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      return g;
    }
    function glow(a, b, r, color) {
      const g = c.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, color);
      g.addColorStop(1, color.slice(0, 7) + '00');
      dot(a, b, r, g);
    }
    function glint(a, b, r) {
      c.save();
      c.translate(a,b);
      c.scale(r,r);
      paint('M0-1Q.08-.08.66 0Q.08.08 0 1Q-.08.08-.66 0Q-.08-.08 0-1Z', '#fffdeb');
      c.restore();
    }

    // 体の中心線の接線を、手足や尾びれにも共有する。
    function spine(s) {
      const a = s * .119 - 1 + .39 * sin(wave * .6 - s * .029);
      const b = wave - s * .099;
      const w = .06 * s + 4.25;
      const k = 1 - rush * .78;
      return 2 + k * (sin(a) * w + sin(b) * (.072 * s + .7))
        + 2 * cos(s * .04) + bank * s * s * .0035;
    }
    const tilt = s => -Math.atan((spine(s + .5) - spine(s - .5)));
    function radius(s) {
      return 7.5 - .084 * s + 2.5 * Math.exp(-((s - 19) ** 2) / 136)
        + 1.35 * Math.exp(-((s - 43) ** 2) / 64);
    }
    function onSpine(s) {
      c.save();
      c.translate(-s, spine(s));
      c.rotate(tilt(s));
    }

    // 腹・側面・背の色面を同じ曲線上で切り分ける。
    const vertebrae = [];
    for (let s = 0; s <= 77; s += 1.75) {
      const a = tilt(s), r = radius(s);
      vertebrae.push({ x: -s, y: spine(s), u: -sin(a) * r, v: cos(a) * r });
    }
    function band(top, bottom) {
      const p = new Path2D();
      function add(bone, f) {
        p.lineTo(bone.x + bone.u * f, bone.y + bone.v * f);
      }
      for (const bone of vertebrae) add(bone, top);
      if (bottom != null) {
        for (let i = vertebrae.length - 1; i >= 0; i--) add(vertebrae[i], bottom);
        p.closePath();
      }
      return p;
    }

    function leg(s, back, far) {
      onSpine(s);
      c.translate(0, radius(s) * .48);
      c.rotate((back ? .14 : -.05) - tilt(s) * .64 + (far ? .54 : -.07)
        + .22 * drift * sin(t * 4 + s * .11 + (far ? 1.9 : 0)) + rush * .61);
      const fur = far ? '#6295a4' : grad(-6,0,0,10,'#faf2d3','#f8fff0','#8eb9bf');
      // 大腿から飛節へ、または小さな前肢から手首へ。
      if (back) {
        paint('M3-2Q5 3 1.1 5.3L-7.3 7.1Q-7.6 8.8-5.8 10.4L-9.9 11.4Q-14 5.1-10 4L-5.8 2Q-6.2-1.7-3.1-3.1', fur, ink, .68);
        paint('M3 0Q2.7 4-4 4.3L-9 6.7L.5 5.5Q3.7 4.5 3 0', '#547e8d9a');
        c.translate(-8, 9.9);
        c.rotate(-.62);
      } else {
        paint('M3-2C4 2 1.6 5.1-1.5 6.4Q-.4 8.6 2.1 9.9L.8 12.2Q-6.8 10.1-6.1 5.8Q-3.3 3.6-3.4-2', fur, ink, .66);
        paint('M2.5 1L-3 6.5Q-2 10 0 10L-1.5 6.4Q1.5 5 2.5 1', '#547e8d94');
        c.translate(.3, 10.3);
        c.rotate(-.22);
      }
      paint('M-2.6-.6Q.8-1.9 3.5-.1L3.1 2Q1.1 3.1-.8 2.3Q-2.9 2.1-2.6-.6', fur, ink, .56);
      if (detail && !far) {
        paint('M-2.6-1.4Q-2.2-.2-2.8.4Q-1-.6 0-.4L-.9-1.5', '#fff9df');
        line('M-1.2 1.4Q-1 .5-.3.6M.3 1Q.5.2 1.2.3',shade,.25);
      }
      for (let i = 0; i < 3; i++) {
        c.translate(1.42, -.35);
        paint('M-2 1.7Q-1.7 3.3-.3 3.4Q-1 2.2-.3 1.5', far ? '#966643' : '#ffc665', '#714234', .31);
      }
      c.restore();
    }

    function wing(far) {
      const pulse = wave * 1.17 + .5 * sin(t * 1.7) + (far ? -.16 : 0);
      const beat = sin(pulse);
      onSpine(far ? 15 : 17);
      c.rotate(-tilt(far ? 15 : 17));
      c.translate(0, far ? -6 : -4);
      // 振り下ろすときに風切り羽の先が少し遅れてたわむ。
      c.rotate((far ? .46 : .01) * drift - rush * .25 + .18 * sin(pulse - .85));
      c.scale(far ? .72 : .95, .19 + drift * (.6 + beat * .44));
      const rim = far ? '#79a8ac' : '#ffefab';
      const wingInk = far ? '#24465c' : '#263f54';
      const fan = far
        ? grad(-28,-18,-7,0,'#b0dbd2','#65a9b2','#335976')
        : grad(-30,-20,-6,0,'#fffbce','#faffee','#aad3ce','#79b8c2');
      const pinion = far ? grad(-37,-3,0,1,'#8fdddf','#5ab7bd','#36658a')
        : grad(-37,-3,0,1,'#dbfff2','#f9ffe5','#7dcac9','#4484a0');
      const gold = grad(-20,-27,-2,1,'#fff3a9','#efbb58','#ac6434');
      // 翼の後縁、長い初列風切と黄白色の小翼羽。
      paint('M2 1Q-8-2-11-15Q-16-25-44-31L-31-8Q-21 4 2 1',fan,wingInk,.83);
      for (let j = 5; j >= 0; j--) {
        c.save();
        c.translate(-10 + j*.74, -14 + j*2.81);
        c.rotate(.58 - .184*j + cos(pulse - j*.13)*.1);
        c.scale(1-j*.076, 1-j*.04);
        paint('M0 .2C-8 2-22-1-38-5C-32 .8-27 3-21 3.8L-23 4.25Q-11 9 0 4.5', pinion, wingInk, .57);
        paint('M-37.7-4.7Q-26-2-21-.9Q-26 1-30 .1Q-35-2-37.7-4.7', far ? '#76b6bd' : '#62c0c2');
        line('M-35-3.5Q-22 2.7-3 3.3', rim, .5);
        paint('M-32-2.8Q-25-1.5-16 1L-24 .6Z', far ? '#74b6b0' : '#ffce71');
        if (detail) {
          line('M-32-3L-30.4-1.6M-29-2.4L-27-1M-25.4 1.5L-23 .6M-23.5 2.5L-21 1.1', rim, .26);
        }
        c.restore();
      }
      paint('M4 2Q-1-5-4-12Q-7-21-17-22Q-25-24-32-29Q-31-24-26-21L-28-21Q-23-15-18-15L-21-14Q-17-10-11-10Q-12-2-5 1',fan,wingInk,.65);
      line('M3 .5Q-1-5-5-13Q-9-21-17-21Q-25-23-31-28',far ? rim : gold,1.4);
      line('M-6-14Q-10-21-16-21.5Q-26-23-31-28',lit,.43);
      paint('M-3 1Q-12 2-20-2Q-15-2-13-3L-21-8Q-14-8-12-7L-16-12Q-11-11-6-6',fan,wingInk,.56);
      if (!far) {
        paint('M-4-4Q-9-5-11-8Q-8-7-5-7L-8-10Q-2-9 1-.5Q-4 .5-9-3Z', '#fafde2');
        line('M-26-22Q-21-19-18-19M-21-17L-16-16M-14-6L-9-4',lit,.53);
        paint('M-7-16Q-14-18-20-18Q-14-14-9-14Q-13-13-14-11Q-9-12-6-14Z',gold);
        dot(-7,-15,1.7,'#b87c3b');
        dot(-7,-15,1.2,'#42afba');
        dot(-6.7,-15.4,.68,lit);
      }
      c.restore();
    }

    wing(true);
    leg(46, true, true);
    leg(15, false, true);
    // 鮮やかな羽毛の尾びれ。
    onSpine(74);
    c.rotate(.26 * sin(wave - 1.4));
    for (let j = -1; j <= 1; j++) {
      c.save();
      c.rotate(j * (.5 - .19*rush) + .14*sin(wave + .66*j));
      c.scale(j === 0 ? 1.08 : .77, j === 0 ? 1 : .85);
      paint('M1-1Q-4-6-12-3Q-20 0-25-4Q-21 2-15 2L-17 3Q-9 7 1 1',
        grad(-19,-4,-11,5,lit,'#fbffff','#61c9c6','#325778'), ink, .58);
      paint('M-1 0Q-7-3-15-.9L-6-.5Q-10 .5-12 2Q-5 1.6-1 0','#edaf41');
      line('M0 0Q-6-.9-13-.35Q-19 0-24-3.5',lit,.46);
      c.restore();
    }
    c.restore();
    for (let s=65; s>22; s-=4.8) {
      onSpine(s);
      c.translate(0, -radius(s)+.6);
      c.rotate(.12*sin(wave - s*.1));
      paint('M2 0Q0-3-7-4Q-6-.2-2 2',grad(-4,-4,-4,1,'#ffec9b','#dc8238'),bronze,.52);
      if (detail) line('M-6-3.6Q-4-2.6-3.4-1.6',lit,.43);
      c.restore();
    }
    paint(band(-1,1),grad(-73,5,-2,5,'#78bdc2','#ecffee','#fffbe9','#dcebdd','#9ac5c9'),ink,1.08);
    paint(band(.24,.97),grad(-64,1,-5,1,'#507fa0','#9dbccc','#94c3cc','#6695af'));
    paint(band(.47,.86),'#faebbd');
    line(band(-.86), '#ffffed', .98);
    line(band(.33), '#925f3c', .3);
    for (let s = 67; s >= 12; s -= 3.6) {
      onSpine(s);
      const r = radius(s);
      c.scale(r/6,r/6);
      if (detail) {
        line('M1.5 2Q.5 3.3 2 5.2M0-3Q-3-1 0 .2M3-1.7Q0 0 3 1.9','#47829896',.31);
        dot(-1,-1,.36,'#fff');
      }
      paint('M-1.9-3L.65-4L1.3-2.7L.18-1.5Z',s < 50 ? '#d9a03a' : '#ffcb62');
      dot(.4,-3.3,.54,lit);
      c.restore();
    }
    leg(43, true, false);
    leg(19, false, false);
    wing(false);

    function streamer(upper) {
      const n = upper ? 30 : 40;
      const top = [], bottom = [];
      for (let i=0;i<=n;i++) {
        const f = i / n, u = 2*i;
        const flap = wave * 1.52 - i*.22 + (upper ? 1.5 : 0);
        const pull = Math.sin(f*1.33);
        const v = 1 + (1 - rush*.59) * (
          -(upper ? 22 : 13) * Math.sin(f*2.66) -
          7*pull + (.92 + 5.6*f) * sin(flap) + 6.8*f * sin(t*3.6-u*.06)
        ) + bank * f * f * 14;
        const width = (upper ? 2.2 : 3.4) * (1 + .28 * sin(flap-1)) * (1-.38*f);
        top.push([-6-u,v-width]);
        bottom.push([-6-u, v+width]);
      }
      function edge(k, from=0, to=n) {
        const path = new Path2D();
        for(let i=from; i<=to; i++) {
          path.lineTo(top[i][0],top[i][1]*(1-k)+bottom[i][1]*k);
        }
        return path;
      }
      const path = edge(0);
      path.lineTo(top[n-1][0]+1,(top[n-1][1]+bottom[n-1][1])*.5);
      for(let i=n;i>=0;i--) path.lineTo(...bottom[i]);
      path.closePath();
      const cloth = upper ? grad(-65,0,-9,0,'#fa7161','#a91b3e','#ef3930','#b01b3c')
        : grad(-86,0,-6,0,'#f74a32','#ff7543','#c91235','#fa3625','#851934');
      paint(path,cloth,'#542136',.64);
      line(edge(.07),'#ffb55a',.62);
      line(edge(.89,0,n-2),'#ffbe6277',.45);
      if (!upper) {
        for (const i of [n-4,n-6,n-12]) {
          const p = new Path2D();
          p.moveTo(...top[i]);
          p.lineTo(...bottom[i-1]);
          line(p,'#ffd477',.67);
        }
        glint(top[n-9][0],(top[n-9][1]+bottom[n-9][1])*.5,1.75);
      }
    }
    streamer(true);
    streamer(false);

    // ふた巻きの襟と結び目。胸にさがる小さな灯。
    paint('M-7-7Q-19-4-13 4Q-13 13-5 14Q1 16 5 10L.3-4Z',grad(-8,-1,-6,15,'#ff923b','#f83829','#a31332','#5e1433'),ink,.93);
    paint('M-12-5Q-20-9-19-3Q-17 2-11 4Q-8 3-7 1Q-9-4-12-5',grad(-14,-4,-15,3,'#ff7843','#cf112e'), '#811330',.62);
    line('M-18-4Q-13-7-11-.6M-13 3Q-11 10-4 11Q-1 12 2 9','#ffc968',.78);
    paint('M-10 1Q-5 8 3 7L0 10Q-8 8-10 1','#ff6340');
    c.save();
    c.translate(-7,10);
    c.rotate(.15 * cos(t*4) + .51 * rush);
    const metal = grad(0,-3,0,7,lit,'#ffc14a','#a35231','#ffe895');
    paint('M0 1L2 5L0 8L-2 5Z',metal,bronze,.53);
    dot(0,0,3.6,'#61302b');
    dot(0,0,3.1,metal);
    dot(0,0,2,'#964532');
    dot(0,0,1.65,'#ffc627');
    glow(0,0,7+1.4*sin(t*4),'#ff9f00cc');
    glint(0,0,2.4+.75*sin(t*4));
    c.restore();

    // 顔は胴の上下動からわずかに遅れて動かす。
    c.rotate(-.05 + .052*drift*sin(t*3.3) + .052*rush);
    const fur = grad(-4,-12,3,10,'#fff9cf','#fffff4','#fffbe9','#abd1d2','#6696ae');
    function horn(far) {
      c.save();
      if (far) {
        c.translate(7.6,-1);
        c.rotate(.16);
        c.scale(.77,.92);
      }
      const antler = far ? grad(-6,-24,-7,-9,'#ffea9b','#ac6032','#60352f')
        : grad(-12,-24,-10,-7,lit,'#fff5a1','#faae42','#9f492c');
      paint('M5-8Q3-17-6-18Q-8-21-8-24Q-10-22-9-18Q-15-18-19-23Q-18-17-12-16Q-14-15-18-15Q-15-12-9-14Q-3-15-1-8Z',antler,bronze,.73);
      line('M3-10Q-.5-17-7.8-16.7Q-15-16.7-18-21',lit,.6);
      if (!far) {
        line('M-4-12Q-1-15 1-14M-3-10Q0-13 2-12',bronze,.48);
        glow(-17,-21,7,'#ffca4388');
        glint(-17,-21,1.34+.87*sin(2.7*t));
      }
      c.restore();
    }
    horn(true);
    paint('M1-11Q-8-19-21-14L-16-13Q-22-12-25-8Q-18-9-14-7Q-20-6-22-1Q-12 1-6 3L3-.8Z',fur,ink,.74);
    paint('M-22-8Q-13-11-6-7Q-12-7-17-5L-10-4Q-12-1-20-1Q-11 1 1 1L-4-9Z','#86b8bc');
    paint('M-11-9C-2-14 5-16 11-14Q18-13 21-5Q23-3 27-3Q31-3 30 .3Q30 3 26 4Q23 8 15 8Q9 8 5 11Q.4 11-4 7L-11 7L-9 4Q-15 5-18 2L-11 .6Q-15-1-16-5L-7-4Z',fur,ink,.9);
    paint('M-8 1Q-6 6 1 7Q-4 7-7 5Q-2 10 5 10Q8 8 13 7Q6 8 6 6Q1 6-2 3L1 2Q-6 3-8 1','#78aaba');
    if (detail) {
      line('M-5.8 3.9Q-3 6.3-.8 6.3M-4.2 6.5Q-1.7 9.4 2 9.1','#fff8c95b',.31);
      dot(4.8,2.4,5,grad(1,2.4,10,2.4,'#f6924200','#ff9e6957','#f6af7500'),3.3);
    }
    paint('M-6-8Q5-17 12-13Q18-10 18-7Q14-9 10-7Q6-7-2-3L0-7Z','#fffff0');
    paint('M20-5Q22-2 27-2Q28-2 29-1L28 .1Q24-2 20-.3Z','#fffcea');
    paint('M11 4Q15 3 16 1Q18 3 28 2Q25 5 19 5L14 6Z','#ffe7bd');
    paint('M27-.5Q29-2 30-.6Q30 1 28 1Q26.5 1 27-.5',ink);
    line('M26.8-1.25Q28-2 29-1.6','#97aab5',.38);
    line('M15.1 2.6Q17.7 5.4 27.4 3.25','#513343',.58);
    paint('M20 4.25L21.4 5.75L22 4.4','#fffef3','#976c59',.27);
    // 火の粉を散らしたような頬の紋と額の菱形。
    paint('M2.5 2Q6 1.75 9 2.9L3.8 3.5L-.1 2.4L-4 1L1 1Z','#d04c34');
    paint('M2 4L7 4.3L4.6 5.6Z','#eb8037');
    dot(1,.1,.68,'#e99f31');
    dot(5,.7,.45,'#ffc04d');
    paint('M14.3-12L16-12.6L18.3-9L18-7.2L14.3-10Z','#ffbe37',bronze,.48);
    line('M15-11.5L17.3-9.3',lit,.6);
    // 眼の瞬きと、突進したときだけ傾く眉。
    const blink = Math.min(1, abs(((t+1.3)%4.77)-2.4)*10);
    c.save();
    c.translate(12,-3.12);
    c.rotate(-.08 + rush*.3);
    c.scale(1,(.05 + .95*blink)*(1 - rush*.18));
    paint('M-4-.5Q-4-5 .6-5.1Q5-5 4.8-.3Q4.5 4 .4 4.15Q-3.8 4.3-4-.5', '#fff8da', '#774838', .58);
    dot(.68,-.67,3.77,grad(0,-4.8,0,3.4,'#141d39','#10355a','#07a8a9','#99fff0'),4.35);
    if (detail) {
      line('M-1.5 1.2L-2.1 1.7M-1.1 1.8L-1.5 2.4M3.2 1.4L3.6 1.7M2.7 1.9L3 2.35','#9bf4e1',.24);
      dot(.7,-2.8,2.86,'#19214a',1.2);
    }
    dot(1.1,-.86,2.27,'#11182d',3.36);
    paint('M-7-4.6Q-4-4.1-2-5.25Q2-7 4.4-3.4L5-.2Q3.7-4.7.1-4.4Q-3.9-4.2-3.65.5L-4.95-2.1L-6-2.8L-4.4-2.8Z','#172137');
    line('M-.65 2.62Q1.2 3.4 2.6 1.95','#d0ffdf',.46);
    dot(-.73,-2.32,1.33,'#fffef4');
    dot(2.35,.45,.64,'#ffefb8');
    if (detail) {
      dot(.95,-3.1,.39,'#ccffff');
      dot(-2.05,.15,.31,'#82edfd');
    }
    c.restore();
    c.save();
    c.translate(9,-8.7);
    c.rotate(.32*rush);
    paint('M-7-2Q-4 0-1-1.6Q2-3 5-.8Q3.4-1.6.5-.1Q-4 2.7-7-2',grad(-3,-2,0,1,'#ffc664','#c77430'));
    c.restore();
    horn(false);
    // 手前の耳とこめかみの毛束。
    c.save();
    c.translate(.7,-6.2);
    c.rotate(.09*sin(t*3.4)-.16*rush);
    paint('M0-1Q-3-6-10-5Q-16-5-20-8Q-17-.6-12 .7L-14 1.7Q-8 4-2 2',fur,ink,.68);
    paint('M-2.6-.2Q-7-4-12-3.4L-16-5Q-10 2-2.6 1',grad(-13,-4,-5,1,'#ffe2a7','#de8169','#9e5257'));
    line('M-11-2Q-6-1.2-4.9.1','#ffd885',.6);
    paint('M-1-1Q-3 1-7 1Q-4 3-1 3L-4 4Q-.7 5 2 2',fur,shade,.45);
    c.restore();
    line('M4-12.3Q9-16 14-12.4M20-5Q23-2 27-2.6',lit,.84);
    // 二本の細い金色のひげ。先端に向かって空気の流れに乗る。
    for (let i=0; i<2; i++) {
      const p = new Path2D();
      const h = drift * sin(t*4 + i*2);
      p.moveTo(24-1.6*i,1+.6*i);
      p.bezierCurveTo(16,3-i,15,12-i*3,7,13-i*3);
      p.bezierCurveTo(-1,14-i*3,-4-i*6,17+2*h,-13-i*8,16-i*4+2*h);
      p.bezierCurveTo(-19-i*8,15.33-i*6.67+2*h,-25-i*8,16-i*4+2*h,-31-i*8,19-i*6-3*h);
      line(p,'#6b3a2d99',1.03-.18*i);
      line(p,i ? '#ffcd53' : '#fff4a2',.65-.19*i);
      dot(-31-i*8,19-i*6-3*h,.74-.18*i,lit);
    }
    if (rush > 0) {
      c.globalAlpha *= rush;
      glow(22,-1,13,'#ffe681a3');
      glint(19,-6,2.6);
    }
    c.restore();
  }
  window.LanternDragon = { draw };
})();
