const assert=require('node:assert/strict'),fs=require('node:fs'),C=require('./dist/apple-stage-core.js');
let proofs=0,moves=0,repairs=0;
for(let seed=0;seed<200;seed++)for(let stage=1;stage<=C.STAGES;stage++){
 const g=C.stageBoard(seed,stage);assert.deepEqual(g,C.stageBoard(seed,stage));assert.equal(g.board.filter(Boolean).length,C.rows(stage)*8);assert.equal(g.board.reduce((a,b)=>a+b,0)%10,0);assert.ok(g.board.every(n=>Number.isInteger(n)&&n>=0&&n<=9));let b=g.board;
 for(const pair of g.solution){const r=C.clear(b,...pair);assert.ok(r,'seed '+seed+' stage '+stage);b=r.board}assert.ok(!b.some(Boolean));proofs++;
}
for(let seed=0;seed<60;seed++){
 let state=C.newGame(seed),at=0,log=[];while(!state.done){const pair=C.find(state.board);assert.ok(pair,'rescue ensures play continues');at=Math.max(at+100,state.stageAt);const r=C.turn(state,...pair,at);assert.ok(r);log.push([...pair,at]);state=r.state;moves++;if(r.repaired)repairs++}
 assert.equal(state.completed,20);assert.ok(at<C.MAXTIME);assert.ok(log.length<=C.MAXMOVES);const replay=C.replay(seed,log,at);assert.equal(replay.score,state.score);assert.equal(replay.completed,20);assert.equal(replay.repairs,state.repairs);assert.equal(replay.deadline,state.deadline);assert.ok(!replay.board.some(Boolean));assert.equal(C.turn(state,0,1,at+100),null);
}
// Arbitrary sparse masks, including odd counts and columns unlike the last linear index.
for(let n=2;n<=80;n++){let mask=Array(80).fill(0);const indexes=Array.from({length:80},(_,i)=>(i*37)%80);for(let i=0;i<n;i++)mask[indexes[i]]=1;const g=C.generate(n,15,mask);let b=g.board;assert.deepEqual(b.map(Boolean),mask.map(Boolean));for(const pair of g.solution){const r=C.clear(b,...pair);assert.ok(r);b=r.board}assert.ok(!b.some(Boolean))}
let s=C.newGame(5),pair=C.find(s.board);assert.equal(C.turn(s,...pair,s.deadline),null);assert.throws(()=>C.replay(5,[[...pair,90000]],90000));assert.throws(()=>C.replay(5,[[0,0,100]],100));assert.throws(()=>C.replay(5,[],90001));assert.throws(()=>C.replay(5,[],C.MAXTIME+1));
// A cleared board advances automatically; the next stage cannot be played during its transition.
let a=C.newGame(42),t=0;for(const p of C.stageBoard(42,1).solution){t+=100;a=C.turn(a,...p,t).state}assert.equal(a.stage,2);assert.equal(a.completed,1);assert.equal(a.rows,5);assert.equal(a.deadline,a.stageAt+C.budget(2));assert.equal(C.turn(a,...C.find(a.board),a.stageAt-1),null);assert.ok(C.turn(a,...C.find(a.board),a.stageAt));assert.ok(C.budget(20)<C.budget(1));assert.ok(C.rows(20)>C.rows(1));assert.ok(C.better({completed:2,score:50,elapsed:30000},{completed:1,score:79,elapsed:20000}));
for(const pre of ['','en/']){const h=fs.readFileSync('dist/'+pre+'apple/index.html','utf8');for(const id of ['stageToast','stageLabel','stageProgress','rankRules','rankClassic','legacyBest'])assert.ok(h.includes('id="'+id+'"'));assert.ok(h.includes('/apple-stage-core.js'));assert.ok(h.includes('/apple-stage.js'))}
console.log('PASS: '+proofs+' complete-solution proofs; '+moves+' alternative moves / '+repairs+' deadlock repairs; 60 full 20-stage runs; sparse masks, timings, ranking order and localized UI');
