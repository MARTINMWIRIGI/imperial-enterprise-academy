# Live account-closure schema reconciliation — 2 January 2027

**Status:** Read-only production-schema audit; design evidence only.  
**Project:** Imperial Enterprise Academy Supabase, PostgreSQL 17.12, Supabase Free.  
**Branch / PR:** `academy/course-excellence-phase-1`, PR #31 (draft/open/unmerged at last verification).  
**Safety:** No production DDL, DML, grant, policy, function, trigger, Storage or Auth operation was performed. No individual learner values were queried.

## 1. Executive findings

The fresh catalog audit reconciles and corrects earlier partial counts:

- **27/27 public application tables** have RLS enabled.
- **0/27** have FORCE ROW LEVEL SECURITY enabled.
- There are **71 public RLS policies**.
- There are **22 public foreign-key columns directly referencing `auth.users`**: 18 NOT NULL `ON DELETE CASCADE`, three nullable `ON DELETE SET NULL`, and one NOT NULL `NO ACTION`.
- Supabase-managed Auth schema adds 10 direct references, making 32 direct references in total in this catalog snapshot.
- The 22 app references are listed below. Do not infer that every cascade reference is learner ownership: staff attribution and profile/role records require distinct treatment.
- Existing content/course foreign keys can cascade retained history when course/module/lesson/quiz parent records are deleted. Account closure must not be confused with course-content deletion.
- Certificate issuance triggers are attached to learner progress, quiz attempts, project submissions and project reviews. Closure/redaction updates must not accidentally satisfy or invoke issuance logic.
- The `academy-private` Storage bucket is private. Its current object policies permit admin management and enrolled-learner download of a lesson resource whose object path matches the lesson's `resource_path`. The previously inspected bucket contained zero objects; that count must be rechecked immediately before any future artifact operation.
- The current public `verify_course_certificate(text)` SECURITY DEFINER function is executable by anon and authenticated. The existing contract must be replaced/reviewed so public verification does not depend on a profile join or expose holder identity.

## 2. Direct Auth foreign-key inventory

| Table | Column | Nullability | On Auth delete | Interpretation / next action |
|---|---|---|---|---|
| `academy_community_posts` | `user_id` | NOT NULL | CASCADE | Author identity must be detached; body redaction and thread retention are separate |
| `academy_community_replies` | `user_id` | NOT NULL | CASCADE | Same; preserve thread relationships without author identity |
| `academy_community_reports` | `reporter_id` | NOT NULL | CASCADE | Reporter is distinct from moderator; redact reporter details |
| `ai_challenge_certificate_reviews` | `user_id` | NOT NULL | CASCADE | Learner review record must be retained subject to review-note redaction |
| `ai_challenge_certificate_reviews` | `reviewed_by` | nullable | SET NULL | Staff reviewer attribution is separate; define reassignment/audit rules |
| `ai_challenge_daily_work` | `user_id` | NOT NULL | CASCADE | Preserve completion; redact reflection |
| `ai_challenge_enrollments` | `user_id` | NOT NULL | CASCADE | Preserve start/completion metadata |
| `ai_challenge_progress` | `user_id` | NOT NULL | CASCADE | Preserve answer index/correctness/completion as policy allows |
| `certificates` | `user_id` | NOT NULL | CASCADE | Critical: certificate history currently cascades with Auth; retain subject conversion required |
| `course_enrollments` | `user_id` | NOT NULL | CASCADE | Critical: enrolment history currently cascades with Auth |
| `learner_portfolio_items` | `user_id` | NOT NULL | CASCADE | Redact free text/links before retaining safe metadata |
| `learner_reader_data` | `user_id` | NOT NULL | CASCADE | Preserve progress/preferences; review JSON bookmarks and notes |
| `learner_weekly_missions` | `user_id` | NOT NULL | CASCADE | Preserve week/completion history |
| `lesson_progress` | `user_id` | NOT NULL | CASCADE | Critical academic progress; convert ownership before Auth deletion |
| `live_sessions` | `created_by` | nullable | SET NULL | Staff/creator attribution; do not treat as learner ownership |
| `payments` | `user_id` | NOT NULL | CASCADE | Critical financial evidence currently cascades; reconcile/redact and retain approved evidence first |
| `payments` | `verified_by` | nullable | SET NULL | Staff verifier attribution; keep distinct from payer identity |
| `profiles` | `id` | NOT NULL | CASCADE | Profile is direct identity and may be removed under approved closure policy |
| `project_reviews` | `reviewer_id` | NOT NULL | NO ACTION | **Hard blocker for staff Auth deletion** until reviewer is reassigned or policy explicitly resolves it |
| `project_submissions` | `user_id` | NOT NULL | CASCADE | Preserve safe course/submission metadata; redact personal text and external links |
| `quiz_attempts` | `user_id` | NOT NULL | CASCADE | Critical assessment history; preserve score, selected answers and version snapshot |
| `user_roles` | `user_id` | NOT NULL | CASCADE | Role rows disappear with Auth; mixed staff/admin roles require separate offboarding and must block learner-only closure |

The CASCADE count includes `profiles` and `user_roles`, which are expected identity/access records, as well as retained academic/financial/content records that must be converted before identity deletion. The three SET NULL references are `reviewed_by`, `created_by` and `verified_by`. The single NO ACTION reference is `project_reviews.reviewer_id`.

## 3. Uniqueness and primary-key constraints that need a retained-subject design

The live catalog confirms these constraints:

