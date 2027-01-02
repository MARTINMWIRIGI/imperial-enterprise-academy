# Certificate eligibility contract — review draft

**Status:** design and disposable-test proposal only. No production function, trigger, certificate table, or learner record has been changed.

## Why this is required

The live automatic issuance function `issue_course_certificate_if_eligible` hard-codes exactly nine modules and quiz positions 1–9. The current Academy catalogue includes courses with seven and ten modules. The existing manual eligibility RPC is more structure-independent, but its criteria are not identical to automatic issuance or the insert-time certificate guard. These paths can disagree.

## Proposed single eligibility contract

A learner is eligible only when all of the following are true:

1. They have an active or completed enrolment in the course.
2. The course contains at least one lesson and every lesson is marked complete for that learner.
3. Every currently published assessment in the course has at least one passing attempt by that learner. Draft and retired assessments do not count.
4. The learner's latest capstone submission has a review marked passed and a safety score of at least 12.
5. Issuance is idempotent: an existing certificate for the same learner/course is returned or left unchanged, never duplicated.

No fixed module count, module position, or “one quiz per module” requirement is imposed. Courses with 7, 9, or 10 modules follow the same rule. A course with no published quizzes is vacuously complete on the assessment condition, provided the other conditions are met; this needs product-owner confirmation because current catalogue data should ordinarily contain assessments.

## Deliberate policy questions before production implementation

- Should the latest capstone submission control eligibility even if an earlier submission passed and the latest one failed? Proposed: yes, matching the automatic path's latest-submission intent.
- Should safety score >=12 be mandatory? Proposed: yes, matching the existing database insert guard and automatic path.
- Should a course with zero published quizzes be eligible on the assessment condition? Proposed: yes, unless product policy explicitly requires at least one assessment.
- What is the approved account-erasure policy for immutable attempts and certificates? This remains a separate unresolved decision; do not silently retain or delete personal data.

## Test coverage proposal

The new isolated fixture exercises 7-, 9-, and 10-module course shapes, full lesson completion, passing every published quiz, rejection for an unpassed published quiz, and rejection when the latest capstone review fails. It tests a pure proposed eligibility predicate; it does not yet validate the live RPC/trigger/certificate issuance chain, RLS, or duplicate issuance.

## Release restrictions

Keep this document and SQL under QA/review paths. Do not apply to Supabase production, do not issue or delete certificates, do not alter Auth deletion behaviour, and do not merge/deploy until the actual function chain is reconciled, authenticated role tests pass, and the policy questions are approved.


## Live implementation comparison (read-only inspection, 2027-01-02)

The five live certificate-related functions and their trigger wiring were inspected without changing production.

### Confirmed inconsistencies

| Path | Current live behaviour | Risk |
|---|---|---|
| issue_course_certificate_if_eligible (automatic) | Requires exactly nine modules at positions 1–9, a published quiz in each, passing attempt in each, every lesson completed, and the latest submission review passed with safety score >=12. | Seven- and ten-module courses cannot satisfy the hard-coded module test. |
| get_certificate_eligibility (learner/admin read) | Counts any lesson_progress row as completed; it does not check completed_at. Uses the latest submission review, but does not require safety_score >=12. | Can report lesson completion for an incomplete progress row and can report eligible when safety threshold is not met. |
| issue_course_certificate (admin manual) | Calls the read RPC, then inserts if eligible; returns existing certificate if found. | Inherits the read RPC's incomplete-progress and missing safety-threshold checks. |
| enforce_course_certificate_eligibility (BEFORE INSERT guard) | Checks every lesson has a progress row, every published quiz has a passing attempt, and any capstone submission has a passed review with safety_score >=12. It does not restrict the review to the latest submission. | Allows issuance based on an older passing submission even if the latest submission failed; does not check completed_at. |
| check_course_certificate_eligibility_trigger | Calls the automatic function after lesson progress, quiz attempt, submission, and review events. | Trigger path inherits the automatic nine-module limitation. |

### Trigger wiring observed

- lesson_progress: AFTER INSERT and AFTER UPDATE.
- quiz_attempts: AFTER INSERT.
- project_submissions: AFTER INSERT.
- project_reviews: AFTER INSERT and AFTER UPDATE.
- certificates: BEFORE INSERT eligibility guard.

The automatic helper is idempotent through a user_id/course_id conflict guard and existing-certificate check. The manual RPC also returns an existing certificate. Concurrency/idempotency still needs a dedicated simultaneous issuance test.

