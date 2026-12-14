/* 世界資料：角色、地標、怪物與共用工具（題庫在 js/levels/） */
const CHARACTERS=[
 {id:'mike',name:'Mike',zh:'麥克',hair:'#3a2a1c',skin:'#f2c9a0',shirt:'#7d94a8',style:'sweater'},
 {id:'eleven',name:'Eleven',zh:'伊萊雯',hair:'#5a3a22',skin:'#f6d2ae',shirt:'#b98a9a',style:'dress'},
 {id:'dustin',name:'Dustin',zh:'達斯汀',hair:'#6b4a2a',skin:'#f2c9a0',shirt:'#8fa58a',style:'cap'},
 {id:'lucas',name:'Lucas',zh:'盧卡斯',hair:'#241a12',skin:'#a06a42',shirt:'#a67c5b',style:'band'},
 {id:'will',name:'Will',zh:'威爾',hair:'#7a5a34',skin:'#f6d2ae',shirt:'#c9b458',style:'plaid'},
 {id:'hopper',name:'Hopper',zh:'哈普警長',hair:'#4a3826',skin:'#e8b98c',shirt:'#6d7a5e',style:'hat'},
 {id:'joyce',name:'Joyce',zh:'喬絲',hair:'#4a2e1e',skin:'#f2c9a0',shirt:'#9a6a7a',style:'scarf'},
 {id:'steve',name:'Steve',zh:'史蒂夫',hair:'#3a2a1c',skin:'#f2c9a0',shirt:'#7a8a9a',style:'sailor'},
 {id:'max',name:'Max',zh:'麥絲',hair:'#b45a32',skin:'#f6d2ae',shirt:'#5e7a8a',style:'skate'}];
const PLACES=[
 {id:'byers',sign:'Byers House',label:'拜爾斯家',x:2,y:2,c:'#a67c5b',roof:'#7a4a38'},
 {id:'castle',sign:'Castle Byers',label:'威爾堡壘',x:6,y:1,c:'#8a6a48',roof:'#5e4630'},
 {id:'arcade',sign:'Palace Arcade',label:'電玩宮殿',x:10,y:2,c:'#6d8296',roof:'#b3402f'},
 {id:'school',sign:'Hawkins Middle',label:'霍金斯國中',x:3,y:6,c:'#b39a72',roof:'#6d5b44'},
 {id:'starcourt',sign:'Starcourt Mall',label:'星庭購物中心',x:8,y:6,c:'#9ab0b8',roof:'#4a6a7a'},
 {id:'scoops',sign:'Scoops Ahoy',label:'冰淇淋店',x:12,y:6,c:'#e8d8c0',roof:'#b3402f'},
 {id:'lab',sign:'Hawkins Lab',label:'霍金斯實驗室',x:2,y:10,c:'#8a9296',roof:'#4a5054'},
 {id:'lake',sign:"Lovers' Lake",label:'戀人湖',x:7,y:10,c:'#5e7a8a',roof:'#3c5a6a',lake:true},
 {id:'radio',sign:'Radio Shack',label:'無線電行',x:12,y:10,c:'#a88a6a',roof:'#7a5a3a'},
 {id:'library',sign:'Hawkins Library',label:'圖書館',x:5,y:13,c:'#9a8a72',roof:'#5e4a3a'},
 {id:'news',sign:'Hawkins Post',label:'霍金斯日報',x:10,y:13,c:'#c9b995',roof:'#6d5b44'}];
const MONSTERS=[
 {id:'demo',name:'魔神仔',en:'Demogorgon',season:'第一季',hp:6,weak:'be 動詞與現在簡單式',color:'#8a7a6a'},
 {id:'dogs',name:'魔犬群',en:'Demodogs',season:'第二季',hp:8,weak:'過去式',color:'#6a5a4a'},
 {id:'shadow',name:'奪心魔影子',en:'Mind Flayer (Shadow)',season:'第二季',hp:9,weak:'現在進行式與未來式',color:'#2a2a3a'},
 {id:'flesh',name:'奪心魔肉身',en:'Mind Flayer (Flesh)',season:'第三季',hp:11,weak:'比較級與助動詞',color:'#7a3a32'},
 {id:'bats',name:'魔蝠群',en:'Demobats',season:'第四季',hp:12,weak:'現在完成式與被動語態',color:'#4a3a4a'},
 {id:'vecna',name:'威可那',en:'Vecna',season:'第四季',hp:14,weak:'關係子句與條件句',color:'#5a4636'},
 {id:'final',name:'最終決戰',en:'The Final Battle',season:'最終季',hp:16,weak:'多益全題型',color:'#3a1f2a'}];
function mulberry(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffled(a,rnd){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const GEN={};
const TYPES=['choice','reorder','spell','match','listen','special'];
