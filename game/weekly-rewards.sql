-- Server-owned weekly snapshots. No client can supply a rank, score or amount.
create table private.dk_weekly_closures(week_start date not null,game text not null check(game in ('puzzle','sudoku','apple-stage','apple','challenge')),closed_at timestamptz not null default now(),primary key(week_start,game));
create table private.dk_weekly_results(week_start date not null,game text not null,user_id uuid not null references auth.users(id) on delete cascade,rank bigint not null,qualifying int not null,amount int not null check(amount in(0,10,20,40,60,100)),primary key(week_start,game,user_id),foreign key(week_start,game) references private.dk_weekly_closures(week_start,game));
alter table private.dk_weekly_closures enable row level security;
alter table private.dk_weekly_results enable row level security;
revoke all on private.dk_weekly_closures,private.dk_weekly_results from public,anon,authenticated;
grant all on private.dk_weekly_closures,private.dk_weekly_results to service_role;

alter table public.dk_gp_ledger drop constraint dk_gp_ledger_kind_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_kind_check check(kind in('checkin','first_clear','replay','streak_bonus','heart_purchase','style_purchase','mission_reward','weekly_reward'));
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_amount_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_amount_check check(
(kind='checkin' and amount=20) or(kind='first_clear' and amount=10) or(kind='replay' and amount=2) or(kind='streak_bonus' and amount=100) or(kind='heart_purchase' and amount=-20) or(kind='style_purchase' and amount in(-60,-120,-200)) or(kind='mission_reward' and amount in(5,10)) or(kind='weekly_reward' and amount in(10,20,40,60,100)));

create function private.dk_weekly_rows(p_week date,p_game text)
returns table(user_id uuid,place bigint,qualifying int) language sql security invoker set search_path='' as $$
 with raw as(
 select d.user_id uid,r.level,coalesce((r.result->>'score')::bigint,0) score,coalesce((r.result->>'stars')::bigint,0) stars,coalesce((r.result->>'duration')::bigint,0) duration,coalesce((r.result->>'completed')::bigint,0) completed,coalesce((r.result->>'rounds')::bigint,0) rounds,
 case when r.eligible and h.user_id=d.user_id then case when p_game in('puzzle','sudoku') then r.level::text else r.session_id::text end else null end clear_key
 from private.dk_gp_receipts r join private.dk_member_devices d on d.player=r.player and d.linked_at<(p_week+7)::timestamp at time zone 'Asia/Seoul'
 left join private.dk_heart_runs h on h.game=r.game and h.session_id=r.session_id
 where r.game=p_game and r.result is not null and r.verified_at>=p_week::timestamp at time zone 'Asia/Seoul' and r.verified_at<(p_week+7)::timestamp at time zone 'Asia/Seoul'
 ), per_stage as(select uid,level,max(score) score,max(stars) stars,min(duration) duration from raw where p_game in('puzzle','sudoku') group by uid,level),
 best_run as(select distinct on(uid) * from raw where p_game not in('puzzle','sudoku') and score>0 order by uid,completed desc,score desc,duration,rounds desc),
 totals as(select uid,count(*)::bigint levels,sum(score)::bigint score,sum(stars)::bigint stars,sum(duration)::bigint duration,0::bigint completed,0::bigint rounds from per_stage group by uid union all select uid,0,score,stars,duration,completed,rounds from best_run),
 visible as(select t.* from totals t join public.dk_member_league l on l.user_id=t.uid and l.enabled join public.dk_member_profiles p on p.user_id=t.uid)
 select uid,rank() over(order by case when p_game='sudoku' then levels else 0 end desc,case when p_game='sudoku' then stars else 0 end desc,completed desc,score desc,case when p_game='puzzle' then stars else 0 end desc,case when p_game='puzzle' then levels else 0 end desc,duration,rounds desc),
 (select count(distinct clear_key)::int from raw r where r.uid=v.uid) from visible v;
$$;
revoke all on function private.dk_weekly_rows(date,text) from public,anon,authenticated;

