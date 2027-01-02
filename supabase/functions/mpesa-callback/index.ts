import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { correlateStkQuery, isTerminalVerifiedPayment, canTransitionToVerified, canRepairEnrollment } from "../_shared/mpesa-verification.mjs";
import { parseCallbackResultCode, validateCallbackPaymentDetails } from "../_shared/mpesa-callback-validation.mjs";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}
function timestampUTC() {
  const d = new Date();
  return d.getUTCFullYear().toString() + String(d.getUTCMonth()+1).padStart(2,"0") + String(d.getUTCDate()).padStart(2,"0")
    + String(d.getUTCHours()).padStart(2,"0") + String(d.getUTCMinutes()).padStart(2,"0") + String(d.getUTCSeconds()).padStart(2,"0");
}
async function getDarajaToken(key: string, secret: string, fetchImpl: typeof fetch) {
  const response = await fetchImpl("https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials", {
    headers: { Authorization: "Basic " + btoa(key + ":" + secret) },
  });
  const data = await response.json();
  if (!response.ok || !data.access_token) throw new Error("Daraja authentication failed");
  return data.access_token as string;
}
export function createMpesaCallbackHandler(deps: {
  getEnv: (name: string) => string | undefined;
  createAdminClient: typeof createClient;
  fetchImpl: typeof fetch;
  now: () => Date;
}) {
  const { getEnv, createAdminClient, fetchImpl, now } = deps;
  return async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const supabaseUrl = getEnv("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const consumerKey = Deno.env.get("DARAJA_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("DARAJA_CONSUMER_SECRET");
  const shortcode = Deno.env.get("DARAJA_BUSINESS_SHORT_CODE");
  const passkey = Deno.env.get("DARAJA_PASSKEY");
  const partyB = Deno.env.get("DARAJA_PARTY_B");
  if (!supabaseUrl || !serviceKey || !consumerKey || !consumerSecret || !shortcode || !passkey || !partyB) {
    return json({ error: "Server configuration error" }, 500);
  }
  let payload: any;
  try { payload = await req.json(); } catch { return json({ error: "Invalid callback payload" }, 400); }
  const callback = payload?.Body?.stkCallback;
  const checkoutId = callback?.CheckoutRequestID;
  const resultCode = parseCallbackResultCode(callback?.ResultCode);
  if (!checkoutId || resultCode === null) return json({ error: "Invalid callback structure" }, 400);

  const admin = createAdminClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { data: payment, error: lookupError } = await admin.from("payments")
    .select("id,user_id,course_id,amount_kes,mpesa_phone_number,status,mpesa_receipt_number,mpesa_merchant_request_id,learner_note")
    .eq("mpesa_checkout_request_id", checkoutId).eq("payment_method", "mpesa_stk").maybeSingle();
  if (lookupError) return json({ ResultCode: 1, ResultDesc: "Payment lookup failed" }, 500);
  if (!payment) return json({ ResultCode: 0, ResultDesc: "No matching payment record" });

  if (resultCode !== 0) {
    if (payment.status === "pending") {
      const { data: rejectedPayment, error: rejectionError } = await admin.from("payments").update({
        status: "rejected", mpesa_result_code: resultCode,
        mpesa_result_desc: String(callback?.ResultDesc ?? "Payment was not completed").slice(0,1000),
        mpesa_callback_payload: payload, updated_at: now().toISOString(),
      }).eq("id", payment.id).eq("status", "pending").select("id").maybeSingle();
      if (rejectionError) return json({ ResultCode: 1, ResultDesc: "Could not record failed payment callback" }, 500);
      if (!rejectedPayment) {
        const { data: latestPayment, error: latestError } = await admin.from("payments")
          .select("status").eq("id", payment.id).maybeSingle();
        if (latestError || !["rejected", "verified"].includes(latestPayment?.status ?? "")) {
          return json({ ResultCode: 1, ResultDesc: "Payment state changed; callback may be retried" }, 500);
        }
      }
    }
    return json({ ResultCode: 0, ResultDesc: "Callback processed" });
  }

  const items = callback?.CallbackMetadata?.Item ?? [];
  const callbackDetails = validateCallbackPaymentDetails(items, payment.amount_kes, payment.mpesa_phone_number);
  if (!callbackDetails.ok) {
    const { error: reviewError } = await admin.from("payments").update({
      mpesa_result_desc: `Callback details failed validation (${callbackDetails.reason}). Manual review required.`,
      mpesa_callback_payload: payload, updated_at: new Date().toISOString(),
    }).eq("id", payment.id).neq("status", "verified");
    if (reviewError) return json({ ResultCode: 1, ResultDesc: "Could not record callback for manual review" }, 500);
    return json({ ResultCode: 0, ResultDesc: "Callback received for manual review" });
  }
  const { receipt, transactionDate } = callbackDetails;

  // A verified payment is terminal. Callback retries may repair missing enrolments,
  // but only after the database confirms the payment is durably verified.
  let paymentVerified = isTerminalVerifiedPayment(payment.status);
  if (canTransitionToVerified(payment.status) && !isTerminalVerifiedPayment(payment.status)) {
    // Confirm both transaction identifiers against Safaricom before granting access.
    try {
      const accessToken = await getDarajaToken(consumerKey, consumerSecret, fetchImpl);
      const timestamp = timestampUTC();
      const password = btoa(`${shortcode}${passkey}${timestamp}`);
      const queryResponse = await fetchImpl("https://api.safaricom.co.ke/mpesa/stkpushquery/v1/query", {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          BusinessShortCode: Number(shortcode), Password: password, Timestamp: timestamp,
          CheckoutRequestID: checkoutId,
        }),
      });
      const queryData = await queryResponse.json();
      const correlation = queryResponse.ok
        ? correlateStkQuery({ checkoutRequestId: checkoutId, merchantRequestId: payment.mpesa_merchant_request_id }, queryData)
        : { ok: false, reason: "query_http_error" };
      if (!correlation.ok) {
        await admin.from("payments").update({
          mpesa_result_desc: `Safaricom confirmation is pending or did not match (${correlation.reason}). No access granted yet.`,
          mpesa_callback_payload: payload, updated_at: new Date().toISOString(),
        }).eq("id", payment.id).neq("status", "verified");
        return json({ ResultCode: 0, ResultDesc: "Awaiting Safaricom transaction confirmation" });
      }
    } catch (_error) {
      return json({ ResultCode: 1, ResultDesc: "Could not verify transaction with Safaricom; callback may be retried" }, 500);
    }

    // Only a pending payment may transition to verified.
    const { data: updatedPayment, error: paymentUpdateError } = await admin.from("payments").update({
      status: "verified", mpesa_receipt_number: String(receipt), mpesa_result_code: 0,
      mpesa_result_desc: String(callback?.ResultDesc ?? "Payment completed"),
      mpesa_transaction_date: transactionDate, mpesa_callback_payload: payload,
      verified_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      admin_note: "Automatically verified from Safaricom production callback and STK query.",
    }).eq("id", payment.id).in("status", ["pending", "rejected"]).select("id").maybeSingle();
    if (paymentUpdateError) return json({ ResultCode: 1, ResultDesc: "Payment verification update failed" }, 500);
    if (!updatedPayment) {
      const { data: latestPayment, error: latestError } = await admin.from("payments")
        .select("status").eq("id", payment.id).maybeSingle();
      if (latestError || latestPayment?.status !== "verified") {
        return json({ ResultCode: 1, ResultDesc: "Payment state changed; callback may be retried" }, 500);
      }
    }
    paymentVerified = true;
  }
  if (!canRepairEnrollment(paymentVerified ? "verified" : payment.status)) {
    return json({ ResultCode: 0, ResultDesc: "Payment is not verified; course access was not changed" });
  }
  const bundleCourseIds = ["55d9d3fe-4ddd-4efa-a729-5f035f79c1ae","498546fc-e547-4f7c-8539-1731cc520b93","cb46031f-65f1-49bb-9927-1d0b40503b80","2d3e4037-3021-4709-9e1e-f398ac632311","f5693bc8-5d80-4e6b-82c1-99d85d27be4b","2c9685c8-c49a-4241-9d94-67d7aabb7eff","40809cc7-84bd-42c5-85ef-574f672f9384"];
  const enrollmentRows = payment.learner_note === "ACADEMY_ALL_COURSES_BUNDLE_V1"
    ? bundleCourseIds.map((courseId) => ({ course_id: courseId, user_id: payment.user_id, status: "active" }))
    : [{ course_id: payment.course_id, user_id: payment.user_id, status: "active" }];
  const { error: enrollmentError } = await admin.from("course_enrollments").upsert(enrollmentRows, { onConflict: "course_id,user_id" });
  if (enrollmentError) return json({ ResultCode: 1, ResultDesc: "Payment verified; course enrolment needs retry" }, 500);
  return json({ ResultCode: 0, ResultDesc: "Payment verified and course enrolment activated" });
  };
}

if (import.meta.main) {
  Deno.serve(createMpesaCallbackHandler({
    getEnv: (name) => Deno.env.get(name),
    createAdminClient: createClient,
    fetchImpl: fetch,
    now: () => new Date(),
  }));
}