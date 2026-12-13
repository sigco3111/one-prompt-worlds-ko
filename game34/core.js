// 表示から独立した、駅と走行の共通ルール。編成配列は画面の左から右へ並ぶ。
const LT = (() => {
  const data = {
    engine:["새벽의 기관차",'#ffdf84',1.45,14,"새벽의 불로 적 하나를 공격. 여정 중 성장"],
    bolt:["빛화살차",'#ffce69',0.95,17,"빛의 화살로 적 하나를 빠르게 공격"],
    frost:["얼음결정차",'#8eefff',2.45,15,"최대 3마리를 얼리고 우두머리 외에는 0.7초 늦춤"],
    arc:["번개구름차",'#ceacff',2.25,17,"번개가 최대 4마리에게 번짐"],
    flare:["불새차",'#ff9473',3.2,35,"불꽃 날개로 최대 3마리를 태움"],
    sun:["햇빛거울차",'#fff193',3.8,99,"장갑을 뚫는 단일 광선"],
    dynamo:["마법 화로",'#64ffdf',4.8,100,"양옆의 작동 차량을 한 번 더 작동"],
    lens:["별눈차",'#f7a2ed',0,70,"오른쪽 작동 차량 또는 마법 화로의 출력 +70%"],
    bell:["공명종",'#f5b7fe',0,55,"오른쪽 차량이 작동할 때 왼쪽 작동 차량을 출력 55%로 작동"],
    repair:["공방차",'#98f5ac',7,4,"손상된 차체 수리"],
    ward:["결계차",'#75cfff',7,5,"방벽 설치(최대 80)"],
    mint:["금고차",'#ffce73',15,1,"금화 주조. 남은 분량은 다음 역으로 이월"],
    coach:["등불 객차",'#ffb477',0,30,"양옆 작동 차량 또는 마법 화로의 출력 +30%"]
  };
  const types = {};
  for(const [k,[name,color,cd,pow,desc]] of Object.entries(data)){
    types[k]={k,name,color,cd,pow,desc,active:cd>0&&k!=='dynamo',attack:['engine','bolt','frost','arc','flare','sun'].includes(k)};
  }
  const stages = [
    ["등대 호수","해 질 녘의 호숫가","밤의 무리","대륙에 남은 마지막 아침을 동쪽 등대까지. 이 열차가 마지막 편입니다."],
    ["풍차 마을","바람 부는 언덕","날쌘 밤날개","맨 뒤 창가에서 아이들이 하늘빛을 그리고 있어요. 아침은 어떤 색일까요?"],
    ["구름 부두","하늘섬 항로","장갑을 두른 갑각종","구름 위에도 아침을 기다리는 역이 있었어요. 햇빛거울차 설계도가 도착했습니다."],
    ["단풍 관문","비단빛 협곡","협곡의 주인","선로에 큰 그림자가 보여요. 차장인 저도 기적 정도는 울릴 수 있답니다."],
    ["유리 시장","모래의 왕릉","모래폭풍과 대군","모래에 묻힌 역에서 신기한 종을 찾았어요. 옆에서 나는 소리에 답하는 종이에요."],
    ["남빛 항구","수상 회랑","단단한 갑각종 무리","바퀴에 튄 물방울이 금빛으로 빛나요. 불씨가 자라고 있나 봐요."],
    ["달노래 숲","마녀의 수해","숲의 주인","역을 지날 때마다 작은 등불이 모여 이제 두 손에도 다 담을 수 없어요."],
    ["백야 고개","오로라 고개","눈보라와 밤날개 대군","차 안에서 누군가 노래를 부르기 시작했어요. 한 칸, 또 한 칸 목소리가 더해집니다."],
    ["별 전망대","은하 철교","유성우와 정예 무리","지도는 여기까지예요. 낡은 선로 너머 저 빛이 보이시나요?"],
    ["밤의 끝","일식의 문","검은 폭풍과 영원한 밤의 왕","다음은 종점, 여명의 등대입니다. 모두의 등불을 보일러에 넣어요. 기관사님, 부탁해요."],
    ["여명의 등대"]
  ];
  const num=(n)=>Math.round(n*10)/10;
  function random(seed){
    let x=seed>>>0;
    return ()=>{ x=(Math.imul(x,1664525)+1013904223)>>>0; return x/4294967296; };
  }
  function deal(s){
    const r=random(s.seed+s.stage*4639+(s.deals++)*3011);
    const pick=arr=>arr[Math.floor(r()*arr.length)];
    const atk=['bolt','frost','arc','flare'], util=['ward','repair','dynamo','lens','coach','mint'];
    if(s.stage>=2) atk.push('sun');
    if(s.stage>=4) util.push('bell');
    let options=[];
    if(!s.stage && s.deals===1) options=[['arc','dynamo'],['lens','ward'],['repair','flare']];
    else {
      const a=s.deals===1&&s.stage===2?'sun':pick(atk);
      const b=s.deals===1&&s.stage===4?'bell':pick(util);
      const c=pick(atk.filter(x=>x!==a));
      options=[[a,b],[pick(util.filter(x=>x!==b)),c]];
      const d=pick(['ward','repair','dynamo','lens','coach',...(s.stage>=4?['bell']:[])].filter(x=>x!==b));
      options.push(r()<0.27 ? [c,pick(atk.filter(x=>x!==c))] : [d,pick(['ward','repair','dynamo','mint','bolt'].filter(x=>x!==d))]);
      if(s.stage===0) options[2]=['bolt','dynamo'];
      options=options.map(x=>r()<0.5?x.reverse():x);
    }
    s.shop=options.map((cars,i)=>{
      const n=cars.filter(t=>types[t].attack||t==='dynamo').length;
      const rare=cars.includes('sun')||cars.includes('bell');
      return {cars,lv:1,cost:5+n+(rare?1:0),heat:4+n,id:i};
    });
  }
  function start(seed){
    const s={stage:0,seed,deals:0,hp:130,max:130,gold:12,heat:0,pairs:[{cars:['coach','bolt'],lv:1}],kills:0,links:0,history:[],rescues:0};
    deal(s);return s;
  }
  function lineup(s){
    const list=s.pairs.flatMap(({cars,lv})=>cars.map(k=>({...types[k],lv})));
    list.push({...types.engine,lv:1+Math.floor(s.stage/4)});
    list.forEach((a,i)=>{
      a.i=i; a.mul=1; a.links=[];
      a.power=a.pow*(1+(a.lv-1)*(a.cd?0.55:0.35));
    });
    for(const a of list){
      const i=a.i;
      const connect=(j,label)=>{a.links.push({i,j,label});};
      for(let j of [i-1,i+1]){
        const b=list[j];
        if(!b) continue;
        if((a.k==='lens'&&j>i||a.k==='coach')&&b.cd){
          b.mul+=a.power/100;
          connect(j,"출력+"+num(a.power)+'%');
        }
        if(a.k==='dynamo'&&b.active) connect(j,"추가 작동");
      }
      if(a.k==='bell'&&list[i-1]?.active&&list[i+1]?.cd){
        connect(i-1,"따라 연주 "+num(a.power)+'%');
      }
    }
    return list;
  }
  function detail(a){
    if(a.cd===0) return a.desc.replace(String(a.pow)+'%',num(a.power)+'%');
    const unit=a.attack?"위력":a.k==='ward'?"방벽+":a.k==='repair'?"수리+":a.k==='mint'?"금화+":"출력";
    const power=a.power*(a.mul||1);
    return a.desc+". "+a.cd+"초마다 "+unit+(a.attack?Math.round(power):num(power))+(a.k==='dynamo'?'%':'');
  }
  function plan(s,op){
    const {kind,index,pos,flip}=op;
    const pairs=s.pairs.slice();
    let cost=0,heat=0,hp=s.hp,err='';
    if(kind==='buy'||kind==='move'){
      const p=kind==='buy'?s.shop[index]:pairs.splice(index,1)[0];
      if(!p||pos<0||pos>pairs.length||!Number.isInteger(pos))return {err:"위치를 고르세요"};
      if(kind==='buy'){cost=p.cost;heat=p.heat;}
      else{heat=1;if(index===pos&&!flip)err="뒤집거나 위치를 바꾸세요";}
      pairs.splice(pos,0,{cars:flip?p.cars.slice().reverse():p.cars,lv:p.lv});
    }else if(kind==='up'){
      const p=pairs[index];
      if(p.lv>=3)err="개조함";
      pairs[index]={...p,lv:p.lv+1};cost=4+p.lv;heat=3;
    }else if(kind==='reroll'){
      cost=1;heat=1;
    }else if(kind==='heal'){
      if(hp>=s.max)err="내구도가 가득 찼습니다";
      hp=Math.min(s.max,hp+42);cost=3;heat=2;
    }else return {err:"작업을 고르세요"};
    if(cost>s.gold+1e-6)err="금화가 부족합니다";
    const next={...s,pairs,hp,gold:s.gold-cost,heat:Math.min(10,s.heat+heat)};
    return {cost,heat,err,next,auto:next.heat===10};
  }
  function apply(s,op){
    const p=plan(s,op);
    if(p.err||s.heat>=10)return false;
    Object.assign(s,p.next);
    if(op.kind==='buy')s.shop=s.shop.map((o,i)=>i===op.index?null:o);
    if(op.kind==='reroll')deal(s);
    return true;
  }
  const creatures={
    bat:["밤날개",0.68,6,4.6],eye:["마안",1,9,6.6],shell:["갑각종",1.65,13,8.6],
    ray:["별포식자",2.25,16,9],king:["밤의 주인",1,24,6.8]
  };
  function waves(s){
    const n=s.stage,r=random(s.seed+99*n);
    let out=[],id=0;
    for(let w=0;w<9;w++){
      const horde=[1,4,7].includes(n);
      const swarm=(w===3||w===7||horde&&w%2===0);
      const boss=[3,6,9].includes(n)&&w===8;
      let count=Math.floor(3.5+n*0.83+(w%3)*0.65)+(swarm?2:0);
      if(boss) count=n===9?4:2;
      for(let j=0;j<count;j++){
        const p=r();
        let k=boss&&j===0?'king':swarm&&j%3!==2?'bat':(n>=2&&p<(n===5?0.46:0.21))?'shell':n>=3&&p>0.83?'ray':p<0.55?'bat':'eye';
        const [name,m,d,cd]=creatures[k];
        const hp=k==='king'?[0,0,0,1100,0,0,2500,0,0,6000][n]:Math.round((46+n*12.4)*m*(0.9+0.2*r()));
        const period=cd*0.87+0.4*r();
        const time=2+w*5.9+j*0.115;
        out.push({time,ready:time+.88,w,k,id:id++,hp,max:hp,cd:period,wait:period+0.18*j,d:d+Math.floor(n/2),name,armor:k==='shell'?8:0});
      }
    }
    return out;
  }
  function run(s,emit=()=>{}){
    const queue=waves(s);
    const cars=lineup(s);
    cars.forEach(a=>Object.assign(a,{wait:0.45+(cars.length-1-a.i)*0.09,value:0,uses:0,extra:0,shatter:0}));
    const spare=10-s.heat;
    const b={cars,spare,hp:s.hp,gold:s.gold,shield:spare*5,t:0,enemies:[],target:null,kills:0,links:0,taken:0,blocked:0,healed:0,earned:0,done:'',wave:0,whistle:0,boost:0,auto:true,weather:[4,7,8,9].includes(s.stage),impacts:[],pending:[]};
    const blast=()=>{
      if(b.whistle<100||b.done)return;
      b.whistle=0;b.boost=6;emit('boost',{});
    };
    b.blast=blast;
    function hurt(amount,enemy){
      const block=Math.min(b.shield,amount);
      b.blocked+=block;b.shield-=block; b.hp=Math.max(0,b.hp-amount+block); b.taken+=amount-block;
      emit('hurt',{amount:amount-block,block,enemy});
      if(b.hp<=0)b.done='fail';
    }
    // 先頭の一体が射程に入るまでは、飛来中の姿を見せてから一斉射撃する。
    const visible=e=>e.hp>0&&b.t>=e.ready;
    function trigger(a,strength=1,source=null){
      const i=a.i,m=a.power*a.mul*strength;
      if(a.attack){
        const n={arc:4,frost:3,flare:3}[a.k]||1;
        if(!b.enemies.some(visible))return false;
        const targets=b.enemies.filter(e=>e.hp>0&&b.t>=e.ready-.45).sort((e,f)=>{
          if(e.id===b.target)return -1;
          if(f.id===b.target)return 1;
          return a.k==='sun'?f.hp-e.hp:e.wait-f.wait;
        }).slice(0,n);
        for(let j=0;j<targets.length;j++){
          const e=targets[j];
          const shatter=e.ice>b.t&&a.k==='flare';
          if(a.k==='frost')e.ice=b.t+3;
          if(shatter){e.ice=0;b.links++;a.shatter++;}
          const d=Math.min(e.hp,Math.max(1,Math.round(m*(shatter?1.8:1))-(a.k==='sun'?0:e.armor)));
          e.hp-=d;a.value+=d;
          const slow=a.k==='frost'&&e.k!=='king'?0.7:0;
          e.wait+=slow;
          const delay=0.20+(a.k==='arc'?0.085*j:0);
          // 先に放った連鎖の途中で追撃が届く場合も、致命打は最後に描画する。
          e.hitAt=Math.max(b.t+delay,(e.hitAt||0)+1/60);
          const hit={at:e.hitAt,a,e,d,fatal:e.hp<=0,slow,shatter,prev:a.k==='arc'&&j?targets[j-1]:null};
          b.impacts.push(hit);emit('fire',hit);
        }
      }else if(a.k==='dynamo'){
        for(const {j} of a.links) pulse(a,cars[j],m/100);
        if(!a.links.length&&!(cars[i-1]?.k==='bell'&&cars[i-1].links.length))return false;
      }else{
        let gain=m;
        if(a.k==='repair'){
          gain=Math.min(m,s.max-b.hp);b.hp+=gain;b.healed+=gain;
        }else if(a.k==='ward'){gain=Math.min(gain,80-b.shield);b.shield+=gain;}
        else if(a.k==='mint'){b.earned+=gain;b.gold+=gain;}
        a.value+=gain;
        emit('utility',{a,gain});
      }
      a.uses++;
      if(source){
        a.extra++;b.links++;source.value++;
        if(!b.notice||b.t>b.notice.until)b.notice={until:b.t+2.3,text:source.name+' → '+a.name+(source.k==='bell'?" · 따라 연주":" · 추가 작동")};
      }
      for(const j of [i-1,i+1]){
        const l=cars[j];
        if(l?.links.some(o=>o.j===i)&&(l.k==='lens'||l.k==='coach')){
          l.value++;b.links++;emit('amp',{a:l,to:a});
        }
      }
      const bell=cars[i-1];
      if(bell?.k==='bell'&&bell.links.length) pulse(bell,cars[i-2],bell.power/100);
      return true;
    }
    function pulse(from,to,mul){
      b.pending.push({at:b.t+0.33,from,to,mul});emit('pulse',{a:from,to});
    }
    let nextStorm=13;
    b.step=dt=>{
      if(b.done)return;
      b.t+=dt;
      while(queue.length&&queue[0].time<=b.t){
        const e=queue.shift();b.enemies.push(e);b.wave=e.w+1;
        emit('spawn',{e});
      }
      if(b.weather&&b.t>=nextStorm&&nextStorm<=50){
        nextStorm+=12;hurt(10+s.stage*2,null);
        if(b.done)return;
      }
      if(b.weather)b.stormIn=nextStorm<=50?nextStorm-b.t:Infinity;
      for(let j=b.impacts.length-1;j>=0;j--){
        const h=b.impacts[j];
        if(h.at>b.t)continue;
        b.impacts.splice(j,1);emit('hit',h);
        if(h.fatal){b.kills++;b.enemies=b.enemies.filter(e=>e!==h.e);if(h.e.id===b.target)b.target=null;}
      }
      if(!b.enemies.length&&!queue.length){if(!b.done)b.done='win';return;}
      b.whistle=Math.min(100,b.whistle+dt*5.3);
      if(b.auto&&b.whistle>=100&&b.enemies.some(visible))blast();
      b.boost=Math.max(0,b.boost-dt);
      for(const e of b.enemies){
        if(!visible(e))continue;
        e.wait-=dt;
        if(e.wait<=0){e.wait+=e.cd;hurt(e.d,e);if(b.done)return;}
      }
      for(let j=b.pending.length-1;j>=0;j--){
        const p=b.pending[j];
        if(p.at<=b.t){b.pending.splice(j,1);trigger(p.to,p.mul,p.from);}
      }
      const rate=(1+spare*0.03)*(b.boost?1.8:1);
      for(const a of cars){
        if(!a.cd)continue;
        a.wait-=dt*rate;
        if(a.wait<=0){
          if(a.k==='dynamo'&&a.links.length&&a.links.every(({j})=>cars[j].attack)&&!b.enemies.some(visible))continue;
          if(trigger(a))a.wait=a.cd;
        }
      }
    };
    return b;
  }
  function arrive(s,b){
    s.kills+=b.kills;s.links+=b.links;
    const income=6+Math.floor(s.stage/3);
    s.gold=b.gold+income;s.hp=Math.min(s.max,b.hp+18);
    s.last={income,earned:b.earned,kills:b.kills,links:b.links,taken:b.taken,blocked:b.blocked,healed:b.healed,
      cars:b.cars.map(({k,value,extra,uses,shatter})=>({k,value,extra,uses,shatter}))};
    s.history.push({kills:b.kills,links:b.links,hp:b.hp});
    s.stage++;s.heat=0;s.deals=0;
    if(s.stage<10)deal(s);
  }
  return {types,start,deal,plan,apply,run,lineup,arrive,stages,detail,num,waves};
})();
if(typeof module!=='undefined') module.exports=LT;
