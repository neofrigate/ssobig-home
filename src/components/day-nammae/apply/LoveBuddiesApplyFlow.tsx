"use client";

import { useApplicationCopy } from "@/utils/sessionCopy";
import {
  referralInputMessage,
  REFERRAL_NETWORK_MESSAGE,
} from "@/features/day-nammae/referral";
import type { Submission } from "@/features/day-nammae/submission";
import { useRouter } from "next/navigation";
import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  buildDayNammeCouponCode,
  DAY_NAMMAE_COUPON_CODE_SUFFIX_LENGTH,
  normalizeDayNammeCouponCode,
} from "@/features/day-nammae/coupon";
import {
  DAY_NAMMAE_FREE_COUPON_NOTICE_SECTION,
  DAY_NAMMAE_NOTICE_SECTIONS,
} from "@/features/day-nammae/constants";
import type {
  DayNammaeApplicationErrorCode,
} from "@/features/day-nammae/applicationCutoff";
import {
  getDayNammeBirthYearsForSchedule,
  isDayNammeBirthYearAllowed,
  getDayNammeScheduleApplicationMode,
  getDayNammeScheduleLabel,
  isDayNammeScheduleSelectable,
} from "@/features/day-nammae/schedule";
import {
  CouponValidationResult,
  DayNammeApplicationMode,
  ScheduleItem,
} from "@/features/day-nammae/types";
import { trackGAEvent } from "@/utils/gtag";
import ApplyStepShell from "./ApplyStepShell";
import StepAgreement from "./steps/StepAgreement";
import StepCouponChoice from "./steps/StepCouponChoice";
import StepCouponCode from "./steps/StepCouponCode";
import StepGender from "./steps/StepGender";
import StepPhoto from "./steps/StepPhoto";
import StepProfile from "./steps/StepProfile";
import StepSchedule from "./steps/StepSchedule";
import StepWaitlistContact from "./steps/StepWaitlistContact";
import { getStepAnalyticsName, getAgreementStepKey } from "./lib/analytics";
import type {
  CouponValidationStatus,
  LoveBuddiesApplyFlowProps,
  SubmitState,
  FlowStepKey,
  CouponScheduleLookupResult,
} from "./lib/types";
import {
  WAITLIST_ALERT_FLOW_STEPS,
  getNormalFlowSteps,
  STEP_CONFIG,
} from "./lib/flow-steps";
import { createInitialFormValues, INITIAL_SUBMIT_STATE } from "./lib/constants";
import { WaitlistConfirmModal } from "./WaitlistConfirmModal";
import { ApplicationBlockedModal } from "./ApplicationBlockedModal";
import { getInAppBrowserLabel } from "./lib/in-app-browser";
import { phoneError } from "@/features/day-nammae/phone";
import PhoneConfirmation from "./PhoneConfirmation";
import {
  getCouponTargetScheduleIds,
  getCouponTargetScheduleLabel,
  requestCouponScheduleLookup,
  couponRequiresPayment,
} from "./lib/coupon";
import {
  renderWaitlistSuccessScreen,
  renderFreeCouponSuccessScreen,
  renderCheckoutScreen,
} from "./ApplyResultScreens";
import { renderReferralCodeFields } from "./ReferralCodeFields";
import { useInAppBrowserName } from "./hooks/useInAppBrowserName";
import { useApplyAnalyticsBaseParams } from "./hooks/useApplyAnalyticsBaseParams";
import { usePhotoChangeHandler } from "./hooks/usePhotoChangeHandler";
import { useCouponHandlers } from "./hooks/useCouponHandlers";
import { useApplySubmit } from "./hooks/useApplySubmit";
import { useNextStepHandler } from "./hooks/useNextStepHandler";

