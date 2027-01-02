import assert from "node:assert/strict";
import test from "node:test";
import { getToolSeo } from "../src/lib/tool-seo.ts";

const tool = { slug: "compress", name: "Compress PDF", keywords: ["compress pdf"], description: "Reduce PDF size." };
test("compression SEO survives generic overrides", () => {
  const seo = getToolSeo(tool);
  assert.match(seo.metaTitle, /100 KB, 200 KB or 1 MB/);
  assert.match(seo.metaDescription, /set a target/i);
  assert.match(seo.h1, /KB or MB/);
  assert.ok(seo.useCases.some(item => item.title.includes("Resumes")));
  assert.ok(seo.faqs.some(item => item.q.includes("1 MB")));
  assert.ok(seo.features.includes("Adaptive image quality and DPI"));
});
test("compression SEO accurately discloses limits and image-based output", () => {
  const seo = getToolSeo(tool);
  const copy = JSON.stringify(seo);
  assert.match(copy, /50 MB/);
  assert.match(copy, /searchable text/);
  assert.match(copy, /no target is guaranteed/i);
  const oneMegabyte = seo.faqs.find(item => item.q === "How do I compress a PDF to 1 MB?");
  assert.ok(oneMegabyte);
  assert.match(oneMegabyte.a, /1,048,576-byte cap/);
  assert.match(oneMegabyte.a, /1,000,000 bytes/);
});
