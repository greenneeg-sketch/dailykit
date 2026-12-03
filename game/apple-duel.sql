-- Device-capability authenticated, service-only authoritative multiplayer.
create table public.dk_apple_duel_rooms(
 id uuid primary key default gen_random_uuid(),p1 text not null check(length(p1)=64),p2 text not null check(length(p2)=64 and p1<>p2),
 name1 text not null,name2 text not null,pal1 text not null,pal2 text not null,seed bigint not null,
 board integer[] not null check(cardinality(board)=80),owners integer[] not null default array_fill(0,array[80]),
 score1 integer not null default 0,score2 integer not null default 0,ready1 boolean not null default false,ready2 boolean not null default false,
 seen1 bigint not null,seen2 bigint not null,action1 bigint not null default 0,action2 bigint not null default 0,
 phase text not null default 'ready' check(phase in ('ready','playing','finished')),revision integer not null default 0,
 created_ms bigint not null,starts_ms bigint,ends_ms bigint,finished_ms bigint,reason text,winner integer not null default 0,
 recorded boolean not null default false,repairs integer not null default 0
);
create index dk_apple_duel_rooms_age on public.dk_apple_duel_rooms(created_ms);
create index dk_apple_duel_rooms_p1 on public.dk_apple_duel_rooms(p1,created_ms desc);
create index dk_apple_duel_rooms_p2 on public.dk_apple_duel_rooms(p2,created_ms desc);
create table public.dk_apple_duel_queue(
 player text primary key check(length(player)=64),name text not null check(char_length(name) between 1 and 12),pal text not null,
 notify uuid not null default gen_random_uuid(),joined_ms bigint not null,seen_ms bigint not null,waiting boolean not null default true,
 room_id uuid references public.dk_apple_duel_rooms(id) on delete set null
);
create index dk_apple_duel_queue_waiting on public.dk_apple_duel_queue(joined_ms) where waiting;
create table public.dk_apple_duel_stats(player text primary key,wins integer not null default 0,losses integer not null default 0,draws integer not null default 0);
alter table public.dk_apple_duel_rooms enable row level security;
alter table public.dk_apple_duel_queue enable row level security;
alter table public.dk_apple_duel_stats enable row level security;
revoke all on public.dk_apple_duel_rooms,public.dk_apple_duel_queue,public.dk_apple_duel_stats from public,anon,authenticated;
grant all on public.dk_apple_duel_rooms,public.dk_apple_duel_queue,public.dk_apple_duel_stats to service_role;

