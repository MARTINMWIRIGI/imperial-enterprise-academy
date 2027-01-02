# M-Pesa callback validation hardening

Date: 2 January 2027  
Branch: `academy/course-excellence-phase-1`  
Scope: review branch only; no production deployment or database changes.

## Changes

- Added `supabase/functions/_shared/mpesa-callback-validation.mjs` with pure validation for callback result codes and payment metadata.
- Callback result codes are accepted only as non-negative safe integers or digit-only strings. Missing and null values no longer coerce to a successful zero result.
- Callback metadata must contain a positive whole-number amount equal to the reserved payment amount, a non-empty receipt, and a valid Kenyan phone number matching the stored payment phone after normalisation.
- Missing, malformed, fractional, zero, mismatched amount, receipt or phone values fail closed into the existing manual-review path; they do not mark a payment verified or grant enrolment.
- Integrated the helper into `supabase/functions/mpesa-callback/index.ts`.
- Added unit cases to `tests/mpesa-verification.test.mjs` for malformed result codes, missing metadata, receipt, invalid amount and phone mismatches.
- Added the helper path to both push and pull-request filters in `.github/workflows/mpesa-verification-tests.yml`.

## Verification

- A local Node.js validation suite passed 9/9 focused cases against the helper source, covering result-code parsing, missing/invalid metadata, exact amount, receipt validation and Kenyan phone normalisation.
- During continuation, source inspection found and corrected an incomplete integration: the callback still referenced the removed metadata parser and an undefined variable. The callback now consumes the validator's discriminated result and routes failures to manual review.
- The non-success callback path now checks whether the conditional pending-to-rejected update actually persisted; database errors or unexpected state changes return a retryable HTTP 500 rather than silently acknowledging an unrecorded failure.
- GitHub Actions run discovery for the latest commits did not return a workflow run. The combined commit status reports only a failed Vercel status pointing to the existing build-rate-limit/upgrade page; it does not show a result for the M-Pesa unit-test workflow.
- Therefore the repository's full branch unit suite, TypeScript build and Deno/Supabase Edge Runtime integration are **not yet CI-verified**. The local helper tests do not substitute for those checks.

## Remaining callback integration gates

- Run the full `node --test tests/mpesa-verification.test.mjs` workflow on the branch and resolve any TypeScript/Deno import issues.
- Test the callback against disposable Postgres with payment state transitions, receipt uniqueness, callback replay, concurrent callbacks, and enrolment upsert failure/repair.
- Exercise Safaricom STK Query correlation for both CheckoutRequestID and MerchantRequestID using mocked provider responses.
- Verify duplicate callbacks cannot overwrite a verified receipt or create duplicate enrolments.
- Independently review callback authentication/replay controls and callback payload retention/access.

## Release boundary

No production payment, enrolment, learner, or course record was changed. No Supabase migration or Edge Function was deployed. The atomic STK reservation RPC is still absent from production, so the branch STK Edge Function must not be deployed or merged. PR #31 remains a review-only draft. No paid resources were created.


## Deno Edge Function type-check added to CI

- The M-Pesa verification workflow now installs Deno 2.x and runs `deno check` against both `mpesa-callback/index.ts` and `mpesa-stk-push/index.ts`.
- This checks the actual Edge Function TypeScript/import graph, rather than only testing copied helper logic in Node.
- Workflow change commit: `c7e2b123455e59caa0ce8c60f5354493639fa450`.
- CI result for this new step is pending; no type-check pass is claimed yet.
- A successful type-check still does not constitute runtime integration testing against Supabase/PostgREST or Safaricom. It is an additional compile-time gate only.
- No Edge Function was deployed and no production data or payment state was changed.


### Deno check dependency setup correction

- First Deno CI run [53289479196](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289479196) passed all 29 Node unit tests and installed Deno, but the `deno check` step failed because Deno 2 could not resolve the repository's package.json npm dependency without a generated `node_modules` directory.
- Corrected the workflow to run `deno install --node-modules-dir=auto` before `deno check` (commit `38f4495df1246620a2092bef8607016ec9384a48`).
- The follow-up run was not yet visible in the immediate GitHub run lookup. The Deno type-check is therefore **pending**, not passed.
- This is a CI dependency setup failure, not evidence of a TypeScript source defect. The source still needs a successful Deno check and runtime integration coverage.


