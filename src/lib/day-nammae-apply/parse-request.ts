import { formatPhoneNumber, phoneError } from "@/features/day-nammae/phone";
import { NextResponse } from "next/server";
import {
  getApplicationMode,
  getOptionalString,
  getRequiredString,
  parseDebugClientContext,
} from "@/lib/day-nammae-apply/form";
import { buildResponseHeaders, logSubmitEvent } from "@/lib/day-nammae-apply/logging";
import { maskPhoneNumber } from "@/lib/day-nammae-apply/meta-capi";
import type { DayNammaeSubmitContext } from "@/lib/day-nammae-apply/submit-context";

export type DayNammaeSubmitForm = {
  formData: FormData;
  gender: string;
  schedule: string;
  staffScheduleId: string;
  name: string;
  phone: string;
  applicationMode: ReturnType<typeof getApplicationMode>;
  utmSource: string;
  utmMedium: string;
  utmContent: string;
  fbp: string;
  fbc: string;
  metaCompleteRegistrationEventId: string;
  metaCheckoutEventId: string;
};

export type DayNammaeParseSubmitResult =
  | { response: NextResponse; form?: undefined }
  | { response?: undefined; form: DayNammaeSubmitForm };

// Parses the common form fields shared by waitlist_alert and normal
// applications. Returns an early response for request-level rejections.
export async function parseSubmitRequest(
  ctx: DayNammaeSubmitContext,
): Promise<DayNammaeParseSubmitResult> {
  const { request, requestId, state } = ctx;

  state.currentStage = "submit:parse";
  const formData = await request.formData();
  const gender = getRequiredString(formData, "gender");
  const schedule = getRequiredString(formData, "schedule");
  const staffScheduleId =
    getOptionalString(formData, "staffScheduleId") ||
    getOptionalString(formData, "staff_schedule_id");
  const name = getRequiredString(formData, "name");
  const phone = formatPhoneNumber(getOptionalString(formData, "phone"));
  const applicationMode = getApplicationMode(formData);
  state.clientRequestId = getOptionalString(formData, "client_request_id");
  const clientRequestId = state.clientRequestId;
  if (clientRequestId.length < 8 || clientRequestId.length > 128) {
    state.currentStage = "submit:client_request_id:invalid";
    return {
      response: NextResponse.json(
        {
          success: false,
          requestId,
          clientRequestId,
          errorCode: "CLIENT_REQUEST_ID_REQUIRED",
          userMessage: "신청 화면을 새로고침한 뒤 다시 시도해주세요.",
          applicationSubmitted: false,
          retryable: false,
        },
        {
          status: 400,
          headers: buildResponseHeaders(requestId, clientRequestId),
        },
      ),
    };
  }
  const phoneMessage = phoneError(phone);
  if (phoneMessage) {
    return {
      response: NextResponse.json(
        {
          success: false,
          applicationSubmitted: false,
          errorCode: "INVALID_PHONE",
          requestId,
          clientRequestId,
          userMessage: phoneMessage,
          retryable: false,
        },
        { status: 400, headers: buildResponseHeaders(requestId, clientRequestId) },
      ),
    };
  }
  // Explicit intent prevents an empty/missing code from silently becoming full price.
  if (getOptionalString(formData, "referralRequested") === "true" &&
      (!/^[A-Z0-9]{6}$/.test(getOptionalString(formData, "referralCode").toUpperCase()) ||
       getOptionalString(formData, "usedCouponId") || getOptionalString(formData, "couponCode"))) {
    return {
      response: NextResponse.json({ success: false, applicationSubmitted: false,
        errorCode: "REFERRAL_REJECTED", requestId, clientRequestId,
        userMessage: "추천 코드 6자리를 확인해 주세요. 쿠폰과 추천 할인은 함께 사용할 수 없습니다. 추천 할인 없이 신청하려면 추천 할인을 직접 해제해 주세요." },
        { status: 409, headers: buildResponseHeaders(requestId, clientRequestId) }),
    };
  }
  state.debugClientContext = parseDebugClientContext(
    formData.get("debug_client_context"),
  );
  const utmSource = (formData.get("utm_source") as string) || "";
  const utmMedium = (formData.get("utm_medium") as string) || "";
  const utmContent = (formData.get("utm_content") as string) || "";
  const fbp = getOptionalString(formData, "fbp");
  const fbc = getOptionalString(formData, "fbc");
  const metaCompleteRegistrationEventId = getOptionalString(
    formData,
    "meta_complete_registration_event_id",
  );
  const metaCheckoutEventId = getOptionalString(
    formData,
    "meta_checkout_event_id",
  );

  state.maskedPhone = maskPhoneNumber(phone);

  logSubmitEvent(requestId, "submit:validated", {
    clientRequestId,
    name,
    phoneMasked: state.maskedPhone,
    schedule,
    staffScheduleId,
    applicationMode,
    hasFbp: Boolean(fbp),
    hasFbc: Boolean(fbc),
    debugClientContext: state.debugClientContext,
  });

  return {
    form: {
      formData,
      gender,
      schedule,
      staffScheduleId,
      name,
      phone,
      applicationMode,
      utmSource,
      utmMedium,
      utmContent,
      fbp,
      fbc,
      metaCompleteRegistrationEventId,
      metaCheckoutEventId,
    },
  };
}
