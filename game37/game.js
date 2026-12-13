// 風渡りの王国
'use strict';
(()=>{
const R=Realm, $=id=>document.getElementById(id), icon=Icon, ctx=$('sky').getContext('2d');
const {work,types,people,letters,goods,names,lv,price,can}=R;
const key='opw37_wind_1';
let storage=true, mute=false;
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{storage=false;return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{storage=false}}
function load(){
  const a=read(key);
  return a?.version===1&&a.lots&&a.stock&&a.rank>=1&&a.rank<=5?a:null;
}
let resume=load(),s=resume||R.fresh();
mute=!!read(key+'mute');Music.mute(mute);
function save(){resume=s;write(key,s)}
let mode='title',route=[],placing='',modal='',trip=null,birth=null,hover='',zoom=1,pan=[0,0],album=0,daylight=0;
let width,height,scale,clock=0,cam={},tick=0,drag=null,notice,die=0,lastViewMove=0,paid=null;
const demo=R.fresh();
demo.rank=5;
types.forEach((k,i)=>demo.lots[k]=[[4,5,8,6,9,1,11,7,0,3,2,10][i],i%2+2]);
function frameState(){
  if(mode==='title')return demo;
  if(mode==='view'&&album!==s.rank){
    if(album===0)return R.fresh();
    const a=s.history[album-1];return {...R.fresh(),...a,done:Array(a.completed||0)};
  }
  return s;
}
function camera(){
  if(mode==='title')return {x:width*.401,y:height*.312,z:Math.min(width/1280,height/690)};
  if(mode==='view'||mode==='end')return {x:width/4+pan[0],y:height*.23+pan[1],z:Math.min(width/1140,height/780)*zoom};
  return {x:Math.round((width-315)/4),y:Math.round(height/4-3),z:Math.min((width-342)/1000,(height-222)/529)};
}
function layout(){
  scale=Math.min(innerWidth/1360,innerHeight/788);
  width=Math.round(innerWidth/scale);height=Math.round(innerHeight/scale);
  Object.assign($('ui').style,{width:width+'px',height:height+'px',transform:'scale('+scale+')'});
  $('sky').width=Math.round(width/2);$('sky').height=Math.round(height/2);
  cam=camera();if(mode==='play')places();
  hideTip();
}
const pos=([x,y])=>[2*Math.round(cam.x+x*cam.z),2*Math.round(cam.y+y*cam.z)];
const point=k=>pos(k==='hall'?Land.bell:Land.plots[s.lots[k][0]]);
function fill(id,html) {
  const el=$(id);el.innerHTML=html;
  for(const tag of el.querySelectorAll('[data-face]'))tag.appendChild(face(tag.dataset.face));
  for(const tag of el.querySelectorAll('canvas[data-art]'))Buildings.draw(tag.getContext('2d'),tag.dataset.art,tag.width/2,tag.height-6,Number(tag.dataset.lv),1,1);
}
const art=(k,n=1)=>'<canvas width="64" height="60" class="art" data-art="'+k+'" data-lv="'+n+'"></canvas>';
const portrait=(i)=>'<span class="portrait" data-face="'+i+'"></span>';
const btn=(action,text,cls='',desc='',off=false)=>'<button class="'+cls+'" data-do="'+action+'" '+(desc?'title="'+desc+'" aria-label="'+desc+'"':'')+(off?' disabled':'')+'>'+text+'</button>';
const round=(a,ic,title)=>btn(a,icon(ic),'round dark',title);
const nums=(a,cost=false,plus=false)=>'<span class="nums">'+a.map((n,i)=>n?'<span class="num '+(cost&&s.stock[i]<n?'short':'')+'" title="'+goods[i]+(cost?" · 보유 "+s.stock[i]:'')+'">'+icon(i)+(plus?'+':'')+n+'</span>':'').join('')+'</span>';
const short=a=>a.map((n,i)=>n>s.stock[i]?goods[i]+' '+(n-s.stock[i]):'').filter(Boolean).join("·");
function toast(text,time=2300){
  clearTimeout(notice);
  $('toast').innerHTML=text;$('toast').className='show dark';notice=setTimeout(()=>$('toast').className='',time);
}
function pop(x,y,v,color=''){
  const b=document.createElement('div');b.className='pop '+color;b.innerHTML=v;
  b.style.left=x+'px';b.style.top=y+'px';$('effects').appendChild(b);
  setTimeout(()=>b.remove(),1480);
}
function burst(k,n=15){
  const [x,y]=point(k);
  for(let i=0;i<n;i++){
    const b=document.createElement('i');b.className='spark';
    b.style.cssText='left:'+x+'px;top:'+(y-22)+'px;--x:'+(Math.cos(6.283*i/n)*(55+Math.random()*66))+'px;--y:'+(-38+Math.sin(6.283*i/n)*(35+Math.random()*70))+'px;background:'+['#fff39d','#fb9950','#fff','#91ffcb'][i%4];
    $('effects').appendChild(b);setTimeout(()=>b.remove(),1000);
  }
}
function sound(id,n=0){Music.play(id,n)}
function controls(){
  fill('controls',(mode==='play'?round('view','view',"섬 구경 [V]"):'')+round('sound',mute?'off':'sound',mute?"소리 켜기":"음소거")+(mode==='play'?round('menu','menu',"메뉴 [Esc]"):round('help','book',"게임 방법")));
  $('controls').hidden=mode==='view'||mode==='end';
}
const emblem='<svg class="emblem" viewBox="0 0 256 74" fill="#fff8ca" stroke="#453952" stroke-width="2" stroke-linejoin="round"><defs><g id="wing"><path d="M103 39C78 11 50 39 4 10Q32 35 49 34L29 34Q50 49 67 43L48 48Q62 56 85 48L68 57Q88 60 105 47Z"/><path d="M100 42C80 26 61 46 29 24" fill="none" stroke="#cc9855"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(256) scale(-1 1)"/><path d="M128 1 139 25 157 15 148 45 128 71 108 45 99 15 117 25Z" fill="#ffca53"/><path d="M128 15 142 41 128 60 114 41Z" fill="#22858c"/><path d="M128 23 132 38 138 41 132 44 128 54 124 44 118 41 124 38Z" stroke="none"/></svg>';
function title(){
  fill('title','<div class="name">'+emblem+"<h1>바람을 건너는 왕국</h1><div class=\"en\">WINDBORNE KINGDOM</div><div class=\"starts\">"+btn(resume?'continue':'new',icon(resume?'flag':'mail')+(resume?"이어서 하기":"시작하기")+icon('arrow'),'primary big')+
  (resume?btn('reset',"처음부터",'link'):'')+"</div></div><div class=\"series\">ONE PROMPT WORLDS <span>37</span></div>");
}
function show(which){
  mode=which;cam=camera();hideTip();close();
  for(const [id,key] of [['title','title'],['game','play'],['sight','view'],['ending','end']])$(id).hidden=mode!==key;
  $('effects').innerHTML='';$('toast').className='';
  controls();
  if(mode==='title'){title();Music.stage(0)}
  if(mode==='play'){ui();Music.stage(s.rank)}
  if(mode==='view')sight();
  if(mode==='end')ending();
}
function start(fresh){
  if(fresh){s=R.fresh();save()}
  else s=resume;
  route=[];placing='';trip=null;birth=null;daylight=0;paid=null;
  show('play');sound('go');
  if(!storage)toast("저장할 수 없는 환경입니다. 이 화면을 닫기 전까지 플레이할 수 있어요.",5300);
}
function header(){
  const fest=s.day%5===0, produced=["밀밭·풍차 빵집 등","나무꾼 오두막·장인 공방 등","풍차 빵집·장인 공방·야외 시장 등","공중 정원·별 관측탑 등"];
  fill('status',btn('rank','<span class="badge">'+icon('crown')+'</span><span>'+names[s.rank]+'<small>'+icon('people')+"주민 "+R.population(s)+"명</small></span>",'domain dark')+
    '<div class="time dark">'+(fest?"축제 · ":"")+s.day+"일 차"+'</div>'+
    '<div class="stock dark">'+goods.map((n,i)=>'<div title="'+n+" · "+produced[i]+"에서 획득\">"+icon(i)+'<span>'+n+'</span><b>'+s.stock[i]+'</b><small></small></div>').join('')+'</div>');
}
function places(){
  const winds=R.wind(s),sel=R.plan(s,route);
  let html='';
  const plate=k=>{
    const [x,y]=point(k),b=k==='hall',i=route.indexOf(k),chosen=i>=0,wind=winds.includes(k),link=sel.stops[i]?.link;
    const name=b?(s.rank===5?"왕성":"종의 광장"):work[k][0];
    const follows=!b&&!chosen&&route.length<=s.rank&&work[k][4].some(t=>route.includes(t));
    const value='<span class="tag">'+(wind?'<i>'+icon('wind')+'</i>':'')+name+(lv(s,k)>1?'<b>'+['','','Ⅱ','Ⅲ'][lv(s,k)]+'</b>':'')+'</span>';
    html+='<button aria-label="'+name+'" style="left:'+x+'px;top:'+y+'px" data-lot="'+k+'" class="place '+(chosen?'chosen ':'')+(link?'combo ':'')+(wind?'wind ':'')+(follows?'follows ':'')+(b?'castle ':'')+'">'+
      (chosen?'<strong>'+ (i+1) +'</strong>':follows?"<span class=\"relay\">연계</span>":'')+value+'</button>';
  };
  plate('hall');
  for(const k of Object.keys(s.lots))plate(k);
  if(placing){
    Land.plots.forEach((p,i)=>{
      if(Object.values(s.lots).some(l=>l[0]===i))return;
      const [x,y]=pos(p);
      html+='<button class="empty" data-do="place-'+i+'" style="left:'+x+'px;top:'+y+"px\" aria-label=\"이곳에 건설 "+(i+1)+'">'+art(placing)+'<span>'+icon('plus')+'</span></button>';
    });
  }
  $('places').className=placing?'locating':trip?'busy':'';
  fill('places',html);
}
const rankTitle=()=>s.rank===5?"왕국의 기록":names[s.rank+1]+"로 발전";
function letterView(i){
  if(i<0)return '<div class="complete">'+icon('mail')+"<h3>모든 편지에 답했어요</h3>"+(s.ended?"모두의 새 하루가 시작됩니다.":"건물을 늘리고 섬을 키워요.")+'</div>';
  const [,who,title,text,cost,,gift]=letters[i],a=R.check(s,i),soon=!a.ok&&R.check(s,i,route).ok;
  return '<div class="author">'+portrait(who)+'<div><small>'+people[who][1]+" · "+people[who][0]+" 님이 보냄</small><h3>"+title+'</h3></div></div>'+
   '<p class="message">'+text+'</p><div class="requirements">'+
   (a.desc?'<div class="condition '+(a.ok?'met':soon?'soon':'')+'">'+(a.ok?icon('tick'):soon?icon('bell'):icon('flag'))+'<span>'+a.desc+(soon&&i?"(출발하면 달성)":'')+'</span></div>':'')+
   (cost.some(Boolean)?"<div>전달"+nums(cost,true)+'</div>':'')+'</div>'+
   "<div class=\"gift\">답례"+nums(gift)+' <span class="num">'+icon('people')+'+3</span></div>'+
   (a.ready?btn('deliver',"편지에 답하기"+icon('arrow'),'wide green','',!!trip):'<div class="passive wide">'+(soon?"화면 아래 종을 울리세요":i===0&&route.length?"한 곳 더 고르세요":!a.ok?"조건을 채우세요":"물건을 모으세요")+'</div>');
}
function side(){
  const ids=R.open(s);
  if(!ids.includes(s.active))s.active=ids[0]??-1;
  const i=s.active,ready=ids.filter(n=>R.check(s,n).ready).length;
  const [a,b,c]=R.need[s.rank]||[];
  const ok=R.levelReady(s);
  const help=R.types.some(k=>!lv(s,k)&&R.available(s,k)&&can(s,price(s,k)));
  const letter='<article class="letter paper"><div class="letterhead">'+icon('mail')+"편지"+(ready?"<em>답장 가능 "+ready+'</em>':'')+btn('inbox',"목록 "+ids.length+icon('arrow'),'mini')+'</div>'+
    letterView(i)+'</article>';
  const goal=btn('rank','<span class="target">'+icon('crown')+rankTitle()+icon('arrow')+'</span>'+
    (s.ended?"<span>편지 "+s.done.length+' / '+letters.length+"통</span>":ok?"<span class=\"shine\">발전 준비가 됐어요</span>":
      '<span class="goalrow"><span class="'+(s.done.length>=a?'yes':'')+"\">답장 "+s.done.length+'/'+a+'</span><span class="'+(R.count(s)>=b?'yes':'')+"\">일터 "+R.count(s)+'/'+b+'</span></span>'+nums(c,true)),'goal dark '+(ok?'ready':''));
  fill('side',letter+goal+btn('build',icon('hammer')+"건설·증축"+(help?"<em>건설 가능</em>":'')+icon('arrow'),'primary construction'));
}
function rounds(){
  const forecast=R.plan(s,route);
  const gain=route.length?forecast.total:paid;
  document.querySelectorAll('.stock small').forEach((tag,i)=>{
    tag.hidden=!gain?.[i]||placing;
    tag.textContent=gain?.[i]?'+'+gain[i]:'';
    tag.className=route.length?'':'collected';
  });
  if(placing){
    fill('rounds','<div class="tray choose dark">'+art(placing)+'<div><b>'+work[placing][0]+" 건설</b><br>섬의 「+」를 고르세요</div>"+nums(price(s,placing))+btn('cancel',"취소",'sub')+'</div>');
    return;
  }
  const p=forecast,full=route.length===s.rank+1;
  let slots='';
  for(let i=0;i<=s.rank;i++){
    const k=route[i],l=p.stops[i]?.link;
    slots+=btn('slot-'+i,k?art(k,lv(s,k))+'<span>'+(i+1)+'</span>':(i+1),'slot '+(l?'linked':''),k?work[k][0]+" 빼기":'',!k||!!trip);
  }
  let hint=route.length? (s.day===1&&!full?"한 곳 더 · "+(route[0]==='wood'?"밀밭":"나무꾼 오두막")+" 고르기":p.combos?"연계 × "+p.combos:"예상 수확량"):s.day===1?"밀밭과 나무꾼 오두막을 클릭":"방문할 일터를 순서대로 클릭";
  const detail=route.length?nums(p.total,false,true):s.day===1?"어느 곳부터 가도 괜찮아요":(s.day%5===0?"축제일에는 모든 일터 수확 +1":icon('wind')+" 순풍 수확 +2");
  fill('rounds','<div class="tray dark"><div class="slots">'+slots+'</div><div class="summary"><b>'+(trip?"순회 중…":hint)+'</b><small>'+detail+'</small></div>'+
   '<div class="routebuttons">'+btn('repeat',icon('repeat')+"지난 경로",'tiny',"지난 순회 경로 [R]",!s.last.length||!!trip)+
   btn('undo',icon('back')+"되돌리기",'tiny',"한 단계 되돌리기 [Backspace]",!route.length||!!trip)+'</div>'+
   btn('go',icon('bell')+"<span>종 울리기<small>"+ (trip?"배달 중":route.length+' / '+(s.rank+1)+"곳 선택")+'</small></span>','primary go '+(full?'full':''),"순회 출발 [Space]",!route.length||!!trip||s.day===1&&!full)+'</div>');
}
function ui(){
  header();places();side();rounds();
}
function tip(k){
  if(mode!=='play'||trip||modal||placing)return;
  hover=k;
  let html='';
  if(k==='hall'){
    html='<b>'+names[s.rank]+'</b><div>'+rankTitle()+" · 클릭해서 자세히</div>";
  }else{
    const i=route.indexOf(k),next=i<0?route.concat(k):route;
    const stop=R.plan(s,next).stops[i<0?route.length:i],from=work[k][4];
    html='<b>'+work[k][0]+" · Lv."+lv(s,k)+"</b><div class=\"earn\">총 수확량 "+nums(stop.items,false,true)+'</div>'+
    (from.length?'<div class="linkhint">'+(stop.link?" 그중 "+work[stop.link][0]+" 연계 ":from.map(f=>work[f][0]).join(" 또는 ")+" 먼저 방문하면")+nums(work[k][5],false,true)+'</div>':'')+
    (stop.wind?"<div>순풍 효과로 각각 +2 포함</div>":'')+'<small>'+(i>=0?"한 번 더 고르면 제외":route.length>s.rank?"가득 찼어요. 선택한 일터를 다시 눌러 빼세요.":"클릭해서 순회 경로에 추가")+(s.rank>1?" · 우클릭해서 증축":'')+'</small>';
  }
  fill('tip',html);
  let [x,y]=point(k),el=$('tip');el.hidden=false;
  const h=el.offsetHeight,w=el.offsetWidth;
  el.style.left=Math.max(10,Math.min(width-w-316,x-w/2))+'px';el.style.top=(y-h-115<84?y+58:y-h-115)+'px';
}
function hideTip(){hover='';$('tip').hidden=true}


function open(kind,name,html,wide=false){
  hideTip();modal=kind;drag=null;$('toast').className='';
  $('dialog').className='paper dialog '+(wide?'broad':'')+(kind==='help'?' guide-dialog':'');
  fill('dialog','<div class="heading"><h2>'+name+'</h2>'+btn('close',icon('cross'),'x',"닫기")+'</div>'+html);
  $('shade').hidden=false;$('dialog').scrollTop=0;
}
function close(){modal='';$('shade').hidden=true}
function help(){
  open('help',"섬 키우는 방법",'<div class="guide">'+[
    ['bell',"일터를 고르고 종 울리기","섬의 일터를 클릭해 하루 순회 경로를 만들어요. 둘째 날부터는 더 적은 곳을 골라도 출발할 수 있어요. 며칠이 걸려도 괜찮아요."],
    ['wind',"방문 순서로 수확 늘리기","밀밭 다음에 풍차 빵집을 방문하면 연계돼요. 사이에 다른 일터가 있어도 됩니다. 마우스를 일터에 올려 확인하세요. 순풍 표시는 자원마다 +2, 5일마다 여는 축제는 +1이에요."],
    ['mail',"주민의 편지에 답하기","「목록」에서 편지를 고를 수 있어요. 순회 조건은 한 번 채우면 기록됩니다. 「편지에 답하기」로 물건을 건네고 새 주민을 맞이하세요."],
    ['hammer',"일터 늘리기","「건설·증축」에서 건물을 골라 원하는 빈 땅에 지어요. 위치는 수확에 영향을 주지 않아요. 증축하면 자원마다 +1. 금화는 풍차 빵집이나 장인 공방에서, 별결정은 공중 정원에서 얻어요."],
    ['crown',"종의 광장에서 왕국으로","답장 수·일터·자원 조건을 채워 발전시키세요. 섬 구경 화면에서 마을을 처음 세웠을 때를 돌아볼 수 있어요."]
  ].map(([ic,a,b])=>'<div>'+icon(ic)+'<div><h3>'+a+'</h3>'+b+'</div></div>').join('')+"</div><p class=\"fine\">Space: 출발 / R: 지난 경로 / Backspace: 되돌리기<br>우클릭: 증축 / V: 구경 / Esc: 닫기</p>"+btn('close',"알겠어요",'green wide'));
}
function menu(){
  open('menu',"여행 수첩",'<div class="menu">'+btn('close',"섬으로 돌아가기",'green')+btn('help',"게임 방법")+btn('view',"섬 구경·성장 기록")+btn('title',"타이틀로 돌아가기")+btn('reset',"처음부터 하기")+'</div><p class="fine">'+(storage?"순회하거나 건설할 때마다 자동 저장됩니다.":"브라우저에서 저장을 제한하고 있어요.")+'</p>');
}
function archive(){
  open('archive',"섬에서 온 소식",'<div class="tabs">'+btn('inbox',"받은 편지")+btn('archive',"답장한 뒤",'active')+'</div><div class="memories">'+
    (s.done.slice().reverse().map(i=>'<article>'+portrait(letters[i][1])+"<div><small>"+(s.dates?.[i]||'—')+"일 차 · "+people[letters[i][1]][0]+" · 「"+letters[i][2]+"」</small>"+R.replies[i]+'</div></article>').join('')||"<p>편지에 답하면 그 뒤의 이야기가 기록됩니다.</p>")+'</div>');
}
function inbox(){
  open('inbox',"받은 편지 · "+R.open(s).length+"통",'<div class="tabs">'+btn('inbox',"받은 편지",'active')+btn('archive',"답장한 뒤")+"</div><p>고른 편지가 섬에 표시됩니다. 순서는 자유예요.</p><div class=\"inbox\">"+
    (R.open(s).map(i=>{
      const [,p,title,,cost]=letters[i],a=R.check(s,i);
      return btn('read-'+i,portrait(p)+'<span><b>'+title+'</b><small>'+people[p][0]+" · "+(a.ok?'':a.desc)+'</small></span>'+(a.ready?"<em>답장 가능</em>":nums(cost,true))+icon('arrow'),'row '+(s.active===i?'active':''));
    }).join('')||"<p>지금은 받은 편지가 없어요.</p>")+'</div>');
}
function catalogue(upgrade=false){
  let list=types.filter(k=>upgrade?lv(s,k):!lv(s,k)&&work[k][1]<=s.rank+1);
  let html='<div class="tabs">'+btn('build',"새로 짓기",upgrade?'':'active')+btn('up',"증축하기",upgrade?'active':'')+'</div>';
  html+='<p>'+(upgrade?"증축하면 수확량이 자원마다 +1. 최대 Lv.3이에요.":"원하는 곳에 지을 수 있어요. 순회 순서에 따라 수확량이 달라져요.")+'</p>';
  html+='<div class="catalogue">'+list.map(k=>{
    const n=lv(s,k),cost=price(s,k),locked=n>=s.rank||!R.available(s,k),max=n>=3;
    const [name,t,,items,from,extra]=work[k];
    const lock=max?"최대 레벨":locked?names[Math.max(n+1,t)]+"에서 해제":'';
    return btn('inspect-'+k,art(k,Math.min(3,n+1))+'<div><h3>'+name+(n?' Lv.'+Math.min(3,n+1):'')+'</h3>'+
      "<small>수확 "+nums(items.map(x=>x?x+Math.min(2,n):0))+'</small>'+
      (lock?'<span class="lock">'+lock+'</span>':"<small>비용 "+nums(cost,true)+'</small>')+'</div>','card '+(lock?'locked':''),'',max);
  }).join('')+'</div>';
  if(!list.length)html+="<p>모든 일터를 지었어요.</p>";
  open('catalogue',"건설·증축",html,true);
}
function inspect(k){
  const n=lv(s,k),cost=price(s,k),locked=n>=s.rank||!R.available(s,k),max=n>=3;
  const [name,t,,items,from,extra,desc]=work[k],ok=!max&&!locked&&can(s,cost);
  const lock=max?"최대 레벨이에요":locked?names[Math.max(n+1,t)]+"에서 해제":!ok?"부족 · "+short(cost):'';
  const next=items.map(x=>x?x+Math.min(2,n):0);
  open('inspect',name+" · Lv."+Math.min(n+1,3),'<div class="detail">'+art(k,Math.min(n+1,3))+
   '<div>'+desc+"<h3>순회 수확량 · "+nums(next,false,true)+'</h3>'+
   (from.length?'<p>'+from.map(f=>work[f][0]).join(" 또는 ")+" 먼저 방문하면<br>연계로 추가 획득: "+nums(extra,false,true)+'</p>':'')+'</div></div>'+
   (!max?"<div class=\"cost\">비용 "+nums(cost,true)+'</div>':'')+(lock?'<p class="warning">'+lock+'</p>':'')+
   '<div class="actions">'+btn(n?'up':'build',"목록으로",'sub')+btn('make-'+k,n?"증축하기":"건설할 곳 고르기",'green','',!ok)+'</div>');
}
function rank(){
  if(s.ended){
    open('rank',"왕국의 기록",'<div class="records">'+icon('crown')+"<h2>"+s.day+"일 차 · 주민 "+R.population(s)+"명</h2><p>답장한 편지 · "+s.done.length+' / '+letters.length+"통<br>일터 · "+R.count(s)+" / 12곳</p>"+s.perks.map((v,j)=>R.boons[j+1][v].join(" · ")).join('<br>')+'</div><div class="actions">'+btn('view',"성장 기록",'sub')+btn('ending',"건국 축하 다시 보기",'green')+'</div>');
    return;
  }
  const [a,b,c]=R.need[s.rank],ok=R.levelReady(s);
  const source=!s.lots.garden&&c[3]&&s.stock[3]<c[3]?"공중 정원을 지으면 별결정을 모을 수 있어요.":'';
  const unlock=types.filter(k=>work[k][1]===s.rank+1);
  const line=(l,r,check)=>'<div class="req '+(check?'met':'')+'">'+(check?icon('tick'):icon('flag'))+l+'<b>'+r+'</b></div>';
  open('rank',rankTitle(),'<div class="unlocks">'+unlock.map(k=>'<div>'+art(k)+'<small>'+work[k][0]+'</small></div>').join('')+
  "<div><strong>순회 경로 "+(s.rank+2)+"곳으로 확대</strong><small>"+(s.rank===1?"일터 증축 해제":s.rank===2?"Lv.3 증축 해제":s.rank===4?"왕국의 탄생을 축하해요":"왕국까지 한 걸음")+'</small></div></div>'+
  line("편지에 답장",s.done.length+' / '+a+"통",s.done.length>=a)+line("일터 건설",R.count(s)+' / '+b+"곳",R.count(s)>=b)+line("발전 비용",nums(c,true),can(s,c))+
  '<p>'+(ok?"섬에 남길 노래를 하나 고르고 발전시키세요.":source||"발전하면 새 노래를 하나 고를 수 있어요.")+'</p><div class="perks">'+
  R.boons[s.rank].map(([n,text],i)=>btn('ascend-'+i,'<b>'+n+'</b><small>'+text+'</small>','perk','',!ok)).join('')+'</div>'+
  (s.perks.length?"<div class=\"fine\">지금까지 고른 노래 · "+s.perks.map((v,j)=>R.boons[j+1][v][0]).join("·")+'</div>':''));
}
function wakeView(){lastViewMove=clock;$('sight').classList.remove('quiet')}
function sight(){
  wakeView();
  const a=frameState(),current=album===s.rank;
  fill('sight','<div class="viewtitle dark">'+(current?"지금의 섬":album?a.day+"일 차 기록":"첫날 아침")+" · "+names[a.rank]+" · "+(a.pop||R.population(a))+"명</div>"+
   "<div class=\"viewnote\">드래그: 이동 · 휠: 확대/축소 · 가만히 있으면 안내가 사라집니다</div><div class=\"viewer dark\"><span>섬의 발자취</span>"+Array.from({length:s.rank+1},(_,i)=>btn('album-'+i,i===0?"첫날":i===s.rank?"현재":names[i],i===album?'active':'')).join('')+'</div>'+
   '<div class="perspective">'+btn('light',daylight?"아침으로":"해질녘",'dark')+btn('out','−','dark',"축소")+btn('in',"+",'dark',"확대")+btn('return',"돌아가기",'primary')+'</div>');
}
function ending(){
  Music.stage(6);sound('end');die=clock;
  fill('ending','<div class="theend">'+emblem+"<h2>바람을 건너는 왕국</h2><p>그날 아침, 단 여섯 명이 사는 마을에 울려 퍼진 종.<br>오늘은 "+R.population(s)+"명이 당신과 함께 울려요.</p><div>건국 "+s.day+"일 차 ◆ 보낸 답장 "+s.done.length+"통</div><div class=\"actions\">"+btn('view',"발자취 돌아보기",'sub')+btn('continue',"왕국 키우기",'primary')+'</div></div>');
}
function select(k,add=false){
  if(trip||modal||mode!=='play'||placing)return;
  if(k==='hall'){if(!add)rank();return}
  const j=route.indexOf(k);
  if(j>=0){
    if(add)return;
    route.splice(j,1);sound('undo');
  }else{
    if(route.length>=s.rank+1){if(!add){sound('error');toast("순회 경로는 "+route.length+"곳까지예요. 고른 일터를 한 번 더 눌러 빼세요.")}return}
    route.push(k);sound('pick',route.length-1);
  }
  hideTip();places();rounds();side();
}
function go(){
  if(s.day===1&&route.length!==2)return;
  if(!route.length||trip||modal||placing||mode!=='play')return;
  hideTip();drag=null;$('toast').className='';
  trip={plan:R.plan(s,route),t:clock,i:0,dt:route.length<4?.39:.305};
  sound('go');ui();
}
function travel(t){
  if(!trip)return null;
  const d=(t-trip.t)/trip.dt;
  while(trip.i<Math.floor(d)&&trip.i<route.length){
    const i=trip.i++,stop=trip.plan.stops[i],[x,y]=point(stop.k);
    pop(x,y-66,(stop.link?"<b>연계!</b>":'')+nums(stop.items,false,true),stop.link?'special':'');
    burst(stop.k,stop.link?20:9);sound(stop.link?'combo':'get',i);
  }
  if(d>=route.length+.62){
    const prev=R.open(s).filter(i=>R.check(s,i).ready);
    const old=R.levelReady(s);
    const p=R.trip(s,route);
    trip=null;route=[];
    paid=p.total;setTimeout(()=>{if(paid===p.total)paid=null},1200);
    const fresh=R.open(s).filter(i=>R.check(s,i).ready&&!prev.includes(i));
    if(fresh.length&&(s.active<0||!R.check(s,s.active).ready))s.active=fresh[0];
    if(R.levelReady(s)&&!old)toast("발전 준비가 됐어요 · "+rankTitle());
    else if(fresh.length)toast(icon('mail')+"통의 편지에 답할 수 있어요");
    else if(s.day%5===0)toast("오늘은 축제! 모든 일터 수확 +1");
    if(p.bonus.some(Boolean))pop(500,130,"노래 "+nums(p.bonus,false,true));
    save();ui();return null;
  }
  return d;
}
function deliver(){
  let i=s.active;
  if(!R.deliver(s,i))return;
  paid=null;placing='';
  let next=R.open(s).find(j=>R.check(s,j).ready);
  if(next!=null)s.active=next;
  sound('wish');burst('hall',28);
  const [x,y]=point('hall');
  pop(x,y-32,icon('people')+" 주민 +3 · "+nums(letters[i][6],false,true),'special');
  const who=letters[i][1];
  toast('<span class="voice">'+portrait(who)+'<span>'+R.replies[i]+'</span></span>',4900);
  $('toast').querySelector('[data-face]').appendChild(face(who));
  save();ui();
}
function build(k,idx){
  const n=lv(s,k);
  if(!R.build(s,k,idx)){toast("건설 조건을 확인하세요");return}
  paid=null;
  placing='';close();sound('build');birth={k,t:clock};burst(k,30);
  const [x,y]=point(k);
  pop(x,y-30,work[k][0]+(n?" · Lv."+(n+1):" 완성!")+" · "+icon('people')+'+'+(n?4:5),'special');
  if(!n&&work[k][4].length)toast(work[k][4].map(f=>work[f][0]).join(" 또는 ")+' → '+work[k][0]+" 연계",3600);
  save();ui();
}
function ascend(i){
  if(!R.ascend(s,i))return;
  paid=null;
  close();save();route=[];placing='';birth={k:'hall',t:clock};Music.stage(s.rank);
  if(s.ended){pan=[0,0];zoom=1;show('end');return}
  ui();burst('hall',65);sound('level');
  const [x,y]=point('hall');pop(x,y-20,names[s.rank]+" 단계로 발전!",'special');
  toast(icon('crown')+" · 순회 경로 "+(s.rank+1)+"곳! 새 건물과 편지가 도착했어요",4000);
}


function action(id){
  let [a,arg]=id.split('-');
  if(trip&&a!=='sound')return;
  if(mode==='view')wakeView();
  hideTip();drag=null;
  if(!['go','deliver','new','continue','undo','ascend','place','sound'].includes(a))sound('tap');
  switch(a){
    case 'new':start(true);break;
    case 'continue':start(false);break;
    case 'reset':open('reset',"처음부터","<p>지금 섬의 기록을 지우고 작은 마을에서 다시 시작할까요?</p><div class=\"actions\">"+btn('close',"돌아가기",'sub')+btn('new',"새로 시작",'green')+'</div>');break;
    case 'title':show('title');break;
    case 'sound':mute=!mute;Music.mute(mute);write(key+'mute',mute);controls();if(!mute)sound('tap');break;
    case 'menu':menu();break;
    case 'close':close();break;
    case 'help':help();break;
    case 'view':album=s.rank;pan=[0,0];zoom=1;daylight=0;show('view');Music.stage(s.rank);break;
    case 'in':case 'out':zoom=Math.min(2.5,Math.max(.7,zoom+(a==='in'?.25:-.25)));cam=camera();break;
    case 'light':daylight=1-daylight;sight();break;
    case 'album':album=+arg;sight();break;
    case 'return':daylight=0;show('play');break;
    case 'ending':show('end');break;
    case 'rank':rank();break;
    case 'build':case 'up':catalogue(a==='up');break;
    case 'inspect':inspect(arg);break;
    case 'make':if(lv(s,arg))build(arg);else{placing=arg;close();ui()}break;
    case 'cancel':placing='';ui();break;
    case 'place':if(placing)build(placing,+arg);break;
    case 'inbox':inbox();break;
    case 'archive':archive();break;
    case 'read':s.active=+arg;close();side();save();break;
    case 'deliver':deliver();break;
    case 'slot':select(route[+arg]);break;
    case 'repeat':if(!placing&&s.last.length){route=s.last.slice();ui()}break;
    case 'undo':if(!placing&&route.length){route.pop();ui();sound('undo')}break;
    case 'go':go();break;
    case 'ascend':ascend(+arg);break;
  }
}
function lot(e){return e.target.closest('[data-lot]')?.dataset.lot}
document.addEventListener('pointerdown',e=>{
  Music.start();
  if(e.button||trip||modal||e.target.closest('[data-do]'))return;
  const k=lot(e);
  if(mode==='play'&&k&&!placing){
    e.preventDefault();select(k);if(k!=='hall')drag={k};
  }else if(mode==='view')drag={x:e.clientX,y:e.clientY,x0:pan[0],y0:pan[1]};
});
document.addEventListener('pointermove',e=>{
  if(mode==='view')wakeView();
  if(trip||modal)return;
  const k=lot(e);
  if(drag&&e.buttons===1){
    if(mode==='view'){
      pan=[Math.max(-width*.32,Math.min(width*.32,drag.x0+(e.clientX-drag.x)/scale/2)),Math.max(-height*.31,Math.min(height*.31,drag.y0+(e.clientY-drag.y)/scale/2))];cam=camera();
    }else if(k&&k!==drag.k){drag.k=k;select(k,true)}
  }else if(k&&k!==hover)tip(k);
  else if(!k&&hover)hideTip();
});
window.addEventListener('pointerup',()=>drag=null);
window.addEventListener('blur',()=>{drag=null;hideTip()});
window.addEventListener('click',e=>{
  if(e.target===$('shade'))return close();
  const b=e.target.closest('[data-do]');
  if(b&&!b.disabled)action(b.dataset.do);
  else if(!e.detail&&lot(e))select(lot(e));
});
window.addEventListener('contextmenu',e=>{
  e.preventDefault();
  const k=lot(e);
  if(placing&&!modal)action('cancel');
  else if(k&&k!=='hall'&&mode==='play'&&!modal&&!trip)inspect(k);
});
window.addEventListener('wheel',e=>{if(mode==='view')action(e.deltaY>0?'out':'in')},{passive:true});
window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  Music.start();
  if(e.key==='Escape'){
    if(modal)close();
    else if(mode==='view')action('return');
    else if(mode==='end')action('continue');
    else if(mode==='play')action(placing?'cancel':'menu');
    return;
  }
  if(modal)return;
  if(mode==='view'&&e.code==='KeyV')action('return');
  else if(mode==='play'){
    const key={Space:'go',KeyR:'repeat',Backspace:'undo',KeyV:'view',KeyB:'build'}[e.code];
    if(key){e.preventDefault();action(key)}
  }
});
window.addEventListener('resize',layout);
function skyEffects(w,h,t){
  if(mode==='view'&&daylight||mode==='end'){
    ctx.fillStyle='rgba(31,30,88,.43)';ctx.fillRect(0,0,w,h);
    const g=ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#291e65aa');g.addColorStop(.42,'#a2548721');g.addColorStop(.8,'#ff97435a');g.addColorStop(1,'#ffd99569');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    Land.evening(ctx,frameState(),cam,t);
    for(let i=0;i<160;i++){
      const x=Math.round(w*(.5+.49*Math.sin(i*127))),y=Math.round(h*(.4+.38*Math.cos(i*77)) + 4*Math.sin(i+t));
      ctx.fillStyle='rgba(255,251,155,'+(.55+.45*Math.sin(i+t*2))+')';ctx.fillRect(x,y,2,2);
    }
  }
  if(mode==='end'){
    for(let i=0;i<6;i++){
      const u=((t-die+i*.79)%2.8)/2.8;
      const x=w*(.12+(i%3)*.38),y=h*(i<3?.15:.38);
      for(let j=0;j<38;j++){
        const a=j*2.4,d=(j%2?65:43)*(1-(1-u)**4);
        ctx.fillStyle=['#fff8a6','#ff95ae','#92fff6'][i%3];ctx.globalAlpha=1-u*u;
        ctx.fillRect(Math.round(x+d*Math.cos(a)),Math.round(y+d*Math.sin(a)+55*u*u),2,2);
      }
    }
    ctx.globalAlpha=1;
  }
}
function frame(ms){
  requestAnimationFrame(frame);
  if(ms-tick<30)return;
  clock+=Math.min(.12,(ms-tick)/1000);tick=ms;
  if(mode==='view'&&clock-lastViewMove>4)$('sight').classList.add('quiet');
  const travelPos=travel(clock),w=$('sky').width,h=$('sky').height;
  Land.draw(ctx,w,h,clock,frameState(),cam,mode,route,travelPos,birth);
  skyEffects(w,h,clock);
}
layout();show('title');requestAnimationFrame(frame);
})();
