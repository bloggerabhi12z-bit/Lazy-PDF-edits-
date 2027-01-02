import { SiteText, useSiteStrings } from "@/lib/site-copy";
import { useToolLanguage } from "@/lib/use-tool-language";
import { useEffect, useRef, useState } from "react";
import { PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFArray, PDFDict, PDFHexString, decodePDFRawStream, pushGraphicsState, popGraphicsState, concatTransformationMatrix, drawObject } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { SingleFilePicker } from "@/components/site/SingleFilePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { downloadBlob } from "@/lib/download";
import { publishResult } from "@/lib/result-store";
import { loadPdf, renderPdfPageToCanvas, canvasToBlob } from "@/lib/pdf-render";
import { compressionProfiles, MAX_COMPRESSION_FILE_SIZE, parseCompressionSize, readTargetBytes, sizeUnits, type SizeUnit } from "@/lib/compression-target";
import { toast } from "sonner";
import { trackToolEvent } from "@/lib/privacy-consent";

type PdfInspection =
  | { status: "readable"; pages: number; checked: number; withText: number | null }
  | { status: "password" | "unreadable" };

type Result = {
  original: number;
  size: number;
  target: number;
  profile: number | null;
  rasterAllowed: boolean;
  rasterFailed: boolean;
  inspection: PdfInspection;
};

const quickTargets = [10, 50, 100, 200, 500, 1024];
const textPageLimit = 8;
const exampleUploadLimit = 200_000;

async function inspectUploadPdf(file: File, cancelled: () => boolean): Promise<PdfInspection> {
  try {
    const pdf = await loadPdf(file);
    try {
      if (pdf.numPages < 1) return { status: "unreadable" };
      let checked = 0;
      let withText = 0;
      try {
        for (let number = 1; number <= Math.min(pdf.numPages, textPageLimit) && !cancelled(); number++) {
          const page = await pdf.getPage(number);
          const { items } = await page.getTextContent();
          checked++;
          if (items.some(({ str }) => str?.trim())) withText++;
        }
      } catch {
        return { status: "readable", pages: pdf.numPages, checked, withText: null };
      }
      return { status: "readable", pages: pdf.numPages, checked, withText };
    } finally {
      await pdf.destroy();
    }
  } catch (error) {
    return {
      status: error instanceof Error && error.name === "PasswordException" ? "password" : "unreadable",
    };
  }
}

function ExactSize({ bytes }: { bytes: number }) {
  return <>{bytes.toLocaleString()} <SiteText source="bytes" /></>;
}

function PdfUploadDetails({ inspection }: { inspection: PdfInspection }) {
  if (inspection.status !== "readable") {
    return <p className="text-sm text-muted-foreground"><SiteText source={inspection.status === "password"
      ? "This PDF requires a password to open. Choose a copy that opens without a password."
      : "The PDF could not be opened for verification."} /></p>;
  }
  return (
    <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
      <div>
        <dt className="text-muted-foreground"><SiteText source="Page count" /></dt>
        <dd className="font-semibold tabular-nums">{inspection.pages.toLocaleString()}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground"><SiteText source="Opening" /></dt>
        <dd className="font-semibold"><SiteText source="Opens without a password" /></dd>
      </div>
      <div className="col-span-2 sm:col-span-1">
        <dt className="text-muted-foreground"><SiteText source="Selectable text" /></dt>
        <dd className="font-semibold">{inspection.withText === null
          ? <SiteText source="Text check unavailable" />
          : <>{inspection.withText} / {inspection.checked} <SiteText source="pages checked contain text" /></>}</dd>
        {inspection.withText !== null && inspection.checked < inspection.pages && (
          <p className="text-xs text-muted-foreground"><SiteText source="Checked the first 8 pages." /></p>
        )}
      </div>
    </dl>
  );
}

// Search from higher quality to lower quality, stopping at the configured
// readability floor. Keep the highest-quality result that meets the goal.
async function searchCompression<T extends { byteLength: number }>(
  start: number, limit: number, encode: (index: number) => Promise<T>,
  accept: (candidate: T, index: number) => void, end: number,
): Promise<void> {
  for (let index = start; index <= end; index++) {
    const candidate = await encode(index);
    accept(candidate, index);
    if (candidate.byteLength <= limit) return;
  }
}


