# Academy Cross-Course Curriculum and Resource Consistency Audit

**Audit date:** 1 January 2027  
**Branch:** `academy/course-excellence-phase-1`  
**Purpose:** Reconcile the seven course editorial drafts and capstone resources against the current production course catalogue and portal rubric implementation.  
**Change scope:** Read-only inspection of production course structure and read-only inspection of branch files. This audit did not modify production lesson, quiz, answer-key, enrolment, progress, payment, submission, review or certificate data.

## 1. Production catalogue baseline

Read-only Supabase queries confirmed these current course structures:

| Course slug | Modules | Lessons | Duration range |
|---|---:|---:|---:|
| `ai-for-entrepreneurs-smes` | 7 | 21 | 15–20 min |
| `ai-powered-digital-marketing-small-business` | 7 | 21 | 15–20 min |
| `ai-productivity-professional-work` | 7 | 21 | 15–20 min |
| `ai-skills-everyday-life-work-business` | 10 | 45 | 7 min |
| `build-websites-with-ai` | 7 | 21 | 15–20 min |
| `chatgpt-mastery-kenyan-small-business-owners` | 9 | 18 | 12–18 min |
| `prompt-engineering-masterclass` | 7 | 21 | 15–20 min |

All seven course slugs and course IDs in the production catalogue were checked. Explicit course IDs in the Website, Productivity, ChatGPT Mastery and Prompt Engineering lesson draft files match the live course IDs. Entrepreneurs and Digital Marketing master drafts identify the exact production slug and state the 21-lesson preservation rule. The AI Skills draft identifies the exact slug and 45-lesson preservation rule.

## 2. Lesson draft inventory checks

- Website: seven module files; each module file contains one course UUID, one module UUID and three lesson UUIDs, yielding 21 lesson references across the seven modules.
- Productivity: seven module files with the same three-lesson-per-module pattern, yielding 21 lesson references.
- ChatGPT Mastery: nine module files; each contains one course UUID, one module UUID and two lesson UUIDs, yielding 18 lesson references.
- Prompt Engineering: seven module files with three lesson UUIDs per module, yielding 21 lesson references.
- Entrepreneurs: the consolidated draft contains 21 distinct UUID references and 21 explicit lesson-ID labels.
- Digital Marketing: the consolidated draft contains 21 distinct UUID references and is mapped to the exact production course slug.
- AI Skills: the consolidated draft contains 45 distinct UUID references and identifies the exact production slug and seven-minute duration rule.
- No U+0001 control characters were found in the inspected lesson-draft files.

**Important limitation:** These checks establish structural counts and inspect explicit identifiers. They do not replace a full field-by-field comparison of every draft lesson title, order and duration against the production rows. Before any lesson migration, run a deterministic UUID/title/position/duration diff and require zero unexpected differences. Never update rows by title-only matching.

## 3. Capstone and workbook alignment checks

The branch contains dedicated workbook/resource drafts for all seven courses. Keyword-level checks and review of the aligned portal components confirmed the following intended deliverables:

| Course | Controlling capstone deliverable | Alignment status |
|---|---|---|
| AI Skills | Portfolio of three practical AI-assisted tasks; optional 30-day plan is an extension | Workbook, resource hub and submission component include the three-task direction |
| Entrepreneurs | 90-day SME AI adoption roadmap beginning with a controlled 30-day pilot | Workbook and portal assignment use the 90-day direction |
| Productivity | Measurable productivity system with workflow evidence, reusable prompts, verification and reflection | Workbook and portal submission/rubric changes are present |
| Digital Marketing | 14-day campaign pack with channel-adapted assets and measurement | Workbook and portal assignment use 14 days |
| Website | Working responsive business website with tested contact route and launch evidence | Workbook and portal submission criteria include responsive/functionality/accessibility concepts |
| ChatGPT Mastery | Five-workflow small-business playbook, before/after evidence, privacy rules and adoption plan | Workbook and portal assignment specify five prompts/workflows and supporting evidence |
| Prompt Engineering | Five tested prompts with evaluation and refinement evidence | Workbook and portal submission rubric are aligned to five score fields |

The portal implementation retains the existing five score fields and weights (15/25/25/20/15). The course-specific labels and assignment instructions are UI/source changes only; no database schema migration was made.

## 4. Consistency risks and required gates

1. **Exact lesson-row diff still required:** before any content import, compare each draft lesson UUID with its production row and confirm title, module, position and duration. Stop on missing, duplicate, unknown or mismatched IDs.
2. **Digital Marketing and AI Skills consolidated drafts:** they preserve the production course slug and state structure rules; complete the exact UUID/title/position/duration diff before treating them as migration-ready.
3. **Assessment versioning:** question-bank proposals remain review-only. Preserve historical attempts and answer-key semantics; test scoring and pass thresholds in staging.
4. **Capstone rubrics:** reviewers must score against the course-specific rubric, and the UI labels must remain consistent with the stored five score fields and weights.
5. **Resource accuracy:** confirm external platform features, prices, policy and regulatory claims against current primary sources immediately before publication.
6. **Production release:** current branch remains a draft PR. Do not merge or deploy until preview build, responsive checks, authenticated learner/admin tests, payment/access controls, quiz scoring and RLS/RPC security review are complete.

## 5. Safety statement

This was a read-only audit. It did not update production lesson content, quizzes, questions, answer keys, scoring functions, RLS policies, learner records, payment records or certificates. The earlier, separately logged AI Skills control-character cleanup remains the only production content correction recorded for this programme of work. No verified restorable backup was created, consistent with the user's instruction to skip backup; this remains a release risk that must be disclosed.
