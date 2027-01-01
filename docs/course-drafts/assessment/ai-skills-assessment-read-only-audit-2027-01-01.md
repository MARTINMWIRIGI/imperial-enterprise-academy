# AI Skills for Everyday Life, Work & Business — Read-only Assessment Audit

**Audit date:** 1 January 2027  
**Course slug:** `ai-skills-everyday-life-work-business`  
**Status:** Review findings only. No quiz, question, answer-key, attempt, or learner record was modified by this audit.

## Inventory

- 10 module quizzes, one per module.
- 5 questions and 5 answer-key rows per quiz (50 total).
- Passing score configured at 70%.
- Two recorded attempts are associated with Module 1. Preserve both attempts and the exact assessment version/answer-key semantics that applied when they were submitted.
- Current 5-question format means 4/5 = 80% passes and 3/5 = 60% fails, assuming integer percentage scoring. Confirm the production RPC behaviour in staging; do not alter the pass mark without approval.

## Module-by-module review

| Module | Current focus | Review finding |
|---|---|---|
| 1 | Understanding Artificial Intelligence | Mostly strong foundational questions on AI definition, everyday example, hallucination, official-source verification and human accountability. A tender-deadline question overlaps with Module 9. |
| 2 | Getting Started with AI Tools | Relevant tool-selection, official app installation, data minimisation, controlled comparison and fresh-chat questions. |
| 3 | Mastering Prompt Engineering: The IMPACT Method | Contains a terminology conflict: one item asks what “People” means, while the controlling course framework is **Intent, Material, Perspective, Audience, Constraints, Template**. The question about output format is also not a direct test of the six IMPACT components. |
| 4 | AI for Everyday Life | Good practical examples: meal planning, budgeting, study support, health boundaries and itinerary verification. |
| 5 | AI for Productivity and Work | Relevant meeting minutes, source checking, spreadsheet formula testing, truthful CVs and workplace policy. |
| 6 | AI for Business and Entrepreneurship | Practical business validation and arithmetic. The contribution/break-even items should state assumptions clearly and align with the taught worked example. |
| 7 | Creating Content with AI | Relevant brand voice, content calendar, poster accuracy, image/voice rights and substantiated claims. |
| 8 | Building Practical AI Workflows | Relevant workflow sequence, placeholders, stock confirmation, measurement and human approval for consequential actions. |
| 9 | Responsible and Safe AI Use in Kenya | Relevant credentials, minimisation, official-source verification, bias and impersonation/M-Pesa safety. Tender-deadline verification duplicates Module 1. |
| 10 | Final Practical Project and Next Steps | Strong project evidence, verification, privacy, accountable workflow and reflection questions. |

## Recommended targeted corrections

1. **Module 3 terminology:** replace the “People” item with a question that tests the actual six-part IMPACT model. A proposed item:
   - Prompt: “Which option correctly expands the six IMPACT components used in this course?”
   - Options: (A) Intent, Material, Perspective, Audience, Constraints, Template; (B) Information, Method, People, Action, Context, Timing; (C) Intent, Message, Platform, Audience, Content, Tracking; (D) Input, Model, Process, Answer, Check, Test.
   - Correct: A.
   - Explanation: IMPACT is the course's structured prompt framework; verification and iteration are separate follow-up steps.

2. **Module 3 application:** consider replacing the generic format question with an applied scenario requiring learners to identify missing audience or material context in a prompt. This better assesses application rather than memorisation.

3. **Module 1 / Module 9 duplication:** keep official-source verification as a learning outcome in both modules, but vary the scenario. For example, use an AI-generated public-service opening-hours claim in Module 1 and retain the procurement deadline scenario in Module 9.

4. **Module 6 arithmetic:** verify the KSh 120 cost / KSh 200 selling price / KSh 8,000 fixed-cost example against the lesson and workbook. State that the KSh 80 contribution is before any additional variable costs, and that break-even volume is simplified under the stated assumptions.

5. **Module 10 capstone alignment:** update one question, if necessary, to explicitly assess the approved portfolio of three practical AI-assisted tasks: task/outcome, full IMPACT prompt, AI output, human edits, verification, privacy/safety and reflection. The 30-day plan is an optional extension, not a replacement for the three-task portfolio.

## Suggested replacement strategy

- Do not replace all 50 questions indiscriminately: most items are relevant, understandable and practical.
- Prepare a small, targeted replacement set for the terminology and duplication issues, plus any capstone mismatch confirmed by the final lesson review.
- Preserve the current Module 1 attempt history. Any changed question must be versioned so old attempts remain interpretable with their original questions and answer keys.
- Do not silently edit existing answer-key rows or change the 70% threshold.
- Before release, independently validate all correct options, explanations, question ordering, answer randomisation and score calculation in staging.

## Data safeguards

This was a read-only review. No production quiz/question/answer-key updates were made. No learner attempts, enrolments, lesson progress, payments, submissions, reviews or certificates were modified.
