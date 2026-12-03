import {createClient,Session} from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
// SecureStore values are chunked to stay under older iOS per-item size limits.
const key=(name:string)=>'dailykit.'+name.replace(/[^a-zA-Z0-9._-]/g,'_');
const storage={
 async getItem(name:string){const root=key(name),meta=await SecureStore.getItemAsync(root);if(!meta)return null;const m=JSON.parse(meta) as {generation:string;count:number};if(!/^[a-f0-9-]{36}$/.test(m.generation)||!Number.isInteger(m.count)||m.count<1||m.count>64)return null;const parts=await Promise.all(Array.from({length:m.count},(_,i)=>SecureStore.getItemAsync(root+'.'+m.generation+'.'+i)));return parts.some(x=>x===null)?null:parts.join('')},
 async setItem(name:string,value:string){const root=key(name),old=await SecureStore.getItemAsync(root),generation=Crypto.randomUUID(),parts=value.match(/[\s\S]{1,1500}/g)||[''];if(parts.length>64)throw Error('Session too large');await Promise.all(parts.map((p,i)=>SecureStore.setItemAsync(root+'.'+generation+'.'+i,p,{keychainAccessible:SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY})));await SecureStore.setItemAsync(root,JSON.stringify({generation,count:parts.length}));if(old){const m=JSON.parse(old) as {generation:string;count:number};await Promise.all(Array.from({length:Math.min(m.count,64)},(_,i)=>SecureStore.deleteItemAsync(root+'.'+m.generation+'.'+i)))}},
 async removeItem(name:string){const root=key(name),old=await SecureStore.getItemAsync(root);await SecureStore.deleteItemAsync(root);if(old){const m=JSON.parse(old) as {generation:string;count:number};await Promise.all(Array.from({length:Math.min(m.count,64)},(_,i)=>SecureStore.deleteItemAsync(root+'.'+m.generation+'.'+i)))}}
};
export const auth=createClient('https://ndyiuefcvhnqnfdziacv.supabase.co','sb_publishable_WoCDnb211e-mP15H69mrow_6C81x81x',{auth:{storage,flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
export const tokens=(s:Session|null)=>s?{access_token:s.access_token,refresh_token:s.refresh_token}:null;

let completing:{code:string;promise:Promise<void>}|null=null;
export function completeOAuth(code:string){if(completing?.code===code)return completing.promise;const promise=auth.auth.exchangeCodeForSession(code).then(({error})=>{if(error)throw error});completing={code,promise};return promise}
