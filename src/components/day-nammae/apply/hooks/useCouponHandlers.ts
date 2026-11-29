import { ChangeEvent, type Dispatch, type SetStateAction } from "react";
import {
  buildDayNammeCouponCode,
  DAY_NAMMAE_COUPON_CODE_SUFFIX_LENGTH,
  normalizeDayNammeCouponCode,
} from "@/features/day-nammae/coupon";
import {
  isDayNammeBirthYearAllowed,
  getDayNammeScheduleLabel,
  isDayNammeScheduleSelectable,
} from "@/features/day-nammae/schedule";
import {
  CouponValidationResult,
  ScheduleItem,
  DayNammeFormValues,
} from "@/features/day-nammae/types";
import { trackEvent } from "../lib/analytics";
import type { CouponValidationStatus, CouponScheduleLookupResult } from "../lib/types";
import {
  DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE,
  COUPON_VALIDATE_DELAY_MS,
} from "../lib/constants";
import { delay } from "../lib/utils";
import {
  getCouponTargetScheduleIds,
  CouponValidationError,
  requestCouponValidation,
  requestCouponScheduleLookup,
} from "../lib/coupon";

export interface CouponHandlersParams {
  formValues: DayNammeFormValues;
  setFormValues: Dispatch<SetStateAction<DayNammeFormValues>>;
  setFormError: Dispatch<SetStateAction<string>>;
  setCouponValidationStatus: Dispatch<SetStateAction<CouponValidationStatus>>;
  setValidatedCoupon: Dispatch<SetStateAction<CouponValidationResult | null>>;
  setScheduleLimitedCoupon: Dispatch<SetStateAction<CouponScheduleLookupResult | null>>;
  setFreeCouponNoticeAgreed: Dispatch<SetStateAction<boolean>>;
  hasReferralCode: boolean;
  setCurrentStepIndex: Dispatch<SetStateAction<number>>;
  scheduleData: ScheduleItem[];
  scheduleLimitedTargetIds: string[];
}

