// 海図、星、道具の小さな意匠
window.Ink=(()=>{
  'use strict';
  const c=document.getElementById('game').getContext('2d',{alpha:false});
  const ivory='#fff8de', gold='#ffdb79', mint='#7ffff0', dark='#0a1634', light='#c0e4ec';
  const gothic='"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo","Yu Gothic","Meiryo",sans-serif',serif='"Noto Serif KR","Nanum Myeongjo","Malgun Gothic","Yu Mincho","YuMincho","Hiragino Mincho ProN","MS PMincho",serif';
  function text(str,x,y,size,color=ivory,align='center',font=gothic,weight=700,spacing=0){
    c.fillStyle=color; c.font=weight+' '+size+'px '+font;
    c.textAlign=align;c.textBaseline='middle';
    if(spacing)c.letterSpacing=spacing+'px';
    c.fillText(str,x,y+1);
    if(spacing)c.letterSpacing='0px';
  }
  function box(x,y,w,h,color,border=null,r=9,l=2){
    c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.lineTo(x+w,y+r);
    c.lineTo(x+w,y+h-r);c.lineTo(x+w-r,y+h);c.lineTo(x+r,y+h);c.lineTo(x,y+h-r);c.lineTo(x,y+r);
    c.closePath(); if(color){c.fillStyle=color;c.fill()}
    if(border){c.strokeStyle=border;c.lineWidth=l;c.stroke()}
  }
  function line(x,y,u,v,col,w=2){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  function ring(x,y,r,col,w=2,fill=null){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill()}
    if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  }
  function glow(x,y,r,col,alpha=.5){
    c.save();c.globalAlpha*=alpha;
    const gr=c.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,col);gr.addColorStop(1,col+'00');
    c.fillStyle=gr;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  const icons={
    back:'M21 6l-7 7 7 7 M14 13h14',
    next:'M7 5l8 8-8 8 M15 13H1',
    book:'M2 4Q7 2 13 6Q19 2 24 4V21Q19 19 13 23Q7 19 2 21Z M13 6V22 M6 9l3 1 M6 13l3 1',
    map:'M2 5L9 2L17 5L24 2V21L17 24L9 21L2 24Z M9 2V21 M17 5V24',
    undo:'M9 3L2 10L9 17M2 10H15Q24 10 23 18Q22 22 18 23',
    reset:'M5 3V10H12 M5 10A9 9 0 1 1 5 18',
    help:'M5 7Q5 2 13 2C22 2 22 11 15 13Q12 14 12 17 M12 22V23',
    hint:'M9 18C9 14 4 14 4 9A9 8 0 1 1 22 9C22 14 17 14 17 18Z M10 22H16 M12 25H14',
    sound:'M2 10H6L12 4V22L6 16H2Z M16 9 Q20 13 16 17 M20 5Q28 13 20 21',
    silent:'M2 10H6L12 4V22L6 16H2Z M17 9L24 16 M24 9L17 16',
    close:'M5 5L21 21M21 5L5 21',
    home:'M1 13L13 2L25 13 M5 10V23H21V10 M11 22V16H15V22',
    lock:'M4 11H22V23H4Z M8 11V7A5 5 0 1 1 18 7V11 M13 16V18',
    check:'M3 14L10 21L23 5',
    medal:'M6 16L4 25L11 22L13 18L16 23L22 25L20 16 M13 1A9 9 0 1 1 12.9 1Z M13 7V13M10 10H16'
  };
  const paths=Object.fromEntries(Object.entries(icons).map(([k,v])=>[k,new Path2D(v)]));
  function icon(k,x,y,size,col){
    c.save();c.translate(x-size/2,y-size/2);c.scale(size/26,size/26);
    c.lineCap=c.lineJoin='round';c.lineWidth=2.4;c.strokeStyle=col;c.stroke(paths[k]);c.restore()
  }
  function flash(x,y,r,col=ivory){
    c.fillStyle=col;
    c.beginPath();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,v=i%2?.24*r:r;
      c.lineTo(x+v*Math.cos(a),y+v*Math.sin(a));
    }
    c.closePath();c.fill();
  }
  function star(x,y,r,t=0,on=true){
    c.save();c.translate(x,y);c.scale(r/32,r/32);c.rotate(.075*Math.sin(t*2));
    if(on)glow(0,0,69,'#ffd755',.48+.17*Math.sin(t*3));
    const pts=[];
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,v=i%2?16:31;
      pts.push([Math.sin(a)*v,-Math.cos(a)*v]);
    }
    c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath();
    c.lineJoin='round';c.lineWidth=10;c.strokeStyle=on?'#964932':'#388096';c.stroke();
    c.fillStyle=on?'#ffbc31':'#0b2d4a';c.fill();
    c.lineWidth=5;c.strokeStyle=on?'#fff8a8':'#4a9aa9';c.stroke();
    if(on){
      for(let i=0;i<10;i++){
        c.beginPath();c.moveTo(0,1);c.lineTo(...pts[i]);c.lineTo(...pts[(i+1)%10]);
        c.fillStyle=['#fff499','#ffe562','#fff694','#ffac22','#f3982c','#ffc42d','#ffc533','#ffed79','#fffec4','#ffdf55'][i];c.fill();
      }
      flash(-2,-3,9,'#fffce2');
      flash(22,-25,6+3*Math.cos(t*4));flash(-30,16,4+3*Math.sin(t*4),'#ffe48a');
    }
    c.restore();
  }
  const cache=new Map();
  function badge(type,x,y,r,t){
    if(type==='*'){star(x,y,r,t);return}
    if(!cache.has(type)){
      const tile=document.createElement('canvas');tile.width=tile.height=36;
      const g=tile.getContext('2d');
      const dot=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
      function oval(x,y,w,h,col){
        for(let i=-h;i<=h;i++){
          const dx=Math.round(w*Math.sqrt(1-i*i/(h*h)));
          dot(x-dx,y+i,2*dx+1,1,col);
        }
      }
      const purple='#523178',white='#fffce8',navy='#0f112e';
      if(type==='#'){
        for(let layer=0;layer<2;layer++)for(let i=0;i<12;i++){
          const a=Math.PI*i/6;
          for(let j=8;j<=15;j++){
            const u=16+Math.sin(a)*j,v=16+Math.cos(a)*j;
            if(!layer)dot(u,v,4,4,navy);
            else dot(u+1,v+1,2,2,j>13?'#ff9ab2':'#cd6ea2');
          }
        }
        oval(18,18,12,11,navy);oval(18,18,11,10,'#9951ad');oval(18,19,10,9,purple);
        oval(18,20,9,7,'#271838');
        for(const i of [14,21]){
          oval(i,18,2,3,white);dot(i-1,18,2,3,'#fb527c');
        }
        for(let i=0;i<5;i++){dot(11+i,13+i,3,2,navy);dot(22-i,13+i,3,2,navy)}
        dot(12,11,4,1,'#f9a8ea');dot(17,23,2,1,'#fc789c');
      }else if(type==='+'){
        for(let i=1;i<35;i++){
          const w=Math.max(0,Math.floor(5-.32*Math.abs(18-i)));
          for(const [j,col] of [[2,navy],[1,'#78fffb'],[0,'#3796ea']]){
            dot(i,18-w-j,1,2*w+2*j+1,col);dot(18-w-j,i,2*w+2*j+1,1,col);
          }
        }
        dot(2,18,32,1,white);dot(18,2,1,32,white);
        oval(18,18,8,8,navy);oval(18,18,7,7,white);oval(18,18,6,6,'#30c3ee');oval(18,19,5,4,'#2882de');
        dot(15,17,7,2,white);dot(18,14,1,8,white);dot(13,14,2,2,white);
      }else if(type==='@'){
        oval(18,26,11,4,navy);oval(18,26,10,3,purple);
        for(let i=-2;i<=2;i++){
          let a=i*.52;
          for(let j=0;j<=16;j++){
            oval(18+Math.sin(a)*j,26-Math.cos(a)*j,4,5,navy);
          }
        }
        for(let i=-2;i<=2;i++){
          for(let j=16;j>=1;j--){
            let x=18+Math.sin(.52*i)*j,y=26-Math.cos(.52*i)*j;
            oval(x,y,3,4,j>14?'#ffdbcc':'#f098ba');
            if(j>8)dot(x-2,y,1,2,'#fff6e2');
            if(j<13)dot(x+2,y,1,2,'#b75590');
          }
        }
        oval(18,21,6,6,purple);oval(18,21,5,5,'#f6962e');oval(18,20,4,4,'#ffe874');dot(16,18,2,2,white);
      }else{
        for(let i=0;i<12;i++){
          const j=13-i;
          dot(2+i,18-j,1,2*j,navy);dot(3+i,20-j,1,2*j-4,i<4?'#f990c4':'#73ebed');
        }
        oval(21,18,13,11,navy);
        for(let y=-9;y<=9;y++){
          const k=Math.round(Math.sqrt(1-y*y/81)*11);
          dot(21-k,18+y,k*2+1,1,['#ff9bc0','#ffa256','#ffe675','#75ffdb','#6cadff','#ad90ff','#eeeaff'][Math.floor((y+9)/3)]);
        }
        oval(26,16,3,4,navy);dot(25,14,2,2,white);dot(27,21,4,1,white);
        dot(16,16,1,8,white);dot(13,19,7,2,white);
      }
      cache.set(type,tile);
    }
    if(type==='+')glow(x,y,r*1.8,mint,.55);
    if(type==='~')glow(x,y,r*1.55,'#e890ff',.6);
    c.imageSmoothingEnabled=false;
    c.drawImage(cache.get(type),x-r,y-r,2*r,2*r);
    if(type==='@')star(x,y+r*.13,r*.39,t);
    if(type==='~')flash(x+r*.43,y-r*.6,(.25+.1*Math.cos(t*4))*r);
  }
  return {c,ivory,gold,mint,dark,light,gothic,serif,text,box,line,ring,glow,icon,flash,star,badge};
})();
