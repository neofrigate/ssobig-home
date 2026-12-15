import assert from "node:assert/strict";
import test from "node:test";
import { bookingLink } from "../src/features/day-nammae/bookingLink.ts";

const base = "https://booking.naver.com/booking/12/bizes/1378688/items/";
const day = "2026-12-26";
const afternoon = { scheduleDate: day, naverSlotIds: { "6629371": "101" } };
const evening = {
  scheduleDate: day,
  naverSlotIds: { "6629371": "102", "7577876": "202", "7553757": "302" },
};

test("Saturday checkout preselects the chosen time on the actual product", () => {
  for (const [schedule, product, slot] of [
    [afternoon, "6629371", "101"], [evening, "6629371", "102"],
    [evening, "7577876", "202"], [evening, "7553757", "302"],
  ]) {
    const url = new URL(bookingLink(base + product + "?src=test", "2027-12-26", schedule));
    assert.equal(url.searchParams.get("startDateTime"), day);
    assert.equal(url.searchParams.get("slotId"), slot);
    assert.equal(url.searchParams.get("src"), "test");
  }
});

test("no inferred slot for an unavailable product, missing inventory or invalid ID", () => {
  for (const schedule of [afternoon, null, {scheduleDate: day, naverSlotIds: {"7577876": "123&extra"}}]) {
    assert.equal(bookingLink(base+"7577876?slotId=42", day, schedule), base+"7577876?startDateTime="+day);
  }
  assert.equal(bookingLink("https://example.com/6629371", day, evening), "https://example.com/6629371?startDateTime="+day);
});
