# Academy account closure and learner-record retention policy

**Status:** Approved product policy; technical design proposed; implementation not applied.  
**Approval date:** 2 January 2027  
**Scope:** Learner account closure/deletion in Imperial Enterprise Academy.  
**Environment rule:** Review branch and disposable PostgreSQL tests only. No production SQL, account deletion, data update, deployment or merge is authorised by this document.

## 1. Approved policy

The product owner approved this policy:

> When a learner closes their account, preserve their academic history, enrolments, progress, assessment records, payment evidence and certificate verification history, while removing or anonymising direct personal identifiers wherever they are not required for legitimate financial or certificate verification.

This approves the design and disposable-test work. It does not authorise a production migration or deletion of a real account.

## 2. Core principles

1. Separate identity from history. Deleting a login identity must not cascade-delete academic, assessment or financial evidence.
2. Preserve historical meaning. Keep stable course, module, lesson, quiz, attempt, submission and certificate references needed to interpret what happened.
3. Minimise identifiers. Remove direct learner identifiers from retained records unless a documented verification or financial-audit purpose requires a specific field.
4. No blanket JSON retention. Callback payloads, notes, learner-authored text, uploaded files and metadata must be classified field-by-field.
5. Restricted audit access. Payment evidence, certificate verification details, moderation reports and retained snapshots must not become publicly readable because a user reference is anonymised.
6. No fabricated history. Never create missing historical snapshots, invent a certificate or alter a historical score.
7. Staff identity is separate. A user who is also an administrator, reviewer or payment verifier cannot be processed as an ordinary learner without a separate staff-offboarding decision.
8. Retention periods are not invented here. The policy approves preservation for legitimate purposes, not indefinite retention of every field. A documented retention schedule and legal review are required before production rollout.

## 3. Proposed account-closure model

Use a controlled server-side account-closure workflow, not a direct browser-side delete call.

### 3.1 Closure sequence

1. Authenticate and verify the request; require recent re-authentication or equivalent confirmation.
2. Check whether the account has staff/admin/reviewer/payment-verifier roles or outstanding moderation/verification responsibilities. If yes, stop and route to staff offboarding.
3. Create a transaction-scoped closure context in a private schema. Only the owner-controlled closure function may create it.
4. In one database transaction, detach or pseudonymise the learner's retained records according to the family matrix below.
5. Redact or detach identifying content and storage objects according to approved content/file rules.
6. Remove learner profile and role rows, invalidate sessions/refresh tokens, and delete the Auth identity.
7. Verify postconditions inside the transaction. If any postcondition fails, roll back the entire operation.
8. Write a minimal closure audit event that contains no unnecessary direct identifiers.
9. Commit. The deleted identity must not authenticate or retrieve retained history.

The transaction context must be impossible for API roles to forge. Triggers must verify transaction ID, target user ID, approved operation and exact permitted column changes. A context row alone must not authorise arbitrary updates.

### 3.2 Retained-subject identifier

Preferred design: introduce an opaque, random retained_subject_id for records that need to remain associated with one learner's history. It must not be derived from email, phone, Auth UUID or other personal information. Keep no reversible mapping from this identifier to the deleted Auth identity after closure completes.

Existing user IDs and record IDs must not be rewritten to new fabricated IDs. Existing course/module/lesson/quiz/attempt IDs remain unchanged. The retained-subject reference is additive metadata used to group retained history after the direct Auth link is cleared.

If a table cannot safely support a nullable user FK or retained-subject column, use a purpose-built retention relation rather than cascading deletion. Every affected query, RLS policy, RPC, trigger and admin screen must understand the anonymised state.

## 4. Data-family retention matrix

