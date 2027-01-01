# Academy Assessment and Supabase Security Release-Gate Audit

**Audit date:** 1 January 2027  
**Target:** Production Supabase project for Imperial Enterprise Academy  
**Code reviewed:** `academy/course-excellence-phase-1` at the audited source snapshot  
**Scope:** Read-only database metadata/function/policy inspection, Supabase security advisors, and source inspection of `QuizPlayer.tsx` and `AssessmentManager.tsx`.  
**Production changes:** None. No functions, policies, grants, quiz rows, questions, answer keys, attempts, learner records or payment records were modified.

## 1. Executive summary

- **Answer-key exposure:** The reviewed learner path does not select answer-key rows. `quiz_answer_keys` has RLS enabled and only an administrator `ALL` policy; no learner SELECT policy was found. Its table SELECT grant to authenticated users is therefore filtered by RLS. The frontend learner component fetches question prompts/options only and submits selected option indexes to a server-side RPC.
- **Quiz submission:** `submit_course_quiz` checks a signed-in user, published quiz, active/completed course enrolment and attempt limit; it calculates the score against the database answer key and stores the attempt. It rounds the percentage to an integer before applying the pass threshold.
- **Versioning:** The current assessment schema has no quiz/question version identifier or immutable assessment snapshot. Attempts retain submitted answer indexes, score, total and pass status, but not the exact question text/options/answer-key version used at submission.
- **History deletion risk:** The admin Assessment Studio includes delete actions. Deleting a quiz cascades to its attempts; deleting a question cascades to its answer key. This conflicts with the Academy preservation requirement unless an explicit retention/archive process is added.
- **RLS:** RLS is enabled on all reviewed course/assessment/activity tables. The answer-key and learner attempt policies are appropriately restrictive by role/owner. Anonymous SELECT grants exist on some tables but no anonymous row policies were found for the assessment tables reviewed; RLS should still be tested using real anon/authenticated JWTs in a staging environment.
- **SECURITY DEFINER:** Supabase security advisors report two functions executable by anon and five executable by authenticated users. The inspected functions have explicit auth/role checks where they perform sensitive actions, or return limited public information. They still require careful grant/search-path maintenance and regression tests.
- **Auth configuration:** Supabase reports leaked-password protection is disabled. This is a real security hardening item, separate from quiz integrity.

## 2. Answer-key exposure review

### Source path

The learner `QuizPlayer` component:
1. Selects published quiz metadata from `course_quizzes`.
2. Selects only `id, quiz_id, prompt, options, position` from `quiz_questions`.
3. Selects the signed-in learner's permitted attempt history from `quiz_attempts`.
4. Calls `submit_course_quiz` with the quiz ID and the learner's selected option indexes.
5. Does not select or import `quiz_answer_keys`.

The admin `AssessmentManager` component separately writes answer keys after creating questions. Its UI describes answer keys as private and does not render the correct option/explanation in the learner component.

### Database controls observed

- RLS is enabled on `quiz_answer_keys`.
- The only policy found on `quiz_answer_keys` is an administrator-only `ALL` policy based on `user_roles.role = 'admin'`.
- There is no learner SELECT policy on `quiz_answer_keys`.
- Authenticated has table-level SELECT privilege, but RLS limits row visibility to administrators.
- The `submit_course_quiz` SECURITY DEFINER function reads the answer key internally and returns score/correct-count/pass status, not the answer key itself.
- `quiz_questions` has an enrolled-learner SELECT policy requiring a published quiz and active/completed enrolment. Admins have a separate management policy.
- `course_quizzes` has an enrolled-learner SELECT policy requiring publication and active/completed enrolment. Admins have a separate management policy.
- Anonymous SELECT grants exist on some assessment tables, but no anonymous SELECT policy was found for quiz questions, quizzes, answer keys or attempts. RLS should deny anonymous row access.

**Assessment:** No direct answer-key read path was identified in the inspected learner source or RLS policy set. This is a metadata/source review, not a live request test using separate anon, learner and admin JWTs. Add those tests to the staging release checklist.

## 3. Quiz scoring and attempt enforcement

The production RPC `public.submit_course_quiz(p_quiz_id uuid, p_answers jsonb)`:
- Rejects calls without `auth.uid()`.
- Requires the quiz to exist and be published.
- Requires an active or completed enrolment for the course containing the quiz.
- Counts prior attempts for the current user and enforces `attempts_allowed` when greater than zero; zero means unlimited.
- Counts all quiz questions and refuses an empty quiz.
- Compares submitted option indexes against the private answer-key table.
- Calculates `round(correct_answers / total_questions * 100)::integer`.
- Applies the configured passing score to that rounded integer.
- Inserts a `quiz_attempts` record and returns the score, correct count, total, pass status and attempt-limit metadata.

