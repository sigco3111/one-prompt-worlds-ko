// 第4章で正式採用した差し替え3面。設計照合専用。比較元 boards.js は当初案を保つ。
// 敵は4番まで、主は末尾。5番の札で四方跳ね（54）か、こだま（50〜54）を借りる。
// 番人の解放履歴は絵と台詞だけに使い、盤面・手順に含めない。
'use strict';
module.exports=[
  {id:'N20',chapter:4,name:'針の抜け道',cat:21,walls:[9,16,17],pair:[12,4],
   enemies:[['push',10,'1'],['jump',14,'02'],['gun',0,'12'],['king',11,'',4]],
   loan:'crown',limit:2,par:1,path:'54'},
  {id:'N22',chapter:4,name:'星図の間',cat:2,walls:[1],pair:[2,4],
   enemies:[['echo',22,''],['gun',23,'3'],['swap',12,'02'],['king',4,'',3]],
   loan:'echo',limit:3,par:3,path:'215001'},
  // 基準案から月兎の枠を借りる影に替え、盤面を対角線で裏返す。
  {id:'N24',chapter:4,name:'月の裏縫い',cat:21,walls:[6,8,16,18],pair:[0,2],
   enemies:[['hook',20,'10'],['swap',9,'23'],['gun',22,'3'],['echo',0,'',5]],
   boss:'moon',loan:'crown',limit:5,par:5,path:'2340543040'}
];
