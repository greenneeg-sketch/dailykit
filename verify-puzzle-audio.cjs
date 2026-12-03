const assert=require('node:assert/strict'),A=require('./dist/puzzle-audio.js');
let made=0,starts=[],timerId=0;const timers=new Map();
class Context{
 constructor(){made++;this.currentTime=0;this.state='suspended';this.destination={};Context.last=this}
 createGain(){return{gain:{value:1,setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}}
 createOscillator(){const osc={type:'',frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(t){starts.push({t,osc})},stop(){}};return osc}
 resume(){this.state='running';return Promise.resolve()}suspend(){this.state='suspended'}close(){this.state='closed'}
}
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const s=A.create({host:{AudioContext:Context},setTimeout:f=>{timers.set(++timerId,f);return timerId},clearTimeout:id=>timers.delete(id)});
 s.setActive(true);s.play('clear');assert.equal(made,0,'no audio before opt-in and user gesture');
 s.settings({music:true,sfx:true});assert.equal(made,0);s.unlock();await flush();assert.equal(made,1);assert.equal(s.status().running,true);assert.ok(starts.length>0,'music phrase scheduled');
 const scheduled=starts.length;s.unlock();await flush();assert.equal(starts.length,scheduled,'repeated board taps do not restart the music beat');
 for(const kind of ['swap','invalid','clear','land','fly','impact','row','col','bomb','prism','created','win']){Context.last.currentTime+=1;const before=starts.length;s.play(kind);assert.ok(starts.length>before,kind+' sound scheduled');for(const v of starts.slice(before))v.osc.onended?.()}
 s.settings({sfx:false});await flush();let before=starts.length;s.play('clear');assert.equal(starts.length,before,'effects can be muted independently');assert.equal(s.status().music,true);
 s.setVisible(false);assert.equal(timers.size,0);assert.equal(s.status().voices,0);assert.equal(Context.last.state,'suspended');before=starts.length;s.play('bomb');assert.equal(starts.length,before);
 s.setVisible(true);await flush();assert.equal(timers.size,1);assert.equal(Context.last.state,'running');
 s.setActive(false);assert.equal(timers.size,0);assert.equal(s.status().voices,0,'map navigation stops audio');
 s.setActive(true);await flush();s.settings({music:false,sfx:true});await flush();assert.equal(timers.size,0,'music can be muted independently');assert.equal(s.status().sfx,true);s.dispose();assert.equal(Context.last.state,'closed');
 const absent=A.create({host:{}});absent.settings({sfx:true,music:true});absent.setActive(true);absent.unlock();absent.play('clear');absent.dispose();
 console.log('PASS: opt-in audio, original music scheduling, stable beat, 12 effect cues, independent mute, visibility/map suspension and cleanup, unavailable API fallback');
})().catch(e=>{console.error(e);process.exit(1)});
