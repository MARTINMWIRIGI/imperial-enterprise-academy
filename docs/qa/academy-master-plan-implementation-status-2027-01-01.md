# Imperial Enterprise Academy — Master Plan Implementation Status

**Status date:** 1 January 2027  
**Controlling specification:** `docs/ACADEMY_COURSE_QUALITY_STANDARD.md` and the adopted Master Course Excellence & Production Readiness Plan  
**Implementation branch:** `academy/course-excellence-phase-1`  
**Pull request:** #31 (draft, open, unmerged)  
**Production database:** Supabase project `rnhhvgckyqqpukbljarj`

## Executive assessment

The project has made substantial progress in curriculum analysis, full lesson drafting, resource alignment, portal capstone/rubric alignment and public-page automated QA. It has **not** completed the production course refresh or release. The seven course lesson rewrites, replacement question banks and assessment-versioning SQL remain review artifacts on a GitHub branch. They have not been migrated into the live course records.

The most important remaining release blockers are:
1. Assessment versioning and historical-record protection must be independently reviewed and executed against a staging database before any production quiz/content migration.
2. The current Assessment Studio branch now depends on proposed database RPCs that do not exist in production. It must not be merged or deployed alone.
3. Latest source build/preview and authenticated learner/admin workflows have not been verified.
4. Production backup status remains unverified. The user previously waived the backup step; that waiver does not create a restorable backup.
5. The Vercel status for the latest PR head is failing due to a build-rate-limit/upgrade URL. There are no GitHub Actions workflow runs reported for that head.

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

## Current assessment-versioning review status

The SQL draft proposes:
- Additive assessment-family/version metadata while retaining existing IDs.
- Separate admin-only answer-bearing attempt snapshots.
- Immutable quiz/question/answer-key/attempt protection.
- Protection against deleting a parent module/course or moving a module when protected assessment history exists.
- Admin-only clone, atomic question/key creation and publish/retire RPCs.
- Module-level publication serialization to avoid concurrent publication of separate assessment families in one module.

The draft has **not** been executed or validated by PostgreSQL. It needs independent review and staging tests.

A material policy issue remains: `quiz_attempts.user_id` currently cascades when an Auth user is deleted. The proposed attempt immutability guard would block that cascade. The linked snapshot table also uses restrictive retention. Decide the account-erasure/assessment-retention policy before staging sign-off; do not silently change account deletion behaviour.

## Environment and release facts

- Supabase production project status: `ACTIVE_HEALTHY`.
- Supabase development branches: none.
- Production migration history: 25 migrations through `20261231204140_index_uncovered_academy_foreign_keys`; no assessment-versioning migration.
- Supabase advisors still report two anon-callable and five authenticated-callable SECURITY DEFINER functions, disabled leaked-password protection and multiple permissive policies. These findings require risk triage, not indiscriminate grant/policy changes.
- A new Supabase development branch was priced at **0.01344 per hour** by the Supabase cost endpoint. The response did not specify the currency. It has not been created. Confirm the charge and billing currency before provisioning.
- A Supabase development branch does not carry production learner data. Staging tests must use synthetic/anonymised fixtures; never assume production enrolments or attempts are copied.
- Latest PR head at this status report: `6def6580f6752a22a80105f9e65e51b24ae277f0`.
- PR #31 remains draft, open and unmerged. Vercel reports a failing build-rate-limit/upgrade status. No successful build for the latest head is claimed.
- No latest preview deployment, production deployment, merge or alias promotion has occurred.
- No verified restorable production backup is recorded. The user waived the backup step; this remains an explicit elevated recovery risk.

## Master plan phase assessment

| Workstream | Status | Assessment |
|---|---|---|
| Baseline inventory and preservation rules | Complete for audited scope | Inventory recorded; re-run before every data migration |
| Course quality standard | Complete as specification | Standard exists; final content acceptance still needed |
| Seven-course lesson rewrites | Drafted | Review artifacts, not live production lessons |
| Workbooks, resources and capstones | Drafted/aligned | Branch source; verify learner experience after deployment |
| Quiz/answer-bank redesign | Drafted | Not loaded into production; requires versioning first |
| Assessment history/versioning | In progress, blocked | SQL draft exists; no PostgreSQL staging execution |
| Assessment Studio integration | Implemented in branch | Depends on uninstalled RPCs; must be released together with DB migration |
| Cross-course consistency audit | Completed for draft mapping | Exact final production lesson diff still outstanding |
| Public-page automated QA | Passed on earlier commit | Latest head not verified; manual QA still required |
| Authenticated learner/admin QA | Not done | Test identities and staging environment required |
| Payment, progress and certificate regression QA | Not done | Must be exercised before release |
| Preview and production release | Blocked | Vercel rate limit; PR remains draft/unmerged |
| SEO/content discoverability review | Not yet release-verified | Public curriculum and interlinking need post-build review |
| Final course publication and learner communication | Not started | Wait until content and release gates pass |

## Recommended next execution sequence

1. **Resolve staging cost and policy:** confirm the quoted hourly charge/currency; decide the account-erasure versus attempt-retention rule. No branch is created until the non-zero cost is approved.
2. **Review SQL independently:** validate trigger order, SECURITY DEFINER ownership/search_path, RLS and grants, cascade behaviour, concurrent publication, rollback and compatibility with the live schema. Revise the draft before staging.
3. **Provision staging:** create a Supabase development branch only after cost approval; populate synthetic test fixtures, including representative legacy assessment rows and two historical attempts. Do not copy live personal/payment data.
4. **Run database tests:** direct deletes, parent cascades, question/key mutation, module moves, snapshot privacy, clone/publish workflow, concurrent publication, scoring boundaries, attempt limits, role access and account deletion.
5. **Regenerate types and finish app integration:** ensure the branch's Assessment Studio and learner quiz selection work against the staged schema, and verify only one current version per module is exposed.
6. **Migrate content only after approval:** produce exact old/new field diffs for every lesson, quiz and answer key. Preserve all IDs and history. Do not silently overwrite an attempted assessment.
7. **Latest-head QA:** run a clean build, public desktop/tablet/mobile checks, authenticated learner/admin flows, payment/access, progress, capstone review, certificates and accessibility/manual device review.
8. **Release:** resolve Vercel build availability, complete PR checks/review, obtain explicit release approval, deploy preview, smoke test, then production deployment and post-release verification.

## Decision requested before staging creation

Supabase quoted a development branch at **0.01344 per hour**; the quote did not specify the currency. Confirm whether to incur this recurring staging charge and confirm the billing currency shown in the Supabase dashboard. Also decide whether legal/account erasure should remove attempts or whether assessment records must be retained in a de-identified form. Until those decisions and tests are complete, production remains unchanged apart from the documented AI Skills control-character cleanup.
