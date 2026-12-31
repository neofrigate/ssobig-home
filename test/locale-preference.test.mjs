import test from "node:test";
import assert from "node:assert/strict";
import { resolveSiteLocale } from "../src/utils/localePreference.ts";

test("a manual site language takes priority over location and browser", () => {
  const headers = new Headers({ "x-vercel-ip-country": "JP", "accept-language": "zh" });
  for (const preference of ["ko", "en", "ja", "zh"]) {
    assert.equal(resolveSiteLocale(preference, headers), preference);
  }
  for (const invalid of ["", "other", "constructor", undefined]) {
    assert.equal(resolveSiteLocale(invalid, headers), "ja");
  }
});

test("country defaults match Playroom, independent of browser language", () => {
  for (const [country, locale] of Object.entries({
    KR: "ko", jp: "ja", CN: "zh", TW: "zh", HK: "zh", MO: "zh", US: "en", DE: "en",
  })) {
    const headers = new Headers({
      "x-vercel-ip-country": country, "cf-ipcountry": "KR", "accept-language": "ko",
    });
    assert.equal(resolveSiteLocale(undefined, headers), locale, country);
  }
});

test("other country providers precede browser language when the first cannot locate the visitor", () => {
  const headers = new Headers({
    "x-vercel-ip-country": "XX", "cf-ipcountry": "JP", "x-country-code": "MO", "accept-language": "ko",
  });
  assert.equal(resolveSiteLocale(undefined, headers), "ja");
  headers.set("cf-ipcountry", "T1");
  assert.equal(resolveSiteLocale(undefined, headers), "zh");
  headers.delete("x-country-code");
  assert.equal(resolveSiteLocale(undefined, headers), "ko");
});

test("without a country, use supported browser languages by weight and then order", () => {
  for (const [accept, locale] of [
    ["ja-JP,ko-KR;q=0.8", "ja"], ["zh-Hant-TW,ko;q=0.5", "zh"],
    ["en-US,ko;q=0.9", "en"], ["fr,ja;q=0.4,ko;q=0.9", "ko"],
    ["zh;q=0.5,ja;q=0.5", "zh"], ["ja;q=0", "en"], ["", "en"], ["fr", "en"],
  ]) {
    assert.equal(resolveSiteLocale(undefined, new Headers({ "accept-language": accept })), locale, accept);
  }
});