create function public.dk_duel_view(rid uuid,who text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.dk_apple_duel_rooms; s public.dk_apple_duel_stats;seat integer;
begin
 select * into r from public.dk_apple_duel_rooms where id=rid;
 if not found or who not in (r.p1,r.p2) then raise exception 'Forbidden';end if;
 seat:=case when who=r.p1 then 1 else 2 end;
 select * into s from public.dk_apple_duel_stats where player=who;
 return jsonb_build_object('id',r.id,'seat',seat,'phase',r.phase,'revision',r.revision,'seed',r.seed,'board',r.board,'owners',r.owners,
 'players',jsonb_build_array(jsonb_build_object('name',r.name1,'character',r.pal1,'score',r.score1,'ready',r.ready1,'seen',r.seen1),jsonb_build_object('name',r.name2,'character',r.pal2,'score',r.score2,'ready',r.ready2,'seen',r.seen2)),
 'now',floor(extract(epoch from clock_timestamp())*1000)::bigint,'starts',r.starts_ms,'ends',r.ends_ms,'winner',r.winner,'reason',r.reason,'repairs',r.repairs,
 'stats',jsonb_build_object('wins',coalesce(s.wins,0),'losses',coalesce(s.losses,0),'draws',coalesce(s.draws,0)));
end $$;

create function public.dk_duel_finish_room(rid uuid,why text,win integer) returns void language plpgsql security invoker set search_path='' as $$
declare r public.dk_apple_duel_rooms;n bigint:=floor(extract(epoch from clock_timestamp())*1000)::bigint;valid boolean;
begin
 select * into r from public.dk_apple_duel_rooms where id=rid for update;
 if not found or r.phase='finished' then return;end if;
 valid:=r.phase='playing' and n>=r.starts_ms and why in ('time','cleared','forfeit','disconnect');
 update public.dk_apple_duel_rooms set phase='finished',reason=why,winner=win,finished_ms=n,revision=revision+1,recorded=true where id=rid;
 if valid and not r.recorded then
  insert into public.dk_apple_duel_stats(player,wins,losses,draws) values(r.p1,case when win=1 then 1 else 0 end,case when win=2 then 1 else 0 end,case when win=0 then 1 else 0 end)
  on conflict(player) do update set wins=public.dk_apple_duel_stats.wins+excluded.wins,losses=public.dk_apple_duel_stats.losses+excluded.losses,draws=public.dk_apple_duel_stats.draws+excluded.draws;
  insert into public.dk_apple_duel_stats(player,wins,losses,draws) values(r.p2,case when win=2 then 1 else 0 end,case when win=1 then 1 else 0 end,case when win=0 then 1 else 0 end)
  on conflict(player) do update set wins=public.dk_apple_duel_stats.wins+excluded.wins,losses=public.dk_apple_duel_stats.losses+excluded.losses,draws=public.dk_apple_duel_stats.draws+excluded.draws;
 end if;
 update public.dk_apple_duel_queue set room_id=null,waiting=false,seen_ms=0 where room_id=rid;
end $$;

create function public.dk_duel_refresh(rid uuid) returns boolean language plpgsql security invoker set search_path='' as $$
declare r public.dk_apple_duel_rooms;n bigint:=floor(extract(epoch from clock_timestamp())*1000)::bigint;win integer;cutoff bigint;
begin
 select * into r from public.dk_apple_duel_rooms where id=rid for update;
 if not found or r.phase='finished' then return false;end if;
 win:=case when r.score1>r.score2 then 1 when r.score2>r.score1 then 2 else 0 end;
 if r.phase='ready' and n-r.created_ms>45000 then perform public.dk_duel_finish_room(rid,'no_show',0);return true;
 elsif r.phase='playing' then
  cutoff:=least(n,r.ends_ms);
  if cutoff-r.seen1>30000 and cutoff-r.seen2>30000 then perform public.dk_duel_finish_room(rid,'both_left',0);return true;
  elsif cutoff-r.seen1>30000 then perform public.dk_duel_finish_room(rid,'disconnect',2);return true;
  elsif cutoff-r.seen2>30000 then perform public.dk_duel_finish_room(rid,'disconnect',1);return true;
  elsif n>=r.ends_ms then perform public.dk_duel_finish_room(rid,'time',win);return true;
  end if;
 end if;
 return false;
end $$;

create function public.dk_duel_sync(rid uuid,who text,is_ready boolean default true) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.dk_apple_duel_rooms;n bigint:=floor(extract(epoch from clock_timestamp())*1000)::bigint;changed boolean;note jsonb:='[]'::jsonb;
begin
 select * into r from public.dk_apple_duel_rooms where id=rid for update;
 if not found or who not in(r.p1,r.p2) then raise exception 'Forbidden';end if;
 changed:=public.dk_duel_refresh(rid);select * into r from public.dk_apple_duel_rooms where id=rid;
 if r.phase<>'finished' then
  if who=r.p1 then
   if is_ready and not r.ready1 then changed:=true;end if;
   update public.dk_apple_duel_rooms set seen1=n,ready1=ready1 or is_ready where id=rid;
  else
   if is_ready and not r.ready2 then changed:=true;end if;
   update public.dk_apple_duel_rooms set seen2=n,ready2=ready2 or is_ready where id=rid;
  end if;
  select * into r from public.dk_apple_duel_rooms where id=rid;
  if r.phase='ready' and r.ready1 and r.ready2 then update public.dk_apple_duel_rooms set phase='playing',starts_ms=n+4000,ends_ms=n+124000 where id=rid;changed:=true;end if;
  if changed then update public.dk_apple_duel_rooms set revision=revision+1 where id=rid;end if;
 end if;
 if changed then note:=jsonb_build_array('apple-duel:'||rid::text);end if;
 return jsonb_build_object('room',public.dk_duel_view(rid,who),'notify',note);
end $$;

create function public.dk_duel_match(who text,nick text,pal text,game_seed bigint,layout integer[]) returns jsonb language plpgsql security invoker set search_path='' as $$
declare q public.dk_apple_duel_queue;other public.dk_apple_duel_queue;rid uuid;n bigint:=floor(extract(epoch from clock_timestamp())*1000)::bigint;existing jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended('dailykit.apple.duel.match',0));
 if length(who)<>64 or char_length(nick) not between 1 and 12 or pal not in ('timer','compound','spelling','lunar','pdf-jpg','morse') or cardinality(layout)<>80 then raise exception 'Invalid request';end if;
 select * into q from public.dk_apple_duel_queue where player=who;
 if found and q.room_id is not null then
  existing:=public.dk_duel_sync(q.room_id,who,false);
  if existing->'room'->>'phase'<>'finished' then return existing;end if;
 end if;
 if(select count(*) from public.dk_apple_duel_rooms where created_ms>n-3600000 and who in (p1,p2))>=60 then raise exception 'Rate limited';end if;
 delete from public.dk_apple_duel_rooms where created_ms<n-604800000;
 delete from public.dk_apple_duel_queue where seen_ms<n-86400000 and room_id is null;
 insert into public.dk_apple_duel_queue(player,name,pal,joined_ms,seen_ms,waiting) values(who,nick,pal,n,n,true)
 on conflict(player) do update set name=excluded.name,pal=excluded.pal,seen_ms=n,joined_ms=case when public.dk_apple_duel_queue.waiting and public.dk_apple_duel_queue.seen_ms>n-12000 then public.dk_apple_duel_queue.joined_ms else n end,waiting=true,room_id=null;
 select * into q from public.dk_apple_duel_queue where player=who;
 select * into other from public.dk_apple_duel_queue where player<>who and waiting and room_id is null and seen_ms>n-12000 order by joined_ms,player limit 1 for update;
 if found then
  insert into public.dk_apple_duel_rooms(p1,p2,name1,name2,pal1,pal2,seed,board,seen1,seen2,created_ms)
  values(other.player,who,other.name,nick,other.pal,pal,game_seed,layout,n,n,n) returning id into rid;
  update public.dk_apple_duel_queue set waiting=false,room_id=rid where player in(who,other.player);
  return jsonb_build_object('room',public.dk_duel_view(rid,who),'notify',jsonb_build_array('apple-queue:'||other.notify::text,'apple-queue:'||q.notify::text));
 end if;
 return jsonb_build_object('queue',jsonb_build_object('topic','apple-queue:'||q.notify::text,'waiting',(select count(*) from public.dk_apple_duel_queue where waiting and room_id is null and seen_ms>n-12000),'now',n),'notify','[]'::jsonb);
