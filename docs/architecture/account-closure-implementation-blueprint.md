# Account-closure implementation blueprint and schema mapping

**Status:** Review-only engineering blueprint  
**Policy approval:** 2 January 2027  
**Branch:** `academy/course-excellence-phase-1`  
**Production status:** No schema or data changes authorised or performed

## 1. Decision

Do not implement account closure as a generic cascade rewrite. The live schema has learner-owned records, staff attribution, financial evidence, content fields and business-rule triggers mixed across its foreign keys. A single nullable auth FK is not sufficient.

The proposed architecture is a pseudonymous retained-subject model plus a privileged, atomic closure RPC. It is not yet safe to write a deployable migration because several table definitions, application call paths, storage references and trigger behaviours still need to be fully enumerated and the intended data-retention exceptions need legal review.

## 2. Live schema findings confirmed read-only

The current live Academy Supabase project is PostgreSQL 17.12 and remains on Supabase Free. The audit found 32 direct references to `auth.users`: 10 Supabase-managed Auth references and 22 application references. Of the application references, 18 are `ON DELETE CASCADE` and NOT NULL, three are `ON DELETE SET NULL` and nullable, and one is `NO ACTION` and NOT NULL.

RLS is enabled (but not forced) on the 19 inspected application tables. Current learner policies generally compare a direct owner column to `auth.uid()`; admin policies generally consult `user_roles`. A retained-subject implementation must explicitly replace these access predicates and verify table-owner, service-role, anon and authenticated behaviour.

Business-rule triggers confirmed:
- Certificate eligibility triggers on `lesson_progress`, `quiz_attempts`, `project_submissions` and `project_reviews`.
- Certificate insert eligibility enforcement on `certificates`.
- M-Pesa verification enforcement on `payments`.

The account-closure workflow must not accidentally issue certificates, mutate assessment outcomes or bypass payment verification.

## 3. Retained-subject architecture

Proposed private table (names illustrative until migration review):

```sql
private.retained_subjects (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique null references auth.users(id) on delete set null,
  state text not null check (state in ('active','closing','closed')),
  created_at timestamptz not null default now(),
  closed_at timestamptz null
)
```

The random UUID is independent of user identity. It is not derived from email, phone, Auth UUID or any other personal attribute. After closure, clear `auth_user_id`; do not preserve a reverse mapping to the deleted identity.

Add `retained_subject_id uuid not null` to each learner-owned record family, backfill it for all active users, validate coverage, then add FK constraints. Only after that should learner-owned `user_id` references be made nullable and changed from CASCADE to SET NULL. Profile and learner role rows remain intentional Auth-cascade records. Staff attribution columns are not part of the learner conversion.

A closed retained subject is not a login identity. Learner-facing RLS must not allow a signed-in user to select a closed subject or another learner's retained rows. Admin reporting access must be explicitly authorised and logged.

## 4. Table-by-table mapping

