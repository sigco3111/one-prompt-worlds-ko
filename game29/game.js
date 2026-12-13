// 画面は「選んだ場所でいま決めること」から作る。
(()=>{
'use strict';
const R=Realm,$=id=>document.getElementById(id),num=v=>v.toLocaleString('ko-KR');
const saveKey='kaiten1582.29.1',audioKey='kaiten1582.sound';
function read(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}}
function load(){
 const x=read(saveKey);
 if(!x||![1,2].includes(x.ch)||!Array.isArray(x.land)||x.land.length!==R.maps[x.ch].cities.length)return null;
 if(!x.land.every(l=>l&&['home','free','friend','ally','trade'].includes(l.status)&&Number.isFinite(l.wear)&&Array.isArray(l.build)&&l.build.every(k=>Object.hasOwn(R.works,k))))return null;
 if(!x.land[x.pos]||!R.home(x,x.pos)||!Array.isArray(x.policies))return null;
 if(!['pos','month','ap','g','f','n','built','levies','wins'].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0))return null;
 if(x.ch===2&&(!x.jp?.land||!x.jp.income||!['g','f','n'].every(k=>Number.isFinite(x.jp.income[k]))))return null;
 return x;
}
let sound=read(audioKey)!==false,available=true,notice;
const g={s:R.start(),sel:0,title:true,busy:false,overlay:'',mode:'city',choose,march,cancel};
const map=new Atlas($('terrain'),$('sky'),g);
const my=()=>R.home(g.s,g.sel),place=()=>R.city(g.s,g.sel),area=()=>g.s.land[g.sel];
const I={
  volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  muted:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M10 11h2v6m-2 0h4m-2-10v.3"/>',
  zoom:'<circle cx="10" cy="10" r="6.7"/><path d="M15 15l6 6M7 10h6m-3-3v6"/>',
  map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  next:'<path d="M5 4l8 8-8 8M13 4l8 8-8 8"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  north:'<circle cx="12" cy="12" r="10" stroke-width=".45"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2" stroke-width=".7"/><path d="M12 5l3.5 10L12 13l-3.5 2z" stroke="none" fill="#ffd677"/><path d="M12 19l-3.5-4 3.5-2 3.5 2z" fill="#ba503c" stroke="none"/>',
  build:'<path d="M3 20h18M6 20v-7m12 7v-7M3 12l5-4h8l5 4H3zM6 6l6-4 6 4H6zm4 14v-4h4v4"/>',
  flag:'<path d="M5 22V2m0 2h14l-3 5 3 5H5M8 10l3-3 3 3"/>',
  helm:'<path d="M5 13c0-10 14-10 14 0l3 5-5-1v4l-5-3-5 3v-4l-5 1 3-5zm0 0h14M3 3l9 7 9-7"/>',
  g:'<g stroke="#724216" stroke-width=".8" fill="#efae29"><path d="M3 8v10c0 4 14 4 14 0V8M3 11q7 4 14 0M3 14q7 4 14 0M3 17q7 4 14 0"/><ellipse cx="10" cy="8" rx="7" ry="3.5" fill="#ffda65"/><circle cx="16.5" cy="14.5" r="6.5"/><circle cx="16.5" cy="14" r="5.6" fill="#ffdc65"/><path d="M15 12h3v3h-3z" fill="#8a4c13"/></g>',
  f:'<g transform="rotate(-24 12 12)" stroke="#643c1a" stroke-width=".75"><path d="M2 7q0-4 14-3v15Q2 20 2 16z" fill="#eabd62"/><path d="M3 8h13M3 11h13M3 14h13M3 17h13"/><ellipse cx="16" cy="11.5" rx="5" ry="7.5" fill="#ffe193"/><ellipse cx="16" cy="11.5" rx="3" ry="5" fill="#d9a550"/><path d="M5 6q-2 5 0 12M10 5q-2 6 0 13" stroke-width="2" stroke="#a16a32"/></g>',
  n:'<g stroke-width="1" stroke="#101929"><path d="M5 13C5 3 19 3 19 13l3 6-6-1-4 3-4-3-6 1z" fill="#a04432"/><path d="M7 13q0 9 5 8 5 1 5-8" fill="#334357"/><path d="M3 2q1 8 9 7 8 1 9-7-3 4-9 4-6 0-9-4M3 13h18l-9-3z" fill="#ffdc68"/></g>',
  trade:'<path d="M12 16V2L3 14h8m3-9 6 8h-6M2 17h20l-4 4H6z"/>',
  ally:'<path d="M2 10l6-5 5 2 3-1 6 5-6 7-3 1-4-1-7-8zm11-3-5 5q2 2 5-1l5 5"/>'
};
function icon(id){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+I[id]+'</svg>';}
function btn(act,label,css='',sub='',disabled=false){
  return '<button data-act="'+act+'" class="'+css+'" '+(disabled?'disabled':'')+'>'+label+(sub?'<small>'+sub+'</small>':'')+'</button>';
}
const square=(a,label,ic,cls='')=>'<button title="'+label+'" aria-label="'+label+'" class="square '+cls+'" data-act="'+a+'">'+icon(ic)+'</button>';
const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
const record=(...values)=>'<div class="record">'+values.map(x=>'<span>'+x+'</span>').join('')+'</div>';
const seal='<img src="mon.svg" alt="">',date=()=>R.date(g.s).join("년 ")+"월";
const lord=i=>R.lords[g.s.land[i].status==='home'?'oda':R.city(g.s,i).clan];
const face=i=>'<img class="face" alt="'+lord(i)[1]+'" src="portraits/'+(g.s.land[i].status==='home'?'oda':R.city(g.s,i).clan)+'.svg">';
const costs=t=>"금 "+num(t.g)+" · 군량 "+num(t.f);
const commands=(...buttons)=>'<div class="commands">'+buttons.join('')+'</div>';
const stack=(...buttons)=>'<div class="stack">'+buttons.join('')+'</div>';
const hint=x=>'<div class="tips">'+x+'</div>';
const back=()=>btn('back',"돌아가기",'back');
const subhead=(a,b='')=>'<div class="subhead">'+a+'<small>'+b+'</small>'+back()+'</div>';
const closeButton=()=>btn('close',"닫기",'quiet');
function save(){available=write(saveKey,g.s);if(!available)toast("자동 저장을 사용할 수 없습니다","이 화면에서 계속 플레이할 수 있습니다");}
function toast(title,text='',duration=2600){
 clearTimeout(notice);
 $('toast').hidden=false;
 $('toast').innerHTML='<strong>'+title+'</strong>'+(text?'<span>'+text+'</span>':'');
 notice=setTimeout(()=>$('toast').hidden=true,duration);
}
function system(){
 $('system').innerHTML=square('sound',sound?"음소거":"소리 켜기",sound?'volume':'muted')+(g.title?'':square('menu',"메뉴",'menu'));
}
function modal(id,heading,body,big=false){
 g.overlay=id;map.drag=null;$('veil').hidden=false;
 $('dialog').className=big?'finale':'';
 $('dialog').innerHTML=(big?seal:'')+'<h2>'+heading+'</h2>'+body;
 $('dialog').scrollTop=0;
}
function close(){g.overlay='';$('veil').hidden=true;}
function title(){
 g.title=true;close();system();document.body.className='title';$('play').hidden=true;$('front').hidden=false;
 const saved=load();
 $('start').innerHTML=(saved?btn('resume',"이어서 하기",'major',R.date(saved).join("년 ")+"월 · "+(saved.ch===1?"일본 통일편":"동아시아편")):'')+btn('start',"처음부터",saved?'quiet':'major');
 map.reset('title',0);
}
async function launch(s,restore=false){
 close();g.busy=true;g.s=s;g.sel=s.pos;g.mode='city';g.title=false;
 Music.set(sound);Music.chapter(s.ch);Music.play('build');
 $('front').hidden=true;$('loading').hidden=false;$('toast').hidden=true;document.body.className='';
 try{await map.switch(s.ch);}
 catch{g.busy=false;$('loading').hidden=true;title();modal('error',"지도를 불러올 수 없습니다","<p>연결 상태와 지형 파일을 확인한 뒤 다시 시도하세요.</p>"+closeButton());return;}
 map.reset(s.ch===1&&!restore?'start':'all',s.ch===1&&!restore?640:0);
 if(restore&&s.ch!==1&&!s.end)map.focus(s.pos);
 $('loading').hidden=true;$('play').hidden=false;g.busy=false;system();save();render();events();
}
function goal(){
 const s=g.s,j=s.ch===1;
 modal('goal',j?"제1부 일본 통일":"제2부 동아시아 패권",
  '<p>'+(j?"도쿠가와와 함께 모든 성을 오다의 깃발 아래로. <br>아군의 성과 길로 이어진 적의 성을 고르세요.":"<b class=\"gold\">베이징과 난징</b>을 포함해 20개 도시를 연결하세요.<br>직접 다스리는 도시와 동맹 도시를 함께 셉니다.")+'</p>'+
  row(j?"아군의 성":"직할 도시와 동맹 도시",R.count(s)+' / '+(j?s.land.length:R.goal))+
  (j?'':R.special.map(i=>row(R.city(s,i).name,R.home(s,i)?"확보":btn('go-'+i,"지도에서 보기",'back'))).join(''))+
  '<p class="minor">'+(j?"노란색은 내 영토, 하늘색은 아군입니다. 성을 누르면 상황을 자세히 볼 수 있습니다.":"명 주변의 인접 도시를 차지하면 수비가 약해집니다. 빨간 고리는 명의 증원군으로, 3개월마다 배치가 바뀝니다.")+'</p>'+btn('overview',"전체 지도 보기",'major')+closeButton());
}
function stats(){
 const s=g.s,z=R.income(s);
 modal('stats',"국력 · "+date(),
   row("금",num(s.g)+" · 매달 +"+num(z.g))+row("군량",num(s.f)+" · 매달 +"+num(z.f))+
   row("병력",num(s.n)+" · 모병 +"+num(z.n))+
   row("성 주변 시설",s.built+"곳")+
   (s.ch===2?row("국내 수입",costs(s.jp.income))+row("지원군",num(z.b))+
    s.land.map((l,i)=>['trade','ally'].includes(l.status)?row(R.city(s,i).name+" · "+R.deal(s,i).name,benefit(R.yieldAt(s,i))):'').join('')+
    s.policies.map((k,i)=>{const q=R.council({...s,policies:s.policies.slice(0,i)}).find(x=>Array.isArray(x)&&x[0]===k);return row(q[1],q[2]);}).join(''):'')+
    "<p class=\"minor\">금과 군량은 다음 달에 거둡니다. 전국의 병력은 한 군대로 모입니다.</p>"+closeButton());
}
const cityTitle=c=>g.s.ch===2?c.name:({고후:"고후의 저택",후나이:"후나이의 오토모 저택",우치성:"우치성"})[c.name]||c.name+"성";
function story(){
 const s=g.s,i=g.sel,c=place(),l=area(),z=R.yieldAt(s,i);
 modal('story',cityTitle(c),
   '<div class="info">'+face(i)+'<div><h2>'+lord(i)[1]+'</h2><p>'+c.desc+'</p></div></div>'+
   (my()?row("월수입",costs(z))+(z.n?row("모병 증가량","+"+num(z.n)):'')+
    (l.status==='home'?row("시설",l.build.map(x=>R.works[x]).join(" · ")||"미개발"):'')+
    (s.ch===2&&i===0?row("통일 당시 성 주변",s.jp.land.length+"개 성 · 시설"+s.jp.built+"곳"):''):'')+
   row("이어진 곳",c.near.map(j=>R.city(s,j).name).join(" · "))+
    btn('detail',"가까이서 보기",'major')+(s.ch===2&&i===0?btn('memory',"통일 당시의 일본 보기"):'')+closeButton());
}
// 統一したときの町並みを閲覧する間、現在の世界とカメラをそのまま預かる。
async function memory(){
 const s=g.s;close();g.busy=true;
 if(!g.archive){
  try{await map.load(1);}catch{g.busy=false;toast("일본 지도를 불러올 수 없습니다");return;}
  g.archive={s,cam:{...map.cam}};
  g.s={...s,ch:1,month:s.jp.month,land:s.jp.land,pos:s.jp.pos??0,n:s.jp.n??s.n,end:true};
  g.sel=0;g.mode='city';await map.switch(1);map.reset('all',520);
 }else{
  g.s=g.archive.s;g.sel=0;g.mode='city';await map.switch(2);map.go(g.archive.cam,0);
  g.archive=null;
 }
 g.busy=false;render();
}
function benefit(z){
 return [['g',"금"],['f',"군량"],['n',"모병"],['b',"지원군"]].filter(([k])=>z[k]).map(([k,v])=>v+"+"+num(z[k])).join(" · ");
}
function tip(){
 const s=g.s,i=g.sel,l=area();
 if(!s.ap)return "이번 달 행동은 끝났습니다. <b>다음 달</b>로 넘어가면 수입이 들어옵니다.";
 if(s.ch===1){
   if(!s.built&&!s.levies&&!s.wins&&l.status==='home')return "먼저 <b>건설</b>에서 시장을 열어 월간 금 수입을 늘리세요.";
   if(!s.levies&&!s.wins)return "<b>모병</b>으로 노부나가의 군대에 병력을 모으세요.";
   if(!s.wins)return "<b>진군</b>에서 공격할 성을 고르세요. 서쪽의 빗추 다카마쓰는 수비가 약합니다.";
   if(l.status==='friend')return "도쿠가와는 동맹입니다. 가도를 따라 동쪽 지방으로 갈 수 있습니다.";
 }else{
   if(R.count(s)===1)return "남쪽의 <b>슈리</b>나 <b>부산</b>을 골라 바다를 건너세요.";
   if(l.status==='ally')return "동맹 도시도 아군 영토로 계산합니다.";
 }
 if(s.ch===2&&R.count(s)>=R.goal&&!R.done(s))return '<b>'+remaining(s)+"</b> 확보 시 패권을 얻습니다. 날짜를 눌러 위치를 확인하세요.";
 const front=targets();
 if(front.length&&!front.some(c=>c.win))return "적 수비가 강합니다. 병영을 늘리면 모병 병력이 늘어납니다.";
 if(l.build.length===0&&l.status==='home')return "이 땅에서 <b>"+R.works[place().good]+"</b> 효과는 1.5배입니다.";
 return "성을 골라 개발하거나 진군할 곳을 찾으세요.";
}
function targets(){
 const s=g.s;
 return R.cities(s).filter(c=>!R.home(s,c.id)&&R.path(s,c.id)).map(c=>({...c,...R.battle(s,c.id)})).sort((a,b)=>a.def-b.def);
}
const remaining=s=>R.special.filter(i=>!R.home(s,i)).map(i=>R.city(s,i).name).join(" · ");
const forecastLabel=b=>!b.win?"열세":b.power>b.def*1.5?"압도":"우세";
function faceTop(){
 const s=g.s,i=g.sel,l=area(),t=lord(i),c=place();
 let caption=l.status==='home'?(s.ch===2?i===0?"통일 국가":"일본":t[0]):t[0];
 if(l.status==='friend'||l.status==='ally')caption+=" · 동맹";
 if(l.status==='trade')caption+=" · 교역 중";
 return '<div class="topline">'+face(i)+'<div class="place"><h2>'+cityTitle(c)+'<small>'+caption+'</small></h2><p>'+t[1]+(s.pos===i?" <span class=\"gold\">본대 주둔</span>":'')+'</p></div>'+square('story',"토지와 군주 자세히 보기",'info')+'</div>';
}
function problems(t){
 const s=g.s;
 if(!s.ap)return "이번 달 행동을 모두 썼습니다. 다음 달로 넘어갈 수 있습니다.";
 const need=[['g',"금"],['f',"군량"]].filter(([k])=>t[k]>s[k]).map(([k,v])=>v+": "+num(t[k]-s[k])+" 부족");
 return need.length?need.join(", ")+". 다음 달에 수입이 들어옵니다.":'';
}
function building(k){
 const t=R.build(g.s,g.sel,k);
 return '<button data-act="build-'+k+'" '+(problems(t)?'disabled':'')+'><img class="thumb" src="'+thumbs[k]+'" alt=""><span>'+R.works[k]+(t.good?" <small class=\"gold\" style=\"display:inline\">적합한 땅 ×1.5</small>":'')+'<small>'+({market:"월간 금 수입",farm:"월간 군량 수입",camp:"회당 모병 병력"})[k]+" +"+num(t.amount)+"</small></span><em>금 "+t.g+'</em></button>';
}
function view(){
 const s=g.s,c=place(),i=g.sel,l=area(),j=s.ch===1,d=R.deal(s,i),open=R.path(s,i);
 const thisOne=faceTop(),a=R.recruit(s),m=R.recruit(s,true);
 if(s.end)return thisOne+hint(g.archive?(l.build.length?"성 주변 시설 · "+l.build.map(x=>R.works[x]).join(" · "):c.desc):"패권을 얻었습니다. 곳곳을 자유롭게 둘러볼 수 있습니다.")+commands(btn('detail',"가까이서 보기"),btn('all',"전체 지도 보기"));
 const title=j?"성":"도시";
 if(g.mode==='build'){
  const list=Object.keys(R.works);
  return subhead(c.name+" 건설",l.build.length+' / '+R.slots(s,i)+" 구획")+
    stack(...list.map(building))+(list.some(k=>problems(R.build(s,i,k)))?hint("회색 시설은 금이 부족합니다. 다음 달 수입으로 채울 수 있습니다."):'');
 }
 if(g.mode==='recruit'){
  return subhead("모병","전국에서 본대로")+hint("병력 "+num(s.n)+" → <b>"+num(s.n+a.n)+'</b>')+
   stack(btn('raise',"모병 +"+num(a.n),'major',costs(a),!!problems(a)),
   j?'':btn('mass',"대규모 모병 +"+num(m.n),'',costs(m)+" · 한 번에 2배",!!problems(m)))+
   (problems(a)?hint(problems(a)):j?'':hint("군대가 커질수록 비용도 늘어납니다."));
 }
 if(g.mode==='march'){
   const first=targets()[0];
   return subhead("진군할 곳 고르기",num(s.n)+"명")+
    hint("화살표가 있는 "+title+" 선택. 아군 거점으로는 무료로 이동합니다.")+
    (first?commands(btn('go-'+first.id,first.name+" 보기",'',"수비가 가장 약함 · "+forecastLabel(first)),btn('all',"전체 지도 보기")):commands(btn('all',"전체 지도 보기")));
 }
 if(my()){
  const full=l.build.length>=R.slots(s,i);
  return thisOne+hint(tip())+
   commands(l.status==='home'?btn('build',icon('build')+"건설",s.ap&&!s.built&&!s.levies&&!s.wins?'major':'',full?"개발 완료":"빈 땅 "+(R.slots(s,i)-l.build.length)+"구획",!s.ap||full):btn('move',"이동",'',"비용 없음",i===s.pos),
    btn('recruit',icon('helm')+"모병",s.ap&&s.built&&!s.levies&&!s.wins?'major':'',"병력 +"+num(a.n),!s.ap),
    btn('march',icon('flag')+"진군",s.ap&&s.levies&&!s.wins?'major':'',s.ap?"목적지 선택":"목적지 확인"));
 }
 if(!open){
   const path=findRoad(i);
   return thisOne+hint("아직 길이 이어지지 않았습니다."+(path?"먼저 <b>"+path.name+"</b> 확보가 필요합니다.":''))+
    commands(path?btn('go-'+path.id,path.name+" 보기",'major'):'',btn('home',"본대로 돌아가기"));
 }
 if(g.mode==='pact'||g.mode==='deal'){
   const ally=g.mode==='pact',cost=ally?d.pact:d.fee;
   return subhead(c.name+": "+(ally?"동맹":"교역"),lord(i)[1])+
    '<div class="proposal">'+face(i)+'<span>'+({
     ryukyu:"「섬을 잇는 바닷길을 함께 엽시다」",
     korea:"「해협을 사이에 둔 이웃입니다. 사절선을 오가게 합시다」",
     mongol:"「평원 끝까지 우리 기병은 길을 안다」",
     ayutthaya:"「계절풍이 불 때마다 남쪽의 진귀한 물건을 보내겠습니다」"
    })[c.clan]+'</span></div>'+
    hint(ally?"교역을 이어 가도를 엽니다.<br>아군 도시 +1 · <b>지원군 상시 +"+num(d.b)+'</b>':'<b>'+d.name+"</b> 수입. 이후 동맹을 제안할 수 있습니다.<br>"+benefit(R.yieldAt({...s,land:s.land.map((l,k)=>i===k?{...l,status:'trade'}:l)},i)))+
    commands(btn(ally?'ally':'trade',ally?"동맹 맺기":"교역 시작",'major',"금 "+num(cost),!!problems({g:cost})))+
    (problems({g:cost})?hint(problems({g:cost})):'');
 }
 const b=R.battle(s,i);
 if(d&&g.mode!=='attack'){
   const ally=l.status==='trade';
   return thisOne+hint(!s.ap?"다음 달로 넘어가면 행동할 수 있습니다.":ally?'<b>'+d.name+"</b> 교역 중. 동맹을 맺으면 싸우지 않고 나아갈 수 있습니다.":"수비 병력 "+num(b.def)+" · 특산품 <b>"+d.name+"</b>로 나라를 부유하게 하세요.")+
    commands(btn(ally?'pact':'deal',icon(ally?'ally':'trade')+(ally?"외교":"교역"),'green',ally?"동맹 제안":"금 +"+num(s.policies.includes('convoy')?Math.round(d.g*1.5):d.g)+" / 월"),btn('attack',"진군",'',forecastLabel(b)),btn('home',"본대로"));
 }
 const forecast="<div class=\"vs\">아군 "+num(b.power)+'<b class="'+(b.win?'':'bad')+'">'+forecastLabel(b)+"</b>수비 병력 "+num(b.def)+'</div>';
 const explain=b.win?"승리 확실 · 병력 −"+num(b.loss):"수비 병력 "+num(b.wear)+" 감소 후 철수 · 병력 −"+num(b.loss);
 return thisOne+forecast+hint((b.reserve?"<span class=\"bad\">명의 증원군 +32,000 · "+(s.until-s.month)+"개월 후 재배치</span><br>":'')+
 (b.help>b.reserve?"인접 지원군 "+num(b.help-b.reserve)+" · ":'')+(b.support?"아군 지원군 "+num(b.support):'')+(b.help>b.reserve||b.support?'<br>':'')+
 (l.status==='trade'?"<span class=\"bad\">승리하면 교역이 끊깁니다.</span><br>":'')+explain+
 (problems({f:b.f})?'<br><b>'+problems({f:b.f})+'</b>':''))+
 commands(btn('assault',b.win?"공격":"수비 병력 줄이기",b.win?'hot':'', (b.ship?"해상 이동 · ":'')+"군량 "+num(b.f),!!problems({f:b.f})),
 btn('recruit',"모병",b.win?'':'major',"병력 +"+num(a.n),!s.ap),btn(d?'back':'home',d?"돌아가기":"본대로"));
}
function findRoad(i){
 const s=g.s,seen=new Set([i]),q=[i];
 for(const v of q){
  if(R.path(s,v))return R.city(s,v);
  for(const j of R.city(s,v).near)if(!seen.has(j)){seen.add(j);q.push(j);}
 }
}
function render(){
 const s=g.s,z=R.income(s),j=s.ch===1;
 document.querySelector('header').hidden=!!g.archive;
 $('system').hidden=!!g.archive;
 if(g.archive){
  $('turn').innerHTML="<p>통일 당시의 일본</p>"+btn('memory',"동아시아로",'major');
  $('actions').innerHTML=g.mode==='empty'?'':view();map.changed();return;
 }
 const enough=!j&&R.count(s)>=R.goal;
 const aim=s.end?"패권 달성":j?"일본 통일":enough?remaining(s)+" 확보":"두 수도 포함 20개 도시";
 $('objective').innerHTML=seal+'<div><small>'+date()+'</small><strong>'+aim+'<em>'+R.count(s)+(enough?"개 도시":' / '+(j?s.land.length:R.goal))+'</em></strong></div>';
 $('stock').innerHTML=[['g',"금"],['f',"군량"],['n',"병력"]].map(([k,v])=>'<span>'+icon(k)+'<small>'+v+'</small><b>'+num(s[k])+(k==='n'?'':'<i>+'+num(z[k])+'</i>')+'</b></span>').join('');
 $('turn').innerHTML=s.end?btn('ending',"결말 보기",'major'):"<p>이번 달 행동 "+[1,2].map(k=>'<b class="'+(k<=s.ap?'on':'')+'"></b>').join('')+'</p>'+btn('next',"다음 달"+icon('next'),s.ap?'':'major');
 $('actions').innerHTML=g.mode==='empty'?'':view();
 map.changed();
}
function choose(i){
 if(g.busy)return;
 if(g.mode==='march'&&R.home(g.s,i)&&g.s.pos!==i){execute('move',i);return;}
 g.mode='city';g.sel=i;map.focus(i);Music.play('tap');render();
}
function march(){
 if(g.busy||g.s.end)return;
 g.mode='march';g.sel=g.s.pos;map.reset('all');render();
}
function cancel(){
 if(g.busy)return;
 if(g.mode==='city'){g.mode='empty';render();}
 else{g.mode='city';render();}
}
function events(){
 const s=g.s;
 if(R.done(s)){
  if(s.ch===1){
   Music.play('end');
   modal('united',"천하 통일",'<p>'+date()+". 마지막 성에 금빛 깃발이 섰다.<br>아즈치에 모인 제후 앞에서 노부나가는 해도를 펼쳤다.</p>"+
    record(s.land.length+"개 성","시설 "+s.built+"곳","병력 "+num(s.n))+
    "<p>성곽과 마을의 부가 하나의 일본으로 모인다.<br>이제 바다 너머로 길이 열린다.</p>"+btn('cross',"바다 너머로",'major'),true);
  }else{
   s.end=true;save();render();ending();
  }
  return;
 }
 const q=R.council(s);
 if(q)modal('council',q[1],"<small class=\"gold\">아즈치 회의 · "+date()+'</small><p>'+q[2]+'</p>'+stack(...q.slice(3).map(([k,t,d])=>btn('policy-'+k,t,'',d))));
}
function ending(){
 const s=g.s,allies=s.land.filter(l=>l.status==='ally').length;
 Music.play('end');
 modal('ending',"해천일통",'<p>'+date()+". 베이징과 난징의 사절이 아즈치에 도착했다.<br>"+
  (allies>=4?"동맹의 배가 항구에서 항구로 새 해도를 실어 나른다.":allies?"바다를 건넌 군대와 동맹이 새 질서를 세웠다.":"붉은 성문이 열리고 먼 평원에 금빛 깃발이 펄럭인다.")+
  "<br>비와호가에서 시작한 꿈이 바다와 하늘을 이었다.</p>"+
  record("통일까지 "+s.jp.month+"개월","전체 "+s.month+"개월","영토 "+(R.count(s)-allies)+"개 도시","동맹 "+allies+"개 도시","시설 "+s.built+"곳")+
  btn('admire',"나라 둘러보기",'major')+btn('restart',"다시 하기",'quiet'),true);
}
function execute(type,i=g.sel,k){
 const s=g.s,c=R.city(s,i),old=R.income(s),soldiers=s.n,b=type==='attack'?R.battle(s,i):null;
 const route=type==='move'?R.path(s,i):b?.p;
 const prev=s.land[i].status;
 const finish=()=>{
   g.busy=false;document.body.classList.remove('busy');
   if(!R.order(s,type,i,k)){render();return;}
   const z=R.income(s);
   g.mode='city';map.focus(i);g.sel=i;
   switch(type){
    case 'move': Music.play('tap');toast("본대 이동: "+c.name+"","영토 안에서는 무료로 이동");break;
    case 'build':{
      const name=R.works[k];const u={market:'g',farm:'f',camp:'n'}[k];
      const label={g:"월간 금 수입",f:"월간 군량 수입",n:"회당 모병 병력"}[u];
      toast(c.name+": "+name+" 완공",label+" · "+num(old[u])+' → '+num(z[u]));
      Music.play('build');map.spark(i,'build');break;
    }
    case 'recruit':
     Music.play('recruit');map.spark(s.pos);toast("병력 +"+num(s.n-soldiers),"본대 "+num(soldiers)+' → '+num(s.n));break;
    case 'attack':
     if(b.win){
      Music.play('win');map.spark(i);
      toast(c.name+" 점령","병력 −"+num(b.loss)+" · "+(prev==='trade'?"교역 종료 · ":'')+"월간 금 "+num(old.g)+' → '+num(z.g)+" · 군량 "+num(old.f)+' → '+num(z.f),3100);
     }else{
      Music.play('fail');map.spark(i,'fail');
      toast("본대 철수","병력 −"+num(b.loss)+" · 적 수비 병력 −"+num(b.wear)+". 모병한 뒤 다시 도전할 수 있습니다.");
     }break;
    case 'trade':
     Music.play('trade');map.spark(i);toast(c.name+": "+R.deal(s,i).name+" 도착",benefit(R.yieldAt(s,i))+" · 외교에서 동맹을 맺을 수 있습니다");break;
    case 'ally':
     Music.play('win');map.spark(i);toast(c.name+" 동맹 체결","새 가도 개통 · 지원군 +"+num(R.deal(s,i).b));break;
    case 'policy':
     Music.play('build');break;
   }
   save();map.changed(['attack','trade','ally'].includes(type));render();events();
 };
 if(route&&route.length>1){
   g.busy=true;document.body.classList.add('busy');Music.play('march');map.animate(route,finish);
 }else finish();
}
async function cross(){
 g.busy=true;close();$('toast').hidden=true;$('play').hidden=true;
 Music.chapter(2);Music.play('end');
 const ready=map.load(2);map.reset('all',780);
 try {await Promise.all([ready,new Promise(r=>setTimeout(r,850))]);}
 catch {
  g.busy=false;Music.chapter(1);$('play').hidden=false;
  modal('united',"동아시아 지도를 불러올 수 없습니다","<p>통일 기록은 보관되어 있습니다. 연결 상태와 지형 파일을 확인하세요.</p>"+btn('cross',"새로고침",'major')+btn('restart',"처음부터"));return;
 }
 $('system').hidden=true;
 R.cross(g.s);g.sel=0;g.mode='city';await map.switch(2);
 const home=R.city(g.s,0);
 map.go({x:home.x,y:home.y,a:.23,z:1.08},0);map.reset('all',2200);
 save();render();
 await new Promise(r=>setTimeout(r,2260));
 $('play').hidden=false;$('system').hidden=false;g.busy=false;
 modal('east',"제2부 동아시아","<div class=\"info\"><img src=\"portraits/ming.svg\" alt=\"만력제\"><div><h2>바다 너머의 대국</h2><p>명의 두 수도 <b class=\"gold\">베이징과 난징</b>을 포함한 20개 도시를 아군으로 만들어 패권을 잡으세요.</p></div></div>"+
  "<p class=\"left\">류큐와 조선 등과 교역할 수 있습니다. 동맹을 맺으면 전투 없이 도시와 지원군을 얻습니다.</p>"+
  row("일본에서 오는 월수입",costs(g.s.jp.income))+row("통일 보상","병력 +25,000 · 금 +800 · 군량 +900")+
  btn('close',"새 지도로",'major'));
}
function menu(){
 modal('menu',"해천일통: 1582",
   '<p class="minor">'+(available?"행동할 때마다 자동 저장":"자동 저장을 사용할 수 없습니다")+'</p>'+
   btn('close',"게임으로 돌아가기",'major')+btn('help',"조작법 보기")+btn('sound',sound?"음소거":"소리 켜기")+
   btn('restart',"처음부터")+
   "<p class=\"minor\">지형: Natural Earth / Mapzen·USGS·NOAA<br><a href=\"GEOGRAPHY.md\" target=\"_blank\" rel=\"noopener\">지형 자료</a> · <a href=\"PORTRAITS.md\" target=\"_blank\" rel=\"noopener\">초상화 자료</a> · <a href=\"HISTORY.md\" target=\"_blank\" rel=\"noopener\">역사 자료</a></p>");
}
function help(){
 modal('help',"조작과 화면 안내",row("장소 선택","성이나 이름 클릭")+row("진군할 곳 선택","진군 버튼 또는 지도 위 본대")+
 row("지도 이동","드래그")+row("회전","우클릭 드래그 / Q·E")+row("확대·축소","휠 / +·−")+
 row("전체 지도 표시","지도 버튼 / F")+row("다음 달","오른쪽 아래 버튼 / 스페이스")+row("닫기·돌아가기",'Esc')+
 "<p class=\"left\">매달 두 번 행동할 수 있습니다. 위쪽 자원을 누르면 수입 내역을, 날짜를 누르면 목표를 볼 수 있습니다.</p>"+btn('menu',"메뉴로 돌아가기"));
}
function confirmNew(){
 modal('confirm',"새 역사 시작하기","<p>현재 자동 저장 기록을 덮어쓰고 1582년 아즈치에서 시작합니다.</p>"+btn('new',"처음부터",'hot')+btn('cancelNew',"돌아가기"));
}
function action(act){
 if(g.busy)return;
 const s=g.s;
 if(act==='sound'){sound=!sound;write(audioKey,sound);Music.set(sound);Music.play('tap');system();if(g.overlay==='menu')menu();return;}
 if(act==='restart'||act==='start'){if(load()||!g.title)confirmNew();else launch(R.start());return;}
 if(act==='cancelNew'){if(g.title)close();else if(s.end)ending();else menu();return;}
 if(act==='new'){launch(R.start());return;}
 if(act==='resume'){launch(load()||R.start(),true);return;}
 if(g.title){if(act==='close')close();return;}
 if(act.startsWith('go-')){close();choose(Number(act.slice(3)));return;}
 if(act.startsWith('build-')){execute('build',g.sel,act.slice(6));return;}
 if(act.startsWith('policy-')){close();execute('policy',g.sel,act.slice(7));return;}
 switch(act){
  case 'close':if(g.overlay==='east')map.reset('east',860);close();break;
  case 'memory':memory();break;
  case 'overview':close();map.reset('all');break;
  case 'menu':menu();break;
  case 'help':help();break;
  case 'goal':goal();break;
  case 'stats':stats();break;
  case 'story':story();break;
  case 'detail':close();map.focus(g.sel,true);break;
  case 'cross':cross();break;
  case 'ending':ending();break;
  case 'admire':close();map.reset('all');g.mode='empty';render();break;
  case 'all':map.reset('all');break;
  case 'north':map.go({...map.cam,a:Math.round(map.cam.a/(Math.PI*2))*Math.PI*2},410);break;
  case 'zoomin':map.zoom(1.34);break;
  case 'zoomout':map.zoom(1/1.34);break;
  case 'next':{
   if(!R.next(s))return;
   Music.play('next');const z=R.income(s);
   const mobilized=s.until===s.month+3;
   toast(date(),"금 +"+num(z.g)+" · 군량 +"+num(z.f)+(mobilized?"<br>명이 "+R.city(s,s.reserve).name+"에 증원군 32,000명을 보냄":' '),mobilized?2850:1650);
   if(g.mode==='empty')g.mode='city';save();render();break;
  }
  case 'raise':case 'mass':execute('recruit',g.sel,act);break;
  case 'assault':execute('attack');break;
  case 'trade':case 'ally':case 'move':execute(act);break;
  case 'home':choose(s.pos);break;
  case 'march':march();break;
  case 'back':g.mode='city';render();break;
  case 'build':case 'recruit':case 'attack':case 'deal':case 'pact':
   if(act==='build'&&map.zoomed<1.6)map.focus(g.sel,true);
   g.mode=act;Music.play('tap');render();break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');
 if(!b||b.disabled||g.overlay&&!b.closest('#dialog'))return;
 b.blur();action(b.dataset.act);
});
function escape(){
 if(g.busy)return;
 if(g.overlay){
  if(g.overlay==='confirm')action('cancelNew');
  else if(!['united','council'].includes(g.overlay))close();
 }else if(g.archive)memory();
 else if(!g.title){if(g.mode==='empty')menu();else cancel();}
}
$('veil').addEventListener('click',e=>{if(e.target===$('veil'))escape();});
const held=new Set();
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='Escape'){escape();return;}
 if(g.overlay||g.title||g.busy||e.target.closest('button'))return;
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)action('next');}
 if(e.code==='KeyF')action('all');
 if(['KeyQ','KeyE'].includes(e.code))held.add(e.code);
 if(e.key==='='||e.key==='+')action('zoomin');
 if(e.key==='-')action('zoomout');
});
addEventListener('keyup',e=>held.delete(e.code));addEventListener('blur',()=>held.clear());
let last=0,previousAngle;
function rotate(t){
 if(held.size&&!g.overlay&&!g.title&&!g.busy)map.turn((Number(held.has('KeyE'))-Number(held.has('KeyQ')))*Math.min(t-last,55)*.0017);
 if(map.cam.a!==previousAngle){previousAngle=map.cam.a;document.querySelector('.north svg').style.transform='rotate('+map.cam.a+'rad)';}
 last=t;requestAnimationFrame(rotate);
}
$('lens').innerHTML=square('north',"북쪽을 위로 · 우클릭 드래그 또는 Q/E로 회전",'north','north')+square('zoomin',"확대",'plus')+square('zoomout',"축소",'minus')+square('all',"전체 지도 (F)",'map');
requestAnimationFrame(rotate);
const thumbs={};
for(const k of Object.keys(R.works)){
 const c=document.createElement('canvas');c.width=144;c.height=115;Mini.draw(c.getContext('2d'),k,72,79,130,.3,'#ffa934');thumbs[k]=c.toDataURL();
}
map.switch(1).then(()=>{$('loading').hidden=true;title();}).catch(e=>{$('loading').textContent="지도를 불러올 수 없습니다. 파일을 확인하세요.";console.error(e);});
})();
