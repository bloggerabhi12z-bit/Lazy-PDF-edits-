import assert from "node:assert/strict";
import test from "node:test";
import { homeFileRoute } from "../src/lib/home-file-route.ts";

test("routes supported single files", () => {
  for (const [file, route] of [["a.PDF","compress"],["a.DOCX","word-to-pdf"],["a.xls","excel-to-pdf"],["a.xlsx","excel-to-pdf"],["a.jpeg","jpg-to-pdf"],["a.pptx","powerpoint-to-pdf"],["a.htm","html-to-pdf"]]) assert.equal(homeFileRoute([file]), route);
});
test("routes supported batches", () => {
  assert.equal(homeFileRoute(["a.pdf","b.PDF"]), "merge");
  assert.equal(homeFileRoute(["a.jpg","b.jpeg"]), "jpg-to-pdf");
  assert.equal(homeFileRoute(["a.png","b.PNG"]), "png-to-pdf");
});
test("rejects mixed, unsupported and single-file-only batches", () => {
  for (const input of [[],["a.doc"],["a.ppt"],["a.pdf","b.docx"],["a.docx","b.docx"],["a.png","b.jpg"],["a.xlsx","b.xls"]]) assert.equal(homeFileRoute(input), null);
});
