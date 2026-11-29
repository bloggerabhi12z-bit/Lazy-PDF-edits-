import { test, expect } from "@playwright/test";
import { LANGUAGE_CATALOG, LOCALIZED_TOOL_SLUGS, getPublishedLanguage } from "../src/lib/languages";
const base = process.env.LAZY_PDF_TEST_URL || "http://localhost:5173";
test("catalog covers every scheduled Indian language and more than fifty translated locales", () => {
  expect(LANGUAGE_CATALOG.filter(l=>l.group==="in").map(l=>l.code).sort()).toEqual(["as","bn","brx","doi","gu","hi","kn","kok","ks","mai","ml","mni","mr","ne","or","pa","sa","sat","sd","ta","te","ur"].sort());
  expect(LANGUAGE_CATALOG.filter(l=>getPublishedLanguage(l.code)).length).toBeGreaterThan(50);
  expect(new Set(LANGUAGE_CATALOG.map(l=>l.code)).size).toBe(LANGUAGE_CATALOG.length);
});
test("Marathi directory and selected tool controls are translated", async ({page}) => {
  await page.goto(base);
  await page.getByRole("button",{name:"Choose website language"}).click();
  await page.getByRole("searchbox",{name:"Choose a language"}).fill("Marathi");
  await page.getByRole("link",{name:/मराठी/}).click();
  await expect(page).toHaveURL(/\/mr$/);
  await expect(page.locator("html")).toHaveAttribute("lang","mr");
  await expect(page.locator("main")).toHaveAttribute("dir","ltr");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content","noindex,follow");
  await expect(page.locator("main a[href='/compress-pdf']")).toBeVisible();
  await page.locator("main a[href='/compress-pdf']").click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("PDF चा आकार कमी करा");
  await expect(page.getByText("फाइल निवडा",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Choose website language"}).click();
  await page.getByRole("searchbox",{name:"Choose a language"}).fill("English");
  await page.getByRole("link",{name:/English/}).click();
  await expect(page).toHaveURL(/\/$/);
});
test("Arabic directory uses right-to-left direction and canonical preview URL", async ({page}) => {
  await page.goto(new URL("/ar",base).href);
  await expect(page.locator("main")).toHaveAttribute("dir","rtl");
  await expect(page.locator("html")).toHaveAttribute("lang","ar");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href","https://www.lazypdf.in/ar");
  for (const slug of LOCALIZED_TOOL_SLUGS) await expect(page.locator("main a[href='/"+slug+"']")).toBeVisible();
});
test("incomplete language entries are not advertised as translated", async ({page}) => {
  await page.goto(base);
  await page.getByRole("button",{name:"Choose website language"}).click();
  await page.getByRole("searchbox",{name:"Choose a language"}).fill("Santali");
  await expect(page.getByText("Planned",{exact:true})).toBeVisible();
  await expect(page.getByRole("link",{name:/Santali/})).toHaveCount(0);
});
