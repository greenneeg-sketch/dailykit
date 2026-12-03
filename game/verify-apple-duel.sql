begin;
do $$
declare a text:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
b text:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
c text:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
layout integer[]:=array_fill(5,array[64])||array_fill(0,array[16]);next_board integer[];x jsonb;y jsonb;rid uuid;n bigint;i integer;
begin
 n:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 x:=public.dk_duel_match(a,'QA_SQL_A','timer',42,layout);assert x->'queue' is not null,'first player waits';
 x:=public.dk_duel_match(a,'QA_SQL_A','timer',42,layout);assert x->'room' is null,'cannot self-match';
 update public.dk_apple_duel_queue set seen_ms=n-13000 where player=a;
 x:=public.dk_duel_match(b,'QA_SQL_B','morse',42,layout);assert x->'queue' is not null,'stale waiting player excluded';
 x:=public.dk_duel_match(a,'QA_SQL_A','timer',42,layout);rid:=(x->'room'->>'id')::uuid;assert rid is not null,'live opponent paired';
 begin perform public.dk_duel_view(rid,c);raise exception 'Outsider was permitted';exception when others then if sqlerrm<>'Forbidden' then raise;end if;end;
 x:=public.dk_duel_sync(rid,a,true);assert x->'room'->>'phase'='ready','wait for both ready';
 x:=public.dk_duel_sync(rid,b,true);assert x->'room'->>'phase'='playing','countdown when both ready';
 next_board:=layout;next_board[1]:=0;next_board[2]:=0;
 x:=public.dk_duel_claim(rid,a,(x->'room'->>'revision')::integer,0,1,next_board,false);assert (x->>'accepted')::boolean=false,'cannot claim before countdown';
 n:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 update public.dk_apple_duel_rooms set starts_ms=n-1000,ends_ms=n+100000,seen1=n-31000,seen2=n where id=rid;
 -- Seat 1 is the older fresh waiting player b, so b times out and a wins.
 x:=public.dk_duel_sync(rid,a,true);assert x->'room'->>'reason'='disconnect','grace expiry settles match';assert (x->'room'->'stats'->>'wins')::integer=1,'present player wins';
 y:=public.dk_duel_sync(rid,a,true);assert (y->'room'->'stats'->>'wins')::integer=1,'settlement idempotent';
 x:=public.dk_duel_match(a,'QA_SQL_A','timer',43,layout);x:=public.dk_duel_match(b,'QA_SQL_B','morse',43,layout);rid:=(x->'room'->>'id')::uuid;
 update public.dk_apple_duel_rooms set created_ms=n-46000 where id=rid;
 x:=public.dk_duel_sync(rid,a,false);assert x->'room'->>'reason'='no_show','unready match expires';assert (x->'room'->'stats'->>'wins')::integer=1,'no-show not scored';
 x:=public.dk_duel_match(a,'QA_SQL_A','timer',44,layout);x:=public.dk_duel_match(b,'QA_SQL_B','morse',44,layout);rid:=(x->'room'->>'id')::uuid;
 perform public.dk_duel_sync(rid,a,true);perform public.dk_duel_sync(rid,b,true);
 n:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 update public.dk_apple_duel_rooms set starts_ms=n-120001,ends_ms=n-1,score1=4,score2=4,seen1=n,seen2=n where id=rid;
 x:=public.dk_duel_sync(rid,a,true);assert x->'room'->>'reason'='time','deadline authoritative';assert (x->'room'->>'winner')::integer=0,'equal score is draw';assert (x->'room'->'stats'->>'draws')::integer=1,'draw counted';
 x:=public.dk_duel_match(a,'QA_SQL_A','timer',45,layout);x:=public.dk_duel_match(b,'QA_SQL_B','morse',45,layout);rid:=(x->'room'->>'id')::uuid;
 perform public.dk_duel_sync(rid,a,true);x:=public.dk_duel_sync(rid,b,true);
 n:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 update public.dk_apple_duel_rooms set starts_ms=n-1000,ends_ms=n+120000 where id=rid;
 next_board:=layout;
 for i in 0..31 loop
  update public.dk_apple_duel_rooms set action1=0 where id=rid;
  next_board[i*2+1]:=0;next_board[i*2+2]:=0;
  x:=public.dk_duel_claim(rid,a,(x->'room'->>'revision')::integer,i*2,i*2+1,next_board,false);
  assert (x->>'accepted')::boolean,'each disjoint pair accepted';
 end loop;
 assert x->'room'->>'phase'='finished','empty board ends match';assert x->'room'->>'reason'='cleared','correct completion reason';
 assert (x->'room'->'players'->0->>'score')::integer=64,'all cells counted exactly once';assert (x->'room'->'stats'->>'wins')::integer=2,'board completion result counted';
 x:=public.dk_duel_match(a,'QA_SQL_A','timer',46,layout);x:=public.dk_duel_match(b,'QA_SQL_B','morse',46,layout);rid:=(x->'room'->>'id')::uuid;
 perform public.dk_duel_sync(rid,a,true);perform public.dk_duel_sync(rid,b,true);
 n:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 update public.dk_apple_duel_rooms set starts_ms=n-130000,ends_ms=n-10000,seen1=n-90000,seen2=n-90000 where id=rid;
 x:=public.dk_duel_sync(rid,a,true);assert x->'room'->>'reason'='both_left','both disconnected before deadline cancels, even when returning after deadline';
 assert (x->'room'->'stats'->>'draws')::integer=1,'both-left not counted as draw';
 x:=public.dk_duel_match(a,'QA_SQL_A','timer',47,layout);x:=public.dk_duel_match(b,'QA_SQL_B','morse',47,layout);rid:=(x->'room'->>'id')::uuid;
 perform public.dk_duel_sync(rid,a,true);perform public.dk_duel_sync(rid,b,true);
 n:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 update public.dk_apple_duel_rooms set starts_ms=n-240000,ends_ms=n-120000,seen1=n-130000,seen2=n-130000 where id=rid;
 x:=public.dk_duel_sync(rid,a,true);assert x->'room'->>'reason'='time','disconnect shortly before time limit still uses time result';


end $$;
rollback;
