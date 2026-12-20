import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { createClient } from "@supabase/supabase-js";
import ts from "typescript";
import { createSubmission } from "../src/features/day-nammae/submission.ts";

const src = new URL("../src/", import.meta.url);
const schedule = "01234567-abcd-4abc-8abc-0123456789ab";
const statusPath = "/api/offline/day-nammae/apply/status";
const compiled = new Map();

// Run the real hook, transport, status route and Supabase query builder.
// Only the network, clock and external integrations are replaced.
function loadModules(globals, mocks) {
  const context = vm.createContext({
    crypto, TextEncoder, TypeError, Error, FormData, File, URLSearchParams, Response, AbortSignal,
    process: { env: { SUPABASE_SERVICE_ROLE_KEY: "local-test-only" } }, ...globals,
  });
  const modules = new Map();
  function load(name, base = src) {
    if (name in mocks) return mocks[name];
    assert.match(name, /^(?:@\/|\.)/);
    const file = new URL(name.replace(/^@\//, "") + ".ts", name.startsWith("@/") ? src : base);
    if (!compiled.has(file.href)) {
      const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
      });
      compiled.set(file.href, new vm.Script(`(function(exports, require){${outputText}\n})`));
    }
    if (!modules.has(file.href)) {
      const exports = {};
      modules.set(file.href, exports);
      compiled.get(file.href).runInContext(context)(exports, key => load(key, file));
    }
    return modules.get(file.href);
  }
  return load;
}

function setup({ coupon = false, referral = false, waitlist = false } = {}) {
  const t = {
    now: 0, commit: 0, posts: [], probes: [], reads: [], logs: [], events: [], states: [],
    row: { id: 123, used_coupon_id: coupon ? 42 : null, referral_code: referral ? "ABCDEF" : null },
    receipt: { success: true, id: 42, code: "SSOBIG-12345678", discount_type: "percent",
      discount_value: 50, requires_payment: true, phone: "private", name: "private" },
    post() { t.now += 18212; throw new TypeError("Load failed"); },
  };
  const log = (...args) => t.logs.push(args);
  const load = loadModules({
    console: { warn: log, error: log, log },
    performance: { now: () => t.now },
    setTimeout(fn, ms) { t.now += ms; fn(); },
    async fetch(url, init) {
      if (url === statusPath) {
        t.probes.push({ at: t.now, body: JSON.parse(init.body), method: init.method });
        if (t.probe) return t.probe();
        return t.status(new Request("https://local.invalid" + url, init));
      }
      assert.equal(url, "/api/offline/day-nammae/apply");
      t.posts.push(init.body);
      return t.post(init);
    },
  }, {
    "@sentry/nextjs": { withScope() {} },
    "@/utils/utm": {},
    "@/utils/metaPixel": { buildDayNammaeMetaEventId: (name, id) => name + id,
      trackDayNammaeMetaStandardEvent: name => t.events.push(name) },
    "../lib/analytics": { trackEvent() {} },
    "@supabase/supabase-js": {
      createClient: (_, key, options) => createClient("https://local.invalid", key, {
        ...options,
        global: { fetch: async (url, init) => {
          const { pathname, searchParams } = new URL(url);
          t.reads.push({ pathname, searchParams, method: init.method });
          if (t.dbError) return Response.json({ message: "private" }, { status: 403 });
          if (pathname.endsWith("/day_nammae_post_submit_jobs")) {
            return Response.json([{ receipt: t.receipt }]);
          }
          return Response.json(t.now >= t.commit ? [t.row] : []);
        } },
      }),
    },
  });
  t.status = load("@/app/api/offline/day-nammae/apply/status/route").POST;
  const { useApplySubmit } = load("@/components/day-nammae/apply/hooks/useApplySubmit");
  t.params = {
    formValues: {
      gender: "여성", schedule: "1/1", staffScheduleId: schedule, phone: "01000000000",
      name: "private", birthYear: "2000", height: "170", traits: "private",
      acquisitionChannel: "광고", photo: new File(["private"], "private.jpg"),
      hasCoupon: coupon, couponCode: coupon ? "12345678" : "",
    },
    hasReferralCode: referral, referralValid: referral, activeReferralCode: referral ? "ABCDEF" : "",
    validatedCoupon: coupon ? { id: 42, code: "SSOBIG-12345678" } : null,
    couponValidationStatus: "valid", agreements: [true, true, true], isSelectedBirthYearAllowed: true,
    selectedApplicationMode: waitlist ? "waitlist_alert" : "normal",
    isWaitlistApplication: waitlist, confirmedWaitlistSchedule: "1/1",
    submittingRef: { current: false }, submissionRef: { current: null }, inAppBrowserName: "instagram",
    submitState: { applicationSubmitted: false }, setFormError() {},
    trackApplyAnalyticsEvent: name => t.events.push(name),
    setSubmitState(update) {
      t.params.submitState = typeof update === "function" ? update(t.params.submitState) : update;
      t.states.push(t.params.submitState);
    },
    setApplicationBlockedCode(code) { t.blocked = code; },
  };
  t.submit = async () => { await useApplySubmit(t.params)(); return t.params.submitState; };
  return t;
}

