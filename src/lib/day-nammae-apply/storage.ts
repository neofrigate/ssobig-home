import { STORAGE_ERROR_BODY_PREVIEW_LIMIT } from "@/lib/day-nammae-apply/constants";
import { toObjectRecord } from "@/lib/day-nammae-apply/edge-response";
import { logSubmitEvent } from "@/lib/day-nammae-apply/logging";

export function getFetchInputUrl(input: Parameters<typeof fetch>[0]) {
  if (typeof input === "string") {
    return input;
  }

  if (input instanceof URL) {
    return input.toString();
  }

  return input.url;
}

export function getFetchInputMethod(
  input: Parameters<typeof fetch>[0],
  init?: Parameters<typeof fetch>[1],
) {
  if (init?.method) {
    return init.method;
  }

  if (typeof Request !== "undefined" && input instanceof Request) {
    return input.method;
  }

  return "GET";
}

export function summarizeStorageFetchUrl(rawUrl: string) {
  try {
    const url = new URL(rawUrl);

    return {
      storageHost: url.host,
      storagePath: url.pathname,
    };
  } catch (error) {
    return {
      storageUrlParseError:
        error instanceof Error ? error.message : String(error),
    };
  }
}

export function summarizeStorageResponseBody(bodyText: string) {
  const summary: Record<string, unknown> = {
    storageResponseBodyLength: bodyText.length,
  };
  const trimmedBody = bodyText.trim();

  if (!trimmedBody) {
    return summary;
  }

  summary.storageResponseBodyPreview =
    trimmedBody.length > STORAGE_ERROR_BODY_PREVIEW_LIMIT
      ? `${trimmedBody.slice(0, STORAGE_ERROR_BODY_PREVIEW_LIMIT)}...[truncated]`
      : trimmedBody;

  try {
    const parsedBody = JSON.parse(trimmedBody);
    const parsedSummary = summarizeUnknownError(parsedBody);

    if (Object.keys(parsedSummary).length > 0) {
      summary.storageResponseBody = parsedSummary;
    }
  } catch (error) {
    summary.storageResponseBodyParseError =
      error instanceof Error ? error.message : String(error);
  }

  return summary;
}

export function createStorageDebugFetch(
  onStorageHttpError: (context: Record<string, unknown>) => void,
): typeof fetch {
  return async (input, init) => {
    const startedAt = Date.now();
    const response = await fetch(input, init);

    if (!response.ok) {
      let responseBodyContext: Record<string, unknown>;

      try {
        responseBodyContext = summarizeStorageResponseBody(
          await response.clone().text(),
        );
      } catch (error) {
        responseBodyContext = {
          storageResponseBodyReadError:
            error instanceof Error ? error.message : String(error),
        };
      }

      onStorageHttpError({
        storageHttpMethod: getFetchInputMethod(input, init),
        ...summarizeStorageFetchUrl(getFetchInputUrl(input)),
        storageHttpStatus: response.status,
        storageHttpStatusText: response.statusText,
        storageResponseContentType: response.headers.get("content-type") || "",
        storageResponseContentLength:
          response.headers.get("content-length") || "",
        storage_fetch_ms: Date.now() - startedAt,
        ...responseBodyContext,
      });
    }

    return response;
  };
}

export function summarizeUnknownError(error: unknown) {
  const record = toObjectRecord(error);
  const summary: Record<string, unknown> = {};

  if (error instanceof Error) {
    summary.name = error.name;
    summary.message = error.message;
  } else if (typeof error === "string") {
    summary.message = error;
  }

  const fields = [
    "code",
    "status",
    "statusCode",
    "details",
    "hint",
    "error",
  ] as const;

  for (const field of fields) {
    const value = record?.[field];
    if (value !== undefined && value !== null && value !== "") {
      summary[field] = value;
    }
  }

  return summary;
}

export function summarizeStorageUploadData(data: unknown) {
  const record = toObjectRecord(data);
  if (!record) {
    return null;
  }

  const summary: Record<string, unknown> = {};
  const fields = ["id", "path", "fullPath"] as const;

  for (const field of fields) {
    const value = record[field];
    if (typeof value === "string" && value) {
      summary[field] = value;
    }
  }

  return Object.keys(summary).length > 0 ? summary : null;
}

export function buildStorageUploadFailureMessage(
  errorSummary: Record<string, unknown>,
) {
  const message =
    typeof errorSummary.message === "string" && errorSummary.message.trim()
      ? errorSummary.message
      : "unknown storage error";
  const annotations: string[] = [];

  if (typeof errorSummary.code === "string" && errorSummary.code) {
    annotations.push(`code=${errorSummary.code}`);
  }

  const status =
    typeof errorSummary.status === "number" ||
    typeof errorSummary.status === "string"
      ? errorSummary.status
      : typeof errorSummary.statusCode === "number" ||
          typeof errorSummary.statusCode === "string"
        ? errorSummary.statusCode
        : null;

  if (status !== null) {
    annotations.push(`status=${status}`);
  }

  return annotations.length > 0
    ? `사진 업로드 실패: ${message} (${annotations.join(", ")})`
    : `사진 업로드 실패: ${message}`;
}

export async function cleanupUploadedFile(params: {
  requestId: string;
  storageBucket: string;
  uploadedPath: string;
  reason: string;
  client: {
    storage: {
      from: (bucket: string) => {
        remove: (
          paths: string[],
        ) => Promise<{ error: { message: string } | null }>;
      };
    };
  };
}) {
  const { requestId, storageBucket, uploadedPath, reason, client } = params;

  logSubmitEvent(requestId, "storage:cleanup:start", {
    storageBucket,
    uploadedPath,
    cleanupReason: reason,
  });

  const { error } = await client.storage
    .from(storageBucket)
    .remove([uploadedPath]);

  if (error) {
    logSubmitEvent(
      requestId,
      "storage:cleanup:error",
      {
        storageBucket,
        uploadedPath,
        cleanupReason: reason,
        error: error.message,
      },
      "error",
    );
    return false;
  }

  logSubmitEvent(requestId, "storage:cleanup:success", {
    storageBucket,
    uploadedPath,
    cleanupReason: reason,
  });
  return true;
}
