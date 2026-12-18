import assert from "node:assert/strict";
import test from "node:test";
import { getVisibleDayNammeSchedules } from "../src/features/day-nammae/scheduleWindow.ts";

const schedules = [
  { scheduleDate: "2027-01-09", title: "15:00" },
  { scheduleDate: "2027-01-01", title: "19:00" },
  { scheduleDate: "2026-12-31", title: "19:30" },
  { scheduleDate: "2027-01-08", title: "19:30" },
  { scheduleDate: "2026-12-17", title: "19:30" },
  { scheduleDate: "2027-01-01", title: "9:30" },
  { scheduleDate: "2026-12-18", title: "19:30" },
];

function visible(todayKst) {
  return getVisibleDayNammeSchedules(schedules, todayKst).map(
    ({ scheduleDate, title }) => [scheduleDate, title]
  );
}

test("the KST window includes today through day 21 in chronological order across years", () => {
  assert.deepEqual(visible("2026-12-18"), [
    ["2026-12-18", "19:30"],
    ["2026-12-31", "19:30"],
    ["2027-01-01", "9:30"],
    ["2027-01-01", "19:00"],
    ["2027-01-08", "19:30"],
  ]);
});

test("on New Year's Day the previous December drops out", () => {
  assert.deepEqual(visible("2027-01-01"), [
    ["2027-01-01", "9:30"],
    ["2027-01-01", "19:00"],
    ["2027-01-08", "19:30"],
    ["2027-01-09", "15:00"],
  ]);
});