test("18.212s disconnect and commit 8.7s later recover one registration without photo replay", async () => {
  const t = setup();
  t.commit = 18212 + 8700;
  const [state] = await Promise.all([t.submit(), t.submit()]);
  assert.equal(state.status, "success");
  assert.equal(state.checkout.value, 35000);
  assert.equal(t.posts.length, 1);
  assert.deepEqual(t.probes.map(p => p.at), [18212, 20212, 23212, 28212]);
  assert.ok(t.states.some(s => s.message.includes("확인하고")));
  assert.equal(t.events.filter(e => e === "CompleteRegistration").length, 1);
  const { token, clientRequestId } = t.params.submissionRef.current;
  assert.equal(t.posts[0].get("client_request_id"), clientRequestId);
  assert.ok(![...t.posts[0].values()].join("").includes(token));
  assert.ok(!JSON.stringify(t.logs).includes(token));
  for (const p of t.probes) {
    assert.equal(p.method, "POST");
    assert.deepEqual(p.body, { token, clientRequestId, staffScheduleId: schedule });
  }
  assert.equal(t.reads.length, 4);
  for (const { pathname, method, searchParams } of t.reads) {
    assert.equal(method, "GET");
    assert.equal(pathname, "/rest/v1/day-nammae-request");
    assert.equal(searchParams.get("client_request_id"), "eq." + clientRequestId);
    assert.equal(searchParams.get("staff_schedule_id"), "eq." + schedule);
    assert.equal(searchParams.get("application_mode"), "eq.normal");
  }
});

test("public ID alone, another token and invalid schedule cannot query; no private fields returned", async () => {
  const t = setup({ coupon: true });
  const proof = { ...await createSubmission(), staffScheduleId: schedule };
  const request = body => t.status(new Request("https://local.invalid", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  }));
  for (const invalid of [{ token: undefined }, { token: (await createSubmission()).token },
    { staffScheduleId: "bad" }, { clientRequestId: "cdn-legacy" }]) {
    assert.equal((await request({ ...proof, ...invalid })).status, 404);
  }
  assert.equal(t.reads.length, 0);
  const response = await request(proof);
  assert.match(response.headers.get("cache-control"), /no-store/);
  const body = await response.text();
  assert.doesNotMatch(body, /private|phone|name|SSOBIG|12345678|token|referral_code/);
  assert.equal(JSON.parse(body).edgeBody.couponUse.discount_value, 50);
  assert.equal(t.reads[1].searchParams.get("request_id"), "eq.123");
  assert.equal(t.reads[1].searchParams.get("select"), "receipt:payload->couponUse");
  t.dbError = true;
  const failure = await request(proof);
  assert.equal(failure.status, 503);
  assert.deepEqual(await failure.json(), { success: false });
});

test("discount, free invitation and referral recover their own checkout", async () => {
  const paid = setup({ coupon: true });
  assert.equal((await paid.submit()).checkout.value, 17500);
  const free = setup({ coupon: true });
  free.receipt.requires_payment = false;
  free.receipt.discount_value = 100;
  const state = await free.submit();
  assert.equal(state.checkout, null);
  assert.match(state.message, /무료/);
  const referral = setup({ referral: true });
  assert.equal((await referral.submit()).checkout.value, 24500);
});

test("missing coupon receipt stays submitted, retry reads the saved receipt without repeating events", async () => {
  const t = setup({ coupon: true });
  const receipt = t.receipt;
  t.receipt = null;
  const state = await t.submit();
  assert.equal(state.status, "error");
  assert.equal(state.applicationSubmitted, true);
  assert.equal(state.checkout, null);
  t.receipt = receipt;
  assert.equal((await t.submit()).checkout.value, 17500);
  assert.equal(t.posts.length, 1);
  assert.equal(t.events.filter(e => e === "CompleteRegistration").length, 1);
});

test("unconfirmed result keeps support ID and retry checks before sending", async () => {
  const t = setup();
  t.commit = Infinity;
  const state = await t.submit();
  assert.equal(state.status, "error");
  assert.equal(state.applicationSubmitted, false);
  assert.ok(state.message.includes(t.posts[0].get("client_request_id")));
  assert.equal(t.params.submittingRef.current, false);
  t.commit = t.now;
  assert.equal((await t.submit()).status, "success");
  assert.equal(t.posts.length, 1);
});

test("short in-app failure retries once using the same ID only after a miss", async () => {
  const t = setup();
  t.commit = Infinity;
  t.post = () => {
    if (t.posts.length === 1) throw new TypeError("Load failed");
    return Response.json({ success: true, clientRequestId: t.posts[0].get("client_request_id"),
      edgeBody: { success: true } });
  };
  assert.equal((await t.submit()).status, "success");
  assert.equal(t.probes.length, 1);
  assert.equal(t.posts.length, 2);
  assert.equal(t.posts[0], t.posts[1]);
});

