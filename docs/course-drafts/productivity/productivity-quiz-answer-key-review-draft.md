# Productivity course — quiz and answer-key review

**Course ID:** `2c9685c8-c49a-4241-9d94-67d7aabb7eff`  
**Status:** Read-only audit and proposed replacement question bank. No live quiz or answer-key rows changed.

## 1. Current production assessment inventory

A read-only query found seven published module quizzes. Each has a passing score of 70, three questions and three answer keys. No quiz attempts were recorded for this course at the time of the query.

| Module | Quiz ID | Questions | Answer keys | Passing score | Attempts recorded |
|---|---|---:|---:|---:|---:|
| 1. AI at Work: Foundations | `a7db1273-6324-4eec-98ee-cc55a7f39987` | 3 | 3 | 70 | 0 |
| 2. Organise Tasks, Meetings and Projects | `692d263b-f5d1-4b21-8596-3ccea662c595` | 3 | 3 | 70 | 0 |
| 3. Draft Professional Documents | `3e2c2895-1949-459f-bfe7-936338620e0b` | 3 | 3 | 70 | 0 |
| 4. Summarise Documents and Research | `09bb2157-8a46-49b6-97d2-c1d6e03ee91f` | 3 | 3 | 70 | 0 |
| 5. AI with Spreadsheets and Data | `0a578a10-99ca-41d6-9807-30d2e17718e2` | 3 | 3 | 70 | 0 |
| 6. Safe Repeatable Work Routines | `851b5a2a-6580-411d-abbe-44b64ace774c` | 3 | 3 | 70 | 0 |
| 7. Personal Productivity Capstone | `d079f8bf-3c17-41ef-ba6b-75ed752c1cc8` | 3 | 3 | 70 | 0 |

### Quality issue

The same three question patterns appear in every module:
1. Establish the task, quality standard and safe information.
2. Check meeting owners, actions and deadlines before circulation.
3. Use AI for a first draft and have a person verify it.

The first and third principles are useful across the course, but repeating the same items in all seven quizzes does not assess the distinct module learning outcomes. The second question is especially poorly aligned with document writing, research, spreadsheets and the capstone.

With only three questions and a 70% pass threshold, a learner may need all three correct depending on the portal's rounding rule. This should be confirmed in the quiz scoring implementation before changing the question count or threshold.

## 2. Recommended assessment design

- Create a versioned, course-specific five-question bank for each module.
- Use scenario-based questions with one clearly best answer and plausible distractors.
- Test the actual module skill, not just general AI safety.
- Include a concise explanation for every correct answer.
- Keep the existing quiz IDs and historical data untouched until the versioning and learner-attempt behaviour is confirmed.
- Do not replace answer keys in place if any learner attempts exist or if the portal stores answers against the original question IDs.
- Confirm the scoring and attempt-limit semantics in application code before adopting five questions and the existing 70% threshold.

The proposed questions below are a review set. They are not inserted into production.

---

## 3. Proposed replacement question bank

### Module 1 — AI at Work: Foundations

**Q1.** A team produces a fixed weekly report using the same headings and simple totals. What should it consider before adding AI?

A. Whether a template and verified formulas already meet the need.  
B. Whether every step can be automated.  
C. Whether confidential files can be uploaded.  
D. Whether AI can approve the report.

**Correct:** A. A simple template and fixed formulas may be more reliable and efficient for predictable work.

**Q2.** A model produces a confident answer with a date that does not appear in the supplied notes. What is the right response?

A. Keep the date because it sounds plausible.  
B. Ask the model to choose a likely date.  
C. Remove or mark the date as unconfirmed and check an authoritative source.  
D. Publish the answer and correct it later.

**Correct:** C. Missing facts must remain visible and be checked against an authoritative source.

**Q3.** Which factor is most important when deciding whether a task is suitable for AI assistance?

A. Whether the output can be checked and the input is permitted.  
B. Whether the task sounds modern.  
C. Whether the model can write a long answer.  
D. Whether a colleague has used AI before.

**Correct:** A. Suitability depends on input permission, error impact and verifiability.

**Q4.** A task involves a sensitive employment decision. What is the safest approach?

A. Let AI make the decision.  
B. Use a public chatbot with employee details.  
C. Keep the decision under authorised human judgement and follow approved procedures.  
D. Ask AI to approve the decision after a short prompt.

**Correct:** C. Sensitive, high-impact decisions require authorised human oversight and approved processes.

**Q5.** A learner wants to know whether AI improved a workflow. What should be measured?

A. Only the time taken to generate the first draft.  
B. Total task time including setup, review and correction, plus output quality.  
C. The number of prompts used.  
D. The length of the AI response.

**Correct:** B. Productivity must account for the complete workflow and quality.

### Module 2 — Organise Tasks, Meetings and Projects

**Q1.** A registration form must be tested before the public registration link is shared. What does this represent?

