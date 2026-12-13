(() => {
'use strict';
const {c,tau,sin,cos,ivory,gold,mint,night,poly,path,ell,circle,box,place,end,gradient,glow,star,ray,diamond,rim,glyph,serif,latin,sans,label,shade}=Ink;
const {color,clamp,seals,names,notes,part,chapters,nights,spirits,delay,cd}=Weave;
const g=Game, soft='#bdcfdd', dim='#869bb2',deep='#091327',edge='#a99570',sky='#b4e6fc';
const pad=n=>String(n).padStart(2,'0');
const regular=(s,x,y,size=19,col=soft,align='center',maxWidth)=>label(s,x,y,size,col,align,sans,600,0,maxWidth);
const roman=(s,x,y,size=16,col=gold,ls=2,align='center')=>label(s,x,y,size,col,align,latin,500,ls);
function hit(id,x,y,w,h){
  if(!id)return false;
  g.buttons.push({id,x,y,w,h});
  const m=g.pointer;
  return !g.page||g.modal?m.x>=x&&m.x<x+w&&m.y>=y&&m.y<y+h:false;
}
function line(x,y,len,col=edge){
  const grad=gradient(x-len/2,y,x+len/2,y,col+'00',col,col+'00');
  box(x-len/2,y,len,1.35,grad);
}
function ornament(x,y,w){
  place(x,y);
  for(const d of [1,-1]){
    place(0,0,d,1);
    poly([12,0,w*.5,0],null,gradient(0,0,w/2,0,gold,gold+'00'),1.3);
    diamond(24,0,3,gold);
    poly([33,0,42,-4,59,0,42,4,33,0],null,gold);
    end();
  }
  star(0,0,11,gold);end();
}
function cut(x,y,w,h,d=12,fill=deep,col=edge,l=1.3){
  poly([x+d,y,x+w-d,y,x+w,y+d,x+w,y+h-d,x+w-d,y+h,x+d,y+h,x,y+h-d,x,y+d,x+d,y],fill,col,l);
}
function panel(x,y,w,h){
  cut(x,y,w,h,24,gradient(x,y,x,y+h,'#122944fa','#071529fa','#0e1b34fc'),gold,1.5);
  cut(x+7,y+7,w-14,h-14,20,null,'#b4976777',1);
  for(const i of [x+22,x+w-22])for(const j of [y+22,y+h-22])star(i,j,8,gold);
  ornament(x+w/2,y,325);ornament(x+w/2,y+h,325);
}
function btn(id,txt,x,y,w,h=58,primary=false,size=22){
  const hover=hit(id,x-w/2,y-h/2,w,h);
  const border=hover?ivory:id?gold:'#65768e';
  const back=primary?gradient(x,y-h/2,x,y+h/2,hover?'#fff5d6':'#ffedba',hover?'#ffe7ab':'#edc47c',hover?'#f4ca85':'#dba85d'):
    gradient(x,y-h/2,x,y+h/2,hover?'#264965':'#152e48f7',hover?'#143455':'#0a192cf8');
  if(primary||hover)glow(x,y,w*.8,primary?gold:mint,.19,h*1.6);
  cut(x-w/2-4,y-h/2-4,w+8,h+8,h*.34,'#061526dd',border,1.1);
  cut(x-w/2,y-h/2,w,h,h*.31,back,primary?'#ffe7b0':border,1.25);
  const col=primary?'#2b2031':id?ivory:dim;
  if(w>200)for(const d of [-1,1])star(x+d*(w/2-24),y,7,primary?'#806136':gold);
  label(txt,x+1,y+2,size,col,'center',serif,700,1.6);
}
function icon(id,x,y,kind){
  const hover=hit(id,x-27,y-27,54,54);
  place(x,y);
  circle(0,0,24,hover?'#284460':'#0b1c32e6',hover?ivory:edge,1.45);
  const col=hover?ivory:gold;
  if(kind==='sound'){
    path('M-14 -4 L-9 -4 L-3 -10 L-3 10 L-9 4 L-14 4Z',col);
    if(g.mute)path('M3 -5 L13 5 M3 5 L13 -5',null,col,2);
    else for(const r of [7,12])ray(-1,0,r,-.82,.82,col,2);
  }else if(kind==='pause'){
    for(const j of [-5,5])box(j-2,-9,4,18,col,null,0,1);
  }else if(kind==='help')label('?',0,1,28,col,'center',latin);
  else path('M-8 -8 L8 8 M-8 8 L8 -8',null,col,2);
  end();
}
function small(id,txt,x,y,w=190){
  const hover=hit(id,x-w/2,y-19,w,38);
  label(txt,x,y,20,hover?ivory:soft);
  line(x,y+17,w,hover?ivory:edge);
}
function wreath(x,y,s,t){
  place(x,y,s);
  glow(0,0,84,gold,.29);
  circle(0,0,32,null,gold,1.4);diamond(0,0,45,null,gold);
  star(0,0,57,gold,0,.8);star(0,0,34,ivory,.785);
  for(const j of [-1,1]){
    place(0,0,j,1);
    path('M44 0 Q94 -1 121 -26 Q93 3 55 6 Q105 11 142 -7 M55 -6 Q86 -11 91 -20 M29 26 Q53 30 88 18',null,gold,1.2);
    diamond(60,0,3,gold);star(122,-27,7+2*sin(t),ivory);end();
  }
  diamond(0,0,10,night,gold);star(0,0,8,mint);
  end();
}
function title(){
  const t=g.t,x=765;
  Vista.draw(c,t,0,'title');
  box(0,0,1600,900,gradient(0,603,0,900,'#02081500','#0208157a'));
  glow(730,307,497,'#030f2b',.77,232);
  // 杖から流れる二本の星糸
  for(let j=0;j<2;j++){
    const pos=u=>[415+844*u,431+43*sin(4.4*u)-134*u**5+(j?21:0)*sin(u*12)+7*sin(t+9*u)];
    const p=[];
    for(let i=0;i<=100;i++)p.push(...pos(i/100));
    poly(p,null,gradient(410,0,1240,0,'#cfffff','#ffeeacbd','#c4f9ff00'),j?.9:1.45);
    for(let i=0;i<32;i++){
      const k=(i*.713+t*(.042+j*.03))%1,[a,b]=pos(k);
      star(a,b+sin(i*37)*19,2+4*(.5+.5*sin(t*2+i*76)),j?mint:ivory,.23);
    }
  }
  Witch.draw(c,t,{mode:'title',color:'#70eeff'});
  wreath(x,161,1,t);
  place(x,293);
  shade('#021233',18,6);
  const titleColor=gradient(0,-55,0,61,'#fff7cc','#fffdf4','#fff4cb','#edbd6a');
  [..."별을잇는마녀"].forEach((ch,i)=>{
    const sm=i===2||i===3,offset=[-297,-173,-42,49,180,304][i];
    label(ch,offset,sm?9:0,sm?88:121,titleColor,'center',serif,700);
  });
  end();
  place(0,0);shade('#061130',7,3);
  roman('T H E   S T A R W E A V E R',x+3,387,22,ivory,4);
  for(const d of [-1,1]){line(x+d*265,386,150,gold);star(x+d*220,386,8,gold);}
  end();
  place(0,0);shade('#000c24',8,2);
  roman('ONE PROMPT WORLDS',61,48,16,ivory,3,'left');
  star(39,46,10,gold);roman('Nº 38',324,48,17,gold,2,'left');end();
  icon('sound',1544,54,'sound');
  const text=g.save.finish?"밤하늘 다시 보기":g.exists?"연구 이어서 하기":"연구 시작";
  btn('play',text,800,692,344,68,true,27);
  if(g.exists){
    regular(g.save.finish?"열두 밤을 마쳤어요 · 마법 "+g.found+' / 36':"제"+pad(g.save.n+1)+"야 · 마법 "+g.found+' / 36',800,622,19,ivory);
    small('restart',"처음부터",900,780,143);
  }
  small('help',"게임 방법",g.exists?700:800,780,145);
  if(g.readOnly) regular("이 환경에서는 기록을 저장할 수 없습니다",800,850,18);
}
function top(){
  const s=g.sky,n=s.n,l=s.lab,t=g.t;
  box(0,0,1600,143,gradient(0,0,0,143,'#050f23fc','#061329dd','#06132900'));
  place(57,56);
  diamond(0,0,38,'#0e2341e8',edge,1.5);diamond(0,0,32,null,gold,1);
  roman(pad(n+1),1,2,30,ivory,0);end();
  regular('밤 · '+chapters[part(n)],107,36,17,gold,'left',250);
  label(nights[n][0],105,72,28,ivory,'left',serif,600,0,310);
  if(l){
    label("시험 발사",800,35,24,mint,'center',serif,700,3);
    for(const d of [-1,1]){line(800+d*146,32,148);star(800+d*85,32,7,gold);}
    regular(nights[n][1],800,74,20,ivory,'center',650);
  }else{
    const b=s.boss;
    if(b){
      label(spirits[s.act],802,36,24,'#ffdacb');
      box(565,67,470,10,'#301939',edge);
      box(566,68,468*clamp(b.hp/b.max,0,1),8,gradient(565,0,1035,0,'#ec5474','#ffb484'));
    }else{
      regular('공세 '+pad(s.wave)+' / '+pad(s.groups.length),800,36,22,ivory);
      for(let i=0;i<s.groups.length;i++){
        const x=800+29*(i-(s.groups.length-1)/2);
        diamond(x,69,7,i<s.wave?gold:night,edge);if(i===s.wave-1)star(x,69,13,ivory);
      }
    }
    regular("결계",42,136,20,ivory,'left');
    roman(s.hp+' / '+s.maxHP,287,136,21,g.hurt?'#ff9b95':mint,1,'right');
    for(let i=0;i<s.maxHP;i++)diamond(49+i*17.5,168,8,i<s.hp?g.hurt?'#ff9b95':mint:'#17354e','#85decb',1);
  }
  const hover=hit('book',1210,25,208,60);
  cut(1210,25,208,60,13,hover?'#22425b':'#0e2037ed',edge);
  place(1244,53);
  path('M0 -10 Q-7 -16 -17 -14 L-17 10 Q-6 9 0 15 Q6 9 17 10 L17 -14 Q6 -16 0 -10 L0 14',null,gold,1.7);
  star(-9,-2,5,gold);path('M5 -6 L12 -7 M5 0 L12 -1',null,gold,1.3);end();
  label("마법서",1274,56,21,ivory,'left');roman(g.found+'/36',1377,56,19,gold,.7);
  icon('sound',1468,55,'sound');icon('pause',1542,55,'pause');
  if(s.chain>2&&!l){
    place(163,247);shade('#101730',6);
    regular('연쇄 '+s.chain,0,0,26,gold);end();
  }
  if(g.freed){
    const y=l?174:313,h=hit('stars',35,y-28,253,56);
    cut(35,y-28,253,56,15,h?'#22435d':'#0a1935d9',g.summon>=0?gold:edge);
    star(67,y,14,gold);star(82,y-10,6,mint);
    label(g.summon>=0?spirits[g.summon]:"별자리 마법",166,y+2,22,g.summon>=0?mint:ivory);
    if(g.summon>=0){
      for(let i=0;i<3;i++)diamond(244+i*13,y,5,i<3-s.summonWait?gold:deep,edge);
    }else roman('?',254,y+3,23,gold);
    if(l){
      const i=Math.max(0,g.summon>=0?g.summon:g.freed-1);
      regular(g.summon>=0?"메아리별과 함께 소환":spirits[i]+"의 단서",163,y+58,19,gold);
      regular(g.summon>=0?Weave.contracts[i][1]:Weave.contracts[i][0],163,y+93,18,ivory,'center',249);
    }
  }else if(l){
    const pts=[[65,205],[127,162],[185,194],[256,145]];
    poly(pts.flat(),null,'#d7eaff98',1.3);
    pts.forEach(([x,y],j)=>{
      const k=.5+.5*sin(t*2+j);
      glow(x,y,21+k*9,j?sky:gold,.6);star(x,y,9+k*6,j?sky:gold);
    });
    label("네 별자리를 되찾으세요",160,255,20,ivory);
    roman('01   —   12',159,293,17,gold,3);
  }
}

function sealDisk(x,y,i,r,active,locked=false){
  const col=locked?'#53647a':color(i);
  glow(x,y,r*1.8,col,active?.45:.15);
  circle(x,y,r+4,'#071528f9',active?ivory:locked?'#4b6170':edge,active?2.5:1.4);
  circle(x,y,r,gradient(x,y-r,x,y+r,col+(active?'8f':'37'),night,col+'29'),col,1.3);
  if(!locked){
    for(let j=0;j<4;j++)star(x+cos(j*tau/4)*r,y+sin(j*tau/4)*r,4,col);
    glow(x,y,r*.84,col,.25);
    glyph(x,y,r*.68,i);if(active)ray(x,y,r+7,g.t*3,g.t*3+2.4,col,2.5);
  }else {
    place(x,y);ray(0,-3,8,Math.PI,tau,'#8496af',2.4);
    box(-12,-3,24,18,'#73869b',null,0,3);diamond(0,5,3,deep);end();
  }
}
function pair(x,y,id,r){
  if(id===null)return;
  for(const j of [0,1]){
    const i=j?id%6:Math.floor(id/6);
    circle(x+j*(r*2+12),y,r,night,color(i),1.4);
    glyph(x+j*(r*2+12),y,r*.66,i);
  }
}
function echo(x,y){
  const id=g.save.echo,cd=g.sky.echoCool;
  const h=hit('copy',x-141,y-27,282,54);
  cut(x-141,y-27,282,54,11,h?'#1e4457':'#102840',h?ivory:'#699b9e');
  pair(x-117,y,id,15);
  regular(id===null?"미설정":names[id],x-50,y,18,mint,'left');
  regular("복제",x+110,y,18,ivory);
  box(x-124,y+20,248*clamp(1-cd/delay(g.found),0,1),2,mint);
}
function deck(){
  const s=g.sky,l=s.lab,t=g.t,cur=g.save.cur;
  const a=g.first??(cur!==null?Math.floor(cur/6):null), b=g.first!==null||cur===null?null:cur%6;
  box(0,710,1600,190,gradient(0,710,0,900,'#050c1b00','#060e20fa','#071222'));
  cut(-27,732,1654,205,22,gradient(0,732,0,900,'#142942fa','#071227','#091829'),edge);
  line(800,739,1600,gold);
  for(const x of [410,1190]){
    box(x,736,1.5,164,gradient(0,738,0,900,edge+'00',gold,edge+'00'));
    diamond(x,816,5,gold);
  }
  const left=g.first!==null?"두 번째 문양을 고르세요":cur===null?"문양을 고르세요":g.save.found.includes(cur)?names[cur]:"미지의 마법";
  label(left,37,775,28,ivory,'left',serif,600,0,223);
  if(g.first!==null)small('cancel',"취소",344,774,80);
  else if(cur!==null&&a!==b)small('flip',"순서 바꾸기",322,775,121);
  for(const j of [0,1]){
    const i=j?b:a,y=824+41*j;
    const col=i===null?soft:color(i);
    if(i!==null)glyph(52,y,15,i);else diamond(52,y,13,null,col);
    regular(j?"끝":"첫",90,y,18,col);
    regular(i===null?(j?"명중 효과":"마법 궤적"):seals[i][j?4:2],115,y,19,ivory,'left',89);
    if(i!==null)regular(seals[i][j?5:3],210,y,18,soft,'left',178);
  }
  let over=-1;
  for(let i=0;i<6;i++){
    const x=488+i*125,y=805, locked=i>=g.limit;
    const hover=hit(locked?'locked'+i:'rune'+i,x-56,750,112,138);
    if(hover)over=i;
    const active=g.first===i||(!locked&&hover);
    sealDisk(x,y,i,39,active,locked);
    if(!locked) {
      circle(x-35,y-28,13,night,edge);roman(String(i+1),x-35,y-27,16,ivory,0);
      label(seals[i][0],x,873,23,color(i));
    }else regular('제'+pad([0,0,0,2,4,7][i])+'야',x,872,15,dim);
  }
  if(l){
    btn(g.ready?'fight':'',g.ready?"밤 맞이하기":"먼저 시험 발사",1395,787,269,54,g.ready,23);
    if(g.hasEcho)echo(1395,858);
    else regular("결계를 지키면 다음 밤으로",1395,854,19,gold);
  }else if(g.hasEcho){
    label("메아리별",1395,768,22,gold,'center',serif,700,3);
    echo(1395,822);
    regular("누르고 있는 동안 자동 발사",1395,874,18,soft);
  }else{
    label("왼쪽 결계를 지키세요",1395,793,23,gold);
    regular("하늘을 누르고 있으면 연사",1395,841,22,ivory);
  }
  if(over!==-1){
    const f=seals[over],first=g.first===null;
    tip(over>=g.limit?"제"+pad([0,0,0,2,4,7][over])+"야부터 쓸 수 있는 문양":
      (first?"첫 문양: ":"끝 문양: ")+f[0]+" · "+f[first?2:4]+" · "+f[first?3:5],over>=g.limit?soft:f[1]);
  }else if(g.hover==='copy')tip("현재 마법 복제 · 누르고 있는 동안 약 "+delay(g.found).toFixed(1)+"초마다 추가 발사",mint);
  else if(g.first!==null)tip("끝 문양을 고르세요 · 같은 문양도 가능",color(a));
  else if(cur===null)tip("아래에서 문양 두 개를 고르세요 · 같은 문양도 가능",ivory);
  else if(!g.ready)tip("하늘의 그림자를 겨냥해 누르고 있으면 새 마법 발사",mint);
  else if(g.toast){
    const m=g.toast;place(0,0);c.globalAlpha=Math.min(1,m.time*3,(m.d-m.time)*12+.2);
    const y=l?619:650;
    box(330,y,940,729-y,gradient(330,0,1270,0,'#06122500','#061225e8','#061225ed','#061225e8','#06122500'));
    label(m.head,800,l?654:672,l?28:24,m.col);regular(m.sub,800,l?695:708,l?20:18,ivory);
    end();
  }else if(l){
    tip(g.hasEcho?(g.save.echo===cur?"현재 마법을 복제했어요 · 다른 문양을 골라 함께 발사하세요":
      "누르고 있으면 「"+names[cur]+"」와 메아리별 「"+names[g.save.echo]+"」 발사"):
      g.found===1?"다른 문양을 골라 시험하거나 오른쪽 아래에서 밤을 맞이하세요":
      "하늘을 누르고 있으면 연사 · 마법서에서 발견한 마법을 고를 수 있어요",soft);
  }
}
function tip(text,col){
  box(294,654,1012,67,gradient(294,0,1306,0,'#06122500','#061225ef','#061225f2','#061225ef','#06122500'));
  label(text,800,690,23,col,'center',serif,600,1.25);
}
function play(){
  const {t,sky:s,aim,flash,hurt,snap}=g;
  const id=g.save.cur, col=id===null?mint:color(Math.floor(id/6));
  place(sin(t*111)*(hurt*6+snap*3),cos(t*96)*(hurt*4+snap*2));
  Vista.draw(c,t,s.act,'play');
  place(0,0);
  if(s.ended)c.globalAlpha=g.slow>0?Math.min(1,g.slow*(s.hp?1.8:3)):.12;
  Spark.field(s,t,hurt);
  end();
  if(s.ended&&s.hp&&g.slow){
    const u=1-g.slow;
    place(s.boss?.x??930,s.boss?.y??398);
    glow(0,0,296,gold,sin(u*Math.PI)*.7);
    if(s.boss){
      c.globalAlpha=sin(u*Math.PI);
      Beasts.beast(s.act,t,true);
    }
    Spark.dust(331,u,68,gold,t*.18);
    star(0,0,146*g.slow,ivory);
    end();
  }
  Witch.draw(c,t,{mode:'play',angle:Math.atan2(aim.y-468,aim.x-303),color:col,cast:flash,hurt,act:s.act});
  if(g.hasEcho&&g.save.echo!==null){
    const y=360+cos(t*2)*6,ec=color(g.save.echo%6);
    glow(315,y,40,ec,.43);
    circle(315,y,17,deep,ec);star(315,y,15,ec);
    ray(315,y,22,-1.57,-1.57+tau*clamp(1-s.echoCool/delay(g.found),0,1),ec,2.6);
  }
  end();
  if(hurt)box(0,0,1600,745,gradient(0,0,720,0,'#fb3259'+Math.round(110*hurt).toString(16).padStart(2,'0'),'#fb325900'));
  top();deck();
  if(g.onField&&!g.page&&g.playing&&g.hover!=='stars'){
    const x=g.aim.x,y=g.aim.y;
    if(id!==null&&g.first===null){
      const a=Math.floor(id/6);
      if(a===1){
        const q=Math.atan2(y-468,x-303);
        const sides=id===7?2:1;
        for(let j=-sides;j<=sides;j++)poly([303,468,303+1450*cos(q+.102*j),468+1450*sin(q+.102*j)],null,col+'55',1.4);
      }
      if(a===0||a===3)circle(x,y,a===0?119:id===21?186:144,col+'0b',col+'71',1.3);
      if(a===2||a===5){
        const target=s.near(g.aim,a===2?187:166);
        if(target){
          for(let j=0;j<4;j++){
            const start=j*tau/4+.49;
            ray(target.x,target.y,target.r+12,start,start+.59,col,2.8);
          }
        }
      }
      circle(x,y,21,null,'#ffffff70',1.5);
      ray(x,y,21,-1.57,-1.57+tau*clamp(1-s.cool/cd[a],0,1),col,3);
      for(let j=0;j<4;j++)star(x+cos(t+j*tau/4)*26,y+sin(t+j*tau/4)*26,5,col);
    }
    star(g.pointer.x,g.pointer.y,12,'#ffffff');
  }
  if(g.slow>0)box(0,0,1600,900,(s.hp?'#fff1c6':'#af2b58')+Math.round(82*g.slow).toString(16).padStart(2,'0'));
}

function book(){
  panel(77,56,1446,788);
  label("마법서",171,118,37,ivory,'left',serif,700,4);
  roman('GRIMOIRE',330,120,19,gold,4,'left');
  if(g.freed)small('stars',"별자리 마법 · "+g.save.called.length+' / 4',778,119,258);
  label("발견 · "+g.found+' / 36',1341,120,24,gold);
  icon('close',1460,116,'close');
  line(800,169,1370);
  regular("왼쪽은 첫 문양, 위쪽은 끝 문양. 원하는 칸을 골라 장착하세요.",571,205,20,ivory);
  let chosen=g.entry;
  for(let i=0;i<6;i++){
    const col=i<g.limit?color(i):dim;
    glyph(314+i*121,263,22,i,col);glyph(201,340+i*77,23,i,col);
    for(let j=0;j<6;j++){
      const id=i*6+j,x=314+j*121,y=340+i*77,known=g.save.found.includes(id);
      const locked=Math.max(i,j)>=g.limit;
      const hover=!locked&&hit('spell'+id,x-58,y-35,116,70);
      if(hover)g.entry=chosen=id;
      const current=id===g.save.cur;
      cut(x-58,y-35,116,70,9,hover?'#2c4864':current?'#214653':known?'#142f46':locked?'#071327':'#111e33',hover||current?gold:known?'#5e8ea0':'#354860');
      if(locked)diamond(x,y,4,'#435572');
      else if(known){
        label(names[id],x,y+2,names[id].length>5?17:19,ivory,'center',serif,600,0,106);
        star(x,y-23,5,color(j));
      }else roman('?',x,y+3,25,hover?ivory:soft);
    }
  }
  const a=Math.floor(chosen/6),b=chosen%6,known=g.save.found.includes(chosen);
  const x=1235;
  pair(x-35,245,chosen,29);
  label(known?names[chosen]:"미지의 마법",x,318,30,ivory);
  regular(seals[a][2]+" · "+seals[a][3],x,377,19,color(a));
  regular(seals[b][4]+" · "+seals[b][5],x,418,19,color(b));
  regular(known?notes[chosen]:"골라 발사하면 마법서에 기록됩니다",x,475,18,ivory,'center',420);
  ornament(x,514,354);
  label("공명 기록",x,559,23,gold);
  regular("적에게 남은 「끝 문양」을 겹치면…",x,602,19,ivory);
  for(let k=0;k<3;k++){
    const i=k*2,y=650+k*44;
    pair(x-127,y,i*6+i+1,15);
    label(g.save.rx.includes(k)?Weave.reactions[k]:"미관측",x+29,y+1,20,g.save.rx.includes(k)?mint:dim);
  }
  if(g.hasEcho)regular("마법을 3개 발견할 때마다 메아리별 발사 간격이 짧아집니다",570,788,18,gold);
}
function starPage(){
  panel(176,65,1248,770);
  label("별자리 마법",800,129,36,ivory,'center',serif,700,3);
  icon('close',1360,123,'close');
  small('book',"마법서로",334,125,170);
  regular("내 마법과 메아리별의 문양 네 개가 별자리를 부릅니다.",800,197,22,ivory);
  regular("조건을 채우면 메아리별 첫 발사 때 소환되고, 이후 세 번 발사할 때마다 다시 소환됩니다.",800,239,19,soft);
  for(let i=0;i<4;i++){
    const y=336+i*115,lock=i>=g.freed,matched=i===g.summon;
    line(800,y-57,1085);
    if(lock){
      diamond(326,y,19,null,dim);star(326,y,11,dim);
      label("제"+pad((i+1)*3)+"야 이후",445,y,22,dim,'left');continue;
    }
    place(326,y,.31);Beasts.beast(i,g.t,true);end();
    label(spirits[i],449,y,26,gold,'left');
    regular(Weave.contracts[i][0],656,y-17,22,ivory,'left');
    regular(Weave.contracts[i][1],656,y+21,20,sky,'left');
    regular(matched?"소환 가능":g.save.called.includes(i)?"소환 완료":"미관측",1225,y,21,matched?mint:soft);
  }
  line(800,744,1085);
  regular("내 마법",501,788,20,ivory);pair(597,788,g.save.cur,18);
  regular("메아리별",947,788,20,mint);pair(1030,788,g.save.echo,18);
}
function guide(){
  panel(295,74,1010,752);
  label("별 잇기 안내",800,144,35,ivory,'center',serif,700,3);
  icon('close',1242,137,'close');ornament(800,189,435);
  const rows=[
    ["열두 밤","밤의 그림자가 별자리를 덮었습니다. 문양을 엮어 마법을 만들고,","그림자가 왼쪽 결계에 닿기 전에 물리치세요. 결계는 밤마다 회복됩니다."],
    ["연구","아래 문양 두 개를 고르세요. 첫 문양은 궤적, 끝 문양은 명중 효과를 정합니다.","같은 문양도 고를 수 있어요. 새 마법은 발사하면 마법서에 남아요."],
    ["시전","겨냥한 곳에서 마우스 왼쪽 버튼을 누르고 있으세요. 전투 중에도 바꿀 수 있습니다.","마법서를 열면 시간이 멈추고 마법을 하나 골라 돌아올 수 있어요."],
    ["메아리별","둘째 밤부터는 오른쪽 아래 「복제」로 지금 마법을 기억시킬 수 있어요.","다른 마법을 쏠 때도 함께 발사해요. 끝 문양의 공명을 찾아보세요."]
  ];
  rows.forEach(([h,a,b],i)=>{
    const y=244+i*112;
    glyph(382,y+14,24,[4,2,0,5][i]);
    label(h,432,y+16,24,gold,'left');
    regular(a,573,y,20,ivory,'left',668);regular(b,573,y+37,20,soft,'left',668);
  });
  line(800,670,780);
  regular("1~6: 문양 선택 · X: 순서 바꾸기 · C/우클릭: 복제",800,716,19,sky);
  regular("B: 마법서 · Esc: 취소/메뉴 · M: 음소거 · Enter: 진행",800,761,19,sky);
}
function map(){
  panel(210,114,1180,672);icon('close',1324,177,'close');
  label("열두 밤의 기록",800,183,36,ivory,'center',serif,700,3);
  regular("발견한 마법을 가지고 다시 도전하세요. 금별은 결계를 무사히 지킨 밤입니다.",800,247,20,soft);
  for(let i=0;i<12;i++){
    const x=465+i%3*335,y=337+Math.floor(i/3)*99;
    btn('visit'+i,pad(i+1)+" · "+nights[i][0],x,y,299,61,false,20);
    const full=g.save.best[i]===14;
    diamond(x,y-31,12,night,full?gold:edge);
    if(full) {glow(x,y-31,18,gold,.6);star(x,y-31,12,gold);}
  }
  small('epilogue',"결말 보기",800,722);
}
function panelMenu(){
  g.buttons=[];g.modal=true;
  box(0,0,1600,900,'#01071acc');
  if(g.page==='book')book();
  if(g.page==='stars')starPage();
  if(g.page==='help')guide();
  if(g.page==='map')map();
  if(g.page==='pause'){
    panel(474,131,652,638);icon('close',1067,189,'close');
    label("잠시 쉬기",800,215,35,ivory,'center',serif,700,4);ornament(800,260,315);
    btn('close',"계속하기",800,328,356,56,true);
    btn('help',"게임 방법",800,415,356,54);
    btn('lab',"시험 발사로 돌아가기",800,502,356,54);
    btn('title',"타이틀로",800,589,356,54);
    regular(g.readOnly?"기록을 저장할 수 없습니다":g.save.finish?"자동 저장 · 타이틀에서 밤을 선택할 수 있어요":"자동 저장 · 타이틀에서 이 밤의 시험 발사로 돌아와요",800,686,19);
  }
  if(g.page==='confirm'){
    panel(411,228,778,444);icon('close',1125,288,'close');
    label("처음부터",800,314,34,ivory);
    regular("지금까지의 진행과 마법서 기록을 지우고 첫날 밤부터 시작합니다.",800,393,20,ivory);
    btn('close',"기록 남기기",800,483,323,58,true);
    small('erase',"지우고 시작",800,583,224);
  }
  g.modal=false;
}
function result(){
  g.buttons=[];
  const s=g.sky,n=s.n,win=g.mode==='clear',saved=win&&n%3===2;
  box(0,0,1600,900,'#030c20a8');
  panel(385,100,830,700);
  regular('제'+pad(n+1)+'야',800,161,20,gold);
  if(saved){
    place(800,322,.81);Beasts.beast(s.act,g.t,true);end();
    label(spirits[s.act]+", 하늘로 돌아오다",800,484,34,ivory);
    regular(["뿔끝에서 호숫가의 불빛이 하나씩 깨어난다.","노을빛 바다를 헤엄치는 노래가 먼 눈의 나라까지 닿는다.","날개가 얼음을 털자 그 너머에 작고 어두운 별이 나타났다.","마지막 실을 묶자 밤하늘이 크게 숨을 쉬었다."][s.act],800,528,20,mint);
    regular("별자리 마법을 받았어요 · 단서: 「"+Weave.contracts[s.act][0]+"」",800,567,19,gold);
  }else{
    wreath(800,268,1,g.t);
    label(win?"결계를 지켜냈어요":"결계가 무너졌어요",800,374,40,ivory);
    if(win){
      regular(n===0?"메아리별을 얻었어요. 다음부터 마법 두 개를 함께 쓸 수 있어요.":"다음 밤 · "+nights[n+1][0],800,452,23,mint);
      regular(n===0?"이제 「바람」 문양도 쓸 수 있어요.":nights[n+1][1],800,509,20,ivory);
    }else{
      regular("그림자가 결계를 넘었어요. 발견한 마법은 모두 남아 있어요.",800,454,21,ivory);
      regular(nights[n][1],800,513,20,mint);
    }
  }
  line(800,saved?591:577,560);
  regular("물리친 그림자: "+s.kills+" · 결계: "+s.hp+' / '+s.maxHP+" · 새 마법: "+g.fresh.length+"개",800,615,20,soft);
  if(win)btn('next',n===11?"새벽으로":"다음 밤으로",800,710,313,60,true,25);
  else {btn('lab',"시험 발사로",639,707,255,55);btn('retry',"다시 도전",956,707,255,55,true);}
}
function ending(){
  const t=g.t;
  Vista.draw(c,t,3,'end');
  glow(934,536,590,'#07142a',.91,405);
  glow(934,547,508,'#07142a',.92,413);
  glow(931,412,485,'#07142a',.86,228);
  const curve=u=>[415+1020*u,434-280*sin(u*1.98)+sin(t+u*11)*18];
  const points=[];
  for(let j=0;j<=88;j++)points.push(...curve(j/88));
  poly(points,null,'#ffdfa797',1.4);
  for(let j=0;j<g.found;j++){
    const [x,y]=curve((j*.618+t*.033)%1);
    star(x,y+sin(j*23+t)*28,5+4*sin(4*t+j),ivory);
  }
  for(let i=0;i<4;i++){
    const x=538+265*i,y=194+sin(i*3+t)*25;
    place(x,y,.55);Beasts.beast(i,t,true);end();
  }
  Witch.draw(c,t,{mode:'end',color:'#ffde80'});
  place(0,0);shade('#07142a',8,3);
  label("별을 잇는 마녀",934,370,57,ivory,'center',serif,700,5);ornament(934,430,515);
  label("네 별자리가 하늘로 돌아오고, 긴 밤이 끝나 새벽이 왔다.",934,497,25,ivory);
  label("「자, 오늘 밤은 어떤 문양을 겹쳐 볼까?」",934,550,25,ivory);
  regular("발견한 마법: "+g.found+" / 36 · 공명: "+g.save.rx.length+' / 3',934,623,22,mint);
  end();
  btn('map',"밤을 골라 연구하기",935,707,342,59,true,22);small('title',"타이틀로",935,793);
  icon('sound',1544,54,'sound');
}
function draw(){
  if(g.mode==='title')title();
  else if(g.mode==='end')ending();
  else{
    play();
    if(!g.playing)result();
  }
  if(g.page)panelMenu();
}
window.Screens={draw};
})();
