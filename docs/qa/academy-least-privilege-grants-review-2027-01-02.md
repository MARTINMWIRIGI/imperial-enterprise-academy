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
- The administrator course-publishing screen directly reads `quiz_answer_keys` to confirm every question has a key. Its SELECT grant must remain; the existing RLS policy restricts those rows to admins. The review SQL revokes direct writes but preserves SELECT.
- The browser checkout calls the authenticated `mpesa-stk-push` Edge Function and then reads its payment row; the Edge Function uses the service-role client to insert/update the payment. The `mpesa-callback` Edge Function also uses service role to verify payments and activate enrolments. The reviewed browser source has no direct `payments` INSERT call, so the draft removes authenticated INSERT while preserving SELECT and UPDATE for learner status reads and admin verification. `live_sessions` are inserted and updated by the admin UI.
- Learner progress, reader data, challenge daily work, challenge enrolments/progress and weekly missions use insert/update or upsert. Portfolio items use insert/delete.
- Community posts and replies use insert/update/delete; community reports use insert/update. Project reviews use upsert.
- The curriculum manager directly manages courses, modules and lessons. AssessmentManager creates draft quizzes directly, reads quiz questions and attempt counts, and uses RPCs to create question/answer-key pairs and publish versions. The administrator course-publishing flow reads answer-key presence directly under the admin-only RLS policy.
- Existing anonymous RPC execution is limited to `enforce_mpesa_stk_verification`, `has_published_preview_lesson` and `verify_course_certificate`. The first is a trigger-only function and is not a browser RPC; its current ACL also includes PUBLIC EXECUTE. The SQL draft revokes PUBLIC/anon/authenticated EXECUTE on that trigger-only function. Authenticated RPCs include certificate eligibility/issuance, quiz submission and certificate verification.
- Default privileges for both `postgres` and `supabase_admin` currently grant broad table privileges and function EXECUTE to API roles in `public`. PostgreSQL also has a global default `PUBLIC EXECUTE` for new functions; schema-specific revokes cannot remove that global default. Both issues need explicit treatment.

### Important interpretation

RLS policies continue to constrain ordinary row-level SELECT/INSERT/UPDATE/DELETE requests. However, table-level grants are still broader than the app needs. PostgreSQL `TRUNCATE` is not governed by RLS, although the standard PostgREST table API does not expose a TRUNCATE endpoint. This is a least-privilege and defence-in-depth issue, not evidence that an anonymous REST caller has already deleted or read learner data.

## Proposed changes

The companion file `supabase/review/least-privilege-grants-draft.sql` proposes:

1. Remove all direct table privileges from `anon`, then restore SELECT on published courses and the curriculum/assessment tables whose RLS policies are authenticated-only. This preserves the current API behaviour (zero rows rather than a permission error) without exposing those rows to anon.
2. Remove `TRUNCATE`, `REFERENCES` and `TRIGGER` from authenticated API clients.
3. Remove authenticated direct DML from answer keys, quiz questions, quiz attempts, certificates, project submissions and user roles, while retaining the SELECT access used by the app where appropriate.
4. Remove only the unused destructive operations identified by reviewed UI call sites (for example DELETE from payments and live sessions), while retaining answer-key SELECT for the administrator publishing check.
5. Remove anonymous and authenticated default table grants, and anonymous default sequence grants, for both observed object owners. Leave function defaults unchanged in this scoped draft: removing PostgreSQL's default `PUBLIC EXECUTE` requires a global per-owner change that could affect other schemas.
6. Remove anonymous EXECUTE on `has_published_preview_lesson(uuid)` (the function remains executable by authenticated users for the `course_modules` RLS policy), and revoke PUBLIC/anon/authenticated EXECUTE on the trigger-only M-Pesa enforcement function. Leave other RPC ACLs, RLS policies, table data and authenticated sequence grants unchanged.

The draft deliberately keeps authenticated CRUD on course content tables used by the admin curriculum manager, and keeps the current direct write paths for learner/admin features. It preserves admin-only answer-key SELECT through RLS, removes authenticated payment INSERT because the Edge Function uses service role, and keeps authenticated payment SELECT/UPDATE for the learner/admin UI. It does not attempt to solve every grant at once.

## Automated disposable-database coverage

- Added `scripts/qa/fixtures/least_privilege_grants_schema.sql` and `scripts/qa/tests/least_privilege_grants.sql`.
- The PostgreSQL 16/17 integration workflow applies the review draft to a separate disposable database and checks anonymous restrictions, authenticated workflow grants, answer-key SELECT-with-RLS contract, trigger-only function access, and existing/future sequence/table defaults.
- A second assessment-only ACL slice is applied before the existing anonymous/learner/admin RLS matrix. This checks that tightening the relevant table grants does not break the learner-versus-admin answer-key boundary or quiz-attempt restrictions.
- This test validates the proposed ACL mechanics, not the complete production application or a production migration. Authenticated browser/API regression with test accounts remains required.

