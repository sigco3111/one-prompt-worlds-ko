// 風渡りの王国 ── 巡回・町の仕事と手紙。描画や時刻に依存しないルール。
'use strict';
const Realm = (() => {
const goods = ["밀","목재","금화","별결정"];
const names = ['',"바람 마을","풍차 마을","구름 위 도시","하늘의 수도","바람을 건너는 왕국"];
const people = [
  ["미나","우편배달부"],["콜","밀 농부"],["토마","목수"],["안네","제빵사"],["라울","떠돌이 상인"],
  ["릴리","양치기"],["세나","별지기"],["가로","선장"],["니코","견습생"],["피오","꽃지기"]
];
const work = {
  farm:   ["밀밭",1,[],[3],[],[],"황금빛 밀을 거둬요."],
  wood:   ["나무꾼 오두막",1,[],[0,3],[],[],"숲에서 단단한 나무를 베어요."],
  mill:   ["풍차 빵집",1,[2,4],[2,0,1],['farm'],[2,0,2],"갓 빻은 밀가루로 빵을 구워요."],
  craft:  ["장인 공방",1,[4,2],[0,2,1],['wood'],[0,2,2],"목재로 바람을 읽는 도구를 만들어요."],
  market: ["야외 시장",2,[7,8,4],[0,0,4],['mill','craft','sheep'],[0,0,4],"섬의 물건을 거래하며 시장이 북적여요."],
  sheep:  ["양 목장",2,[9,6,3],[4,1],['farm','wood'],[3,2],"울타리를 고치고 양을 놓아줘요."],
  garden: ["공중 정원",2,[10,12,6],[2,0,0,2],['sheep','farm'],[3,0,0,2],"땅을 일구고 별꽃을 길러요."],
  inn:    ["나그네 여관",3,[14,18,14,3],[3,0,3],['mill','market'],[3,0,4],"이곳의 별미로 나그네를 맞아요."],
  tower:  ["별 관측탑",3,[12,21,13,5],[0,0,0,4],['garden','craft'],[0,0,0,3],"망원경으로 별의 바다를 들여다봐요."],
  port:   ["하늘 항구",3,[17,24,20,7],[0,5,2],['market','tower'],[0,4,4],"바람을 읽고 무역선을 띄워요."],
  shrine: ["대성당",4,[26,32,25,14],[4,0,0,4],['inn','garden'],[5,0,0,4],"꽃과 노래로 안전한 여행을 빌어요."],
  school: ["마법 학교",4,[22,36,31,16],[0,4,0,4],['tower','port'],[0,5,0,4],"별의 힘으로 숲을 키워요."]
};
const types = Object.keys(work);
const need = [
  null, [3,4,[7,7,3]], [7,6,[18,18,16,6]], [12,9,[34,36,31,16]], [18,11,[60,60,60,36]]
];
const boons = [
  null, [["숲의 노래","순회할 때마다 목재 +2"],["결실의 노래","순회할 때마다 밀 +2"]],
  [["별의 노래","순회할 때마다 별결정 +2"],["장사의 노래","순회할 때마다 금화 +3"]],
  [["바람의 노래","순풍을 받는 일터 1곳 추가"],["축제의 노래","5일마다 열리는 축제에서 모든 자원 +6"]],
  [["새벽의 노래","순회할 때마다 모든 자원 +2"],["인연의 노래","연계 1회마다 금화·별결정 +1"]]
];
// 段階・差出人・題名・本文・品物・条件・お礼。立ち寄った記録は次の日も残る。
const letters = [
  [1,0,"첫 순회","밀밭과 나무꾼 오두막에 편지를 전해 줘. 두 곳을 고르고 종을 울려 봐!",[],{stops:2},[2,2]],
  [1,2,"바람이 지나는 길","언덕에 새 일터를 짓자. 어디에 지을지는 네가 정해도 좋아.",[],{count:3},[2,2]],
  [1,1,"마을의 식탁","새 이웃과 저녁을 먹을 거야. 밀과 장작으로 쓸 나무를 부탁해도 될까?",[6,6],{},[0,0,3]],
  [2,3,"화덕에서 나는 좋은 냄새","밀을 빻은 날 구운 빵은 특별해요. 갓 거둔 밀 향기를 풍차까지 전해 주세요.",[6],{path:['farm','mill']},[0,4,4]],
  [2,4,"무지개빛 노점","구름 너머에서도 손님이 올 거야. 북적이는 시장을 보여 줄 수 있겠어?",[0,6,5],{place:'market'},[7,3]],
  [2,5,"어린 양의 요람","이 섬에서 처음으로 어린 양이 태어났어요. 푹신한 잠자리를 만들어 주고 싶어요.",[9,7],{place:'sheep'},[0,0,5,2]],
  [2,2,"이층 창문에서","지붕을 한 층 높여 보자. 일터를 골라 증축하면 더 멀리 보일 거야.",[5,0,5],{up:1},[0,9]],
  [2,9,"구름에서 떨어진 씨앗","씨앗 속에서 별이 반짝여요. 공중 정원에 심으면 밤에도 제법 꽃을 피울까요?",[5,4,0,5],{place:'garden'},[0,0,9]],
  [3,7,"바람을 잡는 날개","바람을 읽는 바늘을 만들어 줘. 잘되면 배에 네 섬 이름을 새기지.",[0,14,9],{path:['wood','craft','market']},[10,0,0,4]],
  [3,0,"머나먼 소인","받는 곳이 다른 편지가 이렇게 많아! 한 번의 순회에서 연계를 두 번 이어 보자.",[13,0,10],{combo:2},[0,12,0,4]],
  [3,6,"북쪽의 별을 찾아서","꽃잎에 비춰 보면 낮에도 별이 보여요. 오늘 밤 함께 관측할래요?",[9,5,0,8],{path:['garden','tower']},[0,0,12]],
  [3,3,"빵이 있는 여관","내일 나그네가 열 명이나 와요. 갓 구운 빵을 전해 잊지 못할 아침을 만들어 봐요.",[18,7,6],{path:['mill','inn']},[0,0,0,8]],
  [3,4,"섬을 건너는 시장","구름 바다 너머에서 직물 주문이 왔어. 시장에서 항구로 가는 길을 열자.",[0,14,14,6],{path:['market','port']},[12,8]],
  [3,8,"나의 스승님","북적이는 거리가 좋아요. 큰 일터가 세 곳이나 있으면 저도 제자가 될 수 있을까요?",[12,10,10],{up:3},[0,0,5,6]],
  [4,6,"별 교실","별을 세는 아이들에게 하늘이 얼마나 넓은지 알려 주고 싶어요. 탑의 별 지도를 학교에 전해요.",[15,0,16,13],{path:['tower','school']},[0,16,6]],
  [4,5,"꽃관 행렬","목장에서 하얀 양들을 데려갈게요. 다 같이 꽃을 엮어 성당을 꾸며요.",[22,0,12,8],{path:['sheep','garden','shrine']},[0,19]],
  [4,7,"처음 떠나는 먼 여행","어린 손님이 배를 기다려. 여관에서 도시락을 받으면 하늘 여행을 떠나보내자.",[17,18,11],{path:['inn','port']},[0,0,0,12]],
  [4,8,"구름까지 닿는 지붕","가장 높은 창문에서 깃발을 흔들 거예요! 어느 곳이든 일터를 크게 지어 주세요.",[12,15,0,11],{max:1},[0,0,19]],
  [4,0,"손에서 손으로","다음 사람에게 전할 물건으로 가방이 꽉 찼어. 연계를 세 번 이어 볼래?",[16,14,18,7],{combo:3},[10,10,10]],
  [4,1,"씨앗 천 알","첫 밀밭 기억해? 그 한 줌의 밀을 구름 너머 마을에도 나눠 주자.",[35,0,10],{place:'farm',lv:2},[0,10,0,9]],
  [4,9,"돌아오는 길의 등불","멀리서도 이 섬인 줄 알 수 있게 길가에 별꽃을 심고 싶어요.",[0,23,15,18],{count:11},[20,0,12]],
  [5,2,"열두 굴뚝","이제 빈 땅도 얼마 안 남았구나. 온 섬에 일하는 소리가 울릴 날을 기다리고 있어.",[20,20,15],{count:12},[0,0,0,20]],
  [5,4,"하늘을 나는 잔치","왕국의 진수성찬을 배에 싣자. 구름 위에서 다 함께 건배야!",[32,20,30,16],{path:['farm','mill','market','port']},[0,0,0,24]],
  [5,0,"내일 또 봐","첫 배달 날보다 편지가 훨씬 많아졌네. 아주 긴 순회를 해 보자.",[25,25,25,25],{combo:4},[25,25,25,25]]
];
// 投函後に島から届く短い便り。手帳からも読み返せる。
const replies=[
 "종이 울렸어! 다음에는 「건설·증축」에서 일터를 지어 봐.",
 "새 오솔길에 벌써 작은 발자국이 찍혔어.",
 "밀 수프 냄비가 텅 비었어. 다음에는 큰 냄비를 사야겠어.",
 "창을 열었더니 빵 냄새에 이끌린 사람들이 줄을 섰어요.",
 "저 노점 지붕, 멀리서도 보이지?",
 "「솜털」이라고 이름 붙였어요. 벌써 비탈길을 뛰어다녀요!",
 "위층 창에서 손을 흔들었더니 아래에서 모두 마주 흔들어 줬어.",
 "밤의 정원이 별하늘 같아요. 발밑에 하늘이 하나 더 있어요.",
 "이 바늘은 북쪽이 아니라 언제나 이 섬을 가리켜.",
 "가방은 텅 비었는데 가슴은 벅차. 좋은 날이야.",
 "새로 찾은 별에 그 꽃과 같은 이름을 붙였어요.",
 "숙박부에 「다음엔 가족과 올게요」라고 적혔어요. 빵 부스러기도 묻었고요.",
 "천을 펼치자 건너편 섬의 바다 냄새가 났어.",
 "스승님이 저만 쓰는 작은 연장 상자를 만들어 주셨어요!",
 "아이들의 첫 별 지도에 이 섬도 그려져 있었어요.",
 "솜털이 맨 앞에서 걸었어요. 꽃관을 반쯤 먹긴 했지만요.",
 "구름을 벗어날 때까지 그 아이는 갑판에서 손을 흔들었어.",
 "보였어요? 꼭대기 깃발은 제가 물들였어요.",
 "편지 모서리가 조금 닳았네. 여러 사람의 손을 거쳤구나.",
 "첫 씨앗 한 알로 바다 너머까지 밭이 늘어날 줄이야.",
 "안개 낀 날에도 별꽃을 따라 곧장 돌아올 수 있어요.",
 "열두 일터 소리가 여기까지 들려. 살기 좋은 마을이 됐구나.",
 "구름 위에서 먹으니 평소 빵이 조금 더 가벼운 것 같아.",
 "내일도 종의 광장에서 만나. 빈 가방도 같이."
];
function fresh(){
  return {version:1, day:1, rank:1, stock:[0,0,0,0], lots:{farm:[4,1],wood:[5,1]},
    done:[], dates:{}, met:[], last:[], perks:[], history:[], active:0, ended:false};
}
const lv=(s,k)=>s.lots[k]?.[1]||0;
const count=s=>Object.keys(s.lots).length;
const population=s=> 6+ (count(s)-2)*5+Object.values(s.lots).reduce((n,l)=>n+(l[1]-1)*4,0)+s.done.length*3+[0,0,9,27,55,116][s.rank];
const can=(s,c)=>c.every((n,i)=>n<=s.stock[i]);
const adjust=(s,c,t=1)=>c.forEach((v,i)=>s.stock[i]+=t*v);
const available=(s,k)=>work[k][1]<=s.rank;
function price(s,k) {
  const n=lv(s,k), tier=work[k][1];
  return !n ? work[k][2] : n===1 ? [7+3*tier,7+3*tier,4+2*tier,tier===1?0:tier*2] : [17+4*tier,18+4*tier,14+4*tier,8+2*tier];
}
function build(s,k,plot){
  const n=lv(s,k), cost=price(s,k);
  if(!available(s,k)||n>=Math.min(s.rank,3)||!can(s,cost))return false;
  if(n)plot=s.lots[k][0];
  else if(!Number.isInteger(plot)||plot<0||plot>11||Object.values(s.lots).some(v=>v[0]===plot))return false;
  adjust(s,cost,-1);
  s.lots[k]=[plot,n+1];
  return true;
}
const wind=s=>s.breeze||morning(s);
function morning(s) {
  if(s.day===1)return [];
  const deck=types.filter(k=>lv(s,k));
  let n=s.day*134775813>>>0;
  for(let i=deck.length-1;i>0;i--){
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    const j=n%(i+1);
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck.slice(0,1+(s.rank>=3?1:0)+(s.perks[2]===0?1:0));
}
function plan(s,route){
  const total=[0,0,0,0], gust=wind(s), festival=s.day%5===0;
  let combos=0;
  const stops=route.map((k,i)=>{
    const [, , ,base,from,extra]=work[k];
    const link=route.slice(0,i).reverse().find(t=>from.includes(t));
    if(link)combos++;
    const items=total.map((_,j)=>{
      const amt=(base[j]||0)+(link&&extra[j]||0);
      return amt ? amt+lv(s,k)-1+(gust.includes(k)?2:0)+Number(festival) : 0;
    });
    items.forEach((v,j)=>total[j]+=v);
    return {k,items,link,wind:gust.includes(k)};
  });
  const bonus=[0,0,0,0];
  if(route.length){
    if(s.perks.length)bonus[1-s.perks[0]]+=2;
    if(s.perks.length>1)bonus[3-s.perks[1]]+=2+s.perks[1];
    if(s.perks[2]===1&&festival)bonus.forEach((_,j)=>bonus[j]+=6);
    if(s.perks[3]===0)bonus.forEach((_,j)=>bonus[j]+=2);
    if(s.perks[3]===1)bonus[2]+=combos,bonus[3]+=combos;
  }
  bonus.forEach((v,j)=>total[j]+=v);
  return {total,stops,bonus,combos};
}
function open(s) {
  return letters.map((_,i)=>i).filter(i=>letters[i][0]<=s.rank&&!s.done.includes(i)&&(s.done.length||i===0));
}
function check(s,i,r=[]){
  const [, , , ,cost,q]=letters[i];
  let ok=true, desc='';
  if(q.path) {
    let j=0;
    r.forEach(k=>{if(k===q.path[j])j++});
    ok=j===q.path.length;
    desc=q.path.map(k=>work[k][0]).join(' → ')+" 순서로 순회";
  }else if(q.combo){
    ok=plan(s,r).combos>=q.combo;
    desc="한 번의 순회에서 연계 "+q.combo+"회";
  }else if(q.stops){
    ok=r.length>=q.stops;
    desc="두 곳을 고르고 종 울리기";
  }else if(q.count){
    ok=count(s)>=q.count;
    desc="일터를 "+q.count+"곳으로 늘리기 (현재 "+count(s)+"곳)";
  }else if(q.place){
    ok=lv(s,q.place)>=(q.lv||1);
    desc=work[q.place][0]+(q.lv?" · Lv."+q.lv+" 달성":" 건설");
  }else if(q.up||q.max){
    const n=Object.values(s.lots).filter(v=>v[1]>=(q.up?2:3)).length;
    ok=n>=(q.up||q.max);
    desc='Lv.'+(q.up?2:3)+" 이상 일터 "+(q.up||q.max)+"곳 (현재 "+n+"곳)";
  }
  ok=ok||s.met.includes(i);
  return {desc,ok,ready:ok&&can(s,cost)};
}
function trip(s,r){
  if(!r.length||s.day===1&&r.length!==2||r.length>s.rank+1||new Set(r).size!==r.length||r.some(k=>!lv(s,k)))return false;
  const p=plan(s,r);
  for(const i of open(s))if(!s.met.includes(i)&&check(s,i,r).ok)s.met.push(i);
  adjust(s,p.total);
  s.last=r.slice(); s.day++;
  s.breeze=morning(s);
  return p;
}
function deliver(s,i){
  if(!open(s).includes(i)||!check(s,i).ready)return false;
  adjust(s,letters[i][4],-1);
  adjust(s,letters[i][6]);
  s.done.push(i);
  (s.dates??={})[i]=s.day;
  s.active=open(s)[0]??-1;
  return true;
}
function levelReady(s) {
  if(s.rank===5)return false;
  const [a,b,c]=need[s.rank];
  return s.done.length>=a&&count(s)>=b&&can(s,c);
}
function ascend(s,option) {
  if(!levelReady(s)||![0,1].includes(option))return false;
  adjust(s,need[s.rank][2],-1);
  s.perks.push(option);
  s.history.push({lots:JSON.parse(JSON.stringify(s.lots)),day:s.day,pop:population(s),rank:s.rank,completed:s.done.length});
  s.rank++;
  // 昇格で風が増える日も、朝から吹いていた場所は変えない。
  if(s.breeze){const a=morning(s);s.breeze=[...new Set([...s.breeze,...a])].slice(0,a.length)}
  s.active=letters.findIndex(l=>l[0]===s.rank);
  s.ended=s.rank===5;
  return true;
}
return {goods,names,people,work,types,need,boons,letters,replies,fresh,lv,count,population,can,available,price,build,wind,plan,open,check,trip,deliver,levelReady,ascend};
})();
if(typeof module!=='undefined')module.exports=Realm;
