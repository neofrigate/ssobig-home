import {
  WAITLIST_ALERT_ALREADY_APPROVED_CODE,
} from "@/features/day-nammae/waitlistAlertErrors";
import { isDayNammaeApplicationErrorCode } from "@/features/day-nammae/applicationCutoff";
import { CouponUseResult } from "@/features/day-nammae/types";
import type {
  SubmitResponseMeta,
  SubmitFailureKind,
  SubmitTransportContext,
  SubmitFailureCode,
} from "./types";
import {
  SUBMIT_NETWORK_RETRY_DELAY_MS,
  SUBMIT_IN_APP_BROWSER_NETWORK_RETRY_WINDOW_MS,
  SUBMIT_RETRYABLE_HTTP_STATUSES,
  DEFAULT_SUBMIT_ERROR_MESSAGE,
  DEFAULT_COUPON_USE_ERROR_MESSAGE,
} from "./constants";
import { delay } from "./utils";
import { getCurrentInAppBrowserName, getInAppBrowserLabel } from "./in-app-browser";
import { buildPhotoTooLargeMessage } from "./photo";

export function buildSubmitErrorMessage(supportCode?: string) {
  if (!supportCode) {
    return DEFAULT_SUBMIT_ERROR_MESSAGE;
  }

  return `${DEFAULT_SUBMIT_ERROR_MESSAGE} 문의 코드: ${supportCode}`;
}

export function buildCouponUseErrorMessage(reason = "") {
  if (!reason) {
    return DEFAULT_COUPON_USE_ERROR_MESSAGE;
  }

  return `${DEFAULT_COUPON_USE_ERROR_MESSAGE} 사유: ${reason}`;
}

