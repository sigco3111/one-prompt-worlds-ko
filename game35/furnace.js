// 魔鉱炉。各結晶は32ドットの原画を生成し、最近傍で拡大する。
const Furnace=(()=>{
  'use strict';
  const {round,floor,sin,cos,PI,max,min}=Math;
  const sets=[
    ['#661d37','#b32535','#ef453b','#ff7240','#ffb154','#fff1b0'],
    ['#172666','#2152ae','#198acf','#14c1ed','#70ecff','#e5ffff'],
    ['#0d4542','#167044','#36ad47','#7cda43','#c0f15e','#f7ffd4'],
    ['#913613','#bf5c13','#f0950e','#ffbd24','#ffe951','#ffffcd'],
    ['#4a226f','#7230bb','#a54bde','#dc73fc','#f4aeff','#fff2ff'],
    ['#622c15','#bd5515','#ee8a1e','#ffbb2e','#ffdf6d','#fffae3'],
    ['#65214b','#be3764','#ed6353','#ffb13d','#ffdf7b','#ffffeb']
  ];
  const gems=[];
  function gem(k){
    if(gems[k])return gems[k];
    const img=document.createElement('canvas');img.width=img.height=32;
    const g=img.getContext('2d'),p=sets[k];
    const b=(col,x,y,w=1,h=1)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
    const dot=(col,x,y,n)=>{b(col,x-n,y,2*n+1);b(col,x,y-n,1,2*n+1)};
    const art=(arr,x,y,pal)=>{
      arr.forEach((s,j)=>[...s].forEach((l,i)=>{if(l!=='.')b(pal[l],x+i,y+j)}));
    };
    if(k===7){
      // 星便の革鞄、金の留め金と封筒
      const d='#0d111f',m='#863e24',hi='#ffe59c';
      b(d,10,4,12,7);b('#e9994b',12,5,8,5);b(d,13,7,6,2);
      b(d,3,9,26,18);b(d,5,8,22,20);b(m,4,10,24,15);b('#cd6a34',5,10,22,10);b('#e49649',5,10,22,2);
      for(let x of [6,23]){b('#522134',x,9,3,17);b(hi,x,9,1,16);b('#ffd273',x,19,3,2)}
      b(m,8,12,16,12);b('#ffe1a2',9,13,14,10);
      for(let i=0;i<6;i++){b('#d28d57',9+i,14+i);b('#d28d57',22-i,14+i)}
      b('#9b1c33',14,17,4,4);b('#e7383e',15,17,3,3);b(hi,15,17);
      dot('#fffce8',6,11,2);
    }else if(k<=6){
      // 簡単な距離関数で切り出した台座に、傾斜の異なる面を付ける
      for(let y=1;y<=30;y++)for(let x=1;x<=30;x++){
        const u=x-15.5,v=y-15.5,dx=Math.abs(u),dy=Math.abs(v);
        const m=k===0?max(dx,dy*1.02,(dx+dy)*.68):
          k===1?Math.hypot(u,v):
          k===2?max(dx*1.01,dy,(dx+dy)*.61):
          k===3?max(dx*1.04,dy,(dx+dy)*.77):
          k===4?max(dy,dx+dy*.42):Math.hypot(u,v);
        let col;
        if(m>14.3)continue;
        if(m>13.3)col='#070f24';
        else if(m>12.1)col=p[v<0?4:0];
        else if(m>9.6)col=p[v>dx*.45?1:u>2?2:v<-dx*.4?4:3];
        else if(m>8.6)col=p[v<1?1:3];
        else col=p[y<=13?3:y<=20?2:1];
        if(k>=5&&m<10.8)col=['#282049','#512454'][k-5];
        b(col,x,y);
      }
      const shapes=[
        ['......X......','......XX.....','.....XXXX....','.....XXXXX...','..X.XXXXXX...','..XXXXXXXX.X.','.XXXXXXXXXXX.','.XXXXXXXXXXXX','XXXXXXXXXXXXX','XXXXXX.XXXXXX','XXXXX...XXXXX','.XXX....XXXX.','.XXX....XXXX.','..XXX..XXXX..','....XXXXX....'],
        ['......X......','.....XXX.....','.....XXX.....','....XXXXX....','...XXXXXXX...','..XXXXXXXXX..','..XXXXXXXXX..','.XXXXXXXXXXX.','.XXXXXXXXXXX.','.XXXXXXXX.XX.','.XXXXXXX..XX.','..XXXXX..XX..','...XXXXXXX...','.....XXX.....'],
        ['.........XXXX','.....XXXXXXXX','...XXXXXXXXXX','..XXXXXXXXXXX','.XXXXXXX..XXX','.XXXXXX..XXX.','XXXXXX..XXXX.','XXXXX..XXXX..','XXXX..XXXXX..','.XX..XXXXX...','.X..XXXX.....','..X..........','.X...........','X............'],
        ['......XXXXXX.','.....XXXXXX..','....XXXXXX...','...XXXXXX....','..XXXXXX.....','.XXXXXX......','XXXXXXXXXXXXX','XXXXXXXXXXXX.','.....XXXXXX..','....XXXXXX...','....XXXXX....','...XXXX......','...XXX.......','..XX.........','..X..........'],
        ['.....XXXX....','...XXXX......','..XXXX.......','.XXXX........','.XXXX........','XXXX.....X...','XXXX....XXX..','XXXXX....X...','XXXXX........','.XXXXX......X','.XXXXXXXXXXXX','..XXXXXXXXXX.','...XXXXXXXX..','.....XXXX....']
      ];
      if(k<5){
        art(shapes[k],9,10,{X:p[1]});art(shapes[k],9,8,{X:p[5]});
        dot('#fffff7',8,7,2);b('#ffffffc0',11,5,4);b(p[4],23,23,2,1);
      }else{
        for(let a=0;a<8;a++){
          const x=round(15+cos(a*PI/4)*12),y=round(15+sin(a*PI/4)*12);
          b('#ffffbf',x,y,2,2);
        }
        for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){
          const r=Math.hypot(x,y),angle=Math.atan2(y,x);
          if(r<3.7+6.7*Math.pow(Math.abs(cos(angle*(k===6?4:2))),8))b(r<3.3?'#fffde3':p[4],16+x,16+y);
        }
      }
    }else{
      b('#98ddff80',3,3,26,26);b('#b7ecfc',2,5,2,22);b('#b7ecfc',28,5,2,22);
      b('#daffff',4,2,24,2);b('#78cbe2',4,28,24,2);
      for(let x=0;x<7;x++){b('#ebffff',4+x,11-x,2,2);b('#ccfbff',21+x,27-x,1,1)}
      dot('#fff',25,5,3);dot('#fff',6,23,2);
    }
    return gems[k]=img;
  }
  const left=361,top=392,size=62;
  const X=i=>left+size*(i%9),Y=i=>top+size*floor(i/9);
  function index(x,y){
    if(x<left||y<top||x>=left+size*9||y>=top+size*5)return -1;
    return floor((x-left)/size)+floor((y-top)/size)*9;
  }
  function tile(g,id,x,y,d){
    g.drawImage(gem(id),round(x-d/2),round(y-d/2),round(d),round(d));
  }
  function draw(g,s,t,hover,q,anim,horn){
    const {cells,ice}=s;
    g.save();g.imageSmoothingEnabled=false;
    g.beginPath();g.rect(left-5,top-5,size*9+10,size*5+10);g.clip();
    const a=anim&&t-anim.t<.44?anim:null;
    const e=a?(t-a.t):2;
    const marked=new Set(!a&&q?q.hits:[]);
    const warm=!a&&hover<0&&s.stage===0&&!s.used&&!horn;
    const tip=warm?Rail.inspect(s,22):null;
    if(tip)tip.hits.forEach(i=>marked.add(i));
    for(let i=0;i<45;i++){
      const x=X(i),y=Y(i);
      const lit=marked.has(i);
      g.fillStyle=lit?'#806237':(i+floor(i/9))%2?'#1a2b40':'#15253a';
      g.fillRect(x+1,y+1,60,60);
      if(lit){
        g.lineWidth=3;g.strokeStyle=warm?'rgba(255,235,125,'+(.65+sin(t*6)*.32)+')':'#ffef98';
        const h=(u,v,b,d)=>{g.beginPath();g.moveTo(x+u,y+v);g.lineTo(x+b,y+d);g.stroke()};
        if(!marked.has(i-9))h(1,1,61,1);
        if(!marked.has(i+9))h(1,61,61,61);
        if(!marked.has(i-1)||i%9===0)h(1,1,1,61);
        if(!marked.has(i+1)||i%9===8)h(61,1,61,61);
      }
      if(!a&&hover===i&&!lit){
        g.strokeStyle='#e1b983';g.lineWidth=2;g.strokeRect(x+2,y+2,58,58);
      }
    }
    for(let i=44;i>=0;i--){
      let x=X(i)+31,y=Y(i)+31,d=58;
      const hit=marked.has(i);
      if(a){
        const j=a.r.from[i],offset=Y(j)-Y(i);
        if(j===a.r.index&&a.r.make||a.r.changed.includes(i))d*=min(1,e*5);
        if(offset){
          const f=min(1,max(0,(e-.06)/(0.15+min(.11,-offset/2300))));
          y+=offset*(1-f*f);
          if(f===1)y-=max(0,1-(e-.21)*5)*4*Math.abs(sin((e-.22)*31));
        }
      }
      if(hit){d=warm?59+sin(t*6)*3:64;y-=1}
      const type=cells[i];
      if(type===5||type===6){
        const glow=g.createRadialGradient(x,y,4,x,y,38);
        glow.addColorStop(0,type===6?'#ff8577':'#ffce4b');glow.addColorStop(1,'#ffba2400');
        g.fillStyle=glow;g.fillRect(x-38,y-38,76,76);
        d+=sin(t*6+i)*2;
      }
      if(!a&&horn&&type>=5)g.globalAlpha=.4;
      tile(g,type,x,y,d);
      if(ice[i])tile(g,8,x,y,d+5);
      g.globalAlpha=1;
      if(!a&&type===7){
        g.fillStyle='#fff7ad';
        for(let j=0;j<4;j++)g.fillRect(x-6+j*2,y+21+floor(sin(t*6)*2)+j*2,14-j*4,2);
      }
    }
    if(!a&&q?.make){
      const x=X(q.index)+32,y=Y(q.landing)+31;
      // クリックした石の列と、消えた後に星釜が残るマス
      g.fillStyle='#fff5ba';
      for(let j=Y(q.index)+32;j<y-18;j+=10){
        g.fillStyle='#422437';g.fillRect(x-4,j-2,8,8);
        g.fillStyle='#fff5ba';g.fillRect(x-2,j,4,4);
      }
      g.shadowBlur=6;g.shadowColor='#351313';g.fillStyle='#fff8a2';
      g.beginPath();g.arc(x,y,21,0,2*PI);g.fill();g.shadowBlur=0;
      tile(g,q.make,x,y,44);
    }
    g.restore();
  }
  return {index,X,Y,tile,draw,gem,sets};
})();
