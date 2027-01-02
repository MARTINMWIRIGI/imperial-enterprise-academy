# M-Pesa bundle reservation overlap finding

Date: 2 January 2027  
Branch: `academy/course-excellence-phase-1`  
Status: **release blocker identified; remediation design required**

## Finding

The current proposed `create_mpesa_stk_payment` RPC takes one `p_course_id` and acquires one learner/course advisory lock. The STK Edge Function represents the all-courses bundle as a single payment row anchored to the first course ID, while the callback later enrols the learner in all seven bundle courses based on the `ACADEMY_ALL_COURSES_BUNDLE_V1` marker.

This leaves a reservation-scope gap:

1. A learner can have a pending bundle payment anchored to course 1.
2. A separate STK request for course 2 only checks/locks course 2.
3. The pending bundle row is not found by that single-course lookup, so the second request may create another pending payment.
4. The reverse order also needs explicit protection: a pending single-course payment for any bundle member must prevent a new bundle reservation.

The existing PostgreSQL 16/17 tests validate single-course duplicate prevention and concurrent same-course requests, but do not cover bundle/single overlap. Passing those tests does not establish bundle reservation safety.

## Recommended remediation

Extend the reservation contract so the server supplies the complete reservation scope:

- Single course: one course UUID.
- All-courses bundle: all seven server-defined course UUIDs, in a canonical order; the existing first-course anchor remains the payment row's `course_id` for compatibility with callback lookup.
- Validate that the array is non-null, contains 1–7 distinct non-null UUIDs, starts with the anchor course, and has exactly seven members when the trusted bundle marker is used.
- Acquire advisory transaction locks for every requested course in sorted UUID order. Deterministic ordering prevents bundle/single lock-order deadlocks.
- Under those locks, reject a reservation if the learner has any pending STK row for a requested course, or any pending all-courses bundle row. This makes a bundle conflict with every single-course purchase in its scope and vice versa.
- Keep the RPC service-role-only and keep the reservation atomic.
- Update the STK Edge Function adapter and PostgreSQL fixture/tests together.

## Required regression tests

- Bundle first, then each included single course: all single requests conflict.
- Single course first, then bundle: bundle conflicts.
- Bundle and single requests started concurrently on an overlapping course: exactly one reservation succeeds.
- Non-overlapping course reservations remain independent.
- Duplicate/null course IDs, wrong anchor, incorrect bundle cardinality, and malformed scope fail closed.
- A terminal verified/rejected payment no longer blocks a new reservation according to the approved retry policy; unresolved pending rows continue to block.

## Release boundary

This finding is from branch-source inspection. No production database or payment rows were changed. No production RPC or Edge Function was deployed. The proposed RPC is not present in production, so the branch STK Edge Function must not be deployed or merged yet. Keep Supabase Free; use only ephemeral PostgreSQL 16/17 GitHub Actions tests. No paid resources are required for the proposed remediation.


## Remediation progress — 2 January 2027

The branch implementation now passes the bundle/single reservation overlap checks in a disposable PostgreSQL environment.

- The STK Edge Function sends the full seven-course reservation scope for the all-courses bundle and a one-course scope for an individual course.
- The proposed RPC validates the reservation scope, acquires all learner/course advisory locks in sorted order and rejects any pending payment whose course scope overlaps.
- Regression cases verify bundle-first then single, single-first then bundle, and a concurrent bundle-versus-single race.
- GitHub Actions run **53286686895** passed on PostgreSQL 16 and PostgreSQL 17, including both concurrency scenarios: https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53286686895

The test run initially caught an outdated RPC call in the concurrency script and a shell parsing defect. Those test-harness defects were fixed before the successful run; they were not hidden or counted as passes.

**Remaining release blockers:** compare the complete synthetic fixture against production payment schema/triggers/indexes/ACLs; validate the real bundle IDs and pricing against production course data; test the full Edge Function and callback integration against disposable fixtures; complete the manual reconciliation workflow; independently review SQL and Deno code. No production RPC, migration, Edge Function, payment, enrolment or learner record has been changed. PR #31 remains draft/unmerged. Supabase Free is retained and no paid resource was created.


## Production comparison and strengthened database validation — 2 January 2027

Read-only production inspection confirmed the seven bundle IDs all exist and are published. Current individual prices sum to KSh 15,493; the bundle remains KSh 8,499. At inspection there were 9 rejected and 2 verified STK payment rows and no pending STK rows.

The live payments schema was compared against the disposable fixture, including its columns, CHECK constraints, Auth-user/course/verifier FK delete actions, partial unique M-Pesa indexes, additional payment indexes, RLS-enabled state, table grants and the exact enforce_mpesa_stk_verification trigger/function. The trigger requires ResultCode 0 and a non-empty receipt before an STK payment can become verified.

The fixture now mirrors these relevant structures using synthetic auth.users and courses records. The proposed RPC validates the canonical seven bundle IDs, verifies all bundle courses are published, enforces the KSh 8,499 bundle amount, and checks each single-course amount against the current published course price.

GitHub Actions run **53287019804** passed on PostgreSQL 16 and 17, including reservation validation, price checks, rollback, trigger/privilege tests, same-course concurrency and bundle/single overlap concurrency: https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53287019804

The production reservation RPC is still absent. No live schema, row, payment, enrolment, Edge Function or Auth record was changed. No merge or deployment was performed. The PR remains draft/unmerged, and Supabase Free remains the plan.
