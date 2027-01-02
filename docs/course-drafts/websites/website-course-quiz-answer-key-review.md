# Build Websites with AI — quiz and answer-key review

**Course ID:** `2d3e4037-3021-4709-9e1e-f398ac632311`  
**Course slug:** `build-websites-with-ai`  
**Review date:** 2027-01-01  
**Status:** Read-only audit and improvement specification. No live quiz, question, answer-key or attempt rows were changed.

## 1. Production snapshot

The seven published module quizzes each contain three questions and three answer keys:
- 7 published quizzes;
- 21 questions and 21 answer keys;
- passing score 70 for each quiz;
- unlimited attempts (`attempts_allowed = 0`);
- 0 recorded attempts for each quiz at the time of the query.

The zero-attempt result is a point-in-time snapshot. Recheck immediately before any migration.

## 2. Confirmed quality issue

The same three generic question patterns repeat in all seven modules, with only the module title substituted:
1. agree the audience, user task, page requirements and acceptance checks;
2. test mobile layout, navigation, forms, links and factual details after an AI-generated page looks good on a laptop;
3. generate a draft and review accuracy, accessibility, security and rights.

These are useful overall website principles, but they do not adequately assess the distinct outcomes of website planning, writing a brief, information architecture, copy/design, responsive implementation, publishing/security and capstone delivery.

The stored answer-key indexes are within the four-option range in the reviewed data and each question has an explanation.

## 3. Scoring issue

The learner quiz RPC rounds the percentage to an integer before applying the pass mark. With three questions:
- 2/3 rounds to 67%;
- 3/3 is 100%.

A 70% pass mark therefore requires 3/3 correct answers. This is an all-or-nothing threshold for a short quiz.

## 4. Module-specific coverage needed

| Module | Current generic coverage | Additional assessment topics needed |
|---|---|---|
| 1 — Website Planning and AI Foundations | Brief, device testing, AI review | Website types, visitor goals, platform trade-offs, maintenance capacity |
| 2 — Write a Website Brief | Brief, device testing, AI review | Confirmed vs missing facts, scope/exclusions, content owners, acceptance criteria |
| 3 — Plan Pages and User Journeys | Brief, device testing, AI review | Sitemap vs XML sitemap, navigation labels, user journey and dead-end detection |
| 4 — Website Copy and Visual Direction | Brief, device testing, AI review | Evidence-based copy, image rights, visual hierarchy, contrast and calls to action |
| 5 — Build and Test Responsive Websites | Brief, device testing, AI review | Semantic HTML, keyboard focus, responsive layout, form validation and regression testing |
| 6 — Publish, Secure and Maintain | Brief, device testing, AI review | DNS/HTTPS, secret management, backups/recovery, form testing and maintenance ownership |
| 7 — Website Launch Capstone | Brief, device testing, AI review | Working implementation, end-to-end user journey, launch evidence, known issues and handover |

## 5. Recommended replacement approach

Prepare 5–8 course-specific questions per module. Include:
- a mix of knowledge and practical scenario questions;
- one unambiguously best answer;
- plausible distractors tied to common mistakes;
- clear explanations;
- answer keys checked against option order;
- at least one question on the module's most important safety or quality requirement.

Keep the assessment formative and aligned with the actual lessons. Do not use generic website questions as substitutes for assessing module-specific outcomes.

## 6. Release safeguards

Before a live assessment update:
1. Re-read current quiz, question, answer-key and attempt counts.
2. Confirm the exact score rounding and pass calculation in `submit_course_quiz`.
3. Decide whether to expand question count or intentionally adjust the threshold.
4. Use a versioned assessment strategy if question meaning changes.
5. Preserve historical attempts and answer interpretation.
6. Test all pass/fail combinations in a preview with non-production accounts.
7. Verify learner history and certificate eligibility.

**No live assessment records were changed in this review.**