end $$;

create function public.dk_duel_claim(rid uuid,who text,expected integer,a integer,b integer,next_board integer[],repair boolean) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.dk_apple_duel_rooms;n bigint:=floor(extract(epoch from clock_timestamp())*1000)::bigint;seat integer;x integer;y integer;i integer;total integer:=0;cells integer[]:='{}';ownership integer[];changed boolean;
begin
 select * into r from public.dk_apple_duel_rooms where id=rid for update;
 if not found or who not in (r.p1,r.p2) then raise exception 'Forbidden';end if;
 changed:=public.dk_duel_refresh(rid);select * into r from public.dk_apple_duel_rooms where id=rid;
 if r.phase<>'playing' or n<r.starts_ms then return jsonb_build_object('accepted',false,'code','not_playing','room',public.dk_duel_view(rid,who),'notify',case when changed then jsonb_build_array('apple-duel:'||rid::text) else '[]'::jsonb end);end if;
 if r.revision<>expected then return jsonb_build_object('accepted',false,'code','stale','room',public.dk_duel_view(rid,who));end if;
 seat:=case when who=r.p1 then 1 else 2 end;
 if (seat=1 and n-r.action1<100) or (seat=2 and n-r.action2<100) then return jsonb_build_object('accepted',false,'code','slow','room',public.dk_duel_view(rid,who));end if;
 if a not between 0 and 63 or b not between 0 and 63 or cardinality(next_board)<>80 then raise exception 'Invalid move';end if;
 for y in least(a/8,b/8)..greatest(a/8,b/8) loop
  for x in least(a%8,b%8)..greatest(a%8,b%8) loop i:=y*8+x+1;if r.board[i]>0 then total:=total+r.board[i];cells:=array_append(cells,i);end if;end loop;
 end loop;
 if total<>10 or cardinality(cells)<2 then return jsonb_build_object('accepted',false,'code','sum','room',public.dk_duel_view(rid,who));end if;
 ownership:=r.owners;
 for i in 1..80 loop
  if i=any(cells) then if next_board[i]<>0 then raise exception 'Invalid board';end if;ownership[i]:=seat;
  elsif r.board[i]=0 then if next_board[i]<>0 then raise exception 'Invalid board';end if;
  elsif next_board[i] not between 1 and 9 or (not repair and next_board[i]<>r.board[i]) then raise exception 'Invalid board';end if;
 end loop;
 update public.dk_apple_duel_rooms set board=next_board,owners=ownership,score1=score1+case when seat=1 then cardinality(cells) else 0 end,score2=score2+case when seat=2 then cardinality(cells) else 0 end,
 action1=case when seat=1 then n else action1 end,action2=case when seat=2 then n else action2 end,
 seen1=case when seat=1 then n else seen1 end,seen2=case when seat=2 then n else seen2 end,repairs=repairs+case when repair then 1 else 0 end,revision=revision+1 where id=rid;
 if not exists(select 1 from unnest(next_board) v where v>0) then
  select * into r from public.dk_apple_duel_rooms where id=rid;
  perform public.dk_duel_finish_room(rid,'cleared',case when r.score1>r.score2 then 1 when r.score2>r.score1 then 2 else 0 end);
 end if;
 return jsonb_build_object('accepted',true,'points',cardinality(cells),'room',public.dk_duel_view(rid,who),'notify',jsonb_build_array('apple-duel:'||rid::text));
