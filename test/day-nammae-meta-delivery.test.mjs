import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';

// route.ts plus the modules it was split into (src/lib/day-nammae-apply/).
const route = [
  'src/app/api/offline/day-nammae/apply/route.ts',
  ...readdirSync('src/lib/day-nammae-apply').filter(name => name.endsWith('.ts')).sort()
    .map(name => `src/lib/day-nammae-apply/${name}`),
].map(file => readFileSync(file, 'utf8')).join('\n');
// LoveBuddiesApplyFlow.tsx plus the modules it was split into (same folder).
const flow = readdirSync('src/components/day-nammae/apply', { recursive: true })
  .filter(name => /\.tsx?$/.test(name)).sort()
  .map(name => readFileSync(`src/components/day-nammae/apply/${name}`, 'utf8')).join('\n');
test('server conversions persist in a private outbox instead of a best-effort cross-project request', () => {
  assert.match(route, /from\("day_nammae_meta_outbox"\)\.upsert/);
  assert.match(route, /onConflict: "event_id", ignoreDuplicates: true/);
  assert.doesNotMatch(route, /DAY_NAMMAE_CAPI_RELAY_SECRET/);
  assert.match(route, /metaCapiContext:[\s\S]*client_ip_address: getClientIp\(request.headers\)/);
  assert.match(route, /day-nammae-capi-outbox/);
});
test('registration uses the browser conversion ID and does not pretend to be purchase revenue', () => {
  const event = flow.slice(flow.indexOf('trackDayNammaeMetaStandardEvent("CompleteRegistration"'), flow.indexOf('trackDayNammaeMetaStandardEvent("CompleteRegistration"') + 300);
  assert.match(event, /eventId: completeRegistrationEventId/);
  assert.doesNotMatch(event, /value:/);
});
test('optional registration value does not remove real content and checkout prices', () => {
  const source = readFileSync('src/utils/metaPixel.ts', 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const calls = [];
  const context = { exports: {}, window: { fbq: (...args) => calls.push(args) }, console };
  vm.createContext(context); vm.runInContext(compiled, context);
  const track = context.exports.trackDayNammaeMetaStandardEvent;
  track('CompleteRegistration', { eventId: 'fixture' });
  assert.equal(calls[0][2].value, undefined);
  assert.equal(calls[0][2].currency, undefined);
  track('InitiateCheckout', { value: 24500, eventId: 'checkout' });
  assert.equal(calls[1][2].value, 24500);
  assert.equal(calls[1][2].currency, 'KRW');
  assert.doesNotMatch(source, /safeFbq\("track",\s*"Purchase"/);
});
