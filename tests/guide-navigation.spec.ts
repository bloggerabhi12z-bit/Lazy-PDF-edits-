import { test, expect } from "@playwright/test";
import { TOOLS, CATEGORIES } from "../src/lib/tools-registry";

const base = process.env.LAZY_PDF_TEST_URL || "http://localhost:5173";

test("every published tool is reachable through a category", async ({ page }) => {
  await page.goto(new URL("/tools", base).href);
  await expect(page.getByTestId("header-sign-in")).toBeEnabled();
  for (const category of CATEGORIES) {
    await page
      .getByRole("group", { name: "Tool categories" })
      .getByRole("button", { name: category.label, exact: true })
      .click();
    const expected = TOOLS.filter((t) => t.category === category.id && t.status === "ready");
    expect(expected.length).toBeGreaterThan(0);
    const results = page.getByRole("region", { name: category.label, exact: true });
    await expect(results.getByRole("link")).toHaveCount(expected.length);
    const links = await results.getByRole("link").evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
    expect(links.sort()).toEqual(expected.map((t) => "/" + t.seoSlug).sort());
  }
});

test("find the PDF version guide on mobile and reach the checker", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto(new URL("/blog", base).href);
  await expect(page.getByTestId("header-sign-in")).toBeEnabled();
  await page.getByRole("searchbox").fill("1.4 vs 1.7");
  await expect(page.getByRole("status").filter({ hasText: "1 guide" })).toBeVisible();
  await page.locator('main a[href="/blog/pdf-version-differences-explained"]').click();
  await page.getByRole("link", { name: "Check PDF version", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Check PDF Version");
  await expect(page.locator('input[type="file"]')).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("verification is present without sending analytics or ad requests when declined", async ({
  page,
}) => {
  const requests: string[] = [];
  await page.route(/googletagmanager|googlesyndication|doubleclick|google-analytics/, (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto(base);
  await expect(page.locator('meta[name="google-adsense-account"]')).toHaveAttribute(
    "content",
    /^ca-pub-\d{16}$/,
  );
  await expect(page.getByTestId("header-sign-in")).toBeEnabled();
  await page.getByRole("button", { name: "Privacy choices", exact: true }).click();
  await page.getByRole("complementary", { name: "Privacy choices", exact: true })
    .getByRole("button", { name: "Decline optional" }).click();
  await page.goto(new URL("/flatten-pdf", base).href);
  await expect(page.getByRole("button", { name: "Flatten PDF", exact: true })).toBeVisible();
  expect(requests).toEqual([]);
});
