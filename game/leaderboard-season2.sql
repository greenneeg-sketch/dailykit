alter table public.dk_game_sessions add column rules integer not null default 2;
alter table public.dk_game_scores add column rules integer not null default 2;
alter table public.dk_game_scores drop constraint dk_game_scores_pkey;
alter table public.dk_game_scores add primary key(player,rules);
create index dk_game_scores_rules_order on public.dk_game_scores(rules,score desc);
create function public.dk_game_board(who text, version integer) returns jsonb language sql stable security invoker set search_path='' as $$
 with ranked as (select name,score,rounds,player,rank() over(order by score desc) as rank from public.dk_game_scores where rules=version),
 mine as (select rank from ranked where player=who)
 select jsonb_build_object('total',(select count(*) from ranked),'me',(select jsonb_build_object('name',name,'score',score,'rounds',rounds,'rank',rank) from ranked where player=who),
 'top',coalesce((select jsonb_agg(jsonb_build_object('name',name,'score',score,'rounds',rounds,'rank',rank,'mine',player=who) order by rank,name) from (select * from ranked order by score desc,player limit 10) t),'[]'::jsonb),
 'nearby',coalesce((select jsonb_agg(jsonb_build_object('name',name,'score',score,'rounds',rounds,'rank',rank,'mine',player=who) order by rank,name) from (select * from ranked where rank between (select rank-2 from mine) and (select rank+2 from mine) order by rank,player limit 10) t),'[]'::jsonb))
 $$;
revoke all on function public.dk_game_board(text,integer) from public,anon,authenticated;
grant execute on function public.dk_game_board(text,integer) to service_role;

create or replace function public.dk_game_board(who text) returns jsonb language sql stable security invoker set search_path='' as $$ select public.dk_game_board(who,2) $$;