### Deno type-check source findings and correction

- Follow-up CI run [53289517686](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289517686) successfully installed npm dependencies and reached type-checking of both Edge Function entrypoints.
- It identified three strict-nullability errors in the STK Push function: the response object could be null when reading checkout and merchant request IDs.
- Corrected the implementation to use the discriminated accepted-response value `classification.checkoutRequestId` and safely read the optional merchant request ID (commit `fb7bed9e1cb1e3bbaf170a4c9d34605569dfa68c`).
- The correction has been committed; its follow-up CI result has not yet been confirmed. No pass is claimed.


### Deno CI passed; direct Deno validation tests added

- GitHub Actions run [53289617723](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53289617723) completed successfully: all 29 Node tests passed, npm dependencies installed, and `deno check` passed for both actual M-Pesa Edge Function entrypoints.
- Added `tests/mpesa-edge-runtime.test.ts`, a Deno-native suite exercising the same imported validation/state modules used by the Edge Functions: callback result-code parsing, callback amount/receipt/phone validation, STK response classification, Safaricom checkout/merchant ID correlation, payment transition guards and verified-only enrolment repair.
- Added a `deno test` step to the M-Pesa workflow. Test source commit: `6249f71aff63bf594d23a00d0026e645099529a7`; workflow commit: `4a26cf138961586cb91e97a5edf511015c4bc657`.
- The Deno-native suite is not yet confirmed by a completed CI run. It tests the real shared modules under Deno, but does not invoke the full `Deno.serve` handler or external Supabase/Safaricom services. Full handler integration remains outstanding.
- No production Edge Function deployment or database/payment/enrolment change was made.


## Callback handler testability and first handler-level Deno tests — 2 January 2027

- Refactored the callback entrypoint to export `createMpesaCallbackHandler` with injected environment lookup, Supabase client factory, fetch implementation and clock. The deployed entrypoint still starts the same handler with Deno runtime dependencies under `import.meta.main`; no production behaviour was intentionally changed.
- Added Deno tests against the actual handler for non-POST rejection, missing configuration, malformed JSON, malformed callback structure, and unknown CheckoutRequestID. The unknown-checkout case asserts that no course-enrolment table is touched.
- Initial handler test run exposed direct `Deno.env.get` calls left inside the factory, bypassing the injected environment and requiring ambient environment permission. Routed all configuration reads through the injected getter; this is fixed in the current branch.
- Final M-Pesa verification workflow [53290171127](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53290171127) passed: Node helper suite passed; Deno-native suite **16 passed, 0 failed**; Deno type-check passed for both actual Edge Function entrypoints.

### Scope of handler coverage

This is now real handler-level execution for early request/configuration/unknown-payment branches, in addition to imported shared-module tests. It is **not yet full callback integration coverage**: success/failure database update branches, Safaricom STK Query, Supabase PostgREST errors, duplicate/replay handling at the handler boundary, receipt conflicts and enrolment-upsert failure/repair still need injected-client/fetch tests. It does not establish webhook authenticity or production RLS/ACL correctness. No production Edge Function or database changes were made.


## Expanded callback handler regression — 2 January 2027

The Deno suite now executes the real callback handler with injected fake Supabase and Safaricom dependencies. It covers successful transaction correlation and verification, course enrolment, failed Safaricom callback rejection, amount mismatch/manual-review hold, verified-callback retry/enrolment repair, mismatched Safaricom IDs, payment-update failure and enrolment-write failure.

- **23 Deno-native tests passed, 0 failed** in workflow [53290471268](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53290471268).
- Node helper tests passed and both actual Edge Function entrypoints passed Deno type-checking in the same workflow.
- Callback timestamps now consistently use the injected clock in the handler, allowing deterministic tests.

The integration boundary remains explicit: the Supabase client is a deterministic fake, and Safaricom is a mocked HTTP endpoint. These tests exercise handler logic but do not prove live PostgREST behaviour, Safaricom production responses, webhook authenticity, receipt uniqueness under real database races, or production RLS/ACL parity. Existing PostgreSQL callback persistence/concurrency suite passed separately at [53290354627](https://github.com/MARTINMWIRIGI/imperial-enterprise-academy/actions/runs/53290354627).
