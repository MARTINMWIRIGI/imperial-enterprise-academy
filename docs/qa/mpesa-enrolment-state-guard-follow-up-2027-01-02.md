# M-Pesa verification follow-up — enrolment state guard

Date: 2 January 2027  
Branch: `academy/course-excellence-phase-1`

## Change made

A follow-up review of the callback handler found an additional fail-open path: a successful callback for a payment whose stored status was neither `pending`, `rejected`, nor `verified` could bypass the verification transition block and still reach the course-enrolment upsert.

The callback now tracks whether the payment is already verified or was successfully transitioned to verified in the database. Enrolment repair is permitted only when that durable verified state is established. Other states return without changing course access.

The shared pure helper `canRepairEnrollment(status)` encodes the rule and is covered by regression tests.

## Test coverage

The Node test suite now contains nine cases:
1. Exact successful STK Query identifier correlation.
2. CheckoutRequestID mismatch.
3. Missing CheckoutRequestID.
4. MerchantRequestID mismatch when a stored value exists.
5. Unsuccessful or absent query result code.
6. Missing query response object.
7. Terminal verified-state recognition.
8. Allowed pending/rejected-to-verified transition states.
9. Enrolment repair allowed only for verified status; pending, rejected, cancelled, refunded and missing states are denied.

A local Node.js run of the same nine test cases completed with **9 passed, 0 failed**.

## Continuous integration

Added `.github/workflows/mpesa-verification-tests.yml` to run:

```sh
node --test tests/mpesa-verification.test.mjs
```

on relevant pull-request and review-branch changes. GitHub Actions has not yet reported a run for this newly added workflow at the time this report was written.

## Files

- `supabase/functions/_shared/mpesa-verification.mjs`
- `supabase/functions/mpesa-callback/index.ts`
- `tests/mpesa-verification.test.mjs`
- `.github/workflows/mpesa-verification-tests.yml`

## Remaining limitations and release boundary

These are pure unit tests for shared verification/state rules. They do not execute the full Deno callback handler, Supabase query builder, concurrent database transactions, Safaricom network calls, callback replay, or end-to-end enrolment recovery.

Still required:
- Mocked handler-level tests for callback success/failure races, duplicate receipts, retries, database errors and partial enrolment failure.
- STK initiation atomic duplicate protection; the current read-then-insert pending check remains race-prone. A database-backed solution must be designed and tested against the exact live schema before any production change.
- Verification of Safaricom's current STK Query response contract and transaction identifier fields.
- Full integration testing against a disposable schema that matches the live payment constraints and RLS.

No production Edge Function was deployed. No production SQL, payment, enrolment, learner record, or Supabase setting was changed. The review branch remains unmerged; Supabase Free remains the target.