| Table family | Learner ownership / retained data | Required treatment |
|---|---|---|
| `course_enrollments` | Course, status, enrolment timestamp | Preserve; add retained subject; nullable Auth FK; unique active identity constraint must be redesigned |
| `lesson_progress` | Lesson completion timestamps | Preserve; add retained subject; review uniqueness on user+lesson; avoid firing certificate eligibility on anonymisation |
| `quiz_attempts` + snapshots | Score, selected answers, submitted time, quiz version snapshot | Preserve immutable attempt and snapshot; owner feedback must be denied after closure; quiz cascade protection remains separate |
| `ai_challenge_enrollments` | Start/completion metadata | Preserve; replace unique user key with retained-subject uniqueness |
| `ai_challenge_daily_work` | Task completion and reflection | Preserve completion metadata; redact reflection; replace unique user+day with retained-subject+day |
| `ai_challenge_progress` | Answer index, correctness, completion | Preserve; replace unique user+day with retained-subject+day |
| `ai_challenge_certificate_reviews` | Learner review status, notes, staff reviewer | Preserve status; redact learner-identifying review notes; learner FK becomes nullable; staff `reviewed_by` remains a distinct staff-attribution reference |
| `learner_reader_data` | Reading progress, bookmarks, notes and preferences | Preserve non-identifying progress/preferences; clear notes and bookmark labels/URLs if identifying; replace PK(user_id) with PK(retained_subject_id) |
| `learner_weekly_missions` | Week and completion timestamp | Preserve; replace PK(user_id,week_start) with PK(retained_subject_id,week_start) |
| `learner_portfolio_items` | Title, skill, outcome | Redact or remove free-text identifying content; preserve safe metadata only |
| `project_submissions` | Problem, prompts, output, links, fact checks, reflection | Clear/redact personal text and external links; preserve safe course/submission metadata |
| `project_reviews` | Reviewer, scores, feedback | Preserve scoring evidence; redact feedback where identifying; reviewer is staff attribution and must block staff closure until reassigned |
| `academy_community_posts/replies` | User-authored body | Clear/redact identifying body; preserve status and timestamps only if appropriate; preserve thread references without exposing author identity |
| `academy_community_reports` | Reporter, details, target and moderation state | Preserve moderation state where justified; redact report details; anonymise reporter separately from staff handling |
| `payments` | Amount, course, status, receipt/reference, M-Pesa payload and payer phone | Preserve minimal transaction evidence; redact payer phone, raw callback JSON, free-text notes and unnecessary provider details; keep staff verifier attribution separate |
| `certificates` | Certificate code, course, issue date, file path | Preserve verification metadata; remove public identifying file path or replace with sanitised private artifact; preserve revocation status if/when schema supports it |
| `live_class_sessions` and other staff-owned records | Creator/moderator attribution | Do not treat as learner-owned; block staff deletion until separately reassigned/reviewed |
| `profiles`, `user_roles` | Direct identity and access role | Delete with Auth identity; do not use as retained academic storage |

The table mapping is a design classification, not an executable migration. Every row's complete live columns, indexes, triggers, dependent foreign keys and frontend consumers must be verified before SQL is authored.

## 5. Key and uniqueness redesign

The live catalog confirms these constraints need deliberate redesign:
- `learner_reader_data`: primary key currently `(user_id)`; proposed primary key `(retained_subject_id)`.
- `learner_weekly_missions`: primary key currently `(user_id, week_start)`; proposed `(retained_subject_id, week_start)`.
- `course_enrollments`: unique `(course_id,user_id)`; use a partial unique index for active non-null user ownership and a separate retained-subject constraint appropriate to historical rows.
- `lesson_progress`: unique `(user_id,lesson_id)`; replace with partial unique index for non-null active users and retained-subject+lesson uniqueness.
- `ai_challenge_enrollments`: unique `(user_id)`; replace with unique retained-subject ownership.
- `ai_challenge_daily_work`: unique `(user_id,day_id)`; replace with `(retained_subject_id,day_id)`.
- `ai_challenge_progress`: unique `(user_id,day_id)`; replace with `(retained_subject_id,day_id)`.
- `ai_challenge_certificate_reviews`: unique `(user_id)`; replace with unique retained-subject ownership.
- `certificates`: unique `(user_id,course_id)`; use retained-subject+course uniqueness while retaining unique certificate code.
- `project_reviews`: primary key is `submission_id`; preserve it. `reviewer_id` is staff attribution and must not be nulled by learner closure.

All proposed indexes require duplicate detection and a safe backfill plan before constraints are switched.

## 6. Closure RPC sequence

The server-side closure RPC should execute as a single transaction and require a trusted, narrowly scoped service path. It should:

1. Lock the active retained-subject row and the target Auth identity to prevent concurrent closure/replay.
2. Verify caller is authorised for the closure operation; never trust a client-supplied target user ID.
3. Confirm the subject is active and has no pending, unresolved or disputed M-Pesa transaction, callback, manual-review case or certificate investigation.
4. Verify no staff/admin/reviewer/verifier role or staff-owned references exist. If found, stop and require a separate staff offboarding workflow.
5. Confirm every retained learner row has a valid retained-subject ID and that no unsupported learner-owned table remains.
6. Redact personal free-text, notes, external links, payer phone and raw callback payload according to the approved field matrix. Keep only minimal financial evidence justified by the retention schedule.
7. Remove or sanitise certificate files and any external artifact links after inventory and private-storage checks.
8. Set subject state to closing, clear learner ownership links in a controlled order and delete the Auth identity through the supported Auth deletion path.
9. Confirm the Auth reference is null, the retained subject is closed, and all required academic/financial/certificate rows remain.
10. Write a minimal audit event without email, phone, Auth UUID or a reversible mapping.

