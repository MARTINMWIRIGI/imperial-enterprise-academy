# Prompt Engineering Masterclass — quiz and answer-key review

**Course ID:** `40809cc7-84bd-42c5-85ef-574f672f9384`  
**Course slug:** `prompt-engineering-masterclass`  
**Review date:** 2027-01-01  
**Status:** Read-only assessment audit and proposed question bank. No live quiz, question, answer-key or learner-attempt rows were changed.

## 1. Production snapshot

The seven published module quizzes each contain three questions and three answer keys:
- 7 published quizzes;
- 21 questions and 21 answer keys;
- passing score 70 in each quiz;
- 0 recorded attempts for each quiz at the time of the read-only query.

The three question patterns are repeated verbatim across all seven modules, with only the module title substituted:
1. clarify task, audience and success criteria;
2. add missing context/constraints/example and test;
3. test representative inputs, score outputs and document limitations.

The questions are relevant to the course overall, but they do not adequately assess the distinct outcomes of each module. The explanations are also repeated. The zero-attempt finding is a snapshot and must be rechecked before any migration.

## 2. Scoring issue

With three equally weighted questions and a 70% threshold, two correct answers produce about 66.67%, below the threshold. A learner effectively needs 3/3 correct answers to pass.

Do not change the threshold without checking the exact application scoring and rounding implementation. A preferred future design is 5–8 questions per module with a documented scoring policy, or a deliberately selected short-quiz threshold that is validated against the portal's actual calculation.

## 3. Proposed replacement question bank — review draft

These are proposed questions only. They have not been inserted into production. Each module has five questions to improve coverage and avoid the current repeated pattern.

### Module 1 — Prompt Engineering Foundations

**1. Which prompt is easiest to evaluate?**  
A. “Tell me everything.”  
B. “Be brilliant.”  
C. “Compare the three supplied reports by date, finding and stated limitation in a table.”  
D. “Write something useful.”  
**Answer: C.** It defines inputs, comparison dimensions and output.

**2. Why define success criteria before running a prompt?**  
A. To force identical wording.  
B. To judge results consistently rather than by confidence or style.  
C. To remove the need for source material.  
D. To guarantee factual accuracy.  
**Answer: B.** Criteria make output quality observable.

**3. Which is a prompt constraint?**  
A. “Use only the supplied report and mark missing details as not stated.”  
B. “Be impressive.”  
C. “Write a long answer.”  
D. “Guess the missing data.”  
**Answer: A.** It sets a clear source boundary and uncertainty behaviour.

**4. A model gives a fluent answer that includes a figure absent from the source. What is the correct response?**  
A. Keep it because it sounds plausible.  
B. Verify the figure against a reliable source or remove it.  
C. Add an invented citation.  
D. Treat confidence as evidence.  
**Answer: B.** Fluency does not establish factual support.

**5. What is the main purpose of a baseline prompt?**  
A. To prove the model is always correct.  
B. To provide a starting result for a controlled comparison.  
C. To avoid defining criteria.  
D. To replace the final prompt.  
**Answer: B.** A baseline helps measure whether later changes improve the result.

### Module 2 — Structured Prompts for Complex Tasks

**1. When is staged prompting especially useful?**  
A. When a task has dependencies and separate review points.  
B. When a one-word answer is needed.  
C. When the model should invent missing evidence.  
D. When no input is available.  
**Answer: A.** Stages help control complex work and error propagation.

**2. Why should a workflow stop after extracting source facts?**  
A. To prevent human review.  
B. To verify the extracted facts before using them in later analysis.  
C. To make the task longer.  
D. To avoid citing sources.  
**Answer: B.** Early checks prevent incorrect facts from flowing downstream.

**3. A required input is missing at Stage 1. What should the prompt do?**  
A. Guess a likely value.  
B. Mark the gap and request clarification or use an approved fallback.  
C. Continue as though it were confirmed.  
D. Remove the acceptance criteria.  
**Answer: B.** Missing inputs need explicit handling.

