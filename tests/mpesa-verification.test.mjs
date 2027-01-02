import test from "node:test";
import assert from "node:assert/strict";
import { correlateStkQuery, isTerminalVerifiedPayment, canTransitionToVerified } from "../supabase/functions/_shared/mpesa-verification.mjs";

const expected = {
  checkoutRequestId: "ws_CO_123",
  merchantRequestId: "mr_123",
};

test("accepts an exact successful STK Query correlation", () => {
  assert.deepEqual(correlateStkQuery(expected, {
    ResultCode: "0",
    CheckoutRequestID: "ws_CO_123",
    MerchantRequestID: "mr_123",
  }), { ok: true, reason: "matched" });
});

test("rejects a different CheckoutRequestID", () => {
  assert.equal(correlateStkQuery(expected, {
    ResultCode: "0",
    CheckoutRequestID: "ws_CO_OTHER",
    MerchantRequestID: "mr_123",
  }).reason, "checkout_request_id_mismatch");
});

test("rejects a missing CheckoutRequestID", () => {
  assert.equal(correlateStkQuery(expected, {
    ResultCode: "0",
    MerchantRequestID: "mr_123",
  }).reason, "checkout_request_id_mismatch");
});

test("rejects a different MerchantRequestID when one was stored", () => {
  assert.equal(correlateStkQuery(expected, {
    ResultCode: "0",
    CheckoutRequestID: "ws_CO_123",
    MerchantRequestID: "mr_OTHER",
  }).reason, "merchant_request_id_mismatch");
});

test("rejects a non-zero or absent query result code", () => {
  assert.equal(correlateStkQuery(expected, {
    ResultCode: "1032",
    CheckoutRequestID: "ws_CO_123",
    MerchantRequestID: "mr_123",
  }).reason, "query_not_successful");
  assert.equal(correlateStkQuery(expected, {}).reason, "query_not_successful");
});

test("requires a query response object", () => {
  assert.equal(correlateStkQuery(expected, null).reason, "missing_query_response");
});

test("does not treat pending or rejected payments as verified", () => {
  assert.equal(isTerminalVerifiedPayment("pending"), false);
  assert.equal(isTerminalVerifiedPayment("rejected"), false);
  assert.equal(isTerminalVerifiedPayment("verified"), true);
});

test("allows a verified Safaricom success to recover pending or rejected state only", () => {
  assert.equal(canTransitionToVerified("pending"), true);
  assert.equal(canTransitionToVerified("rejected"), true);
  assert.equal(canTransitionToVerified("verified"), false);
  assert.equal(canTransitionToVerified("cancelled"), false);
});
