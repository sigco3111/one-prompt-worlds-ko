/* 盤面は左上が0、右下が24。行動順は初期配置の順。 */
(function (root) {
  "use strict";
  const dirs = ["위","오른쪽","아래","왼쪽"];
  const info = {
    cat:  ["괴도","한 걸음","상하좌우의 빈 칸으로 이동합니다."],
    push: ["방패병","찌르기","옆 칸에 피해 1. 뒤가 비었다면 한 칸 밀어냅니다."],
    gun:  ["포병","포격","직선상 첫 상대에게 피해 1."],
    hook: ["갈고리병","끌어오기","직선상 첫 상대를 코앞까지 당깁니다."],
    swap: ["거울병","자리 바꾸기","직선상 첫 상대와 자리를 바꿉니다."],
    king: ["대장","회전 칼날","상하좌우의 옆 칸 모두에 피해 1."]
  };
  function step(p,d) {
    const q=p+[-5,1,5,-1][d];
    return q>=0 && q<25 && (d%2===0 || (q/5|0)===(p/5|0)) ? q : -1;
  }
  function start(level) {
    return {turn:0,left:level.limit,walls:level.walls||[],out:'', stolen:-1,
      units:[['cat',level.cat,'',2],...level.enemies].map(([kind,p,pattern='',hp=1],id)=>
        ({id,kind,p,hp,pattern,max:hp})),cross:0};
  }
  const at=(s,p)=>s.units.find(u=>u.hp>0&&u.p===p);
  const king=s=>s.units.find(u=>u.kind==='king');
  const bearing=(s,u)=>u.kind==='king'?4:Number(u.pattern[s.turn%u.pattern.length]);
  // 一つの計算を予告と実行で共有。移動済みの駒は新しい位置から同じ方向を狙う。
  function trace(s,actor,kind,d) {
    const from=s.units[actor].p, cells=[],hits=[];
    for(const dir of (kind==='king'?[0,1,2,3]:[d])) {
      let q=from;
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
        if(['push','king','cat'].includes(kind)) break;
      }
    }
    return {actor,kind,d,from,cells,hits};
  }
  const forecast=(s,id)=>trace(s,id,s.units[id].kind,bearing(s,s.units[id]));
  function moves(s) {
    if(s.out)return [];
    const list=[];
    for(const u of s.units) {
      if(!u.hp||u.id===s.stolen)continue;
      for(const d of u.kind==='king'?[4]:[0,1,2,3]) {
        const a=trace(s,0,u.kind,d);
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
      if(a.actor && target.kind==='king' && h.damage)s.cross++;
    }
    if(!king(s).hp)s.out='win';
    else if(!s.units[0].hp)s.out='ko';
  }
  // 予測は怪盗の一手まで。続く敵同士の干渉は確定後に順番に解決する。
  function preview(state,action){
    const s=copy(state);
    apply(s,action);
    return s;
  }
  function play(state,source,d,record=true) {
    const s=copy(state),events=[];
    const action=moves(s).find(a=>a.source===source&&a.d===d);
    if(!action)throw Error("선택할 수 없는 수: "+source+' '+d);
    function resolve(a) {
      apply(s,a);
      if(record)events.push({...a,after:copy(s)});
    }
    resolve(action);
    for(const u of s.units) {
      if(s.out)break;
      if(u.hp&&u.id&&u.id!==source)resolve(forecast(s,u.id));
    }
    s.turn++;
    s.left--;
    s.stolen=source||-1;
    if(!s.left&&!s.out)s.out='time';
    return {s,events};
  }
  const api={dirs,info,start,at,king,step,bearing,trace,forecast,moves,preview,play};
  if(typeof module!=='undefined')module.exports=api;
  else root.ClockRules=api;
})(globalThis);
