-- Schema and function snapshot for the deployed GP migration.
create schema if not exists private;
revoke all on schema private from public,anon;
grant usage on schema private to authenticated,service_role;
create table private.dk_gp_receipts(game text not null check(game in ('puzzle','sudoku','apple-stage','apple','challenge')),session_id uuid not null,player text not null,token_hash text not null,level integer not null default 0,eligible boolean not null,claimed boolean not null default false,verified_at timestamptz not null default now(),primary key(game,session_id));
create table private.dk_gp_clears(user_id uuid not null references auth.users(id) on delete cascade,game text not null,level integer not null,primary key(user_id,game,level));
create table public.dk_gp_ledger(id bigint generated always as identity primary key,user_id uuid not null references auth.users(id) on delete cascade,event_key text not null,kind text not null check(kind in ('checkin','first_clear','replay')),game text,level integer,amount integer not null check(amount in (2,10,20)),reward_day date not null,created_at timestamptz not null default now(),unique(user_id,event_key));
create index dk_gp_ledger_user_day on public.dk_gp_ledger(user_id,reward_day,kind);
create index dk_gp_ledger_user_time on public.dk_gp_ledger(user_id,created_at desc);
alter table private.dk_gp_receipts enable row level security;
alter table private.dk_gp_clears enable row level security;
alter table public.dk_gp_ledger enable row level security;
revoke all on private.dk_gp_receipts,private.dk_gp_clears,public.dk_gp_ledger from public,anon,authenticated;
grant select,insert,update on private.dk_gp_receipts to service_role;
grant all on private.dk_gp_clears,public.dk_gp_ledger to service_role;
grant select on public.dk_gp_ledger to authenticated;
create policy gp_read_own on public.dk_gp_ledger for select to authenticated using((select auth.uid())=user_id);

