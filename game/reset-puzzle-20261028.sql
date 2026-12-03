create or replace function public.dk_puzzle_reset_guard() returns trigger language plpgsql set search_path='' as $$
declare p jsonb;
begin
 p:=new.data#>'{values,haru-puzzle-v1}';
 if jsonb_typeof(p)='object' and (p->>'resetEpoch') is distinct from '2026-10-28-reset-1' then
  new.data:=jsonb_set(new.data,'{values,haru-puzzle-v1}',p||'{"resetEpoch":"2026-10-28-reset-1","stages":{},"active":null}'::jsonb);
 end if;
 return new;
end $$;
revoke all on function public.dk_puzzle_reset_guard() from public,anon,authenticated;
create trigger dk_puzzle_reset_guard before insert or update of data on public.dk_member_saves for each row execute function public.dk_puzzle_reset_guard();
do $$
declare gp_before numeric; hearts_before jsonb; other_receipts bigint;
begin
 lock table public.dk_puzzle_sessions,public.dk_puzzle_scores,public.dk_member_saves in exclusive mode;
 select coalesce(sum(gp),0) into gp_before from public.dk_member_wallets;
 select jsonb_agg(to_jsonb(h) order by user_id) into hearts_before from public.dk_member_hearts h;
 select count(*) into other_receipts from private.dk_gp_receipts where game<>'puzzle';
 delete from public.dk_puzzle_scores;
 delete from public.dk_puzzle_sessions;
 update private.dk_gp_receipts set result=null where game='puzzle' and result is not null;
 update public.dk_member_saves set data=jsonb_set(data,'{values,haru-puzzle-v1}',(data#>'{values,haru-puzzle-v1}')||'{"resetEpoch":"2026-10-28-reset-1","stages":{},"active":null}'::jsonb),revision=revision+1,updated_at=now() where jsonb_typeof(data#>'{values,haru-puzzle-v1}')='object';
 if gp_before<>(select coalesce(sum(gp),0) from public.dk_member_wallets) then raise exception 'GP changed'; end if;
 if hearts_before is distinct from (select jsonb_agg(to_jsonb(h) order by user_id) from public.dk_member_hearts h) then raise exception 'Hearts changed'; end if;
 if other_receipts<>(select count(*) from private.dk_gp_receipts where game<>'puzzle') then raise exception 'Other games changed'; end if;
end $$;