| Table | Current constraint | Design consequence |
|---|---|---|
| `learner_reader_data` | PK (`user_id`) | Replace with retained-subject key; preserve one settings/progress row per subject |
| `learner_weekly_missions` | PK (`user_id`, `week_start`) | Replace with subject/week uniqueness |
| `course_enrollments` | UNIQUE (`course_id`, `user_id`) | Support active Auth ownership and retained history without duplicate enrolments |
| `lesson_progress` | UNIQUE (`user_id`, `lesson_id`) | Replace with subject/lesson uniqueness; guard certificate triggers |
| `ai_challenge_certificate_reviews` | UNIQUE (`user_id`) | Subject-based uniqueness; preserve distinct reviewer identity |
| `ai_challenge_enrollments` | UNIQUE (`user_id`) | Subject-based uniqueness |
| `ai_challenge_daily_work` | UNIQUE (`user_id`, `day_id`) | Subject/day uniqueness |
| `ai_challenge_progress` | UNIQUE (`user_id`, `day_id`) | Subject/day uniqueness |
| `certificates` | UNIQUE (`user_id`, `course_id`) and UNIQUE (`certificate_code`) | Subject/course uniqueness; certificate code remains globally unique |

Other relevant structural constraints: `project_reviews` has PK (`submission_id`), so reviewer attribution cannot be made into a second review row without an intentional model change. `user_roles` has PK (`user_id`), so current schema permits only one role row per user; staff/admin/moderator/finance role separation must be modelled explicitly rather than assumed to be multiple independent rows.

## 4. RLS and privileged execution findings

- All 27 public tables have RLS enabled, but none force RLS. Table owners and privileged execution paths therefore require separate tests; ordinary learner RLS tests are insufficient.
- Current learner policies commonly compare owner columns directly with `auth.uid()`. The retained-subject design requires coordinated changes across all affected SELECT/INSERT/UPDATE/DELETE predicates, not merely nullable foreign keys.
- Admin policies commonly consult `user_roles`; deleting a mixed-role user's row must not silently remove unresolved staff attribution or access responsibilities.
- Public certificate verification is a SECURITY DEFINER function with EXECUTE for PUBLIC/anon/authenticated. Review function body, `search_path`, output shape, malformed-code behaviour and profile dependency before changing its contract.
- Other SECURITY DEFINER functions requiring dedicated tests include `get_certificate_eligibility`, `issue_course_certificate`, `submit_course_quiz`, `has_published_preview_lesson`, and trigger functions. Trigger-only functions should not be directly callable by API roles.
- The catalog currently grants anon/authenticated/service_role execution on the public certificate verification function; authenticated/service_role on quiz submission and certificate issuance/eligibility functions. The exact grants must be rechecked after any proposed migration.
- Test anon, active learner A/B, closed subject, admin, finance reviewer, moderator, staff reviewer, service role, table owner and SECURITY DEFINER execution separately.

## 5. Trigger and cascade interactions

Live triggers include:
- `lesson_progress` INSERT/UPDATE → certificate eligibility trigger;
- `quiz_attempts` INSERT → certificate eligibility trigger;
- `project_submissions` INSERT → certificate eligibility trigger;
- `project_reviews` INSERT/UPDATE → certificate eligibility trigger;
- `certificates` INSERT → eligibility enforcement;
- `payments` INSERT/UPDATE → M-Pesa verification enforcement.

The course content hierarchy has cascading dependencies from courses to modules, lessons/quizzes and dependent records. In particular, `certificates.course_id`, `course_enrollments.course_id`, `lesson_progress.lesson_id`, quiz attempts through quiz IDs, and project submissions/reviews must be protected against unrelated course-content deletion. `payments.course_id` is RESTRICT, so financial evidence can also prevent course deletion. Retention of learner rows alone is not sufficient if parent curriculum records can later be deleted.

## 6. Storage policy contract

The private `academy-private` bucket has:
- SELECT for enrolled learners only when the first folder segment maps to a lesson ID, the enrolment is active/completed, and the object's name matches that lesson's `resource_path`;
- INSERT/UPDATE/DELETE for authenticated admins via `user_roles`.

If an ownership model changes, update this policy only with a matching subject-aware predicate and test that closed learners cannot download objects. Do not broaden the bucket to public. For learner-owned artifacts, inventory object paths and references before redaction/deletion; course-owned lesson resources should remain available. The prior zero-object observation is not a guarantee of current state.

## 7. Required next engineering work

1. Build a machine-readable mapping of all 27 tables, all 71 policies, constraints, indexes, triggers and function definitions/grants. Reconcile the frontend's actual table reads/writes against it.
2. Explicitly classify every direct Auth FK as learner owner, staff actor, verifier, reviewer, profile or access role; do not bulk-convert all 22.
3. Reconcile the existing synthetic tests against live names/columns/constraints. In particular, add a test proving the NO ACTION reviewer reference blocks staff deletion, and separate learner closure from staff offboarding.
4. Add role-level RLS tests including owner/SECURITY DEFINER bypass paths and Storage object download denial for closed subjects.
5. Resolve the M-Pesa callback-to-enrolment reconciliation contract and certificate public-verification privacy contract.
6. Obtain qualified Kenyan privacy/financial retention review before setting retention periods or production allow-lists.
7. Only after those gates, prepare a reviewable migration and a production rollout/rollback plan. No production action is authorised by this audit.

## 8. CI evidence

The synthetic atomicity/concurrency workflow passed both PostgreSQL 16 and PostgreSQL 17:
- Workflow: [Account closure atomicity and concurrency](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53222421928)
- Tests: blocker, rollback after injected failure, successful closure/redaction, replay rejection and two-session concurrent closure.

This validates the isolated test contract only. It does not certify the live schema or authorize deployment.


## 9. Effective table privileges and function-body review addendum

A separate read-only `has_table_privilege` check confirmed that the current API roles have broad table-level privileges even where RLS is expected to deny row access:

