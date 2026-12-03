import './sudoku-catalog.js';
import './sudoku-core.js';
const C=globalThis.SudokuCore;
const allowed=new Set(['https://dailykit.site','https://www.dailykit.site','https://haru-everyday-tools.circle-1110.chatgpt.site']);
const sha=async(s)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(n=>n.toString(16).padStart(2,'0')).join('');
Deno.serve(async(req)=>{
 const origin=req.headers.get('origin')||'',headers={'Content-Type':'application/json','Access-Control-Allow-Origin':allowed.has(origin)?origin:'https://dailykit.site','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin','Cache-Control':'no-store'};
 const answer=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(req.method==='OPTIONS')return answer({ok:true});if(req.method!=='POST'||origin&&!allowed.has(origin))return answer({error:'Forbidden'},403);
 try{
  if(Number(req.headers.get('content-length'))>5000)return answer({error:'Too large'},413);const raw=await req.text();if(raw.length>5000)return answer({error:'Too large'},413);let b;try{b=JSON.parse(raw)}catch{return answer({error:'Invalid JSON'},400)}
  if(!b||!['start','hint','finish','board'].includes(b.action))return answer({error:'Invalid action'},400);
  if(!/^[a-f0-9]{64}$/.test(b.device||''))return answer({error:'Device token required'},401);
  const player=await sha(b.device),url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  async function db(path,method='GET',body){const r=await fetch(url+'/rest/v1/'+path,{method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body)});if(!r.ok)throw Error('Database unavailable');return r.status===204?null:await r.json()}
  async function board(){const category=b.category??-1,stage=b.stage??0;if(!Number.isInteger(category)||category< -1||category>3||!Number.isInteger(stage)||stage<0||stage>120)throw Error('Invalid scope');return db('rpc/dk_sudoku_board','POST',{who:player,category,stage})}
  if(b.action==='board')return answer(await board());
  if(b.action==='start'){
   const name=String(b.name||'').normalize('NFKC').trim();if(!/^[\p{L}\p{N} _-]{1,12}$/u.test(name)||!Number.isInteger(b.level)||b.level<1||b.level>120)return answer({error:'Invalid name or level'},400);
   const recent=await db('dk_sudoku_sessions?player=eq.'+player+'&created_at=gt.'+encodeURIComponent(new Date(Date.now()-3600000).toISOString())+'&select=id&limit=61');if(recent.length>=60)return answer({error:'Please try again later'},429);
   await db('dk_sudoku_sessions?player=eq.'+player+'&created_at=lt.'+encodeURIComponent(new Date(Date.now()-7*86400000).toISOString()),'DELETE');
   const token=crypto.randomUUID(),rows=await db('dk_sudoku_sessions','POST',{player,token_hash:await sha(token),name,level:b.level});return answer({id:rows[0].id,token,started:rows[0].created_at,level:b.level});
  }
  if(!/^[a-f0-9-]{36}$/.test(b.id||'')||typeof b.token!=='string'||b.token.length>100)return answer({error:'Invalid session'},400);
  const rows=await db('dk_sudoku_sessions?id=eq.'+b.id+'&player=eq.'+player),s=rows[0];if(!s||await sha(b.token)!==s.token_hash)return answer({error:'Invalid session'},401);
  if(Date.now()-Date.parse(s.created_at)>7*86400000)return answer({error:'Session expired'},400);
  if(b.action==='hint'){
   if(s.used||s.hint_ids.length>=3&&!s.hint_ids.includes(b.hint_id))return answer({error:'Hint limit'},400);
   if(!/^[a-f0-9-]{36}$/.test(b.hint_id||''))return answer({error:'Invalid hint'},400);
   return answer({hints:await db('rpc/dk_sudoku_hint','POST',{sid:s.id,who:player,secret:await sha(b.token),hid:b.hint_id})});
  }
  if(s.used)return answer({ok:true,already:true,board:await board()});
  if(!C.solved(b.grid,C.stage(s.level).given))return answer({error:'Incomplete or invalid board'},400);
  if(Date.now()-Date.parse(s.created_at)<5000)return answer({error:'Invalid run time'},400);
  const result=await db('rpc/dk_sudoku_finish','POST',{sid:s.id,who:player,secret:await sha(b.token)});return answer({ok:true,...result,board:await board()});
 }catch{return answer({error:'Could not process request'},500)}
});
