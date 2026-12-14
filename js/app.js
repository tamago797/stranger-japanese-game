/* 主程式：玩家存檔（localStorage）、畫面與答題引擎 */
const LS=LANG.lsKey;
let DB=JSON.parse(localStorage.getItem(LS)||'{"players":[]}');
let cur=null,map=null,quiz=null;
const $=s=>document.querySelector(s);
const app=$('#app');
function save(){localStorage.setItem(LS,JSON.stringify(DB));}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function words(text){return esc(text).replace(LANG.wordRe,t=>`<span class="word" data-say="${t}">${t}</span>`);}
const ICON={
 cassette:'<svg viewBox="0 0 24 24" fill="none" stroke="#5a4630" stroke-width="1.8"><rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="#e8d8b8"/><circle cx="8" cy="12" r="2.6"/><circle cx="16" cy="12" r="2.6"/><path d="M5 19l2-3h10l2 3"/></svg>',
 bell:'<svg viewBox="0 0 24 24" fill="none" stroke="#5a4630" stroke-width="1.8"><path d="M6 16v-5a6 6 0 1 1 12 0v5l1.6 3H4.4z" fill="#f0d98a"/><circle cx="12" cy="20.4" r="1.7" fill="#b3402f"/></svg>',
 map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>',
 route:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="5" cy="19" r="2.4"/><circle cx="19" cy="5" r="2.4"/><path d="M7 19h7a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8" stroke-dasharray="3 2.4"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 4h13a1 1 0 0 1 1 1v15H6a2 2 0 0 1-2-2z" fill="#e8d8b8"/><path d="M4 18a2 2 0 0 1 2-2h13"/></svg>',
 monster:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3c4 0 7 3.4 7 8l-2.4 9H7.4L5 11c0-4.6 3-8 7-8z" fill="#c9b8a8"/><circle cx="9" cy="10" r="1.3" fill="#b3402f"/><circle cx="15" cy="10" r="1.3" fill="#b3402f"/><path d="M8 16l2 2 2-2 2 2 2-2"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="18" rx="2" fill="#f3ead8"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4.5"/></svg>',
 head:'<svg viewBox="0 0 24 24" fill="none" stroke="#5a4630" stroke-width="1.8"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.4" height="6.4" rx="2" fill="#b98a9a"/><rect x="16.6" y="14" width="4.4" height="6.4" rx="2" fill="#b98a9a"/></svg>'};
function soundBar(title,back){
 return `<div class="topbar">${back?`<button class="iconbtn" id="backbtn" aria-label="返回">←</button>`:''}
 <div class="title">${esc(title)}</div>
 <button class="iconbtn ${Sound.music?'':'off'}" id="musicbtn" aria-label="音樂開關">${ICON.cassette}</button>
 <button class="iconbtn ${Sound.sfx?'':'off'}" id="sfxbtn" aria-label="音效開關">${ICON.bell}</button></div>`;}
function bindSoundBar(backFn){
 const b=$('#backbtn');if(b)b.onclick=()=>{Sound.click();backFn();};
 $('#musicbtn').onclick=e=>{Sound.resume();Sound.setMusic(!Sound.music);
  e.currentTarget.classList.toggle('off',!Sound.music);};
 $('#sfxbtn').onclick=e=>{Sound.sfx=!Sound.sfx;Sound.click();
  e.currentTarget.classList.toggle('off',!Sound.sfx);};}
document.addEventListener('click',e=>{
 const w=e.target.closest('.word');
 if(w){e.stopPropagation();speak(w.dataset.say);}});
function charCanvas(c,w,h){return `<canvas width="${w*2}" height="${h*2}" data-char="${c.id}"></canvas>`;}
function paintChars(){document.querySelectorAll('canvas[data-char]').forEach(cv=>{
 const c=CHARACTERS.find(x=>x.id===cv.dataset.char);
 drawChar(cv.getContext('2d'),c,cv.width/2,cv.height-8,cv.width/64,0,false);});}
function newPlayer(name,charId){return{id:Date.now()+''+Math.random().toString(36).slice(2,6),
 name,char:charId,level:LEVELS[0].id,progress:{},unlocked:1,stars:{},wrong:[],last:Date.now(),monsters:{}};}
function curLevel(){return LEVELS.find(l=>l.id===(cur.level||LEVELS[0].id))||LEVELS[0];}
function myChapters(){return chaptersOf(cur.level||LEVELS[0].id);}
function prog(){if(!cur.progress)cur.progress={};const id=cur.level||LEVELS[0].id;
 if(!cur.progress[id])cur.progress[id]=false
  ?{unlocked:cur.unlocked||1,stars:cur.stars||{},wrong:cur.wrong||[],monsters:cur.monsters||{}}
  :{unlocked:1,stars:{},wrong:[],monsters:{}};
 return cur.progress[id];}
