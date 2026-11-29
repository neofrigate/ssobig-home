import { getDayNammeCouponApiBaseUrl } from "@/features/day-nammae/upstream";
import { CouponUseResult, CouponValidationResult } from "@/features/day-nammae/types";
import { buildDayNammaeMetaEventId } from "@/utils/metaPixel";
import type { CheckoutState, CouponScheduleLookupResult } from "./types";
import {
  BASE_PRICE,
  DEFAULT_NORMAL_BOOKING_URL,
  DEFAULT_TEN_PERCENT_BOOKING_URL,
  DEFAULT_THIRTY_PERCENT_BOOKING_URL,
  DEFAULT_FIFTY_PERCENT_BOOKING_URL,
  DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE,
} from "./constants";
import { formatPrice } from "./format";

export function getCouponTargetScheduleIds(
  coupon?: Partial<CouponValidationResult> | null
) {
  const ids = new Set<string>();

  if (typeof coupon?.target_staff_schedule_id === "string") {
    const id = coupon.target_staff_schedule_id.trim();
    if (id) ids.add(id);
  }

  if (Array.isArray(coupon?.target_staff_schedule_ids)) {
    coupon.target_staff_schedule_ids.forEach((rawId) => {
      const id = typeof rawId === "string" ? rawId.trim() : "";
      if (id) ids.add(id);
    });
  }

  if (Array.isArray(coupon?.target_schedules)) {
    coupon.target_schedules.forEach((schedule) => {
      const id = String(schedule?.staff_schedule_id || schedule?.id || "").trim();
      if (id) ids.add(id);
    });
  }

  return [...ids];
}

export function getCouponTargetScheduleLabel(
  coupon?: Partial<CouponValidationResult> | null
) {
  if (typeof coupon?.target_schedule_label === "string") {
    const label = coupon.target_schedule_label.trim();
    if (label) return label;
  }

  if (Array.isArray(coupon?.target_schedules)) {
    return coupon.target_schedules
      .map((schedule) => String(schedule?.label || "").trim())
      .filter(Boolean)
      .join(", ");
  }

  return "";
}

export function getCouponReason(payload: unknown, fallbackMessage: string) {
  if (!payload || typeof payload !== "object") {
    return fallbackMessage;
  }

  if ("reason" in payload && typeof payload.reason === "string" && payload.reason) {
    return payload.reason;
  }

  if ("error" in payload && typeof payload.error === "string" && payload.error) {
    return payload.error;
  }

  if ("detail" in payload && typeof payload.detail === "string" && payload.detail) {
    return payload.detail;
  }

  return fallbackMessage;
}

export async function parseJsonResponse<T>(response: Response) {
  const rawText = await response.text();

  if (!rawText) {
    return null as T | null;
  }

  try {
    return JSON.parse(rawText) as T;
  } catch {
    return null as T | null;
  }
}

export class CouponValidationError extends Error {
  payload: CouponScheduleLookupResult | null;

  constructor(message: string, payload: CouponScheduleLookupResult | null) {
    super(message);
    this.name = "CouponValidationError";
    this.payload = payload;
  }
}

export async function requestCouponValidation(code: string, staffScheduleId: string) {
  const response = await fetch(`${getDayNammeCouponApiBaseUrl()}/validate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code, staffScheduleId }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => { throw new Error("쿠폰 확인 서버에 연결하지 못했습니다. 입력한 코드는 유지됩니다. 연결을 확인한 뒤 ‘쿠폰 확인’을 다시 눌러 주세요."); });

  const payload = await parseJsonResponse<CouponValidationResult | Record<string, unknown>>(
    response
  );

  if (!response.ok) {
    throw new CouponValidationError(
      getCouponReason(payload, DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE),
      payload && typeof payload === "object"
        ? (payload as CouponScheduleLookupResult)
        : null
    );
  }

  if (!payload || typeof payload !== "object") {
    throw new Error(DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE);
  }

  if (!("valid" in payload) || payload.valid !== true) {
    throw new CouponValidationError(
      getCouponReason(payload, "사용할 수 없는 쿠폰입니다."),
      payload as CouponScheduleLookupResult
    );
  }

  if (!("id" in payload) || typeof payload.id !== "number") {
    throw new Error(DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE);
  }

  return payload as CouponValidationResult;
}

export async function requestCouponScheduleLookup(code: string) {
  const response = await fetch(`${getDayNammeCouponApiBaseUrl()}/validate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => { throw new Error("쿠폰 확인 서버에 연결하지 못했습니다. 입력한 코드는 유지됩니다. 연결을 확인한 뒤 ‘쿠폰 확인’을 다시 눌러 주세요."); });

  const payload = await parseJsonResponse<
    CouponScheduleLookupResult | Record<string, unknown>
  >(response);

  if (!response.ok) {
    throw new Error(
      getCouponReason(payload, DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE)
    );
  }

  if (!payload || typeof payload !== "object") {
    throw new Error(DEFAULT_COUPON_VALIDATE_ERROR_MESSAGE);
  }

  return payload as CouponScheduleLookupResult;
}

