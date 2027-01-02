# Academy quiz scoring behaviour — source-level review

**Scope:** Published module quizzes in ChatGPT Mastery and Prompt Engineering  
**Review date:** 2027-01-01  
**Status:** Read-only source and database review. No function, quiz, question, answer-key or attempt records were changed.

## 1. Confirmed implementation

The learner quiz component `src/components/QuizPlayer.tsx` submits answers through the Supabase RPC `public.submit_course_quiz`. The SQL function:
- checks that the learner is signed in;
- checks that the quiz is published;
- checks active or completed course enrolment;
- enforces the configured attempt limit where the limit is greater than zero;
- counts the questions;
- compares submitted option indexes with the stored answer keys;
- calculates the score as `round(correct_answers / total_questions * 100)::integer`;
- sets pass status when the rounded integer score is greater than or equal to the quiz's `passing_score`;
- stores the attempt and returns score, correct count, total count, pass status and attempt counts.

The reviewed quizzes have `attempts_allowed = 0`, which this function treats as unlimited attempts.

## 2. Effect of three questions and a 70% pass mark

With three equally weighted questions:
- 0/3 = 0%;
- 1/3 = 33%;
- 2/3 = 67% after PostgreSQL rounding;
- 3/3 = 100%.

Since 67 is below 70, the learner must get 3/3 correct to pass. This is confirmed by the source-level scoring formula, not just an estimate.

## 3. Recommended assessment design

The three-question checks are short, and the 70% rule makes them all-or-nothing. The recommended improvement is to expand module quizzes to a more useful number of course-specific questions (for example, 5–8) with coverage mapped to the module outcomes.

If a three-question check is intentionally retained, the Academy should explicitly decide whether a 2/3 result should pass. A threshold of 67 would allow that under the current rounded-score implementation, but this is a policy choice and must be tested in preview before any live update.

## 4. Historical-attempt safeguards

Before any production update:
- re-read attempts for the exact quiz IDs;
- preserve old question/answer-key meaning for existing attempts;
- prefer a versioned assessment strategy where question meaning changes;
- verify score and pass behaviour for every answer combination;
- verify learner history and certificate eligibility;
- ensure the assessment admin UI cannot delete or replace questions in a way that damages historical interpretation.

## 5. Security note for separate review

The quiz submission RPC is declared `SECURITY DEFINER` with `search_path = 'public'`. The function performs authentication and enrolment checks, but its execution privileges, grants, ownership, schema exposure and RLS interactions should be included in a dedicated Supabase security review. This review made no security changes.

## 6. Current assessment data snapshot

At the time of the read-only queries:
- ChatGPT Mastery: 9 published quizzes, 27 questions, 27 answer keys, 0 attempts.
- Prompt Engineering: 7 published quizzes, 21 questions, 21 answer keys, 0 attempts.
- Every quiz in these two courses had a 70% pass threshold and unlimited attempts.

These are point-in-time results. Recheck immediately before any migration. No live assessment records were changed.