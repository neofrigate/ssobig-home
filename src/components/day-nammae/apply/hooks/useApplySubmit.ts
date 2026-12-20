import type { ScheduleItem } from "@/features/day-nammae/types";
import { createSubmission, type Submission } from "@/features/day-nammae/submission";
import { phoneError } from "@/features/day-nammae/phone";
import {
  WAITLIST_ALERT_ALREADY_APPROVED_CODE,
} from "@/features/day-nammae/waitlistAlertErrors";
import { referralFailureMessage } from "@/features/day-nammae/referral";
import * as Sentry from "@sentry/nextjs";
import type { Dispatch, SetStateAction, MutableRefObject } from "react";
import {
  buildDayNammeCouponCode,
  normalizeDayNammeCouponCode,
} from "@/features/day-nammae/coupon";
import {
  isDayNammaeApplicationErrorCode,
  type DayNammaeApplicationErrorCode,
} from "@/features/day-nammae/applicationCutoff";
import {
  CouponUseResult,
  CouponValidationResult,
  DayNammeApplicationMode,
  DayNammeFormValues,
} from "@/features/day-nammae/types";
import {
  buildDayNammaeMetaEventId,
  trackDayNammaeMetaStandardEvent,
} from "@/utils/metaPixel";
import { getSafeSearchParams } from "@/utils/utm";
import { trackEvent, getBlockingReason } from "../lib/analytics";
import type { CouponValidationStatus, SubmitState, FlowStepKey } from "../lib/types";
import { DEFAULT_WAITLIST_SUBMIT_SUCCESS_MESSAGE } from "../lib/constants";
import { createClientRequestId, getCookieValue } from "../lib/utils";
import {
  buildSubmitErrorMessage,
  buildCouponUseErrorMessage,
  buildClientDebugContext,
  getEdgeBody,
  getEdgeCouponUse,
  getResponseApplicationSubmitted,
  buildResponseFailureMessage,
  SENTRY_TRANSPORT_SUBMIT_STAGES,
  getSentrySubmitError,
  getSentryClientDebugContext,
  createHandledSubmitError,
  getHandledSubmitErrorState,
  submitDayNammeApplyRequest,
} from "../lib/submit-transport";
import { couponRequiresPayment, buildCheckoutState } from "../lib/coupon";

type ReferralCheckState = { key: string; status: string; message: string };

export interface ApplySubmitParams {
  formValues: DayNammeFormValues;
  selectedScheduleItem: ScheduleItem | null;
  isWaitlistApplication: boolean;
  confirmedWaitlistSchedule: string;
  couponValidationStatus: CouponValidationStatus;
  validatedCoupon: CouponValidationResult | null;
  isValidatedFreeCoupon: boolean;
  freeCouponNoticeAgreed: boolean;
  isSelectedBirthYearAllowed: boolean;
  hasReferralCode: boolean;
  referralValid: boolean;
  activeReferralCode: string;
  isOptimizingPhoto: boolean;
  agreements: boolean[];
  submittingRef: MutableRefObject<boolean>;
  flowSteps: FlowStepKey[];
  trackApplyAnalyticsEvent: (eventName: string, params?: Record<string, unknown>) => void;
  buildStepAnalyticsParams: (stepKey?: FlowStepKey, stepIndex?: number) => Record<string, unknown>;
  displayStep: number;
  setShowFieldErrors: Dispatch<SetStateAction<boolean>>;
  goToStep: (stepKey: FlowStepKey) => void;
  setFormError: Dispatch<SetStateAction<string>>;
  currentStepKey: FlowStepKey;
  totalSteps: number;
  setSubmitState: Dispatch<SetStateAction<SubmitState>>;
  selectedApplicationMode: DayNammeApplicationMode;
  submissionRef: MutableRefObject<Submission | null>;
  submitState: SubmitState;
  inAppBrowserName: string;
  setReferralCheck: Dispatch<SetStateAction<ReferralCheckState>>;
  referralKey: string;
  setApplicationBlockedCode: Dispatch<SetStateAction<DayNammaeApplicationErrorCode | null>>;
}

