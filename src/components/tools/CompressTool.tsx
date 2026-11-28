import { useRef, useState } from "react";
import { PDFDocument, PDFName, PDFNumber, PDFRawStream, decodePDFRawStream } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { SingleFilePicker } from "@/components/site/SingleFilePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { downloadBlob, formatBytes } from "@/lib/download";
import { publishResult } from "@/lib/result-store";
import { loadPdf, renderPdfPageToCanvas, canvasToBlob } from "@/lib/pdf-render";
import { compressionProfiles, searchCompression } from "@/lib/compression-target";
import { toast } from "sonner";

type Result = { original: number; size: number; target: number; profile: number | null; rasterAllowed: boolean; rasterFailed: boolean };
const quickTargets = [10, 50, 100, 200, 500, 1024];

// Replace only simple, opaque RGB/gray image streams. Preserve page content,
// resource references, text, links and geometry. Unsupported images stay intact.
async function optimizeEmbeddedImages(input: Uint8Array, quality: number, maxSide: number, check: () => void, report: (s: string) => void) {
  const doc = await PDFDocument.load(input, { updateMetadata: false });
  const key = (s: string) => PDFName.of(s);
  const entries = doc.context.enumerateIndirectObjects();
  let changed = 0;
  for (const [ref, obj] of entries) {
    check();
    if (!(obj instanceof PDFRawStream) || obj.dict.get(key("Subtype")) !== key("Image")) continue;
    const d = obj.dict;
    if (["SMask", "Mask", "ImageMask", "Decode", "DecodeParms", "Alternates", "SMaskInData", "Matte", "F", "OC"].some(k => d.has(key(k)))) continue;
    const color = d.get(key("ColorSpace"));
    const channels = color === key("DeviceRGB") ? 3 : color === key("DeviceGray") ? 1 : 0;
    const w = d.get(key("Width")), h = d.get(key("Height")), bits = d.get(key("BitsPerComponent"));
    if (!channels || !(w instanceof PDFNumber) || !(h instanceof PDFNumber) || !(bits instanceof PDFNumber) || bits.asNumber() !== 8) continue;
    const width = w.asNumber(), height = h.asNumber();
    if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || width * height > 12_000_000 || obj.getContents().length < 32768) continue;
    const filter = d.get(key("Filter"));
    if (filter && filter !== key("FlateDecode") && filter !== key("DCTDecode")) continue;
    const canvas = document.createElement("canvas");
    const scaled = document.createElement("canvas");
    let bitmap: ImageBitmap | undefined;
    try {
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      if (filter === key("DCTDecode")) {
        bitmap = await createImageBitmap(new Blob([obj.getContents() as BlobPart], { type: "image/jpeg" }));
        if (bitmap.width !== width || bitmap.height !== height) continue;
        ctx.drawImage(bitmap, 0, 0);
      } else {
        const raw = decodePDFRawStream(obj).decode();
        if (raw.length !== width * height * channels) continue;
        const pixels = ctx.createImageData(width, height);
        for (let i = 0, j = 0; i < raw.length; i += channels, j += 4) {
          pixels.data[j] = raw[i];
          pixels.data[j+1] = raw[i + (channels === 3 ? 1 : 0)];
          pixels.data[j+2] = raw[i + (channels === 3 ? 2 : 0)];
          pixels.data[j+3] = 255;
        }
        ctx.putImageData(pixels, 0, 0);
      }
      const scale = Math.min(1, maxSide / Math.max(width, height));
      scaled.width = Math.max(1, Math.round(width * scale));
      scaled.height = Math.max(1, Math.round(height * scale));
      const dest = scaled.getContext("2d");
      if (!dest) continue;
      dest.drawImage(canvas, 0, 0, scaled.width, scaled.height);
      const jpeg = await canvasToBlob(scaled, "image/jpeg", quality);
      if (jpeg.type !== "image/jpeg" || jpeg.size >= obj.getContents().length * 0.95) continue;
      const bytes = new Uint8Array(await jpeg.arrayBuffer());
      const replacement = doc.context.stream(bytes, {
        Type: "XObject", Subtype: "Image", Width: scaled.width, Height: scaled.height,
        ColorSpace: "DeviceRGB", BitsPerComponent: 8, Filter: "DCTDecode",
      });
      doc.context.assign(ref, replacement);
      changed++;
      report("Optimized " + changed + " embedded image(s)…");
    } catch (error) { console.warn("Skipped unsupported image", error); }
    finally { bitmap?.close(); canvas.width = 0; canvas.height = 0; scaled.width = 0; scaled.height = 0; }
    check();
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  }
  return changed ? doc.save({ useObjectStreams: true, addDefaultPage: false }) : input;
}