| Data family | Preserve | Remove, redact or detach | Access and special handling |
|---|---|---|---|
| Auth identity, sessions, MFA, OAuth and recovery tokens | Minimal non-identifying closure audit only | Delete Auth identity and all credentials, sessions, tokens and recovery material | Verify re-login is impossible; Supabase-managed auth cleanup is expected |
| profiles | No direct profile row is needed for learner history | Delete profile; remove name, email, phone, avatar and other profile identifiers | Do not leave a profile stub containing the former identity |
| user_roles | No learner role after closure | Delete learner role assignments | Staff/admin roles trigger a separate offboarding path |
| Course enrolments | Course ID, enrolment/activation/completion state and relevant timestamps | Clear direct Auth user FK; remove copied contact/profile identifiers | Retain under opaque subject; restrict access |
| Lesson progress and learner milestones | Lesson IDs, completion state, scores/status and timestamps needed for learning audit | Clear direct Auth user FK; remove copied identifiers | Preserve lesson/course relationships |
| Quiz attempts and snapshots | Quiz/version IDs, score, submitted answers, timestamps, immutable answer-bearing snapshot and anonymisation timestamp | Clear direct Auth user FK; remove learner-identifying metadata | Snapshot stays admin-only; learner feedback RPC must deny access after identity deletion |
| AI challenge enrolments, daily work and progress | Challenge/day IDs, completion state, points and timestamps needed for learning audit | Clear Auth link; redact personal identifiers from free text and JSON | Keep educational content only where it does not expose personal data |
| Reader data, bookmarks and weekly missions | Non-identifying progress state and lesson references | Remove free-text personal notes or redact identifiers; clear Auth link | JSONB must be traversed and classified |
| Portfolio, project submissions and reviews | Non-identifying work evidence where programme retention is justified | Remove names/contact details from content, filenames, metadata and embedded documents; detach learner author link | Uploaded objects require a separate storage audit |
| Community posts, replies and reports | Non-identifying discussion where retention is justified | Redact personal identifiers; remove or generalise author attribution; apply separate moderation-report rules | Reports and moderation notes remain restricted |
| Payments | Minimum transaction evidence: amount, currency, course/product reference, transaction state, timestamps and provider receipt/reference identifiers where justified | Redact payer phone, copied names, email, raw callback JSON, IP/device metadata and free-text notes unless a field is demonstrably required | Restrict to finance/admin roles; preserve M-Pesa audit integrity |
| Certificates | Certificate code/verification token, course, issue date, status/revocation and integrity evidence | Remove learner Auth FK; redact holder identifiers and file metadata unless required for legitimate verification | Decide holder-name disclosure and public verification behaviour before rollout |
| Payment verifier, certificate reviewer and project reviewer attribution | Audit trail where person acts in official/staff capacity | Do not anonymise automatically as part of learner deletion | Staff offboarding must reassign or retain attribution; project_reviews.reviewer_id NO ACTION can block deletion |
| Closure audit | Event type, completion timestamp, non-identifying retained-subject ID and operation outcome | No email, phone, Auth UUID or raw request payload | Restricted security/admin access; define retention period |

## 5. Payment evidence rules

The current payments schema includes fields that can identify a payer or contain raw third-party callback data. A safe migration must not retain the entire callback JSON merely because it is useful for debugging.

Before implementation, map every payment column and classify it as:
- **Required transaction evidence:** amount/currency, course/product reference, status, created/updated/verified timestamps and provider transaction/receipt reference where justified.
- **Potentially identifying:** payer phone, payer name, email, copied profile details, IP address, device/browser metadata.
- **Unstructured/high-risk:** raw callback/request JSON, result descriptions, learner/admin notes.

Retain only the minimum fields needed for documented accounting, dispute and reconciliation purposes. Redact or replace other values while preserving referential integrity. Keep provider receipt identifiers only in restricted finance views. Define a retention schedule with qualified Kenyan legal/accounting advice before production rollout; this document does not assert a statutory period.

## 6. Certificate verification rules

A certificate record may need to remain verifiable after the learner's login identity is deleted. Preserve the certificate's immutable code, course reference, issue timestamp, integrity evidence and revoked/valid status.

Before production:
- Decide whether a verifier sees only validity/course/date or also the holder's name.
- If holder name is necessary for legitimate verification, document why, restrict access and define a retention period.
- Review the certificate file itself, its URL, object metadata and embedded name/email/phone. A database row anonymisation does not anonymise a PDF.
- Keep public verification endpoints minimal and rate-limited; never expose internal learner IDs or contact details.
- Ensure deleting an account does not cascade-delete the certificate or break verification.

The current production certificate table had zero rows at the audit, but future issuance must follow this design.

## 7. Staff and mixed-role accounts

A user with admin, reviewer, payment verifier or moderation privileges must not enter the learner closure path automatically. The current schema has staff references such as payments.verified_by, ai_challenge_certificate_reviews.reviewed_by and project_reviews.reviewer_id. In particular, project_reviews.reviewer_id uses NO ACTION and can block Auth deletion.

A separate staff-offboarding workflow must:
- transfer outstanding review/verification responsibilities;
- preserve official audit attribution where required;
- revoke staff privileges and sessions;
- decide whether staff attribution remains identifiable under the organisation's audit policy;
- verify no staff FK blocks closure.

