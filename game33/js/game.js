(() => {
  'use strict';
  const {spells,stages,names,beasts,laws,board,walk,score}=Starlit;
  const {rune,burst}=Paint;
  const $=id=>document.getElementById(id);
  const game=$('game'),canvas=$('field'),screen=$('screen'),veil=$('veil'),bar=$('toolbar');
  const saveKey='opw33.starRoad.v1';
  let data={current:0,started:false,records:[],mute:false,fast:false,drafts:[],ending:false},persistent=true;
  try{
    const v=JSON.parse(localStorage.getItem(saveKey));
    if(v && stages[v.current] && Array.isArray(v.records)&&Array.isArray(v.drafts))Object.assign(data,v);
  }catch{persistent=false}
  const save=()=>{try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{persistent=false}};
  const s={mode:'title',pointer:{x:0,y:0},hover:-1,drag:false};
  let scale=1,elapsed=0,stamp=0,lastHit=-1,toastTimer,tooltipTimer;
  const fit=()=>{
    scale=Math.min(innerWidth/1440,innerHeight/810);
    game.style.transform='scale('+scale+') translate(-50%, -50%)';
  };
  fit();window.addEventListener('resize',fit);
  const art=Scenery.scene;
  const glyph={
    sound:'M3 9h4l5-5v16l-5-5H3Z M16 8q4 4 0 8 M19 5q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3Z M16 9l6 6m0-6-6 6',
    menu:'M3 5h18M3 12h18M3 19h18',
    book:'M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5Q16 3 12 6v14',
    back:'M9 5 3 11l6 6 M4 11h10q7 0 7 5t-7 5',
    clear:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
    close:'M5 5 19 19 M19 5 5 19',
    fast:'M3 5 12 12 3 19Z M12 5 21 12 12 19Z',
    pause:'M8 4v16 M16 4v16',
    atlas:'m4 6 7 6 7-8 2 14-9-6-7 8Z M2 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M9 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    arrow:'M3 12h17 M13 5l7 7-7 7'
  };
  const icon=key=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyph[key]+'"/></svg>';
  const crest='<div class="crest"><svg viewBox="-50 -45 100 90" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 -35 A35 35 0 1 0 35 4 A30 30 0 1 1 12 -35 M-20 27L0 42 20 27M-41 5H-50 M41 5H50"/><path fill="currentColor" d="M8 -28 12 -10 25 -6 12 -2 8 15 4 -2 -9 -6 4 -10ZM30 -28 32 -23 37 -21 32 -19 30 -14 28 -19 23 -21 28 -23Z"/></svg></div>';
  const btn=(command,text,kind='plain',symbol='',disabled=false)=>'<button class="'+kind+'" data-do="'+command+'" '+(disabled?'disabled':'')+'>'+(symbol?icon(symbol):'')+text+'</button>';
  const ctrl=(key,title,command=key,extra='')=>'<button data-do="'+command+'" title="'+title+'" aria-label="'+title+'" class="ctrl '+extra+'">'+icon(key)+'</button>';
  const action=(key,text,disabled=false)=>btn(key,text,'action','',disabled);
  const num=i=>String(i+1).padStart(2,'0');
  const stars=(r=0)=>'<span class="gemLine">'+[1,2,4].map(m=>'<span class="'+(m&r?'':'darkStar')+'">✦</span>').join('')+'</span>';
  const countStars=()=>data.records.reduce((sum,r)=>sum+[1,2,4].filter(m=>m&r?.stars).length,0);
  function toolbar(){
    bar.innerHTML=(s.mode==='plan'?ctrl('book',"마법 수첩"): '')+ctrl(data.mute?'mute':'sound',data.mute?"소리 켜기":"음소거",'mute')+
      (s.mode==='plan'?ctrl('menu',"메뉴"):s.mode==='battle'?ctrl('pause',"일시 정지",'menu'):'');
  }
  function toast(text){
    clearTimeout(toastTimer);$('notice').textContent=text;$('notice').classList.add('on');
    toastTimer=setTimeout(()=>$('notice').classList.remove('on'),1700);
  }
  function hideTip(){
    clearTimeout(tooltipTimer);
    if(s.mode==='plan'&&$('message')&&s.score)$('message').textContent=guidance();
  }
  function dismiss(){
    veil.hidden=true;veil.innerHTML='';hideTip();
    $('notice').classList.remove('on');s.drag=false;s.hover=-1;canvas.style.cursor='default';
  }
  function title(){
    dismiss();s.mode='title';s.battle=null;s.stage=null;
    art('title');Music.scene('title');toolbar();
    screen.innerHTML='<section class="home full arrive"><div class="front">'+crest+
      "<h1><i>돌</i>아가는 길<span>의</span> 마법사</h1><div class=\"divider kicker\">THE STARWEAVER’S RETURN</div>"+
      "<p>가는 길에 그린 한 줄기 길이<br>돌아올 때는 마법의 선율이 된다.</p>"+
      btn('start',data.started?"이어서 하기":"여정 시작",'action start')+
      '<div class="row">'+(data.started?btn('atlas',"별 지도 열기",'plain','atlas'):'')+btn('book',"게임 방법",'plain','book')+'</div></div>'+
      "<div class=\"signature\">ONE PROMPT WORLDS / 33</div></section>";
  }
  function panel(kicker,title,body){
    s.drag=false;s.hover=-1;hideTip();veil.hidden=false;
    veil.innerHTML='<section class="panel">'+ctrl('close',"닫기",'close','close')+'<div class="kicker">'+kicker+'</div><h2>'+title+'</h2>'+body+'</section>';
  }
  function manual(){
    const i=s.stage?.index??data.current,reverse=stages[i].rule==='reverse';
    const ids=reverse?[0,2,1,0]:[0,1,2,0];
    const unlocked=i===0?2:i===1?3:i===2?4:i<10?5:6;
    const contents=spells.slice(0,unlocked).map(({name,color,desc},id)=>{
      if(!i&&!id)desc="물 공격 8. 다음이 번개면 감전.";
      if(reverse&&id<3)desc=["물 공격 8. 번개 다음이면 32.","번개 공격 10. 불꽃 다음이면 34.","불덩이 12. 물방울 다음이면 36."][id];
      return '<div class="row"><b class="row" style="color:'+color+'">'+rune(id)+name+'</b><span>'+desc+'</span></div>';
    }).join('');
    panel('GRIMOIRE',"마법 수첩","<div class=\"manual\"><p>입구에서 오른쪽 별까지 이어진 마법진을 드래그하거나 클릭해 따라가세요.<br>별을 얻으면 자동으로 되돌아가며 <b class=\"gold\">역순으로 발동</b>합니다. 입구에 닿기 전에 수호자의 체력을 모두 깎으세요.</p>"+
      "<p>지나온 마법진을 누르면 그 자리로 돌아갑니다. 우클릭으로 한 수 되돌려요. 악보는 왼쪽부터 발동합니다.</p>"+
      '<div class="defs">'+contents+'</div>'+
      '<div class="combo">'+(reverse?"뒤집힌 하늘":"돌아오는 길의 공명")+" · "+ids.slice(0,i?4:2).map(id=>'<span class="row" style="color:'+spells[id].color+'">'+rune(id)+spells[id].name+'</span>').join(' → ')+" +24</div>"+
      (i>=3?"<p>증폭과 메아리는 속성의 흐름을 끊지 않아요. 메아리는 수호자의 특성이 적용되기 전의 공격을 반복합니다.</p>":'')+
      (i>=5?"<p>별펜으로 악보의 음표 하나를 바꿀 수 있어요. 누를 때마다 "+(i>=10?"물방울 → 증폭 → 원래 색으로 바뀝니다.":"물방울과 원래 색으로 번갈아 바뀝니다.")+'</p>':'')+
      (i>=7?"<p>공명이 두 번 이어질 때마다 별비가 내려 피해를 40 더 줍니다.</p>":'')+
      (i>0?"<p>빈 칸의 「+」는 잔광입니다. 마지막에 한꺼번에 적중하며 예상 위력에 포함돼요.</p>":'')+
      "<p class=\"gold\">✦ 작은 별의 마법진을 지나거나 추가 목표 위력에 도달하세요. 달성하면 귀환 시 별이 늘어요.</p></div>");
  }
  // 各地でいちばん強かった譜面を、実際に引いた線の形の星座として残す。
  function constellation(stage,record){
    if(!record?.path)return '<div class="constellation blank">✧</div>';
    const map=board(stage);
    const dots=record.path.map(k=>map.nodes[k]).filter(Boolean);
    const points=dots.map(n=>[Math.round(n.x/9),Math.round((n.y-180)/10)]);
    const line=points.map(p=>p.join(',')).join(' ');
    const gems=points.map(([x,y],j)=>{
      const tint=spells[record.song?.[dots.length-j-2]]?.color||'#fff5bf';
      return '<circle cx="'+x+'" cy="'+y+'" r="3.1" fill="'+tint+'" stroke="#eef5ff" stroke-width=".7"/>';
    }).join('');
    return '<svg class="constellation" viewBox="0 0 156 46"><polyline fill="none" stroke="#e8ce90" stroke-width="1.3" points="'+line+'"/>'+gems+'</svg>';
  }
  function atlas(){
    const tiles=stages.map((v,i)=>{
      const open=i===0||data.records[i-1]?.stars,here=data.current===i;
      const r=data.records[i];
      return btn('stage'+i,'<span class="land"><small>'+num(i)+'</small> '+(open?v.name:"???")+'</span>'+constellation(v,r)+'<span class="scorecard">'+stars(r?.stars)+(r?"최고 "+r.high:'')+'</span>',here?'here':'','',!open);
    }).join('');
    panel('ATLAS OF STARS',"모은 별 "+countStars()+' / 45',"<p>가장 강한 길이 별자리가 됩니다. 별은 여러 번에 나누어 모아도 돼요.</p><div class=\"atlas\">"+tiles+'</div>'+
      "<p class=\"gold\">✦ 귀환 · ✦ 작은 별을 지나 귀환 · ✦ 목표 위력으로 귀환</p>"+
      (data.records[14]?action('ending',"결말 다시 보기"):''));
  }
  function menu(){
    panel('THE STARWEAVER’S RETURN',s.battle?"잠시 쉬기":"여정 기록",'<div class="menu">'+btn('close',s.battle?"전투 재개":"탐험으로 돌아가기")+(s.battle?btn('retry',"이 길 다시 그리기"):btn('book',"마법 수첩",'plain','book'))+btn('atlas',"별 지도 "+countStars()+' / 45','plain','atlas')+btn('title',"타이틀로")+'</div><p style="margin-top:19px;color:#c4d6ed">'+(persistent?"여정 기록은 자동으로 저장됩니다":"이 환경에서는 페이지를 닫으면 기록이 사라집니다")+'</p>');
  }
  function tip(k){
    if(s.mode!=='plan'||s.drag||!veil.hidden||k<0)return;
    const n=s.map.nodes[k],e=s.score.events.find(e=>e.k===k),id=e?.id??n.id;
    const a=spells[id],box=$('message');
    let desc=a?.desc;
    if(s.stage.index===0&&id===0)desc="물 공격 8. 다음이 번개면 감전돼요.";
    if(s.stage.rule==='reverse'&&id>=0&&id<3)desc=["번개 다음이면 32","불꽃 다음이면 34","물방울 다음이면 36"][id];
    let line=k===0?"입구까지 되돌리기":id<0?"별의 보물까지 이어지면 오른쪽 아래 버튼으로 돌아가세요.":
      '<b style="color:'+a.color+'">'+a.name+'</b>'+desc+(s.stage.shard===k?"<br><span class=\"gold\">✦ 작은 별을 데려갈 수 있어요</span>":'');
    if(e)line='<b style="color:'+a.color+'">'+a.name+'</b>'+desc+"<br><span class=\"gold\">돌아오는 길의 "+e.order+"번째 · "+describe(e)+(s.stage.shard===k?" · ✦ 작은 별":'')+'</span>';
    box.innerHTML=line;
  }
  const describe=e=>{
    if(e.id===3)return "다음 공격 ×"+e.boost;
    if(e.repeat&&e.element===-1)return "되울릴 공격 없음";
    if(!e.power)return "막혔다";
    return (e.repeat?"메아리 · "+spells[e.element].name:e.combo||spells[e.id].name)+(e.boost>1?' ×'+e.boost:'')+" · "+e.power+(e.meteor?" + 별비 40":'');
  };
  function enter(i,restore=true){
    dismiss();
    const stage=stages[i],map=board(stage);
    const draft=restore&&data.drafts[i];
    let path=[0],ink=null;
    if(draft?.path){
      for(const k of draft.path.slice(1)){
        const step=walk(map,stage,path,k);
        if(!Array.isArray(step))break;
        path=step;
      }
      if(draft.ink && path.includes(draft.ink.k) && map.nodes[draft.ink.k].id>=0)ink=draft.ink;
    }
    Object.assign(s,{mode:'plan',stage,map,path,ink,person:null,battle:null});
    data.current=i;data.started=true;data.ending=false;
    art(['lake','bell','sky'][stage.chapter]);Music.scene('plan',stage.chapter);toolbar();
    screen.innerHTML='<div class="topshade"></div><div class="mapLabel"><span class="seal">'+num(i)+'</span><div><small>'+names[stage.chapter]+'</small><h2>'+stage.name+'</h2></div></div>'+
      '<div class="catLine"><noah-portrait class="portrait"></noah-portrait><p id="message"></p></div>'+
      '<div class="foe"><div class="row"><b>'+beasts[stage.beast]+'</b><em id="health"></em></div><div class="hp"><i id="bar"></i></div><div class="law">'+(laws[stage.rule]||"돌아오는 길에 수호자를 쓰러뜨리자")+'</div></div><div class="ribbon" id="ribbon"></div>';
    refresh();health(stage.hp);
    if(!persistent)toast("이 브라우저에서는 기록을 저장할 수 없습니다");
  }
  function health(n){
    $('health').textContent='HP '+Math.max(0,n)+' / '+s.stage.hp;
    $('bar').style.width=100*Math.max(0,n)/s.stage.hp+'%';
    if(n<=0&&s.mode==='battle'){
      const msg=document.querySelector('.law');
      msg.textContent="격파 ✦ 남은 마법은 별에게";
      msg.style.color='#ffe49c';
    }
  }
  function guidance(){
    const {stage,path,score:r,map}=s,n=path.length-1,done=path.at(-1)===map.goal.k;
    if(done)return r.total>=stage.hp?"별에 닿았어요! 오른쪽 아래 버튼을 눌러 돌아오는 길의 마법을 연주해요.":"수호자 체력까지 "+(stage.hp-r.total)+" 부족해요. 지나온 마법진을 누르면 거기서 다시 그릴 수 있어요.";
    if(!r.free&&!map.nodes[path.at(-1)].links.includes(map.goal.k))return "칸을 다 썼어요. 지나온 마법진을 눌러 조금 돌아가 보세요.";
    if(stage.index===0){
      if(!n)return "떨어진 별을 데리러 가요. 오른쪽 별까지 마법진을 드래그하거나 클릭해 이으세요.";
      if(n===1)return "돌아올 땐 역순이에요. 마법진을 이으면 악보 왼쪽에 음표가 늘어요.";
      if(r.events.some(e=>e.combo))return "감전! 돌아오는 길에 물방울 다음으로 번개가 이어져요. 별까지 가 보세요.";
    }
    return stage.hint;
  }
  function refresh(added=false){
    const {stage,path,map,ink,battle:b}=s,i=stage.index;
    const reached=path.at(-1)===map.goal.k;
    if(!b){
      s.score=score(stage,map,path,ink);
      data.drafts[i]={path,ink};save();$('message').textContent=guidance();
    }
    const r=s.score,ok=r.total>=stage.hp;
    const notes=Array.from({length:stage.limit},(_,j)=>{
      const e=r.events[j];
      if(!e)return '<div class="note"><i class="empty">'+(i?(stage.rule==='rush'?'+30':'+6'):'·')+"</i><span> </span></div>";
      const change=!b&&i>=5;
      const amount=e.id===3?'×'+e.boost:e.power+(e.meteor?'✦':'');
      const style='note round '+(e.combo||e.meteor||e.boost>1?'hot ':'')+(e.k===ink?.k?'ink ':'')+(added&&!j?'in ':'')+(b?.step===j?'active ':b?.step>j?'done ':'');
      const tag=change?'button':'div';
      return '<'+tag+' class="'+style+'" data-note="'+e.k+'" style="--tone:'+spells[e.id].color+'" '+(change?'aria-label="'+(j+1)+"번째 "+spells[e.id].name+" 바꾸기\" data-do=\"ink"+e.k+'"':'')+'><i>'+rune(e.id)+'</i><span>'+amount+'</span></'+tag+'>';
    }).join('');
    const badge=(got,text)=>'<span class="'+(got?'gold':'')+'">'+(got?'✦ ':'✧ ')+text+'</span>';
    const status=badge(path.includes(stage.shard),"작은 별")+" · "+badge(ok&&r.total>=stage.par,"추가 목표 "+stage.par);
    const caption=b?"돌아오는 길 · "+(b.step<0?"각성":Math.min(b.step+1,r.events.length)+' / '+r.events.length):"가는 길";
    const trail='<div class="trail"><div class="infoLine"><h3>'+caption+'</h3>'+(b?'':'<strong>'+r.events.length+' / '+stage.limit+'</strong>')+'</div><div class="row">'+
      (b?btn('menu',"정지",'plain','pause')+btn('speed',data.fast?"2배속":"1배속",'plain','fast'):btn('undo',"한 수 되돌리기",'plain','back',path.length<2)+btn('clear',"지우기",'plain','clear',path.length<2))+'</div></div>';
    const left=b?"<span>발동 중 · </span>":"<span>발동 순서 · </span>";
    const desc=b?"남은 빛 +"+r.bonus:i>=5?"별펜 · 음표를 눌러 바꾸기":'';
    $('ribbon').innerHTML=trail+"<div class=\"track\"><div class=\"infoLine\"><h3>귀환 마법 · "+left+'→</h3><span class="gold">'+desc+'</span><span>'+status+'</span></div><div class="noteRow">'+notes+'</div></div>'+
      '<div class="commit"><div class="power '+(ok?'ready':'')+'">'+(b?"누적 위력":"예상 위력")+'<strong id="power">'+(b?b.dealt:r.total)+'</strong> / '+stage.hp+'</div>'+
      (b?"<h3 style=\"margin-top:19px\">자동 귀환 중</h3>":action('take',reached?"별을 데리고 돌아가기":"별까지 잇기",!reached))+'</div>';
  }
  function modify(k,dragging=false){
    const {map,stage,path}=s,n=map.nodes[k];
    if(!n||path.at(-1)===k)return;
    if(dragging&&path.includes(k)&&path.at(-2)!==k)return;
    const p=walk(map,stage,path,k);
    if(!Array.isArray(p)){
      if(!dragging){Music.play('invalid');toast(p)}
      return;
    }
    $('notice').classList.remove('on');hideTip();s.path=p;
    if(s.ink&&!p.includes(s.ink.k))s.ink=null;
    const add=p.length>path.length,finish=n===map.goal;
    if(add)burst(n,finish?'#ffd173':spells[n.id].color,finish?30:15,finish?89:59);
    Music.play(!add?'undo':finish?'ready':'link',Math.max(n.id,0));
    refresh(add&&!finish);
  }
  function rewrite(k){
    if(s.mode!=='plan'||s.stage.index<5||!s.path.includes(k))return;
    const ids=[null,0,...(s.stage.index>=10?[3]:[])].filter(id=>id!==s.map.nodes[k].id);
    const now=s.ink?.k===k?s.ink.id:null;
    if(ids.length===1){toast("이미 물방울 음표예요. 다른 음표를 골라 보세요.");return}
    const id=ids[(ids.indexOf(now)+1)%ids.length];
    s.ink=id==null?null:{id,k};
    burst(s.map.nodes[k],spells[id??s.map.nodes[k].id].color,22,71);
    Music.play('link',id??s.map.nodes[k].id);hideTip();refresh();
  }
  function begin(){
    if(s.mode!=='plan'||s.path.at(-1)!==s.map.goal.k)return;
    dismiss();s.mode='battle';
    const b=s.battle={step:-1,elapsed:0,t:0,speed:data.fast?2:1,impact:0,finish:0,dealt:0,won:s.score.total>=s.stage.hp,bonus:s.score.bonus};
    b.from=b.to=s.map.goal;s.person=s.map.goal;
    Music.scene('battle',s.stage.chapter);Music.play('awaken');
    $('message').textContent="보물이 빛나요. 왔던 길을 거꾸로 따라가요!";
    burst({...s.map.goal,y:s.map.goal.y-60},'#ffbd57',55,162);
    refresh();toolbar();
  }
  function nextBeat(b){
    b.step++;b.t=0;b.hit=false;b.fallen=false;
    b.from=b.to;
    b.ev=s.score.events[b.step];
    const e=b.ev;
    b.to=e?s.map.nodes[e.k]:s.map.start;
    if(e){
      b.strength=e.meteor||e.power>=60?2:e.combo||e.repeat?1:0;
      Music.play('cast',e.id,b.strength);
      $('message').innerHTML='<b style="color:'+spells[e.id].color+'">'+e.order+" · "+spells[e.id].name+"</b> · "+describe(e);
      burst(b.to,spells[e.id].color,12,57);
    }else $('message').textContent=b.bonus?"남은 빛을 모아 마지막 한 방!":"입구로!";
    refresh();
  }
  function damage(b,val){
    if(b.dealt<s.stage.hp && b.dealt+val>=s.stage.hp){
      b.defeated=elapsed;Music.play('break');
      if(b.enemy)burst(b.enemy,'#ffdb87',55,175);
    }
    b.dealt+=val;
    health(s.stage.hp-b.dealt);$('power').textContent=b.dealt;
  }
  function fight(dt){
    const b=s.battle;
    dt*=b.speed;b.elapsed+=dt;b.impact=Math.max(0,b.impact-dt*4.1);
    if(b.finish){
      b.finish+=dt;
      if(b.finish>1.12)result(b);
      return;
    }
    if(b.step===-1){
      if(b.elapsed>1.21)nextBeat(b);
      return;
    }
    const e=b.ev;
    b.t+=dt/(e?(e.meteor||e.power>=60?1.17:e.combo?1.01:e.id===3?.71:.86):.68);
    if(b.t>=.52&&!b.hit){
      b.hit=true;
      if(e){
        damage(b,e.power);
        if(e.power>0){
          b.impact=[.27,.56,1][b.strength];Music.play('hit',e.id,b.strength);
        }else if(e.id!==3)Music.play('invalid');
      }else if(b.bonus){
        damage(b,b.bonus);Music.play('hit',5,1);b.impact=.45;
        burst(b.enemy,'#ffe39a',32,107);
      }
    }
    if(e?.meteor&&b.t>=.78&&!b.fallen){
      b.fallen=true;damage(b,e.meteor);Music.play('hit',5,2);b.impact=.85;
    }
    if(b.t>=1){
      if(e)nextBeat(b);
      else{
        b.finish=.001;b.t=1;
        if(b.won){burst(b.enemy,'#ffda7b',82,181)}
        else Music.play('lose');
      }
    }
  }
  const gifts=[
    ["새 마법 · 불꽃","번개 다음에 불꽃, 불꽃 다음에 물방울. 다음 길부터는 남은 칸도 마지막 공격에 보탬이 돼요."],
    ["새 마법 · 증폭","다음 공격의 위력을 두 배로 늘려요. 공명 중간에 넣어도 돼요."],
    ["새 마법 · 메아리","바로 앞 공격을 한 번 더. 강한 음표 뒤에 놓아 보세요."],
    ["노아의 발자국","다음은 호수 밑바닥의 주인이에요. 수호자 체력 아래 특수 능력이 표시돼요."],
    ["별펜을 얻었다","아래 악보의 음표 하나를 눌러 물방울로 바꿀 수 있어요. 다시 누르면 되돌아와요."],
    ["시계탑의 모래시계","시계 바늘이 움직여요. 다음에는 남은 마법 칸에 특별한 빛이 모일 거예요."],
    ["새 능력 · 별비","공명이 두 번 이어질 때마다 별똥별이 쏟아져요. 사이에 증폭과 메아리를 넣어도 괜찮아요."],
    ["노아의 깃털","따뜻한 깃털이네요. 어라, 거울 너머에서는 소리가 돌아오지 않아요…"],
    ["열세 번째 음","있잖아요, 종이 한 번 더 울렸어요. 다음에는 발동 순서에 주목해 보세요."],
    ["별펜이 자랐다","음표를 누를 때마다 물방울·증폭·원래 색으로 바뀌어요. 다음 정원에는 모든 속성과 공명하는 달의 마법진이 있어요."],
    ["노아의 수염","별 열매가 떨어졌어요. …이 꼬리, 은은하게 빛나지 않나요?"],
    ["구름 표","시계탑의 모래가 하늘에도 날려요. 돌아가는 발걸음을 가볍게 해 볼까요?"],
    ["거울 조각","봐요, 하늘이 뒤집혔어요! 다음 공명의 순서는 수첩에도 적어 둘게요."],
    ["열다섯 번째 별","마지막 별에서 우리를 부르는 소리가 들려요. 자, 데리러 가요."],
    ["별을 잇는 마법","별들이 하나씩 노래하기 시작했어요. 우리가 걸어온 길의 바로 그 소리예요."]
  ];
  function result(b){
    s.mode='result';bar.innerHTML='';
    const {stage:v,path,score:r}=s,i=v.index;
    const mask=1|(path.includes(v.shard)?2:0)|(r.total>=v.par?4:0),old=data.records[i];
    if(b.won){
      const song=r.events.map(e=>e.id);
      const best=old?.high>r.total?old:{high:r.total,path:[...path],song};
      data.records[i]={...best,stars:(old?.stars||0)|mask};
      if(i===14)data.song=song;
      if(stages[i+1])data.current=i+1;
      else data.ending=true;
      save();Music.scene('win',v.chapter);Music.play(old?'win':'grow');
    }else Music.scene('plan',v.chapter);
    const medals='<div class="trophies">'+["보물과 함께 귀환","작은 별 지나기","위력 "+v.par+" 이상"].map((title,j)=>'<div class="'+(mask&1<<j?'gold':'darkStar')+'">'+rune(6)+title+'</div>').join('')+'</div>';
    const [header,detail]=gifts[i];
    const stats="<div class=\"record\">총 위력 <b>"+r.total+"</b> · 가장 강한 공격 <b>"+Math.max(...r.events.map(e=>e.power))+"</b> · 공명 <b>"+r.events.filter(e=>e.combo).length+"회</b></div>";
    screen.innerHTML='<div class="results full"><div class="panel"><div class="kicker">'+(b.won?'STAR RECOVERED':'TRY AGAIN')+'</div>'+
      '<h2>'+(b.won?"별과 함께 돌아왔다":"마력이 "+(v.hp-r.total)+" 더 필요해요")+'</h2>'+(b.won?medals:'')+stats+
      '<div class="gift"><noah-portrait class="portrait"></noah-portrait><p><strong>'+(b.won?header:"노아의 한마디")+'</strong>'+(b.won?detail:v.hint+" · 이전에 그린 길은 그대로 남아 있어요.")+'</p></div>'+
      '<div class="row">'+(b.won?btn('retry',"다시 하기",'plain','clear')+action('next',i===14?"하늘 올려다보기":"다음 별로")+btn('atlas',"별 지도",'plain','atlas'):btn('fresh',"처음부터 그리기",'plain','clear')+action('retry',"길 고치기"))+'</div></div></div>';
  }
  function ending(){
    dismiss();s.mode='ending';s.battle=null;s.songStart=elapsed+1.3;s.songIndex=-1;art('morning');Music.scene('ending',3);toolbar();
    screen.innerHTML="<div class=\"ending full arrive\"><div class=\"front\"><div class=\"kicker divider\">EPILOGUE</div><h2>다녀왔어, 별의 마을.</h2>"+
      "<p>지붕 위에서 지팡이를 흔들자<br>열다섯 별이 하나씩 하늘로 달려갔다.</p>"+
      "<p>「있잖아, 노아. 돌아온 길을 기억하니?」<br>검은 고양이는 대답 대신<br>마지막 음부터 차례대로 노래했다.</p>"+
      "<div class=\"divider kicker\">FIN ✦ "+countStars()+' / 45</div><div class="row">'+btn('sing',"노래 듣기",'plain','sound')+action('title',"타이틀로")+btn('atlas',"별 지도",'plain','atlas')+'</div></div></div>';
  }
  function sing(){
    const song=data.song||data.records[14]?.song||[];
    const i=Math.floor((elapsed-s.songStart)/.53);
    if(i>=0 && i<song.length && i>s.songIndex){
      s.songIndex=i;
      const n=song[i],x=736+i*54,y=227-n*29+Math.cos(i)*16;
      Music.play('link',n);burst({x,y},spells[n].color,24,67);
    }
  }
  const commands={
    sing(){s.songStart=elapsed+.1;s.songIndex=-1},
    start:()=>data.ending?ending():enter(data.current),
    close:dismiss,menu,atlas,book:manual,title,take:begin,ending,
    mute(){data.mute=!data.mute;Music.mute(data.mute);toolbar();save()},
    undo(){if(s.mode==='plan'&&s.path.length>1)modify(s.path.at(-2))},
    clear(){if(s.mode==='plan')modify(0)},
    retry(){enter(s.stage.index)},
    fresh(){enter(s.stage.index,false)},
    next(){if(s.stage.index===14)ending();else enter(s.stage.index+1)},
    speed(){data.fast=!data.fast;save();s.battle.speed=data.fast?2:1;refresh()}
  };
  game.addEventListener('click',e=>{
    const el=e.target.closest('[data-do]');
    if(!el){if(e.target===veil)dismiss();return}
    const cmd=el.dataset.do;
    Music.unlock();
    if(cmd.startsWith('ink'))return rewrite(+cmd.slice(3));
    Music.play('click');
    if(cmd.startsWith('stage'))return enter(+cmd.slice(5));
    commands[cmd]?.();
  });
  game.addEventListener('pointerover',e=>{
    const n=e.target.closest('[data-note]');
    if(n&&s.mode==='plan'){
      hideTip();s.hover=+n.dataset.note;
      tooltipTimer=setTimeout(()=>tip(s.hover),180);
    }else if(e.target.closest('button'))Music.play('hover');
  });
  game.addEventListener('pointerout',e=>{
    if(e.target.closest('[data-note]')){hideTip();s.hover=-1}
  });
  const coords=e=>{
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)/scale,y:(e.clientY-r.top)/scale};
  };
  const at=p=>{
    const dx=(n,x=n.x,y=n.y)=>Math.hypot(p.x-x,p.y-y);
    for(const n of s.map.nodes){
      if(n.id<0?dx(n,n.x,n.y-49)<83:dx(n)<(s.stage.index<2?56:47))return n.k;
    }
    return -1;
  };
  game.addEventListener('pointerdown',()=>Music.unlock(),true);
  canvas.addEventListener('pointerdown',e=>{
    if(s.mode!=='plan'||!veil.hidden)return;
    hideTip();e.preventDefault();
    if(e.button===2){commands.undo();return}
    if(e.button!==0)return;
    s.pointer=coords(e);
    let k=at(s.pointer);
    // 道を描く手を離した後は、主人公を直接つかんでも続きを描ける。
    const tail=s.map.nodes[s.path.at(-1)];
    if(k<0 && tail.id>=0 && Math.hypot(s.pointer.x-tail.x,s.pointer.y-tail.y+62)<45)k=tail.k;
    if(k<0)return;
    canvas.setPointerCapture(e.pointerId);lastHit=k;s.drag=true;
    modify(k);
  });
  canvas.addEventListener('pointermove',e=>{
    if(s.mode!=='plan'||!veil.hidden)return;
    const p=coords(e),k=at(p);
    if(s.drag){
      const from=s.pointer,dx=p.x-from.x,dy=p.y-from.y,steps=Math.ceil(Math.hypot(dx,dy)/15);
      for(let i=1;i<=steps;i++){
        const h=at({x:from.x+i*dx/steps,y:from.y+i*dy/steps});
        if(h!==lastHit&&h>=0)modify(h,true);
        lastHit=h;
      }
    }
    s.pointer=p;
    if(s.hover!==k){
      hideTip();s.hover=k;canvas.style.cursor=k>=0?'pointer':'default';
      if(k>=0&&!s.drag){
        tooltipTimer=setTimeout(()=>tip(k),240);
      }
    }
  });
  function stopDrag(){
    if(s.drag&&s.mode==='plan'){
      if(!s.score.free&&s.path.at(-1)!==s.map.goal.k&&!s.map.nodes[s.path.at(-1)].links.includes(s.map.goal.k))toast("마법 칸이 꽉 찼어요. 지나온 마법진을 눌러 돌아가세요.");
    }
    s.drag=false;lastHit=-1;
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,stopDrag);
  canvas.addEventListener('pointerleave',()=>{s.hover=-1;hideTip()});
  window.addEventListener('blur',stopDrag);
  game.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{
    Music.unlock();
    if(e.key==='Escape'){
      if(!veil.hidden)dismiss();
      else if(s.mode==='plan'||s.mode==='battle')menu();
    }else if(!veil.hidden||e.target.closest('button'))return;
    else if(s.mode==='plan'&&(e.key==='Backspace'||e.key.toLowerCase()==='z')){e.preventDefault();commands.undo()}
    else if(e.key==='Enter'&&!e.repeat&&s.mode==='plan')begin();
    else if(e.key===' '&&!e.repeat&&s.mode==='battle')commands.speed();
  });
  function frame(ms){
    const dt=Math.min(.085,(ms-stamp)/1000);stamp=ms;
    if(veil.hidden&&!document.hidden){
      elapsed+=dt;
      if(s.mode==='battle')fight(dt);
      if(s.mode==='ending')sing();
      Paint.render(s,elapsed,dt);
    }
    requestAnimationFrame(frame);
  }
  Music.mute(data.mute);
  Paint.init().then(()=>{
    $('loading').hidden=true;title();requestAnimationFrame(frame);
  }).catch(err=>{$('loading').textContent="별 그림을 불러올 수 없었습니다. 페이지를 새로고침해 주세요.";console.error(err)});
})();
