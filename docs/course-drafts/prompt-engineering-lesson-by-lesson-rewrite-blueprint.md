# Prompt Engineering Masterclass — lesson-by-lesson rewrite blueprint

**Course ID:** `40809cc7-84bd-42c5-85ef-574f672f9384`  
**Slug:** `prompt-engineering-masterclass`  
**Structure:** 7 modules, 21 lessons.  
**Status:** Review draft only; no production lesson or learner data changed.

## Audit basis and safeguards

A fresh read-only marker check found 21 lessons and the same generic prompt-formula marker in seven lessons. The course's current module sequence is sound, but each lesson should teach a distinct prompt-engineering skill rather than repeating generic role/task/context advice.

Preserve all course/module/lesson IDs, titles, positions, durations and publication settings. Do not change quiz questions, answer keys, historical attempts, learner records or certificate rules in this pass. Use fictional and non-sensitive inputs. Distinguish prompt injection examples used for defensive education from instructions to execute. Treat model output as untrusted until checked.

## Lesson-by-lesson rewrite plan

### Module 1 — Prompt Engineering Foundations

**1. Understand: Prompt Engineering Foundations**  
Define prompt engineering as specifying a task, context, constraints and success criteria so a model can produce a useful, reviewable result. Teach ambiguity, underspecification, output variance and why a prompt cannot guarantee truth. Compare vague and precise requests using a fictional operations task. Learner check: identify missing requirements in three prompts.

**2. Apply: Prompt Engineering Foundations**  
Demonstrate a prompt improvement cycle: define intended result, add relevant context, constrain unsupported claims, specify format and test against an example. Show how to ask for clarification rather than letting the model guess. Learner output: one baseline prompt, revised prompt and short comparison.

**3. Guided practice: Prompt Engineering Foundations**  
Learners choose a low-risk task and write a prompt with task, audience, inputs, constraints, output format and success criteria. Test it once, identify ambiguity and revise. Evidence: prompt versions, sample input/output and evaluation notes.

### Module 2 — Structured Prompts for Complex Tasks

**4. Understand: Structured Prompts for Complex Tasks**  
Teach task decomposition, sequencing, dependencies, intermediate outputs and stopping conditions. Explain when to request an outline or plan before the final artefact. Cover structured formats such as tables and JSON, including schema validation and the risk of syntactically valid but semantically wrong output. Learner check: split a complex request into bounded stages.

**5. Apply: Structured Prompts for Complex Tasks**  
Demonstrate decomposing a fictional research-and-report task into source extraction, evidence table, outline, draft and review. Use a defined JSON/table schema for one intermediate output and validate required fields. Learner output: a multi-step prompt with explicit hand-off and completion criteria.

**6. Guided practice: Structured Prompts for Complex Tasks**  
Learners design a staged prompt for a bounded task, specify each stage's input/output and define what must be checked before continuing. Evidence: workflow, structured-output specification, test result and corrections.

### Module 3 — Context, Examples and Constraints

**7. Understand: Context, Examples and Constraints**  
Teach relevant context selection, context windows, examples, few-shot patterns, positive/negative constraints and conflicting instructions. Explain that more context is not always better; irrelevant or contradictory context can degrade output. Learner check: remove irrelevant context and identify a useful example.

**8. Apply: Context, Examples and Constraints**  
Demonstrate a zero-shot prompt and a few-shot prompt for the same classification or formatting task. Compare consistency, edge cases and overfitting to examples. Add constraints for uncertainty, source limits and output length. Learner output: prompt with two carefully selected examples and a constraint checklist.

**9. Guided practice: Context, Examples and Constraints**  
Learners build a small prompt with relevant background, one or two examples and explicit constraints. Test a normal and edge-case input, then refine the examples. Evidence: context notes, examples, test outputs and explanation of trade-offs.

### Module 4 — Reusable Prompt Systems

**10. Understand: Reusable Prompt Systems**  
Teach prompt templates, variables, placeholders, version labels, reusable instructions and task-specific fields. Explain what should remain fixed and what should vary. Introduce a prompt card with purpose, inputs, steps, constraints, output schema, tests and owner. Learner check: identify unsafe or unclear placeholders in a template.

**11. Apply: Reusable Prompt Systems**  
Demonstrate turning a one-off prompt into a reusable template for a recurring task. Add input validation, default behaviour for missing fields, version number and test examples. Learner output: one reusable prompt card and a short change log.

