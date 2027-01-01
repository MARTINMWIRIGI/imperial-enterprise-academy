# Assessment versioning PostgreSQL test report — 1 January 2027

## Result

<badge>Passed on disposable PostgreSQL 16</badge>

The review-only assessment-versioning SQL draft was applied successfully to a disposable PostgreSQL 16 service container in GitHub Actions. The synthetic database was created for the workflow and destroyed at job completion. No Supabase project was used and no production data was copied.

- Branch: `academy/course-excellence-phase-1`
- Tested commit: `a519c5fbbd392f73f2eaefee0daba6f9a38ad032`
- Successful push workflow: [#53193079356](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193079356)
- Static safety workflow: [#53193079358](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193079358)
- PostgreSQL: 16.16
- Fixture: `scripts/qa/fixtures/assessment_schema.sql`
- Smoke tests: `scripts/qa/tests/assessment_versioning_smoke.sql`
- Migration source: `supabase/review/assessment-versioning-migration-draft.sql`

## Tested successfully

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
11. Auth-user deletion is blocked by the attempt immutability trigger, as expected from the unresolved cascade/retention conflict; the test confirms the account deletion transaction rolls back.

## What this test does not prove

This is an integration smoke test against a deliberately minimal synthetic schema, not a clone of the full production Supabase database. It does not validate every production column, policy, grant, trigger, extension, RPC interaction, Supabase Auth behaviour, or application query.

Still outstanding:
- Compare the fixture and migration against a fresh read-only export of all relevant production table definitions, FK constraints, RLS policies, grants and dependent functions.
- Resolve the legal/product policy for account deletion and historical assessment retention.
- Design and test the cross-family replacement workflow. Current publish RPC deliberately rejects publication where another family is already published in the module; no end-user RPC currently retires a different family.
- Test concurrent version creation/publication, attempt limits, scoring and invalid answer payloads against the exact existing `submit_course_quiz` function.
- Run anon, learner, non-enrolled learner, instructor and admin RLS tests against the complete intended policy model.
- Test the current Assessment Studio frontend against the migration in an isolated environment.
- Complete authenticated learner/admin portal regression tests.

## Safety and release status

- The SQL remains under `supabase/review/`; it has not been moved into `supabase/migrations/`.
- No production Supabase SQL was executed.
- No learner, enrolment, payment, progress, quiz attempt, submission, review or certificate record was changed.
- No paid Supabase branch or additional hosted project was created.
- PR #31 remains draft and unmerged. No production deployment or release is authorised by this test result.

**Conclusion:** The migration is syntactically valid and its core versioning/snapshot/immutability behaviour passes a synthetic PostgreSQL 16 smoke test. It is not yet approved for staging or production because schema fidelity, retention policy, cross-family replacement, security and concurrency gates remain open.
