# Assessment versioning PostgreSQL test report — 1 January 2027

## Result

**Production-shaped assessment PostgreSQL 16 integration smoke test: passed. Full production clone and release gates remain outstanding.**

The review-only assessment-versioning SQL draft applied successfully to a disposable PostgreSQL 16 service container in GitHub Actions. The synthetic database was created for the workflow and destroyed at job completion. No Supabase project was used and no production data was copied.

- Branch: `academy/course-excellence-phase-1`
- Latest production-shaped PostgreSQL workflow: [#53193832142](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193832142) — **success**
- Tested commit: `06768b16426c62153c7f462b30bc631e0e7cf519`
- Earlier core smoke test: [#53193224150](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193224150) — **success**
- Earlier successful PostgreSQL workflow: [#53193079356](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193079356)
- Latest verified static safety workflow: [#53193224187](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193224187) — **success**
- PostgreSQL: 16.16
- Fixture: `scripts/qa/fixtures/assessment_schema.sql`
- Smoke tests: `scripts/qa/tests/assessment_versioning_smoke.sql`
- Migration source: `supabase/review/assessment-versioning-migration-draft.sql`

## Tested successfully in the production-shaped disposable database

1. Migration applies and commits against the synthetic legacy schema.
2. Legacy assessment UUID and family backfill are preserved.
3. Two legacy attempts remain attached to their original quiz and no historical snapshots are fabricated.
4. A new version is cloned with fresh question and answer-key identities.
5. Publishing the new version retires the previous version in the same family.
6. A new attempt receives an answer-bearing snapshot in the same transaction.
7. The snapshot includes the expected correct-answer index.
8. The learner test identity cannot read answer-bearing snapshots; the admin test identity can.
9. Updates to protected questions and attempts are rejected.
10. Deleting a module containing protected assessments is rejected.
11. Auth-user deletion is blocked by the attempt immutability trigger; the test confirms the account deletion transaction rolls back.

## Production schema compatibility inspection — read-only

A fresh read-only inspection was run against the configured production Supabase project on 1 January 2027. The inspection queried relevant columns, foreign keys, check/unique constraints, triggers, RLS policies, function metadata and table grants. No SQL writes were issued.

### Actual production table shape

- `course_quizzes`: `id`, `module_id`, `title`, `description`, `passing_score`, `attempts_allowed`, `is_published`, `position`, `created_at`, `updated_at`.
- `quiz_questions`: `id`, `quiz_id`, `prompt`, `options`, `position`, `created_at`.
- `quiz_answer_keys`: `question_id` is the primary key; columns are `correct_option` and `explanation`. There is no `id` column.
- `quiz_attempts`: `id`, `quiz_id`, `user_id`, `answers`, `score`, `total_questions`, `passed`, `submitted_at`.
- `course_modules`: `id`, `course_id`, `title`, `description`, `position`, `created_at`, `updated_at`.

### Fixture fidelity improvements and remaining limits

The fixture was upgraded after the read-only inspection:

1. `quiz_answer_keys` now matches production's `question_id` primary key and has no synthetic `id` column.
2. `quiz_attempts` now includes `answers`, `score`, `total_questions`, `passed` and `submitted_at`, with production-shaped defaults and checks.
3. `course_quizzes`, `quiz_questions` and `course_modules` now include the inspected production columns, defaults, key relationships and relevant checks/unique constraint.
4. The fixture now includes the relevant admin/enrolled-learner/own-attempt RLS policy pattern and a `user_roles` admin identity.
5. The existing `issue_certificate_after_quiz_attempt` AFTER INSERT trigger is represented. Its downstream eligibility function is deliberately stubbed to record the user/course pair, and the smoke test verifies the trigger dispatches the expected values.

This is materially closer to production for the assessment tables, but it is still not a full database clone. The fixture does not reproduce every production table, every policy/grant, all other trigger dependencies, or the full certificate eligibility/issuance function. In particular, the certificate test proves trigger invocation and user/course mapping, not certificate issuance eligibility.

### Confirmed production relationships and constraints

- `course_modules.course_id -> courses.id`: ON DELETE CASCADE.
- `course_quizzes.module_id -> course_modules.id`: ON DELETE CASCADE.
- `quiz_questions.quiz_id -> course_quizzes.id`: ON DELETE CASCADE.
- `quiz_answer_keys.question_id -> quiz_questions.id`: ON DELETE CASCADE.
- `quiz_attempts.quiz_id -> course_quizzes.id`: ON DELETE CASCADE.
- `quiz_attempts.user_id -> auth.users.id`: ON DELETE CASCADE.
- Quiz constraints include passing score 1–100, attempts allowed >= 0, answer option index 0–5, 2–6 options per question, score 0–100 and total_questions > 0.
- `course_modules` has a unique constraint on (course_id, position).

The Auth-user cascade is a concrete conflict with the proposed immutable-attempt trigger: account deletion would be rejected when it cascades into an attempt row. This is not changed by the audit.

### Existing RLS and function behaviour relevant to compatibility

- Admin policies for course quizzes, questions and answer keys check `user_roles.user_id = auth.uid()` and `role = 'admin'`.
- Enrolled learners have SELECT policies for published quizzes and their questions, subject to active/completed enrolment checks.
- Learners can read their own attempts; admins can read all attempts.
- The current `submit_course_quiz(p_quiz_id uuid, p_answers jsonb)` is SECURITY DEFINER with `search_path=public`; execute is granted to authenticated and service_role.
- Production has an existing `issue_certificate_after_quiz_attempt` AFTER INSERT trigger on `quiz_attempts`, calling `check_course_certificate_eligibility_trigger()`, which resolves the course and calls `issue_course_certificate_if_eligible()`. The disposable fixture now represents the trigger and checks the resolved user/course dispatch through a test stub; full certificate eligibility remains untested.
- Production table grants and RLS are separate controls. In particular, the answer-key table has authenticated table privileges but an admin-only RLS policy; tests must exercise both layers rather than infer access from grants alone.

## Required next engineering steps

1. Extend the production-shaped fixture to cover all relevant grants, policies, and dependent tables/functions; validate against the exact production definitions, not a hand-maintained approximation.
2. Preserve and regression-test the existing `submit_course_quiz` definition and execute grants; exercise its scoring, malformed/missing answer payloads, attempt limits and concurrency using a disposable faithful fixture.
3. Expand role tests to anon, enrolled learner, non-enrolled learner, admin and service_role, including direct REST-equivalent operations and RPC invocation permissions.
4. Complete certificate regression testing with the actual `issue_course_certificate_if_eligible` function and its dependent tables, or a deliberately scoped full stub plus a separate test of the actual function in a faithful fixture.
5. Design and test cross-family replacement. The current publication RPC intentionally handles only one assessment family; publishing a different family in the same module is guarded, but a complete admin workflow to retire/replace another family is still needed.
6. Decide the account-erasure/assessment-history retention policy before enabling attempt immutability. The current Auth-user FK cascades; preserving evidence while honouring account deletion requires an explicit, reviewed data-retention and de-identification design. No policy is assumed here.
7. Test the current Assessment Studio frontend against the migration in the isolated environment.
8. Only after these gates pass, prepare a staging migration plan and request explicit approval before any staging or production write.

## Safety and release status

- The SQL remains under `supabase/review/`; it has not been moved into `supabase/migrations/`.
- The production audit was read-only; no production SQL writes were executed.
- No learner, enrolment, payment, progress, quiz attempt, submission, review or certificate record was changed.
- No paid Supabase branch or additional hosted project was created. The test remains on free GitHub Actions PostgreSQL service containers.
- PR #31 remains draft and unmerged. No production deployment or release is authorised by these test results.

**Conclusion:** Core versioning, snapshot and immutability logic passes a disposable PostgreSQL 16 smoke test. However, the synthetic fixture has material differences from production, and the existing certificate trigger introduces an untested dependency. The migration is not approved for staging or production. The next gate is a production-faithful isolated compatibility test, followed by the unresolved retention and cross-family workflow decisions.


## Cross-family replacement workflow — 1 January 2027

A dedicated admin RPC, `public.replace_published_assessment_family(p_new_quiz_id, p_current_quiz_id)`, has been added to the review-only migration draft. It serializes changes at module level, verifies both assessments belong to the same module but different families, requires the selected current quiz to be the active published assessment and the replacement to be a complete unpublished draft with no attempts, rejects ambiguous modules with multiple active quizzes, and retires the current family while publishing the replacement in one transaction. Existing attempts remain linked to their original quiz IDs.

The smoke test now verifies that the ordinary same-family publication RPC refuses cross-family publication while another family is active, then verifies the dedicated replacement RPC succeeds, leaves exactly one active published quiz in the module, retires the previous assessment and preserves its historical attempt.

- PostgreSQL 16 integration run [#53194256989](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53194256989): **success**.
- Static safety check [#53194256955](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53194256955): **success**.
- Tested commit: `ca98b5b7271f21dbe676ca0f2c20e401ff19a155`.

This is a tested draft implementation only. The migration remains in `supabase/review/`, not in executable migrations. The fixture is still not a full production clone, and the account-erasure/attempt-retention policy remains unresolved. No staging or production database changes were made.


## Exact production `submit_course_quiz` regression coverage added — 1 January 2027

Read-only inspection retrieved the current production definition of `public.submit_course_quiz(uuid,jsonb)` and its effective privileges. The fixture reproduces the inspected production function logic, with the production function's `SECURITY DEFINER`, `search_path=public`, and authenticated/service-role execute grants; anon execution is absent in production. The fixture uses `chr(36)` to express the equivalent regex end anchor safely. The live project was queried read-only only.

A new CI test, `scripts/qa/tests/submit_course_quiz_regression.sql`, exercises:

- all-correct scoring and the returned result contract;
- a 2/3 score rounding to 67 and failing a 70% threshold;
- missing, non-numeric and out-of-range answer values safely counting as incorrect;
- a NULL answer payload being stored as `{}` and scoring zero;
- enforcement of the configured attempt limit, including no extra attempt row on rejection;
- unlimited attempts when `attempts_allowed=0`;
- rejection for a non-enrolled user, an unpublished quiz and a published quiz with no questions.

The disposable PostgreSQL workflow now runs this test after the versioning/snapshot smoke suite. Static safety check [#53197647177](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53197647177) passed on commit `117cb50f9aa367247a0a2e85f0ed626e8d33df2b`. The PostgreSQL run [#53197647131](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53197647131) was still initializing its disposable PostgreSQL service at the time of this report update; the new regression assertions are therefore **added but not yet verified as passing**.

No production function, grant, table, policy or learner record was changed. This remains a disposable GitHub Actions test on Supabase Free, not a staging or production migration. Concurrent-submission behavior still requires a two-session regression test; the production function's row lock on the published quiz serializes submissions before the attempt count is read, but the concurrency property is not yet independently exercised by CI.


## Isolated quiz RPC and concurrent-attempt regression — 2 January 2027

The GitHub Actions workflow now separates three disposable PostgreSQL databases/contexts so fixture data cannot contaminate another test: versioning migration smoke tests, quiz RPC regression tests, and concurrent-submission tests.

- Workflow run [#53199607738](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53199607738): **success**.
- Tested head commit: `aa2bdc98b5530dda0ced5a42ebc8e4aac23016a4`.
- The quiz RPC regression suite passed, including scoring/rounding, malformed/missing/NULL payloads, pass threshold, attempt limits, unlimited attempts, enrolment checks, published/empty quiz guards and rejection without creating an attempt.
- The concurrency test coordinates two independent PostgreSQL sessions against the same quiz row. With `attempts_allowed=1`, exactly one concurrent submission succeeds, the other is rejected, and exactly one attempt row remains.
- The review-only versioning migration and its version/history safeguards passed in the same workflow run.
- The workflow's static safety checks also completed successfully on the corrected revision.

This verifies the concurrency property in the disposable PostgreSQL fixture. It does not establish full production schema fidelity, full RLS/grant coverage, or correctness of the complete certificate eligibility implementation.

No production Supabase writes, migrations, learner data changes, deployments or PR merges were made. The migration remains in `supabase/review/`; PR #31 remains open, draft and unmerged. Supabase Free remains the target and no additional hosted database was provisioned.


## PostgreSQL 16/17 matrix and live schema comparison — 2 January 2027

The updated workflow completed successfully on both PostgreSQL major versions:

- [GitHub Actions run #53199902281](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53199902281): overall **success**.
- PostgreSQL 16 integration: **success** — synthetic schema, quiz RPC regression, coordinated concurrency test, review-only migration, and version/history smoke tests.
- PostgreSQL 17 integration: **success** — same full test sequence.
- Static review-only SQL safety checks also passed on the tested commit.

A read-only inspection of the live Supabase project confirmed PostgreSQL 17.12 and the production `submit_course_quiz(uuid,jsonb)` function's SECURITY DEFINER setting, `search_path=public`, and authenticated/service_role execute ACL. Its inspected scoring, enrollment, published-quiz, row-lock, and attempt-limit logic matches the tested logic; the fixture expresses the equivalent regex end anchor with `chr(36)`.

The six relevant production foreign keys were also inspected and all use ON DELETE CASCADE: course_modules→courses, course_quizzes→course_modules, quiz_questions→course_quizzes, quiz_answer_keys→quiz_questions, quiz_attempts→course_quizzes, and quiz_attempts→auth.users.

**Important compatibility limitation found:** the synthetic fixture is not a complete reproduction of production RLS. For example, production `course_modules` has an additional learner/preview SELECT policy that permits enrolled learners and calls `has_published_preview_lesson(id)`; the fixture only models the simpler admin policy there. Other production tables and dependent objects also need a full policy/grant/dependency comparison. Therefore, the passing PostgreSQL matrix establishes migration and RPC logic compatibility in the synthetic harness, not complete production RLS equivalence or an end-to-end proof against the live schema.

No production SQL was written. The live inspection used read-only catalog queries. The migration remains review-only and no production deployment or merge was performed.


## Certificate eligibility dependency review — 2 January 2027

A read-only inspection of the live certificate function chain identified an additional pre-existing compatibility risk that must be addressed before release:

- `issue_course_certificate_if_eligible(p_user_id,p_course_id)` is the automatic issuance path called by the existing `check_course_certificate_eligibility_trigger()`.
- Its current logic requires exactly nine modules at positions 1–9, a published quiz in each of those positions, and a passing attempt in each module, in addition to lesson completion and a passing latest capstone review.
- The Academy catalogue being remediated includes courses with 7 modules and one course with 10 modules. Therefore this automatic function's hard-coded nine-module rule does not match the current catalogue shape.
- `get_certificate_eligibility` and admin-only `issue_course_certificate` are separate paths with different eligibility calculations. They should not be assumed equivalent to automatic issuance.
- The test fixture currently stubs `issue_course_certificate_if_eligible` and only verifies that the existing quiz-attempt trigger dispatches the learner/course identifiers. It does not verify the actual automatic issuance criteria or certificate creation.

This is a release blocker for certificate-path sign-off. Next work must define one course-structure-independent eligibility contract, test all current course module counts and assessment layouts, and verify lesson completion, passing each required published assessment, latest capstone review, duplicate prevention, and trigger paths (lesson progress, quiz attempt, submission/review as applicable). Do not change the live functions or issue/delete certificates as part of this review.
