/**
 * Pure validation for Safaricom STK callback fields.
 * Missing or malformed values must never be coerced into a successful payment.
 */
export function parseCallbackResultCode(value) {
  if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) return value;
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    if (Number.isSafeInteger(parsed)) return parsed;
  }
  return null;
}

function normalizePhone(value) {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const digits = String(value).replace(/\D/g, "");
  if (/^254[17]\d{8}$/.test(digits)) return digits;
  if (/^0[17]\d{8}$/.test(digits)) return "254" + digits.slice(1);
  if (/^[17]\d{8}$/.test(digits)) return "254" + digits;
  return null;
}

function itemValue(items, name) {
  return Array.isArray(items) ? items.find((item) => item?.Name === name)?.Value ?? null : null;
}

/**
 * @returns {{ ok: false, reason: string } | { ok: true, amount: number, receipt: string, phone: string, transactionDate: string | null }}
 */
export function validateCallbackPaymentDetails(items, expectedAmount, expectedPhone) {
  const rawAmount = itemValue(items, "Amount");
  const amount = typeof rawAmount === "number" ? rawAmount
    : typeof rawAmount === "string" && /^\d+(?:\.\d+)?$/.test(rawAmount.trim()) ? Number(rawAmount.trim()) : NaN;
  const rawReceipt = itemValue(items, "MpesaReceiptNumber");
  const receipt = typeof rawReceipt === "string" ? rawReceipt.trim() : "";
  const phone = normalizePhone(itemValue(items, "PhoneNumber"));
  const storedPhone = normalizePhone(expectedPhone);
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount !== expectedAmount) {
    return { ok: false, reason: "amount_mismatch" };
  }
  if (!receipt) return { ok: false, reason: "missing_receipt" };
  if (!phone || !storedPhone || phone !== storedPhone) return { ok: false, reason: "phone_mismatch" };
  const rawDate = itemValue(items, "TransactionDate");
  return {
    ok: true,
    amount,
    receipt,
    phone,
    transactionDate: rawDate === null || rawDate === undefined ? null : String(rawDate),
  };
}
