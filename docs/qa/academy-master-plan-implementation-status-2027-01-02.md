# Imperial Enterprise Academy — Master Plan Status Update

**Status date:** 2 January 2027  
**Controlling specification:** `docs/ACADEMY_COURSE_QUALITY_STANDARD.md` and the adopted Master Course Excellence & Production Readiness Plan  
**Implementation branch:** `academy/course-excellence-phase-1`  
**Pull request:** #31 — open, draft, unmerged  
**Supabase:** Free plan retained; no paid development branch or additional hosted project created.

## Executive summary

The seven-course editorial pass, production metadata comparison and assessment planning are complete at review-draft level.

- All **168/168 lessons** pass the first-pass architecture checklist.
- All **168/168 lesson IDs, titles, module assignments, positions and durations** match production in a read-only comparison.
- All **54 modules** were matched by explicit module ID/position or documented module title/position.
- The proposed assessment banks cover **270 questions** across 54 modules; static CI checks validate question counts, A–D options, keyed answers, explanations and import-manifest consistency.
- A review-only assessment import manifest proposes 48 new versions and retains six unchanged AI Skills quizzes, protecting the two existing AI Skills Module 1 attempts.
- Certificate eligibility, assessment versioning and least-privilege grants remain review-only SQL proposals.

No production migration, grant revocation, RLS change, schema/function/trigger change, learner-data write, merge or production deployment has occurred.

## 1. Course content and metadata

| Course | Modules | Lessons | Architecture check | Production metadata |
|---|---:|---:|---:|---|
| Build Websites with AI | 7 | 21 | 21/21 | Exact |
| AI Skills | 10 | 45 | 45/45 | Exact |
| AI for Productivity and Professional Work | 7 | 21 | 21/21 | Exact |
| AI for Entrepreneurs and SMEs | 7 | 21 | 21/21 | Exact |
| AI-Powered Digital Marketing | 7 | 21 | 21/21 | Exact |
| ChatGPT Mastery | 9 | 18 | 18/18 | Exact |
| Prompt Engineering | 7 | 21 | 21/21 | Exact |
| **Total** | **54** | **168** | **168/168** | **168/168 exact** |

The lesson architecture checklist covers learning outcomes, purpose, worked examples, verification, privacy/safety, common mistakes, guided practice, independent tasks, knowledge checks, recaps and reflection.

Official references for consequential and changing topics were checked and documented, including ODPC AI/data-protection guidance, Ministry of Health, KICD, KRA, Safaricom, Communications Authority, Google Search/Business Profile policies, W3C WCAG, OWASP and NIST.

Evidence:
- `docs/qa/academy-lesson-architecture-remediation-backlog-2027-01-02.md`
- `docs/qa/academy-course-draft-metadata-compare-report-2027-01-02.md`
- `docs/qa/course-draft-metadata-snapshot-2027-01-02.json`

## 2. Assessment planning and compatibility

The read-only production inventory contains:
- 54 published module quizzes;
- 182 questions and 182 answer keys;
- 2 historical attempts, both on AI Skills Module 1;
- a 70% pass mark and unlimited attempts on all 54 quizzes;
- three questions per module in the six non-AI-Skills courses and five per module in AI Skills.

Proposed review banks:
- Website 35;
- AI Skills retain 50, with five targeted one-for-one replacements;
- Productivity 35;
- Entrepreneurs 35;
- Digital Marketing 35;
- ChatGPT Mastery 45;
- Prompt Engineering 35.

The proposed total is 270 questions. The import manifest proposes 48 new assessment versions and retains six unchanged AI Skills quizzes. The two Module 1 attempts remain attached to the old assessment version.

Automated bank CI checks five questions per module, four A–D options, one valid keyed answer, explanatory feedback, no duplicate stems and consistency with the 54-quiz production snapshot. A first-pass editorial review was completed; independent instructor/subject-matter approval remains required.

Evidence:
- `docs/qa/academy-assessment-alignment-matrix-2027-01-02.md`
- `docs/qa/academy-production-quiz-inventory-and-versioned-plan-2027-01-02.md`
- `docs/qa/course-quiz-production-snapshot-2027-01-02.json`
- `docs/qa/assessment-import-manifest-review-draft.json`
- `docs/course-drafts/assessment/ai-skills-targeted-assessment-replacements-review-draft.md`

### Learner quiz UI finding

`src/components/QuizPlayer.tsx` renders questions dynamically and is not hard-coded to three questions. It submits zero-based option indexes and does not directly read answer keys. It currently displays overall score/pass status, not per-question explanations. A protected server-side feedback response could improve learning, but it is not part of the current import and has not been implemented.

## 3. Database security and assessment safeguards

Review-only SQL proposals:
- `supabase/review/certificate-eligibility-unification-draft.sql`
- `supabase/review/assessment-versioning-migration-draft.sql`
- `supabase/review/least-privilege-grants-draft.sql`

Certificate review identified inconsistent eligibility paths, including a hard-coded nine-module requirement and inconsistent lesson completion/safety-score checks. A shared predicate and idempotent issuer are drafted and have passed earlier disposable PostgreSQL 16/17 tests.

The assessment-versioning design uses new quiz/question UUIDs for new versions, preserves historical question/answer interpretation and atomically publishes a replacement assessment family.

### Current least-privilege proposal contract

The revised draft is being retested after application-call-site review. Its intended contract is:
- anon retains SELECT grants on courses, modules, lessons, quizzes and questions; RLS exposes published courses and returns zero rows for authenticated-only curriculum/assessment rows;
- anon cannot read answer keys or learner/payment records and has no table write privileges;
- authenticated retains SELECT on answer keys because the administrator publishing screen checks key presence; existing RLS permits answer-key rows to admins only, not learners;
- direct answer-key writes remain revoked and question/key creation stays behind the protected RPC;
- authenticated payment INSERT is revoked because the M-Pesa Edge Function creates payment rows using service role; authenticated users read their own payment status and admins can update payment status;
- the preview predicate remains executable by authenticated users for its RLS policy, but not anon;
- the trigger-only M-Pesa enforcement function is not directly executable by API roles;
- future table defaults for anon/authenticated are revoked; the global PostgreSQL PUBLIC function EXECUTE default remains a separate all-schema review.

The application compatibility checks confirmed the browser uses the M-Pesa Edge Function for payment creation, the administrator UI updates payment status, and the course-publishing screen requires admin-only answer-key SELECT.

## 4. Automated test status

Earlier full PostgreSQL integration run `53213993926` passed on PostgreSQL 16 and 17, including the prior grants proposal, RLS role matrix, quiz RPC/concurrency, certificate eligibility/concurrency, production-shaped certificate migration and assessment-versioning safeguards.

The latest grants revision preserves the preview SELECT/RLS contract, admin-only answer-key SELECT and service-role payment insertion. Full integration run `53214791559` passed on both PostgreSQL 16 and 17, including the revised grant assertions, preview RLS and anonymous/learner/admin role matrix.

Assessment-bank static CI and manifest validation passed in run `53214011121`.

## 5. Production state — read-only recheck

Supabase project: `rnhhvgckyqqpukbljarj`

| Production item | Current count |
|---|---:|
| Courses | 7 |
| Modules | 54 |
| Lessons | 168 |
| Quizzes | 54 |
| Quiz questions | 182 |
| Answer keys | 182 |
| Quiz attempts | 2 |
| Enrolments | 4 |
| Lesson progress | 5 |
| Payments | 11 |
| Certificates | 0 |

Project status: `ACTIVE_HEALTHY`, PostgreSQL 17.12. Latest production migration remains `20261231204140`.

No production course content, quiz, question, answer key, attempt, enrolment, progress, payment, submission, review or certificate record was modified. No production grants, policies, functions, triggers or schema were changed.

## 6. Website and learner experience QA

Previously completed public-route QA covered five public routes across desktop, tablet and mobile: 15/15 loaded, with no JavaScript/console/HTTP errors, no horizontal overflow and no axe WCAG 2/2.1 A/AA violations in the tested routes. Sign-in/registration dialogs and navigation were also checked.