**4. What should each stage specify?**  
A. Only a role.  
B. Purpose, allowed inputs, expected output and acceptance criteria.  
C. A guarantee of success.  
D. An unrelated objective.  
**Answer: B.** Defined stages are easier to review and test.

**5. A later stage relies on a source summary that failed review. What should happen?**  
A. Continue and hide the error.  
B. Correct or rerun the failed stage before using its output.  
C. Treat the error as an approved assumption.  
D. Delete the original source.  
**Answer: B.** Downstream work should not rely on unverified inputs.

### Module 3 — Context, Examples and Constraints

**1. What is the best context to provide?**  
A. Every available business record.  
B. Relevant, safe information that affects the task.  
C. Unrelated background.  
D. Passwords and private identifiers.  
**Answer: B.** Context should be useful and minimised.

**2. What does a good example demonstrate?**  
A. A pattern such as tone, structure or classification.  
B. That its facts apply to every future case.  
C. That the task need not be explained.  
D. That the output is guaranteed correct.  
**Answer: A.** Examples guide patterns, not universal facts.

**3. Which constraint is most testable?**  
A. “Be smart.”  
B. “Make it perfect.”  
C. “Use only the supplied source and mark missing information as not stated.”  
D. “Be creative.”  
**Answer: C.** It defines an observable rule.

**4. An example conflicts with a written category definition. What should the prompt designer do?**  
A. Leave both instructions.  
B. Resolve the conflict before testing.  
C. Let the model choose.  
D. Remove all category definitions.  
**Answer: B.** Contradictions make expected behaviour unclear.

**5. How should an ambiguous classification input be handled?**  
A. Guess the writer's identity.  
B. Use a defined “needs review” outcome.  
C. Invent a new label.  
D. Delete the test record.  
**Answer: B.** Uncertainty should have an explicit safe route.

### Module 4 — Reusable Prompt Systems

**1. What makes a prompt template reusable?**  
A. Stable instructions, clear variable fields and review rules.  
B. A large number of paragraphs.  
C. Real customer data embedded in the prompt.  
D. No scope limits.  
**Answer: A.** Reuse requires defined fields and controls.

**2. What should a placeholder guide explain?**  
A. What type of approved information belongs in the field.  
B. The user's password.  
C. Nothing; users should guess.  
D. An unrelated example.  
**Answer: A.** Input guidance reduces ambiguity.

**3. A required field is missing. What should the template do?**  
A. Invent a value.  
B. Flag the gap and request the input or use an approved fallback.  
C. Ignore the field.  
D. Use a random value.  
**Answer: B.** Missing information must be handled explicitly.

**4. What should a prompt change log contain?**  
A. Version, date, change, reason and test result.  
B. Only a new title.  
C. Private customer records.  
D. A claim that the prompt never fails.  
**Answer: A.** Change history supports maintenance and accountability.

**5. Why test a template outside its usual input pattern?**  
A. To prove it works for every task.  
B. To find scope boundaries and failure cases.  
C. To avoid documenting limitations.  
D. To make outputs longer.  
**Answer: B.** Boundary tests help define where a template should not be used.

### Module 5 — Evaluate and Refine AI Outputs

**1. Which is a factuality failure?**  
A. A claim directly supported by the source.  
B. A fabricated date presented as fact.  
C. A clearly labelled question.  
D. A correct summary.  
**Answer: B.** Unsupported details must not be presented as facts.

**2. Why should critical failures be separate from an average score?**  
A. A serious privacy or safety issue must not be cancelled by good formatting.  
B. To increase the score.  
C. To avoid reviewing the output.  
D. Because all errors have equal impact.  
**Answer: A.** Critical failures can be release blockers.

**3. What is the strongest source check?**  
A. Ask another model whether the claim is true.  
B. Open the source and confirm it directly supports the claim.  
C. Trust the citation title.  
D. Trust the model's confidence.  
**Answer: B.** Verification requires traceable supporting evidence.