The quiz row is locked `FOR UPDATE` during submission, serializing concurrent submissions for that quiz while the attempt limit is checked.

### Scoring examples

| Questions | Correct | Stored percentage | Pass at 70% |
|---:|---:|---:|---|
| 3 | 2 | 67% | No |
| 3 | 3 | 100% | Yes |
| 5 | 3 | 60% | No |
| 5 | 4 | 80% | Yes |

A three-question quiz at a 70% threshold therefore requires 3/3 correct. The 70% threshold is not rounded down to 66.7%; it is rounded to 67%, which remains below 70%.

### Data integrity checks

Current read-only counts:
- 54 quizzes
- 182 questions
- 182 answer keys
- 0 questions missing an answer key
- 0 answer keys whose correct option index is outside the question's current options array
- 2 recorded quiz attempts

The database permits between 2 and 6 options per question and answer-key indexes 0–5. Current records pass the out-of-range check. The admin UI currently creates four options per question.

**Recommended improvement:** Add a staging test matrix for 2/3/4/5/6-option questions, missing/invalid submitted answers, malformed JSON, concurrent attempts and attempt limits. Do not change production scoring until expected rounding and pass semantics are explicitly approved.

## 4. Assessment versioning and historical records

The current schema contains:
- `course_quizzes`: ID, module, title, description, passing score, attempt limit, publication state, position and timestamps.
- `quiz_questions`: ID, quiz ID, prompt, options and position.
- `quiz_answer_keys`: question ID, correct option and explanation.
- `quiz_attempts`: quiz ID, user ID, submitted answer JSON, score, total questions, pass state and submission timestamp.

No quiz version column or assessment-version table was found. Quiz attempts do not store an immutable question/options/answer-key snapshot or a version ID.

Foreign-key behaviour:
- Deleting a quiz cascades to its questions and attempts.
- Deleting a question cascades to its answer key.
- Attempt answer JSON is retained only while the quiz attempt row itself remains; it does not preserve a full immutable question version.

The current admin component includes a quiz deletion action with a confirmation message that explicitly says attempts will also be deleted. It also permits question deletion. This is a direct conflict with the programme's historical-record preservation requirement.

### Required remediation design (not implemented)

1. Introduce immutable assessment versions (or an equivalent versioned quiz/question snapshot model).
2. Store the assessment version ID on every new attempt and retain a snapshot sufficient to interpret the learner's exact question text, options and answer-key semantics at submission time.
3. Publish a new version rather than editing a version already used by learners.
4. Archive/retire old versions; do not cascade-delete attempts or historical questions/keys.
5. Remove or disable destructive delete actions in the admin UI for published/attempted assessments. Provide an archive/retire action instead.
6. Preserve the two existing attempts as historical records and do not recalculate them against new keys.
7. Before migrating, test old-version attempt review, new-version enrolment, course completion/certificate eligibility and admin reporting in staging.

This requires a schema and UI design proposal, staging migration and explicit approval before production DDL or data migration.

## 5. RLS and table privilege review

RLS was confirmed enabled on the reviewed tables:
- `courses`, `course_modules`, `course_lessons`, `course_quizzes`
- `quiz_questions`, `quiz_answer_keys`, `quiz_attempts`
- `course_enrollments`, `lesson_progress`, `payments`
- `project_submissions`, `project_reviews`, `certificates`, `user_roles`

Observed learner policy patterns:
- Learners read only their own enrolments, lesson progress, payments, quiz attempts, project submissions, certificates and associated project reviews.
- Learner lesson/module/course access is based on active/completed enrolment, with published preview lessons allowed by the relevant preview rule.
- Learners can read published quiz metadata/questions only when enrolled in the associated course.
- Learners cannot read answer keys under the policies inspected.
- Admin policies use a lookup in `user_roles` for the current authenticated user with role `admin`.
- `user_roles` exposes only the current user's own role row to authenticated users; no client-side role-write policy was found in the inspected policy list.

Several tables grant broad table-level privileges to anon/authenticated roles. RLS is the effective row gate for these exposed tables. Keep this distinction explicit: a table grant is not itself proof of row exposure, and an RLS policy is not a substitute for restricting unnecessary SQL privileges. A future least-privilege pass should review and narrow grants only after verifying every client, edge-function and admin workflow that depends on them.

