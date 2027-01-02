# Account closure and retained-subject regression plan

**Date:** 2 January 2027
**Status:** Test design and fixture contract only; not an executable migration.
**Target:** Existing disposable PostgreSQL 16/17 GitHub Actions matrix.
**Production boundary:** No production SQL, learner data, Auth identity, policy, function, trigger, grant, storage object or Edge Function may be changed by this test plan.

## 1. Objective

Validate the approved policy that learner login identity can be closed while legitimate academic, payment and certificate history remains available for controlled institutional purposes, with unnecessary direct personal identifiers removed. The tests must demonstrate both retention and non-disclosure. The suite must use only synthetic users, payment references, certificates, notes, links and files.

## 2. Isolated database layout

Add a new CI database named account_closure_test, built from a dedicated fixture rather than mutating the assessment-versioning fixture. Model synthetic Auth identities and profiles, retained subjects, courses/lessons/enrolments/progress, quizzes/attempts/snapshots, AI challenge records, reader/mission/portfolio data, project submissions/reviews, community posts/replies/reports, payments, certificates, storage policy stubs and role grants.

Do not clone real production values. Fixture data should represent shapes and constraints, not actual learner details.

## 3. Role matrix

| Actor | Expected access |
|---|---|
| Anonymous | Public curriculum and privacy-minimal certificate verification only; no learner records, answer keys or payment data |
| Active learner A | Own active-subject records only |
| Active learner B | Own records only; cannot read learner A |
| Closed learner A | Cannot authenticate or retrieve retained academic, payment or answer history |
| Administrator | Explicit administrative scope; immutable-history rules still apply |
| Finance reviewer | Minimum payment evidence only; no reader notes or private assessment snapshots |
| Moderator | Community moderation/report scope only |
| Staff/reviewer | Staff attribution preserved; separate offboarding and reassignment policy |
| Service role | Explicit server operations only; no broad client-equivalent disclosure |
| Table owner / SECURITY DEFINER | Tested separately because ordinary RLS may not constrain these paths |

Every ownership-sensitive RPC must reject attempts to supply another learner's retained-subject UUID. The caller's subject must be derived from trusted server-side state.

## 4. Required scenarios

### 4.1 Successful learner closure

Create a synthetic learner with rows in every applicable retained table. Execute the proposed workflow in the disposable database and assert:
1. Auth identity and profile/access rows are removed according to the final policy.
2. An opaque random retained-subject identifier remains with state closed; no reversible Auth/email/phone mapping survives.
3. Academic rows survive with course/lesson/quiz references, scores, pass states and timestamps unchanged.
4. Attempt snapshots remain immutable and contain no profile PII.
5. Payment evidence remains only in the approved allow-list; payer phone, raw callback JSON and unnecessary free text are absent.
6. Certificate code/course/issue date remain verifiable without a profile join or unintended holder-name disclosure.
7. Learner-authored free text and external file references are redacted or sanitised.
8. Closed subjects cannot read, update, submit, download or retrieve feedback from retained records.
9. All changes are atomic: every postcondition holds or the transaction rolls back.

### 4.2 Closure must block

Each case must fail with no partial changes: pending STK push or unresolved callback; M-Pesa mismatch/manual review; uncertain Safaricom confirmation; verified payment with missing expected course/bundle enrolment; certificate investigation; mixed learner/staff/admin/moderator/finance roles; unresolved reviewer/verifier attribution; missing retained-subject mapping; unchecked certificate/project artifacts; concurrent or replayed closure.

### 4.3 Payment lifecycle

Test pending, rejected, verified, mismatch/manual-review and verified-but-not-enrolled synthetic payments independently. Verified payments must reconcile every expected enrolment before clearing payment.user_id. Pending/unresolved states block closure. Callback retries must not duplicate enrolments or reactivate a closed subject.

### 4.4 Certificate verification

Replace the current profile-dependent verification contract before closure tests. The revised public RPC must locate a certificate by normalised code and return a deliberate minimal result (validity, code, course title and issue date, subject to final policy). It must not join profiles or return learner_name by default, nor expose email, phone, Auth UUID, retained-subject UUID, file path or internal notes. Unknown codes must return a safe invalid response. Verification must continue after profile/Auth deletion and be safe for anonymous callers and malformed input. Any additional holder information requires a separate documented permission and purpose.

### 4.5 RLS and privileged-function isolation

For every retained table, assert active learner A sees only A's rows, learner B sees only B's rows, and closed subjects see none. Test SELECT/INSERT/UPDATE/DELETE separately. Verify direct writes cannot bypass closure or immutable-history guards. For every SECURITY DEFINER function, assert schema-qualified references, controlled search path, narrow EXECUTE grants, explicit actor checks, no client-supplied ownership authority and no cross-learner or answer-key disclosure. Test service role, table owner and trigger paths independently.

### 4.6 Content and artifact redaction

