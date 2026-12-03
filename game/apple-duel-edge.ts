import './apple-stage-core.js';
const C=globalThis.AppleStages;
const allowed=new Set(['https://dailykit.site','https://www.dailykit.site','https://haru-everyday-tools.circle-1110.chatgpt.site']);
const sha=async(s)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(n=>n.toString(16).padStart(2,'0')).join('');
Deno.serve(async(req)=>{
 const origin=req.headers.get('origin')||'',headers={'Content-Type':'application/json','Access-Control-Allow-Origin':allowed.has(origin)?origin:'https://dailykit.site','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin','Cache-Control':'no-store'};
 const answer=(d,status=200)=>new Response(JSON.stringify(d),{status,headers});
 if(req.method==='OPTIONS')return answer({ok:true});if(req.method!=='POST'||(origin&&!allowed.has(origin)))return answer({error:'Forbidden'},403);
 try{
  if(Number(req.headers.get('content-length'))>3000)return answer({error:'Too large'},413);const text=await req.text();if(text.length>3000)return answer({error:'Too large'},413);let b;try{b=JSON.parse(text)}catch{return answer({error:'Invalid request'},400)}
  if(!b||typeof b!=='object'||Array.isArray(b)||!/^[a-f0-9]{64}$/.test(b.device||''))return answer({error:'Device capability required'},401);
  const who=await sha(b.device),url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  async function rpc(name,body){const r=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok){const d=await r.json().catch(()=>({}));const e=new Error(d.message||'Database unavailable');e.status=/Forbidden/.test(e.message)?403:/Rate limited/.test(e.message)?429:/Invalid/.test(e.message)?400:500;throw e}return r.json()}
  async function notify(topics){if(!topics?.length)return;try{await fetch(url+'/realtime/v1/api/broadcast',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({messages:[...new Set(topics)].map(topic=>({topic,event:'changed',payload:{changed:true},private:false}))}),signal:AbortSignal.timeout(2000)})}catch{}}
  async function respond(result){const topics=result.notify;delete result.notify;const job=notify(topics);if(globalThis.EdgeRuntime?.waitUntil)globalThis.EdgeRuntime.waitUntil(job);else await job;return answer(result)}
  if(b.action==='find'){
   const name=String(b.name||'').normalize('NFKC').trim();if(!/^[\p{L}\p{N} _-]{1,12}$/u.test(name)||!C.CHARS.includes(b.character))return answer({error:'Invalid name or character'},400);
   const seed=crypto.getRandomValues(new Uint32Array(1))[0];return respond(await rpc('dk_duel_match',{who,nick:name,pal:b.character,game_seed:seed,layout:C.stageBoard(seed,5).board}));
  }
  if(b.action==='leave'){if(b.id!==undefined&&!/^[0-9a-f-]{36}$/.test(b.id))return answer({error:'Invalid room'},400);return respond(await rpc('dk_duel_leave',{who,rid:b.id||null}))}
  if(!/^[0-9a-f-]{36}$/.test(b.id||''))return answer({error:'Invalid room'},400);
  if(b.action==='sync')return respond(await rpc('dk_duel_sync',{who,rid:b.id,is_ready:b.ready===true}));
  if(b.action==='claim'){
   if(!Number.isInteger(b.revision)||!Number.isInteger(b.a)||!Number.isInteger(b.b)||b.a<0||b.b<0||b.a>=64||b.b>=64)return answer({error:'Invalid selection'},400);
   const synced=await rpc('dk_duel_sync',{who,rid:b.id,is_ready:false}),s=synced.room;
   if(s.phase!=='playing'||s.now<s.starts)return respond({...synced,accepted:false,code:'not_playing'});
   if(s.revision!==b.revision)return respond({...synced,accepted:false,code:'stale'});
   const r=C.clear(s.board,b.a,b.b);if(!r)return respond({...synced,accepted:false,code:'sum'});
   let next=r.board,repair=false;if(next.some(Boolean)&&!C.find(next)){next=C.generate((Number(s.seed)+Math.imul(s.revision+1,2654435761))>>>0,5,next).board;repair=true}
   return respond(await rpc('dk_duel_claim',{who,rid:b.id,expected:b.revision,a:b.a,b:b.b,next_board:next,repair}));
  }
  return answer({error:'Unknown action'},400);
 }catch(e){return answer({error:e.status===403?'Forbidden':e.status===429?'Please try again later':'Could not process request'},e.status||500)}
});
