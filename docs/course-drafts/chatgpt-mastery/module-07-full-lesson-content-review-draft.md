# ChatGPT Mastery for Kenyan Small Business Owners — Module 7 lesson drafts

**Course ID:** `498546fc-e547-4f7c-8539-1731cc520b93`  
**Course slug:** `chatgpt-mastery-kenyan-small-business-owners`  
**Module:** 7 — Planning, Productivity and Automation  
**Module ID:** `81137464-6453-429d-b632-b2c9dfda7a76`  
**Status:** Editorial review draft only. Do not paste into production until reviewed and approved.

Examples are fictional. Automation exercises should be designed and tested without connecting to live customer, payment or operational systems.

---

## Lesson 13 — Plan Your Week and Prioritise Work

**Lesson ID:** `4ba328cb-6aeb-44be-bee8-cc1ea809a421`  
**Duration:** 15 minutes  
**Lesson type:** Concept lesson

### Learning outcomes

By the end of this lesson, a learner can:
1. Capture tasks and define the outcome, deadline and owner for each.
2. Prioritise work using urgency, importance, dependencies and available capacity.
3. Ask ChatGPT to help build a realistic weekly plan.
4. Review the plan for overload, missing dependencies and tasks that require human judgement.

### Why this matters

A task list records what needs attention; a plan decides when and by whom it will be done. A useful weekly plan should reflect real working hours, deadlines, customer commitments, staff availability and the time required for unexpected work.

ChatGPT can help sort and structure a task list, but it does not know the true urgency or business impact unless you explain it. It should not make commitments on behalf of the business.

### A simple planning method

**1. Capture.** List tasks in one trusted place. Include the expected outcome rather than a vague label. “Send the approved quotation to the client” is clearer than “quotation”.

**2. Clarify.** For each task, record the owner, deadline, estimated effort, dependencies and status. Mark uncertain dates as unconfirmed.

**3. Prioritise.** Consider:
- urgency: when is it actually due?
- importance: what happens if it is delayed?
- dependencies: what must happen first?
- effort: how much focused time is needed?
- capacity: who can realistically do it?

**4. Schedule.** Put important work into realistic time blocks. Leave room for customer requests and interruptions. Avoid scheduling every available minute.

**5. Review.** At the end of the week, compare planned and completed work. Identify what changed and improve the next plan.

### Worked example: a fictional small shop

The owner of a fictional Nairobi shop has these tasks:
- confirm a supplier delivery note;
- prepare a weekly stock summary;
- reply to a customer about a product specification;
- approve a staff rota;
- draft a social post.

The customer specification needs verified product information and may be urgent if the customer is waiting. The rota needs owner approval. The social post can wait until the product facts and image rights are checked. The stock summary depends on accurate records.

The priority is not determined by how quickly ChatGPT can draft the task. It depends on the real deadline, risk and business impact.

### Verification and privacy checks
Confirm owners, deadlines, dependencies, effort estimates and customer commitments with the people responsible. Treat unknown dates as unconfirmed and compare the final plan with the source task list. Use non-sensitive task descriptions; do not paste private customer messages, employee records or confidential schedules into an unapproved tool.

### Prompt for a weekly plan

“Help organise this anonymised weekly task list for a small Kenyan business. For each task, use the supplied owner, due date, estimated effort, dependency and importance. Do not invent missing dates or commitments. Identify tasks needing clarification, suggest a realistic order, flag capacity conflicts and leave buffer time. Return a table with task, priority reason, owner, dependency, suggested time block and next action. Do not send messages, approve payments or make commitments.”

### Guided practice

1. Write down five to ten tasks using non-sensitive descriptions.
2. Add owner, due date, estimated effort and dependency where known.
3. Mark unknown or disputed details.
4. Ask ChatGPT to organise the list into a weekly plan.
5. Check the proposed priorities against real business impact.
6. Remove impossible time blocks and add buffer.
7. Confirm the plan with the people responsible.

### Independent task

Create a one-week plan containing tasks, owners, deadlines, dependencies, estimated effort and review points. Include at least one contingency block and a short end-of-week reflection measure.

### Common mistakes

- **Every task marked urgent:** use actual deadlines and consequences.
- **No owner:** assign one accountable person.
- **Ignoring dependencies:** schedule prerequisite work first.
- **Overfilling the calendar:** allow time for interruptions and unexpected work.
- **Confusing AI speed with task priority:** prioritise based on business need.
- **Treating estimates as commitments:** confirm workload and deadlines with the people involved.

### Knowledge check

**1. What should a weekly plan include besides a task name?**  
A. Only a motivational quote.  
B. An owner, expected outcome, deadline and relevant dependencies.  
C. An invented completion date.  
D. A promise that no interruptions will occur.  
**Correct answer: B.** A plan needs enough information to coordinate and review work.

**2. ChatGPT places a social post ahead of a time-sensitive customer issue. What should the learner do?**  
A. Follow the model because it has calculated the best priority.  
B. Reassess the priorities using the real deadline, customer impact and verified facts.  
C. Ignore the customer.  
D. Mark both tasks complete.  
**Correct answer: B.** Human knowledge of business context determines priority.

**3. Why leave buffer time in a weekly plan?**  
A. To hide unused capacity.  
B. To make the plan look less productive.  
C. To allow for interruptions, unexpected work and changes in dependencies.  
D. To avoid assigning owners.  
**Correct answer: C.** A realistic plan must account for uncertainty.

### Recap

Capture tasks, clarify owners and deadlines, prioritise by impact and dependencies, schedule realistic work and review the results. ChatGPT can help organise a plan, but people must confirm priorities and commitments.

