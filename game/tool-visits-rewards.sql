create schema dk_analytics;
revoke all on schema dk_analytics from public;

-- Anonymous browser-day counters, with no personal data or historic estimates.
create table dk_analytics.dk_visit_days(day date primary key, visits bigint not null default 0 check(visits>=0));
create table dk_analytics.dk_visit_devices(day date not null, device_hash text not null, primary key(day,device_hash));
alter table dk_analytics.dk_visit_days enable row level security;
alter table dk_analytics.dk_visit_devices enable row level security;
revoke all on dk_analytics.dk_visit_days,dk_analytics.dk_visit_devices from public,anon,authenticated;
create function dk_analytics.dk_visit(p_device text) returns jsonb language plpgsql security definer set search_path='' as $$
declare today date:=(now() at time zone 'Asia/Seoul')::date;added int:=0;v_hash text;
begin
 if p_device is not null then
  if p_device !~ '^[a-f0-9]{64}$' then raise exception 'Invalid visitor key';end if;
  -- Per-day hashes cannot be linked across dates in retained device rows.
  v_hash:=encode(extensions.digest(p_device||':'||today::text,'sha256'),'hex');
  insert into dk_analytics.dk_visit_devices values(today,v_hash) on conflict do nothing;
  get diagnostics added=row_count;
  if added=1 then
   insert into dk_analytics.dk_visit_days values(today,1) on conflict(day) do update set visits=dk_analytics.dk_visit_days.visits+1;
   delete from dk_analytics.dk_visit_devices where day<today-2;
  end if;
 end if;
 return jsonb_build_object('day',today,'today',coalesce((select visits from dk_analytics.dk_visit_days where day=today),0),
 'total',coalesce((select sum(visits) from dk_analytics.dk_visit_days),0),'since',(select min(day) from dk_analytics.dk_visit_days));
end $$;
revoke all on function dk_analytics.dk_visit(text) from public;
grant execute on function dk_analytics.dk_visit(text) to anon,authenticated;
grant usage on schema dk_analytics to anon,authenticated;
create function public.dk_browser_visit(p_device text default null) returns jsonb language sql security invoker set search_path='' as $$select dk_analytics.dk_visit(p_device)$$;
revoke all on function public.dk_browser_visit(text) from public;
grant execute on function public.dk_browser_visit(text) to anon,authenticated;

create table private.dk_tool_visits(user_id uuid not null references auth.users(id) on delete cascade,day date not null,tool text not null,started_at timestamptz not null default now(),primary key(user_id,day,tool));
alter table private.dk_tool_visits enable row level security;
revoke all on private.dk_tool_visits from public,anon,authenticated;
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_kind_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_kind_check check(kind in ('checkin','first_clear','replay','streak_bonus','heart_purchase','style_purchase','mission_reward','weekly_reward','pass_purchase','tool_use','tool_bonus'));
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_amount_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_amount_check check(
 (kind='checkin' and amount=20) or (kind='first_clear' and amount=10) or (kind='replay' and amount=2) or (kind='streak_bonus' and amount=100)
 or (kind='heart_purchase' and amount=-20) or (kind='style_purchase' and amount in (-60,-120,-200)) or (kind='mission_reward' and amount in (5,10))
 or (kind='weekly_reward' and amount in (10,20,40,60,100)) or (kind='pass_purchase' and amount in (-40,-70,-100,-130))
 or (kind='tool_use' and amount=3) or (kind='tool_bonus' and amount=5));
create function private.dk_tools(p_action text,p_tool text) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();sess uuid;today date:=(now() at time zone 'Asia/Seoul')::date;bal bigint;qty int:=0;counted int;began timestamptz;why text:='ok';bonus int:=0;event text;wait_seconds int:=0;
begin
 if uid is null or auth.jwt()->>'is_anonymous'='true' then raise exception 'Sign in required';end if;
 sess:=(auth.jwt()->>'session_id')::uuid;
 if sess is null or not exists(select 1 from auth.sessions where id=sess and user_id=uid) then raise exception 'Session expired';end if;
 if not exists(select 1 from public.dk_member_profiles where user_id=uid) then raise exception 'Save your nickname first';end if;
 if p_action not in ('state','begin','claim') or p_action is null then raise exception 'Unknown action';end if;
 if p_action<>'state' and (p_tool is null or not(p_tool=any(array['timer','stopwatch','clock','dday','date','age','world','discount','unit','bundle','split','compress','resize','crop','convert','redact','wheel','draw','teams','food','count','clean','dedupe','compound','exchange','gold','crypto','morse','units','qr','percent','savings','loan','photo-pdf','color','password','interval','checklist','pdf-jpg','pdf-merge','pdf-split','pdf-delete','batch-images','id-photo','signature','vat','pay','business-days','text-diff','replace','metadata','stock-average','fortune','saju-lottery','lunar','capital-gains','market-dashboard','keyboard']))) then raise exception 'Unknown tool';end if;
 insert into public.dk_member_wallets(user_id) values(uid) on conflict do nothing;
 select gp into bal from public.dk_member_wallets where user_id=uid for update;
 select count(*) into counted from public.dk_gp_ledger where user_id=uid and reward_day=today and kind='tool_use';
 event:='tool:v1:'||today||':'||p_tool;
 if p_action<>'state' then
  if exists(select 1 from public.dk_gp_ledger where user_id=uid and event_key=event) then why:='already';
  elsif counted>=5 then why:='daily_limit';
  else
   if p_action='begin' then
    insert into private.dk_tool_visits(user_id,day,tool) values(uid,today,p_tool) on conflict do nothing;
    delete from private.dk_tool_visits where user_id=uid and day<today;
   end if;
   select started_at into began from private.dk_tool_visits where user_id=uid and day=today and tool=p_tool;
   if began is null then why:='not_started';
   else
    wait_seconds:=greatest(0,ceil(extract(epoch from began+interval '15 seconds'-now()))::int);
    if p_action='claim' then
     if wait_seconds>0 then why:='wait';
     else
      insert into public.dk_gp_ledger(user_id,event_key,kind,game,amount,reward_day) values(uid,event,'tool_use',p_tool,3,today);
      counted:=counted+1;qty:=3;why:='claimed';
      if counted=3 then
       insert into public.dk_gp_ledger(user_id,event_key,kind,amount,reward_day) values(uid,'tool_bonus:v1:'||today,'tool_bonus',5,today);
       bonus:=5;
      end if;
      update public.dk_member_wallets set gp=gp+qty+bonus where user_id=uid returning gp into bal;
     end if;
    end if;
   end if;
  end if;
 end if;
 return jsonb_build_object('day',today,'reset_at',(today+1)::timestamp at time zone 'Asia/Seoul','server_time',now(),'balance',bal,'amount',qty+bonus,'bonus',bonus,'count',counted,'limit',5,'wait_seconds',wait_seconds,'reason',why,
 'earned',coalesce((select sum(amount) from public.dk_gp_ledger where user_id=uid and reward_day=today and kind in ('tool_use','tool_bonus')),0),
 'tools',coalesce((select jsonb_agg(game order by id) from public.dk_gp_ledger where user_id=uid and reward_day=today and kind='tool_use'),'[]'::jsonb));
end $$;
revoke all on function private.dk_tools(text,text) from public,anon;
grant execute on function private.dk_tools(text,text) to authenticated;
create function public.dk_daily_tools(p_action text default 'state',p_tool text default null) returns jsonb language sql security invoker set search_path='' as $$select private.dk_tools(p_action,p_tool)$$;
revoke all on function public.dk_daily_tools(text,text) from public,anon;
grant execute on function public.dk_daily_tools(text,text) to authenticated;