Seed synthetic PII markers in reader JSON, portfolio fields, AI reflections, project text/URLs, review feedback, community posts/replies/reports, payment notes/callback JSON and certificate file metadata. After closure, scan every retained text/JSON field and referenced artifact. Clearing user_id alone is not sufficient.

## 5. Schema and constraint tests

Assert retained-subject uniqueness for reader data; weekly missions by subject/week; course enrolments; lesson progress by subject/lesson; AI challenge enrolment, daily work, progress and certificate reviews; certificates by subject/course while certificate code remains globally unique. Nullable Auth references must not permit duplicate or orphan active records. Staff reviewer/verifier references must remain distinct from learner ownership.

Test FK cascades and restrictive parent-course/lesson/quiz dependencies. Learner closure must not delete shared course content, shared lesson resources, historical quiz versions or staff-authored reviews.

## 6. CI execution plan

Use the existing assessment-sql-postgres-test.yml PostgreSQL 16/17 matrix as a template. Add a separate database and dedicated fixture/test scripts; do not apply the full account-closure design to the existing assessment test database until dependencies are independently proven.

Suggested files:
- scripts/qa/fixtures/account_closure_schema.sql
- scripts/qa/tests/account_closure_retention.sql
- scripts/qa/tests/account_closure_rls.sql
- scripts/qa/tests/account_closure_payment_gates.sql
- scripts/qa/tests/account_closure_certificate_verification.sql
- scripts/qa/tests/account_closure_content_redaction.sql
- scripts/qa/tests/account_closure_concurrency.sh

CI must fail on lost retained rows, unexpected cascades, PII markers, access leaks, duplicate certificate/enrolment, missing audit evidence or non-atomic partial closure.

## 7. Release gates

Do not write a production-ready migration until every direct Auth FK and dependent child FK is represented; all RLS policies and SECURITY DEFINER grants are inventoried; certificate verification has a settled privacy contract; M-Pesa gates are tested; content/file redaction has synthetic fixtures; PostgreSQL 16 and 17 pass; frontend and storage policies share the same contract; qualified Kenyan finance/privacy review confirms retention fields and periods; staging/recovery verification is complete; and explicit production approval is obtained.

## 8. Current boundary

This document is a regression design, not a migration or approval to alter production. No live database operation is requested or authorised. Supabase Free remains the target. PR #31 remains draft and unmerged.

## 6A. Implemented synthetic learning-record slice

The first isolated learning-record regression slice is now present in:
- `scripts/qa/fixtures/account_closure_learning_records_schema.sql`
- `scripts/qa/tests/account_closure_learning_records.sql`
- `.github/workflows/account-closure-learning-records-test.yml`

It models synthetic quiz attempts with answer selections, scores, pass state, submission timestamp and immutable attempt snapshot; AI challenge enrolments; daily completion/reflection; and progress. It checks active learner A/B isolation, Auth identity detachment, preservation of academic fields and snapshots, redaction of AI reflection text, and continued denial of closed-subject history to another learner.

This fixture is a deliberately narrow contract test. It does not claim to reproduce every production column, trigger, RLS policy or frontend data path. PostgreSQL 16/17 CI results must pass before this slice is treated as verified. Remaining families (reader/weekly missions, portfolio/projects, community/moderation, staff attribution, rollback and concurrency) remain outstanding.


## 6B. Synthetic content redaction and staff-attribution slice

A second isolated fixture/test slice has been added:
- `scripts/qa/fixtures/account_closure_content_schema.sql`
- `scripts/qa/tests/account_closure_content_redaction.sql`
- `.github/workflows/account-closure-content-redaction-test.yml`

It covers reader progress/preferences versus notes/bookmarks, weekly mission completion, portfolio metadata, project submission metadata and external links, project review scores/feedback, community posts/replies/reports, and a separate staff reviewer reference. The contract preserves non-identifying progress, completion, scores, workflow/moderation states and staff attribution while redacting synthetic free-text identifiers and external links. It also checks closed-subject isolation and that a staff reviewer FK blocks staff identity deletion rather than being silently erased.

The PostgreSQL 16/17 workflow is pending verification. This fixture remains a narrow synthetic policy contract, not a complete production schema reproduction or deployable account-closure implementation.


## 6C. Synthetic atomicity, rollback and concurrency slice

Added:
- `scripts/qa/fixtures/account_closure_atomicity_schema.sql`
- `scripts/qa/tests/account_closure_atomicity.sql`
- `scripts/qa/tests/account_closure_concurrency.sh`
- `.github/workflows/account-closure-atomicity-test.yml`

The fixture models a serialized subject close using a row lock, a payment/enrolment reconciliation blocker, redaction and Auth detachment within one database statement. Tests cover:
- unresolved payment blocks closure without changing subject/payment state;
- injected failure after redaction rolls back state, Auth identity deletion and redaction;
- successful closure retains receipt/amount/status while redacting payer details;
- repeated closure is rejected;
- two concurrent requests serialize, with exactly one success and the other rejected after observing the closed state.

