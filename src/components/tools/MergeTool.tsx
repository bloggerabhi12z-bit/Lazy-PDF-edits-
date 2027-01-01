import { useToolLanguage } from "@/lib/use-tool-language";
import { useEffect, useRef, useState } from "react";
import { publishResult } from "@/lib/result-store";
import { trackToolEvent } from "@/lib/privacy-consent";
import { PDFDocument } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { DEFAULT_LOCAL_FILE_LIMIT } from "@/lib/pending-files";
import { Loader2, Trash2, MoveLeft, MoveRight, FileText, Plus } from "lucide-react";
import { toast } from "sonner";

interface RichFile {
  id: string;
  file: File;
  pageCount: number;
  thumbnailUrl?: string; // Cache canvas-rendered thumbnail URL
}

export function MergeTool() {
  const localized = useToolLanguage("merge-pdf");
  const [richFiles, setRichFiles] = useState<RichFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const addFilesInput = useRef<HTMLInputElement>(null);
  const active = useRef(true);
  const nextId = useRef(0);
  const thumbnails = useRef(new Map<string, string | null>());
  const thumbnailQueue = useRef(Promise.resolve());

  useEffect(() => {
    active.current = true;
    const owned = thumbnails.current;
    return () => {
      active.current = false;
      owned.forEach(url => { if (url) URL.revokeObjectURL(url); });
      owned.clear();
    };
  }, []);

  async function prepareThumbnail({ id, file }: RichFile) {
    if (!thumbnails.current.has(id)) return;
    try {
      const { loadPdf, renderPdfPageToCanvas, canvasToBlob } = await import("@/lib/pdf-render");
      if (!thumbnails.current.has(id)) return;
      const pdf = await loadPdf(file);
      try {
        if (!thumbnails.current.has(id)) return;
        const canvas = await renderPdfPageToCanvas(pdf, 1, 0.4);
        try {
          const blob = await canvasToBlob(canvas, "image/jpeg", 0.7);
          if (!thumbnails.current.has(id)) return;
          const thumbnailUrl = URL.createObjectURL(blob);
          thumbnails.current.set(id, thumbnailUrl);
          setRichFiles(previous => previous.map(item => item.id === id ? { ...item, thumbnailUrl } : item));
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }
      } finally {
        await pdf.destroy();
      }
    } catch {
      // Files with unavailable previews still support page copying.
    }
  }

  const processNewFiles = async (droppedFiles: File[]) => {
    if (busy || reading || !droppedFiles.length) return;
    const totalSize = [...richFiles.map(item => item.file), ...droppedFiles].reduce((total, file) => total + file.size, 0);
    if (totalSize > DEFAULT_LOCAL_FILE_LIMIT) {
      toast.error("Combined input exceeds 200 MB. Choose a smaller batch.");
      return;
    }
    setReading(true);
    const newRichFiles: RichFile[] = [];
    try {
      for (const file of droppedFiles) {
        try {
          const pdf = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
          const pageCount = pdf.getPageCount();
          if (!pageCount) throw new Error("The PDF has no pages.");
          newRichFiles.push({ id: String(nextId.current++), file, pageCount });
        } catch {
          if (active.current) toast.error(`Could not read ${file.name}. Choose the batch again with readable PDFs.`);
          return;
        }
      }
      if (!active.current) return;
      publishResult(null);
      setRichFiles(previous => [...previous, ...newRichFiles]);
      for (const item of newRichFiles) {
        thumbnails.current.set(item.id, null);
        thumbnailQueue.current = thumbnailQueue.current.then(() => prepareThumbnail(item));
      }
    } finally {
      if (active.current) setReading(false);
    }
  };

  const remove = (id: string) => {
    if (busy || reading) return;
    publishResult(null);
    const url = thumbnails.current.get(id);
    if (url) URL.revokeObjectURL(url);
    thumbnails.current.delete(id);
    setRichFiles(previous => previous.filter(item => item.id !== id));
  };

  const move = (id: string, targetId: string) => {
    if (busy || reading || id === targetId) return;
    publishResult(null);
    setRichFiles((prev) => {
      const from = prev.findIndex(item => item.id === id);
      const to = prev.findIndex(item => item.id === targetId);
      if (from === -1 || to === -1) return prev;
      const updated = [...prev];
      const [item] = updated.splice(from, 1);
      updated.splice(to, 0, item);
      return updated;
    });
  };

  async function merge() {
    if (busy || reading) return;
    if (richFiles.length < 2) {
      toast.error("Add at least two PDFs to merge.");
      return;
    }
    setBusy(true); publishResult(null); trackToolEvent("tool_started", "merge");
    try {
      const out = await PDFDocument.create();
      for (const richFile of richFiles) {
        const bytes = new Uint8Array(await richFile.file.arrayBuffer());
        const src = await PDFDocument.load(bytes);
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      const merged = await out.save({ useObjectStreams: true, addDefaultPage: false });
      const check = await PDFDocument.load(merged, { updateMetadata: false });
      if (check.getPageCount() !== richFiles.reduce((sum, item) => sum + item.pageCount, 0)) throw new Error("Page count mismatch.");
      if (!active.current) return;

      downloadBlob(merged, "lazy-pdf-merged.pdf", "application/pdf", { offerPdfActions: true });

      trackToolEvent("tool_completed", "merge");
      toast.success("Merged PDF ready.");
    } catch {
      trackToolEvent("tool_failed", "merge");
      if (active.current) toast.error("Could not merge these files. Check that each PDF opens and is not locked.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {reading && <p role="status" className="text-sm text-muted-foreground">Reading PDF files…</p>}
      {richFiles.length === 0 ? (
        <DropZone
          onFiles={processNewFiles}
          disabled={reading}
          accept={{ "application/pdf": [".pdf"] }}
          hint="Select or drag multiple PDF files here to begin"
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 p-4 border border-dashed border-border rounded-2xl bg-muted/20">
            {richFiles.map((richFile, idx) => (
              <div
                key={richFile.id}
                role="group"
                aria-label={richFile.file.name}
                draggable={!busy && !reading}
                onDragStart={event => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("application/x-lazypdf-file", richFile.id);
                  setDraggedId(richFile.id);
                }}
                onDragOver={event => {
                  if (!event.dataTransfer.types.includes("application/x-lazypdf-file")) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                }}
                onDrop={event => {
                  const id = event.dataTransfer.getData("application/x-lazypdf-file");
                  if (!id) return;
                  event.preventDefault();
                  move(id, richFile.id);
                  setDraggedId(null);
                }}
                onDragEnd={() => setDraggedId(null)}
                className={`group relative flex min-w-0 flex-col items-center justify-between rounded-xl border border-border bg-card p-2 text-center transition hover:border-signal sm:p-4 ${draggedId === richFile.id ? "opacity-50" : ""} ${busy || reading ? "" : "sm:cursor-grab"}`}
              >
                <div className="absolute top-2 right-2 flex gap-1 opacity-100 transition-opacity duration-200 z-10">
                  <button
                    type="button"
                    aria-label={`Remove ${richFile.file.name}`}
                    disabled={busy || reading}
                    onClick={() => remove(richFile.id)}
                    className="p-1.5 bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground rounded-md transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* PDF Document Live Rendered Thumbnail Image */}
                <div className="relative w-full aspect-[3/4] max-h-36 mb-3 rounded-lg border border-border/60 bg-white shadow-sm flex flex-col items-center justify-center overflow-hidden p-1">
                  {richFile.thumbnailUrl ? (
                    <img src={richFile.thumbnailUrl} alt="" draggable={false} className="h-full w-full object-contain" />
                  ) : (
                    <FileText className="h-12 w-12 text-muted-foreground/60 mb-1" />
                  )}

                  <span className="absolute bottom-1 right-1 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground bg-card/90 backdrop-blur-sm border border-border/50 px-1.5 py-0.5 rounded shadow-sm">
                    {richFile.pageCount} {richFile.pageCount === 1 ? "page" : "pages"}
                  </span>

                  <span className="absolute bottom-1 left-1 flex h-5 w-5 items-center justify-center rounded-full bg-signal text-[11px] font-bold text-signal-foreground shadow-sm">
                    {idx + 1}
                  </span>
                </div>

                <div className="w-full">
                  <p className="text-xs font-medium text-foreground truncate px-1" title={richFile.file.name}>
                    {richFile.file.name}
                  </p>
                </div>

                <div className="mt-2 flex w-full items-center justify-center gap-1 border-t border-border/40 pt-1 sm:gap-3">
                  <button
                    type="button"
                    aria-label={`Move ${richFile.file.name} earlier`}
                    disabled={busy || reading || idx === 0}
                    onClick={() => move(richFile.id, richFiles[idx - 1].id)}
                    className="grid min-h-11 min-w-9 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                  >
                    <MoveLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${richFile.file.name} later`}
                    disabled={busy || reading || idx === richFiles.length - 1}
                    onClick={() => move(richFile.id, richFiles[idx + 1].id)}
                    className="grid min-h-11 min-w-9 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                  >
                    <MoveRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            <input ref={addFilesInput} type="file" multiple accept=".pdf" disabled={busy || reading} hidden
              onChange={event => {
                const files = Array.from(event.currentTarget.files ?? []);
                event.currentTarget.value = "";
                void processNewFiles(files);
              }} />
            <button type="button" disabled={busy || reading} onClick={() => addFilesInput.current?.click()}
              className="group flex aspect-[3/4] max-h-[200px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border/80 bg-card/40 shadow-sm transition hover:border-signal/80 hover:bg-card disabled:opacity-50">
              <div className="p-3 bg-muted group-hover:bg-signal-soft rounded-full text-muted-foreground group-hover:text-signal mb-2">
                <Plus className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground">Add files</span>
            </button>
          </div>

          <div className="flex justify-end items-center gap-4">
            <Button
              variant="action"
              size="xl"
              onClick={merge}
              disabled={busy || reading || richFiles.length < 2}
            >
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {busy && localized.processing ? localized.processing : localized.action ?? "Merge PDF"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
