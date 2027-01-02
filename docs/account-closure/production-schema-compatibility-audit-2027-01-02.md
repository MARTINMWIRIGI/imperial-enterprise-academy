# Production schema compatibility audit — 2 January 2027

## Scope and safety

Read-only inspection of the live `imperial-enterprise-academy` Supabase project using catalog metadata only. No learner, payment, assessment, certificate, profile, or other personal row values were queried. No SQL DDL/DML, migration, policy, grant, function, storage, Auth, or Edge Function changes were made.

This is a source/design audit only. It does not authorise production changes, migrations, account deletion, merge, or deployment. Supabase Free remains the required plan.

## Findings confirmed against the current live schema

### 1. Auth-linked application records

The live schema contains 22 application foreign-key references to `auth.users(id)`. The current direct Auth delete actions are:

- 18 `ON DELETE CASCADE` references.
- 3 `ON DELETE SET NULL` references.
- 1 `NO ACTION` reference.

The 18 cascading references include core learner history and records that the approved retention policy says must survive account closure: course enrolments, lesson progress, quiz attempts, certificates, payments, challenge enrolments/progress/work, reader data, portfolio items, weekly missions, and community content/reports. The current schema therefore does not satisfy the approved retention objective if an Auth user is physically deleted.

The three SET NULL references include payment verification attribution, live-session creator attribution, and challenge-review reviewer attribution. The NO ACTION reference is `project_reviews.reviewer_id`; it can block deletion while a review still references the account.

### 2. Course and assessment dependency constraints

Course content has cascading dependencies from courses to modules, lessons and quizzes, and from quizzes to questions, answer keys and attempts. Payments restrict course deletion. These relationships reinforce the need to retain stable course and assessment identities; course cleanup or replacement must not be used as an account-closure shortcut.

The live assessment schema is still the legacy model: `course_quizzes`, `quiz_questions`, `quiz_answer_keys`, and `quiz_attempts`. The new assessment-versioning fixture is a synthetic test schema and is not proof that the versioning migration is compatible with production. The live project must not receive that migration until a complete compatibility and rollout review is approved.

### 3. RLS and privileged functions

RLS is enabled on the inspected public application tables. Existing learner-facing policies generally identify ownership through `auth.uid()` and the stored `user_id`; admin access commonly depends on `user_roles`. Any retained-history design that changes ownership references must explicitly preserve learner isolation, admin access, certificate verification, and payment auditability.

The live `submit_course_quiz`, `check_course_certificate_eligibility_trigger`, and `issue_course_certificate_if_eligible` routines are SECURITY DEFINER functions with `search_path=public`. Their use of user IDs, enrolments, attempts, project reviews, and certificate rows must be included in any future migration design and regression suite. No function definitions were changed.

## Compatibility verdict

**Not migration-ready.** A direct Auth-user deletion would cascade-delete multiple categories of protected learner history. Other references may be nulled or may block deletion. The current schema therefore cannot implement the approved retention policy merely by calling Auth deletion or anonymising a profile row.

## Required design before any migration proposal

1. Define a durable, non-login learner-subject/retention identity that can own retained academic and financial records independently of a deletable Auth login. Do not assume a placeholder Auth user is safe or supported.
2. Map every Auth-linked application FK to a retention disposition: preserve against the durable subject, pseudonymise, redact, or retain under a documented financial/certificate-verification basis.
3. Design a transactionally safe account-closure workflow covering payments, enrolments, bundles, certificates, assessment history, project reviews, challenge records, community records, storage objects, and external payment/provider references.
4. Update RLS policies, grants, SECURITY DEFINER functions, triggers, frontend/admin queries, Edge Functions, and certificate/payment verification paths consistently.
5. Add disposable synthetic regression tests proving that closure removes direct identifiers while preserving academic history, payment evidence, and certificate verification. Include rollback, retry/idempotency, partial-failure, concurrency, and Auth-deletion-blocker tests.
6. Complete a second independent schema/consumer review and obtain explicit approval before proposing any production migration.

## Assessment-versioning implications

The assessment-versioning work must remain separate from account-closure design. Before its migration can be considered, reconcile the live legacy assessment tables, constraints, indexes, policies, grants, triggers, and all consumers with the proposed versioned model. Specifically prove that existing quiz IDs, question/answer relationships, attempt history, scores, enrolments, progress, and certificates remain unchanged. Test concurrent submissions, attempt limits, scoring, invalid answer payloads, cross-family replacement, and rollback in disposable PostgreSQL only.

## Status

- Live schema inspection: completed read-only for public foreign keys, RLS policy definitions, and relevant privileged function definitions.
- Production compatibility: blockers identified; not approved for migration.
- Synthetic PostgreSQL testing: prior tests remain useful but do not substitute for production-schema compatibility.
- Production Supabase: unchanged.
- Supabase plan: Free.
- PR #31: remains draft/unmerged at the time of this audit.
