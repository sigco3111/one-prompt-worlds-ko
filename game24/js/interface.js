'use strict';
(() => {
const R=RF,I=R.icon,U=R.ui={};
const names={map:['map','광역 지도'],city:['town','도시 경관'],build:['build','건설'],trade:['trade','교역'],politics:['flag','외교·군사'],charter:['bridge','대교 사업'],history:['book','연대기'],help:['help','플레이 방법'],menu:['menu','수기와 저장'],stock:['wood','영지 내 비축'],ending:['bridge','대교 개통식'],restart:['book','새 연대기']};
const namesEn={map:'World atlas',city:'Townscape',build:'Town works',trade:'Caravan exchange',politics:'Foreign council',charter:'The dawn bridge',history:'Chronicle',help:'Field guide',menu:'The ledger',stock:'Storehouse',ending:'The dawn bridge',restart:'A new chronicle'};
const types={gift:['seal','답례'],trade:['cart','교역'],route:['cart','정기편'],news:['leaf','산황'],pact:['scroll','외교'],march:['flag','출정'],battle:['swords','전과'],build:['build','건설'],civic:['bridge','공사']};
const btn=(act,label,cls='',attrs='')=>`<button class="${cls}" data-act="${act}" ${attrs}>${label}</button>`;
const disabled=reason=>reason?`disabled title="${reason}"`:'';
const badge=(t,cls='')=>`<span class="badge ${cls}">${t}</span>`;
const heading=(text,small='')=>`<div class="subheading"><h3>${text}</h3>${small?`<small>${small}</small>`:''}</div>`;
const cost=(g,w,t=0)=>`은화 ${g}·목재 ${w}${t?'·도구 '+t:''}`;
const signed=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
const chooseCity=i=>`<label class="select-label">상대 영지 <select id="partner">${R.sites.slice(1).map((d,j)=>`<option value="${j+1}" ${i===j+1?'selected':''}>${d.name} · ${d.role}</option>`).join('')}</select></label>`;
const goodsSelect=k=>`<div class="good-tabs" role="group" aria-label="품목">${R.keys.map(g=>btn('good',I(g)+R.goods[g].name,g===k?'on':'',`data-k="${g}" aria-pressed="${g===k}"`)).join('')}</div>`;
U.nav=(s,v)=>['map','city','build','trade','politics','charter'].map(k=>btn(k,I(names[k][0],17)+`<span>${names[k][1]}</span>`,(v.modal||v.view)===k?'active':'')).join('');
U.stats=s=>`<span title="영지 금고의 은화">${I('coin',23)}<span><small>영지 금고</small><b>${s.cities[0].gold}</b> 은화</span></span><span title="영지 내 세대 수">${I('people',23)}<span><small>인구</small><b>${s.cities[0].pop}</b> 세대</span></span><span><i class="pens">${[0,1].map(n=>`<i class="${n<s.ap?'full':''}"></i>`).join('')}</i><span><small>이번 계절의 정무</small><b>${s.ap}</b> / 2회</span></span>`;
U.clock=s=>`<span class="season">${I('sun',19)} ${R.date(s.turn)}</span>${btn('next','계절 진행 '+I('arrow',16),'green')}`;
U.viewHead=(s,v)=>`<div class="view-head"><div class="view-name">${I(v.view==='map'?'map':'town',26)}<div><h2 id="viewTitle">${v.view==='map'?'다섯 영지의 광역도':R.name(v.selected)+' 거리 풍경'}</h2><small>${v.view==='map'?'Atlas of the Five Marches':R.sites[v.selected].en+' · Townscape'}</small></div></div><div class="seg">${v.view==='map'?['trade','power'].map((k,i)=>btn('layer',i?'세력':'교역로',v.layer===k?'on':'',`data-k="${k}"`)).join(''):btn('map',I('map',15)+' 광역도로')}</div></div>`;
U.scene=(s,v)=>`<div class="illustration">${v.view==='map'?R.atlas(s,v.selected,v.layer):R.cityScene(s,v.selected)}<i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i></div><div class="map-caption"><span>${I(v.view==='map'?'zoom':'town',14)} ${v.view==='map'?'도시를 선택하면 영지의 모습을 확인할 수 있습니다.':R.sites[v.selected].land+' / 시설 '+R.level(s.cities[v.selected])+'동'}</span><span class="legend">${v.view==='map'?v.layer==='trade'?'┄ 가도 ◆ 도시':'━ 동맹 ┄ 교전':''}</span></div>`;
U.stock=s=>`<div class="stock-line">${btn('stock',I('wood',16)+' 본령 비축','stock-title')}${R.keys.map(k=>`<span title="${R.goods[k].name}">${I(k,16)} <em>${R.goods[k].name}</em> <b>${s.cities[0].stock[k]}</b></span>`).join('')}</div>`;
U.aside=(s,v)=>{
 const i=v.selected,c=s.cities[i],d=R.sites[i],p=c.project,order=R.hints(s)[0],ch=R.charter(s);
 const available=R.quote(s,order.i,order.k,true,order.need);
 return `<section class="dossier"><div class="section-label">${I('book',15)} 영지 대장 <small>DOMAINS</small></div><div class="lord-heading">${R.crest(i,43)}<div><small>${d.en} / ${i?d.role:'당신의 영지'}</small><h2>${d.name}</h2></div>${badge(i?R.status(s,0,i):'본령',i?'':'home')}</div>
 ${R.panorama(i,R.level(c))}
 <div class="dossier-detail"><div class="inline-line"><span>${I('map',15)} ${d.land}</span><b>시설 ${R.level(c)}동 · ${c.pop}세대</b></div>
 ${i?`<p><b>공사</b> ${R.projects[p.index].name} ${R.goods[p.key].name} 잔여 ${p.need-p.paid}</p><p class="reason">${c.reason}.</p>`:`<p class="bridge-aim">다섯 영지를 잇는 <b>새벽의 대교</b>를 놓자.</p><p>${btn('charter','대교 사업','inline-btn')} ${s.won?'개통':ch.name} <span class="progress-pips">${[0,1,2].map(n=>`<i class="${n<s.stage?'done':''}"></i>`).join('')}</span></p>`}
 <div class="rowbuttons">${btn(v.view==='map'?'city':'map',I(v.view==='map'?'town':'map',16)+(v.view==='map'?' 거리 둘러보기':' 광역 지도'),'paper-btn')}${i?btn('order','주문으로 '+I('arrow',14),'paper-btn',`data-i="${i}" data-k="${p.key}"`):btn('build','건설로 '+I('arrow',14),'paper-btn')}</div></div></section>
 <section class="order-card"><div class="section-label">${I('scroll',15)} 가도 소식 <small>DISPATCH</small></div><div class="order-body"><span class="order-stamp">${I(order.k,26)}</span><div><small>${R.name(order.i)} 공사 주문</small><h3>${R.goods[order.k].name} 구함</h3></div></div>
 <p>${R.projects[s.cities[order.i].project.index].name}에 앞으로 <b>${order.need}</b>개 필요. 매입가는 개당 <b>${available.unit}</b>은화.</p>
 ${btn('order','주문 보기 '+I('arrow',16),'order-link',`data-i="${order.i}" data-k="${order.k}"`)}</section>`;
};
U.chronicle=s=>{
 const rows=[...s.events].sort((a,b)=>b.t-a.t||Number(['battle','pact','civic'].includes(b.type))-Number(['battle','pact','civic'].includes(a.type))||b.id-a.id).slice(0,3);
 return `<div class="chron-head"><h2>${I('quill',20)} 다섯 영지 연대기 <em>Chronicle</em></h2>${btn('history','기록 열기 '+I('chev',13),'text-btn')}</div><div class="recent">${rows.map(e=>btn('event',`<span class="event-type">${I(types[e.type][0],15)} ${types[e.type][1]}</span><span>${e.message}</span>`,'event-link',`data-n="${e.id}"`)).join('')}</div>`;
};
function receipt(v){
 return v.receipt?`<div class="receipt ${['battle','march'].includes(v.receipt.type)?'featured':''}">${R.vignette(v.receipt)}<div><small>${R.date(v.receipt.t)} ${types[v.receipt.type][1]}</small><p>${v.receipt.message}</p>${v.receipt.type==='build'&&!v.receipt.a?btn('inspectnew','완성된 거리로','receipt-link'):''}</div></div>`:'';
}
function trade(s,v){
 const {partner:i,k,sell}=v,c=s.cities[i],h=s.cities[0],p=c.project,rel=R.rel(s,0,i);
 const cap=v.small?3:Infinity,q=R.quote(s,i,k,sell,cap),route=s.routes.find(r=>r.i===i&&r.k===k&&r.sell===sell);
 return `<div class="toolrow">${chooseCity(i)}${badge(R.status(s,0,i))}</div>
 <div class="request-line">${I('scroll',23)}<span><b>${R.projects[p.index].name}</b> 공사용 ${R.goods[p.key].name} ${p.need-p.paid}개를 더 모집.</span>${btn('good','품목 선택','text-btn',`data-k="${p.key}"`)}</div>
 <p class="note">본령 납입 ${p.gift||0} / ${Math.ceil(p.need/4)}개를 채우면 낙성 후 답례로 ${R.goods[R.specialty[i]].name}이(가) 도착합니다(4계절, 잉여분에서 최대 2개씩).</p>${goodsSelect(k)}<div class="trade-info"><div><small>로완의 재고</small><strong>${h.stock[k]}</strong><small>영지 금고 ${h.gold}은화</small></div>${I('trade',28)}<div><small>${R.name(i)}의 재고</small><strong>${c.stock[k]}</strong><small>영지 금고 ${c.gold}은화</small></div></div>
 <div class="toolrow"><div class="seg">${btn('direction','수출하기',sell?'on':'','data-k="sell"')}${btn('direction','수입하기',sell?'':'on','data-k="buy"')}</div><label class="select-label">짐 <select id="quantity"><option value="max" ${v.small?'':'selected'}>만재(최대 ${R.capacity(h)})</option><option value="small" ${v.small?'selected':''}>소량(최대 3)</option></select></label></div>
 <div class="quote"><span>${R.goods[k].name} <b>${q.qty}</b> 개 × ${q.unit} 은화</span><strong>${sell?'+':'−'}${q.total} <small>은화</small></strong></div>
 <div class="button-line">${btn('deal',I('cart')+(sell?' 상단 보내기':' 상단 맞이하기'),'green',disabled(s.ap===0?'이번 계절의 행동을 모두 썼습니다':q.qty===0?'재고·자금 또는 가도를 확인하세요':''))}
 ${btn('route',route?'정기편 해지':'+ 정기편으로 설정','paper-btn',disabled(!route&&(s.ap===0||s.routes.length>=h.b.market||R.enemy(s,0,i))?'정무·대상 여관의 빈 칸·가도를 확인하세요':''))}</div>
 <p class="note">${R.enemy(s,0,i)?'교전으로 가도가 폐쇄 중입니다. 외교로 휴전을 맺을 수 있습니다.':q.qty===0?'실을 수 없습니다. 판매자의 재고와 구매자의 자금을 확인하세요.':rel.pact?'동맹으로 통행세 면제.':'통행세는 매도가·매입가에 반영되어 있습니다.'} 정기편은 6계절 동안, 현재 단가 이상이면 수출·이하이면 수입(최대 4개).</p>
 ${s.routes.length?heading('운행 중인 정기편')+s.routes.map((r,j)=>`<div class="inline-line"><span>${R.name(r.i)} · ${R.goods[r.k].name} ${r.sell?'수출':'수입'} 잔여 ${r.remaining}계절</span>${btn('cancelroute','해지','text-btn',`data-n="${j}"`)}</div>`).join(''):''}`;
}
function build(s){
 const c=s.cities[0];
 return `<p class="intro">로완에서의 건설은 1회 행동입니다. 새 시설은 다음 계절부터 가동됩니다.</p><div class="build-wallet">${I('coin')} 영지 금고 ${c.gold}은화 ${I('wood')} 목재 ${c.stock.wood}</div><div class="build-grid">${Object.entries(R.buildings).filter(([k])=>k!=='mine').map(([k,b])=>{
 const [g,w]=R.buildCost(c,k),max=c.b[k]>=4,can=R.canPay(c,g,w);
 return `<div class="building"><div class="building-name">${I(b.icon,23)}<h3>${b.name}</h3><small>${c.b[k]}동</small></div><p>${b.desc}</p><div><span class="cost">${cost(g,w)}</span>${btn('erect',max?'최대':!can?'자재 부족':'짓기','tiny',`data-k="${k}" ${disabled(max||!can||!s.ap?'자재·정무·규모를 확인하세요':'')}`)}</div></div>`;}).join('')}</div>${heading('직조장의 곡물 배분')}<div class="seg">${btn('reserve','가공 우선',s.reserve?'':'on','data-k="off"')}${btn('reserve','식량 2계절분 보류',s.reserve?'on':'','data-k="on"')}</div><p class="note">다음 계절부터 적용. 식량을 보류하면 직물 생산을 줄이고 이주 세대에 대비합니다. 배분 변경은 정무를 소비하지 않습니다.</p>`;
}
function politics(s,v){
 const i=v.partner,c=s.cities[i],h=s.cities[0],p=R.rel(s,0,i),war=R.enemy(s,0,i),support=v.style==='supply',issue=R.campaignIssue(s,0,i,v.style);
 return `<div class="toolrow">${chooseCity(i)}${badge(R.status(s,0,i))}</div>
 <div class="treaty">${R.crest(i,46)}<div><h3>${R.name(i)}의 평의회</h3><p>${c.reason}.</p></div></div>
 <div class="mini-stats"><span>신뢰 <b>${p.trust}</b></span><span>후원 인장 <b>${Math.min(8,s.partners[i]||0)} / 8</b></span><span>상대의 수비 <b>${R.strength(s,i,0)}</b></span></div>
 <p class="note">통상 동맹은 서로의 통행세를 면제하고, 제3국과의 방어전에서 수비 +2. 공사 납입·교역·외교는 후원 인장으로 이어집니다.</p>
 <div class="button-line">${war?btn('peace','휴전 맺기 · 은화 12','green',disabled(!s.ap||h.gold<12?'정무와 은화 12가 필요합니다':'')):btn('envoy','사절 보내기 · 은화 15','paper-btn',disabled(!s.ap||h.gold<15||p.trust>=12?'정무·여비·신뢰를 확인하세요':''))+btn('pact',p.pact?'동맹 체결 완료':'동맹 맺기 · 은화 20','green',disabled(p.pact||p.trust<4||!s.ap||h.gold<20?'신뢰 4, 은화 20, 정무 1회가 필요합니다':''))}</div>
 ${p.pact?btn('withdraw','동맹 해소(2계절 휴전으로)','text-btn',disabled(!s.ap?'정무가 필요합니다':'')):''}${heading('가도로의 출정','신뢰 4로 동맹 체결 가능')}<div class="toolrow"><label class="select-label">작전 <select id="strategy"><option value="swift" ${support?'':'selected'}>경장 행군</option><option value="supply" ${support?'selected':''}>보급대 동반</option></select></label><span>공세 <b>${R.strength(s,0,i,true)+(support?5:1)}</b> / 수비 <b>${R.strength(s,i,0)}</b></span></div>
 <p class="note">은화 8·곡물 ${support?8:5}·도구 ${support?3:1} 사용. 다음 계절에 결판나며, 이기면 배상과 6계절의 징수권을 얻습니다. 전역에서는 병력을 잃고, 상대의 동맹국과도 관계가 나빠집니다.</p>
 ${btn('sortie',I('flag',16)+' 출정 명령','rust',disabled(!s.ap?'정무가 필요합니다':issue))}
 ${issue?`<p class="note">${issue}</p>`:''}<p class="note">상비대 ${h.army}대 영지 금고 ${h.gold} 곡물 ${h.stock.grain} 도구 ${h.stock.tools}${p.truce>s.turn?' 휴전 잔여 '+(p.truce-s.turn)+'계절':''}${s.forces.some(f=>!f.a||!f.b)?' 깃발 부대 행군 중':''}</p>`;
}
function charter(s,v){
 const ch=R.charter(s),[g,w,t]=ch.cost,h=s.cities[0],ready=ch.req.every(([,a,b])=>a>=b)&&R.canPay(h,g,w)&&h.stock.tools>=t;
 if(s.won)return ending(s);
 return `<div class="charter-banner">${I('bridge',43)}<div><small>로완 도하령의 대사업</small><h3>새벽의 대교</h3></div></div><p class="intro">강가의 가느다란 나무다리를, 다섯 영지 사람들이 모이는 대교로 바꿔 놓읍시다. 공사를 세 단계 마치면 개통식입니다.</p><div class="phases">${['다리 어귀의 초석','양안의 교각','새벽의 대교'].map((n,i)=>`<span class="${i<=s.stage?'on':''}">${i<s.stage?'✓ ':''}${n}</span>`).join('')}</div>
 ${heading(ch.name,s.path?R.paths[s.path].name:'현재 공사')}<div class="requirements">${ch.req.map(([n,a,b])=>`<div><span>${n}</span><b>${a} / ${b}</b><progress value="${a}" max="${b}"></progress></div>`).join('')}</div>
 <p class="note">명성은 건설·교역·동맹·승전으로 늘어납니다. 후원 인장은 상대 영지마다 교류 8점으로 획득. 공사 납입은 3점, 동맹 체결은 4점입니다.</p>
 ${s.stage===1?heading('대교의 미래를 고르기')+`<div class="path-list">${Object.entries(R.paths).map(([k,p])=>btn('path',I(p.icon)+`<span><b>${p.name}</b><small>${p.desc}</small></span>`,v.path===k?'chosen':'',`data-k="${k}"`)).join('')}</div>`:''}
 <div class="quote"><span>사업비</span><b>${cost(g,w,t)}</b></div><p class="note">현재 비축 은화 ${h.gold} / 목재 ${h.stock.wood} / 도구 ${h.stock.tools}</p>${btn('complete',I('bridge')+' 공사 완성하기','green',disabled(!ready||!s.ap?'사업 조건·자재·정무를 확인':''))}`;
}
function ending(s){
 const end=s.ending||{t:s.turn,pop:s.cities[0].pop,trade:s.tradeVolume,seals:R.seals(s)};
 return `<div class="charter-banner">${I('bridge',45)}<div><small>${R.date(end.t)} 로완 도하령</small><h3>새벽의 대교, 개통.</h3></div></div><div class="ending-art">${R.cityScene(s,0).replace('class="city-svg"','class="bridge-portrait"').replace('viewBox="0 0 820 485"','viewBox="228 216 360 155"')}</div><p>강 양안을 잇는 「${R.paths[s.path]?.name||''}」에 다섯 영지의 깃발이 휘날립니다.</p><div class="mini-stats"><span>개통 시 세대 <b>${end.pop}</b></span><span>교역량 <b>${end.trade}</b></span><span>후원 인장 <b>${end.seals}</b></span></div><div class="button-line">${btn('continue','개통 후의 영지로','green')} ${btn('restart','다른 연대기 시작하기','paper-btn')}</div>`;
}
function history(s,v){
 return `<div class="seg hist-filter">${[['all','다섯 영지 모두'],['home','본령만'],['major','외교·전역'],['legacy','영주의 공적']].map(([k,n])=>btn('filter',n,v.filter===k?'on':'',`data-k="${k}"`)).join('')}</div><div class="history-list">${v.filter==='legacy'?(s.history.map(e=>`<article><small>${R.date(e.t)}</small><p>${e.msg}</p></article>`).reverse().join('')||'<p>공사에 공헌하면 영주의 공적이 여기에 남습니다.</p>'):s.events.filter(e=>v.filter==='all'||(v.filter==='home'?e.a===0||e.b===0:['pact','march','battle'].includes(e.type))).map(e=>`<article><small>${R.date(e.t)}</small><b>${I(types[e.type][0],15)} ${types[e.type][1]}</b><p>${e.message}</p></article>`).join('')||'<p>아직 기록이 없습니다.</p>'}</div>`;
}
const help=`<p class="intro">당신은 강변의 도시 로완의 영주입니다. 이웃 도시의 공사를 돕고, 교역 이익으로 도시를 키워, 양안을 잇는 「새벽의 대교」를 놓으세요.</p>
 <ol class="guide"><li><b>가도 소식으로 첫 상단을 보내기</b><p>「주문 보기」에서 품목과 상대 영지가 정해집니다. 매입가와 짐을 보고 수출해 보세요.</p></li><li><b>다음 계절에 대비해 건설하기</b><p>직조장은 곡물을 직물로, 대장간은 수입한 철광과 목재를 도구로 바꿉니다.</p></li><li><b>계절을 넘겨 세상의 변화를 읽기</b><p>정무는 계절마다 2회. 생산·소비·정기편·다른 영지의 판단이 진행됩니다. 각 도시를 고르면 진행 중인 공사를 읽을 수 있습니다.</p></li><li><b>후원을 얻어 대교를 쌓기</b><p>대교 사업에서 조건을 확인하세요. 도중에 상인·장인·수비의 세 가지 개통 방침을 고를 수 있습니다.</p></li></ol><p class="note">지도·시설·정무는 마우스 또는 Tab과 Enter로. Esc로 수첩을 닫습니다. 조작할 때마다 이 브라우저에 자동 저장됩니다.</p>`;
U.sheet=(s,v)=>{
 const m=v.modal;if(!m)return '';
 const body=m==='build'?build(s):m==='trade'?trade(s,v):m==='politics'?politics(s,v):m==='charter'?charter(s,v):m==='ending'?ending(s):m==='history'?history(s,v):m==='help'?help:m==='stock'?`${heading('본령 비축','전 계절 대비 총 증감')}<div class="history-list">${R.keys.map(k=>`<article><b>${I(k)} ${R.goods[k].name}</b><strong>${s.cities[0].stock[k]}개</strong><span>전 계절 ${signed(s.report?.net[k]||0)}</span></article>`).join('')}</div><p>보관 상한은 품목당 ${36+s.cities[0].b.market*8+s.cities[0].b.house*3}. 초과분은 계절 생산 처리 때 폐기됩니다.</p>`:m==='restart'?`<p>지금 영지의 자동 저장을 새 세계로 덮어씁니다.</p><div class="button-line">${btn('newgame','새 영주로 부임','rust')}${btn('menu','돌아가기','paper-btn')}</div>`:`<p class="intro">${R.date(s.turn)} 로완 영주의 수기</p><p>${v.storage?'이 브라우저에 자동 저장하고 있습니다.':'이 환경에서는 저장 공간을 쓸 수 없습니다.'}</p><div class="button-line">${btn('help','플레이 방법','paper-btn')}${btn('history','연대기','paper-btn')}${btn('restart','처음부터 플레이','paper-btn')}</div>`;
 const work=['build','trade','politics','charter'].includes(m)&&!s.won||s.won&&['build','trade','politics'].includes(m);
 return `<header class="sheet-head"><div>${I(names[m][0],23)}<div><small>${namesEn[m]}</small><h2 id="sheetTitle">${names[m][1]}</h2></div></div>${btn('close',I('cross'),'close','aria-label="닫기"')}</header><div class="sheet-body">${v.notice?`<p class="sheet-notice" role="status">${v.notice}</p>`:''}${m==='ending'?'':receipt(v)}${body}</div>${work?`<footer class="sheet-foot"><div class="desk-links" aria-label="다른 정무로">${['build','trade','politics','charter'].filter(k=>k!==m).map(k=>btn(k,names[k][1],'text-btn')).join('')}</div><span>${R.date(s.turn)} <b>잔여 ${s.ap}회</b></span>${btn('next','계절 진행 '+I('arrow',15),'paper-btn')}</footer>`:''}`;
};
})();