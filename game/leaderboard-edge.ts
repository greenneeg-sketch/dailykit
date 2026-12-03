const allowed=new Set(['https://dailykit.site','https://www.dailykit.site','https://haru-everyday-tools.circle-1110.chatgpt.site']);
const sha=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(n=>n.toString(16).padStart(2,'0')).join('');
const types=['time','cut','color','coins','memory'];
function rng(seed:string){let s=2166136261;for(const c of seed){s^=c.charCodeAt(0);s=Math.imul(s,16777619)}return()=>{s+=0x6D2B79F5;let t=Math.imul(s^s>>>15,s|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function mission(seed:string,index:number){const r=rng(seed+':'+Math.floor(index/5)),deck=[...types];for(let i=4;i>0;i--){let j=Math.floor(r()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}return deck[index%5]}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get('origin')||'';
 const headers={'Content-Type':'application/json','Access-Control-Allow-Origin':allowed.has(origin)?origin:'https://dailykit.site','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin','Cache-Control':'no-store'};
 const answer=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(req.method==='OPTIONS')return answer({ok:true});
 if(req.method!=='POST'||(origin&&!allowed.has(origin)))return answer({error:'Forbidden'},403);
 try{
  if(Number(req.headers.get('content-length'))>150000)return answer({error:'Too large'},413);
  const raw=await req.text();if(raw.length>150000)return answer({error:'Too large'},413);const b=JSON.parse(raw);
  if(!/^[a-f0-9]{64}$/.test(b.device||''))return answer({error:'Device token required'},401);
  const rules=b.rules===3?3:2;const player=await sha(b.device),url=Deno.env.get('SUPABASE_URL')!,key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  async function db(path:string,method='GET',body?:unknown){const r=await fetch(url+'/rest/v1/'+path,{method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body)});if(!r.ok)throw Error('Database unavailable');return r.status===204?null:await r.json()}
  if(b.action==='start'){
   const recent=await db('dk_game_sessions?player=eq.'+player+'&created_at=gt.'+encodeURIComponent(new Date(Date.now()-3600000).toISOString())+'&select=id');if(recent.length>=30)return answer({error:'Please try again later'},429);
   const name=String(b.name||'').normalize('NFKC').trim();if(!/^[\p{L}\p{N} _-]{1,12}$/u.test(name))return answer({error:'Invalid name'},400);
   const token=crypto.randomUUID(),seed=crypto.randomUUID();const rows=await db('dk_game_sessions','POST',{player,token_hash:await sha(token),seed,name,rules});return answer({id:rows[0].id,token,seed});
  }
  if(b.action==='finish'){
   if(!/^[0-9a-f-]{36}$/.test(b.id||'')||typeof b.token!=='string')return answer({error:'Invalid session'},401);
   const rows=await db('dk_game_sessions?id=eq.'+b.id+'&player=eq.'+player+'&used=eq.false');const session=rows[0];if(!session||await sha(b.token)!==session.token_hash)return answer({error:'Invalid or used session'},401);
   const age=Date.now()-Date.parse(session.created_at);if(age<3000||age>7200000||!Array.isArray(b.details)||b.details.length>500)return answer({error:'Invalid run'},400);
   let total=0,combo=0,spent=0,bank=30000;
   for(let i=0;i<b.details.length;i++){const d=b.details[i];if(d.type!==mission(session.seed,i)||!Number.isInteger(d.base)||d.base<0||d.base>1000||!Number.isFinite(d.elapsed)||d.elapsed<100||d.elapsed>60000)return answer({error:'Invalid round'},400);const levelNow=Math.min(8,Math.floor(i/5));
    if(d.base>0&&d.type==='time'){const ms=Math.floor(rng(session.seed+':mission:'+i)()*1e9);const goal=(2+Math.floor(rng(String(ms))()*3))*1000;const expected=Math.max(0,Math.round(1000*(1-Math.abs((d.elapsed-goal)*(1+levelNow*.12))/900)));if(Math.abs(d.base-expected)>5)return answer({error:'Invalid timing score'},400)}
    if(d.base>0&&['color','coins','memory'].includes(d.type)){const seconds=Math.max(0,(d.elapsed-(d.type==='memory'?1500:0))/1000);const expected=Math.max(200,Math.round(1000-Math.min(800,seconds*60)));if(Math.abs(d.base-expected)>5)return answer({error:'Invalid response score'},400)}
    spent+=d.elapsed;bank-=d.elapsed;if(bank< -1000)return answer({error:'Invalid time'},400);const bonus=d.base>=600?Math.min(200,(combo+1)*20):0;combo=d.base>=600?combo+1:0;total+=d.base+bonus;const level=Math.min(8,Math.floor(i/5));const modern=session.rules===3;const penalty=modern?(d.base<500?1500:d.base<750?700:0):0;const gain=modern?(d.base<750?0:Math.round(({time:2.4,cut:.9,color:.8,coins:1.8,memory:1.8}[d.type]!)*(d.base-650)/350*Math.max(.35,1-level*.08)*1000)):(d.base<500?0:Math.round(({time:6,cut:3,color:3,coins:5,memory:5}[d.type]!)*(d.base-400)/600*Math.max(.45,1-level*.06)*1000));bank=Math.min(60000,Math.max(0,bank-penalty)+gain)}
   if(spent>age+2000||total!==b.score)return answer({error:'Run does not match'},400);
   const used=await db('dk_game_sessions?id=eq.'+b.id+'&used=eq.false','PATCH',{used:true});if(!used.length)return answer({error:'Already submitted'},409);
   const old=await db('dk_game_scores?player=eq.'+player+'&rules=eq.'+session.rules);if(!old.length)await db('dk_game_scores','POST',{player,name:session.name,score:total,rounds:b.details.length,rules:session.rules});else if(total>old[0].score)await db('dk_game_scores?player=eq.'+player+'&rules=eq.'+session.rules+'&score=lt.'+total,'PATCH',{name:session.name,score:total,rounds:b.details.length,updated_at:new Date().toISOString()});
   await db('rpc/dk_gp_record_challenge','POST',{sid:session.id,who:player,secret:await sha(b.token),points:total,rounds:b.details.length});
   return answer({ok:true,board:await db('rpc/dk_game_board','POST',{who:player,version:session.rules})});
  }
  if(b.action==='board')return answer(await db('rpc/dk_game_board','POST',{who:player,version:rules}));
  return answer({error:'Unknown action'},400);
 }catch{return answer({error:'Could not process request'},500)}
});
