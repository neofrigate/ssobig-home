import { useMemo } from "react";
import {
  DayNammeApplicationMode,
  ScheduleItem,
  DayNammeFormValues,
} from "@/features/day-nammae/types";
import { toAnalyticsBoolean, getScheduleAnalyticsParams } from "../lib/analytics";
import type { CouponValidationStatus, ApplyFlowMode } from "../lib/types";

export interface ApplyAnalyticsBaseParamsInput {
  isWaitlistApplication: boolean;
  isValidatedFreeCoupon: boolean;
  formValues: DayNammeFormValues;
  couponValidationStatus: CouponValidationStatus;
  mode: ApplyFlowMode;
  selectedApplicationMode: DayNammeApplicationMode;
  inAppBrowserName: string;
  selectedScheduleItem: ScheduleItem | null;
}

export function useApplyAnalyticsBaseParams(params: ApplyAnalyticsBaseParamsInput) {
  const {
    isWaitlistApplication,
    isValidatedFreeCoupon,
    formValues,
    couponValidationStatus,
    mode,
    selectedApplicationMode,
    inAppBrowserName,
    selectedScheduleItem,
  } = params;
  const applyAnalyticsBaseParams = useMemo(() => {
    const flowType = isWaitlistApplication
      ? "waitlist"
      : isValidatedFreeCoupon
        ? "free_coupon"
        : formValues.hasCoupon === true
          ? "coupon"
          : formValues.hasCoupon === false
            ? "standard"
            : "undecided";
    const couponState =
      formValues.hasCoupon !== true
        ? "none"
        : couponValidationStatus === "valid"
          ? isValidatedFreeCoupon
            ? "valid_free"
            : "valid_paid"
          : couponValidationStatus;

    return {
      event_category: "day_nammae_apply",
      apply_mode: mode,
      entry_surface: mode === "modal" ? "desktop_modal" : "mobile_apply_page",
      application_mode: selectedApplicationMode,
      flow_type: flowType,
      gender: formValues.gender || "unset",
      has_coupon: toAnalyticsBoolean(formValues.hasCoupon),
      coupon_state: couponState,
      in_app_browser: inAppBrowserName || "none",
      coupon_code_present: formValues.couponCode.trim() ? "true" : "false",
      ...getScheduleAnalyticsParams(selectedScheduleItem),
    };
  }, [
    couponValidationStatus,
    formValues.couponCode,
    formValues.gender,
    formValues.hasCoupon,
    inAppBrowserName,
    isValidatedFreeCoupon,
    isWaitlistApplication,
    mode,
    selectedApplicationMode,
    selectedScheduleItem,
  ]);

  return applyAnalyticsBaseParams;
}
