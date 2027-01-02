# Supabase privileged-function ACL and behaviour review — 2027-01-02

## Scope and safety

Read-only inspection of live PostgreSQL function definitions, function settings, and ACLs. No schema, grants, RLS policies, Auth settings, data, or application code were changed. This review is not approval to change production.

## Observed function inventory

All seven functions below are in `public` and marked `SECURITY DEFINER`. Each has `search_path=public`.

| Function | Observed EXECUTE ACL | Key behaviour / review point |
|---|---|---|
| `has_published_preview_lesson(uuid)` | postgres, anon, authenticated, service_role | Boolean existence check for a published course/module with a preview lesson. Anonymous execution appears consistent with a public preview feature, but should be confirmed against frontend call sites and expected course visibility. |
| `verify_course_certificate(text)` | postgres, anon, authenticated, service_role | Public lookup by certificate code. Returns validity, certificate code, learner name (from profile), course title, and issue date. Confirm whether public learner-name disclosure is intentional and minimal; test invalid, malformed, whitespace, case variants, and unknown codes. |
| `get_certificate_eligibility(uuid, uuid)` | postgres, authenticated, service_role | Requires non-null `auth.uid()`; permits self lookup or admin lookup using `user_roles`. Returns course and user IDs plus completion details. Test learner A/B isolation and admin behaviour. |
| `issue_course_certificate(uuid, uuid)` | postgres, authenticated, service_role | Requires signed-in admin via `user_roles`; checks eligibility and returns existing or newly issued certificate. Test non-admin rejection, cross-user admin path, duplicate/concurrent calls, and consistency with automatic issuance. |
| `submit_course_quiz(uuid, jsonb)` | postgres, authenticated, service_role | Requires sign-in and active/completed enrolment; locks quiz row; checks published status and attempt count; grades against answer keys and inserts attempt. Test malformed/extra/missing answer payloads, attempt-limit concurrency, ownership, and score integrity. |
| `check_course_certificate_eligibility_trigger()` | postgres, service_role | Trigger function; derives learner/course from the triggering row and calls automatic eligibility/issuance. Keep non-client-callable; test trigger execution and failure/rollback behaviour. |
| `issue_course_certificate_if_eligible(uuid, uuid)` | postgres, service_role | Internal automatic issuance path; checks enrolment, lesson completion, nine modules/quizzes and capstone review threshold, then inserts certificate. Reconcile its nine-module rules with the separately exposed eligibility function before any course structure changes. |

## Findings requiring deliberate decisions

1. **Public certificate verification exposes a learner name.** This is a direct output of the function, not an inference. Decide whether certificate verification should show the full profile name, a reduced/consented display name, or another identity proof. Do not change the output until the product and privacy requirements are approved.
2. **The preview helper is publicly executable.** Its current result is a boolean and is limited to published course/module preview existence. Confirm that this is the intended public surface and that callers do not treat it as an authorization substitute.
3. **The two certificate eligibility/issuance paths are not identical.** `get_certificate_eligibility` counts all published quizzes and checks the latest capstone review's `passed` value; automatic issuance additionally hard-codes modules 1–9, requires a quiz in each, and checks `safety_score >= 12`. This can produce different eligibility outcomes. Reconcile requirements and test both paths before changing course content or certificate logic.
4. **Quiz submission is privileged code.** The body contains meaningful authentication, enrolment, published-state, and attempt-limit checks. Do not revoke authenticated execution or replace it with direct table writes without a complete caller and regression review.
5. **Fixed search path is present, but is not a complete security proof.** Review object qualification, ownership checks, grants, trigger reachability, and all call sites together.

## Required next verification

- Inventory frontend, Edge Function, server, trigger, and admin call sites for each function, including RPC argument shapes.
- Run disposable-identity tests for anonymous, learner A, learner B, admin, and service role. Never use real learner accounts or production writes for these tests.
- Test certificate verification privacy and output minimisation; test invalid and unknown certificate codes.
- Test eligibility/issuance parity for courses with differing module counts, quiz publication states, and capstone review outcomes.
- Test quiz submission with malformed, missing, extra, and out-of-range answers; attempt-limit races; cross-user requests; and rollback on failure.
- Review all grants and default privileges before any proposed ACL change. Preserve intended public preview and certificate-verification behaviour.
- Keep proposed changes in disposable tests and a reviewed branch. Any production grant/function/policy change requires a separate explicit approval.

## Status

- Live function definitions and ACLs: inspected read-only.
- Frontend/Edge/server caller inventory: not yet completed.
- Disposable role-based regression tests: not yet run.
- Production changes: none.
- Supabase Free tier: retained.
