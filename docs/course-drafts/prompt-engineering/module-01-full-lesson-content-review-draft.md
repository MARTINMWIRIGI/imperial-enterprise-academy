# Prompt Engineering Masterclass — Module 1 lesson drafts

**Course ID:** `40809cc7-84bd-42c5-85ef-574f672f9384`  
**Course slug:** `prompt-engineering-masterclass`  
**Module:** 1 — Prompt Engineering Foundations  
**Module ID:** `287ddccb-2457-4274-91dc-5938ea629d3f`  
**Status:** Editorial review draft only. Preserve the three existing lesson IDs, titles, order and durations. Do not paste into production until reviewed and approved.

All scenarios and figures are fictional training examples.

---

## Lesson 1 — Understand: Prompt Engineering Foundations

**Lesson ID:** `560a6261-2cb9-45a1-b0a8-961e687ce7ea`  
**Duration:** 15 minutes

### Learning outcomes
By the end, learners can define prompt engineering, distinguish task/context/constraints/output requirements, and evaluate a response against observable success criteria.

### Why this matters
A well-specified prompt makes expectations visible, but only testing and review show whether it is suitable for the task.

### Privacy and safety
Use public or synthetic source material for practice. Do not include passwords, PINs, one-time codes, private customer records, confidential reports or personal identifiers in an unapproved AI tool. Share only the minimum input needed for the task.

### The core idea

Prompt engineering is the deliberate design and testing of instructions given to an AI system so that its output better fits a defined task. It is not magic wording, a secret phrase or simply making a prompt longer. A prompt is an input specification. The result still depends on the model, available context, tools, ambiguity and the quality of the source information.

A useful starting structure is:

- **Task:** what should be done?
- **Context:** what background is relevant?
- **Inputs:** what information may be used?
- **Constraints:** what must be included, avoided or treated as unknown?
- **Output:** what form should the response take?
- **Review:** how will a person judge whether it is acceptable?

### Worked example

A fictional analyst needs a one-page summary of three publicly available reports. A vague request such as “research this market” leaves the market, period, sources and output unclear.

A stronger prompt states the exact question, provides the three source texts or links, asks for a comparison table, requires claims to be attributed to sources and instructs the model to mark missing evidence. It also asks the analyst to identify facts that require independent confirmation.

### Demonstration prompt

“Summarise the three supplied public reports for a business analyst. Task: compare the reported market trends over the periods stated in the sources. Context: this is an initial desk-research brief, not an investment recommendation. Inputs: use only the three supplied reports. Constraints: do not add facts from memory, do not infer causation, identify conflicting figures and label missing information. Output: a table with claim, source, date, evidence and limitation, followed by five concise findings. Review: list claims that need independent verification.”

### Success criteria

Before running a prompt, define what a good output must do. Criteria might include factual support, completeness, relevance, structure, clarity and safe handling of inputs. Avoid criteria such as “sounds intelligent” or “looks impressive” because they are difficult to test.

### Guided practice

1. Choose a small, low-risk task.
2. Write a baseline prompt in one sentence.
3. Define three observable success criteria.
4. Add only the context and constraints needed.
5. Run the same test input with both prompts.
6. Compare the outputs using the same criteria.
7. Record the strongest improvement and any remaining weakness.

### Common mistakes
- Adding role-play language without clarifying the task.
- Giving contradictory or vague instructions.
- Supplying irrelevant background that distracts from the objective.
- Treating a confident answer as evidence.
- Changing many prompt elements at once and not knowing what helped.
- Reusing a prompt without testing new cases.

### Independent task
Create a prompt card for a second low-risk task. Include task, context, approved inputs, constraints, output format, review criteria and a source-check step. Test it with one normal case and one incomplete case.

### Knowledge check

**1. What is prompt engineering?**  
A. Finding a phrase that guarantees a correct answer.  
B. Designing and testing instructions against a defined task and criteria.  
C. Making every prompt as long as possible.  
D. Asking AI to make final decisions.  
**Correct answer: B.** Prompt engineering is systematic task specification and evaluation, not a guarantee.

