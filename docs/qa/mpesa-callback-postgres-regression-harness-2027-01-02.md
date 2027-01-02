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
