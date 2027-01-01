# Assessment versioning PostgreSQL test report — 1 January 2027

## Result

**Core synthetic PostgreSQL 16 smoke test: passed. Production compatibility audit: findings recorded; migration remains blocked.**

The review-only assessment-versioning SQL draft applied successfully to a disposable PostgreSQL 16 service container in GitHub Actions. The synthetic database was created for the workflow and destroyed at job completion. No Supabase project was used and no production data was copied.

- Branch: `academy/course-excellence-phase-1`
- Latest verified PostgreSQL workflow: [#53193224150](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193224150) — **success**
- Tested commit: `eeab28def68a083b00fa235be1d7e860aaf0727f`
- Earlier successful PostgreSQL workflow: [#53193079356](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193079356)
- Latest verified static safety workflow: [#53193224187](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193224187) — **success**
- PostgreSQL: 16.16
- Fixture: `scripts/qa/fixtures/assessment_schema.sql`
- Smoke tests: `scripts/qa/tests/assessment_versioning_smoke.sql`
- Migration source: `supabase/review/assessment-versioning-migration-draft.sql`

## Tested successfully in the synthetic database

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

### Important fixture fidelity gaps

The current synthetic fixture is intentionally minimal and is **not production-schema faithful**:

1. It adds an `id` column to `quiz_answer_keys`; production uses `question_id` as the primary key.
2. Its `quiz_attempts` omits production `answers`, `total_questions`, `passed` and `submitted_at` columns, and uses a different `created_at`/score-default shape.
3. Its `course_quizzes` and `course_modules` omit production timestamps and several required/defaulted columns and constraints.
4. It does not reproduce production RLS policies, table grants, all constraints, or existing trigger side effects.
5. It does not include the production `issue_certificate_after_quiz_attempt` AFTER INSERT trigger on `quiz_attempts`.

Therefore, the passing test proves the migration's core logic on the minimal fixture only. It does not yet prove that the migration runs safely against a faithful copy of the current production schema or coexists with the certificate workflow.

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
- Production has an existing `issue_certificate_after_quiz_attempt` AFTER INSERT trigger on `quiz_attempts`, calling `check_course_certificate_eligibility_trigger()`. This trigger and its dependent certificate logic must be represented or explicitly stubbed in the isolated compatibility harness, with side effects asserted.
- Production table grants and RLS are separate controls. In particular, the answer-key table has authenticated table privileges but an admin-only RLS policy; tests must exercise both layers rather than infer access from grants alone.

## Required next engineering steps

1. Replace or supplement the minimal fixture with a production-faithful schema fixture for all relevant tables, including exact column names/types/nullability/defaults, PK/FK/check/unique constraints, RLS policies, grants, `user_roles`, and the existing quiz-attempt certificate trigger/dependency.
2. Re-run the migration and smoke tests against that fixture. Assert the original `submit_course_quiz` definition and grants remain unchanged; verify certificate trigger behaviour when a new attempt is inserted.
3. Expand role tests to anon, enrolled learner, non-enrolled learner, admin and service_role. Include direct REST-equivalent operations and RPC invocation permissions.
4. Test scoring, malformed/missing answer payloads, attempt limits and concurrent submissions against the exact existing `submit_course_quiz` implementation.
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
