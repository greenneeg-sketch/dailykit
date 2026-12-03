-- Private account data. Device-based verified leaderboards remain unchanged.
create table public.dk_member_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 nickname text not null check (char_length(nickname) between 2 and 12 and nickname !~ '[[:cntrl:]]'),
 bio text not null default '' check (char_length(bio)<=160),
 avatar text not null default 'timer' check (avatar in ('timer','coin','pencil','calendar','paper','robot')),
 created_at timestamptz not null default now()
);
create unique index dk_member_nickname_unique on public.dk_member_profiles(lower(nickname));
create table public.dk_member_wallets (
 user_id uuid primary key references auth.users(id) on delete cascade,
 gp bigint not null default 0 check(gp>=0)
);
create table public.dk_member_saves (
 user_id uuid primary key references auth.users(id) on delete cascade,
 data jsonb not null default '{}'::jsonb check(jsonb_typeof(data)='object' and octet_length(data::text)<=200000),
 revision bigint not null default 1 check(revision>0),
 updated_at timestamptz not null default now()
);
alter table public.dk_member_profiles enable row level security;
alter table public.dk_member_wallets enable row level security;
alter table public.dk_member_saves enable row level security;
revoke all on public.dk_member_profiles,public.dk_member_wallets,public.dk_member_saves from anon,authenticated;
grant select on public.dk_member_profiles,public.dk_member_wallets,public.dk_member_saves to authenticated;
grant insert(user_id,nickname,bio,avatar),update(nickname,bio,avatar) on public.dk_member_profiles to authenticated;
grant insert(user_id) on public.dk_member_wallets to authenticated;
grant insert(user_id,data,revision,updated_at),update(data,revision,updated_at) on public.dk_member_saves to authenticated;
create policy member_profile_read on public.dk_member_profiles for select to authenticated using ((select auth.uid())=user_id);
create policy member_profile_insert on public.dk_member_profiles for insert to authenticated with check ((select auth.uid())=user_id and (select auth.jwt()->>'is_anonymous') is distinct from 'true');
create policy member_profile_update on public.dk_member_profiles for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy member_wallet_read on public.dk_member_wallets for select to authenticated using ((select auth.uid())=user_id);
create policy member_wallet_insert on public.dk_member_wallets for insert to authenticated with check ((select auth.uid())=user_id and (select auth.jwt()->>'is_anonymous') is distinct from 'true');
create policy member_save_read on public.dk_member_saves for select to authenticated using ((select auth.uid())=user_id);
create policy member_save_insert on public.dk_member_saves for insert to authenticated with check ((select auth.uid())=user_id and (select auth.jwt()->>'is_anonymous') is distinct from 'true');
create policy member_save_update on public.dk_member_saves for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
-- Optimistic revision prevents one device silently overwriting another device.
create function public.dk_member_save(p_data jsonb,p_revision bigint)
returns setof public.dk_member_saves language sql security invoker set search_path='' as $$
 insert into public.dk_member_saves(user_id,data,revision,updated_at)
 select auth.uid(),p_data,1,now() where p_revision=0
 on conflict(user_id) do nothing returning *;
$$;
-- Keep initial create and compare/update in one invoker function.
create or replace function public.dk_member_save(p_data jsonb,p_revision bigint)
returns setof public.dk_member_saves language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_revision=0 then
  return query insert into public.dk_member_saves(user_id,data,revision,updated_at) values(auth.uid(),p_data,1,now()) on conflict(user_id) do nothing returning *;
 else
  return query update public.dk_member_saves set data=p_data,revision=revision+1,updated_at=now() where user_id=auth.uid() and revision=p_revision returning *;
 end if;
end; $$;
revoke all on function public.dk_member_save(jsonb,bigint) from public,anon;
grant execute on function public.dk_member_save(jsonb,bigint) to authenticated;
