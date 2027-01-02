# Academy assessment-bank second-pass audit — 2027-01-02

**Status:** Review-only QA findings committed to the implementation branch. No production assessment, learner or Supabase records were changed.

## Scope and method

Read the five current replacement-bank source files on `academy/course-excellence-phase-1`:

- Website: 35 questions across 7 modules.
- Productivity: 35 questions across 7 modules.
- Entrepreneurs and Digital Marketing: 70 questions across 14 modules (two courses).
- ChatGPT Mastery: 45 questions across 9 modules.
- Prompt Engineering: 35 questions across 7 modules.

Counted explicit answer-key labels in the authored Markdown. This is a static editorial-pattern check, not an independent subject-matter certification or runtime scoring test. The AI Skills targeted patch is excluded from the distribution totals because it is five one-for-one proposed replacements within an existing 50-question bank, not a full replacement bank.

## 1. Correct-answer position distribution

| Bank | Questions | A | B | C | D |
|---|---:|---:|---:|---:|---:|
| Website | 35 | 13 | 20 | 2 | 0 |
| Productivity | 35 | 16 | 9 | 10 | 0 |
| Entrepreneurs + Digital Marketing | 70 | 18 | 17 | 19 | 16 |
| ChatGPT Mastery | 45 | 32 | 12 | 1 | 0 |
| Prompt Engineering | 35 | 10 | 22 | 3 | 0 |
| **Total** | **220** | **89** | **80** | **35** | **16** |

Four of the five source files (150 questions) never key option D as correct. In ChatGPT Mastery, 32/45 answers are A and only one is C. In Website, 20/35 are B and only two are C. In Prompt Engineering, 22/35 are B and only three are C.

### Finding: BLOCKER before publication

This distribution creates a predictable answer-position cue. Learners can exploit test-taking patterns rather than demonstrate mastery. The answer positions must be deliberately balanced or at least varied within each module, without changing the correctness of the underlying content.

Required correction:
1. Reorder answer options question-by-question so the keyed position is varied across A–D.
2. Preserve the exact meaning and correctness of each answer and all distractors.
3. Recheck each explanation after option reordering.
4. Add an automated per-module distribution guard (not just a bank-wide guard); allow small natural variation for five-question modules but reject zero use of D across an entire course bank and flag excessive concentration in any one position.
5. Re-run the static validator and a separate reviewer check against the final option order.

Do not simply rotate labels mechanically: some distractors may be grammatically or logically dependent on their original wording.

## 2. Assessment format and pass-threshold change

The live inventory snapshot records 3 questions in each module quiz for six courses and 5 questions for AI Skills. The proposed replacement banks use 5 questions per module. With the current 70% pass mark, the three-question quizzes effectively require 3/3 (2/3 is approximately 66.7%); five-question quizzes require 4/5 (80%) and 3/5 (60%) does not pass.

This is a meaningful learner-experience change, even if the stored threshold remains 70. It requires product-owner approval and explicit learner-facing communication. Confirm actual rounding and pass/fail behaviour in the portal code and staging before release.

## 3. Editorial findings and controls

- The question banks are materially more module-specific than the repeated three-question production patterns described in the read-only inventory.
- The existing static checker confirms counts, four A–D options, one keyed letter, explanation presence and duplicate stems. It does not verify the correctness of the keyed answer, the plausibility of distractors, curriculum coverage or option-position balance.
- A human subject-matter reviewer who did not author the banks must sign off each course bank before import.
- Review each module for at least one applied scenario, distinct outcome coverage, and its relevant safety/privacy boundary.
- Verify current or changeable claims against authoritative sources immediately before publication.
- Confirm that answer keys are not exposed to learner-readable client queries and that RLS is correct.
- Confirm option order displayed in the learner UI maps to the stored zero-based correct-option index (A=0, B=1, C=2, D=3).

## 4. Production and history safeguards

- No production write is authorised by this audit.
- Re-read quiz, question, answer-key and attempt counts immediately before any future migration.
- Preserve the two historical AI Skills Module 1 attempts on their original assessment version.
- Use reviewed assessment versioning; do not repoint old question IDs or rewrite historical answer meaning.
- Keep Supabase Free. Do not introduce a paid project or paid staging dependency.
- No production deployment or database migration is part of this audit.

## 5. Next action

Correct answer-position patterns in the four affected banks (Website, Productivity, ChatGPT Mastery and Prompt Engineering), then run a per-module answer-position validator and a fresh content review. Re-audit the balanced Entrepreneurs/Digital Marketing bank for any individual-module concentration even though its aggregate distribution is acceptable. Only after these checks should the independent subject-matter review and authenticated preview testing proceed.

**Release status: NOT READY.** The answer-position pattern is a concrete release blocker; the five-question scoring change and independent educator sign-off remain approval gates.


## 6. Remediation applied on the implementation branch

The answer-position correction has now been applied to the five full replacement-bank source files on `academy/course-excellence-phase-1` only:

- Website: 35 questions.
- Productivity: 35 questions.
- Entrepreneurs: 35 questions.
- Digital Marketing: 35 questions.
- ChatGPT Mastery: 45 questions.
- Prompt Engineering: 35 questions.

**Total: 220 questions repositioned.** The option text and answer explanations were retained; option labels/order and the corresponding keyed answer letters were updated together. No question stems, option wording, pass marks, production quiz rows or learner records were changed.

A fresh read-back of all five files confirms 5/5 answer keys per module and a per-module distribution of A=2, B=1, C=1, D=1 in every one of the 47 modules covered by those 220 questions. This removes the previous absence of D-correct answers from four full-bank files and prevents a learner from relying on one answer letter for a whole module.