function levelBar(tab){const lv=curLevel();
 return `<div class="levelbar" role="tablist" aria-label="難度等級">${LEVELS.map(l=>
  `<button class="levelchip ${l.id===lv.id?'sel':''}" data-level="${l.id}" title="${esc(l.desc)}">
   <span class="dot" style="background:${l.color}"></span>${l.name}<small>${l.score}</small></button>`).join('')}</div>`;}
function bindLevelBar(tab){tab=tab||(document.querySelector('.tabbar button.sel')||{}).dataset?.tab||'chapters';
 document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{
 Sound.click();if(cur.level===b.dataset.level)return;
 cur.level=b.dataset.level;prog();save();showHome(tab);});}
function showPlayers(){stopMap();
 app.innerHTML=`<div class="screen"><div class="players">
 <h1>你是哪一位玩家？</h1><div class="sub">${LANG.title} · ${LEVELS.length} 種難度 · 共 ${LEVELS.reduce((s,l)=>s+chaptersOf(l.id).length,0)} 章 ${LEVELS.reduce((s,l)=>s+levelTotal(l.id),0)} 題</div>
 <div class="pgrid">${DB.players.map(p=>{const c=CHARACTERS.find(x=>x.id===p.char);
  return `<div class="pcard">${charCanvas(c,84,96)}<div class="nm">${esc(p.name)}</div>
  <div class="dt">上次玩：${new Date(p.last).toLocaleDateString('zh-TW')}</div>
  <div class="row"><button class="btn small" data-play="${p.id}">開始救援</button>
  <button class="btn small ghost" data-edit="${p.id}">編輯</button></div></div>`;}).join('')}
 ${DB.players.length<8?`<button class="addcard" id="addp">＋ 新增玩家</button>`:''}
 </div></div></div>`;
 paintChars();
 document.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{
  Sound.resume();Sound.click();Sound.setMusic(Sound.music);
  cur=DB.players.find(p=>p.id===b.dataset.play);cur.last=Date.now();save();showHome('map');});
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{
  Sound.click();editPlayer(DB.players.find(p=>p.id===b.dataset.edit));});
 const a=$('#addp');if(a)a.onclick=()=>{Sound.resume();Sound.click();editPlayer(null);};}
function editPlayer(p){let sel=p?p.char:CHARACTERS[0].id;
 app.innerHTML=`<div class="screen">${soundBar(p?'編輯玩家':'新增玩家',true)}
 <div class="scroll"><div class="card">
 <label class="big">玩家名字</label>
 <input type="text" id="pname" maxlength="12" value="${p?esc(p.name):''}" placeholder="輸入名字">
 <p class="big">選一位夥伴（九選一）</p>
 <div class="charpick">${CHARACTERS.map(c=>`<button data-c="${c.id}" class="${c.id===sel?'sel':''}">
  ${charCanvas(c,64,74)}<div>${c.name}</div><div>${c.zh}</div></button>`).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="btn" id="savep">儲存</button>
 ${p?`<button class="btn ghost" id="delp">刪除玩家</button>`:''}</div>
 </div></div></div>`;
 paintChars();bindSoundBar(showPlayers);
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{Sound.click();sel=b.dataset.c;
  document.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('sel',x===b));});
 $('#savep').onclick=()=>{const name=$('#pname').value.trim()||'玩家';
  if(p){p.name=name;p.char=sel;}else DB.players.push(newPlayer(name,sel));
  save();Sound.good();showPlayers();};
 const d=$('#delp');if(d)d.onclick=()=>{if(confirm('確定刪除這位玩家與他的進度？')){
  DB.players=DB.players.filter(x=>x!==p);save();showPlayers();}};}
function stopMap(){if(map){map.stop();map=null;}}
function tabBar(sel){const tabs=[['map','小鎮',ICON.map],['chapters','救援路線',ICON.route],
 ['wrong','錯題本',ICON.book],['monsters','打怪挑戰',ICON.monster],['notes','文法筆記',ICON.note]];
 return `<div class="tabbar">${tabs.map(t=>`<button data-tab="${t[0]}" class="${sel===t[0]?'sel':''}">${t[2]}${t[1]}</button>`).join('')}</div>`;}
function bindTabs(){document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
 Sound.click();showHome(b.dataset.tab);});}
function showHome(tab){stopMap();
 if(tab==='map')return showMap();
 if(tab==='chapters')return showChapters();
 if(tab==='wrong')return showWrong();
 if(tab==='monsters')return showMonsters();
 if(tab==='notes')return showNotes();}
