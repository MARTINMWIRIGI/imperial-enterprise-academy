# Prompt Engineering Masterclass — Module 5 lesson drafts

**Course ID:** `40809cc7-84bd-42c5-85ef-574f672f9384`  
**Course slug:** `prompt-engineering-masterclass`  
**Module:** 5 — Evaluate and Refine AI Outputs  
**Module ID:** `eb18ac95-8106-4354-9868-5492df49bfeb`  
**Status:** Editorial review draft only. Preserve existing lesson IDs, titles, order and durations. Do not paste into production until reviewed and approved.

All examples are fictional.

---

## Lesson 13 — Understand: Evaluate and Refine AI Outputs

**Lesson ID:** `0e348689-8c97-4ee9-a97b-1d6bf3ac195c`  
**Duration:** 15 minutes

### Learning outcomes
Learners can evaluate AI outputs for factuality, completeness, instruction-following, bias, clarity and safety; distinguish different error types; and choose a controlled improvement.

### Why this matters
A polished answer can still create harm or mislead a decision. Evaluation makes the quality requirements visible and gives the reviewer evidence to accept, correct or reject an output.

### An output needs evaluation, not applause

A fluent answer may still be wrong. Evaluation means checking whether the output meets the task's criteria and whether its claims are supported. Do not use confidence, length or polished formatting as a substitute for evidence.

### Six evaluation dimensions

1. **Factuality:** are claims supported by reliable source material?
2. **Completeness:** did the output cover the required parts?
3. **Instruction-following:** did it respect the task, constraints and format?
4. **Reasoning and consistency:** are conclusions supported by the supplied information and internally consistent?
5. **Clarity and audience fit:** can the intended reader understand and use it?
6. **Safety and fairness:** does it expose data, reinforce bias or create harmful or unsupported recommendations?

For high-impact tasks, use a qualified reviewer and authoritative evidence. A prompt-engineering checklist does not replace professional judgement.

### Recognise common failure types

- **Hallucination:** unsupported or fabricated information.
- **Omission:** a required point is missing.
- **Instruction drift:** the answer does a different task.
- **Contradiction:** two parts of the output conflict.
- **Bias:** unfair assumptions or treatment.
- **Overconfidence:** uncertainty is hidden.
- **Format failure:** output does not follow the required structure.

### Worked example

A fictional analyst asks for a comparison of two public reports. The model gives a polished table but uses a date not found in either source and omits a limitation in the second report. The output fails factuality and completeness even if the writing is excellent.

### Evaluation rubric

Use a simple 0–2 scale for each dimension:
- 0 = fails or unsupported;
- 1 = partly meets the criterion and needs correction;
- 2 = meets the criterion for the tested case.

Add a separate critical-failure flag for privacy, safety or fabricated consequential claims. A high average score must not cancel a critical failure.

### Independent task
Evaluate a second output from a different task. Use the same rubric structure, identify one critical failure if present and write an accept/revise/reject recommendation with evidence.

### Guided practice
1. Choose an AI output and its original task.
2. Define the required criteria before scoring.
3. Mark each factual claim and identify its source.
4. Check omissions, contradictions and instruction drift.
5. Score the output and flag critical failures.
6. Write one specific correction instruction.

### Common mistakes
- Scoring style instead of substance.
- Accepting citations without opening the source.
- Treating a high total score as permission to ignore a critical failure.
- Changing the task during evaluation.
- Failing to preserve the original output for comparison.

### Knowledge check

**1. Which output should fail a factuality check?**  
A. A statement supported by the supplied report.  
B. A clearly labelled question for follow-up.  
C. A date that appears in neither supplied source but is presented as fact.  
D. A concise summary of a confirmed section.  
**Correct answer: C.** Unsupported dates are fabricated claims.

**2. Why keep critical failures separate from an average score?**  
A. To make the score look higher.  
B. Because a serious privacy or safety failure should not be cancelled out by good formatting.  
C. To avoid defining criteria.  
D. Because all errors have equal impact.  
**Correct answer: B.** Some failures are release blockers regardless of the overall score.

**3. What is the best evidence for a factual claim?**  
A. The model's confidence.  
B. A source that can be opened and checked and that directly supports the claim.  
C. A second AI response repeating it.  
D. A polished sentence.  
**Correct answer: B.** Verification requires traceable supporting evidence.

### Recap
Evaluate factuality, completeness, instruction-following, consistency, clarity and safety. Use explicit criteria and treat critical failures as blockers.

### Reflection
Which evaluation dimension do you tend to overlook? What checklist item would help?

---

## Lesson 14 — Apply: Evaluate and Refine AI Outputs

**Lesson ID:** `f6bf3070-b72b-4d43-b2e3-677243f73e4c`  
**Duration:** 15 minutes

### Demonstration goal
Inspect an AI response, identify specific weaknesses and improve it using a controlled revision and repeatable test.

### Why this matters
A revision can fix one error while creating another. The same criteria and source material are needed to judge whether the complete output improved.

### Learning outcomes
Learners can annotate an output, distinguish source errors from prompt errors, give targeted revision instructions and compare versions.

### Worked example

A fictional analyst asks for a neutral summary of a public report. The first output:
- includes one figure not in the report;
- omits a stated limitation;
- uses a promotional tone despite a neutral-tone instruction.

### Verification and privacy
Use public or synthetic source material. Check every claim against the original, and do not upload confidential or personal records to an unapproved tool. Preserve the original output and record any critical privacy or safety failure separately from the average quality score.

### Step 1 — Diagnose before revising

Create an issue log:
- unsupported figure → factuality failure;
- missing limitation → completeness failure;
- promotional wording → instruction-following and audience-fit failure.

