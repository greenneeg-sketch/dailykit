(function(root){
'use strict';const N=8,COUNT=N*N,COLORS=6,LEVEL_COUNT=600,SPECIALS=['row','col','bomb','rainbow','fly'];
function rng(seed){let x=Number(seed)>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
function adjacent(a,b){return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<64&&b<64&&(Math.abs(a-b)===8||Math.floor(a/8)===Math.floor(b/8)&&Math.abs(a-b)===1)}
function segments(board){const out=[];for(const vertical of [false,true])for(let line=0;line<N;line++){let run=[],color=-2;const flush=()=>{if(run.length>=3)out.push({cells:run,vertical,c:color});run=[]};for(let k=0;k<N;k++){const i=vertical?k*N+line:line*N+k,c=board[i]?.c??-1;if(c<0||c!==color){flush();color=c}if(c>=0)run.push(i)}flush()}for(let r=0;r<7;r++)for(let c=0;c<7;c++){const i=r*8+c,ids=[i,i+1,i+8,i+9],color=board[i]?.c;if(color>=0&&ids.every(j=>board[j]?.c===color))out.push({cells:ids,square:true,vertical:false,c:color})}return out}
function groups(board){const result=[];for(const seg of segments(board)){let group={cells:new Set(seg.cells),segments:[seg]};for(let j=result.length-1;j>=0;j--)if([...group.cells].some(i=>result[j].cells.has(i))){for(const i of result[j].cells)group.cells.add(i);group.segments.push(...result[j].segments);result.splice(j,1)}result.push(group)}return result}
function candidates(board,locks=Array(64).fill(0)){const out=[];for(let a=0;a<64;a++)for(const b of [a+1,a+8]){if(!adjacent(a,b)||locks[a]||locks[b])continue;if(board[a].s||board[b].s){out.push([a,b]);continue}const copy=board.slice();[copy[a],copy[b]]=[copy[b],copy[a]];if(segments(copy).length)out.push([a,b])}return out}
function freshBoard(random){const b=[];for(let i=0;i<COUNT;i++){let c;do{c=Math.floor(random()*COLORS)}while(i%8>=2&&b[i-1].c===c&&b[i-2].c===c||i>=16&&b[i-8].c===c&&b[i-16].c===c||i>=8&&i%8>0&&b[i-1].c===c&&b[i-8].c===c&&b[i-9].c===c);b.push({c,s:null})}return b}
function shuffled(board,locks,random){for(let attempt=0;attempt<100;attempt++){const b=board.map(t=>({...t}));for(let i=63;i>0;i--){const j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}if(!segments(b).length&&candidates(b,locks).length)return b}for(let i=0;i<1000;i++){const b=freshBoard(random);if(candidates(b,locks).length)return b}throw Error('No playable board')}
function advancedLevel(n){
 const band=Math.floor((n-31)/18),chapter=Math.floor((n-31)/6),kind=(n-31)%6,c=(chapter+kind+5)%6,other=(c+2+chapter%3)%6;
 const collect=(color,target)=>({type:'collect',c:color,target}),dust=target=>({type:'dust',target}),locks=target=>({type:'locks',target});
 const goals=[
  [collect(c,18+band*3),collect(other,18+band*3)],
  [collect(c,24+band*3),locks(12+band*2)],
  [dust(28+band*4),collect(c,16+band*2)],
  [locks(18+band*3),dust(16+band*3)],
  [collect(c,20+band*3),collect(other,18+band*3),dust(20+band*3)],
  [{type:'score',target:8800+band*1200},dust(28+band*4),locks(8+band*2)]
 ][kind];
 return{number:n,moves:28-Math.floor(band/2),goals};
}
function expertLevel(n){
 // Twelve mission patterns per circuit; gentle interludes precede combination finales.
 // Difficulty stays bounded, rather than growing obstacle counts beyond the 64-cell board.
 const band=Math.floor((n-121)/48),chapter=Math.floor((n-121)/6),kind=(n-121)%12;
 const c=(chapter+kind+1)%6,other=(c+2+chapter%3)%6,third=(c+1)%6;
 const collect=(color,target)=>({type:'collect',c:color,target}),dust=target=>({type:'dust',target}),locks=target=>({type:'locks',target}),score=target=>({type:'score',target});
 const goals=[
  [collect(c,28+band),collect(other,24+band)],
  [locks(20+band),collect(c,26+band)],
  [dust(36+band),collect(c,22+band)],
  [locks(22+band),dust(28+band)],
  [collect(c,22+band),collect(other,20+band),dust(30+band)],
  [score(11000+band*400),dust(36+band),locks(14+band)],
  [collect(c,20+band),collect(other,18+band)],
  [collect(c,20+band),collect(other,18+band),collect(third,16+band)],
  [dust(40+band),score(10000+band*400)],
  [locks(24+band),collect(other,22+band)],
  [dust(34+band),locks(18+band),collect(c,20+band)],
  [score(12000+band*400),dust(38+band),locks(20+band)]
 ][kind];
 return{number:n,moves:kind===6?28:kind===5||kind===11?27:28-Math.floor(band/4),goals};
}
function level(number){const n=Math.max(1,Math.min(LEVEL_COUNT,Math.floor(number))),tier=Math.floor((n-1)/6),type=(n-1)%6,c=(tier+type)%6;if(n>120)return expertLevel(n);if(n>30)return advancedLevel(n);const base={number:n,moves:24+Math.min(4,tier),goals:[]};if(type===0)base.goals=[{type:'collect',c,target:12+tier*5}];if(type===1)base.goals=[{type:'collect',c,target:16+tier*5}];if(type===2)base.goals=[{type:'dust',target:12+tier*5}];if(type===3)base.goals=[{type:'locks',target:8+tier*3}];if(type===4)base.goals=[{type:'collect',c,target:18+tier*4},{type:'dust',target:12+tier*4}];if(type===5)base.goals=[{type:'score',target:4800+tier*1000}];return base}
function newGame(number,seed){const spec=level(number),random=rng(seed),order=Array.from({length:64},(_,i)=>i);for(let i=63;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}const dust=Array(64).fill(0),locks=Array(64).fill(0);const d=spec.goals.find(g=>g.type==='dust')?.target||0,l=spec.goals.find(g=>g.type==='locks')?.target||0;order.slice(0,d).forEach(i=>dust[i]=1);order.slice(0,l).forEach(i=>locks[i]=1);let board=freshBoard(random);if(!candidates(board,locks).length)board=shuffled(board,locks,random);return{version:1,level:spec.number,seed:Number(seed)>>>0,turn:0,board,dust,locks,left:spec.moves,score:0,collected:Array(6).fill(0),dusted:0,unlocked:0}}
function complete(state){return level(state.level).goals.every(g=>(g.type==='score'?state.score:g.type==='dust'?state.dusted:g.type==='locks'?state.unlocked:state.collected[g.c])>=g.target)}
function stars(state){return !complete(state)?0:1+(state.left>=Math.ceil(level(state.level).moves*.15)?1:0)+(state.left>=Math.ceil(level(state.level).moves*.35)?1:0)}
function burst(i,type,radius=2){const r=Math.floor(i/8),c=i%8,out=[];for(let j=0;j<64;j++){const y=Math.floor(j/8),x=j%8;if(type==='row'&&y===r||type==='col'&&x===c||type==='bomb'&&Math.abs(y-r)<=radius&&Math.abs(x-c)<=radius)out.push(j)}return out}
function sample(random,count,exclude=new Set()){const ids=Array.from({length:64},(_,i)=>i).filter(i=>!exclude.has(i));for(let k=ids.length-1;k>0;k--){const j=Math.floor(random()*(k+1));[ids[k],ids[j]]=[ids[j],ids[k]]}return ids.slice(0,count)}
function colorTargets(state,color=null){
 if(!Number.isInteger(color)||color<0||color>=6){const counts=Array(6).fill(0);for(const tile of state.board)if(tile.c>=0)counts[tile.c]++;color=counts.indexOf(Math.max(...counts));}
 return state.board.map((tile,i)=>tile.c===color?i:-1).filter(i=>i>=0);
}
function bestTarget(state,excluded=new Set()){
 const goals=level(state.level).goals;let best=-1,value=-Infinity;
 for(let i=0;i<64;i++){if(excluded.has(i))continue;let v=0;
  if(state.locks[i])v+=goals.some(g=>g.type==='locks'&&state.unlocked<g.target)?150:40;
  if(state.dust[i])v+=goals.some(g=>g.type==='dust'&&state.dusted<g.target)?100:25;
  for(const g of goals)if(g.type==='collect'&&state.collected[g.c]<g.target&&state.board[i].c===g.c)v+=65;
  for(let j=0;j<64;j++)if(state.locks[j]&&adjacent(i,j))v+=22;
  if(state.board[i].s)v+=12;
  // Stable tie-break: center cells have slightly more combo potential.
  v-=(Math.abs(i%8-3.5)+Math.abs(Math.floor(i/8)-3.5))*.1;
  if(v>value){value=v;best=i}
 }
 return best;
}
function resolveTurn(input,a,b,tool){const solo=a===b&&Number.isInteger(a)&&a>=0&&a<64&&!!input?.board?.[a]?.s;if(!valid(input)||complete(input)||input.left<=0||(!tool&&((!solo&&!adjacent(a,b))||input.locks[a]||input.locks[b])))return{valid:false,state:input,frames:[]};const state=JSON.parse(JSON.stringify(input));if(!tool)[state.board[a],state.board[b]]=[state.board[b],state.board[a]];const swapped=state.board.map(t=>({...t}));let matched=groups(state.board),forced=new Set(),sa=state.board[a].s,sb=solo?null:state.board[b].s,pair=sa&&sb,suppressed=new Set(),initialEffects=[],converted=[],combo=null;
 const random=rng(state.seed+Math.imul(state.turn+1,2654435761));
 if(tool){const targets=tool==='tap'?[a]:tool==='scatter'?[a,...sample(random,11,new Set([a]))]:burst(a,tool);targets.forEach(i=>forced.add(i));if(tool!=='tap')initialEffects.push({type:tool==='scatter'?'prism':tool,from:a,targets});state.boosted=true;state.online=null;}else if(sa==='rainbow'||sb==='rainbow'){
  const prism=sa==='rainbow'?a:b,other=prism===a?b:a,partner=solo?null:state.board[other].s;forced.add(prism);suppressed.add(prism);
  if(partner==='rainbow'){for(let i=0;i<64;i++)forced.add(i);suppressed.add(other);combo='rainbow+rainbow';initialEffects.push({type:'prism',from:prism,targets:[...forced]})}
  else if(partner){const targets=sample(random,8,new Set([a,b]));suppressed.add(other);forced.add(other);for(const i of targets){state.board[i]={c:state.board[i].c<0?Math.floor(random()*6):state.board[i].c,s:partner};forced.add(i)}converted=targets;combo='rainbow+'+partner;initialEffects.push({type:'prism',from:prism,targets})}
  else{const targets=colorTargets(state,solo?null:state.board[other].c);targets.forEach(i=>forced.add(i));initialEffects.push({type:'prism',from:prism,targets})}
 }else if(pair){
  forced.add(a);forced.add(b);suppressed=new Set([a,b]);combo=sa+'+'+sb;
  if(sa==='fly'||sb==='fly'){
   const from=sa==='fly'?a:b,partner=from===a?sb:sa,count=partner==='fly'?3:1,used=new Set([a,b]);
   for(let n=0;n<count;n++){const target=bestTarget(state,used);if(target<0)break;used.add(target);forced.add(target);initialEffects.push({type:'fly',from,targets:[target]});if(partner!=='fly')state.board[target]={c:state.board[target].c<0?Math.floor(random()*6):state.board[target].c,s:partner}}
  }else if(sa==='bomb'&&sb==='bomb'){const r=Math.floor(b/8),c=b%8,targets=[];for(let i=0;i<64;i++)if(Math.abs(Math.floor(i/8)-r)<=3&&Math.abs(i%8-c)<=3){forced.add(i);targets.push(i)}initialEffects.push({type:'bomb',from:b,targets,radius:3})}
  else if(sa==='bomb'||sb==='bomb'){const r=Math.floor(b/8),c=b%8,targets=[];for(let i=0;i<64;i++)if(Math.abs(Math.floor(i/8)-r)<=2||Math.abs(i%8-c)<=2){forced.add(i);targets.push(i)}initialEffects.push({type:'row',from:b,targets,wide:2},{type:'col',from:b,targets,wide:2})}
  else{const targets=[...new Set([...burst(b,'row'),...burst(b,'col')])];targets.forEach(i=>forced.add(i));initialEffects.push({type:'row',from:b,targets,wide:2},{type:'col',from:b,targets,wide:2})}
 }else if(sa||sb)forced.add(sa?a:b);
 if(!matched.length&&!forced.size)return{valid:false,state:input,frames:[],swapped};if(!tool)state.left--;state.turn++;const frames=[];let chain=0;
 while(matched.length||forced.size){
  const clear=new Set(forced),spawn=new Map(),effects=chain===0?initialEffects.slice():[];
  for(const group of matched){const lines=group.segments.filter(s=>!s.square),longs=lines.filter(s=>s.cells.length>=5),cross=group.cells.size>=5&&lines.some(s=>s.vertical)&&lines.some(s=>!s.vertical),four=lines.find(s=>s.cells.length>=4),square=group.segments.some(s=>s.square);const type=longs.length?'rainbow':cross?'bomb':four?(four.vertical?'row':'col'):square?'fly':null;const pool=chain===0?[b,a,...group.cells]:[...group.cells],anchor=pool.find(i=>group.cells.has(i)&&!state.board[i].s&&!forced.has(i));if(type&&anchor!==undefined)spawn.set(anchor,{c:type==='rainbow'?-1:state.board[anchor].c,s:type});for(const i of group.cells)if(i!==anchor||!type)clear.add(i)}
  const processed=new Set();for(const i of clear){const t=state.board[i];if(!t?.s||processed.has(i)||spawn.has(i)||chain===0&&suppressed.has(i))continue;processed.add(i);
   if(t.s==='rainbow'){const targets=colorTargets(state);targets.forEach(j=>clear.add(j));effects.push({type:'prism',from:i,targets})}
   else if(t.s==='fly'){const target=bestTarget(state,new Set([...clear,...spawn.keys()]));if(target>=0){clear.add(target);effects.push({type:'fly',from:i,targets:[target]})}}
   else{const targets=burst(i,t.s);targets.forEach(j=>clear.add(j));effects.push({type:t.s,from:i,targets,...(t.s==='bomb'?{radius:2}:{})})}
  }
  for(const i of spawn.keys())if(!forced.has(i))clear.delete(i);
  const before=state.board.map(t=>({...t})),beforeDust=state.dust.slice(),beforeLocks=state.locks.slice();let dustHit=0,lockHit=0;
  for(let i=0;i<64;i++){if(state.dust[i]&&clear.has(i)){state.dust[i]=0;state.dusted++;dustHit++}if(state.locks[i]&&([...clear].some(j=>j===i||adjacent(j,i)))){state.locks[i]=0;state.unlocked++;lockHit++}}
  for(const i of clear){if(state.board[i].c>=0)state.collected[state.board[i].c]++;state.board[i]=null}for(const [i,t] of spawn)state.board[i]=t;
  const gained=clear.size*40*Math.min(chain+1,5)+spawn.size*120;state.score+=gained;const falls=[];
  for(let col=0;col<8;col++){const tiles=[];for(let row=7;row>=0;row--)if(state.board[row*8+col])tiles.push({tile:state.board[row*8+col],from:row*8+col});const missing=8-tiles.length;for(let row=7;row>=0;row--){const to=row*8+col,item=tiles[7-row];state.board[to]=item?.tile||{c:Math.floor(random()*6),s:null};falls.push({from:item?item.from:(row-missing)*8+col,to,new:!item})}}
  frames.push({before,clear:[...clear],spawn:[...spawn.keys()],created:[...spawn].map(([i,tile])=>({i,tile})),falls,effects,converted:chain===0?converted:[],combo:chain===0?combo:null,after:state.board.map(t=>({...t})),beforeDust,beforeLocks,dust:state.dust.slice(),locks:state.locks.slice(),gained,dustHit,lockHit});chain++;
  if(chain>=60){state.board=shuffled(state.board,state.locks,random);break}matched=groups(state.board);forced=new Set()
 }
 let reshuffled=false;if(!complete(state)&&state.left>0&&!candidates(state.board,state.locks).length){state.board=shuffled(state.board,state.locks,random);reshuffled=true}
 return{valid:true,state,frames,chain,swapped,combo,reshuffled,won:complete(state),lost:!complete(state)&&state.left===0}
}
function valid(s){return !!s&&s.version===1&&Number.isInteger(s.level)&&s.level>=1&&s.level<=LEVEL_COUNT&&Number.isInteger(s.seed)&&Number.isInteger(s.turn)&&s.turn>=0&&Number.isInteger(s.left)&&s.left>=0&&s.left<=level(s.level).moves&&Number.isFinite(s.score)&&s.score>=0&&['dust','locks'].every(k=>Array.isArray(s[k])&&s[k].length===64&&s[k].every(n=>n===0||n===1))&&Array.isArray(s.collected)&&s.collected.length===6&&s.collected.every(n=>Number.isFinite(n)&&n>=0)&&Number.isFinite(s.dusted)&&s.dusted>=0&&Number.isFinite(s.unlocked)&&s.unlocked>=0&&Array.isArray(s.board)&&s.board.length===64&&s.board.every(t=>t&&Number.isInteger(t.c)&&t.c>=-1&&t.c<6&&(t.s===null||SPECIALS.includes(t.s))&&(t.c!==-1||t.s==='rainbow'))}
const BOOSTERS=['tap','row','col','scatter','shuffle'];
function turn(input,a,b){
 // A server-issued capability token pins an already-started ranked game to its rules.
 if(input?.online&&typeof input.online.token==='string'&&!input.online.token.startsWith('r2.')&&root.PuzzleLegacyCore)return root.PuzzleLegacyCore.turn(input,a,b);
 return resolveTurn(input,a,b);
}
function boost(input,type,target){
 if(!BOOSTERS.includes(type)||!Number.isInteger(target)||target<0||target>=64||!valid(input)||complete(input)||input.left<=0)return{valid:false,state:input,frames:[]};
 if(type!=='shuffle')return resolveTurn(input,target,target,type);
 const state=JSON.parse(JSON.stringify(input));state.board=shuffled(state.board,state.locks,rng(state.seed+Math.imul(state.turn+1,2654435761)+731));state.turn++;state.boosted=true;state.online=null;
 return{valid:true,state,frames:[],shuffled:true,won:false,lost:false};
}
function bag(raw){const out={};for(const k of BOOSTERS)out[k]=Number.isInteger(raw?.[k])&&raw[k]>=0?Math.min(9999,raw[k]):0;return out}
function loot(state,outcome){
 if(!outcome?.valid||!outcome.frames?.length)return null;
 const r=rng(state.seed+Math.imul(state.turn+1,2246822519)+1931);if(r()>=.16)return null;
 const type=BOOSTERS[Math.floor(r()*BOOSTERS.length)],cells=outcome.frames[0].clear;
 return{type,cell:cells[Math.floor(r()*cells.length)]};
}
function progress(raw){const out={version:1,stages:{},active:null,sound:false,boostBag:bag(raw?.boostBag)};if(raw?.version!==1)return out;for(let n=1;n<=LEVEL_COUNT;n++){const r=raw.stages?.[n];if(r&&Number.isInteger(r.stars)&&r.stars>=1&&r.stars<=3&&Number.isFinite(r.score)&&r.score>=0)out.stages[n]={stars:r.stars,score:Math.floor(r.score)}}out.sound=raw.sound===true;let unlocked=1;while(unlocked<LEVEL_COUNT&&out.stages[unlocked])unlocked++;if(valid(raw.active)&&raw.active.level<=unlocked){out.active=JSON.parse(JSON.stringify(raw.active));if(segments(out.active.board).length)out.active.board=shuffled(out.active.board,out.active.locks,rng(out.active.seed+out.active.turn+517))}return out}
function unlock(p){let n=1;while(n<LEVEL_COUNT&&p.stages[n])n++;return n}
function award(raw,state){const p=progress(raw);if(!valid(state)||!complete(state))return{progress:p,delta:0};const old=p.stages[state.level]||{stars:0,score:0},rating=stars(state),delta=Math.max(0,rating-old.stars);p.stages[state.level]={stars:Math.max(old.stars,rating),score:Math.max(old.score,state.score)};p.active=null;return{progress:p,delta}}
const Core={boost,bag,loot,BOOSTERS,bestTarget,progress,unlock,award,N,LEVEL_COUNT,level,newGame,turn,segments,groups,candidates,adjacent,complete,stars,valid,rng};if(typeof module!=='undefined')module.exports=Core;else root.PuzzleV2Core=Core;
})(typeof globalThis!=='undefined'?globalThis:this);
