'use strict';
const $=id=>document.getElementById(id),number=n=>(n*100).toLocaleString('ko-KR');
const map=new Atlas($('land')),ui={title:true,key:null,mode:'view',hover:null};
const icon=i=>'<svg aria-hidden="true"><use href="#'+i+'"/></svg>';
const btn=(act,label,cls='',off=false)=>'<button data-act="'+act+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>';
const rule='<div class="rule"></div>',row=(a,b)=>'<div class="line"><span>'+a+'</span><b>'+b+'</b></div>';
const portrait=h=>'<img src="portraits/'+h+'.svg" alt="'+Era.houses[h][1]+'">';
const back=()=>btn('back',"‹ 돌아가기",'flat');
let g,saveOK=true,mute=false,toastTimer,drag=null,dialog='',tween=null;
let memory=null;
const prefix='tenkai1582.1.';
function read(key){
  try{return JSON.parse(localStorage.getItem(prefix+key))}catch{return null}
}
function store(key,object){
  try{localStorage.setItem(prefix+key,JSON.stringify(object))}catch{saveOK=false}
}
function save(){if(!ui.title&&!memory)store('save',g.s)}
function play(id){if(!mute)Sound.play(id)}
function toast(msg,duration=2450){
  clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=!msg;
  toastTimer=setTimeout(()=>$('toast').hidden=true,duration);
}
function flash(k,loss=false){map.flash.push({k,time:performance.now(),loss});map.dirty=true}
function closeDialog(){
  $('veil').hidden=true;dialog='';$('hint').hidden=true;
}
function show(id,title,content,large=false,lock=false){
  dialog=id;$('hint').hidden=true;$('veil').hidden=false;
  $('modal').className='panel'+(large?' large':'');
  $('modal').innerHTML=(title?'<div class="line"><h2>'+title+'</h2>'+(lock?'':btn('close','✕','flat'))+'</div>'+rule:'')+content;
  $('modal').scrollTop=0;
}
function title(){
  tween=null;closeDialog();ui.title=true;ui.mode='view';ui.key=null;ui.hover=null;
  $('hud').hidden=true;$('intro').hidden=false;
  $('hint').hidden=true;toast('');
  const old=read('save');
  g=new Reign();map.use(g);cover();
  $('launch').innerHTML=(old?btn('resume',old.outcome==='won'?"결말 보기":"이어서 하기 ›",'hot'):'')+
    btn('start',"새로 시작하기 ›",old?'':'hot');
  Sound.enable(false);
}
function cover(){
  map.angle=-.34;map.focus(g.town(0).key,Math.min(153,innerHeight*.2),innerWidth*.214);
  map.shift(0,innerHeight*.065);
}
function loadGame(s,expand=false){
  tween=null;closeDialog();toast('');ui.title=false;$('intro').hidden=true;$('hud').hidden=false;
  const next=new Reign(s);
  if(g?.s.chapter!==s.chapter)map.use(next);
  else {next.f=g.f;map.g=next;map.anim=null;map.flash=[]}
  g=next;Sound.enable(!mute);Sound.chapter(s.chapter);
  const i=g.own(0)?0:g.cities()[0]??0;
  map.angle=0;
  select(g.town(i).key);
  if(expand){
    map.all();
    tween={x:map.x,y:map.y,z:map.z,time:performance.now()};
    toast("제2부 동아시아편\n일본의 병력과 재화가 하카타에 모였다.",3800);
  }else if(s.chapter===1&&s.turn===0){
    map.focus(ui.key,Math.min(50,innerWidth/38));map.shift(innerWidth*.165,-innerHeight*.089);
  }else map.focus(ui.key,38,50);
  save();outcome();
}
function start(){
  const first=new Reign().s;store('chapter',first);loadGame(first);
}
// 統一時の盤面は読み取り専用で、国内の管理を再び要求しない。
function homeland(){
  closeDialog();tween=null;toast('');
  if(!memory){
    if(!g.s.legacy?.domestic)return;
    memory={g,land:map.land,key:ui.key,x:map.x,y:map.y,z:map.z,angle:map.angle};
    g=new Reign(g.s.legacy.domestic);map.use(g);
    $('hud').classList.add('memory');clearMode();ui.key=null;map.all();
    $('objective').innerHTML="통일 일본 지도 / "+g.date+" 동아시아로 돌아가기 ›";
    $('status').textContent="성을 골라 확대 · 우클릭 드래그로 회전 · Esc로 돌아가기";
  }else{
    const old=memory;memory=null;
    $('hud').classList.remove('memory');
    g=old.g;map.use(g,old.land);map.angle=old.angle;map.x=old.x;map.y=old.y;map.zoom(old.z);
    select(old.key);outcome();
  }
}
function clearMode(mode='view'){
  Object.assign(ui,{mode,plot:null,sites:null,range:null,plan:null,to:null,hover:null,kind:null});
  $('hint').hidden=true;map.dirty=true;
}
function select(k,focus=false){
  clearMode();ui.key=k;
  if(focus){tween=null;map.focus(k,Math.min(46,Math.max(38,map.z)),75)}
  refresh();
}
function here(){return g.f.tiles[ui.key]}
function stationed(k){return g.s.armies.find(a=>a.k===k)}
function destination(k){
  const t=g.f.tiles[k];return t.town!=null?g.name(t.town):Era.terrain[t.type]+" ("+t.x+"·"+t.y+")";
}
function control(){
  const a=stationed(ui.key),i=here().town;
  return {a,i,h:a?.h||g.s.owners[i],n:a?.n??g.s.g[i]};
}
function goalText(){
  const {taken,seats,overseas}=g.goals();
  return g.asia?"<em>동아시아 패권</em> ◆ 주요 수도 "+seats+"/4 · 해외 "+overseas+" / 7 거점"+(g.own(0)?'':" · 일본 탈환"):
    "<em>일본 통일</em> 모든 성 통치 "+taken+' / '+g.f.towns.length;
}
function refresh(){
  if(ui.title)return;
  const s=g.s,inc=g.income();
  $('chapter').textContent=g.asia?"제2부 동아시아":"제1부 일본 통일";
  $('date').textContent=g.date;
  $('funds').innerHTML=[['coin',"금",g.cash.gold,inc.gold],['grain',"군량",g.cash.food,inc.food],['flag',"총병력",number(g.strength())]].map(([id,label,n,d])=>
    '<span>'+icon(id)+'<small>'+label+'</small><b>'+n.toLocaleString()+'</b>'+(d?'<em>+'+d+'</em>':'')+'</span>').join('');
  $('objective').innerHTML=goalText();$('foreign').hidden=!g.asia;
  const warnings=g.warnings().sort((a,b)=>g.eta(a)-g.eta(b));
  $('notices').innerHTML=warnings.slice(0,2).map(a=>btn('warn:'+a.id,'⚠ '+destination(g.target(a))+" 방면 "+number(a.n)+"명 · 약 "+g.eta(a)+"개월 후")).join('')+(warnings.length>2?btn('list',"외 "+(warnings.length-2)+"개 군"): '')+
    (g.asia&&warnings.length?btn('delegate',s.autodef?"방어 모병 · 위임 중":"방어 모병 위임"):'');
  panel();map.dirty=true;
}
function development(i){
  const plots=Object.entries(g.s.plots).filter(([k])=>g.f.tiles[k].region===i);
  if(!plots.length)return "성 주변에 시설을 지을 수 있습니다.";
  let gold=0,food=0,men=0;
  for(const [k,kind] of plots){
    const n=g.yieldAt(g.f.tiles[k],kind);
    if(kind==='barracks')men+=n;
    else if(kind==='farm')food+=n;
    else gold+=n;
  }
  const values=[gold?"금 +"+gold:'',food?"군량 +"+food:'',men?"모병 +"+number(men):''].filter(Boolean);
  return "<small>성 주변 "+plots.length+"개 시설 · "+values.join(" · ")+'</small>';
}
function extra(i){
  const tr=g.warnings(i);
  if(!tr.length)return '';
  return '<p class="bad">'+tr.map(a=>Era.houses[a.h][0]+' '+number(a.n)+"명 · "+g.eta(a)+"개월 후<br>현재 수비 기준 "+(g.s.g[i]*1.15>=a.n?"방어 우세":"방어 열세")).join('<br>')+'</p>';
}
function header(h,name,n,sub=''){
  return '<div class="head">'+portrait(h)+'<div><small>'+Era.houses[h][1]+" · "+sub+'</small><h2>'+name+'</h2>'+icon('flag')+' <strong>'+number(n)+"</strong>명</div></div>";
}
function panel(){
  let html='',status="드래그: 이동 · 휠: 확대·축소 · 우클릭 드래그: 회전";
  const s=g.s,t=here(),{a,i,h,n}=control(),name=i!=null?g.name(i):"야전군";
  const player=h==='oda';
  if(ui.mode==='build'){
    status="금색 테두리 땅에 건설 · 빨간 표시는 최대 효과";
    html='<div class="line"><h3>'+name+" 건설</h3>"+back()+'</div>';
    for(const [id,[label,cost,unit,where]] of Object.entries(Era.facilities)){
      if(id==='port'&&!g.asia)continue;
      const sites=g.sites(i,id),desc=!sites.length?"적합한 땅 없음":id==='port'?"교역 한도 +1 / 금 +25":unit+' +'+[...new Set(sites.map(q=>g.yieldAt(q,id)))].reverse().map(x=>id==='barracks'?number(x):x).join(' / ');
      html+=btn('kind:'+id,'<span><strong>'+label+"</strong> · "+where+'<small>'+desc+"</small></span><em>금 "+cost+'</em>','choice'+(id===ui.kind?' on':''),!sites.length||g.cash.gold<cost);
    }
    html+='<p class="detail">'+(ui.sites.length?"금색 테두리를 클릭하세요. <em>빨간 표지</em>는 최대 효과입니다."+(g.asia?'':"<br>농지와 시장의 월수입은 통일 후에도 이어집니다."):"금이 부족하거나 빈 땅이 없습니다.")+'</p>';
  }else if(ui.mode==='draft'){
    const d=g.draft(i);
    html='<div class="line"><h3>'+name+" 모병</h3>"+back()+'</div>'+rule+
      row("현재 수비 병력",number(n)+"명")+row("늘어날 병력","<em>+"+number(d.n)+"명</em>")+
      row("비용","금 "+d.gold+" · 군량 "+d.food)+
      "<p class=\"detail\">각 성에서 한 달에 한 번 모집할 수 있습니다. 병영을 지으면 한 번에 모집할 수 있는 병력이 늘어납니다.</p>"+
      btn('draft',d.ok?"병력을 "+number(n+d.n)+"명으로 늘리기":s.raised.includes(i)?"이번 달 모병 완료":"금·군량 부족",'wide light',!d.ok);
  }else if(ui.mode==='march'){
    status="성·군·땅을 선택하세요. 하늘색은 이번 달 행동 범위입니다.";
    html='<div class="line"><h3>'+name+" 출진</h3>"+back()+'</div>'+rule;
    if(!a)html+="<div class=\"line\"><b id=\"amount\"></b><small id=\"remain\"></small></div><input type=\"range\" aria-label=\"출진 병력\" id=\"split\" min=\"1\" max=\""+(n-1)+'" value="'+ui.n+'">';
    else html+=row("병력",number(n)+"명");
    html+='<div id="plan"></div>'+btn('targets',"목록에서 목적지 고르기",'wide');
  }else if(a){
    const k=g.target(a),j=g.f.tiles[k].town;
    html=header(h,Era.houses[h][0]+"군",n,a.route.length?"진군 중":"수비 중")+
      '<p>'+(a.route.length?'→ '+destination(k)+" · 약 "+g.eta(a)+"개월 남음":"주변 한 칸에서 적군 자동 요격")+'</p>';
    if(i!=null&&!player)html+='<small>'+g.name(i)+" 수비대는 별도로 "+number(s.g[i])+"명</small>";
    if(player){
      html+='<div class="row">'+(i==null?btn('march',"진로 변경",'light'):'')+
        (a.route.length?btn('halt',i==null?"여기서 수비":"출진 취소"):'')+'</div>';
      if(i!=null)html+=btn('base:'+i,"성의 수비 병력 보기 · "+number(s.g[i])+"명",'wide');
      status="다음 달로 넘어가면 군대가 이동합니다";
    }else if(j!=null&&g.own(j))html+=extra(j)+btn('focus:'+j,"요격 대상이 있는 성으로",'wide light');
    else html+=btn('friends',"아군으로 돌아가기",'wide');
  }else if(i!=null){
    html=header(h,name,n,g.f.towns[i].seat?"◆ 주요 수도":player?"수비병":Era.houses[h][0])+extra(i);
    if(player){
      const hint=!g.asia&&i===1&&g.own(1)&&!g.own(6)?"서쪽 전선입니다. <em>진군</em>을 골라 빨간 표지가 있는 빗추 다카마쓰로 가세요. 출진 병력을 조절할 수 있습니다.":
        !s.turn&&i===0&&!g.asia&&!s.stats.built?"먼저 성 주변에 농지와 시장을 지으세요.<br>서쪽 전선은 <em>히메지</em>입니다.":
        g.asia&&!s.turn&&i===0?"해외 거점 7곳을 차지하고 <em>◆ 주요 수도 5곳 중 4곳</em>을 직접 점령하거나 동맹으로 확보하세요. 바다는 자동으로 건넙니다.":
        (g.f.towns[i].note&&g.f.towns[i].home===h?g.f.towns[i].note+'<br>':'')+development(i);
      html+='<p class="detail">'+hint+'</p><div class="actions row">'+
        btn('build',icon('build')+"건설")+btn('recruit',icon('recruit')+"모병")+btn('march',icon('march')+"진군",'hot',n<2||!!stationed(ui.key))+'</div>';
      if(!g.asia&&i===0&&g.own(1)&&!g.own(6))html+=btn('focus:1',"서부 전선 히메지 선택 ›",'flat wide');
      if(g.asia&&i===0)html+=btn('wealth',"통일로 이어받은 국력 ›",'wide flat');
    }else{
      html+='<p class="detail">'+(g.asia?(s.ally===h?"동맹 중입니다. 서로 침공하지 않습니다.":s.trade[h]?"교역 중입니다. 공격하면 교역이 중단됩니다.":Era.houses[h][4]+" 생산국입니다."):Era.houses[h][4])+'</p>';
      if(s.ally!==h)html+=btn('attack:'+i,"가까운 아군 성에서 출진",'wide hot');
      if(g.asia)html+=btn('talk:'+h,"교역·외교",'wide');
      html+=btn('friends',"아군으로 돌아가기",'wide flat');
    }
  }else{
    const kind=s.plots[t.key],q=t.region;
    html='<h3>'+(kind?Era.facilities[kind][0]+" / ":'')+Era.terrain[t.type]+'</h3><p class="detail">'+
      (q!=null?g.name(q)+" 영토 · ":'')+(t.road?"가도 · ":'')+(t.water?"강가 · ":'')+
      (kind?effect(t,kind):"이동비 "+g.f.step(t,t,g.routes('oda').sea).toFixed(2))+'</p>'+
      (q!=null?btn('focus:'+q,g.name(q)+" 선택",'wide'):'')+btn('friends',"아군으로 돌아가기",'wide flat');
  }
  $('selection').innerHTML=html;
  $('status').textContent=status;
  if(ui.mode==='march'){
    updatePlan();
    if($('split'))$('split').oninput=e=>{ui.n=+e.target.value;ui.range=g.range(ui.key,'oda',ui.n);updatePlan()};
  }
}
function effect(t,kind){
  const n=g.yieldAt(t,kind);
  return kind==='port'?"교역 한도 +1 · 금 +25":Era.facilities[kind][2]+' +'+(kind==='barracks'?number(n):n);
}
function updatePlan(){
  const {a,n}=control();
  if(!a){$('amount').textContent="출진 "+number(ui.n)+"명";$('remain').textContent="남김 "+number(n-ui.n)+"명"}
  ui.plan=ui.to==null?null:g.preview(ui.key,ui.to,ui.n);
  const p=ui.plan;
  let html="<p class=\"detail\">지도에서 목적지를 고르세요.<br>아군 성에서는 합류하고, 성 밖에서는 수비합니다.</p>";
  if(ui.to!=null){
    const k=ui.to;
    if(!p)html="<p class=\"bad\">같은 지점이거나 동맹군이 있는 곳입니다.</p>";
    else{
      const forecast=ui.n>p.defense*1.15?"우세":ui.n>p.defense*.9?"대등":"열세";
      const unit=stationed(k),j=g.f.tiles[k].town;
      html=row('→ '+destination(k),"약 "+p.eta+"개월")+
        (p.enemy?row("적군 "+number(p.defenders)+"명 + 수비 보정",'<span class="'+(forecast==="우세"?'good':'bad')+'">'+forecast+'</span>'):
          '<p>'+(j!=null||unit?"아군과 합류":"도착 후 자동으로 주변 수비")+'</p>')+
        (g.s.trade[p.owner]?"<p class=\"bad\">교역이 종료됩니다</p>":'')+
        "<small>행군 중 매달 군량 "+g.rations(ui.n)+(g.rations(ui.n)>g.cash.food?" / 부족하면 속도 절반":'')+'</small>'+
        btn('go',"진군 결정",'hot wide');
    }
  }
  $('plan').innerHTML=html;map.dirty=true;
}
function construction(kind){
  const i=here().town;
  if(ui.mode!=='build'){clearMode('build');map.focus(ui.key,Math.max(60,Math.min(104,innerHeight/9,innerWidth/13)),110)}
  ui.kind=kind||Object.keys(Era.facilities).find(id=>g.sites(i,id).length&&g.cash.gold>=Era.facilities[id][1])||'farm';
  ui.sites=g.cash.gold<Era.facilities[ui.kind][1]?[]:g.sites(i,ui.kind);
  refresh();
}
function mobilize(to=null){
  const {a,n}=control();
  if(!a&&n<2)return;
  clearMode('march');
  ui.n=a?n:Math.max(1,Math.floor(n*.83));ui.to=to;
  ui.range=g.range(ui.key,'oda',ui.n);
  if(map.z>52)map.focus(ui.key,42,50);
  if(to!=null)fit(ui.key,to);
  refresh();
}
function fit(k,to){
  const a=g.f.tiles[k],b=g.f.tiles[to];
  map.x=(a.x+b.x)/2;map.y=(a.y+b.y)/2;map.basis();
  const [x,y]=map.pos(k),[u,v]=map.pos(to);
  map.zoom(Math.min(56,map.z*(innerWidth-510)/(Math.abs(x-u)+10),map.z*(innerHeight-285)/(Math.abs(y-v)+10)));
  map.shift(120,0);
}

