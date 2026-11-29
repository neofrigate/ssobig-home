import {
  WAITLIST_ALERT_ALREADY_APPROVED_EDGE_MESSAGE,
  WAITLIST_ALERT_ALREADY_APPROVED_MESSAGE,
} from "@/features/day-nammae/waitlistAlertErrors";
import {
  DAY_NAMMAE_APPLICATION_CLOSED_CODE,
  DAY_NAMMAE_APPLICATION_CLOSED_MESSAGE,
  DAY_NAMMAE_SCHEDULE_INVALID_MESSAGE,
  isDayNammaeApplicationErrorCode,
} from "@/features/day-nammae/applicationCutoff";
import { DayNammaeApplicationError } from "@/lib/day-nammae-apply/application-error";
import {
  DEFAULT_CLIENT_ERROR_MESSAGE,
  UNSUPPORTED_HEIC_PHOTO_ERROR_MESSAGE,
  WAITLIST_ALERT_UNAVAILABLE_EDGE_MESSAGE,
  WAITLIST_ALERT_UNAVAILABLE_MESSAGE,
} from "@/lib/day-nammae-apply/constants";

export async function parseEdgeFunctionResponse(response: Response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

export function isSafeClientErrorMessage(message: string) {
  return (
    message.endsWith("값이 비어 있습니다.") ||
    message === "업로드할 사진 파일이 필요합니다." ||
    message === "이미지 파일만 업로드할 수 있습니다." ||
    message === "유입경로를 선택해주세요." ||
    message === "기타 경로를 입력해주세요." ||
    message === WAITLIST_ALERT_UNAVAILABLE_MESSAGE ||
    message.startsWith("선택한 회차는 ") ||
    message === UNSUPPORTED_HEIC_PHOTO_ERROR_MESSAGE
  );
}

export function buildClientErrorMessage(requestId: string, safeMessage?: string) {
  if (safeMessage) {
    return safeMessage;
  }

  return `${DEFAULT_CLIENT_ERROR_MESSAGE} 문의 코드: ${requestId}`;
}

export function toObjectRecord(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function getEdgeErrorMessage(edgeBody: unknown) {
  if (typeof edgeBody === "string") {
    return edgeBody;
  }

  const edgeBodyRecord = toObjectRecord(edgeBody);
  const errorMessage =
    edgeBodyRecord?.error ?? edgeBodyRecord?.message ?? edgeBodyRecord?.reason;

  return typeof errorMessage === "string" ? errorMessage : "";
}

export function summarizeEdgeResponse(edgeBody: unknown) {
  const record = toObjectRecord(edgeBody);
  if (!record) {
    return {
      bodyType: typeof edgeBody,
      message: typeof edgeBody === "string" ? edgeBody.slice(0, 300) : "",
    };
  }

  const errorCode = record.errorCode ?? record.code;
  return {
    errorCode:
      typeof errorCode === "string" || typeof errorCode === "number"
        ? String(errorCode)
        : "",
    message: getEdgeErrorMessage(record).slice(0, 300),
    retryable: record.retryable === true,
    applicationSubmitted: record.applicationSubmitted === true,
    duplicate: record.duplicate === true,
  };
}

export function getDayNammaeApplicationEdgeError(edgeBody: unknown) {
  const edgeBodyRecord = toObjectRecord(edgeBody);
  const code = edgeBodyRecord?.code;
  if (!isDayNammaeApplicationErrorCode(code)) return null;

  const fallbackMessage =
    code === DAY_NAMMAE_APPLICATION_CLOSED_CODE
      ? DAY_NAMMAE_APPLICATION_CLOSED_MESSAGE
      : DAY_NAMMAE_SCHEDULE_INVALID_MESSAGE;
  const userMessage =
    typeof edgeBodyRecord?.userMessage === "string" &&
    edgeBodyRecord.userMessage.trim()
      ? edgeBodyRecord.userMessage.trim()
      : fallbackMessage;

  return new DayNammaeApplicationError(
    code,
    userMessage,
    code === DAY_NAMMAE_APPLICATION_CLOSED_CODE ? 409 : 400,
  );
}

export function getWaitlistAlertSafeClientMessage(edgeBody: unknown) {
  const edgeErrorMessage = getEdgeErrorMessage(edgeBody).trim().toLowerCase();

  if (edgeErrorMessage === WAITLIST_ALERT_UNAVAILABLE_EDGE_MESSAGE) {
    return WAITLIST_ALERT_UNAVAILABLE_MESSAGE;
  }

  if (edgeErrorMessage === WAITLIST_ALERT_ALREADY_APPROVED_EDGE_MESSAGE) {
    return WAITLIST_ALERT_ALREADY_APPROVED_MESSAGE;
  }

  return "";
}

export function getClientErrorStatus(status: number) {
  return status >= 400 && status < 500 ? status : 400;
}
