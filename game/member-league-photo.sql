-- Account photo is private. Public league is explicitly opt-in.
alter table public.dk_member_profiles add column photo_enabled boolean not null default false;
grant update(photo_enabled) on public.dk_member_profiles to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('dailykit-profile-photos','dailykit-profile-photos',false,204800,array['image/jpeg']);
create policy member_photo_read on storage.objects for select to authenticated using(bucket_id='dailykit-profile-photos' and name=(select auth.uid())::text||'/avatar.jpg');
create policy member_photo_insert on storage.objects for insert to authenticated with check(bucket_id='dailykit-profile-photos' and name=(select auth.uid())::text||'/avatar.jpg' and (select auth.jwt()->>'is_anonymous') is distinct from 'true');
create policy member_photo_update on storage.objects for update to authenticated using(bucket_id='dailykit-profile-photos' and name=(select auth.uid())::text||'/avatar.jpg') with check(bucket_id='dailykit-profile-photos' and name=(select auth.uid())::text||'/avatar.jpg');
create policy member_photo_delete on storage.objects for delete to authenticated using(bucket_id='dailykit-profile-photos' and name=(select auth.uid())::text||'/avatar.jpg');
create table public.dk_member_league(user_id uuid primary key references auth.users(id) on delete cascade,enabled boolean not null default false);
alter table public.dk_member_league enable row level security;
revoke all on public.dk_member_league from public,anon,authenticated;
grant select on public.dk_member_league to authenticated;
grant all on public.dk_member_league to service_role;
create policy league_read_own on public.dk_member_league for select to authenticated using((select auth.uid())=user_id);
create table private.dk_member_devices(player text primary key check(player~'^[a-f0-9]{64}$'),user_id uuid not null references auth.users(id) on delete cascade,linked_at timestamptz not null default now());
create index member_devices_user on private.dk_member_devices(user_id);
alter table private.dk_member_devices enable row level security;
revoke all on private.dk_member_devices from public,anon,authenticated;
grant all on private.dk_member_devices to service_role;
alter table private.dk_gp_receipts add column result jsonb;
create index member_receipts_week on private.dk_gp_receipts(game,verified_at,player) where result is not null;
create function private.dk_league_action(p_action text,p_device text) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();sess uuid;who text;owner uuid;onboard boolean;
begin
 if uid is null or auth.jwt()->>'is_anonymous'='true' then raise exception 'Sign in required';end if;
 sess:=(auth.jwt()->>'session_id')::uuid;
 if sess is null or not exists(select 1 from auth.sessions where id=sess and user_id=uid) then raise exception 'Session expired';end if;
 if not exists(select 1 from public.dk_member_profiles where user_id=uid) then raise exception 'Save your nickname first';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 insert into public.dk_member_league(user_id) values(uid) on conflict do nothing;
 if p_action='leave' then update public.dk_member_league set enabled=false where user_id=uid;
 elsif p_action in ('join','link') then
  if p_action='link' and not (select enabled from public.dk_member_league where user_id=uid) then raise exception 'Join the member league first';end if;
  if p_device is null or p_device!~'^[a-f0-9]{64}$' then raise exception 'Device proof required';end if;
  who:=encode(extensions.digest(p_device,'sha256'),'hex');
  insert into private.dk_member_devices(player,user_id) values(who,uid) on conflict do nothing;
  select user_id into owner from private.dk_member_devices where player=who;
  if owner<>uid then raise exception 'Device already linked to another account';end if;
  update public.dk_member_league set enabled=true where user_id=uid;
 elsif p_action is distinct from 'state' then raise exception 'Unknown action';end if;
 select enabled into onboard from public.dk_member_league where user_id=uid;
 return jsonb_build_object('enabled',onboard,'devices',(select count(*) from private.dk_member_devices where user_id=uid));
end$$;
revoke all on function private.dk_league_action(text,text) from public,anon;
grant execute on function private.dk_league_action(text,text) to authenticated;
create function public.dk_league(p_action text default 'state',p_device text default null) returns jsonb language sql security invoker set search_path='' as $$select private.dk_league_action(p_action,p_device)$$;
revoke all on function public.dk_league(text,text) from public,anon;
grant execute on function public.dk_league(text,text) to authenticated;

