import { DEFAULT_WAITLIST_ALERT_API_URL } from "@/lib/day-nammae-apply/constants";

export function getRequiredString(formData: FormData, key: string) {
  const value = formData.get(key);

  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${key} 값이 비어 있습니다.`);
  }

  return value.trim();
}

export function generateUuid() {
  const now = new Date();
  const timestamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
    String(now.getHours()).padStart(2, "0"),
    String(now.getMinutes()).padStart(2, "0"),
    String(now.getSeconds()).padStart(2, "0"),
  ].join("");
  const randomSuffix = Array.from(crypto.getRandomValues(new Uint8Array(6)))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();

  return `ID${timestamp}-${randomSuffix}`;
}

export function sanitizeFileName(fileName: string) {
  return fileName
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

export function createRequestId() {
  return `dn-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
}

export function getOptionalString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function getOptionalPositiveInt(formData: FormData, key: string) {
  const value = formData.get(key);
  if (typeof value !== "string") {
    return null;
  }

  const parsed = Number.parseInt(value.trim(), 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function getApplicationMode(formData: FormData) {
  const value = formData.get("applicationMode");
  return value === "waitlist_alert" ? "waitlist_alert" : "normal";
}

export function getWaitlistAlertApiUrl() {
  return (
    process.env.DAY_NAMMAE_WAITLIST_ALERT_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_DAY_NAMMAE_WAITLIST_ALERT_API_URL?.trim() ||
    DEFAULT_WAITLIST_ALERT_API_URL
  );
}

export function parseDebugClientContext(rawValue: FormDataEntryValue | null) {
  if (typeof rawValue !== "string" || !rawValue.trim()) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch (error) {
    return {
      rawValue,
      parseError: error instanceof Error ? error.message : String(error),
    };
  }

  return { rawValue };
}