// For flat-color/text pages, Flate-compressed pixel data can be much smaller
// than JPEG without introducing ringing around letters. Use an exact palette
// when possible; otherwise keep lossless RGB or grayscale. Only the winning
// image stream is registered, so rejected candidates cannot bloat the PDF.
async function addCompactPage(output: PDFDocument, canvas: HTMLCanvasElement,
  width: number, height: number, quality: number) {
  const w = canvas.width, h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const rgba = ctx.getImageData(0, 0, w, h).data;
  const rgb = new Uint8Array(w * h * 3);
  const gray = new Uint8Array(w * h);
  const indices = new Uint8Array(w * h);
  const palette = new Map<number, number>();
  let exactPalette = true, neutral = true;
  for (let i = 0; i < w * h; i++) {
    const a = rgba[i * 4 + 3];
    const r = Math.round((rgba[i * 4] * a + 255 * (255 - a)) / 255);
    const g = Math.round((rgba[i * 4 + 1] * a + 255 * (255 - a)) / 255);
    const b = Math.round((rgba[i * 4 + 2] * a + 255 * (255 - a)) / 255);
    rgb[i * 3] = r; rgb[i * 3 + 1] = g; rgb[i * 3 + 2] = b;
    gray[i] = r;
    if (r !== g || r !== b) neutral = false;
    if (exactPalette) {
      const color = (r << 16) | (g << 8) | b;
      let index = palette.get(color);
      if (index === undefined) {
        if (palette.size === 256) { exactPalette = false; continue; }
        index = palette.size; palette.set(color, index);
      }
      indices[i] = index;
    }
  }
  const dict = { Type: "XObject", Subtype: "Image", Width: w, Height: h, BitsPerComponent: 8 };
  let compact = output.context.flateStream(neutral ? gray : rgb, {
    ...dict, ColorSpace: neutral ? "DeviceGray" : "DeviceRGB",
  });
  if (exactPalette) {
    const bits = palette.size <= 2 ? 1 : palette.size <= 4 ? 2 : palette.size <= 16 ? 4 : 8;
    const stride = Math.ceil(w * bits / 8);
    const packed = new Uint8Array(stride * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const bit = x * bits;
      packed[y * stride + (bit >> 3)] |= indices[y * w + x] << (8 - bits - (bit & 7));
    }
    const hex = Array.from(palette.keys(), c => c.toString(16).padStart(6, "0")).join("");
    const cs = output.context.obj(["Indexed", "DeviceRGB", palette.size - 1, PDFHexString.of(hex)]);
    const candidate = output.context.flateStream(packed, { ...dict, BitsPerComponent: bits, ColorSpace: cs });
    if (candidate.getContents().length + hex.length + 80 < compact.getContents().length) compact = candidate;
  }
  const jpeg = await canvasToBlob(canvas, "image/jpeg", quality);
  const page = output.addPage([width, height]);
  // Prefer lossless encoding when it is close in size to JPEG.
  if (jpeg.type === "image/jpeg" && jpeg.size + 80 < compact.getContents().length * 0.9) {
    const image = await output.embedJpg(await jpeg.arrayBuffer());
    page.drawImage(image, { x: 0, y: 0, width, height });
  } else {
    const name = page.node.newXObject("CompactImage", output.context.register(compact));
    page.pushOperators(pushGraphicsState(), concatTransformationMatrix(width, 0, 0, height, 0, 0), drawObject(name), popGraphicsState());
  }
}

