# Assessment Versioning SQL — Static Review Findings

**Date:** 1 January 2027  
**Branch:** `academy/course-excellence-phase-1`  
**Reviewed file:** `supabase/review/assessment-versioning-migration-draft.sql`  
**Status:** BLOCKED — review only; do not execute on production or staging yet.

## Executive finding

The migration draft is not ready for PostgreSQL execution. A source-level inspection found malformed dollar-quote delimiters in several PL/pgSQL function definitions. The current runtime also has no Docker, Podman, Supabase CLI or PostgreSQL binaries, so syntax could not be checked against a database in this session. These are blockers, not successful test results.

## Confirmed source-level blockers

1. **Malformed function-body delimiters.** These function definitions use `AS $` and close with `$;` rather than a valid matching dollar-quoted body such as `AS $$ ... $$;`:
   - `private.validate_assessment_lineage()`
   - `private.protect_course_module_course_change()`
   - `public.create_assessment_question(...)`
   
   The complete file should be scanned for every `AS $` occurrence and corrected consistently before any parser test. Do not perform a broad blind replacement without reviewing each function body.

2. **Stale precondition comment.** The SQL header says AssessmentManager still publishes with a direct update and inserts question/key rows separately. The branch frontend has since been changed to call `create_assessment_question`, `create_assessment_version` and `publish_assessment_version`. Update the header so it describes the current branch and keeps the app/database compatibility gate explicit.

3. **Account deletion semantics remain unresolved.** The immutable trigger on `quiz_attempts` rejects DELETE, while the existing `quiz_attempts.user_id -> auth.users.id` foreign key cascades on Auth-user deletion. This will block normal user deletion. The snapshot FK also uses `ON DELETE RESTRICT`. The product/legal retention rule must be decided and the database design adjusted before testing user deletion.

4. **Assessment-family switching is not fully designed.** `publish_assessment_version` rejects a published assessment from a different family in the same module, but its retirement step only retires a predecessor in the same family. If the product needs to replace one family with another in a module, the current RPC set has no explicit safe workflow to retire the old family. Confirm that every module will retain its existing family forever, or design and test a controlled cross-family replacement workflow.

5. **Idempotency and rollback need explicit review.** The draft uses plain `CREATE TABLE`, `CREATE TRIGGER`, and constraint additions in a one-shot transaction. That can be acceptable for a versioned migration, but the team must verify the migration is applied exactly once and document recovery after a failed/partially applied non-transactional operation. The current file wraps the main body in a transaction; preserve that property unless a verified PostgreSQL constraint requires otherwise.

## Required validation before approval

- Scan the entire SQL file for unmatched `$$`, stray `$`, missing semicolons and invalid function bodies.
- Parse and execute the migration against a disposable clean Supabase schema, not production.
- Seed synthetic legacy quizzes, questions, keys, attempts and Auth users; preserve the two production attempts only as test-shape fixtures, never copy their personal data.
- Test all FK cascades and parent deletes, including Auth-user deletion under the agreed retention policy.
- Test RLS and RPC grants as anon, learner, admin and service_role.
- Test clone/publish, attempted-version immutability, answer snapshots, concurrent publication, scoring and attempt limits.
- Verify all existing quiz/question/key/attempt IDs and scores remain unchanged after migration.
- Run Supabase security/performance advisors on the isolated test project after DDL.

## Free-only test environment decision

The user has rejected paid Supabase development branches. Current account project inventory shows two active projects (Academy and v100) and one inactive unrelated project (Soul Internet). Do not repurpose or restore the unrelated project. Do not use either active project as staging.

The preferred route is a disposable GitHub Actions runner with a local Supabase/PostgreSQL test stack, or a developer's local Supabase CLI stack. The current agent runtime does not have Docker, Podman, Supabase CLI or PostgreSQL binaries installed, so no database execution was performed in this session.

## Release decision

Keep this SQL in the review-only directory. Do not move it into executable migrations, do not merge PR #31, and do not deploy the Assessment Studio frontend until the SQL is corrected, tested in an isolated no-cost environment, and the account-erasure policy is resolved.
