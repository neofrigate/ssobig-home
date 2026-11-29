import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DAY_NAMMAE_APPLICATION_CLOSED_CODE,
  DAY_NAMMAE_APPLICATION_CLOSED_MESSAGE,
  DAY_NAMMAE_SCHEDULE_INVALID_CODE,
  DAY_NAMMAE_SCHEDULE_INVALID_MESSAGE,
  evaluateDayNammaeApplicationCutoff,
  isDayNammaeStaffScheduleId,
} from "@/features/day-nammae/applicationCutoff";
import { createDayNammaeSupabaseError } from "@/lib/day-nammae-edge-errors";
import { DayNammaeApplicationError } from "@/lib/day-nammae-apply/application-error";
import {
  DAY_NAMMAE_AGE_RANGES,
  HEIC_HEIF_FILE_PATTERN,
  HEIC_HEIF_MIME_TYPES,
} from "@/lib/day-nammae-apply/constants";

export function getKstCurrentYear() {
  const year = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
  }).format(new Date());

  return Number.parseInt(year, 10);
}

export function getDayNammaeAgeRange(value: unknown) {
  const key = String(value || "").trim();
  const configuredRange = DAY_NAMMAE_AGE_RANGES[key];

  if (configuredRange) {
    return configuredRange;
  }

  const keyRangeMatch = key.match(/^(\d{2})_(\d{2})$/);
  if (keyRangeMatch) {
    const min = Number.parseInt(keyRangeMatch[1], 10);
    const max = Number.parseInt(keyRangeMatch[2], 10);
    if (Number.isInteger(min) && Number.isInteger(max) && min <= max) {
      return { min, max };
    }
  }

  return DAY_NAMMAE_AGE_RANGES["20_35"];
}

export function parseBirthYear(value: unknown) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!/^\d{4}$/.test(digits)) return null;
  const year = Number.parseInt(digits, 10);
  return Number.isInteger(year) ? year : null;
}

export function getBirthYearBounds(ageRangeKey: string) {
  const currentYear = getKstCurrentYear();
  const range = getDayNammaeAgeRange(ageRangeKey);

  return {
    minBirthYear: currentYear - range.max + 1,
    maxBirthYear: currentYear - range.min + 1,
    ageMin: range.min,
    ageMax: range.max,
  };
}

export function buildAgeRangeErrorMessage(
  bounds: ReturnType<typeof getBirthYearBounds>,
) {
  return `선택한 회차는 ${bounds.ageMin}~${bounds.ageMax}세(${bounds.minBirthYear}년생~${bounds.maxBirthYear}년생)만 신청할 수 있습니다.`;
}

export async function validateApplicationScheduleAndBirthYear(params: {
  supabase: SupabaseClient;
  staffScheduleId: string;
  birthYear: string;
}) {
  const { supabase, staffScheduleId, birthYear } = params;
  if (!isDayNammaeStaffScheduleId(staffScheduleId)) {
    throw new DayNammaeApplicationError(
      DAY_NAMMAE_SCHEDULE_INVALID_CODE,
      DAY_NAMMAE_SCHEDULE_INVALID_MESSAGE,
      400,
    );
  }

  const { data, error } = await supabase
    .from("staff_schedules")
    .select("age_range_key, schedule_date, time_slot")
    .eq("id", staffScheduleId)
    .maybeSingle();

  if (error) {
    throw createDayNammaeSupabaseError("staff_schedules lookup", error);
  }

  const scheduleRow = data as {
    age_range_key?: unknown;
    schedule_date?: unknown;
    time_slot?: unknown;
  } | null;
  if (!scheduleRow) {
    throw new DayNammaeApplicationError(
      DAY_NAMMAE_SCHEDULE_INVALID_CODE,
      DAY_NAMMAE_SCHEDULE_INVALID_MESSAGE,
      400,
    );
  }

  const cutoff = evaluateDayNammaeApplicationCutoff({
    scheduleDate: scheduleRow.schedule_date,
    timeSlot: scheduleRow.time_slot,
  });
  if (!cutoff.valid) {
    throw new DayNammaeApplicationError(
      DAY_NAMMAE_SCHEDULE_INVALID_CODE,
      DAY_NAMMAE_SCHEDULE_INVALID_MESSAGE,
      400,
    );
  }
  if (cutoff.closed) {
    throw new DayNammaeApplicationError(
      DAY_NAMMAE_APPLICATION_CLOSED_CODE,
      DAY_NAMMAE_APPLICATION_CLOSED_MESSAGE,
      409,
    );
  }

  const bounds = getBirthYearBounds(
    String(scheduleRow?.age_range_key || "20_35"),
  );
  const parsedBirthYear = parseBirthYear(birthYear);
  if (
    parsedBirthYear !== null &&
    parsedBirthYear >= bounds.minBirthYear &&
    parsedBirthYear <= bounds.maxBirthYear
  ) {
    return;
  }

  throw new Error(buildAgeRangeErrorMessage(bounds));
}

export function isUnsupportedHeicLikeFile(file: File) {
  const normalizedType = file.type.trim().toLowerCase();

  return (
    HEIC_HEIF_MIME_TYPES.has(normalizedType) ||
    HEIC_HEIF_FILE_PATTERN.test(file.name)
  );
}
