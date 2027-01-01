import { lazy, Suspense, useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { Button } from "@/components/ui/button";
import { useSiteStrings } from "@/lib/site-copy";
import { PdfEditor, type EditorApplyState } from "@/components/site/PdfEditor";
import { toast } from "sonner";

const ReplacePdfText = lazy(() => import("./ReplacePdfText").then(module => ({ default: module.ReplacePdfText })));

/** Export the page plan first; PdfEditor embeds the actual user annotations next. */
export function EditPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [replaceText, setReplaceText] = useState(false);
  const t = useSiteStrings([
    "Save changes", "Choose a PDF to open the editor. Your document is processed locally.",
    "Choose a PDF with selectable text in a standard font.",
  ]);

  async function apply(state: EditorApplyState) {
    if (!file) return;
    setBusy(true);
    try {
      const original = await file.arrayBuffer();
      const src = await PDFDocument.load(original, { updateMetadata: false });
      if (!state.pages.length) throw new Error("Keep at least one page.");
      const sourcePages = src.getPages();
      const originalRotations = sourcePages.map(page => page.getRotation().angle);
      const unchangedOrder = state.pages.length === sourcePages.length &&
        state.pages.every((p, i) => !p.isBlank && p.originalIndex === i);
      if (unchangedOrder && state.pages.every(p => !p.rotation)) {
        return { blob: file, filename: `lazy-pdf-edited-${file.name}` };
      }
      if (unchangedOrder) {
        state.pages.forEach((p, i) => {
          const page = sourcePages[i];
          page.setRotation(degrees((page.getRotation().angle + p.rotation + 360) % 360));
        });
      } else {
        // Keep the source catalog instead of copying the whole document into a
        // fresh PDF. Existing interactive forms are not safely restructured.
        if (src.getForm().getFields().length) throw new Error("Page reordering, duplication and deletion are not supported for PDFs with existing interactive forms. Undo page changes or flatten a copy first.");
        const used = new Set<number>();
        const plan: ReturnType<typeof src.getPage>[] = [];
        let duplicateSource: PDFDocument | undefined;
        for (const p of state.pages) {
          if (p.isBlank) {
            const page = src.addPage([595, 842]);
            page.setRotation(degrees(p.rotation));
            plan.push(page);
            continue;
          }
          const source = sourcePages[p.originalIndex];
          if (!source) throw new Error("Invalid source page.");
          const page = used.has(p.originalIndex)
            ? (await src.copyPages(duplicateSource ??= await PDFDocument.load(original, { updateMetadata: false }), [p.originalIndex]))[0]
            : source;
          used.add(p.originalIndex);
          page.setRotation(degrees((originalRotations[p.originalIndex] + p.rotation + 360) % 360));
          plan.push(page);
        }
        while (src.getPageCount()) src.removePage(src.getPageCount() - 1);
        plan.forEach(page => src.addPage(page));
      }
      const bytes = await src.save({ addDefaultPage: false });
      return { blob: new Blob([bytes as BlobPart], { type: "application/pdf" }), filename: `lazy-pdf-edited-${file.name}` };
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the edited PDF.");
    } finally { setBusy(false); }
  }

  if (file && replaceText) {
    return <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Loading text replacement…</p>}>
      <ReplacePdfText original={file} onChangeFile={() => setFile(null)} onOpenEditor={next => {
        setFile(next);
        setReplaceText(false);
      }} />
    </Suspense>;
  }

  if (file) return <PdfEditor file={file} mode="select" actionLabel={t("Save changes")} busy={busy} onReplace={() => setFile(null)} onApply={apply} />;

  return <div className="mx-auto max-w-2xl space-y-3">
    <div className="flex flex-wrap gap-2" role="group" aria-label="Edit PDF mode">
      <Button type="button" variant={replaceText ? "outline" : "secondary"} className="min-h-11" aria-pressed={!replaceText} onClick={() => setReplaceText(false)}>Add text and annotations</Button>
      <Button type="button" variant={replaceText ? "secondary" : "outline"} className="min-h-11" aria-pressed={replaceText} onClick={() => setReplaceText(true)}>Replace original text</Button>
    </div>
    <DropZone
      compact
      onFiles={files => setFile(files[0] ?? null)}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      hint={replaceText ? t("Choose a PDF with selectable text in a standard font.") : t("Choose a PDF to open the editor. Your document is processed locally.")}
    />
  </div>;
}
