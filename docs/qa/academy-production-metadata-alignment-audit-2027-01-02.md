# Academy production-to-draft metadata alignment audit — 2027-01-02

## Status

**Read-only production comparison completed. Draft metadata corrections made only in the feature branch. No production course or learner records were changed.**

Repository: `MARTINMWIRIGI/imperial-enterprise-academy`  
Branch: `academy/course-excellence-phase-1`  
Supabase project: `rnhhvgckyqqpukbljarj`

## Scope and method

Compared the current production rows in `courses`, `course_modules` and `course_lessons` against the course lesson-content review drafts.

For each lesson, the comparison covered:
- Stable lesson UUID.
- Exact title.
- Duration in minutes.
- Module position.
- Lesson position within the module.

For module records, the comparison covered:
- Stable module UUID where recorded in the draft.
- Exact module title.
- Module position.

The comparison used full joins by stable UUID and explicitly reported draft-only rows, production-only rows, and mismatches. It was read-only.

## Results

| Course | Production modules | Production lessons | Lesson metadata result | Module metadata result |
|---|---:|---:|---|---|
| Build Websites with AI | 7 | 21 | 21/21 exact | 7/7 exact |
| AI Skills for Everyday Life, Work & Business | 10 | 45 | 45/45 exact | 10/10 IDs, titles and positions mapped |
| AI for Productivity and Professional Work | 7 | 21 | 21/21 exact after draft correction | 7/7 exact |
| AI for Entrepreneurs and SMEs | 7 | 21 | 21/21 exact | 7/7 exact |
| AI-Powered Digital Marketing for Small Businesses | 7 | 21 | 21/21 exact | 7/7 exact |
| ChatGPT Mastery for Kenyan Small Business Owners | 9 | 18 | 18/18 exact | 9/9 exact |
| Prompt Engineering Masterclass | 7 | 21 | 21/21 exact | 7/7 exact |
| **Total** | **54** | **168** | **168/168 exact** | **54/54 mapped** |

No draft lesson UUID duplicates were found within the audited course packages. No draft-only or production-only lesson rows remain in the completed comparisons.

## Draft-only corrections made

The Productivity lesson package contained metadata drift from the live course, despite the instruction to preserve existing titles and durations.

Corrected only the editorial review documents:
- Updated nine lesson headings to the exact production lesson titles.
- Added the missing 15-minute duration metadata to the nine lessons in Modules 4–6.
- Preserved all lesson UUIDs, module UUIDs, module order, lesson order and lesson body content.

The AI Skills consolidated draft did not previously enumerate module UUIDs. Added the ten production module UUIDs beneath their corresponding module headings, without changing the module titles or lesson content.

These changes do not rename production lessons, alter durations in Supabase, or migrate lesson content.

## Production baseline reconfirmed

The production catalogue remains:
- 7 published courses.
- 54 modules.
- 168 lessons.
- 54 published quizzes.
- 182 questions and 182 answer keys.
- 4 enrolments.
- 5 lesson-progress records.
- 11 payment records.
- 2 quiz attempts.
- 0 project submissions.
- 0 project reviews.
- 0 certificates.

The production migration history remains at `20261231204140` as of this audit.

## What this audit does not approve

This is a structural metadata alignment check, not an editorial sign-off or a production migration approval. The full lesson bodies still require the course-quality review and content acceptance gates in the master plan. Any future content migration must continue to preserve learner progress, assessment attempts, payment records, enrolments, reviews and certificates.

No production SQL writes, migrations, course edits, learner-data changes, deployments or production alias promotions were performed for this audit.