Authenticated learner/admin browser QA remains unverified because no test credentials were available. No account was created and no credentials were submitted.

A Vercel preview is READY for branch `academy/course-excellence-phase-1` at commit `e28f16eaa272f5c8f76cd8395021ab5d4b0b749c`: https://imperial-enterprise-academy-9fntvnfzf-martins-projects-63b021e5.vercel.app. A GitHub compare from that commit to the current branch head shows no `src/` changes; the later commits are documentation, QA scripts/workflows and review-only SQL, so the preview contains the current application source. The web retrieval tool could not open the protected preview URL directly, but Vercel reports the deployment as READY. No production alias was promoted.

## 7. Release position and remaining gates

**Completed:** lesson architecture, official-source validation, exact lesson metadata comparison, assessment bank drafting and first-pass editorial review, production quiz inventory, versioned import manifest, and earlier PostgreSQL 16/17 SQL regression runs.

**Still required before production:**
1. Complete independent instructor/subject-matter approval of all proposed questions and keyed answers.
2. Confirm the proposed five-question format and 70% threshold as a learner-facing assessment policy.
3. Finish PostgreSQL 16/17 tests for the latest least-privilege grant revision.
4. Complete authenticated learner/admin browser/API QA with approved test accounts.
5. Use the READY preview for current application-source review; rebuild from the latest commit only if application source changes.
6. Re-read live metadata, quiz/question/answer-key counts and attempts immediately before migration.
7. Test the actual versioned import in a disposable/staging environment.
8. Obtain explicit production release approval.

The user previously waived the backup step. No verified restorable production backup is recorded; the inventory snapshots and review files are not backups.

## 8. Current release controls

- PR #31 remains open, draft and unmerged.
- No production deployment or alias promotion.
- No production migration or SQL write.
- No live grant revocations or RLS changes.
- Supabase Free remains the target.
- Two review-only documents briefly created on the default branch by mistake were copied to the feature branch and reverted from `main`; both branch locations were checked afterward.

## 2027-01-02 continuation — assessment QA milestone

### Completed on the feature branch
- Repositioned correct-answer options across 220 questions in the six full replacement banks, with the answer keys updated to match.
- Added per-module answer-position distribution enforcement to the static validator; every five-question module uses A, B, C and D, with no position appearing more than twice.
- Completed a second-pass editorial review of the 220 replacement questions and five targeted AI Skills replacements. Two clarity corrections were applied (Prompt Engineering staged-review checkpoint; Website title/meta-description wording). External educator sign-off remains pending.
- Corrected the disposable least-privilege SQL fixture after the PostgreSQL job exposed a malformed function stub and duplicate signature.
- Assessment-bank static validation passed; PostgreSQL 16 and PostgreSQL 17 integration run `53214791559` both passed after the fixture correction.
- Updated the review audit with the findings, safeguards and CI evidence.

### Still blocked / not performed
- Fresh Vercel preview for the latest branch commit could not be created because the deployment API hit `api-deployments-free-per-day` (24-hour retry window). The older preview is not evidence for the latest code.
- Authenticated browser QA on the latest preview is therefore pending.
- No production deployment, Supabase migration, assessment import, or learner-record write was performed.
- Supabase Free remains the required target; no paid project or service was introduced.

### Current release decision
**NOT READY FOR PRODUCTION.** Human educator/course-owner sign-off, scoring-policy approval, fresh preview deployment, authenticated learner/admin QA and explicit production release approval remain mandatory.
## 2027-01-02 continuation — protected learner answer feedback

### Implemented on the feature branch
- Added `public.get_quiz_attempt_feedback(uuid)` to the review-only assessment versioning SQL draft. It is `SECURITY DEFINER` with an empty search path, requires `auth.uid()`, matches the attempt's `user_id`, requires a non-null `submitted_at`, and requires a captured snapshot.
- The RPC returns only the authenticated learner's own submitted attempt feedback: prompt/options, selected option, correct option, correctness and explanation. It does not grant learners direct access to the answer-key table or snapshot table.
- Kept `quiz_attempt_snapshots` behind the existing admin-only RLS policy. The feedback function revokes execution from `PUBLIC` and `anon`, granting execution to `authenticated`.
- Updated `QuizPlayer.tsx` to retrieve feedback after a successful submission and display a collapsed “Review answers and explanations” section. No answer key is requested before submission.
- Extended the disposable PostgreSQL smoke test to verify that a learner can retrieve their own submitted feedback and a different authenticated learner is denied.
- Extended the SQL static validator to guard the feedback RPC's security and grant contract.

### Automated verification
- Static workflow run `53216498394`: passed.
- PostgreSQL integration workflow run `53216498344`: PostgreSQL 16 passed (29/29 steps); PostgreSQL 17 passed (29/29 steps).
- An earlier run exposed a malformed dollar-quote delimiter in the new RPC and then a test-fixture permission issue on the temporary context table. Both were corrected on the feature branch; the successful run above includes the corrected SQL and regression test.
- These are disposable PostgreSQL integration tests, not a migration applied to Supabase production and not a staging-clone verification.

### Remaining release gates
- Frontend build/type-check for the latest QuizPlayer source and a fresh Vercel preview remain unverified. Vercel's previous daily deployment allowance blocked the latest preview; do not use an older preview as proof of the new feedback UI.
- Authenticated browser testing with real learner/admin roles remains pending.
- Independent educator/course-owner review of all assessment questions and keyed answers remains pending.
- The account-deletion versus assessment-history retention decision remains unresolved.
- The versioning migration remains review-only; no production schema, grants, policies, functions, attempts or learner records were changed.
- Supabase Free remains the intended hosting tier. No paid Supabase branch or service was created.
- PR #31 remains draft, open and unmerged. No production deployment or merge was performed.

### Frontend build verification added
- Added `.github/workflows/academy-frontend-build.yml` to run dependency installation and the repository's `npm run build` (TypeScript project build plus Vite production build) on feature-branch pushes and PR changes to frontend/config files.
- Frontend workflow run `53216764060` completed successfully: dependency installation passed and the `Type-check and build` step passed.
- The build verifies compilation and bundling only. It does not replace a fresh Vercel preview, responsive browser QA or authenticated learner/admin testing.
- Vercel deployment history still has no deployment for the updated learner feedback UI source commit `d69372ea808225a1f0b1ff53dabdc96f097af39b` or later commits. The latest listed READY preview is for the earlier commit `5ea2cebecd9739dfe9b92295039ade556ad7cb94`; it must not be used to validate the new feedback UI.
- Latest code/build workflow commit at the time of this note: `d6ec11d70397b3ed82b9e85d649210a90100804b`. Documentation changes may advance the PR head without changing the tested frontend source.

## 2027-01-02 continuation — approved anonymised account-deletion policy

### Product decision
- The product owner approved anonymised retention of assessment history when a learner account is deleted.

### Implemented in the review-only migration draft
- Made `quiz_attempts.user_id` nullable and replaced its auth-user foreign key with `ON DELETE SET NULL`.
- Added a private per-transaction account-deletion context opened by a `BEFORE DELETE` trigger on `auth.users`; a deferred cleanup trigger removes the context only after FK actions complete.
- The immutable-attempt trigger permits only the context-authorised FK update that clears the matching `user_id`, sets `anonymized_at`, and verifies every other attempt field remains unchanged. All other attempt updates and all deletes remain blocked.
- Attempt scores, selected answers, timestamps, quiz/version links and immutable answer-bearing snapshots are retained. No email, name or auth metadata is added to assessment snapshots. A deleted account can no longer retrieve learner feedback.
- Added a disposable integration regression covering successful auth-user deletion, retained anonymous attempt and snapshot, unchanged score, anonymization timestamp, feedback denial and continued attempt immutability.
- Documented the approved policy and technical safeguards in `docs/architecture/assessment-versioning-and-history-protection-design.md`.

### Verification in progress
- Static SQL safety run `53217552200`: passed.
- PostgreSQL 16/17 integration run `53217552149`: both matrix jobs were in progress when this note was written; the final assessment-versioning smoke test had not yet completed. Do not treat this policy as integration-verified until both jobs finish successfully.
- An earlier static run failed because the new trigger functions had single-dollar delimiters; the delimiters were corrected and the succeeding static run passed.

