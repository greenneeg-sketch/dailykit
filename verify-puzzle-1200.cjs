// 601~1200단계 확장 검증: 1~600 불변은 스냅샷 비교로 별도 확인.
// 현재 규칙(PuzzleCore)으로 목표 인지형 탐욕 풀이를 돌려 단계마다 이길 수 있는 리플레이를 하나 이상 찾는다.
'use strict';const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [key,file] of [['PuzzleLegacyCore','puzzle-legacy-core'],...Array.from({length:5},(_,i)=>['PuzzleV'+(i+2)+'Core','puzzle-v'+(i+2)+'-core'])])global[key]=require('./dist/'+file);
const C=require('./dist/puzzle-core.js');
function value(s){return C.level(s.level).goals.reduce((v,g)=>v+10000*Math.min(1,(g.type==='collect'?s.collected[g.c]:g.type==='dust'?s.dusted:g.type==='locks'?s.unlocked:s.score)/g.target),0)+s.board.filter(t=>t&&t.s).length*80+Math.min(s.score,15000)*.02}
function solve(level,seed){let s=C.newGame(level,seed),moves=[];while(s.left&&!C.complete(s)){let best=null;const opts=C.candidates(s.board,s.locks,s.dust,s.boxes);s.board.forEach((t,i)=>{if(t&&t.s&&!s.locks[i])opts.push([i,i])});for(const pair of opts){const r=C.turn(s,...pair);if(r.valid&&(!best||value(r.state)>value(best.state)))best={state:r.state,pair}}if(!best)break;s=best.state;moves.push(best.pair)}return{won:C.complete(s),seed,moves,score:s.score,stars:C.stars(s)}}
const from=Number(process.argv[2]||601),to=Number(process.argv[3]||1200),results=[];let attempted=0,wins=0;
assert.equal(C.LEVEL_COUNT,1200);
for(let n=from;n<=to;n++){let proof=null,tries=0;for(let k=1;k<=160&&!proof;k++){const r=solve(n,k*997+n);attempted++;tries++;if(r.won){wins++;proof=r}}results.push({level:n,tries,proof});if(n%50===0)console.log('through',n,'unsolved so far',results.filter(r=>!r.proof).map(r=>r.level).join(',')||'none');}
for(const r of results)if(r.proof){let s=C.newGame(r.level,r.proof.seed);for(const pair of r.proof.moves)s=C.turn(s,...pair).state;assert.ok(C.complete(s),'replay '+r.level)}
const unsolved=results.filter(r=>!r.proof).map(r=>r.level),firstTry=results.filter(r=>r.tries===1&&r.proof).length;
fs.writeFileSync('game/puzzle-expansion-1200-balance.json',JSON.stringify(results.map(r=>({level:r.level,tries:r.tries,proof:r.proof&&{seed:r.proof.seed,moves:r.proof.moves,score:r.proof.score,stars:r.proof.stars}})))+'\n');
console.log(JSON.stringify({from,to,attempted,wins,firstTry,unsolved}));
assert.deepEqual(unsolved,[],'every new stage needs a verified winning replay');console.log('PASS');
