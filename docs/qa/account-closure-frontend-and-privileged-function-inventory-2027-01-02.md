# Academy account-closure frontend and privileged-function inventory — 2027-01-02

Status: branch-only engineering inventory. Read-only production metadata/source inspection. No SQL, Auth, Storage, payment, learner, or production application writes were performed.

## Scope and method

Inspected all 26 TypeScript/TSX/JavaScript/JSX source files in the branch tree under `src/` plus Vite configuration. The inventory below records explicit Supabase table, RPC, Auth, Storage, and user-identity references found in source. Components with no direct data-access matches may receive data through props or shared parent components; they are not evidence that the overall user flow has no dependencies.

## Frontend dependency inventory

| File | Direct data dependencies / observed operations | Account-closure implications |
|---|---|---|
| `src/App.tsx` | Auth session/sign-up/sign-in/sign-out/password reset; profiles; user_roles; courses; course_modules; course_lessons; course_quizzes; quiz_questions; quiz_answer_keys. Direct course create/update/publish operations. | Admin course and quiz publication paths must be tested against new assessment-version RPCs. Profile and role lookups must remain valid after subject detachment. |
| `src/components/StudentLearning.tsx` | Auth getUser; learner_reader_data; course_enrollments; courses; lesson_progress; live_sessions; certificates; payments; profiles; course_modules; course_lessons; RPC get_certificate_eligibility; private Storage signed URLs; reader and progress upserts. | Core learner experience depends on subject-aware ownership for enrolments, progress, reader state, certificates, and payments. Signed resource access must continue for active learners and be denied to closed subjects. |
| `src/components/AIChallenge.tsx` | Auth getUser; ai_challenge_days; ai_challenge_enrollments; ai_challenge_progress; ai_challenge_daily_work; direct user_id upserts and completion updates. | Challenge history must survive identity detachment; learner reads/writes must resolve active retained subject server-side. |
| `src/components/AdminChallengeManager.tsx` | ai_challenge_days; ai_challenge_enrollments; ai_challenge_progress; ai_challenge_certificate_reviews; profiles; Auth getUser; direct reviewed_by/reviewed identity and user_id lookups. | Staff review attribution must be distinct from learner identity; review notes may require redaction while scores/status remain. |
| `src/components/AdminWorkspace.tsx` | payments; live_sessions; certificates; RPC get_certificate_eligibility and issue_course_certificate; Auth getUser; direct verified_by and created_by; course_enrollments upsert after payment verification. | Critical M-Pesa reconciliation path; retain payment evidence and verified staff attribution. Ensure bundle enrolment reconciliation precedes identity detachment. |
| `src/components/AssessmentManager.tsx` | course_modules; course_quizzes; question/key RPCs and version publication workflow. | Must be deployed together with the proposed review-only assessment migration; not compatible with current production schema until migration is approved and tested. |
| `src/components/QuizPlayer.tsx` | course modules/quizzes/questions; quiz submission and protected feedback RPCs (verify exact RPC names in current source before migration finalisation). | Attempt ownership, snapshots and feedback access must be subject-aware; closed learners must not regain access to answer-bearing snapshots. |
| `src/components/CertificateVerification.tsx` | RPC verify_course_certificate. | Public verification contract must not return learner name, email, Auth ID, retained-subject ID, or private file path. |
| `src/components/EnrollmentManager.tsx` | course_enrollments upsert with conflict target course_id,user_id. | Unique key and conflict target must change in coordination with retained-subject migration and UI/RPC changes. |
| `src/components/FinalProjectSubmission.tsx` | project_submissions and project_reviews; user_id-scoped reads and submission writes. | Preserve project outcome and assessment score; redact free-text submission and external personal links under approved policy. |
| `src/components/ProjectReviewManager.tsx` | project_submissions; profiles; courses; project_reviews; Auth getUser; reviewer_id write. | Staff reviewer identity must remain separately attributable and block ordinary learner account closure if the identity is referenced by a non-null staff FK. |
| `src/components/CommunityHub.tsx` | academy_community_posts, academy_community_replies, academy_community_reports; user_id writes and moderation status updates. | Preserve moderation state and non-identifying community structure; redact author-linked personal text and reports per retention policy. |
| `src/components/LearnerGrowthHub.tsx` | learner_portfolio_items; learner_weekly_missions; user_id-scoped insert/upsert/delete. | Migrate ownership keys; preserve non-identifying completion metadata while sanitising portfolio free text. |
| `src/components/LearningManager.tsx` | course_modules; course_lessons; academy-private Storage uploads; module/lesson reorder, update and delete. | Protect course curriculum and Storage references; module/lesson deletion must not cascade into retained assessment history. |
| `src/components/StkCheckout.tsx` | payments insert/read path. | Reconcile pending payment lifecycle and callback status before closure. |
| `src/components/CourseResourceHub.tsx` | No direct data-access matches in source scan. | Confirm whether data is passed by parent/props before treating as independent. |
| `src/components/LearnerResourceLibrary.tsx` | No direct data-access matches in source scan. | Confirm whether data is passed by parent/props before treating as independent. |
| `src/components/LearningPathFinder.tsx` | No direct data-access matches in source scan. | Confirm whether data is passed by parent/props before treating as independent. |
| `src/components/LessonPractice.tsx` | No direct data-access matches in source scan. | Confirm whether data is passed by parent/props before treating as independent. |
| `src/components/MarketingPages.tsx` | No direct data-access matches in source scan. | Public content only in inspected file; recheck route composition. |
| `src/components/PublicFooter.tsx` | No direct data-access matches in source scan. | Public navigation/content only in inspected file. |
| `src/data/publicCurriculum.ts` | No direct Supabase data-access matches. | Static curriculum data. |
| `src/lib/supabase.ts` | Supabase client setup; no direct query/auth/storage call matches. | Shared client configuration, not a direct record ownership path. |
| `src/main.tsx` | No direct data-access matches. | Application bootstrap. |
| `vite.config.ts` | No direct data-access matches. | Build configuration. |