Do not manually delete or update Supabase-managed `auth` tables. Avoid updating tables with certificate or payment triggers unless a tested, narrow trigger-safe strategy exists.

## 7. M-Pesa mandatory gate

The deployed STK/callback implementation uses payment.user_id and payer phone during reconciliation and enrolment activation. Closure must stop while payment status is pending or callback/manual review is unresolved. A verified or rejected payment may proceed only after all callback processing and enrolment activation effects are complete and reconciled.

Preserve transaction amount, currency (where represented), receipt/reference, status, course association, verification result and timestamps. Payer phone, raw callback JSON and free text must be redacted unless legal/accounting review approves a specific exception and retention period.

## 8. Certificate and file handling

The private Academy storage bucket had zero objects at the read-only inspection. This is not proof that no certificate files exist: `certificates.file_path`, external URLs, generated PDFs and project submission links need a complete inventory. Certificate verification must not expose name, email, phone or other identity after closure. Retain certificate code, course and issuance/verification facts only as justified.

## 9. RLS and grants

RLS is enabled but not forced on the inspected application tables. Existing owner predicates use direct Auth IDs, which will stop matching once the user ID is cleared. The migration must:
- Replace owner policies with active-subject-only predicates.
- Keep closed subjects invisible to ordinary authenticated learners.
- Keep finance, snapshots, answer keys and moderation content inaccessible to anon and ordinary learners.
- Retain admin policies only for verified active admins; do not rely on a deleted user's role row.
- Explicitly review grants for anon, authenticated, service_role and table-owner paths.
- Test SECURITY DEFINER functions with fixed search_path, explicit auth/role checks and least-privilege execute grants.

RLS is not a substitute for grants, and table owners may bypass RLS unless FORCE RLS or a safe ownership arrangement is used. Do not force RLS indiscriminately without evaluating service and trigger behaviour.

## 10. Disposable regression suite requirements

The test harness must create synthetic identities and synthetic records only. It must run in PostgreSQL 16 and 17, and must not connect to production.

Required scenarios:
- Full successful closure with every retained table family represented.
- Pending, unresolved callback, disputed payment and certificate investigation all block closure.
- Verified and rejected settled payments retain minimum evidence with sensitive fields redacted.
- Certificate code/course/date/verification survives; identity-bearing file reference is removed or sanitised.
- Assessment attempt/snapshot/score survives; feedback RPC denies closed learner and cross-subject reads.
- Enrolment, lesson progress, AI challenge progress and mission history survive.
- Reader notes/bookmarks, portfolio, project, AI reflection, community and review text are redacted.
- Staff verifier/reviewer/admin account closure blocks until reassignment; no staff attribution silently changes.
- Direct Auth deletion cannot bypass the closure RPC or cascade-delete retained rows.
- RLS tests cover anon, active learner A, active learner B, active admin and service role.
- Attempted direct mutation, replay, concurrent closure, mid-transaction error and rollback preserve atomicity.
- Certificate/payment triggers do not run unintended issuance or verification side effects.
- No re-identification map, PII, external identity URL or public certificate artifact remains after closure.
- Existing assessment immutability and answer-key privacy tests remain green.

## 11. Current blockers before executable migration

1. Full catalog export for every 22 application Auth FK targets, including exact missing tables/columns not yet in the inspected table list.
2. Complete PK/unique/index inventory and duplicate preflight for every affected table.
3. Complete RLS policies, table grants, function grants, triggers and dependent trigger function definitions for all affected tables.
4. Full deployed edge-function and frontend consumer review, including auth deletion call paths and certificate URL generation/verification.
5. Full storage and external artifact inventory.
6. Independent review of Kenyan legal/accounting retention requirements and exact retention periods.
7. Synthetic test schema and fixtures; no production copy or user rows.

Until these gates are met, an executable migration would be premature and unsafe. This document deliberately does not contain production DDL.


## 12. Complete direct Auth foreign-key inventory from the latest read-only catalog query

The latest catalog query returned 32 direct FK constraints. Exact action/nullability totals are 10 Supabase-managed `auth` references (nine CASCADE: seven NOT NULL and two nullable; one SET NULL nullable) and 22 application `public` references (18 CASCADE/NOT NULL, three SET NULL/nullable, one NO ACTION/NOT NULL). This list is authoritative for the inspected schema snapshot and supersedes any abbreviated table list above.

