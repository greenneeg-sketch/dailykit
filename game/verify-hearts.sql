begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values('60000000-0000-4000-8000-000000000001','authenticated','authenticated','hearts-qa@example.invalid',now(),now()),('60000000-0000-4000-8000-000000000002','authenticated','authenticated','hearts-qa-2@example.invalid',now(),now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('61000000-0000-4000-8000-000000000001','60000000-0000-4000-8000-000000000001',now(),now()),('61000000-0000-4000-8000-000000000002','60000000-0000-4000-8000-000000000002',now(),now());
insert into public.dk_member_profiles(user_id,nickname) values('60000000-0000-4000-8000-000000000001','Hearts QA'),('60000000-0000-4000-8000-000000000002','Hearts QA 2');
insert into public.dk_puzzle_sessions(id,player,token_hash,seed,level,name) select ('62000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,repeat('a',64),repeat('b',64),12,i,'Hearts QA' from generate_series(1,9)i;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"60000000-0000-4000-8000-000000000001","role":"authenticated","session_id":"61000000-0000-4000-8000-000000000001"}',true);
do $$declare r jsonb;i integer;begin
 r:=public.dk_hearts();assert (r->>'regular')::int=5 and (r->>'extra')::int=0,'initial5';
 for i in 1..5 loop
  r:=public.dk_hearts('begin',null,'puzzle',('62000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,repeat('a',64),repeat('b',64));assert (r->>'regular')::int=5-i,'consume';
 end loop;
 r:=public.dk_hearts('begin',null,'puzzle','62000000-0000-4000-8000-000000000005',repeat('a',64),repeat('b',64));assert r->>'reason'='already' and (r->>'regular')::int=0,'no duplicate debit';
 r:=public.dk_hearts('begin',null,'puzzle','62000000-0000-4000-8000-000000000006',repeat('a',64),repeat('b',64));assert r->>'reason'='empty','empty no debit';
 r:=public.dk_hearts('buy','63000000-0000-4000-8000-000000000001');assert r->>'reason'='insufficient_gp','insufficient GP';
 r:=public.dk_gp_claim('checkin');assert (r->>'amount')::int=20,'checkin still20';
 r:=public.dk_hearts('buy','63000000-0000-4000-8000-000000000001');assert (r->>'balance')::int=0 and (r->>'extra')::int=1,'purchase';
 r:=public.dk_hearts('buy','63000000-0000-4000-8000-000000000001');assert r->>'reason'='already' and (r->>'extra')::int=1,'purchase retry';
 r:=public.dk_hearts('begin',null,'puzzle','62000000-0000-4000-8000-000000000006',repeat('a',64),repeat('b',64));assert (r->>'extra')::int=0,'use extra';
 begin perform public.dk_hearts('begin',null,'puzzle','62000000-0000-4000-8000-000000000007',repeat('c',64),repeat('b',64));raise exception 'accepted bad proof';exception when raise_exception then if sqlerrm='accepted bad proof' then raise;end if;end;
end$$;
reset role;
-- Successful verified runs refund their original heart source exactly once.
insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible) values('puzzle','62000000-0000-4000-8000-000000000001',repeat('a',64),repeat('b',64),1,true),('puzzle','62000000-0000-4000-8000-000000000006',repeat('a',64),repeat('b',64),6,true);
set local role authenticated;
do $$declare r jsonb;begin
 r:=public.dk_gp_claim('game','puzzle','62000000-0000-4000-8000-000000000001',repeat('a',64),repeat('b',64));assert (r->>'heart_returned')::boolean,'regular refund';
 r:=public.dk_gp_claim('game','puzzle','62000000-0000-4000-8000-000000000006',repeat('a',64),repeat('b',64));assert (r->>'heart_returned')::boolean,'extra refund';
 r:=public.dk_gp_claim('game','puzzle','62000000-0000-4000-8000-000000000006',repeat('a',64),repeat('b',64));assert not (r->>'heart_returned')::boolean,'no duplicate refund';
 r:=public.dk_hearts();assert (r->>'regular')::int=1 and (r->>'extra')::int=1 and (r->>'balance')::int=20,'refund balance';
 perform set_config('request.jwt.claims','{"sub":"60000000-0000-4000-8000-000000000002","role":"authenticated","session_id":"61000000-0000-4000-8000-000000000002"}',true);
 begin perform public.dk_hearts('begin',null,'puzzle','62000000-0000-4000-8000-000000000006',repeat('a',64),repeat('b',64));raise exception 'accepted other user';exception when raise_exception then if sqlerrm='accepted other user' then raise;end if;end;
 assert not exists(select 1 from public.dk_member_hearts where user_id='60000000-0000-4000-8000-000000000001'),'RLS isolates balance';
end$$;
reset role;
update public.dk_member_hearts set regular=1,regenerated_at=now()-interval '31 minutes' where user_id='60000000-0000-4000-8000-000000000001';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"60000000-0000-4000-8000-000000000001","role":"authenticated","session_id":"61000000-0000-4000-8000-000000000001"}',true);
do $$declare r jsonb;begin r:=public.dk_hearts();assert (r->>'regular')::int=3,'31 minutes yields2';assert abs(extract(epoch from ((r->>'next_at')::timestamptz-now()))-840)<2,'partial interval preserved';end$$;
reset role;
update public.dk_member_hearts set regenerated_at=now()-interval '3 days' where user_id='60000000-0000-4000-8000-000000000001';
set local role authenticated;
do $$declare r jsonb;begin r:=public.dk_hearts();assert (r->>'regular')::int=5 and r->>'next_at' is null,'recovery capped5';assert not has_table_privilege('authenticated','public.dk_member_hearts','update'),'no client balance mutation';assert not has_function_privilege('anon','public.dk_hearts(text,uuid,text,uuid,text,text)','execute'),'no anonymous RPC';end$$;
reset role;
do $$begin assert (select gp from public.dk_member_wallets where user_id='60000000-0000-4000-8000-000000000001')=(select sum(amount) from public.dk_gp_ledger where user_id='60000000-0000-4000-8000-000000000001'),'exact ledger';end$$;
rollback;
select 'PASS initial hearts, empty hearts, retries, GP purchase, regular/extra refund, invalid proof, RLS, 15-minute regeneration and cap; fixtures rolled back' result;