**2. Which prompt is easiest to evaluate?**  
A. “Tell me everything.”  
B. “Be brilliant.”  
C. “Compare the three supplied policy documents in a table and identify differences in scope, dates and obligations.”  
D. “Write something useful.”  
**Correct answer: C.** It defines the task, inputs and output dimensions.

**3. Why define success criteria before prompting?**  
A. To make every model produce the same wording.  
B. To judge the output consistently rather than relying on style or confidence.  
C. To avoid checking facts.  
D. To remove the need for context.  
**Correct answer: B.** Criteria make comparisons and improvement measurable.

### Recap
Prompt engineering begins with a clear task, relevant context, allowed inputs, explicit constraints, a defined output and a review method. Test the prompt and the output; do not assume that a well-written prompt guarantees truth.

### Reflection
What would count as a successful result for one task you perform regularly? How could you measure it?

---

## Lesson 2 — Apply: Prompt Engineering Foundations

**Lesson ID:** `5301bdeb-2661-46c2-8e10-6babcb2de51d`  
**Duration:** 15 minutes

### Demonstration goal
Show a controlled before-and-after prompt test using the same task and input.

### Why this matters
A controlled comparison helps isolate whether a prompt change improved the result, rather than confusing prompt effects with different source material or test conditions.

### Learning outcomes
Learners can create a baseline prompt, add one useful prompt element, compare outputs fairly and record limitations.

### Worked example

A fictional analyst is preparing a comparison of three public service providers. The analyst has a short fact sheet containing service categories and published contact channels. The exercise does not require personal data or invented market rankings.

**Baseline prompt:**  
“Compare these providers.”

This is underspecified. It does not say which aspects to compare, which information is authoritative or how to present uncertainty.

**Improved prompt:**  
“Compare the three providers using only the supplied fact sheet. Task: create a neutral comparison for a reader deciding which provider to contact for more information. Compare service category, published contact channel and any stated service limitation. Do not rank providers or infer quality. Mark missing details as ‘not stated in the supplied material’. Output a table followed by three questions the reader should ask each provider.”

### Verification and privacy
Use only the fixed, approved source pack and compare claims with the original material. Keep personal or confidential information out of the test. Record source names, dates, prompt version and any unsupported claim; remove or verify unsupported output before use.

### Run a controlled test

Keep the source material and model constant. Change only the prompt. Compare both outputs against:
- coverage of the requested fields;
- whether every claim is supported by the supplied material;
- whether missing details are visible;
- clarity and consistency;
- whether the model introduced unsupported rankings.

A prompt improvement is meaningful only if the output improves against the task criteria.

### Improve with one variable

If the model invents a ranking, add a constraint: “Do not rank or recommend a provider.” Run the same test again. Record the prompt version, output, error and correction. Then test a source with missing contact details to see whether the prompt handles incomplete information.

### Guided practice

1. Choose a small task and prepare a safe, fixed input.
2. Save a baseline prompt and output.
3. Define three to five success criteria.
4. Add one instruction, context item or output requirement.
5. Rerun the same input.
6. Score both outputs against the same criteria.
7. Test one edge case and note what the prompt still cannot handle.

### Independent task

Create a one-page experiment record with the baseline prompt, revised prompt, fixed test input, both outputs or excerpts, scoring criteria, observed difference, failure case and next improvement.

### Common mistakes
- Comparing outputs from different inputs.
- Changing the model and prompt simultaneously.
- Scoring only tone or formatting.
- Removing a difficult test because it exposes a weakness.
- Calling a prompt “robust” after one successful response.

### Knowledge check

**1. What should remain constant in a fair before-and-after prompt test?**  
A. The test input and evaluation criteria.  
B. Every prompt instruction.  
C. The output text.  
D. The model's answer.  
**Correct answer: A.** Keep the task and evaluation conditions stable to understand the effect of the change.

