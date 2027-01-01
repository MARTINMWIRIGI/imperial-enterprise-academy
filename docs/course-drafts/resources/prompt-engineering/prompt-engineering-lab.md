# Prompt Engineering Masterclass
## Prompt testing laboratory

### The working principle
Prompt engineering is a disciplined way to communicate a task to a model and evaluate the result. A longer prompt is not automatically better. The goal is a clear, testable instruction with the right context and constraints.

## Lab 1 — Diagnose a weak prompt
Weak: “Make me a business plan.”
Identify missing information: business type, customer, location, purpose, stage, available evidence, length and intended reader. Rewrite the prompt so unknowns are requested, not fabricated.

## Lab 2 — Use context and examples
Give a model a short fictional brief and one example of the style or structure you want. Ask it to follow the pattern without copying irrelevant details. Compare output with and without the example.

## Lab 3 — Break complex work into stages
Use this sequence: clarify the goal → list inputs and unknowns → propose an outline → draft one section → critique against criteria → revise → verify. Do not ask the model to silently make consequential decisions.

## Lab 4 — Ask clarifying questions
Tell the model to ask up to three essential questions before drafting. If the task can proceed with assumptions, require it to label them and show what needs confirmation.

## Lab 5 — Evaluate outputs
Score each response from 1–5 for relevance, correctness, completeness, clarity, safety and consistency. Keep the same task and compare prompt versions. Change one variable at a time where practical.

## Lab 6 — Build a prompt template
Use: role/perspective; task; context; inputs; audience; constraints; output format; quality criteria; verification. Remove fields that do not help the task.

## Lab 7 — Create a prompt portfolio
Build five reusable prompts for different tasks. Include a failure example, the change made, the reason it helped and the limits that remain.

### Prompt test record
Task: [task]
Version: [number]
Prompt: [prompt]
Expected result: [criteria]
Observed result: [what happened]
Errors or unsupported claims: [list]
Revision: [change]
Human checks: [checks]
Decision: [keep / revise / retire]

### Capstone rubric (100 points)
- Task definition and success criteria — 15
- Prompt structure, context and constraints — 25
- Testing, refinement and output evaluation — 25
- Safety and documentation — 20
- Reflection and limitations — 15.
