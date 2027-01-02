import { assertEquals } from "jsr:@std/assert@1";
import { parseCallbackResultCode, validateCallbackPaymentDetails } from "../supabase/functions/_shared/mpesa-callback-validation.mjs";
import { correlateStkQuery, canTransitionToVerified, canRepairEnrollment } from "../supabase/functions/_shared/mpesa-verification.mjs";
import { classifyStkResponse } from "../supabase/functions/_shared/stk-response-classification.mjs";
import { createMpesaCallbackHandler } from "../supabase/functions/mpesa-callback/index.ts";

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


const callbackEnv = (overrides: Record<string, string> = {}) => {
  const values: Record<string, string> = {
    SUPABASE_URL: "https://academy-test.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
    DARAJA_CONSUMER_KEY: "test-consumer-key",
    DARAJA_CONSUMER_SECRET: "test-consumer-secret",
    DARAJA_BUSINESS_SHORT_CODE: "123456",
    DARAJA_PASSKEY: "test-passkey",
    DARAJA_PARTY_B: "123456",
    ...overrides,
  };
  return (name: string) => values[name];
};

Deno.test("actual callback handler: rejects non-POST requests without touching dependencies", async () => {
  const handler = createMpesaCallbackHandler({
    getEnv: callbackEnv(),
    createAdminClient: (() => { throw new Error("database must not be touched"); }) as never,
    fetchImpl: fetch,
    now: () => new Date("2027-01-02T00:00:00Z"),
  });
  const response = await handler(new Request("https://edge.test/mpesa-callback", { method: "GET" }));
  assertEquals(response.status, 405);
  assertEquals(await response.json(), { error: "Method not allowed" });
});

Deno.test("actual callback handler: rejects missing server configuration", async () => {
  const handler = createMpesaCallbackHandler({
    getEnv: () => undefined,
    createAdminClient: (() => { throw new Error("database must not be touched"); }) as never,
    fetchImpl: fetch,
    now: () => new Date("2027-01-02T00:00:00Z"),
  });
  const response = await handler(new Request("https://edge.test/mpesa-callback", { method: "POST", body: "{}" }));
  assertEquals(response.status, 500);
  assertEquals(await response.json(), { error: "Server configuration error" });
});

Deno.test("actual callback handler: rejects malformed JSON and malformed callback structures", async () => {
  const handler = createMpesaCallbackHandler({
    getEnv: callbackEnv(),
    createAdminClient: (() => { throw new Error("database must not be touched"); }) as never,
    fetchImpl: fetch,
    now: () => new Date("2027-01-02T00:00:00Z"),
  });
  const malformedJson = await handler(new Request("https://edge.test/mpesa-callback", { method: "POST", body: "{" }));
  assertEquals(malformedJson.status, 400);
  assertEquals(await malformedJson.json(), { error: "Invalid callback payload" });
  const malformedShape = await handler(new Request("https://edge.test/mpesa-callback", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ Body: { stkCallback: { CheckoutRequestID: "ws_CO_1", ResultCode: null } } }),
  }));
  assertEquals(malformedShape.status, 400);
  assertEquals(await malformedShape.json(), { error: "Invalid callback structure" });
});


Deno.test("actual callback handler: acknowledges unknown checkout without changing course access", async () => {
  const calls: string[] = [];
  const query = {
    select(_columns: string) { calls.push("select"); return this; },
    eq(column: string, value: string) { calls.push(`eq:${column}:${value}`); return this; },
    async maybeSingle() { calls.push("maybeSingle"); return { data: null, error: null }; },
  };
  const handler = createMpesaCallbackHandler({
    getEnv: callbackEnv(),
    createAdminClient: (() => ({ from(table: string) { calls.push(`from:${table}`); return query; } })) as never,
    fetchImpl: (() => { throw new Error("Safaricom must not be called for an unknown payment"); }) as never,
    now: () => new Date("2027-01-02T00:00:00Z"),
  });
  const response = await handler(new Request("https://edge.test/mpesa-callback", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ Body: { stkCallback: { CheckoutRequestID: "ws_CO_unknown", ResultCode: 0 } } }),
  }));
  assertEquals(response.status, 200);
  assertEquals(await response.json(), { ResultCode: 0, ResultDesc: "No matching payment record" });
  assertEquals(calls[0], "from:payments");
  assertEquals(calls.includes("from:course_enrollments"), false);
});
