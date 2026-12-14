/* 手繪風角色與等角小鎮地圖（Canvas 原創 Q 版重繪） */
function drawChar(ctx,c,x,y,s,walk,flip){
 ctx.save();ctx.translate(x,y);ctx.scale((flip?-1:1)*s,s);
 const bob=walk?Math.abs(Math.sin(walk))*3:0;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,2,16,5,0,0,7);ctx.fill();
 const leg=walk?Math.sin(walk)*7:0;
 ctx.strokeStyle='#4a4238';ctx.lineWidth=6;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(-5,-16+bob*-.3);ctx.lineTo(-5+leg,-1);ctx.stroke();
 ctx.beginPath();ctx.moveTo(5,-16+bob*-.3);ctx.lineTo(5-leg,-1);ctx.stroke();
 ctx.fillStyle=c.shirt;ctx.beginPath();
 ctx.moveTo(-13,-38-bob);ctx.quadraticCurveTo(0,-44-bob,13,-38-bob);
 ctx.lineTo(11,-14-bob);ctx.quadraticCurveTo(0,-10-bob,-11,-14-bob);ctx.closePath();ctx.fill();
 ctx.strokeStyle=c.skin;ctx.lineWidth=5;
 ctx.beginPath();ctx.moveTo(-12,-34-bob);ctx.lineTo(-17,-20-bob-leg*.5);ctx.stroke();
 ctx.beginPath();ctx.moveTo(12,-34-bob);ctx.lineTo(17,-20-bob+leg*.5);ctx.stroke();
 if(c.style==='sailor'){ctx.fillStyle='#f3ead8';ctx.beginPath();
  ctx.moveTo(-9,-40-bob);ctx.lineTo(9,-40-bob);ctx.lineTo(0,-30-bob);ctx.closePath();ctx.fill();
  ctx.fillStyle='#b3402f';ctx.fillRect(-2,-34-bob,4,7);}
 ctx.fillStyle=c.skin;ctx.beginPath();ctx.arc(0,-56-bob,17,0,7);ctx.fill();
 ctx.fillStyle=c.hair;ctx.beginPath();ctx.arc(0,-62-bob,17.5,Math.PI*.95,Math.PI*2.05);ctx.fill();
 if(c.id==='eleven'||c.id==='joyce'||c.id==='max'){
  ctx.fillRect(-19,-64-bob,7,30);ctx.fillRect(12,-64-bob,7,30);}
 if(c.style==='cap'){ctx.fillStyle='#b3402f';ctx.beginPath();ctx.arc(0,-66-bob,16,Math.PI,0);ctx.fill();
  ctx.fillRect(2,-68-bob,20,5);}
 if(c.style==='hat'){ctx.fillStyle='#6d5b44';ctx.fillRect(-21,-70-bob,42,5);
  ctx.fillRect(-12,-84-bob,24,15);}
 if(c.style==='band'){ctx.fillStyle='#b3402f';ctx.fillRect(-17,-70-bob,34,6);}
 ctx.fillStyle='#2e2a26';
 ctx.beginPath();ctx.arc(-6,-55-bob,2,0,7);ctx.arc(6,-55-bob,2,0,7);ctx.fill();
 ctx.strokeStyle='#2e2a26';ctx.lineWidth=1.6;ctx.beginPath();
 ctx.arc(0,-49-bob,4.5,.15*Math.PI,.85*Math.PI);ctx.stroke();
 ctx.fillStyle='rgba(230,140,120,.55)';
 ctx.beginPath();ctx.arc(-11,-50-bob,3.4,0,7);ctx.arc(11,-50-bob,3.4,0,7);ctx.fill();
 ctx.restore();}
function drawMonster(ctx,m,x,y,s,t){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 const sway=Math.sin(t/600)*3;
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,4,34,8,0,0,7);ctx.fill();
 ctx.strokeStyle=m.color;ctx.lineWidth=7;ctx.lineCap='round';
 for(let i=-1;i<=1;i+=2){ctx.beginPath();ctx.moveTo(i*10,-34);
  ctx.quadraticCurveTo(i*34,-20+sway,i*38,0);ctx.stroke();}
 ctx.fillStyle=m.color;ctx.beginPath();
 ctx.moveTo(-20,-6);ctx.quadraticCurveTo(-26,-66,0,-78+sway);
 ctx.quadraticCurveTo(26,-66,20,-6);ctx.quadraticCurveTo(0,2,-20,-6);ctx.fill();
 ctx.fillStyle='#e8dcc8';ctx.beginPath();ctx.ellipse(0,-64+sway,15,17,0,0,7);ctx.fill();
 ctx.strokeStyle='#8a4a3a';ctx.lineWidth=2.4;
 for(let i=0;i<5;i++){const a=-.9+i*.45;ctx.beginPath();
  ctx.moveTo(0,-64+sway);ctx.lineTo(Math.sin(a)*14,-64+sway+Math.cos(a)*15);ctx.stroke();}
 ctx.fillStyle='#b3402f';ctx.beginPath();
 ctx.arc(-6,-68+sway,2.6,0,7);ctx.arc(6,-68+sway,2.6,0,7);ctx.fill();
 ctx.restore();}
