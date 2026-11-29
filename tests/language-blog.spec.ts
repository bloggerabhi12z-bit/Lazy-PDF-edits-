import { test, expect } from "@playwright/test";
import { POSTS, getPost } from "../src/lib/blog-data";
import { LANGUAGE_CATALOG, LOCALIZED_TOOL_SLUGS, getPublishedLanguage } from "../src/lib/languages";
import { LANGUAGE_ANNOUNCEMENT_SLUG, LANGUAGE_GUIDE_PREFIX } from "../src/lib/language-blog";
const base = process.env.LAZY_PDF_TEST_URL || "http://localhost:5173";

test("every catalog entry has a unique guide and correct indexing policy", () => {
  expect(new Set(POSTS.map(p=>p.slug)).size).toBe(POSTS.length);
  for(const language of LANGUAGE_CATALOG) {
    const post = getPost(LANGUAGE_GUIDE_PREFIX + language.code)!;
    expect(post).toBeDefined();
    expect(post.language).toBe(language.code);
    expect(post.noindex).toBe(!getPublishedLanguage(language.code));
    for(const slug of LOCALIZED_TOOL_SLUGS) expect(post.content).toContain("(/" + slug + ")");
    expect(getPost(LANGUAGE_ANNOUNCEMENT_SLUG)!.content).toContain("/blog/" + post.slug);
  }
});
test("Marathi guide is localized and linked to the eight tools", async ({page}) => {
  await page.goto(new URL("/blog/lazy-pdf-guide-mr",base).href);
  await expect(page.locator("html")).toHaveAttribute("lang","mr");
  await expect(page.locator("article")).toHaveAttribute("lang","mr");
  await expect(page.getByRole("heading",{level:1})).toContainText("मराठीत");
  for(const slug of LOCALIZED_TOOL_SLUGS) await expect(page.locator("article a[href='/"+slug+"']")).toBeVisible();
  await expect(page.locator('link[rel="alternate"][hreflang="hi"]')).toHaveAttribute("href","https://www.lazypdf.in/blog/lazy-pdf-guide-hi");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href","https://www.lazypdf.in/blog/lazy-pdf-guide-mr");
});
test("Arabic guide has right-to-left article direction", async ({page}) => {
  await page.goto(new URL("/blog/lazy-pdf-guide-ar",base).href);
  await expect(page.locator("article")).toHaveAttribute("dir","rtl");
});
test("Manipuri draft is accessible but excluded from search and sitemap", async ({page,request}) => {
  await page.goto(new URL("/blog/lazy-pdf-guide-mni",base).href);
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content","noindex,follow");
  await expect(page.getByText("Provisional translation · language support planned")).toBeVisible();
  const sitemap = await request.get(new URL("/sitemap.xml",base).href);
  const xml=await sitemap.text();
  expect(xml).toContain("/blog/lazy-pdf-guide-mr");
  expect(xml).not.toContain("/blog/lazy-pdf-guide-mni");
  const rss=await request.get(new URL("/rss.xml",base).href);
  expect(await rss.text()).not.toContain("storied-longma-4c5c8e.netlify.app");
});