create function private.dk_close_week(p_week date,p_game text,p_now timestamptz) returns void language plpgsql security invoker set search_path='' as $$
declare this_week date:=date_trunc('week',p_now at time zone 'Asia/Seoul')::date;n int;
begin
 if p_game not in('puzzle','sudoku','apple-stage','apple','challenge') or p_game is null or p_week<date '2026-10-26' or p_week>=this_week or extract(isodow from p_week)<>1 then raise exception 'Invalid closed week';end if;
 -- The inserted closure row is the transaction lock and commit marker together.
 insert into private.dk_weekly_closures(week_start,game) values(p_week,p_game) on conflict do nothing;
 get diagnostics n=row_count;if n=0 then return;end if;
 insert into private.dk_weekly_results(week_start,game,user_id,rank,qualifying,amount)
 select p_week,p_game,user_id,place,qualifying,case when qualifying<3 then 0 when place=1 then 100 when place=2 then 60 when place=3 then 40 when place<=10 then 20 else 10 end from private.dk_weekly_rows(p_week,p_game);
end $$;
revoke all on function private.dk_close_week(date,text,timestamptz) from public,anon,authenticated;

create function private.dk_weekly_at(p_claim text,p_now timestamptz) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();sess uuid;today date:=(p_now at time zone 'Asia/Seoul')::date;this_week date:=date_trunc('week',p_now at time zone 'Asia/Seoul')::date;prev date:=this_week-7;bal bigint;qty int:=0;why text:='ok';g text;reward int;n int;items jsonb;
begin
 if uid is null or auth.jwt()->>'is_anonymous'='true' then raise exception 'Sign in required';end if;
 sess:=(auth.jwt()->>'session_id')::uuid;if sess is null or not exists(select 1 from auth.sessions where id=sess and user_id=uid) then raise exception 'Session expired';end if;
 if not exists(select 1 from public.dk_member_profiles where user_id=uid) then raise exception 'Save your nickname first';end if;
 if p_claim is not null and p_claim not in('puzzle','sudoku','apple-stage','apple','challenge') then raise exception 'Unknown game';end if;
 insert into public.dk_member_wallets(user_id) values(uid) on conflict do nothing;select gp into bal from public.dk_member_wallets where user_id=uid for update;
 if prev>=date '2026-10-26' then
  foreach g in array array['puzzle','sudoku','apple-stage','apple','challenge'] loop perform private.dk_close_week(prev,g,p_now);end loop;
 end if;
 if p_claim is not null then
  select amount into reward from private.dk_weekly_results where week_start=prev and game=p_claim and user_id=uid;
  if coalesce(reward,0)=0 then why:='not_ready';
  else
   insert into public.dk_gp_ledger(user_id,event_key,kind,game,amount,reward_day) values(uid,'weekly:v1:'||prev||':'||p_claim,'weekly_reward',p_claim,reward,today) on conflict(user_id,event_key) do nothing;
   get diagnostics n=row_count;if n=1 then qty:=reward;update public.dk_member_wallets set gp=gp+qty where user_id=uid returning gp into bal;why:='claimed';else why:='already';end if;
  end if;
 end if;
 with games(game,ord) as(values('puzzle',1),('sudoku',2),('apple-stage',3),('apple',4),('challenge',5))
 select jsonb_agg(jsonb_build_object('game',g.game,'current_rank',c.place,'qualifying',coalesce(c.qualifying,0),'previous_rank',s.rank,'reward',coalesce(s.amount,0),'claimed',exists(select 1 from public.dk_gp_ledger l where l.user_id=uid and l.event_key='weekly:v1:'||prev||':'||g.game)) order by ord) into items
 from games g left join lateral(select * from private.dk_weekly_rows(this_week,g.game) where user_id=uid) c on true left join private.dk_weekly_results s on s.week_start=prev and s.game=g.game and s.user_id=uid;
 return jsonb_build_object('week',this_week,'previous_week',prev,'ends_at',(this_week+7)::timestamp at time zone 'Asia/Seoul','claim_until',(this_week+7)::timestamp at time zone 'Asia/Seoul','balance',bal,'amount',qty,'reason',why,'games',items,'enabled',coalesce((select enabled from public.dk_member_league where user_id=uid),false));
end $$;
revoke all on function private.dk_weekly_at(text,timestamptz) from public,anon,authenticated;
create function private.dk_weekly(p_claim text) returns jsonb language sql security definer set search_path='' as $$select private.dk_weekly_at(p_claim,now())$$;
revoke all on function private.dk_weekly(text) from public,anon;
grant execute on function private.dk_weekly(text) to authenticated;
create function public.dk_weekly(p_claim text default null) returns jsonb language sql security invoker set search_path='' as $$select private.dk_weekly(p_claim)$$;
revoke all on function public.dk_weekly(text) from public,anon;
grant execute on function public.dk_weekly(text) to authenticated;