No silent cascade deletion or automatic reviewer anonymisation is approved.

## 8. Foreign-key and application changes required

The read-only live audit found 32 direct references to auth.users: 10 in Supabase-managed auth tables and 22 in application-owned public tables. Of the 22 application references, 19 currently use ON DELETE CASCADE and are non-nullable, two use SET NULL, and one (project_reviews.reviewer_id) uses NO ACTION.

Do not simply change all 19 cascades to SET NULL. For each FK:
1. Decide whether the table is retained, deleted or separately processed.
2. Add a retained-subject relationship where history must be grouped.
3. Make the user FK nullable only where application queries and RLS can safely support null.
4. Replace broad user_id = auth.uid() assumptions with explicit ownership rules that deny deleted/anonymised records to ordinary learners.
5. Review every dependent FK, trigger, RPC, edge function, storage policy, export and admin screen.
6. Add database guards that permit only the closure function's exact changes.
7. Ensure parent deletion (course/module/lesson/quiz) cannot erase retained academic history; archive and retention policies for those entities are separate release gates.

The 10 Supabase-managed auth references are not application retention targets; their expected cleanup is part of deleting the Auth identity.

## 9. Required regression test suite

All tests must run against a disposable PostgreSQL 16 and 17 environment with synthetic users and synthetic payment/certificate data. Never use real production learner records as test fixtures.

### A. Successful learner closure
- Create one synthetic learner with a profile, learner role, enrolment, lesson progress, quiz attempt and answer-bearing snapshot, AI challenge records, reader data, weekly mission, project/portfolio record, community post/reply/report, payment and certificate.
- Invoke the closure function as the authorised owner flow.
- Assert the Auth identity, profile, learner role, sessions and tokens are gone.
- Assert every approved academic/history row remains and is linked to the opaque retained subject.
- Assert original course/module/lesson/quiz/attempt/payment/certificate IDs, scores, amounts, statuses, timestamps and receipt/verification codes are unchanged where the matrix says preserve.
- Assert direct Auth user FKs are null or detached for learner-owned rows.
- Assert no retained row can be joined back to the deleted Auth identity.

### B. Identifier and content redaction
- Seed distinctive synthetic name, email, phone, address, token-like strings and unique identifiers in every profile, free-text, JSONB, callback, note, filename, metadata and certificate file location.
- After closure, search all retained tables, JSONB and storage metadata for each marker.
- Assert prohibited identifiers are absent.
- Assert only explicitly allow-listed payment/certificate evidence remains.
- Test nested JSON and escaped/encoded strings, not just top-level JSON keys.

### C. Payment audit preservation
- Assert payment row, amount, currency, course reference, status and timestamps remain unchanged.
- Assert approved receipt/provider reference remains accessible only to authorised finance/admin roles.
- Assert payer phone, copied name, raw callback payload, free-text notes and unnecessary metadata are redacted.
- Assert reconciliation and dispute lookup still work using retained evidence.
- Assert learner and anon roles cannot read the retained payment record.

### D. Certificate preservation
- Assert certificate code, course, issue date, validity/revocation state and integrity proof remain unchanged.
- Assert certificate verification returns only the approved minimal response.
- Assert former learner identity cannot log in or retrieve the certificate through a learner session.
- Assert PDF/object content and metadata are anonymised or retained under the explicit certificate exception.
- Test certificate deletion/revocation and duplicate issuance remain correctly guarded.

### E. Security and privilege boundaries
- Anon cannot invoke closure or read retained history, payment evidence, snapshots or certificate internals.
- Authenticated learner cannot close another user's account or read another retained subject.
- A deleted identity cannot authenticate or retrieve feedback.
- Admin/finance access follows least privilege and is audited.
- API roles cannot forge the private transaction context or directly set retained-subject IDs.
- Direct REST updates, deletes, RPC calls and cascades cannot bypass guards.

### F. Failure atomicity and cascade coverage
- Inject a failure after each closure stage; assert the whole transaction rolls back and the account plus all original records remain unchanged.
- Test every one of the 22 application Auth FKs, not just the quiz-attempt FK.
- Test dependent child FKs and trigger side effects, including M-Pesa verification and certificate issuance triggers.
- Test staff/reviewer account closure is rejected or routed to staff offboarding.
- Test course/module/lesson/quiz deletion cannot cascade into retained history.
- Test concurrent closure requests are idempotent and cannot create duplicate retained-subject records.