export default function LoveBuddiesApplyFlow({
  mode,
  scheduleData,
  isLoadingSchedules,
  initialCouponCode,
  initialReferralCode,
  onClose,
}: LoveBuddiesApplyFlowProps) {
  const tr = useApplicationCopy();
  const router = useRouter();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const normalizedInitialCouponCode = normalizeDayNammeCouponCode(
    initialCouponCode || ""
  );
  const initialCouponCodeSuffix =
    normalizedInitialCouponCode.length === DAY_NAMMAE_COUPON_CODE_SUFFIX_LENGTH
      ? normalizedInitialCouponCode
      : "";
  const shouldShowCouponChoiceStep = Boolean(initialCouponCodeSuffix);
  const initialFormValues = createInitialFormValues(initialCouponCodeSuffix);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [formValues, setFormValues] = useState(initialFormValues);
  const [referralCode, setReferralCode] = useState("");
  const [hasReferralCode, setHasReferralCode] = useState(false);
  const referralInitialized = useRef(false);
  useEffect(() => {
    if (!initialReferralCode || referralInitialized.current) return;
    referralInitialized.current = true;
    if (formValues.acquisitionChannel || formValues.hasCoupon) {
      setFormError("추천 링크로 들어오셨습니다. 기존 입력을 유지합니다. 지인 추천을 선택하고 코드 " + initialReferralCode + "를 입력하면 적용할 수 있습니다.");
      return;
    }
    setHasReferralCode(true);
    setReferralCode(initialReferralCode);
    setFormValues(current => ({...current, acquisitionChannel:"지인 추천"}));
  }, [initialReferralCode, formValues.acquisitionChannel, formValues.hasCoupon]);
  const activeReferralCode = formValues.acquisitionChannel === "지인 추천" && hasReferralCode && !formValues.hasCoupon ? referralCode : "";
  const referralPhone = formValues.phone.replace(/\D/g, "");
  const referralKey = JSON.stringify([referralCode, referralPhone, hasReferralCode, formValues.hasCoupon, formValues.acquisitionChannel]);
  const [referralCheck, setReferralCheck] = useState({ key: "", status: "idle", message: "" });
  const [referralRetry, setReferralRetry] = useState(0);
  const referralInputError = referralInputMessage(referralCode, referralPhone);
  const referralValid = referralCheck.key === referralKey && referralCheck.status === "valid";
  const referralMessage = referralInputError || (referralCheck.key === referralKey ? referralCheck.message : "추천 할인을 확인하고 있습니다. 잠시 기다려 주세요.");
  const submissionRef = useRef<Submission | null>(null);
  const submittingRef = useRef(false);
  useEffect(() => {
    if (!hasReferralCode || formValues.hasCoupon || referralInputError) return;
    const controller = new AbortController();
    let current = true;
    setReferralCheck({ key: referralKey, status: "checking", message: "추천 할인을 확인하고 있습니다. 잠시 기다려 주세요." });
    const timer = setTimeout(async () => {
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch("/api/offline/day-nammae/referral/validate", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: referralCode, phone: referralPhone, hasCoupon: formValues.hasCoupon }),
          signal: controller.signal,
        });
        const result = await response.json();
        if (!current) return;
        const valid = response.ok && result.success === true;
        if (valid) setSubmitState(previous => previous.status === "error" && !previous.applicationSubmitted ? { ...previous, status: "idle", message: "" } : previous);
        setReferralCheck({ key: referralKey, status: valid ? "valid" : "invalid", message: typeof result.message === "string" ? result.message : REFERRAL_NETWORK_MESSAGE });
      } catch {
        if (current) setReferralCheck({ key: referralKey, status: "invalid", message: REFERRAL_NETWORK_MESSAGE });
      } finally { clearTimeout(timeout); }
    }, 450);
    return () => { current = false; clearTimeout(timer); controller.abort(); };
  }, [referralKey, referralCode, referralPhone, hasReferralCode, formValues.hasCoupon, referralInputError, referralRetry]);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState("");
  const [photoNotice, setPhotoNotice] = useState("");
  const [isOptimizingPhoto, setIsOptimizingPhoto] = useState(false);
  const [formError, setFormError] = useState("");
  const [showFieldErrors, setShowFieldErrors] = useState(false);
  const [agreements, setAgreements] = useState([false, false, false]);
  const [freeCouponNoticeAgreed, setFreeCouponNoticeAgreed] = useState(false);
  const [couponValidationStatus, setCouponValidationStatus] =
    useState<CouponValidationStatus>("idle");
  const [validatedCoupon, setValidatedCoupon] =
    useState<CouponValidationResult | null>(null);
  const [scheduleLimitedCoupon, setScheduleLimitedCoupon] =
    useState<CouponScheduleLookupResult | null>(null);
  const [couponScheduleLookupCode, setCouponScheduleLookupCode] = useState("");
  const [submitState, setSubmitState] = useState<SubmitState>(INITIAL_SUBMIT_STATE);
  const [waitlistModalSchedule, setWaitlistModalSchedule] =
    useState<ScheduleItem | null>(null);
  const [applicationBlockedCode, setApplicationBlockedCode] =
    useState<DayNammaeApplicationErrorCode | null>(null);
  const [confirmedWaitlistSchedule, setConfirmedWaitlistSchedule] = useState("");
  const inAppBrowserName = useInAppBrowserName();

  const selectedScheduleItem =
    scheduleData.find(
      (schedule) =>
        formValues.staffScheduleId
          ? schedule.staffScheduleId === formValues.staffScheduleId
          : getDayNammeScheduleLabel(schedule) === formValues.schedule
    ) || null;
  const selectedApplicationMode: DayNammeApplicationMode = selectedScheduleItem
    ? getDayNammeScheduleApplicationMode(selectedScheduleItem, formValues.gender)
    : "normal";
  const selectedBirthYears = getDayNammeBirthYearsForSchedule(selectedScheduleItem);
  const selectedAgeRangeLabel = selectedScheduleItem?.ageRange.label || "";
  const isSelectedBirthYearAllowed =
    !formValues.birthYear ||
    isDayNammeBirthYearAllowed(formValues.birthYear, selectedScheduleItem);
  const isWaitlistApplication = selectedApplicationMode === "waitlist_alert";
  const isValidatedFreeCoupon =
    couponValidationStatus === "valid" &&
    Boolean(validatedCoupon || scheduleLimitedCoupon) &&
    !couponRequiresPayment(validatedCoupon || scheduleLimitedCoupon);
  const scheduleLimitedTargetIds = getCouponTargetScheduleIds(
    scheduleLimitedCoupon || validatedCoupon
  );
  const isScheduleLimitedCouponMode =
    formValues.hasCoupon === true && scheduleLimitedTargetIds.length > 0;
  const scheduleLimitedTargetLabel = getCouponTargetScheduleLabel(
    scheduleLimitedCoupon || validatedCoupon
  );
  const flowSteps = isWaitlistApplication
    ? WAITLIST_ALERT_FLOW_STEPS
    : getNormalFlowSteps(
        formValues.hasCoupon,
        isValidatedFreeCoupon,
        isScheduleLimitedCouponMode,
        shouldShowCouponChoiceStep
      );
  const currentStepKey = flowSteps[currentStepIndex] || flowSteps[0];
  const totalSteps = flowSteps.length;
  const displayStep = currentStepIndex + 1;
  const isLastStep = currentStepIndex === totalSteps - 1;
  const flowOpenTrackedRef = useRef(false);
  const lastStepViewSignatureRef = useRef("");
  const flowStartedAtMsRef = useRef(Date.now());
  const applyAnalyticsBaseParams = useApplyAnalyticsBaseParams({
    isWaitlistApplication,
    isValidatedFreeCoupon,
    formValues,
    couponValidationStatus,
    mode,
    selectedApplicationMode,
    inAppBrowserName,
    selectedScheduleItem,
  });

  const goToStep = useCallback(
    (stepKey: FlowStepKey) => {
      const nextIndex = flowSteps.indexOf(stepKey);
      if (nextIndex >= 0) {
        setCurrentStepIndex(nextIndex);
      }
    },
    [flowSteps]
  );

  const goToStepAfter = useCallback(
    (stepKey: FlowStepKey) => {
      const currentIndex = flowSteps.indexOf(stepKey);
      if (currentIndex >= 0) {
        setCurrentStepIndex(Math.min(currentIndex + 1, flowSteps.length - 1));
      }
    },
    [flowSteps]
  );

  const buildStepAnalyticsParams = useCallback(
    (stepKey = currentStepKey, stepIndex = displayStep) => ({
      ...applyAnalyticsBaseParams,
      step_key: stepKey,
      step_name: getStepAnalyticsName(stepKey),
      step_index: stepIndex,
      step_total: totalSteps,
      step_progress_percent: Math.round((stepIndex / totalSteps) * 100),
      elapsed_seconds: Math.round((Date.now() - flowStartedAtMsRef.current) / 1000),
    }),
    [applyAnalyticsBaseParams, currentStepKey, displayStep, totalSteps]
  );

  const trackApplyAnalyticsEvent = useCallback((
    eventName: string,
    params?: Record<string, unknown>
  ) => {
    trackGAEvent(eventName, {
      ...applyAnalyticsBaseParams,
      ...params,
    });
  }, [applyAnalyticsBaseParams]);

  useEffect(() => {
    if (flowOpenTrackedRef.current) {
      return;
    }

    flowOpenTrackedRef.current = true;
    trackApplyAnalyticsEvent("dn_apply_flow_open", {
      step_key: currentStepKey,
      step_index: displayStep,
      step_total: totalSteps,
    });
  }, [currentStepKey, displayStep, totalSteps, trackApplyAnalyticsEvent]);

  useEffect(() => {
    const signature = [
      currentStepKey,
      displayStep,
      totalSteps,
      applyAnalyticsBaseParams.flow_type,
      applyAnalyticsBaseParams.application_mode,
    ].join(":");

    if (lastStepViewSignatureRef.current === signature) {
      return;
    }

    lastStepViewSignatureRef.current = signature;
    trackGAEvent("dn_apply_step_view", buildStepAnalyticsParams());
  }, [
    applyAnalyticsBaseParams,
    buildStepAnalyticsParams,
    currentStepKey,
    displayStep,
    totalSteps,
  ]);

  useEffect(() => {
    if (!formValues.photo) {
      setPhotoPreviewUrl("");
      return;
    }

    const previewUrl = URL.createObjectURL(formValues.photo);
    setPhotoPreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [formValues.photo]);

  useEffect(() => {
    if (!isValidatedFreeCoupon) {
      setFreeCouponNoticeAgreed(false);
    }
  }, [isValidatedFreeCoupon]);

  useEffect(() => {
    if (!initialCouponCodeSuffix) {
      return;
    }

    setFormValues((current) => {
      if (
        current.couponCode === initialCouponCodeSuffix &&
        current.hasCoupon === true
      ) {
        return current;
      }

      return {
        ...current,
        hasCoupon: true,
        couponCode: initialCouponCodeSuffix,
      };
    });
  }, [initialCouponCodeSuffix]);

  useEffect(() => {
    if (
      !initialCouponCodeSuffix ||
      couponScheduleLookupCode === initialCouponCodeSuffix ||
      isLoadingSchedules ||
      scheduleData.length === 0
    ) {
      return;
    }

    setCouponScheduleLookupCode(initialCouponCodeSuffix);

    requestCouponScheduleLookup(buildDayNammeCouponCode(initialCouponCodeSuffix))
      .then((result) => {
        const targetStaffScheduleIds = getCouponTargetScheduleIds(result);

        if (targetStaffScheduleIds.length === 0) {
          return;
        }

        setScheduleLimitedCoupon(result);
        const targetSchedule = scheduleData.find(
          (schedule) => targetStaffScheduleIds.includes(schedule.staffScheduleId)
        );

        if (!targetSchedule) {
          return;
        }

        const targetScheduleLabel = getDayNammeScheduleLabel(targetSchedule);

        setFormValues((current) => {
          if (
            current.staffScheduleId &&
            !targetStaffScheduleIds.includes(current.staffScheduleId)
          ) {
            return current;
          }

          return {
            ...current,
            hasCoupon: true,
            couponCode: initialCouponCodeSuffix,
            schedule: targetScheduleLabel,
            staffScheduleId: targetSchedule.staffScheduleId,
            birthYear: isDayNammeBirthYearAllowed(current.birthYear, targetSchedule)
              ? current.birthYear
              : "",
          };
        });
        setValidatedCoupon(null);
        setCouponValidationStatus("idle");
      })
      .catch((error) => {
        console.warn("[day-nammae coupon schedule lookup failed]", error);
      });
  }, [
    couponScheduleLookupCode,
    initialCouponCodeSuffix,
    isLoadingSchedules,
    scheduleData,
  ]);

  const closeFlow = () => {
    if (mode === "page") {
      router.push("/offline/11namme");
      return;
    }

    onClose?.();
  };

  const resetFlow = () => {
    submissionRef.current = null;
    setHasReferralCode(false);
    setReferralCode("");
    setReferralCheck({ key: "", status: "idle", message: "" });
    flowStartedAtMsRef.current = Date.now();
    flowOpenTrackedRef.current = false;
    lastStepViewSignatureRef.current = "";
    setSubmitState(INITIAL_SUBMIT_STATE);
    setPhoneDraft(null);
    setCurrentStepIndex(0);
    setFormValues(initialFormValues);
    setAgreements([false, false, false]);
    setFreeCouponNoticeAgreed(false);
    setShowFieldErrors(false);
    setFormError("");
    setPhotoNotice("");
    setCouponValidationStatus("idle");
    setValidatedCoupon(null);
    setScheduleLimitedCoupon(null);
    setWaitlistModalSchedule(null);
    setApplicationBlockedCode(null);
    setConfirmedWaitlistSchedule("");
  };

  const handlePhoneChange = (phone: string) => {
    setFormValues((current) => ({ ...current, phone }));
    setPhoneDraft(null);
    setFormError("");
  };

  const handleValueChange =
    (
      field:
        | "name"
        | "birthYear"
        | "height"
        | "traits"
        | "acquisitionChannelOther"
    ) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      let nextValue = event.target.value;
      if (field === "height") nextValue = nextValue.replace(/\D/g, "").slice(0, 3);
      setFormValues((current) => ({ ...current, [field]: nextValue }));
      setFormError("");
    };

  const handleAcquisitionChannelSelect = (channel: string) => {
    if (channel !== "지인 추천" && hasReferralCode) {
      setFormError("추천 할인 사용을 선택하셨습니다. 아래에서 ‘추천 할인 해제’를 누른 뒤 유입경로를 변경해 주세요.");
      return;
    }
    setFormValues((current) => ({
      ...current,
      acquisitionChannel: channel,
      acquisitionChannelOther:
        channel === "기타" ? current.acquisitionChannelOther : "",
    }));
    setFormError("");
    setApplicationBlockedCode(null);
  };

  const handlePhotoChange = usePhotoChangeHandler({
    setPhotoNotice,
    setFormError,
    setFormValues,
    setIsOptimizingPhoto,
    inAppBrowserName,
  });

  const handleGenderSelect = (gender: "남" | "여") => {
    setFormValues((current) => {
      const currentSchedule = scheduleData.find(
        (schedule) =>
          current.staffScheduleId
            ? schedule.staffScheduleId === current.staffScheduleId
            : getDayNammeScheduleLabel(schedule) === current.schedule
      );
      const nextSchedule =
        currentSchedule && !isDayNammeScheduleSelectable(currentSchedule, gender)
          ? ""
          : current.schedule;
      const nextStaffScheduleId = nextSchedule ? current.staffScheduleId : "";
      const shouldClearCoupon =
        Boolean(current.schedule) && !nextSchedule && !isScheduleLimitedCouponMode;
      return {
        ...current,
        gender,
        schedule: nextSchedule,
        staffScheduleId: nextStaffScheduleId,
        couponCode: shouldClearCoupon ? "" : current.couponCode,
      };
    });
    if (validatedCoupon) {
      setValidatedCoupon(null);
      setCouponValidationStatus("idle");
      setFreeCouponNoticeAgreed(false);
    }
    setFormError(
      isScheduleLimitedCouponMode &&
        scheduleLimitedTargetIds.length > 0 &&
        !scheduleData.some(
          (schedule) =>
            scheduleLimitedTargetIds.includes(schedule.staffScheduleId) &&
            isDayNammeScheduleSelectable(schedule, gender)
        )
        ? "선택한 성별로 신청 가능한 쿠폰 대상 회차가 없습니다."
        : ""
    );
    setShowFieldErrors(false);
    setWaitlistModalSchedule(null);
    setConfirmedWaitlistSchedule("");
    goToStep(isScheduleLimitedCouponMode ? "coupon_code" : "schedule");
  };

  const {
    validateCouponForSchedule,
    handleCouponChoice,
    handleCouponCodeChange,
    handleValidateCoupon,
    handleMoveToCouponTargetSchedule,
  } = useCouponHandlers({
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
  });

  const handleScheduleSelect = async (schedule: ScheduleItem) => {
    const scheduleLabel = getDayNammeScheduleLabel(schedule);

    setFormValues((current) => ({
      ...current,
      schedule: scheduleLabel,
      staffScheduleId: schedule.staffScheduleId,
      birthYear: isDayNammeBirthYearAllowed(current.birthYear, schedule)
        ? current.birthYear
        : "",
    }));
    setValidatedCoupon(null);
    setCouponValidationStatus(formValues.couponCode ? "idle" : "invalid");
    setFreeCouponNoticeAgreed(false);
    setFormError("");
    setShowFieldErrors(false);
    setConfirmedWaitlistSchedule("");

    if (
      getDayNammeScheduleApplicationMode(schedule, formValues.gender) ===
      "waitlist_alert"
    ) {
      setWaitlistModalSchedule(schedule);
      return;
    }

    if (isScheduleLimitedCouponMode) {
      const isValidForSchedule = await validateCouponForSchedule(schedule);
      if (!isValidForSchedule) return;
      goToStepAfter("schedule");
      return;
    }

    goToStep(shouldShowCouponChoiceStep ? "coupon_choice" : "profile");
  };

  const handleWaitlistConfirm = () => {
    if (waitlistModalSchedule) {
      setConfirmedWaitlistSchedule(
        getDayNammeScheduleLabel(waitlistModalSchedule)
      );
    }
    setWaitlistModalSchedule(null);
    goToStep("waitlist_contact");
  };

  const handleBirthYearSelect = (year: string) => {
    setFormValues((current) => ({ ...current, birthYear: year }));
  };

  const handleAgreementChange = (index: number) => (agreed: boolean) => {
    setAgreements((current) => {
      const next = [...current];
      next[index] = agreed;
      return next;
    });
    trackApplyAnalyticsEvent("dn_apply_agreement_toggle", {
      ...buildStepAnalyticsParams(getAgreementStepKey(index)),
      agreement_checked: agreed ? "true" : "false",
    });
  };

  const canProceed = (() => {
    switch (currentStepKey) {
      case "gender":
        return formValues.gender !== "";
      case "schedule":
        return (
          formValues.schedule !== "" &&
          (!isWaitlistApplication ||
            confirmedWaitlistSchedule === formValues.schedule)
        );
      case "waitlist_contact":
        return (
          formValues.name.trim() !== "" &&
          !phoneError(formValues.phone)
        );
      case "coupon_choice":
        return formValues.hasCoupon !== null;
      case "coupon_code":
        if (isScheduleLimitedCouponMode && !formValues.staffScheduleId) {
          return (
            couponValidationStatus === "valid" &&
            scheduleLimitedTargetIds.length > 0 &&
            normalizeDayNammeCouponCode(formValues.couponCode).length ===
              DAY_NAMMAE_COUPON_CODE_SUFFIX_LENGTH
          );
        }
        return (
          couponValidationStatus === "valid" &&
          Boolean(validatedCoupon) &&
          validatedCoupon?.code ===
            buildDayNammeCouponCode(
              normalizeDayNammeCouponCode(formValues.couponCode)
            )
        );
      case "free_coupon_notice":
        return freeCouponNoticeAgreed;
      case "profile":
        return (
          (!hasReferralCode || (referralValid && !formValues.hasCoupon && formValues.acquisitionChannel === "지인 추천")) &&
          formValues.name.trim() !== "" &&
          formValues.birthYear !== "" &&
          isSelectedBirthYearAllowed &&
          formValues.height.trim() !== "" &&
          !phoneError(formValues.phone) &&
          formValues.traits.trim() !== "" &&
          formValues.acquisitionChannel !== "" &&
          (formValues.acquisitionChannel !== "기타" ||
            formValues.acquisitionChannelOther.trim() !== "")
        );
      case "photo":
        return formValues.photo !== null && !isOptimizingPhoto;
      case "approval":
        return agreements[0];
      case "marketing":
        return agreements[1];
      case "notice":
        return agreements[2] && phoneDraft === null && !phoneError(formValues.phone) &&
          (!hasReferralCode || referralValid);
      default:
        return false;
    }
  })();

  const handleSubmit = useApplySubmit({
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
  });

  const handleNext = useNextStepHandler({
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
  });

  const handleBack = () => {
    setPhoneDraft(null);
    if (currentStepIndex === 0) {
      closeFlow();
      return;
    }

    setCurrentStepIndex(Math.max(0, currentStepIndex - 1));
    setFormError("");
  };

  if (
    submitState.status === "success" &&
    submitState.applicationMode === "waitlist_alert"
  ) {
    return renderWaitlistSuccessScreen({
      tr,
      mode,
      totalSteps,
      formValues,
      submitState,
      resetFlow,
    });
  }

  if (submitState.status === "success" && !submitState.checkout) {
    return renderFreeCouponSuccessScreen({
      tr,
      mode,
      totalSteps,
      formValues,
      submitState,
      validatedCoupon,
      resetFlow,
    });
  }

  if (submitState.status === "success" && submitState.checkout) {
    const checkout = submitState.checkout;

    return renderCheckoutScreen({
      tr,
      mode,
      totalSteps,
      formValues,
      trackApplyAnalyticsEvent,
      resetFlow,
      checkout,
    });
  }

  const stepConfig = STEP_CONFIG[currentStepKey];

  return (
    <ApplyStepShell
      mode={mode}
      currentStep={displayStep}
      totalSteps={totalSteps}
      title={tr(stepConfig.title)}
      description={tr(stepConfig.description)}
      canProceed={
        currentStepKey === "profile" || currentStepKey === "waitlist_contact"
          ? true
          : canProceed
      }
      isSubmitting={submitState.status === "submitting"}
      isLastStep={isLastStep}
      confirmPhone={currentStepKey === "notice"}
      onNext={handleNext}
      onBack={handleBack}
    >
      {inAppBrowserName && (
        <div className="mb-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-4 text-sm text-amber-100">
          <p className="font-semibold text-amber-200">
            {getInAppBrowserLabel(inAppBrowserName)}{" "}{tr("앱 안 브라우저를 사용 중입니다.")}
          </p>
          <p className="mt-2 leading-relaxed text-amber-50/90">
            {tr("사진 업로드가 중간에 끊길 수 있어요. 가능하면 우측 상단 메뉴에서 외부 브라우저로 열어 진행해주세요.")}
          </p>
        </div>
      )}

      {formError && (
        <div role="alert" className="mb-4 break-words rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {tr(formError)}
        </div>
      )}

      {currentStepKey === "photo" && photoNotice && (
        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {tr(photoNotice)}
        </div>
      )}

      {submitState.status === "error" && (
        <div role="alert" className="mb-4 break-words rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {tr(submitState.message)}
          <p className="mt-2">{tr("입력한 내용과 사진은 이 화면에 유지됩니다. 연결을 확인한 뒤 같은 화면에서 다시 시도해 주세요. 접수 여부가 불확실하면 새 신청을 만들지 말고 채널톡으로 문의해 주세요.")}</p>
        </div>
      )}

      {isLastStep && submitState.status === "submitting" && (
        <div className="mb-4 rounded-2xl border border-[#FF6B9F]/30 bg-[#FF6B9F]/10 px-4 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/25 border-t-[#FF6B9F]" />
            <div>
              <p className="text-sm font-semibold">
                {tr(submitState.message) || (isWaitlistApplication
                  ? tr("알림신청을 접수하고 있어요")
                  : submitState.applicationSubmitted
                    ? tr("쿠폰을 처리하고 있어요")
                    : tr("신청서를 접수하고 있어요"))}
              </p>
              <p className="mt-1 text-xs text-white/65">
                {isWaitlistApplication
                  ? tr("완료되면 알림신청 완료 화면으로 이동합니다.")
                  : isValidatedFreeCoupon
                    ? tr("완료되면 무료초대 신청 접수 화면으로 이동합니다.")
                    : tr("완료되면 바로 결제 단계로 넘어갑니다.")}
              </p>
            </div>
          </div>
        </div>
      )}

      {currentStepKey === "coupon_choice" && (
        <StepCouponChoice
          hasCoupon={formValues.hasCoupon}
          onSelect={handleCouponChoice}
        />
      )}

      {currentStepKey === "coupon_code" && (
        <>
          <StepCouponCode
            couponCode={formValues.couponCode}
            validationStatus={couponValidationStatus}
            validatedCoupon={validatedCoupon}
            scheduleLimitedCoupon={scheduleLimitedCoupon}
            targetScheduleAction={
              scheduleLimitedCoupon && scheduleLimitedTargetIds.length > 0
                ? {
                    label: "쿠폰 대상 회차로 이동",
                    onClick: handleMoveToCouponTargetSchedule,
                  }
                : null
            }
            onCodeChange={handleCouponCodeChange}
            onValidate={handleValidateCoupon}
          />

          {couponValidationStatus === "valid" && validatedCoupon && (
            <div className="mt-4 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-4 text-sm leading-relaxed text-amber-100">
              <p className="font-semibold">{tr("신청 완료 전 꼭 확인해주세요.")}</p>
              <p className="mt-2">
                {tr("`신청 완료` 버튼을 누르면 이 쿠폰은 바로 사용 처리됩니다.")}
              </p>
              <p className="mt-1">
                {tr("사용 처리 후에는 이전 단계로 돌아가 쿠폰을 다시 수정할 수 없습니다.")}
              </p>
            </div>
          )}
        </>
      )}

      {currentStepKey === "free_coupon_notice" && (
        <StepAgreement
          section={DAY_NAMMAE_FREE_COUPON_NOTICE_SECTION}
          agreed={freeCouponNoticeAgreed}
          onAgreeChange={(agreed) => {
            setFreeCouponNoticeAgreed(agreed);
            trackApplyAnalyticsEvent("dn_apply_agreement_toggle", {
              ...buildStepAnalyticsParams("free_coupon_notice"),
              agreement_checked: agreed ? "true" : "false",
            });
          }}
        />
      )}

      {currentStepKey === "gender" && (
        <StepGender gender={formValues.gender} onSelect={handleGenderSelect} />
      )}

      {currentStepKey === "schedule" && (
        <StepSchedule
          scheduleData={scheduleData}
          isLoading={isLoadingSchedules}
          gender={formValues.gender}
          selectedSchedule={formValues.schedule}
          allowedScheduleIds={
            isScheduleLimitedCouponMode ? scheduleLimitedTargetIds : []
          }
          targetScheduleLabel={scheduleLimitedTargetLabel}
          onSelect={handleScheduleSelect}
        />
      )}

      {currentStepKey === "waitlist_contact" && (
        <StepWaitlistContact
          formValues={formValues}
          onValueChange={handleValueChange}
          onPhoneChange={handlePhoneChange}
          showErrors={showFieldErrors}
        />
      )}

      {currentStepKey === "profile" && (
        <>
        <StepProfile
          formValues={formValues}
          onValueChange={handleValueChange}
          onPhoneChange={handlePhoneChange}
          onAcquisitionChannelSelect={handleAcquisitionChannelSelect}
          onBirthYearSelect={handleBirthYearSelect}
          birthYears={selectedBirthYears}
          ageRangeLabel={selectedAgeRangeLabel}
          showErrors={showFieldErrors}
        />
        {formValues.acquisitionChannel === "지인 추천" && renderReferralCodeFields({
          tr,
          formValues,
          hasReferralCode,
          setHasReferralCode,
          setFormError,
          referralValid,
          referralCode,
          setReferralCode,
          referralMessage,
          referralInputError,
          setReferralCheck,
          setReferralRetry,
        })}
        </>
      )}

      {currentStepKey === "photo" && (
        <StepPhoto
          photoPreviewUrl={photoPreviewUrl}
          isOptimizing={isOptimizingPhoto}
          onPhotoChange={handlePhotoChange}
        />
      )}

      {currentStepKey === "approval" && (
        <StepAgreement
          section={DAY_NAMMAE_NOTICE_SECTIONS[0]}
          agreed={agreements[0]}
          onAgreeChange={handleAgreementChange(0)}
        />
      )}

      {currentStepKey === "marketing" && (
        <StepAgreement
          section={DAY_NAMMAE_NOTICE_SECTIONS[1]}
          agreed={agreements[1]}
          onAgreeChange={handleAgreementChange(1)}
        />
      )}

      {currentStepKey === "notice" && (
        <>
          <StepAgreement
            section={DAY_NAMMAE_NOTICE_SECTIONS[2]}
            agreed={agreements[2]}
            onAgreeChange={handleAgreementChange(2)}
          />
          <PhoneConfirmation
            phone={formValues.phone}
            draft={phoneDraft}
            setDraft={setPhoneDraft}
            onSave={handlePhoneChange}
            locked={submitState.status === "submitting" || submitState.applicationSubmitted}
          />
          {hasReferralCode && !referralValid && phoneDraft === null && (
            <div className="mt-3 text-sm text-amber-200">
              <p role="status">{tr(referralMessage)}</p>
              {referralCheck.key === referralKey && referralCheck.status === "invalid" && (
                <button type="button" className="min-h-11 underline" onClick={() => goToStep("profile")}>
                  {tr("추천 코드 확인하기")}
                </button>
              )}
            </div>
          )}
        </>
      )}

      {waitlistModalSchedule && (
        <WaitlistConfirmModal
          scheduleLabel={getDayNammeScheduleLabel(waitlistModalSchedule)}
          onClose={() => setWaitlistModalSchedule(null)}
          onConfirm={handleWaitlistConfirm}
        />
      )}

      {applicationBlockedCode && (
        <ApplicationBlockedModal
          code={applicationBlockedCode}
          onClose={() => setApplicationBlockedCode(null)}
        />
      )}
    </ApplyStepShell>
  );
}
