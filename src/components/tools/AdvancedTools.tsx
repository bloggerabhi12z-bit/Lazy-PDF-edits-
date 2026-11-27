import { useEffect, useMemo, useState, useRef } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import JSZip from "jszip";
import PptxGenJS from "pptxgenjs";
import { Document, ImageRun, Packer, Paragraph } from "docx";
import { createWorker } from "tesseract.js";
import { DropZone } from "@/components/site/DropZone";
import { PdfEditor, type EditorApplyState } from "@/components/site/PdfEditor";
import { ToolProgressBar } from "@/components/site/ToolProgressBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { downloadBlob, formatBytes } from "@/lib/download";
import { canvasToBlob, extractPdfText, loadPdf, renderPdfPageToCanvas } from "@/lib/pdf-render";
import { createTextPdf, stripHtml } from "@/lib/text-pdf";
import { convertPdfToWord } from "@/lib/pdf-to-word";
import { FileText, Loader2, X } from "lucide-react";
import { toast } from "sonner";

/**
 * Single-PDF picker used across the "advanced" tools. Mirrors MergeTool's card:
 * a live canvas-rendered thumbnail of page 1 plus a page count badge, instead
 * of a generic file icon, so every tool in this file gets the same visual
 * quality without touching each tool individually.
 */
function SinglePdfPicker({
  file,
  onFile,
  hint,
}: {
  file: File | null;
  onFile: (file: File | null) => void;
  hint?: string;
}) {
  const [thumbnailUrl, setThumbnailUrl] = useState<string | undefined>();
  const [pageCount, setPageCount] = useState<number | undefined>();

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;

    if (!file) {
      setThumbnailUrl(undefined);
      setPageCount(undefined);
      return;
    }

    (async () => {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const doc = await PDFDocument.load(bytes, { updateMetadata: false }).catch(() => null);
        if (!cancelled && doc) setPageCount(doc.getPageCount());

        const pdf = await loadPdf(file).catch(() => null);
        if (!pdf || cancelled) return;
        const canvas = await renderPdfPageToCanvas(pdf, 1, 0.4);
        const blob = await canvasToBlob(canvas, "image/jpeg", 0.7);
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setThumbnailUrl(objectUrl);
      } catch {
        // Password-protected or malformed files simply fall back to the icon.
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  if (!file) {
    return (
      <DropZone
        onFiles={(files) => onFile(files[0] ?? null)}
        accept={{ "application/pdf": [".pdf"] }}
        multiple={false}
        hint={hint ?? "Drop one PDF."}
      />
    );
  }
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-white shadow-sm">
          {thumbnailUrl ? (
            <img src={thumbnailUrl} alt="PDF preview" className="h-full w-full object-contain" />
          ) : (
            <div className="grid h-full w-full place-items-center bg-signal-soft text-signal">
              <FileText className="h-6 w-6" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium">{file.name}</div>
          <div className="text-sm text-muted-foreground">
            {formatBytes(file.size)}
            {pageCount ? ` · ${pageCount} ${pageCount === 1 ? "page" : "pages"}` : ""}
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => onFile(null)} aria-label="Remove file">
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

async function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function fileText(file: File) {
  return file.text();
}

function xmlText(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeSpreadsheetXml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[character]!);
}

/* -------------------------- HTML → PDF visual renderer -------------------------- */
/**
 * Renders arbitrary HTML into a real, paginated, visually-styled PDF using
 * html2canvas (renders the DOM as-is: bold, headings, colors, tables,
 * images) + pdf-lib (slices the tall render into A4 pages and embeds each
 * slice as a PNG). Requires: npm install html2canvas
 *
 * This replaces the old approach of stripping HTML to plain text — layout,
 * formatting, and images are now preserved because the actual rendered DOM
 * is captured rather than discarded.
 */
async function renderHtmlToPdfBlob(html: string) {
  const html2canvasModule = await import("html2canvas");
  const html2canvas = html2canvasModule.default;

  const pageWidthPt = 595.28; // A4
  const pageHeightPt = 841.89;
  const cssWidthPx = 794; // A4 width at 96dpi

  // html2canvas can't parse modern CSS color functions like oklch()/
  // color-mix(), which this site's Tailwind theme uses globally. Overriding
  // individual CSS properties on an element appended to document.body isn't
  // reliable — there are too many color-bearing properties (background-image
  // gradients, outline-color, etc.) to cover one by one. Instead, render
  // inside a same-origin iframe with its own blank document, so nothing from
  // the host page's stylesheet — oklch or otherwise — is inherited at all.
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.left = "-99999px";
  iframe.style.top = "0";
  iframe.style.width = `${cssWidthPx}px`;
  iframe.style.height = "50px";
  iframe.style.border = "none";
  document.body.appendChild(iframe);

  try {
    const frameDoc = iframe.contentDocument;
    if (!frameDoc) throw new Error("Could not prepare an isolated render surface for this document.");

    frameDoc.open();
    frameDoc.write(`<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #ffffff; }
  body {
    width: ${cssWidthPx}px;
    padding: 40px;
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 14px;
    line-height: 1.6;
    color: #111827;
  }
  h1, h2, h3, h4, h5, h6 { color: #0f172a; }
  a { color: #1d4ed8; }
  table { border-collapse: collapse; }
  table, th, td { border: 1px solid #d1d5db; }
  img { max-width: 100%; }
</style></head><body>${html}</body></html>`);
    frameDoc.close();

    // Let layout settle before measuring/rendering.
    await new Promise((resolve) => setTimeout(resolve, 30));

    const images = Array.from(frameDoc.images);
    await Promise.all(
      images.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.onload = () => resolve();
              img.onerror = () => resolve();
            }),
      ),
    );

    const targetBody = frameDoc.body;
    iframe.style.height = `${Math.max(50, targetBody.scrollHeight)}px`;

    const rendered = await html2canvas(targetBody, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      windowWidth: cssWidthPx,
    });
    const doc = await PDFDocument.create();
    const sliceHeightPx = Math.floor(pageHeightPt * (rendered.width / pageWidthPt));

    let y = 0;
    while (y < rendered.height) {
      const h = Math.min(sliceHeightPx, rendered.height - y);
      const slice = document.createElement("canvas");
      slice.width = rendered.width;
      slice.height = h;
      const ctx = slice.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available in this browser.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, slice.width, slice.height);
      ctx.drawImage(rendered, 0, y, rendered.width, h, 0, 0, rendered.width, h);

      const blob = await canvasToBlob(slice, "image/png");
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const image = await doc.embedPng(bytes);
      const page = doc.addPage([pageWidthPt, pageHeightPt]);
      const drawHeight = (h / rendered.width) * pageWidthPt;
      page.drawImage(image, { x: 0, y: pageHeightPt - drawHeight, width: pageWidthPt, height: drawHeight });
      y += h;
    }

    if (doc.getPageCount() === 0) doc.addPage([pageWidthPt, pageHeightPt]);
    const outBytes = await doc.save();
    return new Blob([outBytes.buffer as ArrayBuffer], { type: "application/pdf" });
  } finally {
    document.body.removeChild(iframe);
  }
}


