// Own-account deletion only. Never accepts a caller-supplied user ID.
const origins=new Set(['https://dailykit.site','https://www.dailykit.site','https://haru-everyday-tools.circle-1110.chatgpt.site']);
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'',headers={'Access-Control-Allow-Origin':origins.has(origin)?origin:'https://dailykit.site','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin','Cache-Control':'no-store','Content-Type':'application/json'};
 const out=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(req.method==='OPTIONS')return out({ok:true});if(req.method!=='POST'||origin&&!origins.has(origin))return out({error:'Forbidden'},403);
 try{const raw=await req.text();if(raw.length>200)return out({error:'Invalid request'},400);const b=JSON.parse(raw);if(b.action!=='delete'||b.confirm!=='DELETE')return out({error:'Confirmation required'},400);
 const token=req.headers.get('authorization')||'';if(!token.startsWith('Bearer '))return out({error:'Unauthorized'},401);
 const base=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 const check=await fetch(base+'/auth/v1/user',{headers:{apikey:key,Authorization:token}});if(!check.ok)return out({error:'Unauthorized'},401);const user=await check.json();if(!user.id||user.is_anonymous)return out({error:'Unauthorized'},401);
 const admin={apikey:key,Authorization:'Bearer '+key};
 const removed=await fetch(base+'/storage/v1/object/dailykit-profile-photos',{method:'DELETE',headers:{...admin,'Content-Type':'application/json'},body:JSON.stringify({prefixes:[user.id+'/avatar.jpg']})});if(!removed.ok)return out({error:'Could not remove profile photo'},503);
 const signed=await fetch(base+'/auth/v1/logout?scope=global',{method:'POST',headers:{apikey:key,Authorization:token}});if(!signed.ok)return out({error:'Could not revoke session'},503);
 const deleted=await fetch(base+'/auth/v1/admin/users/'+encodeURIComponent(user.id),{method:'DELETE',headers:admin});if(!deleted.ok)return out({error:'Could not delete user'},503);return out({ok:true});
 }catch{return out({error:'Request failed'},500)}
});