**12. Guided practice: Reusable Prompt Systems**  
Learners create a small prompt template and test it with at least three different fictional inputs. Record where the template generalises and where a separate variant is needed. Evidence: template, three tests, version and known limitations.

### Module 5 — Evaluate and Refine AI Outputs

**13. Understand: Evaluate and Refine AI Outputs**  
Teach evaluation criteria: correctness, completeness, relevance, consistency, format compliance, traceability, safety and usefulness. Distinguish subjective preference from measurable criteria. Explain sampling, edge cases, false confidence and the need for independent source checks. Learner check: score a sample output against a rubric.

**14. Apply: Evaluate and Refine AI Outputs**  
Demonstrate a test set with expected outcomes, score a model response, diagnose failure and change one prompt variable at a time. Keep a before/after record and note regressions. Learner output: evaluation rubric, test results, revised prompt and residual risk.

**15. Guided practice: Evaluate and Refine AI Outputs**  
Learners evaluate one prompt with at least three test cases, including one incomplete or unusual input. Score outputs, revise the prompt and explain whether quality improved. Evidence: test cases, rubric, output samples, change log and limitations.

### Module 6 — Prompting Across Text, Research and Workflows

**16. Understand: Prompting Across Text, Research and Workflows**  
Compare prompts for drafting, extraction, classification, research support and multi-step workflows. Teach source-grounded research, citation verification, extraction schemas and human review boundaries. Introduce multimodal prompting only where the learner can inspect the input and verify the result. Learner check: choose an appropriate prompt pattern for five tasks.

**17. Apply: Prompting Across Text, Research and Workflows**  
Demonstrate one text-generation task, one extraction task and one source-grounded research task. For research, verify claims against original sources and never accept invented citations. For workflow design, specify human approval and manual fallback. Learner output: three task-specific prompts and verification notes.

**18. Guided practice: Prompting Across Text, Research and Workflows**  
Learners choose two different task types and create prompts suited to each. Test format compliance, factual support and safe handling of inputs. Evidence: task selection rationale, prompts, outputs, source checks and review notes.

### Module 7 — Prompt Engineering Portfolio Capstone

**19. Capstone brief and success criteria**  
Explain the five-prompt portfolio: five distinct prompts, each with task definition, success criteria, prompt structure, test cases, output evidence, evaluation and safety notes. Ensure prompt types cover at least three different patterns (e.g. structured extraction, drafting, classification, research support or workflow planning). Explain the 15/25/25/20/15 rubric and evidence expectations.

**20. Build, test and document your project**  
Walk through building five prompts, testing each against defined cases, recording failures, refining and documenting limitations. Demonstrate a prompt injection or untrusted-input case defensively: the system must treat supplied content as data, not privileged instructions. Do not ask learners to execute harmful instructions. Learner output: completed five-prompt portfolio and test log.

**21. Submit, reflect and plan next steps**  
Guide learners through submitting prompt cards, examples, test results, revisions and safety notes. Require reflection on which prompt failed, why it failed, what changed and what remains uncertain. Learner output: final portfolio, version log and next-step evaluation plan.

## Capstone evidence and rubric alignment

Each of the five prompts should include:
- Task and target user/outcome.
- Inputs and context, with sensitive data excluded.
- Prompt text and output format.
- Constraints and explicit handling of missing information.
- At least three test cases or an appropriate smaller test set with rationale.
- Output sample, evaluation criteria and result.
- Revision history and remaining limitations.
- Privacy, safety and human-review boundary.

Retain the portal-aligned five-part rubric:
- Task definition and success criteria — 15.
- Prompt structure, context and constraints — 25.
- Testing, refinement and output evaluation — 25.
- Safety and documentation — 20.
- Reflection and limitations — 15.

## Release gates

1. Replace the seven generic prompt paragraphs with lesson-specific teaching.
2. Review all 21 lesson bodies for duplicated scenarios, unsupported claims and unclear examples.
3. Align workbook, printable HTML, resource hub, learner submission form and reviewer labels.
4. Keep quiz and answer-key changes separate; preserve historical attempts.
5. Recheck course activity immediately before any future production migration.
6. Run build, preview smoke tests and mobile/desktop learner QA.
7. Obtain explicit release approval before production writes or deployment.

**Backup disclosure:** The user previously asked to skip the backup step. No verified restorable production backup is recorded. This is draft-only.
