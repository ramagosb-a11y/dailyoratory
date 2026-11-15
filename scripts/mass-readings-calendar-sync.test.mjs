import test, { after } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { registerHooks } from "node:module";

// Keep these integration tests isolated from live Sheets, calendars and credentials.
const modules = {
  "@/config/googleCalendars": "export const getMassReadingsGoogleCalendarId = () => 'synthetic-calendar';",
  "@/lib/url": "export const absoluteUrl = path => 'https://example.test' + path;",
  "@/lib/massReadingsGoogleSheets": "export const getMassReadingsReflectionsSource = options => globalThis.__calendarSyncTestSource(options);",
};
const hooks = registerHooks({ resolve(specifier, context, nextResolve) {
  if (modules[specifier]) return { url: `data:text/javascript,${encodeURIComponent(modules[specifier])}`, shortCircuit: true };
  return nextResolve(specifier, context);
} });
const { syncScheduledMassReadingsCalendar } = await import("../src/lib/massReadingsCalendarSync.ts");
const originalFetch = globalThis.fetch;
const originalEmail = process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL;
const originalKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 1024, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
after(() => {
  globalThis.fetch = originalFetch;
  delete globalThis.__calendarSyncTestSource;
  if (originalEmail === undefined) delete process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL;
  else process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL = originalEmail;
  if (originalKey === undefined) delete process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  else process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY = originalKey;
  hooks.deregister();
});

const reflection = {
  slug: "2027-01-01-synthetic", status: "scheduled", reflectionDate: "2027-01-01",
  title: "Synthetic reflection", liturgicalDay: "Synthetic day", reflectionType: "daily-mass",
  canonicalPath: "/reflections/mass-readings/2027-01-01-synthetic", theme: "Synthetic theme", readings: [],
};

function setup({ sourceMode = "google-sheet", reflections = [reflection], events = [], failCreate = false, paginated = false } = {}) {
  process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL = "synthetic@example.test";
  process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY = privateKey;
  const calls = [];
  globalThis.__calendarSyncTestSource = async options => {
    assert.deepEqual(options, { cacheMode: "fresh", requireRemote: true });
    return { sourceMode, reflections, remoteSheetId: "synthetic-sheet" };
  };
  globalThis.fetch = async (url, init = {}) => {
    const parsed = new URL(url);
    const method = init.method || "GET";
    calls.push({ url: String(url), method, body: init.body && String(init.body) });
    if (parsed.hostname === "oauth2.googleapis.com") return Response.json({ access_token: "synthetic-token" });
    if (method === "GET") {
      if (paginated && !parsed.searchParams.has("pageToken")) return Response.json({ items: [], nextPageToken: "page-two" });
      return Response.json({ items: events });
    }
    if (method === "POST" && failCreate) return Response.json({ error: "synthetic failure" }, { status: 503 });
    if (method === "DELETE") return new Response(null, { status: 204 });
    return Response.json(JSON.parse(init.body));
  };
  return calls;
}

test("missing credentials fail without contacting Google", async () => {
  const calls = setup();
  delete process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL;
  await assert.rejects(syncScheduledMassReadingsCalendar(), /credentials are not configured/);
  assert.equal(calls.length, 0);
});

test("fallback and empty authoritative sets cannot mutate calendar events", async () => {
  for (const config of [{ sourceMode: "static-fallback" }, { reflections: [] }]) {
    const calls = setup(config);
    await assert.rejects(syncScheduledMassReadingsCalendar());
    assert.equal(calls.length, 0);
  }
});

test("remote read failure cannot mutate calendar events", async () => {
  const calls = setup();
  globalThis.__calendarSyncTestSource = async () => { throw new Error("synthetic sheet unavailable"); };
  await assert.rejects(syncScheduledMassReadingsCalendar(), /sheet unavailable/);
  assert.equal(calls.length, 0);
});

test("a repeated unchanged sync skips writes and preserves unrelated events", async () => {
  const first = setup();
  assert.equal((await syncScheduledMassReadingsCalendar()).createdCount, 1);
  const payload = JSON.parse(first.find(call => call.method === "POST" && call.url.includes("/calendars/")).body);
  const second = setup({ events: [payload, { id: "unrelated", summary: "Unmanaged event" }] });
  const result = await syncScheduledMassReadingsCalendar();
  assert.equal(result.unchangedCount, 1);
  assert.equal(second.filter(call => call.url.includes("/calendars/") && call.method !== "GET").length, 0);
});

test("a failed replacement leaves the legacy event intact", async () => {
  const calls = setup({ events: [{ id: "legacy", extendedProperties: { private: { source: "daily-oratory-mass-readings", reflectionSlug: reflection.slug } } }], failCreate: true });
  await assert.rejects(syncScheduledMassReadingsCalendar(), /503/);
  assert.equal(calls.filter(call => call.method === "DELETE").length, 0);
});

test("successful replacement precedes legacy deletion", async () => {
  const calls = setup({ events: [{ id: "legacy", extendedProperties: { private: { source: "daily-oratory-mass-readings", reflectionSlug: reflection.slug } } }] });
  await syncScheduledMassReadingsCalendar();
  const writes = calls.filter(call => call.url.includes("/calendars/") && call.method !== "GET");
  assert.deepEqual(writes.map(call => call.method), ["POST", "DELETE"]);
});

test("pagination retains managed events on later pages", async () => {
  const first = setup();
  await syncScheduledMassReadingsCalendar();
  const payload = JSON.parse(first.find(call => call.method === "POST" && call.url.includes("/calendars/")).body);
  const calls = setup({ events: [payload], paginated: true });
  assert.equal((await syncScheduledMassReadingsCalendar()).unchangedCount, 1);
  assert.equal(calls.filter(call => call.method === "GET").length, 2);
  assert.equal(calls.filter(call => call.method === "POST" && call.url.includes("/calendars/")).length, 0);
});
