import * as phoneUtils from "../src/features/day-nammae/phone.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";
import * as errors from "../src/features/day-nammae/waitlistAlertErrors.ts";
import * as cutoff from "../src/features/day-nammae/applicationCutoff.ts";
import * as integrity from "../src/lib/day-nammae-application-integrity.ts";
import * as edgeErrors from "../src/lib/day-nammae-edge-errors.ts";

const APPLY_MODULE_PREFIX = "@/lib/day-nammae-apply/";
const APPLY_MODULE_DIR = new URL("../src/lib/day-nammae-apply/", import.meta.url);
const ROUTE_URL = new URL("../src/app/api/offline/day-nammae/apply/route.ts", import.meta.url);

// Transpiles route.ts and every @/lib/day-nammae-apply/* module it reaches into
// one vm context, so the injected fakes (Sentry, supabase, fetch, console)
// apply inside the split modules too. Other imports must be in `imports`.
function loadRouteModule(imports, globals) {
  const context = vm.createContext(globals);
  const cache = new Map();
  const load = (fileUrl) => {
    const key = fileUrl.href;
    if (cache.has(key)) return cache.get(key).exports;
    const module = { exports: {} };
    cache.set(key, module);
    const { outputText } = ts.transpileModule(readFileSync(fileUrl, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    });
    const run = vm.runInContext(`(function (module, exports, require) {\n${outputText}\n})`, context);
    run(module, module.exports, name => {
      if (name.startsWith(APPLY_MODULE_PREFIX)) {
        return load(new URL(`${name.slice(APPLY_MODULE_PREFIX.length)}.ts`, APPLY_MODULE_DIR));
      }
      assert.ok(name in imports, name);
      return imports[name];
    });
    return module.exports;
  };
  return load(ROUTE_URL);
}

async function submitWithEdgeResponse(status, body, fields = {}) {
  const captured = [];
  const logs = [];
  const scope = { setTag() {}, setContext() {}, setFingerprint() {}, setExtra() {} };
  const imports = {
    "@/features/day-nammae/phone": phoneUtils,
    "@/features/day-nammae/waitlistAlertErrors": errors,
    "@/features/day-nammae/applicationCutoff": cutoff,
    "@/lib/day-nammae-application-integrity": integrity,
    "@/lib/day-nammae-edge-errors": edgeErrors,
    "@/features/day-nammae/referral": {},
    "@sentry/nextjs": { withScope: fn => fn(scope), captureException: e => captured.push(e) },
    "next/server": { NextResponse: Response },
    "@supabase/supabase-js": { createClient() { throw new Error("Unexpected database mutation"); } },
  };
  const route = loadRouteModule(imports, {
    process: { env: { SUPABASE_SERVICE_ROLE_KEY: "test-only" } },
    console: Object.fromEntries(["log", "warn", "error"].map(level => [level, (...args) => logs.push({ level, args })])),
    fetch: async () => Response.json(body, { status }),
    Request, Response, Headers, URL, FormData, File, Blob, Date, Math, Error, crypto: globalThis.crypto,
  });
  const form = new FormData();
  for (const [key, value] of Object.entries({
    gender: "여성", schedule: "10/24 (토) 15:00", name: "테스트", phone: "01000000000",
    applicationMode: "waitlist_alert", client_request_id: "test-waitlist-approved", ...fields,
  })) form.set(key, value);
  const response = await route.POST(new Request("http://localhost/api/offline/day-nammae/apply", { method: "POST", body: form }));
  return { response, body: await response.json(), captured, logs };
}

test("already approved refusal returns actionable guidance without Sentry or error logs", async () => {
  const result = await submitWithEdgeResponse(400, { success: false, error: errors.WAITLIST_ALERT_ALREADY_APPROVED_EDGE_MESSAGE });
  assert.equal(result.response.status, 400);
  assert.equal(result.body.code, errors.WAITLIST_ALERT_ALREADY_APPROVED_CODE);
  assert.equal(result.body.userMessage, errors.WAITLIST_ALERT_ALREADY_APPROVED_MESSAGE);
  assert.ok(result.body.requestId);
  assert.equal(result.captured.length, 0);
  assert.equal(result.logs.filter(log => log.level === "error").length, 0);
});