async function createWorkbook(rows: Array<{ page: number; text: string }>) {
  const zip = new JSZip();
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
  zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  zip.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="PDF Text" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`);
  const allRows = [{ page: "Page", text: "Text" }, ...rows.map((row) => ({ page: String(row.page), text: row.text }))];
  const sheetRows = allRows.map((row, index) => `<row r="${index + 1}"><c r="A${index + 1}" t="inlineStr"><is><t>${escapeSpreadsheetXml(row.page)}</t></is></c><c r="B${index + 1}" t="inlineStr"><is><t>${escapeSpreadsheetXml(row.text)}</t></is></c></row>`).join("");
  zip.file("xl/worksheets/sheet1.xml", `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRows}</sheetData></worksheet>`);
  return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

async function renderPdfToImageZip(
  file: File,
  type: "jpg" | "png",
  password?: string,
  onProgress?: (current: number, total: number) => void,
) {
  const pdf = await loadPdf(file, password);
  const zip = new JSZip();
  const mime = type === "jpg" ? "image/jpeg" : "image/png";
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const canvas = await renderPdfPageToCanvas(pdf, pageNumber, 2);
    const blob = await canvasToBlob(canvas, mime, type === "jpg" ? 0.92 : undefined);
    zip.file(`page-${String(pageNumber).padStart(3, "0")}.${type}`, blob);
    onProgress?.(pageNumber, pdf.numPages);
  }
  return zip.generateAsync({ type: "blob" });
}

export function PdfToImagesTool({ type }: { type: "jpg" | "png" }) {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  async function run() {
    if (!file) return;
    setBusy(true);
    setProgress({ current: 0, total: 1 });
    try {
      const zip = await renderPdfToImageZip(file, type, password, (current, total) =>
        setProgress({ current, total }),
      );
      downloadBlob(zip, `lazy-pdf-${type}-pages.zip`, "application/zip");
      toast.success(`${type.toUpperCase()} pages ready.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Conversion failed.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={setFile}
        hint={`Drop a PDF to render every page as ${type.toUpperCase()}.`}
      />
      {file && (
        <Input
          type="password"
          placeholder="Password if needed"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      )}
      {progress && (
        <ToolProgressBar current={progress.current} total={progress.total} label="Rendering pages" />
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Convert to {type.toUpperCase()}
        </Button>
      </div>
    </div>
  );
}

export function ExtractTextTool() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const pages = await extractPdfText(file);
      const output = pages.map((page, index) => `Page ${index + 1}\n${page}`).join("\n\n");
      setText(output);
      downloadBlob(
        new Blob([output], { type: "text/plain" }),
        "lazy-pdf-extracted-text.txt",
        "text/plain",
      );
      toast.success("Text extracted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not extract text.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker file={file} onFile={setFile} />
      {text && <Textarea value={text} readOnly className="min-h-56" />}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Extract text
        </Button>
      </div>
    </div>
  );
}

export function ExtractImagesTool() {
  return <PdfToImagesTool type="png" />;
}

export function ScanToPdfTool() {
  return (
    <ImagesToPdfCaptureTool
      accept={{ "image/*": [".jpg", ".jpeg", ".png", ".webp"] }}
      hint="Upload scans or camera photos. On mobile, choose your camera."
      filename="lazy-pdf-scan.pdf"
    />
  );
}

function ImagesToPdfCaptureTool({
  accept,
  hint,
  filename,
}: {
  accept: Record<string, string[]>;
  hint: string;
  filename: string;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!files.length) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.create();
      for (const file of files) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const isPng = file.type.includes("png") || file.name.toLowerCase().endsWith(".png");
        const image = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        const page = doc.addPage([image.width, image.height]);
        page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
      }
      downloadBlob(await doc.save(), filename);
      toast.success("PDF ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not build PDF.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <DropZone
        onFiles={(newFiles) => setFiles((current) => [...current, ...newFiles])}
        accept={accept}
        hint={hint}
      />
      {files.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
          {files.length} image{files.length > 1 ? "s" : ""} selected
        </div>
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!files.length || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create PDF
        </Button>
      </div>
    </div>
  );
}

export function CropPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [margin, setMargin] = useState(24);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      doc.getPages().forEach((page) => {
        const { width, height } = page.getSize();
        const m = Math.max(0, Math.min(margin, width / 3, height / 3));
        page.setCropBox(m, m, width - m * 2, height - m * 2);
      });
      downloadBlob(await doc.save(), `lazy-pdf-cropped-${file.name}`);
      toast.success("PDF cropped.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Crop failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={setFile}
        hint="Drop a PDF and trim the same margin from every page."
      />
      {file && (
        <div>
          <Label htmlFor="crop-margin">Margin to remove (points)</Label>
          <Input
            id="crop-margin"
            type="number"
            min={0}
            value={margin}
            onChange={(event) => setMargin(Number(event.target.value))}
            className="mt-1"
          />
        </div>
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Crop PDF
        </Button>
      </div>
    </div>
  );
}

export function EditPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("Approved");
  const [x, setX] = useState(72);
  const [y, setY] = useState(72);
  const [busy, setBusy] = useState(false);
  async function apply(state: EditorApplyState) {
    if (!file) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const page = doc.getPages()[state.pages[0]?.originalIndex ?? 0];
      page?.drawText(text, { x, y, size: 18, font, color: rgb(0.1, 0.32, 0.45) });
      const bytes = await doc.save();
      toast.success("PDF edited.");
      return { blob: new Blob([bytes as BlobPart], { type: "application/pdf" }), filename: `lazy-pdf-edited-${file.name}` };
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Edit failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      {!file ? <DropZone onFiles={(files) => setFile(files[0] ?? null)} accept={{ "application/pdf": [".pdf"] }} multiple={false} hint="Drop a PDF to open the full editor workspace." /> : <>
        <div className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-3">
          <div className="sm:col-span-3"><Label htmlFor="edit-text">Text to add</Label><Input id="edit-text" value={text} onChange={(event) => setText(event.target.value)} className="mt-1" /></div>
          <div><Label htmlFor="edit-x">Horizontal position</Label><Input id="edit-x" type="number" value={x} onChange={(event) => setX(Number(event.target.value))} className="mt-1" /></div>
          <div><Label htmlFor="edit-y">Vertical position</Label><Input id="edit-y" type="number" value={y} onChange={(event) => setY(Number(event.target.value))} className="mt-1" /></div>
        </div>
        <PdfEditor file={file} mode="select" actionLabel="Save changes" busy={busy} selectionHint="Use the workspace to review pages, zoom, rotate, duplicate, or select pages before saving." onReplace={() => setFile(null)} onApply={apply} />
      </>}
    </div>
  );
}

