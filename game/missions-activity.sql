-- Account activity and daily missions; all writes and progress checks are server-owned.
alter table private.dk_heart_runs add column refunded_at timestamptz;
create function private.dk_stamp_heart_return() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.refunded and not old.refunded then new.refunded_at:=now();end if;
 return new;
end $$;
revoke all on function private.dk_stamp_heart_return() from public,anon,authenticated;
create trigger dk_stamp_heart_return before update of refunded on private.dk_heart_runs for each row execute function private.dk_stamp_heart_return();

alter table public.dk_gp_ledger drop constraint dk_gp_ledger_kind_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_kind_check check(kind in ('checkin','first_clear','replay','streak_bonus','heart_purchase','style_purchase','mission_reward'));
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_amount_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_amount_check check(
 (kind='checkin' and amount=20) or (kind='first_clear' and amount=10) or (kind='replay' and amount=2) or (kind='streak_bonus' and amount=100)
 or (kind='heart_purchase' and amount=-20) or (kind='style_purchase' and amount in (-60,-120,-200)) or (kind='mission_reward' and amount in (5,10)));

create function private.dk_mission_list(p_uid uuid,p_day date) returns jsonb language sql security invoker set search_path='' as $$
 with clears as (
  select distinct g.game,case when g.game in ('puzzle','sudoku') then g.level::text else g.session_id::text end clear_key
  from private.dk_heart_runs h join private.dk_gp_receipts g using(game,session_id)
  where h.user_id=p_uid and g.eligible and g.verified_at>=p_day::timestamp at time zone 'Asia/Seoul'
   and g.verified_at<(p_day+1)::timestamp at time zone 'Asia/Seoul'
 ), specs(id,game,target,reward,ord) as (
  values ('puzzle_three','puzzle',3,10,1),('daily_pick',case when (p_day-date '2026-01-01')%2=0 then 'sudoku' else 'apple-stage' end,1,5,2),('five_clears','all',5,10,3)
 ) select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'game',s.game,'target',s.target,'reward',s.reward,
  'progress',least(s.target,(select count(*) from clears c where s.game='all' or c.game=s.game)),
  'claimed',exists(select 1 from public.dk_gp_ledger l where l.user_id=p_uid and l.event_key='mission:v1:'||p_day||':'||s.id)) order by ord),'[]'::jsonb) from specs s;
$$;
revoke all on function private.dk_mission_list(uuid,date) from public,anon,authenticated;

create function private.dk_missions(p_claim text) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();sess uuid;today date:=(now() at time zone 'Asia/Seoul')::date;bal bigint;items jsonb;m jsonb;qty int:=0;rows_added int;why text:='ok';
begin
 if uid is null or auth.jwt()->>'is_anonymous'='true' then raise exception 'Sign in required';end if;
 sess:=(auth.jwt()->>'session_id')::uuid;
 if sess is null or not exists(select 1 from auth.sessions where id=sess and user_id=uid) then raise exception 'Session expired';end if;
 if not exists(select 1 from public.dk_member_profiles where user_id=uid) then raise exception 'Save your nickname first';end if;
 insert into public.dk_member_wallets(user_id) values(uid) on conflict do nothing;
 select gp into bal from public.dk_member_wallets where user_id=uid for update;
 items:=private.dk_mission_list(uid,today);
 if p_claim is not null then
  select x into m from jsonb_array_elements(items) x where x->>'id'=p_claim;
  if m is null then raise exception 'Unknown mission';end if;
  if (m->>'claimed')::boolean then why:='already';
  elsif (m->>'progress')::int<(m->>'target')::int then why:='not_ready';
  else
   insert into public.dk_gp_ledger(user_id,event_key,kind,game,amount,reward_day)
   values(uid,'mission:v1:'||today||':'||p_claim,'mission_reward',m->>'game',(m->>'reward')::int,today) on conflict(user_id,event_key) do nothing;
   get diagnostics rows_added=row_count;
   if rows_added=1 then qty:=(m->>'reward')::int;update public.dk_member_wallets set gp=gp+qty where user_id=uid returning gp into bal;why:='claimed';else why:='already';end if;
  end if;
 end if;
 return jsonb_build_object('day',today,'reset_at',(today+1)::timestamp at time zone 'Asia/Seoul','server_time',now(),'balance',bal,'amount',qty,'reason',why,'missions',private.dk_mission_list(uid,today));
