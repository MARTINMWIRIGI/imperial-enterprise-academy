/**
 * Pure M-Pesa STK Query correlation and payment-state rules.
 * No network, database, or environment access.
 */
export function correlateStkQuery(expected, queryData) {
  if (!queryData || typeof queryData !== "object") return { ok: false, reason: "missing_query_response" };
  if (String(queryData.ResultCode) !== "0") return { ok: false, reason: "query_not_successful" };
  if (!expected?.checkoutRequestId || queryData.CheckoutRequestID !== expected.checkoutRequestId) {
    return { ok: false, reason: "checkout_request_id_mismatch" };
  }
  if (expected.merchantRequestId && queryData.MerchantRequestID !== expected.merchantRequestId) {
    return { ok: false, reason: "merchant_request_id_mismatch" };
  }
  return { ok: true, reason: "matched" };
}

export function isTerminalVerifiedPayment(status) {
  return status === "verified";
}

export function canTransitionToVerified(status) {
  return status === "pending" || status === "rejected";
}

/** Enrolment repair is safe only after the payment is durably verified. */
export function canRepairEnrollment(status) {
  return status === "verified";
}