const SKIES=[
 {id:'dawn',label:'清晨',top:'#7a8aa8',bot:'#e8c9a0',amb:.85},
 {id:'morning',label:'上午',top:'#8fb4c9',bot:'#e8dfc0',amb:1},
 {id:'afternoon',label:'下午',top:'#7fa3bd',bot:'#f0d9a8',amb:1},
 {id:'dusk',label:'黃昏',top:'#5a5a7d',bot:'#e08a52',amb:.8},
 {id:'night',label:'夜晚',top:'#16233c',bot:'#31466b',amb:.62},
 {id:'deep',label:'深夜',top:'#0a1224',bot:'#1b2a47',amb:.48}];
function skyForTaipei(){const h=+new Intl.DateTimeFormat('en-US',
 {hour:'numeric',hour12:false,timeZone:'Asia/Taipei'}).format(new Date());
 if(h>=5&&h<8)return SKIES[0];if(h>=8&&h<12)return SKIES[1];
 if(h>=12&&h<17)return SKIES[2];if(h>=17&&h<19)return SKIES[3];
 if(h>=19&&h<23)return SKIES[4];return SKIES[5];}
const TW=16,TH=16,TILE=46;
class TownMap{
 constructor(canvas,playerChar,onNear){
  this.cv=canvas;this.ctx=canvas.getContext('2d');this.onNear=onNear;
  this.me=CHARACTERS.find(c=>c.id===playerChar)||CHARACTERS[0];
  this.px=7.5;this.py=8.5;this.tx=null;this.ty=null;this.walk=0;this.flip=false;
  this.sky=skyForTaipei();this.joy={x:0,y:0};this.near=null;this.raf=null;
  this.npcs=CHARACTERS.filter(c=>c.id!==this.me.id).slice(0,6).map((c,i)=>({
   c,x:2+((i*2.3)%11),y:3+((i*1.9)%10),a:Math.random()*7,sp:.25+Math.random()*.3}));
  this.demo={x:12.5,y:12.5,a:0};
  this.flowers=[];const rnd=mulberry(42);
  for(let i=0;i<130;i++){const x=rnd()*TW,y=rnd()*TH;
   if(!PLACES.some(p=>Math.abs(p.x+.5-x)<1.4&&Math.abs(p.y+.5-y)<1.4))
    this.flowers.push({x,y,c:['#e8b4c4','#f0d98a','#c9d8e8'][i%3]});}
  this.resize();this.bind();}
 resize(){const r=this.cv.parentElement.getBoundingClientRect();
  this.cv.width=r.width*devicePixelRatio;this.cv.height=r.height*devicePixelRatio;
  this.W=r.width;this.H=r.height;
  this.tile=r.width>=1100?58:r.width>=700?52:46;}
 iso(x,y){const t=this.tile||TILE;return[(x-y)*t*.86,(x+y)*t*.43];}
 bind(){this.onResize=()=>this.resize();
  window.addEventListener('resize',this.onResize);
  window.addEventListener('orientationchange',this.onResize);
  this.cv.addEventListener('pointerdown',e=>{
   const r=this.cv.getBoundingClientRect();
   const sx=e.clientX-r.left,sy=e.clientY-r.top;
   const cam=this.cam();const wx=sx-this.W/2+cam[0],wy=sy-this.H/2+cam[1];
   const t=this.tile||TILE;const gx=(wy/(t*.43)+wx/(t*.86))/2,gy=(wy/(t*.43)-wx/(t*.86))/2;
   this.tx=Math.max(.4,Math.min(TW-.4,gx));this.ty=Math.max(.4,Math.min(TH-.4,gy));});}
 goToPlace(p){this.tx=p.x+.5;this.ty=p.y+1.7;}
 cam(){return this.iso(this.px,this.py);}
 start(){let last=performance.now();
  const loop=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;
   this.step(dt,t);this.draw(t);this.raf=requestAnimationFrame(loop);};
  this.raf=requestAnimationFrame(loop);}
 stop(){if(this.raf)cancelAnimationFrame(this.raf);
  if(this.onResize){window.removeEventListener('resize',this.onResize);
   window.removeEventListener('orientationchange',this.onResize);}}
 step(dt,t){let vx=this.joy.x,vy=this.joy.y;
  if(vx||vy){this.tx=null;const m=Math.hypot(vx,vy)||1;
   this.px+=vx/m*3.2*dt;this.py+=vy/m*3.2*dt;this.walk+=dt*11;this.flip=vx<0;}
  else if(this.tx!==null){const dx=this.tx-this.px,dy=this.ty-this.py,d=Math.hypot(dx,dy);
   if(d<.08)this.tx=null;else{this.px+=dx/d*3.2*dt;this.py+=dy/d*3.2*dt;
    this.walk+=dt*11;this.flip=dx<dy;}}
  else this.walk=0;
  this.px=Math.max(.4,Math.min(TW-.4,this.px));
  this.py=Math.max(.4,Math.min(TH-.4,this.py));
  this.npcs.forEach(n=>{n.a+=dt*.4;n.x+=Math.cos(n.a)*n.sp*dt;n.y+=Math.sin(n.a)*n.sp*dt;
   n.x=Math.max(.6,Math.min(TW-.6,n.x));n.y=Math.max(.6,Math.min(TH-.6,n.y));});
  this.demo.a+=dt*.25;this.demo.x=12.5+Math.cos(this.demo.a)*1.1;
  this.demo.y=12.5+Math.sin(this.demo.a)*1.1;
  const near=PLACES.find(p=>Math.hypot(p.x+.5-this.px,p.y+1.5-this.py)<1.15)||null;
  if(near!==this.near){this.near=near;this.onNear(near);}}
 draw(t){const ctx=this.ctx;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
  const g=ctx.createLinearGradient(0,0,0,this.H);
  g.addColorStop(0,this.sky.top);g.addColorStop(1,this.sky.bot);
  ctx.fillStyle=g;ctx.fillRect(0,0,this.W,this.H);
  if(this.sky.amb<.8){ctx.fillStyle='rgba(255,244,214,.9)';
   const rnd=mulberry(7);for(let i=0;i<60;i++)ctx.fillRect(rnd()*this.W,rnd()*this.H*.4,2,2);
   ctx.beginPath();ctx.arc(this.W-52,54,20,0,7);ctx.fill();
   ctx.fillStyle=this.sky.top;ctx.beginPath();ctx.arc(this.W-62,48,17,0,7);ctx.fill();}
  /* Mind Flayer 黑影與紅閃電（遠景） */
  ctx.fillStyle='rgba(16,18,32,.5)';
  ctx.beginPath();ctx.ellipse(this.W*.72,this.H*.16,52,26,0,0,7);ctx.fill();
  for(let i=-2;i<=2;i++){ctx.strokeStyle='rgba(16,18,32,.5)';ctx.lineWidth=7;
   ctx.beginPath();ctx.moveTo(this.W*.72+i*20,this.H*.17);
   ctx.quadraticCurveTo(this.W*.72+i*30,this.H*.3,this.W*.72+i*36,this.H*.4);ctx.stroke();}
  if(Math.sin(t/900)>.86){ctx.strokeStyle='rgba(220,70,50,.85)';ctx.lineWidth=2.4;
   ctx.beginPath();let lx=this.W*.2;ctx.moveTo(lx,10);
   for(let i=1;i<6;i++){lx+=(i%2?16:-12);ctx.lineTo(lx,i*26);}ctx.stroke();}
  const cam=this.cam();
  ctx.save();ctx.translate(this.W/2-cam[0],this.H/2-cam[1]+30);
  for(let y=0;y<TH;y++)for(let x=0;x<TW;x++){
   const[a,b]=this.iso(x,y),[c,d]=this.iso(x+1,y),[e,f]=this.iso(x+1,y+1),[h,i]=this.iso(x,y+1);
   const road=(x===7||y===8);
   ctx.fillStyle=road?'#9a8a72':((x+y)%2?'#7d9a72':'#87a37c');
   ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineTo(e,f);ctx.lineTo(h,i);
   ctx.closePath();ctx.fill();}
  this.flowers.forEach(fl=>{const[a,b]=this.iso(fl.x,fl.y);
   ctx.fillStyle=fl.c;ctx.beginPath();ctx.arc(a,b,2.6,0,7);ctx.fill();
   ctx.fillStyle='#f6e8c8';ctx.beginPath();ctx.arc(a,b,1.1,0,7);ctx.fill();});
  const ents=[];
  PLACES.forEach(p=>ents.push({y:p.y+1,draw:()=>this.building(p,t)}));
  this.npcs.forEach(n=>ents.push({y:n.y,draw:()=>{const[a,b]=this.iso(n.x,n.y);
   drawChar(ctx,n.c,a,b,.72,t/160,n.x%2<1);this.nameplate(n.c.name,a,b-72);}}));
  ents.push({y:this.demo.y,draw:()=>{const[a,b]=this.iso(this.demo.x,this.demo.y);
   drawMonster(ctx,MONSTERS[0],a,b,.62,t);this.nameplate('Demogorgon',a,b-62);}});
  ents.push({y:this.py,draw:()=>{const[a,b]=this.iso(this.px,this.py);
   drawChar(ctx,this.me,a,b,.95,this.walk,this.flip);
   this.nameplate(this.me.name,a,b-94);}});
  ents.sort((p,q)=>p.y-q.y).forEach(e=>e.draw());
  ctx.restore();
  if(this.sky.amb<1){ctx.fillStyle=`rgba(10,16,36,${(1-this.sky.amb)*.55})`;
   ctx.fillRect(0,0,this.W,this.H);}}
 nameplate(txt,x,y){const ctx=this.ctx;ctx.font='700 11px sans-serif';
  const w=ctx.measureText(txt).width+12;
  ctx.fillStyle='rgba(243,234,216,.92)';ctx.beginPath();
  ctx.roundRect(x-w/2,y-9,w,17,8);ctx.fill();
  ctx.fillStyle='#3a2f22';ctx.textAlign='center';ctx.fillText(txt,x,y+3);}
 building(p,t){const ctx=this.ctx;const[x,y]=this.iso(p.x+.5,p.y+.5);
  const w=76,h=p.lake?10:52;
  if(p.lake){ctx.fillStyle='#5e8aa0';ctx.beginPath();ctx.ellipse(x,y,58,26,0,0,7);ctx.fill();
   ctx.strokeStyle='rgba(220,70,50,.8)';ctx.lineWidth=3;ctx.beginPath();
   ctx.moveTo(x-40,y+4);ctx.lineTo(x-12,y-3);ctx.lineTo(x+14,y+5);ctx.lineTo(x+42,y-2);ctx.stroke();
   ctx.fillStyle='rgba(255,120,80,.5)';ctx.beginPath();ctx.ellipse(x,y+2,30,7,0,0,7);ctx.fill();}
  else{
   ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(x,y+16,w*.62,13,0,0,7);ctx.fill();
   ctx.fillStyle=p.c;ctx.fillRect(x-w/2,y-h,w,h+14);
   ctx.fillStyle=p.roof;ctx.beginPath();ctx.moveTo(x-w/2-7,y-h);
   ctx.lineTo(x,y-h-26);ctx.lineTo(x+w/2+7,y-h);ctx.closePath();ctx.fill();
   ctx.fillStyle='#4a3826';ctx.fillRect(x-9,y-14,18,28);
   const glow=.65+.35*Math.sin(t/700+p.x);
   ctx.fillStyle=`rgba(255,196,96,${glow})`;
   ctx.fillRect(x-w/2+9,y-h+13,14,15);ctx.fillRect(x+w/2-23,y-h+13,14,15);
   /* 英文招牌融入房子 */
   ctx.fillStyle='#f3ead8';const sw=Math.min(w-6,ctx.measureText(p.sign).width+34);
   ctx.beginPath();ctx.roundRect(x-sw/2,y-h+30,sw,16,5);ctx.fill();
   ctx.fillStyle='#5a4630';ctx.font='800 10px Georgia,serif';ctx.textAlign='center';
   ctx.fillText(p.sign,x,y-h+42,sw-6);}
  /* 短中文標籤 */
  ctx.font='700 12px sans-serif';const lw=ctx.measureText(p.label).width+16;
  ctx.fillStyle='rgba(22,35,60,.88)';ctx.beginPath();
  ctx.roundRect(x-lw/2,y-(p.lake?44:h+58),lw,20,10);ctx.fill();
  ctx.fillStyle='#f6e8c8';ctx.textAlign='center';
  ctx.fillText(p.label,x,y-(p.lake?30:h+44));}
}