### Access-control observation

The inspected learning tables have RLS enabled, but relforcerowsecurity=false. PostgreSQL reports broad table privileges for anon and authenticated on several tables (including insert/update/delete privileges inherited through grants); row access remains governed by RLS policies for non-owner roles. This is not evidence that anonymous writes succeed, but it is broader table-level privilege exposure than a least-privilege design. A dedicated role test must verify effective operations, and a separate reviewed migration should consider revoking unnecessary anon/PUBLIC table privileges without disrupting Supabase service-role or application flows.

### Required canonical behaviour before production changes

The proposed course-structure-independent contract above should be implemented once in a shared eligibility function, then used by automatic issuance, manual issuance, and the insert guard. The function must:
- count only completed lesson progress (completed_at IS NOT NULL);
- require all currently published assessments to have a passing attempt;
- apply the same latest-capstone decision and safety threshold on every path;
- remain course-structure-independent (no fixed module count/position);
- prevent duplicate issuance under concurrent trigger/manual calls.

No live function, trigger, grant, policy, table, or learner/certificate record was changed during this inspection. The proposed contract remains review-only; do not apply until policy choices and regression tests are approved.


## Issuance-chain test expansion (2027-01-02)

The disposable fixture now includes:
- A certificates table with a unique `(user_id, course_id)` constraint.
- A BEFORE INSERT guard that rejects ineligible certificates.
- One shared issuance routine with a transaction advisory lock and idempotent return of the existing certificate.
- Automatic and manual entry-point wrappers that both delegate to the same routine.
- Sequential tests asserting both entry points return the same certificate ID and exactly one row exists.
- A negative insert-guard test after the latest capstone review fails.
- A two-session concurrency test that invokes issuance simultaneously and asserts both callers receive the same certificate ID and exactly one row is persisted.

The new concurrency test is `scripts/qa/tests/certificate_issuance_concurrency.sh`; it runs in a separate disposable database on PostgreSQL 16 and 17. Workflow execution is pending at the time of this documentation update.

**Important limitation:** these are contract-level disposable tests of the proposed shared issuance design. They do not replace the live production RPC/trigger functions and do not prove the production chain is corrected. The live functions remain unchanged. Production implementation still requires approved policy decisions, full schema-specific function rewrites, and review of trigger event coverage and execution privileges.


## Production-shaped migration draft (2027-01-02)

Created `supabase/review/certificate-eligibility-unification-draft.sql`. This is still review-only and is not in the executable migrations directory. It preserves the public RPC signatures and existing trigger wiring while routing the read RPC, automatic issuer, manual issuer, and certificate insert guard through one shared eligibility predicate. The shared issuer takes a transaction advisory lock per learner/course pair and relies on the existing unique `(user_id, course_id)` constraint as a final duplicate guard. It retains existing certificate rows and does not rewrite, delete, or backfill learner records.

The draft is based on read-only inspection of the actual production definitions, table columns, unique indexes, trigger definitions, and function ACLs. It uses the real `certificates` fields (`certificate_code`, `issued_at`, etc.) and real capstone review fields. It keeps the existing public JSON eligibility keys and adds diagnostic fields for the latest capstone review. The automatic trigger dispatcher itself does not need a signature or wiring change.

### Explicit defaults represented in the draft (not yet product-approved)

- The latest capstone submission controls eligibility; a newer failed or unreviewed submission blocks future eligibility even if an older submission passed.
- The latest review must have `passed = true` and `safety_score >= 12`.
- Every currently published quiz must have a passing attempt. If a course has zero published quizzes, the assessment condition is vacuously satisfied; this should be confirmed before production release.
- Courses with at least one module require a capstone submission and review.
- An already-issued certificate is not revoked when a learner later submits a failed capstone; the read eligibility result may become false, but the historical certificate remains. A formal revocation policy is still needed before any certificate-revocation feature is built.

### Production-shaped QA added

- `scripts/qa/fixtures/certificate_production_schema.sql` models the actual production table columns and constraints used by the migration.
- `scripts/qa/tests/certificate_production_migration.sql` applies the migrated functions to the disposable schema and tests 7/9/10-module automatic issuance, manual idempotency, learner read RPC, latest-capstone handling, and the insert guard.
- `scripts/qa/tests/certificate_production_concurrency.sh` races two calls through the shared production-shaped issuer and checks for one shared certificate ID and exactly one persisted row.
- The PostgreSQL workflow now runs these checks on both PostgreSQL 16 and 17 in isolated databases.

