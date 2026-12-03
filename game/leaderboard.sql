create table public.dk_game_sessions (
 id uuid primary key default gen_random_uuid(), player text not null, token_hash text not null,
 seed text not null, name text not null, created_at timestamptz not null default now(), used boolean not null default false
);
create index dk_game_session_player_time on public.dk_game_sessions(player,created_at desc);
create table public.dk_game_scores (
 player text primary key, name text not null, score integer not null check(score>=0 and score<=600000),
 rounds integer not null check(rounds>=0 and rounds<=500), updated_at timestamptz not null default now()
);
alter table public.dk_game_sessions enable row level security;
alter table public.dk_game_scores enable row level security;
revoke all on public.dk_game_sessions,public.dk_game_scores from anon,authenticated;
grant all on public.dk_game_sessions,public.dk_game_scores to service_role;
create index dk_game_score_order on public.dk_game_scores(score desc,updated_at);
create function public.dk_game_board(who text) returns jsonb language sql stable security invoker set search_path='' as $$
 with ranked as (select name,score,rounds,player,rank() over(order by score desc) as rank from public.dk_game_scores),
 mine as (select rank from ranked where player=who)
 select jsonb_build_object('total',(select count(*) from ranked),'me',(select jsonb_build_object('name',name,'score',score,'rounds',rounds,'rank',rank) from ranked where player=who),
 'top',coalesce((select jsonb_agg(jsonb_build_object('name',name,'score',score,'rounds',rounds,'rank',rank,'mine',player=who) order by rank,name) from (select * from ranked order by score desc,player limit 10) t),'[]'::jsonb),
 'nearby',coalesce((select jsonb_agg(jsonb_build_object('name',name,'score',score,'rounds',rounds,'rank',rank,'mine',player=who) order by rank,name) from (select * from ranked where rank between (select rank-2 from mine) and (select rank+2 from mine) order by rank,player limit 10) t),'[]'::jsonb))
 $$;
revoke all on function public.dk_game_board(text) from public,anon,authenticated;
grant execute on function public.dk_game_board(text) to service_role;