- `anon` currently has effective SELECT/INSERT/UPDATE/DELETE table privileges on sensitive tables including `payments`, `profiles`, `user_roles`, `certificates`, `course_enrollments`, `lesson_progress`, `project_reviews` and `academy_community_reports`.
- `anon` does not have those privileges on `quiz_answer_keys`; it does have SELECT on `quiz_attempts` (the current RLS policies are for authenticated users).
- `authenticated` has effective SELECT/INSERT/UPDATE/DELETE table privileges on sensitive tables including `quiz_answer_keys`; the current row policies restrict the key table to admins.
- The current RLS policies on these tables are generally assigned to `authenticated`, not `anon`. Therefore the broad table grants are not, by themselves, proof that anonymous users can read or change protected rows. They do mean the security boundary depends heavily on every policy remaining correct. A future permissive anon policy could immediately expose the table.
- Treat least-privilege table/column grants as a separate hardening requirement. Review effective privileges, inherited/PUBLIC grants and RLS together. Do not revoke or change production grants as part of this audit.

Selected SECURITY DEFINER function-body findings:
- `check_course_certificate_eligibility_trigger()` derives a learner and course from the affected row and calls `issue_course_certificate_if_eligible`; it currently uses direct `user_id` columns. Retained-subject migration must update this path and avoid issuing certificates during closure redaction.
- `issue_course_certificate_if_eligible(uuid,uuid)` checks a fixed nine-module range and nine published quiz-bearing modules. That legacy assumption does not match the current seven-course/fifty-four-module catalogue universally. Keep this pre-existing certificate eligibility defect separate from account-closure work; do not silently change course eligibility during closure migration.
- `get_certificate_eligibility(uuid,uuid)` accepts a target user UUID but checks that the caller is the same user or admin; tests must preserve that actor check and avoid returning identity details to a non-admin.
- `issue_course_certificate(uuid,uuid)` requires an authenticated admin and calls the eligibility function. Test that a closed retained subject cannot be issued a new certificate by supplying an old Auth UUID.
- `submit_course_quiz(uuid,jsonb)` derives the actor from `auth.uid()`, checks active/completed enrolment, scores against answer keys and stores selected answers. Any retained-subject version must continue deriving ownership server-side and preserve immutable historical attempts.
- `verify_course_certificate(text)` is a SECURITY DEFINER SQL function that joins `certificates` to `profiles` and returns `learner_name`; it is directly executable by PUBLIC/anon/authenticated. This is a concrete privacy and continuity blocker for the approved profile-removal policy.
- The inspected SECURITY DEFINER routines set `search_path` explicitly (mostly `public`; the Auth profile trigger uses an empty search path). Keep schema qualification and a controlled path, and review every EXECUTE grant after any migration.

These findings increase the priority of a dedicated least-privilege regression suite and function-level role tests. They do not authorize a production grant change.


## 10. Frontend ownership and attribution call-path reconciliation

A read-only source inspection of the current branch mapped the following direct browser dependencies. These are the first consumer set to migrate together with the database contract; changing only table columns/RLS would break these screens or leave identity joins in place.

| Frontend file | Live access pattern | Closure migration consequence |
|---|---|---|
| `src/components/StudentLearning.tsx` | Reads reader data, enrolments, lesson progress, certificates, payments, profile; writes reader data and lesson progress; calls `get_certificate_eligibility`; signs URLs from `academy-private` | Must resolve active subject server-side; certificates/payments need subject-aware RLS; remove profile dependency for closed subjects; Storage signed-URL request must reject closed subjects |
| `src/components/AIChallenge.tsx` | Reads challenge enrolment/progress/daily work by `user_id`; upserts daily work and progress on `user_id,day_id`; updates completion | All ownership filters and conflict targets need retained-subject redesign; reflection must be redacted |
| `src/components/AdminChallengeManager.tsx` | Admin loads enrolments/progress/reviews and profiles; joins by `user_id`; upserts review with learner `user_id` and staff `reviewed_by` | Must display pseudonymous retained learners without profile join; keep staff reviewer reference distinct and auditable |
| `src/components/AdminWorkspace.tsx` | Loads payments/sessions/certificates; verifies payment then separately upserts course enrolment; sets `verified_by`; issues certificates by user UUID | Payment verification + enrolment currently span separate browser calls; closure must wait for reconciliation; staff verifier remains separate; certificate admin flow needs active-user/subject validation |
| `src/components/CertificateVerification.tsx` | Calls public `verify_course_certificate` RPC | Update output contract/UI together; no holder PII by default |
| `src/components/CommunityHub.tsx` | Loads posts/replies/reports; creates posts/replies/reports with user UUID; displays “You” by comparing raw `user_id` | Preserve safe thread state while replacing author identity with neutral label; redact free text; moderator/report scope must remain separate |
| `src/components/FinalProjectSubmission.tsx` | Reads own submission/review and creates submission using `user_id` | Preserve safe project/assessment metadata, redact personal content/URLs; closed users cannot retrieve feedback |
| `src/components/LearnerGrowthHub.tsx` | Reads/writes portfolio items and weekly missions by `user_id`; conflict target user/week | Subject-aware uniqueness; redact title/skill/outcome when identifying; retain week/completion metadata |
| `src/components/ProjectReviewManager.tsx` | Loads submissions, joins profiles by learner UUID, reads reviews, upserts review with `reviewer_id` | Replace profile join with neutral retained-subject label; reviewer is staff identity and must not be anonymised as a learner |
| `src/components/EnrollmentManager.tsx` | Upserts course enrolment on `course_id,user_id` | Conflict target and ownership resolution need active-subject-aware replacement |
| `src/components/QuizPlayer.tsx` | Loads quiz/questions and submits quiz attempts; current branch includes review feedback flow | Submission must remain server-derived; historical attempts/snapshots stay immutable; closed learner cannot request feedback |
| `src/components/StkCheckout.tsx` | Creates payment through the current checkout invocation path | Confirm Edge Function contract and pending payment lifecycle before closure; do not clear payer identity while a callback is unresolved |
| `src/components/LearningManager.tsx` | Admin edits course/module/lesson metadata and uploads to `academy-private`; writes lesson `resource_path` | Course-owned lesson files are not learner artifacts; preserve them and keep admin-only upload policy |
| `src/App.tsx` | Loads profiles/roles, performs admin course management, reads answer-key presence and updates profile | Admin role/profile handling is separate from learner closure; answer-key table grants/policies require independent least-privilege validation |

