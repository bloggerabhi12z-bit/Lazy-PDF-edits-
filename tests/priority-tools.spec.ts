import { test, expect, type Page } from "@playwright/test";
import { PDFDocument, StandardFonts } from "pdf-lib";
import JSZip from "jszip";
import { Document, Packer, Paragraph } from "docx";

test.describe.configure({ timeout: 180000 });
const base = process.env.LAZY_PDF_TEST_URL || "http://localhost:5173";
async function openTool(page: Page, slug: string) {
  await page.goto(new URL("/" + slug, base).href);
  await expect(page.locator("input[type=file]").first()).toBeAttached({timeout: 30000});
}
async function fixture(sizes: Array<[number, number]>) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  sizes.forEach(([w,h],i) => pdf.addPage([w,h]).drawText("Regression page " + (i+1), {x: 20,y:h-40,font,size:12}));
  return Buffer.from(await pdf.save());
}
async function output(page: Page) {
  const a = page.locator("a[download]").first();
  await expect(a).toBeAttached({timeout: 120000});
  const url = await a.getAttribute("href");
  if (!url?.startsWith("blob:")) throw new Error("Expected locally available output");
  return Buffer.from(await page.evaluate(async url => Array.from(new Uint8Array(await (await fetch(url)).arrayBuffer())), url));
}
async function selectPdf(page: Page, bytes: Buffer, name = "fixture.pdf") {
  await page.locator("input[type=file]").first().setInputFiles({name,mimeType:"application/pdf",buffer:bytes});
}

test("priority tools have canonical homepage links", async ({page}) => {
  await page.goto(base);
  for (const slug of ["jpg-to-pdf","pdf-to-word","pdf-to-jpg","merge-pdf","word-to-pdf","excel-to-pdf","compress-pdf","split-pdf"]) {
    await expect(page.locator('main a[href="/' + slug + '"]').first()).toBeAttached();
  }
});

test("homepage offers compatible actions and stages a selected PDF", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTool(page, "");
  await expect(page.getByRole("button", { name: "Choose files", exact: true })).toBeEnabled();
  await selectPdf(page, await fixture([[300, 400], [400, 500]]), "home-selection.pdf");
  const actions = page.getByRole("region", { name: "What would you like to do?" });
  await expect(actions.getByRole("button", { name: "Compress PDF", exact: true })).toBeVisible();
  await expect(actions.getByRole("button", { name: "Edit PDF", exact: true })).toBeVisible();
  await actions.getByRole("button", { name: "Split PDF", exact: true }).click();
  await expect(page).toHaveURL(/\/split-pdf$/);
  await expect(page.locator("#to")).toHaveValue("2");
  await expect(page.getByRole("button", { name: "Extract pages", exact: true })).toBeEnabled();
});

test("homepage sends a batch of PDFs to Merge PDF without discarding files", async ({ page }) => {
  await openTool(page, "");
  await expect(page.getByRole("button", { name: "Choose files", exact: true })).toBeEnabled();
  const pdf = await fixture([[300, 400]]);
  await page.locator("input[type=file]").first().setInputFiles([
    { name: "home-first.pdf", mimeType: "application/pdf", buffer: pdf },
    { name: "home-second.pdf", mimeType: "application/pdf", buffer: pdf },
  ]);
  const actions = page.getByRole("region", { name: "What would you like to do?" });
  await expect(actions.getByRole("button")).toHaveCount(1);
  await actions.getByRole("button", { name: "Merge PDF", exact: true }).click();
  await expect(page).toHaveURL(/\/merge-pdf$/);
  await expect(page.getByText("home-first.pdf", { exact: true })).toBeVisible();
  await expect(page.getByText("home-second.pdf", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Merge PDF", exact: true })).toBeEnabled();
});

test("homepage search understands tasks and applies a compression limit", async ({ page }) => {
  await page.goto(base);
  await expect(page.getByRole("button", { name: "Choose files", exact: true })).toBeEnabled();
  const search = page.getByRole("search");
  const query = search.getByRole("searchbox", { name: "Search PDF tools" });
  await query.fill("combine my photos");
  await expect(search.getByRole("link", { name: /JPG to PDF/ })).toHaveAttribute("href", "/jpg-to-pdf");
  await query.fill("combine my photos into one PDF");
  await expect(search.getByRole("link").first()).toHaveAttribute("href", "/jpg-to-pdf");
  await query.fill("make my PDF smaller than 200 KB");
  await expect(search.getByRole("link", { name: /Compress PDF/ })).toContainText("200 KB");
  await query.press("Enter");
  await expect(page).toHaveURL(/\/compress-pdf\?maxSize=200KB$/);
  const uploader = page.getByRole("region", { name: "PDF upload check" });
  await expect(uploader.getByRole("button", { name: "Choose file", exact: true })).toBeEnabled();
  await uploader.locator("input[type=file]").setInputFiles({
    name: "home-compression-target.pdf", mimeType: "application/pdf", buffer: await fixture([[300, 400]]),
  });
  await expect(page.locator("#compression-target")).toHaveValue("200");
  await expect(page.getByRole("combobox", { name: "Size unit" })).toHaveValue("KB");
});

test("JPG to PDF carries the generated PDF and selected limit into compression", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL("/blog/how-to-convert-jpg-images-to-pdf", base).href);
  await page.getByRole("link", { name: "100 KB upload limit selected" }).click();
  await expect(page).toHaveURL(/\/jpg-to-pdf\?maxSize=100000bytes$/);
  await expect(page).toHaveTitle("JPG to PDF Converter – Combine Photos Online | LazyPDF");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.lazypdf.in/jpg-to-pdf");
  await expect(page.getByText(/Selected upload limit.*100,000 bytes/)).toBeVisible();
  await page.locator("input[type=file]").first().setInputFiles([
    "public/samples/practice-application-photo.jpg",
    "public/samples/practice-expense-photo.jpg",
  ]);
  await page.getByLabel("Page size").selectOption("a4");
  await page.getByRole("button", { name: "Create PDF", exact: true }).click();
  const original = await output(page);
  expect(original.length).toBeGreaterThan(100_000);
  const limit = page.getByRole("combobox", { name: "Upload size limit", exact: true });
  await expect(limit.locator("option")).toHaveText([
    "Set in Compress PDF", "100 KB (100,000 bytes)", "200 KB (200,000 bytes)", "Under 1 MB (993,280 bytes)",
  ]);
  await expect(limit).toHaveValue("100000bytes");
  await expect(page.getByText("PDF exceeds the selected size limit.", { exact: true })).toBeVisible();
  await limit.selectOption("200000bytes");
  await expect(page.getByText("PDF meets the selected size limit.", { exact: true })).toBeVisible();
  await limit.selectOption("100000bytes");
  await page.getByRole("button", { name: "Open in Compress PDF" }).click();
  await expect(page).toHaveURL(/\/compress-pdf\?maxSize=100000bytes$/);
  await expect(page.getByText("lazy-pdf-images.pdf", { exact: true })).toBeVisible();
  await expect(page.locator("#compression-target")).toHaveValue("100000");
  await expect(page.getByRole("combobox", { name: "Size unit" })).toHaveValue("bytes");
  await page.getByRole("checkbox", { name: /Allow image-only output/ }).check();
  await page.getByRole("button", { name: "Compress PDF", exact: true }).click();
  await expect(page.getByText("Meets the size limit.", { exact: true })).toBeVisible({ timeout: 90_000 });
  const compressed = await output(page);
  expect(compressed.length).toBeLessThanOrEqual(45_000);
  const pageSizes = (pdf: PDFDocument) => pdf.getPages().map(page => page.getSize());
  expect(pageSizes(await PDFDocument.load(compressed))).toEqual(pageSizes(await PDFDocument.load(original)));
});

