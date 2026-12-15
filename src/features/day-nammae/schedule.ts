import { DAY_NAMMAE_FALLBACK_SCHEDULE } from "./constants";
import {
  buildDayNammeAgeRange,
  getDayNammeBirthYearsForAgeRange,
  isBirthYearAllowedForAgeRange,
} from "./age";
import { DayNammeApplicationMode, ScheduleItem } from "./types";

const DAY_NAMMAE_WAITLIST_UI_ENABLED = true;
export const DAY_NAMMAE_PUBLIC_WINDOW_DAYS = 21;

interface RawScheduleItem {
  staffScheduleId?: string | null;
  staff_schedule_id?: string | null;
  scheduleDate?: string | null;
  naverSlotIds?: Record<string, string>;
  schedule_date?: string | null;
  schedule: string;
  closeStatus?: string;
  maxCapacity: number;
  exposedTotal: number;
  exposedFemale: number;
  exposedMale: number;
  status?: string;
  waitlistAvailableFemale?: boolean;
  waitlistAvailableMale?: boolean;
  waitlistAlertFemale?: number;
  waitlistAlertMale?: number;
  waitlistAlertTotal?: number;
  ageRangeKey?: string | null;
  age_range_key?: string | null;
  ageMin?: number | null;
  ageMax?: number | null;
  birthYearMin?: number | null;
  birthYearMax?: number | null;
  ageRangeLabel?: string | null;
}

function getOptionalNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number.parseInt(value, 10);
    return Number.isInteger(parsed) ? parsed : null;
  }
  return null;
}

export function parseDayNammeSchedule(data: RawScheduleItem[]): ScheduleItem[] {
  return data
    .map((item) => {
      const title = item.schedule?.trim();
      if (!title) {
        return null;
      }

      const dateMatch = title.match(/(\d+\/\d+\s*\([^)]+\))/);
      const dateStr = dateMatch ? dateMatch[1] : "";

      const timeMatch = title.match(/\d+:\d+/);
      const timeStr = timeMatch ? timeMatch[0] : "";

      const gameTitle = title.replace(/\d+\/\d+\s*\([^)]+\)\s*\d+:\d+\s*/, "").trim();
      const cleanTitle = timeStr ? `${timeStr} ${gameTitle}` : gameTitle;
      const ageRange = buildDayNammeAgeRange(
        item.ageRangeKey || item.age_range_key,
        {
          birthYearMin: getOptionalNumber(item.birthYearMin),
          birthYearMax: getOptionalNumber(item.birthYearMax),
          label: item.ageRangeLabel || null,
        }
      );

      return {
        staffScheduleId: String(
          item.staffScheduleId || item.staff_schedule_id || ""
        ).trim(),
        scheduleDate: String(
          item.scheduleDate || item.schedule_date || ""
        ).trim(),
        ...(item.naverSlotIds ? { naverSlotIds: item.naverSlotIds } : {}),
        date: dateStr,
        title: cleanTitle,
        fullLabel: title,
        applicants: {
          total: item.exposedTotal || 0,
          female: item.exposedFemale || 0,
          male: item.exposedMale || 0,
        },
        maxCapacity: item.maxCapacity || 40,
        status: item.closeStatus || item.status || "",
        ageRange,
        waitlistAvailable: {
          female: item.waitlistAvailableFemale === true,
          male: item.waitlistAvailableMale === true,
        },
        waitlistAlerts: {
          total: item.waitlistAlertTotal || 0,
          female: item.waitlistAlertFemale || 0,
          male: item.waitlistAlertMale || 0,
        },
      };
    })
    .filter((item): item is ScheduleItem => item !== null)
    .sort((a, b) => {
      const parseDate = (item: ScheduleItem) => {
        const dateMatch = item.date.match(/(\d+)\/(\d+)/);
        const timeMatch = item.title.match(/^(\d+):(\d+)/);
        const month = dateMatch ? parseInt(dateMatch[1], 10) : 0;
        const day = dateMatch ? parseInt(dateMatch[2], 10) : 0;
        const hour = timeMatch ? parseInt(timeMatch[1], 10) : 0;
        const minute = timeMatch ? parseInt(timeMatch[2], 10) : 0;
        return month * 100000 + day * 1000 + hour * 60 + minute;
      };

      return parseDate(a) - parseDate(b);
    });
}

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

