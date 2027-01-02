# Imperial Enterprise Academy — Master Plan Implementation Status

**Status date:** 1 January 2027  
**Controlling specification:** `docs/ACADEMY_COURSE_QUALITY_STANDARD.md` and the adopted Master Course Excellence & Production Readiness Plan  
**Implementation branch:** `academy/course-excellence-phase-1`  
**Pull request:** #31 (draft, open, unmerged)  
**Production database:** Supabase project `rnhhvgckyqqpukbljarj`

## Executive assessment

The project has made substantial progress in curriculum analysis, full lesson drafting, resource alignment, portal capstone/rubric alignment and public-page automated QA. It has **not** completed the production course refresh or release. The seven course lesson rewrites, replacement question banks and assessment-versioning SQL remain review artifacts on a GitHub branch. They have not been migrated into the live course records.

The implementation will remain on a **$0 Supabase plan**. No paid development branch will be created, and no paid staging project will be provisioned without a separate, explicit request.

Current release blockers:
1. Assessment versioning and historical-record protection need PostgreSQL validation in an isolated, no-cost test environment before any production migration.
2. The current Assessment Studio branch depends on proposed database RPCs that do not exist in production. It must not be merged or deployed alone.
3. Latest source build/preview and authenticated learner/admin workflows have not been verified.
4. Production backup status remains unverified. The user previously waived the backup step; that waiver does not create a restorable backup.
5. The latest Vercel status previously reported a build-rate-limit/upgrade failure. A successful latest-head build is not claimed.

## Production baseline and preservation

The last audited baseline contained:
- 7 published courses, 54 modules and 168 lessons.
- 54 published quizzes, 182 questions and 182 answer keys.
- 4 enrolments, 5 lesson-progress records and 11 payment records.
- 2 quiz attempts, 0 project submissions, 0 project reviews and 0 certificates.
- 0 lesson video URLs.

A fresh read-only check confirms the production Supabase project is `ACTIVE_HEALTHY`, with 54/54 quizzes published and 182 quiz questions. The existing question positions run from 1 to 5. There are currently no Supabase development branches and no new assessment-versioning migration in the production migration history.

**Preservation rule:** do not change course, module, lesson, quiz, question, answer-key or learner record IDs. Preserve enrolments, payment records, lesson progress, attempts, submissions, reviews and certificates. The two existing attempts must remain attached to their original quiz ID and retain their original score and result. No historical answer snapshot should be fabricated for attempts made before snapshot capture existed.

## Work completed in the review branch

### 1. Course quality and editorial preparation
- Created the Academy course quality standard for all seven courses, 54 modules and 168 lessons.
- Prepared full lesson-by-lesson or module-by-module replacement drafts for all seven courses: AI Skills, AI for Entrepreneurs, AI-powered Digital Marketing, AI Productivity, Website Building, ChatGPT Mastery and Prompt Engineering.
- Created course-specific capstone definitions, learner workbooks/resources and assessment replacement banks.
- Mapped lesson UUIDs and course structure for the audited draft sets. Exact production field-by-field lesson UUID/title/position/duration comparison remains a mandatory migration gate.
- Marked fictional examples and assumptions where applicable; claims and consequential facts still require final editorial/source verification.

### 2. Learner portal and resource alignment
- Updated the branch versions of the course resource hub, final project submission experience and project-review rubric labels to align with course-specific capstones.
- The shared reviewer rubric retains weights of 15/25/25/20/15.
- Added printable HTML resources for the relevant courses.
- These are branch source changes; their production rendering and authenticated workflows have not yet passed latest-head QA.

### 3. Assessment safety work
- Completed read-only assessment/security audit.
- Found the historical deletion risk: quiz deletion cascades to attempts; question deletion cascades to answer keys; module deletion can cascade to quizzes and attempts.
- Interim Assessment Studio safeguards removed quiz/question delete controls, make published or attempted quizzes read-only, fail closed if attempt-count lookup fails, and display attempt counts.
- Added a review-only versioning SQL draft outside the executable migrations directory.
- Updated Assessment Studio to use proposed atomic question creation, version cloning and version publication RPCs. This frontend requires the proposed migration and is intentionally not compatible with the current production database until the migration has been tested and applied in a controlled release.

### 4. Public-page QA
An earlier source snapshot (`3200139d55e807061e1b00423e438698aa7b2a6f`) passed a local production build and automated Chromium/axe checks:
- 5 public routes at desktop, tablet and mobile sizes (15 combinations).
- 15/15 loaded; no JavaScript or console errors, failed HTTP responses or horizontal overflow.
- 0 axe WCAG 2 A/AA and WCAG 2.1 A/AA violations in the tested routes/dialog states.

This does not prove the latest source head builds, and it does not cover authenticated learner/admin or payment/certificate workflows.

## Production changes actually made

