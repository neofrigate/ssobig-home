import {
  WAITLIST_ALERT_ALREADY_APPROVED_CODE,
  WAITLIST_ALERT_ALREADY_APPROVED_MESSAGE,
} from "@/features/day-nammae/waitlistAlertErrors";
import { NextResponse } from "next/server";
import {
  DayNammaeEdgeRequestError,
  classifyDayNammaeEdgeRejection,
} from "@/lib/day-nammae-edge-errors";
import {
  getClientErrorStatus,
  getDayNammaeApplicationEdgeError,
  getEdgeErrorMessage,
  getWaitlistAlertSafeClientMessage,
  parseEdgeFunctionResponse,
  summarizeEdgeResponse,
} from "@/lib/day-nammae-apply/edge-response";
import { getWaitlistAlertApiUrl } from "@/lib/day-nammae-apply/form";
import { buildResponseHeaders, logSubmitEvent } from "@/lib/day-nammae-apply/logging";
import { sendDayNammaeCompleteRegistrationCapi } from "@/lib/day-nammae-apply/meta-capi";
import type { DayNammaeSubmitForm } from "@/lib/day-nammae-apply/parse-request";
import type { DayNammaeSubmitContext } from "@/lib/day-nammae-apply/submit-context";

// applicationMode === "waitlist_alert": forwards to the waitlist alert edge
// endpoint without photo upload.
export async function handleWaitlistAlert(
  ctx: DayNammaeSubmitContext,
  form: DayNammaeSubmitForm,
) {
  const { request, requestId, state } = ctx;
  const { clientRequestId } = state;
  const {
    schedule,
    staffScheduleId,
    name,
    phone,
    gender,
    applicationMode,
    fbp,
    fbc,
    metaCompleteRegistrationEventId,
  } = form;

  state.currentStage = "edge:request:start";

  const edgeResponse = await fetch(getWaitlistAlertApiUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      requestId,
      schedule,
      staffScheduleId,
      name,
      phone,
      gender,
    }),
  });

  const edgeBody = await parseEdgeFunctionResponse(edgeResponse);
  state.edgeStatus = edgeResponse.status;
  state.edgeContentType = edgeResponse.headers.get("content-type") || "";
  state.edgeResponseSummary = summarizeEdgeResponse(edgeBody);

  logSubmitEvent(requestId, "edge:request:complete", {
    clientRequestId,
    edgeStatus: edgeResponse.status,
    edgeSuccess: edgeResponse.ok,
    applicationMode,
  });

  if (!edgeResponse.ok) {
    state.currentStage = "edge:request:error";
    const applicationError = getDayNammaeApplicationEdgeError(edgeBody);
    const safeWaitlistAlertMessage =
      getWaitlistAlertSafeClientMessage(edgeBody);
    const edgeRejection = classifyDayNammaeEdgeRejection(
      edgeResponse.status,
      edgeBody,
    );

    logSubmitEvent(
      requestId,
      "edge:request:error",
      {
        clientRequestId,
        edgeStatus: edgeResponse.status,
        edgeBody,
        applicationMode,
      },
      applicationError || safeWaitlistAlertMessage || edgeRejection
        ? "warn"
        : "error",
    );

    if (applicationError) {
      return NextResponse.json(
        {
          success: false,
          requestId,
          clientRequestId,
          code: applicationError.code,
          error: applicationError.message,
          userMessage: applicationError.message,
        },
        {
          status: applicationError.status,
          headers: buildResponseHeaders(requestId, clientRequestId),
        },
      );
    }

    if (safeWaitlistAlertMessage) {
      return NextResponse.json(
        {
          success: false,
          requestId,
          clientRequestId,
          error: "waitlist_alert_unavailable",
          ...(safeWaitlistAlertMessage === WAITLIST_ALERT_ALREADY_APPROVED_MESSAGE
            ? { code: WAITLIST_ALERT_ALREADY_APPROVED_CODE }
            : {}),
          userMessage: safeWaitlistAlertMessage,
        },
        {
          status: getClientErrorStatus(edgeResponse.status),
          headers: buildResponseHeaders(requestId, clientRequestId),
        },
      );
    }

    if (edgeRejection) {
      return NextResponse.json(
        {
          success: false,
          requestId,
          clientRequestId,
          errorCode: edgeRejection.errorCode,
          error: edgeRejection.message,
          userMessage: edgeRejection.message,
        },
        {
          status: edgeRejection.status,
          headers: buildResponseHeaders(requestId, clientRequestId),
        },
      );
    }

    state.edgeClientMessage = getEdgeErrorMessage(edgeBody);
    throw new DayNammaeEdgeRequestError({
      status: edgeResponse.status,
      errorCode: String(state.edgeResponseSummary?.errorCode || ""),
      kind: "waitlist_alert",
    });
  }

  state.currentStage = "submit:success";
  logSubmitEvent(requestId, "submit:success", {
    schedule,
    applicationMode,
  });

  await sendDayNammaeCompleteRegistrationCapi({
    request,
    requestId,
    clientRequestId,
    eventId: metaCompleteRegistrationEventId,
    uuid: requestId,
    name,
    phone,
    gender,
    schedule,
    fbp,
    fbc,
  });

  return NextResponse.json(
    {
      success: true,
      requestId,
      clientRequestId,
      payload: {
        requestId,
        gender,
        schedule,
        name,
        phone,
        applicationMode,
      },
      edgeBody,
    },
    {
      headers: buildResponseHeaders(requestId, clientRequestId),
    },
  );
}
