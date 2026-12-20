import { referralFailureMessage } from "@/features/day-nammae/referral";
import * as Sentry from "@sentry/nextjs";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveDayNammaeDuplicateUpload } from "@/lib/day-nammae-application-integrity";
import {
  DayNammaeEdgeRequestError,
  classifyDayNammaeEdgeRejection,
} from "@/lib/day-nammae-edge-errors";
import {
  ACQUISITION_CHANNEL_OPTIONS,
  DAY_NAMMAE_SUPABASE_URL,
  UNSUPPORTED_HEIC_PHOTO_ERROR_MESSAGE,
} from "@/lib/day-nammae-apply/constants";
import {
  getDayNammaeApplicationEdgeError,
  parseEdgeFunctionResponse,
  summarizeEdgeResponse,
  toObjectRecord,
} from "@/lib/day-nammae-apply/edge-response";
import {
  generateUuid,
  getOptionalPositiveInt,
  getOptionalString,
  getRequiredString,
  sanitizeFileName,
} from "@/lib/day-nammae-apply/form";
import { buildResponseHeaders, logSubmitEvent } from "@/lib/day-nammae-apply/logging";
import {
  getClientIp,
  sendDayNammaeCompleteRegistrationCapi,
} from "@/lib/day-nammae-apply/meta-capi";
import type { DayNammaeSubmitForm } from "@/lib/day-nammae-apply/parse-request";
import {
  buildStorageUploadFailureMessage,
  cleanupUploadedFile,
  createStorageDebugFetch,
  summarizeStorageUploadData,
  summarizeUnknownError,
} from "@/lib/day-nammae-apply/storage";
import type { DayNammaeSubmitContext } from "@/lib/day-nammae-apply/submit-context";
import {
  isUnsupportedHeicLikeFile,
  validateApplicationScheduleAndBirthYear,
} from "@/lib/day-nammae-apply/validation";

type ApplyFields = ReturnType<typeof readApplyFields>;
type ApplyPayload = ReturnType<typeof buildApplyPayload>;

// Normal application: validate -> photo upload -> edge request ->
// duplicate cleanup -> CAPI/outbox -> response.
export async function handleApply(
  ctx: DayNammaeSubmitContext,
  form: DayNammaeSubmitForm,
) {
  const { request, requestId, apiStartedAt, serviceRoleKey, state } = ctx;
  const { clientRequestId } = state;
  const fields = readApplyFields(form.formData);

  const supabase = createClient(DAY_NAMMAE_SUPABASE_URL, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      fetch: createStorageDebugFetch((context) => {
        state.storageHttpErrorContext = context;
      }),
    },
  });

  state.currentStage = "submit:schedule_and_age:validate";
  await validateApplicationScheduleAndBirthYear({
    supabase,
    staffScheduleId: form.staffScheduleId,
    birthYear: fields.birthYear,
  });

  const profilePhotoRef = await uploadApplicationPhoto(
    ctx,
    supabase,
    form,
    fields.photo,
  );

  const payload = buildApplyPayload(ctx, form, fields, profilePhotoRef);

  const edgeResult = await submitApplyToEdge(ctx, supabase, payload);
  if (edgeResult.response) {
    return edgeResult.response;
  }
  const { edgeBody, edgeBodyRecord } = edgeResult;

  const { persistedUuid, duplicate, duplicateUploadCleanupPending } =
    await cleanupDuplicateUpload(ctx, supabase, edgeBodyRecord);

  state.currentStage = "submit:success";
  logSubmitEvent(requestId, "submit:success", {
    uuid: persistedUuid,
    duplicate,
    duplicateUploadCleanupPending,
    storage_upload_ms: state.storageUploadMs,
    edge_request_ms: state.edgeRequestMs,
    total_api_ms: Date.now() - apiStartedAt,
  });

  if (!duplicate) {
    await sendDayNammaeCompleteRegistrationCapi({
      request,
      requestId,
      clientRequestId,
      eventId: form.metaCompleteRegistrationEventId,
      uuid: persistedUuid,
      name: form.name,
      phone: form.phone,
      gender: form.gender,
      schedule: form.schedule,
      fbp: form.fbp,
      fbc: form.fbc,
    });
  }

  return NextResponse.json(
    {
      success: true,
      requestId,
      clientRequestId,
      payload,
      edgeBody,
      duplicateUploadCleanupPending,
    },
    {
      headers: buildResponseHeaders(requestId, clientRequestId),
    },
  );
}