### Specific cross-system blockers from the call paths

1. `AdminWorkspace.tsx` marks a payment verified and then separately upserts enrolment. A failure between these operations can leave a verified payment without its expected enrolment. Closure must block until the reconciliation is repaired; the current synthetic contract already tests this state but the live browser/Edge flow still needs a transactional or idempotent reconciliation design.
2. Several admin screens join learner records to `profiles` by Auth UUID. These joins must be replaced with a deliberately neutral retained-subject label; do not retain the full profile just to keep admin screens rendering.
3. Learner upserts depend on current unique constraints (`user_id,day_id`, `user_id,lesson_id`, `user_id,week_start`, `course_id,user_id`, and `user_id`). Migration and frontend conflict targets must be released together.
4. `StudentLearning.tsx` creates signed URLs from the private bucket. A subject-aware database policy alone does not prove Storage object authorization; test the signed URL creation and expiry path after closure.
5. The public certificate verification component must be updated with the RPC to avoid expecting or displaying `learner_name`.

This source review is a static call-path inventory, not browser QA. It does not prove every dynamic branch, Edge Function or external integration has been inspected. No frontend source code was changed in this step.


## 11. Policy-by-policy migration matrix — grouped by live predicate family

The live catalog contains 71 public policies across 27 RLS-enabled tables. The complete current predicate inventory was inspected in read-only catalog queries. The migration contract must account for these specific policy families:

| Table(s) | Current policy behaviour | Required retained-subject replacement |
|---|---|---|
| `academy_community_posts`, `academy_community_replies` | Authenticated enrolled learners insert own pending content; authenticated users read approved content plus own pending content; authors delete own pending content; admins moderate | Neutralise closed author attribution; preserve approved thread content only after redaction; preserve pending moderation state as justified; admin/moderator access separated |
| `academy_community_reports` | Reporter inserts/reads own reports; admins read/update all | Reporter identity detached/redacted; report detail minimised; moderator role gets only moderation scope |
| `ai_challenge_certificate_reviews` | Learner reads own review; admin manages all; reviewer ID stored separately | Learner subject key and neutral admin display; staff reviewer attribution remains separate |
| `ai_challenge_daily_work`, `ai_challenge_enrollments`, `ai_challenge_progress` | Learner CRUD own rows by `user_id`; admin reads all progress/enrolments | Active-subject predicates; closed subject invisible; admin reports use retained-subject key |
| `ai_challenge_days` | Authenticated users read published days; admin manages content | No learner identity change needed; preserve published content |
| `certificates` | Learner reads own certificates; admin manages all | Active-subject learner read; controlled admin verification; public RPC remains separate and privacy-minimal |
| `course_enrollments` | Learner reads own; admin manages all | Active subject owns current enrolment; closed history retained but not learner-readable |
| `course_lessons`, `course_modules`, `course_quizzes`, `quiz_questions` | Admin manages content; enrolled active/completed learners read; preview lesson/module path also exposes limited published curriculum | Preserve content policy; replace enrolment join owner with active retained subject; test preview function and published course path |
| `courses` | Public reads published; enrolled learners read enrolled courses; admin manages all | Keep public published-course read; subject-aware enrolment policy; do not make private learner data public |
| `learner_portfolio_items` | Learner inserts/reads/deletes own rows | Retained subject with redacted metadata; no learner access after closure |
| `learner_reader_data` | Learner inserts/reads/updates own row | Subject-based PK and active-only policy; JSON fields separately redacted |
| `learner_weekly_missions` | Learner inserts/reads/updates own rows | Subject/week uniqueness and active-only policy |
| `lesson_progress` | Learner inserts/reads/updates own rows for active/completed enrolment; admin reads all | Subject-based progress ownership; closed subject cannot read/write; prevent redaction updates from invoking certificate triggers |
| `live_sessions` | Admin manages; enrolled learners read course sessions | Keep creator attribution separate; learner read via active subject enrolment |
| `payments` | Learner inserts only pending payment matching published course and price; reads own payments; admin manages all | Finance reviewer scope separated from learner; closure waits for callback and enrolment reconciliation; closed subjects cannot read payment data |
| `profiles` | Learner reads/updates own profile; admin reads all profiles | Remove closed learner profile; admin reporting must not rely on profile joins |
| `project_reviews` | Learner reads review through own submission; admin manages all | Preserve score evidence with subject key; reviewer is a staff identity and separate blocker |
| `project_submissions` | Learner inserts only own submission for active/completed enrolment and reads own; admin reads all | Subject ownership and safe-content redaction; closed subject cannot retrieve submission/feedback |
| `quiz_answer_keys` | Admin-only ALL policy; no learner/anon row policy | Keep key access server/admin-only; never grant retained learner access |
| `quiz_attempts` | Learner reads own attempts; admin reads all; insertion occurs through RPC | Subject-aware immutable attempt history; review feedback only for active caller's own submitted attempt |
| `user_roles` | User reads own role; admin checks are embedded in many other policies | Separate role offboarding; current PK permits one role row per user; no implicit assumption of multiple role rows |

### Cross-policy implementation rules