Only one production content change is recorded in this work: removal of the U+0001 control character from the 45 AI Skills lesson content rows. A read-only verification found zero remaining occurrences and retained all 45 learner-story headings.

No other production lesson content, quiz questions, answer keys, assessment schema, learner progress, enrolments, payments, submissions, reviews or certificates were changed as part of this course-excellence work.

## Assessment-versioning review status

The SQL draft proposes:
- Additive assessment-family/version metadata while retaining existing IDs.
- Separate admin-only answer-bearing attempt snapshots.
- Immutable quiz/question/answer-key/attempt protection.
- Protection against deleting a parent module/course or moving a module when protected assessment history exists.
- Admin-only clone, atomic question/key creation and publish/retire RPCs.
- Module-level publication serialization to avoid concurrent publication of separate assessment families in one module.

The draft has **not** been executed or validated by PostgreSQL. A source-level review has now identified malformed dollar-quote delimiters in several function definitions, a stale compatibility comment, the account-deletion cascade conflict, and an incomplete cross-family retirement path. See [Assessment Versioning SQL Static Review](assessment-versioning-static-review-2027-01-01.md). The draft must be corrected and independently tested before any database execution.

A material policy issue remains: `quiz_attempts.user_id` currently cascades when an Auth user is deleted. The proposed attempt immutability guard would block that cascade. The linked snapshot table also uses restrictive retention. Decide the account-erasure/assessment-retention policy before final migration design; do not silently change account deletion behaviour.

## Free-only environment assessment (updated 1 January 2027)

The user explicitly requires continued use of Supabase Free. The previous paid development-branch option is rejected and is not part of the plan.

A fresh Supabase account project listing showed:
- `imperial-enterprise-academy` — `ACTIVE_HEALTHY`, project ref `rnhhvgckyqqpukbljarj`.
- `v100-quant-intelligence` — `ACTIVE_HEALTHY`, project ref `rgiqbbcwbqqjkzzqyfdf`.
- `Soul Internet` — `INACTIVE`, project ref `xkjhzrzovrrynjpzqoav`.

Supabase's current Free-plan documentation states a limit of **two active free projects** across organizations where the account is an Owner or Administrator. The Academy and v100 projects already occupy two active slots. The inactive Soul Internet project is a separate existing project and will not be repurposed, restored, overwritten or deleted for Academy testing.

No paid branch was created. No new hosted project was created. No recurring charge was incurred.

### Chosen zero-cost validation route

1. Keep the existing Academy production project untouched except for approved production changes.
2. Use a local Supabase stack in a disposable development environment, or a GitHub Actions runner with a local PostgreSQL/Supabase service, for migration and RPC validation.
3. Use synthetic fixtures only. Never copy production learner identities, payment records, attempts, progress or certificates into test systems.
4. Keep the assessment migration in the review-only location until it passes the isolated tests and independent review.
5. If local Supabase cannot be run in the current execution environment, prepare the test harness and report the limitation; do not fall back to production SQL.

The current agent runtime was checked: Docker, Podman, Supabase CLI and PostgreSQL client/server binaries are not installed. Therefore a local database test could not be started in this session. This is an environment limitation, not a successful migration test. A GitHub Actions-based isolated test runner is the next no-cost technical path to prepare and validate.

Supabase Free-plan limits also matter for ongoing production operations: the current published pricing page lists 500 MB database quota per project, 5 GB egress, 1 GB file storage, 50,000 monthly active users, and pausing after one week of inactivity. Monitor usage and keep the project active; do not assume free means unlimited capacity or automatic backups.

## Environment and release facts

- Supabase production project status: `ACTIVE_HEALTHY`.
- Supabase development branches: none.
- Production migration history: 25 migrations through `20261231204140_index_uncovered_academy_foreign_keys`; no assessment-versioning migration.
- Supabase advisors previously reported two anon-callable and five authenticated-callable SECURITY DEFINER functions, disabled leaked-password protection and multiple permissive policies. These findings require risk triage, not indiscriminate grant/policy changes.
- No paid staging branch or project was created.
- Supabase development branches do not carry production learner data. Any test environment must use synthetic fixtures.
- PR #31 remains draft, open and unmerged.
- No successful latest-head build, latest preview deployment, production deployment, merge or alias promotion is claimed.
- No verified restorable production backup is recorded. The user waived the backup step; this remains an explicit elevated recovery risk.

## Master plan phase assessment

