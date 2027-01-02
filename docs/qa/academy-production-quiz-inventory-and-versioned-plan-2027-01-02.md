# Academy production quiz inventory and versioned replacement plan — 2027-01-02

**Status:** Read-only inventory and planning. No production quiz or learner data changed.  
**Supabase project:** `rnhhvgckyqqpukbljarj`  
**Evidence snapshot:** `docs/qa/course-quiz-production-snapshot-2027-01-02.json`

## 1. Live quiz inventory

Read-only query results:

- 7 published courses.
- 54 published module quizzes.
- 182 quiz questions.
- 182 answer-key rows.
- 2 historical quiz attempts.
- All 54 quizzes currently have a 70% pass mark and `attempts_allowed = 0` (unlimited attempts).
- Every quiz is currently published.
- All six non-AI-Skills courses have three questions per module.
- AI Skills has five questions per module.

| Course | Quizzes | Questions | Historical attempts |
|---|---:|---:|---:|
| Website | 7 | 21 | 0 |
| AI Skills | 10 | 50 | 2 |
| Productivity | 7 | 21 | 0 |
| Entrepreneurs | 7 | 21 | 0 |
| Digital Marketing | 7 | 21 | 0 |
| ChatGPT Mastery | 9 | 27 | 0 |
| Prompt Engineering | 7 | 21 | 0 |
| **Total** | **54** | **182** | **2** |

The two attempts are both associated with AI Skills Module 1. No learner identifiers are included in the inventory snapshot.

## 2. Current-to-proposed question volume

The review banks contain five questions per module:
- Website: 35.
- AI Skills: retain 50, with five targeted one-for-one replacements proposed.
- Productivity: 35.
- Entrepreneurs: 35.
- Digital Marketing: 35.
- ChatGPT Mastery: 45.
- Prompt Engineering: 35.

This produces a 270-question proposed bank across 54 modules. It is not a production import.

## 3. Scoring implications

The current 70% pass mark remains in the proposal.

- Current three-question quizzes: because scores are integer percentages, 2/3 rounds to 67%; therefore 3/3 is currently required to pass.
- Proposed five-question quizzes: 4/5 = 80% passes; 3/5 = 60% does not.
- AI Skills already uses five questions per module and the same 70% threshold.

Moving six courses from three to five questions while keeping 70% changes the effective pass experience. It is a proposed assessment-quality improvement, but it must be treated as a product decision and tested with learners before release.

## 4. Answer-index mapping

Production `quiz_answer_keys.correct_option` is zero-based:
- A = 0
- B = 1
- C = 2
- D = 3

The importer must preserve option order and map the letter to the correct zero-based index. The explanation belongs in `quiz_answer_keys.explanation`.

## 5. Versioned replacement plan

Use the review-only assessment-versioning design; do not overwrite the current published quiz or mutate answer keys that historical attempts depend on.

For each module:
1. Use the snapshot to identify the exact current quiz ID and module ID.
2. Confirm the module's question bank and answer explanations have educator approval.
3. Create a new quiz version in the same assessment family, with a new quiz UUID and the current version as its predecessor.
4. Create new question UUIDs and answer-key rows for the five approved questions.
5. Test displayed option order, zero-based correct-option index, explanations, score calculation, pass/fail, attempt limits and result display.
6. Publish the replacement version and retire the previous active version atomically through the reviewed replacement RPC.
7. Keep old versions and attempts available for historical interpretation.

### Historical attempt protection

- AI Skills Module 1 has two existing attempts. Preserve the old quiz, questions, answer keys and their original interpretation.
- Other 52 quizzes had zero attempts in this snapshot, but still use the versioning process rather than direct destructive replacement.
- Recheck attempts immediately before migration; new attempts may be created after this snapshot.

## 6. Release gates

Before production:
- Complete educator/subject-matter review of every question and keyed answer.
- Verify question-to-lesson outcome mapping and module coverage.
- Re-read live quiz/question/answer-key/attempt counts.
- Test the actual importer in disposable PostgreSQL 16 and 17 databases.
- Test RLS and authenticated learner/admin workflows.
- Confirm the proposed five-question format and 70% threshold are approved.
- Obtain explicit production release approval.

No quiz, question, answer key, attempt, enrolment, progress, payment, submission, review or certificate record was modified during this inventory.


## 7. Review-only import manifest

The exact 54-quiz inventory has been combined with the course/module assessment-bank mapping in:

`docs/qa/assessment-import-manifest-review-draft.json`

Proposed plan:
- 48 new assessment versions across the six replacement-bank courses plus the four targeted AI Skills modules.
- 6 AI Skills module quizzes retained unchanged.
- 270 questions in the proposed final banks.
- The two historical attempts remain attached to the old AI Skills Module 1 quiz version.

The manifest is a mapping aid, not an executable import. It must be reviewed against the latest production snapshot and approved bank content immediately before any future migration.
