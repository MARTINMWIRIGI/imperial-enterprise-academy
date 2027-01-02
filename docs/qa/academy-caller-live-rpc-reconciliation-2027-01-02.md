# Academy caller and live-RPC reconciliation — 2027-01-02

## Status and scope

Branch-only QA documentation. Inspected current branch source for the quiz player, learner portal, certificate verification, checkout, and admin workspace; queried live Supabase function catalogue and relevant quiz RLS policies read-only. No application, database, Auth, Storage, payment, learner, merge, or deployment changes were made.

## Confirmed application call sites

| Source | Live-facing call | Observed contract / security dependency |
|---|---|---|
| `src/components/QuizPlayer.tsx` | Reads `course_quizzes`, `quiz_questions`, `quiz_attempts`; calls `submit_course_quiz(p_quiz_id,p_answers)`; then calls `get_quiz_attempt_feedback(p_attempt_id)`. | Quiz list/questions rely on published/enrolled RLS. Attempt history relies on own-attempt/admin RLS. Submission is server-scored through SECURITY DEFINER RPC. Feedback RPC requires reconciliation (see below). |
| `src/components/StudentLearning.tsx` | Auth getUser; reads/upserts `learner_reader_data`, `course_enrollments`, `lesson_progress`, `certificates`, `payments`, `profiles`; calls `get_certificate_eligibility`; creates signed URLs from `academy-private`. | Current ownership keys are Auth user IDs. Retained-subject migration must update these reads/writes and Storage authorization together. |
| `src/components/CertificateVerification.tsx` | Calls `verify_course_certificate`. | Public output contract must be privacy-minimal and consistent with product policy. |
| `src/components/StkCheckout.tsx` | Invokes `mpesa-stk-push`; reads payment rows. | Confirmed browser path invokes Edge Function; callback and service-role behaviour still require independent source/runtime review. |
| `src/components/AdminWorkspace.tsx` | Reads payments, live sessions and certificates; calls eligibility and manual issuance RPCs; updates payment verification and enrolment; creates/updates live sessions; invokes STK function. | Staff attribution and payment/enrolment reconciliation must survive account closure and must be separately authorised. |

## New live-schema reconciliation finding: quiz feedback RPC

The inspected `QuizPlayer.tsx` calls `supabase.rpc('get_quiz_attempt_feedback', { p_attempt_id: latest.id })` after a quiz submission. A read-only catalogue search across PostgreSQL schemas found no function with that name or any function name containing `feedback`. This is a source/database contract mismatch in the inspected production project.

The component suppresses the feedback error (it only stores feedback when the call succeeds), so quiz scoring/history can still appear to work while post-submission explanations remain unavailable. This finding needs an explicit decision:
- either restore/implement a feedback RPC in a review-only migration with strict owner/admin checks and no answer-key leakage, or
- remove/replace the client call and use an already-supported feedback contract.

Do not create or deploy a production RPC as part of this audit. Before designing it, inspect the full component types/UI and existing assessment feedback requirements, then add disposable tests for learner A, learner B, admin, unauthenticated caller, passed/failed attempts, and invalid attempt IDs.

## Live RLS observations for quiz reads

- `quiz_attempts` has SELECT policies for an administrator and for the learner whose `user_id = auth.uid()`.
- `quiz_questions` has SELECT policies for administrators and learners with active/completed enrolment in the relevant course and a published quiz.
- `course_quizzes` has SELECT policies for administrators and learners with active/completed enrolment in the course and a published quiz.
- `quiz_answer_keys` has an admin-only policy in the inspected policy set.

The broad `quiz_attempts` client query in QuizPlayer is therefore row-filtered by RLS for ordinary learners, but it should still be covered by role-matrix tests. Do not infer that a broad client query bypasses RLS.

## Follow-up checks required

1. Reconcile `get_quiz_attempt_feedback` with live function catalogue, migrations, and deployed application behaviour.
2. Inspect exact answer-feedback requirements and ensure no correct-answer key can be fetched before submission or by another learner.
3. Verify all call sites for `submit_course_quiz`, `get_certificate_eligibility`, `issue_course_certificate`, and `verify_course_certificate`.
4. Complete a source and deployment inventory for the `mpesa-stk-push` and `mpesa-callback` Edge Functions; the attempted guessed repository paths did not resolve, so their source was not claimed as inspected in this pass.
5. Execute role-based and end-to-end checks only in a disposable environment.
6. Keep account-closure and assessment SQL under `supabase/review/`; no production ACL, RPC, trigger, RLS, Auth, Storage, or data changes without separate explicit approval.

## Result

- Selected frontend call sites: inspected.
- Quiz RLS policies: read-only inspected.
- Feedback RPC: source call found; no matching live function found.
- Edge Function source: not inspected in this pass.
- Production changes: none.
- Supabase Free: retained.