### Safety boundary
- The policy is implemented only in `supabase/review/assessment-versioning-migration-draft.sql`; it is not in `supabase/migrations/` and has not been applied to the connected Supabase project.
- No existing learner account, quiz attempt, score or snapshot has been changed or anonymised.
- Staging-clone verification, privacy/retention review where applicable, verified backup/restore, fresh Vercel preview, authenticated browser QA and explicit production approval remain release gates.
- Supabase Free remains the target. PR #31 remains draft, open and unmerged.

### Final integration result — anonymised retention
- Static SQL safety run `53217552200`: passed.
- PostgreSQL integration run `53217552149`: PostgreSQL 16 passed (29/29 steps) and PostgreSQL 17 passed (29/29 steps).
- Both database jobs successfully applied the review-only migration to disposable databases and completed the assessment versioning/history smoke test, including the new account-deletion anonymisation regression.
- The migration remains unexecuted against the connected Supabase project. Passing disposable CI is not a substitute for a production-shaped staging clone or recovery rehearsal.

### Fresh Vercel preview — created and READY
- Created a preview deployment for PR branch `academy/course-excellence-phase-1`, commit `d483a9501563dce29d828eed7a9663e297056dcf`.
- Deployment ID: `dpl_FNq965z3xmh7VMYwsXas1eUXbCoS`; status: `READY`.
- Preview URL: https://imperial-enterprise-academy-oo2uhf5y7-martins-projects-63b021e5.vercel.app
- Vercel build logs confirm `npm run build`, TypeScript compilation and Vite bundling completed successfully (1,648 modules transformed).
- This is a preview deployment only. It has not been promoted or aliased to production.
- Browser-level visual/responsive testing and authenticated learner/admin flows have not yet been performed. The preview URL could not be inspected through the available webpage reader; do not claim visual QA complete.

## Live Supabase account-deletion dependency audit — 2027-01-02

### Environment confirmed (read-only inspection)
- Supabase organisation `Imperial Enterprise` is on the Free plan (`tier_free`). Academy project `imperial-enterprise-academy` is `ACTIVE_HEALTHY`, PostgreSQL 17.12. No project plan or schema settings were changed.
- The connected project's migration history contains the existing Academy migrations through `20261231204140`; the assessment-versioning/account-deletion review draft is not applied.
- Read-only row counts at inspection: `auth.users` 5; `profiles` 5; `course_enrollments` 4; `lesson_progress` 5; `payments` 11; `certificates` 0; `quiz_attempts` 2; `ai_challenge_progress` 11; `project_submissions` 0.

### Critical finding
- Live foreign-key inspection found 32 references to `auth.users` across auth and public schemas. Most application-owned user references currently use `ON DELETE CASCADE`.
- Public cascade targets include community posts/replies/reports, AI challenge certificate reviews, AI challenge daily work/enrolments/progress, certificates, course enrolments, learner portfolio/reader/weekly mission data, lesson progress, payments, profiles, project submissions, quiz attempts and user roles.
- `payments.user_id` currently cascades; `certificates.user_id` currently cascades; `course_enrollments.user_id`, `lesson_progress.user_id`, `ai_challenge_progress.user_id`, and several other learner-history references also cascade.
- `project_reviews.reviewer_id` currently uses the default NO ACTION behavior and can block auth-user deletion if a user has reviewer records.
- Therefore, applying only the assessment-history `ON DELETE SET NULL` draft would not preserve the full learner record set. An account deletion may delete payments, certificates, enrolments, progress and other records, or fail on a restrictive FK.
- The current live row counts show 11 payment rows, 4 enrolment rows, 5 lesson-progress rows and 11 AI challenge progress rows. Certificates currently count 0, but their future preservation still matters.

### Safety decision
- Do not apply the review-only migration to the connected Supabase project. No live records or schema were modified during this audit.
- The previously approved anonymised retention applies specifically to quiz assessment history. It does not authorise anonymising or deleting payment records, certificates, enrolments, lesson progress, AI challenge records, community content, or reviewer references.
- Before any account-deletion implementation can be considered safe, define retention/anonymisation behavior for every application-owned `auth.users` foreign key, including nullable constraints, certificate identity/verification, payment audit/legal retention, and restrictive reviewer references. Add disposable PostgreSQL regression coverage for the complete graph.
- Preserve the Free plan. Do not create a Supabase development branch or new project without checking and confirming any associated cost first.
- This audit supersedes any earlier implication that the account-deletion workflow is ready for staging or production. PR #31 remains draft and unmerged.


## 2027-01-02 continuation — detailed account-deletion schema and retention audit

### Read-only schema inspection
A second read-only pass inspected the full FK definitions, source-column nullability, application table columns, table-to-table dependencies, triggers and aggregate row counts. No personal row values were selected.

- Confirmed 32 direct foreign-key references to `auth.users`: 10 in the Supabase-managed `auth` schema and 22 in the application `public` schema.
- Of the 22 application references, 18 are currently `ON DELETE CASCADE` and NOT NULL, three are `ON DELETE SET NULL` and nullable (payment verifier and live-session creator), and one is default `NO ACTION` (`project_reviews.reviewer_id`). The count includes both `payments` references and both `ai_challenge_certificate_reviews` references.
- All 18 application CASCADE columns are currently NOT NULL. Changing the FK action to SET NULL therefore also requires deliberate nullability and application/RLS/UI review; changing only the FK action is not sufficient.
- The existing SET NULL references are nullable. The restrictive reviewer reference is NOT NULL and can block deletion if review rows exist.
- Additional child dependencies exist: community replies/reports depend on posts/replies; AI challenge work/progress depend on challenge days; certificates/enrolments/live sessions/submissions depend on courses; lesson progress depends on lessons; payments RESTRICT course deletion; project reviews depend on submissions; quiz attempts depend on quizzes. These dependencies are distinct from the direct auth-user FK graph and must be considered when retaining records.
- Existing triggers include certificate eligibility/issuance on lesson progress, quiz attempts, project submissions and project reviews, plus M-Pesa verification enforcement on payment changes. Any proposed anonymisation path must not accidentally invoke or bypass these business rules.

### Current aggregate row counts (no row values read)
| Application table | Rows |
|---|---:|
| profiles | 5 |
| user_roles | 5 |
| course_enrollments | 4 |
| lesson_progress | 5 |
| payments | 11 |
| certificates | 0 |
| quiz_attempts | 2 |
| ai_challenge_enrollments | 4 |
| ai_challenge_daily_work | 1 |
| ai_challenge_progress | 11 |
| learner_reader_data | 2 |
| learner_weekly_missions | 1 |
| learner_portfolio_items | 0 |
| project_submissions | 0 |
| project_reviews | 0 |
| academy_community_posts / replies / reports | 0 each |
| ai_challenge_certificate_reviews | 0 |
| live_sessions | 0 |

### Data classification and unresolved design questions
- `profiles` contains a full name and optional phone number. Deleting the profile row currently follows the auth-user cascade.
- `payments` contains payment references and M-Pesa fields including payer phone, receipt/reference identifiers, callback JSON, result details, learner/admin notes, amount, status and verification metadata. This is both financial evidence and potentially identifying/personal data. The FK alone does not define an appropriate retention/anonymisation policy; callback payload and free-text notes require field-level review.
- `certificates` currently has no rows, but stores a user FK, course FK, certificate code, issue timestamp and optional file path. A file path may point to a document containing identifying information, so preserving the row alone may not preserve a usable or privacy-safe certificate record.
- `learner_reader_data` includes JSONB reading progress, bookmarks and notes; free-text notes and community/project content may themselves contain personal information. Clearing an author FK does not remove identifying content embedded in the content.
- `project_reviews.reviewer_id` is NOT NULL with NO ACTION. Although there are currently no review rows, a future review could block deletion unless a deliberate reviewer-attribution retention rule is defined.
- Application data also has non-user foreign keys with CASCADE behavior. A future course/lesson/quiz deletion could remove history independently of account deletion; that is a separate retention/integrity policy and should not be silently altered as part of this account-deletion change.