export function getTodayDateParam() {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const parts = formatter.formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value || "";
  const month = parts.find((part) => part.type === "month")?.value || "";
  const day = parts.find((part) => part.type === "day")?.value || "";

  if (!year || !month || !day) {
    return "";
  }

  return `${year}-${month}-${day}`;
}

export function getScheduleDateParam(scheduleLabel: string) {
  const todayDate = getTodayDateParam();
  const dateMatch = scheduleLabel.match(/(\d{1,2})\/(\d{1,2})/);

  if (!dateMatch || !todayDate) {
    return todayDate;
  }

  const [, monthRaw, dayRaw] = dateMatch;
  const [yearRaw, todayMonthRaw, todayDayRaw] = todayDate.split("-");
  const year = Number.parseInt(yearRaw || "", 10);
  const month = Number.parseInt(monthRaw, 10);
  const day = Number.parseInt(dayRaw, 10);
  const todayMonth = Number.parseInt(todayMonthRaw || "", 10);
  const todayDay = Number.parseInt(todayDayRaw || "", 10);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    !Number.isInteger(todayMonth) ||
    !Number.isInteger(todayDay)
  ) {
    return todayDate;
  }

  const resolvedYear =
    month < todayMonth || (month === todayMonth && day < todayDay) ? year + 1 : year;

  return `${resolvedYear}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function appendStartDateTime(baseUrl: string, scheduleLabel: string) {
  try {
    const url = new URL(baseUrl);
    const startDateTime = getScheduleDateParam(scheduleLabel);

    if (startDateTime) {
      url.searchParams.set("startDateTime", startDateTime);
    }

    return url.toString();
  } catch {
    return baseUrl;
  }
}

export function getCouponDiscountRate(
  coupon?: Partial<CouponValidationResult & CouponUseResult> | null
) {
  if (!coupon) {
    return 0;
  }

  if (coupon.discount_type === "percent") {
    return typeof coupon.discount_value === "number" ? coupon.discount_value : 0;
  }

  if (coupon.discount_type === "amount" && typeof coupon.discount_value === "number") {
    if (coupon.discount_value === 3500) {
      return 10;
    }

    if (coupon.discount_value === 10500) {
      return 30;
    }

    if (coupon.discount_value === 17500) {
      return 50;
    }
  }

  const label = typeof coupon.discount_label === "string" ? coupon.discount_label : "";
  if (label.includes("100%") || label.includes("전액")) {
    return 100;
  }

  if (label.includes("반값") || label.includes("50%")) {
    return 50;
  }

  if (label.includes("30%")) {
    return 30;
  }

  if (label.includes("10%")) {
    return 10;
  }

  return 0;
}

export function getMappedBookingUrl(
  discountRate: number,
  normalLink: string
) {
  if (discountRate === 10) {
    return DEFAULT_TEN_PERCENT_BOOKING_URL;
  }

  if (discountRate === 30) {
    return DEFAULT_THIRTY_PERCENT_BOOKING_URL;
  }

  if (discountRate === 50) {
    return DEFAULT_FIFTY_PERCENT_BOOKING_URL;
  }

  return normalLink || DEFAULT_NORMAL_BOOKING_URL;
}

export function couponRequiresPayment(
  coupon?: Partial<CouponValidationResult & CouponUseResult> | null
) {
  if (!coupon) return true;
  if (coupon.requires_payment === false) return false;
  return getCouponDiscountRate(coupon) < 100;
}

export function buildCheckoutState(
  scheduleLabel: string,
  coupon?: Partial<CouponValidationResult & CouponUseResult> | null,
  clientRequestId = ""
): CheckoutState {
  const discountRate = getCouponDiscountRate(coupon);
  const normalLink =
    typeof coupon?.normal_link === "string" && coupon.normal_link.trim()
      ? coupon.normal_link.trim()
      : DEFAULT_NORMAL_BOOKING_URL;
  const isDiscounted = Boolean(coupon) &&
    (discountRate === 10 || discountRate === 30 || discountRate === 50);
  const baseUrl = isDiscounted
    ? getMappedBookingUrl(discountRate, normalLink)
    : normalLink;

  let buttonLabel = `${formatPrice(BASE_PRICE)} 결제하기`;
  let value = BASE_PRICE;
  let finalPrice = BASE_PRICE;

  if (discountRate === 10) {
    value = 31500;
    finalPrice = 31500;
  } else if (discountRate === 30) {
    value = 24500;
    finalPrice = 24500;
  } else if (discountRate === 50) {
    value = 17500;
    finalPrice = 17500;
  } else if (isDiscounted) {
    finalPrice = BASE_PRICE;
  }

  buttonLabel = `${formatPrice(finalPrice)} 구매하기`;

  return {
    url: appendStartDateTime(baseUrl, scheduleLabel),
    buttonLabel,
    value,
    originalPrice: BASE_PRICE,
    finalPrice,
    couponLabel: coupon?.discount_label || "",
    isDiscounted,
    metaCheckoutEventId: buildDayNammaeMetaEventId(
      "InitiateCheckout",
      clientRequestId || `${scheduleLabel}:${Date.now()}`
    ),
  };
}