### Inventory limitations

- This is a source-level scan of direct calls and explicit identifiers, not a complete runtime trace or authenticated end-to-end test.
- It does not establish every indirect call through imported helpers, hooks, generated types, or prop-driven components.
- No real learner/admin credentials were used. Real RLS enforcement, Auth lifecycle, M-Pesa checkout, course unlocking, and certificate issuance remain unverified.
- Before migration sign-off, perform a second pass on component imports/callers and route composition, then execute role-based tests with synthetic Auth identities.

## Live SECURITY DEFINER function inventory

Read-only catalog inspection of public SECURITY DEFINER functions returned the following relevant function signatures and current execution grants:

| Function | anon | authenticated | service_role | Review finding |
|---|---:|---:|---:|---|
| check_course_certificate_eligibility_trigger() | No | No | Yes | Trigger helper; resolves learner from user_id on trigger row and invokes automatic issuer. |
| enforce_course_certificate_eligibility() | No | No | Yes | Trigger helper; checks enrolment, lessons, quizzes, project review using user_id. |
| get_certificate_eligibility(uuid,uuid) | No | Yes | Yes | Checks caller is target learner or admin; returns user_id in JSON response. Must be updated for retained-subject identity. |
| handle_new_academy_user() | No | No | Yes | Auth insert trigger creates profile and student role; must not create a retained subject incorrectly or duplicate it during signup. |
| has_published_preview_lesson(uuid) | Yes | Yes | Yes | Public preview helper; restrict to published course/module/preview lesson as currently defined. |
| issue_course_certificate_if_eligible(uuid,uuid) | No | No | Yes | Automatic issuer; current logic assumes user_id ownership and fixed nine module positions. |
| issue_course_certificate(uuid,uuid) | No | Yes | Yes | Admin authorization check is inside function; retain and test role enforcement, target learner scope, and return payload. |
| submit_course_quiz(uuid,jsonb) | No | Yes | Yes | Auth, published quiz, enrolment, attempt limit and server-side scoring checks. Must preserve current score semantics and snapshot trigger behaviour. |
| verify_course_certificate(text) | Yes | Yes | Yes | Current public response includes learner_name via profiles join; privacy-minimal verification redesign required. |