- The retained subject ID must never be accepted from an untrusted browser as the authority for ownership. Resolve it from `auth.uid()` and active state inside a trusted policy helper/RPC.
- Any policy that joins `course_enrollments` must use the active learner's retained subject and preserve the existing status conditions (`active` or `completed`).
- Any policy that checks `user_roles.role='admin'` must continue to work for active staff, while learner closure must stop if the same Auth identity has a privileged role.
- Community policies intentionally expose approved content to authenticated users; content redaction and author neutralisation must not accidentally remove approved thread content or expose pending/reported content.
- The current preview path depends on `has_published_preview_lesson(uuid)`, a SECURITY DEFINER helper executable by anon/authenticated. Preserve only the intended public curriculum preview, not learner identity or progress.
- The current `payments` INSERT policy is a direct browser path for pending rows, while the AdminWorkspace UI separately verifies payment and upserts enrolment. The actual M-Pesa Edge Function path and the browser/admin path must be reconciled before closure design.
- Test each command separately. A SELECT-only test does not prove INSERT/UPDATE/DELETE safety.


## 12. Live M-Pesa Edge Function and payment-state reconciliation

Read-only Edge Function retrieval confirmed:
- `mpesa-stk-push` is ACTIVE version 19, JWT verification enabled.
- `mpesa-callback` is ACTIVE version 16, JWT verification disabled for the Safaricom webhook.
- The live payment table has `user_id` NOT NULL CASCADE, `course_id` NOT NULL, `amount_kes`, `status`, `learner_note`, `admin_note`, `verified_at`, nullable `verified_by`, payer phone, checkout/merchant IDs, receipt, result code/description, transaction date, raw callback JSON and environment.

### Observed callback sequence

1. STK Push validates the bearer token by calling Auth `getUser`, derives the payer's Auth UUID server-side, validates Kenyan phone, checks a published course or all-course bundle, creates a pending payment row, calls Safaricom and then saves the CheckoutRequestID.
2. The public callback looks up the payment by CheckoutRequestID and `payment_method='mpesa_stk'`. Non-zero callback results mark a pending payment rejected and store the callback payload.
3. Successful callback metadata is checked for receipt, exact amount and normalized payer phone against the pending payment.
4. If metadata mismatches, the callback stores the raw payload and a manual-review description without marking the payment verified.
5. Before granting access, the callback performs a Safaricom STK query for the CheckoutRequestID. If Safaricom confirmation is unavailable/non-successful, it leaves the payment unresolved and returns an acknowledgement or retryable error.
6. On confirmed success, it updates the payment to `verified` and stores receipt/result/transaction date/raw callback payload. It then separately upserts one or seven course enrolments. If the upsert fails, the payment remains verified and the callback returns an error intended to cause retry. A repeated callback can re-run the enrolment upsert.

### Closure-critical consequences

- **There is no explicit `enrolment_reconciled` field in the live payments table.** The closure service must derive reconciliation by checking the expected course-enrolment rows for the payment, not infer it from `status='verified'`.
- The payment update and enrolment upsert are separate network/database operations, not one SQL transaction. A verified-but-not-enrolled state is a real possible intermediate state and must block closure until the expected enrolments exist.
- The all-course bundle is encoded in `learner_note='ACADEMY_ALL_COURSES_BUNDLE_V1'`; the callback uses this marker to determine that seven enrolments are expected. Do not redact/clear this marker before callback completion and enrolment reconciliation. If it is considered an unnecessary note later, replace it with a structured non-PII transaction-kind field before removing it.
- Bundle handling uses a fixed list of seven course UUIDs and a fixed bundle amount. Reconcile these IDs and bundle definition against the current published course catalogue before any migration; do not assume a bundle is a single-course enrolment.
- Raw callback JSON and `mpesa_phone_number` are PII-bearing fields. Redact only after the payment is fully settled/reconciled and after the finance retention allow-list is approved. Receipt, amount, course, payment status and transaction timestamp may be legitimate evidence, subject to qualified review.
- The database trigger `enforce_mpesa_stk_verification()` checks that an STK payment marked verified has `mpesa_result_code=0` and a nonblank receipt. It does not itself validate amount, phone or enrolment; those checks reside in the Edge Function and must be covered by integration tests.
- Callback `verify_jwt=false` is expected for the provider webhook. Do not turn JWT verification on without changing Safaricom's callback integration. The callback's protection relies on matching a pending checkout request and confirming the transaction with Safaricom before verification; preserve that verification gate.
- The current browser admin payment path also separately updates payment status and upserts enrolment. Reconcile this manual/admin path with the callback's retry contract so a closure check sees a consistent expected-enrolment set.

### Required tests before implementation

1. Model single-course and seven-course bundle payments separately, including callback retry after payment verification but before enrolment upsert.
2. Assert that closure blocks while CheckoutRequestID exists and payment remains pending/manual-review/unresolved.
3. Assert that closure blocks verified payments missing any expected bundle enrolment.
4. Assert that callback retry after closure has begun cannot recreate enrolments or reattach identity; closure must not begin until callback lifecycle is quiescent.
5. Assert that the bundle classification marker survives until reconciliation; later redaction must preserve an approved structured transaction type.
6. Test duplicate callback delivery, amount/phone/receipt mismatch, Safaricom query timeout/non-success and callback arriving after manual payment review.


### Bundle catalogue reconciliation

A separate read-only lookup confirmed that all seven hard-coded course IDs in the active `mpesa-stk-push` v19 / `mpesa-callback` v16 bundle list currently exist and are published. They map to the current seven published course catalogue entries. The callback's seven-course expectation is therefore grounded in the current catalogue snapshot, not a hypothetical list. Recheck IDs/status immediately before any future migration because course publication and bundle composition can change.


## 13. SECURITY DEFINER, certificate issuance and trigger side-effect audit

A read-only catalog inspection enumerated every current public SECURITY DEFINER function, its ACL, and effective EXECUTE access for `anon`, `authenticated` and `service_role`.