function showMap(){
 const done=Object.keys(prog().stars).length;
 app.innerHTML=`<div class="screen">${soundBar(cur.name+' 的霍金斯小鎮')}${levelBar('map')}
 <div id="mapwrap"><canvas id="map"></canvas>
 <div class="skybar">${SKIES.map(s=>`<button class="chip" data-sky="${s.id}">${s.label}</button>`).join('')}
 <button class="chip" id="skynow">台北時間</button></div>
 <div id="joy"><div id="joyknob"></div></div>
 <button class="btn" id="enterbtn"></button>
 <div style="position:absolute;left:8px;right:8px;bottom:8px;display:flex;gap:6px;overflow-x:auto;z-index:4">
 ${PLACES.map(p=>`<button class="chip" data-place="${p.id}" style="white-space:nowrap">${p.label}</button>`).join('')}</div>
 </div>${tabBar('map')}</div>`;
 bindSoundBar();bindTabs();bindLevelBar('map');
 const enter=$('#enterbtn');
 map=new TownMap($('#map'),cur.char,near=>{
  if(near){enter.textContent='進入 '+near.label;enter.style.display='block';
   enter.onclick=()=>{Sound.click();enterPlace(near);};}
  else enter.style.display='none';});
 map.start();
 const markSky=()=>document.querySelectorAll('[data-sky]').forEach(b=>
  b.classList.toggle('sel',b.dataset.sky===map.sky.id));
 markSky();
 document.querySelectorAll('[data-sky]').forEach(b=>b.onclick=()=>{Sound.click();
  map.sky=SKIES.find(s=>s.id===b.dataset.sky);markSky();});
 $('#skynow').onclick=()=>{Sound.click();map.sky=skyForTaipei();markSky();};
 document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{Sound.click();
  map.goToPlace(PLACES.find(p=>p.id===b.dataset.place));});
 const joy=$('#joy'),knob=$('#joyknob');let jid=null;
 const jmove=e=>{const r=joy.getBoundingClientRect();
  let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
  const m=Math.hypot(dx,dy);if(m>34){dx*=34/m;dy*=34/m;}
  knob.style.left=(32+dx)+'px';knob.style.top=(32+dy)+'px';
  map.joy={x:(dx-dy)/34,y:(dx+dy)/68};};
 joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);jmove(e);});
 joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e);});
 const jend=()=>{jid=null;map.joy={x:0,y:0};knob.style.left='32px';knob.style.top='32px';};
 joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
 if(done===0)setTimeout(()=>alert(LANG.intro),350);}
function enterPlace(p){
 if(p.id==='news')return showNews();
 if(p.id==='arcade'||p.id==='scoops'||p.id==='lab'||p.id==='lake')return showMonsters();
 if(p.id==='library')return showNotes();
 showChapters();}
function showNews(){stopMap();
 app.innerHTML=`<div class="screen">${soundBar('霍金斯日報',true)}
 <div class="scroll"><div class="news"><h2>The Hawkins Post</h2>
 <p class="center"><b>LOCAL BOY MISSING SINCE NOVEMBER</b></p>
 <p>${words(LANG.news[0])}</p>
 <p>拜爾斯家字母牆的燈泡會閃爍——答對${LANG.name}題目，就能一顆一顆點亮它，找到威爾的訊息。</p>
 <p>${words(LANG.news[1])}</p>
 <div class="center"><button class="btn" id="gochap">開始救援路線</button></div>
 </div></div>${tabBar('map')}</div>`;
 bindSoundBar(()=>showHome('map'));bindTabs();
 $('#gochap').onclick=()=>{Sound.click();showChapters();};}
const BULBC=['#e35a4a','#e3b34c','#7db87d','#5a8ac9','#b98ac9','#e88ab0'];
function bulbWall(){const done=Object.keys(prog().stars).length;
 const total=myChapters().length;const shown=Math.min(total,3+done*2);
 return `<div class="bulbs" aria-label="字母牆燈泡">${Array.from({length:shown},(_,i)=>{
  const on=i<done;return `<span class="bulb ${on?'on':''}" style="${on?`background:${BULBC[i%6]};color:${BULBC[i%6]}`:''}"></span>`;}).join('')}</div>
 <p class="center" style="color:#f6e8c8">字母牆已點亮 ${done} / ${total} 章 · ${curLevel().name} · 燈泡會隨進度慢慢出現</p>`;}
