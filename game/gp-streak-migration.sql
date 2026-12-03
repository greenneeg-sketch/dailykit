-- Seven-day bonus uses the same wallet lock/transaction as daily check-in.
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_kind_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_kind_check check(kind in ('checkin','first_clear','replay','streak_bonus'));
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_amount_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_amount_check check((kind='checkin' and amount=20) or (kind='first_clear' and amount=10) or (kind='replay' and amount=2) or (kind='streak_bonus' and amount=100));
CREATE OR REPLACE FUNCTION private.dk_gp_issue(p_action text, p_game text, p_sid uuid, p_player text, p_hash text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid();sess uuid;today date:=(now() at time zone 'Asia/Seoul')::date;
 bal bigint;streak integer:=0;bonus integer:=0;bonus_rows integer:=0;qty integer:=0;reason text:='';event text;first boolean;counted integer;rec private.dk_gp_receipts;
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
  event:='game:'||p_game||':'||p_sid::text;
  if rec.claimed then reason:='already';
  elsif rec.verified_at<now()-interval '2 days' then reason:='expired';
  elsif not rec.eligible then reason:='not_qualified';
  else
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
 return jsonb_build_object('amount',qty+bonus,'base_amount',qty,'bonus',bonus,'streak',streak,'reason',reason,'balance',bal,'day',today);
end;$function$
;

create or replace function public.dk_gp_state()
returns jsonb language sql security invoker set search_path='' as $$
 with clock as (select (now() at time zone 'Asia/Seoul')::date as today),
 latest as (select max(reward_day) as last_day from public.dk_gp_ledger where user_id=auth.uid() and kind='checkin' and reward_day<=(select today from clock)),
 dates as (select reward_day,row_number() over(order by reward_day desc)::integer as n from public.dk_gp_ledger where user_id=auth.uid() and kind='checkin' and reward_day<=(select today from clock)),
 run as (select case when last_day>=(select today from clock)-1 then (select count(*)::integer from dates where reward_day=last_day-(n-1)) else 0 end as streak from latest)
 select jsonb_build_object('day',today,'checked',coalesce(last_day=today,false),'streak',(select coalesce(streak,0) from run),'replay',coalesce((select sum(amount) from public.dk_gp_ledger where user_id=auth.uid() and reward_day=today and kind='replay'),0),'balance',coalesce((select gp from public.dk_member_wallets where user_id=auth.uid()),0)) from clock cross join latest;
$$;
