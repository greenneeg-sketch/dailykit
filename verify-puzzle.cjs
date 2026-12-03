'use strict';const assert=require('node:assert/strict'),C=require('./dist/puzzle-core.js'),fs=require('node:fs');
let accepted=0,wins=0,maxChain=0;
for(let n=1;n<=C.LEVEL_COUNT;n++)for(let seed=1;seed<=Math.max(1,Math.min(12,Number(process.env.PUZZLE_RANDOM_SEEDS)||12));seed++){
 let s=C.newGame(n,seed*319+n);assert.ok(C.valid(s));assert.equal(C.segments(s.board).length,0);assert.ok(C.candidates(s.board,s.locks).length);const original=JSON.stringify(s);
 assert.equal(C.turn(s,0,63).valid,false);assert.equal(JSON.stringify(s),original);const random=C.rng(seed*31);
 while(s.left>0&&!C.complete(s)){
  const options=C.candidates(s.board,s.locks);assert.ok(options.length);const pair=options[Math.floor(random()*options.length)],before=s;const o=C.turn(s,...pair);assert.equal(o.valid,true);assert.equal(before.left-1,o.state.left);assert.equal(C.segments(o.state.board).length,0);assert.ok(C.valid(o.state));assert.ok(o.state.score>=before.score);assert.ok(o.frames.length>0);assert.ok(o.state.collected.every((x,i)=>x>=before.collected[i]));assert.ok(o.state.dusted>=before.dusted);assert.ok(o.state.unlocked>=before.unlocked);for(const f of o.frames){assert.ok(f.clear.length>0);assert.ok(f.clear.every(i=>i>=0&&i<64));assert.equal(f.after.length,64);const cells=C.layout(n).cells;assert.equal(f.falls.length,cells);assert.equal(new Set(f.falls.map(v=>v.to)).size,cells);for(const v of f.falls){assert.equal((v.from%8+8)%8,v.to%8);assert.ok(v.from<=v.to);if(!v.new){const created=f.created.find(x=>x.i===v.from);assert.deepEqual(f.after[v.to],created?created.tile:f.before[v.from])}}}accepted++;maxChain=Math.max(maxChain,o.chain);s=o.state;
 }
 if(C.complete(s)){wins++;const first=C.award(null,s);assert.ok(first.delta>=1&&first.delta<=3);assert.equal(C.award(first.progress,s).delta,0);assert.ok(C.unlock(first.progress)>=1)}
}
// Construct guaranteed 4 and 5 matches away from accidental matches.
function base(){const s=C.newGame(1,719);s.board=Array.from({length:64},(_,i)=>({c:(Math.floor(i/8)*2+i%8)%6,s:null}));s.locks.fill(0);return s}
for(const [length,special] of [[4,'col'],[5,'rainbow']]){const s=base();for(let x=1;x<=length;x++)s.board[3*8+x]={c:0,s:null};s.board[3*8]={c:4,s:null};s.board[3*8+length+1]={c:3,s:null};s.board[3*8+2]={c:1,s:null};s.board[2*8+2]={c:0,s:null};const r=C.turn(s,2*8+2,3*8+2);assert.ok(r.valid);assert.ok(r.frames[0].spawn.length>0);assert.ok(r.frames[0].spawn.some(i=>r.frames[0].after.some(t=>t.s===special))||r.state.board.some(t=>t.s===special))}
{const s=base();for(const i of [25,27,28,18,34])s.board[i]={c:0,s:null};s.board[26]={c:1,s:null};const r=C.turn(s,25,26);assert.ok(r.valid);assert.ok(r.frames[0].after.some(t=>t.s==='bomb'),'L/T creates an area bomb')}
for(const specials of [['row','col'],['bomb','bomb'],['row','bomb'],['rainbow',null],['rainbow','row'],['rainbow','rainbow']]){const s=base();s.board[27]={c:specials[0]==='rainbow'?-1:1,s:specials[0]};s.board[28]={c:specials[1]==='rainbow'?-1:2,s:specials[1]};const r=C.turn(s,27,28);assert.ok(r.valid);assert.ok(r.frames[0].clear.length>=4);if(specials.every(x=>x==='rainbow'))assert.equal(r.frames[0].clear.length,64)}
let s=base();s.locks[0]=1;assert.equal(C.turn(s,0,1).valid,false);assert.equal(C.progress({version:1,active:{bad:true}}).active,null);assert.equal(C.valid({...s,board:[]}),false);
for(const prefix of ['','en/']){const p='dist/'+prefix+'puzzle/';const html=fs.readFileSync(p+'index.html','utf8');assert.ok(html.includes('/puzzle-core.js'));assert.ok(html.includes('id="board"'));const m=JSON.parse(fs.readFileSync(p+'manifest.webmanifest'));assert.equal(m.start_url,'/'+prefix+'puzzle/');assert.ok(fs.readFileSync('dist/'+prefix+'index.html','utf8').includes('/puzzle/'))}
console.log('PASS:',accepted,'resolved turns over all 600 levels;',wins,'random-play wins; max',maxChain,'cascades; stable/playable boards, gravity, invalid moves, specials, shared-star dedup, saves and bilingual routes');

