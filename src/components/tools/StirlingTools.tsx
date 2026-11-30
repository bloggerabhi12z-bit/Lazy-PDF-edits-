import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { marked } from "marked";

import { Copy, FileMinus2, FileOutput, ImageDown, Loader2, ScanText, Trash2 } from "lucide-react";
import { DropZone } from "@/components/site/DropZone";
import { SingleFilePicker } from "@/components/site/SingleFilePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { canvasToBlob, extractPdfText, loadPdf, renderPdfPageToCanvas } from "@/lib/pdf-render";
import { createTextPdf, stripHtml } from "@/lib/text-pdf";
import { downloadBlob, formatBytes } from "@/lib/download";
import { toast } from "sonner";

function PdfAction({ file, setFile, busy, run, children }: { file: File | null; setFile: (file: File | null) => void; busy: boolean; run: () => void; children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      {!file ? <DropZone onFiles={(files) => setFile(files[0] ?? null)} accept={{ "application/pdf": [".pdf"] }} multiple={false} hint="Drop one PDF to begin." /> : <SingleFilePicker file={file} onChange={() => { if (!busy) setFile(null); }} />}
      <div className="flex justify-stretch sm:justify-end">
        <Button variant="action" size="xl" className="w-full sm:w-auto" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {children}
        </Button>
      </div>
    </div>
  );
}

export function DuplicatePagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [page, setPage] = useState(1);
  const [copies, setCopies] = useState(1);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const source = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      if (page < 1 || page > source.getPageCount() || copies < 1 || copies > 20) throw new Error("Choose a valid page and between 1 and 20 copies.");
      const output = await PDFDocument.create();
      for (let index = 0; index < source.getPageCount(); index += 1) {
        const [original] = await output.copyPages(source, [index]);
        output.addPage(original);
        if (index === page - 1) {
          const duplicates = await output.copyPages(source, Array.from({ length: copies }, () => index));
          duplicates.forEach((duplicate) => output.addPage(duplicate));
        }
      }
      downloadBlob(await output.save(), `lazy-pdf-duplicated-${file.name}`);
      toast.success("Pages duplicated.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not duplicate pages."); }
    finally { setBusy(false); }
  }
  return <PdfAction file={file} setFile={setFile} busy={busy} run={run}><Copy className="h-4 w-4" />Duplicate pages</PdfAction>;
}

export function RemoveMetadataTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const pdf = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      pdf.setTitle(""); pdf.setAuthor(""); pdf.setSubject(""); pdf.setKeywords([]); pdf.setCreator(""); pdf.setProducer("");
      downloadBlob(await pdf.save(), `lazy-pdf-no-metadata-${file.name}`);
      toast.success("Metadata removed.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not remove metadata."); }
    finally { setBusy(false); }
  }
  return <PdfAction file={file} setFile={setFile} busy={busy} run={run}><Trash2 className="h-4 w-4" />Remove metadata</PdfAction>;
}

export function RemoveBlankPagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const pdf = await loadPdf(file);
      const keep: number[] = [];
      const total = pdf.numPages;
      try {
        for (let index = 0; index < total; index++) {
          const page = await pdf.getPage(index + 1);
          const text = await page.getTextContent();
          if (text.items.some(item => (item.str ?? "").trim())) { keep.push(index); continue; }
          // Conservatively retain anything with visible ink, including scanned pages.
          const size = page.getViewport({ scale: 1 });
          const canvas = await renderPdfPageToCanvas(pdf, index + 1, Math.min(1, 1800 / Math.max(size.width, size.height)));
          try {
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Unable to inspect page.");
            const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            let ink = false;
            for (let n = 0; n < data.length; n += 4) {
              if (data[n + 3] > 0 && (data[n] < 250 || data[n + 1] < 250 || data[n + 2] < 250)) { ink = true; break; }
            }
            if (ink) keep.push(index);
          } finally { canvas.width = 0; canvas.height = 0; }
        }
      } finally { await pdf.destroy(); }
      if (!keep.length) throw new Error("All pages appear blank. The original document has been retained.");
      if (keep.length === total) throw new Error("No visually blank pages were found.");
      const source = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      const output = await PDFDocument.create();
      const copied = await output.copyPages(source, keep);
      copied.forEach((page) => output.addPage(page));
      downloadBlob(await output.save(), `lazy-pdf-no-blank-pages-${file.name}`);
      toast.success(`${total - keep.length} visually blank pages removed. Review the result before downloading.`);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not remove blank pages."); }
    finally { setBusy(false); }
  }
  return <PdfAction file={file} setFile={setFile} busy={busy} run={run}><FileMinus2 className="h-4 w-4" />Remove blank pages</PdfAction>;
}

