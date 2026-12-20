import * as Sentry from "@sentry/nextjs";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sanitizeDayNammaeSentryContext } from "@/lib/day-nammae-application-integrity";
import {
  DAY_NAMMAE_NON_ERROR_THROWN_MESSAGE,
  DayNammaeEdgeRequestError,
  describeThrownValueType,
  sanitizeDayNammaeEdgeSummaryForSentry,
} from "@/lib/day-nammae-edge-errors";
import { DayNammaeApplicationError } from "@/lib/day-nammae-apply/application-error";
import { DAY_NAMMAE_SUPABASE_URL } from "@/lib/day-nammae-apply/constants";
import {
  buildClientErrorMessage,
  isSafeClientErrorMessage,
  toObjectRecord,
} from "@/lib/day-nammae-apply/edge-response";
import { buildResponseHeaders, logSubmitEvent } from "@/lib/day-nammae-apply/logging";
import { cleanupUploadedFile } from "@/lib/day-nammae-apply/storage";
import type { DayNammaeSubmitContext } from "@/lib/day-nammae-apply/submit-context";

// Common catch handler for every POST stage (waitlist_alert and normal
// application): log, report to Sentry, clean up the uploaded photo, respond.
export async function handleSubmitError(
  ctx: DayNammaeSubmitContext,
  error: unknown,
) {
  const { requestId, apiStartedAt, serviceRoleKey, storageBucket, state } = ctx;
  const {
    currentStage,
    clientRequestId,
    uuid,
    uploadedPath,
    maskedPhone,
    photoContext,
    debugClientContext,
    storageUploadMs,
    edgeRequestMs,
    edgeStatus,
    edgeContentType,
    edgeResponseSummary,
    storageUploadErrorContext,
    edgeClientMessage,
  } = state;

  const errorMessage =
    error instanceof Error ? error.message : DAY_NAMMAE_NON_ERROR_THROWN_MESSAGE;
  const applicationError =
    error instanceof DayNammaeApplicationError ? error : null;
  const clientFacingMessage =
    error instanceof DayNammaeEdgeRequestError ? edgeClientMessage : errorMessage;
  const safeClientMessage =
    (currentStage.startsWith("storage:")
      ? "사진 업로드에 실패해 신청이 접수되지 않았습니다. 입력과 사진은 그대로 유지됩니다. 연결을 확인한 뒤 다시 시도하거나 JPG·PNG 사진을 다시 선택해 주세요."
      : undefined) ||
    applicationError?.message ||
    (isSafeClientErrorMessage(clientFacingMessage)
      ? clientFacingMessage
      : undefined);

  logSubmitEvent(
    requestId,
    "submit:failed",
    {
      stage: currentStage,
      clientRequestId,
      uuid,
      uploadedPath,
      phoneMasked: maskedPhone,
      ...photoContext,
      debugClientContext,
      error: errorMessage,
      storage_upload_ms: storageUploadMs,
      edge_request_ms: edgeRequestMs,
      edge_status: edgeStatus,
      edge_content_type: edgeContentType,
      edge_response: edgeResponseSummary,
      total_api_ms: Date.now() - apiStartedAt,
      storageUploadErrorContext,
    },
    applicationError ? "warn" : "error",
  );

  if (!safeClientMessage) {
    reportSubmitErrorToSentry(ctx, error);
  }

  if (uploadedPath && !state.uploadMayBeCommitted) {
    try {
      const cleanupClient = createClient(
        DAY_NAMMAE_SUPABASE_URL,
        serviceRoleKey,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          },
        },
      );
      await cleanupUploadedFile({
        requestId,
        storageBucket,
        uploadedPath,
        reason: "route_exception",
        client: cleanupClient,
      });
    } catch (cleanupError) {
      logSubmitEvent(
        requestId,
        "storage:cleanup:error",
        {
          uploadedPath,
          storageBucket,
          cleanupReason: "route_exception",
          error:
            cleanupError instanceof Error
              ? cleanupError.message
              : String(cleanupError),
        },
        "error",
      );
    }
  }

  return NextResponse.json(
    {
      requestId,
      clientRequestId,
      ...(applicationError ? { code: applicationError.code } : {}),
      error:
        safeClientMessage || "신청서 제출 처리 중 내부 오류가 발생했습니다.",
      userMessage: buildClientErrorMessage(requestId, safeClientMessage),
    },
    {
      status: applicationError?.status || (safeClientMessage ? 400 : 500),
      headers: buildResponseHeaders(requestId, clientRequestId),
    },
  );
}