create function private.dk_member_board(p_game text,p_period text) returns jsonb language plpgsql security definer set search_path='' as $$
declare answer jsonb;week_start timestamptz:=date_trunc('week',now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
begin
 if p_game not in ('puzzle','sudoku','apple-stage','apple','challenge') or p_game is null or p_period not in ('all','week') or p_period is null then raise exception 'Invalid board';end if;
 with raw as (
 select d.user_id uid,x.level,x.score::bigint, x.stars::bigint,0::bigint duration,1::bigint completed,0::bigint rounds from public.dk_puzzle_scores x join private.dk_member_devices d on d.player=x.player where p_game='puzzle' and p_period='all'
 union all select d.user_id,x.level,0,x.stars,x.duration_ms,1,0 from public.dk_sudoku_scores x join private.dk_member_devices d on d.player=x.player where p_game='sudoku' and p_period='all'
 union all select d.user_id,0,x.score,0,x.elapsed,x.completed,0 from public.dk_apple_stage_scores x join private.dk_member_devices d on d.player=x.player where p_game='apple-stage' and p_period='all'
 union all select d.user_id,0,x.score,0,x.elapsed,0,0 from public.dk_apple_scores x join private.dk_member_devices d on d.player=x.player where p_game='apple' and p_period='all'
 union all select d.user_id,0,x.score,0,0,0,x.rounds from public.dk_game_scores x join private.dk_member_devices d on d.player=x.player where p_game='challenge' and p_period='all'
 union all select d.user_id,r.level,coalesce((r.result->>'score')::bigint,0),coalesce((r.result->>'stars')::bigint,0),coalesce((r.result->>'duration')::bigint,0),coalesce((r.result->>'completed')::bigint,0),coalesce((r.result->>'rounds')::bigint,0) from private.dk_gp_receipts r join private.dk_member_devices d on d.player=r.player where p_period='week' and r.game=p_game and r.verified_at>=week_start and r.verified_at<week_start+interval '7 days' and r.result is not null
 ), per_stage as (
 select uid,level,max(score) score,max(stars) stars,min(duration) duration from raw where p_game in ('puzzle','sudoku') group by uid,level
 ), best_run as (
 select distinct on(uid) * from raw where p_game not in ('puzzle','sudoku') and score>0 order by uid,completed desc,score desc,duration,rounds desc
 ), totals as (
 select uid,count(*)::bigint levels,sum(score)::bigint score,sum(stars)::bigint stars,sum(duration)::bigint duration,0::bigint completed,0::bigint rounds from per_stage group by uid
 union all select uid,0,score,stars,duration,completed,rounds from best_run
 ), visible as (
 select t.*,p.nickname,p.avatar,coalesce(s.frame,'plain') frame from totals t join public.dk_member_league l on l.user_id=t.uid and l.enabled join public.dk_member_profiles p on p.user_id=t.uid left join public.dk_member_styles s on s.user_id=t.uid
 ), ranked as (
 select *,rank() over(order by case when p_game='sudoku' then levels else 0 end desc,case when p_game='sudoku' then stars else 0 end desc,completed desc,score desc,case when p_game='puzzle' then stars else 0 end desc,case when p_game='puzzle' then levels else 0 end desc,duration,rounds desc) rank from visible
 ), published as (
 select rank,uid,jsonb_build_object('rank',rank,'name',nickname,'avatar',avatar,'frame',frame,'mine',coalesce(uid=auth.uid(),false),'levels',levels,'score',score,'stars',stars,'duration',duration,'completed',completed,'rounds',rounds) item from ranked
 ) select jsonb_build_object('game',p_game,'period',p_period,'week_start',week_start,'total',(select count(*) from published),'me',(select item from published where uid=auth.uid()),'top',coalesce((select jsonb_agg(item order by rank,uid) from (select * from published order by rank,uid limit 20) a),'[]'::jsonb),'nearby',coalesce((select jsonb_agg(item order by rank,uid) from (select * from published where rank between (select rank-2 from published where uid=auth.uid()) and (select rank+2 from published where uid=auth.uid()) order by rank,uid limit 10) a),'[]'::jsonb)) into answer;
 return answer;
end$$;
revoke all on function private.dk_member_board(text,text) from public;
grant execute on function private.dk_member_board(text,text) to anon,authenticated;
create function public.dk_member_board(p_game text default 'puzzle',p_period text default 'all') returns jsonb language sql security invoker set search_path='' as $$ select private.dk_member_board(p_game,p_period) $$;
revoke all on function public.dk_member_board(text,text) from public;
grant usage on schema private to anon;
grant execute on function public.dk_member_board(text,text) to anon,authenticated;

CREATE OR REPLACE FUNCTION public.dk_gp_record_challenge(sid uuid, who text, secret text, points integer, rounds integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare s public.dk_game_sessions;
begin
 select * into s from public.dk_game_sessions where id=sid and player=who and token_hash=secret and used=true;
 if not found then raise exception 'Unverified session';end if;
 insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible,result) values('challenge',sid,who,secret,0,points>=1000 and rounds>=3,jsonb_build_object('score',points,'rounds',rounds)) on conflict do nothing;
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
 insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible,result) values('puzzle',sid,who,secret,s.level,true,jsonb_build_object('score',points,'stars',rating,'completed',1)) on conflict do nothing;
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
 insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible,result) values('apple',sid,who,secret,0,points>=10,jsonb_build_object('score',points,'duration',duration)) on conflict do nothing;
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
 insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible,result) values('sudoku',sid,who,secret,s.level,true,jsonb_build_object('stars',rating,'duration',elapsed,'completed',1)) on conflict do nothing;
 update public.dk_sudoku_sessions set used=true where id=sid;
 return jsonb_build_object('already',false,'duration_ms',elapsed,'stars',rating);
end $function$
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
 insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible,result) values('apple-stage',sid,who,secret,0,cleared>=1,jsonb_build_object('score',points,'duration',duration,'completed',cleared)) on conflict do nothing;
 update public.dk_apple_stage_sessions set used=true where id=sid;
 return true;
end $function$
;
