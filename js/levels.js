/* 日文難度：JLPT N5 → N1，每級 10 章 × 6 題 = 60 題 */
const LEVELS=[
 {id:'n5',name:'N5 入門',score:'JLPT N5',color:'#8fa58a',desc:'假名、基本助詞、です／ます，10 章'},
 {id:'n4',name:'N4 初級',score:'JLPT N4',color:'#6d8296',desc:'て形應用、可能、授受、條件，10 章'},
 {id:'n3',name:'N3 中級',score:'JLPT N3',color:'#8a5a34',desc:'被動使役、推量、日常敬語，10 章'},
 {id:'n2',name:'N2 中高級',score:'JLPT N2',color:'#4e7d4a',desc:'書面文型、商務敬語、長文讀解，10 章'},
 {id:'n1',name:'N1 高級',score:'JLPT N1',color:'#c9962e',desc:'硬文型、慣用句、評論文讀解，10 章'}];
/* 難度等級框架：每個等級 10 章 × 6 題，題目在 js/levels/*.js；進度依玩家 × 等級分開存。 */
const LEVEL_CHAPTERS={};
MONSTERS.forEach((m,i)=>{if(LANG.weak[i])m.weak=LANG.weak[i];});
function chaptersOf(levelId){return LEVEL_CHAPTERS[levelId]||LEVEL_CHAPTERS[LEVELS[0].id];}
function levelQuestions(idx,levelId){
 const chs=chaptersOf(levelId||LEVELS[0].id);
 const ch=chs[idx];
 return GEN[ch[3]]().map((q,i)=>{
  let type=TYPES[i%6];
  if(q.audio)type='listen';
  if(q.passage||q.scene)type='choice';
  if(type==='special')type=['monster','arcade','icecream'][idx%3];
  if(type==='spell'&&!LANG.spellOK(q.ans))type='choice';
  if(type==='reorder'&&(q.toks||q.say.split(' ')).length<4)type='choice';
  const hint1=q.hint1||('本章重點：'+ch[4]);
  return Object.assign({},q,{type,hint1,opts:shuffled(q.opts,mulberry(idx*131+i*17+7))});
 });
}
function levelTotal(levelId){return chaptersOf(levelId).reduce((s,c,i)=>s+levelQuestions(i,levelId).length,0);}
