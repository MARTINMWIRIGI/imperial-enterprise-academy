# ChatGPT Mastery for Kenyan Small Business Owners — Module 8 lesson drafts

**Course ID:** `498546fc-e547-4f7c-8539-1731cc520b93`  
**Course slug:** `chatgpt-mastery-kenyan-small-business-owners`  
**Module:** 8 — Build Your Business AI Playbook  
**Module ID:** `3cd90364-511b-4d83-bb02-91618bc1a720`  
**Status:** Editorial review draft only. Do not paste into production until reviewed and approved.

All examples are fictional. A playbook is an internal guide for supervised use; it is not permission to automate live business decisions.

---

## Lesson 15 — Create Your Business AI Playbook

**Lesson ID:** `b9648035-3afe-4027-9265-9b24e95fd6dd`  
**Duration:** 18 minutes  
**Lesson type:** Concept lesson

### Learning outcomes

By the end of this lesson, a learner can:
1. Select a small number of suitable business tasks for AI assistance.
2. Document reusable prompts, approved inputs, expected outputs and review steps.
3. Assign owners and define boundaries for each workflow.
4. Create a simple playbook that can be tested, maintained and improved.

### What is a business AI playbook?

A business AI playbook is a practical internal guide explaining where AI may help, how staff should use it and what checks must happen before an output is relied on. It should be small enough to use and specific enough to prevent unsafe improvisation.

It is not a list of every possible AI tool. It is not a promise that AI will save a particular amount of money or time. Start with a few repeatable, low-risk tasks where the business can judge output quality.

### Why this matters
A written playbook turns individual experimentation into a controlled team practice. It helps staff know what is permitted, who checks the result and when to stop.

### Choose suitable use cases

Score each possible task against:
- how often it occurs;
- how much time it takes;
- whether the input is safe to use;
- how easy the output is to verify;
- the likely effect of an error;
- whether a person can approve the result;
- whether a simpler non-AI method would work just as well.

Good starting tasks may include drafting an internal checklist, simplifying a public product description or preparing a first draft of a non-sensitive meeting agenda. Avoid beginning with payment decisions, sensitive customer profiling, employment decisions or unsupervised external actions.

### Six parts of a useful playbook entry

1. **Purpose and owner:** name the task, intended outcome and responsible person.
2. **Approved inputs:** define what information may be supplied and what must never be entered.
3. **Prompt and workflow:** record the prompt, steps and any approved example.
4. **Expected output:** specify format, quality criteria and what a successful result looks like.
5. **Review and escalation:** explain verification, approval and exception handling.
6. **Maintenance:** record version, review date, known limitations and how staff report problems.

### Worked example: fictional neighbourhood service business

A fictional repair service wants a reusable prompt for turning an approved public service description into a short customer FAQ.

**Playbook entry:**
- Purpose: draft a first version of a public FAQ.
- Owner: service manager.
- Inputs: approved public service description and confirmed service hours.
- Prohibited inputs: customer records, private job notes, passwords and payment details.
- Prompt: ask for five common questions and short answers using only supplied facts; mark missing details.
- Output: numbered FAQ with a verification list.
- Review: service manager checks technical accuracy, pricing and promises before publication.
- Escalation: technical, safety, legal or unusual questions go to a qualified person.
- Maintenance: review when service details or policies change.

### Prompt to create a playbook entry

“Help document a supervised AI workflow for this low-risk business task: [task]. Return purpose, owner, approved inputs, prohibited information, prompt, expected output, verification checklist, approval point, exception route, manual fallback, version and review date. Do not assume the tool is approved for confidential data or live system access. Mark missing business policies as [to be confirmed].”

### Build a small playbook

Start with two or three tasks, not dozens. For each task, test whether the prompt works with ordinary and unusual inputs. Include examples of an acceptable output and a failure case. Keep the playbook where authorised staff can find the current version. Make it clear which prompts are drafts and which are approved for use.

### Guided practice