export function CompressTool() {
  const [file, setFile] = useState<File | null>(null);
  const [raster, setRaster] = useState(false);
  const [level, setLevel] = useState(1);
  const [target, setTarget] = useState("");
  const [unit, setUnit] = useState("KB");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const running = useRef(false);
  const cancelRequested = useRef(false);

  function clearOutput() { setResult(null); publishResult(null); }
  function select(next: File | null) {
    if (running.current) return;
    if (next && (next.size === 0 || next.size > 50 * 1024 * 1024)) { toast.error("Select a non-empty PDF up to 50 MB."); return; }
    setFile(next); clearOutput(); setTarget(""); setRaster(false); setLevel(1);
  }
  function checkCancelled() {
    if (cancelRequested.current) throw new Error("Compression cancelled.");
  }

  async function compress() {
    if (!file || running.current) return;
    const targetBytes = target.trim() ? Math.floor(Number(target) * (unit === "MB" ? 1024 * 1024 : 1024)) : 0;
    if (target.trim() && (!Number.isFinite(targetBytes) || targetBytes <= 0 || targetBytes >= file.size)) {
      toast.error("Enter a positive target smaller than the original file."); return;
    }
    running.current = true;
    cancelRequested.current = false;
    setBusy(true); clearOutput(); setProgress("Optimizing document…");
    try {
      const original = new Uint8Array(await file.arrayBuffer());
      let best = original;
      let bestProfile: number | null = null;
      let rasterFailed = false;
      let fitted: { bytes: Uint8Array; profile: number } | null = null;
      const source = await PDFDocument.load(original, { updateMetadata: false });
      const optimized = await source.save({ useObjectStreams: true, addDefaultPage: false });
      if (optimized.byteLength < best.byteLength) best = optimized;
      checkCancelled();
      const smartLimit = targetBytes || Math.floor(original.byteLength * 0.5);
      for (const [quality, maxSide] of [[0.85, 2400], [0.75, 1800], [0.6, 1400]]) {
        if (best.byteLength <= smartLimit) break;
        try {
          const candidate = await optimizeEmbeddedImages(original, quality, maxSide, checkCancelled, setProgress);
          if (candidate.byteLength < best.byteLength) best = candidate;
        } catch (error) {
          checkCancelled();
          console.warn("Embedded image optimization unavailable", error);
        }
      }
      checkCancelled();
      if (raster && (!targetBytes || best.byteLength > targetBytes)) {
        try {
          const pdf = await loadPdf(file);
          try {
            await searchCompression(level, targetBytes, async (index) => {
              const preset = compressionProfiles[index];
              const output = await PDFDocument.create();
              for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
                checkCancelled();
                setProgress(preset.label + " (" + preset.dpi + " DPI): page " + pageNumber + " of " + pdf.numPages);
                const page = await pdf.getPage(pageNumber);
                const size = page.getViewport({ scale: 1 });
                const scale = Math.min(preset.dpi / 72, 4096 / Math.max(size.width, size.height));
                const canvas = await renderPdfPageToCanvas(pdf, pageNumber, scale);
                try {
                  const jpeg = await canvasToBlob(canvas, "image/jpeg", preset.quality);
                  if (jpeg.type !== "image/jpeg") throw new Error("JPEG encoding is unavailable.");
                  const image = await output.embedJpg(await jpeg.arrayBuffer());
                  output.addPage([size.width, size.height]).drawImage(image, { x: 0, y: 0, width: size.width, height: size.height });
                } finally { canvas.width = 0; canvas.height = 0; }
                // Yield between pages so progress and cancellation remain responsive.
                await new Promise<void>(resolve => setTimeout(resolve, 0));
              }
              checkCancelled();
              return output.save({ useObjectStreams: true, addDefaultPage: false });
            }, (bytes, index) => {
              if (bytes.byteLength < best.byteLength) { best = bytes; bestProfile = index; }
              if (targetBytes && bytes.byteLength <= targetBytes && (!fitted || index < fitted.profile)) {
                fitted = { bytes, profile: index };
              }
            });
          } finally { await pdf.destroy(); }
        } catch (error) {
          if (cancelRequested.current) throw error;
          rasterFailed = true;
          console.warn("Image-based compression could not finish", error);
        }
      }
      checkCancelled();
      // Prefer the least aggressive successful image profile, not just the smallest file.
      const fit = fitted as { bytes: Uint8Array; profile: number } | null;
      if (fit) { best = fit.bytes; bestProfile = fit.profile; }
      setResult({ original: original.byteLength, size: best.byteLength, target: targetBytes, profile: bestProfile, rasterAllowed: raster, rasterFailed });
      downloadBlob(best, (best.byteLength < original.byteLength ? "lazy-pdf-compressed-" : "lazy-pdf-original-") + file.name);
      // Completion status is shown inline in the results panel.
    } catch (error) {
      if (cancelRequested.current) toast.info("Compression cancelled.");
      else toast.error(error instanceof Error ? error.message : "Compression failed.");
    } finally { running.current = false; setBusy(false); setProgress(""); }
  }

  const reached = result && result.target > 0 && result.size <= result.target;
  const missed = result && result.target > 0 && result.size > result.target;

  return <div className="mx-auto max-w-4xl space-y-5">
    {!file ? <DropZone onFiles={files => select(files[0] ?? null)} accept={{ "application/pdf": [".pdf"] }} multiple={false} maxSize={50 * 1024 * 1024} hint="Select a PDF up to 50 MB." /> : <>
      <SingleFilePicker file={file} onChange={() => select(null)} />
      <section className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
        <h2 className="font-display text-xl">Compression settings</h2>
        <div>
          <label htmlFor="compression-target" className="text-sm font-medium">Target file size (optional)</label>
          <div className="mt-2 flex gap-2">
            <Input id="compression-target" className="min-h-11 min-w-0 flex-1" type="number" inputMode="decimal" min="0.1" step="any" value={target} disabled={busy} onChange={e => { setTarget(e.target.value); clearOutput(); }} placeholder="e.g. 100" />
            <select aria-label="Size unit" className="min-h-11 rounded-lg border border-border bg-background px-3" value={unit} disabled={busy} onChange={e => { setUnit(e.target.value); clearOutput(); }}><option>KB</option><option>MB</option></select>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">{quickTargets.filter(kb => kb * 1024 < file.size).map(kb => <Button key={kb} type="button" variant="outline" size="sm" disabled={busy} aria-pressed={unit === (kb === 1024 ? "MB" : "KB") && Number(target) === (kb === 1024 ? 1 : kb)} className="min-h-10" onClick={() => { setUnit(kb === 1024 ? "MB" : "KB"); setTarget(String(kb === 1024 ? 1 : kb)); clearOutput(); }}>{kb === 1024 ? "1 MB" : kb + " KB"}</Button>)}</div>
          <p className="mt-2 text-xs text-muted-foreground">We aim for a file at or below this limit, not an exact byte count. 1 KB = 1024 bytes.</p>
        </div>
        <fieldset className="space-y-2" disabled={busy}>
          <legend className="mb-2 text-sm font-medium">Compression method</legend>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 sm:p-4">
            <input className="mt-1 h-4 w-4 shrink-0" type="radio" name="compression-method" checked={!raster} onChange={() => { setRaster(false); clearOutput(); }} />
            <span><strong className="block text-sm">Smart compression — preserve searchable text (recommended)</strong><span className="text-sm text-muted-foreground">Optimize PDF structure and supported embedded images without rasterizing pages. Image quality may decrease; savings depend on the document. Rewriting a digitally signed PDF can invalidate signatures.</span></span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 sm:p-4">
            <input className="mt-1 h-4 w-4 shrink-0" type="radio" name="compression-method" checked={raster} onChange={() => { setRaster(true); clearOutput(); }} />
            <span><strong className="block text-sm">Stronger compression — allow image-based output</strong><span className="text-sm text-muted-foreground">If needed, convert every page to an image. This removes searchable text, links, interactive forms and digital signatures. Very small targets can make text unreadable.</span></span>
          </label>
        </fieldset>
        {raster && <label className="block text-sm font-medium">Starting image quality<select className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-background p-2" value={level} disabled={busy} onChange={e => { setLevel(Number(e.target.value)); clearOutput(); }}>{compressionProfiles.slice(0, 3).map((preset, i) => <option key={preset.label} value={i}>{preset.label}</option>)}</select><span className="mt-2 block text-xs font-normal text-muted-foreground">{target.trim() ? "Target-size mode automatically tries lower resolution and JPEG quality when needed, down to 24 DPI." : "Without a target, only your selected image quality is tried."}</span></label>}
        {target.trim() && !raster && <p className="text-sm text-muted-foreground">Need a much smaller file? Select stronger compression if image-based output is acceptable.</p>}
        {progress && <p role="status" className="text-sm">{progress}</p>}
        <div className="flex flex-wrap gap-2">
          <Button variant="action" size="xl" className="w-full sm:w-auto" disabled={busy} onClick={compress}>{busy ? "Compressing…" : "Compress PDF"}</Button>
          {busy && <Button variant="outline" size="lg" onClick={() => { cancelRequested.current = true; setProgress("Cancelling after the current page…"); }}>Cancel</Button>}
        </div>
      </section>
      {result && <section role="status" className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-6">
        <h3 className="font-semibold">{reached ? "Target reached" : missed ? "Target not reached" : "Compression complete"}</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div><p className="text-xs text-muted-foreground">Original</p><p className="font-semibold">{formatBytes(result.original)}</p></div>
          <div><p className="text-xs text-muted-foreground">Output</p><p className="font-semibold">{formatBytes(result.size)} ({result.size.toLocaleString()} bytes)</p></div>
          {result.target > 0 && <div><p className="text-xs text-muted-foreground">Requested limit</p><p className="font-semibold">{formatBytes(result.target)}</p></div>}
        </div>
        <p className="text-sm">{(100 * (result.original - result.size) / result.original).toFixed(1)}% saved · {result.profile === null ? "Non-rasterized output" : "Image-based output, " + compressionProfiles[result.profile].dpi + " DPI"}</p>
        {missed && <p className="text-sm text-muted-foreground">{!result.rasterAllowed ? "Try stronger compression if losing searchable text and interactive features is acceptable." : "The available result exceeds your requested limit. Try a larger target or split the document if your upload service accepts multiple files."}</p>}
        {result.size === result.original && <p className="text-sm text-muted-foreground">No smaller output was found. The original file is available to download.</p>}
        {result.rasterFailed && <p className="text-sm text-muted-foreground">Image-based compression could not finish. The best available result is shown.</p>}
        {result.profile !== null && <p className="text-sm text-muted-foreground">Review readability in the preview below before downloading, especially if small text is important.</p>}
      </section>}
    </>}
  </div>;
}
