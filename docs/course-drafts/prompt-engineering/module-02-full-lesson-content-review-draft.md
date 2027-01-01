# Prompt Engineering Masterclass — Module 2 lesson drafts

**Course ID:** `40809cc7-84bd-42c5-85ef-574f672f9384`  
**Course slug:** `prompt-engineering-masterclass`  
**Module:** 2 — Structured Prompts for Complex Tasks  
**Module ID:** `fd796d63-9b05-43fe-bdb4-5bf26d97a091`  
**Status:** Editorial review draft only. Preserve the three existing lesson IDs, titles, order and durations. Do not paste into production until reviewed and approved.

All examples are fictional training scenarios.

---

## Lesson 4 — Understand: Structured Prompts for Complex Tasks

**Lesson ID:** `b6f943f4-5f61-43d6-9fde-c28f9868b343`  
**Duration:** 15 minutes

### Learning outcomes
Learners can decompose a complex request into objectives, inputs, stages, constraints and deliverables; identify dependencies; and define acceptance criteria for each stage.

### Why this matters

A complex request often combines several different jobs. Asking a model to “research, analyse, recommend and prepare a launch plan” in one sentence can lead to skipped steps, blended assumptions and an answer that is difficult to verify.

A structured prompt breaks the work into manageable stages. It defines what each stage receives, what it should produce and what must be checked before moving forward. Structure improves visibility; it does not make unsupported information reliable.

### Decompose the task

Use this sequence:

1. **Objective:** state the decision or deliverable the work should support.
2. **Subtasks:** break the work into logical stages.
3. **Inputs:** identify the source material each stage may use.
4. **Dependencies:** specify which outputs must exist before the next stage.
5. **Constraints:** state scope, exclusions, privacy and evidence requirements.
6. **Deliverables:** define the format and level of detail.
7. **Acceptance criteria:** state how a person will judge each output.

### Worked example: fictional service launch brief

A fictional training provider wants to prepare an information pack for a new short course. The work can be divided into:
- Stage 1: organise the confirmed course facts.
- Stage 2: identify missing information that must be confirmed by staff.
- Stage 3: draft a learner-facing overview using only approved facts.
- Stage 4: prepare a checklist for human review.

The model should not invent accreditation, trainer qualifications, prices, dates, outcomes or certificate recognition. If those details are not supplied, it should mark them as unresolved.

### Demonstration prompt

“Help prepare a draft information pack for a fictional short course. Work in four stages: (1) extract confirmed course facts from the supplied notes, (2) list missing or conflicting details, (3) draft a learner-facing overview using only confirmed facts, and (4) create a review checklist. Do not invent accreditation, recognition, trainer credentials, dates, prices or outcomes. Show which source supports each factual statement. Stop and ask for clarification where a missing fact is essential. Return each stage under a separate heading.”

### When to use staged prompting

Use stages when a task has dependencies, different source types, a need for review between steps or a risk that the model may combine assumptions with facts. A short task may not need a multi-stage prompt. Do not add complexity for its own sake.

### Guided practice
1. Choose a complex but low-risk task.
2. Define the final deliverable and intended reader.
3. Break the task into three to five stages.
4. Identify inputs and dependencies for each stage.
5. Define one acceptance criterion per stage.
6. Ask ChatGPT to produce only Stage 1.
7. Review Stage 1 before requesting Stage 2.

### Common mistakes
- Combining unrelated tasks in one instruction.
- Failing to state what source material may be used.
- Asking for recommendations before collecting required facts.
- Allowing later stages to treat assumptions as confirmed inputs.
- Omitting a stop-and-clarify instruction.
- Using an elaborate process for a task that needs only a short prompt.

### Knowledge check

**1. What is the main benefit of decomposing a complex task?**  
A. It guarantees a correct answer.  
B. It makes stages, dependencies and review points easier to see.  
C. It removes the need for source material.  
D. It prevents all model errors.  
**Correct answer: B.** Decomposition improves control and makes outputs easier to verify.

