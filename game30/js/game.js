// 全ての命令はここを通る。描画・保存・時計とは独立して一月ずつ解決。
globalThis.Reign=class Reign {
  constructor(save=null, previous=null){
    const chapter=save?.chapter||(previous?2:1);
    this.f=new Field(chapter);
    this.events=[];
    this.moves=[];
    if(save){this.s=save;return}
    const layout=chapter===1?Era.japan:Era.asia;
    const stats={built:0,recruits:0,orders:0,captured:0,lost:0,dead:0,trade:0,aiBuilt:0,aiOrders:0,aiWar:0,invaded:0,auto:0};
    const s=this.s={chapter,turn:0,elapsed:previous?.s.elapsed||0,outcome:'',next:1,
      autodef:false,owners:layout.map(a=>a[3]),g:layout.map(a=>a[4]),armies:[],plots:{},raised:[],
      bank:{},stats,history:[],trade:{},ally:'',legacy:null};
    for(const h of new Set(s.owners)){
      s.bank[h]={gold:h==='oda'?360:h==='ming'?480:140,food:h==='oda'?500:240};
    }
    if(previous){
      const old=previous.s, inc=previous.income(),total=previous.strength();
      s.legacy={...inc,plots:previous.count(),troops:total,turns:old.turn,domestic:old,
        raised:Math.min(30,previous.count('barracks')*5),stats:old.stats};
      s.g[0]=total;
      s.bank.oda={...old.bank.oda};
      s.history=[...old.history];
    }
    // 既存の城下。空き地や街道は実際のタイルから選ぶ。
    const initial=chapter===1?[[0,'market'],[0,'farm'],[1,'farm'],[2,'market'],[6,'farm'],[8,'market'],[12,'farm']]:
      [[0,'port'],[2,'market'],[5,'barracks'],[7,'market'],[9,'port'],[3,'farm'],[14,'farm'],[16,'barracks'],[1,'port']];
    for(const [i,kind] of initial){
      const best=this.sites(i,kind)[0];
      if(best)s.plots[best.key]=kind;
    }
    this.log(chapter===1?"덴쇼 10년 5월, 혼노지는 평온했다.":"천하를 통일했다. 이제 바다 너머로.");
  }
  get asia(){return this.s.chapter===2}
  get cash(){return this.s.bank.oda}
  get date(){const m=this.s.elapsed+4;return (1582+Math.floor(m/12))+"년 "+(m%12+1)+"월"}
  log(msg,key=null,type='info'){
    const e={msg,key,type};
    this.events.push(e);
    this.s.history.unshift({...e,date:this.date,chapter:this.s.chapter});
    this.s.history.length=Math.min(this.s.history.length,60);
  }
  town(i){return this.f.tiles[this.f.towns[i].key]}
  name(i){return this.f.towns[i].name}
  own(i){return this.s.owners[i]==='oda'}
  lord(key){return this.s.owners[this.f.tiles[key].region]}
  cities(h='oda'){return this.s.owners.flatMap((v,i)=>v===h?[i]:[])}
  troops(h='oda'){return this.s.armies.filter(a=>a.h===h)}
  strength(h='oda'){return this.cities(h).reduce((n,i)=>n+this.s.g[i],0)+this.troops(h).reduce((n,a)=>n+a.n,0)}
  friend(h,j){return h===j||!!this.s.ally&&((h==='oda'&&j===this.s.ally)||(j==='oda'&&h===this.s.ally))}
  target(a){return a.route.at(-1)??a.k}
  warnings(i=null,h='oda'){
    return this.s.armies.filter(a=>{
      const j=this.f.tiles[this.target(a)].town;
      return j!=null&&(i==null||j===i)&&this.s.owners[j]===h&&!this.friend(a.h,h);
    });
  }
  count(kind='',h='oda',i=null){
    return Object.entries(this.s.plots).filter(([k,v])=>(!kind||v===kind)&&this.lord(k)===h&&(i==null||this.f.tiles[k].region===i)).length
  }
  yieldAt(t,kind){
    switch(kind){
      case 'farm':return t.type==='river'||t.water?45:t.type==='plain'?32:20;
      case 'market':return t.byRoad||t.distance<=1.5?24:13;
      case 'barracks':return t.type==='forest'||t.distance<=1.5?16:9;
      case 'port':return 25;
    }
  }
  sites(i,kind){
    if(kind==='port'&&(!this.asia||this.count(kind,this.s.owners[i],i)))return [];
    return this.f.tiles.filter(t=>t.region===i&&t.distance<=3.65&&t.town==null&&!this.s.plots[t.key]&&
      !this.s.armies.some(a=>a.k===t.key)&&t.type!=='mountain'&&(kind!=='port'||t.shore))
      .sort((a,b)=>this.yieldAt(b,kind)-this.yieldAt(a,kind)||a.distance-b.distance);
  }
  build(i,kind,k){
    const s=this.s,h=s.owners[i],b=s.bank[h],price=Era.facilities[kind][1];
    if(b.gold<price||!this.sites(i,kind).some(t=>t.key===k))return false;
    s.plots[k]=kind;b.gold-=price;
    if(h==='oda'){
      s.stats.built++;
      this.log(this.name(i)+": "+Era.facilities[kind][0]+" 완공",k,'build');
    }else s.stats.aiBuilt++;
    return true;
  }
  partners(){return Object.keys(this.s.trade)}
  capacity(){return Math.min(3,this.count('port'))}
  income(h='oda'){
    const s=this.s,player=h==='oda',bases=this.cities(h).length;
    let gold=bases*(this.asia?16:6),food=bases*(this.asia?24:8);
    if(player&&s.legacy&&this.own(0)){gold+=s.legacy.gold;food+=s.legacy.food}
    for(const [k,v] of Object.entries(s.plots)){
      if(this.lord(k)!==h)continue;
      if(v==='farm')food+=this.yieldAt(this.f.tiles[k],v);
      if(v==='market'||v==='port')gold+=this.yieldAt(this.f.tiles[k],v);
    }
    if(player){
      gold+=this.partners().length*65+(s.trade.ming?95:0);
      if(s.trade.viet)food+=170;
    }else if(s.trade[h])gold+=30;
    return {gold,food};
  }
  draft(i){
    const h=this.s.owners[i],b=this.s.bank[h];
    const bonus=Object.entries(this.s.plots).reduce((n,[k,v])=>
      n+(this.f.tiles[k].region===i&&v==='barracks'?this.yieldAt(this.f.tiles[k],v):0),0);
    const abroad=this.asia;
    const n=(abroad?32:30)+bonus+(h==='oda'&&this.s.trade.joseon?12:0)+(i===0&&this.own(0)&&abroad?this.s.legacy.raised:0);
    const gold=abroad?265:80,food=abroad?380:95;
    return {gold,food,n,ok:!this.s.raised.includes(i)&&b.gold>=gold&&b.food>=food};
  }
  recruit(i){
    const {gold,food,n,ok}=this.draft(i);
    if(!ok)return false;
    const h=this.s.owners[i],b=this.s.bank[h];
    this.s.g[i]+=n;b.gold-=gold;b.food-=food;this.s.raised.push(i);
    if(h==='oda'){this.s.stats.recruits++;this.log(this.name(i)+": "+(n*100).toLocaleString()+"명 모집",this.town(i).key,'build')}
    return true;
  }
  routes(h){
    const danger=new Map();
    for(const a of this.s.armies)if(a.h!==h){
      if(this.friend(h,a.h)){danger.set(a.k,Infinity);continue}
      danger.set(a.k,5);
      if(!a.route.length)for(const p of this.f.tiles[a.k].around)danger.set(p.key,Math.max(2,danger.get(p.key)||0));
    }
    let sea=this.asia?1.85:1.55;
    if(this.asia&&this.count('port',h))sea=1.2;
    if(h==='oda'&&this.s.trade.ryukyu)sea*=.5;
    return {danger,sea};
  }
  budget(h){return (this.asia?4.8:6)+(h==='oda'&&this.s.trade.mongol?2:0)}
  range(k,h='oda',n=0){
    const r=this.routes(h),budget=this.budget(h)*(this.s.bank[h].food<this.rations(n) ? .5 : 1),d=new Map([[k,0]]),q=[k];
    for(let i=0;i<q.length;i++){
      const t=this.f.tiles[q[i]];
      if(t.key!==k&&(t.town!=null||r.danger.has(t.key)))continue;
      for(const p of t.around){
        const g=d.get(t.key)+this.f.step(t,p,r.sea);
        if((g<=budget||t.key===k)&&g<(d.get(p.key)??Infinity)){d.set(p.key,g);q.push(p.key)}
      }
    }
    return d;
  }
  // 月ごとに使える移動力を区切る。端数は繰り越さず、最低一歩は進む。
  leg(k,route,h,food=Infinity,n=0){
    const sea=this.routes(h).sea,need=this.rations(n);
    let left=this.budget(h)*(food<need ? .5 : 1),i=0;
    for(const j of route){
      left-=this.f.step(this.f.tiles[k],this.f.tiles[j],sea);
      if(left<0&&i)break;
      i++;k=j;
    }
    return i;
  }
  eta(a){
    let k=a.k,r=a.route,months=0;
    while(r.length){
      const take=this.leg(k,r,a.h,months===0?this.s.bank[a.h].food:Infinity,a.n);
      months++;k=r[take-1];r=r.slice(take);
    }
    return months;
  }
  rations(n){return Math.ceil(n*(this.asia ? .52 : .19))}
  preview(k,to,n,h='oda'){
    const t=this.f.tiles[to],j=t.town;
    const f=this.s.armies.find(a=>a.k===to);
    const owner=j!=null?this.s.owners[j]:f?.h;
    if(owner&&owner!==h&&this.friend(owner,h))return null;
    const route=this.f.path(k,to,this.routes(h));
    if(!route.length)return null;
    const a={h,n,k,route};
    const enemy=owner&&!this.friend(owner,h);
    const defenders=(f?.n||0)+(this.s.g[j]||0);
    const defense=enemy?defenders*this.protection(t):0;
    return {route,enemy,owner,defenders,defense,eta:this.eta(a),first:this.leg(k,route,h,this.s.bank[h].food,n)};
  }
  march(k,to,n){
    const s=this.s,i=this.f.tiles[k].town;
    const field=s.armies.find(a=>a.k===k);
    if(field&&i!=null)return false;
    const h=i==null?field?.h:s.owners[i],available=field?.n??s.g[i]-1;
    if(!h||!Number.isInteger(n)||n<1||n>available||field&&n!==field.n)return false;
    const p=this.preview(k,to,n,h);
    if(!p)return false;
    if(h==='oda'&&p.enemy&&s.trade[p.owner])this.cancel(p.owner);
    if(field)field.route=p.route;
    else {
      s.g[i]-=n;
      s.armies.push({id:s.next++,h,k,n,route:p.route,base:i});
    }
    if(h==='oda')s.stats.orders++;
    else{
      s.stats.aiOrders++;
      if(p.owner==='oda'){
        s.stats.invaded++;
        this.log(Era.houses[h][0]+": "+this.name(this.f.tiles[to].town)+" 방면으로 진군",to,'danger');
      }
    }
    return true;
  }
  halt(a){
    const i=this.f.tiles[a.k].town;
    if(i!=null){this.s.g[i]+=a.n;this.drop(a)}
    else a.route=[];
  }
  drop(a){this.s.armies=this.s.armies.filter(b=>b!==a)}
  protection(t){return t.town!=null?1.15:t.type==='mountain'?1.5:t.type==='forest'||t.type==='river'?1.3:1.08}
  open(h){
    if(!this.asia||h==='oda'||!this.cities(h).length||this.s.trade[h]||this.capacity()<=this.partners().length||this.cash.gold<150)return false;
    this.cash.gold-=150;this.s.trade[h]=this.s.turn+1;this.s.stats.trade++;
    this.log(Era.houses[h][0]+" 교역 시작. "+Era.houses[h][4]+" 도착.");
    return true;
  }
  pact(h){
    if(!this.s.trade[h]||this.s.trade[h]>this.s.turn||this.cash.gold<320||this.s.ally)return false;
    this.cash.gold-=320;this.s.ally=h;
    this.log(Era.houses[h][0]+" 동맹 체결");
    for(const a of [...this.s.armies]){
      const target=this.s.owners[this.f.tiles[this.target(a)].town];
      if(target&&target!==a.h&&this.friend(a.h,target)){
        if(a.h==='oda')this.halt(a);else this.recall(a);
      }
    }
    this.check();return true;
  }
  cancel(h){
    delete this.s.trade[h];
    if(this.s.ally===h)this.s.ally='';
    this.log(Era.houses[h][0]+" 협정 종료");
  }
  recall(a){
    const nearest=this.cities(a.h).sort((i,j)=>this.f.dist(this.town(i),this.f.tiles[a.k])-this.f.dist(this.town(j),this.f.tiles[a.k]))[0];
    if(nearest==null)this.drop(a);
    else if(this.town(nearest).key===a.k)this.halt(a);
    else a.route=this.f.path(a.k,this.town(nearest).key,this.routes(a.h));
  }
  goals(){
    const taken=this.cities().length,overseas=taken-Number(this.own(0));
    const seats=this.f.towns.filter((t,i)=>t.seat&&this.friend('oda',this.s.owners[i])).length;
    return {taken,overseas,seats};
  }
  check(){
    const {taken,overseas,seats}=this.goals();
    if(!taken)this.s.outcome='lost';
    else if(this.asia){
      if(seats>=4&&overseas>=7&&this.own(0))this.s.outcome='won';
    }else if(taken===this.f.towns.length)this.s.outcome='united';
  }


  // 攻撃側が負けると守備は消耗する。守備側は地形で有利。
  duel(a,j,b,t){
    const s=this.s,def=b?b.h:s.owners[j],m=b?b.n:s.g[j],original=a.n;
    if(a.h==='oda'&&s.trade[def])this.cancel(def);
    if(def==='oda'&&s.trade[a.h])this.cancel(a.h);
    const force=m*this.protection(t),win=a.n>force;
    const lost=win?Math.min(original-1,Math.ceil(force*(.29+.44*force/original))):original;
    const damage=win?m:Math.min(m-1,Math.ceil(m*.8*a.n/force));
    a.n-=lost;
    if(b)b.n-=damage;else s.g[j]-=damage;
    if(a.h==='oda')s.stats.dead+=lost;
    if(def==='oda')s.stats.dead+=damage;
    const where=b?Era.terrain[t.type]+": ":this.name(j)+": ";
    if(win){
      if(b)this.drop(b);
      if(!b){
        s.owners[j]=a.h;
        if(a.h==='oda')s.stats.captured++;
        else if(def==='oda')s.stats.lost++;
        else s.stats.aiWar++;
        this.log(Era.houses[a.h][0]+": "+this.name(j)+" 점령"+(a.h==='oda'?" · 손실 "+(lost*100).toLocaleString():''),
          t.key,a.h==='oda'?'capture':def==='oda'?'loss':'world');
        if(!this.cities(def).length){
          for(const x of this.troops(def))this.drop(x);
          if(s.trade[def])this.cancel(def);
        }
        while(this.capacity()<this.partners().length)this.cancel(this.partners().at(-1));
      }else if(a.h==='oda'||def==='oda')this.log(where+(a.h==='oda'?"적군 격파":"수비대 전멸"),t.key,a.h==='oda'?'capture':'loss');
    }else{
      this.drop(a);
      if(a.h==='oda'||def==='oda')this.log(where+(a.h==='oda'?"패퇴. 남은 적 "+((m-damage)*100).toLocaleString()+"명":"적군 격퇴"),t.key,a.h==='oda'?'loss':'capture');
    }
    return win;
  }
  advance(a){
    if(!a.route.length)return;
    const s=this.s,bank=s.bank[a.h];
    const obstacles=s.armies.filter(b=>b.h!==a.h&&this.friend(a.h,b.h)&&a.route.includes(b.k));
    if(obstacles.length&&!obstacles.some(b=>b.k===this.target(a))){
      const alternative=this.f.path(a.k,this.target(a),this.routes(a.h));
      if(alternative.length)a.route=alternative;
    }
    const steps=this.leg(a.k,a.route,a.h,bank.food,a.n);
    bank.food=Math.max(0,bank.food-this.rations(a.n));
    const move={...a,track:[a.k]};
    this.moves.push(move);
    for(let m=0;m<steps;m++){
      const k=a.route[0],t=this.f.tiles[k],j=t.town;
      const other=s.armies.find(b=>b.k===k&&b!==a);
      if((j!=null&&s.owners[j]!==a.h&&this.friend(a.h,s.owners[j]))||
         (other&&other.h!==a.h&&this.friend(a.h,other.h))){
        if(a.h==='oda'){
          this.halt(a);this.log("동맹국 영토에 도착해 진군 중단",a.k,'build');
        }else this.recall(a);
        return;
      }
      move.track.push(k);
      if(other&&other.h!==a.h&&!this.duel(a,null,other,t))return;
      if(j!=null&&s.owners[j]!==a.h&&!this.duel(a,j,null,t))return;
      a.k=k;a.route.shift();
      if(j!=null){
        s.g[j]+=a.n;this.drop(a);return;
      }
      if(other&&other.h===a.h){
        other.n+=a.n;this.drop(a);return;
      }
      // 待機している軍は隣を通る敵を自動で迎撃する。
      const guard=s.armies.find(b=>!b.route.length&&!this.friend(a.h,b.h)&&t.around.includes(this.f.tiles[b.k]));
      if(guard&&!this.duel(a,null,guard,this.f.tiles[guard.k]))return;
      if(!a.route.length&&a.h==='oda')this.log("포진 완료. 주변 적을 자동으로 요격",k,'build');
    }
  }
  council(h,index){
    const s=this.s,asia=this.asia,major=h==='ming',b=s.bank[h],own=this.cities(h);
    if(!own.length)return;
    const t=s.turn,pace=major?2:asia?3:7;
    if((t+index)%pace===0){
      const city=own.slice().sort((i,j)=>this.count('',h,i)-this.count('',h,j))[0];
      const kind=['market','farm','barracks'][Math.floor((t+index)/pace)%3];
      if(this.count('',h,city)<(asia?6:3)){
        const site=this.sites(city,kind)[0];
        if(site)this.build(city,kind,site.key);
      }
    }
    const under=this.warnings(null,h).map(a=>this.f.tiles[this.target(a)].town);
    const danger=i=>under.includes(i);
    if(asia||t%3===0){
      const cap=i=>asia?(this.f.towns[i].seat?380:220):100;
      const needs=own.filter(i=>s.g[i]<cap(i)).sort((i,j)=>s.g[i]-s.g[j]-200*(+danger(i)-+danger(j)));
      for(const i of needs.slice(0,major?2:1)){
        const n=asia?22+Math.min(18,6*this.count('barracks',h,i)):5;
        if(b.gold>=n*2&&b.food>=n*2){s.g[i]+=n;b.gold-=n*2;b.food-=n*2}
      }
    }
    for(const a of this.troops(h)){
      if(!a.route.length)this.recall(a);
    }
    if(!asia&&(t<5||this.warnings().length>=1||t%4!==1))return;
    if(asia&&(t+index)%(major?3:4))return;
    if(this.troops(h).length>=(major?4:1))return;
    let best=-Infinity,order=null;
    for(const i of own){
      if(s.armies.some(a=>a.k===this.town(i).key)||danger(i))continue;
      const n=Math.floor(s.g[i]*(asia ? .7 : .5));
      if(n<(asia?70:27))continue;
      for(let j=0;j<s.g.length;j++){
        if(this.friend(h,s.owners[j])||this.warnings(j,s.owners[j]).some(a=>a.h===h))continue;
        const d=this.f.dist(this.town(i),this.town(j));
        if(d>(asia?42:23)||(!asia&&this.own(j)&&t<7))continue;
        const rel=n/(s.g[j]+10),player=this.own(j);
        if(rel<(asia ? .78 : .9))continue;
        const score=Math.min(2.5,rel)*22-d+(player&&asia?11:0)+(this.f.towns[j].seat?5:0)-
          (player&&s.trade[h]?22:0);
        if(score>best){order=[this.town(i).key,this.town(j).key,n];best=score}
      }
    }
    if(order)this.march(...order);
  }
  // 侵攻中の城だけ、命令後に余った資金で不足兵を一回ずつ補う。
  defend(){
    if(!this.asia||!this.s.autodef)return;
    const warnings=this.warnings().sort((a,b)=>this.eta(a)-this.eta(b));
    for(const a of warnings){
      const i=this.f.tiles[this.target(a)].town;
      const enemy=this.warnings(i).reduce((sum,b)=>sum+b.n,0);
      if(this.s.g[i]*1.15<enemy&&this.recruit(i))this.s.stats.auto++;
    }
  }
  end(){
    const s=this.s;
    if(s.outcome)return;
    this.events=[];this.moves=[];
    this.defend();
    s.turn++;s.elapsed++;s.raised=[];
    for(const a of [...s.armies])if(s.armies.includes(a))this.advance(a);
    for(const [h,b] of Object.entries(s.bank)){
      const {gold,food}=this.income(h);
      b.gold+=gold;b.food+=food;
    }
    this.check();
    if(!s.outcome){
      Object.keys(s.bank).forEach((h,i)=>{if(h!=='oda')this.council(h,i)});
    }
    this.check();
  }
}
