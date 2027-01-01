# AI Skills — IMPACT, capstone and companion-resource alignment draft

**Course:** AI Skills for Everyday Life, Work & Business  
**Course ID:** `55d9d3fe-4ddd-4efa-a729-5f035f79c1ae`  
**Status:** Review draft only. No production lesson, workbook, assignment, quiz or rubric was changed in this step.

## 1. Fresh production findings (2027-01-01)

A fresh read-only query confirms:
- 45 lessons remain across the existing 10 modules.
- The live lesson titled **The IMPACT formula** currently defines the framework as “Intent, Me, People, Ask for a format, Constraints, and Test and tweak”.
- Four lesson bodies contain that exact legacy expansion.
- No lesson currently contains the canonical six-word expansion as one exact phrase.
- One lesson contains a 30-day reference.
- Current AI Skills activity counts: 3 enrolments, 2 quiz attempts, 0 capstone submissions and 0 reviews.

The earlier U+0001 correction is complete and remains separately documented. This draft does not change those production counts or records.

## 2. Canonical IMPACT definition — use verbatim everywhere

| Letter | Meaning | Learner question |
|---|---|---|
| I | **Intent** | What do I want the AI to help me achieve? |
| M | **Material** | What safe, relevant information, examples or source material should it use? |
| P | **Perspective** | What role, viewpoint or expertise should guide the response? |
| A | **Audience** | Who will read, use or act on the result? |
| C | **Constraints** | What rules, limits, tone, length, safety or privacy requirements apply? |
| T | **Template** | What structure or output format should be returned? |

Do not use “Me”, “People”, “Ask for a format”, “Test and tweak”, “Task”, “Tone” or “Tools” as alternate letter expansions. The framework is a planning checklist, not a guarantee of a correct answer.

### Separate quality loop

After receiving an answer, learners use:

1. **Check** — inspect accuracy, completeness, relevance, tone, bias and safety.
2. **Correct** — fix errors, add missing context and remove unsupported claims.
3. **Improve** — refine one instruction at a time, compare versions and save the better prompt.

Verification and iteration are essential practices, but they are not the T in IMPACT.

## 3. Proposed replacement lesson: “The IMPACT formula”

### Learning outcome
Build a clear, safe prompt using all six IMPACT elements, then review the response using Check → Correct → Improve.

### The big idea
A useful prompt works like a short job brief. It tells an AI assistant what outcome is needed, what information it may use, what viewpoint to apply, who the result is for, what boundaries to respect and how to present the answer. A detailed prompt can improve relevance, but it cannot guarantee truth. People remain responsible for checking the result.

### Worked Kenyan example
A fictional Nairobi home-baking business wants a WhatsApp Status announcing a Saturday cupcake offer. The learner has not supplied a price, delivery area or order deadline, so the assistant must not invent them.

**IMPACT brief**
- **Intent:** Draft three short WhatsApp Status options for a Saturday cupcake offer.
- **Material:** Use only the product description and offer details supplied below. Mark missing details as placeholders.
- **Perspective:** Write as a friendly, practical small-business copywriter; do not claim personal experience.
- **Audience:** Existing and prospective local customers.
- **Constraints:** Warm, clear English; under 35 words per option; no invented price, discount, stock level, delivery promise or deadline; no personal customer information.
- **Template:** Return a numbered list of three options, followed by a short list of missing details to confirm.

**Example prompt**
“Help me draft three WhatsApp Status options for my Saturday cupcake offer. Use only these details: [insert confirmed cupcake details]. Write for local customers in a friendly, clear tone. Keep each option under 35 words. Do not invent prices, discounts, stock, delivery areas or deadlines. Use placeholders for missing facts and list what I must confirm before publishing.”

### Practice
1. Write a short prompt for a real, low-risk task.
2. Add each of the six IMPACT elements.
3. Compare the first and improved responses.
4. Check at least one factual statement or calculation independently.
5. Correct unsupported claims and improve one instruction.
6. Save the final prompt and human-edited result.

### Knowledge check
- Which IMPACT element defines the information the model may rely on? **Material.**
- Which element defines the reader or user? **Audience.**
- Where do output structure and format belong? **Template.**
- Does a complete IMPACT prompt prove the answer is accurate? **No. Check important claims independently.**

### Take-home deliverable
Save one complete IMPACT prompt, the AI response, the learner-edited version and a short Check → Correct → Improve note.

## 4. Required content consistency sweep

Keep the existing 10 modules, 45 lesson IDs, lesson positions and durations. Apply a reviewed content-only correction to the four exact legacy-expansion occurrences, then inspect all 45 lesson bodies and their instructor notes for alternate definitions or misleading references.

Specific lesson records to inspect first:
- Module 3, lesson 1: **The IMPACT formula** — primary definition and full worked example.
- Module 3, lesson 2: **Give context, examples and a useful role** — distinguish Material and Perspective.
- Module 3, lesson 3: **Break complex tasks into stages** — teach decomposition as a workflow technique, not an IMPACT letter.
- Module 3, lesson 4: **Ask clarifying questions before drafting** — explain questions as a response strategy when essential information is missing.
- Module 3, lesson 5: **Fix weak answers and build a prompt library** — teach Check → Correct → Improve and prompt versioning.

