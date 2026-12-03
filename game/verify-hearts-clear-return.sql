begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values('65000000-0000-4000-8000-000000000001','authenticated','authenticated','hearts-clear-qa@example.invalid',now(),now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('65100000-0000-4000-8000-000000000001','65000000-0000-4000-8000-000000000001',now(),now());
insert into public.dk_member_profiles(user_id,nickname) values('65000000-0000-4000-8000-000000000001','HeartClearQA');
insert into public.dk_puzzle_sessions(id,player,token_hash,seed,level,name) select ('65200000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,repeat('a',64),repeat('b',64),12,2,'HeartClearQA' from generate_series(1,4)i;
insert into public.dk_member_hearts(user_id,regular,extra) values('65000000-0000-4000-8000-000000000001',0,0);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"65000000-0000-4000-8000-000000000001","role":"authenticated","session_id":"65100000-0000-4000-8000-000000000001"}',true);
do $$declare r jsonb;begin
 perform public.dk_gp_claim('checkin');
 r:=public.dk_hearts('buy','65300000-0000-4000-8000-000000000001');assert (r->>'balance')::int=0 and (r->>'extra')::int=1,'one GP purchase';
 r:=public.dk_hearts('begin',null,'puzzle','65200000-0000-4000-8000-000000000001',repeat('a',64),repeat('b',64));assert (r->>'extra')::int=0,'reserve purchased heart';
 r:=public.dk_hearts();assert (r->>'extra')::int=0,'unverified game cannot refund';
 assert not has_function_privilege('authenticated','public.dk_puzzle_assisted_finish(uuid,text,text)','execute'),'client cannot forge assisted clears';
 assert not has_function_privilege('anon','public.dk_puzzle_assisted_finish(uuid,text,text)','execute'),'guest cannot forge assisted clears';
 assert not has_function_privilege('authenticated','private.dk_hearts_reconcile(uuid)','execute'),'no cross-account reconcile';
end $$;
reset role;
-- Simulate the trusted Edge's successful assisted replay; no rank or GP receipt eligibility.
select public.dk_puzzle_assisted_finish('65200000-0000-4000-8000-000000000001',repeat('a',64),repeat('b',64));
do $$begin
 assert exists(select 1 from private.dk_gp_receipts where session_id='65200000-0000-4000-8000-000000000001' and heart_clear and not eligible and result is null),'heart-only receipt';
 assert not exists(select 1 from public.dk_puzzle_scores where player=repeat('a',64) and name='HeartClearQA'),'no assisted leaderboard';
end $$;
set local role authenticated;
do $$declare r jsonb;begin
 -- A next-stage start recovers the previous heart even with no GP claim request.
 r:=public.dk_hearts('begin',null,'puzzle','65200000-0000-4000-8000-000000000002',repeat('a',64),repeat('b',64));assert r->>'reason'='ok' and (r->>'extra')::int=0 and (r->>'balance')::int=0,'continue with no second purchase';
 r:=public.dk_gp_claim('game','puzzle','65200000-0000-4000-8000-000000000001',repeat('a',64),repeat('b',64));assert (r->>'amount')::int=0,'no assisted GP';
 r:=public.dk_hearts();assert (r->>'extra')::int=0,'no duplicate return';
end $$;
reset role;
insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible) values('puzzle','65200000-0000-4000-8000-000000000002',repeat('a',64),repeat('b',64),2,true);
set local role authenticated;
do $$declare r jsonb;begin
 r:=public.dk_gp_claim('game','puzzle','65200000-0000-4000-8000-000000000002',repeat('a',64),repeat('b',64));assert (r->>'heart_returned')::boolean and (r->>'amount')::int=10,'normal clear returns heart and GP';
 r:=public.dk_hearts();assert (r->>'extra')::int=1,'purchased source preserved';
 perform public.dk_hearts('begin',null,'puzzle','65200000-0000-4000-8000-000000000003',repeat('a',64),repeat('b',64));
end $$;
reset role;
insert into public.dk_gp_ledger(user_id,event_key,kind,amount,reward_day) select '65000000-0000-4000-8000-000000000001','qa-daily-cap-'||i,'replay',2,(now() at time zone 'Asia/Seoul')::date from generate_series(1,10)i;
update public.dk_member_wallets set gp=gp+20 where user_id='65000000-0000-4000-8000-000000000001';
insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible) values('puzzle','65200000-0000-4000-8000-000000000003',repeat('a',64),repeat('b',64),2,true);
set local role authenticated;
do $$declare r jsonb;begin
 r:=public.dk_gp_claim('game','puzzle','65200000-0000-4000-8000-000000000003',repeat('a',64),repeat('b',64));assert (r->>'heart_returned')::boolean and (r->>'amount')::int=0 and r->>'reason'='daily_limit','GP cap does not block heart';
 r:=public.dk_hearts();assert (r->>'extra')::int=1,'no duplicate return after claim';
 perform public.dk_hearts('begin',null,'puzzle','65200000-0000-4000-8000-000000000004',repeat('a',64),repeat('b',64));
end $$;
reset role;
select public.dk_puzzle_assisted_finish('65200000-0000-4000-8000-000000000004',repeat('a',64),repeat('b',64));
set local role authenticated;
do $$declare r jsonb;begin
 r:=public.dk_gp_claim('game','puzzle','65200000-0000-4000-8000-000000000004',repeat('a',64),repeat('b',64));assert (r->>'heart_returned')::boolean and (r->>'amount')::int=0,'assisted claim returns heart';
 r:=public.dk_hearts();assert (r->>'extra')::int=1 and (r->>'balance')::int=30,'no repeat purchase, no assisted GP';
end $$;
reset role;
rollback;
select 'PASS purchased heart survives assisted/normal wins, next-stage reconciliation, single refund, GP cap, unverified-run rejection and client privilege isolation; fixtures rolled back' result;
