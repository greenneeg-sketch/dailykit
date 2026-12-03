// Puzzle cores are pinned to an immutable commit of greenneeg-sketch/dailykit (dist/) and bundled at deploy time.
import 'https://cdn.jsdelivr.net/gh/greenneeg-sketch/dailykit@66a8b6ffaf3590970e1573668953fbaaaefb65f9/dist/puzzle-legacy-core.js';
import 'https://cdn.jsdelivr.net/gh/greenneeg-sketch/dailykit@66a8b6ffaf3590970e1573668953fbaaaefb65f9/dist/puzzle-v2-core.js';
import 'https://cdn.jsdelivr.net/gh/greenneeg-sketch/dailykit@66a8b6ffaf3590970e1573668953fbaaaefb65f9/dist/puzzle-v3-core.js';
import 'https://cdn.jsdelivr.net/gh/greenneeg-sketch/dailykit@66a8b6ffaf3590970e1573668953fbaaaefb65f9/dist/puzzle-v4-core.js';
import 'https://cdn.jsdelivr.net/gh/greenneeg-sketch/dailykit@66a8b6ffaf3590970e1573668953fbaaaefb65f9/dist/puzzle-v5-core.js';
import 'https://cdn.jsdelivr.net/gh/greenneeg-sketch/dailykit@66a8b6ffaf3590970e1573668953fbaaaefb65f9/dist/puzzle-v6-core.js';
import 'https://cdn.jsdelivr.net/gh/greenneeg-sketch/dailykit@66a8b6ffaf3590970e1573668953fbaaaefb65f9/dist/puzzle-core.js';
const C=globalThis.PuzzleCore,Legacy=globalThis.PuzzleLegacyCore,V2=globalThis.PuzzleV2Core,V3=globalThis.PuzzleV3Core,V4=globalThis.PuzzleV4Core,V5=globalThis.PuzzleV5Core,V6=globalThis.PuzzleV6Core;
const allowed=new Set(['https://dailykit.site','https://www.dailykit.site','https://haru-everyday-tools.circle-1110.chatgpt.site']);
const sha=async(s)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(n=>n.toString(16).padStart(2,'0')).join('');
Deno.serve(async(req)=>{
 const origin=req.headers.get('origin')||'';
 const headers={'Content-Type':'application/json','Access-Control-Allow-Origin':allowed.has(origin)?origin:'https://dailykit.site','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin','Cache-Control':'no-store'};
 const answer=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(req.method==='OPTIONS')return answer({ok:true});
 if(req.method!=='POST'||(origin&&!allowed.has(origin)))return answer({error:'Forbidden'},403);
 try{
  if(Number(req.headers.get('content-length'))>16000)return answer({error:'Too large'},413);
  const raw=await req.text();if(raw.length>16000)return answer({error:'Too large'},413);let b;try{b=JSON.parse(raw)}catch{return answer({error:'Invalid JSON'},400)}
  if(!b||typeof b!=='object'||Array.isArray(b))return answer({error:'Invalid request'},400);
  if(!/^[a-f0-9]{64}$/.test(b.device||''))return answer({error:'Device token required'},401);
  const player=await sha(b.device),url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  async function db(path,method='GET',body){const r=await fetch(url+'/rest/v1/'+path,{method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body)});if(!r.ok)throw Error('Database unavailable');return r.status===204?null:await r.json()}
  const board=()=>db('rpc/dk_puzzle_board','POST',{who:player});
  if(b.action==='board')return answer(await board());
  if(b.action==='start'){
   if(b.rules!==undefined&&b.rules!==2&&b.rules!==3&&b.rules!==4&&b.rules!==5&&b.rules!==6&&b.rules!==7)return answer({error:'Invalid rules'},400);
   const name=String(b.name||'').normalize('NFKC').trim();if(!/^[\p{L}\p{N} _-]{1,12}$/u.test(name)||!Number.isInteger(b.level)||b.level<1||b.level>C.LEVEL_COUNT)return answer({error:'Invalid name or level'},400);
   const recent=await db('dk_puzzle_sessions?player=eq.'+player+'&created_at=gt.'+encodeURIComponent(new Date(Date.now()-3600000).toISOString())+'&select=id&limit=61');if(recent.length>=60)return answer({error:'Please try again later'},429);
   // Expired sessions belonging to this device are no longer resumable.
   await db('dk_puzzle_sessions?player=eq.'+player+'&created_at=lt.'+encodeURIComponent(new Date(Date.now()-30*86400000).toISOString()),'DELETE');
   const token=(b.rules===7?'r7.':b.rules===6?'r6.':b.rules===5?'r5.':b.rules===4?'r4.':b.rules===3?'r3.':b.rules===2?'r2.':'')+crypto.randomUUID(),seed=crypto.getRandomValues(new Uint32Array(1))[0];const rows=await db('dk_puzzle_sessions','POST',{player,token_hash:await sha(token),seed,level:b.level,name});return answer({id:rows[0].id,token,seed});
  }
  if(b.action==='finish'){
   if(!/^[0-9a-f-]{36}$/.test(b.id||'')||typeof b.token!=='string'||!Array.isArray(b.moves)||!b.moves.length||b.moves.length>512)return answer({error:'Invalid replay'},400);
   const rows=await db('dk_puzzle_sessions?id=eq.'+b.id+'&player=eq.'+player);const s=rows[0];if(!s||await sha(b.token)!==s.token_hash)return answer({error:'Invalid session'},401);
   if(s.used)return answer({ok:true,already:true,board:await board()});
   const age=Date.now()-Date.parse(s.created_at);if(age>30*86400000||age<b.moves.length*100)return answer({error:'Invalid run time'},400);
   const Rules=b.token.startsWith('r7.')?C:b.token.startsWith('r6.')?V6:b.token.startsWith('r5.')?V5:b.token.startsWith('r4.')?V4:b.token.startsWith('r3.')?V3:b.token.startsWith('r2.')?V2:Legacy;let state=Rules.newGame(s.level,Number(s.seed));for(const move of b.moves){if(!Array.isArray(move))return answer({error:'Invalid move'},400);let r;if(move.length===3&&move[0]==='boost'&&['tap','row','col','scatter','shuffle'].includes(move[1])&&Number.isInteger(move[2])&&typeof Rules.boost==='function')r=Rules.boost(state,move[1],move[2]);else if(move.length===2&&move.every(Number.isInteger))r=Rules.turn(state,move[0],move[1]);else return answer({error:'Invalid move'},400);if(!r.valid)return answer({error:'Replay mismatch'},400);state=r.state}
   if(!Rules.complete(state))return answer({error:'Level not complete'},400);
   if(state.boosted){await db('rpc/dk_puzzle_assisted_finish','POST',{sid:s.id,who:player,secret:await sha(b.token)});return answer({ok:true,assisted:true,board:await board()});}
   await db('rpc/dk_puzzle_finish','POST',{sid:s.id,who:player,secret:await sha(b.token),points:state.score,rating:Rules.stars(state)});
   return answer({ok:true,score:state.score,stars:Rules.stars(state),board:await board()});
  }
  return answer({error:'Unknown action'},400);
 }catch{return answer({error:'Could not process request'},500)}
});
