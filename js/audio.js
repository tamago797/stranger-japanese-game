/* 聲音：女聲朗讀（依 LANG 選擇語音）、合成器背景墊音、音效 */
const Sound={music:true,sfx:true,ctx:null,master:null,padGain:null,padTimer:null,
 init(){if(this.ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  this.ctx=new AC();this.master=this.ctx.createGain();this.master.gain.value=.9;this.master.connect(this.ctx.destination);
  this.padGain=this.ctx.createGain();this.padGain.gain.value=0;this.padGain.connect(this.master);},
 resume(){this.init();if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();},
 tone(f,t0,dur,type,vol){if(!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();
  o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t0);
  g.gain.linearRampToValueAtTime(vol||.2,t0+.015);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
  o.connect(g);g.connect(this.master);o.start(t0);o.stop(t0+dur+.05);},
 click(){if(!this.sfx)return;this.resume();if(!this.ctx)return;const t=this.ctx.currentTime;
  const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type='sine';
  o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(150,t+.09);
  g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.0001,t+.11);
  o.connect(g);g.connect(this.master);o.start(t);o.stop(t+.13);},
 good(){if(!this.sfx)return;this.resume();if(!this.ctx)return;const t=this.ctx.currentTime;
  [523,659,784,1047].forEach((f,i)=>this.tone(f,t+i*.09,.35,'triangle',.22));},
 bad(){if(!this.sfx)return;this.resume();if(!this.ctx)return;const t=this.ctx.currentTime;
  [392,330,262].forEach((f,i)=>this.tone(f,t+i*.13,.3,'sine',.16));},
 fanfare(){if(!this.sfx)return;this.resume();if(!this.ctx)return;const t=this.ctx.currentTime;
  [523,659,784,1047,784,1047,1319].forEach((f,i)=>this.tone(f,t+i*.14,.5,'triangle',.24));},
 startPad(){this.resume();if(!this.ctx||this.padTimer)return;
  const chords=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,196,246.9]];let i=0;
  const play=()=>{if(!this.music)return;const t=this.ctx.currentTime;
   this.padGain.gain.cancelScheduledValues(t);
   this.padGain.gain.linearRampToValueAtTime(this.ducked?.012:.05,t+1.2);
   chords[i%4].forEach(f=>{const o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(.33,t+1.6);g.gain.linearRampToValueAtTime(0,t+4.4);
    o.connect(g);g.connect(this.padGain);o.start(t);o.stop(t+4.6);});i++;};
  play();this.padTimer=setInterval(play,4200);},
 stopPad(){if(this.padTimer){clearInterval(this.padTimer);this.padTimer=null;}
  if(this.padGain)this.padGain.gain.value=0;},
 setMusic(on){this.music=on;if(on)this.startPad();else this.stopPad();},
 duck(on){this.ducked=on;if(this.padGain&&this.ctx)
  this.padGain.gain.linearRampToValueAtTime(on?.012:.05,this.ctx.currentTime+.25);}
};
function pickVoice(){const vs=speechSynthesis.getVoices();if(!vs.length)return null;
 const pre=LANG.code.slice(0,2);
 for(const p of LANG.voices){const v=vs.find(v=>v.name.includes(p)&&v.lang.toLowerCase().startsWith(pre));if(v)return v;}
 return vs.find(v=>v.lang.replace('_','-')===LANG.code&&/female|woman/i.test(v.name))
     ||vs.find(v=>v.lang.replace('_','-')===LANG.code)
     ||vs.find(v=>v.lang.toLowerCase().startsWith(pre))||null;}
function speak(text,lang){try{
 if(!('speechSynthesis' in window))return;
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(text);
 u.lang=lang||LANG.code;u.rate=.92;u.pitch=1.05;
 const v=pickVoice();if(v)u.voice=v;
 Sound.duck(true);
 let spoke=false;
 u.onstart=()=>{spoke=true};
 u.onend=()=>Sound.duck(false);
 u.onerror=()=>{Sound.duck(false);
   if(!spoke){const u2=new SpeechSynthesisUtterance(text);u2.lang=LANG.code;u2.rate=.92;
     u2.onend=()=>Sound.duck(false);speechSynthesis.speak(u2);}};
 speechSynthesis.speak(u);
 setTimeout(()=>{if(!spoke&&speechSynthesis.speaking===false){
   const u3=new SpeechSynthesisUtterance(text);u3.lang=LANG.code;speechSynthesis.speak(u3);}},1200);
}catch(e){Sound.duck(false);}}
if('speechSynthesis' in window)speechSynthesis.getVoices();
