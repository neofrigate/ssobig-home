import * as Sentry from "@sentry/nextjs";
import { createClient } from "@supabase/supabase-js";
import { DAY_NAMMAE_SUPABASE_URL } from "@/lib/day-nammae-apply/constants";
import { logSubmitEvent } from "@/lib/day-nammae-apply/logging";

export function createFallbackMetaEventId(
  eventName: "CompleteRegistration",
  requestId: string,
) {
  return `day-nammae:${eventName}:server:${requestId}`;
}

export function maskPhoneNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");

  if (digits.length < 4) {
    return digits || "-";
  }

  return `${"*".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}

export function getClientIp(headers: Headers) {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    headers.get("cf-connecting-ip") ||
    ""
  );
}

export async function sendDayNammaeCompleteRegistrationCapi(params: {
  request: Request;
  requestId: string;
  clientRequestId: string;
  eventId: string;
  uuid: string;
  name: string;
  phone: string;
  gender: string;
  schedule: string;
  fbp: string;
  fbc: string;
}) {
  const eventId =
    params.eventId ||
    createFallbackMetaEventId("CompleteRegistration", params.requestId);

  const clientIp = getClientIp(params.request.headers);
  const clientUserAgent = params.request.headers.get("user-agent") || "";
  const eventSourceUrl =
    params.request.headers.get("referer") ||
    "https://www.ssobig.com/offline/11namme/apply";

  const relayPayload = {
    event_id: eventId,
    event_time: Math.floor(Date.now() / 1000),
    event_source_url: eventSourceUrl,
    schedule: params.schedule,
    user_data: {
      name: params.name,
      phone: params.phone,
      gender: params.gender,
      external_id: params.uuid,
      fbp: params.fbp,
      fbc: params.fbc,
      client_ip_address: clientIp,
      client_user_agent: clientUserAgent,
    },
  };

  try {
    const client = createClient(DAY_NAMMAE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await client.from("day_nammae_meta_outbox").upsert({
      event_id: eventId,
      event_time: new Date(relayPayload.event_time * 1000).toISOString(),
      payload: relayPayload,
    }, { onConflict: "event_id", ignoreDuplicates: true });
    if (error) throw new Error(error.message);

    logSubmitEvent(
      params.requestId,
      "meta:capi:queued",
      {
        clientRequestId: params.clientRequestId,
        uuid: params.uuid,
        eventName: "CompleteRegistration",
        eventId,
        eventIdSource: params.eventId ? "client" : "server_fallback",
        hasFbp: Boolean(params.fbp),
        hasFbc: Boolean(params.fbc),
      },
      "log",
    );
  } catch (error) {
    logSubmitEvent(
      params.requestId,
      "meta:capi:error",
      {
        clientRequestId: params.clientRequestId,
        uuid: params.uuid,
        eventName: "CompleteRegistration",
        eventId,
        eventIdSource: params.eventId ? "client" : "server_fallback",
        error: error instanceof Error ? error.message : String(error),
      },
      "error",
    );
    Sentry.captureException(error, { tags: { feature: "day-nammae-capi-outbox" }, extra: { eventId } });
  }
}
