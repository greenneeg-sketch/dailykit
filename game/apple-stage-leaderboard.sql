create table public.dk_apple_stage_sessions (
 id uuid primary key default gen_random_uuid(), player text not null check(length(player)=64),token_hash text not null,
 seed bigint not null check(seed between 0 and 4294967295),name text not null check(char_length(name) between 1 and 12),
 character text not null,created_at timestamptz not null default now(),used boolean not null default false
);
create index dk_apple_stage_sessions_player_created on public.dk_apple_stage_sessions(player,created_at desc);
create table public.dk_apple_stage_scores (
 player text primary key,name text not null,character text not null,score integer not null check(score between 1 and 2000),
 completed integer not null check(completed between 0 and 20),elapsed integer not null check(elapsed between 0 and 1400000),updated_at timestamptz not null default now()
);
create index dk_apple_stage_scores_order on public.dk_apple_stage_scores(completed desc,score desc,elapsed);
alter table public.dk_apple_stage_sessions enable row level security;
alter table public.dk_apple_stage_scores enable row level security;
revoke all on public.dk_apple_stage_sessions,public.dk_apple_stage_scores from public,anon,authenticated;
grant all on public.dk_apple_stage_sessions,public.dk_apple_stage_scores to service_role;
create function public.dk_apple_stage_finish(sid uuid,who text,secret text,points integer,duration integer,cleared integer) returns boolean language plpgsql security invoker set search_path='' as $$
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
 update public.dk_apple_stage_sessions set used=true where id=sid;
 return true;
end $$;
create function public.dk_apple_stage_board(who text) returns jsonb language sql stable security invoker set search_path='' as $$
 with ranked as(select *,rank() over(order by completed desc,score desc,elapsed) as rank from public.dk_apple_stage_scores),mine as(select rank from ranked where player=who)
 select jsonb_build_object('total',(select count(*) from ranked),
 'me',(select jsonb_build_object('name',name,'score',score,'elapsed',elapsed,'completed',completed,'character',character,'rank',rank,'mine',true) from ranked where player=who),
 'top',coalesce((select jsonb_agg(jsonb_build_object('name',name,'score',score,'elapsed',elapsed,'completed',completed,'character',character,'rank',rank,'mine',player=who) order by rank,player) from(select * from ranked order by rank,player limit 10)t),'[]'::jsonb),
 'nearby',coalesce((select jsonb_agg(jsonb_build_object('name',name,'score',score,'elapsed',elapsed,'completed',completed,'character',character,'rank',rank,'mine',player=who) order by rank,player) from(select * from ranked where rank between(select rank-2 from mine) and(select rank+2 from mine) order by rank,player limit 10)t),'[]'::jsonb))
$$;
revoke all on function public.dk_apple_stage_finish(uuid,text,text,integer,integer,integer),public.dk_apple_stage_board(text) from public,anon,authenticated;
grant execute on function public.dk_apple_stage_finish(uuid,text,text,integer,integer,integer),public.dk_apple_stage_board(text) to service_role;
