# Assessment Versioning and Historical-Record Protection Design

**Status:** Proposed implementation design; database migration not applied.  
**Date:** 1 January 2027  
**Branch:** `academy/course-excellence-phase-1`

## 1. Objective

Make every published or attempted quiz an immutable assessment version. A learner attempt must remain interpretable against the exact questions, options, answer-key semantics and pass criteria that existed when submitted.

Non-negotiable safeguards:
- Preserve all existing quiz, question, answer-key and attempt IDs.
- Preserve the two recorded attempts and their stored scores/results.
- Never recalculate historical attempts against replacement keys.
- Prevent deletion or mutation of published/attempted assessments at database level.
- Allow new versions without modifying old versions.
- Keep answer keys private.
- Do not change scoring or pass thresholds as part of versioning.

## 2. Recommended data model

Use the existing `course_quizzes` row as the immutable version identity. Each new version receives a new quiz UUID. Attempts continue to reference the quiz UUID they actually took.

Add these fields to `course_quizzes`:
- `assessment_family_id uuid not null`: stable family ID shared by all versions. Backfill existing rows with their own quiz ID.
- `version_number integer not null default 1`: monotonically increasing version number within a family.
- `supersedes_quiz_id uuid null`: immediate predecessor, FK to `course_quizzes.id`.
- `published_at timestamptz null`: first publication time, set once and never cleared.
- `retired_at timestamptz null`: retirement time; retirement never deletes records.

Add unique (`assessment_family_id`, `version_number`), a check that version_number >= 1, and validation that a predecessor belongs to the same family and has a lower version number.

Initial version: version 1, family ID equal to its own quiz ID. A revision gets a new quiz UUID, same family ID, version number +1, and `supersedes_quiz_id` pointing to its predecessor. It receives newly generated question and answer-key UUIDs. Historical quiz/question/key IDs are never reused.

The existing quiz UUID is the attempt's version reference, so no separate version foreign key is required.

## 3. Attempt snapshot

Create a separate `quiz_attempt_snapshots` table with one row per new attempt, linked by a unique FK to `quiz_attempts.id`. Store the snapshot JSONB in that table, not on `quiz_attempts`, because learners can read their own attempt rows and PostgreSQL RLS does not provide column-level secrecy. The snapshot table must have RLS enabled, no learner SELECT policy, and an admin-only SELECT policy. The submission RPC should populate it transactionally with:
- quiz title, description, passing score, attempt policy and version identifiers;
- question IDs, prompt, ordered options and position;
- correct option and explanation, stored only in an admin-protected snapshot;
- publication/version metadata.

Never expose the answer-bearing snapshot to learners. If learners need post-attempt review, provide a separate learner-safe view/RPC that omits answer keys and explanations or returns only an approved correctness signal.

Existing attempts cannot be reconstructed with certainty if question content has changed since they were taken. Do not create snapshot rows for existing attempts unless the exact historical content is independently verified. Preserve stored score, submitted answers and timestamp. Do not fabricate historical snapshots.

## 4. Database enforcement

Client-side controls are not a security boundary. Implement these rules through reviewed database triggers and admin-only RPCs after staging validation.

**Quiz rows**
- Set published_at once on first publication; never clear it.
- Reject changes to title, description, pass mark, attempt limit, module, position and version metadata after first publication or any attempt.
- Permit only admin-authorized publication/unpublication and retirement state transitions.
- Reject deletion of any ever-published or attempted quiz. Prefer archive/retire for all quiz rows.

**Questions**
- Reject insert, update and delete when the parent quiz has ever been published or has attempts.
- When quiz_id changes, validate both old and new parent quizzes.

**Answer keys**
- Reject insert, update and delete when the associated quiz has ever been published or has attempts.
- Keep SELECT restricted to admins.
- Verify no learner RPC or edge function returns answer keys.

**Atomicity**
- Create question and answer key in one admin-only transaction/RPC; avoid the current two-step client insert and compensating delete.
- Publish only when the quiz meets the required question count and every question has exactly one valid answer key.
- Preserve the existing row lock and attempt-limit enforcement in the submit RPC.

## 5. Admin workflow

