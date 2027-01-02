# Anonymous database privilege hardening — review draft

Date: 2027-01-02  
Project: imperial-enterprise-academy  
Status: **Review-only; not applied to production**

## Live evidence

A fresh read-only query against the live PostgreSQL 17.12 project found anonymous privileges on 26 of 27 public application tables. The grants included DML, TRUNCATE and other table privileges; RLS does not govern TRUNCATE. The only intended anonymous table read identified in the current application design is SELECT on the published course catalogue.

The live default ACLs for both `postgres` and `supabase_admin` also grant anonymous privileges on future tables, sequences and functions. A further check found 1 of the 10 public functions inherited EXECUTE through PUBLIC; the regression now checks that route as well. A separate function ACL query found anonymous EXECUTE on the two intended public read helpers and on `enforce_mpesa_stk_verification()`, a trigger helper that should not be directly callable as RPC.

Supabase Security Advisor currently reports two anonymous SECURITY DEFINER RPCs:
- `public.has_published_preview_lesson(uuid)`
- `public.verify_course_certificate(text)`

These are retained as explicit public read-only allowlist entries in this draft. Their function bodies and output minimisation still require review.

## Proposed least-privilege change

See `supabase/review/anon-privilege-hardening-draft.sql`. It:
- Revokes anonymous privileges on all existing public tables, sequences and functions.
- Restores only SELECT on `public.courses`.
- Restores EXECUTE only on the two public read helpers.
- Removes future anonymous default privileges for objects created by `postgres` and `supabase_admin`, including PostgreSQL's default PUBLIC function EXECUTE path.
- Does not alter authenticated or service_role grants.

## Required validation before production

1. Run against disposable PostgreSQL 16 and 17 service containers, not a paid Supabase branch.
2. Confirm anon can read published courses and cannot read/write learner, payment, assessment, progress or certificate tables.
3. Confirm anon cannot TRUNCATE or access sequences.
4. Confirm the two allowlisted RPCs still work through their intended API use cases.
5. Confirm the M-Pesa trigger helper is not executable by anon as RPC.
6. Create fresh tables, sequences and functions under both owner roles and assert anon receives no privileges.
7. Snapshot authenticated/service_role grants before and after and prove they are unchanged.
8. Review frontend, REST/RPC, Storage and Edge Function callers before scheduling a production migration.

## Release controls

This file is a proposal, not an executed migration. No live grants, RLS policies, data, payment records, certificates, or Edge Functions were changed. Keep PR #31 draft/unmerged until regression tests, application caller review, educator review, learner/admin QA, and the remaining release gates are complete.
