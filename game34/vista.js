// 旅の風景。空・雲・稜線・街・手前の木立は小さな種から各区間に一度だけ描く。
window.Vista = (() => {
  'use strict';
  const W=1600, H=900, TW=2192, TAU=Math.PI*2;
  const {sin,cos,abs,floor,min,max}=Math;
  const clamp=x=>min(1,max(0,x));
  const mix=(a,b,k)=>a+(b-a)*k;
  const smooth=x=>x*x*(3-2*x);
  // 天頂、薄明、雲の陰、地平の上、地平、遠山、山陰、街、近景、葉先、水、光源
  const colors=[
    '0c1742 422e70 9b4976 fd8a68 ffe894 cc7385 824978 52396a 232749 9c505e 574275 fff7c6',
    '10508d 228cca 65bfd9 bce2db fff4bf 80baa8 508b91 236476 173f55 83ad57 47a8ad fffbc6',
    '243a83 5578c6 92bbb9 ffb896 fffbcd aaadd1 766ead 56558c 2b325e 86ba8a a8c9ed fffad2',
    '6e3754 cb5751 f98649 ffb658 fff1b7 d47757 9a4747 60344d 331d35 f85a27 9e4b55 ffffb5',
    '3e3d79 90658d e88369 ffb669 fff8a6 e49961 9c5153 603049 391d3f e6a449 b45a52 fffabc',
    '052454 105b9d 169aca 6ce4f0 e2fcf7 4aadc6 317db0 21518c 122951 239e9a 176aaa e3fffe',
    '100e36 341763 702282 ca61c2 fcc8c1 9a51ba 582078 361756 1a103c df5ecb 4e2496 c3fcff',
    '061438 063256 116882 68d6d8 e3fbff 8bb8d2 5077a2 284878 111d4b abd9ef 194578 beffff',
    '030625 15113f 29207b 7e61bc fcafcc 977aca 544698 392e7c 17143f 719ade 3c3a90 ffd6fd',
    '0d081e 311234 740d3b d32443 ff9774 b4354d 73193f 461033 1d1028 9d1941 540e32 ffb677',
    '2254a0 7aa7df f2a5b9 ffc696 ffffe3 d68ca7 8374ac 514f8a 253360 e49598 698bc8 fffce0'
  ].map(row=>row.split(' ').map(c=>'#'+c));
  let c,S,p,seed,cache,mills;
  function rand(a=1,b){ // 区間ごとに同じ景色を再現
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return b===undefined?seed/4294967296*a:a+seed/4294967296*(b-a);
  }
  function layer(w,h,fn){
    const v=document.createElement('canvas');
    const loop=w===TW||w===400;
    v.width=w+(loop?2:0); v.height=h;
    c=v.getContext('2d');fn();
    // 画素の端数でスクロールしても継ぎ目を透かさないよう、隣の先頭を含める。
    if(loop){
      c.clearRect(w,0,2,h);
      c.drawImage(v,0,0,2,h,w,0,2,h)
    }
    c=null;
    return v;
  }
  function stops(g,P){
    for(let i=0;i<P.length;i++)g.addColorStop(i/(P.length-1),P[i]);
    return g;
  }
  function ramp(y,h,...P){return stops(c.createLinearGradient(0,y,0,y+h),P)}
  function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
  function oval(x,y,r,h,f){
    c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fill();
  }
  function glow(x,y,r,f){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,g);
  }
  function ring(x,y,r,f,w=1){
    c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()
  }
  function shape(a,f,w){
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);
    if(w){c.lineWidth=w;c.strokeStyle=f;c.stroke()}
    else {c.closePath();c.fillStyle=f;c.fill()}
  }
  function star(x,y,r,f){
    shape([x,y-r*2,x+.21*r,y-.2*r,x+r,y,x+.21*r,y+.2*r,x,y+r*2,x-.21*r,y+.2*r,x-r,y,x-.21*r,y-.2*r],f)
  }
  function at(x,y,s,fn){
    c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()
  }
  function repeatAt(x,y,s,fn){
    const n=seed;
    at(x,y,s,fn);
    if(x<500||x>TW-500){
      seed=n;
      at(x+(x<500?TW:-TW),y,s,fn);
    }
  }
  function sun(){
    const x=1250,y=[316,274,282,302,295,285,234,233,250,282,292][S], r=[69,58,57,80,111,67,85,53,91,117,110][S];
    const f=p[11];
    glow(x,y,r*5.1,f+'58');glow(x,y,r*2.4,f+'9e');glow(x,y,r*1.36,f);
    if(S===9){
      c.save();c.translate(x,y);
      for(let i=0;i<360;i++){
        c.rotate(TAU/360);
        shape([-rand(3),-r,rand(-9,9),-rand(1,1.83)*r,rand(3),-r],'#ffd67859')
      }
      c.restore();
      oval(x,y,r,r,'#2d062e');
      oval(x,y-2,r*.93,r*.93,'#12081e');
      ring(x,y,r,'#fff5c7',2.5);ring(x,y,r*1.67,f+'99',1)
    }else{
      oval(x,y,r,r,ramp(y-r,2*r,'#ffffff',f));
      if([6,7,8].includes(S)){
        oval(x-r*.19,y-r*.1,r*.84,r*.84,p[1]);
        glow(x+r*.6,y+r*.6,r*.62,f+'86')
      }
    }
    if(S!==1&&S!==3){
      ring(x,y,r*1.33,f+'78',1.1);ring(x,y,r*1.39,f+'49',1);
      ring(x,y,r*2.2,f+'58',1);
      for(let i=0;i<20;i++){
        const a=i*TAU/20-.7;
        star(x+cos(a)*r*1.33,y+sin(a)*r*1.33,i%5?1.6:6,f+'c7')
      }
      if(S===8){
        c.save();c.translate(x,y);c.rotate(-.38);c.scale(1,.17);
        for(let j=0;j<7;j++)ring(0,0,195+j*8,'#fffad8a0',rand(2,7));
        c.restore()
      }
    }
  }
  function sky(){
    rect(0,0,W,540,ramp(0,500,...p.slice(0,5)));
    if(S===7){ // 極光
      for(let j=0;j<3;j++)for(let i=0;i<W;i+=2){
        const y=95+85*sin(i*.004+j*3)+35*sin(i*.008)+j*64;
        const h=rand(153,198);
        rect(i,y-h,2,h,ramp(y-h,h,'#6bd7ff00','#6efdfb17',j%2?'#4b8fff36':'#65ffb388','#7abcd106'))
      }
    }
    if(S===8){
      for(let i=0;i<380;i++){
        const x=rand(W),y=280-.2*x+rand(-81,81);
        glow(x,y,rand(9,95),rand()<.5?'#9d7bff1c':'#6dc3fc0e')
      }
    }
    for(let i=0;i<(S>5&&S<10?1180:S===0?280:45);i++){
      const x=rand(W),y=rand(410),r=rand(.27,1.45);
      if(rand()>.016)oval(x,y,r*.71,r*.71,'#fff6e7ae');
      else{glow(x,y,17,'#dce4ff62');star(x,y,r*3.7,'#fff6e7ed')}
    }
    sun();
    if(S===0||S===10) {
      glow(1244,371,429,'#ffb64c45');
      glow(1250,342,256,'#fff19e66')
    }
    for(let i=0;i<9000;i++)rect(rand(W),rand(512),rand(.3,2),1,rand()<.5?'#fffad317':'#280f4210')
  }
  // 空気の層。周期を揃えた値ノイズに細かい乱れを重ね、縁と雲底を照らす。
  const values=new Float32Array(256*256);
  function noise(x,y){
    const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j);
    const a=i&255,b=(i+1)&255,h=(j&255)<<8,k=((j+1)&255)<<8;
    return mix(mix(values[h+a],values[h+b],u),mix(values[k+a],values[k+b],u),v)
  }
  function mist(high){
    const w=TW/2,h=high?160:240;
    const v=document.createElement('canvas');
    v.width=w;v.height=h;
    const g=v.getContext('2d'),pic=g.createImageData(w,h);
    const rgb=f=>[1,3,5].map(j=>parseInt(f.slice(j,j+2),16));
    const shade=rgb(high?p[10]:p[1]),mid=rgb(high?p[5]:p[2]),rim=rgb(p[4]);
    for(let i=0;i<values.length;i++)values[i]=rand(-1,1);
    for(let y=0;y<h;y++){
      const b=y/h,v=y*(high?.037:.026),d=smooth(clamp(b*1.5-.4));
      for(let x=0;x<w;x++){
        // 中央のタイトル領域は薄く、そのほかは遠近をつけた帯状の雲
        const i=(y*w+x)*4,u=x*.014;
        const a=high?1:1-smooth(clamp((abs(x-372)-145)*-.006+.88))*clamp((.71-b)*6);
        const band=high?clamp(b*3):max(.9*a*clamp(1-abs(b-.42)*4.37),clamp(1-abs(b-.73)*6.5));
        if(band<.041)continue;
        const field=noise(u,v)+.58*noise(2*u,2*v)+.29*noise(5*u,6*v)+.15*noise(10*u,12*v)+.08*noise(23*u,29*v);
        const alpha=clamp((field*.48+band-.58)*4.9)*clamp(band*2)*clamp(min(x,w-1-x)*.013);
        if(!alpha)continue;
        const edge=clamp(1.12-field*.55-abs(band-.62)*.93),k=clamp(d*.6+field*.4+.28);
        for(let j=0;j<3;j++)pic.data[i+j]=mix(mix(shade[j],mid[j],k),rim[j],edge*edge*(high?.85:clamp(d+.4)));
        pic.data[i+3]=alpha*(high?232:168)
      }
    }
    g.putImageData(pic,0,0);c.drawImage(v,0,high?380:0,TW,h*2)
  }
  function clouds(){
    c.globalAlpha=[7,8,9].includes(S)?.33:1;
    mist(false);
    for(let i=0;i<93;i++){
      const x=rand(TW),y=rand(245,462),w=rand(18,143);
      if(x>325&&x<1120&&y<296)continue;
      c.globalAlpha=rand(.12,.37);repeatAt(x,y,1,()=>oval(0,0,w,rand(.7,1.7),p[4]));
    }
    c.globalAlpha=1;
  }
  function mountains(){
    // 峰から伸びる尾根を中点変位法で割り、岩肌と雪渓を描き分ける。
    function ridge(x1,y1,x2,y2,roughness,out) {
      if(x2-x1<3){out.push(x1,y1);return}
      const x=mix(x1,x2,rand(.31,.69)), k=(x-x1)/(x2-x1);
      const y=mix(y1,y2,k)+rand(-1,1)*roughness;
      ridge(x1,y1,x,y,roughness*.62,out);ridge(x,y,x2,y2,roughness*.62,out)
    }
    const scale=[1,.54,.34,1.29,.84,.49,.65,1.32,.68,1.16,1.08][S];
    for(let j=0;j<2;j++){
      const base=j?492:448, ink=j?p[6]:p[5],height=scale*(j?.73:1);
      let pts=[];
      if((S===0||S===10)&&!j){
        pts=[0,82,224,58,413,132,504,95,633,120,838,38,927,122,991,161,1101,70,1248,34,1432,85,1833,182,1964,43,TW,82]
      }else{
        pts=[0,70];
        for(let x=rand(72,163);x<TW-90;x+=rand(88,228)){
          pts.push(x,pts[pts.length-1]>95?rand(19,76):rand(103,196))
        }
        pts.push(TW,70)
      }
      const d=[];
      for(let i=0;i<pts.length-2;i+=2){
        const [x,h,x2,h2]=pts.slice(i,i+4);
        if(S===1||S===5){
          for(let a=x;a<x2;a+=4)d.push(a,base-height*mix(h,h2,smooth((a-x)/(x2-x))))
        }else ridge(x,base-height*h,x2,base-height*h2,rand(18,40)*height,d)
      }
      d.push(TW,d[1]);
      shape([...d,TW,550,0,550],ramp(265,251,ink,ink,p[3]));
      if(S===1||S===5)continue;
      c.save();c.clip();
      for(let i=0;i<d.length-4;){
        const stop=min(d.length-2,i+2*floor(rand(3,13)));
        const x=d[i],y=d[i+1],x2=d[stop],y2=d[stop+1];
        const shade=y>y2?p[7]+'32':S===7?'#e9faffbf':p[4]+(j?'47':'61');
        const h=(base-y)*rand(.54,1),dx=rand(.16,.74)*h;
        if(h>0){
          const fac=d.slice(i,stop+2);
          for(let k=1;k<fac.length;k+=2)fac[k]-=1;
          shape([...fac,x2+dx*.48,y2+h*.33,x2+dx*.44,y2+h*.31,x2+dx*.87,y+h*.91,x2+dx*.56,y+h*.68,x+dx,y+h,x+dx*.27,y+h*.35],shade);
          if(y2>y)for(let k=i;k<stop;k+=2){
            const u=d[k],v=d[k+1],q=rand(.14,.75);
            shape([u,v,u+rand(1,5),v,u+dx*q,v+h*q],p[4]+'63');
          }
        }
        i=stop;
      }
      rect(0,base-118,TW,136,ramp(base-118,136,p[3]+'00',p[3]+'7d'));
      c.restore();
    }
  }
  function pine(x,y,h,f,lit){
    rect(x-h*.015,y-h*.8,h*.03,h*.8,f);
    for(let i=0;i<6;i++){
      const w=h*(.043+i*.029), t=y-h+i*h*.117;
      shape([x,t,x+w*.65,t+h*.21,x+w,t+h*.29,x,t+h*.25,x-w,t+h*.3,x-w*.37,t+h*.17],f);
      if(lit)shape([x,t,x+w,t+h*.285,x+w*.25,t+h*.17],lit);
    }
  }
  function crown(x,y,h,f){
    rect(x-h*.026,y-h*.79,h*.052,h*.79,f);
    for(let j=0;j<16;j++){
      const a=rand(TAU),r=rand(h*.25),t=rand(.07,.24)*h;
      const u=x+cos(a)*r,v=y-.69*h+sin(a)*r;
      oval(u,v,t,t*.8,f);
      oval(u+t*.21,v-t*.53,t*.76,t*.34,p[9]+(S===6?'86':'bf'))
    }
  }
  // 老都の尖塔。一本ごとに軒高・窓の灯り・屋根を変える。
  function tower(x,y,w,h,style,f){
    const left=x-w*.5, top=y-h, lit=p[4];
    rect(left,top,w,h,f);
    rect(x+w*.11,top,w*.39,h,p[3]+'45');
    rect(left+w*.2,top,w*.06,h,'#160f331d');
    for(let j=0;j<h-8;j+=rand(12,21)){
      rect(left-w*.04,top+j,w*1.08,1.8,f);
      rect(x,top+j,w*.54,.8,p[4]+'79');
      for(let k=0;k<3;k++){
        if(rand()<.3)continue;
        const xx=x+(k-1)*w*.25,yy=top+j+6;
        rect(xx,yy,w*.075,rand(2,5),rand()>.42?lit:'#11092752');
      }
    }
    rect(left-w*.1,top-4,w*1.2,6,f);
    rect(left-w*.1,top,w*1.2,1,p[4]+'7d');
    const r=style===1?w*2.69:w*1.22;
    if(style===2){
      oval(x,top-4,w*.59,w*.74,f);
      shape([x-w*.56,top-7,x,top-r,x+w*.54,top-6],f);
      shape([x,top-r,x+w*.54,top-6,x+w*.13,top-11],p[4]+'77')
    }else if(style===3){
      for(let j=0;j<6;j++)rect(left+j*w/5-w*.06,top-9,w*.13,5,f);
      return;
    }else{
      shape([left-w*.25,top-3,x-w*.44,top-10,x,top-r,x+w*.41,top-10,left+w*1.22,top-3],f);
      shape([x,top-r,x+w*.43,top-9,x+w*.72,top-3,x+w*.11,top-6],p[3]+'82');
    }
    rect(x-.52,top-r-15,1.1,17,f);
    if(w>16){
      oval(x,top-r-14,2,2,lit);
      shape([x,top-r-13,x-6,top-r-15,x-19,top-r-10,x-7,top-r-10,x,top-r-8],'#bb4560');
    }
    if(w>22){
      oval(x,top+12,w*.21,w*.21,lit);
      ring(x,top+12,w*.18,f,2); rect(x-.5,top+12-w*.19,1,w*.38,f);rect(x-w*.19,top+11.5,w*.38,1,f);
    }
  }
  function castle(f,skyward=false){
    for(let i=0;i<29;i++){
      const x=rand(-115,115),h=rand(36,146)*(1-abs(x)/165);
      tower(x,0,rand(7,16),h,S===5?2:floor(rand(4)),f);
    }
    const style=S===5?2:1;
    if(skyward){
      ring(0,-131,83,p[4]+'6d',1.6);ring(0,-131,94,p[4]+'52',1);
      star(0,-225,9,p[4]);star(0,-225,17,p[4]+'68');
      tower(-41,-36,16,99,style,f);tower(43,-41,16,88,style,f);
      tower(-26,-14,15,148,style,f);tower(28,-18,14,132,style,f);
      tower(0,-42,41,76,2,f);tower(0,-143,8,24,1,f);
      glow(0,-133,33,p[4]+'64')
    }else{
      tower(-8,-41,29,123,style,f);tower(18,-42,19,93,style,f);
      tower(-32,-21,14,111,style,f);tower(38,-17,11,93,style,f);
    }
    tower(-4,0,43,84,2,f);
    for(let i=-3;i<=3;i++){
      if(!i)continue;
      tower(i*23+rand(-6,6),0,rand(11,19),rand(40,81),style,f);
    }
    for(let i=0;i<15;i++)tower(rand(-111,111),3,rand(6,23),rand(11,37),3,f);
    glow(0,-75,128,p[4]+'28');
  }
  function windmill(f,a){
    shape([-11,0,-5,-67,5,-67,11,0],f);oval(0,-64,6,8,f);
    shape([0,-67,5,-67,11,0,3,0],p[9]);
    rect(-4,-23,5,10,p[4]);rect(-3,-44,4,7,p[4]);
    c.save();c.translate(0,-62);c.rotate(a);
    for(let i=0;i<4;i++){
      c.rotate(TAU/4);rect(-.8,-55,1.6,58,f);rect(0,-55,9,37,f);
      for(let j=20;j<54;j+=4)rect(1,-j,7,2.8,p[4]+'c6')
    }
    oval(0,0,4,4,p[4]);
    c.restore()
  }
  function pagoda(f){
    rect(-13,-91,26,94,f);rect(-1,-129,2,44,f);
    for(let i=0;i<4;i++){
      const w=21+4*i,y=-98+i*23;
      shape([-w,y+6,-w+8,y+8,0,y-14,w-8,y+8,w,y+6,w-3,y+13,-w+3,y+13],f);
      rect(1-w,y+11,2*w-2,1.8,p[4]+'96');
      rect(2-w,y+13,4,6,p[3]);rect(w-6,y+13,4,6,p[3]);
      for(let j=0;j<4;j++)rect(-10+6*j,y+15,3,5,p[4])
    }
  }
  function spiritTree(f){
    for(let j=0;j<2;j++){
      shape([-12,3,2,-84,-21,-162,-65,-212,-41,-179,-72,-209,-18,-152,9,-104,11,-203,31,-203,23,-157,112,-230,76,-180,17,-124,14,-49,29,0],f);
      c.scale(-1,1);
    }
    for(let i=0;i<180;i++){
      const x=rand(-163,163),y=-249+x*x*.0027+rand(-18,18),r=rand(8,46);
      oval(x,y,r,r*.53,f);oval(x,y-r*.43,r*.71,r*.15,p[9]+'7a');
      if(i%4===0){
        const h=rand(6,119);
        rect(x,y,1,h,p[11]+'72');glow(x,y+h,12,p[11]+'82');
        oval(x,y+h,1.5,2,p[11]);
      }
    }
    shape([-12,-46,0,-128,12,-46,0,-23],p[4]+'52');glow(0,-72,48,p[9]+'92');
    star(0,-72,13,p[11]);
  }
  function shrine(f){
    ring(0,-122,76,f,10);ring(0,-122,65,p[4]+'af',1.5);
    for(let i=0;i<14;i++){
      const a=TAU*i/14;star(cos(a)*75,-122+sin(a)*75,4,p[4])
    }
    for(let i=-3;i<=3;i++){
      const x=i*32,h=rand(36,107);
      shape([x-13,0,x-11,-h,x+7,-h-12,x+14,0],f);
      rect(x-9,-h+7,3,h-20,p[4]+'80');
    }
    glow(0,-122,48,p[4]);star(0,-122,14,p[4])
  }
  function island(kind,f){
    const d=[-132,-4];
    for(let x=-126;x<136;x+=7)d.push(x,rand(-7,1));
    for(let x=128;x>=-130;x-=7)d.push(x,rand(25,119)*(1-abs(x)/140)+7);
    shape(d,f);
    for(let j=0;j<30;j++){
      const x=rand(-113,114);
      shape([x-7,3,x+12,0,x+rand(-11,11),rand(32,113)*(1-abs(x)/121)],f);
      rect(x,5,rand(.3,4),rand(11,36),p[4]+'22')
    }
    for(let j=0;j<22;j++){
      const x=rand(-110,110);
      oval(x,-5,rand(6,18),rand(7,19),f)
    }
    if(kind===1)castle(f,true);
    if(kind===2)shrine(f);
    if(!kind)for(let j=0;j<12;j++)pine(rand(-91,92),1,rand(16,64),f,p[9]+'70');
    for(let k=0;k<3;k++){
      const x=[-74,-94,37][k],h=rand(160,325),w=rand(6,21);
      rect(x,0,w,h,ramp(0,h,'#fff6ccbc','#cae3f554','#ffe8f600'));
      for(let z=0;z<11;z++)rect(x+rand(-3,w+3),2,rand(.6,2),h*rand(.3,.93),ramp(0,h,'#fff7dabe','#ffe6f400'));
      for(let z=0;z<36;z++)rect(x+rand(-11,w+11),rand(h*.74),1,rand(1,6),'#fff8d7ae')
    }
  }
  // 平原の地面は地形関数で決め、町並みと木々の足元を合わせる。
  function ground(x){
    const a=TAU*x/TW;
    return 480-(S===5?8:34)*(1+sin(a*2-1.1+S)*.69+sin(a*6)*.27+sin(a*11)*.1);
  }
  function town(){
    const d=[],ink=p[7],far=p[6],rim=p[4];
    for(let x=0;x<=TW;x+=2)d.push(x,ground(x)+rand(4));
    shape([...d,TW,522,0,522],ramp(380,144,ink,ink,p[5]));
    if(S===0||S===10||S===5){
      for(let i=0;i<220;i++){
        const x=rand(TW),y=ground(x)+4;
        repeatAt(x,y,rand(.32,1.04),()=>tower(0,0,rand(6,19),rand(12,52),floor(rand(4)),far))
      }
    }
    if([0,10,5,1,7].includes(S)){
      const x=S===5?364:1445;
      repeatAt(x,ground(x),S===1||S===7?.65:1.1,()=>castle(ink));
      if(S===5)repeatAt(1466,ground(1466),1.24,()=>castle(ink))
    }
    mills=[];
    if(S===1)for(let x=88;x<TW;x+=rand(148,341))mills.push([x,ground(x),rand(.63,1.36),rand(TAU)]);
    if(S===3||S===9){
      for(let j=0;j<15;j++){
        const x=rand(TW);
        repeatAt(x,ground(x),rand(.48,1.23),()=>S===3?pagoda(ink):tower(0,5,rand(14,40),rand(58,224),3,ink))
      }
    }
    if(S===4||S===8||S===9){
      repeatAt(267,ground(267)+5,1.26,()=>shrine(ink));
      repeatAt(1029,ground(1029),.58,()=>shrine(ink));
      repeatAt(1838,ground(1838),.96,()=>shrine(ink));
    }
    if(S===6){
      repeatAt(202,ground(202),1.12,()=>spiritTree(ink));
      repeatAt(1015,ground(1015),.7,()=>spiritTree(ink));
      repeatAt(1881,ground(1881),1.42,()=>spiritTree(ink))
    }
    for(let i=0;i<(S===4?26:260);i++){
      const x=rand(TW),y=ground(x)+5;
      repeatAt(x,y,1,()=>{
        if(S===4)shape([-10,0,-7,-48,-1,-59,7,-48,9,1],ink);
        else if(S===9)shape([-10,0,-7,-rand(4,60),3,-18,9,1],ink);
        else if(S===3||S===6||S===1)crown(0,0,rand(14,S===6?148:51),ink);
        else pine(0,0,rand(7,46),ink,p[9]+'71')
      })
    }
    if(S===0||S===10||S===2||S===8||S===6){
      repeatAt(505,S===2?205:342,.32,()=>island(0,far));
      repeatAt(337,289,.24,()=>island(0,ink));
      if(S!==6)repeatAt(186,338,S===2?1.16:.96,()=>island(S===8?2:1,ink));
      if(S===2||S===8)repeatAt(1450,307,.69,()=>island(2,ink));
      repeatAt(1897,275,.66,()=>island(0,ink));
    }
    // 湖上の石橋と町あかり
    if(S===0||S===5||S===10||S===7){
      const g=ramp(412,104,ink,far);
      for(let i=0;i<30;i++){
        const x=i*(TW/30);
        c.beginPath();c.moveTo(x,517);c.lineTo(x,443);c.lineTo(x+74,443);c.lineTo(x+74,517);c.lineTo(x+68,517);c.lineTo(x+68,480);
        c.bezierCurveTo(x+68,446,x+6,446,x+6,480);
        c.lineTo(x+6,517);c.fillStyle=g;c.fill();
        rect(x+4,443,1.2,70,rim+'4d');
        rect(x-1,425,2,22,ink);glow(x,425,11,'#ffc45999');oval(x,425,2,3,rim)
      }
      for(let i=0;i<150;i++){
        const x=rand(TW),y=rand(488,510);tower(x,523,rand(4,14),523-y,rand()<.64?0:3,ink)
      }
    }
    rect(0,444,TW,92,ramp(444,92,p[3]+'00',p[3]+'6c'))
  }
  function lake(city){
    const high=S===2||S===8;
    if(S===1||S===4){
      // 山麓の段々畑と、風が彫った砂丘
      const strip=S===1?['#76a764','#4b8a59','#255756']:['#e0945e','#ba614b','#a04a42'];
      rect(0,514,TW,386,ramp(514,385,p[6],p[8]));
      for(let j=0;j<5;j++){
        const d=[],y0=475+44*j;
        for(let x=0;x<=TW;x+=4){
          const a=x*TAU/TW;
          const y=y0+21*sin(a*3+j*1.95)+10*sin(a*5+j*.82)+8*sin(a*8);
          d.push(x,y);
        }
        shape([...d,TW,812,0,812],ramp(y0-39,135,strip[0],strip[1],strip[2]));
        shape(d,p[4]+'85',2.2);
        if(S===1){
          for(let i=0;i<d.length-8;i+=4){
            const x=d[i],y=d[i+1];
            if(i%20===0)shape([x,y,x+86,y+83],p[4]+'4d',1.22);
            for(let k=0;k<3;k++)oval(x+rand(9),y+rand(36),rand(.6,2),rand(.7,1.7),k===0?'#ffffff98':'#fff6adbc')
          }
        }else{
          for(let i=0;i<d.length-6;i+=2){
            const x=d[i],y=d[i+1];
            if(d[i+3]>y)shape([x,y,x+5,d[i+3],x+112,y+82,x+94,y+83],'#863d3b23');
            if(i%12===0)rect(x,y+rand(5,34),rand(4,20),1,p[4]+'68')
          }
        }
      }
    }else if(high){
      rect(0,502,TW,398,ramp(502,398,p[5],p[10],p[6],p[7]));
      mist(true);
    }else{
      rect(0,514,TW,386,ramp(514,386,p[3],p[10],p[7],p[8]));
      c.globalAlpha=.56;
      for(let j=0;j<90;j++){
        c.drawImage(city,0,513-j*3,TW,3,rand(-5,5),514+j*3,TW,3)
      }
      c.globalAlpha=1;
      for(let i=0;i<1650;i++){
        const x=rand(TW),y=rand(514,845);
        rect(x,y,rand(2,31),rand(.4,1.9),rand()>.49?p[4]+'3a':p[7]+'36')
      }
      if(S===5)for(let i=0;i<8;i++)repeatAt(rand(TW),rand(524,603),rand(.4,1.3),()=>{
        shape([-29,-4,28,-4,21,3,-21,3],p[7]);rect(-1,-46,1.5,46,p[7]);
        shape([-3,-43,-3,-7,-25,-7, -14,-22],p[4]);shape([2,-35,19,-7,2,-10],p[4])
      })
    }
  }
  function woods(){
    const ink=p[8],f=p[7];
    for(let i=0;i<2;i++){
      const h=i?815:701;
      const g=ramp(h-112,242,i?ink:f,i?'#0e1225':ink);
      let d=[];
      function hill(x){
        const k=x*TAU/TW;
        return h-84*sin(k*2+i*.98+S*.72)-44*cos(k*3+.55)-21*sin(k*7)
      }
      for(let x=0;x<=TW;x+=4)d.push(x,hill(x)+rand(-3,3));
      shape([...d,TW,H,0,H],g);
      for(let j=0;j<(S===4?21:172);j++){
        const x=rand(TW),y=hill(x)+8;
        repeatAt(x,y,1,()=>{
          if(S===4)shape([-14,4,-12,-64,2,-72,9,-69,19,4],i?ink:f);
          else if(S===9)shape([-14,4,-12,-rand(6,78),2,-rand(32,91),19,4],i?ink:f);
          else if(S===3||S===6||S===1||S===10)crown(0,0,rand(15,114),i?ink:f);
          else pine(0,0,rand(17,120),i?ink:f,(S===7?p[4]:p[9])+'8c');
        })
      }
    }
    for(let i=0;i<90;i++){
      const x=rand(TW),y=rand(675,888);
      glow(x,y,rand(4,11),p[3]+'4e');oval(x,y,1.8,1,'#ffdb99a1')
    }
  }
  // 鉄橋。線路上端が列車の車輪と接する。継ぎ目にも同じ桁間隔を使う。
  function bridge(){
    const ink='#0a0c1e',deep='#13132a',light='#775052',warm='#e8a362';
    rect(0,0,400,8,ramp(0,8,'#ffeea0','#a46249',deep));
    for(let x=0;x<400;x+=25){
      rect(x+1,7,23,12,deep);rect(x+1,8,21,2,light);
      rect(x+10,10,6,3,'#915842');
    }
    rect(0,18,400,28,ramp(18,28,warm,deep,ink));
    rect(0,22,400,19,deep);
    rect(0,23,400,1,light);
    rect(0,43,400,3,light);
    rect(0,46,400,9,ink);
    for(let i=0;i<400;i+=20){
      oval(i+4,31,2.8,2.8,ink);oval(i+4,30,1.55,1.55,light)
    }
    for(let i=0;i<=400;i+=100){
      rect(i-5,19,12,25,ink);
      rect(i+5,19,1.5,25,light);
    }
    // 桁の奥に下段の手すりと交差筋
    for(let i=0;i<400;i+=80){
      shape([i,50,i+80,112],deep,6);
      shape([i+80,52,i,112],deep,6);
      rect(i,53,7,57,ink)
    }
    rect(0,106,400,14,deep);rect(0,107,400,2,light);
    for(const x of [0,400]){
      at(x,0,1,()=>{
        for(let j=0;j<2;j++){
          c.scale(-1,1);
          shape([0,48,148,48,29,174,25,225,0,225],ink);
          shape([30,63,112,63,30,138],deep);
          shape([35,68,94,68,35,122],ink);
          shape([149,53,29,178,25,225],light,1.6)
        }
        rect(-20,61,40,164,deep);
        for(const j of [69,137,205]){
          rect(-14,j,28,60,ink);
          shape([-16,j,16,j+58,16,j,-16,j+58],deep,5)
        }
        rect(-43,42,86,19,ink);rect(-43,46,86,2,light);
        rect(-38,57,76,8,light);rect(-38,59,76,8,ink);
        glow(0,31,27,'#ff9d386e');oval(0,31,5,5,warm);oval(0,31,3,3,'#fffdbf')
      })
    }
  }
  function platform(){
    const dark='#141628',ink='#282139',gold='#d18c4f',bronze='#925339',light='#fff8c6';
    // 鉄と琥珀ガラスのホーム
    for(let side=0;side<2;side++){
      c.save();if(side){c.translate(W,0);c.scale(-1,1)}
      rect(0,45,39,433,dark);
      rect(23,42,14,436,ink);rect(36,50,2,425,gold);
      rect(9,46,5,432,bronze);
      for(let i=0;i<12;i++){
        const y=39+i*35;
        rect(2,y,31,3,bronze);oval(26,y+11,3,3,gold)
      }
      for(let i=0;i<3;i++){
        rect(0,401+i*22,56,54,dark);rect(0,402+i*22,56,3,gold)
      }
      shape([0,57,187,57,144,101,0,101],dark);
      shape([0,102,152,102,143,108,0,108],bronze);
      rect(0,94,155,3,gold);
      c.beginPath();c.arc(169,233,126,Math.PI,Math.PI*1.5);c.strokeStyle=dark;c.lineWidth=12;c.stroke();
      c.strokeStyle=gold;c.lineWidth=1.7;c.stroke();
      ring(63,130,21,ink,8);ring(63,130,20,gold,1);
      rect(109,128,4,65,ink);
      oval(111,194,6,10,gold);
      shape([89,218,111,194,133,218,125,262,111,274,96,262],dark);
      shape([95,221,127,221,121,258,100,258],ramp(221,39,'#ec833d',light,'#ffb757'));
      rect(106,220,3,39,bronze);rect(117,220,2,39,bronze);
      rect(88,216,46,2,gold);rect(96,261,30,2,gold);
      glow(111,241,80,'#ffbd455c');glow(111,241,42,'#ffe09f93');c.restore()
    }
  }
  function build(stage){
    S=stage;p=colors[S];seed=1834709+stage*19;
    const backdrop=layer(W,540,sky);
    const wind=layer(TW,520,clouds),peaks=layer(TW,530,mountains);
    const city=layer(TW,534,town);
    const water=layer(TW,900,()=>{
      lake(city);
      c.globalCompositeOperation='destination-over';
      c.drawImage(city,0,0);
      c.globalCompositeOperation='source-over'
    });
    const shore=layer(TW,900,woods);
    const rail=layer(400,225,bridge);
    const station=layer(W,480,platform);
    const light=layer(1100,530,()=>{
      if(S===9)return;
      const muted=S===7||S===8||S===6;
      for(let j=0;j<16;j++){
        const a=rand(-1.24,.8);
        const k=rand(.004,.15);
        const x=760,y=228;
        shape([x+sin(a)*42,y+cos(a)*42,x+sin(a)*680,y+cos(a)*680,x+sin(a+k)*680,y+cos(a+k)*680],
          ramp(202,259,p[11]+'00',p[11]+(muted?'0b':'13'),p[11]+'00'))
      }
      glow(744,262,312,p[11]+(muted?'15':'29'));
      glow(744,236,152,p[11]+(muted?'15':'31'))
    });
    cache={stage,backdrop,wind,peaks,water,shore,rail,station,light};
  }
  function pan(v,d,from=0,to=v.height,y=0){
    const width=v.width-2,dx=((d%width)+width)%width;
    for(let x=-dx;x<W;x+=width)c.drawImage(v,0,from,v.width,to-from,x,from+y,v.width,to-from);
  }
  function falls(t,d){
    // 街のレイヤーと同じ位置で、水しぶきだけを動かす。
    if(![0,2,8,10].includes(S))return;
    const scale=S===2?1.16:.96;
    const x=(186+200-d*.062%TW+TW)%TW-200;
    seed=85723;
    for(let i=0;i<45;i++){
      const a=(rand(1)+t*.66)%1;
      const dx=([-94,-74,37][i%3]+rand(-3,14))*scale;
      rect(x+dx,338+a*a*99*scale,1+.4*sin(i),1+6*a*scale,'#fff8dfaa')
    }
    star(x,338-225*scale,6+2*sin(t*2.26),'#fffdd4b8')
  }
  function air(t,dist){
    // 水面に残る夕日
    seed=839385;
    if(![1,2,4,8].includes(S))for(let i=0;i<93;i++){
      const y=rand(515,671),w=rand(.5,53);
      rect(1250+rand(-1,1)*(y-461)*.49+sin(i+t*1.5)*7-w/2,y,w,rand(.7,2.7),p[11]+'87')
    }
    if(S<6||S===10)for(let j=0;j<7;j++){
      const x=1650-((t*28+dist*.006+rand(195,334))%1740),y=247+sin(t*.8+j)*5+rand(-29,40),k=rand(4,10),z=k*(.27+sin(5*t+j)*.4);
      shape([x-k,y-z,x-.4*k,y-z*.91,x,y,x+k*.4,y-z,x+k,y-z*.86],p[7],1.65)
    }
    if(S===7||S===6||S===8||S===3||S===9||S===10){
      for(let i=0;i<112;i++){
        const q=rand(.25,1),x=1680-(rand(1760)+(dist*.29+t*30)*q)%1760,y=((rand(875)+(S===6||S===9?-1:1)*t*64*q)%875+875)%875;
        if(S===8)star(x,y,rand(.3,3),p[11]+'ac');
        else if(S===3||S===10)shape([x,y,x+8*q,y-3,x+13*q,y-1,x+7*q,y+1.5],S===10?'#fff3d9bc':'#ec551ff2');
        else{
          const light=S===9?'#ff8844':p[11];
          if(S!==7&&i%5===0)glow(x,y,q*(12+5*sin(t*2.8+i)),light+'8f');
          oval(x,y,q*2.6,q*2.6,light+'c7');
        }
      }
    }
    if(S===0||S===8||S===10){
      for(let j=0;j<3;j++){
        const t0=(t+j*4.35)%16;
        if(t0>1.4)continue;
        const x=1365-531*j-t0*236,y=42+t0*105;
        const g=c.createLinearGradient(x,y,x+155,y-69);
        g.addColorStop(0,'#ffe7afcd');g.addColorStop(1,'#fff3cf00');
        c.globalAlpha=sin(t0*Math.PI/1.4);
        shape([x,y,x+155,y-69],g,1.6);glow(x,y,9,p[11]+'8d');
        star(x,y,3,'#ffffff');c.globalAlpha=1
      }
    }
  }
  function draw(ctx,stage,t,dist,railY,mode){
    if(!cache||stage!==cache.stage)build(stage);
    c=ctx;c.save();
    const isStation=mode==='station',d=mode==='ride'?dist:0;
    const {backdrop,wind,peaks,water,shore,rail,station,light}=cache;
    // 発車時は景色を伸縮せず、カメラの高さだけを変える。
    const rise=675-railY;
    if(rise>0)rect(0,895-rise*.61,W,5+rise*.61,'#101325');
    c.save();c.translate(0,-rise*.61);
    c.drawImage(backdrop,0,0);
    pan(wind,d*.009+t*2.5,67);
    pan(peaks,d*.026,90);
    pan(water,d*.062,0);
    falls(t,d);
    for(const [x,y,s,angle] of mills){
      const xx=(x+130-d*.062%TW+TW)%TW-130;
      at(xx,y,s,()=>windmill(p[7],angle+t*.47/s))
    }
    c.drawImage(light,506,72);
    air(t,dist);
    pan(shore,dist*.235,402);
    c.restore();
    if(isStation||rise>0){
      c.save();
      c.globalAlpha=clamp(1-d/212);
      c.drawImage(station,-d,railY-480);
      c.restore()
    }
    if(rise>0){
      c.save();
      c.translate(0,railY+107);c.scale(1,(H-railY-107)/118);
      pan(rail,dist,107,225,-107);
      c.restore();
    }
    pan(rail,dist,0,rise>0?107:rail.height,railY);
    c.restore();c=null;
  }
  return {draw};
})();