## Required validation before any production application

- Apply the draft only to a disposable PostgreSQL 16 and 17 database built from the production-shaped schema.
- Assert anon can read published courses and receive zero rows from authenticated-only curriculum/assessment RLS policies, but cannot read answer keys, learner, payment, certificate, challenge, profile or community records.
- Assert authenticated learners can read their own enrolment, lesson progress, attempts, submissions, reviews, payments, certificates, profile, challenge and personal learning data.
- Assert learner writes still work: progress upsert, reader-data upsert, project submission insert, challenge enrolment/progress/work, portfolio insert/delete, weekly mission upsert, community post/reply/report. Payment creation remains in the M-Pesa Edge Function using the service-role client; authenticated learners read their own payment status and administrators can update payment status.
- Assert admin operations still work: course/module/lesson CRUD, quiz draft creation, question creation via RPC, publishing via RPC, payment verification, live-session create/update, project review upsert, community moderation, certificate eligibility and issuance RPCs.
- Assert anonymous certificate verification remains available; the preview predicate remains executable by authenticated users for its RLS policy but not directly by anon. Anon cannot execute the trigger-only M-Pesa function.
- Assert answer keys remain inaccessible to anon; authenticated table-level SELECT remains available but RLS permits rows only to admins. Direct writes remain denied; question/key creation remains behind the approved SECURITY DEFINER RPC.
- Assert new tables created by either owner no longer receive anon/authenticated table defaults, and new sequences no longer receive anon sequence defaults. Audit all schemas and explicitly decide whether to remove global `PUBLIC EXECUTE` for new functions; do not claim the current draft solves that separate exposure.
- Inspect sequence defaults and every identity/serial-backed insert path before tightening authenticated sequence privileges.
- Run the existing integration suite on PostgreSQL 16 and 17, then a browser/API regression suite with real test accounts before considering production rollout.

## Production state at time of review

No production grants, default privileges, policies, functions, triggers, schemas or data were changed during this audit. The existing Academy PR remains open, draft and unmerged. No production deployment or Supabase paid feature was used.

No learner, enrolment, payment, progress, attempt, submission, review or certificate record was modified.


## Scope limitation: function default EXECUTE

The production default ACL inventory shows function EXECUTE grants to API roles and PostgreSQL's global default PUBLIC EXECUTE. A schema-scoped `ALTER DEFAULT PRIVILEGES ... IN SCHEMA public REVOKE EXECUTE ... FROM PUBLIC` cannot subtract a global default grant. This proposal therefore does not alter function defaults. A separate all-schema function inventory and owner-by-owner decision is required before any global default change. The existing trigger-only M-Pesa function is explicitly revoked from PUBLIC, anon and authenticated in the review SQL; trigger execution itself remains to be regression-tested.


## Expanded application call-site review

Reviewed all Supabase table/RPC/storage call sites in the current Academy source tree, including `App.tsx`, `StudentLearning.tsx`, `LearningManager.tsx`, `AssessmentManager.tsx`, `AdminWorkspace.tsx`, `AdminChallengeManager.tsx`, `AIChallenge.tsx`, `ProjectReviewManager.tsx`, `FinalProjectSubmission.tsx`, `QuizPlayer.tsx`, `CommunityHub.tsx`, `LearnerGrowthHub.tsx`, `EnrollmentManager.tsx` and `StkCheckout.tsx`.

The least-privilege proposal preserves the reviewed direct operations:
- Course administration: courses insert/update; modules and lessons CRUD; quiz draft insert/update; question SELECT; answer-key SELECT under admin-only RLS.
- Learner delivery: course/enrolment/lesson/progress reads; progress upsert; quiz attempt SELECT with submit RPC; certificate SELECT with issue/eligibility RPCs.
- Learner work: capstone submission INSERT; private resource download via signed URL; reader data and weekly missions upsert; portfolio insert/delete.
- Admin operations: payment SELECT/UPDATE, enrolment upsert, live-session insert/update, project-review upsert, challenge-day update, challenge review upsert.
- Community: posts/replies insert/update/delete; reports insert/update.
- AI challenge: learner enrolment/progress/daily-work insert/update; admin challenge-day and review updates.
- Profile and role reads: profile SELECT/UPDATE; user-role SELECT.

Storage inspection:
- `academy-private` is a private bucket with a 50 MiB file-size limit.
- Existing object policies allow authenticated admins to upload/update/delete, and enrolled learners to read only resources linked to their enrolled lessons.
- No storage-schema grants or bucket policies are modified by this public-schema grant proposal.

