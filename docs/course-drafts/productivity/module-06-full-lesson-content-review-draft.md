# Productivity course — full lesson-content draft, Module 6

**Course:** AI for Productivity and Professional Work  
**Course ID:** `2c9685c8-c49a-4241-9d94-67d7aabb7eff`  
**Module:** 6 — Safe Repeatable Work Routines  
**Module ID:** `3dbc7462-525a-48e6-9342-69b4bace5ea9`  
**Status:** Editorial draft for review. Not production content.

Keep existing lesson IDs, titles, order, 15-minute durations and publication settings. No production content or learner data is changed.

---

## Lesson 16 — Understand: Safe Repeatable Work Routines

**Lesson ID:** `8fafc4ae-1aef-4619-904b-2d74ca128740`
**Duration:** 15 minutes

### Learning outcomes

Learners can:
1. Map a repeatable workflow from trigger to completion.
2. Identify inputs, decision points, approvals, exceptions and fallback steps.
3. Set boundaries between AI assistance and actions requiring human approval.

### Opening

A repeatable workflow is a sequence of steps that helps a task happen consistently. Before using AI or automation, understand the process as it currently works. Automating an unclear process can make mistakes happen faster and at a larger scale.

The goal is not to remove people from every step. It is to make routine work clearer while preserving the judgement and approval that matter.

### 1. Map the process

A simple workflow includes:
- **Trigger:** what starts the task?
- **Owner:** who is responsible for the process?
- **Input:** what information is required and where does it come from?
- **Steps:** what happens and in what order?
- **Decision points:** what conditions change the next step?
- **Output:** what is produced?
- **Approval:** who checks or authorises the result?
- **Exception path:** what happens when information is missing or unusual?
- **Record:** what needs to be documented?
- **Fallback:** how does the task continue if the tool is unavailable?

If a process has no clear owner or approval point, clarify it before introducing AI.

### 2. Decide where AI can assist

AI may help classify non-sensitive requests, draft a response, summarise approved information or prepare a checklist. It should not silently send a message, approve a refund, change a financial record, make an employment decision or create an external commitment.

Keep the model's output in a review stage until an authorised person checks it.

### 3. Minimise data and access

Use only the information needed for the task. Exclude sensitive or confidential information unless the organisation has an approved tool, permissions and handling procedure. Limit access to the people and systems that need it.

A workflow should not expose customer or staff details simply because those details might make the AI output more specific.

### 4. Design exceptions

A safe workflow must explain what happens when:
- The input is incomplete.
- The request is urgent or unusual.
- The model produces an uncertain or contradictory result.
- A complaint or sensitive matter is detected.
- The tool is unavailable.
- A person disagrees with the suggested output.

The process should stop and route the case to an appropriate person rather than forcing a guess.

### 5. Measure quality as well as speed

Track time, correction rate, completeness, customer or colleague impact and any errors. Include setup, review and exception-handling time. If the workflow saves time but creates more errors, it may not be an improvement.

### Worked example

A fictional office receives routine requests for copies of public information. AI may help classify the request and draft a response using approved public links. A staff member checks the link and message before sending. Requests involving personal data, complaints or unclear rights are routed to a responsible person.

### Common mistakes

- Automating a process that has not been mapped.
- Giving an AI tool access to more information than it needs.
- Allowing an AI draft to send automatically without approval.
- Failing to define what happens when information is missing.
- Treating a suggestion as an authorised decision.
- Measuring speed while ignoring quality and exceptions.

### Demonstration prompt

> Help map a human-reviewed workflow for this low-risk task: [task]. Identify trigger, owner, authorised inputs, steps, decision points, output, approval, exceptions, records and manual fallback. Do not send messages, change records or make decisions. Flag sensitive, urgent or high-impact cases for a person.

### Knowledge check

**Question 1:** What should happen when an AI-assisted workflow receives a sensitive complaint?

A. The model should decide the outcome automatically.  
B. The complaint should follow the defined human escalation path.  
C. The complaint should be ignored.  
D. The model should invent a response policy.

**Correct answer:** B.

**Question 2:** Why should a manual fallback be documented?

A. So the process can continue safely if the AI tool is unavailable.  
B. So no one needs to review the output.  
C. So the workflow can skip approvals.  
D. So the model can create missing records.

**Correct answer:** A.

### Recap

Map the process before automating. Minimise inputs, retain human approval, define exception paths and measure quality alongside speed.

### Reflection

Which step in a recurring process should never happen without a person checking it?

---

## Lesson 17 — Apply: Safe Repeatable Work Routines

**Lesson ID:** `f6ea1f10-90d4-4aa0-abd6-3cd5f6e8338f`
**Duration:** 15 minutes

### Demonstration goal

Design a safe workflow for preparing a daily internal activity summary from approved, non-sensitive information.

### Fictional scenario

A fictional community office records the number of public enquiries received each day and the general categories of enquiry. The source contains aggregate counts only. It does not include names, phone numbers or private messages.

