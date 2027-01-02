import test from "node:test";
import assert from "node:assert/strict";
import {
  correlateStkQuery, isTerminalVerifiedPayment, canTransitionToVerified,
  canRepairEnrollment,
} from "../supabase/functions/_shared/mpesa-verification.mjs";

const expected = { checkoutRequestId: "ws_CO_123", merchantRequestId: "mr_123" };

test("accepts an exact successful STK Query correlation", () => {
  assert.deepEqual(correlateStkQuery(expected, { ResultCode: "0", CheckoutRequestID: "ws_CO_123", MerchantRequestID: "mr_123" }), { ok: true, reason: "matched" });
});
test("rejects a different CheckoutRequestID", () => {
  assert.equal(correlateStkQuery(expected, { ResultCode: "0", CheckoutRequestID: "ws_CO_OTHER", MerchantRequestID: "mr_123" }).reason, "checkout_request_id_mismatch");
});
test("rejects a missing CheckoutRequestID", () => {
  assert.equal(correlateStkQuery(expected, { ResultCode: "0", MerchantRequestID: "mr_123" }).reason, "checkout_request_id_mismatch");
});
test("rejects a different MerchantRequestID when one was stored", () => {
  assert.equal(correlateStkQuery(expected, { ResultCode: "0", CheckoutRequestID: "ws_CO_123", MerchantRequestID: "mr_OTHER" }).reason, "merchant_request_id_mismatch");
});
test("rejects a non-zero or absent query result code", () => {
  assert.equal(correlateStkQuery(expected, { ResultCode: "1032", CheckoutRequestID: "ws_CO_123", MerchantRequestID: "mr_123" }).reason, "query_not_successful");
  assert.equal(correlateStkQuery(expected, {}).reason, "query_not_successful");
});
test("requires a query response object", () => {
  assert.equal(correlateStkQuery(expected, null).reason, "missing_query_response");
});
test("recognises verified as the terminal payment state", () => {
  assert.equal(isTerminalVerifiedPayment("pending"), false);
  assert.equal(isTerminalVerifiedPayment("rejected"), false);
  assert.equal(isTerminalVerifiedPayment("verified"), true);
});
test("allows only pending/rejected payments to transition to verified", () => {
  assert.equal(canTransitionToVerified("pending"), true);
  assert.equal(canTransitionToVerified("rejected"), true);
  assert.equal(canTransitionToVerified("verified"), false);
  assert.equal(canTransitionToVerified("cancelled"), false);
});
test("allows enrolment repair only after durable verified state", () => {
  assert.equal(canRepairEnrollment("verified"), true);
  for (const status of ["pending", "rejected", "cancelled", "refunded", null, undefined]) {
    assert.equal(canRepairEnrollment(status), false, `status ${status} must not grant enrolment`);
  }
});

import { reserveStkPayment } from "../supabase/functions/_shared/stk-payment-reservation.mjs";


const params = {
  p_user_id: "user-1",
  p_course_id: "course-1",
  p_amount_kes: 299,
  p_learner_note: "Daraja production STK Push",
  p_mpesa_phone_number: "254712345678",
  p_payment_environment: "production",
};

function mockAdmin(result) {
  return {
    rpc(name, received) {
      assert.equal(name, "create_mpesa_stk_payment");
      assert.deepEqual(received, params);
      return { maybeSingle: async () => result };
    },
  };
}

test("returns a newly reserved payment ID", async () => {
  assert.deepEqual(await reserveStkPayment(mockAdmin({
    data: { payment_id: "payment-1", already_pending: false }, error: null,
  }), params), { ok: true, paymentId: "payment-1" });
});

test("reports a unresolved pending request as a conflict", async () => {
  assert.deepEqual(await reserveStkPayment(mockAdmin({
    data: { payment_id: "existing-payment", already_pending: true }, error: null,
  }), params), {
    ok: false, conflict: true, paymentId: "existing-payment", reason: "pending_payment_requires_reconciliation",
  });
});

test("fails closed when the RPC returns an error", async () => {
  assert.deepEqual(await reserveStkPayment(mockAdmin({
    data: null, error: { message: "database unavailable" },
  }), params), { ok: false, conflict: false, reason: "reservation_failed" });
});

test("fails closed when the RPC returns no payment ID", async () => {
  assert.deepEqual(await reserveStkPayment(mockAdmin({
    data: { already_pending: false }, error: null,
  }), params), { ok: false, conflict: false, reason: "reservation_failed" });
});

