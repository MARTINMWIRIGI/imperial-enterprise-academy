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
- The reservation now blocks on any pending STK payment for the same learner/course, not only one created in the last five minutes. This is deliberately fail-closed: stale/ambiguous pending requests require support reconciliation before another prompt is created. No existing row is rewritten or deleted.

## Important limitation to resolve before production

An STK request can be accepted by Safaricom even when the network response is lost or the Edge Function fails to save its CheckoutRequestID. Automatically rejecting such a row would permit a duplicate prompt. The STK source now distinguishes failures before submission from ambiguous failures after submission: only pre-submission failures are marked rejected; after a submission attempt, the row remains pending with an explicit support-reconciliation note. The RPC therefore blocks on any pending STK row for that learner/course, regardless of age. This is intentionally conservative and can require support to reconcile a genuinely abandoned pending request before the learner can retry. The live payments table currently has no pending STK rows (read-only aggregate check returned zero), so this policy does not strand an existing pending payment at the time of this audit.

A later design may add a durable initiation-attempt record/idempotency key and reconciliation process, but that requires a separate schema review.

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
5. Existing pending row of any age: no new STK payment row is created; support reconciliation is required.
6. Invalid amount, phone, environment, or null identifiers: transaction rejected.
7. Insert constraint/trigger failure: no partial reservation; lock released.
8. Caller permissions: service_role can execute; anon/authenticated cannot.
9. Bundle anchor and single-course interactions: expected conflict behaviour.
10. Simulate Daraja accepted but response/CheckoutRequestID persistence failure; reservation remains pending and retry is blocked until reconciliation.

## Release boundary

This is a proposal and source-branch integration only. The RPC above has not been executed against the live database and no migration has been applied. The Edge Function has not been deployed. Until the RPC is created in an approved migration and verified in a disposable environment, the review-branch STK source is intentionally not production-ready.

No payments, enrolments, learner records, course IDs, or payment history were modified. Supabase Free remains the required plan.


## Verification performed on 2 January 2027

- Live schema inspection was read-only. It confirmed the existing status check and M-Pesa verification trigger, plus unique indexes on CheckoutRequestID and receipt number.
- An aggregate-only query found zero pending M-Pesa STK payments at the time of inspection; no payment rows or personal details were returned.
- The Node regression suite contains 14 tests covering callback correlation/state rules and the STK reservation adapter. The current 14-case suite was run locally with Node 22: 14 passed, 0 failed.
- GitHub Actions run 53283481184 completed successfully for the 14-case M-Pesa unit suite; the subsequent edits only aligned the conflict reason string and its expected test label. The frontend build workflow also completed successfully on the preceding review commit.
- These tests validate the adapter's handling of mocked RPC responses. They do not prove PostgreSQL advisory-lock concurrency or execute the proposed SQL function.

## Exact release gate still outstanding

1. Create a disposable PostgreSQL test database (or isolated local Supabase stack) with the representative live payments schema, trigger and indexes.
2. Execute the proposed function only in that disposable environment.
3. Run two-session concurrency tests and the full permission/rollback/trigger test matrix.
4. Resolve the ambiguous Daraja response/reconciliation workflow with support/admin operations.
5. Only after those results, prepare a real Supabase migration through the supported CLI workflow and request explicit approval before any production schema or Edge Function deployment.
