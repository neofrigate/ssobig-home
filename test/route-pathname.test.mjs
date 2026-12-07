import assert from "node:assert/strict";
import test from "node:test";

import {
  NOT_FOUND_ROUTE_PATHNAME,
  segmentsToPathname,
} from "../src/lib/route-pathname.ts";

test("세그먼트가 없으면 루트 경로", () => {
  assert.equal(segmentsToPathname([]), "/");
  assert.equal(segmentsToPathname(null), "/");
});

test("정적 세그먼트를 /로 이어 붙인다", () => {
  assert.equal(
    segmentsToPathname(["offline", "11namme", "apply"]),
    "/offline/11namme/apply"
  );
});

test("동적 세그먼트는 실제 값으로 들어간다", () => {
  assert.equal(segmentsToPathname(["playroom", "kr", "abc"]), "/playroom/kr/abc");
});

test("not-found 트리는 고정 값을 돌려준다", () => {
  assert.equal(segmentsToPathname(["/_not-found"]), NOT_FOUND_ROUTE_PATHNAME);
  assert.equal(NOT_FOUND_ROUTE_PATHNAME, "/_not-found");
});

test("route group과 __DEFAULT__는 건너뛰고 __PAGE__에서 멈춘다", () => {
  assert.equal(
    segmentsToPathname(["(marketing)", "offline", "__DEFAULT__"]),
    "/offline"
  );
  assert.equal(segmentsToPathname(["offline", "__PAGE__?{}"]), "/offline");
});