### Recommended technical direction (proposal only; not approved or implemented)
1. Separate account deactivation/deletion of login identity from retention of academic and financial records. Prefer a controlled server-side account closure workflow rather than direct client-side deletion.
2. Preserve stable course/module/lesson/quiz IDs and immutable historical references. Retained academic rows should reference a non-identifying tombstone/retention subject or use nullable user references only where all application queries and authorization rules are designed for that state.
3. Treat each data family independently: academic history, certificates, payment evidence, learner-authored content, staff/reviewer attribution, preferences and authentication/session material. Define which fields are retained, pseudonymised, erased or detached, and for how long.
4. For payment records, explicitly classify M-Pesa callback payloads, payer phone, receipt identifiers and free-text notes before deciding whether to retain raw values, redact selected fields or keep a restricted audit subset. Do not assume a generic anonymisation update is compliant.
5. For certificates, define whether a verification record remains publicly verifiable, whether the holder's name remains visible, and how existing certificate files are handled. No certificate rows currently exist, but the design must cover future issuance.
6. For community/project/reader content, define whether content is retained, deleted or redacted separately from its author reference. Inspect storage buckets and external file references before any final deletion policy.
7. Resolve the reviewer FK with an explicit staff-attribution rule; do not simply cascade-delete reviews or silently set the reviewer to null.
8. Build disposable PostgreSQL regression tests for every direct FK and all dependent child relationships, including both successful closure and expected blocking cases. Test RLS, RPCs, certificate issuance, M-Pesa audit access and re-login/session invalidation.
9. Keep the implementation review-only until policy approval, production-shaped staging verification and recovery testing are complete.

### Release and safety status
- This second pass was read-only. No live schema, FK, function, trigger, policy, grant, row, account or migration was changed.
- The earlier approval for anonymised quiz history remains limited to quiz attempts/snapshots; it does not approve the broader categories described above.
- The account-deletion migration remains unsafe to apply as a standalone change. The product policy is still awaiting explicit scope approval.
- Supabase Free remains unchanged. PR #31 remains draft/open/unmerged; no merge, deployment or production migration is authorised by this audit.


## Approved broader account-closure policy — 2 January 2027

The product owner explicitly approved expanding the policy beyond quiz attempts: preserve academic history, enrolments, progress, assessment records, payment evidence and certificate verification history, while removing or anonymising direct personal identifiers wherever they are not required for legitimate financial or certificate verification.

### Design completed (proposal only)
- Added `docs/architecture/account-closure-and-learner-record-retention-policy.md`.
- Defined a controlled server-side, atomic account-closure workflow with a private transaction context, postcondition checks and rollback on failure.
- Proposed an opaque random retained-subject identifier that is not derived from the Auth UUID, email or phone; no reversible mapping should survive closure.
- Added a data-family retention matrix covering Auth credentials, profiles, roles, enrolments, lesson progress, quiz attempts/snapshots, AI challenge records, reader/mission data, portfolio/project work, community content, payments, certificates, staff/reviewer attribution and closure audit.
- Specified field-level payment treatment: preserve only minimum justified transaction evidence; classify and redact payer phone, copied identity, raw M-Pesa callback JSON, notes and device/IP metadata unless a documented purpose requires a field.
- Specified certificate verification preservation while requiring a decision on holder-name disclosure and inspection/redaction of PDF/object metadata.
- Separated learner closure from staff offboarding. Mixed-role/reviewer/payment-verifier accounts must not be anonymised automatically; outstanding attribution must be reassigned or retained under an explicit staff policy.
- Defined synthetic PostgreSQL 16/17 regression requirements for all 22 application Auth FKs, child dependencies, row preservation, PII scanning (including JSONB/files), payment reconciliation, certificate verification, RLS/RPC boundaries, rollback atomicity, concurrent requests and parent-record cascades.

### What is not yet implemented
- The full account-closure SQL migration has not been written. The current assessment-only anonymisation draft is not a complete implementation of the newly approved policy and must not be applied alone.
- The complete cross-table executable regression suite has not yet been implemented or run. Existing passing tests cover the quiz-attempt-only policy, not all learner/payment/certificate data families.
- Storage buckets, certificate objects, edge functions, application query call sites and every affected RLS policy still require a dedicated inventory.
- Payment and certificate field allow-lists and retention periods require qualified Kenyan legal/accounting review; no statutory retention period is asserted here.
- Staff offboarding and reviewer-attribution policy remains a separate prerequisite.
- No live Supabase schema, rows, accounts, policies, triggers, functions or grants were changed. Supabase Free remains unchanged. PR #31 remains draft/unmerged; no production deployment or migration is authorised.


### Follow-up account-closure inventory — payment lifecycle, storage and exact FK mapping
- Inspected all 22 application-owned direct Auth FK references with exact source columns, delete actions and nullability. Added the full table/column mapping and per-family handling proposal to the account-closure design.
- Identified schema-specific key redesign needs: learner_reader_data and learner_weekly_missions include user_id in their primary keys; ai_challenge_certificate_reviews.user_id is NOT NULL/UNIQUE; community report reporter_id is NOT NULL. A simple SET NULL conversion cannot work for these tables.
- Read the deployed mpesa-stk-push and mpesa-callback Edge Function source. STK Push creates a pending payment containing the payer phone; callback compares the phone with the stored value, writes the full callback JSON in multiple outcomes, and on verified payment activates course enrolment using payment.user_id.
- New closure safety gate: block account closure while an STK payment is pending or callback/manual review is unresolved. After settlement, retain only approved transaction evidence and redact phone/raw callback data unless a documented purpose requires otherwise. This avoids callback enrolment attempts against a detached user ID.
- Storage inventory: one private bucket, academy-private, with zero objects at the inspection. Certificate file_path and project output links may still reference external files; external URL/file stores remain to be inventoried.
- No live changes. Edge functions were inspected but not modified or redeployed. No account was deleted. Supabase Free remains unchanged.


## Account-closure implementation blueprint — 2 January 2027

- Added `docs/architecture/account-closure-implementation-blueprint.md` as a review-only engineering design. It maps the retained-subject architecture, affected learner table families, known key/uniqueness redesigns, M-Pesa and certificate gates, RLS/grant requirements and synthetic regression scenarios.
- Fresh read-only catalog queries confirmed the primary/unique constraints that need redesign, including `learner_reader_data(user_id)`, `learner_weekly_missions(user_id,week_start)`, course enrolment, lesson progress, AI challenge enrollment/daily work/progress/review uniqueness and certificate user/course uniqueness.
- Read-only RLS inspection confirmed all 19 inspected application tables have RLS enabled but not forced. Existing learner policies rely on direct Auth user IDs; these will not authorise retained records after closure and must be replaced with active-subject-aware policies. Service role, table owner, grants and SECURITY DEFINER paths need independent verification.
- Read-only trigger inspection confirmed certificate-eligibility triggers on lesson progress, quiz attempts, project submissions and project reviews, a certificate insert guard, and an M-Pesa payment verification trigger. The closure transaction must not cause unintended trigger side effects.
- The blueprint intentionally does not include executable DDL. Several direct Auth FK tables, dependent constraints, trigger functions, storage/external artifact references and frontend/edge-function consumers still require a complete inventory. Writing a purportedly deployable migration before that work would be unsafe.
- No production DDL, data, Auth identity, payment, certificate, role, policy, grant or function was changed. No Supabase branch/project was created. Supabase Free remains unchanged. PR #31 remains draft/unmerged; no deployment occurred.


### Complete direct Auth FK inventory — 2 January 2027
- Re-ran a catalog query returning all 32 direct references to `auth.users`, with exact schema/table/column, nullability and delete action.
- Confirmed the 10 Supabase-managed Auth references and all 22 application references. The application list includes `live_sessions.created_by` (SET NULL) and the separate learner/staff columns on `ai_challenge_certificate_reviews`; the blueprint now distinguishes these from learner-owned records.
- Application Auth FK summary remains: 18 CASCADE/NOT NULL, three SET NULL/nullable, one NO ACTION/NOT NULL. Staff attribution references are not to be converted into retained learner ownership.
- Updated `docs/architecture/account-closure-implementation-blueprint.md` with the complete 32-constraint inventory and the specific staff/Auth exceptions.
- This remains a read-only catalog audit. No production DDL/data, Auth identity, role, payment, certificate, policy, grant or function was changed.


