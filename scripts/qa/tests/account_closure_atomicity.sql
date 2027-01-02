\set ON_ERROR_STOP on
-- A pending/unreconciled payment blocks closure without mutating the subject.
do $blocker$
begin
 begin
  perform public.synthetic_close_subject('d4000000-0000-4000-8000-000000000002');
  raise exception 'expected pending payment to block closure';
 exception when others then
  if sqlerrm not like '%unresolved payment%' then raise; end if;
 end;
 if not exists(select 1 from public.closure_subjects where id='d4000000-0000-4000-8000-000000000002' and state='active' and auth_user_id='c4000000-0000-4000-8000-000000000002') then raise exception 'blocked closure changed subject state'; end if;
 if not exists(select 1 from public.closure_payments where id='e4000000-0000-4000-8000-000000000002' and payer_phone is not null and callback_payload is not null) then raise exception 'blocked closure redacted payment evidence prematurely'; end if;
end
$blocker$;

-- An injected failure after redaction must roll the entire statement back.
do $rollback$
begin
 begin
  perform public.synthetic_close_subject('d4000000-0000-4000-8000-000000000001',true,false);
  raise exception 'expected forced failure';
 exception when others then
  if sqlerrm not like '%synthetic forced failure%' then raise; end if;
 end;
 if not exists(select 1 from public.closure_subjects where id='d4000000-0000-4000-8000-000000000001' and state='active' and auth_user_id='c4000000-0000-4000-8000-000000000001') then raise exception 'failed closure did not roll subject back'; end if;
 if not exists(select 1 from auth.users where id='c4000000-0000-4000-8000-000000000001') then raise exception 'failed closure deleted Auth identity'; end if;
 if not exists(select 1 from public.closure_payments where id='e4000000-0000-4000-8000-000000000001' and payer_phone='254700000001' and callback_payload is not null) then raise exception 'failed closure did not roll back payment redaction'; end if;
end
$rollback$;

-- A valid closure succeeds atomically and a replay is rejected.
select public.synthetic_close_subject('d4000000-0000-4000-8000-000000000003');
do $success$
begin
 if not exists(select 1 from public.closure_subjects where id='d4000000-0000-4000-8000-000000000003' and state='closed' and auth_user_id is null and closed_at is not null) then raise exception 'successful closure did not close/detach subject'; end if;
 if exists(select 1 from auth.users where id='c4000000-0000-4000-8000-000000000003') then raise exception 'successful closure left Auth identity'; end if;
 if not exists(select 1 from public.closure_payments where id='e4000000-0000-4000-8000-000000000003' and receipt='SYNTH-RECEIPT-003' and amount=800 and status='verified' and payer_phone is null and callback_payload is null) then raise exception 'successful closure lost evidence or failed redaction'; end if;
 begin
  perform public.synthetic_close_subject('d4000000-0000-4000-8000-000000000003');
  raise exception 'expected replay to be rejected';
 exception when others then
  if sqlerrm not like '%not active%' then raise; end if;
 end;
end
$success$;
select 'PASS: synthetic blockers, transaction rollback, atomic closure and replay protection' as result;
