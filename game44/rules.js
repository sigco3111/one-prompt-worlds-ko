// 盤の単位は描画座標と共通。予告と実行は同じ一射の記録を使う。
const Night = (() => {
  const W = 1000, H = 620, R = 22, LIMIT = 9;
  const regions = ["단풍 신사길", "눈 내리는 물의 도시", "구름 위 신사"];
  // 種類、当たり半径、反撃周期、攻撃力
  const species = {
    l:['lantern',34,4,1], k:['kappa',38,5,1], c:['crow',33,3,1],
    d:['drum',41,4,2], s:['spider',37,3,1],
    A:['boss1',62,4,2], B:['boss2',60,4,2], C:['boss3',67,4,3]
  };
  // 敵は 種類・位置・体力・初撃までの手数。最後の列は対の鳥居。
  const stages = [
    ["불 꺼진 길",[185,310],[['l',665,310,2,4]]],
    ["골목의 두 불빛",[160,460],[['l',415,276,2,3],['l',800,154,2,4]]],
    ["비를 피하는 방울",[135,310],[['l',385,155,2,3],['k',780,310,3,5],['l',385,465,2,3]],[[535,310]]],
    ["갓파 다리",[490,511],[['k',180,385,4,4],['l',340,140,2,2],['l',665,140,2,3],['k',820,385,4,5]],[[500,265]]],
    ["까마귀의 편지",[130,150],[['c',480,125,3,2],['l',805,145,2,3],['k',535,457,5,5],['c',860,433,3,3],['l',200,495,2,4]],[[325,320],[685,290]]],
    ["주홍빛 대문",[155,310],[['A',741,310,14,4],['l',310,133,2,2],['l',310,487,2,3],['c',600,125,3,3],['c',600,495,3,4]],[[480,310]]],
    ["살얼음 해자",[185,315],[['k',775,310,6,4],['l',340,150,3,3],['l',340,470,3,4],['k',885,116,4,5]],[[585,473]],[[509,310],[170,500]]],
    ["소나기 북",[490,490],[['d',520,146,6,3],['c',135,115,3,3],['c',870,115,3,3],['k',220,437,5,5],['k',775,437,5,5]],[[335,265],[665,265]]],
    ["꽃등 운하",[155,310],[['c',285,132,4,2],['k',730,132,5,4],['d',855,322,7,4],['l',285,490,3,3],['l',730,490,3,4]],[[475,310]],[[535,120],[535,500]]],
    ["눈 구경 잔치",[500,320],[['l',130,138,3,2],['l',856,138,3,3],['d',487,120,7,4],['d',487,500,7,5],['k',190,454,6,4],['k',810,454,6,5]],[[294,280],[706,280]]],
    ["초저녁 수문",[125,470],[['c',215,125,4,3],['d',375,355,7,3],['k',500,150,6,4],['d',680,355,7,5],['c',805,125,4,2],['l',880,490,3,4]],[[530,465]],[[133,288],[861,288]]],
    ["얼어붙은 궁전",[500,500],[['B',500,175,23,4],['k',125,270,6,4],['k',875,270,6,5],['c',248,472,4,2],['c',752,472,4,3]],[[341,292],[659,292]],[[245,115],[755,115]]],
    ["하늘로 뻗은 실",[137,304],[['s',455,325,5,2],['s',770,162,5,3],['s',770,467,5,4],['l',253,130,4,4],['l',253,492,4,4],['d',870,315,8,4]],[[551,136],[551,484]]],
    ["별똥별 나루",[482,324],[['k',180,315,7,3],['k',820,315,7,5],['s',330,116,5,3],['s',670,493,5,4],['d',677,116,8,4],['d',323,493,8,4]],[[140,122],[860,498]],[[145,494],[855,126]]],
    ["천 개의 기둥",[116,145],[['l',127,469,4,2],['c',324,300,5,3],['s',555,134,5,3],['k',555,463,7,5],['d',746,290,9,4],['d',895,473,8,5],['c',895,126,5,4]],[[320,492],[321,116],[569,300]]],
    ["하늘의 울림",[500,310],[['d',151,130,8,4],['d',849,130,8,4],['d',151,483,8,5],['d',849,483,8,5],['s',490,128,6,2],['s',490,492,6,3]],[[275,310],[725,310]],[[369,187],[631,433]]],
    ["새벽의 행렬",[137,318],[['s',354,158,5,2],['s',354,464,5,3],['d',680,158,9,4],['d',680,464,9,5],['c',866,317,5,3],['k',895,108,7,4],['k',895,513,7,5],['l',491,310,4,3]],[[142,115],[142,505],[693,311]],[[510,108],[510,512]]],
    ["하늘의 방울",[500,517],[['C',500,190,35,4],['s',228,136,6,3],['s',772,136,6,4],['d',149,320,9,4],['d',851,320,9,5],['c',300,470,5,3],['c',700,470,5,4]],[[500,367],[338,263],[662,263]],[[114,500],[886,500]]]
  ];
  // 奥の社では、門番の列を抜けてから主と対峙する。
  const guards = {
    5: ["큰 문의 수비대",[120,310],[['c',335,185,3,2],['c',335,435,3,3],['k',760,185,5,4],['k',760,435,5,4],['l',553,310,2,4]],[[560,115],[560,505]]],
    11: ["얼음 거울",[125,310],[['k',305,190,6,4],['k',305,430,6,5],['d',685,190,8,4],['d',685,430,8,5],['c',865,310,5,3]],[[492,313]],[[482,105],[482,515]]],
    17: ["별지기의 진",[500,310],[['d',158,140,9,4],['d',842,478,9,4],['s',183,465,6,3],['s',817,154,6,2],['c',506,124,5,4],['c',500,490,5,4],['k',282,310,7,5],['k',717,310,7,5]],[[342,116],[659,500]],[[105,310],[895,310]]]
  };
  const charms = {
    claw:["붉은 발톱","첫 타격의 위력 +1",'red'],
    echo:["메아리","벽에서 튕긴 뒤에는 위력 +1",'blue'],
    gust:["뒷바람","비행 거리 25% 증가",'green'],
    fang:["쌍송곳니","두 번째 타격부터 위력 +1",'red'],
    life:["생명의 매듭","최대 체력 8 → 11, 체력 전부 회복",'green'],
    glow:["푸른 불빛","여우불 하나당 위력 +1 → +2",'blue'],
    feast:["풍요","승리 시 체력 회복량 1 → 3",'green'],
    toll:["방울 소리","방울 하나당 위력 +1 → +2",'gold'],
    spark:["번갯불","필살기에 필요한 힘 9 → 6",'gold'],
    snow:["여린 눈","전투마다 처음 받는 피해 2 감소",'blue'],
    moon:["달그림자","필살기의 위력 2배 → 3배",'gold'],
    reap:["혼 부르기","요괴를 퇴치할 때마다 필살기 힘 +1",'red']
  };
  const has = (s,id) => s.items.includes(id);
  const maxHp = s => has(s,'life')?11:8;
  const cap = s => has(s,'spark')?6:LIMIT;
  function enter(s,level,retry=false,boss=retry&&s.boss) {
    const guard=!!guards[level]&&!boss;
    const [name,p,enemies,bells=[],gates=[]] = guard?guards[level]:stages[level];
    const state = {...s,level,guard,boss:!!boss,name,turn:1,x:p[0],y:p[1],fires:[],shield:has(s,'snow')?2:0,
      streak:s.level===level&&boss?s.streak:0,
      enemies:enemies.map(([id,x,y,hp,cd],i) => {
        const [type,r,cycle,atk] = species[id];
        return {type,r,cycle,atk,id:i,x,y,hp,cd,max:hp};
      }),
      bells:bells.map(([x,y],id)=>({x,y,r:29,id})),
      gates:gates.map(([x,y],id)=>({x,y,r:37,id}))
    };
    if(retry){ state.hp=maxHp(state); state.charge=cap(state); state.stats.retries++; }
    return state;
  }
  function start() {
    return enter({hp:8,items:[],charge:0,lamps:Array(18).fill(0),stats:{shots:0,best:0,kills:0,retries:0}},0);
  }
  const goal = level => level<2?level+1:level<12?3:4;
  function choices(s) {
    let pool=Object.keys(charms).filter(k=>!has(s,k)), seed=7919*(s.level+1);
    function pick() {
      seed=(seed*16807)%2147483647;
      return pool.splice(seed%pool.length,1)[0];
    }
    return s.level===1?['claw','gust','echo']:[pick(),pick(),pick()];
  }
  function equip(s,id) {
    s.items.push(id);
    if(id==='life') s.hp=maxHp(s);
    s.charge=Math.min(cap(s),s.charge);
  }
  // 解を小刻みな移動で近似せず、次の衝突までの距離を解析的に求める。
  function cast(s,angle,power=false) {
    power = power && s.charge>=cap(s);
    let x=s.x,y=s.y,vx=Math.cos(angle),vy=Math.sin(angle);
    const hp=s.enemies.map(e=>e.hp), events=[], used=new Set(), sung=new Set();
    const length=(has(s,'gust')?1875:1500)+(power?450:0);
    const active=new Set();
    function invoke(id){
      if(!has(s,id))return false;
      active.add(id);return true;
    }
    let total=0,hits=0,kills=0,bonus=0,bank=false,charge=power?0:s.charge;
    while(total<length-.0001 && events.length<90) {
      const dx=(vx>0?W-R-x:x-R)/Math.max(1e-12,Math.abs(vx));
      const dy=(vy>0?H-R-y:y-R)/Math.max(1e-12,Math.abs(vy));
      let d=Math.min(dx,dy,length-total), obj, kind=d===length-total?'stop':'wall';
      function test(o,rad,what) {
        const ax=o.x-x,ay=o.y-y,dot=ax*vx+ay*vy,det=rad*rad-(ax*vy-ay*vx)**2;
        if(what==='fire'&&ax*ax+ay*ay<=rad*rad){
          d=0;obj=o;kind=what;return;
        }
        if(det<.00001 || dot<0) return;
        const near=dot-Math.sqrt(det);
        if(near<-.001 || near>d) return;
        d=Math.max(0,near);obj=o;kind=what;
      }
      for(const e of s.enemies) if(hp[e.id]>0)test(e,e.r+R,'hit');
      for(const b of s.bells)test(b,b.r+R,'bell');
      for(const g of s.gates)test(g,g.r,'gate');
      for(const f of s.fires) if(!used.has(f.id))test(f,46,'fire');
      x+=vx*d;y+=vy*d;total+=d;
      const ev={x,y,at:total,kind};
      events.push(ev);
      if(kind==='wall'){
        if(Math.abs(dx-d)<.00001) vx=-vx;
        if(Math.abs(dy-d)<.00001) vy=-vy;
        bank=true;
      }
      if(obj){
        const id=ev.id=obj.id;
        if(kind==='gate'){
          const to=s.gates[1-id];
          x=ev.toX=to.x;y=ev.toY=to.y;
        } else if(kind==='fire'){
          used.add(id); bonus+=ev.plus=invoke('glow')?2:1;
        } else {
          const nx=(x-obj.x)/(R+obj.r),ny=(y-obj.y)/(R+obj.r);
          const refl=2*(vx*nx+vy*ny);
          vx-=refl*nx;vy-=refl*ny;
          const mag=Math.hypot(vx,vy);
          vx/=mag;vy/=mag;
          if(kind==='bell'){
            if(!sung.has(id)){
              sung.add(id);bonus+=ev.plus=invoke('toll')?2:1;
            }
          } else {
            hits++;charge++;
            let damage=2+bonus;
            if(invoke(hits===1?'claw':'fang'))damage++;
            if(bank&&invoke('echo')) damage++;
            if(power) damage*=invoke('moon')?3:2;
            ev.hit=hits;ev.damage=damage;
            ev.hp=hp[id]=Math.max(0,hp[id]-damage);
            if(!ev.hp){
              kills++;if(invoke('reap'))charge++;
              if(hp.every(v=>!v)) break;
            }
          }
        }
      }
    }
    const attackers=s.enemies.filter(e=>hp[e.id]>0&&e.cd===1);
    const danger=attackers.reduce((v,e)=>v+e.atk,0);
    if(total>length-375)invoke('gust');
    if(power)invoke('spark');
    if(s.shield&&danger)invoke('snow');
    return {events,x,y,hp,skills:[...active],charge:Math.min(cap(s),charge),power,hits,kills,attackers,danger,
      hurt:Math.max(0,danger-s.shield),length:total};
  }
  function resolve(s,shot) {
    s.x=shot.x;s.y=shot.y;s.turn++;
    s.fires=s.fires.filter(o=>!shot.events.some(e=>e.kind==='fire'&&e.id===o.id));
    for(const e of s.enemies){
      if(!e.hp)continue;
      e.hp=shot.hp[e.id];
      if(e.hp===0) s.fires.push({x:e.x,y:e.y,id:e.id});
      else if(--e.cd===0)e.cd=e.cycle;
    }
    s.hp=Math.max(0,s.hp-shot.hurt);
    if(shot.danger)s.shield=0;
    s.charge=shot.charge;
    s.stats.shots++;s.stats.kills+=shot.kills;
    s.stats.best=Math.max(s.stats.best,shot.hits);
    s.streak=Math.max(s.streak,shot.hits);
    if(!s.hp)return 'lost';
    if(!shot.hp.some(Boolean)){
      if(!s.guard)s.lamps[s.level]=Math.max(s.streak,s.lamps[s.level]);
      s.hp=Math.min(maxHp(s),s.hp+(s.boss?11:has(s,'feast')?3:1));
      return 'won';
    }
    return 'play';
  }
  return {W,H,R,regions,stages,guards,charms,has,cap,maxHp,goal,start,enter,cast,resolve,equip,choices};
})();
if(typeof module!=='undefined')module.exports=Night;
