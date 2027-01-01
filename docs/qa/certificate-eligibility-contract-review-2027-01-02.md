# Certificate eligibility contract — review draft

**Status:** design and disposable-test proposal only. No production function, trigger, certificate table, or learner record has been changed.

## Why this is required

The live automatic issuance function `issue_course_certificate_if_eligible` hard-codes exactly nine modules and quiz positions 1–9. The current Academy catalogue includes courses with seven and ten modules. The existing manual eligibility RPC is more structure-independent, but its criteria are not identical to automatic issuance or the insert-time certificate guard. These paths can disagree.

## Proposed single eligibility contract

A learner is eligible only when all of the following are true:

1. They have an active or completed enrolment in the course.
2. The course contains at least one lesson and every lesson is marked complete for that learner.
3. Every currently published assessment in the course has at least one passing attempt by that learner. Draft and retired assessments do not count.
4. The learner's latest capstone submission has a review marked passed and a safety score of at least 12.
5. Issuance is idempotent: an existing certificate for the same learner/course is returned or left unchanged, never duplicated.

No fixed module count, module position, or “one quiz per module” requirement is imposed. Courses with 7, 9, or 10 modules follow the same rule. A course with no published quizzes is vacuously complete on the assessment condition, provided the other conditions are met; this needs product-owner confirmation because current catalogue data should ordinarily contain assessments.

## Deliberate policy questions before production implementation

- Should the latest capstone submission control eligibility even if an earlier submission passed and the latest one failed? Proposed: yes, matching the automatic path's latest-submission intent.
- Should safety score >=12 be mandatory? Proposed: yes, matching the existing database insert guard and automatic path.
- Should a course with zero published quizzes be eligible on the assessment condition? Proposed: yes, unless product policy explicitly requires at least one assessment.
- What is the approved account-erasure policy for immutable attempts and certificates? This remains a separate unresolved decision; do not silently retain or delete personal data.

## Test coverage proposal

The new isolated fixture exercises 7-, 9-, and 10-module course shapes, full lesson completion, passing every published quiz, rejection for an unpassed published quiz, and rejection when the latest capstone review fails. It tests a pure proposed eligibility predicate; it does not yet validate the live RPC/trigger/certificate issuance chain, RLS, or duplicate issuance.

## Release restrictions

Keep this document and SQL under QA/review paths. Do not apply to Supabase production, do not issue or delete certificates, do not alter Auth deletion behaviour, and do not merge/deploy until the actual function chain is reconciled, authenticated role tests pass, and the policy questions are approved.