### Reflection

Which task repeatedly disrupts your weekly plan? What dependency or approval could you identify earlier to reduce the disruption?

---

## Lesson 14 — Map a Safe Workflow Before Automating

**Lesson ID:** `fda07d5e-d6dd-4e33-8416-c3eff31db35e`  
**Duration:** 15 minutes  
**Lesson type:** Practical demonstration

### Demonstration goal

Teach a learner to map a routine workflow, identify suitable low-risk assistance and add controls before considering automation.

### Learning outcomes

By the end of this lesson, a learner can:
1. Map a workflow from trigger to outcome, including owners and exception paths.
2. Identify which steps are suitable for drafting or assistance and which need human approval.
3. Recognise data, security and operational risks before automation.
4. Design a small, reversible test with a manual fallback.

### Automation is not the first step

Automating a confusing or unreliable process can make errors happen faster and at greater scale. First understand the process, remove unnecessary steps and decide where human judgement is essential.

### Why this matters
A safe workflow map makes responsibility, data access and failure handling visible before a tool is allowed to affect customers or business records.

A workflow map describes:
- trigger;
- input;
- responsible person or system;
- steps;
- decision points;
- output;
- approval;
- exception path;
- records and retention;
- fallback if the tool is unavailable.

### Worked example: a fictional enquiry workflow

A fictional service business receives general enquiries through a website form.

A safe draft workflow might be:
1. A customer submits an enquiry.
2. The enquiry is stored in the business's approved system.
3. A staff member checks whether the message contains urgent, sensitive or unusual content.
4. For ordinary enquiries, ChatGPT may help draft a response using approved service information.
5. A staff member checks the draft and sends it through the approved channel.
6. If the enquiry concerns a complaint, safety issue, legal matter, payment dispute or unusual request, it is routed to an authorised person.
7. The business records the outcome according to its retention policy.

This is a process design example, not permission to connect an AI tool to a live inbox or customer database.

### Decide what can and cannot be automated

Potentially suitable for supervised assistance:
- formatting a non-sensitive internal checklist;
- drafting a first response from approved public information;
- classifying synthetic sample enquiries for a training exercise;
- summarising non-confidential meeting notes.

Keep under human control:
- payment, refund or credit decisions;
- legal, medical, safety or employment decisions;
- customer promises and contract changes;
- identity verification and account access;
- sending sensitive or high-impact communications;
- actions that cannot be reversed or audited.

### Prompt to map a workflow

“Map this fictional business process from trigger to outcome: [describe the process]. Identify inputs, owner, steps, decision points, data used, approval checkpoints, exception path and manual fallback. Separate steps that could receive supervised AI drafting assistance from steps requiring authorised human decisions. List privacy, security, accuracy and operational risks. Do not recommend connecting to live systems or taking external actions. Mark missing policy details as [to be confirmed].”

### Risk and control checklist

Before a test, ask:
- What data will the tool receive?
- Is the tool approved for that data?
- Could an error harm a customer, employee or business?
- Who reviews the output?
- Can the action be stopped or reversed?
- Is there a record of what happened?
- What happens if the model or integration is unavailable?
- Who owns incident handling and access removal?

Start with synthetic data and a test environment. Use a limited pilot with a clear owner, success criteria and stop condition. Do not connect live systems until security, privacy, permissions and operational approvals are complete.

### Guided practice

1. Select a simple recurring workflow.
2. Draw or list its trigger, input, steps, owner, output and exceptions.
3. Mark where a human decision is required.
4. Identify any personal or confidential data.
5. Ask ChatGPT to review the map for missing steps and risks.
6. Design a synthetic-data test and a manual fallback.
7. Define who approves a future pilot and what evidence would be required.

### Independent task

Submit a one-page workflow map with:
- current process;
- proposed improvement;
- AI-assisted steps, if any;
- human approval points;
- data and security risks;
- exception path and manual fallback;
- pilot success measures and stop condition.

Do not deploy or connect the workflow to live business systems as part of this exercise.

### Common mistakes

- **Automating before mapping:** document the current process first.
- **No exception route:** define what happens when data is missing or a case is unusual.
- **Excessive access:** give tools only the minimum permissions required after approval.
- **No human checkpoint:** require review before external or consequential actions.
- **No fallback:** keep a manual route for outages or errors.
- **No audit trail:** record decisions and changes appropriately.
- **Testing on real customer data:** use synthetic data until the environment and data use are approved.

### Knowledge check

**1. What should happen before automating a workflow?**  
A. Connect every system and see what happens.  
B. Map the current process, owners, inputs, decisions and exceptions.  
C. Remove all human approvals.  
D. Give the AI administrator access.  
**Correct answer: B.** A process must be understood before it can be safely improved.

**2. Which step should remain under authorised human control?**  
A. Formatting a fictional checklist.  
B. Drafting an internal agenda.  
C. Approving a disputed customer refund.  
D. Reordering headings in a public document.  
**Correct answer: C.** Financial and policy decisions require authorised review.

**3. Why define a manual fallback?**  
A. To make automation impossible.  
B. To keep the process usable if the tool fails or produces an unsafe result.  
C. To avoid documenting the process.  
D. To allow the model to approve its own mistakes.  
**Correct answer: B.** A fallback reduces operational dependence on one tool.

### Recap

Map the workflow first, identify risks and approval points, test with synthetic data and keep a manual fallback. Automation should improve a controlled process, not replace accountability or remove safeguards.

### Reflection

Which step in a process you know would be risky to automate? What human approval or fallback would be necessary?