### Live function privilege inventory

| Function | Anon | Authenticated | Service role | Required handling |
|---|---:|---:|---:|---|
| `check_course_certificate_eligibility_trigger()` | No | No | Yes | Trigger-only internal execution |
| `enforce_course_certificate_eligibility()` | No | No | Yes | Trigger-only internal execution |
| `get_certificate_eligibility(uuid,uuid)` | No | Yes | Yes | Verify caller is self or admin; do not trust browser-supplied subject |
| `handle_new_academy_user()` | No | No | Yes | Auth signup trigger; closure must not invoke profile/role recreation |
| `has_published_preview_lesson(uuid)` | Yes | Yes | Yes | Public curriculum-preview-only helper; keep output non-sensitive |
| `issue_course_certificate_if_eligible(uuid,uuid)` | No | No | Yes | Internal issuer; never expose to learner or anon |
| `issue_course_certificate(uuid,uuid)` | No | Yes | Yes | Function checks caller's admin role; keep server-side admin guard |
| `submit_course_quiz(uuid,jsonb)` | No | Yes | Yes | Authenticated RPC; enforce active subject/enrolment and attempt constraints |
| `verify_course_certificate(text)` | Yes | Yes | Yes | Public response currently includes learner name; redesign to privacy-minimal output |

### Certificate issuance defects and closure interaction

1. `check_course_certificate_eligibility_trigger()` runs after INSERT or UPDATE on `lesson_progress`, and after INSERT/UPDATE of project reviews. It calls the automatic issuer using the current Auth UUID.
2. The automatic issuer `issue_course_certificate_if_eligible(uuid,uuid)` hard-codes exactly nine modules and nine quiz-bearing/passed modules (positions 1–9). The current Academy course structure includes programmes with more modules; this is a legacy assumption and must be reconciled before claiming reliable automatic issuance.
3. The manual eligibility function `get_certificate_eligibility(uuid,uuid)` counts all course lessons and all published quizzes, checks a latest project review, and allows another learner's ID only when the caller has an admin role. It returns the supplied user ID in its JSON response.
4. The manual issuer `issue_course_certificate(uuid,uuid)` checks admin role before issuing, then invokes the eligibility function. It has a distinct eligibility contract from the automatic trigger.
5. The certificate BEFORE INSERT trigger `enforce_course_certificate_eligibility()` independently rechecks enrolment, all lessons, published quiz passes and capstone pass/safety score. It must be reconciled with both issuer paths.
6. Closure/anonymisation that UPDATEs `lesson_progress` can fire the AFTER UPDATE trigger and invoke automatic issuance. A closure migration must not update these rows through the normal learner-progress trigger path without a tested suppression/guard strategy.
7. Certificate verification currently joins `certificates` to `profiles` and returns `learner_name`. This conflicts with profile deletion and the approved minimisation policy. Public verification should return only validity, certificate code, course title and issue date (plus a revocation/status field if later implemented), not learner name, email, Auth ID, retained-subject ID or file path.
8. The current `submit_course_quiz(uuid,jsonb)` SECURITY DEFINER RPC uses `auth.uid()`, checks published quiz and active/completed enrolment, enforces attempt limit, calculates score from private answer keys and inserts the attempt. The retained-subject implementation must resolve ownership server-side, not accept a caller-selected retained subject.
9. `has_published_preview_lesson(uuid)` is executable by anon and authenticated. Its query only checks published course and preview lesson existence; preserve that limited public preview contract without exposing learner progress.

### Trigger inventory

Current non-internal public triggers found:
- `certificates`: BEFORE INSERT certificate eligibility enforcement.
- `lesson_progress`: AFTER INSERT OR UPDATE automatic certificate issuance.
- `payments`: BEFORE INSERT OR UPDATE OF status/payment_method/M-Pesa result/receipt verification enforcement.
- `project_reviews`: AFTER INSERT OR UPDATE automatic certificate issuance.
- `project_submissions`: AFTER INSERT automatic certificate issuance.
- `quiz_attempts`: AFTER INSERT automatic certificate issuance.

All closure-time writes to these tables must be evaluated for trigger side effects. In particular, avoid firing certificate triggers during identity detachment/redaction, and avoid rewriting payment verification fields while minimising PII.

### Required release gates

- Unify manual and automatic certificate eligibility into one authoritative ruleset, with an explicit course-version/module completion policy rather than a fixed nine-module constant.
- Test that anonymising learner progress cannot create, duplicate, revoke or mutate a certificate.
- Ensure closure preserves issued certificate code, course, issue date and verification history.
- Replace public learner-name verification output with the approved privacy-minimal response and regression-test anon/authenticated callers.
- Reconcile the three certificate paths (automatic issuer, manual issuer, BEFORE INSERT validator) so they cannot disagree on a learner's eligibility.
- Review every SECURITY DEFINER function's search_path, caller identity checks, default EXECUTE grants and internal-only usage before migration.
- Do not change live functions or triggers until the disposable integration suite passes and the user explicitly approves a production change.


### Live published-course module-count evidence

A read-only aggregate of the seven currently published courses confirms the legacy automatic issuer's fixed nine-module rule is not compatible with the current catalogue:

| Published course | Modules | Lessons | Published quiz modules |
|---|---:|---:|---:|
| AI for Entrepreneurs and SMEs | 7 | 21 | 7 |
| AI for Productivity and Professional Work | 7 | 21 | 7 |
| AI Skills for Everyday Life, Work & Business | 10 | 45 | 10 |
| AI-Powered Digital Marketing for Small Businesses | 7 | 21 | 7 |
| Build Websites with AI: From Idea to Launch | 7 | 21 | 7 |
| ChatGPT Mastery for Kenyan Small Business Owners | 9 | 18 | 9 |
| Prompt Engineering Masterclass | 7 | 21 | 7 |

