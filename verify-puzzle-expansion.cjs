global.PuzzleLegacyCore=require('./dist/puzzle-legacy-core.js');global.PuzzleV2Core=require('./dist/puzzle-v2-core.js');
'use strict';const assert=require('node:assert/strict'),fs=require('node:fs'),C=require('./dist/puzzle-core.js'),legacy=require('./game/legacy-puzzle-core-v2.cjs');
assert.equal(C.LEVEL_COUNT,600);
for(let n=1;n<=120;n++)for(let seed=1;seed<=8;seed++){
 let a=legacy.newGame(n,seed*919),b=legacy.newGame(n,seed*919);assert.deepEqual(C.spec(a),legacy.level(n));a.online={token:'legacy',moves:[]};b.online={token:'legacy',moves:[]};assert.deepEqual(a,b);
 for(let k=0;k<4&&a.left&&!C.complete(a);k++){const pair=C.candidates(a.board,a.locks)[0];const x=C.turn(a,...pair),y=legacy.turn(b,...pair);assert.deepEqual(x,y,'legacy seeded replay '+n);a=x.state;b=y.state;}
}
const saved={version:1,stages:{},sound:true};for(let n=1;n<=120;n++)saved.stages[n]={stars:3,score:n*1000};const p=C.progress(saved);assert.deepEqual(p.stages,saved.stages);assert.equal(C.unlock(p),121);assert.equal(p.sound,true);
for(let n=121;n<=600;n++){
 const spec=C.level(n);assert.equal(spec.number,n);assert.ok(spec.goals.length>=2&&spec.goals.length<=3);assert.ok(spec.moves>=24&&spec.moves<=28);
 for(const g of spec.goals)if(['dust','locks'].includes(g.type))assert.ok(g.target>0&&g.target<=64);
 for(let seed=1;seed<=3;seed++){
  const state=C.newGame(n,seed*797+n);assert.ok(C.valid(state));assert.equal(C.segments(state.board).length,0);assert.ok(C.candidates(state.board,state.locks).length);
  for(const type of ['dust','locks'])assert.equal(state[type].filter(Boolean).length,spec.goals.find(g=>g.type===type)?.target||0);
 }
}
for(let n=121;n<=600;n++)p.stages[n]={stars:3,score:n*1000};assert.equal(C.unlock(C.progress(p)),600);assert.equal(Object.keys(C.progress(p).stages).length,600);
const mid=C.newGame(88,815);mid.turn=1;const progress=C.progress({...p,active:mid});assert.deepEqual(progress.active,mid);
const win=C.newGame(600,815);for(const g of C.level(600).goals){if(g.type==='score')win.score=g.target;else if(g.type==='collect')win.collected[g.c]=g.target;else if(g.type==='dust')win.dusted=g.target;else win.unlocked=g.target;}const awarded=C.award(p,win);assert.ok(C.complete(win));assert.equal(C.award(awarded.progress,win).delta,0);
assert.equal(C.valid({...win,level:601}),false);assert.equal(C.level(999).number,600);
console.log('PASS: stages 1–120 exact seeded replay compatibility; 121 unlock, 480 new valid stages, bounded obstacles, 600-stage saves/resume, final-stage rewards/dedup');
