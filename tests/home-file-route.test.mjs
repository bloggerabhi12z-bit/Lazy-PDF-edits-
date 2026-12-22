import assert from "node:assert/strict";
import test from "node:test";
import { homeFileActions } from "../src/lib/home-file-route.ts";

test("offers several compatible actions for a single PDF", () => {
  assert.deepEqual(homeFileActions(["a.PDF"]), [
    "compress", "edit", "split", "rotate", "pdf-to-jpg", "pdf-to-word",
  ]);
});

test("routes other supported single files", () => {
  const expected = [
    ["a.DOCX", "word-to-pdf"], ["a.xls", "excel-to-pdf"], ["a.xlsx", "excel-to-pdf"],
    ["a.jpeg", "jpg-to-pdf"], ["a.pptx", "powerpoint-to-pdf"], ["a.htm", "html-to-pdf"],
  ];
  for (const [file, route] of expected) assert.deepEqual(homeFileActions([file]), [route]);
});

test("routes supported batches without discarding files", () => {
  assert.deepEqual(homeFileActions(["a.pdf", "b.PDF"]), ["merge"]);
  assert.deepEqual(homeFileActions(["a.jpg", "b.jpeg"]), ["jpg-to-pdf"]);
  assert.deepEqual(homeFileActions(["a.png", "b.PNG"]), ["png-to-pdf"]);
});

test("rejects mixed, unsupported and single-file-only batches", () => {
  for (const input of [[], ["a.doc"], ["a.ppt"], ["a.pdf", "b.docx"], ["a.docx", "b.docx"], ["a.png", "b.jpg"], ["a.xlsx", "b.xls"]]) {
    assert.deepEqual(homeFileActions(input), []);
  }
});
