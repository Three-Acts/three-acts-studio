import { test } from "node:test";
import assert from "node:assert/strict";
import type { CmsRecord } from "@three-acts/sdk/cms";
import { studioContainer } from "../src/source/analytics.ts";
import { track, trackInquiryForm } from "../src/lib/enquiry-tracking.ts";

const id = "GTM-MG25X7R8";
const settings = (values: Record<string, string>) => ({ values } as CmsRecord);
test("read the Studio tag through the SDK, respect off and reject a different ID", () => {
  assert.equal(studioContainer(settings({ analyticsProvider: "", analyticsId: "", analyticsTracking: "" }), id), id);
  assert.equal(studioContainer(settings({}), id), "");
  assert.equal(studioContainer(undefined, id), "");
  const values = { analyticsProvider: "gtm", analyticsId: id, analyticsTracking: "ask" };
  assert.equal(studioContainer(settings(values)), id);
  for (const change of [{ analyticsProvider: "none" }, { analyticsTracking: "off" }, { analyticsId: "GTM-ABCDEFG" }]) {
    assert.equal(studioContainer(settings({ ...values, ...change }), id), "");
  }
});
test("only opt-in allows events, and the next event clears the lead parameters", t => {
  const dataset = { analyticsConsent: "" };
  const dataLayer: Record<string, unknown>[] = [];
  Object.assign(globalThis, { document: { documentElement: { dataset } }, window: { dataLayer } });
  t.after(() => { Reflect.deleteProperty(globalThis, "window"); Reflect.deleteProperty(globalThis, "document"); });
  for (const consent of ["", "denied"]) {
    dataset.analyticsConsent = consent;
    assert.equal(track("generate_lead", { enquiry_method: "form" }), false);
    assert.equal(trackInquiryForm("form_submit"), false);
  }
  dataset.analyticsConsent = "granted";
  track("generate_lead", { enquiry_method: "form" });
  track("media_start", { item_type: "video" });
  assert.deepEqual(dataLayer.map(d => d.event), ["generate_lead", "media_start"]);
  assert.equal(dataLayer[1].enquiry_method, undefined);
  trackInquiryForm("form_start");
  trackInquiryForm("form_submit");
  assert.deepEqual(dataLayer.slice(2).map(d => d.event), ["form_start", "form_submit", "enquiry_submitted"]);
  assert.equal(dataLayer[3].content_id, "inquiry");
  assert.equal(dataLayer[4].content_id, undefined);
});
