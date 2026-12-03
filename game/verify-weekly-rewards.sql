begin;
insert into auth.users(id,aud,role,email) select ('72000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,'authenticated','authenticated','weekly'||i||'@weekly-qa.invalid' from generate_series(1,3)i;
insert into auth.sessions(id,user_id,created_at,updated_at) select ('72100000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,('72000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,now(),now() from generate_series(1,3)i;
insert into public.dk_member_profiles(user_id,nickname) select id,'WeekQA'||substr(id::text,34,3) from auth.users where email like '%@weekly-qa.invalid';
-- Short, unique profile names.
insert into public.dk_member_league(user_id,enabled) select id,true from auth.users where email like '%@weekly-qa.invalid';
insert into private.dk_member_devices(player,user_id,linked_at) select repeat(i::text,64),('72000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,'2026-11-02 00:00:00+09' from generate_series(1,3)i;
insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible,verified_at,result)
select 'puzzle',('72200000-0000-4000-8000-'||lpad((u*100+n)::text,12,'0'))::uuid,repeat(u::text,64),repeat('f',64),n,true,'2026-11-02 00:00:00+09',jsonb_build_object('score',case u when 1 then 900000 when 2 then 800000 else 700000 end,'stars',3) from generate_series(1,3)u cross join generate_series(1,3)n;
insert into private.dk_heart_runs(game,session_id,user_id,source,created_at) select 'puzzle',('72200000-0000-4000-8000-'||lpad((u*100+n)::text,12,'0'))::uuid,('72000000-0000-4000-8000-'||lpad(u::text,12,'0'))::uuid,'regular','2026-11-02 00:00:00+09' from generate_series(1,3)u cross join generate_series(1,3)n;
select set_config('request.jwt.claims','{"sub":"72000000-0000-4000-8000-000000000001","role":"authenticated","session_id":"72100000-0000-4000-8000-000000000001"}',true);
do $$declare r jsonb;m jsonb;begin
 assert not has_function_privilege('authenticated','private.dk_weekly_at(text,timestamptz)','execute'),'no client-controlled time';
 assert not has_function_privilege('authenticated','private.dk_close_week(date,text,timestamptz)','execute'),'no manual closure';
 assert not has_function_privilege('anon','public.dk_weekly(text)','execute'),'guests cannot claim';
 r:=private.dk_weekly_at('puzzle','2026-11-08 23:59:59+09');assert (r->>'amount')::int=0,'no reward before Monday';
 assert not exists(select 1 from private.dk_weekly_closures where week_start='2026-11-02'),'current week never closed';
 r:=private.dk_weekly_at('puzzle','2026-11-09 00:00:00+09');assert (r->>'amount')::int=100,'first place gets 100 at boundary';
 assert (r->>'balance')::int=100,'wallet updated';
 r:=private.dk_weekly_at('puzzle','2026-11-09 00:00:01+09');assert (r->>'amount')::int=0 and r->>'reason'='already','idempotent retry';
 assert (select count(*) from public.dk_gp_ledger where user_id='72000000-0000-4000-8000-000000000001' and kind='weekly_reward')=1,'one ledger row';
end $$;
-- A late score cannot change a closed result.
update private.dk_gp_receipts set result=jsonb_build_object('score',99999999,'stars',3) where player=repeat('3',64) and game='puzzle';
select set_config('request.jwt.claims','{"sub":"72000000-0000-4000-8000-000000000002","role":"authenticated","session_id":"72100000-0000-4000-8000-000000000002"}',true);
do $$declare r jsonb;begin r:=private.dk_weekly_at('puzzle','2026-11-09 01:00:00+09');assert (r->>'amount')::int=60,'second-place frozen award';end $$;
select set_config('request.jwt.claims','{"sub":"72000000-0000-4000-8000-000000000003","role":"authenticated","session_id":"72100000-0000-4000-8000-000000000003"}',true);
do $$declare r jsonb;begin
 r:=private.dk_weekly_at(null,'2026-11-09 01:00:00+09');assert (r#>>'{games,0,previous_rank}')::int=3 and (r#>>'{games,0,reward}')::int=40,'third place frozen';
 r:=private.dk_weekly_at('puzzle','2026-11-16 00:00:00+09');assert (r->>'amount')::int=0,'old reward cannot be claimed after next Monday';
 begin perform private.dk_weekly_at('forged','2026-11-09 01:00:00+09');raise exception 'accepted unknown game';exception when raise_exception then if sqlerrm='accepted unknown game' then raise;end if;end;
end $$;
-- Distinct levels, assisted runs and other-owner heart reservations do not qualify.
update private.dk_gp_receipts set level=1 where player=repeat('1',64);
update private.dk_gp_receipts set eligible=false where player=repeat('2',64);
update private.dk_heart_runs set user_id='72000000-0000-4000-8000-000000000002' where user_id='72000000-0000-4000-8000-000000000003';
do $$begin
 assert (select qualifying from private.dk_weekly_rows('2026-11-02','puzzle') where user_id='72000000-0000-4000-8000-000000000001')=1,'repeat stage once';
 assert (select qualifying from private.dk_weekly_rows('2026-11-02','puzzle') where user_id='72000000-0000-4000-8000-000000000002')=0,'assisted excluded';
 assert (select qualifying from private.dk_weekly_rows('2026-11-02','puzzle') where user_id='72000000-0000-4000-8000-000000000003')=0,'other owner excluded';
 assert not has_table_privilege('authenticated','private.dk_weekly_results','select'),'no cross-member snapshot access';
 perform set_config('request.jwt.claims','{"sub":"72000000-0000-4000-8000-000000000003","role":"authenticated","session_id":"72100000-0000-4000-8000-999999999999"}',true);
 begin perform public.dk_weekly();raise exception 'accepted revoked session';exception when raise_exception then if sqlerrm='accepted revoked session' then raise;end if;end;
end $$;
rollback;
select 'PASS KST week boundary, frozen ranks, exact GP, idempotence, deadline, unique levels, assisted/owner/session checks; rolled back' result;
