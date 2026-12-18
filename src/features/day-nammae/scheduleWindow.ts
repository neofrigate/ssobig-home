import type { ScheduleItem } from "./types";

const DAY_NAMMAE_PUBLIC_WINDOW_DAYS = 21;

function addIsoDateDays(isoDate: string, days: number) {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "";

  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days)
  );
  return date.toISOString().slice(0, 10);
}

function getTodayKst() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const byType = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );
  return `${byType.year}-${byType.month}-${byType.day}`;
}

function startMinutes(schedule: ScheduleItem) {
  const time = schedule.title.match(/^(\d+):(\d+)/);
  return time ? Number(time[1]) * 60 + Number(time[2]) : 0;
}

export function getVisibleDayNammeSchedules(
  scheduleData: ScheduleItem[],
  todayKst = getTodayKst()
) {
  const windowEnd = addIsoDateDays(todayKst, DAY_NAMMAE_PUBLIC_WINDOW_DAYS);
  if (!windowEnd) return [];

  return scheduleData
    .filter(
      ({ scheduleDate }) => scheduleDate >= todayKst && scheduleDate <= windowEnd
    )
    .sort((a, b) =>
      a.scheduleDate.localeCompare(b.scheduleDate) || startMinutes(a) - startMinutes(b)
    );
}
