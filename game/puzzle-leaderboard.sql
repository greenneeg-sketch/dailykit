create table public.dk_puzzle_sessions(
 id uuid primary key default gen_random_uuid(),player text not null check(length(player)=64),token_hash text not null,
 seed bigint not null check(seed between 0 and 4294967295),level integer not null check(level between 1 and 600),
 name text not null check(char_length(name) between 1 and 12),created_at timestamptz not null default now(),used boolean not null default false
);
create index dk_puzzle_sessions_player_created on public.dk_puzzle_sessions(player,created_at desc);
create table public.dk_puzzle_scores(
 player text not null,level integer not null check(level between 1 and 600),name text not null,
 score integer not null check(score>=0),stars integer not null check(stars between 1 and 3),updated_at timestamptz not null default now(),primary key(player,level)
);
alter table public.dk_puzzle_sessions enable row level security;
alter table public.dk_puzzle_scores enable row level security;
revoke all on public.dk_puzzle_sessions,public.dk_puzzle_scores from public,anon,authenticated;
grant all on public.dk_puzzle_sessions,public.dk_puzzle_scores to service_role;
create function public.dk_puzzle_finish(sid uuid,who text,secret text,points integer,rating integer) returns boolean language plpgsql security invoker set search_path='' as $$
declare s public.dk_puzzle_sessions;
begin
 select * into s from public.dk_puzzle_sessions where id=sid and player=who and token_hash=secret for update;
 if not found then raise exception 'Invalid session';end if;
 if s.used then return false;end if;
 if s.created_at<now()-interval '30 days' then raise exception 'Expired session';end if;
 insert into public.dk_puzzle_scores(player,level,name,score,stars) values(who,s.level,s.name,points,rating)
 on conflict(player,level) do update set name=excluded.name,score=greatest(public.dk_puzzle_scores.score,excluded.score),stars=greatest(public.dk_puzzle_scores.stars,excluded.stars),updated_at=now();
 update public.dk_puzzle_sessions set used=true where id=sid;
 return true;
end $$;
create function public.dk_puzzle_board(who text) returns jsonb language sql stable security invoker set search_path='' as $$
 with totals as(select player,(array_agg(name order by updated_at desc,level))[1] as name,sum(score)::integer as score,sum(stars)::integer as stars,count(*)::integer as levels from public.dk_puzzle_scores group by player),
 ranked as(select *,rank() over(order by score desc,stars desc,levels desc) as rank from totals),
 mine as(select rank from ranked where player=who)
 select jsonb_build_object('total',(select count(*) from ranked),
 'me',(select jsonb_build_object('name',name,'score',score,'stars',stars,'levels',levels,'rank',rank,'mine',true) from ranked where player=who),
 'top',coalesce((select jsonb_agg(jsonb_build_object('name',name,'score',score,'stars',stars,'levels',levels,'rank',rank,'mine',player=who) order by rank,player) from(select * from ranked order by rank,player limit 10)t),'[]'::jsonb),
 'nearby',coalesce((select jsonb_agg(jsonb_build_object('name',name,'score',score,'stars',stars,'levels',levels,'rank',rank,'mine',player=who) order by rank,player) from(select * from ranked where rank between(select rank-2 from mine) and(select rank+2 from mine) order by rank,player limit 10)t),'[]'::jsonb))
$$;
revoke all on function public.dk_puzzle_finish(uuid,text,text,integer,integer),public.dk_puzzle_board(text) from public,anon,authenticated;
grant execute on function public.dk_puzzle_finish(uuid,text,text,integer,integer),public.dk_puzzle_board(text) to service_role;
