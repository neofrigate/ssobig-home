import assert from "node:assert/strict";
import test from "node:test";
import { formatPhoneNumber, phoneError } from "../src/features/day-nammae/phone.ts";

test("Korean mobile autofill normalizes before grouping", () => {
  for (const phone of ["01012345678", "010-1234-5678", "+82 10 1234 5678", "821012345678", "+82 (0)10-1234-5678"]) {
    assert.equal(formatPhoneNumber(phone), "010-1234-5678");
    assert.equal(phoneError(phone), "");
  }
});

test("incomplete, non-mobile and overlong numbers stay editable and block submission", () => {
  assert.equal(formatPhoneNumber("010123456789"), "010-1234-56789");
  assert.equal(formatPhoneNumber("+82 10-1234-56789"), "010-1234-56789");
  assert.match(phoneError("010-1234-56789"), /12자리/);
  for (const phone of ["", "010", "0101234567", "01912345678", "01112345678", "02123456789"]) {
    assert.ok(phoneError(formatPhoneNumber(phone)));
  }
});
