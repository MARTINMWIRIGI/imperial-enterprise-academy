# M-Pesa callback persistence regression harness

Date: 2 January 2027  
Branch: `academy/course-excellence-phase-1`  
Scope: disposable PostgreSQL 16/17 fixture; no production database, payment, enrolment or Edge Function changes.

## Coverage
- Conditional pending/rejected-to-verified transition.
- Verified-state terminality: duplicate callbacks cannot overwrite the receipt.
- Failed callback cannot downgrade a verified payment.
- Rejected payment recovery through a later confirmed success.
- Unique receipt conflict leaves the second payment pending.
- Idempotent enrolment upsert and repair for a verified payment.
- Unverified payments do not grant enrolment.
- Duplicate callback-event key is recorded once.

## Important boundary
This is a database-invariant model, not an invocation of the deployed Supabase Edge Function or PostgREST. It does not prove callback concurrency behaviour in the actual handler, Safaricom authenticity/replay protection, callback payload privacy, network retries, or bundle enrolment recovery. It also does not replace Deno type-checking or Edge Runtime tests. The live callback uses separate REST requests for payment transition and enrolment upsert, so a durable event ledger/atomic database RPC may still be needed after source-level and schema review.

## Run
GitHub Actions runs this disposable fixture on PostgreSQL 16 and 17 using the repository's included CI allowance. No paid database or Supabase branch is created.


## Verification results
- Push run [53288507520](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53288507520): PostgreSQL 16 and 17 jobs both passed.
- Pull-request run [53288513931](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53288513931): PostgreSQL 16 and 17 both passed, including schema creation, invariant tests and cleanup.
- The same PR head also reports successful Academy frontend build (run 53288514254), assessment-bank static checks (53288513930), M-Pesa STK PostgreSQL tests (53288513939), and M-Pesa verification unit tests (53288513913).
- Vercel still reports the Free deployment-rate-limit failure; this does not invalidate the GitHub Actions results, but no fresh Vercel preview is available from that check.


## Concurrent callback regression added
- Added `scripts/qa/tests/mpesa_callback_concurrency.sh`, which opens two independent PostgreSQL sessions racing conditional pending-to-verified updates for the same checkout with different receipts.
- The test asserts exactly one terminal receipt wins and the final payment remains verified.
- Added this race test to the PostgreSQL 16/17 GitHub Actions workflow.
- Latest workflow commit: `0dc5f430f1797dd3558fbe5b324cc0c251c38e82`.
- A run lookup immediately after the push returned no associated push or pull-request workflow run yet. Therefore this new concurrency test is **pending CI verification**, not reported as passed.
- This remains a disposable database model. It does not execute the real Supabase callback handler or prove webhook authenticity, external STK Query behaviour, bundle enrolment or production concurrency.