The workflow runs against PostgreSQL 16 and 17. Results are pending at the time of this plan update. This is a synthetic transaction contract only; it is not the production closure RPC or a concurrency guarantee for the live schema.


## 6D. Staff attribution and mixed-role blockers

The synthetic atomicity fixture now includes:
- a NOT NULL `NO ACTION` staff-reviewer FK matching the production `project_reviews.reviewer_id` deletion behaviour;
- a distinct privileged-role record for an admin identity;
- explicit preflight blockers for staff reviewer attribution and admin/staff/moderator/finance roles.

Assertions require that both cases fail before subject state, Auth identity or staff attribution changes. Learner account closure is not staff offboarding. The fixture models the policy contract; it does not reproduce or modify the production reviewer table, role table, or Auth identities.


## 6E. Synthetic role and private Storage isolation

A separate PostgreSQL 16/17 fixture now exercises:
- anon, learner A, learner B, closed subject, admin, finance reviewer, moderator, service role and table-owner execution;
- active-subject learner isolation for retained academic rows;
- separate finance-only and moderator-only visibility;
- private `academy-private` object visibility for the active learner only, with closed-subject denial;
- explicit admin reporting access and service-role/table-owner bypass behaviour.

The fixture intentionally grants table SELECT to anon while leaving RLS policies role-scoped, demonstrating that table grants and row policies are separate controls. It is synthetic policy-contract coverage and does not modify production grants, policies, Storage or objects.


## 6F. Live M-Pesa bundle reconciliation contract

The M-Pesa synthetic contract now models the live `ACADEMY_ALL_COURSES_BUNDLE_V1` marker. A verified bundle is not closure-ready until all seven expected course enrolments exist and are linked to the payment. The marker must survive payer/callback PII redaction because the live callback currently uses it to determine the expected seven-course enrolment set. The PostgreSQL 16/17 contract now tests missing-row blocking, duplicate callback upsert idempotency and marker retention after redaction. A future schema may replace it with a structured non-PII transaction-kind field, but only after callback and admin code are migrated together.


## 6G. SECURITY DEFINER and certificate-trigger regression contract

Add disposable PostgreSQL tests for the following behaviours:

1. Anon can call the preview helper only for published preview curriculum; no learner or progress data is returned.
2. Anon can verify a certificate code but receives no learner name, email, Auth UUID, retained-subject UUID or private file path.
3. Authenticated learner A cannot ask eligibility for learner B; an active admin can perform authorised administrative eligibility checks.
4. A learner cannot execute the internal automatic issuer directly; only trusted trigger/service execution can reach it.
5. A learner cannot issue certificates manually; admin issuance still checks all current course completion rules.
6. Quiz submission binds to `auth.uid()` and an active retained subject, not a client-supplied retained-subject ID; answer keys remain inaccessible.
7. Closure/redaction UPDATEs to lesson progress do not fire automatic certificate issuance.
8. Closure does not change an existing certificate code, course, issue timestamp or public verification result except removal of disallowed identity fields.
9. Automatic, manual and BEFORE INSERT certificate eligibility checks produce consistent outcomes for courses with differing module counts, including more than nine modules.
10. SECURITY DEFINER helper functions are tested as anon, authenticated learner A/B, admin, service role and table owner. Function EXECUTE ACL and table RLS are tested independently.


### 6H. Retained-history direct-write privilege contract

The role matrix now also asserts that anon, authenticated learners, admin, finance reviewer, moderator and service_role do not receive direct INSERT/UPDATE/DELETE table privileges on the synthetic retained-subject, academic, finance, community or private Storage records. Any future closure/anonymisation operation must be exposed only through a narrowly scoped, reviewed server-side workflow rather than direct client writes. This fixture intentionally models a read-only contract; production grants must be reconciled separately with legitimate active learner workflows and service operations.


### Content deletion/cascade protection added — 2 January 2027

- Fresh read-only FK inventory mapped all 22 application references to `auth.users` and 18 public-to-public relationships, including cascade chains that can destroy learner history independently of account closure.
- Added a synthetic content archive contract that blocks hard deletion of courses, modules, lessons, quizzes, questions, challenge days and community posts while retained evidence exists; archive-state updates preserve enrolments, certificates, progress, attempts, reviews, payments, sessions and moderation records.
- New PostgreSQL 16/17 workflow [53224923498](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53224923498) is queued at this update. No live FK, content record or deletion policy has been changed.


## Consolidated CI execution — 2 January 2027

The master workflow `.github/workflows/account-closure-master-regression.yml` executed the six regression families in isolated databases. GitHub Actions run [53290558591](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53290558591) completed successfully on both PostgreSQL 16 and PostgreSQL 17.

This confirms the synthetic test contract for atomicity/concurrency, certificate privacy, content redaction/staff attribution, learning-record retention, M-Pesa reconciliation and role/Storage isolation. It does not validate full production schema parity or authorise a migration. The production retained-subject design remains review-only.