{const s=base();for(const i of [26,28,35,36])s.board[i]={c:0,s:null};s.board[27]={c:1,s:null};const r=C.turn(s,26,27);assert.ok(r.valid);assert.ok(r.frames[0].created.some(v=>v.tile.s==='fly'),'2x2 match creates a helper plane')}
{const s=base();for(let row=2;row<=5;row++)s.board[row*8+3]={c:0,s:null};s.board[11]={c:4,s:null};s.board[51]={c:3,s:null};s.board[27]={c:1,s:null};s.board[26]={c:0,s:null};const r=C.turn(s,26,27);assert.ok(r.valid);assert.ok(r.frames[0].created.some(v=>v.tile.s==='row'),'vertical four creates a horizontal rocket')}
for(const type of ['row','col','bomb','fly']){const s=base();s.board[27]={c:-1,s:'rainbow'};s.board[28]={c:2,s:type};const r=C.turn(s,27,28);assert.equal(r.frames[0].converted.length,8);assert.equal(new Set(r.frames[0].converted).size,8);for(const i of r.frames[0].converted)assert.equal(r.frames[0].before[i].s,type)}
{const s=base();s.board[27]={c:-1,s:'rainbow'};const r=C.turn(s,27,28),effect=r.frames[0].effects.find(e=>e.type==='prism');const color=r.frames[0].before[27].c;assert.ok(effect.targets.length>0);assert.ok(effect.targets.every(i=>r.frames[0].before[i].c===color),'prism clears the swapped color');assert.deepEqual(effect.targets,r.frames[0].before.map((t,i)=>t.c===color?i:-1).filter(i=>i>=0))}
{const s=base();s.level=3;s.dust.fill(0);s.dust[40]=1;s.board[27]={c:1,s:'fly'};const r=C.turn(s,27,28),flights=r.frames[0].effects.filter(e=>e.type==='fly');assert.equal(flights.length,1);assert.deepEqual(flights[0].targets,[40]);assert.equal(r.frames[0].clear.length,2,'one plane removes itself plus one useful target')}
{const s=base();s.level=4;s.locks[51]=1;s.board[27]={c:1,s:'fly'};const r=C.turn(s,27,28);assert.ok(r.frames[0].effects.some(e=>e.type==='fly'&&e.targets[0]===51))}
{const s=base();s.board[27]={c:1,s:'fly'};s.board[28]={c:2,s:'bomb'};const r=C.turn(s,27,28);assert.ok(r.frames[0].effects.some(e=>e.type==='fly'));assert.ok(r.frames[0].effects.some(e=>e.type==='bomb'))}
console.log('PASS: square plane, directional rockets, objective-aware flight, swapped-color prism, 8-copy item conversion and flying-bomb combo');

{const state=C.newGame(1,801),raw=C.progress(null);state.board[0].c=state.board[1].c=state.board[8].c=state.board[9].c=2;raw.active=state;const next=C.progress(raw);assert.ok(next.active);assert.equal(next.active.left,state.left);assert.equal(next.active.score,state.score);assert.equal(C.segments(next.active.board).length,0);assert.ok(C.candidates(next.active.board,next.active.locks).length)}
console.log('PASS: older saved boards repair new square matches while retaining moves and progress');

for(const special of ['row','col','bomb','rainbow','fly']){
 const s=base();s.board[27]={c:special==='rainbow'?-1:2,s:special};const r=C.turn(s,27,27);
 assert.ok(r.valid,special+' single tap');assert.equal(r.state.left,s.left-1);assert.equal(r.state.turn,s.turn+1);
 assert.ok(r.frames[0].effects.some(e=>e.type===(special==='rainbow'?'prism':special)));
 if(special==='row')for(let i=24;i<32;i++)assert.ok(r.frames[0].clear.includes(i));
 if(special==='col')for(let i=3;i<64;i+=8)assert.ok(r.frames[0].clear.includes(i));
 s.locks[27]=1;assert.equal(C.turn(s,27,27).valid,false,'locked special cannot activate');
}
assert.equal(C.turn(base(),27,27).valid,false,'ordinary tiles cannot self-activate');
console.log('PASS: all five items activate on single tap, consume one move, respect locks and emit effects');
