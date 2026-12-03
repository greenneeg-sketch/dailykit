-- Permanent cosmetic ownership; all mutations share the GP wallet lock.
create table public.dk_member_styles(
 user_id uuid primary key references auth.users(id) on delete cascade,
 frame text not null default 'plain',owned text[] not null default array['plain']::text[],
 check(owned <@ array['plain','mint','starlight','brass']::text[] and 'plain'=any(owned)),
 check(frame=any(owned))
);
alter table public.dk_member_styles enable row level security;
revoke all on public.dk_member_styles from public,anon,authenticated;
grant select on public.dk_member_styles to authenticated;
grant all on public.dk_member_styles to service_role;
create policy styles_read_own on public.dk_member_styles for select to authenticated using((select auth.uid())=user_id);
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_kind_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_kind_check check(kind in ('checkin','first_clear','replay','streak_bonus','heart_purchase','style_purchase'));
alter table public.dk_gp_ledger drop constraint dk_gp_ledger_amount_check;
alter table public.dk_gp_ledger add constraint dk_gp_ledger_amount_check check((kind='checkin' and amount=20) or (kind='first_clear' and amount=10) or (kind='replay' and amount=2) or (kind='streak_bonus' and amount=100) or (kind='heart_purchase' and amount=-20) or (kind='style_purchase' and amount in (-60,-120,-200)));
create function private.dk_style_action(p_action text,p_item text,p_expected_price integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();sess uuid;bal bigint;s public.dk_member_styles;price integer;reason text:='ok';
begin
 if uid is null or auth.jwt()->>'is_anonymous'='true' then raise exception 'Sign in required';end if;
 sess:=(auth.jwt()->>'session_id')::uuid;
 if sess is null or not exists(select 1 from auth.sessions where id=sess and user_id=uid) then raise exception 'Session expired';end if;
 if not exists(select 1 from public.dk_member_profiles where user_id=uid) then raise exception 'Save your nickname first';end if;
 insert into public.dk_member_wallets(user_id) values(uid) on conflict do nothing;
 select gp into bal from public.dk_member_wallets where user_id=uid for update;
 insert into public.dk_member_styles(user_id) values(uid) on conflict do nothing;
 select * into s from public.dk_member_styles where user_id=uid for update;
 if p_action in ('buy','equip') then
  price:=case p_item when 'plain' then 0 when 'mint' then 60 when 'starlight' then 120 when 'brass' then 200 end;
  if price is null then raise exception 'Unknown style';end if;
  if p_action='equip' then
   if not p_item=any(s.owned) then raise exception 'Style not owned';end if;
   update public.dk_member_styles set frame=p_item where user_id=uid;
  elsif p_item=any(s.owned) then reason:='already';
  elsif p_expected_price is distinct from price then reason:='price_changed';
  elsif bal<price then reason:='insufficient_gp';
  else
   insert into public.dk_gp_ledger(user_id,event_key,kind,amount,reward_day) values(uid,'style:'||p_item,'style_purchase',-price,(now() at time zone 'Asia/Seoul')::date);
   update public.dk_member_wallets set gp=gp-price where user_id=uid returning gp into bal;
   update public.dk_member_styles set owned=array_append(owned,p_item),frame=p_item where user_id=uid;
   reason:='purchased';
  end if;
 elsif p_action is distinct from 'state' then raise exception 'Unknown action';end if;
 select * into s from public.dk_member_styles where user_id=uid;
 return jsonb_build_object('frame',s.frame,'owned',s.owned,'balance',bal,'reason',reason,'prices',jsonb_build_object('plain',0,'mint',60,'starlight',120,'brass',200));
end$$;
revoke all on function private.dk_style_action(text,text,integer) from public,anon;
grant execute on function private.dk_style_action(text,text,integer) to authenticated;
create function public.dk_styles(p_action text default 'state',p_item text default null,p_expected_price integer default null) returns jsonb language sql security invoker set search_path='' as $$select private.dk_style_action(p_action,p_item,p_expected_price)$$;
revoke all on function public.dk_styles(text,text,integer) from public,anon;
grant execute on function public.dk_styles(text,text,integer) to authenticated;