test("fails closed for an ambiguous reservation response", async () => {
  assert.deepEqual(await reserveStkPayment(mockAdmin({
    data: { payment_id: "payment-2", already_pending: null }, error: null,
  }), params), { ok: false, conflict: false, reason: "invalid_reservation_response" });
});

 
import { classifyStkResponse } from "../supabase/functions/_shared/stk-response-classification.mjs";

test("accepts only a complete successful STK response", () => {
  assert.deepEqual(classifyStkResponse(true, { ResponseCode: "0", CheckoutRequestID: "ws_CO_accepted" }), {
    kind: "accepted", checkoutRequestId: "ws_CO_accepted",
  });
});

test("classifies an explicit non-zero response code as definitive rejection", () => {
  assert.deepEqual(classifyStkResponse(true, { ResponseCode: "1", ResponseDescription: "Rejected" }), {
    kind: "definitive_rejection", description: "Rejected",
  });
});

test("keeps missing response code pending as ambiguous", () => {
  assert.equal(classifyStkResponse(true, { ResponseDescription: "No code" }).kind, "ambiguous");
});

test("keeps successful response without checkout ID pending as ambiguous", () => {
  assert.equal(classifyStkResponse(true, { ResponseCode: "0" }).kind, "ambiguous");
});

test("keeps malformed response pending as ambiguous", () => {
  assert.equal(classifyStkResponse(true, null).kind, "ambiguous");
  assert.equal(classifyStkResponse(true, "not-json").kind, "ambiguous");
});

test("keeps non-2xx response pending even when its body resembles rejection", () => {
  assert.equal(classifyStkResponse(false, { ResponseCode: "1" }).kind, "ambiguous");
});

test("keeps contradictory response with checkout ID and non-zero code pending", () => {
  assert.equal(classifyStkResponse(true, { ResponseCode: "1", CheckoutRequestID: "ws_CO_maybe" }).kind, "ambiguous");
});

test("rejects numeric response code rather than assuming provider contract", () => {
  assert.equal(classifyStkResponse(true, { ResponseCode: 1 }).kind, "ambiguous");
});


import { parseCallbackResultCode, validateCallbackPaymentDetails } from "../supabase/functions/_shared/mpesa-callback-validation.mjs";

test("accepts explicit integer and digit-string callback result codes", () => {
  assert.equal(parseCallbackResultCode(0), 0);
  assert.equal(parseCallbackResultCode("0"), 0);
  assert.equal(parseCallbackResultCode("1032"), 1032);
});

test("rejects missing, null, fractional, negative and malformed callback result codes", () => {
  for (const value of [undefined, null, "", "  ", "0x0", "0.0", 0.5, -1, {}, []]) {
    assert.equal(parseCallbackResultCode(value), null);
  }
});

const validCallbackItems = [
  { Name: "Amount", Value: 299 },
  { Name: "MpesaReceiptNumber", Value: "QWE123XYZ" },
  { Name: "PhoneNumber", Value: 254712345678 },
  { Name: "TransactionDate", Value: 20270102123456 },
];

test("accepts callback metadata matching amount, receipt and stored Kenyan phone", () => {
  assert.deepEqual(validateCallbackPaymentDetails(validCallbackItems, 299, "0712345678"), {
    ok: true, amount: 299, receipt: "QWE123XYZ", phone: "254712345678", transactionDate: "20270102123456",
  });
});

test("rejects absent metadata and missing receipt", () => {
  assert.equal(validateCallbackPaymentDetails(null, 299, "0712345678").ok, false);
  assert.deepEqual(validateCallbackPaymentDetails(validCallbackItems.filter((x) => x.Name !== "MpesaReceiptNumber"), 299, "0712345678"), {
    ok: false, reason: "missing_receipt",
  });
});

test("rejects absent, zero, fractional, malformed and mismatched amounts", () => {
  for (const value of [undefined, null, "", "NaN", 0, 299.5, 300]) {
    const items = validCallbackItems.map((item) => item.Name === "Amount" ? { ...item, Value: value } : item);
    assert.equal(validateCallbackPaymentDetails(items, 299, "0712345678").ok, false, String(value));
  }
});

test("rejects missing, malformed or different phone numbers", () => {
  for (const value of [undefined, null, "", "abc", "254700000000"]) {
    const items = validCallbackItems.map((item) => item.Name === "PhoneNumber" ? { ...item, Value: value } : item);
    assert.equal(validateCallbackPaymentDetails(items, 299, "0712345678").ok, false, String(value));
  }
});

test("rejects an invalid stored phone instead of matching two null values", () => {
  const items = validCallbackItems.map((item) => item.Name === "PhoneNumber" ? { ...item, Value: "invalid" } : item);
  assert.equal(validateCallbackPaymentDetails(items, 299, "also-invalid").ok, false);
});
