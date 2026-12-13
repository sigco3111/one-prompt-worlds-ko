// 遠景では旗印・毛色・羽織の色で、近景では衣の重なりと足運びで隊を描き分ける。
(() => {
  'use strict';
  const tau = 2*Math.PI;
  const ink='#111925', iron='#263349', sheen='#627891', glint='#c6deea';
  const black='#0d1520', plum='#4e2330', rust='#882623', red='#d43221', orange='#ff6830';
  const ochre='#a26128', amber='#e99321', gold='#ffce44', pearl='#fff2ad', white='#fffae5';
  const skin='#f5b268', blush='#be5934', ocean='#236a76', teal='#45beb4', jade='#0e404e';
  const bay='#a34926', umber='#582728', chestnut='#e37934', honey='#ffab51';
  const bank=new Map();

  // 整数格子上に輪郭を置く。1ドットは地図の基準表示で0.5px。
  function pixelArt() {
    const image=document.createElement('canvas');
    image.width=100; image.height=92;
    const c=image.getContext('2d');
    c.translate(50,80);
    function rect(col,x,y,w=1,h=1) {
      c.fillStyle=col;
      c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    }
    function line(col,w,...points) {
      const start=Math.floor(w*.5);
      for(let i=2;i<points.length;i+=2) {
        const x=points[i-2],y=points[i-1],a=points[i],b=points[i+1];
        const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))));
        for(let j=0;j<=n;j++)rect(col,x+(a-x)*j/n-start,y+(b-y)*j/n-start,w,w);
      }
    }
    function fill(col,...points) {
      const rows=points.filter((_,i)=>i%2);
      const low=Math.floor(Math.min(...rows)),high=Math.ceil(Math.max(...rows));
      for(let y=low;y<=high;y++){
        const at=[];
        for(let i=0;i<points.length;i+=2){
          const j=(i+2)%points.length;
          const x1=points[i],y1=points[i+1],x2=points[j],y2=points[j+1];
          if((y1>y)===(y2>y))continue;
          at.push(x1+(x2-x1)*(y-y1)/(y2-y1));
        }
        at.sort((a,b)=>a-b);
        for(let i=0;i<at.length-1;i+=2)rect(col,Math.round(at[i]),y,Math.round(at[i+1])-Math.round(at[i])+1);
      }
    }
    function oval(col,x,y,w,h) {
      for(let i=-h;i<=h;i++){
        const a=Math.round(w*Math.sqrt(1-i*i/(h*h)));
        rect(col,x-a,y+i,a*2+1);
      }
    }
    return {image,c,rect,line,fill,oval};
  }

  // 真横、斜め、正面・背面で顔と笠、旗の見え方を変える。左右は描画時に反転する。
  function person(kind,turn,step) {
    const p=pixelArt(),{c,rect,line,fill,oval}=p;
    const horse=kind===1,blue=kind===2;
    const back=turn<0, straight=Math.abs(turn)===2;
    const span=straight?0:turn===0?1:.74;
    const coat=blue?ocean:horse?iron:red;
    const trim=blue?teal:horse?amber:orange;
    const edge=blue?jade:horse?plum:rust;
    const bounce=step===0?0:-1;

    function standard() {
      const x=straight?-8:turn===0?-8:-10;
      c.save(); c.translate(x,-51+bounce);
      line(ink,3,0,2,0,42);
      rect(amber,0,2,1,40);
      rect(ink,-6,2,14,3);
      rect(gold,-5,3,12);
      rect(pearl,-1,0,3,2);
      fill(ink,-6,4,6,4,6,14,5,20,6,25,-6,25,-7,20,-6,12);
      fill(red,-5,5,5,5,5,14,4,20,5,24,-5,24,-6,20,-5,12);
      rect(gold,-5,5,11,3);
      rect(gold,-5,21,10,2);
      rect(rust,4,8,1,8);
      rect(orange,-5,8,1,12);
      fill(white,0,9,4,14,0,19,-4,14);
      rect(red,-1,13,3,3);
      c.restore();
    }

    // 馬の軀は向きに応じて短縮し、遠い二脚、胴、騎手、首の順に重ねる。
    function mount() {
      const width=Math.round(7+span*7);
      const a=straight?4:width-3;
      for(const near of [-1,1])for(const end of [-1,1]){
        const x=(straight?near:end)*a+(straight?end:near)*2;
        const dy=(back?-end:end)*(straight?3:turn===0?0:1.6)+near*.7;
        const stride=step*near*(end===-1?3:4);
        const foot=x+Math.round(stride*span)+(straight?near:0);
        const bottom=Math.min(0,Math.round(dy))-Math.max(0,stride>0?3:0);
        const knee=x+Math.round((stride+end)*span*.55);
        line(black,4,x,-12,knee,-7,foot,bottom-1);
        line((straight?end:near)===1?chestnut:bay,2,x,-12,knee,-7,foot,bottom-2);
        rect(black,foot-1,bottom-2,4,2);
        rect(white,foot-1,bottom-4,2,2);
      }
      const tail=-width+1;
      if(!back){
        line(black,5,tail,-15,tail-3,-15,tail-4,-11,tail-5+step,-7);
        line(umber,2,tail-1,-15,tail-3,-13,tail-4,-8);
      }
      oval(ink,0,-15,width+1,straight?9:8);
      oval(umber,0,-15,width,straight?8:6);
      oval(bay,0,-16,width-1,straight?7:5);
      oval(chestnut,-1,-17,width-2,straight?6:4);
      oval(honey,-width*.54,-18,2,1);
      if(!straight){
        rect(ink,-7,-22,14,10);
        rect(red,-6,-21,12,8);
        rect(gold,-6,-14,12,1);
        rect(amber,-1,-21,2,7);
        rect(orange,-6,-21,1,7);
        rect(ink,6,-16,2,5);rect(amber,7,-15,1,3);
      }
      if(back){
        const root=straight?0:-width*.65;
        line(black,5,root,-15,root-1,-10,root+step,-6);
        line(umber,2,root,-15,root-1,-11,root,-7);
      }
    }
    function horseHead() {
      c.save();
      c.translate(Math.round(span*12),back?-6:straight?4:0);
      const face=straight?0:4;
      fill(ink,-6,-16,-5,-23,-3,-29,2,-31,7,-27,5,-18,4,-12,-3,-10);
      fill(bay,-4,-16,-3,-24,0,-28,4,-26,3,-18,3,-13,-3,-12);
      fill(chestnut,-2,-15,0,-23,4,-25,3,-18,2,-15);
      line(ink,3,-5,-20,-4,-26,-1,-31);
      line(black,2,-2,-30,-3,-35,0,-31);
      line(black,2,3,-30,5,-34,5,-28);
      oval(ink,face,-26+bounce,6,6);
      oval(bay,face,-26+bounce,5,5);
      oval(chestnut,face+1,-27+bounce,4,3);
      const nose=face+(straight?0:4);
      if(!back||!straight){
        line(ink,7,face,-26+bounce,nose,-21+bounce);
        line(chestnut,5,face,-26+bounce,nose,-21+bounce);
        line(pearl,2,face,-29+bounce,nose,-22+bounce);
        rect(black,nose-3,-22+bounce,7,4);
        rect(umber,nose-2,-21+bounce,5,2);
        rect(white,face-3,-28+bounce,3,2);
        rect(black,face-2,-28+bounce,2,2);
        if(straight)rect(black,face+2,-28+bounce,2,2);
        line(red,2,face-4,-28+bounce,nose-2,-23+bounce,nose+3,-24+bounce);
        rect(gold,face-4,-26+bounce,2,2);
        if(!straight)line(amber,1,face-3,-25+bounce,-5,-20,-10,-22);
      }
      if(back&&straight)line(ink,4,0,-31,-2,-19);
      c.restore();
    }

    function feet() {
      for(const s of [-1,1]){
        const v=s*step;
        const x=s*(straight?4:3)+Math.round(v*span*2.3);
        const foot=v<0?-3:0;
        line(ink,5,s*3,-11,x,-5,x,foot-3);
        line(s===1?sheen:iron,2,s*3,-9,x,-5,x,foot-3);
        rect(black,x-2,foot-3,5+Math.round(span),3);
        rect(ochre,x-1,foot-2,4,1);
        rect(glint,x-1,-6,2,2);
      }
    }
    function body() {
      fill(ink,-6,-21,5,-21,7,-16,6,-12,8,-7,-7,-7,-6,-15);
      fill(edge,-5,-20,5,-20,5,-12,6,-9,-6,-9,-4,-14);
      rect(coat,-4,-19,9,6);
      rect(trim,-4,-18,8);
      rect(trim,-4,-16,8);
      rect(edge,1,-19,1,5);
      rect(ink,-5,-14,11,2);
      rect(gold,-4,-14,9);
      rect(amber,-1,-14,3,2);
      for(let i=-1;i<=1;i++){
        rect(coat,i*4-1,-12,3,3);
        rect(trim,i*4-1,-11,3);
      }
      for(const s of [-1,1]){
        if(!back&&blue&&s===1)continue;
        const x=s*7+Math.round(step*s*span);
        line(ink,5,s*5,-18,x,-14,x,-12);
        line(edge,3,s*5,-18,x,-14);
        rect(trim,s*6-1,-18,3,2);
        rect(gold,s*6,-18);
        rect(sheen,x-1,-15,2);
        rect(skin,x-1,-13,2,2);
      }
      if(back){
        line(ink,3,-4,-20,4,-13);
        line(amber,1,-4,-20,4,-13);
      }
      if(horse) {
        for(const s of [-1,1]) {
          line(ink,4,s*4,-10,s*6,-5,s*6,-3);
          rect(gold,s*6-1,-4,3);
        }
      }
    }
    function head() {
      oval(ink,0,-23,7,7);
      if(!back){
        const x=straight?0:turn===0?4:2;
        rect(blush,x-4,-25,8,6);
        rect(skin,x-3,-25,7,5);
        rect(pearl,x,-23,3,2);
        rect(ink,x-3,-24,3,2);
        if(!span||turn!==0)rect(ink,x+2,-24,2,2);
        rect(white,x-3,-24,1,1);
        rect(black,x-2,-20,5,2);
        rect(skin,x,-21,2,1);
      }else {
        rect(iron,-5,-25,11,6);
        rect(blue?teal:red,-5,-23,11);
        rect(sheen,-4,-20,9);
        if(!straight){rect(blush,5,-23,2,3);rect(skin,6,-23,1,2);}
      }
      if(blue){
        fill(ink,-10,-25,-8,-28,-3,-31,3,-31,9,-27,10,-24,-10,-24);
        fill(ocean,-8,-26,-2,-30,2,-30,7,-26);
        rect(teal,-5,-28,7);
        rect(white,-8,-26,17);
        if(back)rect(amber,0,-25,2,4);
      }else {
        oval(ink,0,-27,7,5);
        oval(iron,0,-27,6,4);
        oval(sheen,-2,-28,3,2);
        rect(glint,-3,-29,3);
        rect(ink,-8,-27,17,3);
        rect(horse?gold:red,-7,-27,15,1);
        const x=back?0:Math.round(span*4);
        rect(amber,x-1,-31,3,5);
        rect(gold,x,-31,1,4);
        if(horse) for(const s of [-1,1]){
          line(ink,4,x,-27,x+s*5,-31,x+s*7,-35);
          line(amber,2,x,-27,x+s*5,-31,x+s*7,-35);
          line(pearl,1,x,-28,x+s*5,-32,x+s*7,-36);
        }
      }
    }
    function insignia() {
      // 一目で区別できるよう、鉄砲隊は濃い羽織に銀色の斜線。
      const tipX=straight?13:19, tipY=-17+turn*3;
      line(ink,4,-5,-12,7,-15,tipX,tipY);
      line(sheen,2,4,-15,tipX,tipY);
      line(glint,1,5,-16,tipX,tipY-1);
      line(ochre,2,-5,-12,6,-15);
      rect(skin,1,-15,3,3); rect(skin,7,-16,3,3);
    }
    if(kind===0&&!back)standard();
    if(horse){if(back)horseHead(); mount();}
    else feet();
    c.save();
    c.translate(horse?-Math.round(span*2):0,(horse?-14:0)+bounce);
    if(blue&&back)insignia();
    body(); head();
    if(blue&&!back)insignia();
    c.restore();
    if(horse&&!back)horseHead();
    if(horse&&back&&straight){
      line(black,4,0,-16,-1,-11,step,-5);
      line(umber,1,0,-16,-1,-11,step,-6);
    }
    if(kind===0&&back)standard();
    return p.image;
  }

  function vessel(turn,frame) {
    const p=pixelArt(), {c,rect,line,fill,oval}=p;
    const straight=Math.abs(turn)===2,back=turn<0;
    const span=straight?0:turn===0?1:.71,depth=straight?turn*.5:turn*.71;
    // 船首・船尾と甲板の左右舷を別々に投影し、船首の向きで帆の描画順を交換。
    const tip=(u,v,z=0)=>[Math.round(u*span-v*depth),Math.round((u*depth+v*span)*.48-z-12)];
    const hull=(z,w,l)=>[tip(l,0,z+4),tip(l*.55,w,z),tip(-l*.67,w,z+1),tip(-l,w*.6,z+4),
      tip(-l,-w*.6,z+4),tip(-l*.67,-w,z+1),tip(l*.55,-w,z)];
    const deck=hull(6,17,38),bottom=hull(-4,11,28);
    const ring=(arr,col,w)=>line(col,w,...arr.flat(),...arr[0]);
    const sea=straight?17:turn===0?34:29;
    oval('#0a3654',0,-4,sea,6);
    fill(black,...bottom.flat());
    for(let i=0;i<deck.length;i++){
      const j=(i+1)%deck.length;
      fill(ink,...deck[i],...deck[j],...bottom[j],...bottom[i]);
    }
    for(let z=-3;z<6;z++){
      const t=(z+4)/10;
      ring(hull(z,11+6*t,28+10*t),z===2?amber:z===3?gold:z>0?bay:umber,2);
    }
    fill(ochre,...deck.flat());ring(deck,black,3);ring(deck,gold,1);
    for(let u=-21;u<23;u+=7)line(honey,1,...tip(u,-11,6),...tip(u,11,6));
    for(const s of [-1,1])for(let u=-23;u<24;u+=8){
      line(ink,2,...tip(u,15*s,7),...tip(u,15*s,10));
      line(amber,1,...tip(u,15*s,10),...tip(u+7,15*s,10));
    }
    function cabin() {
      const [x,y]=tip(-26,0,8);
      rect(ink,x-8,y-10,17,11);
      rect(red,x-6,y-8,13,7);
      for(let i=-1;i<=1;i++)rect(white,x+4*i-1,y-7,2,4);
      fill(ink,x-10,y-8,x-6,y-15,x+6,y-15,x+10,y-8);
      line(sheen,2,x-9,y-10,x,y-12,x+9,y-10);
    }
    function sail(u,tall) {
      const [x,y]=tip(u,0,8);
      c.save(); c.translate(x,y);
      const h=tall?49:straight?29:33,w=tall?14:straight?10:9,f=frame===1?1:0;
      line(black,4,0,1,0,-h);
      line(amber,1,-1,0,-1,-h);
      line(black,2,-w,-h+9,0,0,w,-h+9);
      const mid=Math.round(-h*.48);
      fill(black,-w,-h+10,w,-h+6,w+3,mid,w+2,-7,-w,-6,-w+1,mid);
      fill(tall?pearl:'#ffcd72',-w+1,-h+11,w-1,-h+8,w+1,mid,w,-9,-w+2,-8,-w+2,mid);
      fill(white,-w+2,-h+12,-2,-h+11,-1,-11,-w+3,-9);
      for(let i=0;i<5;i++){
        const z=Math.round((-h+10)+(h-19)*i/4);
        line(ochre,1,-w+1,z,w+1,z+1);
      }
      if(tall) {
        oval(red,1,-24,6,6);
        fill(pearl,1,-28,5,-24,1,-20,-3,-24);
        rect(red,0,-25,3,3);
      }
      if(tall){
        fill(ink,1,-h-2,-16,-h-2-f,-12,-h+2,-16,-h+6+f,1,-h+6);
        fill(red,0,-h-1,-13,-h-f,-10,-h+2,-13,-h+5,0,-h+5);
        rect(gold,-6,-h+1,3,3);
      }else rect(gold,-1,-h,3,3);
      c.restore();
    }
    if(!back)cabin();
    if(back){sail(20,false);sail(-8,true);}
    else{sail(-8,true);sail(20,false);}
    if(back)cabin();
    return p.image;
  }

  function direction(a) {
    const i=(Math.round(a*8/tau)%8+8)%8;
    return {turn:[0,1,2,1,0,-1,-2,-1][i],flip:i>=3&&i<=5?-1:1};
  }
  function blit(c,x,y,unit,dir,kind,phase){
    const {turn,flip}=direction(dir),key=kind+':'+turn+':'+phase;
    if(!bank.has(key))bank.set(key,kind===3?vessel(turn,phase):person(kind,turn,phase));
    c.save();c.translate(Math.round(x),Math.round(y));
    c.scale(flip*unit*.5,unit*.5);
    c.imageSmoothingEnabled=unit<2;
    if(kind!==3){
      const radius=kind===1?Math.abs(turn)===2?12:21:10;
      c.fillStyle='#0b141da8'; c.beginPath(); c.ellipse(0,-.8,radius,3.8,0,0,tau); c.fill();
    }
    c.drawImage(bank.get(key),-50,-80);
    c.restore();
  }
  function foot(c,x,y,unit,dir,kind,bob=0) {
    blit(c,x,y,unit,dir,kind,bob>.36?1:bob<-.36?-1:0);
  }
  function junk(c,x,y,size,dir,t=0) {
    const bob=Math.sin(t*.0035)*Math.min(1.8,size*.038);
    c.save(); c.translate(x,y-size*.05); c.rotate(dir); c.scale(size/40,size/40);
    for(const s of [-1,1])for(let i=0;i<3;i++) {
      const k=(i/3+t*.00098)%1;
      c.strokeStyle='rgba(169,245,255,'+(.88-k*.8)+')';
      c.lineWidth=1;
      c.beginPath();c.moveTo(-5-16*k,s*(4+4*k));
      c.quadraticCurveTo(-9-16*k,s*(6+4*k),-12-16*k,s*(5+6*k));c.stroke();
    }
    c.restore();
    blit(c,x,y+bob,size/40,dir,3,Math.sin(t*.01)>0?1:0);
  }
  window.Column={foot,junk};
})();