function readApplyFields(formData: FormData) {
  const birthYear = getRequiredString(formData, "birthYear");
  const height = getRequiredString(formData, "height");
  const traits = getRequiredString(formData, "traits");
  const acquisitionChannel = getRequiredString(
    formData,
    "acquisitionChannel",
  );
  const acquisitionChannelOther = getOptionalString(
    formData,
    "acquisitionChannelOther",
  );
  const photo = formData.get("photo");
  const usedCouponId = getOptionalPositiveInt(formData, "usedCouponId");
  const couponCode = getOptionalString(formData, "couponCode");
  const freeCouponNoShowAgreement =
    getOptionalString(formData, "freeCouponNoShowAgreement") === "true";

  if (!ACQUISITION_CHANNEL_OPTIONS.has(acquisitionChannel)) {
    throw new Error("유입경로를 선택해주세요.");
  }

  if (acquisitionChannel === "기타" && !acquisitionChannelOther) {
    throw new Error("기타 경로를 입력해주세요.");
  }

  if (!(photo instanceof File) || photo.size === 0) {
    throw new Error("업로드할 사진 파일이 필요합니다.");
  }

  if (isUnsupportedHeicLikeFile(photo)) {
    throw new Error(UNSUPPORTED_HEIC_PHOTO_ERROR_MESSAGE);
  }

  if (!photo.type.startsWith("image/")) {
    throw new Error("이미지 파일만 업로드할 수 있습니다.");
  }

  return {
    birthYear,
    height,
    traits,
    acquisitionChannel,
    acquisitionChannelOther,
    photo,
    usedCouponId,
    couponCode,
    freeCouponNoShowAgreement,
  };
}

async function uploadApplicationPhoto(
  ctx: DayNammaeSubmitContext,
  supabase: SupabaseClient,
  form: DayNammaeSubmitForm,
  photo: File,
) {
  const { requestId, storageBucket, state } = ctx;
  const { clientRequestId } = state;

  state.photoContext = {
    photoName: photo.name,
    photoType: photo.type,
    photoSize: photo.size,
    photoLastModified: photo.lastModified,
  };

  logSubmitEvent(requestId, "submit:validated:apply", {
    clientRequestId,
    name: form.name,
    phoneMasked: state.maskedPhone,
    schedule: form.schedule,
    hasFbp: Boolean(form.fbp),
    hasFbc: Boolean(form.fbc),
    ...state.photoContext,
    debugClientContext: state.debugClientContext,
  });

  state.uuid = generateUuid();
  const uuid = state.uuid;
  const fileExtension = photo.name.includes(".")
    ? photo.name.slice(photo.name.lastIndexOf("."))
    : ".jpg";
  const sanitizedFileName = sanitizeFileName(
    photo.name.replace(fileExtension, ""),
  );

  state.uploadedPath = `day-nammae/${uuid}/${sanitizedFileName || "profile"}${fileExtension}`;
  const uploadedPath = state.uploadedPath;
  state.storageUploadContext = {
    requestId,
    clientRequestId,
    uuid,
    storageBucket,
    uploadedPath,
    ...state.photoContext,
    debugClientContext: state.debugClientContext,
  };

  state.currentStage = "storage:prepare";
  logSubmitEvent(requestId, "storage:prepare", {
    ...state.storageUploadContext,
  });

  state.currentStage = "storage:upload:start";
  logSubmitEvent(requestId, "storage:upload:start", {
    ...state.storageUploadContext,
  });

  const storageUploadStartedAt = Date.now();
  const uploadResult = await supabase.storage
    .from(storageBucket)
    .upload(uploadedPath, Buffer.from(await photo.arrayBuffer()), {
      contentType: photo.type,
      upsert: false,
    });
  state.storageUploadMs = Date.now() - storageUploadStartedAt;

  if (uploadResult.error) {
    state.currentStage = "storage:upload:error";
    state.storageUploadErrorSummary = summarizeUnknownError(uploadResult.error);
    const storageUploadDataSummary = summarizeStorageUploadData(
      uploadResult.data,
    );
    state.storageUploadErrorContext = {
      ...state.storageUploadContext,
      storage_upload_ms: state.storageUploadMs,
      storageError: state.storageUploadErrorSummary,
      ...(state.storageHttpErrorContext
        ? { storageHttpError: state.storageHttpErrorContext }
        : {}),
      ...(storageUploadDataSummary
        ? { storageUploadResult: storageUploadDataSummary }
        : {}),
    };

    logSubmitEvent(
      requestId,
      "storage:upload:error",
      state.storageUploadErrorContext,
      "error",
    );
    const uploadError = new Error(
      buildStorageUploadFailureMessage(state.storageUploadErrorSummary),
    );
    uploadError.name = "DayNammaeStorageUploadError";
    throw uploadError;
  }

  logSubmitEvent(requestId, "storage:upload:success", {
    ...state.storageUploadContext,
    storage_upload_ms: state.storageUploadMs,
    storageUploadResult: summarizeStorageUploadData(uploadResult.data),
  });

  const profilePhotoRef = DAY_NAMMAE_SUPABASE_URL + "/storage/v1/object/authenticated/" +
    storageBucket + "/" + uploadedPath.split("/").map(encodeURIComponent).join("/");
  logSubmitEvent(requestId, "storage:url:ready", { storageBucket });

  return profilePhotoRef;
}

