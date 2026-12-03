(function(root){
'use strict';const N=8,COUNT=N*N,COLORS=6,LEVEL_COUNT=600,SPECIALS=['row','col','bomb','rainbow','fly'];
function rng(seed){let x=Number(seed)>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
function active(tile){return !!tile&&tile.c!==-2}
function adjacent(a,b){return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<64&&b<64&&(Math.abs(a-b)===8||Math.floor(a/8)===Math.floor(b/8)&&Math.abs(a-b)===1)}
function segments(board,boxes=null){if(boxes)board=board.map((t,i)=>boxes[i]?{c:-2,s:null}:t);const out=[];for(const vertical of [false,true])for(let line=0;line<N;line++){let run=[],color=-2;const flush=()=>{if(run.length>=3)out.push({cells:run,vertical,c:color});run=[]};for(let k=0;k<N;k++){const i=vertical?k*N+line:line*N+k,c=board[i]?.c??-1;if(c<0||c!==color){flush();color=c}if(c>=0)run.push(i)}flush()}for(let r=0;r<7;r++)for(let c=0;c<7;c++){const i=r*8+c,ids=[i,i+1,i+8,i+9],color=board[i]?.c;if(color>=0&&ids.every(j=>board[j]?.c===color))out.push({cells:ids,square:true,vertical:false,c:color})}return out}
function groups(board,boxes=null){const result=[];for(const seg of segments(board,boxes)){let group={cells:new Set(seg.cells),segments:[seg]};for(let j=result.length-1;j>=0;j--)if([...group.cells].some(i=>result[j].cells.has(i))){for(const i of result[j].cells)group.cells.add(i);group.segments.push(...result[j].segments);result.splice(j,1)}result.push(group)}return result}
function candidates(board,locks=Array(64).fill(0),boxes=null){const out=[];for(let a=0;a<64;a++)for(const b of [a+1,a+8]){if(!adjacent(a,b)||!active(board[a])||!active(board[b])||locks[a]||locks[b]||boxes?.[a]||boxes?.[b])continue;if(board[a].s||board[b].s){out.push([a,b]);continue}const copy=board.slice();[copy[a],copy[b]]=[copy[b],copy[a]];if(segments(copy,boxes).length)out.push([a,b])}return out}
function freshBoard(random,mask=Array(64).fill(true)){const b=[];for(let i=0;i<COUNT;i++){if(!mask[i]){b.push({c:-2,s:null});continue}let c;do{c=Math.floor(random()*COLORS)}while(i%8>=2&&b[i-1].c===c&&b[i-2].c===c||i>=16&&b[i-8].c===c&&b[i-16].c===c||i>=8&&i%8>0&&b[i-1].c===c&&b[i-8].c===c&&b[i-9].c===c);b.push({c,s:null})}return b}
function shuffled(board,locks,random,boxes=null){const ids=board.map((t,i)=>active(t)&&!boxes?.[i]&&!locks[i]?i:-1).filter(i=>i>=0),mask=board.map(active);for(let attempt=0;attempt<100;attempt++){const b=board.map(t=>({...t}));for(let k=ids.length-1;k>0;k--){const a=ids[k],z=ids[Math.floor(random()*(k+1))];[b[a],b[z]]=[b[z],b[a]]}if(!segments(b,boxes).length&&candidates(b,locks,boxes).length)return b}for(let i=0;i<1000;i++){const b=freshBoard(random,mask);for(let j=0;j<64;j++)if(boxes?.[j]||locks[j])b[j]={...board[j]};if(!segments(b,boxes).length&&candidates(b,locks,boxes).length)return b}throw Error('No playable board')}

const SHAPES=[
 {id:'square',ko:'기본 사각형',en:'Classic square',rows:[8,8,8,8,8,8,8,8]},
 {id:'rounded',ko:'모서리 정원',en:'Corner garden',rows:[6,8,8,8,8,8,8,6]},
 {id:'cross',ko:'십자 공방',en:'Cross workshop',rows:[4,4,8,8,8,8,4,4]},
 {id:'diamond',ko:'다이아몬드',en:'Diamond',rows:[2,4,6,8,8,6,4,2]},
 {id:'courtyard',ko:'가운데 뜰',en:'Open courtyard',rows:[8,8,8,8,8,8,8,8],holes:[27,28,35,36]},
 {id:'hourglass',ko:'모래시계',en:'Hourglass',rows:[8,8,6,4,4,6,8,8]},
 {id:'steps',ko:'계단 서랍',en:'Stepped drawer',rows:[4,6,8,8,8,8,6,4]},
 {id:'ring',ko:'고리 회랑',en:'Ring corridor',rows:[8,8,8,8,8,8,8,8],holes:[18,19,20,21,26,27,28,29,34,35,36,37,42,43,44,45]},
 {id:'wings',ko:'나비 날개',en:'Butterfly wings',rows:[8,8,6,6,6,6,8,8],holes:[3,4,59,60]},
 {id:'bridge',ko:'쌍둥이 다리',en:'Twin bridges',rows:[6,8,8,8,8,8,8,6],holes:[19,20,43,44]}
];
function layout(number){const n=Math.max(1,Math.min(LEVEL_COUNT,Math.floor(number))),index=n<=6?0:1+Math.floor((n-7)/6)%9,shape=SHAPES[index],mask=Array.from({length:64},(_,i)=>{const width=shape.rows[Math.floor(i/8)],left=(8-width)/2;return i%8>=left&&i%8<left+width&&!shape.holes?.includes(i)});return{...shape,mask,cells:mask.filter(Boolean).length};}
function shapedLevel(number){const spec=baseLevel(number),shape=layout(spec.number),density=shape.cells/64,narrow=shape.id==='ring',both=spec.goals.some(g=>g.type==='dust')&&spec.goals.some(g=>g.type==='locks');return{...spec,shape:shape.id,cells:shape.cells,moves:Math.min(28,spec.moves+(density<.8?2:0)),goals:spec.goals.map(g=>({...g,target:g.type==='dust'?Math.min(g.target,Math.floor(shape.cells*(narrow?(both?.42:.6):(both?.5:.72)))):g.type==='locks'?Math.min(g.target,Math.floor(shape.cells*(narrow?(both?.25:.35):(both?.3:.42)))):g.type==='score'?Math.round(g.target*(.55+.45*density)*(narrow?.65:1)/100)*100:Math.max(10,Math.round(g.target*(.65+.35*density)*(narrow?.85:1)))}))};}
function level(number){const base=shapedLevel(number),both=base.goals.some(g=>g.type==='dust')&&base.goals.some(g=>g.type==='locks');return{...base,goals:base.goals.map(g=>({...g,target:g.type==='dust'?Math.min(g.target,Math.floor(base.cells*(both?.25:.42))):g.type==='locks'?Math.min(g.target,Math.floor(base.cells*(both?.18:.25))):g.target}))};}
function spec(state){return state?.rules===6?level(state.level):(root.PuzzleV5Core?.spec(state)||baseLevel(state.level));}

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
function baseLevel(number){const n=Math.max(1,Math.min(LEVEL_COUNT,Math.floor(number))),tier=Math.floor((n-1)/6),type=(n-1)%6,c=(tier+type)%6;if(n>120)return expertLevel(n);if(n>30)return advancedLevel(n);const base={number:n,moves:24+Math.min(4,tier),goals:[]};if(type===0)base.goals=[{type:'collect',c,target:12+tier*5}];if(type===1)base.goals=[{type:'collect',c,target:16+tier*5}];if(type===2)base.goals=[{type:'dust',target:12+tier*5}];if(type===3)base.goals=[{type:'locks',target:8+tier*3}];if(type===4)base.goals=[{type:'collect',c,target:18+tier*4},{type:'dust',target:12+tier*4}];if(type===5)base.goals=[{type:'score',target:4800+tier*1000}];return base}
function lockReady(i,locks,mask){const row=Math.floor(i/8),col=i%8;for(const vertical of [false,true])for(let k=0;k<3;k++){const ids=[];for(let j=0;j<3;j++){const r=row+(vertical?j-k:0),c=col+(vertical?0:j-k);if(r<0||r>=8||c<0||c>=8)break;ids.push(r*8+c)}if(ids.length===3&&ids.every(n=>mask[n]&&(n===i||!locks[n])))return true;}return false;}
function newGame(number,seed){const spec=level(number),shape=layout(spec.number),random=rng(seed),zones=[];for(let r=0;r<7;r++)for(let c=0;c<6;c++){const zone=[r*8+c,r*8+c+1,r*8+c+2,(r+1)*8+c,(r+1)*8+c+1,(r+1)*8+c+2];if(zone.every(i=>shape.mask[i]))zones.push(zone)}const reserved=new Set(zones[Math.floor(random()*zones.length)]),order=shape.mask.map((yes,i)=>yes&&!reserved.has(i)?i:-1).filter(i=>i>=0);for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}const dust=Array(64).fill(0),locks=Array(64).fill(0),d=spec.goals.find(g=>g.type==='dust')?.target||0,l=spec.goals.find(g=>g.type==='locks')?.target||0;order.slice(0,d).forEach(i=>dust[i]=1);let placed=0;for(let attempt=0;attempt<40&&placed<l;attempt++){locks.fill(0);placed=0;const ids=order.slice(d);if(attempt)for(let j=ids.length-1;j>0;j--){const k=Math.floor(random()*(j+1));[ids[j],ids[k]]=[ids[k],ids[j]]}for(const i of ids){locks[i]=1;if(locks.every((v,j)=>!v||lockReady(j,locks,shape.mask)))placed++;else locks[i]=0;if(placed===l)break}}if(placed<l)throw Error('No accessible lock layout');let board=freshBoard(random,shape.mask);if(!candidates(board,locks,dust).length)board=shuffled(board,locks,random,dust);return{version:1,rules:6,layout:shape.id,level:spec.number,seed:Number(seed)>>>0,turn:0,board,dust,locks,left:spec.moves,score:0,collected:Array(6).fill(0),dusted:0,unlocked:0}}

function complete(state){return spec(state).goals.every(g=>(g.type==='score'?state.score:g.type==='dust'?state.dusted:g.type==='locks'?state.unlocked:state.collected[g.c])>=g.target)}
function stars(state){return !complete(state)?0:1+(state.left>=Math.ceil(spec(state).moves*.15)?1:0)+(state.left>=Math.ceil(spec(state).moves*.35)?1:0)}
function burst(i,type,radius=2){const r=Math.floor(i/8),c=i%8,out=[];for(let j=0;j<64;j++){const y=Math.floor(j/8),x=j%8;if(type==='row'&&y===r||type==='col'&&x===c||type==='bomb'&&Math.abs(y-r)<=radius&&Math.abs(x-c)<=radius)out.push(j)}return out}
function sample(random,count,exclude=new Set(),board=null){const ids=Array.from({length:64},(_,i)=>i).filter(i=>!exclude.has(i)&&(!board||active(board[i])));for(let k=ids.length-1;k>0;k--){const j=Math.floor(random()*(k+1));[ids[k],ids[j]]=[ids[j],ids[k]]}return ids.slice(0,count)}
function colorTargets(state,color=null){
 if(!Number.isInteger(color)||color<0||color>=6){const counts=Array(6).fill(0);for(const [i,tile]of state.board.entries())if(tile.c>=0&&!state.dust[i]&&!state.locks[i])counts[tile.c]++;color=counts.indexOf(Math.max(...counts));}
 return state.board.map((tile,i)=>tile.c===color&&!state.dust[i]&&!state.locks[i]?i:-1).filter(i=>i>=0);
}
function bestTarget(state,excluded=new Set()){
 const goals=spec(state).goals;let best=-1,value=-Infinity;
 for(let i=0;i<64;i++){if(excluded.has(i)||!active(state.board[i]))continue;let v=0;
  if(state.locks[i])v+=goals.some(g=>g.type==='locks'&&state.unlocked<g.target)?10000:9000;
  if(state.dust[i])v+=goals.some(g=>g.type==='dust'&&state.dusted<g.target)?5000:4000;
  for(const g of goals)if(g.type==='collect'&&state.collected[g.c]<g.target&&!state.dust[i]&&state.board[i].c===g.c)v+=65;
  for(let j=0;j<64;j++)if(state.locks[j]&&adjacent(i,j))v+=22;
  if(!state.dust[i]&&state.board[i].s)v+=12;
  // Stable tie-break: center cells have slightly more combo potential.
  v-=(Math.abs(i%8-3.5)+Math.abs(Math.floor(i/8)-3.5))*.1;
  if(v>value){value=v;best=i}
 }
 return best;
}
function resolveTurn(input,a,b,tool){const solo=a===b&&Number.isInteger(a)&&a>=0&&a<64&&!!input?.board?.[a]?.s;if(!valid(input)||!active(input.board[a])||!active(input.board[b])||complete(input)||input.left<=0||(!tool&&((!solo&&!adjacent(a,b))||input.locks[a]||input.locks[b]||input.dust[a]||input.dust[b])))return{valid:false,state:input,frames:[]};const state=JSON.parse(JSON.stringify(input));if(!tool)[state.board[a],state.board[b]]=[state.board[b],state.board[a]];const swapped=state.board.map(t=>({...t}));let matched=groups(state.board,state.dust),forced=new Set(),sa=state.board[a].s,sb=solo?null:state.board[b].s,pair=sa&&sb,suppressed=new Set(),initialEffects=[],converted=[],combo=null;
 const random=rng(state.seed+Math.imul(state.turn+1,2654435761));
 if(tool){const targets=tool==='tap'?[a]:tool==='scatter'?[a,...sample(random,11,new Set([a]),state.board)]:burst(a,tool);targets.forEach(i=>forced.add(i));if(tool!=='tap')initialEffects.push({type:tool==='scatter'?'prism':tool,from:a,targets});state.boosted=true;state.online=null;}else if(sa==='rainbow'||sb==='rainbow'){
  const prism=sa==='rainbow'?a:b,other=prism===a?b:a,partner=solo?null:state.board[other].s;forced.add(prism);suppressed.add(prism);
  if(partner==='rainbow'){for(let i=0;i<64;i++)if(active(state.board[i]))forced.add(i);suppressed.add(other);combo='rainbow+rainbow';initialEffects.push({type:'prism',from:prism,targets:[...forced]})}
  else if(partner){const targets=sample(random,8,new Set([a,b,...state.dust.map((v,i)=>v||state.locks[i]?i:-1)]),state.board);suppressed.add(other);forced.add(other);for(const i of targets){state.board[i]={c:state.board[i].c<0?Math.floor(random()*6):state.board[i].c,s:partner};forced.add(i)}converted=targets;combo='rainbow+'+partner;initialEffects.push({type:'prism',from:prism,targets})}
  else{const targets=colorTargets(state,solo?null:state.board[other].c);targets.forEach(i=>forced.add(i));initialEffects.push({type:'prism',from:prism,targets})}
 }else if(pair){
  forced.add(a);forced.add(b);suppressed=new Set([a,b]);combo=sa+'+'+sb;
  if(sa==='fly'||sb==='fly'){
   const from=sa==='fly'?a:b,partner=from===a?sb:sa,count=partner==='fly'?3:1,used=new Set([a,b]);
   for(let n=0;n<count;n++){const target=bestTarget(state,used);if(target<0)break;used.add(target);forced.add(target);initialEffects.push({type:'fly',from,targets:[target]});if(partner!=='fly'){if(state.dust[target]||state.locks[target]){const targets=burst(target,partner);targets.forEach(i=>forced.add(i));initialEffects.push({type:partner,from:target,targets,...(partner==='bomb'?{radius:2}:{})})}else state.board[target]={c:state.board[target].c<0?Math.floor(random()*6):state.board[target].c,s:partner}}}
  }else if(sa==='bomb'&&sb==='bomb'){const r=Math.floor(b/8),c=b%8,targets=[];for(let i=0;i<64;i++)if(Math.abs(Math.floor(i/8)-r)<=3&&Math.abs(i%8-c)<=3){forced.add(i);targets.push(i)}initialEffects.push({type:'bomb',from:b,targets,radius:3})}
  else if(sa==='bomb'||sb==='bomb'){const r=Math.floor(b/8),c=b%8,targets=[];for(let i=0;i<64;i++)if(Math.abs(Math.floor(i/8)-r)<=2||Math.abs(i%8-c)<=2){forced.add(i);targets.push(i)}initialEffects.push({type:'row',from:b,targets,wide:2},{type:'col',from:b,targets,wide:2})}
  else{const targets=[...new Set([...burst(b,'row'),...burst(b,'col')])];targets.forEach(i=>forced.add(i));initialEffects.push({type:'row',from:b,targets,wide:2},{type:'col',from:b,targets,wide:2})}
 }else if(sa||sb){forced.add(sa?a:b);if(!solo&&(sa==='fly'||sb==='fly')){forced.add(a);forced.add(b);}}
 if(!matched.length&&!forced.size)return{valid:false,state:input,frames:[],swapped};if(!tool)state.left--;state.turn++;const frames=[];let chain=0;
 while(matched.length||forced.size){
  const matchedCells=new Set(matched.flatMap(g=>[...g.cells]));const clear=new Set([...forced].filter(i=>active(state.board[i]))),spawn=new Map(),effects=chain===0?initialEffects.slice():[];
  for(const group of matched){const lines=group.segments.filter(s=>!s.square),longs=lines.filter(s=>s.cells.length>=5),cross=group.cells.size>=5&&lines.some(s=>s.vertical)&&lines.some(s=>!s.vertical),four=lines.find(s=>s.cells.length>=4),square=group.segments.some(s=>s.square);const type=longs.length?'rainbow':cross?'bomb':four?(four.vertical?'row':'col'):square?'fly':null;const pool=chain===0?[b,a,...group.cells]:[...group.cells],anchor=pool.find(i=>group.cells.has(i)&&!state.locks[i]&&!state.board[i].s&&!forced.has(i));if(type&&anchor!==undefined)spawn.set(anchor,{c:type==='rainbow'?-1:state.board[anchor].c,s:type});for(const i of group.cells)if(i!==anchor||!type)clear.add(i)}
  const processed=new Set();for(const i of clear){const t=state.board[i];if(state.dust[i]||state.locks[i]||!t?.s||processed.has(i)||spawn.has(i)||chain===0&&suppressed.has(i))continue;processed.add(i);
   if(t.s==='rainbow'){const targets=colorTargets(state);targets.forEach(j=>clear.add(j));effects.push({type:'prism',from:i,targets})}
   else if(t.s==='fly'){const target=bestTarget(state,new Set([...clear].filter(j=>!state.locks[j]).concat([...spawn.keys()],effects.filter(e=>e.type==='fly').flatMap(e=>e.targets))));if(target>=0){clear.add(target);effects.push({type:'fly',from:i,targets:[target]})}}
   else{const targets=burst(i,t.s);targets.forEach(j=>clear.add(j));effects.push({type:t.s,from:i,targets,...(t.s==='bomb'?{radius:2}:{})})}
  }
  for(const i of [...clear])if(!active(state.board[i]))clear.delete(i);
  for(const i of spawn.keys())if(!forced.has(i))clear.delete(i);
  const before=state.board.map(t=>({...t})),beforeDust=state.dust.slice(),beforeLocks=state.locks.slice();let dustHit=0,lockHit=0;const itemHits=new Set([...forced,...effects.flatMap(e=>[e.from,...e.targets])]),flyHits=new Set(effects.filter(e=>e.type==='fly').flatMap(e=>e.targets));const opened=[],released=[],broken=new Set([...clear].filter(i=>matchedCells.has(i)&&!itemHits.has(i)&&!beforeDust[i]&&!beforeLocks[i]));
  for(let i=0;i<64;i++){if(state.dust[i]&&(clear.has(i)||[...broken].some(j=>adjacent(j,i)))){state.dust[i]=0;state.dusted++;dustHit++;opened.push(i)}if(state.locks[i]&&(matchedCells.has(i)||flyHits.has(i))){state.locks[i]=0;state.unlocked++;lockHit++;released.push(i)}}
  // A hit opens the shell, preserving its hidden tile instead of clearing it.
  for(let i=0;i<64;i++)if(beforeDust[i]||beforeLocks[i])clear.delete(i);
  for(const i of clear){if(state.board[i].c>=0)state.collected[state.board[i].c]++;state.board[i]=null}for(const [i,t] of spawn)state.board[i]=t;
  const gained=clear.size*40*Math.min(chain+1,5)+spawn.size*120;state.score+=gained;const falls=[];
  // Each uninterrupted column segment settles independently. Holes never contain tiles.
  for(let col=0;col<8;col++){let start=0;while(start<8){while(start<8&&(state.board[start*8+col]?.c===-2||state.dust[start*8+col]||state.locks[start*8+col])){if(state.dust[start*8+col]||state.locks[start*8+col])falls.push({from:start*8+col,to:start*8+col,new:false});start++;}if(start===8)break;let end=start;while(end+1<8&&state.board[(end+1)*8+col]?.c!==-2&&!state.dust[(end+1)*8+col]&&!state.locks[(end+1)*8+col])end++;const tiles=[];for(let row=end;row>=start;row--)if(state.board[row*8+col])tiles.push({tile:state.board[row*8+col],from:row*8+col});const missing=end-start+1-tiles.length;for(let row=end;row>=start;row--){const to=row*8+col,item=tiles[end-row];state.board[to]=item?.tile||{c:Math.floor(random()*6),s:null};falls.push({from:item?item.from:(row-missing)*8+col,to,new:!item})}start=end+1;}}

  frames.push({before,clear:[...clear],spawn:[...spawn.keys()],created:[...spawn].map(([i,tile])=>({i,tile})),falls,effects,converted:chain===0?converted:[],combo:chain===0?combo:null,after:state.board.map(t=>({...t})),beforeDust,beforeLocks,dust:state.dust.slice(),locks:state.locks.slice(),gained,dustHit,lockHit,opened,released,normalClear:[...broken],itemHits:[...itemHits]});chain++;
  if(chain>=60){state.board=shuffled(state.board,state.locks,random,state.dust);break}matched=groups(state.board,state.dust);forced=new Set()
 }
 let reshuffled=false;if(!complete(state)&&state.left>0&&!candidates(state.board,state.locks,state.dust).length){state.board=shuffled(state.board,state.locks,random,state.dust);reshuffled=true}
 return{valid:true,state,frames,chain,swapped,combo,reshuffled,won:complete(state),lost:!complete(state)&&state.left===0}
}
function valid(s){if(s?.rules!==6)return root.PuzzleV5Core?root.PuzzleV5Core.valid(s):false;if(!Number.isInteger(s.level)||s.level<1||s.level>LEVEL_COUNT)return false;const shape=layout(s.level);return s.layout===shape.id&&!!s&&s.version===1&&Number.isInteger(s.level)&&s.level>=1&&s.level<=LEVEL_COUNT&&Number.isInteger(s.seed)&&Number.isInteger(s.turn)&&s.turn>=0&&Number.isInteger(s.left)&&s.left>=0&&s.left<=spec(s).moves&&Number.isFinite(s.score)&&s.score>=0&&['dust','locks'].every(k=>Array.isArray(s[k])&&s[k].length===64&&s[k].every(n=>n===0||n===1))&&Array.isArray(s.collected)&&s.collected.length===6&&s.collected.every(n=>Number.isFinite(n)&&n>=0)&&Number.isFinite(s.dusted)&&s.dusted>=0&&Number.isFinite(s.unlocked)&&s.unlocked>=0&&Array.isArray(s.board)&&s.board.length===64&&s.board.every((t,i)=>!shape.mask[i]?t?.c===-2&&t.s===null&&!s.dust[i]&&!s.locks[i]:t&&Number.isInteger(t.c)&&t.c>=-1&&t.c<6&&(t.s===null||SPECIALS.includes(t.s))&&(t.c!==-1||t.s==='rainbow'))}
const BOOSTERS=['tap','row','col','scatter','shuffle'];
function turn(input,a,b){
 if(input?.rules!==6&&root.PuzzleV5Core)return root.PuzzleV5Core.turn(input,a,b);
 return resolveTurn(input,a,b);
}

function boost(input,type,target){
 if(input?.rules!==6&&root.PuzzleV5Core)return root.PuzzleV5Core.boost(input,type,target);
 if(!BOOSTERS.includes(type)||!Number.isInteger(target)||target<0||target>=64||!active(input?.board?.[target])||!valid(input)||complete(input)||input.left<=0)return{valid:false,state:input,frames:[]};
 if(type==='tap'&&input.locks[target])return{valid:false,state:input,frames:[]};
 if(type!=='shuffle')return resolveTurn(input,target,target,type);
 const state=JSON.parse(JSON.stringify(input));state.board=shuffled(state.board,state.locks,rng(state.seed+Math.imul(state.turn+1,2654435761)+731),state.dust);state.turn++;state.boosted=true;state.online=null;
 return{valid:true,state,frames:[],shuffled:true,won:false,lost:false};
}
function bag(raw){const out={};for(const k of BOOSTERS)out[k]=Number.isInteger(raw?.[k])&&raw[k]>=0?Math.min(9999,raw[k]):0;return out}
function loot(state,outcome){
 if(!outcome?.valid||!outcome.frames?.length)return null;
 const r=rng(state.seed+Math.imul(state.turn+1,2246822519)+1931);if(r()>=.16)return null;
 const type=BOOSTERS[Math.floor(r()*BOOSTERS.length)],cells=[...outcome.frames[0].clear,...(outcome.frames[0].opened||[]),...(outcome.frames[0].released||[])];if(!cells.length)return null;
 return{type,cell:cells[Math.floor(r()*cells.length)]};
}
function progressCurrent(raw){if(raw?.active&&raw.active.rules!==6&&root.PuzzleV5Core)return root.PuzzleV5Core.progress(raw);const out={version:1,stages:{},active:null,sound:false,boostBag:bag(raw?.boostBag)};if(raw?.version!==1)return out;for(let n=1;n<=LEVEL_COUNT;n++){const r=raw.stages?.[n];if(r&&Number.isInteger(r.stars)&&r.stars>=1&&r.stars<=3&&Number.isFinite(r.score)&&r.score>=0)out.stages[n]={stars:r.stars,score:Math.floor(r.score)}}out.sound=raw.sound===true;let unlocked=1;while(unlocked<LEVEL_COUNT&&out.stages[unlocked])unlocked++;if(valid(raw.active)&&raw.active.level<=unlocked){out.active=JSON.parse(JSON.stringify(raw.active));if(segments(out.active.board,out.active.rules===6?out.active.dust:null).length)out.active.board=shuffled(out.active.board,out.active.locks,rng(out.active.seed+out.active.turn+517),out.active.rules===6?out.active.dust:null)}return out}
const RESET_EPOCH='2026-10-28-reset-1';
function progress(raw){const fresh=raw?.resetEpoch===RESET_EPOCH?raw:{version:1,stages:{},active:null,sound:raw?.sound===true,boostBag:raw?.boostBag};return {...progressCurrent(fresh),resetEpoch:RESET_EPOCH}}
function unlock(p){let n=1;while(n<LEVEL_COUNT&&p.stages[n])n++;return n}
function award(raw,state){const p=progress(raw);if(!valid(state)||!complete(state))return{progress:p,delta:0};const old=p.stages[state.level]||{stars:0,score:0},rating=stars(state),delta=Math.max(0,rating-old.stars);p.stages[state.level]={stars:Math.max(old.stars,rating),score:Math.max(old.score,state.score)};p.active=null;return{progress:p,delta}}
const Core={active,layout,spec,SHAPES,boost,bag,loot,BOOSTERS,bestTarget,progress,unlock,award,N,LEVEL_COUNT,level,newGame,turn,segments,groups,candidates,adjacent,complete,stars,valid,rng};if(typeof module!=='undefined')module.exports=Core;else root.PuzzleV6Core=Core;
})(typeof globalThis!=='undefined'?globalThis:this);