function reportSubmitErrorToSentry(
  ctx: DayNammaeSubmitContext,
  error: unknown,
) {
  const { requestId, storageBucket, state } = ctx;
  const {
    currentStage,
    clientRequestId,
    uuid,
    photoContext,
    debugClientContext,
    storageUploadMs,
    edgeRequestMs,
    edgeStatus,
    edgeContentType,
    edgeResponseSummary,
    storageUploadErrorContext,
    storageUploadErrorSummary,
    storageHttpErrorContext,
  } = state;

  Sentry.withScope((scope) => {
    scope.setTag("feature", "day-nammae-apply");
    scope.setTag("request_id", requestId);
    if (clientRequestId) {
      scope.setTag("client_request_id", clientRequestId);
    }
    scope.setTag("submit_stage", currentStage);
    if (edgeStatus !== null) {
      scope.setTag("edge_status", String(edgeStatus));
    }
    if (edgeContentType) {
      scope.setTag("edge_content_type", edgeContentType.slice(0, 100));
    }
    const edgeErrorCode = edgeResponseSummary?.errorCode;
    if (typeof edgeErrorCode === "string" && edgeErrorCode) {
      scope.setTag("edge_error_code", edgeErrorCode);
    }
    if (storageUploadErrorSummary) {
      const storageUploadStatus =
        storageUploadErrorSummary.status ??
        storageUploadErrorSummary.statusCode;

      if (
        typeof storageUploadStatus === "string" ||
        typeof storageUploadStatus === "number"
      ) {
        scope.setTag("storage_upload_status", String(storageUploadStatus));
      }

      if (
        typeof storageUploadErrorSummary.code === "string" ||
        typeof storageUploadErrorSummary.code === "number"
      ) {
        scope.setTag(
          "storage_upload_code",
          String(storageUploadErrorSummary.code),
        );
      }

      if (typeof storageUploadErrorSummary.name === "string") {
        scope.setTag(
          "storage_upload_error_name",
          storageUploadErrorSummary.name,
        );
      }
    }
    if (storageHttpErrorContext) {
      const storageHttpStatus = storageHttpErrorContext.storageHttpStatus;
      if (
        typeof storageHttpStatus === "string" ||
        typeof storageHttpStatus === "number"
      ) {
        scope.setTag("storage_http_status", String(storageHttpStatus));
      }

      const storageResponseBody = toObjectRecord(
        storageHttpErrorContext.storageResponseBody,
      );
      const storageResponseBodyCode =
        storageResponseBody?.code ?? storageResponseBody?.statusCode;

      if (
        typeof storageResponseBodyCode === "string" ||
        typeof storageResponseBodyCode === "number"
      ) {
        scope.setTag(
          "storage_response_body_code",
          String(storageResponseBodyCode),
        );
      }
    }
    scope.setContext("day_nammae_submit", {
      clientRequestId,
      uuid,
      ...sanitizeDayNammaeSentryContext({
        debugClientContext,
        photoContext,
      }),
      edgeStatus,
      edgeContentType,
      edgeRequestMs,
      edgeResponseSummary:
        sanitizeDayNammaeEdgeSummaryForSentry(edgeResponseSummary),
      ...(error instanceof Error
        ? {}
        : { thrownValueType: describeThrownValueType(error) }),
    });
    if (storageUploadErrorContext) {
      scope.setContext("storage_upload", {
        storageBucket,
        storageUploadMs,
        storageUploadErrorSummary,
        storageHttpStatus: storageHttpErrorContext?.storageHttpStatus,
        storageHttpStatusText:
          storageHttpErrorContext?.storageHttpStatusText,
        storageResponseContentType:
          storageHttpErrorContext?.storageResponseContentType,
      });
    }
    Sentry.captureException(
      error instanceof Error
        ? error
        : new Error(DAY_NAMMAE_NON_ERROR_THROWN_MESSAGE),
    );
  });
}