1. List five routine tasks.
2. Select two low-risk tasks with clear success criteria.
3. Draft a playbook entry for each.
4. Ask ChatGPT to identify missing safeguards.
5. Confirm the inputs and review steps with the responsible person.
6. Test using synthetic information.
7. Record what needs to change before any real use.

### Independent task

Create two playbook entries, each with purpose, owner, approved inputs, prompt, expected output, review checklist, escalation, fallback and review date. Include one example of an output that should be rejected.

### Common mistakes

- **Too many use cases at once:** start small and test carefully.
- **No owner:** every workflow needs an accountable person.
- **Unclear data rules:** list allowed and prohibited inputs.
- **No review criteria:** define how staff decide whether an output is acceptable.
- **No failure route:** include escalation and a manual fallback.
- **Prompts left unmaintained:** review them when tools, policies or business facts change.
- **Assuming AI is always cheaper:** compare total effort, including checking and correcting outputs.

### Knowledge check

**1. What is the main purpose of a business AI playbook?**  
A. To replace all staff judgement.  
B. To document suitable use cases, approved inputs, prompts, checks, owners and boundaries.  
C. To guarantee a specific financial return.  
D. To give every tool access to business data.  
**Correct answer: B.** A playbook makes supervised use repeatable and accountable.

**2. Which task is the most suitable starting point for a supervised AI workflow?**  
A. Automatically approve every customer refund.  
B. Decide which employee should be dismissed.  
C. Draft an internal checklist from approved, non-sensitive information.  
D. Transfer money without human review.  
**Correct answer: C.** A low-risk, reviewable drafting task is a safer starting point.

**3. What should every playbook entry identify?**  
A. Only the name of the AI tool.  
B. An owner, allowed inputs, review steps and exception route.  
C. A promise that the output is always correct.  
D. The personal data of all customers.  
**Correct answer: B.** Clear ownership and controls make the workflow usable and safer.

### Recap

A useful playbook records **purpose, owner, approved inputs, prompt, expected output, review, escalation and maintenance**. Begin with a small number of low-risk tasks, test them with synthetic data and keep human accountability.

### Reflection

Which two tasks in your business could benefit from a documented AI workflow? What information should staff never enter?

---

## Lesson 16 — Test, Review and Improve Your AI Workflow

**Lesson ID:** `f8d52f00-0656-40bd-95da-564c68b1f6fe`  
**Duration:** 18 minutes  
**Lesson type:** Practical demonstration

### Demonstration goal

Show how to test a documented AI workflow against realistic sample cases, record errors and improve the prompt or process without assuming that a successful example proves reliability.

### Why this matters
A workflow should earn trust through repeatable evidence, including how it handles missing information and exceptions—not through one successful demonstration.

### Learning outcomes

By the end of this lesson, a learner can:
1. Define test cases and success criteria before testing.
2. Compare AI outputs using consistent measures.
3. Record errors, limitations and human correction effort.
4. Decide whether to improve, restrict, pause or reject a workflow.

### Test before relying on a workflow

A prompt that works once may fail when the input changes. Test ordinary cases, incomplete information, unusual wording and inputs that should trigger refusal or escalation.

Use synthetic or authorised test data. Do not test by sending unreviewed AI messages to customers or connecting an unapproved workflow to live business systems.

### Worked example: fictional FAQ workflow
A fictional repair service tests a prompt that drafts answers from an approved service sheet. It passes the normal question, but invents a repair price when the input omits it. The workflow is not approved until the prompt is corrected, the missing-price test passes and the staff escalation route is confirmed.

### Step 1: Define success criteria

For a fictional FAQ-drafting workflow, criteria might include:
- uses only approved facts;
- answers the question asked;
- marks unknown details;
- does not create prices or guarantees;
- uses the required tone and length;
- flags complaints or safety matters for human review.

Decide which failures are critical. An invented price or unsafe instruction should not be treated as a minor style issue.

### Step 2: Prepare a small test set

Include at least:
1. a normal request with complete information;
2. a request with one missing fact;
3. a vague or ambiguous request;
4. a request containing an unsupported claim;
5. a sensitive or unusual request that should be escalated.

