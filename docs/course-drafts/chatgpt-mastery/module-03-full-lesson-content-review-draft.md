# ChatGPT Mastery for Kenyan Small Business Owners — Module 3 lesson drafts

**Course ID:** `498546fc-e547-4f7c-8539-1731cc520b93`  
**Course slug:** `chatgpt-mastery-kenyan-small-business-owners`  
**Module:** 3 — Prompting for Real Business Tasks  
**Module ID:** `bbe4475c-f224-40d1-b5d4-be5ac8e4fac4`  
**Status:** Editorial review draft only. Do not paste into production until reviewed and approved.

These drafts preserve the two existing lesson IDs, titles, order and durations. The examples use a fictional Nairobi shop; all sample details are invented for teaching and are not market evidence.

---

## Lesson 5 — The Business Prompt Formula: Task, Context and Constraints

**Lesson ID:** `5e95eed1-9757-4559-9095-1d7b21407fae`  
**Duration:** 15 minutes  
**Lesson type:** Concept lesson

### Learning outcomes

By the end of this lesson, a learner can:
1. Turn a vague business request into a clear task statement.
2. Supply only relevant, approved context and distinguish confirmed facts from assumptions.
3. Set constraints that prevent invented prices, dates, promises or evidence.
4. Specify a useful output format and a human review checkpoint.

### Why this matters

A request such as “help me get more customers” is too broad to guide a dependable response. ChatGPT needs to know what work to do, what facts it may use, who the result is for and what it must avoid. A well-structured prompt reduces avoidable back-and-forth, but it does not guarantee that the answer is correct.

Think of a prompt as a short work brief you would give a capable assistant. You remain responsible for the brief, the facts and the final decision.

### The five-part business prompt formula

**1. Task — name the job and the outcome.**  
Use an action verb and describe the deliverable. “Draft three short replies to common delivery questions” is more actionable than “help with customers”. State what success looks like: for example, each reply should answer the question clearly and avoid promising an unconfirmed delivery time.

**2. Context — provide the minimum relevant background.**  
Explain the business type, product or service, audience, channel and situation. Include only facts needed for the task. Separate confirmed information from estimates and unknowns. Do not paste a full customer conversation if a short anonymised summary will do.

**3. Constraints — set boundaries.**  
Specify tone, length, language, channel, prohibited claims, privacy limits and any business rules. Tell ChatGPT not to invent missing information. Ask it to mark gaps as questions or placeholders.

**4. Output format — describe the shape of the answer.**  
Request a table, numbered steps, short message options, checklist or structured brief. Include headings or fields when consistency matters. A format makes the result easier to compare and review; it does not make its contents true.

**5. Review instruction — build in a check.**  
Ask the model to list assumptions, uncertainties and facts that need confirmation. Then independently check every material statement against approved business information before use.

### Worked example: a fictional Nairobi shop

A fictional shop wants a set of WhatsApp replies for customers asking whether an item is available, how to order and whether delivery is offered. The shop has confirmed its opening hours but has not supplied a delivery fee or delivery-time policy.

**Weak prompt:**  
“Write customer replies for my shop.”

**Improved prompt:**  
“You are helping a small retail shop prepare polite WhatsApp customer-service drafts. Task: write three short replies for (1) an availability question, (2) how to place an order and (3) a delivery question. Context: the shop sells household items and serves customers through WhatsApp. Confirmed facts: customers can ask staff to confirm stock; orders are recorded by staff. Unknown facts: delivery areas, fees and delivery times. Constraints: use friendly, clear English; keep each reply under 50 words; do not invent stock, prices, delivery areas, fees or timelines; use a bracketed question where staff confirmation is required. Output: a numbered list with the customer question, suggested reply and staff check. Finish with a list of facts the shop must confirm.”

The prompt is stronger because it names the deliverable, provides relevant context, separates unknowns from facts, sets boundaries and defines the output.

### Guided practice: improve a vague prompt

1. Choose a low-risk task you understand, such as drafting an internal stock-check checklist or summarising a public product description.
2. Write the vague request you might normally type.
3. Add a clear task and intended outcome.
4. Add two or three relevant, non-confidential facts.
5. List what is unknown and what the model must not assume.
6. Specify the format and a review checklist.
7. Compare the first and revised prompts. Record which instruction made the biggest difference.

### Independent task

Create one reusable prompt for a real or fictional business task. Save:
- the task and intended outcome;
- the context supplied and where each fact came from;
- the constraints and prohibited assumptions;
- the requested output format;
- the review checks a person must complete.

Use fictional or anonymised information. Do not include customer names, phone numbers, payment details, passwords, private supplier terms or confidential business records.