**2. A course overview requires an accreditation status that has not been confirmed. What should the prompt instruct the model to do?**  
A. Invent a plausible accreditation statement.  
B. Use a generic badge.  
C. Mark the information as missing and request authorised confirmation.  
D. State that all courses are accredited.  
**Correct answer: C.** Claims about recognition must be confirmed by an authoritative source.

**3. When should a learner avoid multi-stage prompting?**  
A. When the task is simple and can be completed clearly in one step.  
B. When a task has important dependencies.  
C. When several outputs require separate review.  
D. When source facts need to be checked.  
**Correct answer: A.** Structure should fit the task, not add unnecessary overhead.

### Recap
Break complex work into stages with defined inputs, dependencies, deliverables and acceptance criteria. Review each stage before treating it as input to the next.

### Reflection
Which task you perform could be split into stages? What must be verified before the next stage begins?

---

## Lesson 5 — Apply: Structured Prompts for Complex Tasks

**Lesson ID:** `0c643a8c-83a4-4695-a6cf-361dfa9a7e26`  
**Duration:** 15 minutes

### Demonstration goal
Build a staged prompt and show how to stop, review and correct the work between stages.

### Why this matters
A checkpoint prevents an extraction error or unsupported assumption from being carried into a briefing or recommendation.

### Learning outcomes
Learners can write a staged prompt, define a checkpoint between stages and prevent unverified assumptions from carrying forward.

### Worked example

A fictional analyst must prepare a short briefing from three public documents. The final briefing should include an executive summary, a comparison table and open questions. The analyst does not want the model to fill gaps from memory.

### Verification and privacy
Use only the approved public source pack and verify each extracted fact against the original. Do not include confidential documents or personal data in practice. Record the source and date, and stop if a reference cannot be traced.

### Step 1 — Extract
Prompt the model to list only facts found in the supplied documents, with source and section references where available. Ask it to flag missing or conflicting information.

### Step 2 — Organise
After checking the extraction, ask the model to group the facts under agreed headings. Do not proceed if key source references are missing or contradictory.

### Step 3 — Draft
Ask for a concise briefing based only on the reviewed fact table. Require the model to distinguish source statements from analysis.

### Step 4 — Review
Ask for a checklist of claims, gaps and questions for a human reviewer. Verify the claims against the original documents.

**Staged prompt:**

“Work only with the three supplied public documents. Stage 1: extract relevant facts into a table with document name, date, section and exact supporting passage or concise source locator. Flag conflicts and gaps. Stop after Stage 1 and wait for review. Do not draft recommendations yet.

After I approve the extracted facts, Stage 2: organise them by topic and identify where the sources disagree. Stop for review.

After approval, Stage 3: draft a one-page briefing. Label source facts and analysis separately. Do not add external facts or infer causation.

Stage 4: list every claim that needs a human check. If a required source is unavailable, state that rather than inventing a reference.”

### Review checkpoints

At each checkpoint, ask:
- Did the model use only the allowed inputs?
- Are source references traceable?
- Were facts changed or paraphrased inaccurately?
- Did assumptions become statements?
- Is the next stage ready to proceed?

### Guided practice
1. Prepare a small source pack.
2. Write a three-stage prompt with a stop point after each stage.
3. Run Stage 1 and inspect source coverage.
4. Correct any omissions or misreadings.
5. Continue only after the output meets the criteria.
6. Record which stage required the most human correction.

### Independent task
Create a staged prompt for a low-risk research, planning or document task. Include stage inputs, outputs, stop conditions, acceptance criteria and a final verification checklist.

### Common mistakes
- Asking the model to continue despite unresolved errors.
- Treating extracted facts as verified without checking sources.
- Losing the source trail between stages.
- Allowing the model to invent missing references.
- Changing the objective halfway through without documenting the change.

### Knowledge check

**1. Why stop after an extraction stage?**  
A. To make the workflow slower.  
B. To review the source facts before they influence later outputs.  
C. To prevent any human input.  
D. To make the model repeat the same text.  
**Correct answer: B.** Early review prevents errors from propagating.

**2. The model provides a source locator that does not exist in the supplied document. What should the analyst do?**  
A. Keep it because it looks precise.  
B. Verify the locator against the original document and remove or correct it if unsupported.  
C. Add a fabricated page number.  
D. Cite the model itself as the source.  
**Correct answer: B.** Traceability must be checked against the actual source.