### Supabase-managed `auth` schema (10)
- `identities.user_id` — CASCADE, NOT NULL.
- `mfa_factors.user_id` — CASCADE, NOT NULL.
- `mfa_recovery_code_sets.user_id` — CASCADE, NOT NULL.
- `oauth_authorizations.user_id` — CASCADE, nullable.
- `oauth_consents.user_id` — CASCADE, NOT NULL.
- `one_time_tokens.user_id` — CASCADE, NOT NULL.
- `scim_users.user_id` — SET NULL, nullable.
- `sessions.user_id` — CASCADE, NOT NULL.
- `webauthn_challenges.user_id` — CASCADE, nullable.
- `webauthn_credentials.user_id` — CASCADE, NOT NULL.

Do not alter these Supabase-managed Auth constraints directly.

### Application `public` schema (22)
- Learner-owned CASCADE, NOT NULL: `academy_community_posts.user_id`, `academy_community_replies.user_id`, `academy_community_reports.reporter_id`, `ai_challenge_certificate_reviews.user_id`, `ai_challenge_daily_work.user_id`, `ai_challenge_enrollments.user_id`, `ai_challenge_progress.user_id`, `certificates.user_id`, `course_enrollments.user_id`, `learner_portfolio_items.user_id`, `learner_reader_data.user_id`, `learner_weekly_missions.user_id`, `lesson_progress.user_id`, `payments.user_id`, `profiles.id`, `project_submissions.user_id`, `quiz_attempts.user_id`, `user_roles.user_id`.
- Existing SET NULL, nullable staff/system attribution: `ai_challenge_certificate_reviews.reviewed_by`, `live_sessions.created_by`, `payments.verified_by`.
- Existing NO ACTION, NOT NULL staff attribution: `project_reviews.reviewer_id`.

The three SET NULL columns must not automatically be treated as learner ownership: reviewer, creator and verifier references are attribution. `project_reviews.reviewer_id` must block staff deletion until reassigned through a reviewed staff-offboarding workflow. The two learner-owned review tables require distinct treatment for subject versus reviewer identity.

## 13. Newly explicit table exceptions

- `ai_challenge_certificate_reviews` has both learner `user_id` and staff `reviewed_by`; retain the learner review record through the retained subject, redact `review_notes` if identifying, and preserve staff attribution under a separate policy.
- `live_sessions.created_by` is nullable SET NULL creator attribution; do not convert it to retained learner ownership. Staff offboarding may clear this only under a separate, audited policy.
- `profiles.id` and `user_roles.user_id` are intentional identity/access records and should be removed with Auth deletion, not retained as learner-history rows.
- The `auth` schema is managed by Supabase; the closure workflow must call supported Auth deletion and allow Supabase to clean its own auth records.


## 14. Follow-up dependency and trigger audit — read-only

A fresh catalog query enumerated all validated foreign keys between application tables in the `public` schema. These are separate from the 32 direct Auth references and must be preserved when anonymising learner records:

| Child reference | Parent reference | Delete action |
|---|---|---|
| `academy_community_replies.post_id` | `academy_community_posts.id` | CASCADE |
| `academy_community_reports.post_id` | `academy_community_posts.id` | CASCADE |
| `academy_community_reports.reply_id` | `academy_community_replies.id` | CASCADE |
| `ai_challenge_daily_work.day_id` | `ai_challenge_days.id` | CASCADE |
| `ai_challenge_progress.day_id` | `ai_challenge_days.id` | CASCADE |
| `certificates.course_id` | `courses.id` | CASCADE |
| `course_enrollments.course_id` | `courses.id` | CASCADE |
| `course_lessons.module_id` | `course_modules.id` | CASCADE |
| `course_modules.course_id` | `courses.id` | CASCADE |
| `course_quizzes.module_id` | `course_modules.id` | CASCADE |
| `lesson_progress.lesson_id` | `course_lessons.id` | CASCADE |
| `live_sessions.course_id` | `courses.id` | CASCADE |
| `payments.course_id` | `courses.id` | RESTRICT |
| `project_reviews.submission_id` | `project_submissions.id` | CASCADE |
| `project_submissions.course_id` | `courses.id` | CASCADE |
| `quiz_answer_keys.question_id` | `quiz_questions.id` | CASCADE |
| `quiz_attempts.quiz_id` | `course_quizzes.id` | CASCADE |
| `quiz_questions.quiz_id` | `course_quizzes.id` | CASCADE |

