import { useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { PdfEditor, type EditorApplyState } from "@/components/site/PdfEditor";
import { toast } from "sonner";

export function DeletePagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function apply(state: EditorApplyState) {
    if (!file) return;
    setBusy(true);
    try {
      const keep = state.pages.filter((p) => !p.selected);
      if (!keep.length) throw new Error("You can't delete every page.");
      const src = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      const remainingOriginals = new Set(state.pages.filter((page) => !page.isBlank).map((page) => page.originalIndex));
      const removed = state.pages.length - keep.length + src.getPageCount() - remainingOriginals.size;
      if (!removed) throw new Error("Select pages to delete first.");
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, keep.filter((page) => !page.isBlank).map((page) => page.originalIndex));
      let copiedIndex = 0;
      for (const planned of keep) {
        const page = planned.isBlank ? out.addPage([595, 842]) : out.addPage(copied[copiedIndex++]);
        if (planned.rotation) page.setRotation(degrees((page.getRotation().angle + planned.rotation) % 360));
      }
      const bytes = await out.save();
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      toast.success(`Removed ${removed} page(s).`);
      return { blob, filename: `lazy-pdf-trimmed-${file.name}`, exportedPages: keep };
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {!file ? (
        <DropZone onFiles={(fs) => setFile(fs[0] ?? null)} accept={{ "application/pdf": [".pdf"] }} multiple={false} hint="Drop a PDF." />
      ) : (
        <PdfEditor
          file={file}
          mode="select"
          actionLabel="Apply changes"
          busy={busy}
          selectionHint="Tick the pages you want to delete, then apply changes."
          onReplace={() => setFile(null)}
          onApply={apply}
        />
      )}
    </div>
  );
}