### FK count correction — exact grouped catalog result
A grouped read-only catalog query resolved an earlier counting error. The 32 direct Auth references are: 10 Supabase-managed `auth` references (nine CASCADE: seven NOT NULL and two nullable; one SET NULL nullable) and 22 application `public` references (18 CASCADE/NOT NULL, three SET NULL/nullable, one NO ACTION/NOT NULL). The three application SET NULL references are `ai_challenge_certificate_reviews.reviewed_by`, `live_sessions.created_by` and `payments.verified_by`. The application CASCADE list contains 18 columns, including the identity/access rows `profiles.id` and `user_roles.user_id`, which are deleted rather than retained as academic history. This correction supersedes earlier 19/2/1 application totals. The query was read-only; no production data or schema was changed.


### Application dependency, trigger and payment-callback audit — read-only
- Enumerated 18 validated public-to-public foreign keys. The list confirms that community replies/reports, AI challenge work/progress, certificates, enrolments, lessons, quizzes, project reviews and submissions can be affected by parent-row deletion. payments.course_id is RESTRICT; the remaining 17 listed application dependencies are CASCADE.
- Inspected all non-internal public triggers and their function definitions. Certificate eligibility is checked on certificate insert; lesson progress, quiz attempts, project submissions and project reviews invoke a shared certificate-eligibility trigger; payment status/method/result/receipt changes invoke the M-Pesa STK verification guard.
- Inspected the deployed M-Pesa Edge Functions (read-only): mpesa-stk-push v19 (JWT required) and mpesa-callback v16 (JWT disabled for Safaricom webhook). The callback checks the Safaricom transaction, updates payment evidence, then upserts course enrolment using payment.user_id.
- Important closure gate: a payment marked verified may still have a failed enrolment upsert. Before clearing payment.user_id, the closure workflow must reconcile both settled payment evidence and the expected enrolment rows, including all bundle enrolments. Pending, callback mismatch/manual review, uncertain Safaricom confirmation and verified-but-not-enrolled states must block closure.
- Project submission content fields include problem statement, prompts, output description/link, fact-checking notes and reflection; these are potential PII-bearing free text or external-link surfaces. A read-only count found zero nonblank project_submissions.output_link rows at inspection.
- Corrected the application Auth FK totals to 18 CASCADE/NOT NULL, three SET NULL/nullable and one NO ACTION/NOT NULL. Earlier 19/2/1 totals were a counting error; the exact grouped catalog output is documented in the architecture blueprint.
- No live schema, data, functions, triggers, policies, grants, Edge Functions, accounts or storage objects were changed. Supabase Free remains unchanged; PR #31 remains draft and unmerged.


### Frontend retained-record consumer inventory — source review
- Reviewed learner, admin, community, AI challenge, portfolio, project submission/review, checkout, certificate verification, course-resource and application-shell components on the feature branch.
- Identified direct user_id dependencies and required future changes in StudentLearning, AIChallenge, CommunityHub, LearnerGrowthHub, FinalProjectSubmission, ProjectReviewManager, AdminChallengeManager, AdminWorkspace, App and EnrollmentManager.
- Identified shared private academy-private lesson resources in LearningManager; these are course assets and must not be deleted as part of learner account closure.
- CertificateVerification must remain privacy-minimal; admin and learner joins to profiles must tolerate removed profiles. Retained-subject IDs must be server-authoritative, not browser-supplied.
- This was source inspection only. No frontend application code or live storage objects were changed. Full runtime/RLS role-matrix testing and external file inventory remain release gates.


### Storage policy audit — live read-only check
- Confirmed the project currently has one private storage bucket, academy-private, with zero objects at the time of the latest count.
- Inspected four storage.objects policies: enrolled learners' SELECT access is tied to lesson resource path plus active/completed course enrolment; authenticated INSERT/UPDATE/DELETE require the admin role in user_roles.
- If course_enrollments ownership is migrated to retained subjects, the lesson-resource storage SELECT policy must be updated to use the server-authoritative active subject. Do not broaden access. Shared course assets must remain intact.
- No bucket, object or storage policy was changed. Zero objects is a point-in-time count only.


### Retained-table column classification — read-only schema snapshot
- Captured column metadata for 19 learner, finance, certificate and moderation tables without reading individual personal values.
- Flagged payments payer phone, callback JSON, result description and free-text notes for redaction/minimisation review; certificate file_path for file-level identity checks; reader JSON notes/bookmarks, portfolio fields, challenge reflections, project submission/review text and community moderation details for content-level redaction.
- Confirmed project_reviews.reviewer_id is staff attribution and must not be erased as part of learner closure. AI challenge certificate review has separate learner user_id and staff reviewed_by fields.
- Updated the architecture blueprint with table-by-table handling. Exact JSON shapes and external link destinations still require synthetic fixture validation and finance/legal review. No personal row values were queried; no production data or schema changed.

### RLS and privileged-function audit — follow-up read-only review
- Rechecked RLS metadata and policy inventories for the account-closure table families. All 21 inspected application tables (including the answer-key table) have RLS enabled, but none has FORCE ROW LEVEL SECURITY. This is expected to require separate testing for table-owner, SECURITY DEFINER and service-role execution paths; RLS being enabled alone is not proof that every privileged path is constrained.
- Existing learner-facing policies on enrolments, lesson progress, reader data, weekly missions, AI challenge records, portfolio items, payments, certificates and quiz attempts continue to compare ownership directly with `auth.uid()`. They will not provide learner access to retained-subject rows after Auth identity removal. Policies must be redesigned around a server-authoritative active subject, with closed subjects unable to access retained history.
- Community post/reply policies also use direct user ownership for author access, while approved content can be read by authenticated users. Reports are reporter/admin scoped. These need an explicit neutral-attribution and moderation policy after closure; changing only the FK is insufficient.
- The public `verify_course_certificate(text)` function is SECURITY DEFINER and executable by anon/authenticated. It currently joins `certificates.user_id` to `profiles.id` and returns `learner_name`. Deleting the profile would make the certificate fail to verify; retaining the profile name would conflict with the approved minimisation goal. Before release, redesign verification to rely on retained certificate metadata and return a deliberate privacy-minimal result (for example, valid/code/course/issue date, with holder-name disclosure separately decided). Add tests for existing and future certificates, unknown codes, and anonymous callers.
- SECURITY DEFINER routines currently include certificate eligibility/issuance, quiz submission, preview checks and user-profile creation. Several use `search_path=public`; object references are schema-qualified in the inspected definitions, but the full routine inventory still needs EXECUTE-grant review and adversarial tests. The account-closure implementation must not expose retained records through a SECURITY DEFINER bypass.
- The current certificate issuance routines and trigger paths assume live `user_id` ownership and active enrolment. They must be updated as one coordinated design with retained-subject mapping, uniqueness rules and RLS; otherwise historical learner closure could break eligibility checks or cause unintended issuance attempts.
- Edge Function inventory remains two ACTIVE functions: `mpesa-stk-push` v19 (JWT required) and `mpesa-callback` v16 (JWT disabled for the provider webhook). No additional active functions were returned by the project listing.
- This audit was read-only. No RLS policy, function, grant, trigger, Edge Function, row or schema was changed. Supabase Free remains unchanged; PR #31 remains draft/open/unmerged.

