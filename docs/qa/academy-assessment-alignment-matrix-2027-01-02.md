# Academy assessment alignment matrix — 2027-01-02

**Status:** Review and migration planning only. No production assessment records changed.

## 1. Production inventory and proposed review-bank coverage

The previous read-only production audit found 54 published module quizzes, 182 questions and 182 answer keys. The seven course packages below account for all 54 module quizzes.

| Course | Modules/quizzes | Production questions | Proposed review bank | Coverage |
|---|---:|---:|---:|---|
| Build Websites with AI | 7 | 21 | 35 | 5 per module |
| AI Skills for Everyday Life, Work & Business | 10 | 50 | 50 retained, 5 targeted replacements proposed | 5 per module |
| AI for Productivity and Professional Work | 7 | 21 | 35 | 5 per module |
| AI for Entrepreneurs and SMEs | 7 | 21 | 35 | 5 per module |
| AI-Powered Digital Marketing for Small Businesses | 7 | 21 | 35 | 5 per module |
| ChatGPT Mastery for Kenyan Small Business Owners | 9 | 27 | 45 | 5 per module |
| Prompt Engineering Masterclass | 7 | 21 | 35 | 5 per module |
| **Total** | **54** | **182** | **270** | **5 per module** |

The 270-question figure is the proposed assessment-bank coverage, not a production import. For AI Skills, the existing 50-question bank is mostly retained; five targeted one-for-one replacements are proposed for specific alignment issues.

## 2. Existing production scoring behaviour

- All module quizzes use a 70% pass mark in the read-only snapshots.
- The six non-AI-Skills courses had three questions per module at the time of the audit. With integer percentage scoring, 2/3 rounds to 67%, so a learner needs 3/3 to pass.
- AI Skills already has five questions per module. 4/5 = 80% and 3/5 = 60%.
- The proposed five-question design gives a more useful formative spread while preserving the 70% pass mark: 4/5 passes; 3/5 does not.
- The quiz RPC treats `attempts_allowed = 0` as unlimited attempts.
- Confirm the exact current production counts, score display, retry behaviour and question order immediately before any migration.

## 3. Course-by-course alignment status

### Website — 35-question bank

File: `docs/course-drafts/assessment/website-course-35-question-replacement-bank-review-draft.md`

Seven modules, five questions each. Topics map to the new lessons: planning, brief, information architecture, copy/visual direction, responsive implementation, publishing/security and capstone. Review includes mobile behaviour, forms, accessibility, source accuracy, image rights and launch/maintenance.

### AI Skills — targeted replacement set

Audit: `docs/course-drafts/assessment/ai-skills-assessment-read-only-audit-2027-01-01.md`  
Patch: `docs/course-drafts/assessment/ai-skills-targeted-assessment-replacements-review-draft.md`

Keep all 10 quizzes and 50 questions. Replace only:
1. Module 1 question duplicating Module 9's tender-deadline scenario with a foundational question about how generative AI produces outputs and why they require review.
2. Module 3 “People” terminology question with the correct six-part IMPACT expansion.
3. Module 3 generic format question with an applied Material-context scenario.
4. Module 6 break-even question with explicit assumptions for variable cost, fixed cost and excluded costs.
5. Module 10 capstone question with the required portfolio of three practical tasks; the 30-day plan remains optional.

Two Module 1 attempts were recorded in the earlier snapshot. Preserve their original question and answer-key semantics.

### Productivity — 35-question bank

File: `docs/course-drafts/productivity/productivity-quiz-answer-key-review-draft.md`

Seven modules, five questions each. Coverage maps to task screening, planning/dependencies, professional documents, source-grounded summaries, spreadsheet verification, safe workflows and the seven-artefact productivity capstone.

### Entrepreneurs — 35-question bank

File: `docs/course-drafts/assessment/entrepreneurs-digital-marketing-replacement-question-banks-review-draft.md`

Part A, seven modules, five questions each. Coverage maps to opportunity discovery, customer research, business model, operations, customer experience, costs/risks and the 90-day SME adoption roadmap.

### Digital Marketing — 35-question bank

File: `docs/course-drafts/assessment/entrepreneurs-digital-marketing-replacement-question-banks-review-draft.md`

Part B, seven modules, five questions each. Coverage maps to audience evidence, campaign objectives, channel adaptation, calendar planning, ethical search/local visibility, measurement and the 14-day campaign capstone.

### ChatGPT Mastery — 45-question bank

File: `docs/course-drafts/assessment/chatgpt-mastery-45-question-replacement-bank-review-draft.md`

Nine modules, five questions each. Coverage maps to foundations, safe setup, prompting, content, customer communications, documents/data, planning, reusable workflows and the five-workflow capstone playbook.

### Prompt Engineering — 35-question bank

File: `docs/course-drafts/prompt-engineering/prompt-engineering-quiz-answer-key-review.md`

Seven modules, five questions each. Coverage maps to prompt foundations, staged prompting, context/examples/constraints, reusable systems, evaluation/refinement, research/workflow prompts and the five-prompt portfolio capstone.

## 4. Assessment-quality checks required before import

