# AI Skills — targeted assessment replacements (review draft)

**Course:** AI Skills for Everyday Life, Work & Business  
**Slug:** `ai-skills-everyday-life-work-business`  
**Status:** Review-only. Do not import into production.  
**Design:** Five one-for-one proposed replacements across Modules 1, 3, 6 and 10. Keep 10 quizzes, five questions per quiz, the current 70% pass mark and current attempt policy unless separately approved.

## Why targeted replacements are preferred

The read-only audit found that most of the 50 current questions are relevant. The required corrections are narrow:
- Module 1 contains an official-source verification scenario that overlaps with Module 9's tender-deadline question; the replacement tests the foundational meaning and limits of generative AI instead.
- Module 3 contains a “People” expansion that conflicts with the controlling IMPACT framework: **Intent, Material, Perspective, Audience, Constraints, Template**.
- Module 6's arithmetic example needs explicit assumptions.
- Module 10 should assess the approved three-task portfolio, not treat the optional 30-day plan as a substitute.

Do not replace the entire bank or change the pass mark without approval.

## Proposed one-for-one replacements

### Replacement 1 — Module 1: Understanding Artificial Intelligence

**Target slot:** Replace the current Module 1 question that duplicates Module 9's procurement/tender-deadline verification scenario.

**Question:** Which statement best describes a generative AI assistant?

A. It retrieves only verified facts from official sources.
B. It generates responses from patterns learned during training and the context supplied, so its output still needs review.
C. It understands every request and reasons exactly like a human.
D. It automatically updates its underlying training knowledge after every conversation.

**Correct answer: B.**

**Explanation:** Generative AI produces likely outputs from learned patterns and the current prompt/context. It is not automatically a verified database, does not reason exactly like a person and may not know recent changes.

**Outcome mapping:** Lesson 1 — explain AI in everyday language; Lesson 2 — distinguish what AI can and cannot do.

### Replacement 2 — Module 3: Mastering Prompt Engineering — the IMPACT Method

**Target slot:** Replace the question that defines “People” as an IMPACT component.

**Question:** Which option correctly expands the six IMPACT components used in this course?

A. Intent, Material, Perspective, Audience, Constraints, Template.  
B. Information, Method, People, Action, Context, Timing.  
C. Intent, Message, Platform, Audience, Content, Tracking.  
D. Input, Model, Process, Answer, Check, Test.

**Correct answer: A.**

**Explanation:** IMPACT means Intent, Material, Perspective, Audience, Constraints and Template. Verification and iteration are important follow-up steps, not extra letters in the framework.

**Outcome mapping:** Module 3 — Lesson 7, use the six-part IMPACT framework accurately.

### Replacement 3 — Module 3: Mastering Prompt Engineering — application

**Target slot:** Replace the generic output-format question if the final question review confirms it does not assess application of IMPACT.

**Question:** A learner writes: “Create a 100-word Instagram caption for a Nairobi bakery, aimed at first-time customers, in a warm tone, with one clear call to action.” Which important IMPACT component is still missing if the learner has not supplied any verified bakery or product information?

A. Intent.  
B. Material.  
C. Audience.  
D. Template.

**Correct answer: B.**

**Explanation:** The prompt identifies the task, audience, perspective/tone, constraints and output form, but it lacks the approved source material needed to make accurate product claims. The learner should provide verified facts or instruct the model to use placeholders and mark unknowns.

**Outcome mapping:** Module 3 — distinguish missing material from missing audience or output format.

### Replacement 4 — Module 6: AI for Business and Entrepreneurship

**Target slot:** Replace or clarify the existing contribution/break-even question that uses the KSh 120 / KSh 200 / KSh 8,000 example.

**Question:** A fictional SME sells one product for KSh 200. Its variable cost is KSh 120 per unit and its fixed costs are KSh 8,000 for the same period. Assume there are no other variable costs or taxes in this simplified example. What is the break-even sales volume?

A. 40 units.  
B. 80 units.  
C. 100 units.  
D. 160 units.

**Correct answer: C.**

**Explanation:** Contribution per unit is KSh 200 − KSh 120 = KSh 80. Break-even volume is KSh 8,000 ÷ KSh 80 = 100 units. This is a simplified teaching calculation; a real business must include all relevant variable costs, taxes, fees, wastage and other assumptions.

**Outcome mapping:** Module 6 — costing, contribution and break-even assumptions.

### Replacement 5 — Module 10: Final Practical Project and Next Steps

**Target slot:** Replace or revise one capstone question if it does not explicitly test the approved three-task portfolio.

**Question:** Which submission best meets the AI Skills capstone requirement?

A. One long AI-generated report with no human edits or source checks.  
B. A 30-day plan only, with no practical task evidence.  
C. Three distinct practical AI-assisted tasks, each showing the task and outcome, full IMPACT prompt, AI output, human edits, verification, privacy/safety checks and reflection.  
D. Three screenshots of prompts without the outputs or review process.

**Correct answer: C.**

**Explanation:** The required capstone is a portfolio of three practical tasks with evidence of prompting, human judgement, verification, safeguards and reflection. The 30-day plan is an optional extension, not a replacement for the portfolio.

**Outcome mapping:** Module 10 — final practical project and evidence-based reflection.

## Scoring and historical-attempt safeguards

- Keep five questions per module and the current 70% pass mark unless a separate policy review approves a change.
- With five questions, 4/5 = 80% and 3/5 = 60%; confirm exact rounding and pass behaviour in the test environment.
- Re-read the two recorded Module 1 attempts immediately before any migration.
- Do not overwrite question/answer-key meaning attached to historical attempts. Use the assessment-versioning design and preserve the old version for attempt interpretation.
- Confirm exact production question IDs for the target slots before preparing a migration.
- Independently verify every answer index against displayed option order and test all pass/fail combinations.
- No production quiz, question, answer-key, attempt, enrolment, progress, payment, submission, review or certificate record is changed by this proposal.

## Release status

**Not approved for production import.** This document is a targeted editorial proposal. It requires subject-matter review, mapping to exact question IDs, versioned migration design, staging tests and explicit release approval.