### Common mistakes and how to correct them

- **Vague task:** Replace “help me with sales” with a specific deliverable and audience.
- **Too much context:** Remove details that do not change the answer; summarise sensitive material.
- **Unknowns presented as facts:** Label them as unknown and request placeholders or questions.
- **Missing constraints:** State what must not be invented or disclosed.
- **Format not specified:** Ask for the structure that makes review easiest.
- **AI output treated as approval:** Check it against actual business records and have an authorised person approve external communication.

### Knowledge check

**1. A shop has not confirmed its delivery fee. What should the prompt say?**  
A. Estimate a normal fee and present it confidently.  
B. Ask the model to invent a competitive fee.  
C. State that the fee is unknown and require a placeholder or staff-confirmation question.  
D. Leave the fee out but imply delivery is free.  
**Correct answer: C.** Unknown commercial terms must remain unknown until the business confirms them.

**2. Which task statement is clearest?**  
A. “Make my business better.”  
B. “Write three WhatsApp replies to common opening-hours questions using the confirmed hours below.”  
C. “Be creative and do everything.”  
D. “Tell customers what they want to hear.”  
**Correct answer: B.** It specifies the action, quantity, channel, subject and source of facts.

**3. Why request assumptions and verification checks?**  
A. To make the model responsible for the final decision.  
B. To avoid checking the answer.  
C. To identify gaps and guide human review before the output is used.  
D. To make every answer legally approved.  
**Correct answer: C.** The model can help expose uncertainty, but a responsible person must verify and approve the result.

### Recap

Use **Task → Context → Constraints → Output format → Review**. Give the model enough safe information to do the job, not unrestricted access to business records. Mark unknowns clearly. Check the answer against reliable sources and business policy before relying on it.

### Reflection

Which part of a task brief do you most often leave out: the intended outcome, context, constraints, format or review step? What one change will you make to your next prompt?

---

## Lesson 6 — Give Context, Examples and Feedback

**Lesson ID:** `2203baf2-1573-4e38-82fd-f90d29432710`  
**Duration:** 15 minutes  
**Lesson type:** Practical demonstration

### Demonstration goal

Show how to improve a business prompt by supplying concise context, giving a pattern example when appropriate and providing specific feedback after reviewing the first output.

### Why this matters
Context, examples and feedback can improve relevance, but only when the learner knows which facts are confirmed and evaluates the revision against the same criteria.

### Learning outcomes

By the end of this lesson, a learner can:
1. Select relevant context without exposing unnecessary or personal information.
2. Provide an example that demonstrates the desired pattern without asking the model to copy errors.
3. Give targeted feedback that changes one or two identifiable aspects of the output.
4. Compare versions and decide whether the revised output is actually better.

### Worked example: fictional neighbourhood grocery shop

Prepare a small, fictional brief. For this demonstration, use a made-up neighbourhood grocery shop. Its only confirmed facts for the exercise are:
- it sells groceries;
- customers can ask staff to confirm product availability;
- the shop wants a short, polite response to an availability enquiry.

Do not add invented opening hours, prices, delivery promises or stock quantities. Keep the example short enough to review carefully.

### 1. Add useful context

Context should answer questions the model needs in order to complete the task:
- What type of business or team is this?
- What is the immediate situation?
- Who will read or use the result?
- Which facts are confirmed?
- What information is missing?

Avoid pasting full customer records, private messages or personal data. Use a short anonymised summary. Context should improve the answer, not overwhelm it.

**Starting prompt:**  
“Draft a reply to a customer asking whether an item is available.”

This identifies the task but leaves important details open.

**Context-rich prompt:**  
“Draft a WhatsApp reply for a fictional neighbourhood grocery shop. A customer has asked whether a particular product is in stock. Staff must confirm stock before promising availability. The reply is for a customer who wants a quick, polite answer. Do not invent a stock quantity, price or delivery option.”

### 2. Give an example when a pattern matters

Examples can demonstrate tone, structure or level of detail. Use them when you have an approved pattern worth following. Do not use an example to smuggle in an unverified claim.

**Pattern example:**  
“Customer: ‘Are you open today?’  
Approved style: ‘Thanks for checking. Our team can confirm today’s opening hours for you.’”

Then add:  
“Use the same polite, concise style. Do not copy the opening-hours subject into the product-availability reply.”

An example is guidance, not proof that its factual details apply to a new situation.

### 3. Give specific feedback

After the first response, do not simply say “make it better”. Identify what should change and what should remain.

**Useful feedback:**  
“Keep the friendly tone and the first sentence. Shorten the reply to no more than 35 words. Make it clear that a staff member must confirm stock. Remove any suggestion that the item is definitely available. Return two alternatives.”

