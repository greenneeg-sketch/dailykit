create table public.dk_sudoku_sessions(
 id uuid primary key default gen_random_uuid(),player text not null check(length(player)=64),token_hash text not null,
 level integer not null check(level between 1 and 120),name text not null check(char_length(name) between 1 and 12),
 created_at timestamptz not null default now(),used boolean not null default false,hint_ids uuid[] not null default '{}',check(cardinality(hint_ids)<=3)
);
create index dk_sudoku_sessions_player_created on public.dk_sudoku_sessions(player,created_at desc);
create table public.dk_sudoku_scores(
 player text not null,level integer not null check(level between 1 and 120),name text not null,
 duration_ms bigint not null check(duration_ms>=5000),stars integer not null check(stars between 1 and 3),updated_at timestamptz not null default now(),primary key(player,level)
);
alter table public.dk_sudoku_sessions enable row level security;
alter table public.dk_sudoku_scores enable row level security;
revoke all on public.dk_sudoku_sessions,public.dk_sudoku_scores from public,anon,authenticated;
grant all on public.dk_sudoku_sessions,public.dk_sudoku_scores to service_role;
create function public.dk_sudoku_hint(sid uuid,who text,secret text,hid uuid) returns integer language plpgsql security invoker set search_path='' as $$
declare s public.dk_sudoku_sessions;
begin
 select * into s from public.dk_sudoku_sessions where id=sid and player=who and token_hash=secret for update;
 if not found or s.used or s.created_at<now()-interval '7 days' then raise exception 'Invalid session';end if;
 if hid=any(s.hint_ids) then return cardinality(s.hint_ids);end if;
 if cardinality(s.hint_ids)>=3 then raise exception 'Hint limit';end if;
 update public.dk_sudoku_sessions set hint_ids=array_append(hint_ids,hid) where id=sid returning * into s;
 return cardinality(s.hint_ids);
end $$;
create function public.dk_sudoku_finish(sid uuid,who text,secret text) returns jsonb language plpgsql security invoker set search_path='' as $$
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
 update public.dk_sudoku_sessions set used=true where id=sid;
 return jsonb_build_object('already',false,'duration_ms',elapsed,'stars',rating);
end $$;
create function public.dk_sudoku_board(who text,category integer default -1,stage integer default 0) returns jsonb language sql stable security invoker set search_path='' as $$
 with totals as(
 select player,(array_agg(name order by updated_at desc,level))[1] as name,sum(duration_ms)::bigint as duration_ms,sum(stars)::integer as stars,count(*)::integer as levels
 from public.dk_sudoku_scores where (category=-1 or (level-1)/30=category) and (stage=0 or level=stage) group by player),
 ranked as(select *,rank() over(order by case when stage=0 then levels else 0 end desc,case when stage=0 then stars else 0 end desc,duration_ms asc,stars desc) as rank from totals),mine as(select rank from ranked where player=who)
 select jsonb_build_object('total',(select count(*) from ranked),
 'me',(select jsonb_build_object('name',name,'duration_ms',duration_ms,'stars',stars,'levels',levels,'rank',rank,'mine',true) from ranked where player=who),
 'top',coalesce((select jsonb_agg(jsonb_build_object('name',name,'duration_ms',duration_ms,'stars',stars,'levels',levels,'rank',rank,'mine',player=who) order by rank,player) from(select * from ranked order by rank,player limit 10)t),'[]'::jsonb),
 'nearby',coalesce((select jsonb_agg(jsonb_build_object('name',name,'duration_ms',duration_ms,'stars',stars,'levels',levels,'rank',rank,'mine',player=who) order by rank,player) from(select * from ranked where rank between(select rank-2 from mine) and(select rank+2 from mine) order by rank,player limit 10)t),'[]'::jsonb));
$$;
revoke all on function public.dk_sudoku_hint(uuid,text,text,uuid),public.dk_sudoku_finish(uuid,text,text),public.dk_sudoku_board(text,integer,integer) from public,anon,authenticated;
grant execute on function public.dk_sudoku_hint(uuid,text,text,uuid),public.dk_sudoku_finish(uuid,text,text),public.dk_sudoku_board(text,integer,integer) to service_role;