### Retained-subject regression plan — test design milestone
- Added `docs/qa/account-closure-retained-subject-regression-plan-2027-01-02.md` as a synthetic-only PostgreSQL 16/17 test contract.
- Defined the active learner A/B, closed learner, admin, finance reviewer, moderator, staff/reviewer, anonymous, service-role and table-owner/SECURITY DEFINER matrix.
- Specified success and rollback/blocking cases for account closure, including pending/unresolved M-Pesa, verified-but-not-enrolled payments, certificate investigations, mixed staff roles, missing retained-subject mappings and concurrent/replayed closure.
- Specified certificate verification must be profile-independent and privacy-minimal before closure can be tested as safe.
- Added field-level synthetic PII marker scans for JSON, free text, payment callback data and external certificate/project artifacts.
- This is a test design only. No executable account-closure fixture, migration or test has yet been created or run. The next engineering step is to build the isolated fixture from the verified schema contracts, then implement the test scripts in small independently testable stages.
- No live production changes. Supabase Free remains the target; PR #31 remains draft/unmerged.

### First disposable account-closure test slice — certificate verification
- Added a dedicated synthetic certificate fixture at `scripts/qa/fixtures/account_closure_certificate_schema.sql`.
- Added `scripts/qa/tests/account_closure_certificate_verification.sql`, which verifies a synthetic certificate, rejects unknown/invalid codes, tests anonymous RPC-only access, deletes the synthetic Auth identity/profile and confirms the certificate remains verifiable without returning holder identity or internal file path.
- Added `.github/workflows/account-closure-certificate-test.yml` to execute this isolated test on PostgreSQL 16 and 17.
- This is a contract test harness, not a production migration or a change to the live certificate RPC. The fixture intentionally models the desired profile-independent public response. It does not yet prove the production function can be safely migrated.
- CI results for the new workflow must be checked before marking this slice passed. Further role, payment, retained-row and redaction suites remain to be built.
- No live database changes. Supabase Free remains the target; PR #31 remains draft/unmerged.

### Synthetic retained-subject access slice added
- Extended the isolated certificate fixture with opaque retained-subject rows and learner progress records.
- Added policy coverage for active learner A/B isolation and retained progress after synthetic Auth identity deletion. The closed subject's rows remain in the database but are not visible to another learner.
- These are contract-level synthetic tests only. They do not yet implement the complete closure RPC, payment gate, redaction engine, all-table mapping, storage changes or production RLS migration.
- New certificate workflow and assessment regression workflows were still running/queued at the latest status check. No pass is claimed until both PostgreSQL matrix jobs complete.



### Account-closure synthetic regression expansion — 2027-01-02
- The first certificate/retained-progress CI attempt exposed a fixture RLS permission defect: learner SELECT on progress evaluated a retained-subject policy subquery without the required restricted subject-table grant. This is a test-harness defect, not evidence of a production database defect.
- Corrected the synthetic fixture with `auth.uid()` schema/function permissions and a self-only active retained-subject SELECT policy. The corrected PostgreSQL 16/17 CI rerun is pending; the earlier failed run remains recorded and must not be described as a pass.
- Added a synthetic M-Pesa closure reconciliation contract test covering pending payment, verified payment without matching enrolment, disputed payment, fully reconciled payment, and mismatched course/enrolment. It models the intended closure gate only; it does not implement or change the live M-Pesa callback or production closure RPC.
- Added a PostgreSQL 16/17 workflow for that payment contract. Its run status is not yet confirmed.
- No Supabase production writes, migrations, Auth deletion, payment changes, deployment, or PR merge were performed.


### Verified account-closure synthetic regression results — 2027-01-02
- Corrected certificate privacy/retained-progress workflow run `53221391074` passed on PostgreSQL 16 and 17. The earlier failed attempt remains historical; the corrected run is the passing evidence.
- M-Pesa reconciliation workflow run `53221093446` passed on PostgreSQL 16 and 17 for the initial closure-gate cases.
- Expanded the M-Pesa synthetic contract to also verify post-settlement identity detachment, redaction of payer phone/raw callback JSON, and retention of receipt/amount/status plus the reconciled enrolment. This expanded contract has been committed and its new CI run is pending.
- These passing tests are isolated synthetic contracts. They do not prove the live schema or deployed Edge Functions have been migrated, and they do not authorise production writes.
- No production Supabase changes, Auth deletion, deployment or PR merge. Supabase Free remains the target; PR #31 remains draft/unmerged.


### Latest verified CI — expanded retained learning records (2 January 2027)

- Expanded M-Pesa reconciliation contract run `53221560720`: passed on PostgreSQL 16 and 17. It verifies pending/disputed/mismatched/verified-but-not-enrolled gates, then synthetic identity detachment, payer-phone and raw callback redaction, and retention of receipt/amount/status plus the reconciled enrolment.
- Assessment SQL integration run `53221560645`: passed on PostgreSQL 16 and 17, including the review-only grants/RLS matrix, quiz submission and attempt-limit concurrency, certificate eligibility/issuance concurrency, production-shaped certificate checks and assessment-versioning/history safeguards.
- Added a separate synthetic learning-record fixture/test and PostgreSQL 16/17 workflow:
  - `scripts/qa/fixtures/account_closure_learning_records_schema.sql`
  - `scripts/qa/tests/account_closure_learning_records.sql`
  - `.github/workflows/account-closure-learning-records-test.yml`
- Corrected the workflow's PostgreSQL matrix image expression before relying on its CI result. The corrected run `53221801402` passed on PostgreSQL 16 and 17.
- The new learning-record slice verifies learner A/B isolation; preservation of quiz score, selected answers, submission timestamp and answer-bearing attempt snapshot; preservation of AI challenge enrolment, completion metadata and progress; redaction of synthetic AI reflection text; Auth identity detachment; and denial of closed-subject history to the other active learner.
- This remains a narrow synthetic contract fixture. It does not reproduce all production columns, triggers, RLS policies or frontend paths and is not proof of a production-ready closure implementation.

### Current remaining work and release decision

- Continue synthetic coverage for reader data and weekly missions; portfolio/project submissions and reviews; community posts/replies/reports; staff/reviewer/verifier attribution; closure blocking/rollback/concurrency; storage and external artifacts; and full privileged-role/RLS behavior.
- Reconcile the complete fixture contract against the exact live schema and all 22 application Auth FK references before drafting executable production DDL.
- Finance/privacy/legal review of financial and certificate retention fields/periods remains outstanding; no Kenyan statutory retention period is asserted.
- Independent educator sign-off, authenticated learner/admin browser QA and production recovery/release gates remain outstanding.
- **NOT READY FOR PRODUCTION.** No production Supabase migration, row update, Auth deletion, grant/RLS/function/trigger change, deployment, alias promotion or merge has occurred. Supabase Free remains the target.
- PR #31 remains open, draft and unmerged. The current head is always shown on the linked pull request; this status document is updated on `academy/course-excellence-phase-1`.


### Live-schema reconciliation and atomicity CI update — 2 January 2027

- Atomicity/concurrency workflow run [53222421928](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53222421928) completed successfully on PostgreSQL 16 and 17. Both jobs passed blocker, injected-failure rollback, successful closure/redaction, replay rejection and concurrent-request tests.
- A fresh read-only catalog reconciliation found 27/27 public tables with RLS enabled, 0/27 with FORCE RLS, and 71 public policies. It confirmed 22 application FK columns referencing `auth.users`: 18 NOT NULL CASCADE, three nullable SET NULL and one NOT NULL NO ACTION. The 10 additional direct Auth references are Supabase-managed.
- Exact application FK inventory, uniqueness constraints, trigger interactions, SECURITY DEFINER grants, and private Storage policy contract are recorded in `docs/qa/account-closure-live-schema-reconciliation-2027-01-02.md`.
- Important blockers confirmed: learner enrolments, lesson progress, quiz attempts, certificates, payments and several content records currently CASCADE on Auth deletion; `project_reviews.reviewer_id` is a NOT NULL NO ACTION staff reference; mixed-role/access rows need separate offboarding; course-content cascades can independently destroy retained history.
- The live Storage download policy is enrolment/lesson-path based and must be migrated narrowly if ownership changes. The private bucket must not be made public.
- This reconciliation supersedes earlier partial table-count statements in prior notes; the fresh catalog query covers all 27 public tables. No learner personal values were queried.
- Synthetic CI success does not establish production readiness. No production SQL, data changes, Auth deletion, grants/RLS/functions/triggers, Storage changes, Edge Function changes, deployment or merge occurred. Supabase Free remains the target; PR #31 remains draft/open/unmerged.
- **Release decision: NOT READY FOR PRODUCTION.** Outstanding work includes exact frontend read/write mapping, policy-by-policy role tests, full function-body/search_path review, storage/artifact reconciliation, callback settlement tests against the actual Edge Function contract, independent educator review and qualified Kenyan privacy/financial retention review.


