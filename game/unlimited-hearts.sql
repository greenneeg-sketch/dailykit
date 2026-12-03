create table private.dk_member_passes(user_id uuid primary key references auth.users(id) on delete cascade,m15 int not null default 0 check(m15 between 0 and 999999),m30 int not null default 0 check(m30 between 0 and 999999),m45 int not null default 0 check(m45 between 0 and 999999),m60 int not null default 0 check(m60 between 0 and 999999),active_until timestamptz);
create table private.dk_pass_events(user_id uuid not null references auth.users(id) on delete cascade,event_key text not null,kind text not null check(kind in('purchase','use','reward')),minutes int not null check(minutes in(15,30,45,60)),source text not null,created_at timestamptz not null default now(),primary key(user_id,event_key));
create index dk_pass_history on private.dk_pass_events(user_id,created_at desc);
alter table private.dk_member_passes enable row level security;alter table private.dk_pass_events enable row level security;
revoke all on private.dk_member_passes,private.dk_pass_events from public,anon,authenticated;grant all on private.dk_member_passes,private.dk_pass_events to service_role;
alter table private.dk_heart_runs drop constraint dk_heart_runs_source_check;
alter table private.dk_heart_runs add constraint dk_heart_runs_source_check check(source in('regular','extra','unlimited'));
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_kind_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_kind_check check(kind in('checkin','first_clear','replay','streak_bonus','heart_purchase','style_purchase','mission_reward','weekly_reward','pass_purchase'));
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_amount_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_amount_check check((kind='checkin' and amount=20) or(kind='first_clear' and amount=10) or(kind='replay' and amount=2) or(kind='streak_bonus' and amount=100) or(kind='heart_purchase' and amount=-20) or(kind='style_purchase' and amount in(-60,-120,-200)) or(kind='mission_reward' and amount in(5,10)) or(kind='weekly_reward' and amount in(10,20,40,60,100)) or(kind='pass_purchase' and amount in(-40,-70,-100,-130)));
create function private.dk_pass_rewards(p_uid uuid,p_day date) returns jsonb language sql security invoker set search_path='' as $$
 with daily as(select count(*) filter(where (m->>'progress')::int>=(m->>'target')::int)::int done from jsonb_array_elements(private.dk_mission_list(p_uid,p_day))m),
 levels as(select count(distinct level)::int done from(
 select x.level from public.dk_puzzle_scores x join private.dk_member_devices d on d.player=x.player where d.user_id=p_uid
 union select r.level from private.dk_gp_receipts r join private.dk_heart_runs h using(game,session_id) where h.user_id=p_uid and r.game='puzzle' and(r.heart_clear or r.eligible and exists(select 1 from public.dk_puzzle_scores s where s.player=r.player and s.level=r.level)))v where level between 1 and 600),
 bonuses as(select reward_day from public.dk_gp_ledger where user_id=p_uid and kind='streak_bonus'),
 available as(select count(*)::int n from bonuses b where not exists(select 1 from private.dk_pass_events e where e.user_id=p_uid and e.event_key='reward:streak:'||b.reward_day)),
 anchor as(select case when exists(select 1 from public.dk_gp_ledger where user_id=p_uid and kind='checkin' and reward_day=p_day) then p_day else p_day-1 end as anchor_day),
 streak as(select count(*)::int n from(select reward_day,row_number() over(order by reward_day desc)::int n from public.dk_gp_ledger where user_id=p_uid and kind='checkin' and reward_day<=(select anchor_day from anchor))d where reward_day=(select anchor_day from anchor)-(n-1)),
 specs(id,minutes,progress,target,available,event,ord) as(
 select 'daily',15,done,3,case when done=3 then 1 else 0 end,'reward:daily:'||p_day,1 from daily
 union all select 'streak',15,case when s.n>0 and s.n%7=0 then 7 else s.n%7 end,7,a.n,null,2 from streak s,available a
 union all select 'levels30',30,least(done,30),30,case when done>=30 then 1 else 0 end,'reward:levels30',3 from levels
 union all select 'levels100',45,least(done,100),100,case when done>=100 then 1 else 0 end,'reward:levels100',4 from levels
 union all select 'levels300',60,least(done,300),300,case when done>=300 then 1 else 0 end,'reward:levels300',5 from levels)
 select jsonb_agg(jsonb_build_object('id',s.id,'minutes',s.minutes,'progress',s.progress,'target',s.target,'available',s.available,'claimed',case when s.id='streak' then s.available=0 and exists(select 1 from bonuses) else exists(select 1 from private.dk_pass_events e where e.user_id=p_uid and e.event_key=s.event) end) order by ord) from specs s;
