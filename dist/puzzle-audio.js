/* Original browser-synthesized toy-box score. No audio downloads or external services. */
(function(root){'use strict';
function create(env={}){
 const host=env.host||root,clock=env.setTimeout||setTimeout,cancel=env.clearTimeout||clearTimeout;
 let ctx=null,master=null,music=false,sfx=false,active=false,visible=true,timer=null,next=0,beat=0,unlocked=false;
 const voices=new Set(),last={};
 function init(){try{if(!ctx){const AC=host.AudioContext||host.webkitAudioContext;if(!AC)return false;ctx=new AC();master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination)}return true}catch{return false}}
 function note(freq,at,length,volume,type='sine',end=null,channel='sfx'){
  if(!ctx||voices.size>=40)return;try{
   const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,at);if(end)osc.frequency.exponentialRampToValueAtTime(end,at+length);
   gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+length);
   osc.connect(gain);gain.connect(master);const voice={osc,gain,channel};voices.add(voice);osc.onended=()=>{voices.delete(voice);osc.disconnect();gain.disconnect()};osc.start(at);osc.stop(at+length+.03);
  }catch{}
 }
 function stop(channel){for(const v of [...voices])if(!channel||v.channel===channel){try{v.osc.stop();v.osc.disconnect();v.gain.disconnect()}catch{}voices.delete(v)}}
 // Four softly voiced chords and an original 32-step pentatonic music-box phrase, 96 BPM.
 const roots=[261.63,220,174.61,196],melody=[0,4,7,12,9,7,4,null,2,7,9,12,7,4,2,null,0,5,9,12,9,5,4,null,2,7,11,14,12,7,2,null];
 function tick(){timer=null;if(!unlocked||!music||!active||!visible||!ctx||ctx.state==='suspended')return;
  if(next<ctx.currentTime)next=ctx.currentTime+.04;
  while(next<ctx.currentTime+.18){const step=beat%32,base=roots[Math.floor(step/8)],degree=melody[step];
   if(degree!==null){const f=261.63*Math.pow(2,degree/12);note(f,next,.24,.034,'sine',null,'music');note(f*2,next,.12,.009,'sine',null,'music')}
   if(step%4===0)note(base/2,next,.52,.027,'triangle',null,'music');
   if(step%8===0){note(base,next,.72,.012,'sine',null,'music');note(base*1.5,next,.68,.009,'sine',null,'music')}
   next+=60/96/2;beat++;
  }
  timer=clock(tick,100);
 }
 function sync(){if(timer!==null){cancel(timer);timer=null}if(!music||!active||!visible)stop('music');if(!active||!visible){stop();if(ctx)ctx.suspend?.();return}if(unlocked&&ctx&&(music||sfx)){Promise.resolve(ctx.resume()).then(()=>{if(timer===null&&active&&visible&&music){next=ctx.currentTime+.04;tick()}}).catch(()=>{})}}
 function unlock(){if(!music&&!sfx)return;if(!init())return;if(unlocked&&ctx.state==='running')return;unlocked=true;sync()}
 function settings(opts){if(typeof opts.music==='boolean')music=opts.music;if(typeof opts.sfx==='boolean')sfx=opts.sfx;if(!sfx)stop('sfx');sync()}
 function play(kind,chain=0){if(!sfx||!active||!visible||!unlocked||!ctx||ctx.state==='suspended')return;const at=ctx.currentTime;
  if(at-(last[kind]??-100)<.07)return;last[kind]=at;
  if(kind==='swap')note(420,at,.09,.035,'sine',620);
  else if(kind==='invalid')note(260,at,.12,.025,'triangle',180);
  else if(kind==='clear'){const f=330*Math.pow(2,Math.min(chain,7)/14);note(f,at,.095,.065,'sine',65);note(f*2.8,at+.025,.09,.025,'sine',f*1.4);note(f*3.5,at+.06,.1,.018,'sine',f*2)}
  else if(kind==='box'){note(190,at,.11,.055,'triangle',70);note(420,at+.025,.09,.02,'triangle',190)}
  else if(kind==='ice'){note(1600,at,.11,.025,'triangle',540);note(2100,at+.025,.13,.018,'sine',820)}
  else if(kind==='land')note(160,at,.065,.025,'sine',90);
  else if(kind==='fly'){note(380,at,.38,.035,'sine',1100);note(570,at+.08,.28,.015,'triangle',1300)}
  else if(kind==='impact'){note(880,at,.12,.04,'triangle',240);note(1320,at+.025,.12,.02)}
  else if(kind==='row'||kind==='col'){note(240,at,.24,.04,'triangle',1300);note(100,at+.08,.17,.03,'sine',60)}
  else if(kind==='bomb'){note(130,at,.34,.08,'sine',35);note(75,at+.04,.28,.035,'triangle',28)}
  else if(kind==='prism'||kind==='created')[523,659,784,1047].forEach((f,i)=>note(f,at+i*.055,.2,.035));
  else if(kind==='win')[523,659,784,1047,1318].forEach((f,i)=>note(f,at+i*.12,.32,.05));
 }
 return{settings,unlock,play,setActive(v){active=!!v;sync()},setVisible(v){visible=!!v;sync()},dispose(){active=false;sync();ctx?.close?.()},status(){return{music,sfx,active,visible,voices:voices.size,running:timer!==null}}};
}
const api={create};if(typeof module!=='undefined')module.exports=api;else root.PuzzleAudio=api;
})(typeof globalThis!=='undefined'?globalThis:this);