All 18 returned constraints were validated. This confirms an additional independent retention risk: deleting or replacing course, module, lesson, quiz, challenge-day, community-parent or project-submission rows can cascade into retained history. Course deletion is also restricted while payment rows reference the course. Content/catalog deletion and versioning therefore require a separate controlled policy; account closure must not delete these parent records.

### Trigger/function behaviour observed

The live non-internal public trigger inventory includes:
- `certificates`: BEFORE INSERT `enforce_course_certificate_eligibility`, a SECURITY DEFINER function with `search_path = public`. It checks active/completed enrolment, all lesson completions, passed published quizzes and a passed capstone project review with the required safety score.
- `lesson_progress`: AFTER INSERT OR UPDATE certificate-eligibility trigger.
- `quiz_attempts`: AFTER INSERT certificate-eligibility trigger.
- `project_submissions`: AFTER INSERT certificate-eligibility trigger.
- `project_reviews`: AFTER INSERT OR UPDATE certificate-eligibility trigger.
- `payments`: BEFORE INSERT OR UPDATE OF payment status/method/result/receipt, enforcing successful Daraja result code and receipt before an STK payment can be marked verified.

The shared certificate trigger function derives learner/course identity from the changed row and invokes the certificate-issuance routine. The routine itself must be included in the next function dependency pass; do not assume anonymisation updates are harmless. In particular, avoid updates to lesson progress, quiz attempts, project submissions or reviews during closure unless the test harness proves no certificate issuance or mutation side effect. The M-Pesa trigger means payment redaction must avoid the protected status/method/result/receipt columns or use a separately reviewed, tested strategy.

### Content and file-field observations

- The live `project_submissions` columns include `problem_statement`, `prompts_used`, `output_description`, `output_link`, `fact_checking_notes` and `reflection`; all are potential free-text or external-link identity surfaces and need field-level redaction decisions.
- The schema has `certificates.file_path`; the current aggregate certificate row count was zero, so no live file-path values were read. The private bucket had zero objects at the earlier inventory, but external URLs and future generated files remain a release gate.
- A read-only count found zero project submission rows with a nonblank `output_link` at the time of inspection. This does not rule out external files in other columns or external systems.

No production schema, row, function, trigger, policy, grant, account or storage object was changed by this audit.


## 15. Deployed M-Pesa Edge Function lifecycle — read-only review

The connected project currently lists two ACTIVE Edge Functions:
- `mpesa-stk-push`, version 19, JWT verification enabled.
- `mpesa-callback`, version 16, JWT verification disabled (the Safaricom callback endpoint).

Source inspection confirmed:
1. STK Push validates the bearer token using Supabase Auth, obtains the authenticated user ID, creates a pending `payments` row containing `user_id`, `course_id`, amount and payer phone, then calls Safaricom.
2. A Safaricom initiation failure updates the payment to rejected. A successful initiation stores checkout and merchant request identifiers.
3. Callback locates the payment by checkout request ID and reads `user_id`, `course_id`, amount, stored phone and status.
4. A non-success callback changes a pending payment to rejected and stores callback JSON.
5. A successful callback checks receipt, amount and phone. Mismatches are left for manual review and do not activate access.
6. Before granting access, the callback independently queries Safaricom's STK status. If confirmation is unavailable or unsuccessful, it does not activate enrolment.
7. On verified callback, the function updates payment status and evidence, then upserts active course enrolment using `payment.user_id`. Callback retries can repeat the enrolment upsert.

### Closure-specific consequence

A payment row being marked `verified` is not, by itself, sufficient proof that its enrolment side effect completed: the function updates the payment first and enrolment second, and returns an error if the second step fails. The closure gate must reconcile both the payment and the expected enrolment/bundle rows before detaching `payment.user_id`. It must also block any pending callback, mismatch/manual-review state, Safaricom confirmation uncertainty, or verified-but-not-enrolled state. The current callback depends on `payment.user_id`; clearing that field before all callback/retry processing is complete can prevent the expected enrolment from being created.

