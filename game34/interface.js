// 操作盤の絵記号と、編成・走行の各表示。
const UI=(()=>{
  const {types,stages,num}=LT;
  const symbol={
    sound:'M3 9H7L13 4V20L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19',
    mute:'M3 9H7L13 4V20L7 15H3Z M17 9L23 15M23 9L17 15',
    help:'M3 20V4Q8 3 12 6Q16 3 21 4V20Q16 19 12 22Q8 19 3 20ZM12 6V22M6 9L9 10M15 10L18 9M6 13L9 14M15 14L18 13',
    menu:'M3 6H21M3 12H21M3 18H21',
    zoom:'M10 3A7 7 0 1 0 10.1 3M15 15L22 22M7 10H13M10 7V13',
    steam:'M3 18A10 10 0 1 1 21 18M5 11L7 12M12 5V8M19 11L17 12M11 15L16 9M10 16A2 2 0 1 0 10 15.9M5 21H19',
    shield:'M12 2L21 6V11Q20 18 12 22Q4 18 3 11V6ZM8 12H16M12 8V16',
    hp:'M12 21L3 12C-2 4 7 0 12 7C17 0 26 4 21 12Z M4 12H8L10 9L13 15L15 12H20',
    arrow:'M2 12H21M14 5L21 12L14 19',
    coin:'M12 2A10 10 0 1 0 12.01 2ZM12 6L16 12L12 18L8 12Z',
    flip:'M2 8H21L16 3M22 16H3L8 21',
    change:'M3 11A9 9 0 0 1 19 6L21 9M21 3V9H15M21 13A9 9 0 0 1 5 18L3 15M3 21V15H9',
    wrench:'M21 4L16 9L14 7L19 2Q10 0 10 10L2 18L6 22L14 14Q23 15 21 4Z',
    link:'M13 16L9 20A4 4 0 0 1 3 14L7 10Q10 7 13 10M11 8L15 4A4 4 0 0 1 21 10L17 14Q14 17 11 14M8 16L16 8',
    play:'M6 4L20 12L6 20Z',
    pause:'M6 4H9V20H6ZM15 4H18V20H15Z',
    horn:'M4 11C9 11 15 7 18 4V20Q12 14 4 14ZM6 15L8 21H11L9 15M21 9Q24 12 21 15',
    close:'M5 5L19 19M5 19L19 5',
    train:'M2 18H22L19 14V7H16V11H9V5H3V15H2ZM3 4H10M17 4Q16 1 12 2M5 20A2 2 0 1 0 5.1 20M15 20A2 2 0 1 0 15.1 20',
    plus:'M5 12H19M12 5V19',
    star:'M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z',
    chart:'M4 21V12H8V21ZM10 21V4H14V21ZM16 21V8H20V21Z'
  };
  function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24" class="ic ${k}"><path d="${symbol[k]}"/></svg>`;}
  function wing(){
    const half=`<g fill="url(#metal)">
      <path d="M-29-10Q-80-27-142-19L-129-11Q-75-16-33-2Z M-36 3Q-88-10-119-6L-106 1Q-66-1-35 9Z M-36 14Q-70 4-96 5L-78 12Q-59 12-32 20Z M-28 23L-69 17L-53 24L-20 29Z"/>
      <path d="M-66 -22L-59 -32L-52 -21L-60 -14Z M-143 -23L-165 -16L-144 -15Z"/>
      <path d="M-34-18Q-72-35-156-25" stroke="#ffdf90" fill="none" />
    </g>`;
    return `<svg viewBox="-180 -54 360 108" class="emblem" aria-hidden="true">
      <defs><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#fffbd7"/><stop offset=".54" stop-color="#ffdc83"/><stop offset="1" stop-color="#b57537"/></linearGradient></defs>
      ${half}<g transform="scale(-1 1)">${half}</g>
      <circle r="35" stroke="url(#metal)" stroke-width="3" fill="#172039"/><circle r="30" fill="none" stroke="#fcd785"/>
      <circle r="24" fill="none" stroke="#fcd785" stroke-width="4" stroke-dasharray="1.5 4.77"/>
      <path fill="url(#metal)" d="M0-52L7-10L22-21L10-5L33 0L10 5L22 21L6 10L0 51L-6 10L-22 21L-10 5L-33 0L-10-5L-22-21L-7-10Z"/>
      <path d="M0-15L6 0L0 15L-6 0Z" fill="#116479" stroke="#fdfbc1" stroke-width="2"/>
    </svg>`;
  }
  const money=n=>`<span class="gold">${icon('coin')}${n}</span>`;
  const heat=n=>`<span class="heat">${icon('steam')}+${n}</span>`;
  const btn=(id,body,cls='',disabled=false,title='')=>`<button data-act="${id}" class="${cls}" ${disabled?'disabled':''} ${title?'title="'+title+'" aria-label="'+title+'"':''}>${body}</button>`;
  const thumb=(k,w=110)=>`<canvas class="thumb" data-art="${k}" width="${w*2}" height="${Math.round(w*1.6)}" style="width:${w}px"></canvas>`;
  function paint(root){
    root.querySelectorAll('[data-art]').forEach(el=>{
      const w=el.width,h=el.height,k=el.dataset.art;
      RailArt.draw(el.getContext('2d'),k,w/2,h-2,w/(k==='engine'?228:124),1.5,18,0,1);
    });
  }
  const menu=u=>`<div class="controls">${btn('sound',icon(u.mute?'mute':'sound'),'circle',false,u.mute?"소리 켜기":"음소거")}${btn('help',icon('help'),'circle',false,"여행 안내")}${u.mode==='title'?'':btn('menu',icon('menu'),'circle',false,"메뉴")}</div>`;
  const edge=()=>`<div class="frameEdge">${[0,1,2,3].map(n=>`<svg class="edge${n}" width="132" height="92" viewBox="0 0 132 92"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M0 92V0H132M6 53V23L23 6H106M1 39L39 1M1 30L30 1M9 34V62L1 78M39 10H73L93 0"/><path fill="currentColor" d="M10 2L12 9L19 11L12 13L10 20L8 13L1 11L8 9ZM6 48L10 41L14 48L10 55ZM62 6L75 10L62 14L49 10Z"/></svg>`).join('')}</div>`;
  function title(u){
    return `${edge()}<div class="logo">${wing()}<h1>LAST TRAIN</h1><div class="sub">새벽을 나르는 열차</div></div>
      <div class="start">${u.save?btn('continue',"여정 이어가기 "+icon('arrow'),'main jewel'):btn('start',"여정 시작 "+icon('arrow'),'main jewel')}
      ${u.save?btn('new',"새 여정",'quiet'):btn('help',icon('help')+"여행 안내",'quiet')}</div>
      <div class="imprint">ONE PROMPT WORLDS / 34</div>${menu(u)}`;
  }
  function header(u){
    const {s,b,op,pred}=u,n=s.stage,station=u.mode==='station',r=10-s.heat;
    const hp=Math.ceil(station?s.hp:b.hp);
    const progress=Array.from({length:11},(_,i)=>`<i class="${i<n?'past':i===n?'now':''}"></i>`).join('');
    const press=station?Array.from({length:10},(_,i)=>`<i class="${i<s.heat?'used':i<(pred?.next.heat||0)?'new':''}"></i>`).join(''):'';
    return `<div class="header">
      <div class="route"><div><b>${station?"제"+String(n+1).padStart(2,'0')+"역 · "+stages[n][0]:stages[n][1]}</b><span>${icon('arrow')} ${stages[n+1][0]}</span></div><div class="track">${progress}</div></div>
      <div class="gauge health"><div>${icon('hp')} 내구도 <strong id="hp">${hp}</strong> / ${s.max}</div><div class="bar"><i id="hpbar" style="width:${hp/s.max*100}%"></i></div></div>
      <div class="wallet">${icon('coin')}<strong id="gold">${Math.floor((station?s.gold:b.gold)+.000001)}</strong>${station&&op&&pred.cost?' <small>−'+pred.cost+'</small>':''}</div>
      ${station?`<div class="gauge pressure"><div>${icon('steam')} 증기압 <strong>${s.heat}${op?' → '+pred.next.heat:''}</strong> / 10</div><div class="pip">${press}</div></div>
      <div class="reserve"><strong>출발 시 추가 효과</strong><div>방벽 +${(op?10-pred.next.heat:r)*5} · 작동 속도 +${(op?10-pred.next.heat:r)*3}%</div></div>`:
      `<div class="combatStat"><span>${icon('shield')} 방벽 <strong id="barrier">0</strong></span><span>격파 <strong id="kills">0</strong></span><span>연계 <strong id="links">0</strong></span></div>`}
      </div>${menu(u)}`;
  }
  const shorts={bolt:"단일 대상 속사",arc:"최대 4마리에 번개",flare:"최대 3마리에 화상",frost:"3마리 공격 지연",sun:"장갑 관통 광선",dynamo:"양옆 추가 작동",lens:"오른쪽 출력 +70%",bell:"오른쪽에 맞춰 왼쪽 작동",repair:"내구도 회복",ward:"방벽 설치",mint:"금화 생산",coach:"양옆 출력 +30%"};
  function card(o,i,s){
    if(!o)return `<div class="card sold">${icon('link')}연결함</div>`;
    const cars=o.cars.map(k=>`<div class="offer" data-tip="${k}">${thumb(k,125)}<b style="color:${types[k].color}">${types[k].name}</b><span>${shorts[k]}</span></div>`);
    return btn('buy:'+i,`<div class="duo">${cars.join('<div class="bind">'+icon('link')+'</div>')}</div>
      <div class="price">${money(o.cost)}${heat(o.heat)}<em>${s.gold<o.cost?"금화 부족":s.heat+o.heat>=10?"자동 출발":"임시 배치 "+icon('arrow')}</em></div>`,'card'+(o.cost>s.gold?' poor':''));
  }
  const shortName=a=>({engine:"기관",dynamo:"화로",bell:"공명"})[a.k]||a.name.replace(/(?<!객)차$/,'');
  function carriageRow(u){
    const {cars,sel,op}=u, pos=World.layout(cars,'station'),n=(cars.length-1)/2;
    let html='';
    for(let i=0;i<n;i++){
      const x=pos[2*i].x-pos[0].w/2,w=pos[0].w*2;
      const tag=cars.slice(i*2,i*2+2).map(a=>`<span data-car="${a.i}" style="color:${a.color}">${w<125?shortName(a):a.name.replace(/(?<!객)차$/,'')}${w>=156&&a.lv>1?' '+['','Ⅰ','Ⅱ','Ⅲ'][a.lv]:''}</span>`).join('');
      html+=`<button class="pair ${sel===i?'chosen':''} ${w<115?'tiny':''}" style="left:${x}px;width:${w}px;height:${minHeight(pos[0].z)}px" data-act="pair:${i}" aria-label="제${i+1}조 재편성"><div class="touch"><span data-car="${i*2}"></span><span data-car="${i*2+1}"></span></div><div class="names">${tag}</div></button>`;
    }
    if(op&&['buy','move'].includes(op.kind)){
      for(let i=0;i<n;i++){
        const x=pos[i*2].x+pos[0].w/2;
        const w=Math.min(i===sel?94:55,2*pos[0].w-5);
        html+=`<button data-act="slot:${i}" aria-label="왼쪽에서 ${i+1}번째에 임시 배치" class="slot ${i===sel?'chosen':''}" style="width:${w}px;left:${x}px;bottom:${434+minHeight(pos[0].z)-56}px">${i===sel?(w<82?"임시":"임시 배치"):icon('arrow')}</button>`;
      }
    }
    const tail=pos.at(-1);
    return html+`<div class="engineArea" data-car="${cars.length-1}" style="left:${tail.x}px;width:${tail.w}px;height:${tail.z*120}px"></div><div class="loco" data-car="${cars.length-1}" style="left:${tail.x}px;width:${tail.w}px">${tail.w>110?"기관차":"기관"} ${tail.w>=76?['','Ⅰ','Ⅱ','Ⅲ'][cars.at(-1).lv]:''}</div>`;
  }
  function minHeight(z){return Math.round(100*z+46);}
  function station(u){
    const {s,op}=u;
    return header(u)+`<div class="sceneinfo">
      <div>${icon('star')}다음 구간 <b>${stages[s.stage][1]}</b><i>◆</i>${stages[s.stage][2]}</div>
      ${!op?`<p>${stages[s.stage][3]}</p>`:''}</div>
      ${carriageRow(u)}<section class="dock">${op?editing(u):shop(u)}</section>`;
  }
  function shop(u){
    const {s}=u;
    return `<div class="shop">
      <div class="strip"><h2>${icon('link')}연결 시장</h2><span>차량 2량 세트로 임시 배치 | 차량을 골라 재편성</span>
      ${btn('reroll',icon('change')+"교체 "+money(1)+heat(1),'slim',s.gold<1)}</div>
      <div class="offers">${s.shop.map((o,i)=>card(o,i,s)).join('')}</div>
    </div>
    <aside><div class="count">${icon('train')} 편성 <b>${s.pairs.length*2+1}량</b> ${btn('list',"목록",'slim')}</div>
    ${s.last?btn('log',icon('chart')+"이전 구간 · "+s.last.kills+"격파 · "+s.last.links+"연계",'report'):`<p>남은 증기는 방벽과 작동 속도에 쓰입니다.<br>증기압이 10에 도달하면 자동으로 출발합니다.</p>`}
    ${btn('heal',icon('wrench')+"수리 +42 "+money(3)+heat(2),'repair',s.gold<3||s.hp>=s.max)}
    ${btn('depart',"출발 "+icon('arrow'),'main depart')}</aside>`;
  }
  function editing(u){
    const {s,op,cars,sel,pred:p}=u;
    const pair=sel==null?[]:cars.slice(sel*2,sel*2+2);
    const buying=op.kind==='buy',moving=op.kind==='move',up=op.kind==='up';
    const name=({buy:"구매하고 연결",move:"재편성 확정",up:"차량 2량 개조",heal:"차체 수리",reroll:"상품 교체"})[op.kind];
    let links=[];
    for(const a of cars)for(const l of a.links){
      if(pair.includes(a)||pair.includes(cars[l.j]))links.push( (a.i+1)+' '+a.name+' → '+(l.j+1)+' '+cars[l.j].name+" · "+l.label);
    }
    const old=LT.lineup(s).reduce((v,c)=>v+c.links.length,0);
    const now=cars.reduce((v,c)=>v+c.links.length,0);
    return `<div class="editing">
      <div class="strip"><h2>${buying?"구매 전 임시 배치":moving?"재편성 임시 배치":up?"개조 확인":op.kind==='heal'?"수리 확인":"교체 확인"}</h2>
      ${pair.length?`<span>왼쪽에서 ${sel+1}번째 조 · 연계 적용</span>`:''}
      ${movable(op)?btn('prev','◀','slim',sel===0,"왼쪽으로")+btn('flip',icon('flip')+" 뒤집기",'flipbtn')+btn('next','▶','slim',sel===(cars.length-3)/2,"오른쪽으로"):''}
      ${moving||up?btn(up?'revert':'up',up?"위치 변경으로":"차량 2량 개조 "+money(s.pairs[op.index].lv+4)+heat(3),'slim',!up&&s.pairs[op.index].lv>=3):''}</div>
      ${pair.length?`<div class="comparison"><div class="specs">${pair.map(a=>`<div>${thumb(a.k,93)}<div><b style="color:${a.color}">${a.name} Lv.${a.lv}</b><p>${LT.detail(a)}</p></div></div>`).join('')}</div>
        <div class="effects"><b>${icon('link')} 연계 지점 · ${old} → ${now}</b><div>${links.map(l=>'<p>'+l+'</p>').join('')||"이 차량 2량과 관련된 연계가 없습니다"}</div></div></div>`:
        `<div class="confirmText">${op.kind==='heal'?"내구도 "+Math.ceil(s.hp)+' → '+Math.ceil(p.next.hp):"상점의 상품을 모두 바꿉니다."}<p>출발 시 방벽 +${(10-p.next.heat)*5} / 작동 속도 +${(10-p.next.heat)*3}%</p></div>`}
    </div><aside class="checkout">
      <div class="cost">${money(p.cost)} · ${heat(p.heat)} · ${s.heat} → ${p.next.heat} / 10</div>
      <p class="${p.auto?'warn':''}">${p.err||(p.auto?"확정하면 자동으로 출발합니다":"확정 전에는 비용이 들지 않습니다")}</p>
      ${btn('commit',name+(p.auto?" · 출발":''),'main '+(p.auto?'auto':''),!!p.err)}
      ${btn('cancel',"취소",'cancel')}</aside>`;
  }
  const movable=op=>op&&['buy','move'].includes(op.kind);
  function status(a){
    return a.attack?"준 피해 "+Math.round(a.value):a.k==='repair'?"수리 "+num(a.value):a.k==='ward'?"방벽 "+num(a.value):a.k==='mint'?"금화 "+num(a.value):a.value+"회 연계";
  }
  function ride(u){
    const {b,paused,speed,focus}=u;
    return header(u)+`<section class="ride">
      <div class="ridebar">
        <b id="wave">1차 공격</b><div class="timeline"><i id="line"></i></div>
        <span id="ridehint">마물을 골라 집중 공격</span>
        ${btn('blast',icon('horn')+"<span id=\"charge\">기적</span>",'whistle',false,"가득 차면 전 차량 6초 가속")}
        ${btn('auto',b.auto?"자동":"수동",'slim '+(b.auto?'aqua':''),false,"기적 자동·수동 전환")}
        ${btn('pause',icon(paused?'play':'pause')+(paused?"재개":"정지"),'slim')}
        ${btn('speed','× '+speed,'slim',false,"재생 속도")}
      </div>
      <div class="ridecars">${btn('all',icon('train')+"전체 보기",'all '+(focus<0?'aqua':''))}
      ${b.cars.map((a,i)=>btn('focus:'+i,`<div data-car="${i}" style="--t:${a.color}">${thumb(a.k,78)}<span>${b.cars.length>25?shortName(a):a.k==='engine'?"기관":a.name.replace(/(?<!객)차$/,'')}</span><i id="meter${i}"></i></div>`,'tile '+(focus===i?'focus':''))).join('')}</div>
    </section>${paused?`<div class="pausebanner">일시 정지 · ${btn('log',"구간 기록",'slim')}</div>`:''}`;
  }
  const find=id=>document.getElementById(id);
  function gauges(u){
    const {b}=u,hp=Math.ceil(b.hp);
    if(!find('hp')||!find('wave'))return;
    const set=(k,v)=>{if(String(v)!==find(k).textContent)find(k).textContent=v;};
    set('hp',hp);set('gold',Math.floor(b.gold+1e-6));set('barrier',Math.ceil(b.shield));set('kills',b.kills);set('links',b.links);
    set('wave',"공격 "+Math.max(1,b.wave)+" / 9차");
    set('ridehint',b.stormIn<3?"날씨 피해까지 "+Math.ceil(b.stormIn)+"초":b.target!=null?"집중 공격 중 · 다시 선택하면 해제":b.t<b.notice?.until?b.notice.text:b.boost?"전 차량 가속 중 ×1.8":b.weather?"날씨 피해 주의":"마물을 골라 집중 공격");
    set('charge',b.boost?"가속 "+Math.ceil(b.boost)+"초":"기적 "+Math.floor(b.whistle)+'%');
    find('hpbar').style.width=hp/u.s.max*100+'%';
    find('line').style.width=Math.min(100,b.t/51*100)+'%';
    for(const a of b.cars){
      const p=a.cd?Math.max(0,Math.min(1,1-a.wait/a.cd)):a.links.length?1:0;
      find('meter'+a.i).style.transform='scaleX('+p+')';
    }
  }
  function end(u){
    const {s}=u;
    return `${edge()}<div class="epilogue">${wing()}<h2>세상에 아침이 돌아왔다.</h2>
      <p>종점, 여명의 등대. 마지막 불씨가 하늘로 오른다.<br>「아침 색을 알아. 우리 모두의 창문 색이야.」<br>그렇게 말한 아이의 손에는 내일 첫차 표가 들려 있었다.</p>
      <div>${s.pairs.length*2+1}량 ◇ ${s.kills}마리 격파 ◇ ${s.links}회 연계</div></div>
      <div class="endcontrols">${btn('log',icon('chart')+"운행 기록")}${btn('watch',"차창 밖 바라보기")}${btn('title',"타이틀로",'main')}</div>${menu(u)}`;
  }
  function fail(u){
    return `<div class="veil"><div class="box failure"><h2>등불이 꺼지기 전에</h2><p>${stages[u.s.stage][1]}: 내구도가 바닥났습니다.<br>${u.b.kills}마리 격파 / 방벽으로 ${num(u.b.blocked)}만큼 경감 / 수리 ${num(u.b.healed)}</p>
      <p>${u.b.weather?"가는 길의 날씨에도 대비해 방벽이나 수리를 늘려 보세요.":"적이 몰려들면 범위 공격과 출력 연계가 도움이 됩니다."}</p>
      ${btn('retry',"역에서 재편성 · 금화 +3",'main')}${btn('log',"구간 기록")}${btn('title',"타이틀로")}</div></div>`;
  }
  function display(u){
    const root=find('ui');root.innerHTML=({title,station,ride,fail,end})[u.mode](u);
    find('frame').className=u.mode;
    paint(root);
    if(u.mode==='ride')gauges(u);
  }
  function report(u,list){
    const live=u.mode==='ride'||u.mode==='fail',d=live?u.b:u.s.last;
    const cars=list?u.cars:d.cars;
    const rows=cars.map((a,i)=>{
      const obj=types[a.k];
      return `<div class="row">${thumb(a.k,74)}<b style="color:${obj.color}">${i+1} · ${obj.name}</b>
      <span>${list?LT.detail(a):status({...obj,...a})+(a.extra?" · 추가 작동 "+a.extra+"회":'')+(a.shatter?" · 얼음 깨기 "+a.shatter+"회":'')}</span>${list&&i<cars.length-1?btn('pair:'+Math.floor(i/2),"재편성",'slim'):''}</div>`;
    });
    return `<h2>${list?"현재 편성":"구간 기록"}${cars.length>7?"<span class=\"scrollHint\">총 "+cars.length+"량 · ↓ 스크롤</span>":''}</h2>
      ${list?"왼쪽이 맨 뒤, 오른쪽이 기관차입니다. 위부터 차량 2량이 한 조입니다.":`<p>격파 ${d.kills} · 연계 ${d.links} · 피해 ${num(d.taken)} · 경감 ${num(d.blocked)} · 수리 ${num(d.healed)} · 주조 ${num(d.earned)}</p>`}
      <div class="rows">${rows.join('')}</div>`;
  }
  function dialog(u,key){
    const book=`<h2>여행 안내</h2>
      <h3>열 구간을 넘어 마지막 아침을 등대까지</h3>
      <p>역에서는 시간 제한이 없습니다. 시장에서 차량 2량을 골라 좌우 위치와 방향을 시험한 다음 연결하세요. 한 조를 떼어낼 수는 없습니다. 차량을 고르면 재편성하거나 개조할 수 있어요.</p>
      <h3>왼쪽이 맨 뒤, 오른쪽이 기관차</h3>
      <p>차량에 마우스를 올려 능력을 확인하세요. 공격·수리·방벽·주조 차량과 기관차를 작동 차량이라고 부릅니다. 마법 화로는 옆 작동 차량을 한 번 더 작동시킵니다. 공명종은 오른쪽 작동 차량이나 마법 화로에 맞춰 왼쪽 작동 차량을 움직입니다. 개조하면 출력이 높아집니다.</p>
      <h3>증기압이 10에 이르면 자동 출발</h3>
      <p>여력 1당 해당 구간에서만 방벽 +5, 기본 작동 속도 +3%. 방벽은 최대 80입니다. 금화와 내구도는 다음 역까지 이어지며, 도착하면 보급을 받고 내구도가 18만큼 회복됩니다.</p>
      <h3>도중에는 자동으로 전투</h3>
      <p>적의 빨간 눈금은 내구도입니다. 아래의 선이 차면 적이 공격합니다. 적을 고르면 집중 공격, 차량을 고르면 확대합니다. 기적을 울리면 6초 동안 가속합니다. Space로 일시 정지하고 Esc로 돌아갑니다.</p>`;
    const body=key==='help'?book:key==='log'||key==='list'?report(u,key==='list'):
      key==='new'?`<h2>새 여정</h2><p>지금까지 역에서 저장한 기록을 덮어씁니다.</p>${btn('start',"새 여정 시작",'main')}`:
      `<h2>LAST TRAIN</h2><p>${u.mode==='end'?"여정을 마쳤습니다.":u.save?"역에서 자동 저장합니다. 이동 중이었다면 직전 역 출발 시점부터 다시 시작합니다.":"이 환경에서는 기록을 저장할 수 없습니다."}</p>${btn('help',"여행 안내")}${btn('title',"타이틀로")}`;
    const root=find('modal');
    root.innerHTML=`<div class="veil" data-back><div class="box ${key}">${btn('close',icon('close'),'close',false,"닫기")}${body}</div></div>`;
    paint(root);
  }
  function tip(e,u,el){
    const k=el.dataset.tip;
    const a=k?{...types[k],lv:1,mul:1,power:types[k].pow}:u.cars[Number(el.dataset.car)];
    if(!a)return;
    const box=find('tip'),rect=find('frame').getBoundingClientRect();
    const x=(e.clientX-rect.left)*1600/rect.width,y=(e.clientY-rect.top)*900/rect.height;
    const sig=a.k+'-'+a.i;
    if(!box.innerHTML||box.dataset.sig!==sig){
      box.dataset.sig=sig;
      box.innerHTML=`${thumb(a.k,121)}<div><b style="color:${a.color}">${a.name} Lv.${a.lv}</b><p>${LT.detail(a)}</p>${a.value!=null?'<small>'+status(a)+'</small>':''}</div>`;
      paint(box);
    }
    box.style.left=Math.max(12,Math.min(1110,x-218))+'px';box.style.top=Math.max(95,y-198)+'px';
  }
  return {display,dialog,gauges,tip,movable};
})();