export function MarkdownToPdfTool() {
  const [markdown, setMarkdown] = useState("# Markdown document\n\nWrite your content here, or choose a Markdown file.");
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!markdown.trim()) { toast.error("Add some Markdown first."); return; }
    setBusy(true);
    try {
      const html = await marked.parse(markdown);
      const pdf = await createTextPdf("Markdown document", [{ heading: "Markdown document", body: stripHtml(html) }]);
      downloadBlob(pdf, "lazy-pdf-markdown.pdf", "application/pdf");
      toast.success("Markdown PDF ready.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not convert Markdown."); }
    finally { setBusy(false); }
  }
  return (
    <div className="space-y-6">
      <DropZone
        onFiles={async (files) => { const file = files[0]; if (file) setMarkdown(await file.text()); }}
        accept={{ "text/markdown": [".md", ".markdown"], "text/plain": [".txt"] }}
        multiple={false}
        hint="Drop a Markdown file, or write below."
      />
      <Textarea value={markdown} onChange={(event) => setMarkdown(event.target.value)} className="min-h-72 font-mono" aria-label="Markdown content" />
      <div className="flex justify-stretch sm:justify-end"><Button variant="action" size="xl" className="w-full sm:w-auto" onClick={run} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}<FileOutput className="h-4 w-4" />Convert Markdown</Button></div>
    </div>
  );
}

export function OcrImagesTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!files.length) return;
    setBusy(true);
    let worker: Awaited<ReturnType<typeof import("tesseract.js")["createWorker"]>> | undefined;
    try {
      const {createWorker}=await import("tesseract.js");
      worker = await createWorker("eng");
      const output: string[] = [];
      for (const file of files) {
        const result = await worker.recognize(file);
        output.push(`## ${file.name}\n\n${result.data.text.trim()}`);
      }
      downloadBlob(new Blob([output.join("\n\n")], { type: "text/plain" }), "lazy-pdf-ocr-images.txt", "text/plain");
      toast.success("Image text ready.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "OCR failed."); }
    finally { try{await worker?.terminate();}catch{/* best effort */} setBusy(false); }
  }
  return (
    <div className="space-y-6">
      {files.length ? <div className="tool-surface p-5"><div className="font-medium">{files.length} images selected</div><div className="mt-1 text-sm text-muted-foreground">{formatBytes(files.reduce((total, file) => total + file.size, 0))}</div></div> : <DropZone onFiles={setFiles} accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp", ".bmp"] }} hint="Drop one or more images for OCR." />}
      <div className="flex justify-stretch sm:justify-end"><Button variant="action" size="xl" className="w-full sm:w-auto" onClick={run} disabled={!files.length || busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}<ScanText className="h-4 w-4" />Read image text</Button></div>
    </div>
  );
}

export function PdfToLongImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const pdf = await loadPdf(file);
      try {
        const sizes: { width: number; height: number }[] = [];
        for (let n = 1; n <= pdf.numPages; n++) sizes.push((await pdf.getPage(n)).getViewport({ scale: 1 }));
        if (!sizes.length) throw new Error("PDF has no pages.");
        const gap = 12;
        const maxWidth = Math.max(...sizes.map(p => p.width));
        const totalHeight = sizes.reduce((sum, p) => sum + p.height, 0);
        const availableHeight = 8192 - gap * (sizes.length - 1) - sizes.length;
        const scale = Math.min(1.2, 4096 / maxWidth, availableHeight / totalHeight, Math.sqrt(12_000_000 / (maxWidth * totalHeight)));
        if (!Number.isFinite(scale) || scale < 0.2) throw new Error("Too many or too large pages for a readable long image. Split the PDF into smaller sections first.");
        const output = document.createElement("canvas");
        output.width = Math.ceil(maxWidth * scale);
        output.height = sizes.reduce((sum, p) => sum + Math.ceil(p.height * scale), 0) + gap * (sizes.length - 1);
        if (output.width * output.height > 16_000_000) throw new Error("Long image exceeds browser memory limits. Split the PDF first.");
        try {
          const context = output.getContext("2d");
          if (!context) throw new Error("Canvas is not available in this browser.");
          context.fillStyle = "#ffffff"; context.fillRect(0, 0, output.width, output.height);
          let y = 0;
          for (let n = 1; n <= pdf.numPages; n++) {
            const page = await renderPdfPageToCanvas(pdf, n, scale);
            try { context.drawImage(page, Math.floor((output.width - page.width) / 2), y); y += page.height + gap; }
            finally { page.width = 0; page.height = 0; }
          }
          const blob = await canvasToBlob(output, "image/png");
          downloadBlob(blob, `lazy-pdf-long-${file.name.replace(/\.pdf$/i, "")}.png`, "image/png");
        } finally { output.width = 0; output.height = 0; }
      } finally { await pdf.destroy(); }
      toast.success("Long image ready.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not create a long image."); }
    finally { setBusy(false); }
  }
  return <PdfAction file={file} setFile={setFile} busy={busy} run={run}><ImageDown className="h-4 w-4" />Create long image</PdfAction>;
}
