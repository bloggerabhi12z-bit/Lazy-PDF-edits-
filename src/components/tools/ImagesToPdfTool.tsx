import { useToolLanguage } from "@/lib/use-tool-language";
import { useEffect, useRef, useState } from "react";
import { PDFDocument, pushGraphicsState, popGraphicsState, concatTransformationMatrix } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { Button } from "@/components/ui/button";
import { downloadBlob, formatBytes } from "@/lib/download";
import { MAX_COMPRESSION_FILE_SIZE } from "@/lib/compression-target";
import { publishResult } from "@/lib/result-store";
import { trackToolEvent } from "@/lib/privacy-consent";
import { Loader2, X, ChevronUp, ChevronDown, GripVertical } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Reorder, useDragControls } from "framer-motion";

const UNIVERSAL_IMAGE_ACCEPT = { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"] };

// PDF image streams do not reliably honor camera EXIF orientation. Apply it
// as a page transform without decoding or recompressing the original JPEG.
function jpegOrientation(bytes: Uint8Array): number {
  try {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (view.getUint16(0) !== 0xffd8) return 1;
    let p = 2;
    while (p + 4 <= bytes.length) {
      if (bytes[p++] !== 0xff) break;
      while (p < bytes.length && bytes[p] === 0xff) p++;
      const marker = bytes[p++];
      if (marker === 0xda || marker === 0xd9) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      const length = view.getUint16(p);
      const end = p + length;
      if (length < 2 || end > bytes.length) break;
      const start = p + 2;
      if (marker === 0xe1 && end - start >= 14 && view.getUint32(start) === 0x45786966 && view.getUint16(start + 4) === 0) {
        const tiff = start + 6;
        const endian = view.getUint16(tiff);
        if (endian !== 0x4949 && endian !== 0x4d4d) { p = end; continue; }
        const little = endian === 0x4949;
        if (view.getUint16(tiff + 2, little) !== 42) { p = end; continue; }
        const ifd = tiff + view.getUint32(tiff + 4, little);
        if (ifd < tiff + 8 || ifd + 2 > end) { p = end; continue; }
        const count = view.getUint16(ifd, little);
        for (let n = 0; n < count; n++) {
          const entry = ifd + 2 + n * 12;
          if (entry + 12 > end) break;
          if (view.getUint16(entry, little) === 0x0112 && view.getUint16(entry + 2, little) === 3 && view.getUint32(entry + 4, little) === 1) {
            const value = view.getUint16(entry + 8, little);
            return value >= 1 && value <= 8 ? value : 1;
          }
        }
      }
      p = end;
    }
  } catch { /* Malformed EXIF must not prevent reading a valid JPEG. */ }
  return 1;
}
function orientationMatrix(orientation: number, w: number, h: number): [number,number,number,number,number,number] {
  switch (orientation) {
    case 2: return [-1,0,0,1,w,0];
    case 3: return [-1,0,0,-1,w,h];
    case 4: return [1,0,0,-1,0,h];
    case 5: return [0,-1,-1,0,h,w];
    case 6: return [0,-1,1,0,0,w];
    case 7: return [0,1,1,0,0,0];
    case 8: return [0,1,-1,0,h,0];
    default: return [1,0,0,1,0,0];
  }
}

export function ImagesToPdfTool({
  hint,
  accept,
  toolSlug: explicitToolSlug,
}: {
  toolSlug?: "scan-to-pdf";
  accept?: Record<string, string[]>;
  hint?: string;
}) {
  const [items, setItems] = useState<{ id: string; file: File; url: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [paper,setPaper]=useState<"image"|"a4"|"letter">("image");
  const [margin,setMargin]=useState(0);
  const toolSlug = explicitToolSlug ?? (accept?.["image/png"] ? "png-to-pdf" : "jpg-to-pdf");
  const active = useRef(true);
  const localized = useToolLanguage(toolSlug);

  // Keep URLs valid through reordering and appending. Revoke only the
  // removed image, or all remaining images when the tool unmounts.
  const imageUrls = useRef(new Set<string>());
  useEffect(() => {
    active.current = true;
    const urls = imageUrls.current;
    return () => {
      active.current = false;
      urls.forEach(url => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function addFiles(newFiles: File[]) {
    if (busy) return;
    publishResult(null);
    const mapped = newFiles.map(file => {
      const url = URL.createObjectURL(file);
      imageUrls.current.add(url);
      return { id: crypto.randomUUID(), file, url };
    });
    setItems((current) => [...current, ...mapped]);
  }

  function moveUp(index: number) {
    if (busy || index === 0) return;
    publishResult(null);
    const next = [...items];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    setItems(next);
  }

  function moveDown(index: number) {
    if (busy || index === items.length - 1) return;
    publishResult(null);
    const next = [...items];
    [next[index], next[index + 1]] = [next[index + 1], next[index]];
    setItems(next);
  }

  function remove(index: number) {
    if (busy) return;
    publishResult(null);
    URL.revokeObjectURL(items[index].url);
    imageUrls.current.delete(items[index].url);
    setItems(items.filter((_, i) => i !== index));
  }

  async function run() {
    if (!items.length || busy) return;
    setBusy(true); publishResult(null); trackToolEvent("tool_started", toolSlug);
    try {
      const doc = await PDFDocument.create();
      
      for (const item of items) {
        const { file } = item;
        try {
          const isPng = file.type === "image/png" || file.name.toLowerCase().endsWith(".png");
          const isJpg = file.type === "image/jpeg" || file.type === "image/jpg" || file.name.toLowerCase().endsWith(".jpg") || file.name.toLowerCase().endsWith(".jpeg");

          let imageBytes: Uint8Array;
          let type: "png" | "jpg" = "jpg";

          // If it's natively supported, use the raw buffer to preserve 100% original quality
          if (isPng || isJpg) {
            imageBytes = new Uint8Array(await file.arrayBuffer());
            type = isPng ? "png" : "jpg";
          } else {
            // For WebP, HEIC, GIF, SVG, etc. -> convert via Canvas.
            // createImageBitmap natively respects EXIF rotation in modern browsers.
            const bmp = await createImageBitmap(file);
            const cvs = document.createElement("canvas");
            try {
              cvs.width = bmp.width;
              cvs.height = bmp.height;
              const ctx = cvs.getContext("2d");
              if (!ctx) throw new Error("Canvas rendering not supported");
              ctx.drawImage(bmp, 0, 0);
              const blob = await new Promise<Blob | null>((res) => cvs.toBlob(res, "image/png"));
              if (!blob) throw new Error("Conversion failed");
              imageBytes = new Uint8Array(await blob.arrayBuffer());
              type = "png";
            } finally {
              bmp.close();
              cvs.width = 0;
              cvs.height = 0;
            }
          }

          const image = type === "png" ? await doc.embedPng(imageBytes) : await doc.embedJpg(imageBytes);
          
          // Size the PDF page exactly to the image dimensions to prevent any stretching
          const orientation = type === "jpg" ? jpegOrientation(imageBytes) : 1;
          const w = image.width, h = image.height;
          const ow=orientation>=5?h:w, oh=orientation>=5?w:h;
          const base=paper==="a4"?[595.28,841.89]:[612,792];
          const pw=paper==="image"?ow:(ow>oh?base[1]:base[0]);
          const ph=paper==="image"?oh:(ow>oh?base[0]:base[1]);
          const inset=paper==="image"?0:margin;
          const scale=Math.min((pw-2*inset)/ow,(ph-2*inset)/oh);
          const page=doc.addPage([pw,ph]);
          page.pushOperators(pushGraphicsState(), concatTransformationMatrix(scale,0,0,scale,(pw-ow*scale)/2,(ph-oh*scale)/2), concatTransformationMatrix(...orientationMatrix(orientation, w, h)));
          page.drawImage(image, { x: 0, y: 0, width: w, height: h });
          page.pushOperators(popGraphicsState());

        } catch (imageErr) {
          throw new Error(`Failed to process "${file.name}". The image may be corrupted or unsupported.`);
        }
      }
      
      const bytes = await doc.save({ useObjectStreams: true, addDefaultPage: false });
      const check = await PDFDocument.load(bytes, { updateMetadata: false });
      if (check.getPageCount() !== items.length) throw new Error("Image page count mismatch.");
      if (!active.current) return;
      downloadBlob(bytes, toolSlug === "scan-to-pdf" ? "lazy-pdf-scan.pdf" : "lazy-pdf-images.pdf", "application/pdf", {
        offerCompression: toolSlug === "jpg-to-pdf" && bytes.byteLength <= MAX_COMPRESSION_FILE_SIZE,
      });
      trackToolEvent("tool_completed", toolSlug);
      toast.success("PDF created successfully.");
    } catch (error) {
      trackToolEvent("tool_failed", toolSlug);
      if (active.current) toast.error(error instanceof Error ? error.message : "Could not build PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <DropZone
        onFiles={addFiles}
        accept={accept ?? UNIVERSAL_IMAGE_ACCEPT}
        multiple={true}
        hint={hint || "Drop any images here. They'll be added in the order shown."}
      />
      
      {items.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
            <span className="text-base font-semibold text-foreground">
              {items.length} image{items.length > 1 ? "s" : ""} selected
            </span>
            <span className="text-sm text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full w-fit">
              Drag images or use arrows to change PDF page order
            </span>
          </div>
          
          <Reorder.Group
            axis="y"
            values={items}
            onReorder={next => { if (!busy) { publishResult(null); setItems(next); } }}
            className="max-h-[60vh] overflow-y-auto space-y-3 pr-2 pb-2"
            as="div"
          >
            {items.map((item, i) => (
              <SortableImageItem
                key={item.id}
                item={item}
                index={i}
                total={items.length}
                onMoveUp={() => moveUp(i)}
                onMoveDown={() => moveDown(i)}
                onRemove={() => remove(i)}
              />
            ))}
          </Reorder.Group>
        </div>
      )}
      
      <div className="grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-2"><label className="text-sm font-medium">Page size<select value={paper} disabled={busy} onChange={e=>{setPaper(e.target.value as typeof paper);publishResult(null);}} className="mt-1 block w-full rounded-lg border border-border bg-background p-2"><option value="image">Original image size</option><option value="a4">A4 — automatic orientation</option><option value="letter">US Letter — automatic orientation</option></select></label><label className="text-sm font-medium">Page margin<select value={margin} disabled={busy||paper==="image"} onChange={e=>{setMargin(Number(e.target.value));publishResult(null);}} className="mt-1 block w-full rounded-lg border border-border bg-background p-2"><option value={0}>No margin</option><option value={18}>6.35 mm</option><option value={36}>12.7 mm</option></select></label></div>
      <div className="flex justify-stretch sm:justify-end">
        <Button variant="action" size="xl" className="w-full sm:w-auto" onClick={run} disabled={!items.length || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{busy && localized.processing ? localized.processing : localized.action ?? "Create PDF"}
        </Button>
      </div>
    </div>
  );
}

// Separate component required to use the useDragControls hook
function SortableImageItem({
  item,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove
}: {
  item: { id: string; file: File; url: string };
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}) {
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={item}
      dragListener={false} // Disable dragging the whole card so mobile scrolling still works
      dragControls={controls}
      as="div"
      className="flex items-center gap-3 sm:gap-4 bg-card border border-border p-3 rounded-xl transition-colors hover:bg-secondary/20 hover:shadow-sm"
    >
      {/* Mobile-friendly drag handle */}
      <div
        className="flex cursor-grab active:cursor-grabbing text-muted-foreground p-2 -ml-2 hover:text-foreground touch-none"
        onPointerDown={(e) => controls.start(e)}
      >
        <GripVertical className="w-5 h-5 sm:w-6 sm:h-6" />
      </div>

      <span className="text-sm font-bold text-muted-foreground w-6 text-center shrink-0">
        {index + 1}
      </span>

      <img 
        src={item.url} 
        alt="" decoding="async" loading="lazy" 
        className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded bg-white shadow-sm border border-border/50 shrink-0" 
      />
      
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <span className="truncate text-base font-medium text-foreground" title={item.file.name}>
          {item.file.name}
        </span>
        <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide mt-1">
          {item.file.type.split('/')[1] || "IMAGE"} • {formatBytes(item.file.size)}
        </span>
      </div>
      
      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
        <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-foreground" aria-label={`Move ${item.file.name} up`} onClick={onMoveUp} disabled={index === 0}>
          <ChevronUp className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-foreground" aria-label={`Move ${item.file.name} down`} onClick={onMoveDown} disabled={index === total - 1}>
          <ChevronDown className="h-5 w-5" />
        </Button>
        <div className="hidden sm:block w-px h-6 bg-border mx-1 sm:mx-2" />
        <Button variant="ghost" size="icon" className="h-10 w-10 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" aria-label={`Remove ${item.file.name}`} onClick={onRemove}>
          <X className="h-5 w-5" />
        </Button>
      </div>
    </Reorder.Item>
  );
}