function showChapters(){stopMap();
 const idx=myChapters().map((c,i)=>i);
 const current=idx.find(i=>i<prog().unlocked&&!prog().stars[i]);
 const upcoming=idx.filter(i=>i!==current&&!prog().stars[i]);
 const doneList=idx.filter(i=>prog().stars[i]);
 const order=[...(current!==undefined?[current]:[]),...upcoming,...doneList];
 let html='',lastRoute='';
 order.forEach(i=>{const c=myChapters()[i];
  if(c[0]!==lastRoute){html+=`<div class="route">${esc(c[0])}</div>`;lastRoute=c[0];}
  const locked=i>=prog().unlocked,st=prog().stars[i]||0;
  html+=`<button class="chap ${st?'done':''} ${locked?'locked':''}" data-ch="${i}" ${locked?'disabled':''}>
   <span class="no">${i+1}</span><span class="t"><b>${esc(c[1])}${i===current?' · 目前進度':''}</b>
   <span>${esc(c[2])} · ${levelQuestions(i,cur.level).length} 題</span></span>
   <span class="stars">${'★'.repeat(st)}${'☆'.repeat(3-st)}</span></button>`;});
 app.innerHTML=`<div class="screen">${soundBar('救援路線')}
 <div class="scroll">${levelBar('chapters')}${bulbWall()}${html}
 <div class="center" style="margin:14px"><button class="btn ghost" id="switchp">換玩家</button></div>
 </div>${tabBar('chapters')}</div>`;
 bindSoundBar();bindTabs();bindLevelBar();
 document.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{
  Sound.click();startQuiz({kind:'chapter',ch:+b.dataset.ch});});
 $('#switchp').onclick=()=>{Sound.click();showPlayers();};}
function showWrong(){stopMap();
 app.innerHTML=`<div class="screen">${soundBar('錯題複習 · '+curLevel().name)}
 <div class="scroll">${levelBar('wrong')}<div class="card center">
 <p class="big">${cur.name} 的錯題本</p>
 <p>目前有 ${prog().wrong.length} 題待複習。一回合最多 10 題，答對就畢業。</p>
 ${prog().wrong.length?`<button class="btn" id="startwrong">開始複習</button>`
  :'<p>太好了，錯題本是空的。繼續往下一章前進。</p>'}
 </div></div>${tabBar('wrong')}</div>`;
 bindSoundBar();bindTabs();bindLevelBar();
 const b=$('#startwrong');if(b)b.onclick=()=>{Sound.click();
  startQuiz({kind:'wrong',items:prog().wrong.slice(0,10)});};}
function showMonsters(){stopMap();
 app.innerHTML=`<div class="screen">${soundBar('打怪挑戰 · '+curLevel().name)}
 <div class="scroll">${levelBar('monsters')}<p style="color:#f6e8c8">依影集每季的怪物，全部開放挑戰。答對題目就能攻擊，看準牠們的弱點。</p>
 ${MONSTERS.map((m,i)=>`<div class="card" style="margin-bottom:10px;display:flex;gap:12px;align-items:center">
  <canvas width="150" height="140" data-mon="${i}" style="width:75px;height:70px"></canvas>
  <div style="flex:1"><b>${m.name}</b>（${m.season}）<br>
  <span style="color:#7a6a55">${m.en} · HP ${m.hp} · 弱點：${m.weak}</span>
  ${prog().monsters[m.id]?'<br><span class="stars">已擊敗 ★</span>':''}</div>
  <button class="btn small" data-fight="${i}">挑戰</button></div>`).join('')}
 </div>${tabBar('monsters')}</div>`;
 bindSoundBar();bindTabs();bindLevelBar();
 document.querySelectorAll('canvas[data-mon]').forEach(cv=>{
  drawMonster(cv.getContext('2d'),MONSTERS[+cv.dataset.mon],75,132,1.25,600);});
 document.querySelectorAll('[data-fight]').forEach(b=>b.onclick=()=>{
  Sound.click();startQuiz({kind:'monster',mon:+b.dataset.fight});});}
function showNotes(){stopMap();
 app.innerHTML=`<div class="screen">${soundBar('文法筆記本 · '+curLevel().name)}
 <div class="scroll">${levelBar('notes')}${myChapters().map((c,i)=>
  `<button class="noteitem" data-note="${i}">${esc(c[2])}</button>`).join('')}
 </div>${tabBar('notes')}</div>`;
 bindSoundBar();bindTabs();bindLevelBar();
 document.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>{
  Sound.click();showNote(+b.dataset.note);});}
function showNote(i){const c=myChapters()[i];
 app.innerHTML=`<div class="screen">${soundBar(c[2],true)}
 <div class="scroll"><div class="card note"><h2>${esc(c[2])}</h2>
 <p style="color:#7a6a55">${esc(c[0])} · 第 ${i+1} 章「${esc(c[1])}」</p>
 <pre>${esc(c[4])}</pre>
 <p><b>例句：</b>${words(levelQuestions(i,cur.level)[0].say)}</p>
 ${i<prog().unlocked?`<button class="btn" id="playch">玩這一章</button>`:''}
 </div></div>${tabBar('notes')}</div>`;
 bindSoundBar(showNotes);bindTabs();
 const b=$('#playch');if(b)b.onclick=()=>{Sound.click();
  startQuiz({kind:'chapter',ch:i});};}
