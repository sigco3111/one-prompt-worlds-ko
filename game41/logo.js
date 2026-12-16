// 作品ロゴ。切り欠き、流れた払いと二重の縁取りを字ごとに作図。
(() => {
const kana=[
  'M-13 2H44V82L98 49 91 86 6 141V19Z', // レ
  'M98 4H151L104 51V129H65V74L10 101V70L66 40Z', // イ
  'M42 18V-1H81V18H131L121 85 53 133H-3L85 68 89 45H36V77H-2V18Z M85 -15H105L116 10H96Z M111 -15H132L142 10H122Z',
  'M3 30H115L101 83 59 101 65 76 74 57H-4Z M28 64H62L49 105 9 132H-34L16 94Z',
  'M20 12H53L42 93 12 129H-30L8 84Z M62 1H99L89 83 157 43 145 83 45 142Z'
].map(s=>new Path2D(s));
const offset=[0,83,232,369,475];
function logo(c,t){
  c.save();c.translate(74,218);c.rotate(-.046);c.transform(.866,0,-.155,.97,0,0);
  c.lineJoin='miter';c.miterLimit=3;
  function grad(y,z,colors){
    const g=c.createLinearGradient(0,y,0,z);
    for(const [m,color] of colors)g.addColorStop(m,color);
    return g;
  }
  function fill(path,col){c.fillStyle=col;c.fill(new Path2D(path))}
  // 環を引き裂く朱色の軌跡
  fill('M-18 151L462 90 662 55 568 102 208 153Z','#081631');
  fill('M-34 154L462 94 652 62 568 98 206 150Z',grad(79,143,[[0,'#ffcc55'],[.45,'#ff6323'],[1,'#c9211a']]));
  fill('M394 115L634 68 557 95Z','#fff494');
  c.save();c.translate(307,-48);
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='1000 50px "Malgun Gothic","Noto Sans KR",sans-serif';
  c.lineWidth=8;c.strokeStyle='#071430';
  ['창','섬','기'].forEach((s,i)=>{c.strokeText(s,(i-1)*65,-4);c.fillText(s,(i-1)*65,-4)});
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    fill('M112 -8H250L114 1ZM115 5H192L116 12Z','#bdeaff');
    fill('M98 -8H110L111 1H99Z M100 5H112L113 12H101Z','#ff6d28');c.restore();
  }
  c.restore();
  function layer(y,b,w,f){
    c.save();c.translate(0,y);
    for(let i=0;i<kana.length;i++){
      c.save();c.translate(offset[i],0);
      if(w){c.strokeStyle=b;c.lineWidth=w;c.stroke(kana[i])}
      c.fillStyle=f;c.fill(kana[i]);c.restore();
    }c.restore();
  }
  const base=grad(0,148,[[0,'#f9ffff'],[.35,'#ffffff'],[.50,'#dbfaff'],[.51,'#92daff'],[.76,'#3c98ff'],[1,'#1455c8']]);
  layer(8,'#02091a',18,'#050e22');
  layer(4,'#5eade6',11,'#1953b6');
  layer(2,'#050e28',10,'#08142d');
  layer(0,'#d7f2ff',3,base);
  for(let i=0;i<5;i++){
    c.save();c.translate(offset[i],0);c.clip(kana[i]);
    c.strokeStyle='#1f487866';c.lineWidth=5;c.translate(-2,-2);c.stroke(kana[i]);
    const q=(t%8)*354-offset[i]-92;
    c.globalAlpha=.43;c.translate(q,0);
    fill('M0 -20H29L-66 151H-99Z M33 -20H45L-47 151H-59Z','white');c.restore();
  }
  c.save();c.translate(307,174);c.scale(1.56,1);
  c.textBaseline='middle';c.textAlign='center';c.font='1000 25px "Arial Black",Arial,sans-serif';
  c.lineWidth=7;c.strokeStyle='#070e28';
  [...'RAYVAL'].forEach((s,i)=>{
    c.strokeText(s,(i-2.5)*34,0);c.fillStyle='#fff';c.fillText(s,(i-2.5)*34,0);
  });c.restore();c.restore();
}
window.Logo=logo;
})();