Consequences:
- For six of the seven published courses, the automatic issuer's requirement `module_count = 9` means it will not issue a certificate even if the learner completed the programme's actual published requirements.
- For AI Skills, it checks positions 1–9 and expects exactly nine modules, while the published course has ten modules. It can fail to recognise the actual tenth module and its assessment as part of the required completion contract.
- ChatGPT Mastery is the only currently published course whose module count matches the legacy constant; that does not prove all other eligibility logic is correct.
- The manual eligibility RPC and BEFORE INSERT trigger are closer to course-structure-independent checks but still need a shared versioned requirement contract and concurrency tests.
- The corrected design should derive required lessons/quizzes/capstone from an immutable course-version completion specification, not a hard-coded number or mutable live catalogue alone.


## 14. Full frontend source call-path audit

All 26 TypeScript/TSX/JS source files in the current repository tree were inspected for Supabase table, RPC, Auth, and Storage access. The source audit confirms the following migration dependencies:

| Component | Live call path | Closure/migration requirement |
|---|---|---|
| `App.tsx` | Session bootstrap; profile and role lookup; admin course/profile management; direct course, module, lesson, quiz and answer-key queries; profile updates; sign-out | Admin data access must remain role-scoped; learner profile joins become optional; preserve course content and assessment IDs; do not broaden learner data visibility. |
| `StudentLearning.tsx` | Reader data; enrolments; courses; lesson progress; sessions; certificates; payments; profile; curriculum; signed URLs for `academy-private`; eligibility RPC; lesson-progress upsert | Replace user ownership with active retained subject; preserve progress and certificate access; prevent closure from triggering certificate issuance; private resources remain enrollment-gated. |
| `QuizPlayer.tsx` | Published quizzes/questions; attempt history; `submit_course_quiz`; `get_quiz_attempt_feedback` | Attempts and snapshots remain subject-owned; quiz submission binds to `auth.uid()`; answer keys stay private; feedback only for caller's own submitted attempt. |
| `AIChallenge.tsx` | Challenge enrolment, progress, daily work and free-text reflections | Migrate ownership; redact reflection text; retain completion and correctness evidence. |
| `AdminChallengeManager.tsx` | All challenge enrolments/progress; profiles; certificate reviews; reviewer identity and review notes | Staff/admin-only views; redact learner free text; keep reviewer attribution separate from learner identity. |
| `AdminWorkspace.tsx` | Payments, live sessions, certificates; eligibility and issuance RPCs; direct payment status update then separate enrolment upsert | Closure waits for payment and enrolment reconciliation; preserve finance-only access; certificate functions must be unified. |
| `StkCheckout.tsx` | Calls `mpesa-stk-push`, polls payment status and invokes `onPaid` | Keep provider callback lifecycle quiescent before closure; do not trust frontend polling as proof of enrolment reconciliation. |
| `EnrollmentManager.tsx` | Direct course-enrolment upsert on `(course_id,user_id)` | Replace conflict key with active retained-subject key without changing existing enrolment history. |
| `FinalProjectSubmission.tsx` | Reads latest submission/review; inserts capstone free-text fields and output link | Retain score/assessment evidence; redact learner free text and external identifiers per approved schedule. |
| `ProjectReviewManager.tsx` | Loads submissions, joins profiles, loads reviews; writes `reviewer_id` and review feedback | Learner display cannot depend on profile after closure; reviewer is staff attribution and a closure blocker; retain scores and rubric evidence. |
| `CommunityHub.tsx` | Posts, replies, reports; pending/approved moderation; direct author user IDs | Redact personal free text and reporter identifiers; preserve approved content only under moderation policy; keep pending/reported visibility restricted. |
| `LearnerGrowthHub.tsx` | Portfolio title/skill/outcome; weekly mission; learner-owned delete | Keep non-identifying completion metadata; redact personal portfolio text; use retained-subject uniqueness. |
| `LearningManager.tsx` | Curriculum CRUD/reorder; uploads to private Storage; lesson `resource_path`; delete empty modules | Maintain private bucket policies and file ownership; course content deletion must not cascade retained learning/assessment history. |
| `CertificateVerification.tsx` | Public `verify_course_certificate` RPC | Keep privacy-minimal verification and certificate continuity independent of profiles. |
| `AssessmentManager.tsx` | Quiz CRUD, question edits, versioning and publication RPCs | Keep version history immutable and maintain answer-key separation. |

Other inspected source files with no direct Supabase/Auth/Storage call sites in the searched patterns: `CourseResourceHub.tsx`, `LearnerResourceLibrary.tsx`, `LearningPathFinder.tsx`, `LessonPractice.tsx`, `MarketingPages.tsx`, `PublicFooter.tsx`, `publicCurriculum.ts`, `supabase.ts`, `main.tsx`, `vite-env.d.ts`, and `vite.config.ts`.

### Cross-cutting findings

- Profile joins are used by the admin challenge and project-review screens. They must become optional/neutral for closed learner records; staff reviewer identity must remain a distinct protected reference.
- Several learner-facing components still send `user_id` directly. Ownership must be resolved server-side from `auth.uid()` and active retained-subject state, never accepted from a caller-supplied retained-subject ID.
- The learner progress upsert fires the live automatic certificate trigger. Closure-time redaction needs a safe guard or a migration strategy that avoids firing that trigger.
- `LearningManager` only permits deleting empty modules at the UI layer, but database cascade relationships still need backend protection against direct or future deletes that could destroy retained attempts/progress.
- The M-Pesa admin UI verifies payment and upserts enrolment in two requests; the Edge Function callback does the same after Safaricom confirmation. Both paths require a reconciliation gate before closure.
- Admin and moderation screens load learner-linked datasets. The redesigned policies must preserve staff workflows without giving finance reviewers, moderators or ordinary admins unnecessary access to all retained free-text or payment fields.

