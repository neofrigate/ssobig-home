import type { Dispatch, SetStateAction } from "react";
import {
  CouponValidationResult,
  ScheduleItem,
  DayNammeFormValues,
} from "@/features/day-nammae/types";
import { trackEvent, getBlockingReason } from "../lib/analytics";
import type { FlowStepKey } from "../lib/types";
import {
  getFirstProfileInvalidField,
  getFirstWaitlistContactInvalidField,
  scrollToInvalidField,
} from "../lib/flow-steps";

export interface NextStepHandlerParams {
  currentStepKey: FlowStepKey;
  canProceed: boolean;
  formValues: DayNammeFormValues;
  isSelectedBirthYearAllowed: boolean;
  trackApplyAnalyticsEvent: (eventName: string, params?: Record<string, unknown>) => void;
  buildStepAnalyticsParams: (stepKey?: FlowStepKey, stepIndex?: number) => Record<string, unknown>;
  setShowFieldErrors: Dispatch<SetStateAction<boolean>>;
  setFormError: Dispatch<SetStateAction<string>>;
  hasReferralCode: boolean;
  referralValid: boolean;
  referralMessage: string;
  isLastStep: boolean;
  handleSubmit: () => Promise<void>;
  setCurrentStepIndex: Dispatch<SetStateAction<number>>;
  currentStepIndex: number;
  validatedCoupon: CouponValidationResult | null;
  selectedScheduleItem: ScheduleItem | null;
  isWaitlistApplication: boolean;
  confirmedWaitlistSchedule: string;
  setWaitlistModalSchedule: Dispatch<SetStateAction<ScheduleItem | null>>;
}

// Plain closure factory (no React hooks inside); call it once per render.
export function useNextStepHandler(params: NextStepHandlerParams) {
  const {
    currentStepKey,
    canProceed,
    formValues,
    isSelectedBirthYearAllowed,
    trackApplyAnalyticsEvent,
    buildStepAnalyticsParams,
    setShowFieldErrors,
    setFormError,
    hasReferralCode,
    referralValid,
    referralMessage,
    isLastStep,
    handleSubmit,
    setCurrentStepIndex,
    currentStepIndex,
    validatedCoupon,
    selectedScheduleItem,
    isWaitlistApplication,
    confirmedWaitlistSchedule,
    setWaitlistModalSchedule,
  } = params;
  const handleNext = () => {
    if (
      (currentStepKey === "profile" || currentStepKey === "waitlist_contact") &&
      !canProceed
    ) {
      const invalidField =
        currentStepKey === "profile"
          ? getFirstProfileInvalidField(formValues, isSelectedBirthYearAllowed)
          : getFirstWaitlistContactInvalidField(formValues);
      trackApplyAnalyticsEvent("dn_apply_step_blocked", {
        ...buildStepAnalyticsParams(),
        error_reason: getBlockingReason(currentStepKey),
        result: "blocked",
      });
      setShowFieldErrors(true);
      setFormError(invalidField?.message || (hasReferralCode && !referralValid ? referralMessage : "필수 정보를 입력해주세요."));
      if (!invalidField && hasReferralCode) scrollToInvalidField("#referral-code");
      if (invalidField) {
        scrollToInvalidField(invalidField.selector);
      }
      return;
    }

    if (!canProceed) {
      trackApplyAnalyticsEvent("dn_apply_step_blocked", {
        ...buildStepAnalyticsParams(),
        error_reason: getBlockingReason(currentStepKey),
        result: "blocked",
      });
      return;
    }

    if (isLastStep) {
      if (currentStepKey === "notice") {
        trackEvent("DN_Step8_AcceptNotice");
      }
      if (currentStepKey === "free_coupon_notice") {
        trackEvent("DN_AcceptFreeCouponNotice");
      }
      if (currentStepKey === "waitlist_contact") {
        trackEvent("DN_WaitlistAlertSubmit", {
          schedule: formValues.schedule,
          gender: formValues.gender,
        });
      }
      trackApplyAnalyticsEvent("dn_apply_step_complete", {
        ...buildStepAnalyticsParams(),
        result: "success",
      });
      void handleSubmit();
      return;
    }

    if (currentStepKey === "coupon_choice") {
      if (formValues.hasCoupon === true) {
        trackEvent("DN_SelectCoupon", { has_coupon: true });
        trackApplyAnalyticsEvent("dn_apply_step_complete", {
          ...buildStepAnalyticsParams(),
          result: "success",
        });
        setCurrentStepIndex(currentStepIndex + 1);
        setFormError("");
        return;
      }

      trackEvent("DN_SelectCoupon", { has_coupon: false });
      trackApplyAnalyticsEvent("dn_apply_step_complete", {
        ...buildStepAnalyticsParams(),
        result: "success",
      });
      setCurrentStepIndex(currentStepIndex + 1);
      setFormError("");
      return;
    }

    if (currentStepKey === "coupon_code") {
      trackEvent("DN_ConfirmCoupon", {
        code: validatedCoupon?.code || "",
        discount_label: validatedCoupon?.discount_label || "",
      });
      trackApplyAnalyticsEvent("dn_apply_step_complete", {
        ...buildStepAnalyticsParams(),
        result: "success",
        coupon_valid: "true",
        discount_label: validatedCoupon?.discount_label || "",
      });
      setCurrentStepIndex(currentStepIndex + 1);
      setFormError("");
      return;
    }

    if (currentStepKey === "free_coupon_notice") {
      trackEvent("DN_AcceptFreeCouponNotice");
      trackApplyAnalyticsEvent("dn_apply_step_complete", {
        ...buildStepAnalyticsParams(),
        result: "success",
      });
      setCurrentStepIndex(currentStepIndex + 1);
      setFormError("");
      return;
    }

    const stepEvents: Partial<Record<FlowStepKey, () => void>> = {
      gender: () => trackEvent("DN_SelectGender", { gender: formValues.gender }),
      schedule: () => trackEvent("DN_SelectSchedule", { schedule: formValues.schedule }),
      profile: () => trackEvent("DN_CompleteProfile"),
      photo: () => trackEvent("DN_UploadPhoto"),
      approval: () => trackEvent("DN_AcceptApproval"),
      marketing: () => trackEvent("DN_AcceptMarketing"),
    };
    stepEvents[currentStepKey]?.();

    if (
      currentStepKey === "schedule" &&
      selectedScheduleItem &&
      isWaitlistApplication &&
      confirmedWaitlistSchedule !== formValues.schedule
    ) {
      trackApplyAnalyticsEvent("dn_apply_step_blocked", {
        ...buildStepAnalyticsParams(),
        error_reason: "waitlist_confirmation_required",
        result: "blocked",
      });
      setWaitlistModalSchedule(selectedScheduleItem);
      return;
    }

    trackApplyAnalyticsEvent("dn_apply_step_complete", {
      ...buildStepAnalyticsParams(),
      result: "success",
    });
    setShowFieldErrors(false);
    setCurrentStepIndex(currentStepIndex + 1);
    setFormError("");
  };

  return handleNext;
}
