export const DEFAULT_STORAGE_BUCKET = "day-nammae-profiles-private";
export const DAY_NAMMAE_SUPABASE_URL = "https://ferhwwjztseoegaizsko.supabase.co";
export const DEFAULT_WAITLIST_ALERT_API_URL =
  "https://ferhwwjztseoegaizsko.supabase.co/functions/v1/ssobig-meeting-manage/public/day-nammae-waitlist-alert";
export const DEFAULT_CLIENT_ERROR_MESSAGE =
  "신청서 제출 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요. 문제가 계속되면 채널톡으로 문의해주세요.";
export const WAITLIST_ALERT_UNAVAILABLE_MESSAGE =
  "대기 알림 신청이 마감된 일정이에요. 새로고침 후 다른 회차를 선택해주세요.";
export const WAITLIST_ALERT_UNAVAILABLE_EDGE_MESSAGE =
  "waitlist alert is not available for this schedule";
export const UNSUPPORTED_HEIC_PHOTO_ERROR_MESSAGE =
  "HEIC/HEIF 사진은 자동 변환에 실패해 업로드할 수 없습니다. 사진 앱에서 JPG로 저장한 뒤 다시 시도해주세요.";
export const HEIC_HEIF_MIME_TYPES = new Set([
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
]);
export const HEIC_HEIF_FILE_PATTERN = /\.(heic|heif)$/i;
export const STORAGE_ERROR_BODY_PREVIEW_LIMIT = 2000;
export const DAY_NAMMAE_AGE_RANGES: Record<string, { min: number; max: number }> = {
  "20_35": { min: 20, max: 35 },
  "20_30": { min: 20, max: 30 },
  "25_35": { min: 25, max: 35 },
  "30_39": { min: 30, max: 39 },
};
export const ACQUISITION_CHANNEL_OPTIONS = new Set([
  "공식 인스타그램",
  "광고",
  "지인 추천",
  "블로그·카페",
  "재참여",
  "기타",
]);