export function buildTransportFailureMessage(
  supportCode: string,
  failureKind: SubmitFailureKind,
  inAppBrowserName: string
) {
  const guidance = inAppBrowserName
    ? `${getInAppBrowserLabel(inAppBrowserName)} 앱 안 브라우저에서는 사진 업로드가 중간에 끊길 수 있어요. 같은 화면에서 먼저 재시도하고, 접수 여부가 불확실하면 채널톡으로 문의해 주세요.`
    : "";

  if (failureKind === "abort") {
    return [
      "제출 요청이 중간에 중단되었습니다.",
      guidance,
      supportCode ? `문의 코드: ${supportCode}` : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  if (failureKind === "network" || failureKind === "timeout") {
    return [
      "네트워크 연결 문제로 접수 결과를 확인하지 못했습니다.",
      guidance,
      supportCode ? `문의 코드: ${supportCode}` : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  return [
    DEFAULT_SUBMIT_ERROR_MESSAGE,
    guidance,
    supportCode ? `문의 코드: ${supportCode}` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function classifySubmitFailure(error: unknown): {
  failureKind: SubmitFailureKind;
  errorName: string;
  errorMessage: string;
} {
  const errorName = error instanceof Error ? error.name : "";
  const errorMessage = error instanceof Error ? error.message : String(error || "");
  const normalizedMessage = errorMessage.toLowerCase();

  if (
    errorName === "AbortError" ||
    normalizedMessage.includes("abort") ||
    normalizedMessage.includes("aborted")
  ) {
    return {
      failureKind: "abort",
      errorName,
      errorMessage,
    };
  }

  if (errorName === "TimeoutError" || normalizedMessage.includes("timeout")) {
    return {
      failureKind: "timeout",
      errorName,
      errorMessage,
    };
  }

  if (
    error instanceof TypeError ||
    normalizedMessage.includes("failed to fetch") ||
    normalizedMessage.includes("load failed") ||
    normalizedMessage.includes("networkerror") ||
    normalizedMessage.includes("network request failed")
  ) {
    return {
      failureKind: "network",
      errorName,
      errorMessage,
    };
  }

  return {
    failureKind: "unknown",
    errorName,
    errorMessage,
  };
}

export function getSubmitTransportContext(params: {
  attemptCount: number;
  attemptDurationMs: number;
  failureKind: SubmitFailureKind;
  errorName: string;
  errorMessage: string;
  retryAttempted: boolean;
  retryEligible: boolean;
  inAppBrowserName: string;
}): SubmitTransportContext {
  if (typeof window === "undefined") {
    return {
      ...params,
      onLine: "unknown",
      visibilityState: "unknown",
      connectionType: "",
      connectionEffectiveType: "",
      connectionRtt: "",
      connectionDownlink: "",
      connectionSaveData: "",
    };
  }

  const nav = window.navigator as Navigator & {
    connection?: {
      type?: string;
      effectiveType?: string;
      rtt?: number;
      downlink?: number;
      saveData?: boolean;
    };
  };
  const connection = nav.connection;

  return {
    ...params,
    onLine: String(window.navigator.onLine),
    visibilityState: document.visibilityState || "unknown",
    connectionType: connection?.type || "",
    connectionEffectiveType: connection?.effectiveType || "",
    connectionRtt:
      typeof connection?.rtt === "number" ? String(connection.rtt) : "",
    connectionDownlink:
      typeof connection?.downlink === "number" ? String(connection.downlink) : "",
    connectionSaveData:
      typeof connection?.saveData === "boolean" ? String(connection.saveData) : "",
  };
}

export function buildClientDebugContext(photo: File | null, clientRequestId = "") {
  if (typeof window === "undefined") {
    return null;
  }

  const nav = window.navigator as Navigator & {
    connection?: {
      effectiveType?: string;
      rtt?: number;
      downlink?: number;
      saveData?: boolean;
    };
  };
  const connection = nav.connection;
  const inAppBrowserName = getCurrentInAppBrowserName();

  return {
    clientRequestId,
    submittedAt: new Date().toISOString(),
    pageUrl: window.location.href,
    referrer: document.referrer,
    userAgent: window.navigator.userAgent,
    inAppBrowserName,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    onLine: window.navigator.onLine,
    visibilityState: document.visibilityState,
    connectionEffectiveType: connection?.effectiveType || "",
    connectionRtt: typeof connection?.rtt === "number" ? connection.rtt : 0,
    connectionDownlink:
      typeof connection?.downlink === "number" ? connection.downlink : 0,
    connectionSaveData:
      typeof connection?.saveData === "boolean" ? connection.saveData : false,
    photoName: photo?.name || "",
    photoType: photo?.type || "",
    photoSize: photo?.size || 0,
    photoLastModified: photo?.lastModified || 0,
  };
}

export function getResponseRequestId(result: unknown) {
  if (!result || typeof result !== "object") {
    return "";
  }

  const requestId = (result as { requestId?: unknown }).requestId;
  return typeof requestId === "string" ? requestId : "";
}

export function getResponseClientRequestId(result: unknown) {
  if (!result || typeof result !== "object") {
    return "";
  }

  const clientRequestId = (result as { clientRequestId?: unknown }).clientRequestId;
  return typeof clientRequestId === "string" ? clientRequestId : "";
}

export function getResponseUserMessage(result: unknown) {
  if (!result || typeof result !== "object") {
    return "";
  }

  const userMessage = (result as { userMessage?: unknown }).userMessage;
  return typeof userMessage === "string" ? userMessage : "";
}

export function isSubmitFailureCode(value: unknown): value is SubmitFailureCode {
  return value === "REFERRAL_REJECTED" || value === WAITLIST_ALERT_ALREADY_APPROVED_CODE
    || isDayNammaeApplicationErrorCode(value);
}

export function getResponseErrorCode(result: unknown): SubmitFailureCode | "" {
  if (!result || typeof result !== "object") return "";
  const record = result as { code?: unknown; errorCode?: unknown };
  const code = record.errorCode || record.code;
  return isSubmitFailureCode(code) ? code : "";
}

export function getRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function getEdgeBody(result: unknown) {
  return getRecord(getRecord(result)?.edgeBody);
}

export function getEdgeCouponUse(result: unknown) {
  const couponUse = getRecord(getEdgeBody(result)?.couponUse);

  if (couponUse?.success !== true || typeof couponUse.id !== "number") {
    return null;
  }

  return couponUse as unknown as CouponUseResult;
}

export function getResponseApplicationSubmitted(result: unknown) {
  return getRecord(result)?.applicationSubmitted === true ||
    getEdgeBody(result)?.applicationSubmitted === true;
}

export function summarizeResponseText(text: string) {
  const normalizedText = text.replace(/\s+/g, " ").trim();

  if (normalizedText.length <= 280) {
    return normalizedText;
  }

  return `${normalizedText.slice(0, 277)}...`;
}

export function isRetryableSubmitHttpResponse(response: Response) {
  const responseContentType = response.headers.get("content-type") || "";

  return (
    SUBMIT_RETRYABLE_HTTP_STATUSES.has(response.status) &&
    !responseContentType.includes("application/json")
  );
}

export async function parseSubmitResponse(response: Response): Promise<{
  result: unknown;
  meta: SubmitResponseMeta;
}> {
  const responseContentType = response.headers.get("content-type") || "";
  const rawText = await response.text();
  let result: unknown = null;
  let parseError = "";

  if (rawText) {
    try {
      result = JSON.parse(rawText);
    } catch (error) {
      if (responseContentType.includes("application/json")) {
        parseError = error instanceof Error ? error.message : String(error);
      }
    }
  }

  return {
    result,
    meta: {
      requestId:
        getResponseRequestId(result) ||
        response.headers.get("x-ssobig-request-id") ||
        "",
      clientRequestId:
        getResponseClientRequestId(result) ||
        response.headers.get("x-ssobig-client-request-id") ||
        "",
      userMessage: getResponseUserMessage(result),
      errorCode: getResponseErrorCode(result),
      responseStatus: response.status,
      responseContentType,
      responseTextSnippet: summarizeResponseText(rawText),
      responseUrl: response.url,
      parseError,
    },
  };
}

export function buildResponseFailureMessage(meta: SubmitResponseMeta, photo: File | null) {
  const supportCode = meta.requestId || meta.clientRequestId;

  if (meta.userMessage) {
    return meta.userMessage;
  }

  if (meta.responseStatus === 413) {
    return `${buildPhotoTooLargeMessage(photo?.size || 0)} 문의 코드: ${supportCode || "upload-too-large"}`;
  }

  return buildSubmitErrorMessage(supportCode);
}

// Handled submit errors carry user-facing copy as their message, so Sentry
// gets a stable English message instead (see getSentrySubmitError).
export const HANDLED_SUBMIT_ERRORS = new WeakSet<Error>();

export const SENTRY_TRANSPORT_SUBMIT_STAGES = new Set([
  "client:fetch:aborted",
  "client:fetch:timeout",
  "client:fetch:transport_error",
]);

export function getSentrySubmitError(error: unknown, stage: string) {
  if (error instanceof Error && HANDLED_SUBMIT_ERRORS.has(error)) {
    return new Error(`Day Nammae client submit failed: ${stage}`);
  }

  return error instanceof Error ? error : new Error("Unknown client submit error");
}

// Keep the photo file name out of Sentry; the extension is enough to debug.
export function getSentryClientDebugContext(
  context: ReturnType<typeof buildClientDebugContext>
) {
  if (!context) {
    return null;
  }

  const { photoName, ...rest } = context;
  const extensionMatch = /\.([a-z0-9]{1,10})$/i.exec(photoName);

  return {
    ...rest,
    photoExtension: extensionMatch ? extensionMatch[1].toLowerCase() : "",
  };
}

export function createHandledSubmitError(
  message: string,
  options: {
    requestId?: string;
    clientRequestId?: string;
    errorCode?: SubmitFailureCode | "";
    responseStatus?: number;
    responseContentType?: string;
    responseTextSnippet?: string;
    responseUrl?: string;
    parseError?: string;
    stage?: string;
    transportContext?: SubmitTransportContext | null;
  } = {}
) {
  const error = new Error(message) as Error & {
    alreadyReported?: boolean;
    requestId?: string;
    clientRequestId?: string;
    errorCode?: SubmitFailureCode | "";
    responseStatus?: number;
    responseContentType?: string;
    responseTextSnippet?: string;
    responseUrl?: string;
    parseError?: string;
    stage?: string;
    transportContext?: SubmitTransportContext | null;
  };

  error.alreadyReported = Boolean(options.requestId);
  error.requestId = options.requestId || "";
  error.clientRequestId = options.clientRequestId || "";
  error.errorCode = options.errorCode || "";
  error.responseStatus = options.responseStatus;
  error.responseContentType = options.responseContentType || "";
  error.responseTextSnippet = options.responseTextSnippet || "";
  error.responseUrl = options.responseUrl || "";
  error.parseError = options.parseError || "";
  error.stage = options.stage || "";
  error.transportContext = options.transportContext || null;
  HANDLED_SUBMIT_ERRORS.add(error);
  return error;
}

export function getHandledSubmitErrorState(error: unknown) {
  if (!(error instanceof Error)) {
    return {
      alreadyReported: false,
      requestId: "",
      clientRequestId: "",
      errorCode: "" as SubmitFailureCode | "",
      responseStatus: 0,
      responseContentType: "",
      responseTextSnippet: "",
      responseUrl: "",
      parseError: "",
      stage: "",
      transportContext: null as SubmitTransportContext | null,
    };
  }

  const errorWithMeta = error as Error & {
    alreadyReported?: boolean;
    requestId?: string;
    clientRequestId?: string;
    errorCode?: SubmitFailureCode | "";
    responseStatus?: number;
    responseContentType?: string;
    responseTextSnippet?: string;
    responseUrl?: string;
    parseError?: string;
    stage?: string;
    transportContext?: SubmitTransportContext | null;
  };

  return {
    alreadyReported: Boolean(errorWithMeta.alreadyReported),
    requestId:
      typeof errorWithMeta.requestId === "string" ? errorWithMeta.requestId : "",
    clientRequestId:
      typeof errorWithMeta.clientRequestId === "string"
        ? errorWithMeta.clientRequestId
        : "",
    errorCode: isSubmitFailureCode(errorWithMeta.errorCode)
      ? errorWithMeta.errorCode
      : "",
    responseStatus:
      typeof errorWithMeta.responseStatus === "number"
        ? errorWithMeta.responseStatus
        : 0,
    responseContentType:
      typeof errorWithMeta.responseContentType === "string"
        ? errorWithMeta.responseContentType
        : "",
    responseTextSnippet:
      typeof errorWithMeta.responseTextSnippet === "string"
        ? errorWithMeta.responseTextSnippet
        : "",
    responseUrl:
      typeof errorWithMeta.responseUrl === "string" ? errorWithMeta.responseUrl : "",
    parseError:
      typeof errorWithMeta.parseError === "string" ? errorWithMeta.parseError : "",
    stage: typeof errorWithMeta.stage === "string" ? errorWithMeta.stage : "",
    transportContext:
      errorWithMeta.transportContext && typeof errorWithMeta.transportContext === "object"
        ? errorWithMeta.transportContext
        : null,
  };
}

type SubmitRequest = {
  requestBody: FormData;
  clientRequestId: string;
  inAppBrowserName: string;
  token: string;
  retry: boolean;
  onRecheck: () => void;
};

const APPLY_TIMEOUT_MS = 30_000;
const RECEIPT_TIMEOUT_MS = 4_000;
const RECEIPT_CHECK_OFFSETS_MS = [0, 2_000, 5_000, 10_000];

async function readResponse(response: Response) {
  return { ok: response.ok, ...await parseSubmitResponse(response) };
}

function matchesSubmission(params: SubmitRequest, result: unknown) {
  const edge = getEdgeBody(result);
  if (getRecord(result)?.success !== true ||
      getResponseClientRequestId(result) !== params.clientRequestId) return false;
  if (params.requestBody.get("applicationMode") === "waitlist_alert") return true;
  return edge?.success === true &&
    Boolean(edge.referralApplied || edge.referralCode) === Boolean(params.requestBody.get("referralCode")) &&
    (!edge.couponUse || getEdgeCouponUse(result)?.id === Number(params.requestBody.get("usedCouponId")));
}

// The original transaction can commit several seconds after a disconnect.
// A short in-app retry gets one probe first. All final failures get a bounded
// window covering late commits without posting another photo.
async function checkReceipt(params: SubmitRequest, once = false) {
  if (!params.token || typeof AbortSignal.timeout !== "function") return null;
  if (!once) params.onRecheck();
  const startedAt = performance.now();
  for (const offset of once ? [0] : RECEIPT_CHECK_OFFSETS_MS) {
    const wait = offset - (performance.now() - startedAt);
    if (wait > 0) await delay(wait);
    try {
      const response = await fetch("/api/offline/day-nammae/apply/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(RECEIPT_TIMEOUT_MS),
        body: JSON.stringify({
          token: params.token,
          clientRequestId: params.clientRequestId,
          staffScheduleId: params.requestBody.get("staffScheduleId"),
        }),
      });
      if (!response.ok) continue;
      const receipt = await readResponse(response);
      if (getEdgeBody(receipt.result)?.couponApplied === params.requestBody.has("usedCouponId") &&
          getResponseApplicationSubmitted(receipt.result) &&
          matchesSubmission(params, receipt.result)) return receipt;
    } catch {
      // Retain the original transport error and support code if still unknown.
    }
  }
  return null;
}

export async function submitDayNammeApplyRequest(params: SubmitRequest) {
  const { requestBody, clientRequestId, inAppBrowserName } = params;
  const maxAttempts = inAppBrowserName ? 2 : 1;

  if (params.retry) {
    const receipt = await checkReceipt(params, true);
    if (receipt) return receipt;
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const attemptStartedAt = performance.now();
    let response: Response;
    let parsed: Awaited<ReturnType<typeof readResponse>>;
    try {
      response = await fetch("/api/offline/day-nammae/apply", {
        method: "POST",
        body: requestBody,
        signal: params.token && typeof AbortSignal.timeout === "function"
          ? AbortSignal.timeout(APPLY_TIMEOUT_MS) : undefined,
      });
      parsed = await readResponse(response);
    } catch (error) {
      const attemptDurationMs = Math.max(0, Math.round(performance.now() - attemptStartedAt));
      const { failureKind, errorName, errorMessage } = classifySubmitFailure(error);
      const retryEligible =
        failureKind === "network" && attempt < maxAttempts &&
        attemptDurationMs <= SUBMIT_IN_APP_BROWSER_NETWORK_RETRY_WINDOW_MS;
      const transportContext = getSubmitTransportContext({
        attemptCount: attempt,
        attemptDurationMs,
        failureKind,
        errorName,
        errorMessage,
        retryAttempted: attempt > 1,
        retryEligible,
        inAppBrowserName,
      });

      console.warn("[day-nammae submit transport failure]", {
        clientRequestId,
        ...transportContext,
      });
      const receipt = await checkReceipt(params, retryEligible);
      if (receipt) return receipt;
      if (retryEligible) {
        await delay(SUBMIT_NETWORK_RETRY_DELAY_MS);
        continue;
      }
      const stage = failureKind === "abort" ? "client:fetch:aborted"
        : failureKind === "timeout" ? "client:fetch:timeout" : "client:fetch:transport_error";
      throw createHandledSubmitError(
        buildTransportFailureMessage(clientRequestId, failureKind, inAppBrowserName),
        { clientRequestId, stage, transportContext }
      );
    }

    if (parsed.ok) {
      const matched = matchesSubmission(params, parsed.result);
      const missingCoupon = requestBody.has("usedCouponId") && !getEdgeCouponUse(parsed.result);
      // Edge duplicate responses may omit the original discount and do not
      // verify that the schedule still matches the open form.
      const verifyDuplicate = Boolean(params.token) && typeof AbortSignal.timeout === "function" &&
        getEdgeBody(parsed.result)?.duplicate === true;
      if (matched && !missingCoupon && !verifyDuplicate) return parsed;
      const receipt = await checkReceipt(params);
      if (receipt) return receipt;
      if (matched && missingCoupon && !verifyDuplicate) return parsed; // Keep the partial coupon state.
      throw createHandledSubmitError(buildSubmitErrorMessage(clientRequestId), {
        clientRequestId, stage: "client:response:parse_error",
      });
    }

    if ((response.status >= 500 || response.status === 408) &&
        !getResponseApplicationSubmitted(parsed.result)) {
      const retryEligible = attempt < maxAttempts && isRetryableSubmitHttpResponse(response);
      const receipt = await checkReceipt(params, retryEligible);
      if (receipt) return receipt;
      if (retryEligible) {
        await delay(SUBMIT_NETWORK_RETRY_DELAY_MS);
        continue;
      }
    }
    return parsed;
  }

  throw createHandledSubmitError(buildSubmitErrorMessage(clientRequestId), {
    clientRequestId,
    stage: "client:fetch:unknown",
  });
}