CREATE OR REPLACE FUNCTION private.dk_gp_issue(p_action text, p_game text, p_sid uuid, p_player text, p_hash text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid();sess uuid;today date:=(now() at time zone 'Asia/Seoul')::date;
 bal bigint;qty integer:=0;reason text:='';event text;first boolean;counted integer;rec private.dk_gp_receipts;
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
 return jsonb_build_object('amount',qty,'reason',reason,'balance',bal,'day',today);
end;$function$
;
CREATE OR REPLACE FUNCTION public.dk_gp_state()
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$
 select jsonb_build_object('day',(now() at time zone 'Asia/Seoul')::date,'checked',exists(select 1 from public.dk_gp_ledger where user_id=auth.uid() and reward_day=(now() at time zone 'Asia/Seoul')::date and kind='checkin'),'replay',coalesce((select sum(amount) from public.dk_gp_ledger where user_id=auth.uid() and reward_day=(now() at time zone 'Asia/Seoul')::date and kind='replay'),0),'balance',coalesce((select gp from public.dk_member_wallets where user_id=auth.uid()),0));
$function$
;
CREATE OR REPLACE FUNCTION public.dk_gp_record_challenge(sid uuid, who text, secret text, points integer, rounds integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare s public.dk_game_sessions;
begin
 select * into s from public.dk_game_sessions where id=sid and player=who and token_hash=secret and used=true;
 if not found then raise exception 'Unverified session';end if;
 insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible) values('challenge',sid,who,secret,0,points>=1000 and rounds>=3) on conflict do nothing;
 return true;
end;$function$
;
CREATE OR REPLACE FUNCTION public.dk_puzzle_finish(sid uuid, who text, secret text, points integer, rating integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare s public.dk_puzzle_sessions;
begin
 select * into s from public.dk_puzzle_sessions where id=sid and player=who and token_hash=secret for update;
 if not found then raise exception 'Invalid session';end if;
 if s.used then return false;end if;
 if s.created_at<now()-interval '30 days' then raise exception 'Expired session';end if;
 insert into public.dk_puzzle_scores(player,level,name,score,stars) values(who,s.level,s.name,points,rating)
 on conflict(player,level) do update set name=excluded.name,score=greatest(public.dk_puzzle_scores.score,excluded.score),stars=greatest(public.dk_puzzle_scores.stars,excluded.stars),updated_at=now();
 insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible) values('puzzle',sid,who,secret,s.level,true) on conflict do nothing;
 update public.dk_puzzle_sessions set used=true where id=sid;
 return true;
end $function$
;
CREATE OR REPLACE FUNCTION public.dk_apple_finish(sid uuid, who text, secret text, points integer, duration integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare s public.dk_apple_sessions;
begin
 select * into s from public.dk_apple_sessions where id=sid and player=who and token_hash=secret for update;
 if not found then raise exception 'Invalid session';end if;
 if s.used then return false;end if;
 if s.created_at<now()-interval '1 day' then raise exception 'Expired session';end if;
 if points>0 then
 insert into public.dk_apple_scores(player,name,character,score,elapsed) values(who,s.name,s.character,points,duration)
 on conflict(player) do update set name=excluded.name,character=excluded.character,score=excluded.score,elapsed=excluded.elapsed,updated_at=now()
 where excluded.score>public.dk_apple_scores.score or (excluded.score=public.dk_apple_scores.score and excluded.elapsed<public.dk_apple_scores.elapsed);
 end if;
 insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible) values('apple',sid,who,secret,0,points>=10) on conflict do nothing;
 update public.dk_apple_sessions set used=true where id=sid;
 return true;
end $function$
;
CREATE OR REPLACE FUNCTION public.dk_sudoku_finish(sid uuid, who text, secret text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare s public.dk_sudoku_sessions;elapsed bigint;rating integer;
begin
 select * into s from public.dk_sudoku_sessions where id=sid and player=who and token_hash=secret for update;
 if not found then raise exception 'Invalid session';end if;
 if s.used then return jsonb_build_object('already',true);end if;
 elapsed=floor(extract(epoch from (now()-s.created_at))*1000)::bigint;
 if elapsed<5000 or elapsed>604800000 then raise exception 'Invalid run time';end if;
 elapsed=elapsed+cardinality(s.hint_ids)*30000;rating=case cardinality(s.hint_ids) when 0 then 3 when 1 then 2 else 1 end;
 insert into public.dk_sudoku_scores(player,level,name,duration_ms,stars) values(who,s.level,s.name,elapsed,rating)
 on conflict(player,level) do update set name=excluded.name,duration_ms=least(public.dk_sudoku_scores.duration_ms,excluded.duration_ms),stars=greatest(public.dk_sudoku_scores.stars,excluded.stars),updated_at=now();
 insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible) values('sudoku',sid,who,secret,s.level,true) on conflict do nothing;
 update public.dk_sudoku_sessions set used=true where id=sid;
 return jsonb_build_object('already',false,'duration_ms',elapsed,'stars',rating);
end $function$
;
CREATE OR REPLACE FUNCTION public.dk_gp_claim(p_action text, p_game text DEFAULT NULL::text, p_sid uuid DEFAULT NULL::uuid, p_player text DEFAULT NULL::text, p_hash text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$select private.dk_gp_issue(p_action,p_game,p_sid,p_player,p_hash)$function$
;
CREATE OR REPLACE FUNCTION public.dk_apple_stage_finish(sid uuid, who text, secret text, points integer, duration integer, cleared integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare s public.dk_apple_stage_sessions;
begin
 select * into s from public.dk_apple_stage_sessions where id=sid and player=who and token_hash=secret for update;
 if not found then raise exception 'Invalid session';end if;
 if s.used then return false;end if;
 if s.created_at<now()-interval '1 day' then raise exception 'Expired session';end if;
 if points>0 then
 insert into public.dk_apple_stage_scores(player,name,character,score,elapsed,completed) values(who,s.name,s.character,points,duration,cleared)
 on conflict(player) do update set name=excluded.name,character=excluded.character,score=excluded.score,elapsed=excluded.elapsed,completed=excluded.completed,updated_at=now()
 where excluded.completed>public.dk_apple_stage_scores.completed or (excluded.completed=public.dk_apple_stage_scores.completed and (excluded.score>public.dk_apple_stage_scores.score or (excluded.score=public.dk_apple_stage_scores.score and excluded.elapsed<public.dk_apple_stage_scores.elapsed)));
 end if;
 insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible) values('apple-stage',sid,who,secret,0,cleared>=1) on conflict do nothing;
 update public.dk_apple_stage_sessions set used=true where id=sid;
 return true;
end $function$
;

revoke all on function private.dk_gp_issue(text,text,uuid,text,text) from public,anon;
grant execute on function private.dk_gp_issue(text,text,uuid,text,text) to authenticated;
revoke all on function public.dk_gp_claim(text,text,uuid,text,text) from public,anon;
grant execute on function public.dk_gp_claim(text,text,uuid,text,text) to authenticated;
revoke all on function public.dk_gp_state() from public,anon;
grant execute on function public.dk_gp_state() to authenticated;
revoke all on function public.dk_gp_record_challenge(uuid,text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.dk_gp_record_challenge(uuid,text,text,integer,integer) to service_role;
