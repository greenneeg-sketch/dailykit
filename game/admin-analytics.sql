
create table dk_analytics.admin_emails(email text primary key);
insert into dk_analytics.admin_emails values('admin@example.invalid');
create table dk_analytics.usage_totals(day date not null,kind text not null,item text not null,source text not null,device text not null,n bigint not null default 0,primary key(day,kind,item,source,device));
create table dk_analytics.usage_seen(day date not null,device_hash text not null,event_key text not null,primary key(day,device_hash,event_key));
create table dk_analytics.usage_rate(day date not null,device_hash text not null,n int not null,primary key(day,device_hash));
create table dk_analytics.usage_meta(id boolean primary key default true check(id),started_on date not null default (now() at time zone 'Asia/Seoul')::date,cleaned_on date);
insert into dk_analytics.usage_meta(id) values(true);
alter table dk_analytics.admin_emails enable row level security;
alter table dk_analytics.usage_totals enable row level security;
alter table dk_analytics.usage_seen enable row level security;
alter table dk_analytics.usage_rate enable row level security;
alter table dk_analytics.usage_meta enable row level security;
revoke all on dk_analytics.admin_emails,dk_analytics.usage_totals,dk_analytics.usage_seen,dk_analytics.usage_rate,dk_analytics.usage_meta from public,anon,authenticated;
create function dk_analytics.is_admin() returns boolean language sql security definer set search_path='' as $$
 select auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false')<>'true' and exists(
 select 1 from auth.users u join auth.sessions s on s.user_id=u.id join dk_analytics.admin_emails a on a.email=lower(u.email)
 where u.id=auth.uid() and u.email_confirmed_at is not null and s.id=(auth.jwt()->>'session_id')::uuid)
$$;
revoke all on function dk_analytics.is_admin() from public,anon;
grant execute on function dk_analytics.is_admin() to authenticated;
create function public.dk_analytics_access() returns boolean language sql security invoker set search_path='' as $$select dk_analytics.is_admin()$$;
revoke all on function public.dk_analytics_access() from public,anon;
grant execute on function public.dk_analytics_access() to authenticated;
create function dk_analytics.record_usage(p_device text,p_id uuid,p_kind text,p_item text,p_source text,p_agent text) returns boolean language plpgsql security definer set search_path='' as $$
declare d date:=(now() at time zone 'Asia/Seoul')::date;h text;added int;allowed int;key text;
begin
 if p_device is null or p_device!~'^[a-f0-9]{64}$' or p_id is null then raise exception 'Invalid event';end if;
 if p_kind is null or p_kind not in ('entry','view','use','start','finish') or p_item is null or not(p_item=any(array['timer','stopwatch','clock','dday','date','age','world','discount','unit','bundle','split','compress','resize','crop','convert','redact','wheel','draw','teams','food','count','clean','dedupe','compound','exchange','gold','crypto','morse','units','qr','percent','savings','loan','photo-pdf','color','password','interval','checklist','pdf-jpg','pdf-merge','pdf-split','pdf-delete','batch-images','id-photo','signature','vat','pay','business-days','text-diff','replace','metadata','stock-average','fortune','saju-lottery','lunar','capital-gains','market-dashboard','keyboard','home','other','puzzle','sudoku','apple','play','friends','apple-duel'])) then raise exception 'Unknown event';end if;
 if p_source is null or length(p_source)>120 or p_source!~'^[a-z0-9.-]+$' or p_agent is null or p_agent not in('mobile','desktop','tablet') then raise exception 'Invalid category';end if;
 if p_kind in('start','finish') and p_item not in('puzzle','sudoku','apple','play','friends','apple-duel') then raise exception 'Not a game';end if;
 h:=encode(extensions.digest(p_device||':'||d::text,'sha256'),'hex');key:=case when p_kind='entry' then 'entry' else p_kind||':'||p_id end;
 insert into dk_analytics.usage_rate values(d,h,1) on conflict(day,device_hash) do update set n=dk_analytics.usage_rate.n+1 where dk_analytics.usage_rate.n<500 returning n into allowed;
 if allowed is null then return false;end if;
 insert into dk_analytics.usage_seen values(d,h,key) on conflict do nothing;get diagnostics added=row_count;
 if added=1 then insert into dk_analytics.usage_totals values(d,p_kind,p_item,p_source,p_agent,1) on conflict(day,kind,item,source,device) do update set n=dk_analytics.usage_totals.n+1;end if;
 update dk_analytics.usage_meta set cleaned_on=d where id and (cleaned_on is null or cleaned_on<d);
 if found then delete from dk_analytics.usage_seen where day<d-6;delete from dk_analytics.usage_rate where day<d-6;end if;
 return added=1;