function startQuiz(cfg){
 if(cfg.kind==='chapter'){const items=levelQuestions(cfg.ch,cur.level);
  quiz={...cfg,items,i:0,correct:0,wrongCount:0,tries:0,hint:0,
   title:`第 ${cfg.ch+1} 章 ${myChapters()[cfg.ch][1]}`,start:Date.now()};}
 else if(cfg.kind==='wrong'){quiz={...cfg,i:0,correct:0,tries:0,hint:0,title:'錯題複習'};}
 else if(cfg.kind==='monster'){const m=MONSTERS[cfg.mon];
  const pool=[];myChapters().forEach((c,i)=>{pool.push(...levelQuestions(i,cur.level));});
  quiz={...cfg,items:shuffled(pool,mulberry(Date.now()%99999)),i:0,tries:0,hint:0,
   hp:m.hp,maxhp:m.hp,hearts:5,title:'打怪挑戰：'+m.name};}
 renderQ();}
function curQ(){return quiz.items[quiz.i%quiz.items.length];}
function sceneSVG(scene){const s={
 office:'<rect x="20" y="70" width="160" height="10" fill="#a67c5b"/><circle cx="80" cy="42" r="16" fill="#f2c9a0"/><path d="M60 78q20-34 40 0z" fill="#b98a9a"/><rect x="112" y="34" width="52" height="38" rx="4" fill="#31466b"/><rect x="117" y="39" width="42" height="26" fill="#cfe3ee"/>',
 meeting:'<ellipse cx="100" cy="82" rx="66" ry="16" fill="#a67c5b"/>'+[45,85,125,160].map(x=>`<circle cx="${x}" cy="52" r="13" fill="#f2c9a0"/><path d="M${x-14} 82q14-26 28 0z" fill="#6d8296"/>`).join(''),
 box:'<circle cx="100" cy="34" r="15" fill="#e8b98c"/><path d="M82 96q4-44 18-48t18 48z" fill="#7d94a8"/><rect x="76" y="56" width="50" height="38" fill="#c9a06a" stroke="#8a6a48"/>',
 bikes:'<rect x="10" y="16" width="180" height="74" fill="#c9b995"/>'+[55,120].map(x=>`<circle cx="${x-20}" cy="82" r="15" fill="none" stroke="#31466b" stroke-width="4"/><circle cx="${x+20}" cy="82" r="15" fill="none" stroke="#31466b" stroke-width="4"/><path d="M${x-20} 82 ${x} 52 ${x+20} 82 ${x-4} 82z" fill="none" stroke="#b3402f" stroke-width="4"/>`).join(''),
 chef:'<circle cx="100" cy="48" r="17" fill="#f2c9a0"/><path d="M78 34a22 16 0 0 1 44 0z" fill="#fffdf6"/><path d="M76 102q6-40 24-42t24 42z" fill="#fffdf6"/><ellipse cx="100" cy="96" rx="34" ry="8" fill="#9ab0b8"/>',
 airport:'<rect x="14" y="18" width="172" height="52" rx="8" fill="#cfe3ee"/><path d="M40 58l70-22 14 10-58 14z" fill="#6d8296"/>'+[50,95,140].map(x=>`<circle cx="${x}" cy="84" r="10" fill="#f2c9a0"/><rect x="${x+8}" y="88" width="14" height="18" fill="#b3402f"/>`).join('')};
 return `<svg viewBox="0 0 200 112" style="width:100%;border-radius:12px;background:#e8dfc8">${s[scene]||s.office}</svg>`;}
function typeLabel(q){return{choice:'選擇題',reorder:'句子重組',spell:LANG.spellLabel,match:'單字配對',
 listen:'聽力題',monster:'打怪題',arcade:'電玩計分',icecream:'冰淇淋疊球'}[q.type]||'選擇題';}
