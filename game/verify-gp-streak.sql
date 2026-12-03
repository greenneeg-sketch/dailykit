begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) select ('40000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,'authenticated','authenticated','streak-qa-'||i||'@example.invalid',now(),now() from generate_series(1,4)i;
insert into auth.sessions(id,user_id,created_at,updated_at) select ('50000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,('40000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,now(),now() from generate_series(1,4)i;
insert into public.dk_member_profiles(user_id,nickname) select ('40000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,'Streak QA '||i from generate_series(1,4)i;
insert into public.dk_gp_ledger(user_id,event_key,kind,amount,reward_day)
select ('40000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,'checkin:'||((now() at time zone 'Asia/Seoul')::date-d)::text,'checkin',20,(now() at time zone 'Asia/Seoul')::date-d
from generate_series(1,4)i cross join generate_series(0,13)d where (i=1 and d between 1 and 6) or (i=2 and d between 2 and 7) or (i=3 and d between 1 and 13) or (i=4 and d between 0 and 6);
insert into public.dk_gp_ledger(user_id,event_key,kind,amount,reward_day) values('40000000-0000-4000-8000-000000000003','streak7:'||((now() at time zone 'Asia/Seoul')::date-7)::text,'streak_bonus',100,(now() at time zone 'Asia/Seoul')::date-7);
insert into public.dk_member_wallets(user_id,gp) select user_id,sum(amount) from public.dk_gp_ledger where user_id::text like '40000000-%' group by user_id;
set local role authenticated;
do $$declare i integer;r jsonb;s jsonb;expected integer;uid uuid;begin
 for i in 1..4 loop
  uid:=('40000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',uid,'role','authenticated','session_id','50000000-0000-4000-8000-'||lpad(i::text,12,'0'))::text,true);
  s:=public.dk_gp_state();if i=2 and (s->>'streak')::int<>0 then raise exception 'Missed day not reset';end if;
  r:=public.dk_gp_claim('checkin');expected:=case i when 1 then 120 when 2 then 20 when 3 then 120 else 100 end;
  if (r->>'amount')::int<>expected then raise exception 'Incorrect reward %: %',i,r;end if;
  if (r->>'streak')::int<>(case i when 1 then 7 when 2 then 1 when 3 then 14 else 7 end) then raise exception 'Incorrect streak %: %',i,r;end if;
  if (select sum(amount) from public.dk_gp_ledger where user_id=uid)<>(r->>'balance')::bigint then raise exception 'Ledger balance mismatch';end if;
  s:=public.dk_gp_claim('checkin');if (s->>'amount')::int<>0 or s->>'balance'<>r->>'balance' then raise exception 'Duplicate bonus';end if;
  s:=public.dk_gp_state();if not (s->>'checked')::boolean or (s->>'streak')::int<>(r->>'streak')::int then raise exception 'State incorrect';end if;
 end loop;
end$$;
rollback;
select 'PASS seventh-day +120, missed-day reset, fourteenth-day repeat bonus, existing check-in bonus catch-up, duplicate rejection and exact ledger totals; fixtures rolled back' as result;