Function ACL refinements:
- `has_published_preview_lesson(uuid)` is called by the authenticated `course_modules` RLS policy and has no direct browser RPC call site; anonymous EXECUTE can be removed while authenticated EXECUTE remains.
- `verify_course_certificate(text)` retains anonymous EXECUTE for public certificate verification.
- `enforce_mpesa_stk_verification()` is a trigger-only function; direct EXECUTE is revoked from PUBLIC, anon and authenticated. The disposable test now verifies an existing trigger still fires after this ACL change.

Default-privilege scope:
- Production defaults are schema-specific for `public` for both `postgres` and `supabase_admin`; there are also separate defaults for `storage`, `graphql`, `graphql_public`, and other managed schemas. The draft changes only `public` defaults and deliberately does not touch managed schemas.
- PostgreSQL's global default PUBLIC EXECUTE on new functions remains a separate unresolved hardening item. The scoped proposal does not claim to remove it.


Payment path confirmation (read-only): `mpesa-stk-push` is active with JWT verification enabled and uses `SUPABASE_SERVICE_ROLE_KEY` to create and update pending payment records; `mpesa-callback` is active without JWT verification (as required for Safaricom callbacks) and uses the service-role client to verify callbacks and upsert course enrolments. The browser uses the first function to initiate payment and reads `payments` directly to poll status. No Edge Function was changed or redeployed.


Anonymous curriculum compatibility: production RLS policies for `course_modules`, `course_lessons`, `course_quizzes` and `quiz_questions` are `TO authenticated`, not `anon`. The proposal preserves SELECT grants on these tables solely so anonymous API queries continue returning zero rows instead of a permission-denied error. `quiz_answer_keys` remains ungranted to anon. The disposable assessment role matrix checks the row-level result, not just the grant.


## Latest automated test result

**Passed on PostgreSQL 16 and 17.**

- Static checks passed on commit `cd77dd90740487e4dfd9912d054d2a5a9cfb4ad6`.
- Integration run [#53208073362](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53208073362) completed successfully on both PostgreSQL 16 and 17.
- Both versions passed the least-privilege grants proposal, existing/future default ACL checks, trigger execution after direct EXECUTE revocation, anonymous RLS-filtered curriculum reads, authenticated answer-key/admin RLS boundary, the full assessment role matrix, quiz RPC regression and concurrency, certificate eligibility and concurrency, production-shaped certificate RPC/trigger/guard tests, and assessment-versioning/history safeguards.
- This validates the SQL proposal mechanics against disposable synthetic schemas. It does not replace a full authenticated browser test with real test accounts, a final all-schema function-default review, independent migration review or explicit production release approval.
- The production Supabase project was not used as the test database and received no grants or schema changes.


## Latest PostgreSQL integration result

The full integration run `53212529673` completed successfully on both PostgreSQL 16 and PostgreSQL 17. In both matrix jobs, the least-privilege test database was created, the review-only grants draft was applied, and the privilege/default-grant assertions passed. The same run also passed the existing RLS, quiz RPC/concurrency, certificate eligibility/concurrency and assessment-versioning checks.

The migration remains review-only. No production grants, default privileges, policies, functions, triggers or data were changed.


A later full integration run `53213993926` also completed successfully on both PostgreSQL 16 and PostgreSQL 17 after the assessment-bank QA tooling was added. Both jobs passed the RLS matrix, quiz RPC/concurrency, least-privilege grants, certificate eligibility/concurrency and assessment-versioning safeguards.


## Revised grant proposal validation — latest result

After correcting the compatibility details (anonymous RLS-filtered SELECT on five curriculum/assessment tables, admin-only answer-key SELECT, service-role payment creation, and authenticated-only preview predicate execution), full integration run `53214791559` passed on both PostgreSQL 16 and PostgreSQL 17.

Both jobs passed:
- creation and application of the revised review-only grants draft;
- privilege and default-privilege assertions;
- production-shaped preview RLS;
- least-privilege assessment ACL slice;
- anonymous, learner and administrator effective RLS matrix;
- quiz RPC regression and concurrency;
- certificate eligibility, RPC/trigger/guard and concurrency;
- assessment-versioning and history safeguards.

The revised SQL remains in `supabase/review/` and has not been applied to production.


## Regression follow-up — 2 January 2027

The latest PR-head regression exposed a mismatch in the test's expectation, not evidence that the production role can safely change every function default. The test treated inherited global `PUBLIC EXECUTE` as though it were a direct `anon` default ACL. PostgreSQL's schema-scoped default revoke cannot subtract the global PUBLIC default. The test now checks direct anon ACL entries separately and records inherited PUBLIC execution as an open security limitation. The review-only SQL no longer implies that a schema-scoped PUBLIC revoke solves that limitation.

This correction does not change production grants or defaults. It does not close the global PUBLIC EXECUTE issue, and it does not authorise production application. A complete owner-level/all-schema function-default review and a supported privileged execution path remain required.
