/* 谷の遠景、雲、海と島。地形は一度だけ焼き込み、水紋や生き物を別に重ねる。 */
const Valley=(()=>{
 const {R,F,sin,cos,sqrt,abs,min,max,use,sheet,set,rand,int,rect,dot,line,oval,diamond,edge,star,mix,grad}=Ink;
 const {leaves,tree,pine,rock,flowers,petal,greens}=Meadow;
 let island,sea,sky,clouds,ridge,forest=[],spangles=[],blooms=[];
 const mod=(x,v)=>(x%v+v)%v;
 function vapor(x,y,r){
  const p=['#9bd8ec','#c2eaf0','#ffefd4','#fffbe5'];
  const knots=[];
  for(let i=0;i<49;i++){
   const a=int(-r,r),b=int(2,R(r*.25)),h=R(Math.exp(-((a/r)**2)*2)*b*2);
   knots.push([a,h,b])
  }
  for(let j=0;j<4;j++)for(const [a,h,b] of knots)oval(x+a,y-h-j*3,b,b,p[j]);
  for(let i=0;i<55;i++){const w=int(1,R(r*.5));rect(x+int(-r*1.4,r*1.2),y-int(1,14),w,int(1,3),p[int(0,3)])}
 }
 function landscape(){
  sky=sheet(16,410,0,0,()=>{
   rect(0,0,16,410,grad(130,280,'#2374bd','#309cdd','#7cd9f2','#ffe69e'));
  });
  clouds=sheet(1140,260,0,250,()=>{
   set(277);
   for(let i=0;i<15;i++)vapor(i*79,-35+int(-7,4),int(42,79));
   vapor(200,-90,67);vapor(374,-134,45);vapor(860,-70,103);vapor(640,-92,49);
   for(let n=0;n<52;n++)rect(int(0,1140),int(-180,-47),int(3,49),int(1,3),'#fffbe561');
  });
  ridge=sheet(1800,240,900,220,()=>{
   set(268);
   for(let l=0;l<4;l++){
    const p=[['#b4dcda','#dff4de'],['#79b9d0','#acd4d8'],['#488fb5','#78c2c6'],['#327fa3','#48acaf']][l];
    for(let x=-900;x<900;x++){
     const a=x+153*l;
     let y=-74+16*l+sin(a/61)*20+cos(a/25)*12+sin(a/11)*4+sin(a*.3)*2+int(-2,2);
     if(l===1){
      const d=min(abs(x-195),abs(x+88)*1.42,abs(x+370)*1.21);
      y=min(y,-143+d*.98+7*sin(x/11)+int(-2,2));
     }
     rect(x,y,1,15-y,p[0]);rect(x,y,1,int(2,7),p[1]);
     if(y<-90){rect(x,y,1,-86-y+sin(x*.24)*8+int(0,10),'#c8e0ed');rect(x,y,1,(-90-y)*(.7+.36*cos(x*.09))+int(0,10),'#fffbea')}
     if(l>=2)rect(x,y-int(1,7),1,int(5,9),p[0]);
    }
    if(l===2){
     for(let i=-6;i<=6;i++){
      const x=-200+i*6,h=int(6,30)+(6-abs(i))*4,b=-47;
      rect(x-4,b-h,9,h+5,'#468caf');rect(x-4,b-h,4,h,'#82b5c2');
      for(let j=0;j<16;j++)rect(x-5+j*.3,b-h-j,10-j*.63,1,'#4279a1');
      rect(x,b-h-22,1,9,'#367099');rect(x+1,b-h-22,6,3,'#de7b6f')
     }
    }
   }
   for(let i=0;i<850;i++){
    let x=int(-900,900),y=int(-32,5);
    oval(x,y,12,4,y<-16?'#36909b':'#217886');
    rect(x,y-6,1,7,'#29828e')
   }
   for(let i=0;i<170;i++)rect(int(-900,900),int(-18,10),int(4,26),1,'#7fccc4')
  });
  sea=sheet(1800,990,900,320,()=>{
   rect(-900,-320,1800,990,grad(-220,690,'#68d3d6','#229bbe','#1c82ae','#2fb8cd','#39c8d4'));
   for(let i=0;i<11400;i++){
    const x=int(-900,900),y=int(-223,680);
    rect(x,y,int(1,14),int(1,2),['#83f2e535','#276ab133','#74e9f636','#f4ffff5a'][i%4]);
    if(i%12===0)rect(x+int(-6,6),y+3,int(2,6),1,'#cafffa86');
   }
  });
 }
 function land(){
  const width=1080,height=520;
  island=sheet(width,height,540,240,g=>{
   set(7706);
   const px=g.createImageData(width,height),data=new Uint32Array(px.data.buffer);
   const palette=(...list)=>list.map(s=>0xff000000|parseInt(s.slice(4,6)+s.slice(2,4)+s.slice(0,2),16));
   const grass=palette('73b84b','86c549','93cc4b','9ed44f','a9d952','b2dd58','bfdF60','c8e665');
   const shore=palette('5fb036','bddd42','e2ec68','937141','b37e49','cf9150','f0b75d','694b45','795343','4c5054','347c74','52d6bf','89efcf','efffda','34c8c5','2eb8bf');
   const mask=new Uint8Array(width*height);
   const hash=(x,y)=>sin(x*.068+y*.057)*.36+sin(x*.026-y*.08)*.35+cos(y*.177+x*.121)*.16+cos(x*.047+y*.033)*.44;
   for(let i=0;i<width;i++)for(let j=0;j<height;j++){
    const x=i-540,y=j-240,u=x+hash(x,y)*5+sin(y*.54)*1.5,v=y+hash(y,x)*3+rand()*1.5;
    let c=Town.cells[Town.keyAt(u,v)];
    if(!c||c.water)continue;
    const idx=i+j*width;
    mask[idx]=1;
    const l=hash(x,y)*1.1+hash(x*.47,y*.41)+rand()*.5+.22*sin(y*.84);
    data[idx]=grass[max(0,min(7,F(3.94+l*1.22)))];
   }
   for(let i=3;i<width-3;i++){
    let bank=0,cliff=0;
    const depth=R(sin(i*.13)*1.5+sin(i*.04)*2+sin(i*.77)*.9);
    for(let j=4;j<height-4;j++){
     const idx=i+j*width,x=i-540,y=j-240;
     if(mask[idx]){
      bank=0;
      if(!mask[idx+width]||!mask[idx+1]||!mask[idx-1]||!mask[idx-width])data[idx]=shore[0];
      else if(!mask[idx+width*3])data[idx]=shore[int(1,2)];
      if(!mask[idx-width]){
       data[idx-width]=shore[13];data[idx-width*2]=shore[12];data[idx-width*3]=shore[11]
      }
     }else{
      if(mask[idx-width]){bank=1;cliff=max(6,R(7+depth+(y>96||abs(x)>365?9:0)))}
      if(bank){
       const v=sin(.196*i+.033*y)+.55*sin(.48*i)+.38*cos(.75*i+.14*y);
       let c=bank===1?0:bank===2?3:bank<cliff?max(3,min(9,F(5.6+v*1.7+bank/cliff*1.3+rand()))):[10,11,13,12,11,14,14,15][bank-cliff];
       if(c!==undefined)data[idx]=shore[c];
       if(++bank>cliff+7)bank=0;
      }
     }
    }
   }
   g.putImageData(px,0,0);
   function grassAt(x,y){return mask[R(y+240)*width+R(x+540)]}
   for(let j=0;j<4600;j++){
    const x=int(-465,465),y=int(-194,193);
    if(!grassAt(x,y))continue;
    const c=j%3?'#67ac41':'#d1ed69';
    rect(x,y,int(1,4),1,c);
    if(j%4===0){dot(x+1,y-1,c);dot(x+3,y-2,c);dot(x-1,y,'#96d444')}
    if(j%18===0){
     for(let l=0;l<5;l++){
      const a=x+int(-6,6),b=y+int(-3,3);
      rect(a,b,1,2,'#439047');rect(a-1,b-1,2,2,['#f9f6cc','#f9d74f','#fc986a','#fffcdd'][j%5%4]);dot(a,b-2,'#fffad2')
     }
    }
   }
   for(let j=0;j<2500;j++){
    let x=int(-525,525),y=int(-208,211);
    if(!grassAt(x,y)||grassAt(x,y+4)&&grassAt(x+6,y)&&grassAt(x-5,y))continue;
    if(rand()<.1)rock(x,y,.6);else{
     line(x,y,x-1,y-int(2,6),'#3b924c');line(x+1,y,x+2,y-int(1,4),'#6aae34');dot(x-1,y-3,'#c1df49')
    }
   }
   for(const c of Town.cells)if(!c.water&&c.id!==Town.root){
    const {x,y,rim}=c;
    if(rand()<.5)blooms.push([x,y]);
    if(rim<.13||rand()>(rim>.79?.89:rim>.43?.32:.104))continue;
    const q=rand(),big=q<.6,scale=.63+rand()*.52;
    const img=sheet(60,80,30,68,()=>{
     oval(4,1,big?16:10,big?6:4,'#28614548');
     if(q<.3)pine(0,0,scale);
     else if(q<.60)tree(0,0,scale,q<.34?2:q<.49?1:0);
     else if(q<.84)leaves(0,-5,int(7,12));else rock(0,0,1);
     if(q<.88)leaves(-8,0,4);if(rand()<.52)flowers(6,1,4,petal[int(0,3)])
    });
    c.wild=big;forest.push({x,y,id:c.id,img,big})
   }
  });
  for(let i=0;i<1270;i++){
   const x=int(-790,790),y=int(-200,500),c=Town.cells[Town.keyAt(x,y)];
   if(!c||c.water)spangles.push({x,y,f:rand()*16})
  }
 }
 function far(g,t,camera){
  const {x,y,w,h}=camera;
  const horizon=-191;
  use(g);
  if(abs(x)+w/2>899||y+h/2>660)rect(x-w,y-h,w*2,h*2,'#2cb6c7');
  g.drawImage(sea,-900,-320);
  if(y-h*.5<horizon+21){
   let a=R(x*.72);
   rect(x-w,-800,w*2,590,'#2374bd');
   g.drawImage(sky,x-w,horizon-410,w*2,410);
   const dx=mod(F(t*2)+a,1140);
   for(let i=-2;i<=1;i++)g.drawImage(clouds,dx+i*1140,horizon-250);
   g.drawImage(ridge,R(x*.41)-900,horizon-220)
  }
  for(const p of spangles){
   if(abs(p.y-y)>h/2+6||abs(p.x-x)>w/2+6)continue;
   const val=sin(t*1.85+p.f);
   if(val<.48)continue;
   const a=p.x+sin(t+p.f)*3;
   rect(a,p.y,2+val*4,1,val>.88?'#fcffdc':'#b4f5ed');
   if(val>.97&&p.f<6)star(a+3,p.y,val>.994?3:1,'#fffde5')
  }
  g.drawImage(island,-540,-240);
 }
 function init(){landscape();land()}
 return {init,far,forest,blooms};
})();
