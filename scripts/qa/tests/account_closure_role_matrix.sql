\set ON_ERROR_STOP on
-- Anonymous has a table SELECT grant but no matching row policy.
set role anon;
select set_config('request.jwt.claim.sub','',false);
do $anon$
begin
 if (select count(*) from public.academic_records)<>0 then raise exception 'anon unexpectedly read academic records'; end if;
 if (select count(*) from public.finance_records)<>0 then raise exception 'anon unexpectedly read finance records'; end if;
 if (select count(*) from storage.objects)<>0 then raise exception 'anon unexpectedly read private storage'; end if;
end
$anon$;
reset role;

-- Learner A sees only active A records and A's private object.
set role authenticated;
select set_config('request.jwt.claim.sub','b5000000-0000-4000-8000-000000000001',false);
do $learner_a$
begin
 if (select count(*) from public.academic_records)<>1 then raise exception 'learner A did not see exactly one own academic row'; end if;
 if not exists(select 1 from public.academic_records where id='c5000000-0000-4000-8000-000000000001' and score=90) then raise exception 'learner A cannot see own result'; end if;
 if (select count(*) from storage.objects)<>1 then raise exception 'learner A did not see exactly one private object'; end if;
 if (select count(*) from public.finance_records)<>0 then raise exception 'learner A saw finance reviewer data'; end if;
end
$learner_a$;
reset role;

-- Learner B cannot see A or closed-subject records.
set role authenticated;
select set_config('request.jwt.claim.sub','b5000000-0000-4000-8000-000000000002',false);
do $learner_b$
begin
 if (select count(*) from public.academic_records)<>1 then raise exception 'learner B did not see exactly one own academic row'; end if;
 if exists(select 1 from public.academic_records where id='c5000000-0000-4000-8000-000000000001') then raise exception 'learner B saw learner A'; end if;
 if exists(select 1 from public.academic_records where id='c5000000-0000-4000-8000-000000000003') then raise exception 'learner B saw closed subject'; end if;
 if (select count(*) from storage.objects)<>1 then raise exception 'learner B did not see exactly one private object'; end if;
end
$learner_b$;
reset role;

-- Closed identity cannot see retained academic history or private objects.
set role authenticated;
select set_config('request.jwt.claim.sub','b5000000-0000-4000-8000-000000000003',false);
do $closed$
begin
 if (select count(*) from public.subjects)<>0 then raise exception 'closed identity saw a subject row'; end if;
 if (select count(*) from public.academic_records)<>0 then raise exception 'closed identity saw retained academic records'; end if;
 if (select count(*) from storage.objects)<>0 then raise exception 'closed identity saw private storage'; end if;
end
$closed$;
reset role;

-- Finance reviewer can see payment evidence but not academic or community content.
set role finance_reviewer;
do $finance$
begin
 if (select count(*) from public.finance_records)<>2 then raise exception 'finance reviewer cannot see required payment evidence'; end if;
 if (select count(*) from public.academic_records)<>0 then raise exception 'finance reviewer saw academic snapshots'; end if;
 if (select count(*) from public.community_records)<>0 then raise exception 'finance reviewer saw community content'; end if;
end
$finance$;
reset role;

-- Moderator can see community records, but not payment or assessment history.
set role moderator;
do $moderator$
begin
 if (select count(*) from public.community_records)<>2 then raise exception 'moderator cannot see community records'; end if;
 if (select count(*) from public.finance_records)<>0 then raise exception 'moderator saw finance evidence'; end if;
 if (select count(*) from public.academic_records)<>0 then raise exception 'moderator saw academic records'; end if;
end
$moderator$;
reset role;

-- Admin has explicit application-level read scope across the fixture.
set role academy_admin;
do $admin$
begin
 if (select count(*) from public.academic_records)<>3 then raise exception 'admin cannot see academic records'; end if;
 if (select count(*) from public.finance_records)<>2 then raise exception 'admin cannot see finance records'; end if;
 if (select count(*) from public.subjects)<>3 then raise exception 'admin cannot see subjects'; end if;
end
$admin$;
reset role;

-- service_role bypasses RLS by design; never expose its key to clients.
set role service_role;
do $service$
begin
 if (select count(*) from public.academic_records)<>3 then raise exception 'service role did not bypass RLS as configured'; end if;
end
$service$;
reset role;

-- Table owner bypasses RLS in this fixture because FORCE RLS is not enabled.
do $owner$
begin
 if (select count(*) from public.academic_records)<>3 then raise exception 'table owner did not have expected bypass in test fixture'; end if;
end
$owner$;
select 'PASS: anon, learner A/B, closed subject, admin, finance, moderator, service role, owner and private Storage isolation' as result;

-- The closure retention contract is read-isolated and immutable to client-facing roles.
-- Service role is privileged but this fixture deliberately grants it read-only access too;
-- the production closure RPC/service path must be separately allow-listed and audited.
do $write_privileges$
declare r text; t text; p text;
begin
 foreach r in array array['anon','authenticated','academy_admin','finance_reviewer','moderator','service_role'] loop
  foreach t in array array['public.subjects','public.academic_records','public.finance_records','public.community_records','storage.objects'] loop
   foreach p in array array['INSERT','UPDATE','DELETE'] loop
    if has_table_privilege(r,t,p) then
     raise exception 'Role % unexpectedly has direct % privilege on retained table %',r,p,t;
    end if;
   end loop;
  end loop;
 end loop;
end
$write_privileges$;