$$;
revoke all on function private.dk_pass_rewards(uuid,date) from public,anon,authenticated;
create function private.dk_passes(p_action text,p_minutes int,p_request uuid,p_reward text) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();sess uuid;today date:=(now() at time zone 'Asia/Seoul')::date;bal bigint;bag private.dk_member_passes;ev private.dk_pass_events;qty int;cost int;mins int:=p_minutes;event text;why text:='ok';gift jsonb;added int:=0;
begin
 if uid is null or auth.jwt()->>'is_anonymous'='true' then raise exception 'Sign in required';end if;
 sess:=(auth.jwt()->>'session_id')::uuid;if sess is null or not exists(select 1 from auth.sessions where id=sess and user_id=uid) then raise exception 'Session expired';end if;
 if not exists(select 1 from public.dk_member_profiles where user_id=uid) then raise exception 'Save your nickname first';end if;
 insert into public.dk_member_wallets(user_id) values(uid) on conflict do nothing;select gp into bal from public.dk_member_wallets where user_id=uid for update;
 insert into private.dk_member_passes(user_id) values(uid) on conflict do nothing;select * into bag from private.dk_member_passes where user_id=uid;
 if p_action in('buy','use') then
  if mins is null or mins not in(15,30,45,60) or p_request is null then raise exception 'Invalid pass or request';end if;
  event:='request:'||p_request;select * into ev from private.dk_pass_events where user_id=uid and event_key=event;
  if found then
   if ev.minutes<>mins or ev.kind<>(case p_action when 'buy' then 'purchase' else 'use' end) then raise exception 'Request does not match';end if;why:='already';
  else
   qty:=case mins when 15 then bag.m15 when 30 then bag.m30 when 45 then bag.m45 else bag.m60 end;cost:=case mins when 15 then 40 when 30 then 70 when 45 then 100 else 130 end;
   if p_action='buy' then
    if qty>=999999 then why:='limit';elsif bal<cost then why:='insufficient_gp';else
     insert into public.dk_gp_ledger(user_id,event_key,kind,amount,reward_day) values(uid,'pass:'||p_request,'pass_purchase',-cost,today);
     update public.dk_member_wallets set gp=gp-cost where user_id=uid returning gp into bal;added:=1;why:='purchased';
    end if;
   elsif qty<1 then why:='empty';else
    update private.dk_member_passes set active_until=greatest(coalesce(active_until,now()),now())+make_interval(mins=>mins) where user_id=uid;added:=-1;why:='activated';
   end if;
   if added<>0 then insert into private.dk_pass_events values(uid,event,case when p_action='buy' then 'purchase' else 'use' end,mins,case when p_action='buy' then 'gp' else 'inventory' end,now());end if;
  end if;
 elsif p_action='reward' then
  select x into gift from jsonb_array_elements(private.dk_pass_rewards(uid,today))x where x->>'id'=p_reward;if gift is null then raise exception 'Unknown reward';end if;mins:=(gift->>'minutes')::int;
  if (gift->>'claimed')::bool then why:='already';elsif (gift->>'available')::int<1 then why:='not_ready';else
   qty:=case mins when 15 then bag.m15 when 30 then bag.m30 when 45 then bag.m45 else bag.m60 end;
   if qty+(gift->>'available')::int>999999 then why:='limit';else
    if p_reward='streak' then
     insert into private.dk_pass_events(user_id,event_key,kind,minutes,source)
     select uid,'reward:streak:'||reward_day,'reward',15,'streak' from public.dk_gp_ledger where user_id=uid and kind='streak_bonus' on conflict do nothing;
    else
     event:=case when p_reward='daily' then 'reward:daily:'||today else 'reward:'||p_reward end;
     insert into private.dk_pass_events values(uid,event,'reward',mins,p_reward,now()) on conflict do nothing;
    end if;
    get diagnostics added=row_count;why:=case when added>0 then 'claimed' else 'already' end;
   end if;
  end if;
 elsif p_action is distinct from 'state' then raise exception 'Unknown action';end if;
 if added<>0 then update private.dk_member_passes set m15=m15+case when mins=15 then added else 0 end,m30=m30+case when mins=30 then added else 0 end,m45=m45+case when mins=45 then added else 0 end,m60=m60+case when mins=60 then added else 0 end where user_id=uid;end if;
 select * into bag from private.dk_member_passes where user_id=uid;
 return jsonb_build_object('reason',why,'added',added,'minutes',mins,'balance',bal,'server_time',now(),'day',today,'active_until',bag.active_until,'inventory',jsonb_build_array(jsonb_build_object('minutes',15,'price',40,'owned',bag.m15),jsonb_build_object('minutes',30,'price',70,'owned',bag.m30),jsonb_build_object('minutes',45,'price',100,'owned',bag.m45),jsonb_build_object('minutes',60,'price',130,'owned',bag.m60)),'rewards',private.dk_pass_rewards(uid,today),'history',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'minutes',minutes,'source',source,'created_at',created_at) order by created_at desc,event_key) from(select * from private.dk_pass_events where user_id=uid order by created_at desc,event_key limit 20)h),'[]'::jsonb));