| Workstream | Status | Assessment |
|---|---|---|
| Baseline inventory and preservation rules | Complete for audited scope | Inventory recorded; re-run before every data migration |
| Course quality standard | Complete as specification | Standard exists; final content acceptance still needed |
| Seven-course lesson rewrites | Drafted | Review artifacts, not live production lessons |
| Workbooks, resources and capstones | Drafted/aligned | Branch source; verify learner experience after deployment |
| Quiz/answer-bank redesign | Drafted | Not loaded into production; requires versioning first |
| Assessment history/versioning | In progress, blocked | SQL draft exists; no PostgreSQL isolated execution |
| Assessment Studio integration | Implemented in branch | Depends on uninstalled RPCs; must be released together with DB migration |
| Cross-course consistency audit | Completed for draft mapping | Exact final production lesson diff still outstanding |
| Public-page automated QA | Passed on earlier commit | Latest head not verified; manual QA still required |
| Authenticated learner/admin QA | Not done | Test identities and isolated environment required |
| Payment, progress and certificate regression QA | Not done | Must be exercised before release |
| Preview and production release | Blocked | Vercel build availability; PR remains draft/unmerged |
| SEO/content discoverability review | Not yet release-verified | Public curriculum and interlinking need post-build review |
| Final course publication and learner communication | Not started | Wait until content and release gates pass |

## Recommended next execution sequence — free-only

1. **Policy decision:** define how account erasure interacts with historical assessment records. This affects the trigger and foreign-key design.
2. **Independent SQL review:** validate trigger order, SECURITY DEFINER ownership/search_path, RLS and grants, cascade behaviour, concurrent publication, rollback and compatibility with the live schema. Revise the draft before execution.
3. **Build zero-cost test harness:** use a disposable GitHub Actions runner/local PostgreSQL or Supabase local stack. First confirm the repository's migrations and test setup can initialise a clean Supabase schema. Do not use the live production database as a test target.
4. **Synthetic fixtures and database tests:** include representative legacy assessment rows and two historical attempts; test direct deletes, parent cascades, question/key mutation, module moves, snapshot privacy, clone/publish workflow, concurrent publication, scoring boundaries, attempt limits, role access and account deletion.
5. **Regenerate types and finish app integration:** ensure Assessment Studio and learner quiz selection work against the tested schema, and verify only one current version per module is exposed.
6. **Migrate content only after approval:** produce exact old/new field diffs for every lesson, quiz and answer key. Preserve all IDs and history. Do not silently overwrite an attempted assessment.
7. **Latest-head QA:** run a clean build, public desktop/tablet/mobile checks, authenticated learner/admin flows, payment/access, progress, capstone review, certificates and accessibility/manual device review.
8. **Release:** resolve Vercel build availability, complete PR checks/review, obtain explicit release approval, deploy preview, smoke test, then production deployment and post-release verification.

## Release guardrails

- Do not create paid Supabase branches or projects.
- Do not use either existing active Supabase project as a staging target.
- Do not restore or repurpose the inactive Soul Internet project without a separate explicit decision.
- Do not execute the assessment-versioning SQL against production.
- Do not merge PR #31 or deploy the branch until the proposed RPCs are validated and the frontend/database are released compatibly.
- Do not claim a build, test, migration or deployment succeeded unless the tool output confirms it.


## Free-only validation continuation — 1 January 2027

The user confirmed that the Academy must remain on Supabase Free. No paid Supabase development branch was created, no new hosted project was provisioned, and neither active Supabase project was repurposed for staging.

### Assessment SQL source correction
- Corrected the three malformed PL/pgSQL dollar-quote delimiters in `supabase/review/assessment-versioning-migration-draft.sql`.
- Updated the migration header and question-RPC comments to match the current branch Assessment Studio integration.
- Static scan: zero malformed single-dollar AS delimiters, zero malformed single-dollar function terminators, 26 `$$` delimiter tokens (13 matching pairs).
- This is a source-level scan only. It is not PostgreSQL parser or runtime validation.

### Free automated checks
- Added `scripts/qa/check_assessment_sql_draft.py`.
- Added `.github/workflows/assessment-sql-static-check.yml`.
- GitHub Actions run **53192266114** completed successfully on head commit `266cfc7d662d5e97c17c9d4317b811d1bdb782e6`.
- The workflow verifies review-only safety markers, balanced function delimiters, transaction boundaries and that the assessment draft has not been moved into executable migrations.
- The workflow does not execute PostgreSQL, test RLS, verify RPC behaviour or validate the migration against the actual Academy schema.

### Remaining release blockers
- No free isolated PostgreSQL/Supabase runtime has yet been used to execute the migration.
- Auth-user deletion policy remains unresolved because the existing attempt FK cascades on user deletion while the proposed attempt immutability trigger would reject that cascade.
- Cross-family assessment replacement behaviour still needs a defined workflow.
- Do not move the SQL into executable migrations, apply it to production, merge PR #31 or release the Assessment Studio frontend until integrated database tests and authenticated learner/admin QA pass.

### Current release state
- PR #31 remains open, draft and unmerged.
- Latest branch head at this update: `266cfc7d662d5e97c17c9d4317b811d1bdb782e6`.
- The new GitHub Actions static-check job passed.
- The Vercel status on the same commit still reports the build-rate-limit failure; the successful static-check job does not constitute a successful application build or deployment.
- Production Supabase schema and learner data were not changed by this continuation.


