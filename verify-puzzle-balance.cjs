// Frozen rule-3 proof dataset; box rules are covered by verify-puzzle-boxes.cjs.
'use strict';const C=require('./dist/puzzle-v3-core.js'),fs=require('node:fs'),assert=require('node:assert/strict');
function value(s){return C.level(s.level).goals.reduce((v,g)=>v+10000*Math.min(1,(g.type==='collect'?s.collected[g.c]:g.type==='dust'?s.dusted:g.type==='locks'?s.unlocked:s.score)/g.target),0)+s.board.filter(t=>t.s).length*80+Math.min(s.score,15000)*.02}
function solve(level,seed){let s=C.newGame(level,seed),moves=[];while(s.left&&!C.complete(s)){let best=null;const opts=C.candidates(s.board,s.locks);s.board.forEach((t,i)=>{if(t.s&&!s.locks[i])opts.push([i,i])});for(const pair of opts){const r=C.turn(s,...pair);if(r.valid&&(!best||value(r.state)>value(best.state)))best={state:r.state,pair}}if(!best)break;s=best.state;moves.push(best.pair)}return{won:C.complete(s),seed,moves,score:s.score,stars:C.stars(s)}}
if(require.main===module){const path='game/puzzle-expansion-600-balance.json',reuse=process.argv.includes('--resume')&&fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):[];const results=[];let attempted=0,wins=0;
for(let n=121;n<=600;n++){let proof=reuse.find(r=>r.level===n&&r.rules===3)?.proof||null,won=0;
 if(proof){let s=C.newGame(n,proof.seed);for(const pair of proof.moves){const out=C.turn(s,...pair);if(!out.valid){s=null;break}s=out.state;}if(!s||!C.complete(s)||s.score!==proof.score)proof=null;}
 if(!proof)for(let k=1;k<=24;k++){const r=solve(n,k*997+n);attempted++;if(r.won){won++;wins++;proof=r;break}}
 results.push({level:n,rules:3,won,proof});if(n%60===0)console.log('Balanced through',n,'new winning proofs',wins);}
fs.writeFileSync(path,JSON.stringify(results,null,2)+'\n');assert.ok(results.every(r=>r.proof),'every advanced level has a verified winning replay');for(const r of results){let s=C.newGame(r.level,r.proof.seed);for(const pair of r.proof.moves)s=C.turn(s,...pair).state;assert.ok(C.complete(s));}console.log('PASS: winning proofs for all 480 advanced stages; '+wins+' wins / '+attempted+' additional greedy attempts (not a human win-rate forecast)');}

module.exports={solve};