The task is to prepare an internal summary for a coordinator.

### Step 1 — Define the trigger and owner

- Trigger: the end of the working day.
- Owner: the office coordinator.
- Input: approved aggregate counts and category labels.
- Output: a short internal summary.
- Approval: coordinator checks the result before sharing.
- Fallback: use the standard manual template.

### Step 2 — Define the steps

1. Collect the approved aggregate summary.
2. Check that the totals and categories are complete.
3. Ask AI to organise the information into the standard headings.
4. Compare the output with the source.
5. Correct any errors or unsupported statements.
6. Obtain coordinator approval.
7. Save the approved summary in the authorised location.

### Step 3 — Add decision points

If the totals do not reconcile, stop and check the source. If a request contains personal information or a complaint, do not include it in the general summary; route it to the responsible person. If AI is unavailable, complete the template manually.

### Step 4 — Use a bounded prompt

> Prepare a short internal activity summary from these approved aggregate figures. Use the headings: Total enquiries, Main categories, Items requiring follow-up and Data checks. Do not infer customer identities, causes, satisfaction or outcomes. If totals do not reconcile, flag the issue and do not guess. Do not send the summary or change any records.

### Step 5 — Verify the output

Check totals, labels, date, completeness and wording. Ensure that no personal information has been introduced. Confirm that all follow-up items are supported by the source and that the coordinator approves the final summary.

### Step 6 — Document the workflow

Record the trigger, owner, input, steps, approval, exception path and fallback. Note how the workflow will be reviewed if the process or tool changes.

### Practice prompt

> Review this proposed workflow for [low-risk task]. Identify missing owners, unclear inputs, unsafe data, steps without approval, exception cases and missing fallback. Suggest improvements, but do not assume any policy or authority that has not been supplied.

### Instructor checkpoint

Ask learners what should happen if the source totals do not reconcile. Ask why the AI tool should not automatically update the source spreadsheet.

### Knowledge check

**Question:** The daily totals do not match the source sheet. What should the workflow do?

A. Ask AI to make the totals look consistent.  
B. Stop the summary and send the discrepancy for human checking.  
C. Delete the inconsistent category.  
D. Publish the summary anyway.

**Correct answer:** B.

### Recap

A human-reviewed workflow has clear inputs, steps, approval, exception handling and a manual fallback. AI supports a bounded step; it does not own the process.

---

## Lesson 18 — Guided practice: Safe Repeatable Work Routines

**Lesson ID:** `991219e8-e5d4-4d8d-b455-7b5771f6004d`
**Duration:** 15 minutes

### Your challenge

Choose one low-risk recurring task, such as preparing an internal weekly update, organising a non-sensitive checklist or summarising public information.

Do not select a task that requires confidential information, high-impact decisions or automatic external commitments.

### Part A — Map the current process

Record:
- Trigger.
- Process owner.
- Inputs and where they come from.
- Current steps.
- Output.
- Approval point.
- Common delays or errors.

### Part B — Propose an AI-assisted step

Identify one small step where AI may help. Explain why a template, search or manual method may or may not be better.

### Part C — Add controls

Complete the following:
- Permitted inputs:
- Information to exclude:
- Human reviewer:
- Approval before use:
- Exception cases:
- Escalation route:
- Manual fallback:
- Record to retain:

### Part D — Test the workflow

Use fictional or authorised non-sensitive information. Ask AI to help with the selected step. Compare the result with the original source and record at least one check.

If the AI output is wrong, incomplete or uncertain, stop and correct it. Do not allow it to send a message or change a record.

### Part E — Evaluate

Compare the current and proposed process. Consider:
- Time spent, including review.
- Quality and completeness.
- Corrections required.
- Privacy and access.
- What happens when the tool is unavailable.

### Submission evidence

Submit:
1. Current process map.
2. Proposed process map.
3. AI prompt and output, if used.
4. Input and privacy rules.
5. Human approval and exception path.
6. Manual fallback.
7. Short evaluation and reflection.

### Success criteria

- Every step has a clear purpose.
- Inputs are appropriate and minimised.
- Human approval is explicit.
- Exceptions are handled safely.
- The process has a manual fallback.
- The learner evaluates quality as well as time.

### Reflection

What would make you stop using the AI-assisted workflow and return to the manual process?

---

## Editorial and technical review checklist

- [ ] All lessons teach process mapping and safe human-reviewed workflows.
- [ ] AI is not presented as an autonomous approver or decision-maker.
- [ ] Sensitive and high-impact exceptions have a human route.
- [ ] The manual fallback is clear.
- [ ] Activities use non-sensitive or fictional data.
- [ ] Quiz and answer-key alignment is reviewed separately.
- [ ] Existing IDs, titles, order and durations are preserved.
- [ ] Mobile and desktop rendering is checked before release.

**Production status:** No production records changed. This is an editorial draft on the Academy review branch only.
