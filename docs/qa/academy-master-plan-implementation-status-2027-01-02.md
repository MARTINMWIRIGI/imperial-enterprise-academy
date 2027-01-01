# Imperial Enterprise Academy — Master Plan Status Update

**Status date:** 2 January 2027  
**Controlling specification:** `docs/ACADEMY_COURSE_QUALITY_STANDARD.md` and the adopted Master Course Excellence & Production Readiness Plan  
**Implementation branch:** `academy/course-excellence-phase-1`  
**Pull request:** #31 — open, draft, unmerged  
**Supabase:** Free plan retained; no paid development branch or additional hosted project created.

## Executive summary

The work has now completed two major review gates:

1. **Database security proposal validation:** the review-only least-privilege grants proposal and the broader Academy SQL regression suite pass on PostgreSQL 16 and 17 in disposable CI databases.
2. **Production-to-draft course metadata alignment:** all seven course draft packages have been compared against production lesson UUIDs, titles, durations, module positions and lesson positions. All 168 lesson mappings now match exactly. Module metadata is mapped across all 54 modules.

The work remains in the review branch. The security proposal and certificate/assessment SQL remain non-production artifacts. No production grants, schema, policies, functions, triggers or lesson records were changed during these two phases.

## 1. Database security and SQL validation

### Completed
- Read-only production privilege, RLS, function ACL, default privilege and storage-policy inventory.
- Reviewed the browser application call sites for learner, admin, assessment, capstone, community, challenge, profile and payment operations.
- Confirmed payment creation and callback verification use the M-Pesa Edge Functions with service-role database access; the browser reads payment status. The proposal removes unused direct authenticated payment INSERT while retaining SELECT/UPDATE.
- Preserved administrator-only answer-key SELECT under the existing RLS policy because the course-publishing screen reads answer-key presence. Direct writes remain revoked.
- Preserved anonymous SELECT grants on the curriculum/assessment tables whose RLS policies are authenticated-only, so anonymous API requests continue returning zero rows rather than permission errors. Anonymous answer-key access remains denied.
- Added disposable grant fixtures, direct privilege assertions, future default-privilege checks, trigger-execution regression and an assessment-role RLS matrix.
- Kept the grant SQL in `supabase/review/`; it is not an executable production migration.
- Documented the unresolved all-schema/global default PUBLIC EXECUTE issue separately; the current proposal does not claim to solve it.

### Test result
- Static checks passed.
- Full PostgreSQL integration run [#53208073362](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53208073362) passed on PostgreSQL 16 and 17.
- Both versions passed least-privilege grant checks, default ACL checks, trigger execution, anonymous/learner/admin RLS matrix, quiz RPC regression and concurrency, certificate eligibility and concurrency, production-shaped certificate RPC/trigger/guard tests, and assessment-versioning/history safeguards.

### Not yet approved for production
- Independent review of the final grant SQL and function ACL changes.
- Full authenticated browser/API regression using dedicated test accounts.
- All-schema function default EXECUTE review.
- Explicit policy decisions for certificate revocation after course changes, zero-published-quiz eligibility, latest capstone submission semantics and account-erasure versus immutable assessment history.
- Explicit production release approval.

## 2. Course metadata alignment

Production currently contains 7 published courses, 54 modules and 168 lessons. All 168 draft lessons were matched one-to-one by UUID and checked for exact title, duration, module position and lesson position.

| Course | Modules | Lessons | Result |
|---|---:|---:|---|
| Build Websites with AI | 7 | 21 | Exact |
| AI Skills | 10 | 45 | Exact |
| AI for Productivity and Professional Work | 7 | 21 | Exact after draft-only corrections |
| AI for Entrepreneurs and SMEs | 7 | 21 | Exact |
| AI-Powered Digital Marketing | 7 | 21 | Exact |
| ChatGPT Mastery | 9 | 18 | Exact |
| Prompt Engineering | 7 | 21 | Exact |
| **Total** | **54** | **168** | **168/168 exact** |

Draft-only metadata corrections:
- Productivity: aligned nine lesson headings with their exact production titles and restored nine missing 15-minute duration annotations in Modules 4–6.
- AI Skills: added the ten production module UUIDs to the consolidated draft mapping.
- No production lesson title, duration, position, UUID or content was changed.

See `docs/qa/academy-production-metadata-alignment-audit-2027-01-02.md`.

## 3. Cross-course specification alignment

The shared course blueprint was corrected to match the controlling quality standard:
- Entrepreneurs: 90-day SME AI adoption roadmap with a controlled 30-day pilot.
- Digital Marketing: 14-day campaign pack.
- Website: working responsive business website with tested journey and launch evidence, not merely a prototype.

The seven course workbooks, portal capstones and five-field reviewer rubric remain aligned in the branch. Full editorial approval and assessment-bank QA remain open tasks.

## 4. Production state reconfirmed

Read-only production counts remain:
- 7 published courses, 54 modules, 168 lessons.
- 54 published quizzes, 182 questions and 182 answer keys.
- 4 enrolments, 5 lesson-progress records and 11 payment records.
- 2 quiz attempts.
- 0 submissions, 0 reviews and 0 certificates.
- Latest production migration: `20261231204140`.

No production grant, schema, RLS policy, function, trigger, course, quiz, learner, payment, progress, attempt, submission, review or certificate record was changed in this work.

## 5. Release position and remaining gates

PR #31 remains open, draft and unmerged. No production merge, deployment or alias promotion was performed.

The next work is:
1. Finish lesson-by-lesson content-quality review against the required lesson architecture.
2. Complete assessment-bank and answer-key editorial review without rewriting historical attempts.
3. Complete dedicated authenticated learner/admin browser/API testing.
4. Independently review the proposed grants and certificate policy decisions.
5. Build and verify a current preview, then obtain explicit production release approval.

No verified restorable production backup exists; the user previously waived the backup step. This remains a release risk and must be disclosed before production changes.