**3. What should happen when a stage fails its acceptance criteria?**  
A. Continue and hide the issue.  
B. Correct or rerun the stage before using its output downstream.  
C. Treat the failure as an approved assumption.  
D. Delete the original source pack.  
**Correct answer: B.** Later stages should not depend on an unreviewed failure.

### Recap
Use staged prompting with explicit stop points. Review facts and sources before allowing them to flow into later analysis or drafting.

### Reflection
What is the most important checkpoint in your staged workflow, and what evidence would show that it has passed?

---

## Lesson 6 — Guided practice: Structured Prompts for Complex Tasks

**Lesson ID:** `945762cd-10c5-4a72-82ac-8280a12cbda7`  
**Duration:** 15 minutes

### Your challenge
Design a staged prompt for a fictional analyst preparing a structured comparison brief from supplied public documents.

### Learning outcomes
Learners can define a staged task, map dependencies, specify allowed inputs and outputs, set acceptance criteria, use stop conditions and review evidence before continuing.

### Why this matters
Complex prompting is successful when each stage is independently reviewable and errors are prevented from propagating into later decisions.

### Worked example
A fictional analyst compares three public programme notices. Stage 1 extracts dates and eligibility with source locators; the reviewer corrects one misread date before Stage 2 groups the information. The final brief keeps unresolved details visible.

### Guided practice
Follow Parts A–D in order. Use the same source pack for each stage, record each checkpoint and do not proceed until the previous stage meets its acceptance criteria.

### Part A — Define
State the final deliverable, intended reader and three success criteria. Identify one critical error that must stop the workflow.

### Part B — Map the stages
Create three to five stages. For each stage, list:
- purpose;
- allowed inputs;
- expected output;
- dependency;
- acceptance criteria;
- stop condition.

### Part C — Apply
Write a staged prompt that:
- uses only the supplied source pack;
- separates extraction from analysis;
- records source locators;
- marks missing or conflicting information;
- waits for human review at key checkpoints;
- defines the final output format.

Run only the first stage and review it before continuing.

### Verification and privacy
Check every extracted fact against the original source and confirm that source locators, dates and figures are traceable. Use public or synthetic inputs only; do not include confidential documents or personal data. If a stage output cannot be verified, stop before using it in a later stage.

### Part D — Check and improve
Record omissions, unsupported claims and source errors. Revise one instruction and rerun the same stage. Compare the results against the same criteria.

### Common mistakes
Proceeding after an unresolved source error, using different inputs for each stage, failing to define a stop condition, losing source locators and treating a polished recommendation as proof that the earlier extraction was correct.

### Independent task
Design a second staged prompt for a different low-risk task. Ask a reviewer to identify one missing dependency and one condition that should stop the workflow.

### Submission evidence
Submit the task statement, stage map, full prompt, first-stage output excerpt, review notes, revisions and final reflection.

### Success criteria
Clear stages; appropriate inputs; traceable evidence; explicit stop conditions; no unsupported claims; and a documented human review process.

### Knowledge check

**1. What should each stage in a structured workflow define?**  
A. Only a role name.  
B. Purpose, inputs, output and acceptance criteria.  
C. A guarantee of success.  
D. A different business objective.  
**Correct answer: B.** Stage definitions make the workflow testable.

**2. Why should a model wait for review before moving from extraction to recommendation?**  
A. To make the model responsible for approving the facts.  
B. To prevent unverified extraction errors from influencing later analysis.  
C. To avoid checking sources.  
D. To ensure every source agrees.  
**Correct answer: B.** Review checkpoints reduce error propagation.

**3. What is the best evidence that a staged prompt improved?**  
A. The prompt became longer.  
B. The output looks more confident.  
C. The same test meets more pre-defined criteria with fewer or less serious errors.  
D. The model says the workflow is excellent.  
**Correct answer: C.** Improvement must be measured against stable criteria.

### Recap
A staged prompt defines the work, the evidence, the sequence and the points where a person must review before continuing.

### Reflection
Which stage in your workflow should never proceed automatically? Why?
