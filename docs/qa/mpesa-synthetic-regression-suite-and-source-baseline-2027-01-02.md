# M-Pesa synthetic regression suite and source baseline — 2027-01-02

## Source baseline now version-controlled

The live deployed function source has been copied into the Academy review branch, without environment secrets:

- `supabase/functions/mpesa-stk-push/index.ts` — deployed version 19; live source SHA-256 `9fd842859a4d455a48949a48932ced2910a2f0912d83713e53b1775a9b438402`.
- `supabase/functions/mpesa-callback/index.ts` — deployed version 16; live source SHA-256 `89da18af45397c012213aae7adc577fe26248c0474248973666594fa7aa3b26b`.

The copied files were fetched again from GitHub after commit to verify their presence and byte lengths. This is source synchronisation for review only; it is not a deployment, does not change the live function versions, and does not certify the source as safe. Secrets remain environment variables and were not retrieved.

## Contract reference

Use the Safaricom Daraja 3.0 developer portal as the authoritative integration starting point: https://developer.safaricom.co.ke/apis/MpesaExpressSimulate

The synthetic contract fixtures should model the documented STK callback fields (MerchantRequestID, CheckoutRequestID, numeric ResultCode, ResultDesc and, on success, CallbackMetadata items Amount, MpesaReceiptNumber, TransactionDate and PhoneNumber) and the STK Query result (ResponseCode, CheckoutRequestID, ResultCode and ResultDesc). Reconfirm exact production behaviour and edge cases with Safaricom before release; do not treat third-party SDKs or examples as the authority.

## Test boundary

All cases below must use synthetic users, course IDs, payment IDs, phone numbers, receipts and Daraja responses. No live M-Pesa prompt, real learner, real receipt or production payment row may be used. Run first against isolated function mocks and a disposable database/schema. Never run destructive fixtures against production.

## Required regression matrix

### STK initiation

| Case | Synthetic setup | Expected result |
|---|---|---|
| I-01 | Missing Authorization | 401; no payment row; no Daraja request |
| I-02 | Invalid/expired JWT | 401; no payment row; no Daraja request |
| I-03 | Valid JWT, malformed phone | 400; no payment row |
| I-04 | Unpublished/unknown course | 404; no payment row |
| I-05 | Client attempts to supply a different amount | Ignore client amount; derive amount from published course record |
| I-06 | Missing Daraja environment secret/config | 503; no credential disclosure |
| I-07 | Non-production environment or wrong transaction type | 503; no production request |
| I-08 | Existing pending request in five-minute window | 409; no additional Daraja request |
| I-09 | Two simultaneous requests pass the pending check | Must not create two payable STK prompts; current read-then-insert guard is not atomic and needs a concurrency-safe reservation/idempotency design |
| I-10 | Daraja rejects request | Payment moves to rejected with bounded diagnostic; no enrolment |
| I-11 | Daraja accepts but DB cannot save CheckoutRequestID | User receives an actionable “do not retry yet” outcome; reconciliation must discover the accepted prompt before any new request |
| I-12 | Daraja network timeout after request may have reached provider | Payment remains recoverable/ambiguous, not automatically treated as definitely rejected; retry must not cause a duplicate charge |
| I-13 | Bundle request | Validate exactly the approved seven course IDs, published-state requirements and approved KSh 8,499 price; do not assume hard-coded offer remains current |
| I-14 | AccountReference and TransactionDesc boundary lengths | Validate against the current Daraja contract; current bundle description is longer than the common 13-character limit cited in integration references, so verify in sandbox/official docs and shorten if required |
| I-15 | Timestamp/password generation | Confirm whether Daraja requires EAT; current implementation uses UTC. Test exact timezone, formatting and password calculation against Safaricom's current production contract before changing it |

### Callback and STK Query