// The package manages its own worker. Load it from the browser rather than
// bundling it inside a second worker.
async function runQpdf(input: Uint8Array, images: boolean, cancelled: () => boolean): Promise<Uint8Array> {
  let engine: Awaited<ReturnType<typeof import("@wasm-zoo/qpdf")["load"]>> | undefined;
  let stopped = false;
  let timeout: number | undefined;
  let poll: number | undefined;
  const cleanup = () => {
    if (engine) {
      const current = engine;
      engine = undefined;
      try { current.dispose(); } catch { /* best effort */ }
    }
  };
  const task = async () => {
    const { load } = await import("@wasm-zoo/qpdf");
    if (stopped) throw new Error("Advanced compression stopped");
    engine = await load();
    if (stopped || cancelled()) { cleanup(); throw new Error("Advanced compression stopped"); }
    const args = ["--object-streams=generate", "--compress-streams=y", "--recompress-flate", "--compression-level=9"];
    if (images) args.push("--optimize-images");
    const result = await engine.exec([...args, "/input.pdf", "/output.pdf"], {
      files: [{ name: "/input.pdf", data: Uint8Array.from(input) }],
      outputs: ["/output.pdf"],
    });
    const output = result.files[0]?.data;
    if (!output?.length) throw new Error("QPDF returned no output");
    const bytes = Uint8Array.from(output);
    if (new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") throw new Error("Invalid QPDF output");
    return bytes;
  };
  try {
    return await Promise.race([task(), new Promise<never>((_, reject) => {
      timeout = window.setTimeout(() => reject(new Error("Advanced compression timed out")), 45_000);
      poll = window.setInterval(() => { if (cancelled()) reject(new Error("Compression cancelled")); }, 150);
    })]);
  } finally {
    stopped = true;
    window.clearTimeout(timeout);
    window.clearInterval(poll);
    cleanup();
  }
}

// Undo TIFF/PNG row predictors used by Flate-compressed PDF images.
function undoPredictor(raw: Uint8Array, width: number, height: number, channels: number, predictor: number): Uint8Array | null {
  const stride = width * channels;
  if (predictor === 1) return raw.length === stride * height ? raw : null;
  if (predictor === 2) {
    if (raw.length !== stride * height) return null;
    for (let y = 0; y < height; y++) for (let x = channels; x < stride; x++) {
      const i = y * stride + x;
      raw[i] = (raw[i] + raw[i - channels]) & 255;
    }
    return raw;
  }
  if (predictor < 10 || predictor > 15 || raw.length !== (stride + 1) * height) return null;
  const out = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const offset = y * (stride + 1);
    const filter = raw[offset];
    if (filter > 4) return null;
    for (let x = 0; x < stride; x++) {
      const i = y * stride + x;
      const left = x >= channels ? out[i - channels] : 0;
      const up = y > 0 ? out[i - stride] : 0;
      const corner = y > 0 && x >= channels ? out[i - stride - channels] : 0;
      const p = left + up - corner;
      const a = Math.abs(p - left), b = Math.abs(p - up), c = Math.abs(p - corner);
      const paeth = a <= b && a <= c ? left : b <= c ? up : corner;
      const prediction = filter === 1 ? left : filter === 2 ? up : filter === 3 ? Math.floor((left + up) / 2) : filter === 4 ? paeth : 0;
      out[i] = (raw[offset + 1 + x] + prediction) & 255;
    }
  }
  return out;
}

function isMonochromeScan(source: CanvasRenderingContext2D) {
  const { width, height } = source.canvas;
  if (width * height < 500_000) return false;
  const pixels = source.getImageData(0, 0, width, height).data;
  let paper = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    if (Math.max(r, g, b) - Math.min(r, g, b) > 3) return false;
    if (Math.min(r, g, b) >= 245) paper++;
  }
  return paper >= width * height * 0.9;
}

function compressMonochromeScan(doc: PDFDocument, canvas: HTMLCanvasElement) {
  const { width, height } = canvas;
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  const pixels = context.getImageData(0, 0, width, height).data;
  const stride = Math.ceil(width / 2);
  const packed = new Uint8Array(stride * height);
  // Sixteen shades retain antialiased character edges while white paper
  // and dark ink compress efficiently as repeated values.
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const pixel = (y * width + x) * 4;
    const gray = Math.round((pixels[pixel] + pixels[pixel + 1] + pixels[pixel + 2]) / 51);
    packed[y * stride + (x >> 1)] |= gray << (x % 2 ? 0 : 4);
  }
  return doc.context.flateStream(packed, {
    Type: "XObject", Subtype: "Image", Width: width, Height: height,
    ColorSpace: "DeviceGray", BitsPerComponent: 4,
  });
}

