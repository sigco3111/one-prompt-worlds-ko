// 物語の進行と操作。保存点は各詠唱・移動・会話の一行ごとに作る。
(()=>{
'use strict';
const {places:P,actors:A,names,stamps}=World;
const {words:W,key,effect,translate}=Magic;
const {icon:I,face,picture}=Art;
const $=id=>document.getElementById(id);
const prefix='opw.game61.soratsuzuri.v1.';
let g, draft, note, current='', shown={}, busy=false, hint=0, intro=true, timer, unavailable=false;
const name=x=>A[x]?.[1]||'';
const ids=()=>P[g.place].slice(3);
const goal=()=>Story.steps[g.step];
const complete=()=>g.step===Story.steps.length;
const pair=v=>v==='send'||v==='swap';
const words=()=>World.vocab(g.step).concat(g.mail>=2?['swap']:[]).filter(x=>x!=='w'&&x!=='a'||g.visited.includes(x==='w'?'class':'mill'));
const emptyDraft=()=>({src:'',el:'',verb:'',to:''});
const btn=(id,label,css='',extra='')=>`<button type="button" data-do="${id}" class="${css}" ${extra}>${label}</button>`;
const icoBtn=(id,ico,label)=>btn(id,I(ico)+`<span>${label}</span>`,'icoBtn',`aria-label="${label}"`);
const soundBtn=()=>icoBtn('sound',Sound.on?'sound':'mute',Sound.on?'소리 켬':'소리 끔');
const seal=(x)=>`<i class="rune ${x}">${I(x)}</i>`;
const orb=(s)=>[0,1].map(i=>s[i]?seal(s[i]):'<i class="rune empty"></i>').join('');
const forceName=s=>[...s].map(e=>W[e][1]).join('＋')||'텅 빔';
function toast(s){
  $('notice').textContent=s;$('notice').className='show';
  clearTimeout(timer);timer=setTimeout(()=>$('notice').className='',2800);
}
function read(slot='auto'){
  try{
    let t=JSON.parse(localStorage.getItem(prefix+slot));
    return t?.version===1&&P[t.place]&&t.step>=0&&t.step<=13&&Array.isArray(t.talk)&&
      Object.keys(A).every(x=>typeof t.field[x]==='string'&&/^[lwa]{0,2}$/.test(t.field[x]))?t:null;
  }catch{return null}
}
function save(slot='auto'){
  if(!g)return;
  g.draft=draft;g.note=note;g.date=Date.now();
  try{localStorage.setItem(prefix+slot,JSON.stringify(g));return true}
  catch{if(!unavailable)toast('저장할 수 없습니다. 브라우저의 저장 설정을 확인해 주세요.');unavailable=true;return false}
}
function close(){$('panel').close();$('panel').innerHTML=''}
function panel(title,html,css=''){
  const p=$('panel');
  p.className=css;
  p.innerHTML=`<div class="panelTop"><h2>${title}</h2>${btn('close',I('close'),'close','aria-label="닫기"')}</div><div class="body">${html}</div>`;
  if(!p.open)p.showModal();
  p.scrollTop=0;
}
function confirmBox(label,message,doIt){
  panel(label,`<p>${message}</p><div class="options">${btn('close','그만두기')}${btn(doIt,label,'primary')}</div>`,'small');
}
function title(){
  clearTimeout(timer);$('notice').className='';
  close();Sound.scene('title');intro=true;current='';g=null;shown={};
  $('play').hidden=true;
  $('land').innerHTML=$('actors').innerHTML=$('dock').innerHTML='';
  $('title').hidden=false;$('sceneEvent').innerHTML='';$('sceneEvent').dataset.cue='';
  const has=read();
  $('title').innerHTML=picture(Art.cover(),undefined,'panorama')+`
    <div class="corner"></div><div class="corner rb"></div>
    <div class="sound">${soundBtn()}</div>
    <div class="cover">
      <div class="crest"><b></b>${picture('<g transform="translate(0 -1)" fill="#fff4c8" stroke="#ab712d" stroke-width="2" stroke-linejoin="round"><path d="M44 20Q28 10 1 6Q4 16 14 17L7 18Q16 29 28 27L23 30Q31 36 44 33M76 20Q92 10 119 6Q116 16 106 17L113 18Q104 29 92 27L97 30Q89 36 76 33"/><path d="M39 11H81V40H39ZM39 11L60 28L81 11M39 40L54 24M66 24L81 40"/><circle cx="60" cy="26" r="6" fill="#d15237"/></g>','0 0 120 44')}<b></b></div>
      <h1>하늘 엮기<span>의</span><br><strong>마법학교</strong></h1>
      <div class="subtitle">${I('l')} 구름바다 우편의 시작 ${I('l')}</div>
      <div class="start">${has?btn('continue',I('book')+'이어서'+I('next'),'primary'):''}
      ${btn('new',I('pen')+'처음부터'+I('next'),has?'paper':'primary')}
      ${read('slot')?btn('load','책갈피에서 다시 시작','link'):''}</div>
    </div>`;
}
function enter(data){
  close();intro=false;
  g=data||World.initial();g.mail??=g.albums.includes(0)?1:0;draft=g.draft||emptyDraft();note=g.note||null;
  if(!data)g.talk=[...Story.welcome];
  $('title').hidden=true;$('title').innerHTML='';
  $('play').hidden=false;current='';hint=0;
  draw();save();
}
function go(place){
  if(!World.open(g.step).includes(place))return;
  close();g.place=place;
  const first=!g.visited.includes(place);
  if(first){g.visited.push(place);g.talk=[...Story.entries[place]]}
  draft={...emptyDraft(),el:draft.el,verb:pair(draft.verb)?'':draft.verb};
  g.undo=[];note=null;hint=0;
  if(!g.talk.length)advance();
  draw();save();
}
function advance(){
  if(!goal()||goal()[0]!==g.place||!goal()[4](g.field))return false;
  if(g.step===7)g.routes.push(effect(g.field.beacon));
  if(g.step===8)g.routes.push(effect(g.field.span));
  if(g.step===10)g.routes.push(effect(g.field.lock));
  if(g.step===11)g.routes.push(effect(g.field.mother));
  if(g.step===12){g.ending=key(g.field.reply);g.talk.push(...Story.finish(g.ending))}
  else g.talk.push(...goal()[5]);
  g.step++;g.cue=g.step;g.undo=[];hint=0;g.won=true;return true;
}
function next(){
  if(!g.talk.length)return;
  g.talk.shift();
  g.won=false;
  const demo=g.talk[0]?.[3]==='demo';
  if(demo){Magic.cast(g.field,'light','l','add');g.seen=['l']}
  if(!g.talk.length){
    g.cue=0;
    if(g.step===13&&!g.celebrated){
      g.celebrated=true;draw();save();endCard();return;
    }
    if(g.mail===2&&g.place==='garden'){
      const delivery=Post.check(g);
      if(delivery.length){g.talk.push(...delivery);g.undo=[];Sound.play('win')}
    }
    if(advance())Sound.play('win');
    else note=null;
  }
  draw();save();
  if(demo){Art.flash('light','','l',true);Sound.play('cast','l')}
}
function select(id){
  if(!ids().includes(id))return;
  const d=draft;
  if(pair(d.verb)&&d.src&&!d.to&&d.src!==id){d.to=id;note=null}
  else{d.src=id;d.to='';note=null}
  draw();save();
}
function choose(x){
  if(!words().includes(x))return;
  if('lwa'.includes(x))draft.el=x;
  else{draft.verb=x;draft.to=''}
  note=null;Sound.play('word',x);draw();save();
}
const reaction={
  l:['반짝. 어두운 곳까지 잘 보여.','따뜻한 불빛. 한 자리 더, 뭐가 어울릴까.'],
  w:['물방울 하나가 하늘 색을 비췄다.','철퍽. 물속에 하늘이 하나 더 있는 것 같아.'],
  a:['바람이 손가락 사이를 간질여!','이 바람, 조금 사과 냄새가 나.'],
  lw:['일곱 색 호가 걸렸다. 빗방울은 하늘의 물감이구나.','무지개다! 만지면 손끝이 일곱 색이 돼!'],
  al:['빛의 깃털이 사뿐히 펼쳐졌다.','예쁜 깃털! 내 고글에도 돋게 할 수 있을까.'],
  aw:['주변이 하얗게 흐려졌다. 물을 바람으로 잘게 하면 안개가 되는구나.','안개 속에서 길을 잃으면 손뼉을 쳐 줘.'],
  ll:['햇무리다! 그림자가 또렷하게, 새까매졌어.','낮이 두 배가 되면 점심시간도 두 번일까.'],
  ww:['비구름이 됐다. 내일 날씨는 여기만 비!','이런, 앞머리에서 비가 내려.'],
  aa:['회오리바람이다! 모자, 잡아!','내 나사가 하늘로…… 아, 돌아왔네.'],
  '':['스르르 풀려서 둘 다 비었어.','지금이라면 어떤 힘도 들어가겠네.']
};
function respond(id,el,verb,before){
  const s=g.field[id], k=key(s), [type,n]=A[id];
  const npc={tea:['「따뜻하네. 홍차 잎이 열릴 것 같아」','「비 오는 날엔 안경에도 우산이 필요해」','「어머, 모자가 먼저 출석해 버리네」'],noa:['「고글이 도움이 됐어!」','「와, 나는 빨래가 아니야!」','「오른쪽 귀에서 왼쪽 귀까지 바람이 뚫고 지나갔어!」'],pip:['그르릉. 배를 위로 하고 볕을 쬔다.','푸루룻! 피피가 코의 물을 튕겼다.','귀가 바람에 나부낀다. 꼬리는 으쓱하게 꼿꼿.'],whale:['별무늬가 빛났다. 크, 하고 짧은 대답.','비 냄새에 지느러미를 폈다.','후웃, 두 배의 숨으로 불어 돌려보냈다!'],moth:['눈부신 듯 날개를 오므렸다.','빗방울 하나를, 날름.','더듬이가 천천히 풀린다.']};
  let speaker=g.visited.includes('mill')&&g.casts%2===0?'noa':'hero';
  let line=reaction[k][speaker==='noa'?1:0];
  if(npc[type]&&verb!=='sub'){
    speaker=type==='whale'&&id!=='calf'?'song':type;
    line=npc[type]['lwa'.indexOf(el)];
  }
  if(verb==='sub'&&s)line=effect(before)+'껍질이'+W[el][1]+'빠지고,'+effect(s)+'만 남았다.';
  if(id==='chime'&&s.includes('w'))line='붕……. 고인 물에 소리가 빨려 들어갔다.';
  if(id==='rotor'&&s==='a')line='날개는 흔들리지만 톱니바퀴까지 움직이기엔 아직 바람이 약하다.';
  if(id==='glass'&&s==='ww')line='거울면이 완전히 흐려졌다. 가느다란 빛도 튕겨 나오지 않는다.';
  if(id==='silk'&&g.step<10&&s.includes('l'))line='파직! 날개에 남은 빛에 놀라고 있다.';
  if(id==='calf'&&g.step<7&&s.includes('w'))line='아직 비의 무게에 지느러미가 들리지 않는다.';
  if(g.seen.includes(k)&&k.length===2&&verb!=='sub'&&id!=='chime'&&id!=='silk'&&id!=='calf')line=inspectObject(g,id);
  return {speaker,line,mood:s.includes('w')?'wow':'happy'};
}
function keep(){
  g.undo.push({...g.field});if(g.undo.length>16)g.undo.shift();
}
function chant(){
  const {src,el,verb,to}=draft;
  if(!src||!el||!verb||pair(verb)&&!to)return;
  const target=pair(verb)?to:src, before=g.field[target], state={...g.field};
  const res=Magic.cast(state,src,el,verb,to,P[g.place][2]);
  if(!res.ok){
    note={speaker:'hero',mood:'wow',line:res.why,fail:true};
    if(g.step<4&&verb==='add'&&g.field[src].includes(el))note.line='같은 힘은 하나만 부를 수 있는 모양이야. 다른 말이나 다른 상대를 시험해 보자.';
    if(g.step<2&&g.field[src].length===2)note.line='두 자리 다 찼어. 지금은 다른 상대로 시험해 보자. 수업에서 비우는 법을 알게 될까.';
    Sound.play('fail');draw();save();return;
  }
  keep();g.field=state;g.casts++;
  note=respond(target,el,verb,before);
  if(verb==='swap')note.line=W[el][1]+'와'+W[before[0]][1]+'가, 자리를 비우지 않고 맞바뀌었다!';
  const found=[];
  for(const id of new Set([src,target])){
    let k=key(g.field[id]);
    if(k&&!g.seen.includes(k)){g.seen.push(k);if(k.length===2)found.push(effect(k))}
  }
  const result=[src,...(target===src?[]:[target])].map(id=>name(id)+' → '+effect(g.field[id])).join('　');
  note.head=(found.length?'새 발견!　':'')+result;
  g.log.unshift([translate(name(src),el,verb,name(to),before),result]);g.log=g.log.slice(0,32);
  let special=false;
  stamps.forEach(([id,k,title,txt,more],i)=>{
    if((src===id||target===id)&&key(state[id])===k&&!g.albums.includes(i)){
      g.albums.push(i);special=true;
      g.talk.push(['hero',txt,'happy'],['ink','기념우표 「'+title+'」를 수첩에 붙였다.'+more,'happy']);
    }
  });
  const letters=Post.check(g,src,el,verb,to,g.undo.at(-1));
  if(letters.length){g.talk.push(...letters);special=true;g.undo=[]}
  let win=advance();
  Sound.play(verb==='sub'?'release':'cast',el);
  if(target==='chime'&&state.chime==='a')Sound.play('bell');
  if(['mother','calf','sky'].includes(target))Sound.play('whale');
  if(verb==='swap')Sound.play('release',before[0]);
  if(win||special||found.length)Sound.play('win');
  busy=true; setTimeout(()=>{busy=false},235);
  draw(target,note.mood);
  Art.flash(src,pair(verb)?to:'',el,win||special||found.length,verb);
  save();

}
function rewind(reset){
  if(reset){
    keep();ids().forEach(id=>{if(id!=='pip')g.field[id]=A[id][2]});
    if(g.place==='gate')g.field.light='l';
  }else if(g.undo.length)g.field=g.undo.pop();
  note={line:reset?'이 장소의 힘을 처음 배치로 되돌렸어. 피피의 짐과 기록은 그대로야.':'바로 전 힘의 배치로 되돌렸어. 말을 바꿔서 시험해 보자.',speaker:'hero'};
  close();draft.to='';draw();save();
}
function draw(bounced,mood){
  const place=g.place, talk=g.talk[0], chapter=P[place];
  Sound.scene(place);
  const fresh=current!==place;
  if(fresh){
    shown={};current=place;
    $('land').innerHTML=Scenery(place);
    $('effects').innerHTML='';
    $('actors').innerHTML=ids().map(id=>`<g id="figure-${id}"></g>`).join('');
  }
  const d=draft;
  for(const id of ids()){
    const emote=bounced===id?mood:talk&&talk[0]===A[id][0]?talk[2]:null;
    const state=[g.field[id],g.step,g.albums.length,g.mail,g.parcel,emote].join(':');
    if(shown[id]!==state){
      $('figure-'+id).innerHTML=Art.actor(id,g,emote);
      shown[id]=state;
    }
  }
  Vignettes.draw(g);
  const away=goal()&&goal()[0]!==place;
  const learned=talk&&[
    ['루크는 「빛」','루크・에나','빛 ／ 부르다'],['「님」은 물','님','물'],['「솔」은','솔','풀다'],['이게 「바람」','필','바람'],['라면 「리오」','리오','건네다'],['트레……','트레','맞바꾸기']
  ].find(([line])=>talk[1].includes(line));
  const outcome=talk&&g.won&&note?.head;
  const aim=learned?'습득　'+learned[1]+' 〈'+learned[2]+'〉':outcome?note.head:complete()?'배달 완료　자유롭게 탐색하자':away?P[goal()[0]][0]+'(으)로 간다':goal()[1];
  $('bar').innerHTML=`<div class="location"><span>${I('pen')}${chapter[0]}</span><small>${chapter[1]}</small></div>
    ${btn(away?'map':'hint',I(learned?'pen':outcome?'check':'goal')+`<span>${aim}</span>`+(away&&!talk?I('next'):''),learned||outcome?'aim award':'aim',talk?'disabled':'')}
    <nav>${!talk?icoBtn('map','map','지도')+icoBtn('book','book','수첩'):''}${soundBtn()}${icoBtn('menu','menu','설정')}</nav>`;
  $('targets').innerHTML=talk?'':ids().map((id,i)=>{
    const [t,n,,,x,y,k]=A[id],s=g.field[id],sel=d.src===id?'selected':d.to===id?'dest':pair(d.verb)&&d.src&&!d.to?'offer':'';
    const top=(y-(Cast.face[t]?355:241)*k)/6;
    const factor=['whale'].includes(t)?1.28:1;
    const center=[14.4,39.1,63.2,86.5][i];
    return btn('target-'+id,`<span class="hit" style="left:${x/12}%;top:${top}%;height:${y/6-top}%;width:${Math.min(24,22*k*factor+(t==='pip'?4:t==='whale'?12:0))}%"></span>
      <span class="tag" style="left:${center}%"><b>${n}</b><span class="capacity">${orb(s)}<em>${effect(s)}</em></span></span>`,
      'target '+sel,`aria-label="${n}　${forceName(s)}　${effect(s)}" aria-pressed="${d.src===id||d.to===id}"`);
  }).join('');
  if(talk){
    $('dock').innerHTML=btn('next',`<div class="portrait">${face(talk[0],talk[2])}</div><div class="dialogue"><b>${names[talk[0]]}</b>${g.won?'<span class="won">'+I('check')+'달성</span>':''}<p>${talk[1]}</p></div><div class="turn">다음 ${I('next')}</div>`,'talk');
  }else{
    const h=d.src, sender=pair(d.verb), picking=sender&&h&&!d.to;
    let help=complete()?'궁금한 상대를 골라 아직 보지 못한 현상이나 기념우표를 찾아보자.':away?'지도에서 다음 장소로. 여기서도 자유롭게 마법을 시험할 수 있어.':'그림 속 사람이나 물건을 골라 살펴보자.';
    if(h)help=inspectObject(g,h);
    if(picking)help='건넬 상대를 그림 속에서 한 명 더 골라 줘.';
    if(d.to)help=inspectObject(g,d.to);
    if(d.verb==='swap'&&picking)help='맞바꿀 상대를 그림 속에서 고르자. 상대에게서 받는 건 왼쪽 자리의 힘이야.';
    if(d.verb==='swap'&&d.to&&!g.field[d.to])help='맞바꿀 상대가 비어 있어. 먼저 뭔가 깃들이게 해 주자.';
    if(g.parcel&&(d.src==='pip'||d.to==='pip'))help='피피가 무지개 물방울을 나르고 있어. 물병에 건네자.';
    const line=note?.line||help;
    const head=note?.head||(note?.speaker?names[note.speaker]:(d.to||h)?name(d.to||h)+'을(를) 살펴봤다':'리카');
    const word=x=>btn('word-'+x,seal(x)+`<b>${W[x][0]}</b><small>${W[x][1]}</small>`,'word '+x+(d.el===x||d.verb===x?' chosen':''),`aria-pressed="${d.el===x||d.verb===x}"`);
    const set=words();
    const available=P[place][2];
    const lhs=set.filter(x=>'lwa'.includes(x)),rhs=set.filter(x=>!lhs.includes(x));
    let ready=h&&d.el&&d.verb&&!picking;
    $('dock').innerHTML=`<div class="reading ${note?.fail?'failure':''}" role="status">
      <div class="tinyFace">${face(note?.speaker||'hero',note?.mood)}</div>
      <div class="remark"><b>${head}</b> <span>${line}</span></div>
      <div class="assist">${icoBtn('undo','undo','되돌리기')}${icoBtn('hint','tip','상담')}</div></div>
      <div class="work">
        <div class="lexicon ${g.mail>=2?'expanded':''}">
          <div class="group forces"><div class="caption">힘</div>${lhs.map(word).join('')}</div>
          <div class="group verbs"><div class="caption">움직임</div>${rhs.map(word).join('')}</div>
        </div>
        <div class="sentence">
          <div class="script"><span>${h?name(h):'상대 고르기'}</span> ${sender?'→ '+(name(d.to)||(d.verb==='swap'?'맞바꿀 상대':'건넬 상대'))+'　':''}${d.el?W[d.el][0]:'…'}・${d.verb?W[d.verb][0]:'…'}${h?btn('clear',I('close'),'clear','aria-label="상대 다시 고르기"'):''}</div>
          <strong>${!h?'그림 속에서 상대를 고르자':picking?d.verb==='swap'?'맞바꿀 상대를 고르자':'그림 속에서 건넬 상대를 고르자':!d.el&&!d.verb?'「힘」과 「움직임」을 하나씩 고르자':translate(name(h),d.el,d.verb,name(d.to),g.field[d.to])}</strong>
          ${available!=='lwa'?'<small>이 하늘에서 부를 수 있는 힘　'+(available?forceName(available):'없음')+'</small>':''}
        </div>
        ${btn('chant',I('pen')+'외운다','chant primary',ready?'':'disabled')}
      </div>`;
    if(!g.undo.length)$('dock').querySelector('[data-do=undo]').disabled=true;
  }
  $('play').classList.toggle('speaking',!!talk);
  if(fresh&&window.matchMedia('(prefers-reduced-motion:no-preference)').matches)$('stage').animate([{opacity:.5},{opacity:1}],{duration:330});
}
function map(){
  const unlocked=World.open(g.step);
  panel(I('map')+' 구름바다 항로도',`<p class="callout">${I('goal')}${goal()?P[goal()[0]][0]+'　'+goal()[1]:'어느 장소로든 돌아갈 수 있습니다. 우표를 찾으러 나가 볼까요.'}</p>
    <div class="places">${Object.entries(P).map(([id,[label,sub]],i)=>{
      const open=unlocked.includes(id),here=id===g.place,next=id===goal()?.[0];
      const tag=here?'현재 위치':next?'목적지':!g.visited.includes(id)?'새 소식':'';
      const img=open?'<img alt="" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(picture(Scenery(id))).replaceAll("'","%27")+'">':I('lock');
      return btn('go-'+id,img+'<b>'+(open?label:'？？？')+'</b><small>'+(open?sub:['','','','','구름 너머','물소리가 난다','먼 천둥','노래의 여운','별의 소식'][i]||'미답의 항로')+'</small>'+(open&&tag?'<em>'+tag+'</em>':''),'place '+(next?'nextPlace':here?'here':''),open?'':'disabled');
    }).join('')}</div><div class="horizon">${Art.horizon()}<span>이 앞은, 지도에 이름 없는 일곱 섬</span></div>`,'map');
}
function book(tab='lex'){
  const tabBar=[['lex','말'],['post','배달'],['work','현상'],['journal','기록'],['stamps','우표 '+g.albums.length+'/8']].map(([id,n])=>btn('tab-'+id,n,id===tab?'active':'')).join('');
  let page='';
  if(tab==='lex'){
    const meaning={l:'빛을 깃들이면 주변을 환하게 비춘다.',w:'물은 한 방울이라도 다른 힘과 섞인다.',a:'산들바람은 날개나 톱니바퀴를 움직이는 힘.',add:'하늘에서 힘을 하나 부른다. 같은 힘은 하나까지.',sub:'고른 힘 하나를 하늘로 흘려보낸다.',swap:'자리가 다 차도 고른 힘과 상대의 왼쪽 힘을 맞바꿀 수 있다. 다른 힘끼리 시험해 보자.',send:'그림에서 보낸 쪽을 고르고, 힘과 리오를 고르고, 받을 쪽을 그림에서 고른다. 같은 힘도 둘 겹칠 수 있다.'};
    page='<h3>한 사람에 두 자리. 힘과 움직임을 한 마디씩.</h3>'+words().map(x=>`<div class="entry">${seal(x)}<b>${W[x][0]}<small>${W[x][1]}</small></b><p>${meaning[x]}</p></div>`).join('')+
    '<h3>수업 본보기</h3><p>루크・에나　→　문등에 빛을 하나 부른다.</p>'+
    (g.step>=2?'<p>백지풀에 빛과 물. 순서를 바꿔도 무지개가 된다.</p>':'')+
    (g.step>=3?'<p>님・솔　→　성도판에서 물을 하나 풀어낸다.</p>':'')+
    (g.step>=5?'<p>필・리오　→　종에서 큰 풍차로 바람을 하나 건넨다.</p>':'')+
    (g.step>0?'<p>배달고양이 피피는 힘을 지닌 채로 이동한다. 가는 곳에 따라 부를 수 없는 힘도 나를 수 있어.</p>':'');
  }else if(tab==='post'){
    const [title,line,tip]=Post.request(g);
    page='<h3>들르는 우편　'+title+'</h3><p>'+line+'</p><p class="callout">'+(g.mail===4?'배달 완료':g.parcel?'무지개 물방울 배달 중':'본편과는 다른 작은 배달입니다')+'</p><details><summary>'+(g.mail===4?'편지 한 구절':'단서 읽기')+'</summary><p>'+tip+'</p></details><p>'+btn('map',I('map')+' 지도로','primary')+'</p>';
  }else if(tab==='work'){
    page='<h3>두 자리에서 본 것</h3><div class="discoveries">'+Object.keys(Magic.works).filter(k=>k.length===2).map(k=>{
      let known=g.seen.includes(k);return '<div>'+ (known?orb(k):orb(''))+'<b>'+(known?effect(k):'미발견')+'</b><small>'+(known?forceName(k):'？ ＋ ？')+'</small></div>';
    }).join('')+'</div><p>아직 못 본 조합도 말만 알고 있으면 언제든 시험할 수 있다. 두 자리에 넣는 순서는 자유.</p>';
  }else if(tab==='journal'){
    page='<h3>여행 책갈피</h3>'+Story.steps.slice(0,Math.min(g.step+1,13)).map(([id,n],i)=>`<p class="row">${I(g.step===i?'goal':'check')}${P[id][0]}　${n}</p>`).reverse().join('')+
    '<h3>최근 실험　전체 '+g.casts+' 회 중 최근 32건</h3>'+g.log.map(([spell,result])=>'<p class="row">'+spell+'<br><b>'+result+'</b></p>').join('');
  }else{
    page='<h3>들렀다 간 기념우표</h3>'+stamps.map(([id,k,n,line,more],i)=>{
      const has=g.albums.includes(i), seen=g.visited.some(p=>P[p].slice(3).includes(id));
      return `<div class="stamp ${has?'':'unknown'}"><i>${I(has?k[0]:'mail')}${has?I(k[1]):''}</i><div><b>${has?n:seen?name(id)+'의 우표':'여행지에서'}</b><p>${has?more:seen?['풍차의 열쇠구멍을 잘 보자.','비 오는 날 등굣길은 무슨 색?','교실에서 한숨 돌리기. 안경을 흐리게 하려면?','물고기가 기뻐할, 더할 나위 없는 비.','높은 곳을 무서워하는 그에게 깃털을 선물하고 싶다.','고양이는 넉넉한 볕을 좋아해.','돌에도 저 아이와 같은 깃털이 있다면.','잠자리 대신 안개를 직접 둘러보면?'][i]:'아직 모르는 풍경의 소인.'}</p></div></div>`;
    }).join('')+(g.albums.length===8?'<p class="callout">여덟 장 모두 모았습니다. 소인 뒤에 작은 글씨로 「칠섬 순회편・부배달인 리카」.</p>':'');
  }
  panel(I('book')+' 하늘 엮기 수첩','<div class="tabs">'+tabBar+'</div>'+page);
}
function tips(){
  if(complete()){book('stamps');return}
  const [loc,task,h1,h2]=goal(), elsewhere=loc!==g.place;
  const status={
    pier:['배','boat','항로등','beacon'],ruins:['거울','glass','다리','span'],storm:['나방','silk','잠자리','fog'],heart:['폴타','mother','수금','harp','돌','echo']
  }[loc];
  let line='';
  if(status&&[7,8,9,11].includes(g.step))for(let i=0;i<status.length;i+=2)line+=status[i]+'＝'+effect(g.field[status[i+1]])+'　';
  panel(I('tip')+' 작전 회의',`<h3>${P[loc][0]}　${task}</h3>
    ${elsewhere?'<p>여기는 '+P[g.place][0]+'. 계속하려면 지도에서 이동해 줘. 지금 있는 곳에서 먼저 실험해도 괜찮아.</p>'+btn('map','지도 열기','primary'):
      (line?'<p class="callout">'+line+'</p>':'')+'<p>'+h1+'</p>'+(hint?'<p class="callout">'+h2+'</p>':btn('more','더 구체적인 힌트 보기','outline'))}
    <p class="fine">힘의 배열을 바꾸려면 상대를 고른 다음 말을 고릅니다. 「되돌리기」는 바로 전 한 수, 「설정」에서는 장면의 힘을 처음 배치로 되돌릴 수 있습니다.</p>`,'small');
}
function menu(){
  const manual=read('slot');
  panel(I('menu')+' 여행 설정',`<div class="options">
    ${soundBtn()}${btn('help',I('book')+'놀이 방법')}
    ${btn('save',I('save')+'책갈피에 저장')}
    ${btn('load',I('book')+'책갈피 읽기','',manual?'':'disabled')}
    ${!g.talk.length?btn('reset',I('undo')+'장면 되돌리기'):''}
    ${complete()&&!g.talk.length?btn('end',I('mail')+'수료증'):''}
    ${btn('leave','표지로')}</div>
    <p>${unavailable?'저장할 수 없습니다. 브라우저의 저장 설정을 확인해 주세요.':'대화나 영창 때마다 자동 저장. 책갈피에는 따로 한 곳, 좋아하는 시점을 남길 수 있습니다.'}</p>
    <p class="fine">책갈피　${manual?P[manual.place][0]+'　'+new Date(manual.date).toLocaleString('ko-KR'):'사용 안 함'}</p>`,'small');
}
function help(){
  panel('놀이 방법',`<h3>그림 만지기</h3><p>사람이나 물건, 또는 그 아래 이름표를 눌러 살펴봅니다. 둥근 자리는 두 개. 색과 표시가 지금 깃든 힘입니다.</p>
  <h3>말 엮기</h3><p>힘과 움직임에서 하나씩 골라 해석을 읽고 「외운다」. 고른 말은 남으니 한 마디만 바꾸거나 다른 상대로 시험할 수 있습니다. 상대 옆의 × 로 다시 고를 수 있습니다.</p>
  <h3>막혔을 때</h3><p>「상담」으로 단서를 읽을 수 있습니다. 「되돌리기」로 한 수 전으로. 이동이나 과제 달성, 배달의 진전에서 구분됩니다. 실패해도 힘은 줄지 않습니다.</p><p>지도로 이동해도 장면마다의 상태는 남습니다. 수첩에서 말과 실험, 들렀다 간 우표를 확인할 수 있습니다.</p>${btn('menu','설정으로 돌아가기')}`,'small');
}
function endCard(){
  panel('제1화　배달 완료',`<div class="diploma">
    ${picture('<g transform="translate(146 205) scale(.55)">'+Cast('hero','happy')+'</g><g transform="translate(44 198) scale(.49)">'+Cast('noa','happy')+'</g><g transform="translate(236 186) scale(.32)">'+Cast('pip','happy')+'</g>','-40 0 342 212')}
    <h2>하늘 엮기 첫 배달증</h2><p>리카 님　당신이 엮은 「${effect(g.ending)}」의 우표를 구름바다 우편의 첫 한 장으로 여기에 기록합니다.</p>
    <p>영창 ${g.casts} 회　발견한 두 힘의 조합 ${g.seen.filter(x=>x.length===2).length} / 6<br>기념우표 ${g.albums.length} / 8</p>
    <b>다음 여행으로　「지도에서 사라진 일곱 섬」</b></div>
    <div class="options">${btn('close','방과 후 탐색','primary')}${btn('leave','표지로')}</div>`,'small');
}
function act(action){
  if(busy&&(action==='chant'||action==='next'))return;
  Sound.start();
  const [cmd,arg]=action.split('-');
  if(!['chant','word','sound'].includes(cmd))Sound.play(['menu','book','map','tab','go','next'].includes(cmd)?'paper':'click');
  switch(cmd){
    case 'sound':Sound.toggle();if(intro)$('title').querySelector('.sound').innerHTML=soundBtn();else {draw();if($('panel').open)menu()}break;
    case 'new':if(read())confirmBox('처음부터','자동 저장을 새 여행으로 덮어씁니다. 책갈피는 남습니다.','restart');else enter();break;
    case 'restart':enter();break;
    case 'continue':enter(read());break;
    case 'next':next();break;
    case 'target':select(arg);break;
    case 'word':choose(arg);break;
    case 'clear':draft.src=draft.to='';note=null;draw();save();break;
    case 'chant':chant();break;
    case 'menu':menu();break;
    case 'close':close();break;
    case 'undo':rewind(false);break;
    case 'help':help();break;
    case 'reset':confirmBox('장면 되돌리기','이 장소의 힘만 처음 배치로 되돌립니다. 이야기・발견・피피가 나르는 힘은 그대로입니다.','restore');break;
    case 'restore':rewind(true);break;
    case 'map':map();break;
    case 'go':go(arg);break;
    case 'hint':hint=0;tips();break;
    case 'more':hint=1;tips();break;
    case 'book':book();break;
    case 'tab':book(arg);break;
    case 'leave':save();title();break;
    case 'save':if(read('slot'))confirmBox('책갈피 덮어쓰기','이전 책갈피에 지금의 여행을 덮어씁니다.','write');else act('write');break;
    case 'write':close();toast(save('slot')?'책갈피에 저장했습니다':'저장하지 못했습니다');break;
    case 'load':confirmBox('책갈피 읽기','저장한 시점으로 돌아가 자동 저장을 갱신합니다.','read');break;
    case 'read':if(read('slot'))enter(read('slot'));break;
    case 'end':endCard();break;
  }
}
document.addEventListener('keydown',e=>{
  if(!intro&&g.talk.length&&!$('panel').open&&['Enter',' '].includes(e.key)&&!e.repeat&&(!document.activeElement.closest('button')||document.activeElement.dataset.do==='next')){
    e.preventDefault();act('next');
  }
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(b&&!b.disabled)act(b.dataset.do);
});
$('panel').addEventListener('cancel',e=>{e.preventDefault();close()});
title();
})();
