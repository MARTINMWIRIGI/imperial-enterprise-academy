# Academy live M-Pesa Edge Function and payment schema audit — 2027-01-02

## Scope

Read-only inspection of the currently deployed Supabase Edge Functions and payment-table metadata. No function was invoked, modified, redeployed or deleted. No payment rows, phone numbers, receipts, callback payloads, credentials or secret values were queried or printed. No production database changes were made.

## Deployed Edge Functions found

The live Supabase project reports both functions ACTIVE:

| Function | Version | JWT verification |
|---|---:|---|
| mpesa-stk-push | 19 | enabled |
| mpesa-callback | 16 | disabled (expected for Safaricom webhook; function performs transaction-level checks) |

The function sources were retrieved directly from the connected Supabase project. They are not present in the inspected Academy repository's `supabase/` folder, which currently contains review SQL drafts only. This explains why the earlier GitHub repository search could not locate the deployed source.

## STK initiation review

Positive controls observed:
- Requires POST and validates Kenyan mobile number format.
- Requires a bearer token and validates it with Supabase Auth before using the service-role client.
- Reads course pricing from the database rather than trusting a client-supplied amount.
- Requires production Daraja configuration and the configured Buy Goods transaction type.
- Creates a pending payment record before calling Daraja.
- Uses a five-minute recent-pending check to reduce repeated prompts.
- Saves CheckoutRequestID and MerchantRequestID after Daraja accepts the request.
- Uses a unique partial index on non-null CheckoutRequestID.
- Does not return credentials or access tokens in its response.

Review risks / follow-up:
1. The recent-pending check is a read followed by an insert, not an atomic reservation. Concurrent requests can pass the check together. A database-backed idempotency/serialization design should be considered and tested before change.
2. If Daraja accepts a prompt but the response or subsequent database update fails, the caller can see an error while a real prompt may still be active. The user-facing retry and support/reconciliation path needs a defined outcome; avoid automatically creating a second charge.
3. The bundle uses a hard-coded list of seven course UUIDs and fixed KSh 8,499 price. Confirm those IDs, publication state and bundle price against the approved current commercial offer before changing or renewing this function.
4. The STK function's service-role writes must remain server-only. Do not expose service credentials in frontend variables or logs.

## Callback review

Positive controls observed:
- Public webhook endpoint accepts POST only and parses the expected STK callback structure.
- Locates a payment by CheckoutRequestID and payment method.
- For failed callbacks, only changes a payment that is still pending.
- For successful callbacks, checks callback metadata for receipt presence, exact amount and normalised phone match.
- Calls Safaricom STK Query using the stored CheckoutRequestID before granting access.
- Saves verification data and upserts enrolments, including the bundle path.
- Unique partial indexes exist for CheckoutRequestID and M-Pesa receipt number.

Important unresolved risks:
1. The callback trusts the callback payload's receipt, amount and phone as the metadata to persist after checking only that the STK Query response is HTTP-successful and has ResultCode 0. It does not compare the query response's transaction identifiers or other returned fields with the callback metadata. The exact Daraja response contract and whether query responses include usable matching fields must be confirmed against current Safaricom documentation and synthetic fixtures. Treat callback metadata as untrusted until independently reconciled.
2. The successful payment update is not conditional on the payment still being pending and does not inspect the affected-row count. Callback retries are intended to be idempotent, but concurrent or conflicting callback sequences (success/failure/replay) need explicit state-transition tests.
3. If payment verification succeeds but enrolment upsert fails, the function returns an error for retry. On a retry, it re-enters the verification path and should attempt enrolment again; test this partial-failure recovery and confirm the unique receipt index and state transitions do not block legitimate retries.
4. A callback with a mismatching amount/phone records manual-review details but does not change the payment status. This is a safe hold pattern, but the admin workflow and operational alerting for such records must be confirmed so payments are not silently stranded.
5. Callback JSON is stored in `mpesa_callback_payload`. Confirm retention, access policy, data minimisation and redaction expectations for phone and payment metadata.
6. Confirm the Safaricom callback authentication/verification model and endpoint abuse controls. The STK Query check is useful independent confirmation, but callback request authenticity and replay handling should be explicitly tested.

No finding above is a claim that a payment has been compromised. These are code-level review gaps requiring tests and a verified Daraja contract.

## Live payments table metadata

Read-only catalogue inspection found:
- Positive amount check and status check limited to pending/verified/rejected.
- Course FK uses ON DELETE RESTRICT.
- `payments.user_id` references `auth.users(id)` with ON DELETE CASCADE.
- `verified_by` references `auth.users(id)` with ON DELETE SET NULL.
- Unique partial indexes exist for non-null CheckoutRequestID and M-Pesa receipt number.
- Supporting indexes exist for course, status/submission time, user/status/submission time, and verifier.

### Account-closure implication

The live `payments.user_id ON DELETE CASCADE` is directly inconsistent with the intended retention policy if account closure deletes the Auth user: payment evidence can be deleted along with the account. The earlier account-closure audit already identified this broader class of cascade risk. A durable learner/payment subject model and controlled anonymisation workflow must be designed across all linked tables before any production account deletion feature is approved. Do not change this FK in isolation.

## Quiz feedback contract

The earlier finding remains: branch `QuizPlayer.tsx` calls `get_quiz_attempt_feedback`, but the prior live function catalogue inspection found no such RPC. The feedback RPC must be designed around persisted attempt data and authenticated attempt ownership; it must not grant learners direct answer-key access. No implementation change was made.

## Required next gates

1. Obtain/confirm the current Safaricom Daraja STK Query response specification and build synthetic success, failure, mismatch, replay, and malformed-callback fixtures.
2. Test concurrent STK initiation, duplicate callback delivery, conflicting callback order, receipt uniqueness, query timeout, database update failure, and verified-payment/enrolment partial failure.
3. Define payment state transitions and an auditable manual-review queue/alert path.
4. Reconcile payment retention with the account-closure architecture; preserve payment evidence while removing unnecessary direct identifiers under the approved policy.
5. Locate and version-control the deployed Edge Function sources (without secrets), then review changes in a disposable environment.
6. Resolve the quiz feedback contract separately.
7. Only after independent review, explicit production authorisation, and a recovery plan, consider production changes.

## Release decision

**Not cleared for a security or account-closure release.** Existing payment flow has meaningful safeguards, but callback reconciliation, concurrency, partial-failure and retention behaviours need additional evidence. Production remains unchanged by this audit. Supabase Free remains the selected plan.