| Case | Synthetic setup | Expected result |
|---|---|---|
| C-01 | GET/unsupported method | 405; no DB write |
| C-02 | Invalid JSON or malformed callback envelope | 400; no DB write |
| C-03 | Missing CheckoutRequestID or non-integer ResultCode | 400; no DB write |
| C-04 | Unknown CheckoutRequestID | Acknowledge safely without enrolment; emit an operationally visible unmatched-event record/alert |
| C-05 | Non-zero ResultCode while payment pending | Mark rejected once; never enrol |
| C-06 | Non-zero ResultCode after already verified | Do not downgrade verified payment |
| C-07 | Success callback missing receipt/amount/phone | Manual-review hold; never enrol |
| C-08 | Amount mismatch | Manual-review hold; never enrol |
| C-09 | Phone mismatch | Manual-review hold; never enrol |
| C-10 | Callback CheckoutRequestID maps to payment A but query returns payment B's CheckoutRequestID | Reject/hold; no verification or enrolment |
| C-11 | Query MerchantRequestID differs from the stored STK initiation ID | Reject/hold; no verification or enrolment |
| C-12 | Query HTTP 200 with non-zero ResultCode | Treat as not paid; preserve pending/review state according to defined transition |
| C-13 | Query HTTP 429, timeout, 5xx or malformed JSON | Retry safely with bounded backoff; never mark verified |
| C-14 | Query success with exact correlated IDs | Continue only if callback receipt, amount and phone also match the pending payment |
| C-15 | Duplicate successful callback | One verified payment and one logical enrolment per course/user |
| C-16 | Success callback racing with failure callback | State machine must prevent a later failure from downgrading verified payment |
| C-17 | Same receipt supplied for a second payment | Unique receipt constraint rejects/holds second payment; no second enrolment |
| C-18 | Payment verification update fails | Return retryable failure; do not enrol |
| C-19 | Payment verifies but enrolment upsert fails | Retry must complete enrolment without duplicate payment or certificate effects |
| C-20 | Callback payload contains unexpected fields or very large strings | Validate/limit persisted metadata; no secret or unbounded payload logging |
| C-21 | Replayed or forged callback with known CheckoutRequestID | Independent STK Query and correlation must prevent false verification; test any provider authentication/signature control documented for this endpoint |

### Payment state-machine invariants

1. A payment may become `verified` only after independent provider confirmation and exact correlation to the stored checkout request.
2. `verified` is terminal for callback processing; later failure/replay events cannot downgrade it.
3. A payment is never enrolled while pending, rejected, mismatched or under manual review.
4. Enrolment is idempotent by the existing course/user uniqueness rule.
5. A receipt can belong to at most one payment.
6. Partial failure between payment verification and enrolment is recoverable and observable.
7. Manual-review records must appear in an admin-visible queue with a clear resolution path; no mismatch may be silently stranded.
8. Preserve original payment evidence and an append-only audit trail for state transitions.

## Recommended implementation sequence

1. Build mock Daraja transport tests around pure request/response handling; no provider network calls.
2. Extract a deterministic payment state-transition layer with explicit allowed transitions and tests.
3. Add exact CheckoutRequestID and MerchantRequestID correlation using the stored initiation identifiers.
4. Design a concurrency-safe idempotency key/reservation for STK initiation. Do not rely on a read-then-insert check.
5. Define retry/reconciliation for ambiguous STK initiation and callback/query outages.
6. Add synthetic database tests for uniqueness, concurrent callback handling and payment/enrolment partial failure.
7. Review manual-review queue, alerts and audit retention.
8. Have an independent reviewer verify the Safaricom contract and tests.
9. Only then prepare a separate production change for explicit approval, with a tested rollback/recovery plan.

## Account-closure compatibility gate

The live payment FK `payments.user_id -> auth.users(id) ON DELETE CASCADE` must be included in the durable-learner-identity/account-closure architecture. Do not change it alone. Payment evidence, receipt verification and financial auditability must survive account closure while direct identifiers are removed or anonymised only where lawful and not needed for financial/certificate verification.

## Execution status

This file is a regression specification, not a test execution report. No synthetic test runner or disposable database was invoked in this step. No live callback was sent, no payment row was read or changed, no production function was deployed, and no production database DDL was run. The branch source copies are not merged and do not affect production.
