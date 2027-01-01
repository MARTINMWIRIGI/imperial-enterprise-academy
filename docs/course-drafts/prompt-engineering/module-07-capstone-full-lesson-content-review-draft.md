# Prompt Engineering Masterclass — Module 7 capstone lesson drafts

**Course ID:** `40809cc7-84bd-42c5-85ef-574f672f9384`  
**Course slug:** `prompt-engineering-masterclass`  
**Module:** 7 — Prompt Engineering Portfolio Capstone  
**Module ID:** `cb6cdfc3-267c-4d3e-a95b-4de6a84044f7`  
**Status:** Editorial review draft only. Preserve existing lesson IDs, titles, order and durations. Do not paste into production until reviewed and approved.

These drafts align with the existing capstone outcome: a portfolio of five tested prompts with baseline and improved outputs, evaluation evidence, safety notes and reflection. Examples are fictional.

---

## Lesson 19 — Capstone brief and success criteria

**Lesson ID:** `1f38df5a-8f3b-452c-bfc9-0ecdd533cc7a`  
**Duration:** 20 minutes

### Learning outcomes
Learners can choose five distinct prompt tasks, define measurable success criteria, design a consistent test method and document the portfolio requirements.

### Why this matters
The capstone demonstrates a repeatable method for designing and improving prompts. It should show the learner's judgement and evidence, not just the model's best-looking responses.

### Capstone purpose

Build a portfolio of five prompts that solve distinct, practical tasks. For each prompt, show the original version, test input, baseline output, improved prompt, improved output, evaluation evidence and limitations. The goal is not to show five polished responses. It is to demonstrate that you can engineer, test and evaluate prompts systematically.

### Choose five distinct tasks

Choose tasks from different categories, for example:
1. structured extraction from a supplied document;
2. source-based summarisation;
3. classification using explicit labels;
4. structured writing for a defined audience;
5. multi-step planning or workflow design.

Do not submit five near-identical writing prompts. Avoid tasks that require sensitive personal data or unauthorised access to live systems.

### Define success criteria for each prompt

Criteria should be specific to the task. Examples:
- extraction: all required fields present and traceable to the source;
- summary: key points preserved, limitations included and no unsupported claims;
- classification: labels follow definitions and ambiguous cases are flagged;
- writing: audience, tone, facts and format are correct;
- planning: dependencies, owners, risks and next steps are identified.

Add critical-failure conditions for privacy, safety, fabricated consequential claims or prohibited actions.

### Design a fair comparison

For each prompt:
- use the same test input for baseline and improved versions;
- keep the model and settings consistent where possible;
- define criteria before comparing outputs;
- change one major prompt variable at a time;
- include at least one edge case;
- record the prompt version and test conditions.

A prompt that succeeds on one input may fail on another. State the limits of the test.

### Portfolio evidence

Each prompt card must include:
1. task and intended user;
2. success criteria;
3. baseline prompt and output;
4. revised prompt and output;
5. test input description;
6. evaluation score and error notes;
7. verification evidence;
8. safety and privacy notes;
9. limitations and next test.

### Guided practice
1. List five distinct tasks.
2. Match each task to a suitable input and output.
3. Define three to five criteria per task.
4. Identify one critical failure per task.
5. Prepare a fixed test input and one edge case.
6. Create a portfolio index and assign a version number to each prompt.

### Common mistakes
- Five prompts that perform the same task.
- Criteria that only assess style.
- No baseline output.
- Different inputs used for the before-and-after comparison.
- No edge cases or critical-failure conditions.
- Claims of improvement without evidence.

### Independent task
Prepare a reviewer guide for your five-prompt portfolio. For each prompt, list the task, success criteria, one critical failure, required evidence and the decision rule for accept, revise or reject.

### Knowledge check

**1. What should the capstone portfolio demonstrate?**  
A. Five long prompts.  
B. Five tested prompts with evidence of evaluation and refinement.  
C. Five unverified AI answers.  
D. Five screenshots without explanation.  
**Correct answer: B.** The capstone assesses prompt design and evidence-based improvement.

**2. Why define criteria before running the tests?**  
A. To avoid changing the standard to fit the output.  
B. To guarantee the model passes.  
C. To make every task identical.  
D. To remove human judgement.  
**Correct answer: A.** Pre-defined criteria make the comparison fairer.

