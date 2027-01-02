import { test, expect, type Page } from '@playwright/test';
import { degrees, PDFDict, PDFDocument, PDFHexString, PDFName, rgb, StandardFonts } from 'pdf-lib';
import fs from 'node:fs/promises';
import path from 'node:path';

test.use({ baseURL: process.env.LAZY_PDF_TEST_URL || 'http://localhost:5173' });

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
  await expect(page.locator('[data-page-index="0"] [data-annotation-layer]')).toBeVisible({ timeout: 15_000 });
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

  const releasePreview = await page.evaluateHandle(() => {
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    const pending: Array<() => void> = [];
    HTMLCanvasElement.prototype.toBlob = function (...args) {
      pending.push(() => toBlob.apply(this, args));
    };
    return () => {
      HTMLCanvasElement.prototype.toBlob = toBlob;
      pending.forEach(convert => convert());
    };
  });
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('heading', { name: 'PDF saved' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Download PDF' })).toBeEnabled();
  await releasePreview.evaluate(release => release());
  await releasePreview.dispose();
  await expect(page.getByRole('img', { name: 'Saved PDF preview' })).toBeVisible({ timeout: 15_000 });

  const downloadEvent = page.waitForEvent('download');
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

test('annotations export at the same position on a rotated, cropped source page', async ({ page }, testInfo) => {
  const fixture = await writeFixture(testInfo.outputPath('cropped'));
  const doc = await PDFDocument.load(await fs.readFile(fixture.sourcePdf));
  const source = doc.getPage(0);
  source.setCropBox(65, 105, 360, 510);
  source.setRotation(degrees(90));
  source.drawRectangle({ x: 68, y: 110, width: 10, height: 10, color: rgb(0, 0, 1) });
  await fs.writeFile(fixture.sourcePdf, await doc.save());

  await openEditor(page, fixture.sourcePdf);
  await page.getByRole('button', { name: 'Shapes' }).click();
  await page.getByRole('button', { name: 'Rectangle' }).click();
  const box = await pageBox(page);
  await page.mouse.move(box.x + 120, box.y + 105);
  await page.mouse.down();
  await page.mouse.move(box.x + 215, box.y + 165);
  await page.mouse.up();

  const shape = page.locator('[data-element-id]').first();
  await expect(shape).toBeVisible();
  const initial = await shape.boundingBox();
  if (!initial) throw new Error('Rectangle was not measurable');
  const pageBeforeDrag = await pageBox(page);
  const centerX = initial.x + initial.width / 2;
  const centerY = initial.y + initial.height / 2;
  const dx = 30;
  const dy = 20;
  await page.mouse.move(centerX, centerY);
  await page.mouse.down();
  await page.mouse.move(centerX + dx, centerY + dy);
  const preview = page.locator('[data-drag-preview]');
  await expect.poll(async () => (await preview.boundingBox())?.width ?? 0).toBeCloseTo(initial.width, 0);
  await expect.poll(async () => (await preview.boundingBox())?.height ?? 0).toBeCloseTo(initial.height, 0);
  await page.mouse.up();
  await expect(preview).toHaveCount(0);

  const shapeBox = await shape.boundingBox();
  if (!shapeBox) throw new Error('Rectangle was not measurable');
  const editedPage = await pageBox(page);
  expect((shapeBox.x - editedPage.x) - (initial.x - pageBeforeDrag.x)).toBeCloseTo(dx, 0);
  expect((shapeBox.y - editedPage.y) - (initial.y - pageBeforeDrag.y)).toBeCloseTo(dy, 0);
  const expectedLeft = (shapeBox.x - editedPage.x) / editedPage.width;
  const expectedTop = (shapeBox.y - editedPage.y) / editedPage.height;
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('PDF saved')).toBeVisible();
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF' }).click();
  const download = await downloadEvent;
  const exported = testInfo.outputPath('cropped-annotated.pdf');
  await download.saveAs(exported);
  await openEditor(page, exported);

  await expect.poll(async () => (await visibleColorBounds(page, 'blue')).count).toBeGreaterThan(10);
  const canvas = await page.locator('[data-page-index="0"] canvas').boundingBox();
  if (!canvas) throw new Error('Exported page was not measurable');
  const red = await visibleColorBounds(page, 'red');
  expect(red.count).toBeGreaterThan(20);
  expect(Math.abs((red.left ?? 0) - expectedLeft * canvas.width)).toBeLessThanOrEqual(2);
  expect(Math.abs((red.top ?? 0) - expectedTop * canvas.height)).toBeLessThanOrEqual(2);
});

test('mobile sticky notes can move and export with their full Unicode text', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const fixture = await writeFixture(testInfo.outputPath('sticky'));
  await openEditor(page, fixture.sourcePdf);
  await page.getByRole('button', { name: 'Sticky note', exact: true }).click();
  const box = await pageBox(page);
  await page.mouse.click(box.x + 90, box.y + 90);
  const content = 'तारीख तपासा. Please check the date.';
  await page.getByRole('textbox', { name: 'Sticky note text' }).fill(content);
  const handle = page.getByRole('button', { name: 'Move sticky note' });
  const before = await handle.boundingBox();
  if (!before) throw new Error('Missing sticky note');
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(before.x + before.width / 2 + 60, before.y + before.height / 2 + 28, { steps: 10 });
  await page.mouse.up();
  await expect.poll(async () => (await handle.boundingBox())?.x ?? 0).toBeGreaterThan(before.x + 45);

  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('PDF saved')).toBeVisible();
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF' }).click();
  const download = await downloadEvent;
  const downloaded = await download.path();
  if (!downloaded) throw new Error('Missing PDF download');
  const doc = await PDFDocument.load(await fs.readFile(downloaded));
  const annotations = doc.getPage(0).node.Annots();
  const note = annotations?.lookup(0, PDFDict);
  expect(note?.lookup(PDFName.of('Contents'), PDFHexString).decodeText()).toBe(content);
});

