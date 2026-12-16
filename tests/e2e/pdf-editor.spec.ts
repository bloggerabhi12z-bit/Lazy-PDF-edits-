import { test, expect, type Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import fs from 'node:fs/promises';
import path from 'node:path';

const BLUE_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAFAAAAAoCAIAAADmAupWAAAATUlEQVR4nO3PQQ0AMAwDsUIrf1IdiUl5xNIBOM/sdZU/AAYGBgYGBq4pfwAMDAwMDAxcU/4AGBgYGBgYuKb8ATAwMDAwMHBN+QNg4J89B36UYvVg1ocAAAAASUVORK5CYII=';

async function writeFixture(dir: string) {
  await fs.mkdir(dir, { recursive: true });
  const sourcePdf = path.join(dir, 'source.pdf');
  const image = path.join(dir, 'blue.png');
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  await fs.writeFile(sourcePdf, await doc.save());
  await fs.writeFile(image, Buffer.from(BLUE_PNG, 'base64'));
  return { sourcePdf, image };
}

async function openEditor(page: Page, pdfPath: string) {
  await page.goto('/edit-pdf');
  await page.locator('input[type="file"]').first().setInputFiles(pdfPath);
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeVisible();
  await expect(page.locator('[data-page-index="0"]')).toBeVisible();
}

async function pageBox(page: Page) {
  const box = await page.locator('[data-page-index="0"]').boundingBox();
  if (!box) throw new Error('PDF page was not measurable');
  return box;
}

async function visibleColorBounds(page: Page, color: 'blue' | 'red', region?: { left: number; top: number; right: number; bottom: number }) {
  return page.locator('[data-page-index="0"] canvas').evaluate((canvas, args) => {
    const rect = canvas.getBoundingClientRect();
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Canvas context unavailable');
    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    const bounds = args.region ? {
      left: Math.max(0, Math.floor(args.region.left * sx)),
      top: Math.max(0, Math.floor(args.region.top * sy)),
      right: Math.min(canvas.width, Math.ceil(args.region.right * sx)),
      bottom: Math.min(canvas.height, Math.ceil(args.region.bottom * sy)),
    } : { left: 0, top: 0, right: canvas.width, bottom: canvas.height };
    let left = canvas.width, top = canvas.height, right = -1, bottom = -1, count = 0;
    for (let y = bounds.top; y < bounds.bottom; y += 1) {
      for (let x = bounds.left; x < bounds.right; x += 1) {
        const i = (y * canvas.width + x) * 4;
        const r = image.data[i], g = image.data[i + 1], b = image.data[i + 2], a = image.data[i + 3];
        const match = args.color === 'blue'
          ? a > 220 && b > 180 && r < 90 && g < 150
          : a > 200 && r > 170 && g < 130 && b < 130;
        if (!match) continue;
        count += 1;
        left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y);
      }
    }
    return {
      count,
      left: left < 0 ? null : left / sx,
      top: top < 0 ? null : top / sy,
      right: right < 0 ? null : right / sx,
      bottom: bottom < 0 ? null : bottom / sy,
    };
  }, { color, region });
}

test('PDF editor exports text, image, and shape at matching positions', async ({ page }, testInfo) => {
  const fixture = await writeFixture(testInfo.outputPath('fixtures'));
  await openEditor(page, fixture.sourcePdf);

  await page.getByRole('button', { name: 'Text' }).click();
  let box = await pageBox(page);
  await page.mouse.click(box.x + 150, box.y + 150);
  await expect(page.locator('textarea[data-el-content]')).toBeVisible();
  await page.locator('textarea[data-el-content]').fill('E2E TEST');
  await page.keyboard.press('Control+Enter');
  await expect(page.locator('textarea[data-el-content]')).toHaveCount(0);

  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Image' }).click();
  await (await chooser).setFiles(fixture.image);
  await expect(page.locator('[data-element-id]')).toHaveCount(2);

  await page.getByRole('button', { name: 'Shapes' }).click();
  await page.getByRole('button', { name: 'Rectangle' }).click();
  box = await pageBox(page);
  await page.mouse.move(box.x + 300, box.y + 300);
  await page.mouse.down();
  await page.mouse.move(box.x + 420, box.y + 380);
  await page.mouse.up();
  await expect(page.locator('[data-element-id]')).toHaveCount(3);

  box = await pageBox(page);
  const shape = await page.locator('[data-element-id]').last().boundingBox();
  if (!shape) throw new Error('Rectangle was not measurable');
  const expectedX = (shape.x - box.x) / box.width;
  const expectedY = (shape.y - box.y) / box.height;
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('PDF saved')).toBeVisible();
  await page.getByRole('button', { name: 'Download PDF' }).click();
  const download = await downloadEvent;
  const savedPath = await download.path();
  if (!savedPath) throw new Error('Saved PDF download path unavailable');

  await page.getByRole('button', { name: 'New PDF' }).click();
  const exported = testInfo.outputPath('annotated.pdf');
  await download.saveAs(exported);
  await openEditor(page, exported);

  await page.getByRole('button', { name: 'Search' }).click();
  await page.locator('input[placeholder="Search in document…"]').fill('E2E TEST');
  await expect(page.getByText(/1 \/ 1/)).toBeVisible();

  const canvasRect = await page.locator('[data-page-index="0"] canvas').boundingBox();
  if (!canvasRect) throw new Error('Saved PDF canvas was not measurable');
  const scale = canvasRect.width / 595;

  const blue = await visibleColorBounds(page, 'blue');
  expect(blue.count).toBeGreaterThan(100);
  expect(Math.abs((blue.left ?? 0) - 60 * scale)).toBeLessThanOrEqual(1);
  expect(Math.abs((blue.top ?? 0) - 60 * scale)).toBeLessThanOrEqual(1);

  // A centered stroke extends half its width beyond the editor's rectangle.
  const red = await visibleColorBounds(page, 'red');
  expect(red.count).toBeGreaterThan(20);
  expect(Math.abs((red.left ?? 0) - expectedX * canvasRect.width)).toBeLessThanOrEqual(2);
  expect(Math.abs((red.top ?? 0) - expectedY * canvasRect.height)).toBeLessThanOrEqual(2);
});

