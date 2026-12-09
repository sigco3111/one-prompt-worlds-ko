'use strict';
(() => {
const R=RF;
function bridge(stage){
 if(stage<2){
 const pier=stage===1?'<path d="m-73-6 14-4 11 6-4 13-20 2Zm132-8 15-3 11 5-3 13-21 1Z" fill="#bcae8d" stroke="#756d59"/>':'';
 return `<g transform="translate(410 326) rotate(-7)">${pier}<g stroke="#655a41" stroke-linejoin="round"><path d="m-72-4 142-8 7 4-145 9Z" fill="#a38356"/>${[-65,-36,-4,28,65].map(x=>`<path d="m${x} -6v19m5-18v16" stroke-width="2"/>`).join('')}<path d="m-67-9 135-8m-132 14 135-8" fill="none" stroke-width="1.6"/></g></g>`;
 }
 const wall=stage===3?'#d6c7a4':'#b9b096',side='#807a69';
 return `<g transform="translate(410 326) rotate(-7)"><ellipse cy="14" rx="81" ry="11" fill="#547e74" opacity=".38"/>
 ${[-56,-16,26,65].map(x=>`<path d="m${x} -6 7-2v24l-7 2Z" fill="${side}" stroke="#706951"/>`).join('')}
 <path d="m-72-8 145-7 9 9L-65 2Z" fill="${wall}" stroke="#70664f"/><path d="m-64 2 148-8v10l-15 1q-8-14-18 1l-15 1q-11-15-23 1l-16 1q-10-14-20 1l-16 1q-9-12-19 1l-6 1Z" fill="${wall}" stroke="#6d6551"/><path d="m-71-10 143-7m-136 17 148-7" fill="none" stroke="#e4d8b6" stroke-width="2"/>
 <path d="m-55 2 11-1m0 5 5-1m26-7 7-1m-2 6 9-1m25-8 10-1m-5 6 8-1m25-8 7-1" stroke="#827961" fill="none"/>
 ${stage===3?R.use('cttower',-65,-4,.86)+R.use('cttower',69,-8,.86)+'<path d="M-63-30Q0-7 67-36" fill="none" stroke="#756044"/><g fill="#a7553a"><path d="m-48-25 8 2-4 9Zm23 6 9 1-5 9Zm25 2 9-1-3 10Zm25-4 8-1-2 9Zm23-6 8-3-1 10Z"/></g>':''}</g>`;
}
function ridge(id,mini){
 const color=['#8f9c81','#849593','#899778','#a3a47d','#91a39b'][id];
 return `<rect width="820" height="485" fill="#dfdcc2"/><circle cx="660" cy="49" r="24" fill="#eee3ba"/><g fill="#efead4" opacity=".88"><path d="M32 48q13-9 26-5 11-18 26-5 22-5 31 10Zm463-22q14-9 27-5 14-13 27 0 9-2 21 6ZM245 71q13-14 25-9 13-11 29 4 11-4 22 4Z"/></g>
 <path d="M0 108 58 85l32 6 60-29 31 14 38-19 46 28 52-13 35 11 54-28 35 16 62-36 43 26 31-11 39 24 56-28 24 12 36-19 39 30 48-12 54 33v65H0Z" fill="#b5bc9f"/>
 <path d="M0 120q62-42 117-11t111-2q62-45 148-11t121-15q42-29 111 0t110-6q41-14 102 8v74H0Z" fill="${color}"/>`;
}
R.panorama=(id,level)=>{
 const p='pn',rand=R.randomArt(918+id),u=(k,x,y,z)=>R.use(p+k,x,y,z);
 let backdrop='',front='';
 for(let i=0;i<33;i++){const x=rand()*350,y=61+rand()*20;backdrop+=u(id===1?'mount':i%3?'fir':'oak',x,y,.4+rand()*.4);}
 const n=Math.min(18,6+level);
 const entries=Array.from({length:n},(_,i)=>[88+i%8*17+rand()*9,74+Math.floor(i/8)*12+rand()*8,i]);
 for(const [x,y,i] of entries)front+=u(['house','mill','market','loom'][i%4],x,y,.69+rand()*.38);
 return `<svg class="panorama" viewBox="0 0 340 102" preserveAspectRatio="xMidYMax slice" aria-label="${R.name(id)}의 거리 풍경" role="img">${R.artDefs(p)}<g transform="scale(.43 .57)">${ridge(id,true)}</g>
 <path d="M0 68q59-24 115-4t113-7q60-18 112 1v44H0Z" fill="#b7b48a"/>${backdrop}
 <path d="M0 83q78-27 170-3t170-11v33H0Z" fill="#c8be91"/><path d="M0 94q72-15 112-8t98 8q65 3 130-15v23H0Z" fill="#92b0a4"/>
 ${u('tower',174,67,.99)}${u('tower',188,70,.71)}${front}${u(id===3?'wind':id===4?'boat':'oak',44,87,1.01)}${u('fir',300,91,.95)}
 <rect width="340" height="102" fill="url(#pnpaper)"/></svg>`;
};
R.cityScene=(s,id)=>{
 const p='ct',c=s.cities[id],rand=R.randomArt(319+id),u=(k,x,y,z)=>R.use(p+k,x,y,z),items=[];
 const banks=[[142,487,506],[172,452,485],[192,453,489],[223,438,477],[257,404,450],[280,393,440],[305,400,455],[324,394,461],[344,367,447],[368,340,412],[396,340,391],[420,331,397],[449,294,374],[485,241,328]];
 function onLand(x,y,margin){
 const n=banks.findIndex(row=>row[0]>=y);if(n<=0)return x;
 const [y0,l0,r0]=banks[n-1],[y1,l1,r1]=banks[n],t=(y-y0)/(y1-y0);
 const left=l0+(l1-l0)*t-margin,right=r0+(r1-r0)*t+margin;
 return x<=left||x>=right?x:x<(left+right)/2?left:right;
 }
 const add=(k,x,y,z,onBridge=false)=>items.push({y,v:u(k,k==='boat'||onBridge?x:onLand(x,y,13*z),y,z)});
 for(let i=0;i<68;i++){const x=rand()*840,y=118+rand()*45;add(id===1&&i%3===0?'mount':i%3?'fir':'oak',x,y,.65+rand()*.6);}
 for(const [cx,cy,w,h,n] of [[70,234,100,82,28],[745,226,100,60,25],[63,426,72,55,22],[746,451,69,52,18]]){
 for(let i=0;i<n;i++)add(i%4?'pine':'oak',cx+(rand()-.5)*w,cy+(rand()-.5)*h,.91+rand()*.8);}
 for(let j=0;j<(id===3?24:7)+c.b.farm*4;j++){let x=90+(j%7)*22,y=301+Math.floor(j/7)*12+(j%7)*4;add('farm',x,y,1.05);}
 if(c.b.farm)add('wind',177,300,1.31);
 let patches='';
 for(let y=0;y<3;y++)for(let x=0;x<9;x++){
 const px=x*105-52+(y%2)*41,py=156+y*36+rand()*7;
 patches+=`<path d="m${px.toFixed(0)} ${py.toFixed(0)} 66-10 41 10-70 13Z" fill="${['#b9b68a','#c8bc83','#d2bf8b','#adad7e'][(x+y)%4]}" stroke="#d6c89f" stroke-width=".9"/>`;}
 for(let j=0;j<280;j++){const x=Math.round(rand()*820),y=Math.round(175+rand()*310);patches+=`<path d="m${x} ${y} -2-2m2 2 2-4" fill="none" stroke="#959366" opacity=".55" stroke-width=".9"/>`;}
 const rows=[[320,182],[460,212],[250,222],[551,247],[323,270],[208,258],[597,302],[530,351],[232,366],[307,402],[574,393],[645,359],[170,399],[650,261],[492,392],[147,218],[370,206],[538,187],[301,344],[469,422],[664,408],[100,352],[673,211],[378,436],[206,437],[494,264],[261,458],[617,436],[348,379],[577,223],[451,169],[155,364]];
 for(const row of rows)row[0]=onLand(row[0],row[1],28);
 const facilities=R.plots(c);
 facilities.forEach((k,i)=>{const [x,y]=rows[i%rows.length];add(k==='farm'?'wind':k,x,y,1.55);
 items.push({y:y-1,v:`<g transform="translate(${x+19} ${y+1})" stroke="#8a7854" fill="none"><path d="m-7 5 19-6 13 4m-32-2 19-6 13 4m-32 0v8m10-11v8m9-11v7m10-5v7" stroke-width="1.2"/></g>`});
 if(k==='market'){add('cart',x+24,y+7,1.25);add('market',x-27,y+11,.8);}
 if(k==='mill')add('woodpile',x-18,y+8,.95);
 if(c.lastChange?.index===i&&s.turn-c.lastChange.t<=1)items.push({y:y+.5,v:`<g transform="translate(${x+19} ${y+1})"><path d="M0 0v-36l16 2-3 4 3 3-16-2" fill="#c19748" stroke="#746239" stroke-width="1.4"/><path d="m3-31 2 2 5-4" fill="none" stroke="#fff0ca" stroke-width="1.5"/></g>`});
 });
 add('tower',388,182,1.6);add('house',406,188,1.8);add('tower',429,190,1.32);
 for(let i=0;i<Math.min(30,Math.floor(c.pop/2));i++){const [x,y]=rows[(i*7+4)%rows.length];add(i%5===1?'mill':'house',x+22,y+8,1+rand()*.48);
 if(i%3===0)add('house',x+41,y+11,.87+rand()*.22);}
 if(id===4){add('boat',456,317,1.6);add('boat',346,380,1.1);for(let j=0;j<4;j++)add('boat',701+j*32,185+j*13,.72+j*.18);}
 if(id===1){add('mine',453,169,1.5);add('mount',485,157,1.7);}
 if(c.b.fort)items.push({y:248,v:`<path d="m263 225 113 28 119-16v-9l-119 17-113-29Z" fill="#b1a78a" stroke="#756e59"/>${u('tower',264,228,.84)}${u('tower',492,236,.84)}`});
 if(id===0&&s.stage===3){add(s.path==='banner'?'tower':s.path==='artisan'?'forge':'market',429,317,1.07,true);add('tower',386,324,1,true);}
 for(let i=0;i<Math.min(22,Math.floor(c.pop/2));i++){const [hx,hy]=rows[(i*7+4)%rows.length];const x=hx+11+rand()*14,y=hy+6+rand()*10;
 items.push({y,v:`<g class="walker" style="--delay:-${i*.8}s">${R.figure(onLand(x,y,10),y,['#994e3b','#5a7867','#9c7948'][i%3],.7+y/650)}</g>`});}
 items.push({y:330,v:bridge(id===0?s.stage:1)});
 return `<svg class="city-svg" viewBox="0 0 820 485" preserveAspectRatio="none" role="img" aria-label="${R.name(id)}의 거리 풍경. 시설 ${R.level(c)}동, ${c.pop}세대.">${R.artDefs(p)}${ridge(id)}
 <path d="M0 143q171-33 316-6t270-12q122-17 234 10v350H0Z" fill="#bbb88b"/><path d="M0 184q120-45 261-20t225 9q152-44 334 6v306H0Z" fill="url(#ctland)"/>
 ${patches}
 ${id===4?'<path d="M609 127q51 29 72 30 27 2 9 19-16 18 13 27 41 10 53 36 9 21 64 27V113Z" fill="#95b4a6" stroke="#adb99b" stroke-width="4"/><path d="m680 180 64 12m-51-22 59 9" stroke="#786344" stroke-width="4"/>':''}
 <g fill="none" stroke="#adab7b" opacity=".55">${Array.from({length:10},(_,j)=>`<path d="M-10 ${198+j*7}q110-41 201-11t211 12M532 ${312+j*7}q103-41 177-22t119-9"/>`).join('')}</g>
 <path d="M490 143q-43 20-34 38 9 21-15 43-62 48-41 74 20 22-22 43-55 25-33 56 16 30-99 88h78q79-34 71-72-9-36 45-59 39-23 8-62-15-24 25-57 26-22 14-47-8-15 15-45Z" fill="#8caea0" stroke="#8a9f83" stroke-width="3"/>
 <g fill="none" stroke-linecap="round"><path d="M-12 407Q197 304 407 324t431-124M158 485q97-89 144-147t87-155M429 319q98 27 192 140" stroke="#b5a47c" stroke-width="12"/><path d="M-12 407Q197 304 407 324t431-124M158 485q97-89 144-147t87-155M429 319q98 27 192 140" stroke="#decca2" stroke-width="9"/></g>
 ${items.sort((a,b)=>a.y-b.y).map(v=>v.v).join('')}<rect width="820" height="485" fill="url(#ctpaper)"/><rect width="820" height="485" filter="url(#ctgrain)" opacity=".045"/></svg>`;
};
R.vignette=e=>{
 const p='ev',war=['march','battle'].includes(e.type),pact=e.type==='pact',build=['civic','build'].includes(e.type);
 const label=(x,id)=>`<text x="${x}" y="14" text-anchor="middle" font-size="9" fill="#514d3c" font-family="serif">${R.name(id)}</text>`;
 const warMotion=shift=>`<animateTransform attributeName="transform" type="translate" dur="1.6s" values="0 0;${shift/2} -1;${shift} 0" fill="freeze"/>`;
 const army=(dir,id,n)=>Array.from({length:n},(_,i)=>R.figure(dir*(i%4*9),Math.floor(i/4)*5,R.sites[id].color,1.2)).join('')+`<path d="M0 0v-31l16 3-4 6-12-2" fill="${R.sites[id].color}" stroke="#6b6049"/>`;
 return `<svg viewBox="0 0 320 78" role="img" aria-label="${war?'양군의 깃발 부대':pact?'가도에서 만나는 사절':build?'새 시설':'가도를 가는 대상'}">${R.artDefs(p)}<rect width="320" height="78" fill="#e3d9b8"/><path d="m0 44 42-19 30 11 42-26 45 24 46-19 45 20 23-11 47 15v39H0Z" fill="#b4b99a"/><path d="M0 56q85-35 154-5t166-8v35H0Z" fill="#c6bd90"/><path d="M-10 81q83-36 172-21t170-13" fill="none" stroke="#e0cfaa" stroke-width="10"/>${R.use(p+'tower',34,51,.9)}${R.use(p+'pine',297,54,1.03)}
 ${war?`${label(81,e.a)}${label(238,e.b)}<g transform="translate(91 59)"><g>${warMotion(e.type==='march'?20:e.n>0?42:-15)}${army(1,e.a,e.type==='battle'&&e.n<0?3:8)}</g></g><g transform="translate(229 58)"><g>${warMotion(e.type==='march'?-15:e.n>0?15:-42)}${army(-1,e.b,e.type==='battle'&&e.n>0?3:8)}</g></g>`:pact?`<g transform="translate(131 61)">${army(-1,e.a,2)}</g><g transform="translate(178 61)">${army(1,e.b,2)}</g>`:build?R.use(p+(e.k&&R.buildings[e.k]?e.k:'tower'),160,63,1.27):`<g class="caravan">${R.use(p+'cart',120,64,1.5)}${R.figure(142,64,'#886537',1.05)}${R.use(p+'cart',165,66,1.35)}</g>`}
 </svg>`;
};
})();