**Important:** This is a distribution correction, not final pedagogical approval. A second reviewer must still confirm each reordered option is unambiguous and that the explanation still matches the keyed answer. The static workflow must pass against the latest branch head. The AI Skills five-question targeted patch was not modified in this step.

The earlier distribution table in Section 1 is the before-remediation baseline; the verified post-remediation result is recorded here.


## 7. Second-pass editorial review — 2027-01-02

A model-assisted editorial review was performed against the full question text and keyed explanations in the six replacement-bank files (220 questions) and the five targeted AI Skills replacements. This is not represented as an independent external educator sign-off.

### Review dimensions

- one defensible best answer and consistency between answer key and rationale;
- alignment with the module's stated skill and practical outcomes;
- plausible distractors and avoidance of answer clues;
- privacy, security, responsible-AI and human-oversight boundaries;
- suitability for Kenyan SME and professional learning contexts;
- arithmetic and basic technical accuracy where used;
- clarity of wording and whether the learner is asked to do the intended action.

### Editorial corrections applied

1. **Prompt Engineering, Module 2:** changed “Why should a workflow stop after extracting source facts?” to “Why should a workflow include a review checkpoint after extracting source facts?” The revised wording accurately tests verification between stages rather than suggesting the workflow should terminate.
2. **Website Building, Module 6:** refined the page-title/meta-description answer to say that a title identifies a page in browser contexts and a meta description may inform search snippets. This avoids implying search engines always display the supplied meta description.

Both changes preserve the intended answer and learning outcome. They are on the feature branch only.

### Review outcome

No additional critical answer-key mismatch or unsafe learning instruction was identified in this editorial pass. This does not prove all items are error-free and does not replace a second human educator/subject-matter reviewer. The remaining course-owner review should check lesson-to-question alignment, local regulatory examples, difficulty balance and whether every distractor is fair for the intended learner level.

### Remaining approval gates

- Human educator/subject-matter sign-off for all seven course banks.
- Product-owner decision on expanding six courses from three to five questions while retaining the 70% pass mark (4/5 passes, 3/5 fails under integer percentage scoring).
- Confirm learner-facing feedback design: current learner quiz UI does not expose answer explanations after submission. Do not expose answer-key tables to browser clients; any feedback enhancement must return safe post-submission feedback through a protected server path.
- Authenticated preview testing with non-production learner/admin accounts.
- Final production inventory refresh and explicit production release approval.

**Status remains: REVIEW-ONLY / NOT APPROVED FOR PRODUCTION IMPORT.** No production assessment, learner, payment, progress, certificate or Supabase records were changed.

## 8. PostgreSQL integration harness issue found and corrected

During the latest PostgreSQL 16/17 integration run, both versions stopped at the disposable least-privilege fixture before the actual grant assertions. The job log identified a malformed SQL function body delimiter and a duplicate `has_published_preview_lesson(uuid)` fixture definition.

This was a **test-fixture defect**, not evidence of a production database failure. The fixture was corrected on the feature branch by removing the malformed duplicate stub and retaining the valid `p_module_id` security-definer predicate definition and intended ACL setup.

A fresh PostgreSQL 16/17 workflow was started on commit `9141a9956a3de0936aa30be33b019015b1ab5d76`. At the time this report was updated, both database jobs were still running; their final results must be checked before declaring the integration suite green.

## 9. Preview deployment limitation

A fresh Vercel preview for the latest feature-branch commit could not be created because the Vercel deployment API returned `api-deployments-free-per-day` with a 24-hour retry window. No production deployment was attempted. The older preview must not be treated as validation of the latest commit.

The preview can be retried after the limit resets or through an authorised manual Vercel deployment path, if available. No Vercel plan, billing or project settings were changed.
## 10. Corrected PostgreSQL integration result

The fresh workflow run `53214791559` completed successfully on both PostgreSQL versions after the fixture correction:
- PostgreSQL 16 integration: **success**.
- PostgreSQL 17 integration: **success**.

The passing run completed the least-privilege grant assertions, preview-module RLS checks, authenticated/anonymous role access checks, exact quiz-submission RPC regression, concurrent quiz attempt-limit checks, certificate eligibility and duplicate-issuance concurrency checks, production-shaped certificate migration tests, and assessment-versioning/history safeguards in disposable databases.

The separate assessment-bank static validator on the corrected fixture commit also passed. These are CI/disposable-database results only; they do not constitute a live Supabase migration or authenticated browser QA.
## 11. Learner/admin code-path review

A source-level review of `src/components/QuizPlayer.tsx` and `src/components/AssessmentManager.tsx` confirms:
- Learner quiz rendering is data-driven and does not hard-code a three-question layout; the five-question proposal is structurally compatible with the current component.
- The learner submits the displayed option array index, which matches the database's zero-based `correct_option` convention.
- The learner component reads questions and attempts but does not query the private answer-key table. This boundary must be preserved.
- The submission RPC returns score, correct count, total count, pass state and attempt counts. The current learner UI displays these results and attempt history.
- The current UI does not display per-question explanations after submission. A future feedback enhancement must return only safe post-submission feedback through a protected RPC, not grant learner access to answer-key rows.
- Assessment Studio currently marks the explanation field optional, while the Academy's replacement-bank standard requires an explanation for every item. This is a consistency gap to close before Assessment Studio is used to author new production assessments; the review-only migration RPC also currently defaults an omitted explanation to an empty string.
- The exact production scoring function rounds to an integer before applying the pass mark. This confirms 2/3 = 67% (fail at 70%), 3/5 = 60% (fail), and 4/5 = 80% (pass).

### Browser QA still required
These source checks do not verify the rendered experience, responsive behaviour, focus/keyboard operation, network/RLS outcomes or real learner/admin account permissions. Those checks require the fresh feature-branch preview, which is currently blocked by the Vercel deployment quota.