test('replaces original text and preserves other selectable text in the exported PDF', async ({ page }, testInfo) => {
  const fixture = await writeFixture(testInfo.outputPath('replace-original'));
  const doc = await PDFDocument.load(await fs.readFile(fixture.sourcePdf));
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.getPage(0).drawText('Order: DRAFT', { x: 50, y: 735, size: 18, font });
  doc.getPage(0).drawText('Reference: 12345', { x: 50, y: 710, size: 18, font });
  doc.addPage([595, 842]);
  await fs.writeFile(fixture.sourcePdf, await doc.save());

  await page.goto('/edit-pdf');
  await page.getByRole('button', { name: 'Replace original text', exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles(fixture.sourcePdf);
  const original = page.getByRole('combobox', { name: 'Original text' });
  await original.selectOption({ label: '1. Order: DRAFT' }, { timeout: 15000 });
  await page.getByRole('textbox', { name: 'Replacement text' }).fill('Order: FINAL');
  await page.getByRole('button', { name: 'Replace text', exact: true }).click();
  await expect(page.getByText(/Text replaced/)).toBeVisible();
  await page.getByRole('button', { name: 'Review and download PDF' }).click();
  const link = page.locator('a[download="lazy-pdf-edited-source.pdf"]').first();
  const downloadEvent = page.waitForEvent('download');
  await link.click();
  const download = await downloadEvent;
  const exported = testInfo.outputPath('replaced.pdf');
  await download.saveAs(exported);

  await openEditor(page, exported);
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const search = page.getByPlaceholder('Search in document…');
  await search.fill('Order: FINAL');
  await expect(page.getByText(/1 \/ 1/)).toBeVisible();
  await search.fill('Order: DRAFT');
  await expect(page.getByText('No results', { exact: true })).toBeVisible();
  await search.fill('Reference: 12345');
  await expect(page.getByText(/1 \/ 1/)).toBeVisible();
  expect((await PDFDocument.load(await fs.readFile(exported))).getPageCount()).toBe(2);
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

test.describe('touch signature', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test('inserts on the first tap after drawing and saves the moved and resized signature', async ({ page, browserName }, testInfo) => {
    test.skip(browserName !== 'chromium', 'Dispatches touchscreen gestures through Chromium.');
    const fixture = await writeFixture(testInfo.outputPath('touch-signature'));
    await openEditor(page, fixture.sourcePdf);
    const client = await page.context().newCDPSession(page);
    async function touch(points: { x: number; y: number }[]) {
      for (const [index, point] of points.entries()) {
        await client.send('Input.dispatchTouchEvent', {
          type: index === 0 ? 'touchStart' : 'touchMove',
          touchPoints: [{ ...point, id: 1 }],
        });
      }
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }

    await page.getByRole('button', { name: 'Signature', exact: true }).tap();
    const canvas = page.locator('canvas.cursor-crosshair');
    await expect(canvas).toBeVisible();
    const pad = await canvas.boundingBox();
    if (!pad) throw new Error('Signature pad unavailable');
    await touch([
      { x: pad.x + 26, y: pad.y + 108 },
      { x: pad.x + 45, y: pad.y + 57 },
      { x: pad.x + 67, y: pad.y + 116 },
      { x: pad.x + 91, y: pad.y + 92 },
      { x: pad.x + 123, y: pad.y + 97 },
    ]);
    await page.getByRole('button', { name: 'Insert signature', exact: true }).tap();
    const signature = page.locator('[data-element-id^="sig-"]');
    await expect(signature).toBeVisible();
    const before = await signature.boundingBox();
    if (!before) throw new Error('Inserted signature unavailable');
    await touch(Array.from({ length: 9 }, (_, step) => ({
      x: before.x + before.width / 2 + step * 5,
      y: before.y + before.height / 2 + step * 4,
    })));
    await expect.poll(async () => (await signature.boundingBox())?.x ?? 0).toBeGreaterThan(before.x + 30);
    const handle = await signature.getByRole('button', { name: 'Resize se', exact: true }).boundingBox();
    if (!handle) throw new Error('Signature resize handle unavailable');
    await touch(Array.from({ length: 9 }, (_, step) => ({
      x: handle.x + handle.width / 2 + step * 3,
      y: handle.y + handle.height / 2 + step * 2,
    })));
    await expect.poll(async () => (await signature.boundingBox())?.width ?? 0).toBeGreaterThan(before.width + 14);

    await page.getByRole('button', { name: 'Save changes', exact: true }).tap();
    await expect(page.getByRole('heading', { name: 'PDF saved', exact: true })).toBeVisible();
    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF', exact: true }).tap();
    const download = await downloading;
    const exported = await PDFDocument.load(await fs.readFile(await download.path()));
    expect(exported.getPageCount()).toBe(1);
    const images = exported.getPage(0).node.Resources()?.lookupMaybe(PDFName.of('XObject'), PDFDict);
    expect(images?.entries().length).toBeGreaterThan(0);
  });
});
