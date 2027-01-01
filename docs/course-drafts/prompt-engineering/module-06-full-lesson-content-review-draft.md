# Prompt Engineering Masterclass — Module 6 lesson drafts

**Course ID:** `40809cc7-84bd-42c5-85ef-574f672f9384`  
**Course slug:** `prompt-engineering-masterclass`  
**Module:** 6 — Prompting Across Text, Research and Workflows  
**Module ID:** `fd79a54b-20dd-46a7-a87c-8d5000737cf1`  
**Status:** Editorial review draft only. Preserve existing lesson IDs, titles, order and durations. Do not paste into production until reviewed and approved.

All examples are fictional. Tool use and external actions require separate authorisation.

---

## Lesson 16 — Understand: Prompting Across Text, Research and Workflows

**Lesson ID:** `36cb663a-baec-41ec-9eb9-a96dc38bfa35`  
**Duration:** 15 minutes

### Learning outcomes
Learners can adapt prompt structures for drafting, analysis, research and supervised workflows; identify the different evidence needs of each task; and define where human approval is required.

### Why this matters
The same prompt structure can support many tasks, but the evidence, risks and approval required differ. Choosing the right review method prevents a good-looking answer from being used for the wrong purpose.

### One structure, different task types

A prompt still needs a task, context, inputs, constraints, output and review. What changes is the type of evidence and evaluation required.

**Writing:** define audience, purpose, tone, source facts and format. Review factual claims, rights, clarity and suitability.

**Analysis:** define the question, data, metric, period and method. Check data quality, calculations, assumptions and limitations.

**Research:** define the question, source hierarchy, time period and evidence requirements. Open and verify sources, check dates and distinguish source statements from interpretation.

**Workflow support:** define trigger, inputs, stages, tools, permissions, approvals, exceptions and fallback. Do not assume the model can or should take external actions.

### Research requires traceable evidence

A research prompt should not ask a model to “find proof” for a preferred conclusion. It should ask a neutral question and define acceptable sources. For current or consequential claims, prioritise primary sources and check publication dates. Do not accept invented references or citations that do not support the claim.

### Verification, privacy and safety
For research, open each source, confirm its issuing body and publication date, and check that it supports the claim. For analysis, recalculate figures and inspect data definitions. For workflow design, use synthetic scenarios and check permissions, data access, reversibility and human approval. Do not place confidential records or credentials in unapproved tools.

### Tool and workflow boundaries

A tool-enabled assistant may be able to search, calculate or interact with an application. Tool use introduces additional questions:
- Is the tool authorised?
- What data will it receive?
- What permissions does it have?
- Can it change or send something externally?
- Is the action reversible?
- Who approves the result?

A prompt cannot replace access controls or formal permission.

### Worked example

A fictional analyst is preparing a short report about a public government programme. The research prompt should ask for official source documents, publication dates, eligibility details and a list of unresolved questions. The analyst must open the official sources and verify every important statement before the report is circulated.

### Demonstration prompt

“Research the supplied question using current primary sources where available. State the publication date and issuing organisation for each source. Separate direct source facts from your interpretation. Do not invent citations or claim that a source supports a statement unless it does. If current information cannot be verified, state that clearly. Return a concise findings table, source list and unresolved questions for human review.”

### Guided practice
1. Choose a low-risk task from writing, analysis, research or workflow design.
2. Identify the evidence required for a good result.
3. Write the prompt with task-specific inputs and constraints.
4. Define the human review point.
5. Test the prompt with a normal and incomplete input.
6. Verify the output against the original evidence.

### Common mistakes
- Using a writing prompt for a calculation without defining metrics.
- Asking research prompts to support a preferred answer.
- Trusting citations without opening sources.
- Treating an AI-generated summary as a primary source.
- Giving a workflow tool more permission than the task needs.
- Failing to distinguish drafting from external action.

### Knowledge check

