// 夜の絵巻。静物は章ごとに描き、風を受ける物だけを重ねる。
const Art=(()=>{
  const a=Math.PI*2, ink='#241931', gold='#ffdc82';
  let c;
  const shapes=new Map();
  function path(s,fill,edge,w=1) {
    let p=shapes.get(s);
    if(!p){ p=new Path2D(s); if(shapes.size<850)shapes.set(s,p); }
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p);}
  }
  function poly(array,fill,edge,w=1){
    c.beginPath();for(let i=0;i<array.length;i+=2)c.lineTo(array[i],array[i+1]);
    if(fill){c.fillStyle=fill;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}
  }
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const ball=(x,y,r,col,stroke,w=1,ry=r)=>{
    c.beginPath();c.ellipse(x,y,r,ry,0,0,a);
    if(col){c.fillStyle=col;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
  };
  function grad(g,cs){cs.forEach((v,i)=>g.addColorStop(i/(cs.length-1),v));return g;}
  const line=(x,y,u,v,...stops)=>grad(c.createLinearGradient(x,y,u,v),stops);
  function light(x,y,r,col){ball(x,y,r,grad(c.createRadialGradient(x,y,0,x,y,r),[col,col.slice(0,7)+'00']));}
  function local(x,y,scale,fn,angle=0,sy=scale) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,sy);fn();c.restore();
  }
  function spark(x,y,r,col=gold) {
    local(x,y,r,()=>path('M0 -1 Q.035 -.08 .65 0 Q.045 .07 0 1 Q-.04 .06 -.65 0 Q-.035 -.08 0 -1',col));
  }
  function flame(ctx,x,y,r,t,color=0) {
    c=ctx;
    const sw=Math.sin(t*4+x);
    local(x,y,r/30,()=>{
      light(0,0,59,color?'#ff9f2585':'#1cf9fe99');
      local(0,0,1,()=>{
        path('M-11 19 Q-32 10 -20 -19 Q-18 -10 -14 -11 C-18 -36 11 -29 2 -57 C29 -35 0 -18 13 -15 Q21 -20 18 -30 C35 1 17 25 -2 23 Z',line(0,-45,0,18,...(color?['#dd3a3100','#ff7945','#ffed93']:['#30dfdb09','#20bde2','#78fffc'])));
        path('M2 21 C-12 21 -17 10 -10 -7 Q-8 -2 -6 -3 Q-5 -16 7 -24 Q2 -14 11 -2 C20 11 8 21 2 21','#ffffe3');
        spark(-1,4,13,color?'#ffaf2d':'#19dce4');
      },sw*.17,1+.08*Math.sin(t*8));
    });
  }
  function bellBody(){
    ball(0,0,27,line(-13,-22,7,28,'#fff9b8','#ffcc42','#cc5c17','#ffba32'),ink,2);
    ball(0,0,24,null,'#fff8a5',1.3);
    path('M-27 3 Q0 -6 27 3 L27 7 Q0 -1 -27 7Z','#70261b');
    path('M-27 3 Q0 -6 27 3',null,'#ffef81',2);
    ball(0,12,5,ink);rect(-1.65,13,3.3,13,ink);
    path('M-19 -7 Q-16 -20 0 -21 L-2 -17 Q-10 -16 -14 -8Z','#ffffda');
    spark(13,-9,7,'#fffddc');
  }
  function bell(ctx,x,y,r,angle=0){
    c=ctx;local(x,y,r/28,()=>{
      ball(0,-24,8,'#912826',gold,3);
      bellBody();
    },angle);
  }
  function foxHead(ctx,x,y,size,t,small=false,tilt=0,flip=1){
    c=ctx;
    local(x,y,size/100*flip,()=>{
      const fur=line(-45,-86,44,75,'#fff3c6','#fffef0','#f4eadb','#e1b8ab');
      const edge=small?8:3.4;
      for(let i of [-1,1])local(0,0,i,()=>{
        local(60,-43,1,()=>{
          path('M-41 -8 Q-9 -57 30 -69 Q34 -21 6 26Z',fur,ink,edge);
          path('M-38 -17 Q2 -58 30 -69 L25 -44 L18 -49 L14 -37 L8 -41 L7 -33 Z','#b32028');
          path('M-23 -12 Q7 -40 22 -54 Q22 -16 -2 8Z',line(3,-45,1,6,'#542339','#f67554'));
          path('M-12 1 L6 -21 L6 -11 L17 -24 L7 10Z','#fffded');
        },.04*Math.sin(t*3.8+i));
      },0,1);
      path('M-70 -36 Q-50 -74 -5 -68 L6 -75 L5 -68 Q48 -68 71 -32 L81 -40 L77 -19 L91 -23 L81 0 L102 5 Q89 18 81 23 L93 29 L65 40 Q50 58 16 67 Q4 81 -9 72 Q-19 67 -21 63 Q-52 57 -66 43 L-90 36 L-80 31 Q-91 26 -100 15 L-86 9 L-97 -6 L-79 -4 L-88 -27 L-73 -22 Z',fur,ink,edge);
      path('M-97 14 L-54 21 L-68 13 Q-33 20 -2 57 Q27 12 72 10 L55 19 L95 6 L77 21 L86 29 Q65 37 22 52 L4 70 Q-3 79 -20 61 L-68 40 L-54 39Z','#fffdf1');
      path('M0 -59 C19 -38 4 -30 0 -16 C-2 -30 -18 -34 0 -59','#ce2c27');
      path('M0 -50 L4 -39 L0 -33 L-4 -39Z','#ffbd54');
      for(let i of [-1,1])local(0,0,i,()=>{
        path('M19 -19 Q28 -39 53 -31 Q27 -15 19 -19 M37 29 Q71 19 83 -7 Q83 23 37 29 M45 36 L79 24 Q68 37 45 36','#dc3b27');
        path('M17 4 Q34 -15 60 -12 L71 -22 Q68 3 36 16 L21 16 Z',ink);
        const blink= Math.pow(Math.max(0,Math.cos(1.67*t)),390);
        if(!small&&blink>.16)path('M12 11 Q37 -13 60 -6 L73 -27 L60 -2 L21 14Z','#fff7e7');
        else{
          path('M18 4 Q28 -7 49 -7 Q39 16 23 13Z','#ffb126');
          ball(32,3,6,ink,null,0,10);
          ball(26,0,3.5,'#fffcea');
        }
        path('M15 11 Q36 -20 69 -13 L77 -22 Q72 -11 56 -5 Q33 -6 15 11',ink);
        path('M12 24 Q26 19 28 14 Q21 19 15 16Z','#c92c29');
      },0,1);
      path('M-11 42 Q0 38 11 42 Q10 48 0 52 Q-9 48 -11 42',ink);
      path('M-17 53 Q-12 60 0 52 Q10 59 17 53',null,ink,small?4:2.3);
    },tilt,size/100);
  }
  // 飛び跳ねる鈴狐。尾の外縁、差し毛、下毛を別の曲線で描く。
  function tail(n,t){
    const inner=line(80,-100,190,54,'#fff8c7','#fffdee','#fff0dc','#eac0b5','#bc817e');
    path('M-14 -10 C47 -48 61 -122 178 -126 Q160 -117 155 -106 C230 -129 289 -106 356 -193 Q374 -145 336 -94 L354 -105 Q346 -65 290 -36 L311 -38 Q269 -10 224 -6 Q274 -8 287 -18 C242 21 201 13 153 27 L169 27 Q83 65 -12 19Z',inner,ink,3.5);
    path('M-2 9 C77 9 92 -66 165 -62 Q150 -66 132 -60 C268 -75 309 -73 339 -133 C313 -58 217 -36 162 -15 L196 -18 Q93 36 11 22Z','#fff7de');
    path('M172 -95 Q247 -111 281 -125 Q234 -117 218 -103 Q307 -129 355 -188 Q355 -138 316 -94 L329 -98 Q313 -76 262 -61 L280 -73 L214 -56 Q237 -72 245 -80 Q207 -84 175 -71 Q193 -90 215 -92Z',line(179,-61,340,-178,'#ffbc5f','#f05336','#bf1827'));
    path('M200 -91 Q292 -108 345 -162 Q303 -101 200 -91 M269 -67 Q320 -89 346 -142 Q320 -98 269 -67','#ffe199');
    path('M31 -29 Q88 -116 168 -123 L130 -107 Q73 -86 31 -29 M91 6 Q168 -37 245 -42 Q155 -46 91 6','#fffef4');
    path('M65 -21 Q91 -61 130 -74 M68 14 Q107 10 128 -1 M183 7 Q239 -3 260 -11',null,'#bd8160',1.5);
    for(let k=0;k<4;k++)spark(260+k*18,-90-k*9,3+(k%2)*3,'#fff9bf');
  }
  function hero(ctx,x,y,sc,t){
    c=ctx;c.lineJoin=c.lineCap='round';
    const float=Math.sin(t*2.2);
    local(x,y+8*float,sc,()=>{
      light(28,-43,356,'#fa8f3955');
      local(82,-39,.95,()=>tail(1,t),-.58+.053*Math.sin(t*2.1));
      local(106,-39,.98,()=>tail(0,t),.015+.08*Math.sin(t*2.1-1));
      local(118,-50,.87,()=>tail(2,t),.48+.085*Math.sin(t*2.1-1.7));
      const fur=line(-23,-93,26,83,'#fff9d5','#fffff4','#f9e2c8','#c68c83');
      // 風にほどける布
      const red=line(12,-26,180,189,'#f75434','#a50a2a','#fe5339','#b62027');
      local(-138,32,1,()=>{
        path('M-15 -28 C44 -2 58 66 139 75 C228 84 199 149 311 152 C382 152 411 105 500 136 Q453 127 416 158 L453 162 Q349 215 269 174 C220 152 222 100 139 93 C94 87 64 92 27 46Z',red,ink,3.5);
        path('M100 74 Q153 78 188 92 C269 127 242 203 442 164 Q356 201 275 164 C207 136 253 89 100 74','#ff9870');
        path('M282 155 Q357 183 418 150 M291 162 Q350 184 400 164',null,'#ffc450',2);
      },float*.05);
      // 遠い脚
      path('M43 -37 Q91 -85 141 10 L141 70 Q206 74 211 83 Q222 104 200 108 L109 98 Q88 95 91 72 L63 46Z','#c28a7c',ink,4);
      local(-115,34,1,()=>{
        path('M-28 -29 Q-60 25 -118 43 Q-157 51 -187 43 Q-225 44 -222 65 Q-221 82 -191 74 Q-104 92 -49 63 Q4 44 29 3Z',line(-90,12,-98,105,'#e6b598','#e9cacc','#ab7375'),ink,4);
        path('M-187 45 Q-200 53 -192 73 Q-218 80 -220 65 Q-221 47 -187 45Z','#b52b31');
        path('M-209 62 L-207 75 M-219 64 L-214 74',null,ink,2);
      },float*.06);
      path('M-153 -45 C-66 -42 -19 -97 63 -91 L52 -103 Q116 -98 151 -65 L155 -77 Q176 -56 167 -27 Q161 -8 177 22 Q187 45 261 53 Q286 52 291 65 Q304 85 276 90 Q264 90 258 80 Q218 77 177 79 Q124 86 126 46 Q94 55 68 43 Q40 34 32 5 Q-6 40 -51 50 L-33 58 L-72 65 Q-105 97 -140 104 Q-181 151 -232 179 Q-253 182 -265 200 Q-295 215 -302 194 Q-311 174 -277 163 Q-236 131 -196 93 Q-175 80 -166 51 L-185 52 Q-155 31 -177 9Z',fur,ink,4);
      path('M-125 -12 Q12 -90 62 -78 L41 -65 Q77 -81 118 -70 Q82 -63 64 -38 Q62 2 131 7 Q40 30 32 -14 Q-69 57 -125 -12','#fffdf3');
      path('M49 -39 Q38 -7 90 20 Q111 31 133 26 Q124 46 144 54 Q139 34 151 20 Q191 60 253 61 Q195 66 165 60 Q117 79 126 40 Q65 56 49 -39 M-176 98 L-141 81 L-163 84 Q-132 62 -125 53 Q-150 73 -178 81Z','#e6b197');
      path('M-275 165 Q-289 177 -278 204 Q-301 211 -302 191 Q-302 175 -275 165 M249 54 Q277 71 265 86 Q293 94 294 73 Q288 51 249 54','#ce312c');
      path('M-288 188 Q-289 199 -284 204 M-297 190 L-295 202 M279 86 L283 75 M287 84 L290 76',null,ink,2);
      // 襟と長い鉢巻
      path('M-213 -7 Q-151 -43 -82 -53 C-37 -172 45 -128 113 -174 C182 -224 204 -270 325 -248 L263 -230 L290 -228 C181 -219 187 -182 125 -150 C47 -111 2 -156 -40 -61 Q-73 24 -140 58 Q-222 81 -213 -7Z',red,ink,4);
      path('M-148 45 Q-72 16 -53 -65 C-26 -143 48 -114 127 -164 Q35 -116 -13 -105 Q-38 -91 -41 -59 Q-72 13 -148 45 M126 -177 Q188 -234 269 -245 Q180 -227 126 -177','#ff8b4f');
      path('M-183 53 Q-90 46 -52 -64 M-163 58 Q-95 42 -63 -19',null,'#ffc66a',2);
      local(-171,-49,1.18,()=>foxHead(c,0,0,100,t,false,-.24+float*.025),0,1.18);
      path('M-189 62 Q-165 44 -129 48 Q-167 48 -189 62','#fff6c5');
      local(-156,48,1,()=>{
        path('M0 14 C-61 -6 -28 52 -1 18 Q18 -27 24 25 0 15 M0 18 L-20 60 L-11 54 L-8 61 L0 21 L13 50 L21 48Z','#f74722',ink,2);
        bell(c,2,39,24,-.15);
        spark(-12,30,11,'#fffdf0');
      },.18*float);
      // 金の軌跡
      path('M-263 234 Q-141 219 -17 143 T297 107 M-71 164 Q36 92 148 94 M-349 190 Q-343 238 -233 222',null,'#ffc766',1.7);
      for(let i=0;i<20;i++){
        const k=(.42*t+i*.139)%1;
        spark(-331+k*630,210-116*k+30*Math.sin(k*6+i),2+i%7,'#ffe492');
      }
    },-.04);
  }
  function leaf(x,y,size,angle,col){
    local(x,y,size,()=>{
      path('M-2 14 L-1 2 L-9 5 L-6 2 L-14 -3 L-5 -2 L-9 -12 L-2 -6 L1 -16 L4 -6 L11 -11 L7 -2 L15 -3 L7 2 L10 6 L0 2Z',col);
      path('M-11 -2 L0 1 L11 -2 M0 1 L1 -13',null,'#ffb64677',.95);
    },angle);
  }
  // 連なる瓦屋根
  function tower(x,y,scale,n,bg,lit){
    local(x,y,scale,()=>{
      const shade='#071327',top='#1d3044';
      for(let i=n-1;i>=0;i--){
        const yy=i*42,w=54+i*7;
        rect(-w*.60,yy,w*1.2,61,bg);
        for(let j=0;j<7;j++)rect((j-3)*w*.145-2,yy+21,w*.09,14,lit);
        rect(-w*.65,yy+39,w*1.3,4,shade);
        poly([-w,yy+9,-w*.71,yy+13,-w*.25,yy-5,0,yy-22,w*.25,yy-5,w*.71,yy+13,w,yy+9,w*.77,yy+25,-w*.77,yy+25,-w,yy+9],shade);
        poly([-w,yy+9,-w*.7,yy+11,0,yy-22,w*.7,yy+11,w,yy+9,w*.75,yy+16,0,yy-15,-w*.75,yy+16],top);
        rect(-w*.69,yy+21,w*1.38,2,'#a87450');
        for(let j=-4;j<=4;j++)rect(j*w*.166,yy+15,3,5,bg);
      }
      if(n>1){
        poly([0,-99,4,-16,-4,-16],bg);
        for(let i=0;i<9;i++)ball(0,-25-i*6,9-i*.6,bg,null,0,2.5);
        ball(0,-82,4,lit);
      }
    });
  }
  function torii(x,y,scale) {
    local(x,y,scale,()=>{
      const wood=line(0,12,0,335,'#be4530','#913129','#531c29');
      for(let f of [-1,1])local(0,0,f,()=>{
        poly([94,10,119,9,129,397,96,397],wood,ink,3);
        poly([109,10,117,10,126,351,118,351],'#66232a');
        rect(85,28,41,10,'#111728');
        rect(92,316,42,108,'#081123');
        rect(92,315,42,4,'#ad7454');
        path('M0 118 Q45 115 100 76',null,ink,6);
        path('M0 116 Q45 113 100 74',null,'#af8356',3);
        for(let i=0;i<3;i++)local(18+i*31,115-i*11-i*i*1.5,.85,()=>path('M-6 0 L5 0 L0 11 L6 11 L-3 25 L-2 16 L-10 17Z','#f5d89b'),-.15);
      },0,1);
      rect(-156,61,312,14,wood);rect(-158,61,316,2,'#e97438');
      path('M-181 -10 Q0 17 181 -10 L167 21 Q0 43 -167 21Z',wood,ink,3);
      path('M-194 -27 Q0 5 194 -27 L180 -4 Q0 20 -180 -4Z','#0c1325');
      path('M-192 -26 Q0 5 192 -26',null,'#dd9952',2.5);
      rect(-14,14,28,51,ink);rect(-12,20,24,39,'#be7941');rect(-10,22,20,35,ink);
      spark(0,37,12);
    });
  }
  function sky(ctx,chapter=1,ending=false){
    c=ctx;c.lineCap=c.lineJoin='round';
    let seed=100;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    const winter=chapter===2;
    const hues=ending?['#293965','#d5806a','#ffd88b','#923845']:winter?['#081833','#226095','#9ce3df','#244567']:chapter===3?['#0b0b2d','#463579','#f99174','#2d153e']:['#07102a','#153660','#6d4962','#d44f34'];
    rect(0,0,1440,810,line(0,0,0,780,...hues));
    const moonX=chapter===1?1036:chapter===2?460:740,moonY=chapter===1?277:225;
    light(moonX,moonY,535,winter?'#90ffffab':'#fecb6b99');
    for(let i=0;i<470;i++){
      const x=1440*random(),y=495*random(),k=random();
      ball(x,y,k*1.4,'#fffadb99');
      if(k>.93)spark(x,y,k*6,'#ffe7b0');
    }
    local(moonX,moonY,1,()=>{
      const r=191;
      for(let k of [1,9,14,42,98])ball(0,0,r+k,null,'#ffe39577',k===14?2:1);
      ball(0,0,r,line(0,-r,0,r,...(winter?['#f5fffc','#cbf5fc','#95c6ff']:['#fff8ce','#ffdf89','#f59552'])));
      c.save();c.clip();
      for(let i=0;i<196;i++){
        const x=random()*380-190,y=random()*380-190;
        ball(x,y,random()*36,'#ffe5bd1a');
      }
      for(let y=-160;y<200;y+=43)for(let x=-250;x<230;x+=49){
        for(let r=6;r<=24;r+=5){
          c.beginPath();c.arc(x+(y%2?24:0),y,r,Math.PI,a);c.strokeStyle='#fffde32b';c.lineWidth=1;c.stroke();
        }
      }
      c.restore();
    });
    for(let i=0;i<34;i++){
      const x=random()*1550-125,y=random()*425+33,k=random()*1.2+.4;
      c.globalAlpha=.2+random()*.35;
      local(x,y,k,()=>{
        path('M-140 0 H-52 Q-61 -7 -50 -7 H-21 Q-25 -15 -15 -15 H72 Q84 -14 75 -9 H124 Q135 -6 124 -4 H23 Q26 0 15 0Z',winter?'#a7dbe8':'#ebad6a');
        rect(-87,5,158,1.7,gold);
      });
    }
    c.globalAlpha=1;
    // 山影と谷霧
    for(let j=0;j<4;j++){
      const base=424+j*69,arr=[-1,811];
      let h=0;
      for(let i=-2;i<1450;i+=6){
        h=h*.85+(random()-.5)*23;
        const y=base+Math.sin(i/87+2*j)*45+Math.cos(i/136+.5*j)*38+h;
        arr.push(i,y);
        if(j>=2&&random()>.28)arr.push(i+2,y-9-random()*26,i+5,y);
      }
      arr.push(1450,811);
      poly(arr,line(0,base-90,0,base+160,['#354267','#253052','#152246','#0d1830'][j],j<3?hues[2]:'#141832'));
    }
    tower(1240,341,1.45,5,'#14162d','#ffd782');
    tower(661,406,.89,4,'#141b31','#f8ab51');
    tower(808,478,.65,3,'#191b31','#ffd482');
    for(let i=0;i<55;i++){
      const x=random()*1460-10, y=540+random()*237;
      tower(x,y,random()*.8+.4,1,'#211d31',random()>.44?'#ffc555':'#db5533');
      if(i%3===1)light(x,y+35,85,'#ff672745');
    }
    torii(116,318,1.55);
    torii(1380,387,1.09);
    // 絵巻の両端を落とす
    rect(0,0,1440,810,line(0,460,0,809,'#08112400','#090e2099','#060e1f'));
    rect(0,0,920,810,line(0,0,886,0,'#080d23ba','#0a1125c7','#0b142b00'));
    for(let side of [1,-1])local(side===1?0:1440,0,side,()=>{
      path('M-3 258 Q46 93 146 64 L107 48 Q260 49 364 -18 L300 -20 L12 -21Z M28 151 Q194 73 251 104 Q195 79 165 81 L255 53 L193 53 L24 121','#0b0e1e');
      for(let k=0;k<380;k++){
        const x=random()*436,y=random()**1.3*(186-x*.4)-26;
        leaf(x,y,random()+.33,random()*6,(winter?['#142c55','#273f62','#658db6','#e0eeff']:['#310f23','#76172c','#a62522','#de4124'])[k%4]);
      }
      for(let k=0;k<90;k++){
        const x=random()*540,y=822-random()*(125-x*.22);
        leaf(x,y,1+random(),random()*6,(winter?['#0d1a34','#1c365b']:['#250e21','#621828','#a02a24'])[k%3%(winter?2:3)]);
      }
    },0,1);
    for(let i=0;i<110000;i++)rect(random()*1440,random()*810,random()*2,1,i%2?'#ffeeb412':'#13061216');
  }
  function wind(ctx,t,ch,count=40){
    c=ctx;
    for(let i=0;i<count;i++){
      let x=((1571+i*341.1-t*(28+i%5*8))%1571+1571)%1571-33+Math.sin(i+t)*14;
      const y=(i*247+t*(23+i%6*7))%876-30;
      if(ch===2)ball(x,y,1.4+i%4,'#edffffc9');
      else if(i%3===1)leaf(x,y,.47+.26*Math.sin(t+i),t*.93+i,i%2?'#e54323':'#fa8630');
      else spark(x,y,2+i%4+Math.sin(i+t)*2,'#ffe797cc');
    }
  }
  return {sky,wind,hero,foxHead,flame,bell};
})();
