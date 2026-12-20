// 「家系樹」の世界。画面・音・時計に依存しないよう、旅と継承の規則をここに置く。
const World = (() => {
  const W=15, H=9, home=61, spring=74, goal=6, plots=35;
  const genes=["등불꽃","덩굴손","솜날개","물방울잎","바늘잎","달방울"];
  const blocks=["어두운 동굴","가파른 절벽","바람 협곡","뜨거운 모래","가시 숲","잠버섯"];
  const powers=["동굴을 밝힌다","절벽에 덩굴을 걸친다","협곡을 뛰어넘는다","사막을 식힌다","가시를 베어 길을 연다","잠버섯을 진정시킨다"];
  const combos=[
    {name:"등불 덩굴",effect:"첫 장애물에서 물 +2"},
    {name:"구름 날개",effect:"샘에서 물 +2 추가"},
    {name:"별울림",effect:"빗소리를 맡으면 물 +3"}
  ];
  const names=["니코","쓰무기","후와리","미나모","고하쿠","스즈","지토세","미오","토토","나기","리리","소요","마루","유라","네네","아사히","나나","모모","카노","키리","사쿠","노노","우타","히나타","시온","아오","유즈","메이","하쿠","미쓰","토와","린","소라","히요리","리쿠","시즈쿠","키나리","호노카","카에데","하루","요루","무기","메구","세리","오토","후미","레이","토키","사요","코토","후우","사나","치요","이로하","코요미","카이","아메","레몬","히카루","아카리"];
  const sayings=["산등성이를 쓰다듬고 싶어","이쪽 바람은 좋은 냄새가 나","난 구름을 잘 알아","물소리가 들리면 알려 줘","가끔은 돌아가는 것도 좋지","쉿. 땅속에서 노래해","돌멩이 딱 하나만 가져가자","도시락은 반씩 나눠 먹자","돌아갈 길에 표시해 둘게","높은 데서 노래하고 싶어!","저녁 첫 별을 찾아보자","언젠가 새가 쉬어 가는 집이 될래"];
  const index=(x,y)=>y*W+x, xy=p=>[p%W,Math.floor(p/W)];
  const ruins=[
    [3,3,"종달새의 정원","시작의 소리",[],"낮은 돌 의자 세 개. 앉자 보이지 않는 새가 노래하기 시작했다."],
    [3,7,"조개껍데기 해변","파도 소리",[3],"물이 사라진 해변에서 조개 한 마리가 입을 열었다. 멀리서 온 파도가 발치로 밀려왔다."],
    [6,0,"하늘을 꿰매는 탑","바람 가르는 소리",[2],"아무것도 펄럭이지 않는 깃대에 찢어진 구름이 매달린다."],
    [7,5,"메아리 우물","서로 부르는 소리",[0],"이름을 부르자 아직 태어나지 않은 아이의 목소리가 돌아왔다."],
    [8,8,"바늘의 배","노 젓는 소리",[4,1],"거꾸로 파묻힌 배 밑. 뿌리 하나가 강의 모양을 기억하고 있었다."],
    [10,2,"달의 요람","잠든 숨소리",[5,0],"방울이 저절로 울렸다. 반쪽 달이 나머지 반쪽에게 자장가를 불러 준다."],
    [12,6,"비를 기다리는 거리","발 구르는 소리",[1,3],"작은 장화가 광장에 빼곡히 늘어서 있다. 지금도 빗속 춤이 이어지기를 기다린다."],
    [13,0,"흰 사슴 고개","눈 녹는 소리",[2,5],"사슴의 뿔에서 떨어진 흰 꽃이 땅에 닿기 전에 물이 되었다."]
  ].map(([x,y,name,song,need,story])=>({p:index(x,y),name,song,need,story}));
  const rows=[
    '.w.2*2r2.5*4*r.',
    '*..1.*1.0.*52*5',
    '.4*.0w*1.5r*0.2',
    '.*.r1..3w.01w*.',
    '.h***/4*2./3..s',
    '*..3.*0r4*2.5*1',
    '.1*.w53*0.14r.3',
    '.*3r.*14*w3.*5*',
    '...4*3.1r2.*2.w'
  ];
  const kinds={'.':'plain','*':'plain','w':'well','r':'ruin','s':'spring','h':'home','/':'arch'};
  const map=rows.join('').split('').map((v,p)=>({kind:kinds[v]??+v,drop:v==='*',p,ruin:ruins.find(r=>r.p===p)}));
  function adj(p) {
    const [x,y]=xy(p), d=y%2;
    return [[x-1,y],[x+1,y],[x+d-1,y-1],[x+d,y-1],[x+d-1,y+1],[x+d,y+1]]
      .filter(([a,b])=>a>=0&&a<W&&b>=0&&b<H).map(([a,b])=>index(a,b));
  }
  const around=map.map(c=>adj(c.p));
  function reveal(s,p){
    const cells=new Set([p,...around[p],...around[p].flatMap(i=>around[i])]);
    for(const c of cells) if(!s.seen.includes(c))s.seen.push(c);
  }
  const kid=(s,id)=>s.people[id-1], members=(s,ids=s.run.party)=>ids.map(i=>kid(s,i));
  const combo=person=>{
    let [a,b]=person.genes;
    return (a^1)===b?combos[a>>1]:null;
  };
  const has=(s,i,ids)=>members(s,ids).find(k=>k.genes.includes(i));
  const gift=(s,i)=>members(s).find(k=>combo(k)===combos[i]);
  const capacity=s=>8+Math.min(8,Math.floor(s.bank/4));
  function create(s,g,parents=[]) {
    const n=s.people.length, mother=kid(s,parents[0]), other=kid(s,parents[1]);
    const k={id:n+1,name:names[n%60]+(n>=60?" · "+(1+Math.floor(n/60)):''),genes:g,parents,
      face:other?.face??mother?.face??((n*5)%12),voice:(n+Math.floor(n/6)*2)%12,
      gen:1+Math.max(0,...parents.map(i=>kid(s,i).gen)),born:s.trip, memory:''};
    s.people.push(k);
    return k.id;
  }
  function fresh(){
    const s={v:1,phase:'team',trip:1,bank:0,people:[],roster:[],trees:[],wild:[],logs:[],seen:[],road:[home],edges:[],looted:[],tuned:[],run:null,born:[],plots:[]};
    for(let i=0;i<6;i++)s.roster.push(create(s,[i]));
    reveal(s,home);reveal(s,home+1);
    return s;
  }
  function depart(s,party) {
    if(s.phase!=='team'||party.length!==3||new Set(party).size!==3||party.some(i=>!s.roster.includes(i)))return false;
    s.run={start:party.slice(),party:party.slice(),p:home,water:capacity(s),max:capacity(s),bag:0,song:null,used:[],found:[],steps:0,trail:[],notes:[],first:false};
    s.phase='walk';
    return true;
  }
  const tileName=p=>map[p].ruin?.name??({plain:"금빛 초원",home:"고향 언덕",well:"솟는 샘",arch:"별의 문",spring:"말라버린 샘"}[map[p].kind]||blocks[map[p].kind]);
  function gate(s,p,ids=s.run.party) {
    const k=map[p].kind;
    if(s.road.includes(p))return '';
    if(k==='arch'&&!members(s,ids).some(combo))return "특별한 꽃 조합이 필요함";
    if(typeof k==='number'&&!has(s,k,ids))return genes[k]+" 특성 필요";
    return '';
  }
  function need(s,p,ids=s.run.party){
    return map[p].ruin?.need.filter(i=>!has(s,i,ids)).map(i=>genes[i])??[];
  }
  function ready(s,ids=s.run.party){
    if(s.tuned.length<goal)return "언덕에 빗소리 "+(goal-s.tuned.length)+"가지를 더 전하자";
    if(!members(s,ids).some(k=>k.genes.length>1))return "두 특징을 이어받은 아이가 필요함";
    return '';
  }
  function path(s,from,to,ids=s.run.party) {
    if(from===to||!s.seen.includes(to)||gate(s,to,ids))return [];
    // 道がつながった部分だけを自動で歩く。未踏のマスは終点に限る。
    const queue=[[from]],done=new Set([from]);
    for(const route of queue)for(const p of around[route.at(-1)]){
      if(done.has(p))continue;
      if(p===to)return [...route.slice(1),p];
      if(p!==home&&s.road.includes(p)){queue.push([...route,p]);done.add(p)}
    }
    return [];
  }
  const edge=(a,b)=>Math.min(a,b)*200+Math.max(a,b);
  function refill(s,p){
    if(s.run.used.includes(p))return 0;
    let value=0;
    if(s.wild.some(t=>t.p===p&&t.trip<s.trip))value+=2;
    if(map[p].kind==='well')value+=gift(s,1)?5:3;
    if(s.tuned.includes(p))value+=2;
    if(!s.road.includes(p)&&!s.run.first&&(typeof map[p].kind==='number'||map[p].kind==='arch')&&gift(s,0))value+=2;
    return value;
  }
  // 既知経路だけを通る移動で途中の水切れを含めて予測
  function predict(s,route){
    let water=s.run.water;
    for(const [i,p] of route.entries()){
      if(water<=0)return {water,stopped:i};
      water=Math.min(s.run.max,water-1+refill(s,p));
    }
    return {water,stopped:route.length};
  }
  function remember(k,line,priority=1){
    if(!k.memory||priority>=(k.priority||0)){k.memory=line;k.priority=priority}
  }
  function advance(s){
    let r=s.run;
    if(r.p===home)finish(s);
    else if(!r.water)s.phase='root';
    else s.phase='walk';
  }
  function step(s,p){
    const r=s.run;
    if(s.phase!=='walk'||!around[r.p].includes(p)||gate(s,p))return null;
    const c=map[p], k=c.kind, isNew=!s.road.includes(p), effect=refill(s,p);
    const result={p,isNew,pick:0,heal:0,guide:null,shade:null,notes:[]};
    const e=edge(r.p,p);
    if(!s.edges.includes(e))s.edges.push(e);
    r.p=p;r.steps++;r.water--;r.trail.push(p);
    if(isNew){
      s.road.push(p);reveal(s,p);
      if(typeof k==='number'||k==='arch'){
        const guide=k==='arch'?members(s).find(combo):has(s,k);
        result.guide=guide; r.first=true;
        remember(guide,tileName(p)+"에 길을 열었다.",2);
        const from=typeof k==='number'?kid(s,guide.parents[guide.genes.indexOf(k)]):null;
        result.notes.push(guide.name+"가 "+(from?from.name+"에게서 물려받은 "+genes[k]+" 특성으로 ":'')+tileName(p)+"을 넘었다!");
      }
    }
    if(c.drop&&!s.looted.includes(p)&&!r.found.includes(p)){
      result.pick=1;r.bag++;r.found.push(p);
      const finder=members(s)[r.steps%r.party.length];
      remember(finder,"풀숲의 물방울을 가장 먼저 찾았다.");
      result.notes.push(finder.name+"가 물방울을 주웠다.");
    }
    if(effect){
      r.used.push(p);
      result.heal=Math.min(r.max-r.water,effect);r.water+=result.heal;
      result.shade=s.wild.find(t=>t.p===p&&t.trip<s.trip);
      const place=result.shade?kid(s,result.shade.id).name+"의 나무 그늘":s.tuned.includes(p)?"그리운 빗소리":k==='well'?(gift(s,1)?"솟는 샘과 구름 날개":"솟는 샘"):"등불 덩굴";
      result.notes.push(place+"에서 물 +"+result.heal);
      if(result.shade)members(s).forEach(a=>remember(a,kid(s,result.shade.id).name+"의 그늘에서 잠깐 쉬었다.",2));
    }
    if(k==='ruin'&&!s.tuned.includes(p)){
      if(r.song===null&&!need(s,p).length)s.phase='song';
      else result.notes.push(r.song!==null?"빗소리는 여행마다 한 가지씩 가져갈 수 있습니다.":need(s,p).join(" · ")+" 특성이 있으면 노래를 들을 수 있습니다.");
    }
    if(k==='spring'){
      if(!ready(s)){
        s.phase='ending';
        members(s).forEach(a=>remember(a,"샘에서 첫 비를 맞았다.",4));
        return result;
      }
      result.notes.push(ready(s));
    }
    if(s.phase!=='song')advance(s);
    return result;
  }
  function listen(s,take){
    if(s.phase!=='song')return;
    const r=s.run,ruin=map[r.p].ruin;
    if(take){
      r.song=r.p;r.bag+=2;
      if(gift(s,2))r.water=Math.min(r.max,r.water+3);
      const singer=has(s,ruin.need[0])||members(s)[0];
      remember(singer,ruin.name+"에서 「"+ruin.song+"」을 노래했다.",3);
    }
    advance(s);
  }
  function root(s,id){
    const r=s.run;
    if(s.phase!=='root'||!r.party.includes(id))return;
    s.wild.push({id,p:r.p,trip:s.trip});
    r.party.splice(r.party.indexOf(id),1);
    kid(s,id).rest=tileName(r.p)+"에 뿌리를 내렸다.";
    if(r.party.length){r.water=4;s.phase='walk'}
    else finish(s);
  }
  function finish(s){
    const r=s.run;
    if(r.party.length){
      s.bank+=r.bag;s.looted.push(...r.found);
      if(r.song!==null)s.tuned.push(r.song);
      members(s).forEach(k=>remember(k,"동료들과 "+r.steps+"걸음을 걸어 언덕에 돌아왔다."));
    }
    s.logs.push({trip:s.trip,ids:r.start,back:r.party,p:r.p,steps:r.steps,bag:r.party.length?r.bag:0,song:r.party.length?r.song:null});
    s.plots=[];s.phase='plant';
  }
  function page(s){
    const last=Math.floor((s.trees.at(-1)?.slot||0)/plots);
    const occupied=s.trees.filter(t=>Math.floor(t.slot/plots)===last).length;
    return occupied+s.run.party.length>plots?last+1:last;
  }
  const near=(a,b)=>Math.floor(a/plots)===Math.floor(b/plots)&&
    (Math.abs(a-b)===7||Math.abs(a-b)===1&&Math.floor(a/7)===Math.floor(b/7));
  function matches(s,t){
    const g=kid(s,t.id).genes[0],options=[];
    for(const a of [...s.plots,...s.trees])if(near(t.slot,a.slot)){
      for(const h of kid(s,a.id).genes)if(h!==g)options.push({id:a.id,h});
    }
    return options;
  }
  function place(s,id,slot){
    if(s.phase!=='plant'||!s.run.party.includes(id)||!Number.isInteger(slot)||slot<0||Math.floor(slot/plots)!==page(s))return false;
    if([...s.plots,...s.trees].some(t=>t.slot===slot))return false;
    const chosen=new Map(s.plots.map(t=>[t.id,matches(s,t)[t.choice]]));
    s.plots=s.plots.filter(t=>t.id!==id);
    s.plots.push({id,slot,choice:0});
    for(const t of s.plots){
      const old=chosen.get(t.id);
      t.choice=Math.max(0,matches(s,t).findIndex(o=>o.id===old?.id&&o.h===old?.h));
    }
    return true;
  }
  function preview(s,id){
    const p=kid(s,id),t=s.plots.find(a=>a.id===id);
    const match=t&&matches(s,t)[t.choice];
    return {genes:[p.genes[0],...(match?[match.h]:[])],parents:[id,...(match?[match.id]:[])],face:kid(s,match?.id)?.face??p.face};
  }
  function bloom(s){
    if(s.phase!=='plant'||s.plots.length!==s.run.party.length)return false;
    const previews=s.run.start.map(id=>s.run.party.includes(id)?preview(s,id):{genes:[kid(s,id).genes[0]],parents:[]});
    s.trees.push(...s.plots.map(a=>({...a,trip:s.trip})));s.plots=[];
    s.born=previews.map(a=>create(s,a.genes,a.parents));
    s.roster=s.roster.filter(i=>!s.run.start.includes(i)).concat(s.born);
    s.phase='birth';
    return true;
  }
  function next(s){
    if(s.phase!=='birth')return;
    s.phase='team';s.trip++;s.run=null;
  }
  return {W,H,home,spring,goal,plots,genes,blocks,powers,combos,sayings,index,xy,ruins,map,around,kid,members,combo,has,gift,capacity,fresh,depart,tileName,gate,need,ready,path,edge,refill,predict,step,listen,root,page,near,matches,place,preview,bloom,next};
})();
if(typeof module!=='undefined')module.exports=World;