No production migration, function replacement, trigger change, ACL change, or certificate mutation has been performed. The next gate is successful execution of the new production-shaped tests on both PostgreSQL versions, followed by an independent review of the SQL and product-policy decisions.


### Security-definer search-path hardening in review draft

The shared eligibility and issuance helpers and the preserved public RPC wrappers now pin `search_path = ''` in the review-only SQL draft. All application relations and Auth helper references are schema-qualified. This reduces object-shadowing risk in SECURITY DEFINER functions. The updated draft must pass the PostgreSQL 16/17 production-shaped integration workflow before it can be considered for independent SQL review.


## Verification follow-up — live catalogue counts and CI confirmation (2027-01-02)

A fresh read-only production aggregate confirms seven published courses: five have seven modules, ChatGPT Mastery has nine, and AI Skills has ten. The catalogue has 54 modules, 168 lessons and 54 published quizzes; each module currently has one published quiz. This confirms that the legacy exact-nine-module automatic issuer is incompatible with six of the seven current programmes.

The proposed production-shaped draft and tests have since completed successfully:
- Workflow [53224521471](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224521471): PostgreSQL 16 and 17 both passed all integration steps, including application of this review-only SQL draft in disposable databases, 7/9/10-module automatic issuance, manual RPC idempotency, learner eligibility reads, INSERT guard, concurrency and assessment-history safeguards.
- Workflow [53224346835](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224346835): PostgreSQL 16 and 17 both passed privacy-minimal certificate verification and post-closure continuity tests.
- Workflow [53224521452](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224521452): PostgreSQL 16 and 17 both passed expanded role/Storage direct-write restriction checks.

**Interpretation:** the proposal is now disposable-test verified against the production-shaped fixture, not production approved. The live functions and triggers remain unchanged. Before production consideration, the remaining explicit policy decisions must be approved, the SQL must receive independent review, the actual live schema/ACL/trigger snapshot must be refreshed, and a staging/recovery rehearsal must pass. No production application or certificate mutation is authorised by these CI results.


## Additional live-schema edge-case review — 2027-01-02

A fresh read-only constraint/column check confirms:

- `project_reviews.submission_id` is the table primary key, so the live schema permits at most one review row per submission. The latest-submission join in the draft therefore cannot select among multiple reviews for the same submission.
- `project_submissions.submitted_at` and `created_at` are both NOT NULL, with `submitted_at DEFAULT now()`. The draft's descending ordering by `submitted_at`, then `created_at`, then submission ID has no NULLS-FIRST ambiguity on the live schema.
- All seven currently published courses have at least one published quiz (indeed, one per module), so the draft's vacuous zero-quiz condition does not make any current course eligible incorrectly.

**Recommended product rule for future catalogue safety:** require at least one published assessment for a course to qualify for certification, unless the course owner explicitly designates a formally assessed alternative. The current draft deliberately leaves zero-quiz courses vacuously complete; do not change this behaviour in production until the product owner approves the rule. Add a regression case for a zero-quiz course before any policy change.

No production function, trigger, constraint, table, grant, policy, certificate or learner record was changed during this follow-up.


## PostgreSQL 16/17 workflow wired and verified — 2 January 2027

A dedicated GitHub Actions workflow is now committed at `.github/workflows/certificate-eligibility-postgres-test.yml`. It applies the review-only SQL draft only to disposable PostgreSQL service containers, then runs the production-shaped trigger/RPC test and simultaneous issuance race test.

- Workflow [53289915764](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289915764) completed successfully on both PostgreSQL 16 and 17.
- Both versions built the production-shaped fixture, applied `supabase/review/certificate-eligibility-unification-draft.sql`, passed 7/9/10-module automatic trigger issuance, manual idempotency, learner eligibility read, latest-failed-capstone rejection and insert-guard tests, and passed the two-session concurrent issuance test.
- The workflow is now path-triggered on relevant SQL, fixture, test and workflow changes, with manual dispatch also enabled.

**What this establishes:** the proposed SQL compiles and behaves as expected against the production-shaped disposable fixture on two PostgreSQL major versions, including trigger and concurrency paths.

**What it does not establish:** parity with every live production table constraint, RLS policy, grant, trigger, function owner, or application call path; it is not a staging rehearsal or production validation. The SQL remains in `supabase/review/` and has not been applied to Supabase. The product-owner decision on whether at least one published assessment must be required remains open, as does independent SQL review and the account-erasure retention design.