All listed functions are owned by postgres. The function ACLs shown are explicit catalog grants. The trigger helpers' service_role execute grant does not mean they are intended as browser-callable RPCs.

### Trigger inventory

Six non-internal public triggers were confirmed:

- certificates: BEFORE INSERT eligibility enforcement.
- lesson_progress: AFTER INSERT OR UPDATE automatic certificate eligibility/issuance.
- payments: BEFORE INSERT OR UPDATE OF status/payment_method/mpesa_result_code/mpesa_receipt_number M-Pesa verification enforcement.
- project_reviews: AFTER INSERT OR UPDATE automatic certificate eligibility/issuance.
- project_submissions: AFTER INSERT automatic certificate eligibility/issuance.
- quiz_attempts: AFTER INSERT automatic certificate eligibility/issuance.

Account closure must not run through learner-progress, project, quiz, or payment mutations that can trigger certificate issuance. Redaction operations need a trigger impact analysis and explicit suppression/guard design where necessary; do not disable triggers globally.

## Certificate issuance mismatch requiring resolution

The automatic issuer `issue_course_certificate_if_eligible` requires exactly nine modules with positions 1–9, and checks a passed quiz in each of those positions. The separately callable eligibility function `get_certificate_eligibility` instead counts all course lessons and all published quizzes and checks the latest project review. The BEFORE INSERT certificate trigger has its own eligibility rules.

These are three different rule sets. Before rollout:
1. Define one canonical certificate eligibility contract per course/version.
2. Confirm current live course structures and intended completion rules.
3. Reconcile automatic issuance, manual issuance and displayed eligibility.
4. Test replays, duplicate triggers, concurrent completions and already-issued certificates.
5. Ensure account closure never reissues or invalidates a retained certificate.

## Required migration and integration changes

1. Replace direct browser ownership writes with trusted server-side resolution of active retained subject from auth.uid().
2. Replace frontend conflict targets that assume user_id uniqueness with retained-subject-aware keys and update all affected UI/RPC contracts atomically.
3. Keep staff reviewer, verifier and moderation attribution distinct from learner ownership. Ordinary learner closure must block where a required staff attribution FK cannot safely be retained.
4. Preserve course_enrollments, lesson_progress, AI challenge history, quiz attempts/snapshots, project outcomes, payment evidence and certificate verification records under the approved retention policy.
5. Redact learner free text and direct identifiers where the approved policy requires it; do not indiscriminately erase payment receipt, amount, transaction status, or certificate code.
6. Change certificate verification to a minimal response. Public verification must not disclose learner personal identifiers.
7. Add function-level tests for anon, authenticated owner, authenticated non-owner, admin, finance, moderator, service_role and table owner as appropriate.
8. Test SELECT, INSERT, UPDATE and DELETE separately for all affected RLS tables and Storage objects.
9. Keep the assessment-versioning and account-closure SQL in `supabase/review/` until independently reviewed and proven against a production-shaped disposable schema.
10. No migration, production write, paid Supabase upgrade, deployment, or merge is authorised by this inventory.

## Next release gates

- Complete indirect frontend dependency and route/caller review.
- Build a production-shaped disposable PostgreSQL fixture from the full current schema, including relevant constraints, policies, grants, triggers and functions.
- Test the exact review SQL, not only synthetic contract approximations.
- Resolve the canonical certificate rules.
- Complete M-Pesa callback quiescence and bundle reconciliation tests.
- Run authenticated learner/admin browser QA.
- Obtain independent educator review and qualified Kenyan privacy/financial retention review.
- Keep PR draft/open/unmerged until all gates and explicit release approval.
