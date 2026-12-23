'use strict';
const M=require('./model');
const source=l=>l.enemies.length+1; // 提案は5。旧24面に単純追加する比較だけ6。

// 盤外の協力者は射線を遮らず、敵を休ませない。盤上には何も追加しない。
function choices(l,s) {
  const moves=M.moves(l,s), i=source(l);
  if(!l.loan||s.out||s.ban===i)return moves;
  // こだまの札は鳥が倒れた後も使える。記憶はリラの直前の手から取る。
  const k=l.loan==='echo'?s.memory[0]:l.loan;
  const four=k==='king'||k==='crown', leap=k==='crown'||k==='jump';
  const from=s.p[0],x=from%5,y=Math.floor(from/5), dirs=[0,1,2,3];
  for(const d of four?[4]:dirs){
    const cells=[];
    for(const a of four?dirs:[d]){
      const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][a];
      for(let n=leap?2:1;n<5;n++){
        const col=x+n*dx,row=y+n*dy,p=row*5+col;
        if(col<0||col>4||row<0||row>4||l.walls.includes(p))break;
        cells.push(p);
        if(four||leap||k==='push'||s.p.includes(p))break;
      }
    }
    if(cells.length)moves.push({i,k,d,cells,code:''+i+d});
  }
  return moves;
}

module.exports={source,choices};
