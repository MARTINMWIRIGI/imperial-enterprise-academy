# Zero-cost M-Pesa STK reservation PostgreSQL test harness

Date: 2 January 2027  
Branch: `academy/course-excellence-phase-1`

## Cost decision

The product owner confirmed that no additional spending is acceptable. No Supabase development branch, paid PostgreSQL instance, paid deployment, plan upgrade or external database service was created.

The disposable test environment uses GitHub Actions' PostgreSQL service containers (PostgreSQL 16 and 17). Each job creates an ephemeral synthetic database, runs the tests, and stops the container. It does not connect to the Academy Supabase project and contains no learner or payment data.

## Files added

- `scripts/qa/fixtures/mpesa_stk_reservation_schema.sql` — synthetic payments table, status constraints, CheckoutRequestID/receipt uniqueness, a representative verified-payment guard, proposed reservation RPC and service-role-only execute grant.
- `scripts/qa/tests/mpesa_stk_reservation.sql` — reservation, stale-pending, different-user/course, validation, rollback, trigger and execute-privilege assertions.
- `scripts/qa/tests/mpesa_stk_reservation_concurrency.sh` — two-session test that deliberately holds the learner/course advisory lock, starts a competing request, and verifies one insert plus one pending conflict.
- `.github/workflows/mpesa-stk-postgres-test.yml` — PostgreSQL 16/17 matrix using ephemeral GitHub Actions service containers.

The fixture includes an explicit null check for phone and uses `IS DISTINCT FROM` for the production environment so NULL cannot bypass validation. The acceptance SQL was subsequently extended to cover null phone, null environment and null course inputs.

## Verification

GitHub Actions run `53285109289` completed successfully on the earlier test revision:
- PostgreSQL 16: synthetic schema creation, reservation assertions and two-session concurrency test all passed.
- PostgreSQL 17: synthetic schema creation, reservation assertions and two-session concurrency test all passed.

The same branch revision also passed:
- M-Pesa verification unit tests: run `53285109295`.
- Academy frontend build: run `53285109186`.
- Assessment-bank static checks: run `53285109221`.

The acceptance test was then extended with explicit NULL phone, NULL environment and NULL course cases in commit `c2d92f3fc5ccc0eb4ccbc655453a26a93c848d52`. A fresh run for that last test-only extension was not yet visible at the time of this report. Therefore the successful PostgreSQL 16/17 run does not claim to have executed those three newly added NULL assertions.

## Scope and limits

This is meaningful PostgreSQL execution and concurrency testing of the proposed function against a synthetic payments schema. It is not an exact clone of the production schema. In particular:
- It does not import production data or production schema.
- The fixture reproduces the relevant columns, constraints, unique indexes and verified-payment guard, but must still be compared against the complete live trigger definitions, grants and indexes before a migration is prepared.
- It does not exercise Safaricom network behaviour, the deployed Supabase Edge Function runtime, real callback delivery, Daraja reconciliation, or actual bundle course IDs and current course pricing.
- The adapter unit tests remain separate from the PostgreSQL tests.

## Release boundary

The function remains review-only. No migration was applied to Supabase, no production Edge Function was deployed, no payment or enrolment row was changed, and PR #31 remains draft and unmerged.

Before any production migration is considered, independently reconcile the fixture against the complete production schema and triggers, test the real bundle-anchor policy and retry/reconciliation workflow, review the SQL and Edge Function together, and obtain explicit production-change approval. Do not merge or deploy the STK source while production lacks the RPC.


## Bundle reservation overlap remediation and verification

The reservation contract has now been extended in branch source to accept the complete reservation scope:

- Single-course purchase supplies one course UUID.
- All-courses bundle supplies all seven server-defined course UUIDs while retaining the first course as the payment-row anchor.
- The synthetic RPC validates a non-null, unique scope of 1–7 course IDs, requires the anchor to be the first entry, and requires exactly seven IDs for the trusted bundle marker.
- It acquires advisory transaction locks for every course in sorted UUID order, preventing lock-order deadlocks.
- Pending STK checks now reject a single-course request that overlaps a pending bundle and reject a bundle that overlaps a pending single-course payment.

Regression tests now cover both bundle/single orderings, the existing same-course concurrency case, and a concurrent bundle-versus-single overlap.

GitHub Actions run **53286686895** completed successfully:
- PostgreSQL 16 schema, validation, rollback, privilege and acceptance tests: passed.
- PostgreSQL 16 same-course and bundle/single concurrency tests: passed.
- PostgreSQL 17 schema, validation, rollback, privilege and acceptance tests: passed.
- PostgreSQL 17 same-course and bundle/single concurrency tests: passed.

The final run is on branch head `02f29fa95d28b929bbbe18ff7c1e6acbf83de6ba`: https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53286686895

The first attempt exposed a test-harness mismatch (the concurrency script still called the old RPC signature) and a shell quoting error. Both were corrected; the successful run above is against the corrected script and current head.

This is still synthetic-schema evidence only. It does not establish compatibility with every live production payment trigger, index, grant, callback behaviour or deployed Edge Function. The RPC remains absent from production. Do not deploy or merge the branch STK function until the production schema compatibility review and the remaining release gates are completed.
