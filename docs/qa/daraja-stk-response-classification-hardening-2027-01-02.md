# Daraja STK response classification hardening — 2 January 2027

## Change
- Added `supabase/functions/_shared/stk-response-classification.mjs`.
- The STK initiation function now treats a response as accepted only when the HTTP response is successful, `ResponseCode` is the string `"0"`, and a non-empty `CheckoutRequestID` is present.
- It treats a response as definitively rejected only when the HTTP response is successful, `ResponseCode` is a numeric string other than `"0"`, and no checkout ID is present.
- Non-2xx responses, malformed/empty JSON, missing response codes, missing checkout IDs on a nominal success, numeric response codes, and contradictory checkout-ID/non-zero-code responses remain pending and require support reconciliation. The learner is told not to retry.
- A definitive rejection updates only a payment still in `pending`. A failed status update therefore leaves the reservation blocking duplicate requests.
- The STK workflow path filters now include the new classifier, STK reservation adapter, and STK endpoint for both pull-request and branch-push events.

## Verification
- Eight targeted classifier assertions passed locally with Node 22.
- GitHub Actions M-Pesa verification unit tests passed on branch head `cda33dcbbb10689342501e2f69c69590c65a73f8`:
  - Push run: `53283963281` — success.
  - Pull-request run: `53283969426` — success.
- Academy assessment-bank static checks: `53283969424` — success.
- Academy frontend build run `53283969427` was queued at the time of this report; it is not yet counted as passed.
- The local eight-assertion check is a focused helper check; it is not a full Deno Edge Function integration test.

## Release boundary
- The branch now references the proposed `create_mpesa_stk_payment` database RPC. That RPC has not been created in production or verified against a disposable PostgreSQL instance.
- The new STK source must not be deployed until the SQL reservation RPC has passed disposable PostgreSQL concurrency, permission, rollback, trigger and bundle-anchor tests.
- No production database schema/data, M-Pesa Edge Function deployment, payment, enrolment, learner record, merge or production deployment was changed by this work.
- Supabase Free remains the required plan. Existing payment and learner history must be preserved.