test('interrupted element drag does not commit a partial move', async ({ page }, testInfo) => {
  const fixture = await writeFixture(testInfo.outputPath('fixtures-interrupted'));
  await openEditor(page, fixture.sourcePdf);
  await page.getByRole('button', { name: 'Shapes' }).click();
  await page.getByRole('button', { name: 'Rectangle' }).click();
  const box = await pageBox(page);
  await page.mouse.move(box.x + 180, box.y + 180);
  await page.mouse.down();
  await page.mouse.move(box.x + 260, box.y + 240);
  await page.mouse.up();

  const element = page.locator('[data-element-id]').first();
  await element.click();
  const before = await element.boundingBox();
  if (!before) throw new Error('Shape was not measurable');
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(before.x + before.width / 2 + 80, before.y + before.height / 2 + 60);
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true })));
  const after = await element.boundingBox();
  if (!after) throw new Error('Shape disappeared after pointercancel');
  expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(0.5);
});


test('form controls export as real AcroForm fields', async ({ page }, testInfo) => {
  const fixture = await writeFixture(testInfo.outputPath('fixtures-form'));
  await openEditor(page, fixture.sourcePdf);
  await page.getByRole('button', { name: 'Form fields' }).click();
  await page.getByRole('button', { name: 'Checkbox' }).click();
  const box = await pageBox(page);
  await page.mouse.click(box.x + 220, box.y + 220);

  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('PDF saved')).toBeVisible();
  await page.getByRole('button', { name: 'Download PDF' }).click();
  const download = await downloadEvent;
  const savedPath = await download.path();
  if (!savedPath) throw new Error('Saved PDF download path unavailable');

  const bytes = await fs.readFile(savedPath);
  const doc = await PDFDocument.load(bytes);
  const fields = doc.getForm().getFields();
  expect(fields).toHaveLength(1);
  expect(fields[0]?.getName()).toContain('checkbox');
});


test('mobile editor fits the page and exposes page navigation', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const fixture = await writeFixture(testInfo.outputPath('mobile'));
  await openEditor(page, fixture.sourcePdf);
  await page.getByRole('button', { name: 'Fit width' }).click();
  await expect.poll(async () => (await pageBox(page)).width).toBeLessThanOrEqual(390);
  await page.getByRole('button', { name: 'Fit page' }).click();
  await page.getByRole('button', { name: 'Pages', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Close pages' })).toBeVisible();
  await page.getByRole('button', { name: 'Close pages' }).click();
});


test('freehand drawing is immediately movable and undo restores its position', async ({ page }, testInfo) => {
  const fixture = await writeFixture(testInfo.outputPath('move-drawing'));
  await openEditor(page, fixture.sourcePdf);
  await page.getByRole('button', { name: 'Draw', exact: true }).click();
  const box = await pageBox(page);
  await page.mouse.move(box.x + box.width * .2, box.y + box.height * .15);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .35, box.y + box.height * .22, { steps: 12 });
  await page.mouse.up();
  const object = page.locator('[data-element-id]').first();
  await expect(object).toBeVisible();
  const before = await object.boundingBox();
  if (!before) throw new Error('Missing drawing');
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(before.x + before.width / 2 + 45, before.y + before.height / 2 + 30, { steps: 12 });
  await page.mouse.up();
  await expect.poll(async () => (await object.boundingBox())?.x ?? 0).toBeGreaterThan(before.x + 40);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect.poll(async () => Math.abs(((await object.boundingBox())?.x ?? 0) - before.x)).toBeLessThan(2);
});


test('drawings resize proportionally and undo restores their original bounds', async ({ page }, testInfo) => {
  const fixture = await writeFixture(testInfo.outputPath('resize-drawing'));
  await openEditor(page, fixture.sourcePdf);
  await page.getByRole('button', { name: 'Draw', exact: true }).click();
  const box = await pageBox(page);
  await page.mouse.move(box.x + box.width * .2, box.y + box.height * .15);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .35, box.y + box.height * .22, { steps: 15 });
  await page.mouse.up();
  const object = page.locator('[data-element-id]').first();
  await expect(object).toBeVisible();
  const before = await object.boundingBox();
  const handle = object.getByRole('button', { name: 'Resize se', exact: true });
  await expect(handle).toBeVisible();
  const h = await handle.boundingBox();
  if (!before || !h) throw new Error('Resize geometry unavailable');
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  await page.mouse.move(h.x + h.width / 2 + 45, h.y + h.height / 2 + 30, { steps: 12 });
  await page.mouse.up();
  await expect.poll(async () => (await object.boundingBox())?.width ?? 0).toBeGreaterThan(before.width + 20);
  const after = await object.boundingBox();
  if (!after) throw new Error('Resized drawing unavailable');
  expect(Math.abs(after.width / after.height - before.width / before.height)).toBeLessThan(.05);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect.poll(async () => Math.abs(((await object.boundingBox())?.width ?? 0) - before.width)).toBeLessThan(2);
});
