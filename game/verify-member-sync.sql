begin;
do $test$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); n int; rev bigint;
begin
 insert into auth.users(id,aud,role,email) values (a,'authenticated','authenticated',a::text||'@sync-qa.invalid'),(b,'authenticated','authenticated',b::text||'@sync-qa.invalid');
 perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated','is_anonymous',false)::text,true);
 set local role authenticated;
 select count(*) into n from public.dk_member_save('{"version":1,"values":{"haru-favorites":["timer"]}}',0);
 if n<>1 then raise exception 'Initial save failed';end if;
 select count(*) into n from public.dk_member_save('{"version":1,"values":{"haru-favorites":["compound"]}}',1);
 if n<>1 then raise exception 'CAS update failed';end if;
 select count(*) into n from public.dk_member_save('{"version":1,"values":{"haru-favorites":["wrong-stale-copy"]}}',1);
 if n<>0 then raise exception 'Stale writer overwrote progress';end if;
 select revision into rev from public.dk_member_saves where user_id=a;
 if rev<>2 then raise exception 'Wrong revision';end if;
 perform set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated','is_anonymous',false)::text,true);
 select count(*) into n from public.dk_member_saves where user_id=a;
 if n<>0 then raise exception 'Other member can read save';end if;
 select count(*) into n from public.dk_member_save('{"version":1,"values":{}}',2);
 if n<>0 then raise exception 'Other member can update save';end if;
 reset role;
end $test$;
select 'PASS owner isolation and stale-revision rejection; all fixture changes rolled back' as result;
rollback;