// Plain closure factory (no React hooks inside); call it once per render.
export function useApplySubmit(params: ApplySubmitParams) {
  const {
    formValues,
    selectedScheduleItem,
    isWaitlistApplication,
    confirmedWaitlistSchedule,
    couponValidationStatus,
    validatedCoupon,
    isValidatedFreeCoupon,
    freeCouponNoticeAgreed,
    isSelectedBirthYearAllowed,
    hasReferralCode,
    referralValid,
    activeReferralCode,
    isOptimizingPhoto,
    agreements,
    submittingRef,
    flowSteps,
    trackApplyAnalyticsEvent,
    buildStepAnalyticsParams,
    displayStep,
    setShowFieldErrors,
    goToStep,
    setFormError,
    currentStepKey,
    totalSteps,
    setSubmitState,
    selectedApplicationMode,
    submissionRef,
    submitState,
    inAppBrowserName,
    setReferralCheck,
    referralKey,
    setApplicationBlockedCode,
  } = params;
  const getSubmitBlockingStep = (wantsCoupon: boolean): FlowStepKey | null => {
    if (!formValues.gender) return "gender";
    if (
      !formValues.schedule ||
      !formValues.staffScheduleId ||
      (isWaitlistApplication &&
        confirmedWaitlistSchedule !== formValues.schedule)
    ) {
      return "schedule";
    }

    if (isWaitlistApplication) {
      if (
        !formValues.name.trim() ||
        phoneError(formValues.phone)
      ) {
        return "waitlist_contact";
      }
      return null;
    }

    if (formValues.hasCoupon === null) return "coupon_choice";
    if (wantsCoupon) {
      const normalizedCouponCode = buildDayNammeCouponCode(
        normalizeDayNammeCouponCode(formValues.couponCode)
      );
      if (
        couponValidationStatus !== "valid" ||
        !validatedCoupon ||
        typeof validatedCoupon.id !== "number" ||
        validatedCoupon.code !== normalizedCouponCode
      ) {
        return "coupon_code";
      }
      if (isValidatedFreeCoupon && !freeCouponNoticeAgreed) {
        return "free_coupon_notice";
      }
    }

    if (
      !formValues.name.trim() ||
      !formValues.birthYear ||
      !isSelectedBirthYearAllowed ||
      !formValues.height.trim() ||
      phoneError(formValues.phone) ||
      !formValues.traits.trim() ||
      !formValues.acquisitionChannel ||
      (formValues.acquisitionChannel === "기타" &&
        !formValues.acquisitionChannelOther.trim())
    ) {
      return "profile";
    }
    if (hasReferralCode && (!referralValid || formValues.hasCoupon || !activeReferralCode)) return "profile";
    if (!formValues.photo || isOptimizingPhoto) return "photo";
    if (!agreements[0]) return "approval";
    if (!agreements[1]) return "marketing";
    if (!agreements[2]) return "notice";
    return null;
  };

  const handleSubmit = async () => {
    if (submittingRef.current || submitState.status === "success") return;
    const wantsCoupon = !isWaitlistApplication && formValues.hasCoupon === true;
    const normalizedCouponCode = buildDayNammeCouponCode(
      normalizeDayNammeCouponCode(formValues.couponCode)
    );
    const blockingStep = getSubmitBlockingStep(wantsCoupon);

    if (blockingStep) {
      const blockingStepIndex = flowSteps.indexOf(blockingStep);
      trackApplyAnalyticsEvent("dn_apply_step_blocked", {
        ...buildStepAnalyticsParams(
          blockingStep,
          blockingStepIndex >= 0 ? blockingStepIndex + 1 : displayStep
        ),
        error_reason: getBlockingReason(blockingStep),
        result: "blocked",
      });
      if (blockingStep === "profile" || blockingStep === "waitlist_contact") {
        setShowFieldErrors(true);
      }
      goToStep(blockingStep);
      setFormError(
        blockingStep === "coupon_code"
          ? "쿠폰 확인을 완료해주세요."
          : blockingStep === "free_coupon_notice"
            ? "무료초대 노쇼 안내를 확인하고 동의해주세요."
            : blockingStep === "photo"
              ? "프로필 사진을 업로드해주세요."
              : "필수 정보를 입력해주세요."
      );
      return;
    }

    if (wantsCoupon) {
      if (
        couponValidationStatus !== "valid" ||
        !validatedCoupon ||
        typeof validatedCoupon.id !== "number" ||
        validatedCoupon.code !== normalizedCouponCode
      ) {
        trackApplyAnalyticsEvent("dn_apply_step_blocked", {
          ...buildStepAnalyticsParams("coupon_code"),
          error_reason: "coupon_not_validated",
          result: "blocked",
        });
        setFormError("쿠폰 확인을 완료해주세요.");
        return;
      }

      if (isValidatedFreeCoupon && !freeCouponNoticeAgreed) {
        trackApplyAnalyticsEvent("dn_apply_step_blocked", {
          ...buildStepAnalyticsParams("free_coupon_notice"),
          error_reason: "free_coupon_notice_required",
          result: "blocked",
        });
        setFormError("무료초대 노쇼 안내를 확인하고 동의해주세요.");
        return;
      }
    }

    trackApplyAnalyticsEvent("dn_apply_submit_start", {
      step_key: currentStepKey,
      step_index: displayStep,
      step_total: totalSteps,
    });

    submittingRef.current = true;
    setSubmitState((current) => ({
      ...current,
      status: "submitting",
      message: "",
      checkout: null,
      applicationMode: selectedApplicationMode,
    }));
    setFormError("");

    const retry = Boolean(submissionRef.current);
    if (!submissionRef.current) {
      // Older webviews can still submit with the legacy ID, never with a weak proof.
      submissionRef.current = await createSubmission().catch(() => ({
        clientRequestId: createClientRequestId(), token: "",
      }));
    }
    const { clientRequestId, token } = submissionRef.current;
    const completeRegistrationEventId = buildDayNammaeMetaEventId(
      "CompleteRegistration",
      clientRequestId
    );
    const checkoutEventId = buildDayNammaeMetaEventId(
      "InitiateCheckout",
      clientRequestId
    );
    const clientDebugContext = buildClientDebugContext(formValues.photo, clientRequestId);
    let submitStage = "client:prepare";
    let applicationSubmitted = submitState.applicationSubmitted;
    let submitResult: unknown = null;

    try {
      // Keep the original ID for receipt checks and any explicit retry.
      if (!applicationSubmitted || wantsCoupon) {
        const urlSearchParams =
          typeof window !== "undefined"
            ? getSafeSearchParams(window.location.search)
            : new URLSearchParams();
        const requestBody = new FormData();
        const fbp = getCookieValue("_fbp");
        const fbc = getCookieValue("_fbc");
        requestBody.append("gender", formValues.gender);
        requestBody.append("schedule", formValues.schedule);
        if (formValues.staffScheduleId) {
          requestBody.append("staffScheduleId", formValues.staffScheduleId);
        }
        requestBody.append("name", formValues.name.trim());
        requestBody.append("phone", formValues.phone.trim());
        requestBody.append("utm_source", urlSearchParams.get("utm_source") || "");
        requestBody.append("utm_medium", urlSearchParams.get("utm_medium") || "");
        requestBody.append("utm_content", urlSearchParams.get("utm_content") || "");
        requestBody.append("applicationMode", selectedApplicationMode);
        if (!isWaitlistApplication) {
          requestBody.append("birthYear", formValues.birthYear);
          requestBody.append("height", formValues.height.trim());
          requestBody.append("traits", formValues.traits.trim());
          requestBody.append("referralCode", activeReferralCode);
          requestBody.append("referralRequested", String(hasReferralCode));
          requestBody.append("acquisitionChannel", formValues.acquisitionChannel);
          requestBody.append(
            "acquisitionChannelOther",
            formValues.acquisitionChannel === "기타"
              ? formValues.acquisitionChannelOther.trim()
              : ""
          );
          requestBody.append("photo", formValues.photo as File);
        }
        if (fbp) {
          requestBody.append("fbp", fbp);
        }
        if (fbc) {
          requestBody.append("fbc", fbc);
        }
        requestBody.append("client_request_id", clientRequestId);
        requestBody.append(
          "meta_complete_registration_event_id",
          completeRegistrationEventId
        );
        requestBody.append("meta_checkout_event_id", checkoutEventId);
        if (wantsCoupon && validatedCoupon) {
          requestBody.append("usedCouponId", String(validatedCoupon.id));
          requestBody.append("couponCode", validatedCoupon.code);
          if (isValidatedFreeCoupon) {
            requestBody.append("freeCouponNoShowAgreement", "true");
          }
        }
        if (clientDebugContext) {
          requestBody.append("debug_client_context", JSON.stringify(clientDebugContext));
        }

        submitStage = "client:fetch:start";
        const { ok, result, meta } = await submitDayNammeApplyRequest({
          requestBody,
          clientRequestId,
          inAppBrowserName,
          token: isWaitlistApplication ? "" : token,
          retry,
          onRecheck: () => setSubmitState((current) => ({
            ...current, message: "신청이 접수됐는지 확인하고 있어요",
          })),
        });
        submitResult = result;
        submitStage = meta.parseError
          ? "client:response:parse_error"
          : "client:response:parsed";

        if (!ok) {
          submitStage = "client:response:not_ok";
          const requestId = meta.requestId;
          const userMessage = buildResponseFailureMessage(meta, formValues.photo);
          if (getResponseApplicationSubmitted(result)) {
            applicationSubmitted = true;
          }

          const logFailure = meta.errorCode === WAITLIST_ALERT_ALREADY_APPROVED_CODE
            ? console.warn : console.error;
          logFailure("[day-nammae submit failed]", {
            clientRequestId,
            requestId,
            submitStage,
            result,
            responseStatus: meta.responseStatus,
            responseContentType: meta.responseContentType,
            responseTextSnippet: meta.responseTextSnippet,
            responseUrl: meta.responseUrl,
            parseError: meta.parseError,
            clientDebugContext,
          });

          throw createHandledSubmitError(userMessage, {
            requestId,
            clientRequestId: meta.clientRequestId || clientRequestId,
            errorCode: meta.errorCode,
            responseStatus: meta.responseStatus,
            responseContentType: meta.responseContentType,
            responseTextSnippet: meta.responseTextSnippet,
            responseUrl: meta.responseUrl,
            parseError: meta.parseError,
            stage: submitStage,
          });
        }

        submitStage = "client:apply:success";
        applicationSubmitted = true;
        if (!submitState.applicationSubmitted) {
          trackEvent("DN_SubmitApplication", {
            gender: formValues.gender,
            schedule: formValues.schedule,
            has_coupon: wantsCoupon,
            application_mode: selectedApplicationMode,
          });
          trackApplyAnalyticsEvent("dn_apply_submit_success", {
            result: "success",
            application_submitted: "true",
          });
          trackDayNammaeMetaStandardEvent("CompleteRegistration", {
            eventId: completeRegistrationEventId,
            schedule: formValues.schedule,
            couponApplied: wantsCoupon,
            couponLabel: validatedCoupon?.discount_label,
          });
        }
      }

      let checkoutSource: Partial<CouponValidationResult & CouponUseResult> | null = null;

      if (!isWaitlistApplication && wantsCoupon && validatedCoupon) {
        checkoutSource = getEdgeCouponUse(submitResult);

        if (!checkoutSource || checkoutSource.id !== validatedCoupon.id) {
          submitStage = "client:coupon-receipt:missing";
          throw new Error("신청서의 쿠폰 적용 결과를 확인하지 못했습니다.");
        }
        trackEvent("DN_UseCoupon", {
          code: checkoutSource.code || validatedCoupon.code,
          discount_label: checkoutSource.discount_label || "",
        });
      }

      if (isWaitlistApplication) {
        trackApplyAnalyticsEvent("dn_waitlist_submit_success", {
          result: "success",
        });
        setSubmitState({
          status: "success",
          message: DEFAULT_WAITLIST_SUBMIT_SUCCESS_MESSAGE,
          checkout: null,
          applicationSubmitted,
          applicationMode: selectedApplicationMode,
        });
        return;
      }

      if (getEdgeBody(submitResult)?.referralCode || getEdgeBody(submitResult)?.referralApplied === true) {
        checkoutSource = {discount_type:"percent",discount_value:30,discount_label:"지인 추천 30% 할인"};
      }
      if (!couponRequiresPayment(checkoutSource)) {
        trackApplyAnalyticsEvent("dn_apply_complete_without_payment", {
          result: "success",
          payment_required: "false",
        });
        setSubmitState({
          status: "success",
          message:
            "무료 초대권 신청이 접수되었습니다. 운영진 확인 후 참가확정 알림톡을 보내드릴게요.",
          checkout: null,
          applicationSubmitted,
          applicationMode: selectedApplicationMode,
        });
        return;
      }

      const checkout = buildCheckoutState(
        formValues.schedule,
        checkoutSource,
        clientRequestId,
        selectedScheduleItem
      );
      trackApplyAnalyticsEvent("dn_checkout_ready", {
        result: "success",
        payment_required: "true",
        coupon_applied: checkout.isDiscounted ? "true" : "false",
        checkout_value: checkout.value,
      });

      setSubmitState({
        status: "success",
        message: "신청이 정상적으로 접수되었습니다. 검토 후 안내 메시지를 보내드릴게요.",
        checkout,
        applicationSubmitted,
        applicationMode: selectedApplicationMode,
      });
    } catch (error) {
      const {
        alreadyReported,
        requestId,
        clientRequestId: capturedClientRequestId,
        errorCode,
        responseStatus,
        responseContentType,
        responseTextSnippet,
        responseUrl,
        parseError,
        stage,
        transportContext,
      } = getHandledSubmitErrorState(error);
      const supportCode = requestId || capturedClientRequestId || clientRequestId;

      // A JSON 400/409/422 is a deliberate rejection (validation, coupon,
      // closed schedule); the server already decided not to report it.
      const isExpectedServerRejection =
        (responseStatus === 400 ||
          responseStatus === 409 ||
          responseStatus === 422) &&
        /json/i.test(responseContentType || "");

      if (
        !alreadyReported &&
        !isExpectedServerRejection &&
        errorCode !== WAITLIST_ALERT_ALREADY_APPROVED_CODE
      ) {
        const sentryStage = stage || submitStage || "unknown";
        Sentry.withScope((scope) => {
          if (SENTRY_TRANSPORT_SUBMIT_STAGES.has(sentryStage)) {
            scope.setLevel("warning");
          }
          scope.setTag("feature", "day-nammae-apply");
          scope.setTag("submit_stage", stage || submitStage);
          scope.setTag("coupon_flow", wantsCoupon ? "with_coupon" : "without_coupon");
          scope.setTag("application_submitted", applicationSubmitted ? "true" : "false");
          scope.setTag(
            "client_request_id",
            capturedClientRequestId || clientRequestId
          );
          if (requestId) {
            scope.setTag("request_id", requestId);
          }
          if (responseStatus) {
            scope.setTag("response_status", String(responseStatus));
          }
          if (transportContext?.failureKind) {
            scope.setTag("submit_failure_kind", transportContext.failureKind);
          }
          if (transportContext?.errorName) {
            scope.setTag("submit_error_name", transportContext.errorName);
          }
          if (typeof transportContext?.retryAttempted === "boolean") {
            scope.setTag(
              "submit_retry_attempted",
              String(transportContext.retryAttempted)
            );
          }
          scope.setFingerprint([
            "day-nammae-submit",
            sentryStage,
            String(responseStatus || 0),
          ]);
          scope.setContext(
            "submit_client_context",
            getSentryClientDebugContext(
              clientDebugContext || buildClientDebugContext(formValues.photo, clientRequestId)
            )
          );
          // The response body can carry server-written user copy; send its size only.
          scope.setContext("submit_response_context", {
            responseStatus,
            responseContentType,
            responseTextLength: responseTextSnippet.length,
            responseUrl,
            parseError,
          });
          if (transportContext) {
            scope.setContext("submit_transport_context", {
              ...transportContext,
            });
          }
          Sentry.captureException(getSentrySubmitError(error, sentryStage));
        });
      }

      console.error("[day-nammae submit exception]", {
        error,
        clientRequestId,
        supportCode,
        submitStage,
        responseStatus,
        responseContentType,
        responseTextSnippet,
        responseUrl,
        parseError,
        applicationSubmitted,
        transportContext,
      });

      const errorMessage =
        applicationSubmitted && wantsCoupon
          ? buildCouponUseErrorMessage(
              error instanceof Error ? error.message : ""
            )
          : error instanceof Error
            ? error.message
            : buildSubmitErrorMessage(supportCode);

      trackApplyAnalyticsEvent("dn_apply_submit_error", {
        result: "error",
        error_reason: errorCode || stage || submitStage || "unknown",
        response_status: responseStatus || 0,
        application_submitted: applicationSubmitted ? "true" : "false",
      });

      if (errorCode === "REFERRAL_REJECTED") {
        setReferralCheck({ key: referralKey, status: "invalid", message: referralFailureMessage(errorMessage) });
        goToStep("profile");
      }
      if (isDayNammaeApplicationErrorCode(errorCode)) {
        setSubmitState({
          status: "idle",
          message: "",
          checkout: null,
          applicationSubmitted,
          applicationMode: selectedApplicationMode,
        });
        setApplicationBlockedCode(errorCode);
        return;
      }

      setSubmitState({
        status: "error",
        message: errorCode === "REFERRAL_REJECTED" ? referralFailureMessage(errorMessage) : errorMessage,
        checkout: null,
        applicationSubmitted,
        applicationMode: selectedApplicationMode,
      });
    } finally {
      submittingRef.current = false;
    }
  };

  return handleSubmit;
}