**1. What is especially important in a research prompt?**  
A. A request to agree with the user's preferred conclusion.  
B. Source requirements, dates, traceable evidence and clear uncertainty.  
C. A long role-play description.  
D. A request for citations whether or not sources exist.  
**Correct answer: B.** Research requires verifiable evidence and transparent limitations.

**2. Why does a workflow prompt need an approval boundary?**  
A. Because tool-enabled workflows may affect external systems or people.  
B. Because every prompt must be a poem.  
C. To guarantee no errors.  
D. To remove all logs.  
**Correct answer: A.** Permissions and approvals must match the impact of the action.

**3. What should a learner do with a citation that cannot be opened or does not support the claim?**  
A. Keep it because it looks official.  
B. Treat it as verified.  
C. Find and check a reliable supporting source or remove the claim.  
D. Ask the model to invent a new citation.  
**Correct answer: C.** A citation must be traceable and relevant.

### Recap
Adapt the prompt to the task. Writing needs editorial and factual checks; analysis needs data and method checks; research needs traceable sources; workflows need permission, approval and fallback controls.

### Independent task
Choose two task types from writing, analysis, research or workflow design. Write a prompt for each and create separate evaluation checklists that name evidence, privacy boundaries and the required human approval.

### Reflection
Which of these task types requires the strongest evidence in your work? What is your verification method?

---

## Lesson 17 — Apply: Prompting Across Text, Research and Workflows

**Lesson ID:** `83abae20-240d-44c2-8b39-f88330ef6523`  
**Duration:** 15 minutes

### Demonstration goal
Show how to adapt a prompt for a research summary and a workflow outline while keeping source verification and tool permissions explicit.

### Why this matters
A research answer and a workflow design may look similar on screen, but one makes claims about sources while the other proposes changes to a process. They need different safeguards before use.

### Learning outcomes
Learners can write task-specific prompts, distinguish research output from workflow recommendations and identify external actions that require approval.

### Worked example A — Research summary

Fictional task: prepare a summary of an official public notice.

Prompt:
“Summarise the supplied official notice for a non-specialist reader. Identify the issuing body, publication date, stated purpose, eligibility conditions and deadlines. Quote or paraphrase only what appears in the supplied notice. Mark missing details as ‘not stated’. Do not infer eligibility for an individual. Return a table and a list of questions that require confirmation from the issuing body.”

Review the output against the original notice. Verify every date and condition. Do not treat the model's interpretation as an official decision.

### Worked example B — Workflow outline

Fictional task: design an internal process for routing routine enquiries.

Prompt:
“Design a draft workflow for routing synthetic customer enquiries. Include trigger, input, category, owner, next step, exception route and audit record. Do not connect to an inbox, send messages, create customer records or take external action. Flag any category that requires staff review. Include a manual fallback.”

The workflow output is a design proposal, not an executed automation.

### Compare task-specific evaluation

For research, check source traceability, dates, completeness and uncertainty. For workflow design, check owners, permissions, exception handling, privacy and reversibility.

### Guided practice
1. Prepare a small public source for research and a separate synthetic workflow scenario.
2. Write one prompt for each task.
3. Define distinct success criteria.
4. Run both prompts.
5. Verify research claims against the source.
6. Check the workflow for unsafe permissions or missing human review.
7. Record what would be required before either output could be used in a real process.

### Independent task
Submit two prompts: one research prompt and one workflow-design prompt. Include test inputs, outputs or excerpts, separate evaluation checklists and a note explaining what must be approved before real use.

### Common mistakes
- Treating the model's research answer as a source.
- Confusing a workflow proposal with a deployed automation.
- Omitting the source date.
- Asking the model to decide a person's eligibility.
- Assuming tool access means permission to act.
- Forgetting a manual fallback.

### Knowledge check

**1. What is the correct status of a workflow outline created by an AI assistant?**  
A. It is automatically deployed.  
B. It is a draft design that needs review and separate implementation approval.  
C. It is an approved company policy.  
D. It is a completed customer action.  
**Correct answer: B.** A design is not the same as a live workflow.