function list(target=false){
  const s=g.s;
  let ids=g.f.towns.map((_,i)=>i);
  if(target)ids=ids.filter(i=>g.town(i).key!==ui.key&&s.owners[i]!==s.ally)
    .sort((a,b)=>g.f.dist(here(),g.town(a))-g.f.dist(here(),g.town(b)));
  const lines=ids.map(i=>{
    const h=s.owners[i],t=g.f.towns[i];
    return btn((target?'to:':'focus:')+i,'<span><strong>'+(t.seat?'◆ ':'')+t.name+'</strong><small>'+
      (g.own(i)?"자국 영토":h===s.ally?"동맹":Era.houses[h][0])+(g.warnings(i).length?" · 교전 중":'')+'</small></span><em>'+number(s.g[i])+"명</em>",'choice');
  }).join('');
  const units=g.troops().filter(a=>!target||a.k!==ui.key).map(a=>btn((target?'join:':'army:')+a.id,
    "<span>제"+a.id+"군 · "+(a.route.length?'→ '+destination(g.target(a)):"수비 중")+'</span>'+number(a.n)+"명",'choice')).join('');
  show(target?'targets':'list',target?"어디로 진군할까요?":"영토와 군단",'<div class="scroll">'+units+'<div class="columns">'+lines+'</div></div>',true);
}
function talks(h){
  const s=g.s,[country,ruler,color,culture,item,benefit]=Era.houses[h];
  const cities=g.cities(h),t=s.trade[h],ally=h===s.ally;
  const enemies=g.warnings(null,h).filter(a=>a.h!=='oda');
  const targets=g.troops(h).map(a=>g.f.tiles[g.target(a)].town).filter(i=>i!=null&&s.owners[i]!==h);
  let html='<div class="head">'+portrait(h)+'<div><small>'+ruler+'</small><h2>'+country+'</h2>'+cities.length+"개 거점 · "+number(g.strength(h))+"명</div></div>"+
    '<p>'+(targets.length?"진군 중 → "+targets.map(i=>g.name(i)).join(", "):'')+
    (enemies.length?" · "+Era.houses[enemies[0].h][0]+"의 침공을 받고 있음":'')+'</p>'+
    row("특산품 · "+item,'<em>'+benefit+'</em>')+"<p class=\"detail\">월 교역 수입은 자국 금 65, 상대국 금 30입니다. 교역만으로는 침공을 막지 못합니다. 교전하거나 나라가 멸망하면 교역이 끝납니다.</p>";
  if(!t){
    const full=g.partners().length>=g.capacity();
    html+=btn('trade:'+h,full?"교역 한도 도달 / 해안에 항구 건설":"교역 시작 · 금 150",'wide light',full||g.cash.gold<150)+
      "<small>교역하면 다음 달부터 동맹을 제안할 수 있습니다.</small>";
  }else{
    html+=rule+"<p>동맹국끼리는 싸우지 않으며 동맹국의 수도도 패권 목표에 포함됩니다. 동맹은 한 나라와만 맺을 수 있습니다.</p>"+
      (ally?"<em>동맹 중</em>":btn('pact:'+h,s.ally?"다른 나라와 동맹 중":s.turn<t?"다음 달부터 동맹 가능":"동맹 맺기 · 금 320",'wide light',!!s.ally||s.turn<t||g.cash.gold<320))+
      btn('cancel:'+h,ally?"동맹과 교역 종료":"교역 종료",'wide');
  }
  show('talk',"교역·외교",html+btn('foreign',"‹ 여러 나라 보기",'flat wide'));
}
function foreign(){
  const s=g.s;
  let html=row("사용 중인 교역 한도",g.partners().length+' / '+g.capacity())+
    "<p class=\"detail\">교역으로 매달 금과 특산품을 얻습니다. 항구를 늘리면 최대 세 나라와 교역할 수 있습니다.</p>";
  for(const h of Object.keys(s.bank)){
    if(h==='oda'||!g.cities(h).length)continue;
    const [label,ruler,,,item,benefit]=Era.houses[h];
    html+=btn('talk:'+h,'<span><strong>'+label+"</strong> · "+ruler+'<small>'+item+" / "+benefit+'</small></span><em>'+
      (h===s.ally?"동맹":s.trade[h]?"교역 중":g.warnings(null,h).length?"교전 중":"협상")+' ›</em>','choice');
  }
  show('foreign',"여러 나라와의 관계",html);
}
function outcome(){
  const s=g.s;
  if(!s.outcome)return;
  const won=s.outcome==='won',united=s.outcome==='united';
  const headline=won?"하늘과 바다에 깃발을":united?"천하 통일":"저무는 깃발";
  const text=won?"배들이 바닷길로 돌아오고, 각국 사절이 아즈치에 모였다.<br>노부나가가 연 바다에 국경을 넘는 시장이 섰다.":
    united?"오우에서 사쓰마까지 하나의 깃발 아래 모였다.<br>노부나가는 하카타 해변에서 먼 서쪽을 바라봤다.":"마지막 성을 잃었다.<br>적군의 화살표를 보고 미리 수비를 갖추자.";
  const c=s.legacy?.stats;
  const record=won||united?"<p>경과 "+s.elapsed+"개월 / 병력 "+number(g.strength())+"명</p>"+
    row("지은 시설",s.stats.built+(c?.built||0)+"개")+
    row("점령한 거점",s.stats.captured+(c?.captured||0)+"곳")+
    (won?row("동맹국",s.ally?Era.houses[s.ally][1]:"홀로 패권을 세움")+row("교역을 시작한 횟수",s.stats.trade+"회"):
      row("바다 너머로 가져갈 월수입","금 "+g.income().gold+" · 군량 "+g.income().food)):'';
  show('outcome','','<div class="dialogArt">'+portrait('oda')+'<div><small>'+g.date+'</small><h2>'+headline+'</h2><p>'+text+'</p></div></div>'+
    record+rule+(won&&s.legacy?.domestic?btn('homeland',"통일 일본 지도 보기",'wide flat'):'')+(united?btn('expand',"제2부 바다 너머로 ›",'wide hot'):
      '<div class="row">'+btn('retry',"이 장 다시 하기")+btn('title',"제목 화면",'hot')+'</div>'),true,true);
  play(won?'won':united?'united':'loss');
}
function action(id){
  const [act,arg]=id.split(':'),n=+arg,s=g.s;
  if(!s)return;
  if(memory&&!['all','north','left','right','in','out'].includes(act)){homeland();return}
  if(!['start','resume','title','sound'].includes(act))play('tap');
  if(['all','north','left','right','in','out','focus','friends','build','march','go','turn','warn','attack'].includes(act))tween=null;
  switch(act){
    case 'homeland':homeland();break;
    case 'start':
      if(read('save'))show('new',"처음부터 시작할까요?","<p>현재 자동 저장 기록을 덮어씁니다.</p>"+btn('new',"새로 시작하기",'hot wide'));
      else start();
      break;
    case 'new':start();break;
    case 'resume':loadGame(read('save'));break;
    case 'retry':loadGame(read('chapter')||new Reign().s);break;
    case 'expand':{
      const next=new Reign(null,g);store('chapter',next.s);loadGame(next.s,true);break;
    }
    case 'title':title();break;
    case 'close':closeDialog();break;
    case 'goal':show('goal',g.asia?"동아시아 패권":"제1부 일본 통일",g.asia?
      "<p>일본을 지키고 해외 거점 <em>7곳</em>을 차지하세요. ◆ 주요 수도 5곳 중 <em>4곳</em>을 자국이나 동맹국이 통치해야 합니다.</p>"+
      g.f.towns.map((t,i)=>t.seat?btn('focus:'+i,'<span>'+t.name+'</span><em>'+(g.own(i)?"자국 영토":s.owners[i]===s.ally?"동맹국":Era.houses[s.owners[i]][0])+'</em>','choice'):'').join(''):
      "<p>덴쇼 10년, 혼노지의 변은 일어나지 않았다. 오다 노부나가가 되어 모든 성에 푸른 깃발을 꽂으세요.</p><p>성을 골라 시설을 짓고, 병사를 모아 적의 성으로 진군합니다. 도쿠가와 영지도 직접 움직일 수 있습니다.</p>"+btn('all',"일본 열도 보기",'wide'));break;
    case 'delegate':show('delegate',"방어 모병","<p>침공을 받고 있고 수비 병력이 적보다 부족한 성만 대상으로 합니다. 다음 달로 넘어갈 때 금 265와 군량 380이 남아 있으면 성마다 한 번씩 자동으로 모병합니다.</p><small>국력 화면에서 언제든 바꿀 수 있습니다.</small>"+btn('toggle',s.autodef?"위임 취소":"방어 모병 위임",'wide light'));break;
    case 'toggle':s.autodef=!s.autodef;save();closeDialog();toast("방어 모병: "+(s.autodef?"자동으로 전환했습니다":"수동으로 전환했습니다"));refresh();break;
    case 'wealth':{
      const inc=g.income(),old=s.legacy;
      show('wealth',"국력",row("월간 금 수입",'+'+inc.gold)+row("월간 군량 수입",'+'+inc.food)+row("행군 중 월간 소비량",g.troops().reduce((n,a)=>n+(a.route.length?g.rations(a.n):0),0))+
        row("총병력",number(g.strength())+"명")+
        "<p class=\"detail\">행군 비용은 수입보다 먼저 지불합니다. 군량이 부족한 군대는 그달 이동력이 절반으로 줄어듭니다.</p>"+
        (old?(old.domestic?btn('homeland',"통일 일본의 마을 지도 보기",'wide light'):'')+btn('delegate',s.autodef?"방어 모병 · 위임 중":"방어 모병 위임",'wide')+rule+"<h3>일본 통일 당시 기록</h3>"+row("국내 시설",old.plots+"개")+row("이어받은 병력",number(old.troops)+"명")+row("국내 월수입","금 "+old.gold+" · 군량 "+old.food)+row("국내 병영 모병 보너스",number(old.raised)+"명")+(g.own(0)?'':"<p class=\"bad\">일본을 탈환할 때까지 국내 수입 중단</p>"):''));
      break;
    }
    case 'archive':show('archive',"군사 기록",'<div class="scroll">'+s.history.map(e=>'<div class="chronicle"><small>'+e.date+'</small>'+e.msg+'</div>').join('')+'</div>');break;
    case 'help':show('help',"군사 안내서",
      "<p><em>건설</em> · 푸른 아군 성에서 시설을 고르고 금색 테두리 땅에 놓습니다. 표지 숫자는 증가량입니다. 가도변의 시장과 강가의 농지가 유리합니다.</p>"+
      "<p><em>모병</em> · 성마다 한 달에 한 번. 병영은 그 성에서 모집하는 병력을 늘립니다. 수비병은 자동으로 방어합니다.</p>"+
      "<p><em>진군</em> · 병력을 나누고 목적지를 지정한 뒤 다음 달로 넘어갑니다. 아군 성이나 부대로 보내면 합류합니다. 빈 땅에서는 이웃한 적을 자동으로 요격합니다. 표지 뒤의 땅은 Alt+클릭으로 지정합니다. 군기를 선택하면 진로도 바꿀 수 있습니다.</p>"+
      "<p>가도에서는 평지보다 약 1.6배 빠릅니다. 산·강·숲에서는 이동이 느리지만 수비에 유리합니다. 바다는 자동으로 건넙니다. 예상 전황은 현재 병력과 지형을 바탕으로 계산합니다.</p>"+
      (g.asia?"<p><em>교역·외교</em> · 항구는 교역 한도를 늘리고 해상 이동 속도를 높입니다. 동맹국끼리는 서로 침공하지 않습니다. ◆ 주요 수도를 동맹으로 확보할 수도 있습니다.</p>":'')+
      rule+"<small>지도 드래그: 이동 / 우클릭 드래그·Q/E: 회전 / 휠: 확대·축소 / Esc: 돌아가기 / 스페이스: 다음 달. 목표나 보유금을 클릭하면 자세히 볼 수 있습니다.</small>",true);break;
    case 'menu':show('menu',"설정과 저장",'<p>'+(saveOK?"명령과 월 진행을 자동 저장합니다.":"브라우저에서 자동 저장을 사용할 수 없습니다.")+'</p>'+
      btn('sound',"음악과 효과음 · "+(mute?"끔":"켬"),'wide')+btn('help',"게임 방법",'wide')+btn('restart',"이 장 처음으로",'wide')+btn('title',"제목 화면으로",'wide'));break;
    case 'restart':show('restart',"이 장을 처음부터 다시 시작할까요?","<p>이 장의 진행 상황이 사라집니다.</p>"+btn('retry',"이 장 다시 하기",'wide hot'));break;
    case 'sound':mute=!mute;store('mute',mute);Sound.enable(!mute);action('menu');break;
    case 'warn':case 'army':case 'join':{
      const a=s.armies.find(a=>a.id===n);
      closeDialog();
      if(act==='join'){ui.to=a.k;fit(ui.key,a.k);updatePlan()}
      else if(act==='warn'){select(g.target(a));fit(a.k,g.target(a))}
      else select(a.k,true);
      break;
    }
    case 'base':{
      const a=stationed(ui.key);
      show('base',g.name(n),row("수비병",number(s.g[n])+"명")+row("출진 대기",number(a.n)+"명")+extra(n)+btn('halt',"출진 취소 후 재편성",'wide'));break;
    }
    case 'friends':case 'focus':closeDialog();select(g.town(act==='friends'?g.cities()[0]:n).key,true);break;
    case 'list':list();break;
    case 'targets':list(true);break;
    case 'to':closeDialog();ui.to=g.town(n).key;fit(ui.key,ui.to);updatePlan();break;
    case 'all':closeDialog();map.all();if(!memory&&ui.mode==='view')$('status').textContent="성 이름에 마우스를 올리면 병력 표시 · 「거점」에서 목록 보기";break;
    case 'north':map.angle=0;map.dirty=true;break;
    case 'left':case 'right':map.angle+=(act==='left'?-1:1)*Math.PI/8;map.dirty=true;break;
    case 'in':case 'out':map.zoom(map.z*(act==='in'?1.25:.8));break;
    case 'back':select(ui.key);break;
    case 'build':construction();break;
    case 'kind':construction(arg);break;
    case 'recruit':clearMode('draft');refresh();break;
    case 'draft':{
      const d=g.draft(here().town);
      if(g.recruit(here().town)){flash(ui.key);play('recruit');toast("모병 +"+number(d.n)+"명");select(ui.key);save()}
      break;
    }
    case 'attack':{
      const ids=g.cities().filter(i=>s.g[i]>1&&!stationed(g.town(i).key)).sort((i,j)=>g.f.dist(g.town(n),g.town(i))-g.f.dist(g.town(n),g.town(j)));
      if(!ids.length){toast("출진할 수 있는 성이 없습니다");break}
      select(g.town(ids[0]).key);mobilize(g.town(n).key);break;
    }
    case 'march':mobilize();break;
    case 'halt':closeDialog();g.halt(stationed(ui.key));select(ui.key);save();break;
    case 'go':
      if(ui.plan&&g.march(ui.key,ui.to,ui.n)){
        play('march');toast("진로 결정 · 「다음 달」에 출발");select(ui.key);save();
      }break;
    case 'turn':nextMonth();break;
    case 'foreign':foreign();break;
    case 'talk':talks(arg);break;
    case 'trade':case 'pact':case 'cancel':
      if(act==='trade')g.open(arg);else if(act==='pact')g.pact(arg);else g.cancel(arg);
      closeDialog();play('trade');toast(g.events.at(-1).msg);save();refresh();outcome();break;
  }
}
function nextMonth(){
  const watched=stationed(ui.key),dest=watched&&g.target(watched),old=ui.key;
  g.end();save();
  const news=g.events;
  const event=['loss','capture','danger','build','world'].map(type=>news.find(e=>e.type===type)).find(Boolean);
  const focus=watched?.h==='oda'?(g.s.armies.includes(watched)?watched.k:watched.n?dest:old):old;
  select(focus);
  if(watched?.h==='oda'){
    const [x,y]=map.pos(focus);
    if(x<340||x>innerWidth-100||y<175||y>innerHeight-105)map.focus(focus,map.z,75);
  }
  if(g.moves.length)map.anim={time:performance.now()};
  if(event){
    if(event.key!=null)flash(event.key,event.type==='loss');
    play(event.type==='capture'?'capture':event.type==='loss'?'loss':'turn');
    toast(news.slice().sort((a,b)=>Number(b===event)-Number(a===event)).slice(0,2).map(e=>e.msg).join('\n'),3200);
  }else{play('turn');toast(g.date+" · 금과 군량이 도착했습니다",1250)}
  outcome();
}


