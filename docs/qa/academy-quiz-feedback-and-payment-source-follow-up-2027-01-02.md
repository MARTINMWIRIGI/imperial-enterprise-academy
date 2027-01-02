# Academy quiz-feedback and payment-source follow-up — 2027-01-02

## Scope and safety

Review-only follow-up on branch `academy/course-excellence-phase-1`. No production database writes, migrations, Edge Function deployments, learner/payment row reads, merges, or production deploys were performed. Supabase Free remains the target.

## Quiz feedback contract

The branch version of `src/components/QuizPlayer.tsx` declares these client-side response types:

- `Feedback`: `attempt_id`, `score`, `passed`, and `questions`.
- Each question: `question_id`, `prompt`, `options`, `selected_option`, `correct_option`, `is_correct`, and `explanation`.

After `submit_course_quiz`, the component reloads the learner's latest attempt for that quiz and calls `get_quiz_attempt_feedback({p_attempt_id})`. A feedback error is silently ignored, so the score and attempt history can appear without the answer review.

The live production function catalogue audit found no `get_quiz_attempt_feedback` function. Repository code search also returned no indexed definition. This establishes an unresolved caller/database contract mismatch in the inspected state; it does not establish whether an unindexed or externally managed implementation exists.

### Required safe resolution

1. Confirm the authoritative attempt/question/answer-key schema and whether submitted answers are persisted. Do not infer submitted selections from current client state.
2. Define the response contract from the actual stored attempt and question records; handle deleted/retired question content without fabricating a snapshot.
3. Require a non-null authenticated caller and verify the attempt belongs to `auth.uid()`, unless a separately authorised admin path is deliberately specified.
4. Never return answer keys or explanations for another learner's attempt. Keep answer-key tables admin-only; do not grant learners direct SELECT access.
5. Decide and document whether correct answers/explanations are available immediately after submission, only after assessment retirement, or under another explicit teaching policy.
6. Test anonymous, learner A, learner B, admin, invalid/nonexistent attempt IDs, malformed records, passed and failed attempts, and attempts on retired/versioned quizzes.
7. Only then prepare a migration/RPC draft and run it against disposable PostgreSQL fixtures. Do not apply it to production as part of this audit.

## M-Pesa Edge Function source discovery

The inspected PR #31 changed-file list does not include an M-Pesa Edge Function source file. Repository code searches for `mpesa` and `mpesa-stk-push` returned no indexed matches. The attempted conventional paths `supabase/functions/mpesa-stk-push/index.ts` and `supabase/functions/mpesa-callback/index.ts` were not found.

Therefore the Edge Function implementation, callback validation, Daraja credentials handling, payment idempotency, amount/reference reconciliation, and webhook acknowledgement behaviour remain **uninspected**. The frontend caller is known to invoke `mpesa-stk-push`, but that alone is not sufficient to assess the payment implementation.

Next source-discovery requirement: locate the actual deployed Edge Function source or its separate repository, then inspect the STK initiation and callback together with payment table constraints and the frontend/admin callers. Do not print secrets or query real payment values.

## Status

- Quiz feedback caller contract: confirmed from branch source.
- Live RPC absence: confirmed by the read-only catalogue audit described in the companion caller/RPC report.
- Feedback implementation: unresolved; no production change made.
- M-Pesa Edge Function source: not located in the inspected PR file list or code-search results; implementation not audited.
- Production database: unchanged.
- Production deployment: none from this follow-up.