function buildApplyPayload(
  ctx: DayNammaeSubmitContext,
  form: DayNammaeSubmitForm,
  fields: ApplyFields,
  profilePhotoRef: string,
) {
  const { request, requestId, state } = ctx;
  const { clientRequestId, uuid } = state;
  const {
    formData,
    gender,
    schedule,
    staffScheduleId,
    name,
    phone,
    applicationMode,
    utmSource,
    utmMedium,
    utmContent,
    fbp,
    fbc,
    metaCompleteRegistrationEventId,
    metaCheckoutEventId,
  } = form;
  const {
    birthYear,
    height,
    traits,
    acquisitionChannel,
    acquisitionChannelOther,
    usedCouponId,
    couponCode,
    freeCouponNoShowAgreement,
  } = fields;

  return {
    requestId,
    clientRequestId,
    _raw: "",
    uuid,
    Email: "",
    "Q. 키": height,
    마감: 0,
    응답: 1,
    Nickname: name,
    GameTitle: "[일일남매] 콘텐츠 신청",
    "Q. 나이": birthYear,
    "Q. 사진": profilePhotoRef,
    "Q. 성별": gender,
    "Q. 이름": name,
    "Q. 지역": "",
    "Q. 특징": traits,
    "Q. 유입경로": acquisitionChannel,
    "Q. 유입경로 기타":
      acquisitionChannel === "기타" ? acquisitionChannelOther : "",
    TemplateId: "",
    utm_medium: utmMedium,
    utm_source: utmSource,
    PhoneNumber: phone,
    utm_content: utmContent,
    ...(fbp ? { fbp } : {}),
    ...(fbc ? { fbc } : {}),
    ...(metaCompleteRegistrationEventId
      ? { metaCompleteRegistrationEventId }
      : {}),
    ...(metaCheckoutEventId ? { metaCheckoutEventId } : {}),
    metaCapiContext: {
      client_ip_address: getClientIp(request.headers),
      client_user_agent: request.headers.get("user-agent") || "",
    },
    "Q. 전화번호": phone,
    "Q. 기대되는점": "",
    "[일일남매] 일정 선택": schedule,
    staffScheduleId,
    usedCouponId,
    referralCode: getOptionalString(formData,"referralCode").toUpperCase(),
    couponCode,
    freeCouponNoShowAgreement,
    applicationMode,
  };
}

