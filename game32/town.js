// 空街ベーカリー　街の設計図と配送シミュレーション。描画や実時間には依存しない。
const Town = (() => {
  'use strict';
  const names = {
    w:"밀밭", a:"사과밭", h:"양봉장", b:"빵집", p:"파이 가게", k:"케이크 가게",
    r:"빨간 집", u:"파란 집", v:"보라 집", s:"샘물", f:"꽃밭", t:"큰 나무", m:"풍차"
  };
  const goods = {w:"밀",a:"사과",h:"꿀",b:"식빵",p:"애플파이",k:"꿀 케이크"};
  const needs = {b:'w', p:'wa', k:'wh', r:'b', u:'p', v:'k'};
  const benefits = {w:'s',a:'f',h:'f'};
  const raw = t => 'wah'.includes(t), shop = t => 'bpk'.includes(t), home = t => 'ruv'.includes(t);
  // 同じ行は横に、/ を挟むと次の行に。先頭の施設が回転の中心。
  const levels = [
    {
      name:"밀바람 언덕", size:6, cut:1, quota:2, bonus:2,
      intro:"빨간 집에 갓 구운 식빵을 배달해요.",
      lesson:"빵집은 빨간 집 가까이에. 밀밭이 샘물 옆에 있으면 수확이 두 배 빨라져요.",
      fixed:['22r','11s','41t','44s','04f'],
      pieces:['bw','rw','br/f','wr/s','bf','ws']
    },
    {
      name:"사과 만", size:7, cut:1, quota:3, bonus:3,
      intro:"파란 집에서 애플파이 주문이 왔어요.",
      lesson:"파이 가게에는 밀과 사과를 모두 보내세요. 풍차에 붙은 시설은 배달 거리가 2칸에서 3칸으로 늘어요.",
      fixed:['13u','52r','31f','45s','24t','60.','33s','55f'],
      pieces:['pa/w','rm/w','au/f','bw/r','up','wa/m','ub/s','pf/w','aw','mf']
    },
    {
      name:"꿀꽃 정원", size:8, cut:2, quota:3, bonus:4,
      intro:"꽃이 없는 양봉장에서는 꿀을 얻을 수 없어요!",
      lesson:"양봉장은 꽃밭 옆에서만 가동돼요. 사과밭 옆에도 꽃밭을 두고, 두 가게에 밀을 보내세요.",
      fixed:['25v','51u','12f','34t','43t','65f','23s','36s','54f','61.','16.'],
      pieces:['kh/w','vf/m','pa/u','wh/f','vk/a','wu/s','hp/m','uv/w','kf/w','am/f','vh','wp/a','wf']
    },
    {
      name:"무지개 공항", size:9, cut:2, quota:3, bonus:6,
      intro:"세 마을의 맛을 한 하늘에.",
      lesson:"멀리 떨어진 집은 풍차로 이어 주세요. 어느 가게에나 필요한 밀을 샘물 주변에서 넉넉히 길러요.",
      fixed:['14r','41u','74v','47r','32s','56s','25f','63f','44t','35t','53t','17.','71.','26.','62.'],
      pieces:['aw/p','rb/m','hw/k','mu/f','pw/r','vf/h','bs/w','au/m','kw/v','wh/f','up/a','vr/b','km/w','mf/a','wb/r','ps/w','fh/v','wa']
    }
  ];
  levels.forEach(l => {
    l.tiles = [];
    for(let x=0;x<l.size;x++) for(let y=0;y<l.size;y++){
      if(Math.min(x,l.size-1-x)+Math.min(y,l.size-1-y)<l.cut || l.fixed.includes(''+x+y+'.')) continue;
      l.tiles.push({x,y});
    }
    l.ground = new Set(l.tiles.map(n => n.x+','+n.y));
    l.land = l.fixed.filter(v=>v[2]!=='.').map(([x,y,t],i)=>({x:+x,y:+y,t,id:'i'+i,piece:-1}));
    l.shapes = l.pieces.map((shape,piece)=>{
      const cells=[];
      shape.split('/').forEach((row,y)=>[...row].forEach((t,x)=>{
        if(t!=='.')cells.push({x,y,t,piece,id:piece+'-'+cells.length});
      }));
      return cells;
    });
    l.houses = l.land.concat(...l.shapes).filter(n=>home(n.t));
    l.types = [...'ruv'].filter(t=>l.houses.some(n=>n.t===t));
  });
  function create(level) {
    const l=levels[level], units={};
    for(const n of l.land.concat(...l.shapes)){
      units[n.id]={stock:0, bag:{}, progress:0, count:0, last:-20};
    }
    return {level, units, poses:l.shapes.map(()=>null), flights:[], time:0, total:0, undo:[]};
  }
  function cells(level,i,pose){
    return levels[level].shapes[i].map(n=>{
      let {x,y}=n;
      for(let j=0;j<pose.r;j++) [x,y]=[-y,x];
      return {...n,x:x+pose.x,y:y+pose.y};
    });
  }
  const dist=(n,m)=>Math.abs(n.x-m.x)+Math.abs(n.y-m.y);
  function check(s,g,i,p){
    const group=cells(s.level,i,p);
    for(const n of group){
      if(!levels[s.level].ground.has(n.x+','+n.y))return "섬 밖에는 놓을 수 없어요";
      const other=g.grid.get(n.x+','+n.y);
      if(other && other.piece!==i)return names[other.t]+"에 겹쳐요";
    }
    return '';
  }
  function graph(s,i=-1,p=null){
    const l=levels[s.level], nodes=l.land.map(n=>({...n})), grid=new Map(), by={}, edges=[];
    s.poses.forEach((pos,j)=>{
      const pose=i===j?p:pos;
      if(pose)nodes.push(...cells(s.level,j,pose));
    });
    for(const n of nodes){
      grid.set(n.x+','+n.y,n);
      by[n.id]=n;
      n.u=s.units[n.id];
      n.from=[]; n.to=[]; n.ok=true;
    }
    let buffs=0, connected=0;
    for(const n of nodes){
      n.near=[grid.get((n.x+1)+','+n.y),grid.get((n.x-1)+','+n.y),grid.get(n.x+','+(n.y+1)),grid.get(n.x+','+(n.y-1))].filter(Boolean);
      n.range=n.near.some(m=>m.t==='m')?3:2;
      n.boost=raw(n.t)&&n.near.some(m=>m.t===benefits[n.t]);
      if(n.boost)buffs++;
      if(n.t==='h')n.ok=n.boost;
    }
    // 原料→店→家の順で、最後まで通じる航路かを求める。
    for(const kind of [shop,home]) for(const n of nodes){
      if(!kind(n.t))continue;
      for(const m of nodes){
        if(!needs[n.t].includes(m.t) || dist(n,m)>Math.max(n.range,m.range))continue;
        m.to.push(n); n.from.push(m); edges.push([m,n]);
      }
      n.missing=[...needs[n.t]].filter(t=>!n.from.some(m=>m.t===t && m.ok));
      n.ok=!n.missing.length;
      if(home(n.t)&&n.ok)connected++;
    }
    const served=l.houses.filter(n=>s.units[n.id].count>=l.quota).length;
    const clear=served===l.houses.length && nodes.filter(n=>home(n.t)).length===served;
    return {nodes,grid,by,edges,connected,buffs,served,clear,gold:clear && connected===served && buffs>=l.bonus};
  }
  function rebuild(s) {
    const g=graph(s);
    // 改築で経路を失った荷物だけ差し戻す。
    s.flights=s.flights.filter(f=>{
      if(g.by[f.a]?.to.includes(g.by[f.b]))return true;
      s.units[f.a].stock=Math.min(2,s.units[f.a].stock+1);
      return false;
    });
    return g;
  }
  function put(s,i,pose) {
    s.undo.push({i,pose:s.poses[i]});
    if(s.undo.length>80)s.undo.shift();
    s.poses[i]=pose;
    return rebuild(s);
  }
  function undo(s){
    const prev=s.undo.pop();
    if(prev)s.poses[prev.i]=prev.pose;
    return rebuild(s);
  }
  const incoming=(s,n,t)=>s.flights.filter(f=>f.b===n.id&&f.t===t).length;
  const ready=n=>shop(n.t)&&[...needs[n.t]].every(t=>n.u.bag[t]>0);
  function step(s,g,dt,emit=()=>{}){
    const l=levels[s.level]; s.time+=dt;
    for(let i=s.flights.length-1;i>=0;i--){
      const f=s.flights[i]; f.p+=dt/f.duration;
      if(f.p<1)continue;
      s.flights.splice(i,1);
      const n=g.by[f.b], u=n.u;
      if(home(n.t)){
        u.last=s.time;
        s.total++;
        if(u.count<l.quota){
          u.count++;
          if(u.count===l.quota)g.served++;
          emit(u.count===l.quota?'grow':'deliver',n);
        }else emit('extra',n);
      }else{
        u.bag[f.t]=(u.bag[f.t]||0)+1;
        emit('arrive',n);
      }
    }
    for(const n of g.nodes){
      const {u,t}=n;
      if(!raw(t)&&!shop(t))continue;
      const source=raw(t);
      if(u.stock<2 && (source?n.ok:ready(n))){
        const duration=source ? (n.boost?2.6:5.2) : 3.2;
        u.progress+=dt/duration;
        if(u.progress>=1){
          u.progress-=1; u.stock++;
          if(!source){
            for(const key of needs[t])u.bag[key]--;
            emit('bake',n);
          }else emit('harvest',n);
        }
      }
      if(!u.stock || !n.to.length || (t==='h'&&!n.ok))continue;
      // 優先するのは、今焼けて、まだ食べていない家へ届けられる店。
      let target=null, best=Infinity;
      for(const m of n.to){
        const v=m.u, flying=incoming(s,m,t);
        let priority;
        if(source){
          if((v.bag[t]||0)+flying>=1 || v.stock>=2)continue;
          const demand=m.to.some(d=>d.u.count<l.quota);
          priority=(demand?0:10)+(m.ok?0:4)+v.stock*2+v.last*.001;
        }else{
          if(flying || s.time-v.last<2.8 || (v.count>=l.quota && (!g.clear||s.time-v.last<12)))continue;
          priority=v.count*10+v.last*.001;
        }
        priority+=dist(m,n)*.0001;
        if(priority<best){best=priority;target=m;}
      }
      if(!target)continue;
      u.stock--;
      if(source)target.u.last=s.time;
      s.flights.push({a:n.id,b:target.id,t,p:0,duration:.68+dist(n,target)*.36});
      emit('send',n);
    }
    if(g.served===l.houses.length && !g.clear){
      g.clear=l.houses.every(n=>g.by[n.id]);
      g.gold=g.clear && g.connected===g.served && g.buffs>=l.bonus;
    }
  }
  return {names,goods,needs,benefits,raw,shop,home,levels,create,cells,dist,check,graph,put,undo,rebuild,incoming,ready,step};
})();
if(typeof module!=='undefined')module.exports=Town;
