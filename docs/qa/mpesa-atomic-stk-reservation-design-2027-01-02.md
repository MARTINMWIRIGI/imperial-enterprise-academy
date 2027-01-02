# Atomic M-Pesa STK payment reservation — design and release gate

Date: 2 January 2027  
Review branch: academy/course-excellence-phase-1  
Production schema inspected read-only: public.payments

## Confirmed live schema facts

The live payments table has:
- UUID primary key id.
- Required user_id, course_id, amount_kes, payment_method, status, learner_note, admin_note, submitted_at, payment_environment, and updated_at.
- Payment statuses constrained to pending, verified, and rejected.
- A trigger preventing M-Pesa STK rows from becoming verified unless result code is zero and a receipt exists.
- Unique partial indexes on non-null mpesa_checkout_request_id and mpesa_receipt_number.
- No unique constraint that prevents concurrent recent pending STK requests for one learner/course.

The current Edge Function used a SELECT for a recent pending row followed by a separate INSERT. Those statements are not atomic as a pair. Two concurrent requests can both see no pending row and both insert.

## Proposed database operation (not applied)

The proposed public.create_mpesa_stk_payment RPC performs the check and insert inside one database transaction while holding a transaction-scoped advisory lock derived from the learner and course IDs.

~~~sql
create or replace function public.create_mpesa_stk_payment(
  p_user_id uuid,
  p_course_id uuid,
  p_amount_kes integer,
  p_learner_note text,
  p_mpesa_phone_number text,
  p_payment_environment text
)
returns table(payment_id uuid, already_pending boolean)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_existing_id uuid;
  v_payment_id uuid;
begin
  if p_user_id is null or p_course_id is null
     or p_amount_kes is null or p_amount_kes <= 0
     or p_payment_environment <> 'production'
     or p_mpesa_phone_number !~ '^254[17][0-9]{8}$' then
    raise exception 'Invalid STK payment reservation parameters';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_user_id::text || ':' || p_course_id::text, 0)
  );

  select p.id into v_existing_id
  from public.payments as p
  where p.user_id = p_user_id
    and p.course_id = p_course_id
    and p.payment_method = 'mpesa_stk'
    and p.status = 'pending'
    and p.submitted_at >= pg_catalog.now() - interval '5 minutes'
  order by p.submitted_at desc
  limit 1;

  if v_existing_id is not null then
    return query select v_existing_id, true;
    return;
  end if;

  insert into public.payments (
    user_id, course_id, amount_kes, payment_method, status,
    learner_note, mpesa_phone_number, payment_environment
  ) values (
    p_user_id, p_course_id, p_amount_kes, 'mpesa_stk', 'pending',
    coalesce(p_learner_note, ''), p_mpesa_phone_number, p_payment_environment
  )
  returning id into v_payment_id;

  return query select v_payment_id, false;
end;
$function$;

revoke all on function public.create_mpesa_stk_payment(
  uuid, uuid, integer, text, text, text
) from public, anon, authenticated;

grant execute on function public.create_mpesa_stk_payment(
  uuid, uuid, integer, text, text, text
) to service_role;
~~~

### Why this shape

- The advisory lock serialises reservations for the same learner/course; hash collisions only cause harmless extra serialisation.
- The pending lookup and insert occur while that lock is held, so concurrent invocations cannot both reserve a recent pending payment.
- A database transaction releases the lock automatically on commit or rollback.
- The function is intended only for the Edge Function's service-role client. It is not a learner-facing RPC.
- The existing five-minute rule and current payment status vocabulary are retained. No existing row is rewritten or deleted.

## Important limitation to resolve before production

The five-minute rule does not prove that an older pending request failed. Safaricom may have accepted an STK request while the Edge Function failed to save its CheckoutRequestID. A retry after five minutes can still create another prompt. The current schema has no explicit submission outcome unknown state or idempotency key.

Before release, we must choose and test an operational recovery policy for this ambiguous external-call window. The safe immediate behaviour is to avoid automatically treating an unknown Daraja outcome as a confirmed rejection and to direct the learner to support rather than invite blind retries. A later design may add a durable initiation-attempt record/idempotency key and reconciliation process, but that requires a separate schema review.

The RPC also preserves existing bundle behaviour: the bundle uses the first course as its payment anchor, so the same learner/course lock prevents simultaneous duplicate bundle/single-course reservations against that anchor. Product semantics for buying the anchor course and bundle concurrently should be explicitly decided.

## Application source changes on the review branch

The STK Edge Function now calls a small shared adapter, reserveStkPayment, which invokes create_mpesa_stk_payment and fails closed on errors or malformed responses. A known recent pending request maps to HTTP 409; database reservation errors map to HTTP 500. Daraja is called only after the reservation returns a new payment ID.

Files:
- supabase/functions/mpesa-stk-push/index.ts
- supabase/functions/_shared/stk-payment-reservation.mjs
- tests/mpesa-verification.test.mjs

## Required disposable-Postgres acceptance tests

Do not approve the RPC for production until it is exercised against a disposable PostgreSQL database with a representative payments table and the same trigger, constraints and indexes.

1. Two concurrent reservations for the same user/course: exactly one new payment row; the other returns already_pending=true.
2. Concurrent reservations for different users: both may succeed.
3. Concurrent reservations for different courses: both may succeed.
4. Existing pending row inside five minutes: no new row.
5. Existing pending row older than five minutes: behaviour matches the documented expiry policy; no existing payment evidence is deleted.
6. Invalid amount, phone, environment, or null identifiers: transaction rejected.
7. Insert constraint/trigger failure: no partial reservation; lock released.
8. Caller permissions: service_role can execute; anon/authenticated cannot.
9. Bundle anchor and single-course interactions: expected conflict behaviour.
10. Simulate Daraja accepted but CheckoutRequestID persistence failure; ensure support/reconciliation policy prevents unsafe retry messaging.

## Release boundary

This is a proposal and source-branch integration only. The RPC above has not been executed against the live database and no migration has been applied. The Edge Function has not been deployed. Until the RPC is created in an approved migration and verified in a disposable environment, the review-branch STK source is intentionally not production-ready.

No payments, enrolments, learner records, course IDs, or payment history were modified. Supabase Free remains the required plan.
