/* 街の地形・建築帳・願いの判定。座標は菱形の二軸。 */
const Town=(()=>{
 const catalog=[
  {name:"정원과 길",items:[
   ['path',"오솔길",0,"돌길·흙길·벽돌길. 드래그해 이어 깔 수 있어요"],
   ['flower',"꽃밭",0,"알록달록한 꽃이 나비를 불러요"],
   ['tree',"나무",0,"그늘을 만드는 활엽수·벚나무·침엽수"],
   ['bench',"벤치",0,"산책하다 잠깐 쉬어 가요"],
   ['bridge',"다리",1,"강에 놓으면 오솔길이 이어져요"],
   ['lamp',"가로등",2,"밤에 돌아오는 길을 밝혀요"],
   ['fence',"울타리",3,"맞닿은 울타리는 이어져요"]
  ]},
  {name:"집과 가게",items:[
   ['bakery',"빵집",0,"갓 구운 빵 향기가 나는 붉은 지붕 가게"],
   ['cottage',"집",0,"새로운 일상이 시작되는 작은 집"],
   ['stall',"노점",1,"과일과 천을 진열한 시장 가게"],
   ['inn',"여관",2,"여행자가 쉬어 가는 큰 여관"],
   ['smith',"대장간",4,"살림에 필요한 도구를 만드는 공방"],
   ['atelier',"양장점",5,"마을 사람들의 옷을 짓는 가게"],
   ['cafe',"홍차 가게",6,"찻잎을 우려내는 달콤한 향기"]
  ]},
  {name:"명소",items:[
   ['mill',"풍차",3,"바람의 마법으로 밀을 갈아요"],
   ['fountain',"분수",3,"물의 요정이 춤추는 광장 한가운데"],
   ['library',"도서관",4,"마법 책이 잠든 오래된 건물"],
   ['chapel',"예배당",6,"아침을 알리는 종이 있는 예배당"],
   ['observatory',"별 관측탑",8,"섬에서 가장 아름다운 별을 찾아서"],
   ['stage',"무대",9,"음악과 춤을 선보이는 야외 무대"],
   ['castle',"작은 성",12,"여행자를 맞아 주는 마을의 상징"]
  ]},
  {name:"장식",items:[
   ['wheat',"밀밭",3,"바람에 흔들리는 금빛 밀"],
   ['picnic',"식탁",5,"다 함께 둘러앉아 먹는 만찬"],
   ['arch',"꽃 아치",7,"꽃 덩굴을 엮은 아치"],
   ['banner',"깃발",8,"마을의 특별한 날을 위해"],
   ['crystal',"별 결정",10,"별빛을 품은 마법의 돌"],
   ['pond',"샘",11,"수련이 뜬 작은 샘. 가까운 땅이 물가가 돼요"],
   ['balloon',"열기구",18,"하늘에도 마을의 색을"]
  ]}
 ];
 const items={};
 catalog.forEach(({items:list},tab)=>list.forEach(([kind,name,at,hint])=>items[kind]={kind,name,tab,at,hint}));
 items.sacred={kind:'sacred',name:"별나무"};
 const cells=[],byXY=new Map();
 function coord(i,j){return byXY.get(i*1000+j)}
 function cell(i,j){return cells[coord(i,j)]}
 for(let v=-13;v<=13;v++)for(let u=-16;u<=16;u++){
  if((u+v)%2)continue;
  const i=(u+v)/2,j=(v-u)/2;
  const rim=(u/14.6)**2+(v/11.5)**2+.07*Math.cos(u*.68+v*.42)+.04*Math.sin(v*1.4);
  if(rim>1)continue;
  const river=-5.55+1.95*Math.cos(v*.42+.72)-.11*v;
  const water=Math.abs(u-river)<1.85;
  byXY.set(i*1000+j,cells.length);
  cells.push({i,j,u,v,x:u*32,y:v*16,water,id:cells.length,rim});
 }
 const dirs=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 for(const c of cells){
  c.dirs=dirs.map(([di,dj])=>coord(c.i+di,c.j+dj));
  c.near=c.dirs.filter(Number.isInteger);
  c.side=c.dirs.slice(0,4).filter(Number.isInteger);
  c.coast=c.near.length<8||c.near.some(k=>cells[k].water);
 }
 const root=coord(-2,-2);
 const fresh=()=>({plots:{[root]:{k:'sacred',s:0}},hearts:[],who:0,time:0,name:"리베",manual:0});
 const keyAt=(x,y)=>coord(Math.round(x/64+y/32),Math.round(y/32-x/64));
 function linked(plots,id,goal){
  const seen=new Set([id]),q=[id];
  for(const p of q)for(const n of cells[p].side){
   if(seen.has(n))continue;
   const kind=plots[n]?.k;
   if(p!==id&&goal.includes(kind))return true;
   if(kind==='path'||kind==='bridge'){q.push(n);seen.add(n)}
  }
  return false;
 }
 function check(state,quest){
  const {plots,hearts}=state,used=new Set(hearts.map(h=>h.place));
  const result=[];
  for(const c of cells){
   if(!quest.place.includes(plots[c.id]?.k)||used.has(c.id))continue;
   const counts=quest.needs.map(n=>n.water?+(c.coast||c.near.some(k=>plots[k]?.k==='pond')):
    n.road?+linked(plots,c.id,n.road):Math.min(n.count,c.near.filter(k=>n.near.includes(plots[k]?.k??(cells[k].wild?'tree':''))).length));
   const left=quest.needs.reduce((a,n,i)=>a+n.count-counts[i],0);
   result.push({id:c.id,counts,left});
  }
  return result.sort((a,b)=>a.left-b.left);
 }
 function allowed(state,id,k){
  const c=cells[id];
  if(!c)return "풀밭 안쪽에 놓을 수 있어요";
  const old=state.plots[id];
  if(old?.k==='sacred')return "별나무는 마을의 중심이에요";
  if(k==='erase'&&!old)return "지울 대상을 골라 주세요";
  if(k!=='erase'&&c.water!==(k==='bridge'))return c.water?"강에는 다리를 놓을 수 있어요":"다리는 강 위에 놓을 수 있어요";
  if(old&&old.k!==k){
   if(state.hearts.some(h=>h.place===id))return "추억이 있는 곳이에요. 둘러보기 → 옮기기에서 옮길 수 있어요";
   if(k!=='erase')return "먼저 「지우기」로 자리를 비워 주세요";
  }
  return '';
 }
 function put(state,id,k,s=0){
  if(allowed(state,id,k))return false;
  if(k==='erase')delete state.plots[id];
  else state.plots[id]={k,s};
  return true;
 }
 return {cells,cell,coord,dirs,keyAt,catalog,items,root,fresh,check,put,allowed,linked};
})();
