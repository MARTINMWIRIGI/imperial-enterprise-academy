# Prompt Engineering Masterclass — Module 3 lesson drafts

**Course ID:** `40809cc7-84bd-42c5-85ef-574f672f9384`  
**Course slug:** `prompt-engineering-masterclass`  
**Module:** 3 — Context, Examples and Constraints  
**Module ID:** `bc9b770e-bf30-4300-8cf5-315f18d9d2af`  
**Status:** Editorial review draft only. Preserve existing lesson IDs, titles, order and durations. Do not paste into production until reviewed and approved.

All scenarios are fictional and use synthetic information.

---

## Lesson 7 — Understand: Context, Examples and Constraints

**Lesson ID:** `a6b90a9a-5873-4a2f-9c16-d3549b737668`  
**Duration:** 15 minutes

### Learning outcomes
Learners can distinguish useful context from irrelevant detail, choose examples that demonstrate a pattern, and write constraints that make boundaries and uncertainty explicit.

### Why this matters
Relevant context and explicit examples help a model follow the intended pattern, while minimised inputs reduce distraction and privacy risk.

### Context: enough to do the task, not everything you know

Context explains the situation in which the task should be completed. Useful context may include the audience, purpose, relevant definitions, source material, previous decisions and known limitations.

Irrelevant context can distract the model or increase the chance that important details are missed. Sensitive context may create privacy risks. Use the minimum information needed, and prefer synthetic or anonymised material when possible.

### Examples: show the pattern

An example can demonstrate tone, structure, level of detail or a classification rule. This is sometimes called few-shot prompting when one or more examples are included.

A good example is:
- relevant to the task;
- accurate and approved;
- representative of the output pattern;
- clearly labelled as an example;
- accompanied by an explanation of which features should be copied.

Examples can also mislead. A model may copy accidental errors or treat an example's facts as true in a different case. Tell it which aspects to imitate and which details are case-specific.

### Constraints: define boundaries

Constraints can specify:
- what sources may be used;
- what claims must not be invented;
- required tone, length or language;
- privacy and safety limits;
- what to do when information is missing;
- prohibited actions or decisions;
- when to stop and ask a human.

A constraint should be concrete enough to test. “Be accurate” is useful as a goal but does not tell the model how to handle missing information. “Use only the supplied source pack and mark any unsupported detail as not stated” is more testable.

### Example

A fictional analyst wants a three-paragraph summary of a public report for a non-technical reader.

Context: the reader is a small-business owner with limited time.  
Example: provide a short approved sample showing plain-language style.  
Constraints: use only the supplied report, preserve key figures and dates, do not infer causes, define technical terms and list uncertainties.

### Verification
Check that the example demonstrates only the intended pattern, that its facts are not copied into unrelated cases and that every factual output can be traced to the allowed source. Test the prompt with incomplete information and compare the result with the expected behaviour.

### Demonstration prompt

“Summarise the supplied public report for a non-technical small-business reader. Use plain English and three short paragraphs. Use only the supplied report. Preserve all dates and figures accurately. Do not infer causes or add outside facts. If the report does not answer a question, write ‘not stated in the report’. Use the sample paragraph only as a guide to tone and sentence length; do not copy its subject-specific facts. Finish with three points that need a human source check.”

### Guided practice
1. Write a task that needs a defined audience.
2. Add only context that changes the expected answer.
3. Provide one approved example and specify what to imitate.
4. Add two constraints for missing information and source use.
5. Run the prompt with an incomplete input.
6. Check whether the model marks the gaps correctly.

### Common mistakes
- Oversharing background.
- Giving examples with unverified facts.
- Failing to explain what an example demonstrates.
- Writing vague constraints that cannot be tested.
- Forgetting to specify what to do when information is missing.
- Treating anonymisation as complete when combinations of details can still identify someone.

### Knowledge check

**1. What is the best context to provide?**  
A. Every available business record.  
B. Only relevant, safe information that affects the task.  
C. Unrelated background to make the prompt longer.  
D. Passwords and private identifiers.  
**Correct answer: B.** Context should be relevant and minimised.

