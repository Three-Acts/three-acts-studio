import { test } from "node:test";
import assert from "node:assert/strict";
import { inquiry, sendInquiry, sourceEndpoint } from "../src/lib/studio-inquiry.ts";

const scope = { workspace: "three-acts-studio", site: "studio" };
const key = crypto.randomUUID();
const request = {
  name: "Example", email: "project@example.invalid", company: "Example Co",
  message: "Please contact us about this website.", topics: ["Design", "Site Care"],
  source: "hero", page: "https://www.threeacts.dev/contact?email=hidden#private",
};
const ok = () => Response.json({ ok: true, data: { received: true, submissionId: "receipt" } }, { status: 201 });

test("one scoped SDK request with no visitor details in the URL and no cookies", async () => {
  let count = 0;
  await sendInquiry(request, key, "refused", scope, async (url, init) => {
    ++count;
    assert.equal(url, sourceEndpoint + "?analytics=refused");
    assert.equal(init?.credentials, "omit");
    const headers = new Headers(init?.headers);
    assert.equal(headers.get("X-Workspace"), scope.workspace);
    assert.equal(headers.get("X-Site"), scope.site);
    assert.equal(headers.get("Idempotency-Key"), key);
    const data = JSON.parse(String(init?.body));
    assert.equal(data.form, "inquiry");
    assert.match(data.message, /Design, Site Care/);
    assert.match(data.message, /Opened from: hero/);
    assert.match(data.message, /Page: \/contact$/);
    assert.doesNotMatch(data.message, /hidden|private/);
    return ok();
  });
  assert.equal(count, 1);
});
test("reject wrong scope, invalid address, empty receipts and failures", async () => {
  let sent = 0;
  const fake = async () => { sent++; return ok(); };
  await assert.rejects(sendInquiry(request, key, undefined, { ...scope, site: "other" }, fake));
  await assert.rejects(sendInquiry({ ...request, email: "bad" }, key, undefined, scope, fake));
  assert.equal(sent, 0);
  for (const reply of [
    Response.json({ ok: true, data: { received: true, submissionId: "" } }),
    Response.json({ ok: true, data: { received: false, submissionId: "fake" } }),
    Response.json({ ok: false, error: { code: "rate_limit", message: "Wait" } }, { status: 429 }),
  ]) await assert.rejects(sendInquiry(request, key, undefined, scope, async () => reply));
});
test("call details survive, and a retry uses the same key", async () => {
  const call = { ...request, topics: ["20-minute call"], message: "Requested 20-minute call: 15:00 SAST" };
  assert.match(inquiry(call).message!, /15:00 SAST/);
  const keys: (string | null)[] = [];
  const fake: typeof fetch = async (_, init) => {
    keys.push(new Headers(init?.headers).get("Idempotency-Key"));
    if (keys.length === 1) throw new Error("Connection lost");
    return ok();
  };
  await assert.rejects(sendInquiry(call, key, "recorded", scope, fake));
  await sendInquiry(call, key, "recorded", scope, fake);
  assert.deepEqual(keys, [key, key]);
});
