import { NextResponse } from "next/server";
import { DEFAULT_STORAGE_BUCKET } from "@/lib/day-nammae-apply/constants";
import { buildClientErrorMessage } from "@/lib/day-nammae-apply/edge-response";
import { createRequestId } from "@/lib/day-nammae-apply/form";
import { handleApply } from "@/lib/day-nammae-apply/handle-apply";
import { handleSubmitError } from "@/lib/day-nammae-apply/handle-submit-error";
import { handleWaitlistAlert } from "@/lib/day-nammae-apply/handle-waitlist-alert";
import { buildResponseHeaders, logSubmitEvent } from "@/lib/day-nammae-apply/logging";
import { parseSubmitRequest } from "@/lib/day-nammae-apply/parse-request";
import {
  createSubmitState,
  type DayNammaeSubmitContext,
} from "@/lib/day-nammae-apply/submit-context";

export async function POST(request: Request) {
  const requestId = createRequestId();
  const apiStartedAt = Date.now();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const configuredBucket = process.env.SUPABASE_STORAGE_BUCKET_DAY_NAMMAE ||
    process.env.SUPABASE_STORAGE_BUCKET;
  const storageBucket = configuredBucket && configuredBucket !== "day-nammae-profiles"
    ? configuredBucket : DEFAULT_STORAGE_BUCKET;
  const requestHeaderContext = {
    contentType: request.headers.get("content-type") || "",
    contentLength: request.headers.get("content-length") || "",
    userAgent: request.headers.get("user-agent") || "",
    referer: request.headers.get("referer") || "",
    forwardedFor: request.headers.get("x-forwarded-for") || "",
  };

  logSubmitEvent(requestId, "submit:start", requestHeaderContext);

  if (!serviceRoleKey) {
    logSubmitEvent(
      requestId,
      "submit:failed",
      {
        stage: "service_role_check",
        error: "SUPABASE_SERVICE_ROLE_KEY missing",
      },
      "error",
    );
    return NextResponse.json(
      {
        requestId,
        error: "SUPABASE_SERVICE_ROLE_KEY 환경 변수가 필요합니다.",
        userMessage: buildClientErrorMessage(requestId),
      },
      {
        status: 500,
        headers: buildResponseHeaders(requestId),
      },
    );
  }

  const ctx: DayNammaeSubmitContext = {
    request,
    requestId,
    apiStartedAt,
    serviceRoleKey,
    storageBucket,
    state: createSubmitState(),
  };

  try {
    const parsed = await parseSubmitRequest(ctx);
    if (parsed.response) {
      return parsed.response;
    }

    if (parsed.form.applicationMode === "waitlist_alert") {
      // `return await` keeps rejections inside this try so the common
      // error handler (Sentry + cleanup) applies to every stage.
      return await handleWaitlistAlert(ctx, parsed.form);
    }

    return await handleApply(ctx, parsed.form);
  } catch (error) {
    return handleSubmitError(ctx, error);
  }
}