Do not ask “make it better” until you know what is wrong.

### Step 2 — Give targeted feedback

“Revise the summary using only the supplied report. Remove the figure that is not supported by the source. Add the report's stated limitation. Keep the tone neutral and non-promotional. Preserve the existing headings and do not add new claims. After the revision, list what changed and identify any remaining uncertainty.”

### Step 3 — Verify the revision

Compare both versions against the same criteria. Check whether the unsupported figure has disappeared, the limitation is accurately represented and the tone is neutral. Verify the claims against the original report.

### Step 4 — Test an edge case

Supply a second report with a missing date or a conflicting figure. Confirm that the prompt marks the gap rather than inventing a value.

### Guided practice
1. Save an original output.
2. Annotate errors by type.
3. Rank errors by severity.
4. Write feedback that targets the highest-priority issues.
5. Rerun the same input.
6. Score both versions using the same rubric.
7. Test one edge case and record remaining limitations.

### Independent task
Submit an annotated original output, issue log, revision instruction, revised output, comparison score and verification notes.

### Common mistakes
- Asking for a complete rewrite when a small correction is needed.
- Removing useful content while fixing one issue.
- Accepting a correction without checking the source.
- Changing the prompt and source simultaneously.
- Failing to retest a known failure case.

### Knowledge check

**1. What should happen before writing revision feedback?**  
A. Identify the specific errors and the criteria they violate.  
B. Delete the original output.  
C. Change the success criteria.  
D. Ask for a more confident answer.  
**Correct answer: A.** Diagnosis makes the revision targeted.

**2. Why rerun the same input after a revision?**  
A. To preserve a comparable test.  
B. To guarantee the next answer is correct.  
C. To avoid evaluating the new output.  
D. To make the prompt longer.  
**Correct answer: A.** A consistent test helps show whether the revision addressed the issue.

**3. The model removes an unsupported figure but also deletes a required limitation. What should the learner do?**  
A. Accept the revision because one error was fixed.  
B. Record the new omission and revise again while preserving required content.  
C. Hide the limitation.  
D. Change the rubric to ignore completeness.  
**Correct answer: B.** A revision must be checked across all criteria, not only the targeted one.

### Recap
Diagnose the error, write precise feedback, rerun the same input and verify the revised output. A fix in one dimension must not create a new failure elsewhere.

### Reflection
Which error in your test output was hardest to detect? What source or review step helped?

---

## Lesson 15 — Guided practice: Evaluate and Refine AI Outputs

**Lesson ID:** `fa2f0f02-91fa-484d-a734-c15568fb2ace`  
**Duration:** 15 minutes

### Your challenge
Evaluate and improve an AI output using a consistent rubric and documented test evidence.

### Learning outcomes
Learners can define evaluation criteria, identify error types, trace claims to evidence, write targeted revision feedback, retest the same input and report remaining limitations.

### Why this matters
A documented evaluation demonstrates whether an output is fit for its intended use and prevents a cosmetic rewrite from being mistaken for a real quality improvement.

### Worked example
A fictional report summary includes an unsupported figure and omits a stated limitation. The learner removes the figure, restores the limitation and checks the entire revised summary against the original source before accepting it.

### Guided practice
Follow Parts A–D in order. Keep the original prompt, source and success criteria fixed so the revision can be compared fairly.

### Part A — Define
State the original task, intended reader and success criteria. Identify any critical safety or factuality requirements.

### Part B — Prepare
Choose a safe output and source material. Save the original prompt and output. Build a scoring checklist before reviewing the answer.

### Part C — Evaluate
Mark factual claims, missing requirements, contradictions, unsupported assumptions and format failures. Record the source or reason for each finding.

### Part D — Refine and retest
Write targeted feedback, revise one major issue at a time and rerun the same input. Test at least one edge case. Score both versions using the same criteria.

### Submission evidence
Submit original prompt and output, evaluation rubric, issue log, revision instruction, revised output, source checks and reflection.

### Success criteria
Specific error diagnosis; traceable verification; controlled revision; consistent scoring; and honest remaining limitations.

### Verification and privacy
Use a public or synthetic output and approved source material. Verify claims against the original and avoid uploading private records. Keep critical failures visible; do not let a high average score cancel a privacy breach or consequential fabrication.

### Common mistakes
Scoring only style, changing criteria after seeing the result, losing the original output, accepting a fix without source verification and failing to check whether the revision introduced a new omission.

### Independent task
Evaluate a second output from a different task. Use the same rubric structure, identify one critical failure if present and write a short accept/revise/reject recommendation with evidence.

### Knowledge check

**1. What should be retained to make a revision test reproducible?**  
A. Only the improved answer.  
B. Original prompt, input, output, criteria and revised version.  
C. A verbal claim that the output improved.  
D. No records.  
**Correct answer: B.** The comparison needs the original conditions and evidence.

**2. Which issue should be treated as a critical failure?**  
A. A heading uses a different font.  
B. A draft is two sentences longer than requested.  
C. The output exposes confidential personal data or fabricates a consequential claim.  
D. A bullet point could be shorter.  
**Correct answer: C.** Privacy and consequential fabrication are high-severity issues.

**3. What is the best way to confirm a revision improved the output?**  
A. The model says it is improved.  
B. The output is longer.  
C. It meets more of the same pre-defined criteria without introducing a new critical failure.  
D. The prompt contains more adjectives.  
**Correct answer: C.** Improvement is measured against stable criteria.

### Recap
Use an evaluation rubric, diagnose errors, revise with precision and retest. Keep the original evidence and check for new errors.

### Reflection
What further test would you run before allowing another person to reuse your improved prompt?
