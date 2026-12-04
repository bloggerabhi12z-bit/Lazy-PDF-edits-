import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { SingleFilePicker } from "@/components/site/SingleFilePicker";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { publishResult } from "@/lib/result-store";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { trackToolEvent } from "@/lib/privacy-consent";

export function FlattenTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"forms" | "visual">("forms");
  const [progress, setProgress] = useState("");
  const [notice, setNotice] = useState("");

  async function run() {
    if (!file || busy) return;
    trackToolEvent("tool_started", "flatten");
    setBusy(true);
    toast.dismiss("flatten-status");
    setNotice("");
    setProgress("Reading PDF…");
    publishResult(null);
    try {
      const filename = `lazy-pdf-flattened-${file.name}`;
      let bytes: Uint8Array;
      if (mode === "forms") {
        const src = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
        const form = src.getForm();
        if (!form.getFields().length) {
          setNotice("This PDF has no interactive form fields to flatten. Choose Flatten entire PDF to create a visual, image-based copy instead.");
          trackToolEvent("tool_failed", "flatten");
          return;
        }
        form.flatten();
        if (form.getFields().length) throw new Error("Some form fields could not be flattened.");
        bytes = await src.save();
      } else {
        const { loadPdf, renderPdfPageToCanvas, canvasToBlob } = await import("@/lib/pdf-render");
        const pdf = await loadPdf(file);
        try {
          const output = await PDFDocument.create();
          for (let i = 1; i <= pdf.numPages; i++) {
            setProgress(`Rendering page ${i} of ${pdf.numPages}…`);
            const originalPage = await pdf.getPage(i);
            const size = originalPage.getViewport({ scale: 1 });
            const canvas = await renderPdfPageToCanvas(pdf, i, 2);
            try {
              const image = await output.embedPng(await (await canvasToBlob(canvas, "image/png")).arrayBuffer());
              const page = output.addPage([size.width, size.height]);
              page.drawImage(image, { x: 0, y: 0, width: size.width, height: size.height });
            } finally {
              canvas.width = 0;
              canvas.height = 0;
            }
          }
          setProgress("Saving PDF…");
          bytes = await output.save();
        } finally {
          try { await pdf.destroy(); } catch { /* Cleanup must not invalidate a completed export. */ }
        }
      }
      downloadBlob(bytes, filename);
      trackToolEvent("tool_completed", "flatten");
      toast.success("Flattened PDF ready.", { id: "flatten-status" });
    } catch (e) {
      trackToolEvent("tool_failed", "flatten");
      setNotice(e instanceof Error ? e.message : "Flatten failed. Check the PDF and try again.");
      publishResult(null);
      toast.error("Could not flatten the PDF.", { id: "flatten-status" });
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  return (
    <div className="space-y-6">
      {!file ? (
        <DropZone onFiles={(fs) => { setFile(fs[0] ?? null); setNotice(""); }} accept={{ "application/pdf": [".pdf"] }} multiple={false} hint="Choose a regular PDF or a fillable PDF form." />
      ) : (
        <SingleFilePicker file={file} onChange={() => { if (!busy) { setFile(null); setNotice(""); publishResult(null); } }} />
      )}
      <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold">Flattening method</legend>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-4">
          <input type="radio" name="flatten-mode" checked={mode === "forms"} onChange={() => { setMode("forms"); setNotice(""); publishResult(null); }} className="mt-1 accent-signal" />
          <span><strong className="block">Flatten form fields</strong><span className="text-sm text-muted-foreground">Preserve searchable text and original page content. For interactive PDF forms.</span></span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-4">
          <input type="radio" name="flatten-mode" checked={mode === "visual"} onChange={() => { setMode("visual"); setNotice(""); publishResult(null); }} className="mt-1 accent-signal" />
          <span><strong className="block">Flatten entire PDF</strong><span className="text-sm text-muted-foreground">Create an image-based copy of visible pages, including supported rendered annotations.</span></span>
        </label>
      </fieldset>
      {mode === "visual" && <p className="rounded-xl border border-border bg-muted p-4 text-sm">This mode removes searchable text, links, interactive fields and digital signatures from the new copy. Some annotations may not render. File size may increase. Keep your original and review the output. This is not encryption or secure redaction.</p>}
      {notice && <p role="alert" className="rounded-xl border border-border bg-card p-4 text-sm">{notice}</p>}
      {progress && <p role="status" className="text-sm text-muted-foreground">{progress}</p>}
      <div className="flex justify-end">
        <Button variant="action" size="xl" className="w-full sm:w-auto" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Flatten PDF
        </Button>
      </div>
    </div>
  );
}
