'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
const ctx={crypto:{subtle:webcrypto.subtle,randomUUID:()=>webcrypto.randomUUID(),getRandomValues:a=>{a.fill(123);return a}},TextEncoder,Response,Request,console};
let handler,session,finish,finishPath;
const sha=async s=>Buffer.from(await webcrypto.subtle.digest('SHA-256',new TextEncoder().encode(s))).toString('hex');
ctx.Deno={env:{get:()=> 'test-only'},serve:fn=>handler=fn};
ctx.fetch=async(url,opts)=>{let out=[];const path=url.split('/rest/v1/')[1];
 if(path==='dk_puzzle_sessions'&&opts.method==='POST'){const b=JSON.parse(opts.body);session={...b,id:'10000000-0000-4000-8000-000000000001',used:false,created_at:new Date(Date.now()-60000).toISOString()};out=[session];}
 else if(path.startsWith('dk_puzzle_sessions?id='))out=[session];
 else if(path==='rpc/dk_puzzle_finish'||path==='rpc/dk_puzzle_assisted_finish'){finish=JSON.parse(opts.body);finishPath=path;out=true;}
 else if(path==='rpc/dk_puzzle_board')out={total:0,top:[],nearby:[],me:null};
 return new Response(JSON.stringify(out),{status:200});};
vm.createContext(ctx);
for(const file of ['puzzle-legacy-core.js',...Array.from({length:5},(_,i)=>`puzzle-v${i+2}-core.js`),'puzzle-core.js'])vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),ctx);
vm.runInContext(fs.readFileSync('game/puzzle-leaderboard-edge.ts','utf8').replace(/^import .*;\n/gm,''),ctx);
async function call(body){const r=await handler(new Request('https://test-only',{method:'POST',headers:{Origin:'https://dailykit.site','Content-Type':'application/json'},body:JSON.stringify({device:'a'.repeat(64),...body})}));return {status:r.status,data:await r.json()};}
(async()=>{
 assert.equal((await call({action:'start',name:'QA',level:1,rules:8})).status,400);
 for(const [rules,assisted] of [[6,false],[7,false],[7,true]]){
  const start=await call({action:'start',name:'QA',level:1,rules});assert.equal(start.status,200);assert.ok(start.data.token.startsWith('r'+rules+'.'));assert.equal(await sha(start.data.token),session.token_hash);
  const C=rules===7?ctx.PuzzleCore:ctx.PuzzleV6Core;let state=C.newGame(1,start.data.seed);const moves=[];if(assisted){state=C.boost(state,'shuffle',0).state;moves.push(['boost','shuffle',0]);}
  while(!C.complete(state)&&state.left){const options=C.candidates(state.board,state.locks,state.dust);let best=null;for(const pair of options){const r=C.turn(state,...pair);const value=r.state.collected[0]*10000+r.state.score;if(!best||value>best.value)best={pair,r,value};}moves.push(best.pair);state=best.r.state;}
  assert.ok(C.complete(state));finish=null;const result=await call({action:'finish',id:start.data.id,token:start.data.token,moves});assert.equal(result.status,200);if(assisted){assert.equal(finishPath,'rpc/dk_puzzle_assisted_finish');assert.equal(result.data.assisted,true);assert.equal(finish.points,undefined);}else{assert.equal(finishPath,'rpc/dk_puzzle_finish');assert.equal(finish.points,state.score);assert.equal(result.data.stars,C.stars(state));}
 }
 console.log('PASS Edge start/verified finish for rules 6 and 7, correct token binding and scores, unknown rules rejected; assisted replays use heart-only finish');
})().catch(e=>{console.error(e);process.exit(1)});
