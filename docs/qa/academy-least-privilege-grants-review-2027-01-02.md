# Academy least-privilege grants review — 2027-01-02

## Status

**Review draft only. Not applied to production. Not yet approved for execution.**

Repository: `MARTINMWIRIGI/imperial-enterprise-academy`  
Branch: `academy/course-excellence-phase-1`  
Supabase project: `rnhhvgckyqqpukbljarj`  
Plan: preserve Supabase Free; no additional hosted project.

## Production audit findings (read-only)

- 24 public tables grant `anon` direct table privileges. Across these tables the current grants include SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES and TRIGGER. The published `courses` table is already restricted to SELECT for anon; quiz answer keys are not granted to anon.
- 26 public tables grant `authenticated` direct privileges, including TRUNCATE, REFERENCES and TRIGGER on most tables. The `quiz_answer_keys` table is directly granted to authenticated even though assessment authoring uses the `create_assessment_question()` RPC and learner delivery must not expose answer keys.
- `quiz_attempts` and `certificates` have SELECT access for authenticated clients; browser code reads these but uses RPCs for quiz submission and certificate issuance.
- `project_submissions` is inserted by the learner UI and read by learner/admin views; the reviewed application call sites do not directly update or delete submissions.
- `payments` is inserted by the checkout flow and updated by the admin verification flow. `live_sessions` are inserted and updated by the admin UI.
- Learner progress, reader data, challenge daily work, challenge enrolments/progress and weekly missions use insert/update or upsert. Portfolio items use insert/delete.
- Community posts and replies use insert/update/delete; community reports use insert/update. Project reviews use upsert.
- The curriculum manager directly manages course modules and lessons. AssessmentManager creates draft quizzes directly, reads quiz questions, and uses RPCs to create question/answer-key pairs and publish versions.
- Existing anonymous RPC execution is limited to `enforce_mpesa_stk_verification`, `has_published_preview_lesson` and `verify_course_certificate`. The first is a trigger-only function and is not a browser RPC; its current ACL also includes PUBLIC EXECUTE. The SQL draft revokes PUBLIC/anon/authenticated EXECUTE on that trigger-only function. Authenticated RPCs include certificate eligibility/issuance, quiz submission and certificate verification.
- Default privileges for both `postgres` and `supabase_admin` currently grant broad table privileges and function EXECUTE to API roles in `public`. PostgreSQL also has a global default `PUBLIC EXECUTE` for new functions; schema-specific revokes cannot remove that global default. Both issues need explicit treatment.

### Important interpretation

RLS policies continue to constrain ordinary row-level SELECT/INSERT/UPDATE/DELETE requests. However, table-level grants are still broader than the app needs. PostgreSQL `TRUNCATE` is not governed by RLS, although the standard PostgREST table API does not expose a TRUNCATE endpoint. This is a least-privilege and defence-in-depth issue, not evidence that an anonymous REST caller has already deleted or read learner data.

## Proposed changes

The companion file `supabase/review/least-privilege-grants-draft.sql` proposes:

1. Remove all direct table privileges from `anon`, then restore SELECT only on the published course catalogue.
2. Remove `TRUNCATE`, `REFERENCES` and `TRIGGER` from authenticated API clients.
3. Remove authenticated direct DML from answer keys, quiz questions, quiz attempts, certificates, project submissions and user roles, while retaining the SELECT access used by the app where appropriate.
4. Remove only the unused destructive operations identified by reviewed UI call sites (for example DELETE from payments and live sessions).
5. Remove anonymous and authenticated default table grants, and anonymous default sequence grants, for both observed object owners. Leave function defaults unchanged in this scoped draft: removing PostgreSQL's default `PUBLIC EXECUTE` requires a global per-owner change that could affect other schemas.
6. Leave existing RPC ACLs, RLS policies, table data and authenticated sequence grants unchanged.

The draft deliberately keeps authenticated CRUD on course content tables used by the admin curriculum manager, and keeps the current direct write paths for learner/admin features. It does not attempt to solve every grant at once.

## Automated disposable-database coverage

- Added `scripts/qa/fixtures/least_privilege_grants_schema.sql` and `scripts/qa/tests/least_privilege_grants.sql`.
- The PostgreSQL 16/17 integration workflow now applies the review draft to a separate disposable database and checks anonymous restrictions, authenticated workflow grants, answer-key isolation, trigger-only function access, and existing/future sequence/table defaults.
- This test validates the proposed ACL mechanics, not the complete production application or a production migration. Authenticated browser/API regression with test accounts remains required.

## Required validation before any production application

- Apply the draft only to a disposable PostgreSQL 16 and 17 database built from the production-shaped schema.
- Assert anon can read published courses but cannot read or write learner, payment, assessment, certificate, challenge, profile or community tables directly.
- Assert authenticated learners can read their own enrolment, lesson progress, attempts, submissions, reviews, payments, certificates, profile, challenge and personal learning data.
- Assert learner writes still work: progress upsert, reader-data upsert, payment insert, project submission insert, challenge enrolment/progress/work, portfolio insert/delete, weekly mission upsert, community post/reply/report.
- Assert admin operations still work: course/module/lesson CRUD, quiz draft creation, question creation via RPC, publishing via RPC, payment verification, live-session create/update, project review upsert, community moderation, certificate eligibility and issuance RPCs.
- Assert anon certificate verification and preview-detection RPC behaviour remains correct; anon cannot execute the trigger-only M-Pesa function.
- Assert answer keys remain inaccessible to anon and authenticated roles except within approved SECURITY DEFINER assessment RPC execution.
- Assert new tables created by either owner no longer receive anon/authenticated table defaults, and new sequences no longer receive anon sequence defaults. Audit all schemas and explicitly decide whether to remove global `PUBLIC EXECUTE` for new functions; do not claim the current draft solves that separate exposure.
- Inspect sequence defaults and every identity/serial-backed insert path before tightening authenticated sequence privileges.
- Run the existing integration suite on PostgreSQL 16 and 17, then a browser/API regression suite with real test accounts before considering production rollout.

## Production state at time of review

No production grants, default privileges, policies, functions, triggers, schemas or data were changed during this audit. The existing Academy PR remains open, draft and unmerged. No production deployment or Supabase paid feature was used.

No learner, enrolment, payment, progress, attempt, submission, review or certificate record was modified.


## Scope limitation: function default EXECUTE

The production default ACL inventory shows function EXECUTE grants to API roles and PostgreSQL's global default PUBLIC EXECUTE. A schema-scoped `ALTER DEFAULT PRIVILEGES ... IN SCHEMA public REVOKE EXECUTE ... FROM PUBLIC` cannot subtract a global default grant. This proposal therefore does not alter function defaults. A separate all-schema function inventory and owner-by-owner decision is required before any global default change. The existing trigger-only M-Pesa function is explicitly revoked from PUBLIC, anon and authenticated in the review SQL; trigger execution itself remains to be regression-tested.
