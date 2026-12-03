const assert=require('node:assert/strict'),fs=require('node:fs'),C=require('./dist/game-core.js');
const a=C.rounds('2026-10-16:v1');assert.deepEqual(a,C.rounds('2026-10-16:v1'));assert.notDeepEqual(a,C.rounds('2026-10-17:v1'));assert.equal(a.length,10);for(const k of ['time','cut','color','coins','memory'])assert.equal(a.filter(r=>r.type===k).length,2);
assert.equal(C.score('time',0),1000);assert.equal(C.score('time',900),0);assert.equal(C.score('time',-450),500);assert.equal(C.score('cut',0),1000);assert.equal(C.score('cut',.4),0);assert.equal(C.score('color',NaN),0);assert.equal(C.reward(599,10),0);assert.equal(C.reward(1000,30),200);
for(const r of a)for(const v of [-999,0,.01,1,10000])assert.ok(C.score(r.type,v)>=0&&C.score(r.type,v)<=1000);
const run={score:30,at:3},rank=C.rank([{score:40,at:1},{score:10,at:2}],run);assert.equal(rank.rank,2);
for(const prefix of ['','en/']){const p=fs.readFileSync('dist/'+prefix+'play/index.html','utf8');assert.match(p,/id="arena"/);assert.match(p,/id="ranking"/);assert.ok(p.includes('/game.js'));}
console.log('PASS: daily determinism, 10 balanced rounds, score bounds, combo cap, ranking order, bilingual routes');
for(let i=0;i<100;i++){const m=C.mission('random-a',i);assert.deepEqual(m,C.mission('random-a',i));assert.ok(m.level>=0&&m.level<=8);assert.ok(C.timeGain(m.type,1000,m.level)>0);assert.equal(C.timeGain(m.type,499,m.level),0);}
assert.notDeepEqual(C.mission('random-a',1),C.mission('random-b',1));assert.equal(C.timeGain('time',1000,0),2400);assert.equal(C.timeGain('cut',1000,0),900);assert.ok(C.timeGain('coins',1000,8)<C.timeGain('coins',1000,0));
for(const prefix of ['','en/']){const s=fs.readFileSync('dist/'+prefix+'index.html','utf8');assert.ok(s.indexOf('arcade-entry')<s.indexOf('id="filters"'));const page=fs.readFileSync('dist/'+prefix+'play/index.html','utf8');for(const id of ['playerName','timeBank','toolboxButton'])assert.ok(page.includes('id="'+id+'"'));}
console.log('PASS: random missions, progressive levels, quality-dependent time gain, early homepage banner and player controls');

for(let level=0;level<=8;level++)for(let seed=0;seed<1000;seed++){const p=C.coinPuzzle(seed,level);assert.equal(p.target,p.solution.reduce((sum,i)=>sum+p.values[i],0));assert.equal(new Set(p.solution).size,p.solution.length);assert.ok(p.solution.every(i=>i>=0&&i<p.values.length));assert.ok(p.target>0);}
assert.equal(C.timeGain('time',749,0),0);assert.equal(C.penalty(0),1500);assert.equal(C.penalty(700),700);assert.equal(C.penalty(750),0);let bank=30000,n=0;while(bank>0&&n<100){bank-=100+C.penalty(0);n++}assert.ok(n<20);
console.log('PASS: 9,000 solvable coin puzzles, stricter gain thresholds and finite rapid-failure budget');
