# Academy course draft metadata comparison — 2027-01-02

**Status:** Passed read-only comparison against live Supabase.  
**Draft branch:** `academy/course-excellence-phase-1`  
**Supabase project:** `rnhhvgckyqqpukbljarj`  
**Production writes:** None.

## Summary

The extracted review-draft metadata snapshot contains all seven course packages:

| Course | Draft lessons | Production lessons | Result |
|---|---:|---:|---|
| Build Websites with AI | 21 | 21 | Pass |
| AI Skills for Everyday Life, Work & Business | 45 | 45 | Pass |
| AI for Productivity and Professional Work | 21 | 21 | Pass |
| AI for Entrepreneurs and SMEs | 21 | 21 | Pass |
| AI-Powered Digital Marketing for Small Businesses | 21 | 21 | Pass |
| ChatGPT Mastery for Kenyan Small Business Owners | 18 | 18 | Pass |
| Prompt Engineering Masterclass | 21 | 21 | Pass |
| **Total** | **168** | **168** | **Pass** |

## Lesson-level checks

The read-only comparison matched all 168 draft lesson rows against `public.course_lessons` and their parent `public.course_modules`.

| Check | Mismatches |
|---|---:|
| Course slug missing | 0 |
| Parent module missing/wrong | 0 |
| Lesson ID missing | 0 |
| Lesson assigned to wrong module | 0 |
| Lesson title | 0 |
| Lesson position within module | 0 |
| Duration in minutes | 0 |

All 168 lesson IDs were unique in the draft snapshot and present in production.

## Module-level checks

The snapshot contains 54 modules across the seven courses.

- All 40 modules whose IDs are explicitly included in their draft files matched the production module IDs and positions.
- For the 14 Entrepreneurs and Digital Marketing modules whose drafts identify modules by title and position rather than module UUID, all 14 titles and positions matched the live records.
- No missing course or module was found.

**Scope note:** The draft files for those 14 modules do not carry module UUIDs, so this comparison matched them by course, module title and position. No UUID was invented or added to the expected draft metadata.

## Evidence snapshot

The extracted review-only metadata is stored in:

`docs/qa/course-draft-metadata-snapshot-2027-01-02.json`

It contains 54 module records and 168 lesson records, including the draft IDs, titles, positions and durations used for the comparison.

## Release implications

The editorial content can now proceed to final subject-matter review and assessment mapping without concern that the lesson rewrite changed the production lesson identity or sequence.

This comparison does **not** approve a production migration. Before any content or assessment import:
1. re-run the metadata comparison immediately before release;
2. verify current quiz/question/answer-key/attempt counts;
3. use the versioned assessment migration path;
4. complete authenticated learner/admin QA;
5. obtain explicit production release approval.

No production lesson, module, quiz, question, answer key, attempt, enrolment, progress, payment, submission, review or certificate record was modified.