**2. The revised prompt is clearer but still invents a missing contact detail. What should happen?**  
A. Publish the detail.  
B. Add a missing-information constraint and test the same case again.  
C. Remove the source material.  
D. Assume the invented detail is correct.  
**Correct answer: B.** Identify the failure, revise the relevant instruction and retest.

**3. What does one successful test establish?**  
A. The prompt will always work.  
B. The model is now factually reliable.  
C. The prompt worked for that tested case under those conditions.  
D. Human review is no longer required.  
**Correct answer: C.** Evidence is limited to the cases and conditions tested.

### Recap
Use a baseline, fixed input and shared criteria. Change one variable, rerun the same test and record the result. Keep edge cases and limitations in the prompt documentation.

### Reflection
Which one prompt change produced a measurable improvement? What test would challenge that improvement?

---

## Lesson 3 — Guided practice: Prompt Engineering Foundations

**Lesson ID:** `25f8908c-ba09-441c-b53d-344a06f769f0`  
**Duration:** 15 minutes

### Your challenge
Build and test a prompt for a fictional analyst who needs a structured brief from supplied public information.

### Learning outcomes
Learners can define a prompt task, prepare a safe source pack, build a structured prompt, test it fairly, verify claims and document limitations.

### Why this matters
A prompt experiment develops repeatable judgement: the learner must show why the prompt is suitable and what evidence would cause it to be revised or rejected.

### Worked example
A fictional analyst compares three public programme notices. The prompt asks for dates, eligibility and contact routes, but instructs the model to mark missing details rather than infer them. The learner opens each notice to verify the extracted facts.

### Guided practice

### Part A — Define
Write the exact task, intended reader and expected deliverable. State three success criteria and one failure the prompt must prevent.

### Part B — Prepare
Select a short, non-confidential source pack. Record the source names and dates. Write a baseline prompt and prepare a scoring checklist. Do not use private or confidential data.

### Part C — Apply
Use this structure:

- Role: [only if a relevant viewpoint is useful]
- Task: [specific action and deliverable]
- Context: [brief background]
- Inputs: [approved source material]
- Constraints: [limits, unknowns and prohibited assumptions]
- Output: [table, report, list or schema]
- Review: [assumptions and verification steps]

Run the prompt and save the output.

### Part D — Check and improve
Score the output against your criteria. Check factual support, completeness, instruction-following, clarity and safety. Revise one element and rerun the same input. Test one incomplete or ambiguous case.

### Submission evidence
Submit the task statement, baseline and revised prompts, test input description, output excerpt, scoring notes, verification checks and a reflection.

### Success criteria
A clear task; relevant inputs; explicit boundaries; a usable output; evidence of controlled testing; visible human verification; and honest limitations.

### Common mistakes
Changing the input and prompt at the same time, scoring only writing style, hiding failed test cases, accepting a citation without opening it and claiming that one successful test proves reliability.

### Knowledge check

**1. Why should the same test input be used for the baseline and revised prompt?**  
A. To make the outputs identical.  
B. To make the comparison more meaningful.  
C. To avoid checking the result.  
D. To prevent the model from using context.  
**Correct answer: B.** Stable inputs help isolate the effect of the prompt change.

**2. Which is the best response to an unsupported claim in the output?**  
A. Keep it if it sounds professional.  
B. Verify it against a reliable source or remove it.  
C. Add a citation invented by the model.  
D. Hide the claim in a footnote.  
**Correct answer: B.** Unsupported claims must be verified or excluded.

**3. What should be recorded when a prompt is improved?**  
A. Only the final wording.  
B. Prompt version, test input, output, criteria and limitations.  
C. The user's passwords.  
D. A promise of perfect performance.  
**Correct answer: B.** Version and test records make results reproducible and reviewable.

### Recap
A prompt experiment is a small evidence-based cycle: define, prepare, apply, check and improve. Keep the test fair and record what still fails.

### Reflection
What would you test next before reusing this prompt on a new task?
