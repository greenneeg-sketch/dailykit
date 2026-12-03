const assert=require('node:assert/strict');
global.PuzzleLegacyCore=require('./dist/puzzle-legacy-core');global.PuzzleV2Core=require('./dist/puzzle-v2-core');const C=require('./dist/puzzle-core');let games=0,turns=0,wins=0,falls=0,layouts=new Set();
function check(s){assert.ok(C.valid(s));const shape=C.layout(s.level);layouts.add(shape.id);assert.equal(s.layout,shape.id);assert.equal(s.board.filter(C.active).length,shape.cells);assert.equal(C.segments(s.board).length,0);for(let i=0;i<64;i++){assert.equal(C.active(s.board[i]),shape.mask[i]);if(!shape.mask[i]){assert.equal(s.dust[i],0);assert.equal(s.locks[i],0)}}if(!C.complete(s)&&s.left)assert.ok(C.candidates(s.board,s.locks).length);}
for(let n=1;n<=600;n++)for(let k=1;k<=3;k++){
 if(process.env.PUZZLE_SHAPE_LAYOUT&&C.layout(n).id!==process.env.PUZZLE_SHAPE_LAYOUT)continue;games++;
 const seed=(n*1897+k*7919)>>>0,random=C.rng(seed+99);let s=C.newGame(n,seed);check(s);assert.ok(!s.dust.some((v,i)=>v&&s.locks[i]));
 for(const g of C.level(n).goals){if(g.type==='dust')assert.equal(g.target,s.dust.reduce((a,b)=>a+b,0));if(g.type==='locks')assert.equal(g.target,s.locks.reduce((a,b)=>a+b,0));}
 for(let move=0;move<28&&s.left&&!C.complete(s);move++){
  const choices=C.candidates(s.board,s.locks),pair=choices[Math.floor(random()*choices.length)],out=C.turn(s,...pair);assert.ok(out.valid);assert.equal(out.state.left,s.left-1);assert.ok(out.state.score>s.score);assert.equal(JSON.stringify(C.turn(s,...pair)),JSON.stringify(out),'deterministic replay');
  for(const f of out.frames){for(const i of f.clear)assert.ok(C.active(f.before[i]));for(const v of f.falls){assert.ok(C.active(f.after[v.to]));if(!v.new){assert.equal(v.from%8,v.to%8);assert.ok(v.from<=v.to);for(let i=v.from;i<=v.to;i+=8)assert.ok(C.active(f.before[i]),'no old tile crosses a hole');}falls++;}}
  s=out.state;check(s);turns++;
 }
 if(C.complete(s))wins++;
 const hole=C.layout(n).mask.indexOf(false);if(hole>=0){assert.equal(C.turn(C.newGame(n,seed),hole,hole).valid,false);for(const type of C.BOOSTERS)assert.equal(C.boost(C.newGame(n,seed),type,hole).valid,false);}
}
assert.equal(layouts.size,process.env.PUZZLE_SHAPE_LAYOUT?1:10);
// Every inventory effect respects every cutout, including whole-board shuffle and prism scatter.
for(let n=7;n<=60;n+=6)for(const type of C.BOOSTERS){let s=C.newGame(n,17),target=s.board.findIndex(C.active),out=C.boost(s,type,target);assert.ok(out.valid);check(out.state);assert.equal(out.state.left,s.left);assert.equal(out.state.boosted,true);}
// Old ranked and offline boards retain exactly their original engine/mission specs.
for(let n=1;n<=600;n++)for(const legacy of [true,false]){const Old=legacy?global.PuzzleLegacyCore:global.PuzzleV2Core;let s=Old.newGame(n,n*71);if(legacy)s.online={token:'legacy-cap',moves:[]};else s.online={token:'r2.cap',moves:[]};assert.ok(C.valid(s));assert.deepEqual(C.spec(s),Old.level(n));for(let k=0;k<2&&!Old.complete(s);k++){let pair=Old.candidates(s.board,s.locks)[0],a=C.turn(s,...pair),b=Old.turn(s,...pair);assert.deepEqual(a,b);s=a.state;}}
for(const bad of [null,{}, {rules:3,level:NaN},{rules:3,level:601}])assert.equal(C.valid(bad),false);
console.log(JSON.stringify({pass:true,layouts:[...layouts],games,turns,wins,falls,oldReplays:1200}));