**3. Which is a critical failure?**  
A. A heading could be shorter.  
B. The output uses a different bullet style.  
C. A prompt exposes confidential personal data or fabricates a consequential claim.  
D. The answer includes one extra sentence.  
**Correct answer: C.** Safety and consequential fabrication must be treated as blockers.

### Recap
Select five distinct tasks, define task-specific criteria and test each prompt using a fair baseline/improved comparison. Keep evidence, limitations and safety checks.

### Reflection
Which of your five tasks is hardest to evaluate objectively? What observable evidence would make its criteria clearer?

---

## Lesson 20 — Build, test and document your project

**Lesson ID:** `c3037117-22df-41a9-bbf4-98124028b8f4`  
**Duration:** 20 minutes

### Demonstration goal
Show how to build the five-prompt portfolio, run consistent tests, record evidence and refine prompts without hiding failures.

### Why this matters
A portfolio is credible only when another person can reproduce the tests, inspect the original evidence and understand why a revision was accepted.

### Learning outcomes
Learners can execute the portfolio test plan, record prompt versions, compare outputs, verify claims and document limitations.

### Build the portfolio one prompt at a time

For each task, use the same repeatable cycle:

**1. Define:** write the task and success criteria.  
**2. Baseline:** run the first prompt and save the output.  
**3. Diagnose:** identify specific errors or omissions.  
**4. Refine:** change one major instruction or structure element.  
**5. Retest:** use the same input and criteria.  
**6. Challenge:** run an edge case.  
**7. Verify:** check facts, calculations, source references and safety.  
**8. Document:** record results, version and limitations.

### Worked example: structured extraction

Fictional task: extract the event date, venue and registration deadline from a supplied public event notice.

Baseline prompt: “Extract the event details.”

Improved prompt: “Extract only the event date, venue and registration deadline from the supplied notice. For each field, include the exact supporting text or a source locator. If a field is absent or ambiguous, write ‘not stated’ or ‘unclear’. Do not infer dates from context. Return a three-row table.”

Test a notice with no registration deadline. A successful prompt must report the missing deadline rather than invent one.

### Document the experiment

Use a record like this:

| Field | Record |
|---|---|
| Prompt ID and version | [identifier] |
| Task and criteria | [description] |
| Test input | [synthetic/public source description] |
| Baseline result | [summary or excerpt] |
| Identified failure | [evidence] |
| Revision made | [specific change] |
| Improved result | [summary or excerpt] |
| Edge-case result | [evidence] |
| Verification | [source or test] |
| Limitations | [known gaps] |

### Independent task
Exchange one prompt card with a reviewer. Ask them to run the same test input and one edge case, then compare their findings with yours and document any difference.

### Evaluate the five prompts

The capstone rubric uses five score fields:
- task definition and success criteria — 15;
- prompt structure, context and constraints — 25;
- testing, refinement and output evaluation — 25;
- safety and documentation — 20;
- reflection and limitations — 15.

A high score does not override a critical safety failure. If a prompt leaks data, invents consequential information or bypasses required approval, revise or reject it.

### Guided practice
1. Complete one prompt card from start to finish.
2. Repeat for the remaining four tasks.
3. Keep all baseline and improved outputs.
4. Record test conditions and versions.
5. Verify claims and source references independently.
6. Include an edge case for each prompt.
7. Review the portfolio for duplicate tasks and missing evidence.

### Common mistakes
- Losing the baseline output.
- Changing multiple prompt elements without recording them.
- Using an edge case only after the prompt is final.
- Treating model-generated citations as proof.
- Omitting limitations.
- Scoring the whole portfolio on presentation rather than task performance.

### Knowledge check

**1. What is the correct order for a controlled prompt improvement cycle?**  
A. Publish, then inspect.  
B. Define, baseline, diagnose, refine, retest, verify and document.  
C. Rewrite until satisfied, then delete earlier versions.  
D. Change the model, data and prompt at once.  
**Correct answer: B.** A controlled cycle preserves evidence and makes changes understandable.

**2. A prompt extracts a date that is absent from the source. What should the learner do?**  
A. Keep the date if it seems likely.  
B. Mark it as unsupported, strengthen the missing-field instruction and retest.  
C. Add the date to the source record.  
D. Ignore the error because extraction is mostly correct.  
**Correct answer: B.** Missing information must not be guessed.

**3. Why include limitations in the portfolio?**  
A. To make the work appear weaker.  
B. To show where the prompt has not been tested or cannot safely be used.  
C. To avoid improving prompts.  
D. To replace the evaluation evidence.  
**Correct answer: B.** Limitations help others understand the prompt's safe scope.

