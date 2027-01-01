# Prompt Engineering Masterclass — Module 4 lesson drafts

**Course ID:** `40809cc7-84bd-42c5-85ef-574f672f9384`  
**Course slug:** `prompt-engineering-masterclass`  
**Module:** 4 — Reusable Prompt Systems  
**Module ID:** `476cc9e4-27d5-49c4-a69a-642afb89767f`  
**Status:** Editorial review draft only. Preserve existing lesson IDs, titles, order and durations. Do not paste into production until reviewed and approved.

All examples are fictional and use synthetic information.

---

## Lesson 10 — Understand: Reusable Prompt Systems

**Lesson ID:** `a30e7606-87b1-4013-8eac-dbd91954ae28`  
**Duration:** 15 minutes

### Learning outcomes
Learners can explain the difference between a one-off prompt and a reusable prompt template, identify stable instructions and variable inputs, and document version, owner, test cases and limitations.

### Why this matters
A prompt template can be reused safely only when its purpose, inputs, boundaries and review rules are clear to every person who uses it.

### From a single prompt to a reusable system

A one-off prompt is written for one task instance. A reusable prompt template separates stable instructions from fields that change each time. A prompt system may also include source requirements, examples, test cases, review checklists and a human approval process.

Reusable does not mean universally suitable. A template should state its intended use and the situations where it must not be used.

### Stable instructions and variable fields

Stable instructions usually include:
- task purpose and expected output;
- approved source rules;
- tone and format requirements;
- privacy and safety boundaries;
- uncertainty behaviour;
- review criteria.

Variable fields may include:
- product or project name;
- audience;
- date range;
- source documents;
- confirmed facts;
- requested length or language.

Use clear placeholders such as [approved product facts] rather than vague fields such as [details]. Explain what belongs in each field and whether it is mandatory.

### Worked example: reusable report summary template

Stable instruction: summarise only the supplied source and identify missing evidence.

Variable fields:
- [source document];
- [intended reader];
- [reporting period];
- [questions to answer];
- [required format].

Review rules: verify every figure and date against the source, preserve uncertainty and remove unsupported conclusions.

### Prompt template

“Task: prepare a [report type] for [intended reader].  
Source: use only [approved source material].  
Period: [confirmed date range].  
Questions: answer [specific questions].  
Constraints: preserve source meaning, do not invent figures or dates, mark missing information and distinguish facts from interpretation.  
Output: [required structure and length].  
Review: list figures, claims and limitations that require a human check.”

### Maintain the prompt

A reusable prompt should have:
- a name and purpose;
- an owner;
- version number and change history;
- approved input guidance;
- test cases and expected behaviour;
- limitations and prohibited use;
- review date.

Do not place secrets or private customer records inside a shared template. Use placeholders and approved storage.

### Guided practice
1. Select a task repeated at least occasionally.
2. Identify stable instructions and variable inputs.
3. Create explicit placeholders with input guidance.
4. Add source, privacy and uncertainty rules.
5. Define the expected output and review checklist.
6. Test the template with two different synthetic inputs.
7. Record where the template needs customisation.

### Common mistakes
- A template with vague placeholders.
- Missing input validation.
- Reusing the prompt for a different task without testing.
- No version or owner.
- Saving confidential examples in a shared library.
- Treating a template as an approved automated process.

### Knowledge check

**1. What makes a prompt reusable?**  
A. It has many paragraphs.  
B. It separates stable instructions from clearly defined variable inputs and includes review rules.  
C. It contains real customer records.  
D. It is never changed.  
**Correct answer: B.** Reusability depends on clear fields, purpose and controls.

**2. What should a placeholder such as [source material] explain?**  
A. Nothing; users should guess.  
B. What type of approved information belongs there and what must be excluded.  
C. A password.  
D. The model's internal configuration.  
**Correct answer: B.** Input guidance reduces misuse and ambiguity.

**3. Why assign an owner and version to a prompt template?**  
A. To make the template impossible to edit.  
B. To support accountability, review and change tracking.  
C. To guarantee all outputs are correct.  
D. To avoid testing.  
**Correct answer: B.** Ownership and versioning help maintain a reliable prompt system.

### Recap
A reusable prompt separates stable instructions from variable inputs and documents purpose, owner, version, tests and limits. Reuse only within its intended scope.

### Independent task
Convert a second low-risk prompt into a reusable template. Include required and optional fields, an out-of-scope rule, two tests and a named owner.

### Reflection
Which prompt you already use could become a template? What input instructions and review rules are missing?

---

## Lesson 11 — Apply: Reusable Prompt Systems

**Lesson ID:** `3e3faa53-8498-4565-bc68-1bead934b289`  
**Duration:** 15 minutes

### Demonstration goal
Convert a one-off prompt into a reusable template, then test it with different inputs and a missing-field case.

### Why this matters
A template that works for one example may fail when fields are missing or sources conflict. Testing portability prevents silent errors during reuse.

### Learning outcomes
Learners can create clear placeholders, validate required inputs, test template portability and document when human review is required.

### Worked example

A fictional analyst repeatedly prepares a short summary of public reports. Each report has a different title, date and set of findings, but the same summary structure is required.

**One-off prompt:**  
“Summarise this report for my manager.”

**Reusable template:**  
“Prepare a summary of [report title] for [intended reader]. Use only [approved report text or source]. Reporting period: [confirmed period]. Answer these questions: [questions]. Return: purpose, key findings, supporting evidence, limitations and follow-up questions. Do not add external facts, invent missing figures or treat recommendations as established outcomes. List claims that require a human source check.”

