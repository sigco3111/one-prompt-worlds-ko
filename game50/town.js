'use strict';
// 座標は岩棚の半区画ごと。奇数は家の中心、偶数は道の分岐。
const Town = (() => {
  const plots = [
    [[0,4],[8,12]], [[1,3],[5,7],[9,11]], [[2,4],[6,9]],
    [[3,6],[9,11]], [[3,5],[7,10]], [[4,7],[9,9]], [[6,8]]
  ];
  const clan = ["바위 해변의 어부","갱도의 불지기","언덕의 덩굴 직조공"];
  const colors = ['#76eaff','#ff9471','#b8ed7d'];
  const names = ["루카","오토","피피","마리나","에다","노라","핀","브람","리프","로제","민트","벨"];
  const things = {
    road:["계단","바위를 오르는 길에 등불 달린 나무 계단을 놓으세요."],
    bridge:["현수교","떨어진 바위턱을 이어 골짜기를 건넙니다."],
    lift:["도르래","사이 바위턱을 거치지 않고 두 층을 바로 오르내립니다."],
    fish:["어시장","아침에 잡은 물고기가 들어옵니다. 곁에 숯불이 있으면…",0,"은비늘 물고기"],
    dry:["건조장","생선을 바람에 말립니다. 아래층에서 열이 닿을지도요.",0,"말린 생선"],
    forge:["대장간","낚싯바늘을 만듭니다. 화로의 열은 위층까지 닿습니다.",1,"낚싯바늘"],
    bakery:["빵집","화덕 냄새에 사람이 모입니다. 가까이에 밀가루가 필요해요.",1,"둥근 빵"],
    loom:["직조 공방","덩굴로 천을 짭니다. 꽃으로 물들일 수 있을 것 같아요.",2,"덩굴 천"],
    mill:["풍차 방앗간","바닷바람으로 밀을 빻습니다. 바람은 위층으로도 붑니다.",2,"하얀 밀가루"],
    garden:["꽃밭","누구나 쉴 수 있는 꽃과 허브 정원.",-1,"들꽃"],
    inn:["선술집","세 일족이 만나는 식탁. 요리 솜씨도 훌륭합니다.",-1,"과실주"],
    homeSea:["조개껍데기 해변","어부들의 집. 물고기를 메고 바위턱을 오릅니다.",0],
    homeFire:["잉걸불 갱도","불지기들의 집. 바위 안쪽에 붉은 광맥이 있습니다.",1],
    homeLeaf:["바람을 짜는 언덕","덩굴 직조공들의 집. 높은 하늘과 바닷바람을 좋아합니다.",2],
    pier:["동쪽 등대","야시장 불빛을 실은 배가 닿는 항구. 이곳에서도 종탑으로 길을 이으세요."],
    bell:["별의 종탑","세 일족이 모여 야시장을 여는 곳."]
  };
  const combos=[
    ['forge','dry',"불티 훈제","화로의 열기가 올라와 생선이 황금색으로 익었어요!",1],
    ['mill','dry',"바람에 말린 생선","돛이 보낸 바람에 지느러미까지 바삭해요.",1],
    ['forge','fish',"잉걸불 꼬치구이","갓 구운 생선을 낚싯바늘 꼬치로 맛봤어요."],
    ['fish','bakery',"물고기 파이","반죽을 꼬리지느러미 모양으로 접었어요."],
    ['fish','loom',"별매듭 투망","그물코가 촘촘해 별도 건질 수 있겠어요."],
    ['forge','loom',"바람 종","쇠 종에 덩굴 끈을 달자 바람이 울리기 시작했어요."],
    ['mill','bakery',"구름 흰빵","갓 빻은 가루가 구름처럼 부풀어요."],
    ['garden','loom',"꽃물 깃발","언덕 꽃을 짜 넣었더니 짠 바람에도 색이 남았어요."],
    ['garden','bakery',"꿀 비스킷","정원에서 온 벌도 화덕을 들여다봤어요."],
    ['garden','mill',"허브 향 병","언덕까지 닿는 갓 빻은 허브 향."],
    ['inn','fish',"갯웅덩이 수프","껍데기 속까지 바다 맛이 나요."],
    ['inn','dry',"여행자 도시락","생선을 얇게 깎아 여행길의 별미를 만들었어요."],
    ['inn','forge',"구리 머그","불에 올릴 수 있는 가벼운 그릇을 만들었어요."],
    ['inn','loom',"세 빛깔 식탁보","어느 일족이든 앉을 수 있는 긴 식탁이에요."],
    ['garden','dry',"꽃차","꽃잎을 말렸더니 뜨거운 물에서 다시 피었어요."],
    ['inn','bakery',"통빵 스튜","그릇까지 먹을 수 있다니 정말이었어요!"]
  ];
  const X=n=>(n%32)*58, Y=n=>-98*(n>>5), at=(c,r)=>r*32+2*c+1;
  const homes=[at(1,0),at(3,2),at(10,4)], peak=at(7,6), pier=at(12,0);
  const fixed={[homes[0]]:'homeSea',[homes[1]]:'homeFire',[homes[2]]:'homeLeaf',[peak]:'bell',[pier]:'pier'};
  const cells=[], nodes=new Set(), edges=[], links={}, paths={};
  function link(a,b,type){
    const e={a,b,type,id:type[0]+a};
    edges.push(e); paths[e.id]=e;
    for(const n of [a,b]) (links[n]??=[]).push(e);
  }
  plots.forEach((row,r)=>{
    row.forEach(([a,b],i)=>{
      for(let c=a;c<=b;c++){
        let n=at(c,r);cells.push(n);
        nodes.add(n-1);nodes.add(n);nodes.add(n+1);
        link(n-1,n,'walk');link(n,n+1,'walk');
      }
      if(i) link(at(row[i-1][1],r)+1,at(a,r)-1,'bridge');
    });
  });
  for(const n of nodes) if(n%2===0){
    if(nodes.has(n+32))link(n,n+32,'road');
    if(nodes.has(n+64))link(n,n+64,'lift');
  }
  const crafts=Object.keys(things).slice(3,11);
  function matches(a,ka,b,kb){
    let dx=Math.abs(X(a)-X(b)),dy=Y(a)-Y(b);
    if(dx>116||Math.abs(dy)>98||a===b)return -1;
    return combos.findIndex(([u,v,,,up])=>(ka===u&&kb===v&&(!up||dy===98))||(ka===v&&kb===u&&(!up||dy===-98)));
  }
  const wish=[
    ['forge',"낚싯바늘을 고치면 먼바다까지 갈 수 있을 텐데."],['dry',"바다 향이 밴 말린 생선을 손주에게도 먹이고 싶어."],
    ['bakery',"물고기 모양 빵도 구울 수 있을까?"],['loom',"찢어지지 않는 그물을 짤 실이 필요해."],
    ['forge',"바다가 보이는 화로에서 쇠를 두드려 보고 싶어."],['inn',"불을 지키고 나면 누군가와 건배하고 싶네."],
    ['forge',"굴뚝 꼭대기에서는 별에 닿을 것 같아!"],['fish',"철판에 올릴 생선이 있었으면 해."],
    ['mill',"이곳 바람이면 큰 날개도 돌아갈 거야."],['garden',"꽃 빛깔로 천을 물들일 수 있다면 멋질 텐데."],
    ['dry',"물고기 깃발을 바람에 날리고 싶어!"],['loom',"바다와 같은 푸른 실로 밤을 짜자."]
  ];
  const voices=[
    "이 바늘로 가장 큰 물고기를 잡아 올게.","이 한 장은 손주 몫으로 남겨 둬야지.","물고기 빵은 꼬리부터 먹어 버렸어!",
    "하룻밤 동안 새 그물을 만들어 볼게.","모루에 바다의 푸른 빛이 비쳐.","오늘 밤에는 불 지킨 이야기를 끝까지 들어 줬어.",
    "불티와 별 중 어느 쪽이 더 높이 닿을까?","오늘 밤은 생선을 통째로 구워 보자.","바닷바람이 밀을 빻는 소리 들리니?",
    "내일은 가장 붉은 꽃으로 물들여 볼게.","봐, 물고기가 하늘을 헤엄치고 있어!","바다의 파란빛을 마침내 실에 담았어."
  ];
  const group=p=>p.id>>2;
  const cost=(s,e)=>e.type==='walk'?1:e.type==='road'?(s.roads[e.id]?1.85:6.5):s.roads[e.id]?(e.type==='bridge'?(X(e.b)-X(e.a))/66:2.35):Infinity;
  function initial(){
    return {version:1,time:0,clock:0.31,day:1,buildings:{},roads:{},traffic:{},flags:{},recipes:{},friends:{},journal:[],people:[],market:null,cleared:false,seed:821,history:[],intro:0};
  }
  class Game{
    constructor(data,emit){
      this.s=data||initial(); this.emit=emit||(()=>{});
      this.resetRoutes();
      if(!data){
        for(let i=0;i<12;i++)if(i%4!==3)this.spawn(i);
        // 夜明け前から歩いてもらい、開幕のふみあとも実際の移動で刻む。
        for(let i=0;i<460;i++)this.tick(.08,true);
        this.s.clock=.315;
      }
    }
    spawn(id){
      let n=homes[id>>2];
      this.s.people.push({id,n,next:null,via:null,t:0,to:n,dir:1,delay:(id%4)*2.2,action:'idle',goods:'',talk:0,turn:0,visits:0});
    }
    rand(){let s=this.s; s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0; return s.seed/4294967296}
    resetRoutes(){
      this.cache={}; this.safe=new Set([peak]);
      for(const n of this.safe)for(const e of links[n])if(e.type==='walk'||this.s.roads[e.id])this.safe.add(e.a+e.b-n);
      this.pairs=[];
      const b=this.s.buildings;
      for(const a in b)for(const j in b)if(+j>+a){
        const k=matches(+a,b[a].kind,+j,b[j].kind);
        if(k>=0)this.pairs.push({a:+a,b:+j,k});
      }
    }
    route(to,paved=false){
      const key=paved?'p'+to:to;
      if(this.cache[key])return this.cache[key];
      let dist={[to]:0},step={},open=[to];
      while(open.length){
        let i=open.pop();
        for(const e of links[i]){
          if(paved&&e.type==='road'&&!this.s.roads[e.id])continue;
          let j=e.a+e.b-i,d=dist[i]+cost(this.s,e);
          if(d<(dist[j]??Infinity)){dist[j]=d; step[j]=e; open.push(j)}
        }
      }
      return this.cache[key]={step,dist};
    }
    connected(){return homes.map(n=>this.safe.has(n))}
    menu(){
      // 同じ名物が別の通りにあれば、どこからでも出荷できる。
      const ids=new Set();
      for(const {a,b,k} of this.pairs)if(this.s.recipes[k]&&this.safe.has(a)&&this.safe.has(b)&&this.s.buildings[a].worked&&this.s.buildings[b].worked)ids.add(k);
      return [...ids];
    }
    ready(){let s=this.s;return Object.keys(s.flags).length===3&&this.menu().length>=4&&this.safe.has(pier)&&this.connected().every(Boolean)}
    log(n,text,type='memo',who=null){
      let s=this.s;
      s.journal.unshift({n,text,day:s.day,type,who});
      if(s.journal.length>90)s.journal.pop();
      this.emit('memo',n,text,type);
    }
    kind(n){return fixed[n]||this.s.buildings[n]?.kind}
    can(kind,n){
      const s=this.s,e=paths[n];
      if(s.market)return "야시장 동안에는 목수도 잠깐 쉬어요.";
      if(kind==='remove')return (e?s.roads[n]:s.buildings[n])?'':fixed[n]?"일족의 집, 등대, 종탑은 남겨 두세요.":"철거할 건물이나 길을 고르세요.";
      if(['road','lift','bridge'].includes(kind)){
        if(e?.type!==kind)return {road:"위아래 바위턱을 잇는 점선에 맞추세요.",bridge:"바위턱 사이 점선에 맞추세요.",lift:"두 층을 잇는 점선에 맞추세요."}[kind];
        if(s.roads[n])return "여기에는 이미 길이 있어요.";
        if(kind==='road'&&[n.slice(1),+n.slice(1)-32].some(a=>s.roads['l'+a]))return "여기는 도르래가 다니는 자리예요.";
        if(kind==='lift'&&['r'+e.a,'r'+(e.a+32),'l'+(e.a-32),'l'+(e.a+32)].some(j=>s.roads[j]))return "가운데 길과 겹쳐요.";
        return '';
      }
      if(!cells.includes(n)||!crafts.includes(kind))return "초록 표시가 있는 바위턱에 맞추세요.";
      if(this.kind(n))return "여기에는 "+things[this.kind(n)][0]+" 시설이 이미 있어요.";
      return '';
    }
    build(kind,n,undo=false,dreamer=null){
      let s=this.s,b=s.buildings,roads=s.roads,e=paths[n];
      if(this.can(kind,n))return false;
      const old=e?roads[n]:b[n];
      if(!undo){s.history.push({n,old}); if(s.history.length>80)s.history.shift()}
      if(kind==='remove'){delete (e?roads:b)[n];}
      else if(e)roads[n]=true;
      else b[n]={kind,visits:0,worked:null,guest:null,variant:0,decor:false};
      this.resetRoutes();
      for(let p of s.people){
        if(p.via===n&&e&&kind==='remove'){
          if(p.t>=.5)p.n=p.next;
          p.next=p.via=null;p.t=0;
        }
        if(p.ship?.from===n&&kind==='remove')p.ship=null;
        if(p.plan?.n===n&&kind==='remove')p.plan=null;
        if(p.to===n&&kind==='remove'){p.to=homes[group(p)];p.delay=0;p.goods='';p.ship=null}
      }
      if(!e&&kind!=='remove'){
        const c=things[kind][2], near=this.route(n).dist;
        // 初めて訪れる仕事場へ職人とよその客を送り出す。
        for(let role=0;role<2;role++){
          const pool=s.people.filter(p=>!p.lantern&&(c<0?group(p)===(role?1:0):role?group(p)!==c:group(p)===c));
          const rank=p=>near[p.n]+(b[p.to]&&!b[p.to].visits?32:0)+(p.id%4===2&&!role?15:0)+(p.goods?6:0);
          const p=pool.sort((a,b)=>rank(a)-rank(b))[0];
          p.to=n;p.delay=0;p.goods='';p.ship=null;p.invite=true;
        }
        // 絵を見せてくれた本人には、場所を変えても完成を知らせる。
        const guest=s.people.find(p=>p.id===dreamer);
        if(guest){
          guest.plan={n,kind};
          if(!guest.lantern)Object.assign(guest,{to:n,delay:0,goods:'',ship:null,invite:true});
        }
      }
      if(e&&kind!=='remove'){
        // 通行中に階段が完成しても、現在の区間から恩恵を受ける。
        const near=this.route(e.a).dist;
        if(!s.people.some(p=>p.via===n)){
          const p=s.people.slice().sort((a,b)=>near[a.n]+(a.invite?18:0)-near[b.n]-(b.invite?18:0))[0];
          if(!p.lantern&&!p.ship&&!p.invite&&near[p.n]<6){p.to=e.b;p.delay=0}
        }
      }
      this.emit(undo?'undo':kind==='remove'?'remove':'build',n,kind);
      return true;
    }
    undo(){
      if(this.s.market)return;
      const h=this.s.history.pop();if(!h)return;
      if(this.build(h.old?(paths[h.n]?.type||h.old.kind):'remove',h.n,true)&&h.old&&!paths[h.n])this.s.buildings[h.n]=h.old;
    }
    pos(p){
      let n=p.n,j=p.next??n,x=X(n),y=Y(n),t=p.t,e=paths[p.via];
      x+=(X(j)-x)*t;y+=(Y(j)-y)*t;
      if(e?.type==='road'&&this.s.roads[p.via]){
        const u=(n===e.a?t:1-t);
        x+=slope(e)*((u-.5)*46)*Math.min(1,u*9,(1-u)*9);
      }
      if(e?.type==='bridge')y+=Math.sin(t*Math.PI)*9;
      if(!p.via&&(n%2||this.s.market)){
        if(this.s.market&&p.atMarket)x+=(p.id%4-1.5)*23;
        else{
          const party=this.s.people.filter(q=>q.n===n&&!q.via);
          x+=(party.indexOf(p)-(party.length-1)*.5)*Math.min(17,78/party.length);
        }
      }
      if(p.via&&p.action==='climb')x+=(p.id%2?1:-1)*3;
      return {x,y};
    }
    imagine(p){
      let [kind,quote]=wish[p.id],s=this.s, best=-Infinity,n=null;
      const buildings=Object.entries(s.buildings);
      for(const a of cells){
        if(this.kind(a))continue;
        let score=-this.route(p.to).dist[a]*.25-this.route(p.n).dist[a];
        for(const [j,b] of buildings){
          let k=matches(a,kind,+j,b.kind);
          if(k>=0&&!s.recipes[k])score+=8;
        }
        if(score>best){n=a;best=score}
      }
      if(n!==null&&buildings.some(([,b])=>b.kind===kind)){
        // 思い描いた施設がある時は、近場の新しい組み合わせを夢見る。
        let score=-Infinity;
        for(const [j,b] of buildings)for(const k of crafts)for(const a of cells){
          if(this.kind(a))continue;
          const i=matches(a,k,+j,b.kind); if(i<0||s.recipes[i])continue;
          const pt=-this.route(p.n).dist[a]+(things[k][2]===group(p)?2:0)+((i+p.id)%5)*.68;
          if(pt>score){score=pt;n=a;kind=k;quote="저 "+things[b.kind][0]+"의 "+(combos[i][4]?(combos[i][0]===k?"아래":"위"):"곁")+"에 "+things[k][0]+" 시설이 있다면…"}
        }
      }
      return n===null?{n:homes[group(p)],kind:null,quote:"우리 집에서 어디까지 불빛이 보일까?"}:{kind,n,quote};
    }
    choose(p){
      let s=this.s,g=group(p),h=homes[g],b=s.buildings;
      if(s.market){p.to=at(6+g,6);return}
      p.turn++;
      if(p.plan&&!p.lantern&&p.n!==p.plan.n){p.to=p.plan.n;p.goods='';p.invite=true;return}
      // 相性のよい施設を見つけたら、作った品を実際に持ち寄る。未発見の名物を優先。
      if(p.goods&&b[p.n]?.worked&&!p.delivered){
        let options=this.pairs.filter(v=>(v.a===p.n||v.b===p.n)&&b[v.a].worked&&b[v.b].worked);
        const score=v=>(s.recipes[v.k]?10:0)+s.people.filter(q=>q.ship?.k===v.k).length*3+((v.k+p.turn+p.id)%7)*.3;
        options.sort((a,b)=>score(a)-score(b));
        const pair=options[0];
        if(pair&&(!s.recipes[pair.k]||(p.turn+p.id)%3===0)){
          p.ship={from:p.n,k:pair.k};
          p.to=pair.a+pair.b-p.n;
          return;
        }
      }
      p.delivered=false;
      if(p.goods||p.turn%4===0&&p.n!==h){p.to=h;return}
      let best=-Infinity,to;
      const dist=this.route(p.n).dist;
      for(let k in b){
        let n=+k;if(n===p.n)continue;
        let o=b[k],c=things[o.kind][2],worker=c===g||c===-1;
        let need=(worker?!o.worked:c>=0&&!o.guest);
        let score=this.rand()*12-dist[n]*.37+(need?22:0)+(worker?4:0)+(wish[p.id][0]===o.kind?4:0);
        if(this.pairs.some(a=>(a.a===n||a.b===n)&&!s.recipes[a.k]))score+=8;
        score-=s.people.filter(q=>q.to===n).length*5;
        if(score>best){best=score;to=n}
      }
      if(to!==undefined&&(best>0||p.n===h||p.n===peak)){p.to=to;return}
      let targets=[homes[g===0?1:g===1?(p.turn%3===0?2:0):1],h,peak,at(g===2?8:g===1?4:2,g===2?4:g===1?3:1)];
      if(p.n===h)p.to=targets[p.id%4===2?3:(g===2&&p.turn%3?2:0)];
      else p.to=h;
    }
    arrive(p){
      let s=this.s,g=group(p),n=p.n,o=s.buildings[n],name=names[p.id],h=homes[g];
      const parcel=p.ship;
      p.ship=null;
      p.invite=false;
      p.delay=3+this.rand()*4;p.visits++;
      if(s.market){
        p.atMarket=true;p.action='dance';p.delay=2;p.goods='';return;
      }
      p.action=n===h?'rest':'idle';p.goods='';
      if(p.lantern==='seek'&&n===pier){
        p.lantern='carry';p.to=h;p.delay=2;
        this.log(n,name+"가 동쪽 등대에서 야시장 불빛을 받았다.",'lamp',p.id);
        return;
      }
      if(p.lantern==='carry'&&n===h){
        p.lantern=null;s.flags[g].lit=true;
        this.log(n,name+"가 마을로 가져온 불빛."+clan[g]+"의 집에 깃발이 달렸다.",'lamp',p.id);
        this.emit('special',n,"불빛이 도착했다!");
      }
      if(!o){if(n===h&&p.turn<2)p.delay=1.6;return}
      const [title,,c]=things[o.kind];
      o.visits++;
      if(p.plan?.n===n||(!p.memory&&o.kind===wish[p.id][0])){
        const words=o.kind===wish[p.id][0]?voices[p.id]:"저 바위턱에 "+title+" 시설이 생겨 들를 곳이 늘겠어.";
        p.memory={n,day:s.day,words,title};
        this.log(n,name+"「"+words+"」",'voice',p.id);
        if(p.plan)this.emit('wish',n,name+"「"+words+"」");
        p.plan=null;
      }
      if(o.visits===1){this.log(n,name+"가 처음으로 "+title+"에 들렀다.",'first',p.id);this.emit('float',n,name+" 도착!")}
      let work=c===g||c<0;
      p.action=work?(o.kind==='garden'?'rest':'work'):'talk';
      p.delay=work?8+this.rand()*5:5+this.rand()*3;
      if(work)o.worked={id:p.id};
      else o.guest={id:p.id};
      if(o.worked)p.goods=o.kind;
      if(o.worked&&o.guest&&c>=0&&!s.flags[c]){
        const visitor=names[o.guest.id],owner=names[o.worked.id];
        s.flags[c]={n,title,visitor,owner};
        this.spawn(4*c+3);
        Object.assign(s.people.at(-1),{to:pier,delay:0,lantern:'seek'});
        this.log(n,owner+"의 "+things[o.kind][3]+" 물건을 "+visitor+"가 받았다."+clan[c]+"가 가게를 열기로 했다. "+names[4*c+3]+" 합류!",'flag',p.id);
      }
      for(const {a,b,k} of this.pairs){
        if(!parcel||parcel.k!==k||parcel.from+n!==a+b||!s.buildings[a].worked||!s.buildings[b].worked)continue;
        p.delivered=true;
        if(s.recipes[k]){
          s.recipes[k].trips++;
          if(s.recipes[k].trips%4===2)this.emit('special',n,combos[k][2]);
          continue;
        }
        s.recipes[k]={a,b,by:name,trips:1};
        this.log(n,name+"가 배달한 "+things[s.buildings[parcel.from].kind][3]+"로 「"+combos[k][2]+"」 완성"+combos[k][3],'recipe',p.id);
        this.emit('pair',a,b,k);
      }
    }
    festival(){
      let s=this.s;
      if(!this.ready()||s.market)return false;
      s.market={time:0,show:0,menu:this.menu()};
      for(const p of s.people){p.delay=0;p.talk=0;p.ship=null;p.delivered=false;p.lantern=null;p.to=at(6+group(p),6);p.goods=['fish','forge','loom'][group(p)]}
      this.log(peak,"종이 울린다. 모두 별의 광장으로 향하기 시작했다.",'bell');
      return true;
    }
    finish(){
      this.s.market=null;this.s.clock=.84;
      for(const f of Object.values(this.s.flags))f.lit=true;
      for(const p of this.s.people){p.atMarket=false;p.delay=(p.id%4)*.65;p.to=homes[group(p)]}
    }
    tick(dt,warm=false){
      const s=this.s, m=s.market;
      s.time+=dt;
      if(!m){s.clock+=dt/190;if(s.clock>=1){s.day++;s.clock--}}else{
        m.time+=dt;
        if(!m.show&&s.people.every(p=>p.atMarket)){m.show=.001;this.emit('show',peak)}
        if(m.show){
          m.show+=dt;
          if(m.show>=13&&!m.end){m.end=true;s.cleared=true;this.log(peak,"야시장 광장. 바다와 불과 덩굴의 불빛이 하나가 되었다.",'end')}
        }
      }
      const d=dt*(m?2.1:1);
      for(const edge of Object.values(s.traffic))edge.heat*=Math.pow(.5,dt/82);
      for(let p of s.people){
        if(p.talk>0)p.talk-=d;
        if(p.atMarket){p.action='dance';continue}
        if(p.delay>0){p.delay-=d;continue}
        if(!p.via){
          if(p.n===p.to&&(m||p.plan?.n===p.n)){
            this.arrive(p);
            continue;
          }
          if(p.n===p.to)this.choose(p);
          let e=this.route(p.to,!!m&&this.safe.has(p.n)).step[p.n];
          if(!e){p.to=homes[group(p)];p.delay=.25;continue}
          p.via=e.id;p.next=e.a+e.b-p.n;p.t=0;
          if(X(p.next)!==X(p.n))p.dir=Math.sign(X(p.next)-X(p.n));
        }
        const e=paths[p.via],built=s.roads[p.via];
        p.action=e.type==='road'&&!built?'climb':e.type==='lift'?'idle':'walk';
        if(e.type==='road'&&built)p.dir=(p.n===e.a?1:-1)*slope(e);
        const f=d/(cost(s,e)*1.16);
        p.t+=f;
        let tr=s.traffic[e.id]??={heat:0,total:0};
        tr.heat+=f;
        if(p.t>=1){
          tr.total++;p.n=p.next;p.next=p.via=null;p.t=0;
          if(p.n===p.to)this.arrive(p);
          if(!m&&!warm){
            let other=s.people.find(q=>q!==p&&q.n===p.n&&!q.via&&group(q)!==group(p)&&q.talk<=0);
            if(other){
              let key=[p.id,other.id].sort().join('-');
              if(!s.friends[key]){
                s.friends[key]=s.day;
                p.talk=other.talk=2.6;p.delay=Math.max(p.delay,2.6);other.delay=Math.max(other.delay,2.6);
                if(p.action==='walk'||p.action==='climb')p.action='talk';
                this.log(p.n,names[p.id]+"와 "+names[other.id]+"가 "+(this.kind(p.n)?things[this.kind(p.n)][0]+"에서 ":"길에서 ")+"처음 인사를 나눴다.",'meet',p.id);
                this.emit('heart',p.n);
              }
            }
          }
        }
      }
    }
  }
  function slope(e){return ((e.a>>1)+(e.a>>5))%2?1:-1}
  return {Game,plots,clan,colors,names,things,combos,X,Y,at,homes,peak,pier,fixed,cells,nodes,edges,paths,crafts,matches,group,slope,cost};
})();
if(typeof module!=='undefined')module.exports=Town;