// Plain closure factory (no React hooks inside); call it once per render.
export function useCouponHandlers(params: CouponHandlersParams) {
  const {
    formValues,
    setFormValues,
    setFormError,
    setCouponValidationStatus,
    setValidatedCoupon,
    setScheduleLimitedCoupon,
    setFreeCouponNoticeAgreed,
    hasReferralCode,
    setCurrentStepIndex,
    scheduleData,
    scheduleLimitedTargetIds,
  } = params;
  const validateCouponForSchedule = async (schedule: ScheduleItem) => {
    const couponCodeSuffix = normalizeDayNammeCouponCode(formValues.couponCode);
    if (couponCodeSuffix.length !== DAY_NAMMAE_COUPON_CODE_SUFFIX_LENGTH) {
      setCouponValidationStatus("invalid");
      setValidatedCoupon(null);
      setFormError("쿠폰 번호 8자리를 입력해주세요.");
      return false;
    }

    setCouponValidationStatus("validating");
    setValidatedCoupon(null);
    setFormError("");

    try {
      const result = await requestCouponValidation(
        buildDayNammeCouponCode(couponCodeSuffix),
        schedule.staffScheduleId
      );
      setCouponValidationStatus("valid");
      setValidatedCoupon(result);
      setScheduleLimitedCoupon(result);
      setFormValues((current) => ({
        ...current,
        couponCode: normalizeDayNammeCouponCode(result.code),
      }));
      trackEvent("DN_ValidateCoupon", {
        code: result.code,
        discount_label: result.discount_label || "",
      });
      return true;
    } catch (error) {
      const payload = error instanceof CouponValidationError ? error.payload : null;
      if (payload && getCouponTargetScheduleIds(payload).length > 0) {
        setScheduleLimitedCoupon(payload);
      }
      setCouponValidationStatus("invalid");
      setValidatedCoupon(null);
      setFormError(
        error instanceof Error ? error.message : DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE
      );
      return false;
    }
  };

  const handleCouponChoice = (nextValue: boolean) => {
    if (nextValue && hasReferralCode) { setFormError("추천 할인을 먼저 해제한 뒤 쿠폰을 선택해 주세요."); return; }
    setFormValues((current) => ({
      ...current,
      hasCoupon: nextValue,
      couponCode: nextValue ? current.couponCode : "",
    }));
    if (!nextValue) {
      setValidatedCoupon(null);
      setScheduleLimitedCoupon(null);
      setCouponValidationStatus("idle");
      setFreeCouponNoticeAgreed(false);
    }
    setFormError("");
  };

  const handleCouponCodeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const couponCode = normalizeDayNammeCouponCode(event.target.value);
    setFormValues((current) => ({ ...current, couponCode }));
    setValidatedCoupon(null);
    setScheduleLimitedCoupon(null);
    setCouponValidationStatus(couponCode ? "idle" : "invalid");
    setFreeCouponNoticeAgreed(false);
    setFormError("");
  };

  const handleValidateCoupon = async () => {
    const couponCodeSuffix = normalizeDayNammeCouponCode(formValues.couponCode);

    if (couponCodeSuffix.length !== DAY_NAMMAE_COUPON_CODE_SUFFIX_LENGTH) {
      setCouponValidationStatus("invalid");
      setValidatedCoupon(null);
      setFormError("쿠폰 번호 8자리를 입력해주세요.");
      return;
    }

    if (!formValues.staffScheduleId) {
      setCouponValidationStatus("validating");
      setValidatedCoupon(null);
      setFormError("");

      try {
        const result = await requestCouponScheduleLookup(
          buildDayNammeCouponCode(couponCodeSuffix)
        );
        const targetIds = getCouponTargetScheduleIds(result);
        if (targetIds.length === 0) {
          setCouponValidationStatus("invalid");
          setFormError("먼저 신청할 회차를 선택해주세요.");
          return;
        }

        setScheduleLimitedCoupon(result);
        setCouponValidationStatus("valid");
        setCurrentStepIndex(1);
        setFormValues((current) => ({
          ...current,
          hasCoupon: true,
          couponCode: normalizeDayNammeCouponCode(result.code || couponCodeSuffix),
        }));
      } catch (error) {
        setCouponValidationStatus("invalid");
        setScheduleLimitedCoupon(null);
        setFormError(
          error instanceof Error ? error.message : DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE
        );
      }
      return;
    }

    setCouponValidationStatus("validating");
    setValidatedCoupon(null);
    setFormError("");

    try {
      await delay(COUPON_VALIDATE_DELAY_MS);
      const result = await requestCouponValidation(
        buildDayNammeCouponCode(couponCodeSuffix),
        formValues.staffScheduleId
      );
      setCouponValidationStatus("valid");
      setValidatedCoupon(result);
      setScheduleLimitedCoupon(
        getCouponTargetScheduleIds(result).length > 0 ? result : null
      );
      setFormValues((current) => ({
        ...current,
        couponCode: normalizeDayNammeCouponCode(result.code),
      }));
      trackEvent("DN_ValidateCoupon", {
        code: result.code,
        discount_label: result.discount_label || "",
      });
    } catch (error) {
      const payload = error instanceof CouponValidationError ? error.payload : null;
      if (payload && getCouponTargetScheduleIds(payload).length > 0) {
        setScheduleLimitedCoupon(payload);
        setCurrentStepIndex(1);
      }
      setCouponValidationStatus("invalid");
      setValidatedCoupon(null);
      setFormError(
        error instanceof Error ? error.message : DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE
      );
    }
  };

  const handleMoveToCouponTargetSchedule = async () => {
    const targetSchedule = scheduleData.find(
      (schedule) =>
        scheduleLimitedTargetIds.includes(schedule.staffScheduleId) &&
        isDayNammeScheduleSelectable(schedule, formValues.gender)
    );

    if (!targetSchedule) {
      setFormError("현재 선택 가능한 쿠폰 대상 회차가 없습니다.");
      return;
    }

    const scheduleLabel = getDayNammeScheduleLabel(targetSchedule);
    setFormValues((current) => ({
      ...current,
      schedule: scheduleLabel,
      staffScheduleId: targetSchedule.staffScheduleId,
      birthYear: isDayNammeBirthYearAllowed(current.birthYear, targetSchedule)
        ? current.birthYear
        : "",
    }));

    const isValidForSchedule = await validateCouponForSchedule(targetSchedule);
    if (isValidForSchedule) {
      setFormError("");
    }
  };

  return {
    validateCouponForSchedule,
    handleCouponChoice,
    handleCouponCodeChange,
    handleValidateCoupon,
    handleMoveToCouponTargetSchedule,
  };
}
