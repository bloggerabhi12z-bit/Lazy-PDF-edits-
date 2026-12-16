import { expect, test, type Page } from "@playwright/test";
import { PDFDocument, PDFName, degrees } from "pdf-lib";
import { TOOLS } from "../src/lib/tools-registry";
import { getToolSeo } from "../src/lib/tool-seo";

const base = process.env.LAZY_PDF_TEST_URL || "http://localhost:5173";

async function choose(page: Page, tool: string, pdf: PDFDocument) {
  await page.goto(new URL("/" + tool, base).href);
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: "sample.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await pdf.save()),
    });
}

async function result(page: Page) {
  const output = page.locator('a[download][href^="blob:"]').first();
  await expect(output).toBeAttached({ timeout: 20000 });
  const bytes = await output.evaluate(async (link: HTMLAnchorElement) =>
    Array.from(new Uint8Array(await (await fetch(link.href)).arrayBuffer())),
  );
  return PDFDocument.load(Uint8Array.from(bytes));
}

test("published tools explain the action and the result", () => {
  const actions = new Set<string>();
  for (const tool of TOOLS.filter((t) => t.status === "ready")) {
    const seo = getToolSeo(tool);
    expect(seo.howTo.length, tool.slug).toBeGreaterThanOrEqual(3);
    expect(seo.faqs.length, tool.slug).toBeGreaterThan(0);
    expect(actions.has(seo.howTo[1].text), tool.slug).toBe(false);
    actions.add(seo.howTo[1].text);
    expect(JSON.stringify(seo)).not.toContain("100% private");
  }
});

test("metadata reads a later declared catalog version without requiring an export", async ({
  page,
}) => {
  const pdf = await PDFDocument.create();
  pdf.addPage();
  pdf.catalog.set(PDFName.of("Version"), PDFName.of("2.0"));
  await choose(page, "edit-pdf-metadata", pdf);
  await expect(page.getByText("PDF version 2.0 · 1 page")).toBeVisible();
  await expect(page.getByText(/File header 1.7/)).toBeVisible();
  await expect(page.locator("a[download]")).toHaveCount(0);
});

test("form flattening keeps a visible answer and removes the widget", async ({ page }) => {
  const pdf = await PDFDocument.create();
  const first = pdf.addPage([300, 400]);
  const field = pdf.getForm().createTextField("city");
  field.addToPage(first, { x: 20, y: 150, width: 150, height: 30 });
  field.setText("Pune");
  await choose(page, "flatten-pdf", pdf);
  await expect(page.getByText(/1 interactive field found/)).toBeVisible();
  await page.getByRole("button", { name: "Flatten PDF", exact: true }).click();
  const doc = await result(page);
  expect(doc.getForm().getFields()).toHaveLength(0);
  expect(doc.getPage(0).node.Resources()?.has(PDFName.of("XObject"))).toBe(true);
});

test("non-form PDFs need explicit image output, including on phones", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  const pdf = await PDFDocument.create();
  pdf.addPage([235, 328]).drawText("Hello");
  await choose(page, "flatten-pdf", pdf);
  await expect(
    page.getByRole("status").filter({ hasText: "No interactive form fields found" }),
  ).toBeVisible();
  const flatten = page.getByRole("button", { name: "Flatten PDF", exact: true });
  await expect(flatten).toBeDisabled();
  await page.getByRole("radio", { name: /Flatten entire PDF/ }).check();
  await flatten.click();
  expect((await result(page)).getPage(0).getSize()).toEqual({ width: 235, height: 328 });
});

test("rotate one selected page relative to its existing rotation", async ({ page }) => {
  const pdf = await PDFDocument.create();
  pdf.addPage([250, 320]);
  pdf.addPage([250, 320]).setRotation(degrees(90));
  await choose(page, "rotate-pdf", pdf);
  await page.getByRole("button", { name: "Select page 1" }).press("Space");
  await page.getByRole("button", { name: "90° CW", exact: true }).click();
  await page.getByRole("button", { name: "Apply Rotation" }).click();
  expect((await result(page)).getPages().map((p) => p.getRotation().angle)).toEqual([0, 180]);
});

test("upcoming tools have no software claims and link to working alternatives", async ({
  page,
}) => {
  await page.goto(new URL("/translate-pdf", base).href);
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", "noindex");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("in development");
  await expect(page.locator("main a[href='/tools']")).toBeVisible();
  await expect(
    page.locator('script[type="application/ld+json"]').filter({ hasText: "SoftwareApplication" }),
  ).toHaveCount(0);
});
