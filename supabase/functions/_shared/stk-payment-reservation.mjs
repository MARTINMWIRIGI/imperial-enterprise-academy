/**
 * Calls the database's atomic STK payment reservation RPC.
 * The database function owns locking and the pending-payment check.
 */
export async function reserveStkPayment(admin, parameters) {
  const { data, error } = await admin.rpc("create_mpesa_stk_payment", parameters).maybeSingle();
  if (error || !data?.payment_id) {
    return { ok: false, conflict: false, reason: "reservation_failed" };
  }
  if (data.already_pending === true) {
    return { ok: false, conflict: true, paymentId: data.payment_id, reason: "pending_payment_requires_reconciliation" };
  }
  if (data.already_pending !== false) {
    return { ok: false, conflict: false, reason: "invalid_reservation_response" };
  }
  return { ok: true, paymentId: data.payment_id };
}