The course-wide generic prompt template should be supplemented with the six labelled IMPACT fields where relevant. Do not mechanically force all six fields into simple requests where they add no value.

## 5. Proposed capstone and resource-hub assignment (shared brief)

### Title
**Practical AI Skills Portfolio — Three Tasks, Three Reviewed Results**

### Outcome
Demonstrate safe and useful AI assistance through three practical tasks selected from different contexts, such as everyday life, learning/work and business/community activity. A learner may choose contexts relevant to their circumstances.

### Required evidence for each of the three tasks
1. Task, intended user and desired outcome.
2. Baseline: how the task was handled before using AI.
3. Safe input/material used; explain what was removed or anonymised.
4. Complete IMPACT prompt, with all six headings.
5. AI output or a representative excerpt.
6. Human edits and decisions, with a brief explanation.
7. Verification notes: what was checked, against which source or method, and what remained uncertain.
8. Privacy, safety, bias and limitation notes relevant to the task.
9. Reflection: usefulness, time/quality difference where measurable, and what would be improved.

### Submission format
A single document or slide deck, or a clearly organised folder containing three task records. Learners using a phone may submit readable screenshots plus a written explanation. Do not require paid software. Learners must not upload passwords, PINs, OTPs, identity documents, confidential employer files or identifiable customer records.

### Assessment rubric (100 points) — aligned to the learner portal
- **Problem clarity and intended outcome — 15:** clear task, intended user and useful outcome across the portfolio.
- **IMPACT prompt quality — 25:** all six elements are appropriate, specific and consistent with the task; missing facts are not invented.
- **Output usefulness and human improvement — 25:** useful output, thoughtful human edits and sound decisions about what to accept or reject.
- **Fact-checking and data safety — 20:** credible verification, clear evidence, privacy protection and honest treatment of uncertainty.
- **Reflection and next steps — 15:** specific learning, limitations and realistic improvements.

This five-part scoring structure matches the existing learner submission and Academy review interface; the detailed task evidence above remains required even where multiple evidence items contribute to one score.

A 30-day application plan may be an optional extension after the portfolio. It must not replace the three completed task records.

## 6. Companion workbook and learner-portal alignment — source located and updated on branch

The actual source files have now been identified and updated on `academy/course-excellence-phase-1`:

- `docs/course-drafts/resources/ai-skills/everyday-ai-learner-workbook.md` — expanded the IMPACT lesson with six definitions, a Kenyan worked example, practice and the separate Check → Correct → Improve cycle; expanded the three-task portfolio requirements and aligned the rubric.
- `public/resources/ai-skills-everyday-life.html` — synchronised the learner-facing printable/downloadable resource page with the workbook, including the detailed portfolio evidence and rubric.
- `src/components/CourseResourceHub.tsx` — replaced the obsolete IMPACT prompt exercise and 30-day-plan assignment with the canonical framework and the required three-task portfolio.
- `src/data/publicCurriculum.ts` — corrected the public course outline so it no longer advertises the obsolete IMPACT expansion.
- `src/components/FinalProjectSubmission.tsx` — added course-specific learner instructions and field guidance for the AI Skills portfolio while retaining the existing database field names, submission flow and five-part scoring model. Other courses retain their existing generic instructions.

The learner portal's existing five-part rubric is retained and explained consistently:
- Problem clarity and intended outcome — 15.
- IMPACT prompt quality — 25.
- Output usefulness and human improvement — 25.
- Fact-checking and data safety — 20.
- Reflection and next steps — 15.

The nine evidence items remain required in the assignment brief; they are grouped into the five existing review categories. The 30-day plan is optional and cannot replace the three task records.

**Scope:** These are source-branch changes only. No production database lesson, workbook storage object, assessment, historical review, submission or learner record was changed. The Supabase private storage bucket was empty at the time checked; the workbook and resource page are repository-served assets.

## 7. Production migration and release safeguards

Before a production write:
1. Locate and review the exact lesson, workbook and assignment source records.
2. Recheck enrolments, progress, quiz attempts, submissions, reviews and certificate rules.
3. Preserve all course/module/lesson/quiz IDs and historical attempts.
4. Prepare exact before/after content and a reversible update plan.
5. Keep quiz questions and answer keys unchanged in this alignment pass.
6. Update content in a narrow transaction, scoped by the course and exact lesson IDs.
7. Verify all canonical definitions, learner-story headings, lesson counts and resource alignment.
8. Test rendering in the learner portal on mobile and desktop.
9. Record the production change in the change log.

**Backup disclosure:** The user previously instructed that the backup step be skipped. There is still no verified restorable production backup recorded in this work. Any future production content write therefore carries elevated recovery risk. No additional production write is made by this draft.

## 8. Acceptance checklist

- [ ] All 45 lesson bodies reviewed for IMPACT variants.
- [ ] One canonical six-part definition appears in the core lesson and relevant lesson references.
- [ ] Check → Correct → Improve remains separate from the acronym.
- [ ] Workbook definitions match the canonical wording.
- [ ] Resource-hub assignment requires the same three-task portfolio.
- [ ] Rubric totals 100 and matches the deliverables.
- [ ] Optional 30-day plan does not replace the portfolio.
- [ ] No learner, enrolment, payment, progress, attempt, submission, review or certificate record is changed.
- [ ] Mobile and desktop learner rendering passes.
- [ ] Production changes are separately logged and verified.
