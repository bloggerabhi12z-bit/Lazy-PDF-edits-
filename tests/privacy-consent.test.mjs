import assert from "node:assert/strict";
import test from "node:test";
import { parseAnalyticsChoice, mayLoadAnalytics } from "../src/lib/privacy-consent.ts";

test("analytics is denied by default and on unexpected stored values", () => {
  for (const value of [null, undefined, "", "true", "accepted", "denied", false, {}]) {
    assert.equal(mayLoadAnalytics(value), false);
  }
});
test("only explicit opt-in permits analytics", () => {
  assert.equal(parseAnalyticsChoice("granted"), "granted");
  assert.equal(parseAnalyticsChoice("denied"), "denied");
  assert.equal(parseAnalyticsChoice("other"), null);
  assert.equal(mayLoadAnalytics("granted"), true);
});