// Returns an early response for handled edge failures; throws for the
// common error handler otherwise.
async function submitApplyToEdge(
  ctx: DayNammaeSubmitContext,
  supabase: SupabaseClient,
  payload: ApplyPayload,
) {
  const { requestId, apiStartedAt, storageBucket, state } = ctx;
  const { clientRequestId, uuid } = state;

  state.currentStage = "edge:request:start";
  logSubmitEvent(requestId, "edge:request:start", {
    clientRequestId,
    uuid,
    endpoint: "/functions/v1/ssobig-offline/day-nammae",
    uploadedPath: state.uploadedPath,
  });

  // Once dispatched, an unreadable response cannot tell us whether the
  // transaction committed. Never remove a possibly referenced profile photo.
  state.uploadMayBeCommitted = true;
  const edgeRequestStartedAt = Date.now();
  const edgeResponse = await fetch(
    `${DAY_NAMMAE_SUPABASE_URL}/functions/v1/ssobig-offline/day-nammae`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );
  state.edgeRequestMs = Date.now() - edgeRequestStartedAt;
  state.edgeStatus = edgeResponse.status;
  state.edgeContentType = edgeResponse.headers.get("content-type") || "";

  const edgeBody = await parseEdgeFunctionResponse(edgeResponse);
  const edgeBodyRecord = toObjectRecord(edgeBody);
  state.edgeResponseSummary = summarizeEdgeResponse(edgeBody);

  logSubmitEvent(requestId, "edge:request:complete", {
    clientRequestId,
    uuid,
    edgeStatus: edgeResponse.status,
    edgeSuccess: edgeResponse.ok,
    edgeContentType: state.edgeContentType,
    edge_request_ms: state.edgeRequestMs,
  });

  if (!edgeResponse.ok) {
    state.currentStage = "edge:request:error";
    const applicationError = getDayNammaeApplicationEdgeError(edgeBody);
    const edgeRejection = classifyDayNammaeEdgeRejection(
      edgeResponse.status,
      edgeBody,
    );
    logSubmitEvent(
      requestId,
      "edge:request:error",
      {
        clientRequestId,
        uuid,
        edgeStatus: edgeResponse.status,
        edgeBody,
        storage_upload_ms: state.storageUploadMs,
        edge_request_ms: state.edgeRequestMs,
        total_api_ms: Date.now() - apiStartedAt,
      },
      applicationError || edgeRejection ? "warn" : "error",
    );

    if (edgeBodyRecord?.applicationSubmitted === true) {
      return {
        response: NextResponse.json(
          {
            success: false,
            requestId,
            clientRequestId,
            applicationSubmitted: true,
            edgeBody,
            userMessage:
              typeof edgeBodyRecord.reason === "string" && edgeBodyRecord.reason
                ? edgeBodyRecord.reason
                : "신청은 접수되었지만 쿠폰 사용 처리에 실패했습니다. 다시 시도해주세요.",
          },
          {
            status: edgeResponse.status,
            headers: buildResponseHeaders(requestId, clientRequestId),
          },
        ),
      };
    }

    if (edgeResponse.status >= 500 || edgeResponse.status === 408) {
      throw new DayNammaeEdgeRequestError({ status: edgeResponse.status });
    }
    state.uploadMayBeCommitted = false;
    const edgeFailureCleanupSucceeded = await cleanupUploadedFile({
      requestId,
      storageBucket,
      uploadedPath: state.uploadedPath,
      reason: "edge_response_not_ok",
      client: supabase,
    });
    if (edgeFailureCleanupSucceeded) {
      state.uploadedPath = "";
    }
    if (edgeBodyRecord?.errorCode === "REFERRAL_REJECTED") {
      return { response: NextResponse.json({success:false, applicationSubmitted:false, userMessage:referralFailureMessage(edgeBodyRecord.reason), error:referralFailureMessage(edgeBodyRecord.reason), errorCode:"REFERRAL_REJECTED"}, {status:409,headers:buildResponseHeaders(requestId,clientRequestId)}) };
    }
    if (applicationError) {
      throw applicationError;
    }
    if (edgeRejection) {
      return {
        response: NextResponse.json(
          {
            success: false,
            applicationSubmitted: false,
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
        ),
      };
    }
    state.edgeClientMessage =
      typeof edgeBody === "string"
        ? edgeBody
        : typeof edgeBodyRecord?.error === "string"
          ? edgeBodyRecord.error
          : "";
    throw new DayNammaeEdgeRequestError({
      status: edgeResponse.status,
      errorCode: String(state.edgeResponseSummary?.errorCode || ""),
    });
  }

  if (edgeBodyRecord?.success !== true || edgeBodyRecord.clientRequestId !== clientRequestId) {
    throw new DayNammaeEdgeRequestError({ status: edgeResponse.status });
  }

  return { response: undefined, edgeBody, edgeBodyRecord };
}

async function cleanupDuplicateUpload(
  ctx: DayNammaeSubmitContext,
  supabase: SupabaseClient,
  edgeBodyRecord: Record<string, unknown> | null,
) {
  const { requestId, storageBucket, state } = ctx;
  const { clientRequestId, uuid } = state;

  const { persistedUuid, duplicate, shouldCleanupUpload } =
    resolveDayNammaeDuplicateUpload({
      edgeBody: edgeBodyRecord,
      currentUuid: uuid,
      uploadedPath: state.uploadedPath,
    });

  let duplicateUploadCleanupPending = false;
  if (shouldCleanupUpload) {
    let duplicateCleanupSucceeded = await cleanupUploadedFile({
      requestId,
      storageBucket,
      uploadedPath: state.uploadedPath,
      reason: "duplicate_application_retry",
      client: supabase,
    });
    if (!duplicateCleanupSucceeded) {
      duplicateCleanupSucceeded = await cleanupUploadedFile({
        requestId,
        storageBucket,
        uploadedPath: state.uploadedPath,
        reason: "duplicate_application_retry_second_attempt",
        client: supabase,
      });
    }
    if (duplicateCleanupSucceeded) {
      state.uploadedPath = "";
    } else {
      duplicateUploadCleanupPending = true;
      Sentry.withScope((scope) => {
        scope.setTag("feature", "day-nammae-apply");
        scope.setTag("request_id", requestId);
        scope.setTag("client_request_id", clientRequestId);
        scope.setTag("cleanup_reason", "duplicate_application_retry");
        scope.setContext("day_nammae_duplicate_cleanup", {
          currentUuid: uuid,
          persistedUuid,
          storageBucket,
        });
        Sentry.captureMessage(
          "Day Nammae duplicate upload cleanup failed",
          "warning",
        );
      });
    }
  }

  return { persistedUuid, duplicate, duplicateUploadCleanupPending };
}