### G. Regression and compatibility
- Existing learner queries and admin dashboards continue to work for active learners.
- Existing quiz scoring, pass threshold, attempt limit and historical feedback behaviour are unchanged for active learners.
- Certificate issuance and payment reconciliation work for active learners.
- Existing course IDs, module IDs, lesson IDs, quiz IDs, question IDs, answer-key IDs and attempt IDs remain unchanged.
- Migration rollback is exercised on disposable data; rollback must not resurrect a deleted identity or lose newly created records.

## 10. Release gates

The following are mandatory before production consideration:
1. Complete live schema, storage bucket, edge-function and application call-site inventory.
2. Finalise field-level payment and certificate allow-lists and retention periods with qualified Kenyan legal/accounting review.
3. Complete staff-offboarding and reviewer-attribution rules.
4. Implement the controlled closure function and all schema changes in a review-only migration.
5. Update application UI, admin/finance views, RLS, RPCs, edge functions and storage policies.
6. Pass the full synthetic regression suite on PostgreSQL 16 and 17.
7. Perform security review and production-shaped staging-clone tests.
8. Verify backup/restore and recovery procedures.
9. Obtain explicit production migration and deployment approval.

## 11. Current implementation status

- Product policy: approved 2 January 2027.
- Account-deletion schema audit: completed read-only.
- Technical design: this document, proposed only.
- Full closure migration: not written or applied.
- Cross-table anonymisation tests: test plan defined; executable full-graph suite still to be built.
- Live Supabase: no changes made.
- Supabase plan: Free retained.
- PR #31: open, draft and unmerged.


## 12. Implementation-specific findings from the live read-only inventory

A follow-up read-only inventory inspected the current public table columns, the Storage bucket/object metadata and the two deployed M-Pesa Edge Functions. No records or function deployments were changed.

### M-Pesa payment lifecycle dependency
- The live payments table has amount_kes, payment_method, status, learner_note, admin_note, submitted_at, verified_at, verified_by, mpesa_phone_number, checkout and merchant request IDs, receipt number, result code/description, transaction date, raw mpesa_callback_payload JSONB, payment_environment and updated_at. There is no separate currency column; amounts are explicitly KES.
- mpesa-stk-push requires an authenticated user, creates a pending payment row, stores the supplied phone number and sends that phone to Safaricom.
- mpesa-callback looks up the payment by CheckoutRequestID, compares the callback phone with the stored phone, and on successful confirmation marks the payment verified and activates course enrolment. It also stores the complete callback payload in several callback branches, including rejected, manual-review and verified outcomes.
- Therefore, closure must not redact the phone or detach the payment's user link while an STK payment is pending or callback processing is incomplete. Proposed safe behaviour: block closure while a pending STK payment or unresolved manual-review callback exists; allow closure only after a final state is reached and reconciliation postconditions pass. This prevents a callback from attempting to create an enrolment with a null user_id.
- After final settlement, redact the phone and raw callback JSON unless a documented dispute/accounting need justifies a restricted subset. Preserve payment ID, course ID, amount_kes, payment method, final status, timestamps, provider receipt/reference identifiers and approved result metadata. Checkout/merchant request IDs should be retained only if they serve a documented reconciliation purpose.
- The callback's raw JSON may contain the payer phone and other metadata. Redaction must be field-aware and must not break idempotency or Safaricom reconciliation.

### Storage and file inventory
- One Storage bucket exists: academy-private. It is private and currently has zero objects.
- The certificates table has an optional file_path, so certificate PDFs may still be stored externally or added later. Current zero Storage objects does not prove there are no external file URLs in application records.
- Before implementation, search every URL/path column, project submission output_link, certificate file_path, application-generated PDF and any external file store. The storage object owner/metadata rules must be included if objects are introduced.

### Account closure implementation gates added
- Do not close an account with pending STK payment or unresolved callback/manual-review state.
- Treat M-Pesa callback processing as a financial workflow that must settle before the user FK is detached.
- Add tests for closure during pending STK, callback success/failure/manual-review, duplicate callback idempotency, and retry after closure.
- Test that retained payment data does not expose payer phone or raw callback JSON to learners or anon users.


### Exact application Auth-FK inventory (read-only, 2 January 2027)