function renderQ(){stopMap();const q=curQ();quiz.tries=0;quiz.hint=0;quiz.locked=false;
 const total=quiz.kind==='monster'?quiz.maxhp:quiz.items.length;
 const prog=quiz.kind==='monster'?(quiz.maxhp-quiz.hp):quiz.i;
 let head='';
 if(quiz.kind==='monster'){const m=MONSTERS[quiz.mon];
  head=`<div class="monsterbox"><canvas id="moncv" width="340" height="300"></canvas>
   <div class="hearts">${'♥'.repeat(quiz.hearts)}${'♡'.repeat(5-quiz.hearts)}</div>
   <div>${m.name} ${words(m.en)} · 弱點：${m.weak}</div>
   <div class="hpbar"><i style="width:${quiz.hp/quiz.maxhp*100}%"></i></div>
   <div>HP ${quiz.hp} / ${quiz.maxhp}</div></div>`;}
 if(q.type==='monster'&&quiz.kind!=='monster'){
  head=`<div class="monsterbox"><canvas id="moncv" width="340" height="300"></canvas>
   <div class="hearts">${'♥'.repeat(3-quiz.wrongCount>0?3-quiz.wrongCount:1)}</div>
   <div>答對攻擊魔神仔！</div></div>`;}
 if(q.type==='arcade')head=`<div class="arcade"><span>SCORE ${quiz.correct*100}</span>
  <span>COMBO x${quiz.combo||0}</span><span id="arctime">0.0s</span></div>`;
 if(q.type==='icecream')head=`<div class="card center"><b>Scoops Ahoy</b>
  <div class="scoops" id="scoops"><div class="cone"></div>
  ${Array.from({length:quiz.correct},(_,i)=>`<div class="scoop" style="background:${['#e8a0b4','#a8c9a0','#f0d98a','#9ab0d8'][i%4]}"></div>`).join('')}
  </div><div>答對疊一球冰淇淋</div></div>`;
 const isFinal=quiz.kind==='chapter'&&quiz.ch===myChapters().length-1;
 app.innerHTML=`<div class="screen">${soundBar(quiz.title,true)}
 <div class="quiz">${head}
 <div class="qcard"><div class="qmeta"><span>${typeLabel(q)} · 第 ${prog+1} / ${total} 題</span>
 ${isFinal?'<span class="timer" id="timer">8:00</span>':''}</div>
 ${q.scene?sceneSVG(q.scene):''}
 ${q.passage?`<p style="background:#fdf6e3;padding:10px;border-radius:10px">${words(q.passage)}</p>`:''}
 <div class="qtext">${q.type==='listen'&&q.audio?'聽一聽，選出正確答案。':words(q.en)}</div>
 <div class="qzh">${esc(q.zh)}</div>
 <div id="answerzone"></div>
 <div class="hintbox" id="hintbox"></div>
 <div class="row" style="margin-top:10px">
  <button class="btn small ghost" id="hintbtn">提示</button>
  ${q.audio?`<button class="iconbtn" id="replay" aria-label="重播聽力">${ICON.head}</button>`:''}
  <button class="btn small ghost" id="saybtn" style="display:none">重聽句子</button>
 </div></div>
 <div class="feedback" id="feedback"></div>
 </div></div>`;
 bindSoundBar(()=>showHome(quiz.kind==='monster'?'monsters':'chapters'));
 const mc=$('#moncv');if(mc)drawMonster(mc.getContext('2d'),
  quiz.kind==='monster'?MONSTERS[quiz.mon]:MONSTERS[0],170,282,1.9,700);
 if(isFinal)startTimer();
 if(q.type==='arcade'){quiz.qstart=Date.now();
  quiz.arcTimer=setInterval(()=>{const el=$('#arctime');
   if(el)el.textContent=((Date.now()-quiz.qstart)/1000).toFixed(1)+'s';
   else clearInterval(quiz.arcTimer);},100);}
 renderAnswer(q);
 $('#hintbtn').onclick=()=>showHint(q);
 const rp=$('#replay');if(rp)rp.onclick=()=>{Sound.click();speak(q.audio);};
 $('#saybtn').onclick=()=>speak(q.say);
 if(q.audio)setTimeout(()=>speak(q.audio),450);}
function startTimer(){clearInterval(quiz.timerInt);
 quiz.timerInt=setInterval(()=>{const el=$('#timer');if(!el){clearInterval(quiz.timerInt);return;}
  const left=480-Math.floor((Date.now()-quiz.start)/1000);
  const a=Math.abs(left);
  el.textContent=(left<0?'-':'')+Math.floor(a/60)+':'+String(a%60).padStart(2,'0');
  el.classList.toggle('over',left<0);},500);}