export function getDayNammeFallbackSchedule(
  todayKst = getTodayKst()
): ScheduleItem[] {
  return getVisibleDayNammeSchedules(
    parseDayNammeSchedule(DAY_NAMMAE_FALLBACK_SCHEDULE),
    todayKst
  );
}

export function getDayNammeScheduleLabel(schedule: ScheduleItem) {
  return `${schedule.date} ${schedule.title}`.trim();
}

export function getVisibleDayNammeSchedules(
  scheduleData: ScheduleItem[],
  todayKst = getTodayKst()
) {
  const windowEnd = addIsoDateDays(todayKst, DAY_NAMMAE_PUBLIC_WINDOW_DAYS);
  if (!windowEnd) return [];

  return scheduleData.filter(
    (schedule) =>
      schedule.scheduleDate >= todayKst && schedule.scheduleDate <= windowEnd
  );
}

export function getDayNammeBirthYearsForSchedule(
  schedule: ScheduleItem | null | undefined
) {
  const ageRange = schedule?.ageRange || buildDayNammeAgeRange("20_35");
  return getDayNammeBirthYearsForAgeRange(ageRange);
}

export function isDayNammeBirthYearAllowed(
  birthYear: string,
  schedule: ScheduleItem | null | undefined
) {
  const ageRange = schedule?.ageRange || buildDayNammeAgeRange("20_35");
  return isBirthYearAllowedForAgeRange(birthYear, ageRange);
}

export function isDayNammeScheduleWaitlistSelectable(
  schedule: ScheduleItem,
  gender: "남" | "여" | ""
) {
  if (!DAY_NAMMAE_WAITLIST_UI_ENABLED) {
    return false;
  }

  if (gender === "여") {
    return schedule.waitlistAvailable.female === true;
  }

  if (gender === "남") {
    return schedule.waitlistAvailable.male === true;
  }

  return false;
}

export function isDayNammeScheduleSelectable(
  schedule: ScheduleItem,
  gender: "남" | "여" | ""
) {
  return (
    schedule.status !== "전체마감" &&
    !(gender === "여" && schedule.status === "여자마감") &&
    !(gender === "남" && schedule.status === "남자마감")
  ) || isDayNammeScheduleWaitlistSelectable(schedule, gender);
}

export function getDayNammeScheduleApplicationMode(
  schedule: ScheduleItem,
  gender: "남" | "여" | ""
): DayNammeApplicationMode {
  return isDayNammeScheduleWaitlistSelectable(schedule, gender)
    ? "waitlist_alert"
    : "normal";
}

export function getDayNammeScheduleHelperText(
  schedule: ScheduleItem,
  gender: "남" | "여" | ""
) {
  if (isDayNammeScheduleWaitlistSelectable(schedule, gender)) {
    return "알림신청 가능";
  }

  if (!gender && schedule.status === "전체마감") {
    return schedule.waitlistAvailable.female || schedule.waitlistAvailable.male
      ? "성별 선택 후 확인"
      : "알림마감";
  }

  if (gender === "여" && schedule.status === "여자마감") return "알림마감";
  if (gender === "남" && schedule.status === "남자마감") return "알림마감";
  if (schedule.status === "전체마감") return "전체 마감";
  if (
    !gender &&
    (schedule.status === "여자마감" || schedule.status === "남자마감")
  ) {
    return "성별 선택 후 확인";
  }

  return schedule.status || "신청 가능";
}

export function getDayNammeScheduleHelperDescription(
  schedule: ScheduleItem,
  gender: "남" | "여" | ""
) {
  if (isDayNammeScheduleWaitlistSelectable(schedule, gender)) {
    return "마감 일정이지만 자리가 생기면 신청 가능 안내를 다시 보내드려요.";
  }

  if (!gender && schedule.status === "전체마감") {
    return schedule.waitlistAvailable.female || schedule.waitlistAvailable.male
      ? "성별에 따라 알림신청 가능 여부가 달라져요."
      : "대기 알림 신청도 마감된 일정이에요.";
  }

  if (gender === "여" && schedule.status === "여자마감") {
    return "여성 대기 알림 신청도 마감된 일정이에요.";
  }

  if (gender === "남" && schedule.status === "남자마감") {
    return "남성 대기 알림 신청도 마감된 일정이에요.";
  }

  if (!gender && (schedule.status === "여자마감" || schedule.status === "남자마감")) {
    return "성별에 따라 신청 가능 여부가 달라져요.";
  }

  return `현재 ${schedule.applicants.total}/${schedule.maxCapacity}명 신청`;
}
