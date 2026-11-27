import assert from "node:assert/strict";
import test from "node:test";
import { officeBindings, withOfficeBindings } from "../src/lib/office-bindings.server.ts";

test("Nitro bindings survive a cloned request", async () => {
  const request = Object.assign(new Request("https://lazypdf.in/api/word-to-pdf"), { runtime: { cloudflare: { env: { DOCX_CONVERTER_URL: "https://example.com", DOCX_CONVERTER_SECRET: "synthetic-test-value" } } } });
  await withOfficeBindings(request, undefined, async () => {
    await Promise.resolve();
    assert.equal(officeBindings(request.clone()).DOCX_CONVERTER_SECRET, "synthetic-test-value");
    assert.equal(officeBindings(request.clone()).DOCX_CONVERTER_URL, "https://example.com");
  });
});
test("concurrent requests retain separate bindings", async () => {
  const req = new Request("https://lazypdf.in");
  await Promise.all(["first", "second"].map(value => withOfficeBindings(req, { DOCX_CONVERTER_SECRET: value }, async () => {
    await Promise.resolve();
    assert.equal(officeBindings(req).DOCX_CONVERTER_SECRET, value);
  })));
});