function renderAnswer(q){const z=$('#answerzone');
 if(q.type==='reorder'){
  const toks=q.toks||q.say.replace(/\(.*?\)/g,'').replace(/[.?!,¿¡;:]/g,'').trim().split(/\s+/);
  const tiles=shuffled(toks,mulberry(quiz.i*31+toks.length));
  z.innerHTML=`<div class="slot" id="slot"></div>
   <div class="tiles" style="margin-top:10px">${tiles.map((t,i)=>
    `<button class="tile" data-t="${i}">${esc(t)}</button>`).join('')}</div>
   <div class="row" style="margin-top:10px"><button class="btn small" id="check">確認</button>
   <button class="btn small ghost" id="clear">清除</button></div>`;
  let picked=[];
  z.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{Sound.click();
   if(b.classList.contains('used'))return;b.classList.add('used');
   picked.push(tiles[+b.dataset.t]);
   $('#slot').innerHTML=picked.map(t=>`<span class="tile">${esc(t)}</span>`).join('');});
  $('#clear').onclick=()=>renderAnswer(q);
  $('#check').onclick=()=>judge(picked.join(LANG.joiner)===toks.join(LANG.joiner),q);return;}
 if(q.type==='spell'){
  const word=q.ans.replace(LANG.spellStrip,'');
  quiz.spellWord=word;quiz.spellGot='';
  const letters=shuffled([...word.toUpperCase()],mulberry(word.length*13+quiz.i));
  z.innerHTML=`<div class="letters" id="cells">${[...word].map(()=>
    '<span class="cell"></span>').join('')}</div>
   <div class="tiles" style="margin-top:12px;justify-content:center">${letters.map((l,i)=>
    `<button class="tile" data-l="${i}">${l}</button>`).join('')}</div>
   <div class="row" style="margin-top:10px;justify-content:center">
   <button class="btn small ghost" id="clear">清除</button></div>`;
  z.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{Sound.click();
   if(b.classList.contains('used'))return;b.classList.add('used');
   quiz.spellGot+=letters[+b.dataset.l];
   document.querySelectorAll('#cells .cell').forEach((c,i)=>
    c.textContent=[...quiz.spellGot][i]||'');
   if([...quiz.spellGot].length===[...word].length)
    judge(quiz.spellGot===word.toUpperCase(),q,null,()=>renderAnswer(q));});
  $('#clear').onclick=()=>renderAnswer(q);return;}
 if(q.type==='match'){
  const others=quiz.items.filter(x=>x!==q&&x.ans!==q.ans).filter((x,i,arr)=>arr.findIndex(y=>y.ans===x.ans)===i).slice(0,3);
  const pairs=[q,...others];
  const left=shuffled(pairs,mulberry(quiz.i*7+3));
  const right=shuffled(pairs,mulberry(quiz.i*11+5));
  z.innerHTML=`<p>把${LANG.name}句子和中文意思配對，點到本題正確配對就過關。</p>
   <div class="match"><div class="opts">${left.map(p=>
    `<button class="opt" data-ml="${esc(p.ans)}">${words(p.say)}</button>`).join('')}</div>
   <div class="opts">${right.map(p=>
    `<button class="opt" data-mr="${esc(p.ans)}">${esc(p.zh)}</button>`).join('')}</div></div>`;
  let selL=null;
  z.querySelectorAll('[data-ml]').forEach(b=>b.onclick=()=>{Sound.click();selL=b;
   z.querySelectorAll('[data-ml]').forEach(x=>x.classList.toggle('sel',x===b));});
  z.querySelectorAll('[data-mr]').forEach(b=>b.onclick=()=>{if(!selL)return;
   const ok=selL.dataset.ml===b.dataset.mr;
   if(ok&&b.dataset.mr===q.ans)judge(true,q);
   else if(ok){b.classList.add('right');selL.classList.add('right');
    $('#feedback').textContent='配對成功！再找到本題的那一組。';Sound.good();}
   else judge(false,q);});return;}
 z.innerHTML=`<div class="opts">${q.opts.map(o=>
  `<button class="opt" data-opt="${esc(o)}">${words(o)}</button>`).join('')}</div>`;
 z.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{
  judge(b.dataset.opt===q.ans,q,b);});}
function showHint(q){Sound.click();const box=$('#hintbox');box.style.display='block';
 if(quiz.hint===0){quiz.hint=1;box.textContent='提示一：'+q.hint1;return;}
 quiz.hint=2;
 if(q.type==='spell'){const w=quiz.spellWord||q.ans;
  const next=[...w][[...(quiz.spellGot||'')].length]||'';
  box.textContent='提示二：下一個'+LANG.unit+'是「'+next.toUpperCase()+'」。';return;}
 const wrongs=[...document.querySelectorAll('[data-opt]')]
  .filter(b=>b.dataset.opt!==q.ans&&!b.classList.contains('elim'));
 wrongs.slice(0,Math.max(1,wrongs.length-1)).forEach(b=>b.classList.add('elim'));
 box.textContent='提示二：已經幫你劃掉錯誤選項，答案和「'+q.zh+'」有關。';}
