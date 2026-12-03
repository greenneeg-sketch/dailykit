// Device-capability auth + server replay; this endpoint cannot award GP or hearts.
import './friend-core.js';
const C=globalThis.PuzzleCore;
const allowed=new Set(['https://dailykit.site','https://www.dailykit.site','https://haru-everyday-tools.circle-1110.chatgpt.site']);
const hash=async(s)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(v=>v.toString(16).padStart(2,'0')).join('');
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(x);
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'',headers={'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':allowed.has(origin)?origin:'https://dailykit.site','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin'};
 const reply=(d,status=200)=>new Response(JSON.stringify(d),{status,headers});
 if(req.method==='OPTIONS')return reply({ok:true});if(req.method!=='POST'||origin&&!allowed.has(origin))return reply({error:'Forbidden'},403);
 try{
  if(Number(req.headers.get('content-length'))>16000)return reply({error:'Too large'},413);const raw=await req.text();if(raw.length>16000)return reply({error:'Too large'},413);
  let b;try{b=JSON.parse(raw)}catch{return reply({error:'Invalid JSON'},400)}
  if(!b||!/^[a-f0-9]{64}$/.test(b.device||''))return reply({error:'Device proof required'},401);const who=await hash(b.device);
  const db=async p=>{const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),r=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/dk_friend',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({who,...p})});if(!r.ok){const e=await r.json();throw Error(e.message||'Database unavailable')}return r.json()};
  if(b.action==='create'){
   const name=String(b.name||'').normalize('NFKC').trim();if(!/^[\p{L}\p{N} _-]{1,12}$/u.test(name)||!Number.isInteger(b.level)||b.level<1||b.level>600)return reply({error:'Invalid name or level'},400);
   return reply(await db({p_action:'create',p_name:name,p_level:b.level,p_seed:crypto.getRandomValues(new Uint32Array(1))[0]}));
  }
  if(b.action==='board'){if(!uuid(b.id))return reply({error:'Invalid link'},400);return reply(await db({p_action:'board',p_id:b.id}));}
  if(b.action==='start'){
   const name=String(b.name||'').normalize('NFKC').trim();if(!uuid(b.id)||!/^[\p{L}\p{N} _-]{1,12}$/u.test(name))return reply({error:'Invalid name or link'},400);
   const token=crypto.randomUUID(),s=await db({p_action:'start',p_id:b.id,p_name:name,p_secret:await hash(token)});return reply({...s,token});
  }
  if(b.action==='finish'){
   if(!uuid(b.id)||!uuid(b.token)||!Array.isArray(b.moves)||b.moves.length<1||b.moves.length>512)return reply({error:'Invalid replay'},400);
   const secret=await hash(b.token),s=await db({p_action:'session',p_id:b.id,p_secret:secret});
   if(s.used)return reply({ok:true,already:true,board:await db({p_action:'board',p_id:s.challenge_id})});
   if(Date.parse(s.expires_at)<=Date.now()||Date.now()-Date.parse(s.created_at)<b.moves.length*100)return reply({error:'Invalid run time'},400);
   let state=C.newGame(s.level,Number(s.seed));for(const move of b.moves){if(!Array.isArray(move)||move.length!==2||!move.every(Number.isInteger))return reply({error:'Invalid move'},400);const r=C.turn(state,move[0],move[1]);if(!r.valid)return reply({error:'Replay mismatch'},400);state=r.state;}
   if(!C.complete(state)||state.boosted)return reply({error:'Level not complete'},400);
   await db({p_action:'finish',p_id:b.id,p_secret:secret,p_score:state.score,p_stars:C.stars(state),p_moves:b.moves.length});return reply({ok:true,board:await db({p_action:'board',p_id:s.challenge_id})});
  }
  return reply({error:'Unknown action'},400);
 }catch(e){const message=String(e?.message||'');return reply({error:message.includes('limit')?'Please try again later':message.includes('closed')?'Challenge closed':message.includes('not found')?'Challenge not found':'Could not process challenge'},message.includes('limit')?429:message.includes('closed')||message.includes('not found')?400:500)}
});