1. Show assessment family, versions, publication/retirement status and attempt count.
2. Published or attempted versions are read-only.
3. Admin chooses **Create new version**.
4. A transaction creates a new quiz UUID, increments the family version, sets the predecessor and clones questions/options/keys with new IDs.
5. New version starts as an unpublished draft and can be edited.
6. Admin previews learner-facing questions without keys and validates the assessment.
7. Admin publishes the new version and optionally retires the old version. Old attempts remain attached to the old quiz ID.
8. New learners receive the current published version; historical learners retain their old attempt history.

The interim UI does not yet implement clone/version creation. Until that feature is delivered, create a separate draft quiz and manually recreate its questions. Do not edit an existing published or attempted quiz.

## 6. Migration sequence

**Stage A — read-only preflight**
- Re-query IDs, counts, foreign keys and attempt associations.
- Identify every attempted quiz and currently published quiz. Current publication state does not prove whether an unpublished quiz was published historically.
- Check missing/duplicate keys and invalid answer indexes.
- Capture exact RPC definitions, grants, RLS policies and all callers.
- Never match records by title alone.

**Stage B — additive schema**
- Add family/version/publication/retirement fields and indexes.
- Backfill existing rows with family_id = id and version_number = 1.
- Create the separate admin-only `quiz_attempt_snapshots` table; leave existing attempts without snapshot rows.
- Add constraints only after preflight confirms data compatibility.
- Do not delete, recreate or change existing IDs.

**Stage C — database enforcement**
- Test triggers and RPCs in staging first.
- Add immutable-row protection and atomic admin question/key creation.
- Update submit_course_quiz to snapshot the exact assessment version transactionally, preserving response fields and current scoring formula.
- Keep answer-bearing snapshot table inaccessible to learners; do not add the JSONB snapshot to the learner-readable attempt table.
- Add audit logging for version creation, publication, retirement and blocked destructive actions.

**Stage D — UI**
- Build version list, clone/create-version workflow, preview and retire actions.
- Replace delete controls with archive/retire.
- Show version and attempt count to admins.
- Keep learner history linked to the exact quiz version.
- Provide safe learner-facing attempt review.

**Stage E — validation and rollout**
- Test with anon, enrolled learner, non-enrolled learner and admin JWTs.
- Test scoring boundaries, option counts, attempt limits, malformed submissions and concurrent attempts.
- Confirm version 1 attempts remain visible after version 2 publication.
- Confirm learners cannot read answer keys or answer-bearing snapshots.
- Confirm published/attempted versions cannot be mutated/deleted via UI, REST or RPC.
- Test rollback on disposable staging data.
- Require explicit production migration approval. No production DDL is included in this branch-only design.

## 7. Acceptance criteria

- Existing IDs and attempts remain unchanged.
- Each new attempt references one immutable quiz version.
- Each published version has a complete immutable question/key set.
- New versions do not alter historical attempt scores or semantics.
- Learners cannot read keys or answer-bearing snapshots.
- No UI or database path can delete a published/attempted assessment.
- Only admin-authorized workflows can create, publish, retire or clone versions.
- Existing scoring, pass thresholds and attempt limits remain unchanged unless separately approved.

## 8. Interim safeguard now in branch

The Assessment Studio UI has been changed to:
- remove quiz and question delete controls;
- display the selected quiz's recorded attempt count;
- make published or attempted quizzes read-only in the editor;
- allow question creation only for an unpublished quiz with zero attempts;
- explain that revisions must be created as separate draft assessments.

This is an interim client-side safeguard, not database enforcement. Existing database DELETE privileges and direct admin API calls have not been changed. Database triggers/RPC restrictions remain a required migration gate.


## 9. Interim UI behaviour clarification

The interim Assessment Studio does not offer unpublish or delete controls for published quizzes. A draft cannot be published while another published quiz exists in the same module. This deliberately prevents accidental duplicate live assessments until the version-replacement workflow can atomically publish a new version and retire the predecessor. Drafts with zero attempts remain editable; once published they are locked. This is a temporary conservative restriction, not the final version workflow.


## 10. Additional database dependency discovered

The live foreign-key graph shows `course_quizzes.module_id` references `course_modules(id) ON DELETE CASCADE`. Therefore, deleting a module can cascade into quiz deletion and, through `quiz_attempts.quiz_id ON DELETE CASCADE`, delete historical attempts. The final database guard must protect quiz deletion regardless of whether it is direct or caused by a parent-module cascade; the staging test suite must explicitly test attempted quiz → module deletion and verify the transaction is rejected. A future course/module archive process must be designed consistently with this rule.