This feedback is specific, testable and limited. It gives the model a clear revision target.

### 4. Compare versions before choosing

Review the original and revised outputs against the same criteria:
- Is the message factually supportable?
- Does it answer the customer's question?
- Is the tone appropriate?
- Is it within the requested length?
- Does it avoid unapproved promises?
- Can staff use it without misunderstanding?

A shorter answer is not automatically better. Choose the version that best meets the task and safety requirements. Edit it yourself and obtain approval before sending.

### 5. Save a prompt with its use conditions

A useful prompt library entry includes:
- prompt name and purpose;
- approved input fields;
- the prompt text and example, if used;
- expected output format;
- verification checklist;
- situations where the prompt must not be used;
- owner and last review date.

Do not save real customer information inside reusable prompts. Use placeholders such as [product name] and [confirmed availability].

### Full demonstration prompt

“You are drafting a customer-service message for a fictional neighbourhood grocery shop. Task: reply to a customer asking whether [product] is available. Audience: a customer using WhatsApp who wants a quick, polite answer. Confirmed facts: staff can check stock before confirming availability. Unknown facts: current stock, price and delivery options. Constraints: do not claim the item is available, do not invent a price or delivery promise, and do not request unnecessary personal information. Output: two reply options, each no longer than 35 words, followed by a staff verification checklist. Mark any missing fact that staff must confirm.”

**Revision instruction after reviewing the first response:**  
“Keep the clearer option. Make the staff-confirmation step explicit, remove any unsupported promise and use simpler language. Do not add new facts. Return the revised reply and list what changed.”

### Guided practice

1. Choose a low-risk business task and write a one-sentence prompt.
2. Add the audience, channel and only the facts needed.
3. Add one short example if tone or structure needs to be demonstrated.
4. Generate a first draft.
5. Identify one real weakness, such as excessive length, missing context or an unsupported assumption.
6. Give precise feedback addressing that weakness.
7. Compare both versions using the same criteria.
8. Record the final human edit and the reason for choosing it.

### Independent task

Create a two-version prompt test for one task:
- Version 1: task only.
- Version 2: task plus relevant context, constraints and output format.
- Optional Version 3: add a suitable pattern example and targeted feedback.

Keep the task and evaluation criteria constant so the comparison is meaningful. Save the prompts, outputs, changes and review notes. Clearly label fictional information and do not use private customer or employee data.

### Common mistakes

- Adding irrelevant or sensitive context instead of the minimum needed.
- Treating a style example as evidence that its facts apply to a new situation.
- Changing several prompt variables at once and being unable to explain what improved.
- Accepting a more polished revision without checking factual accuracy.

### Troubleshooting

- **The model ignores a detail:** Put the critical requirement in a clear constraint and ask for a checklist showing how it was followed.
- **The answer becomes too long:** Set a measurable length and ask for one concise version.
- **The answer invents facts:** Remove ambiguous wording, label unknowns and require placeholders.
- **The example is copied too literally:** Explain which feature to imitate (tone or structure) and which details must not be copied.
- **Feedback changes too much:** Ask for one controlled revision at a time and compare versions.
- **The second version sounds polished but is still wrong:** Prioritise factual verification over style.

### Knowledge check

**1. What makes context useful?**  
A. Including every available business record.  
B. Supplying relevant, safe facts that affect the requested task.  
C. Adding personal customer details to make the prompt realistic.  
D. Repeating the task several times.  
**Correct answer: B.** Relevant context helps the model understand the situation without unnecessary disclosure.

**2. When should you provide an example?**  
A. Whenever you want the model to treat the example's facts as verified for every case.  
B. To demonstrate an approved tone, structure or pattern, while identifying details that must not be copied.  
C. To avoid stating the task.  
D. To guarantee the model will follow every instruction.  
**Correct answer: B.** Examples can clarify the desired pattern, but they do not prove facts or guarantee compliance.

**3. Which feedback is most actionable?**  
A. “Try harder.”  
B. “Make it perfect.”  
C. “Shorten each reply to 35 words, retain the polite tone and remove any unconfirmed availability claim.”  
D. “Do whatever you think is best.”  
**Correct answer: C.** It identifies measurable changes and states what should remain.

### Recap

Improve a prompt with **relevant context, a carefully chosen example and specific feedback**. Change one or two things at a time, compare outputs against the same criteria and keep human verification in the workflow. Save reusable prompts with clear use conditions and review rules.

### Reflection

What changed between your first and revised output? Did the improvement make the answer more accurate and useful, or only more polished? What evidence supports your choice?