This is a static source call-path inventory of the repository's 26 current code files. It is not a browser end-to-end test, nor does it replace runtime RLS/role tests against a disposable production-shaped database.


## 15. Exact Auth FK and retained-history cascade map

A fresh read-only catalog query enumerated all 32 foreign keys referencing `auth.users` and all 18 public-to-public foreign keys. The 22 application Auth references are:

| Table.column | ON DELETE | Closure implication |
|---|---|---|
| `academy_community_posts.user_id` | CASCADE | Approved content/report threads would be lost unless author ownership is detached first. |
| `academy_community_replies.user_id` | CASCADE | Replies would be lost; redact/neutralise author before Auth deletion. |
| `academy_community_reports.reporter_id` | CASCADE | Reports would be lost; preserve only approved moderation evidence and redact reporter identity. |
| `ai_challenge_certificate_reviews.user_id` | CASCADE | Learner review history would be lost. |
| `ai_challenge_certificate_reviews.reviewed_by` | SET NULL | Staff reviewer identity can detach, but staff audit policy must be considered. |
| `ai_challenge_daily_work.user_id` | CASCADE | Daily completion/reflection history would be lost. |
| `ai_challenge_enrollments.user_id` | CASCADE | Challenge enrolment/completion history would be lost. |
| `ai_challenge_progress.user_id` | CASCADE | Challenge progress would be lost. |
| `certificates.user_id` | CASCADE | Issued certificates would be deleted; this is a critical conflict with certificate retention. |
| `course_enrollments.user_id` | CASCADE | Paid/current enrolments and learning history would be lost. |
| `learner_portfolio_items.user_id` | CASCADE | Portfolio evidence would be lost. |
| `learner_reader_data.user_id` | CASCADE | Reader preferences, bookmarks and progress would be lost. |
| `learner_weekly_missions.user_id` | CASCADE | Weekly completion history would be lost. |
| `lesson_progress.user_id` | CASCADE | Lesson completion evidence would be lost. |
| `live_sessions.created_by` | SET NULL | Session creator attribution detaches; retain the session itself. |
| `payments.user_id` | CASCADE | Financial evidence would be deleted; must be retained and detached only after reconciliation and approved retention review. |
| `payments.verified_by` | SET NULL | Staff verifier attribution detaches; retain verified payment evidence. |
| `profiles.id` | CASCADE | Profile removal is expected, but no retained workflow may depend on this join. |
| `project_reviews.reviewer_id` | NO ACTION | Staff reviewer deletion is blocked while reviews reference them; requires separate staff offboarding. |
| `project_submissions.user_id` | CASCADE | Capstone submissions would be lost. |
| `quiz_attempts.user_id` | CASCADE | Assessment attempts and scores would be lost. |
| `user_roles.user_id` | CASCADE | Role rows are removed; privileged staff roles must block learner account closure until separately offboarded. |

The remaining ten Auth references are in Supabase-managed `auth` tables and follow Supabase's own Auth lifecycle; do not rewrite them as application migration targets.

### Public-to-public cascades that can independently destroy academic history

The live public FK map also confirms these delete chains:

- `courses` → `course_modules` → `course_lessons` → `lesson_progress` (CASCADE).
- `courses` → `course_modules` → `course_quizzes` → `quiz_questions` → `quiz_answer_keys` (CASCADE), and `course_quizzes` → `quiz_attempts` (CASCADE).
- `courses` → `course_enrollments`, `certificates`, `project_submissions` → `project_reviews`, and `live_sessions` (CASCADE).
- `ai_challenge_days` → daily work and challenge progress (CASCADE).
- Community posts → replies and reports; replies → reports (CASCADE).
- `payments.course_id` is RESTRICT, so payment rows can block course deletion.

This creates a second retention hazard independent of account closure: deleting or replacing a course, module, lesson, quiz, challenge day, post or submission can erase dependent learner evidence. Course/module/lesson/quiz/challenge content must be archived/versioned rather than hard-deleted once learner activity exists. Any exception needs an explicit reviewed retention and data-correction procedure.

### Mandatory migration ordering

1. Create retained-subject ownership and backfill all 18 CASCADE learner-owned application relationships while identities still exist.
2. Reconcile payments and all expected enrolments; preserve payment evidence and bundle classification.
3. Move certificates, quiz attempts, lesson progress, capstone submissions/reviews, AI challenge history and community/portfolio records to retained-subject keys.
4. Separate staff reviewer/verifier/creator attribution from learner ownership and block closure for privileged identities.
5. Replace profile joins and Auth-dependent RLS/Storage predicates.
6. Prove every retained row survives synthetic Auth deletion and remains inaccessible to other learners.
7. Only then may the closure service detach identity and request Auth deletion. No production DDL is authorised by this design document.


## 16. Content archive is a separate retention control

The live public FK inventory shows that course/module/lesson/quiz/question deletion can cascade into enrolments, certificates, lesson progress, quiz attempts, answer keys, capstone submissions/reviews and live sessions. AI challenge day deletion can cascade into daily work and progress; community post/reply deletion can cascade into replies and reports. These are not fixed by account-closure subject ownership alone.

The new synthetic contract under `scripts/qa/fixtures/academy_content_archive_schema.sql` and `scripts/qa/tests/academy_content_archive_retention.sql` models RESTRICT relationships for historical content and requires archive-state updates rather than hard deletes when evidence exists. Its CI workflow tests PostgreSQL 16/17. It is a desired safety contract, not a production FK migration. The live frontend currently limits module deletion to empty modules, but backend cascade rules still need a separately reviewed migration and administrative archive workflow.