The callback's JWT is disabled because it is an external webhook, but it uses a service-role client and verifies the checkout identifier against Safaricom before successful activation. The account-closure design must not weaken this path or change/deploy either Edge Function as part of a schema-only migration.

No Edge Function was edited or redeployed. This was source inspection only.


## 16. Frontend identity and retained-record consumer inventory — branch source review

The following live frontend components directly consume identity-linked records. This is a source-level inventory, not a runtime test.

| Component | Current identity-linked behaviour | Closure design implication |
|---|---|---|
| StudentLearning.tsx | Reads learner reader state, enrolments, lesson progress, payments, profile name and certificates; writes reader state and lesson progress; signs private lesson-resource URLs | Learner history reads must resolve through an active retained subject; closed subjects must not authenticate or regain access. Certificate and payment visibility need separate authorised views. |
| AIChallenge.tsx | Reads and upserts challenge enrolment, daily work, progress and reflections by user_id | Preserve progress/reflections as retained history while removing direct identity; redact free-text reflections according to approved policy. |
| CommunityHub.tsx | Inserts posts/replies with user_id; identifies “You” by comparing row user ID with current user | Closed-user content needs neutral attribution and moderation-safe redaction; current author comparison cannot be used after detachment. |
| LearnerGrowthHub.tsx | Reads/writes portfolio items and weekly missions by user_id | Preserve records against retained subject; redact portfolio free text and adjust upsert conflict targets. |
| FinalProjectSubmission.tsx | Reads/writes project submissions by user_id and course | Preserve submission/review history, but redact PII-bearing text and external links; keep staff reviewer attribution separate. |
| ProjectReviewManager.tsx | Admin reads submission user IDs, joins profiles for learner names and writes reviewer_id | Staff reviewer identity must remain auditable; learner name lookup must tolerate deleted profiles and show a neutral label. |
| AdminChallengeManager.tsx | Admin joins challenge enrolments/progress/reviews to profiles; stores reviewer attribution and free-text review notes | Learner identity joins must be optional after closure; review notes require PII review; staff reviewer attribution is distinct from learner identity. |
| AdminWorkspace.tsx | Admin reads payment and certificate rows; verifies payments and separately upserts enrolment; manually issues certificates using learner ID | Retain finance/certificate evidence with restricted access; closure must reconcile admin verification/enrolment side effects and prevent issuing to closed subjects. |
| App.tsx | Auth session resolves profile and user role; admin learner listing joins profiles | Profile and role deletion is expected; admin screens must not assume every historical row has a profile. |
| EnrollmentManager.tsx | Upserts active enrolment using course_id,user_id | Must be changed to the retained-subject-aware active learner uniqueness strategy if the approved model is implemented. |
| StkCheckout.tsx | Initiates payment through the authenticated flow | Closure must block pending payment initiation/callback processing; no checkout change is proposed yet. |
| LearningManager.tsx | Uploads lesson resources to private academy-private storage | These are course resources, not learner-owned artifacts; preserve them and do not delete them during learner closure. |
| CertificateVerification.tsx | Public certificate verification component | Must expose only minimal verification fields and must not reveal a deleted learner's identity through certificate file URLs or metadata. |

### Storage and file handling

The inspected source references the private academy-private bucket for course lesson resources. This is shared instructional content and is not a learner deletion target. The account-closure design must separately inventory certificate files or learner uploads before release. A prior read-only inventory found zero objects in the inspected private bucket and zero certificate rows at that point; that is only a point-in-time count and is not proof that no external files, signed URLs, public assets or later uploads exist.

### Required frontend changes before any closure feature can ship

1. Introduce a server-authoritative retained-subject identity abstraction; do not let the browser assign or spoof retained subject IDs.
2. Replace direct user_id ownership assumptions only after the database migration and RLS design are proven together.
3. Keep profile and staff attribution separate from learner-history ownership.
4. Make admin joins to profiles optional for historical records; use neutral “Former learner” labels without exposing a reversible mapping.
5. Update all upsert conflict targets affected by retained-subject keys, including reader data, weekly missions, challenge work/progress and enrolments.
6. Restrict public certificate verification to certificate code, course, issue/validity status and minimal necessary fields; never return retained subject IDs or personal learner fields.
7. Keep shared course resources in place. Learner-owned files, if discovered, require an explicit per-file redaction/deletion plan.
8. Add regression tests for active learner, closed learner, admin, finance reviewer, certificate verifier, anonymous user and service-role access.

