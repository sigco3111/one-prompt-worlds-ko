// 空、風景、前景の順に版を重ねる。空気の色は場面別、石造建築や植物の筆致は共通。
(() => {
  'use strict';
  const {brush,surface,tau}=Atelier;
  const {sin,cos,abs,exp,floor,pow,max,min}=Math;
  const W=1440,H=810,field=document.getElementById('scenery');
  let moving=()=>{};
  // 格子の濃淡を補間して雲と銀河に使う。外部のテクスチャは一切必要ない。
  function clouds(b,kind){
    const {c,rnd}=b,w=864,h=486;
    const layer=surface(w,h),q=layer.getContext('2d'),buf=q.createImageData(w,h);
    const noise=Float32Array.from({length:65536},()=>rnd()-.5);
    function sample(x,y){
      let i=floor(x),j=floor(y),u=x-i,v=y-j;
      u*=u*(3-2*u);v*=v*(3-2*v);
      const k=i+256*j;
      return (noise[k&65535]*(1-u)+noise[(k+1)&65535]*u)*(1-v)+(noise[(k+256)&65535]*(1-u)+noise[(k+257)&65535]*u)*v;
    }
    const ember=kind==='bell',garden=kind==='sky',sun=kind==='morning',night=kind==='title';
    for(let j=0,m=0;j<h;j++)for(let i=0;i<w;i++,m+=4){
      const x=i/w,y=j/h;
      let u=7*x,v=9*y+(sun||night?3*x:0),f=0,z=1;
      const cloudBand=night||sun?exp(-80*(y-.51-.08*sin(x*4))**2):0;
      v*=1+cloudBand*.05;
      for(let k=0;k<7;k++){
        f+=z*sample(u,v);const a=u*1.86-v*.82;
        v=v*1.86+u*.82;u=a;z*=.565;
      }
      const lane=garden?y-.83+sin(tau*x)*.15:y-.83+x*1.11;
      const band=exp(-54*(lane+f*.16)**2)*(night?.94:sun?.32:garden?.52:.2);
      const mist=max(0,f+.15),dense=max(0,f+.24+sample(i/63,j/15)*.54);
      const t=band*pow(mist+.22,2)*2.8;
      const dust=night?exp(-170*(lane+f*.12)**2)*pow(max(0,f+.35+sample(u/18,v/18)*.45),2):0;
      const pink=cloudBand*dense*.95;
      const a=ember?mist*.33:garden?mist*.32:mist*.26;
      buf.data[m]=a*(ember?199:62)+t*185+dust*173+pink*263;
      buf.data[m+1]=a*(ember?45:119)+t*146+dust*109+pink*131;
      buf.data[m+2]=a*(ember?85:241)+t*211+dust*61+pink*135;
      buf.data[m+3]=245;
    }
    q.putImageData(buf,0,0);
    c.save();c.globalCompositeOperation='screen';c.drawImage(layer,0,0,W,H);c.restore();
  }
  function sky(b,kind){
    const {c,p,box,rnd,down,grad,glow,o,star,l,mark}=b;
    const night=kind==='title',dawn=kind==='morning',home=night||dawn,lake=kind==='lake';
    const horizon=home?(dawn?549:563):lake?270:800;
    const colors=night?['#020d29','#062b58','#126a98','#ec926d']:dawn?['#0a1738','#343876','#a6669e','#ff9f6a']:lake?['#060e33','#17428b','#2e9fbe','#79fff6']:['#210d50','#100c33','#0b0d2c','#351652'];
    box(0,0,W,H,down(0,horizon,...colors));
    if(home){
      glow(964,horizon-39,595,dawn?'#ffad49':'#ffba69',.48,167);
      glow(1232,311,407,night?'#14afdf':'#f4656a',.40);
    }
    clouds(b,kind);
    if(home)for(let i=0;i<172;i++){
      const x=rnd(W),y=388+rnd(160)-x*.042,s=rnd(137)+17;
      o(x,y,s,1+rnd(3),grad(x-s,y,x+s,y,'#ffbe9e00',dawn?'#ffebad42':'#ffc58d29','#ffdbc200'),null,0,-.038);
    }
    for(let i=0;i<(night?10800:4200);i++){
      const x=rnd(W),y=i>3400&&night?680-x*.623+(rnd(202)+rnd(252)-227):rnd(horizon);
      if(y<0||y>horizon-15)continue;
      const r=pow(rnd(),6)*1.25+.24;
      box(x,y,r,r,['#cfedffac','#ffe7bcb3','#8ae7ffa1','#fdf2f5bb'][i%4]);
      if(i%53===1){glow(x,y,4+r*9,'#589cf9',.57);star(x,y,r*3+.4,'#e8faff')}
    }
    if(lake||night){
      const x=night?701:502,y=night?172:113;
      for(let i=0;i<6;i++){
        const ex=x+360+rnd(71),ey=y-225-rnd(85);
        l('M'+x+' '+y+'Q'+(x+158)+' '+(y-141+rnd(52))+' '+ex+' '+ey,grad(x,y,ex,ey,'#fff8bb','#ff984963','#ffe49300'),1+rnd(3));
      }
      for(let j=0;j<280;j++){
        const t=rnd(),u=x+t*396,v=y-282*t+(rnd(53)-26)*t;
        o(u,v,rnd(1.5),rnd(1.4),'#ffdea8ab');
      }
      glow(x,y,82,'#fc7e18');glow(x,y,23,'#ffcd48');star(x,y,36,'#ffe98c',4,.08,.12);star(x,y,22,'#fff',4,.19,.9);
    }
    if(dawn){
      const x=1071,y=109;
      glow(x,y,134,'#fcbe9a',.63);
      p('M1036 92A38 38 0 1 0 1089 77A32 32 0 1 1 1036 92','#fffbd6');
      for(let j=0;j<5;j++){
        const a=1.48+rnd(1.16);
        for(let i=0;i<540;i++){
          const t=a+i/294,u=1185+cos(t)*(366+j*36)+rnd(12),v=100+sin(t)*(157+j*46)-u*.029+rnd(14);
          o(u,v,.38+rnd(),.36+rnd(),'#ffdc95ac');
          if(i%171===0){glow(u,v,24,'#ff9e42',.8);star(u,v,7);mark(u,v,u-22*sin(t),v+11*cos(t),'#ffedb6',1)}
        }
      }
    }
    if(!lake&&!home){
      const x=720,y=-280;
      glow(x,y+243,610,'#964ee7',.7,253);
      o(x,y,415,415,null,'#ffc889',1.5);
      for(let i=0;i<4;i++)o(x,y,410+i*28,377+i*9,null,'#ffe2a179',1.1,i*.14-.19);
      for(let i=0;i<75;i++){
        const a=i*.024-.9;mark(x+417*sin(a),y+417*cos(a),x+429*sin(a),y+429*cos(a),'#ffcc879e',i%4?1:2);
      }
      p('M423 0Q715 270 1017 0Q720 220 476 0Z',down(0,138,'#ffe8fa','#fff9eb','#ff9aff'));
      glow(760,110,267,'#dfaaed',.48,74);
    }
  }
  function ridge(b,y,amount,col,slope=0){
    const {c,rnd}=b;
    const d=new Path2D();d.moveTo(0,H);
    for(let x=0;x<=W+5;x+=4){
      const v=(sin(x*.011+y)+sin(x*.037+y)*.25+sin(x*.081)*.12+rnd(.16))*amount;
      d.lineTo(x,y+v+slope*x);
    }
    d.lineTo(W,H);d.closePath();b.p(d,col);
  }
  // 尖塔は同じ石材を使い、窓・控え壁・円花窓の段数を変える。
  function spire(b,x,y,w,h,tone,lit,rose=false){
    const {c,p,l,box,down,across,glow,mark,star,o,rnd,at}=b;
    at(x,y,w/40,h/125,0,()=>{
      box(-15,-67,30,67,across(-15,15,'#080e2988',tone,'#ffffff34',tone));box(-15,-70,30,70,tone);
      box(4,-66,11,66,'#07081c4f');
      p('M-18 -66L0 -118 18 -66Z',tone);p('M0 -116L14 -67 -2 -68Z','#c2c5ed44');
      l('M-18 -66L0 -118 18 -66M-20 -64H20M-17 -38H17M0 -117V-125','#f2daae9c',.97);
      for(const s of [-1,1]){
        box(s*14-2,-58,4,58,tone);box(s*14,-49,1,49,'#ffe7bf66');
        p('M'+(s*14-3)+' -57l3 -15 3 15Z',tone);
      }
      if(rose){
        o(0,-45,10,10,lit,'#ffca7a',1);glow(0,-45,23,'#ff9936',.65);
        for(let i=0;i<8;i++)mark(0,-45,10*cos(i*tau/8),-45+10*sin(i*tau/8),tone,1.3);
        o(0,-45,5,5,null,tone,1.4);star(0,-45,4,lit);
      }
      for(let j=rose?1:0;j<3;j++)for(let i=-1;i<=1;i++){
        const x=i*6,y=-43+j*18;
        at(x,y,1,1,0,()=>p('M-1.7 0V-10L0 -14 1.7 -10V0Z',rnd()<.75?lit:'#1f3049'));
      }
      if(rose)glow(0,-10,21,'#ffb53a',.5);
    });
  }
  function arcade(b,x,y,n,w,h,col,trim){
    const {p,l,box,at}=b;
    for(let i=0;i<n;i++)at(x+w*i,y,w/80,h/91,0,()=>{
      p('M-7 0H87V92H73V54C73 28 57 15 40 12C23 15 7 28 7 54V92H-7Z',col);
      l('M-3 90V2H81M4 82V53Q4 16 40 8Q76 16 76 53V88',trim,2);
      for(let j=0;j<4;j++)box(0,19*j+9,7,1,trim);
    });
  }
  function town(b,base,dawn){
    const {p,l,box,at,mark,rnd,down,glow,star}=b;
    for(let j=0;j<3;j++){
      ridge(b,base-103+j*37,18+j*4,down(base-160,base+8,['#604f80','#324479','#0f2853'][j],dawn?'#ab6381':'#4a7b9b'),.087);
      glow(952,base-46,356,dawn?'#ff9454':'#ffc38a',.41,80);
    }
    for(let k=0;k<240;k++){
      const x=rnd(844),y=base+4-abs(560-x)*rnd(.04),w=4+rnd(16),h=6+rnd(40);
      box(x,y-h,w,h+23,'#1d3353');p('M'+x+' '+(y-h)+'l'+w*.44+' '+(-w*.64)+' '+w*.62+' '+w*.68,'#392f4f');
      for(let j=0;j<4;j++)box(x+rnd(w),y-rnd(h),1+rnd(2),2+rnd(2),j%2?'#ffefaf':'#ffaf62');
    }
    arcade(b,482,base-7,10,48,28,'#253863','#dca971');
    for(let i=0;i<42;i++){
      const x=rnd(678);
      spire(b,x,base+6,9+rnd(23),25+rnd(74),'#193054','#ffc766');
    }
    sunset(b,dawn,base);
    const x=dawn?238:687;
    for(let i=-3;i<=3;i++)spire(b,x+i*26,base+5,32,76+(4-abs(i))*23+rnd(32),'#1d3154','#ffd48b');
    spire(b,x,base+6,71,154,'#223656','#ffe2a2',true);
    for(let s of [-1,1])spire(b,x+42*s,base+7,26,166,'#162647','#ffcd6e');
    glow(x,base-21,111,'#ffbf5c',.45);
    for(let i=0;i<84;i++){
      const x=rnd(870),y=base-rnd(14);glow(x,y,5+rnd(10),'#ffb33a',.56);star(x,y,1+rnd(3));
    }
  }
  function water(b,y,home,dawn){
    const {c,p,l,box,down,rnd,mark,glow}=b;
    box(0,y,W,H-y,down(y,H,dawn?'#aa6070':home?'#31628c':'#096585',dawn?'#362a55':home?'#122e57':'#032039','#061229'));
    const z=c.canvas.width/W;
    // 水面の上だけを退避し、反射を描くたびにメインの描画先を読み戻さずに済むようにする。
    const reflection=surface(c.canvas.width,y*z);
    reflection.getContext('2d').drawImage(c.canvas,0,0);
    c.save();
    for(let j=0;j<H-y;j+=2){
      const d=j/(H-y),dy=j*(home?.76:.41);
      c.globalAlpha=.58*pow(1-d,2.45);
      c.drawImage(reflection,0,(y-dy-2)*z,W*z,2*z,(rnd(2)-1)*(2+24*d),y+j,W+4,2.25);
    }
    c.restore();
    glow(959,y,279,dawn?'#ff9d6d':home?'#f7cb93':'#1671bf',.53,148);
    for(let i=0;i<4000;i++){
      const x=rnd(W),v=rnd(),w=rnd(15)*(1+v*2),h=y+v*v*(H-y);
      box(x,h,w,.35+rnd(1.2),i%4===0?'#020f2855':dawn?'#ffac921c':'#79e5ff19');
    }
    if(home)for(let i=0;i<750;i++){
      const x=936+(rnd(180)-90)*rnd(),h=y+rnd(207);
      box(x,h,rnd(29),rnd(2),dawn?'#ffde967a':'#ffe9b249');
    }
    glow(741,y,771,home?'#e0a89e':'#6de7ff',.24,26);
  }
  function flowers(b,x,y,r,n,cool){
    const {at,p,rnd,down,grad,o,glow,mark,star}=b;
    for(let i=0;i<n;i++){
      const u=x+(rnd(2)-1)*r,v=y+(rnd(2)-1)*r*.52,k=.24+rnd(1.18);
      at(u,v,k,k,rnd(4)-2,()=>{
        p('M0 3Q-19 -8 0 -33Q15 -6 0 3',down(-33,4,'#96ae4a','#1e5847','#0b2634'));
        mark(0,0,0,-23,'#c5c46e66',.75);
      });
      if(i%3)continue;
      at(u,v,k,k,rnd(3),()=>{
        const color=cool?['#59e8ff','#6189ff','#adc5ff']:['#ffeac3','#b688ff','#fee1e8'];
        for(let j=0;j<5;j++){
          b.c.rotate(tau/5);
          p('M0 0Q-10 -8 0 -16Q10 -8 0 0',down(-15,0,color[i%5%3],cool?'#163cca':'#9063a4'));
          mark(-2,-10,0,-3,'#fff6ca91',1);
        }
        o(0,0,2.7,2.7,'#ffe36f');star(0,0,5);if(cool)glow(0,0,20,'#2cdcff',.42);
      });
    }
  }
  function bridge(b){
    const {at,p,l,box,rnd,mark,cut,o,down}=b;
    at(580,752,1,1,-.215,()=>{
      const d=p('M-1 0H1020V340H-1Z',down(0,193,'#766686','#33294c','#142340'));
      cut(d,()=>{
        for(let j=0;j<14;j++)for(let i=-1;i<22;i++){
          const x=47*i+21*(j%2),y=j*17;
          box(x,y,46,16,['#c4968366','#1b2b5388','#68739166','#141f3b9c'][floor(rnd(4))]);
          box(x+2,y,43,1.5,'#f9d6ae66');
        }
        for(let i=0;i<700;i++)o(rnd(940),rnd(136),rnd(10),rnd(4),'#101d3933');
      });
      for(let j=0;j<6;j++){
        const x=94+j*185;
        at(x,115,1,1,0,()=>{
          p('M-72 300V0A72 72 0 0 1 72 0V300',down(-72,125,'#0e1731','#394c78','#d48f86'),'#151332',6);
          for(let k=0;k<17;k++)at(0,0,1,1,(k-8)*Math.PI/17,()=>{
            p('M-6 -72L-7 -88 7 -88 6 -72Z',k%2?'#827587':'#635a76','#302c45');
            mark(-6,-86,5,-86,'#efc591');
          });
        });
      }
      for(let i=0;i<22;i++){box(i*43,-9,42,14,'#957c87');box(i*43,-10,42,4,'#ffdfae')}
      for(let i=0;i<200;i++)o(rnd(845),rnd(18)-8,rnd(21),rnd(7),'#3b5142c9');
      for(let i=0;i<12;i++)flowers(b,rnd(263),0,30,15,false);
      for(let j=0;j<11;j++){
        const x=14+rnd(278),h=44+rnd(135);
        for(let i=0;i<h;i+=6)at(x+8*sin(i*.07),i,1,1,rnd(2)-1,()=>{
          p('M-11 -3Q-13 12 0 23Q10 7 -11 -3',down(0,22,'#829541','#1b4133'));
          mark(-6,4,0,17,'#a9b671',.8);
        });
      }
    });
    p('M1064 810Q1301 683 1440 587V810Z',down(550,810,'#273351','#122037'));
    for(let i=0;i<12;i++)flowers(b,1333+i*14,820-i*8,87,38,false);
    for(let i=0;i<16;i++)flowers(b,1080+i*27,807-i*15,66,51,false);
  }
  function roof(b){
    const {at,p,l,box,rnd,mark,down,across,glow}=b;
    for(let i=0;i<6;i++)for(let j=0;j<13;j++){
      const x=j*56+rnd(32)-50,y=590+i*57+rnd(28);
      at(x,y,1,1,0,()=>{
        box(0,0,64,75,'#242144');
        for(let m=0;m<7;m++)box(6+m*8,9,4,9,rnd()>.4?'#ffb45a':'#493458');
        p('M-4 4L10 -30H52L72 4Z',down(-32,4,'#7c495d','#33233e'),'#181633',2);
        for(let m=0;m<5;m++)mark(8,-29+m*6,52+m*3,-29+m*6,'#e79a7338');
      });
    }
    at(754,786,1,1,-.297,()=>{
      for(let j=0;j<7;j++)for(let i=0;i<17;i++)at(i*58-j*24,-38+j*47,1,1,.10,()=>{
        p('M0 -8Q26 -15 58 -7L48 46Q28 54 -10 45Z',across(-8,54,'#271938','#ad5453','#703149','#321d41'),'#291735',2);
        l('M-5 44L6 0Q16 -12 50 -8','#f19973',2.6);
        for(let k=0;k<16;k++)mark(rnd(36),rnd(40),24+rnd(18),rnd(44),'#fdd5ae12');
      });
    });
    box(1395,0,65,653,across(1395,1440,'#964c49','#362047'));
    for(let i=0;i<18;i++)box(1394,131+i*28,50,2,'#efb38b7d');
    box(1406,188,34,105,'#ffd665');glow(1410,215,111,'#ff8b44',.6);
    for(let j=0;j<4;j++)box(1402,190+j*35,36,4,'#491e30');
    box(1423,185,5,107,'#532c33');
    for(let i=0;i<6;i++)flowers(b,1406+i*6,38+i*65,48,26,false);
    for(let i=0;i<8;i++)flowers(b,1234+i*30,804-i*26,61,51,false);
  }

  // 廊下の端。光の差す方向に合わせて左右の石柱を反転する。
  function column(b,garden){
    const {at,p,l,o,glow,box,mark,rnd,down,metal,across,jewel}=b;
    const face=garden?['#251e54','#aca2d9','#fff3da','#525098']:['#091532','#18405a','#82998c','#1e3c53'];
    box(-19,54,80,617,across(-20,61,...face));
    for(let j=0;j<8;j++){
      box(j*9,105,2,525,'#0a143b6b');
      box(j*9+2,105,1.6,525,'#fff6c87a');
    }
    for(let j=0;j<9;j++)at(0,j*64+93,1,1,0,()=>{
      l('M-1 0H66M42 0L20 14 33 19 25 26','#121d4659',1.7);
      for(let k=0;k<43;k++)o(rnd(60),rnd(67),rnd(2.7),rnd(2.5),'#11133021');
    });
    p('M0 0H273V21C88 18 55 96 55 226H0Z',down(0,176,'#0e152c',face[1],face[3]),'#101234',4);
    for(let i=0;i<4;i++)at(48-i*7,156-i*9,1,1,0,()=>{
      l('M0 28Q0 -129 158 -135',i%2?'#715349':'#e3b66e',i%2?4:2);
    });
    for(let k=0;k<2;k++)at(0,k?610:182,1,k?-1:1,0,()=>{
      for(let i=0;i<4;i++){
        box(-6,i*11,92-i*6,11,i%2?metal(i*11,i*11+12):across(-4,70,...face));
        mark(0,i*11,84-i*6,i*11,'#ffdd98',1);
      }
      for(let i=0;i<6;i++)at(12*i,22,.85,1,0,()=>{
        p('M-7 0Q0 9 0 43Q1 16 8 0L0 -14Z',metal(-8,34),'#422f43',1.4);
      });
      jewel(32,30,15,garden?'#9061d5':'#017389');
    });
    for(let j=0;j<6;j++){
      const x=rnd(100),h=145+rnd(218);
      for(let i=0;i<h;i+=6)at(x+14*sin(i*.029+x)-i*.16,i,1,1,rnd(2)-1,()=>{
        p('M0 0Q-16 5 -9 22Q10 14 0 0',down(0,20,garden?'#724982':'#3d7042',garden?'#e9b976':'#0f2936'));
        mark(-8,17,0,1,'#ffd48f4a');
      });
    }
    if(garden){
      for(let i=0;i<5;i++){
        const x=108+48*i,y=174-i*24;
        mark(x,0,x,y,'#ffc26c',1);jewel(x,y,7,'#d463bc','#fff5ad');glow(x,y,18,'#ffbf60',.6);
      }
    }else{
      for(let j=0;j<9;j++)flowers(b,rnd(75),rnd(128)+539,42,39,true);
      flowers(b,22,188,48,36,true);flowers(b,67,73,41,23,true);
    }
  }
  function lantern(b,x,y){
    const {at,p,l,o,mark,metal,glow,down,star}=b;
    at(x,y,1,1,0,()=>{
      for(let i=0;i<24;i++)o(0,-41-i*9,i%2?2:4,7,null,'#d79743',2);
      p('M-23 -27L0 -54 23 -27V26L0 47 -23 26Z',metal(-47,51),'#1e1623',3);
      p('M-19 -23L0 -30 19 -23V18L0 25 -19 18Z',down(-24,23,'#fd8321','#fffcc5','#ffb426'));
      l('M-22 -22H22M-9 -25V23M9 -25V23M-22 22H22','#4b2d31',3);
      glow(0,0,87,'#ff9926',.81);star(0,8,16);
    });
  }
  function lake(b){
    sky(b,'lake');
    const {at,box,p,rnd,down,glow,o,l,mark,star}=b;
    ridge(b,195,34,'#27668b');
    arcade(b,84,181,20,66,95,'#13446c','#82bdd3');
    for(let i=0;i<22;i++){
      const x=rnd(W);
      spire(b,x,273,21+rnd(40),63+rnd(106),'#1c4664','#ffc883');
    }
    for(const x of [345,1009]){
      for(let i=-4;i<5;i++)spire(b,x+28*i,269,41,95+rnd(85)-15*abs(i),'#103052','#ffbc59');
      spire(b,x,268,81,224,'#132849','#ffea97',true);
      for(let j=-2;j<3;j++)spire(b,x+j*35,273,29,102+rnd(34),'#123150','#ffe282');
      glow(x,247,134,'#39dccb',.36,57);
    }
    for(let j=0;j<42;j++){
      const x=rnd(W);
      glow(x,262,21,'#ffc756',.64);star(x,262,4);
    }
    water(b,269,false,false);
    box(0,0,W,H,down(0,365,'#00051eb5','#0a275322','#00173266'));
    for(let j=0;j<115;j++){
      const x=rnd(W),y=282+rnd(381),s=rnd(24);
      if(x>288&&x<1150&&j%7)continue;
      at(x,y,s,s*.29,rnd(.17)-.09,()=>p('M0 0L.97 .25A1 1 0 1 1 .97 -.25Z','#133d43','#579684',.05));
      if(j%6===0)glow(x,y,11,'#ffd963',.7);
    }
    column(b,false);at(W,0,-1,1,0,()=>column(b,false));
    lantern(b,121,255);lantern(b,1366,486);
  }
  function bell(b){
    const {c,at,mark,o,p,box,grad,metal,across,down,l,star,glow,gear,rnd}=b;
    box(0,0,W,H,down(0,687,'#180e2b','#5a1227','#250c29','#390e2a'));
    clouds(b,'bell');
    // 彩色窓を通る斜光
    for(let i=0;i<16;i++)at(40+i*91,2,1,1,0,()=>{
      p('M-36 133V64Q-36 20 0 0Q36 20 36 64V133Z',down(0,155,'#2c1134','#aa2e32','#f79435'),'#2e1022',6);
      for(const x of [-22,0,22])mark(x,45,x,137,'#330f21',5);
      for(let j=0;j<8;j++)at(0,53,1,1,tau*j/8,()=>o(0,-16,6,15,'#fa6539','#50162c',2));
      o(0,53,31,31,null,'#301528',5);o(0,53,10,10,'#ffcf57');
      for(let j=0;j<6;j++)mark(-35,63+j*12,35,63+j*12,'#39182a',2);
      box(-49,0,14,152,'#210d22');box(-42,102,5,55,'#752537');
      box(-47,130,94,42,down(130,169,'#220a1b','#270a1b00'));
      if(i%3) p('M-33 94L35 91 274 456 116 436Z',down(87,400,'#ff713433','#fc442300'));
    });
    glow(511,146,406,'#ff631a',.43,157);
    o(720,27,154,154,'#220e24','#ac4829',6);gear(720,27,148,48,.36,true);
    o(720,27,107,107,'#280e28','#cb7537',3);
    for(let i=0;i<60;i++)at(720,27,1,1,tau*i/60,()=>mark(0,104,0,i%5?98:82,'#fcb655',i%5?1:4));
    l('M638 4L720 27 776 103','#eb9739',5);star(720,27,37,'#ffc056',8,.29);
    box(0,0,W,657,down(0,500,'#160b20b5','#2c071849','#25092651'));
    function chain(x,y,r,len){
      at(x,y,1,1,r,()=>{for(let i=0;i<len;i++)o(0,i*14,i%2?3:7,11,null,i%2?'#803315':'#ae5621',3.6)});
    }
    for(const side of [1,-1])at(side===1?0:W,0,side,1,0,()=>{
      for(let i=0;i<3;i++)chain(207+i*71,-22,.49-i*.14,31);
      at(276,405,1,1,0,()=>{
        o(0,0,13,13,'#361329','#e28e38',3);star(0,2,23,metal(-24,22),4,.34);
        b.jewel(0,3,9,'#ac0e26','#ff8239');glow(0,3,27,'#ff7916',.43);
      });
      gear(34,363,170,31,.37,true);gear(68,637,123,20,.05,true);
      p('M0 0H169C131 225 206 309 266 412Q147 344 75 262L64 685H0Z',across(0,187,'#130a21','#842030','#410d1e','#9e2636','#260922'),'#b86328',3);
      for(let j=0;j<5;j++)at(0,0,1-j*.075,1-j*.039,0,()=>l('M155 0Q143 260 251 394Q72 230 58 10',j%3?'#eb65343d':'#ffb63e99',3));
      for(let j=0;j<6;j++){
        const x=rnd(91),y=509+rnd(48);
        box(x,y-49,12,106,across(x,x+14,'#8d4433','#ffd284','#9a4a29'));
        o(x+6,y-59,4,11,'#fffbd2');glow(x+6,y-55,44,'#ff6809',.78);
      }
      box(0,594,85,92,across(0,86,'#170c21','#601125','#ac5229','#321024'));
      for(let j=0;j<5;j++)mark(6+j*17,609,6+j*17,664,'#d67434',2);
      for(let j=0;j<4;j++)box(0,555+j*16,108-j*8,16,metal(556+j*16,571+j*16));
    });
    gear(136,49,137,29,.17,true);
    at(1243,76,1,1,.31,()=>{
      o(0,102,20,22,metal(76,116),'#37162e',4);
      p('M-103 86C-48 50 -95 -62 0 -69C95 -62 48 50 103 86Q0 61 -103 86Z',across(-98,94,'#672419','#f39036','#77341a','#401526','#b55a22'),'#411120',5);
      l('M-68 36Q0 12 68 36M-72 45Q0 23 72 45M-60 -15Q0 -44 60 -15M-102 86Q0 57 102 86','#ffba59',3);
      for(let j=0;j<9;j++)star(j*14-56,3+abs(j-4)*2,6,'#dd893a');
      glow(-49,74,90,'#ff8e26',.5);
    });
  }

  function garden(b){
    const {at,p,box,l,rnd,down,glow,o,mark,star}=b;
    sky(b,'sky');
    for(const side of [1,-1])at(side===1?0:W,0,side,1,0,()=>{
      for(let j=0;j<324;j++){
        const r=9+rnd(61),x=rnd(417),y=465+Math.sqrt(x)*11+rnd(103);
        o(x,y,r,r*.68,down(y-r*.7,y+r*.63,'#ffbef45a','#6955cf75','#45207100'));
        glow(x,y-r*.5,r*1.6,'#a350c7',.18,r*.49);
      }
      // 浮島。結晶の根、枝の分かれ目、朝露を一筆ずつ散らす。
      for(let j=0;j<4;j++)at(143+j*170,175-j*38,j===1?.91:.46,j===1?.91:.46,0,()=>{
        glow(0,-18,129,'#8d63f2',.5);
        for(let k=0;k<17;k++){
          const x=k*8-66;
          at(x,rnd(7),1,1,0,()=>{
            const h=40+rnd(86)-abs(x);
            p('M-18 0L0 '+h+' 17 -3',down(0,h,'#785688','#221c59','#9f76ff'),'#7552b0',.8);
          });
        }
        o(0,-2,86,10,'#75669e','#fff4bb',2);
        for(let i=0;i<92;i++){
          const u=rnd(151)-76;
          o(u,rnd(6)-5,rnd(12),rnd(6),i%2?'#b580cc':'#725ca7');
          if(i%7===0)star(u,1,4);
        }
        l('M8 0Q-19 -22 5 -45T3 -94M-3 -38L-42 -65M-6 -22L51 -51','#e6cab9',6);
        for(let k=0;k<231;k++){
          const x=rnd(125)-65,y=-93+rnd(49)+abs(x)*.37;
          o(x,y,rnd(15),rnd(6),down(y-6,y+6,'#fff3cd','#b89beb','#5e4caa'));
          if(k%27===0)star(x,y,6);
        }
        mark(0,10,0,119,'#fbd488',1);star(0,115,10);
      });
      column(b,true);glow(66,142,203,'#a171fe',.58);
    });
    glow(1240,636,291,'#487fde',.57,114);glow(180,622,241,'#cc5de4',.46,82);
    box(0,0,W,300,down(0,270,'#090e3370','#20134e00'));
  }
  // 地平の斜面を霞ませ、星や街灯の周囲に淡い粒子を散らす。
  function sunset(b,dawn,y){
    const {p,mark,down,glow,rnd,star}=b;
    const far=dawn?'#b75c79':'#686595';
    for(let i=0;i<3;i++){
      const path=new Path2D();
      path.moveTo(720,y+1);
      for(let x=720;x<W+7;x+=6){
        const z=x-920;
        const gap=abs(z)*(.28-.067*i)+13*sin(z*.027+i)+4*sin(x*.115)+rnd(4)-7*i;
        path.lineTo(x,y-gap);
      }
      path.lineTo(W,y+1);path.closePath();
      p(path,down(y-118,y+10,['#49336e','#33396d','#1d3059'][i],far+'90'));
    }
    glow(940,y-12,181,'#ff9c41',.71,43);
    for(let i=0;i<130;i++){
      const x=756+rnd(680),v=y-rnd(11);
      mark(x,v,x+rnd(3),v-2,'#ffd590be',1.6);
      if(i%13===0)star(x,v,4);
    }
  }
  function veil(b,kind){
    const {rnd,box,glow,mark,star}=b;
    const garden=kind==='sky',lake=kind==='lake',bell=kind==='bell';
    if(garden||lake||bell){
      for(let j=0;j<117;j++){
        const x=rnd(W),y=garden?161+rnd(157)-80*sin(x*.004):lake?256+rnd(27):97+rnd(108);
        glow(x,y,51+rnd(136),garden?'#6d21bf':lake?'#1adced':'#e12213',garden?.13:.075,11+rnd(43));
      }
    }
    for(let i=0;i<34000;i++){
      const x=rnd(W),y=rnd(H);
      box(x,y,rnd(2),1,i%2?'#0c0a2120':'#fffeda12');
      if(i%113===0){
        const u=bell?y:lake?y*.31:144+45*sin(x*.007)+rnd(104);
        if(!garden&&!bell&&!lake)continue;
        if(bell&&x>303&&x<1184)continue;
        const r=1+rnd(2);
        glow(x,u,r*5,bell?'#ff6918':'#8f84ff',garden?.28:.45);
        star(x,u,r,bell?'#ffce77':'#f8cef4');
      }
    }
  }
  // 初めて訪ねた場面だけ原画を描き込む。全5枚で約22 MiB（RGBA 8ビット）。
  const scenes=new Map();
  let shown;
  function compose(kind){
    const canvas=surface(W,H),b=brush(canvas.getContext('2d'),319+kind.charCodeAt(0));
    const dawn=kind==='morning',home=kind==='title'||dawn;
    if(home){
      const y=dawn?549:563;
      sky(b,kind);town(b,y,dawn);water(b,y,true,dawn);
      if(dawn)roof(b);else bridge(b);
      b.box(0,0,W,H,b.radial(391,449,399,'#061430b5','#06133960','#07153800'));
      // 橋や瓦の傾きに接地影を合わせる。
      b.o(dawn?838:916,dawn?721:675,61,8,'#150e27bf',null,1,-.21);
      b.o(dawn?1094:1082,dawn?640:632,dawn?108:71,10,'#130b29cd',null,1,-.17);
    }else if(kind==='lake')lake(b);
    else if(kind==='bell')bell(b);
    else garden(b);
    veil(b,kind);
    let pinion;
    if(kind==='bell'){
      pinion=surface(138,138,1.5);
      brush(pinion.getContext('2d')).gear(69,69,68,23,0,true);
    }
    const actor=home?Travelers.painting(dawn):null;
    const ripples=[];
    if(home||kind==='lake')for(let i=0;i<81;i++){
      ripples.push({x:home?422+b.rnd(438):147+b.rnd(1140),y:home?570+b.rnd(128):275+b.rnd(354),w:4+b.rnd(23)});
    }
    function animate(ctx,t){
      for(const {x,y,w} of ripples){
        const v=sin(x+t*1.7);
        ctx.fillStyle=home?'#ffd998':'#93e6fc';ctx.globalAlpha=(v+1)*.16;
        ctx.fillRect(x+v*4,y,w*(1+.4*v),1.25);
      }
      ctx.globalAlpha=1;
      if(actor)actor(ctx,t);
      if(pinion){
        ctx.save();ctx.translate(213,128);ctx.rotate(t*.095);ctx.globalAlpha=.82;
        ctx.drawImage(pinion,-69,-69,138,138);ctx.restore();
      }
    }
    return {canvas,animate};
  }
  function scene(kind){
    if(kind===shown)return;
    if(!scenes.has(kind))scenes.set(kind,compose(kind));
    const picture=scenes.get(kind);
    field.getContext('2d').drawImage(picture.canvas,0,0);
    moving=picture.animate;
    shown=kind;
  }
  window.Scenery={scene,live:(ctx,t)=>moving(ctx,t)};
})();