A. A task dependency.  
B. An unrelated activity.  
C. A completed decision.  
D. A reason to remove the form.

**Correct:** A. The form test must happen before the dependent task.

**Q2.** Meeting notes say, “We could ask Amina to prepare the draft.” What should the action register show?

A. Amina is confirmed as owner.  
B. The task is complete.  
C. This is a proposal; the owner needs confirmation.  
D. A due date should be invented.

**Correct:** C. A suggestion is not an agreed commitment.

**Q3.** A team has 12 hours available but estimates 18 hours of work. What should the planner do?

A. Schedule all 18 hours anyway.  
B. Ignore the estimates.  
C. Reprioritise, reduce scope or obtain more capacity.  
D. Ask AI to hide the capacity problem.

**Correct:** C. A realistic plan must fit available capacity or explicitly change the scope/resources.

**Q4.** Which information should be included in an action register?

A. Action, owner where confirmed, due date where confirmed, dependency and status.  
B. Guessed owners and dates.  
C. Only meeting discussion.  
D. Personal opinions about attendees.

**Correct:** A. An action register makes responsibilities and status clear without inventing missing details.

**Q5.** What is the difference between a decision and an open question?

A. A decision is agreed; an open question remains unresolved.  
B. They mean the same thing.  
C. An open question is automatically assigned to the meeting chair.  
D. A decision is always a future task.

**Correct:** A. Meeting records must preserve whether something was agreed or remains unresolved.

### Module 3 — Draft Professional Documents

**Q1.** Before drafting a client email, what should be established?

A. Audience, purpose and approved facts.  
B. A persuasive statistic whether verified or not.  
C. A guarantee to make the message stronger.  
D. The longest possible wording.

**Correct:** A. A clear audience and purpose guide the content and tone.

**Q2.** The source brief says a replacement date is not confirmed. Which sentence preserves the source?

A. “We will attend next Tuesday.”  
B. “Your replacement visit is guaranteed tomorrow.”  
C. “We will confirm the new date once it has been arranged.”  
D. “The issue is resolved.”

**Correct:** C. The statement keeps the uncertainty visible.

**Q3.** What is a proposal expected to communicate?

A. Scope, deliverables, assumptions, exclusions and items requiring agreement.  
B. Unapproved prices and guarantees.  
C. Only a greeting.  
D. A final contract whether accepted or not.

**Correct:** A. A proposal explains the suggested work and the terms that still need agreement.

**Q4.** An AI rewrite changes “we aim to deliver” to “we guarantee delivery”. What should the reviewer do?

A. Keep the stronger phrase.  
B. Restore the original level of certainty.  
C. Add a deadline.  
D. Remove the source brief.

**Correct:** B. The rewrite must not turn an intention into an unauthorised promise.

**Q5.** Which practice improves document accessibility?

A. Use headings in a logical order and descriptive link text.  
B. Use colour as the only way to communicate meaning.  
C. Put all information in one image.  
D. Remove labels from forms.

**Correct:** A. Semantic structure and descriptive links help readers navigate and understand the document.

### Module 4 — Summarise Documents and Research

**Q1.** A report says 40 people responded to a survey. Which statement is supported?

A. Everyone agrees.  
B. Forty people responded to the survey.  
C. Every customer wants the same thing.  
D. The survey represents all age groups equally.

**Correct:** B. The statement preserves the scope of the reported sample.

**Q2.** An AI-generated citation appears in a summary. What should happen before relying on it?

A. Check that the source exists and supports the claim.  
B. Assume it is correct.  
C. Copy it into more documents.  
D. Remove the original source.

**Correct:** A. Citations must be verified against the actual source.

**Q3.** A source does not state whether a provider is accredited. What should the summary say?

A. The provider is accredited.  
B. Accreditation is guaranteed.  
C. The source does not establish the provider's accreditation status.  
D. Accreditation can be assumed from the provider's website design.

**Correct:** C. Do not infer a status the source does not establish.

**Q4.** Which is an interpretation rather than a direct source fact?

A. “The report states that the programme lasts six weeks.”  
B. “The document was published in March.”  
C. “The programme is relatively short.”  
D. “The table lists 40 respondents.”

**Correct:** C. “Relatively short” is an interpretation that depends on a comparison or judgement.

**Q5.** Two sources disagree. What should the learner compare?

A. Dates, definitions, methods, scope and authority.  
B. Which headline sounds more convincing.  
C. Which source is shorter.  
D. Which summary was generated first.

**Correct:** A. Comparing source context helps explain the disagreement.

### Module 5 — AI with Spreadsheets and Data

**Q1.** A spreadsheet contains 10, 12 and 8 units sold. What is the total?

A. 10  
B. 20  
C. 30  
D. 40

**Correct:** C. The total is 10 + 12 + 8 = 30.

**Q2.** A cell expected to contain a number is stored as text. What should happen before relying on a formula?