/**
 * True redaction: the old version only painted a black rectangle on top of
 * the page while the original text stayed selectable and copyable
 * underneath — not real redaction. This version rasterizes the chosen page
 * (renders it to an image via pdf.js, draws the black box on that image,
 * then replaces the page with the flattened image) so the covered text is
 * actually gone from the output file, not just visually hidden. Other pages
 * are left as normal vector/text pages and are untouched.
 */
export function RedactPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [x, setX] = useState(72);
  const [y, setY] = useState(650);
  const [width, setWidth] = useState(220);
  const [height, setHeight] = useState(36);
  const [busy, setBusy] = useState(false);

  async function choose(next: File | null) {
    setFile(next);
    setPageCount(null);
    if (!next) return;
    try {
      const doc = await PDFDocument.load(new Uint8Array(await next.arrayBuffer()));
      setPageCount(doc.getPageCount());
      setPageNumber(1);
    } catch {
      /* SinglePdfPicker's own preview will surface load errors */
    }
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const sourceDoc = await PDFDocument.load(bytes);
      const total = sourceDoc.getPageCount();
      const targetIndex = Math.min(Math.max(pageNumber - 1, 0), total - 1);

      const pdfJsDoc = await loadPdf(file);
      const outDoc = await PDFDocument.create();

      for (let i = 0; i < total; i += 1) {
        if (i === targetIndex) {
          const { width: pw, height: ph } = sourceDoc.getPage(i).getSize();
          const canvas = await renderPdfPageToCanvas(pdfJsDoc, i + 1, 2);
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas is not available in this browser.");
          const scaleX = canvas.width / pw;
          const scaleY = canvas.height / ph;
          const boxX = Math.max(0, Math.min(x, pw)) * scaleX;
          const boxYFromTop = (ph - Math.min(y + height, ph)) * scaleY;
          const boxW = Math.max(0, Math.min(width, pw - x)) * scaleX;
          const boxH = Math.max(0, Math.min(height, ph - Math.max(y, 0))) * scaleY;
          ctx.fillStyle = "#000000";
          ctx.fillRect(boxX, boxYFromTop, boxW, boxH);

          const blob = await canvasToBlob(canvas, "image/png");
          const imageBytes = new Uint8Array(await blob.arrayBuffer());
          const image = await outDoc.embedPng(imageBytes);
          const page = outDoc.addPage([pw, ph]);
          page.drawImage(image, { x: 0, y: 0, width: pw, height: ph });
        } else {
          const [copied] = await outDoc.copyPages(sourceDoc, [i]);
          outDoc.addPage(copied);
        }
      }

      const outBytes = await outDoc.save();
      downloadBlob(new Blob([outBytes.buffer as ArrayBuffer], { type: "application/pdf" }), `lazy-pdf-redacted-${file.name}`, "application/pdf");
      toast.success(`Page ${pageNumber} redacted — text underneath the box is permanently removed.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Redaction failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={choose}
        hint="Drop a PDF and place a black redaction box on any page."
      />
      {file && (
        <>
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800">
            The redacted page is flattened to an image, so the text underneath the box is permanently removed —
            not just covered. Other pages in the file are left as normal, selectable text.
          </div>
          <div className="grid gap-4 sm:grid-cols-5">
            <div>
              <Label>Page</Label>
              <Input
                type="number"
                min={1}
                max={pageCount ?? 1}
                value={pageNumber}
                onChange={(event) => setPageNumber(Number(event.target.value))}
                className="mt-1"
              />
              {pageCount && <div className="mt-1 text-xs text-muted-foreground">of {pageCount}</div>}
            </div>
            {[
              ["X", x, setX],
              ["Y", y, setY],
              ["Width", width, setWidth],
              ["Height", height, setHeight],
            ].map(([label, value, setter]) => (
              <div key={String(label)}>
                <Label>{String(label)}</Label>
                <Input
                  type="number"
                  value={Number(value)}
                  onChange={(event) => (setter as (n: number) => void)(Number(event.target.value))}
                  className="mt-1"
                />
              </div>
            ))}
          </div>
        </>
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Redact
        </Button>
      </div>
    </div>
  );
}

/**
 * Renamed from "Remove watermark" to be honest about what this does: it
 * paints an opaque box over a region you choose on every page. It does not
 * detect or erase an actual watermark object/text — no client-side library
 * here can reliably do that for arbitrary PDFs. The old version hardcoded a
 * centered box, which only worked if the watermark happened to sit there;
 * this version lets you position and size the covered region yourself.
 */
export function RemoveWatermarkTool() {
  const [file, setFile] = useState<File | null>(null);
  const [xPct, setXPct] = useState(15);
  const [yPct, setYPct] = useState(40);
  const [wPct, setWPct] = useState(70);
  const [hPct, setHPct] = useState(20);
  const [color, setColor] = useState("#ffffff");
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
      doc.getPages().forEach((page) => {
        const { width, height } = page.getSize();
        page.drawRectangle({
          x: (width * xPct) / 100,
          y: (height * yPct) / 100,
          width: (width * wPct) / 100,
          height: (height * hPct) / 100,
          color: rgb(r, g, b),
          opacity: 1,
        });
      });
      downloadBlob(await doc.save(), `lazy-pdf-watermark-covered-${file.name}`);
      toast.success("Watermark area covered on every page.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cover the watermark area.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={setFile}
        hint="Drop a PDF, then position a solid box over the watermark on every page."
      />
      {file && (
        <>
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800">
            This paints a solid box over the region you choose — it doesn't detect or erase the watermark
            object itself. Position it over where the watermark actually sits on your pages.
          </div>
          <div className="grid gap-4 sm:grid-cols-5">
            {[
              ["X %", xPct, setXPct],
              ["Y %", yPct, setYPct],
              ["Width %", wPct, setWPct],
              ["Height %", hPct, setHPct],
            ].map(([label, value, setter]) => (
              <div key={String(label)}>
                <Label>{String(label)}</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={Number(value)}
                  onChange={(event) => (setter as (n: number) => void)(Number(event.target.value))}
                  className="mt-1"
                />
              </div>
            ))}
            <div>
              <Label>Cover color</Label>
              <input
                type="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-border"
              />
            </div>
          </div>
        </>
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Cover watermark area
        </Button>
      </div>
    </div>
  );
}

export function ProtectPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file || !password) return;
    setBusy(true);
    try {
      const { PDFDocument: EncryptedPDFDocument } =
        await import("pdf-lib-plus-encrypt/dist/pdf-lib-plus-encrypt.esm.js");
      const doc = await EncryptedPDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      await doc.encrypt({
        userPassword: password,
        ownerPassword: password,
        permissions: { printing: "highResolution", copying: false, modifying: false },
      });
      downloadBlob(await doc.save(), `lazy-pdf-protected-${file.name}`);
      toast.success("PDF protected.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Protect failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker file={file} onFile={setFile} hint="Drop a PDF and set an open password." />
      {file && (
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || !password || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Protect PDF
        </Button>
      </div>
    </div>
  );
}

export function UnlockPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const pdf = await loadPdf(file, password);
      const doc = await PDFDocument.create();
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const canvas = await renderPdfPageToCanvas(pdf, pageNumber, 2);
        const png = new Uint8Array(await (await canvasToBlob(canvas, "image/png")).arrayBuffer());
        const image = await doc.embedPng(png);
        const page = doc.addPage([image.width, image.height]);
        page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
      }
      downloadBlob(await doc.save(), `lazy-pdf-unlocked-${file.name}`);
      toast.success("Unlocked copy ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unlock failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={setFile}
        hint="Drop a PDF and enter its known password if prompted."
      />
      {file && (
        <Input
          type="password"
          placeholder="Known password if required"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Unlock PDF
        </Button>
      </div>
    </div>
  );
}

export function SignPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function apply(_state: EditorApplyState) {
    if (!file) return;

    setBusy(true);

    try {
      const doc = await PDFDocument.load(
        new Uint8Array(await file.arrayBuffer()),
      );

      const bytes = await doc.save();

      return {
        blob: new Blob([bytes as BlobPart], {
          type: "application/pdf",
        }),
        filename: `lazy-pdf-signed-${file.name}`,
      };
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Sign failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {!file ? (
        <DropZone
          onFiles={(files) => setFile(files[0] ?? null)}
          accept={{ "application/pdf": [".pdf"] }}
          multiple={false}
          hint="Drop a PDF to open the signing workspace."
        />
      ) : (
        <PdfEditor
          file={file}
          mode="select"
          actionLabel="Sign PDF"
          busy={busy}
          selectionHint="Add your signature, position it on the page, and save the signed PDF."
          onReplace={() => setFile(null)}
          onApply={apply}
        />
      )}
    </div>
  );
}

export function FillFormsTool() {
  const [file, setFile] = useState<File | null>(null);
  const [fields, setFields] = useState<string[]>([]);
  const [json, setJson] = useState("{}");
  const [busy, setBusy] = useState(false);
  async function choose(next: File | null) {
    setFile(next);
    setFields([]);
    if (!next) return;
    try {
      const doc = await PDFDocument.load(new Uint8Array(await next.arrayBuffer()));
      setFields(
        doc
          .getForm()
          .getFields()
          .map((field) => field.getName()),
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read form fields.");
    }
  }
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const values = JSON.parse(json) as Record<string, string | boolean>;
      const doc = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      const form = doc.getForm();
      Object.entries(values).forEach(([name, value]) => {
        const field = form.getField(name) as unknown as {
          setText?: (v: string) => void;
          check?: () => void;
          uncheck?: () => void;
          select?: (v: string) => void;
        };
        if (typeof value === "boolean" && field.check && field.uncheck) {
          if (value) field.check();
          else field.uncheck();
        } else if (field.setText) field.setText(String(value));
        else if (field.select) field.select(String(value));
      });
      downloadBlob(await doc.save(), `lazy-pdf-filled-${file.name}`);
      toast.success("Form filled.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Fill failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker file={file} onFile={choose} hint="Drop a PDF form." />
      {file && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
            Fields: {fields.length ? fields.join(", ") : "No interactive fields found"}
          </div>
          <Label htmlFor="form-json">Values as JSON</Label>
          <Textarea
            id="form-json"
            value={json}
            onChange={(event) => setJson(event.target.value)}
            className="min-h-36 font-mono"
          />
        </div>
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Fill form
        </Button>
      </div>
    </div>
  );
}

export function ComparePdfsTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [report, setReport] = useState("");
  const [busy, setBusy] = useState(false);
  async function run() {
    if (files.length < 2) return;
    setBusy(true);
    try {
      const [a, b] = await Promise.all([extractPdfText(files[0]), extractPdfText(files[1])]);
      const left = a
        .join("\n")
        .split(/\n|\.\s+/)
        .map((line) => line.trim())
        .filter(Boolean);
      const right = b
        .join("\n")
        .split(/\n|\.\s+/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (!left.length || !right.length) throw new Error("Both PDFs must contain selectable text. Use OCR for scanned pages.");
      const difference = (source: string[], target: string[]) => {
        const counts = new Map<string, number>();
        for (const line of target) counts.set(line, (counts.get(line) ?? 0) + 1);
        return source.filter(line => {
          const count = counts.get(line) ?? 0;
          if (!count) return true;
          counts.set(line, count - 1);
          return false;
        });
      };
      const missing = difference(left, right);
      const added = difference(right, left);
      const output = `Text-only comparison (not a visual or layout comparison). Page order or sentence order changes may not be detected.\n\nOnly in ${files[0].name}\n${missing.join("\n")}\n\nOnly in ${files[1].name}\n${added.join("\n")}`;
      setReport(output);
      downloadBlob(
        new Blob([output], { type: "text/plain" }),
        "lazy-pdf-compare-report.txt",
        "text/plain",
      );
      toast.success("Comparison ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Compare failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <DropZone
        onFiles={(next) => { if (!busy) { setFiles(next.slice(0, 2)); setReport(""); } }}
        accept={{ "application/pdf": [".pdf"] }}
        multiple
        hint="Drop two PDFs to compare text."
      />
      {files.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
          {files.map((file) => file.name).join(" + ")}
        </div>
      )}
      {report && <Textarea value={report} readOnly className="min-h-56" />}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={files.length < 2 || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Compare PDFs
        </Button>
      </div>
    </div>
  );
}

export function OcrPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const pdf = await loadPdf(file);
      setProgress({ current: 0, total: pdf.numPages });
      const worker = await createWorker("eng");
      const out: string[] = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const canvas = await renderPdfPageToCanvas(pdf, pageNumber, 1.5);
        const result = await worker.recognize(canvas);
        out.push(`Page ${pageNumber}\n${result.data.text}`);
        setProgress({ current: pageNumber, total: pdf.numPages });
      }
      await worker.terminate();
      const text = out.join("\n\n");
      downloadBlob(new Blob([text], { type: "text/plain" }), "lazy-pdf-ocr.txt", "text/plain");
      toast.success("OCR text ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "OCR failed.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={setFile}
        hint="Drop a scanned PDF to OCR in your browser."
      />
      {progress && (
        <ToolProgressBar current={progress.current} total={progress.total} label="Reading text from pages" />
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Run OCR
        </Button>
      </div>
    </div>
  );
}


// Warm only on real file selection; no periodic keep-alive requests or file uploads.
function useOfficeReadiness(file: File | null, endpoint: string) {
  const [state, setState] = useState<"idle" | "starting" | "ready" | "unavailable">("idle");
  const pending = useRef<Promise<boolean> | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const start = () => {
    if (pending.current) return pending.current;
    const controller = new AbortController();
    controllerRef.current = controller;
    setState("starting");
    const probe = (async () => {
      const deadline = Date.now() + 85_000;
      while (!controller.signal.aborted && Date.now() < deadline) {
        try {
          const response = await fetch(endpoint, { cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(Math.min(30_000, Math.max(1, deadline - Date.now())))]) });
          if (response.ok && (await response.json()).ready === true) return true;
        } catch { /* sleeping worker or temporary network failure */ }
        if (!controller.signal.aborted && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 1500));
      }
      return false;
    })();
    pending.current = probe;
    void probe.then(ready => {
      if (pending.current === probe) {
        pending.current = null;
        if (!controller.signal.aborted) setState(ready ? "ready" : "unavailable");
      }
    });
    return probe;
  };
  useEffect(() => {
    if (!file || !file.size || file.size > 4 * 1024 * 1024 || !/\.(docx|xlsx|xls)$/i.test(file.name)) { setState("idle"); return; }
    void start();
    return () => { controllerRef.current?.abort(); pending.current = null; };
  }, [file, endpoint]);
  return { state, wait: () => pending.current ?? (state === "ready" ? Promise.resolve(true) : start()) };
}

async function submitOfficeConversion(endpoint: string, form: FormData): Promise<Response> {
  const retryUntil = Date.now() + 30_000;
  for (;;) {
    const response = await fetch(endpoint, { method: "POST", body: form, signal: AbortSignal.timeout(65_000) });
    if (response.status !== 503 || Date.now() >= retryUntil) return response;
    const info = await response.clone().json().catch(() => null);
    // Only retry when the worker explicitly confirms it could not start.
    if (!info?.retryable) return response;
    await response.body?.cancel();
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
}

async function officeErrorMessage(response: Response): Promise<string> {
  const body = await response.json().catch(() => null);
  const message = typeof body?.message === "string" && body.message.length <= 240 ? body.message : response.status === 413 ? "The document exceeds the conversion size limit." : response.status === 504 ? "Conversion took too long. Please try again." : "The conversion service is temporarily unavailable. Please try again.";
  return typeof body?.requestId === "string" && /^[a-f0-9-]{36}$/i.test(body.requestId) ? message + " Reference: " + body.requestId : message;
}

export function WordToPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [result, setResult] = useState<{ url: string; name: string; size: number; pages: number } | null>(null);
  const readiness = useOfficeReadiness(file, "/api/word-to-pdf");
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  function chooseFile(next: File | null) {
    setFile(next); setResult(null); setFailure("");
  }

  async function run() {
    if (!file || busy) return;
    if (!/\.docx$/i.test(file.name) || !file.size || file.size > 4 * 1024 * 1024) {
      setFailure("Choose a non-empty DOCX file up to 4 MB.");
      return;
    }
    setBusy(true); setFailure(""); setResult(null);
    try {
      if (!(await readiness.wait())) { setFailure("The free conversion server is still starting or unavailable. Your file has not been sent. Please try again."); return; }
      const form = new FormData();
      form.append("file", file);
      const response = await submitOfficeConversion("/api/word-to-pdf", form);
      if (!response.ok) {
        setFailure(await officeErrorMessage(response));
        return;
      }
      const blob = await response.blob();
      const bytes = new Uint8Array(await blob.arrayBuffer());
      if (bytes.length < 5 || new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") throw new Error("Invalid PDF");
      const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
      const pages = pdf.getPageCount();
      if (!pages) throw new Error("Empty PDF");
      // Do not reject intentionally blank pages, image-only documents or forms.
      // Do not rewrite the returned PDF: retain its original bytes and layout.
      setResult({ url: URL.createObjectURL(blob), name: (file.name.replace(/\.docx$/i, "").trim() || "document") + ".pdf", size: blob.size, pages });
    } catch (error) {
      setFailure(error instanceof Error && error.name === "TimeoutError" ? "Conversion took too long. Please try again." : "We couldn’t create a valid PDF. Try again or choose another document.");
    } finally { setBusy(false); }
  }

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="grid min-w-0 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
          <div className="min-w-0 bg-background/40 p-5 sm:p-7">
            <h2 className="mb-4 text-lg font-semibold">Word document</h2>
            {!file ? <DropZone accept={{ "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] }} multiple={false} maxSize={4 * 1024 * 1024} onFiles={files => chooseFile(files[0] ?? null)} hint="DOCX · Up to 4 MB" /> :
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-600"><FileText className="h-6 w-6" /></div>
                <div className="min-w-0 flex-1"><p className="break-all text-sm font-semibold">{file.name}</p><p className="mt-1 text-xs text-muted-foreground">{formatBytes(file.size)}</p></div>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => chooseFile(null)}>Replace</Button>
              </div>}
          </div>
          <aside className="min-w-0 space-y-5 border-t border-border p-5 sm:p-7 lg:border-l lg:border-t-0">
            <div><h2 className="text-lg font-semibold">Conversion settings</h2><p className="mt-1 text-sm text-muted-foreground">Uses the document’s page settings. Fonts and page breaks may differ from Microsoft Word.</p></div>
            <div className="divide-y divide-border rounded-xl border border-border text-sm">
              <div className="flex justify-between gap-3 p-3"><span className="text-muted-foreground">Output format</span><span className="font-medium">PDF</span></div>
              <div className="flex justify-between gap-3 p-3"><span className="text-muted-foreground">Page layout</span><span className="font-medium">Document settings</span></div>
            </div>
            {failure && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 p-4"><p className="text-sm font-semibold">Conversion unsuccessful</p><p className="mt-1 text-sm text-muted-foreground">{failure}</p></div>}
            <p role="status" className="text-sm text-muted-foreground">{readiness.state === "starting" ? "Starting the conversion service…" : busy ? "Converting your document…" : result ? "Your PDF is ready to review." : "Preview your PDF before downloading."}</p>
            <Button variant="action" size="xl" className="w-full" disabled={!file || busy} onClick={run}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{busy ? "Converting…" : failure ? "Try again" : "Convert to PDF"}</Button>
          </aside>
        </div>
      </div>
      {result && <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0"><h2 className="text-lg font-semibold">Your PDF is ready</h2><p className="mt-1 text-sm text-muted-foreground">{result.pages} {result.pages === 1 ? "page" : "pages"} · {formatBytes(result.size)}</p></div>
          <Button asChild variant="action"><a href={result.url} download={result.name}>Download PDF</a></Button>
        </div>
        <div className="space-y-3 p-4 sm:p-5">
          <p className="text-sm text-muted-foreground">Review tables, page breaks, images and signature appearance before sharing. Conversion does not preserve the validity of an original digital signature.</p>
          <a href={result.url} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium underline">Open full-size preview</a>
          <iframe title="Converted Word document PDF preview" src={result.url} className="h-[420px] w-full rounded-xl border border-border sm:h-[640px]" />
        </div>
      </div>}
    </section>
  );
}

export function ExcelToPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const readiness = useOfficeReadiness(file, "/api/excel-to-pdf");
  const [layout, setLayout] = useState("width");
  const [paper, setPaper] = useState("a3");
  const [orientation, setOrientation] = useState("auto");
  const [result, setResult] = useState<{ url: string; blob: Blob; name: string; smallText: boolean; pages: number } | null>(null);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  async function run() {
    if (!file || busy) return;
    if (!/\.xlsx?$/i.test(file.name) || !file.size || file.size > 4 * 1024 * 1024) {
      setFailure("Choose a non-empty XLS or XLSX file up to 4 MB.");
      return;
    }
    setFailure("");
    setResult(null);
    setBusy(true);
    try {
      if (!(await readiness.wait())) { setFailure("The free conversion server is still starting or unavailable. Your file has not been sent. Please try again."); return; }
      const form = new FormData();
      form.append("file", file);
      form.append("layout", layout);
      form.append("paper", paper);
      form.append("orientation", orientation);
      const response = await submitOfficeConversion("/api/excel-to-pdf", form);
      if (!response.ok) {
        setFailure(await officeErrorMessage(response));
        return;
      }
      const blob = await response.blob();
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const pdf = await PDFDocument.load(bytes);
      if (!pdf.getPageCount() || !pdf.getPages().some(page => page.node.Contents())) {
        throw new Error("The workbook produced no printable content.");
      }
      let smallText = false;
      try {
      const previewPdf = await loadPdf(new File([blob], "preview.pdf", { type: "application/pdf" })) as unknown as { numPages: number; getPage(n: number): Promise<{ getTextContent(): Promise<{ items: Array<{ str?: string; transform?: number[] }> }> }> ; destroy(): Promise<void> };
      try {
        for (let n = 1; n <= Math.min(previewPdf.numPages, 8); n++) {
          const page = await previewPdf.getPage(n);
          const content = await page.getTextContent();
          if (content.items.some(item => item.str && item.str.trim().length > 3 && item.transform && Math.hypot(item.transform[2], item.transform[3]) < 8)) smallText = true;
        }
      } finally { await previewPdf.destroy(); }
      } catch { /* Readability inspection is advisory; preserve valid output. */ }
      setResult({ pages: pdf.getPageCount(), smallText, url: URL.createObjectURL(blob), blob, name: "lazy-pdf-" + file.name.replace(/\.xlsx?$/i, "") + ".pdf" });
      toast.success("Excel converted. Review the PDF before sharing.");
    } catch (error) {
      setFailure(error instanceof Error && error.name === "TimeoutError" ? "Conversion took too long. Please try again." : "We couldn’t convert your workbook right now. Please try again or choose another file.");
    } finally { setBusy(false); }
  }
  const chooseFile = (next: File | null) => { setFile(next); setResult(null); setFailure(""); };
  const selectClass = "mt-2 block w-full rounded-xl border border-border bg-background px-3 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal disabled:opacity-60";
  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-5 py-4 sm:px-7">
          <h2 className="text-lg font-semibold">Convert your workbook</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose a file, adjust the layout and preview your PDF.</p>
        </div>
        <div className="grid min-w-0 gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
          <div className="min-w-0 bg-background/40 p-5 sm:p-7">
            <h3 className="mb-3 text-sm font-semibold">1. Excel workbook</h3>
            {!file ? <DropZone accept={{ "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"], "application/vnd.ms-excel": [".xls"] }} multiple={false} maxSize={4 * 1024 * 1024} onFiles={files => chooseFile(files[0] ?? null)} hint="XLS or XLSX · Up to 4 MB" /> :
              <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600"><FileText className="h-6 w-6" /></div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{file.name}</p><p className="mt-1 text-xs text-muted-foreground">{formatBytes(file.size)}</p></div>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => chooseFile(null)}>Replace</Button>
              </div>}
          </div>
          <div className="min-w-0 space-y-5 border-t border-border p-5 sm:p-7 lg:border-l lg:border-t-0">
            <h3 className="text-sm font-semibold">2. PDF layout</h3>
            <p className="mt-1 text-xs text-muted-foreground">Fit to width keeps related columns together.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <label className="text-sm font-medium sm:col-span-2 lg:col-span-1">Page scaling
                <select className={selectClass} value={layout} disabled={busy} onChange={e => { setLayout(e.target.value); setResult(null); setFailure(""); }}>
                  <option value="width">Fit to width (recommended)</option><option value="fit">Fit each worksheet on one page</option><option value="original">Original workbook print settings</option>
                </select>
              </label>
              {layout !== "original" && <>
                <label className="text-sm font-medium">Paper size<select className={selectClass} value={paper} disabled={busy} onChange={e => { setPaper(e.target.value); setResult(null); setFailure(""); }}><option value="a4">A4</option><option value="a3">A3</option><option value="a2">A2 — wide tables</option><option value="a1">A1 — very wide tables</option><option value="letter">US Letter</option></select></label>
                <label className="text-sm font-medium">Orientation<select className={selectClass} value={orientation} disabled={busy} onChange={e => { setOrientation(e.target.value); setResult(null); setFailure(""); }}><option value="auto">Automatic</option><option value="landscape">Landscape</option><option value="portrait">Portrait</option></select></label>
              </>}
            </div>
            {layout === "fit" && <p className="mt-3 text-xs text-muted-foreground">Large worksheets may be difficult to read at this scale.</p>}
          {failure && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 p-4"><p className="font-semibold text-sm">Conversion unsuccessful</p><p className="mt-1 text-sm text-muted-foreground">{failure}</p></div>}
          <div className="flex flex-col gap-3 border-t border-border pt-5">
            <p role="status" className="text-sm text-muted-foreground">{readiness.state === "starting" ? "Starting the conversion service… Your file has not been uploaded yet." : busy ? "Converting your workbook…" : readiness.state === "unavailable" ? "The conversion service may be slow to respond. You can still try converting." : "Review the output before sharing."}</p>
            <Button variant="action" size="xl" className="w-full" disabled={!file || busy} onClick={run}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{busy ? "Converting…" : failure ? "Try again" : "Convert Excel to PDF"}</Button>
          </div>
          </div>
        </div>
      </div>
      {result && <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-lg font-semibold">Your PDF is ready</h2><p className="mt-1 text-sm text-muted-foreground">{result.pages} {result.pages === 1 ? "page" : "pages"} · {formatBytes(result.blob.size)}</p></div>
          <Button asChild variant="action"><a href={result.url} download={result.name}>Download PDF</a></Button>
        </div>
        <div className="space-y-3 p-4 sm:p-5">
          {result.smallText && <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">Small text detected. Try A2 or A1 for better print readability.</p>}
          <a href={result.url} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium underline">Open full-size preview</a>
          <iframe title="Converted spreadsheet PDF preview" src={result.url} className="h-[420px] w-full rounded-xl border border-border sm:h-[640px]" />
        </div>
      </div>}
    </section>
  );
}

export function PowerPointToPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const slideNames = Object.keys(zip.files)
        .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      if (!slideNames.length) throw new Error("No readable slides found in this PPTX file.");
      const sections = await Promise.all(
        slideNames.map(async (name, index) => ({
          heading: `Slide ${index + 1}`,
          body: xmlText(await zip.file(name)!.async("text")),
        })),
      );
      downloadBlob(
        await createTextPdf(file.name, sections),
        `lazy-pdf-${file.name.replace(/\.pptx?$/i, "")}.pdf`,
      );
      toast.success("PowerPoint converted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "PowerPoint conversion failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800">
        This extracts each slide's text only — layout, images, and slide design aren't preserved yet.
        Full visual slide rendering isn't implemented in this tool.
      </div>
      <FileToPdf
        accept={{
          "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"],
        }}
        file={file}
        setFile={setFile}
        busy={busy}
        run={run}
        label="Convert PowerPoint to PDF"
      />
    </div>
  );
}

export function HtmlToPdfTool() {
  const [html, setHtml] = useState("<h1>Document</h1><p>Paste HTML here.</p>");
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    try {
      const pdfBlob = await renderHtmlToPdfBlob(html);
      downloadBlob(pdfBlob, "lazy-pdf-html.pdf", "application/pdf");
      toast.success("HTML converted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "HTML conversion failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <Textarea
        value={html}
        onChange={(event) => setHtml(event.target.value)}
        className="min-h-64 font-mono"
      />
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Convert HTML
        </Button>
      </div>
    </div>
  );
}

export function EpubToPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const names = Object.keys(zip.files)
        .filter((name) => /\.(xhtml|html)$/i.test(name))
        .sort();
      if (!names.length) throw new Error("No readable chapters were found in this EPUB.");
      const chapters = await Promise.all(names.map((name) => zip.file(name)!.async("text")));
      const combinedHtml = chapters
        .map((chapterHtml, index) => `<section style="page-break-before:${index === 0 ? "avoid" : "always"};">${chapterHtml}</section>`)
        .join("\n");
      const pdfBlob = await renderHtmlToPdfBlob(combinedHtml);
      downloadBlob(pdfBlob, `lazy-pdf-${file.name.replace(/\.epub$/i, "")}.pdf`, "application/pdf");
      toast.success("EPUB converted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "EPUB conversion failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <FileToPdf
      accept={{ "application/epub+zip": [".epub"] }}
      file={file}
      setFile={setFile}
      busy={busy}
      run={run}
      label="Convert EPUB to PDF"
    />
  );
}

function FileToPdf({
  accept,
  file,
  setFile,
  busy,
  run,
  label,
  progress = 0,
  status = "idle",
}: {
  accept: Record<string, string[]>;
  file: File | null;
  setFile: (file: File | null) => void;
  busy: boolean;
  run: () => void;
  label: string;
  progress?: number;
  status?: "idle" | "uploading" | "converting" | "done" | "error";
}) {
  const getStatusText = () => {
    switch (status) {
      case "uploading": return "Uploading...";
      case "converting": return "Converting...";
      case "done": return "Complete!";
      case "error": return "Failed";
      default: return label;
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <DropZone
          onFiles={(files) => setFile(files[0] ?? null)}
          accept={accept}
          multiple={false}
          hint="Drop a file to convert."
        />
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 sm:p-6">
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{file.name}</div>
            <div className="text-sm text-muted-foreground">{formatBytes(file.size)}</div>
          </div>
          <Button variant="ghost" onClick={() => setFile(null)} disabled={busy} className="shrink-0">
            Change
          </Button>
        </div>
      )}
      
      {busy && progress > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{getStatusText()}</span>
            <span className="text-muted-foreground">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                status === "error" ? "bg-red-500" : status === "done" ? "bg-green-500" : "bg-blue-500"
              }`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>
      )}
      
      <div className="flex w-full justify-stretch sm:justify-end">
        <Button 
          variant="action" 
          size="xl" 
          className="w-full sm:w-auto" 
          onClick={run} 
          disabled={!file || busy}
        >
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {getStatusText()}
        </Button>
      </div>
    </div>
  );
}

