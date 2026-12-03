import './apple-stage-core.js';
const C=globalThis.AppleStages;
const allowed=new Set(['https://dailykit.site','https://www.dailykit.site','https://haru-everyday-tools.circle-1110.chatgpt.site']);
const sha=async(s)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(n=>n.toString(16).padStart(2,'0')).join('');
Deno.serve(async(req)=>{
 const origin=req.headers.get('origin')||'';
 const headers={'Content-Type':'application/json','Access-Control-Allow-Origin':allowed.has(origin)?origin:'https://dailykit.site','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin','Cache-Control':'no-store'};
 const answer=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(req.method==='OPTIONS')return answer({ok:true});
 if(req.method!=='POST'||(origin&&!allowed.has(origin)))return answer({error:'Forbidden'},403);
 try{
  if(Number(req.headers.get('content-length'))>80000)return answer({error:'Too large'},413);
  const raw=await req.text();if(raw.length>80000)return answer({error:'Too large'},413);let b;try{b=JSON.parse(raw)}catch{return answer({error:'Invalid JSON'},400)}
  if(!b||typeof b!=='object'||Array.isArray(b))return answer({error:'Invalid request'},400);
  if(!/^[a-f0-9]{64}$/.test(b.device||''))return answer({error:'Device token required'},401);
  const player=await sha(b.device),url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  async function db(path,method='GET',body){const r=await fetch(url+'/rest/v1/'+path,{method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body)});if(!r.ok)throw Error('Database unavailable');return r.status===204?null:await r.json()}
  const board=()=>db('rpc/dk_apple_stage_board','POST',{who:player});
  if(b.action==='board')return answer(await board());
  if(b.action==='start'){
   const name=String(b.name||'').normalize('NFKC').trim();if(!/^[\p{L}\p{N} _-]{1,12}$/u.test(name)||!C.CHARS.includes(b.character))return answer({error:'Invalid name or character'},400);
   const recent=await db('dk_apple_stage_sessions?player=eq.'+player+'&created_at=gt.'+encodeURIComponent(new Date(Date.now()-3600000).toISOString())+'&select=id&limit=61');if(recent.length>=60)return answer({error:'Please try again later'},429);
   // Expired sessions belonging to this device are no longer resumable.
   await db('dk_apple_stage_sessions?player=eq.'+player+'&created_at=lt.'+encodeURIComponent(new Date(Date.now()-86400000).toISOString()),'DELETE');
   const token=crypto.randomUUID(),seed=crypto.getRandomValues(new Uint32Array(1))[0];const rows=await db('dk_apple_stage_sessions','POST',{player,token_hash:await sha(token),seed,character:b.character,name});return answer({id:rows[0].id,token,seed});
  }
  if(b.action==='finish'){
   if(!/^[0-9a-f-]{36}$/.test(b.id||'')||typeof b.token!=='string'||!Array.isArray(b.moves)||b.moves.length>C.MAXMOVES||!Number.isInteger(b.elapsed)||b.elapsed<0||b.elapsed>C.MAXTIME)return answer({error:'Invalid replay'},400);
   const rows=await db('dk_apple_stage_sessions?id=eq.'+b.id+'&player=eq.'+player);const s=rows[0];if(!s||await sha(b.token)!==s.token_hash)return answer({error:'Invalid session'},401);
   if(s.used)return answer({ok:true,already:true,board:await board()});
   const age=Date.now()-Date.parse(s.created_at);if(age>86400000||age+1500<b.elapsed)return answer({error:'Invalid run time'},400);
   let result;try{result=C.replay(Number(s.seed),b.moves,b.elapsed)}catch{return answer({error:'Invalid replay'},400)}
   await db('rpc/dk_apple_stage_finish','POST',{sid:s.id,who:player,secret:await sha(b.token),points:result.score,duration:result.elapsed,cleared:result.completed});
   return answer({ok:true,score:result.score,completed:result.completed,board:await board()});
  }
  return answer({error:'Unknown action'},400);
 }catch{return answer({error:'Could not process request'},500)}
});
