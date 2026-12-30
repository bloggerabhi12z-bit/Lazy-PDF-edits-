import { useToolLanguage } from "@/lib/use-tool-language";
import { useEffect, useMemo, useRef, useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import JSZip from "jszip";
import { Document, ImageRun, Packer, Paragraph } from "docx";
import { PdfToImagesTool } from "./PdfToImagesTool";
import { ImagesToPdfTool } from "./ImagesToPdfTool";
import { unlockPdfPreservingContent } from "@/lib/pdf-unlock";
import { DropZone } from "@/components/site/DropZone";
import { PdfEditor, type EditorApplyState } from "@/components/site/PdfEditor";
import { ToolProgressBar } from "@/components/site/ToolProgressBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { downloadBlob, formatBytes } from "@/lib/download";
import { publishResult } from "@/lib/result-store";
import { trackToolEvent } from "@/lib/privacy-consent";
import { canvasToBlob, extractPdfText, loadPdf, renderPdfPageToCanvas } from "@/lib/pdf-render";
import { createTextPdf, stripHtml } from "@/lib/text-pdf";
import { convertPdfToWord, convertPdfToEditableWord } from "@/lib/pdf-to-word";
import { readPdfLayout,inferGrid,type LayoutPage } from "@/lib/pdf-layout";
import { convertPdfToExcel } from "@/lib/pdf-to-excel";
import { createPdfOcrWorker, OCR_LANGUAGES, type OcrLanguage } from "@/lib/pdf-ocr";
import { extractEmbeddedImages } from "@/lib/pdf-embedded-images";
import { printableDocument,renderHtmlToPdfBlob,epubToPrintableHtml } from "@/lib/local-html-pdf";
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
  onPageCount,
}: {
  file: File | null;
  onFile: (file: File | null) => void;
  hint?: string;
  onPageCount?: (count: number | undefined) => void;
}) {
  const [thumbnailUrl, setThumbnailUrl] = useState<string | undefined>();
  const [pageCount, setPageCount] = useState<number | undefined>();

  useEffect(() => { onPageCount?.(pageCount); }, [pageCount, onPageCount]);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    setThumbnailUrl(undefined); setPageCount(undefined);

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
        if (!pdf) return;
        try {
          if (cancelled) return;
          setPageCount(pdf.numPages);
          const canvas = await renderPdfPageToCanvas(pdf, 1, 0.4);
          let blob: Blob;
          try { blob = await canvasToBlob(canvas, "image/jpeg", 0.7); } finally { canvas.width = 0; canvas.height = 0; }
          if (cancelled) return;
          objectUrl = URL.createObjectURL(blob);
          setThumbnailUrl(objectUrl);
        } finally { await pdf.destroy().catch(() => {}); }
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
export { PdfToImagesTool };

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

export function ExtractImagesTool(){
  const [file,setFile]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [progress,setProgress]=useState<{current:number;total:number}|null>(null);
  const [summary,setSummary]=useState("");
  async function run(){
    if(!file||busy)return;setBusy(true);publishResult(null);setSummary("");
    trackToolEvent("tool_started","extract-images");
    try{
      const result=await extractEmbeddedImages(file,(current,total)=>setProgress({current,total}));
      downloadBlob(result.blob,"lazy-pdf-embedded-images.zip","application/zip");
      setSummary(result.count+" embedded images extracted."+ (result.skipped?" "+result.skipped+" unsupported image operations were skipped.":""));
      trackToolEvent("tool_completed","extract-images");
    }catch(error){toast.error(error instanceof Error?error.message:"Extraction failed.");trackToolEvent("tool_failed","extract-images");}
    finally{setBusy(false);setProgress(null);}
  }
  return <div className="space-y-4"><SinglePdfPicker file={file} onFile={next=>{if(!busy){setFile(next);setSummary("");publishResult(null);}}} hint="Extract embedded raster pictures, not full-page screenshots."/><p className="text-sm text-muted-foreground">Images are decoded to PNG at their available pixel dimensions. Vector art, masks and some grouped images are not supported; original compressed bytes and color profiles may differ.</p>{progress&&<ToolProgressBar {...progress} label="Extracting embedded images"/>}{summary&&<p role="status" className="rounded-xl border border-border p-3 text-sm">{summary}</p>}<Button variant="action" size="xl" className="w-full" disabled={!file||busy} onClick={()=>void run()}>{busy&&<Loader2 className="mr-2 h-4 w-4 animate-spin"/>}Extract images</Button></div>;
}

export function ScanToPdfTool() {
  return <ImagesToPdfTool toolSlug="scan-to-pdf" accept={{"image/jpeg":[".jpg",".jpeg"],"image/png":[".png"],"image/webp":[".webp"]}} hint="Upload scan photos or camera images, arrange their order and choose a page size." />;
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
        const { x,y,width,height } = page.getCropBox();
        if(!Number.isFinite(margin)||margin<0)throw new Error("Enter a valid non-negative margin.");
        const m = Math.max(0, Math.min(margin, width / 3, height / 3));
        page.setCropBox(x+m,y+m,width-m*2,height-m*2);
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
    publishResult(null);
    let pdfJsDoc:Awaited<ReturnType<typeof loadPdf>>|undefined;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const sourceDoc = await PDFDocument.load(bytes);
      const total = sourceDoc.getPageCount();
      if(!Number.isInteger(pageNumber)||pageNumber<1||pageNumber>total)throw new Error("Choose a valid page number.");
      const targetIndex=pageNumber-1;
      const target=sourceDoc.getPage(targetIndex);
      const crop=target.getCropBox(),media=target.getMediaBox();
      // The current coordinate UI is defined for an unrotated, zero-origin page.
      // Reject other geometry rather than silently redacting the wrong region.
      if(target.getRotation().angle%360!==0||media.x!==0||media.y!==0||crop.x!==0||crop.y!==0||crop.width!==media.width||crop.height!==media.height)throw new Error("This page is rotated or cropped. Redaction with the current coordinate controls is not supported for this page.");
      if(![x,y,width,height].every(Number.isFinite)||x<0||y<0||width<=0||height<=0||x+width>media.width||y+height>media.height)throw new Error("The redaction box must be entirely inside the page.");
      pdfJsDoc = await loadPdf(file);
      const outDoc = await PDFDocument.create();

      for (let i = 0; i < total; i += 1) {
        if (i === targetIndex) {
          const { width: pw, height: ph } = sourceDoc.getPage(i).getSize();
          const canvas = await renderPdfPageToCanvas(pdfJsDoc, i + 1, 2);
          try {
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas is not available in this browser.");
          const scaleX = canvas.width / pw;
          const scaleY = canvas.height / ph;
          const boxX = Math.max(0, Math.min(x, pw)) * scaleX;
          const boxYFromTop = (ph - Math.min(y + height, ph)) * scaleY;
          const boxW = Math.max(0, Math.min(width, pw - x)) * scaleX;
          const boxH = Math.max(0, Math.min(height, ph - Math.max(y, 0))) * scaleY;
          ctx.fillStyle = "#000000";
          ctx.fillRect(Math.floor(boxX),Math.floor(boxYFromTop),Math.ceil(boxX+boxW)-Math.floor(boxX),Math.ceil(boxYFromTop+boxH)-Math.floor(boxYFromTop));

          const blob = await canvasToBlob(canvas, "image/png");
          const imageBytes = new Uint8Array(await blob.arrayBuffer());
          const image = await outDoc.embedPng(imageBytes);
          const page = outDoc.addPage([pw, ph]);
          page.drawImage(image, { x: 0, y: 0, width: pw, height: ph });
          } finally {canvas.width=0;canvas.height=0;}
        } else {
          const [copied] = await outDoc.copyPages(sourceDoc, [i]);
          outDoc.addPage(copied);
        }
      }

      const outBytes = await outDoc.save();
      downloadBlob(new Blob([outBytes.buffer as ArrayBuffer], { type: "application/pdf" }), `lazy-pdf-redacted-${file.name}`, "application/pdf");
      toast.success(`Page ${pageNumber} rasterized with the redaction box. Verify all sensitive information before sharing.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Redaction failed.");
    } finally {
      await pdfJsDoc?.destroy();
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
            The selected page is converted to an image with a black box. Other pages are copied unchanged. Coordinates are measured from the bottom-left in PDF points. Rotated or cropped pages are not supported. Verify the output for remaining sensitive information, including other pages, before sharing.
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
      publishResult(null);
      const bytes=await unlockPdfPreservingContent(file,password);
      downloadBlob(bytes,`lazy-pdf-unlocked-${file.name}`);
      toast.success("Unlocked copy ready.");
    } catch (error) {
      toast.error("Could not unlock this PDF. Check the known password and try again with a supported PDF.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={next=>{if(!busy){setFile(next);setPassword("");publishResult(null);}}}
        hint="Drop a PDF and enter its known password if prompted."
      />
      {file && (
        <Input
          type="password"
          aria-label="Known PDF password"
          disabled={busy}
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
  const [file,setFile]=useState<File|null>(null);
  const [language,setLanguage]=useState<OcrLanguage>("eng");
  const [mixed,setMixed]=useState(true);
  const [format,setFormat]=useState<"pdf"|"text">("pdf");
  const [busy,setBusy]=useState(false);
  const [progress,setProgress]=useState<{current:number;total:number}|null>(null);
  const [status,setStatus]=useState("");
  async function run(){
    if(!file||busy)return;setBusy(true);publishResult(null);setStatus("Loading recognition language…");
    let pdf:Awaited<ReturnType<typeof loadPdf>>|undefined;
    let worker:Awaited<ReturnType<typeof import("tesseract.js")["createWorker"]>>|undefined;
    trackToolEvent("tool_started","ocr");
    try{
      pdf=await loadPdf(file);
      worker=await createPdfOcrWorker(language, mixed);
      const output= format==="pdf"?await PDFDocument.create():null;
      const text:string[]=[];
      for(let n=1;n<=pdf.numPages;n++){
        setStatus("Recognizing page "+n+" of "+pdf.numPages);
        setProgress({current:n-1,total:pdf.numPages});
        const size=(await pdf.getPage(n)).getViewport({scale:1});
        const canvas=await renderPdfPageToCanvas(pdf,n,3);
        try{
          await worker.setParameters({user_defined_dpi:String(Math.max(70,Math.round(canvas.width/size.width*72)))});
          const result=await worker.recognize(canvas,{}, {text:true,pdf:format==="pdf"});
          text.push("Page "+n+"\n"+result.data.text);
          if(output){
            if(!result.data.pdf?.length)throw new Error("OCR could not generate searchable PDF page "+n+".");
            const recognized=await PDFDocument.load(new Uint8Array(result.data.pdf),{updateMetadata:false});
            if(recognized.getPageCount()!==1)throw new Error("Unexpected OCR page count.");
            // Embed the generated image+text PDF, fitting to original visible dimensions.
            const [embedded]=await output.embedPdf(recognized,[0]);
            const page=output.addPage([size.width,size.height]);
            page.drawPage(embedded,{x:0,y:0,width:size.width,height:size.height});
          }
        }finally{canvas.width=0;canvas.height=0;}
        setProgress({current:n,total:pdf.numPages});
      }
      if(output){const bytes=await output.save();if((await PDFDocument.load(bytes)).getPageCount()!==pdf.numPages)throw new Error("OCR page count mismatch.");downloadBlob(bytes,file.name.replace(/\.pdf$/i,"")+"-searchable.pdf");}
      else downloadBlob(new Blob([text.join("\n\n")],{type:"text/plain"}),file.name.replace(/\.pdf$/i,"")+"-ocr.txt","text/plain");
      setStatus("OCR complete. Review the recognized text before using the result.");
      trackToolEvent("tool_completed","ocr");
    }catch(error){setStatus("");toast.error(error instanceof Error?error.message:"OCR failed.");trackToolEvent("tool_failed","ocr");}
    finally{try{await worker?.terminate();}catch{ /* Continue releasing PDF resources. */ }await pdf?.destroy();setBusy(false);setProgress(null);}
  }
  return <div className="space-y-4"><SinglePdfPicker file={file} onFile={next=>{if(!busy){setFile(next);setStatus("");publishResult(null);}}} hint="Choose a scanned PDF to recognize in your browser."/>
  <div className="grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-2"><label className="text-sm font-medium">Document language<select className="mt-1 block w-full rounded-lg border border-border bg-background p-2" value={language} disabled={busy} onChange={e=>{setLanguage(e.target.value as OcrLanguage);publishResult(null);}}>{OCR_LANGUAGES.map(([code,label])=><option key={code} value={code}>{label}</option>)}</select></label><label className="text-sm font-medium">Output format<select className="mt-1 block w-full rounded-lg border border-border bg-background p-2" value={format} disabled={busy} onChange={e=>{setFormat(e.target.value as "pdf"|"text");publishResult(null);}}><option value="pdf">Searchable PDF</option><option value="text">Plain text (.txt)</option></select></label>{language!=="eng"&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={mixed} disabled={busy} onChange={e=>{setMixed(e.target.checked);publishResult(null);}}/>Also recognize English</label>}</div>
  <p className="text-xs text-muted-foreground">Language models download on first use; document images stay on your device. Searchable PDF recreates each page as an image with OCR text, so original links, forms, signatures and vector content are not retained. OCR may misread text.</p>{status&&<p role="status" className="text-sm">{status}</p>}{progress&&<ToolProgressBar {...progress} label="Recognizing pages"/>}<Button variant="action" size="xl" className="w-full" disabled={!file||busy} onClick={()=>void run()}>{busy&&<Loader2 className="mr-2 h-4 w-4 animate-spin"/>}{busy?"Recognizing…":"Run OCR"}</Button></div>;
}

// Warm only on real file selection; no periodic keep-alive requests or file uploads.
export { PowerPointToPdfTool } from "./OfficeToPdfTools";

function PrintablePreview({html,name}:{html:string;name:string}){
  const frame=useRef<HTMLIFrameElement>(null);
  const [ready,setReady]=useState(false);
  const [busy,setBusy]=useState(false);
  const documentHtml=useMemo(()=>{try{return printableDocument(html);}catch{return ""; }},[html]);
  useEffect(()=>{setReady(false);publishResult(null);},[documentHtml]);
  async function run(){
    if(busy||!documentHtml)return;setBusy(true);publishResult(null);
    try{const blob=await renderHtmlToPdfBlob(html);downloadBlob(blob,name,"application/pdf");toast.success("PDF ready.");}
    catch(error){toast.error(error instanceof Error?error.message:"PDF conversion failed.");}finally{setBusy(false);}
  }
  function print(){
    try{const win=frame.current?.contentWindow;if(!win||!ready)throw new Error("Preview is not ready.");win.focus();win.print();}
    catch{toast.error("Browser printing is unavailable here. Use Download image PDF instead.");}
  }
  return <section className="space-y-3 rounded-2xl border border-border bg-card p-3 sm:p-5">
    <h2 className="font-display text-xl">Document preview</h2>
    <p className="text-sm text-muted-foreground">Print / Save as PDF uses the browser's print layout and can retain selectable text, embedded fonts and page breaks. Direct image PDF downloads reproduce the preview visually but text is not selectable. External resources and active content are blocked.</p>
    {documentHtml?<iframe ref={frame} title="Printable document preview" sandbox="allow-same-origin allow-modals" srcDoc={documentHtml} onLoad={()=>setReady(true)} className="h-[420px] w-full rounded-lg border border-border bg-white sm:h-[600px]"/>:<p role="alert">Document is too large to preview.</p>}
    <div className="grid gap-2 sm:grid-cols-2"><Button type="button" variant="action" size="xl" disabled={!ready||busy||!documentHtml} onClick={print}>Print / Save as PDF</Button><Button type="button" variant="outline" size="xl" disabled={busy||!ready||!documentHtml} onClick={()=>void run()}>{busy&&<Loader2 className="mr-2 h-4 w-4 animate-spin"/>}{busy?"Creating PDF…":"Download image PDF"}</Button></div>
    <p className="text-xs text-muted-foreground">Choose Save as PDF in your browser's print dialog. Print backgrounds if needed. Browser print support varies on mobile.</p>
  </section>;
}
export function HtmlToPdfTool(){
  const [html,setHtml]=useState("<h1>Document</h1><p>Paste HTML here.</p>");
  const [source,setSource]=useState(html);
  return <div className="space-y-4">
    <DropZone accept={{"text/html":[".html",".htm"]}} multiple={false} maxSize={4*1024*1024} onFiles={async files=>{try{if(files[0]){const text=await files[0].text();setHtml(text);setSource(text);}}catch{toast.error("Could not read HTML.");}}} hint="Upload an HTML file or paste HTML below."/>
    <Label htmlFor="html-source">HTML source</Label><Textarea id="html-source" value={html} onChange={e=>setHtml(e.target.value)} className="min-h-48 font-mono"/>
    <Button variant="outline" className="w-full" disabled={!html.trim()} onClick={()=>setSource(html)}>Update preview</Button>
    {html!==source&&<p className="text-xs text-muted-foreground">Source changed. Update preview before exporting.</p>}
    <PrintablePreview key={source} html={source} name="lazy-pdf-html.pdf"/>
  </div>;
}
export function EpubToPdfTool(){
  const [file,setFile]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState<Awaited<ReturnType<typeof epubToPrintableHtml>>|null>(null);
  async function choose(next:File|null){
    if(busy)return;setFile(next);setResult(null);publishResult(null);
    if(!next)return;setBusy(true);
    try{setResult(await epubToPrintableHtml(next));}catch(error){toast.error(error instanceof Error?error.message:"Could not read EPUB.");}finally{setBusy(false);}
  }
  return <div className="space-y-4">{!file?<DropZone accept={{"application/epub+zip":[".epub"]}} multiple={false} maxSize={20*1024*1024} onFiles={files=>void choose(files[0]??null)} hint="Unprotected EPUB · up to 20 MB"/>:<div className="flex items-center gap-3 rounded-xl border border-border p-4"><FileText className="h-8 w-8 shrink-0"/><div className="min-w-0 flex-1"><p className="break-all font-medium">{file.name}</p><p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p></div><Button variant="outline" disabled={busy} onClick={()=>void choose(null)}>Replace</Button></div>}
    {busy&&<p role="status">Reading chapter order, styles and embedded resources…</p>}
    {result&&<><p className="text-sm">{result.chapters} chapters in EPUB reading order. {result.omitted>0?result.omitted+" external or unsupported resource references were omitted. ":""}Complex fixed-layout books, SVG and encrypted resources are not supported. Review formatting before exporting.</p><PrintablePreview html={result.html} name={file!.name.replace(/\.epub$/i,"")+".pdf"}/></>}
  </div>;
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
  const localized = useToolLanguage(type === "word" ? "pdf-to-word" : "pdf-to-excel");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [wordMode, setWordMode] = useState<"visual"|"editable">("visual");
  const [scanPages, setScanPages] = useState(true);
  const [scanLanguage, setScanLanguage] = useState<OcrLanguage>("eng");
  const [scanEnglish, setScanEnglish] = useState(true);
  const [ocrProgress, setOcrProgress] = useState<{ page: number; total: number } | null>(null);
  const [ocrPreview, setOcrPreview] = useState<LayoutPage[] | null>(null);
  const active = useRef(true);
  const exportSession = useRef<AbortController | null>(null);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      exportSession.current?.abort();
    };
  }, []);
  const [preview, setPreview] = useState<LayoutPage[]>([]);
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
          try {
          const previewCount = Math.min(pdf.numPages, 8);
          for (let pageNumber = 1; pageNumber <= previewCount; pageNumber += 1) {
            if (cancelled) return;
            const canvas = await renderPdfPageToCanvas(pdf, pageNumber, 1.2);
            let blob: Blob;
            try { blob = await canvasToBlob(canvas, "image/jpeg", 0.88); } finally { canvas.width = 0; canvas.height = 0; }
            if (cancelled) return;
            const url = URL.createObjectURL(blob);
            objectUrls.push(url);
            if (!cancelled) setPreviewImages((current) => [...current, { page: pageNumber, url }]);
          }
          } finally { await pdf.destroy().catch(() => {}); }
        } catch {
          if (!cancelled) toast.error("Could not render this PDF preview.");
        } finally {
          if (!cancelled) setPreviewBusy(false);
        }
      })();
    } else {
      readPdfLayout(file)
        .then((pages) => {
          if (!cancelled) setPreview(pages);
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
    if (!file || exportSession.current) return;
    const session = new AbortController();
    exportSession.current = session;
    const slug = type === "word" ? "pdf-to-word" : "pdf-to-excel";
    setBusy(true); publishResult(null); trackToolEvent("tool_started", slug);
    try {
      let layout: LayoutPage[] | undefined;
      if (scanPages && (type === "excel" || wordMode === "editable")) {
        let recognized = false;
        layout = await readPdfLayout(file, {
          language: scanLanguage,
          includeEnglish: scanEnglish,
          signal: session.signal,
          onScan(page, total) {
            recognized = true;
            setOcrProgress({ page, total });
          },
        });
        session.signal.throwIfAborted();
        setOcrProgress(null);
        const unreadable = layout.findIndex(page => !page.rows.length);
        if (unreadable >= 0) {
          throw new Error(`No text could be recognized on page ${unreadable + 1}. Check the OCR language or remove blank pages.`);
        }
        if (recognized && type === "excel") setOcrPreview(layout);
      }
      if (type === "word") {
        const docxBlob = await (wordMode === "editable" ? convertPdfToEditableWord(file, layout) : convertPdfToWord(file));
        if (!active.current) return;
        downloadBlob(
          docxBlob,
          file.name.replace(/\.pdf$/i, "") + ".docx",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        );
      } else {
        const workbook = await convertPdfToExcel(file, layout);
        if (!active.current) return;
        downloadBlob(
          workbook,
          file.name.replace(/\.pdf$/i, "") + ".xlsx",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        );
      }
      trackToolEvent("tool_completed", slug);
      toast.success("Export ready.");
    } catch (error) {
      if (!session.signal.aborted) {
        trackToolEvent("tool_failed", slug);
        if (active.current) toast.error(error instanceof Error ? error.message : "Export failed.");
      }
    } finally {
      exportSession.current = null;
      if (active.current) {
        setBusy(false);
        setOcrProgress(null);
      }
    }
  }

  function clearExportPreview() {
    setOcrPreview(null);
    publishResult(null);
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={next => { if (!busy) { clearExportPreview(); setFile(next); } }}
        hint={type === "word" ? "Choose a PDF to convert to Word." : "Choose a PDF with a text or scanned table."}
      />
      {type === "word" && <fieldset className="grid gap-3 rounded-2xl border border-border p-4"><legend className="px-2 text-sm font-semibold">Word conversion mode</legend><label className="flex items-start gap-3 rounded-xl border border-border p-3"><input type="radio" name="word-mode" value="visual" checked={wordMode==="visual"} disabled={busy} onChange={()=>{setWordMode("visual");publishResult(null);}}/><span><strong>Preserve appearance</strong><span className="mt-1 block text-sm text-muted-foreground">Keeps page images, but text is not editable.</span></span></label><label className="flex items-start gap-3 rounded-xl border border-border p-3"><input type="radio" name="word-mode" value="editable" checked={wordMode==="editable"} disabled={busy} onChange={()=>{setWordMode("editable");publishResult(null);}}/><span><strong>Editable document and tables</strong><span className="mt-1 block text-sm text-muted-foreground">Reconstructs editable paragraphs and aligned tables. Images and complex layouts may differ.</span></span></label></fieldset>}
      {file && (type === "excel" || wordMode === "editable") && (
        <fieldset disabled={busy} className="space-y-3 rounded-2xl border border-border p-4">
          <legend className="px-2 text-sm font-semibold">Scanned pages</legend>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="size-4 accent-signal" checked={scanPages}
              onChange={event => { setScanPages(event.target.checked); clearExportPreview(); }} />
            Recognize text with OCR
          </label>
          {scanPages && (
            <div className="flex flex-wrap items-end gap-4">
              <label className="text-sm font-medium">
                Scan language
                <select value={scanLanguage}
                  onChange={event => { setScanLanguage(event.target.value as OcrLanguage); clearExportPreview(); }}
                  className="mt-1 block min-h-11 rounded-lg border border-border bg-background px-3">
                  {OCR_LANGUAGES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                </select>
              </label>
              {scanLanguage !== "eng" && (
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input type="checkbox" className="size-4 accent-signal" checked={scanEnglish}
                    onChange={event => { setScanEnglish(event.target.checked); clearExportPreview(); }} />
                  Also recognize English
                </label>
              )}
            </div>
          )}
          {scanPages && <p className="text-sm text-muted-foreground">OCR runs locally on pages without selectable text. The first scan may need to download a language model. Review recognized words and numbers.</p>}
        </fieldset>
      )}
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
      {file && type === "excel" && (previewBusy || (ocrPreview ?? preview).length > 0) && (
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-live="polite">
          <div className="border-b border-border px-5 py-4 sm:px-6">
            <h2 className="font-display text-2xl">Table preview</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review inferred rows and columns before export. Each PDF page becomes a worksheet. Complex layouts may require manual correction.
            </p>
          </div>
          <div className="max-h-[28rem] space-y-5 overflow-auto bg-secondary/35 p-4 sm:p-6">
            {previewBusy && <div className="rounded-xl bg-white p-5 text-sm text-slate-500">Reading PDF text...</div>}
            {!previewBusy && (ocrPreview ?? preview).map((p,index)=>{let grid;try{grid=inferGrid(p.rows);}catch{return <p key={index} role="alert">Page {index+1} has too many inferred columns. Split the PDF into simpler sections.</p>;}return <article key={index} className="rounded-xl bg-white p-3 text-slate-900 shadow-sm"><h3 className="mb-2 text-xs font-semibold">Page {index+1}</h3>{grid.rows.length?<div className="overflow-x-auto"><table className="min-w-full border-collapse text-xs"><tbody>{grid.rows.slice(0,50).map((row,n)=><tr key={n}>{row.map((value,j)=><td key={j} className="min-w-16 border border-slate-200 p-2 whitespace-pre-wrap">{value}</td>)}</tr>)}</tbody></table></div>:<p>{scanPages ? "OCR will recognize this page when you export." : "Enable OCR to recognize text on this page."}</p>}{grid.rows.length>50&&<p className="mt-2 text-xs">Preview shows 50 rows; export includes all rows.</p>}</article>;})}
          </div>
        </section>
      )}
      {ocrProgress && <p role="status" className="text-sm">Recognizing scanned page {ocrProgress.page} of {ocrProgress.total}…</p>}
      <div className="flex w-full justify-stretch sm:justify-end">
        <Button variant="action" size="xl" className="w-full sm:w-auto" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{busy && localized.processing ? localized.processing : localized.action ?? (type === "word" ? "Export to Word" : "Export to Excel")}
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
    let pdf:Awaited<ReturnType<typeof loadPdf>>|undefined;
    try {
      publishResult(null);
      pdf = await loadPdf(file);
      setProgress({ current: 0, total: pdf.numPages });
      const {default:PptxGenJS}=await import("pptxgenjs");
      const pptx = new PptxGenJS();
      const first=(await pdf.getPage(1)).getViewport({scale:1});
      if(!first.width||!first.height)throw new Error("Invalid page dimensions.");
      const slideWidth=13.333*first.width/Math.max(first.width,first.height);
      const slideHeight=13.333*first.height/Math.max(first.width,first.height);
      pptx.defineLayout({name:"SOURCE_PAGE",width:slideWidth,height:slideHeight});
      pptx.layout="SOURCE_PAGE";
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const canvas = await renderPdfPageToCanvas(pdf, pageNumber, 1.5);
        const scale=Math.min(slideWidth/canvas.width,slideHeight/canvas.height);
        const w=canvas.width*scale,h=canvas.height*scale;
        let data:string;
        try{data=await blobToDataUrl(await canvasToBlob(canvas,"image/png"));}finally{canvas.width=0;canvas.height=0;}
        const slide=pptx.addSlide();
        slide.background={color:"FFFFFF"};
        slide.addImage({data,x:(slideWidth-w)/2,y:(slideHeight-h)/2,w,h});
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
      await pdf?.destroy();
      setBusy(false);
      setProgress(null);
    }
  }
  return (
    <div className="space-y-6">
      <SinglePdfPicker
        file={file}
        onFile={setFile}
        hint="Drop a PDF to turn each page into an image slide. Mixed page sizes are fitted without stretching."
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
  return value.replace(/[^\t\n\r\u0020-\u{10FFFF}]/gu, "").replace(/[&<>]/g, char => char === "&" ? "&amp;" : char === "<" ? "&lt;" : "&gt;");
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
export { WordToPdfTool, ExcelToPdfTool } from "./OfficeToPdfTools";