No frontend source files were modified in this inventory pass. The review branch contains documentation only for this phase.


## 17. Storage bucket and object-policy inventory — live read-only check

The current project has one bucket, `academy-private`, configured as private. A fresh aggregate query returned zero objects in that bucket at the time of inspection.

Four policies on `storage.objects` were inspected:
- SELECT: enrolled learners may download a lesson resource only when the object path matches the lesson resource path and an active/completed course enrolment exists for `auth.uid()`.
- INSERT, UPDATE and DELETE: authenticated users must have an `admin` role in `public.user_roles` and the object must belong to `academy-private`.

Closure implications:
1. Removing a learner's `user_roles` row must not affect their historical enrolment or payment records, but it will remove admin capabilities if the account is staff; staff closure therefore remains blocked pending reassignment and explicit staff offboarding review.
2. The learner download policy is directly coupled to `course_enrollments.user_id`. If enrolments are moved to retained-subject ownership, the storage policy must be redesigned to check the authenticated active subject through a server-authoritative mapping/RPC. Do not broaden storage access to all authenticated users.
3. Shared course lesson files are not learner-owned assets and must remain available to other eligible learners. The zero-object count is a snapshot, not proof that external file systems or future uploads contain no personal information.
4. Any certificate file or learner-upload bucket introduced later must be added to the storage inventory and closure workflow before release.

No storage objects, bucket settings, or policies were modified.


## 18. Retained-table column classification — read-only schema snapshot

A column-level `information_schema.columns` inventory was captured for the learner-owned, finance, certificate and moderation tables. This makes the approved policy more precise:

| Table | Fields requiring preservation or review |
|---|---|
| `payments` | Preserve amount, course, payment method, status, submission/verification timestamps, receipt/reference and required transaction evidence. Review/redact `mpesa_phone_number`, `mpesa_callback_payload`, `mpesa_result_desc`, `learner_note` and `admin_note` for direct identifiers or unnecessary free text. Preserve checkout/merchant IDs only for a documented reconciliation/audit purpose and restrict access. |
| `certificates` | Preserve course, certificate code and issue timestamp. `file_path` is nullable and must be reviewed/sanitised or removed if it resolves to a document containing the learner's identity. |
| `learner_reader_data` | `reading_progress`, `bookmarks` and `notes` are JSONB. Notes/bookmark labels may contain personal text; do not treat JSON as automatically non-identifying. |
| `learner_portfolio_items` | `title`, `skill` and `outcome` are free text and may include names, contact details, employer/client information or external references. |
| `ai_challenge_daily_work` | `reflection` is free text and requires redaction review. |
| `project_submissions` | `problem_statement`, `prompts_used`, `output_description`, `output_link`, `fact_checking_notes` and `reflection` may contain personal or third-party information. |
| `project_reviews` | `reviewer_id` is staff attribution and must not be nulled by learner closure. `feedback` may contain personal references and requires content review. Scores/pass state and review timestamp are academic evidence. |
| `academy_community_posts` / `academy_community_replies` | `body` is public/community free text; redact or replace identity-bearing content while preserving moderation state and thread structure where legitimate. |
| `academy_community_reports` | `reporter_id` identifies the reporter; `reason` and `details` may include sensitive free text. Preserve only the minimum moderation evidence required and restrict access. |
| `ai_challenge_certificate_reviews` | Learner `user_id` is distinct from staff `reviewed_by`; `review_notes` may contain PII. Retain staff attribution and redact learner identity/content as required. |
| `quiz_attempts` | `answers` JSONB, score, pass state, total and submitted timestamp are assessment evidence. Preserve through retained subject; feedback RPC must deny closed/deleted identities. |

This inventory is a schema classification, not a review of individual user values. No personal row content was queried or copied. Before implementation, validate the exact JSON shapes and external link destinations using synthetic fixtures only. The payments callback payload and any free-text notes require a minimal-evidence decision with finance/legal review; do not retain raw payload by default merely because it is convenient.