test("timeouts, truncated bodies and gateway failures can recover; mismatched receipts never succeed", async () => {
  for (const post of [
    () => { throw Object.assign(new Error("timed out"), { name: "TimeoutError" }); },
    () => new Response("{"),
    () => new Response("", { status: 502 }),
    () => ({ headers: new Headers(), text: () => { throw new TypeError("Load failed"); } }),
  ]) {
    const t = setup();
    t.post = post;
    assert.equal((await t.submit()).status, "success");
    assert.equal(t.posts.length, 1);
  }
  const t = setup();
  t.post = () => Response.json({ success: false });
  t.probe = () => Response.json({ success: true, clientRequestId: "wrong", applicationSubmitted: true,
    edgeBody: { success: true, couponApplied: false } });
  assert.equal((await t.submit()).status, "error");
  assert.equal(t.probes.length, 4);
});

test("business rejection and waitlist keep their original paths", async () => {
  const t = setup();
  t.post = () => Response.json({ success: false, code: "DAY_NAMMAE_APPLICATION_CLOSED" }, { status: 409 });
  await t.submit();
  assert.equal(t.blocked, "DAY_NAMMAE_APPLICATION_CLOSED");
  assert.equal(t.probes.length, 0);
  const wait = setup({ waitlist: true });
  assert.equal((await wait.submit()).status, "error");
  assert.equal(wait.probes.length, 0);
  wait.post = () => Response.json({ success: true, clientRequestId: wait.posts[0].get("client_request_id") });
  assert.match((await wait.submit()).message, /알림신청이 완료/);
  assert.equal(wait.probes.length, 0);
});

test("uncertain edge delivery preserves the photo and does not enqueue another conversion", async () => {
  for (const scenario of ["disconnect", "bad-body", "gateway", "rejected", "duplicate", "accepted"]) {
    const calls = [];
    const db = {
      from(table) {
        calls.push(table);
        return { select() { return this; }, eq() { return this; },
          maybeSingle: () => ({ data: { schedule_date: "2099-01-01", time_slot: "17:00" } }),
          upsert: () => ({ error: null }) };
      },
      storage: { from: () => ({
        upload() { calls.push("upload"); return { data: {} }; },
        remove() { calls.push("remove"); return {}; },
      }) },
    };
    const load = loadModules({
      console: { log() {}, error() {}, warn() {} }, Headers, Buffer, URL,
      fetch: async (_, { body }) => {
        calls.push("edge");
        if (scenario === "disconnect") throw new TypeError("Load failed");
        if (scenario === "bad-body") return Response.json({});
        if (scenario === "gateway") return new Response("", { status: 504 });
        if (scenario === "rejected") return Response.json(
          { errorCode: "COUPON_USE_FAILED", error: "거절" }, { status: 409 });
        const payload = JSON.parse(body);
        return Response.json({ success: true, clientRequestId: payload.clientRequestId,
          duplicate: scenario === "duplicate", uuid: scenario === "duplicate" ? "saved" : payload.uuid });
      },
    }, {
      "@sentry/nextjs": { withScope() {} }, "next/server": { NextResponse: Response },
      "@supabase/supabase-js": { createClient: () => db },
    });
    const apply = load("@/app/api/offline/day-nammae/apply/route").POST;
    const form = new FormData();
    for (const [key, value] of Object.entries({
      gender: "여성", schedule: "1/1", staffScheduleId: schedule, phone: "01000000000",
      name: "private", birthYear: String(new Date().getFullYear() - 25), height: "170",
      traits: "private", acquisitionChannel: "광고", client_request_id: "test-client-id",
      photo: new File(["private"], "test.jpg", { type: "image/jpeg" }),
    })) form.set(key, value);
    const response = await apply(new Request("https://local.invalid", { method: "POST", body: form }));
    assert.deepEqual(calls, ["staff_schedules", "upload", "edge",
      ...(["rejected", "duplicate"].includes(scenario) ? ["remove"] : []),
      ...(scenario === "accepted" ? ["day_nammae_meta_outbox"] : [])], scenario);
    assert.equal(response.status, scenario === "rejected" ? 409 :
      ["accepted", "duplicate"].includes(scenario) ? 200 : 500, scenario);
  }
});

test("normal success uses no probes, repeated clicks do not send another conversion", async () => {
  const t = setup();
  t.post = () => Response.json({
    success: true, clientRequestId: t.posts[0].get("client_request_id"), edgeBody: { success: true },
  });
  assert.equal((await t.submit()).status, "success");
  await t.submit();
  assert.equal(t.posts.length, 1);
  assert.equal(t.probes.length, 0);
  assert.equal(t.events.filter(e => e === "CompleteRegistration").length, 1);
});

test("duplicate response alone cannot confirm a different schedule or lose referral pricing", async () => {
  for (const referral of [true, false]) {
    const t = setup({ referral });
    t.post = () => Response.json({
      success: true, clientRequestId: t.posts[0].get("client_request_id"),
      edgeBody: { success: true, duplicate: true, referralCode: null },
    });
    if (!referral) t.commit = Infinity;
    const state = await t.submit();
    if (referral) assert.equal(state.checkout.value, 24500);
    else assert.equal(state.status, "error");
  }
});
