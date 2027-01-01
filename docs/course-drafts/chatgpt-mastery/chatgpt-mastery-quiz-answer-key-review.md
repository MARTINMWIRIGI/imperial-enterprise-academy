# ChatGPT Mastery — quiz and answer-key review

**Course ID:** `498546fc-e547-4f7c-8539-1731cc520b93`  
**Course slug:** `chatgpt-mastery-kenyan-small-business-owners`  
**Review date:** 2027-01-01  
**Status:** Read-only review and proposed improvement plan. No quiz, question, answer-key or learner-attempt records were changed.

## 1. Production snapshot

A read-only query of the nine module quizzes found:

- 9 published module quizzes.
- 3 questions and 3 answer keys in each quiz (27 questions and 27 keys total).
- Passing score set to 70 for every quiz.
- 0 recorded attempts for each of these nine quizzes at the time of the query.
- Question topics are generally aligned to the module themes and answer explanations are present.

The zero-attempt finding is a snapshot only. Recheck immediately before any future assessment migration. It does not establish that there are no learners currently enrolled or that no new attempts can be recorded after the query.

## 2. Strengths

The existing questions cover useful core safeguards and practical concepts:
- choosing low-risk tasks and keeping human accountability;
- privacy and safe input handling;
- prompt audience, constraints and feedback;
- audience-led content planning and factual claim checks;
- customer-service escalation and unconfirmed commercial terms;
- safe datasets and independent formula checking;
- realistic planning and human approval;
- workflow documentation and pilot measurement;
- capstone evidence and responsible next steps.

Each question has four options, a stored correct-option index and an explanation. The reviewed answer-key indices are within the available option range.

## 3. Main issue: three questions with a 70% pass threshold

With three equally weighted questions, each correct answer represents approximately 33.33 percentage points. A learner who gets two correct scores approximately 66.67%, which is below the 70% threshold. In practice, a learner must answer all three questions correctly to pass.

This may be intentional, but it is a harsh and coarse threshold for a short formative knowledge check. The exact portal calculation and rounding behaviour must be confirmed in the application source before changing any threshold.

## 4. Recommended options for review

**Preferred learning-quality option:** expand each quiz to a suitable number of questions, such as 5–8, while maintaining a clear spread across the module's learning outcomes. A 5-question quiz gives more useful diagnostic coverage than three items, though a 70% threshold still needs an explicit rounding rule.

For any expanded quiz:
- create a new version or otherwise preserve historical assessment meaning;
- retain existing quiz and question records if attempts may exist;
- do not silently replace questions linked to historical attempts;
- confirm the portal's score calculation, rounding and attempt handling;
- verify answer-key indices against the displayed option order;
- test all answer choices and explanations in a preview environment.

**Alternative for a short three-question check:** retain the three items but explicitly decide whether the intended threshold is 2/3 or 3/3. Do not simply change 70 to 67 without checking whether the portal rounds or truncates scores and whether that policy matches the Academy's assessment standard.

## 5. Module coverage review

| Module | Coverage represented in current questions | Suggested additional coverage |
|---|---|---|
| 1 — Start Here | Safe first task, secrets, human accountability | Distinguish drafting, research and decision-making; recognise hallucination and tool limits |
| 2 — Safe Setup | Authorisation, anonymisation, uncertainty | Account/security settings, data minimisation and source verification |
| 3 — Prompting | Audience, constraints, targeted feedback | Task/context/output format, unknowns and controlled iteration |
| 4 — Marketing | Audience/objective, claims, channel adaptation | Content measurement, image rights, customer evidence and calls to action |
| 5 — Customer Service | Response structure, escalation, proposal unknowns | Payment-status safety, customer privacy, neutral discovery and approved follow-up |
| 6 — Administration and Data | Safe data, formula verification, procedure structure | Missing/duplicate data, revenue versus profit and document approval/versioning |
| 7 — Planning and Automation | Weekly plan, human approval, fallback | Workflow triggers/owners, dependencies, test cases and stop conditions |
| 8 — AI Playbook | Approved tasks, pilot measures, stopping a workflow | Ownership, input rules, version control and exception handling |
| 9 — Capstone | Evidence, Academy review, measured next step | Five workflow cards, privacy rule sheet, before/after evidence and 30-day plan |

## 6. Proposed question-writing standard

For a future version, write questions that:
- assess a stated module outcome;
- use realistic Kenyan SME or professional scenarios without implying fictional facts are real;
- have one unambiguously best answer;
- use plausible distractors that represent common misconceptions;
- avoid trick wording and unnecessary negative constructions;
- explain why the correct option is correct;
- test application and judgement, not only memorised wording;
- do not require learners to share real personal or confidential data.

## 7. Release safeguards

Before any live assessment change:
1. Re-read current quiz, question, answer-key and attempt counts.
2. Inspect the learner quiz component and confirm score rounding, pass calculation, retries and historical-attempt behaviour.
3. Prepare a versioned migration plan that preserves historical attempts and answer interpretation.
4. Test the full quiz flow using a non-production account and all answer combinations relevant to the pass threshold.
5. Verify the learner's score display, pass state, feedback and certificate eligibility path.
6. Obtain explicit release approval.

**No live assessment rows were changed in this review.**