# AI Skills for Everyday Life, Work & Business — remediation specification

**Course ID:** `55d9d3fe-4ddd-4efa-a729-5f035f79c1ae`  
**Course slug:** `ai-skills-everyday-life-work-business`  
**Scope:** 45 existing lessons across 10 modules, companion workbook, resource-hub assignment and capstone alignment.  
**Status:** Remediation specification; production content has not been edited.

## 1. Confirmed technical defect
A read-only production query confirmed that all 45 lesson content fields contain exactly one ASCII control character U+0001 (SOH) in the lesson text. It appears immediately before the `THE LEARNER STORY` heading according to the earlier content inspection.

**Required correction:** remove only the U+0001 character from the 45 affected lesson content strings. Do not rewrite adjacent text as part of this narrowly scoped cleanup. Preserve lesson IDs, titles, positions, duration, preview flags and all other content. After a controlled change, verify:
- affected lesson count is 45 before and 0 after;
- no other non-whitespace control characters remain;
- the heading remains intact and correctly separated;
- the learner lesson renderer displays the section normally.

This should be performed through a reviewed, repeatable, narrowly scoped migration or controlled admin content update. Do not use a broad character-stripping operation that could remove legitimate line breaks or tabs.

## 2. One consistent IMPACT framework
Use this exact expansion everywhere in this course and its workbook:

- **I — Intent:** What do you want to achieve?
- **M — Material:** What information, examples or source material should the AI use?
- **P — Perspective:** What role, viewpoint or expertise should guide the response?
- **A — Audience:** Who will use or read the result?
- **C — Constraints:** What limits, rules, tone, length, safety or privacy requirements apply?
- **T — Template:** What structure or output format should be returned?

After using IMPACT, apply a separate review cycle: **Check → Correct → Improve**. Verification and iteration are essential, but they are not alternative definitions of the acronym.

## 3. Align the capstone and resource-hub assignment
Use one shared capstone outcome:

**Create a portfolio of three practical AI-assisted tasks**, ideally drawn from different contexts such as everyday life, learning/work and business/community activity.

For each task, include:
1. The task and intended outcome.
2. The non-sensitive input/material used.
3. The complete IMPACT prompt.
4. The AI output or a representative excerpt.
5. The learner's human edits and decisions.
6. Fact-checking/verification notes.
7. Privacy, safety and limitation notes.
8. A short reflection on usefulness and what would be improved.

A 30-day application plan may be included as an optional reflection or extension, but it must not replace the three-task portfolio deliverable.

## 4. Teaching consistency review
Across the 45 lessons:
- remove repetitive explanations that do not add new learning;
- preserve the 10-module progression and each lesson's existing learning intent;
- use beginner-friendly smartphone-accessible examples;
- distinguish AI-generated suggestions from verified facts;
- include privacy, bias, misinformation and responsible-use considerations where relevant;
- avoid assuming learners have paid tools, high-end devices or constant connectivity;
- keep examples fictional or anonymised unless the learner has authority to use real information.

## 5. Workbook and resource alignment
Update the companion workbook so its IMPACT explanation matches this specification exactly. Align its final task with the three-task portfolio and the same evidence requirements. Align the resource-hub assignment to the same capstone, with optional 30-day planning as an extension.

## 6. Release and assessment safeguards
- Preserve all existing course, module, lesson and quiz identifiers.
- Do not silently alter published quiz questions or answer keys.
- If capstone assessment criteria change, create a versioned rubric and define how existing submissions (if any) are handled. Current inventory recorded zero project submissions and zero reviews at baseline, but this must be rechecked immediately before any production migration.
- Confirm certificate eligibility logic still requires all existing required conditions after any approved rubric change.

## 7. Acceptance tests
1. All 45 lesson bodies are free of U+0001.
2. All 45 learner-story headings remain intact.
3. IMPACT has the same six definitions in lessons, workbook and resource hub.
4. The capstone and resource-hub assignment both require three tasks and identical evidence.
5. A learner can complete the portfolio using free or commonly accessible tools and a smartphone.
6. No learner records, progress, attempts, payment records or certificates are modified.
