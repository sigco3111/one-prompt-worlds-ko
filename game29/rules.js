// 城下の開発・街道・勢力の推移。描画と時間経過から独立した規則。
(function(global){
'use strict';
const lords = {
  oda:["오다 가문","오다 노부나가",'#efb736'], tokugawa:["도쿠가와 가문","도쿠가와 이에야스",'#40cdb3'],
  mori:["모리 가문","모리 데루모토",'#ca4351'], hojo:["호조 가문","호조 우지나오",'#7a58c6'],
  uesugi:["우에스기 가문","우에스기 가게카쓰",'#477ad7'], date:["다테 가문","다테 데루무네",'#246f83'],
  shimazu:["시마즈 가문","시마즈 요시히사",'#ac3759'], otomo:["오토모 가문","오토모 소린",'#62913f'],
  choso:["초소카베 가문","초소카베 모토치카",'#c36432'],
  ryukyu:["류큐 왕국","쇼에이왕",'#ed6d4c'], korea:["조선","선조",'#437dc6'],
  ming:["명","만력제",'#b93343'], mongol:["몽골","투멘 칸",'#7c59bc'],
  ayutthaya:["아유타야 왕조","마하 탐마라차",'#b86632']
};
// 各城・都市の座標、初期守備（千人）、得意な産業、土地の風景
const japan = [
  ["아즈치",136.14,35.15,'oda',0,'market',"비와호가 내려다보이는 노부나가의 성. 자유 시장의 활기가 각지의 상인을 불러 모은다."],
  ["히메지",134.69,34.84,'oda',0,'camp',"서쪽 지방으로 가는 발판. 히데요시는 이곳에서 빗추로 향했다."],
  ["고후",138.56,35.69,'oda',0,'farm',"산으로 둘러싸인 가이 분지. 다케다 가문의 옛 영지가 새 버팀목이 된다."],
  ["하마마쓰",137.73,34.72,'tokugawa',0,'camp',"미카와·도토미·스루가를 다스리는 동맹. 동쪽으로 가는 가도를 지킨다."],
  ["빗추 다카마쓰",133.82,34.7,'mori',9,'farm',"물로 둘러싸인 경계의 성. 히데요시에게 지원군이 도착하면 서쪽으로 가는 길이 열린다."],
  ["고리야마",132.7,34.67,'mori',23,'camp',"아키의 요시다. 여러 겹의 성곽으로 둘러싸인 모리 가문의 본거지."],
  ["고노미네",131.46,34.18,'mori',17,'market',"야마구치 마을을 내려다보는 산성. 해협 너머에는 규슈가 있다."],
  ["오코",133.65,33.61,'choso',15,'farm',"도사의 곡창 지대에 선 성. 시코쿠에서 분고 수도를 건너는 길이 있다."],
  ["후나이",131.61,33.24,'otomo',26,'market',"외국의 바람이 불어오는 분고. 외국 물건과 사람이 모인다."],
  ["우치성",130.55,31.61,'shimazu',42,'camp',"사쿠라지마가 보이는 사쓰마의 본거지. 규슈 남쪽에서 시마즈의 정예군이 기다린다."],
  ["우오즈",137.4,36.8,'uesugi',12,'market',"엣추의 전선. 바닷가의 길은 우에스기의 본거지로 이어진다."],
  ["가스가야마",138.2,37.15,'uesugi',29,'farm',"에치고의 견고한 성. 눈 녹은 물이 산기슭의 논을 적신다."],
  ["오다와라",139.16,35.25,'hojo',32,'market',"서쪽에서 간토로 통하는 요충지. 바닷가에 부유한 성하 마을이 펼쳐져 있다."],
  ["가와고에",139.49,35.93,'hojo',21,'farm',"무사시 평야를 장악하는 요충지. 가도가 북쪽 산지까지 뻗어 있다."],
  ["요네자와",140.12,37.91,'date',38,'camp',"오우의 여러 가문이 앞날을 주시하는 다테의 성."]
];
const jpRoads='0-1 0-2 0-3 0-10 1-4 1-7 2-12 2-10 3-12 4-5 4-7 5-6 6-8 7-8 8-9 10-11 11-14 12-13 13-14';
const asia = [
  ["일본",135.7,35.2,'oda',0,'market',"아즈치에 각지의 재화가 모인다. 옛 성과 마을은 지금도 나라를 떠받친다."],
  ["슈리",127.72,26.22,'ryukyu',18,'market',"남쪽 섬들을 잇는 중계지. 무역선은 남쪽 바다와 대륙을 오간다."],
  ["한성",126.98,37.56,'korea',65,'camp',"한강에 맞닿은 왕도. 북쪽으로 떠나는 상단의 출발지이기도 하다."],
  ["부산",129.06,35.15,'korea',32,'market',"쓰시마 해협 건너편. 바닷길과 육로가 이곳에서 만난다."],
  ["평양",125.75,39.04,'korea',70,'farm',"대동강가의 옛 도읍. 강을 거슬러 올라가면 북쪽 땅이 가깝다."],
  ["랴오양",123.17,41.27,'ming',83,'camp',"랴오둥을 지키는 성곽. 가도는 서쪽 산하이관으로 이어진다."],
  ["차하르",119.2,44.6,'mongol',92,'camp',"바람에 풀이 눕고, 이동하는 천막과 말 떼가 지평선을 가로지른다."],
  ["대사막",107.6,46.6,'mongol',108,'camp',"초원 곳곳에 샘이 반짝인다. 준마를 거느린 상단이 동서로 오간다."],
  ["다퉁",113.3,40.08,'ming',124,'camp',"장성 안쪽에 늘어선 군사 거점. 초원과 중원을 잇는 북쪽 관문이다."],
  ["베이징",116.39,39.92,'ming',238,'camp',"자금성의 기와지붕이 겹겹이 이어진 명의 수도. 주변 도시에서 지원군이 달려온다."],
  ["지난",117,36.66,'ming',132,'farm',"산둥의 샘물 도시. 남북의 가도가 이곳에서 만난다."],
  ["난징",118.8,32.06,'ming',178,'market',"창장에 둘러싸인 명의 부수도. 강남의 재화와 사람이 이곳에 모인다."],
  ["닝보",121.55,29.87,'ming',76,'market',"동중국해를 바라보는 항구. 바다 상인들이 물때를 기다린다."],
  ["푸저우",119.3,26.08,'ming',79,'market',"민강 하구. 류큐에서 오는 배를 맞는 관문이다."],
  ["광저우",113.27,23.13,'ming',95,'market',"짐을 가득 실은 배가 주장강 수면을 메운다."],
  ["충저우",110.34,20.03,'ming',55,'farm',"남쪽 바다에 떠 있는 하이난섬. 따뜻한 비가 논밭을 적신다."],
  ["아유타야",100.57,14.36,'ayutthaya',81,'market',"운하로 이어진 왕도. 남쪽 바다에서 온 향목이 물가 시장에 펼쳐져 있다."],
  ["난닝",108.32,22.82,'ming',88,'farm',"물길과 산길을 잇는 마을. 서남쪽 산지로 길이 나 있다."],
  ["쿤밍",102.71,25.04,'ming',101,'farm',"윈난의 고원. 말과 차를 실은 상단이 호숫가를 지난다."],
  ["청두",104.07,30.65,'ming',125,'farm',"산에 둘러싸인 비옥한 들. 수로가 도읍 구석구석으로 뻗어 있다."],
  ["우창",114.31,30.56,'ming',142,'market',"창장 중류의 요충지. 배를 이어 강남과 촉을 잇는다."],
  ["시안",108.94,34.27,'ming',148,'camp',"관중의 옛 도읍. 성벽 바깥에는 서역에서 온 짐이 도착한다."],
  ["카이펑",114.35,34.8,'ming',151,'farm',"황허와 중원의 밀밭. 이곳을 장악하면 남북의 두 수도가 보인다."],
  ["나콘",99.96,8.43,'ayutthaya',58,'market',"나콘시탐마랏. 남쪽 바다를 건너는 배가 정박하는 무역항."]
];
const asiaRoads='0-1 0-3 0-12 1-13 1-15 1-16 2-3 2-4 2-10 4-5 5-6 5-9 6-7 6-8 7-8 8-9 8-21 9-10 9-22 10-11 10-22 11-12 11-20 11-22 12-13 13-14 13-20 14-15 14-17 14-20 15-16 15-17 15-23 16-17 16-23 17-18 18-19 19-20 19-21 20-22 21-22';
const voyages = [[],['0-1','0-3','0-12','1-13','1-15','1-16','2-10','14-15','15-16','15-17','15-23','16-23']];
voyages[0]=['1-7','4-7','6-8','7-8'];
const wares = {
  1:["산호",180,0,0,2500], 2:["백자",160,70,0,5200], 3:["무명",105,60,0,3400],
  4:["인삼",70,130,0,5400], 6:["준마",65,0,2400,7500], 7:["양털",105,0,1800,8000],
  16:["소목",205,100,0,6800], 23:["후추",245,0,0,4500]
};
const works = {market:"시장",farm:"농지",camp:"병영"};
const special = [9,11], goal=20;
function world(ch){
  const cell=ch===1?4:12;
  const road=(ch===1?jpRoads:asiaRoads).split(' ').map(k=>[...k.split('-').map(Number),voyages[ch-1].includes(k)]);
  const cities=(ch===1?japan:asia).map(([name,lon,lat,clan,def,good,desc],id)=>{
    const x=Math.round(lon*80/cell)*cell, y=Math.round(-lat*100/cell)*cell;
    return {id,name,x,y,clan,def:def*1000,good,desc,
      near:road.filter(r=>r[0]===id||r[1]===id).map(r=>r[0]===id?r[1]:r[0])};
  });
  return {cities,road,cell};
}
const maps=[null,world(1),world(2)];
const holdings=ch=>maps[ch].cities.map(c=>({status:c.clan==='oda'?'home':c.clan==='tokugawa'?'friend':'free',build:[],wear:0}));
function start(){
  return {ch:1,month:0,ap:2,g:245,f:240,n:21000,pos:0,land:holdings(1),built:0,levies:0,wins:0,policies:[],jp:null,end:false};
}
const home=(s,i)=>['home','friend','ally'].includes(s.land[i].status);
const count=s=>s.land.filter((_,i)=>home(s,i)).length;
const city=(s,i)=>maps[s.ch].cities[i];
const slots=(s,i)=>i===0&&s.ch===2?6:3;
const cities=s=>maps[s.ch].cities;
const date=s=>[1582+Math.floor((s.month+4)/12),(s.month+4)%12+1];
const done=s=>s.ch===1?count(s)===s.land.length:count(s)>=goal&&special.every(i=>home(s,i));
function build(s,i,k) {
  let good=city(s,i).good===k;
  const a=s.ch===1;
  const cost=a?{market:85,farm:65,camp:100}:{market:540,farm:390,camp:790};
  const gain=a?{market:36,farm:48,camp:1200}:{market:135,farm:180,camp:2400};
  return {k,g:cost[k],good,amount:Math.round(gain[k]*(good?1.5:1))};
}
function yieldAt(s,i){
  const l=s.land[i], a=s.ch===1, t=l.status;
  let g=0,f=0,n=0,b=0;
  if(t==='home'||t==='friend'){
    if(i===0&&!a) ({g,f,n}=s.jp.income);
    else {g=a?16:52; f=a?18:68;}
    for(const k of l.build){
      const v=build(s,i,k).amount;
      if(k==='market')g+=v;
      if(k==='farm')f+=v;
      if(k==='camp')n+=v;
    }
  }
  if(t==='trade'||t==='ally'){
    const w=wares[i];
    g=w[1]; f=w[2]; n=w[3]; b=t==='ally'?w[4]:0;
    if(s.policies.includes('convoy')) g=Math.round(g*1.5);
  }
  return {g,f,n,b};
}
function income(s){
  const total={g:0,f:0,n:s.ch===1?4000:5000,b:0};
  s.land.forEach((_,i)=>{const value=yieldAt(s,i); for(const k in total)total[k]+=value[k];});
  if(s.policies.includes('harvest'))total.f+=350;
  if(s.policies.includes('guard'))total.b+=20000;
  return total;
}
// 街道の最短経路。領内の再配置をまとめ、最後の一辺だけを戦場にする。
function path(s,to){
  const q=[[s.pos]], seen=new Set([s.pos]);
  for(let j=0;j<q.length;j++){
    const p=q[j],i=p[p.length-1];
    if(i===to)return p;
    for(const v of city(s,i).near){
      if(seen.has(v)||(!home(s,v)&&v!==to))continue;
      seen.add(v);q.push([...p,v]);
    }
  }
  return null;
}
const sea=(s,a,b)=>maps[s.ch].road.some(([i,j,ship])=>ship&&((i===a&&j===b)||(i===b&&j===a)));
// 明は接する街道のうち最も守備の薄い場所へ、三か月ごとに予備兵を移す。
// 転戦先を読んで別の道から回ることも、戦力で押し切ることもできる。
function respond(s){
  if(s.ch!==2||count(s)<4||s.month<s.until)return;
  const front=cities(s).filter(c=>c.clan==='ming'&&!home(s,c.id)&&c.near.some(j=>home(s,j)));
  front.sort((a,b)=>a.def-b.def);
  const dest=front.find(c=>c.id!==s.reserve)||front[0];
  if(!dest)return;
  s.reserve=dest.id;s.until=s.month+3;
}
function recruit(s,mass=false){
  const a=s.ch===1;
  const n=income(s).n;
  // 大軍の維持を募兵時にまとめて精算
  const g=a?65:365+Math.floor(s.n/10000)*36,f=a?25:230+Math.floor(s.n/10000)*22;
  if(mass&&!a)return {g:Math.ceil(g*2.6),f:Math.ceil(f*2.35),n:n*2};
  return {g,f,n};
}
function battle(s,i){
  const c=city(s,i),a=s.ch===1, p=path(s,i);
  const links=c.clan==='ming'?c.near.filter(j=>city(s,j).clan==='ming'&&!home(s,j)).length:0;
  const reserve=!a&&s.reserve===i?32000:0;
  const help=links*(special.includes(i)?23500:10500)+reserve;
  const def=Math.max(1000,c.def+help-s.land[i].wear);
  const support=income(s).b, power=s.n+support;
  const win=power>=def;
  const ship=p&&p.length>1&&sea(s,p[p.length-2],i);
  const r=Math.min(1,def/power);
  const loss=Math.min(s.n-1000,Math.ceil((win?def*(a?.06+.16*r:.085+.24*r):s.n*.18)*(s.policies.includes('aid')?.70:1)/100)*100);
  const wear=win?0:Math.floor(power*.45/100)*100;
  const f=(a?65:450)+(ship?(a?25:240):0)+Math.max(0,(p||[]).length-2)*(a?10:70)+Math.floor(s.n/10000)*(a?4:55);
  return {p,def,help,reserve,power,support,win,loss,wear,f,ship};
}
function deal(s,i){
  const c=city(s,i), w=wares[i];
  if(s.ch===1||!w)return null;
  return {name:w[0],g:w[1],f:w[2],n:w[3],b:w[4],fee:Math.round(340+c.def/200),pact:Math.round(450+c.def/125)};
}
const councils=[
  [4,"바다를 건너는 바람","첫 사절이 아즈치에 도착했다. 이제 막 바다를 건넌 나라를 어떻게 뒷받침할까?",
    ['convoy',"상선 보호","교역으로 얻는 금 수입이 항상 1.5배"],['harvest',"수로 개척","매달 군량 +350"]],
  [10,"원정 준비","가도는 길고 고향의 산은 멀다. 다음 배에 누구를 태울까?",
    ['aid',"의사 초빙","이후 전투에서 병력 손실 30% 감소"],['guard',"정예군 모집","모든 전투에 지원군 20,000명"]],
  [16,"두 수도로 가는 길","명의 대로를 달리는 사절이 아즈치에 마지막 결재를 청했다.",
    ['levy',"각지의 군대 소집","즉시 병력 +45,000명"],['treasury',"국고 개방","즉시 금·군량 각각 +5,000"]]
];
function council(s){const q=councils[s.policies.length];return s.ch===2&&q&&count(s)>=q[0]?q:null;}
function next(s){
  if(s.end||done(s)||council(s))return false;
  const z=income(s);s.month++;s.ap=2;s.g+=z.g;s.f+=z.f;respond(s);return true;
}
function order(s,type,i,k){
  if(s.end||done(s))return false;
  const q=council(s);
  if(q){
    if(type!=='policy'||!q.slice(3).some(x=>x[0]===k))return false;
    s.policies.push(k);
    if(k==='levy')s.n+=45000;
    if(k==='treasury'){s.g+=5000;s.f+=5000;}
    return true;
  }
  const l=s.land[i]; if(!l)return false;
  if(type==='move'&&home(s,i)&&path(s,i)){s.pos=i;return true;}
  if(!s.ap)return false;
  function pay(g,f=0){
    if(g>s.g||f>s.f)return false;
    s.ap--;s.g-=g;s.f-=f;return true;
  }
  if(type==='recruit'){
    const t=recruit(s,k==='mass');if(!pay(t.g,t.f))return false;
    s.n+=t.n;s.levies++;return true;
  }
  if(home(s,i)){
    if(type==='build'&&l.status==='home'&&l.build.length<slots(s,i)&&Object.hasOwn(works,k)&&pay(build(s,i,k).g)){
      l.build.push(k);s.built++;return true;
    }
  } else if(path(s,i)){
    const d=deal(s,i);
    if(type==='trade'&&d&&l.status==='free'&&pay(d.fee)){
      l.status='trade';return true;
    }
    if(type==='ally'&&d&&l.status==='trade'&&pay(d.pact)){
      l.status='ally';return true;
    }
    if(type==='attack'){
      const b=battle(s,i);if(!pay(0,b.f))return false;
      s.n-=b.loss;
      if(b.win){l.status='home';s.pos=i;s.wins++;}
      else l.wear+=b.wear;
      return true;
    }
  }
  return false;
}
function cross(s){
  if(s.ch!==1||!done(s))return false;
  s.jp={income:income(s),land:s.land,month:s.month,built:s.built,pos:s.pos,n:s.n};
  s.ch=2;s.land=holdings(2);s.pos=0;s.g+=800;s.f+=900;s.n+=25000;s.ap=2;
  return true;
}
global.Realm={start,home,count,city,cities,maps,slots,date,done,build,yieldAt,income,path,sea,recruit,battle,deal,council,order,cross,next,works,lords,goal,special};
})(globalThis);
