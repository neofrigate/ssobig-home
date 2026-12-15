import { phoneError } from "@/features/day-nammae/phone";
import { DayNammeFormValues } from "@/features/day-nammae/types";
import type { InvalidFieldTarget, FlowStepKey } from "./types";

export const WAITLIST_ALERT_FLOW_STEPS: FlowStepKey[] = [
  "gender",
  "schedule",
  "waitlist_contact",
];

export function getNormalFlowSteps(
  hasCoupon: boolean | null,
  isFreeCoupon: boolean,
  isScheduleLimitedCouponMode: boolean,
  shouldShowCouponChoiceStep: boolean
): FlowStepKey[] {
  if (hasCoupon === true && isScheduleLimitedCouponMode) {
    return [
      "gender",
      "coupon_code",
      "schedule",
      ...(isFreeCoupon ? ["free_coupon_notice" as const] : []),
      "profile",
      "photo",
      "approval",
      "marketing",
      "notice",
    ];
  }

  return [
    "gender",
    "schedule",
    ...(shouldShowCouponChoiceStep ? ["coupon_choice" as const] : []),
    ...(hasCoupon === true ? ["coupon_code" as const] : []),
    ...(hasCoupon === true && isFreeCoupon
      ? ["free_coupon_notice" as const]
      : []),
    "profile",
    "photo",
    "approval",
    "marketing",
    "notice",
  ];
}

export function getFirstProfileInvalidField(
  formValues: DayNammeFormValues,
  isSelectedBirthYearAllowed: boolean
): InvalidFieldTarget | null {
  if (!formValues.name.trim()) {
    return {
      selector: '[name="day_nammae_name"]',
      message: "이름을 입력해주세요.",
    };
  }

  if (!formValues.birthYear || !isSelectedBirthYearAllowed) {
    return {
      selector: '[data-day-nammae-field="birthYear"]',
      message: isSelectedBirthYearAllowed
        ? "출생연도를 선택해주세요."
        : "선택한 회차의 참가 가능 연령에 맞는 출생연도를 선택해주세요.",
    };
  }

  if (!formValues.height.trim()) {
    return {
      selector: '[name="day_nammae_height"]',
      message: "키를 입력해주세요.",
    };
  }

  const phoneMessage = phoneError(formValues.phone);
  if (phoneMessage) {
    return {
      selector: '[name="day_nammae_phone"]',
      message: phoneMessage,
    };
  }

  if (!formValues.traits.trim()) {
    return {
      selector: '[name="day_nammae_traits"]',
      message: "특징을 작성해주세요.",
    };
  }

  if (!formValues.acquisitionChannel) {
    return {
      selector: '[data-day-nammae-field="acquisitionChannel"]',
      message: "유입경로를 선택해주세요.",
    };
  }

  if (
    formValues.acquisitionChannel === "기타" &&
    !formValues.acquisitionChannelOther.trim()
  ) {
    return {
      selector: '[name="day_nammae_acquisition_channel_other"]',
      message: "기타 경로를 입력해주세요.",
    };
  }

  return null;
}

export function getFirstWaitlistContactInvalidField(
  formValues: DayNammeFormValues
): InvalidFieldTarget | null {
  if (!formValues.name.trim()) {
    return {
      selector: '[name="day_nammae_waitlist_name"]',
      message: "이름을 입력해주세요.",
    };
  }

  const phoneMessage = phoneError(formValues.phone);
  if (phoneMessage) {
    return {
      selector: '[name="day_nammae_waitlist_phone"]',
      message: phoneMessage,
    };
  }

  return null;
}

export function scrollToInvalidField(selector: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) {
      return;
    }

    target.scrollIntoView({ behavior: "smooth", block: "center" });

    const focusTarget =
      target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
        ? target
        : target.querySelector<HTMLElement>("button, input, textarea");
    focusTarget?.focus({ preventScroll: true });
  });
}

export const STEP_CONFIG: Record<
  FlowStepKey,
  { title: string; description: string }
> = {
  gender: {
    title: "성별을 선택해주세요",
    description: "해당 성별 기준으로 일정 마감 여부가 달라집니다.",
  },
  schedule: {
    title: "일정을 선택해주세요",
    description: "참여하고 싶은 일정을 골라주세요.",
  },
  waitlist_contact: {
    title: "알림신청 정보를 입력해주세요",
    description: "이름과 전화번호만 남겨두시면 신청 가능한 자리가 생겼을 때 다시 안내드립니다.",
  },
  coupon_choice: {
    title: "쿠폰이 있으신가요?",
    description: "쿠폰이 있다면 결제 전에 할인 여부를 확인해드릴게요.",
  },
  coupon_code: {
    title: "쿠폰 번호를 입력해주세요",
    description: "쿠폰 확인이 완료되면 할인 결제 링크로 안내됩니다.",
  },
  free_coupon_notice: {
    title: "무료초대 안내를 확인해주세요",
    description: "무료 초대권 신청 전 노쇼 및 불참 고지 기준을 확인합니다.",
  },
  profile: {
    title: "신청서를 작성해주세요",
    description: "프로필 정보를 입력해주세요.",
  },
  photo: {
    title: "사진을 등록해주세요",
    description: "본인의 매력이 잘 드러나는 사진 한 장을 올려주세요.",
  },
  approval: {
    title: "승인 기준을 확인해주세요",
    description: "신청 전 꼭 확인해야 하는 내용이에요.",
  },
  marketing: {
    title: "마케팅 동의를 확인해주세요",
    description: "촬영 및 콘텐츠 활용에 대한 안내예요.",
  },
  notice: {
    title: "주의 사항을 확인해주세요",
    description: "참여 전 꼭 알아두셔야 할 사항이에요.",
  },
};
