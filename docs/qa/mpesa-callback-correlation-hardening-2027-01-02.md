# M-Pesa callback correlation hardening and isolated regression results

Date: 2027-01-02  
Branch: `academy/course-excellence-phase-1`

## Changes made

- Added `supabase/functions/_shared/mpesa-verification.mjs`, a pure helper module shared by the callback handler and Node's built-in test runner.
- Added `tests/mpesa-verification.test.mjs`.
- Updated `supabase/functions/mpesa-callback/index.ts` to:
  - read the stored `mpesa_merchant_request_id`;
  - require the STK Query `CheckoutRequestID` to match the callback/stored checkout ID;
  - require the STK Query `MerchantRequestID` to match the stored merchant ID when present;
  - reject a non-zero result code or missing/mismatched identifiers before payment verification;
  - treat an already verified payment as terminal, while still allowing the idempotent enrolment upsert to repair a prior partial failure;
  - constrain the verified transition to rows still `pending` or `rejected` (so a late, independently confirmed success can recover from an earlier failure callback), then re-check state if a concurrent callback won the transition.

## Isolated test result

Executed with Node.js 22 using `node --test tests/mpesa-verification.test.mjs` in a clean temporary directory containing the exact helper and test contents:

- 8 tests passed
- 0 failed
- Coverage: exact match, wrong checkout ID, missing checkout ID, wrong merchant ID, non-zero/absent query result, missing query response, and terminal verified-state predicate, and permitted late-success transitions from pending/rejected only.

## Important limitations

- These are pure-helper unit tests. They do not execute the complete Deno Edge Function, Supabase client/database operations, Daraja network protocol, callback signature/authenticity, concurrent database transactions, or enrolment upsert.
- Deno is not installed in the execution environment, so a Deno typecheck/Edge Function test was not run.
- No GitHub Actions workflow was observed to run for this change at the time of this note.
- The Safaricom response contract for both identifiers must still be confirmed against the current official Daraja documentation and a controlled test transaction before production release.
- The current callback still needs broader mocked integration tests for callback replay, verified-payment retry after enrolment failure, failed-vs-success callback races, duplicate receipt uniqueness, and DB/network failure recovery.

## Release status

Review branch only. Not merged. Not deployed. No production database writes, migrations, live payment operations, Edge Function deployment, or Supabase plan change were performed. Production payment handling remains unchanged until a separately approved and tested release.
