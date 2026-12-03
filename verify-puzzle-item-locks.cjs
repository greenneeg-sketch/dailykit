'use strict';
const assert=require('node:assert/strict');
for(const [key,file] of [['PuzzleLegacyCore','puzzle-legacy-core'],...Array.from({length:5},(_,i)=>['PuzzleV'+(i+2)+'Core','puzzle-v'+(i+2)+'-core'])])global[key]=require('./dist/'+file);
const C=require('./dist/puzzle-core');
function base(){const s=C.newGame(6,123);s.board=Array.from({length:64},(_,i)=>({c:(Math.floor(i/8)*2+i%8)%6,s:null}));s.dust.fill(0);s.locks.fill(0);return s;}
function shell(f,s,i){assert.ok(f.released.includes(i));assert.equal(f.locks[i],0);assert.ok(!f.clear.includes(i));const m=f.falls.find(v=>!v.new&&v.from===i);assert.ok(m);assert.deepEqual(f.after[m.to],s.board[i]);}
for(const [type,hit,miss] of [['row',26,19],['col',19,26],['bomb',9,0]]){
 const s=base();s.board[27]={c:1,s:type};s.locks[hit]=1;s.locks[miss]=1;
 const o=C.turn(s,27,27),f=o.frames[0];assert.ok(o.valid);shell(f,s,hit);assert.equal(f.locks[miss],1);assert.deepEqual(f.after[miss],s.board[miss]);
}
// The toolbox unlocks every matching visible type, including locked ones.
{const s=base();s.board[27]={c:-1,s:'rainbow'};s.board[28]={c:1,s:null};s.board[51]={c:1,s:null};s.board[52]={c:2,s:null};s.locks[51]=s.locks[52]=1;const f=C.turn(s,27,28).frames[0];shell(f,s,51);assert.equal(f.locks[52],1);}
{const s=base();s.board[27]=s.board[28]={c:-1,s:'rainbow'};s.locks[51]=s.locks[52]=1;const f=C.turn(s,27,28).frames[0];shell(f,s,51);shell(f,s,52);}
// Chains and inventory beams use direct hits; shuffling and adjacent clears do not unlock.
{const s=base();s.board[27]={c:1,s:'row'};s.board[26]={c:2,s:'col'};s.locks[50]=1;shell(C.turn(s,27,27).frames[0],s,50);}
for(const type of ['row','col','scatter']){const s=base();s.locks[27]=1;shell(C.boost(s,type,27).frames[0],s,27);}
{const s=base();s.locks[27]=1;assert.equal(C.boost(s,'tap',27).valid,false);assert.equal(C.boost(s,'tap',26).frames[0].locks[27],1);assert.equal(C.boost(s,'shuffle',0).state.locks[27],1);}
// Frozen rules 6 remain byte-for-byte compatible for existing ranked runs.
for(let n=1;n<=600;n++){const s=PuzzleV6Core.newGame(n,n*19),pair=PuzzleV6Core.candidates(s.board,s.locks,s.dust)[0];assert.ok(C.valid(s));assert.deepEqual(C.turn(s,...pair),PuzzleV6Core.turn(s,...pair));}
let turns=0;
for(let n=1;n<=600;n++){let s=C.newGame(n,n*997),random=C.rng(n+9);assert.equal(s.rules,7);for(let k=0;k<28&&s.left&&!C.complete(s);k++){
 const options=C.candidates(s.board,s.locks,s.dust),o=C.turn(s,...options[Math.floor(random()*options.length)]);assert.ok(o.valid);
 for(const f of o.frames){const matched=new Set(C.groups(f.before,f.beforeDust).flatMap(g=>[...g.cells]));for(const i of f.released){assert.ok(matched.has(i)||f.itemHits.includes(i));assert.ok(!f.clear.includes(i));}for(let i=0;i<64;i++)if(f.beforeLocks[i]&&f.locks[i])assert.deepEqual(f.after[i],f.before[i]);}
 s=o.state;assert.ok(C.valid(s));assert.equal(C.segments(s.board,s.dust).length,0);if(s.left&&!C.complete(s))assert.ok(C.candidates(s.board,s.locks,s.dust).length);turns++;
}}
console.log(JSON.stringify({pass:true,stages:600,turns,legacyReplays:600}));
