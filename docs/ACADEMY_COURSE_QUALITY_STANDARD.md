# Imperial Enterprise Academy — Course Quality Standard

**Status:** Controlling specification for curriculum work  
**Applies to:** All seven published courses, all 54 modules, 168 lessons, quizzes, capstones and companion resources.  
**Implementation branch:** `academy/course-excellence-phase-1`

## 1. Non-negotiable safeguards
- Keep course IDs, module IDs, lesson IDs, quiz IDs, learner accounts, enrolments, payment records, lesson progress, quiz attempts, submissions, reviews and certificates intact.
- Do not edit production course records as part of drafting. Prepare and review source content first.
- Do not silently change historical assessment meaning or grading. Material quiz changes require explicit versioning and a migration/release plan.
- Never expose personal learner information, payment references, secrets or credentials in course examples, exports or repository files.
- Preserve existing course names, catalogue prices, URLs and learner-facing workflows unless a separately approved change requires otherwise.
- Clearly label fictional examples, assumed figures and unverified claims.

## 2. Required lesson architecture
Every concept lesson must include:
1. Clear title and estimated duration.
2. Measurable learning outcomes.
3. Why the skill matters and when to use it.
4. Accurate, topic-specific explanation with plain-language definitions.
5. A worked example relevant to Kenyan learners and businesses.
6. A practical AI demonstration with a reusable prompt or workflow.
7. Human verification steps and limitations.
8. Privacy, safety, accessibility, legal or ethical considerations relevant to the topic.
9. Common mistakes and troubleshooting.
10. Guided practice with clear steps.
11. Independent task and a tangible deliverable.
12. Knowledge check or reflection.
13. Concise recap and references for changing or consequential claims.

Guided-practice lessons must contain task instructions, required inputs, step-by-step activity, success criteria, submission evidence and reflection. Apply/demonstration lessons must show a real workflow, expected output, review checkpoints and common failure cases.

## 3. Teaching quality
- Teach the actual module subject; never fill a lesson with generic marketing, customer-discovery or AI-introduction text unless it directly serves that lesson outcome.
- Each lesson must add new knowledge. Avoid copy-and-paste explanations across modules and courses.
- Explain terms before using them. Avoid unexplained acronyms and awkward insertion of lowercase module names into scripts.
- Use examples grounded in Kenyan SMEs, professionals, schools and mobile-first realities where appropriate.
- Do not present fictional examples, illustrative prices, performance improvements or market statistics as verified facts.
- Distinguish what AI can draft or assist with from what requires human judgement, evidence, testing or approval.

## 4. Assessment standard
- Questions must assess the lesson/module outcomes, not merely repeat phrases from the lesson.
- Use plausible distractors and explain why the correct answer is correct; explain misconceptions where useful.
- Avoid ambiguous questions, answer-key mismatches and repeated question templates.
- Ensure the passing threshold is mathematically achievable with the question count. A three-question quiz with a 70% threshold effectively requires 3/3; use an adequate question count or an explicitly justified scoring policy.
- Keep historical attempts interpretable. Version assessments rather than silently rewriting their meaning.

## 5. Capstone standard
Each course must have a distinct, observable deliverable and a rubric aligned to that deliverable. A single generic AI-prompt rubric is not suitable for every course.
- AI for Entrepreneurs: evidence-based SME AI adoption/pilot plan.
- Productivity: working professional productivity system and before/after measures.
- AI Skills: portfolio of three practical AI-assisted tasks with prompts, outputs, human edits and verification notes.
- Digital Marketing: measurable 14-day campaign pack.
- Websites: responsive, working website with tested user journey and launch evidence.
- ChatGPT Mastery: five-workflow small-business playbook and adoption plan.
- Prompt Engineering: five tested prompts with baseline/improved outputs and evaluation notes.

## 6. Framework consistency
For the AI Skills course, use one consistent IMPACT framework in lessons and resources:
- Intent
- Material
- Perspective
- Audience
- Constraints
- Template

Testing, verification and iterative improvement are a separate follow-up workflow, not substitute expansions of the IMPACT acronym.

## 7. Accessibility, mobile and usability
- Design activities and examples for smartphone-first learners and limited-bandwidth contexts.
- Use descriptive headings, meaningful link text, readable contrast, keyboard-operable interactions and accessible document structure.
- For website projects, include responsive behaviour, semantic structure, keyboard navigation, visible focus, form labels, contrast and appropriate text alternatives.

## 8. Research and references
- Verify time-sensitive platform features, legal guidance, standards and technical recommendations against current primary sources before publishing.
- Prefer official documentation and standards bodies; date-stamp guidance that may change.
- For Kenyan privacy examples, consult current Office of the Data Protection Commissioner guidance and applicable law.
- For web accessibility, use WCAG 2.2 as the reference baseline unless a newer applicable standard is approved.
- For website security, use current OWASP guidance and explain the limits of beginner-level checks.

## 9. Definition of done
A lesson or resource is ready only when it is accurate, topic-specific, original, practical, accessible, internally consistent, reviewed against its learning outcomes and supported by working exercises. A course is ready only when its lessons, assessments, capstone, workbook and certificate eligibility rules align.

## 10. Release gates
1. Draft in version-controlled source files.
2. Review course/module/lesson alignment and cross-resource consistency.
3. Validate assessment keys and rubrics.
4. Run technical, accessibility and learner-flow QA.
5. Review migration and historical-attempt implications.
6. Pilot with learners and resolve critical/high-severity defects.
7. Obtain explicit release approval before changing production records or deploying.
