import assert from "node:assert/strict";
import test from "node:test";
import { officePdfBody } from "../src/lib/office-conversion.server.ts";

const enc = new TextEncoder();
function source(chunks) {
  return new Response(new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(enc.encode(chunk));
      controller.close();
    }
  }));
}
test("streams all bytes when PDF signature spans chunks", async () => {
  const body = await officePdfBody(source(["%P", "", "DF", "-1.7\n", "sample"]));
  assert.ok(body);
  assert.equal(await new Response(body).text(), "%PDF-1.7\nsample");
});
test("rejects invalid and incomplete signatures", async () => {
  for (const chunks of [[], ["%PD"], ["<html>"], ["%P", "X"]]) {
    assert.equal(await officePdfBody(source(chunks)), null);
  }
});
test("cancels upstream when the consumer cancels", async () => {
  let cancelled = false;
  const input = new Response(new ReadableStream({
    start(controller) { controller.enqueue(enc.encode("%PDF-")); },
    cancel() { cancelled = true; }
  }));
  const body = await officePdfBody(input);
  assert.ok(body);
  await body.cancel();
  assert.equal(cancelled, true);
});