function clickLand(x,y,exact=false){
  const k=map.at(x,y,exact||ui.mode==='build');
  if(memory){if(k!=null)map.focus(k,Math.max(93,map.z));return}
  if(k==null)return;
  if(ui.mode==='build'){
    const t=g.f.tiles[k],kind=ui.kind;
    if(!ui.sites.includes(t)){toast("금색 테두리 안의 땅을 고르세요");return}
    if(g.build(here().town,kind,k)){
      flash(k);play('build');toast(Era.facilities[kind][0]+" 완공 · "+effect(t,kind));select(ui.key);save();
    }
  }else if(ui.mode==='march'){
    ui.to=k;updatePlan();
  }else select(k);
}
function hover(x,y){
  const k=map.at(x,y,ui.mode==='build'),t=g.f.tiles[k];
  if(ui.hover!==k){ui.hover=k;ui.plot=ui.mode==='view'?k:null;map.dirty=true}
  let msg='';
  if(t){
    if(t.town!=null&&map.z<30&&ui.mode!=='build')msg=Era.houses[g.s.owners[t.town]][0]+" · "+g.name(t.town)+" · "+number(g.s.g[t.town])+"명";
    else if(ui.mode==='build'&&ui.sites.includes(t))msg=Era.terrain[t.type]+" · "+effect(t,ui.kind);
    else if(ui.mode==='march'&&t.town!=null)msg=g.name(t.town)+" · "+number(g.s.g[t.town])+"명";
    else if(ui.mode==='view'&&t.town!=null)msg=Era.houses[g.s.owners[t.town]][0]+" · "+g.name(t.town)+" · "+number(g.s.g[t.town])+"명";
    else if(g.s.plots[k])msg=Era.facilities[g.s.plots[k]][0]+" · "+effect(t,g.s.plots[k]);
    else if(t.road||map.z>52)msg=Era.terrain[t.type]+(t.road?" · 가도":'');
  }
  $('land').style.cursor=ui.mode==='build'||ui.mode==='march'?'crosshair':t?.town!=null||stationed(k)?'pointer':'grab';
  $('hint').hidden=!msg;$('hint').textContent=msg;
  $('hint').style.left=Math.max(0,Math.min(innerWidth-245,x+16))+'px';
  $('hint').style.top=Math.min(innerHeight-55,y+19)+'px';
}
$('land').onpointerdown=e=>{
  if(dialog||ui.title)return;
  drag={x:e.clientX,y:e.clientY,dist:0,rotate:e.button===2||e.shiftKey};
  tween=null;$('land').setPointerCapture(e.pointerId);$('hint').hidden=true;
};
$('land').onpointermove=e=>{
  if(drag){
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag.dist+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
    if(drag.rotate){map.angle+=dx*.008;map.dirty=true}
    else map.shift(dx,dy);
  }else hover(e.clientX,e.clientY);
};
$('land').onpointerup=e=>{
  if(drag&&!drag.rotate&&drag.dist<5)clickLand(e.clientX,e.clientY,e.altKey);
  drag=null;
};
$('land').onlostpointercapture=()=>drag=null;
$('land').onpointerleave=()=>{$('hint').hidden=true;ui.hover=ui.plot=null;map.dirty=true};
$('land').oncontextmenu=e=>e.preventDefault();
$('land').onwheel=e=>{
  e.preventDefault();tween=null;map.zoom(map.z*Math.exp(Math.max(-.35,Math.min(.35,-e.deltaY*.0019))),e.clientX,e.clientY);
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');
  if(b&&!b.disabled)action(b.dataset.act);
  else if(e.target===$('veil')&&dialog!=='outcome')closeDialog();
});
window.onkeydown=e=>{
  if(memory&&e.key==='Escape'){homeland();return}
  if(e.key==='Escape'){
    if(dialog){if(dialog!=='outcome')closeDialog()}
    else if(!ui.title)action(ui.mode==='view'?'menu':'back');
    return;
  }
  if(dialog||ui.title||e.ctrlKey||e.metaKey||e.altKey)return;
  const id={KeyQ:'left',KeyE:'right',Space:'turn',Equal:'in',Minus:'out'}[e.code];
  if(memory&&id==='turn')return;
  if(id){e.preventDefault();if(!e.repeat||id!=='turn')action(id)}
};
window.onresize=()=>{map.resize();if(ui.title&&g)cover()};
function tick(now){
  requestAnimationFrame(tick);
  if(tween){
    const t=Math.max(0,Math.min(1,(now-tween.time)/1850)),p=1-(1-t)**3;
    const home=g.town(0);
    map.x=home.x*(1-p)+tween.x*p;map.y=home.y*(1-p)+tween.y*p;map.z=68*(1-p)+tween.z*p;
    map.dirty=true;if(t===1)tween=null;
  }
  if(map.dirty&&map.land){
    map.draw(ui,now);
    $('compass').style.transform='rotate('+map.angle+'rad)';
  }
}
mute=!!read('mute');
requestAnimationFrame(()=>{title();requestAnimationFrame(tick)});