### Verification and privacy
Use public or synthetic source material and confirm each output against the original. Do not place passwords, private customer records or confidential reports in a shared template or unapproved tool. Test that missing fields and conflicting sources remain visible rather than being guessed.

### Test the template

Test A: complete source and all required fields supplied.  
Test B: source missing a date.  
Test C: two reports contain conflicting figures.  
Test D: a user asks the template to produce a recommendation outside its intended scope.

Expected behaviour: complete summaries for supported information; clear missing-field flags; visible conflicts; and a stop or clarification request when the task exceeds scope.

### Improve the template

If the model ignores a missing date, add a required field check before drafting. If it blends conflicting figures, require a source-by-source comparison. Keep the same test set after changes so results remain comparable.

### Guided practice
1. Choose a one-off prompt you understand.
2. Identify stable and variable parts.
3. Convert variable details into named placeholders.
4. State required and optional fields.
5. Add source, privacy and output rules.
6. Test two normal inputs and one incomplete input.
7. Record the version and limits.

### Independent task
Submit a reusable prompt template with field instructions, test cases, expected behaviour, output example, review checklist and a short change log.

### Common mistakes
- Placeholders that do not specify format or source.
- No response when a required field is missing.
- Template scope that is too broad.
- Different test cases for each version.
- No record of changes.

### Knowledge check

**1. What should a reusable template do when a required input is missing?**  
A. Invent a value.  
B. Mark the gap and request the required information or use an approved fallback.  
C. Ignore the missing field.  
D. Use a random value.  
**Correct answer: B.** Missing inputs should be handled explicitly.

**2. Why test a template with different inputs?**  
A. To see whether it remains useful within its intended scope.  
B. To make every answer identical.  
C. To avoid documenting limitations.  
D. To prove it works for all tasks.  
**Correct answer: A.** Portability must be tested across representative cases.

**3. What should a change log record?**  
A. Only the final prompt text.  
B. Version, date, change, reason and test result.  
C. Private user details.  
D. Unverified performance claims.  
**Correct answer: B.** Change history helps explain and review prompt behaviour.

### Recap
Turn one-off prompts into templates with named fields, input rules and test cases. Validate missing and conflicting information before reuse.

### Reflection
Which input field is most likely to be misunderstood by another user? How could you make its instructions clearer?

---

## Lesson 12 — Guided practice: Reusable Prompt Systems

**Lesson ID:** `c1b03e8c-4996-48bc-8d61-40c2cfbc3c8e`  
**Duration:** 15 minutes

### Your challenge
Create a reusable prompt system for a recurring, low-risk task.

### Learning outcomes
Learners can define a template's scope, separate stable instructions from variable fields, specify required inputs, test normal and out-of-scope cases and document ownership and maintenance.

### Why this matters
A reusable prompt becomes a system only when another person can understand its inputs, test its behaviour and know when not to use it.

### Worked example
A fictional weekly report template requires a reporting period, approved source file and intended reader. If the source file or date range is missing, it stops and asks for clarification instead of inventing a value.

### Guided practice
Follow Parts A–D in order. Use the same test cases for the first and revised version, and record whether the template correctly handles missing and out-of-scope requests.

### Part A — Define
State the task, intended users, scope and output. List at least two situations where the template must not be used.

### Part B — Design
Separate stable instructions from variable fields. For each placeholder, state the expected information, format and whether it is required. Add source, privacy, uncertainty and output constraints.

### Part C — Test
Prepare two ordinary synthetic inputs, one incomplete input and one out-of-scope request. Run the same template on all cases.

### Part D — Review
Score output quality and instruction-following. Record missing-field behaviour, unsupported claims and human correction. Revise one instruction and rerun the same tests.

### Submission evidence
Submit the template, field guide, test cases, outputs or excerpts, evaluation notes, version history and limitations.

### Success criteria
Clear scope; understandable placeholders; safe input rules; predictable missing-field handling; repeatable tests; and an assigned owner.

### Verification and privacy
Use synthetic or public test inputs. Confirm that every output is traceable to its source, required fields are validated and private details are not stored in the shared template. Test that out-of-scope requests trigger a stop or human clarification.

### Common mistakes
Saving private examples in a shared library, leaving required fields ambiguous, failing to test an out-of-scope request, omitting an owner and treating a template as universally reliable.

### Independent task
Ask another person to use your template with a fresh synthetic input. Record where they misunderstood a field and revise the field guide or instruction.

### Knowledge check

**1. What is a required field?**  
A. A detail that can be guessed.  
B. An input needed to complete the task safely or correctly.  
C. A decorative heading.  
D. A private credential.  
**Correct answer: B.** Required fields should be supplied or explicitly handled as missing.

**2. What is a useful out-of-scope test?**  
A. A normal input with all fields complete.  
B. A request that asks the template to do a different task it was not designed for.  
C. Repeating the same input without changes.  
D. Checking spelling only.  
**Correct answer: B.** Scope tests reveal whether the template recognises its boundaries.

**3. What makes a prompt system maintainable?**  
A. No owner and no version.  
B. Clear documentation, test cases, limitations and scheduled review.  
C. A claim that it never fails.  
D. Hidden instructions no user can inspect.  
**Correct answer: B.** Maintenance requires ownership and evidence.

### Recap
A prompt system includes the template, field guidance, test cases, review rules, version history and limitations.

### Reflection
What would trigger a review or retirement of your reusable prompt?
