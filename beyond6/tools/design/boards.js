// 当初の24面案。第4章のN20・N22・N24は比較用に保存。v0.8.0の照合には castle_boards.js の3件を使う。
// O は改訂前の v1.1.0 から固定IDで取得。N は独立した設計値を保ち、収録後も実装と照合。末尾の敵が主。
// 行優先 0〜24。方角は 0上 1右 2下 3左 4四方。path は提供元IDと方角の2桁ずつ。
'use strict';
const levels=require('./v120/levels110.js');
function old(id,path){
  const level=levels.find(l=>l.id===id);
  if(!level)throw Error('引き継ぐ面がありません '+id);
  return {...level,path};
}
module.exports=[
  old('O01','11'),
  old('O02','0203'),
  old('O03','1044'),
  {id:'N04',name:'兎の飛び石',cat:10,walls:[11],enemies:[['jump',24,'0'],['gun',2,'23'],['king',12,'',2]],limit:2,par:1,path:'11'},
  {id:'N05',name:'木立の向こう',cat:22,walls:[16],enemies:[['jump',15,'1'],['hook',20,'0'],['king',2,'',2]],limit:3,par:2,path:'2001'},
  {id:'N06',name:'角冠の広場',cat:17,walls:[12,6,8],enemies:[['jump',5,'1'],['hook',15,'1'],['gun',19,'3'],['crown',7,'',4]],limit:4,par:3,path:'441044'},
  old('O04','22021333'),
  old('O05','110333'),
  {id:'N09',name:'ふたつの波紋',cat:20,walls:[15,7],enemies:[['jump',2,'1'],['gun',4,'23'],['king',14,'',2]],limit:2,pair:[10,14],par:1,path:'10'},
  {id:'N10',name:'水底の刺繍',cat:22,walls:[13,18],enemies:[['swap',2,'1'],['gun',10,'10'],['king',24,'',3]],limit:4,pair:[11,22],par:3,path:'110334'},
  old('O06','1333014421'),
  {id:'N12',name:'潮縫いの水門',cat:24,walls:[11,13],enemies:[['swap',2,'23'],['push',6,'1'],['gun',1,'21'],['king',16,'',4]],limit:5,pair:[17,18],par:4,path:'00031331'},
  old('O07','11'),
  {id:'N14',name:'こだまの巣',cat:22,walls:[17,7,19],enemies:[['echo',10,''],['gun',4,'32'],['king',14,'',2]],limit:3,par:2,path:'2101'},
  old('O08','03205401'),
  {id:'N16',name:'風見の五線譜',cat:13,walls:[7,17],enemies:[['echo',24,''],['hook',0,'1'],['gun',4,'3'],['king',20,'',3]],limit:5,par:4,path:'33234432'},
  old('O09','32015441'),
  {id:'N18',name:'空の鐘楼',cat:18,walls:[7,17],enemies:[['push',0,'21'],['gun',21,'3'],['swap',11,'3'],['echo',24,'',4]],limit:5,par:5,path:'0033021242'},
  old('O10','011131112200'),
  {id:'N20',name:'針の抜け道',cat:10,walls:[9,17,7],enemies:[['jump',14,'0'],['push',15,'0'],['gun',0,'1'],['king',11,'',3]],limit:3,pair:[12,4],par:1,path:'21'},
  old('O11','4020541020'),
  {id:'N22',name:'星図の間',cat:5,walls:[7,17],enemies:[['echo',11,''],['swap',14,'2'],['gun',19,'3'],['king',15,'',4]],limit:5,pair:[15,19],par:4,path:'21320244'},
  old('O12','2033430143'),
  {id:'N24',name:'月の裏縫い',cat:9,walls:[6,8,16,18],enemies:[['jump',12,'20'],['hook',4,'23'],['swap',21,'10'],['gun',14,'0'],['echo',0,'',5]],limit:5,pair:[0,10],par:5,path:'3053124353'},
];
