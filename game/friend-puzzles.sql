-- Link-scoped practice puzzles. Separate from stage progress, GP, hearts and member league.
create table private.dk_friend_puzzles(id uuid primary key default gen_random_uuid(),player text not null check(player~'^[a-f0-9]{64}$'),name text not null check(char_length(name) between 1 and 12),level int not null check(level between 1 and 600),seed bigint not null check(seed between 0 and 4294967295),created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '7 days');
create index dk_friend_host_time on private.dk_friend_puzzles(player,created_at);
create table private.dk_friend_runs(id uuid primary key default gen_random_uuid(),challenge_id uuid not null references private.dk_friend_puzzles(id) on delete cascade,player text not null,token_hash text not null check(token_hash~'^[a-f0-9]{64}$'),name text not null check(char_length(name) between 1 and 12),created_at timestamptz not null default now(),used bool not null default false);
create index dk_friend_player_time on private.dk_friend_runs(player,created_at);
create table private.dk_friend_scores(challenge_id uuid not null references private.dk_friend_puzzles(id) on delete cascade,player text not null,name text not null,score int not null check(score>=0),stars int not null check(stars between 1 and 3),moves int not null check(moves between 1 and 512),primary key(challenge_id,player));
alter table private.dk_friend_puzzles enable row level security;
alter table private.dk_friend_runs enable row level security;
alter table private.dk_friend_scores enable row level security;
revoke all on private.dk_friend_puzzles,private.dk_friend_runs,private.dk_friend_scores from public,anon,authenticated;
grant all on private.dk_friend_puzzles,private.dk_friend_runs,private.dk_friend_scores to service_role;

create function public.dk_friend(p_action text,who text,p_id uuid default null,p_secret text default null,p_name text default null,p_level int default null,p_seed bigint default null,p_score int default null,p_stars int default null,p_moves int default null) returns jsonb language plpgsql security invoker set search_path='' as $$
declare c private.dk_friend_puzzles;run private.dk_friend_runs;answer jsonb;
begin
 if who is null or who!~'^[a-f0-9]{64}$' then raise exception 'Invalid device';end if;
 if p_action in('create','start') then
  if p_name is null or p_name!~'^[[:alnum:] _-]{1,12}$' then raise exception 'Invalid name';end if;
  perform pg_advisory_xact_lock(hashtextextended(who,713));
 end if;
 if p_action='create' then
  if (select count(*) from private.dk_friend_puzzles where player=who and created_at>=now()-interval '1 day')>=5 then raise exception 'Creation limit';end if;
  insert into private.dk_friend_puzzles(player,name,level,seed) values(who,p_name,p_level,p_seed) returning * into c;
  return jsonb_build_object('id',c.id,'level',c.level);
 elsif p_action='start' then
  select * into c from private.dk_friend_puzzles where id=p_id;
  if c.id is null or c.expires_at<=now() then raise exception 'Challenge closed';end if;
  if (select count(*) from private.dk_friend_runs where player=who and created_at>now()-interval '1 hour')>=60 then raise exception 'Start limit';end if;
  insert into private.dk_friend_runs(challenge_id,player,token_hash,name) values(c.id,who,p_secret,p_name) returning * into run;
  return jsonb_build_object('id',run.id,'seed',c.seed,'level',c.level,'challenge_id',c.id);
 elsif p_action='finish' then
  select * into run from private.dk_friend_runs where id=p_id and player=who and token_hash=p_secret for update;
  if run.id is null then raise exception 'Invalid session';end if;
  if run.used then return jsonb_build_object('already',true,'challenge_id',run.challenge_id);end if;
  select * into c from private.dk_friend_puzzles where id=run.challenge_id;
  if c.expires_at<=now() then raise exception 'Challenge closed';end if;
  insert into private.dk_friend_scores(challenge_id,player,name,score,stars,moves) values(c.id,who,run.name,p_score,p_stars,p_moves)
  on conflict(challenge_id,player) do update set name=excluded.name,score=excluded.score,stars=excluded.stars,moves=excluded.moves
  where (excluded.score,excluded.stars,-excluded.moves)>(private.dk_friend_scores.score,private.dk_friend_scores.stars,-private.dk_friend_scores.moves);
  update private.dk_friend_runs set used=true where id=run.id;
  return jsonb_build_object('ok',true,'challenge_id',c.id);
 elsif p_action='session' then
  select * into run from private.dk_friend_runs where id=p_id and player=who and token_hash=p_secret;
  select * into c from private.dk_friend_puzzles where id=run.challenge_id;
  if run.id is null or c.id is null then raise exception 'Invalid session';end if;
  return jsonb_build_object('level',c.level,'seed',c.seed,'created_at',run.created_at,'expires_at',c.expires_at,'used',run.used,'challenge_id',c.id);
 elsif p_action='board' then
  select * into c from private.dk_friend_puzzles where id=p_id;if c.id is null then raise exception 'Challenge not found';end if;
  with ranked as(select *,rank() over(order by score desc,stars desc,moves) place from private.dk_friend_scores where challenge_id=c.id),published as(select place,player,jsonb_build_object('rank',place,'name',name,'score',score,'stars',stars,'moves',moves,'mine',player=who) item from ranked)
  select jsonb_build_object('id',c.id,'host',c.name,'level',c.level,'expires_at',c.expires_at,'closed',c.expires_at<=now(),'total',(select count(*) from published),'me',(select item from published where player=who),'top',coalesce((select jsonb_agg(item order by place,player) from(select * from published order by place,player limit 50)x),'[]'::jsonb)) into answer;
  return answer;
 else raise exception 'Unknown action';end if;
end $$;
revoke all on function public.dk_friend(text,text,uuid,text,text,int,bigint,int,int,int) from public,anon,authenticated;
grant execute on function public.dk_friend(text,text,uuid,text,text,int,bigint,int,int,int) to service_role;
