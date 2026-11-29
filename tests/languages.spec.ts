import { test, expect } from "@playwright/test";
import { LANGUAGE_CATALOG, LOCALIZED_TOOL_SLUGS, getPublishedLanguage } from "../src/lib/languages";
import { SHARED_COPY, SHARED_KEYS, DRAFT_TOOL_COPY } from "../src/lib/shared-language-copy";
import { PDFDocument } from "pdf-lib";
const base = process.env.LAZY_PDF_TEST_URL || "http://localhost:5173";
test("all 73 locales have a selectable preference and shared text", () => {
  expect(LANGUAGE_CATALOG).toHaveLength(73);
  expect(LANGUAGE_CATALOG.filter(l=>l.group==="in")).toHaveLength(22);
  for(const l of LANGUAGE_CATALOG) if(l.code!=="en") expect(SHARED_COPY[l.code]).toHaveLength(SHARED_KEYS.length);
  expect(Object.keys(DRAFT_TOOL_COPY)).toHaveLength(9);
});
test("Marathi localizes navigation and compressor settings without changing route or selected file", async ({page}) => {
  await page.goto(new URL("/compress-pdf",base).href);
  const pdf=await PDFDocument.create();pdf.addPage([300,400]);const bytes=await pdf.save();
  await page.locator("input[type=file]").first().setInputFiles({name:"do-not-translate.pdf",mimeType:"application/pdf",buffer:Buffer.from(bytes)});
  await expect(page.getByText("do-not-translate.pdf",{exact:true})).toBeVisible();
  await page.getByTestId("language-picker").click();
  await page.locator("#language-search").fill("Marathi");
  await page.getByRole("button",{name:/मराठी/}).click();
  await expect(page).toHaveURL(/\/compress-pdf$/);
  await page.keyboard.press("Escape");
  // Close the popup via the backdrop when focus is outside it.
  const close=page.getByRole("button",{name:"Close language selector"});
  if(await close.isVisible())await close.click({position:{x:5,y:100}});
  await expect(page.getByText("do-not-translate.pdf",{exact:true})).toBeVisible();
  await expect(page.getByRole("heading",{level:1})).toHaveText("PDF चा आकार कमी करा");
  await expect(page.getByText("कम्प्रेशन सेटिंग्ज",{exact:true})).toBeVisible();
  await expect(page.getByText("सर्व साधने",{exact:true}).first()).toBeAttached();
  await page.reload();
  await expect(page.getByRole("heading",{level:1})).toHaveText("PDF चा आकार कमी करा");
});
test("a previously planned locale can be selected but is labelled provisional", async ({page})=>{
  await page.goto(base);
  await page.getByTestId("language-picker").click();
  await page.locator("#language-search").fill("Manipuri");
  await expect(page.getByText("Limited · draft",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:/Manipuri/}).click();
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem("lazy-pdf-language"))).toBe("mni");
});
test("Arabic directory keeps RTL and is not indexed until complete", async({page})=>{
  await page.goto(new URL("/ar",base).href);
  await expect(page.locator("main")).toHaveAttribute("dir","rtl");
  await expect(page.locator("html")).toHaveAttribute("lang","ar");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content","noindex,follow");
  for(const slug of LOCALIZED_TOOL_SLUGS)await expect(page.locator("main a[href='/"+slug+"']")).toBeVisible();
});
