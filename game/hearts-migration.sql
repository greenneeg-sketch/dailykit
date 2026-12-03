-- Server-owned hearts. Lock order: member wallet -> hearts -> receipt/reservation.
create table public.dk_member_hearts(
 user_id uuid primary key references auth.users(id) on delete cascade,
 regular integer not null default 5 check(regular between 0 and 5),
 extra integer not null default 0 check(extra between 0 and 1000000),
 regenerated_at timestamptz not null default now()
);
alter table public.dk_member_hearts enable row level security;
revoke all on public.dk_member_hearts from public,anon,authenticated;
grant select on public.dk_member_hearts to authenticated;
grant all on public.dk_member_hearts to service_role;
create policy hearts_read_own on public.dk_member_hearts for select to authenticated using((select auth.uid())=user_id);
create table private.dk_heart_runs(
 game text not null check(game in ('puzzle','sudoku','apple-stage','apple','challenge')),
 session_id uuid not null,user_id uuid not null references auth.users(id) on delete cascade,
 source text not null check(source in ('regular','extra')),refunded boolean not null default false,
 created_at timestamptz not null default now(),primary key(game,session_id)
);
create index dk_heart_runs_user on private.dk_heart_runs(user_id);
alter table private.dk_heart_runs enable row level security;
revoke all on private.dk_heart_runs from public,anon,authenticated;
grant all on private.dk_heart_runs to service_role;
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_kind_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_kind_check check(kind in ('checkin','first_clear','replay','streak_bonus','heart_purchase'));
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_amount_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_amount_check check((kind='checkin' and amount=20) or (kind='first_clear' and amount=10) or (kind='replay' and amount=2) or (kind='streak_bonus' and amount=100) or (kind='heart_purchase' and amount=-20));

create function private.dk_hearts_tick(p_uid uuid) returns void language plpgsql security invoker set search_path='' as $$
declare h public.dk_member_hearts;ticks integer;
begin
 insert into public.dk_member_hearts(user_id) values(p_uid) on conflict do nothing;
 select * into h from public.dk_member_hearts where user_id=p_uid for update;
 if h.regular>=5 then update public.dk_member_hearts set regenerated_at=now() where user_id=p_uid;return;end if;
 ticks:=greatest(0,floor(extract(epoch from(now()-h.regenerated_at))/900)::integer);
 if ticks>0 then
  update public.dk_member_hearts set regular=least(5,regular+ticks),regenerated_at=case when regular+ticks>=5 then now() else regenerated_at+ticks*interval '15 minutes' end where user_id=p_uid;
 end if;
end$$;
revoke all on function private.dk_hearts_tick(uuid) from public,anon,authenticated;

create function private.dk_hearts_refund(p_uid uuid,p_game text,p_sid uuid) returns boolean language plpgsql security invoker set search_path='' as $$
declare r private.dk_heart_runs;
begin
 -- Caller holds wallet lock. Receipt eligibility is checked by dk_gp_issue.
 perform private.dk_hearts_tick(p_uid);
 select * into r from private.dk_heart_runs where game=p_game and session_id=p_sid and user_id=p_uid for update;
 if not found or r.refunded then return false;end if;
 update public.dk_member_hearts set regular=case when r.source='regular' then least(5,regular+1) else regular end,extra=case when r.source='extra' then extra+1 else extra end where user_id=p_uid;
 update private.dk_heart_runs set refunded=true where game=p_game and session_id=p_sid;
 return true;
end$$;
revoke all on function private.dk_hearts_refund(uuid,text,uuid) from public,anon,authenticated;

create function private.dk_hearts_action(p_action text,p_request uuid,p_game text,p_sid uuid,p_player text,p_hash text) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();sess uuid;h public.dk_member_hearts;bal bigint;tab text;valid boolean;src text;why text:='ok';r private.dk_heart_runs;
begin
 if uid is null or auth.jwt()->>'is_anonymous'='true' then raise exception 'Sign in required';end if;
 sess:=(auth.jwt()->>'session_id')::uuid;
 if sess is null or not exists(select 1 from auth.sessions where id=sess and user_id=uid) then raise exception 'Session expired';end if;
 if not exists(select 1 from public.dk_member_profiles where user_id=uid) then raise exception 'Save your nickname first';end if;
 insert into public.dk_member_wallets(user_id) values(uid) on conflict do nothing;
 select gp into bal from public.dk_member_wallets where user_id=uid for update;
 perform private.dk_hearts_tick(uid);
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
   why:='already';
  else
   execute format('select exists(select 1 from public.%I where id=$1 and not used and created_at>=now()-interval ''10 minutes'')',tab) into valid using p_sid;
   if not valid then raise exception 'Game has already ended or expired';end if;
   if h.regular+h.extra=0 then why:='empty';
   else
    src:=case when h.regular>0 then 'regular' else 'extra' end;
    insert into private.dk_heart_runs(game,session_id,user_id,source) values(p_game,p_sid,uid,src);
    update public.dk_member_hearts set regular=regular-case when src='regular' then 1 else 0 end,extra=extra-case when src='extra' then 1 else 0 end where user_id=uid;
   end if;
  end if;
 elsif p_action<>'state' then raise exception 'Unknown action';end if;
 select * into h from public.dk_member_hearts where user_id=uid;
 return jsonb_build_object('reason',why,'regular',h.regular,'extra',h.extra,'balance',bal,'server_time',now(),'next_at',case when h.regular<5 then h.regenerated_at+interval '15 minutes' end);
