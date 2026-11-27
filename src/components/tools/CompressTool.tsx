import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { SingleFilePicker } from "@/components/site/SingleFilePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { downloadBlob, formatBytes } from "@/lib/download";
import { loadPdf, renderPdfPageToCanvas, canvasToBlob } from "@/lib/pdf-render";
import { toast } from "sonner";

const presets = [{ label: "High quality", dpi: 150, quality: 0.85 }, { label: "Balanced", dpi: 110, quality: 0.65 }, { label: "Smallest", dpi: 72, quality: 0.45 }] as const;

export function CompressTool() {
  const [file, setFile] = useState<File | null>(null);
  const [raster, setRaster] = useState(false);
  const [level, setLevel] = useState(1);
  const [target, setTarget] = useState("");
  const [unit, setUnit] = useState("KB");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState("");
  function select(next: File | null) {
    if (next && (next.size === 0 || next.size > 50 * 1024 * 1024)) { toast.error("Select a non-empty PDF up to 50 MB."); return; }
    setFile(next); setResult(""); setTarget(""); setRaster(false);
  }

  async function compress() {
    if (!file || busy) return;
    const targetBytes = target.trim() ? Number(target) * (unit === "MB" ? 1024 * 1024 : 1024) : 0;
    if (target.trim() && (!Number.isFinite(targetBytes) || targetBytes <= 0 || targetBytes >= file.size)) {
      toast.error("Enter a positive target smaller than the original file."); return;
    }
    setBusy(true); setResult(""); setProgress("Optimizing document…");
    try {
      const original = new Uint8Array(await file.arrayBuffer());
      let best = original;
      let flattened = false;
      const source = await PDFDocument.load(original, { updateMetadata: false });
      const optimized = await source.save({ useObjectStreams: true, addDefaultPage: false });
      if (optimized.byteLength < best.byteLength) best = optimized;
      if (raster && (!targetBytes || best.byteLength > targetBytes)) {
        const pdf = await loadPdf(file);
        try {
          const attempts = targetBytes ? presets.slice(level) : [presets[level]];
          for (const preset of attempts) {
            const output = await PDFDocument.create();
            for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
              setProgress(preset.label + ": page " + pageNumber + " of " + pdf.numPages);
              const page = await pdf.getPage(pageNumber);
              const size = page.getViewport({ scale: 1 });
              const scale = Math.min(preset.dpi / 72, 4096 / Math.max(size.width, size.height));
              const canvas = await renderPdfPageToCanvas(pdf, pageNumber, scale);
              try {
                const image = await output.embedJpg(await (await canvasToBlob(canvas, "image/jpeg", preset.quality)).arrayBuffer());
                output.addPage([size.width, size.height]).drawImage(image, { x: 0, y: 0, width: size.width, height: size.height });
              } finally { canvas.width = 0; canvas.height = 0; }
            }
            const bytes = await output.save();
            if (bytes.byteLength < best.byteLength) { best = bytes; flattened = true; }
            if (targetBytes && best.byteLength <= targetBytes) break;
          }
        } finally {
          await (pdf as typeof pdf & { destroy?: () => Promise<void> }).destroy?.();
        }
      }
      const saved = 100 * (file.size - best.byteLength) / file.size;
      setResult(formatBytes(file.size) + " → " + formatBytes(best.byteLength) + " · " + saved.toFixed(1) + "% saved" + (flattened ? " · image-based output" : "") + (targetBytes ? best.byteLength <= targetBytes ? " · target reached" : " · target not reached" : ""));
      downloadBlob(best, (saved > 0 ? "lazy-pdf-compressed-" : "lazy-pdf-original-") + file.name);
      if (!saved) toast.info("No smaller output found. Original file returned.");
      else if (targetBytes && best.byteLength > targetBytes) toast.warning("Target not reached. Smallest result is ready.");
      else toast.success("PDF ready.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Compression failed."); }
    finally { setBusy(false); setProgress(""); }
  }

  return <div className="space-y-6">
    {!file ? <DropZone onFiles={files => select(files[0] ?? null)} accept={{ "application/pdf": [".pdf"] }} multiple={false} maxSize={50 * 1024 * 1024} hint="Select a PDF up to 50 MB." /> : <>
      <SingleFilePicker file={file} onChange={() => { if (!busy) select(null); }} />
      <p className="text-sm text-muted-foreground">Structural optimization avoids rasterizing pages. Editing a signed PDF may invalidate its digital signatures.</p>
      <label className="flex items-start gap-3 rounded-xl border border-border p-4"><input type="checkbox" checked={raster} disabled={busy} onChange={e => setRaster(e.target.checked)} /><span>Allow image-based compression for smaller files. <strong>This removes searchable text, links, forms and digital signatures from rasterized pages.</strong></span></label>
      {raster && <label className="block text-sm">Image quality<select className="mt-2 block w-full rounded-lg border border-border bg-background p-2" value={level} disabled={busy} onChange={e => setLevel(Number(e.target.value))}>{presets.map((preset, i) => <option key={preset.label} value={i}>{preset.label}</option>)}</select></label>}
      <label className="block text-sm">Optional target size<Input className="mt-2" type="number" min="0.1" step="any" value={target} disabled={busy} onChange={e => setTarget(e.target.value)} placeholder="e.g. 200" /></label>
      <label className="block text-sm">Size unit<select className="ml-2 rounded border border-border bg-background p-2" value={unit} disabled={busy} onChange={e => setUnit(e.target.value)}><option>KB</option><option>MB</option></select></label>
      {progress && <p role="status" className="text-sm">{progress}</p>}
      {result && <p role="status" className="rounded-lg border border-border p-3">{result}</p>}
      <Button variant="action" size="xl" disabled={busy} onClick={compress}>{busy ? "Processing…" : "Compress PDF"}</Button>
    </>}
  </div>;
}
