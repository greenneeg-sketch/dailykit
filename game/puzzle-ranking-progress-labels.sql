CREATE OR REPLACE FUNCTION public.dk_puzzle_board(who text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 with progress as(select player,max(level)::integer highest_level from (select player,level from public.dk_puzzle_scores union all select player,level from private.dk_gp_receipts where game='puzzle' and heart_clear) v group by player), totals as(select player,(array_agg(name order by updated_at desc,level))[1] as name,sum(score)::integer as score,sum(stars)::integer as stars,count(*)::integer as levels,max(p.highest_level)::integer as highest_level from public.dk_puzzle_scores s join progress p using(player) group by player),
 ranked as(select *,rank() over(order by score desc,stars desc,levels desc) as rank from totals),
 mine as(select rank from ranked where player=who)
 select jsonb_build_object('total',(select count(*) from ranked),'my_highest_level',coalesce((select highest_level from progress where player=who),0),
 'me',(select jsonb_build_object('name',name,'score',score,'stars',stars,'levels',levels,'highest_level',highest_level,'rank',rank,'mine',true) from ranked where player=who),
 'top',coalesce((select jsonb_agg(jsonb_build_object('name',name,'score',score,'stars',stars,'levels',levels,'highest_level',highest_level,'rank',rank,'mine',player=who) order by rank,player) from(select * from ranked order by rank,player limit 10)t),'[]'::jsonb),
 'nearby',coalesce((select jsonb_agg(jsonb_build_object('name',name,'score',score,'stars',stars,'levels',levels,'highest_level',highest_level,'rank',rank,'mine',player=who) order by rank,player) from(select * from ranked where rank between(select rank-2 from mine) and(select rank+2 from mine) order by rank,player limit 10)t),'[]'::jsonb))
$function$;

CREATE OR REPLACE FUNCTION private.dk_member_board(p_game text, p_period text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 ), puzzle_progress as (
 select d.user_id uid,max(x.highest_level)::integer highest_level from (select player,max(level)::integer highest_level from (select player,level from public.dk_puzzle_scores union all select player,level from private.dk_gp_receipts where game='puzzle' and heart_clear) v group by player) x join private.dk_member_devices d on d.player=x.player group by d.user_id
 ), visible as (
 select t.*,coalesce(pp.highest_level,0) highest_level,p.nickname,p.avatar,coalesce(s.frame,'plain') frame from totals t left join puzzle_progress pp on pp.uid=t.uid join public.dk_member_league l on l.user_id=t.uid and l.enabled join public.dk_member_profiles p on p.user_id=t.uid left join public.dk_member_styles s on s.user_id=t.uid
 ), ranked as (
 select *,rank() over(order by case when p_game='sudoku' then levels else 0 end desc,case when p_game='sudoku' then stars else 0 end desc,completed desc,score desc,case when p_game='puzzle' then stars else 0 end desc,case when p_game='puzzle' then levels else 0 end desc,duration,rounds desc) rank from visible
 ), published as (
 select rank,uid,jsonb_build_object('rank',rank,'name',nickname,'avatar',avatar,'frame',frame,'mine',coalesce(uid=auth.uid(),false),'levels',levels,'highest_level',case when p_game='puzzle' then highest_level else null end,'score',score,'stars',stars,'duration',duration,'completed',completed,'rounds',rounds) item from ranked
 ) select jsonb_build_object('game',p_game,'period',p_period,'week_start',week_start,'total',(select count(*) from published),'my_highest_level',case when p_game='puzzle' then coalesce((select highest_level from puzzle_progress where uid=auth.uid()),0) else null end,'me',(select item from published where uid=auth.uid()),'top',coalesce((select jsonb_agg(item order by rank,uid) from (select * from published order by rank,uid limit 20) a),'[]'::jsonb),'nearby',coalesce((select jsonb_agg(item order by rank,uid) from (select * from published where rank between (select rank-2 from published where uid=auth.uid()) and (select rank+2 from published where uid=auth.uid()) order by rank,uid limit 10) a),'[]'::jsonb)) into answer;
 return answer;
end$function$;

