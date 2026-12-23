/* 盤面は左上が0、右下が24。行動順は初期配置の順。 */
(function (root) {
  "use strict";
  const dirs = ["위","오른쪽","아래","왼쪽"];
  // キーは手順の再生と描画で共通。ここで表示名だけを対応させる。
  const info = {
    cat:  ["리라","한 걸음","상하좌우의 빈 칸으로 이동해요."],
    push: ["중장 기사","창 찌르기","옆 칸에 피해 1. 뒤가 비어 있으면 한 칸 밀어요."],
    gun:  ["불의 마녀","불덩이","직선상 가장 가까운 상대에게 피해 1."],
    hook: ["실거미","실 당기기","직선상 가장 가까운 상대를 바로 옆으로 당겨요."],
    swap: ["거울여우","거울 건너기","직선상 가장 가까운 상대와 자리를 바꿔요."],
    jump: ["달토끼","뜀바늘","말과 봉인 결정을 건너뛰어 두 칸 너머에만 피해 1."],
    echo: ["메아리새","메아리","직전 수의 기술을 같은 방향으로 되돌려 줘요. 그림자를 빼앗으면 방향을 고를 수 있어요."],
    king: ["그림자 주인","그림자 칼날","상하좌우의 옆 칸에 모두 피해 1."],
    crown:["뿔왕관 아르크","사방 뜀바늘","상하좌우로 두 칸 떨어진 곳에 모두 피해 1."]
  };
  function step(p,d) {
    const q=p+[-5,1,5,-1][d];
    return q>=0 && q<25 && (d%2===0 || (q/5|0)===(p/5|0)) ? q : -1;
  }
  function start(level) {
    const s={turn:0,left:level.limit,walls:level.walls||[],out:'', stolen:-1,
      units:[['cat',level.cat,'',2],...level.enemies].map(([kind,p,pattern='',hp=1],id)=>
        ({id,kind,p,hp,pattern,max:hp})),cross:0};
    if(level.pair)s.pair=level.pair;
    if(level.loan==='echo'||s.units.some(u=>u.kind==='echo')){
      s.memory=['king',4];
      // 章の主もこだま鳥と同じ技を使う。行動順の末尾なら主として扱う。
      const last=s.units.at(-1);
      if(last.kind==='echo')last.lord=true;
    }
    // 助けの札は最後の敵とは別の入力。既存面では5番も従来どおり敵。
    if(level.loan){
      if(s.units.length!==5||king(s)?.id!==4||!['crown','echo'].includes(level.loan))
        throw Error("도움의 패에는 적 4명, 4번 우두머리, 뿔 또는 종의 그림자가 필요해요");
      s.loan=level.loan;
    }
    if(level.boss)king(s).skin=level.boss;
    return s;
  }
  const at=(s,p)=>s.units.find(u=>u.hp>0&&u.p===p);
  const provider=(s,id)=>id===5&&s.loan?{id,kind:s.loan,loan:true}:s.units[id];
  // 勝敗を決める「主」と、技の向き・射程は別々に判定する。
  function isLord(u){
    const kind=u?.kind??u;
    return !u?.loan&&(kind==='king'||kind==='crown'||u?.lord===true);
  }
  const isFour=kind=>kind==='king'||kind==='crown';
  const isLeap=kind=>kind==='jump'||kind==='crown';
  const king=s=>s.units.find(isLord);
  // 同士討ちは、攻撃した敵とは別の敵がダメージを受けたときだけ。
  const friendly=(a,h)=>a.actor>0&&h.id>0&&a.actor!==h.id&&h.damage>0;
  // こだまが覚えるのはリラが放った技と向きだけ。空振りも、鳥から借り直した技も同じ。
  const remember=a=>a.kind==='cat'?['king',4]:[a.kind,a.d];
  const skill=(s,u)=>u.kind==='echo'?s.memory[0]:u.kind;
  const bearing=(s,u)=>u.kind==='echo'?s.memory[1]:isFour(u.kind)?4:Number(u.pattern[s.turn%u.pattern.length]);
  // 一つの計算を予告と実行で共有。移動済みの駒は新しい位置から同じ方向を狙う。
  function trace(s,actor,kind,d) {
    const from=s.units[actor].p, cells=[],hits=[];
    const leap=isLeap(kind),four=isFour(kind);
    for(const dir of (four?[0,1,2,3]:[d])) {
      // 跳ね針と四方跳ねは途中の駒と封晶を飛び越す。盤外から折り返さず、着地点だけを記録する。
      let q=leap?step(from,dir):from;
      if(q===-1)continue;
      while((q=step(q,dir))!==-1 && !s.walls.includes(q)) {
        cells.push(q);
        const target=at(s,q);
        if(target) {
          let to=q,damage=1;
          if(kind==='push') {
            const dest=step(q,dir);
            if(dest!==-1 && !at(s,dest) && !s.walls.includes(dest)) to=dest;
          }
          if(kind==='hook') {to=step(from,dir);damage=0;}
          if(kind==='swap') {to=from;damage=0;}
          hits.push({id:target.id,p:q,to,damage});
          break;
        }
        if(leap||four||kind==='push'||kind==='cat') break;
      }
    }
    const a={actor,kind,d,from,cells,hits};
    // 移動前の占有で一度だけ伝える。操作可能な射程 cells と押し出し先は変えない。
    if(s.pair&&kind!=='cat'&&kind!=='hook'&&kind!=='swap'){
      const [p,q]=s.pair,first=cells.includes(p);
      if(first!==cells.includes(q)){
        const other=first?q:p;
        a.other=other; // 空でも予告・波紋は届く。
        const target=at(s,other);
        if(target)hits.push({id:target.id,p:other,to:other,damage:1,via:true});
      }
    }
    return a;
  }
  function forecast(s,id){
    const u=s.units[id];
    return trace(s,id,skill(s,u),bearing(s,u));
  }
  function moves(s) {
    if(s.out)return [];
    const list=[];
    // 盤外の札にはHPも位置もない。敵を休ませず、同じ札を続けて使うことだけを防ぐ。
    for(let id=0;id<s.units.length+(s.loan?1:0);id++) {
      const u=provider(s,id);
      if(u.hp===0||id===s.stolen)continue;
      const kind=skill(s,u);
      for(const d of isFour(kind)?[4]:[0,1,2,3]) {
        const a=trace(s,0,kind,d);
        if(a.cells.length && (u.id || !a.hits.length)) list.push({...a,source:u.id});
      }
    }
    return list;
  }
  const copy=s=>({...s,units:s.units.map(u=>({...u}))});
  function apply(s,a) {
    if(a.kind==='cat')s.units[0].p=a.cells[0];
    for(const h of a.hits){
      const target=s.units[h.id];
      if(a.kind==='swap')s.units[a.actor].p=h.p;
      target.hp-=h.damage;
      if(target.hp)target.p=h.to;
      if(friendly(a,h)&&isLord(target))s.cross++;
    }
    if(!king(s).hp)s.out='win';
    else if(!s.units[0].hp)s.out='ko';
  }
  // 予測はリラの一手まで。続く敵同士の干渉は確定後に順番に解決する。
  function preview(state,action){
    const s=copy(state);
    apply(s,action);
    return s;
  }
  function play(state,source,d,record=true) {
    const s=copy(state),events=[];
    const action=moves(s).find(a=>a.source===source&&a.d===d);
    if(!action)throw Error("둘 수 없는 수예요: "+source+' '+d);
    function resolve(a) {
      apply(s,a);
      if(record)events.push({...a,after:copy(s)});
    }
    resolve(action);
    for(const u of s.units) {
      if(s.out)break;
      if(u.hp&&u.id&&u.id!==source)resolve(forecast(s,u.id));
    }
    // この手の予告・各行動の after には、前の手の記憶を残す。
    if(s.memory)s.memory=remember(action);
    s.turn++;
    s.left--;
    s.stolen=source||-1;
    if(!s.left&&!s.out)s.out='time';
    return {s,events};
  }
  const api={dirs,info,start,at,provider,isLord,isFour,isLeap,king,friendly,step,remember,skill,bearing,trace,forecast,moves,preview,play};
  if(typeof module!=='undefined')module.exports=api;
  else root.ClockRules=api;
})(globalThis);