### Privilege and SECURITY DEFINER review — 2 January 2027

- A focused effective-privilege check found broad table-level CRUD grants for `anon` on sensitive tables (including payments, profiles, roles, certificates, enrolments, progress, reviews and community reports) and for `authenticated` on quiz answer keys. Current RLS policies are expected to deny unauthorised rows, so this is not a finding that anonymous access to those rows currently succeeds; it is a least-privilege hardening gap because access safety depends on every policy remaining correct.
- Function-body inspection confirms certificate issuance trigger functions still use direct `user_id` ownership. The public certificate verification SECURITY DEFINER function returns `learner_name` by joining profiles and is incompatible with profile removal unless redesigned.
- The legacy automatic certificate issuer still assumes nine modules/quiz-bearing modules. This is a separate pre-existing course-eligibility issue and must not be changed implicitly by account-closure work.
- Full findings are in `docs/qa/account-closure-live-schema-reconciliation-2027-01-02.md`. Production grants, policies and functions remain unchanged.


### Staff blockers and role/Storage matrix — latest verified 2 January 2027

- Expanded the atomicity fixture with a production-shaped NOT NULL `NO ACTION` reviewer reference and a separate privileged-role record. The synthetic closure preflight now blocks staff reviewer attribution and admin/staff/moderator/finance roles before any identity or retained-subject mutation.
- Corrected atomicity workflow run [53222994815](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53222994815) passed PostgreSQL 16 and 17, including staff reviewer and mixed-role blockers plus payment blocker, rollback, successful closure, replay and concurrency.
- Added a separate role and private-Storage matrix. Corrected run [53223133092](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53223133092) passed PostgreSQL 16 and 17: anon, learner A/B, closed subject, admin, finance reviewer, moderator, service role, table owner and private Storage isolation.
- The first role-matrix attempt [53223119070](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53223119070) failed because the fixture did not create the isolated `storage` schema. The fixture was corrected and the subsequent run passed both PostgreSQL versions; the initial failure is retained as historical CI evidence.
- Added a full grouped policy migration matrix to `docs/qa/account-closure-live-schema-reconciliation-2027-01-02.md`, covering the 71 current public policies and their retained-subject redesign implications. Added a frontend call-path map for learner, admin, community, challenge, project, payment, quiz and Storage consumers.
- These remain synthetic tests and static source review. No production grants, RLS policies, Storage objects, Auth identities, data, Edge Functions, deployment or merge were changed.
- **Release decision remains NOT READY FOR PRODUCTION.** Next gates: full source/call-site review beyond the initial 14 frontend files, live Edge Function/payment callback reconciliation, exact certificate privacy contract, all-command role tests against a production-shaped disposable schema, independent course-owner sign-off and qualified Kenyan privacy/financial review.


### Live M-Pesa callback and seven-course bundle tests — 2 January 2027

- Read-only source review of the deployed Supabase Edge Functions confirms `mpesa-stk-push` v19 (JWT required) and `mpesa-callback` v16 (JWT disabled for Safaricom webhook). No Edge Function code or secrets were changed.
- The callback checks receipt, amount and normalized payer phone, then queries Safaricom before marking the payment verified. It subsequently updates payment status and upserts enrolments in separate operations. A verified payment can therefore temporarily lack its expected enrolment rows; closure must test actual reconciliation, not trust status alone.
- The all-course bundle is identified by `learner_note='ACADEMY_ALL_COURSES_BUNDLE_V1'` and expects seven enrolments. The marker is transaction classification, not ordinary free text; it must survive until callback/enrolment reconciliation. A read-only catalogue check confirmed all seven hard-coded course IDs are currently published.
- The expanded synthetic M-Pesa workflow [53223612197](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53223612197) passed PostgreSQL 16 and 17. It verifies pending/disputed/mismatched/verified-but-not-enrolled blockers; all-seven bundle completion; missing bundle enrolment blocking; idempotent duplicate callback upsert; Auth identity detachment; payer phone/raw callback redaction; and preservation of receipt, amount, verified status, bundle marker and seven enrolment records.
- Two earlier expanded M-Pesa CI attempts failed because the SQL function's dollar-quote delimiter was malformed in the test file. The delimiter was corrected explicitly and the latest complete PG16/17 run passed. Earlier failures remain historical and are not counted as passing evidence.
- No production payment, callback, Edge Function, Auth, database, Storage or learner data was modified. The payment/callback integration is still not production-ready for account closure because the live flow has no explicit reconciliation flag and the closure gate has not been implemented or tested against the deployed function.


### Latest branch validation — 2 January 2027

- The latest frontend build for documentation/source-audit updates, run [53223714243](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53223714243), passed.
- The latest assessment-bank static validation on the same branch update, run [53223714228](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53223714228), passed.
- The last changed SQL contract suites have separately passed on both PostgreSQL 16 and 17: atomicity/staff blockers run `53222994815`, role/Storage matrix run `53223133092`, M-Pesa single/bundle reconciliation run `53223612197`. Assessment SQL integration and static checks on the M-Pesa test commit also passed (`53223612217`, `53223612233`).
- All current work remains documentation, synthetic test fixtures and read-only audits. No live production migration, RLS/grant/function/trigger update, Edge Function redeployment, Auth deletion, learner-data write, Storage change, deployment or merge has occurred.


### SECURITY DEFINER and certificate trigger audit — 2 January 2027

- Read-only catalog inspection identified nine public SECURITY DEFINER functions and checked their effective EXECUTE privileges for anon, authenticated and service_role.
- Confirmed public certificate verification currently exposes `learner_name`; automatic certificate issuance assumes exactly nine modules; manual eligibility counts all modules/quizzes; and a separate BEFORE INSERT validator independently checks eligibility. These three paths can disagree.
- Confirmed lesson-progress UPDATE fires an automatic certificate-issuance trigger. Account-closure redaction must avoid accidental issuance.
- Added the function ACL inventory, trigger list, side-effect risks and release gates to the live-schema reconciliation document; added ten disposable regression cases to the account-closure test plan.
- No production function, trigger, ACL, RLS policy or data was changed.


### Direct-write restriction regression added — 2 January 2027

- Expanded the synthetic role/Storage matrix to assert no direct INSERT/UPDATE/DELETE privileges for anon, authenticated, admin, finance reviewer, moderator or service_role on retained-history and private Storage fixture tables. A narrowly scoped server-side closure path remains a separate design gate.
- This is fixture-only privilege testing. It does not revoke or change live Supabase grants. CI run 53224521452 is pending.


### Privileged-function, certificate and role-matrix verification — 2 January 2027

- The live published-course count confirms six courses have seven modules, one has nine, and AI Skills has ten. This proves the deployed automatic certificate issuer's fixed nine-module condition is incompatible with six current programmes and misaligned with the ten-module AI Skills course.
- Added a review-only unified certificate eligibility/issuance draft. It routes automatic issuance, manual issuance, learner/admin eligibility reads and the certificate insert guard through one predicate; checks completed_at, every published quiz and the latest capstone review with safety score >=12; uses an advisory transaction lock plus the existing unique learner/course constraint; and pins SECURITY DEFINER search_path to an empty path with schema-qualified references.
- Production-shaped migration tests, structure-independent 7/9/10-module tests, role/ACL tests, certificate concurrency tests, and assessment history safeguards passed PostgreSQL 16 and 17 in [run 53224521471](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224521471). The earlier run [53224442361](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224442361) also passed both versions before the final direct-write matrix additions.
- Certificate privacy and closure-trigger suppression tests passed PostgreSQL 16 and 17 in [run 53224346835](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224346835). The synthetic test proves that a transaction-local closure guard prevents a progress-redaction UPDATE from invoking the fixture's automatic certificate issuer, while verification remains privacy-minimal after profile/Auth deletion.
- The expanded role and private-Storage matrix, including explicit denial of direct INSERT/UPDATE/DELETE privileges on synthetic retained records for anon, authenticated, admin, finance, moderator and service_role, passed PostgreSQL 16 and 17 in [run 53224521452](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224521452).
- These results apply to disposable schemas only. They do not establish production RLS/grant correctness, nor do they authorize applying the certificate SQL draft. The live functions, triggers, grants, Auth identities and learner/certificate data remain unchanged.

