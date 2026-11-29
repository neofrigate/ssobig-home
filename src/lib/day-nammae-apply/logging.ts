export function buildResponseHeaders(requestId: string, clientRequestId = "") {
  const headers = new Headers({
    "x-ssobig-request-id": requestId,
  });

  if (clientRequestId) {
    headers.set("x-ssobig-client-request-id", clientRequestId);
  }

  return headers;
}

export function logSubmitEvent(
  requestId: string,
  stage: string,
  details: Record<string, unknown> = {},
  level: "log" | "warn" | "error" = "log",
) {
  const prefix = `[day-nammae/apply][${requestId}][${stage}]`;

  if (level === "error") {
    console.error(prefix, details);
    return;
  }

  if (level === "warn") {
    console.warn(prefix, details);
    return;
  }

  console.log(prefix, details);
}