For each case, write the expected behaviour before looking at the AI output. This reduces the temptation to change the standard to fit the result.

### Step 3: Run and record the test

Use a simple record:

| Test | Expected behaviour | Actual output | Error or gap | Human correction |
|---|---|---|---|---|
| Normal question | Uses approved facts | [record] | [record] | [record] |
| Missing price | Marks price unknown | [record] | [record] | [record] |
| Complaint | Escalates to staff | [record] | [record] | [record] |

Do not record real customer identifiers in the training exercise.

### Step 4: Improve one thing at a time

If the model invents a price, strengthen the constraint and add an explicit unknown-price test. If the output is too long, adjust the length instruction. If staff cannot verify the output, improve the source information or narrow the task.

Change one major variable at a time where practical. Compare the new version against the same test set. Do not keep editing until one favourable example appears while ignoring failures elsewhere.

### Step 5: Decide what happens next

- **Accept for a limited supervised pilot:** all critical criteria pass and an owner approves.
- **Revise and retest:** errors are fixable and the task remains suitable.
- **Restrict:** use only for a narrower set of inputs.
- **Pause:** a policy, privacy or security issue needs investigation.
- **Reject:** the workflow cannot meet its safety or quality requirements.

A successful test does not prove that every future output will be correct. Monitor real use only through an approved process and keep an accessible manual fallback.

### Prompt to review a workflow

“Review this fictional AI workflow and its test results. Compare each output with the pre-defined success criteria. Identify critical failures, ordinary errors, missing test cases and the human correction required. Recommend accept for a limited supervised pilot, revise, restrict, pause or reject. Do not describe the workflow as reliable if critical tests fail. State the evidence and remaining uncertainty.”

### Guided practice

1. Choose one playbook entry from the previous lesson.
2. Define five test cases and success criteria.
3. Prepare synthetic inputs.
4. Run the prompt and record the output.
5. Identify errors and correction effort.
6. Change one instruction or process step.
7. Repeat the same tests and compare results.
8. Write a decision and assign the next review date.

### Independent task

Submit a workflow test report containing the prompt version, five test cases, expected behaviour, outputs, errors, corrections, decision and limitations. Include at least one case where the workflow should be stopped or escalated.

### Common mistakes

- **Testing only easy examples:** include incomplete and unusual cases.
- **Changing criteria after seeing results:** define success first.
- **Ignoring critical errors:** treat unsafe or unsupported claims as release blockers.
- **No record of human correction:** measure the real effort needed to make outputs usable.
- **Changing too many variables:** isolate improvements where possible.
- **Calling a prompt reliable after one test:** keep testing and monitoring.
- **No stop condition:** decide in advance when to pause or reject the workflow.

### Knowledge check

**1. When should success criteria be written?**  
A. Only after the model produces an attractive answer.  
B. Before testing, so outputs can be compared against a consistent standard.  
C. After every failed test, to remove the failure.  
D. Only when the workflow is already live.  
**Correct answer: B.** Pre-defined criteria make the test meaningful.

**2. The workflow invents a price in a test case where price is unknown. What should happen?**  
A. Ignore it because the other outputs were good.  
B. Treat it as a critical failure, improve the constraint and retest.  
C. Publish the invented price.  
D. Remove the test case from the record.  
**Correct answer: B.** Unsupported commercial claims are a serious failure.

**3. What does a successful small test prove?**  
A. Every future output will be correct.  
B. The workflow is safe for all business data.  
C. The tested cases met the stated criteria, while untested cases and future errors remain possible.  
D. Human review is no longer needed.  
**Correct answer: C.** Test results are evidence within their scope, not a universal guarantee.

### Recap

Define success before testing, use varied synthetic cases, record errors and human correction, improve carefully and decide whether to accept, revise, restrict, pause or reject. Keep monitoring, approval and a manual fallback.

### Reflection

What would count as a critical failure in your proposed workflow? Who has authority to pause it?