// Replace only supported opaque RGB/gray image streams. Preserve page content,
// resource references, text, links and geometry. Unsupported images stay intact.
async function optimizeEmbeddedImages(
  input: Uint8Array, quality: number, maxSide: number, tryMonochrome: boolean,
  check: () => void, report: (s: string) => void,
) {
  const doc = await PDFDocument.load(input, { updateMetadata: false });
  const key = (s: string) => PDFName.of(s);
  const entries = doc.context.enumerateIndirectObjects();
  const masks = new Set<string>();
  for (const [, obj] of entries) if (obj instanceof PDFRawStream) {
    for (const k of ["SMask", "Mask"]) { const mask = obj.dict.get(key(k)); if (mask) masks.add(mask.toString()); }
  }
  let changed = 0;
  for (const [ref, obj] of entries) {
    check();
    if (!(obj instanceof PDFRawStream) || obj.dict.get(key("Subtype")) !== key("Image")) continue;
    const d = obj.dict;
    if (masks.has(ref.toString())) continue;
    if (["Mask", "ImageMask", "Decode", "Alternates", "SMaskInData", "Matte", "F", "OC"].some(k => d.has(key(k)))) continue;
    const color = d.lookup(key("ColorSpace"));
    // ICC profiles with a compatible alternate space can be optimized only
    // when retaining that original color space and channel count.
    const channels = color === key("DeviceRGB") ? 3 : color === key("DeviceGray") ? 1 : 0;
    // Keep complex color-managed images intact; do not silently change colors.
    const softMaskRef = d.get(key("SMask"));
    const softMask = softMaskRef ? doc.context.lookup(softMaskRef) : undefined;
    const w = d.get(key("Width")), h = d.get(key("Height")), bits = d.get(key("BitsPerComponent"));
    if (!channels || !(w instanceof PDFNumber) || !(h instanceof PDFNumber) || !(bits instanceof PDFNumber) || bits.asNumber() !== 8) continue;
    const width = w.asNumber(), height = h.asNumber();
    if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || width * height > 12_000_000 || obj.getContents().length < 4096) continue;
    // Preserve transparency by keeping the original soft mask and image
    // dimensions. JPEG compression still substantially reduces RGB streams.
    if (softMaskRef && (!(softMask instanceof PDFRawStream) ||
      softMask.dict.get(key("Subtype")) !== key("Image") || softMask.dict.has(key("Matte")))) continue;
    const filterValue = d.lookup(key("Filter"));
    const filter = filterValue instanceof PDFArray && filterValue.size() === 1 ? filterValue.lookup(0) : filterValue;
    if (filter && filter !== key("FlateDecode") && filter !== key("DCTDecode")) continue;
    const paramValue = d.lookup(key("DecodeParms"));
    const params = paramValue instanceof PDFArray && paramValue.size() === 1 ? paramValue.lookup(0) : paramValue;
    if (params && !(params instanceof PDFDict)) continue;
    const numberParam = (name: string, fallback: number) => { const v = params instanceof PDFDict ? params.lookup(key(name)) : undefined; return v === undefined ? fallback : v instanceof PDFNumber ? v.asNumber() : NaN; };
    const predictor = numberParam("Predictor", 1);
    if (filter === key("DCTDecode") && params) continue;
    if (predictor !== 1 && (numberParam("Colors", 1) !== channels || numberParam("Columns", 1) !== width || numberParam("BitsPerComponent", 8) !== 8)) continue;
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
        const decoded = decodePDFRawStream(obj).decode();
        const raw = undoPredictor(decoded, width, height, channels, predictor);
        if (!raw) continue;
        const pixels = ctx.createImageData(width, height);
        for (let i = 0, j = 0; i < raw.length; i += channels, j += 4) {
          pixels.data[j] = raw[i];
          pixels.data[j+1] = raw[i + (channels === 3 ? 1 : 0)];
          pixels.data[j+2] = raw[i + (channels === 3 ? 2 : 0)];
          pixels.data[j+3] = 255;
        }
        ctx.putImageData(pixels, 0, 0);
      }
      function resize(limit: number) {
        const scale = softMaskRef ? 1 : Math.min(1, limit / Math.max(width, height));
        scaled.width = Math.max(1, Math.round(width * scale));
        scaled.height = Math.max(1, Math.round(height * scale));
        const dest = scaled.getContext("2d");
        if (!dest) throw new Error("Canvas unavailable");
        dest.imageSmoothingQuality = "high";
        dest.drawImage(canvas, 0, 0, scaled.width, scaled.height);
      }
      let replacement: PDFRawStream | undefined;
      const maxBytes = obj.getContents().length * 0.95;
      if (tryMonochrome && !softMaskRef && isMonochromeScan(ctx)) {
        resize(1750);
        const compact = compressMonochromeScan(doc, scaled);
        if (compact && compact.getContents().length < maxBytes) replacement = compact;
      }
      if (!replacement) {
        resize(maxSide);
        const jpeg = await canvasToBlob(scaled, "image/jpeg", quality);
        if (jpeg.type !== "image/jpeg" || jpeg.size >= maxBytes) continue;
        const bytes = new Uint8Array(await jpeg.arrayBuffer());
        replacement = doc.context.stream(bytes, {
          Type: "XObject", Subtype: "Image", Width: scaled.width, Height: scaled.height,
          ColorSpace: "DeviceRGB", BitsPerComponent: 8, Filter: "DCTDecode",
        });
      }
      if (softMaskRef) replacement.dict.set(key("SMask"), softMaskRef);
      for (const name of ["Interpolate", "Intent"]) {
        const value = d.get(key(name));
        if (value) replacement.dict.set(key(name), value);
      }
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