**2. Which check is most relevant to a research summary?**  
A. Whether the source can be opened and supports the stated claim.  
B. Whether the output contains many headings.  
C. Whether the model sounds certain.  
D. Whether the report is long.  
**Correct answer: A.** Research claims need source verification.

**3. Which instruction best limits workflow risk during a design exercise?**  
A. “Take whatever action is needed.”  
B. “Do not connect to live systems or take external action; include human review and manual fallback.”  
C. “Send the result automatically.”  
D. “Use all available data.”  
**Correct answer: B.** Explicitly restricting actions keeps the exercise in design mode.

### Recap
Use task-specific prompts and task-specific evaluation. Research needs source verification; workflow design needs permission boundaries, review and fallback.

### Reflection
What extra approval would be required before your workflow design could interact with a real system?

---

## Lesson 18 — Guided practice: Prompting Across Text, Research and Workflows

**Lesson ID:** `c2fe9850-f342-4f0f-a8b8-b05b15168d63`  
**Duration:** 15 minutes

### Your challenge
Create and test prompts for two distinct tasks: a source-based research summary and a supervised workflow design.

### Learning outcomes
Learners can define two distinct tasks, prepare appropriate evidence and inputs, write task-specific prompts, evaluate results and identify the approvals required before real use.

### Why this matters
The exercise demonstrates that prompt quality depends on task fit: a research claim needs a traceable source, while a workflow design needs safe permissions, ownership and a fallback.

### Worked example
A fictional analyst summarises a public government notice and separately designs a draft route for synthetic enquiries. The research summary is checked against the notice; the workflow is checked for owners, permissions and manual fallback. Neither output is treated as an official decision or a deployed automation.

### Guided practice
Follow Parts A–D in order. Keep the research source fixed and the workflow scenario synthetic; record separate evaluation results for each.

### Part A — Define
For each task, state the user, purpose, output and success criteria. Identify the risks and evidence needed.

### Part B — Prepare
For research, choose a public source and record its title, issuing body and date. For workflow design, use a synthetic scenario and identify data, permissions, owners and exception cases.

### Part C — Apply
Write one prompt for each task. Include source rules and uncertainty behaviour in the research prompt. Include permission limits, human review and fallback in the workflow prompt.

### Part D — Check and improve
Verify every research claim against the original source. Inspect the workflow for unsafe actions and missing decision points. Revise one instruction in each prompt and record the effect.

### Submission evidence
Submit both prompts, source or synthetic input description, output excerpts, task-specific evaluation checklists and remaining limitations.

### Success criteria
Distinct task definitions; appropriate evidence; traceable claims; explicit workflow boundaries; and human review.

### Common mistakes
Using a research answer as a source, treating a workflow design as a live automation, omitting publication dates, giving tools excessive permissions and failing to define who approves external actions.

### Independent task
Ask a reviewer to assess a second research prompt and workflow prompt. Record one source-verification gap and one workflow permission risk, then revise both.

### Knowledge check

**1. Why should research and workflow prompts use different success criteria?**  
A. Because the tasks have different evidence and risk requirements.  
B. Because prompts must always be different lengths.  
C. To make evaluation subjective.  
D. To avoid checking either output.  
**Correct answer: A.** Each task must be evaluated against what it is meant to achieve.

**2. What should happen if a research source is outdated for the question?**  
A. Hide its date.  
B. Use it as current without qualification.  
C. Find a current authoritative source or clearly state the limitation.  
D. Change the question to fit the source without noting it.  
**Correct answer: C.** Currency matters when the question depends on current information.

**3. What is required before a workflow design is connected to live systems?**  
A. A confident prompt.  
B. Appropriate security, privacy, permission, testing and business approvals.  
C. A social media post announcing it.  
D. No further review.  
**Correct answer: B.** Live implementation requires more than a prompt draft.

### Recap
Demonstrate that you can adapt prompt design and evaluation to research and workflows. Verify evidence and keep external actions under authorised control.

### Reflection
What is one limitation of your research prompt and one risk in your workflow prompt that you would address before real use?
