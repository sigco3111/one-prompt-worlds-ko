// 光の差す水面から遺跡まで。遠景・中景・岩礁を海域ごとに一度だけ描く。
window.Reef = (() => {
  'use strict';
  const {sin,cos,abs,PI,sqrt,pow,floor} = Math;
  const tau = PI*2;
  const colors = [
    // 水面・光・中層・深層・霞・遠山・岩陰・岩・岩上・苔・苔の光・光線
    ['#5ee8df','#edffde','#087fba','#072453','#16bac4','#0c6697','#061f41','#0c3e60','#125d76','#189f9b','#80ecbc','#d8fff4'],
    ['#d8df82','#fffad7','#177f74','#052f41','#5eb895','#13605d','#042032','#0b3942','#0f5d50','#58a65b','#d6e770','#fff9a7'],
    ['#ff9c85','#ffebaf','#954589','#260f4b','#d56588','#6b397b','#210f37','#45204f','#6c305e','#a94361','#ff9876','#ffc38b'],
    ['#1d4399','#3ccae3','#162563','#0c092a','#2254a5','#141e58','#0c0c2a','#171341','#222467','#404aac','#65badd','#58d6ff'],
    ['#282564','#72c7ff','#153677','#030928','#206da2','#122253','#0b1231','#152657','#2d4782','#3d8da3','#b7e7f7','#81f1ff']
  ];
  let c,p,seed,zone=-1,sky,medium,rock,lip,vignette;
  function rand(a=1,b){seed = (Math.imul(1664525,seed)+1013904223)>>>0; const t=seed/4294967296;return b==null?t*a:a+(b-a)*t}
  const pick=a=>a[floor(rand(a.length))];
  function layer(w,h){const surface=document.createElement('canvas');surface.width=w;surface.height=h;c=surface.getContext('2d');c.lineJoin=c.lineCap='round';return surface}
  function shade(g,stops){stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));return g}
  function grad(x,y,u,v,...list){return shade(c.createLinearGradient(x,y,u,v),list)}
  function vertical(a,b,...list){return grad(0,a,0,b,...list)}
  function fill(col){c.fillStyle=col;c.fill()}
  function stroke(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function pts(col,points,w){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(w)stroke(col,w);else fill(col)
  }
  function oval(x,y,w,h,col,r=0){
    c.beginPath();c.ellipse(x,y,w,h,r,0,tau);fill(col)
  }
  function circle(x,y,r,col,w){
    c.beginPath();c.arc(x,y,r,0,tau);stroke(col,w)
  }
  function glow(x,y,r,col,v=1){
    c.save();c.translate(x,y);c.scale(1,v);
    const g=shade(c.createRadialGradient(0,0,0,0,0,r),[col,col.slice(0,7)+'15',col.slice(0,7)+'00']);
    rect(-r,-r,2*r,2*r,g);c.restore()
  }
  function place(x,y,s=1,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)}
  function curve(col,w,x,y,...control){
    c.beginPath();c.moveTo(x,y);
    for(let i=0;i<control.length;i+=6)c.bezierCurveTo(...control.slice(i,i+6));
    if(w)stroke(col,w);else fill(col)
  }
  // 前後の丘の流線と、潮に削られた遠景の柱状の岩
  function hills(y,dist,n,col){
    let a=[-20,1040,-20,y];
    for(let x=0;x<2300;x+=16){
      const v=y+sin(x*.008+n)*dist*.56+sin(x*.014+2*n)*dist*.35+sin(x*.002+n)*90+rand(-6,6);
      a.push(x,v)
    }
    pts(col,[...a,2300,1040])
  }
  function water(){
    rect(0,0,2240,1020,vertical(0,1040,p[0],p[2],p[3]));
    glow(920,103,900,p[1]+(zone>2?'52':'bf'),.64);
    glow(2130,28,650,p[1]+'94',.9);
    glow(400,570,560,p[4]+'87',.73);
    if(zone<3){
      // 斜めから見上げた波紋
      for(let i=0;i<1460;i++){
        const k=rand(),x=rand(2240),y=k*k*237;
        const w=rand(14,170)*(1.1-k*.8),h=rand(2,13)*(1-k*.8);
        c.globalAlpha=(1-k)*rand(.1,.63);
        const col=rand()<.66?p[1]:p[2];
        curve(col,h,x-w/2,y,x-w*.25,y+h,x+w*.23,y-h*1.6,x+w*.5,y+.4*h);
        if(rand()<.35)oval(x-w*.33,y+rand(3,8),rand(3,31),h*.3,p[1])
      }
      c.globalAlpha=1;glow(930,6,490,p[1]+'ee',.34)
    }
    if(zone===4)aurora();
    hills(500,122,2,vertical(300,820,p[4]+'30',p[4]+'af'));
    for(let i=0;i<65;i++){
      const x=rand(2240),y=rand(442,724)+125*sin(x*.011),r=rand(20,123);
      place(x,y);c.scale(r/80,1);
      const col=vertical(0,550,p[5]+'40',p[5]+'bb');
      pts(col,[-74,630,-54,215,-65,145,-46,124,-48,47,-31,33,-25,8,12,-6,42,14,38,52,58,75,65,258,76,262,97,640]);
      if(zone===0||zone===3){
        for(let l=0;l<4;l++){
          const x=rand(-25,25),v=rand(-54,-14);
          pts(col,[x,v,0,24],6);oval(x,v,rand(20,52),rand(6,12),col)
        }
      }
      c.restore()
    }
    hills(670,175,9,vertical(490,1000,p[5]+'9b',p[5]+'ff'));
    hills(814,90,4,vertical(670,1000,p[4]+'bc',p[2]));
    // 海底の砂紋
    for(let i=0;i<345;i++){
      let x=rand(2200),y=rand(810,1030),w=rand(40,191);
      curve(p[11]+'10',rand(1,9),x,y,x+w*.3,y-19,x+w*.6,y+9,x+w,y-8)
    }
    if(zone===1)for(let j=0;j<40;j++){
      const x=rand(2220);
      c.globalAlpha=.29;
      kelp(x,rand(650,1070),rand(250,1030),true);
      c.globalAlpha=1
    }
    if(zone===4){
      for(let i=0;i<4;i++)ruin(i*680-80,760+108*sin(i*7),.7,true);
      for(let i=0;i<710;i++)oval(rand(2240),rand(860),rand(.5,1.7),rand(.5,1.7),pick(['#ffffff88','#82fff8aa']))
    }
    // 水を透かした扇状の光
    c.globalCompositeOperation='screen';
    for(let i=0;i<100;i++){
      const x=rand(2650)-200,w=rand(5,95),dx=(x-1190)*.68-280;
      const y=rand(470,1110),a=(zone>2?.45:1)*rand(.014,.11);
      c.globalAlpha=a;
      pts(vertical(0,y,p[11],p[11]+'00'),[x,-2,x+w,-2,x+dx+w*1.9,y,x+dx,y]);
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    if(zone===0){
      glow(873,47,532,'#fffed5bf',.49);
      for(let k=0;k<3;k++){
        const x=[183,807,1668][k];
        for(let i=0;i<22;i++){
          const u=x+189*randomAt(k*95+i),w=3+24*randomAt(i*7+27);
          const slant=(u-1260)*.73;
          const h=322+randomAt(i*34)*617;
          pts(vertical(0,h,p[1]+'25',p[1]+'00'),[u,0,u+w,0,u+w*2+slant,h,u+slant,h])
        }
      }
    }
    for(let i=0;i<1100;i++){
      const r=rand(.35,1.88);oval(rand(2240),rand(1020),r,r,p[11]+'56')
    }
  }
  function aurora(){
    for(let j=0;j<3;j++){
      const col=['#7bffd7','#8ad9ff','#b493fc'][j];
      for(let x=-3;x<=2243;x+=4){
        const h=185+80*sin(.009*x+2*j)+95*sin(.004*x+1.6*j)+j*80;
        c.globalAlpha=(.4+.3*sin(.02*x+j)+rand(.14))*.54;
        pts(vertical(h,h-340,col,col+'00'),[x,h,x+5,h+1,x+82,h-340,x+71,h-340])
      }
    }
    c.globalAlpha=1
  }
  // うねる海藻。茎から各葉の主脈と、その左右で異なる明度の葉身を描く。
  function leaf(x,y,dx,dy,width,col,lit,bend=1){
    const len=Math.hypot(dx,dy);
    place(x,y,1,Math.atan2(dy,dx)+PI/2);
    const w=width*bend;
    curve(col,0,0,0,-1.4*w,-len*.35,1.2*w,-len*.77,0,-len,w*.35,-len*.64,1.36*w,-len*.3,0,0);
    curve(lit,0,0,0,-w*.5,-len*.34,w*.94,-len*.68,0,-len,1.35*w,-len*.74,w*1.35,-len*.37,0,0);
    c.restore()
  }
  function kelp(x,y,h,far=false){
    const s=rand(.74,1.5),phase=rand(tau),a=rand(20,65),stem=[],
      body=far?'#19665548':vertical(y-h,y,'#8bbc48','#2a854b','#114341'),
      rim=far?'#9aca5c26':vertical(y-h,y,'#e5ee77','#76bc41','#2f8340');
    for(let d=0;d<h;d+=28*s){
      let u=x+a*sin(d*.007+phase)+d*.065,v=y-d;
      stem.push(u,v);
      const sign=stem.length%4===0?-1:1;
      const l=rand(.44,1.25)*(1-.72*d/h)*s;
      leaf(u,v,sign*l*rand(54,135),-rand(92,178)*s,rand(25,52)*l,body,rim,sign);
      if(!far&&rand()<.35){
        const r=rand(5,11);
        oval(u+9,v-2,r,r*1.48,'#c1983a',.42);oval(u+8,v-7,r*.6,r*.8,'#f7da50',.42);
        oval(u+11,v-9,r*.23,r*.5,'#fdffc7',.42)
      }
    }
    pts(body,stem,far?6:12*s);pts(rim,stem,far?2:3*s)
  }
  function seagrass(x,y,h,special=false){
    for(let j=0;j<11;j++){
      const l=h*rand(.4,1.13),dx=(j-5)*l*.17;
      leaf(x+rand(-9,9),y,dx,-l+abs(dx)*.59,rand(.07,.22)*l,
        special?p[6]:rand()<.5?p[8]:p[7],special?p[7]:rand()<.6?p[9]:p[10],rand()<.5?-1:1)
    }
  }
  // 扇状のミドリイシ
  function antlers(x,y,s,shadeIndex=0,angle=0){
    const [base,body,tip]=[
      ['#953858','#ed6961','#ffd797'],['#2e5688','#5f8ed0','#9affef'],
      ['#612451','#ba3c73','#ff9085'],['#784628','#f3a12d','#fff09d'],
      [p[7],p[8],p[9]],['#252a72','#6660b6','#7cf6ff']
    ][shadeIndex];
    place(x,y,s,angle);
    function fork(x,y,angle,r,n){
      const v=rand(22,46)*(n*.18+.35);
      const u=x+v*sin(angle),w=y-v*cos(angle);
      pts(base,[x,y,u,w],r+2);pts(body,[x-1,y-1,u-1,w-1],r);
      if(n>0){
        fork(u,w,angle*.7+rand(-.52,.52),r*.72,n-1);
        fork(u,w,angle*.83+pick([1,-1])*rand(.38,.94),r*.59,n-1)
      }else oval(u-1,w-1,r*.63,r*.71,tip)
    }
    fork(1,0,-1,14,3);fork(3,0,.8,15,3);fork(0,0,-.1,17,4);
    c.restore()
  }
  function pipes(x,y,s){
    place(x,y,s);
    const [a,b,d]=pick([['#552066','#b35eb7','#efb7e7'],['#862a53','#e4556d','#ffc882'],['#a83e29','#ff964d','#ffefa4']]);
    for(let i=0;i<8;i++){
      place(rand(-21,21),0,rand(.44,1.23),rand(-.7,.7));
      let h=rand(41,88),r=rand(9,18);
      pts(grad(-r,0,r,0,a,b,b,a),[-r*.61,1,-r,-h,r,-h,r*.67,1]);
      oval(0,-h,r,r*.49,d);oval(0,-h+.8,r*.73,r*.31,a);
      for(let j=0;j<6;j++)oval(rand(-r*.75,r*.66),rand(-h+9,0),1.2,1.2,d);
      c.restore()
    }
    c.restore()
  }
  function shelves(x,y,s,hue=0){
    place(x,y,s);
    const [a,b,d]=[['#853749','#eb7055','#ffd999'],['#99572d','#ffc844','#fff3b8'],[p[7],p[8],p[9]]][hue];
    pts(a,[0,10,0,-74],9);
    for(let j=0;j<5;j++){
      const u=rand(-27,27),v=-j*18-8,r=rand(31,64);
      pts(a,[u,v,0,v+29],7);
      oval(u,v,r,r*.23,a);
      oval(u,v-4,r,r*.18,d);
      for(let m=0;m<21;m++){
        const theta=rand(tau),rad=rand(.1,.88);
        oval(u+cos(theta)*r*rad,v-4+sin(theta)*r*.16*rad,rand(5,12),rand(2,5),b)
      }
    }
    c.restore()
  }
  // 帆布の裂け目と、甲板からはみ出した古い肋骨
  function wreck(x,y,s){
    place(x,y,s,.167);
    const timber='#542448',shade='#341938',gold='#ea8264',lit='#b35355';
    const planks=vertical(-30,258,'#873d55','#512244','#341835');
    const rail=[-523,-88,-366,-48,-342,-15,-191,1,142,1,266,-17,326,-64,452,-80];
    for(let i=0;i<3;i++){
      const x=[-252,-28,210][i],h=[318,478,262][i];
      pts(timber,[x-12,24,x-7,-h,x+5,-h-16,x+14,26]);pts(lit,[x-10,23,x-5,-h],3);
      for(let j=0;j<4;j++){
        const t=x+(j-1.5)*116;
        curve(timber,2,x,-h,x+3,-h*.72,(x+t)/2,-145,t,12)
      }
      curve(timber,3,x,-h,x-20,-h*.51,x-180,-h*.43,x-320,-27);
      const w=i===1?127:89;
      for(let row=0;row<(i===1?2:1);row++){
        const a=-h+45+row*181,b=a+rand(109,167);
        pts(timber,[x-w-15,a-11,x+w+16,a-4],10);pts(lit,[x-w-15,a-15,x+w+16,a-8],3);
        const sail=[x-w,a-6,x+w,a+1,x+w-20,a+46,x+w*.74,b-19];
        for(let k=0;k<22;k++){
          const v=k/21;
          sail.push(x+w*(.74-v*1.86),b+15*sin(v*PI)-rand(11,rand()>.76?103:26))
        }
        sail.push(x-w*1.23,a+65);
        pts(grad(x-w,a,x+w,b,'#ffbb98b8','#c76c78ba','#934968c0'),sail);
        pts('#ffcca694',[x-w,a,x+w,a+4],4);
        curve('#ffcca655',3,x-w*.5,a,x-w*.84,a+44,x-w*.61,b-66,x-w*.6,b-15)
      }
      pts(timber,[x-36,-h+15,x-42,-h-8,x+42,-h-8,x+31,-h+15]);
      pts(gold,[x-42,-h-9,x+42,-h-9],3)
    }
    curve('#ed7758',0,-30,-477,-108,-441,-145,-511,-219,-449,-144,-479,-140,-398,-26,-444);
    pts(timber,[-466,-56,-631,-142],13);pts(lit,[-461,-60,-631,-148],3);
    pts(planks,[...rail,420,163,335,225,-362,228,-454,122]);
    for(let i=0;i<12;i++){
      const h=6+i*16;
      curve('#2810346e',2,-495+h*.6,h-37,-335,h+49,205,h+79,431-h*.09,h-35)
    }
    for(let j=0;j<26;j++){
      const x=j*32-407,y=53-.00041*x*x;
      pts(timber,[x,y+12,x*.89,220],15);pts('#c95d5559',[x-7,y+13,x*.89-7,220],2);
      if(j%2===0){
        oval(x,y+33,13,13,shade);circle(x,y+33,13,gold,2);oval(x-3,y+38,7,2.6,'#ffac7977')
      }
    }
    for(let i=2;i<rail.length;i+=2){
      for(let j=0;j<rail[i]-rail[i-2];j+=20){
        const a=rail[i-2]+j,b=rail[i-1]+j/(rail[i]-rail[i-2])*(rail[i+1]-rail[i-1]);
        if(rand()>.15)pts(timber,[a,b,a-3,b-25],5)
      }
    }
    pts(timber,rail,14);pts(gold,rail,4);
    pts(timber,rail.map((v,i)=>i%2?v-23:v-2),5);
    const cabin=[298,-67,297,-134,413,-138,443,-77];
    pts(shade,cabin);
    pts(lit,[279,-135,312,-162,416,-161,438,-135]);
    pts(gold,[279,-135,442,-135],4);
    for(let i=0;i<4;i++)rect(312+i*25,-118,15,21,i===1?'#ffcf8c':'#a1525d');
    glow(343,-105,67,'#ff99478a');
    for(let i=0;i<19;i++){
      const x=rand(-455,401),y=9-.00045*x*x;
      if(rand()>.5)antlers(x,y,rand(.21,.48),pick([0,2,4]),rand(-.4,.5));
      else seagrass(x,y,rand(34,95))
    }
    c.restore()
  }
  // 深海の茸は放射状のひだの間が光る
  function mushroom(x,y,s,a=0,hue=0){
    place(x,y,s,a);
    const [mid,tip,edge]=[['#1179ab','#6dffff','#cffffa'],['#803ba7','#ee8cff','#fff3fa'],['#5142b6','#82aaff','#ecdfff']][hue];
    glow(0,-192,228,mid+'70',.87);
    curve(grad(-37,0,49,0,mid,'#2a235f',mid,tip),0,-36,4,38,-99,-31,-129,-29,-181,-13,-171,22,-176,38,-182,33,-106,51,-52,18,4);
    for(let i=0;i<15;i++){
      const x=rand(-119,119),w=rand(2,7),v=rand(-156,-36);
      curve(tip+'88',rand(.9,2.7),x,-170,x-24,-121,x+28,v-46,x+4,v);
      oval(x+4,v,w*.51,w,tip);glow(x+4,v,w*3.6,tip+'7a')
    }
    oval(0,-176,141,31,mid);
    for(let i=-125;i<=125;i+=9){
      const v=-176+sqrt(1-(i/141)**2)*30;
      curve(tip+'99',2,0,-179,i*.45,-185,i*.7,v+2,i,v)
    }
    curve(vertical(-303,-149,tip,mid,'#312074'),0,-142,-175,-124,-325,103,-334,142,-175,100,-160,-88,-148,-142,-175);
    for(let i=0;i<89;i++){
      const u=rand(-122,122),v=rand(-278,-171);
      if(v<-276+.0059*u*u)continue;
      const d=rand(1,6);
      oval(u,v,d,d*.62,tip+'9a',u*.006);
      if(rand()<.24)oval(u,v,d*.38,d*.29,edge)
    }
    curve(tip,8,-140,-176,-81,-153,92,-157,140,-176);
    curve(edge,2,-140,-178,-81,-155,92,-159,140,-178);
    glow(0,-167,203,tip+'50',.19);c.restore()
  }
  function crystal(x,y,h){
    place(x,y,h/111,rand(-.7,.7));
    const q=zone===4?'#fff5ce':'#52f8ff';
    pts(vertical(-112,0,q,p[8]),[-17,0,-18,-76,4,-111,17,-74,10,0]);
    pts('#21107477',[4,-111,17,-74,10,0,0,0]);
    pts(q,[-16,-9,-18,-76,4,-111],1.7);glow(4,-96,50,q+'49');c.restore()
  }
  function column(x,y,h,w,broken=false){
    place(x,y);
    const lit='#a8d5e3',face='#7399bf',shade='#3c528a';
    rect(-w*.5,-h,w,h,grad(-w*.5,0,w*.5,0,lit,face,shade,shade));
    for(let i=0;i<6;i++)rect(w*(i*.15-.41),-h,w*.059,h,'#152c633b');
    for(let i=1;i<=3;i++){
      rect(-w*.5,-h*i/4,w,3,'#172a64aa');
      rect(-w*.5,-h*i/4+3,w,1,lit)
    }
    if(broken){
      pts(face,[-w*.5,-h,-w*.5,-h-23,-w*.31,-h-17,-w*.1,-h-24,w*.5,-h+12,w*.5,-h+16]);
      pts(lit,[-w*.5,-h-24,-w*.31,-h-18,-w*.1,-h-25,w*.49,-h+12],3)
    }
    for(let i=0;i<(broken?1:2);i++){
      for(let j=0;j<3;j++){
        const a=(.78-j*.12)*w,b=i===0?-w*.22*(j+1):-h+w*.22*j;
        rect(-a,b,a*2,w*.22,grad(-a,0,a,0,lit,face,shade));
        rect(-a,b,a*2,2.2,'#ddfcfa');rect(-a,b+w*.22-3,2*a,3,'#24376bab')
      }
    }
    c.restore()
  }
  function ruin(x,y,s,far=false){
    place(x,y,s);
    c.globalAlpha*=far?.18:.71;
    for(let i=0;i<6;i++){
      const w=580-i*22;
      rect(-w,44-i*21,w*2,21,vertical(44-i*21,65-i*21,'#567baa','#253970'));
      rect(-w,43-i*21,2*w,3,'#d2f8ef')
    }
    for(let i=-4;i<=4;i++){
      if(abs(i)<2)continue;
      const h=abs(i)===2?462:rand(136,364);
      place(i*110,-63,1,abs(i)>2?rand(-.19,.14):0);
      column(0,0,h,56,abs(i)>2);c.restore()
    }
    if(!far){
      const y=-423;
      glow(0,y,459,'#62d5ff5c');
      for(let r of [144,156,190]){
        circle(0,y,r,'#d8fff8aa',2);
        circle(0,y,r+3,'#f4c17f88',1)
      }
      for(let i=0;i<48;i++){
        place(0,y,1,tau*i/48);
        pts('#ffe6accc',[0,162,0,i%3?172:185],i%3?1:3);
        if(i%8===0){
          pts('#8fcfff',[-11,190,0,173,11,190,0,213]);
          pts('#fff1cd',[-11,190,0,173,11,190,0,213,-11,190],2)
        }
        c.restore()
      }
      glow(0,y,135,'#e8ffffee');
      oval(0,y,54,54,'#dbfff9');oval(0,y,46,46,'#8ed6ec');
      for(let i=-1;i<=1;i++){
        place(0,y,1,i*PI/3);
        c.beginPath();c.ellipse(0,0,123,39,0,0,tau);stroke('#fff3bcbb',2);
        oval(123,0,6,6,'#fff7e8');c.restore()
      }
      for(let k=-1;k<=1;k+=2)for(let i=0;i<3;i++){
        const x=k*(127-i*31);
        rect(x-k*23,-65-i*34,k*46,33,'#608dba');
        rect(x-k*23,-65-i*34,k*46,3,'#9ff5ff')
      }
    }
    c.restore()
  }
  // 傾いた板状の岩と三角の割れ目を重ね、水平な上面にのみ光を残す
  function slab(x,y,w,h,lit=true){
    place(x,y,1,rand(-.2,.2));
    c.scale(w/100,h/100);
    const u=rand(-40,42),l=rand(-10,5),r=rand(-13,5);
    pts(vertical(-3,105,p[7],p[6]),[-88,l+12,-67,l,u,-14,78,r,100,22,84,68,44,95,-45,99,-100,37]);
    pts(p[6]+'98',[u,-14,78,r,100,22,84,68,44,95,20,35]);
    pts(p[8],[-82,l+11,-67,l,u,-14,78,r,98,19,21,9,-14,17]);
    pts(p[7],[-100,37,-88,l+12,-15,17,-43,33,-61,26,-73,51]);
    pts(p[8]+'9d',[-100,37,-88,l+12,-55,l+14,-60,23,-74,21]);
    pts(p[6]+'cf',[u-26,9,u+5,21,u-11,37,u-15,66,u-18,31,u-4,22]);
    if(lit){
      pts(p[9],[-89,l+6,-63,l-3,u,-17,70,r-3,89,r+11,35,6,12,2,-45,11]);
      pts(p[10]+'b0',[-89,l+6,-63,l-3,u,-17,70,r-3,u+6,-10,-44,l+4]);
      for(let k=0;k<13;k++){
        const xx=rand(-79,81);
        oval(xx,-6+abs(xx)*.12,rand(3,14),rand(2,9)*Math.min(.9,w/h),pick([p[9],p[10]+'a0',p[8]+'6e']))
      }
    }
    c.restore()
  }
  function garden(x,y,r,kind=0){
    if(kind===1){
      seagrass(x,y,r*.81);
      if(rand()<.74)shelves(x,y,r/170,2);
      return
    }
    switch(zone){
      case 0:
      case 2:{
        let choice=rand();
        if(choice<.24)pipes(x,y,r/82);
        else if(choice<.63)antlers(x,y,r/136,zone===2?pick([0,2,3]):pick([0,0,1,2,3]),rand(-.46,.46));
        else if(choice<.82)shelves(x,y,r/118,rand()<.48?0:1);
        else seagrass(x,y,r);
        break
      }
      case 1:
        if(rand()<.16)antlers(x,y,r/155,3);
        else seagrass(x,y,r*1.49);
        break;
      case 3:
        if(rand()<.39)mushroom(x,y,r/198,rand(-.45,.45),pick([0,1,2]));
        else if(rand()<.46)antlers(x,y,r/144,5,rand(-.47,.47));
        else for(let j=0;j<6;j++)crystal(x+rand(-18,18),y,r*rand(.38,1.03));
        break;
      case 4:
        if(rand()<.5)antlers(x,y,r/130,pick([4,5,1]),rand(-.47,.47));
        else if(rand()<.51)seagrass(x,y,r);
        else for(let j=0;j<4;j++)crystal(x+rand(-18,18),y,r*rand(.38,1.03));
        break
    }
  }
  function ridge(x,y,w,height,kind=0){
    for(let i=0;i<3;i++){
      const t=rand(.41,.79);
      slab(x+rand(-.61,.61)*w,y+rand(0,.42)*height,w*t,height*.92,false)
    }
    for(let i=0;i<6;i++){
      const a=rand(-.8,.8);
      garden(x+w*a,y+abs(a)*height*.21,rand(.42,.94)*Math.min(w,194),kind)
    }
    slab(x,y,w,height);
    for(let j=0;j<6;j++){
      const z=rand(-.92,.92);
      slab(x+w*z,y+height*rand(.11,.62),w*rand(.15,.47),height*rand(.31,.6),j%2===0)
    }
    if(kind===0)for(let i=0;i<6;i++){
      const a=rand(-.78,.78);
      garden(x+w*a,y+rand(-.06,.09)*height,rand(.22,.62)*Math.min(195,w),kind)
    }
  }
  function middle(){
    for(let x=0;x<3460;x+=235){
      let y=964+111*sin(x*.008+zone)+rand(-83,76);
      if(zone===0 && x>925 && x<1810)y+=152;
      if(zone===0 && x>2250 && x<2650)y+=139;
      if(zone===4)y+=125;
      ridge(x,y,204,575,1)
    }
    if(zone===0){
      for(const x of [193,657,2010,3200])ridge(x,rand(685,880),233,740,1);
      for(let i=-6;i<=6;i++){
        const a=i*PI/12;
        slab(2450+345*sin(a),968-408*cos(a),116,172);
        if(i%2===0)garden(2450+345*sin(a),932-408*cos(a),117)
      }
      for(let i=0;i<6;i++){
        const x=i<3?2110:2800;
        ridge(x+rand(-69,69),869+rand(-32,99),165,460,1)
      }
      ridge(2450,513,173,124)
    }
    if(zone===1){
      for(let x of [71,518,953,1210,2165,2644,3024,3184]){
        for(let j=0;j<4;j++)kelp(x+rand(-118,111),1190,rand(593,1430));
        ridge(x,939,201,465)
      }
      glow(1430,320,591,'#fffab96f');
      // 螺旋になって浮かぶ琥珀の房
      for(let i=0;i<17;i++){
        const x=1410+87*sin(i*.56),y=880-29*i,s=rand(11,27);
        curve('#96bf55',4,x,y,1340,y+15,1430,y+58,1350,y+78);
        glow(x,y,91,'#ffef9788');
        oval(x,y,s*.73,s,'#cf842a',-.34);
        oval(x-1,y-5,s*.65,s*.79,'#ffcd40',-.34);
        oval(x-2,y-8,s*.42,s*.6,'#fff186',-.34);
        oval(x-6,y-11,s*.21,s*.33,'#ffffd9',-.34)
      }
    }
    if(zone===2){
      wreck(1710,847,1.14);
      for(let x of [570,2830]){
        place(x,0,1,.17);
        for(let i=0;i<48;i++){
          c.beginPath();c.ellipse(20*sin(i*.18),i*26,5+(i%2)*6,18,0,0,tau);stroke('#61284c',6)
        }
        c.restore()
      }
      wreck(2992,1089,.56)
    }
    if(zone===3){
      for(let x=0;x<=3470;x+=235){
        place(x,-30+rand(-8,78),1,PI);
        slab(0,0,226,291);
        for(let i=0;i<6;i++)crystal(rand(-191,140),-10,rand(39,190));
        c.restore()
      }
      for(let x of [180,605,904,1492,2287,2800,3174]){
        const y=rand(947,1090);
        for(let j=0;j<6;j++)mushroom(x+rand(-159,155),y,rand(.36,1.53),rand(-.36,.36),pick([0,1,2]));
        ridge(x,y,156,484)
      }
      mushroom(2340,881,1.99,.095);mushroom(2525,956,1.2,-.25,1)
    }
    if(zone===4){
      ruin(1640,1058,1.08);
      for(let x of [92,258,534,2818,3034,3221]){
        place(x,1198,1,rand(-.29,.29));column(0,0,rand(650,1045),rand(73,132),true);c.restore()
      }
    }
    // 距離による青かぶり
    c.globalCompositeOperation='source-atop';
    rect(0,0,3280,1300,vertical(0,1300,p[2]+'ad',p[2]+['77','92','54','5d','45'][zone],p[2]+'62'));
    c.globalCompositeOperation='source-over'
  }
  function near(){
    const clusters=[
      [[0,557,232],[327,910,171],[909,890,189],[2234,898,238],[3430,958,163],[3820,618,235]],
      [[36,844,236],[680,928,183],[2680,853,165],[3810,671,231]],
      [[31,901,201],[805,1048,194],[2958,1100,199],[3821,829,255]],
      [[77,794,175],[1383,906,172],[3266,1023,199],[3840,691,173]],
      [[0,671,221],[931,988,164],[2912,1021,231],[3783,860,192]]
    ][zone];
    for(const [x,y,w] of clusters){
      if(zone===1){
        kelp(x-69,y,rand(430,766));kelp(x,y,rand(340,642))
      }
      if(zone===3)mushroom(x,y+20,1.04,.25,1);
      slab(x,y+33,w*1.14,790,false);ridge(x,y,w,528);
      ridge(x+pick([-1,1])*w*.93,y+218,w*.89,463)
    }
    for(let x=-50;x<=3960;x+=236){
      const y=1358+43*sin(x*.006+zone)+rand(-22,45);
      ridge(x,y,152,284)
    }
    c.globalCompositeOperation='source-atop';
    rect(0,0,3840,1440,vertical(400,1440,p[3]+'1c',p[3]+(zone===1?'58':'3a'),p[3]+'68'));
    c.globalCompositeOperation='source-over';
    if(zone===0){
      for(let x of [275,885,2206,3627]){
        const y=x===275?1058:x===3627?768:908;
        seagrass(x,y,245);
        if(x===275||x===3627){
          fan(x-92,y,.91,-.51);shelves(x+16,y,.85,1);pipes(x-59,y+43,1.17);
          continue
        }
        fan(x+58,y+13,1.15,.11);
        seagrass(x-108,y+25,243);
        antlers(x-96,y+28,1.05,3,-.21);
        fan(x-128,y+37,.76,-.26);
        pipes(x+107,y+12,1.18);shelves(x+4,y+50,1.21,1);
        slab(x+45,y+72,170,118,false);
        antlers(x-33,y+88,.61,1);
        pipes(x+172,y+61,.91);
        seagrass(x+221,y+113,124);antlers(x+151,y+131,.58,0,.63)
      }
    }
    // 潮が砂を舞い上げる低い場所。明るい砂地を通ってから、手前の岩陰に沈む。
    rect(0,835,3840,605,vertical(835,1440,p[3]+'00',p[3]+'41',p[5]+'8e',p[3]+'20',p[6]+'32'));
    const glint=[p[10],p[10],p[11],p[11],p[10]][zone];
    for(let i=0;i<1450;i++){
      const x=rand(3840), y=rand(929,1440),r=rand(.43,1.78);
      oval(x,y,r,r*.74,glint+'45')
    }
    for(const x of [850,2140,3210]){
      const y=x===850?1205:x===2140?1225:1165;
      glow(x,y,422,p[2]+'ca',.64);
      glow(x,y+27,369,glint+'28',.19);
      for(let i=0;i<71;i++){
        const u=rand(-1,1),a=x+u*253,b=y+rand(8,77-52*u*u);
        oval(a,b,rand(3,24),rand(.75,2.2),glint+'29',rand(-.04,.08))
      }
    }
  }
  function fan(x,y,s,a){
    place(x,y,s,a);
    const hot=vertical(-231,0,'#ff9582','#f24a4e','#9f2243');
    const branches=[];
    function branch(x,y,l,u,n){
      const v=x+l*sin(u),w=y-l*cos(u);
      branches.push([x,y,x+l*.72*sin(u+.28),y-l*.43,v-3,w+9,v,w,n]);
      if(n===0)return;
      branch(v,w,l*rand(.56,.91),u*.67+rand(-.53,.51),n-1);
      branch(v,w,l*rand(.54,.83),u*.64+rand(.43,1.05)*pick([-1,1]),n-1)
    }
    for(let i=-3;i<=3;i++)branch(rand(-9,9),0,rand(46,62),i*.42,5);
    for(let pass=0;pass<2;pass++){
      for(let [x,y,u,v,q,z,r,h,k] of branches){
        curve(pass?hot:'#802344',2+k*1.9+(pass?0:2),x,y,u,v,q,z,r,h);
        if(pass===1&&k===0&&rand()<.8)oval(r,h-1,1.66,2.18,pick(['#ffcc7a','#fff9a7','#ffb77b']))
      }
    }
    c.restore()
  }
  function cache(id){
    zone=id;seed=4912+id*137;p=colors[id];
    for(let surface of [sky,medium,rock,lip,vignette])if(surface)surface.width=0;
    sky=layer(2240,1020);water();
    medium=layer(3280,1300);middle();
    rock=layer(3840,1440);near();
    lip=layer(1540,175);
    for(let j=0;j<47;j++){
      const x=rand(1540),s=118+67*cos(x*.009);
      if(j%3===0)antlers(x,188,s/162,4,rand(-.35,.35));
      else seagrass(x,184,s,true)
    }
    c.globalCompositeOperation='source-atop';rect(0,0,1540,175,p[6]+'b2');
    vignette=layer(1280,720);
    const fade=c.createRadialGradient(640,320,334,640,320,855);
    fade.addColorStop(0,p[6]+'00');fade.addColorStop(1,p[6]+'72');
    rect(0,0,1280,720,fade);
    c=null
  }
  const randomAt=i=>{const a=sin(73.92*i+8.839)*1742.772;return a-floor(a)};
  const motes=Array.from({length:320},(_,i)=>[randomAt(i),randomAt(i+324),randomAt(i+751),randomAt(i+1174)]);
  // 背景の割れ目からときどき気泡が連なって上がる。
  function springs(x,y,t){
    for(let i=0;i<7;i++){
      const u=148+i*553-x,v=1080+120*sin(i*5)-y;
      if(u<-44||u>1324)continue;
      for(let j=0;j<11;j++){
        const [a,b,d,g]=motes[i*12+j];
        const life=(t*(.066+a*.049)+b+i*.4)%1;
        const cy=v-life*961;
        if(cy<-15||cy>735)continue;
        const cx=u+29*sin(life*6+5*i)+11*cos(27*life+2)+d*30;
        const r=1.55+(2+4*life)*g;
        c.globalAlpha=.64*sin(life*PI);
        oval(cx,cy,r,r,p[11]+'26');
        circle(cx,cy,r,p[11]+'bc',.9);
        oval(cx-r*.41,cy-r*.51,r*.32,r*.16,'#fbffff',-.57)
      }
    }
  }
  function draw(ctx,id,x,y,t){
    if(zone!==id)cache(id);
    c=ctx;c.save();
    // 水平方向の比率は各レイヤーの余白に合わせ、画素単位で転写する。
    c.drawImage(sky,Math.round(-.375*x),Math.round(-y*5/12));
    c.drawImage(medium,Math.round(-x*2000/2560),Math.round(-y*580/720));
    c.drawImage(rock,Math.round(-x),Math.round(-y));
    // 切れ切れの光がゆらぐ
    const shift=x*.46;
    c.globalCompositeOperation='screen';
    const beam=vertical(0,803,p[11]+'25',p[11]+'00');
    for(let i=0;i<23;i++){
      const u=i*130-158-shift+35*sin(.43*t+i*671);
      const dx=-247+240*sin(i*14.217)+33*sin(.17*t+i);
      c.globalAlpha=(.37+.28*sin(t*.73+i*124))*(zone>2?.51:1);
      pts(beam,[u+31,-1,u,-1,u+dx,803,u+dx+80,803])
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    for(let i=0;i<160;i++){
      const [u,v,w,q]=motes[i];
      const ox=(u*1660-x*.78+t*(4+w*2)+4300)%1530-128+sin(i+t*.6)*16;
      const oy=((v*1100-y*.78-t*(4+q*5))%900+900)%900-84;
      const r=1.03+w*1.05;
      if(ox<0||ox>1280||oy<0||oy>720)continue;
      c.globalAlpha=.36+.32*sin(t*1.8+i);
      oval(ox,oy,r,r,p[11])
    }
    springs(x,y,t);
    c.restore();c=null
  }
  function front(ctx,id,x,y,t){
    if(zone!==id)cache(id);
    c=ctx;c.save();
    c.drawImage(vignette,0,0);
    c.globalAlpha=.84;
    c.drawImage(lip,-130-120*sin(x*.008)+6*sin(t*.52),631+22*sin(.008*x)-y*.038+5*sin(.44*t));
    for(let i=160;i<320;i++){
      const [u,v,w,q]=motes[i];
      const ox=((u*4280-x*1.08+t*(4+w*2))%1940+1940)%1940-317+sin(i+t*1.31)*11;
      const oy=((v*810-y*1.1-t*(14+q*31))%900+900)%900-84;
      if(ox<0||ox>1280||oy<0||oy>720)continue;
      c.globalAlpha=.54+.28*sin(t*2+i);
      const r=1.1+w**3*5;
      if(i%5===0){
        circle(ox,oy,r,p[11]+'76',.95);
        oval(ox-r*.43,oy-r*.48,r*.37,r*.19,p[11],-.6)
      }else{
        oval(ox,oy,r*.52,r*.52,p[11]+'9c');
        if(r>3)oval(ox,oy,r*1.5,r*1.5,p[11]+'19')
      }
    }
    c.restore();c=null
  }
  return {draw,front}
})();