## 6. SECURITY DEFINER and Supabase advisor findings

The Supabase security advisor returned:
- 2 functions callable by anon as SECURITY DEFINER:
  - `has_published_preview_lesson(uuid)`
  - `verify_course_certificate(text)`
- 5 functions callable by authenticated users as SECURITY DEFINER:
  - `get_certificate_eligibility(uuid, uuid)`
  - `has_published_preview_lesson(uuid)`
  - `issue_course_certificate(uuid, uuid)`
  - `submit_course_quiz(uuid, jsonb)`
  - `verify_course_certificate(text)`
- Leaked-password protection disabled.

Reviewed behaviour:
- `submit_course_quiz` checks authentication and enrolment before writing an attempt.
- `issue_course_certificate` checks that the caller is an authenticated admin before issuing.
- `get_certificate_eligibility` checks authentication and restricts a non-admin to their own user ID.
- `has_published_preview_lesson` returns only a boolean indicating whether a module has a published preview lesson.
- `verify_course_certificate` is intentionally public and returns a limited verification response: validity, certificate code, learner display name, course title and issue date.
- Trigger-only SECURITY DEFINER functions were not granted to anon/authenticated.
- Inspected functions use explicit `public.` table references and a fixed search_path. The public schema does not grant CREATE to anon or authenticated, reducing the usual public-object shadowing risk.

**Assessment:** The two anonymous functions appear purpose-limited, and the sensitive authenticated functions contain explicit authorization checks. The advisor warnings should not be silenced blindly. Keep the public certificate-verification endpoint intentional and rate-limited/monitored; keep preview helper output minimal; regression-test authorization for certificate issuance, eligibility and quiz submission. Consider moving privileged RPCs to a non-exposed schema or narrowing execute grants only after a source-wide caller audit.

## 7. Release blockers and recommended order

1. **P0 — Preserve assessment history:** remove destructive quiz/question deletion from the admin workflow for any published or attempted assessment; introduce archive/version semantics.
2. **P0 — Version assessment content:** design immutable version snapshots and attempt-to-version linkage before replacing any production questions or keys.
3. **P1 — Prove answer-key isolation:** staging tests with anon, enrolled learner, non-enrolled learner and admin JWTs; confirm direct REST selects and RPC calls behave as expected.
4. **P1 — Score/attempt regression tests:** verify rounding, pass threshold, missing keys, option bounds, attempt limits, concurrent submits and replay behaviour.
5. **P1 — SECURITY DEFINER review:** test all five authenticated-callable and two anon-callable functions, validate grants and authorization, and document intended public endpoints.
6. **P1 — Enable leaked-password protection:** review impact and enable in Supabase Auth settings as a separate security hardening task.
7. **P2 — Least-privilege grants:** review table-level grants against actual client/edge/admin usage and reduce unnecessary privileges without breaking workflows.
8. **P2 — Live learner/admin QA:** use test accounts and no real payment; test quiz, progress, capstone and certificate flows end-to-end in a preview/staging environment.

## 8. Safety and release status

This audit was read-only. No production database writes were made. No quiz attempt, answer key, learner, enrolment, payment, submission, review or certificate was modified. PR #31 remains a draft review branch and must not be treated as a production release.

The user previously instructed that backup be skipped. No verified restorable production backup is recorded. Any future production schema or assessment migration therefore carries elevated recovery risk and must be narrowly scoped, tested and explicitly approved.


## 9. Interim Assessment Studio safeguards added to the review branch

Commit `5b3fd0b` removed quiz and question delete controls, added an admin-visible attempt count and prevented editing questions on published/attempted quizzes. Commit `c2903c6` further removed the unpublish action from published quiz rows and prevents publishing a second quiz in a module while an existing published quiz remains. Draft assessments with zero attempts can be edited and published. This intentionally conservative UI rule prevents duplicate live quizzes until a version-aware replacement workflow is implemented.

These are branch-only frontend safeguards. They do not alter production database grants or prevent direct admin REST/API mutations; database triggers and versioned RPCs remain required before release.


## 10. Additional cascade-delete risk

A read-only foreign-key inspection confirmed `course_quizzes.module_id` uses `ON DELETE CASCADE` to `course_modules`, and `quiz_attempts.quiz_id` also uses `ON DELETE CASCADE` to `course_quizzes`. This means a module deletion can transitively delete quiz attempts unless database-level protection blocks it. The final protection design now requires testing and preventing both direct quiz deletion and parent-module cascade deletion for attempted/published assessments. No deletion was performed.
