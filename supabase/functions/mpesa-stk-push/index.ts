import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://academy.imperialenterprise.co.ke",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
function normalizePhone(value: string): string | null {
  const digits = value.replace(/[^0-9]/g, "");
  if (/^254[17][0-9]{8}$/.test(digits)) return digits;
  if (/^0[17][0-9]{8}$/.test(digits)) return "254" + digits.slice(1);
  if (/^[17][0-9]{8}$/.test(digits)) return "254" + digits;
  return null;
}
function timestampUTC() {
  const d = new Date();
  return d.getUTCFullYear().toString() + String(d.getUTCMonth()+1).padStart(2,"0") + String(d.getUTCDate()).padStart(2,"0")
    + String(d.getUTCHours()).padStart(2,"0") + String(d.getUTCMinutes()).padStart(2,"0") + String(d.getUTCSeconds()).padStart(2,"0");
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const consumerKey = Deno.env.get("DARAJA_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("DARAJA_CONSUMER_SECRET");
  const shortcode = Deno.env.get("DARAJA_BUSINESS_SHORT_CODE");
  const passkey = Deno.env.get("DARAJA_PASSKEY");
  const partyB = Deno.env.get("DARAJA_PARTY_B");
  const environment = Deno.env.get("DARAJA_ENV") ?? "sandbox";
  const transactionType = Deno.env.get("DARAJA_TRANSACTION_TYPE") ?? "";
  if (!supabaseUrl || !serviceKey || !consumerKey || !consumerSecret || !shortcode || !passkey || !partyB) {
    return json({ error: "M-Pesa payment service is not fully configured. Please contact the Academy." }, 503);
  }
  if (environment !== "production") return json({ error: "Live payments are temporarily unavailable while configuration is checked." }, 503);
  if (transactionType !== "CustomerBuyGoodsOnline") return json({ error: "The Till payment transaction type is not configured correctly." }, 503);
  if (!/^\d+$/.test(shortcode) || !/^\d+$/.test(partyB)) return json({ error: "The Safaricom Till configuration is invalid." }, 503);

  const bearer = req.headers.get("Authorization") ?? "";
  const accessToken = bearer.replace(/^Bearer\s+/i, "");
  if (!accessToken) return json({ error: "Please sign in before starting payment." }, 401);
  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { data: authData, error: authError } = await admin.auth.getUser(accessToken);
  if (authError || !authData.user) return json({ error: "Your session is invalid. Please sign in again." }, 401);

  let body: { course_id?: string; phone_number?: string; bundle_code?: string };
  try { body = await req.json(); } catch { return json({ error: "Invalid request body." }, 400); }
  const courseId = body.course_id;
  const phone = normalizePhone(body.phone_number ?? "");
  const bundleCode = body.bundle_code ?? null;
  if (!phone) return json({ error: "Enter a valid Kenyan M-Pesa phone number." }, 400);

  let course: { id: string; title: string; price_kes: number; status: string } | null = null;
  let amountKes = 0;
  const bundleMarker = "ACADEMY_ALL_COURSES_BUNDLE_V1";
  if (bundleCode === "all_courses_2026") {
    const bundleCourseIds = ["55d9d3fe-4ddd-4efa-a729-5f035f79c1ae","498546fc-e547-4f7c-8539-1731cc520b93","cb46031f-65f1-49bb-9927-1d0b40503b80","2d3e4037-3021-4709-9e1e-f398ac632311","f5693bc8-5d80-4e6b-82c1-99d85d27be4b","2c9685c8-c49a-4241-9d94-67d7aabb7eff","40809cc7-84bd-42c5-85ef-574f672f9384"];
    const { data: bundleCourses, error: bundleError } = await admin.from("courses")
      .select("id,title,price_kes,status").in("id", bundleCourseIds).eq("status", "published");
    if (bundleError || !bundleCourses || bundleCourses.length !== 7 || bundleCourses.some((item) => !Number.isInteger(item.price_kes) || item.price_kes <= 0)) {
      return json({ error: "The complete course bundle is temporarily unavailable. Please contact the Academy." }, 409);
    }
    course = bundleCourses.find((item) => item.id === bundleCourseIds[0]) ?? null;
    amountKes = 8499;
    if (!course) return json({ error: "The course bundle could not be prepared." }, 409);
  } else {
    if (!courseId) return json({ error: "Choose a course before paying." }, 400);
    const { data: singleCourse, error: courseError } = await admin.from("courses")
      .select("id,title,price_kes,status").eq("id", courseId).eq("status", "published").single();
    if (courseError || !singleCourse || !Number.isInteger(singleCourse.price_kes) || singleCourse.price_kes <= 0) {
      return json({ error: "This course is not available for payment." }, 404);
    }
    course = singleCourse;
    amountKes = singleCourse.price_kes;
  }
  const { data: existing } = await admin.from("payments").select("id")
    .eq("user_id", authData.user.id).eq("course_id", course.id).eq("payment_method", "mpesa_stk")
    .eq("status", "pending").gte("submitted_at", new Date(Date.now()-5*60*1000).toISOString()).limit(1);
  if (existing?.length) return json({ error: "You already have a recent pending STK request for this course. Wait for its result before trying again." }, 409);

  const { data: payment, error: insertError } = await admin.from("payments").insert({
    user_id: authData.user.id, course_id: course.id, amount_kes: amountKes,
    payment_method: "mpesa_stk", status: "pending", learner_note: bundleCode === "all_courses_2026" ? bundleMarker : "Daraja production STK Push",
    mpesa_phone_number: phone, payment_environment: "production",
  }).select("id").single();
  if (insertError || !payment) return json({ error: "We could not create your payment request. Please try again." }, 500);

  try {
    const basic = btoa(`${consumerKey}:${consumerSecret}`);
    const tokenResponse = await fetch("https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials", {
      headers: { Authorization: `Basic ${basic}` },
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) throw new Error("Daraja authentication failed");

    const timestamp = timestampUTC();
    const password = btoa(`${shortcode}${passkey}${timestamp}`);
    const callbackUrl = `${supabaseUrl}/functions/v1/mpesa-callback`;
    const stkResponse = await fetch("https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest", {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenData.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        BusinessShortCode: Number(shortcode), Password: password, Timestamp: timestamp,
        TransactionType: transactionType, Amount: amountKes, PartyA: phone,
        PartyB: Number(partyB), PhoneNumber: phone, CallBackURL: callbackUrl,
        AccountReference: "IEA-" + payment.id.slice(0, 8).toUpperCase(),
        TransactionDesc: bundleCode === "all_courses_2026" ? "Academy All Courses Bundle" : "Academy Course",
      }),
    });
    const stkData = await stkResponse.json();
    if (!stkResponse.ok || stkData.ResponseCode !== "0" || !stkData.CheckoutRequestID) {
      await admin.from("payments").update({
        status: "rejected", mpesa_result_desc: String(stkData.errorMessage ?? stkData.ResponseDescription ?? "Safaricom could not start the payment prompt.").slice(0,1000),
        admin_note: "Daraja production rejected the STK request.", updated_at: new Date().toISOString(),
      }).eq("id", payment.id);
      return json({ error: stkData.errorMessage ?? stkData.ResponseDescription ?? "Safaricom could not start the payment prompt." }, 502);
    }
    const { error: updateError } = await admin.from("payments").update({
      mpesa_checkout_request_id: stkData.CheckoutRequestID,
      mpesa_merchant_request_id: stkData.MerchantRequestID ?? null,
      learner_note: bundleCode === "all_courses_2026" ? bundleMarker : "Daraja production STK Push initiated", updated_at: new Date().toISOString(),
    }).eq("id", payment.id);
    if (updateError) return json({ error: "Safaricom accepted the request, but its reference could not be saved. Contact support before retrying." }, 500);
    return json({ ok: true, payment_id: payment.id, checkout_request_id: stkData.CheckoutRequestID,
      message: "Safaricom accepted your payment prompt. Check your phone and enter your M-Pesa PIN to complete payment." });
  } catch (_error) {
    await admin.from("payments").update({
      status: "rejected", mpesa_result_desc: "Unable to reach Safaricom production service.",
      admin_note: "Daraja production request failed.", updated_at: new Date().toISOString(),
    }).eq("id", payment.id);
    return json({ error: "We could not reach Safaricom. Please try again shortly." }, 502);
  }
});