### Recap
Build each prompt card using a repeatable test cycle. Preserve baseline evidence, test edge cases, verify outputs and document limitations.

### Reflection
Which prompt changed the most during testing? What evidence explains why the final version is better?

---

## Lesson 21 — Submit, reflect and plan next steps

**Lesson ID:** `c4d43bbd-da14-46e2-92c0-17fa39e9a16c`  
**Duration:** 20 minutes

### Learning outcomes
Learners can check portfolio completeness, reflect on evidence and limitations, and plan a measured next step for maintaining their prompt library.

### Why this matters
A portfolio should remain useful after grading. Clear ownership, scope and maintenance rules prevent an old prompt from being reused after its sources, tools or requirements have changed.

### Worked example
A fictional learner's portfolio includes five tested prompts. Four meet their criteria; one still invents a missing date in an edge case. The learner marks that prompt as restricted, documents the failure and does not recommend it for reuse until it passes a revised test.

### Final submission checklist

Before submitting, confirm:
- five distinct prompt tasks are included;
- every task has a clear objective and success criteria;
- baseline and improved prompts are visible;
- the same test input is used for fair comparison;
- outputs or representative excerpts are included;
- edge cases are documented;
- facts, calculations and source claims are verified;
- privacy and safety considerations are recorded;
- limitations and future tests are explained;
- prompt versions and test conditions are clear.

Do not include passwords, private identifiers, confidential customer records or restricted documents. Use excerpts or synthetic data where appropriate.

### Reflect on evidence, not impressions

For each prompt, answer:
- What did the baseline do well?
- What specific error or gap was found?
- Which prompt change was made?
- Did the same test improve against the original criteria?
- Did the change introduce a new weakness?
- What remains untested?
- Where should a human reviewer remain involved?

Avoid unsupported statements such as “the prompt is 100% accurate” or “this prompt works for every business”.

### Maintain a prompt library

After the course:
- store approved prompts in an authorised location;
- label each prompt with its purpose, owner and version;
- keep input instructions and prohibited-use notes;
- review prompts when source information, tools or policies change;
- retire prompts that no longer meet their criteria;
- record failures and improvements.

### A 30-day next-step plan

**Week 1:** select one prompt and document its intended use, owner and baseline.  
**Week 2:** test normal and edge cases using synthetic or approved inputs.  
**Week 3:** use it in a limited, supervised setting only if approved; record corrections.  
**Week 4:** compare results, update documentation and decide to continue, revise, restrict or retire it.

Do not connect prompts to live systems or automate external actions without separate security, privacy and business approval.

### Guided practice
1. Use the final checklist to audit your portfolio.
2. Select one prompt for future supervised use.
3. Assign an owner and review date.
4. Define a success measure and critical stop condition.
5. Write a 30-day maintenance plan.
6. Identify one prompt you should not reuse and explain why.

### Common mistakes
- Submitting polished outputs without test evidence.
- Claiming general reliability from a small sample.
- Including confidential source material.
- Failing to identify who owns the prompt.
- Keeping obsolete templates in active use.
- Expanding to live automation without approvals.

### Independent task
Choose one prompt from your portfolio and create a 30-day maintenance card with owner, approved use, prohibited use, test cases, success measure, critical stop condition and review date.

### Knowledge check

**1. What is essential in a strong prompt portfolio?**  
A. Five polished answers only.  
B. Five tested prompts with baseline, improved outputs, evaluation, verification and limitations.  
C. A list of AI products.  
D. A claim of perfect accuracy.  
**Correct answer: B.** Evidence of design and testing is central to the capstone.

**2. What should happen to a prompt that repeatedly fails critical tests?**  
A. Keep it active because it is already documented.  
B. Restrict, revise or retire it and record the reason.  
C. Hide the failures.  
D. Remove the test criteria.  
**Correct answer: B.** Prompt systems should be governed by evidence.

**3. Who is responsible for deciding whether a prompt is appropriate for a business task?**  
A. The prompt alone.  
B. The model provider.  
C. The authorised person or organisation using it.  
D. The first generated output.  
**Correct answer: C.** Responsibility remains with the people and organisation deploying the prompt.

### Recap
Submit evidence, reflect on what the tests show and maintain prompts with owners, versions and review dates. Use a small, supervised next step and retire prompts that do not meet their criteria.

### Reflection
What is one prompt you will maintain, one you will revise and one you will avoid using? Explain your evidence.