## 19. RLS and privileged-function follow-up — 2 January 2027

A further read-only inspection of the connected Supabase project found:

- RLS is enabled on all 21 inspected application tables in the learner/finance/certificate/moderation/assessment set, including `quiz_answer_keys`; none has FORCE ROW LEVEL SECURITY. Table-owner, service-role and SECURITY DEFINER paths therefore require explicit verification rather than relying on the presence of RLS alone.
- Existing learner policies are predominantly keyed directly to `auth.uid()`. Retained records cannot simply have their Auth foreign keys cleared and expect current learner policies to keep working. The retained-subject model must be introduced into every applicable SELECT/INSERT/UPDATE policy and every RPC, with active-state checks and no browser-supplied subject identifier.
- Community policies require a distinct content-attribution rule: approved content may be visible to authenticated users, while author-specific and report-specific operations currently use direct Auth IDs. Closure must neutralise author attribution and redact PII-bearing content without weakening moderation.
- `public.verify_course_certificate(text)` is SECURITY DEFINER and executable by anon/authenticated. It currently joins certificates to profiles and returns `learner_name`. A profile deletion would prevent verification; preserving the profile solely to support that join would undermine the approved minimisation policy. Redesign it to verify against retained certificate metadata and define whether holder name is omitted, pseudonymised or separately disclosed. Test anonymous verification and unknown/closed-holder codes.
- Certificate eligibility and issuance functions/triggers currently resolve enrolment, lesson progress, quiz attempts and project submissions through live `user_id`. They must be updated together with retained-subject ownership and uniqueness rules. Do not allow closure to trigger certificate issuance or silently invalidate an already-issued certificate.
- SECURITY DEFINER routines include certificate eligibility/issuance, quiz submission, preview checks and Auth profile creation. Several use `search_path=public`; inspected object references were schema-qualified, but EXECUTE grants and call paths still need complete least-privilege review. No retained-data RPC should expose another learner's closed records.
- Edge Function listing returned two ACTIVE functions only: `mpesa-stk-push` v19 (JWT required) and `mpesa-callback` v16 (JWT disabled for the provider webhook). The callback settlement/reconciliation gate documented above remains mandatory.

### Required next design/test work

1. Produce a policy-by-policy migration matrix for each table: current predicate, proposed active-subject predicate, admin/finance/moderator exception, and anon/service-role behaviour.
2. Redesign public certificate verification first, with an explicit privacy output contract and synthetic certificates; test that deleting a profile does not break verification.
3. Enumerate every SECURITY DEFINER routine and its effective EXECUTE grants, including functions not named for account/quiz/certificate/payment; inspect triggers separately from API-callable functions.
4. Build disposable role tests for active learner, closed learner, different learner, admin, finance reviewer, moderator, anon and service role, including attempts to supply another retained-subject UUID.
5. Re-run certificate issuance and quiz submission regressions after retained-subject ownership is introduced.

This section records findings and required work only. It adds no executable DDL and does not authorise production changes.


## 20. Full catalog reconciliation correction — 2 January 2027

The earlier section 19 was a scoped inspection of 21 learner/finance/certificate/moderation/assessment tables, not the complete public schema. A subsequent read-only catalog query covered all 27 public tables and supersedes the earlier scoped count:

- 27/27 public tables have RLS enabled; 0/27 have FORCE RLS.
- 71 public RLS policies exist.
- 22 application FK columns directly reference `auth.users`: 18 NOT NULL CASCADE, three nullable SET NULL and one NOT NULL NO ACTION.
- The direct application references include learner-owned data, staff reviewers/verifiers/creators, profiles and roles. They must not be bulk-converted as one class.
- `project_reviews.reviewer_id` is the single NOT NULL NO ACTION blocker for deletion of a referenced staff reviewer. `live_sessions.created_by`, `payments.verified_by`, and `ai_challenge_certificate_reviews.reviewed_by` are nullable SET NULL references.
- The exact table/column inventory, current unique keys, trigger list, SECURITY DEFINER EXECUTE grants and Storage object policy are recorded in `docs/qa/account-closure-live-schema-reconciliation-2027-01-02.md`.

The earlier statement that 19/21 tables had been inspected should be read as the then-current scoped sample, not the full schema. This addendum is authoritative for the full public catalog snapshot. No production changes were made.