end $$;
revoke all on function dk_analytics.record_usage(text,uuid,text,text,text,text) from public;
grant execute on function dk_analytics.record_usage(text,uuid,text,text,text,text) to anon,authenticated;
create function public.dk_record_usage(p_device text,p_id uuid,p_kind text,p_item text,p_source text,p_agent text) returns boolean language sql security invoker set search_path='' as $$select dk_analytics.record_usage(p_device,p_id,p_kind,p_item,p_source,p_agent)$$;
revoke all on function public.dk_record_usage(text,uuid,text,text,text,text) from public;
grant execute on function public.dk_record_usage(text,uuid,text,text,text,text) to anon,authenticated;
create function dk_analytics.dashboard(p_days int) returns jsonb language plpgsql security definer set search_path='' as $$
declare first_day date;today date:=(now() at time zone 'Asia/Seoul')::date;payload jsonb;
begin
 if not dk_analytics.is_admin() then raise exception 'Admin access required' using errcode='42501';end if;
 if p_days is null or p_days not in(1,7,30,90) then raise exception 'Unsupported range';end if;
 first_day:=today-p_days+1;
 with days as(select generate_series(first_day,today,'1 day')::date d), daily as(
 select d as day,coalesce((select visits from dk_analytics.dk_visit_days v where v.day=d),0) visits,
 coalesce((select sum(n) from dk_analytics.usage_totals u where u.day=d and kind='entry'),0) attributed_visits,
 coalesce((select sum(n) from dk_analytics.usage_totals u where u.day=d and kind='view'),0) views,
 coalesce((select sum(n) from dk_analytics.usage_totals u where u.day=d and kind='use'),0) uses,
 coalesce((select sum(n) from dk_analytics.usage_totals u where u.day=d and kind='start'),0) starts,
 coalesce((select sum(n) from dk_analytics.usage_totals u where u.day=d and kind='finish'),0) finishes from days)
 select jsonb_build_object('from',first_day,'to',today,'started_on',(select started_on from dk_analytics.usage_meta where id),'daily',(select jsonb_agg(to_jsonb(daily) order by day) from daily),
 'sources',coalesce((select jsonb_agg(to_jsonb(s)) from (select source,sum(n) visits from dk_analytics.usage_totals where day>=first_day and day<=today and kind='entry' group by source order by visits desc limit 30)s),'[]'::jsonb),
 'items',coalesce((select jsonb_agg(to_jsonb(s)) from (select item,sum(n) filter(where kind='view') views,sum(n) filter(where kind='use') uses,sum(n) filter(where kind='start') starts,sum(n) filter(where kind='finish') finishes from dk_analytics.usage_totals where day>=first_day and day<=today group by item order by coalesce(sum(n) filter(where kind='use'),0)+coalesce(sum(n) filter(where kind='start'),0) desc,coalesce(sum(n) filter(where kind='view'),0) desc)s),'[]'::jsonb),
 'devices',coalesce((select jsonb_agg(to_jsonb(s)) from(select device,sum(n) visits from dk_analytics.usage_totals where day>=first_day and day<=today and kind='entry' group by device)s),'[]'::jsonb),
 'gp',coalesce((select sum(amount) from public.dk_gp_ledger where reward_day>=first_day and reward_day<=today and kind in('tool_use','tool_bonus')),0)) into payload;
 return payload;
end $$;
revoke all on function dk_analytics.dashboard(int) from public,anon;
grant execute on function dk_analytics.dashboard(int) to authenticated;
create function public.dk_analytics_dashboard(p_days int default 7) returns jsonb language sql security invoker set search_path='' as $$select dk_analytics.dashboard(p_days)$$;
revoke all on function public.dk_analytics_dashboard(int) from public,anon;
grant execute on function public.dk_analytics_dashboard(int) to authenticated;
