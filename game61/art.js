// 画面の紋章と魔法の重ね絵
const Art=(()=>{
 const paths={
  l:'M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1ZM4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1',
  w:'M12 2C10 6 5 10 5 15a7 7 0 1 0 14 0C19 10 14 6 12 2ZM8 15q0 3 3 3',
  a:'M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-1-6M5 16h9a3 3 0 1 1-3 3',
  add:'M4 11l3 9h10l3-9M12 2v12m-5-5 5 5 5-5',sub:'M4 13l3 7h10l3-7M12 15V2M7 7l5-5 5 5',
  swap:'M2 8h19l-5-5M22 16H3l5 5',send:'M2 16Q8 4 21 10m-5-6 5 6-7 3M5 15a2 2 0 1 1-4 0 2 2 0 1 1 4 0M22 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17',
  book:'M12 6C9 3 6 3 2 4v15q6-2 10 1 4-3 10-1V4q-6-2-10 2v14M5 8l4 1M5 12l4 1',
  menu:'M3 6h18M3 12h18M3 18h18', close:'M5 5l14 14M5 19 19 5',
  undo:'M3 10l6-6M3 10l6 6M4 10h11a6 6 0 0 1 0 12h-4',
  sound:'M3 10h4l6-6v16l-6-6H3ZM16 9q3 3 0 6M19 5q6 7 0 14',mute:'M3 10h4l6-6v16l-6-6H3ZM16 9l6 6m-6 0 6-6',
  next:'M8 4l8 8-8 8',star:'M12 2l3 7 7 .4-5.5 5 1.8 7-6.3-4-6.3 4 1.8-7-5.5-5L9 9Z',
  goal:'M5 22V3q4-2 8 0t8 0l-2 5 2 5q-4 2-8 0t-8 0',
  pen:'M2 22 17 7M6 18C4 9 11 2 22 2L20 8l-4 1 3 1q-5 10-13 8Z',
  mail:'M2 5H22V19H2ZM2 6l10 8L22 6M2 19l7-7M15 12l7 7',
  tip:'M8 16C7 12 5 13 5 9a7 7 0 1 1 14 0c0 4-2 3-3 7ZM9 19h6M11 22h2',
  save:'M3 3h14l4 4v14H3ZM8 3v6h8V3M7 21v-8h10v8',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  check:'M3 13l6 6L21 5'
 };
 const icon=(id)=>`<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
 const picture=(s,box='0 0 1200 600',cl='')=>`<svg class="${cl}" viewBox="${box}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
 const face=(who,mood='normal')=>{if(who==='song')who='whale'; return Cast.face[who]?picture(Cast(who,mood),Cast.face[who],'face'):icon('mail')};
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 function spark(x,y,r,color='#fff6be',delay=0){
   return `<g transform="translate(${x} ${y}) scale(${r/10})"><path class="twinkle" style="animation-delay:${delay}s" fill="${color}" stroke="#fff8df" stroke-width=".7" d="M0 -13Q1 -1 10 0Q1 1 0 13Q-1 1 -10 0Q-1 -1 0 -13"/></g>`;
 }
 function cover(){
   return Scenery('title')+`<g transform="translate(1041 554) scale(1.05)">${Cast('hero','normal')}</g><g transform="translate(864 460) scale(.4)">${Cast('pip','happy')}</g>`+
   many(24,i=>spark(30+(i*257)%1145,44+(i*171)%512,4+i%7, i%2?'#fff':'#fff092',-i*.31));
 }
 function effect(s,id){
   if(!s)return '';
   const code=Magic.key(s), light=s.includes('l'), wind=s.includes('a'), wet=s.includes('w');
   let art='';
   if(light)art+=`<defs><radialGradient id="shine${id}"><stop stop-color="#fffa90" stop-opacity=".95"/><stop offset="1" stop-color="#ffcb42" stop-opacity="0"/></radialGradient></defs><circle fill="url(#shine${id})" r="${code==='ll'?212:162}"/>`;
   if(code==='ll')art+=many(16,i=>`<path d="M-8 -118 0 -166 8 -118" transform="rotate(${i*22.5})" fill="#fffabb" opacity=".88"/>`);
   if(code==='lw')art+=['#ff7e71','#ffac3d','#ffec7c','#58f0aa','#6dd8ff','#ab86ff'].map((c,i)=>`<path d="M-142 -24 A142 142 0 0 1 142 -24" transform="scale(${1-i*.042})" stroke="${c}" stroke-width="8" fill="none"/>`).join('');
   if(code==='al')art+=many(2,i=>`<g transform="scale(${i?1:-1} 1)"><path d="M64 22 Q83 -80 164 -95 Q157 -45 133 -39L154 -43 Q146 -11 121 -5L139 -5 Q121 28 64 22" stroke="#ffc753" stroke-width="4" fill="#fffccf"/></g>`);
   if(code==='ww')art+='<path fill="#c7e9fb" stroke="#84b5dd" stroke-width="5" d="M-85 -103C-146 -103 -132 -158 -81 -156C-61 -201 5 -199 30 -161C74 -187 121 -157 109 -132Q145 -98 68 -103Z"/>';
   if(wet)art+=many(code==='ww'?16:7,i=>`<g transform="translate(${((i*79)%254)-127} ${i*97%130-100})"><path class="droplet" style="animation-delay:-${i*.12}s" d="M0 -10Q13 7 0 8Q-13 7 0 -10" fill="#60d6ff" stroke="white" stroke-width="2.5"/></g>`);
   if(wind)art+=many(code==='aa'?5:2,i=>`<ellipse class="whirl" cx="0" cy="${i*39-83}" rx="${148-i*7}" ry="27" fill="none" stroke="${i%2?'white':'#9bffec'}" stroke-width="5" transform="rotate(-12)" stroke-dasharray="124 100 43 31"/>`);
   return art;
 }
 function actor(id,g,mood){
   const [type,, , ,x,y,k]=World.actors[id], s=g.field[id],state=Magic.count(s);
   state.done=({invite:g.step>0,chest:g.albums.includes(0),bud:g.step>1,fruit:g.step>5,span:g.step>8,lock:g.step>10,reply:g.step>12})[id]||false;
   let cast=Cast.face[type];
   const off=(cast?165:115)*k;
   let front='';
   if(s.includes('l'))front+=many(s==='ll'?12:5,i=>spark(i*41%248-108,-108+(i*71)%213,7+i%6,'#ffea69',-i*.36));
   if(Magic.key(s)==='aw')front+=many(5,i=>`<ellipse class="mist" style="animation-delay:-${i*.8}s" cx="${i*53-100}" cy="${68+i%3*11}" rx="74" ry="${18+i%3*4}" fill="#e2fffc" opacity=".72"/>`);
   if((id==='mate'||id==='friend')&&g.gift)front+='<g transform="translate(-26 39)">'+many(6,i=>'<ellipse rx="7" ry="12" cy="-10" transform="rotate('+i*60+')" stroke="#b97427" stroke-width="2" fill="#ffe75e"/>')+'<circle r="8" fill="#ae5622"/></g>';
   if(id==='pip'&&g.parcel)front+='<path d="M37 -10Q70 -54 78 -6T37 -10" fill="#80edff" stroke="white" stroke-width="4"/>'+spark(67,-27,13);
   return `<g transform="translate(${x} ${y})">
   ${cast?'<ellipse rx="'+(109*k)+'" ry="17" fill="#361e45" opacity=".2"/>':''}
   <g transform="translate(0 ${-off})">${effect(s,id)}</g>
   <g transform="scale(${k})"><g class="${mood?'bounce':''}">${cast?Cast(type,mood||(id==='silk'&&g.step<10||id==='calf'&&g.step<7?'sad':id==='silk'||id==='calf'?'happy':'normal')):Prop(type,state)}</g></g>
   <g transform="translate(0 ${-off})">${front}</g></g>`;
 }
 function flash(from,to,el,win,verb){
   const root=document.querySelector('#effects'),pt=id=>{const [t,,,,x,y,z]=World.actors[id];return [x,y-z*(Cast.face[t]?169:114)]};
   let [x,y]=pt(to||from),[sx,sy]=to?pt(from):[600,612];
   const [tx,ty]=verb==='sub'?[x,y-260]:[x,y];
   if(verb==='sub'){sx=x;sy=y}
   const color=Magic.words[el][2];
   const shape=`<path d="M${sx} ${sy} Q${(x+sx)/2} ${Math.min(y,sy)-230} ${tx} ${ty}" fill="none" stroke="${color}" pathLength="1" stroke-linecap="round" stroke-width="10" class="trail"/>`;
   root.innerHTML=shape+`<g transform="translate(${x} ${y})"><circle class="shock" r="150" fill="none" stroke="${color}" stroke-width="8"/>`+many(win?27:15,i=>`<g transform="rotate(${i*137})"><g class="burst" style="--ray:${-100-(i*79%(win?215:94))}px;animation-delay:${.09+i%6*.026}s">${spark(0,0,9+i%7,i%2?color:'#fff')}</g></g>`)+'</g>';
   clearTimeout(flash.timer);flash.timer=setTimeout(()=>root.innerHTML='',1400);
 }
 function horizon(){
   return picture('<path d="M0 33 Q50 -9 100 24 T200 20 T300 27 T390 12" stroke-dasharray="4 5" stroke-width="2" stroke="#ba8842" fill="none"/>'+
     many(7,i=>'<g fill="#6d896d" transform="translate('+(38+i*53)+' '+[15,24,27,22,11,25,30][i]+') scale('+(i%3===1?.72:.95)+')"><path d="M-17 0Q-9 -6 -4 -5L-1 -20L6 -4 10 -7 16 0Z"/><path fill="#846444" d="M-16 2H15L9 9 4 8 2 17 -5 8 -11 9 Z"/></g>'),'0 -8 390 56');
 }
 return {picture,face,icon,cover,actor,flash,spark,horizon};
})();
