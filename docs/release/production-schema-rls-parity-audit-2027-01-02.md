# Production schema, RLS and application security audit — 2027-01-02

Project: imperial-enterprise-academy  
Supabase project ref: rnhhvgckyqqpukbljarj  
Environment: live production, read-only inspection  
Database: PostgreSQL 17.12  
Status: **Evidence collected; release gates remain open. No production changes made.**

## Live inventory

Read-only catalog inspection confirms:
- 27 public application tables; RLS enabled on all 27.
- FORCE ROW LEVEL SECURITY is not enabled on any of the 27 tables.
- 71 public RLS policies: 1 SELECT policy shared by anon/authenticated, and 70 authenticated policies.
- 40 public foreign keys, 74 public indexes, 10 public functions and 6 public triggers.
- The only bucket found for the Academy is `academy-private`, configured as private, with a 50 MiB per-object limit.
- Four Storage object policies exist: admin upload/update/delete and enrolled-learner resource download.
- Storage SELECT policy binds object path to a lesson resource and active/completed enrolment; the bucket is private.

These counts are a live inventory, not proof of migration parity. A complete parity claim still requires a canonical source migration snapshot and comparison of every column, constraint, index, policy, grant, trigger, function, storage object and bucket against the exact production commit.

## Anonymous database grants

The live role-grant query still shows anon has broad table privileges on 26 of 27 public tables. The grants include DML, TRUNCATE, TRIGGER and REFERENCES on most application tables; the only intentionally narrow table grant observed is SELECT on `public.courses`.

RLS being enabled does not make TRUNCATE safe: PostgreSQL TRUNCATE is not row-filtered by RLS. No exploit path was demonstrated in this audit, but these are excessive grants and should be reduced after API caller review.

The live function ACL inventory also shows:
- `has_published_preview_lesson(uuid)` and `verify_course_certificate(text)` are SECURITY DEFINER and executable by anon; intended public read-only behaviour needs code/output review.
- `enforce_mpesa_stk_verification()` is a trigger helper and has EXECUTE granted to PUBLIC, anon, authenticated and service_role despite not being an intended RPC.
- Four other SECURITY DEFINER RPCs are executable by authenticated users; their caller checks and data boundaries require explicit review.
- Supabase Advisor reports leaked-password protection disabled and five authenticated/anonymous SECURITY DEFINER findings.

The review-only privilege remediation is in `supabase/review/anon-privilege-hardening-draft.sql`. It has not been applied to production. The first disposable PG16/17 test run exposed the PUBLIC function EXECUTE inheritance route; the draft and regression were expanded. The corrected revision still requires a confirmed passing CI run.

## RLS review

All 27 public tables have RLS enabled, but none has FORCE RLS. This is not automatically a vulnerability because table owners and service roles have different semantics, but it means owner-level access bypasses RLS and must be understood for any SECURITY DEFINER functions and service operations.

There are 71 policies. The policy count and distribution are recorded as a baseline; full policy semantic review, role-by-role truth tables and multi-tenant negative tests remain outstanding. Security Advisor also reports 19 multiple-permissive-policy warnings from the prior audit. Do not remove policies mechanically: OR-composition can be intentional, and changing it can break learner/admin access.

## Storage

The `academy-private` bucket is private. Its learner download policy requires:
- the object to be in `academy-private`;
- the first folder segment to match a lesson ID;
- the lesson resource_path to match the object name; and
- an active/completed enrolment for the authenticated learner.

Admin upload/update/delete policies check the Academy admin role. Actual Storage API tests (unauthorised download, enrolled download, non-enrolled denial, traversal/path mismatch, learner upload denial, admin upload/update/delete) have not yet been run. SQL policy inspection alone is not an end-to-end Storage verification.

## Account closure / retention

A direct catalog query confirms 22 public foreign keys to `auth.users(id)`:
- 18 ON DELETE CASCADE
- 3 ON DELETE SET NULL
- 1 NO ACTION

Cascades touch payment evidence, certificates, enrolments, quiz attempts, progress, challenge activity and community history. This conflicts with the approved retention intent if a user is deleted directly. No FK or account data was changed. A durable pseudonymous learner identity and controlled anonymisation design remains necessary.

## Certificate eligibility — confirmed live mismatch

The seven published courses currently have module counts: 7, 7, 10, 7, 7, 9 and 7. Every module in each course has a published quiz.

The live automatic certificate trigger function requires exactly nine modules at positions 1–9. Therefore it cannot automatically certify the six courses with 7 or 10 modules. The manual eligibility function has no safety_score check, while the automatic path requires a passing latest-submission review with safety_score >= 12. The paths therefore disagree on eligibility.

This remains a production blocker. The tested replacement is review-only and must pass independent SQL review and disposable PG16/17 tests before a separately approved production migration.

## Other live findings

- Database status: ACTIVE_HEALTHY, PostgreSQL 17.12.
- Leaked password protection remains disabled according to Supabase Security Advisor. Enabling it needs a UX/support review and controlled Auth setting change.
- No live Safaricom transaction was initiated. STK and callback handlers remain on the existing production versions; hardened branch code depends on a proposed reservation RPC that does not yet exist in production.
- No learner/admin production journey was executed.
- No restorable backup or restore test was verified in this audit.

## Release decision

**Do not promote PR #31 or deploy the pending SQL/Edge Function changes yet.** Continue using the existing production app for read-only checks and perform write-path tests only in disposable/local or genuine sandbox environments. Supabase Free/no-spend remains mandatory.

Required next gates:
1. Verify corrected anonymous privilege regression on PostgreSQL 16 and 17.
2. Complete exact source-migration-to-live schema parity using canonical migrations.
3. Review every SECURITY DEFINER function, ACL and exposed RPC.
4. Execute Storage API negative/positive tests using isolated identities.
5. Complete certificate contract review and tests for 7/9/10-module courses.
6. Verify Daraja sandbox callbacks and STK state transitions.
7. Obtain independent educator sign-off.
8. Complete learner/admin E2E in isolated accounts.
9. Perform and verify an off-site backup restore.
10. Obtain explicit production release approval.

No production schema, grants, policies, records, Auth settings, Storage objects, Edge Functions or Vercel deployments were modified during this audit.
