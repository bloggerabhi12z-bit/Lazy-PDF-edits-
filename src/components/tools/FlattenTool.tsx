import { useState } from "react";
import { PDFDocument, PDFName, PDFSignature } from "pdf-lib";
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

  const [inspection, setInspection] = useState<{
    pages: number;
    fields: number;
    signatures: boolean;
    xfa: boolean;
  } | null>(null);

  async function selectFile(files: File[]) {
    const selected = files[0];
    if (!selected || busy) return;
    setNotice("");
    setBusy(true);
    setProgress("Checking pages and form fields…");
    publishResult(null);
    try {
      const doc = await PDFDocument.load(await selected.arrayBuffer(), { updateMetadata: false });
      const xfa = Boolean(doc.catalog.AcroForm()?.has(PDFName.of("XFA")));
      const fields = xfa ? [] : doc.getForm().getFields();
      setInspection({
        pages: doc.getPageCount(),
        fields: fields.length,
        signatures: fields.some((field) => field instanceof PDFSignature),
        xfa,
      });
      setFile(selected);
    } catch {
      const message =
        "Could not read this PDF. Check that it opens, unlock it if needed and try again.";
      setNotice(message);
      toast.error(message);
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  const unavailable = Boolean(inspection && (inspection.xfa || !inspection.fields));

  async function run() {
    if (!file || busy || !inspection || inspection.xfa || (mode === "forms" && unavailable)) return;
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
          setNotice(
            "This PDF has no interactive form fields to flatten. Choose Flatten entire PDF to create a visual, image-based copy instead.",
          );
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
              const image = await output.embedPng(
                await (await canvasToBlob(canvas, "image/png")).arrayBuffer(),
              );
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
          try {
            await pdf.destroy();
          } catch {
            /* Cleanup must not invalidate a completed export. */
          }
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
      {!file && busy ? null : !file ? (
        <DropZone
          onFiles={selectFile}
          accept={{ "application/pdf": [".pdf"] }}
          multiple={false}
          hint="Choose a regular PDF or a fillable PDF form."
        />
      ) : (
        <SingleFilePicker
          file={file}
          onChange={() => {
            if (!busy) {
              setFile(null);
              setInspection(null);
              setMode("forms");
              setNotice("");
              publishResult(null);
            }
          }}
        />
      )}
      {inspection && (
        <div role="status" className="rounded-xl border border-border bg-muted p-4 text-sm">
          <strong>
            {inspection.pages} {inspection.pages === 1 ? "page" : "pages"}
          </strong>
          {inspection.xfa ? (
            <p>
              This PDF uses an XFA form. Use the original form application to export a static copy
              so your answers are preserved.
            </p>
          ) : inspection.fields ? (
            <p>
              {inspection.fields} interactive {inspection.fields === 1 ? "field" : "fields"} found.
              Check that you have saved all your answers before flattening.
            </p>
          ) : (
            <p>
              No interactive form fields found. Choose <strong>Flatten entire PDF</strong> if you
              need an image copy. Keep the original if you need searchable text.
            </p>
          )}
          {inspection.signatures && (
            <p className="mt-2 font-semibold">
              Signature fields detected. Saving changes can invalidate digital signatures. Keep the
              signed original.
            </p>
          )}
        </div>
      )}
      <fieldset disabled={busy || inspection?.xfa} className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold">Flattening method</legend>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-4 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 has-[:checked]:border-signal">
          <input
            type="radio"
            name="flatten-mode"
            disabled={unavailable}
            checked={!unavailable && mode === "forms"}
            onChange={() => {
              setMode("forms");
              setNotice("");
              publishResult(null);
            }}
            className="mt-1 accent-signal"
          />
          <span>
            <strong className="block">Flatten form fields</strong>
            <span className="text-sm text-muted-foreground">
              Preserve searchable text and original page content. For interactive PDF forms.
            </span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-4 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 has-[:checked]:border-signal">
          <input
            type="radio"
            name="flatten-mode"
            checked={mode === "visual"}
            onChange={() => {
              setMode("visual");
              setNotice("");
              publishResult(null);
            }}
            className="mt-1 accent-signal"
          />
          <span>
            <strong className="block">Flatten entire PDF</strong>
            <span className="text-sm text-muted-foreground">
              Create an image-based copy of visible pages, including supported rendered annotations.
            </span>
          </span>
        </label>
      </fieldset>
      {mode === "visual" && (
        <p className="rounded-xl border border-border bg-muted p-4 text-sm">
          This mode removes searchable text, links, interactive fields and digital signatures from
          the new copy. Some annotations may not render. File size may increase. Keep your original
          and review the output. This is not encryption or secure redaction.
        </p>
      )}
      {notice && (
        <p role="alert" className="rounded-xl border border-border bg-card p-4 text-sm">
          {notice}
        </p>
      )}
      {progress && (
        <p role="status" className="text-sm text-muted-foreground">
          {progress}
        </p>
      )}
      <div className="flex justify-end">
        <Button
          variant="action"
          size="xl"
          className="w-full sm:w-auto"
          onClick={run}
          disabled={!file || busy || inspection?.xfa || (mode === "forms" && unavailable)}
        >
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Flatten PDF
        </Button>
      </div>
    </div>
  );
}