test("merge keeps all pages, geometry and input order", async ({page}) => {
  await openTool(page,"merge-pdf");
  const finishPreviews = await page.evaluateHandle(() => {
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
  await page.locator("input[type=file]").first().setInputFiles([
    {name:"first.pdf",mimeType:"application/pdf",buffer:await fixture([[300,400],[500,300]])},
    {name:"second.pdf",mimeType:"application/pdf",buffer:await fixture([[200,600]])},
  ]);
  const button=page.getByRole("button",{name:"Merge PDF",exact:true});
  await expect(button).toBeEnabled({timeout:30000});
  await button.click();
  const pdf=await PDFDocument.load(await output(page));
  expect(pdf.getPages().map(p=>[p.getWidth(),p.getHeight()])).toEqual([[300,400],[500,300],[200,600]]);
  await finishPreviews.evaluate(finish => finish());
  await finishPreviews.dispose();
});

test("reorders PDFs and sends the merged result to Edit PDF", async ({ page }) => {
  await openTool(page, "merge-pdf");
  await page.locator('input[type="file"]').first().setInputFiles([
    { name: "portrait.pdf", mimeType: "application/pdf", buffer: await fixture([[300, 400]]) },
    { name: "landscape.pdf", mimeType: "application/pdf", buffer: await fixture([[500, 300]]) },
  ]);
  const portrait = page.getByRole("group", { name: "portrait.pdf", exact: true });
  const landscape = page.getByRole("group", { name: "landscape.pdf", exact: true });
  const moveEarlier = landscape.getByRole("button", { name: "Move landscape.pdf earlier" });
  await expect(moveEarlier).toBeEnabled({ timeout: 15_000 });
  await landscape.dragTo(portrait);
  await expect(moveEarlier).toBeDisabled();

  await page.setViewportSize({ width: 390, height: 844 });
  const moveLater = landscape.getByRole("button", { name: "Move landscape.pdf later" });
  await moveLater.click();
  await expect(moveLater).toBeDisabled();
  await moveEarlier.click();

  await page.getByRole("button", { name: "Merge PDF", exact: true }).click();
  const bytes = await output(page);
  const merged = await PDFDocument.load(bytes);
  expect(merged.getPages().map(sheet => sheet.getSize())).toEqual([
    { width: 500, height: 300 },
    { width: 300, height: 400 },
  ]);
  await expect(page.locator("#result-preview a[download]")).toHaveCount(1);
  await page.getByRole("button", { name: "Open in Edit PDF" }).click();
  await expect(page).toHaveURL(/\/edit-pdf$/);
  await expect(page.getByRole("button", { name: "Save changes" })).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[data-page-index="0"] [data-annotation-layer]')).toBeVisible({ timeout: 15_000 });
});

test("split copies the inclusive page range and rejects invalid ranges", async ({page}) => {
  await openTool(page,"split-pdf");
  await selectPdf(page,await fixture([[300,400],[500,300],[200,600]]));
  await expect(page.locator("#to")).toHaveValue("3");
  await page.locator("#from").fill("2");
  await page.locator("#to").fill("3");
  const button=page.getByRole("button",{name:"Extract pages",exact:true});
  await button.click();
  const pdf=await PDFDocument.load(await output(page));
  expect(pdf.getPages().map(p=>[p.getWidth(),p.getHeight()])).toEqual([[500,300],[200,600]]);
  await page.locator("#from").fill("1.5");
  await expect(button).toBeDisabled();
  await expect(page.locator("#result-preview")).toHaveCount(0);
});

test("extract pages exports the pages picked in the editor", async ({ page }) => {
  await openTool(page, "extract-pdf-pages");
  await selectPdf(page, await fixture([[300, 400], [500, 300], [200, 600]]));
  await page.getByRole("button", { name: "Page 2", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Select page 2" })).toBeChecked();
  await page.getByRole("button", { name: "Extract selected", exact: true }).click();
  const pdf = await PDFDocument.load(await output(page));
  expect(pdf.getPages().map((p) => [p.getWidth(), p.getHeight()])).toEqual([[500, 300]]);
});

test("delete pages exports after ticking a page or removing it in the sidebar", async ({ page }) => {
  const bytes = await fixture([[300, 400], [500, 300], [200, 600]]);
  for (const method of ["checkbox", "sidebar"]) {
    await openTool(page, "delete-pdf-pages");
    await selectPdf(page, bytes, method + ".pdf");
    if (method === "checkbox") {
      await page.getByRole("checkbox", { name: "Select page 2" }).check();
    } else {
      await page.getByRole("button", { name: "Delete", exact: true }).nth(1).click();
    }
    await page.getByRole("button", { name: "Apply changes", exact: true }).click();
    const pdf = await PDFDocument.load(await output(page));
    expect(pdf.getPages().map((p) => [p.getWidth(), p.getHeight()])).toEqual([[300, 400], [200, 600]]);
  }
});

test("JPG to PDF keeps one page per photo and original aspect ratios", async ({page}) => {
  await openTool(page,"jpg-to-pdf");
  const imgs=await page.evaluate(()=>[[120,80],[60,100]].map(([w,h])=>{
    const c=document.createElement("canvas");c.width=w;c.height=h;
    const ctx=c.getContext("2d")!;ctx.fillStyle="#235689";ctx.fillRect(0,0,w,h);
    return c.toDataURL("image/jpeg",.95).split(",")[1];
  }));
  await page.locator("input[type=file]").first().setInputFiles(imgs.map((s,i)=>({name:"photo-"+i+".jpg",mimeType:"image/jpeg",buffer:Buffer.from(s,"base64")})));
  await page.getByRole("button",{name:"Create PDF",exact:true}).click();
  const pdf=await PDFDocument.load(await output(page));
  expect(pdf.getPages().map(p=>[p.getWidth(),p.getHeight()])).toEqual([[120,80],[60,100]]);
});

test("PDF to JPG exports every page as a valid JPEG in order", async ({page}) => {
  await openTool(page,"pdf-to-jpg");
  await selectPdf(page,await fixture([[300,400],[500,300],[200,600]]));
  await page.getByRole("button",{name:"Convert to JPG",exact:true}).click();
  const zip=await JSZip.loadAsync(await output(page));
  const entries=Object.keys(zip.files).filter(n=>!zip.files[n].dir).sort();
  expect(entries).toEqual(["page-001.jpg","page-002.jpg","page-003.jpg"]);
  for(const n of entries){const jpg=await zip.file(n)!.async("nodebuffer");expect(jpg.subarray(0,2).toString("hex")).toBe("ffd8");}
});

test("PDF to Word exports a valid DOCX with every source page represented", async ({page}) => {
  await openTool(page,"pdf-to-word");
  await selectPdf(page,await fixture([[300,400],[500,300],[200,600]]));
  await page.getByRole("button",{name:"Export to Word",exact:true}).click();
  const zip=await JSZip.loadAsync(await output(page));
  const xml=await zip.file("word/document.xml")!.async("string");
  expect((xml.match(/<w:drawing>/g)||[]).length).toBe(3);
  expect(zip.file("[Content_Types].xml")).not.toBeNull();
});

test("compression never grows the input and preserves page count", async ({page}) => {
  test.setTimeout(180000);
  await openTool(page,"compress-pdf");
  const bytes=await fixture([[300,400],[500,300],[200,600]]);
  await selectPdf(page,bytes);
  await page.getByRole("button",{name:"Compress PDF",exact:true}).click();
  const out=await output(page);
  expect(out.length).toBeLessThanOrEqual(bytes.length);
  expect((await PDFDocument.load(out)).getPageCount()).toBe(3);
});

test("compression preview flags an output above the requested byte limit", async ({ page }) => {
  await openTool(page, "compress-pdf");
  await selectPdf(page, await fixture([[300, 400], [500, 300], [200, 600]]));
  await page.getByRole("combobox", { name: "Size unit" }).selectOption("bytes");
  await page.getByRole("spinbutton", { name: "Maximum upload size (optional)" }).fill("1");
  await page.getByRole("button", { name: "Compress PDF", exact: true }).click();
  const preview = page.locator("#result-preview");
  await expect(preview.getByText("File exceeds the size limit", { exact: true })).toBeVisible({ timeout: 120000 });
  await expect(preview.getByText("Ready to use", { exact: true })).toHaveCount(0);
  expect((await output(page)).length).toBeGreaterThan(1);
});

test("Word to PDF live conversion returns a readable PDF", async ({page}) => {
  test.skip(process.env.LAZY_PDF_TEST_OFFICE !== "1","Requires explicitly enabled, configured Office service");
  test.setTimeout(240000);
  await openTool(page,"word-to-pdf");
  const buffer=await Packer.toBuffer(new Document({sections:[{children:[new Paragraph("Lazy PDF regression test")]}]}));
  await page.locator("input[type=file]").first().setInputFiles({name:"fixture.docx",mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",buffer});
  await page.getByRole("button",{name:"Convert to PDF",exact:true}).click();
  expect((await PDFDocument.load(await output(page))).getPageCount()).toBeGreaterThan(0);
});

test("Excel to PDF live conversion returns a readable PDF", async ({page}) => {
  test.skip(process.env.LAZY_PDF_TEST_OFFICE !== "1","Requires explicitly enabled, configured Office service");
  test.setTimeout(240000);
  await openTool(page,"excel-to-pdf");
  const z=new JSZip();
  z.file("[Content_Types].xml",'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>');
  z.file("_rels/.rels",'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
  z.file("xl/workbook.xml",'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Test" sheetId="1" r:id="rId1"/></sheets></workbook>');
  z.file("xl/_rels/workbook.xml.rels",'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>');
  z.file("xl/worksheets/sheet1.xml",'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Test</t></is></c><c r="B1"><v>123</v></c></row></sheetData></worksheet>');
  await page.locator("input[type=file]").first().setInputFiles({name:"fixture.xlsx",mimeType:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",buffer:await z.generateAsync({type:"nodebuffer"})});
  await page.getByRole("button",{name:"Convert Excel to PDF",exact:true}).click();
  expect((await PDFDocument.load(await output(page))).getPageCount()).toBeGreaterThan(0);
});


test("JPG to PDF honors camera EXIF rotation without re-encoding", async ({page}) => {
  await openTool(page,"jpg-to-pdf");
  const img=await page.evaluate(()=>{const c=document.createElement("canvas");c.width=120;c.height=80;const ctx=c.getContext("2d")!;ctx.fillStyle="red";ctx.fillRect(0,0,30,80);return c.toDataURL("image/jpeg").split(",")[1]});
  const jpg=Buffer.from(img,"base64");
  // APP1 EXIF, little-endian TIFF, orientation 6 (90 degrees clockwise).
  const exif=Buffer.from("ffe1002245786966000049492a0008000000010012010300010000000600000000000000","hex");
  const bytes=Buffer.concat([jpg.subarray(0,2),exif,jpg.subarray(2)]);
  await page.locator("input[type=file]").first().setInputFiles({name:"camera.jpg",mimeType:"image/jpeg",buffer:bytes});
  await page.getByRole("button",{name:"Create PDF",exact:true}).click();
  const pdf=await PDFDocument.load(await output(page));
  expect(pdf.getPages().map(p=>[p.getWidth(),p.getHeight()])).toEqual([[80,120]]);
});


test("editable Word mode exports real text rather than page images", async ({page})=>{
  await openTool(page,"pdf-to-word");
  await selectPdf(page,await fixture([[300,400],[500,300]]));
  await page.locator('input[name="word-mode"][value="editable"]').check();
  await page.getByRole("button",{name:"Export to Word",exact:true}).click();
  const zip=await JSZip.loadAsync(await output(page));
  const xml=await zip.file("word/document.xml")!.async("string");
  expect(xml).toContain("Regression page 1");
  expect(xml).toContain("Regression page 2");
  expect(xml).not.toContain("<w:drawing>");
});
test("split multiple ranges returns pages in requested order",async({page})=>{
  await openTool(page,"split-pdf");
  await selectPdf(page,await fixture([[300,400],[500,300],[200,600]]));
  await page.getByLabel("Multiple page ranges").check();
  await page.locator("#page-ranges").fill("3,1");
  await page.getByRole("button",{name:"Extract pages",exact:true}).click();
  const doc=await PDFDocument.load(await output(page));
  expect(doc.getPages().map(p=>[p.getWidth(),p.getHeight()])).toEqual([[200,600],[300,400]]);
});
test("JPG to PDF supports A4 paper and margins",async({page})=>{
  await openTool(page,"jpg-to-pdf");
  const jpeg=await page.evaluate(()=>{const c=document.createElement("canvas");c.width=60;c.height=100;return c.toDataURL("image/jpeg").split(",")[1]});
  await page.locator("input[type=file]").first().setInputFiles({name:"photo.jpg",mimeType:"image/jpeg",buffer:Buffer.from(jpeg,"base64")});
  await page.getByLabel("Page size").selectOption("a4");
  await page.getByLabel("Page margin").selectOption("18");
  await page.getByRole("button",{name:"Create PDF",exact:true}).click();
  const doc=await PDFDocument.load(await output(page));
  expect(doc.getPage(0).getWidth()).toBeCloseTo(595.28,1);
  expect(doc.getPage(0).getHeight()).toBeCloseTo(841.89,1);
});


// Regression: PDF.js v6 removed document.destroy(). An export must still
// publish its result after the loading task has released the PDF worker.
test("PDF image export works repeatedly without cleanup errors", async ({page}) => {
  await openTool(page,"pdf-to-jpg");
  await selectPdf(page,await fixture([[300,400],[500,300]]));
  const button=page.getByRole("button",{name:"Convert to JPG",exact:true});
  for(let attempt=0;attempt<2;attempt++){
    await expect(button).toBeEnabled();
    await button.click();
    const zip=await JSZip.loadAsync(await output(page));
    const names=Object.keys(zip.files).filter(n=>!zip.files[n].dir).sort();
    expect(names).toEqual(["page-001.jpg","page-002.jpg"]);
    for(const name of names){
      const bytes=await zip.file(name)!.async("nodebuffer");
      expect(bytes.subarray(0,2).toString("hex")).toBe("ffd8");
      expect(bytes.subarray(-2).toString("hex")).toBe("ffd9");
    }
    await expect(page.getByText(/destroy is not a function/i)).toHaveCount(0);
  }
});

for(const type of ["jpg","png"] as const){
  test("PDF to "+type+" direct one-page image export",async({page})=>{
    await openTool(page,"pdf-to-"+type);
    await selectPdf(page,await fixture([[300,400]]));
    await page.getByLabel("Download format").selectOption("single");
    await page.getByRole("button",{name:"Convert to "+type.toUpperCase(),exact:true}).click();
    const bytes=await output(page);
    expect(bytes.subarray(0,type==="jpg"?2:8).toString("hex")).toBe(type==="jpg"?"ffd8":"89504e470d0a1a0a");
    await expect(page.getByText(/destroy is not a function/i)).toHaveCount(0);
  });
}


for(const type of ["jpg","png"] as const){
  test("PDF to "+type+" converts selected page from a multi-page PDF", async({page})=>{
    await openTool(page,"pdf-to-"+type);
    await selectPdf(page,await fixture([[300,400],[500,300]]));
    await page.getByLabel("Download format").selectOption("single");
    const selector=page.getByLabel("Page to convert");
    await expect(selector.locator("option")).toHaveCount(2);
    await selector.selectOption("2");
    await page.getByRole("button",{name:"Convert to "+type.toUpperCase(),exact:true}).click();
    await expect(page.locator('a[download="lazy-pdf-page-002.'+type+'"]').first()).toBeAttached({timeout:120000});
    const bytes=await output(page);
    expect(bytes.subarray(0,type==="jpg"?2:8).toString("hex")).toBe(type==="jpg"?"ffd8":"89504e470d0a1a0a");
    const dimensions=await page.evaluate(async (url)=>{const image=await createImageBitmap(await (await fetch(url)).blob());const size=[image.width,image.height];image.close();return size;},await page.locator('a[download="lazy-pdf-page-002.'+type+'"]').first().getAttribute("href") as string);
    expect(dimensions).toEqual([1000,600]);
  });
}
test("image ZIP result previews and downloads each page",async({page})=>{
  await openTool(page,"pdf-to-jpg");
  await selectPdf(page,await fixture([[300,400],[500,300]]));
  await page.getByRole("button",{name:"Convert to JPG",exact:true}).click();
  await expect(page.getByAltText("Converted page 1")).toBeVisible({timeout:120000});
  await page.getByRole("combobox",{name:"Preview page",exact:true}).selectOption("1");
  await expect(page.getByRole("link",{name:"Download this image"})).toHaveAttribute("download","page-002.jpg");
  await expect(page.locator('a[download="lazy-pdf-jpg-pages.zip"]').first()).toBeAttached();
});

for(const type of ["jpg","png"] as const){
  test("PDF to "+type+" previews and exports only manually selected pages",async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await openTool(page,"pdf-to-"+type);
    await selectPdf(page,await fixture(Array.from({length:7},()=>[300,400] as [number,number])));
    await page.getByRole("radio",{name:/High quality/}).check();
    await page.getByLabel("Download format").selectOption("selected");
    await page.getByRole("button",{name:"Select page 3",exact:true}).click();
    await page.getByRole("button",{name:"Select page 7",exact:true}).click();
    await expect(page.getByRole("button",{name:"Select page 3",exact:true})).toHaveAttribute("aria-pressed","true");
    await page.getByRole("button",{name:"Preview selected quality"}).click();
    await expect(page.getByAltText("Output preview page 3")).toBeVisible({timeout:120000});
    await page.getByRole("button",{name:"Back to page selection"}).click();
    await page.getByRole("button",{name:"Convert to "+type.toUpperCase(),exact:true}).click();
    const zip=await JSZip.loadAsync(await output(page));
    expect(Object.keys(zip.files).sort()).toEqual(["page-003."+type,"page-007."+type]);
    await expect(page.getByAltText("Converted page 3")).toBeVisible();
    await page.getByRole("combobox",{name:"Preview page",exact:true}).selectOption("1");
    await expect(page.getByRole("link",{name:"Download this image"})).toHaveAttribute("download","page-007."+type);
  });
}
test("selected PDF page ranges support non-consecutive pages",async({page})=>{
  await openTool(page,"pdf-to-jpg");
  await selectPdf(page,await fixture(Array.from({length:8},()=>[300,400] as [number,number])));
  await page.getByLabel("Download format").selectOption("selected");
  await page.getByLabel("Enter page numbers or ranges").fill("3, 7-8");
  await page.getByRole("button",{name:"Apply",exact:true}).click();
  await expect(page.getByRole("button",{name:"Select page 7",exact:true})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("button",{name:"Convert to JPG",exact:true}).click();
  expect(Object.keys((await JSZip.loadAsync(await output(page))).files).sort()).toEqual(["page-003.jpg","page-007.jpg","page-008.jpg"]);
});


for(const type of ["jpg","png"] as const){
  test("quality preview navigates exactly the selected pages for "+type,async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await openTool(page,"pdf-to-"+type);
    await selectPdf(page,await fixture(Array.from({length:7},()=>[300,400] as [number,number])));
    await page.getByLabel("Download format").selectOption("selected");
    await page.getByRole("button",{name:"Select page 3",exact:true}).click();
    await page.getByRole("button",{name:"Select page 7",exact:true}).click();
    await page.getByRole("button",{name:"Preview selected quality"}).click();
    const dialog=page.getByRole("dialog");
    await expect(dialog.getByAltText("Output preview page 3")).toBeVisible({timeout:120000});
    await expect(dialog.getByRole("button",{name:"Previous image"})).toBeDisabled();
    await expect(dialog.getByLabel("Preview page").locator("option")).toHaveCount(2);
    await dialog.getByRole("button",{name:"Next image"}).click();
    await expect(dialog.getByAltText("Output preview page 7")).toBeVisible({timeout:120000});
    await expect(dialog.getByRole("button",{name:"Next image"})).toBeDisabled();
    await dialog.getByRole("button",{name:"Previous image"}).click();
    await expect(dialog.getByAltText("Output preview page 3")).toBeVisible({timeout:120000});
    await dialog.getByTestId("quality-preview-swipe").evaluate(el=>{
      const start=new Touch({identifier:1,target:el,clientX:250,clientY:200});
      const end=new Touch({identifier:1,target:el,clientX:80,clientY:205});
      el.dispatchEvent(new TouchEvent("touchstart",{touches:[start],changedTouches:[start],bubbles:true}));
      el.dispatchEvent(new TouchEvent("touchend",{touches:[],changedTouches:[end],bubbles:true}));
    });
    await expect(dialog.getByAltText("Output preview page 7")).toBeVisible({timeout:120000});
    await dialog.getByRole("button",{name:"Back to page selection"}).click();
    await expect(page.getByRole("button",{name:"Select page 3",exact:true})).toHaveAttribute("aria-pressed","true");
    await expect(page.getByRole("button",{name:"Select page 7",exact:true})).toHaveAttribute("aria-pressed","true");
  });
}


// Mixed page orientations must never resize the preview dialog while loading,
// including on short mobile viewports.
for(const type of ["jpg","png"] as const){
  test("quality preview keeps stable dimensions when switching "+type+" images",async({page})=>{
    await page.setViewportSize({width:390,height:740});
    await openTool(page,"pdf-to-"+type);
    await selectPdf(page,await fixture([[300,600],[600,300],[400,400]]));
    await page.getByRole("button",{name:"Preview selected quality"}).click();
    const dialog=page.getByRole("dialog");
    const frame=dialog.getByTestId("quality-preview-frame");
    await expect(dialog.getByAltText("Output preview page 1")).toBeVisible({timeout:120000});
    // Allow the dialog's initial entrance animation to finish.
    await expect.poll(async()=>dialog.evaluate(el=>el.getAnimations().length)).toBe(0);
    const original=await dialog.boundingBox();
    const originalFrame=await frame.boundingBox();
    expect(original).not.toBeNull();
    expect(originalFrame).not.toBeNull();
    await dialog.evaluate(el=>{
      const samples:number[][]=[];
      const sample=()=>{
        const frame=el.querySelector('[data-testid="quality-preview-frame"]');
        const r=el.getBoundingClientRect();
        const f=frame?.getBoundingClientRect();
        if(f)samples.push([r.width,r.height,r.y,f.width,f.height,f.y]);
      };
      const observer=new MutationObserver(sample);
      observer.observe(el,{subtree:true,childList:true,attributes:true});
      (el as HTMLElement & {previewSamples?:number[][];previewObserver?:MutationObserver}).previewSamples=samples;
      (el as HTMLElement & {previewObserver?:MutationObserver}).previewObserver=observer;
    });
    await dialog.getByRole("button",{name:"Next image"}).click();
    await expect(dialog.getByAltText("Output preview page 2")).toBeVisible({timeout:120000});
    await dialog.getByRole("button",{name:"Next image"}).click();
    await expect(dialog.getByAltText("Output preview page 3")).toBeVisible({timeout:120000});
    await dialog.getByRole("button",{name:"Previous image"}).click();
    await expect(dialog.getByAltText("Output preview page 2")).toBeVisible({timeout:120000});
    const samples=await dialog.evaluate(el=>{
      const target=el as HTMLElement & {previewSamples?:number[][];previewObserver?:MutationObserver};
      target.previewObserver?.disconnect();
      return target.previewSamples??[];
    });
    expect(samples.length).toBeGreaterThan(0);
    const baseline=[original!.width,original!.height,original!.y,originalFrame!.width,originalFrame!.height,originalFrame!.y];
    for(const sample of samples)sample.forEach((n,i)=>expect(Math.abs(n-baseline[i])).toBeLessThanOrEqual(2));
  });
}


test("unlock preserves text and original page dimensions",async({page})=>{
  await openTool(page,"unlock-pdf");
  await selectPdf(page,await fixture([[300,400],[500,300]]));
  await page.getByRole("button",{name:"Unlock PDF",exact:true}).click();
  const bytes=await output(page);
  const doc=await PDFDocument.load(bytes);
  expect(doc.getPages().map(p=>[p.getWidth(),p.getHeight()])).toEqual([[300,400],[500,300]]);
  // Verify text through the site's text-extraction path rather than a screenshot.
  await openTool(page,"extract-text-from-pdf");
  await selectPdf(page,bytes,"unlocked.pdf");
  await page.getByRole("button",{name:"Extract text",exact:false}).click();
  expect((await output(page)).toString()).toContain("Regression page 1");
});

test("PDF to PowerPoint preserves image proportions for mixed pages",async({page})=>{
  await openTool(page,"pdf-to-powerpoint");
  await selectPdf(page,await fixture([[300,600],[600,300]]));
  await page.getByRole("button",{name:"Export PowerPoint",exact:true}).click();
  const z=await JSZip.loadAsync(await output(page));
  for(const [n,ratio] of [[1,0.5],[2,2]] as const){
    const xml=await z.file("ppt/slides/slide"+n+".xml")!.async("string");
    const picture=/<p:pic\b[^>]*>[\s\S]*?<\/p:pic>/.exec(xml);
    expect(picture).not.toBeNull();
    const match=/<a:ext cx="(\d+)" cy="(\d+)"/.exec(picture![0]);
    expect(match).not.toBeNull();
    expect(Number(match![1])).toBeGreaterThan(0);
    expect(Number(match![2])).toBeGreaterThan(0);
    expect(Number(match![1])/Number(match![2])).toBeCloseTo(ratio,2);
  }
});


for (const width of [320,390,768,1280]) {
  test("editor tools remain accessible at "+width+"px",async({page})=>{
    await page.setViewportSize({width,height:844});
    await openTool(page,"edit-pdf");
    await selectPdf(page,await fixture([[300,400]]));
    const tools=page.getByRole("navigation",{name:"PDF editor tools"});
    await expect(tools).toBeVisible();
    const canvas=page.locator("[data-annotation-layer='true']").first();
    await expect(canvas).toBeVisible({timeout:30000});
    for(const name of ["Select","Hand","Text","Image","Draw","Highlight","Markup","Shapes","Sticky note","Signature","Eraser","Whiteout","Form fields","Pages"]){
      const control=tools.getByRole("button",{name,exact:true});
      await expect(control).toBeVisible();
      const rect=await control.boundingBox();
      expect(rect!.x).toBeGreaterThanOrEqual(0);
      expect(rect!.x+rect!.width).toBeLessThanOrEqual(width+1);
    }
    await tools.getByRole("button",{name:"Shapes",exact:true}).click();
    await tools.getByRole("button",{name:"Rectangle",exact:true}).click();
    await expect(page.getByLabel("Stroke",{exact:true})).toBeVisible();
    await expect(canvas).toBeVisible();
    await tools.getByRole("button",{name:"Form fields",exact:true}).click();
    await expect(tools.getByRole("button",{name:"Checkbox",exact:true})).toBeVisible();
  });
}
for(const width of [390,1280]){
  test("typed sticky note can be moved and retains its text at "+width+"px",async({page})=>{
    await page.setViewportSize({width,height:844});
    await openTool(page,"edit-pdf");
    await selectPdf(page,await fixture([[400,500]]));
    const layer=page.locator("[data-annotation-layer='true']").first();
    await expect(layer).toBeVisible({timeout:30000});
    await page.getByRole("navigation",{name:"PDF editor tools"}).getByRole("button",{name:"Sticky note",exact:true}).click();
    await layer.click({position:{x:30,y:30}});
    const note=page.locator("[data-element-id]").filter({has:page.getByRole("textbox",{name:"Sticky note text"})}).first();
    await expect(note).toBeVisible();
    await note.getByRole("textbox",{name:"Sticky note text"}).fill("Keep this note");
    const before=await note.evaluate(el=>({left:parseFloat((el as HTMLElement).style.left),top:parseFloat((el as HTMLElement).style.top)}));
    const handle=note.getByRole("button",{name:"Move sticky note"});
    const box=await handle.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x+box!.width/2,box!.y+box!.height/2);
    await page.mouse.down();
    await page.mouse.move(box!.x+box!.width/2+40,box!.y+box!.height/2+40,{steps:8});
    await page.mouse.up();
    await expect.poll(()=>note.evaluate(el=>parseFloat((el as HTMLElement).style.left))).toBeGreaterThan(before.left+5);
    await expect(note.getByRole("textbox",{name:"Sticky note text"})).toHaveValue("Keep this note");
    await expect(page.getByRole("button",{name:"Duplicate annotation"})).toBeVisible();
  });
}


async function tableFixture(){
  const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),p=pdf.addPage([400,500]);
  [["Item","Qty","Price"],["Pen","2","12.50"],["Book","3","45"]].forEach((row,i)=>row.forEach((v,j)=>p.drawText(v,{x:[40,170,280][j],y:440-i*24,size:12,font})));
  return Buffer.from(await pdf.save());
}
test("PDF to Excel reconstructs rows and columns",async({page})=>{
  await openTool(page,"pdf-to-excel");
  await selectPdf(page,await tableFixture());
  await expect(page.getByRole("heading",{name:"Table preview"})).toBeVisible();
  await page.getByRole("button",{name:"Export to Excel",exact:true}).click();
  const zip=await JSZip.loadAsync(await output(page));
  const sheet=await zip.file("xl/worksheets/sheet1.xml")!.async("string");
  expect(sheet).toContain('r="A2"');expect(sheet).toContain('r="B2"><v>2</v>');expect(sheet).toContain('r="C2"><v>12.50</v>');
});
test("PDF to Word creates editable tables",async({page})=>{
  await openTool(page,"pdf-to-word");
  await selectPdf(page,await tableFixture());
  await page.locator('input[name="word-mode"][value="editable"]').check();
  await page.getByRole("button",{name:"Export to Word",exact:true}).click();
  const zip=await JSZip.loadAsync(await output(page));
  const xml=await zip.file("word/document.xml")!.async("string");
  expect(xml).toContain("<w:tbl>");expect(xml).toContain("Pen");expect(xml).toContain("Book");
});

test("invoice exports align numeric values with headers and keep the total inside the table", async ({ page }) => {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const source = pdf.addPage([595, 842]);
  source.drawText("Sample invoice", { x: 52, y: 763, size: 22, font: bold });
  const columns = [52, 148, 399, 540];
  [
    ["SKU", "Product", "Quantity", "Amount"],
    ["0012", "Drawing pads", "2", "120.50"],
    ["0013", "Credit", "1", "-20.00"],
    ["", "Total", "", "100.50"],
  ].forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
    if (!value) return;
    const cellFont = rowIndex === 0 ? bold : font;
    const rightAligned = rowIndex > 0 && columnIndex >= 2;
    const x = columns[columnIndex] + (rightAligned ? 24 - cellFont.widthOfTextAtSize(value, 11) : 0);
    source.drawText(value, { x, y: 699 - rowIndex * 24, size: 11, font: cellFont });
  }));
  const bytes = Buffer.from(await pdf.save());

  await openTool(page, "pdf-to-excel");
  await selectPdf(page, bytes);
  await expect(page.getByRole("row").filter({ hasText: "Drawing pads" }).getByRole("cell"))
    .toHaveText(["0012", "Drawing pads", "2", "120.50"]);
  await page.getByRole("button", { name: "Export to Excel", exact: true }).click();
  const workbook = await JSZip.loadAsync(await output(page));
  const worksheet = await workbook.file("xl/worksheets/sheet1.xml")!.async("string");
  expect(worksheet).toContain('<c r="A3" t="inlineStr"><is><t xml:space="preserve">0012</t>');
  expect(worksheet).toContain('<c r="C3"><v>2</v></c><c r="D3"><v>120.50</v></c>');
  expect(worksheet).toContain('<c r="D5"><v>100.50</v></c>');

  await openTool(page, "pdf-to-word");
  await selectPdf(page, bytes);
  await page.locator('input[name="word-mode"][value="editable"]').check();
  await page.getByRole("button", { name: "Export to Word", exact: true }).click();
  const word = await JSZip.loadAsync(await output(page));
  const documentXml = await word.file("word/document.xml")!.async("string");
  const rows = await page.evaluate(xml => {
    const document = new DOMParser().parseFromString(xml, "application/xml");
    const table = document.getElementsByTagName("w:tbl")[0];
    return Array.from(table?.getElementsByTagName("w:tr") ?? [], row =>
      Array.from(row.getElementsByTagName("w:tc"), cell => cell.textContent ?? ""));
  }, documentXml);
  expect(rows).toEqual([
    ["SKU", "Product", "Quantity", "Amount"],
    ["0012", "Drawing pads", "2", "120.50"],
    ["0013", "Credit", "1", "-20.00"],
    ["", "Total", "", "100.50"],
  ]);
});

test("clean and faint scans export editable Word text and Excel cells", async ({ page }) => {
  await openTool(page, "pdf-to-word");
  const scans = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1120;
    canvas.height = 840;
    const ctx = canvas.getContext("2d")!;
    const rows = [["Item", "Qty", "Price"], ["Notebook", "2", "12.50"], ["Pencil", "3", "45.00"]];
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "black";
    ctx.font = "34px sans-serif";
    rows.forEach((row, i) => row.forEach((value, j) => ctx.fillText(value, [80, 490, 880][j], 165 + i * 52)));
    const clear = canvas.toDataURL("image/png").split(",")[1];

    ctx.fillStyle = "#f2f2f2";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = "36px sans-serif";
    ctx.globalAlpha = 24 / 242;
    ctx.fillStyle = "black";
    [...rows, ["Total", "", "57.50"]].forEach((row, i) => {
      row.forEach((value, j) => ctx.fillText(value, [112, 450, 730][j], 170 + i * 58));
    });
    ctx.globalAlpha = 1;
    // Simulate uneven lighting and scanner streaks before JPEG compression.
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const shade = Math.floor((canvas.width - x) * 18 / canvas.width + Math.sin(y / 31) * 6 + (x * 29) % 11 - 5);
        const i = (y * canvas.width + x) * 4;
        pixels.data[i] -= shade;
        pixels.data[i + 1] -= shade;
        pixels.data[i + 2] -= shade;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    return { clear, faint: canvas.toDataURL("image/jpeg", 0.89).split(",")[1] };
  });
  const pdf = await PDFDocument.create();
  const image = await pdf.embedPng(Buffer.from(scans.clear, "base64"));
  pdf.addPage([560, 420]).drawImage(image, { x: 0, y: 0, width: 560, height: 420 });
  pdf.addPage([560, 420]).drawText("Already selectable", { x: 40, y: 360 });
  const faint = await pdf.embedJpg(Buffer.from(scans.faint, "base64"));
  pdf.addPage([560, 420]).drawImage(faint, { x: 0, y: 0, width: 560, height: 420 });
  const mixed = Buffer.from(await pdf.save());

  await selectPdf(page, mixed);
  await page.locator('input[name="word-mode"][value="editable"]').check();
  await expect(page.getByRole("checkbox", { name: "Recognize text with OCR" })).toBeChecked();
  await page.getByRole("button", { name: "Export to Word", exact: true }).click();
  const word = await JSZip.loadAsync(await output(page));
  const document = await word.file("word/document.xml")!.async("string");
  expect(document).toContain("Notebook");
  expect(document).toContain("Already selectable");
  expect(document).toContain("57.50");

  await openTool(page, "pdf-to-excel");
  await selectPdf(page, mixed);
  await page.getByRole("button", { name: "Export to Excel", exact: true }).click();
  const excel = await JSZip.loadAsync(await output(page));
  const first = await excel.file("xl/worksheets/sheet1.xml")!.async("string");
  const second = await excel.file("xl/worksheets/sheet2.xml")!.async("string");
  const third = await excel.file("xl/worksheets/sheet3.xml")!.async("string");
  expect(first).toContain("Notebook");
  expect(first).toContain('<c r="B2"><v>2</v></c>');
  expect(first).toContain('<c r="C2"><v>12.50</v></c>');
  expect(second).toContain("Already selectable");
  expect(third).toContain('<c r="B2"><v>2</v></c>');
  expect(third).toContain('<c r="C2"><v>12.50</v></c>');
  expect(third).toContain('<c r="C4"><v>57.50</v></c>');
});

test("editable Word reads the columns of a résumé in order", async ({ page }) => {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const source = pdf.addPage([595, 842]);
  source.drawText("Morgan Lane | Engineering and operations portfolio for document quality", {
    x: 48, y: 790, size: 14, font: bold,
  });
  const sidebar = ["Skills", "SQL and Python", "Pipeline monitoring", "Data validation"];
  const main = ["Experience", "Maintained reporting workflows", "Reconciled monthly records", "Prepared documentation"];
  sidebar.forEach((line, index) => source.drawText(line, {
    x: 48, y: 742 - index * 27, font: index ? font : bold, size: 11,
  }));
  main.forEach((line, index) => source.drawText(line, {
    x: 231, y: 742 - index * 29 - (index ? 12 : 0), font: index ? font : bold, size: 11,
  }));
  source.drawText("Portfolio references and further details are available by arrangement.", { x: 48, y: 592, size: 12, font });

  await openTool(page, "pdf-to-word");
  await selectPdf(page, Buffer.from(await pdf.save()));
  await page.locator('input[name="word-mode"][value="editable"]').check();
  await page.getByRole("button", { name: "Export to Word", exact: true }).click();
  const word = await JSZip.loadAsync(await output(page));
  const xml = await word.file("word/document.xml")!.async("string");
  const paragraphs = await page.evaluate(sourceXml => {
    const document = new DOMParser().parseFromString(sourceXml, "application/xml");
    return Array.from(document.getElementsByTagName("w:p"), paragraph => paragraph.textContent?.trim()).filter(Boolean);
  }, xml);
  expect(paragraphs).toEqual([
    "Morgan Lane | Engineering and operations portfolio for document quality",
    ...sidebar,
    ...main,
    "Portfolio references and further details are available by arrangement.",
  ]);
});

test("multi-page table exports keep a blank quantity in the first data row", async ({ page }) => {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const locations = [48, 139, 385, 520];
  const header = ["ID", "Item", "Quantity", "Amount"];
  const rows = [
    [["0042", "Storage box", "3", "18.50"], ["0043", "Folders", "2", "9.00"]],
    [["0044", "Shipping", "", "5.25"], ["0045", "Labels", "1", "4.75"], ["", "Total", "", "37.50"]],
  ];
  for (const values of rows) {
    const pdfPage = pdf.addPage([595, 842]);
    [header, ...values].forEach((row, i) => row.forEach((value, j) => {
      if (!value) return;
      const cellFont = i === 0 ? bold : font;
      const offset = i > 0 && j >= 2 ? 25 - cellFont.widthOfTextAtSize(value, 11) : 0;
      pdfPage.drawText(value, { x: locations[j] + offset, y: 762 - i * 24, font: cellFont, size: 11 });
    }));
  }
  const bytes = Buffer.from(await pdf.save());
  await openTool(page, "pdf-to-excel");
  await selectPdf(page, bytes);
  await expect(page.getByRole("row").filter({ hasText: "Shipping" }).getByRole("cell"))
    .toHaveText(["0044", "Shipping", "", "5.25"], { timeout: 10000 });
  await page.getByRole("button", { name: "Export to Excel", exact: true }).click();
  const workbook = await JSZip.loadAsync(await output(page));
  const first = await workbook.file("xl/worksheets/sheet1.xml")!.async("string");
  const second = await workbook.file("xl/worksheets/sheet2.xml")!.async("string");
  expect(first).toContain('<c r="D2"><v>18.50</v></c>');
  expect(second).not.toContain('r="C2"');
  expect(second).toContain('<c r="D2"><v>5.25</v></c>');
  expect(second).toContain('<c r="D4"><v>37.50</v></c>');
  await openTool(page, "pdf-to-word");
  await selectPdf(page, bytes);
  await page.locator('input[name="word-mode"][value="editable"]').check();
  await page.getByRole("button", { name: "Export to Word", exact: true }).click();
  const word = await JSZip.loadAsync(await output(page));
  const xml = await word.file("word/document.xml")!.async("string");
  const secondTable = await page.evaluate(sourceXml => {
    const document = new DOMParser().parseFromString(sourceXml, "application/xml");
    const table = document.getElementsByTagName("w:tbl")[1];
    return Array.from(table?.getElementsByTagName("w:tr") ?? [], row =>
      Array.from(row.getElementsByTagName("w:tc"), cell => cell.textContent ?? ""));
  }, xml);
  expect(secondTable).toEqual([header, ...rows[1]]);
});

test("OCR can be retried when its engine download fails", async ({ page }) => {
  await page.context().route(/\/tesseract\.js-core@/, route => route.abort());
  await openTool(page, "ocr-images");
  await page.locator('input[type="file"]').setInputFiles("public/samples/practice-application-photo.jpg");
  const read = page.getByRole("button", { name: "Read image text", exact: true });
  await read.click();
  await expect(page.getByText("Could not load OCR. Check your connection and try again.")).toBeVisible({ timeout: 20_000 });
  await expect(read).toBeEnabled();
});

test("image extraction returns embedded pixel dimensions not full page",async({page})=>{
  await openTool(page,"extract-images-from-pdf");
  const png=await page.evaluate(()=>{const c=document.createElement("canvas");c.width=32;c.height=24;const ctx=c.getContext("2d")!;ctx.fillStyle="red";ctx.fillRect(0,0,32,24);return c.toDataURL("image/png").split(",")[1];});
  const doc=await PDFDocument.create(),p=doc.addPage([400,500]),image=await doc.embedPng(Buffer.from(png,"base64"));p.drawImage(image,{x:20,y:20,width:100,height:75});
  await selectPdf(page,Buffer.from(await doc.save()));
  await page.getByRole("button",{name:"Extract images",exact:true}).click();
  const zip=await JSZip.loadAsync(await output(page));
  const img=await zip.file("page-001-image-001.png")!.async("nodebuffer");
  expect(img.readUInt32BE(16)).toBe(32);expect(img.readUInt32BE(20)).toBe(24);
});
test("HTML preview blocks scripts and preserves document text",async({page})=>{
  await openTool(page,"html-to-pdf");
  await page.getByLabel("HTML source").fill("<h1>Local preview</h1><script>document.body.textContent='Injected'</script>");
  await page.getByRole("button",{name:"Update preview"}).click();
  const preview=page.frameLocator('iframe[title="Printable document preview"]');
  await expect(preview.getByRole("heading",{name:"Local preview"})).toBeVisible();
  await expect(preview.getByText("Injected",{exact:true})).toHaveCount(0);
});
test("EPUB preview follows package spine rather than filename ordering",async({page})=>{
  await openTool(page,"epub-to-pdf");
  const z=new JSZip();
  z.file("META-INF/container.xml",'<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book.opf"/></rootfiles></container>');
  z.file("book.opf",'<package xmlns="http://www.idpf.org/2007/opf"><manifest><item id="z" href="z.xhtml"/><item id="a" href="a.xhtml"/></manifest><spine><itemref idref="z"/><itemref idref="a"/></spine></package>');
  z.file("z.xhtml","<h1>First chapter</h1>");z.file("a.xhtml","<h1>Second chapter</h1>");
  await page.locator("input[type=file]").first().setInputFiles({name:"book.epub",mimeType:"application/epub+zip",buffer:await z.generateAsync({type:"nodebuffer"})});
  const frame=page.frameLocator('iframe[title="Printable document preview"]');
  await expect(frame.getByRole("heading").first()).toHaveText("First chapter");
  await expect(frame.getByRole("heading").last()).toHaveText("Second chapter");
});
test("PowerPoint visual export returns real slide PDF",async({page})=>{
  test.skip(process.env.LAZY_PDF_TEST_OFFICE!=="1","Requires deployed Office backend with Impress");
  const {default:PptxGenJS}=await import("pptxgenjs");
  const ppt=new PptxGenJS();ppt.addSlide().addText("Slide fidelity",{x:1,y:1,w:6,h:1,color:"113355",fontSize:32});
  const bytes=await ppt.write({outputType:"nodebuffer"});
  await openTool(page,"powerpoint-to-pdf");
  await page.locator("input[type=file]").first().setInputFiles({name:"fixture.pptx",mimeType:"application/vnd.openxmlformats-officedocument.presentationml.presentation",buffer:Buffer.from(bytes as Uint8Array)});
  await page.getByRole("button",{name:"Convert PowerPoint to PDF"}).click();
  expect((await PDFDocument.load(await output(page))).getPageCount()).toBe(1);
});
