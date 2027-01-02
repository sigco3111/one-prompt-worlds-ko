// 空の街の絵巻。絵は 1200 × 600、近景の登場人物を除いた一枚の SVG グループ。
(() => {
  'use strict';
  const many = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
  const r = Math.round;
  const path = (d, fill='none', stroke, w=1, attrs='') =>
    `<path d="${d}" fill="${fill}" ${stroke?`stroke="${stroke}" stroke-width="${w}"`:''} ${attrs}/>`;
  const box = (x,y,width,height,fill,rx=0,attr='') =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" ${attr}/>`;
  const dot = (cx,cy,r,fill,stroke='none',w=1,attr='') =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${attr}/>`;
  const oval = (x,y,a,b,fill,attr='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" ${attr}/>`;
  const g = (content,x=0,y=0,s=1,rot=0,attr='')=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" ${attr}>${content}</g>`;
  const use = (id,x=0,y=0,s=1,rot=0,attr='')=>`<use href="#bg${id}" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" ${attr}/>`;
  const fade = a=>`opacity="${a}"`;
  const spin = (n,draw)=>many(n, i=>g(draw(i),0,0,1,i*360/n));
  const anim = (name,content,delay=0)=>`<g class="bg${name}" style="animation-delay:${delay}s">${content}</g>`;
  const stops = colors=>colors.map((s,i)=>{
    const [color,alpha='1',offset=i/(colors.length-1)]=s.split(' ');
    return `<stop offset="${offset}" stop-color="${color}" stop-opacity="${alpha}"/>`;
  }).join('');
  const linear = (id,colors,x=0,y=1)=>`<linearGradient id="bg${id}" x2="${x}" y2="${y}">${stops(colors)}</linearGradient>`;
  const radial = (id,colors)=>`<radialGradient id="bg${id}">${stops(colors)}</radialGradient>`;
  const url = id=>`url(#bg${id})`;
  const sky = id=>box(-3,-3,1206,606,url(id));
  const ink = '#634950', gold = '#ffce66', light = '#fff7c7', teal = '#277978';
  const cloud = (x,y,s=1,alpha=1)=>use('Cloud',x,y,s,0,fade(alpha));
  const tree = (x,y,s=1,alpha=1)=>use('Tree',x,y,s,0,fade(alpha));
  const dazzle = (x,y,s=1,color=light,delay=0)=>g(anim('Twinkle',path('M0-12Q1-1 8 0Q1 1 0 12Q-1 1-8 0Q-1-1 0-12',color),delay),x,y,s);
  const crest = (x,y,s=1,c=gold)=>g(
    path('M-3 0Q-13 1-28-10Q-24-2-17 0L-24-2Q-20 4-13 5L-19 4Q-16 10-3 9L0 16L3 9Q16 10 19 4L13 5Q20 4 24-2L17 0Q24-2 28-10Q13 1 3 0L0-9Z',c,ink,.8)+
    path('M0-4L5 4L0 11L-5 4Z','#4acdc0',light,1.2),x,y,s);
  const moon = (x,y,s=1,c=gold)=>g(path('M7-17A18 18 0 1 0 17 10A16 16 0 0 1 7-17',c),x,y,s);
  // 共通の筆致と小さなモチーフ。
  const defs = `<defs>
    <style>
    @media (prefers-reduced-motion:no-preference){
      .bgSpin {animation:bgSpin 42s linear infinite}
      .bgFloat {animation:bgFloat 6s ease-in-out infinite alternate}
      .bgDrift {animation:bgDrift 22s ease-in-out infinite alternate}
      .bgBird {animation:bgBird 9s ease-in-out infinite alternate}
      .bgTwinkle {animation:bgTwinkle 3s ease-in-out infinite alternate}
      .bgFlow {animation:bgFlow 1.8s linear infinite}
      .bgBloom {animation:bgBloom 7s ease-out infinite}
      .bgFlash {animation:bgFlash 11s linear infinite}
    }
    @keyframes bgSpin {to{transform:rotate(360deg)}}
    @keyframes bgFloat {from{transform:translate(-3px,-7px)}to{transform:translate(5px,5px)}}
    @keyframes bgDrift {from{transform:translateX(-12px)}to{transform:translateX(17px)}}
    @keyframes bgBird {0%{transform:translate(-38px,12px)}40%{transform:translate(4px,-8px)}to{transform:translate(57px,-1px)}}
    @keyframes bgTwinkle {from{opacity:.17}to{opacity:1}}
    @keyframes bgFlow {to{stroke-dashoffset:-68}}
    @keyframes bgBloom {0%,100%{opacity:0;transform:scale(.1)}9%{opacity:1;transform:scale(.54)}36%,99%{opacity:0;transform:translateY(16px) scale(1.1)}}
    @keyframes bgFlash {0%,56%,60%,63%,69%,100%{opacity:.08}59%,65%{opacity:.79}}
    </style>
    ${linear('Day',['#489bda','#89d7eb','#f8f2cb','#f1bd88'])}
    ${linear('CloudPaint',['#fffce5','#fffbeb','#f7dcd3','#cccade'])}
    ${linear('Stone',['#e7b885','#fff1c6','#ffe5ab','#c1937e','#98819a'],1,0)}
    ${linear('Slates',['#97f1cf','#3ca8ab','#24678a','#353c67'],.82,.38)}
    ${linear('Tiles',['#ffca69','#f9854f','#c34245','#762f52'],.85,.3)}
    ${linear('Grass',['#e2e775','#93cb5f','#459f72','#225979'])}
    ${linear('Island',['#8b9ba2','#555d83','#74618a','#b9959a'])}
    ${linear('Cascade',['#63ded7','#b2ffed','#deffff .8','#f6feff 0'])}
    ${linear('Sea',['#ffeeb7 0','#e2ffff .35','#7ccddd','#617eaa'])}
    ${linear('Gilt',['#c28342','#fff4a2','#ffb753','#9b5037'],.83,.42)}
    ${radial('Warm',['#fff9dd','#fff4bd .6','#ffd9a3 0'])}
    ${radial('Glint',['#fffcdb','#fff7b8 .65','#fff4a7 0'])}
    ${radial('Aqua',['#ebffff','#9ffbf0 .6','#53e5ec 0'])}
    <g id="bgCloud">
      ${path('M-143 3Q-104 0-101-9Q-97-29-75-22C-79-37-56-51-39-41C-33-76 7-81 27-65Q43-55 43-39C63-51 81-38 81-22Q107-26 113-8L151-3Q134 5 110 5Q89 18 48 12Q29 29-1 20Q-33 28-60 12Q-98 15-143 3Z',url('CloudPaint'))}
      ${path('M-128 4Q-92-1-79-13Q-58-9-48-18Q-45-38-17-42Q-37-33-31-17Q-6-34 15-19Q41-29 55-17Q81-21 94-6Q53-12 38-5Q6-13-18-1Q-57-2-69 5Z','#fffded',null,1,fade(.73))}
    </g>
    <g id="bgSwallow">${path('M-18-6Q-7-7 0-1Q6-10 18-10Q8-7 3 0L4 3Q-5-2-18-6Z','#466687')}</g>
    <g id="bgTree">
      ${path('M0 0L-3-59H4L2 0Z','#654758')}
      ${path('M0-84C7-80 10-63 10-61Q19-56 17-40Q27-19 7-14Q-16-5-18-25Q-19-34-15-40Q-17-55-10-60Q-8-76 0-84',url('Grass'))}
      ${path('M-1-82Q-1-70-5-69Q-11-55-6-50Q-13-47-13-26Q-12-40-6-39Q-3-45 0-43Q4-58 10-59L7-70Q10-57 13-56L17-41Q25-21 10-15Q-6-12-15-19Q-11-12-18-31Q-16-52-10-60Z','#196b6a',null,1,fade(.5))}
      ${path('M1-49L-1-30L-10-37L-1-27L1-10L3-32L10-42L2-35Z','#314c55')}
    </g>
    <g id="bgBush">
      ${path('M-50 0Q-50-17-37-18Q-42-39-17-34Q-8-53 7-42Q21-48 24-30Q42-36 40-16Q54-11 49 0',url('Grass'))}
      ${path('M-42-20Q-34-28-24-22Q-25-34-16-34Q-11-31-12-28Q-22-28-20-18Q-29-24-42-20M-10-38Q-2-48 5-40Q15-47 21-34Q9-40 5-35Z','#e2eb90',null,1,fade(.7))}
    </g>
    <g id="bgFlower">
      ${spin(5,()=>oval(0,5.2,3.7,5.7,'currentColor'))}
      ${dot(0,0,4.3,'#ffb93a')}${dot(-.8,-.8,2.9,'#ffe973')}
    </g>
    <g id="bgBloom">
      ${spin(6,()=>path('M0 1Q-23-16-2-33Q15-31 11-15L0 1','currentColor','#993d5a',1.1)+
        path('M-6-16Q-6-33 9-25Q-1-28-6-16',light)+path('M1-3L1-19L5-8Z','#ffcb88'))}
      ${dot(0,0,9,gold,ink,1.4)}${spin(7,()=>dot(0,-6,1.8,'#ad4243'))}
    </g>
    <g id="bgSpray">
      ${path('M0 0Q5-35-16-82','none','#87b851',2)}
      ${many(4,i=>g(path('M0 0Q-25 6-36-19Q-17-26 0 0Z',i%2?'#52ae63':'#308765')+path('M0 0L-31-17L-1-4Z','#b2cf4e'),2-i*i,-10-i*15,1-i*.08,6*i)+
      g(path('M0 0Q3-20 29-23Q19-1 0 0',i%2?'#8dc741':'#48ac67')+path('M0 0L25-20L0-3Z','#d9d854'),2-i*i,-8-i*18,1-i*.09,-6*i))}
    </g>
    <g id="bgWindow">${path('M-4 0V-10Q-4-15 0-18Q4-15 4-10V0Z','#35657d','#ab7559',1.3)}${path('M0-16V-2M-4-8H4M-6 1H6','none','#fff5bb',1.6)}</g>
  </defs>`;
  const birds = (x,y,s=1)=>g(anim('Bird',use('Swallow',0,0,.82,-6)+use('Swallow',-35,-12,.69,-27)+use('Swallow',23,17,.52,13)),x,y,s);
  const skyClouds = ()=>anim('Drift',cloud(100,158,1.47,.79)+cloud(301,192,.78,.81)+cloud(916,134,.57,.77)+cloud(1134,132,1.3,.97))+
    cloud(514,120,.7,.59)+cloud(480,166,.37,.6)+cloud(705,191,1.1,.83)+cloud(17,263,1.18,.88);
  const sea = (y=300)=>g(
    many(11,i=>cloud(i*132-40,21+(i%4)*14,.93+i%4*.09,.82))+
    box(-5,35,1210,435,url('Sea'))+
    many(7,i=>cloud(i*208-60,149+(i%3)*19,1.8+i%3*.15))+
    many(5,i=>cloud(i*300,271+i%3*19,2.2)),0,y);
  const flora = (x,y,s=1,mirror=false)=>g(
    many(7,i=>use('Bush',i*65,4,.93+(i%3)/3))+
    many(11,i=>use('Spray',i*38-14,9,.6+(i*13%8)*.098,-42+i*31%78))+
    many(25,i=>use('Flower',i*17-8,-7-(i*31%53),.46+i*7%13/17,i*39,`color="${['#fff3d5','#ff8064','#fcd556','#fff6e1','#ffb4a3'][i%5]}"`)),
    x,y,mirror?`-${s} ${s}`:s);
  const cascade = (x,y,s=1)=>g(
    path('M-23 0Q-16-5-7 1Q3-5 6 0Q18-4 24 0Q29 5 28 90Q24 147 42 214H-37Q-28 181-28 128Q-29 6-23 0',url('Cascade'))+
    path('M-21 0Q-28 6-24 122M-10 2Q-16 13-14 121M-7 4Q-9 8-7 76M14 0Q24 2 22 113','none','#f6ffec',2.7,fade(.87))+
    path('M-19 16V156M-9 4V138M-4 45V156M12 23V162M16 11V119','none','#fff',2,'class="bgFlow" stroke-dasharray="28 40" opacity=".79"'),x,y,s);
  const rock = (x,y,s=1)=>g(
    path('M-230-3L-219 14L-198 27L-190 50L-153 58L-128 78L-119 98L-81 102L-60 123L-47 118L-20 167L1 178L20 143L44 139L67 108L99 117L102 93L124 70L164 65L176 51L199 51L206 27L222 20L230-6Z',url('Island'))+
    path('M-230-3L-190 50L-174 36L-169 54L-154 30L-147 62L-117 79L-119 98L-99 74L-92 28L-69 102L-60 123L-47 118L-35 105L-20 167L1 178L-6 112L9 128L26 40L37 94L44 67L67 109L99 117L86 66L110 76L124 70L116 11L155 35L164 64L177 51L200 51L207 27L222 20L230-6Z','#304965',null,1,fade(.67))+
    path('M-189 52L-182 27L-163 34L-171 10L-200 19L-219 10ZM-152 59L-132 30L-130 66L-118 96ZM-90 102L-86 60L-81 92L-70 96L-71 103ZM-42 125L-35 72L-27 104L-22 155ZM130 68L140 46L146 54L158 45L164 63Z','#e3ae96',null,1,fade(.75))+
    path('M-190 11L-147 36L-91 15L-67 76L-56 35L-31 81L-15 31L-5 92L14 60L25 71L46 31L50 48L88 41L107 73L110 31L140 38L163 23L207 24L225-6H-222Z','#917a84',null,1,fade(.43))+
    path('M-38 22L-25 84L-16 103L-11 71L-6 41L-19 76ZM37 98L36 58L49 30L41 82ZM58 37L67 63L73 47L73 33L83 59L79 96L108 40ZM-79 17L-81 43L-66 75L-71 51Z','#fff8d6',null,1,fade(.13))+
    path('M-88 6Q-47 106 13 8Q41 93 95 8M-44 8Q13 103 82 6M134 0Q169 44 196 0','none','#588461',3)+
    many(18,i=>g(path('M-17-2Q-12 18-5 10Q0 36 5 9Q17 18 19-4Z',url('Grass')),i*25-211,-4,.61+i*5%7*.154))+
    many(13,i=>g(path('M0 0Q11 26-2 37T-1 73','none','#32706b',3)+
      path('M0 14Q16 15 9 27Q1 22 0 14M-1 34Q-14 36-9 44L-3 50L1 36M-5 56Q5 52 4 68Z','#90b054'),-190+i*31,6,.36+i*13%5*.16))+
    oval(0,-6,233,22,'#79b455')+oval(-10,-9,219,16,'#d6e982'),x,y,s);
  const flag = (x,y,s=1)=>g(
    path('M0 18V-21','none',ink,1.8)+dot(0,-21,2.5,gold,ink)+
    path('M0-18C16-27 22-8 39-19L32-12L40-9C25 1 13-15 0-5Z','#e24c44',ink,.8)+
    path('M1-16L6-11L1-6ZM11-17L15-12L11-9L7-14Z','#fff3a2'),x,y,s);
  function tower(x,y,s=1,h=90,red=false, pennant=false){
    return g(
      box(-19,-h,38,h,url('Stone'),0,`stroke="${ink}" stroke-width="1.4"`)+
      path(`M-19 ${-h}h38v19l-38-10Z`,'#925769',null,1,fade(.56))+
      many(Math.max(1,Math.floor(h/32)),i=>use('Window',-7,-h+30+i*30,.84)+use('Window',8,-h+32+i*30,.71))+
      g(path('M-24-14H24V1L16 6H-16L-24 1Z',url('Stone'),ink,1.6)+path('M-25 0H25M-19 5H19','none','#bc774a',2)+
        many(5,i=>path(`M${i*9-18}-14V-3`,'none','#764356',3))+
        path('M-29-14Q-8-35 0-83Q8-35 29-14Q0-8-29-14Z',url(red?'Tiles':'Slates'),ink,1.5)+
        path('M-20-14Q-9-30 0-78L-4-17Z','#fff4bc',null,1,fade(.29))+
        path('M-14-38Q0-35 14-38M-8-54Q0-51 8-54M-29-15Q0-10 29-15','none',gold,2)+
        dot(0,-79,3.6,gold,ink,1.3)+(pennant?flag(0,-88,.75):path('M0-79V-95','none',ink,1.6)),0,-h),x,y,s);
  }
  function house(x,y,s=1,red=true){
    return g(
      path('M-46 0V-43L-23-81L4-48L45-44V0Z',url('Stone'),ink,1.5)+
      path('M-23-81H27L51-45H3Z',url(red?'Tiles':'Slates'),ink,1.4)+
      path('M-51-43L-23-83L6-43M-49-3H46M-45-35H46M-42 0V-46M1 0V-45M-23-77V-38','none','#824953',4)+
      path('M-51-46L-23-85L4-47H50M-13-72H31M-6-62H36','none',gold,1.8)+
      dot(-23,-51,6,'#2a606c',gold,2)+use('Window',-31,-9,1.07)+use('Window',-15,-9,1.07)+use('Window',11,-10)+use('Window',28,-10),x,y,s);
  }
  function mill(x,y,s=1){
    return g(
      path('M-36 0L-22-105H22L36 0Z',url('Stone'),ink,2)+
      path('M-31-101Q-22-137 0-135Q24-136 31-101Z',url('Tiles'),ink,2)+
      path('M-34-103H34M-32-39H32M-36-7H36','none',ink,5)+
      path('M-34-103H34M-32-39H32M-36-7H36','none',gold,1.6)+
      use('Window',0,-46,1.15)+use('Window',20,-15,.73)+
      path('M-9 0V-17A9 9 0 1 1 9-17V0','#764354',ink,2)+
      g(anim('Spin',spin(4,()=>path('M0 0V-89','none',ink,4)+
        path('M0-87L22-80L9-25H0Z','#fff4c9',ink,1.6)+
        path('M1-82L20-76L19-69L1-74Z','#e7584f')+
        path('M0-66L17-62M0-54L14-51M0-43L12-41M0-32L9-31','none','#cf9f69',1.3)),-2)+
      dot(0,0,9,gold,ink,2.6)+dot(0,0,5,'#cf5360'),0,-96,1,27),x,y,s);
  }
  function clock(){
    return box(-34,-151,68,151,url('Stone'),0,`stroke="${ink}" stroke-width="2"`)+
      path('M-39-144L-29-130H29L39-144ZM-39-68L-29-60H29L39-68Z','#a97267')+
      many(4,i=>use('Window',i*15-23,-26,1.15))+
      path('M-42-144Q-15-165-7-202L0-232L7-202Q15-165 42-144Q0-137-42-144',url('Slates'),ink,2.5)+
      path('M0-227Q-14-182-29-151L-12-151Z','#acf2da',null,1,fade(.61))+
      path('M-44-145Q0-139 44-145M-21-173Q0-170 21-173M-12-191Q0-187 12-191M-8-205Q0-201 8-205M-39-66H39M-39-134H39','none',ink,5)+
      path('M-44-145Q0-139 44-145M-21-173Q0-170 21-173M-12-191Q0-187 12-191M-8-205Q0-201 8-205M-39-66H39M-39-134H39','none',gold,3)+
      dot(0,-224,4.5,gold,ink,1.7)+flag(0,-241,1.36)+
      g(dot(0,0,32,teal,ink,2)+dot(0,0,29,'#244764',gold,2.5)+dot(0,0,20,'#ffedaa',gold,1.5)+
        spin(12,i=>path('M0-27V-23','none',light,i%3?1.9:3.5))+
        path('M-11-6L0 3L13-15L0-2Z',ink,ink,1)+dot(0,0,4,'#fb825a',ink)+
        crest(0,-42,.78),0,-99);
  }
  const school = (x,y,s=1)=>g(
    tree(-194,-3,.88)+tree(147,-5,1.26)+tower(-60,-42,.84,99,true)+tower(119,-20,.71,99,true)+
    house(-120,-13,1.15,false)+house(71,-51,1.3,true)+tower(-114,-26,.97,102,false,true)+
    tower(46,-44,.85,121,true)+clock()+tower(-39,-35,.72,77,true)+tower(95,-17,.98,70,false,true)+
    house(-74,-9,.96,true)+house(42,-16,.87,false)+tower(-144,-8,.6,60,true)+
    tower(-28,-11,.53,82,false)+tower(23,-6,.51,77,false)+
    path('M-24 0V-47Q0-76 24-47V0',url('Stone'),ink,1.6)+path('M-15 0V-23Q-14-35 0-42Q14-35 15-23V0','#533b5e',ink,1.6)+
    path('M-28-44Q0-82 28-44M-18 0V-24Q-18-39 0-45Q18-39 18-24V0','none',gold,2.5)+crest(0,-53,.6)+
    tree(-91,-6,.63)+tree(75,-8,.8)+tree(127,-4,.63)+tree(-164,-3,.61)+tree(-135,0,.41)+
    house(132,-3,.68)+house(-189,0,.63)+mill(184,-5,.62)+
    many(12,i=>use('Bush',(i<6?-1:1)*(45+i%6*30),1,.38+i*11%5*.056)),x,y,s);
  const balloon = (x,y,s=1)=>g(anim('Float',
    path('M-47-51L-25-3L-14-37L-4 8L16-38L30-5L53-57','none',ink,1.8)+
    path('M56-61L88-89L106-89L91-63L109-42L87-42Z',url('Tiles'),ink,2)+
    path('M-80-68Q-58-115 5-109Q58-104 82-68Q52-30-6-31Q-60-30-80-68',url('Gilt'),ink,2)+
    path('M-56-45Q-71-76-53-92L-39-99Q-59-71-40-39ZM41-43Q66-70 40-99L54-92Q71-70 57-51Z','#e55450',ink,1.5)+
    path('M-77-70Q0-96 81-70M-77-67Q0-44 81-67','none',ink,1.5)+
    path('M-29-105Q-48-63-25-35M28-100Q48-64 24-36','none','#fffacc',2)+
    dot(0,-69,24,'#0e7d83',ink,2)+dot(0,-69,21,'none',gold,1.6)+crest(0,-71,.75)+
    dot(-80,-68,4.8,gold,ink,1.5)+
    path('M-36-8L-29-22H28L31-7Z',url('Stone'),ink,2)+
    path('M-30-6V-16H24V-6','#284d68',gold,2)+
    path('M-47-13Q-30-2 42-10Q29 12-8 10Q-34 9-47-13',url('Tiles'),ink,2)+
    path('M-48-13Q-30-2 44-10M-20-6V-15M-10-5V-16M0-5V-16M10-6V-16','none',gold,2.6)+
    path('M-35-8Q-57-19-68-33Q-69-23-62-19L-66-19Q-60-5-35-8M37-10Q58-19 68-33Q69-23 62-19L66-19Q60-5 37-10',light,ink,1.8)+
    flag(38,-19,.5),-2),x,y,s,-4);
  const viaduct = (n,x,y,scale=1)=>g(
    many(n,i=>g(path('M0 0H83V104H77V61C77 7 6 7 6 61V104H0Z',url('Stone'),ink,1.5)+
      path('M6 103V61C6 9 77 9 77 61V71C75 25 22 21 17 76V103Z','#675773')+
      path('M3 74V59C3 4 80 4 80 59V74M-5 7H5L6 90H-5ZM-5 33H5','none','#bd8c6d',2.7)+
      many(7,j=>path(`M${j*12}-12v14`,'none',ink,3))+
      path('M0-12H84M0 0H84','none',ink,3.5)+path('M0-12H84M0 0H84','none',gold,1.6),i*83)),x,y,scale);
  const farIsle = (x,y,s=1,a=.75)=>g(rock(0,0)+tree(-154,0,.98)+tree(-101,-15,1.51)+tree(-66,0,1.54)+tree(131,-5)+
    tower(21,-8,1.2,104,false,true)+house(64,-1)+house(-21,-2,1.35)+tree(122,3,1.41)+tree(175,0,.8)+cascade(-91,2,1.6),x,y,s,0,fade(a));
  const title = ()=>sky('Day')+
    path('M-25 188C205-4 261 132 559 22Q363 115 249 117Q457 122 592 64Q389 163 165 126Z','#ffe8bb',null,1,fade(.35))+
    path('M668 138Q1013 15 1211 49Q986 38 743 134Z','#fffbd9',null,1,fade(.36))+
    anim('Drift',cloud(1001,154,1.05,.89)+cloud(1208,109,1.1,.72)+cloud(597,87,.68,.8))+
    cloud(728,183,.86,.87)+cloud(1111,292,1.5)+sea(334)+
    farIsle(1146,247,.31,.69)+farIsle(488,315,.28,.52)+farIsle(188,447,.38,.68)+
    cloud(325,271,3.16)+cloud(49,242,2.7)+cloud(493,286,1.12)+
    cloud(357,390,1.83)+cloud(80,408,1.97)+
    `<defs>${radial('TitleLight',['#fff9e1','#fff8dc .99 .57','#fff8dc 0'])}</defs>`+
    oval(250,264,414,354,url('TitleLight'))+
    viaduct(6,931,295,.67)+viaduct(4,499,301,.53)+
    rock(806,298,1.01)+school(810,293,.989)+
    path('M809 291Q775 297 759 298T722 306Q790 299 824 291Z','#fff9db')+
    cascade(716,304,.89)+cascade(755,306,.34)+cascade(948,301,.64)+
    use('Bush',679,306,.43)+use('Bush',887,308,.52)+use('Bush',914,308,.36)+
    cloud(1128,398,1.34)+cloud(453,340,.93)+cloud(555,374,.7)+anim('Drift',cloud(519,417,.87,.93)+cloud(812,472,.66,.81))+
    birds(601,152,1)+birds(1043,221,.83)+balloon(1041,138,.79)+balloon(557,394,.48)+
    path('M-20 540Q194 529 317 583Q353 596 412 607H-20Z',url('Grass'))+
    path('M585 611Q803 524 943 513T1211 484V611Z',url('Grass'))+
    path('M816 605L934 568L900 565L973 533Q886 565 837 570L853 570L733 602Z','#ffe994')+
    use('Bush',1140,508,1.24)+tree(1181,479,1.78)+tree(1148,516,1.11)+
    flora(1196,577,.75,true)+flora(1176,606,1,true)+
    use('Bush',-6,588,1.94)+flora(0,574,.75)+flora(0,610,1.16)+flora(1203,614,1.18,true)+
    many(13,i=>dazzle(524+i*91%610,64+i*83%486,.33+i%4*.17,'#fff7bb',-i))+
    dazzle(80,180,1.09,'#f7b64b')+dazzle(52,192,.67,'#f9ca69',-2)+
    dazzle(471,76,1.06,'#f7b64b',-1)+dazzle(438,86,.52,'#f9ca69',-3);
  const tileGround = (y=370,base='Paving')=>g(
    box(-10,0,1220,600,url(base))+
    many(7,i=>{
      const a=i*(i+2)*5,b=(i+1)*(i+3)*5;
      return many(16,k=>{
        const d=(k-8+(i%2?.6:0))*.43,x=r(600+d*(185+a)),l=r(600+d*(185+b));
        return path(`M${x} ${a}L${l} ${b}h${r((185+b)*.43)}L${x+r((185+a)*.43)} ${a}Z`,
          (i+k*3)%7<2?'#bf714c':'#fff9d9','#925978',2,fade(.19))+
          path(`M${x+1} ${a+2}h${r((185+a)*.41)}`,'none','#fffae2',2.5,fade(.68));
      });
    }),0,y);
  const blossoms = (x,y,s=1,col='#fff7cc')=>g(
    many(6,i=>use('Bush',i*49,7,.88+i*17%5*.19))+
    many(23,i=>use('Flower',i*13-15,-(i*37%35),.3+i%3*.084,i*35,`color="${i%2?col:'#ff906d'}"`)),x,y,s);
  const fence = (x,y,s=1)=>g(
    many(9,i=>g(
      path('M0-12L0-137M-16-101L0-132L16-101L0-72Z','none','#2d4b62',5)+
      path('M0-32V-127','none','#79adaa',1.35)+
      path('M0-155L6-142L0-130L-6-142Z',url('Gilt'),ink,1.5)+
      dot(0,-70,4.3,gold,'#344860',1.7)+
      path('M0-44Q13-44 14-31Q15-24 7-27M0-44Q-13-44-14-31Q-15-24-7-27','none','#295375',3),i*32)),
    x,y,s)+g(path('M0-7H259M0-59H259M0-116H259','none','#293b51',9)+
      path('M0-4H259M0-55H259M0-112H259','none',gold,1.8)+
      box(0,-15,263,24,url('Stone'),1,`stroke="${ink}" stroke-width="2"`),x,y,s);
  const gatepost = (x,mirror)=>g(
    tree(127,371,3.22)+tree(182,373,2.8)+tree(36,373,4.3)+
    fence(6,351)+
    path('M245 368V3H369V365Z',url('Stone'),ink,3)+
    many(9,i=>path(`M249 ${24+i*37}h117m-50 0v37`,'none','#bd835e',1.8,fade(.54)))+
    path('M339 326V84L370 7H397V368H353Z',url('Stone'),ink,2.5)+
    path('M236 312H376V331H236ZM233 66H379V85H233Z',url('Gilt'),ink,2.5)+
    path('M235 368V340H222V325H398V340H390V368Z',url('Stone'),ink,2.5)+
    path('M230 97H372M229 92H372','none',ink,5)+
    path('M244 92H369','none',gold,2.1)+
    path('M262 96V228L304 260L346 228V96Z',url('Slates'),ink,3)+
    path('M269 99V224L304 251L339 224V99M272 107H336M272 111H336M269 211L304 238L339 211','none',gold,2.2)+
    crest(304,165,1.14)+moon(303,146,.82,light)+dazzle(313,141,.97,light)+
    path('M373 45Q392 17 419 32Q381 37 374 83M384 80V288','none','#bb8753',4)+
    path('M367 290H403V333H367ZM363 66H406V80H363Z',url('Gilt'),ink,2)+
    blossoms(-17,363,.98)+blossoms(176,377,.88,'#fff1a3')+
    path('M-5 383Q92 362 390 381Q267 422-6 464Z','#517867',null,1,fade(.25))+
    path('M-10 347Q140 350 352 400Q184 426-10 402Z',url('Grass'))+
    flora(0,397,.7)+
    path('M0 0H600V8Q349 23 403 209L371 188V91L224 78Q204 31 0 44Z',url('Stone'),ink,2.5)+
    path('M379 138Q353 54 519 7Q386 26 345 77L373 80Z','#6c4962',null,1,fade(.67))+
    path('M-10 27Q231 15 229 48L343 58Q361 24 453-8M393 228Q337 20 595 3','none',ink,7)+
    path('M-10 27Q231 15 229 48L343 58Q361 24 453-8M393 228Q337 20 595 3','none',gold,3)+
    path('M0 7Q40 116 206 65','none','#457879',3)+
    many(8,i=>g(path('M0 0H17L9 28Z',[gold,'#d8504a',teal][i%3],ink,1),i*21+13,36+i*13-i*i*1.23,1,24-i*7))+
    many(6,i=>g(use('Spray',0,0,1.14,125)+use('Flower',23,32,.83,0,'color="#fdebb2"'),i*34,-19-(i*38%22))),
    x,0,mirror?'-1 1':1);
  const lantern = (x,y,s=1)=>g(
    dot(0,0,69,url('Glint'),'none',1,fade(.64))+
    path('M-17-18Q-26 1-17 18H17Q26 1 17-18Z',url('Lamp'),ink,1.5)+
    path('M-17-19H17M-17 19H17M0 20V31','none',ink,5)+
    path('M-17-20H17M-17 18H17M0 20V33','none',gold,2)+
    path('M-9-17Q-15 0-9 17M9-17Q15 0 9 17','none','#e7733b',1.5)+
    dazzle(0,0,1),x,y,s);
  const sparkler = (x,y,s,c,t)=>g(anim('Bloom',
    dot(0,0,78,url('Glint'),'none',1,fade(.51))+
    spin(16,i=>path('M0 25Q4 49 0 63','none',c,2.8)+dot(2,70,2.4,light)+
      g(dot(1,44,3.3,i%2?light:c)+dot(0,83,1.9,light),0,0,1,11.25)),t),x,y,s);
  function gate(evening=false){
    return `<defs>
      ${linear('Paving',['#ffc98e','#f9d898','#fbdaae','#e2ad94'])}
      ${linear('Dusk',['#34275c','#ad6aad','#fd998a','#ffd28e','#e3af94'])}
      ${radial('Lamp',['#fff88c','#ffda62','#ef6340'])}
    </defs>`+sky(evening?'Dusk':'Day')+
      g(sea(222)+skyClouds(),0,0,1,0,fade(evening?.47:1))+
      (evening?moon(711,54,1.9,light)+many(42,i=>dot(406+i*87%390,16+i*229%190,1+i%2,light)):birds(705,73,1.04))+
      path('M-5 302Q134 288 193 263T606 246Q990 236 1208 311V380H-5Z',url('Grass'))+
      school(600,289,.83)+
      path('M584 289H616L795 369H405Z',url('Stone'))+
      many(8,i=>path(`M${580-17*i} ${290+7*i}h${40+34*i}`,'none',light,2.2))+
      many(7,i=>tree(556-i*33,301+i*9,.4+i*.19)+tree(644+i*33,301+i*9,.4+i*.19))+
      tileGround(360)+gatepost(0,false)+gatepost(1200,true)+
      path('M563-5L600 55L637-5Z',url('Slates'),ink,3)+
      path('M571-4L600 43L629-4','none',gold,2.5)+crest(600,8,.92)+
      (evening?
        box(-5,-5,1210,610,'#391956',0,fade(.35))+
        sparkler(500,119,1.17,'#ffd459',-1)+sparkler(699,124,1.32,'#8df8fa',-4.1)+sparkler(602,83,.77,'#ffb174',-2.6)+
        sparkler(749,213,.88,'#ffe482',-6.2)+
        path('M-12 127Q166 197 348 59M852 59Q1034 197 1212 127','none',ink,3)+
        many(6,i=>lantern(36+i*56,159+i*14-i*i*5.4,.89)+lantern(1164-i*56,159+i*14-i*i*5.4,.89))+
        many(16,i=>g(anim('Float',lantern(0,0,.19+i%4*.046),-i),425+i*139%350,54+i*61%226))+
        many(32,i=>g(path('M0 0l3 11h6l-2-11Z',[gold,'#ed8261','#75dbd3'][i%3]),31+i*32%1163,23+i*207%556,.71,i*57)):
        oval(415,80,401,300,url('Warm'),fade(.24))+
        many(18,i=>dazzle(48+i*137%1070,98+i*41%282,.32+i%3*.21,light,-i)));
  }
  const woodfloor = (ystart=360)=>g(
    box(-5,0,1210,300,url('Board'))+
    many(22,i=>path(`M${i*63-70} 0L${i*142-890} 261`,'none','#5b3343',2.5,fade(.48))+
      path(`M${i*63-66} 0L${i*142-885} 261`,'none','#ffdc85',2,fade(.61)))+
    many(61,i=>g(path('M0 0Q14-2 27 0T62 0L25 2Z',i%3?'#fcca7e':'#663050',null,1,fade(.35)),
      i*201%1237,i*87%263,.67+i%4*.31,90+(i*201%1237-616)*-.085)),0,ystart);
  const desk = (x,y,s=1)=>g(
    path('M-115 0L-126 115H-100L-90 0M115 0L126 115H100L90 0',url('Timber'),ink,3)+
    box(-127,7,254,33,url('Timber'),4,`stroke="${ink}" stroke-width="4"`)+
    path('M-132 15L-118-12H118L132 15Z','#d9945b',ink,2)+
    box(-134,10,268,13,url('Gilt'),3,`stroke="${ink}" stroke-width="3"`),x,y,s);
  const bottle = (x,y,s=1,c='#f38547')=>g(
    path('M-7-52V-37A19 19 0 1 0 7-37V-52Z','#9fd9ce',ink,2.6)+
    path('M-15-25Q-8-32 7-26L15-27A17 17 0 1 1-15-25Z',c)+
    path('M-11-52H11M-6-57H6','none','#be7d50',6)+
    path('M-5-33Q-14-28-12-17','none',light,4)+dot(7,-12,2.8,light),x,y,s);
  const stack = (x,y,s=1)=>g(
    many(4,i=>g(
      box(-35,-13,70,15,['#326375','#a34352','#547852','#8e504c'][i],3,`stroke="${ink}" stroke-width="1.7"`)+
      (i%2?box(-24,-10,57,9,'#ecd297',2):path('M-27-11V0M-23-11V0M23-11V0M27-11V0M-11-6H11','none',gold,1.8)),
      (i*7%12)-8,i*-15,1,-1+i%3)),x,y,s);
  function shelf(x,y,s=1){
    const colors=['#643855','#24747d','#925255','#a45043','#c88a52','#436481','#ba6940','#6a7e63'];
    return g(box(-101,-8,202,372,'#492e49')+
      many(5,j=>g(
        many(10,i=>g(
          box(-7,-59,15,59,colors[(i*3+7*j)%8],2,'stroke="#32243f" stroke-width="1.5"')+
          path('M-5-52H6M-5-46H6M-5-10H6M-5-6H6','none','#e0a664',2)+
          (i%3===0?dot(0,-30,4,gold):box(-4,-35,8,11,'#f6d89f',1)),
          i*17-83,0,`1 ${.72+(i*3+j*13)%5*.067}`,i===9?11:0))+
        box(-115,0,230,15,'#935248',0,`stroke="${ink}" stroke-width="3"`)+
        path('M-115 2H115','none','#eeb270',3),0,j*73+51))+
      many(2,i=>g(box(-11,-4,24,365,url('Timber'),2,`stroke="${ink}" stroke-width="2"`)+
        path('M-4 5V343M4 5V343','none','#f2bb6a',2)+box(-17,332,34,28,url('Gilt'),4),i*207-104)),x,y,s);
  }
  function armillary(x,y,s=1){
    const arc = (a,b,rot,c,w)=>oval(0,0,a,b,'none',`transform="rotate(${rot})" stroke="${c}" stroke-width="${w}"`);
    return g(
      path('M-49 100Q-26 94-12 81L-8 29H8L12 81Q26 94 49 100Z',url('Gilt'),ink,3)+
      box(-53,96,106,9,ink,4)+
      g(path('M0-93V84','none',gold,5)+dot(0,-95,6,gold,ink,2)+
        dot(0,0,64,'#2b4566',ink,5)+dot(0,0,65,'none',gold,2.5)+
        spin(12,i=>path('M0-60V-54M0 23V52','none','#9bddcd',i%3?1:2))+
        arc(30,63,29,gold,3)+arc(52,63,29,gold,3)+arc(79,79,0,ink,8)+arc(79,79,0,gold,4)+
        arc(98,22,0,ink,8)+arc(98,22,0,gold,4)+arc(82,24,71,gold,4)+
        dot(0,0,33,url('Glint'))+dot(0,0,16,url('Gilt'),ink,1.9)+
        dot(67,-16,8,'#df7057',gold,2)+dot(-51,19,6,'#72baad',gold,2)+
        anim('Spin',dot(0,-79,9,'#3e9a9c',gold,2.6)+dot(-79,0,6,'#ff9d56',gold,2.3)+
        dot(0,79,8,'#416a92',gold,2.2)),0,-1,1,-21),x,y,s);
  }
  const schoolroom = ()=>{
    const arch = 'M-88 296V120Q-88 62 0 8Q88 62 88 120V296Z';
    const pane = x=>g(
      path(arch,'none',ink,24)+
      path(arch,'none',gold,15)+path(arch,'none','#915955',8)+
      path('M-30 295V100L0 64L30 100V295M-84 194H84M-84 131H84M-84 94L0 131L84 94','none','#946453',7)+
      path('M-30 295V100L0 64L30 100V295M-84 194H84M-84 131H84M-84 94L0 131L84 94','none','#fed988',3.6)+
      dot(0,78,33,teal,ink,3)+dot(0,78,28,'#395576',gold,2)+moon(-1,77,.92)+dazzle(8,72,.94,light,-x)+
      box(-100,295,200,17,url('Gilt'),3,`stroke="${ink}" stroke-width="3"`),x,-3);
    return `<defs>
      ${linear('Room',['#42284d','#986056','#ad6145','#582945'])}
      ${linear('Board',['#a44f3a','#de9762','#be6440','#c47852'])}
      ${linear('Timber',['#68384a','#c67542','#833742'],1,0)}
      ${linear('Carpet',['#207781','#385078','#334367'])}
      <clipPath id="bgWindows">${many(3,i=>path(arch,'white',null,1,`transform="translate(${355+245*i} -3)"`))}</clipPath>
    </defs>`+sky('Room')+
      `<g clip-path="url(#bgWindows)">${sky('Day')+skyClouds()+cloud(801,247,1.23)+cloud(408,237,.73)+birds(401,85,.83)+tower(789,294,.97,87,true,true)+tower(391,314,1,69,false)+house(450,308,1.11)+balloon(563,181,.42)}</g>`+
      pane(355)+pane(600)+pane(845)+
      shelf(97,13,.984)+shelf(1103,13,.984)+
      many(4,i=>g(box(-15,-5,30,372,url('Timber'),3,`stroke="${ink}" stroke-width="3"`)+
        path('M-9 0V363M8 0V363','none','#eaac6c',2.6)+
        box(-20,296,40,15,url('Gilt'),4)+box(-20,71,40,24,url('Gilt'),4)+
        path('M0 112L12 144L0 178L-12 144Z',teal,gold,2.5)+
        dot(0,145,5,gold),i*245+231))+
      woodfloor(356)+
      path('M404 358H796L1140 610H60Z',url('Carpet'),ink,3)+
      path('M99 609L426 362H774L1101 609M143 609L448 365H752L1057 609','none','#d8a35a',4.5)+
      g(dot(0,0,137,'none','#e7b675',4)+dot(0,0,127,'none','#e7b675',2)+
        spin(8,i=>path('M0-119L17-44L0-20L-17-44Z','none','#d99e63',3))+crest(0,0,1.21,'#daa363'),600,475,'1.95 .58',0,fade(.44))+
      desk(604,280,.82)+desk(248,292,.74)+desk(959,299,.76)+
      stack(261,295,.96)+bottle(317,288,.88,'#5bc2b3')+stack(912,301,.83)+bottle(986,297,1.23)+bottle(1020,301,.74,'#68d4c4')+
      armillary(600,193,.87)+
      many(2,i=>g(path('M0-126V-41','none',ink,4)+dot(0,-50,7,gold,ink,2)+
        path('M-30-22L0-41L30-22L19 17L0 37L-19 17Z',url('Gilt'),ink,3)+
        path('M-24-20H24L14 16H-14Z','#fff0b1',ink,2)+
        path('M-8-20L-7 17M8-20L7 17','none',ink,2)+dot(0,0,100,url('Glint'),'none',1,fade(.55)),113+i*966,89))+
      path('M306 84L355 76L790 465L589 492ZM377 106L406 105L857 462L812 463ZM716 39L822 2L1102 392L1044 423Z','#fff1b5',null,1,fade(.14))+
      oval(412,138,406,297,url('Warm'),fade(.26))+
      many(19,i=>dazzle(27+i*107%1121,44+i*87%317,.29+i%3*.24,light,-i));
  };
  function arbor(x,y,s=1){
    return g(
      path('M2 0Q-8 30 7 61T-9 103Q-31 123-10 147Q10 168-6 188Q-25 205-4 246','none','#427964',4.5)+
      many(12,i=>g(path('M0 0C-3-8-32-13-29 22Q-35 29-42 27Q-9 34 0 0Z',i%3?'#3e9966':'#7ec447')+
        path('M0 0Q-21 5-29 23L-26 9L-12 0Z','#cfdf67',null,1,fade(.75)),[0,-2,0,8,6,-6,-17,-11,-2,-1,-13,-14][i],19*i,.62+i%3*.13,i%2?1:-124))+
      many(4,i=>g(
        path('M0 0Q24 25 15 47','none','#498563',2.6)+
        many(8,j=>g(path('M-9-3Q-4 9 4 7L9-6Q-4-12-9-3',j<4?'#af6bb6':'#ffbed0')+
          path('M-7-4Q-1-8 6-5','none','#fff6d9',1.8),9+(j%2)*10,j*6,1.2-j*.076,-38+j%2*75)),
        -4,17+i*54,.74+i%3*.17,-11+i*8)),x,y,s);
  }
  const bloom = (x,y,s=1,c='#fa8759',r=0)=>use('Bloom',x,y,s,r,`color="${c}"`);
  const hangingPot = (x,y,s=1)=>g(
    path('M-42-11L0-113L42-11M0-113V-220','none','#635052',3.5)+
    dot(0,-108,8,'none',ink,3)+
    path('M-45-4Q-40 34 0 42Q40 34 45-4Z',url('Tiles'),ink,3)+
    path('M-46 0Q0 11 46 0M-37 18Q0 25 37 18M0 42V65','none',gold,4)+
    dot(0,52,7,gold,ink)+
    use('Spray',-16,2,.85,-46)+use('Spray',16,2,.93,33)+
    bloom(1,-25,.85,'#ffab69')+bloom(-28,-7,.64,'#e45870')+bloom(24,-3,.68,'#ffcf98'),x,y,s);
  function garden(){
    const seam = 'M-16 34Q541 232 1216 36M-16-33Q541 152 1216-31M-16 271Q558 238 1216 271';
    const rib = 'M-52 357V252Q-18 69 281-18M125 338V198Q163 57 383-20M346 319V157Q359 41 468-14M1252 357V252Q1218 69 919-18M1075 338V198Q1037 57 817-20M854 319V157Q841 41 732-14M600-10V371';
    const greenhouse = d=>path(d,'none','#22686a',11)+path(d,'none','#9fc889',5)+path(d,'none','#fff8b8',2);
    return `<defs>
      ${linear('Glass',['#38b6bd','#ace2d7','#fff9bc','#a3c477'])}
      ${linear('Paving',['#b0daad','#fff0c5','#d2d094','#92b488'])}
      ${linear('Jade',['#d4e4a1','#759961','#386d67'])}
    </defs>`+sky('Glass')+g(skyClouds(),0,0,1,0,fade(.65))+
      g(many(21,i=>tree(i*60,325,.91+i*43%12*.172))+tower(476,298,.68,132)+tower(431,319,.82,81,true)+house(513,305),0,0,1,0,fade(.47))+
      greenhouse(seam)+greenhouse(rib)+
      path('M101-20L211-20L488 368L358 380ZM260-10H293L559 368H500ZM882 0L978 0L746 378H644Z','#fffeda',null,1,fade(.32))+
      many(2,i=>g(
        path('M-18 362L-10 98H-33V75H-19V66H19V75H33V98H10L18 362Z',url('Stone'),ink,2)+
        path('M-14 110V313M10 110V313M-32 81H32M-32 96H32','none','#cf9d48',4)+
        path('M-6 175Q-48 96-85 143Q-94 173-68 166Q-55 158-62 145M6 175Q48 96 85 143Q94 173 68 166Q55 158 62 145','none',teal,5.5)+
        crest(0,88,.85),345+i*510))+
      path('M432 366V244Q432 154 600 130Q768 154 768 244V366','none','#2c726b',12)+
      path('M432 366V244Q432 154 600 130Q768 154 768 244V366','none',gold,3)+
      many(18,i=>{
        const a=Math.PI*i/17;
        return g(use('Spray',0,0,.74,0)+
          use('Flower',0,-8,.72+i%2*.28,i*21,`color="${i%2?'#ff6890':'#ffef8e'}"`),
          600+r(168*Math.cos(a)),242-r(112*Math.sin(a)),.86,67-i*8);
      })+
      many(11,i=>use('Bush',i*131-50,346,1.78+(i*3%5)*.28))+
      tileGround(323)+
      many(4,i=>g(
        path('M-160-25L-144 37H144L160-25Z',url('Jade'),ink,2)+
        path('M-160-21H160M-146 21H146','none',gold,5)+
        crest(0,0,.73)+
        many(9,j=>use('Spray',j*31-116,-22,.83+((j+i)*7%4)*.18,-32+j*23%60))+
        many(7,j=>bloom(-116+38*j,-45-((j+i)*17%57),.45+j*3%5*.12,
          ['#e6596c','#ffaf71','#ffefa2','#ffa5a7','#e56792'][(i+j)%5],j*47)),146+i*304,322))+
      many(2,i=>g(
        arbor(17,-18,1.24)+arbor(177,-43,.68)+arbor(253,-19,.61)+
        hangingPot(107,118,1.06)+hangingPot(313,50,.51),1200*i,0,i?'-1 1':1))+
      use('Spray',26,427,2.23,-5)+use('Spray',1180,417,2.05,16)+
      bloom(0,368,1.5,'#ffc679')+bloom(1184,396,1.43,'#ff758d')+
      oval(664,65,470,294,url('Warm'),fade(.35))+
      many(18,i=>dazzle(61+i*93%1105,23+i*49%332,.51+i%4*.18,light,-i));
  }
  function kite(x,y,s=1,rot=0){
    return g(anim('Float',
      path('M0 39Q23 74-9 92T7 132M0 15Q27 145 113 265','none','#fff0bd',1.8)+
      path('M0-34L32 0L0 43L-32 0Z',url('Tiles'),ink,2.4)+
      path('M0-34V0H-31ZM32 0H0V43Z',light)+
      path('M0-34V43M-32 0H32','none',ink,1.5)+
      many(3,i=>g(path('M-12-8L12 8V-8L-12 8Z',i%2?gold:'#ec625c',ink,1.4),i===2?-17:8,60+i*24,1,i===0?-14:19))
    ),x,y,s,rot);
  }
  const wild = (x,y,w,s=1,seed=0)=>g(
    many(Math.round(w/16),i=>g(
      path('M0 0Q-7-14-18-15Q-6-13 6-2Q4-17-6-23Q8-18 13-3L22-12L18-3Z',i%3?'#4ca26e':'#96bf4f')+
      (i%2===0?'':use('Flower',8,-16,.42+i%3*.13,i*47,`color="${['#ffb567','#f57470','#fffbe7','#fffacb'][(i*3+seed)%4]}"`)),
      (i*157+seed)%w,(i*17+seed)%25,.44+i*7%11*.06,-16+i*41%32)),x,y,s);
  function winds(){
    const spiral = 'M-149 166C59 23 181 207 400 138C524 98 472 20 406 63C332 119 561 158 747 60C919-32 987 44 1111 23Q1163 14 1235-18';
    return `<defs>
      ${linear('Summit',['#3a8bcd','#78d6ed','#ffefae','#abcc77'])}
      ${linear('FarHill',['#c6e89d','#5cb999','#47949d'])}
      ${linear('NearHill',['#e3e369','#93c55c','#589f6c','#3d856c'])}
      ${linear('Trail',['#ffdfa1','#ffda84','#ffe8b3','#f7c083'])}
    </defs>`+sky('Summit')+
      path('M-7 59Q99 112 268 63T642 3Q443-2 290 56Q129 105-7 51M107 120Q181 129 300 86Q216 131 107 120','#f9f8ce',null,1,fade(.81))+
      cloud(148,164,1.72)+cloud(619,185,1.52,.95)+cloud(963,108,.72,.88)+
      anim('Drift',cloud(214,244,1.16,.93)+cloud(825,177,1.23)+cloud(1101,199,1.58))+
      sea(257)+farIsle(912,182,.29,.6)+farIsle(60,218,.33,.59)+
      birds(735,82,.96)+birds(252,107,.67)+
      path('M-1 252Q125 182 297 226T641 245Q804 192 893 223Q994 270 1206 215V441H-1Z',url('FarHill'))+
      g(many(9,i=>tree(117+i*34,248+i*2,.41+i%5*.13))+house(161,229,.7,false)+
        mill(332,232,.91)+mill(212,225,.61)+tree(306,240,.68)+tree(376,253,.58)+
        tree(683,251,.82)+tree(712,242,.54)+mill(771,236,1.1)+tree(814,236,.47)+tree(859,234,.56),0,0,1,0,fade(.92))+
      path('M-5 266C167 212 381 286 539 263C717 234 786 228 918 250Q1096 276 1207 238V445H-5Z',url('NearHill'))+
      path('M336 238Q232 252 393 276Q557 287 529 349L416 411H868Q585 374 581 315Q580 272 415 270Q253 263 336 238Z',url('Trail'))+
      path('M745 237Q761 257 695 255Q556 256 528 278L543 288Q554 268 698 261Q760 260 745 237Z',url('Trail'))+
      many(8,i=>tree(39+i*27,314-i*4,.61+i%3*.39)+tree(1175-i*22,309+i*3,.55+i%4*.17))+
      path('M-5 266Q146 243 291 307Q395 350 624 326Q1058 268 1207 310V461H-5Z',url('NearHill'))+
      path('M-5 358Q275 296 616 348Q985 391 1208 317V608H-5Z',url('NearHill'))+
      wild(26,291,774,.51)+wild(616,302,1029,.52,6)+
      path('M-8 417Q411 324 704 369Q996 399 1210 357V588Q698 543-8 612Z',url('Trail'))+
      path('M-8 448Q211 379 410 388T936 412Q1077 411 1210 391Q961 432 695 412T-8 448M-8 520Q321 471 368 494Q171 488-8 520','#fff1bf')+
      path('M-7 363Q66 331 219 367Q127 388-8 450M1210 353Q1100 370 934 383Q1050 395 1210 424',url('NearHill'))+
      wild(0,370,296,.89,1)+wild(927,371,343,.86,2)+
      many(28,i=>oval(i*257%1178,411+i*97%145,3+i*7%16,1.2+i%3*.49,i%2?'#fff3b5':'#eeaa68',fade(.58)))+
      wild(0,586,976,1.26)+use('Spray',5,607,1.26)+use('Spray',1190,608,1.28,-7)+
      anim('Drift',path(spiral,'none','#fffdde',2.5,fade(.56))+
        path('M85 104Q231 164 351 137Q259 169 85 104M559 123Q646 116 758 49Q676 119 559 123','#fffeec',null,1,fade(.77))+
        many(12,i=>g(path('M-12 0Q2-10 13-3Q3 4-12 0',i%3?'#ebf5a6':'#80dfac'),23+i*247%1160,67+i*137%163,.61+i%3*.31,i*47)))+
      kite(572,137,.56,-8)+kite(1085,92,.83,-17);
  }
  const rope = (d,w=8)=>path(d,'none','#6c4b47',w+4)+path(d,'none','#d79657',w)+path(d,'none','#ffdc83',w*.84,'stroke-dasharray="4 6"');
  function post(x,y,s=1){
    return g(
      path('M-18-108V-169L0-202L18-169V-108',url('Slates'),ink,3)+
      dot(0,-202,5,gold,ink,2)+
      box(-24,-119,48,119,url('Timber'),5,`stroke="${ink}" stroke-width="3"`)+
      path('M-23-155H23V-136H-23ZM-26-126H26V-113H-26ZM-26-17H26V-4H-26Z',url('Gilt'),ink,3)+
      many(4,i=>rope(`M-25 ${i*9-95}q20 10 50 0`,7))+
      path('M-13-52V-25M12-57V-32M0-42V-24','none','#774341',2.2)+
      dot(0,-44,6,gold,ink,1.8),x,y,s);
  }
  const parcel = (x,y,s=1,rot=0)=>g(
    path('M-51-52L-26-68H48L33-52Z','#f9da9b',ink,2.8)+
    path('M-51-52H33V-1H-51Z','#d39060',ink,2.8)+
    path('M33-52L48-68V-14L33-1Z','#a25a48',ink,2.8)+
    path('M-5-1V-52L10-67M-51-29H32L48-45','none','#7e3f43',6)+
    path('M-5-1V-52L10-67M-51-29H32L48-45','none','#eb6855',3.5)+
    path('M-19-38H10V-19H-19Z',light,ink,1.7)+path('M-19-37L-5-26L10-37','none',ink,1.8)+
    dot(-5,-27,4,'#da5145'),x,y,s,rot);
  function pier(){
    const cord = 'M-14 176Q137 274 246 251Q444 339 561 273Q759 335 911 253Q1066 266 1207 179';
    return `<defs>
      ${linear('DockSky',['#357ebd','#81c7ec','#ffe3b7','#ef9385','#9abfc4'])}
      ${linear('Board',['#965344','#d58c55','#e7ac75','#b46b50'])}
      ${linear('Timber',['#924435','#dc9356','#66394c'],1,0)}
    </defs>`+sky('DockSky')+
      dot(600,133,55,'#fff9d5')+oval(600,130,416,266,url('Warm'))+
      cloud(559,229,1.32)+cloud(860,181,1.18)+cloud(1069,81,.68,.87)+cloud(108,81,1.2,.77)+
      anim('Drift',cloud(290,183,.95,.79)+cloud(587,157,.68,.93))+sea(210)+
      farIsle(1084,207,.51,.62)+farIsle(526,209,.23,.61)+
      farIsle(60,165,.61,.77)+viaduct(5,900,210,.53)+
      cloud(112,284,1.03,.8)+cloud(1055,293,.89)+
      birds(714,93,1.1)+birds(402,151,.66)+
      balloon(318,115,.73)+balloon(806,141,.43)+
      path('M-21 309Q600 419 1222 309V615H-21Z',url('Board'))+
      many(7,i=>path(`M-16 ${i*33+311}Q602 ${i*33+426} 1216 ${i*33+311}`,'none','#653647',3.6)+
        path(`M-16 ${i*33+315}Q602 ${i*33+430} 1216 ${i*33+315}`,'none','#fbca81',3.2))+
      woodfloor(392)+
      path('M0 392H1200M0 600H1200','none','#7a4447',5)+
      path('M0 397H1200M0 595H1200','none',gold,3)+
      many(15,i=>dot(35+i*81,385,4.2,'#a3573e',gold,1.4))+
      rope(cord,7)+g(rope(cord,5.6),0,40)+
      post(245,356,.94)+post(560,366,.93)+post(911,356,1.05)+
      many(2,i=>g(
        post(31,383,1.74)+
        path('M32-118V-303','none',ink,4)+flag(32,13,1.72)+
        path('M100-14V106L146 140L192 106V-14Z',url('Tiles'),ink,3)+
        path('M106-14V103L146 130L186 103V-14M107 96L146 122L186 96','none',gold,2)+
        path('M126 36H166V64H126Z',light,ink,2)+
        path('M126 37L146 52L166 37','none',ink,2)+crest(146,63,.91)+
        parcel(57,405,1.12)+parcel(133,399,.83)+parcel(64,345,.79,-4),1200*i,0,i?'-1 1':1))+
      many(10,i=>dazzle(71+i*117,50+i*57%234,.56+i%3*.18,'#fffad7',-i));
  }
  const vine = (x,y,s=1,mirror=false)=>g(
    path('M0-25Q27 2-1 42T-5 121Q20 158-4 190Q-18 213-13 240','none','#327666',4)+
    many(11,i=>g(
      path('M0-1Q-35-1-35 30Q-7 25 0-1',i%3?'#55a55b':'#95c448')+
      path('M-29 23Q-23 6 0 0L-19 16Z','#e3e785',null,1,fade(.58)),
      [9,7,-2,-16,-19,-15,-3,5,5,-4,-14][i],i*20,1-i*.043,i%2?5:-99)),
    x,y,mirror?`-${s} ${s}`:s);
  function pillar(x,y,s=1,broken=false){
    return g(
      path('M-47 0V-42H47V0Z',url('Masonry'),'#335764',3)+
      path('M-37-46L-28-249H28L37-46Z',url('Masonry'),'#335764',3)+
      path('M-22-46L-19-240M-11-46L-8-240M4-46L5-240M19-46L16-240','none','#467b76',5,fade(.57))+
      path('M-26-46L-23-240M-16-46L-13-240M0-46V-240M15-46L12-240','none','#eaeeb7',3,fade(.8))+
      path('M-41-61H41V-44H-41ZM-51-41H51V-30H-51ZM-49-4H49V6H-49Z',url('Masonry'),'#386c72',3)+
      path('M-29-94L-10-102L-14-127L19-165L9-170L12-206L19-171L33-168V-155L-10-124L-2-95L-32-81Z','#395e63')+
      (broken?path('M-28-244L-44-284L-3-266L6-291L29-251L28-231Z',url('Masonry'),'#335764',2.6)+
        use('Bush',-3,-245,.65)+vine(-13,-248,.34):
        path('M-49-290H49V-265H39V-243H-39V-265H-49Z',url('Masonry'),'#335764',3)+
        path('M-50-292H50M-38-248H37','none','#ebe493',6)+
        crest(0,-269,1.28)+vine(-37,-282,.52)+vine(26,-281,.66,true)),
      x,y,s);
  }
  const glints = (x,y,w,h,n=28,alpha=.7)=>g(
    many(n,i=>oval(i*237%w,i*191%h,4+i*11%44,1+i%3*.68,i%4?'#e8ffec':'#80e9fa')),
    x,y,1,0,fade(alpha));
  function ruins(){
    const frame = ()=>
      pillar(259,310,.94)+pillar(80,321,1.14)+
      path('M-10 52H333V74Q188 71 141 114Q44 147 177 268H89L34 136H-10Z',url('Masonry'),'#365c63',3)+
      path('M95 139Q114 68 300 65M102 160Q110 89 292 72M118 206Q113 114 208 91','none','#346c72',3)+
      path('M-8 51V0L98-11L199 13L210 31L275 29L294 7L345 19L333 51Z',url('Masonry'),'#345665',3)+
      path('M-2 36H329M37 4V37M109 0V37M173 6V37M279 21V37','none','#45746b',3.3)+
      path('M0 44H332L328 50H-1Z',gold)+
      many(5,i=>use('Bush',33+i*68,17,.62+i%3*.38))+
      vine(37,5,.93)+vine(98,-22,.55,true)+vine(173,8,.39)+vine(289,7,.82)+
      path('M-10 52Q66 181 239 123Q277 113 306 66M20 51Q113 158 207 92','none','#446d57',4.4)+
      path('M-10 298Q113 281 307 302L327 322L243 331L268 366L-10 386Z',url('Masonry'),'#335764',3)+
      path('M-4 310H305M-4 333H213M-4 355H247','none','#375f5e',4.5)+
      use('Bush',85,313,1.22)+use('Bush',214,324,.83)+
      cascade(174,324,.69)+
      vine(18,302,.43)+vine(230,322,.31);
    return `<defs>
      ${linear('Vale',['#388bc1','#77e5d0','#fffbce','#5a9d93'])}
      ${linear('Masonry',['#61898b','#ccbd7e','#ebeca9','#a6c18e','#507a7b','#2d5b69'],1,.22)}
      ${linear('Basin',['#408a8f','#70cec8','#56c6b8','#25858e','#235a76'])}
      ${linear('Paving',['#60919d','#92c5b0','#b5d3a4','#62988e'])}
    </defs>`+
      sky('Vale')+skyClouds()+oval(570,65,573,226,url('Warm'),fade(.8))+
      g(many(10,i=>tree(i*122,279,1.7+i*5%8*.33)),0,0,1,0,fade(.49))+
      path('M-8 263L288 117L341 142L377 213L468 171L488 128L534 148L593 130L656 162L687 137L757 159L804 99L841 143L910 126L1174 187L1210 162V334H-8Z','#468784')+
      path('M313 241L375 221L393 310L456 207L493 172L509 230L547 170L611 144L673 214L680 161L705 195L735 210L761 170L800 207L849 135L864 280V357H275Z','#285d6d')+
      path('M292 222Q379 172 490 168L537 157L621 160L705 162L821 176L929 276L820 213L719 227L650 205L575 222L443 232Z','#307869')+
      many(12,i=>use('Bush',304+i*53,178+(i*23%41),.72+i%4*.29))+
      path('M320 196Q594 149 826 177L798 197L765 214L750 197L713 221L663 203L600 220L524 198L459 224L421 202L380 211Z','#317774')+
      vine(512,179,.52)+vine(702,183,.36,true)+vine(356,192,.49,true)+
      g(pillar(522,166,.46,true)+pillar(676,175,.41,true)+
        path('M447 137Q457 56 509 17Q554-17 598-8L568 3L580 22Q533 19 503 66Q483 87 486 118ZM724 102Q706 33 658 23L666 2L644 0Q759 14 762 131Z',url('Masonry'),'#357576',4)+
        crest(681,38,.92)+vine(700,32,.49),0,0,1,0,fade(.64))+
      birds(581,53,.73)+
      cascade(389,194,.98)+cascade(446,197,.49)+cascade(593,166,1.54)+cascade(666,181,.54)+cascade(768,173,.93)+
      box(-7,308,1214,316,url('Basin'))+
      many(5,i=>g(oval(0,0,77,12,'#e8fff9',fade(.86))+cloud(0,2,.43,.5),[389,446,593,666,768][i],309+i*19%14,.64+i%3*.41))+
      glints(312,318,582,65)+
      g(frame(),0,0)+g(frame(),1200,0,'-1 1')+
      glints(102,366,986,69)+
      path('M-8 386Q141 364 438 380Q599 366 699 381Q937 367 1207 394V612H-8Z',url('Paving'),'#385363',3)+
      tileGround(396)+
      many(2,i=>g(
        use('Bush',-7,396,1.9)+use('Bush',67,410,1.03)+
        use('Spray',28,437,1.76,12)+use('Spray',98,413,.78,-6)+
        bloom(61,410,.71,'#ffcfb0')+bloom(113,405,.42,'#fff3a1')+
        path('M0 497L112 459L139 468L231 447L143 483L113 466ZM149 601L189 571L246 577L286 544L245 582L192 580L179 604Z','#236373',null,1,fade(.47))+
        wild(-21,589,277,1.06,3),i*1200,0,i?'-1 1':1))+
      path('M478-3L545-6L1008 492L909 441ZM622-5L656-5L1032 393L1006 391Z','#fff9b9',null,1,fade(.14))+
      many(24,i=>dazzle(28+i*127%1145,127+i*67%256,.36+i%4*.16,light,-i));
  }
  function storm(){
    const bank = (x,y,s,alpha=1)=>g(
      path('M-12 62Q-20-7 49 15Q54-21 107 7C128-32 177-38 193-6Q216-19 236 12Q251-14 284 4Q313-5 332 13Q358 0 375 23Q411 28 459 28Q379 89 271 67Q227 84 186 58Q128 84 93 55Q19 80-12 62Z',url('Thunder'))+
      path('M25 50Q63 63 106 33Q127 68 186 38Q231 60 256 34Q296 62 355 42Q284 75 252 53Q217 71 179 51Q149 68 106 47Q61 76 25 50Z','#d2acf1',null,1,fade(.49)),x,y,s,0,fade(alpha));
    const jag = (x,y,s=1,rot=0)=>g(
      path('M0 0L40 24L49 63L83 94L69 95L97 123L119 182L93 132L59 111L77 141L41 104L56 103L33 73L24 29Z', '#fffbe0')+
      path('M78 113L107 114L131 141L99 124L82 123ZM36 53L17 68L13 94L2 74L-34 70L1 68L10 77L12 64L34 45Z', '#fff6bd')+
      dot(48,89,103,url('Glint'),'none',1,fade(.6)),x,y,s,rot);
    const chip = (x,y,s=1,rot=0)=>g(
      path('M-24-4L-14-13L13-15L25-7L24 8L10 11L3 20L-13 12Z',url('Basalt'),'#3f3b68',1.4)+
      path('M-24-4L-14-13L13-15L25-7L10-6L2 1L-11-3Z','#baa1ca')+
      path('M-11-3L2 1L3 20L-13 12Z','#6c6f9e'),x,y,s,rot);
    return `<defs>
      ${linear('Sullen',['#281844','#6d4380','#a25784','#feab8a','#ab97b8'])}
      ${linear('Thunder',['#292350','#47366a','#704889','#9769ab','#cea0d2'])}
      ${linear('Cyclone',['#483178','#854c89','#c17aae','#ffc19b'])}
      ${linear('Basalt',['#7176a4','#483f72','#302451'])}
      ${linear('StormRock',['#8184af','#ac93b1','#a691b0','#756a98','#594a7e'])}
      ${radial('Eye',['#fffadd','#ffdb99 .84','#de5bcc .57','#6134ab 0'])}
    </defs>`+sky('Sullen')+
      oval(602,149,623,300,url('Eye'))+
      anim('Drift',bank(-130,227,1.13,.86)+bank(388,245,.85,.68)+bank(735,228,1.14,.94))+
      path('M-4 305L190 241L262 243L347 309L378 297L461 326L594 285L638 306L799 243L917 279L1032 201L1207 248V474H-4Z','#766793')+
      path('M-4 328L191 271L290 282L314 324L423 365L525 315L663 352L764 323L872 351L922 276L1154 247L1211 299V477H-4Z','#4b4475')+
      bank(64,287,1.18,.8)+bank(570,322,1.01,.76)+
      path('M-8-8H1210V164Q1042 218 885 79C796-7 368 60 372 126C373 191 747 190 767 139C777 105 629 90 580 137C595 92 786 70 841 128C884 221 359 256 214 137Q124 67-8 171Z',url('Cyclone'))+
      path('M-6 85Q91 8 361 80C294 131 479 189 627 153C435 206 90 44 85 133L4 173Z','#603673',null,1,fade(.67))+
      path('M1113 139C963-4 545-14 371 107C363 39 903-95 1113 139M888 151C915 244 374 315 174 116C408 263 768 220 888 151','#d7a0d8',null,1,fade(.72))+
      g(anim('Spin',spin(3,i=>path('M-42-29C29-111 270-60 274 47C218-22 49-48-42-29',i===0?'#e2a3d4':'#ac6fae',null,1,fade(.81))+
        path('M-45 1C-38-83 115-98 195-9C119-66-8-65-45 1','#ffbea5',null,1,fade(.76)))),593,136,'1 .27')+
      oval(596,136,194,79,url('Eye'))+
      anim('Flash',jag(252,83,1.04,6)+jag(920,122,'-.94 .94',-9),-2)+
      anim('Flash',jag(564,136,.71,53)+jag(1148,93,'-.98 .98',-13),-7.3)+
      bank(-16,38,1.04)+bank(812,31,1.22)+
      bank(-105,-52,1.61)+bank(502,-92,1.72)+
      path('M6 192Q73 143 214 182Q132 132 6 192M698 211Q893 208 1031 120Q962 191 698 211M329 264Q499 315 683 249Q526 297 329 264','#eee2ff',null,1,fade(.6))+
      many(12,i=>g(anim('Float',chip(0,0,.31+i%5*.2,i*77),-i),45+i*211%1157,105+i*87%207))+
      g(path('M0 0L-27-76L-8-62L-40-150L-31-137L-58-268L-17-272L24-153L51-134L44-128L63-100L70-43L92 0Z',url('Basalt'))+
        path('M0-7L-5-39L10-72L-11-131L2-123L-17-205L27-128L9-130L33-69L19-64Z','#a16a9b'),21,386,1,4)+
      g(path('M0 0L-8-64L20-42L-7-71L-18-201L-45-269L70-274L68-40Z',url('Basalt'))+
        path('M19-46L-7-71L-19-188L-1-165L-1-95Z','#a480af'),1143,378,1)+
      path('M-5 322L172 344L263 347L466 372L637 334L825 369L918 338L1062 347L1211 312V603H-5Z',url('StormRock'))+
      path('M0 405L218 422L324 371L402 394L380 422L542 389L650 420L756 415L633 456L717 513L642 526L834 583L918 610H412L337 552L237 556L272 466Z','#e8c4cb',null,1,fade(.34))+
      path('M0 316L112 344L99 371L297 411L130 384L44 399L77 380L-5 351M1209 333L1096 365L1012 363L941 411L880 426L963 414L1042 373L1097 383L1208 355M1187 604L1010 542L880 539L941 473L855 464L920 475L846 543L997 550L1033 582L1008 555L1144 609M399 602L530 533L463 493L466 513L419 504L498 532L309 609','#44375b',null,1,fade(.7))+
      glints(13,362,1181,238,37,.18)+
      many(13,i=>chip(27+i*263%1150,360+(i*29%42),.36+i%5*.24,i*13%34))+
      chip(8,576,2.36,4)+chip(91,599,1.13,-14)+chip(1177,581,2.26,-26)+
      many(32,i=>g(path('M0 0V189','none','#e7dafa',i%3?1.2:2.4,'class="bgFlow" stroke-dasharray="18 50" opacity=".27"'),27+i*187%1227,i*139%398-118,1,24));
  }
  const pearl = (x,y,a)=>g(
    dot(0,0,a*2.16,url('Aqua'),'none',1,fade(.52))+
    dot(0,0,a,url('Pearl'),'#b6fffa',1.2)+dot(-a*.46,-a*.42,a*.22,'#ffffff'),x,y);
  function shellWing(x,y,s=1){
    return g(
      path('M361 321C283 236 339 106 479-12C310-31 54-45-35-31V423C45 412 188 353 361 321Z',url('Nacre'))+
      many(6,i=>g(
        path('M0 0Q-76-195 0-409Q-113-451-118-394Q-134-201 0 0Z',url('ShellRib'),'#618ac0',2.3)+
        path('M-1-5Q-92-152-93-387Q-113-340-75-225Q-66-230-64-174Q-52-102-1-5Z','#b8e9ff',null,1,fade(.43))+
        path('M0 0Q-76-195 0-409','none','#a2f0ff',3.1)+
        path('M-92-112Q-94-225-62-327','none','#aecee8',1.2,fade(.66)),
        355,326,1.27,19-i*16))+
      path('M518-22Q227 193 372 333Q242 297 295 138Q328 50 452-32Z',url('Nacre'))+
      path('M528-31Q219 183 376 332M488-29Q229 198 364 331','none','#b0fdff',3.7)+
      path('M484-31Q300 124 321 225Q309 164 374 87Q322 130 481-27Z','#dfffea',null,1,fade(.73))+
      many(11,i=>{
        const t=i/10;
        const px=r(449*(1-t)**2+237*2*t*(1-t)+353*t*t);
        const py=r(15*(1-t)**2+159*2*t*(1-t)+306*t*t);
        return pearl(px-13,py,4+i%3*.78);
      })+
      path('M-9 204Q62 238 134 232Q196 226 189 183Q183 151 150 171Q142 151 162 141C202 117 249 174 207 223C173 263 117 240 72 276Q13 316 115 386L-18 386Z',url('Nacre'),'#9afaff',2.6)+
      path('M-30 212C114 247 159 252 225 186Q210 233 151 238T16 307Q85 257-30 212',url('ShellRib'))+
      path('M-12 98C7 141 50 151 65 123C78 100 56 83 48 104C70 96 55 129 43 118C28 108 35 69 67 72C100 79 117 113 95 148Q73 182 23 173L-14 171Z',url('Nacre'),'#a1f5f6',2.8)+
      many(7,i=>pearl(21+i*22,248+(i*15%30),5+i%3*2)),
      x,y,s);
  }
  function tide(x,y,s=1,c='Nacre'){
    return g(
      path('M-24 107Q67 86 149 42Q237 4 254 35Q278 76 249 77Q268 86 280 61Q304 8 231 3Q204 0 151 20Q57 59-24 47Z',url(c),'#82ddfd',2.4)+
      path('M-29 79Q66 79 172 28Q200 15 223 15Q151 30 121 69Q71 51-10 95Z','#bceeff',null,1,fade(.76))+
      path('M-11 61Q54 73 156 28Q61 66-11 58Z','#e7ffff')+
      pearl(240,57,11),x,y,s);
  }
  function heart(){
    return `<defs>
      ${linear('Grotto',['#161543','#29256b','#217a9d','#43fce5','#3e65a4'])}
      ${linear('Nacre',['#c3fff9','#a2ade6','#635e9a','#73e0d4','#564482'],.26,.76)}
      ${linear('ShellRib',['#90f7f0','#6299db','#4f468f','#4299ba','#b08dcc'],1,0)}
      ${linear('Pearl',['#fffffc','#b7fdff','#ccb5ff','#84a6df','#a3fdf2'],.55,.86)}
      ${linear('Lagoon',['#69e6dd','#4270ae','#738ad1','#5067aa','#39327d'])}
      ${radial('Horizon',['#cffdf8','#9ffbf7 .45','#82ffe7 0'])}
      ${radial('Deep',['#091042 0','#091042 0 .61','#081542 .48'])}
    </defs>`+sky('Grotto')+
      oval(590,289,480,90,url('Aqua'),fade(.71))+
      many(103,i=>dot(294+(i*227+7*i*i)%635,3+(i*61+13*i*i)%281,.56+i%4*.35,i%5?light:'#b7fdff'))+
      g(anim('Drift',path('M354 276C484 222 738 283 797 110Q778 196 712 217Q783 180 818 91C781 254 647 245 609 285Z','#91fcf7',null,1,fade(.25))+
        path('M330 293C358 96 595 184 754 27C647 145 402 98 412 298Z','#a3aeff',null,1,fade(.24))+
        path('M326 255Q432 122 630 88Q492 141 489 279Z','#bafcef',null,1,fade(.13))))+
      path('M395 95L462 59L506 96L573 96L636 148L706 131L779 76L743 68L706 131M506 96L512 142L545 165L574 96M636 148L650 180L706 131','none','#adfff4',1.8,fade(.63))+
      [[395,95],[462,59],[506,96],[573,96],[636,148],[706,131],[779,76],[743,68],[512,142],[545,165],[650,180]].map(([x,y],i)=>
        dot(x,y,13+i%3*4,url('Glint'))+dazzle(x,y,.87+i%4*.25,light,-i)).join('')+
      many(13,i=>dazzle(410+i*139%369,13+i*93%233,.41+i%4*.19,'#b7fdff',-i))+
      many(9,i=>g(anim('Float',dot(0,0,8+i%4*4,'none','#82e8ed',1.9)+
        dot(-4,-4,2.5,'#e2ffff'),-i),353+i*191%495,71+i*113%230,.67+i%3*.18,0,fade(.52)))+
      box(-4,300,1208,305,url('Lagoon'))+
      many(6,i=>oval(600,301+i*11,178-i*21,1.83,'#caffff',fade(.87-i*.12)))+
      oval(600,342,289,61,url('Horizon'))+
      glints(26,322,1141,261,65,.35)+
      shellWing(0,0)+shellWing(1200,0,'-1 1')+
      many(2,i=>g(
        tide(126,283,.98,'ShellRib')+tide(-24,277,1.04)+
        path('M-50 314Q74 300 111 327Q172 367 320 339Q258 423-17 422',url('Nacre'),'#8aeeff',2.1)+
        tide(-4,332,.83,'ShellRib')+
        path('M-10 335Q66 405 247 378Q105 433-23 370Z',url('Pearl'))+
        many(6,j=>pearl(21+j*37,369+j*8-j*j,3+j%3*3)),1200*i,0,i?'-1 1':1))+
      oval(600,529,740,126,url('Horizon'),fade(.6))+
      oval(600,508,675,109,'none','stroke="#a8eeea" stroke-width="2" opacity=".63"')+
      oval(600,492,541,90,'none','stroke="#affffe" stroke-width="3" opacity=".46"')+
      g(
        spin(16,i=>path('M-9-93L0-111L9-93L0-74Z','#a8edef',null,1,fade(.42)))+
        spin(8,i=>path('M0-80Q-57-35 0 0Q57-35 0-80','none','#e5f8ff',1.1,fade(.37))),
        600,503,'3.46 .74')+
      many(19,i=>dazzle(47+i*291%1114,247+i*83%273,.46+i%4*.21,'#d8ffff',-i))+
      oval(600,292,917,512,url('Deep'));
  }
  const scenes = {title, gate, festival:()=>gate(true), class:schoolroom, garden, mill:winds, pier, ruins, storm, heart};
  window.Scenery = id=>defs+`<g stroke-linejoin="round" stroke-linecap="round">${(scenes[id] || title)()}</g>`;
})();