| Table.column | Current delete action | Current nullable? | Proposed handling category |
|---|---|---:|---|
| academy_community_posts.user_id | CASCADE | No | Retain post; anonymise author and redact body |
| academy_community_replies.user_id | CASCADE | No | Retain reply; anonymise author and redact body |
| academy_community_reports.reporter_id | CASCADE | No | Retain restricted report only if moderation purpose remains; anonymise reporter and redact details |
| ai_challenge_certificate_reviews.reviewed_by | SET NULL | Yes | Staff attribution; separate staff offboarding |
| ai_challenge_certificate_reviews.user_id | CASCADE | No | Retain learner review outcome; anonymise subject and review notes |
| ai_challenge_daily_work.user_id | CASCADE | No | Retain completion; redact reflection |
| ai_challenge_enrollments.user_id | CASCADE | No | Retain challenge enrolment and dates |
| ai_challenge_progress.user_id | CASCADE | No | Retain progress/answer index/result/date |
| certificates.user_id | CASCADE | No | Retain verification record; redact holder identity subject to approved exception |
| course_enrollments.user_id | CASCADE | No | Retain enrolment and status |
| learner_portfolio_items.user_id | CASCADE | No | Retain only if title/skill/outcome content is redacted and approved |
| learner_reader_data.user_id | CASCADE | No | Retain progress; clear notes/bookmarks containing PII |
| learner_weekly_missions.user_id | CASCADE | No | Retain completion dates; redesign key for anonymised subject |
| lesson_progress.user_id | CASCADE | No | Retain lesson completion history |
| live_sessions.created_by | SET NULL | Yes | Staff creator attribution; separate staff offboarding |
| payments.user_id | CASCADE | No | Retain transaction evidence; redact direct payer identifiers |
| payments.verified_by | SET NULL | Yes | Staff verifier attribution; separate staff offboarding |
| profiles.id | CASCADE | No | Delete profile row and direct identifiers |
| project_reviews.reviewer_id | NO ACTION | No | Staff reviewer attribution; block learner closure only if target is reviewer; staff offboarding required |
| project_submissions.user_id | CASCADE | No | Retain approved work evidence; redact content and links |
| quiz_attempts.user_id | CASCADE | No | Retain immutable anonymised attempts and snapshots |
| user_roles.user_id | CASCADE | No | Remove learner role; staff roles must be routed separately |

The matrix is a proposed handling classification, not a statement that every text field is safe to retain. In particular, content redaction and staff attribution must be implemented and tested before changing the corresponding FK action.

### Schema-shape consequences
- learner_reader_data and learner_weekly_missions currently use user_id as part of their primary key. A retained-subject design must deliberately redesign those keys or use separate retention tables; simply setting user_id to NULL will fail.
- ai_challenge_certificate_reviews.user_id is NOT NULL and UNIQUE. It needs a retained-subject relation or a carefully designed nullable/partial unique strategy.
- academy_community_reports.reporter_id is NOT NULL; moderation evidence needs an anonymised reporter reference without making reports public.
- project_reviews.reviewer_id is a staff attribution, not a learner author FK. It must not be cleared as part of a learner closure unless the same account is explicitly being processed through staff offboarding.


### RLS, grants and trigger inventory (read-only follow-up)

The follow-up catalog review confirmed that RLS is enabled on the 19 inspected application tables in the account-closure scope. RLS is not forced on those tables. Existing learner policies predominantly authorise rows by comparing `user_id` (or `reporter_id`) to `auth.uid()`; admin policies commonly consult `user_roles`. The retained-subject migration must replace or supplement those ownership predicates without allowing anonymised rows to become visible to ordinary learners. Because RLS is not forced, table-owner and privileged service-role behaviour must be assessed separately; RLS alone is not a complete control for the closure function.

The role-grant inventory shows broad table-level grants for API roles on a number of exposed tables, with row access intended to be controlled by RLS. The final migration must preserve the existing least-privilege boundary, explicitly review anon/authenticated/service_role grants, and ensure no retained finance or answer-key data becomes accessible through a grant or policy change. In particular, the private answer-key table must remain inaccessible to learner-facing API roles.

The catalog review also confirmed these business-rule triggers:
- `lesson_progress` has an AFTER INSERT/UPDATE certificate-eligibility trigger.
- `quiz_attempts` has an AFTER INSERT certificate-eligibility trigger.
- `project_submissions` and `project_reviews` have certificate-eligibility triggers.
- `certificates` has a BEFORE INSERT eligibility enforcement trigger.
- `payments` has a BEFORE INSERT/UPDATE status/payment-method/M-Pesa verification trigger.

The closure workflow must avoid unnecessary updates to these tables and must explicitly test that any permitted redaction/detachment does not accidentally issue a certificate, recalculate a learner's eligibility, or bypass M-Pesa verification. Trigger behaviour is part of the disposable regression suite and a release gate.