end $$;

create function public.dk_duel_leave(who text,rid uuid default null) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.dk_apple_duel_rooms;q public.dk_apple_duel_queue;target uuid;n bigint:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
begin
 perform pg_advisory_xact_lock(hashtextextended('dailykit.apple.duel.match',0));
 select * into q from public.dk_apple_duel_queue where player=who;target:=coalesce(rid,q.room_id);
 if target is not null then
  select * into r from public.dk_apple_duel_rooms where id=target for update;
  if not found or who not in(r.p1,r.p2) then raise exception 'Forbidden';end if;
  perform public.dk_duel_refresh(target);select * into r from public.dk_apple_duel_rooms where id=target;
  if r.phase<>'finished' then
   if r.phase='playing' and n>=r.starts_ms then perform public.dk_duel_finish_room(target,'forfeit',case when who=r.p1 then 2 else 1 end);
   else perform public.dk_duel_finish_room(target,'cancelled',0);end if;
  end if;
  update public.dk_apple_duel_queue set waiting=false,seen_ms=0 where player=who and room_id is null;
  return jsonb_build_object('room',public.dk_duel_view(target,who),'notify',jsonb_build_array('apple-duel:'||target::text));
 end if;
 update public.dk_apple_duel_queue set waiting=false,seen_ms=0 where player=who;
 return jsonb_build_object('cancelled',true,'notify','[]'::jsonb);
end $$;

revoke all on function public.dk_duel_view(uuid,text),public.dk_duel_finish_room(uuid,text,integer),public.dk_duel_refresh(uuid),public.dk_duel_sync(uuid,text,boolean),public.dk_duel_match(text,text,text,bigint,integer[]),public.dk_duel_claim(uuid,text,integer,integer,integer,integer[],boolean),public.dk_duel_leave(text,uuid) from public,anon,authenticated;
grant execute on function public.dk_duel_view(uuid,text),public.dk_duel_finish_room(uuid,text,integer),public.dk_duel_refresh(uuid),public.dk_duel_sync(uuid,text,boolean),public.dk_duel_match(text,text,text,bigint,integer[]),public.dk_duel_claim(uuid,text,integer,integer,integer,integer[],boolean),public.dk_duel_leave(text,uuid) to service_role;