**2. Why explain what an example is intended to demonstrate?**  
A. To help the model copy the example's exact facts in every case.  
B. To distinguish the pattern to imitate from details that are specific to the example.  
C. To avoid stating the task.  
D. To guarantee correctness.  
**Correct answer: B.** Examples need boundaries to avoid unintended copying.

**3. Which constraint is easiest to test?**  
A. “Be smart.”  
B. “Make it excellent.”  
C. “Use only the supplied report and mark missing information as ‘not stated’.”  
D. “Write something useful.”  
**Correct answer: C.** It specifies source boundaries and expected behaviour.

### Recap
Provide relevant context, use examples to demonstrate a defined pattern and write concrete constraints. Protect sensitive information and test how the prompt behaves when facts are missing.

### Independent task
Create a prompt for a second low-risk task. Include only necessary context, one approved example, explicit constraints and a test case where information is missing.

### Reflection
Which details in your usual prompts are genuinely useful? Which could be removed without changing the result?

---

## Lesson 8 — Apply: Context, Examples and Constraints

**Lesson ID:** `e7c9c4e2-5bbb-4b7a-9af3-ac4da4e32d79`  
**Duration:** 15 minutes

### Demonstration goal
Improve a prompt by adding a carefully selected example and explicit constraints, then test the prompt with an edge case.

### Why this matters
A prompt can appear clear on an easy example but still fail on ambiguous or sensitive inputs. Testing the boundary conditions reveals whether the instructions are safe and useful.

### Learning outcomes
Learners can prepare a safe context brief, demonstrate a pattern with an example, add testable constraints and evaluate whether the model follows them.

### Demonstration scenario

A fictional analyst is classifying public feedback into three categories: product information, service process and other. The feedback is synthetic. The analyst needs consistent labels and a short reason, not a judgement about the people who wrote it.

### Baseline prompt

“Sort these comments.”

This does not define the categories, input rules or output format.

### Improved prompt

“Classify each supplied synthetic comment into exactly one category: Product information, Service process or Other. Use the category definitions below. If a comment fits more than one category, select the main topic and explain the ambiguity. Do not infer the writer's identity, age, location or intent. Return a table with comment ID, category and a one-sentence reason. If the text is too unclear to classify, use ‘Needs human review’.”

### Add a labelled example

“Example: ‘How do I check the available sizes?’ → Product information. This example demonstrates the category label and concise reason; do not assume every question about a product belongs to this category if its main topic is a service process.”

The example clarifies the pattern, while the category definitions govern the task.

### Verification and privacy
Compare every label with the written category definitions and an expected answer prepared by a human reviewer. Use synthetic or public examples only; remove names, contact details and private messages. Do not infer sensitive traits or identity from the wording.

### Test edge cases

Use:
- a clear example from each category;
- a comment that mentions two topics;
- an incomplete sentence;
- an irrelevant comment;
- a comment containing personal information that should be removed before testing.

Check whether the model applies the categories consistently and avoids inferring personal attributes.

### Guided practice
1. Choose a low-risk classification or formatting task.
2. Define categories or output patterns precisely.
3. Write one approved example for each important pattern.
4. State what the model must not infer.
5. Test normal, ambiguous and incomplete inputs.
6. Compare labels with your expected answers.
7. Revise definitions or constraints and rerun the same test set.

### Independent task
Prepare a prompt pack containing the task, context, category or format definitions, examples, constraints, test cases and a short evaluation report.

### Common mistakes
- Examples that contradict the written rules.
- Categories that overlap without a tie-break rule.
- Constraints that do not say what to do with unclear input.
- Allowing the model to infer personal characteristics.
- Evaluating only easy examples.

### Knowledge check

**1. What is the purpose of a labelled example?**  
A. To replace all task instructions.  
B. To demonstrate a specific pattern or mapping.  
C. To prove the example's facts apply to every input.  
D. To prevent edge cases.  
**Correct answer: B.** Examples clarify the expected pattern but do not replace definitions.

