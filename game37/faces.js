// 手紙の差出人。32ドットの中で髪形・表情・仕事着と帽子を描き分ける。
(() => {
  'use strict';
  const ink = '#31213c', dark = '#673045', white = '#fffce4';
  const red = ['#7a2742','#b72f40','#e64639','#ff7951','#ffba76'],
    blue = ['#2a2b58','#364681','#326bc0','#45a8db','#98eaff'],
    gold = ['#893d35','#ca692f','#f8aa38','#ffdb59','#fff8af'],
    green = ['#234157','#1f6965','#3b9873','#81ca71','#d6e780'],
    purple = ['#402956','#663878','#954db1','#c988df','#fdc4e0'],
    cream = ['#815165','#b48585','#e3bd9b','#ffedbe','#ffffea'],
    silver = ['#51445e','#77708d','#ada8bb','#dedde0','#fffcf0'],
    brown = ['#462238','#743443','#9f4936','#db7740','#ffa659'],
    copper = ['#652339','#9d3439','#dd5e32','#ff963e','#ffdc79'],
    mint = ['#26405f','#346879','#57aca9','#ade7c7','#edffc6'],
    lilac = ['#56325f','#864a83','#b977ac','#f4aed0','#ffe0cd'];
  const skin = [
    ['#b45659','#e88c67','#ffcb91','#ffdfad','#fa8d78'],
    ['#8e3e45','#ca6848','#f2a361','#ffca81','#ec7252'],
    ['#713247','#a34b45','#cd744b','#eda763','#ea694e'],
  ];
  // 空の色、肌、髪、上着、飾り襟、瞳。順番は手紙の差出人一覧と同じ。
  const outfits = [
    ['#8ae0df',0,brown,blue,red,green], ['#a2dfc2',1,copper,green,red,green],
    ['#ffca78',1,brown,brown,blue,blue], ['#f7ab85',0,copper,green,cream,brown],
    ['#ffd781',2,blue,purple,gold,gold], ['#a1d7cc',0,lilac,cream,green,blue],
    ['#f8b596',0,mint,blue,purple,purple], ['#89c9db',1,silver,blue,red,blue],
    ['#9eddec',0,copper,red,gold,blue], ['#ffdf91',1,green,green,cream,brown],
  ];
  const fringe = [
    [20,17,15,14,13,13,12,15,14,13,12,11,13,14,13,13,14,14,17,20],
    [17,15,13,14,13,13,12,11,13,12,12,11,11,12,14,13,13,15,16,18],
    [16,14,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,14,16],
    [20,16,14,13,13,14,13,12,11,11,12,13,14,13,12,12,13,15,17,20],
    [17,15,13,13,12,12,12,12,11,11,11,11,12,12,12,12,13,14,15,17],
    [21,17,15,14,13,13,14,14,13,13,14,14,13,13,14,14,14,16,18,21],
    [22,16,14,13,13,12,12,13,14,15,14,13,12,11,11,12,14,16,18,22],
    [17,15,13,12,11,11,11,11,11,11,11,11,11,11,11,11,12,13,15,17],
    [18,16,15,13,12,13,14,13,11,12,15,14,13,12,13,14,13,14,16,19],
    [21,18,14,13,13,12,12,11,12,12,14,13,13,14,13,12,13,15,17,21],
  ];

  function portrait(c, i) {
    const [sky, tone, hair, coat, trim, iris] = outfits[i], s = skin[tone];
    function rect(x,y,w,h,color) {
      c.fillStyle = color;
      c.fillRect(x,y,w,h);
    }
    const p = (x,y,color) => rect(x,y,1,1,color);
    function line(x,y,u,v,col) {
      const n = Math.max(1,Math.abs(u-x),Math.abs(v-y));
      for(let k=0;k<=n;k++) p(x+Math.round((u-x)*k/n),y+Math.round((v-y)*k/n),col);
    }
    function oval(x,y,w,h,col) {
      for(let j=-h;j<=h;j++){
        const r=Math.floor((w+.4)*Math.sqrt(1-j*j/((h+.3)**2)));
        rect(x-r,y+j,r*2+1,1,col);
      }
    }
    function stamp(x,y,rows,palette) {
      rows.forEach((row,v)=>{
        for(let u=0;u<row.length;u++) if(palette[row[u]]) p(x+u,y+v,palette[row[u]]);
      });
    }
    function button(x,y,col) {
      rect(x-2,y-1,5,3,ink); rect(x-1,y-2,3,5,ink);
      rect(x-1,y-1,3,3,col[1]); rect(x-1,y-1,3,2,col[3]); p(x-1,y-1,col[4]);
    }
    function glint(x,y,col) {
      rect(x-1,y,3,1,col); rect(x,y-1,1,3,col); p(x,y,white);
    }
    rect(0,0,32,32,sky);
    rect(0,21,32,11,'#ffcf851f');
    glint(2,11,white); glint(29,22,white);

    // 後ろ髪と両肩。
    const long = [0,3,5,6,9].includes(i);
    if(long) {
      oval(15,18,12,10,ink); rect(4,14,24,11,ink);
      rect(5,14,22,10,hair[0]);
      for(const x of [4,24]) {
        oval(x+1,21,2,5,ink); oval(x+1,21,1,4,hair[1]);
        rect(x+1,18,1,4,hair[3]);
      }
    }
    oval(15,13,12,10,ink); oval(16,13,12,10,ink);
    oval(15,13,11,9,hair[1]); oval(16,13,11,9,hair[1]);
    rect(5,10,21,7,hair[2]);
    for(let y=24; y<32; y++){
      const x=[10,8,6,5,4,4,3,3][y-24];
      rect(x,y,32-x*2,1,ink);
      rect(x+1,y,30-x*2,1,coat[1]); rect(x+2,y,27-x*2,1,coat[2]);
      if(y>25) rect(x+2,y,3,1,coat[3]);
    }
    rect(12,24,8,5,dark); rect(13,24,6,4,s[1]);
    for(const side of [0,1]) {
      const X=x=>side?31-x:x;
      for(let k=0;k<6;k++){
        const x=X(9+k);
        rect(x,24+k,1,5,ink); rect(x,24+k,1,4,trim[1]);
        rect(x,24+k,1,2,trim[side?2:3]);
      }
      const x=X(5);
      oval(x,18,2,2,ink); rect(x-1,17,3,3,s[1]); rect(x-1,17,2,1,s[3]); p(x,18,s[0]);
    }
    if([0,1,5,8].includes(i)) {
      rect(8,24,16,3,trim[0]); rect(10,27,12,2,trim[0]);
      rect(9,24,12,3,trim[2]); rect(11,27,7,1,trim[2]); rect(10,25,5,1,trim[3]);
      button(19,28,i===0?gold:trim);
    }
    if(i===0 || i===2) {
      line(22,25,16,31,ink); line(25,25,19,31,ink);
      line(23,25,17,31,brown[3]); line(24,25,18,31,brown[1]);
    }
    if(i===3) rect(12,28,8,4,white);

    // 下あご、前髪の落とす影、髪の流れ。
    for(let y=11;y<=25;y++) {
      const x=y<=19?6:[7,7,8,9,11,13][y-20];
      rect(x-1,y,34-2*x,1,ink);
      if(y===25) break;
      rect(x,y,32-2*x,1,s[1]);
      if(y<24) rect(x+1,y,29-2*x,1,s[2]);
      if(y<22) rect(x+2,y,11,1,s[3]);
    }
    fringe[i].forEach((y,k)=>{
      const x=k+6;
      rect(x,9,1,y-8,hair[0]); rect(x,9,1,y-9,hair[1]); p(x,y+1,s[1]);
      if(k>0 && k<19) rect(x,8,1,Math.max(1,y-9),hair[2]);
      if(k%6===3 || k%6===4) p(x,y-2,hair[3]);
    });
    for(const x of [4,25]) {
      rect(x,11,3,4,hair[1]); rect(x+1,12,1,4,hair[3]);
    }

    // 目の形・眉の傾き・口元は一人ずつ変える。
    for(const x of [9,19]) {
      const left=x===9;
      if([2,4,7,8].includes(i)) {
        const col=i===7?hair[3]:hair[0];
        line(x, left?12:13, x+3, left?13:12, col);
      }
      rect(x+(left?-1:2),20,3,1,s[4]);
      if([3,7].includes(i) || (i===1 && !left)) {
        rect(x,16,4,1,ink); p(x-1,17,ink); p(x+4,17,ink); rect(x+1,15,2,1,ink);
      } else {
        const y=[2,4].includes(i)?16:15;
        rect(x,y,4,5,white);
        rect(x,y,4,1,ink); rect(x,y+1,3,19-y,ink);
        rect(x+1,18,2,1,iris[2]); p(x+1,19,iris[3]); p(x+1,y+1,white);
        if(long) {
          rect(x,y-1,3,1,hair[0]); p(x+(left?-1:4),y-1,ink);
          p(x+(left?-1:4),y,ink);
        }
      }
    }
    p(15,19,s[1]);
    if(i===1 || i===8) for(const x of [8,10,21,23]) p(x,20,dark);
    if([0,1,3,8].includes(i)){
      rect(13,21,6,1,dark); rect(14,22,4,2,dark); rect(15,22,2,1,'#ff9582');
      if(i===1 || i===8) rect(14,21,4,1,white);
    } else if(i===2) {
      rect(13,21,6,1,white); rect(14,22,4,1,dark); p(12,21,dark); p(19,21,dark);
    } else {
      rect(14,22,3,1,dark); p(13,21,dark); p(17,21,dark);
    }
    if(i===2 || i===4 || i===7){
      for(const side of [0,1]) {
        const X=x=>side?31-x:x;
        if(i!==4){
          for(let k=0;k<8;k++){
            const y=19+Math.min(k,5);
            rect(X(6+k),y,1,4,ink); rect(X(6+k),y,1,3,hair[1]);
            rect(X(6+k),y,1,2,hair[i===7?3:2]);
          }
          rect(13,24,6,4,ink); rect(13,24,6,3,hair[1]); rect(13,24,5,2,hair[2]);
        }
        if(i!==2){
          for(let k=0;k<5;k++){
            const y=20+Math.floor(k/2);
            rect(X(15-k),y,1,2,hair[0]); p(X(15-k),y,hair[i===7?4:1]);
          }
          p(X(10),21,hair[1]);
        }
      }
    }
    if(i===4 || i===6 || i===9) {
      button(5,21,gold); p(4,20,white); p(5,21,iris[2]);
    }

    // つばのある帽子。冠の部分とリボンの色を別々に指定。
    function cap(a,b) {
      oval(15,7,12,6,ink); oval(15,7,11,5,a[1]); oval(13,6,9,4,a[2]);
      rect(6,5,8,2,a[3]); rect(9,3,7,1,a[3]); rect(9,5,3,1,a[4]);
      rect(5,8,22,4,ink); rect(6,8,20,3,b[1]); rect(7,8,14,2,b[2]);
      rect(9,8,6,1,b[3]);
    }
    switch(i) {
      case 0: // ミナ。封蝋色の帽子、白い羽根と金の封筒。
        cap(red,red);
        rect(6,10,19,1,gold[3]); rect(4,11,20,1,ink); rect(6,12,15,1,ink);
        rect(6,11,15,1,blue[1]); rect(7,11,8,1,blue[2]);
        stamp(10,6,['.###.','#yyy#','#yoy#','#oyo#','.###.'],{'#':dark,y:gold[4],o:gold[1]});
        stamp(18,2,['....####.','..##wwww#','.#wwwws#.',
          '.#www##..','#wwss#...','#ws##....','#s#......'],{'#':ink,w:white,s:'#a2deef'});
        button(19,9,gold);
        break;
      case 1: // コル。麦わらの編み目と赤いリボン。
        cap(gold,red);
        oval(15,10,15,2,ink); oval(15,10,14,1,gold[2]); rect(2,10,26,1,gold[3]);
        for(let x=3;x<=27;x+=3){ p(x,10,gold[4]); p(x+1,11,gold[1]); }
        for(let x=9;x<=21;x+=3){ p(x,5,gold[4]); p(x+1,6,gold[1]); }
        line(23,10,26,4,green[0]); rect(23,6,2,3,green[3]); p(26,5,green[3]);
        break;
      case 2: // トマ。ねじり鉢巻きと、耳に差した赤鉛筆。
        for(let x=6;x<25;x+=4){
          const y=1+Math.floor(Math.abs(x-15)/3);
          for(let j=0;j<5;j++){
            rect(x-j+2,y+j,2+j,1,ink);
            if(j) rect(x-j+3,y+j,j+1,1,hair[2]);
          }
          line(x+1,y+3,x+3,y+1,hair[3]);
        }
        rect(4,8,24,4,ink); rect(5,8,22,3,blue[1]); rect(5,8,18,2,blue[3]);
        for(let x=7;x<26;x+=5) line(x,8,x-2,10,white);
        line(28,11,26,17,ink); line(29,11,27,17,red[2]); p(29,10,gold[4]);
        break;
      case 3: // アンネ。ふくらんだコック帽と二つの三つ編み。
        for(const x of [6,25]){
          for(let k=0;k<3;k++){
            oval(x+k%2,21+3*k,2,2,ink); oval(x+k%2,21+3*k,1,1,hair[2]);
            p(x+k%2-1,20+3*k,hair[4]);
          }
          button(x,28,red);
        }
        for(const [x,y] of [[8,7],[22,7],[15,5]]){
          oval(x,y,6,5,ink); oval(x,y,5,4,cream[2]); oval(x-1,y-1,4,3,white);
        }
        rect(6,8,20,4,ink); rect(7,8,18,3,cream[3]); rect(7,8,15,2,white);
        for(let x=10;x<24;x+=4) rect(x,9,1,2,cream[2]);
        break;
      case 4: // ラウル。重ね巻きのターバンと大粒の宝石。
        cap(purple,gold);
        for(let x=4;x<=27;x++){
          const y=5+Math.round((x-4)/5);
          rect(x,y,1,5,purple[0]); rect(x,y,1,3,purple[2]); p(x,y,purple[3]);
          const h=11-Math.round((x-4)/4);
          rect(x,h-1,1,4,purple[0]); rect(x,h,1,2,purple[2]); p(x,h,gold[3]);
        }
        oval(18,8,3,3,ink); oval(18,8,2,2,gold[3]); oval(18,8,1,2,green[1]);
        rect(17,7,2,2,'#4af2cd'); p(17,7,white);
        break;
      case 5: // リリ。ふわふわの羊毛と垂れた耳。
        for(const x of [3,28]){
          oval(x,12,3,5,ink); oval(x,12,2,4,cream[3]); oval(x,13,1,3,lilac[3]);
        }
        for(const [x,y] of [[6,8],[11,5],[20,5],[25,8],[16,4],[10,9],[21,9],[15,8]]){
          oval(x,y,4,4,ink); oval(x,y,3,3,cream[2]); oval(x,y-1,3,2,cream[3]); rect(x-2,y-2,3,2,white);
        }
        button(23,11,green); glint(23,11,white);
        break;
      case 6: // セナ。夜空のとんがり帽子と金の星。
        for(let j=0;j<10;j++){
          const x=16-j, w=j*2+4;
          rect(x,j,w,1,ink);
          if(j){rect(x+1,j,w-2,1,blue[1]); rect(x+1,j,j,1,blue[2]);}
        }
        rect(6,8,21,2,purple[2]); rect(6,9,21,1,gold[3]);
        oval(15,11,15,2,ink); oval(15,11,14,1,blue[1]); rect(5,10,20,1,blue[3]);
        glint(16,4,gold[3]); p(12,6,white); p(21,5,white);
        stamp(19,6,['...y...','..oyo..','..oyo..','yyyyyyy','.oyyyo.','..oyo..','...y...'],{y:gold[4],o:gold[2]});
        break;
      case 7: // ガロ。白ひげと錨の船長帽。
        cap(blue,blue);
        rect(6,9,20,2,gold[2]); rect(6,9,19,1,gold[3]);
        rect(7,11,18,2,ink); rect(9,11,12,1,blue[1]);
        stamp(12,2,['..yyy..','..yoy..','..yyy..','...y...','y..y..y','.yyyyy.','ooooooo'],{y:gold[4],o:blue[0]});
        p(5,8,gold[4]); p(26,8,gold[4]);
        break;
      case 8: // ニコ。はねた前髪と真鍮のゴーグル。
        for(const x of [8,13,18]){
          line(x,1,x+1,5,ink); line(x,1,x+5,4,ink);
          line(x+1,2,x+2,5,hair[3]); line(x+2,3,x+3,5,hair[2]);
        }
        rect(4,7,24,3,ink); rect(4,8,24,1,brown[3]);
        for(const x of [10,21]){
          oval(x,8,5,4,ink); oval(x,8,4,3,gold[2]); oval(x,8,3,2,blue[0]);
          oval(x,8,2,1,blue[3]); line(x-2,8,x-1,7,white); p(x+1,9,mint[4]);
          rect(x-1,5,3,1,gold[4]);
        }
        break;
      case 9: // フィオ。色違いの花々を編んだ冠。
        oval(15,7,9,6,ink); oval(15,7,8,5,hair[2]); oval(13,7,6,4,hair[3]);
        rect(9,8,12,3,hair[2]);
        for(const [x,y,col] of [[6,11,cream],[10,7,red],[16,6,cream],[25,12,gold],[22,8,red]]){
          for(const [a,b] of [[0,-2],[-2,0],[2,0],[-1,2],[1,2]]) {
            oval(x+a,y+b,1,1,col[2]); p(x+a,y+b-1,col[4]);
          }
          rect(x-1,y-1,3,3,gold[1]); rect(x-1,y-1,2,2,gold[3]); p(x-1,y-1,white);
        }
        break;
    }
  }
  const portraits = [];
  window.face = index => {
    const i = outfits[+index] ? +index : 0;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (!portraits[i]) {
      portrait(ctx,i);
      portraits[i] = ctx.getImageData(0,0,32,32);
    } else ctx.putImageData(portraits[i],0,0);
    return canvas;
  };
})();