end$$;
revoke all on function private.dk_hearts_action(text,uuid,text,uuid,text,text) from public,anon;
grant execute on function private.dk_hearts_action(text,uuid,text,uuid,text,text) to authenticated;
create function public.dk_hearts(p_action text default 'state',p_request uuid default null,p_game text default null,p_sid uuid default null,p_player text default null,p_hash text default null) returns jsonb language sql security invoker set search_path='' as $$ select private.dk_hearts_action(p_action,p_request,p_game,p_sid,p_player,p_hash) $$;
revoke all on function public.dk_hearts(text,uuid,text,uuid,text,text) from public,anon;
grant execute on function public.dk_hearts(text,uuid,text,uuid,text,text) to authenticated;

CREATE OR REPLACE FUNCTION private.dk_gp_issue(p_action text, p_game text, p_sid uuid, p_player text, p_hash text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid();sess uuid;today date:=(now() at time zone 'Asia/Seoul')::date;
 bal bigint;streak integer:=0;bonus integer:=0;bonus_rows integer:=0;qty integer:=0;reason text:='';event text;first boolean;counted integer;heart_returned boolean:=false;rec private.dk_gp_receipts;
begin
 if uid is null or auth.jwt()->>'is_anonymous'='true' then raise exception 'Sign in required';end if;
 sess:=(auth.jwt()->>'session_id')::uuid;
 if sess is null or not exists(select 1 from auth.sessions where id=sess and user_id=uid) then raise exception 'Session expired';end if;
 if not exists(select 1 from public.dk_member_profiles where user_id=uid) then raise exception 'Save your nickname first';end if;
 insert into public.dk_member_wallets(user_id) values(uid) on conflict do nothing;
 select gp into bal from public.dk_member_wallets where user_id=uid for update;
 if p_action='checkin' then
  event:='checkin:'||today::text;
  if exists(select 1 from public.dk_gp_ledger where user_id=uid and event_key=event) then reason:='already';
  else qty:=20;reason:='checkin';end if;
 elsif p_action='game' then
  select * into rec from private.dk_gp_receipts where game=p_game and session_id=p_sid and player=p_player and token_hash=p_hash for update;
  if not found then raise exception 'Verified receipt unavailable';end if;
  if exists(select 1 from private.dk_heart_runs where game=p_game and session_id=p_sid and user_id<>uid) then raise exception 'Game belongs to another account';end if;
  event:='game:'||p_game||':'||p_sid::text;
  if rec.claimed then reason:='already';
  elsif rec.verified_at<now()-interval '2 days' then reason:='expired';
  elsif not rec.eligible then reason:='not_qualified';
  else
   heart_returned:=private.dk_hearts_refund(uid,p_game,p_sid);
   insert into private.dk_gp_clears(user_id,game,level) values(uid,p_game,rec.level) on conflict do nothing;
   get diagnostics counted=row_count;first:=counted=1;
   if first then qty:=10;reason:='first_clear';
   else
    select coalesce(sum(amount),0) into counted from public.dk_gp_ledger where user_id=uid and reward_day=today and kind='replay';
    if counted>=20 then reason:='daily_limit';else qty:=2;reason:='replay';end if;
   end if;
   update private.dk_gp_receipts set claimed=true where game=p_game and session_id=p_sid;
  end if;
 else raise exception 'Unknown reward';end if;
 if qty>0 then
  insert into public.dk_gp_ledger(user_id,event_key,kind,game,level,amount,reward_day) values(uid,event,reason,case when p_action='game' then p_game end,case when p_action='game' then rec.level end,qty,today);
  update public.dk_member_wallets set gp=gp+qty where user_id=uid returning gp into bal;
 end if;
 if p_action='checkin' then
  select count(*)::integer into streak from (
   select reward_day,row_number() over(order by reward_day desc)::integer as n
   from public.dk_gp_ledger where user_id=uid and kind='checkin' and reward_day<=today
  ) d where reward_day=today-(n-1);
  if streak>0 and streak%7=0 then
   insert into public.dk_gp_ledger(user_id,event_key,kind,amount,reward_day)
   values(uid,'streak7:'||today::text,'streak_bonus',100,today) on conflict(user_id,event_key) do nothing;
   get diagnostics bonus_rows=row_count;
   if bonus_rows=1 then bonus:=100;update public.dk_member_wallets set gp=gp+100 where user_id=uid returning gp into bal;end if;
  end if;
 end if;
 return jsonb_build_object('heart_returned',heart_returned,'amount',qty+bonus,'base_amount',qty,'bonus',bonus,'streak',streak,'reason',reason,'balance',bal,'day',today);
end;$function$
;

