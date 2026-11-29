import { getDayNammeScheduleLabel } from "@/features/day-nammae/schedule";
import { ScheduleItem } from "@/features/day-nammae/types";
import type { FlowStepKey } from "./types";

export function trackEvent(eventName: string, params?: Record<string, unknown>) {
  void eventName;
  void params;
}

export function toAnalyticsBoolean(value: boolean | null) {
  if (value === null) {
    return "unset";
  }

  return value ? "true" : "false";
}

export function getStepAnalyticsName(stepKey: FlowStepKey) {
  switch (stepKey) {
    case "gender":
      return "성별 선택";
    case "schedule":
      return "일정 선택";
    case "waitlist_contact":
      return "알림 신청 연락처";
    case "coupon_choice":
      return "쿠폰 사용 여부";
    case "coupon_code":
      return "쿠폰 확인";
    case "free_coupon_notice":
      return "무료초대 안내 동의";
    case "profile":
      return "프로필 입력";
    case "photo":
      return "사진 업로드";
    case "approval":
      return "참가 승인 안내 동의";
    case "marketing":
      return "마케팅 정보 수신 동의";
    case "notice":
      return "유의사항 동의";
    default:
      return "알 수 없음";
  }
}

export function getScheduleAnalyticsParams(schedule: ScheduleItem | null) {
  if (!schedule) {
    return {
      schedule_id: "unselected",
      schedule_label: "unselected",
      schedule_status: "unselected",
      schedule_capacity_bucket: "unselected",
      waitlist_available: "unset",
      schedule_applicants_total: 0,
      schedule_remaining_total: 0,
    };
  }

  const remainingTotal = Math.max(
    0,
    schedule.maxCapacity - schedule.applicants.total
  );
  const capacityRatio =
    schedule.maxCapacity > 0 ? schedule.applicants.total / schedule.maxCapacity : 0;
  const scheduleCapacityBucket =
    schedule.status === "전체마감"
      ? "closed"
      : capacityRatio >= 0.9
        ? "90_100"
        : capacityRatio >= 0.75
          ? "75_90"
          : capacityRatio >= 0.5
            ? "50_75"
            : "under_50";

  return {
    schedule_id: schedule.staffScheduleId || "unknown",
    schedule_label: getDayNammeScheduleLabel(schedule),
    schedule_status: schedule.status || "unknown",
    schedule_capacity_bucket: scheduleCapacityBucket,
    waitlist_available:
      schedule.waitlistAvailable.female || schedule.waitlistAvailable.male
        ? "true"
        : "false",
    schedule_applicants_total: schedule.applicants.total,
    schedule_remaining_total: remainingTotal,
  };
}

export function getAgreementStepKey(index: number): FlowStepKey {
  return index === 0 ? "approval" : index === 1 ? "marketing" : "notice";
}

export function getBlockingReason(stepKey: FlowStepKey) {
  switch (stepKey) {
    case "gender":
      return "missing_gender";
    case "schedule":
      return "missing_or_unconfirmed_schedule";
    case "waitlist_contact":
      return "missing_waitlist_contact";
    case "coupon_choice":
      return "missing_coupon_choice";
    case "coupon_code":
      return "coupon_not_validated";
    case "free_coupon_notice":
      return "free_coupon_notice_required";
    case "profile":
      return "missing_profile_fields";
    case "photo":
      return "missing_or_processing_photo";
    case "approval":
      return "approval_required";
    case "marketing":
      return "marketing_required";
    case "notice":
      return "notice_required";
    default:
      return "unknown";
  }
}