## Disposable PostgreSQL migration smoke test — 1 January 2027

The free GitHub Actions test harness is now implemented and has passed on a disposable PostgreSQL 16.16 service container. No Supabase branch or additional hosted database was created.

- Added synthetic schema fixture: `scripts/qa/fixtures/assessment_schema.sql`.
- Added versioning/history smoke tests: `scripts/qa/tests/assessment_versioning_smoke.sql`.
- Added workflow: `.github/workflows/assessment-sql-postgres-test.yml`.
- Test run [#53193079356](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193079356) passed on code commit `a519c5fbbd392f73f2eaefee0daba6f9a38ad032`.
- Static check [#53193079358](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193079358) also passed on that commit.
- Tests verified migration application, legacy attempt preservation without fabricated snapshots, new version cloning with fresh question IDs, predecessor retirement, snapshot capture, learner/admin snapshot visibility, protected question/attempt mutation, module deletion protection, and the expected Auth-user deletion cascade conflict.
- The first smoke-test run exposed a psql variable interpolation mistake in a DO block; this was corrected and the subsequent PostgreSQL test passed.

Detailed report: `docs/qa/assessment-versioning-postgres-test-report-2027-01-01.md`.

**Scope limitation:** this uses a deliberately minimal synthetic schema, not a clone of the production Supabase schema. It is a meaningful PostgreSQL integration smoke test, but not yet production-schema validation or approval to stage/release. Still required: compare the fixture with actual production schema/policies/grants; resolve account-erasure retention; implement cross-family replacement; test concurrency, scoring, attempt limits and invalid payloads; and run full role-based RLS and authenticated portal tests. SQL remains review-only, PR remains draft/unmerged, and production remains untouched.


## Production-shaped assessment fixture and certificate-trigger check — 1 January 2027

This section supersedes the earlier note that the PostgreSQL harness was only a minimal synthetic schema.

- Read-only production inspection confirmed the relevant assessment table columns, constraints, foreign-key delete rules, RLS policies, table grants, `submit_course_quiz` definition and the existing quiz-attempt certificate trigger.
- The fixture was upgraded to match the inspected assessment-table shape more closely: `quiz_answer_keys.question_id` is the primary key (no synthetic `id`); `quiz_attempts` includes `answers`, `score`, `total_questions`, `passed` and `submitted_at`; course/module/quiz/question columns, defaults and relevant checks/relationships are represented.
- The fixture now includes the principal assessment admin/enrolled-learner/own-attempt policy pattern and represents the existing `issue_certificate_after_quiz_attempt` trigger. The downstream eligibility function is a test stub that records the learner/course pair; the test confirms trigger dispatch and mapping, not actual certificate eligibility or issuance.
- The revised disposable PostgreSQL 16 workflow [#53193832142](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53193832142) passed on commit `06768b16426c62153c7f462b30bc631e0e7cf519`. The static safety workflow passed on the corresponding revision.
- Detailed updated report: `docs/qa/assessment-versioning-postgres-test-report-2027-01-01.md`.

### What remains open

- The fixture is not a full production database clone: other tables, all grants/policies and the full certificate eligibility function are not reproduced.
- The exact production `submit_course_quiz` function has been read and documented but is not yet executed in a faithful isolated test. Its scoring, malformed/missing payload handling, attempt limits and concurrent submissions remain to be tested.
- The Auth-user FK still cascades to attempts; the proposed immutability trigger blocks that deletion path. Account-erasure and assessment-history retention need an explicit policy decision.
- Cross-family replacement still needs a safe admin workflow that retires/replaces a different active family atomically.
- Assessment Studio frontend integration, full role tests and authenticated learner/admin portal QA remain outstanding.

No production SQL writes, data changes, migrations, deployments or PR merges were made. Supabase Free remains the target; all new PostgreSQL integration testing uses disposable GitHub Actions service containers. PR #31 remains open, draft and unmerged. The assessment migration remains under `supabase/review/` and is not approved for staging or production.


## Atomic cross-family assessment replacement tested — 1 January 2027

- Added review-only RPC `public.replace_published_assessment_family(p_new_quiz_id, p_current_quiz_id)` to handle replacing a currently published quiz with a different assessment family in the same module.
- The RPC uses a module-level transaction advisory lock, validates the current and replacement quizzes, checks the replacement is complete, and retires/publishes in one transaction. It rejects ambiguous modules and preserves attempts on the old quiz.
- Extended the disposable PostgreSQL smoke test to prove the normal same-family publish RPC rejects a cross-family publish, then the replacement RPC switches active families atomically while preserving the previous attempt.
- PostgreSQL integration [#53194256989](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53194256989) and static safety check [#53194256955](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53194256955) both passed on commit `ca98b5b7271f21dbe676ca0f2c20e401ff19a155`.
- The test is still on a disposable, production-shaped assessment fixture, not a full production clone. The actual certificate eligibility implementation and exact `submit_course_quiz` end-to-end path still require isolated regression coverage.
- Account deletion remains intentionally unresolved: production's `quiz_attempts.user_id` FK cascades on Auth-user deletion, while the immutable-attempt guard rejects deletion. No retention policy has been assumed or implemented.

The cross-family replacement workflow is therefore implemented and smoke-tested in review-only SQL, but it is not a production migration. PR #31 remains draft/unmerged; no staging/production SQL, deployments or learner data changes were made. Supabase Free remains in use.


## Quiz RPC and concurrency integration milestone — 2 January 2027

The isolated PostgreSQL integration workflow has now passed after correcting test-database isolation and a SQL quoting issue in the concurrency harness.

- Successful GitHub Actions run: [#53199607738](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53199607738).
- Tested commit: `aa2bdc98b5530dda0ced5a42ebc8e4aac23016a4`.
- Quiz submission regression: **passed** — scoring, rounding, malformed/missing/NULL answers, pass threshold, attempt limits, unlimited attempts, enrolment and publication guards.
- Concurrent attempt-limit test: **passed** — two coordinated sessions competing for a quiz configured with one allowed attempt produced exactly one accepted submission and one persisted attempt.
- Assessment-versioning migration smoke test and history safeguards: **passed**.
- Test contexts are isolated disposable PostgreSQL databases in GitHub Actions. No paid Supabase branch/project was created.

### Updated release assessment

The isolated SQL test harness has moved from basic migration smoke coverage to passing migration, quiz RPC regression and concurrent-attempt tests. This is a significant engineering milestone, but it is not production approval.

Remaining release gates:
1. Compare all fixture definitions, dependent objects, policies, grants and trigger dependencies against production; extend tests where needed.
2. Complete role-based RLS and authenticated learner/admin portal tests.
3. Test the full certificate eligibility/issuance path rather than only the trigger dispatch stub.
4. Resolve the Auth-user deletion versus immutable-attempt retention conflict through an explicit policy and reviewed implementation.
5. Test Assessment Studio against the final migration and verify the latest application build/preview.
6. Obtain a separate explicit release decision before staging or production database writes, merging PR #31 or deploying.

**Production safety:** No production schema or learner data was changed by this milestone. The assessment SQL remains review-only, PR #31 remains open/draft/unmerged, and no production deployment or alias promotion was performed. The user's Supabase Free requirement remains in force. No verified restorable production backup is claimed.


## PostgreSQL 16/17 and live schema comparison — 2 January 2027

The isolated SQL workflow now passes in both PostgreSQL 16 and PostgreSQL 17. [Run #53199902281](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53199902281) completed successfully across both matrix jobs, including quiz RPC regression, coordinated concurrent attempt-limit enforcement, review-only migration smoke tests, and assessment history safeguards.

Read-only production inspection confirmed the live engine is PostgreSQL 17.12, the current quiz RPC security configuration and behavior, and all six relevant assessment/course foreign keys use ON DELETE CASCADE.

A material test-fidelity gap was identified: the synthetic fixture does not reproduce all live RLS policies. Production `course_modules`, for example, includes an additional enrolled-learner/preview SELECT policy that calls `has_published_preview_lesson(id)`; the fixture does not model that policy or helper. Consequently, SQL migration/RPC tests are green, but production-schema/RLS compatibility remains an open gate.

### Next actions
1. Expand the synthetic fixture to match live columns, constraints, triggers, RLS policies, grants and relevant dependent functions, using read-only catalog results as the source of truth.
2. Add role tests for learner, admin, anon and service_role using production-equivalent RLS policies; specifically preserve and test preview-module access.
3. Inspect and test the complete certificate eligibility function chain, not only the test stub.
4. Resolve account-erasure versus immutable assessment-history retention before designing any FK/trigger change.
5. Test the final Assessment Studio flow and authenticated portal against the reviewed migration in a disposable environment.
6. Keep the migration review-only and do not apply it to production or merge PR #31 until all gates pass and the user explicitly authorizes release.

No production database writes, learner data changes, migration applications, merges or deployments occurred during these checks. Supabase Free remains the required plan.


## Certificate eligibility dependency review — 2 January 2027

A read-only inspection of the live certificate function chain identified an additional pre-existing compatibility risk that must be addressed before release:

- `issue_course_certificate_if_eligible(p_user_id,p_course_id)` is the automatic issuance path called by the existing `check_course_certificate_eligibility_trigger()`.
- Its current logic requires exactly nine modules at positions 1–9, a published quiz in each of those positions, and a passing attempt in each module, in addition to lesson completion and a passing latest capstone review.
- The Academy catalogue being remediated includes courses with 7 modules and one course with 10 modules. Therefore this automatic function's hard-coded nine-module rule does not match the current catalogue shape.
- `get_certificate_eligibility` and admin-only `issue_course_certificate` are separate paths with different eligibility calculations. They should not be assumed equivalent to automatic issuance.
- The test fixture currently stubs `issue_course_certificate_if_eligible` and only verifies that the existing quiz-attempt trigger dispatches the learner/course identifiers. It does not verify the actual automatic issuance criteria or certificate creation.

This is a release blocker for certificate-path sign-off. Next work must define one course-structure-independent eligibility contract, test all current course module counts and assessment layouts, and verify lesson completion, passing each required published assessment, latest capstone review, duplicate prevention, and trigger paths (lesson progress, quiz attempt, submission/review as applicable). Do not change the live functions or issue/delete certificates as part of this review.


The automatic certificate path has an explicit catalogue mismatch: `issue_course_certificate_if_eligible` requires exactly nine modules and quizzes in positions 1–9, while the current Academy catalogue contains 7-module and 10-module courses. The test harness stubs this function, so prior passing SQL tests do not validate automatic certificate issuance. Treat this as a release blocker; design a course-structure-independent eligibility contract and comprehensive disposable regression tests before any live change.


## M-Pesa callback concurrency milestone — 2 January 2027

- Added a two-session PostgreSQL race test for two success callbacks attempting to transition the same pending payment using different receipts.
- The test asserts exactly one conditional transition wins and the terminal verified receipt is not overwritten.
- Callback persistence workflow [#53289016309](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289016309) passed on PostgreSQL 16 and 17, including the new concurrency step.
- On the same PR head, the Academy frontend build [#53289016282](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289016282), assessment-bank static checks [#53289016272](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289016272), M-Pesa verification unit tests [#53289016253](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289016253), and STK reservation PostgreSQL tests [#53289016422](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289016422) also passed.
- This concurrency suite remains a disposable database-state model. It does not invoke the actual Supabase Edge Function or prove Safaricom webhook authenticity, replay protection, external STK Query correlation, callback payload privacy, or bundle-enrolment recovery.
- The latest checks establish CI success for the tested commit only; they do not resolve the previously identified production-fixture/RLS fidelity gap or certificate eligibility mismatch.

### Remaining release-critical work
1. Build a real Deno/Supabase Edge Runtime test around the callback handler, including malformed/duplicate/concurrent callbacks, Safaricom query mismatch, receipt conflicts, retry after verified-payment/enrolment failure, and bundle enrolment recovery.
2. Resolve the production certificate eligibility mismatch: the automatic issuance function assumes nine modules while the catalogue includes seven- and ten-module courses. Unify and test eligibility without changing live certificates.
3. Complete production-shaped assessment fixture parity for all relevant RLS policies, grants, triggers and dependencies; test learner/admin/anon/service-role behavior.
4. Finish account-closure retention/anonymisation tests across all Auth-linked tables and verify that preserved academic/payment evidence remains private and usable for legitimate verification.
5. Complete authenticated learner/admin browser QA and preview verification.

No production database writes, Edge Function deployments, migrations, learner/payment/enrolment changes, PR merge or production deployment occurred. Supabase Free and the no-spend requirement remain in force. PR #31 remains open and draft.


## Deno Edge Function compile gate added — 2 January 2027

The M-Pesa verification workflow now installs Deno 2.x and runs `deno check` on the actual callback and STK Push Edge Function entrypoints. This adds a compile/import-graph check for the real TypeScript functions, complementing Node helper tests and disposable PostgreSQL state tests. The workflow change is committed as `c7e2b123455e59caa0ce8c60f5354493639fa450`; the documentation update is `ed348f9990bfd138fb363eb032faa5318c31ca7e`. The Deno CI result is pending and must not be described as passed until GitHub Actions completes.

The production-shaped certificate eligibility draft and PostgreSQL 16/17 regression suite already exist on the review branch. They cover 7-, 9- and 10-module course shapes, the shared eligibility/issuance path, latest capstone review and safety threshold, manual/automatic issuance idempotency, access grants and concurrent issuance. These are disposable tests only; the live certificate functions remain unchanged. Policy approval and independent review are still required before any production migration.

No production database or Edge Function changes, deployments, certificate mutations, learner-record changes, merge or release occurred. Supabase Free/no-spend requirements remain in force.


## Deno CI follow-up — strict-nullability defect fixed

The first dependency-corrected Deno run [53289517686](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289517686) installed npm dependencies and type-checked both Edge Function entrypoints. It then found three strict-nullability errors in STK Push response handling. The source now uses the accepted response classification's narrowed checkout ID and safely handles the optional merchant request ID (commit `fb7bed9e1cb1e3bbaf170a4c9d34605569dfa68c`). Follow-up CI is not yet verified. The 29 Node unit tests passed in the preceding run; the Deno check remains a release gate.


## M-Pesa Deno verification milestone — 2 January 2027

- GitHub Actions run [53289617723](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289617723) passed: 29 Node unit tests and Deno type-checking of both actual M-Pesa Edge Function entrypoints.
- Added Deno-native validation suite `tests/mpesa-edge-runtime.test.ts` and wired it into `.github/workflows/mpesa-verification-tests.yml`.
- GitHub Actions run [53289772377](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289772377) reports successful Node tests, Deno-native tests and Deno type-check steps. The job was completing post-step cleanup at last check; all substantive test steps were successful.
- Deno-native tests exercise imported shared modules used by the Edge Functions: callback result-code and amount/receipt/phone validation, STK response classification, Safaricom checkout/merchant ID correlation, payment transition rules and verified-only enrolment repair.
- Scope boundary: this is real Deno execution of shared validation/state modules plus compile-time checking of the actual Edge Function entrypoints. It is not a full `Deno.serve` handler integration test and does not call live Supabase/PostgREST or Safaricom. Those runtime integration checks remain outstanding.
- No production Edge Function deployment, migration, payment update, enrolment update, learner/certificate mutation, merge or production release was performed. Supabase Free/no-spend requirement remains intact.


## Verification continuation — Deno M-Pesa and certificate eligibility (2 January 2027)

### M-Pesa validation
- GitHub Actions [53289772377](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289772377) passed all steps: 29 Node tests, Deno-native validation tests and Deno type-checking of both actual Edge Function entrypoints.
- Added `tests/mpesa-edge-runtime.test.ts` and the Deno test step to the M-Pesa workflow. This exercises shared production modules under Deno, but does not yet invoke the full `Deno.serve` callback handler or live Supabase/Safaricom.

### Certificate eligibility
- Added dedicated workflow `.github/workflows/certificate-eligibility-postgres-test.yml` to run the review-only production-shaped certificate migration draft in disposable PostgreSQL 16 and 17 containers.
- Workflow [53289915764](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289915764) passed on both versions. The SQL draft applied successfully in both disposable databases; 7/9/10-module automatic trigger issuance, manual idempotency, learner eligibility reads, latest failed capstone rejection, certificate insert guard and concurrent issuance all passed.
- The SQL remains review-only. These results are not a production migration or staging rehearsal and do not certify full live schema/RLS/ACL parity. Independent SQL review and product-policy decisions remain release gates.

### Latest branch checks
- On commit `7c2fcdfaec0e25677bb98c21df56a79027e79264`, the Academy frontend build, M-Pesa verification tests, M-Pesa STK reservation PostgreSQL tests, M-Pesa callback persistence PostgreSQL tests and assessment-bank static checks all completed successfully.
- The dedicated certificate workflow subsequently passed on commit `46a5e356fe588b78bdfa6e46223d306a73726513`.
- These checks are branch CI only. They do not authorize merge, production deployment, production SQL execution or Edge Function deployment.

### Guardrails unchanged
- Supabase Free only; no paid branch/project or paid resource created.
- PR #31 remains draft/unmerged. No production migrations, live Edge Function deployment, learner/payment/enrolment/certificate mutation, or Vercel production deployment was made.
- No verified restorable production backup is recorded; the previously waived backup step remains an explicit recovery risk.


## M-Pesa callback handler test milestone — 2 January 2027

- Exported an injectable callback handler factory while preserving the Deno production entrypoint adapter. The handler's environment, Supabase client creation, outbound fetch and clock can now be controlled in tests.
- Added actual handler tests for method rejection, missing configuration, malformed JSON, malformed callback shape and unknown checkout references. Unknown checkout test asserts no enrolment table is accessed.
- An initial test run caught environment reads bypassing the injected getter; fixed before final verification.
- Final workflow [53290171127](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53290171127) passed: Node tests, **16/16 Deno-native tests**, and type-checking of both actual Edge Function entrypoints.
- Remaining handler coverage includes successful and failed callback database writes, Safaricom STK Query outcomes, Supabase errors, duplicate/replay receipt handling and enrolment repair after verified payment. This remains test-only and does not establish live webhook authenticity or full production integration.

No live Edge Function deployment, Supabase migration, payment/enrolment/certificate mutation, PR merge or Vercel production deployment was performed. Supabase Free/no-spend remains in force.


## Expanded M-Pesa callback handler regression — 2 January 2027

- Extended the handler-level Deno tests to cover successful callback verification and enrolment, failed callback rejection, amount mismatch/manual-review routing, verified retry/enrolment repair, Safaricom identifier mismatch, payment update failure and enrolment write failure.
- Workflow [53290471268](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53290471268) passed: **23 Deno-native tests, 0 failures**, Node helper tests passed, and both actual Edge Function entrypoints passed type-checking.
- Callback timestamps now use the injected clock consistently.
- PostgreSQL callback persistence and concurrency tests separately passed at [53290354627](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53290354627).
- Scope remains synthetic: the handler tests use fake Supabase and Safaricom dependencies. Live PostgREST, production Safaricom, webhook authenticity and production security-policy behaviour remain unverified.

No production Edge Function, database migration, payment, enrolment or certificate mutation was performed.


## Account-closure consolidated regression workflow added — 2 January 2027

Added `.github/workflows/account-closure-master-regression.yml` to execute all six existing synthetic account-closure regression families in isolated PostgreSQL databases on PostgreSQL 16 and 17:

1. atomic closure, blockers, rollback, replay protection and concurrent requests;
2. certificate privacy and post-closure verification continuity;
3. content redaction and staff attribution;
4. quiz and AI challenge history retention;
5. M-Pesa single-course and all-course bundle reconciliation gates;
6. learner/admin/finance/moderator/service-role and private Storage isolation.

Workflow [53290558591](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53290558591) has been created and is running/queued on PostgreSQL 17 and 16. Results are not yet available, so no pass is claimed. All schemas and data in this workflow are synthetic disposable fixtures; this is not production account-closure implementation or schema parity certification.

No production account, Auth identity, learner history, payment, certificate, storage object or database was changed.


### Consolidated account-closure regression results — PASS on PostgreSQL 16 and 17

Workflow [53290558591](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53290558591) completed successfully on both PostgreSQL major versions. Each disposable database ran all six regression families:

- atomic closure blockers, transaction rollback, replay protection and concurrent closure requests;
- certificate verification privacy and post-closure continuity;
- content redaction and staff attribution;
- quiz attempt/snapshot and AI challenge history retention;
- M-Pesa single-course and seven-course bundle reconciliation gates;
- learner/admin/finance/moderator/service-role and private Storage isolation.

All steps passed on PG16 and PG17. This verifies the existing synthetic fixtures and contracts across those database versions. It does not prove compatibility with the full live production schema, policies, grants, triggers, Storage provider, or a production retained-subject migration. No production account closure, Auth deletion, SQL migration or data mutation was performed.


## Live production readiness inspection — 2 January 2027

Read-only inspection of the connected Academy Supabase project and Vercel production deployment is now documented. No production data, SQL, Edge Function, payment, certificate, Storage object or deployment was changed.

### Confirmed live findings

- Supabase organisation is on the **Free** plan; project is PostgreSQL 17.12 and healthy.
- All 27 public application tables have RLS enabled and 71 policies exist. Anonymous read probe returned seven published courses and zero rows for profiles, payments, certificates, enrolments and quiz attempts.
- However, explicit anonymous table grants and default privileges are too broad: anonymous DML/TRUNCATE grants exist on 26 public tables; default privileges for postgres and supabase_admin in public also grant broad privileges to anon. RLS blocks the read probes, but TRUNCATE is not governed by RLS. Least-privilege remediation needs a reviewed migration and fresh-object default-privilege tests.
- Public security warnings remain: 2 anon-executable SECURITY DEFINER functions, 5 authenticated-executable SECURITY DEFINER functions, leaked-password protection disabled, and multiple permissive policies on 19 tables. Do not revoke function grants without a complete caller matrix.
- Live account-closure relationships include 22 public foreign keys to auth.users: 18 CASCADE, 3 SET NULL, 1 NO ACTION. The retention design is not production-safe until a durable retained learner subject and controlled anonymisation are implemented.
- Seven live courses have module counts 7, 7, 10, 7, 7, 9 and 7, with published quizzes in each module. Automatic certificate issuance still hard-codes exactly nine modules; manual and trigger eligibility rules differ. This remains a release blocker.
- Live M-Pesa functions are still STK Push v19 and callback v16. Their deployed source is older than the hardened PR branch; the STK reservation RPC is absent in production. Do not deploy the new STK function before its SQL and migration are reviewed and tested.
- Live payment summary at inspection: 2 verified and 9 rejected STK records; no pending records. No live Daraja test was initiated. No recent M-Pesa Edge Function invocation was present in the inspected recent Edge log window.
- Vercel production remains READY on main at 7d3017103fa41a908a4b648bff6dcdfd4c87d3da; no runtime errors were reported in the inspected 24-hour window. This is not authenticated learner/admin E2E verification.
- Free plan has no automatic daily backups or PITR. No restorable off-site backup was verified.

### Added evidence documents

- docs/release/academy-live-production-readiness-audit-2027-01-02.md
- docs/review/independent-educator-review-packet-2027-01-02.md
- docs/operations/academy-free-backup-and-restore-runbook-2027-01-02.md
- docs/qa/live-learner-admin-and-daraja-acceptance-plan-2027-01-02.md

### Gate status

Synthetic regression work is passing, but **production release remains BLOCKED**. Still required: least-privilege grant/default-ACL correction and role tests; full live-schema/migration parity; certificate contract correction; controlled Daraja verification; real restorable Free-plan backup; independent educator sign-off; dedicated learner/admin E2E; final release go/no-go. No PR merge, production migration, Edge Function deployment or Vercel production deploy is authorised by this status report.
