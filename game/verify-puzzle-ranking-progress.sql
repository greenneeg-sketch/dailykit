begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values('73000000-0000-4000-8000-000000000001','authenticated','authenticated','rank-progress-qa@example.invalid',now(),now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('73100000-0000-4000-8000-000000000001','73000000-0000-4000-8000-000000000001',now(),now());
insert into public.dk_member_profiles(user_id,nickname) values('73000000-0000-4000-8000-000000000001','Progress QA');
insert into public.dk_puzzle_scores(player,level,name,score,stars) values(encode(extensions.digest(repeat('d',64),'sha256'),'hex'),1,'Progress QA',100,2),(encode(extensions.digest(repeat('d',64),'sha256'),'hex'),5,'Progress QA',200,3);
insert into private.dk_gp_receipts(game,session_id,player,token_hash,level,eligible,heart_clear,result) values
 ('puzzle','73200000-0000-4000-8000-000000000001',encode(extensions.digest(repeat('d',64),'sha256'),'hex'),repeat('a',64),80,false,true,null),
 ('puzzle','73200000-0000-4000-8000-000000000002',encode(extensions.digest(repeat('e',64),'sha256'),'hex'),repeat('b',64),90,false,true,null),
 ('puzzle','73200000-0000-4000-8000-000000000003',encode(extensions.digest(repeat('d',64),'sha256'),'hex'),repeat('a',64),1,true,false,'{"score":75,"stars":2,"completed":1}'),
 ('puzzle','73200000-0000-4000-8000-000000000004',encode(extensions.digest(repeat('d',64),'sha256'),'hex'),repeat('a',64),120,true,false,null);
insert into public.dk_puzzle_sessions(id,player,token_hash,seed,level,name) values('73200000-0000-4000-8000-000000000005',encode(extensions.digest(repeat('d',64),'sha256'),'hex'),repeat('a',64),1,150,'Progress QA');
do $$declare r jsonb;expected_rank bigint;begin
 r:=public.dk_puzzle_board(encode(extensions.digest(repeat('d',64),'sha256'),'hex'));
 assert (r#>>'{me,highest_level}')::int=80 and (r#>>'{me,levels}')::int=2,'highest clear differs from ranked count';
 assert (r#>>'{me,score}')::int=300 and (r#>>'{me,stars}')::int=5,'assisted clear adds no score or stars';
 with totals as(select sum(score) score,sum(stars) stars,count(*) levels from public.dk_puzzle_scores group by player)
 select 1+count(*) into expected_rank from totals where (score,stars,levels)>(300,5,2);
 assert (r#>>'{me,rank}')::bigint=expected_rank,'original ranking order unchanged';
 r:=public.dk_puzzle_board(encode(extensions.digest(repeat('e',64),'sha256'),'hex'));
 assert r->'me'='null'::jsonb and (r->>'my_highest_level')::int=90,'assisted-only player has progress, no fabricated rank';
 assert not has_function_privilege('anon','public.dk_puzzle_board(text)','execute'),'device board remains server-only';
end $$;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"73000000-0000-4000-8000-000000000001","role":"authenticated","session_id":"73100000-0000-4000-8000-000000000001"}',true);
select public.dk_league('join',repeat('d',64));
select public.dk_league('link',repeat('e',64));
do $$declare r jsonb;begin
 r:=public.dk_member_board('puzzle','all');assert (r#>>'{me,highest_level}')::int=90 and (r#>>'{me,levels}')::int=2 and (r#>>'{me,score}')::int=300,'highest across linked devices; original scored totals';
 r:=public.dk_member_board('puzzle','week');assert (r#>>'{me,highest_level}')::int=90 and (r#>>'{me,levels}')::int=1 and (r#>>'{me,score}')::int=75,'all-time highest with period-specific ranked totals';
 r:=public.dk_member_board('sudoku','all');assert r->'my_highest_level'='null'::jsonb,'other games unchanged';
end $$;
reset role;
set local role anon;
select set_config('request.jwt.claims','{}',true);
do $$declare r jsonb;begin r:=public.dk_member_board('puzzle','all');assert r->'me'='null'::jsonb and (r->>'my_highest_level')::int=0,'no guest account progress';assert r::text not like '%73000000%' and r::text not like '%example.invalid%' and r::text not like '%player%' and r::text not like '%token_hash%','no private identifiers exposed';end $$;
reset role;
rollback;
select 'PASS verified/assisted highest, unverified exclusion, no extra scores/ranks, device merge, weekly count distinction, assisted-only self progress and guest privacy; fixtures rolled back' result;