end $$;
revoke all on function private.dk_passes(text,int,uuid,text) from public,anon;grant execute on function private.dk_passes(text,int,uuid,text) to authenticated;
create function public.dk_passes(p_action text default 'state',p_minutes int default null,p_request uuid default null,p_reward text default null) returns jsonb language sql security invoker set search_path='' as $$select private.dk_passes(p_action,p_minutes,p_request,p_reward)$$;
revoke all on function public.dk_passes(text,int,uuid,text) from public,anon;grant execute on function public.dk_passes(text,int,uuid,text) to authenticated;

CREATE OR REPLACE FUNCTION private.dk_hearts_refund(p_uid uuid, p_game text, p_sid uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r private.dk_heart_runs;
begin
 -- Caller holds wallet lock; only server-verified clears may return a heart.
 if not exists(select 1 from private.dk_gp_receipts where game=p_game and session_id=p_sid and (eligible or heart_clear)) then return false;end if;
 perform private.dk_hearts_tick(p_uid);
 select * into r from private.dk_heart_runs where game=p_game and session_id=p_sid and user_id=p_uid for update;
 if not found or r.refunded or r.source='unlimited' then return false;end if;
 update public.dk_member_hearts set regular=case when r.source='regular' then least(5,regular+1) else regular end,extra=case when r.source='extra' then extra+1 else extra end where user_id=p_uid;
 update private.dk_heart_runs set refunded=true where game=p_game and session_id=p_sid;
 return true;
end$function$;
CREATE OR REPLACE FUNCTION private.dk_hearts_reconcile(p_uid uuid)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r record;
begin
 -- Called only while the account wallet is locked.
 for r in select h.game,h.session_id from private.dk_heart_runs h join private.dk_gp_receipts g using(game,session_id)
 where h.user_id=p_uid and h.source<>'unlimited' and not h.refunded and (g.eligible or g.heart_clear)
 order by h.created_at,h.game,h.session_id loop
  perform private.dk_hearts_refund(p_uid,r.game,r.session_id);
 end loop;
end $function$;
CREATE OR REPLACE FUNCTION private.dk_hearts_action(p_action text, p_request uuid, p_game text, p_sid uuid, p_player text, p_hash text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid();sess uuid;h public.dk_member_hearts;bal bigint;tab text;valid boolean;src text;why text:='ok';r private.dk_heart_runs;
begin
 if uid is null or auth.jwt()->>'is_anonymous'='true' then raise exception 'Sign in required';end if;
 sess:=(auth.jwt()->>'session_id')::uuid;
 if sess is null or not exists(select 1 from auth.sessions where id=sess and user_id=uid) then raise exception 'Session expired';end if;
 if not exists(select 1 from public.dk_member_profiles where user_id=uid) then raise exception 'Save your nickname first';end if;
 insert into public.dk_member_wallets(user_id) values(uid) on conflict do nothing;
 select gp into bal from public.dk_member_wallets where user_id=uid for update;
 perform private.dk_hearts_tick(uid);
 perform private.dk_hearts_reconcile(uid);
 select * into h from public.dk_member_hearts where user_id=uid;
 if p_action='buy' then
  if p_request is null then raise exception 'Request ID required';end if;
  if exists(select 1 from public.dk_gp_ledger where user_id=uid and event_key='heart:'||p_request) then why:='already';
  elsif bal<20 then why:='insufficient_gp';
  elsif h.extra>=999999 then why:='limit';
  else
   insert into public.dk_gp_ledger(user_id,event_key,kind,amount,reward_day) values(uid,'heart:'||p_request,'heart_purchase',-20,(now() at time zone 'Asia/Seoul')::date);
   update public.dk_member_wallets set gp=gp-20 where user_id=uid returning gp into bal;
   update public.dk_member_hearts set extra=extra+1 where user_id=uid;
  end if;
 elsif p_action='begin' then
  tab:=case p_game when 'puzzle' then 'dk_puzzle_sessions' when 'sudoku' then 'dk_sudoku_sessions' when 'apple-stage' then 'dk_apple_stage_sessions' when 'apple' then 'dk_apple_sessions' when 'challenge' then 'dk_game_sessions' end;
  if tab is null or p_sid is null or p_player is null or p_hash is null then raise exception 'Invalid game';end if;
  -- A game capability is required; clients cannot spend/refund against invented runs.
  execute format('select exists(select 1 from public.%I where id=$1 and player=$2 and token_hash=$3)',tab) into valid using p_sid,p_player,p_hash;
  if not valid then raise exception 'Invalid game proof';end if;
  select * into r from private.dk_heart_runs where game=p_game and session_id=p_sid;
  if found then
   if r.user_id<>uid then raise exception 'Game belongs to another account';end if;
   why:='already';src:=r.source;
  else
   execute format('select exists(select 1 from public.%I where id=$1 and not used and created_at>=now()-interval ''10 minutes'')',tab) into valid using p_sid;
   if not valid then raise exception 'Game has already ended or expired';end if;
   if exists(select 1 from private.dk_member_passes where user_id=uid and active_until>now()) then
    src:='unlimited';insert into private.dk_heart_runs(game,session_id,user_id,source) values(p_game,p_sid,uid,src);why:='unlimited';
   elsif h.regular+h.extra=0 then why:='empty';
   else
    src:=case when h.regular>0 then 'regular' else 'extra' end;
    insert into private.dk_heart_runs(game,session_id,user_id,source) values(p_game,p_sid,uid,src);
    update public.dk_member_hearts set regular=regular-case when src='regular' then 1 else 0 end,extra=extra-case when src='extra' then 1 else 0 end where user_id=uid;
   end if;
  end if;
 elsif p_action<>'state' then raise exception 'Unknown action';end if;
 select * into h from public.dk_member_hearts where user_id=uid;
 return jsonb_build_object('unlimited_until',(select active_until from private.dk_member_passes where user_id=uid),'run_source',src,'reason',why,'regular',h.regular,'extra',h.extra,'balance',bal,'server_time',now(),'next_at',case when h.regular<5 then h.regenerated_at+interval '15 minutes' end);
end$function$;
CREATE OR REPLACE FUNCTION private.dk_member_activity(p_kind text, p_before timestamp with time zone, p_key text, p_limit integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  select md5('gp:'||id) key,created_at occurred_at,kind,game,level,amount gp,case when kind='heart_purchase' then 1 else 0 end hearts,case when kind='heart_purchase' then 'extra' end source,false estimated,case when kind='pass_purchase' then case -amount when 40 then 15 when 70 then 30 when 100 then 45 when 130 then 60 end end minutes
  from public.dk_gp_ledger where user_id=uid
  union all
  select md5(game||':'||session_id||':spend'),created_at,case when source='unlimited' then 'heart_unlimited' else 'heart_spend' end,game,level,0,case when source='unlimited' then 0 else -1 end,source,false,null::int from heart_rows
  union all
  select md5(game||':'||session_id||':return'),coalesce(refunded_at,verified_at,created_at),'heart_return',game,level,0,1,source,refunded_at is null,null::int from heart_rows where refunded and source<>'unlimited'
  union all
  select md5('pass:'||event_key),created_at,case when kind='use' then 'pass_use' else 'pass_reward' end,null,null,0,0,source,false,minutes from private.dk_pass_events where user_id=uid and kind in('use','reward')
 ), filtered as (
  select * from events where (p_kind='all' or p_kind='gp' and gp<>0 or p_kind='hearts' and (hearts<>0 or minutes is not null or source='unlimited'))
  and (p_before is null or (occurred_at,key)<(p_before,p_key)) order by occurred_at desc,key desc limit n+1
 ), page as (select * from filtered order by occurred_at desc,key desc limit n)
 select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(p) order by occurred_at desc,key desc) from page p),'[]'::jsonb),
 'next',case when (select count(*) from filtered)>n then (select jsonb_build_object('at',occurred_at,'key',key) from page order by occurred_at,key limit 1) else null end) into outcome;
 return outcome;
end $function$;