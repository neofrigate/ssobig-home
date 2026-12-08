import assert from "node:assert/strict";
import test from "node:test";

import {
  getKstDateKey,
  isStaffRecruitPopupActive,
  shouldShowStaffRecruitPopup,
} from "../src/lib/staff-recruit-popup.ts";

const config = { enabled: true, endAt: "2026-12-31T23:59:59+09:00" };

test("종료 시각 전에는 활성, 지나면 비활성", () => {
  assert.equal(
    isStaffRecruitPopupActive(new Date("2026-12-31T23:59:58+09:00"), config),
    true
  );
  assert.equal(
    isStaffRecruitPopupActive(new Date("2026-12-31T23:59:59+09:00"), config),
    true
  );
  assert.equal(
    isStaffRecruitPopupActive(new Date("2027-01-01T00:00:00+09:00"), config),
    false
  );
});

test("enabled가 false면 비활성", () => {
  assert.equal(
    isStaffRecruitPopupActive(new Date("2026-12-05T12:00:00+09:00"), {
      ...config,
      enabled: false,
    }),
    false
  );
});

test("endAt이 null이면 무기한 활성", () => {
  assert.equal(
    isStaffRecruitPopupActive(new Date("2099-01-01T00:00:00Z"), {
      enabled: true,
      endAt: null,
    }),
    true
  );
});

test("기본 설정은 모집 종료로 꺼져 있다(2026-12-08)", () => {
  assert.equal(isStaffRecruitPopupActive(new Date("2026-12-08T00:00:00Z")), false);
  assert.equal(isStaffRecruitPopupActive(new Date("2027-01-01T00:00:00Z")), false);
});

test("KST 날짜 키는 UTC 15:00에서 바뀐다", () => {
  assert.equal(getKstDateKey(new Date("2026-12-05T14:59:59Z")), "2026-12-05");
  assert.equal(getKstDateKey(new Date("2026-12-05T15:00:00Z")), "2026-12-06");
  assert.equal(getKstDateKey(new Date("2026-12-31T15:00:00Z")), "2027-01-01");
});

test("오늘 닫았으면 숨기고 어제 닫았으면 표시", () => {
  const now = new Date("2026-12-05T03:00:00Z"); // KST 12-05 12:00
  assert.equal(
    shouldShowStaffRecruitPopup({ now, hiddenDate: "2026-12-05", config }),
    false
  );
  assert.equal(
    shouldShowStaffRecruitPopup({ now, hiddenDate: "2026-12-04", config }),
    true
  );
  assert.equal(
    shouldShowStaffRecruitPopup({ now, hiddenDate: null, config }),
    true
  );
});

test("KST 자정이 지나면 전날 숨김이 풀린다", () => {
  const hiddenDate = "2026-12-05";
  assert.equal(
    shouldShowStaffRecruitPopup({
      now: new Date("2026-12-05T14:59:59Z"),
      hiddenDate,
      config,
    }),
    false
  );
  assert.equal(
    shouldShowStaffRecruitPopup({
      now: new Date("2026-12-05T15:00:00Z"),
      hiddenDate,
      config,
    }),
    true
  );
});

test("저장값이 이상한 문자열이면 표시", () => {
  const now = new Date("2026-12-05T03:00:00Z");
  for (const hiddenDate of ["", "garbage", "1733367600000", "2026/12/05"]) {
    assert.equal(shouldShowStaffRecruitPopup({ now, hiddenDate, config }), true);
  }
});

test("종료 후에는 숨김 기록이 없어도 표시하지 않음", () => {
  assert.equal(
    shouldShowStaffRecruitPopup({
      now: new Date("2027-01-01T00:00:00+09:00"),
      hiddenDate: null,
      config,
    }),
    false
  );
});