function judge(ok,q,btn,retry){if(quiz.locked)return;const fb=$('#feedback');
 if(ok){quiz.locked=true;Sound.good();
  if(btn)btn.classList.add('right');
  quiz.combo=(quiz.combo||0)+1;
  fb.textContent='答對了！'+q.say;
  $('#saybtn').style.display='inline-block';
  setTimeout(()=>speak(q.say),250);
  if(quiz.kind==='monster'){quiz.hp--;if(quiz.hp<=0)return setTimeout(finishQuiz,1400);}
  else{quiz.correct++;if(quiz.kind==='wrong')(quiz.passed=quiz.passed||[]).push(q);}
  setTimeout(nextQ,1600);return;}
 Sound.bad();quiz.combo=0;quiz.tries++;quiz.wrongCount=(quiz.wrongCount||0)+1;
 if(btn)btn.classList.add('wrong');
 if(quiz.kind==='monster'){quiz.hearts--;
  if(quiz.hearts<=0)return setTimeout(()=>finishQuiz(true),900);}
 if(quiz.tries>=3){quiz.locked=true;
  fb.textContent='答案是「'+q.ans+'」。'+q.explain;
  $('#saybtn').style.display='inline-block';speak(q.say);
  addWrong(q);
  setTimeout(nextQ,3400);return;}
 fb.textContent='再想想看（已答錯 '+quiz.tries+' 次，滿 3 次會公布答案）。需要時點「提示」。';
 if(retry)setTimeout(retry,700);}
function addWrong(q){
 if(!prog().wrong.some(w=>w.en===q.en&&w.ans===q.ans))
  prog().wrong.push({en:q.en,zh:q.zh,ans:q.ans,opts:q.opts,say:q.say,
   hint1:q.hint1,explain:q.explain,type:'choice',audio:q.audio,passage:q.passage,scene:q.scene});
 save();}
function nextQ(){clearInterval(quiz.arcTimer);
 if(quiz.kind==='monster'){quiz.i++;renderQ();return;}
 quiz.i++;
 if(quiz.i>=quiz.items.length)finishQuiz();else renderQ();}
function finishQuiz(failed){clearInterval(quiz.timerInt);clearInterval(quiz.arcTimer);
 cur.last=Date.now();
 let title='完成！',body='';
 if(quiz.kind==='chapter'){const n=quiz.items.length;
  const stars=quiz.correct>=n?3:quiz.correct>=n-1?2:1;
  prog().stars[quiz.ch]=Math.max(prog().stars[quiz.ch]||0,stars);
  prog().unlocked=Math.max(prog().unlocked,Math.min(myChapters().length,quiz.ch+2));
  title='破關！字母牆亮起一顆燈泡';
  body=`<div class="stars" style="font-size:34px">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div>
   <p>答對 ${quiz.correct} / ${n} 題。</p>
   <p><b>本章文法：</b>${esc(myChapters()[quiz.ch][2])}<br>${esc(myChapters()[quiz.ch][4])}</p>
   ${quiz.ch===myChapters().length-1?`<p class="big">${curLevel().name}全部完成！${cur.level===LEVELS[LEVELS.length-1].id?LANG.allDone:'可以挑戰下一個難度等級了。'}</p>`:''}`;
  Sound.fanfare();}
 else if(quiz.kind==='wrong'){
  const passed=quiz.passed||[];
  prog().wrong=prog().wrong.filter(w=>!passed.some(it=>it.en===w.en&&it.ans===w.ans));
  title='錯題複習完成';
  body=`<p>答對 ${quiz.correct} / ${quiz.items.length} 題，答對的題目已經從錯題本畢業。</p>`;
  Sound.fanfare();}
 else if(quiz.kind==='monster'){const m=MONSTERS[quiz.mon];
  if(failed){title='被打退了……';body=`<p>${m.name}還站在那裡。看一下牠的弱點「${m.weak}」，複習後再來挑戰。</p>`;}
  else{prog().monsters[m.id]=true;title='擊敗'+m.name+'！';
   body=`<p>霍金斯又安全了一點。${words(LANG.defeated)}</p>`;Sound.fanfare();}}
 save();
 app.innerHTML=`<div class="screen">${soundBar(quiz.title)}
 <div class="scroll"><div class="card center"><h2>${title}</h2>${body}
 ${bulbWall()}
 <div class="row" style="justify-content:center;margin-top:12px">
 <button class="btn" id="backhome">回救援路線</button>
 <button class="btn ghost" id="backmap">回小鎮地圖</button></div>
 </div></div>${tabBar('chapters')}</div>`;
 bindSoundBar();bindTabs();bindLevelBar();
 $('#backhome').onclick=()=>{Sound.click();showChapters();};
 $('#backmap').onclick=()=>{Sound.click();showHome('map');};}
showPlayers();
