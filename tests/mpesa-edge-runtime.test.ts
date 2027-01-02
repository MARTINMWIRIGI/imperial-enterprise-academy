import { assertEquals } from "jsr:@std/assert@1";
import { parseCallbackResultCode, validateCallbackPaymentDetails } from "../supabase/functions/_shared/mpesa-callback-validation.mjs";
import { correlateStkQuery, canTransitionToVerified, canRepairEnrollment } from "../supabase/functions/_shared/mpesa-verification.mjs";
import { classifyStkResponse } from "../supabase/functions/_shared/stk-response-classification.mjs";

Deno.test("Deno Edge runtime: accepts valid callback result codes", () => {
  assertEquals(parseCallbackResultCode(0), 0);
  assertEquals(parseCallbackResultCode("0"), 0);
  assertEquals(parseCallbackResultCode("1032"), 1032);
});

Deno.test("Deno Edge runtime: rejects malformed callback result codes", () => {
  for (const value of [null, undefined, -1, 1.5, "1x", "", "9007199254740992"]) {
    assertEquals(parseCallbackResultCode(value), null);
  }
});

Deno.test("Deno Edge runtime: validates callback amount, receipt and Kenyan phone", () => {
  const items = [
    { Name: "Amount", Value: 8499 },
    { Name: "MpesaReceiptNumber", Value: "QAB123XYZ" },
    { Name: "PhoneNumber", Value: 254712345678 },
    { Name: "TransactionDate", Value: 20270102123456 },
  ];
  assertEquals(validateCallbackPaymentDetails(items, 8499, "0712345678"), {
    ok: true, amount: 8499, receipt: "QAB123XYZ", phone: "254712345678",
    transactionDate: "20270102123456",
  });
});

Deno.test("Deno Edge runtime: refuses callback amount or phone mismatch", () => {
  const items = [
    { Name: "Amount", Value: 8498 },
    { Name: "MpesaReceiptNumber", Value: "QAB123XYZ" },
    { Name: "PhoneNumber", Value: 254712345678 },
  ];
  assertEquals(validateCallbackPaymentDetails(items, 8499, "0712345678").ok, false);
  items[0].Value = 8499;
  assertEquals(validateCallbackPaymentDetails(items, 8499, "0711111111").ok, false);
});

Deno.test("Deno Edge runtime: refuses callback without receipt", () => {
  const items = [
    { Name: "Amount", Value: 100 },
    { Name: "PhoneNumber", Value: 254712345678 },
  ];
  assertEquals(validateCallbackPaymentDetails(items, 100, "0712345678"), {
    ok: false, reason: "missing_receipt",
  });
});

Deno.test("Deno Edge runtime: accepts only complete STK success response", () => {
  assertEquals(classifyStkResponse(true, { ResponseCode: "0", CheckoutRequestID: "ws_CO_123" }), {
    kind: "accepted", checkoutRequestId: "ws_CO_123",
  });
});

Deno.test("Deno Edge runtime: treats ambiguous STK response as unresolved", () => {
  assertEquals(classifyStkResponse(false, { ResponseCode: "0", CheckoutRequestID: "ws_CO_123" }).kind, "ambiguous");
  assertEquals(classifyStkResponse(true, { ResponseCode: "0" }).kind, "ambiguous");
  assertEquals(classifyStkResponse(true, { ResponseCode: "1", CheckoutRequestID: "ws_CO_123" }).kind, "ambiguous");
});

Deno.test("Deno Edge runtime: recognizes explicit STK rejection", () => {
  assertEquals(classifyStkResponse(true, { ResponseCode: "1032", errorMessage: "Cancelled" }), {
    kind: "definitive_rejection", description: "Cancelled",
  });
});

Deno.test("Deno Edge runtime: correlates checkout and merchant request IDs", () => {
  assertEquals(correlateStkQuery(
    { checkoutRequestId: "ws_CO_123", merchantRequestId: "mr_123" },
    { ResultCode: "0", CheckoutRequestID: "ws_CO_123", MerchantRequestID: "mr_123" },
  ), { ok: true, reason: "matched" });
});

Deno.test("Deno Edge runtime: rejects mismatched Safaricom transaction identifiers", () => {
  assertEquals(correlateStkQuery(
    { checkoutRequestId: "ws_CO_123", merchantRequestId: "mr_123" },
    { ResultCode: "0", CheckoutRequestID: "ws_CO_other", MerchantRequestID: "mr_123" },
  ), { ok: false, reason: "checkout_request_id_mismatch" });
  assertEquals(correlateStkQuery(
    { checkoutRequestId: "ws_CO_123", merchantRequestId: "mr_123" },
    { ResultCode: "0", CheckoutRequestID: "ws_CO_123", MerchantRequestID: "mr_other" },
  ), { ok: false, reason: "merchant_request_id_mismatch" });
});

Deno.test("Deno Edge runtime: only pending or rejected payments may transition", () => {
  assertEquals(canTransitionToVerified("pending"), true);
  assertEquals(canTransitionToVerified("rejected"), true);
  assertEquals(canTransitionToVerified("verified"), false);
  assertEquals(canTransitionToVerified("cancelled"), false);
});

Deno.test("Deno Edge runtime: enrolment repair requires verified payment", () => {
  assertEquals(canRepairEnrollment("verified"), true);
  assertEquals(canRepairEnrollment("pending"), false);
  assertEquals(canRepairEnrollment("rejected"), false);
});
