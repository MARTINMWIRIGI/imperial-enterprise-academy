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
