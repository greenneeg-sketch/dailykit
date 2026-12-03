begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values('71000000-0000-4000-8000-000000000001','authenticated','authenticated','mission-qa@example.invalid',now(),now()),('71000000-0000-4000-8000-000000000002','authenticated','authenticated','mission-other@example.invalid',now(),now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('71100000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001',now(),now()),('71100000-0000-4000-8000-000000000002','71000000-0000-4000-8000-000000000002',now(),now());
insert into public.dk_member_profiles(user_id,nickname) values('71000000-0000-4000-8000-000000000001','Mission QA'),('71000000-0000-4000-8000-000000000002','Mission QA2');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"71000000-0000-4000-8000-000000000001","role":"authenticated","session_id":"71100000-0000-4000-8000-000000000001"}',true);
do $$declare r jsonb;begin
 r:=public.dk_missions('puzzle_three');assert r->>'reason'='not_ready' and (r->>'balance')::int=0,'no premature claim';
 assert jsonb_array_length(r->'missions')=3,'three missions';
 assert not has_function_privilege('anon','public.dk_missions(text)','execute'),'guest cannot claim';
 assert not has_function_privilege('authenticated','private.dk_mission_list(uuid,date)','execute'),'no cross-user progress helper';
 assert not has_table_privilege('authenticated','public.dk_gp_ledger','insert'),'no client ledger writer';
 begin perform public.dk_missions('invented');raise exception 'accepted forged mission';exception when raise_exception then if sqlerrm='accepted forged mission' then raise;end if;end;
end $$;
reset role;
-- Excluded runs: yesterday just before Korea midnight, next midnight, assisted and another owner.
insert into private.dk_heart_runs(game,session_id,user_id,source) select 'puzzle',('71200000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,case when i=4 then '71000000-0000-4000-8000-000000000002'::uuid else '71000000-0000-4000-8000-000000000001'::uuid end,'regular' from generate_series(1,4)i;
insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible,heart_clear,verified_at)
 select 'puzzle',('71200000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,repeat('a',64),repeat('b',64),10+i,i<>3,i=3,
 case i when 1 then ((now() at time zone 'Asia/Seoul')::date)::timestamp at time zone 'Asia/Seoul'-interval '1 millisecond'
 when 2 then (((now() at time zone 'Asia/Seoul')::date)+1)::timestamp at time zone 'Asia/Seoul' else now() end from generate_series(1,4)i;
set local role authenticated;
do $$declare r jsonb;begin r:=public.dk_missions();assert (r#>>'{missions,0,progress}')::int=0,'Korea day boundary, assisted and other user excluded';end $$;
reset role;
-- First valid puzzle run is exactly at Korea midnight; the same level twice counts once.
insert into private.dk_heart_runs(game,session_id,user_id,source)
 select case when i<=8 then 'puzzle' when i=9 then 'sudoku' else 'apple-stage' end,('71200000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,'71000000-0000-4000-8000-000000000001','extra' from generate_series(5,10)i;
insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible,verified_at)
 select case when i<=8 then 'puzzle' when i=9 then 'sudoku' else 'apple-stage' end,('71200000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,repeat('a',64),repeat('b',64),case when i<=6 then 1 when i=7 then 2 when i=8 then 3 when i=9 then 1 else 0 end,true,
 case when i=5 then ((now() at time zone 'Asia/Seoul')::date)::timestamp at time zone 'Asia/Seoul' else now() end from generate_series(5,10)i;
update private.dk_heart_runs set refunded=true where session_id='71200000-0000-4000-8000-000000000005';
-- Simulate an imported historical refund with no exact refund timestamp.
insert into private.dk_heart_runs(game,session_id,user_id,source,refunded) values('puzzle','71200000-0000-4000-8000-000000000011','71000000-0000-4000-8000-000000000001','regular',true);
set local role authenticated;
do $$declare r jsonb;m jsonb;id text;total int:=0;begin
 r:=public.dk_missions();assert (r#>>'{missions,0,progress}')::int=3,'three unique puzzle levels';assert (r#>>'{missions,2,progress}')::int=5,'combined five with duplicate level excluded';
 for id in select x->>'id' from jsonb_array_elements(r->'missions') x loop
  m:=public.dk_missions(id);total:=total+(m->>'amount')::int;
  assert (public.dk_missions(id)->>'amount')::int=0,'idempotent claim';
 end loop;
 assert total=25 and (m->>'balance')::int=25,'daily total exactly 25 GP';
 r:=public.dk_hearts('buy','71300000-0000-4000-8000-000000000001');assert (r->>'balance')::int=5,'existing heart purchase unchanged';
end $$;
reset role;
do $$begin assert (select refunded_at is not null from private.dk_heart_runs where session_id='71200000-0000-4000-8000-000000000005'),'exact refund time recorded';end $$;
set local role authenticated;
do $$declare r jsonb;c jsonb:=null;row jsonb;seen text[]:='{}';pages int:=0;historical bool:=false;begin
 loop
  r:=public.dk_member_activity('all',(c->>'at')::timestamptz,c->>'key',2);pages:=pages+1;
  for row in select x from jsonb_array_elements(r->'items') x loop
   assert not (row->>'key'=any(seen)),'no pagination duplicates';seen:=array_append(seen,row->>'key');
   assert not row?'user_id' and not row?'session_id' and not row?'token_hash' and not row?'player','no private identifiers';
   if (row->>'estimated')::boolean then historical:=true;end if;
  end loop;
  c:=r->'next';exit when c='null'::jsonb or c is null;assert pages<30,'pagination terminates';
 end loop;
 assert cardinality(seen)=24,'4 GP + 10 own reservations + 10 reconciled returns; other owner excluded';
 assert historical,'historical refunds labelled';
 r:=public.dk_member_activity('hearts');for row in select x from jsonb_array_elements(r->'items') x loop assert (row->>'hearts')::int<>0,'heart filter';end loop;
 r:=public.dk_member_activity('gp');assert jsonb_array_length(r->'items')=4,'GP filter';
 begin perform public.dk_member_activity('all',now(),'not-a-cursor',25);raise exception 'accepted bad cursor';exception when raise_exception then if sqlerrm='accepted bad cursor' then raise;end if;end;
 perform set_config('request.jwt.claims','{"sub":"71000000-0000-4000-8000-000000000002","role":"authenticated","session_id":"71100000-0000-4000-8000-000000000002"}',true);
 r:=public.dk_missions();assert (r#>>'{missions,0,progress}')::int=1 and (r->>'balance')::int=0,'other owner has own progress/balance';
 r:=public.dk_member_activity();assert jsonb_array_length(r->'items')=1,'other owner sees one own event';
 perform set_config('request.jwt.claims','{"sub":"71000000-0000-4000-8000-000000000001","role":"authenticated","session_id":"71100000-0000-4000-8000-999999999999"}',true);
 begin perform public.dk_missions();raise exception 'accepted revoked session';exception when raise_exception then if sqlerrm='accepted revoked session' then raise;end if;end;
end $$;
reset role;
rollback;
select 'PASS mission prerequisites, 25 GP total, claim retries, midnight boundaries, unique levels, assisted exclusion, owner isolation, private activity pagination/filters, refund time, revoked sessions; all fixtures rolled back' result;
