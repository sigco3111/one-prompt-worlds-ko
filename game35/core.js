// 盤面と運行記録。描画の時刻や端末の乱数に依存せず、同じ手なら同じ結果になる。
const Rail = (() => {
  'use strict';
  const W=9, H=5, N=W*H, colors=["불","물","잎","번개","달"];
  const chapters=["바람의 하늘섬","노을빛 언덕","초저녁 숲","얼음거울 산맥","천구 도시","아침노을 바다"];
  const upgrades=["별고래의 기적","출발할 때 별화로 배치","기적 충전에 필요한 광석 45 → 40개","출발할 때 별화로가 큰 별화로로","별화로 1개 추가 · 연쇄 +10 km","기적 충전에 필요한 광석 40 → 34개"];
  // 駅名、距離、石炭、星便、氷、駅で出会う人からの便り
  const legs=[
    ["바람을 기다리는 역",50,12,0,0,"구름 아래서 작은 고래가 얼굴을 내밀었다. 기적 소리에 답하고 있어!"],
    ["물레방아 마을",84,15,0,0,"이 아이의 무리는 밤 너머로 건너갔구나. 하늘을 달리는 기차라면 따라잡을 수 있을지도 몰라."],
    ["하얀 하늘성",111,16,0,0,"성 지붕보다 높은 곳에서 금빛 잎이 흩날린다. 다음은 풍차의 나라다."],
    ["열매 시장",98,16,1,0,"열매 가게 할머니가 배달된 편지를 보물처럼 끌어안았다."],
    ["풍차 언덕",122,17,2,0,"풍차 날개가 한꺼번에 이쪽을 향했다. 별고래가 다니는 길에만 부는 바람이 있나 보다."],
    ["노을의 문",149,18,2,0,"수평선이 새빨갛게 물든다. 숲의 우편배달부가 작은 달을 하나 건넸다."],
    ["인광의 숲",108,17,0,0,"버섯 갓 아래에 버섯 집이 있다. 잠든 불빛이 기적 소리에 하나씩 깨어난다."],
    ["형석의 샘",114,18,2,0,"「달 조각이 여기까지 날아왔어.」 샘 바닥에서 목소리가 들렸다."],
    ["밤이슬의 큰 나무",138,19,3,0,"나무 꼭대기에 첫눈이 내린다. 작은 고래가 재채기를 한 번 한다."],
    ["고드름 항구",139,18,0,7,"얼음 아래 별이 가득하다. 여기는 옛날에 밤하늘이었는지도 모르겠다."],
    ["여명의 빙하",159,19,1,10,"승객이 목도리를 떠 주었다. 고래 꼬리에 꼭 맞는다."],
    ["빛의 고개",182,20,2,12,"은하수에 다리가 놓였다. 건너편에 시계 장치로 움직이는 마을이 보인다."],
    ["별을 읽는 골목",207,19,0,0,"마을 사람은 누구나 망원경을 갖고 있다. 하지만 고래를 이렇게 가까이서 본 건 처음이란다."],
    ["달고리 극장",232,20,3,4,"아주 오래전 고래의 노래를 들었다. 창밖에서 작은 꼬리가 박자를 맞춘다."],
    ["천구의 시계탑",257,21,2,9,"커다란 시계의 긴 바늘이 하늘을 가리킨다. 곧 별고래들이 깨어날 시간이다."],
    ["운해 신호소",256,20,2,6,"구름 사이에 금빛 지느러미가! 저 아이도 본 모양이다."],
    ["새벽별 등대",288,21,3,10,"마지막 불을 밝혔다. 하늘 너머에서 그리운 목소리가 여럿 겹친다."],
    ["고래가 건너는 곳",325,22,4,12,"구름을 빠져나오자 하늘이 노래하기 시작했다."]
  ].map(([name,goal,moves,mail,ice,line],i)=>({name,goal,moves,mail,ice,line,world:Math.floor(i/3)}));
  // 車両ごとの発動条件と、三段階の改造で変わる値
  const cars={
    forge:["용광로차",0,[9,8,7],l=>"불: +"+(6+l*2)+' km'],
    tide:["수족관차",1,[13,11,9],()=>"물: 행동 +1"],
    rose:["장미 온실차",2,[10,9,8],l=>"잎: "+(4+l)+"개를 잎으로"],
    volt:["축전차",3,[10,9,8],l=>"번개: "+(l===2?"큰 ":'')+"별화로 생성"],
    star:["천문대차",4,[10,9,8],l=>"달: 큰 별화로"+(l===2?"행동 +1":" 생성")],
    cafe:["식당차",5,[26,23,20],()=>"모든 색: 행동 +1"],
    post:["우편차",6,[3,3,2],l=>"5개 이상 제거: +"+(l===1?12:9)+' km'],
    bell:["종탑차",7,[3,3,2],l=>"별화로: +"+(l===1?14:10)+' km'],
    moon:["꿈꾸는 침대차",4,[11,9,8],()=>"달: 기적 완충"],
    kite:["비행정차",8,[4,3,2],()=>"2~3개 제거: 행동 +1"]
  };
  const carKeys=Object.keys(cars);
  const carInfo=(id,l=0)=>({name:cars[id][0],color:cars[id][1],need:cars[id][2][l],text:cars[id][3](l)});
  const near=Array.from({length:N},(_,i)=>[i-W,i+W,i%W?i-1:-1,i%W<W-1?i+1:-1].filter(j=>j>=0&&j<N));
  const cap=s=>s.stage>=15?34:s.stage>=6?40:45;
  const slots=s=>s.stage>=9?4:s.stage>=5?3:s.stage>=2?2:1;
  const count=s=>s.stage>=6?5:4;
  const random=(s,n)=>{
    s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;
    return Math.floor(n*s.seed/4294967296);
  };
  function shuffle(s,a){
    for(let i=a.length-1;i>0;i--){
      const j=random(s,i+1);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const indices=()=>Array.from({length:N},(_,i)=>i);
  const open=(s,i)=>s.cells[i]>=0&&s.cells[i]<5&&!s.ice[i];
  function findSpot(s){
    const a=shuffle(s,indices().filter(i=>open(s,i)));
    return a.find(i=>i%W>0&&i%W<W-1&&i>=W&&i<N-W)??a[0];
  }
  const canMove=s=>s.cells.some((v,i)=>v>=5&&v<7||(open(s,i)&&near[i].some(j=>open(s,j)&&s.cells[j]===v)));
  function ensure(s){
    if(canMove(s))return false;
    const i=findSpot(s);
    if(i!=null)s.cells[i]=5;
    return true;
  }
  function start(s,retry=false){
    const a=legs[s.stage];
    s.mode='play';
    s.tries=retry?(s.tries||0)+1:0;
    s.km=0;s.left=a.moves+Math.min(12,s.tries*3);
    s.mail=0;s.horn=cap(s);s.charge={};s.used=0;
    for(const id of s.cars)s.charge[id]=0;
    s.cells=indices().map(()=>random(s,count(s)));
    s.ice=Array(N).fill(false);
    if(!s.stage&&!retry){
      // いちばん初めに星釜の置き場所を試せるようにする
      s.cells='131223013022003101310000231231201221312331300'.split('').map(Number);
    }
    const cols=shuffle(s,[1,2,3,4,5,6,7]);
    for(let k=0;k<a.mail;k++)s.cells[cols[k]+W*(k%2)]=7;
    if(a.world>=1)s.cells[findSpot(s)]=a.world>=3?6:5;
    if(a.world>=4)s.cells[findSpot(s)]=5;
    for(const i of shuffle(s,indices().filter(i=>open(s,i))).slice(0,a.ice))s.ice[i]=true;
    ensure(s);
    return s;
  }
  function create(seed=Date.now(),paint=0,name="폴라리스"){
    return start({stage:0,seed:seed>>>0,paint,name,cars:[],garage:{},marks:[],best:0,actions:0,total:0});
  }
  // 0〜4が鉱石、5・6が大小の星釜、7は星便。予告と確定で同じ判定を使う。
  function inspect(s,index,horn=false){
    if(index<0||index>=N||s.mode!=='play'||(!horn&&s.left<=0))return null;
    const type=s.cells[index], blast=type===5||type===6;
    if(type===7||s.ice[index]&&!horn||horn&&(type>=5||s.horn<cap(s)))return null;
    const hits=new Set([index]), thaw=new Set();
    if(horn){
      s.cells.forEach((v,i)=>{if(v===type)hits.add(i)});
    }else if(blast){
      for(const i of hits){
        const v=s.cells[i];
        if(v===5||v===6){
          const r=v-4;
          for(let y=Math.max(0,Math.floor(i/W)-r);y<=Math.min(H-1,Math.floor(i/W)+r);y++)
            for(let x=Math.max(0,i%W-r);x<=Math.min(W-1,i%W+r);x++)hits.add(y*W+x);
        }
      }
    }else{
      for(const i of hits)for(const j of near[i])if(!s.ice[j]&&s.cells[j]===type)hits.add(j);
      if(hits.size<2)return null;
    }
    const n=hits.size, make=horn||blast?0:n>=8?6:n>=5?5:0;
    let mail=0;
    const freq=Array(9).fill(0);
    for(const i of hits){
      const v=s.cells[i];
      if(v<5){freq[v]++;freq[5]++}
      if(v===5||v===6)freq[7]++;
      if(v===7)mail++;
      for(const j of near[i])if(s.ice[j]&&!hits.has(j))thaw.add(j);
    }
    freq[6]=make?1:0;
    freq[8]=!horn&&!blast&&n<=3?1:0;
    // 星便の下がすべて空いた場合もこの手で配達
    const delivered=[];
    for(let i=0;i<N;i++)if(s.cells[i]===7&&!hits.has(i)){
      let j=i+W;
      while(j<N&&hits.has(j)&&!(make&&j===index))j+=W;
      if(j>=N){mail++;delivered.push(i)}
    }
    // 落ち着く位置までを予告する。配達された鞄のマスにも落ちる。
    let landing=index;
    if(make)for(let k=index+W;k<N;k+=W)if(hits.has(k)||delivered.includes(k))landing+=W;
    const chain=s.stage>=12&&freq[7]>1?10:0;
    let km=n+mail*5+chain, extra=0;
    const active=[],charge={};
    for(const id of s.cars){
      const l=s.garage[id], info=carInfo(id,l);
      const q=s.charge[id]+freq[info.color];
      charge[id]=q%info.need;
      for(let k=0;k<Math.floor(q/info.need);k++){
        active.push(id);
        if(id==='forge')km+=6+l*2;
        if(id==='post')km+=l===1?12:9;
        if(id==='bell')km+=l===1?14:10;
        if(['cafe','tide','kite'].includes(id)||id==='star'&&l===2)extra++;
      }
    }
    return {index,type,horn,blast,make,landing,chain,hits:[...hits],thaw:[...thaw],freq,delivered,mail,km,extra,charge,active};
  }
  function move(s,index,horn=false){
    const r=inspect(s,index,horn);
    if(!r)return null;
    s.actions++;s.used++;
    s.left+=(horn?0:-1)+r.extra;
    s.horn=horn?0:Math.min(cap(s),s.horn+r.freq[5]);
    s.charge=r.charge;s.km+=r.km;s.mail+=r.mail;
    s.best=Math.max(s.best,r.km);s.total+=r.km;
    const {cells,ice}=s;
    for(const i of [...r.hits,...r.delivered]){cells[i]=-1;ice[i]=false}
    for(const i of r.thaw)ice[i]=false;
    if(r.make)cells[index]=r.make;
    // 落下前の行位置を演出側へ渡す
    r.from=Array(N);r.changed=[];
    for(let col=0;col<W;col++){
      let dest=N-W+col;
      for(let i=dest;i>=0;i-=W)if(cells[i]!==-1){
        cells[dest]=cells[i];ice[dest]=ice[i];r.from[dest]=i;
        dest-=W;
      }
      let src=-W+col;
      for(;dest>=0;dest-=W,src-=W){cells[dest]=random(s,count(s));ice[dest]=false;r.from[dest]=src}
    }
    for(const id of r.active){
      const l=s.garage[id];
      if(id==='moon')s.horn=cap(s);
      if(id==='star'||id==='volt'){
        const i=findSpot(s);
        if(i!==undefined){cells[i]=(id==='star'||l===2)?6:5;r.changed.push(i)}
      }
      if(id==='rose'){
        const center=findSpot(s);
        if(center===undefined)continue;
        const dist=i=>Math.abs(i%W-center%W)+Math.abs(Math.floor(i/W)-Math.floor(center/W));
        for(const i of indices().filter(i=>open(s,i)&&cells[i]!==2).sort((a,b)=>dist(a)-dist(b)).slice(0,4+l)){
          cells[i]=2;r.changed.push(i);
        }
      }
    }
    r.rescue=ensure(s);
    const a=legs[s.stage];
    if(s.km>=a.goal&&s.mail>=a.mail){
      s.marks.push({left:s.left,tries:s.tries,km:s.km});
      if(s.stage===legs.length-1)s.mode='end';
      else{s.mode='station';s.offers=offer(s);s.picked=null}
    }else if(s.left<=0&&s.horn<cap(s))s.mode='fail';
    return r;
  }
  function offer(s){
    if(s.stage===0)return ['volt','forge','rose'];
    const ok=carKeys.filter(id=>!(s.stage<5&&cars[id][1]===4)&&(s.garage[id]??-1)<2);
    const fresh=shuffle(s,ok.filter(id=>!(id in s.garage)));
    const held=shuffle(s,ok.filter(id=>s.cars.includes(id)));
    return [...new Set([fresh[0],held[0],...shuffle(s,ok)].filter(Boolean))].slice(0,3);
  }
  function take(s,id,swap){
    if(s.mode!=='station'||s.picked||!s.offers.includes(id))return false;
    if(id in s.garage)s.garage[id]++;
    else{
      const max=slots({stage:s.stage+1});
      if(s.cars.length<max)s.cars.push(id);
      else if(s.cars.includes(swap))s.cars[s.cars.indexOf(swap)]=id;
      s.garage[id]=0;
    }
    s.picked=id;
    return true;
  }
  function depart(s){
    if(s.mode!=='station'||!s.picked)return false;
    s.stage++;start(s);return true;
  }
  return {W,H,N,legs,colors,carKeys,carInfo,chapters,upgrades,slots,cap,create,start,inspect,move,take,depart};
})();
if(typeof module!=='undefined')module.exports=Rail;
