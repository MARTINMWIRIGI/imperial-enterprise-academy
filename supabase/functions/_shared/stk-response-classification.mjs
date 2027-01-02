/**
 * Classifies the synchronous Daraja STK Push response conservatively.
 * Only a well-formed HTTP-success response with an explicit non-zero
 * ResponseCode and no checkout ID is treated as a definitive rejection.
 */
export function classifyStkResponse(httpOk, payload) {
  if (!httpOk || !payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { kind: "ambiguous", description: "Safaricom response was unavailable or malformed." };
  }
  const code = payload.ResponseCode;
  const checkoutId = typeof payload.CheckoutRequestID === "string" ? payload.CheckoutRequestID.trim() : "";
  if (code === "0" && checkoutId) {
    return { kind: "accepted", checkoutRequestId: checkoutId };
  }
  if (typeof code === "string" && /^\\d+$/.test(code) && code !== "0" && !checkoutId) {
    const detail = typeof payload.errorMessage === "string" ? payload.errorMessage
      : typeof payload.ResponseDescription === "string" ? payload.ResponseDescription
      : "Safaricom explicitly rejected the STK request.";
    return { kind: "definitive_rejection", description: detail.slice(0, 1000) };
  }
  return { kind: "ambiguous", description: "Safaricom response did not conclusively confirm acceptance or rejection." };
}
