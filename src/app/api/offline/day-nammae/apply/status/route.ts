import { createClient } from "@supabase/supabase-js";
import { isDayNammaeStaffScheduleId } from "@/features/day-nammae/applicationCutoff";
import { receiptRequestId } from "@/features/day-nammae/submission";
import { DAY_NAMMAE_SUPABASE_URL } from "@/lib/day-nammae-apply/constants";

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

function unknown() {
  return reply({ success: false }, 404);
}

// No application replay, upload, coupon consumption, worker wakeup or CAPI.
// Never return the stored form, job payload, codes or database identifiers.
export async function POST(request: Request) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return reply({ success: false }, 503);
  if (!request.headers.get("content-type")?.startsWith("application/json") ||
      Number(request.headers.get("content-length")) > 1024) return unknown();

  const body = await request.json().catch(() => null);
  const { token, clientRequestId, staffScheduleId } = body ?? {};
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token) ||
      !isDayNammaeStaffScheduleId(staffScheduleId) ||
      clientRequestId !== await receiptRequestId(token)) return unknown();

  try {
    const db = createClient(DAY_NAMMAE_SUPABASE_URL, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const signal = AbortSignal.timeout(3000);
    const { data: row, error } = await db.from("day-nammae-request")
      .select("id, used_coupon_id, referral_code")
      .eq("client_request_id", clientRequestId)
      .eq("staff_schedule_id", staffScheduleId)
      .eq("application_mode", "normal")
      .abortSignal(signal).maybeSingle();
    if (error) throw error;
    if (!row?.id) return unknown();

    let couponUse = null;
    if (row.used_coupon_id != null) {
      const { data: job, error: jobError } = await db.from("day_nammae_post_submit_jobs")
        .select("receipt:payload->couponUse")
        .eq("request_table", "day-nammae-request")
        .eq("request_id", row.id)
        .eq("job_type", "day_nammae_post_submit")
        .abortSignal(signal).maybeSingle();
      if (jobError) throw jobError;
      const receipt = job?.receipt;
      if (receipt && typeof receipt === "object" && !Array.isArray(receipt) &&
          receipt.success === true && receipt.id === row.used_coupon_id &&
          typeof receipt.requires_payment === "boolean" &&
          (receipt.requires_payment === false ||
            (typeof receipt.discount_type === "string" && typeof receipt.discount_value === "number"))) {
        couponUse = {
          success: true,
          id: receipt.id,
          requires_payment: receipt.requires_payment,
          discount_type: typeof receipt.discount_type === "string" ? receipt.discount_type : undefined,
          discount_value: typeof receipt.discount_value === "number" ? receipt.discount_value : undefined,
          discount_label: typeof receipt.discount_label === "string" ? receipt.discount_label : undefined,
        };
      }
    }
    return reply({
      success: true,
      applicationSubmitted: true,
      clientRequestId,
      edgeBody: {
        success: true,
        referralApplied: Boolean(row.referral_code),
        couponApplied: row.used_coupon_id != null,
        couponUse,
      },
    });
  } catch {
    return reply({ success: false }, 503);
  }
}