A. Check and correct the data type appropriately.  
B. Assume the formula will always interpret it correctly.  
C. Delete the column.  
D. Replace every value with zero.

**Correct:** A. Data types can affect calculations and should be checked.

**Q3.** A formula returns a total that is higher than the manual check. What should be inspected first?

A. The range, duplicate rows and included values.  
B. The spreadsheet theme.  
C. The file name only.  
D. The number of colours in the table.

**Correct:** A. The selected range and underlying records are common sources of errors.

**Q4.** A blank cell appears in a sales table. What is the safest interpretation?

A. It definitely means zero sales.  
B. It must be replaced with the average.  
C. Its meaning must be confirmed before calculating or interpreting.  
D. The whole dataset is invalid.

**Correct:** C. A blank may mean missing, not recorded or zero; confirm its meaning.

**Q5.** A five-day sample shows an average of eight orders per day. What does this prove?

A. The business will receive eight orders every day.  
B. The five-day sample average is eight orders per day.  
C. Profit is eight currency units per day.  
D. Future demand is guaranteed.

**Correct:** B. The conclusion must stay within the sample and measure.

### Module 6 — Safe Repeatable Work Routines

**Q1.** What should be mapped before automating a recurring process?

A. Trigger, owner, inputs, steps, decisions, output and approval.  
B. Only the final output.  
C. Only the AI prompt.  
D. The software colour scheme.

**Correct:** A. A process must be understood before it is automated.

**Q2.** An AI-assisted workflow receives a sensitive complaint. What should happen?

A. AI decides the outcome.  
B. The case follows the defined human escalation route.  
C. The complaint is deleted.  
D. AI invents a policy response.

**Correct:** B. Sensitive or high-impact exceptions need an appropriate person.

**Q3.** Why is a manual fallback important?

A. It allows work to continue safely if the tool is unavailable.  
B. It removes all review.  
C. It permits the AI to approve its own work.  
D. It bypasses access controls.

**Correct:** A. A workflow should not depend on one tool being available.

**Q4.** The source totals do not reconcile. What should the workflow do?

A. Ask AI to adjust the numbers.  
B. Stop and route the discrepancy for human checking.  
C. Publish the summary anyway.  
D. Delete the source.

**Correct:** B. The process must not hide or guess through a data discrepancy.

**Q5.** Which is an appropriate AI role in a low-risk workflow?

A. Drafting a summary from approved aggregate data for human review.  
B. Sending a sensitive message without approval.  
C. Approving a refund automatically.  
D. Changing financial records without an authorised person.

**Correct:** A. A bounded drafting step with human review is a proportionate use.

### Module 7 — Personal Productivity Capstone

**Q1.** Which capstone outcome is strongest?

A. “Use AI more often.”  
B. “Automate everything.”  
C. “Test a human-reviewed weekly planning workflow and compare total time and quality with the current method.”  
D. “Promise an 80% time saving.”

**Correct:** C. It is bounded, testable and includes quality.

**Q2.** Which artefact is required to demonstrate safe use?

A. A privacy and approval checklist.  
B. A list of passwords.  
C. A promise that AI is always accurate.  
D. An unverified customer database.

**Correct:** A. The portfolio must document permitted inputs and human controls.

**Q3.** What should be included in before/after time measurement?

A. Only time waiting for the model.  
B. Setup, prompting, review, corrections and final completion.  
C. Only the first draft time.  
D. An estimated saving without observation.

**Correct:** B. The full workflow must be measured.

**Q4.** A trial shows that a template is faster and more reliable than AI for a fixed report. What is the sound conclusion?

A. The trial failed because AI was not used.  
B. The template is currently more suitable for that task.  
C. AI must be used anyway.  
D. The results should be changed.

**Correct:** B. Choosing the better method is evidence of sound judgement.

**Q5.** A learner's AI output contains an error that was corrected before use. What should the portfolio record?

A. Hide the error.  
B. Record the error, correction and verification method.  
C. Claim that no errors can occur.  
D. Delete the test evidence.

**Correct:** B. Documenting errors and corrections demonstrates responsible evaluation.

---

## 4. Migration and release safeguards

1. Keep the current live quizzes and answer keys unchanged during review.
2. Confirm whether the portal supports quiz versioning or whether a new quiz ID is required.
3. Confirm scoring rounding and attempt-limit behaviour in the application code.
4. Recheck attempts immediately before any future assessment migration.
5. Preserve historical question IDs, answer keys and attempts. Do not repoint an existing question ID to a different correct answer.
6. Test all new questions and explanations with a second reviewer before release.
7. Update quiz UI, learner instructions and course completion logic only after inspecting their implementation.
8. Obtain explicit approval before any production assessment write.

**Risk note:** The user previously asked to skip the backup step. No verified restorable production backup is recorded. This document is review-only and does not change live assessment data.
