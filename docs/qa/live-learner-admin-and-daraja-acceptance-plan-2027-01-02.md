# Academy live acceptance plan — learner, administrator and Daraja — 2 January 2027

## Status

**Not yet executed end-to-end.** The live production database and deployed Edge Functions were inspected read-only. No learner account, admin account, payment or enrolment was created or modified. Branch tests use synthetic fixtures and mocked provider dependencies.

## A. Required isolated test identities

Create two dedicated, non-production test identities in a supported test environment:

- Learner test identity: normal student role, no admin permissions.
- Administrator test identity: explicit admin role, MFA where available, never reuse a learner identity.

Do not promote an actual learner to admin for testing. Do not use a production learner's account or data as a test fixture. The environment must not send real payment prompts or issue real certificates.

## B. Learner journey acceptance

- [ ] Sign up / sign in / sign out / password reset.
- [ ] Profile read and update; another learner's profile remains inaccessible.
- [ ] Published course catalogue and course detail.
- [ ] Preview lesson access; unpublished lesson and assessment access denied.
- [ ] Enrolment state, payment gate and bundle purchase flow.
- [ ] Lesson open, completion, progress persistence and resume.
- [ ] Quiz start, submission, scoring, attempt limits, explanation feedback and history.
- [ ] Capstone submission, review status and feedback.
- [ ] Certificate eligibility and issuance across 7-, 9- and 10-module programmes.
- [ ] Certificate verification exposes only approved public fields.
- [ ] Private Storage download/upload/delete access is limited to the intended owner/admin.
- [ ] Account-closure request preserves approved learning, assessment, payment and certificate history while removing/anonymising approved direct identifiers.
- [ ] Retry, refresh, expired session, network interruption and mobile layout cases.

## C. Administrator journey acceptance

- [ ] Admin sign-in and role confirmation; normal learner cannot enter admin routes.
- [ ] Course/module/lesson creation and publication controls.
- [ ] Quiz/question/answer-key authoring; answer keys never leak to learner/anon APIs.
- [ ] Assessment replacement creates a new version while old attempts remain readable.
- [ ] Learner lookup exposes only the minimum fields required for support.
- [ ] Payment review and manual reconciliation.
- [ ] Capstone review, rubric, safety threshold and reviewer attribution.
- [ ] Community moderation and report handling.
- [ ] Certificate issuance and verification audit.
- [ ] Account closure review, retention and anonymisation audit.
- [ ] Admin cannot accidentally delete or overwrite historical payment, assessment or certificate evidence.

## D. Daraja verification plan

The production Edge Functions currently run older deployed versions than the hardened branch. The hardened branch must not be deployed until its matching STK reservation SQL is reviewed and tested.

First choice: a dedicated Daraja sandbox/test configuration with test shortcode, credentials and callback URL. The current production function hard-codes Safaricom production endpoints, so this requires a test-safe configuration path that cannot be confused with production.

Required cases:
- [ ] Token request success/failure.
- [ ] STK accepted response with both request IDs.
- [ ] Explicit rejection.
- [ ] Ambiguous/non-2xx/malformed response remains pending for reconciliation.
- [ ] Callback with correct checkout and merchant IDs.
- [ ] Callback with mismatched checkout or merchant ID is held; no enrolment.
- [ ] Amount, receipt and phone match.
- [ ] Duplicate callback and duplicate receipt.
- [ ] Failed/cancelled callback does not enrol.
- [ ] STK Query success, failure, timeout and mismatched IDs.
- [ ] Payment verification database failure is retryable.
- [ ] Enrolment upsert failure can be repaired without double charging or double enrolment.
- [ ] Bundle payment activates exactly the seven approved course IDs once.
- [ ] Single-course purchase cannot overlap a bundle purchase.
- [ ] Full callback payload retention and access controls are reviewed.

**Real production STK test:** only after the sandbox path passes, a production test may be considered using an agreed test phone and a small, explicitly approved amount. The user must confirm the exact amount and phone before a prompt is initiated. No live charge is initiated by this plan.

## E. Evidence and exit criteria

For each test record environment, build commit, test identity role, test case ID, timestamp, expected result, actual result, logs/trace reference and reviewer. Redact phone numbers, emails, tokens, receipt numbers and other personal/payment identifiers from shared reports.

Exit only when all cases pass, no critical/high issue remains, the independent educator has signed off, the restore test is successful, and release owner approves the final evidence package.