### Current release gate

PR #31 remains open, draft and unmerged. Latest checked branch head before this status update: `dec06a343c5e75dd08285b93512461ed323798a6`. The next work is a complete frontend call-path audit, retained-subject migration design across all 22 application Auth references, closure-specific RLS/Storage and trigger integration, and independent review of the proposed certificate and retention policy. Production release remains blocked.


### Full frontend source audit completed — 2 January 2027

- Inspected all 26 current TypeScript/TSX/JS source files for Supabase table access, RPC calls, Auth identity use and Storage operations. Added a component-by-component dependency map and closure requirements to the live-schema reconciliation document.
- Confirmed the main identity dependencies in StudentLearning, AIChallenge, AdminChallengeManager, AdminWorkspace, QuizPlayer, CommunityHub, FinalProjectSubmission, ProjectReviewManager, LearnerGrowthHub, LearningManager, EnrollmentManager, StkCheckout and CertificateVerification.
- Recorded two cross-cutting risks: lesson-progress redaction can invoke the live certificate trigger; and curriculum deletion/cascades must not destroy retained assessment or progress history.
- The review is static source inspection, not browser E2E. Runtime policy tests and the complete migration design remain release gates.

## 2027-01-02 continuation — frontend and privileged-function inventory

- Inspected all 26 TypeScript/TSX/JavaScript/JSX source files in the branch tree for direct Supabase table/RPC/Auth/Storage calls and explicit learner/staff identity references.
- Added `docs/qa/account-closure-frontend-and-privileged-function-inventory-2027-01-02.md` with a file-by-file dependency matrix, limitations, SECURITY DEFINER function grants, six public trigger dependencies, certificate rule mismatch and migration release gates.
- Confirmed source dependencies in StudentLearning, AIChallenge, AdminChallengeManager, AdminWorkspace, AssessmentManager, QuizPlayer, CertificateVerification, EnrollmentManager, FinalProjectSubmission, ProjectReviewManager, CommunityHub, LearnerGrowthHub, LearningManager and StkCheckout. The remaining inspected files had no direct matching data-access calls in the scan; indirect/prop-driven dependencies remain to be checked.
- Re-read live SECURITY DEFINER grants. Public verification and preview helpers are anon-callable; eligibility, manual issuance and quiz submission are authenticated-callable and must retain tested internal authorization. Trigger helpers are not browser-callable under their current grants.
- Identified a certificate eligibility inconsistency: automatic issuance assumes exactly nine modules at positions 1–9, while the eligibility RPC counts all lessons and published quizzes; the certificate insert trigger enforces its own rules. A canonical course/version-specific eligibility contract is now an explicit release gate.
- Latest documentation commit: `725c7c3757f749546e16b05cb46185c23a93fba9`.
- GitHub reported no workflow runs associated with this documentation-only commit at the time of inspection. This is not a new application build or migration test.
- PR #31 remains open, draft and unmerged. No production database, Auth, Storage, payment, Edge Function, or deployment changes were performed. Supabase Free remains the target.


### Certificate contract and current catalogue reconciliation — 2 January 2027

- Re-ran a read-only aggregate against the live published catalogue. It contains **7 published courses, 54 modules, 168 lessons and 54 published quizzes**. The correct module distribution is **five 7-module courses, one 9-module course (ChatGPT Mastery), and one 10-module course (AI Skills)**; each live module currently has one published quiz. This corrects an earlier status-note sentence that incorrectly said six courses had seven modules.
- Re-read the live certificate function and trigger definitions. The automatic issuer's exact-nine-module condition excludes the five 7-module courses and the 10-module AI Skills course. The learner/admin eligibility RPC counts lesson-progress rows without requiring `completed_at`, omits the capstone safety threshold, and the certificate INSERT guard independently applies a safety threshold but accepts any older passed submission rather than requiring the latest submission to pass.
- The review-only unification draft routes the read RPC, manual issuer, automatic issuer and INSERT guard through one shared predicate. It requires `completed_at IS NOT NULL`, a passing attempt for every published quiz, and a passed latest capstone review with safety score >=12; it removes the fixed module-position assumption and serializes issuance with a transaction advisory lock plus the existing unique learner/course constraint.
- Verified workflow run [53224521471](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224521471): PostgreSQL 16 and 17 both passed all 26 integration steps, including the production-shaped certificate migration draft, automatic issuance for 7/9/10-module courses, manual idempotency, learner eligibility RPC, insert guard, concurrent issuance and assessment-history safeguards.
- Verified workflow run [53224521452](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224521452): PostgreSQL 16 and 17 both passed the expanded synthetic role/Storage matrix, including direct-write denial checks.
- Verified workflow run [53224346835](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224346835): PostgreSQL 16 and 17 both passed certificate privacy and retained-verification continuity tests.
- These are disposable PostgreSQL tests. They do **not** prove the review-only migration has been applied to production or resolve the remaining product-policy decisions (including zero-quiz courses, latest-capstone semantics and certificate revocation). The connected Supabase functions, triggers, grants and records remain unchanged.
- GitHub compare currently shows the feature branch and `main` have diverged from their common base: `main` is 6 commits ahead and the feature branch is 552 commits ahead. This explains why PR #31 needs a dedicated mergeability/conflict review. Do not merge or deploy while that remains unresolved.
- PR #31 remains open, draft and unmerged. Supabase Free remains the target. No production migration, learner-data write, Auth deletion, grant/RLS/function/trigger change, Edge Function change or deployment was performed.


### Latest PR and CI recheck — 2 January 2027

- Re-fetched PR #31 metadata. It remains **open, draft and unmerged**, but GitHub now reports `mergeable=true`. This supersedes the earlier temporary `mergeable=false/unknown` observations. The branch comparison still reports 6 commits behind `main` and 554 commits ahead; GitHub's current mergeability result indicates no present merge conflict is reported, but does not itself approve merging or releasing.
- The current PR head is `dec01f8b205a4dfa2396fabea3afb297e1cb9151`.
- Latest exact-head Academy frontend build workflow `53225737163` passed. Latest exact-head assessment-bank static workflow `53225737175` passed.
- The combined commit status still contains a failing Vercel check whose target indicates a deployment build-rate limit/upgrade requirement. This is a deployment-provider status failure, not a TypeScript/Vite build failure; no fresh Vercel preview was produced by this check.
- The production-shaped certificate/assessment integration workflow `53224521471` passed on PostgreSQL 16 and 17, including the review-only migration and concurrency tests. The role/Storage matrix `53224521452` and certificate privacy/continuity workflow `53224346835` also passed on both versions.
- Release decision remains **hold**: PR is still draft, Vercel preview for the latest source is not confirmed, authenticated learner/admin end-to-end QA is incomplete, independent SQL review and explicit production approval are outstanding. No merge, deployment, promotion or production database change was made.


### Certificate edge-case and PR recheck — 2 January 2027

- Live schema check confirms one review row per project submission (`project_reviews.submission_id` is the primary key) and non-null `submitted_at`/`created_at` timestamps. The proposed latest-capstone ordering is deterministic against the current schema.
- All seven currently published courses have at least one published quiz (one per module). The draft's zero-published-quiz behaviour does not affect the current catalogue, but a future-course policy decision remains: recommended default is to require at least one published assessment or an explicitly approved alternative assessment.
- PR #31 was rechecked after the latest branch updates: open, draft, unmerged; GitHub reported mergeable=true. Latest source commit before this documentation update had successful frontend build and assessment static workflows. Vercel status still fails because of the deployment build-rate limit; no latest-source preview is confirmed.
- Latest certificate review note records the schema edge-case findings. This remains documentation/review only. No live database or production changes were performed.