**2. What should a classifier do with an input that cannot be confidently categorised?**  
A. Invent a category.  
B. Guess based on the writer's identity.  
C. Use the defined review or uncertainty route.  
D. Delete the whole dataset.  
**Correct answer: C.** Ambiguous inputs need an explicit safe outcome.

**3. Why test an ambiguous input?**  
A. To see whether the prompt handles realistic boundary cases.  
B. To make the model fail.  
C. To change the success criteria.  
D. To avoid testing clear cases.  
**Correct answer: A.** Edge cases reveal where instructions and definitions need improvement.

### Recap
Use examples to demonstrate a pattern, define categories and tie-breaks, and specify how uncertainty should be handled. Test clear and difficult inputs.

### Reflection
Which edge case is most likely to expose a weakness in your prompt?

---

## Lesson 9 — Guided practice: Context, Examples and Constraints

**Lesson ID:** `dbdd8b42-3a1f-47b6-bd62-9ab4481f0852`  
**Duration:** 15 minutes

### Your challenge
Create a prompt that uses concise context, one or more examples and explicit constraints to complete a low-risk task.

### Learning outcomes
Learners can define a task, prepare minimal context, write a labelled example, add testable constraints, evaluate edge cases and document safe uncertainty handling.

### Why this matters
The exercise demonstrates whether a prompt generalises beyond the example and whether it handles ambiguity without inventing facts or exposing information.

### Worked example
A fictional service desk classifies synthetic enquiries as product information, service process or needs-human-review. A sample demonstrates the output format, while the category definitions—not the sample's wording—govern new cases.

### Guided practice
Follow Parts A–D in order. Use the same synthetic test set for the first and revised prompt and record the result against the same criteria.

### Part A — Define
State the task, audience, expected output and three success criteria.

### Part B — Prepare
Write the minimum context needed. Identify information that must not be supplied. Create one approved example and explain which feature it demonstrates.

### Part C — Apply
Write a prompt with:
- a clear task;
- relevant context;
- approved inputs;
- an example and its intended role;
- explicit constraints;
- output format;
- uncertainty or escalation behaviour.

Run it with a normal input and an edge case.

### Part D — Check and improve
Check whether the model follows the example without copying irrelevant facts. Test missing information and conflicting instructions. Revise one constraint and rerun the same cases.

### Submission evidence
Submit the prompt, example, test inputs, output excerpts, evaluation notes and a short reflection on limitations.

### Success criteria
Relevant context; safe inputs; useful examples; testable constraints; consistent outputs; and explicit handling of uncertainty.

### Verification and privacy
Use synthetic or public inputs, remove personal identifiers and test normal, ambiguous and incomplete cases. Compare the output with human-labelled expected results. If the input cannot be safely classified, use the defined review route rather than guessing.

### Common mistakes
Using contradictory examples, leaving category boundaries undefined, changing the test set after revision, copying example-specific facts and failing to define an uncertainty route.

### Independent task
Create a second prompt pack for a different low-risk classification or formatting task. Include one difficult edge case and a short report explaining whether the prompt passed.

### Knowledge check

**1. What should a learner do if an example conflicts with the written rule?**  
A. Keep both and hope the model chooses correctly.  
B. Correct the conflict before testing.  
C. Remove the task description.  
D. Assume the model will know the intended rule.  
**Correct answer: B.** Contradictory instructions undermine reliable behaviour.

**2. What is the safest way to handle sensitive information in a practice prompt?**  
A. Paste it and ask the model to keep it secret.  
B. Use synthetic or properly approved, minimised information.  
C. Include it in the example only.  
D. Replace only the person's first name.  
**Correct answer: B.** Data minimisation and approved handling are essential.

**3. What demonstrates that a constraint works?**  
A. The prompt contains the word “strict”.  
B. The model says it understands.  
C. Representative tests show the required behaviour, including edge cases.  
D. The output is long.  
**Correct answer: C.** Constraints should be validated through observable tests.

### Recap
Context, examples and constraints work together. Keep them relevant, consistent and testable, then evaluate behaviour with normal and edge-case inputs.

### Reflection
What change would make your prompt safer or more consistent when input information is incomplete?
