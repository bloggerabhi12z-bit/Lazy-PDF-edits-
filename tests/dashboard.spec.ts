import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { HISTORY_LIMIT, parseWorkspace } from "../src/lib/local-workspace";

const base = process.env.LAZY_PDF_TEST_URL || "http://localhost:5173";
const key = "lazy-pdf:workspace:v1:sample-one";

test("workspace drops unknown tools, stale fields, invalid dates and older exports", () => {
  expect(parseWorkspace("bad data").exports).toEqual([]);
  const data = parseWorkspace(
    JSON.stringify({
      favorites: ["compress", "compress", "unknown", "translate", null],
      exports: [
        { slug: "merge", at: -5 },
        { slug: "unavailable", at: 1 },
        ...Array.from({ length: 70 }, (_, i) => ({
          slug: "split",
          at: 100 - i,
          filename: "private.pdf",
        })),
      ],
    }),
  );
  expect(data.favorites).toEqual(["compress"]);
  expect(data.exports).toHaveLength(HISTORY_LIMIT);
  expect(data.exports[0]).toEqual({ slug: "split", at: 100 });
});

// Only stub the local Vite module boundary. No real accounts, tokens or server changes.
async function testAccount(page: Page) {
  test.skip(!["localhost", "127.0.0.1"].includes(new URL(base).hostname), "Local dev server only");
  await page.addInitScript(() => {
    localStorage.setItem("lazy-pdf-auth-session", "1");
    localStorage.setItem("lazy-pdf:analytics-consent:v1", "denied");
  });
  await page.route(/\/src\/lib\/firebase-auth\.ts(\?.*)?$/, (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
      export const isFirebaseConfigured = true, githubEnabled = false;
      let callback;
      export const toAccount = u=>u;
      export async function getFirebaseClient() {
        return {auth:{},sdk:{onIdTokenChanged:(_,fn) => {
          const id = sessionStorage.getItem("fixture-account") || "sample-one";
          callback = fn;
          fn({id,email:id+"@example.test",user_metadata:{}});
          return ()=>{callback=undefined};
        }}};
      }
      export async function signOutAccount(){callback?.(null);}
    `,
    }),
  );
  await page.goto(new URL("/dashboard", base).href);
  await expect(page.getByText("sample-one@example.test")).toBeVisible({ timeout: 15000 });
}

async function makeExport(page: Page) {
  const pdf = await PDFDocument.create();
  const sheet = pdf.addPage([300, 400]);
  pdf.getForm().createTextField("city").addToPage(sheet);
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: "private-name.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await pdf.save()),
    });
  await expect(page.getByText(/1 interactive field found/)).toBeVisible();
  await page.getByRole("button", { name: "Flatten PDF", exact: true }).click();
  await expect(page.locator('a[download][href^="blob:"]').first()).toBeAttached({ timeout: 20000 });
}

test("favorites, real exports, pause and confirmed clearing survive page changes", async ({
  page,
}) => {
  await testAccount(page);
  await expect(page.getByText("No exports yet")).toBeVisible();
  await page.getByRole("button", { name: "Choose tools" }).click();
  await page.getByRole("textbox", { name: "Search tools" }).fill("flatten");
  await page.getByRole("button", { name: "Add Flatten PDF to favorites" }).click();
  await page.keyboard.press("Escape");
  await page.reload();
  await page.getByRole("main").getByRole("link", { name: "Flatten PDF", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Remove Flatten PDF from favorites" }),
  ).toBeVisible();
  await makeExport(page);
  const records = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
  expect(records.exports).toEqual([{ slug: "flatten", at: expect.any(Number) }]);
  expect(JSON.stringify(records)).not.toMatch(/private-name|example\.test|blob:/);
  await page.getByRole("link", { name: "Dashboard" }).click();
  await page.getByRole("button", { name: "Pause history" }).click();
  await page.getByRole("link", { name: "Open Flatten PDF" }).click();
  await makeExport(page);
  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(page.locator("main time")).toHaveCount(1);
  await page.getByRole("button", { name: "Resume history" }).click();
  await page.getByRole("button", { name: "Clear history" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator("main time")).toHaveCount(1);
  await page.getByRole("button", { name: "Clear history" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Clear history" }).click();
  await expect(page.getByText("No exports yet")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Remove Flatten PDF from favorites" }),
  ).toBeVisible();
});

test("mobile dashboard keeps accounts separate and hides activity on sign out", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await testAccount(page);
  await page.getByRole("button", { name: "Add Merge PDF to favorites" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.evaluate(() => sessionStorage.setItem("fixture-account", "sample-two"));
  await page.reload();
  await expect(page.getByText("sample-two@example.test")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add Merge PDF to favorites" })).toBeVisible();
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign in to dashboard" })).toBeVisible();
  await expect(page.getByText("Favorite tools", { exact: true })).toHaveCount(0);
});

test("a blocked workspace cannot prevent an export", async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = function (k: string) {
      if (k.startsWith("lazy-pdf:workspace:"))
        throw new DOMException("Storage blocked", "SecurityError");
      return original.call(this, k);
    };
  });
  await testAccount(page);
  await expect(page.getByText(/Browser storage is blocked/)).toBeVisible();
  await page.goto(new URL("/flatten-pdf", base).href);
  await expect(page.getByRole("button", { name: "Add Flatten PDF to favorites" })).toBeVisible();
  await makeExport(page);
});

test("guests can export without creating account history", async ({ page }) => {
  await page.goto(new URL("/flatten-pdf", base).href);
  await makeExport(page);
  await expect(page.getByRole("button", { name: "Add Flatten PDF to favorites" })).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((k) => k.startsWith("lazy-pdf:workspace:")),
    ),
  ).toEqual([]);
});