For every question:
- map it to a stated lesson outcome and module outcome;
- confirm exactly one best answer;
- check that distractors are plausible but clearly incorrect;
- verify the explanation teaches the reason, not merely repeats the answer;
- check terminology against the final lesson draft;
- verify every factual or changing claim against a current authoritative source;
- confirm that the question does not require learners to disclose real personal or confidential data;
- confirm answer ordering and stored correct-option index;
- review question difficulty and avoid making every correct answer obvious from length or wording;
- check for duplicate stems across modules and overlap with other course quizzes.

For every module:
- confirm five questions cover distinct outcomes rather than repeating one concept;
- include at least one applied scenario;
- include the module's most important safety, privacy or quality boundary;
- confirm that the capstone quiz assesses the actual deliverable and rubric.

## 5. Migration and history safeguards

1. Re-read live quiz, question, answer-key and attempt counts for all 54 quizzes immediately before migration.
2. Map each proposed question to the exact production quiz/module and record the old and new version IDs.
3. Use the assessment-versioning design. Do not silently overwrite questions or answer keys attached to historical attempts.
4. Preserve old attempts and their original question/answer interpretation.
5. Test the full submission RPC, score rounding, pass/fail, retry behaviour, result display and certificate eligibility in a disposable/staging environment.
6. Verify the answer-key option index against the exact option order displayed to learners.
7. Obtain explicit release approval before any production assessment write.

## 6. Production status

No quiz, question, answer-key, attempt, enrolment, progress, payment, submission, review or certificate record was changed during this assessment-planning pass. All replacement banks and the AI Skills patch remain review-only.


## 7. Automated bank-structure validation

Added `scripts/qa/check_assessment_banks.py` and `.github/workflows/assessment-bank-static-check.yml`.

The GitHub Actions run on the Academy feature branch passed after the explanation-presence check was added. It verifies:
- expected module/replacement counts;
- five questions per module in each replacement bank;
- exactly four options labelled A–D for each question;
- exactly one keyed answer, and that the answer letter is one of the displayed options;
- an explanatory rationale/feedback note for each keyed answer;
- no duplicate question stems within each bank.

This is a structural check only. It does not establish that the keyed answer is substantively correct, that distractors are pedagogically sound, or that every question fully covers its lesson outcome. Those still require educator/subject-matter review and a final answer-index check against the displayed order.


## 8. Production answer-index convention confirmed

A read-only inspection of existing `quiz_questions.options` and `quiz_answer_keys.correct_option` confirms that the stored correct-option index is **zero-based**:
- A → 0
- B → 1
- C → 2
- D → 3

The sample production quiz rows also retain a separate explanation field in `quiz_answer_keys.explanation`. Any future importer must preserve the exact option order and convert the bank's answer letter to the matching zero-based index. This mapping must be tested in a disposable database before production use.


## 9. Latest automated assessment-bank check

The latest static run `53213608788` passed after the answer-explanation requirement was added. The check covers all six bank artefacts, including the five targeted AI Skills replacements. The result validates structure and the presence of explanatory feedback only; substantive answer correctness remains a separate educator-review gate.


## 10. First-pass editorial review of proposed questions

A first-pass editorial review has now been completed across the five full replacement banks and the targeted AI Skills patch. The review checked whether questions align with the revised module topics, whether each keyed answer is defensible, whether distractors are distinguishable and whether the explanations teach the underlying principle.

Small corrections made during review:
- ChatGPT Mastery Module 4 question 18 now uses a clear complaint-handling sequence (receive, acknowledge, check policy, resolve/escalate and record) and corrects a spelling error.
- AI Skills Module 1 replacement now tests the foundational meaning and limits of generative AI, avoiding overlap with Module 9's procurement-deadline verification scenario.

No other material answer-key ambiguity was identified in this first pass. This is an editorial review, not a substitute for an independent instructor/subject-matter reviewer. The banks remain review-only until that review and release approval are complete.


## 11. Versioned import mapping prepared

A review-only 54-quiz mapping is stored in `docs/qa/assessment-import-manifest-review-draft.json`.

It proposes:
- 48 new versions for the six replacement-bank courses and four targeted AI Skills modules;
- six unchanged AI Skills quizzes retained;
- 270 questions across the proposed final banks;
- preservation of the two historical AI Skills Module 1 attempts on the old quiz version.

The manifest contains exact live module/quiz IDs from the read-only snapshot and the relevant bank source for each module. It is not executable and has not been approved for production.


The latest static run `53214011121` also validates the import manifest against the read-only production quiz snapshot: all 54 quiz IDs match, the 48/6 replacement/retention split is correct, the 270-question proposal is consistent, and the two AI Skills Module 1 attempts are explicitly protected.


## 12. Learner quiz UI compatibility review

Read-only source review of `src/components/QuizPlayer.tsx` confirms:
- the learner UI loads all published questions for a quiz and renders them dynamically; it does not hard-code three questions;
- each option's displayed array index is submitted as the answer value, matching the production zero-based A=0, B=1, C=2, D=3 convention;
- the browser does not query `quiz_answer_keys`, so answer keys remain outside direct learner reads;
- the learner sees the overall score and pass/fail result, but not per-question correctness or the stored explanation.

**Finding:** Five-question banks are compatible with the current dynamic quiz layout. However, the proposed explanations will not be shown to learners with the current UI. A future learning-experience improvement could return safe per-question feedback from the protected quiz-submission RPC after submission, rather than granting browser access to answer keys. This would require a backward-compatible RPC contract, UI changes and PostgreSQL 16/17 regression tests. It is not included in the current assessment import and has not been implemented.