test("closed waitlist keeps existing guidance without Sentry", async () => {
  const result = await submitWithEdgeResponse(400, { error: "waitlist alert is not available for this schedule" });
  assert.equal(result.response.status, 400);
  assert.match(result.body.userMessage, /마감된 일정/);
  assert.equal(result.captured.length, 0);
});

test("unexpected backend failure remains a server error reported to Sentry", async () => {
  const result = await submitWithEdgeResponse(500, { error: "database connection failed" });
  assert.equal(result.response.status, 500);
  assert.equal(result.captured.length, 1);
  assert.match(result.body.userMessage, /문의 코드/);
  assert.doesNotMatch(result.body.userMessage, /database/);
});

test("4xx with errorCode and message is returned to the user without Sentry", async () => {
  const result = await submitWithEdgeResponse(409, { errorCode: "WAITLIST_REJECTED", error: "알림 신청 대상이 아닙니다." });
  assert.equal(result.response.status, 409);
  assert.equal(result.body.errorCode, "WAITLIST_REJECTED");
  assert.equal(result.body.userMessage, "알림 신청 대상이 아닙니다.");
  assert.equal(result.body.error, "알림 신청 대상이 아닙니다.");
  assert.equal(result.captured.length, 0);
  assert.equal(result.logs.filter(log => log.level === "error").length, 0);
});

test("edge failures reach Sentry with a stable English message", async () => {
  const result = await submitWithEdgeResponse(502, { errorCode: "UPSTREAM", error: "서버 오류" });
  assert.equal(result.response.status, 500);
  assert.equal(result.captured.length, 1);
  assert.equal(result.captured[0].message, "Day Nammae waitlist alert edge request failed (status 502)");
});

test("client preserves the approved refusal code and server guidance", () => {
  const file = new URL("../src/components/day-nammae/apply/lib/submit-transport.ts", import.meta.url);
  const source = ts.createSourceFile(file.pathname, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const names = ["isSubmitFailureCode", "getResponseErrorCode", "buildResponseFailureMessage"];
  const functions = source.statements
    .filter(node => ts.isFunctionDeclaration(node) && names.includes(node.name?.text))
    .map(node => node.getText(source).replace(/^export /, "")).join("\n");
  const { outputText } = ts.transpileModule(functions, { compilerOptions: { target: ts.ScriptTarget.ES2022 } });
  const client = vm.runInNewContext(outputText + ";({ getResponseErrorCode, buildResponseFailureMessage })", {
    WAITLIST_ALERT_ALREADY_APPROVED_CODE: errors.WAITLIST_ALERT_ALREADY_APPROVED_CODE,
    isDayNammaeApplicationErrorCode: cutoff.isDayNammaeApplicationErrorCode,
  });
  assert.equal(client.getResponseErrorCode({ code: errors.WAITLIST_ALERT_ALREADY_APPROVED_CODE }), errors.WAITLIST_ALERT_ALREADY_APPROVED_CODE);
  assert.equal(client.buildResponseFailureMessage({ userMessage: errors.WAITLIST_ALERT_ALREADY_APPROVED_MESSAGE }, null), errors.WAITLIST_ALERT_ALREADY_APPROVED_MESSAGE);
});

test("invalid phones stop both types of application before reaching the backend", async () => {
  for (const applicationMode of ["normal", "waitlist_alert"]) {
    for (const phone of ["", "019-1234-5678", "010123456789"]) {
      const result = await submitWithEdgeResponse(200, { success: true }, { applicationMode, phone });
      assert.equal(result.response.status, 400);
      assert.equal(result.body.errorCode, "INVALID_PHONE");
      assert.equal(result.body.applicationSubmitted, false);
      assert.equal(result.captured.length, 0);
    }
  }
});