**4. What is the best revision feedback?**  
A. “Make it better.”  
B. “Remove the unsupported figure, add the omitted limitation and keep the existing headings.”  
C. “Be more intelligent.”  
D. “Rewrite everything without explanation.”  
**Answer: B.** Specific feedback targets observable issues.

**5. A revision fixes a factual error but removes a required section. What should happen?**  
A. Accept it because one error was fixed.  
B. Record the omission and revise again against all criteria.  
C. Remove the completeness criterion.  
D. Hide the missing section.  
**Answer: B.** A revision must be checked across all criteria.

### Module 6 — Prompting Across Text, Research and Workflows

**1. What is especially important in a research prompt?**  
A. Source requirements, dates and traceable evidence.  
B. Agreement with a preferred conclusion.  
C. A request for invented citations.  
D. Maximum prompt length.  
**Answer: A.** Research claims need evidence and clear uncertainty.

**2. What is the correct status of an AI-generated workflow outline?**  
A. Automatically deployed.  
B. A draft design requiring review and separate implementation approval.  
C. An approved company policy.  
D. A completed customer action.  
**Answer: B.** A design is not a live workflow.

**3. How should a model treat a source that is outdated for the question?**  
A. Hide the date.  
B. Present it as current.  
C. Find a current authoritative source or clearly state the limitation.  
D. Invent a newer date.  
**Answer: C.** Currency matters when the question depends on current information.

**4. Why should analysis prompts define metrics and periods?**  
A. To make calculations and comparisons interpretable.  
B. To make the answer longer.  
C. To avoid data checks.  
D. To guarantee causation.  
**Answer: A.** Clear definitions prevent misleading comparisons.

**5. What is required before a workflow interacts with live systems?**  
A. A confident prompt.  
B. Security, privacy, permissions, testing and business approvals.  
C. A social post.  
D. No further review.  
**Answer: B.** Tool access is not the same as permission to act.

### Module 7 — Prompt Engineering Portfolio Capstone

**1. What should the portfolio demonstrate?**  
A. Five long prompts.  
B. Five tested prompts with baseline and improved outputs and evaluation evidence.  
C. Five unverified answers.  
D. Screenshots only.  
**Answer: B.** The capstone assesses design, testing and evaluation.

**2. Why keep the same test input for baseline and improved versions?**  
A. To make the comparison meaningful.  
B. To guarantee identical wording.  
C. To avoid reviewing the result.  
D. To prevent prompt changes.  
**Answer: A.** Stable inputs help isolate the effect of a prompt change.

**3. Which is a critical failure?**  
A. A heading is too long.  
B. A prompt exposes confidential data or fabricates a consequential claim.  
C. A bullet uses a different style.  
D. A summary contains one extra sentence.  
**Answer: B.** Privacy and consequential fabrication are critical.

**4. What should be included in a prompt card?**  
A. Prompt text only.  
B. Task, criteria, baseline, revised prompt, outputs, tests, verification and limitations.  
C. A password list.  
D. A guarantee of perfect results.  
**Answer: B.** The card should show the full experiment and its boundaries.

**5. What should happen to a prompt that repeatedly fails critical tests?**  
A. Keep it active because it is documented.  
B. Restrict, revise or retire it and record why.  
C. Hide the failure.  
D. Remove the test criteria.  
**Answer: B.** Prompt systems should be governed by evidence.

## 4. Release safeguards

Before any live assessment update:
1. Re-read quiz, question, answer-key and attempt counts.
2. Inspect the learner quiz component and confirm scoring, rounding, retries and historical-attempt behaviour.
3. Use versioned assessments; do not silently alter the meaning of questions linked to historical attempts.
4. Verify every correct-option index against the displayed option order.
5. Test pass/fail outcomes and explanations in a preview with non-production accounts.
6. Confirm certificate eligibility and learner progress behaviour.
7. Obtain explicit release approval.

**No live assessment rows were changed in this review.**