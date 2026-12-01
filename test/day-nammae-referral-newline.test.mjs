import assert from "node:assert/strict";
import test from "node:test";
import { unstable_doesMiddlewareMatch, getRedirectUrl } from "next/experimental/testing/server.js";
import { NextRequest } from "next/server.js";
import { middleware, config } from "../src/middleware.ts";

const origin = "https://www.ssobig.com";
const path = "/offline/11namme/apply";

test("wrapped referral links recover the application path and original code", () => {
  const query = "?ref=ABC123&utm_source=a%20b&note=x%0Ay";
  for (const br of ["%0A", "%0d", "%0D%0A"]) {
    for (let i = 1; i <= path.length; i++) {
      const url = path.slice(0, i) + br + path.slice(i) + query;
      assert.ok(unstable_doesMiddlewareMatch({ config, url }));
      assert.equal(getRedirectUrl(middleware(new NextRequest(origin + url))), origin + path + query);
    }
    const wrapped = path + query.replace("ref=ABC", "r" + br + "ef=A" + br + "BC");
    assert.ok(unstable_doesMiddlewareMatch({ config, url: wrapped }));
    assert.equal(getRedirectUrl(middleware(new NextRequest(origin + wrapped))), origin + path + query);
  }
});

test("clean links, unrelated routes and truncated paths pass through", () => {
  for (const url of [path + "?ref=ABC123", path + "?note=a%0Ab", "/offline/11n", "/other%0Apath?ref=ABC123"]) {
    assert.equal(middleware(new NextRequest(origin + url)).headers.get("location"), null);
  }
});
