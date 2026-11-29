import {
  WAITLIST_ALERT_ALREADY_APPROVED_CODE,
} from "@/features/day-nammae/waitlistAlertErrors";
import {
  type DayNammaeApplicationErrorCode,
} from "@/features/day-nammae/applicationCutoff";
import {
  CouponValidationResult,
  DayNammeApplicationMode,
  ScheduleItem,
} from "@/features/day-nammae/types";

export interface InvalidFieldTarget {
  selector: string;
  message: string;
}

export type ApplyFlowMode = "modal" | "page";

export type CouponValidationStatus = "idle" | "validating" | "valid" | "invalid";

export interface LoveBuddiesApplyFlowProps {
  mode: ApplyFlowMode;
  scheduleData: ScheduleItem[];
  isLoadingSchedules: boolean;
  initialCouponCode?: string;
  initialReferralCode?: string;
  onClose?: () => void;
}

export interface CheckoutState {
  url: string;
  buttonLabel: string;
  value: number;
  originalPrice: number;
  finalPrice: number;
  couponLabel: string;
  isDiscounted: boolean;
  metaCheckoutEventId: string;
}

export interface SubmitState {
  status: "idle" | "submitting" | "success" | "error";
  message: string;
  checkout: CheckoutState | null;
  applicationSubmitted: boolean;
  applicationMode: DayNammeApplicationMode | null;
}

export interface SubmitResponseMeta {
  requestId: string;
  clientRequestId: string;
  userMessage: string;
  errorCode: SubmitFailureCode | "";
  responseStatus: number;
  responseContentType: string;
  responseTextSnippet: string;
  responseUrl: string;
  parseError: string;
}

export type SubmitFailureKind = "abort" | "timeout" | "network" | "unknown";

export interface SubmitTransportContext {
  attemptCount: number;
  attemptDurationMs: number;
  failureKind: SubmitFailureKind;
  errorName: string;
  errorMessage: string;
  retryAttempted: boolean;
  retryEligible: boolean;
  inAppBrowserName: string;
  onLine: string;
  visibilityState: string;
  connectionType: string;
  connectionEffectiveType: string;
  connectionRtt: string;
  connectionDownlink: string;
  connectionSaveData: string;
}

export type FlowStepKey =
  | "gender"
  | "schedule"
  | "waitlist_contact"
  | "coupon_choice"
  | "coupon_code"
  | "free_coupon_notice"
  | "profile"
  | "photo"
  | "approval"
  | "marketing"
  | "notice";

export type CouponScheduleLookupResult = Partial<CouponValidationResult> & {
  valid?: boolean;
  reason?: string;
};

export type SubmitFailureCode = DayNammaeApplicationErrorCode | "REFERRAL_REJECTED"
  | typeof WAITLIST_ALERT_ALREADY_APPROVED_CODE;