export function CompressTool({ initialMaxSize }: { initialMaxSize?: string }) {
  const localized = useToolLanguage("compress-pdf");
  const t=useSiteStrings(["Select a PDF up to 50 MB.","Size unit","e.g. 100","e.g. 200000","Compression cancelled.","Compression failed.","Advanced PDF optimization…","Preparing stronger compression…","Checking the output PDF…","Cancelling after the current page…"]);
  const [file, setFile] = useState<File | null>(null);
  const [inspection, setInspection] = useState<PdfInspection | null>(null);
  const [mode, setMode] = useState<"high" | "balanced" | "extreme">("balanced");
  const [raster, setRaster] = useState(false);
  const [target, setTarget] = useState("");
  const [unit, setUnit] = useState<SizeUnit>("KB");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const running = useRef(false);
  const cancelRequested = useRef(false);
  const targetBytes = readTargetBytes(target, unit);
  const hasLimit = targetBytes !== null && targetBytes > 0;
  const alreadyFits = file !== null && hasLimit && file.size <= targetBytes;
  const initialPreset = parseCompressionSize(initialMaxSize);
  const initialTargetBytes = initialPreset && readTargetBytes(initialPreset.target, initialPreset.unit);

  useEffect(() => {
    if (!file) return;
    let active = true;
    void inspectUploadPdf(file, () => !active).then((details) => {
      if (active) setInspection(details);
    });
    return () => { active = false; };
  }, [file]);

  useEffect(() => () => { cancelRequested.current = true; }, []);

  function clearOutput() { setResult(null); publishResult(null); }

  function setLimit(value: string, nextUnit: SizeUnit) {
    setTarget(value);
    setUnit(nextUnit);
    clearOutput();
  }

  function select(next: File | null) {
    if (running.current) return;
    if (next && (next.size === 0 || next.size > MAX_COMPRESSION_FILE_SIZE)) { toast.error("Select a non-empty PDF up to 50 MB."); return; }
    setInspection(null);
    setFile(next);
    setLimit(initialPreset?.target ?? "", initialPreset?.unit ?? "KB");
    setRaster(false);
    setMode("balanced");
  }
  function checkCancelled() {
    if (cancelRequested.current) throw new Error("Compression cancelled.");
  }

  async function compress() {
    if (!file || running.current || inspection?.status !== "readable" || targetBytes === null) return;
    if (alreadyFits) {
      setResult({
        original: file.size,
        size: file.size,
        target: targetBytes,
        profile: null,
        rasterAllowed: false,
        rasterFailed: false,
        inspection,
      });
      downloadBlob(file.slice(0, file.size, "application/pdf"), file.name);
      return;
    }
    running.current = true;
    trackToolEvent("tool_started", "compress");
    cancelRequested.current = false;
    setBusy(true); clearOutput(); setProgress("Optimizing document…");
    try {
      const original = new Uint8Array(await file.arrayBuffer());
      let best: Uint8Array = original;
      let bestProfile: number | null = null;
      let rasterFailed = false;
      let fitted: { bytes: Uint8Array; profile: number } | null = null;
      const source = await PDFDocument.load(original, { updateMetadata: false });
      const optimized = await source.save({ useObjectStreams: true, addDefaultPage: false });
      if (optimized.byteLength < best.byteLength) best = optimized;
      checkCancelled();
      const smartLimit = targetBytes || Math.max(1, Math.floor(original.byteLength * (mode === "extreme" ? 0.25 : mode === "balanced" ? 0.49 : 0.8)));
      const presets = mode === "high" ? [[0.92, 3200]] : mode === "balanced" ? [[0.85, 2400], [0.75, 1800], [0.6, 1400], ...(targetBytes ? [[0.5, 1100], [0.4, 900]] : [])] : [[0.65, 1600], [0.45, 1200], [0.3, 900]];
      for (const [index, [quality, maxSide]] of presets.entries()) {
        if (best.byteLength <= smartLimit) break;
        try {
          const candidate = await optimizeEmbeddedImages(original, quality, maxSide, mode === "balanced" && index === 0, checkCancelled, setProgress);
          if (candidate.byteLength < best.byteLength) best = candidate;
        } catch (error) {
          checkCancelled();
          console.warn("Embedded image optimization unavailable", error);
        }
      }
      checkCancelled();
      if (best.byteLength > smartLimit && mode !== "high") {
        setProgress(t("Advanced PDF optimization…"));
        try {
          const candidate = await runQpdf(best, true, () => cancelRequested.current);
          checkCancelled();
          if (candidate.byteLength < best.byteLength) {
            const verified = await PDFDocument.load(candidate, { updateMetadata: false });
            if (verified.getPageCount() === source.getPageCount() && verified.getPageCount() > 0 &&
                verified.getPages().every((page, i) => {
                  const originalPage = source.getPage(i);
                  return Math.abs(page.getWidth() - originalPage.getWidth()) < 0.01 &&
                    Math.abs(page.getHeight() - originalPage.getHeight()) < 0.01 &&
                    page.getRotation().angle === originalPage.getRotation().angle;
                })) best = candidate;
          }
        } catch (error) {
          checkCancelled();
          console.warn("Advanced compression fallback", error);
        }
      }
      checkCancelled();
      if (raster && best.byteLength > smartLimit) {
        setProgress(t("Preparing stronger compression…"));
        try {
          const pdf = await loadPdf(file);
          try {
            const firstProfile = mode === "high" ? 0 : mode === "balanced" ? 0 : 1;
            // Default to a readable quality floor. Very low DPI is reserved for an explicit Extreme size target.
            const lastProfile = mode === "high" ? 1 : mode === "balanced" ? 2 : targetBytes ? compressionProfiles.length - 1 : 3;
            await searchCompression(firstProfile, smartLimit, async (index) => {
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
                  await addCompactPage(output, canvas, size.width, size.height, preset.quality);
                } finally { canvas.width = 0; canvas.height = 0; }
                // Yield between pages so progress and cancellation remain responsive.
                await new Promise<void>(resolve => setTimeout(resolve, 0));
              }
              checkCancelled();
              return output.save({ useObjectStreams: true, addDefaultPage: false });
            }, (bytes, index) => {
              if (bytes.byteLength < best.byteLength) { best = bytes; bestProfile = index; }
              if (bytes.byteLength <= smartLimit && (!fitted || index < fitted.profile)) {
                fitted = { bytes, profile: index };
              }
            }, lastProfile);
          } finally { try { await pdf.destroy(); } catch { /* Best-effort cleanup. */ } }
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
      const finalDoc = await PDFDocument.load(best, { updateMetadata: false });
      if (finalDoc.getPageCount() !== source.getPageCount() || !finalDoc.getPageCount()) throw new Error("Output validation failed: page count changed.");
      if (best.byteLength > original.byteLength) throw new Error("Output validation failed: file size increased.");
      if (bestProfile === null && !finalDoc.getPages().every((page, i) => {
        const before = source.getPage(i);
        return Math.abs(page.getWidth() - before.getWidth()) < 0.01 && Math.abs(page.getHeight() - before.getHeight()) < 0.01 && page.getRotation().angle === before.getRotation().angle;
      })) throw new Error("Output validation failed: page geometry changed.");
      checkCancelled();
      const name = (best.byteLength < original.byteLength ? "lazy-pdf-compressed-" : "lazy-pdf-original-") + file.name;
      const output = best === original
        ? file
        : new File([best as BlobPart], name, { type: "application/pdf" });
      setProgress(t("Checking the output PDF…"));
      const outputInspection = output === file
        ? inspection
        : await inspectUploadPdf(output, () => cancelRequested.current);
      checkCancelled();
      setResult({
        original: original.byteLength,
        size: output.size,
        target: targetBytes,
        profile: bestProfile,
        rasterAllowed: raster,
        rasterFailed,
        inspection: outputInspection,
      });
      downloadBlob(output === file ? file.slice(0, file.size, "application/pdf") : output, name, "application/pdf", {
        sizeLimit: targetBytes || undefined,
        offerPdfActions: true,
      });
      trackToolEvent("tool_completed", "compress");
      trackToolEvent("compression_completed", "compress", {
        savings: 100 * (original.byteLength - best.byteLength) / original.byteLength,
        target: targetBytes ? (best.byteLength <= targetBytes ? "met" : "missed") : "none",
        output: bestProfile === null ? "document" : "image_only", mode,
      });
      // Completion status is shown inline in the results panel.
    } catch (error) {
      trackToolEvent(cancelRequested.current ? "tool_cancelled" : "tool_failed", "compress");
      if (cancelRequested.current) toast.info(t("Compression cancelled."));
      else toast.error(error instanceof Error ? error.message : t("Compression failed."));
    } finally { running.current = false; setBusy(false); setProgress(""); }
  }

  const reached = result && result.target > 0 && result.size <= result.target;
  const missed = result && result.target > 0 && result.size > result.target;

  return <div className="mx-auto max-w-4xl space-y-5">
    {!file ? (
      <section aria-labelledby="pdf-upload-check" className="space-y-3">
        <div className="px-1">
          <h2 id="pdf-upload-check" className="font-display text-xl"><SiteText source="PDF upload check" /></h2>
          <p className="mt-1 text-sm text-muted-foreground"><SiteText source="Check a PDF’s exact size, page count and selectable text before you submit it." /></p>
          {!!initialTargetBytes && <p className="mt-2 text-sm font-medium"><SiteText source="Selected upload limit" /> · <ExactSize bytes={initialTargetBytes} /></p>}
        </div>
        <DropZone onFiles={files => select(files[0] ?? null)} accept={{ "application/pdf": [".pdf"] }}
          multiple={false} maxSize={MAX_COMPRESSION_FILE_SIZE} hint={t("Select a PDF up to 50 MB.")} />
      </section>
    ) : <>
      <SingleFilePicker file={file} onChange={() => select(null)} />
      <section aria-labelledby="pdf-upload-check" className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
        <h2 id="pdf-upload-check" className="font-display text-xl"><SiteText source="PDF upload check" /></h2>
        <p className="text-sm text-muted-foreground"><SiteText source="Enter the maximum file size shown by your upload form. Check the exact size before and after compressing." /></p>
        <div>
          <label htmlFor="compression-target" className="text-sm font-medium"><SiteText source="Maximum upload size (optional)" /></label>
          <div className="mt-2 flex gap-2">
            <Input id="compression-target" className="min-h-11 min-w-0 flex-1" type="number"
              inputMode={unit === "bytes" ? "numeric" : "decimal"} min={1 / sizeUnits[unit]}
              step={unit === "bytes" ? 1 : "any"} value={target} disabled={busy}
              aria-invalid={targetBytes === null} aria-describedby="compression-limit-help"
              onChange={e => setLimit(e.target.value, unit)} placeholder={t(unit === "bytes" ? "e.g. 200000" : "e.g. 100")} />
            <select aria-label={t("Size unit")} className="min-h-11 rounded-lg border border-border bg-background px-3"
              value={unit} disabled={busy} onChange={e => setLimit(target, e.target.value as SizeUnit)}>
              <option value="KB">KB</option>
              <option value="MB">MB</option>
              <option value="bytes">Bytes</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" disabled={busy} className="min-h-11"
              aria-pressed={unit === "bytes" && targetBytes === exampleUploadLimit}
              onClick={() => setLimit(String(exampleUploadLimit), "bytes")}>
              <ExactSize bytes={exampleUploadLimit} />
            </Button>
            {quickTargets.filter(kb => kb * 1024 < file.size).map(kb => {
              const presetUnit = kb === 1024 ? "MB" : "KB";
              const presetValue = kb === 1024 ? 1 : kb;
              return <Button key={kb} type="button" variant="outline" size="sm" disabled={busy}
                className="min-h-11" aria-pressed={unit === presetUnit && Number(target) === presetValue}
                onClick={() => setLimit(String(presetValue), presetUnit)}>
                {presetValue} {presetUnit}
              </Button>;
            })}
          </div>
          <p id="compression-limit-help" className="mt-2 text-xs text-muted-foreground">
            <SiteText source="KB and MB use 1,024 and 1,048,576 bytes here. Choose Bytes if your form uses an exact byte limit." />
          </p>
        </div>
        <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-3 sm:p-4">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-muted-foreground"><SiteText source="Original size" /></dt>
              <dd className="font-semibold tabular-nums"><ExactSize bytes={file.size} /></dd>
            </div>
            {hasLimit && <div>
              <dt className="text-muted-foreground"><SiteText source="Requested limit" /></dt>
              <dd className="font-semibold tabular-nums"><ExactSize bytes={targetBytes} /></dd>
            </div>}
          </dl>
          {inspection ? <PdfUploadDetails inspection={inspection} /> : (
            <p role="status" className="text-sm text-muted-foreground"><SiteText source="Checking the original PDF…" /></p>
          )}
          {targetBytes === null ? (
            <p role="status" className="text-sm font-medium"><SiteText source={unit === "bytes"
              ? "Enter a positive whole number of bytes."
              : "Enter a size equal to at least one byte."} /></p>
          ) : hasLimit && (
            <p role="status" className="text-sm font-semibold">
              <SiteText source={alreadyFits ? "Original meets the size limit." : "Original exceeds the size limit."} />
            </p>
          )}
        </div>
      </section>
      <section aria-labelledby="compression-settings" className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
        <h2 id="compression-settings" className="font-display text-xl"><SiteText source={alreadyFits ? "Review your original" : "Compression settings"} /></h2>
        {alreadyFits && <p className="text-sm text-muted-foreground"><SiteText source="Preview and download the original file as-is." /></p>}
        {!alreadyFits && (
        <fieldset className="space-y-2" disabled={busy}>
          <legend className="mb-2 text-sm font-medium"><SiteText source={"Compression level"}/></legend>
          {([
            ["high", "High quality", "Lighter image compression to retain more detail."],
            ["balanced", "Recommended", "Balance file size and image detail."],
            ["extreme", "Extreme compression", "Prioritize the smallest practical file. Very small targets can make text difficult to read."],
          ] as const).map(([value, label, detail]) => <label key={value} className={"flex cursor-pointer items-start gap-3 rounded-xl border p-3 sm:p-4 " + (mode === value ? "border-signal bg-signal-soft/20" : "border-border")}>
            <input className="mt-1 h-4 w-4 shrink-0 accent-signal" type="radio" name="compression-level" checked={mode === value} onChange={() => { setMode(value); clearOutput(); }} />
            <span><strong className="block text-sm"><SiteText source={label}/></strong><span className="text-sm text-muted-foreground"><SiteText source={detail}/></span></span>
          </label>)}
          <p className="text-xs text-muted-foreground"><SiteText source="Rewriting signed PDFs may invalidate signatures." /></p>
          <label className="flex items-start gap-3 rounded-xl border border-border p-3">
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={raster} disabled={busy} onChange={e => { setRaster(e.target.checked); clearOutput(); }} />
            <span className="text-sm"><strong className="block"><SiteText source="Allow image-only output for additional savings" /></strong><SiteText source="Converting pages into images can reduce file size and remove searchable text, links, form fields and signatures." /></span>
          </label>
        </fieldset>
        )}
        {progress && <p role="status" className="text-sm">{progress}</p>}
        <div className="flex flex-wrap gap-2">
          <Button variant="action" size="xl" className="w-full sm:w-auto"
            disabled={busy || inspection?.status !== "readable" || targetBytes === null} onClick={compress}>
            {busy ? <SiteText source="Compressing…" /> : alreadyFits
              ? <SiteText source="Preview original PDF" />
              : localized.action ?? <SiteText source="Compress PDF" />}
          </Button>
          {busy && <Button variant="outline" size="lg" onClick={() => { cancelRequested.current = true; setProgress(t("Cancelling after the current page…")); }}><SiteText source={"Cancel"}/></Button>}
        </div>
      </section>
      {result && <section aria-labelledby="compression-result" data-result-scroll-target
        className="scroll-mt-24 space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-6">
        <h2 id="compression-result" className="font-display text-xl"><SiteText source="Result upload check" /></h2>
        <p role="status" className="font-semibold"><SiteText source={reached ? "Meets the size limit." : missed ? "Exceeds the size limit." : "Compression complete."} /></p>
        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground"><SiteText source="Original size" /></dt>
            <dd className="font-semibold tabular-nums"><ExactSize bytes={result.original} /></dd>
          </div>
          <div>
            <dt className="text-muted-foreground"><SiteText source="Output size" /></dt>
            <dd className="font-semibold tabular-nums"><ExactSize bytes={result.size} /></dd>
          </div>
          {result.target > 0 && <div>
            <dt className="text-muted-foreground"><SiteText source="Requested limit" /></dt>
            <dd className="font-semibold tabular-nums"><ExactSize bytes={result.target} /></dd>
          </div>}
        </dl>
        <PdfUploadDetails inspection={result.inspection} />
        {result.size < result.original && <p className="text-sm">
          {(100 * (result.original - result.size) / result.original).toFixed(1)}% <SiteText source="smaller" />
          {result.profile !== null && <> · <SiteText source="Image-based output" />, {compressionProfiles[result.profile].dpi} DPI</>}
        </p>}
        <p className="text-sm text-muted-foreground"><SiteText source="Check small text and stamps in the preview. Follow the rest of the upload form’s requirements." /></p>
        <a className="inline-flex min-h-11 items-center font-medium text-signal underline" href="#result-preview"><SiteText source="Go to PDF preview" /></a>
        {missed && <p className="text-sm text-muted-foreground">{!result.rasterAllowed ? "Allow image-only output for stronger compression if losing searchable text and interactive features is acceptable." : "The available result exceeds your requested limit. Try Extreme compression or choose a larger target to retain readability."}</p>}
        {result.size === result.original && <p className="text-sm text-muted-foreground"><SiteText source={reached
          ? "The original PDF already fits and was kept unchanged."
          : "No smaller output was found. The original file is available to download."} /></p>}
        {result.rasterFailed && <p className="text-sm text-muted-foreground"><SiteText source={"Image-based compression could not finish. The best available result is shown."}/></p>}
        {result.profile !== null && <p className="text-sm text-muted-foreground"><SiteText source={"Image-only output: searchable text, links, forms and signatures are not retained. Review readability before downloading."}/></p>}
        {result.target === 0 && result.size > result.original * 0.5 && <p className="text-sm text-muted-foreground"><SiteText source={"Further reduction may affect readability. The smallest result found with the selected settings is shown."}/></p>}
      </section>}
    </>}
  </div>;
}