end $$;
revoke all on function private.dk_missions(text) from public,anon;
grant execute on function private.dk_missions(text) to authenticated;
create function public.dk_missions(p_claim text default null) returns jsonb language sql security invoker set search_path='' as $$select private.dk_missions(p_claim)$$;
revoke all on function public.dk_missions(text) from public,anon;
grant execute on function public.dk_missions(text) to authenticated;

create function private.dk_member_activity(p_kind text,p_before timestamptz,p_key text,p_limit int) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();sess uuid;outcome jsonb;n int:=least(50,greatest(1,coalesce(p_limit,25)));
begin
 if uid is null or auth.jwt()->>'is_anonymous'='true' then raise exception 'Sign in required';end if;
 sess:=(auth.jwt()->>'session_id')::uuid;
 if sess is null or not exists(select 1 from auth.sessions where id=sess and user_id=uid) then raise exception 'Session expired';end if;
 if p_kind not in ('all','gp','hearts') or p_kind is null then raise exception 'Invalid filter';end if;
 if (p_before is null)<>(p_key is null) or (p_key is not null and p_key!~'^[a-f0-9]{32}$') then raise exception 'Invalid cursor';end if;
 with heart_rows as (
  select h.*,g.verified_at,coalesce(ps.level,ss.level,nullif(g.level,0)) level
  from private.dk_heart_runs h left join private.dk_gp_receipts g using(game,session_id)
  left join public.dk_puzzle_sessions ps on h.game='puzzle' and ps.id=h.session_id
  left join public.dk_sudoku_sessions ss on h.game='sudoku' and ss.id=h.session_id where h.user_id=uid
 ), events as (
  select md5('gp:'||id) key,created_at occurred_at,kind,game,level,amount gp,case when kind='heart_purchase' then 1 else 0 end hearts,case when kind='heart_purchase' then 'extra' end source,false estimated
  from public.dk_gp_ledger where user_id=uid
  union all
  select md5(game||':'||session_id||':spend'),created_at,'heart_spend',game,level,0,-1,source,false from heart_rows
  union all
  select md5(game||':'||session_id||':return'),coalesce(refunded_at,verified_at,created_at),'heart_return',game,level,0,1,source,refunded_at is null from heart_rows where refunded
 ), filtered as (
  select * from events where (p_kind='all' or p_kind='gp' and gp<>0 or p_kind='hearts' and hearts<>0)
  and (p_before is null or (occurred_at,key)<(p_before,p_key)) order by occurred_at desc,key desc limit n+1
 ), page as (select * from filtered order by occurred_at desc,key desc limit n)
 select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(p) order by occurred_at desc,key desc) from page p),'[]'::jsonb),
 'next',case when (select count(*) from filtered)>n then (select jsonb_build_object('at',occurred_at,'key',key) from page order by occurred_at,key limit 1) else null end) into outcome;
 return outcome;
end $$;
revoke all on function private.dk_member_activity(text,timestamptz,text,int) from public,anon;
grant execute on function private.dk_member_activity(text,timestamptz,text,int) to authenticated;
create function public.dk_member_activity(p_kind text default 'all',p_before timestamptz default null,p_key text default null,p_limit int default 25) returns jsonb language sql security invoker set search_path='' as $$select private.dk_member_activity(p_kind,p_before,p_key,p_limit)$$;
revoke all on function public.dk_member_activity(text,timestamptz,text,int) from public,anon;
grant execute on function public.dk_member_activity(text,timestamptz,text,int) to authenticated;
