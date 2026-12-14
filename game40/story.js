/* 願いの主役と、そこで始まる日課 */
const Story=(()=>{
 const near=(list,count=1)=>({near:list.split(' '),count});
 const road=list=>({road:list.split(' '),count:1});
 const water={count:1,water:true};
 function wish(at,title,speech,place,needs,name,thanks,doing,thought){
  return {at,title,speech,place:place.split(' '),needs,name,thanks,doing,thought};
 }
 const cast=[
 {name:"리코",job:"여행하는 빵 장인",color:'#bb5238',wishes:[
  wish(0,"첫 번째 빵","여행용 화덕은 이제 그만. 꽃 가까이에 빵집을 열고 싶어.",'bakery',[near('flower')],"꽃향기 빵집","바람에 꽃잎이 날아와 빵에 딱 붙었어. 후훗, 우리 가게의 표시로 삼아야지!","꽃잎 빵을 굽는 중","자, 오늘의 첫 빵이야!"),
  wish(3,"하늘 반죽하기","바닷바람으로 밀을 갈면 푹신한 구름빵을 만들 수 있겠어. 밀가루를 가게까지 나를 길도 있으면 좋고.",'mill',[near('wheat flower',2),road('bakery')],"구름을 빻는 풍차","밀가루 자루를 안고 돌아오니 가게까지 하얀 발자국이 이어졌어. 길을 잃을 걱정은 없겠네.","바람에 맞춰 밀을 가는 중","한 자루, 두 자루."),
  wish(10,"의자 하나 더","예전엔 혼자 먹던 아침밥이야. 지금은 자리를 아무리 늘려도 모자라.",'picnic cafe',[near('bench stall',2),road('bakery'),near('tree arch')],"한 그릇 더 광장","의자를 하나 더 내놔야지. 언젠가 여행하던 시절의 나 같은 친구가 찾아올 테니까.","늦은 아침 식사를 대접하는 중","자, 옆자리에 앉아!")
 ]},
 {name:"핀",job:"엘프 꽃 장인",color:'#428054',wishes:[
  wish(1,"강의 목소리를 듣는 나무","나뭇잎이 파도 소리를 기억했으면 해. 그늘에 앉을 곳이 있거나 꽃이 있으면 좋겠어.",'tree',[water,near('bench flower')],"물결 소리 나무","귀를 대 봐. 바다 소리, 강 소리, 그리고… 네 발소리도 기억했어.","나무줄기에 귀를 대는 중","아, 다시 와 줬네."),
  wish(3,"무지개가 태어나는 정원","비가 안 오는 날에도 작은 무지개를 볼 수 있다면. 물보라 둘레에 꽃을 심어 보자.",'fountain',[near('flower tree',3),near('bench path')],"일곱 빛깔 물방울","무지개 끝을 벌레 한 마리가 걸어가더라. 우리보다 먼저 정원을 찾았나 봐.","꽃과 벌레에게 물을 뿌리는 중","무지개 씨앗 줄까?"),
  wish(10,"머나먼 숲의 입구","고향 숲에는 지나가면 키가 크는 문이 있었어. 물소리를 따라가면 닿을 수 있어.",'arch tree',[near('tree flower',3),road('fountain'),near('lamp crystal')],"키 재는 숲","어라, 지나가도 키가 그대로네. 아, 이제 여기서도 어른이 될 수 있구나.","가지에 키를 표시하는 중","작년 표시는 여기쯤이야.")
 ]},
 {name:"가르도",job:"전직 근위 기사",color:'#a46232',wishes:[
  wish(2,"돌아오는 길","다리 너머까지 갓 구운 빵 냄새가 나더군. 여관에서 빵집까지 헤매지 않을 길이 있으면 좋겠어.",'inn',[road('bakery')],"밀이삭 여관","「도착하셨습니다」라니 너무 딱딱하군. 좋아, 오늘 밤부터 모두에게 「어서 와」라고 해야지!","여행자의 짐을 맡아 주는 중","오, 어서 와!"),
  wish(5,"검을 내려놓은 손","이 손으로 냄비랑 작은 종을 만들어 보고 싶어. 해가 져도 여관으로 돌아갈 수 있게 해 줄래?",'smith',[near('lamp'),road('inn')],"저녁 종 대장간","첫 종이야. 어디에 달지 고민하다가 내 신발에 달았어. 아이들이 금세 찾아내더군.","여행길에 달 종을 닦는 중","딸랑. 좋은 소리군."),
  wish(12,"문 없는 성","내가 지키고 싶었던 건 웃으면서 돌아올 수 있는 곳이야. 여관과 이어진, 누구나 들어올 수 있는 성이나 광장을 부탁해.",'castle stage',[near('banner arch',2),near('lamp bench'),road('inn')],"문 없는 성마당","암호는 「다녀왔어」야. …뭐야, 다들 알고 있었나. 그럼 보초는 필요 없겠군!","아이에게 인사하는 법을 가르치는 중","가슴을 펴고, 인사!")
 ]},
 {name:"미나",job:"견습 마녀",color:'#8055a8',wishes:[
  wish(4,"책은 어둠을 싫어해","내가 아니야. 책이 유령을 무서워한다고. 밝고 나뭇잎이 창을 두드리는 서고면 좋겠어.",'library',[near('lamp'),near('tree flower')],"밤샘 서고","유령 손님이 왔어. 아니, 하나도 안 무서웠어. 대출 카드도 적어 줬는걸.","공중에 뜬 책을 돌려놓는 중","쉿, 책이 자고 있어."),
  wish(6,"한밤중의 낭독회","밤에만 만날 수 있는 친구들이 늘었어. 서고에서 불빛이 모이는 곳까지 안내해 주고 싶어.",'chapel cafe',[near('lamp',2),road('library')],"달빛 낭독실","촛불을 꺼도 친구들이 빛나서 읽을 수 있었어. 마지막 줄까지 빠짐없이.","모험 이야기를 작은 소리로 읽는 중","다음 장 넘겨 줘."),
  wish(12,"물거울 너머","물가에 마법 불빛을 놓자. 하늘에 떠 있는 마을에도 내 목소리가 닿을지 몰라.",'crystal observatory',[water,near('lamp flower',2),road('library chapel')],"거꾸로 된 하늘","「우리 친구 하자」 했더니 「이미 친구잖아」래. 건너편의 나는 솔직하네.","수면에 글자를 띄우는 중","뒤집으면 읽을 수 있어!")
 ]},
 {name:"수이",job:"여행 고양이 재봉사",color:'#b75273',wishes:[
  wish(6,"창 너머로 받는 주문","옆집 창문으로 실과 천을 쓱 건넬 수 있는 가게가 꿈이었어요. 꽃 자수도 연습하고 싶고요.",'atelier',[near('cottage stall'),near('flower tree')],"이웃집 양장점","창 너머에 천이 산더미예요. 첫 주문은 마을의 색을 담은 깃발 한 장이래요.","천에 꽃무늬를 옮기는 중","꼬리 구멍도 잊지 마요."),
  wish(8,"바람의 탈의실","바람에게도 옷을 지어 봤어요. 깃발이나 꽃으로 꾸민 문에서 선보여요.",'arch stall',[near('banner flower',2),road('atelier')],"산들바람 옷 장터","어머, 바람이 마음에 들었는지 벗지 않네요. 계절마다 새로 지어 줘야겠어요.","깃발의 해진 곳을 꿰매는 중","그 색, 잘 어울려요."),
  wish(12,"길모퉁이 무대","나들이옷을 입으면 누구나 주인공이에요. 공방에서 이어진 꽃길 끝에 자리와 장식을 부탁해요.",'stage castle',[near('bench picnic',2),near('banner arch'),road('atelier')],"별을 수놓은 무대","옷자락에 몰래 마을 지도를 수놓았어요. 빙글 돌며 춤추면, 봐요. 당신의 마을이에요.","옷자락 길이를 맞추는 중","거기서 빙글 돌아 봐요.")
 ]},
 {name:"노아",job:"별을 읽는 청년",color:'#406caa',wishes:[
  wish(8,"바다에 내리는 별","탑에서 수면 위 별을 세고 싶어. 새벽까지 함께할 사람이 쉴 곳도 있으면 좋겠어.",'observatory',[water,near('bench picnic'),near('lamp flower')],"파도 소리 천문대","딱 하나, 헤엄치는 별이 있어. …물고기인가? 내일도 같은 시간에 와 봐야지.","별의 위치를 기록하는 중","어제보다 조금 서쪽으로."),
  wish(9,"분실물 담당","하늘만 보다가 집 열쇠를 떨어뜨렸어. 탑에서 표지가 있는 집까지 길을 이어 줄래?",'cottage inn',[near('banner tree',2),road('observatory')],"북극성의 집","현관문이 잠겨 있었어. 그 길을 걸으니 비로소 집에 돌아온 것 같았어.","현관에서 별 지도를 말리는 중","열쇠 챙겼다. 좋아."),
  wish(13,"아직 이름 없는 별자리","찾았어. 땅 위에도 별자리가 있어. 탑이랑 불빛 정원을 선으로 잇고 싶어.",'crystal fountain',[near('lamp crystal',3),near('tree arch'),road('observatory')],"땅 위의 별자리","지도에 선을 그으면 그날의 발자국이 별자리가 돼. 이름은 네가 붙이는 거야.","땅 위의 별 지도를 그리는 중","여기가 일등성이야.")
 ]}
 ];
 function phase(s,i){return s.hearts.filter(h=>h.who===i).length}
 function active(s,i=s.who){
  const q=cast[i]?.wishes[phase(s,i)];
  return q&&q.at<=s.hearts.length?q:null;
 }
 const here=(s,i)=>cast[i].wishes[0].at<=s.hearts.length;
 function next(s){
  const eligible=cast.map((c,i)=>i).filter(i=>active(s,i));
  return eligible.sort((a,b)=>phase(s,a)-phase(s,b)||active(s,a).at-active(s,b).at)[0]??0;
 }
 const names=ks=>ks.map(k=>Town.items[k].name).join(" · ");
 function need(n){return n.water?"강·바다·샘에 접하기":n.road?names(n.road)+"까지 오솔길로 잇기":"주변에 "+(n.count>1?names(n.near)+" 합계":n.near.map(k=>Town.items[k].name).join(" 또는 "))}
 return {cast,phase,here,active,next,names,need};
})();