export function PdfToWordTool() {
  return <PdfTextExportTool type="word" />;
}

export function PdfToExcelTool() {
  return <PdfTextExportTool type="excel" />;
}

function PdfTextExportTool({ type }: { type: "word" | "excel" }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Array<{ page: number; text: string }>>([]);
  const [previewImages, setPreviewImages] = useState<Array<{ page: number; url: string }>>([]);
  const [previewBusy, setPreviewBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const objectUrls: string[] = [];
    setPreview([]);
    setPreviewImages([]);
    if (!file) {
      setPreviewBusy(false);
      return;
    }

    setPreviewBusy(true);
    if (type === "word") {
      (async () => {
        try {
          const pdf = await loadPdf(file);
          const previewCount = Math.min(pdf.numPages, 8);
          for (let pageNumber = 1; pageNumber <= previewCount; pageNumber += 1) {
            const canvas = await renderPdfPageToCanvas(pdf, pageNumber, 1.2);
            const blob = await canvasToBlob(canvas, "image/jpeg", 0.88);
            const url = URL.createObjectURL(blob);
            objectUrls.push(url);
            if (!cancelled) setPreviewImages((current) => [...current, { page: pageNumber, url }]);
          }
        } catch {
          if (!cancelled) toast.error("Could not render this PDF preview.");
        } finally {
          if (!cancelled) setPreviewBusy(false);
        }
      })();
    } else {
      extractPdfText(file)
        .then((pages) => {
          if (!cancelled) setPreview(pages.map((text, index) => ({ page: index + 1, text })));
        })
        .catch(() => {
          if (!cancelled) toast.error("Could not read text from this PDF.");
        })
        .finally(() => {
          if (!cancelled) setPreviewBusy(false);
        });
    }

    return () => {
      cancelled = true;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [file, type]);

  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      if (type === "word") {
        const docxBlob = await convertPdfToWord(file);
        downloadBlob(
          docxBlob,
          file.name.replace(/\.pdf$/i, "") + ".docx",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        );
      } else {
        const pages = await extractPdfText(file);
        const rows = pages.flatMap((page, index) =>
          page
            .split(/\s{2,}|(?<=[.!?])\s+/)
            .filter(Boolean)
            .map((line) => ({ page: index + 1, text: line })),
        );
        const workbook = await createWorkbook(rows);
        downloadBlob(
          workbook,
          "lazy-pdf-pdf-text.xlsx",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        );
      }
      toast.success("Export ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Export failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={setFile}
        hint={`Drop a PDF to export text to ${type === "word" ? "Word" : "Excel"}.`}
      />
      {file && type === "word" && (previewBusy || previewImages.length > 0) && (
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-live="polite">
          <div className="border-b border-border px-5 py-4 sm:px-6">
            <h2 className="font-display text-2xl">Document preview</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              This preview keeps the original page layout, spacing, and alignment.
            </p>
          </div>
          <div className="max-h-[42rem] space-y-5 overflow-auto bg-secondary/35 p-4 sm:p-6">
            {previewBusy && <div className="rounded-xl bg-white p-5 text-sm text-slate-500">Rendering document pages...</div>}
            {!previewBusy && previewImages.map((page) => (
              <article key={page.page} className="flex flex-col items-center gap-2">
                <div className="w-full max-w-3xl rounded-sm bg-white p-1 shadow-lg">
                  <img src={page.url} alt={`Page ${page.page}`} className="block h-auto w-full" />
                </div>
                <span className="text-xs font-medium text-muted-foreground">Page {page.page}</span>
              </article>
            ))}
            {!previewBusy && previewImages.length === 8 && (
              <div className="text-center text-xs text-muted-foreground">Preview shows the first 8 pages.</div>
            )}
          </div>
        </section>
      )}
      {file && type === "excel" && (previewBusy || preview.length > 0) && (
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-live="polite">
          <div className="border-b border-border px-5 py-4 sm:px-6">
            <h2 className="font-display text-2xl">Text preview</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review the extracted text before exporting it to Excel.
            </p>
          </div>
          <div className="max-h-[28rem] space-y-5 overflow-auto bg-secondary/35 p-4 sm:p-6">
            {previewBusy && <div className="rounded-xl bg-white p-5 text-sm text-slate-500">Reading PDF text...</div>}
            {!previewBusy && preview.map((page) => (
              <article key={page.page} className="rounded-xl bg-white p-5 text-slate-900 shadow-sm">
                <div className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Page {page.page}
                </div>
                <p className="whitespace-pre-wrap text-sm leading-7">{page.text || "No text found on this page."}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      <div className="flex w-full justify-stretch sm:justify-end">
        <Button variant="action" size="xl" className="w-full sm:w-auto" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Export to{" "}
          {type === "word" ? "Word" : "Excel"}
        </Button>
      </div>
    </div>
  );
}

export function PdfToPowerPointTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const pdf = await loadPdf(file);
      setProgress({ current: 0, total: pdf.numPages });
      const pptx = new PptxGenJS();
      pptx.layout = "LAYOUT_WIDE";
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const canvas = await renderPdfPageToCanvas(pdf, pageNumber, 1.5);
        const data = await blobToDataUrl(await canvasToBlob(canvas, "image/png"));
        const slide = pptx.addSlide();
        slide.addImage({ data, x: 0, y: 0, w: 13.333, h: 7.5 });
        setProgress({ current: pageNumber, total: pdf.numPages });
      }
      const blob = (await pptx.write({ outputType: "blob" })) as Blob;
      downloadBlob(
        blob,
        "lazy-pdf-pdf-slides.pptx",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      );
      toast.success("PowerPoint ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "PowerPoint export failed.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={setFile}
        hint="Drop a PDF to turn each page into a slide."
      />
      {progress && (
        <ToolProgressBar current={progress.current} total={progress.total} label="Building slides" />
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Export PowerPoint
        </Button>
      </div>
    </div>
  );
}

function escapeExportText(value: string) {
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/[&<>]/g, char => char === "&" ? "&amp;" : char === "<" ? "&lt;" : "&gt;");
}

export function PdfToHtmlTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const pages = await extractPdfText(file);
      if (!pages.some(page => page.trim())) throw new Error("No selectable text found. Use OCR for scanned PDFs.");
      const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeExportText(file.name)}</title></head><body>${pages.map((page, index) => `<section><h1>Page ${index + 1}</h1><p>${page.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)}</p></section>`).join("\n")}</body></html>`;
      downloadBlob(new Blob([html], { type: "text/html" }), "lazy-pdf-pdf.html", "text/html");
      toast.success("HTML ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "HTML export failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={setFile}
        hint="Drop a PDF to export a text-based HTML file."
      />
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Export HTML
        </Button>
      </div>
    </div>
  );
}

export function PdfToEpubTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const pages = await extractPdfText(file);
      if (!pages.some(page => page.trim())) throw new Error("No selectable text found. Use OCR for scanned PDFs.");
      const zip = new JSZip();
      zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
      zip.file(
        "META-INF/container.xml",
        `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`,
      );
      const manifest = pages
        .map(
          (_, index) =>
            `<item id="p${index + 1}" href="page${index + 1}.xhtml" media-type="application/xhtml+xml"/>`,
        )
        .join("");
      const spine = pages.map((_, index) => `<itemref idref="p${index + 1}"/>`).join("");
      zip.file(
        "OEBPS/content.opf",
        `<?xml version="1.0"?><package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:uuid:${crypto.randomUUID()}</dc:identifier><dc:title>${escapeExportText(file.name)}</dc:title><dc:language>und</dc:language><meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d{3}Z$/, "Z")}</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>${manifest}</manifest><spine>${spine}</spine></package>`,
      );
      zip.file("OEBPS/nav.xhtml", `<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><h1>Contents</h1><ol>${pages.map((_, index) => `<li><a href="page${index + 1}.xhtml">Page ${index + 1}</a></li>`).join("")}</ol></nav></body></html>`);
      pages.forEach((page, index) =>
        zip.file(
          `OEBPS/page${index + 1}.xhtml`,
          `<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Page ${index + 1}</title></head><body><h1>Page ${index + 1}</h1><p>${escapeExportText(page)}</p></body></html>`,
        ),
      );
      downloadBlob(
        await zip.generateAsync({ type: "blob", mimeType: "application/epub+zip" }),
        "lazy-pdf-pdf.epub",
        "application/epub+zip",
      );
      toast.success("EPUB ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "EPUB export failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={setFile}
        hint="Drop a PDF to export a text-based EPUB."
      />
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Export EPUB
        </Button>
      </div>
    </div>
  );
}

export function ConversionStatus() {
  const readyCount = useMemo(() => 40, []);
  return <span>{readyCount}</span>;
}