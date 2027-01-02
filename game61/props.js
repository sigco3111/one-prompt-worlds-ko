// 空綴りの魔法学校 － 道具の挿絵。座標の原点は床との接点。
(() => {
  'use strict';
  let serial = 0;
  const ink = '#352c40', bronze = '#7b4336', cream = '#fff2bd', teal = '#153951';
  const many = (n, make) => Array.from({length:n}, (_, i) => make(i)).join('');
  const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
  const at = (x,y,body,k=1,r=0) => group(`translate(${x} ${y}) rotate(${r}) scale(${k})`,body);
  const pair = body => body + group('scale(-1 1)',body);
  const radial = (n,body) => many(n,i => group(`rotate(${360*i/n})`,body));
  const paint = (fill='none', stroke, w=3, op=1) =>
    ` fill="${fill}"` + (stroke ? ` stroke="${stroke}" stroke-width="${w}"` : '') + (op===1?'':` opacity="${op}"`);
  const p = (d,...colors) => `<path d="${d}"${paint(...colors)}/>`;
  const line = (d,c=ink,w=3,op=1) => p(d,'none',c,w,op);
  const e = (x,y,rx,ry,...colors) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${paint(...colors)}/>`;
  const dot = (x,y,r,...colors) => e(x,y,r,r,...colors);
  const star = (x,y,r,color=cream) => at(x,y,p('M0 -12Q1 -2 9 0Q1 2 0 12Q-1 2 -9 0Q-1 -2 0 -12',color),r/12);
  const anim = (type, values, dur, start=0) => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? '' :
    `<animateTransform attributeName="transform" type="${type}" values="${values}" calcMode="linear" dur="${dur}s" begin="${start}s" repeatCount="indefinite"/>`;
  const sway = (body,r=4,dur=3) => `<g>${anim('rotate',`0;${r};0;${-r};0`,dur)}${body}</g>`;
  const rise = (body,h=6,dur=3) => `<g>${anim('translate',`0 0;0 ${-h*.85};0 ${-h};0 ${-h*.85};0 0;0 ${h*.85};0 ${h};0 ${h*.85};0 0`,dur)}${body}</g>`;
  const spin = (body,dur) => `<g>${anim('rotate','0;360',dur)}${body}</g>`;

  window.Prop = (id,s={}) => {
    const {l=0, w=0, a=0, done=false} = s;
    const defs = [], prefix = 'pr'+(++serial)+'-';
    function gradient(colors, mode='x') {
      const name = prefix + defs.length;
      const kind = mode==='r'||mode==='o'?'radialGradient':'linearGradient';
      const axis = {x:'',y:'x2="0" y2="1"',d:'x2=".35" y2="1"',r:'cx=".32" cy=".21" r=".84"',o:'cx=".5" cy=".5" r=".5"'}[mode];
      defs.push(`<${kind} id="${name}" ${axis}>`+
        colors.split(' ').map((hex,i,list) => `<stop offset="${i/(list.length-1)}" stop-color="#${hex}"/>`).join('')+
        `</${kind}>`);
      return `url(#${name})`;
    }
    const gold = gradient('b76a34 feda72 fff5c5 f4b845 c57532 fbd779');
    const gilt = gradient('fff7bc ffe081 e9a749 a75636 753f3a','d');
    const lacquer = gradient('3a9b90 246c7a 173952 10253f','d');
    const ruby = gradient('fff3b0 ff7850 d4383e 821c3d 53213a','r');
    const glass = gradient('fffde6 63f6eb 0da4b9 136193 193357','r');
    const paper = gradient('ffffff fff5d1 ffe6a5 cca369','d');
    const aura = gradient('fffcefef fef3ab99 ffdc663d ffe29900','o');
    const shadow = (width=86,opacity=.25) => s.shadow===false?'':e(2,-7,width,12,'#1c2042',null,0,opacity)+e(0,-9,width*.72,8,'#231936',null,0,opacity*.64);
    const bolt = (x,y,r=5) => dot(x,y,r,gilt,bronze,1.5)+dot(x-r*.27,y-r*.37,r*.25,'white');
    const gem = (x,y,r,c=glass) => at(x,y,
      p('M0 -15L12 0L0 15L-12 0Z',gold,bronze,1.5)+p('M0 -11L8 0L0 11L-8 0Z',c,ink,1.5)+
      p('M0 -9L0 -1L-7 0Z','#fff',null,0,.65)+p('M0 9V1L7 0Z',cream,null,0,.42),r/15);
    // 手掛かりを小物に刻む。鏡と楽譜は同じ印で同じ現象を表す。
    const wind = (c='#98ffea')=>line('M-14 -3H6A5 5 0 1 0 1 -8M-10 4H4A5 5 0 1 1 -1 9',c,4);
    const mist = (c='#c0f7ff')=>line('M-12 -6H16M-17 1H12M-8 8H16',c,4.5);
    const bow = ()=>['#ff6055','#ffdc48','#4cd6a7','#7e95ff'].map((c,i)=>{
      const r=19-i*4;
      return line(`M${-r} 9A${r} ${r} 0 0 1 ${r} 9`,c,4.3);
    }).join('');
    const bead = (x,y,k=1)=>at(x,y,p('M0 0Q-12 -2 0 -18Q12 -2 0 0Z',glass,'#1d6385',1.5)+dot(-1,-7,2,'white'),k);
    const fish = ()=>
      p('M-16 -2Q-30 -17 -41 -15L-34 -1L-40 15Q-25 14 -14 4Z',gilt,bronze,3)+
      p('M-13 -9Q-20 -24 -2 -19L9 -9Z',gold,bronze,2.5)+
      p('M-22 1Q-9 -23 14 -15Q25 -12 28 1Q17 20 -5 14Q-15 11 -22 1Z',gold,bronze,3)+
      p('M-3 4Q-18 2 -18 14Q-6 16 -3 4Z',gold,bronze,2)+
      dot(12,-4,5.5,ink,cream,2)+dot(10,-6,1.8,'white')+
      line('M5 -11Q-4 -3 4 10',bronze,2)+e(27,1,4,6,bronze,gold,3);
    const foot = (x,y,k=1) => at(x,y,
      p('M-54 -8Q-54 -14 -39 -17L-23 -23L-13 -37H13L23 -23L39 -17Q54 -14 54 -8V-3Q0 10 -54 -3Z',lacquer,ink,4)+
      p('M-52 -10Q0 1 52 -10V-5Q0 7 -52 -5Z',gold,bronze,1.5)+
      line('M-40 -16Q0 -8 40 -16',cream,2)+
      p('M-22 -24Q0 -19 22 -24L17 -31Q0 -28 -17 -31Z',gold,bronze,1.5)+gem(0,-15,9),k);
    const draw = {
      lamp() {
        const lens = gradient(l===2?'ffffff fffbaf ffc235 ff7232':l?'fffff7 ffdb63 f59534 c65026':'8bdecf 4e8d9e 25547b 162d4a','o');
        const fin = p('M10 -48Q47 -46 56 -74C61 -92 46 -100 41 -90Q36 -77 50 -82Q38 -64 12 -72Z',lacquer,ink,3)+
          line('M18 -57Q43 -54 52 -73',gold,3)+gem(44,-52,9,ruby);
        return shadow(61)+
          p('M-16 -35L-8 -86H8L16 -35Z',lacquer,ink,4)+line('M-5 -35V-86',gold,4)+pair(fin)+foot(0,-8,.97)+
          p('M-54 -192H54L39 -105Q26 -89 0 -86Q-26 -89 -39 -105Z',lens,ink,5)+
          p('M-49 -181L-22 -187L-33 -112Z','#fff',null,0,.3)+
          pair(p('M-53 -191L-26 -184L-20 -102L-40 -106Z',teal,null,0,.28)+line('M-27 -188L-20 -100M-53 -190L-39 -105',ink,6)+
            line('M-28 -183L-22 -105M-54 -185L-41 -108',gold,2)+line('M-25 -159Q-43 -173 -50 -147','#ffd680',2))+
          p('M-42 -109Q0 -99 42 -109L38 -97L17 -85H-17L-38 -97Z',lacquer,ink,4)+
          line('M-41 -104Q0 -95 41 -104M-17 -84Q0 -79 17 -84',gold,5)+
          p('M-62 -193Q-14 -210 -10 -232H10Q14 -210 62 -193L58 -182Q0 -172 -58 -182Z',lacquer,ink,4)+
          pair(line('M-6 -225Q-12 -205 -30 -193M-16 -181L-33 -190',gold,2)+bolt(-48,-189,4))+
          line('M-60 -193Q0 -180 60 -193',gold,4)+line('M-56 -182Q0 -172 56 -182',gilt,4)+
          bolt(0,-235,10)+gem(0,-250,12,ruby)+gem(0,-184,15,ruby)+
          (l?dot(0,-145,l===2?129:76,aura)+rise(star(0,-145,l===2?38:27,'white'),3,2.3)+
            (l===2?pair(star(67,-157,12)+star(63,-112,5)+star(48,-208,8)):''):
            star(0,-145,22,'#89afb2')+star(0,-145,13,teal));
      },
      letter() {
        const wing = p('M60 23C57 -24 75 -25 82 -50Q102 -46 126 -82Q133 -53 110 -38Q121 -43 125 -48Q125 -25 103 -15L117 -19Q108 7 87 8Q87 17 60 23Z',paper,ink,3.8)+
          p('M65 13Q94 5 110 -13Q101 -8 92 -10Q115 -20 121 -38Q112 -31 99 -30Q114 -42 125 -67C104 -42 73 -46 65 13','#83bbd6',null,0,.55)+
          line('M67 12Q74 -16 98 -30M79 -10Q99 -11 108 -22M92 -29L95 -42M69 1L84 -1','#92765c',2)+
          star(91,-31,6,'white');
        const wings = pair(at(60,15, (a?sway(at(-60,-15,wing),a===2?25:15,a===2?.7:1.3):at(-60,-15,wing)),a?.82:.68,a?-15:24));
        const seal = p('M-11 -4L-17 27L-7 21L-2 29L3 0L8 29L13 19L24 24L13 -3','#b12842','#7f2838',2)+
          p('M-17 -3Q-20 -14 -7 -16Q3 -24 12 -15Q22 -13 18 0Q21 13 8 16Q-3 22 -12 15Q-24 9 -17 -3Z',ruby,'#821f38',3)+
          dot(0,0,13,'#b6233e','#ff9164',2.4)+star(0,0,10,cream);
        return shadow(a?70:93,a?.13:.25)+at(0,-(a===2?155:a?127:94),rise(at(0,0,
          wings+
          (done?p('M-77 -50L-12 -98Q0 -106 12 -98L77 -50Z',paper,bronze,3)+
            p('M-68 -46L0 -94L68 -46V30H-68Z','#af644b')+
            at(-1,-35,p('M-55 -46H55V42H-55Z',paper,bronze,3)+
            line('M-37 -24H16M-37 -16H29M-37 -8H22','#946459',3)+star(36,-23,12,'#e49227'),1,5):'')+
          p('M-75 -50L-80 48Q-80 53 -72 53H73Q78 53 78 47L75 -50L0 6Z',paper,ink,4)+
          line('M-72 39L-15 -2Q0 -12 15 -2L71 39','#9c6046',3)+
          p('M-76 45L-14 0Q0 -9 14 0L76 45Z',paper)+line('M-69 40H68','#c78b42',2)+
          (done?'':p('M-76 -49H76L72 -30L8 16Q0 23 -9 16L-73 -31Z','#87483c',null,0,.31)+
            p('M-76 -50H76L72 -39L8 7Q0 14 -8 7L-72 -39Z',paper,ink,3)+
            line('M-62 -43L0 -1L62 -43','#c78b42',2))+
          pair(star(60,30,6,'#c1802d')+line('M63 37H70V29','#c1802d',2))+
          at(0,done?6:3,seal,1,done?13:0),1,-6),a?9:4,a?2.2:3.8));
      },
      flower() {
        const full = (l && w) || done;
        const leaf = gradient('e0ee72 74c85a 228765 164c56','d');
        const petal = gradient('fffadb ffa897 ef4961 a51955','d');
        const sprout = p('M0 0Q-3 -43 48 -41Q42 -2 0 0Z',leaf,'#194943',3)+line('M1 -1L33 -30M12 -12L17 -26M15 -14L27 -15','#eee980',2);
        const colors=['#ff8260','#ffb051','#ffed73','#a8ec72','#51dba5','#66e6fc','#a7acff','#de97f8','#ffa3bf'];
        const corolla = many(9,i=>group(`rotate(${i*40})`,
          p('M0 7C-27 -6 -32 -47 -11 -55Q-4 -56 0 -51C28 -71 35 -13 0 7Z',colors[i],'#89395d',2.8)+
          line('M-14 -41Q-18 -27 -7 -18','#fff7da',3)))+
          at(0,0,radial(9,p('M0 4Q-28 -24 0 -41Q28 -24 0 4Z',petal,'#cc3d48',2)+line('M0 -13L0 -29','#ffddb4',2)),.84,20)+
          dot(0,0,19,gilt,bronze,2.5)+radial(11,dot(0,-13,2.2,cream))+gem(0,0,12);
        const plant = p('M-5 7Q6 -25 -9 -46Q-22 -65 -2 -111L6 -105Q-11 -68 0 -50Q17 -29 6 7Z',leaf,'#194943',3)+
          at(2,-20,sprout,1.24,6)+at(-4,-42,group('scale(-1 1)',sprout),.98,-24)+
          (full?at(-1,-102,corolla,1,-9):at(-3,-95,p('M0 12Q-44 -9 -9 -45Q5 -43 10 -35Q38 -21 0 12',petal,'#8c3058',3)+
            line('M-3 6Q-7 -27 9 -35','#fcdfb0',3)+pair(p('M0 10Q15 8 23 -19Q5 -15 0 10Z',leaf,'#20543a',2))));
        return shadow(76)+
          p('M-59 -85H59L45 -19Q44 -7 0 -7Q-44 -7 -45 -19Z',gradient('994330 eb7444 ffbe74 f48849 b33b37 6f2a3b'),ink,4)+
          p('M-57 -72Q0 -60 57 -72L51 -36Q0 -21 -51 -36Z',lacquer,ink,2.5)+
          pair(line('M12 -51Q26 -33 36 -52Q42 -61 48 -51M15 -48Q25 -59 32 -53',gold,2.6)+bolt(37,-49,3.5))+
          line('M-48 -32Q0 -17 48 -32',gold,4)+gem(0,-47,17,ruby)+
          p('M-67 -89Q0 -106 67 -89L63 -73Q0 -60 -63 -73Z',gold,ink,3.5)+e(0,-89,65,10,'#623d33','#ffe996',3)+
          at(0,-88,sway(full||l||w?at(0,0,plant,full?1:.83):at(0,0,sprout,.9,8)+at(-1,-1,group('scale(-1 1)',sprout),.67,14),a?7*a:2.5,3.2))+
          (full?star(-64,-202,11)+star(47,-236,8)+star(61,-161,6):'');
      },
      box() {
        const wood = gradient('f39252 b94f3c 802e39 411e35','d');
        const lock = slot=>{
          const on=a>=slot;
          const blade=radial(4,p('M-1 0L-7 -14L4 -19L5 -6Z',on?'#afebd4':paper,bronze,1.8));
          return at(slot===1?-42:42,-76,
            dot(0,0,22,lacquer,ink,2)+dot(0,0,20,'none',gold,2)+
            (on?spin(blade,1.9):group('rotate(22)',blade))+bolt(0,0,5));
        };
        const pennant=p('M-31 25L-31 -36Q-8 -47 37 -31L22 -18L40 -3Q10 -14 -25 -4Z',lacquer,cream,3)+
          line('M-31 27V-38',gold,5)+bolt(-31,-38,5)+star(-2,-23,13);
        const cover = p('M-104 2V-17Q-104 -65 -54 -65H54Q104 -65 104 -17V2Z',wood,ink,5)+
          line('M-95 -30H95M-87 -48H87','#87323a',3)+
          pair(p('M53 -65H70Q94 -45 90 0H66Q70 -54 53 -65Z',gold,ink,3)+bolt(78,-13)+bolt(74,-46))+
          gem(0,-33,24)+line('M-22 -34H-50M22 -34H50',gold,3);
        return shadow(121)+
          pair(p('M58 -34L62 -8H96L99 -34Z',gold,ink,4))+
          (done?at(0,-138,cover,1)+p('M-101 -107V-145Q-91 -195 -53 -195H53Q91 -195 101 -145V-107Z',gold,ink,4)+
            p('M-91 -110L-87 -151Q-84 -184 -46 -184H46Q84 -184 87 -151L91 -110Z',lacquer,ink,3)+
            dot(0,-133,101,aura)+many(15,i=>at(76*Math.sin(i*1.4),-111-i%5*7,e(0,0,12,7,gilt,bronze,1.5),1,i*23))+
            gem(-60,-133,19,ruby)+gem(48,-129,20)+rise(at(0,-159,pennant,1,-9),6)+
            star(-38,-182,12)+star(66,-170,9)+star(-82,-138,7):
            at(0,-110,cover))+
          p('M-102 -110H102L98 -25Q0 -15 -98 -25Z',wood,ink,5)+
          line('M-98 -72H98M-97 -43H97','#5d2533',3)+
          pair(p('M67 -110H90L87 -29H65Z',gold,ink,3)+bolt(77,-77)+bolt(76,-44))+
          lock(1)+lock(2)+
          p('M-106 -115H106V-100H-106ZM-101 -34H101V-20Q0 -8 -101 -20Z',gold,ink,3.5)+
          p('M-20 -114L0 -121L20 -114V-87L0 -67L-20 -87Z',gilt,ink,3)+
          (done?gem(0,-96,18):dot(0,-100,8,ink)+p('M-2 -100L-6 -82H6L2 -100',ink));
      },
      globe() {
        const sky = gradient(l?'3ecace 2374bf 45369b 1c1754':'47969d 225078 18284d 171830','r');
        const stars=[[5,-7,13],[-35,37,10],[40,-27,12],[-19,-57,8],[51,15,8],[-57,-14,10],[18,46,15],[16,-37,7],[-29,-16,8],[-9,17,7],[46,-8,4],[-29,18,6],[0,-51,6],[61,2,7],[-15,50,10],[16,12,6],[-39,-34,6],[34,28,9]];
        const sphere = dot(0,0,75,sky,ink,4)+
          group('rotate(21)', e(0,0,37,74,'none','#74c2b6',1.5,.6)+e(0,0,62,73,'none','#afc8ad',1,.4)+
            line('M-73 -4Q0 35 73 -4M-62 -42Q0 -12 62 -42M-62 40Q0 64 62 40M0 -74V74','#93d0bd',1.4,.66))+
          p('M-68 -19Q-55 -68 -10 -69Q-41 -60 -68 -19Z','#b9faff',null,0,.61)+
          many(43,i=>dot(68*Math.sin(i*4)*Math.cos(i),64*Math.cos(i*4),i%3*.5+.5,cream))+
          (l&&!w?line('M-57 -14L-19 -57L40 -27L5 -7L51 15L18 46L-35 37Z',cream,2.5,.88):'')+
          stars.slice(0,l===2?18:l?7:2).map(([x,y,r])=>(l?dot(x,y,r*2,aura):'')+star(x,y,r,l?'white':cream)).join('')+
          line('M-74 2A74 74 0 0 0 65 35','#a888aa',2.4,.6)+
          (w?dot(0,0,74,'#bae3ea',null,0,.46)+many(w*8,i=>bead(51*Math.sin(i*2.8),39*Math.cos(i*4.3)+4,i%3*.23+.85)):'');
        const axis = group('rotate(-18)',
          line('M-82 -13C-140 44 128 45 82 -13',ink,11)+
          line('M-82 -13C-140 44 128 45 82 -13',gold,7)+
          bolt(-90,1,7)+dot(91,-6,11,ruby,cream,2));
        return shadow(80)+foot(0,-8,1.22)+
          pair(p('M-10 -36Q-96 -44 -105 -137L-95 -137Q-86 -65 -6 -65Z',lacquer,ink,4)+
            line('M-16 -50Q-98 -70 -100 -135',gold,4)+gem(-99,-143,16,ruby)+bolt(-68,-77))+
          gem(0,-60,17,ruby)+
          rise(at(0,-148,group('rotate(24)',line('M0 -86V86',ink,9)+line('M0 -86V86',gold,4)+
            gem(0,-90,13)+bolt(0,84,7))+sphere+axis),6,4);
      },
      jar() {
        const ice=gradient('d3fffabe a6e4eca0 ffffffd0 6296cda8 4675a8af','d');
        const water=gradient('84f5f7 2dc1e9 327fd3 2a4998','d');
        const rim='M-70 -198Q-55 -177 -30 -171C-10 -131 -68 -132 -68 -89C-68 -51 -41 -35 0 -35C46 -35 65 -54 65 -90C65 -133 25 -133 32 -181Q41 -189 41 -197Q-10 -218 -70 -198Z';
        const f=w===1?-83:-129;
        return shadow(70)+foot(0,-8,1.04)+
          p('M24 -170C129 -221 132 -116 59 -87L54 -105C103 -129 108 -192 24 -150Z',gold,ink,4)+
          line('M47 -175C102 -194 124 -133 64 -102',cream,2.5)+
          p(rim,ice,teal,4)+
          (w?p((w===1?'M-62 -83Q-3 -95 59 -83':'M-37 -129Q0 -146 40 -129Q63 -111 59 -83')+
            'C55 -49 33 -42 0 -42Q-58 -41 -62 -83Z',water)+
            e(0,f,w===1?60:39,8,'#9df5ff','#ecffff',2)+
            many(w*5,i=>dot(37*Math.sin(i*4.8),f+12+i*4,2+i%4,'#cfffffa0','#edffff',1))+
            rise(star(-16,f+21,7,'white')+(w===2?star(26,f+41,10,'white'):''),4):'')+
          p('M-68 -198Q-12 -218 41 -197Q17 -174 -68 -198Z',lacquer,ink,3)+
          line('M-68 -198Q17 -174 41 -197',cream,4)+
          p('M-31 -173Q0 -165 33 -173V-157Q0 -149 -26 -157Z',gold,bronze,2.5)+
          p('M-54 -57Q0 -35 53 -57Q33 -25 0 -33Q-34 -25 -54 -57Z',gold,ink,3)+
          line('M-39 -119Q-59 -103 -54 -84M-49 -73L-47 -70M46 -119Q54 -111 56 -101M-18 -179L-15 -146','white',5,.85)+
          line('M21 -129H39M36 -83H54',teal,5)+line('M21 -130H39M36 -84H54',cream,2.5)+
          line('M0 -155Q11 -139 36 -139M0 -155Q-10 -139 -31 -139',gilt,2.6)+
          gem(0,-159,17)+gem(0,-46,12,ruby)+bolt(33,-161,6)+
          p('M-2 -198Q-23 -212 -2 -239Q18 -212 -2 -198Z',glass,teal,3)+star(-5,-219,6,'white');
      },
      wheel() {
        const blade = p('M-4 -27L-12 -102L18 -120Q37 -86 19 -49L4 -27Z',paper,ink,3.6)+
          p('M-11 -98L18 -116Q25 -102 25 -91L-9 -78Z','#ed6544')+
          p('M-7 -69L25 -81L22 -68L-6 -57Z',lacquer)+
          line('M0 -14L-12 -112',ink,9)+line('M0 -15L-12 -112',gold,4)+
          bolt(-12,-110,5)+star(8,-95,9,'white')+line('M4 -43L14 -51',bronze,2.5);
        return shadow(79)+
          p('M-51 -20L-24 -129H24L51 -20Z',lacquer,ink,4)+
          pair(line('M22 -92L39 -20',gold,5)+bolt(31,-49))+
          foot(0,-9,1.21)+
          at(0,-136,dot(0,0,53,teal,ink,4)+dot(0,0,47,'none',gold,4)+
            (a===2?spin(radial(5,blade),1.9):a?sway(radial(5,blade),13,4.6):group('rotate(-31)',radial(5,blade)))+
            dot(0,0,37,gilt,ink,4)+dot(0,0,29,lacquer,bronze,2)+
            radial(10,bolt(0,-33,2.7))+at(0,-12,wind(a?'#9affee':'#9e9e97'),.87)+
            at(0,12,wind(a===2?'#9affee':'#9e9e97'),.87));
      },
      bell() {
        const shell=gradient('99502c e8a238 fff485 ffe3a1 e9a133 b15c29 873134 ffbd4b');
        const chime = p('M-15 21C-26 -11 26 -11 15 21L7 20C13 1 -13 1 -7 20Z',gold,ink,3)+
          p('M-74 128C-34 98 -65 22 -13 18H13C65 22 34 98 74 128Z',shell,ink,4)+
          line('M-40 44Q0 25 40 44M-51 98Q0 79 51 98',bronze,3)+
          line('M-42 51Q0 32 42 51M-51 103Q0 84 51 103',cream,3)+
          pair(p('M-15 66Q-27 56 -39 62Q-33 72 -20 72Q-35 76 -31 83Q-14 77 -15 66Z',lacquer,bronze,1.5))+
          gem(0,65,21,ruby)+
          p('M-72 120Q0 93 72 120L78 132Q0 159 -78 132Z',shell,ink,4)+
          e(0,133,77,15,'#452139',ink,4)+e(0,133,71,10,'#452139',gilt,3)+
          at(0,126,sway(line('M0 0V19',gold,8)+dot(0,21,14,gilt,ink,3),a*23,a===2?.56:.88))+
          (w?pair(bead(37,155,1.1))+(w===2?bead(0,177):''):'');
        return shadow(116)+
          pair(p('M85 -193L81 -23L95 -12L107 -23L104 -193Z',lacquer,ink,4)+
            line('M90 -192L89 -48',gold,3)+
            at(94,-7,foot(0,0,.56))+
            p('M81 -135Q67 -182 25 -185L25 -202L88 -191Z',gold,ink,3)+
            line('M85 -171Q50 -174 65 -155',bronze,3)+
            gem(94,-159,13,ruby)+gem(94,-207,19))+
          at(0,-201,sway(group('scale(.8 1)',chime),a===2?9:a===1?5:1,a?1.4/a:4.6))+
          p('M-119 -189Q-29 -212 0 -242Q29 -212 119 -189L113 -178Q30 -192 0 -210Q-30 -192 -113 -178Z',lacquer,ink,4)+
          pair(line('M0 -233Q35 -202 112 -188',gold,4)+bolt(97,-190))+
          gem(0,-226,24,ruby)+bolt(0,-249,8);
      },
      sail() {
        const stripe=gradient('ffefc8 ff9260 d74e40 b6333d','d');
        const sheet = !a?
          p('M-13 -182Q-26 -107 -9 -73L62 -77Q21 -91 -13 -182Z',paper,ink,3)+
          line('M-4 -142Q0 -86 42 -79M-13 -147Q-15 -95 15 -75','#be916a',3):
          at(-14,0,group(a===1?'scale(.8 1)':'scale(1)',p('M0 -187Q92 -155 113 -81Q77 -99 0 -70Q24 -121 0 -187Z',paper,ink,3.5)+
            p('M13 -146Q43 -142 85 -121L100 -103Q62 -126 14 -122Z',stripe)+
            p('M14 -100Q61 -115 102 -97L108 -88Q74 -105 11 -88Z',lacquer)+
            dot(43,-125,16,gilt,bronze,2)+star(43,-126,14,cream)));
        const boat = line('M-15 -40V-224M-97 -80L-15 -195L99 -79',ink,4)+line('M-15 -40V-220',gold,2.4)+
          p('M-13 -216Q20 -231 49 -212L34 -203L47 -193Q24 -201 -13 -193Z',ruby,ink,2.5)+star(10,-208,9,cream)+bolt(-15,-222,6)+
          p('M-24 -160Q-49 -117 -92 -91Q-64 -90 -24 -77Z',paper,ink,3)+
          line('M-64 -106L-35 -99','#cb483d',6)+sheet+
          p('M-116 -82Q-18 -53 110 -86Q83 -23 30 -21H-58Q-81 -21 -116 -82Z',lacquer,ink,4)+
          p('M-116 -82Q-18 -53 110 -86L105 -74Q-10 -45 -107 -70Z',gold,ink,3)+
          line('M-80 -38Q-10 -25 77 -43',gold,3)+
          many(5,i=>dot(-64+32*i,-44-2*(i-2)**2,6,teal,gold,3))+
          at(96,-76,p('M-16 24Q5 -12 -13 -28Q2 -32 11 -21Q25 -21 26 -7Q12 -14 8 0L-5 17Z',gold,ink,3)+dot(6,-17,3,ink))+
          gem(-96,-71,11,ruby);
        return shadow(105)+at(0,-16,rise(sway(boat,a+1,4),a?6:2,3))+
          p('M-100 -35Q-83 -46 -62 -32Q-31 -56 2 -28Q27 -42 44 -29Q66 -55 104 -33Q84 -39 72 -23Q53 -4 29 -17Q-2 8 -41 -16Q-82 -8 -100 -35Z',paper,'#6296a1',2.5);
      },
      crystal() {
        const mineral = gradient(l===2?'fffef5 7affee 34bbfa 7242de 501c9d':l?'9dfff2 3ac2dc 347ccc 4b27a3 361552':'d7acff 658ed6 685abb 464188 392860','d');
        function point(x,y,h,r,tilt) {
          return at(x,y,group(`scale(${r/36} ${h/190})`,
            p('M-28 0L-36 -139L-5 -190L36 -150L21 -3Z',mineral,ink,4)+
            p('M-36 -139L-6 -124L-3 -186Z','#fff',null,0,.7)+
            p('M-36 -139L-28 0L-5 -12L-6 -124Z','#fff',null,0,.28)+
            p('M-5 -190L-6 -124L20 -146Z',l?cream:'#aeb3dd')+
            p('M-6 -124L-7 -9L16 -39L20 -146Z','#9ffff9',null,0,l?.4:.2)+
            p('M20 -146L16 -39L21 -3L36 -150Z','#39105d',null,0,.44)+
            p('M-29 -68L31 -112L28 -87L-29 -41Z','#ecfdff',null,0,.25)+
            line('M-34 -139L-6 -124L19 -146L35 -150M-6 -124V-22',l?'white':'#c9e9ff',2.4)+
            (l?rise(star(5,-96,13,'white')+star(-13,-72,5,'white'),8):'')),1,tilt);
        }
        return shadow(105)+e(0,-25,105,25,lacquer,ink,4)+
          (l?dot(0,-144,l===2?139:100,aura):'')+
          point(-37,-33,138,33,-26)+point(32,-33,152,32,23)+point(0,-23,223,46,-4)+
          point(-45,-24,90,27,-46)+point(24,-25,113,28,11)+point(38,-20,93,29,52)+point(-9,-14,92,23,-20)+
          p('M-106 -23Q0 1 106 -23L83 -8Q0 6 -83 -8Z',gold,ink,3.5)+
          gem(0,-14,13,ruby)+pair(bolt(59,-14,5))+
          (l?rise(star(-57,-184,11)+star(53,-131,12)+star(-86,-82,6),7):'')+
          (l===2?rise(dot(-4,-159,88,aura)+star(-4,-159,28,'white')+star(43,-208,9)+star(91,-150,14),4):'');
      },
      fan() {
        const stone=gradient('487184 9cb3b6 fff7d4 efd7a7 ac9894 5b5d7b');
        const aqua=gradient('e2ffff 79edff 4198f0 4069b1','d');
        const boot = p('M-15 -25H11V-1C36 -3 34 18 19 18H-15Z',ruby,ink,3)+
          line('M-16 -24H12M-13 15H22',cream,5)+star(-3,-8,7);
        function bowl(y,k) {
          return at(0,y,p('M-109 -2Q-96 30 -36 38H36Q96 30 109 -2Z',stone,ink,4)+
            e(0,0,111,18,gold,ink,4)+e(0,0,103,13,w?aqua:'#354561',bronze,2)+
            pair(line('M-48 20Q-40 30 -19 33M-80 16Q-68 29 -49 31','#7e6672',2.5))+
            gem(0,24,14),k);
        }
        const jet = p('M9 -175C57 -264 93 -189 90 -58C78 -175 59 -238 14 -163Z',aqua,'#3072b4',2)+
          line('M12 -176Q74 -293 88 -74','white',3)+
          many(4,i=>at(93-i*4,-110-i*12,`<g>${anim('translate','0 -11;3 14',.67,-i*.13)}${e(0,0,2,6,'#e3ffff','#459dc7',1)}</g>`));
        const foam = e(0,0,19,6,'#aeffff','#fff',2)+dot(-5,-6,5,'white')+dot(7,-11,3,'#88e9ff','white',1.5);
        return shadow(126)+
          p('M-92 -7V-24H92V-7Q0 5 -92 -7Z',lacquer,ink,3)+bowl(-53,1.08)+
          p('M-38 -55Q-9 -68 -18 -110H18Q9 -68 38 -55Z',stone,ink,3.5)+
          line('M-23 -67Q0 -63 23 -67',gold,5)+bowl(-132,.72)+
          p('M-22 -130L-12 -175H12L22 -130Z',stone,ink,3)+
          (w===2?pair(jet+rise(at(88,-55,foam),3,1.8)+star(71,-188,9,'white')):'')+
          at(-8,-165,fish(),1.16,-44)+
          (w?pair(p('M24 -128Q60 -121 55 -54L41 -52Q46 -111 23 -116Z',aqua,'#2a9bc0',2)+
            line('M27 -124Q53 -114 49 -65','white',3)+rise(at(48,-52,foam),3,1.2))+
            p('M15 -190Q0 -202 19 -209Q29 -233 35 -211Q49 -211 22 -186Z',aqua,'#3681b4',2.5)+
            rise(star(23,-205,10,'white'),4,1.6):'')+
          (w===2?rise(at(21,-232,boot,.86,16),6):'');
      },
      mirror() {
        const silver = gradient(w===2?'909da8 d6ddde 9fb5b5 6f7e9d':w?'a7e3ec dbfff5 9cbbd9 82a3b6':
          l===2?'fff8ce ffffff ffeab8 e4926a b15a71':l?'fff7dc c7f9ff f8e3cd e79694 a96dae':'e0f7fa a4becf 618dbb 6466a3 2a315b','d');
        const edge = p('M-31 -34C-147 -77 -97 -178 -98 -178Q-86 -210 -73 -162L-70 -128Q-94 -66 -21 -51Z',lacquer,ink,3.5)+
          line('M-88 -176Q-108 -89 -51 -56',gold,5)+bolt(-88,-139,11)+
          p('M-41 -222Q-77 -263 -97 -212Q-88 -226 -77 -211Q-89 -201 -78 -189Q-55 -192 -41 -222Z',gold,ink,3)+
          line('M-66 -206Q-62 -223 -76 -225',bronze,3);
        const tablet = (x,top,bottom,lit)=>at(x,-138,
          p('M-26 -25A26 26 0 1 1 26 -25V25A26 26 0 1 1 -26 25Z',lacquer,ink,4)+
          p('M-23 -25A23 23 0 1 1 23 -25V25A23 23 0 1 1 -23 25Z','none',lit?'#fffad3':gold,lit?5:3)+
          line('M-23 -3H23',gold,2)+at(0,-23,top)+at(0,18,bottom)+(lit?star(0,-50,14,'white'):''));
        const sun=radial(8,line('M0 -14V-18',cream,3.5))+dot(0,0,10,gilt,cream,2);
        return shadow(94)+
          pair(edge)+foot(0,-8,1.45)+
          e(0,-142,83,102,gold,ink,4)+e(0,-142,75,94,lacquer,bronze,2.5)+
          e(0,-142,67,87,silver,cream,3)+
          (w?many(w*7,i=>bead(44*Math.sin(4*i),-134+47*Math.cos(i*3.5),.72+(i%3)*.27)):
            p('M-64 -147L-3 -226Q16 -226 27 -217L-61 -111ZM-56 -100L36 -211L43 -202L-51 -90Z','#fff',null,0,.43))+
          (l?dot(0,-143,56+l*19,aura)+rise(star(0,-143,l===2?41:23,'white')+pair(star(29,-163,l*5)),4,2.5):'')+
          pair(at(0,-142,many(6,i=>at(78*Math.cos((i-2)*.46),97*Math.sin((i-2)*.46),dot(0,0,3,cream)))))+
          p('M-32 -231L-46 -251L-12 -241L0 -262L12 -241L46 -251L32 -231Q0 -218 -32 -231Z',gilt,ink,3)+
          gem(0,-238,18,ruby)+gem(0,-48,16)+
          tablet(-95,bow(),mist(),l===1&&w===1)+
          tablet(95,sun,at(0,-9,wind(),.67)+at(0,11,wind(),.67),l===2);
      },
      lyre() {
        const score = p('M-67 -21Q-32 -28 0 -21Q34 -28 67 -21V17Q33 12 0 19Q-31 12 -67 17Z',paper,bronze,3.5)+
          line('M-23 -18V10M23 -18V10',bronze,2)+
          at(-44,-4,bow(),.93)+at(0,-3,mist('#34516c'))+
          p('M30 8Q24 -7 43 -10L60 -16Q59 -8 51 -6L56 -5Q50 1 43 1Q41 7 30 8Z',glass,teal,2);
        const side = p('M-13 -41Q-107 -61 -85 -138C-63 -199 -77 -216 -98 -201Q-111 -221 -90 -228C-45 -249 -21 -207 -47 -160C-81 -90 -12 -72 0 -76L0 -42Z',gold,ink,4)+
          p('M-72 -207Q-40 -206 -67 -148Q-91 -91 -23 -67Q-64 -96 -43 -140Q-36 -159 -31 -187Q-31 -224 -72 -207Z',lacquer,ink,3.2)+
          line('M-67 -208Q-41 -206 -59 -159Q-84 -108 -33 -80',cream,2.5)+
          at(-79,-214,gem(0,0,16),1,-35)+
          at(-68,-130,gem(0,0,13,ruby),1,13)+
          line('M-91 -203Q-78 -197 -91 -188Q-109 -182 -104 -200Q-102 -205 -97 -198',gold,5);
        return shadow(93)+foot(0,-8,1.38)+pair(side)+
          p('M-53 -189Q0 -174 55 -189V-171Q0 -158 -53 -171Z',gold,ink,4)+
          many(7,i=>at((i-3)*12,-174-(i-3)**2*.65,`<g>${a?anim('translate',`0 0;${a} 0;0 0;${-a} 0;0 0`,.42,-i*.1):''}`+
            line('M0 0V110',bronze,4)+line('M0 0V110',cream,2)+'</g>'+bolt(0,0,4)))+
          p('M-75 -79Q0 -60 75 -79Q59 -26 0 -30Q-59 -26 -75 -79Z',lacquer,ink,4)+
          line('M-70 -70Q0 -49 70 -70M-50 -47Q0 -24 50 -47',gold,4)+
          pair(bolt(45,-58,6))+gem(0,-53,22,ruby)+at(0,-86,score)+
          (a?many(a*2,i=>at((i%2?-1:1)*(27+i*14),-207-i%3*8,rise(
            line('M0 0V-21Q6 -16 11 -16',teal,6)+line('M0 0V-21Q6 -16 11 -16',cream,3)+
            e(-4,0,6,4,cream,teal,2),11,1.43+i*.13),1,i*17-12)): '');
      },
      cage() {
        // 手前の扉を開くと、格子越しに奥の止まり木が見える。
        const wire = (d,width=6) => line(d,teal,width+3)+line(d,gold,width);
        const bars = many(3,i=>{
          const x=49+i*16;
          return wire(`M8 -213 Q${x} -185 ${x} -140V-46`,4.5);
        });
        const door = wire('M-44 -48V-97A44 44 0 0 1 44 -97V-48Z',7)+
          many(3,i=>wire(`M${i*22-22} ${i===1?-140:-134}V-51`,4))+
          wire('M-44 -72H44',4)+gem(0,-96,18,ruby)+bolt(39,-74,6)+
          p('M-8 -102V-108A8 8 0 0 1 8 -108V-102',gold,bronze,2)+
          p('M-12 -102H12V-86L0 -81L-12 -86Z',gold,ink,2.5)+
          dot(0,-96,3.8,ink)+line('M0 -95V-90',ink,3.5);
        return shadow(107)+pair(foot(57,-7,.46))+
          e(0,-49,90,19,lacquer,ink,4)+
          many(5,i=>line(`M${(i-2)*30} -156V-59`,'#735343',3,.62))+
          line('M-81 -143Q0 -163 81 -143','#674f45',5,.78)+
          line('M-31 -164V-85H31V-164',bronze,4)+
          line('M-35 -85H35',gold,7)+
          (!done?at(0,-114,rise(dot(0,0,62,aura)+fish(),4,2),1.28,-8):'')+
          pair(bars+wire('M24 -184V-147',5)+wire('M0 -209L23 -178L54 -189',4))+
          wire('M0 -199V-145')+
          p('M-85 -150Q0 -140 85 -150L87 -138Q0 -128 -87 -138Z',gold,ink,3.5)+
          p('M-90 -48Q0 -29 90 -48L86 -21Q0 -7 -86 -21Z',lacquer,ink,3.5)+
          line('M-87 -43Q0 -25 87 -43M-83 -26Q0 -13 83 -26',gold,4)+
          gem(0,-30,11)+pair(bolt(49,-32,4))+
          (done?at(-72,0,group('scale(-.63 1)',door)):door)+
          pair(p('M-88 -156Q-63 -178 -57 -206Q-31 -191 0 -221V-195Z',lacquer,ink,3)+
            line('M-64 -175L-48 -192L0 -204',gold,3)+bolt(-69,-143))+
          dot(0,-237,15,'none',ink,10)+dot(0,-237,15,'none',gold,5)+
          p('M-60 -184Q-22 -204 -16 -220H16Q22 -204 60 -184Q0 -170 -60 -184Z',lacquer,ink,4)+
          line('M-52 -183Q0 -172 52 -183M-14 -217H14',gold,4)+gem(0,-196,20,ruby)+gem(0,-139,13);
      },
      tree() {
        const leaf=gradient('e5ef60 98cf52 3c9a55 125951','r');
        const bush=gradient('dfea51 7dc641 308f4e 175958','d');
        const bark=gradient('9b5334 e9994a 99553b 673b3b 422635');
        const tuft = p('M-43 23Q-66 12 -55 -10Q-62 -33 -33 -39Q-24 -62 3 -45Q24 -55 35 -34Q60 -31 52 -4Q68 14 44 24Q40 44 12 39Q-2 55 -17 38Q-39 48 -43 23Z',bush,'#234543',3)+
          p('M-38 -18Q-39 -35 -19 -31Q-20 -47 7 -36Q-5 -30 -5 -20Q-22 -28 -38 -18','#fff6a0',null,0,.44)+
          p('M27 2Q46 2 44 16Q30 14 27 2M20 13Q35 19 25 28Q14 24 20 13','#c1ec64',null,0,.65);
        const fruit = done?
          p('M0 -11C-13 -25 -29 -7 -16 13Q-8 22 0 17Q10 22 17 11C28 -8 12 -25 0 -11Z',ruby,'#652638',2.7)+
          line('M0 -10L-3 -19',bronze,3)+p('M-2 -15Q3 -28 16 -22Q10 -11 -2 -15Z',leaf,'#194f3a',1.6)+
          e(-8,-5,3,5,'#ffeed0'):
          radial(5,e(0,-7,5,8,paper,'#fbb585',1.5))+dot(0,0,5,gilt,bronze,1);
        const nest = p('M-33 2Q-31 26 2 25Q31 24 34 0Z',gilt,ink,3)+
          e(0,0,33,10,'#794338',bronze,3)+line('M-38 4L24 18M-24 20L37 3M-25 -3L-42 -12M-30 9L15 19M26 -2L41 -14',bronze,4)+
          p('M-3 3Q-24 -2 -11 -17Q-8 -19 -4 -16Q4 -21 9 -15Q-1 -12 7 -6Q2 -5 7 1Z',ruby,ink,2)+
          line('M-4 -16L-5 -23',bronze,3)+line('M-29 5Q0 17 32 4M19 12L34 10',cream,2.4);
        const crown = at(-64,-128,tuft,.83,8)+at(40,-136,tuft,1.14,-9)+at(63,-181,tuft,.88,14)+
          at(-54,-193,tuft,1,-23)+at(-4,-213,tuft,1.04,-5)+at(-6,-167,tuft,.88,17)+
          at(-70,-172,fruit,.95,8)+at(49,-133,fruit,.87,-14)+at(-4,-201,fruit,.87,-6)+
          at(-29,-132,fruit,.83,-16)+at(73,-183,fruit,.77,12)+
          (done?star(-89,-193,9,'white')+star(59,-109,7,'white')+star(9,-224,8,'white'):'');
        return shadow(113)+
          p('M-100 -27Q-62 -13 -39 -37Q-30 -65 0 -49Q39 -61 46 -36Q69 -47 84 -26Q114 -23 97 -13Q22 5 -100 -11Z',bush,'#234543',3.5)+
          p('M-64 -19C-30 -43 -21 -31 -25 -78Q-37 -105 -72 -109L-85 -147Q-63 -110 -24 -118L-14 -152L14 -170Q4 -143 14 -100Q48 -112 43 -154L80 -152Q76 -93 19 -78C18 -50 24 -43 54 -23Q35 -17 12 -29Q21 -19 9 -13Q-12 -34 -35 -19Z',bark,ink,3.8)+
          line('M-40 -25Q-9 -43 -16 -77M6 -68Q3 -40 20 -31M-12 -96Q-24 -104 -46 -111','#f4bd63',3,.67)+
          e(-3,-60,7,13,'#75323b','#622932',2)+line('M-6 -61Q-2 -72 1 -58','#b46343',2)+
          at(0,-111,sway(at(0,111,crown),a?2*a:.66,3.8))+at(-75,-107,nest,.95,8)+
          pair(p('M-59 -21Q-80 -17 -89 -39Q-74 -38 -67 -32Q-75 -47 -58 -49Q-51 -42 -59 -21Z',leaf,'#264932',2)+
            at(-73,-28,radial(5,e(0,-5,3,5,cream))+dot(0,0,3,gilt),.86));
      },
      cloud() {
        const foam = gradient(w===2?'c794db 7466a9 493c84 282958':w?'c7edfa 9ae1ed 638dc7 483e92':'ffffff fff7d8 e3f9fc 88c6e0','d');
        const border=w===2?'#302a5c':'#3e7498';
        const curl = p('M-102 20Q-133 -7 -106 -36Q-93 -64 -65 -55C-57 -110 27 -114 48 -73Q85 -79 90 -40C130 -41 134 15 103 25Q83 58 45 44Q22 73 -14 55Q-46 69 -69 40Q-96 43 -102 20Z',foam,border,4)+
          p('M-117 -7C-103 -34 -77 -32 -70 -23Q-95 -53 -53 -58Q-26 -77 -7 -60C0 -47 -7 -32 -26 -39Q-16 -24 6 -32Q26 -39 17 -65C22 -85 53 -73 58 -51Q39 -94 13 -93C-6 -106 -49 -99 -65 -55Q-104 -62 -117 -7',cream,null,0,.38)+
          p('M-105 14Q-71 37 -38 11Q-57 39 -84 31Q-57 53 -30 34C-4 56 35 48 31 23C26 8 7 7 4 20Q-2 3 23 0Q46 0 49 25Q84 40 111 12Q92 48 45 42Q29 69 -12 53Q-41 65 -68 38Q-89 41 -105 14Z',border,null,0,.28)+
          line('M-65 -55C-43 -45 -38 -68 -12 -53Q-4 -43 -20 -41M86 -45C74 -48 57 -37 66 -24Q71 -18 77 -24M-89 -5Q-104 7 -83 16',border,3,.6)+
          e(-84,-42,7,5,'white',null,0,.6)+dot(-47,-64,5,'white',null,0,.7)+
          (w===2?p('M-1 -25L-22 6L-9 5L-16 33L21 -5L4 -3L18 -25Z',gilt,cream,2):
            star(26,-52,11,'white')+star(89,-3,7,'white'));
        const rain = many(3*w,i=>at(33*(i-w*1.5+.5),-60+(i%3)*6,`<g>${anim('translate','0 -14;-8 25',.66,-.23*i)}`+
          p('M0 -9Q-12 5 0 9Q11 8 0 -9Z',glass,teal,1.5)+'</g>'));
        return shadow(105,.13)+rain+at(0,-143,rise(sway(curl,a?3*a:1,3.9),a?11:6,a?2.1:3.6));
      },
      bridge() {
        const sandstone = gradient('fff8cb e8c997 c79065 98605b 65394c','d');
        const tower = p('M-115 -24L-110 -127H-75L-70 -24Z',sandstone,ink,3.5)+
          line('M-110 -104H-75M-110 -87H-75M-111 -70H-74M-112 -52H-73M-88 -103V-87M-96 -87V-70',bronze,1.7,.75)+
          p('M-100 -104Q-100 -117 -92 -119Q-84 -117 -84 -104V-89H-100Z',lacquer,bronze,2)+
          p('M-123 -128Q-99 -144 -93 -183Q-87 -144 -62 -128Z',lacquer,ink,3)+
          line('M-119 -130H-66M-104 -145H-82',gold,3)+
          p('M-96 -180V-215L-52 -204L-96 -190Z',ruby,ink,3)+star(-82,-203,6,'white')+bolt(-95,-215,5)+
          p('M-124 -17L-123 -36Q-113 -40 -107 -33Q-98 -45 -81 -32Q-68 -50 -52 -25L-51 -11Q-71 0 -103 -8Z',lacquer,ink,3)+
          at(-87,-17,p('M-22 0Q-35 -21 -17 -14Q-15 -33 0 -22Q5 -12 17 -17Q31 -22 29 -3Z',gradient('dfed78 70b85d 18795d','d'),'#245355',2));
        const pier = p('M-107 -73H-47L-42 -58L-55 -52L-46 -43Q-54 -43 -59 -18H-108Z',sandstone,ink,3)+
          line('M-102 -51H-64M-86 -54V-35',bronze,2.4)+
          p('M-117 -80H-42V-65H-117Z',gold,ink,3)+gem(-92,-71,14);
        const span = p('M-70 -77H70V-24H52C47 -71 -47 -71 -52 -24H-70Z',sandstone,ink,3)+
          line('M-60 -27C-50 -81 50 -81 60 -27',gold,4)+
          pair(line('M-37 -54L-48 -74M-19 -60L-26 -74',bronze,2.2))+
          p('M-78 -81H78V-70H-78Z',gold,ink,3)+
          p('M-19 -84H19L10 -59H-10Z',lacquer,ink,3)+gem(0,-72,13)+
          pair(line('M-91 -112Q-34 -83 0 -91',ink,5)+line('M-91 -112Q-34 -83 0 -91',gold,3)+
            line('M-42 -94V-81M-16 -91V-81',bronze,4))+
          rise(star(-36,-85,7)+star(31,-107,11)+star(4,-44,7),5);
        return shadow(122)+pair(tower+pier)+
          (done?span:pair(line('M-91 -112Q-38 -91 -40 -66T-30 -37',ink,4.5)+
            line('M-91 -112Q-38 -91 -40 -66T-30 -37',gold,2.4)+bolt(-31,-37,4)));
      },
    };
    const art = draw[id]?.() || '';
    return `<defs>${defs.join('')}</defs><g stroke-linecap="round" stroke-linejoin="round">${art}</g>`;
  };
})();
