import { DayNammeFormValues } from "@/features/day-nammae/types";
import type { SubmitState } from "./types";

export const MAX_PHOTO_FILE_SIZE_BYTES = 4 * 1024 * 1024;

export const MAX_PHOTO_FILE_SIZE_LABEL = "4MB";

export const MAX_PHOTO_DIMENSION = 1600;

export const IN_APP_BROWSER_UPLOAD_MAX_FILE_SIZE_BYTES = 1536 * 1024;

export const IN_APP_BROWSER_UPLOAD_MAX_FILE_SIZE_LABEL = "1.5MB";

export const IN_APP_BROWSER_MAX_PHOTO_DIMENSION = 1280;

export const INITIAL_PHOTO_JPEG_QUALITY = 0.82;

export const MIN_PHOTO_JPEG_QUALITY = 0.56;

export const SUBMIT_NETWORK_RETRY_DELAY_MS = 700;

export const SUBMIT_IN_APP_BROWSER_NETWORK_RETRY_WINDOW_MS = 10000;

export const SUBMIT_RETRYABLE_HTTP_STATUSES = new Set([500, 502, 503, 504]);

export const HEIC_HEIF_MIME_TYPES = new Set([
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
]);

export const HEIC_HEIF_FILE_PATTERN = /\.(heic|heif)$/i;

export const IN_APP_BROWSER_PATTERNS: Array<[string, RegExp]> = [
  ["instagram", /Instagram/i],
  ["facebook", /FBAN|FBAV|FB_IAB|FB4A|FBIOS/i],
  ["kakao", /KAKAOTALK/i],
  ["naver", /NAVER/i],
  ["line", /Line\//i],
];

export const BASE_PRICE = 35000;

export const DEFAULT_NORMAL_BOOKING_URL =
  "https://booking.naver.com/booking/12/bizes/1378688/items/6629371";

export const DEFAULT_TEN_PERCENT_BOOKING_URL =
  "https://booking.naver.com/booking/12/bizes/1378688/items/7553785";

export const DEFAULT_THIRTY_PERCENT_BOOKING_URL =
  "https://booking.naver.com/booking/12/bizes/1378688/items/7577876";

export const DEFAULT_FIFTY_PERCENT_BOOKING_URL =
  "https://booking.naver.com/booking/12/bizes/1378688/items/7553757";

export const DEFAULT_SUBMIT_ERROR_MESSAGE =
  "신청서 제출 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요. 문제가 계속되면 채널톡으로 문의해주세요.";

export const DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE =
  "쿠폰 검증 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";

export const DEFAULT_COUPON_USE_ERROR_MESSAGE =
  "신청서는 접수되었습니다. 쿠폰 적용 결과를 다시 확인해 주세요. 문제가 계속되면 채널톡으로 문의해주세요.";

export const DEFAULT_WAITLIST_SUBMIT_SUCCESS_MESSAGE =
  "알림신청이 완료되었습니다. 신청 가능한 자리가 생기면 다시 안내드릴게요.";

export const COUPON_VALIDATE_DELAY_MS = 700;

export const INITIAL_FORM_VALUES: DayNammeFormValues = {
  gender: "",
  schedule: "",
  staffScheduleId: "",
  name: "",
  birthYear: "",
  height: "",
  phone: "",
  traits: "",
  acquisitionChannel: "",
  acquisitionChannelOther: "",
  photo: null,
  hasCoupon: null,
  couponCode: "",
};

export function createInitialFormValues(initialCouponCode = ""): DayNammeFormValues {
  if (!initialCouponCode) {
    return { ...INITIAL_FORM_VALUES, hasCoupon: false };
  }

  return {
    ...INITIAL_FORM_VALUES,
    hasCoupon: true,
    couponCode: initialCouponCode,
  };
}

export const INITIAL_SUBMIT_STATE: SubmitState = {
  status: "idle",
  message: "",
  checkout: null,
  applicationSubmitted: false,
  applicationMode: null,
};
