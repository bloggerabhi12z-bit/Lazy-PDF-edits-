import assert from "node:assert/strict";
import test from "node:test";
import { compressionProfiles, searchCompression } from "../src/lib/compression-target.ts";

async function run(start, target, sizes) {
  const visited = [];
  const fits = [];
  await searchCompression(start, target, async index => {
    visited.push(index);
    return { byteLength: sizes[index] };
  }, (candidate, index) => { if (target && candidate.byteLength <= target) fits.push(index); });
  return { visited, fits };
}

test("profiles progressively reduce resolution and quality", () => {
  for (let i = 1; i < compressionProfiles.length; i++) {
    assert.ok(compressionProfiles[i].dpi < compressionProfiles[i-1].dpi);
    assert.ok(compressionProfiles[i].quality < compressionProfiles[i-1].quality);
  }
});
test("no target tries just the selected profile", async () => {
  assert.deepEqual((await run(1, 0, [90,60,40,30,20,10,5])).visited, [1]);
});
test("large miss jumps and backfills the skipped higher-quality profile", async () => {
  const r = await run(1, 20, [120,100,19,15,12,9,5]);
  assert.deepEqual(r.visited, [1,3,2]);
  assert.equal(Math.min(...r.fits), 2);
});
test("exact target stops the search", async () => {
  assert.deepEqual((await run(2, 40, [90,60,40,30,20,10,5])).visited, [2]);
});
test("unattainable targets terminate at the minimum profile without repeating", async () => {
  const r = await run(0, 1, [90,60,40,30,20,10,5]);
  assert.equal(r.visited.at(-1), compressionProfiles.length-1);
  assert.equal(new Set(r.visited).size, r.visited.length);
  assert.equal(r.fits.length, 0);
});
test("encoder errors propagate for safe fallback", async () => {
  await assert.rejects(searchCompression(1, 20, async () => { throw new Error("render failure"); }, () => {}), /render failure/);
});
