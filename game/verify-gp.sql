begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values('10000000-0000-4000-8000-000000000001','authenticated','authenticated','gp-qa-one@example.invalid',now(),now()),('10000000-0000-4000-8000-000000000002','authenticated','authenticated','gp-qa-two@example.invalid',now(),now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001',now(),now()),('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002',now(),now());
insert into public.dk_member_profiles(user_id,nickname) values('10000000-0000-4000-8000-000000000001','GP QA One'),('10000000-0000-4000-8000-000000000002','GP QA Two');
insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible) select 'puzzle',('30000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,repeat('a',64),repeat('b',64),case when i=14 then 2 else 1 end,true from generate_series(1,14) i;
insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible) values('sudoku','30000000-0000-4000-8000-000000000020',repeat('a',64),repeat('b',64),1,true),('apple-stage','30000000-0000-4000-8000-000000000021',repeat('a',64),repeat('b',64),0,false);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","session_id":"20000000-0000-4000-8000-000000000001"}',true);
do $$declare r jsonb;i integer;begin
 r:=public.dk_gp_claim('checkin');if (r->>'amount')::int<>20 then raise exception 'Check-in failed';end if;
 r:=public.dk_gp_claim('checkin');if (r->>'amount')::int<>0 then raise exception 'Duplicate check-in';end if;
 r:=public.dk_gp_claim('game','puzzle','30000000-0000-4000-8000-000000000001',repeat('a',64),repeat('b',64));if (r->>'amount')::int<>10 then raise exception 'First clear failed';end if;
 r:=public.dk_gp_claim('game','puzzle','30000000-0000-4000-8000-000000000001',repeat('a',64),repeat('b',64));if (r->>'amount')::int<>0 then raise exception 'Duplicate session';end if;
 for i in 2..11 loop
  r:=public.dk_gp_claim('game','puzzle',('30000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,repeat('a',64),repeat('b',64));if (r->>'amount')::int<>2 then raise exception 'Replay failed';end if;
 end loop;
 r:=public.dk_gp_claim('game','puzzle','30000000-0000-4000-8000-000000000012',repeat('a',64),repeat('b',64));if r->>'reason'<>'daily_limit' or (r->>'balance')::int<>50 then raise exception 'Daily cap failed';end if;
 r:=public.dk_gp_claim('game','puzzle','30000000-0000-4000-8000-000000000014',repeat('a',64),repeat('b',64));if (r->>'amount')::int<>10 then raise exception 'New level after cap failed';end if;
 r:=public.dk_gp_claim('game','sudoku','30000000-0000-4000-8000-000000000020',repeat('a',64),repeat('b',64));if (r->>'amount')::int<>10 then raise exception 'Second game failed';end if;
 r:=public.dk_gp_claim('game','apple-stage','30000000-0000-4000-8000-000000000021',repeat('a',64),repeat('b',64));if r->>'reason'<>'not_qualified' then raise exception 'Failed game rewarded';end if;
 if (select sum(amount) from public.dk_gp_ledger)<>70 or (select gp from public.dk_member_wallets)<>70 then raise exception 'Ledger mismatch';end if;
 if has_table_privilege('authenticated','public.dk_gp_ledger','INSERT') or has_column_privilege('authenticated','public.dk_member_wallets','gp','UPDATE') then raise exception 'Client can write GP';end if;
 begin perform public.dk_gp_claim('game','puzzle','30000000-0000-4000-8000-000000000013',repeat('a',64),repeat('c',64));raise exception 'Forged proof accepted';exception when others then if sqlerrm='Forged proof accepted' then raise;end if;end;
end$$;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated","session_id":"20000000-0000-4000-8000-000000000002"}',true);
do $$declare r jsonb;begin
 if (select count(*) from public.dk_gp_ledger)<>0 then raise exception 'Other-user ledger leak';end if;
 r:=public.dk_gp_claim('game','puzzle','30000000-0000-4000-8000-000000000001',repeat('a',64),repeat('b',64));if (r->>'amount')::int<>0 then raise exception 'Cross-account double claim';end if;
end$$;
reset role;
delete from auth.sessions where id='20000000-0000-4000-8000-000000000002';
set local role authenticated;
do $$begin begin perform public.dk_gp_claim('checkin');raise exception 'Revoked session accepted';exception when others then if sqlerrm='Revoked session accepted' then raise;end if;end;end$$;
rollback;
select 'PASS duplicate/first-clear/replay/cap/ledger/forgery/ownership/revoked-session; fixtures rolled back' as result;
