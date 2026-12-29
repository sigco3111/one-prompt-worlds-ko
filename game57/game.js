'use strict';
(()=>{
  const $=q=>document.querySelector(q);
  const stage=$('#stage'), screen=$('#screen'), modal=$('#modal');
  const key='kitsunebi-57-v1';
  let s=null,muted=false,available=true,saved=null,dialog='',previousFocus,pauseUntil=0;
  const cast=[
    {stop:'저녁고요 다리',mark:'등', title:'행선지 없는 승차권',
      opening:'눈을 뜨니 낯선 열차 안.\n주머니에는 행선지가 비어 있는 승차권.',
      hello:'「아침 역에서 내리려면 네 사람의 표식을 모아야 해. 우선 나랑 한 판 하자」',
      tell:'강한 패를 보여 주면 곧이곧대로 믿는다. 되받아 올리는 건 마지막 판뿐.',
      farewell:'「훌륭해. 이 구멍으로 바깥을 들여다봐」',
      story:'첫 표식을 달빛에 비춘다. 작은 구멍 너머로 그리운 마을의 불빛이 보였다.',
      lost:'「큰 패로 올려서 믿게 만들었으면, 다음엔 작은 패라도 같은 얼굴로 올려 봐」'},
    {stop:'꽃구경 골목',mark:'꽃', title:'거짓말쟁이의 하나미치',
      opening:'벚꽃 흩날리는 너머, 밤에만 열리는 연극 막사.\n한 배우가 당신 앞에 걸터앉는다.',
      hello:'「배우의 거짓말을 꿰뚫어 볼 수 있겠어? 도망치는 솜씨라면 당신보다 훨씬 빨라」',
      tell:'작은 패부터 끊는 편. 약해도 자주 걸어 온다.',
      farewell:'「방금 그 얼굴, 아주 좋았어. 잊지 말아 줘」',
      story:'두 표식을 겹치자 바람에 날리던 꽃잎 하나가 창을 빠져나와 무릎에 내려앉았다.',
      lost:'「내가 올릴 때마다 내려 준다면, 어떤 패라도 대박이겠네」'},
    {stop:'은빛 고개',mark:'눈', title:'멈춰 버린 회중시계',
      opening:'눈 덮인 고개에 이르자 시계바늘이 멈췄다.\n옆자리 노신사가 소리 없는 차 안에서 패를 섞는다.',
      hello:'「아침을 기다리는 건 질색이라네. 좋은 패는 얼른 쓰지. 다섯 점 승부는 좋아하나?」',
      tell:'강한 패를 먼저 끊는 편. 조금만 의심해도 되받아 올린다.',
      farewell:'「이제 바늘을 움직여도 되겠군」',
      story:'시계가 다시 돌아가고 그 마을 건널목 소리가 들렸다. 아침에 누군가와 나눈 약속이 떠오른다.',
      lost:'「처음부터 큰 승부에 붙을 필요는 없지. 내 큰 패가 사라진 뒤여도 늦지 않아」'},
    {stop:'새벽의 경계',mark:'새벽', title:'아침을 맡은 자',
      opening:'밤의 끝. 역장의 흰 꼬리가 창밖의 별을 가린다.\n오래전의 약속이 마침내 말이 되었다.',
      hello:'「『첫차가 닿으면 마중 가겠다』. 기다리는 아이가 있군요. 그럼 마지막 검표를」',
      tell:'바로 앞의 한 장에 민감하다. 여러 번 올리면 경계를 푼다.',
      farewell:'「부디 발밑을 조심하세요. 여기서부터는 아침입니다」',
      story:'네 표식이 하나의 선으로 이어진다. 행선지 칸에 낯익은 역 이름이 떠올랐다.',
      lost:'「어제의 거짓말은 단 한 번의 진심으로 덮어쓸 수 있습니다」'}
  ];
  const lines=[
    ['네가 올린다면 큰 패겠지?','아직은 네 얼굴을 기억하는 중이야.','또 나를 놀릴 셈이지?','세 점으로 하지. 받을래?','여기서는 내릴게. 뭘 들고 있었어?','그쪽이 진짜였어?!','어라, 좋은 패였지?','다음 한 장도 기대되는걸.','뭐, 그 패로 올렸다고?','흠, 비밀로 하는구나.'],
    ['그 자신감, 진짜 같네.','저기, 어떤 역이 좋아?','강한 척하는 솜씨가 좋네.','한 막 더, 어때?','어머, 무서워. 먼저 하세요.','나보다 좋은 배우네.','후후, 박수는 고마워.','서로 서로 그렇네.','나까지 속았어!','그대로 막을 내리는구나.'],
    ['아무래도 올릴 때는 진심인 모양이군.','1초만 있으면 얼굴은 읽지.','그 큰소리, 믿지는 않겠네.','조금은 서두르자고.','이런, 바늘을 멈춰 주게.','졌네. 정확한 한 수였어.','나이 든 공이란 말이지.','딱, 같은 시각이군.','뭐라고, 그 작은 패로?','비밀도 또 하나의 흥이지.'],
    ['당신이 올린 패에는 힘이 있습니다.','그림자 길이로 거짓이 보입니다.','그 강한 척, 겉치레 아닌가요?','새벽까지 조금만 더.','한 걸음, 양보하겠습니다.','아침이 가까워졌네요.','아직 밤은 깊습니다.','마음이 겹쳤네요.','이런, 멋진 거짓말.','그림자에 감춰 두시는군요.']
  ];
  const icons={
    audio:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
    mute:'<path d="M2 9h4l5-5v16l-5-5H2z" fill="currentColor"/><path d="m15 9 7 7m0-7-7 7"/>',
    menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
    book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
    chart:'<path d="M4 3h16v18H4zm4 5h8m-8 4h8m-8 4h5"/>',
    next:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    up:'<path d="m4 12 8-7 8 7m-16 7 8-7 8 7"/>',
    close:'<path d="M5 5l14 14m0-14L5 19"/>',
    seal:'<path d="M1 7h22v3a2 2 0 0 0 0 4v3H1v-3a2 2 0 0 0 0-4zM16 7v10"/>',
    eye:'<path d="M1 12q11-15 22 0-11 15-22 0z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
    fox:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M2 2l7 4h6l7-4-1 10 2 3-6 2-5 6-5-6-6-2 2-3zm3 9 2 3 3 1-1-3zm14 0-4 1-1 3 3-1zm-9 6 2 3 2-3z"/>'
  };
  function icon(name) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>';
  }
  const p=()=>Kisha.riders[s.id],c=()=>cast[s.id];
  const btn=(action,text,cls='',extra='')=>'<button data-do="'+action+'" class="'+cls+'" '+extra+'>'+text+'</button>';
  const small=(action,i,name,full=false)=>btn(action,icon(i)+(full?name:''),'util'+(full?' full':''),'aria-label="'+name+'" title="'+name+'"');
  const audioBtn=()=>small('audio',muted?'mute':'audio',muted?'소리 켜기':'소리 끄기');
  function resize(){stage.style.setProperty('--scale',Math.min(innerWidth/1280,innerHeight/720))}
  addEventListener('resize',resize);resize();
  function readSave(){
    try{
      muted=localStorage.getItem(key+'-mute')==='1';
      const state=JSON.parse(localStorage.getItem(key));
      if(state && state.v===1&&state.s && Kisha.riders[state.s.id] && ['intro','table','won','lost','end'].includes(state.s.scene))saved=state.s;
    }catch{available=false}
    Sound.init(muted);
  }
  function save(){
    if(!s)return;
    saved=structuredClone(s);
    try{localStorage.setItem(key,JSON.stringify({v:1,s}));available=true}
    catch{available=false}
  }
  function logos(){
    return '<div class="crest"><i></i>'+icon('fox')+'<i></i></div><h1>여우불 야행</h1><div class="roman">KITSUNEBI EXPRESS</div>';
  }
  function title(){
    const resume=saved && saved.scene!=='end';
    View.set({big:true,id:0,mood:'idle'});
    return '<div class="top titleTools">'+audioBtn()+small('menu','menu','메뉴')+'</div>'+
    '<section class="cover">'+logos()+
      '<p>그 한 장으로, 그 녀석의 읽기를 배신하라.</p><div class="titleActions">'+
      btn(resume?'resume':'new',icon('seal')+(resume?'이어서 하기':'승차하기')+icon('next'),'gold mainButton')+
      '<div class="links">'+(saved?btn(resume?'new':'resume',resume?'처음부터':'여행 기록','textBtn'):'')+
      btn('help',icon('book')+'놀이 방법','textBtn')+'</div></div></section>'+
      '<div class="credit">일대일 허풍 카드 승부</div>';
  }
  function header(){
    const num=['첫','두','세','네'][s.id];
    return '<header><span class="brand">'+icon('fox')+'여우불 야행</span>'+
      '<div class="route">'+Array.from({length:4},(_,i)=>'<i class="'+(i<s.id?'passed':i===s.id?'here':'')+'"></i>').join('')+'</div>'+
      '<span class="location">'+num+'번째 자리　'+c().stop+'</span>'+
      (s.scene==='table'?'<span class="round">'+(s.short?'단기 재대결　':'')+(s.over?'연장　':'')+'<b>'+s.n+'</b> / '+s.limit+' 판</span>':'')+
      '<div class="top">'+(s.scene==='table'?small('history','chart','대국 기록',true):'')+
      small('help','book','놀이 방법',true)+audioBtn()+small('menu','menu','메뉴')+'</div></header>';
  }
  function stamps(){
    return '<div class="ticket"><div>여우불 야행<span>승차권</span></div>'+
      cast.map((t,i)=>'<div class="stamp '+(i<s.stamps.length?'ink':'')+'">'+(i<s.stamps.length?t.mark:'')+'</div>').join('')+
      '<span class="serial">No. 0057</span></div>';
  }
  function chapter(){
    const intro=s.scene==='intro',lost=s.scene==='lost';
    View.set({big:true,id:s.id,mood:intro?'idle':'smile'});
    const headline=intro?c().title:lost?'한 판 더?':'검표 도장 획득';
    return header()+'<section class="chapter enter">'+
      '<div class="eyebrow">'+p().role+'　'+p().name+' <small>（'+p().kana+'）</small></div>'+
      '<h2>'+headline+'</h2>'+
      (intro?'<p>'+c().opening+'</p><p class="quote">'+c().hello+'</p>'+
        '<div class="tell"><b>치는 법</b> '+c().tell+'</div>':
        '<div class="finalScore">당신　<b>'+s.score[0]+'</b> － <b>'+s.score[1]+'</b>　'+p().name+'</div>'+
        '<p class="quote">'+(lost?c().lost:c().farewell)+'</p>'+
        (lost?'<p>단기 재대결은 상대의 읽기를 이어받아,\n점수를 처음부터 다시 해 6판으로 결판.</p>':'<p>'+c().story+'</p>'))+
      (lost?'<div class="row">'+btn('retry','같은 자리 처음부터','dark')+btn('short','단기 재대결 '+icon('next'),'gold')+'</div>':
        btn('next',(intro?p().rounds+'판 이기면 승리':s.id===3?'종착역으로':'다음 자리로')+icon('next'),'gold chapterBtn'))+
      '</section><div class="ticketWrap">'+stamps()+'</div>';
  }
  function ending(){
    View.set({big:true,id:0,mood:'idle',end:true});
    return '<div class="top titleTools">'+audioBtn()+small('menu','menu','메뉴')+'</div>'+
      '<section class="ending enter"><div class="eyebrow">종 착 역</div><h2>아침 고요</h2>'+
      '<p>승강장에서 흔들리는 작은 빨간 모자.<br>그날 마중을 기다리던 것은<br>어린 시절의 나 자신이었다.</p>'+
      '<p>「잘 왔어. 이번엔 같이 돌아가자」</p>'+
      '<div class="endticket">'+stamps()+'</div>'+
      '<div class="totals">'+[['대국',s.stats.rounds],['승리',s.stats.wins],['허풍 성공',s.stats.bluffs],['본명 유인 승리',s.stats.catches]].map(([t,v])=>'<span>'+t+' <b>'+v+'</b></span>').join('')+'</div>'+
      '<div class="row">'+btn('title','표제로','dark')+btn('new','다시 승차하기','gold')+'</div>'+
      '<small>여우불 야행　　끝　　／　　제작　GPT-6.3 Astra</small></section>';
  }
  function readClass(value){return value>=62?'strong':value<=39?'weak':'unsure'}
  function readHint(value){
    const level=readClass(value);
    return level==='strong'?'진심으로 읽어 내리기 쉽다':level==='weak'?'허풍으로 읽어 받기 쉽다':'속내를 떠보는 중';
  }
  function gauge(){
    const o=s.outcome,v=s.read,d=o?v-o.before:0;
    return '<div class="gauge plate '+readClass(v)+'">'+
      '<div class="meterTitle">'+icon('eye')+p().name+'의 읽기 <span>올렸을 때의 진심도</span><b>'+v+'</b></div>'+
      '<div class="track"><i style="left:'+v+'%;--from:'+(-d*2.97)+'px"></i></div>'+
      '<div class="meterEnds"><span>허풍</span><span>진심</span></div>'+
      '<div class="readHint">'+(o&&Kisha.decided(s)?'이 자리의 마지막 읽기':s.n===s.limit&&s.score[0]>=s.score[1]&&!o?'마지막 판이라 내리지 않는다':readHint(v))+'</div></div>';
  }
  function talk(){
    const o=s.outcome;
    let i=s.read>=62?0:s.read<=39?2:1;
    if(s.phase==='react')i=3;
    else if(s.phase==='show')i=4;
    else if(o){
      i=o.fold===1?(o.shown?(o.card<=4?8:0):9):o.winner===0?5:o.winner===1?6:7;
    }
    let words=lines[s.id][i];
    if(s.phase==='react'&&s.stake===5)words=['여기서 다섯 점이야. 역전을 노릴게!','다섯 점으로 할까. 도망가도 괜찮아?','다섯 점으로 하지. 받겠나?','다섯 점으로 밤을 끝냅시다.'][s.id];
    else if(s.echo && (s.phase==='show'||o?.fold===null)){
      const x='앞의 「'+s.echo.rank+'」';
      words=x+(s.echo.fold?['이 아직 살아 있어. 또 큰 패겠지?','을 보고는 무서워서 못 타겠어.','이 잊히지 않는군. 내리겠네.','을 믿고 여기서 물러나겠습니다.'][s.id]:
        ['을 보고 또 거짓말이라 생각했어.','으로 맛을 들였다 싶었지.','을 보고 강한 척이라 여겼네.','을 떠올려 허풍으로 읽었습니다.'][s.id]);
    }
    else if(o?.fold===1&&o.shown&&o.card===5)words=lines[s.id][1];
    else if(s.n<s.limit&&s.streak>=3&&!o&&s.phase!=='react')words=['계속 올리네. 조금 수상한데.','그렇게 자주 큰 패가 오진 않겠죠?','올리기만 해서는 믿기지 않는군.','너무 이어지면 거짓도 비칩니다.'][s.id];
    else if(s.n===1&&s.id===0&&!o&&s.phase!=='react')words=s.phase==='bet'?'자, 몇 점 걸래?':'숫자가 큰 쪽이 이긴다. 네가 먼저 한 장 골라.';
    else if(s.n===s.limit&&!o&&s.phase!=='react')words=s.score[0]>=s.score[1]?'마지막 승부. 여기선 내릴 수 없어.':'이게 마지막 승부다.';
    return '<div class="speech plate"><span>'+p().role+'　<b>'+p().name+'</b></span><p>'+words+'</p></div>';
  }
  function points(){
    const o=s.outcome;
    const value=(i)=>'<div class="score s'+i+(o?.winner===i?' scored':'')+'"><span>'+(i===0?'당신':p().name)+'</span><b>'+s.score[i]+'</b>점'+
      (o?.winner===i?'<strong>+'+o.pts+'</strong>':'')+'</div>';
    return '<div class="scores">'+value(0)+'<div class="pot"><i></i><b>'+(o&&o.fold!==null?s.down:s.stake)+'</b> '+(o&&o.fold!==null?'점 결판':'점 승부')+'</div>'+value(1)+'</div>';
  }
  const canvas=rank=>'<canvas width="64" height="92" data-card="'+rank+'" aria-label="'+(rank||'엎어 둔 패')+'"></canvas>';
  function tableCards(){
    const o=s.outcome;
    if(s.phase==='pick'||s.phase==='bet'){
      return '<div class="hand">'+s.hand.map((r,i)=>btn('card'+i,canvas(r),
        'card'+(i===s.choice?' selected':'')+(s.phase==='pick'?' deal':''),
        'data-rank="'+r+'" aria-pressed="'+(i===s.choice)+'" aria-label="패 '+r+' 고르기" style="--i:'+i+'"')).join('')+'</div>'+
        '<div class="handNote">당신의 패 <strong>'+s.hand.length+' 장</strong><i></i>'+(s.n===s.limit?'마지막 판·동점이면 연장':s.hand.length===1?'다음 판에 3장 보충':'돌릴 때 1~3과 7~9가 각 1장 이상')+'</div>';
    }
    const played=s.hand[s.choice],enemy=o?.enemy,win=o?.winner;
    const rest=s.hand.filter((_,i)=>i!==s.choice);
    const reserve=rest.length?'<div class="reserve">남은 패<div>'+rest.map(r=>'<b>'+r+'</b>').join('')+'</div></div>':'';
    return '<div class="showdown"><div class="face '+(win===0?'winner':'')+'">'+canvas(played)+'<span>당신'+(o?.shown?'·공개':'·비공개')+'</span></div>'+
      '<div class="versus">대 '+reserve+'</div><div class="face '+(win===1?'winner':'')+(enemy?' flip':'')+'">'+canvas(enemy||0)+'<span>'+p().name+(enemy?'':'·비공개')+'</span></div></div>';
  }
  function nextLabel(){
    if(Kisha.decided(s))return '대국을 마친다';
    return s.n===s.limit?'연장전으로':s.hand.length===1?'다음 3장으로':'다음 판으로';
  }
  function actions(){
    const o=s.outcome,v=s.read;
    const hot=readClass(v),name=p().name;
    let head='',body='',buttons='',theme='',sub='';
    if(s.phase==='pick'||s.phase==='bet'){
      const pick=s.phase==='pick',rank=s.hand[s.choice];
      head=pick?'낼 패를 고르자':'「'+rank+'」로 어떻게 나갈까?';
      sub='패의 강함　1 ~ 9　／　큰 쪽이 이긴다';
      if(pick)body=s.n===1&&s.id===0?'왼쪽 패에서 한 장 클릭.\n상대보다 많은 점을 얻어 이 자리를 이기자.':
        hot==='weak'?'상대는 이쪽의 강한 척을 의심한다.\n큰 패로 올리면 승부에 응할지도.':
        hot==='strong'?'상대는 올린 패를 경계 중.\n작은 패로 내리게 하려면 지금이 기회.':
        '올려서 보여 준 패를 '+name+'는 기억한다.\n강한 패를 믿게 할까? 약한 패로 꾈까?';
      else if(s.n===s.limit&&s.score[0]>=s.score[1])body='마지막 판. 상대는 내리지 않는다.\n올린다면 패의 강함으로 승부하자.';
      else if(s.streak>=3)body='연달아 올려서 평소보다 의심받는다.\n올려서 상대가 내리면 이쪽에 1점.';
      else body=rank<=3?'올려서 상대를 내리게 하면 약한 패라도 1점.\n받으면 3점을 걸고 승부.':
        '올리면 받은 상대와 3점 승부.\n상대가 내려도 이쪽에 1점.';
      const off=pick?'disabled':'';
      buttons=btn('call','그대로 <b>1점</b>','dark',off)+btn('up',icon('up')+'올린다 <b>3점</b>','gold',off);
    } else if(s.phase==='react'){
      head=name+'가 '+s.stake+'점으로 올렸다';
      sub='당신의 패　'+s.hand[s.choice]+'　／　상대는 엎어 둔 패';
      body='받으면 '+s.stake+'점 승부. 내리면 상대에게 '+s.down+'점.'+(s.stake===3?s.n===s.limit&&s.score[0]>=s.score[1]?'\n마지막 판. 5점으로 올려도 상대는 내리지 않는다.':'\n한 번 더 올려 상대가 내리면 이쪽에 3점.':'\n더 올릴 수는 없다.');
      buttons=btn('fold','내린다<small>상대 +'+s.down+'</small>','dark')+btn('call','받는다 '+s.stake+'점','gold')+
        (s.stake===3?btn('up','올린다 5점','copper'):'');
    } else if(s.phase==='show'){
      const after=Kisha.shownRead(s,o.card);
      head=name+'가 내렸다　+'+o.pts+'점';
      theme='success';
      sub=(o.bluff?'허풍 성공　／　':'')+'패를 보여 줄까?';
      body='엎어 두면 진심도는 '+v+' 그대로.\n보여 주면 '+v+' → '+after+'　'+(after<v?'다음엔 받기 쉽다':after>v?'다음엔 내리기 쉽다':'읽기는 그대로');
      if(s.n===s.limit-1&&s.score[0]>=s.score[1])body='다음은 마지막 판. 상대는 내리지 않는다.\n엎어 두면 '+v+' 그대로, 보여 주면 '+after+'.';
      if(Kisha.decided(s))body='이 자리는 결판. 다음 상대에게는 전해지지 않는다.\n보여 주면 진심도 '+v+' → '+after;
      buttons=btn('hide','엎어 둔다','dark')+btn('show',icon('eye')+'보여 준다','gold');
    } else {
      theme=o.winner===0?'success':o.winner===1?'loss':'';
      head=(o.winner===0?'당신에게 +'+o.pts+'점':o.winner===1?name+'에게 +'+o.pts+'점':'무승부');
      sub=o.fold===1?(o.shown?'올린 패 「'+o.card+'」를 보여 줬다':'패를 엎어 뒀다'):
        o.fold===0?'당신이 내렸다':o.catchPlay?'유인 성공! 본명으로 승리':o.card+' 대 '+o.enemy+'　／　'+(o.invited?'상대가 올린 승부':'양쪽 패 공개');
      if(o.shown&&o.raised)body='진심도 '+o.before+' → '+o.after+'　'+readHint(o.after)+'.';
      else if(o.fold===1)body='패는 비밀인 채. 상대의 읽기는 그대로.';
      else if(o.fold===0)body='양쪽 패는 비밀. 실점을 '+o.pts+'점으로 막았다.';
      else body='자기가 올린 패를 보여 주면 읽기가 바뀐다.';
      if(Kisha.decided(s)){
        body=(o.shown&&o.raised?'진심도 '+o.before+' → '+o.after+'　':'')+(s.score[0]>s.score[1]?'당신':name)+'의 승리.';
        body+=s.n===s.limit?'\n이로써 이 자리의 승부는 결판.':'\n남은 모든 판을 5점으로 따도 닿지 않는 점수 차.';
      }
      else if(s.n===s.limit)body+='\n동점이므로 3판 더.';
      else if(s.n===s.limit-1&&s.score[0]>=s.score[1])body+='\n다음은 마지막 판. 상대는 내리지 않는다.';
      else if(s.hand.length>1){
        if(o.fold===1&&o.shown&&v<=39)body+='\n다음엔 큰 패로 같은 식으로 올려 꾈 수 있다.';
        else if(o.fold===1&&o.shown&&v>=62)body+='\n다음엔 약한 패로 내리게 할 기회.';
        else body+='\n앞으로 '+(s.limit-s.n)+'판　／　다음 패 돌리기까지 '+(s.hand.length-1)+'판';
      }
      else body+='\n다음엔 새 패 3장이 온다.';
      buttons=btn('next',nextLabel()+icon('next'),'gold');
    }
    return '<section class="actions '+theme+'"><div class="sub">'+sub+'</div><h2>'+head+'</h2><p>'+body+'</p><div class="row">'+buttons+'</div></section>';
  }
  function table(){
    const o=s.outcome;
    let mood=s.phase==='react'?'smile':s.phase==='bet'?'think':'idle';
    if(o)mood=s.phase==='show'?'think':o.winner===1?'smile':o.winner===-1?'idle':o.catchPlay||o.bluff&&o.shown?'shock':'sad';
    View.set({id:s.id,mood,count:s.rival.length-(s.phase==='react'||o?1:0)});
    // 今の組で、相手がすでに使った札。伏せた札は数だけ示す。
    const past=s.history.slice(3*Math.floor((s.n-1)/3),s.n-1);
    const used=!o&&past.length?'<div class="used">'+p().name+'가 쓴 패 '+past.map(h=>'<b>'+(h.enemy??'엎음')+'</b>').join('')+'</div>':'';
    return header()+talk()+gauge()+used+points()+tableCards()+actions();
  }
  function help(){
    return '<div class="rules"><h3>01　숫자가 큰 패가 이긴다</h3>'+
      '<p>손패는 1~9에서 서로 다른 3장. 1~3과 7~9가 각각 1장 이상 들어간다. 서로 한 장씩 내고, 3판마다 보충한다. 같은 숫자면 점수 없음. 정해진 판에서 합계 점수가 많은 쪽이 이긴다. 동점이면 3판 연장. 역전도 동점도 불가능한 점수 차가 되면 끝난다.</p>'+
      '<h3>02　올린다, 받는다, 내린다</h3>'+
      '<p>1점에서 시작해 3점, 최대 5점까지 올릴 수 있다. 받으면 그 점으로 승부. 내리면 <b>올리기 전의 점</b>이 상대에게 들어간다. 상대가 내려도 마찬가지. 고른 패는 낼 때까지 몇 번이든 바꿀 수 있다.</p>'+
      '<h3>03　보여 준 패로 읽기를 심는다</h3>'+
      '<p>자기가 올린 패를 공개하면 상대의 읽기가 바뀐다. 강한 패면 진심도가 올라 허풍으로 내리게 하기 쉽고, 약한 패면 내려가 다음에 큰 패로 꾀기 쉽다. <b>상대가 내렸을 때만</b> 보여 줄지 고를 수 있다.</p>'+
      '<p>진심도는 상대의 가늠이며 확률이 아니다. 상대의 패나 점수 차, 계속 올린 횟수로도 판단이 달라진다. 마지막 판에 동점이거나 지고 있는 상대는 내리지 않는다.</p></div>';
  }
  function history(){
    let rows=s.history.slice().reverse().map(h=>'<tr><td>'+h.n+'</td><td>'+(h.card??'엎음')+'</td><td>'+(h.enemy??'엎음')+'</td><td>'+
      (h.raised?'내가 올림':h.invited?'상대가 올림':'그대로')+'</td><td>'+
      (h.fold===0?'내가 내림':h.fold===1?'상대가 내림':'공개')+'</td><td>'+(h.winner===0?'+':h.winner===1?'−':'')+h.pts+'</td><td>'+h.before+' → '+h.after+'</td></tr>').join('');
    return '<p class="historyIntro">'+c().tell+'</p><div class="scroll"><table><thead><tr><th>판</th><th>나</th><th>'+p().name+'</th><th>걸기</th><th>결판</th><th>점수차</th><th>진심도</th></tr></thead><tbody>'+
      rows+'</tbody></table>'+(!rows?'<p>아직 기록이 없습니다.</p>':'')+'</div><p>이 자리에서 공개된 패만 기록. 엎어 둔 패는 「엎음」으로 표시.</p>';
  }
  function open(name){
    if(!dialog)previousFocus=document.activeElement;
    dialog=name;screen.inert=true;
    let heading='',body='';
    if(name==='help'){heading='놀이 방법';body=help()}
    else if(name==='history'){heading='대국 기록';body=history()}
    else if(name==='confirm'){
      heading='처음부터 승차할까?';
      body='<p>지금 여행 기록은 새 여행으로 덮어씌워집니다.</p><div class="row">'+btn('close','그만두기','dark')+btn('begin','처음부터','gold')+'</div>';
    }else{
      heading='메뉴';
      body=(s?stamps():'')+'<div class="menuList">'+btn('close',s?'여행으로 돌아가기':'닫기','gold')+btn('help','놀이 방법','dark')+
        (s?btn('title','표제로','dark'):'')+(saved?btn('new','처음부터','dark'):'')+'</div>'+
        '<p>'+(available?'한 수마다 이 브라우저에 자동 저장.':'브라우저에 저장할 수 없습니다. 탭을 닫으면 기록이 사라집니다.')+'</p>'+
        '<div class="keys">1~3　패 고르기　／　Enter　진행·받기<br>R　올리기　／　F　내리기　／　Esc　메뉴·닫기<br>V　보여 주기　／　H　엎어 두기　／　M　소리 끄기</div>';
    }
    modal.innerHTML='<div class="shade"><section role="dialog" aria-modal="true" aria-label="'+heading+'" class="paper '+name+'">'+small('close','close','닫기')+'<h2>'+heading+'</h2>'+body+'</section></div>';
    modal.querySelector('button').focus({preventScroll:true});
  }
  function close(){
    modal.innerHTML='';dialog='';screen.inert=false;
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
  }
  function render(){
    screen.innerHTML=!s?title():s.scene==='table'?table():s.scene==='end'?ending():chapter();
    screen.querySelectorAll('[data-card]').forEach(a=>View.icon(a,+a.dataset.card));
    if(!available)screen.insertAdjacentHTML('beforeend','<small class="unsaved">저장 불가</small>');
    $('#announce').textContent=$('h2')?.textContent||'여우불 야행';
  }
  function flash(big=false){
    let el=document.createElement('div');el.className='burst';
    el.innerHTML=Array.from({length:big?24:10},(_,i)=>{
      const a=i*2.4,d=(big?210:118)*(1+(i%5)*.12);
      return '<i style="--x:'+Math.cos(a)*d+'px;--y:'+Math.sin(a)*d+'px;--lag:'+i*8+'ms"></i>';
    }).join('');
    $('#effects').append(el);setTimeout(()=>el.remove(),1120);
  }
  function dispatch(cmd){
    Sound.start();
    if(cmd==='audio'){
      muted=!muted;Sound.set(muted);
      try{localStorage.setItem(key+'-mute',muted?'1':'0')}catch{}
      screen.querySelector('[data-do="audio"]').outerHTML=audioBtn();
      Sound.fx('tap');return;
    }
    if(['menu','help','history','close'].includes(cmd)){
      Sound.fx('tap');if(cmd==='close')close();else open(cmd);return;
    }
    if(cmd==='new'&&saved&&saved.scene!=='end'){open('confirm');return}
    if(dialog)close();
    const old=s?.scene,phase=s?.phase;
    let sound='tap',n=1;
    if(cmd==='new'||cmd==='begin'){
      s=Kisha.journey(crypto.getRandomValues(new Uint32Array(1))[0]);sound='train';
    }else if(cmd==='resume'){
      s=structuredClone(saved);sound='train';
    }else if(cmd==='title'){
      s=null;sound='tap';
    }else if(!s)return;
    else if(cmd.startsWith('card')){
      Kisha.select(s,+cmd.at(-1));sound='pick';
    }else if(cmd==='next'){
      Kisha.next(s);
      if(s.scene==='won'){sound='stamp';flash(true)}
      else if(s.scene==='lost')sound='lose';
      else if(s.scene==='table'){sound='deal';n=s.hand.length}
      else sound='train';
    }else if(cmd==='short'||cmd==='retry'){
      Kisha.retry(s,cmd==='short');sound='deal';n=3;
    }else if(cmd==='show'||cmd==='hide'){
      Kisha.reveal(s,cmd==='show');sound=cmd;
    }else{
      Kisha.play(s,cmd);
      if(s.phase==='react')sound='up';
      else if(s.outcome){
        const o=s.outcome;
        sound=o.winner===0?'win':o.winner===1?'lose':'pick';
        n=o.pts;
        if(o.winner===0)flash(n>=3);
      }
    }
    if(s && (s.scene!==old||s.phase!==phase)&&!cmd.startsWith('card'))pauseUntil=performance.now()+190;
    Sound.fx(sound,n);save();render();
  }
  stage.addEventListener('click',ev=>{
    if(ev.target.classList.contains('shade'))return close();
    const b=ev.target.closest('button');
    if(!b||b.disabled)return;
    const cmd=b.dataset.do;
    if(performance.now()<pauseUntil&&!cmd.startsWith('card')&&!b.classList.contains('util')&&!dialog)return;
    dispatch(cmd);
  });
  addEventListener('keydown',ev=>{
    if(ev.altKey||ev.metaKey||ev.ctrlKey||ev.repeat)return;
    const k=ev.key.toLowerCase();
    if(k==='escape')return dispatch(dialog?'close':'menu');
    if(k==='m')return dispatch('audio');
    if(dialog)return;
    if(k==='enter'&&document.activeElement.tagName==='BUTTON')return;
    const act=k==='enter'?(s?s.scene==='lost'?'short':s.scene==='end'?'title':s.scene==='table'&&s.phase!=='result'?'call':'next':saved&&saved.scene!=='end'?'resume':'new'):
      ({'1':'card0','2':'card1','3':'card2',r:'up',f:'fold',v:'show',h:'hide'})[k];
    if(act){ev.preventDefault();screen.querySelector('[data-do="'+act+'"]')?.click()}
  });
  readSave();render();
})();
