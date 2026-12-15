import type { ScheduleItem } from "./types";

type BookingSchedule = Pick<ScheduleItem, "scheduleDate" | "naverSlotIds">;

// Each discount is a different Naver product with its own timeslot IDs.
export function bookingLink(
  baseUrl: string,
  fallbackDate: string,
  schedule?: BookingSchedule | null,
) {
  try {
    const url = new URL(baseUrl);
    const date = schedule?.scheduleDate || fallbackDate;
    if (date) url.searchParams.set("startDateTime", date);

    const product = url.origin === "https://booking.naver.com" &&
      url.pathname.match(/^\/booking\/12\/bizes\/1378688\/items\/(\d+)\/?$/)?.[1];
    if (product) {
      url.searchParams.delete("slotId");
      const slot = schedule?.naverSlotIds?.[product];
      if (schedule?.scheduleDate && slot && /^[1-9]\d{0,19}$/.test(slot)) {
        url.searchParams.set("slotId", slot);
      }
    }
    return url.toString();
  } catch {
    return baseUrl;
  }
}
